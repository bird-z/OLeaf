# 目标文件与 ELF：section、segment 与符号表

> 对应路线：进阶层 · 目标文件与 ELF 格式（原本待补充 → 新建）
> 前置：站内编译流程笔记止步于「汇编生成 `.o`」，本篇打开这个 `.o` 看里面。

## 1. ELF 的三种形态

Linux 下可执行文件、目标文件、共享库用的是同一套容器格式 ELF：

| 类型 | 例子 | 特征 |
|---|---|---|
| 可重定位 | `add.o` | 有节表，地址还是占位的，不能跑 |
| 可执行 | `a.out` | 有程序头，段已排好地址 |
| 共享对象 | `libadd.so` | 位置无关，运行期映射 |

```bash
gcc -c add.c -o add.o
file add.o
readelf -h add.o | grep -E 'Type|Machine'
```

## 2. section 与 segment：给不同的人看

这是最容易绕晕的一对概念：

- **section（节）**：给**链接器**看的逻辑划分，`.text` 指令、`.data` 已初始化数据、`.bss` 未初始化数据、`.rodata` 只读常量、`.symtab` 符号表、`.rel.text` 重定位记录；
- **segment（段）**：给**加载器 / 内核**看的物理划分，由 program header 描述，通常把若干权限相同的节合并成一个 `PT_LOAD`，例如把所有可读可执行的东西放一起。

```bash
readelf -S add.o      # 看节表：名字、大小、偏移
readelf -l ./main     # 看可执行文件/共享库的程序头（段）
size add.o            # text / data / bss 各占多少
```

一个反直觉但重要的点：`.bss` 在文件里**几乎不占空间**，只记录「需要多少字节、运行时清零」，因为未初始化数据没必要存一堆 0。

## 3. 符号表：链接器的待办清单

```bash
nm add.o
```

```
0000000000000000 T add          # 本文件定义、可被别人用的全局函数
                 U printf       # 未定义：本文件用了，但定义不在这里
0000000000000000 d static_var   # 局部/静态符号
```

`T` 是「我提供」，`U` 是「我欠着」。链接器的核心工作之一，就是把每个 `U` 找到唯一的 `T`；找不到就是经典的 `undefined reference to ...`。这份清单怎么被兑现，见《链接器与重定位》。

## 4. 常用工具速查

```bash
readelf -S add.o | head -20       # 节
readelf -r add.o                  # 重定位表
nm -C add.o                       # 符号（C++ 名字解码）
objdump -d add.o                  # 反汇编 .text
strings add.o | head              # 可见字符串
```

## 小结

一句话记：**section 给链接器用，segment 给加载器用**；`.symtab` 里的 `U` 就是留给下一步的作业。理解了 `.o` 的结构，再看静态库（`ar` 把多个 `.o` 打包）、链接报错、反汇编输出，就不再是黑盒了。
