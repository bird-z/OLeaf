import { useSyncExternalStore } from 'react';

/* 知识普及 · 评论 / 投稿（纯本地）
 * ─────────────────────────────────────────────────────────────────────
 * 两份互相独立的 localStorage，零网络请求、零接口改动、不上传：
 *   oleaf:popular-comments:v1     [{ id, path, author, text, at }]
 *   oleaf:popular-submissions:v1  [{ id, title, category, summary, author, text, at }]
 * 评论以 articles.json 的 path 关联文章；文章详情页写入，评论汇总页按文章分组读取。
 * 用 useSyncExternalStore 共享快照，配合 storage 事件跨标签页同步；
 * 隐私模式 / 存储被禁用 / 旧值损坏时退回空列表，页面不报错。
 * 所有文本都经 React 自动转义渲染，不使用 dangerouslySetInnerHTML。
 */

const COMMENTS_KEY = 'oleaf:popular-comments:v1';
const SUBMISSIONS_KEY = 'oleaf:popular-submissions:v1';
const MAX_COMMENTS = 999;
const MAX_SUBMISSIONS = 200;
export const MAX_COMMENT_LENGTH = 2000;
export const MAX_SUBMISSION_LENGTH = 4000;

const EMPTY = []; // getServerSnapshot 必须是稳定引用
const getEmpty = () => EMPTY;

let commentsSnapshot = null;
let submissionsSnapshot = null;
const listeners = new Set();

function read(key, cap) {
  try {
    const raw = window.localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed
        .filter(item => item && typeof item === 'object' && typeof item.id === 'string')
        .slice(0, cap)
      : EMPTY;
  } catch {
    return EMPTY;
  }
}

function persist(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // 隐私模式 / 配额不足：仅本次会话有效，不影响交互
  }
}

function notify() {
  listeners.forEach(listener => listener());
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function ensureComments() {
  if (commentsSnapshot === null) commentsSnapshot = read(COMMENTS_KEY, MAX_COMMENTS);
  return commentsSnapshot;
}

function ensureSubmissions() {
  if (submissionsSnapshot === null) submissionsSnapshot = read(SUBMISSIONS_KEY, MAX_SUBMISSIONS);
  return submissionsSnapshot;
}

export function getCommentsSnapshot() {
  return ensureComments();
}

export function getSubmissionsSnapshot() {
  return ensureSubmissions();
}

/** 评论数组（新评论在前），文章页 / 侧栏角标 / 汇总页共用。 */
export function useComments() {
  return useSyncExternalStore(subscribe, getCommentsSnapshot, getEmpty);
}

/** 投稿草稿数组（新投稿在前）。 */
export function useSubmissions() {
  return useSyncExternalStore(subscribe, getSubmissionsSnapshot, getEmpty);
}

function makeId() {
  try {
    return globalThis.crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
}

function clean(value, max) {
  return String(value ?? '').trim().slice(0, max);
}

/** 统一时间显示：2026/11/23 21:50 这样的本地格式。 */
export function formatTime(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function commentsOf(path) {
  return ensureComments().filter(comment => comment.path === path);
}

/** 新增评论；path 或正文为空时返回 null，不写入。 */
export function addComment({ path, author, text }) {
  const body = clean(text, MAX_COMMENT_LENGTH);
  if (!path || !body) return null;
  const comment = {
    id: makeId(),
    path,
    author: clean(author, 24) || '匿名读者',
    text: body,
    at: new Date().toISOString(),
  };
  commentsSnapshot = [comment, ...ensureComments()].slice(0, MAX_COMMENTS);
  persist(COMMENTS_KEY, commentsSnapshot);
  notify();
  return comment.id;
}

export function removeComment(id) {
  const current = ensureComments();
  const next = current.filter(comment => comment.id !== id);
  if (next.length === current.length) return;
  commentsSnapshot = next;
  persist(COMMENTS_KEY, next);
  notify();
}

export function clearComments() {
  commentsSnapshot = EMPTY;
  persist(COMMENTS_KEY, EMPTY);
  notify();
}

/** 新增投稿草稿；标题或正文为空时返回 null，不写入。 */
export function addSubmission(fields = {}) {
  const title = clean(fields.title, 80);
  const text = clean(fields.text, MAX_SUBMISSION_LENGTH);
  if (!title || !text) return null;
  const submission = {
    id: makeId(),
    title,
    category: clean(fields.category, 40) || '未分类',
    summary: clean(fields.summary, 160),
    author: clean(fields.author, 24) || '匿名投稿',
    text,
    at: new Date().toISOString(),
  };
  submissionsSnapshot = [submission, ...ensureSubmissions()].slice(0, MAX_SUBMISSIONS);
  persist(SUBMISSIONS_KEY, submissionsSnapshot);
  notify();
  return submission.id;
}

export function removeSubmission(id) {
  const current = ensureSubmissions();
  const next = current.filter(submission => submission.id !== id);
  if (next.length === current.length) return;
  submissionsSnapshot = next;
  persist(SUBMISSIONS_KEY, next);
  notify();
}

/* 跨标签页同步。Symbol 全局标记防止 Vite HMR 重复注册；
 * event.key === null 表示其它标签页调用了 localStorage.clear()。 */
const BOUND = Symbol.for('oleaf:feedback:storage-bound');
if (typeof window !== 'undefined' && !window[BOUND]) {
  window[BOUND] = true;
  window.addEventListener('storage', event => {
    if (event.key !== null && event.key !== COMMENTS_KEY && event.key !== SUBMISSIONS_KEY) return;
    commentsSnapshot = read(COMMENTS_KEY, MAX_COMMENTS);
    submissionsSnapshot = read(SUBMISSIONS_KEY, MAX_SUBMISSIONS);
    notify();
  });
}
