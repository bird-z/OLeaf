# 静态库与动态库：.a、.so 与三个路径参数

> 对应路线：进阶层 · 静态库与动态库（原本待补充 → 新建）
> 前置：站内《一段 C 代码是怎么跑起来的？拆解 GCC 编译流程》把「链接」当作四阶段中的一步带过，本篇把这一步的**输入**展开。

## 1. 为什么需要库

函数写完总要复用。把 `add.o` 直接拷来拷去太原始，于是把一批目标文件打成一个包，链接时按需取用，这就是库。分两种：

| | 静态库 `.a` | 动态库 `.so` |
|---|---|---|
| 何时合并 | 链接期，把被引用的 `.o` **复制**进可执行文件 | 运行期才由加载器映射 |
| 体积 | 大，但产物独立 | 小，多个进程可共享同一份内存 |
| 升级 | 要重新链接整个程序 | 换掉库文件即可（注意 ABI 兼容） |
| 风险 | 无运行期依赖 | 找不到库 / 版本不匹配 |

## 2. 做一遍静态库

```bash
gcc -c add.c -o add.o
ar rcs libadd.a add.o            # r 插入 / c 创建 / s 写符号索引
nm libadd.a                      # 看里面有哪些符号
gcc -Iinclude -L. main.c -ladd -o main_static
./main_static
```

`-ladd` 不是「找 add 这个文件」，而是「找 `libadd.a` 或 `libadd.so`」—— 规则是补上 `lib` 前缀和扩展名。

## 3. 做一遍动态库

```bash
gcc -fPIC -shared add.c -o libadd.so    # -fPIC 生成位置无关代码
gcc -Iinclude -L. main.c -ladd -o main_shared
ldd main_shared                          # 看运行期到底依赖哪些 .so
```

`-fPIC` 不能省：同一份库要被不同进程映射到不同地址，代码里就不能写死绝对地址。

运行时若报 `error while loading shared libraries: libadd.so: cannot open shared object file`，说明**链接期找到了、运行期没找到**。常见解法：

```bash
LD_LIBRARY_PATH="$PWD:$LD_LIBRARY_PATH" ./main_shared   # 临时试
# 或放进系统路径后刷新缓存
sudo cp libadd.so /usr/local/lib && sudo ldconfig
```

## 4. 三个路径参数别再混了

| 参数 | 作用阶段 | 找什么 |
|---|---|---|
| `-Iinclude` | 编译期 | `#include` 的头文件 |
| `-L.` | 链接期 | 库文件所在目录 |
| `-ladd` | 链接期 | 具体的库名 |

所以报错也能反推：`fatal error: add.h: No such file` → 缺 `-I`；`cannot find -ladd` → 缺 `-L` 或库名写错；`error while loading shared libraries` → 运行期加载路径问题。

## 小结

静态库是「把代码搬进程序」，动态库是「运行时再借」。目标文件内部长什么样见《目标文件与 ELF》，链接器怎么把占位地址改成真实地址见《链接器与重定位》。
