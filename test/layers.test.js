// How much of the dish the browser is asked to keep on the graphics card.
// Each promoted element gets a layer of its own and is composited every
// frame, so a dish that promotes everything costs far more than one that
// promotes the thing actually moving. These are the two rules that decide
// it, and both have been quietly expensive before, so they're pinned here.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Without comments, so the words in them aren't mistaken for declarations.
const css = readFileSync(new URL('../public/styles.css', import.meta.url), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '');

// The declarations inside the rule for exactly this selector.
function rule(selector) {
  const at = css.search(new RegExp(`(^|[},])\\s*${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{`, 'm'));
  expect(at, `no rule for ${selector}`).toBeGreaterThanOrEqual(0);
  const open = css.indexOf('{', at);
  return css.slice(open + 1, css.indexOf('}', open));
}

describe('what the dish puts on the graphics card', () => {
  it('promises only the pal you steer will move', () => {
    // A full dish is the player and up to eight offspring. will-change on
    // every one of them promoted nine drawings for the sake of the one
    // being steered.
    expect(rule('.pal-mover')).not.toMatch(/will-change/);
    expect(rule('.pal-mover.player')).toMatch(/will-change:\s*transform/);
  });

  it('draws the zone of inhibition without a blur filter', () => {
    // A filter gives the ring a layer of its own, and the ring is resized
    // and rescaled all through a level. Its soft edge comes from the last
    // stops of its gradient instead, which costs nothing.
    const zone = rule('.zone');
    expect(zone).not.toMatch(/filter:/);
    expect(zone).toMatch(/radial-gradient/);
    // The rim still reaches the very edge, where touching it ends the game.
    expect(zone).toMatch(/rgba\(206, 192, 110, 0\) 100%/);
  });
});
