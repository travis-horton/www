import React from 'react';
import { act, render, screen } from '@testing-library/react';
import {
  Link,
  MemoryRouter,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';

import ScrollToTop from './index';

// App.scroll.test.jsx checks that the real app has this; these check when it
// must leave the window alone.
const Nav = () => {
  const go = useNavigate();
  return (
    <nav>
      <Link to="/long">long</Link>
      <Link to="/long#end">its end</Link>
      <Link to="/long#nowhere">no such part</Link>
      <button onClick={() => go(-1)}>back</button>
      <button onClick={() => go(1)}>forward</button>
    </nav>
  );
};

let top;
let toPart;
beforeEach(() => {
  top = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  toPart = jest.fn();
  Element.prototype.scrollIntoView = toPart;
  render(
    <MemoryRouter>
      <ScrollToTop />
      <Nav />
      <Routes>
        <Route path="/" element={<h1>first</h1>} />
        <Route path="/long" element={<h2 id="end">the end</h2>} />
      </Routes>
    </MemoryRouter>,
  );
});
afterEach(() => {
  top.mockRestore();
  delete Element.prototype.scrollIntoView;
});
const click = (text) => act(async () => screen.getByText(text).click());

test('the first page is left where the browser put it', () => {
  expect(top).not.toHaveBeenCalled();
});

test('a link goes to the top; Back and Forward do not', async () => {
  await click('long');
  expect(top.mock.calls).toEqual([[0, 0]]);
  await click('back');
  expect(screen.getByText('first')).toBeInTheDocument();
  await click('forward');
  expect(screen.getByText('the end')).toBeInTheDocument();
  expect(top).toHaveBeenCalledTimes(1);
});

test('a link with a # goes to its part, not to the top', async () => {
  await click('its end');
  expect(toPart.mock.contexts).toEqual([screen.getByText('the end')]);
  expect(top).not.toHaveBeenCalled();
});

test('a # that is not on the page: the top', async () => {
  await click('no such part');
  expect(toPart).not.toHaveBeenCalled();
  expect(top.mock.calls).toEqual([[0, 0]]);
});
