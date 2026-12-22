# PetriPals 🧫

A cute microbiology game for the browser. Pick a bacterial pal and eat nutrients to grow your colony. In **Classic** mode, steer clear of the antibiotic disks and their zones of inhibition. In **Mixed Culture** mode, race up to three rival pals to take over the plate. In **Petri Picnic**, there's no steering: sniff out food the way real swimming bacteria do. In **Phage Attack**, eat your fill before the viruses that hunt bacteria catch you.

**[▶ Play PetriPals](https://jessicasogge.github.io/petripals/)**: works on computers, phones and tablets.

<img src="docs/gameplay.gif" alt="Classic mode, level 3: Scarlett, a red Streptococcus pyogenes, swims around the antibiotic disks E, P and CC eating nutrients. Each bite makes a cell divide, her chains of round cells spread across the plate, and at 16 cells a pop-up says Level 3 complete, with a fun fact about rapid strep tests" width="400">

<img src="docs/screenshot.png" alt="Classic mode: Scarlett, a red Streptococcus pyogenes, swimming in a petri dish between antibiotic disks labeled E, CC and P, each with a clear zone around it" width="400"> <img src="docs/mixed-culture.png" alt="Mixed Culture mode: Goldie vs. Mona, with Goldie's round cells and Mona's green rods spread across the plate, and a counter reading Goldie 4, Mona 13 out of 64 cells" width="400">

## How to play

1. **Pick a pal.** Each one is a real bacterium, drawn as a cartoon.
2. **Choose a mode:** Classic, Mixed Culture, Petri Picnic, or Phage Attack. For Mixed Culture, pick up to three rivals, or tap **Surprise me** for one at random.
3. **Swim around the dish.** Use the arrow keys, or on a touch screen, drag your pal like a trackpad: touch anywhere on the dish and slide your finger, and she moves the same way. Your finger never hides her, and nothing moves when you touch down. Lift and touch again to keep going.
4. **Eat nutrients to divide.** Every cell that eats a nutrient divides in two, just like binary fission.

### Classic

Grow your colony to the target size to finish the level, but **don't touch the antibiotics.** Touching a disk, or the clear zone of inhibition around it, ends the game. Antibiotics kill bacteria! The zones start small and spread outward over the first few seconds, so grab the nutrients near the disks early.

There are seven levels. Each one adds another antibiotic disk and doubles the colony you need to grow, from 4 cells up to 256.

### Mixed Culture

No antibiotics this time. You share the plate with one to three rival pals steered by the computer. Pick them yourself (any pals but yours, each once; once there are more than 12 to choose from, the rival screen offers a random 12), or tap **Surprise me** for one at random. Against one rival, the **first colony to reach 64 cells wins**; against two or three, the dish fills up fast, so it's the **first to 32**. Each pal in the dish adds more nutrients, and **Race again** takes you back to pick your rivals. You get a one-second head start, and every rival swims slower than you, but they're quick to spot the nearest nutrient, so grab them first!

**A rival swims at the speed she really gets around** (`swims` in `config.js`, the speeds in `MIXED.RIVAL_SPEEDS`), so her card on the rival screen ranks her Fast, Medium, Slow or Slowest, with why, and picking is a real choice.

### Petri Picnic

No steering this time. Your pal swims in a straight line on her own, and all you can do is make her **tumble**: tap the dish (or press the space bar or an arrow key) and she spins on the spot, then sets off a random new way. She bounces off the rim. Tumble when she's heading the wrong way, and grow to 256 cells. No rush, and no way to lose.

### Phage Attack

**Bacteriophages** (phages for short), viruses that infect bacteria, hunt your colony. There are seven levels. Your pal eats **20 nutrients** to finish level 1, and each level after takes 5 more, up to 50 on level 7. Level 1 starts with two phages on the rim, and each level after starts with two more, up to 14 on level 7. Only the ones your pal eats herself count: her offspring eat and divide too, but don't add to the total. Phages go after your offspring first, so the cells you leave behind draw them away from your pal, but if she swims too close, they'll come for her. A phage that lands on one of your offspring infects it: the cell turns very dark and throbs, and a few seconds later it bursts and lets out two new phages, so every cell they catch makes more of them. A chain or cluster loses just the infected cell. If a phage lands on your pal herself, it's game over, and you can try that level again or start over from level 1. The level's phages start spread evenly around the rim. No more drift in after that: new ones only come out of the cells they burst, and there's no limit to how many there can be. You get a head start, and they're much slower than you, so keep moving.

### About a pal

On the mode screen, **About** under your pal's picture opens her profile, like the box about an organism in a textbook: her picture, her species, about how long she is, how fast she doubles at her best, how she looks after a Gram stain, her colonies on a plate, and all her fun facts. It comes from her entry in `config.js`, her picture in `pals.js` and her colonies in `colonies.js`, so every pal has one.

**Doubling times are representative figures, not records or species constants.** One depends on the temperature, the food and the strain, so published values for a species vary widely, and a plate is slower still. They're rounded to the nearest 5 minutes, or half hour above an hour, so they don't look more exact than they are. Cleo, Colette, Goldie, Coco and Hallie line up with published laboratory values; Astrid, Nova, Ari, Marina, Frannie, Ivy, Vera, Cora, Sandy, Elizabeth and Cutie are closer to estimates, in a few cases taken from a relative rather than that exact species.

**On the Plate** draws her colonies on a streaked plate, on the agar she's best known on, with a line on what to notice. Buttons above it try her on the three plates every pal can be grown on, to compare: **blood agar**, which shows who breaks red blood cells; **MacConkey**, which stops most Gram-positive bacteria and turns the lactose eaters pink; and **chocolate agar**, blood heated until it releases nutrients, for fussy eaters like Coco. Some pals don't grow on any of them, and their captions say why.

### Who’s That Pal?

Tap **Who’s That Pal?** on the home page for a quiz on the pals' fun facts. Each round picks 12 pals at random (9 on a phone) and asks only about them. You get one fact with "this pal" in place of her name: tap the pal it's about. A wrong guess greys that pal out so you can try again, and the right one puts her name back in and shows her species. There's no score, so it's just for learning. A counter (like 2 / 70) shows how many of this round's facts you've seen, and you'll see each of them once before a new round picks more. The quiz skips facts too broad to point to one pal (like "is Gram-positive"); the ones it uses are listed in `public/game/quiz-facts.js`.

## The pals

| Pal | Species | Shape |
|---|---|---|
| **Penny** | *Streptococcus pneumoniae* | Bluish-purple pair of round cells, with glasses |
| **Vi** | *Vibrio cholerae* | Orange comma-shaped rod |
| **Goldie** | *Staphylococcus aureus* | Golden grape-like clusters of round cells |
| **Ana** | *Bifidobacterium bifidum* | Pink Y-shaped rod, cheering with her arms up |
| **Scarlett** | *Streptococcus pyogenes* | Red chains of round cells |
| **Coco** | *Haemophilus influenzae* | Small coffee-with-cream coccobacillus |
| **Mona** | *Pseudomonas aeruginosa* | Green rod with one flagellum |
| **Elia** | *Borrelia burgdorferi* | Purple corkscrew (spirochete) |
| **Ceres** | *Bacillus cereus* | Sky-blue chain of three square-ended rods |
| **Sallie** | *Salmonella* Typhi | Grey rod with flagella all around |
| **Terra** | *Clostridium tetani* | Olive drumstick: a slim rod with a round spore at one end |
| **Lissie** | *Listeria monocytogenes* | Short denim-blue rod with a few flagella |
| **Sara** | *Serratia marcescens* | Short, plump red rod with flagella all around |
| **Ivy** | *Bacillus mycoides* | Sage-green chain of rods curling up like a vine |
| **Astrid** | *Asticcacaulis biprosthecum* | Azure rod with two stalks near one end |
| **Kiki** | *Cronobacter sakazakii* | Short, plump lemon-yellow rod with flagella all around |
| **Electra** | *Geobacter sulfurreducens* | Grape-purple rod covered in sparking nanowires |
| **Diffany** | *Clostridioides difficile* | Big, plump chestnut-brown rod with flagella all around and an oval spore near one end |
| **Nova** | *Nocardia nova* | Teal, beaded filament that branches every which way |
| **Pearl** | *Klebsiella pneumoniae* | Short, plump pearly-pink rod in a thick, glossy capsule, with tiny pili all around |
| **Frannie** | *Francisella tularensis* | Small, plump coral coccobacillus with tiny bunny ears |
| **Colette** | *Escherichia coli* | Long, slim green-apple rod with flagella all around |
| **Dina** | *Deinococcus radiodurans* | Orchid square of four round cells (a tetrad) |
| **Marina** | *Mycobacterium marinum* | Slim, gently curved persimmon rod in a soft, waxy coat |
| **Nessa** | *Neisseria meningitidis* | Peacock pair of kidney-bean cells, flat sides facing, with short pili |
| **Hallie** | *Helicobacter pylori* | Forest-green S-shaped spiral with a tuft of flagella at one end |
| **Cora** | *Corynebacterium diphtheriae* | Wine-colored V of two club-shaped cells |
| **Myra** | *Mycoplasma pneumoniae* | Slate flask-shaped cell with no wall, tapering to a little tip |
| **Cleo** | *Clostridium perfringens* | Big, blunt ochre rod shaped like a boxcar |
| **Vera** | *Enterococcus faecium* (VRE) | Berry pair of oval cells |
| **Bree** | *Brucella melitensis* | Small, plump marigold coccobacillus, a little bigger than Coco |
| **Ari** | *Anabaena variabilis* | Jade string of round cells with one pale gold heterocyst |
| **Mirabelle** | *Proteus mirabilis* | Aqua rod with flagella all over her |
| **Indie** | *Klebsiella oxytoca* | Indigo rod in a thick, glossy capsule, like Pearl's but longer |
| **Sandy** | *Acinetobacter baumannii* | Stone pair of plump coccobacilli with tiny pili |
| **Elizabeth** | *Elizabethkingia meningoseptica* | Honey rod, long and slender with rounded ends |
| **Cutie** | *Cutibacterium acnes* | Pale club-shaped rod with the coral glow she fluoresces |

The picker lists the pals in alphabetical order by species (*Anabaena*, *Asticcacaulis*, *Bacillus*...), so it's easy to find the one you're looking for, eight to a page, with **More pals** for the rest.

In the picker's corners, **Gram stain** shows every pal as she'd look under a microscope after a Gram stain, and **Compare sizes** shows one cell of every pal, at her size relative to the others. Pals whose pictures show a pair, chain or cluster (Penny, Nessa, Scarlett, Goldie, Dina, Ceres, Ivy, Ari, Sandy) show just the cell with their face (`cellArt` in `pals.js`). Elia, a 15 µm corkscrew, and Nova, a 15 µm filament, are the longest and nearly fill their tiles, and every other pal is drawn at her size relative to them, down to tiny Frannie (half a micrometer), who is just a speck. Ordinary rods and cocci are compared by the length of the cell body (not flagella or hairs). Astrid, Pearl and Indie are compared by their cell bodies too, with their stalks and capsules still drawn around them. Nova is one branching filament, labeled as a 15 µm filament. Each card shows about how long she really is, with a ~ for "about," since sizes vary, from typical sizes for her species (`cellMicrometers`, or `micrometers` for a pal whose picture is one cell, and `sizeNote` for a label that says more, in `config.js`). The two modes work together. Turning either one off leaves the other as it was.

### Doing the stain yourself

Under that caption, **Do the stain yourself** walks the four steps that get there, on the same pals. They go back to their own colors, and four dyes appear to tap in order. **Crystal violet** stains every cell purple, or only palely for the three who barely stain. **Iodine** locks that dye inside, and is the one step you can't see happen, which the caption says out loud. **Alcohol** is where they part: a thick wall holds the purple in (Marina's waxy one keeps her pale), and a thin wall lets it wash out, leaving the cell colorless. **Safranin** is a pink dye that only shows on the cells that lost their purple, and lands every pal on exactly the shades microscope mode gives her (`stainOf`), so the last step leaves the picker as the Gram stain button would. The steps reach every page of the picker, not just the one showing (`public/game/gram-steps.js`).

### Why she's that color

A pal's color is the one above the dish and on her card. Some are drawn from the real thing, some are only so she doesn't look like the pal next to her.

- **Pearl** softer than Scarlett's and Sara's, for the pink her colonies turn on MacConkey
- **Colette** the metallic green sheen her colonies get on EMB, though real cells aren't green
- **Bree** marigold, for her shiny honey-colored colonies, and apart from Coco, Goldie and Kiki
- **Marina** persimmon, to stand apart from Vi's orange
- **Dina** orchid, so she isn't Sara, Scarlett or Frannie; real colonies are pinkish red
- **Hallie** forest green, the first deep green among the pals
- **Electra** grape, darker than Elia's; real cells are reddish, from their cytochromes
- **Cora** wine; real colonies are gray
- **Nessa** peacock; real colonies are gray
- **Cleo** ochre, **Myra** slate, **Vera** berry, **Mirabelle** aqua: for fun
- **Indie** indigo, so she and Pearl are never mixed up: the two species look alike
- **Sandy** stone, for the dry surfaces she lasts weeks on
- **Elizabeth** honey, for the faint yellow her two old genus names were both about
- **Cutie** pale cream, because she makes no pigment you can see: her color is the glow around her, the coral red she fluoresces under a Wood's lamp

## The real science

The game is loosely based on real lab microbiology. Each pal's own biology is on
her page (**About** on the mode screen), written out from her entry in
`config.js`; what's here is how the game maps onto the real thing.

- **The antibiotic disks** are modeled on the Kirby-Bauer disk test. Each disk is a drug commonly used against that pal's species, labeled with its standard disk code (CIP for ciprofloxacin, P for penicillin, and so on). Touch one and the game-over pop-up tells you how that drug stops bacteria, in place of a fun fact about your pal.
- **Run and tumble** is how swimming bacteria find food (chemotaxis). They're too small to tell which side of them the sugar is stronger on, so instead they compare how sweet it smells now with a moment ago, and keep running while it's getting sweeter and tumble sooner when it isn't. Tumbling at random sounds aimless, but runs that are going the right way last longer, so the cell drifts toward the food. Pals with flagella all over (Colette, Sallie, Sara, Terra, Lissie, Ceres, Mirabelle) really do tumble: their flagella fly apart and the cell spins. Colette (*E. coli*) is the bacterium run and tumble was discovered in. Mona and Vi, with one flagellum, and Hallie, with a tuft at one end, mostly back up and flick to a new direction instead, and Elia flexes her corkscrew. Pals without flagella (Goldie, Scarlett, Penny, Coco, Ana, Ivy, Nova, Frannie, Dina, Ari, Marina, Bree, Nessa, Cora, Myra, Cleo, Vera, Indie, Sandy, Elizabeth, Cutie) can't swim at all in real life, but in Petri Picnic every pal swims and tumbles, as they all swim in the other modes.
- **Phages** are viruses that infect bacteria, and they're everywhere bacteria are. The ones in Phage Attack are tailed phages like T4: a twenty-sided head packed with DNA, and a tail they land on and inject the DNA through. Inside, the cell is taken over to make new phages until it bursts open (lysis) and lets them out: that's the lytic cycle. A real burst lets out around a hundred phages, not two, and each kind of phage infects only a narrow range of hosts, so the game's generic phage that infects every pal is made up. On a lawn of bacteria, all that bursting leaves clear spots called plaques. Phages are being studied as a treatment for infections antibiotics can't cure (phage therapy).
- **A mixed culture** is a plate growing more than one species at once, all competing for the same nutrients. That's the idea behind the Mixed Culture race.
- **The zones spread** because the drug diffuses outward from the disk into the agar. Diffusion is quick at first and then slows down, so each zone widens fast and then creeps out to its full size. On a real plate this happens over hours of incubation; the game speeds it up to a few seconds.
- **The zones of inhibition** are sized from ballpark zone diameters a lab would measure for a susceptible strain of that species, scaled down to fit the dish. A bigger zone means the drug works better. *Borrelia* can't be grown for disk tests, so Elia's zones are made up from how well each drug works on her, and the same goes for Ana's and Ceres's (there are no standard disk sizes for bifidobacteria or *Bacillus*). Bifidobacteria are naturally resistant to gentamicin, so Ana's gentamicin disk has **no zone at all**: you can swim right up to it, but don't touch the disk itself. Ceres never gets a penicillin disk, because *B. cereus* makes beta-lactamases, enzymes that break penicillin and its relatives down.

## Running it locally

The game is plain HTML, CSS and JavaScript in [`public/`](public/), with no build step. To run it with the included dev server:

```sh
npm install
npm run dev
```

Then open http://localhost:3000.

## Tests

```sh
npm test                # run the tests
npm run test:coverage   # run them and check how much of the game they cover
```

The tests use [Vitest](https://vitest.dev/). Most of the game logic runs in [jsdom](https://github.com/jsdom/jsdom), a simulated browser page. The coverage check fails if the tests leave game code untested (the thresholds are in [`vitest.config.js`](vitest.config.js)), and the deploy runs it, so untested code doesn't ship.

## Linting

```sh
npm run lint        # check
npm run lint:fix    # tidy what can be tidied on its own
```

[ESLint](https://eslint.org/), with the rules in [`eslint.config.js`](eslint.config.js). Pull requests run it alongside the tests.

## Project layout

| Path | What's there |
|---|---|
| `public/index.html` | Home page |
| `public/pal-picker.html` | Pick a pal |
| `public/choose-mode.html` | Choose Classic, Mixed Culture, Petri Picnic or Phage Attack |
| `public/pal-profile.html` | A pal's profile: her size, Gram stain and fun facts |
| `public/choose-rivals.html` | Pick up to three rivals for Mixed Culture, or Surprise me |
| `public/petri-dish.html` | The game, in any mode |
| `public/whos-that-pal.html` | Who’s That Pal?, a quiz: which pal is this fact about? |
| `public/game/` | Game code: Classic mode (`game.js`), Petri Picnic (`tumble.js`), Phage Attack (`phage.js`), Mixed Culture mode (`race.js`, with each rival's steering in `rival.js` and who's racing in `rivals.js`, picked on `choose-rivals.js`), what both share (a colony eating and dividing in `colony.js`, steering in `keyboard.js` and `touch.js`), how the pals grow (`rod.js`, `coccus.js`), antibiotics (`antibiotic.js`), nutrients, physics, settings and fun facts (`config.js`), the fun-fact pop-up (`facts.js`, with italics for scientific names from `italics.js`, and how each antibiotic works from `drug-facts.js`), the picker's microscope mode (`stain.js`) and Compare sizes mode (`toScale` in `pals.js`), the win confetti (`spores.js`), each pal's profile (`pal-profile.js`), Who’s That Pal? (`whos-that-pal.js`, with the facts' "this pal" swap in `guess.js` and the facts it asks about in `quiz-facts.js`), and a little surprise on the home page (`split.js`) |
| `public/game/pals.js` | Every pal's name and drawing, in one place. All the pages draw the pals from here, in the order listed (except the picker, which sorts them by species), eight to a page (`PAGE_SIZE`). To add a pal, see the notes at the top. |
| `test/` | Tests |
| `eslint.config.js` | What the linter checks |
| `src/index.ts` | Small Express server for local development |

## Deployment

Every push to `main` runs the tests and the coverage check and, if they pass, builds the site and publishes it to GitHub Pages. The build (`npm run build:site`, in [`scripts/build-site.js`](scripts/build-site.js)) copies `public/` into `site/` and adds a ready-made page for each pal at `pals/<id>.html`, with her facts written into the page, her own title and description, structured data saying the page is about her real bacterium, and a line in the sitemap, so search engines can find each pal. Those pages aren't committed; the build makes them fresh from `config.js` and `pals.js` each time. To see them locally, run `npm run build:site` before `npm run dev`. The pages that only work with a pal picked (the mode screen, rival picker, petri dish and the `?pal=` profile page) tell search engines not to index them. The home page has structured data too (a `<script type="application/ld+json">` block), describing PetriPals as a free educational game. The deploy itself is in [`.github/workflows/pages.yml`](.github/workflows/pages.yml). Every pull request runs the same tests and coverage check first, so a failure shows on the pull request before it's merged (see [`.github/workflows/test.yml`](.github/workflows/test.yml)).

## Contributing

Bug reports, ideas and fixes are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for how to get started, and please follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## License

PetriPals is released under the [MIT License](LICENSE). The confetti uses [canvas-confetti](https://github.com/catdad/canvas-confetti), which is ISC licensed ([`public/game/vendor/confetti.LICENSE`](public/game/vendor/confetti.LICENSE)). The home page uses the [Fredoka](https://github.com/hafontia/Fredoka-One) and [Nunito](https://github.com/googlefonts/nunito) fonts, under the SIL Open Font License ([`public/fonts/`](public/fonts/)).

## Credits

Made by Jessica Sogge.
