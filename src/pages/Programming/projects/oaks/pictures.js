// The oaks' time-lapse. The rig's Raspberry Pi makes one video from its stills
// and sends it with a list of when each picture was taken.
export const TIMELAPSE_URL = '/oaks/timelapse.json';
// The newest picture's time in the address: a new video is a new address, so a
// browser never pairs an old video with a new list.
export const videoUrl = ({ times }) =>
  `/oaks/timelapse.mp4?v=${times[times.length - 1]}`;

const TIME = /^\d\d\.\d{4}\.\d{4}$/;

// { fps, hold, times }: the first and last pictures stay `hold` seconds longer
// than the others, which each last 1/fps. null for anything else.
export const checkList = (list) => {
  const { fps, hold, times } = list || {};
  return fps > 0 &&
    hold >= 0 &&
    Array.isArray(times) &&
    times.length > 0 &&
    times.every((t) => TIME.test(t))
    ? { fps, hold, times }
    : null;
};

// Which picture shows `seconds` into the video.
export const pictureAt = ({ fps, hold, times }, seconds) =>
  Math.min(
    times.length - 1,
    Math.max(0, Math.floor((seconds - hold) * fps + 1e-6)),
  );

// The middle of picture i's turn, where no rounding can land on its neighbour.
export const secondsOf = ({ fps, hold }, i) => hold + (i + 0.5) / fps;
