// @vitest-environment jsdom
// The picker's Filter button (game/filters.js, wired up in game/pal-picker.js).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SPECIES } from '../public/game/config.js';
import { FILTERS, matching, optionFor } from '../public/game/filters.js';
import { bySpecies, PALS } from '../public/game/pals.js';

vi.mock('../public/game/track.js', () => ({ track: vi.fn() }));
const { track } = await import('../public/game/track.js');

const file = (name) => readFileSync(resolve(process.cwd(), 'public', name), 'utf8');

async function openPicker() {
  const html = file('pal-picker.html');
  vi.stubGlobal('location', { search: '', href: 'http://localhost/pal-picker.html', replace: vi.fn() });
  document.body.outerHTML = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
  track.mockClear();
  vi.resetModules();
  await import('../public/game/pal-picker.js');
}

const chipNamed = (label) => [...document.querySelectorAll('.filter-chip')].find((c) => c.textContent === label);
// Yes and No could appear under more than one heading, so say which row.
const inRow = (name, label) => {
  const row = [...document.querySelectorAll('.filter-row')]
    .find((r) => r.querySelector('.filter-label').textContent === name);
  return [...row.querySelectorAll('.filter-chip')].find((c) => c.textContent === label);
};
const shown = () => [...document.querySelectorAll('.picker-grid:not([hidden]) .pal-card')]
  .map((c) => c.getAttribute('href').split('pal=')[1]);
const ids = (pals) => pals.map((p) => p.id);

beforeEach(() => {
  sessionStorage.clear();
});
afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('what you can filter on', () => {
  it('offers at least two ways to answer each one', () => {
    for (const f of FILTERS) {
      expect(f.key, f.name).toBeTruthy();
      expect(f.options.length, f.name).toBeGreaterThanOrEqual(2);
      for (const o of f.options) expect(typeof o.is, `${f.name} ${o.label}`).toBe('function');
    }
  });

  it('splits the whole roster on the stain, with nobody left over', () => {
    const purple = matching(PALS, { gram: 'positive' });
    const pink = matching(PALS, { gram: 'negative' });
    expect(purple.length + pink.length).toBe(PALS.length);
    expect(purple.length).toBeGreaterThan(5);
    expect(pink.length).toBeGreaterThan(5);
  });

  it('counts Elia as having flagella, since hers are inside her', () => {
    expect(SPECIES.elia.swims).toBe('twisting');
    expect(ids(matching(PALS, { swims: 'flagella' }))).toContain('elia');
    expect(ids(matching(PALS, { swims: 'none' }))).not.toContain('elia');
  });

  it('counts the ones that crawl as having none, since they have none', () => {
    const crawlers = PALS.filter((p) => SPECIES[p.id].swims === 'crawls');
    expect(crawlers.length).toBeGreaterThan(0);
    const none = ids(matching(PALS, { swims: 'none' }));
    for (const pal of crawlers) expect(none, pal.id).toContain(pal.id);
  });

  it('leaves nobody out of the swimming answer either', () => {
    const has = matching(PALS, { swims: 'flagella' }).length;
    const not = matching(PALS, { swims: 'none' }).length;
    expect(has + not).toBe(PALS.length);
  });

  it('keeps everyone when nothing is picked', () => {
    expect(matching(PALS, {})).toHaveLength(PALS.length);
    expect(matching(PALS)).toHaveLength(PALS.length);
  });

  it('ignores a choice it no longer has, rather than emptying the picker', () => {
    expect(matching(PALS, { gram: 'sideways' })).toHaveLength(PALS.length);
    expect(matching(PALS, { nonsense: 'yes' })).toHaveLength(PALS.length);
    expect(optionFor('gram', 'sideways')).toBeUndefined();
  });

  it('never leaves the picker empty, whatever is picked', () => {
    // Every combination there is, however many filters that turns out to be.
    const combos = FILTERS.reduce(
      (so_far, f) => so_far.flatMap((picked) => f.options.map((o) => ({ ...picked, [f.key]: o.value }))),
      [{}],
    );
    expect(combos.length).toBeGreaterThan(1);
    for (const picked of combos) {
      expect(matching(PALS, picked).length, JSON.stringify(picked)).toBeGreaterThan(0);
    }
  });
});

describe('filtering the picker', () => {
  it('starts closed, with every pal', async () => {
    await openPicker();
    expect(document.querySelector('.filter-panel').hidden).toBe(true);
    expect(document.querySelector('.filter-btn').getAttribute('aria-expanded')).toBe('false');
    expect(document.querySelectorAll('.pal-card')).toHaveLength(PALS.length);
  });

  it('opens and closes on the button', async () => {
    await openPicker();
    const btn = document.querySelector('.filter-btn');
    btn.click();
    expect(document.querySelector('.filter-panel').hidden).toBe(false);
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    btn.click();
    expect(document.querySelector('.filter-panel').hidden).toBe(true);
  });

  it('shows only the pals that match, in the picker\'s own order', async () => {
    await openPicker();
    chipNamed('Purple').click();
    inRow('Flagella', 'Yes').click();
    expect(shown()).toEqual(ids(matching(bySpecies(PALS), { gram: 'positive', swims: 'flagella' })));
  });

  it('turns a choice off when you tap it again', async () => {
    await openPicker();
    chipNamed('Purple').click();
    const narrowed = document.querySelectorAll('.picker-grid .pal-card').length;
    chipNamed('Purple').click();
    expect(document.querySelectorAll('.picker-grid .pal-card')).toHaveLength(PALS.length);
    expect(narrowed).toBeLessThan(PALS.length);
    expect(chipNamed('Purple').getAttribute('aria-pressed')).toBe('false');
  });

  it("keeps a filtered-out pal's drawing on the page, for the stain and Compare sizes", async () => {
    await openPicker();
    chipNamed('Purple').click();
    // Every pal still has a drawing to paint, wherever she's been put.
    for (const pal of PALS) {
      expect(document.querySelector(`.pal-icon.${pal.id} svg`), pal.id).not.toBeNull();
    }
    expect(document.querySelectorAll('.filtered-out .pal-card').length).toBeGreaterThan(0);
  });

  it('still stains, with a filter on', async () => {
    await openPicker();
    chipNamed('Pink').click();
    document.querySelector('.scope-btn').click();
    expect(document.querySelector('.picker-shell').classList.contains('stained')).toBe(true);
    expect(shown().length).toBeGreaterThan(0);
  });

  it('goes back to the first page when the filter changes', async () => {
    await openPicker();
    document.querySelector('.pager-more').click();
    expect(document.querySelector('.picker-grid:not([hidden])').dataset.page).toBe('2');
    chipNamed('Purple').click();
    expect(document.querySelector('.picker-grid:not([hidden])').dataset.page).toBe('1');
  });

  it('pages through what is left, and hides the pager when it all fits', async () => {
    await openPicker();
    chipNamed('Purple').click();
    inRow('Flagella', 'Yes').click();
    expect(document.querySelectorAll('.picker-pages .picker-grid')).toHaveLength(1);
    expect(document.querySelector('.picker-pager').hidden).toBe(true);
  });

  it('remembers what was picked, the way it remembers the page', async () => {
    await openPicker();
    chipNamed('Purple').click();
    const narrowed = shown();

    await openPicker(); // back from a pal
    expect(shown()).toEqual(narrowed);
    expect(chipNamed('Purple').getAttribute('aria-pressed')).toBe('true');
    // Open on arrival, so it's clear why there are fewer pals than there were.
    expect(document.querySelector('.filter-panel').hidden).toBe(false);
  });

  it('shrugs off nonsense left in storage', async () => {
    sessionStorage.setItem('petripals-picker-filters', '{"gram":"sideways"}');
    await openPicker();
    expect(document.querySelectorAll('.picker-grid .pal-card')).toHaveLength(PALS.length);
    sessionStorage.setItem('petripals-picker-filters', 'not json');
    await openPicker();
    expect(document.querySelectorAll('.picker-grid .pal-card')).toHaveLength(PALS.length);
  });

  it('counts that the filter got used, once a visit', async () => {
    await openPicker();
    chipNamed('Purple').click();
    chipNamed('Pink').click();
    inRow('Flagella', 'Yes').click();
    expect(track.mock.calls.filter(([path]) => path === 'filter/on')).toHaveLength(1);
  });

  it('shows the stain chips in the colours they stand for', async () => {
    await openPicker();
    const dots = [...document.querySelectorAll('.filter-chip .filter-dot')];
    expect(dots).toHaveLength(2);
    // The two the Gram stain caption already names on this page.
    expect(dots.map((d) => d.style.background)).toEqual(['rgb(109, 40, 217)', 'rgb(219, 39, 119)']);
  });

  it('offers a way back to all of them, only once there is something to clear', async () => {
    await openPicker();
    const clear = document.querySelector('.filter-clear');
    expect(clear.hidden).toBe(true);
    chipNamed('Purple').click();
    expect(clear.hidden).toBe(false);
    clear.click();
    expect(document.querySelectorAll('.picker-grid .pal-card')).toHaveLength(PALS.length);
    expect(clear.hidden).toBe(true);
    expect(chipNamed('Purple').getAttribute('aria-pressed')).toBe('false');
  });

  it('asks about flagella, not swimming, since the crawlers move without any', async () => {
    await openPicker();
    inRow('Flagella', 'No').click();
    // Nessa and Myra crawl: no flagella, but they get about.
    expect(shown().concat(...[...document.querySelectorAll('.picker-pages .pal-card')]
      .map((c) => c.getAttribute('href').split('pal=')[1]))).toContain('myra');
  });
});