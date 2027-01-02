import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';

import App from './App';

// The footer is fixed, so its links can be clicked from anywhere on a long
// page. The next page must start at its top, not where the last one was left
// (27.0102). jsdom lays nothing out, so this only asks that something puts the
// window back to the top.
test('a link to another page starts that page at the top', async () => {
  const top = jest.spyOn(window, 'scrollTo').mockImplementation((a, b) => {
    window.scrollY = typeof a === 'object' ? a.top : b;
  });
  window.history.pushState({}, '', '/');
  render(<App />);
  window.scrollY = 1800;
  document.documentElement.scrollTop = 1800;
  await act(async () => {
    fireEvent.click(screen.getByRole('link', { name: 'contact page' }));
  });
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
    'Contact',
  );
  expect(Math.min(window.scrollY, document.documentElement.scrollTop)).toBe(0);
  top.mockRestore();
});
