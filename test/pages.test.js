// Checks the things every page shares: the PetriPals tab icon (not the
// browser's generic globe) and Jess's signature at the foot.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LEVELS, MIXED, PHAGE } from '../public/game/config.js';

const file = (name) => new URL(`../public/${name}`, import.meta.url);
const PAGES = ['index.html', 'pal-picker.html', 'choose-mode.html', 'choose-rivals.html', 'petri-dish.html', 'whos-that-pal.html', 'pal-profile.html', 'timeline.html'];

describe('tab icon', () => {
  it.each(PAGES)('%s links the icon, with a PNG for browsers without SVG icons', (page) => {
    const html = readFileSync(file(page), 'utf8');
    expect(html).toContain('<link rel="icon" href="./favicon.svg" type="image/svg+xml" />');
    expect(html).toContain('<link rel="icon" href="./favicon-32.png" type="image/png" sizes="32x32" />');
  });

  it.each(PAGES)('%s links the home-screen icon and name for iPhones and iPads', (page) => {
    const html = readFileSync(file(page), 'utf8');
    expect(html).toContain('<link rel="apple-touch-icon" href="./apple-touch-icon.png" />');
    expect(html).toContain('<meta name="apple-mobile-web-app-title" content="PetriPals" />');
  });

  it('has both icon files', () => {
    expect(existsSync(file('favicon.svg'))).toBe(true);
    expect(existsSync(file('favicon-32.png'))).toBe(true);
  });

  it('has a 180 by 180 home-screen icon (iOS wants a PNG, not an SVG)', () => {
    const png = readFileSync(file('apple-touch-icon.png'));
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([180, 180]);
  });
});

describe('signature', () => {
  it.each(PAGES)('%s is signed at the foot', (page) => {
    const html = readFileSync(file(page), 'utf8');
    expect(html).toContain('<footer class="signature">jsogge 2026</footer>');
  });
});

describe('landmarks', () => {
  // <main> is what "skip to main content" skips to, and what a screen reader
  // offers when someone navigates a page by its landmarks.
  it.each(PAGES)('%s puts its content in one main', (page) => {
    const html = readFileSync(file(page), 'utf8');
    expect([...html.matchAll(/<main[\s>]/g)]).toHaveLength(1);
  });

  it.each(PAGES)('%s keeps the signature out of it, as a footer of its own', (page) => {
    const html = readFileSync(file(page), 'utf8');
    expect(html.indexOf('<footer class="signature"')).toBeGreaterThan(html.indexOf('</main>'));
  });
});

describe('the mode choice page', () => {
  // Its descriptions are typed into the page, so check they match the game.
  const html = readFileSync(file('choose-mode.html'), 'utf8');

  it('says how many levels classic has', () => {
    expect(html).toContain(`through ${LEVELS.length} levels`);
  });

  it('says how many levels Phage Attack has', () => {
    expect(html).toContain(`Eat nutrients through ${PHAGE.LEVELS.length} levels`);
  });

  it('says how many rivals a mixed culture race can have', () => {
    expect(html).toContain(`Race up to ${MIXED.MAX_RIVALS} rival pals`);
  });
});

describe('the home page title', () => {
  const html = readFileSync(file('index.html'), 'utf8');
  const css = readFileSync(file('styles.css'), 'utf8');

  it('says what the game is under its name', () => {
    expect(html).toContain('<h1 class="logo">PetriPals</h1>');
    expect(html).toContain('<p class="tagline">Grow your colony. Dodge antibiotics.</p>');
  });

  it('shows just the first six pals on a phone, in two rows of three', () => {
    const phone = css.match(/@media \(max-width: 600px\) \{\s*\.friends > \.pal \{([^}]*)\}\s*\.friends > \.pal:nth-child\(n \+ 7\) \{([^}]*)\}/);
    expect(phone[1]).toMatch(/max-width: calc\(\(100vw - 3\.5rem\) \/ 3\)/);
    expect(phone[2]).toMatch(/display: none/);
  });

  it('links to FunGals, the sister game', () => {
    expect(html).toMatch(/The sister game to\s*<a href="https:\/\/jessicasogge\.github\.io\/fungals\/">FunGals<\/a>\./);
  });

  it("has every font file the stylesheet uses, each with its license", () => {
    const fonts = [...css.matchAll(/url\(\.\/(fonts\/[^)]+\.woff2)\)/g)].map((m) => m[1]);
    expect(fonts.length).toBeGreaterThan(0);
    for (const font of fonts) expect(existsSync(file(font)), font).toBe(true);
    expect(existsSync(file('fonts/Fredoka-OFL.txt'))).toBe(true);
    expect(existsSync(file('fonts/Nunito-OFL.txt'))).toBe(true);
  });

  it('preloads the title font, so the name shows up in it quickly', () => {
    const [, preloaded] = html.match(/<link rel="preload" href="\.\/([^"]+)" as="font"/);
    expect(css).toContain(`url(./${preloaded})`);
  });
});

describe('search engines and shared links', () => {
  const SITE = 'https://jessicasogge.github.io/petripals/';
  const meta = (html, attr, name) => html.match(new RegExp(`<meta ${attr}="${name}" content="([^"]*)"`))?.[1];

  it('names the game and what it is in the home page title', () => {
    expect(readFileSync(file('index.html'), 'utf8')).toContain('<title>PetriPals: A Microbiology Game</title>');
  });

  it.each(PAGES)('%s has a description short enough for a search result', (page) => {
    const description = meta(readFileSync(file(page), 'utf8'), 'name', 'description');
    expect(description).toBeTruthy();
    expect(description.length).toBeLessThanOrEqual(160);
  });

  it.each(PAGES)('%s says where it lives, for search engines and shared links', (page) => {
    const html = readFileSync(file(page), 'utf8');
    const address = page === 'index.html' ? SITE : SITE + page;
    expect(html).toContain(`<link rel="canonical" href="${address}" />`);
    expect(meta(html, 'property', 'og:url')).toBe(address);
  });

  it.each(PAGES)("%s describes the picture without counting the pals in it", (page) => {
    const alt = meta(readFileSync(file(page), 'utf8'), 'property', 'og:image:alt');
    expect(alt, page).toBeTruthy();
    // It used to open "The eight PetriPals", which read as all of them.
    // There were twelve by the time it was written and there are more now,
    // so the alt text says what's in the picture and leaves the roster alone.
    expect(alt, page).not.toMatch(/^the \w+ PetriPals/i);
  });

  it('describes it the same way on every page', () => {
    const alts = PAGES.map((page) => meta(readFileSync(file(page), 'utf8'), 'property', 'og:image:alt'));
    expect(new Set(alts).size).toBe(1);
  });

  it.each(PAGES)('%s shows a picture when its link is shared', (page) => {
    const html = readFileSync(file(page), 'utf8');
    const image = meta(html, 'property', 'og:image');
    expect(image.startsWith(SITE)).toBe(true); // apps need the full address
    expect(existsSync(file(image.slice(SITE.length)))).toBe(true);
    expect(meta(html, 'property', 'og:title')).toBeTruthy();
    expect(meta(html, 'property', 'og:description')).toBe(meta(html, 'name', 'description'));
    expect(meta(html, 'name', 'twitter:card')).toBe('summary_large_image');
  });

  // The pages that only work with a pal picked (?pal=mona) tell search
  // engines to skip them; the rest are the ones to find.
  const GAME_ONLY = ['choose-mode.html', 'choose-rivals.html', 'petri-dish.html', 'pal-profile.html'];
  it.each(PAGES)('%s tells search engines whether to index it', (page) => {
    const robots = meta(readFileSync(file(page), 'utf8'), 'name', 'robots');
    expect(robots ?? null, page).toBe(GAME_ONLY.includes(page) ? 'noindex' : null);
  });

  it('tells search engines on the home page what PetriPals is (structured data)', () => {
    const html = readFileSync(file('index.html'), 'utf8');
    const block = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(block).not.toBeNull();
    const data = JSON.parse(block[1]);
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@type']).toEqual(['VideoGame', 'LearningResource']);
    expect(data.name).toBe('PetriPals');
    expect(data.url).toBe(SITE);
    // The same words as the page's description, and free.
    expect(data.description).toBe(meta(html, 'name', 'description'));
    expect(data.isAccessibleForFree).toBe(true);
    expect(data.offers.price).toBe('0');
    expect(existsSync(file(data.image.slice(SITE.length)))).toBe(true);
  });

  it('lists real pages in the sitemap, and none that search engines should skip', () => {
    const sitemap = readFileSync(file('sitemap.xml'), 'utf8');
    const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(pages).toContain(SITE);
    for (const address of pages) {
      expect(address.startsWith(SITE)).toBe(true);
      expect(existsSync(file(address.slice(SITE.length) || 'index.html')), address).toBe(true);
      expect(GAME_ONLY, address).not.toContain(address.slice(SITE.length));
    }
  });
});

describe('Google Search Console', () => {
  // Proves to Google that Jess owns the site. Google checks it again from
  // time to time, so deleting or changing it would undo the verification.
  it('keeps the verification file, exactly as Google gave it', () => {
    const name = 'google32efa8321a61b455.html';
    expect(readFileSync(file(name), 'utf8')).toBe(`google-site-verification: ${name}`);
  });
});

