// Count the errors nobody is there to see: the game breaks on someone's
// phone, looks like a dish that never fills in, and nobody writes to say so.
// Each one becomes a row on the dashboard beside the other counts (see
// game/track.js), named for the file and the message, e.g.
// "js-error/colony.js/cannot-read-properties-of-undefined". No addresses,
// no query strings, nothing about who hit it.
import { track } from './track.js';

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

const waiting = [];
const counted = new Set();

// GoatCounter's script loads async, so the first errors can beat it there,
// and those are the ones worth having. Hold them and try again.
function flush(tries = 10) {
  if (typeof window.goatcounter?.count !== 'function') {
    if (tries > 0) setTimeout(() => flush(tries - 1), 500);
    return;
  }
  while (waiting.length) {
    const { path, title } = waiting.shift();
    track(path, title);
  }
}

// Count one, unless it's already been counted this visit or the visit is full.
export function report(detail) {
  try {
    const { path, title } = describe(detail);
    if (counted.has(path) || counted.size >= ERRORS_PER_VISIT) return;
    counted.add(path);
    waiting.push({ path, title });
    flush();
  } catch {
    // Counting a failure is never worth causing another one.
  }
}

export function watchErrors(win = window) {
  win.addEventListener('error', (event) => {
    // Also fires for a picture or script that won't load, which would
    // mostly count blocked trackers and fonts.
    if (!event.message) return;
    report({ message: event.message, source: event.filename, line: event.lineno });
  });
  win.addEventListener('unhandledrejection', (event) => {
    const reason = event.reason;
    report({ message: reason?.message ?? reason, source: stackFile(reason?.stack) });
  });
}

watchErrors();
