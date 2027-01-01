import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';

import { Oaks, READINGS_URL } from './Oaks';
import { latestByPot, oakName, parseReadings, stamp, ago } from './readings';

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

  test('an oak is its name and pot number; with no name, the pot', () => {
    expect(oakName({ pot: 'pot-7', label: 'Dolly' })).toBe('Dolly (7)');
    expect(oakName({ pot: 'pot-12', label: 'Oby Wan Kenobi' })).toBe(
      'Oby Wan Kenobi (12)',
    );
    expect(oakName({ pot: 'pot-2', label: '' })).toBe('pot-2');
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

  const THREE = [
    'pot-9,,,,fault',
    `${iso(30)},pot-1,Dolly,15402,42.3,ok`,
    `${iso(30)},pot-2,,12000,61.0,ok`,
    `${iso(30)},pot-3,,,,fault`,
    `${iso(10)},pot-1,Dolly,15383,38.5,ok`,
    `${iso(10)},pot-2,,12100,60.2,ok`,
    `${iso(10)},pot-3,,,,fault`,
    '',
  ].join('\n');
  const show = async (csv) => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok: true, text: () => Promise.resolve(csv) }),
    );
    const { container } = render(<Oaks />);
    await waitFor(() =>
      expect(screen.getByText('every oak')).toBeInTheDocument(),
    );
    return container;
  };
  const chartLines = (c) =>
    Array.from(c.querySelectorAll('.oaks__chart polyline'));
  const box = (name) => screen.getByRole('checkbox', { name });

  test('starts with every pot checked, all on one chart', async () => {
    const c = await show(THREE);
    expect(global.fetch).toHaveBeenCalledWith(READINGS_URL, {
      cache: 'no-store',
    });
    expect(
      screen.getByRole('heading', { level: 1, name: 'the oaks' }),
    ).toBeInTheDocument();
    ['Dolly (1)', 'pot-2', 'pot-3'].forEach((p) =>
      expect(box(p)).toBeChecked(),
    );
    // pot-3 has no readings, so it gets no line.
    const strokes = chartLines(c).map((l) => l.style.stroke);
    expect(strokes).toHaveLength(2);
    expect(new Set(strokes).size).toBe(2);
    expect(screen.getByText('no board connected')).toBeInTheDocument();
  });

  test('unchecking a pot takes only its line away', async () => {
    const c = await show(THREE);
    const second = chartLines(c)[1].style.stroke;
    fireEvent.click(box('Dolly (1)'));
    expect(box('Dolly (1)')).not.toBeChecked();
    expect(chartLines(c).map((l) => l.style.stroke)).toEqual([second]);
    fireEvent.click(box('Dolly (1)'));
    expect(chartLines(c)).toHaveLength(2);
  });

  test('one pot checked: its name and number are shown large', async () => {
    const c = await show(THREE);
    expect(c.querySelector('.oaks__big')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'clear' }));
    expect(
      screen.getByText('check an oak below to chart it'),
    ).toBeInTheDocument();
    fireEvent.click(box('Dolly (1)'));
    expect(
      screen.getByRole('heading', { level: 2, name: 'Dolly (1)' }),
    ).toBeInTheDocument();
    expect(c.querySelector('.oaks__big')).toHaveTextContent('38.5%');
    fireEvent.click(screen.getByRole('button', { name: 'check all' }));
    expect(chartLines(c)).toHaveLength(2);
  });

  test('"only" charts one oak alone, and "all" brings the rest back', async () => {
    const c = await show(THREE);
    const button = (name) => screen.getByRole('button', { name });
    fireEvent.click(button('only Dolly (1)'));
    expect(box('Dolly (1)')).toBeChecked();
    expect(box('pot-2')).not.toBeChecked();
    expect(chartLines(c)).toHaveLength(1);
    expect(c.querySelector('.oaks__big')).toHaveTextContent('38.5%');
    // Straight to another one, without going back first.
    fireEvent.click(button('only pot-2'));
    expect(box('Dolly (1)')).not.toBeChecked();
    expect(box('pot-2')).toBeChecked();
    fireEvent.click(button('all the oaks'));
    ['Dolly (1)', 'pot-2', 'pot-3'].forEach((p) =>
      expect(box(p)).toBeChecked(),
    );
  });

  test('a checked pot with no readings says so', async () => {
    await show(CSV);
    fireEvent.click(screen.getByRole('button', { name: 'clear' }));
    fireEvent.click(box('pot-2'));
    expect(
      screen.getByText('not enough readings in this range yet'),
    ).toBeInTheDocument();
  });

  test('no time-lapse yet: no tabs, just the readings', async () => {
    await show(THREE);
    expect(screen.queryByRole('tab')).toBeNull();
  });

  test('two tabs: the readings first, the "live stream" on a click', async () => {
    jest
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    const times = ['26.1231.1905', '26.1231.1935'];
    global.fetch = jest.fn((url) =>
      Promise.resolve({
        ok: true,
        text: () => Promise.resolve(THREE),
        json: () =>
          url === READINGS_URL
            ? Promise.reject(new Error('not JSON'))
            : Promise.resolve({ fps: 12, hold: 2, times }),
      }),
    );
    const { container } = render(<Oaks />);
    const tab = (name) => screen.findByRole('tab', { name });
    const readings = await tab('Soil Moisture Readings');
    const stream = await tab('"Live Stream"');
    expect(readings).toHaveAttribute('aria-selected', 'true');
    expect(await screen.findByText('every oak')).toBeInTheDocument();
    expect(container.querySelector('video')).toBeNull();

    fireEvent.click(box('pot-2'));
    fireEvent.click(stream);
    expect(stream).toHaveAttribute('aria-selected', 'true');
    expect(container.querySelector('video')).toBeInTheDocument();
    expect(screen.queryByText('every oak')).toBeNull();

    // Back by the arrow key, and the boxes are as they were left.
    fireEvent.keyDown(stream, { key: 'ArrowLeft' });
    expect(readings).toHaveFocus();
    expect(box('pot-2')).not.toBeChecked();
    expect(box('Dolly (1)')).toBeChecked();
    jest.restoreAllMocks();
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
