import { lazy, Suspense } from 'react'
import { HashRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom'
import QifFocusLoader from './components/QifFocusLoader.jsx'
import Home from './pages/Home.jsx'
import AboutPage from './pages/AboutPage.jsx'
import StudiosPage from './pages/StudiosPage.jsx'
import JoinPage from './pages/JoinPage.jsx'
import SciencePage from './pages/SciencePage.jsx'
import EventsPage from './pages/EventsPage.jsx'
import HotNotesPage from './pages/HotNotesPage.jsx'
import ArchivePage from './pages/ArchivePage.jsx'
import ArticlePage from './pages/ArticlePage.jsx'
import FavoritesPage from './pages/FavoritesPage.jsx'
import CommentsPage from './pages/CommentsPage.jsx'
import SubmitPage from './pages/SubmitPage.jsx'
import RoadmapPage from './pages/RoadmapPage.jsx'
import FrontierPage from './pages/FrontierPage.jsx'
import NewsDetailPage from './pages/NewsDetailPage.jsx'
import './components/CardNav.css'

/* 字体样张（dev-only）：全站字体规划 V1–V10 的验证载体。
 * import.meta.env.DEV 为 false 时整段被 Vite 静态消除，生产构建不含该 chunk；
 * 样张页自身用动态 import，也无导航入口。见 docs/fonts.md。 */
const FontSpecimen = import.meta.env.DEV ? lazy(() => import('./pages/FontSpecimen.jsx')) : null

/* 「首页」与「前沿科普」合并后，/frontier 退化为历史别名：
 * 保留 ?dir= 等 query 一起重定向到栏目首页 /popular，旧收藏/旧链接不会落到空白页。 */
function FrontierRedirect() {
  const [searchParams] = useSearchParams()
  const query = searchParams.toString()
  return <Navigate to={query ? `/popular?${query}` : '/popular'} replace />
}

/* 路由：主站单页 + 占位板块页（About/Studios/Join）+ 活动档案页族（Science/Events/Popular/Article）。
 * API 中转站为独立服务（localhost:3000），Nav 直链，不经本站路由。
 * HashRouter：GitHub Pages 无 SPA history 回退，/#/path 规避刷新 404。 */
function App() {
  return (
    <HashRouter>
      {/* 冷启动对焦加载屏：挂在路由层，每次打开/刷新全站生效，路由内切换不重播 */}
      <QifFocusLoader />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/studios" element={<StudiosPage />} />
        <Route path="/join" element={<JoinPage />} />
        <Route path="/science" element={<SciencePage />} />
        <Route path="/events" element={<EventsPage />} />
        {/* 知识普及首页：已与「前沿科普」合并，直接渲染前沿科普内容；
            原 52 篇列表页 PopularPage 不再挂载，笔记仍可从 /archive 与侧栏分类树进入 */}
        <Route path="/popular" element={<FrontierPage />} />
        {/* 热门笔记：原右侧栏「热门科普」合并后的独立路由页 */}
        <Route path="/hot" element={<HotNotesPage />} />
        {/* 笔记（原「归档」）：栏目名改叫「笔记」，路径沿用 /archive；侧栏标签分类 + 每篇标签 */}
        <Route path="/archive" element={<ArchivePage />} />
        {/* 收藏：文章详情页右上角星形按钮写入的本地收藏列表，左侧栏「收藏」入口指向此页 */}
        <Route path="/favorites" element={<FavoritesPage />} />
        {/* 投稿/评论：左侧栏入口默认落在评论汇总页，投稿是并列的独立页 */}
        <Route path="/comments" element={<CommentsPage />} />
        <Route path="/contribute" element={<SubmitPage />} />
        {/* 学习路线：三层 27 个知识点的选题地图，索引站内已有笔记而不重复正文 */}
        <Route path="/roadmap" element={<RoadmapPage />} />
        {/* 前沿科普独立页已并入 /popular；此路由只保留重定向，避免旧链接失效 */}
        <Route path="/frontier" element={<FrontierRedirect />} />
        <Route path="/popular/:category/:title" element={<ArticlePage />} />
        {/* CMS 新闻详情：QifSlideCard / NewsCarousel 的链接落点（文章 id 或 slug） */}
        <Route path="/news/:id" element={<NewsDetailPage />} />
        {import.meta.env.DEV && (
          <Route
            path="/specimen"
            element={
              <Suspense fallback={null}>
                <FontSpecimen />
              </Suspense>
            }
          />
        )}
      </Routes>
    </HashRouter>
  )
}

export default App
