# 交叉编译：目标三元组与 sysroot

> 对应路线：进阶层 · 交叉编译（部分覆盖 → 补齐）
> 分工：站内《CMake-理解与实践》已经写了 toolchain file 怎么配 STM32 工程，本篇不重复 CMake 语法，只补它背后两个概念：**目标三元组**和 **sysroot**。

## 1. 为什么不能直接用本机的 gcc

在 x86 PC 上敲 `gcc`，产出的是 x86 指令、链接的是本机的 glibc，放到 ARM 开发板上既跑不了也找不到库。交叉编译就是：**在 A 机器上，生成能在 B 机器上跑的代码**。于是同一个构建过程出现三个角色：

| 角色 | 含义 | 例子 |
|---|---|---|
| build | 实际跑编译器的机器 | x86_64-linux-gnu |
| host | 产出程序将来运行的机器 | arm-none-eabi |
| target | 编译器本身生成代码的目标（通常等于 host） | 同上 |

工具链名字里的 `arm-none-eabi` 就是**目标三元组** `arch-vendor-os`：架构 arm、无特定厂商、无操作系统（裸机 EABI）。对比一下本机：

```bash
gcc -dumpmachine                 # x86_64-linux-gnu
arm-none-eabi-gcc -dumpmachine  # arm-none-eabi
```

## 2. sysroot：目标系统的「根目录镜像」

编译器不只要换指令，还要换**头文件和库**。目标板的 libc、启动文件、内核头文件不可能从宿主机 `/usr/include` 里拿，所以工具链会带一份目录树，约定成「假想的目标根」：

```
/opt/arm/sysroot/
├── usr/include/stdio.h
├── usr/lib/libc.a
└── lib/ldscripts/...
```

通过 `--sysroot` 告诉编译器「把这里当成 `/`」：

```bash
arm-none-eabi-gcc --sysroot=/opt/arm/sysroot \
  -mcpu=cortex-m4 -mthumb -c main.c -o main.o
```

CMake 的 toolchain file 里那些 `CMAKE_SYSROOT`、`CMAKE_C_COMPILER` 设置，本质就是把「换编译器 + 换 sysroot + 加架构参数」写成可复用的一个文件，见《CMake-理解与实践》。

## 3. 怎么确认没编错

```bash
file main.o
readelf -h main.o | grep -E 'Class|Machine'
arm-none-eabi-nm main.o | head
```

`Machine` 显示 `ARM` 而不是 `Advanced Micro Devices X86-64`，说明这一步对了。若运行时报「找不到动态库」，多半是 sysroot 只配了链接期、目标板上却没有对应的运行库 —— 裸机工程通常直接用静态链接避开这个问题。

## 4. 常见困惑

- **不是模拟器**：交叉编译只负责生成，验证要靠真机或 QEMU。
- **链接脚本**：裸机没有操作系统帮你安排段地址，Flash / RAM 放哪里由链接脚本决定，见《链接器与重定位》。
- **别和本机工具链混用**：`ar`、`objdump`、`gdb` 都要用带前缀的那一套（`arm-none-eabi-objdump`）。

## 小结

交叉编译 = 换一套「知道目标架构」的编译器 + 换一份「属于目标系统」的头文件与库 + 用对的架构参数。三元组描述目标是谁，sysroot 提供目标的东西，CMake toolchain file 只是把这三件事打包。
