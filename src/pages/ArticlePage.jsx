import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import PageShell from '../components/MainCp/PageShell.jsx';
import ARTICLES from '../data/articles.json';
import { bodyOf } from '../data/articleBodies.js';
import { toggleFavorite, useFavorites } from '../lib/favorites.js';
import { useReadCount } from '../lib/useReadCount.js';
import PopularDocNav from './PopularDocNav.jsx';
import ArticleComments from './ArticleComments.jsx';
import './ArticlePage.css';

/* 文章正文：构建期打包，零运行时 IO；与本地全文搜索共用同一份 raw 索引。
 * 顶部标签筛选栏不在此页引入 —— 进入正文时自动隐藏，左栏目录全程常驻。
 * 有效阅读计量：可见停留时长 ≥ 该篇标注的分钟数时记 1 次，纯本地。
 * 右上角星形收藏：状态存 localStorage，与左侧栏「收藏」角标、/favorites 页实时同步。 */

function ArticlePage() {
  const { category, title } = useParams();

  const article = useMemo(
    () => ARTICLES.find(a => a.category === category && a.title === title),
    [category, title]
  );

  // Hook 必须无条件调用（此处在 early return 之前），参数缺省时内部自行跳过
  useReadCount(article?.title, article?.minutes);
  const favorites = useFavorites();
  const isFaved = article ? favorites.includes(article.path) : false;

  if (!article) {
    return (
      <PageShell
        no="05"
        id="popular"
        title="文章未找到"
        en="Not Found"
        lede="这篇文章可能已被移动或重命名。"
        accent="eco"
        crumbs={[{ label: '首页', to: '/' }, { label: '知识普及', to: '/popular' }, { label: '正文' }]}
      >
        <Link className="article__back" to="/popular">← 返回知识普及</Link>
      </PageShell>
    );
  }

  const body = bodyOf(article.file);

  return (
    <PageShell
      no={article.category}
      id="article"
      title={article.title}
      en={`${article.minutes} min read`}
      lede=""
      accent="eco"
      displayTitle={false}
      crumbs={[{ label: '首页', to: '/' }, { label: '知识普及', to: '/popular' }, { label: '正文' }]}
    >
      <div className="article__layout">
        {/* 与列表页共用同一份目录：当前文章在左侧高亮，折叠状态跨页面保留 */}
        <PopularDocNav activeTitle={title} />
        <div className="article__main">
          {/* 顶部工具条：左侧返回，右侧星形收藏（右上角） */}
          <div className="article__toolbar">
            <Link className="article__back" to="/popular">← 返回知识普及</Link>
            <button
              type="button"
              className={`article__fav${isFaved ? ' is-active' : ''}`}
              aria-pressed={isFaved}
              aria-label={isFaved ? `取消收藏《${article.title}》` : `收藏《${article.title}》`}
              title={isFaved ? '取消收藏（可在左侧栏「收藏」查看）' : '收藏（可在左侧栏「收藏」查看）'}
              onClick={() => toggleFavorite(article.path)}
            >
              <span className="article__fav-star" aria-hidden="true">{isFaved ? '★' : '☆'}</span>
              <span className="article__fav-text">{isFaved ? '已收藏' : '收藏'}</span>
            </button>
          </div>
          <article className="article__body">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{body}</ReactMarkdown>
          </article>
          {/* 正文之后的评论区：按 path 写本地评论，自动汇总到 /comments */}
          <ArticleComments path={article.path} title={article.title} />
        </div>
      </div>
    </PageShell>
  );
}

export default ArticlePage;
