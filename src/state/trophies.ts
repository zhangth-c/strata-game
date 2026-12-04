import type { RarityTier, SpecimenCard } from '../data/types.ts';
import { LEVEL_CHARGE } from '../engine/packs.ts';
import { addExpCharge, getAllCollectedSpecimens, type GameState } from './store.ts';

export interface TrophyTierDef {
  goal: number;
  grade: RarityTier; // 0=Quartz, 1=Azurite, 2=Amethyst, 3=Amber, 4=Ammolite
}

export interface TrophySummaryContext {
  state: GameState;
  cards: SpecimenCard[];
  byTier: [number, number, number, number, number];
  curatedCount: number;
  livingCount: number;
  grade4Count: number;
  grade3PlusCount: number;
  amberCount: number;
  byEra: Record<string, number>;
  distinctIntervals: number;
  distinctRegions: number;
  trilobites: number;
  cephalopods: number;
  archosaurs: number;
  synapsids: number;
  plants: number;
  microfossils: number;
  crisisVictims: number;
  giants: number;
  longRanging: number;
  ichnofossils: number;
  herpetofauna: number;
}

export interface TrophyTrackDef {
  id: string;
  name: string;
  desc: string;
  unit: string;
  tiers: TrophyTierDef[];
  evalValue: (ctx: TrophySummaryContext) => number;
}

export const CUP_GRADE_NAMES = [
  'Quartz Cup',
  'Azurite Cup',
  'Amethyst Cup',
  'Amber Cup',
  'Ammolite Cup',
] as const;

function t(goals: [number, RarityTier][]): TrophyTierDef[] {
  return goals.map(([goal, grade]) => ({ goal, grade }));
}

export const TROPHY_TRACKS: TrophyTrackDef[] = [
  {
    id: 'field_geologist',
    name: 'Field Geologist',
    desc: 'Split sedimentary rock nodules at the outcrop bench',
    unit: 'nodules',
    tiers: t([[1, 0], [10, 1], [50, 2], [200, 3], [750, 4]]),
    evalValue: c => c.state.stats.nodulesSplit,
  },
  {
    id: 'curator',
    name: 'Museum Curator',
    desc: 'Catalog distinct fossil specimen plates in your archive',
    unit: 'specimens',
    tiers: t([[5, 0], [25, 1], [100, 2], [350, 3], [1000, 4]]),
    evalValue: c => c.cards.length,
  },
  {
    id: 'stratigrapher',
    name: 'Master Stratigrapher',
    desc: 'Advance your stratigraphic core survey level',
    unit: 'Lv.',
    tiers: t([[3, 0], [10, 1], [25, 2], [50, 3], [100, 4]]),
    evalValue: c => c.state.level.lv,
  },
  {
    id: 'rare_seam',
    name: 'Rare Seam Prospector',
    desc: 'Catalog Rare (R) or higher paleontological specimens',
    unit: 'R+ plates',
    tiers: t([[1, 0], [10, 1], [40, 2], [150, 3], [500, 4]]),
    evalValue: c => c.byTier[1] + c.byTier[2] + c.byTier[3] + c.byTier[4],
  },
  {
    id: 'super_rare',
    name: 'Super Rare Excavator',
    desc: 'Catalog Super Rare (SR) or higher specimens',
    unit: 'SR+ plates',
    tiers: t([[1, 1], [5, 2], [20, 3], [75, 4], [200, 4]]),
    evalValue: c => c.byTier[2] + c.byTier[3] + c.byTier[4],
  },
  {
    id: 'ultra_rare',
    name: 'Apex Collector',
    desc: 'Catalog Ultra Rare (SSR) or Holotype UR specimens',
    unit: 'SSR+ plates',
    tiers: t([[1, 2], [3, 3], [10, 4], [30, 4], [80, 4]]),
    evalValue: c => c.byTier[3] + c.byTier[4],
  },
  {
    id: 'holotype_ur',
    name: '1-in-100M Marvel',
    desc: 'Uncover Holotype UR (Top 0.000001%) masterpieces',
    unit: 'UR plates',
    tiers: t([[1, 3], [2, 4], [5, 4], [12, 4]]),
    evalValue: c => c.byTier[4],
  },
  {
    id: 'full_column',
    name: 'Complete Rarity Column',
    desc: 'Collect specimens spanning multiple rarity bands from N upward',
    unit: 'bands',
    tiers: t([[3, 1], [4, 2], [5, 4]]),
    evalValue: c => c.byTier.filter(n => n > 0).length,
  },
  {
    id: 'holotype_fellow',
    name: 'PBDB Holotype Fellow',
    desc: 'Collect real named Paleobiology Database holotype & iconic taxa',
    unit: 'PBDB taxa',
    tiers: t([[1, 1], [5, 2], [15, 2], [40, 3], [100, 3], [250, 4], [500, 4], [1000, 4], [1800, 4]]),
    evalValue: c => c.curatedCount,
  },
  {
    id: 'living_fossils',
    name: 'Living Biosphere & Relicts',
    desc: 'Catalog extant species and "living fossil" lineages thriving in Earth’s modern biosphere',
    unit: 'extant spp.',
    tiers: t([[1, 1], [5, 2], [15, 3], [40, 4], [100, 4]]),
    evalValue: c => c.livingCount,
  },
  {
    id: 'konservat_hunter',
    name: 'Konservat-Lagerstätte Hunter',
    desc: 'Recover Grade 4 soft-tissue, cuticular, or 3D amber specimens',
    unit: 'Grade 4',
    tiers: t([[1, 1], [5, 2], [20, 3], [60, 4], [150, 4]]),
    evalValue: c => c.grade4Count,
  },
  {
    id: 'articulated_prep',
    name: 'Articulated Preparator',
    desc: 'Recover Grade 3+ articulated skeletons or obrution slabs',
    unit: 'Grade 3+',
    tiers: t([[3, 0], [15, 1], [50, 2], [150, 3]]),
    evalValue: c => c.grade3PlusCount,
  },
  {
    id: 'amber_entomologist',
    name: 'Paleoentomologist in Resin',
    desc: 'Catalog specimens entombed in fossiliferous amber',
    unit: 'inclusions',
    tiers: t([[1, 0], [5, 1], [15, 2], [40, 3]]),
    evalValue: c => c.amberCount,
  },
  {
    id: 'precambrian_dawn',
    name: 'Craton Explorer',
    desc: 'Collect Precambrian fossils (Archean to Ediacaran, 4000–539 Ma)',
    unit: 'specimens',
    tiers: t([[1, 0], [5, 1], [15, 2], [40, 3]]),
    evalValue: c => c.byEra.Precambrian ?? 0,
  },
  {
    id: 'cambrian_explosion',
    name: 'Paleozoic Seas & Forests',
    desc: 'Collect Paleozoic era fossils (Cambrian to Permian)',
    unit: 'specimens',
    tiers: t([[5, 0], [20, 1], [60, 2], [180, 3]]),
    evalValue: c => c.byEra.Paleozoic ?? 0,
  },
  {
    id: 'mesozoic_era',
    name: 'Age of Reptiles',
    desc: 'Collect Mesozoic era fossils (Triassic, Jurassic, Cretaceous)',
    unit: 'specimens',
    tiers: t([[5, 0], [25, 1], [80, 2], [220, 3]]),
    evalValue: c => c.byEra.Mesozoic ?? 0,
  },
  {
    id: 'cenozoic_era',
    name: 'Age of Mammals & Insects',
    desc: 'Collect Cenozoic era fossils (66 Ma to Pleistocene)',
    unit: 'specimens',
    tiers: t([[5, 0], [25, 1], [80, 2], [220, 3]]),
    evalValue: c => c.byEra.Cenozoic ?? 0,
  },
  {
    id: 'all_eras',
    name: 'Chronostratigraphic Span',
    desc: 'Sample specimens across distinct deep-time geological intervals',
    unit: 'intervals',
    tiers: t([[4, 0], [8, 1], [11, 2], [14, 4]]),
    evalValue: c => c.distinctIntervals,
  },
  {
    id: 'global_correlation',
    name: 'Global Biostratigrapher',
    desc: 'Excavate specimens across distinct continental outcrop regions',
    unit: 'regions',
    tiers: t([[3, 0], [6, 1], [9, 2], [10, 4]]),
    evalValue: c => c.distinctRegions,
  },
  {
    id: 'trilobite_guild',
    name: 'Trilobite Specialist',
    desc: 'Collect Cambrian and post-Cambrian trilobite specimens',
    unit: 'trilobites',
    tiers: t([[1, 0], [5, 1], [15, 2], [40, 3]]),
    evalValue: c => c.trilobites,
  },
  {
    id: 'cephalopod_suture',
    name: 'Ammonoid & Nautiloid Vault',
    desc: 'Collect coiled and orthoconic chambered cephalopods',
    unit: 'cephalopods',
    tiers: t([[1, 0], [5, 1], [15, 2], [40, 3]]),
    evalValue: c => c.cephalopods,
  },
  {
    id: 'dinosauria',
    name: 'Archosaur Paleontologist',
    desc: 'Collect non-avian dinosaurs, pterosaurs, and Mesozoic birds',
    unit: 'archosaurs',
    tiers: t([[1, 0], [5, 1], [15, 2], [40, 3]]),
    evalValue: c => c.archosaurs,
  },
  {
    id: 'synapsida',
    name: 'Synapsid Lineage',
    desc: 'Collect pelycosaurs, therapsids, and Cenozoic mammals',
    unit: 'synapsids',
    tiers: t([[1, 0], [5, 1], [15, 2], [40, 3]]),
    evalValue: c => c.synapsids,
  },
  {
    id: 'paleobotanist',
    name: 'Paleobotanical Herbarium',
    desc: 'Collect vascular land plants, coal-balls, and foliage compressions',
    unit: 'plants',
    tiers: t([[1, 0], [5, 1], [15, 2], [40, 3]]),
    evalValue: c => c.plants,
  },
  {
    id: 'micropaleo',
    name: 'Micropaleontology Scope',
    desc: 'Collect radiolarians, foraminifera, and microbial stromatolites',
    unit: 'microfossils',
    tiers: t([[1, 0], [5, 1], [15, 2], [40, 3]]),
    evalValue: c => c.microfossils,
  },
  {
    id: 'big_five_witness',
    name: 'Mass Extinction Witness',
    desc: 'Catalog species truncated directly by major Earth biotic crises (†)',
    unit: 'victims',
    tiers: t([[1, 0], [5, 1], [20, 2], [60, 3]]),
    evalValue: c => c.crisisVictims,
  },
  {
    id: 'megafauna',
    name: "Cope's Rule Giants",
    desc: 'Catalog colossal organisms with Biovolume axis score ≥ 100',
    unit: 'giants',
    tiers: t([[1, 1], [5, 2], [15, 3], [40, 4]]),
    evalValue: c => c.giants,
  },
  {
    id: 'immortal_range',
    name: 'Long-Ranging Taxa',
    desc: 'Catalog eurytopic species persisting ≥ 15.0 Myr in the rock record',
    unit: 'lineages',
    tiers: t([[1, 0], [5, 1], [20, 2], [50, 3]]),
    evalValue: c => c.longRanging,
  },
  {
    id: 'eponym_author',
    name: 'Taxonomic Authority',
    desc: 'Name newly discovered sp. nov. type species after yourself or colleagues',
    unit: 'dedications',
    tiers: t([[1, 2], [3, 3], [10, 4]]),
    evalValue: c => Object.keys(c.state.eponyms).length,
  },
  {
    id: 'lithology_sampler',
    name: 'Lithological Diversity',
    desc: 'Crack distinct geological nodule & pack varieties across the globe',
    unit: 'pack kinds',
    tiers: t([[3, 0], [10, 1], [20, 2], [30, 3], [39, 4]]),
    evalValue: c => c.state.stats.openedPackIds.length,
  },
  {
    id: 'hot_hand',
    name: 'Motherlode Vein',
    desc: 'Achieve consecutive R+ fossil pulls without hitting a common N',
    unit: 'streak',
    tiers: t([[2, 1], [4, 2], [7, 3], [12, 4]]),
    evalValue: c => c.state.stats.hotMax,
  },
  {
    id: 'barren_shale',
    name: 'Barren Shale Patience',
    desc: 'Endure a streak of consecutive Common (N) field fragments',
    unit: 'streak',
    tiers: t([[5, 0], [12, 1], [25, 2], [45, 3]]),
    evalValue: c => c.state.stats.dryMax,
  },
  {
    id: 'geode_cracker',
    name: 'Vug & Geode Opener',
    desc: 'Crack Level-Up Geode Chests earned from stratigraphic core charges',
    unit: 'geodes',
    tiers: t([[1, 0], [5, 1], [20, 2], [50, 3]]),
    evalValue: c => c.state.stats.geodesCracked,
  },
  {
    id: 'field_camp',
    name: 'Outcrop Supply Regular',
    desc: 'Claim free rotating rock nodules from the Field Outcrop Market',
    unit: 'claims',
    tiers: t([[3, 0], [15, 1], [50, 2], [150, 3]]),
    evalValue: c => c.state.stats.marketClaims,
  },
  {
    id: 'monograph_press',
    name: 'Monograph Publisher',
    desc: 'Export or copy shareable Specimen Plates with binary pixel seals',
    unit: 'plates',
    tiers: t([[1, 0], [5, 1], [20, 2]]),
    evalValue: c => c.state.stats.sharesExported,
  },
  {
    id: 'fellowship_exchange',
    name: 'Academic Exchange',
    desc: 'Decode and catalog Specimen Seals shared by fellow paleontologists',
    unit: 'seals',
    tiers: t([[1, 0], [5, 1], [15, 2]]),
    evalValue: c => c.state.stats.giftsClaimed,
  },
  {
    id: 'ichno_detective',
    name: 'Paleo-Behavior & Ichnology',
    desc: 'Catalog fossilized footprint trackways, dinosaur egg clutches, burrows, and coprolites',
    unit: 'traces',
    tiers: t([[1, 0], [5, 1], [15, 2], [35, 3]]),
    evalValue: c => c.ichnofossils,
  },
  {
    id: 'water_to_land',
    name: 'Tetrapod Shore & Armor',
    desc: 'Catalog stem-tetrapods, temnospondyl amphibians, turtles, and crocodylomorphs',
    unit: 'specimens',
    tiers: t([[1, 0], [5, 1], [15, 2], [40, 3]]),
    evalValue: c => c.herpetofauna,
  },
];

export function buildTrophyContext(state: GameState): TrophySummaryContext {
  const cards = getAllCollectedSpecimens(state);
  const byTier: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  let curatedCount = 0;
  let livingCount = 0;
  let grade4Count = 0;
  let grade3PlusCount = 0;
  let amberCount = 0;
  const byEra: Record<string, number> = { Precambrian: 0, Paleozoic: 0, Mesozoic: 0, Cenozoic: 0 };
  const intervals = new Set<string>();
  const regions = new Set<number>();
  let trilobites = 0;
  let cephalopods = 0;
  let archosaurs = 0;
  let synapsids = 0;
  let plants = 0;
  let microfossils = 0;
  let crisisVictims = 0;
  let giants = 0;
  let longRanging = 0;
  let ichnofossils = 0;
  let herpetofauna = 0;

  for (const c of cards) {
    byTier[c.tier] += 1;
    if (c.isCurated) curatedCount += 1;
    if (!c.extinct) livingCount += 1;
    if (c.grade === 4) grade4Count += 1;
    if (c.grade >= 3) grade3PlusCount += 1;
    if (c.lithStyle === 'amber') amberCount += 1;
    byEra[c.era] = (byEra[c.era] ?? 0) + 1;
    intervals.add(c.intervalId);
    regions.add(c.regionIndex);

    if (c.morphogroup.startsWith('trilobite')) trilobites += 1;
    if (c.morphogroup === 'ammonoid' || c.morphogroup === 'nautiloid') cephalopods += 1;
    if (c.morphogroup === 'dinosaur' || c.morphogroup === 'avialae') archosaurs += 1;
    if (c.morphogroup === 'synapsid') synapsids += 1;
    if (c.morphogroup === 'plant') plants += 1;
    if (['radiolarian', 'foram_paleo', 'foram_modern', 'stromatolite', 'conodont_agnatha'].includes(c.morphogroup)) {
      microfossils += 1;
    }
    if (c.morphogroup === 'ichnofossil') ichnofossils += 1;
    if (c.morphogroup === 'amphibian' || c.morphogroup === 'turtle_croc') herpetofauna += 1;
    if (c.extinctionFate.startsWith('†')) crisisVictims += 1;
    if ((c.axes[0]?.score ?? 0) >= 100) giants += 1;
    if (c.durationMyr >= 15) longRanging += 1;
  }

  return {
    state,
    cards,
    byTier,
    curatedCount,
    livingCount,
    grade4Count,
    grade3PlusCount,
    amberCount,
    byEra,
    distinctIntervals: intervals.size,
    distinctRegions: regions.size,
    trilobites,
    cephalopods,
    archosaurs,
    synapsids,
    plants,
    microfossils,
    crisisVictims,
    giants,
    longRanging,
    ichnofossils,
    herpetofauna,
  };
}

export interface NewlyEarnedCup {
  trackId: string;
  trackName: string;
  tierIdx: number;
  grade: RarityTier;
  expCells: number;
}

export function evaluateAndAwardTrophies(state: GameState): {
  unlockedCups: NewlyEarnedCup[];
  levelsGained: number;
  totalEarned: number;
  totalPossible: number;
} {
  const ctx = buildTrophyContext(state);
  const unlockedCups: NewlyEarnedCup[] = [];
  let levelsGained = 0;
  let totalEarned = 0;
  let totalPossible = 0;

  for (const track of TROPHY_TRACKS) {
    totalPossible += track.tiers.length;
    const val = track.evalValue(ctx);
    let earnedForTrack = 0;
    for (const tier of track.tiers) {
      if (val >= tier.goal) earnedForTrack += 1;
    }
    const prevClaimed = state.claimedTrophies[track.id] ?? 0;
    if (earnedForTrack > prevClaimed) {
      for (let idx = prevClaimed; idx < earnedForTrack; idx++) {
        const cup = track.tiers[idx];
        const expCells = LEVEL_CHARGE[cup.grade];
        levelsGained += addExpCharge(state, expCells, cup.grade);
        unlockedCups.push({
          trackId: track.id,
          trackName: track.name,
          tierIdx: idx + 1,
          grade: cup.grade,
          expCells,
        });
      }
      state.claimedTrophies[track.id] = earnedForTrack;
    }
    totalEarned += Math.max(earnedForTrack, prevClaimed);
  }

  return { unlockedCups, levelsGained, totalEarned, totalPossible };
}
