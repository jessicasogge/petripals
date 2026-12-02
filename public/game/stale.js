// Count the pages running on yesterday's game. Pages and modules cache under
// their own addresses, so a fresh page can sit on a stale config.js, which is
// a broken game rather than an old one. The page says which build it was made
// for and game/build.js says which the modules came from; if they disagree,
// that's a row on the dashboard (game/track.js). The player sees nothing:
// there's nothing they can usefully do, and most of the time nothing is
// visibly wrong.
import { BUILD } from './build.js';
import { track, whenCounting } from './track.js';

export function wantedBuild(doc = document) {
  return doc.querySelector('meta[name="build"]')?.getAttribute('content') || null;
}

// Both have to be known: an unstamped page must never raise a false alarm.
export function isStale(wanted, got = BUILD) {
  return Boolean(wanted) && Boolean(got) && wanted !== got;
}

export function watchBuild(doc = document) {
  if (!isStale(wantedBuild(doc))) return false;
  whenCounting(() => track('stale-page', 'Modules older than the page'));
  return true;
}

watchBuild();
