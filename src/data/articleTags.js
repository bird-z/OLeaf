/* 知识普及 · 分组与标签元数据
 *
 * 与 articles.json 解耦：sync-articles.mjs 重跑只会重写索引，不会覆盖本文件。
 * 两份清单都以 title 精确匹配；标题变更或新增文章时在这里补一条即可。
 *
 * DOC_GROUPS  左侧知识体系侧栏的 6 个分组，只放笔记标题，不承担筛选职责。
 * ARTICLE_TAGS 细粒度属性标签（gcc / gdb / vim / AI / 编译链 / 工程实践 …），
 *              刻意避开「汇编 / C语言 / CMake / 开发工具 / Linux / 科普栏目」
 *              这类分组名，消除侧栏与顶部标签栏的重复感。
 * ALL_TAGS     由 ARTICLE_TAGS 自动汇总（按出现频次降序），无需手工维护顺序。
 */

/* ── 左侧 6 分组：每篇只归属一组，顺序即侧栏展示顺序 ── */
export const DOC_GROUPS = [
  {
    name: '汇编',
    titles: [
      '汇编',
      'RISC-V',
      '读反汇编：从函数序言定位参数与返回值',
      '函数调用与栈帧：参数、返回地址与 System V AMD64',
    ],
  },
  {
    name: 'C语言',
    titles: [
      'gcc',
      'pthreads',
      '并发',
      '同步',
      '一段 C 代码是怎么跑起来的？拆解 GCC 编译流程',
      'GDB 实操：断点、观察点与 core dump',
      '进程地址空间四段式：代码段、数据段、堆与栈',
      '静态库与动态库：.a、.so 与三个路径参数',
      '目标文件与 ELF：section、segment 与符号表',
      '栈溢出与三种防护：canary、NX、ASLR',
      '链接器与重定位：符号解析和链接脚本',
    ],
  },
  {
    name: 'CMake',
    titles: [
      'CMake-理解与实践',
      'Make',
      'make and Cmake',
      '交叉编译：目标三元组与 sysroot',
    ],
  },
  {
    name: '开发工具',
    titles: [
      'Vim光标移动与跳转速查',
      '正则表达',
      'Note',
      'git',
      'Curl',
      'scrapy',
      '包管理器：依赖树、版本约束与锁文件',
      'LSP 是怎么让编辑器懂代码的',
    ],
  },
  {
    name: 'Linux',
    titles: [
      'claude',
      'lsinitramfs',
      'opition',
      'pipe',
      'Shell 与环境变量：PATH、export 与持久化',
      'sed 与 awk：按行替换和按列统计',
      '归档与压缩：tar、cpio 与 gzip 的分工',
      '从加电到 systemd：initramfs 为什么存在',
      '系统调用：用户态如何请内核代劳',
      '虚拟内存与分页：MMU、页表与写时复制',
      '设备节点：字符设备、块设备与主次设备号',
    ],
  },
  {
    name: '科普栏目',
    titles: [
      'jxau proj',
      'Pi',
      'data',
      'full stack',
      'Algorithm',
      'temp',
      'yolov10',
      'API',
      'Backend',
      'class1',
      'html',
      'ReactStart',
      'STM32 外设入门：时钟、GPIO 与三种开发方式',
      '中断与实时性：ISR 为什么要短',
    ],
  },
];

/* ── 细粒度属性标签 ── */
export const ARTICLE_TAGS = {
  '汇编': ['gdb', '调试', '编译链'],
  'claude': ['AI', 'shell'],
  'CMake-理解与实践': ['构建', '编译链', '工程实践'],
  'gcc': ['gcc', 'gdb', '调试'],
  'lsinitramfs': ['shell', '调试'],
  'pthreads': ['线程', '工程实践'],
  'Vim光标移动与跳转速查': ['vim', '工程实践'],
  '正则表达': ['正则', 'shell'],
  'Make': ['构建', '编译链'],
  'make and Cmake': ['构建', '编译链', '工程实践'],
  'Note': ['笔记', '工程实践'],
  'opition': ['grep', '正则', 'shell'],
  'pipe': ['shell', '线程'],
  'RISC-V': ['编译链', '调试'],
  'jxau proj': ['爬虫', 'python'],
  'scrapy': ['爬虫', 'python'],
  'Pi': ['嵌入式', '工程实践'],
  '并发': ['线程', 'gdb', '调试'],
  '同步': ['线程', '锁'],
  '一段 C 代码是怎么跑起来的？拆解 GCC 编译流程': ['gcc', '编译链', '调试'],
  'data': ['爬虫', '工程实践'],
  'full stack': ['http', '工程实践'],
  'Algorithm': ['笔记', '工程实践'],
  'git': ['git', '工程实践'],
  'temp': ['笔记'],
  'yolov10': ['AI', 'python'],
  'API': ['http', '前端'],
  'Backend': ['http', '工程实践'],
  'class1': ['html', '前端'],
  'Curl': ['curl', 'http'],
  'html': ['html', '前端'],
  'ReactStart': ['react', '前端'],
  'Shell 与环境变量：PATH、export 与持久化': ['shell', '工程实践'],
  '包管理器：依赖树、版本约束与锁文件': ['工程实践', '构建'],
  'sed 与 awk：按行替换和按列统计': ['shell', '正则'],
  'GDB 实操：断点、观察点与 core dump': ['gdb', '调试'],
  '进程地址空间四段式：代码段、数据段、堆与栈': ['内存', '工程实践'],
  '交叉编译：目标三元组与 sysroot': ['交叉编译', '构建'],
  '归档与压缩：tar、cpio 与 gzip 的分工': ['shell', '工程实践'],
  '从加电到 systemd：initramfs 为什么存在': ['内核', 'shell'],
  '读反汇编：从函数序言定位参数与返回值': ['编译链', '调试'],
  'LSP 是怎么让编辑器懂代码的': ['工程实践', 'LSP'],
  '函数调用与栈帧：参数、返回地址与 System V AMD64': ['内存', '编译链'],
  '静态库与动态库：.a、.so 与三个路径参数': ['编译链', '构建'],
  '目标文件与 ELF：section、segment 与符号表': ['编译链', '调试'],
  'STM32 外设入门：时钟、GPIO 与三种开发方式': ['嵌入式', '工程实践'],
  '系统调用：用户态如何请内核代劳': ['内核', '调试'],
  '虚拟内存与分页：MMU、页表与写时复制': ['内存', '内核'],
  '栈溢出与三种防护：canary、NX、ASLR': ['内存', '调试'],
  '链接器与重定位：符号解析和链接脚本': ['编译链', '嵌入式'],
  '设备节点：字符设备、块设备与主次设备号': ['内核', '工程实践'],
  '中断与实时性：ISR 为什么要短': ['嵌入式', '工程实践'],
};

/** 取某篇文章的标签；未配置时返回空数组（页面不渲染徽章，不报错）。 */
export function tagsOf(title) {
  return ARTICLE_TAGS[title] ?? [];
}

/** 取某篇文章所属的知识体系分组名；未分组时返回 null。 */
export function groupOf(title) {
  const group = DOC_GROUPS.find(item => item.titles.includes(title));
  return group ? group.name : null;
}

/** 顶部筛选栏的标签全集：按出现频次降序，常用属性排前面。 */
export const ALL_TAGS = (() => {
  const counts = new Map();
  for (const tags of Object.values(ARTICLE_TAGS)) {
    for (const tag of tags) counts.set(tag, (counts.get(tag) || 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-Hans-CN'))
    .map(([tag]) => tag);
})();
