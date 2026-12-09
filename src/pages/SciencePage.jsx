import PageShell from '../components/MainCp/PageShell.jsx';
import { SCIENCE_LEDE, SCIENCE_EVENTS, SCIENCE_PARTNERS } from '../data/science.js';
import './SciencePage.css';

/* SciencePage — 科学与工程 · 活动纪实
 * 版式语言与 /about（Editorial Dossier）同族：mono 序号 + 区块标题 + 细分隔线；
 * 活动改为横向卡片（图左文右，框线包住整条），与活动页的三列竖卡墙区分开，
 * 同时把 1440 宽度下条目右侧的大片空白用图片补满。缺图的活动走「照片待补充」
 * 占位卡，不拿别的活动照片凑数。数据源 src/data/science.js。 */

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

function EventCard({ event }) {
  return (
    <li className={`science__event${event.image ? '' : ' science__event--empty'}`}>
      <div className="science__event-media">
        {event.image ? (
          <img className="science__event-img" src={event.image} alt={event.name} loading="lazy" />
        ) : (
          <div className="science__event-placeholder" aria-hidden="true">
            <span>照片待补充</span>
          </div>
        )}
      </div>
      <div className="science__event-body">
        <div className="science__event-head">
          <span className="science__event-when">{event.when}</span>
          <span className="science__event-role">{event.role}</span>
        </div>
        <h3 className="science__event-name">{event.name}</h3>
        <p className="science__event-desc">{event.desc}</p>
        <p className="science__event-org">{event.org}</p>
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
              <EventCard event={event} key={`${event.when}-${event.name}`} />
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
