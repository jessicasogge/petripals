// @vitest-environment jsdom
// Spotting a page left running on yesterday's modules (game/stale.js).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

let stale;
let BUILD;

// Load the module against a page stamped for `built`, the way a browser would.
async function openPage(built) {
  document.head.innerHTML = built === null ? '' : `<meta name="build" content="${built}" />`;
  document.body.innerHTML = '<main>the game</main>';
  vi.resetModules();
  stale = await import('../public/game/stale.js');
  ({ BUILD } = await import('../public/game/build.js'));
  return stale;
}

beforeEach(async () => {
  await openPage('dev');
});

const notices = () => document.querySelectorAll('.stale-notice');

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

describe('telling them', () => {
  it('says nothing at all when the builds agree', async () => {
    await openPage('dev');
    expect(notices()).toHaveLength(0);
  });

  it('puts a notice at the top of the page when they do not', async () => {
    await openPage('yesterday');
    expect(notices()).toHaveLength(1);
    expect(document.body.firstElementChild).toBe(notices()[0]);
    expect(notices()[0].textContent).toMatch(/older version/);
    // A status, so a screen reader says it too.
    expect(notices()[0].getAttribute('role')).toBe('status');
  });

  it('leaves the rest of the page alone, so a stale game is still playable', async () => {
    await openPage('yesterday');
    expect(document.querySelector('main').textContent).toBe('the game');
  });

  it('offers to fetch the new one', async () => {
    await openPage('yesterday');
    const reload = vi.fn();
    vi.stubGlobal('location', { reload });
    notices()[0].querySelector('button').click();
    expect(reload).toHaveBeenCalled();
    vi.unstubAllGlobals();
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
