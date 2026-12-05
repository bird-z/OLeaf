/* 知识普及侧栏 / 热门笔记的静态配置
 *
 * 本文件独立于 articles.json，重跑 scripts/sync-articles.mjs 不会覆盖。
 * 目前只承载两处数据（都不含编造的发布时间与阅读量）：
 *
 * ① SIDEBAR_INTRO → 左侧一体化导航 PopularDocNav.jsx 最下方的栏目简介
 *    （原挂在右侧栏 PopularSidebar.jsx，按需求迁入左栏；右侧栏已停止挂载）。
 * ② 原「最新发布」→ 已合并进 /archive 归档页：全量 32 篇按发布时间倒序，
 *    时间数据见 src/data/articleDates.js，本文件不再维护 LATEST_POSTS。
 * ③ HOT_POSTS → /hot「热门笔记」页（src/pages/HotNotesPage.jsx）的候选池：
 *    10 篇，标题/分类均取自 articles.json，按本地点击量降序，
 *    见 src/lib/popularClicks.js；views 仍是占位。
 *    点击量不写在本配置里，由有效阅读在浏览器本地累计。
 */

/* ① 栏目简介（左栏底部） */
export const SIDEBAR_INTRO = '知识普及｜面向大众的生物、交叉科创科普';

/* ③ 热门笔记（/hot）候选池：右侧栏的「热门科普」已合并进该页。
 * 共 10 篇，views 为 null 时保留占位；实际排序改用本地点击量。 */
export const HOT_POSTS = [
  { title: 'html', category: 'web', views: null },
  { title: 'Curl', category: 'web', views: null },
  { title: 'gcc', category: 'AI', views: null },
  { title: '汇编', category: 'AI', views: null },
  { title: 'yolov10', category: 'tool', views: null },
  { title: 'CMake-理解与实践', category: 'AI', views: null },
  { title: 'pthreads', category: 'AI', views: null },
  { title: 'Vim光标移动与跳转速查', category: 'AI', views: null },
  { title: '一段 C 代码是怎么跑起来的？拆解 GCC 编译流程', category: 'linuxP', views: null },
  { title: 'git', category: 'tool', views: null },
];
