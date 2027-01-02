import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';

import { BinaryNumerals } from './index.tsx';

// What a visitor can type must never take the page down. Each of these threw
// "RangeError: Invalid array length" while drawing (27.0102).
describe('the binary page survives what is typed into it', () => {
  test.each(['00', '0.', '0.5', ' ', '-5', '1e400'])('%j', (text) => {
    const quiet = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<BinaryNumerals />);
      const type = () =>
        fireEvent.change(screen.getByRole('textbox'), {
          target: { value: text },
        });
      expect(type).not.toThrow();
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    } finally {
      quiet.mockRestore();
    }
  });

  // The box starts at 0, so this is: empty it, then type 0.
  test('emptied, then a 0', () => {
    const quiet = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<BinaryNumerals />);
      const box = screen.getByRole('textbox');
      fireEvent.change(box, { target: { value: '' } });
      expect(() =>
        fireEvent.change(box, { target: { value: '0' } }),
      ).not.toThrow();
    } finally {
      quiet.mockRestore();
    }
  });

  // These already work, and should go on working.
  test.each(['', '5', '16', '255'])('%j', (text) => {
    render(<BinaryNumerals />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: text } });
    expect(screen.getByRole('textbox')).toHaveValue(text);
  });

  // The sixteen examples below it are always drawn; the typed number adds its
  // own curves, one for every four binary digits.
  test.each([
    ['0', 1],
    ['00', 1],
    ['5.', 1],
    ['16', 2],
    ['0.5', 0],
    ['-5', 0],
    ['1e400', 0],
  ])('%j draws %i group(s) of digits', (text, groups) => {
    const { container } = render(<BinaryNumerals />);
    const drawn = () => container.querySelectorAll('path').length - 16;
    expect(drawn()).toBe(1); // the 0 it starts at
    const box = screen.getByRole('textbox');
    fireEvent.change(box, { target: { value: '1' } });
    fireEvent.change(box, { target: { value: text } });
    expect(box).toHaveValue(text);
    expect(drawn()).toBe(groups);
  });
});
