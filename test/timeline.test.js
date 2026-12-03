// @vitest-environment jsdom
// Through the Years (game/timeline.js): one moment per pal, oldest first,
// out of the fun facts she already has.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SPECIES, factsOf } from '../public/game/config.js';
import { plainText } from '../public/game/italics.js';
import { PALS } from '../public/game/pals.js';

const file = (name) => readFileSync(resolve(process.cwd(), 'public', name), 'utf8');

let timeline;

async function openPage() {
  const html = file('timeline.html');
  vi.stubGlobal('location', { search: '', href: 'http://localhost/timeline.html', replace: vi.fn() });
  document.body.outerHTML = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
  vi.resetModules();
  timeline = await import('../public/game/timeline.js');
  return timeline;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

const rows = () => [...document.querySelectorAll('.tl-item')];

describe('finding a year in a fact', () => {
  it('takes the first one it names', async () => {
    const { yearIn } = await openPage();
    expect(yearIn('In 1854, Filippo Pacini described Vi.')).toBe(1854);
    expect(yearIn('Vi caused seven pandemics between 1817 and 1923.')).toBe(1817);
  });

  it('is null for a fact with no year', async () => {
    const { yearIn } = await openPage();
    expect(yearIn('Mona usually swims with one whip-like tail.')).toBeNull();
    // Not every number is a year.
    expect(yearIn('Goldie can have 1000 cells in a cluster.')).toBeNull();
  });

  it('reads the fact as it appears, not as it is written', async () => {
    const { yearIn } = await openPage();
    // Italics are marked with asterisks in config.js (see game/italics.js).
    expect(yearIn('Kiki used to be called *Enterobacter sakazakii*, until 2008.')).toBe(2008);
  });
});

describe('one moment per pal', () => {
  it('gives every pal exactly one', async () => {
    const { moments } = await openPage();
    const found = moments();
    expect(found).toHaveLength(PALS.length);
    expect(new Set(found.map((m) => m.id)).size).toBe(PALS.length);
  });

  it('picks her earliest, so nobody has to choose between her stories', async () => {
    const { momentFor } = await openPage();
    // Penny's three: described in 1881, then twice over for DNA.
    expect(momentFor('penny').year).toBe(1881);
    expect(momentFor('vi').year).toBe(1817);
  });

  it('only ever uses a fact she really has', async () => {
    const { moments } = await openPage();
    for (const { id, fact } of moments()) {
      expect(factsOf(SPECIES[id]), id).toContain(fact);
    }
  });

  it('runs oldest first', async () => {
    const { moments } = await openPage();
    const years = moments().map((m) => m.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
  });

  it('puts them in the same order every time', async () => {
    const { moments } = await openPage();
    expect(moments().map((m) => m.id)).toEqual(moments().map((m) => m.id));
  });
});

describe('the page', () => {
  it('has a row for every pal, with her year, her name and her fact', async () => {
    const { moments } = await openPage();
    const found = moments();
    expect(rows()).toHaveLength(found.length);
    const first = rows()[0];
    expect(first.querySelector('.tl-year').textContent).toBe(String(found[0].year));
    expect(first.querySelector('.tl-what').textContent).toBe(plainText(found[0].fact));
    expect(first.querySelector('.tl-name').textContent).toBeTruthy();
  });

  it('puts her species in italics, the way the rest of the game does', async () => {
    await openPage();
    expect(rows()[0].querySelector('.tl-species em, .tl-species i')).not.toBeNull();
  });

  it('links each pal to her own page', async () => {
    const { moments } = await openPage();
    const links = rows().map((row) => row.querySelector('.tl-pal').getAttribute('href'));
    expect(links[0]).toBe(`./pal-profile.html?pal=${moments()[0].id}`);
    for (const href of links) expect(href).toMatch(/^\.\/pal-profile\.html\?pal=[a-z]+$/);
  });

  it('names the link she is behind, since the drawing is hidden from readers', async () => {
    const { moments } = await openPage();
    const first = rows()[0].querySelector('.tl-pal');
    expect(first.querySelector('svg').getAttribute('aria-hidden')).toBe('true');
    expect(first.getAttribute('aria-label')).toBe(
      PALS.find((pal) => pal.id === moments()[0].id).name,
    );
    for (const row of rows()) {
      expect(row.querySelector('.tl-pal').getAttribute('aria-label')).toBeTruthy();
    }
  });

  it('puts her name and her species on one line, above the fact', async () => {
    await openPage();
    const head = rows()[0].querySelector('.tl-head');
    expect(head.querySelector('.tl-name')).not.toBeNull();
    expect(head.querySelector('.tl-species')).not.toBeNull();
    expect(head.nextElementSibling).toBe(rows()[0].querySelector('.tl-what'));
  });

  it('takes the loading card away once it has filled in', async () => {
    await openPage();
    expect(document.querySelector('.loading-overlay').hidden).toBe(true);
  });
});

describe('every pal has a dated fact to show', () => {
  it('leaves nobody off the page', () => {
    const undated = PALS.filter((pal) => !factsOf(SPECIES[pal.id]).some((f) => /\b(1[5-9]\d\d|20[0-2]\d)\b/.test(plainText(f))));
    expect(undated.map((pal) => pal.id)).toEqual([]);
  });
});
