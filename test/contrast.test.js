// The interface's own text has to be readable on what's behind it. The pals'
// name colors are checked in config.test.js; this is everything the page
// says in its own voice.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

// Without its comments, so prose about a property doesn't read as the
// property being set.
const css = readFileSync(resolve(process.cwd(), 'public', 'styles.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');

// How readable one color is on another (WCAG contrast ratio, 1 to 21).
function contrast(a, b) {
  const luminance = (hex) => {
    const [r, g, b2] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b2);
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// What a rule sets, so the table below can't drift from the stylesheet.
function rule(selector) {
  const at = css.indexOf(`${selector} {`);
  expect(at, selector).toBeGreaterThan(-1);
  return css.slice(at, css.indexOf('}', at));
}

// Small text needs 4.5:1. Large text (24px, or 18.67px bold) may sit at 3:1,
// which is why the pals' names are allowed less.
const AA_SMALL = 4.5;

const TEXT = [
  { selector: '.signature', color: '#3e7670', behind: '#ccfbf1' },
  { selector: '.sister-game', color: '#2f6863', behind: '#ccfbf1' },
  { selector: '.sister-game a', color: '#0f766e', behind: '#ccfbf1' },
  { selector: '.guess-counter', color: '#0f766e', behind: '#defcf6' },
  // The picker's search box, on its own mint fill.
  { selector: '.pal-search-input', color: '#134e4a', behind: '#f0fdfa' },
  { selector: '.pal-search-input::placeholder', color: '#3e7670', behind: '#f0fdfa' },
  { selector: '.pal-search-clear', color: '#0f766e', behind: '#f0fdfa' },
  // How many matched, on the picker's card: white at 35% over the mint page.
  { selector: '.pal-search-count', color: '#0f766e', behind: '#defcf6' },
];

describe('the page in its own voice', () => {
  it.each(TEXT)('$selector is readable on what is behind it', ({ color, behind }) => {
    expect(contrast(color, behind)).toBeGreaterThanOrEqual(AA_SMALL);
  });

  it.each(TEXT)('$selector is the color this test checks', ({ selector, color }) => {
    expect(rule(selector)).toContain(`color: ${color};`);
  });

  // Opacity fades text toward whatever is behind it, so it can only ever cost
  // contrast. These four were all under 4.5:1 because of it.
  it.each(TEXT)('$selector says what color it is instead of fading', ({ selector }) => {
    expect(rule(selector)).not.toContain('opacity');
  });
});
