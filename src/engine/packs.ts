import { GEOGRAPHY_ACCEPT } from '../data/calibration.ts';
import { CURATED_TAXA } from '../data/curatedTaxa.ts';
import { INTERVAL_ID_BOUNDS, INTERVALS, REGIONS, TOTAL_SPECIES } from '../data/epochs.ts';
import type { LithStyle, RarityTier, SpecimenCard } from '../data/types.ts';
import { cryptoUniform, speciesIdInGiftBlock, weightedPick } from './bigintRNG.ts';
import { computeRawSpecimen, resolveSpecimen } from './generator.ts';

export type ShelfTier = 'normal' | 'blue' | 'purple' | 'gold';

export interface PackKindDef {
  id: string;
  name: string;
  subtitle: string;
  shelf: ShelfTier;
  noduleStyle: LithStyle | 'geode';
  weights?: [number, number, number, number, number]; // undefined => uses dynamic player level weights!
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

export const PACK_KINDS: Record<string, PackKindDef> = {
  // Core & Rarity Boosters
  talus:     { id:'talus', name:'Field Talus Nodule', subtitle:'Mixed Phanerozoic outcrop cobble', shelf:'normal', noduleStyle:'limestone', defaultCards:1 },
  rareCore:  { id:'rareCore', name:'Enriched Seam Core', subtitle:'Guaranteed R or higher specimen', shelf:'blue', noduleStyle:'siderite', weights:[0, 500, 100, 10, 1], defaultCards:3 },
  superCore: { id:'superCore', name:'Konservat Seam Slab', subtitle:'Guaranteed SR or higher specimen', shelf:'purple', noduleStyle:'blackShale', weights:[0, 0, 100, 12, 1], defaultCards:1, minGrade:2 },
  megaCrate: { id:'megaCrate', name:'10-Core Expedition Crate', subtitle:'10 guaranteed R+ field specimens', shelf:'purple', noduleStyle:'sandstone', weights:[0, 500, 100, 12, 1], defaultCards:10 },
  goldGeode: { id:'goldGeode', name:'Auriferous Geode', subtitle:'Guaranteed SSR or UR marvel', shelf:'gold', noduleStyle:'geode', weights:[0, 0, 0, 18, 2], defaultCards:1, minGrade:3 },
  holotype:  { id:'holotype', name:'Holotype Vault Slab', subtitle:'Guaranteed named PBDB iconic taxon', shelf:'gold', noduleStyle:'geode', curatedOnly:true, weights:[0, 0, 8, 70, 22], defaultCards:1 },
  famous:    { id:'famous', name:'Museum Monograph Pack', subtitle:'Named PBDB fossil taxon (SR–UR)', shelf:'purple', noduleStyle:'chalk', curatedOnly:true, weights:[0, 0, 60, 35, 5], defaultCards:1 },
  eponym:    { id:'eponym', name:'Type-Species Dedication', subtitle:'Names a newly discovered taxon after you!', shelf:'purple', noduleStyle:'siderite', eponymous:true, weights:[0, 350, 120, 20, 2], defaultCards:1, minGrade:2 },

  // 8 Famous Lagerstätten & Lithology Windows
  amber:     { id:'amber', name:'Fossiliferous Amber Piece', subtitle:'3D resin inclusions (Cretaceous–Eocene)', shelf:'blue', noduleStyle:'amber', amberMode:true, minGrade:4, intervalFilter:['cretaceous','cenozoic'], morphFilter:['insect','plant'], weights:[150, 450, 140, 20, 3], defaultCards:2 },
  burgess:   { id:'burgess', name:'Cambrian Black Shale', subtitle:'Burgess & Chengjiang soft-bodied fauna', shelf:'purple', noduleStyle:'blackShale', minGrade:3, intervalFilter:['cambrian','ediacaran'], weights:[100, 400, 150, 25, 4], defaultCards:2 },
  mazon:     { id:'mazon', name:'Mazon Siderite Concretion', subtitle:'Carboniferous braid-delta ironstone', shelf:'blue', noduleStyle:'siderite', minGrade:3, intervalFilter:['carbonif'], weights:[200, 450, 120, 15, 2], defaultCards:2 },
  solnhofen: { id:'solnhofen', name:'Lithographic Plattenkalk', subtitle:'Jurassic lagoon flyers & ammonites', shelf:'blue', noduleStyle:'chalk', minGrade:3, intervalFilter:['jurassic'], weights:[200, 450, 120, 15, 2], defaultCards:2 },
  jehol:     { id:'jehol', name:'Jehol Volcanic Tuff Slab', subtitle:'Feathered dinosaurs, birds & lake fauna', shelf:'purple', noduleStyle:'limestone', minGrade:3, intervalFilter:['cretaceous'], morphFilter:['dinosaur','avialae','insect','osteichthyes','plant'], weights:[100, 400, 150, 25, 4], defaultCards:2 },
  chert:     { id:'chert', name:'Precambrian–Devonian Chert', subtitle:'Silicified microbes & earliest land life', shelf:'blue', noduleStyle:'chert', minGrade:2, intervalFilter:['archean','paleoprot','mesoneo','sildev'], weights:[250, 450, 110, 14, 2], defaultCards:3 },
  bonebed:   { id:'bonebed', name:'Fluvial Megafauna Bonebed', subtitle:'Continental dinosaurs, synapsids & fish', shelf:'blue', noduleStyle:'sandstone', morphFilter:['dinosaur','synapsid','placoderm','osteichthyes'], weights:[250, 450, 110, 14, 2], defaultCards:3 },
  asphalt:   { id:'asphalt', name:'Tar Seep & Permafrost Core', subtitle:'Cenozoic Ice Age & asphalt traps', shelf:'blue', noduleStyle:'asphalt', minGrade:2, intervalFilter:['cenozoic'], morphFilter:['synapsid','avialae','insect'], weights:[200, 450, 120, 16, 2], defaultCards:2 },

  // 8 Clade & Ecological Guild Packs
  trilobites:{ id:'trilobites', name:'Trilobite Bed Slab', subtitle:'Cambrian to Permian trilobites', shelf:'normal', noduleStyle:'blackShale', morphFilter:['trilobite_camb','trilobite_post'], defaultCards:3 },
  ammonites: { id:'ammonites', name:'Ammonoid Suture Nodule', subtitle:'Devonian–Cretaceous coiled cephalopods', shelf:'normal', noduleStyle:'siderite', morphFilter:['ammonoid','nautiloid'], defaultCards:3 },
  dinosaurs: { id:'dinosaurs', name:'Archosaur Sandstone Block', subtitle:'Dinosaurs, pterosaurs & early birds', shelf:'blue', noduleStyle:'sandstone', intervalFilter:['triassic','jurassic','cretaceous'], morphFilter:['dinosaur','avialae'], weights:[300, 450, 110, 15, 2], defaultCards:2 },
  synapsids: { id:'synapsids', name:'Synapsid & Mammal Matrix', subtitle:'Pelycosaurs, therapsids & mammals', shelf:'normal', noduleStyle:'sandstone', morphFilter:['synapsid'], defaultCards:3 },
  oceans:    { id:'oceans', name:'Pelagic Superpredator Slab', subtitle:'Marine reptiles, sharks & arthrodires', shelf:'blue', noduleStyle:'blackShale', morphFilter:['marine_reptile','chondrichthyes','placoderm'], weights:[250, 450, 110, 15, 2], defaultCards:2 },
  paleobot:  { id:'paleobot', name:'Coal-Ball & Frond Slab', subtitle:'420 Myr of ferns, lycopsids & trees', shelf:'normal', noduleStyle:'coal', morphFilter:['plant'], defaultCards:3 },
  reefs:     { id:'reefs', name:'Ancient Bioherm Limestone', subtitle:'Corals, sponges, crinoids & brachiopods', shelf:'normal', noduleStyle:'limestone', morphFilter:['coral_paleo','coral_modern','sponge','crinoid','spiriferid','productid'], defaultCards:4 },
  micro:     { id:'micro', name:'Micropaleontology Core', subtitle:'Radiolarians, foraminifera & stromatolites', shelf:'normal', noduleStyle:'chert', morphFilter:['radiolarian','foram_paleo','foram_modern','stromatolite'], defaultCards:4 },

  // 5 Broad Era Packs
  precamb:   { id:'precamb', name:'Precambrian Craton Core', subtitle:'4000–539 Ma: Archean to Ediacaran', shelf:'normal', noduleStyle:'chert', intervalFilter:['archean','paleoprot','mesoneo','ediacaran'], defaultCards:3 },
  earlyPal:  { id:'earlyPal', name:'Early Paleozoic Slab', subtitle:'Cambrian–Devonian seas & first forests', shelf:'normal', noduleStyle:'blackShale', intervalFilter:['cambrian','ordovician','sildev'], defaultCards:3 },
  latePal:   { id:'latePal', name:'Late Paleozoic Coal & Reef', subtitle:'Carboniferous–Permian Pangaea', shelf:'normal', noduleStyle:'coal', intervalFilter:['carbonif','permian'], defaultCards:3 },
  mesozoic:  { id:'mesozoic', name:'Mesozoic Strata Block', subtitle:'Triassic–Cretaceous Age of Reptiles', shelf:'normal', noduleStyle:'sandstone', intervalFilter:['triassic','jurassic','cretaceous'], defaultCards:3 },
  cenozoicP: { id:'cenozoicP', name:'Cenozoic Basin Core', subtitle:'66 Ma–Recent Age of Mammals', shelf:'normal', noduleStyle:'chalk', intervalFilter:['cenozoic'], defaultCards:3 },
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

// Draw a single SpecimenCard matching the pack's geological, taxonomic, and rarity filters
export function drawFromPackKind(
  kind: PackKindDef,
  playerLevel: number,
  ownedKeys: Set<string>,
  eponymName?: string
): SpecimenCard {
  const weights = kind.weights ?? getLevelWeights(playerLevel);
  const targetTier = rollRarityTier(weights);

  // 1. Curated-only pack OR natural chance of hitting a curated PBDB holotype on R+ draws!
  const curatedChance = kind.curatedOnly ? 1.0 : [0, 0.004, 0.04, 0.22, 0.58][targetTier];
  if (cryptoUniform() < curatedChance) {
    const eligCurated = CURATED_TAXA.filter(t => {
      if (!kind.curatedOnly && t.meritTier !== targetTier) return false;
      if (kind.curatedOnly && t.meritTier < Math.max(2, targetTier)) return false;
      if (kind.intervalFilter && !kind.intervalFilter.includes(t.intervalId)) return false;
      if (kind.regionFilter !== undefined && t.regionIndex !== kind.regionFilter) return false;
      if (kind.morphFilter && !kind.morphFilter.includes(t.morphogroup)) return false;
      if (kind.amberMode && t.lithStyle !== 'amber') return false;
      return true;
    });
    if (eligCurated.length > 0) {
      // Prefer unowned curated specimen keys first
      const shuffled = [...eligCurated].sort(() => cryptoUniform() - 0.5);
      for (const cand of shuffled) {
        const gr = kind.minGrade ? Math.max(kind.minGrade, cand.preferredGrades[0]) : undefined;
        const card = resolveSpecimen(cand.speciesId, gr);
        if (!ownedKeys.has(card.key)) return card;
      }
      return resolveSpecimen(shuffled[0].speciesId);
    }
  }

  // 2. Procedural 5,000,000,000 ID Draw via Gifted Blocks (for R+) or Interval Bounds (for N / filtered)
  const allowedIntervals = kind.intervalFilter
    ? INTERVALS.map((iv, idx) => (kind.intervalFilter!.includes(iv.id) ? idx : -1)).filter(idx => idx >= 0)
    : null;

  for (let attempt = 0; attempt < 240; attempt++) {
    let candId: number;
    if (targetTier >= 1 && (!allowedIntervals || attempt < 110)) {
      candId = speciesIdInGiftBlock(targetTier, cryptoUniform());
    } else if (allowedIntervals && allowedIntervals.length > 0) {
      const ivIdx = allowedIntervals[Math.floor(cryptoUniform() * allowedIntervals.length)];
      const { startId, endId } = INTERVAL_ID_BOUNDS[ivIdx];
      candId = startId + Math.floor(cryptoUniform() * (endId - startId + 1));
    } else {
      candId = Math.floor(cryptoUniform() * TOTAL_SPECIES) + 1;
    }

    const raw = computeRawSpecimen(candId);

    // Filter checks
    if (allowedIntervals && !allowedIntervals.includes(raw.ivIdx)) continue;
    if (kind.morphFilter && !kind.morphFilter.includes(raw.mg.code)) continue;
    if (kind.amberMode) {
      if (raw.logV > 3.5 || !['insect', 'plant'].includes(raw.mg.code)) continue;
    } else if (!kind.morphFilter && attempt < 160) {
      // Apply Foote & Sepkoski taphonomic outcrop filter for general rock nodules!
      if (cryptoUniform() > raw.mg.pPres / 0.74) continue;
    }

    if (kind.regionFilter !== undefined) {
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

    // If we fell back from GiftBlock due to narrow interval filter, enforce targetTier score band if needed
    if (attempt < 90 && card.tier !== targetTier && !(targetTier === 0 && card.tier <= 1)) {
      continue;
    }
    if (!ownedKeys.has(card.key) || attempt > 200) {
      return card;
    }
  }

  // Guaranteed fallback
  const fallbackId = targetTier >= 1
    ? speciesIdInGiftBlock(targetTier, cryptoUniform())
    : Math.floor(cryptoUniform() * TOTAL_SPECIES) + 1;
  return resolveSpecimen(fallbackId, kind.minGrade, kind.eponymous ? eponymName : undefined);
}
