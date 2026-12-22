// Checks that the game's settings in config.js are complete and sensible.
// (The pals' names and drawings are checked in pals.test.js.)
import { describe, expect, it } from 'vitest';
import { GAME, LEVELS, MIXED, SPECIES, factText, factsOf, quizFactsOf } from '../public/game/config.js';
import { PALS as DRAWINGS } from '../public/game/pals.js';

const PALS = Object.keys(SPECIES);

// How readable one color is on another (WCAG contrast ratio, 1 to 21).
function contrast(a, b) {
  const luminance = (hex) => {
    const [r, g, b2] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
    const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b2);
  };
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('pals', () => {
  it('keys every pal by a short lowercase id, used in addresses like ?pal=mona', () => {
    expect(PALS.length).toBeGreaterThan(1);
    for (const pal of PALS) expect(pal).toMatch(/^[a-z]+$/);
  });

  it.each(PALS)('%s is either a rod or a coccus, with what that kind needs', (pal) => {
    const species = SPECIES[pal];
    expect(['rod', 'coccus']).toContain(species.kind);
    if (species.kind === 'rod') {
      expect(species.body.length).toBeGreaterThan(0);
      if (species.size !== undefined) {
        expect(species.size).toBeGreaterThan(0);
        expect(species.size).toBeLessThanOrEqual(12);
      }
    } else {
      expect(['chain', 'cluster', 'tetrad']).toContain(species.layout);
      for (const part of ['fill', 'stroke', 'highlight', 'dark']) {
        expect(species.colors[part]).toMatch(/^#[0-9a-f]{6}$/i);
      }
    }
  });

  it('makes Scarlett a chain (Streptococcus) and Goldie a cluster (Staphylococcus)', () => {
    expect(SPECIES.scarlett.layout).toBe('chain');
    expect(SPECIES.goldie.layout).toBe('cluster');
  });

  it('makes Ari a Gram-negative chain of round cells, with a heterocyst every fifth cell', () => {
    const { kind, layout, gram, heterocyst } = SPECIES.ari;
    expect(kind).toBe('coccus');
    expect(layout).toBe('chain');
    expect(gram).toBe('negative');
    expect(heterocyst.every).toBe(5);
    for (const part of ['fill', 'stroke', 'highlight']) expect(heterocyst[part]).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it('makes Marina a Gram-positive rod traced along her curve, end to end', () => {
    const { kind, layout, gram, body } = SPECIES.marina;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(gram).toBe('positive');
    // Her rod runs from x 44 to 156 in her 200-wide dish drawing, centered at 100,
    // and is 34 thick (17 each side), dipping in the middle.
    expect(Math.min(...body.map(([x]) => x))).toBeCloseTo(-56 / 200, 2);
    expect(Math.max(...body.map(([x]) => x))).toBeCloseTo(56 / 200, 2);
    for (const [, , r] of body) expect(r).toBeCloseTo(17 / 200, 3);
    const ys = body.map(([, y]) => y);
    expect(Math.max(...ys)).toBeGreaterThan(ys[0]);
    expect(Math.max(...ys)).toBeGreaterThan(ys.at(-1));
  });

  it('makes Dina a Deinococcus that grows in squares of four (tetrads)', () => {
    expect(SPECIES.dina.kind).toBe('coccus');
    expect(SPECIES.dina.layout).toBe('tetrad');
    expect(SPECIES.dina.maxCells).toBe(4);
    expect(SPECIES.dina.gram).toBe('positive');
  });

  it('makes Penny a Streptococcus whose chains stop at pairs (Streptococcus pneumoniae)', () => {
    expect(SPECIES.penny.kind).toBe('coccus');
    expect(SPECIES.penny.layout).toBe('chain');
    expect(SPECIES.penny.maxCells).toBe(2);
  });

  it('makes Nessa a Gram-negative coccus that grows in pairs of kidney beans (Neisseria meningitidis)', () => {
    expect(SPECIES.nessa.kind).toBe('coccus');
    expect(SPECIES.nessa.layout).toBe('chain');
    expect(SPECIES.nessa.maxCells).toBe(2);
    expect(SPECIES.nessa.shape).toBe('bean');
    expect(SPECIES.nessa.gram).toBe('negative');
  });

  it('makes Cora a Gram-positive Corynebacterium that grows in pairs of clubs', () => {
    expect(SPECIES.cora.kind).toBe('coccus');
    expect(SPECIES.cora.layout).toBe('chain');
    expect(SPECIES.cora.maxCells).toBe(2);
    expect(SPECIES.cora.shape).toBe('club');
    expect(SPECIES.cora.gram).toBe('positive');
  });

  it('makes Myra a tiny rod-style pal traced along her body and out to her tip', () => {
    const { kind, layout, size, body, faintStain } = SPECIES.myra;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(faintStain).toBe(true); // no cell wall, so she barely stains
    expect(size).toBeLessThan(12);
    // From the back of her body (x 26) to her tip (x 160) in her 160-wide
    // drawing, centered at 94.
    expect(Math.min(...body.map(([x, , r]) => x - r))).toBeCloseTo(-68 / 160, 2);
    expect(Math.max(...body.map(([x, , r]) => x + r))).toBeCloseTo(64.5 / 160, 2);
    // Her body is much wider than her neck.
    const radii = body.map(([, , r]) => r);
    expect(Math.max(...radii)).toBeGreaterThan(3 * Math.min(...radii));
  });

  it('makes Cleo a big Gram-positive rod traced end to end along her boxcar body', () => {
    const { kind, layout, gram, size, body } = SPECIES.cleo;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(gram).toBe('positive');
    expect(size).toBe(9.5); // drawn between Diffany and Terra
    // From one end (x 32) to the other (x 168) in her 160-wide drawing,
    // centered at 100, and 60 tall.
    expect(Math.min(...body.map(([x, , r]) => x - r))).toBeCloseTo(-68 / 160, 2);
    expect(Math.max(...body.map(([x, , r]) => x + r))).toBeCloseTo(68 / 160, 2);
    for (const [, y, r] of body) expect(Math.abs(y) + r).toBeCloseTo(30 / 160, 2);
  });

  it('gives Mirabelle her ordinary length, not the swarmer cell she stretches into', () => {
    const { kind, gram, swims, micrometers, facts } = SPECIES.mirabelle;
    expect(kind).toBe('rod');
    expect(gram).toBe('negative');
    expect(swims).toBe('flagella');
    // A swarming Proteus runs 20 to 80 micrometers. Her picture is one
    // ordinary cell, so Compare sizes has to measure that one, not the other.
    expect(micrometers).toBe(2);
    // And her facts say which cell that is, so the long one isn't a surprise.
    expect(facts.map((f) => f.text ?? f).join(' ')).toContain('As a swimmer');
    // She's intrinsically resistant to both, and the game has no resistant disks.
    const codes = SPECIES.mirabelle.antibiotics.map((a) => a.code);
    expect(codes).not.toContain('F'); // nitrofurantoin
    expect(codes).not.toContain('CT'); // colistin
  });

  it('gives Indie the same build as Pearl, and the indole test that tells them apart', () => {
    const { kind, gram, swims, micrometers, cellMicrometers, facts } = SPECIES.indie;
    expect(kind).toBe('rod');
    expect(gram).toBe('negative');
    expect(swims).toBe('still');
    expect(SPECIES.pearl.swims).toBe('still');
    // Her picture is a cell in a capsule, and she runs longer than Pearl.
    expect(cellMicrometers).toBeLessThan(micrometers);
    expect(cellMicrometers).toBeGreaterThan(SPECIES.pearl.cellMicrometers);
    // Her name is the test, so her facts have to say what the test is.
    const text = facts.map((f) => f.text ?? f).join(' ');
    expect(text).toContain('indole test');
    // Both are born resistant, and the game has no resistant disks.
    for (const pal of ['indie', 'pearl']) {
      expect(SPECIES[pal].antibiotics.map((a) => a.code), pal).not.toContain('AMP');
    }
  });

  it('puts the drugs Elizabeth is treated with on her plate, and no others', () => {
    const { kind, gram, swims, antibiotics, facts } = SPECIES.elizabeth;
    expect(kind).toBe('rod');
    expect(gram).toBe('negative');
    expect(swims).toBe('still');
    // A carbapenem or a cephalosporin would be the usual answer for a
    // Gram-negative rod and the wrong one for her, so neither is here.
    expect(antibiotics.map((a) => a.code)).toEqual(['MI', 'RA', 'LVX', 'SXT', 'CIP']);
    expect(antibiotics.every((a) => a.zone !== null)).toBe(true);
    // The panel runs widest to narrowest, and that order is the lesson: the
    // tetracycline over the quinolones, and SXT mid-panel, not leading.
    const zones = antibiotics.map((a) => a.zone);
    expect([...zones].sort((a, b) => b - a)).toEqual(zones);
    const of = (code) => antibiotics.find((a) => a.code === code).zone;
    expect(of('LVX')).toBeGreaterThan(of('CIP'));
    expect(of('SXT')).toBeLessThan(of('MI'));
    // Her pigment is argued over, so her facts must not promise it.
    const text = facts.map((f) => f.text ?? f).join(' ');
    expect(text).toContain('faint yellow');
    expect(text).toContain('filament');
  });

  it('makes Sandy a pair of coccobacilli that cannot swim, with no ampicillin disk', () => {
    const { kind, gram, swims, layout, maxCells, shape, micrometers, cellMicrometers, facts } = SPECIES.sandy;
    expect(kind).toBe('coccus');
    expect(shape).toBe('oval');
    expect(layout).toBe('chain');
    expect(maxCells).toBe(2); // a pair, never a longer chain
    expect(gram).toBe('negative');
    expect(swims).toBe('still');
    // Her picture is the pair, so Compare sizes measures one cell of it.
    expect(cellMicrometers).toBeLessThan(micrometers);
    // What she's known for, and the reason for her color.
    expect(facts.map((f) => f.text ?? f).join(' ')).toContain('dry surface');
    // Her strains resist it, and the game has no resistant disks.
    expect(SPECIES.sandy.antibiotics.map((a) => a.code)).not.toContain('AMP');
  });

  it('makes Vera a Gram-positive chain of oval cocci, up to four, with no vancomycin or gentamicin disk', () => {
    const { kind, layout, maxCells, shape, gram, antibiotics } = SPECIES.vera;
    expect(kind).toBe('coccus');
    expect(layout).toBe('chain');
    expect(maxCells).toBe(4);
    expect(shape).toBe('oval');
    expect(gram).toBe('positive');
    // She's vancomycin-resistant (VRE), and the game has no resistant disks.
    expect(antibiotics.map((a) => a.code)).not.toContain('VA');
    // Gentamicin only helps another drug against enterococci, so it isn't a
    // disk that stops her on its own.
    expect(antibiotics.map((a) => a.code)).not.toContain('GM');
  });

  it('makes Hallie a Gram-negative rod traced along her S-shaped spiral', () => {
    const { kind, layout, gram, body } = SPECIES.hallie;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(gram).toBe('negative');
    // Her spiral runs from x 44 to 150 in her 196-wide dish drawing, centered
    // at 110, and is 36 thick (18 each side).
    expect(Math.min(...body.map(([x]) => x))).toBeCloseTo(-66 / 196, 2);
    expect(Math.max(...body.map(([x]) => x))).toBeCloseTo(40 / 196, 2);
    for (const [, , r] of body) expect(r).toBeCloseTo(18 / 196, 3);
    // It waves: up at one end, down in the middle of her lower curve.
    const ys = body.map(([, y]) => y);
    expect(Math.min(...ys)).toBeLessThan(ys[0]);
    expect(Math.max(...ys)).toBeGreaterThan(ys.at(-1));
  });

  it('makes Sallie a rod that swims apart after dividing, like Mona', () => {
    expect(SPECIES.sallie.kind).toBe('rod');
    expect(SPECIES.sallie.layout).toBeUndefined();
    expect(SPECIES.sallie.gram).toBe('negative');
  });

  it('makes Terra a rod that swims apart after dividing, with her spore end traced wider than her rod', () => {
    const { kind, gram, body } = SPECIES.terra;
    expect(kind).toBe('rod');
    expect(gram).toBe('positive');
    const widest = Math.max(...body.map(([, , r]) => r));
    expect(body.at(-1)[2]).toBe(widest); // the spore, at her front end
    expect(body.at(-1)[0]).toBe(Math.max(...body.map(([x]) => x)));
  });

  it('makes Colette a Gram-negative rod that swims apart after dividing, traced along her long, slim rod', () => {
    const { kind, layout, gram, body } = SPECIES.colette;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(gram).toBe('negative');
    // Her rod is 132 wide and 44 tall in her 192-wide dish drawing.
    const rod = body.filter(([, , r]) => r > 0.05);
    expect(Math.max(...rod.map(([x, , r]) => x + r))).toBeCloseTo(66 / 192, 2);
    expect(Math.max(...rod.map(([, , r]) => r))).toBeCloseTo(22 / 192, 2);
  });

  it('makes Pearl a Gram-negative rod traced around her capsule, not just the rod inside it', () => {
    const { kind, layout, gram, body } = SPECIES.pearl;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(gram).toBe('negative');
    // Her capsule is 140 wide and 90 tall in her 156-wide dish drawing.
    expect(Math.max(...body.map(([x, , r]) => x + r))).toBeCloseTo(70 / 156, 2);
    expect(Math.max(...body.map(([, , r]) => r))).toBeCloseTo(45 / 156, 2);
  });

  it('makes Frannie a small Gram-negative rod that splits apart, traced along her rod and up into her ears', () => {
    const { kind, layout, gram, size, body, antibiotics } = SPECIES.frannie;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(gram).toBe('negative');
    expect(size).toBeLessThan(12);
    // Her rod is 84 wide and 48 tall (outline and all) in her 156-wide dish drawing.
    const rod = body.filter(([, y]) => y === 0);
    expect(Math.max(...rod.map(([x, , r]) => x + r))).toBeCloseTo(42 / 156, 2);
    expect(Math.max(...rod.map(([, , r]) => r))).toBeCloseTo(24 / 156, 2);
    // Her two ears, above her rod (up is negative y).
    const ears = body.filter(([, y]) => y < 0);
    expect(ears).toHaveLength(2);
    expect(antibiotics[0].code).toBe('GM');
  });

  it('makes Bree a Gram-negative coccobacillus shaped like Coco, a little bigger', () => {
    const { kind, layout, gram, body, antibiotics } = SPECIES.bree;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(gram).toBe('negative');
    // Her rod is 100 wide and 68 tall (outline and all) in her 120-wide dish drawing.
    expect(Math.max(...body.map(([x, , r]) => x + r))).toBeCloseTo(50 / 120, 2);
    expect(Math.max(...body.map(([, , r]) => r))).toBeCloseTo(34 / 120, 2);
    // Drawn a little bigger than Coco in the dish.
    const length = (id) => Math.max(...SPECIES[id].body.map(([x, , r]) => x + r)) * SPECIES[id].size;
    expect(length('bree')).toBeGreaterThan(length('coco'));
    expect(antibiotics[0].code).toBe('DO');
  });

  it('makes Electra a Gram-negative rod that splits and slides apart, traced along her straight rod', () => {
    const { kind, layout, gram, body } = SPECIES.electra;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(gram).toBe('negative');
    for (const [, y] of body) expect(y).toBe(0); // straight, like the other rods
  });

  it("makes Diffany a big Gram-positive rod with her spore's bulge near her front end, not at the tip like Terra's", () => {
    const { kind, gram, size, body } = SPECIES.diffany;
    expect(kind).toBe('rod');
    expect(gram).toBe('positive');
    expect(size).toBeGreaterThan(SPECIES.terra.size);
    const widest = Math.max(...body.map(([, , r]) => r));
    const [x, , r] = body.at(-1); // the bulge over her spore
    expect(r).toBe(widest);
    // Toward her front end, but no farther out than her rod's tip.
    const rodTip = Math.max(...body.slice(0, -1).map(([bx, , br]) => bx + br));
    expect(x).toBeGreaterThan(0);
    expect(x + r).toBeLessThanOrEqual(rodTip + 1e-9);
  });

  it('makes Lissie a Gram-positive rod that tumbles apart after dividing, like Sallie', () => {
    expect(SPECIES.lissie.kind).toBe('rod');
    expect(SPECIES.lissie.layout).toBeUndefined();
    expect(SPECIES.lissie.gram).toBe('positive');
  });

  it('makes Nova a Gram-positive rod that breaks apart, traced widest at her hub and out along her branches', () => {
    const { kind, layout, gram, body } = SPECIES.nova;
    expect(kind).toBe('rod');
    expect(layout).toBeUndefined();
    expect(gram).toBe('positive');
    const widest = Math.max(...body.map(([, , r]) => r));
    expect(body[0][2]).toBe(widest); // her hub
    // Her branches reach every side, not just left and right like a rod.
    expect(body.some(([, y]) => y < -0.3)).toBe(true);
    expect(body.some(([, y]) => y > 0.3)).toBe(true);
  });

  it('makes Ivy a Bacillus like Ceres: rod-shaped cells in chains, longer than hers', () => {
    expect(SPECIES.ivy.kind).toBe('coccus'); // grows with the chain code
    expect(SPECIES.ivy.layout).toBe('chain');
    expect(SPECIES.ivy.shape).toBe('rod');
    expect(SPECIES.ivy.maxCells).toBeGreaterThan(SPECIES.ceres.maxCells);
  });

  it('makes Ceres a Bacillus: rod-shaped cells in short chains of up to three', () => {
    expect(SPECIES.ceres.kind).toBe('coccus'); // grows with the chain code
    expect(SPECIES.ceres.layout).toBe('chain');
    expect(SPECIES.ceres.maxCells).toBe(3);
    expect(SPECIES.ceres.shape).toBe('rod');
  });

  it.each(PALS)("gives %s a sensible chain or cluster size, if she has her own", (pal) => {
    const { maxCells } = SPECIES[pal];
    if (maxCells === undefined) return;
    expect(Number.isInteger(maxCells)).toBe(true);
    expect(maxCells).toBeGreaterThanOrEqual(2);
    expect(maxCells).toBeLessThanOrEqual(GAME.GROUP_CAP);
  });
});

describe('names above the dish', () => {
  it.each(PALS)("writes %s's species the scientific way: Genus species, or *Genus* Serovar", (pal) => {
    // A serovar (Typhi) is capitalized and never in italics, so a name with
    // one marks just the genus for italics.
    expect(SPECIES[pal].scientific).toMatch(/^([A-Z][a-z]+ [a-z]+|\*[A-Z][a-z]+\* [A-Z][a-z]+)$/);
  });

  it('writes Sallie as Salmonella Typhi, with only the genus in italics', () => {
    expect(SPECIES.sallie.scientific).toBe('*Salmonella* Typhi');
  });

  it.each(PALS)("colors %s's name so it's easy to read on the page", (pal) => {
    expect(SPECIES[pal].color).toMatch(/^#[0-9a-f]{6}$/i);
    // The page behind the title is a pale mint (#dcfcf5). 3:1 is the
    // standard minimum for large, bold text like her name.
    expect(contrast(SPECIES[pal].color, '#dcfcf5')).toBeGreaterThanOrEqual(3);
  });

  it('gives every pal her own name color', () => {
    const colors = PALS.map((pal) => SPECIES[pal].color.toLowerCase());
    expect(new Set(colors).size).toBe(colors.length);
  });
});

describe('levels', () => {
  it('get harder every level: one more disk and a bigger colony to grow', () => {
    for (let i = 1; i < LEVELS.length; i++) {
      expect(LEVELS[i].disks).toBe(LEVELS[i - 1].disks + 1);
      expect(LEVELS[i].target).toBeGreaterThan(LEVELS[i - 1].target);
    }
  });

  it('start with one disk and a small colony', () => {
    expect(LEVELS[0]).toEqual({ disks: 1, target: 4 });
  });
});

describe('game settings', () => {
  it('are all positive numbers', () => {
    for (const [name, value] of Object.entries(GAME)) {
      expect(typeof value, name).toBe('number');
      expect(value, name).toBeGreaterThan(0);
    }
  });

  it('keep the disks inside the dish and clear of where the pal starts', () => {
    expect(GAME.DISK_MIN_DISTANCE).toBeLessThan(GAME.DISK_MAX_DISTANCE);
    // The farthest disk, buffer and all, still sits inside the rim.
    expect(GAME.DISK_MAX_DISTANCE + GAME.DISK_RADIUS + GAME.ZONE_MAX_WIDTH).toBeLessThan(1);
  });

  it('let a chain or cluster hold at least a few cells', () => {
    expect(Number.isInteger(GAME.GROUP_CAP)).toBe(true);
    expect(GAME.GROUP_CAP).toBeGreaterThanOrEqual(4);
  });
});

describe('real sizes', () => {
  it('gives every pal the real length of her picture, in micrometers', () => {
    for (const [pal, { micrometers }] of Object.entries(SPECIES)) {
      expect(micrometers, pal).toBeGreaterThan(0);
      expect(micrometers, pal).toBeLessThanOrEqual(30);
    }
    // Frannie is the tiniest and Ari, a string of cells, the longest.
    const sizes = Object.entries(SPECIES).sort((a, b) => a[1].micrometers - b[1].micrometers).map(([pal]) => pal);
    expect(sizes[0]).toBe('frannie');
    expect(sizes.at(-1)).toBe('ari');
  });

  it("gives one cell's length for each pal whose picture shows several cells, or more than her cell", () => {
    const groups = Object.keys(SPECIES).filter((pal) => SPECIES[pal].cellMicrometers).sort();
    // Pairs, chains and clusters, plus Astrid's stalks and two capsules.
    expect(groups).toEqual(['ari', 'astrid', 'ceres', 'cora', 'dina', 'goldie', 'indie', 'ivy', 'nessa', 'pearl', 'penny', 'sandy', 'scarlett', 'vera']);
    for (const pal of groups) {
      expect(SPECIES[pal].cellMicrometers, pal).toBeLessThan(SPECIES[pal].micrometers);
    }
  });
});

describe('how each pal gets around', () => {
  const WAYS = ['flagella', 'twisting', 'crawls', 'still'];

  it('gives every pal one way, and every way a rival speed and a note', () => {
    for (const [pal, species] of Object.entries(SPECIES)) {
      expect(WAYS, pal).toContain(species.swims);
    }
    expect(Object.keys(MIXED.RIVAL_SPEEDS).sort()).toEqual([...WAYS].sort());
    expect(Object.keys(MIXED.RIVAL_NOTES).sort()).toEqual([...WAYS].sort());
    // Each note starts with how fast she is, then why.
    for (const note of Object.values(MIXED.RIVAL_NOTES)) expect(note).toMatch(/^[A-Z][a-z]+: .+/);
    // Every way is really used by somebody.
    const used = new Set(Object.values(SPECIES).map((s) => s.swims));
    expect([...used].sort()).toEqual([...WAYS].sort());
  });

  it('ranks the notes in the same order as the speeds, so no two words tie', () => {
    // "Fast" really is faster than "Medium", and so on down.
    const ranked = ['Fast', 'Medium', 'Slow', 'Slowest'];
    const byWord = Object.entries(MIXED.RIVAL_NOTES)
      .map(([how, note]) => [note.split(':')[0], MIXED.RIVAL_SPEEDS[how]]);
    // Every word is used once, and they're all from the ranked list.
    expect(byWord.map(([word]) => word).sort()).toEqual([...ranked].sort());
    // Sorted fastest first, the words come out in rank order.
    const order = [...byWord].sort((a, b) => b[1] - a[1]).map(([word]) => word);
    expect(order).toEqual(ranked);
  });

  it('matches how she is drawn: a pal with flagella is never still', () => {
    // Her drawing is the other record of this, so the two can't drift apart.
    for (const pal of DRAWINGS) {
      const drawnSwimming = pal.art.includes('class="flagellum"');
      if (drawnSwimming) expect(SPECIES[pal.id].swims, pal.id).not.toBe('still');
    }
    // The ones drawn without them, because their flagella are inside her
    // (Elia) or left off (Ceres), still say how they really move.
    expect(SPECIES.elia.swims).toBe('twisting');
    expect(SPECIES.ceres.swims).toBe('flagella');
  });

  it('agrees with her facts about flagella', () => {
    // A pal whose facts say she has no flagella doesn't swim as a rival.
    for (const [pal, species] of Object.entries(SPECIES)) {
      const saysNone = factsOf(species).some((fact) => /\bno flagell(a|um)\b/.test(fact));
      if (saysNone) expect(['still', 'crawls'], pal).toContain(species.swims);
    }
    // And the two who have none but still get about say so.
    expect(SPECIES.myra.swims).toBe('crawls'); // glides
    expect(SPECIES.nessa.swims).toBe('crawls'); // twitches on her pili
  });
});

describe('the facts marked for the quiz', () => {
  // A fact is a plain string, or quiz("...") when it points to one pal on
  // its own. Who's That Pal? is built from the marked ones, so the mark is
  // the only place the choice is written down.
  it('are written as a string or a quiz() fact, and nothing else', () => {
    for (const [pal, species] of Object.entries(SPECIES)) {
      for (const fact of species.facts) {
        if (typeof fact === 'string') continue;
        expect(Object.keys(fact).sort(), pal).toEqual(['quiz', 'text']);
        expect(typeof fact.text, pal).toBe('string'); // not quiz(quiz(...))
        expect(fact.quiz, pal).toBe(true);
      }
    }
  });

  it('are what the quiz asks, and the only thing it asks', () => {
    for (const [pal, species] of Object.entries(SPECIES)) {
      const marked = species.facts.filter((fact) => typeof fact !== 'string');
      expect(quizFactsOf(species), pal).toEqual(marked.map(factText));
    }
  });

  it('leave nobody out: every pal has some to be asked about', () => {
    for (const [pal, species] of Object.entries(SPECIES)) {
      expect(quizFactsOf(species).length, pal).toBeGreaterThan(0);
    }
  });
});

describe('doubling times', () => {
  it('gives every pal one, in minutes, somewhere believable', () => {
    for (const [pal, species] of Object.entries(SPECIES)) {
      expect(Number.isFinite(species.doubling), pal).toBe(true);
      // From Cleo, one of the fastest bacteria known, to Ari, who takes most
      // of a day. Nothing doubles in under 5 minutes.
      expect(species.doubling, pal).toBeGreaterThanOrEqual(5);
      expect(species.doubling, pal).toBeLessThanOrEqual(2 * 24 * 60);
    }
  });

  it('keeps every one a round figure, since they are representative numbers', () => {
    for (const [pal, species] of Object.entries(SPECIES)) {
      const { doubling } = species;
      // Minutes land on 5s; anything an hour or longer lands on a half hour.
      expect(doubling % (doubling < 60 ? 5 : 30), pal).toBe(0);
    }
  });

  it('puts the fast growers ahead of the slow ones', () => {
    const faster = (a, b) => expect(SPECIES[a].doubling, `${a} vs ${b}`).toBeLessThan(SPECIES[b].doubling);
    faster('cleo', 'colette'); // Cleo is the fastest pal
    faster('colette', 'hallie');
    faster('hallie', 'myra');
    faster('myra', 'elia');
    expect(Math.min(...Object.values(SPECIES).map((s) => s.doubling))).toBe(SPECIES.cleo.doubling);
  });
});

describe('Gram stains', () => {
  it('says whether each pal is Gram-positive or Gram-negative', () => {
    for (const [name, species] of Object.entries(SPECIES)) {
      expect(['positive', 'negative'], name).toContain(species.gram);
    }
  });

  // Spot checks against the real bacteria, one pal at a time, so adding a pal
  // doesn't mean editing a list here (the test above checks every pal).
  it.each(['ana', 'ceres', 'diffany', 'dina', 'goldie', 'ivy', 'lissie', 'marina', 'nova', 'penny', 'scarlett', 'terra', 'cora', 'cutie'])(
    '%s is Gram-positive, like her real species',
    (name) => expect(SPECIES[name].gram).toBe('positive'),
  );
  it.each(['mona', 'vi', 'elia', 'coco', 'sallie', 'sara', 'astrid', 'kiki', 'electra', 'pearl', 'indie', 'frannie', 'colette', 'ari', 'bree', 'nessa', 'hallie', 'sandy', 'elizabeth'])(
    '%s is Gram-negative, like her real species',
    (name) => expect(SPECIES[name].gram).toBe('negative'),
  );

  it('puts the drugs Cutie is treated with on her plate, in the order they hold up', () => {
    const { kind, gram, swims, antibiotics, facts, doubling } = SPECIES.cutie;
    expect(kind).toBe('rod');
    expect(gram).toBe('positive');
    expect(swims).toBe('still');
    expect(antibiotics.map((a) => a.code)).toEqual(['P', 'CRO', 'VA', 'DO', 'CC']);
    // Nobody but Ana gets a drug that does nothing to her.
    expect(antibiotics.every((a) => a.zone !== null)).toBe(true);
    // Penicillin leads and clindamycin trails: that order is the lesson,
    // since she has stayed susceptible to the first while resistance to the
    // second has been climbing.
    const of = (code) => antibiotics.find((a) => a.code === code).zone;
    expect(of('P')).toBeGreaterThan(of('CC'));
    expect(antibiotics.map((a) => a.zone)).toEqual([...antibiotics.map((a) => a.zone)].sort((a, b) => b - a));
    // Slow, which is why labs hold her plates for a fortnight. Not the
    // slowest in the game (the mycobacteria and Myra are slower), but well
    // into the slow end: at least four hours, and far behind Cora, the
    // other club-shaped pal, at one.
    expect(doubling).toBeGreaterThanOrEqual(240);
    expect(doubling).toBeGreaterThan(4 * SPECIES.cora.doubling);
    const times = Object.values(SPECIES).map((s) => s.doubling).sort((a, b) => b - a);
    expect(times.indexOf(doubling)).toBeLessThan(8); // among the slowest few
    // Her acne is not stated as settled, and her glow is named.
    const text = facts.map((f) => f.text ?? f).join(' ');
    expect(text).toMatch(/still argued over/);
    expect(text).toContain('glows coral red');
  });

  it('marks only Elia, Marina and Myra as barely taking the stain', () => {
    expect(Object.keys(SPECIES).filter((name) => SPECIES[name].faintStain).sort()).toEqual(['elia', 'marina', 'myra']);
  });
});
