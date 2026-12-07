/* 归档页「发布时间」快照（独立维护，不被 sync-articles.mjs 覆盖）
 *
 * 背景：articles.json 只有 title/category/excerpt/minutes/path/file，32 篇 md
 *       没有 frontmatter 也没有日期字段，git 里这些笔记只有两次批量提交。
 *       为避免编造日期，这里记录每篇 md 文件在磁盘上的最后修改时间（ISO），
 *       作为「收录时间」的近似值，一次性快照，不随之后的文件变动而变。
 *
 * 拿到真实发布日期后：把对应值改成 'YYYY-MM-DD' 即可（完整 ISO 也可），
 *       归档页的显示与倒序排序会自动生效，无需改任何组件。
 * 值为 null 时归档页显示「—」并排在列表末尾。
 *
 * 本文件独立于 articles.json，重跑 scripts/sync-articles.mjs 不会覆盖。
 */

export const ARTICLE_DATES = {
  'AI__汇编.md': '2026-11-17T03:34:12.037Z',
  'AI__claude.md': '2026-11-17T03:34:12.028Z',
  'AI__CMake-理解与实践.md': '2026-11-17T03:34:12.024Z',
  'AI__gcc.md': '2026-11-17T03:34:12.030Z',
  'AI__lsinitramfs.md': '2026-11-17T03:34:12.032Z',
  'AI__pthreads.md': '2026-11-17T03:34:12.035Z',
  'AI__Vim光标移动与跳转速查.md': '2026-11-17T03:34:12.025Z',
  'com__正则表达.md': '2026-11-17T03:34:12.049Z',
  'com__Make.md': '2026-11-17T03:34:12.040Z',
  'com__make and Cmake.md': '2026-11-17T03:34:12.045Z',
  'com__Note.md': '2026-11-17T03:34:12.041Z',
  'com__opition.md': '2026-11-17T03:34:12.047Z',
  'com__pipe.md': '2026-11-17T03:34:12.048Z',
  'com__RISC-V.md': '2026-11-17T03:34:12.043Z',
  'crawlerL__jxau proj.md': '2026-11-17T03:34:12.050Z',
  'crawlerL__scrapy.md': '2026-11-17T03:34:12.052Z',
  'Harness__Pi.md': '2026-11-17T03:34:12.037Z',
  'linuxP__并发.md': '2026-11-17T03:34:12.056Z',
  'linuxP__同步.md': '2026-11-17T03:34:12.055Z',
  'linuxP__一段 C 代码是怎么跑起来的？拆解 GCC 编译流程.md': '2026-11-19T13:20:01.632Z',
  'myproj__data.md': '2026-11-17T03:34:12.058Z',
  'myproj__full stack.md': '2026-11-17T03:34:12.060Z',
  'tool__Algorithm.md': '2026-11-17T03:34:12.061Z',
  'tool__git.md': '2026-11-17T03:34:12.062Z',
  'tool__temp.md': '2026-11-17T03:34:12.063Z',
  'tool__yolov10.md': '2026-11-17T03:34:12.065Z',
  'web__API.md': '2026-11-17T03:34:12.068Z',
  'web__Backend.md': '2026-11-17T03:34:12.070Z',
  'web__class1.md': '2026-11-17T03:34:12.075Z',
  'web__Curl.md': '2026-11-17T03:34:12.071Z',
  'web__html.md': '2026-11-17T03:34:12.076Z',
  'web__ReactStart.md': '2026-11-17T03:34:12.073Z',
  'roadmap__Shell 与环境变量：PATH、export 与持久化.md': '2026-11-28T13:41:27.148Z',
  'roadmap__包管理器：依赖树、版本约束与锁文件.md': '2026-11-28T13:41:27.189Z',
  'roadmap__sed 与 awk：按行替换和按列统计.md': '2026-11-28T13:41:27.241Z',
  'roadmap__GDB 实操：断点、观察点与 core dump.md': '2026-11-28T13:41:27.308Z',
  'roadmap__进程地址空间四段式：代码段、数据段、堆与栈.md': '2026-11-28T13:41:27.355Z',
  'roadmap__交叉编译：目标三元组与 sysroot.md': '2026-11-28T13:42:51.067Z',
  'roadmap__归档与压缩：tar、cpio 与 gzip 的分工.md': '2026-11-28T13:42:51.111Z',
  'roadmap__从加电到 systemd：initramfs 为什么存在.md': '2026-11-28T13:42:51.162Z',
  'roadmap__读反汇编：从函数序言定位参数与返回值.md': '2026-11-28T13:42:51.234Z',
  'roadmap__LSP 是怎么让编辑器懂代码的.md': '2026-11-28T13:42:51.282Z',
  'roadmap__函数调用与栈帧：参数、返回地址与 System V AMD64.md': '2026-11-28T13:44:12.489Z',
  'roadmap__静态库与动态库：.a、.so 与三个路径参数.md': '2026-11-28T13:44:12.528Z',
  'roadmap__目标文件与 ELF：section、segment 与符号表.md': '2026-11-28T13:44:12.584Z',
  'roadmap__STM32 外设入门：时钟、GPIO 与三种开发方式.md': '2026-11-28T13:44:12.654Z',
  'roadmap__系统调用：用户态如何请内核代劳.md': '2026-11-28T13:44:12.702Z',
  'roadmap__虚拟内存与分页：MMU、页表与写时复制.md': '2026-11-28T13:45:41.879Z',
  'roadmap__栈溢出与三种防护：canary、NX、ASLR.md': '2026-11-28T13:45:41.923Z',
  'roadmap__链接器与重定位：符号解析和链接脚本.md': '2026-11-28T13:45:41.987Z',
  'roadmap__设备节点：字符设备、块设备与主次设备号.md': '2026-11-28T13:45:42.038Z',
  'roadmap__中断与实时性：ISR 为什么要短.md': '2026-11-28T13:45:42.091Z',
};

export function dateOf(file) {
  return ARTICLE_DATES[file] ?? null;
}

/* 页面显示只到日；'YYYY-MM-DD' 与完整 ISO 都兼容 */
export function formatDate(iso) {
  return iso ? String(iso).slice(0, 10) : '—';
}
