import { useSyncExternalStore } from 'react';

/* 知识普及 · 本地收藏
 * ─────────────────────────────────────────────────────────────────────
 * 纯 localStorage，零网络请求、零接口改动；不读取也不写入任何账号数据。
 * 以 articles.json 的 path 为唯一键（32 篇全局唯一），新收藏排在最前。
 *
 * 三个消费点共享同一份快照，做到「点星标 → 侧栏角标 / 收藏页」即时同步：
 *   · ArticlePage     右上角星形按钮
 *   · PopularDocNav   快捷入口「收藏」的数量角标
 *   · FavoritesPage   收藏列表与取消收藏
 * 用 useSyncExternalStore 订阅；同时监听 storage 事件，多标签页之间保持一致。
 * 隐私模式 / 存储被禁用 / 旧值损坏时退回空列表，页面不报错。
 */

const STORAGE_KEY = 'oleaf:popular-favorites:v1';
const MAX_ITEMS = 999;
const EMPTY = []; // getServerSnapshot 必须是稳定引用

let snapshot = null; // 缓存快照，保证 getSnapshot 在两次写入之间返回同一引用
const listeners = new Set();

function read() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? [...new Set(parsed.filter(item => typeof item === 'string'))].slice(0, MAX_ITEMS)
      : [];
  } catch {
    return [];
  }
}

function ensure() {
  if (snapshot === null) snapshot = read();
  return snapshot;
}

function write(next) {
  snapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 存储不可用时仅本次会话有效，不影响交互
  }
  listeners.forEach(listener => listener());
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getSnapshot() {
  return ensure();
}

export function getServerSnapshot() {
  return EMPTY;
}

/** React hook：当前收藏 path 数组（新收藏在前）。 */
export function useFavorites() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function isFavorite(path) {
  return Boolean(path) && ensure().includes(path);
}

/** 切换收藏；已收藏则移除，未收藏则置顶加入。 */
export function toggleFavorite(path) {
  if (!path) return;
  const current = ensure();
  write(current.includes(path)
    ? current.filter(item => item !== path)
    : [path, ...current].slice(0, MAX_ITEMS));
}

export function removeFavorite(path) {
  if (!path) return;
  const current = ensure();
  if (current.includes(path)) write(current.filter(item => item !== path));
}

export function clearFavorites() {
  write(EMPTY);
}

/* 跨标签页同步。用 Symbol 全局标记防止 Vite HMR 重复注册监听器；
 * event.key === null 表示其它标签页调用了 localStorage.clear()。 */
const BOUND = Symbol.for('oleaf:favorites:storage-bound');
if (typeof window !== 'undefined' && !window[BOUND]) {
  window[BOUND] = true;
  window.addEventListener('storage', event => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    snapshot = read();
    listeners.forEach(listener => listener());
  });
}
