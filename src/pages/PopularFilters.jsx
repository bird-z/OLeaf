import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ALL_TAGS } from '../data/articleTags.js';
import { searchArticles } from '../lib/localSearch.js';
import './PopularFilters.css';

/* 知识普及 · 顶部工具栏（仅在列表页渲染，详情页不引入本组件）
 * ① 细粒度属性标签：多选 + 清空；② 本地全文搜索：标题/摘要/正文匹配。
 * 刻意不渲染大分类 chips —— 知识体系翻阅交给左侧 6 分组，避免重复感。
 */

function articleTo(category, title) {
  return `/popular/${category}/${encodeURIComponent(title)}`;
}

function PopularFilters({ selected, onToggle, onClear, resultCount }) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => searchArticles(query), [query]);
  const hasQuery = query.trim().length > 0;

  return (
    <div className="popular-filters">
      <div className="popular-filters__search">
        <span className="popular-filters__search-icon" aria-hidden="true">⌕</span>
        <input
          type="search"
          className="popular-filters__input"
          value={query}
          placeholder="全文搜索笔记标题与正文…"
          aria-label="全文搜索笔记"
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Escape') setQuery('');
          }}
        />
        {hasQuery && (
          <button
            type="button"
            className="popular-filters__search-clear"
            onClick={() => setQuery('')}
            aria-label="清空搜索"
          >
            ×
          </button>
        )}

        {hasQuery && (
          <ul className="popular-filters__results" aria-label="全文搜索结果">
            {results.length === 0 ? (
              <li className="popular-filters__empty">没有匹配的笔记</li>
            ) : (
              results.map(({ article, snippet }) => (
                <li key={article.path}>
                  <Link
                    className="popular-filters__result"
                    to={articleTo(article.category, article.title)}
                    onClick={() => setQuery('')}
                  >
                    <span className="popular-filters__result-title">{article.title}</span>
                    <span className="popular-filters__result-snippet">{snippet}</span>
                  </Link>
                </li>
              ))
            )}
          </ul>
        )}
      </div>

      <div className="popular-filters__tags" role="group" aria-label="按属性标签筛选">
        <span className="popular-filters__label">标签</span>
        {ALL_TAGS.map(tag => {
          const isSelected = selected.includes(tag);
          return (
            <button
              key={tag}
              type="button"
              className={`popular-filters__tag${isSelected ? ' is-selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => onToggle(tag)}
            >
              {tag}
            </button>
          );
        })}
        <button
          type="button"
          className="popular-filters__clear"
          onClick={onClear}
          disabled={selected.length === 0}
        >
          清空筛选{selected.length > 0 ? ` (${selected.length})` : ''}
        </button>
        <span className="popular-filters__count" aria-live="polite">{resultCount} 篇</span>
      </div>
    </div>
  );
}

export default PopularFilters;
