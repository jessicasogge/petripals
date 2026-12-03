// The facts Who's That Pal? asks (whos-that-pal.js), which are the ones
// marked quiz() in config.js: the ones that name a single pal. They live
// there, beside her other facts, so a fact is only ever written once.
import { SPECIES, quizFactsOf } from './config.js';

export const QUIZ_FACTS = Object.fromEntries(
  Object.entries(SPECIES).map(([id, species]) => [id, quizFactsOf(species)]),
);
