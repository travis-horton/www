import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';

import { Oaks, READINGS_URL } from './Oaks';
import { latestByPot, parseReadings, stamp, ago } from './readings';

// A tail of the rig's readings.csv: the first line is cut part-way through,
// as the served tail usually is, and a label holds a quoted comma.
const now = new Date();
const iso = (minsAgo) => {
  const d = new Date(now.getTime() - minsAgo * 60000);
  const off = -d.getTimezoneOffset();
  const sign = off >= 0 ? '+' : '-';
  const p = (n) => String(Math.floor(Math.abs(n))).padStart(2, '0');
  return (
    `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` +
    `T${p(d.getHours())}:${p(d.getMinutes())}:00${sign}${p(off / 60)}:${p(off % 60)}`
  );
};
const CSV = [
  'pot-9,,,,fault',
  `${iso(30)},pot-1,"peat, perlite",15402,42.3,ok`,
  `${iso(30)},pot-2,,,,fault`,
  `${iso(20)},pot-1,"peat, perlite",15394,40.1,ok`,
  `${iso(20)},pot-2,,,,fault`,
  `${iso(10)},pot-1,"peat, perlite",15383,38.5,ok`,
  `${iso(10)},pot-2,,31000,,out-of-range`,
  '',
].join('\n');

describe('readings.csv', () => {
  test('drops the cut-off first line and reads quoted labels', () => {
    const rows = parseReadings(CSV);
    expect(rows).toHaveLength(6);
    expect(rows[0]).toMatchObject({
      pot: 'pot-1',
      label: 'peat, perlite',
      pct: 42.3,
      status: 'ok',
    });
    expect(rows[1].pct).toBeNull();
  });

  test('the newest row per pot, pots in natural order', () => {
    const latest = latestByPot(parseReadings(CSV));
    expect(latest.map((r) => [r.pot, r.pct, r.status])).toEqual([
      ['pot-1', 38.5, 'ok'],
      ['pot-2', null, 'out-of-range'],
    ]);
  });

  test('times are written YY.MMDD.HHMM', () => {
    expect(stamp(new Date(2026, 11, 16, 17, 41))).toBe('26.1216.1741');
    expect(
      ago(
        new Date(2026, 11, 16, 9, 5),
        new Date(2026, 11, 16, 17, 41).getTime(),
      ),
    ).toBe('26.1216.0905');
  });
});

describe('the page', () => {
  afterEach(() => {
    delete global.fetch;
  });

  test('shows pot-1, the table and a chart from the served log', async () => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, text: () => Promise.resolve(CSV) }),
    );
    const { container } = render(<Oaks />);
    expect(global.fetch).toHaveBeenCalledWith(READINGS_URL, {
      cache: 'no-store',
    });
    await waitFor(() =>
      expect(screen.getByText('every pot')).toBeInTheDocument(),
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'the oaks' }),
    ).toBeInTheDocument();
    expect(container.querySelector('.oaks__big')).toHaveTextContent('38.5%');
    expect(screen.getByText('no sensor plugged in')).toBeInTheDocument();
    expect(container.querySelector('.oaks__chart polyline')).not.toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'pot-2' }));
    expect(
      screen.getByRole('heading', { level: 2, name: 'pot-2' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('not enough readings in this range yet'),
    ).toBeInTheDocument();
  });

  test('says so when the readings cannot be loaded', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 404 }));
    render(<Oaks />);
    await waitFor(() =>
      expect(
        screen.getByText(/readings aren.t available right now/),
      ).toBeInTheDocument(),
    );
  });
});
