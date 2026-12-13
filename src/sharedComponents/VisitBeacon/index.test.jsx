import React, { StrictMode, useEffect } from 'react';
import { act, render } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import VisitBeacon, { beaconUrl, sendVisit } from '.';

/*
 * The visit beacon (26.1213). nginx logs only the first page of a visit: after
 * that the app changes pages itself and nginx never hears of it. So on every
 * page change INSIDE the app, the app tells nginx in one tiny request to /v,
 * which nginx writes to the visit log. Not on the first page (nginx already
 * logged that one), and never on the laptop.
 */

// A button-free way to move around: the test calls `go` to change pages.
const nav = { current: null };
const go = (to) => nav.current(to);
function Driver() {
  const navigate = useNavigate();
  useEffect(() => {
    nav.current = navigate;
  }, [navigate]);
  return null;
}

function renderAt(path, { host = 'www.travish.com', strict = false } = {}) {
  const tree = (
    <MemoryRouter initialEntries={[path]}>
      <Driver />
      <VisitBeacon hostname={host} />
    </MemoryRouter>
  );
  return render(strict ? <StrictMode>{tree}</StrictMode> : tree);
}

let beacon;
beforeEach(() => {
  beacon = jest.fn(() => true);
  Object.defineProperty(window.navigator, 'sendBeacon', {
    value: beacon,
    configurable: true,
    writable: true,
  });
});

afterEach(() => {
  delete window.navigator.sendBeacon;
  delete global.fetch;
});

test('the address: new page and previous page, slashes left readable', () => {
  expect(beaconUrl('/piano', '/')).toBe('/v?p=/piano&r=/');
  expect(beaconUrl('/blog/js-this', '/blog')).toBe(
    '/v?p=/blog/js-this&r=/blog',
  );
  // Anything that could break the address apart is escaped.
  expect(beaconUrl('/a b&c=d', '/x?y#z')).toBe(
    '/v?p=/a%20b%26c%3Dd&r=/x%3Fy%23z',
  );
});

test('the first page sends nothing: nginx already logged it', () => {
  renderAt('/piano');
  expect(beacon).not.toHaveBeenCalled();
});

test('every page change inside the app sends one beacon, with where it came from', () => {
  renderAt('/');
  act(() => go('/piano'));
  act(() => go('/blog/js-this'));
  expect(beacon.mock.calls).toEqual([
    ['/v?p=/piano&r=/'],
    ['/v?p=/blog/js-this&r=/piano'],
  ]);
});

test('going back counts as a page change too', () => {
  renderAt('/');
  act(() => go('/contact'));
  act(() => go(-1));
  expect(beacon.mock.calls).toEqual([
    ['/v?p=/contact&r=/'],
    ['/v?p=/&r=/contact'],
  ]);
});

test('a change of only the ?query or #part of the address is not a new page', () => {
  renderAt('/learn');
  act(() => go('/learn?deck=2'));
  act(() => go('/learn#top'));
  expect(beacon).not.toHaveBeenCalled();
});

test('under StrictMode (which runs every effect twice) the first page still sends nothing, and a change sends once', () => {
  renderAt('/', { strict: true });
  expect(beacon).not.toHaveBeenCalled();
  act(() => go('/piano'));
  expect(beacon.mock.calls).toEqual([['/v?p=/piano&r=/']]);
});

test.each(['localhost', '127.0.0.1', '::1', 'macbook.local'])(
  'nothing is ever sent on the laptop (%s)',
  (host) => {
    renderAt('/', { host });
    act(() => go('/piano'));
    expect(beacon).not.toHaveBeenCalled();
  },
);

test('the sandbox (kiddspazz.com) does send, so the feature can be checked there', () => {
  renderAt('/', { host: 'kiddspazz.com' });
  act(() => go('/piano'));
  expect(beacon).toHaveBeenCalledTimes(1);
});

test('without sendBeacon, a fetch that outlives the page is used instead', () => {
  delete window.navigator.sendBeacon;
  global.fetch = jest.fn(() => Promise.resolve());
  sendVisit('/v?p=/piano&r=/');
  expect(global.fetch).toHaveBeenCalledWith('/v?p=/piano&r=/', {
    method: 'POST',
    keepalive: true,
    credentials: 'omit',
  });
});

test('a refused beacon falls back to the fetch', () => {
  beacon.mockReturnValue(false);
  global.fetch = jest.fn(() => Promise.resolve());
  sendVisit('/v?p=/piano&r=/');
  expect(global.fetch).toHaveBeenCalledTimes(1);
});

test('a failed send never throws into the page', () => {
  beacon.mockImplementation(() => {
    throw new Error('blocked');
  });
  global.fetch = jest.fn(() => Promise.reject(new Error('offline')));
  expect(() => sendVisit('/v?p=/piano&r=/')).not.toThrow();
});

test('renders nothing', () => {
  const { container } = renderAt('/');
  expect(container).toBeEmptyDOMElement();
});
