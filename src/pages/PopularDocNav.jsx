import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation } from 'react-router-dom';
import ARTICLES from '../data/articles.json';
import { ALL_TAGS, DOC_GROUPS } from '../data/articleTags.js';
import { SIDEBAR_INTRO } from '../data/popularSidebar.js';
import { useComments } from '../lib/feedback.js';
import { useFavorites } from '../lib/favorites.js';
import { searchArticles } from '../lib/localSearch.js';
import {
  getServerSnapshot,
  getSnapshot,
  resolveTheme,
  setTheme,
  subscribe,
} from '../lib/theme.js';
import './PopularDocNav.css';

/* 知识普及 · 一体化左侧栏（按参考图归纳整理）
 * ─────────────────────────────────────────────────────────────────────
 * 把原先分散的两处收进同一个固定侧栏：
 *   · 顶部工具栏的「全文搜索 + 细粒度标签」 → 侧栏 ① ③ 板块
 *   · 左侧「6 分组知识体系目录」           → 侧栏 ② 板块
 * 自上而下：① 搜索 → ② 分类 → ③ 常用标签 → ④ 快捷入口 → ⑤ 栏目简介。
 * ⑤ 由原右侧栏迁入，恒在侧栏最下方；列表 / 详情 / 归档 / 热门四页共用。
 *
 * 范围仅限知识普及链路（列表页 + 文章详情页），不影响其他栏目。
 * - filters 为 null（文章详情页）时不渲染标签板块，即「进入正文自动隐藏标签栏」；
 *   搜索是全局能力，详情页仍保留。
 * - 分组折叠用原生 <details>/<summary>，状态存 localStorage，刷新/换页不丢。
 * - <1280px 收起为抽屉，按钮与面板 portal 到 body，避开 ScrollMask 的 clip-path。
 * - 颜色全部走 tokens.css 暗底系变量，主题由 lib/theme.js 统一控制。
 * - 不做多余动画：折叠、hover、抽屉均为即时状态切换。
 */

const STORAGE_KEY = 'oleaf:popular-docnav:collapsed';
/* 与 PopularPage.css / ArticlePage.css 的 @media (max-width: 1280px) 严格一致：
 * 用 px 而非 rem，避免浏览器默认字号不同时 JS 与 CSS 断点错位。 */
const COMPACT_MQ = '(max-width: 1280px)';

/* ④ 快捷入口：只指向站内真实存在的路由。
 * 「首页」→ /popular：知识科普栏目自身的首页（不是协会官网首页 /）。
 *   已与「前沿科普」合并，进去直接看六个方向的概念地图，不再显示原 52 篇列表；
 *   带 exact 标记，只在栏目首页高亮，进入文章详情页时不抢占当前位置。
 * 「笔记」→ /archive：栏目名由「归档」改为「笔记」（路径沿用 /archive，避免死链）；
 *   原右侧栏「最新发布」合并后的全量笔记页，带发布时间、侧栏标签分类与每篇标签；
 * 「热门笔记」→ /hot：原右侧栏「热门科普」合并后的独立页，承载点击量计量；
 * 「收藏」→ /favorites：文章详情页右上角星形按钮写入的本地收藏列表页，
 *   右侧角标实时显示收藏篇数（localStorage，不上传、不依赖账号）。
 * 「投稿/评论」→ /comments：默认落在评论汇总页；/contribute 是并列的投稿页，
 *   两者都算该入口激活；角标显示本地评论总数。
 * 「学习路线」→ /roadmap：三层 27 个知识点的选题地图，只索引已有笔记、不重复正文。
 * 「前沿科普」已并入「首页」，侧栏不再单列一栏，避免两个入口指向同一内容。 */
const QUICK_LINKS = [
  { label: '首页', icon: '⌂', to: '/popular', exact: true },
  { label: '学习路线', icon: '◇', to: '/roadmap' },
  { label: '笔记', icon: '▤', to: '/archive' },
  { label: '热门笔记', icon: '↑', to: '/hot' },
  { label: '收藏', icon: '☆', to: '/favorites', badge: 'favorites' },
  {
    label: '投稿/评论',
    icon: '✎',
    to: '/comments',
    activePaths: ['/comments', '/contribute'],
    badge: 'comments',
  },
  { label: '关于', icon: 'ⓘ', to: '/about' },
];

function articleTo(category, title) {
  return `/popular/${category}/${encodeURIComponent(title)}`;
}

function readCollapsed() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter(key => typeof key === 'string') : [];
  } catch {
    // 隐私模式 / 存储被禁用 / 旧值损坏：退回「全部展开」，不让页面报错
    return [];
  }
}

function useCompact() {
  const [compact, setCompact] = useState(() => window.matchMedia(COMPACT_MQ).matches);

  useEffect(() => {
    const mq = window.matchMedia(COMPACT_MQ);
    const onChange = event => setCompact(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return compact;
}

/* ① 全局搜索：索引标题/摘要/正文，纯客户端，零网络。
 * 结果内联展开在搜索框下方（不用 absolute 下拉）——侧栏本身是可滚动容器，
 * absolute 定位会被 overflow 裁掉。 */
function SidebarSearch({ onNavigate }) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchArticles(query), [query]);
  const hasQuery = query.trim().length > 0;

  return (
    <section className="docnav__block docnav__search" aria-label="全文搜索">
      <div className="docnav__search-box">
        <span className="docnav__search-icon" aria-hidden="true">⌕</span>
        <input
          type="search"
          className="docnav__search-input"
          value={query}
          placeholder="全文搜索笔记…"
          aria-label="全文搜索笔记"
          autoComplete="off"
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Escape') setQuery('');
          }}
        />
        {hasQuery && (
          <button
            type="button"
            className="docnav__search-clear"
            onClick={() => setQuery('')}
            aria-label="清空搜索"
          >
            ×
          </button>
        )}
      </div>

      {hasQuery && (
        <ul className="docnav__search-results" aria-label="全文搜索结果">
          {results.length === 0 ? (
            <li className="docnav__search-empty">没有匹配的笔记</li>
          ) : (
            results.map(({ article, snippet }) => (
              <li key={article.path}>
                <Link
                  className="docnav__search-result"
                  to={articleTo(article.category, article.title)}
                  onClick={() => {
                    setQuery('');
                    onNavigate?.();
                  }}
                >
                  <span className="docnav__search-result-title">{article.title}</span>
                  <span className="docnav__search-result-snippet">{snippet}</span>
                </Link>
              </li>
            ))
          )}
        </ul>
      )}
    </section>
  );
}

/* ② 分类：6 分组，箭头在标题左侧只负责折叠，分组名加粗，右侧篇数。
 * 子项仍是笔记标题，点击正常进详情页；当前文章高亮。 */
function CategoryTree({ groups, collapsed, onToggle, activeTitle, onNavigate }) {
  return (
    <section className="docnav__block" aria-labelledby="docnav-cat-title">
      <h2 className="docnav__section-title" id="docnav-cat-title">分类</h2>

      <nav className="docnav__tree" aria-label="知识体系目录">
        {groups.map(group => {
          const isCollapsed = collapsed.includes(group.name);
          const isCurrent = Boolean(activeTitle) && group.items.some(a => a.title === activeTitle);

          return (
            <details
              className="docnav__group"
              key={group.name}
              open={!isCollapsed}
              onToggle={event => onToggle(group.name, event.currentTarget.open)}
            >
              <summary className={`docnav__group-title${isCurrent ? ' is-current' : ''}`}>
                <span className="docnav__chevron" aria-hidden="true">{isCollapsed ? '▸' : '▾'}</span>
                <span className="docnav__group-name">{group.name}</span>
                <span className="docnav__group-count">{group.items.length}</span>
              </summary>

              <ul className="docnav__items">
                {group.items.map(article => {
                  const isActive = activeTitle === article.title;
                  return (
                    <li key={article.path}>
                      <Link
                        className={`docnav__item${isActive ? ' is-active' : ''}`}
                        to={articleTo(article.category, article.title)}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={onNavigate}
                      >
                        {article.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </nav>
    </section>
  );
}

/* ③ 常用标签：细粒度属性，多选原地筛选，状态由父级写进 URL query。 */
function TagBlock({ filters }) {
  return (
    <section className="docnav__block" aria-labelledby="docnav-tag-title">
      <h2 className="docnav__section-title" id="docnav-tag-title">常用标签</h2>
      <p className="docnav__hint">点击标签原地筛选，可多选叠加；状态记录在 URL 中</p>

      <div className="docnav__tags" role="group" aria-label="按属性标签筛选">
        {ALL_TAGS.map(tag => {
          const isSelected = filters.selected.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              className={`docnav__tag${isSelected ? ' is-selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => filters.onToggle(tag)}
            >
              {tag}
            </button>
          );
        })}
      </div>

      <div className="docnav__tag-foot">
        {filters.selected.length > 0 && (
          <button type="button" className="docnav__clear" onClick={filters.onClear}>
            清空筛选 ({filters.selected.length})
          </button>
        )}
        <span className="docnav__count" aria-live="polite">{filters.resultCount} 篇</span>
      </div>
    </section>
  );
}

/* ④ 快捷入口 + 主题切换：复用全站 lib/theme.js，不另起一套状态。 */
function QuickLinks({ onNavigate }) {
  const location = useLocation();
  const stored = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isDark = resolveTheme(stored) === 'dark';
  // 与详情页星标 / 评论区共用同一份本地快照：写入后角标即时变化，无需刷新
  const favorites = useFavorites();
  const comments = useComments();

  return (
    <nav className="docnav__block docnav__quick" aria-label="快捷功能入口">
      {QUICK_LINKS.map(link => {
        // activePaths：一个入口对应多个独立页面时（评论 / 投稿）都保持高亮
        const isActive = link.activePaths
          ? link.activePaths.some(prefix => location.pathname.startsWith(prefix))
          : (link.to
            && (link.exact
              ? location.pathname === link.to
              : location.pathname.startsWith(link.to)));
        const count = link.badge === 'favorites'
          ? favorites.length
          : link.badge === 'comments' ? comments.length : 0;
        const showStar = link.badge === 'favorites' && count > 0;

        return (
          <Link
            key={link.label}
            className={`docnav__quick-item${isActive ? ' is-active' : ''}`}
            to={link.to}
            onClick={onNavigate}
          >
            <span className="docnav__quick-icon" aria-hidden="true">
              {showStar ? '★' : link.icon}
            </span>
            {link.label}
            {link.badge && count > 0 && (
              <span
                className="docnav__quick-badge"
                aria-label={link.badge === 'favorites' ? `已收藏 ${count} 篇` : `${count} 条评论`}
              >
                {count > 99 ? '99+' : count}
              </span>
            )}
          </Link>
        );
      })}

      <button
        type="button"
        className="docnav__quick-item docnav__quick-theme"
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        title={`切换到${isDark ? '浅色' : '深色'}模式`}
      >
        <span className="docnav__quick-icon" aria-hidden="true">{isDark ? '☾' : '☀'}</span>
        {isDark ? '深色模式' : '浅色模式'}
      </button>
    </nav>
  );
}

/* ⑤ 栏目简介：由原右侧栏迁入，恒在侧栏最下方。
 * 纯静态文案，不参与搜索 / 筛选，也不随主题另起一套规则。 */
function SidebarIntro() {
  return (
    <footer className="docnav__intro">
      <p className="docnav__intro-text">{SIDEBAR_INTRO}</p>
    </footer>
  );
}

function SidebarContent({ groups, collapsed, onToggle, activeTitle, filters, onNavigate }) {
  return (
    <div className="docnav">
      <SidebarSearch onNavigate={onNavigate} />
      <CategoryTree
        groups={groups}
        collapsed={collapsed}
        onToggle={onToggle}
        activeTitle={activeTitle}
        onNavigate={onNavigate}
      />
      {filters && <TagBlock filters={filters} />}
      <QuickLinks onNavigate={onNavigate} />
      <SidebarIntro />
    </div>
  );
}

function PopularDocNav({ activeTitle = null, filters = null }) {
  const compact = useCompact();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(readCollapsed);

  // 分组 → 文章：以 title 精确匹配索引，未匹配到的标题静默跳过（不报错）
  const groups = useMemo(
    () => DOC_GROUPS.map(group => ({
      name: group.name,
      items: group.titles
        .map(title => ARTICLES.find(article => article.title === title))
        .filter(Boolean),
    })),
    []
  );

  // 折叠记录持久化：只写分组名数组，不写正文/摘要
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(collapsed));
    } catch {
      // 存储不可用时仅本次会话有效，不影响使用
    }
  }, [collapsed]);

  // 视口变宽回到常驻模式时，收起抽屉，避免残留遮罩
  useEffect(() => {
    if (!compact) setDrawerOpen(false);
  }, [compact]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = event => {
      if (event.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  // 原生 details 的 toggle 事件在挂载时也可能触发：只在状态真的变化时写入，
  // 避免把「全部展开」的初始状态误记成用户折叠。
  const toggle = (name, isOpen) =>
    setCollapsed(prev => {
      const has = prev.includes(name);
      if (isOpen === !has) return prev;
      return isOpen ? prev.filter(key => key !== name) : [...prev, name];
    });

  const content = (
    <SidebarContent
      groups={groups}
      collapsed={collapsed}
      onToggle={toggle}
      activeTitle={activeTitle}
      filters={filters}
      onNavigate={() => setDrawerOpen(false)}
    />
  );

  if (compact) {
    return createPortal(
      <>
        <button
          type="button"
          className="docnav__toggle"
          aria-expanded={drawerOpen}
          aria-controls="docnav-drawer"
          onClick={() => setDrawerOpen(open => !open)}
        >
          <span aria-hidden="true">☰</span> 目录
        </button>

        <div
          className={`docnav__scrim${drawerOpen ? ' is-open' : ''}`}
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
        />

        <div
          id="docnav-drawer"
          className={`docnav__drawer${drawerOpen ? ' is-open' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label="知识普及导航"
          aria-hidden={!drawerOpen}
        >
          <button
            type="button"
            className="docnav__close"
            onClick={() => setDrawerOpen(false)}
            aria-label="关闭目录"
          >
            ×
          </button>
          {content}
        </div>
      </>,
      document.body
    );
  }

  return <aside className="docnav__dock" aria-label="知识普及导航">{content}</aside>;
}

export default PopularDocNav;
