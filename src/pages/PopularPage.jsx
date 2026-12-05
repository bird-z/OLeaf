import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageShell from '../components/MainCp/PageShell.jsx';
import ARTICLES from '../data/articles.json';
import { tagsOf } from '../data/articleTags.js';
import PopularDocNav from './PopularDocNav.jsx';
import './PopularPage.css';

/* 【当前未挂载】首页 /popular 已与「前沿科普」合并，改为直接渲染 FrontierPage，
 * 本页的 52 篇文章列表不再是栏目首页内容。文件与样式保留备用，未删除、未改动逻辑；
 * 全部笔记仍可从 /archive 归档页、/hot 热门笔记与左侧栏分类树进入。
 * 若日后要恢复列表页，只需把 App.jsx 的 /popular 指回本组件。
 *
 * 数据驱动：文章索引由 scripts/sync-articles.mjs 从本地笔记仓库生成。
 * 搜索、6 分组目录、细粒度标签已统一收进左侧一体化侧栏（PopularDocNav），
 * 顶部不再有独立工具栏；文章详情页不传 filters，标签板块自动隐藏。
 *
 * 标签状态写进 URL query（HashRouter 下形如 #/popular?tags=gcc,AI）：
 * 选中/清空都用 setSearchParams 压入历史，浏览器后退可恢复上一次筛选。 */

function articleTo(category, title) {
  return `/popular/${category}/${encodeURIComponent(title)}`;
}

function PopularPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // URL 是标签状态的唯一真源：去重、去空、解码由 URLSearchParams 负责
  const selectedTags = useMemo(() => {
    const raw = searchParams.get('tags') ?? '';
    return [...new Set(raw.split(',').map(tag => tag.trim()).filter(Boolean))];
  }, [searchParams]);

  const setTags = next => {
    const params = new URLSearchParams(searchParams);
    if (next.length) params.set('tags', next.join(','));
    else params.delete('tags');
    // replace:false → push 历史，后退能恢复上一次筛选
    setSearchParams(params, { replace: false });
  };

  const toggleTag = tag =>
    setTags(selectedTags.includes(tag)
      ? selectedTags.filter(item => item !== tag)
      : [...selectedTags, tag]);

  // 多选为「命中任一标签」的并集；清空后回到全部文章
  const filtered = useMemo(
    () => (selectedTags.length === 0
      ? ARTICLES
      : ARTICLES.filter(article => {
          const tags = tagsOf(article.title);
          return selectedTags.some(tag => tags.includes(tag));
        })),
    [selectedTags]
  );

  const filters = {
    selected: selectedTags,
    onToggle: toggleTag,
    onClear: () => setTags([]),
    resultCount: filtered.length,
  };

  return (
    <PageShell
      no="05"
      id="popular"
      title="知识普及"
      en="Acknowledgment"
      lede="把课堂上学不到的、实验里踩过的坑，写成人人可读的笔记。这里沉淀协会成员的学习记录，也欢迎每一个路过的你取走。"
      accent="eco"
    >
      {/* 桌面：左侧一体化导航（搜索/分类/标签/快捷入口/栏目简介） + 主内容；
          栏目简介由右侧栏迁入后，右侧空栏已撤除，栅格与其它知识普及页统一为两列；
          <1280px 左栏收起为抽屉 */}
      <div className="popular__layout">
        <PopularDocNav filters={filters} />

        <div className="popular__main">
          <div className="popular__list">
            {filtered.map(article => {
              const href = articleTo(article.category, article.title);
              const tags = tagsOf(article.title);

              return (
                <div className="popular__row" key={article.path}>
                  <div className="popular__row-main">
                    <div className="popular__row-head">
                      <h3 className="popular__row-title">
                        <Link className="popular__row-title-link" to={href}>{article.title}</Link>
                      </h3>

                      {tags.length > 0 && (
                        <ul className="popular__row-tags" aria-label="文章标签">
                          {tags.map(tag => {
                            const isSelected = selectedTags.includes(tag);
                            return (
                              <li key={tag}>
                                <button
                                  type="button"
                                  className={`popular__row-tag${isSelected ? ' is-selected' : ''}`}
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
                      )}
                    </div>

                    <Link className="popular__row-excerpt-link" to={href} tabIndex={-1}>
                      <p className="popular__row-excerpt">{article.excerpt}</p>
                    </Link>
                  </div>

                  <div className="popular__row-meta">
                    <span className="popular__row-cat">{article.category}</span>
                    <span className="popular__row-minutes">{article.minutes} min</span>
                  </div>
                </div>
              );
            })}

            {filtered.length === 0 && (
              <p className="popular__empty">没有命中这些标签的笔记，试试清空筛选。</p>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}

export default PopularPage;
