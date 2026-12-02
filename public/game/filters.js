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
      // The dot is the colour she goes, the same two the Gram stain caption
      // names, so the chip shows what it filters rather than spelling it.
      { value: 'positive', label: 'Purple', dot: '#6d28d9', is: (s) => s.gram === 'positive' },
      { value: 'negative', label: 'Pink', dot: '#db2777', is: (s) => s.gram === 'negative' },
    ],
  },
  {
    // Flagella, not swimming: Nessa and Myra crawl without any, so filing
    // them under "doesn't swim" would say they don't move at all.
    key: 'swims',
    name: 'Flagella',
    options: [
      // Elia's are inside her body, which is why she twists rather than
      // swims, so she belongs with the ones that have them.
      { value: 'flagella', label: 'Yes', is: (s) => s.swims === 'flagella' || s.swims === 'twisting' },
      { value: 'none', label: 'No', is: (s) => s.swims === 'still' || s.swims === 'crawls' },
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
