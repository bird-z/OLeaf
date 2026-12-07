import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import PageShell from '../components/MainCp/PageShell.jsx';
import ARTICLES from '../data/articles.json';
import { dateOf, formatDate } from '../data/articleDates.js';
import { clearFavorites, removeFavorite, useFavorites } from '../lib/favorites.js';
import PopularDocNav from './PopularDocNav.jsx';
import './FavoritesPage.css';

/* 知识普及 · 我的收藏（/favorites）
 * ─────────────────────────────────────────────────────────────────────
 * 左侧栏「收藏」快捷入口的落地页，也是文章详情页右上角星形按钮的去处。
 * 数据源：lib/favorites.js 的 localStorage path 数组（新收藏在前），
 *         按 path 回查 articles.json 取标题 / 摘要 / 分类 / 时间；
 *         索引里已删除的文章静默跳过，不产生死链。
 * 纯本地：不发请求、不改动任何接口、不依赖账号；清理浏览器数据会一并清除。
 * 左侧一体化导航与列表 / 详情 / 归档 / 热门共用，不传 filters → 标签板块隐藏。
 */

function articleTo(category, title) {
  return `/popular/${category}/${encodeURIComponent(title)}`;
}

function FavoritesPage() {
  const favorites = useFavorites();

  const list = useMemo(
    () => favorites
      .map(path => ARTICLES.find(article => article.path === path))
      .filter(Boolean),
    [favorites]
  );

  return (
    <PageShell
      no="05"
      id="favorites"
      title="我的收藏"
      en="Favorites"
      lede="把想反复看的笔记收进这里。收藏只保存在这台设备的浏览器里，不会上传，也不会同步到账号。"
      accent="eco"
      crumbs={[{ label: '首页', to: '/' }, { label: '知识普及', to: '/popular' }, { label: '收藏' }]}
    >
      <div className="favorites__layout">
        {/* 不传 filters：与详情页 / 归档页同款侧栏，当前「收藏」入口高亮并显示数量角标 */}
        <PopularDocNav />

        <div className="favorites__content">
          <div className="favorites__head">
            <h2 className="favorites__heading">★ 我的收藏</h2>
            <p className="favorites__note">
              共 {list.length} 篇 · 最近收藏排在最前 · 仅保存在本机浏览器
            </p>
            {list.length > 0 && (
              <button
                type="button"
                className="favorites__clear"
                onClick={() => {
                  if (window.confirm('确定清空全部收藏吗？此操作不可撤销。')) clearFavorites();
                }}
              >
                清空收藏
              </button>
            )}
          </div>

          {list.length === 0 ? (
            <div className="favorites__empty">
              <span className="favorites__empty-star" aria-hidden="true">☆</span>
              <p className="favorites__empty-title">还没有收藏任何笔记</p>
              <p className="favorites__empty-hint">打开任意一篇文章，点右上角的星形按钮即可加入这里。</p>
              <Link className="favorites__cta" to="/popular">去逛逛知识普及 →</Link>
            </div>
          ) : (
            <ol className="favorites__list">
              {list.map(article => {
                const date = dateOf(article.file);
                return (
                  <li className="favorites__item" key={article.path}>
                    <div className="favorites__row-main">
                      <h3 className="favorites__title">
                        <Link
                          className="favorites__title-link"
                          to={articleTo(article.category, article.title)}
                        >
                          {article.title}
                        </Link>
                      </h3>
                      {article.excerpt
                        ? <p className="favorites__excerpt">{article.excerpt}</p>
                        : null}
                      <div className="favorites__meta">
                        <span className="favorites__cat">{article.category}</span>
                        <time
                          className="favorites__date"
                          dateTime={date ? date.slice(0, 10) : undefined}
                        >
                          {formatDate(date)}
                        </time>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="favorites__remove"
                      aria-label={`取消收藏《${article.title}》`}
                      title="取消收藏"
                      onClick={() => removeFavorite(article.path)}
                    >
                      <span aria-hidden="true">★</span>
                      <span className="favorites__remove-text">取消收藏</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          )}

          <Link className="favorites__back" to="/popular">← 返回知识普及</Link>
        </div>
      </div>
    </PageShell>
  );
}

export default FavoritesPage;
