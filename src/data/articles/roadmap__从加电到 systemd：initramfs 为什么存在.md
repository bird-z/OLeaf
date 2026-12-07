# 从加电到 systemd：initramfs 为什么存在

> 对应路线：高阶层 · initramfs 与启动流程（部分覆盖 → 补齐）
> 分工：站内《lsinitramfs》已经把列内容、解包工具讲清楚了，本篇不重复工具用法，只回答「**为什么需要这么个临时的根**」，并把完整启动链串起来。

## 1. 一条完整的启动链

```
UEFI / BIOS
   ↓ 找到启动设备、加载引导器
GRUB（读配置，把 vmlinuz 与 initrd 一起载入内存）
   ↓ 交出控制权，传入 cmdline
内核解压、初始化内存与 CPU
   ↓
解包 initramfs 到内存里的 tmpfs，执行其中的 /init
   ↓（加载磁盘 / 文件系统 / LVM / 加密所需驱动模块）
挂载真实根分区
   ↓ switch_root
/sbin/init（systemd）→ 拉起各项服务 → 登录界面
```

## 2. 那个「鸡生蛋」问题

真实根分区往往在 NVMe / RAID / LVM / 加密卷上，读它需要先有对应驱动；可这些驱动是**内核模块**，模块文件又存放在真实根分区的 `/lib/modules` 里。两边互相等，机器就卡住了。

解法是塞一个**不依赖任何磁盘驱动**的小环境进内存：内核启动时把随镜像带来的 cpio 包解到 tmpfs（tmpfs 是纯内存，不需要驱动），里面放着必要的模块和一个 `/init` 脚本。脚本按 `modprobe` 把驱动装上，找到并挂载真实根，然后 `switch_root` 把「根」从这里换过去，最后执行真正的 init。

一句话：**initramfs 不是「一个小型 Linux 系统」，它是内核与真实根之间的一次接力**。

## 3. 现场怎么看

```bash
uname -r
lsinitramfs /boot/initrd.img-$(uname -r) | head -20
dmesg | grep -i -E 'initramfs|switch_root' | head
```

`lsinitramfs` 会列出里面的目录树，通常能看到 `bin/`、`lib/modules/`、`scripts/`、`init`；命令细节见《lsinitramfs》。若想整包解开到目录里慢慢看，用 `unmkinitramfs`。

`dmesg` 里能看到内核「Unpacking initramfs」以及后续挂载根分区的日志，排查启动失败时非常有用。

## 4. 常见故障与对应环节

| 现象 | 多半卡在哪 |
|---|---|
| 找不到根设备、进 initramfs shell | 缺磁盘/文件系统驱动，或 cmdline 里 root= 不对 |
| 根能挂上但服务起不来 | switch_root 之后，systemd 阶段 |
| 改了驱动模块后仍不生效 | 忘了重新生成 initrd（`update-initramfs -u` / `dracut -f`） |

## 小结

把 initramfs 放进整条链里看，它的定位就清楚了：引导器负责把内核和「一小包驱动」搬进内存，内核靠这包驱动摸到真实磁盘，之后 systemd 才登场。工具层面的列内容 / 解包，交给《lsinitramfs》；打包与压缩的区别，见《归档与压缩》。
