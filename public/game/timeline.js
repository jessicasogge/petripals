// Through the years: one moment per pal, oldest first, taken from the fun
// facts she already has (`facts` in config.js). Nothing here is written
// twice; the page is the roster in the order the world ran into them.
import { factsOf, SPECIES } from './config.js';
import { plainText, speciesName } from './italics.js';
import { pageReady, watchLoading } from './loading.js';
import { PALS, palById, palTile } from './pals.js';

// Years the game might mention: old enough for Bory, new enough for Sallie.
const YEAR = /\b(1[5-9]\d\d|20[0-2]\d)\b/;

// The first year a fact names, or null for one that names none.
export function yearIn(fact) {
  const found = plainText(fact).match(YEAR);
  return found ? Number(found[1]) : null;
}

// One moment each: her earliest dated fact. Picking the earliest is a rule
// rather than a judgement, so nobody has to decide which of Penny's two
// turns at proving DNA carries genes is the better story.
export function momentFor(id) {
  const dated = factsOf(SPECIES[id])
    .map((fact) => ({ fact, year: yearIn(fact) }))
    .filter((moment) => moment.year !== null)
    .sort((a, b) => a.year - b.year);
  return dated[0] ?? null;
}

// Every pal who has one, oldest first. Two in the same year go in the order
// the roster has them, so the page doesn't shuffle between visits.
export function moments(ids = PALS.map((pal) => pal.id)) {
  return ids
    .map((id) => ({ id, ...momentFor(id) }))
    .filter((moment) => moment.year)
    .sort((a, b) => a.year - b.year);
}

watchLoading();

const list = document.querySelector('.timeline');
for (const { id, year, fact } of moments()) {
  const pal = palById(id);
  const item = document.createElement('li');
  item.className = 'tl-item';

  const when = document.createElement('span');
  when.className = 'tl-year';
  when.textContent = year;

  // Her picture links to her page, the way her card on the picker does.
  // palTile hides the drawing from screen readers, so the link says her name.
  const link = document.createElement('a');
  link.className = 'tl-pal';
  link.href = `./pal-profile.html?pal=${id}`;
  link.setAttribute('aria-label', pal.name);
  const tile = palTile(pal);
  tile.classList.add('tl-tile');
  link.append(tile);

  const body = document.createElement('div');
  body.className = 'tl-body';
  // Her name and her species on one line, so the fact underneath gets the
  // full width of the card.
  const head = document.createElement('p');
  head.className = 'tl-head';
  const who = document.createElement('span');
  who.className = 'tl-name';
  who.textContent = pal.name;
  const species = document.createElement('span');
  species.className = 'tl-species';
  species.append(...speciesName(SPECIES[id].scientific));
  head.append(who, species);
  const what = document.createElement('p');
  what.className = 'tl-what';
  what.textContent = plainText(fact);
  body.append(head, what);

  item.append(when, link, body);
  list.append(item);
}

pageReady();
