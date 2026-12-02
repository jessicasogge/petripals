// Count game events on GoatCounter (petripals.goatcounter.com), alongside
// the page visits its script counts on its own. Each event shows up on the
// dashboard like a page, e.g. "level-complete/mona/level-3" or, in mixed
// culture, "mixed/won/mona/vs-vi". No cookies and
// nothing personal is sent. If the script didn't load (an ad blocker, or
// playing offline), this quietly does nothing; GoatCounter also skips
// localhost, so playing locally isn't counted.
export function track(name, title = name) {
  try {
    window.goatcounter?.count?.({ path: name, title, event: true });
  } catch {
    // Counting is never worth breaking the game over.
  }
}

// GoatCounter's script is loaded async, so the first counts of a visit can
// beat it there. Hold on for it, then give up rather than wait all day.
export function whenCounting(run, tries = 10) {
  if (typeof window.goatcounter?.count === 'function') {
    run();
    return;
  }
  if (tries > 0) setTimeout(() => whenCounting(run, tries - 1), 500);
}
