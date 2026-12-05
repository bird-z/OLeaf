# GDB 实操：断点、观察点与 core dump

> 对应路线：进阶层 · GDB 调试实操（部分覆盖 → 补齐）
> 分工：站内《gcc》已讲 `-g` / `-O0` 为什么必须加，《并发》讲多线程调试，《汇编》讲指令速查，本篇都不重复，只补**从加载程序到事后分析的一次完整流程**。

## 1. 准备工作（已有笔记，此处只列命令）

```bash
gcc -g -O0 -Wall main.c -o main
gdb -q ./main
```

`-g` 让调试器能把机器地址对应回源码行和变量名，`-O0` 阻止变量被优化掉、单步跳过源码行。原因见《gcc》。

## 2. 停在哪：断点与运行控制

```text
(gdb) break main            # 函数入口
(gdb) break main.c:12       # 指定行
(gdb) run                   # 启动（可带命令行参数）
(gdb) next                  # 单步，遇到函数调用不进去
(gdb) step                  # 单步，进入函数内部
(gdb) finish                # 一路执行到当前函数返回
(gdb) continue              # 继续跑到下一个断点
```

`next` 和 `step` 的区别是新手最常卡住的地方：想看库函数内部用 `step`，只想看自己代码用 `next`，否则会一头扎进 `printf` 的实现里。

## 3. 看什么：值、栈与汇编

```text
(gdb) print x               # 变量值
(gdb) print/x x             # 十六进制
(gdb) info locals           # 当前帧全部局部变量
(gdb) bt                    # 调用栈：谁调用了我
(gdb) frame 1               # 切到上一层栈帧
(gdb) disassemble /m main   # 源码与汇编混排
```

`bt`（backtrace）在定位崩溃时几乎是第一命令：它直接告诉你崩在哪个函数、由哪条调用链走到这里。

## 4. 谁改了它：观察点

「变量明明初始化过，怎么变成 0 了」这类问题，靠单步一步步找非常慢。观察点让 CPU 在该内存被写时自动停下：

```text
(gdb) watch x               # x 被改写时停
(gdb) rwatch x              # 被读取时停
(gdb) awatch x              # 读写都停
(gdb) info watchpoints
```

注意观察点依赖硬件支持，且会让程序明显变慢；定位到写入点后及时 `delete` 掉。

## 5. 事后调试：core dump

程序在现场崩了、没法重跑时，可以让系统留一份内存快照：

```bash
ulimit -c unlimited         # 允许生成 core（仅当前会话）
./main                      # 崩溃后得到 core 文件
gdb -q ./main core          # 载入快照
```

进 GDB 后照样用 `bt`、`info locals`、`print`，就像崩溃那一刻现场还在。系统把 core 写到哪里由 `/proc/sys/kernel/core_pattern` 决定，很多发行版默认交给 `systemd-coredump`，这时用 `coredumpctl list` / `coredumpctl gdb` 取回。

## 小结

一次调试就是三问：**停在哪**（break / step）、**看到了什么**（print / bt / disassemble）、**是谁改的**（watch / core dump）。多线程场景再叠加《并发》里的 `info threads` 与 `scheduler-locking` 即可。
