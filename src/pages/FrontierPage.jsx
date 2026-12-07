import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageShell from '../components/MainCp/PageShell.jsx';
import ARTICLES from '../data/articles.json';
import { ALL_TOPICS, DIRECTIONS, STATS, USAGE } from '../data/frontierTopics.js';
import PopularDocNav from './PopularDocNav.jsx';
import './FrontierPage.css';

/* 知识普及 · 栏目首页（/popular）
 * ─────────────────────────────────────────────────────────────────────
 * 首页与「前沿科普」合并后，本组件直接挂在 /popular：原先的 52 篇文章列表不再显示，
 * 首页内容整体替换为「六个方向逐一展开」的科普向选题池：
 *   · 方向介绍 + 25 个选题的「是什么 → 核心概念 → 为什么重要 → 入门要点」
 *     由 data/frontierTopics.js 逐字收录，页面只做结构化渲染；
 *   · 与站内 52 篇 How-to 实操笔记的关系是「链接而非副本」：
 *     notes 只存真实标题，点进去读原文，本页不复制任何笔记正文；
 *   · 方向筛选写 URL query（#/popular?dir=ai），与学习路线 / 归档页
 *     同款：浏览器后退可恢复，切换方向不新增独立路由。
 * 颜色全部走 tokens.css 令牌，随深浅主题翻转；无额外动画依赖。
 */

const NO_OF = new Map(ALL_TOPICS.map((topic, index) => [topic.id, index + 1]));
const SLUGS = new Set(DIRECTIONS.map(direction => direction.slug));

function articleTo(category, title) {
  return `/popular/${category}/${encodeURIComponent(title)}`;
}

/** 只解析选题池里的两种行内标记：**加粗** 与 `代码`，不引入 Markdown 依赖。 */
const INLINE_PATTERN = /(\*\*[^*]+\*\*|`[^`]+`)/g;
function renderInline(text) {
  const out = [];
  let last = 0;
  let match;
  INLINE_PATTERN.lastIndex = 0;
  while ((match = INLINE_PATTERN.exec(text)) !== null) {
    if (match.index > last) out.push(text.slice(last, match.index));
    const token = match[0];
    const key = String(match.index);
    if (token.startsWith('**')) {
      out.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    } else {
      out.push(<code key={key} className="frontier__code">{token.slice(1, -1)}</code>);
    }
    last = INLINE_PATTERN.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function scrollToTop() {
  const target = document.getElementById('frontier-directions');
  if (!target) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
}

/** 站内实操笔记：只跳转、不复制正文；索引里被删掉的文章静默跳过。 */
function NoteLinks({ notes }) {
  return (
    <div className="frontier__notes">
      <span className="frontier__notes-label">站内笔记</span>
      {notes.length === 0 ? (
        <span className="frontier__notes-empty">暂无对应实操笔记（本条只做概念科普）</span>
      ) : (
        notes.map(title => {
          const article = ARTICLES.find(item => item.title === title);
          if (!article) return null;
          return (
            <Link
              key={title}
              className="frontier__note"
              to={articleTo(article.category, article.title)}
            >
              ↗ {article.title}
            </Link>
          );
        })
      )}
    </div>
  );
}

function TopicCard({ topic }) {
  return (
    <li className="frontier__topic" id={`frontier-topic-${topic.id}`}>
      <div className="frontier__topic-head">
        <span className="frontier__topic-no" aria-hidden="true">
          {String(NO_OF.get(topic.id)).padStart(2, '0')}
        </span>
        <h4 className="frontier__topic-title">{topic.title}</h4>
      </div>

      <dl className="frontier__parts">
        <div className="frontier__part">
          <dt>是什么</dt>
          <dd>{renderInline(topic.what)}</dd>
        </div>

        <div className="frontier__part">
          <dt>核心概念</dt>
          <dd>
            <ul className="frontier__concepts">
              {topic.concepts.map((concept, index) => (
                <li key={`${topic.id}-${index}`}>
                  {concept.term && <strong className="frontier__term">{concept.term}</strong>}
                  {concept.term && '：'}
                  {renderInline(concept.desc)}
                </li>
              ))}
            </ul>
          </dd>
        </div>

        <div className="frontier__part">
          <dt>为什么重要</dt>
          <dd>{renderInline(topic.why)}</dd>
        </div>

        <div className="frontier__part">
          <dt>入门要点</dt>
          <dd>{renderInline(topic.start)}</dd>
        </div>
      </dl>

      <NoteLinks notes={topic.notes} />
    </li>
  );
}

function DirectionSection({ direction }) {
  return (
    <section className="frontier__direction" id={`frontier-dir-${direction.slug}`}>
      <header className="frontier__dir-head">
        <h3 className="frontier__dir-title">
          <span className="frontier__dir-ordinal">{direction.ordinal}</span>
          {direction.name}
        </h3>
        <span className="frontier__dir-count">{direction.topics.length} 个选题</span>
      </header>
      <p className="frontier__dir-intro">{renderInline(direction.intro)}</p>

      <ol className="frontier__topics">
        {direction.topics.map(topic => <TopicCard key={topic.id} topic={topic} />)}
      </ol>
    </section>
  );
}

export default function FrontierPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawDir = searchParams.get('dir');
  const dir = rawDir && SLUGS.has(rawDir) ? rawDir : 'all';

  const visible = useMemo(
    () => (dir === 'all' ? DIRECTIONS : DIRECTIONS.filter(item => item.slug === dir)),
    [dir]
  );

  const setDir = next => {
    const params = new URLSearchParams(searchParams);
    if (next === 'all') params.delete('dir');
    else params.set('dir', next);
    setSearchParams(params, { push: true });
    // 切到单方向后回到卡片区顶部，避免停留在上一方向的长文中段
    requestAnimationFrame(() => requestAnimationFrame(scrollToTop));
  };

  return (
    <PageShell
      no="05"
      id="frontier"
      title="前沿科普"
      en="Frontier Briefs"
      lede="六个方向、25 个概念选题：讲清它是什么、为什么值得了解，动手部分链回站内实操笔记。"
      accent="eco"
      crumbs={[{ label: '协会首页', to: '/' }, { label: '知识普及 · 前沿科普' }]}
    >
      <div className="frontier__layout">
        {/* 不传 filters：与归档 / 学习路线 / 收藏页同款左侧栏，「首页」入口高亮 */}
        <PopularDocNav />

        <div className="frontier__content">
          <div className="frontier__head">
            <h2 className="frontier__heading">◈ 前沿科普 · 六个方向的概念地图</h2>
            <p className="frontier__lede">
              面向大学生的科普向选题池：每个方向先讲它在关注什么，再按
              「是什么 → 核心概念 → 为什么重要 → 入门要点」四段展开。
              只讲概念与趋势，不堆命令、不写实操教程。
            </p>
            <p className="frontier__disclaimer" role="note">
              本页是<strong>概念科普与选题池</strong>，不重复站内 52 篇实操笔记的正文：
              有对应笔记的选题，底部「站内笔记」直接链到原文；没有的如实留白。
              原文未按单条选题标注「入门 / 进阶」，本页统一按概念科普呈现，写稿时可再自行分层。
            </p>
          </div>

          <section className="frontier__stats" aria-label="前沿科普选题统计">
            <div className="frontier__stat"><b>{STATS.directions}</b><span>方向</span></div>
            <div className="frontier__stat"><b>{STATS.topics}</b><span>选题</span></div>
            <div className="frontier__stat is-linked">
              <b>{STATS.withNotes}</b><span>已关联实操笔记</span>
            </div>
            <div className="frontier__stat"><b>{STATS.linkedNotes}</b><span>篇站内笔记</span></div>
            {/* 静态比例条：数值来自数据汇总，不是 JS 驱动的滚动进度变量 */}
            <div className="frontier__bar" aria-hidden="true">
              <span
                className="frontier__bar-seg"
                style={{ flex: STATS.withNotes }}
              />
              <span
                className="frontier__bar-empty"
                style={{ flex: STATS.topics - STATS.withNotes }}
              />
            </div>
          </section>

          <div className="frontier__toolbar">
            <div className="frontier__filters" role="group" aria-label="按方向筛选">
              <button
                type="button"
                className={`frontier__filter${dir === 'all' ? ' is-active' : ''}`}
                aria-pressed={dir === 'all'}
                onClick={() => setDir('all')}
              >
                全部 <span>{STATS.topics}</span>
              </button>
              {DIRECTIONS.map(direction => (
                <button
                  key={direction.slug}
                  type="button"
                  className={`frontier__filter${dir === direction.slug ? ' is-active' : ''}`}
                  aria-pressed={dir === direction.slug}
                  onClick={() => setDir(direction.slug)}
                >
                  {direction.name} <span>{direction.topics.length}</span>
                </button>
              ))}
            </div>
            <span className="frontier__filter-hint">
              {dir === 'all' ? '六个方向全部展开' : '筛选状态记录在 URL 中，后退可恢复'}
            </span>
          </div>

          <div id="frontier-directions" className="frontier__directions">
            {visible.map(direction => (
              <DirectionSection key={direction.slug} direction={direction} />
            ))}
          </div>

          <section className="frontier__usage" aria-labelledby="frontier-usage-title">
            <h3 className="frontier__usage-title" id="frontier-usage-title">
              怎么用这份拓展内容
            </h3>
            <ul className="frontier__usage-list">
              {USAGE.map(item => (
                <li key={item.term}>
                  <strong>{item.term}</strong>：{renderInline(item.text)}
                </li>
              ))}
            </ul>
            <p className="frontier__usage-note">
              原文末尾另提议「整理成 Markdown 文档 / 挑一个方向写完整范文」，本页已把内容落进网站，故未再生成独立文档。
            </p>
          </section>

          {/* 首页已改成本页，不能再自链；52 篇实操笔记改从「笔记」页进入 */}
          <Link className="frontier__back" to="/archive">← 查看全部笔记</Link>
        </div>
      </div>
    </PageShell>
  );
}
