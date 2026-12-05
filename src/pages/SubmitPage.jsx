import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageShell from '../components/MainCp/PageShell.jsx';
import { DOC_GROUPS } from '../data/articleTags.js';
import {
  addSubmission,
  formatTime,
  MAX_SUBMISSION_LENGTH,
  removeSubmission,
  useComments,
  useSubmissions,
} from '../lib/feedback.js';
import PopularDocNav from './PopularDocNav.jsx';
import './Feedback.css';

/* 知识普及 · 投稿（/contribute）
 * ─────────────────────────────────────────────────────────────────────
 * 与 /comments 并列的第二个独立页面，由评论页顶部 tabs 进入。
 * 表单只写 localStorage，作为本机草稿保存 —— 页面明确提示「不会上传、
 * 不会出现在网站上」，避免读者误以为已正式投稿给协会。
 * 不收集联系方式等个人数据；零网络请求、零接口改动。
 */

const EMPTY_FORM = {
  title: '',
  category: DOC_GROUPS[DOC_GROUPS.length - 1]?.name ?? '科普栏目',
  summary: '',
  author: '',
  text: '',
};

export default function SubmitPage() {
  const comments = useComments();
  const submissions = useSubmissions();
  const [searchParams] = useSearchParams();

  /* 学习路线页「去投稿补这个选题」带 ?topic=…&category=… 过来：
   * 只预填标题 / 栏目 / 简介，正文仍需自己写；category 必须是 6 分组之一，
   * 非法值退回默认分组。预填只在挂载时生效，之后编辑不会被 query 覆盖。 */
  const [form, setForm] = useState(() => {
    const topic = (searchParams.get('topic') ?? '').trim().slice(0, 80);
    const group = searchParams.get('category');
    const validGroup = DOC_GROUPS.some(item => item.name === group) ? group : EMPTY_FORM.category;
    return {
      ...EMPTY_FORM,
      title: topic ? `【选题】${topic}`.slice(0, 80) : '',
      category: validGroup,
      summary: topic ? `围绕「${topic}」写一篇科普笔记，补齐这个知识点的缺口。` : '',
    };
  });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const update = key => event => {
    setForm(prev => ({ ...prev, [key]: event.target.value }));
    if (error) setError('');
    if (notice) setNotice('');
  };

  const onSubmit = event => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError('请填写投稿标题');
      return;
    }
    if (!form.text.trim()) {
      setError('请填写正文内容');
      return;
    }
    addSubmission(form);
    setForm({ ...EMPTY_FORM });
    setError('');
    setNotice('已保存到本机「我的投稿」。这是本地草稿，不会上传到服务器，也不会出现在网站上。');
  };

  return (
    <PageShell
      no="05"
      id="contribute"
      title="投稿 / 评论"
      en="Feedback"
      lede="写下你的科普笔记或选题想法。投稿目前作为本机草稿保存，不会上传。"
      accent="eco"
      crumbs={[{ label: '首页', to: '/' }, { label: '知识普及', to: '/popular' }, { label: '投稿' }]}
    >
      <div className="feedback__layout">
        <PopularDocNav />

        <div className="feedback__content">
          <nav className="feedback__tabs" aria-label="投稿与评论">
            <Link className="feedback__tab" to="/comments">
              评论 <span className="feedback__tab-count">{comments.length}</span>
            </Link>
            <Link className="feedback__tab is-active" to="/contribute" aria-current="page">
              投稿 <span className="feedback__tab-count">{submissions.length}</span>
            </Link>
          </nav>

          <div className="feedback__head">
            <h2 className="feedback__heading">✎ 我要投稿</h2>
            <p className="feedback__note">标题与正文必填，其余选填 · 分类沿用知识体系的 6 个分组</p>
          </div>

          <p className="feedback__warning" role="note">
            注意：本站暂无投稿接口，这里的表单只把内容保存在你这台设备的浏览器里，
            <strong>不会上传、不会审核、也不会发布到网站</strong>。请不要在此填写敏感信息。
          </p>

          <form className="feedback__form" onSubmit={onSubmit}>
            <div className="feedback__grid">
              <div className="feedback__field">
                <label className="feedback__label" htmlFor="submit-title">标题 *</label>
                <input
                  id="submit-title"
                  className="feedback__input"
                  type="text"
                  value={form.title}
                  maxLength={80}
                  placeholder="给笔记起个名字"
                  onChange={update('title')}
                />
              </div>

              <div className="feedback__field">
                <label className="feedback__label" htmlFor="submit-category">投稿栏目</label>
                <select
                  id="submit-category"
                  className="feedback__input feedback__select"
                  value={form.category}
                  onChange={update('category')}
                >
                  {DOC_GROUPS.map(group => (
                    <option key={group.name} value={group.name}>{group.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="feedback__grid">
              <div className="feedback__field">
                <label className="feedback__label" htmlFor="submit-author">笔名（可选）</label>
                <input
                  id="submit-author"
                  className="feedback__input"
                  type="text"
                  value={form.author}
                  maxLength={24}
                  placeholder="匿名投稿"
                  autoComplete="off"
                  onChange={update('author')}
                />
              </div>

              <div className="feedback__field">
                <label className="feedback__label" htmlFor="submit-summary">一句话简介（可选）</label>
                <input
                  id="submit-summary"
                  className="feedback__input"
                  type="text"
                  value={form.summary}
                  maxLength={160}
                  placeholder="这篇笔记讲什么"
                  onChange={update('summary')}
                />
              </div>
            </div>

            <div className="feedback__field">
              <label className="feedback__label" htmlFor="submit-text">正文 *</label>
              <textarea
                id="submit-text"
                className="feedback__input feedback__textarea"
                rows={8}
                value={form.text}
                maxLength={MAX_SUBMISSION_LENGTH}
                placeholder="支持纯文本，换行会原样保留…"
                onChange={update('text')}
              />
            </div>

            <div className="feedback__form-foot">
              <span className="feedback__counter">{form.text.length} / {MAX_SUBMISSION_LENGTH}</span>
              <button type="submit" className="feedback__submit">保存到本机草稿</button>
            </div>
            {error && <p className="feedback__error" role="alert" aria-live="polite">{error}</p>}
            {notice && <p className="feedback__ok" role="status" aria-live="polite">{notice}</p>}
          </form>

          <section className="feedback__drafts" aria-labelledby="drafts-title">
            <h3 className="feedback__drafts-title" id="drafts-title">
              我的投稿 <span>{submissions.length}</span>
            </h3>

            {submissions.length === 0 ? (
              <p className="feedback__drafts-empty">还没有投稿草稿，写完后会出现在这里。</p>
            ) : (
              <ul className="feedback__drafts-list">
                {submissions.map(item => (
                  <li className="feedback__draft" key={item.id}>
                    <div className="feedback__draft-head">
                      <h4 className="feedback__draft-title">{item.title}</h4>
                      <span className="feedback__draft-cat">{item.category}</span>
                      <button
                        type="button"
                        className="feedback__draft-remove"
                        aria-label={`删除草稿《${item.title}》`}
                        onClick={() => removeSubmission(item.id)}
                      >
                        删除
                      </button>
                    </div>
                    <p className="feedback__draft-meta">
                      {item.author} · {formatTime(item.at)}
                    </p>
                    {item.summary && <p className="feedback__draft-summary">{item.summary}</p>}
                    <details className="feedback__draft-details">
                      <summary>查看正文</summary>
                      <pre className="feedback__draft-body">{item.text}</pre>
                    </details>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <Link className="feedback__back" to="/popular">← 返回知识普及</Link>
        </div>
      </div>
    </PageShell>
  );
}
