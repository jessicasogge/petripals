// Entry point for the petri dish page: find the pal, mode and level picked in
// the URL and start the game with them:
//   petri-dish.html?pal=mona&level=2    classic, level 2
//   petri-dish.html?pal=mona&mode=mixed mixed culture against a random rival
//                                       (or &rivals=vi,elia for up to three)
//   petri-dish.html?pal=mona&mode=tumble Petri Picnic
//   petri-dish.html?pal=mona&mode=phage  Phage Attack (&level=2 for level 2)
import { antibioticsFor, placeAntibiotics } from './antibiotic.js';
import { LEVELS, MIXED, PHAGE, raceTarget, SPECIES, TUMBLE } from './config.js';
import { playGame } from './game.js';
import { speciesName } from './italics.js';
import { pageReady, watchLoading } from './loading.js';
import { scatterNutrients } from './nutrients.js';
import { dishPal, palById } from './pals.js';
import { playPhage } from './phage.js';
import { playRace } from './race.js';
import { listOf, rivalsFor } from './rivals.js';
import { watchInputMode } from './touch.js';
import { playTumble } from './tumble.js';

// Show touch or arrow-key directions, whichever fits the device.
watchInputMode();
// "Growing the colony…" while the next screen loads.
watchLoading();

const params = new URLSearchParams(window.location.search);
const choice = params.get('pal');
const mode = params.get('mode');
// Look her up in the roster rather than building a CSS selector from the
// address, so a mangled link (e.g. ?pal=mona"]) can't crash the page.
const chosen = palById(choice);
// Worked out once: with no rivals named in the address, mixed culture picks
// one at random, and the drawing has to be of whoever actually races.
const rivalIds = chosen && mode === 'mixed' ? rivalsFor(chosen.id, params.get('rivals')) : [];

// Only the drawings this mode asks for, hidden: yours, and in mixed culture
// the rivals', which race.js copies from here. Every pal used to go in, which
// is thirty drawings and seven hundred odd nodes for a dish showing one.
const drawings = chosen ? [chosen, ...rivalIds.map(palById)].map(dishPal) : [];
if (drawings.length) document.querySelector('.pal-mover').append(...drawings);

const pal = drawings[0];
// Level 1 unless the URL says otherwise.
const levelNumber = Math.min(Math.max(parseInt(params.get('level'), 10) || 1, 1), LEVELS.length);
const level = LEVELS[levelNumber - 1];

const drawingOf = (name) => drawings.find((el) => el.dataset.pal === name);

if (!pal) {
  // No pal (or an unknown one) in the URL: send them back to choose.
  window.location.replace('./pal-picker.html');
} else {
  if (mode === 'mixed') startMixed();
  else if (mode === 'tumble') startTumble();
  else if (mode === 'phage') startPhage();
  else startClassic();
  // The dish is set up: take the loading card away.
  pageReady();
}

function startClassic() {
  pal.removeAttribute('hidden');
  document.title = `PetriPals | ${pal.dataset.name} | Level ${levelNumber}`;
  const species = SPECIES[pal.dataset.pal];
  // Her name and species above the dish.
  const title = document.querySelector('.pal-name');
  title.textContent = pal.dataset.name;
  title.style.color = species.color;
  document.querySelector('.species-name').replaceChildren(...speciesName(species.scientific));
  const disks = placeAntibiotics(antibioticsFor(species.antibiotics, level.disks));
  const nutrients = scatterNutrients({ avoid: disks });
  playGame(pal, species, nutrients, disks, { level: levelNumber, target: level.target });
}

function startMixed() {
  pal.removeAttribute('hidden');
  const species = SPECIES[pal.dataset.pal];
  // The rivals in the address, or one at random; picked above, with the
  // drawings, so the race is against whoever was drawn.
  const rivals = rivalIds.map((id) => ({ svg: drawingOf(id), species: SPECIES[id] }));
  const rivalNames = rivals.map((rival) => rival.svg.dataset.name);
  const target = raceTarget(rivals.length);
  document.title = `PetriPals | ${pal.dataset.name} vs. ${listOf(rivalNames)}`;
  document.body.classList.add('mixed-mode');

  // "Mona vs. Vi and Elia" above the dish, each name in its pal's color, and
  // every species.
  const title = document.querySelector('.pal-name');
  title.replaceChildren(
    named(pal.dataset.name, species.color),
    ' vs. ',
    ...joined(rivals.map((rival) => [named(rival.svg.dataset.name, rival.species.color)])),
  );
  const speciesLine = document.querySelector('.species');
  speciesLine.replaceChildren(
    ...speciesName(species.scientific),
    ' vs. ',
    ...joined(rivals.map((rival) => speciesName(rival.species.scientific))),
  );

  const howTo = document.querySelector('.how-to-play');
  howTo.replaceChildren(
    `Race ${listOf(rivalNames)} to ${target} cells! `,
    // Arrow-key or touch wording, whichever fits the device (see styles.css).
    wording('for-keys', 'Use the arrow keys to eat nutrients.'),
    wording('for-touch', 'Touch the dish and slide your finger to eat nutrients.'),
    document.createElement('br'),
    `Any cell that eats a nutrient divides, so grab them before ${rivals.length > 1 ? 'your rivals do' : 'the rival does'}!`,
  );

  const nutrients = scatterNutrients({ count: MIXED.NUTRIENTS_PER_PAL * (rivals.length + 1) });
  playRace({ you: { svg: pal, species }, rivals, nutrients, target });
}

function startTumble() {
  pal.removeAttribute('hidden');
  const species = SPECIES[pal.dataset.pal];
  document.title = `PetriPals | ${pal.dataset.name} | Petri Picnic`;
  document.body.classList.add('tumble-mode');
  const title = document.querySelector('.pal-name');
  title.textContent = pal.dataset.name;
  title.style.color = species.color;
  document.querySelector('.species-name').replaceChildren(...speciesName(species.scientific));

  document.querySelector('.how-to-play').replaceChildren(
    `No steering! ${pal.dataset.name} swims straight ahead on her own. `,
    // Tap or key wording, whichever fits the device (see styles.css).
    wording('for-keys', 'Press the space bar'),
    wording('for-touch', 'Tap the dish'),
    ' to make her tumble and swim off a random new way.',
    document.createElement('br'),
    `Tumble when she's heading the wrong way, and grow to ${TUMBLE.TARGET} cells.`,
  );

  const nutrients = scatterNutrients({ count: TUMBLE.NUTRIENTS });
  playTumble({ you: { svg: pal, species }, nutrients, target: TUMBLE.TARGET });
}

function startPhage() {
  pal.removeAttribute('hidden');
  const species = SPECIES[pal.dataset.pal];
  // Level 1 unless the URL says otherwise.
  const level = Math.min(Math.max(parseInt(params.get('level'), 10) || 1, 1), PHAGE.LEVELS.length);
  document.title = `PetriPals | ${pal.dataset.name} | Phage Attack | Level ${level}`;
  document.body.classList.add('phage-mode');
  const title = document.querySelector('.pal-name');
  title.textContent = pal.dataset.name;
  title.style.color = species.color;
  document.querySelector('.species-name').replaceChildren(...speciesName(species.scientific));

  document.querySelector('.how-to-play').replaceChildren(
    `Eat ${PHAGE.LEVELS[level - 1].target} nutrients with ${pal.dataset.name} to win. Only those she eats count! `,
    `Level ${level} starts with ${PHAGE.LEVELS[level - 1].phages} ${PHAGE.LEVELS[level - 1].phages === 1 ? 'phage' : 'phages'}. `,
    // Arrow-key or touch wording, whichever fits the device (see styles.css).
    wording('for-keys', 'Use the arrow keys to swim.'),
    wording('for-touch', 'Touch the dish and slide your finger to swim.'),
    document.createElement('br'),
    `Phages infect cells, which burst and release more. Spread out your colony and keep ${pal.dataset.name} safe!`,
  );

  const nutrients = scatterNutrients({ count: PHAGE.NUTRIENTS });
  playPhage({ you: { svg: pal, species }, nutrients, level });
}

// Lists of nodes joined like listOf: "A", "A and B", "A, B and C".
function joined(parts) {
  return parts.flatMap((part, i) => {
    if (i === 0) return part;
    return [i === parts.length - 1 ? ' and ' : ', ', ...part];
  });
}

function named(text, color) {
  const span = document.createElement('span');
  span.textContent = text;
  span.style.color = color;
  return span;
}

function wording(className, text) {
  const span = document.createElement('span');
  span.className = className;
  span.textContent = text;
  return span;
}
