// The oaks' soil-moisture log, as the watering rig writes it: readings.csv,
// one row per pot every 10 minutes, columns
//   time, pot, label, raw, moisture_pct, status
// The site serves only the file's last ~512 KB (about nine days), so the first
// line is usually cut part-way through and is dropped here.

const parseLine = (line) => {
  const fields = [];
  let cur = '';
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      fields.push(cur);
      cur = '';
    } else cur += ch;
  }
  fields.push(cur);
  return fields;
};

export const parseReadings = (text) =>
  text
    .split('\n')
    .slice(1)
    .filter((l) => l && !l.startsWith('time,'))
    .map((l) => {
      const [time, pot, label, raw, pct, status] = parseLine(l);
      return {
        t: new Date(time),
        pot,
        label,
        raw,
        pct: pct === '' || pct === undefined ? null : Number(pct),
        status,
      };
    })
    .filter((r) => !Number.isNaN(r.t.getTime()) && r.pot);

// The newest row for each pot, pots in natural order (pot-2 before pot-10).
export const latestByPot = (rows) => {
  const latest = {};
  rows.forEach((r) => {
    latest[r.pot] = r;
  });
  return Object.keys(latest)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((p) => latest[p]);
};

// An oak goes by its name with its pot's number, "Dolly (7)". One with no name
// in the rig's settings keeps the rig's own word, "pot-7".
export const oakName = ({ pot, label }) =>
  label ? `${label} (${pot.replace(/^pot-/, '')})` : pot;

// Travis's date style, as in the footer: YY.MMDD.HHMM.
const p2 = (n) => String(n).padStart(2, '0');
export const stamp = (d) =>
  `${p2(d.getFullYear() % 100)}.${p2(d.getMonth() + 1)}${p2(d.getDate())}.${p2(
    d.getHours(),
  )}${p2(d.getMinutes())}`;

export const sensorWord = (status) => {
  if (status === 'ok') return 'ok';
  if (status === 'fault') return 'no board connected';
  return 'no sensor plugged in';
};

export const ago = (d, now = Date.now()) => {
  const mins = Math.round((now - d) / 60000);
  const hm = `${p2(d.getHours())}:${p2(d.getMinutes())}`;
  if (mins < 1) return `just now (${hm})`;
  if (mins < 120) return `${mins} min ago (${hm})`;
  return stamp(d);
};
