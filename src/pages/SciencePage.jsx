import PageShell from '../components/MainCp/PageShell.jsx';
import { SCIENCE_LEDE, SCIENCE_EVENTS, SCIENCE_PARTNERS } from '../data/science.js';
import './SciencePage.css';

/* SciencePage — 科学与工程 · 活动纪实
 * 版式语言与 /about（Editorial Dossier）同族：mono 序号 + 区块标题 + 细分隔线；
 * 内容结构是本页自己的——活动按时间倒序排成细线列表，每条带时间、组织身份、
 * 名称、一句话说明和落款，不用卡片，区别于活动页的照片墙与科普页的目录索引。
 * 数据源 src/data/science.js。 */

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

function EventItem({ event }) {
  return (
    <li className="science__event">
      <div className="science__event-head">
        <span className="science__event-when">{event.when}</span>
        <span className="science__event-role">{event.role}</span>
      </div>
      <h3 className="science__event-name">{event.name}</h3>
      <p className="science__event-desc">{event.desc}</p>
      <p className="science__event-org">{event.org}</p>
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
      lede={SCIENCE_LEDE}
      accent="accent"
    >
      <div className="science">
        {/* ── 01 活动纪实 ── */}
        <section className="science__block" aria-labelledby="science-events">
          <BlockHead
            index="01"
            title="活动纪实"
            meta={`${SCIENCE_EVENTS.length} Records`}
            id="science-events"
          />
          <ol className="science__events">
            {SCIENCE_EVENTS.map(event => (
              <EventItem event={event} key={`${event.when}-${event.name}`} />
            ))}
          </ol>
        </section>

        {/* ── 02 合作单位 ── */}
        <section className="science__block" aria-labelledby="science-partners">
          <BlockHead index="02" title="合作单位" meta="Partners" id="science-partners" />
          <ul className="science__partners">
            {SCIENCE_PARTNERS.map(group => (
              <li className="science__partner" key={group.label}>
                <h3 className="science__partner-label">{group.label}</h3>
                <ul className="science__partner-list">
                  {group.items.map(item => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}

export default SciencePage;
