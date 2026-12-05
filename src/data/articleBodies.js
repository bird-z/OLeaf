/* 文章正文的单一加载点
 * 构建期由 sync-articles.mjs 落盘到 src/data/articles/，
 * 通过 import.meta.glob 以 raw 形式打包（零运行时 IO、零网络请求）。
 * 文章详情页与本地全文搜索共用这一份，避免同一批 md 被打进两份 chunk。
 */

const BODIES = import.meta.glob('./articles/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

/** 按索引里的 file 字段取正文；缺文件时返回空串，不抛错。 */
export function bodyOf(file) {
  return BODIES[`./articles/${file}`] || '';
}
