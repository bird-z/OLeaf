import { SIDEBAR_INTRO } from '../data/popularSidebar.js';
import './PopularSidebar.css';

/* 知识普及 · 右侧栏（30% / sticky）—— 当前已停止挂载，文件保留备用。
 * ① 栏目简介 → 按需求迁入左侧栏 PopularDocNav.jsx 底部；
 * ②「最新发布」→ 已合并进 /archive 归档页（全量笔记 + 发布时间 + 默认倒序）；
 * ③「热门科普」→ 已合并进 /hot 热门笔记页（点击量计量、99+ 上限）。
 * 简介迁走后右侧栏已无内容，PopularPage.jsx 不再渲染本组件，
 * 列表页栅格由三列改为「左导航 + 主内容」两列。
 * 若日后要恢复右栏：重新在 PopularPage.jsx 引入本组件，并把
 * PopularPage.css 的 grid-template-columns 补回第三列即可。
 */
function PopularSidebar() {
  return (
    <aside className="popular__aside" aria-label="知识普及栏目信息">
      <p className="popular__intro">{SIDEBAR_INTRO}</p>
    </aside>
  );
}

export default PopularSidebar;
