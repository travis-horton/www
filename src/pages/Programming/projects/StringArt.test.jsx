import React from 'react';
import { act, render } from '@testing-library/react';

import { StringArt } from './StringArt';

// The frame grows with the page inside it, and must shrink with it too
// (27.0102): twelve generations and then none left the frame at its tallest,
// with an empty stretch below. A document's scrollHeight is never less than its
// window's height (CSSOM View), and here the window IS the frame.
test('the string-art frame shrinks again when its page does', () => {
  let resized;
  const real = global.ResizeObserver;
  global.ResizeObserver = class {
    constructor(fn) {
      resized = fn;
    }

    observe() {}

    disconnect() {}
  };
  try {
    const { container } = render(<StringArt />);
    const frame = container.querySelector('iframe');
    let content = 3000;
    const px = () => parseFloat(frame.style.height) || 0;
    const root = {
      get scrollHeight() {
        return Math.max(content, px());
      },
      get offsetHeight() {
        return content;
      },
      getBoundingClientRect: () => ({ height: content }),
    };
    const body = {
      get scrollHeight() {
        return content;
      },
      get offsetHeight() {
        return content;
      },
      getBoundingClientRect: () => ({ height: content }),
    };
    Object.defineProperty(frame, 'contentDocument', {
      value: { documentElement: root, body },
    });
    act(() => frame.dispatchEvent(new Event('load')));
    expect(px()).toBe(3000);
    content = 9000;
    act(() => resized());
    expect(px()).toBe(9000);
    content = 3000;
    act(() => resized());
    expect(px()).toBe(3000);
  } finally {
    global.ResizeObserver = real;
  }
});
