import React, { useEffect, useRef, useState } from 'react';

import {
  checkList,
  pictureAt,
  secondsOf,
  TIMELAPSE_URL,
  videoUrl,
} from './pictures';

const wantsStillness = () =>
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

const Player = ({ list }) => {
  const video = useRef(null);
  const last = list.times.length - 1;
  const [at, setAt] = useState(last);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  // A browser may refuse to start a video by itself; then it stays paused and
  // the button says "play".
  const play = () => video.current?.play()?.catch(() => {});
  const show = (i) => {
    video.current.currentTime = secondsOf(list, i);
    setAt(i);
  };

  // Starts by itself, unless there is only one picture or the visitor's
  // computer asks for less motion: then it rests on the newest picture.
  const start = () => {
    if (last === 0 || wantsStillness()) show(last);
    else play();
  };

  // While it plays, the bar follows it.
  useEffect(() => {
    if (!playing) return undefined;
    let id;
    const follow = () => {
      if (video.current) setAt(pictureAt(list, video.current.currentTime));
      id = requestAnimationFrame(follow);
    };
    id = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(id);
  }, [playing, list]);

  // Dragging the bar holds the video still, and letting go lets it carry on.
  // Listened for on the window: the pointer may be let go anywhere.
  const grab = () => {
    if (!playing) return;
    video.current.pause();
    const release = () => {
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
      play();
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
  };

  if (failed) {
    return (
      <p className="oaks__empty">
        The pictures aren&apos;t available right now.
      </p>
    );
  }
  return (
    <div className="oaks__player">
      <video
        ref={video}
        className="oaks__video"
        src={videoUrl(list)}
        width="1080"
        height="1210"
        aria-label="time-lapse of the oaks in their pots, from above"
        muted
        loop
        playsInline
        preload="auto"
        onLoadedMetadata={start}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
      />
      {/* With one picture there is nothing to play yet: shown, but off. */}
      <div className="oaks__controls">
        <button
          type="button"
          className="oaks__play"
          disabled={last === 0}
          aria-label={playing ? 'pause' : 'play'}
          onClick={() => (playing ? video.current.pause() : play())}
        >
          <span
            className={playing ? 'oaks__bars' : 'oaks__triangle'}
            aria-hidden="true"
          />
        </button>
        <input
          type="range"
          className="oaks__bar"
          disabled={last === 0}
          aria-label="picture"
          aria-valuetext={list.times[at]}
          min="0"
          max={last}
          value={at}
          onPointerDown={grab}
          onChange={(e) => {
            video.current.pause();
            show(Number(e.target.value));
          }}
        />
      </div>
      <p className="oaks__when">{list.times[at]}</p>
    </div>
  );
};

// The list of pictures the time-lapse is made of; null until there is one.
export const useTimelapse = () => {
  const [list, setList] = useState(null);

  useEffect(() => {
    let live = true;
    fetch(TIMELAPSE_URL, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((l) => {
        if (live) setList(checkList(l));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  return list;
};

export const Timelapse = ({ list }) => {
  const { times } = list;
  return (
    <>
      <p className="oaks__hint">
        {times.length > 1
          ? 'Well, a time-lapse: the camera takes a picture every half hour in the daytime, and this plays them in a loop.'
          : 'Well, a time-lapse, and this is its first picture. The camera takes another every half hour in the daytime.'}{' '}
        {times.length > 1 && `Newest picture: ${times[times.length - 1]}.`}
      </p>
      <Player key={times[times.length - 1]} list={list} />
    </>
  );
};
