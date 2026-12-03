import Section from './Section.jsx';
import { profile } from '../data.js';
import { useGitHubActivity } from '../hooks/useGitHubActivity.js';

const LANG_COLORS = ['#2563EB', '#3B82F6', '#60A5FA', '#93C5FD', '#64748B', '#94A3B8'];

const fmtDay = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function Stat({ label, value }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

/* ---------- Contribution calendar (last 12 months) ---------- */
function Heatmap({ days }) {
  const CELL = 11;
  const GAP = 3;
  const STEP = CELL + GAP;
  const LEFT = 30;
  const TOP = 20;

  const offset = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  const cells = days.map((d, i) => ({ ...d, week: Math.floor((i + offset) / 7), row: (i + offset) % 7 }));
  const weeks = cells[cells.length - 1].week + 1;
  const width = LEFT + weeks * STEP;
  const height = TOP + 7 * STEP;

  const months = [];
  let lastMonth = -1;
  let lastWeek = -10;
  cells.forEach((c) => {
    const m = new Date(`${c.date}T00:00:00Z`).getUTCMonth();
    if (m !== lastMonth && c.week - lastWeek >= 3) {
      months.push({ week: c.week, label: new Date(`${c.date}T00:00:00Z`).toLocaleString('en', { month: 'short', timeZone: 'UTC' }) });
      lastWeek = c.week;
    }
    lastMonth = m;
  });

  return (
    <div className="scroll-x">
      <svg
        className="heatmap"
        viewBox={`0 0 ${width} ${height}`}
        width={width}
        height={height}
        role="img"
        aria-label="Contribution calendar for the last 12 months"
      >
        {months.map((m) => (
          <text key={`${m.label}-${m.week}`} x={LEFT + m.week * STEP} y="11" className="axis-text">{m.label}</text>
        ))}
        {['Mon', 'Wed', 'Fri'].map((d, i) => (
          <text key={d} x="0" y={TOP + (i * 2 + 1) * STEP + CELL - 2} className="axis-text">{d}</text>
        ))}
        {cells.map((c) => (
          <rect
            key={c.date}
            x={LEFT + c.week * STEP}
            y={TOP + c.row * STEP}
            width={CELL}
            height={CELL}
            rx="2.5"
            className={`lv lv${Math.min(c.level ?? 0, 4)}`}
          >
            <title>{`${c.count} contribution${c.count === 1 ? '' : 's'} on ${fmtDay(c.date)}`}</title>
          </rect>
        ))}
      </svg>
      <div className="legend" aria-hidden="true">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <i key={l} className={`lv lv${l}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

/* ---------- Commits per day (last 90 days) ---------- */
function CommitChart({ series }) {
  const W = 900;
  const H = 240;
  const P = { l: 34, r: 6, t: 12, b: 28 };
  const max = Math.max(4, ...series.map((d) => d.count));
  const top = Math.ceil(max / 4) * 4;
  const plotW = W - P.l - P.r;
  const plotH = H - P.t - P.b;
  const bw = plotW / series.length;
  const y = (v) => P.t + plotH * (1 - v / top);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(top * f));

  return (
    <div className="scroll-x">
      <svg className="commit-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Commits per day over the last 90 days">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={P.l} x2={W - P.r} y1={y(t)} y2={y(t)} className="grid-line" />
            <text x={P.l - 8} y={y(t) + 4} textAnchor="end" className="axis-text">{t}</text>
          </g>
        ))}
        {series.map((d, i) => (
          <rect
            key={d.date}
            x={P.l + i * bw + 1}
            y={y(d.count)}
            width={Math.max(bw - 2, 1)}
            height={Math.max(plotH * (d.count / top), d.count ? 2 : 0)}
            rx="2"
            className="bar"
          >
            <title>{`${d.count} commit${d.count === 1 ? '' : 's'} on ${fmtDay(d.date)}`}</title>
          </rect>
        ))}
        {series.map((d, i) =>
          i % 15 === 0 ? (
            <text key={`x-${d.date}`} x={P.l + i * bw} y={H - 8} className="axis-text">{fmtDay(d.date)}</text>
          ) : null
        )}
      </svg>
    </div>
  );
}

/* ---------- Languages ---------- */
function Languages({ items }) {
  if (items.length === 0) return <p className="muted">No language data available yet.</p>;
  return (
    <>
      <div className="lang-bar" role="img" aria-label="Primary language share across public repositories">
        {items.map((l, i) => (
          <span key={l.name} style={{ width: `${l.percent}%`, background: LANG_COLORS[i % LANG_COLORS.length] }} title={`${l.name} ${l.percent}%`} />
        ))}
      </div>
      <ul className="lang-list">
        {items.map((l, i) => (
          <li key={l.name}>
            <i style={{ background: LANG_COLORS[i % LANG_COLORS.length] }} />
            {l.name} <span className="muted">{l.percent}%</span>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Activity() {
  const { status, data } = useGitHubActivity(profile.github);

  return (
    <Section id="activity" eyebrow="GitHub activity" title="Commits and contributions">
      {status === 'loading' && (
        <div className="skeleton" role="status" aria-live="polite">Loading live GitHub activity...</div>
      )}

      {status === 'error' && (
        <p className="notice">
          Live activity could not be loaded right now.{' '}
          <a href={`https://github.com/${profile.github}`} target="_blank" rel="noreferrer">View my GitHub profile</a> instead.
        </p>
      )}

      {status === 'ready' && (
        <>
          <div className="stats">
            {data.user && <Stat label="Public repositories" value={data.user.public_repos} />}
            {data.user && <Stat label="Followers" value={data.user.followers} />}
            {data.calendar && <Stat label="Contributions, last year" value={data.calendar.total} />}
            {data.hasEvents && <Stat label="Recent commits" value={data.summary.commits} />}
            {data.hasEvents && <Stat label="Pull requests opened" value={data.summary.pullRequests} />}
          </div>

          {data.calendar && (
            <div className="card panel">
              <h3 className="card-title">Contribution calendar</h3>
              <Heatmap days={data.calendar.days} />
            </div>
          )}

          <div className="activity-grid">
            <div className="card panel">
              <h3 className="card-title">Commits per day, last 90 days</h3>
              {data.hasEvents ? (
                <CommitChart series={data.series} />
              ) : (
                <p className="muted">No public push activity found in the last 90 days.</p>
              )}
            </div>
            <div className="card panel">
              <h3 className="card-title">Top languages</h3>
              <Languages items={data.languages} />
            </div>
          </div>

          <p className="footnote">
            Live data from the public GitHub API. Private repository activity is not included, and recent
            events cover roughly the last 90 days.
          </p>
        </>
      )}
    </Section>
  );
}
