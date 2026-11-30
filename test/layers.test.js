// What the dish asks the graphics card to keep. Each promoted element gets
// a layer of its own and is composited every frame, so these two rules are
// pinned: both have been quietly expensive before.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Without comments, so the words in them aren't read as declarations.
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
    expect(rule('.pal-mover')).not.toMatch(/will-change/);
    expect(rule('.pal-mover.player')).toMatch(/will-change:\s*transform/);
  });

  it('draws the zone of inhibition without a blur filter', () => {
    const zone = rule('.zone');
    expect(zone).not.toMatch(/filter:/);
    expect(zone).toMatch(/radial-gradient/);
    // The rim still reaches the very edge, where touching it ends the game.
    expect(zone).toMatch(/rgba\(206, 192, 110, 0\) 100%/);
  });
});
