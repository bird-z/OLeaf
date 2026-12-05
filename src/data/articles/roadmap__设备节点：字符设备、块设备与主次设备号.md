# 设备节点：字符设备、块设备与主次设备号

> 对应路线：高阶层 · 内核模块与设备节点（原本待补充 → 新建）
> 前置：《系统调用》讲了用户态怎么请内核代劳，本篇讲 `/dev` 下那些「文件」是怎么把请求转给驱动的。

## 1. 「一切皆文件」最容易误解的一处

```bash
ls -l /dev/ttyS0 /dev/sda /dev/null
# crw-rw----  ...  /dev/ttyS0      ← 开头是 c：字符设备
# brw-rw----  ...  /dev/sda        ← 开头是 b：块设备
# crw-rw-rw-  ...  /dev/null
```

普通文件那一列显示的是字节数，设备节点这里显示的是**主设备号, 次设备号**：

```bash
stat -c '%t:%T  %F' /dev/null     # 1:3  character special file
cat /proc/devices | head -20      # 已注册的主设备号 → 驱动名
```

- **主设备号**标识「由哪个驱动处理」；
- **次设备号**标识「该驱动下的第几个实例」（第几块盘、第几个串口）。

节点本身几乎不占磁盘空间，它只是一个**门牌号**：内核靠它查到对应的驱动，而不是去磁盘上读文件内容。

## 2. 字符设备 vs 块设备

| | 字符设备 | 块设备 |
|---|---|---|
| 读写单位 | 字节流 | 固定大小的块（通常 512B / 4KB） |
| 能否随机定位 | 一般不能 `lseek` | 可以 |
| 缓存 | 基本没有 | 有页缓存，读写会被合并/预读 |
| 例子 | 串口、终端、`/dev/null`、GPIO | 硬盘、SD 卡、分区 |

这解释了为什么 `dd if=/dev/sda of=... bs=4K` 要挑块大小，而对串口做同样的操作没什么意义。

## 3. 从 open 走到驱动

用户空间照常调用那组系统调用，VFS 根据节点类型把请求转给驱动注册的 `file_operations`：

```c
int fd = open("/dev/ttyS0", O_RDWR);
ioctl(fd, TCGETS, &term);        /* 用请求码和驱动「说参数」 */
write(fd, "AT\r\n", 4);
close(fd);
```

- `open` → 驱动 `.open`（检查设备是否就绪）；
- `read` / `write` → 驱动 `.read` / `.write`（真正操作硬件寄存器或缓冲区）；
- `ioctl` → 驱动 `.unlocked_ioctl`（读写不方便表达的控制命令，如设波特率）。

驱动加载时向内核注册主设备号并提供这组回调；现代系统里节点不需要手工 `mknod`，devtmpfs / udev 会在设备出现时自动创建，规则放在 `/etc/udev/rules.d/`。

## 4. 动手观察

```bash
ls -l /dev | head -20
cat /proc/devices
udevadm info -a -n /dev/sda | head -20    # 看这个节点是怎么被匹配出来的
```

## 小结

设备节点不是文件，而是「用户空间通往某个驱动的入口」：主次设备号负责寻址，VFS 负责转发，驱动负责真正碰硬件。把《系统调用》里的 `open/read/write/ioctl` 和这篇对上，就理解了「Linux 一切皆文件」在驱动层是怎么落地的。
