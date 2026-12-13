/**
 * @jest-environment-options {"url": "https://www.travish.com/"}
 */
import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';

/*
 * The visit beacon is really mounted in the app (26.1213). The beacon's own
 * tests (src/sharedComponents/VisitBeacon) render it by hand, so without this
 * one App.jsx could lose its <VisitBeacon /> and every test would stay green.
 * The page address is www.travish.com (set above): on jsdom's default,
 * localhost, the beacon rightly sends nothing.
 */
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
  window.history.pushState({}, '', '/');
});

test('a click to another page inside the real app sends one beacon; the first page sends none', async () => {
  render(<App />);
  expect(beacon).not.toHaveBeenCalled();
  const nav = within(screen.getByRole('navigation'));
  await act(async () => {
    fireEvent.click(nav.getByRole('link', { name: /contact/i }));
  });
  expect(beacon.mock.calls).toEqual([['/v?p=/contact&r=/']]);
});
