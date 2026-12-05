import { Link } from 'react-router-dom';
import PageShell from '../components/MainCp/PageShell.jsx';
import ARTICLES from '../data/articles.json';
import { HOT_POSTS } from '../data/popularSidebar.js';
import { DIRECTIONS } from '../data/frontierTopics.js';
import { clicksOf, formatClicks } from '../lib/popularClicks.js';
import PopularDocNav from './PopularDocNav.jsx';
import './HotNotesPage.css';

/* 知识普及 · 热门笔记（/hot）
 * ─────────────────────────────────────────────────────────────────────
 * 主内容拆成两栏：①「笔记」 ②「前沿科普」，两栏的「计算」完全一致：
 *   · 排序都读 clicksOf(title)，按本地有效阅读次数降序；
 *     计数相同（含全 0）时保持配置顺序，列表不抖动；
 *   · 每栏最多 10 条，每条右下角显示 formatClicks(clicks) 次，
 *     展示封顶 99+、记录封顶 999（见 lib/popularClicks.js，本次未改动）；
 *   · 「有效阅读」（详情页可见停留 ≥ 该篇 minutes）记 1 次的判定仍在
 *     ArticlePage → useReadCount → recordRead，本页只读取结果，不新增计次逻辑。
 *
 * ① 笔记栏：HOT_POSTS 候选池 10 篇（独立于 articles.json）。
 * ② 前沿科普栏：首页 /popular 六个方向下 21 条选题所链接的站内实操笔记，
 *    去重后按同一份点击量排序；只存真实标题，查不到 articles.json 的静默跳过。
 *    这样两栏都落在同一套计数上，不必给「方向 / 选题」另起一套计次规则，
 *    也不用改 ArticlePage 的有效阅读判定。栏头另有入口直达首页前沿科普。
 *
 * 左侧一体化导航与列表页 / 详情页共用；不传 filters → 标签板块自动隐藏。
 * 纯本地：数据只存在浏览器 localStorage，零网络、零接口改动。
 */

function articleTo(category, title) {
  return `/popular/${category}/${encodeURIComponent(title)}`;
}

/* 前沿科普栏候选池：按方向 → 选题 → notes 展平，保留首个所属方向名。
 * seen 预置 HOT_POSTS 标题：两栏不重复展示同一篇，分区更清楚（不影响计数与排序）。
 * 构建期算一次，不随渲染重算；与 articles.json 对照补出链接所需的 category。 */
const FRONTIER_NOTES = (() => {
  const seen = new Set(HOT_POSTS.map(post => post.title));
  const list = [];
  for (const direction of DIRECTIONS) {
    for (const topic of direction.topics) {
      for (const title of topic.notes ?? []) {
        if (seen.has(title)) continue;
        seen.add(title);
        const article = ARTICLES.find(item => item.title === title);
        if (article) {
          list.push({ title, category: article.category, direction: direction.name });
        }
      }
    }
  }
  return list;
})();

/* 两栏共用同一套计算：读同一份计数 → 降序（同值按配置顺序）→ 取前 10。 */
function rankPosts(posts) {
  return posts
    .map((post, index) => ({ ...post, clicks: clicksOf(post.title), index }))
    .sort((a, b) => b.clicks - a.clicks || a.index - b.index)
    .slice(0, 10);
}

function RankList({ posts, labelKey }) {
  return (
    <ol className="hot__list">
      {posts.map(post => (
        <li className="hot__item" key={post.title}>
          <Link className="hot__link" to={articleTo(post.category, post.title)}>
            {post.title}
          </Link>
          <span className="hot__cat">{post[labelKey]}</span>
          <span
            className="hot__clicks"
            aria-label={`点击量 ${post.clicks}`}
            title={`点击量 ${post.clicks}`}
          >
            {formatClicks(post.clicks)} 次
          </span>
        </li>
      ))}
    </ol>
  );
}

function HotNotesPage() {
  // 每次进入本页重新读取计数，读到刚在详情页累计的最新值
  const notes = rankPosts(HOT_POSTS);
  const frontier = rankPosts(FRONTIER_NOTES);

  return (
    <PageShell
      no="05"
      id="hot"
      title="热门笔记"
      en="Hot Notes"
      lede="按本地记录的有效阅读次数排序，分为「笔记」与「前沿科普」两栏。读满一篇的预计时长才算一次，数据只保存在这台设备的浏览器里。"
      accent="eco"
      crumbs={[{ label: '首页', to: '/' }, { label: '知识普及', to: '/popular' }, { label: '热门笔记' }]}
    >
      <div className="hot__layout">
        {/* 不传 filters：与文章详情页同款侧栏，标签板块隐藏 */}
        <PopularDocNav />

        <div className="hot__main">
          <div className="hot__head">
            <h2 className="hot__heading">🔥 热门笔记</h2>
            <p className="hot__note">
              两栏共用同一套计算：点击量按有效阅读累计，显示上限 99+、记录上限 999；
              按点击量降序，同次数保持配置顺序，每栏最多 10 条。每次进入本页更新排序。
            </p>
          </div>

          <div className="hot__columns">
            <section className="hot__column" aria-labelledby="hot-col-notes">
              <header className="hot__column-head">
                <h3 className="hot__column-title" id="hot-col-notes">▤ 笔记</h3>
                <p className="hot__column-note">热门笔记候选池 · {notes.length} 篇</p>
              </header>
              <RankList posts={notes} labelKey="category" />
            </section>

            <section className="hot__column" aria-labelledby="hot-col-frontier">
              <header className="hot__column-head">
                <h3 className="hot__column-title" id="hot-col-frontier">◈ 前沿科普</h3>
                <p className="hot__column-note">
                  首页六个方向所链接的站内实操笔记 · {frontier.length} 篇
                </p>
                <Link className="hot__column-link" to="/popular">查看首页前沿科普 →</Link>
              </header>
              <RankList posts={frontier} labelKey="direction" />
              {frontier.length === 0 && (
                <p className="hot__empty">暂无关联到前沿科普选题的站内笔记。</p>
              )}
            </section>
          </div>

          <Link className="hot__back" to="/popular">← 返回知识普及</Link>
        </div>
      </div>
    </PageShell>
  );
}

export default HotNotesPage;
