# 归档与压缩：tar、cpio 与 gzip 的分工

> 对应路线：进阶层 · cpio/tar 归档（部分覆盖 → 补齐）
> 分工：站内《lsinitramfs》讲的是列出 / 解包 initramfs 的工具用法，本篇不重复命令清单，只讲**打包与压缩是两件不同的事**，以及 initramfs 为什么偏偏选 cpio。

## 1. 一个最常见的误解

- **归档（archive）**：把一堆文件、目录、权限、时间戳打包成**一个文件**，不减小体积；
- **压缩（compress）**：对**一个字节流**重新编码，减小体积，不管目录结构。

所以 `tar czf` 其实是两步：`tar cf` 先归档，`gzip` 再压缩。后缀 `.tar.gz` 老老实实把这两步写出来了。

```bash
tar czf notes.tar.gz notes/          # 归档 + gzip
tar cJf notes.tar.xz notes/          # 归档 + xz（更慢更小）
tar tf  notes.tar.gz | head          # 只看清单，不真的解开
tar xf  notes.tar.gz -C /tmp         # 解开（现代 tar 自动识别压缩格式）
```

单独压一个文件用 `gzip` / `xz` 就行，压完原文件默认会被替换掉；想保留就加 `-k`。

## 2. cpio：给「流」用的归档格式

cpio 不从命令行接文件列表，而是从**标准输入**读文件名，把归档内容写到标准输出：

```bash
find . -print | cpio -o -H newc | gzip > ../initramfs.img
cpio -t < ../archive.cpio           # 列出内容
cpio -i < ../archive.cpio           # 解开到当前目录
```

这个「读一行名字 → 立刻吐一段数据」的流式特性，正是内核选择它的原因：initramfs 是内核启动早期被**直接解包进内存 tmpfs** 的一小段数据流，不需要先落盘、也不需要一个能识别文件系统的驱动。反过来，tar 更适合「存下来、以后还要随机查清单、增量追加」的场景。

## 3. 对照表

| | tar | cpio |
|---|---|---|
| 输入方式 | 命令行给目录 | stdin 读文件名列表 |
| 典型用途 | 备份、分发源码 | initramfs、内核早期解包 |
| 压缩 | 常配 gzip / xz | 同样外接 gzip / xz |
| 随机查清单 | 方便（`tar tf`） | 需顺序读 |

## 4. 实操里容易翻车的点

- `tar czf` 时把输出文件放进被打包的目录里（`tar czf notes.tar.gz notes/` 若 `notes.tar.gz` 恰在 `notes/` 内），会把自己也卷进去并报错；
- 解开前先 `tar tf` 看一眼路径，避免压缩包里带 `../` 把文件写得到处都是；
- 想保留权限/属主用于系统备份，加 `-p`；纯文本笔记则无所谓。

## 小结

记住「打包是把多个变一个，压缩是把一个变小」。分清之后，`czf`、`xJf`、`| gzip` 这些组合就不用死记了；再看《lsinitramfs》里解出来的目录结构，也会明白它面对的是 cpio 流而不是普通 tarball。
