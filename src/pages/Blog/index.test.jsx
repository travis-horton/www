import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Blog from '.';

test('the blog index links to each of its posts', () => {
  render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Blog />
    </MemoryRouter>,
  );

  // By name, not by count: the page has one more link, the neon button.
  expect(
    screen.getByRole('link', { name: 'The Oaks, pt 4: Nine Sensors' }),
  ).toHaveAttribute('href', '/oaks-4');
  expect(
    screen.getByRole('link', { name: 'The Oaks, pt 3: The Shelf and the Rig' }),
  ).toHaveAttribute('href', '/oaks-3');
  expect(
    screen.getByRole('link', { name: 'The Oaks, pt 2: Seven Seedlings!' }),
  ).toHaveAttribute('href', '/oaks-2');
  expect(
    screen.getByRole('link', { name: 'The Oaks, pt 1: Pots of Dirt' }),
  ).toHaveAttribute('href', '/oaks-1');
  expect(
    screen.getByRole('link', { name: "JavaScript's this" }),
  ).toHaveAttribute('href', '/js-this');
  expect(
    screen.getByRole('link', { name: 'The D Flip-Flop, pt 1' }),
  ).toHaveAttribute('href', '/the-flip-flop-1');
  expect(
    screen.getByRole('link', { name: 'The First Blog Post' }),
  ).toHaveAttribute('href', '/the-first-blog');
});
