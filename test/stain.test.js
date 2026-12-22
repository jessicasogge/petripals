// @vitest-environment jsdom
// Microscope mode (stain.js): every pal in her Gram stain colors, the same
// few shades for every pal of a stain, and Elia only faintly.
import { describe, expect, it } from 'vitest';
import { SPECIES } from '../public/game/config.js';
import { dishPal, PALS, palById } from '../public/game/pals.js';
import { STAINS, stainOf, stainPal, unstainPal } from '../public/game/stain.js';

// Every color her drawing shows: inline style if set, otherwise its own attribute.
function shown(svg, { skipFace = true } = {}) {
  const colors = new Set();
  for (const el of svg.querySelectorAll('[fill], [stroke]')) {
    if (skipFace && el.closest('.face')) continue;
    for (const attr of ['fill', 'stroke']) {
      const value = el.style.getPropertyValue(attr) || el.getAttribute(attr);
      if (value && value !== 'none') colors.add(value.toLowerCase());
    }
  }
  return colors;
}
// jsdom reports colors set in style as rgb(); turn a hex into the same form.
function rgb(hex) {
  const el = document.createElement('span');
  el.style.color = hex;
  return el.style.color;
}
const allowed = (stain) => new Set([...Object.values(stain).map(rgb), 'white', '#fff', '#ffffff'].map((c) => c.toLowerCase()));

describe('the stain shades', () => {
  it('gives Gram-positive pals purple, Gram-negative pink, and Elia faint', () => {
    expect(stainOf(SPECIES.goldie)).toBe(STAINS.positive);
    expect(stainOf(SPECIES.vi)).toBe(STAINS.negative);
    expect(stainOf(SPECIES.elia)).toBe(STAINS.faint);
  });

  it("gives a faint Gram-positive pal (Marina) a pale purple, not Elia's pale pink", () => {
    expect(stainOf(SPECIES.marina)).toBe(STAINS.faintPositive);
  });

  it.each(PALS.map((pal) => pal.id))('recolors %s in only her stain shades (besides white shines)', (id) => {
    const svg = dishPal(palById(id));
    stainPal(svg, SPECIES[id]);
    const ok = allowed(stainOf(SPECIES[id]));
    for (const color of shown(svg)) expect(ok.has(color), `${id}: ${color}`).toBe(true);
  });

  it('makes every pal of a stain the same body color, so they match', () => {
    for (const gram of ['positive', 'negative']) {
      const bodies = new Set();
      for (const pal of PALS.filter((p) => SPECIES[p.id].gram === gram && !SPECIES[p.id].faintStain)) {
        const svg = dishPal(pal);
        stainPal(svg, SPECIES[pal.id]);
        // Each uses her stain's body shade somewhere.
        expect(shown(svg).has(rgb(STAINS[gram].body)), pal.id).toBe(true);
        bodies.add(rgb(STAINS[gram].body));
      }
      expect(bodies.size).toBe(1);
    }
  });

  it("leaves her cheeks and the whites of her eyes alone, but stains her eyes", () => {
    const svg = dishPal(palById('vi'));
    stainPal(svg, SPECIES.vi);
    const face = shown(svg, { skipFace: false });
    expect(face.has(rgb(STAINS.negative.eyes))).toBe(true);
    expect([...svg.querySelectorAll('.face [fill="white"]')].every((el) => !el.style.fill)).toBe(true);
  });

  it("switches Cutie's glow off, since a Gram stain shows no fluorescence", () => {
    const svg = dishPal(palById('cutie'));
    const glow = svg.querySelector('[data-stain="glow"]');
    // It is a gradient, not a color, so the stain can't simply recolor it.
    expect(glow.getAttribute('fill')).toMatch(/^url\(/);
    stainPal(svg, SPECIES.cutie);
    expect(glow.style.fill).toBe('none');
    // Her cream body still reads as a body, not as a shine.
    expect(shown(svg).has(rgb(STAINS.positive.body))).toBe(true);
    unstainPal(svg);
    expect(glow.style.fill).toBe('');
  });

  it("leaves Terra's spore clear, the way spores don't take a Gram stain, while her rod turns purple", () => {
    const svg = dishPal(palById('terra'));
    stainPal(svg, SPECIES.terra);
    const spore = svg.querySelector('circle[r="16"]');
    expect(spore.getAttribute('fill')).toBe('#ffffff');
    expect(spore.style.fill).toBe('');
    expect(svg.querySelector('path[d^="M50 80"]').style.fill).toBe(rgb(STAINS.positive.body));
  });

  it("turns Colette's green-apple rod pink, with a pink outline", () => {
    const svg = dishPal(palById('colette'));
    stainPal(svg, SPECIES.colette);
    expect(svg.querySelector('rect').style.fill).toBe(rgb(STAINS.negative.body));
    expect(svg.querySelector('rect').style.stroke).toBe(rgb(STAINS.negative.outline));
  });

  it("leaves Pearl's capsule clear, the way capsules show up on a slide, while her rod turns pink", () => {
    const svg = dishPal(palById('pearl'));
    stainPal(svg, SPECIES.pearl);
    expect(svg.querySelector('ellipse[fill="#ffffff"]').style.fill).toBe('');
    expect(svg.querySelector('rect').style.fill).toBe(rgb(STAINS.negative.body));
    expect(svg.querySelector('rect').style.stroke).toBe(rgb(STAINS.negative.outline));
  });

  it("leaves Diffany's spore clear too, while her rod and its outline take the stain", () => {
    const svg = dishPal(palById('diffany'));
    stainPal(svg, SPECIES.diffany);
    const spore = svg.querySelector('ellipse[fill="#ffffff"]');
    expect(spore.style.fill).toBe('');
    const outline = svg.querySelector('g[stroke-width="8"]');
    expect(outline.style.fill).toBe(rgb(STAINS.positive.body));
    expect(outline.style.stroke).toBe(rgb(STAINS.positive.outline));
  });

  it('puts her own colors back', () => {
    const svg = dishPal(palById('mona'));
    const before = shown(svg);
    stainPal(svg, SPECIES.mona);
    expect(shown(svg)).not.toEqual(before);
    unstainPal(svg);
    expect(shown(svg)).toEqual(before);
  });
});

describe('Ari in microscope mode', () => {
  it('turns her beads and her heterocyst pink, keeping the heterocyst paler', () => {
    const svg = dishPal(palById('ari'));
    stainPal(svg, SPECIES.ari);
    const pink = STAINS.negative;
    const plain = svg.querySelector('circle[fill="#7dd8b0"]');
    const het = svg.querySelector('circle[fill="#f6e7a6"]');
    expect(plain.style.fill).toBe(rgb(pink.body));
    expect(plain.style.stroke).toBe(rgb(pink.outline));
    expect(het.style.fill).toBe(rgb(pink.body));
    expect(het.style.stroke).toBe(rgb(pink.outline));
  });
});

describe('a part that says what it is (data-stain)', () => {
  it("stains Marina's persimmon body as a body, though it's dark enough to pass for an outline", () => {
    const svg = dishPal(palById('marina'));
    stainPal(svg, SPECIES.marina);
    const purple = STAINS.faintPositive;
    expect(svg.querySelector('[data-stain="body"]').style.stroke).toBe(rgb(purple.body));
    expect(svg.querySelector('path[stroke="#8a2c0b"]').style.stroke).toBe(rgb(purple.outline));
    unstainPal(svg);
    expect(svg.querySelector('[data-stain="body"]').style.stroke).toBe('');
  });
});
