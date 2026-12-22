// Microscope mode: every pal as she'd look after a Gram stain. Gram-positive
// pals stay purple, Gram-negative ones turn pink, all in the same few shades
// so they match. A pal who barely takes the stain shows only a pale version
// of hers: Elia a pale pink, Marina (her waxy wall keeps it out) a pale purple.
//
// Turned on with the microscope button on the picker.

// The shades for each stain: `outline` for outlines, `body` for her body,
// `light` for shines and lighter parts, and `eyes` for her eyes and smile.
export const STAINS = {
  positive: { outline: '#5b21b6', body: '#a78bfa', light: '#ede9fe', eyes: '#2e1065' },
  negative: { outline: '#be185d', body: '#f9a8d4', light: '#fdf2f8', eyes: '#831843' },
  faint: { outline: '#f472b6', body: '#fce7f3', light: '#fff7fb', eyes: '#be185d' },
  faintPositive: { outline: '#a78bfa', body: '#ede9fe', light: '#f8f6ff', eyes: '#5b21b6' },
};

// Which shades a pal gets.
export function stainOf(species) {
  if (species.faintStain) return species.gram === 'positive' ? STAINS.faintPositive : STAINS.faint;
  return STAINS[species.gram];
}

// How light a color is, from 0 (black) to 1 (white).
function lightness(color) {
  const hex = color.replace('#', '');
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join('') : hex;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255);
  return (Math.max(r, g, b) + Math.min(r, g, b)) / 2;
}
const isColor = (value) => /^#[\da-f]{3}([\da-f]{3})?$/i.test(value ?? '');

// The stain shade for one part of her drawing, or null to leave it alone
// (white shines, the pink of her cheeks, anything with no color).
function shadeFor(element, attribute, stain) {
  // A part can say what it is (data-stain="body"), for a body its lightness
  // would read wrong: too dark to tell from an outline (Marina's persimmon,
  // Bree's marigold, Nessa's peacock) or too light to tell from a shine
  // (Cutie's cream).
  const role = element.getAttribute('data-stain');
  // A glow (Cutie's fluorescence) is not something a Gram stain shows, so
  // microscope mode switches it off instead of recoloring it. Its fill is a
  // gradient rather than a color, so this comes before the color check.
  if (role === 'glow') return attribute === 'fill' ? 'none' : null;
  const color = element.getAttribute(attribute);
  if (!isColor(color)) return null;
  const light = lightness(color);
  if (light > 0.99) return null; // white
  if (role && stain[role]) return stain[role];
  if (element.closest('.face')) {
    // Her eyes, smile and glasses frames: dark parts only, so her cheeks stay pink.
    return light < 0.45 ? stain.eyes : null;
  }
  // Darker parts are outlines (or her eyes, if very dark and filled in);
  // lighter ones are her body (some bodies are drawn as thick lines), and the
  // lightest are shines.
  if (light < 0.35 && attribute === 'fill') return stain.eyes;
  if (light < 0.65) return stain.outline;
  return light < 0.87 ? stain.body : stain.light;
}

// Paint `svg`, one of her drawings from pals.js, in one set of shades (the
// shape of a STAINS entry). Her own colors stay in the drawing underneath,
// so unstainPal puts them back. The Gram stain mini-game (game/gram-stain.js)
// uses this for the steps along the way, like the washed out cells after the
// alcohol rinse.
export function paintPal(svg, shades) {
  for (const element of svg.querySelectorAll('[fill], [stroke]')) {
    for (const attribute of ['fill', 'stroke']) {
      const shade = shadeFor(element, attribute, shades);
      if (shade) element.style.setProperty(attribute, shade);
    }
  }
}

// Stain her the way microscope mode does: the shades her species gets.
export function stainPal(svg, species) {
  paintPal(svg, stainOf(species));
}

export function unstainPal(svg) {
  for (const element of svg.querySelectorAll('[fill], [stroke]')) {
    element.style.removeProperty('fill');
    element.style.removeProperty('stroke');
  }
}
