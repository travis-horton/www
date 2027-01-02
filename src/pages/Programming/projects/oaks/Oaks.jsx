import React, { useEffect, useState } from 'react';

import {
  ago,
  latestByPot,
  oakName,
  parseReadings,
  sensorWord,
  stamp,
} from './readings';
import { Tabs } from './Tabs';
import { Timelapse, useTimelapse } from './Timelapse';

import './styles.css';

// The watering rig's Raspberry Pi sends its readings log here
// every 10 minutes; nginx serves it at this address. The site never reaches
// the Pi: the Pi only sends.
export const READINGS_URL = '/oaks/readings.csv';

const RANGES = [
  { hours: 24, label: '24 h' },
  { hours: 72, label: '3 days' },
  { hours: 216, label: '9 days' },
];
const TABS = [
  { id: 'readings', label: 'Soil Moisture Readings' },
  // In quotes because it is really a time-lapse.
  { id: 'stream', label: '"Live Stream"' },
];
const W = 600;
const H = 260;
const yOf = (v) => H - 10 - (v / 100) * (H - 20);

// One colour per pot, by its place in the table, so a pot keeps its colour
// whichever others are showing. The first is the site's accent.
const COLORS = [
  'hsl(302, 79%, 37%)',
  'hsl(210, 80%, 42%)',
  'hsl(28, 95%, 45%)',
  'hsl(140, 55%, 32%)',
  'hsl(2, 75%, 48%)',
  'hsl(185, 85%, 35%)',
  'hsl(25, 45%, 35%)',
  'hsl(48, 95%, 38%)',
  'hsl(0, 0%, 35%)',
];

// sitelen pona: lipu, kasi (the same codepoints as /learn's word list).
const LIPU_KASI = '\u{F192A} \u{F1917}';

// lines: [{ pot, name, color, points }], one per checked pot.
const Chart = ({ lines, hours, now }) => {
  const [hover, setHover] = useState(null);
  const since = now - hours * 3600e3;
  const xOf = (t) => ((t - since) / (hours * 3600e3)) * W;
  const drawn = lines.filter((l) => l.points.length > 1);

  if (drawn.length === 0) {
    return (
      <p className="oaks__empty">
        {lines.length === 0
          ? 'check an oak below to chart it'
          : 'not enough readings in this range yet'}
      </p>
    );
  }

  // Each line's reading nearest in time to the pointer, then whichever of
  // those is nearest in height.
  const show = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const fx = ((e.clientX - r.left) / r.width) * W;
    const fy = e.clientY - r.top;
    const near = drawn.map((l) => ({
      name: l.name,
      color: l.color,
      p: l.points.reduce((a, b) =>
        Math.abs(xOf(b.t) - fx) < Math.abs(xOf(a.t) - fx) ? b : a,
      ),
    }));
    const best = near.reduce((a, b) =>
      Math.abs(yOf(b.p.pct) - fy) < Math.abs(yOf(a.p.pct) - fy) ? b : a,
    );
    setHover({ ...best, px: (xOf(best.p.t) / W) * r.width, width: r.width });
  };
  const tipLeft = hover
    ? Math.min(Math.max(hover.px, 100), hover.width - 100)
    : 0;

  return (
    <div
      className="oaks__chart"
      onPointerMove={show}
      onPointerDown={show}
      onPointerLeave={() => setHover(null)}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`moisture over the last ${hours} hours: ${drawn.map((l) => l.name).join(', ')}`}
      >
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line
              x1="0"
              x2={W}
              y1={yOf(v)}
              y2={yOf(v)}
              className="oaks__grid"
              vectorEffect="non-scaling-stroke"
            />
            <text x="-4" y={yOf(v) + 4} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {drawn.map((l) => (
          <polyline
            key={l.pot}
            points={l.points
              .map((r) => `${xOf(r.t).toFixed(1)},${yOf(r.pct).toFixed(1)}`)
              .join(' ')}
            className="oaks__line"
            style={{ stroke: l.color }}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {hover && (
        <>
          <div className="oaks__guide" style={{ left: hover.px }} />
          <div
            className="oaks__dot"
            style={{
              left: hover.px,
              top: yOf(hover.p.pct),
              background: hover.color,
              boxShadow: `0 0 0 1px ${hover.color}`,
            }}
          />
          <div className="oaks__tip" style={{ left: tipLeft }}>
            <b style={{ color: hover.color }}>
              {hover.name} {hover.p.pct.toFixed(1)}%
            </b>{' '}
            · {stamp(hover.p.t)}
          </div>
        </>
      )}
    </div>
  );
};

export const Oaks = () => {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(false);
  // The checked pots; null until a box is touched, meaning all of them.
  const [picked, setPicked] = useState(null);
  const [hours, setHours] = useState(24);
  // The time of the last load: the chart's right edge. Kept in state, not
  // read while drawing, so a redraw never moves the chart by itself.
  const [now, setNow] = useState(0);
  const [tab, setTab] = useState('readings');
  const pictures = useTimelapse();

  useEffect(() => {
    let live = true;
    const load = () =>
      fetch(READINGS_URL, { cache: 'no-store' })
        .then((r) => {
          if (!r.ok) throw new Error(String(r.status));
          return r.text();
        })
        .then((text) => {
          if (!live) return;
          setRows(parseReadings(text));
          setNow(Date.now());
          setError(false);
        })
        .catch(() => {
          if (live) setError(true);
        });
    load();
    const id = setInterval(load, 60000);
    return () => {
      live = false;
      clearInterval(id);
    };
  }, []);

  const latest = rows ? latestByPot(rows) : [];
  const all = latest.map((r) => r.pot);
  const checked = picked ? all.filter((p) => picked.includes(p)) : all;
  const colorOf = (p) => COLORS[all.indexOf(p) % COLORS.length];
  const toggle = (p) =>
    setPicked(
      checked.includes(p) ? checked.filter((q) => q !== p) : [...checked, p],
    );
  // With one pot checked, the page shows its name and its number up large.
  const cur =
    checked.length === 1 ? latest.find((r) => r.pot === checked[0]) : null;
  const since = now - hours * 3600e3;
  const lines = checked.map((p) => ({
    pot: p,
    name: oakName(latest.find((r) => r.pot === p)),
    color: colorOf(p),
    points: rows.filter((r) => r.pot === p && r.pct !== null && r.t >= since),
  }));
  const newest = latest.reduce((a, r) => (!a || r.t > a.t ? r : a), null);
  let heading = `${checked.length} oaks`;
  if (checked.length === all.length) heading = 'all the oaks';
  if (cur) heading = oakName(cur);

  const readings = (
    <>
      {error && (
        <p className="oaks__error">
          The readings aren&apos;t available right now. They come from the Pi
          every 10 minutes; check back soon.
        </p>
      )}
      {!rows && !error && <p className="oaks__empty">loading…</p>}

      {rows && (
        <>
          <div className="oaks__row">
            <h2>{heading}</h2>
            <div className="oaks__seg">
              {RANGES.map((r) => (
                <button
                  type="button"
                  key={r.hours}
                  className={hours === r.hours ? 'oaks__seg--on' : ''}
                  aria-pressed={hours === r.hours}
                  onClick={() => setHours(r.hours)}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
          <div className="oaks__row">
            {cur && (
              <div className="oaks__big">
                {cur.pct !== null ? cur.pct.toFixed(1) : '—'}
                <small>%</small>
              </div>
            )}
            <div className="oaks__hint">
              {newest ? `last read ${ago((cur || newest).t, now)}` : ''}
            </div>
          </div>
          <Chart lines={lines} hours={hours} now={now} />
          <p className="oaks__hint">
            0% is as dry as open air; 100% is as wet as a cup of water.
          </p>

          <div className="oaks__row">
            <h2>every oak</h2>
            <div className="oaks__seg">
              <button type="button" onClick={() => setPicked(all)}>
                check all
              </button>
              <button type="button" onClick={() => setPicked([])}>
                clear
              </button>
            </div>
          </div>
          <table className="oaks__table">
            <thead>
              <tr>
                <th>oak (pot)</th>
                <th>sensor</th>
                <th className="oaks__num">moisture</th>
              </tr>
            </thead>
            <tbody>
              {latest.map((r) => (
                <tr
                  key={r.pot}
                  className={r.status === 'ok' ? '' : 'oaks__dim'}
                >
                  <td>
                    <div className="oaks__name">
                      <label className="oaks__pick">
                        <input
                          type="checkbox"
                          checked={checked.includes(r.pot)}
                          onChange={() => toggle(r.pot)}
                          style={{ accentColor: colorOf(r.pot) }}
                        />
                        <span
                          className="oaks__swatch"
                          style={{ background: colorOf(r.pot) }}
                        />
                        {oakName(r)}
                      </label>
                      {/* One click to this oak alone, and one back to them all. */}
                      <button
                        type="button"
                        className="oaks__only"
                        aria-label={
                          cur === r ? 'all the oaks' : `only ${oakName(r)}`
                        }
                        onClick={() => setPicked(cur === r ? all : [r.pot])}
                      >
                        {cur === r ? 'all' : 'only'}
                      </button>
                    </div>
                  </td>
                  <td>
                    <span
                      className={`oaks__light ${r.status === 'ok' ? 'oaks__light--ok' : 'oaks__light--bad'}`}
                    />
                    {sensorWord(r.status)}
                  </td>
                  <td className="oaks__num">
                    {r.pct === null ? '—' : `${r.pct.toFixed(1)}%`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="oaks__hint">Check the oaks you want on the chart.</p>
        </>
      )}
    </>
  );

  return (
    <div className="oaks">
      <h1 className="oaks__title">the oaks</h1>
      <p className="oaks__aka">
        (<span className="oaks__ark">lipu kasi</span>{' '}
        <span className="oaks__sp" lang="tok" aria-hidden="true">
          {LIPU_KASI}
        </span>
        )
      </p>
      <p className="oaks__sub">
        Coast live oak seedlings I grew from acorns, watched over by a Raspberry
        Pi that reads the soil moisture in each pot and takes their picture.
        Built with Claude.
      </p>

      {/* No tabs until there is a time-lapse: the page is just the readings. */}
      {pictures ? (
        <>
          <Tabs
            tabs={TABS}
            current={tab}
            onChange={setTab}
            label="what to see of the oaks"
          />
          <div
            role="tabpanel"
            id={`panel-${tab}`}
            aria-labelledby={`tab-${tab}`}
          >
            {tab === 'stream' ? <Timelapse list={pictures} /> : readings}
          </div>
        </>
      ) : (
        readings
      )}
    </div>
  );
};
