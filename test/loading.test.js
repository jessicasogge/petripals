// @vitest-environment jsdom
// loading.js shows the small "Growing the colony…" card while the next
// screen loads. These tests run it on a simulated page in jsdom.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

let loading;

beforeEach(async () => {
  document.body.innerHTML = '';
  vi.resetModules();
  loading = await import('../public/game/loading.js');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const card = () => document.querySelector('.loading-overlay');

// The picker, mode, rival and dish pages start with the card in their HTML.
const pageHtml = (name) => {
  const page = readFileSync(resolve(process.cwd(), 'public', name), 'utf8');
  return page.slice(page.indexOf('<body'), page.indexOf('</body>'));
};

describe('the loading card', () => {
  it('is not on the page until something loads', () => {
    expect(card()).toBeNull();
  });

  it('says "Growing the colony…", as a status a screen reader reads out', () => {
    loading.showLoading();
    expect(card().hidden).toBe(false);
    expect(card().textContent).toBe('Growing the colony…');
    expect(card().querySelector('[role="status"]')).not.toBeNull();
    // The dividing cell is decoration.
    expect(card().querySelector('.loading-cells').getAttribute('aria-hidden')).toBe('true');
  });

  it('is only ever made once', () => {
    loading.showLoading();
    loading.hideLoading();
    loading.showLoading();
    expect(document.querySelectorAll('.loading-overlay')).toHaveLength(1);
  });

  it('is made again if the page was swapped out from under it', () => {
    loading.showLoading();
    document.body.innerHTML = '';
    loading.showLoading();
    expect(card().hidden).toBe(false);
  });

  it('can be hidden again', () => {
    loading.showLoading();
    loading.hideLoading();
    expect(card().hidden).toBe(true);
  });

  it("doesn't mind being hidden before it was ever shown", () => {
    expect(() => loading.hideLoading()).not.toThrow();
  });
});

describe('a page that starts covered', () => {
  it('is taken away by pageReady, and stays see-through after', () => {
    document.body.outerHTML = pageHtml('pal-picker.html');
    expect(card().hidden).toBe(false);
    expect(card().classList.contains('arriving')).toBe(true);
    loading.pageReady();
    expect(card().hidden).toBe(true);
    expect(card().classList.contains('arriving')).toBe(false);
    // Leaving later shows that same card, not a second one.
    loading.showLoading();
    expect(document.querySelectorAll('.loading-overlay')).toHaveLength(1);
    expect(card().hidden).toBe(false);
  });

  it.each(['pal-picker.html', 'choose-mode.html', 'choose-rivals.html', 'petri-dish.html'])(
    '%s starts with the same card the script makes',
    (page) => {
      document.body.outerHTML = pageHtml(page);
      const started = card();
      expect(started.classList.contains('arriving')).toBe(true);
      started.remove();
      loading.showLoading();
      const made = card();
      made.classList.add('arriving');
      made.hidden = false;
      started.hidden = false;
      const normalize = (el) => el.outerHTML.replace(/>\s+</g, '><').replace(/ hidden=""/, '');
      expect(normalize(started)).toBe(normalize(made));
    },
  );
});

describe('a page that never loads', () => {
  // The dish page, covered by the card its HTML starts with, whose script
  // never arrives. game/errors.js is what notices and calls pageFailed.
  const covered = () => { document.body.outerHTML = pageHtml('petri-dish.html'); };
  const stubWindow = () => ({ location: { reload: vi.fn() } });

  it('says so, and offers the one thing that helps', () => {
    covered();
    loading.pageFailed(stubWindow());
    expect(card().hidden).toBe(false);
    expect(card().querySelector('.failed-text').textContent).toBe("The game didn't load.");
    expect(card().querySelector('.failed-hint').textContent)
      .toBe("Something it needed didn't arrive. Have another go.");
    expect(card().querySelector('.failed-retry').textContent).toBe('Try again');
    // No cells going on dividing over a page that isn't coming.
    expect(card().querySelector('.loading-cells')).toBeNull();
  });

  it('is an alert, and puts the keyboard on the button', () => {
    covered();
    loading.pageFailed(stubWindow());
    expect(card().querySelector('[role="alert"]')).not.toBeNull();
    expect(document.activeElement).toBe(card().querySelector('.failed-retry'));
  });

  it("stops arriving, so the give-up in styles.css doesn't take the message", () => {
    covered();
    loading.pageFailed(stubWindow());
    expect(card().classList.contains('arriving')).toBe(false);
    expect(card().classList.contains('failed')).toBe(true);
  });

  it('loads the page again when the button is pressed', () => {
    covered();
    const win = stubWindow();
    loading.pageFailed(win);
    card().querySelector('.failed-retry').click();
    expect(win.location.reload).toHaveBeenCalled();
  });

  it('leaves a page that was filled in alone: the game is running', () => {
    covered();
    loading.pageReady();
    loading.pageFailed(stubWindow());
    expect(card().hidden).toBe(true);
    expect(card().querySelector('.failed-retry')).toBeNull();
  });

  it('leaves the card shown on the way out alone: that page is fine', () => {
    loading.showLoading();
    loading.pageFailed(stubWindow());
    expect(card().textContent).toBe('Growing the colony…');
  });

  it('gives way if the page turns out to be fine after all', () => {
    // A file that wasn't the one filling the page in (game/stale.js, say)
    // can fail while the page's own script goes on to finish.
    covered();
    loading.pageFailed(stubWindow());
    loading.pageReady();
    expect(card()).toBeNull();
    // And leaving later shows the usual card, not that message again.
    loading.showLoading();
    expect(card().textContent).toBe('Growing the colony…');
  });

  it('has nothing to say on a page that was never covered', () => {
    expect(() => loading.pageFailed(stubWindow())).not.toThrow();
    expect(card()).toBeNull();
  });
});

describe('goTo', () => {
  it('shows the card, then goes to the address', () => {
    const location = { href: 'http://localhost/petri-dish.html?pal=mona' };
    vi.stubGlobal('location', location);
    loading.goTo('./choose-rivals.html?pal=mona');
    expect(card().hidden).toBe(false);
    expect(location.href).toBe('./choose-rivals.html?pal=mona');
  });
});

describe('stopping things on the way out', () => {
  // Anything still drawing when the page changes registers here, so it can
  // be stopped first rather than cut off part way (game/spores.js does).
  it('stops what is registered before going to the address', () => {
    const location = { href: 'http://localhost/petri-dish.html?pal=goldie' };
    vi.stubGlobal('location', location);
    const order = [];
    loading.beforeLeaving(() => order.push(`stopped at ${location.href}`));

    loading.goTo('./petri-dish.html?pal=goldie&level=2');

    expect(order).toEqual(['stopped at http://localhost/petri-dish.html?pal=goldie']);
  });

  it('stops them for a link to another page too', () => {
    loading.watchLoading();
    const stop = vi.fn();
    loading.beforeLeaving(stop);
    const link = document.createElement('a');
    link.href = './pal-picker.html';
    document.body.append(link);
    document.addEventListener('click', (event) => event.preventDefault(), { once: true });
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
    expect(stop).toHaveBeenCalled();
  });

  it('leaves them running for a click that stays on this page', () => {
    loading.watchLoading();
    const stop = vi.fn();
    loading.beforeLeaving(stop);
    const link = document.createElement('a');
    link.href = '#how-to-play';
    document.body.append(link);
    document.addEventListener('click', (event) => event.preventDefault(), { once: true });
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 }));
    expect(stop).not.toHaveBeenCalled();
  });

  it('still leaves, and still stops the rest, if one of them throws', () => {
    const location = { href: 'http://localhost/petri-dish.html' };
    vi.stubGlobal('location', location);
    const after = vi.fn();
    loading.beforeLeaving(() => { throw new Error('nothing to stop'); });
    loading.beforeLeaving(after);

    expect(() => loading.goTo('./pal-picker.html')).not.toThrow();
    expect(after).toHaveBeenCalled();
    expect(location.href).toBe('./pal-picker.html');
  });
});

describe('following links', () => {
  // A link on the page, clicked with `options` (a plain left click unless
  // they say otherwise). Clicks are cancelled after the card has had its
  // say, so jsdom doesn't try to leave the page.
  function click(attributes, options = {}) {
    const link = document.createElement('a');
    for (const [name, value] of Object.entries(attributes)) link.setAttribute(name, value);
    link.textContent = 'Go';
    document.body.append(link);
    document.addEventListener('click', (event) => event.preventDefault(), { once: true });
    link.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...options }));
    return card();
  }

  beforeEach(() => loading.watchLoading());

  it('shows the card for a link to another PetriPals page', () => {
    expect(click({ href: './pal-picker.html' }).hidden).toBe(false);
  });

  it('shows the card for the same page with a different address (next level)', () => {
    expect(click({ href: '?level=2' }).hidden).toBe(false);
  });

  it('shows the card for a click on something inside the link', () => {
    const link = document.createElement('a');
    link.href = './pal-picker.html';
    const inside = document.createElement('span');
    link.append(inside);
    document.body.append(link);
    document.addEventListener('click', (event) => event.preventDefault(), { once: true });
    inside.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(card().hidden).toBe(false);
  });

  it.each([
    ['another site', { href: 'https://example.com/' }, {}],
    ['a new tab', { href: './pal-picker.html', target: '_blank' }, {}],
    ['a download', { href: './social-preview.png', download: '' }, {}],
    ['a spot on this page', { href: '#how-to-play' }, {}],
    ['a ctrl-click', { href: './pal-picker.html' }, { ctrlKey: true }],
    ['a cmd-click', { href: './pal-picker.html' }, { metaKey: true }],
    ['a shift-click', { href: './pal-picker.html' }, { shiftKey: true }],
    ['an alt-click', { href: './pal-picker.html' }, { altKey: true }],
    ['a middle click', { href: './pal-picker.html' }, { button: 1 }],
  ])('stays away for %s', (_, attributes, options) => {
    expect(click(attributes, options)).toBeNull();
  });

  it('shows the card for a link that opens in this same tab', () => {
    expect(click({ href: './pal-picker.html', target: '_self' }).hidden).toBe(false);
  });

  it('stays away when something else already handled the click', () => {
    const link = document.createElement('a');
    link.href = './pal-picker.html';
    link.addEventListener('click', (event) => event.preventDefault());
    document.body.append(link);
    link.click();
    expect(card()).toBeNull();
  });

  it("stays away for clicks that aren't on a link", () => {
    const button = document.createElement('button');
    document.body.append(button);
    button.click();
    expect(card()).toBeNull();
  });

  it('stays away for clicks on the page itself', () => {
    document.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(card()).toBeNull();
  });

  it('is hidden again when the Back button brings the page back', () => {
    click({ href: './pal-picker.html' });
    window.dispatchEvent(new Event('pageshow'));
    expect(card().hidden).toBe(true);
  });
});

describe('every page', () => {
  const css = readFileSync(resolve(process.cwd(), 'public', 'styles.css'), 'utf8');

  it.each([
    ['script.js'],
    ['game/pal-picker.js'],
    ['game/choose-mode.js'],
    ['game/pal-profile.js'],
    ['game/choose-rivals.js'],
    ['game/main.js'],
  ])('%s shows the card while the next screen loads', (file) => {
    const code = readFileSync(resolve(process.cwd(), 'public', file), 'utf8');
    expect(code).toContain('watchLoading();');
  });

  it("hides the card when it's hidden (a class with display set would otherwise win)", () => {
    expect(css).toContain('.loading-overlay[hidden] {\n  display: none;');
  });

  it.each([
    ['game/pal-picker.js'],
    ['game/choose-mode.js'],
    ['game/pal-profile.js'],
    ['game/choose-rivals.js'],
    ['game/main.js'],
  ])('%s takes the starting card away once the page is filled in', (file) => {
    const code = readFileSync(resolve(process.cwd(), 'public', file), 'utf8');
    expect(code).toContain('pageReady();');
  });

  it("gives up covering a page whose script never finishes, so it's never stuck", () => {
    expect(css).toMatch(/\.loading-overlay\.arriving \{[^}]*animation: loading-give-up 0s linear \d+s forwards;/);
  });

  it('keeps covering a page that failed, so the half built page stays hidden', () => {
    expect(css).toContain('.loading-overlay.failed {\n  background: #ccfbf1;');
    // Without this the cover fades in from nothing when the message is
    // swapped in, flashing up the very page it is there to hide.
    expect(css).toMatch(/\.loading-overlay\.failed \{[^}]*animation: none;/);
  });

  it("waits a moment before fading in, so a quick page change doesn't flash it", () => {
    expect(css).toMatch(/\.loading-overlay \{[^}]*animation: loading-in [\d.]+s ease-out [\d.]+s both;/);
  });
});
