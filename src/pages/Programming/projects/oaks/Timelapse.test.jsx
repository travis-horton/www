import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';

import { Timelapse, useTimelapse } from './Timelapse';
import { checkList, pictureAt, secondsOf, TIMELAPSE_URL } from './pictures';

const LIST = {
  fps: 12,
  hold: 2,
  times: ['26.1231.1905', '26.1231.1935', '27.0101.0705', '27.0101.0735'],
};

describe('the picture times', () => {
  test('the first and last pictures have the holds', () => {
    expect(pictureAt(LIST, 0)).toBe(0);
    expect(pictureAt(LIST, 2.05)).toBe(0);
    expect(pictureAt(LIST, 2 + 1 / 12)).toBe(1);
    expect(pictureAt(LIST, 2 + 3 / 12)).toBe(3);
    expect(pictureAt(LIST, 4.3)).toBe(3);
  });

  test('going to a picture shows that picture', () => {
    const many = { ...LIST, times: Array(240).fill('27.0101.0705') };
    many.times.forEach((_, i) =>
      expect(pictureAt(many, secondsOf(many, i))).toBe(i),
    );
  });

  test('anything but a proper list is refused', () => {
    expect(checkList(LIST)).toEqual(LIST);
    [
      null,
      {},
      { ...LIST, times: [] },
      { ...LIST, times: ['yesterday'] },
      { ...LIST, fps: 0 },
    ].forEach((l) => expect(checkList(l)).toBeNull());
  });
});

// As the page does it: nothing until there is a list.
const Section = () => {
  const list = useTimelapse();
  return list && <Timelapse list={list} />;
};

describe('the section', () => {
  // jsdom has no video player: these stand in for play and pause.
  beforeEach(() => {
    jest
      .spyOn(window.HTMLMediaElement.prototype, 'play')
      .mockImplementation(function play() {
        fireEvent.play(this);
        return Promise.resolve();
      });
    jest
      .spyOn(window.HTMLMediaElement.prototype, 'pause')
      .mockImplementation(function pause() {
        fireEvent.pause(this);
      });
  });
  afterEach(() => {
    jest.restoreAllMocks();
    delete global.fetch;
    delete window.matchMedia;
  });

  const show = async (list, ok = true) => {
    global.fetch = jest.fn(() =>
      Promise.resolve({ ok, json: () => Promise.resolve(list) }),
    );
    let view;
    await act(async () => {
      view = render(<Section />);
    });
    const video = view.container.querySelector('video');
    if (video) fireEvent.loadedMetadata(video);
    return { ...view, video };
  };
  const bar = () => screen.getByRole('slider', { name: 'picture' });
  const button = (name) => screen.queryByRole('button', { name });

  test('plays by itself: muted, looping, in the page', async () => {
    const { video } = await show(LIST);
    expect(global.fetch).toHaveBeenCalledWith(TIMELAPSE_URL, {
      cache: 'no-store',
    });
    expect(video).toHaveAttribute('src', '/oaks/timelapse.mp4?v=27.0101.0735');
    expect(video.muted).toBe(true);
    expect(video.loop).toBe(true);
    expect(video).toHaveAttribute('playsinline');
    expect(button('pause')).toBeInTheDocument();
    expect(
      screen.getByText(/a time-lapse.*Newest picture: 27\.0101\.0735\./),
    ).toBeInTheDocument();
  });

  test('the button pauses and plays', async () => {
    const { video } = await show(LIST);
    fireEvent.click(button('pause'));
    expect(video.pause).toHaveBeenCalledTimes(1);
    expect(button('pause')).toBeNull();
    fireEvent.click(button('play'));
    expect(video.play).toHaveBeenCalledTimes(2);
    expect(button('pause')).toBeInTheDocument();
  });

  test('the bar goes to a picture and says when it was taken', async () => {
    const { video } = await show(LIST);
    fireEvent.change(bar(), { target: { value: '2' } });
    expect(video.currentTime).toBeCloseTo(secondsOf(LIST, 2));
    expect(bar()).toHaveAttribute('aria-valuetext', '27.0101.0705');
    expect(screen.getByText('27.0101.0705')).toBeInTheDocument();
    // By keyboard, it stays on the picture chosen.
    expect(button('play')).toBeInTheDocument();
  });

  test('a drag holds the video, and letting go carries on', async () => {
    const { video } = await show(LIST);
    fireEvent.pointerDown(bar());
    expect(button('play')).toBeInTheDocument();
    fireEvent.change(bar(), { target: { value: '1' } });
    expect(video.play).toHaveBeenCalledTimes(1);
    fireEvent.pointerUp(window);
    expect(button('pause')).toBeInTheDocument();
  });

  test('a drag while paused leaves it paused', async () => {
    await show(LIST);
    fireEvent.click(button('pause'));
    fireEvent.pointerDown(bar());
    fireEvent.pointerUp(window);
    expect(button('play')).toBeInTheDocument();
  });

  test('one picture: the picture and its time, no controls', async () => {
    const { video } = await show({ ...LIST, times: ['26.1231.1905'] });
    expect(video.play).not.toHaveBeenCalled();
    expect(screen.getByText('26.1231.1905')).toBeInTheDocument();
    expect(screen.getByText(/its first picture/)).toBeInTheDocument();
    expect(screen.queryByRole('slider')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });

  test('with reduced motion it waits on the newest picture', async () => {
    window.matchMedia = () => ({ matches: true });
    const { video } = await show(LIST);
    expect(video.play).not.toHaveBeenCalled();
    expect(video.currentTime).toBeCloseTo(secondsOf(LIST, 3));
    expect(button('play')).toBeInTheDocument();
  });

  test('no time-lapse yet: no section', async () => {
    const { container } = await show(null, false);
    expect(container).toBeEmptyDOMElement();
  });

  test('says so when the video will not load', async () => {
    const { video } = await show(LIST);
    fireEvent.error(video);
    expect(screen.getByText(/aren.t available right now/)).toBeInTheDocument();
  });
});
