/* 本地全文搜索（VitePress local search 的等价实现）
 *
 * 本项目是 React + Vite，没有 VitePress，所以无法「开启原生搜索」。
 * 这里用完全本地的方式复刻其效果：
 *   - 构建期把全部笔记 md 以 raw 打进 bundle（复用 articleBodies.js）
 *   - 运行时纯客户端匹配「标题 / 摘要 / 正文」，零网络、零后端、零新依赖
 *   - 结果按 标题 > 摘要 > 正文 加权排序，附命中片段
 *
 * 安全约束：疑似凭证行不进入索引、也不会出现在结果片段里
 * （笔记里存在环境变量/密钥配置段落，禁止读取、打印或外泄）。
 */

import ARTICLES from '../data/articles.json';
import { bodyOf } from '../data/articleBodies.js';

const SENSITIVE_LINE =
  /(token|api[_-]?key|secret|password|passwd|bearer|authorization|credential|private[_-]?key|export\s+[A-Z_]*(KEY|TOKEN|SECRET))/i;

function sanitize(text) {
  return String(text || '')
    .split('\n')
    .filter(line => !SENSITIVE_LINE.test(line))
    .join('\n');
}

const INDEX = ARTICLES.map(article => {
  const safeBody = sanitize(bodyOf(article.file));
  return {
    article,
    title: article.title.toLowerCase(),
    excerpt: sanitize(article.excerpt).toLowerCase(),
    body: safeBody.toLowerCase(),
    plain: safeBody.replace(/\s+/g, ' ').trim(),
  };
});

function makeSnippet(entry, query) {
  const at = entry.plain.toLowerCase().indexOf(query);
  if (at < 0) return sanitize(entry.article.excerpt).slice(0, 90);
  const start = Math.max(0, at - 36);
  const end = Math.min(entry.plain.length, at + query.length + 52);
  return `${start > 0 ? '…' : ''}${entry.plain.slice(start, end).trim()}${end < entry.plain.length ? '…' : ''}`;
}

/**
 * @param {string} rawQuery 用户输入的关键词（大小写不敏感）
 * @param {number} limit 最多返回条数
 * @returns {{article: object, snippet: string, score: number}[]}
 */
export function searchArticles(rawQuery, limit = 8) {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];

  return INDEX.flatMap(entry => {
    const inTitle = entry.title.includes(query);
    const inExcerpt = entry.excerpt.includes(query);
    const inBody = entry.body.includes(query);
    if (!inTitle && !inExcerpt && !inBody) return [];

    return [{
      article: entry.article,
      snippet: makeSnippet(entry, query),
      score: (inTitle ? 4 : 0) + (inExcerpt ? 2 : 0) + (inBody ? 1 : 0),
    }];
  })
    .sort((a, b) => b.score - a.score || a.article.title.localeCompare(b.article.title, 'zh-Hans-CN'))
    .slice(0, limit);
}

export const SEARCH_INDEX_SIZE = INDEX.length;
