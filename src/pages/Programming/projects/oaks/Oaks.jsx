import React, { useCallback, useEffect, useRef, useState } from 'react';

import { ago, latestByPot, parseReadings, sensorWord, stamp } from './readings';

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
const W = 600;
const H = 180;
const yOf = (v) => 170 - (v / 100) * 160;

// sitelen pona: lipu, kasi (the same codepoints as /learn's word list).
const LIPU_KASI = '\u{F192A} \u{F1917}';

const Chart = ({ points, hours, now }) => {
  const wrap = useRef(null);
  const [hover, setHover] = useState(null);
  const since = now - hours * 3600e3;
  const xOf = (t) => ((t - since) / (hours * 3600e3)) * W;

  const show = useCallback(
    (clientX) => {
      if (!wrap.current || points.length === 0) return;
      const r = wrap.current.getBoundingClientRect();
      const fx = ((clientX - r.left) / r.width) * W;
      let best = points[0];
      points.forEach((p) => {
        if (Math.abs(xOf(p.t) - fx) < Math.abs(xOf(best.t) - fx)) best = p;
      });
      setHover({
        p: best,
        px: (xOf(best.t) / W) * r.width,
        width: r.width,
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- xOf is rebuilt from these three every render
    [points, hours, now],
  );

  if (points.length < 2) {
    return <p className="oaks__empty">not enough readings in this range yet</p>;
  }

  const line = points
    .map((r) => `${xOf(r.t).toFixed(1)},${yOf(r.pct).toFixed(1)}`)
    .join(' ');
  const tipLeft = hover
    ? Math.min(Math.max(hover.px, 70), hover.width - 70)
    : 0;

  return (
    <div
      className="oaks__chart"
      ref={wrap}
      onPointerMove={(e) => show(e.clientX)}
      onPointerDown={(e) => show(e.clientX)}
      onPointerLeave={() => setHover(null)}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={`moisture over the last ${hours} hours`}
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
        <polyline
          points={line}
          className="oaks__line"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {hover && (
        <>
          <div className="oaks__guide" style={{ left: hover.px }} />
          <div
            className="oaks__dot"
            style={{ left: hover.px, top: yOf(hover.p.pct) }}
          />
          <div className="oaks__tip" style={{ left: tipLeft }}>
            <b>{hover.p.pct.toFixed(1)}%</b> · {stamp(hover.p.t)}
          </div>
        </>
      )}
    </div>
  );
};

export const Oaks = () => {
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(false);
  const [pot, setPot] = useState('pot-1');
  const [hours, setHours] = useState(24);
  // The time of the last load: the chart's right edge. Kept in state, not
  // read while drawing, so a redraw never moves the chart by itself.
  const [now, setNow] = useState(0);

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
  const cur = latest.find((r) => r.pot === pot);
  const since = now - hours * 3600e3;
  const points = rows
    ? rows.filter((r) => r.pot === pot && r.pct !== null && r.t >= since)
    : [];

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
        Coast live oak seedlings I grew from acorns, and the soil moisture in
        each pot, read every 10 minutes by a Raspberry Pi beside them. Built
        with Claude.
      </p>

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
            <h2>
              {pot}
              {cur && cur.label ? ` · ${cur.label}` : ''}
            </h2>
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
            <div className="oaks__big">
              {cur && cur.pct !== null ? cur.pct.toFixed(1) : '—'}
              <small>%</small>
            </div>
            <div className="oaks__hint">{cur ? ago(cur.t, now) : ''}</div>
          </div>
          <Chart points={points} hours={hours} now={now} />
          <p className="oaks__hint">
            0% is as dry as open air; 100% is as wet as a cup of water.
          </p>

          <h2>every pot</h2>
          <table className="oaks__table">
            <thead>
              <tr>
                <th>pot</th>
                <th>soil mix</th>
                <th>sensor</th>
                <th className="oaks__num">moisture</th>
              </tr>
            </thead>
            <tbody>
              {latest.map((r) => (
                <tr
                  key={r.pot}
                  className={[
                    r.status === 'ok' ? '' : 'oaks__dim',
                    r.pot === pot ? 'oaks__sel' : '',
                  ].join(' ')}
                  onClick={() => setPot(r.pot)}
                >
                  <td>
                    <button
                      type="button"
                      className="oaks__potbtn"
                      onClick={() => setPot(r.pot)}
                    >
                      {r.pot}
                    </button>
                  </td>
                  <td>{r.label || '—'}</td>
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
          <p className="oaks__hint">Choose a pot to chart it.</p>
        </>
      )}
    </div>
  );
};
