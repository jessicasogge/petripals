// Count the errors nobody is there to see: the game breaks on someone's
// phone, looks like a dish that never fills in, and nobody writes to say so.
// Each one becomes a row on the dashboard beside the other counts (see
// game/track.js), named for the file and the message, e.g.
// "js-error/colony.js/cannot-read-properties-of-undefined", or
// "missing/main.js" for a file that never arrived at all. No addresses, no
// query strings, nothing about who hit it.
//
// It's also the one thing still running when a page's script never loads, so
// it's what tells the page to say so rather than sit there (see pageFailed).
import { pageFailed } from './loading.js';
import { track, whenCounting } from './track.js';

// A loop that throws on every frame should cost one row, not thousands.
export const ERRORS_PER_VISIT = 5;

// The file it came from, as a bare name: the whole address would carry the
// query string, and another site's script gives no address at all.
export function fileOf(source) {
  const name = String(source ?? '').split(/[?#]/)[0].split('/').pop();
  return /^[\w.-]+\.(js|html)$/.test(name) ? name : 'unknown';
}

// A short, steady name, so the same fault lands on the same row each time.
export function slugOf(message) {
  const slug = String(message ?? '')
    .trim().slice(0, 60).toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'unknown';
}

// The first file named in a stack: all a rejected promise gives you.
export function stackFile(stack) {
  return String(stack ?? '').match(/\/([\w.-]+\.js)/)?.[1] ?? '';
}

// What one error is counted as: where it broke, and what it said.
export function describe({ message, source, line }) {
  const file = fileOf(source);
  const where = line == null ? file : `${file}:${line}`;
  return {
    path: `js-error/${file}/${slugOf(message)}`,
    title: `${String(message ?? 'Unknown error').trim().slice(0, 120)} (${where})`,
  };
}

// The same event fires for a tracker an ad blocker stopped and for a font
// from somewhere else, which say nothing about the game. Only ours count.
export function sameSite(address, here) {
  try {
    return new URL(address, here).origin === new URL(here).origin;
  } catch {
    return false;
  }
}

// A script of the page's own that never arrived. Its event carries no
// message (see watchErrors), so the file is the whole story.
export function describeMissing(address) {
  const file = fileOf(address);
  return { path: `missing/${file}`, title: `Never loaded: ${file}` };
}

const waiting = [];
const counted = new Set();

// The first errors of a visit can beat GoatCounter's script, and those are
// the ones worth having, so they wait for it (see whenCounting).
function flush() {
  whenCounting(() => {
    while (waiting.length) {
      const { path, title } = waiting.shift();
      track(path, title);
    }
  });
}

// Count one, unless it's already been counted this visit or the visit is full.
function count({ path, title }) {
  if (counted.has(path) || counted.size >= ERRORS_PER_VISIT) return;
  counted.add(path);
  waiting.push({ path, title });
  flush();
}

export function report(detail) {
  try {
    count(describe(detail));
  } catch {
    // Counting a failure is never worth causing another one.
  }
}

export function reportMissing(address) {
  try {
    count(describeMissing(address));
  } catch {
    // As above: the counting is the least important thing happening here.
  }
}

export function watchErrors(win = window) {
  // Capturing, because a file that won't load fires its error at the element
  // that asked for it, and that one doesn't bubble back up to here.
  win.addEventListener('error', (event) => {
    // An element rather than the page itself: a file it asked for didn't
    // arrive. Those events carry no message, which is why they were dropped.
    if (event.target?.tagName) {
      missing(event.target, win);
      return;
    }
    // Neither an element nor a message: nothing to count and nothing to say.
    if (!event.message) return;
    report({ message: event.message, source: event.filename, line: event.lineno });
    // Something threw before the page's script could say it had finished.
    pageFailed(win);
  }, true);
  win.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    report({ message: reason?.message ?? reason, source: stackFile(reason?.stack) });
  });
}

// A script the page asked for and didn't get.
//
// Scripts only. A stylesheet that won't load fires the same event, but it
// fires while the page is still being parsed, and these module scripts don't
// run until that's done: there would be nothing listening yet to catch it.
function missing(el, win) {
  if (el.tagName !== 'SCRIPT') return;
  if (!el.src || !sameSite(el.src, win.location?.href)) return;
  reportMissing(el.src);
  // Nothing is going to fill the page in now.
  pageFailed(win);
}

watchErrors();
