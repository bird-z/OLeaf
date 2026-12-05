# 栈溢出与三种防护：canary、NX、ASLR

> 对应路线：高阶层 · 栈溢出与防护机制（原本待补充 → 新建）
> 前置：必须先有《函数调用与栈帧》那张图 —— 返回地址就压在栈帧里，本篇讲它怎么被踩到、系统怎么挡。

## 1. 越界为什么能改写执行流

栈从高地址向低地址生长，局部数组却在自己的帧里向低地址排布。一旦写过头，后面的旧 `rbp`、**返回地址**就在不远处：

```c
void f(const char *s) {
    char buf[8];
    strcpy(buf, s);     /* 危险示意：没有长度检查 */
}
```

`s` 超过 8 字节就会覆盖 `buf` 之后的内容，包括函数返回时要跳回的地址。程序执行到 `ret`，CPU 照着被改过的值跳走 —— 这就是「劫持执行流」的基本原理。本篇只讲机制与防护，不提供任何可用攻击载荷。

## 2. 防护一：栈保护 canary

编译器在局部变量与返回地址之间插一个随机**哨兵值**（canary），函数返回前校验它有没有被改；变了就直接终止并打印：

```
*** stack smashing detected ***: terminated
```

```bash
gcc -fstack-protector-all -O0 demo.c -o demo
```

现代发行版的 GCC 默认就开了部分保护（`-fstack-protector-strong`），所以看到这条报错，基本可以断定某处写越界，而不是「系统抽风」。

## 3. 防护二：NX / DEP

思路是让栈所在页**不可执行**：就算返回地址被改到栈上，CPU 也不会把那片数据当指令跑。ELF 里用一个 `GNU_STACK` 程序头声明这个属性：

```bash
readelf -l ./demo | grep GNU_STACK
#  GNU_STACK  ... RW ...     ← RW 而非 RWE，说明栈不可执行
```

## 4. 防护三：ASLR

地址空间布局随机化让栈、堆、共享库的**虚拟基址**每次运行都不同（见《虚拟内存与分页》），攻击者没法硬编码一个固定跳转地址。

```bash
cat /proc/sys/kernel/randomize_va_space    # 2 表示完全开启
ldd ./demo                                 # 多跑几次，库地址会变
```

本地做原理实验时可用 `setarch $(uname -m) -R ./demo` 临时关闭随机化对比观察，仅限自己的机器，别用在别处。

## 5. 三层防护各挡什么

| 机制 | 挡的是 | 生效位置 |
|---|---|---|
| canary | 返回地址被改写 | 编译期插桩，函数返回时校验 |
| NX / DEP | 在栈上执行注入的指令 | 页表权限位 |
| ASLR | 预先知道确切跳转地址 | 装载时随机化布局 |

它们彼此叠加，但都不是万能的：信息泄露、改写函数指针、返回导向编程等仍可能绕过。

## 6. 根本解法在写代码的人

```c
snprintf(buf, sizeof(buf), "%s", s);   /* 带长度 */
fgets(buf, sizeof(buf), stdin);        /* 替代 gets */
```

防护机制只是兜底，边界检查才是根治。`-Wall -Wextra`、静态分析、AddressSanitizer（`-fsanitize=address`）能在开发期就把越界找出来。

## 小结

记住因果链：栈帧里存返回地址 → 数组越界能覆盖它 → canary 检测覆盖、NX 禁止在栈上执行、ASLR 让地址不可预测。看到 `stack smashing detected` 时，先回头找 `strcpy` / `sprintf` / 数组下标，而不是怀疑编译器。
