// The picker's search box: start typing a pal's name or her species and only
// the pals that match stay on the page (wired up in game/pal-picker.js).
//
// It narrows what's already there rather than looking anything up: every pal
// is on the page from the start, so a match is a plain test of what she
// begins with.
import { SPECIES } from './config.js';
import { track } from './track.js';

const NOTHING_FOUND = 'No pals match. Try the start of a name or a species.';

// One case, no stray spaces: both what's typed and what it's matched against
// go through this, so they meet on the same terms.
export function tidy(value) {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

// What a pal can be found by: her name, and each word of her species, so
// both halves of it count. A kid who's heard of strep throat finds Scarlett
// on Streptococcus, and one who's heard of pneumonia finds Penny and Myra on
// pneumoniae.
export function searchKeys(pal) {
  // The species name carries *asterisks* around the part that goes in
  // italics (see game/italics.js). They never reach the page, so nobody
  // types them either.
  const { scientific } = SPECIES[pal.id];
  return [pal.name, ...scientific.replace(/\*/g, '').split(' ')].map(tidy);
}

// The pals `term` finds, in the order they were given: the ones where one of
// those starts with it, so typing "a" is the pals filed under A rather than
// every pal with an a in her somewhere. Nothing typed finds everyone.
export function palsMatching(pals, term) {
  const wanted = tidy(term);
  if (!wanted) return [...pals];
  return pals.filter((pal) => searchKeys(pal).some((key) => key.startsWith(wanted)));
}

// `showMatches` puts those pals on the page in place of the pages of eight;
// `showAll` puts the pages back. Both live in game/pal-picker.js, which owns
// the pages.
export function watchSearch({ pals, showAll, showMatches }) {
  const input = document.querySelector('.pal-search-input');
  const clear = document.querySelector('.pal-search-clear');
  const count = document.querySelector('.pal-search-count');
  let counted = false;

  function run() {
    clear.hidden = input.value === '';
    const term = tidy(input.value);
    if (!term) {
      count.textContent = '';
      showAll();
      return;
    }
    const found = palsMatching(pals, term);
    count.textContent = found.length ? `${found.length} of ${pals.length} pals` : NOTHING_FOUND;
    showMatches(found);
    // Once a visit, so one kid trying four spellings doesn't look like four.
    if (!counted) {
      counted = true;
      track('pal-search/used', 'Searched for a pal');
    }
  }

  input.addEventListener('input', run);
  input.addEventListener('keydown', (event) => {
    // Escape empties the box, the way a search field is expected to.
    if (event.key !== 'Escape' || input.value === '') return;
    input.value = '';
    run();
  });
  clear.addEventListener('click', () => {
    input.value = '';
    run();
    // The button is gone the moment the box is empty, so hand the keyboard
    // back to the field rather than letting it fall to the top of the page.
    input.focus();
  });

  // A reload keeps what was typed, so start from whatever is in the box.
  run();
}
