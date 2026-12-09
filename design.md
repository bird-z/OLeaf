# 生物启扉协会 EcoRem · 设计体系(design.md)

> 本文件是全站**唯一设计系统事实来源**。任何页面、组件、动效的新建与修改,必须引用
> `tokens.css` 中的令牌,禁止内联原始色值 / 字体栈 / 随意时长。
> 令牌缺失时,先在 `tokens.css` 中新增命名令牌,再引用。
>
> 依据:Anthropic `frontend-design` skill(独特、有主张、反模板)+ Hallmark(纪律与门禁)。

---

## 1. 设计主张(Point of View)

- **主题**:夜空下的生命观测。暗底星轨摄影 + 行楷书法标题 + 精确的数据排版,
  是「生物 × 修护(Eco × Rem)」这一双重身份的直接表达。
- **签名元素(Signature)**:行楷手写标题压在星轨 / 生态摄影之上,配 Geist Mono 的
  英文小字标签——「古典笔墨 × 现代科学仪器」的并置是全站记忆点,其他装饰为之让路。
- **语气**:沉静的、田野笔记式的科学叙事。不卖弄、不吆喝;用事实和影像说话。
- **受众**:校内对生物 / 生态 / 科创感兴趣的学生;**页面唯一任务**:让人了解协会并
  完成「加入」动作(Join 节为转化终点)。

## 2. 色彩(锚定紫 hue 290,中性色带微量紫调)

| 令牌 | 用途 |
| --- | --- |
| `--color-paper` / `--color-paper-2` | 冷白微紫纸面(亮节 / 卡片次级表面) |
| `--color-paper-dark` | **全局暗底**(夜空主题底色,各节共用,消除节间底色差) |
| `--color-paper-green` | 夜绿交替节底色,与暗底节强对比交替 |
| `--color-ink` / `--color-neutral` / `--color-muted` | 亮底上的三级文字 |
| `--color-photo-ink` / `--color-photo-muted` | **摄影 / 暗底上的**主文字 / 次级文字 |
| `--color-accent` | 品牌紫(≈ #7c3aed),**交互语义专用**:链接、按钮、焦点 |
| `--color-eco` / `--color-eco-bright` | 叶绿,**生态语义专用**(EcoRem 相关、亮 / 暗底) |
| `--color-photo-warm` | 照片上的暖纸白,行楷标题专用(呼应夜景立柱暖光) |
| `--color-brass` | 黄铜金,仅用于页底英文 caps 与联系标题短划 |
| `--color-focus` / `--color-focus-on-dark` | 焦点环(亮底 / 暗底) |

**纪律**:accent 与 eco 各守语义,不混用、不渐变叠加;暗底一律换用 `photo-*` /
`*-bright` 变体;禁止出现第四个彩色色相。

## 3. 字体(2+1 制)

| 角色 | 字体栈 | 场景 |
| --- | --- | --- |
| display | `--font-display`(行楷 Zhi Mang Xing) | 各节中文标题、成员姓氏字头像、成员引文 |
| body | `--font-body`(Geist Variable + Noto Sans SC) | 正文、导航、按钮、界面文字 |
| outlier | `--font-mono`(Geist Mono) | 数据、编号、英文 caps 标签、时间戳 |

**纪律**:
- 标题一律 roman(禁斜体);强调靠字重、accent 色或手绘下划线。
- 行楷为**子集化 woff2**(`src/assets/fonts/`,116 字形 / 33KB)。**新增 display 文案
  必须重新生成子集**(fontTools 合并 fontsource 分包后 `pyftsubset`)。
- 行楷仅用于短标题(≤12 字),长句正文绝不使用 display 字体。
- 字体资产识别、风格分析与 **V1–V10 逐项裁决记录**见 `docs/fonts.md`；
  可视化验证用 dev-only 样张页 `/#/specimen`（`pnpm dev`；生产构建不含）。

## 4. 字阶(1.25 major third)

`--text-xs(0.64rem)` → `--text-sm` → `--text-base(1rem)` → `--text-md` →
`--text-lg` → `--text-display-s(clamp 2.25–3.8rem)` → `--text-display(clamp 3–7rem)`

根字号 18px(≤1024px 降 16px),行高 145%,字距 0.18px。新尺寸必须落在刻度上,
禁止 `font-size: 17px` 之类的刻度外值。

### 4.1 文字分级(Type Roles)

与字阶并列的**第二套一致性**:同一「角色」跨页必须同字族、同字重、同字距、同颜色。
尺寸只是其中一列——**选角色,不是只选字号**。共六级,从「展示」到「仪器」:

| 级 | 语义角色 | 字族 | 尺寸 | 字重 | 字距 / 大小写 | 颜色令牌 | 现有锚点 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **D1** | 展示·首屏主标 | `--font-display`(行楷) | `--text-display` | 400 | 0.04em / 原样 | `--color-photo-warm` | `Slogan .hero__title` |
| **D2** | 展示·节标 | 行楷 | `--text-display-s` | 400 | 0.04em / 原样 | `--color-photo-warm` | About / Studios / Members / Join `__title`、`PageShell__title`、新闻详情标题 |
| **D3** | 展示·短句 | 行楷 | `--text-lg` ~ `--text-md` ~ 局部 clamp | 400 | 0.02–0.04em | `--color-photo-warm` / `--color-eco-bright` | 成员引文与姓氏字头像、`QifSlideCard__name`、`DriftWall` 揭示句 |
| **W** | 品牌字标 | `--font-body` | 导航 `--text-md` · 首屏 clamp(2.25–4.5rem) | 800 | -0.02 ~ -0.035em / 原样 | `--color-eco-bright` + `--color-photo-ink` 两段分色 | `Slogan__wordmark`、`CardNav .logo-wordmark` |
| **T** | 标题(界面黑体) | `--font-body` | `--text-md` / `--text-lg`(页面 `h1/h2` 待归位,见 §4.2) | 600–800 | -0.01em / 原样 | `--color-photo-ink` | 卡片名 / 部门名 / 面板标题 / `h1,h2` |
| **L** | 行文 | `--font-body` | L1 导语 `--text-md` · L2 正文 `--text-base` · L3 次级 `--text-sm` | 400(强调 700) | 0 / 原样 | 主 `--color-photo-ink`,次 `--color-photo-muted` | `About__copy`、文章 body、卡片 desc |
| **U** | 界面 | `--font-body` | CTA `--text-base` · 导航 `--text-sm`~`--text-base` · 标签 `--text-xs` | 400–600 | 0.04–0.08em(中文标签) | 交互色 `--color-accent-bright` / `--color-photo-ink` | `hero__cta`、导航、筛选标签 |
| **M** | 仪器·元数据 | `--font-mono` | M1 结构 caps `--text-xs` · M2 编号/计数/时间戳 `--text-xs` · M3 微型 caps 10–11px(待引入 `--text-2xs`) | 400–500 | 0.12–0.2em / **uppercase** | `--color-photo-muted`(编号可 `--color-eco-bright`) | 节序 `__index`、`__gloss`、`__no`、`__cue`、时间戳 |

**级间纪律**:
- **D 只承载短文本(≤12 字)**,同屏不超过两级;D1 全站仅首屏一处。
- **W 是唯一允许 body 字体升到展示级体量的特例**(品牌英文名),靠 800 字重 + 负字距成立,
  不得复制到其他文案。
- **T / L / U 同族**,靠**尺寸 + 字重 + 颜色**分层,不靠换字体。
- **M 一律 mono**,是「科学仪器」记忆点的一半;无序列语义不得编号(见 §10.6)。
- 行高按级固定:D 1.05–1.15 / T 1.2–1.4 / L 1.65–1.9 / U 1.4–1.5 / M 1.6–1.7。

### 4.2 现状缺口(全站字体规划的输入)

> 本节是**待归位债务清单**,不是许可。新增样式必须走 §4 / §4.1 的令牌,
> 不得照抄下列字面量。

- **未定义令牌**:`ArticlePage.css .article__body h1` 引用 `var(--text-xl)` → 该令牌不存在,
  回退继承值(≈1rem)。字阶在 `--text-lg`(1.5625rem) 与 `--text-display-s`(2.25rem) 之间
  **比值为 1.44**,已断出 1.25 主三度,缺少 `--text-xl` / `--text-2xl` 中间档。
- **刻度外字面量(34 处 `font-size`)**:`10px`×6、`11px`×8、`12px`×2、`13px`×1、
  `15px`×4、`16px`×7、`18px`×2,以及 `20px`/`24px`/`36px`/`56px` 各 1;另有
  `ArticlePage` 的 `0.88em`。集中在 NewsDetail / QifSiteNav / SiteHeader / QifSlideCard / qifObs。
- **临时 clamp(5 处)**:`Slogan__wordmark`(2.25–4.5rem)、`DriftWall`(2.5–3.5rem)、
  `NewsDetail__title`(1.9–3rem)、`qifObs`(2.25–3.8rem,与 `--text-display-s` 重复)、
  `Slogan` 移动端(2.25–7rem)。应各自收敛为令牌。
- **字距未令牌化**:全站 105 处 `letter-spacing`,20+ 个离散值(0.02–0.35em);
  至少 M 级 caps 应统一为一档。
- **遗留模板样式**:`index.css` / `App.css` 的 `h1/h2`(56/36/24/20px) 与
  `#center` / `#next-steps` / `#docs` / `.counter` 来自 Vite 模板,与站点令牌体系并行;
  `h1/h2` 全局生效,可能覆盖组件级标题。
- **未引用的字体资产**:`src/assets/fonts/` 下 `AlimamaShuHeiTi-Bold.woff2`、
  `IBMPlexMono-400/500.woff2`、`lemie-qiuxu.woff2` 全站无人引用;
  `iconfont.ttf` 仅 `ThemeToggle.css` 经 `@font-face` 取字形。

### 4.3 后续:全站字体规划(待排期)

1. **补齐字阶**:定 `--text-xl`(≈1.953rem) / `--text-2xl`,让面板标题与 `--text-display-s`
   之间连续;加 `--text-2xs`(10px) 收纳 M3 微型 caps。
2. **收编 34 处刻度外值**:逐一映射到新刻度,或明确标注为「图形化尺寸」并集中注释。
3. **字距 / 行高入令牌**:为 D/T/L/U/M 每级各定一档 `--tracking-*` 与 `--leading-*`,
   消灭 20+ 离散字距。
4. **裁决未引用字体资产**:Alimama 黑体(中文标题候选) / IBM Plex Mono(mono 候选) /
   lemie-qiuxu(display 候选) —— 决定引入或删除;若引入需同行楷一样做子集化。
5. **子集化流程固化**:display 文案新增即需重生成子集(见 §3);规划应给出脚本或
   构建期缺字校验。
6. **中文字重纪律**:`font-synthesis: none` 已全局生效,中文仅 `Noto Sans SC Variable`
   一档可变字重;需确认 700/800 与英文 Geist 的字重对齐。

## 5. 间距与版式

- **4pt 制**:`--space-3xs(2px)` 到 `--space-3xl(96px)`,共 9 档,禁止刻度外值。
- 节间用底色交替(`paper-dark` ⇄ `paper-green ⇄ 摄影节)制造节奏,而非分割线堆砌。
- 网格轨道含图片时一律 `minmax(0, 1fr)`,禁止裸 `1fr`(防溢出)。
- 整页翻屏(Home)+ 常规滚动(档案页族)两种节奏并存,各自内部保持一致。

## 6. 动效

| 令牌 | 值 | 场景 |
| --- | --- | --- |
| `--dur-micro` + `--ease-out` | 120ms | hover / 微交互 |
| `--dur-short` | 220ms | 状态切换、tooltip |
| `--dur-long` | 420ms | 翻屏、区块揭示 |

- GSAP / motion 已装,用于编排过的「一个时刻」(入场序列、滚动揭示),
  **不做**零散特效堆砌;每页动效原语 ≤3 个。
- 必须尊重 `prefers-reduced-motion`(参见 `src/lib/scrollTo.js` 的既有实现)。
- ClickSpark 为全站唯一环境性点缀,不再新增同类氛围组件。

## 7. 文案语气

- 主动语态、句子级大小写、动词具体:「查看活动档案」而非「点击这里」。
- 失败与空态是给方向的:「未找到该分类的文章,返回知识普及浏览全部」。
- **禁止编造数据**:没有真实统计就不用 stat-led 版式;成员数、活动场次必须可溯源。
- 中英并置时,英文用 Geist Mono caps 作结构标签(如 `SCIENCE · 科学与工程`)。

## 8. 组件与状态

- 交互组件必须覆盖 8 态:default / hover / focus-visible / active / disabled /
  loading / error / success。
- 焦点环:亮底 `--color-focus`,暗底 `--color-focus-on-dark`,禁止 `outline: none` 无替代。
- 圆角只有两档:`--radius-card(6px)` 与 `--radius-pill`;不引入第三档。
- shadcn/base-ui 组件(如 `components/ui/button.tsx`)消费 tokens,样式经 `cn()` 合并。

## 9. 响应式硬底线

验证档位:**320 / 375 / 414 / 768 / 1440 px**。
- 任何宽度无横向滚动;`html, body` 用 `overflow-x: clip`(禁 `hidden`)。
- 可点击文字不折行(按钮、导航、CTA);长词标题 `overflow-wrap: anywhere`。
- 行楷 display 在移动端用 `--text-display-s`,不使用桌面大标题尺寸。

## 10. 反模式(出现即打回)

1. 内联 hex / rgb / 字体栈,绕过令牌
2. 斜体标题、紫蓝渐变、emoji 当图标、圆角卡片 + 阴影堆叠
3. 假浏览器 / 假手机框等重绘 chrome(用真实截图 + `<figure>`)
4. 编造指标与 testimonials
5. hero 用「大数字 + 小标签 + 渐变」的模板答案
6. 无信息量的装饰性编号(01/02/03)——内容不是序列就不用编号

## 11. 变更流程

改设计 = 先改本文件与 `tokens.css`,再改实现。Hallmark 项目记忆见 `.hallmark/log.json`,
连续两次构建的宏观结构 / 主题 / nav / footer 原型不得重复。

## 12. 变更记录（Change log）

- 2026-09-25 · 首页顶部新增「启扉快讯」全屏新闻轮播（`MainCp/NewsCarousel.jsx`）：
  - 置于 `Slogan` 首屏之上（首屏=轮播，第二屏=Slogan），两节均为 100svh 叠放。
  - 数据 = `public-articles` 的 `BANNER` 栏目（接口冻结：纯客户端筛选、不新增请求、
    图片走 `payload.js` 归一化后的 `article.image`）；最多 5 张。
  - 动态标题不用行楷（CMS 标题字符不在字体子集内），一律 `--font-body`/`--font-mono`。
  - 归入 `tokens.css`「影像恒定组」：昼夜恒暗场、白字；新增令牌 `--dur-carousel`(6s) 作
    自动播放/缩放/进度的唯一时长源，JS 侧经 `getComputedStyle` 读取，失败回退 6s。
  - 交互：自动播放（悬停/聚焦/离开视口暂停）+ 箭头 + mono 计数进度；点击字幕滚到 `#news`。
  - 失败/0 条 BANNER → 整节卸载，Slogan 回到第一屏；加载中为满屏暗底占位。
  - 联动：`useFullpage` 增 `.hero`/`.qif-news` 停靠点；`Slogan` 的 `--hero-p` 与 `QifSiteNav`
    的 nav1⇄nav2 进度改以 `.hero` 顶边为起点；浅色主题下轮播期间头部加
    `qif-site-nav--over-media` 强制白字；挂载 `QifNewsSection`（OBS-02，About 后），
    `Studios/Members/Join` 序号为 03/04/05；`App.jsx` 接 `/news/:id` 路由（详情页已存在）。

- 2026-09-26 · 修复首页轮播不显示（本地 dev 被 CMS 的 CORS 白名单拦下）：
  - 根因：CMS 的 CORS 是**固定 origin 白名单**（仅 `http://127.0.0.1:8000`、
    `https://www.bioqif.com`）；本地跑在 `localhost:5173` 时 `public-articles` 被浏览器
    拦截 → `getArticles()` 失败 → 轮播走 `error` 分支整节卸载，Slogan 顶到第一屏。
  - `vite.config.js` 增 `server`/`preview` 代理 `/api → https://cms.bioqif.com`；
    `payload.js` 仅在 dev / localhost 下改用相对路径走同源代理，生产仍直连 `CMS_URL`，
    请求地址/方式/参数不变（接口冻结）。
  - 同时修 `index.html` 内联脚本注释提前闭合导致的 `Uncaught SyntaxError`
    （防闪与首屏预载脚本此前整段未执行）。
  - 待办：生产若部署在 GitHub Pages，须先把 `https://bird-z.github.io` 加入 CMS 白名单。

- 2026-09-26 · NewsCarousel → Slogan 离散覆盖翻页 + Slogan 入场时机修正：
  - 新 hook `MainCp/usePageTurn.js`（Home.jsx 调用）：滚轮向下 / 触摸上滑 /
    点击轮播非控件区域 → 瞬时 scrollTo 到 heroTop（钉住的轮播遮住位移）+ 轮播淡出，
    Slogan 直接在场；反向对称。900ms 动画锁吞触控板尾流；不做滚动 scrub
    （transform 钉屏与合成器抢帧会抖）。滚动条/键盘等原生路径也归一：
    documentElement `.page-covered` = scrollY ≥ heroTop 的唯一事实源。
  - NewsCarousel：`position:sticky; top:0; z-index:1` 合成器钉屏，Slogan 滚过其上；
    `.page-covered` 经 MutationObserver 读回 `covered` 态 → `is-covered`
    （opacity 淡出，`visibility` 延时淡出结束才切 hidden，回滚方向 0s 即时恢复）
    + `inert` + 暂停自动播放。加载态 `.news-carousel--loading` 不钉屏。
    轮播卸载（heroTop ≤ 0）→ 全部放行原生滚动。
  - 新增令牌 `--dur-turn`(720ms) = 翻页淡出时长（仅作用于轮播自身，不动其他组件）；
    JS 侧 `LOCK_MS`(900) 与之同步。曾试过的 dip-through-dark（hero 照片门控）已回退：
    会波及 Slogan 组件的呈现。
  - 修复 `qif-site-nav--over-media` 永不撤销：轮播改 sticky 后 `getBoundingClientRect().bottom`
    恒为视口高，几何判定失效 → 浅色主题被强制白字/深令牌全站污染（Join Us 深底深字）。
    现 sticky 模式下改看 `.page-covered`，reduced-motion/卸载回落原几何判定。
  - Slogan：入场编排（data-reveal stagger / 逐字 reveal / foot 规则线）从「页面加载即播」
    改为 IntersectionObserver `threshold: 0.4` 触发 `.is-live`（只播一次），修复入场被提前播完；
    reduced-motion 塌缩为直接终态（不依赖 is-live）。
  - 不新增令牌（暗纱系数非令牌类）；缝接处不加装饰线。

- 2026-10-20 · 品牌回滚 BioQif → EcoRem（字符串级）：
  - 词源恢复为 Eco · 生态 + Rem · 修护；wordmark `<Eco>Rem` 沿用两段式分色
    （Eco 叶绿 + Rem 照片白），gloss 恢复「Eco · 生态 — Rem · 修护」。
  - 主标语由「启迪生命 · 扉向未来」改为「修护生态 · 共生未来」
    （Footer / QifSiteNav / index.html / package.json / README / 开发文档同步）。
  - 域名与外部端点不动：`bioqif.com` / `cms.bioqif.com` / `manage.bioqif.com`、
    `contact@bioqif.com` / `office@bioqif.com`、`bioqif:view:` storageKey、
    `Qif*` 组件名与 `*-wordmark-eco` 类名均保留 —— 仅面向用户的英文品牌字串回滚。

- 2026-09-26 · 协会英文名全站改名 EcoRem → BioQif：
  - 词源：Bio · 生命 + Qif · 启扉（与 Footer `Biology Qif Association`、bioqif.com 域名一致）。
  - Slogan / CardNav wordmark 沿用两段式分色：Bio 叶绿（`--color-eco-bright`）+ Qif 照片白；
    gloss 改为「Bio · 生命 — Qif · 启扉」。
  - `--color-eco*` 令牌与 `*-wordmark-eco` 类名中的 eco 为「叶绿」色彩语义，不随品牌改名。

- 2026-09-26 · 新增文字/字体分级（design.md §4.1–§4.3，纯文档，未改实现）：
  - §4.1 定义六级语义角色 D1/D2/D3/W/T/L/U/M（字族 + 尺寸令牌 + 字重 + 字距 + 大小写 + 颜色），
    把「选字号」升级为「选角色」；锚点取自现有组件（Slogan/About/Studios/Members/Join/ProfileCard 等）。
  - §4.2 盘点现状缺口：`--text-xl` 引用但未定义、34 处刻度外 `font-size`、5 处临时 clamp、
    105 处未令牌化字距、`index.css` 遗留 Vite 模板 `h1/h2`、4 个未引用字体资产。
  - §4.3 登记「全站字体规划」待办（补字阶 / 收编离群值 / 字距行高令牌化 / 裁决字体资产 /
    子集化校验 / 中文字重对齐）。本次只落文档，实现改动另行排期。

- 2026-09-27 · 建立「全站字体规划」执行文档与 dev-only 样张页（阶段 0+1，未改生产字体）：
  - 新增 `docs/fonts.md`：字体识别结论（fontTools 读 name/cmap/OS-2）、风格分析、V1–V10
    逐项裁决记录与风险清单；`design.md §3` 增引用。
  - 新增 `src/data/fontCatalog.js`：资产表 + 文字角色锚点 + 字阶/字距候选 + 刻度外
    `font-size` 清单 + V1–V10 验证项（样张与文档共用单一数据源）。
  - 新增 `src/pages/FontSpecimen.{jsx,css}` + `src/App.jsx` dev-only 动态路由 `/#/specimen`：
    候选字体用 specimen 专属 `@font-face`，样式收紧在 `.font-specimen`，不改 `tokens.css`。
  - 关键发现：`lemie-qiuxu.woff2` 版权为 All rights reserved 且仓库无授权文件，默认不接入生产。
  - 待办：按 V1–V10 逐项人工验证后，才进入阶段 3（改 tokens/组件/删除资产/子集化脚本）。

- 2026-09-27 · 字体令牌补齐（V5/V6，样张验证后落地）：
  - `tokens.css` 新增字阶 `--text-2xs`/`--text-xl`/`--text-2xl`/`--text-wordmark`
    （1.25 主三度；修复 §4.2 的 `--text-xl` 引用未定义与 lg→display-s 断层，
    `--text-wordmark` 收敛 W 词标的临时 clamp）。
  - 新增 `--tracking-{display,title,body,ui,mono}` 与 `--leading-{display,title,body,ui,mono}`
    两组令牌（按 §4.1 角色定档）；既有字距/行高的收编属于 V7 后续。

- 2026-09-27 · 刻度外 font-size 收编 + 死样式删除（V7）：
  - live 值吸附令牌：NewsDetailPage（11px→`--text-xs`、10px→`--text-2xs`、16px→`--text-base`、
    标题 clamp→`--text-display-s`）、QifFocusLoader/qifObs（11px/15px→`--text-xs`/`--text-sm`、
    obs 标题 clamp→`--text-display-s`）、QifSiteNav/SiteHeader（10px→`--text-2xs`）、
    ArticlePage 行内 code（0.88em→`--text-sm`）。
  - **Bug 修复**：NewsDetailPage 的 `.qif-news-detail__title` 与 `.qif-article-body h2/h3`
    是 CMS 动态文本却用 `--font-display`（行楷），字符不在子集内会缺字 →
    按 §12「动态标题不用行楷」改回 `--font-body`（700）。
  - 收敛临时 clamp：`hero__wordmark` → 新令牌 `--text-wordmark`；`qif-obs-title` →
    `--text-display-s`（与令牌重复）。`hero__title` 矮屏 vh 兜底与 `.drift-wall__char`
    单字瓷砖为**图形尺寸**，有意保留本地 clamp 并注释（不收编）。
  - 删除死样式：`index.css` 的 Vite 模板 `h1/h2`（56/36/24/20px）与 `code`/`.counter`/
    `#center`/`.card`/`.news-*`/`.card-rank`/`.loading-spinner`/`.empty-state`/`.animated-list`；
    `App.css` 整文件删除（`.counter`/`#next-steps`/`#docs`/`#spacer`/`.ticks` 均为 Vite/Mapp
    遗留），并从 `App.jsx` 移除导入。对应 JS 组件 Mapp/NewsCard/AnimatedList 仍待后续清理。
  - `ThemeToggle` 图标 18px 标注为图形尺寸（非令牌）。
  - 收尾：`QifSlideCard.css` 两处 11px 已随该组件提交后收编为 `--text-xs`；孤儿演示链
    `Mapp.jsx`/`NewsCard.jsx`/`AnimatedList.jsx`/`AnimatedList.css`/`test.json` 与
    `json-server`/`axios` 依赖已删除（见下条）。

- 2026-09-27 · 行楷子集化管线（V9）：
  - 新增 `scripts/build-font-subsets.mjs`（Node 原生 `subset-font`，免 Python）从
    `@fontsource/zhi-mang-xing` 的 chinese-simplified 分包抽取 `font-subsets.config.json`
    的 `strings`+`extra` 所需字形；`scripts/check-font-subsets.mjs`（`fontkit` 读 cmap）
    校验必需字形齐全，缺字即失败。
  - `pnpm fonts:build`/`fonts:check` 新增；`fonts:check` 挂进 `prebuild`，构建期拦缺字。
  - 重新生成 `zhi-mang-xing-subset.woff2`（120→232 字形 / 33→53KB）：补入此前实际渲染
    却缺字的「快/讯」（启扉快讯）、「新/闻/找/到」（新闻未找到）、「正/调/焦」（正在调焦）
    「标本库暂时不可用」「观察记录尚少」等，修复現存 tofu。
  - `fontkit`/`subset-font` 两个 devDep 引入 `package.json`/`pnpm-lock.yaml`（高危共享文件，已认领）。
  - 注：`·`(U+00B7) 源字体本就无此字形，始终走回退字（Noto Sans SC），未纳入必需清单。

- 2026-09-27 · 删除孤儿 Mapp 演示链：
  - `src/Mapp.jsx`（未挂路由）、`src/components/NewsCard.jsx`（依赖未安装的 `framer-motion`）、
    `src/components/AnimatedList.jsx`、未被 import 的 `AnimatedList.css`、`test.json` 全数删除。
  - `package.json` 移除 `server` 脚本与 `json-server`(dev)、`axios` 依赖；`main.jsx` 删除
    注释掉的 axios 演示残片；`README.md` / `docs/前端开发文档.md` 同步去掉演示数据说明。
  - 至此 V7 收尾：`index.css` 曾引用的 `.error-msg`/`.news-*`/`.card-rank`/`.loading-spinner`
    /`.empty-state`/`.animated-list` 死样式与对应 orphan 组件均已一致清除。

- 2026-09-27 · About 节相册：卡片放大 + 贴近正文 + 删除图注：
  - 根因：文字与图片之间的空白不来自 `column-gap`（原本就是 0），而是 `.about__gallery`
    作为 `1.1fr` 比例列（≈840px）比卡片（440px）宽得多，卡片又在列内 50% 居中，
    左侧天然空出约 200px；图注左对齐到列左边缘、卡片却居中，于是图注看似孤悬在图片左下角。
  - 卡片放大：`About.jsx` 的 `<DepthCarousel>` 由 440×310 改为 520×366（同 1.42:1）；
    列宽足够时组件 scale 钳在 1，所以这就是卡片的真实像素尺寸（改前 440）。
  - 贴近正文：`About.css` 作用域内覆盖 `.depth-carousel__card { left: var(--about-media-anchor) }`
    （默认 34%，组件默认 50%），`perspective-origin` 同步跟随锚点，3D 扇出不变形；
    列间距参数化 `--about-media-gap`（`clamp(--space-md, 2vw, --space-xl)`）。
    实测「正文右边缘 → 卡片左边缘」@1700 由 ≈210px 降到 ≈60px，@1440 ≈45px，@1024 ≈32px。
    调参入口集中在 `About.css` 的 `.about` 规则顶部注释区（本节唯一参数区）。
  - 删除图注：`03 / 03 + 图片名`（`.about__gallery-caption`）连同其样式与 `caption-in` 关键帧删除，
    同时移除仅为它服务的 `active` state / `onChange` 回调与数据里的 `caption` 字段。
    相册拖拽/滚轮/方向键/自动播放/点击切卡均未改动。
  - 竖直居中：删除 `.about__gallery { min-height: 440px }`（含移动端 340px），
    改由 `.about__gallery .depth-carousel { min-height: 380px }`（≥ 卡片最高 366px）决定列高，
    卡片与正文栏竖直居中对齐（改前因图注留位而高约 60px）。
  - `DepthCarousel.jsx/.css` 与 `tokens.css` 未改，不新增令牌；移动端（≤60rem）堆叠时锚点回 50% 居中。

- 2026-09-27 · About 相册列改「按内容给宽度」（修正上条的右侧空档）：
  - 现象（用户截图，视口 ≈1266 CSS px）：正文列 513 / 卡片 398×283 / 内容右边界 1215，
    图片右侧空出 ≈215px，看起来像「图片被正文挤到一边、右边空一大块」。
  - 根因一：相册列仍是 `1.1fr` 比例列（627px），远宽于卡片（398px）；卡片锚点左移后，
    列内多出的空档全部落到图片右边。
  - 根因二：`DepthCarousel` 的缩放基准含两侧扇出（`cardWidth + 2*spread + 120`），
    窄列里卡片被「为扇出预留的宽度」挤小（该视口下只有 398，而非设计的 520）。
  - `DepthCarousel` 新增 prop `reserveFan`（默认 `true` = 原有行为不变）：设 `false` 时
    缩放基准只算卡片宽度，扇出允许溢出容器、由调用方在两侧留白；原 ResizeObserver 内联的
    缩放计算抽成 `applyScale()`，供 ResizeObserver 与 prop 变更 effect 共用。
  - `About.css`：相册列由比例分栏改为 `grid-template-columns: minmax(0, 1fr) var(--about-media-width)`
    （`clamp(24rem, 46vw, 36rem)`），锚点 34% → 41%（≈卡片左边缘贴住列左边缘）；
    `About.jsx` 传 `reserveFan={false}`。
  - 推演结果（视口 1266）：正文列 557、卡片 473×333、图文间隙 28、
    图片右边缘→内容右边界 107（其中扇出卡片填掉 ≈39，真留白 ≈68）。
  - 已知取舍：宽屏（≥1530）下正文列被 `max-width: 65ch` 限制后，剩余宽度会重新堆回图文之间；
    需要时可调 `--about-media-width` 上限或给本节加内容最大宽度（本次未做，避免改动整节比例）。

- 2025-09-28 · PRD A6+C：子页导航统一接入 `CARD_GROUPS`，消灭全部死链：
  - `MainCp/Nav.jsx`（仅挂于 `PageShell` 的子页骨架）原先维护一套英文分组
    （Academic/Services/About），含 `Research`/`Publications`/`Team`/`Contact` 四个
    `href="#"` 死链；现改为复用 `homeNav.js` 的 `CARD_GROUPS`，与首页 nav2 胶囊
    共用同一导航数据源，口径统一。原内联数据中的 API 中转站链接
    （`localhost:3000`）随整卡移除，P5 有生产地址后再加入。
  - `CardNav.jsx`：卡内 `#` 锚点链接原先只做裸 `<a>` 跳转——首页上碰巧可用
    （hash 落到 `#about` 无路由匹配但不崩），子页上会被 HashRouter 当路由
    解析为白屏。现统一走 `useAnchorScroll`：Home 直接平滑滚动，子页先
    `navigate('/')` 再滚动；`/` 开头站内路径仍用 `<Link>`，http 外链保持裸 `<a>`。
  - `homeNav.js`：`HERO_LINKS` 中「资源共享」更名为「知识普及」（PRD C），
    与页面标题及 `CARD_GROUPS` 口径一致。

- 2025-09-28 · 子页导航统一为首页样式（参考 jxau.edu.cn 子页布局）：
  - 动机：子页三套导航并存——`PageShell` 页用裸 CardNav 胶囊、`NewsDetailPage`
    用独立 `SiteHeader`（自带一份导航数据副本），与首页 nav1 两行头部语言断裂。
  - `QifSiteNav` 新增 `mode` prop（默认 `'home'` 原行为不变；`'subpage'` 时 nav1⇄nav2
    切换参照物由 `.hero` 换为 `.subpage-banner`，over-media 白字判定直接看横幅底边）。
    子页即获得首页同款「两行头部压图⇄滚出后玻璃胶囊」形变；<1024px 恒为胶囊。
  - 新增 `SiteBanner.jsx/.css`：`gate.jpg` 校门照全宽横幅 + 双层 scrim（顶部给 fixed
    nav1 让读、底部给压图页头让读），容器 `min-height: clamp(220px,34svh,400px)` +
    flex-end，长页头自然撑高不破版。`tokens.css` 影像恒定组新增 `.subpage-banner`，
    页头令牌（photo-warm/photo-muted/eco-bright…）昼间自动取暗场值，零额外配色。
  - 新增 `SiteBreadcrumb.jsx/.css`：统一面包屑（样式提取自 NewsDetailPage），
    `to` 走 `<Link>`、`anchor` 走 `useAnchorScroll`，首项恒为「首页」。
  - `PageShell`：`<Nav />` → `<QifSiteNav mode="subpage"/>`；页头（节序/行楷标题/lede）
    移出 ScrollMask 压进横幅下缘插槽；横幅与面包屑经负 margin 出格到视口边缘；
    新增 `crumbs` prop（缺省「首页 > title」，ArticlePage 传「首页 > 知识普及 > 正文」）。
    `lede` 为空字符串时不再渲染空 `<p>`。
  - `NewsDetailPage`：`SiteHeader` → 同外壳（subpage 导航 + 横幅），面包屑换
    `SiteBreadcrumb`；CSS 删 `padding-top:60px` 与旧面包屑样式块。
  - 删除 `MainCp/Nav.jsx`、`SiteHeader.jsx/.css`：全站导航收敛为
    `homeNav.js`（HERO_LINKS/CARD_GROUPS）单一数据源 + QifSiteNav/CardNav 单组件族。
  - 顺手修复：`QifSiteNav` 品牌区 `<Link to="/">` 原先被 `preventDefault` 无差别拦截，
    子页点击无法回首页；现仅在 pathname==='/' 时拦截做平滑回顶。

- 2025-09-28 · 导航九项各自落独立页面（双 lane 并行：占位体系 + 重指向）：
  - 背景：九项导航中「协会概况/组织机构/会员风采/校园墙」借首页锚点、
    「加入我们」全部 CTA 走 #join；参考校官网子页模式，每项栏目落独立页面。
  - 新建占位体系：`src/data/sectionRegistry.js`（五页元数据 no=07–11 + fields
    字段契约，供稿接口形状的唯一来源）；`src/lib/sectionData.js` 的
    `useSection(key)` 恒返回 `status:'pending'`（未来接 CMS 只改此函数，
    且必须经 payload.js 出口）；`src/pages/SectionPage.jsx` 共享骨架
    （PageShell 外壳 + 「开发中…/UNDER DEVELOPMENT」占位面板 + 契约字段清单，
    占位文案用 --font-body 不进字体子集）；五个薄 wrapper 页。
  - 重指向：HERO_LINKS 四项 anchor→to、JOIN_LINK→to:'/join'（QifSiteNav
    renderLink 把 join CTA 分支提前并支持 to）；全站 #join 清零——
    CardNav「Join Us」、Slogan hero CTA、PageShell 页尾 CTA 均改 `<Link to="/join">`。
    首页区块本体保留（作为预览），仅改链接。
  - 清理：homeNav.js 删除 SiteHeader 遗留的死导出 PRIMARY_LINKS/ARCHIVE_LINKS。
  - 字体：行楷子集 fonts:check 通过（新页头策展词 232 字形全覆盖）。

- 2025-09-28 · CardNav 主站卡链接改版 + 「特色工作室」独立页：
  - CARD_GROUPS「主站」卡：概况→「首页」（`/`）、快讯→「API」（`http://localhost:3000`，
    P5 生产地址未定沿用 dev 值）、成员→「OLD」（`https://bioqif.com` 旧版官网，外链）。
  - CARD_GROUPS「档案」卡：特色工作室 `#studios` 锚点 → `/studios` 新独立页。
  - 新增 `sectionRegistry.studios`（no=12，fields=studios[]/apply）+ 薄 wrapper
    `StudiosPage.jsx` + App.jsx `/studios` 路由，复用 SectionPage 占位骨架。

- 2026-11-18 · 科学与工程页（issue #4）示例数据替换为真实项目资料：
  - 背景：`STAGES` 三段式骨架已在，但 5 个项目的 desc 全部带「（示例）」，页面上不允许出现该字样。
  - `SciencePage.jsx`：`STAGES` 数据项换成基于协会真实在办事项的项目——生生不息（节气视觉模板库 /
    第一届「黑客松」影像回顾 /「黑客松」AI 创作作品集）、DATASEEK（校园物种观察档案 /
    协会图文数据整理），删掉全部「（示例）」标注；每个 stage 新增 `gloss`（一句阶段说明）、
    每个 project 新增 `accent`（生生不息=eco、DATASEEK=accent，与 /studios 工作室卡同色）。
    项目不足的阶段渲染虚线空态「本阶段暂无公开项目」，不编造项目。
  - `SciencePage.css`：新增阶段头（标题 + 项目计数）、阶段 gloss 行、状态前置圆点、
    工作室标识按 `data-accent` 上色、空阶段虚线占位；`40rem` 以下阶段头允许换行、
    gloss 下间距收窄。未引入新令牌，颜色/间距全部沿用 `tokens.css`。
  - 验证：`pnpm build`（含 fonts:check）、`pnpm lint` 通过（lint 仅存量 button.tsx 告警）。

- 2026-12-01 · 科学与工程页版式重做（对齐 /about 的编辑式语言，内容仍走流程轴）：
  - 背景：/about（PR #9）已确立「mono 序号 + 区块标题 + 细分隔线」的编辑式版式，
    /science 仍是旧卡片墙；同站两个 PageShell 子页的版式语言不一致。
  - 新增 `src/data/science.js`：与 `about.js` 同构的数据层——`SCIENCE_STUDIOS`
    （工作室名/category/desc/tags，文案与首页 `MainCp/Studios.jsx` 保持一致）+
    `SCIENCE_STAGES`（三段流程；项目含 studio/accent/name/status/desc，成果项可带 `meta` 期次）。
    组件从此不再内联数据。
  - `SciencePage.jsx`：页面拆成两个编号区块——`01 两个工作室`（双栏工作室卡，含方向标签）
    + `02 项目进程`（保留 1.0→2.0→3.0 左轨流程轴，项目改为细线分隔的编辑式条目，
    每项含工作室 mono 小标、期次（可选）、状态圆点、名称、一句话简介）；空阶段保留虚线空态。
    区块头抽 `BlockHead`（序号/标题/右侧 meta），标题层级 h2→h3→h4。
  - `SciencePage.css`：整体重写为编辑式版式；所有间距/颜色沿用 `tokens.css`，
    未新增令牌；项目条目与工作室卡均 `min-width:0` + `overflow-wrap:anywhere`，
    `≤640px` 阶段号改横向、竖线收起，保证 375px 无横向滚动。
  - 验证：`pnpm build`（含 fonts:check）、`pnpm lint` 通过（仅存量 button.tsx 告警）。

- 2026-12-01 · 科学与工程页改用可核实的真实活动，撤掉「工作室」概念：
  - 背景：`01 两个工作室` 里的「生生不息 / DATASEEK」沿用了首页工作室卡的措辞，但
    「生生不息」实际是训练营的活动名、DATASEEK 在协会公开资料中查无对应实体，
    板块语义失真；项目条目亦为按活动推测的在办事项，并非协会真实项目清单。
  - 数据全量替换：`src/data/science.js` 改为 `SCIENCE_LEDE` + `SCIENCE_EVENTS`
    （4 条）+ `SCIENCE_PARTNERS`（3 组），每条均注明出处（学院官网 1104/22372、
    1104/22392，「江农研之声」研工速览，生工院公众号），只保留报道中出现过的
    时间、地点、人数与单位；查不到日期的条目（科普嘉年华）不补日期。
  - 页面结构：`01 两个工作室 / 02 项目进程` → `01 活动纪实 / 02 合作单位`。
    撤掉 1.0→2.0→3.0 流程轴（其为虚构项目的阶段划分，对真实活动无意义），
    改为时间倒序的细线列表：mono 时间 + 组织身份胶囊（主办/承办）+ 名称 +
    说明 + mono 落款行。`02 合作单位` 按主办与支持 / 联合承办 / 指导与合作三栏。
  - 文案口径：删除比喻式短句（「一句提示词，一帧好画面」「把散落各处的信息
    收拢成干净的数据」等）与咨询腔阶段说明，改为陈述事实的短句，数据均带出处。
  - `SciencePage.css`：随结构重写，删除 studio / rail / stage / status 相关规则，
    新增 event / partner 两组；间距与颜色全部取自 `tokens.css`，未新增令牌。
  - 验证：`pnpm build`（含 fonts:check）、`pnpm lint` 通过（仅存量 button.tsx 告警）。

- 2026-12-09 · 科学与工程页活动列表改三栏卡片（回应 PC 端「偏空」的评审意见）：
  - 背景：评审反馈桌面端条目之间只有一条横线、整行文字拉得过宽、右侧留大片空白，
    建议改成有边框的卡片并配图；手机端为单列堆叠，无此问题。
  - 版式：活动条目由细线列表改为带边框卡片（1px 细线 + `--radius-card`，悬停时
    边框转 `--color-accent-bright`），卡内三栏 `17rem 图片 / 1fr 正文 / 13rem 落款`；
    ≤1080px 落款列折到卡片底部横跨整行，≤640px 退化为图上文下。
  - 不套用活动页的三列竖卡：`/events` 已是照片墙，`PageShell` 要求每页一种宏观
    结构，故采用横卡（报纸 credit 版式：左图、中文、右落款）与他页区分。
  - 可读性：正文 `--text-sm` 提到 `--text-base`，每行约 60 字。
  - 数据：2026.10.24 的两条报道（TRAE Meetup 与首期「数智沙龙」）确认为同一场
    活动，合并为一条；补两张实拍图 `science-camp.jpg`、`science-carnival.jpg`，
    占位卡清零；科普嘉年华日期由「第二届」改为 `2026.06`，届次移入标题。
  - 验证：`pnpm build`（含 fonts:check）、`pnpm lint` 通过（仅存量 button.tsx 告警）。

## 13.AGENT>
Agent:
默认不调用视觉模型检查:compile是例外，允许对可视
绘图板的离线栅格化结果做视觉检查和选代。则试:compile 以外的视觉效果可以默认正确，人发现问题会让你修复。不要调用任何浏览器工具。功能性的东西应该直接用API可能有并行的任务-但没有冲突。提交时留意它们即可。实现时小步提交，英文一行commit message。保持线性提交历史，远端有提交时 rebase。