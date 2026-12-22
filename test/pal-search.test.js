// @vitest-environment jsdom
// The picker's search box (game/pal-search.js, wired up in
// game/pal-picker.js): what a pal can be found by, and what the page does
// while something is typed.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SPECIES } from '../public/game/config.js';
import { PALS, bySpecies } from '../public/game/pals.js';
import { palsMatching, searchKeys, tidy } from '../public/game/pal-search.js';

vi.mock('../public/game/track.js', () => ({ track: vi.fn() }));
const { track } = await import('../public/game/track.js');

const file = (name) => readFileSync(resolve(process.cwd(), 'public', name), 'utf8');

async function openPicker() {
  const html = file('pal-picker.html');
  vi.stubGlobal('location', { search: '', href: 'http://localhost/pal-picker.html', replace: vi.fn() });
  document.body.outerHTML = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
  vi.resetModules();
  track.mockClear();
  await import('../public/game/pal-picker.js');
}

const input = () => document.querySelector('.pal-search-input');
const count = () => document.querySelector('.pal-search-count').textContent;
const pager = () => document.querySelector('.picker-pager');

function type(text) {
  input().value = text;
  input().dispatchEvent(new window.Event('input'));
}

function press(key) {
  input().dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }));
}

// The names on screen: whichever cards are showing, pages or results alike.
function showing() {
  return [...document.querySelectorAll('.picker-grid:not([hidden]) .pal-card h2')].map(
    (h) => h.textContent,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('what a pal is found by', () => {
  it('reads what is typed and what it matches the same way', () => {
    expect(tidy('  STREP  ')).toBe('strep');
    expect(tidy('strep\tthroat')).toBe('strep throat');
  });

  it('is her name and both halves of her species', () => {
    const scarlett = PALS.find((pal) => pal.id === 'scarlett');
    expect(searchKeys(scarlett)).toEqual(['scarlett', 'streptococcus', 'pyogenes']);
  });

  it('leaves out the asterisks that only mark italics', () => {
    // Sallie's species is written "*Salmonella* Typhi" (see game/italics.js).
    expect(SPECIES.sallie.scientific).toContain('*');
    expect(searchKeys(PALS.find((pal) => pal.id === 'sallie'))).toEqual([
      'sallie',
      'salmonella',
      'typhi',
    ]);
  });

  it('finds every pal by her own name', () => {
    for (const pal of PALS) {
      expect(palsMatching(PALS, pal.name).map((p) => p.id), pal.name).toContain(pal.id);
    }
  });

  it('finds every pal by every word of her species', () => {
    for (const pal of PALS) {
      for (const word of searchKeys(pal).slice(1)) {
        expect(palsMatching(PALS, word).map((p) => p.id), word).toContain(pal.id);
      }
    }
  });

  it('finds the pals of a disease by the half of the species it is named for', () => {
    expect(palsMatching(bySpecies(PALS), 'pneumoniae').map((p) => p.name)).toEqual([
      'Pearl',
      'Myra',
      'Penny',
    ]);
  });

  it('finds the pals of a genus nobody knows the names of', () => {
    expect(palsMatching(bySpecies(PALS), 'strep').map((p) => p.name)).toEqual(['Penny', 'Scarlett']);
  });

  it('is the pals filed under A when you type a, not every pal with an a in her', () => {
    const found = palsMatching(bySpecies(PALS), 'a');
    // Cutie, Mona and Goldie on acnes, aeruginosa and aureus, the other
    // three on their names.
    expect(found.map((p) => p.name)).toEqual(['Sandy', 'Ari', 'Astrid', 'Ana', 'Cutie', 'Mona', 'Goldie']);
    // Scarlett has four of them, and none of her words begins with one.
    expect(found.map((p) => p.id)).not.toContain('scarlett');
  });

  it('goes on the start of a word, not the middle of one', () => {
    // Scarlett is Streptococcus pyogenes, so this is in there twice over.
    expect(palsMatching(PALS, 'coccus')).toEqual([]);
    expect(palsMatching(PALS, 'carlett')).toEqual([]);
    expect(palsMatching(PALS, 'ogenes')).toEqual([]);
  });

  it('pays no attention to case or stray spaces', () => {
    expect(palsMatching(PALS, '  ScArLeTt ').map((p) => p.id)).toEqual(['scarlett']);
  });

  it('finds everyone when nothing is typed', () => {
    expect(palsMatching(PALS, '')).toHaveLength(PALS.length);
    expect(palsMatching(PALS, '   ')).toHaveLength(PALS.length);
  });
});

describe('the search box on the picker', () => {
  it('starts empty, with the pages as they were', async () => {
    await openPicker();
    expect(input().value).toBe('');
    expect(document.querySelector('.pal-search-clear').hidden).toBe(true);
    expect(count()).toBe('');
    expect(document.querySelector('.picker-results').hidden).toBe(true);
    expect(pager().hidden).toBe(false);
  });

  it('leaves only the pals that match, in one grid', async () => {
    await openPicker();
    type('strep');
    expect(showing()).toEqual(['Penny', 'Scarlett']);
    expect(count()).toBe(`2 of ${PALS.length} pals`);
    // Nothing left to page through while a search is on.
    expect(pager().hidden).toBe(true);
  });

  it('says so when nothing matches', async () => {
    await openPicker();
    type('zzz');
    expect(showing()).toEqual([]);
    expect(count()).toBe('No pals match. Search by name or species.');
  });

  it('keeps every pal in the page when one search narrows to another', async () => {
    // The matches are moved off their pages into the results grid, so the
    // cards a second search replaces are only there: dropping them leaves
    // them out of the document for good, and anything that looks a pal's
    // card up by hand (Compare sizes, the Gram stain) then finds nothing.
    await openPicker();
    const cards = () => document.querySelectorAll('.pal-card').length;
    expect(cards()).toBe(PALS.length);
    type('s');
    expect(cards()).toBe(PALS.length);
    type('bacillus');
    expect(cards()).toBe(PALS.length);
    // And every one of them still has her picture to be found by.
    for (const pal of PALS) {
      expect(document.querySelector(`.pal-icon.${pal.id} svg`), pal.id).not.toBeNull();
    }
  });

  it('keeps Compare sizes working after one search narrows to another', async () => {
    // Compare sizes looks each pal's card up by name and shrinks it. A card
    // that isn't in the page any more comes back null, which stops the loop
    // dead: the pals it hadn't reached yet are left at full size.
    await openPicker();
    type('s');
    type('bacillus');
    document.querySelector('.scale-btn').dispatchEvent(new window.Event('click', { bubbles: true }));
    // Every pal, not only the ones on screen: the loop has to get to the end.
    for (const pal of PALS) {
      const svg = document.querySelector(`.pal-icon.${pal.id} svg`);
      expect(svg, pal.id).not.toBeNull();
      expect(svg.style.transform, pal.id).not.toBe('');
    }
  });

  it('puts every pal back on her own page when the box is emptied', async () => {
    await openPicker();
    const before = [...document.querySelectorAll('.picker-grid[data-page] .pal-card')].map(
      (el) => el.href,
    );
    type('strep');
    type('');
    expect(
      [...document.querySelectorAll('.picker-grid[data-page] .pal-card')].map((el) => el.href),
    ).toEqual(before);
    expect(document.querySelector('.picker-results').children).toHaveLength(0);
    expect(pager().hidden).toBe(false);
  });

  it('comes back to the page you were reading', async () => {
    await openPicker();
    document.querySelector('.pager-more').click();
    const page2 = showing();
    type('strep');
    type('');
    expect(showing()).toEqual(page2);
  });

  it('offers a clear button only while there is something to clear', async () => {
    await openPicker();
    const clear = document.querySelector('.pal-search-clear');
    type('strep');
    expect(clear.hidden).toBe(false);
    clear.click();
    expect(input().value).toBe('');
    expect(clear.hidden).toBe(true);
    expect(showing()).toHaveLength(8);
    // The button it was on is gone, so the keyboard goes back to the field.
    expect(document.activeElement).toBe(input());
  });

  it('empties the box on Escape', async () => {
    await openPicker();
    type('strep');
    press('Escape');
    expect(input().value).toBe('');
    expect(showing()).toHaveLength(8);
  });

  it('leaves other keys alone', async () => {
    await openPicker();
    type('strep');
    press('a');
    expect(input().value).toBe('strep');
  });

  it('counts a search once a visit, however much is typed', async () => {
    await openPicker();
    type('s');
    type('st');
    type('str');
    expect(track.mock.calls.filter(([name]) => name === 'pal-search/used')).toHaveLength(1);
  });

  it('counts nothing until something is typed', async () => {
    await openPicker();
    expect(track).not.toHaveBeenCalled();
  });

  it('has a label of its own, not just the words inside it', async () => {
    await openPicker();
    const label = document.querySelector('label[for="pal-search"]');
    expect(label.textContent).toBe('Find your pal');
    expect(label.className).toBe('visually-hidden');
    expect(input().id).toBe('pal-search');
    // What it says to a screen reader and what it shows are the same words.
    expect(input().placeholder).toBe(label.textContent);
  });

  it('lets the field shrink, so the card still fits a 320px screen', () => {
    // The picker's page is laid out as a grid, which takes its smallest size
    // from what's inside it, and a text field claims about twenty characters.
    const css = file('styles.css');
    const rule = css.slice(css.indexOf('.pal-search-input {'), css.indexOf('}', css.indexOf('.pal-search-input {')));
    expect(rule).toContain('width: 100%;');
    expect(rule).toContain('min-width: 0;');
  });

  it('keeps the text at 16px, whatever size the box is', () => {
    // iOS Safari zooms the whole page in on a field with smaller text the
    // moment it's tapped, and never zooms back out.
    const css = file('styles.css');
    const rule = css.slice(css.indexOf('.pal-search-input {'), css.indexOf('}', css.indexOf('.pal-search-input {')));
    expect(rule).toContain('font-size: 1rem;');
  });

  // Everything in the picker's header that follows the search box in the
  // flow. Each of these was written when the search box wasn't there yet and
  // the heading was what they followed, so a negative top margin tucked them
  // up neatly. Now the same margin rides up over the box, or over the count
  // of how many pals matched.
  it.each([
    // The two buttons, once they come down off the corners onto a phone.
    ['@media (max-width: 760px) {\n  .picker-tools {', 'the buttons, on a phone'],
    // The captions under the buttons. On a computer the buttons are in the
    // card's corners (display: contents), so what these follow is the box.
    ['.scale-caption {', 'the Compare sizes caption'],
    ['.scope-caption {', 'the Gram stain caption'],
    // Once the stain is running its caption is gone, so the row of steps is
    // what sits under the box instead.
    ['.stain-steps {', 'the Gram stain steps'],
  ])('leaves room above %s, instead of riding up over the search box', (start) => {
    const css = file('styles.css');
    const at = css.indexOf(start);
    expect(at).toBeGreaterThan(-1);
    const rule = css.slice(at, css.indexOf('}', at));
    expect(rule).toMatch(/margin: [^-][^;]*;/);
  });

  it('says how many matched out loud', async () => {
    await openPicker();
    expect(document.querySelector('.pal-search-count').getAttribute('role')).toBe('status');
  });

  it("keeps a pal's colors when a search moves her card about", async () => {
    await openPicker();
    document.querySelector('.scope-btn').click();
    const stained = document.querySelector('.pal-icon.scarlett svg').outerHTML;
    type('strep');
    expect(document.querySelector('.pal-icon.scarlett svg').outerHTML).toBe(stained);
  });
});
