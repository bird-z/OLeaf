/* 知识普及 · 热门笔记（/hot）点击量（纯本地，零接口、零网络）
 * 原右侧栏「热门科普」模块已合并进 /hot 独立页，计次与上限规则不变。
 *
 * 规则：
 * - 一次「有效阅读」（详情页可见停留时长 ≥ 该篇标注的分钟数）记 1 次；
 * - 单篇记录上限 999，到达后不再增长；
 * - 展示上限 99，超过显示「99+」。
 *
 * 数据只存在浏览器 localStorage，不写 articles.json、不改动任何接口。
 * localStorage 不可用（隐私模式 / 被禁用）时静默降级为内存计数。
 */

const STORAGE_KEY = 'oleaf:popular-clicks:v1';

export const MAX_RECORD = 999;
export const MAX_DISPLAY = 99;

let cache = null;

function readStore() {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    cache = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    cache = {};
  }
  return cache;
}

function writeStore(store) {
  cache = store;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    /* 存储不可用：保留内存态，本次会话内仍可读到 */
  }
}

/* 取单篇点击量，永远夹在 0..999，脏数据按 0 处理 */
export function clicksOf(title) {
  if (!title) return 0;
  const n = readStore()[title];
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(Math.floor(n), MAX_RECORD);
}

/* 展示格式化：>99 显示「99+」，记录值仍按真实值保存 */
export function formatClicks(n) {
  const value = Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  return value > MAX_DISPLAY ? `${MAX_DISPLAY}+` : String(value);
}

/* 记一次有效阅读；到达 999 后不再增长 */
export function recordRead(title) {
  if (!title) return 0;
  const current = clicksOf(title);
  if (current >= MAX_RECORD) return current;
  const next = Math.min(current + 1, MAX_RECORD);
  writeStore({ ...readStore(), [title]: next });
  return next;
}
