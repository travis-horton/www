import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

import { sandboxLabel } from '../DevBadge';

/*
 * 👣 THE VISIT BEACON (26.1213, Praxis leaf 5e80c9e1).
 *
 * nginx's visit log (nginx/nginx.conf, top of file) only ever saw the FIRST
 * page of a visit: after that the app changes pages itself, in the browser,
 * and asks the server for nothing. So on every page change inside the app this
 * sends one empty request to `/v?p=<new page>&r=<page it came from>`, which
 * nginx answers with 204 and writes to the same visit log, and nowhere else.
 *
 * - Not on the first page: nginx logged that one when it served it.
 * - Never on the laptop (`parcel serve` on localhost and friends, the same
 *   hosts DevBadge calls "local"). The sandbox, kiddspazz.com, does send, so
 *   the feature can be checked there before it reaches travish.com.
 * - Only the page's path: not its ?query or #part (a change of only those is
 *   not a new page), no cookie, no id, nothing about the visitor. The log line
 *   carries what any page request carries (time, address, browser name).
 * - A send that fails is dropped silently: it must never break the page.
 */

/** The beacon's address. Slashes stay readable in the log; all else escaped. */
export function beaconUrl(page, previous) {
  const keep = (path) => encodeURIComponent(path).replace(/%2F/g, '/');
  return `/v?p=${keep(page)}&r=${keep(previous)}`;
}

/**
 * sendBeacon is made for exactly this: the browser sends it even if the page
 * is closing, and nothing waits on it. Where it is missing or refuses, a
 * keepalive fetch does the same job.
 */
export function sendVisit(url) {
  try {
    if (navigator.sendBeacon && navigator.sendBeacon(url)) return;
  } catch {
    // fall through to fetch
  }
  try {
    if (typeof fetch === 'function') {
      fetch(url, {
        method: 'POST',
        keepalive: true,
        credentials: 'omit',
      }).catch(() => {});
    }
  } catch {
    // nothing more to try; the page is unaffected
  }
}

/** Call once, inside the router. */
export function useVisitBeacon(hostname = window.location.hostname) {
  const { pathname } = useLocation();
  // The page the visitor was on. Starts as the first page, which is never sent;
  // comparing against it (not a "first run" flag) also keeps StrictMode's
  // doubled effects from sending anything.
  const previous = useRef(pathname);
  const local = sandboxLabel(hostname) === 'local';

  useEffect(() => {
    if (pathname === previous.current) return;
    const from = previous.current;
    previous.current = pathname;
    if (!local) sendVisit(beaconUrl(pathname, from));
  }, [pathname, local]);
}

/** The hook as a component, so App.jsx can place it inside <BrowserRouter>. */
const VisitBeacon = ({ hostname }) => {
  useVisitBeacon(hostname);
  return null;
};

export default VisitBeacon;
