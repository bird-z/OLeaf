import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../components/MainCp/PageShell.jsx';
import ARTICLES from '../data/articles.json';
import {
  clearComments,
  formatTime,
  removeComment,
  useComments,
  useSubmissions,
} from '../lib/feedback.js';
import PopularDocNav from './PopularDocNav.jsx';
import './Feedback.css';

/* 知识普及 · 评论汇总（/comments）
 * ─────────────────────────────────────────────────────────────────────
 * 左侧栏「投稿/评论」入口的默认落地页；与 /contribute 是两个独立路由，
 * 顶部 tabs 负责互相切换（评论为默认页、当前页 aria-current="page"）。
 * 把文章详情页底部写入的评论按 path 分组汇总：最近有评论的文章排最前，
 * 组内按发表时间倒序；索引里已移除的文章仍显示 path，不造死链。
 * 纯本地：不发请求、不改动任何接口，删除/清空只影响本机浏览器。
 */

function articleTo(category, title) {
  return `/popular/${category}/${encodeURIComponent(title)}`;
}

export default function CommentsPage() {
  const comments = useComments();
  const submissions = useSubmissions();

  const groups = useMemo(() => {
    const byPath = new Map();
    comments.forEach(comment => {
      if (!byPath.has(comment.path)) byPath.set(comment.path, []);
      byPath.get(comment.path).push(comment);
    });
    return [...byPath.entries()]
      .map(([path, items]) => ({
        path,
        article: ARTICLES.find(item => item.path === path) ?? null,
        items,
        latest: items[0]?.at ?? '',
      }))
      .sort((a, b) => b.latest.localeCompare(a.latest));
  }, [comments]);

  return (
    <PageShell
      no="05"
      id="comments"
      title="投稿 / 评论"
      en="Feedback"
      lede="来自每篇笔记底部的读者评论汇总在这里。评论仅保存在本机浏览器，不会上传。"
      accent="eco"
      crumbs={[{ label: '首页', to: '/' }, { label: '知识普及', to: '/popular' }, { label: '评论' }]}
    >
      <div className="feedback__layout">
        {/* 不传 filters：与详情 / 归档 / 收藏页同款侧栏，投稿/评论入口高亮 */}
        <PopularDocNav />

        <div className="feedback__content">
          <nav className="feedback__tabs" aria-label="投稿与评论">
            <Link className="feedback__tab is-active" to="/comments" aria-current="page">
              评论 <span className="feedback__tab-count">{comments.length}</span>
            </Link>
            <Link className="feedback__tab" to="/contribute">
              投稿 <span className="feedback__tab-count">{submissions.length}</span>
            </Link>
          </nav>

          <div className="feedback__head">
            <h2 className="feedback__heading">✎ 全部评论</h2>
            <p className="feedback__note">
              共 {comments.length} 条 · 分布在 {groups.length} 篇笔记 · 最近评论的文章排在最前
            </p>
            {comments.length > 0 && (
              <button
                type="button"
                className="feedback__clear"
                onClick={() => {
                  if (window.confirm('确定清空全部评论吗？此操作不可撤销。')) clearComments();
                }}
              >
                清空评论
              </button>
            )}
          </div>

          {groups.length === 0 ? (
            <div className="feedback__empty">
              <span className="feedback__empty-icon" aria-hidden="true">✎</span>
              <p className="feedback__empty-title">还没有任何评论</p>
              <p className="feedback__empty-hint">
                打开任意一篇笔记，在正文底部写下评论，就会自动汇总到这里。
              </p>
              <Link className="feedback__cta" to="/popular">去逛逛知识普及 →</Link>
            </div>
          ) : (
            <div className="feedback__groups">
              {groups.map(group => (
                <section className="feedback__group" key={group.path}>
                  <div className="feedback__group-head">
                    <h3 className="feedback__group-title">
                      {group.article ? (
                        <Link to={articleTo(group.article.category, group.article.title)}>
                          {group.article.title}
                        </Link>
                      ) : (
                        <span>{group.path}（笔记已移除）</span>
                      )}
                    </h3>
                    <span className="feedback__group-count">{group.items.length} 条</span>
                  </div>
                  {group.article && (
                    <p className="feedback__group-meta">
                      {group.article.category} · {group.article.minutes} min read
                    </p>
                  )}

                  <ul className="feedback__comments">
                    {group.items.map(comment => (
                      <li className="feedback__comment" key={comment.id}>
                        <div className="feedback__comment-meta">
                          <span className="feedback__comment-author">{comment.author}</span>
                          <time dateTime={comment.at}>{formatTime(comment.at)}</time>
                          <button
                            type="button"
                            className="feedback__comment-remove"
                            aria-label="删除这条评论"
                            onClick={() => removeComment(comment.id)}
                          >
                            删除
                          </button>
                        </div>
                        <p className="feedback__comment-text">{comment.text}</p>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          )}

          <Link className="feedback__back" to="/popular">← 返回知识普及</Link>
        </div>
      </div>
    </PageShell>
  );
}
