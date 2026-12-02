// Spot a page running on yesterday's game. Pages and modules cache under
// their own addresses, so a fresh page can sit on a stale config.js, which
// is a broken game rather than an old one. The page says which build it was
// made for and game/build.js says which one the modules came from.
import { BUILD } from './build.js';

export function wantedBuild(doc = document) {
  return doc.querySelector('meta[name="build"]')?.getAttribute('content') || null;
}

// Both have to be known: an unstamped page must never raise a false alarm.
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
