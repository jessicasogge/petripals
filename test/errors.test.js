// @vitest-environment jsdom
// Counting the errors that happen on other people's phones (game/errors.js).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../public/game/track.js', async (original) => ({
  ...(await original()),
  track: vi.fn(),
}));
const { track } = await import('../public/game/track.js');

// The card errors.js puts up when a page's script never arrives; its own
// tests are in loading.test.js.
vi.mock('../public/game/loading.js', async (original) => ({
  ...(await original()),
  pageFailed: vi.fn(),
}));
const { pageFailed } = await import('../public/game/loading.js');

let errors;

// GoatCounter's script has loaded, or hasn't yet.
const loaded = () => { window.goatcounter = { count() {} }; };
const notLoaded = () => { delete window.goatcounter; };

beforeEach(async () => {
  track.mockClear();
  pageFailed.mockClear();
  loaded();
  vi.resetModules();
  errors = await import('../public/game/errors.js');
});

afterEach(() => {
  notLoaded();
  vi.useRealTimers();
});

const paths = () => track.mock.calls.map(([path]) => path);

describe('naming the file it broke in', () => {
  it('takes the bare name, without the address around it', () => {
    expect(errors.fileOf('https://example.com/petripals/game/colony.js')).toBe('colony.js');
  });

  it('drops a query string, so nothing from the address rides along', () => {
    expect(errors.fileOf('./game/main.js?pal=goldie#top')).toBe('main.js');
  });

  it("says unknown when there's no file, as for a script from another site", () => {
    for (const source of ['', null, undefined, 'https://example.com/']) {
      expect(errors.fileOf(source)).toBe('unknown');
    }
  });
});

describe('naming the message', () => {
  it('gives the same fault the same name every time', () => {
    const slug = errors.slugOf("Cannot read properties of undefined (reading 'zone')");
    expect(slug).toBe('cannot-read-properties-of-undefined-reading-zone');
    expect(errors.slugOf("Cannot read properties of undefined (reading 'zone')")).toBe(slug);
  });

  it('keeps it short, however long the message is', () => {
    expect(errors.slugOf('x'.repeat(500)).length).toBeLessThanOrEqual(60);
  });

  it('says unknown rather than nothing', () => {
    for (const message of ['', '   ', '!!!', null, undefined]) {
      expect(errors.slugOf(message)).toBe('unknown');
    }
  });

  it('finds the file in a rejected promise\'s stack, which has no file of its own', () => {
    const stack = 'Error: nope\n    at eat (https://example.com/game/colony.js:88:7)';
    expect(errors.stackFile(stack)).toBe('colony.js');
    expect(errors.stackFile(undefined)).toBe('');
  });
});

describe('what one error is counted as', () => {
  it('is the file and the message, with the line in the title', () => {
    expect(errors.describe({ message: 'x is not a function', source: './game/rod.js', line: 42 }))
      .toEqual({
        path: 'js-error/rod.js/x-is-not-a-function',
        title: 'x is not a function (rod.js:42)',
      });
  });

  it('leaves the line out when there isn\'t one', () => {
    expect(errors.describe({ message: 'nope', source: './game/rod.js' }).title).toBe('nope (rod.js)');
  });

  it('keeps even a huge message to a sensible length', () => {
    const { path, title } = errors.describe({ message: 'y'.repeat(900), source: 'a.js', line: 1 });
    expect(title.length).toBeLessThan(140);
    expect(path.length).toBeLessThan(90);
  });
});

describe('what a file that never arrived is counted as', () => {
  it('is the file, because the event says nothing else', () => {
    expect(errors.describeMissing('https://example.com/petripals/game/main.js'))
      .toEqual({ path: 'missing/main.js', title: 'Never loaded: main.js' });
  });

  it('counts it once, and out of the same handful as the errors', () => {
    for (let i = 0; i < 20; i++) errors.reportMissing('./game/main.js');
    expect(paths()).toEqual(['missing/main.js']);
  });

  it('never throws, whatever it is handed', () => {
    for (const address of [null, undefined, 7, {}]) {
      expect(() => errors.reportMissing(address)).not.toThrow();
    }
  });
});

describe('telling our own files from everyone else\'s', () => {
  const here = 'https://jessicasogge.github.io/petripals/petri-dish.html';

  it('says yes to one of ours, written either way', () => {
    expect(errors.sameSite('./game/main.js', here)).toBe(true);
    expect(errors.sameSite('https://jessicasogge.github.io/petripals/game/main.js', here)).toBe(true);
  });

  it("says no to another site's, which is where blocked trackers come from", () => {
    expect(errors.sameSite('https://gc.zgo.at/count.js', here)).toBe(false);
  });

  it('says no rather than throwing when there is no telling where we are', () => {
    expect(errors.sameSite('./game/main.js', undefined)).toBe(false);
    expect(errors.sameSite('./game/main.js', 'not an address')).toBe(false);
  });
});

describe('counting them', () => {
  it('counts an error once, however many times it happens', () => {
    for (let i = 0; i < 20; i++) errors.report({ message: 'boom', source: 'colony.js', line: 9 });
    expect(paths()).toEqual(['js-error/colony.js/boom']);
  });

  it('stops after a few, so a throwing loop costs one visit not thousands', () => {
    for (let i = 0; i < 50; i++) errors.report({ message: `boom ${i}`, source: 'colony.js', line: i });
    expect(paths()).toHaveLength(errors.ERRORS_PER_VISIT);
  });

  it('never throws, whatever it is handed', () => {
    for (const detail of [{}, { message: null }, { message: {} }, { source: 7, line: 'x' }]) {
      expect(() => errors.report(detail)).not.toThrow();
    }
  });
});

describe('holding errors until the counter is there', () => {
  it("keeps the ones that beat GoatCounter's script, then sends them", async () => {
    vi.useFakeTimers();
    notLoaded();
    vi.resetModules();
    const early = await import('../public/game/errors.js');

    early.report({ message: 'broke on the way up', source: 'main.js', line: 3 });
    expect(track).not.toHaveBeenCalled(); // nothing to send it with yet

    loaded();
    await vi.advanceTimersByTimeAsync(600);
    expect(paths()).toEqual(['js-error/main.js/broke-on-the-way-up']);
  });

  it('gives up rather than waiting for a script that never comes', async () => {
    vi.useFakeTimers();
    notLoaded();
    vi.resetModules();
    const early = await import('../public/game/errors.js');

    early.report({ message: 'blocked', source: 'main.js', line: 3 });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(track).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('watching the page', () => {
  // A stand-in window, so the listeners are this test's and nobody else's.
  function fakeWindow() {
    const handlers = {};
    return {
      location: { href: 'https://example.com/petripals/petri-dish.html' },
      addEventListener: (type, fn, capture) => { handlers[type] = { fn, capture }; },
      fire: (type, event) => handlers[type]?.fn(event),
      has: (type) => typeof handlers[type]?.fn === 'function',
      capturing: (type) => handlers[type]?.capture === true,
    };
  }

  // A script that wouldn't load, as the browser hands it over: an error
  // event aimed at the element, with no message on it at all.
  const scriptTag = (src) => ({ target: { tagName: 'SCRIPT', src } });

  it('counts a script error', () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('error', { message: 'nope is not defined', filename: './game/game.js', lineno: 71 });
    expect(paths()).toEqual(['js-error/game.js/nope-is-not-defined']);
    expect(track.mock.calls[0][1]).toBe('nope is not defined (game.js:71)');
  });

  it('tells the page its script broke before it could finish', () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('error', { message: 'nope is not defined', filename: './game/game.js', lineno: 71 });
    expect(pageFailed).toHaveBeenCalledWith(win);
  });

  it("hears a file that wouldn't load, whose event doesn't bubble up here", () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    // A file that won't load fires at the element it was asked for, and that
    // event doesn't bubble: only a capturing listener on the page sees it.
    expect(win.capturing('error')).toBe(true);
  });

  it("counts one of our scripts that never arrived, and says the page won't come", () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('error', scriptTag('https://example.com/petripals/game/main.js'));
    expect(paths()).toEqual(['missing/main.js']);
    expect(track.mock.calls[0][1]).toBe('Never loaded: main.js');
    expect(pageFailed).toHaveBeenCalledWith(win);
  });

  it('ignores a script from another site, which is how an ad blocker looks', () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('error', scriptTag('https://gc.zgo.at/count.js'));
    expect(track).not.toHaveBeenCalled();
    expect(pageFailed).not.toHaveBeenCalled();
  });

  it("ignores a picture that wouldn't load, which says nothing about the game", () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('error', { target: { tagName: 'IMG', src: 'https://example.com/petripals/cat.png' } });
    expect(track).not.toHaveBeenCalled();
    expect(pageFailed).not.toHaveBeenCalled();
  });

  it('ignores a script with no address of its own', () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('error', scriptTag(''));
    expect(track).not.toHaveBeenCalled();
    expect(pageFailed).not.toHaveBeenCalled();
  });

  it('ignores an event with neither an element nor a message', () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('error', {});
    expect(track).not.toHaveBeenCalled();
    expect(pageFailed).not.toHaveBeenCalled();
  });

  it('counts a promise nobody caught, finding the file in its stack', () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('unhandledrejection', {
      reason: Object.assign(new Error('fetch failed'), {
        stack: 'Error: fetch failed\n    at load (https://example.com/game/loading.js:12:3)',
      }),
    });
    expect(paths()).toEqual(['js-error/loading.js/fetch-failed']);
  });

  it('counts a promise rejected with a bare string, which has no message', () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('unhandledrejection', { reason: 'the dish never arrived' });
    expect(paths()).toEqual(['js-error/unknown/the-dish-never-arrived']);
  });

  it('leaves the page be for a rejected promise: the game may be fine', () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    win.fire('unhandledrejection', { reason: new Error('a fetch nobody waited for') });
    expect(pageFailed).not.toHaveBeenCalled();
  });

  it('listens for both, on the real page, as soon as it is loaded', () => {
    const win = fakeWindow();
    errors.watchErrors(win);
    expect(win.has('error')).toBe(true);
    expect(win.has('unhandledrejection')).toBe(true);
  });
});

describe('on every page', () => {
  const PAGES = ['index.html', 'pal-picker.html', 'choose-mode.html', 'choose-rivals.html',
    'petri-dish.html', 'whos-that-pal.html', 'pal-profile.html'];

  it.each(PAGES)('%s listens for errors, before it runs anything else', (page) => {
    // Resolved from the project folder: jsdom changes import.meta.url.
    const html = readFileSync(resolve(process.cwd(), 'public', page), 'utf8');
    const modules = [...html.matchAll(/<script type="module" src="([^"]+)"/g)].map((m) => m[1]);
    // First of the page's own scripts, so it's already listening while the
    // rest of them run.
    expect(modules[0], page).toBe('./game/errors.js');
  });
});
