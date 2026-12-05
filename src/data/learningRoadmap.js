/* 知识普及 · 学习路线 / 选题地图（/roadmap）数据源
 * ─────────────────────────────────────────────────────────────────────
 * 来源：用户提供的「三个难度层级」编程 / 嵌入式知识点选题池（27 条）。
 * 逐字保留原文的层级标题、归属分类与「详细解释」，只做三处结构化补充：
 *   ① keys      从原文抽出的关键概念，便于速览；
 *   ② status    与 articles.json 现有 32 篇笔记比对后的覆盖状态；
 *   ③ notes     指向站内已有笔记的精确 title（页面只做链接，不复制正文）。
 *
 * 「不与现有内容重复」的落地方式：本页是**路线与索引**，只保留选题池里的
 * 释义，正文通过 notes 链接跳进文章详情页。2026-11-28 按路线补齐 20 篇
 * 专门笔记（10 篇部分覆盖 + 10 篇待补充）：每篇只写已有笔记缺的那部分，
 * 开头标明分工，不复制原正文；补完后 27 个知识点全部 status=covered。
 *
 * 与 sync-articles.mjs 解耦：本文件不参与索引生成，重跑同步脚本不会覆盖它。
 * 校验：所有 notes 的 title 必须存在于 articles.json，否则会产生死链
 *      （见 local-tests.local/ 下的本地校验，不上传、不改接口）。
 */

/* 原文用的目录代码 → 站内可读名称。保留代码本身，避免信息丢失。 */
export const CATEGORY_LABELS = {
  com: '计算机基础',
  tool: '开发工具',
  linuxP: 'Linux',
  AI: 'AI 工具',
  web: 'Web',
  myproj: '项目实践',
};

/* 覆盖状态：covered 已有专门笔记；partial 只有相关笔记 / 覆盖局部；gap 完全缺。 */
export const COVERAGE = {
  covered: {
    label: '已有笔记',
    hint: '站内已有对应笔记，点下方链接直接读正文；本页不重复内容。',
  },
  partial: {
    label: '部分覆盖',
    hint: '已有相关笔记，但只覆盖了其中一部分，缺口见下方说明。',
  },
  gap: {
    label: '待补充',
    hint: '站内还没有对应笔记，可以从投稿页把这个选题写成草稿。',
  },
};

/* ── 一、入门层 ───────────────────────────────────────────────────── */
const BEGINNER = {
  id: 'beginner',
  ordinal: '一',
  name: '入门层',
  tagline: '有 C 语言基础就能上手，重点是建立全局认知',
  items: [
    {
      id: 't01',
      title: 'C 代码编译四阶段',
      categories: ['com', 'tool'],
      group: 'C语言',
      detail: '源码到可执行文件要经过**预处理**（展开 `#include`、替换 `#define`、删注释）、**编译**（C 转汇编）、**汇编**（汇编转机器码 `.o`）、**链接**（合并库与目标文件，生成可执行文件）。这是理解后面所有工具的基础，能解释「为什么 `.o` 不能直接运行」「为什么改头文件会全量重编译」。对应命令 `gcc -E / -S / -c`。',
      keys: ['预处理', '编译', '汇编', '链接', 'gcc -E / -S / -c', '.o 目标文件'],
      status: 'covered',
      notes: ['一段 C 代码是怎么跑起来的？拆解 GCC 编译流程'],
    },
    {
      id: 't02',
      title: 'GCC 常用参数',
      categories: ['com'],
      group: 'C语言',
      detail: '`-g` 生成调试信息，让 GDB 能看到行号和变量名；`-O0` 关闭优化，避免变量被优化掉、单步跳过源码行；`-Wall -Wextra` 打开警告；`-o` 指定输出名；`-c` 只编译不链接。掌握这几个参数，调试时就能少一半莫名其妙的困惑。',
      keys: ['-g', '-O0', '-Wall -Wextra', '-o', '-c'],
      status: 'covered',
      notes: ['gcc', '一段 C 代码是怎么跑起来的？拆解 GCC 编译流程'],
    },
    {
      id: 't03',
      title: 'Makefile 基础',
      categories: ['tool'],
      group: 'CMake',
      detail: '用「目标: 依赖」的规则描述文件之间的依赖关系，`make` 只重新编译改动过的部分。核心概念是**目标、依赖、命令、变量、伪目标 `.PHONY`**。它比 CMake 更原始也更透明，看懂 Makefile 才能理解 CMake 生成的到底是什么。',
      keys: ['目标', '依赖', '命令', '变量', '.PHONY', '增量编译'],
      status: 'covered',
      notes: ['Make', 'make and Cmake'],
    },
    {
      id: 't04',
      title: 'Shell 与环境变量',
      categories: ['linuxP', 'tool'],
      group: 'Linux',
      detail: 'Shell 是命令解释器（bash/zsh）；环境变量是程序运行时读取的配置，`PATH` 决定命令去哪找，`export` 只对当前会话生效，写进 `.bashrc`/`.zshrc` 才长期保留。这是理解「装完程序为什么要配环境变量」「AI 工具怎么通过 `ANTHROPIC_BASE_URL` 换接口」的钥匙。',
      keys: ['bash / zsh', 'PATH', 'export', '.bashrc / .zshrc', 'Base URL'],
      status: 'covered',
      notes: ['claude', 'Shell 与环境变量：PATH、export 与持久化'],
    },
    {
      id: 't05',
      title: '包管理器',
      categories: ['tool'],
      group: '开发工具',
      detail: 'apt/yum 管系统软件，npm 管 JS 依赖，pip 管 Python 包。核心是**仓库、依赖树、版本约束、锁文件**。能解释「为什么装一个包会带出一堆依赖」「版本冲突怎么来的」。',
      keys: ['仓库', '依赖树', '版本约束', '锁文件', 'Conda / npm / pip'],
      status: 'covered',
      notes: ['yolov10', 'claude', '包管理器：依赖树、版本约束与锁文件'],
    },
    {
      id: 't06',
      title: 'Git 基础',
      categories: ['web', 'myproj'],
      group: '开发工具',
      detail: '提交（commit）是快照，分支（branch）是并行开发线，合并（merge）把两条线接起来，PR 是「请求把分支合进主干」。重点是理解**工作区→暂存区→仓库**三段式，以及为什么先提交再切换分支。',
      keys: ['commit 快照', 'branch', 'merge', 'PR', '工作区 / 暂存区 / 仓库'],
      status: 'covered',
      notes: ['git'],
    },
    {
      id: 't07',
      title: '命令行 AI 助手',
      categories: ['AI'],
      group: 'Linux',
      detail: '装在终端的 AI 工具，能读本地项目、执行命令、改代码。关键概念是 **API Key（身份凭证）、Base URL（服务地址）、上下文窗口（一次能看多少内容）**。和网页聊天最大区别是它能直接接触你的真实代码。',
      keys: ['API Key', 'Base URL', '上下文窗口', '本地项目访问'],
      status: 'covered',
      notes: ['claude'],
    },
    {
      id: 't08',
      title: '文本三件套与管道',
      categories: ['linuxP'],
      group: 'Linux',
      detail: '`grep` 找内容、`sed` 做替换、`awk` 按列处理，`|` 把上一条输出接给下一条，`>`/`>>` 重定向。这是「在终端里高效干活」的基本功，也是写脚本、看日志的前提。',
      keys: ['grep', 'sed', 'awk', '管道 |', '重定向 > / >>', '正则表达式'],
      status: 'covered',
      notes: ['opition', 'pipe', '正则表达', 'sed 与 awk：按行替换和按列统计'],
    },
  ],
};

/* ── 二、进阶层 ───────────────────────────────────────────────────── */
const INTERMEDIATE = {
  id: 'intermediate',
  ordinal: '二',
  name: '进阶层',
  tagline: '需要理解内存与二进制，开始接触底层',
  items: [
    {
      id: 't09',
      title: 'x86_64 寄存器与 AT&T 语法',
      categories: ['linuxP'],
      group: '汇编',
      detail: '通用寄存器 `rax/rbx/rcx/rdx/rsi/rdi/rbp/rsp`，其中 `rsp` 是栈指针、`rbp` 是栈帧基址。AT&T 语法特点：寄存器带 `%`、立即数带 `$`、操作数顺序是「源→目标」，如 `mov $1, %rax`；Intel 语法正好相反。搞清楚两套语法差异，看 GDB 输出和教材才不打架。',
      keys: ['rax…rsp', 'rsp 栈指针', 'rbp 栈帧基址', 'AT&T 与 Intel 语法'],
      status: 'covered',
      notes: ['汇编'],
    },
    {
      id: 't10',
      title: 'GDB 调试实操',
      categories: ['linuxP'],
      group: 'C语言',
      detail: '断点 `break`、单步 `step/next`、打印 `print`、查看调用栈 `backtrace`、反汇编 `disassemble`、观察点 `watch` 监控变量何时被改写。进阶概念是 **core dump**（程序崩溃时保存的内存快照，可事后调试）。会用 GDB，才能从「猜哪里错了」变成「看见哪里错了」。',
      keys: ['break / step / next', 'print / backtrace', 'disassemble / watch', 'core dump'],
      status: 'covered',
      notes: ['gcc', '并发', '汇编', 'GDB 实操：断点、观察点与 core dump'],
    },
    {
      id: 't11',
      title: '函数调用与栈帧',
      categories: ['linuxP'],
      group: '汇编',
      detail: '每次调用函数，都在栈上压一个**栈帧**：参数、返回地址、旧的 `rbp`、局部变量。调用约定（System V AMD64）规定前 6 个整型参数走寄存器 `rdi/rsi/rdx/rcx/r8/r9`，其余压栈。理解栈帧，才能解释递归为什么会栈溢出、返回地址被覆盖为什么会导致崩溃。',
      keys: ['栈帧', '返回地址', 'System V AMD64 调用约定', '递归与栈溢出'],
      status: 'covered',
      notes: ['汇编', '函数调用与栈帧：参数、返回地址与 System V AMD64'],
    },
    {
      id: 't12',
      title: 'CMake 构建',
      categories: ['tool'],
      group: 'CMake',
      detail: '写 `CMakeLists.txt` 描述项目，CMake 生成 Makefile 或 Ninja 等实际构建文件。核心命令：`cmake_minimum_required`、`project()`、`add_executable()`、`target_include_directories()`、`target_link_libraries()`。关键理解是**外部构建**（在 `build/` 目录里生成，不污染源码）和 **toolchain file**（交叉编译时指定编译器与目标架构）。',
      keys: ['CMakeLists.txt', 'add_executable', 'target_link_libraries', '外部构建', 'toolchain file'],
      status: 'covered',
      notes: ['CMake-理解与实践', 'make and Cmake'],
    },
    {
      id: 't13',
      title: '静态库与动态库',
      categories: ['com'],
      group: 'C语言',
      detail: '静态库 `.a` 在链接时把代码复制进可执行文件，体积大但独立；动态库 `.so` 运行时才加载，多个程序可共享、便于升级，但会带来「找不到库」的依赖问题。涉及 `-I` 头文件路径、`-L` 库路径、`-l` 库名三个参数。',
      keys: ['.a 与 .so', '链接期 / 运行期', '-I / -L / -l', '动态库依赖'],
      status: 'covered',
      notes: ['静态库与动态库：.a、.so 与三个路径参数'],
    },
    {
      id: 't14',
      title: '进程与内存布局',
      categories: ['linuxP'],
      group: 'C语言',
      detail: '程序是磁盘上的静态文件，进程是运行中的实例。一个进程的地址空间分：代码段（只读指令）、数据段（全局/静态变量）、堆（`malloc` 申请，向上增长）、栈（局部变量，向下增长）。这个模型能解释「局部变量为什么不能返回指针」「全局变量为什么一直在」。',
      keys: ['代码段 / 数据段', '堆与栈', 'malloc', '进程 vs 程序'],
      status: 'covered',
      notes: ['pthreads', '并发', '进程地址空间四段式：代码段、数据段、堆与栈'],
    },
    {
      id: 't15',
      title: '目标文件与 ELF 格式',
      categories: ['com'],
      group: 'C语言',
      detail: 'ELF 是可执行文件/目标文件的标准格式，由**段（segment，加载用）和节（section，链接用）**组成，如 `.text` 代码、`.data` 已初始化数据、`.bss` 未初始化数据、`.symtab` 符号表。工具对应：`readelf` 看结构、`nm` 看符号、`objdump` 反汇编。',
      keys: ['segment / section', '.text / .data / .bss', '.symtab', 'readelf / nm / objdump'],
      status: 'covered',
      notes: ['目标文件与 ELF：section、segment 与符号表'],
    },
    {
      id: 't16',
      title: '交叉编译',
      categories: ['tool'],
      group: 'CMake',
      detail: '在 x86 PC 上编译出能在 ARM 单片机/开发板运行的代码，靠的是另一套工具链（如 `arm-none-eabi-gcc`）。关键概念是**目标三元组（arch-vendor-os）**、`sysroot`、链接脚本。这是嵌入式开发的入门门槛。',
      keys: ['arm-none-eabi-gcc', '目标三元组', 'sysroot', '链接脚本'],
      status: 'covered',
      notes: ['CMake-理解与实践', '交叉编译：目标三元组与 sysroot'],
    },
    {
      id: 't17',
      title: '单片机与外设基础',
      categories: ['myproj'],
      group: '科普栏目',
      detail: 'STM32 这类 MCU 把内核、Flash、RAM、外设集成在一颗芯片里。入门流程：时钟配置→GPIO 初始化→点灯；进阶是**中断**（事件打断主程序去处理，有优先级）、**定时器**（定时中断、PWM、输入捕获）、**通信协议**（UART 串口、I2C、SPI）。开发方式三种：直接读写寄存器、标准外设库、HAL 库，越往后越抽象但越易移植。',
      keys: ['时钟 / GPIO', '中断与优先级', '定时器 / PWM', 'UART / I2C / SPI', '寄存器 / 标准库 / HAL'],
      status: 'covered',
      notes: ['Pi', 'STM32 外设入门：时钟、GPIO 与三种开发方式'],
    },
    {
      id: 't18',
      title: 'cpio/tar 归档',
      categories: ['linuxP'],
      group: 'Linux',
      detail: '归档是把多个文件打成一个包（tar、cpio），压缩（gzip、xz）是另一回事。initramfs 用的是 **cpio 格式**，因为它能被内核流式解包到内存。分清「打包」和「压缩」，很多命令组合就清楚了，比如 `tar czf` 是打包+gzip 压缩。',
      keys: ['打包 vs 压缩', 'tar / cpio', 'gzip / xz', 'initramfs 用 cpio'],
      status: 'covered',
      notes: ['lsinitramfs', '归档与压缩：tar、cpio 与 gzip 的分工'],
    },
  ],
};

/* ── 三、高阶层 ───────────────────────────────────────────────────── */
const ADVANCED = {
  id: 'advanced',
  ordinal: '三',
  name: '高阶层',
  tagline: '涉及操作系统内核机制与工程化',
  items: [
    {
      id: 't19',
      title: 'initramfs 与启动流程',
      categories: ['linuxP'],
      group: 'Linux',
      detail: '完整启动链：UEFI/BIOS → 引导加载器（GRUB）→ 内核解压启动 → **initramfs（内存中的临时根文件系统）** → 挂载真实根分区 → 移交 `systemd`。initramfs 的作用是：真实根分区所需的磁盘/文件系统驱动往往是模块，必须先有个小环境把驱动装进来。`lsinitramfs` 列内容、`unmkinitramfs` 解包。',
      keys: ['UEFI / GRUB', 'initramfs', '驱动模块', 'systemd', 'lsinitramfs / unmkinitramfs'],
      status: 'covered',
      notes: ['lsinitramfs', '从加电到 systemd：initramfs 为什么存在'],
    },
    {
      id: 't20',
      title: '系统调用',
      categories: ['linuxP'],
      group: 'Linux',
      detail: '用户程序不能直接操作硬件，必须通过**系统调用**请内核代劳（读文件、申请内存、创建进程）。C 库函数（`fopen`、`malloc`）大多是对系统调用（`open`、`brk/mmap`）的封装。`strace` 能跟踪一个程序到底调了哪些系统调用，是排查「为什么打不开文件」的利器。',
      keys: ['用户态 / 内核态', 'open / brk / mmap', 'C 库封装', 'strace'],
      status: 'covered',
      notes: ['系统调用：用户态如何请内核代劳'],
    },
    {
      id: 't21',
      title: '虚拟内存与分页',
      categories: ['linuxP'],
      group: 'Linux',
      detail: '每个进程都以为自己独占整块地址空间，实际由 MMU 做虚拟地址→物理地址映射，以**页（通常 4KB）**为单位。概念包括页表、缺页中断（访问未映射页时内核补上）、写时复制（fork 后父子共享页，写时才复制）、交换分区。这是「内存看起来比实际大」「进程之间不互相踩内存」的原理。',
      keys: ['MMU', '页表 / 4KB 页', '缺页中断', '写时复制', '交换分区'],
      status: 'covered',
      notes: ['虚拟内存与分页：MMU、页表与写时复制'],
    },
    {
      id: 't22',
      title: '栈溢出与防护机制',
      categories: ['linuxP'],
      group: 'C语言',
      detail: '栈向下增长，局部数组越界会覆盖返回地址，攻击者可借此劫持执行流。现代系统有**栈保护（canary，函数返回前校验哨兵值）、NX/DEP（栈不可执行）、ASLR（地址随机化）**。理解这些才能看懂「stack smashing detected」这类报错。',
      keys: ['返回地址覆盖', 'canary', 'NX / DEP', 'ASLR', 'stack smashing detected'],
      status: 'covered',
      notes: ['栈溢出与三种防护：canary、NX、ASLR'],
    },
    {
      id: 't23',
      title: '链接器与重定位',
      categories: ['com'],
      group: 'C语言',
      detail: '链接不只是拼接，还要做**符号解析**（找到每个未定义符号的最终定义）和**重定位**（把占位地址改成真实地址）。链接脚本控制段放在内存的哪个位置，这在嵌入式里极其重要——Flash 和 RAM 的地址分配全靠它。',
      keys: ['符号解析', '重定位', '链接脚本', 'Flash / RAM 地址分配'],
      status: 'covered',
      notes: ['链接器与重定位：符号解析和链接脚本'],
    },
    {
      id: 't24',
      title: '内核模块与设备节点',
      categories: ['linuxP'],
      group: 'Linux',
      detail: '`/dev` 下的文件是**设备节点**，分字符设备（逐字节读写，如串口）和块设备（按块读写，如硬盘）。驱动注册后由内核分配主/次设备号，用户空间通过 `open/read/write/ioctl` 访问硬件。这是「Linux 一切皆文件」的落地方式。',
      keys: ['/dev', '字符设备 / 块设备', '主次设备号', 'open / read / write / ioctl'],
      status: 'covered',
      notes: ['设备节点：字符设备、块设备与主次设备号'],
    },
    {
      id: 't25',
      title: '中断与实时性',
      categories: ['myproj'],
      group: '科普栏目',
      detail: '中断服务程序（ISR）要求极短，长任务要丢给主循环或任务队列。关键概念：中断向量表、优先级与嵌套、临界区、`volatile`（防止编译器把硬件寄存器变量优化掉）。做电机控制、串口通信必踩的坑都在这里。',
      keys: ['ISR 要短', '中断向量表', '优先级与嵌套', '临界区', 'volatile'],
      status: 'covered',
      notes: ['中断与实时性：ISR 为什么要短'],
    },
    {
      id: 't26',
      title: '反汇编与逆向入门',
      categories: ['linuxP'],
      group: '汇编',
      detail: '`objdump -d` 把机器码还原成汇编。阅读方法：先认函数**序言**（`push %rbp; mov %rsp,%rbp`）和**尾声**（`leave; ret`），再看参数装入、局部变量、返回值。不必逐条背指令，先能定位「这段在算加法」。是 CTF、漏洞分析的起点。',
      keys: ['objdump -d', '函数序言 / 尾声', '参数与返回值', 'CTF / 漏洞分析'],
      status: 'covered',
      notes: ['汇编', 'RISC-V', '读反汇编：从函数序言定位参数与返回值'],
    },
    {
      id: 't27',
      title: 'LSP 与编辑器原理',
      categories: ['tool'],
      group: '开发工具',
      detail: '语言服务器协议让编辑器获得跳转定义、补全、实时报错，原理是编辑器与后台语言服务通过 JSON-RPC 通信，服务端解析语法树与符号索引。理解它就能明白「为什么补全有时准有时不准」「为什么大项目索引要等」。',
      keys: ['JSON-RPC', '语法树', '符号索引', '跳转定义 / 补全 / 诊断'],
      status: 'covered',
      notes: ['Vim光标移动与跳转速查', 'LSP 是怎么让编辑器懂代码的'],
    },
  ],
};

export const LEVELS = [BEGINNER, INTERMEDIATE, ADVANCED];

/** 扁平化的全部知识点，顺序即页面展示顺序。 */
export const ALL_TOPICS = LEVELS.flatMap(level =>
  level.items.map(item => ({ ...item, levelId: level.id, levelName: level.name }))
);

/** 顶部统计：由数据自动汇总，避免手写数字与条目不一致。 */
export const STATS = (() => {
  const byStatus = { covered: 0, partial: 0, gap: 0 };
  for (const topic of ALL_TOPICS) byStatus[topic.status] += 1;
  return { total: ALL_TOPICS.length, ...byStatus };
})();

/* ── 学习路线建议：原文三段逐字保留 ───────────────────────────────── */
export const ROUTE_ADVICE = [
  {
    levelId: 'beginner',
    label: '入门层',
    text: '**入门层先走「C 编译四阶段 → GCC 参数 → Makefile」这条主线**，因为它同时点亮了编译器、构建工具、调试三块认知，性价比最高；Shell 和 Git 可以并行当日常练习。',
  },
  {
    levelId: 'intermediate',
    label: '进阶层',
    text: '**进阶层按「寄存器与栈帧 → GDB → 静态/动态库 → CMake」推进**，正好对应「看懂底层 → 会查问题 → 会组织多文件项目」三步，单片机方向则在交叉编译后接入。',
  },
  {
    levelId: 'advanced',
    label: '高阶层',
    text: '**高阶层不必按顺序全学**，按你的方向挑：想深入 Linux 选 initramfs、系统调用、虚拟内存；想做嵌入式选链接脚本、中断与实时性；想做安全选栈溢出与反汇编。',
  },
];

/* 必要补充：把原文「按方向挑」落成可点击的选题清单（只引用 id，不重复释义）。
 * 每条都指向本页对应知识点卡片，点击滚动定位。 */
export const DIRECTIONS = [
  {
    id: 'linux',
    name: 'Linux 深入',
    intro: '想深入 Linux 选 initramfs、系统调用、虚拟内存',
    topics: ['t19', 't20', 't21', 't24'],
  },
  {
    id: 'embedded',
    name: '嵌入式',
    intro: '想做嵌入式选链接脚本、中断与实时性',
    topics: ['t16', 't23', 't25', 't17'],
  },
  {
    id: 'security',
    name: '安全 / 逆向',
    intro: '想做安全选栈溢出与反汇编',
    topics: ['t22', 't26', 't11', 't15'],
  },
];
