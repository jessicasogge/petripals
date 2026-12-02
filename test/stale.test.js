// @vitest-environment jsdom
// Spotting a page left running on yesterday's modules (game/stale.js).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../public/game/track.js', async (original) => ({
  ...(await original()),
  track: vi.fn(),
}));
const { track } = await import('../public/game/track.js');

let stale;
let BUILD;

// Load the module against a page stamped for `built`, the way a browser would.
async function openPage(built) {
  document.head.innerHTML = built === null ? '' : `<meta name="build" content="${built}" />`;
  document.body.innerHTML = '<main>the game</main>';
  track.mockClear();
  vi.resetModules();
  stale = await import('../public/game/stale.js');
  ({ BUILD } = await import('../public/game/build.js'));
  return stale;
}

// GoatCounter's script turning up.
const arrive = () => { window.goatcounter = { count() {} }; };

beforeEach(async () => {
  arrive();
  await openPage('dev');
});

describe('reading what the page was built for', () => {
  it('takes it from the page', async () => {
    await openPage('abc123');
    expect(stale.wantedBuild()).toBe('abc123');
  });

  it('is null on a page that does not say', async () => {
    await openPage(null);
    expect(stale.wantedBuild()).toBeNull();
  });
});

describe('deciding whether it is stale', () => {
  it('is stale when the page and the modules name different builds', () => {
    expect(stale.isStale('abc123', 'def456')).toBe(true);
  });

  it('is not stale when they agree', () => {
    expect(stale.isStale('abc123', 'abc123')).toBe(false);
  });

  it('never cries wolf when either one is unknown', () => {
    // An unstamped page, or modules built before any of this existed.
    for (const [wanted, got] of [[null, 'abc'], ['abc', null], [null, null], ['', 'abc'], ['abc', '']]) {
      expect(stale.isStale(wanted, got), `${wanted} / ${got}`).toBe(false);
    }
  });

  it('says nothing while you run it from public/, where both are dev', () => {
    expect(BUILD).toBe('dev');
    expect(stale.isStale('dev')).toBe(false);
  });
});

describe('counting it', () => {
  it('counts nothing at all when the builds agree', async () => {
    await openPage('dev');
    expect(track).not.toHaveBeenCalled();
  });

  it('counts a stale page, once, as one row', async () => {
    await openPage('yesterday');
    expect(track.mock.calls).toEqual([['stale-page', 'Modules older than the page']]);
  });

  it('waits for GoatCounter rather than losing the count to its async script', async () => {
    vi.useFakeTimers();
    delete window.goatcounter;
    await openPage('yesterday');
    expect(track).not.toHaveBeenCalled();
    arrive();
    await vi.advanceTimersByTimeAsync(600);
    expect(track).toHaveBeenCalledWith('stale-page', 'Modules older than the page');
    vi.useRealTimers();
  });

  it('puts nothing in front of the player', async () => {
    await openPage('yesterday');
    expect(document.body.textContent).toBe('the game');
    expect(document.querySelectorAll('.stale-notice')).toHaveLength(0);
  });

  it('says whether it found one, for anything that wants to know', async () => {
    await openPage('yesterday');
    expect(stale.watchBuild()).toBe(true);
    await openPage('dev');
    expect(stale.watchBuild()).toBe(false);
  });
});

describe('on every page', () => {
  const PAGES = ['index.html', 'pal-picker.html', 'choose-mode.html', 'choose-rivals.html',
    'petri-dish.html', 'whos-that-pal.html', 'pal-profile.html'];

  // Resolved from the project folder: jsdom changes import.meta.url.
  const file = (name) => readFileSync(resolve(process.cwd(), 'public', name), 'utf8');

  it.each(PAGES)('%s says which build it was made for, and checks it', (page) => {
    const html = file(page);
    expect(html).toMatch(/<meta name="build" content="[^"]+"/);
    expect(html).toContain('src="./game/stale.js"');
  });
});
