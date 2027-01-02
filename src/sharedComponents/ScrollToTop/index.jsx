import { useLayoutEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/*
 * A link inside the app opens its page at the top, as a link between ordinary
 * pages does (27.0102). The app changes pages without loading one, so the
 * browser left the window scrolled to where the last page was.
 *
 * - Not on Back or Forward, nor on the first page (the router calls all three
 *   'POP'): there the browser puts the window back where it was by itself.
 * - A link with a #part goes to that part, if the page has it.
 *
 * Renders nothing. Before the browser draws (useLayoutEffect), so the new page
 * is never seen partway down.
 */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const how = useNavigationType();

  useLayoutEffect(() => {
    if (how === 'POP') return;
    const part = hash && document.getElementById(hash.slice(1));
    if (part) part.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, how]);

  return null;
};

export default ScrollToTop;
