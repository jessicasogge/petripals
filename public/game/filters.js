// The picker's Filter button: narrow the pals down to the ones you're after.
// Only things the roster really knows about her. Her `kind` isn't one of
// them: that says which renderer draws her, not what shape she is, so Ceres
// and Ivy are drawn by the coccus one while being rods.
import { SPECIES } from './config.js';

export const FILTERS = [
  {
    key: 'gram',
    name: 'Stain',
    options: [
      { value: 'positive', label: 'Purple', is: (s) => s.gram === 'positive' },
      { value: 'negative', label: 'Pink', is: (s) => s.gram === 'negative' },
    ],
  },
  {
    key: 'swims',
    name: 'Swims',
    options: [
      // Elia's flagella are inside her body, which is why she twists rather
      // than swims, so she belongs with the ones that have them.
      { value: 'flagella', label: 'Flagella', is: (s) => s.swims === 'flagella' || s.swims === 'twisting' },
      { value: 'none', label: 'None', is: (s) => s.swims === 'still' || s.swims === 'crawls' },
    ],
  },
];

// The option picked for `key`, or undefined for one nobody picked.
export function optionFor(key, value) {
  return FILTERS.find((f) => f.key === key)?.options.find((o) => o.value === value);
}

// The pals left once every choice has had its say. An unknown choice is
// ignored rather than leaving the picker empty.
export function matching(pals, chosen = {}) {
  const tests = Object.entries(chosen)
    .map(([key, value]) => optionFor(key, value))
    .filter(Boolean);
  return pals.filter((pal) => tests.every((o) => o.is(SPECIES[pal.id])));
}
