/* science 板块内容数据 —— 科学与工程页（/science）的唯一数据源。
 *
 * 与 src/data/about.js 同构：页面结构写在 SciencePage.jsx 里，文案与项目条目全在
 * 本文件。工作室提供新项目时只改数组，组件与样式不用动。
 *
 * 数据口径：项目条目对应协会已发生的真实活动或在办事项（2025.10 第一届「黑客松」
 * AI 创作大赛、校园自然观察日、官网「标本库」快讯栏目），不写未核实的日期、
 * 数量与成果；工作室名 / category / desc / tags 与首页 MainCp/Studios.jsx 保持一致。
 *
 * accent 仅两档：生生不息 = eco（叶绿），DATASEEK = accent（品牌紫）。
 */

export const SCIENCE_STUDIOS = [
  {
    name: '生生不息',
    category: 'AIGC Studio',
    accent: 'eco',
    desc: '一句提示词，一帧好画面。我们用 AI 生成视频与图片，把天马行空的想象，做成看得见、摸得着的作品。',
    tags: ['AI 视频生成', 'AI 图片生成', '提示词创作']
  },
  {
    name: 'DATASEEK',
    category: 'Big Data Studio',
    accent: 'accent',
    desc: '从网页到数据集：写爬虫、挖数据、做整理，把散落各处的信息收拢成干净的数据，再从中读出故事。',
    tags: ['数据挖掘', '数据提取', '爬虫', '数据整理']
  }
];

/* 三段式推送流：1.0 立项孵化 → 2.0 开发进行时 → 3.0 成果发布。
 * status 仅三档（孵化中 / 进行中 / 已发布），与 SciencePage.css 的状态色一一对应。 */
export const SCIENCE_STAGES = [
  {
    step: '1.0',
    label: '立项孵化',
    note: '先想清楚要解决什么，再用最小成本跑通一次验证。',
    projects: [
      {
        studio: '生生不息',
        accent: 'eco',
        name: '节气视觉模板库',
        status: '孵化中',
        desc: '把二十四节气的意象、配色与提示词沉淀成模板，让协会每一张海报、每一条推文都有一致的视觉底子。'
      },
      {
        studio: 'DATASEEK',
        accent: 'accent',
        name: '校园物种观察档案',
        status: '孵化中',
        desc: '从「校园自然观察日」的记录出发，整理校园常见动植物名录与照片，做成一份可检索的物种档案。'
      }
    ]
  },
  {
    step: '2.0',
    label: '开发进行时',
    note: '素材、脚本、提示词反复打磨，把雏形做到能拿出来看。',
    projects: [
      {
        studio: '生生不息',
        accent: 'eco',
        name: '第一届「黑客松」影像回顾',
        status: '进行中',
        desc: '整理 2025 年 10 月 TRAE on Campus 创作现场的照片与素材，剪成一支赛事回顾短片。'
      },
      {
        studio: 'DATASEEK',
        accent: 'accent',
        name: '协会图文数据整理',
        status: '进行中',
        desc: '把公众号与活动档案里的图文整理成结构化数据，支撑官网「标本库」与快讯栏目的持续更新。'
      }
    ]
  },
  {
    step: '3.0',
    label: '成果发布',
    note: '作品上线、归档、对外展映，再回到下一个想法。',
    projects: [
      {
        studio: '生生不息',
        accent: 'eco',
        name: '「黑客松」AI 创作作品集',
        status: '已发布',
        meta: '2025.10',
        desc: '入围作品与现场影像已归档成册，用于招新宣讲与校园展映。'
      }
    ]
  }
];
