import React, { useEffect, useRef } from 'react';

// The page itself is one self-contained HTML file. Claude made it on claude.ai
// (26.1128); it was then restyled to match the site, with calmer defaults.
// `url:` makes the bundler copy it with a content hash in its name, like every
// other built file, so it rides the long-cache rule in nginx.conf.
import pageUrl from 'url:./string-art/string-art.html';

// A same-origin iframe keeps the page's own styles and scripts out of the
// app's. It is grown to the page's full height, so the site scrolls instead
// of a box inside it.
export const StringArt = () => {
  const frame = useRef(null);

  useEffect(() => {
    const el = frame.current;
    if (!el) return undefined;
    let observer;
    const fit = () => {
      const doc = el.contentDocument;
      // The body's own height, not the document's scrollHeight: that is never
      // less than the frame's, so the frame could grow but not shrink.
      if (doc && doc.body) {
        el.style.height = `${Math.ceil(doc.body.getBoundingClientRect().height)}px`;
      }
    };
    const onLoad = () => {
      fit();
      const doc = el.contentDocument;
      if (doc && doc.body && typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(fit);
        observer.observe(doc.body);
      }
    };
    el.addEventListener('load', onLoad);
    return () => {
      el.removeEventListener('load', onLoad);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <div>
      <p className="description">
        Pins, thread and the curves they make. Built with Claude on 26.1128.
      </p>
      <iframe
        ref={frame}
        className="string-art-frame"
        src={pageUrl}
        title="Pins and Thread: geometric string art"
      />
    </div>
  );
};
