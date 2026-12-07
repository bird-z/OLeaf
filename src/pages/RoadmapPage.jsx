import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageShell from '../components/MainCp/PageShell.jsx';
import ARTICLES from '../data/articles.json';
import {
  ALL_TOPICS,
  CATEGORY_LABELS,
  COVERAGE,
  DIRECTIONS,
  LEVELS,
  ROUTE_ADVICE,
  STATS,
} from '../data/learningRoadmap.js';
import PopularDocNav from './PopularDocNav.jsx';
import './RoadmapPage.css';

/* 知识普及 · 学习路线 / 选题地图（/roadmap）
 * ─────────────────────────────────────────────────────────────────────
 * 把「三个难度层级」的 27 个编程 / 嵌入式知识点整理成一张可浏览的路线图。
 * 与站内 52 篇笔记（32 篇原有 + 20 篇路线补充）的关系是「索引而非副本」：
 *   · 每条只保留选题池里的释义（data/learningRoadmap.js 逐字收录）；
 *   · 通过 notes 链接到文章详情页，本页不重复正文；
 *   · 20 个原本部分覆盖 / 待补充的知识点已按路线补齐专门笔记，
 *     每篇只写缺口、开头标明与已有笔记的分工，不复制原正文。
 * 状态筛选写 URL query（#/roadmap?status=gap），与归档页同款后退可恢复。
 * 颜色全部走 tokens.css 令牌，随深浅主题翻转；无额外动画依赖。
 */

const STATUS_FILTERS = [
  { key: 'all', label: '全部', count: STATS.total },
  { key: 'covered', label: COVERAGE.covered.label, count: STATS.covered },
  { key: 'partial', label: COVERAGE.partial.label, count: STATS.partial },
  { key: 'gap', label: COVERAGE.gap.label, count: STATS.gap },
];

const NO_OF = new Map(ALL_TOPICS.map((topic, index) => [topic.id, index + 1]));
const TOPIC_BY_ID = new Map(ALL_TOPICS.map(topic => [topic.id, topic]));

function articleTo(category, title) {
  return `/popular/${category}/${encodeURIComponent(title)}`;
}

function contributeTo(topic) {
  const query = new URLSearchParams({ topic: topic.title, category: topic.group });
  return `/contribute?${query.toString()}`;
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
      out.push(<code key={key} className="roadmap__code">{token.slice(1, -1)}</code>);
    }
    last = INLINE_PATTERN.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function scrollTo(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
}

/** 站内已有笔记：只做跳转，不复制正文；索引里被删掉的文章静默跳过。 */
function NoteLinks({ notes }) {
  if (!notes.length) return null;
  return (
    <div className="roadmap__notes">
      <span className="roadmap__notes-label">站内笔记</span>
      {notes.map(title => {
        const article = ARTICLES.find(item => item.title === title);
        if (!article) return null;
        return (
          <Link
            key={title}
            className="roadmap__note"
            to={articleTo(article.category, article.title)}
          >
            ↗ {article.title}
          </Link>
        );
      })}
    </div>
  );
}

function TopicCard({ topic }) {
  return (
    <li className={`roadmap__topic is-${topic.status}`} id={`topic-${topic.id}`}>
      <div className="roadmap__topic-head">
        <span className="roadmap__topic-no" aria-hidden="true">
          {String(NO_OF.get(topic.id)).padStart(2, '0')}
        </span>
        <h4 className="roadmap__topic-title">{topic.title}</h4>
        <span
          className={`roadmap__badge is-${topic.status}`}
          title={COVERAGE[topic.status].hint}
        >
          {COVERAGE[topic.status].label}
        </span>
      </div>

      <div className="roadmap__cats">
        {topic.categories.map(code => (
          <span className="roadmap__cat" key={code}>
            {code}
            {CATEGORY_LABELS[code] && <small>{CATEGORY_LABELS[code]}</small>}
          </span>
        ))}
      </div>

      <p className="roadmap__detail">{renderInline(topic.detail)}</p>

      <div className="roadmap__keys" aria-label="关键概念">
        {topic.keys.map(key => <span className="roadmap__key" key={key}>{key}</span>)}
      </div>

      <NoteLinks notes={topic.notes} />

      {topic.status !== 'covered' && (
        <div className="roadmap__gap">
          <p className="roadmap__gap-text">{topic.gapHint}</p>
          <Link className="roadmap__contribute" to={contributeTo(topic)}>
            ✎ 去投稿补这个选题
          </Link>
        </div>
      )}
    </li>
  );
}

export default function RoadmapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawStatus = searchParams.get('status');
  const status = ['covered', 'partial', 'gap'].includes(rawStatus) ? rawStatus : 'all';

  const visibleIds = useMemo(() => {
    const list = status === 'all'
      ? ALL_TOPICS
      : ALL_TOPICS.filter(topic => topic.status === status);
    return new Set(list.map(topic => topic.id));
  }, [status]);

  const setStatus = next => {
    const params = new URLSearchParams(searchParams);
    if (next === 'all') params.delete('status');
    else params.set('status', next);
    setSearchParams(params, { push: true });
  };

  /** 方向卡跳转：若目标被筛选隐藏，先回到「全部」，等重渲染后再滚动。 */
  const jumpToTopic = id => {
    if (visibleIds.has(id)) {
      scrollTo(`topic-${id}`);
      return;
    }
    const params = new URLSearchParams(searchParams);
    params.delete('status');
    setSearchParams(params, { push: true });
    requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(`topic-${id}`)));
  };

  return (
    <PageShell
      no="05"
      id="roadmap"
      title="学习路线"
      en="Learning Roadmap"
      lede="从 C 语言基础到内核机制：三层 27 个知识点，每条都链到站内对应笔记。"
      accent="eco"
      crumbs={[{ label: '首页', to: '/' }, { label: '知识普及', to: '/popular' }, { label: '学习路线' }]}
    >
      <div className="roadmap__layout">
        {/* 不传 filters：与归档 / 收藏 / 详情页同款左侧栏，「学习路线」入口高亮 */}
        <PopularDocNav />

        <div className="roadmap__content">
          <div className="roadmap__head">
            <h2 className="roadmap__heading">◇ 学习路线 · 编程 / 嵌入式选题地图</h2>
            <p className="roadmap__lede">
              面向有 C 语言基础的大一 / 大二学生，按入门 → 进阶 → 高阶三层整理 27 个知识点，
              每条都写明「是什么 + 为什么值得学 + 关键概念」。
            </p>
            <p className="roadmap__disclaimer" role="note">
              本页是<strong>路线与索引</strong>，不重复站内笔记的正文：27 个知识点已按路线补齐专门笔记，
              点「站内笔记」即可读全文；20 篇补充笔记只写原有笔记没覆盖到的部分，开头都标明了分工。
              投稿草稿仅保存在本机浏览器，不会上传。
            </p>
          </div>

          <section className="roadmap__stats" aria-label="知识点覆盖情况">
            <div className="roadmap__stat">
              <b>{STATS.total}</b><span>知识点</span>
            </div>
            <div className="roadmap__stat is-covered">
              <b>{STATS.covered}</b><span>{COVERAGE.covered.label}</span>
            </div>
            <div className="roadmap__stat is-partial">
              <b>{STATS.partial}</b><span>{COVERAGE.partial.label}</span>
            </div>
            <div className="roadmap__stat is-gap">
              <b>{STATS.gap}</b><span>{COVERAGE.gap.label}</span>
            </div>
            {/* 静态比例条：数值来自数据汇总，不是 JS 驱动的滚动进度变量 */}
            <div className="roadmap__bar" aria-hidden="true">
              <span className="roadmap__bar-seg is-covered" style={{ flex: STATS.covered }} />
              <span className="roadmap__bar-seg is-partial" style={{ flex: STATS.partial }} />
              <span className="roadmap__bar-seg is-gap" style={{ flex: STATS.gap }} />
            </div>
          </section>

          <div className="roadmap__toolbar">
            <div className="roadmap__filters" role="group" aria-label="按覆盖状态筛选">
              {STATUS_FILTERS.map(item => {
                // 补齐 20 篇后 partial / gap 计数为 0：按钮置灰并说明原因，
                // 不删状态定义，以后再出现缺口仍会自动恢复可点。
                const empty = item.key !== 'all' && item.count === 0;
                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`roadmap__filter${status === item.key ? ' is-active' : ''}`}
                    aria-pressed={status === item.key}
                    disabled={empty}
                    title={empty ? '该状态已全部补齐，暂无对应知识点' : undefined}
                    onClick={() => setStatus(item.key)}
                  >
                    {item.label} <span>{item.count}</span>
                  </button>
                );
              })}
            </div>
            <div className="roadmap__levels" role="group" aria-label="跳到难度层">
              {LEVELS.map(level => (
                <button
                  key={level.id}
                  type="button"
                  className="roadmap__level-jump"
                  onClick={() => scrollTo(`level-${level.id}`)}
                >
                  {level.ordinal} · {level.name}
                </button>
              ))}
            </div>
          </div>

          {LEVELS.map(level => {
            const items = level.items.filter(topic => visibleIds.has(topic.id));
            return (
              <section className="roadmap__level" id={`level-${level.id}`} key={level.id}>
                <header className="roadmap__level-head">
                  <h3 className="roadmap__level-title">
                    <span className="roadmap__level-ordinal">{level.ordinal}</span>
                    {level.name}
                  </h3>
                  <p className="roadmap__level-tagline">{level.tagline}</p>
                  <span className="roadmap__level-count">{items.length} / {level.items.length} 条</span>
                </header>
                {items.length > 0 ? (
                  <ol className="roadmap__topics">
                    {items.map(topic => <TopicCard key={topic.id} topic={topic} />)}
                  </ol>
                ) : (
                  <p className="roadmap__level-empty">当前筛选条件下，这一层没有匹配的知识点。</p>
                )}
              </section>
            );
          })}

          <section className="roadmap__advice" aria-labelledby="advice-title">
            <h3 className="roadmap__advice-title" id="advice-title">学习路线建议</h3>
            <ol className="roadmap__advice-list">
              {ROUTE_ADVICE.map(item => (
                <li key={item.levelId}>
                  <button
                    type="button"
                    className="roadmap__advice-level"
                    onClick={() => scrollTo(`level-${item.levelId}`)}
                  >
                    {item.label} ↗
                  </button>
                  <p>{renderInline(item.text)}</p>
                </li>
              ))}
            </ol>

            <h4 className="roadmap__dirs-title">按方向挑（原文建议 + 补齐的选题清单）</h4>
            <div className="roadmap__dir-grid">
              {DIRECTIONS.map(direction => (
                <div className="roadmap__dir" key={direction.id}>
                  <h5 className="roadmap__dir-name">{direction.name}</h5>
                  <p className="roadmap__dir-intro">{direction.intro}</p>
                  <ul className="roadmap__dir-list">
                    {direction.topics.map(id => {
                      const topic = TOPIC_BY_ID.get(id);
                      if (!topic) return null;
                      return (
                        <li key={id}>
                          <button
                            type="button"
                            className="roadmap__dir-topic"
                            onClick={() => jumpToTopic(id)}
                          >
                            {topic.title} →
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <Link className="roadmap__back" to="/popular">← 返回知识普及</Link>
        </div>
      </div>
    </PageShell>
  );
}
