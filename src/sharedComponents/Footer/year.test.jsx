import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

import Footer from './index';

// The year in the footer was typed by hand, so it went stale on 27.0101.
test('the copyright carries the year of the day it is read', () => {
  jest.useFakeTimers({ now: new Date(2031, 5, 15) });
  try {
    render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );
    expect(screen.getByText(/kiddspazz/)).toHaveTextContent("©'31 kiddspazz");
  } finally {
    jest.useRealTimers();
  }
});
