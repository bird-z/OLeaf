import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageShell from '../components/MainCp/PageShell.jsx';
import ARTICLES from '../data/articles.json';
import { dateOf, formatDate } from '../data/articleDates.js';
import { tagsOf } from '../data/articleTags.js';
import PopularDocNav from './PopularDocNav.jsx';
import './ArchivePage.css';

/* 知识普及 · 笔记（/archive）
 * ─────────────────────────────────────────────────────────────────────
 * 栏目名由「归档」改为「笔记」；路由仍沿用 /archive，不改路径以免旧链接失效。
 * 原右侧栏「最新发布」合并进此独立路由页：全量笔记按发布时间排列，
 * 每栏标注发布时间，左侧一体化导航与列表 / 详情页共用。
 *
 * 标签分类与之前首页（PopularPage）同款：把 filters 传给 PopularDocNav，
 * 左侧栏出现「常用标签」多选板块；每篇文章标题下渲染可点击标签胶囊，
 * 选中 / 取消都写 URL ?tags= 并回到第 1 页（与 sort / page 参数共存）。
 * 标签数据取自 articleTags.js：52 篇均有 2–3 个标签，全集 27 种。
 *
 * 分页（与 VitePress 知识库同款行为）：URL query 是唯一状态源
 *   #/archive?tags=gcc,AI&sort=new&page=2
 * 逻辑顺序固定为：① 标签过滤 → ② 日期排序 → ③ 分页截取（每页 10 条）。
 *   · 切排序 / 切标签 → page 自动回到 1，其余参数保留
 *   · 切页码 → 只改 page，tags / sort 原样带过去
 *   · 所有变更走 setSearchParams(push)，浏览器后退可恢复筛选 / 排序 / 页码
 *   · ?page=99 这类越界值收敛到最后一页，不渲染空页
 * 排序：sort=new（默认，最新优先）｜ sort=old（最早优先）；
 * 无日期的条目显示「—」并始终沉底，同一时间保持索引顺序不抖动。
 * 日期来自 src/data/articleDates.js，纯本地、不发请求、不改动任何接口。
 */

const PAGE_SIZE = 10;
const PAGE_WINDOW = 2; // 页码只展示当前页前后 2 页

function articleTo(category, title) {
  return `/popular/${category}/${encodeURIComponent(title)}`;
}

/** 解析页码：非数字 / 0 / 负数一律回退到第 1 页。 */
function parsePage(raw) {
  const value = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(value) && value > 0 ? value : 1;
}

/** 页码窗口 [page-2, page+2]，两端夹到 [1, total]。 */
function pageWindow(page, total) {
  const from = Math.max(1, page - PAGE_WINDOW);
  const to = Math.min(total, page + PAGE_WINDOW);
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i);
}

function ArchivePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const order = searchParams.get('sort') === 'old' ? 'asc' : 'desc';
  const rawPage = parsePage(searchParams.get('page'));

  // 标签状态与 /popular 同款：逗号分隔、去重、多选为「命中任一」
  const selectedTags = useMemo(() => {
    const raw = searchParams.get('tags') ?? '';
    return [...new Set(raw.split(',').map(tag => tag.trim()).filter(Boolean))];
  }, [searchParams]);

  /** 只改传入的键，其余 query（tags / sort / 未来新增参数）原样保留。 */
  const writeParams = changes => {
    const params = new URLSearchParams(searchParams);
    Object.entries(changes).forEach(([key, value]) => {
      if (value === null || value === '') params.delete(key);
      else params.set(key, String(value));
    });
    // replace:false → push 历史，浏览器后退可逐步恢复
    setSearchParams(params, { replace: false });
  };

  // ① 过滤 → ② 排序
  const list = useMemo(() => {
    const filtered = selectedTags.length === 0
      ? ARTICLES
      : ARTICLES.filter(article => {
          const tags = tagsOf(article.title);
          return selectedTags.some(tag => tags.includes(tag));
        });

    const decorated = filtered.map((article, index) => ({
      ...article,
      date: dateOf(article.file),
      index,
    }));
    const dated = decorated.filter(article => article.date);
    const undated = decorated.filter(article => !article.date);

    dated.sort((a, b) => {
      const diff = (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0);
      return (order === 'desc' ? diff : -diff) || a.index - b.index;
    });

    return [...dated, ...undated];
  }, [order, selectedTags]);

  /* 侧栏「常用标签」板块与文章标签胶囊共用这一套切换逻辑：
   * 切标签后页码回到 1，避免停在第 3 页却只剩 1 页结果。 */
  const toggleTag = tag => {
    const next = selectedTags.includes(tag)
      ? selectedTags.filter(item => item !== tag)
      : [...selectedTags, tag];
    writeParams({ tags: next.join(',') || null, page: '1' });
  };

  // 传 filters 才会渲染左侧栏的「常用标签」多选板块（与之前首页一致）
  const filters = {
    selected: selectedTags,
    onToggle: toggleTag,
    onClear: () => writeParams({ tags: null, page: '1' }),
    resultCount: list.length,
  };

  // ③ 分页：先收敛越界页码，再截取当前页
  const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const page = Math.min(rawPage, totalPages);
  const pageItems = list.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const rangeStart = list.length ? (page - 1) * PAGE_SIZE + 1 : 0;
  const rangeEnd = Math.min(page * PAGE_SIZE, list.length);

  return (
    <PageShell
      no="05"
      id="archive"
      title="笔记"
      en="Notes"
      lede="全部笔记按发布时间排列，最新收录的排在最前；也可以用左侧标签按主题筛选。时间取自笔记收录时间，可在数据文件中替换为正式发布日期。"
      accent="eco"
      crumbs={[{ label: '首页', to: '/' }, { label: '知识普及', to: '/popular' }, { label: '笔记' }]}
    >
      <div className="archive__layout">
        {/* 传 filters：与之前首页同款，左侧栏出现「常用标签」多选板块；「笔记」入口高亮 */}
        <PopularDocNav filters={filters} />

        <div className="archive__content">
          <div className="archive__head">
            <h2 className="archive__heading">▤ 笔记</h2>
            <p className="archive__note">
              共 {list.length} 篇 · 每页 {PAGE_SIZE} 篇 · 当前第 {rangeStart}–{rangeEnd} 篇 · 默认最新优先
            </p>
            <div className="archive__sort" role="group" aria-label="排序方式">
              <button
                type="button"
                className={`archive__sort-btn${order === 'desc' ? ' is-active' : ''}`}
                aria-pressed={order === 'desc'}
                onClick={() => writeParams({ sort: 'new', page: '1' })}
              >
                最新优先
              </button>
              <button
                type="button"
                className={`archive__sort-btn${order === 'asc' ? ' is-active' : ''}`}
                aria-pressed={order === 'asc'}
                onClick={() => writeParams({ sort: 'old', page: '1' })}
              >
                最早优先
              </button>
            </div>
          </div>

          {/* URL 带 tags 时显示筛选态；移除单个标签 / 清空都自动回第 1 页 */}
          {selectedTags.length > 0 && (
            <div className="archive__filter">
              <span className="archive__filter-label">标签筛选</span>
              {selectedTags.map(tag => (
                <button
                  type="button"
                  key={tag}
                  className="archive__tag"
                  aria-label={`移除标签 ${tag}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag} ×
                </button>
              ))}
              <button
                type="button"
                className="archive__filter-clear"
                onClick={filters.onClear}
              >
                清除
              </button>
            </div>
          )}

          {list.length === 0 ? (
            <p className="archive__empty">没有命中该标签组合的笔记，点「清除」查看全部笔记。</p>
          ) : (
            <ol className="archive__list" start={rangeStart}>
              {pageItems.map(article => (
                <li className="archive__item" key={article.path}>
                  <div className="archive__row-main">
                    <h3 className="archive__title">
                      <Link className="archive__title-link" to={articleTo(article.category, article.title)}>
                        {article.title}
                      </Link>
                    </h3>

                    {/* 与之前首页同款：每篇 2–3 个可点击标签，选中即加入 ?tags= 筛选 */}
                    <ul className="archive__row-tags" aria-label="文章标签">
                      {tagsOf(article.title).map(tag => {
                        const isSelected = selectedTags.includes(tag);
                        return (
                          <li key={tag}>
                            <button
                              type="button"
                              className={`archive__row-tag${isSelected ? ' is-selected' : ''}`}
                              aria-pressed={isSelected}
                              onClick={() => toggleTag(tag)}
                              title={`按「${tag}」筛选`}
                            >
                              {tag}
                            </button>
                          </li>
                        );
                      })}
                    </ul>

                    {article.excerpt
                      ? <p className="archive__excerpt">{article.excerpt}</p>
                      : null}
                  </div>

                  <div className="archive__meta">
                    <span className="archive__cat">{article.category}</span>
                    <time
                      className="archive__date"
                      dateTime={article.date ? article.date.slice(0, 10) : undefined}
                    >
                      {formatDate(article.date)}
                    </time>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {/* 分页控件：上一页 / 前后 2 页页码 / 下一页 / 总页数 */}
          <nav className="archive__pager" aria-label="笔记分页">
            <button
              type="button"
              className="archive__page-btn archive__page-step"
              disabled={page <= 1}
              onClick={() => writeParams({ page: page - 1 })}
            >
              ← 上一页
            </button>

            <ol className="archive__page-list">
              {pageWindow(page, totalPages).map(number => (
                <li key={number}>
                  <button
                    type="button"
                    className={`archive__page-btn${number === page ? ' is-active' : ''}`}
                    aria-current={number === page ? 'page' : undefined}
                    aria-label={`第 ${number} 页`}
                    onClick={() => writeParams({ page: number })}
                  >
                    {number}
                  </button>
                </li>
              ))}
            </ol>

            <button
              type="button"
              className="archive__page-btn archive__page-step"
              disabled={page >= totalPages}
              onClick={() => writeParams({ page: page + 1 })}
            >
              下一页 →
            </button>

            <span className="archive__page-total">共 {totalPages} 页</span>
          </nav>

          <Link className="archive__back" to="/popular">← 返回知识普及</Link>
        </div>
      </div>
    </PageShell>
  );
}

export default ArchivePage;
