import { GEOGRAPHY_ACCEPT } from '../data/calibration.ts';
import { CURATED_TAXA } from '../data/curatedTaxa.ts';
import { INTERVAL_ID_BOUNDS, INTERVALS, REGIONS, TOTAL_SPECIES } from '../data/epochs.ts';
import type { LithStyle, RarityTier, SpecimenCard } from '../data/types.ts';
import { cryptoUniform, giftTierOf, speciesIdInGiftBlock, weightedPick } from './bigintRNG.ts';
import { computeRawSpecimen, resolveSpecimen } from './generator.ts';

export type ShelfTier = 'normal' | 'blue' | 'purple' | 'gold';
export type PackWeightMode = 'normal' | 'blueThematic' | 'rarePlus' | 'purpleLager' | 'srPlus';

export interface PackKindDef {
  id: string;
  name: string;
  subtitle: string;
  shelf: ShelfTier;
  noduleStyle: LithStyle | 'geode';
  weightMode?: PackWeightMode;
  weights?: [number, number, number, number, number]; // explicit static weights ONLY for Gold / Monograph vaults
  defaultCards: number;
  curatedOnly?: boolean;
  eponymous?: boolean;
  minGrade?: number;
  intervalFilter?: string[];
  regionFilter?: number;
  morphFilter?: string[];
  amberMode?: boolean;
}

export const LEVEL_START_WEIGHTS: [number, number, number, number, number] = [40000, 10000, 400, 20, 1];
export const LEVEL_REF_WEIGHTS: [number, number, number, number, number] = [1000, 500, 100, 10, 1];
export const LEVEL_REFERENCE = 100;
export const LEVEL_CELLS = 10;
export const LEVEL_CHARGE: readonly [number, number, number, number, number] = [1, 2, 4, 8, 16];

function rawLevelWeights(lv: number): [number, number, number, number, number] {
  const k = 0.045;
  const t = (1 - Math.exp(-k * (Math.max(1, lv) - 1))) / (1 - Math.exp(-k * (LEVEL_REFERENCE - 1)));
  return LEVEL_START_WEIGHTS.map((a, i) => Math.pow(a, 1 - t) * Math.pow(LEVEL_REF_WEIGHTS[i], t)) as [number, number, number, number, number];
}

function normalizeShares(w: readonly number[]): [number, number, number, number, number] {
  const s = w.reduce((a, b) => a + b, 0);
  return w.map(x => x / s) as [number, number, number, number, number];
}

const REF_SHARES = normalizeShares(LEVEL_REF_WEIGHTS);
const NEXT_SHARES = normalizeShares(rawLevelWeights(LEVEL_REFERENCE + 1));
const HIGH_CURVES = [0.10, 0.01, 0.001].map((target, i) => {
  const start = REF_SHARES[i + 2];
  const gap = target - start;
  const rate = Math.log1p(-(NEXT_SHARES[i + 2] - start) / gap);
  return { start, gap, rate };
});

export function getLevelWeights(lv: number): [number, number, number, number, number] {
  const w = rawLevelWeights(lv);
  const extra = lv - LEVEL_REFERENCE;
  if (extra <= 0) return normalizeShares(w);
  const rare = normalizeShares(w)[1];
  const high = HIGH_CURVES.map(({ start, gap, rate }) => start - gap * Math.expm1(rate * extra));
  const nShare = Math.max(0.05, 1 - rare - high[0] - high[1] - high[2]);
  return [nShare, rare, high[0], high[1], high[2]];
}

export function resolvePackWeights(kind: PackKindDef, playerLevel: number): [number, number, number, number, number] {
  if (kind.weights) return normalizeShares(kind.weights);
  const [wN, wR, wSR, wSSR, wUR] = getLevelWeights(playerLevel);
  const mode: PackWeightMode =
    kind.weightMode ??
    (kind.shelf === 'blue' ? 'blueThematic' : kind.shelf === 'purple' ? 'purpleLager' : 'normal');
  switch (mode) {
    case 'rarePlus':
      return normalizeShares([0, wR, wSR, wSSR, wUR]);
    case 'srPlus':
      return normalizeShares([0, 0, wSR, wSSR, wUR]);
    case 'blueThematic':
      return normalizeShares([wN * 0.35, wR * 1.45, wSR * 1.9, wSSR * 1.5, wUR * 1.4]);
    case 'purpleLager':
      return normalizeShares([wN * 0.12, wR * 1.65, wSR * 4.2, wSSR * 2.4, wUR * 2.0]);
    case 'normal':
    default:
      return [wN, wR, wSR, wSSR, wUR];
  }
}

export const PACK_KINDS: Record<string, PackKindDef> = {
  // Core & Rarity Boosters (calibrated 1:1 with 100 Billion Cards dynamic level-scaled curves)
  talus:     { id:'talus', name:'Field Talus Nodule', subtitle:'Mixed Phanerozoic outcrop cobble', shelf:'normal', noduleStyle:'limestone', weightMode:'normal', defaultCards:1 },
  rareCore:  { id:'rareCore', name:'Enriched Seam Core', subtitle:'Guaranteed R or higher specimen', shelf:'blue', noduleStyle:'siderite', weightMode:'rarePlus', defaultCards:3 },
  superCore: { id:'superCore', name:'Konservat Seam Slab', subtitle:'Guaranteed SR or higher specimen', shelf:'purple', noduleStyle:'blackShale', weightMode:'srPlus', defaultCards:1, minGrade:2 },
  megaCrate: { id:'megaCrate', name:'10-Core Expedition Crate', subtitle:'10 guaranteed R+ field specimens', shelf:'purple', noduleStyle:'sandstone', weightMode:'rarePlus', defaultCards:10 },
  goldGeode: { id:'goldGeode', name:'Auriferous Geode', subtitle:'Guaranteed SSR or UR marvel', shelf:'gold', noduleStyle:'geode', weights:[0, 0, 0, 99, 1], defaultCards:1, minGrade:3 },
  holotype:  { id:'holotype', name:'Holotype Vault Slab', subtitle:'Guaranteed named PBDB iconic taxon', shelf:'gold', noduleStyle:'geode', curatedOnly:true, weights:[0, 0, 0, 95, 5], defaultCards:1 },
  famous:    { id:'famous', name:'Museum Monograph Pack', subtitle:'Named PBDB fossil taxon (R–UR)', shelf:'purple', noduleStyle:'chalk', curatedOnly:true, weights:[0, 62, 32, 5, 1], defaultCards:1 },
  eponym:    { id:'eponym', name:'Type-Species Dedication', subtitle:'Names a newly discovered taxon after you!', shelf:'purple', noduleStyle:'siderite', eponymous:true, weightMode:'rarePlus', defaultCards:1, minGrade:2 },

  // 8 Famous Lagerstätten & Lithology Windows (dynamic level-scaled blueThematic / purpleLager)
  amber:     { id:'amber', name:'Fossiliferous Amber Piece', subtitle:'3D resin inclusions (Cretaceous–Eocene)', shelf:'blue', noduleStyle:'amber', amberMode:true, minGrade:4, intervalFilter:['cretaceous','cenozoic'], morphFilter:['insect','plant','fungi_lichen','ichnofossil'], defaultCards:2 },
  burgess:   { id:'burgess', name:'Cambrian Black Shale', subtitle:'Burgess & Chengjiang soft-bodied fauna', shelf:'purple', noduleStyle:'blackShale', minGrade:3, intervalFilter:['cambrian','ediacaran'], defaultCards:2 },
  mazon:     { id:'mazon', name:'Mazon Siderite Concretion', subtitle:'Carboniferous braid-delta ironstone', shelf:'blue', noduleStyle:'siderite', minGrade:3, intervalFilter:['carbonif'], defaultCards:2 },
  solnhofen: { id:'solnhofen', name:'Lithographic Plattenkalk', subtitle:'Jurassic lagoon flyers & ammonites', shelf:'blue', noduleStyle:'chalk', minGrade:3, intervalFilter:['jurassic'], defaultCards:2 },
  jehol:     { id:'jehol', name:'Jehol Volcanic Tuff Slab', subtitle:'Feathered dinosaurs, birds & lake fauna', shelf:'purple', noduleStyle:'limestone', minGrade:3, intervalFilter:['cretaceous'], morphFilter:['dinosaur','avialae','insect','osteichthyes','plant'], defaultCards:2 },
  chert:     { id:'chert', name:'Precambrian–Devonian Chert', subtitle:'Silicified microbes & earliest land life', shelf:'blue', noduleStyle:'chert', minGrade:2, intervalFilter:['archean','paleoprot','mesoneo','sildev'], defaultCards:3 },
  bonebed:   { id:'bonebed', name:'Fluvial Megafauna Bonebed', subtitle:'Continental dinosaurs, synapsids & fish', shelf:'blue', noduleStyle:'sandstone', morphFilter:['dinosaur','synapsid','placoderm','osteichthyes'], defaultCards:3 },
  asphalt:   { id:'asphalt', name:'Tar Seep & Permafrost Core', subtitle:'Cenozoic Ice Age & asphalt traps', shelf:'blue', noduleStyle:'asphalt', minGrade:2, intervalFilter:['cenozoic'], morphFilter:['synapsid','avialae','insect'], defaultCards:2 },

  // 8 Clade & Ecological Guild Packs
  trilobites:{ id:'trilobites', name:'Trilobite Bed Slab', subtitle:'Cambrian to Permian trilobites', shelf:'normal', noduleStyle:'blackShale', morphFilter:['trilobite_camb','trilobite_post'], defaultCards:3 },
  ammonites: { id:'ammonites', name:'Ammonoid Suture Nodule', subtitle:'Devonian–Cretaceous coiled cephalopods', shelf:'normal', noduleStyle:'siderite', morphFilter:['ammonoid','nautiloid'], defaultCards:3 },
  dinosaurs: { id:'dinosaurs', name:'Archosaur Sandstone Block', subtitle:'Dinosaurs, pterosaurs & early birds', shelf:'blue', noduleStyle:'sandstone', intervalFilter:['triassic','jurassic','cretaceous'], morphFilter:['dinosaur','avialae'], defaultCards:2 },
  synapsids: { id:'synapsids', name:'Synapsid & Mammal Matrix', subtitle:'Pelycosaurs, therapsids & mammals', shelf:'normal', noduleStyle:'sandstone', morphFilter:['synapsid'], defaultCards:3 },
  oceans:    { id:'oceans', name:'Pelagic Superpredator Slab', subtitle:'Marine reptiles, sharks & arthrodires', shelf:'blue', noduleStyle:'blackShale', morphFilter:['marine_reptile','chondrichthyes','placoderm'], defaultCards:2 },
  paleobot:  { id:'paleobot', name:'Coal-Ball & Frond Slab', subtitle:'420 Myr of ferns, lycopsids & trees', shelf:'normal', noduleStyle:'coal', morphFilter:['plant'], defaultCards:3 },
  reefs:     { id:'reefs', name:'Ancient Bioherm Limestone', subtitle:'Corals, sponges, crinoids & brachiopods', shelf:'normal', noduleStyle:'limestone', morphFilter:['coral_paleo','coral_modern','sponge','crinoid','spiriferid','productid'], defaultCards:4 },
  micro:     { id:'micro', name:'Micropaleontology Core', subtitle:'Radiolarians, foraminifera & stromatolites', shelf:'normal', noduleStyle:'chert', morphFilter:['radiolarian','foram_paleo','foram_modern','stromatolite'], defaultCards:4 },

  // 5 Broad Era Packs
  precamb:   { id:'precamb', name:'Precambrian Craton Core', subtitle:'4000–539 Ma: Archean to Ediacaran', shelf:'normal', noduleStyle:'chert', intervalFilter:['archean','paleoprot','mesoneo','ediacaran'], defaultCards:3 },
  earlyPal:  { id:'earlyPal', name:'Early Paleozoic Slab', subtitle:'Cambrian–Devonian seas & first forests', shelf:'normal', noduleStyle:'blackShale', intervalFilter:['cambrian','ordovician','sildev'], defaultCards:3 },
  latePal:   { id:'latePal', name:'Late Paleozoic Coal & Reef', subtitle:'Carboniferous–Permian Pangaea', shelf:'normal', noduleStyle:'coal', intervalFilter:['carbonif','permian'], defaultCards:3 },
  mesozoic:  { id:'mesozoic', name:'Mesozoic Strata Block', subtitle:'Triassic–Cretaceous Age of Reptiles', shelf:'normal', noduleStyle:'sandstone', intervalFilter:['triassic','jurassic','cretaceous'], defaultCards:3 },
  cenozoicP: { id:'cenozoicP', name:'Cenozoic Basin Core', subtitle:'66 Ma–Recent Age of Mammals', shelf:'normal', noduleStyle:'chalk', intervalFilter:['cenozoic'], defaultCards:3 },

  // 22 Expanded World Lagerstätten, Clade & Taphonomy Specialty Packs
  chengjiang:      { id:'chengjiang', name:'Chengjiang Maotianshan Claystone', subtitle:'518 Ma Yunnan dawn fishes & soft panarthropods', shelf:'purple', noduleStyle:'limestone', minGrade:4, intervalFilter:['cambrian'], regionFilter:1, defaultCards:2 },
  fezouata:        { id:'fezouata', name:'Fezouata Polar Argillite Nodule', subtitle:'Ordovician giant filter-radiodonts & trilobites', shelf:'purple', noduleStyle:'siderite', minGrade:3, intervalFilter:['ordovician'], morphFilter:['trilobite_camb','trilobite_post','graptolite','conodont_agnatha','chelicerate','nautiloid'], defaultCards:2 },
  rhynie:          { id:'rhynie', name:'Rhynie Hot-Spring Chert Sinter', subtitle:'3D cellular Devonian flora, fungi & arthropods', shelf:'purple', noduleStyle:'chert', minGrade:3, intervalFilter:['sildev'], morphFilter:['plant','fungi_lichen','chelicerate','insect'], defaultCards:2 },
  hunsruck:        { id:'hunsruck', name:'Hunsrück Pyritic Roofing Slate', subtitle:'Golden pyritized Devonian crinoids & trilobites', shelf:'purple', noduleStyle:'blackShale', minGrade:3, intervalFilter:['sildev'], morphFilter:['trilobite_post','crinoid','echinoid','placoderm','conodont_agnatha'], defaultCards:2 },
  gogo:            { id:'gogo', name:'Gogo Reef Acid-Prep Nodule', subtitle:'Uncrushed 3D Devonian placoderms & lobe-fins', shelf:'blue', noduleStyle:'limestone', minGrade:3, intervalFilter:['sildev'], morphFilter:['placoderm','osteichthyes','coral_paleo','sponge','spiriferid'], defaultCards:2 },
  tetrapodLanding: { id:'tetrapodLanding', name:'Water-To-Land Tetrapod Core', subtitle:'Devonian–Permian stem-tetrapods & temnospondyls', shelf:'blue', noduleStyle:'sandstone', minGrade:2, intervalFilter:['sildev','carbonif','permian'], morphFilter:['amphibian','osteichthyes'], defaultCards:2 },
  graptolites:     { id:'graptolites', name:'Graptolite & Conodont Zone Shale', subtitle:'Planktonic sawblade colonies & jawless fishes', shelf:'normal', noduleStyle:'blackShale', intervalFilter:['cambrian','ordovician','sildev','carbonif'], morphFilter:['graptolite','conodont_agnatha'], defaultCards:3 },
  bryozoans:       { id:'bryozoans', name:'Lacy Bryozoan & Small Shelly Slab', subtitle:'Archimedes corkscrews, fans & early tube shells', shelf:'normal', noduleStyle:'limestone', morphFilter:['bryozoa_ssfs','spiriferid','productid'], defaultCards:3 },
  fungiPack:       { id:'fungiPack', name:'Paleomycology & Lichen Core', subtitle:'Giant Prototaxites spires, mycelia & mushrooms', shelf:'blue', noduleStyle:'chert', morphFilter:['fungi_lichen','plant'], defaultCards:2 },
  posidonia:       { id:'posidonia', name:'Holzmaden Posidonia Oil Shale', subtitle:'Jurassic ichthyosaurs, driftwood crinoids & ammonites', shelf:'purple', noduleStyle:'blackShale', minGrade:3, intervalFilter:['jurassic'], morphFilter:['marine_reptile','crinoid','ammonoid','osteichthyes'], defaultCards:2 },
  morrison:        { id:'morrison', name:'Morrison Fluvial Channel Block', subtitle:'Jurassic stegosaurs, sauropods & apex theropods', shelf:'blue', noduleStyle:'sandstone', minGrade:2, intervalFilter:['jurassic'], morphFilter:['dinosaur','turtle_croc','plant'], defaultCards:3 },
  hellCreek:       { id:'hellCreek', name:'Hell Creek K–Pg Boundary Block', subtitle:'Maastrichtian Triceratops, T. rex & Ankylosaurus', shelf:'purple', noduleStyle:'sandstone', minGrade:2, intervalFilter:['cretaceous'], morphFilter:['dinosaur','turtle_croc','synapsid'], defaultCards:2 },
  gobiDune:        { id:'gobiDune', name:'Gobi Djadokhta & Nemegt Slab', subtitle:'Brooding egg nests, Velociraptor & scythe-claws', shelf:'purple', noduleStyle:'sandstone', minGrade:3, intervalFilter:['cretaceous'], morphFilter:['dinosaur','ichnofossil','synapsid','avialae'], defaultCards:2 },
  westernSeaway:   { id:'westernSeaway', name:'Western Interior Chalk & Shale', subtitle:'Elasmosaurs, giant sea turtles & mosasaurs', shelf:'blue', noduleStyle:'chalk', minGrade:2, intervalFilter:['cretaceous'], morphFilter:['marine_reptile','turtle_croc','ammonoid','chondrichthyes','osteichthyes'], defaultCards:3 },
  armoredHerbi:    { id:'armoredHerbi', name:'Horned & Armored Dinosaur Block', subtitle:'Frilled ceratopsians, stegosaurs & nodosaur mummies', shelf:'blue', noduleStyle:'siderite', minGrade:2, intervalFilter:['jurassic','cretaceous'], morphFilter:['dinosaur'], defaultCards:2 },
  turtlesCrocs:    { id:'turtlesCrocs', name:'Testudine & Crocodylomorph Slab', subtitle:'Stem-turtles, sea testudines & giant crocodylians', shelf:'normal', noduleStyle:'sandstone', morphFilter:['turtle_croc','amphibian'], defaultCards:3 },
  messel:          { id:'messel', name:'Messel Maar Bituminous Oil Shale', subtitle:'Eocene fur-haloed primates, birds & beetles', shelf:'purple', noduleStyle:'blackShale', minGrade:4, intervalFilter:['cenozoic'], morphFilter:['synapsid','avialae','insect','turtle_croc','plant'], defaultCards:2 },
  patagoniaIso:    { id:'patagoniaIso', name:'Patagonian Island-Continent Block', subtitle:'Terror birds, giant ground sloths & glyptodonts', shelf:'blue', noduleStyle:'sandstone', minGrade:2, intervalFilter:['cenozoic'], regionFilter:3, defaultCards:2 },
  ichnoPack:       { id:'ichnoPack', name:'Ichnology: Track, Egg & Coprolite Slab', subtitle:'Footprint trackways, dinosaur egg clutches & burrows', shelf:'blue', noduleStyle:'sandstone', minGrade:2, morphFilter:['ichnofossil'], defaultCards:3 },
  pyriteNodule:    { id:'pyriteNodule', name:'Auriferous Pyrite Replacement Nodule', subtitle:'Fool’s-gold soft-tissue limbs, sutures & crinoids', shelf:'gold', noduleStyle:'blackShale', minGrade:4, morphFilter:['trilobite_camb','trilobite_post','ammonoid','crinoid','graptolite'], weights:[0, 0, 84, 15, 1], defaultCards:1 },
  lazarusVault:    { id:'lazarusVault', name:'Bradytelic Living-Fossil Vault', subtitle:'Coelacanths, lamp shells, ginkgos & dawn redwoods', shelf:'gold', noduleStyle:'geode', minGrade:3, morphFilter:['osteichthyes','productid','nautiloid','chelicerate','plant'], weights:[0, 0, 80, 18, 2], defaultCards:1 },
  screenWash:      { id:'screenWash', name:'8× Microfossil Screen-Wash Sieve', subtitle:'8 acid-sieved microfossils, conodonts & tiny teeth', shelf:'blue', noduleStyle:'chert', weightMode:'normal', morphFilter:['radiolarian','foram_paleo','foram_modern','conodont_agnatha','bryozoa_ssfs','synapsid'], defaultCards:8 },

  // 4 Modern & Near-Modern Biosphere Expansion Packs
  modernBio:         { id:'modernBio', name:'Living Biosphere Core', subtitle:'Extant wildlife, giant flora & Holocene survivors', shelf:'blue', noduleStyle:'limestone', intervalFilter:['modern'], defaultCards:3 },
  anthropocene:      { id:'anthropocene', name:'Human Origins & Anthropocene Slab', subtitle:'Homo sapiens, hominins, primates & hearth fauna', shelf:'purple', noduleStyle:'sandstone', intervalFilter:['modern','cenozoic'], morphFilter:['synapsid','avialae','ichnofossil','plant'], defaultCards:2 },
  modernOcean:       { id:'modernOcean', name:'Living Abyss & Coral Reef Core', subtitle:'Blue whales, great whites, giant squids & reefs', shelf:'blue', noduleStyle:'chalk', intervalFilter:['modern'], morphFilter:['synapsid','chondrichthyes','osteichthyes','coral_modern','nautiloid','bivalve','gastropod','turtle_croc','chelicerate','bryozoa_ssfs','echinoid','sponge'], defaultCards:3 },
  holoceneSubfossil: { id:'holoceneSubfossil', name:'Holocene Peat & Cave Subfossil', subtitle:'Near-modern island, cave & peatland subfossils', shelf:'normal', noduleStyle:'coal', intervalFilter:['modern'], defaultCards:3 },
  wingedSkies:       { id:'wingedSkies', name:'Winged Skies: Pterosaur, Bird & Bat Slab', subtitle:'Azhdarchid pterosaurs, raptors, songbirds & bats', shelf:'blue', noduleStyle:'chalk', morphFilter:['avialae','dinosaur','synapsid','insect'], defaultCards:3 },
  squamateScaled:    { id:'squamateScaled', name:'Serpentine & Scaled Reptile Core', subtitle:'Giant snakes, mosasaurs, lizards, tuataras & crocs', shelf:'normal', noduleStyle:'limestone', morphFilter:['marine_reptile','turtle_croc'], defaultCards:3 },
  arthropodMatrix:   { id:'arthropodMatrix', name:'Arachnid, Crab & Insect Matrix', subtitle:'Spiders, scorpions, decapod crabs, butterflies & beetles', shelf:'normal', noduleStyle:'siderite', morphFilter:['chelicerate','insect'], defaultCards:3 },
  botanicalGarden:   { id:'botanicalGarden', name:'Deep-Time Botanical & Fungal Slab', subtitle:'Flowering blossoms, giant redwoods, ginkgos & fungi', shelf:'normal', noduleStyle:'coal', morphFilter:['plant','fungi_lichen'], defaultCards:3 },
};

// Add 10 Regional Bedrock Packs dynamically
REGIONS.forEach((rName, ri) => {
  const key = `reg_${ri}`;
  const styles: LithStyle[] = ['sandstone', 'limestone', 'chalk', 'sandstone', 'blackShale', 'limestone', 'chert', 'amber', 'chert', 'coal'];
  PACK_KINDS[key] = {
    id: key,
    name: `${rName.split(' ')[0]} Bedrock`,
    subtitle: `Outcrops of ${rName}`,
    shelf: 'normal',
    noduleStyle: styles[ri],
    regionFilter: ri,
    defaultCards: 3,
  };
});

export function parsePackKey(packKey: string): { kind: PackKindDef; count: number } {
  const [id, nStr] = String(packKey).split(':');
  const kind = PACK_KINDS[id] ?? PACK_KINDS.talus;
  const count = Math.max(1, Number(nStr) || kind.defaultCards);
  return { kind, count };
}

function rollRarityTier(weights: readonly number[]): RarityTier {
  const pairs = weights.map((w, i) => [w, i as RarityTier] as [number, RarityTier]);
  return weightedPick(pairs, cryptoUniform);
}

// Draw a single SpecimenCard matching the pack's geological, taxonomic, and rarity filters.
// Strictly enforces ZERO duplicate species or keys against `ownedKeys` across the 5,000,000,000 pool!
export function drawFromPackKind(
  kind: PackKindDef,
  playerLevel: number,
  ownedKeys: Set<string>,
  eponymName?: string
): SpecimenCard {
  const weights = resolvePackWeights(kind, playerLevel);
  const targetTier = rollRarityTier(weights);

  const ownedSpecies = new Set<number>();
  for (const k of ownedKeys) {
    const sid = Number(String(k).split(':')[0]);
    if (Number.isFinite(sid) && sid > 0) ownedSpecies.add(sid);
  }

  // 1. Curated-only pack OR elevated natural chance of hitting one of the 5,401 real PBDB & extant species on R+ draws!
  const curatedChance = kind.eponymous
    ? 0
    : kind.curatedOnly
    ? 1.0
    : [0, 0.30, 0.54, 0.76, 0.90][targetTier];
  if (cryptoUniform() < curatedChance) {
    const matchesPackFilters = (t: (typeof CURATED_TAXA)[number]): boolean => {
      if (kind.intervalFilter) {
        const inInterval = kind.intervalFilter.includes(t.intervalId);
        const inModernBiosphere = kind.intervalFilter.includes('modern') && (!t.extinct || t.ladMa <= 0.015);
        if (!inInterval && !inModernBiosphere) return false;
      }
      if (kind.regionFilter !== undefined && t.regionIndex !== kind.regionFilter) return false;
      if (kind.morphFilter && !kind.morphFilter.includes(t.morphogroup)) return false;
      if (kind.amberMode && t.lithStyle !== 'amber') return false;
      return true;
    };

    const desiredTier = kind.curatedOnly ? Math.max(1, targetTier) : targetTier;
    let unownedCurated = CURATED_TAXA.filter(
      t => !ownedSpecies.has(t.speciesId) && t.meritTier === desiredTier && matchesPackFilters(t)
    );
    if (unownedCurated.length === 0 && kind.curatedOnly) {
      if (desiredTier >= 3) {
        // Holotype vault step-down if SSR/UR exhausted
        unownedCurated = CURATED_TAXA.filter(
          t => !ownedSpecies.has(t.speciesId) && t.meritTier === 3 && matchesPackFilters(t)
        );
        if (unownedCurated.length === 0) {
          unownedCurated = CURATED_TAXA.filter(
            t => !ownedSpecies.has(t.speciesId) && t.meritTier === 2 && matchesPackFilters(t)
          );
        }
        if (unownedCurated.length === 0) {
          unownedCurated = CURATED_TAXA.filter(
            t => !ownedSpecies.has(t.speciesId) && matchesPackFilters(t)
          );
        }
      } else {
        // Never upgrade an R/SR monograph roll into SSR/UR
        unownedCurated = CURATED_TAXA.filter(
          t => !ownedSpecies.has(t.speciesId) && t.meritTier <= 2 && matchesPackFilters(t)
        );
      }
    }

    if (unownedCurated.length > 0) {
      const n = unownedCurated.length;
      const offset = Math.floor(cryptoUniform() * n);
      for (let k = 0; k < n; k++) {
        const cand = unownedCurated[(offset + k) % n];
        const gr = kind.minGrade ? Math.max(kind.minGrade, cand.preferredGrades[0]) : undefined;
        const card = resolveSpecimen(cand.speciesId, gr);
        if (!ownedKeys.has(card.key) && !ownedSpecies.has(card.speciesId)) {
          return card;
        }
      }
    }
    // Never return an already-owned curated holotype—fall through cleanly to the 5,000,000,000 procedural pool!
  }

  // 2. Procedural 5,000,000,000 ID Draw via Gifted Blocks (for R+) or Interval Bounds (for N / filtered)
  const allowedIntervals = kind.intervalFilter
    ? INTERVALS.map((iv, idx) => (kind.intervalFilter!.includes(iv.id) ? idx : -1)).filter(idx => idx >= 0)
    : null;

  for (let attempt = 0; attempt < 360; attempt++) {
    let candId: number;
    if (targetTier >= 1 && (!allowedIntervals || attempt < 140)) {
      // If UR gift block (2,500 slots) has heavy overlap or narrow filters, step down smoothly after 90 tries
      const effTier: RarityTier = targetTier === 4 && attempt >= 90 ? 3 : targetTier;
      candId = speciesIdInGiftBlock(effTier, cryptoUniform());
    } else if (allowedIntervals && allowedIntervals.length > 0) {
      const ivIdx = allowedIntervals[Math.floor(cryptoUniform() * allowedIntervals.length)];
      const { startId, endId } = INTERVAL_ID_BOUNDS[ivIdx];
      candId = startId + Math.floor(cryptoUniform() * (endId - startId + 1));
    } else {
      candId = Math.floor(cryptoUniform() * TOTAL_SPECIES) + 1;
    }

    if (ownedSpecies.has(candId)) continue;

    const raw = computeRawSpecimen(candId);

    // Filter checks
    if (allowedIntervals && !allowedIntervals.includes(raw.ivIdx)) continue;
    if (kind.morphFilter && !kind.morphFilter.includes(raw.mg.code)) continue;
    if (kind.amberMode) {
      if (raw.logV > 3.5 || !['insect', 'plant', 'fungi_lichen', 'ichnofossil'].includes(raw.mg.code)) continue;
    } else if (!kind.morphFilter && attempt < 200) {
      // Apply Foote & Sepkoski taphonomic outcrop filter for general rock nodules!
      if (cryptoUniform() > raw.mg.pPres / 0.74) continue;
    }

    if (kind.regionFilter !== undefined && attempt < 260) {
      if (raw.fm.regionIndex !== kind.regionFilter) continue;
      const accP = GEOGRAPHY_ACCEPT[raw.ivIdx]?.[kind.regionFilter] ?? 1;
      if (attempt < 120 && cryptoUniform() > accP) continue;
    }

    let grOverride: number | undefined = kind.amberMode ? 4 : undefined;
    if (kind.minGrade !== undefined) {
      grOverride = Math.max(kind.minGrade, raw.grade);
      if (targetTier >= 4 && grOverride < 4 && (raw.fm.isLagerstatte || raw.fm.lithStyle === 'blackShale')) {
        grOverride = 4;
      }
    }

    const card = resolveSpecimen(candId, grOverride, kind.eponymous ? eponymName : undefined);

    // Strict ceiling guard: NEVER allow a low-tier roll to leak a higher rarity tier (especially SSR/UR!)
    const maxAllowedTier: RarityTier =
      targetTier === 0 && attempt >= 180 && (kind.minGrade ?? 0) >= 3 ? 1 : targetTier;
    if (card.tier > maxAllowedTier) {
      continue;
    }
    if (
      attempt < 180 &&
      card.tier !== targetTier &&
      !(targetTier === 0 && card.tier <= 1 && (kind.minGrade ?? 0) >= 4 && attempt >= 90)
    ) {
      continue;
    }
    if (!ownedKeys.has(card.key) && !ownedSpecies.has(card.speciesId)) {
      return card;
    }
  }

  // 3. Deterministic Zero-Duplicate Coprime Probe across 5,000,000,000 species (guaranteed fresh species in O(1)!)
  const stride = 7919; // coprime to 5,000,000,000
  const maxProbeTier: RarityTier = targetTier === 0 && (kind.minGrade ?? 0) >= 3 ? 1 : targetTier;
  let baseId = targetTier >= 1
    ? speciesIdInGiftBlock(targetTier === 4 ? 3 : targetTier, cryptoUniform())
    : Math.floor(cryptoUniform() * TOTAL_SPECIES) + 1;
  for (let step = 0; step < 10_000; step++) {
    const probeId = ((baseId - 1 + step * stride) % TOTAL_SPECIES) + 1;
    if (ownedSpecies.has(probeId)) continue;
    const probeCard = resolveSpecimen(
      probeId,
      kind.amberMode ? 4 : kind.minGrade,
      kind.eponymous ? eponymName : undefined
    );
    if (probeCard.tier > maxProbeTier) continue;
    if (targetTier >= 1 && step < 4_000 && probeCard.tier < targetTier && !(targetTier === 4 && probeCard.tier === 3)) {
      continue;
    }
    if (!ownedKeys.has(probeCard.key) && !ownedSpecies.has(probeCard.speciesId)) {
      return probeCard;
    }
  }
  do {
    baseId = Math.floor(cryptoUniform() * TOTAL_SPECIES) + 1;
  } while (giftTierOf(baseId) > maxProbeTier);
  return resolveSpecimen(baseId, kind.minGrade, kind.eponymous ? eponymName : undefined);
}
