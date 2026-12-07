import { useState } from 'react';
import {
  addComment,
  formatTime,
  MAX_COMMENT_LENGTH,
  removeComment,
  useComments,
} from '../lib/feedback.js';
import './ArticleComments.css';

/* 文章底部评论区（/popular/:category/:title）
 * ─────────────────────────────────────────────────────────────────────
 * 只挂载在文章详情页正文之后；按 path 读写 lib/feedback.js 的本地评论。
 * 与左侧栏「投稿/评论 → 评论」汇总页、侧栏评论数角标共用同一份快照，
 * 发表 / 删除后三处即时同步，无需刷新。
 * 纯本地：不上传、不依赖账号；文案里明确说明，避免误以为已提交给协会。
 */

export default function ArticleComments({ path, title }) {
  const comments = useComments();
  const mine = comments.filter(comment => comment.path === path);

  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const onSubmit = event => {
    event.preventDefault();
    const body = text.trim();
    if (!body) {
      setError('写点什么再发表吧');
      return;
    }
    addComment({ path, author, text: body });
    setText('');
    setError('');
  };

  return (
    <section className="article-comments" aria-labelledby="article-comments-title">
      <h2 className="article-comments__title" id="article-comments-title">
        <span aria-hidden="true">✎</span> 评论
        <span className="article-comments__count">{mine.length}</span>
      </h2>
      <p className="article-comments__hint">
        《{title}》的评论仅保存在本机浏览器，不会上传；左侧栏「投稿/评论 → 评论」可查看全部文章的评论汇总。
      </p>

      <form className="article-comments__form" onSubmit={onSubmit}>
        <label className="article-comments__label" htmlFor="comment-author">昵称（可选）</label>
        <input
          id="comment-author"
          className="article-comments__input"
          type="text"
          value={author}
          maxLength={24}
          placeholder="匿名读者"
          autoComplete="off"
          onChange={event => setAuthor(event.target.value)}
        />

        <label className="article-comments__label" htmlFor="comment-text">评论内容</label>
        <textarea
          id="comment-text"
          className="article-comments__textarea"
          rows={3}
          value={text}
          maxLength={MAX_COMMENT_LENGTH}
          placeholder="写下你的想法、补充或纠错…"
          onChange={event => {
            setText(event.target.value);
            if (error) setError('');
          }}
        />

        <div className="article-comments__foot">
          <span className="article-comments__counter">{text.length} / {MAX_COMMENT_LENGTH}</span>
          <button type="submit" className="article-comments__submit">发表评论</button>
        </div>
        {error && <p className="article-comments__error" role="alert" aria-live="polite">{error}</p>}
      </form>

      <ul className="article-comments__list">
        {mine.length === 0 ? (
          <li className="article-comments__empty">还没有评论，来写第一条吧。</li>
        ) : mine.map(comment => (
          <li className="article-comments__item" key={comment.id}>
            <div className="article-comments__meta">
              <span className="article-comments__author">{comment.author}</span>
              <time dateTime={comment.at}>{formatTime(comment.at)}</time>
              <button
                type="button"
                className="article-comments__remove"
                aria-label="删除这条评论"
                onClick={() => removeComment(comment.id)}
              >
                删除
              </button>
            </div>
            <p className="article-comments__text">{comment.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
