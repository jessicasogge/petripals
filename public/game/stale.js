// Spot a page running on yesterday's game. The pages and the modules are
// cached under their own addresses, so a browser can hand you a fresh page
// and a stale config.js behind it, which is a broken game rather than an old
// one. The page carries the build it was made for and the modules carry the
// build they came from (game/build.js); if they disagree, say so.
import { BUILD } from './build.js';

// The build the page was made for, or null if it doesn't say.
export function wantedBuild(doc = document) {
  return doc.querySelector('meta[name="build"]')?.getAttribute('content') || null;
}

// Only when both are known and they differ: an unstamped page or module says
// nothing, and must never raise a false alarm.
export function isStale(wanted, got = BUILD) {
  return Boolean(wanted) && Boolean(got) && wanted !== got;
}

export function tellThem(doc = document) {
  const notice = doc.createElement('div');
  notice.className = 'stale-notice';
  notice.setAttribute('role', 'status');
  notice.append('This page is running an older version of the game. ');
  const again = doc.createElement('button');
  again.type = 'button';
  again.textContent = 'Load the new one';
  again.addEventListener('click', () => window.location.reload());
  notice.append(again);
  doc.body.prepend(notice);
  return notice;
}

export function watchBuild(doc = document) {
  if (isStale(wantedBuild(doc))) tellThem(doc);
}

watchBuild();
