/* about 板块内容数据 —— 协会概况页的唯一数据源。
 *
 * intro 与首页 About 模块（src/components/MainCp/About.jsx）共用同一份文案，
 * 改协会简介时两处需同步，避免首页与概况页说法不一致。
 *
 * 章程 PDF 位于 src/assets/docs/charter.pdf，通过 ?url 导入，
 * 构建时由 Vite 产出带 hash 的静态资源路径。 */

export const ABOUT_INTRO = {
  lede:
    '生物启扉协会是江西农业大学面向全校学生的学术科创类、多学科交叉类学生社团。' +
    '协会秉持“启迪生命、扉向未来”的理念，围绕学术交流、科技创新、实验实践、' +
    '自然观察和公益科普等方向开展活动，致力于搭建开放、协作、富有创新活力的跨学科交流平台。',
  paragraphs: [
    '我们致力于降低学习与实践的入门门槛，和同学一起从兴趣启蒙走向系统学习，从课堂知识走向真实探索，在协作与实践中培养严谨、开放、求实、互助的科学精神。',
    '协会汇聚不同学科背景与专业技能，鼓励知识共享、跨界协作与创新实践，持续建设一个开放包容、富有活力、兼具专业性与温度的青年学术科创共同体。',
  ],
  tags: ['学术交流', '科创实践', '自然探索', '公益科普'],
};

/* 按时间正序排列；year 用「YYYY.MM」口径，与活动页档期写法一致。 */
export const ABOUT_MILESTONES = [
  {
    year: '2025.09',
    event: '协会成立，第一次全体（扩大）会议召开，章程正式发布。',
    image: 'psc',
    caption: '第一次全体（扩大）会议合影',
  },
  {
    year: '2025.10',
    event: '第六届科技文化节期间，举办第一届「黑客松」AI 创作大赛。',
    image: 'hackathon',
    caption: '第一届「黑客松」AI 创作大赛现场',
  },
  {
    year: '2026.06',
    event:
      '与绿源协会、化学+科普协会联合承办第二届「土壤·湿地·生命」科普作品展播暨趣味科普嘉年华，保育院教师共同参与。',
    image: 'kids',
    caption: '趣味科普嘉年华合影',
  },
  {
    year: '2026.10',
    event:
      '与工学院 AI 人工智能科普社联合承办「生生不息」AI 科普创作训练营，覆盖 14 个学院、900 余名同学参训。',
    image: 'aiCamp',
    caption: 'AI 科普创作训练营现场',
  },
];

import charterPdf from '../assets/docs/charter.pdf?url';
import pscImg from '../assets/psc.jpg?url';
import hackathonImg from '../assets/hackathon.jpg?url';
import kidsImg from '../assets/wall-science-kids.webp?url';
import aiCampImg from '../assets/wall-hackathon-code.webp?url';

/* 大事记封面图：仓库内已有素材，按 event 的 image 键取用。 */
export const MILESTONE_IMAGES = {
  psc: pscImg,
  hackathon: hackathonImg,
  kids: kidsImg,
  aiCamp: aiCampImg,
};

export const ABOUT_CHARTER = {
  label: '生物启扉协会章程',
  note: '协会章程全文（PDF）',
  href: charterPdf,
};
