import PageShell from '../components/MainCp/PageShell.jsx';
import { SCIENCE_STUDIOS, SCIENCE_STAGES } from '../data/science.js';
import './SciencePage.css';

/* SciencePage — 科学与工程 · Project Pipeline
 * 版式语言与 /about（Editorial Dossier）同构：mono 序号 + 区块标题 + 细分隔线，
 * 内容却保持本页独有的「项目流程轴」——左轨阶段号贯穿 1.0 → 2.0 → 3.0，
 * 右轨按阶段列出项目条目（细线分隔的编辑式列表，不用卡片，区别于活动页卡片墙）。
 * 数据源 src/data/science.js；区块小标题走 body 字体，不进行楷子集以免缺字回退。 */

function BlockHead({ index, title, meta, id }) {
  return (
    <header className="science__block-head">
      <span className="science__block-index" aria-hidden="true">
        {index}
      </span>
      <h2 className="science__block-title" id={id}>
        {title}
      </h2>
      {meta ? <span className="science__block-meta">{meta}</span> : null}
    </header>
  );
}

function StudioCard({ studio }) {
  return (
    <li className="science__studio" data-accent={studio.accent}>
      <span className="science__studio-cat">{studio.category}</span>
      <h3 className="science__studio-name">{studio.name}</h3>
      <p className="science__studio-desc">{studio.desc}</p>
      <ul className="science__studio-tags">
        {studio.tags.map(tag => (
          <li key={tag}>{tag}</li>
        ))}
      </ul>
    </li>
  );
}

function ProjectItem({ project }) {
  return (
    <li className="science__project" data-accent={project.accent}>
      <div className="science__project-head">
        <span className="science__project-studio">{project.studio}</span>
        {project.meta ? <span className="science__project-meta">{project.meta}</span> : null}
        <span className={`science__status science__status--${project.status}`}>
          <span className="science__dot" aria-hidden="true" />
          {project.status}
        </span>
      </div>
      <h4 className="science__project-name">{project.name}</h4>
      <p className="science__project-desc">{project.desc}</p>
    </li>
  );
}

function Stage({ stage, isLast }) {
  return (
    <li className={`science__stage${isLast ? ' science__stage--last' : ''}`}>
      {/* 左轨：mono 阶段号 + 竖线贯穿 */}
      <div className="science__rail" aria-hidden="true">
        <span className="science__step">{stage.step}</span>
        <span className="science__line" />
      </div>
      <div className="science__stage-body">
        <div className="science__stage-head">
          <h3 className="science__stage-label">{stage.label}</h3>
          {stage.projects.length > 0 ? (
            <span className="science__stage-count">{stage.projects.length} 个项目</span>
          ) : null}
        </div>
        {stage.note ? <p className="science__stage-note">{stage.note}</p> : null}
        {stage.projects.length > 0 ? (
          <ul className="science__projects">
            {stage.projects.map(project => (
              <ProjectItem project={project} key={project.name} />
            ))}
          </ul>
        ) : (
          <p className="science__empty">本阶段暂无公开项目，欢迎带着想法来发起。</p>
        )}
      </div>
    </li>
  );
}

function SciencePage() {
  return (
    <PageShell
      no="06"
      id="science"
      title="科学与工程"
      en="Science"
      lede="生生不息与 DATASEEK 两个工作室的共同推送：从一个点子的立项孵化，到开发进行时，再到成果发布——这里是项目生长的完整轨迹。"
      accent="accent"
    >
      <div className="science">
        {/* ── 01 两个工作室 ── */}
        <section className="science__block" aria-labelledby="science-studios">
          <BlockHead index="01" title="两个工作室" meta="2 Studios" id="science-studios" />
          <ul className="science__studios">
            {SCIENCE_STUDIOS.map(studio => (
              <StudioCard studio={studio} key={studio.name} />
            ))}
          </ul>
        </section>

        {/* ── 02 项目进程 ── */}
        <section className="science__block" aria-labelledby="science-flow">
          <BlockHead index="02" title="项目进程" meta="Idea → Live" id="science-flow" />
          <ol className="science__stages">
            {SCIENCE_STAGES.map((stage, i) => (
              <Stage stage={stage} isLast={i === SCIENCE_STAGES.length - 1} key={stage.step} />
            ))}
          </ol>
        </section>
      </div>
    </PageShell>
  );
}

export default SciencePage;
