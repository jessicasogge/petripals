// The pal picker: a card for each pal, with her picture, name and species,
// and a button to pick her. The pals are in alphabetical order by species,
// so it's easy to find the one you're looking for, then split into pages of
// eight (PAGE_SIZE in pals.js), shown one at a time
// with Back and More pals buttons to move between them.
// The microscope button shows every pal as she'd look after a
// Gram stain, with "Do the stain yourself" to walk the four steps that get
// there (game/gram-steps.js), and the Compare sizes button shows the pals'
// sizes relative to each other.
import { SPECIES } from './config.js';
import { speciesName } from './italics.js';
import { pageReady, watchLoading } from './loading.js';
import { bySpecies, cellLength, PALS, palTile, pickerPages, toScale } from './pals.js';
import { FILTERS, matching, optionFor } from './filters.js';
import { GRAM_STEPS } from './gram-steps.js';
import { paintPal, stainPal, unstainPal } from './stain.js';
import { track } from './track.js';

watchLoading();

// Counting what the picker's buttons get used for (see game/track.js), each
// once a visit, so one kid flipping back and forth doesn't look like a
// crowd. For the Gram stain that gives the whole run on the dashboard: how
// many turned it on, how many went on to do the stain themselves, which dye
// they stopped at, and how many saw it through.
const counted = new Set();
function countOnce(name, title) {
  if (counted.has(name)) return;
  counted.add(name);
  track(name, title);
}

const ordered = bySpecies(PALS);
const cards = new Map(ordered.map((pal) => [pal.id, card(pal)]));
const pagesBox = document.querySelector('.picker-pages');

// The pals a filter leaves out stay on the page, out of sight. The Gram
// stain and Compare sizes both reach for every pal's drawing by name, so
// taking her off the page altogether would leave them holding nothing.
const packedAway = document.createElement('div');
packedAway.hidden = true;
packedAway.className = 'filtered-out';
pagesBox.after(packedAway);

let pages = [];

// Deal the pals the filters leave into pages, and park the rest.
function layOut() {
  const kept = matching(ordered, chosen);
  const keptIds = new Set(kept.map((pal) => pal.id));
  packedAway.append(...ordered.filter((pal) => !keptIds.has(pal.id)).map((pal) => cards.get(pal.id)));
  pages = pickerPages(kept).map((pals, i) => {
    const grid = document.createElement('div');
    grid.className = 'picker-grid';
    grid.dataset.page = String(i + 1);
    grid.append(...pals.map((pal) => cards.get(pal.id)));
    return grid;
  });
  pagesBox.replaceChildren(...pages);
}

const back = document.querySelector('.pager-back');
const more = document.querySelector('.pager-more');
let current = 0;

const PAGE_KEY = 'petripals-picker-page';
const FILTER_KEY = 'petripals-picker-filters';

function savedPage() {
  try {
    const page = Number(sessionStorage.getItem(PAGE_KEY));
    // A page that no longer exists (fewer pals than before) opens page one.
    return Number.isInteger(page) && page > 0 && page < pages.length ? page : 0;
  } catch {
    return 0; // No storage (private browsing, etc.): page one, as before.
  }
}

function showPage(index) {
  // A filter can leave fewer pages than the one you were on, or none at all.
  current = Math.min(Math.max(index, 0), Math.max(pages.length - 1, 0));
  const index2 = current;
  try {
    sessionStorage.setItem(PAGE_KEY, String(index2));
  } catch {
    // See savedPage.
  }
  pages.forEach((grid, i) => {
    grid.hidden = i !== index2;
  });
  back.hidden = index2 === 0;
  more.hidden = index2 >= pages.length - 1;
  // With only one page there's nothing to page through.
  document.querySelector('.picker-pager').hidden = pages.length < 2;
}

back.addEventListener('click', () => {
  showPage(current - 1);
  // The Back button is gone on the first page, so keep the keyboard nearby.
  if (back.hidden) more.focus();
});
more.addEventListener('click', () => {
  showPage(current + 1);
  if (more.hidden) back.focus();
});
// What's been picked, kept for the trip to a pal and back, like the page.
function savedFilters() {
  try {
    const stored = JSON.parse(sessionStorage.getItem(FILTER_KEY)) ?? {};
    // Only choices that still exist: the roster can change under a stored one.
    return Object.fromEntries(
      Object.entries(stored).filter(([key, value]) => optionFor(key, value)),
    );
  } catch {
    return {}; // No storage, or nonsense in it: nothing picked, as before.
  }
}

const chosen = savedFilters();

const panel = document.querySelector('.filter-panel');
const filterBtn = document.querySelector('.filter-btn');

// A funnel in front of the word. Unicode has no emoji for one, and drawn it
// follows the button's color when the panel is open, which an emoji can't.
const funnel = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
funnel.setAttribute('class', 'filter-icon');
funnel.setAttribute('viewBox', '0 0 20 20');
funnel.setAttribute('aria-hidden', 'true');
const spout = document.createElementNS('http://www.w3.org/2000/svg', 'path');
spout.setAttribute('d', 'M2.8 3.6h14.4L11.4 11v5.1l-2.8 1.7V11z');
spout.setAttribute('fill', 'currentColor');
funnel.append(spout);
filterBtn.prepend(funnel);

// A row of chips per filter, each one on or off.
const chips = FILTERS.map((filter) => {
  const row = document.createElement('div');
  row.className = 'filter-row';
  const label = document.createElement('span');
  label.className = 'filter-label';
  label.textContent = filter.name;
  row.append(label);
  const buttons = filter.options.map((option) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'filter-chip';
    if (option.dot) {
      const dot = document.createElement('span');
      dot.className = 'filter-dot';
      dot.style.background = option.dot;
      dot.setAttribute('aria-hidden', 'true');
      chip.append(dot);
    }
    chip.append(option.label);
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', () => {
      // Tapping the one that's on turns it off again.
      if (chosen[filter.key] === option.value) delete chosen[filter.key];
      else chosen[filter.key] = option.value;
      refilter();
      countOnce('filter/on', 'Filtered the pals');
    });
    row.append(chip);
    return { chip, option };
  });
  panel.append(row);
  return { filter, buttons };
});

// Clearing the lot, for when tapping each one back off is a chore. Only
// there when there's something to clear.
const clear = document.createElement('button');
clear.type = 'button';
clear.className = 'filter-clear';
clear.textContent = 'Show all pals';
clear.addEventListener('click', () => {
  for (const key of Object.keys(chosen)) delete chosen[key];
  refilter();
});
panel.append(clear);

function showChips() {
  for (const { filter, buttons } of chips) {
    for (const { chip, option } of buttons) {
      chip.setAttribute('aria-pressed', String(chosen[filter.key] === option.value));
    }
  }
  clear.hidden = Object.keys(chosen).length === 0;
}

// A changed filter starts again at the first page of what's left.
function refilter() {
  try {
    sessionStorage.setItem(FILTER_KEY, JSON.stringify(chosen));
  } catch {
    // See savedPage.
  }
  showChips();
  layOut();
  showPage(0);
}

filterBtn.addEventListener('click', () => {
  const open = filterBtn.getAttribute('aria-expanded') !== 'true';
  filterBtn.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
});

// Open on arrival if something's already picked, so it's clear why there are
// fewer pals than there were.
if (Object.keys(chosen).length) {
  filterBtn.setAttribute('aria-expanded', 'true');
  panel.hidden = false;
}
showChips();
layOut();
showPage(savedPage());

// Her card: the whole card is the link that picks her.
function card(pal) {
  const link = document.createElement('a');
  link.className = 'pal-card';
  link.href = `./choose-mode.html?pal=${pal.id}`;

  const name = document.createElement('h2');
  name.textContent = pal.name;

  const { scientific, gram, faintStain } = SPECIES[pal.id];
  const species = document.createElement('p');
  species.className = 'species';
  species.append(...speciesName(scientific));
  // In microscope mode, a pal who barely takes the stain says so.
  if (faintStain) {
    const note = document.createElement('span');
    note.className = 'stain-note';
    note.textContent = "Doesn't stain well";
    species.append(note);
  }

  const tile = palTile(pal);
  tile.classList.add(`gram-${gram}`);
  if (faintStain) tile.classList.add('faint-stain');

  // In Compare sizes mode, about how long one cell really is (or a note that
  // says more). The ~ means about: sizes vary, and these are typical ones.
  const size = document.createElement('p');
  size.className = 'size-note';
  size.textContent = `~${SPECIES[pal.id].sizeNote ?? `${cellLength(pal)} µm`}`;

  link.append(tile, name, species, size);
  return link;
}

// The microscope button: switch every pal between her colors and her Gram
// stain colors. "Do the stain yourself" walks the four steps that get there,
// on these same pals, and ends on exactly the colors this button shows.
const shell = document.querySelector('.picker-shell');
const scope = document.querySelector('.scope-btn');
const caption = document.querySelector('.scope-caption');
const cta = document.querySelector('.stain-cta');
const ctaBtn = cta.querySelector('.stain-btn');
const stepList = document.querySelector('.stain-steps');
const stepCaption = document.querySelector('.stain-caption');

// Her drawing on whichever page she's on. Every page is made up front, so a
// step reaches all of them and holds as you page through.
const drawingOf = (id) => document.querySelector(`.pal-icon.${id} svg`);

// Paint every pal, or put her own colors back with `shades` left out.
function paintAll(shades) {
  for (const pal of PALS) {
    const svg = drawingOf(pal.id);
    unstainPal(svg);
    if (shades) paintPal(svg, shades(SPECIES[pal.id]));
  }
}

// How far through the steps we are: 0 before the first dye, or null when
// we're not doing the steps at all.
let step = null;

// A button per dye, in order.
const dyes = GRAM_STEPS.map((dye, i) => {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'stain-step';
  button.style.setProperty('--dye', dye.dye);
  const drop = document.createElement('span');
  drop.className = 'stain-drop';
  drop.setAttribute('aria-hidden', 'true');
  const label = document.createElement('span');
  label.textContent = dye.name;
  button.append(drop, label);
  button.addEventListener('click', () => takeStep(i + 1));
  item.append(button);
  stepList.append(item);
  return button;
});

function takeStep(next) {
  step = next;
  const dye = GRAM_STEPS[next - 1];
  paintAll(dye.shades);
  stepCaption.textContent = dye.says;
  showSteps();
  const dyeName = dye.name.toLowerCase().replace(/ /g, '-');
  countOnce(`gram-stain/dye/${dyeName}`, `Added ${dye.name.toLowerCase()} to the slide`);
  if (next === GRAM_STEPS.length) countOnce('gram-stain/finished', 'Finished the whole Gram stain');
}

// What the step row and the captions show. Once the last dye is on, the
// steps are done: the row goes away and the usual caption comes back, since
// the pals are now exactly as the Gram stain button leaves them.
function showSteps() {
  const walking = step !== null;
  const done = step === GRAM_STEPS.length;
  stepList.hidden = !walking || done;
  stepCaption.hidden = !walking;
  caption.hidden = !shell.classList.contains('stained') || (walking && !done);
  cta.hidden = !shell.classList.contains('stained') || (walking && !done);
  ctaBtn.textContent = done ? 'Do the stain again' : 'Do the stain yourself';
  dyes.forEach((button, i) => {
    button.classList.toggle('done', i < step);
    button.disabled = i !== step;
    button.setAttribute('aria-disabled', String(i !== step));
  });
}

function showStain(stained) {
  shell.classList.toggle('stained', stained);
  scope.setAttribute('aria-pressed', String(stained));
  scope.querySelector('.scope-label').textContent = stained ? 'Back to color' : 'Gram stain';
  // Turning it on or off leaves the steps, and shows the finished stain.
  step = null;
  showSteps();
  for (const pal of PALS) {
    const svg = drawingOf(pal.id);
    if (stained) stainPal(svg, SPECIES[pal.id]);
    else unstainPal(svg);
  }
}

scope?.addEventListener('click', () => {
  const stained = !shell.classList.contains('stained');
  showStain(stained);
  if (stained) countOnce('gram-stain/on', 'Turned on the Gram stain');
});

// Start the steps: back to her own colors, with the first dye to tap.
ctaBtn.addEventListener('click', () => {
  step = 0;
  paintAll(null);
  stepCaption.textContent = `Tap ${GRAM_STEPS[0].name.toLowerCase()} to begin.`;
  showSteps();
  countOnce('gram-stain/started', 'Started doing the stain themselves');
});

showSteps();

// The Compare sizes button: show one cell of every pal, shrunk around her
// body so the pals' sizes compare relative to each other (see toScale in
// pals.js), and back. It works in color or stained.
const scale = document.querySelector('.scale-btn');

function showScale(scaled) {
  shell.classList.toggle('to-scale', scaled);
  scale.setAttribute('aria-pressed', String(scaled));
  scale.querySelector('.scale-label').textContent = scaled ? 'Full size' : 'Compare sizes';
  document.querySelector('.scale-caption').hidden = !scaled;
  const stained = shell.classList.contains('stained');
  for (const pal of PALS) {
    const svg = document.querySelector(`.pal-icon.${pal.id} svg`);
    // A pal whose picture shows several cells shows just one of them.
    if (pal.cellArt) {
      svg.innerHTML = scaled ? pal.cellArt : pal.art;
      for (const wiggle of svg.querySelectorAll('animate')) wiggle.remove();
      if (stained) stainPal(svg, SPECIES[pal.id]);
    }
    if (scaled) {
      const { scale: by, x, y } = toScale(pal);
      svg.style.transformOrigin = `${x * 100}% ${y * 100}%`;
      svg.style.transform = `translate(${(0.5 - x) * 100}%, ${(0.5 - y) * 100}%) scale(${by})`;
    } else {
      svg.style.removeProperty('transform-origin');
      svg.style.removeProperty('transform');
    }
  }
}

scale?.addEventListener('click', () => {
  const scaled = !shell.classList.contains('to-scale');
  showScale(scaled);
  if (scaled) countOnce('compare-sizes/on', 'Turned on Compare sizes');
});

// All filled in: take the loading card away.
pageReady();
