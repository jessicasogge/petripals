// @vitest-environment jsdom
// The pals' drawings (pals.js), and the pages that draw them: the home page,
// the picker, the mode page and the petri dish. The pages are loaded into
// jsdom, a simulated browser page.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SPECIES } from '../public/game/config.js';
import { plainText } from '../public/game/italics.js';
import { bySpecies, dishPal, HOME_PALS, homePal, inRandomOrder, PAGE_SIZE, palById, PALS, palTile, pickerPages, TILE_MICROMETERS, toScale, cellLength } from '../public/game/pals.js';

// (jsdom changes import.meta.url to a web address, so find files from the project folder.)
const file = (name) => readFileSync(resolve(process.cwd(), 'public', name), 'utf8');
const css = file('styles.css');
const IDS = PALS.map((pal) => pal.id);

// Open `page` at `search` and run `script` on it.
async function open(page, script, search = '') {
  const html = file(page);
  vi.stubGlobal('location', { search, href: `http://localhost/${page}${search}`, replace: vi.fn() });
  document.body.outerHTML = html.slice(html.indexOf('<body'), html.indexOf('</body>'));
  vi.resetModules();
  await import(`../public/${script}`);
}

afterEach(() => {
  vi.unstubAllGlobals();
  sessionStorage.clear();
});

describe('the pals', () => {
  it('are the same pals as in config.js, each once', () => {
    expect([...IDS].sort()).toEqual(Object.keys(SPECIES).sort());
    expect(new Set(IDS).size).toBe(IDS.length);
  });

  // Nothing in the code reads the README, so a pal can pass every other
  // test and still be missing from the list of who's in the game. Mirabelle
  // was, until this test went in.
  it('are each in the README table, with her species', () => {
    const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf8');
    // Her name, then the species cell without its italics. Some cells say
    // more after the species (Vera's "(VRE)"), so match only the start.
    const rows = new Map(
      [...readme.matchAll(/^\| \*\*(\w+)\*\* \| ([^|]+)\|/gm)]
        .map((m) => [m[1], m[2].replaceAll('*', '').trim()]),
    );
    for (const pal of PALS) {
      expect([...rows.keys()], pal.id).toContain(pal.name);
      expect(rows.get(pal.name), pal.id).toMatch(
        new RegExp(`^${plainText(SPECIES[pal.id].scientific)}\\b`),
      );
    }
  });

  it('splits into pages of eight for the picker (a tidy four-by-two), with the rest on the last page', () => {
    expect(PAGE_SIZE).toBe(8);
    const pages = pickerPages();
    expect(pages).toHaveLength(Math.ceil(PALS.length / PAGE_SIZE));
    for (const page of pages.slice(0, -1)) expect(page).toHaveLength(PAGE_SIZE);
    expect(pages.at(-1).length).toBeGreaterThan(0);
    expect(pages.at(-1).length).toBeLessThanOrEqual(PAGE_SIZE);
    expect(pages.flat()).toEqual(PALS);
    expect(pickerPages(['a', 'b', 'c', 'd', 'e'], 2)).toEqual([['a', 'b'], ['c', 'd'], ['e']]);
    expect(pickerPages(['a', 'b'], 2)).toEqual([['a', 'b']]);
  });

  it.each(PALS)('$id has a name and a description', (pal) => {
    expect(pal.name).toMatch(/^[A-Z][a-z]+$/);
    // Her species is in the description, so a screen reader says what she is.
    expect(pal.looks).toContain(plainText(SPECIES[pal.id].scientific).split(' ')[0]);
  });

  it.each(PALS)("$id's idle animation is in styles.css, and she has a tile color", (pal) => {
    expect(css).toMatch(new RegExp(`\\n\\.${pal.motion} \\{[^}]*animation:`));
    expect(SPECIES[pal.id].tile).toMatch(/^rgba\(\d+, \d+, \d+, (0|1|0?\.\d+)\)$/);
  });

  it.each(PALS)('$id is framed for every page', (pal) => {
    expect(Object.keys(pal.frames).sort()).toEqual(['dish', 'home', 'picker']);
    for (const box of Object.values(pal.frames)) {
      // x y width height, and square, since every page shows her in a square.
      const [, , w, h] = box.split(' ').map(Number);
      expect(box).toMatch(/^-?[\d.]+ -?[\d.]+ [\d.]+ [\d.]+$/);
      expect(w).toBe(h);
    }
  });

  it.each(PALS.filter((pal) => SPECIES[pal.id].kind === 'rod'))(
    "$id's face can be hidden (offspring rods are copies of her, without a face)",
    (pal) => {
      expect(palTile(pal).querySelector('.face')).not.toBeNull();
    },
  );

  it("the picker shows Sallie's genus in italics and her serovar upright", async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    const card = [...document.querySelectorAll('.pal-card')].find((c) => c.querySelector('h2').textContent === 'Sallie');
    const species = card.querySelector('.species');
    expect(species.textContent).toBe('Salmonella Typhi');
    expect([...species.querySelectorAll('i')].map((i) => i.textContent)).toEqual(['Salmonella']);
  });

  it("draws Elia's offspring a touch paler than the others'", () => {
    const rule = css.match(/\.pal-mover\.offspring \.dish-pal\[data-pal="elia"\] \{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(Number(rule[1].match(/opacity: ([\d.]+)/)[1])).toBeLessThan(1);
    // Her offspring are copies of her dish drawing, so they keep her id.
    expect(dishPal(palById('elia')).dataset.pal).toBe('elia');
  });

  it('are found by id, and nothing else is', () => {
    expect(palById('ana').name).toBe('Ana');
    expect(palById('toString')).toBeUndefined();
    expect(palById(null)).toBeUndefined();
  });
});

describe('her drawing', () => {
  const ana = palById('ana');

  it('is real SVG, not just text', () => {
    const svg = homePal(ana);
    expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(svg.querySelector('path').namespaceURI).toBe('http://www.w3.org/2000/svg');
  });

  it('on the home page, animates and says who she is', () => {
    const svg = homePal(ana);
    expect(svg.getAttribute('viewBox')).toBe(ana.frames.home);
    expect(svg.getAttribute('class')).toBe('pal bob');
    expect(svg.getAttribute('role')).toBe('img');
    expect(svg.getAttribute('aria-label')).toBe(`Ana, ${ana.looks}`);
  });

  it('on the home page, keeps Vi and Sallie a little smaller', () => {
    expect(homePal(palById('vi')).style.width).toBe('108px');
    expect(homePal(palById('sallie')).style.width).toBe('104px');
    expect(homePal(ana).style.width).toBe('');
  });

  it('on a tile, has her tile color and is hidden from screen readers', () => {
    const tile = palTile(ana);
    expect(tile.className).toBe('pal-icon ana');
    expect(tile.style.getPropertyValue('--tile')).toBe(SPECIES.ana.tile);
    expect(tile.firstChild.getAttribute('viewBox')).toBe(ana.frames.picker);
    expect(tile.firstChild.getAttribute('aria-hidden')).toBe('true');
  });

  it('in the dish, starts hidden and carries her id and name', () => {
    const svg = dishPal(ana);
    expect(svg.getAttribute('viewBox')).toBe(ana.frames.dish);
    expect(svg.getAttribute('class')).toBe('dish-pal bob');
    expect(svg.dataset).toMatchObject({ pal: 'ana', name: 'Ana' });
    expect(svg.hasAttribute('hidden')).toBe(true);
  });
});

describe('inRandomOrder', () => {
  it('keeps every pal, each once, and leaves PALS as it was', () => {
    const before = [...PALS];
    const order = inRandomOrder(PALS);
    expect(order).not.toBe(PALS);
    expect([...order].sort((a, b) => a.id.localeCompare(b.id))).toEqual(
      [...PALS].sort((a, b) => a.id.localeCompare(b.id)),
    );
    expect(PALS).toEqual(before);
  });

  it('can put any pal first', () => {
    // Over many shuffles, every pal leads at least once.
    const firsts = new Set();
    for (let i = 0; i < 500; i++) firsts.add(inRandomOrder(PALS)[0].id);
    expect(firsts.size).toBe(PALS.length);
  });

  it('follows the random numbers it is given', () => {
    expect(inRandomOrder(['a', 'b', 'c'], () => 0)).toEqual(['b', 'c', 'a']);
    expect(inRandomOrder(['a', 'b', 'c'], () => 0.99)).toEqual(['a', 'b', 'c']);
  });
});

describe('the pages', () => {
  it('home shows its full row of twelve pals, in order', async () => {
    await open('index.html', 'script.js');
    const labels = [...document.querySelectorAll('.friends svg')].map((s) => s.getAttribute('aria-label'));
    expect(labels).toEqual(HOME_PALS.map((pal) => `${pal.name}, ${pal.looks}`));
    expect(HOME_PALS.map((pal) => pal.id)).toEqual(
      ['terra', 'penny', 'vi', 'goldie', 'ana', 'lissie', 'scarlett', 'coco', 'mona', 'elia', 'ceres', 'sallie']);
  });

  it('the picker has a card for every pal, each once, and the whole card picks her', async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    const cards = [...document.querySelectorAll('.pal-card')];
    const names = cards.map((c) => c.querySelector('h2').textContent);
    expect([...names].sort()).toEqual(PALS.map((pal) => pal.name).sort());
    for (const card of cards) {
      const { id, name } = PALS.find((pal) => pal.name === card.querySelector('h2').textContent);
      expect(card.querySelector('.pal-icon').classList).toContain(id);
      // Her species, without Elia's "Doesn't stain well" note.
      const species = [...card.querySelector('.species').childNodes].filter((n) => !n.classList?.contains('stain-note'));
      expect(species.map((n) => n.textContent).join('')).toBe(plainText(SPECIES[id].scientific));
      expect(card.tagName).toBe('A');
      expect(card.getAttribute('href')).toBe(`./choose-mode.html?pal=${id}`);
      expect(card.textContent).toContain(name);
      expect(card.querySelector('a, button')).toBeNull(); // no Select button inside
    }
  });

  it('the picker puts two pals to a row on a phone, after the wider rules so they win', () => {
    const phone = css.indexOf('@media (max-width: 520px) {\n  .picker-shell:has(.picker-grid)');
    expect(phone).toBeGreaterThan(css.indexOf('\n.picker-grid .pal-card {'));
    expect(phone).toBeGreaterThan(css.indexOf('\n.picker-grid .pal-icon {'));
    expect(css.slice(phone, css.indexOf('\n}\n', phone))).toMatch(/flex-basis: calc\(\(100% - 0\.6rem\) \/ 2\)/);
  });

  it('the picker puts the pals in alphabetical order by species, then splits them into pages', async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    const grids = [...document.querySelectorAll('.picker-grid[data-page]')];
    const species = grids.flatMap((grid) => [...grid.querySelectorAll('.pal-card .species')]
      .map((p) => p.firstChild.textContent));
    expect(species).toEqual([...species].sort((a, b) => a.localeCompare(b)));
    const names = grids.map((grid) => [...grid.querySelectorAll('.pal-card h2')].map((h) => h.textContent));
    expect(names).toEqual(pickerPages(bySpecies(PALS)).map((page) => page.map((pal) => pal.name)));
    // The same order every visit.
    await open('pal-picker.html', 'game/pal-picker.js');
    expect([...document.querySelectorAll('.pal-card h2')].map((h) => h.textContent)).toEqual(names.flat());
  });

  it('sorts by species, ignoring italics markers, without changing the list it was given', () => {
    const order = bySpecies(PALS).map((pal) => SPECIES[pal.id].scientific.replaceAll('*', ''));
    expect(order[0]).toBe('Acinetobacter baumannii');
    expect(order).toContain('Salmonella Typhi');
    expect(order.indexOf('Salmonella Typhi')).toBeGreaterThan(order.indexOf('Pseudomonas aeruginosa'));
    expect(order.indexOf('Salmonella Typhi')).toBeLessThan(order.indexOf('Serratia marcescens'));
    expect(PALS.map((pal) => pal.id)[0]).toBe('terra'); // PALS itself is untouched
  });

  it('the picker shows one page at a time, with More pals and Back buttons between them', async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    const grids = [...document.querySelectorAll('.picker-grid[data-page]')];
    const back = document.querySelector('.pager-back');
    const more = document.querySelector('.pager-more');
    const showing = () => grids.filter((grid) => !grid.hidden).map((grid) => grid.dataset.page);
    const pages = pickerPages();
    expect(grids).toHaveLength(pages.length);
    expect(pages.length).toBeGreaterThan(1); // (this test needs more than one page)
    expect(document.querySelector('.picker-pager').hidden).toBe(false);

    // Opens on the first page, with only More pals to press.
    expect(showing()).toEqual(['1']);
    expect(back.hidden).toBe(true);
    expect(more.hidden).toBe(false);
    expect(more.tagName).toBe('BUTTON');

    // More pals all the way to the last page, which has whoever is left over.
    for (let page = 2; page <= pages.length; page++) {
      more.click();
      expect(showing()).toEqual([String(page)]);
      expect(back.hidden).toBe(false);
    }
    expect(grids.at(-1).querySelectorAll('.pal-card')).toHaveLength(pages.at(-1).length);
    expect(more.hidden).toBe(true);
    expect(document.activeElement).toBe(back); // the keyboard stays on the pager
    // Back to the first page.
    for (let page = pages.length - 1; page > 1; page--) back.click();

    back.click();
    expect(showing()).toEqual(['1']);
    expect(back.hidden).toBe(true);
    expect(document.activeElement).toBe(more);
  });

  it('the picker remembers the page you were on, so coming back opens it there', async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    document.querySelector('.pager-more').click();
    // Pick a pal on page 2, then come back.
    await open('pal-picker.html', 'game/pal-picker.js');
    const showing = () => [...document.querySelectorAll('.picker-grid')].filter((grid) => !grid.hidden).map((grid) => grid.dataset.page);
    expect(showing()).toEqual(['2']);
    expect(document.querySelector('.pager-back').hidden).toBe(false);
    // Back to page 1, and it remembers that too.
    document.querySelector('.pager-back').click();
    await open('pal-picker.html', 'game/pal-picker.js');
    expect(showing()).toEqual(['1']);
  });

  it('forgets the page once you go back to the home page, so starting again starts at page one', async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    document.querySelector('.pager-more').click();
    expect(sessionStorage.getItem('petripals-picker-page')).toBe('1');
    // Home, by whichever route: the page is forgotten on the way in, and
    // again on pageshow, for a Back button that restores the page as it was.
    await open('index.html', 'script.js');
    expect(sessionStorage.getItem('petripals-picker-page')).toBeNull();
    sessionStorage.setItem('petripals-picker-page', '1');
    window.dispatchEvent(new window.Event('pageshow'));
    expect(sessionStorage.getItem('petripals-picker-page')).toBeNull();
    // So Start opens the picker at page one.
    await open('pal-picker.html', 'game/pal-picker.js');
    expect(document.querySelector('.picker-grid[data-page="1"]').hidden).toBe(false);
  });

  it.each([['a page that no longer exists', '99'], ['a garbled page', 'two'], ['a negative page', '-1']])(
    'the picker opens page one for %s',
    async (_, saved) => {
      sessionStorage.setItem('petripals-picker-page', saved);
      await open('pal-picker.html', 'game/pal-picker.js');
      expect(document.querySelector('.picker-grid[data-page="1"]').hidden).toBe(false);
    },
  );

  it('the picker still works with no storage, opening page one', async () => {
    const broken = () => {
      throw new Error('no storage');
    };
    vi.stubGlobal('sessionStorage', { getItem: broken, setItem: broken, clear() {} });
    await open('pal-picker.html', 'game/pal-picker.js');
    expect(document.querySelector('.picker-grid[data-page="1"]').hidden).toBe(false);
    document.querySelector('.pager-more').click();
    expect(document.querySelector('.picker-grid[data-page="2"]').hidden).toBe(false);
  });

  it("the picker's microscope button stains the pals on every page, and they stay stained across pages", async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    document.querySelector('.scope-btn').click();
    document.querySelector('.pager-more').click();
    const second = document.querySelector('.picker-grid[data-page="2"] .pal-icon svg');
    expect(second.querySelector('[style*="fill"]')).not.toBeNull();
    document.querySelector('.scope-btn').click();
    expect(second.querySelector('[style*="fill"]')).toBeNull();
  });

  it("keeps a short page's pals in the middle, and hides pages that aren't showing", () => {
    expect(css).toMatch(/\n\.picker-grid \{[^}]*justify-content: center;/);
    expect(css).toMatch(/\n\.picker-grid\[hidden\] \{\s*display: none;/);
  });

  it("the picker's microscope button shows every pal in her Gram stain color, and back", async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    const shell = document.querySelector('.picker-shell');
    const button = document.querySelector('.scope-btn');
    const caption = document.querySelector('.scope-caption');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(caption.hidden).toBe(true);
    expect(shell.classList.contains('stained')).toBe(false);

    button.click();
    expect(shell.classList.contains('stained')).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toContain('Back to color');
    expect(caption.hidden).toBe(false);

    button.click();
    expect(shell.classList.contains('stained')).toBe(false);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.textContent).toContain('Gram stain');
    expect(caption.hidden).toBe(true);
  });

  it("marks each pal's tile with her Gram stain, and faint ones (Elia, Marina) with a note", async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    for (const card of document.querySelectorAll('.pal-card')) {
      const tile = card.querySelector('.pal-icon');
      const id = IDS.find((pal) => tile.classList.contains(pal));
      expect(tile.classList.contains(`gram-${SPECIES[id].gram}`), id).toBe(true);
      const faint = Boolean(SPECIES[id].faintStain);
      expect(tile.classList.contains('faint-stain'), id).toBe(faint);
      const note = card.querySelector('.stain-note');
      expect(Boolean(note), id).toBe(faint);
    }
    expect(document.querySelector('.stain-note').textContent).toBe("Doesn't stain well");
  });

  it("fades the picker's pals between colors, without filters (which flash rainbow)", () => {
    expect(css).toMatch(/\.pal-icon svg \* \{\s*transition: fill [^;]+, stroke [^;]+;/);
    expect(css).not.toMatch(/hue-rotate/);
    // The note under Elia only shows in microscope mode.
    expect(css).toMatch(/\n\.stain-note \{\s*display: none;/);
    expect(css).toMatch(/\n\.stained \.stain-note \{\s*display: block;/);
  });

  it("the picker's Compare sizes button shrinks the pals to their sizes relative to each other, and back", async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    const shell = document.querySelector('.picker-shell');
    const button = document.querySelector('.scale-btn');
    const caption = document.querySelector('.scale-caption');
    const svg = (id) => document.querySelector(`.pal-icon.${id} svg`);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(caption.hidden).toBe(true);
    expect(svg('frannie').style.transform).toBe('');

    button.click();
    expect(shell.classList.contains('to-scale')).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.textContent).toContain('Full size');
    expect(caption.hidden).toBe(false);
    for (const pal of PALS) {
      expect(svg(pal.id).style.transform, pal.id).toContain(`scale(${toScale(pal).scale})`);
    }
    // Her real length shows under her name.
    // One cell's length: Ari's picture is a string of cells.
    const note = (id) => svg(id).closest('.pal-card').querySelector('.size-note').textContent;
    expect(note('ari')).toBe('~3.5 µm');
    expect(note('colette')).toBe('~2.5 µm');
    // Sized by her cell body, not her stalks or capsule.
    expect(note('astrid')).toBe('~1.5 µm');
    expect(note('pearl')).toBe('~2 µm');
    expect(note('nova')).toBe('~15 µm filament');
    // A pal whose picture shows several cells shows just one, with her face.
    expect(svg('ari').querySelectorAll('circle[r="24"]')).toHaveLength(1);
    expect(svg('ari').querySelector('.face')).not.toBeNull();
    expect(svg('ari').querySelectorAll('circle[stroke-width="5"]')).toHaveLength(0); // no heterocyst

    // It works stained too, and turning it off leaves the stain alone.
    document.querySelector('.scope-btn').click();
    button.click();
    expect(shell.classList.contains('to-scale')).toBe(false);
    expect(shell.classList.contains('stained')).toBe(true);
    expect(button.textContent).toContain('Compare sizes');
    expect(caption.hidden).toBe(true);
    expect(svg('frannie').style.transform).toBe('');
    expect(svg('frannie').style.transformOrigin).toBe('');
    // Ari's whole string is back, still stained.
    expect(svg('ari').querySelectorAll('circle[stroke-width="5"]')).toHaveLength(1);
    expect(svg('ari').querySelector('[style*="fill"]')).not.toBeNull();
  });

  it('stains the one-cell drawings too, when Gram stain is on first', async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    document.querySelector('.scope-btn').click();
    document.querySelector('.scale-btn').click();
    expect(document.querySelector('.pal-icon.penny svg [style*="fill"]')).not.toBeNull();
  });

  it("shows the sizes only in Compare sizes mode, and moves smoothly unless you've asked for less motion", () => {
    expect(css).toMatch(/\n\.size-note \{\s*display: none;/);
    expect(css).toMatch(/\n\.to-scale \.size-note \{\s*display: block;/);
    expect(css).toMatch(/\n\.pal-icon svg \{\s*transition: transform/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\.pal-icon svg,\s*\.pal-icon svg \* \{\s*transition: none;/);
  });

  it('turning microscope mode on stains the pals, and off puts their colors back', async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    document.querySelector('.scope-btn').click();
    expect(document.querySelector('.pal-icon.vi svg [style*="fill"]')).not.toBeNull();
    document.querySelector('.scope-btn').click();
    expect(document.querySelector('.pal-icon.vi svg [style*="fill"]')).toBeNull();
  });

  it('is just for the picker: the picker always opens in color, and the mode page never stains', async () => {
    await open('pal-picker.html', 'game/pal-picker.js');
    document.querySelector('.scope-btn').click();
    await open('pal-picker.html', 'game/pal-picker.js');
    expect(document.querySelector('.picker-shell').classList.contains('stained')).toBe(false);
    await open('choose-mode.html', 'game/choose-mode.js', '?pal=goldie');
    expect(document.querySelector('.mode-pal svg [style*="fill"]')).toBeNull();
  });

  it('the mode page shows the pal picked, with her name in her color', async () => {
    await open('choose-mode.html', 'game/choose-mode.js', '?pal=coco');
    expect(document.querySelector('.mode-pal .pal-icon').classList).toContain('coco');
    const name = document.querySelector('.mode-pal-name');
    expect(name.textContent).toBe('Coco');
    const expected = document.createElement('span');
    expected.style.color = SPECIES.coco.color;
    expect(name.style.color).toBe(expected.style.color);
    expect(document.title).toBe('PetriPals | Coco | Choose a Mode');
    expect(document.querySelector('.mode-mixed').getAttribute('href')).toBe('./choose-rivals.html?pal=coco');
  });

  it('the mode page makes each game a whole card to tap, with no button', async () => {
    await open('choose-mode.html', 'game/choose-mode.js', '?pal=coco');
    const cards = [...document.querySelectorAll('.mode-card')];
    expect(cards.map((card) => card.tagName)).toEqual(['A', 'A', 'A', 'A']);
    expect(cards.map((card) => card.getAttribute('href'))).toEqual([
      './petri-dish.html?pal=coco', './choose-rivals.html?pal=coco', './petri-dish.html?pal=coco&mode=tumble',
      './petri-dish.html?pal=coco&mode=phage']);
    for (const card of cards) expect(card.querySelector('a, button')).toBeNull();
  });

  it.each(Object.keys(SPECIES))('the mode page links %s to Petri Picnic', async (id) => {
    await open('choose-mode.html', 'game/choose-mode.js', `?pal=${id}`);
    expect(document.querySelector('.mode-tumble').getAttribute('href')).toBe(`./petri-dish.html?pal=${id}&mode=tumble`);
  });

  it.each(Object.keys(SPECIES))('the mode page links %s to Phage Attack', async (id) => {
    await open('choose-mode.html', 'game/choose-mode.js', `?pal=${id}`);
    expect(document.querySelector('.mode-phage').getAttribute('href')).toBe(`./petri-dish.html?pal=${id}&mode=phage`);
  });

  it('the mode page sends an unknown pal back to the picker', async () => {
    await open('choose-mode.html', 'game/choose-mode.js', '?pal=nobody');
    expect(location.replace).toHaveBeenCalledWith('./pal-picker.html');
    expect(document.querySelector('.mode-pal').children).toHaveLength(0);
  });

  it("the pages don't draw any pals by hand", () => {
    for (const page of ['index.html', 'pal-picker.html', 'choose-mode.html', 'choose-rivals.html', 'petri-dish.html']) {
      expect(file(page), page).not.toContain('<svg');
    }
  });
});

// The pals drawn with a flagellum (or several) that wiggles.
const SWIMMERS = PALS.filter((pal) => pal.art.includes('class="flagellum"')).map((pal) => pal.id);

describe("Ivy, who can't swim", () => {
  it('has no flagella, and her chain curls up at the end like a vine', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('ivy').art;
    expect(svg.querySelector('.flagellum')).toBeNull();
    const angles = [...svg.querySelectorAll(':scope > g[transform^="rotate"]')].map((g) => Number(g.getAttribute('transform').match(/rotate\((-?[\d.]+)/)[1]));
    expect(angles).toHaveLength(5); // five rods end to end
    expect(Math.min(...angles.slice(-2))).toBeLessThan(-45); // the last ones turn up
  });
});

describe('Nova, a branching filament', () => {
  const art = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('nova').art;
    return svg;
  };

  it("has no flagella, since Nocardia can't swim", () => {
    expect(art().querySelector('.flagellum')).toBeNull();
  });

  it('branches far more than Ana, who splits once into a Y, and draws her outline and fill along the same paths', () => {
    const svg = art();
    const outline = svg.querySelectorAll('g[stroke-width="18"] path');
    const fill = svg.querySelectorAll('g[stroke-width="10"] path');
    expect(outline.length).toBeGreaterThan(8);
    expect([...fill].map((p) => p.getAttribute('d'))).toEqual([...outline].map((p) => p.getAttribute('d')));
  });

  it('has beads along her filaments', () => {
    expect(art().querySelectorAll('circle[r="3"]').length).toBeGreaterThanOrEqual(6);
  });
});

describe('Astrid, with two stalks', () => {
  it('has two stalks from her sides near her back end, a holdfast, and her swarmer tail hidden', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('astrid').art;
    const stalked = svg.querySelector('.stalked');
    const ends = [...stalked.querySelectorAll('path')].map((p) => p.getAttribute('d').match(/L([\d.]+) ([\d.]+)/).slice(1).map(Number));
    expect(ends.some(([, y]) => y < 60)).toBe(true); // one up
    expect(ends.some(([, y]) => y > 140)).toBe(true); // one down
    expect(stalked.querySelector('ellipse')).not.toBeNull(); // the holdfast
    expect(svg.querySelector('.swarmer').getAttribute('display')).toBe('none');
  });
});

describe('Electra, covered in nanowires', () => {
  afterEach(() => vi.unstubAllGlobals());
  const art = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('electra').art;
    return svg;
  };
  const points = (path) => path.getAttribute('d').match(/-?[\d.]+/g).map(Number);
  const wires = (svg) => [...svg.querySelectorAll('path[stroke-width="2.6"]')];

  it('has no flagella, just 16 nanowires, all the same length', () => {
    const svg = art();
    expect(svg.querySelector('.flagellum')).toBeNull();
    expect(wires(svg)).toHaveLength(16);
    const reach = wires(svg).map((wire) => {
      const [x0, y0, ...rest] = points(wire);
      return Math.hypot(rest.at(-2) - x0, rest.at(-1) - y0);
    });
    expect(Math.max(...reach) - Math.min(...reach)).toBeLessThan(1);
  });

  it('spreads them evenly all the way around her, not just on one side', () => {
    const angles = wires(art()).map((wire) => {
      const [x0, y0] = points(wire);
      return Math.atan2(y0 - 102, x0 - 100); // from the middle of her rod
    });
    const sorted = angles.sort((a, b) => a - b);
    const gaps = sorted.map((a, i) => (sorted[i + 1] ?? sorted[0] + 2 * Math.PI) - a);
    expect(Math.max(...gaps)).toBeLessThan(Math.PI / 3); // no bare side
  });

  it('gives each wire a burst along it and a spark at its tip, flashing in turn out to the tip', () => {
    const svg = art();
    expect(svg.querySelectorAll('.burst')).toHaveLength(16);
    expect(svg.querySelectorAll('.spark')).toHaveLength(16);
    expect(svg.querySelector('.burst animate').getAttribute('begin')).toBe('0s');
    expect(svg.querySelector('.spark animate').getAttribute('begin')).toBe('0.3s');
  });

  it('flashes on the home page and in the dish, but holds still on the picker', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    const electra = palById('electra');
    expect(homePal(electra).querySelector('.spark animate')).not.toBeNull();
    expect(dishPal(electra).querySelector('.spark animate')).not.toBeNull();
    expect(palTile(electra).querySelector('.spark animate')).toBeNull();
  });

  it('shows only the tip sparks on a small tile, so the wires stay clear', () => {
    expect(css).toMatch(/\n\.pal-icon \.burst \{[^}]*display: none/);
  });
});

describe('Pearl, in her capsule', () => {
  const art = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('pearl').art;
    return svg;
  };

  it('gets a softer teal glow when she\'s the player, since it traces her whole capsule', () => {
    // She shares the rule with Indie, whose capsule is just as big.
    const rule = css.match(/[^{}]*\[data-pal="pearl"\][^{}]*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/drop-shadow\(0 0 4px rgba\(15, 118, 110, 0\.28\)\)/);
  });

  it("has no flagella, since Klebsiella can't swim", () => {
    expect(art().querySelector('.flagellum')).toBeNull();
    expect(SWIMMERS).not.toContain('pearl');
  });

  it('has a see-through capsule all around her rod', () => {
    const svg = art();
    const capsule = svg.querySelector('ellipse[fill="#ffffff"]');
    const rod = svg.querySelector('rect');
    expect(Number(capsule.getAttribute('fill-opacity'))).toBeLessThan(1);
    const [cx, rx] = ['cx', 'rx'].map((k) => Number(capsule.getAttribute(k)));
    const [x, w] = ['x', 'width'].map((k) => Number(rod.getAttribute(k)));
    expect(cx - rx).toBeLessThan(x);
    expect(cx + rx).toBeGreaterThan(x + w);
  });

  it('has lots of tiny, still pili all around her, inside her capsule', () => {
    const pili = [...art().querySelectorAll('.pilus')];
    expect(pili.length).toBeGreaterThanOrEqual(20);
    for (const pilus of pili) {
      const [x, y, dx, dy] = pilus.getAttribute('d').match(/-?[\d.]+/g).map(Number);
      expect(Math.hypot(dx, dy)).toBeLessThan(10); // tiny
      const [ex, ey] = [x + dx - 100, y + dy - 100];
      expect((ex * ex) / (70 * 70) + (ey * ey) / (45 * 45)).toBeLessThan(1); // inside her capsule
    }
    expect(art().querySelector('.pilus animate')).toBeNull();
    expect(pili.some((p) => p.getAttribute('d').includes('l0.0 -'))).toBe(true); // up
    expect(pili.some((p) => p.getAttribute('d').includes('l0.0 6'))).toBe(true); // down
  });
});

describe('Indie, Pearl\'s sister species', () => {
  const art = (id = 'indie') => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById(id).art;
    return svg;
  };

  it("has no flagella, since Klebsiella can't swim", () => {
    expect(art().querySelector('.flagellum')).toBeNull();
    expect(SWIMMERS).not.toContain('indie');
  });

  it('has a see-through capsule all around her rod, built like Pearl\'s', () => {
    const svg = art();
    const capsule = svg.querySelector('ellipse[fill="#ffffff"]');
    const rod = svg.querySelector('rect');
    expect(Number(capsule.getAttribute('fill-opacity'))).toBeLessThan(1);
    const [cx, rx] = ['cx', 'rx'].map((k) => Number(capsule.getAttribute(k)));
    const [x, w] = ['x', 'width'].map((k) => Number(rod.getAttribute(k)));
    expect(cx - rx).toBeLessThan(x);
    expect(cx + rx).toBeGreaterThan(x + w);
  });

  it('has still pili all around her, inside her capsule, the same as Pearl', () => {
    const pili = [...art().querySelectorAll('.pilus')];
    expect(pili.length).toBeGreaterThanOrEqual(20);
    for (const pilus of pili) {
      const [x, y, dx, dy] = pilus.getAttribute('d').match(/-?[\d.]+/g).map(Number);
      expect(Math.hypot(dx, dy)).toBeLessThan(10); // tiny
      const [ex, ey] = [x + dx - 100, y + dy - 100];
      expect((ex * ex) / (72 * 72) + (ey * ey) / (46 * 46)).toBeLessThan(1); // inside her capsule
    }
    expect(art().querySelector('.pilus animate')).toBeNull();
  });

  it("draws her rod a little longer than Pearl's, as her species runs", () => {
    const rod = (id) => {
      const r = art(id).querySelector('rect');
      return ['width', 'height'].map((k) => Number(r.getAttribute(k)));
    };
    const [hers, herHeight] = rod('indie');
    const [pearls, pearlHeight] = rod('pearl');
    expect(hers).toBeGreaterThan(pearls);
    // Longer, not a different shape: she's still a short, plump rod.
    expect(hers / herHeight).toBeLessThan((pearls / pearlHeight) * 1.15);
  });

  it("gets the same softened glow as Pearl, since her capsule is just as big", () => {
    const rule = css.match(/[^{}]*\[data-pal="indie"\][^{}]*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule[1]).toMatch(/drop-shadow\(0 0 4px rgba\(15, 118, 110, 0\.28\)\)/);
  });
});

describe('Sandy, a pair on a dry bench', () => {
  const art = (key = 'art') => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('sandy')[key];
    return svg;
  };

  it("has no flagella, since Acinetobacter can't swim", () => {
    expect(art().querySelector('.flagellum')).toBeNull();
    expect(SWIMMERS).not.toContain('sandy');
  });

  it('is drawn as two cells, and compares as one of them', () => {
    // Each cell is drawn twice, filled and then outlined, so count places.
    const cells = (key) => new Set([...art(key).querySelectorAll('rect')].map((r) => r.getAttribute('x')));
    expect(cells('art').size).toBe(2);
    expect(cells('cellArt').size).toBe(1);
    // That cell is the one with her face, so it sits inside her picture.
    const [cx0, , cx1] = [0, 1, 2].map((i) => palById('sandy').cellBox[i]);
    const [bx0, , bx1] = [0, 1, 2].map((i) => palById('sandy').bodyBox[i]);
    expect(cx0).toBeGreaterThanOrEqual(bx0);
    expect(cx1).toBeLessThanOrEqual(bx1);
  });

  it('has short, still pili all round the pair, not just one cell', () => {
    const pili = [...art().querySelectorAll('path[d^="M"]')]
      .filter((p) => /^M[\d.]+ [\d.]+ l/.test(p.getAttribute('d')));
    expect(pili.length).toBeGreaterThanOrEqual(20);
    const xs = pili.map((p) => Number(p.getAttribute('d').match(/^M([\d.]+)/)[1]));
    // Some out past each end of the pair, so they go round the whole of her.
    expect(Math.min(...xs)).toBeLessThan(40);
    expect(Math.max(...xs)).toBeGreaterThan(160);
    expect(art().querySelector('.pilus animate')).toBeNull();
  });

  it('starts every hair on a cell, not out in the gap at her waist', () => {
    // Each cell is a stadium, so a hair on her outline sits 32 from the
    // segment between its cap centers. One ring round the pair missed that.
    const onOutline = ([x, y], cx) => {
      const along = Math.max(Math.abs(x - cx) - 8, 0);
      return Math.abs(Math.hypot(along, y - 100) - 32) < 1.5;
    };
    const starts = [...art().querySelectorAll('.pilus')]
      .map((p) => p.getAttribute('d').match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number));
    expect(starts.length).toBeGreaterThan(0);
    for (const start of starts) {
      expect(onOutline(start, 63) || onOutline(start, 137), String(start)).toBe(true);
    }
  });
});

describe('Elizabeth, a long slender rod', () => {
  const art = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('elizabeth').art;
    return svg;
  };

  it("has no flagella, since Elizabethkingia can't swim", () => {
    expect(art().querySelector('.flagellum')).toBeNull();
    expect(SWIMMERS).not.toContain('elizabeth');
  });

  it('keeps her shine inside her outline, not running into it', () => {
    // A streak here used to overlap the brown stroke. Her shine is two dots
    // now, and they have to clear it too: she is 38 thick, so there is not
    // much room between her outline and her face.
    const rod = art().querySelector('rect');
    const [ry, rh, rw] = ['y', 'height', 'stroke-width'].map((a) => Number(rod.getAttribute(a)));
    const inner = (rh - rw) / 2; // half her height, inside the outline
    const dots = [...art().querySelectorAll('circle[fill="#fffaf0"]')];
    expect(dots).toHaveLength(2);
    for (const dot of dots) {
      const [cx, cy, r] = ['cx', 'cy', 'r'].map((a) => Number(dot.getAttribute(a)));
      // Distance out from her spine, which runs between the two cap centers.
      const along = Math.max(Math.abs(cx - 100) - (160 / 2 - rh / 2), 0);
      const out = Math.hypot(along, cy - (ry + rh / 2));
      expect(out + r, `dot at ${cx},${cy}`).toBeLessThanOrEqual(inner);
    }
  });

  it('collides as the shape she is drawn, not as a plump rod', () => {
    // Her `body` circles are what the dish tests against a zone edge, so
    // they have to follow the drawing: once 1.7x too fat, she bumped things
    // she hadn't reached.
    const pal = palById('elizabeth');
    const [vx, vy, vw] = pal.frames.dish.split(' ').map(Number);
    const [x0, y0, x1, y1] = pal.bodyBox;
    const half = (lo, hi, origin) => [(lo - origin - vw / 2) / vw, (hi - origin - vw / 2) / vw];
    const [left, right] = half(x0, x1, vx);
    const [top, bottom] = half(y0, y1, vy);
    const { body } = SPECIES.elizabeth;
    const spread = (i) => [Math.min(...body.map((c) => c[i] - c[2])), Math.max(...body.map((c) => c[i] + c[2]))];
    expect(spread(0)).toEqual([expect.closeTo(left, 3), expect.closeTo(right, 3)]);
    expect(spread(1)).toEqual([expect.closeTo(top, 3), expect.closeTo(bottom, 3)]);
    // Close enough spaced that her edge doesn't scallop between them.
    const gaps = body.slice(1).map((c, i) => c[0] - body[i][0]);
    for (const gap of gaps) expect(gap).toBeLessThan(body[0][2]);
  });

  it('is drawn long and thin, not as a plump coccobacillus', () => {
    // Half a micrometer wide and several long. Drawn stubby she reads as a
    // bread roll, and crowds the other yellow rods.
    const rod = art().querySelector('rect');
    const [w, h] = ['width', 'height'].map((a) => Number(rod.getAttribute(a)));
    expect(w / h).toBeGreaterThanOrEqual(3.5);
    // Rounded ends, not square ones: the radius is half her width.
    expect(Number(rod.getAttribute('rx'))).toBeCloseTo(h / 2, 0);
  });
});

describe('Frannie, with bunny ears', () => {
  const art = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('frannie').art;
    return svg;
  };

  it("has no flagella, since Francisella tularensis can't swim", () => {
    expect(art().querySelector('.flagellum')).toBeNull();
    expect(SWIMMERS).not.toContain('frannie');
  });

  it('has two ears on top of her rod, each with a pink middle', () => {
    const svg = art();
    const rod = svg.querySelector('rect');
    const top = Number(rod.getAttribute('y'));
    const ears = [...svg.querySelectorAll(':scope > g[transform^="rotate"]')];
    expect(ears).toHaveLength(2);
    for (const ear of ears) {
      const [outer, middle] = ear.querySelectorAll('ellipse');
      expect(Number(outer.getAttribute('cy')) - Number(outer.getAttribute('ry'))).toBeLessThan(top); // sticks up
      expect(Number(outer.getAttribute('cy')) + Number(outer.getAttribute('ry'))).toBeGreaterThan(top); // tucked behind her rod
      expect(Number(middle.getAttribute('rx'))).toBeLessThan(Number(outer.getAttribute('rx')));
      expect(middle.getAttribute('fill')).not.toBe(outer.getAttribute('fill'));
    }
    // Behind her rod, so it covers their bases.
    expect([...svg.children].indexOf(ears[1])).toBeLessThan([...svg.children].indexOf(rod));
  });

  it('is all one color, outside her face', () => {
    const svg = art();
    expect(svg.querySelector('rect').getAttribute('fill')).toBe('#ffb8a3');
    for (const ear of svg.querySelectorAll(':scope > g[transform^="rotate"] ellipse:first-child')) {
      expect(ear.getAttribute('fill')).toBe('#ffb8a3');
    }
  });

  it('is framed roomy, so she looks small', () => {
    const width = (box) => Number(box.split(' ')[2]);
    const frannie = palById('frannie');
    expect(width(frannie.frames.dish)).toBeGreaterThan(width(palById('coco').frames.dish));
    expect(width(frannie.frames.picker)).toBeLessThan(200);
  });
});

describe('comparing sizes', () => {
  // Her body in what Compare sizes shows: one cell, or her whole picture.
  const length = (pal) => {
    const [x0, y0, x1, y1] = pal.cellBox ?? pal.bodyBox;
    return Math.max(x1 - x0, y1 - y0);
  };
  // How long that comes out on her tile, as a fraction of her picture's square.
  const onTile = (pal) => (length(pal) * toScale(pal).scale) / Number(pal.frames.picker.split(' ')[2]);

  it('gives every pal her body box, inside her drawing', () => {
    for (const pal of PALS) {
      for (const box of [pal.bodyBox, pal.cellBox].filter(Boolean)) {
        const [x0, y0, x1, y1] = box;
        expect(x1, pal.id).toBeGreaterThan(x0);
        expect(y1, pal.id).toBeGreaterThan(y0);
        for (const v of box) expect(Math.abs(v), pal.id).toBeLessThanOrEqual(210);
      }
    }
  });

  it('has a one-cell drawing for exactly the pals whose pictures show several cells', () => {
    const withCell = PALS.filter((pal) => pal.cellArt).map((pal) => pal.id).sort();
    expect(withCell).toEqual(['ari', 'ceres', 'cora', 'dina', 'goldie', 'ivy', 'nessa', 'penny', 'sandy', 'scarlett', 'vera']);
    for (const pal of PALS.filter((p) => p.cellArt)) {
      expect(pal.cellBox, pal.id).toHaveLength(4);
      // Her face comes along, so she's still her.
      expect(pal.cellArt, pal.id).toContain('class="face"');
    }
  });

  it('draws one cell of each pal at its real length on a tile TILE_MICROMETERS across', () => {
    for (const pal of PALS) {
      expect(onTile(pal), pal.id).toBeCloseTo(cellLength(pal) / TILE_MICROMETERS, 5);
    }
    expect(cellLength(palById('ari'))).toBe(SPECIES.ari.cellMicrometers);
    expect(cellLength(palById('colette'))).toBe(SPECIES.colette.micrometers);
  });

  it('lets Elia and Nova, the longest, nearly fill their tiles, and shrinks everyone else', () => {
    const most = Math.max(...PALS.map(cellLength));
    const longest = PALS.filter((pal) => cellLength(pal) === most).map((pal) => pal.id).sort();
    expect(longest).toEqual(['elia', 'nova']);
    for (const id of longest) {
      // A picture's square is 5/6 of her tile (80px of 96, 60 of 72 on a
      // phone), so she spills past it into the margin but stays on her tile.
      expect(onTile(palById(id)) * (5 / 6), id).toBeGreaterThan(0.9);
      expect(onTile(palById(id)) * (5 / 6), id).toBeLessThan(1);
    }
    // Everyone else is shorter, so stays well inside her tile.
    for (const pal of PALS) {
      if (!longest.includes(pal.id)) expect(onTile(pal) * (5 / 6), pal.id).toBeLessThan(0.9);
    }
  });

  it("sizes Astrid, Pearl and Indie by their cell bodies, inside their stalks and capsules", () => {
    for (const id of ['astrid', 'pearl', 'indie']) {
      const pal = palById(id);
      const [cx0, cy0, cx1, cy1] = pal.cellBox;
      const [bx0, by0, bx1, by1] = pal.bodyBox;
      expect(cx0, id).toBeGreaterThanOrEqual(bx0);
      expect(cy0, id).toBeGreaterThanOrEqual(by0);
      expect(cx1, id).toBeLessThanOrEqual(bx1);
      expect(cy1, id).toBeLessThanOrEqual(by1);
      expect(pal.cellArt, id).toBeUndefined(); // her whole picture still shows
    }
  });

  it("shrinks her around her body's center", () => {
    const { x, y } = toScale(palById('colette'));
    expect(x).toBeCloseTo(0.5, 2);
    expect(y).toBeCloseTo(0.5, 2);
  });
});

describe('wiggly flagella', () => {

  // One pal at a time, so adding a pal doesn't mean editing a list here.
  it.each(['astrid', 'colette', 'diffany', 'hallie', 'kiki', 'lissie', 'mirabelle', 'mona', 'sallie', 'sara', 'terra', 'vi'])(
    '%s swims with flagella, so she has wiggling tails (Astrid on her swarmers)',
    (id) => expect(SWIMMERS).toContain(id),
  );
  it.each(['goldie', 'scarlett', 'penny', 'coco', 'ana', 'ivy', 'nova', 'pearl', 'indie', 'frannie', 'electra', 'dina', 'ari', 'marina', 'bree', 'nessa', 'cora', 'myra', 'cleo', 'vera', 'sandy', 'elia', 'ceres', 'elizabeth'])(
    "%s has no wiggling tails (Elia's flagella are inside her; the others can't swim, or Ceres's are left off)",
    (id) => expect(SWIMMERS).not.toContain(id),
  );

  it('gives Sallie flagella all over her body (peritrichous), each wiggling at its own speed', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('sallie').art;
    const flagella = [...svg.querySelectorAll('.flagellum')];
    expect(flagella.length).toBeGreaterThanOrEqual(6);
    // Some above her, some below, and one at each end.
    const starts = flagella.map((f) => f.getAttribute('d').match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number));
    expect(starts.some(([, y]) => y < 80)).toBe(true);
    expect(starts.some(([, y]) => y > 120)).toBe(true);
    expect(starts.some(([x]) => x <= 40)).toBe(true);
    expect(starts.some(([x]) => x >= 160)).toBe(true);
    const speeds = flagella.map((f) => f.querySelector('animate').getAttribute('dur'));
    expect(new Set(speeds).size).toBeGreaterThan(1);
  });

  it('gives Kiki flagella all over her body too, like her cousins Sallie and Sara', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('kiki').art;
    const starts = [...svg.querySelectorAll('.flagellum')].map((f) => f.getAttribute('d').match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number));
    expect(starts.length).toBeGreaterThanOrEqual(6);
    expect(starts.some(([, y]) => y < 80)).toBe(true);
    expect(starts.some(([, y]) => y > 120)).toBe(true);
  });

  it("gives Colette flagella all over her long, slim rod, the same lengths as Sallie's", () => {
    const flagella = (id) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.innerHTML = palById(id).art;
      return [...svg.querySelectorAll('.flagellum')];
    };
    const starts = flagella('colette').map((f) => f.getAttribute('d').match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number));
    expect(starts.length).toBeGreaterThanOrEqual(6);
    expect(starts.some(([, y]) => y < 80)).toBe(true);
    expect(starts.some(([, y]) => y > 120)).toBe(true);
    // Each runs from its start to its tip, so the straight-line distance is its length.
    const lengths = (id) => flagella(id).map((f) => {
      const n = f.getAttribute('d').match(/-?[\d.]+/g).map(Number);
      return Math.round(Math.hypot(n[6] - n[0], n[7] - n[1]));
    }).sort();
    expect(lengths('colette')).toEqual(lengths('sallie'));
    // Longer and slimmer than Sallie's rod: E. coli is about 2 to 3 times as long as wide.
    const rod = (id) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.innerHTML = palById(id).art;
      const r = svg.querySelector('rect');
      return Number(r.getAttribute('width')) / Number(r.getAttribute('height'));
    };
    expect(rod('colette')).toBeGreaterThan(rod('sallie'));
    expect(rod('colette')).toBeGreaterThanOrEqual(2.5);
  });

  it('draws Mirabelle at about the size of Colette, who is the same sort of short rod', () => {
    // Away from a plate she's about 2 micrometers, like an E. coli, so she
    // can't be drawn as the long swarmer she turns into on agar.
    const rod = (id) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.innerHTML = palById(id).art;
      const r = svg.querySelector('rect');
      return { w: Number(r.getAttribute('width')), h: Number(r.getAttribute('height')) };
    };
    const her = rod('mirabelle');
    const colette = rod('colette');
    expect(SPECIES.mirabelle.micrometers).toBeLessThanOrEqual(SPECIES.colette.micrometers);
    expect(her.w).toBeLessThanOrEqual(colette.w);
    // And no slimmer than Colette: the stretched-out look was the swarmer's.
    expect(her.w / her.h).toBeLessThan(colette.w / colette.h);
  });

  it("gives Mirabelle flagella all over her, built the same way as Colette's and Sallie's", () => {
    const flagella = (id) => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.innerHTML = palById(id).art;
      return [...svg.querySelectorAll('.flagellum')];
    };
    const starts = flagella('mirabelle').map((f) => f.getAttribute('d').match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number));
    // Some above her, some below, and one at each end: peritrichous, like her
    // cousins. Measured against her own rod, since hers is slimmer than theirs.
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('mirabelle').art;
    const rod = svg.querySelector('rect');
    const [top, bottom] = [Number(rod.getAttribute('y')), Number(rod.getAttribute('y')) + Number(rod.getAttribute('height'))];
    const [left, right] = [Number(rod.getAttribute('x')), Number(rod.getAttribute('x')) + Number(rod.getAttribute('width'))];
    expect(starts.length).toBeGreaterThanOrEqual(10);
    expect(starts.some(([, y]) => y <= top + 2)).toBe(true);
    expect(starts.some(([, y]) => y >= bottom - 2)).toBe(true);
    expect(starts.some(([x]) => x <= left)).toBe(true);
    expect(starts.some(([x]) => x >= right)).toBe(true);
    // Each at its own speed, so they don't comb in step.
    const speeds = flagella('mirabelle').map((f) => f.querySelector('animate').getAttribute('dur'));
    expect(new Set(speeds).size).toBeGreaterThan(1);
  });

  it('gives Diffany flagella all over her body, with her spore near one end but not at the tip', () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('diffany').art;
    const starts = [...svg.querySelectorAll('.flagellum')].map((f) => f.getAttribute('d').match(/^M([\d.]+) ([\d.]+)/).slice(1).map(Number));
    expect(starts.length).toBeGreaterThanOrEqual(6);
    expect(starts.some(([, y]) => y < 80)).toBe(true);
    expect(starts.some(([, y]) => y > 120)).toBe(true);
    const spore = svg.querySelector('ellipse[fill="#ffffff"]');
    const rod = svg.querySelector('rect');
    const sporeRight = Number(spore.getAttribute('cx')) + Number(spore.getAttribute('rx'));
    const rodRight = Number(rod.getAttribute('x')) + Number(rod.getAttribute('width'));
    expect(sporeRight).toBeLessThan(rodRight); // subterminal, unlike Terra's spore at her tip
  });

  it.each(SWIMMERS)("starts %s's wiggle from the tail as drawn and loops smoothly", (id) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = PALS.find((pal) => pal.id === id).art;
    const tail = svg.querySelector('.flagellum');
    const frames = tail.querySelector('animate').getAttribute('values').split(';');
    expect(frames[0]).toBe(tail.getAttribute('d'));
    expect(frames.at(-1)).toBe(frames[0]);
    // Every frame keeps the same shape of path, so the browser can blend them.
    for (const frame of frames) expect(frame).toMatch(/^M[\d.]+ [\d.]+ C([\d.]+ ){5}[\d.]+$/);
  });
});

describe('for anyone who prefers less motion', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('leaves the flagellum still', () => {
    vi.stubGlobal('matchMedia', (query) => ({ matches: query.includes('reduce') }));
    expect(dishPal(palById('mona')).querySelector('.flagellum animate')).toBeNull();
  });

  it('wiggles it otherwise', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    expect(dishPal(palById('mona')).querySelector('.flagellum animate')).not.toBeNull();
  });
});

describe('where the flagellum wiggles', () => {
  const wiggles = (svg) => svg.querySelector('.flagellum animate') !== null;
  const svgIn = (el) => (el.tagName.toLowerCase() === 'svg' ? el : el.querySelector('svg'));

  it.each(SWIMMERS)('wiggles on the home page (%s)', (id) => {
    expect(wiggles(svgIn(homePal(palById(id))))).toBe(true);
  });

  it.each(SWIMMERS)('stays still on the picker (%s)', (id) => {
    expect(wiggles(svgIn(palTile(palById(id))))).toBe(false);
  });

  it.each(SWIMMERS)('can wiggle in the dish, while she swims (%s)', (id) => {
    expect(wiggles(dishPal(palById(id)))).toBe(true);
  });
});

describe("Elia's swimming wave", () => {
  afterEach(() => vi.unstubAllGlobals());
  const elia = () => dishPal(palById('elia'));
  // The y of each point along a path's "M x y L x y ..." data.
  const ys = (d) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2]));
  const xs = (d) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[1]));

  it('moves her outline and fill together, from her drawing as she is now', () => {
    const bodies = [...elia().querySelectorAll('path.wave')];
    expect(bodies).toHaveLength(2); // outline, then fill
    for (const body of bodies) {
      const frames = body.querySelector('animate').getAttribute('values').split(';');
      // It starts and ends where her drawing is, so it loops without a jump.
      expect(frames[0]).toBe(body.getAttribute('d'));
      expect(frames.at(-1)).toBe(frames[0]);
      // Every frame has the same points, so the browser can blend them.
      for (const frame of frames) expect(xs(frame)).toEqual(xs(frames[0]));
    }
  });

  it('rolls from her head to her tail, the way a spirochete swims forward', () => {
    const frames = elia().querySelector('path.wave animate').getAttribute('values').split(';');
    // Her head is on the right. Follow the first crest (lowest y, as SVG's y
    // points down) a little way along: it should move left, toward her tail.
    const crest = (frame) => {
      const [x, y] = [xs(frame), ys(frame)];
      const firstWave = x.map((v, i) => [v, y[i]]).filter(([v]) => v > 20 && v < 58);
      return firstWave.reduce((best, p) => (p[1] < best[1] ? p : best))[0];
    };
    expect(crest(frames[1])).toBeLessThan(crest(frames[0]));
  });

  it("keeps her neck steady where her body meets her head", () => {
    const frames = elia().querySelector('path.wave animate').getAttribute('values').split(';');
    // The last point of every frame stays near the middle of her head (y 100).
    for (const frame of frames) expect(Math.abs(ys(frame).at(-1) - 100)).toBeLessThan(4);
  });

  it('carries the shine on her body along with the wave', () => {
    expect(elia().querySelectorAll('circle > animate[attributeName="cy"]')).toHaveLength(2);
  });

  it('holds still on the picker, and for anyone who prefers less motion', () => {
    expect(palTile(palById('elia')).querySelector('animate')).toBeNull();
    vi.stubGlobal('matchMedia', (query) => ({ matches: query.includes('reduce') }));
    expect(elia().querySelector('animate')).toBeNull();
  });
});


describe('Cutie, a club-shaped rod', () => {
  const art = () => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.innerHTML = palById('cutie').art;
    return svg;
  };
  // Her outline, as the points it is drawn from. Her body is one closed
  // path of straight segments, so the points are the shape.
  const outline = () => art().querySelector('path[data-stain="body"]')
    .getAttribute('d').match(/-?[\d.]+ -?[\d.]+/g).map((p) => p.split(' ').map(Number));

  // How far a point sits inside her outline: positive within, negative out.
  function depth(px, py) {
    const pts = outline();
    let best = Infinity;
    let inside = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const [ax, ay] = pts[i];
      const [bx, by] = pts[j];
      if ((ay > py) !== (by > py) && px < ax + ((py - ay) / (by - ay)) * (bx - ax)) inside = !inside;
      const dx = bx - ax;
      const dy = by - ay;
      const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
      best = Math.min(best, Math.hypot(px - (ax + t * dx), py - (ay + t * dy)));
    }
    return inside ? best : -best;
  }

  it('is a club, swollen at one end and narrow at the other', () => {
    // Drawn as a plain rod she is just another rod, and drawn as a teardrop
    // she reads as a tadpole and collides with Terra's drumstick. Measured
    // along her own axis, since she lies at an angle.
    const pts = outline();
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    // Her long axis, from the spread of her outline (principal direction).
    let sxx = 0;
    let syy = 0;
    let sxy = 0;
    for (const [x, y] of pts) {
      sxx += (x - cx) ** 2;
      syy += (y - cy) ** 2;
      sxy += (x - cx) * (y - cy);
    }
    const angle = 0.5 * Math.atan2(2 * sxy, sxx - syy);
    const along = ([x, y]) => (x - cx) * Math.cos(angle) + (y - cy) * Math.sin(angle);
    const across = ([x, y]) => -(x - cx) * Math.sin(angle) + (y - cy) * Math.cos(angle);
    const ls = pts.map(along);
    const length = Math.max(...ls) - Math.min(...ls);
    const width = Math.max(...pts.map(across)) - Math.min(...pts.map(across));
    // A short club, not a long thin rod and not a stubby bean.
    expect(length / width).toBeGreaterThan(2.2);
    expect(length / width).toBeLessThan(3.2);
    // Each end's width, from the points in its outer fifth.
    const endWidth = (far) => {
      const near = pts.filter((p) => (far ? along(p) > Math.max(...ls) - length / 5
        : along(p) < Math.min(...ls) + length / 5)).map(across);
      return Math.max(...near) - Math.min(...near);
    };
    // Clubbed, but not a drumstick: a real swell, not a bulb on a stalk.
    const swell = endWidth(true) / endWidth(false);
    expect(swell).toBeGreaterThan(1.25);
    expect(swell).toBeLessThan(2);
  });

  it('keeps her face and her shine inside her outline', () => {
    // Elizabeth's shine used to run into her own stroke. Cutie is only 46
    // thick with her face turned along her, so every part has to clear it.
    const stroke = Number(art().querySelector('path[fill="none"]').getAttribute('stroke-width'));
    const svg = art();
    const turn = (x, y) => {
      // Her face is drawn rotated, so test it where it actually lands.
      const a = (-26 * Math.PI) / 180;
      const [ox, oy] = [126, 90];
      return [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a),
        oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a)];
    };
    // Her glow is meant to reach past her, so it is not one of these.
    const parts = [...svg.querySelectorAll('circle, ellipse')]
      .filter((el) => !el.closest('defs') && el.getAttribute('data-stain') !== 'glow');
    expect(parts.length).toBeGreaterThan(5);
    for (const el of parts) {
      const n = (a) => Number(el.getAttribute(a) ?? 0);
      const reach = Math.max(n('r'), n('rx'), n('ry'));
      const [x, y] = el.closest('.face') ? turn(n('cx'), n('cy')) : [n('cx'), n('cy')];
      expect(depth(x, y) - reach, `${el.tagName} at ${n('cx')},${n('cy')}`)
        .toBeGreaterThanOrEqual(stroke / 2);
    }
  });

  it('collides as the club she is drawn, glow and all left out', () => {
    // Her `body` circles are what the dish tests against a zone edge, so
    // they have to follow the drawing. Her glow is not part of her: counting
    // it would have her bumping things a halo away.
    const pal = palById('cutie');
    const [vx, vy, vw] = pal.frames.dish.split(' ').map(Number);
    const [x0, y0, x1, y1] = pal.bodyBox;
    const half = (lo, hi, origin) => [(lo - origin - vw / 2) / vw, (hi - origin - vw / 2) / vw];
    const { body } = SPECIES.cutie;
    const spread = (i) => [Math.min(...body.map((c) => c[i] - c[2])), Math.max(...body.map((c) => c[i] + c[2]))];
    const [left, right] = half(x0, x1, vx);
    const [top, bottom] = half(y0, y1, vy);
    expect(spread(0)).toEqual([expect.closeTo(left, 3), expect.closeTo(right, 3)]);
    expect(spread(1)).toEqual([expect.closeTo(top, 3), expect.closeTo(bottom, 3)]);
    // Her bodyBox is her body alone: her glow reaches well past it.
    const glow = art().querySelector('ellipse[data-stain="glow"]');
    expect(Number(glow.getAttribute('rx'))).toBeGreaterThan((x1 - x0) / 2);
    // Spaced closer than the narrowest circle, so her edge doesn't scallop.
    const gaps = body.slice(1).map((c, i) => Math.hypot(c[0] - body[i][0], c[1] - body[i][1]));
    expect(Math.max(...gaps)).toBeLessThan(Math.min(...body.map((c) => c[2])));
  });

  it('fits her glow inside every frame, so it is never cut off', () => {
    // An SVG clips whatever leaves its viewBox, and a clipped halo shows a
    // hard cut edge where it meets the frame.
    const pal = palById('cutie');
    const glow = art().querySelector('ellipse[data-stain="glow"]');
    const [cx, cy, rx, ry] = ['cx', 'cy', 'rx', 'ry'].map((a) => Number(glow.getAttribute(a)));
    const a = (-26 * Math.PI) / 180;
    const w = Math.hypot(rx * Math.cos(a), ry * Math.sin(a));
    const h = Math.hypot(rx * Math.sin(a), ry * Math.cos(a));
    for (const [page, box] of Object.entries(pal.frames)) {
      const [vx, vy, vw, vh] = box.split(' ').map(Number);
      expect(cx - w, page).toBeGreaterThanOrEqual(vx);
      expect(cx + w, page).toBeLessThanOrEqual(vx + vw);
      expect(cy - h, page).toBeGreaterThanOrEqual(vy);
      expect(cy + h, page).toBeLessThanOrEqual(vy + vh);
    }
  });
});
