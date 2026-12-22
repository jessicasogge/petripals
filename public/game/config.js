// How each pal grows. Every pal is a single cell that divides each time it
// eats. Rods (Mona, Vi) separate after dividing. Cocci are round cells whose
// daughters stick together: in chains for Streptococcus (divides in one
// plane), grape-like clusters for Staphylococcus (divides in several), or
// squares of four for Deinococcus (divides in two planes at right angles).
// Ceres is a rod whose daughters stick together too, so she grows like a
// coccus chain, with rod-shaped cells (`shape: 'rod'`). Vera's chain cells
// are ovals (`shape: 'oval'`).
//
// Each antibiotic's `zone` is the zone of inhibition around its disk, as the
// diameter in millimeters a lab would measure for a susceptible strain of
// that species (ballpark figures from standard disk tests; bigger means the
// drug works better). Borrelia can't be grown for disk tests, so Elia's are
// made up from how well each drug works on her. The game scales these down
// to fit the dish (see ZONE_* below).
//
// `antibiotics` are the disks placed in each pal's dish, in order (level 1
// uses the first, level 5 all five, and later levels start over from the
// top): drugs commonly used against that species, labeled with their
// standard disk codes.
//
// `tile` is the background of her tile on the picker and other pages.
//
// `scientific` is the species name shown above the dish, with the pal's name
// in her `color`. It's all in italics, unless it marks the italic part
// between asterisks: Sallie's is *Salmonella* Typhi, since Typhi is a
// serovar, which is never in italics.
//
// `micrometers` is how long her picture is in real life, in µm: one cell,
// or the pair, chain or cluster it shows (typical sizes for her species).
// `cellMicrometers` is one cell's length, for a pal whose picture shows
// several, or her cell body alone, for one drawn with more around it
// (Astrid's stalks, Pearl's capsule). `sizeNote` labels a size that needs
// saying more (Nova's filament). The picker's Compare sizes button shows the pals' sizes relative
// to each other, labeled with one cell's length.
//
// `swims` is how she really gets around, which sets how fast she is as a
// rival in a mixed culture race (see MIXED.RIVAL_SPEEDS and game/rival.js):
// 'flagella' for a pal who swims with them, wherever they are on her;
// 'twisting' for Elia, whose flagella are inside her, so she corkscrews
// along instead; 'crawls' for a pal with no flagella who still moves along a
// surface; and 'still' for one who doesn't move on her own at all. In the
// dish every pal swims, so a still pal is the slowest rather than motionless.
//
// `gram` is how she looks after a Gram stain: 'positive' cells stay purple,
// 'negative' ones turn pink (the picker's microscope mode shows this).
// `faintStain` marks a pal who barely takes the stain at all (Elia, Marina, Myra).
// Rod-style pals are drawn `size` percent of the dish wide (12 unless set).
//
// For rod-style pals, `body` traces the drawing's outline as circles
// [x, y, radius], in fractions of the drawing's width from its center. It's
// what counts as touching an antibiotic disk.
// `facts` are short fun facts about each pal; one is shown at random in the
// pop-up at the end of every level or race, win or lose (see game/facts.js).
// Put other bacteria's scientific names between asterisks (*Bacillus
// anthracis*) and the pop-up shows them in italics.

// A fact wrapped in quiz() points to a single pal, so Who's That Pal? can
// ask it (game/quiz-facts.js). The rest fit several pals, and it skips them.
const quiz = (text) => ({ text, quiz: true });

// A fact is a plain string, or a quiz() one. These read either.
export const factText = (fact) => (typeof fact === 'string' ? fact : fact.text);
export const factsOf = (species) => (species.facts ?? []).map(factText);
export const quizFactsOf = (species) => species.facts.filter((f) => f.quiz).map(factText);

export const SPECIES = {
  mirabelle: {
    facts: [
      'Mirabelle is a Gram-negative rod, so she stains pink on a Gram stain.',
      'Mirabelle swims with flagella spread all over her body.',
      quiz('Mirabelle swarms across agar in rings, like ripples spreading on a pond.'),
      quiz('To swarm, Mirabelle grows dozens of times longer and sprouts hundreds of flagella.'),
      'On a fresh plate, Mirabelle can cover the whole surface in a single day.',
      'Mirabelle is a common cause of urinary tract infections.',
      quiz("Mirabelle's urease splits urea into ammonia, helping stones form in the bladder."),
      'Mirabelle lives in soil, in water, and in the guts of people and animals.',
      'Mirabelle takes her name from mirabilis, the Latin word for wonderful.',
      quiz("Mirabelle's genus is named for Proteus, a Greek sea god who changed shape."),
      quiz("Gustav Hauser named Mirabelle's genus in 1885, for the way she changes."),
      'As a swimmer, Mirabelle is a short rod about 2 micrometers long.',
      'Mirabelle can divide about every 25 minutes when she is well fed.',
    ],
    scientific: 'Proteus mirabilis',
    micrometers: 2, // her picture's real length: one cell, not swarming
    doubling: 25,
    swims: 'flagella',
    color: '#0e7490', // for her name above the dish
    tile: 'rgba(34, 211, 238, 0.3)',
    kind: 'rod',
    gram: 'negative',
    size: 10.5, // drawn at Colette's size: away from a plate, that's what she is
    body: [
      [-0.195, 0.0, 0.115],
      [-0.13, 0.0, 0.115],
      [-0.065, 0.0, 0.115],
      [0.0, 0.0, 0.115],
      [0.065, 0.0, 0.115],
      [0.13, 0.0, 0.115],
      [0.195, 0.0, 0.115],
    ],
    antibiotics: [
      { code: 'AMP', name: 'ampicillin', zone: 24 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 26 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 30 },
      { code: 'CRO', name: 'ceftriaxone', zone: 33 },
      { code: 'GM', name: 'gentamicin', zone: 20 },
    ],
  },
  mona: {
    facts: [
      "Mona usually swims with one whip-like tail, called a polar flagellum.",
      "Mona's species name, aeruginosa, refers to verdigris: the blue-green patina of copper.",
      quiz("Mona can make pyocyanin, a blue pigment that helps give her cultures a blue-green look."),
      quiz("Mona's cultures smell a little like grapes."),
      "One of Mona's pigments glows under UV light.",
      "Mona loves damp places like sink drains and hot tubs.",
      "Mona builds slimy shields called biofilms to protect herself.",
      "Mona is naturally resistant to many antibiotics.",
      quiz("Mona often infects the lungs of people with cystic fibrosis."),
      "Without oxygen, Mona can use nitrate for anaerobic respiration.",
      "Mona can often grow at 42°C, unlike many of her close relatives.",
      "Mona is oxidase-positive: a drop of test reagent turns her colonies dark purple.",
      "Mona's cells signal to each other with chemicals, called quorum sensing.",
      "Mona is a common cause of swimmer's ear, an infection of the outer ear canal.",
      quiz("Mona can survive in distilled water, where there are almost no nutrients."),
      "Mona's colonies may have a metallic sheen and can make blue-green pigments.",
      "In 1882, Carle Gessard found Mona in the blue green pus on wound bandages.",
    ],
    scientific: 'Pseudomonas aeruginosa',
    micrometers: 2, // her picture's real length: one cell
    doubling: 30,
    swims: 'flagella',
    color: '#15803d', // for her name above the dish
    tile: 'rgba(134, 239, 172, 0.45)',
    kind: 'rod',
    gram: 'negative',
    size: 9.5,
    body: [
      // tail (flagellum)
      [-0.443, 0.0, 0.057],
      [-0.386, 0.0, 0.057],
      [-0.33, 0.0, 0.057],
      [-0.159, 0.0, 0.182],
      [-0.008, 0.0, 0.182],
      [0.144, 0.0, 0.182],
      [0.295, 0.0, 0.182],
    ],
    antibiotics: [
      { code: 'CIP', name: 'ciprofloxacin', zone: 33 },
      { code: 'GM', name: 'gentamicin', zone: 19 },
      { code: 'CAZ', name: 'ceftazidime', zone: 26 },
      { code: 'TZP', name: 'piperacillin-tazobactam', zone: 29 },
      { code: 'MEM', name: 'meropenem', zone: 32 },
    ],
  },
  vi: {
    facts: [
      quiz("Vi is shaped like a comma."),
      "Vi is an exceptionally fast and agile swimmer, using one polar flagellum.",
      "Vi lives naturally in salty coastal water.",
      quiz("Vi hitches rides on tiny shrimp-like animals called copepods."),
      "Vi's toxin genes were delivered by a virus that infected her.",
      "Vi usually takes thousands to millions of cells or more to make someone sick.",
      quiz("Vi causes cholera, which John Snow traced to a London water pump in 1854."),
      quiz("In 1854, Filippo Pacini described Vi, the comma-shaped bacterium linked to cholera."),
      "Oral rehydration (clean water, the right salt and sugar) saves most people Vi sickens.",
      quiz("Filtering water through folded sari cloth kept Vi out and cut cholera in Bangladesh."),
      "Vi has two chromosomes instead of the usual one.",
      "On TCBS agar, Vi typically grows into yellow colonies, but other bacteria can do that too.",
      quiz("Vi's toxin makes the gut pour out water and salt, which is why cholera dehydrates people."),
      quiz("Vi's cholera has caused seven pandemics since 1817."),
      "In 1884, Robert Koch isolated Vi in pure culture and linked her to cholera.",
      "Vi has 200+ serogroups, but only O1 and O139 are linked to epidemic cholera.",
    ],
    scientific: 'Vibrio cholerae',
    micrometers: 2, // her picture's real length: one cell
    doubling: 30,
    swims: 'flagella',
    color: '#c2410c', // for her name above the dish
    tile: 'rgba(253, 186, 116, 0.45)',
    kind: 'rod',
    gram: 'negative',
    size: 9.5,
    body: [
      // tail (flagellum)
      [-0.444, -0.072, 0.056],
      [-0.389, -0.072, 0.056],
      [-0.333, -0.072, 0.056],
      [-0.189, -0.072, 0.161],
      [-0.098, -0.114, 0.161],
      [-0.009, -0.128, 0.161],
      [0.078, -0.114, 0.161],
      [0.162, -0.072, 0.161],
      [0.243, -0.003, 0.161],
      [0.322, 0.094, 0.161],
    ],
    antibiotics: [
      { code: 'TE', name: 'tetracycline', zone: 24 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 36 },
      { code: 'AZM', name: 'azithromycin', zone: 21 },
      { code: 'DO', name: 'doxycycline', zone: 25 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 26 },
    ],
  },
  // A spirochete: a long corkscrew-shaped cell that divides in two like a rod.
  elia: {
    facts: [
      quiz("Elia is a spirochete, shaped like a corkscrew."),
      quiz("Elia's flagella are inside her body, so she swims by twisting."),
      quiz("Elia is spread by Ixodes ticks: blacklegged or \"deer\" ticks in much of the eastern U.S."),
      quiz("Elia causes Lyme disease, named after Lyme, Connecticut."),
      quiz("Elia is named for Willy Burgdorfer, who helped identify the Lyme spirochete in 1982."),
      "Elia's Lyme disease often starts with a spreading rash; many aren't a bull's-eye.",
      "Mice, especially white-footed mice in the eastern U.S., are key reservoir hosts for Elia.",
      "Unlike most bacteria, Elia doesn't need iron and relies heavily on manganese instead.",
      "Elia's chromosome is a straight line instead of a circle.",
      "Elia is difficult to grow in special lab media and can take days to weeks to multiply.",
      "Elia's DNA was found in Ötzi, a 5,300-year-old Iceman frozen in the Alps.",
      "Ticks usually feed a day or more before they're likely to pass Elia on. Remove them fast!",
      "Elia can carry about 20 extra DNA pieces called plasmids, unusually many for a bacterium.",
      quiz("Lyme disease, mainly from Elia, is the most commonly reported U.S. tick-borne disease."),
      quiz("Elia can move through thick, gel-like body tissues that slow many other bacteria."),
      "Deer rarely infect ticks with Elia, but they feed adult ticks and keep tick numbers up.",
    ],
    scientific: 'Borrelia burgdorferi',
    micrometers: 15, // her picture's real length: one cell (10 to 30 µm long)
    doubling: 1080,
    swims: 'twisting',
    color: '#7e22ce', // for her name above the dish
    tile: 'rgba(216, 180, 254, 0.45)',
    kind: 'rod',
    gram: 'negative',
    faintStain: true, // too thin to show up well on a Gram stain
    size: 9.5,
    body: [
      [-0.333, 0.0, 0.104],
      [-0.266, 0.0, 0.104],
      [-0.199, 0.0, 0.104],
      [-0.132, 0.0, 0.104],
      [-0.065, 0.0, 0.104],
      [0.002, 0.0, 0.104],
      [0.069, 0.0, 0.104],
      [0.137, 0.0, 0.104],
      [0.204, 0.0, 0.104],
      [0.271, 0.0, 0.104],
      [0.354, 0.0, 0.083],
    ],
    antibiotics: [
      { code: 'DO', name: 'doxycycline', zone: 34 },
      { code: 'AMX', name: 'amoxicillin', zone: 29 },
      { code: 'CXM', name: 'cefuroxime', zone: 22 },
      { code: 'CRO', name: 'ceftriaxone', zone: 37 },
      { code: 'AZM', name: 'azithromycin', zone: 32 },
    ],
  },
  // A coccobacillus: a short, plump rod with no flagellum. Divides in two like a rod.
  // H. influenzae is one of the smallest bacteria, and her drawing fills
  // more of its box than the other rods', so she's drawn smaller.
  coco: {
    facts: [
      "Despite her name, Coco doesn't cause the flu.",
      quiz("In 1892, Pfeiffer blamed Coco for the 1889 flu pandemic. A virus caused it."),
      quiz("\"Haemophilus\" means blood-loving: Coco needs X and V growth factors that blood provides."),
      "Coco grows best on \"chocolate agar,\" made from heated blood.",
      quiz("On blood agar, Coco can grow near Goldie, borrowing growth factors Goldie releases."),
      "Coco was the first free-living organism to have its whole genome read, in 1995.",
      quiz("HindII, a DNA-cutting restriction enzyme from Coco, helped launch genetic engineering."),
      "Coco can live harmlessly in the nose and throat, especially in children.",
      quiz("Before Hib vaccines, Coco's type b was a top cause of bacterial meningitis in young kids."),
      quiz("The Hib vaccine made Coco's type b disease rare where vaccination coverage is high."),
      "Coco is a coccobacillus: in between a round coccus and a rod-shaped bacillus.",
      quiz("Coco has six capsule types, a to f; the Hib vaccine targets type b."),
      "Many Coco strains have no capsule at all and commonly cause ear infections.",
      quiz("Richard Pfeiffer described Coco in 1892; she was once called Pfeiffer's bacillus."),
      "Coco is a small Gram-negative coccobacillus, so she stains pink on a Gram stain.",
      "Nontypeable strains of Coco are a common cause of pink eye, especially in children.",
    ],
    scientific: 'Haemophilus influenzae',
    micrometers: 1, // her picture's real length: one cell
    doubling: 30,
    swims: 'still',
    color: '#7c4a2d', // for her name above the dish
    tile: 'rgba(212, 176, 140, 0.45)',
    kind: 'rod',
    gram: 'negative',
    size: 8.5,
    body: [
      [-0.142, 0.008, 0.275],
      [0.0, 0.008, 0.275],
      [0.142, 0.008, 0.275],
    ],
    antibiotics: [
      { code: 'CRO', name: 'ceftriaxone', zone: 40 },
      { code: 'AMC', name: 'amoxicillin-clavulanate', zone: 18 },
      { code: 'AZM', name: 'azithromycin', zone: 14 },
      { code: 'LVX', name: 'levofloxacin', zone: 39 },
      { code: 'CTX', name: 'cefotaxime', zone: 38 },
    ],
  },
  // Bifidobacterium bifidum, one of the "good" gut bacteria (a probiotic):
  // a rod that splits into a Y at one end (bifidus means split in two), drawn
  // upright like arms raised in a cheer. She divides like a rod. Her name is
  // a nod to "anaerobe": oxygen is bad for her. Like Borrelia, there are no
  // standard lab disk sizes for her, so her zones are estimates from how well
  // each drug works on bifidobacteria. They're naturally resistant to
  // gentamicin, so that disk has no zone at all.
  ana: {
    facts: [
      "Ana is a common, usually beneficial member of the human gut microbiome.",
      quiz("Ana's name refers to the forked or split-looking shapes these bacteria can make."),
      "Ana was first described in 1899 from the stool of breastfed infants.",
      quiz("Ana can be among the early bacteria that colonize babies' guts."),
      "Some Ana strains can help use breast-milk sugars that babies can't digest on their own.",
      "Ana grows best without oxygen and is very sensitive to it.",
      "Ana makes acids that can help make the gut less welcoming to some harmful microbes.",
      "Ana is included in some probiotics and, occasionally, in fermented dairy foods.",
      "Ana has no flagellum, so she can't swim.",
      quiz("Bifidobacteria like Ana are often most abundant in infancy and less dominant with age."),
      "Ana is Gram-positive, so she stains purple under the microscope.",
      quiz("Some Ana strains can feed on parts of mucin, the slimy layer lining the gut."),
      quiz("Ana breaks down sugars with a pathway named for her group, the \"bifid shunt.\""),
      quiz("Ana was first isolated by Henri Tissier, a pediatrician at the Pasteur Institute."),
      "Some Ana strains use tiny hair-like pili to stick to the gut lining.",
      quiz("Babies born by C-section often acquire bifidobacteria like Ana later than others."),
    ],
    scientific: 'Bifidobacterium bifidum',
    micrometers: 3, // her picture's real length: one cell
    doubling: 90,
    swims: 'still',
    color: '#be185d', // for her name above the dish: strawberry-yogurt pink's deeper rose
    tile: 'rgba(249, 168, 212, 0.4)',
    kind: 'rod',
    gram: 'positive',
    size: 8.5,
    body: [
      // stem, bottom to top
      [0.0, 0.305, 0.128],
      [0.0, 0.177, 0.128],
      [0.0, 0.049, 0.128],
      // where the branches meet (her face)
      [0.0, -0.012, 0.134],
      // the two branches, out to their tips
      [-0.07, -0.149, 0.128],
      [-0.121, -0.226, 0.128],
      [-0.183, -0.305, 0.128],
      [0.07, -0.149, 0.128],
      [0.121, -0.226, 0.128],
      [0.183, -0.305, 0.128],
    ],
    antibiotics: [
      { code: 'AMX', name: 'amoxicillin', zone: 35 },
      { code: 'VA', name: 'vancomycin', zone: 23 },
      { code: 'GM', name: 'gentamicin', zone: null }, // resistant: no zone
      { code: 'CC', name: 'clindamycin', zone: 29 },
      { code: 'E', name: 'erythromycin', zone: 26 },
    ],
  },
  // Streptococcus pneumoniae, the pneumococcus: a Streptococcus like
  // Scarlett, but her chains stop at two, so she grows in pairs (a
  // diplococcus). Her glasses are because pneumococcus is the bacterium that
  // showed DNA carries genes (Griffith in 1928; Avery, MacLeod and McCarty in
  // 1944). Labs screen her for penicillin with an oxacillin disk.
  penny: {
    facts: [
      quiz("Penny is often called \"pneumococcus.\""),
      "Penny's cells often come in pairs shaped like tiny pointed ovals, or lancets.",
      "Penny is a major cause of bacterial pneumonia.",
      "Penny also causes many ear infections in kids.",
      "Penny comes in more than 100 capsule, or \"coat,\" types.",
      "Penny makes a greenish halo on blood agar, called alpha-hemolysis.",
      quiz("Penny dissolves in bile, a classic lab test for her."),
      "Penny can pick up loose DNA from her surroundings.",
      quiz("In 1928, Griffith showed harmless Penny cells could be transformed into deadly ones."),
      quiz("In 1944, Avery, MacLeod and McCarty used Penny to show DNA carried the transforming trait."),
      quiz("An optochin disk usually stops Penny growing, a classic test that helps tell her apart."),
      quiz("Penny's colonies often sink in the middle as they age, like tiny checkers pieces."),
      "Vaccines protect against the Penny types that most often cause serious illness.",
      quiz("Penny was independently described by Louis Pasteur and George Sternberg in 1881."),
      "Penny's polysaccharide capsule helps her avoid being eaten by immune cells.",
      "Besides pneumonia, Penny can cause meningitis and sinus infections.",
    ],
    scientific: 'Streptococcus pneumoniae',
    micrometers: 1.8, // her picture's real length: a pair
    cellMicrometers: 0.9, // one of her cells
    doubling: 35,
    swims: 'still',
    color: '#4f46e5', // for her name above the dish: bluish purple, next to Elia's purple
    tile: 'rgba(165, 180, 252, 0.45)',
    kind: 'coccus',
    gram: 'positive',
    layout: 'chain',
    maxCells: 2, // pairs
    glasses: true,
    // Her cells are lancet-shaped, like in her picture: a little longer than
    // they are wide, rounder where the pair meets and narrower at the outer
    // ends. (Pneumococci are often called lancet-shaped diplococci.)
    shape: 'lancet',
    colors: { fill: '#a5b4fc', stroke: '#4f46e5', highlight: '#e0e7ff', dark: '#312e81' },
    antibiotics: [
      { code: 'OX', name: 'oxacillin', zone: 27 },
      { code: 'E', name: 'erythromycin', zone: 31 },
      { code: 'LVX', name: 'levofloxacin', zone: 23 },
      { code: 'VA', name: 'vancomycin', zone: 20 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 25 },
    ],
  },
  scarlett: {
    facts: [
      "\"Strepto\" is Greek for twisted or chain-like, matching how Scarlett's cells often line up.",
      quiz("\"Pyogenes\" in Scarlett's name means pus-making."),
      quiz("Scarlett is the main cause of strep throat."),
      quiz("Scarlett also causes scarlet fever, a perfect match for her name."),
      quiz("Doctors call Scarlett \"Group A Strep.\""),
      "Scarlett causes beta-hemolysis, making clear rings on blood agar.",
      "Scarlett can wear a capsule of hyaluronic acid, also found in human connective tissue.",
      "Penicillin still works on Scarlett: confirmed clinical resistance to it hasn't emerged.",
      quiz("Untreated, Scarlett's strep throat can lead to rheumatic fever, which can harm the heart."),
      "Rarely, Scarlett causes necrotizing fasciitis, often called a \"flesh-eating\" infection.",
      "Scarlett is catalase-negative: no bubbles in hydrogen peroxide, unlike Goldie.",
      "A bacitracin disk often stops Scarlett growing, a classic older clue for Group A strep.",
      quiz("A rapid strep test can find Scarlett on a throat swab in minutes."),
      "In the 1930s, Rebecca Lancefield sorted strep like Scarlett into lettered groups.",
      quiz("Scarlett's M protein helps her dodge the immune system."),
      quiz("There are 200+ M protein types of Scarlett, one reason people can get strep throat again."),
      "Friedrich Rosenbach named Scarlett in 1884, the same year he named Goldie.",
    ],
    scientific: 'Streptococcus pyogenes',
    micrometers: 4, // her picture's real length: a chain of 5
    cellMicrometers: 0.8, // one of her cells
    doubling: 40,
    swims: 'still',
    color: '#b91c1c', // for her name above the dish
    tile: 'rgba(252, 165, 165, 0.45)',
    kind: 'coccus',
    gram: 'positive',
    layout: 'chain',
    colors: { fill: '#fca5a5', stroke: '#b91c1c', highlight: '#fee2e2', dark: '#7f1d1d' },
    antibiotics: [
      { code: 'P', name: 'penicillin', zone: 32 },
      { code: 'E', name: 'erythromycin', zone: 28 },
      { code: 'CC', name: 'clindamycin', zone: 21 },
      { code: 'CRO', name: 'ceftriaxone', zone: 36 },
      { code: 'VA', name: 'vancomycin', zone: 22 },
    ],
  },
  goldie: {
    facts: [
      "\"Staphylo\" is Greek for a bunch of grapes, how Goldie's cells cluster.",
      quiz("\"Aureus\" means golden, the color of Goldie's colonies."),
      quiz("Goldie's golden pigment helps her fight off the immune system."),
      "Roughly 1 in 4 to 1 in 3 people carry Goldie harmlessly in the nose or on the skin.",
      "Goldie has no flagellum and does not actively swim.",
      "Goldie can persist on dry surfaces for days to weeks, sometimes longer.",
      "Goldie tolerates lots of salt, so labs grow her on salty agar.",
      "Goldie's toxins can cause food poisoning within hours.",
      quiz("MRSA is a type of Goldie that resists methicillin and related drugs, and often others too."),
      quiz("Penicillin was discovered after Fleming saw mold stop Goldie growing on a culture plate."),
      "Goldie is catalase-positive: she makes bubbles in a drop of hydrogen peroxide.",
      quiz("Goldie usually makes coagulase, which clots plasma, a classic test used to identify her."),
      "Goldie's food-poisoning toxins can survive cooking, even when Goldie herself doesn't.",
      "Goldie is a common cause of skin infections such as boils and impetigo.",
      "Rarely, toxins from some Goldie strains cause toxic shock syndrome, a serious illness.",
      "Goldie was named in 1884 by Friedrich Rosenbach after her golden colonies.",
    ],
    scientific: 'Staphylococcus aureus',
    micrometers: 3, // her picture's real length: a cluster
    cellMicrometers: 1, // one of her cells
    doubling: 30,
    swims: 'still',
    color: '#b45309', // for her name above the dish
    tile: 'rgba(253, 230, 138, 0.45)',
    kind: 'coccus',
    gram: 'positive',
    layout: 'cluster',
    colors: { fill: '#fde68a', stroke: '#b45309', highlight: '#fef3c7', dark: '#78350f' },
    antibiotics: [
      { code: 'OX', name: 'oxacillin', zone: 21 },
      { code: 'VA', name: 'vancomycin', zone: 17 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 31 },
      { code: 'CC', name: 'clindamycin', zone: 30 },
      { code: 'DO', name: 'doxycycline', zone: 30 },
    ],
  },
  // Bacillus cereus: a big rod that grows in short chains, like train cars
  // (drawn here as chains of up to three). She's a rod, but her daughters
  // stay stuck end to end the way Scarlett's do, so she grows with the chain
  // code in coccus.js, with rod-shaped cells. Her name is a nod to "cereus"
  // and to Ceres, the Roman goddess of grain (B. cereus is famous for growing
  // on rice). There are no standard lab disk sizes for Bacillus, so her zones
  // are estimates from how well each drug works on it. She makes
  // beta-lactamases that break down penicillin and its relatives, so her
  // disks are all drugs that work on her (no penicillin disk).
  ceres: {
    facts: [
      "Ceres is a large Gram-positive rod, so she stains purple on a Gram stain.",
      "Ceres often grows in chains of rods, lined up like a little train.",
      "Ceres makes endospores: tough, dormant cells that can survive cooking.",
      "\"Bacillus,\" the first part of Ceres's species name, means little rod in Latin.",
      quiz("Ceres shares her PetriPal name with the Roman goddess of grain, fitting for a rice lover."),
      "On agar, Ceres grows large, flat colonies that can look waxy or frosted.",
      "Ceres lives in soil and dust, so she often turns up on rice, vegetables, and spices.",
      quiz("If cooked rice sits out too long, Ceres's spores can wake up, grow, and make toxins."),
      quiz("Food poisoning from Ceres is sometimes nicknamed \"fried rice syndrome.\""),
      quiz("Ceres makes a toxin called cereulide that can cause vomiting within 1 to 6 hours."),
      quiz("Ceres's cereulide survives heat, so reheating rice won't destroy it once it's made."),
      quiz("Ceres can also make different toxins that cause diarrhea 6 to 15 hours after eating."),
      "On blood agar, Ceres is usually beta-hemolytic, clearing the blood around her colonies.",
      "Ceres usually swims using flagella all over her body.",
      "Ceres is a close cousin of *Bacillus anthracis*, the bacterium that causes anthrax.",
      "Ceres's cousin *Bacillus thuringiensis* is used by farmers as a natural insecticide.",
      "Ceres often makes beta-lactamases, enzymes that break down penicillin and its relatives.",
      "Percy and Grace Frankland described Ceres in 1887, from the air in a cowshed.",
    ],
    scientific: 'Bacillus cereus',
    micrometers: 12, // her picture's real length: a chain of 3
    cellMicrometers: 4, // one of her cells
    doubling: 20,
    swims: 'flagella',
    color: '#0369a1', // for her name above the dish
    tile: 'rgba(125, 211, 252, 0.2)',
    kind: 'coccus', // grows in chains (see above), though her cells are rods
    gram: 'positive',
    layout: 'chain',
    maxCells: 3, // short chains
    shape: 'rod',
    colors: { fill: '#bae6fd', stroke: '#0369a1', highlight: '#f0f9ff', dark: '#0c4a6e' },
    antibiotics: [
      { code: 'VA', name: 'vancomycin', zone: 17 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 28 },
      { code: 'E', name: 'erythromycin', zone: 23 },
      { code: 'GM', name: 'gentamicin', zone: 22 },
      { code: 'CC', name: 'clindamycin', zone: 21 },
    ],
  },
  // Salmonella Typhi (Salmonella enterica serovar Typhi), the cause of
  // typhoid fever. A rod with flagella all over her body (peritrichous), so
  // she splits and swims apart like Mona. Typhi is a serovar, not a species,
  // so it's capitalized and not in italics: her `scientific` marks just the
  // genus for italics, between asterisks. Her zones are ballpark sizes for a
  // susceptible strain, and every disk is a drug that works on one (many
  // strains now resist ciprofloxacin, so she doesn't get it). Requested by
  // u/prioryofthebat, whose favorite color is grey, hence her grey.
  sallie: {
    facts: [
      "Sallie is a Gram-negative rod, so she stains pink on a Gram stain.",
      "Sallie usually swims with many flagella spread all over her body.",
      "Sallie's full name is *Salmonella enterica* serovar Typhi.",
      quiz("Sallie causes typhoid fever and is human-restricted: humans are her only known reservoir."),
      "Sallie spreads in food or water tainted by infected stool, and sometimes urine.",
      "Sallie's genus, *Salmonella*, is named for Daniel Salmon, an American veterinary scientist.",
      quiz("Mary Mallon, known as \"Typhoid Mary,\" carried Sallie for years without getting sick."),
      "Sallie can hide in the gallbladder, so some people carry her long after they recover.",
      "Sallie wears a sugary capsule, the Vi antigen, that helps her hide from immune defenses.",
      quiz("Many typhoid vaccines teach the body to spot Sallie's Vi capsule. No relation to Vi!"),
      "Sallie can survive inside macrophages, the immune cells that are supposed to eat her.",
      "On MacConkey agar, Sallie's colonies stay pale because she can't ferment lactose.",
      "On XLD agar, Sallie's colonies are usually red, often with a small black center.",
      quiz("Sallie's typhoid fever can cause faint pink rose spots on the belly or upper chest."),
      quiz("Sallie's \"typhoid\" means \"like typhus,\" from a Greek word for smoke, haze, or stupor."),
      quiz("In 2016, an extensively drug-resistant strain of Sallie began spreading in Pakistan."),
    ],
    scientific: '*Salmonella* Typhi',
    micrometers: 2.5, // her picture's real length: one cell
    doubling: 25,
    swims: 'flagella',
    color: '#52525b', // for her name above the dish
    tile: 'rgba(161, 161, 170, 0.2)',
    kind: 'rod',
    gram: 'negative',
    size: 10.5,
    body: [
      // tail (the flagellum behind her)
      [-0.435, 0.0, 0.04],
      [-0.397, 0.0, 0.04],
      [-0.359, 0.0, 0.04],
      [-0.174, 0.0, 0.152],
      [-0.087, 0.0, 0.152],
      [0.0, 0.0, 0.152],
      [0.087, 0.0, 0.152],
      [0.174, 0.0, 0.152],
    ],
    antibiotics: [
      { code: 'CRO', name: 'ceftriaxone', zone: 32 },
      { code: 'AZM', name: 'azithromycin', zone: 20 },
      { code: 'MEM', name: 'meropenem', zone: 31 },
      { code: 'CFM', name: 'cefixime', zone: 27 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 25 },
    ],
  },
  terra: {
    facts: [
      "Terra is a Gram-positive rod, so young cells stain purple on a Gram stain.",
      "Terra makes a round spore at one end, so she looks like a drumstick or a tennis racket.",
      "Terra's spores can persist for years in soil, dust, and animal droppings.",
      "Terra is an obligate anaerobe: oxygen is toxic to her growing cells.",
      "Terra usually swims with flagella spread all over her body.",
      quiz("Terra causes tetanus when her spores sprout in a deep or dirty wound with little oxygen."),
      quiz("Terra makes tetanospasmin, one of the most potent neurotoxins known."),
      quiz("Terra's toxin blocks nerve signals that let muscles relax, so they lock up and spasm."),
      quiz("Tetanus is nicknamed \"lockjaw\" because Terra's toxin often stiffens the jaw muscles first."),
      quiz("The tetanus vaccine is a toxoid: an inactivated, harmless version of Terra's toxin."),
      "Adults are advised to get a booster against Terra's toxin about every 10 years.",
      "Tetanus isn't contagious: people pick up Terra from the environment, not from each other.",
      quiz("Rust doesn't cause tetanus, but a dirty nail can carry Terra's spores deep into a wound."),
      quiz("In 1889, Kitasato Shibasaburo isolated Terra and grew her in pure culture."),
      "Terra's cousin, *Clostridium botulinum*, makes the toxin that causes botulism.",
      "\"Clostridium,\" the first part of Terra's name, comes from a Greek word for spindle.",
    ],
    scientific: 'Clostridium tetani',
    micrometers: 4, // her picture's real length: with her spore
    doubling: 35,
    swims: 'flagella',
    color: '#5f6f12', // for her name above the dish
    tile: 'rgba(217, 223, 160, 0.5)',
    kind: 'rod',
    gram: 'positive',
    size: 10.5,
    body: [
      // tail (the flagellum behind her)
      [-0.424, 0.0, 0.04],
      [-0.37, 0.0, 0.04],
      // her rod
      [-0.217, 0.0, 0.12],
      [-0.109, 0.0, 0.12],
      [0.0, 0.0, 0.12],
      [0.109, 0.0, 0.12],
      // her spore end, rounder and wider
      [0.326, 0.0, 0.158],
    ],
    antibiotics: [
      { code: 'MTZ', name: 'metronidazole', zone: 30 },
      { code: 'P', name: 'penicillin', zone: 27 },
      { code: 'VA', name: 'vancomycin', zone: 19 },
      { code: 'CC', name: 'clindamycin', zone: 23 },
      { code: 'DO', name: 'doxycycline', zone: 24 },
    ],
  },
  lissie: {
    facts: [
      "Lissie is a Gram-positive rod, so she typically stains purple on a Gram stain.",
      "Lissie can keep growing at fridge temperatures, where most food germs stall.",
      quiz("Lissie tumbles end over end at 25°C, but usually stops making flagella at 37°C."),
      quiz("Inside our cells, Lissie grabs the cell's actin and builds a comet tail to zoom around."),
      "Lissie's comet tail pushes her into the next cell, hidden from the immune system.",
      quiz("Lissie causes listeriosis, which can come from deli meats, soft cheeses, and smoked fish."),
      quiz("In 2011, cantaloupes carrying Lissie caused one of the deadliest U.S. food outbreaks."),
      quiz("Lissie can cross the placenta, so pregnant people are told to skip some risky foods."),
      quiz("Lissie's genus honors surgeon Joseph Lister, and so does Listerine mouthwash."),
      quiz("Lissie was first described in 1926, after she sickened lab rabbits in Cambridge, England."),
      quiz("Lissie's \"monocytogenes\" comes from the monocytes that piled up in those rabbits' blood."),
      "On blood agar, Lissie makes a narrow, faint ring of beta-hemolysis.",
      "Lissie is catalase-positive, which helps tell her apart from *Streptococcus*.",
      "Lit at an angle, Lissie's colonies can look blue-green.",
      "Lissie can grow in salty foods that stop many other bacteria.",
      "Cephalosporins aren't reliable on Lissie, so doctors often use ampicillin or amoxicillin.",
    ],
    scientific: 'Listeria monocytogenes',
    micrometers: 1.5, // her picture's real length: one cell
    doubling: 45,
    swims: 'flagella',
    color: '#2c4f7c', // for her name above the dish
    tile: 'rgba(122, 156, 199, 0.42)',
    kind: 'rod',
    gram: 'positive',
    size: 10.5,
    body: [
      // tail (the flagellum behind her)
      [-0.39, 0.0, 0.04],
      [-0.33, 0.0, 0.04],
      // her short rod
      [-0.13, 0.0, 0.141],
      [-0.065, 0.0, 0.141],
      [0.0, 0.0, 0.141],
      [0.065, 0.0, 0.141],
      [0.13, 0.0, 0.141],
    ],
    antibiotics: [
      { code: 'AMP', name: 'ampicillin', zone: 28 },
      { code: 'P', name: 'penicillin', zone: 26 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 30 },
      { code: 'GM', name: 'gentamicin', zone: 20 },
      { code: 'MEM', name: 'meropenem', zone: 32 },
    ],
  },
  sara: {
    facts: [
      "Sara is a Gram-negative rod, so she stains pink on a Gram stain, despite her red color.",
      quiz("Many strains of Sara make prodigiosin, a bright red pigment."),
      quiz("Sara often makes more red pigment at room temperature than at body temperature."),
      quiz("\"Marcescens\" is Latin for fading or decaying, since Sara's red pigment fades over time."),
      quiz("In 1819, Bartolomeo Bizio named Sara after red spots grew on polenta near Padua, Italy."),
      quiz("Sara's genus is named for Serafino Serrati, an Italian physicist and steamboat pioneer."),
      quiz("Red spots on bread were sometimes seen as miracles; some may have been Sara growing."),
      quiz("Sara can make a pink, orange, or red film in damp spots like showers and toilet bowls."),
      "Some Sara strains swarm on soft agar, spreading quickly across the surface as a group.",
      "Sara usually swims with flagella spread all over her body.",
      "Sara makes DNase, an enzyme that breaks down DNA, which labs use to help identify her.",
      "Sara makes chitinase, an enzyme that breaks down chitin in insect shells.",
      "Sara's cousin *Serratia entomophila* is used in New Zealand to fight grass grubs.",
      "Sara can cause infections in hospital patients, often in the lungs or urinary tract.",
      "Sara can cause eye infections, especially in people who wear contact lenses.",
      "Sara is usually resistant to ampicillin and colistin.",
    ],
    scientific: 'Serratia marcescens',
    micrometers: 1.5, // her picture's real length: one cell
    doubling: 30,
    swims: 'flagella',
    color: '#c2003a', // for her name above the dish
    tile: 'rgba(255, 90, 110, 0.22)',
    kind: 'rod',
    gram: 'negative',
    size: 10.5,
    body: [
      // tail (the flagellum behind her)
      [-0.39, 0.0, 0.04],
      [-0.33, 0.0, 0.04],
      // her short, plump rod
      [-0.108, 0.0, 0.152],
      [-0.054, 0.0, 0.152],
      [0.0, 0.0, 0.152],
      [0.054, 0.0, 0.152],
      [0.108, 0.0, 0.152],
    ],
    // She's naturally resistant to ampicillin, colistin and older
    // cephalosporins, so her disks are drugs that work on her.
    antibiotics: [
      { code: 'CIP', name: 'ciprofloxacin', zone: 31 },
      { code: 'GM', name: 'gentamicin', zone: 18 },
      { code: 'CRO', name: 'ceftriaxone', zone: 29 },
      { code: 'MEM', name: 'meropenem', zone: 28 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 24 },
    ],
  },
  ivy: {
    facts: [
      "Ivy is a Gram-positive rod, so she stains purple on a Gram stain.",
      "Ivy lives in soil all over the world.",
      quiz("\"Mycoides\" means fungus-like, because Ivy's colonies spread out like mold."),
      quiz("On agar, Ivy grows rhizoid colonies: hairy, root-like strands that branch outward."),
      quiz("Ivy's colonies spiral as they spread, some strains clockwise and others counterclockwise."),
      "Ivy grows in long chains of rods, lined up end to end.",
      "Unlike many of her cousins, Ivy usually has no flagella, so she can't swim.",
      "Ivy makes endospores that help her survive heat, cold, and drought in the soil.",
      "Ivy is a close cousin of our pal Ceres.",
      "Ivy can live inside plants without harming them, as an endophyte.",
      quiz("Ivy was first described by the German scientist Carl Flügge in 1886."),
      "Ivy rarely, if ever, causes disease in people.",
      "Some Ivy strains can keep growing in the cold, even at fridge temperatures.",
      "Ivy's colonies can spread across a whole agar plate in just a few days.",
      "Scientists study Ivy's spiral colonies to learn how left- and right-handed shapes form.",
    ],
    scientific: 'Bacillus mycoides',
    micrometers: 12, // her picture's real length: a chain of 4
    cellMicrometers: 3, // one of her cells
    doubling: 30,
    swims: 'still',
    color: '#4d6b3c', // for her name above the dish
    tile: 'rgba(150, 190, 120, 0.3)',
    kind: 'coccus', // grows in chains with the chain code, like Ceres, though her cells are rods
    gram: 'positive',
    layout: 'chain',
    maxCells: 4, // longer chains than Ceres's
    shape: 'rod',
    colors: { fill: '#b8d8a0', stroke: '#4d6b3c', highlight: '#f0f7e8', dark: '#2f4224' },
    // Like Ceres, she's in the B. cereus group, which tends to make
    // beta-lactamases, so no penicillin. No standard disk sizes exist for
    // her, so these zones are estimates.
    antibiotics: [
      { code: 'VA', name: 'vancomycin', zone: 18 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 30 },
      { code: 'TE', name: 'tetracycline', zone: 23 },
      { code: 'GM', name: 'gentamicin', zone: 20 },
      { code: 'E', name: 'erythromycin', zone: 26 },
    ],
  },
  astrid: {
    facts: [
      "Astrid is a Gram-negative rod, so she stains pink on a Gram stain.",
      quiz("\"Biprosthecum\" means two prosthecae: Astrid grows two stalks."),
      quiz("Astrid's two stalks grow out of her sides near one end, not from the very tip."),
      "Astrid's stalks are part of her cell, wrapped in the same membranes as the rest of her.",
      "Astrid sticks to surfaces with a holdfast, a dab of sugary glue at one end of her cell.",
      quiz("Astrid's glue is on her cell body, not on a stalk tip like her cousin *Caulobacter*'s."),
      "When Astrid divides, she makes two kinds of cell: one with stalks and one that swims.",
      "Usually, Astrid's swimming daughter changes into a stalked cell before she divides.",
      "Astrid lives in fresh water.",
      "Astrid's stalks may help her soak up scarce nutrients from the water.",
      "Bacteria with stalks like Astrid's are called prosthecate bacteria.",
      "Astrid's cousin *Caulobacter crescentus* is a famous model for how cells divide unevenly.",
      quiz("Scientists study Astrid to learn how stalks evolved to grow in new places on the cell."),
      quiz("Astrid was first described as a new species in 1973."),
      "Astrid is an alphaproteobacterium, part of a group related to mitochondria ancestors.",
      "Astrid isn't known to cause disease in people.",
    ],
    scientific: 'Asticcacaulis biprosthecum',
    micrometers: 3, // her picture's real length: with her stalks
    cellMicrometers: 1.5, // her cell body, without her stalks
    doubling: 150,
    swims: 'flagella',
    color: '#1a4f9c', // for her name above the dish
    tile: 'rgba(90, 169, 245, 0.3)',
    kind: 'rod',
    gram: 'negative',
    size: 10,
    // Two forms: each division leaves her with stalks and makes a new cell
    // that swims (see rod.js).
    swarmers: true,
    body: [
      // tail (her swimmers' flagellum) and holdfast, behind her
      [-0.44, 0.0, 0.04],
      [-0.36, 0.0, 0.07],
      // her rod (her thin stalks don't count, like a flagellum off to the side)
      [-0.175, 0.0, 0.175],
      [-0.031, 0.0, 0.175],
      [0.113, 0.0, 0.175],
      [0.25, 0.0, 0.175],
    ],
    // No standard disk sizes for her so these zones are estimates.
    antibiotics: [
      { code: 'TE', name: 'tetracycline', zone: 28 },
      { code: 'K', name: 'kanamycin', zone: 18 },
      { code: 'C', name: 'chloramphenicol', zone: 22 },
      { code: 'GM', name: 'gentamicin', zone: 19 },
      { code: 'RA', name: 'rifampin', zone: 21 },
    ],
  },
  kiki: {
    facts: [
      "Kiki is a Gram-negative rod, so she stains pink on a Gram stain, despite her yellow color.",
      quiz("Many strains of Kiki turn yellow, more at room temperature than at body temperature."),
      "Kiki swims with flagella spread all over her body.",
      quiz("Kiki used to be called *Enterobacter sakazakii*, until she got her own genus in 2008."),
      quiz("Kiki's species name honors Riichi Sakazaki, a Japanese microbiologist."),
      quiz("Kiki's genus is named for Cronus, the Greek Titan who swallowed his children."),
      "Kiki can survive for a long time in very dry places, which is unusual for her family.",
      quiz("Kiki can cause rare but serious infections in newborns, often from powdered formula."),
      "Making powdered formula with water at least 70°C helps kill Kiki.",
      "Kiki builds biofilms, sticky layers that help her cling to things like factory equipment.",
      "Kiki has been found in soil, on plants, in dried foods, and in food factories.",
      "Kiki is catalase-positive and oxidase-negative, two tests labs use to help identify her.",
      "Kiki is a cousin of our pals Sallie and Sara, in the same big order of gut-type bacteria.",
    ],
    scientific: 'Cronobacter sakazakii',
    micrometers: 3, // her picture's real length: one cell
    doubling: 25,
    swims: 'flagella',
    color: '#7d7200', // for her name above the dish
    tile: 'rgba(255, 240, 60, 0.35)',
    kind: 'rod',
    gram: 'negative',
    size: 10.5,
    body: [
      // tail (the flagellum behind her)
      [-0.39, 0.0, 0.04],
      [-0.33, 0.0, 0.04],
      // her short, plump rod
      [-0.13, 0.0, 0.141],
      [-0.065, 0.0, 0.141],
      [0.0, 0.0, 0.141],
      [0.065, 0.0, 0.141],
      [0.13, 0.0, 0.141],
    ],
    // Drugs used against her in newborns. There are no disk sizes just for
    // Cronobacter (labs use the ones for her whole order, Enterobacterales),
    // so these zones are ballpark figures for a susceptible strain.
    antibiotics: [
      { code: 'CRO', name: 'ceftriaxone', zone: 30 },
      { code: 'GM', name: 'gentamicin', zone: 20 },
      { code: 'MEM', name: 'meropenem', zone: 30 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 32 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 26 },
    ],
  },  electra: {
    facts: [
      "Electra is a Gram-negative rod, so she stains pink on a Gram stain.",
      "Electra lives in oxygen-poor mud, sediment, and soil.",
      "Electra can \"breathe\" rust, passing electrons to iron oxide instead of oxygen.",
      quiz("Electra grows tiny hair-like wires, called nanowires, that carry electricity."),
      "Electra's nanowires can extend many times longer than her own cell.",
      "Electra can help power a microbial fuel cell by turning energy into electricity.",
      "Electra is packed with cytochromes, iron-holding proteins that pass electrons along.",
      quiz("Electra can help remove uranium from groundwater by turning it into a less-soluble form."),
      "Electra eats acetate, a simple molecule other microbes leave behind.",
      "Lots of Electras can join up into a living, electricity-carrying film on an electrode.",
      quiz("Electra can receive electrons directly from her relative *Geobacter metallireducens*."),
      quiz("Electra was found in 1994, in mud from a ditch in Norman, Oklahoma."),
    ],
    scientific: 'Geobacter sulfurreducens',
    micrometers: 2, // her picture's real length: one cell
    doubling: 480,
    swims: 'still',
    color: '#4c1d95', // for her name above the dish: grape, darker than Elia's purple
    tile: 'rgba(178, 126, 224, 0.35)',
    kind: 'rod',
    gram: 'negative',
    size: 11, // a touch smaller than most, since her nanowires take up room around her
    body: [
      // her rod, from end to end (her thin nanowires don't count)
      [-0.21, 0.0, 0.143],
      [-0.105, 0.0, 0.143],
      [0.0, 0.0, 0.143],
      [0.105, 0.0, 0.143],
      [0.21, 0.0, 0.143],
    ],
    // She's an anaerobe from mud, and there are no standard disk sizes for
    // her, so these drugs and zones are estimates.
    antibiotics: [
      { code: 'GM', name: 'gentamicin', zone: 18 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 30 },
      { code: 'TE', name: 'tetracycline', zone: 22 },
      { code: 'DO', name: 'doxycycline', zone: 24 },
      { code: 'MEM', name: 'meropenem', zone: 26 },
    ],
  },
  diffany: {
    facts: [
      "Diffany is a Gram-positive rod, so she stains purple, but her spore stays clear.",
      quiz("Diffany's name comes from *difficile*, Latin for \"difficult\": she was so hard to grow."),
      "Diffany usually makes an oval spore near one end of her rod.",
      "Oxygen harms Diffany's growing cells, but her spores can last months on surfaces.",
      "Alcohol hand gel doesn't kill Diffany's spores, but soap and water help wash them off.",
      "Bleach-based disinfectants can kill Diffany's spores when used correctly.",
      "Diffany often takes over after antibiotics disrupt the bacteria that kept her in check.",
      "Diffany makes two toxins, called toxin A and toxin B, that inflame the colon.",
      quiz("Diffany's colonies glow yellow-green under UV light and smell a bit like a horse stable."),
      quiz("A transplant of healthy gut bacteria (a \"poop transplant\") can help clear Diffany out."),
      quiz("Diffany's move from *Clostridium* to *Clostridioides* was proposed in 2016."),
      "Many healthy babies carry Diffany without ever getting sick.",
      "Diffany swims with flagella spread all over her body.",
    ],
    scientific: 'Clostridioides difficile',
    micrometers: 4.5, // her picture's real length: one cell
    doubling: 60,
    swims: 'flagella',
    color: '#7a2e1a', // for her name above the dish
    tile: 'rgba(210, 146, 127, 0.3)',
    kind: 'rod',
    gram: 'positive',
    // Big and plump, the biggest of the rods.
    size: 11,
    body: [
      // tail (the flagellum behind her)
      [-0.44, 0.0, 0.04],
      [-0.38, 0.0, 0.04],
      // her big, plump rod
      [-0.156, 0.0, 0.146],
      [-0.078, 0.0, 0.146],
      [0.0, 0.0, 0.146],
      [0.078, 0.0, 0.146],
      [0.156, 0.0, 0.146],
      // the bulge over her spore, near her front end but inside its tip
      [0.146, 0.0, 0.156],
    ],
    // Vancomycin and metronidazole are drugs used against her, and rifampin's
    // family (the rifamycins) works on her too. Many of the usual drugs, like
    // ciprofloxacin and clindamycin, barely touch her (they're what let her
    // take over the gut), so she has just these three, and levels with more
    // disks start the list over. There are no standard disk sizes for
    // anaerobes, so her zones are estimates, like Terra's.
    antibiotics: [
      { code: 'VA', name: 'vancomycin', zone: 17 },
      { code: 'MTZ', name: 'metronidazole', zone: 28 },
      { code: 'RA', name: 'rifampin', zone: 32 },
    ],
  },
  nova: {
    facts: [
      "Nova is Gram-positive, but patchy staining makes her filaments look beaded.",
      quiz("Nova grows long, thin, branching filaments that look a bit like fungal threads."),
      quiz("As Nova's colony ages, her filaments can break into short rods and round cells."),
      "Nova is partly acid-fast: some filaments keep red dye after a weak-acid wash.",
      "Nova shares a bacterial order with *Mycobacterium tuberculosis*, which causes TB.",
      "Nova's genus lives in soil, dust, and decaying plants around the world.",
      quiz("Nova's colonies can look dry and chalky and smell musty, like a damp basement."),
      "Nova can grow fuzzy aerial filaments that rise above her colony.",
      "Nova needs oxygen to grow.",
      "Nova's colonies often appear in days, but some cultures need weeks.",
      "Nova is more likely to cause serious illness in people with weakened immunity.",
      "Nova can enter through inhaled dust or a wound, and infection can reach the brain.",
      "Nova doesn't normally spread from person to person.",
      "Nova's treatment often includes trimethoprim-sulfamethoxazole and lasts months.",
      "Nova is usually susceptible to erythromycin, unlike many other Nocardia species.",
      "Nova's species name is Latin for \"new.\"",
      "Nova has no flagella.",
      quiz("Nova's genus honors Edmond Nocard, a French vet who found it in sick cattle in 1888."),
    ],
    scientific: 'Nocardia nova',
    micrometers: 15, // her picture's real length: a branching filament
    sizeNote: '15 µm filament', // one branching filament, not one cell
    doubling: 240,
    swims: 'still',
    color: '#0f766e', // for her name above the dish
    tile: 'rgba(143, 227, 216, 0.4)',
    kind: 'rod',
    gram: 'positive',
    size: 8, // her branches reach every way, so she's narrower than the rods to take up as much room
    body: [
      // her hub (her face)
      [0.0, 0.021, 0.129],
      // along her filaments, traced from her drawing
      [-0.443, 0.144, 0.046],
      [-0.354, 0.159, 0.046],
      [-0.264, 0.145, 0.046],
      [-0.18, 0.11, 0.046],
      [-0.103, 0.062, 0.046],
      [0.103, -0.01, 0.046],
      [0.183, -0.048, 0.046],
      [0.268, -0.07, 0.046],
      [0.356, -0.074, 0.046],
      [0.443, -0.062, 0.046],
      [-0.301, 0.27, 0.046],
      [-0.361, 0.361, 0.046],
      [-0.22, 0.031, 0.046],
      [-0.266, -0.053, 0.046],
      [-0.33, -0.124, 0.046],
      [-0.344, -0.038, 0.046],
      [-0.412, -0.031, 0.046],
      [0.0, -0.093, 0.046],
      [0.003, -0.195, 0.046],
      [0.025, -0.296, 0.046],
      [0.062, -0.392, 0.046],
      [-0.066, -0.285, 0.046],
      [-0.124, -0.34, 0.046],
      [0.314, -0.157, 0.046],
      [0.349, -0.224, 0.046],
      [0.402, -0.278, 0.046],
      [0.285, 0.023, 0.046],
      [0.336, 0.1, 0.046],
      [0.402, 0.165, 0.046],
      [0.279, 0.18, 0.046],
      [0.268, 0.289, 0.046],
      [0.031, 0.134, 0.046],
      [0.041, 0.222, 0.046],
      [0.031, 0.309, 0.046],
      [0.0, 0.392, 0.046],
    ],
    // Drugs used against Nocardia. Labs test her by broth dilution, not
    // disks, so there are no standard disk sizes and these zones are
    // estimates. Erythromycin is here because the N. nova group, unlike
    // most Nocardia, is usually susceptible to it.
    antibiotics: [
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 30 },
      { code: 'AN', name: 'amikacin', zone: 28 },
      { code: 'IPM', name: 'imipenem', zone: 30 },
      { code: 'LZD', name: 'linezolid', zone: 36 },
      { code: 'E', name: 'erythromycin', zone: 22 },
    ],
  },
  pearl: {
    facts: [
      "Pearl is a Gram-negative rod, so she stains pink on a Gram stain.",
      "Pearl's thick, slimy capsule helps protect her from immune defenses.",
      "Pearl has no flagella.",
      "Pearl has tiny sticky hairs called fimbriae, or pili, that help her cling to cells.",
      "Pearl's pili help her stick to medical tubing, like catheters, and build biofilms.",
      "On blood agar, Pearl's colonies are big, glossy and grayish-white, like pearls.",
      "On MacConkey agar, Pearl's colonies turn pink because she ferments lactose.",
      quiz("Some Pearl strains form a long, sticky string when a colony is lifted with a loop."),
      "Pearl is naturally resistant to ampicillin.",
      quiz("Pearl's genus honors Edwin Klebs, a German-Swiss microbiologist."),
      quiz("Pearl was first described by Carl Friedländer in 1882, so she's \"Friedländer's bacillus.\""),
      quiz("Pearl's pneumonia can make thick, dark red \"currant jelly\" sputum."),
      "Pearl is a common cause of infections picked up in hospitals.",
      "Some Pearl strains resist carbapenems, important drugs for serious infections.",
      "Pearl can live harmlessly in many people's guts and noses.",
      "Pearl lives in soil, water and on plants, not just in people.",
    ],
    scientific: 'Klebsiella pneumoniae',
    micrometers: 2.5, // her picture's real length: in her capsule
    cellMicrometers: 2, // her cell body, without her capsule
    doubling: 25,
    swims: 'still',
    color: '#6a5070', // for her name above the dish
    tile: 'rgba(232, 190, 206, 0.38)',
    kind: 'rod',
    gram: 'negative',
    size: 9.5,
    // Her capsule, not just the rod inside it: it's part of her.
    body: [
      [-0.16, 0.0, 0.288],
      [-0.08, 0.0, 0.288],
      [0.0, 0.0, 0.288],
      [0.08, 0.0, 0.288],
      [0.16, 0.0, 0.288],
    ],
    // Drugs used against her. There are no disk sizes just for Klebsiella
    // (labs use the ones for her whole order, Enterobacterales), so these
    // zones are ballpark figures for a susceptible strain. No ampicillin:
    // she's naturally resistant to it.
    antibiotics: [
      { code: 'CRO', name: 'ceftriaxone', zone: 27 },
      { code: 'MEM', name: 'meropenem', zone: 29 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 30 },
      { code: 'GM', name: 'gentamicin', zone: 20 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 25 },
    ],
  },
  // Klebsiella oxytoca, Pearl's sister species
  indie: {
    facts: [
      "Indie is a Gram-negative rod, so she stains pink on a Gram stain.",
      "Indie's thick, slimy capsule helps protect her from immune defenses.",
      "Indie has no flagella.",
      "Indie has tiny sticky hairs called fimbriae, or pili, that help her cling to cells.",
      quiz("Indie's PetriPals name comes from the indole test, which she passes and Pearl fails."),
      quiz("Indie shares her genus, Klebsiella, with her cousin Pearl."),
      quiz("Indie was first found in sour milk in 1886. Lautrop gave her current name in 1956."),
      quiz("Indie's species name, oxytoca, means acid-producing, from the sour milk she came from."),
      "On MacConkey agar, Indie's colonies turn pink because she ferments lactose.",
      "Indie's colonies look like Pearl's, so labs use an indole test to tell them apart.",
      "Indie is naturally resistant to ampicillin.",
      "Indie can upset the gut after antibiotics clear away her competition.",
      "Indie lives in soil, in water, on plants and in the guts of people.",
      "Indie is a common cause of infections picked up in hospitals.",
    ],
    scientific: 'Klebsiella oxytoca',
    micrometers: 3, // in her capsule; cellMicrometers is the rod inside it
    cellMicrometers: 2.5,
    doubling: 25,
    swims: 'still',
    color: '#4b3f8c',
    tile: 'rgba(196, 192, 240, 0.38)',
    kind: 'rod',
    gram: 'negative',
    size: 10.5,
    // Her capsule, not just the rod inside it: it's part of her.
    body: [
      [-0.17, 0.0, 0.295],
      [-0.085, 0.0, 0.295],
      [0.0, 0.0, 0.295],
      [0.085, 0.0, 0.295],
      [0.17, 0.0, 0.295],
    ],
    // Pearl's drugs: labs reach for the same ones against the whole order,
    // and the zones are ballpark figures, as hers are. No ampicillin, since
    // like Pearl she's naturally resistant to it.
    antibiotics: [
      { code: 'CRO', name: 'ceftriaxone', zone: 27 },
      { code: 'MEM', name: 'meropenem', zone: 29 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 30 },
      { code: 'GM', name: 'gentamicin', zone: 20 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 25 },
    ],
  },
  // Elizabethkingia meningoseptica
  elizabeth: {
    facts: [
      "Elizabeth is a Gram-negative rod, long and slender with rounded ends.",
      "Elizabeth often keeps growing into a long filament instead of splitting in two.",
      "Elizabeth has no flagella, so she cannot swim.",
      quiz("Elizabeth is named for Elizabeth O. King, who first described her in 1959."),
      quiz("Elizabeth's old name, Chryseobacterium, means golden bacterium."),
      quiz("Elizabeth was moved to a brand-new genus in 2005, after two earlier names."),
      "Elizabeth is born resistant to carbapenems, drugs that stop most Gram-negative rods.",
      "Elizabeth's treatment follows lab tests; minocycline and some quinolones often work.",
      "Elizabeth makes only a faint yellow pigment, if she makes any at all.",
      "Elizabeth grows poorly on MacConkey agar, or not at all.",
      "Elizabeth lives in soil and water, and turns up in hospital taps and sinks.",
      "Elizabeth rarely troubles healthy people, but hospitals keep an eye on her.",
    ],
    scientific: 'Elizabethkingia meningoseptica',
    micrometers: 2, // her length: she is only about half a micrometer wide
    doubling: 40,
    swims: 'still',
    color: '#7a5c18',
    tile: 'rgba(240, 226, 190, 0.32)', // cream, not yellow: a yellow tile swallows her
    kind: 'rod',
    gram: 'negative',
    size: 10,
    // Traced from the drawing, not guessed: her rod is 38 tall in a 192
    // frame, so r is 19/192 and the centers run between her two cap centers.
    body: [[-0.3177,0,0.099],[-0.2383,0,0.099],[-0.1589,0,0.099],[-0.0794,0,0.099],[0,0,0.099],
      [0.0794,0,0.099],[0.1589,0,0.099],[0.2383,0,0.099],[0.3177,0,0.099]],
    // The drugs she is actually treated with, rather than the ones you'd
    // reach for against a Gram-negative rod. Ballpark zones, as every pal's.
    // Ordered by how reliably each one works on her, which is not the order
    // you'd expect: minocycline leads, while trimethoprim-sulfamethoxazole
    // sits mid-panel because it is the least consistent of them. Hers is the
    // only minocycline disk in the game, and her facts name it.
    antibiotics: [
      { code: 'MI', name: 'minocycline', zone: 27 },
      { code: 'RA', name: 'rifampin', zone: 22 },
      { code: 'LVX', name: 'levofloxacin', zone: 20 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 19 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 16 },
    ],
  },
  // Acinetobacter baumannii
  sandy: {
    facts: [
      "Sandy is a Gram-negative coccobacillus, a rod so short she looks almost round.",
      "Sandy often turns up in pairs, two plump cells side by side.",
      "Sandy has no flagella, so she cannot swim.",
      "Sandy twitches along a surface on tiny hairs called pili, instead of swimming.",
      quiz("Sandy's genus name, Acinetobacter, is Greek for a rod that does not move."),
      quiz("Sandy's species name, baumannii, honors Paul and Linda Baumann, two bacteriologists."),
      quiz("Bouvet and Grimont gave Sandy her species name in 1986."),
      "Sandy can live for weeks on a dry surface, which few bacteria manage.",
      "Sandy grows on MacConkey agar but stays pale, since she does not ferment lactose.",
      "Sandy turns up on hospital bed rails, keyboards and breathing tubes.",
      "Sandy resists drying out, so cleaning crews scrub hard to be rid of her.",
      "Sandy is one of the hardest bacteria to treat, since many drugs no longer stop her.",
      "Carbapenem-resistant Sandy is on the WHO's critical list of urgent threats.",
      "Sandy lives in soil and water, and most of her relatives never make anyone sick.",
      "Sandy can divide about every 30 minutes when she is well fed.",
    ],
    scientific: 'Acinetobacter baumannii',
    micrometers: 2.5, // her picture: the pair, end to end
    cellMicrometers: 1.3, // one cell on her own
    doubling: 30,
    swims: 'still',
    color: '#4a3b2a',
    tile: 'rgba(214, 206, 192, 0.3)', // pale: in her own color she vanishes into it
    kind: 'coccus',
    gram: 'negative',
    layout: 'chain',
    maxCells: 2,
    shape: 'oval',
    colors: {
      fill: '#c2b6a6',
      stroke: '#4a3b2a',
      highlight: '#efe7da',
      dark: '#2b2118',
    },
    // Ballpark zones for a susceptible strain. Many of hers resist most of
    // these, and the game has no resistant disks, so this is the hopeful case.
    antibiotics: [
      { code: 'MEM', name: 'meropenem', zone: 28 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 25 },
      { code: 'AN', name: 'amikacin', zone: 22 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 19 },
      { code: 'DO', name: 'doxycycline', zone: 16 },
    ],
  },
  // Francisella tularensis
  frannie: {
    facts: [
      "Frannie is a tiny Gram-negative coccobacillus: a short rod that looks almost round.",
      "Frannie has no flagella.",
      quiz("Frannie's genus honors Edward Francis, an American researcher who studied tularemia."),
      quiz("Frannie's species name comes from Tulare County, California, where she was discovered."),
      quiz("McCoy and Chapin found Frannie in 1911 while studying plague in ground squirrels."),
      quiz("Frannie causes tularemia, an illness also nicknamed \"rabbit fever.\""),
      "Rabbits, hares and rodents are especially vulnerable to Frannie's infections.",
      "Infected ticks and deer flies can carry Frannie to people through their bites.",
      "Frannie can enter through skin contact with infected animals.",
      "People can also catch Frannie from contaminated water or inhaled dust.",
      "Frannie can survive for weeks to months in cool water or mud.",
      "Frannie can live inside macrophages, immune cells that normally swallow germs.",
      "Frannie isn't known to spread from person to person.",
    ],
    scientific: 'Francisella tularensis',
    micrometers: 0.5, // her picture's real length: one cell
    doubling: 180,
    swims: 'still',
    color: '#a8432e', // for her name above the dish
    tile: 'rgba(255, 201, 181, 0.45)',
    kind: 'rod',
    gram: 'negative',
    // Small on purpose: she's one of the tiniest pals, and her frame leaves
    // room around her, so she's drawn the smallest of the rods.
    size: 9.5,
    body: [
      // her short, plump rod
      [-0.115, 0.0, 0.154],
      [-0.058, 0.0, 0.154],
      [0.0, 0.0, 0.154],
      [0.058, 0.0, 0.154],
      [0.115, 0.0, 0.154],
      // her ears, above it
      [-0.058, -0.218, 0.05],
      [0.058, -0.218, 0.05],
    ],
    antibiotics: [
      { code: 'GM', name: 'gentamicin', zone: 28 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 31 },
      { code: 'DO', name: 'doxycycline', zone: 25 },
      { code: 'LVX', name: 'levofloxacin', zone: 33 },
      { code: 'S', name: 'streptomycin', zone: 23 },
    ],
  },
  colette: {
    facts: [
      "Colette is a Gram-negative rod, so she stains pink on a Gram stain.",
      "Many Colette strains swim with flagella spread all over their bodies.",
      "When Colette's flagella bundle, she swims straight; when they unbundle, she tumbles.",
      quiz("Colette's genus is named for Theodor Escherich, who first described her in 1885."),
      "\"Coli\" means \"of the colon\": Colette lives in the guts of people and many animals.",
      "Most strains of Colette are harmless, and some gut strains help make vitamin K.",
      "Some Colette strains, like O157:H7, make Shiga toxins that cause serious food poisoning.",
      "Colette is the most common cause of uncomplicated urinary tract infections.",
      "In good conditions, Colette can divide about every 20 minutes.",
      quiz("On EMB agar, Colette's colonies often shine with a metallic green sheen."),
      "Colette can live with or without oxygen.",
      "Colette keeps her genes on one circular chromosome, about 4.6 million letters long.",
      "Colette is one of the most studied living things, a favorite of labs worldwide.",
      quiz("Since 1988, scientists have grown Colette for over 75,000 generations to watch her evolve."),
      quiz("Scientists taught Colette to make human insulin, first sold as a medicine in 1982."),
      "Finding Colette in drinking water can signal fecal contamination.",
    ],
    scientific: 'Escherichia coli',
    micrometers: 2.5, // her picture's real length: one cell
    doubling: 20,
    swims: 'flagella',
    color: '#2e6b0e', // for her name above the dish
    tile: 'rgba(168, 236, 94, 0.35)',
    kind: 'rod',
    gram: 'negative',
    size: 10.5,
    body: [
      // tail (the flagellum behind her)
      [-0.45, 0.0, 0.04],
      [-0.41, 0.0, 0.04],
      [-0.37, 0.0, 0.04],
      // her long, slim rod
      [-0.229, 0.0, 0.115],
      [-0.153, 0.0, 0.115],
      [-0.076, 0.0, 0.115],
      [0.0, 0.0, 0.115],
      [0.076, 0.0, 0.115],
      [0.153, 0.0, 0.115],
      [0.229, 0.0, 0.115],
    ],
    // Zones are ballpark figures for a susceptible strain, using the disk sizes for
    // her order, Enterobacterales.
    antibiotics: [
      { code: 'AMP', name: 'ampicillin', zone: 20 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 25 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 32 },
      { code: 'CRO', name: 'ceftriaxone', zone: 30 },
      { code: 'GM', name: 'gentamicin', zone: 21 },
    ],
  },
  ari: {
    facts: [
      "Ari is a cyanobacterium: she makes her own food using sunlight, like a plant.",
      quiz("Ari grows in long chains of cells called filaments, like strings of beads."),
      quiz("When usable nitrogen runs low, some of Ari's cells become nitrogen-fixing heterocysts."),
      "Ari's heterocysts turn nitrogen gas into compounds her chain can use to grow.",
      "Oxygen damages Ari's nitrogen-fixing enzyme, so her heterocysts stop producing oxygen.",
      quiz("Ari's heterocysts share usable nitrogen and receive sugar from neighboring cells."),
      "Ari's heterocysts are often separated by about 10 ordinary cells.",
      "Once one of Ari's cells becomes a heterocyst, it stops dividing.",
      "Ari can make akinetes: tough, thick-walled resting cells that wait out hard times.",
      quiz("Ari's blue-green color comes from chlorophyll and a blue pigment called phycocyanin."),
      "Unlike many cyanobacteria, Ari can grow in the dark using the sugar fructose.",
      "Cyanobacteria like Ari helped oxygen build up in Earth's air over 2 billion years ago.",
      "The chloroplasts in plant cells descend from cyanobacteria, Ari's relatives.",
      "A cousin of Ari's lives in the water fern *Azolla*, helping fertilize rice paddies.",
      "Ari lives in fresh water and damp soil.",
      "Ari has a Gram-negative-type cell envelope, including an outer membrane.",
      "Ari has no flagella.",
      "Ari's genus, Anabaena, was named by Bory de Saint Vincent in 1822.",
    ],
    scientific: 'Anabaena variabilis',
    micrometers: 28, // her picture's real length: a string of 8
    cellMicrometers: 3.5, // one of her cells
    doubling: 1200,
    swims: 'still',
    color: '#0d6e50', // for her name above the dish
    tile: 'rgba(63, 185, 138, 0.28)',
    kind: 'coccus',
    gram: 'negative',
    layout: 'chain',
    colors: { fill: '#7dd8b0', stroke: '#0d5c43', highlight: '#e2f8ee', dark: '#06321f' },
    heterocyst: { every: 5, fill: '#f6e7a6', stroke: '#9a7b12', highlight: '#fffbe6' },
    antibiotics: [
      { code: 'E', name: 'erythromycin', zone: 29 },
      { code: 'C', name: 'chloramphenicol', zone: 26 },
      { code: 'TE', name: 'tetracycline', zone: 24 },
      { code: 'K', name: 'kanamycin', zone: 20 },
      { code: 'S', name: 'streptomycin', zone: 18 },
    ],
  },
  dina: {
    facts: [
      quiz("Dina is nicknamed \"Conan the Bacterium\" for how tough she is."),
      quiz("Dina can survive about 1,000 times the radiation dose that would kill a person."),
      "Dina's cells often stick together in squares of four, called tetrads.",
      "Dina's name means \"terrible berry\" and \"radiation-enduring.\"",
      quiz("Dina was found in 1956 in canned meat that spoiled despite radiation treatment."),
      "Radiation can shatter Dina's DNA into hundreds of pieces; she repairs it in hours.",
      "Dina keeps several copies of her DNA in each cell, giving her templates for repair.",
      "Dina stockpiles manganese, which helps shield her proteins from radiation damage.",
      "Dina's real colonies are pinkish red, mainly from a pigment called deinoxanthin.",
      "Dina survives long dry spells, which may help explain her radiation resistance.",
      quiz("Clumps of Dina survived three years outside the International Space Station."),
      "Guinness World Records has called Dina the world's toughest bacterium.",
      "Dina stains Gram-positive purple, despite having an unusual outer membrane.",
      "Dina has no flagella and doesn't swim.",
      "Scientists engineered Dina to detoxify mercury in radioactive-waste cleanup research.",
      "Dina isn't known to cause disease in people.",
      "Dina's reference strain R1 has two chromosomes, a megaplasmid and a smaller plasmid.",
    ],
    scientific: 'Deinococcus radiodurans',
    micrometers: 5, // her picture's real length: a square of 4
    cellMicrometers: 2.5, // one of her cells
    doubling: 90,
    swims: 'still',
    color: '#a21caf', // for her name above the dish
    tile: 'rgba(240, 171, 252, 0.4)',
    kind: 'coccus',
    gram: 'positive',
    layout: 'tetrad',
    maxCells: 4, // squares of four
    colors: { fill: '#f0abfc', stroke: '#a21caf', highlight: '#fdf4ff', dark: '#701a75' },
    antibiotics: [
      { code: 'C', name: 'chloramphenicol', zone: 30 },
      { code: 'TE', name: 'tetracycline', zone: 27 },
      { code: 'K', name: 'kanamycin', zone: 18 },
      { code: 'RA', name: 'rifampin', zone: 22 },
      { code: 'E', name: 'erythromycin', zone: 25 },
    ],
  },
  marina: {
    facts: [
      "Marina's species name, marinum, means \"of the sea\" in Latin.",
      quiz("Marina was first described in 1926, from sick fish at the Philadelphia Aquarium."),
      "Marina infects fish, frogs and other animals that live in water.",
      quiz("Marina causes \"fish tank granuloma,\" a skin infection often on people's hands."),
      "Marina grows best around 30°C and usually infects skin, but can reach deeper tissues.",
      "Marina's colonies turn yellow in light, making her a photochromogen.",
      "Marina's waxy cell wall contains fatty molecules called mycolic acids.",
      "Marina stains poorly with Gram stain.",
      "Marina is a close cousin of *Mycobacterium tuberculosis*, which causes TB.",
      quiz("Marina helps scientists study TB granulomas, clusters of immune cells, in zebrafish."),
      "Marina's colonies may appear in one to two weeks, but some cultures take longer.",
      "Marina has no flagella and cannot swim.",
      quiz("Wearing waterproof gloves when cleaning fish tanks helps keep Marina out of cuts."),
      "Marina infections usually need months of antibiotic treatment.",
      "Marina is a slim rod that can be straight or slightly curved."
    ],
    scientific: 'Mycobacterium marinum',
    micrometers: 3, // her picture's real length: one cell
    doubling: 300,
    swims: 'still',
    color: '#8a2c0b', // for her name above the dish
    tile: 'rgba(244, 128, 63, 0.24)',
    kind: 'rod',
    gram: 'positive',
    faintStain: true,
    size: 10.5,
    // Her curved rod, end to end (her soft waxy glow doesn't count).
    body: [
      [-0.28, -0.015, 0.085],
      [-0.2, 0.009, 0.085],
      [-0.12, 0.025, 0.085],
      [-0.04, 0.034, 0.085],
      [0.04, 0.036, 0.085],
      [0.12, 0.031, 0.085],
      [0.2, 0.019, 0.085],
      [0.28, 0.0, 0.085],
    ],
    antibiotics: [
      { code: 'CLR', name: 'clarithromycin', zone: 30 },
      { code: 'RA', name: 'rifampin', zone: 24 },
      { code: 'DO', name: 'doxycycline', zone: 26 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 22 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 19 },
    ],
  },
  bree: {
    facts: [
      "Bree's genus, Brucella, honors David Bruce, who identified her in 1887.",
      quiz("Bree's species name, melitensis, comes from Melita, the Latin name for Malta."),
      quiz("Bree was first isolated from a soldier on Malta who died of Malta fever."),
      quiz("Bree mostly infects goats and sheep."),
      "People can catch Bree from contaminated raw milk or cheese made from it.",
      "Pasteurizing milk heats it enough to kill Bree.",
      quiz("Bree can cause fever that rises and falls in waves, called undulant fever."),
      "Bree survives and grows inside immune cells that are meant to destroy her.",
      "Bree is tiny, only about half a micrometer wide.",
      "Bree is a coccobacillus, a rod so short she looks almost round.",
      "Bree grows slowly, so her colonies can take several days to appear.",
      "Bree's tiny, shiny colonies can look like pale drops of honey.",
      "Bree has no flagella and cannot swim.",
      "Lab workers handle Bree with extra care because tiny airborne droplets can infect them.",
      "Doctors often treat Bree infections with two antibiotics for at least six weeks."
    ],
    scientific: 'Brucella melitensis',
    micrometers: 1, // her picture's real length: one cell
    doubling: 150,
    swims: 'still',
    color: '#9a5b00', // for her name above the dish
    tile: 'rgba(255, 191, 60, 0.3)',
    kind: 'rod',
    gram: 'negative',
    // A little bigger than Coco, as she is in real life.
    size: 9,
    // Her short, plump rod.
    body: [
      [-0.133, 0.0, 0.283],
      [0.0, 0.0, 0.283],
      [0.133, 0.0, 0.283],
    ],
    antibiotics: [
      { code: 'DO', name: 'doxycycline', zone: 30 },
      { code: 'RA', name: 'rifampin', zone: 22 },
      { code: 'GM', name: 'gentamicin', zone: 24 },
      { code: 'S', name: 'streptomycin', zone: 18 },
      { code: 'SXT', name: 'trimethoprim-sulfamethoxazole', zone: 26 },
    ],
  },
  nessa: {
    facts: [
      "Nessa's genus, Neisseria, honors Albert Neisser, a German doctor.",
      quiz("Nessa's species name, meningitidis, refers to meningitis, an illness she can cause."),
      quiz("Nessa is also called the meningococcus, a bacterium that can cause meningitis."),
      "Nessa can inflame the protective layers around the brain and spinal cord.",
      quiz("Nessa was first identified in 1887 by Anton Weichselbaum, a doctor in Vienna."),
      quiz("About one in ten people carry Nessa in their throat without getting sick."),
      "Vaccines help protect people against the main disease causing groups of Nessa.",
      "Nessa's cells form kidney bean shaped pairs, with their flatter sides facing.",
      "Nessa stains pink in a Gram stain.",
      "Nessa grows on chocolate agar, made with heated blood, not chocolate.",
      "Nessa grows better with extra carbon dioxide, a gas found in the air we breathe out.",
      "Nessa uses tiny hairs called pili to attach to cells in the nose and throat.",
      "Nessa can use her pili to twitch across surfaces without flagella.",
      "Nessa can wear a sugary capsule that helps protect her from immune attacks.",
      "Nessa has no flagella and cannot swim.",
    ],
    scientific: 'Neisseria meningitidis',
    micrometers: 1.6, // her picture's real length: a pair
    cellMicrometers: 0.8, // one of her cells
    doubling: 45,
    swims: 'crawls',
    color: '#0b4f5e', // for her name above the dish
    tile: 'rgba(47, 166, 191, 0.25)',
    kind: 'coccus',
    gram: 'negative',
    layout: 'chain',
    maxCells: 2, // pairs
    // Her cells are kidney beans, like in her picture, with their flatter
    // sides facing. (Meningococci are Gram-negative diplococci.)
    shape: 'bean',
    colors: { fill: '#3fb3cb', stroke: '#0b4f5e', highlight: '#d9f3f8', dark: '#062f38' },
    antibiotics: [
      { code: 'CRO', name: 'ceftriaxone', zone: 38 },
      { code: 'MEM', name: 'meropenem', zone: 33 },
      { code: 'CIP', name: 'ciprofloxacin', zone: 37 },
      { code: 'RA', name: 'rifampin', zone: 27 },
      { code: 'AZM', name: 'azithromycin', zone: 24 },
    ],
  },
  hallie: {
    facts: [
      "Hallie's genus name, Helicobacter, means \"spiral rod.\"",
      quiz("Hallie's species name, pylori, refers to the stomach's outlet into the small intestine."),
      "Hallie lives in the protective mucus lining the stomach.",
      "Hallie's urease turns urea into ammonia, helping neutralize acid around her.",
      "Hallie uses a tuft of flagella at one end to swim through stomach mucus.",
      "Hallie's spiral shape helps her move through thick stomach mucus.",
      "About half the world's people carry Hallie, often without symptoms.",
      quiz("Hallie can cause stomach ulcers, sores in the lining of the stomach."),
      quiz("In 1984, Barry Marshall drank a culture of Hallie and developed stomach inflammation."),
      quiz("Marshall and Warren won a Nobel Prize in 2005 for discovering Hallie and her role."),
      "Hallie often spreads within families and is usually acquired in childhood.",
      "Hallie grows slowly on enriched blood agar and needs less oxygen than is in air.",
      "Hallie can change from a spiral into a round shape under stressful conditions.",
      "Hallie stains pink in a Gram stain.",
      "Doctors treat Hallie with antibiotics and acid-lowering drugs, sometimes with bismuth."
    ],
    scientific: 'Helicobacter pylori',
    micrometers: 3, // her picture's real length: one cell
    doubling: 180,
    swims: 'flagella',
    color: '#1d4a26', // for her name above the dish
    tile: 'rgba(79, 154, 92, 0.25)',
    kind: 'rod',
    gram: 'negative',
    size: 9.5,
    // Her short S-shaped spiral, end to end (her flagella don't count).
    body: [
      [-0.337, -0.041, 0.092],
      [-0.277, -0.104, 0.092],
      [-0.208, -0.122, 0.092],
      [-0.137, -0.095, 0.092],
      [-0.071, -0.020, 0.092],
      [-0.005, 0.055, 0.092],
      [0.066, 0.082, 0.092],
      [0.138, 0.063, 0.092],
      [0.204, 0.000, 0.092],
    ],
    // Labs test her by MIC (Etest), not disks, so these zones are
    // estimates, for drugs used against her infections.
    antibiotics: [
      { code: 'CLR', name: 'clarithromycin', zone: 30 },
      { code: 'AMX', name: 'amoxicillin', zone: 28 },
      { code: 'MTZ', name: 'metronidazole', zone: 18 },
      { code: 'TE', name: 'tetracycline', zone: 24 },
      { code: 'LVX', name: 'levofloxacin', zone: 22 },
    ],
  },
  cora: {
    facts: [
      "Cora's genus, Corynebacterium, comes from the Greek word for club.",
      "Cora's cells are often club-shaped, wider at one end than the other.",
      "Cora's dividing cells snap into V and L shapes while staying attached at one end.",
      "Cora's cells can line up like fence posts, an arrangement called palisades.",
      "Toxin-making strains of Cora cause diphtheria, which can form a thick throat coating.",
      quiz("Cora can make diphtheria toxin only if she carries a toxin gene supplied by a phage."),
      quiz("The D in the DTaP vaccine helps protect kids from Cora's toxin."),
      quiz("In 1925, sled dog teams carried antitoxin 674 miles to Nome to fight Cora's disease."),
      "Cora's colonies turn gray to black on tellurite agar, which helps labs spot her.",
      "Cora stores phosphate in granules that show a different color with special stains.",
      "Cora is Gram-positive, so she stains purple in a Gram stain.",
      "Cora has no flagella and cannot swim.",
      quiz("Emil von Behring won the first Nobel Prize in Medicine for serum therapy against Cora."),
      "Cora was first grown in pure culture by Friedrich Loeffler in 1884."
    ],
    scientific: 'Corynebacterium diphtheriae',
    micrometers: 4, // her picture's real length: a V of two cells
    cellMicrometers: 3, // one of her cells
    doubling: 60,
    swims: 'still',
    color: '#5c1a33', // for her name above the dish
    tile: 'rgba(176, 102, 128, 0.25)',
    kind: 'coccus',
    gram: 'positive',
    layout: 'chain',
    maxCells: 2, // pairs
    // Her cells are clubs, like in her picture: fat at the outer end and
    // narrow where the pair meets.
    shape: 'club',
    colors: { fill: '#c08497', stroke: '#5c1a33', highlight: '#f6e6ec', dark: '#3a0d1f' },
    // Labs test her by MIC rather than disks, so these zones are estimates,
    // for drugs used against diphtheria.
    antibiotics: [
      { code: 'E', name: 'erythromycin', zone: 30 },
      { code: 'P', name: 'penicillin', zone: 28 },
      { code: 'RA', name: 'rifampin', zone: 26 },
      { code: 'CC', name: 'clindamycin', zone: 22 },
      { code: 'VA', name: 'vancomycin', zone: 18 },
    ],
  },
  myra: {
    facts: [
      "Myra's genus, Mycoplasma, comes from Greek words meaning \"fungus\" and \"form.\"",
      quiz("Myra has no cell wall: a flexible membrane forms her outer boundary."),
      "Myra has no cell wall, but an internal protein framework helps support her shape.",
      quiz("Penicillin blocks cell-wall building, so it can't stop Myra, who has no wall."),
      "Myra is among the smallest bacteria that can grow without living host cells.",
      quiz("Myra uses the tip at one end to grab onto cells lining the airways."),
      "Myra glides slowly along surfaces, tip first.",
      quiz("Myra can cause walking pneumonia, a lung infection that is often mild."),
      "Myra's colonies are so tiny that labs often examine them with a microscope.",
      "Many of Myra's cousins grow colonies that look like tiny fried eggs.",
      "Myra grows slowly and may take a week or more to form visible colonies.",
      "Myra needs cholesterol from her surroundings to build her membrane.",
      "Myra has a tiny genome and relies on her surroundings for many nutrients.",
      "Myra doesn't show up well in a Gram stain because she lacks a cell wall.",
      "Myra has no flagella; she moves across surfaces by gliding.",
      "Monroe Eaton found Myra in 1944, and she was long called the Eaton agent.",
    ],
    scientific: 'Mycoplasma pneumoniae',
    micrometers: 1.5, // her picture's real length: one cell
    doubling: 720,
    swims: 'crawls',
    color: '#2b3b4e', // for her name above the dish
    tile: 'rgba(120, 144, 168, 0.3)',
    kind: 'rod',
    // With no cell wall, she barely takes a Gram stain: a faint pink.
    gram: 'negative',
    faintStain: true,
    // Small on purpose: she's one of the tiniest pals.
    size: 8,
    // Her soft oval body, then her neck out to her tip.
    body: [
      [-0.231, 0.000, 0.194],
      [-0.113, -0.006, 0.200],
      [0.037, 0.006, 0.169],
      [0.188, 0.000, 0.062],
      [0.287, 0.000, 0.044],
      [0.362, 0.000, 0.041],
    ],
    // Labs test her by MIC rather than disks, so these zones are estimates,
    // for drugs used against walking pneumonia.
    antibiotics: [
      { code: 'AZM', name: 'azithromycin', zone: 30 },
      { code: 'DO', name: 'doxycycline', zone: 24 },
      { code: 'E', name: 'erythromycin', zone: 18 },
      { code: 'LVX', name: 'levofloxacin', zone: 20 },
      { code: 'CLR', name: 'clarithromycin', zone: 27 },
    ],
  },
  cleo: {
    facts: [
      "Cleo's genus, Clostridium, comes from a Greek word meaning little spindle.",
      quiz("Cleo's species name, perfringens, is Latin for breaking through."),
      "Cleo can divide about every ten minutes under ideal conditions.",
      "Cleo is an anaerobe, so she grows best where there is no oxygen.",
      "Cleo is a big, blunt rod with nearly squared ends, shaped a bit like a boxcar.",
      "Cleo has no flagella, so she cannot swim.",
      "Cleo can make tough spores, though they are rarely seen in routine cultures.",
      "Cleo's spores can survive cooking, then wake up while food cools slowly.",
      "Cleo can cause food poisoning when meat and gravy are kept warm for too long.",
      quiz("Cleo can cause gas gangrene, a serious infection that destroys muscle tissue."),
      "Cleo makes gas as she grows, which can collect in infected tissue.",
      quiz("On blood agar, Cleo's colonies often have two zones of red blood cell breakdown."),
      "Cleo's species can make over 20 toxins, but different strains make different sets.",
      "Cleo lives in soil and in the guts of people and animals.",
      quiz("Cleo's gas can tear milk curds apart in a lab test called stormy fermentation."),
      "In 1892, William Welch and George Nuttall found Cleo, the gas bacillus.",
    ],
    scientific: 'Clostridium perfringens',
    micrometers: 5, // her picture's real length: one cell
    doubling: 10,
    swims: 'still',
    color: '#5a3f0f', // for her name above the dish
    tile: 'rgba(201, 154, 46, 0.24)',
    kind: 'rod',
    gram: 'positive',
    // A big rod: drawn between Diffany and Terra, like their real sizes.
    size: 9.5,
    // Her boxcar body, end to end.
    body: [
      [-0.2375, 0, 0.1875],
      [-0.08, 0, 0.1875],
      [0.08, 0, 0.1875],
      [0.2375, 0, 0.1875],
    ],
    // Labs rarely disk-test anaerobes like her, so these zones are estimates,
    // for drugs used against gas gangrene and her other infections.
    antibiotics: [
      { code: 'P', name: 'penicillin', zone: 28 },
      { code: 'CC', name: 'clindamycin', zone: 20 },
      { code: 'MTZ', name: 'metronidazole', zone: 26 },
      { code: 'MEM', name: 'meropenem', zone: 34 },
      { code: 'TZP', name: 'piperacillin-tazobactam', zone: 30 },
    ],
  },
  vera: {
    facts: [
      quiz("Vera's genus, Enterococcus, comes from Greek words meaning gut and grain."),
      quiz("Vera's species name, faecium, means \"of poop\" in Latin."),
      quiz("Vera's name in the game comes from VRE, short for vancomycin resistant enterococci."),
      "Vera resists vancomycin, an antibiotic used to treat some serious infections.",
      "Vera can pass her resistance genes to other bacteria.",
      "Vera lives in the guts of people and animals.",
      "Vera can survive for weeks on hospital bed rails and door handles.",
      "Vera can grow in broth with 6.5% salt, which stops many other bacteria.",
      "Vera can grow at temperatures from about 10°C to 45°C.",
      "Vera's oval cells line up in pairs and short chains.",
      "Vera turns bile esculin agar black, helping labs recognize enterococci.",
      "Vera has no flagella, so she cannot swim.",
      "Vera can cause urinary tract, blood, and wound infections in hospital patients.",
      "Cleaning hands well helps stop Vera from spreading in hospitals.",
      quiz("Vera's species was called Streptococcus faecium until its transfer in 1984."),
    ],
    scientific: 'Enterococcus faecium',
    micrometers: 2, // her picture's real length: a pair
    cellMicrometers: 1, // one of her cells
    doubling: 60,
    swims: 'still',
    color: '#7a1f55', // for her name above the dish
    tile: 'rgba(200, 80, 140, 0.2)',
    kind: 'coccus',
    gram: 'positive',
    layout: 'chain',
    maxCells: 4, // pairs and short chains
    // Her cells are ovals, like in her picture: a little longer than they
    // are wide, lying end to end along the chain.
    shape: 'oval',
    colors: { fill: '#cf5f98', stroke: '#7a1f55', highlight: '#fde8f2', dark: '#3d0f2c' },
    // She's resistant to vancomycin (her name), so it isn't one of her disks,
    // and no gentamicin either: enterococci shrug off low levels of it, and
    // labs test it only as a partner for another drug, not on its own.
    // Labs test her by MIC for most of these, so the zones are estimates.
    antibiotics: [
      { code: 'LZD', name: 'linezolid', zone: 27 },
      { code: 'DO', name: 'doxycycline', zone: 21 },
      { code: 'C', name: 'chloramphenicol', zone: 23 },
      { code: 'NIT', name: 'nitrofurantoin', zone: 20 },
      { code: 'TE', name: 'tetracycline', zone: 17 },
    ],
  },

  // Cutibacterium acnes
  cutie: {
    facts: [
      "Cutie is a Gram-positive rod, club-shaped and wider at one end.",
      "Cutie lives deep in the pores of nearly everyone's skin.",
      "Cutie needs little or no oxygen, so labs grow her in a jar without it.",
      quiz("Cutie was called Propionibacterium until she was renamed in 2016."),
      quiz("Cutie's genus name comes from cutis, the Latin word for skin."),
      "Cutie makes propionic acid, which is where her old genus name came from.",
      "Cutie glows coral red under a Wood's lamp, from the porphyrins she makes.",
      "Cutie can take up to two weeks to appear on a plate, so labs wait.",
      "Cutie is one of the most common bacteria on healthy human skin.",
      "Cutie sometimes infects a replacement shoulder joint, long after surgery.",
      quiz("Cutie feeds on sebum, the oil that skin makes to keep itself soft."),
      "Cutie's part in acne is still argued over, and differs between her strains.",
    ],
    scientific: 'Cutibacterium acnes',
    micrometers: 1.5, // her length: she is about half a micrometer wide
    doubling: 300, // slow, which is why her plates are held so long
    swims: 'still',
    color: '#9a3b22', // for her name above the dish
    tile: 'rgba(246, 227, 210, 0.34)', // warm cream, so her pale body still reads
    kind: 'rod',
    gram: 'positive',
    size: 8,
    // Traced from the drawing, not guessed: seven circles down the spine of
    // her club, each at that point's radius, so she collides as the shape
    // she is drawn, swollen at one end and narrow at the other.
    body: [[-0.2566,0.1645,0.0987],[-0.1798,0.1111,0.1075],[-0.1031,0.0607,0.1162],[-0.0263,0.0132,0.125],
      [0.0504,-0.0314,0.1338],[0.1272,-0.0731,0.1425],[0.2039,-0.1118,0.1513]],
    // Labs test anaerobes by MIC rather than disks, so these zones are
    // estimates, for the drugs used against her. Penicillin leads because
    // she has stayed strikingly susceptible to it; clindamycin trails
    // because resistance to it has been climbing.
    antibiotics: [
      { code: 'P', name: 'penicillin', zone: 30 },
      { code: 'CRO', name: 'ceftriaxone', zone: 27 },
      { code: 'VA', name: 'vancomycin', zone: 23 },
      { code: 'DO', name: 'doxycycline', zone: 19 },
      { code: 'CC', name: 'clindamycin', zone: 16 },
    ],
  },
};

// Mixed culture: no disks; race 1–3 AI rivals (chosen or one random) to TARGET cells.
// Multiple rivals use CROWDED_TARGET.
export const MIXED = {
  TARGET: 64,
  CROWDED_TARGET: 32,
  MAX_RIVALS: 3,
  CHOICES: 12, // pals offered on the rival screen; with more, a random 12
  NUTRIENTS_PER_PAL: 7,
  // How fast a rival swims, by how she really gets around (`swims` above), as
  // a fraction of the dish radius per second. You swim at GAME.SPEED (0.8),
  // so every rival is beatable, but a pal with flagella all over is a real
  // race and one with none is a gentle one.
  RIVAL_SPEEDS: {
    flagella: 0.64,
    twisting: 0.5,
    crawls: 0.42,
    still: 0.36,
  },
  // What her card says on the rival screen, so picking is a real choice: how
  // fast she'll be, then why. The words rank in the same order as the speeds
  // above, so a glance tells you who's the harder race.
  RIVAL_NOTES: {
    flagella: 'Fast: has flagella',
    twisting: 'Medium: swims by twisting',
    crawls: 'Slow: crawls, no flagella',
    still: 'Slowest: no flagella',
  },
  RIVAL_REACT_MS: 500, // how often the rival looks around for a new nutrient
  RIVAL_WANDER: 0.5, // how much the rival weaves off course, in radians
  RIVAL_START_MS: 1000, // the rival waits this long before it starts, so you get a head start
};

// Petri Picnic (game/tumble.js): your pal swims straight on her own,
// and all you can do is make her tumble to face a random new way
export const TUMBLE = {
  TARGET: 256,
  NUTRIENTS: 30,
  SPEED: 0.60, // how fast she swims, as a fraction of the dish radius per second
  TUMBLE_MS: 300, // how long a tumble takes, spinning on the spot
};

// Phage Attack: phages infect offspring, which lyse and release more phages.
// Landing on the pal is game over. Generic phages infect every pal;
// real bursts release ~100 phages, not 2.
export const PHAGE = {
  // Each level: nutrients to eat to finish it, and phages on the rim at the
  // start. Each takes 5 more nutrients and starts with 2 more phages.
  LEVELS: [
    { target: 20, phages: 2 },
    { target: 25, phages: 4 },
    { target: 30, phages: 6 },
    { target: 35, phages: 8 },
    { target: 40, phages: 10 },
    { target: 45, phages: 12 },
    { target: 50, phages: 14 },
  ],
  NUTRIENTS: 23,
  NOTICE: 0.25, // phages go after your offspring, unless your pal swims this close (fraction of the dish radius)
  SPEED: 0.15, // fraction of the dish radius per second (you swim at GAME.SPEED)
  WANDER: 0.9, // how much they weave off course, in radians
  START_MS: 1500, // the phages wait this long before they start, so you get a head start
  LATENT_MS: 2700, // how long an infected cell lives before it bursts
  BURST: 2, // new phages let out when an infected cell bursts
  GRACE_MS: 700, // new phages drift out of the burst this long before they hunt
};

// How many cells win a race against `rivals` rival pals.
export function raceTarget(rivals) {
  return rivals > 1 ? MIXED.CROWDED_TARGET : MIXED.TARGET;
}

// Each level adds an antibiotic disk and doubles the colony you need to grow.
export const LEVELS = [
  { disks: 1, target: 4 },
  { disks: 2, target: 8 },
  { disks: 3, target: 16 },
  { disks: 4, target: 32 },
  { disks: 5, target: 64 },
  { disks: 6, target: 128 },
  { disks: 7, target: 256 },
];

export const GAME = {
  GROUP_CAP: 8, // chains and clusters stop growing at this many cells (unless a pal's maxCells is smaller)
  // A new coccus joins a chain or cluster if the player is within this
  // distance of where it would attach (a fraction of the dish radius).
  SNAP_REACH: 0.3,
  NUTRIENTS_PER_DIVISION: 1, // nutrients the player eats before dividing
  SPEED: 0.8, // player speed, as a fraction of the dish radius per second
  // Steering with a mouse, how close to the pointer counts as there (so she
  // settles instead of jittering on the spot), as a fraction of the dish radius.
  ARRIVE: 0.01,
  // Dragging her with a finger, she moves as far as the finger does, up to
  // DRAG_SPEED (a fraction of the dish radius per second) so she keeps up
  // with ordinary dragging. Even that fast she moves less per frame than an
  // antibiotic disk is wide, so a swipe can't skip over a zone.
  DRAG_SPEED: 2,
  // How hard a new group pushes away when it splits off. It slides about
  // BURST_SPEED / SETTLE_RATE of the dish radius (half that for cocci) before
  // it stops: far enough to see, short enough not to slide into a zone easily.
  BURST_SPEED: 0.1,
  SETTLE_RATE: 4, // how quickly a new group slows to a stop (higher = sooner)
  SETTLE_MS: 1500, // after this long, offspring stay put for good
  // How close two new cells can settle before they nudge each other apart:
  // their centers stay at least SPACING times their combined reach apart.
  // Lower lets them pile up more, the way cells on a plate grow on top of
  // each other, which leaves room for big colonies on crowded levels.
  SPACING: 0.5,
  DIVIDE_MS: 600,
  // The antibiotic disks: their radius, how far from the center they can go,
  // and how far apart they must be, center to center (all as fractions of the
  // dish radius). They never sit on the starting spot.
  DISK_RADIUS: 0.085,
  DISK_MIN_DISTANCE: 0.4,
  DISK_MAX_DISTANCE: 0.65,
  DISK_MIN_GAP: 0.4,
  // The zone of inhibition: the clear ring around each disk where the drug
  // has soaked into the agar. Offspring grow right up to its edge but never
  // into it, and the player touching it is game over. Its width comes from
  // the drug's zone in mm: ZONE_MM_SMALL mm or less is ZONE_MIN_WIDTH wide,
  // ZONE_MM_BIG mm or more is ZONE_MAX_WIDTH, and in between scales evenly
  // (widths are fractions of the dish radius).
  ZONE_MM_SMALL: 13,
  ZONE_MM_BIG: 40,
  ZONE_MIN_WIDTH: 0.02,
  ZONE_MAX_WIDTH: 0.075,
  // Zones spread: on a real plate the drug soaks outward from the disk, so
  // the zone starts small and widens. Each zone starts at ZONE_START of its
  // full width and reaches full width after ZONE_SPREAD_SECONDS. (A real
  // zone takes hours to form while the plate incubates; sped up for the game.)
  ZONE_START: 0.1,
  ZONE_SPREAD_SECONDS: 20,
  // Room to swim between two neighboring zones, at least.
  SWIM_ROOM: 0.13,
};
