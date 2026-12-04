import type { IntervalDef } from './types.ts';

export const TOTAL_SPECIES = 5_000_000_000;
export const TOTAL_BIG = 5_000_000_000n;

export const REGIONS = [
  'North America',
  'East Asia',
  'Europe',
  'South America',
  'Central & North Eurasia',
  'North Africa & Levant',
  'Sub-Saharan Africa',
  'South & SE Asia',
  'Oceania',
  'Antarctica',
] as const;

export const GRADE_LABELS = [
  'Grade 0 · Diagnostic Micro-Element / Tooth',
  'Grade 1 · Disarticulated Single Element',
  'Grade 2 · Intact Hardpart / 3D Steinkern',
  'Grade 3 · Articulated Skeleton / Obrution Bed',
  'Grade 4 · Konservat-Lagerstätte / Amber Fidelity',
] as const;

export const RARITY_META = [
  { tier: 0, key: 'N',   name: 'Common',      threshold: 5_000_000_000, pctLabel: 'Common Stratum' },
  { tier: 1, key: 'R',   name: 'Rare',        threshold: 50_000_000,    pctLabel: 'Top 1%' },
  { tier: 2, key: 'SR',  name: 'Super Rare',  threshold: 500_000,       pctLabel: 'Top 0.01%' },
  { tier: 3, key: 'SSR', name: 'Ultra Rare',  threshold: 5_000,         pctLabel: 'Top 0.0001%' },
  { tier: 4, key: 'UR',  name: 'Holotype UR', threshold: 50,            pctLabel: 'Top 1 in 100M' },
] as const;

export const INTERVALS: IntervalDef[] = [
  {
    id: 'archean', name: 'Archean', era: 'Precambrian', stage: 'Paleo–Neoarchean',
    icsColor: '#E04088', startMa: 4000.0, endMa: 2500.0, origPct: 0.8,
    climate: 'Greenhouse', maxLogV: -2.0, killProb: 0.05, crisis: null,
  },
  {
    id: 'paleoprot', name: 'Paleoproterozoic', era: 'Precambrian', stage: 'Siderian–Statherian',
    icsColor: '#F05A78', startMa: 2500.0, endMa: 1600.0, origPct: 1.0,
    climate: 'Icehouse', maxLogV: 1.5, killProb: 0.15, crisis: 'Lomagundi–Jatuli Oxygen Crash',
  },
  {
    id: 'mesoneo', name: 'Neoproterozoic', era: 'Precambrian', stage: 'Tonian–Cryogenian',
    icsColor: '#F2995E', startMa: 1600.0, endMa: 635.0, origPct: 1.2,
    climate: 'Icehouse', maxLogV: 2.5, killProb: 0.35, crisis: 'Cryogenian Snowball Glaciation',
  },
  {
    id: 'ediacaran', name: 'Ediacaran', era: 'Precambrian', stage: 'Avalon–Nama Stages',
    icsColor: '#E5BE4B', startMa: 635.0, endMa: 538.8, origPct: 1.0,
    climate: 'Greenhouse', maxLogV: 5.8, killProb: 0.68, crisis: 'End-Ediacaran Biotic Turnover',
  },
  {
    id: 'cambrian', name: 'Cambrian', era: 'Paleozoic', stage: 'Terreneuvian–Furongian',
    icsColor: '#7FA056', startMa: 538.8, endMa: 485.4, origPct: 3.2,
    climate: 'Hothouse', maxLogV: 8.2, killProb: 0.45, crisis: 'Botomian–SPICE Anoxic Pulse',
  },
  {
    id: 'ordovician', name: 'Ordovician', era: 'Paleozoic', stage: 'Tremadocian–Hirnantian',
    icsColor: '#009270', startMa: 485.4, endMa: 443.8, origPct: 3.8,
    climate: 'Greenhouse', maxLogV: 9.2, killProb: 0.85, crisis: 'Hirnantian (End-Ordovician) Mass Extinction',
  },
  {
    id: 'sildev', name: 'Silurian–Devonian', era: 'Paleozoic', stage: 'Wenlock–Famennian',
    icsColor: '#CB8C37', startMa: 443.8, endMa: 358.9, origPct: 6.5,
    climate: 'Greenhouse', maxLogV: 10.8, killProb: 0.75, crisis: 'Late Devonian Kellwasser–Hangenberg Crisis',
  },
  {
    id: 'carbonif', name: 'Carboniferous', era: 'Paleozoic', stage: 'Tournaisian–Gzhelian',
    icsColor: '#539E92', startMa: 358.9, endMa: 298.9, origPct: 4.5,
    climate: 'Icehouse', maxLogV: 11.2, killProb: 0.22, crisis: 'Carboniferous Rainforest Collapse',
  },
  {
    id: 'permian', name: 'Permian', era: 'Paleozoic', stage: 'Cisuralian–Lopingian',
    icsColor: '#E04832', startMa: 298.9, endMa: 251.9, origPct: 4.0,
    climate: 'Greenhouse', maxLogV: 10.9, killProb: 0.90, crisis: 'End-Permian Great Dying',
  },
  {
    id: 'triassic', name: 'Triassic', era: 'Mesozoic', stage: 'Induan–Rhaetian',
    icsColor: '#8D3B9E', startMa: 251.9, endMa: 201.4, origPct: 5.5,
    climate: 'Hothouse', maxLogV: 11.6, killProb: 0.76, crisis: 'End-Triassic CAMP Mass Extinction',
  },
  {
    id: 'jurassic', name: 'Jurassic', era: 'Mesozoic', stage: 'Hettangian–Tithonian',
    icsColor: '#2FA6C2', startMa: 201.4, endMa: 145.0, origPct: 9.5,
    climate: 'Greenhouse', maxLogV: 12.8, killProb: 0.22, crisis: 'Toarcian Oceanic Anoxic Event',
  },
  {
    id: 'cretaceous', name: 'Cretaceous', era: 'Mesozoic', stage: 'Berriasian–Maastrichtian',
    icsColor: '#72B846', startMa: 145.0, endMa: 66.0, origPct: 18.0,
    climate: 'Hothouse', maxLogV: 12.9, killProb: 0.76, crisis: 'K–Pg Chicxulub Impact',
  },
  {
    id: 'cenozoic', name: 'Cenozoic', era: 'Cenozoic', stage: 'Paleocene–Pleistocene',
    icsColor: '#EB8E42', startMa: 66.0, endMa: 0.12, origPct: 38.0,
    climate: 'Icehouse', maxLogV: 13.2, killProb: 0.14, crisis: 'Eocene–Oligocene Grande Coupure',
  },
  {
    id: 'modern', name: 'Holocene–Modern', era: 'Cenozoic', stage: 'Late Quaternary–Present',
    icsColor: '#F2C94C', startMa: 1.80, endMa: 0.0, origPct: 3.0,
    climate: 'Icehouse', maxLogV: 14.3, killProb: 0.14, crisis: 'Quaternary–Anthropocene Turnover',
  },
];

// Cumulative lineage ID anchors across the 5,000,000,000 species pool
export const INTERVAL_ID_BOUNDS: { startId: number; endId: number }[] = (() => {
  let acc = 0;
  return INTERVALS.map((iv, idx) => {
    const startId = acc + 1;
    const count = idx === INTERVALS.length - 1
      ? TOTAL_SPECIES - acc
      : Math.round((iv.origPct / 100) * TOTAL_SPECIES);
    acc += count;
    return { startId, endId: acc };
  });
})();

// Bias-corrected Spatiotemporal Sedimentary Basin Weights (13 intervals x 10 regions)
// Columns: [NAm, EAsia, Eur, SAm, CNEur, NAfr, SSAfr, SSEA, Oce, Ant]
export const REGION_EPOCH_WEIGHTS: number[][] = [
  [22,  8,  6,  8, 10,  4, 24,  6, 10,  2], // Archean
  [24, 10,  8, 10, 10,  5, 20,  7,  5,  1], // Paleoprot
  [18, 16, 10, 10, 10,  8, 14,  8,  5,  1], // Neoprot
  [14, 20, 15,  8,  9,  7, 13,  6,  7,  1], // Ediacaran
  [18, 22, 14,  6, 12,  8,  6,  6,  6,  2], // Cambrian
  [18, 18, 16,  8, 12, 10,  5,  6,  5,  2], // Ordovician
  [17, 16, 17,  9, 12,  9,  6,  6,  6,  2], // Sil-Dev
  [18, 15, 18, 10, 12,  7,  7,  6,  5,  2], // Carboniferous
  [14, 14, 13, 11, 12,  7, 14,  8,  5,  2], // Permian
  [14, 15, 14, 13, 10,  8, 11,  8,  5,  2], // Triassic
  [15, 16, 16, 12, 10,  9,  9,  7,  4,  2], // Jurassic
  [17, 17, 13, 14,  8, 11,  8,  7,  4,  1], // Cretaceous
  [15, 14, 13, 15,  8, 10, 11,  9,  4,  1], // Cenozoic
  [14, 15, 12, 16,  8,  8, 13, 10,  3,  1], // Holocene–Modern Biosphere
];
