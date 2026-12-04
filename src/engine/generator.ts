import { ADAPTATIONS, TAPHONOMIC_SIGNATURES } from '../data/adaptations.ts';
import { ATTRIBUTE_QUANTILES, ATTRIBUTE_TAIL_KNOTS, N_SCORE_X, SCORE_A, SCORE_Q } from '../data/calibration.ts';
import { CURATED_BY_ID } from '../data/curatedTaxa.ts';
import { GRADE_LABELS, INTERVAL_ID_BOUNDS, INTERVALS, RARITY_META, REGIONS, TOTAL_SPECIES } from '../data/epochs.ts';
import { FORMATIONS } from '../data/formations.ts';
import { MORPHOGROUPS } from '../data/morphogroups.ts';
import { buildProceduralCommonNameEn, CURATED_TAXONOMY, synthesizeTaxonIdentity, type SubcladeDef } from '../data/taxonomy.ts';
import type { AxisStat, ExpressedTag, FormationDef, IntervalDef, MorphogroupDef, RarityKey, RarityTier, SpecimenCard } from '../data/types.ts';
import { clamp, gauss, giftTierOf, makeCoprimeMultiplier, pick, randomFor, rankAtPerm, weightedPick } from './bigintRNG.ts';

// Precompute coprime modular permutations for 6 axes + all adaptations
export const AXIS_NAMES = [
  { key: 'biovolume', name: 'Biovolume' },
  { key: 'persistence', name: 'Persistence' },
  { key: 'preservation', name: 'Preservation' },
  { key: 'abundance', name: 'Abundance' },
  { key: 'ecospace', name: 'Ecospace' },
  { key: 'distinctiveness', name: 'Distinctiveness' },
] as const;

export const AXIS_PERMS = AXIS_NAMES.map((_, i) => makeCoprimeMultiplier(18769 + i * 821));
export const TAG_PERMS = ADAPTATIONS.map((_, i) => makeCoprimeMultiplier(7001 + i * 857));

// Precompute eligible morphogroup weights per interval (True biological 5B pool)
const INTERVAL_MORPH_WEIGHTS: [number, number][][] = INTERVALS.map(iv => {
  const elig: [number, number][] = [];
  const minSpan = Math.min(1.5, Math.max(0.05, (iv.startMa - iv.endMa) * 0.25));
  MORPHOGROUPS.forEach((mg, mi) => {
    if (mg.fadMa >= iv.endMa + minSpan && mg.ladMa <= iv.startMa - minSpan) {
      let w = 1.0;
      if (mg.code === 'insect' && (iv.id === 'cenozoic' || iv.id === 'modern')) w = 52.0;
      else if (mg.code === 'insect' && iv.startMa <= 145) w = 24.0;
      else if (mg.code === 'insect' && iv.startMa <= 360) w = 6.0;
      else if ((mg.code === 'bivalve' || mg.code === 'gastropod') && iv.startMa <= 252) w = 2.6;
      else if ((mg.code === 'spiriferid' || mg.code === 'productid' || mg.code.startsWith('trilobite')) && iv.endMa >= 251) w = 3.4;
      else if (mg.code === 'ediacaran') w = 28.0;
      else if (mg.code === 'stromatolite' && iv.startMa >= 635) w = 16.0;
      else if (mg.code === 'plant' && iv.startMa <= 360) w = 3.2;
      else if (mg.code === 'graptolite' && iv.endMa >= 358) w = 2.6;
      else if (mg.code === 'conodont_agnatha' && iv.endMa >= 251) w = 2.1;
      else if (mg.code === 'bryozoa_ssfs' && iv.endMa >= 251) w = 2.0;
      else if (mg.code === 'ichnofossil') w = 0.45;
      else if (mg.code === 'fungi_lichen') w = 0.38;

      const hasFormation = FORMATIONS.some(f => f.intervalId === iv.id && mg.salinity.includes(f.salinity));
      if (hasFormation) elig.push([w, mi]);
    }
  });
  return elig;
});

const FORMATIONS_BY_INTERVAL = new Map<string, FormationDef[]>();
for (const iv of INTERVALS) {
  FORMATIONS_BY_INTERVAL.set(iv.id, FORMATIONS.filter(f => f.intervalId === iv.id));
}

export function intervalIndexOfId(speciesId: number): number {
  const clamped = clamp(speciesId, 1, TOTAL_SPECIES);
  for (let i = 0; i < INTERVAL_ID_BOUNDS.length; i++) {
    if (clamped <= INTERVAL_ID_BOUNDS[i].endId) return i;
  }
  return INTERVALS.length - 1;
}

export function tierForRank(rank: number): RarityTier {
  if (rank <= RARITY_META[4].threshold) return 4;
  if (rank <= RARITY_META[3].threshold) return 3;
  if (rank <= RARITY_META[2].threshold) return 2;
  if (rank <= RARITY_META[1].threshold) return 1;
  return 0;
}

export function scoreForRank(rank: number): number {
  const rCut = RARITY_META[1].threshold; // 50,000,000 (Top 1%)
  if (rank <= rCut) {
    // Each 100x reduction in rank adds +20 score (100=R, 120=SR, 140=SSR, 160=UR)
    return Math.min(180, Math.floor(100 + 10 * Math.log10(rCut / Math.max(1, rank))));
  }
  const pct = clamp(1 - rank / TOTAL_SPECIES, 0, 0.99);
  return Math.max(1, Math.min(99, Math.round(pct * 100)));
}

const TAIL_LOG10_RANKS = [
  7.69897, 7.2, 6.69897, 6.2, 5.69897, 5.2, 4.69897, 4.2,
  3.69897, 3.2, 2.69897, 2.2, 1.69897, 1.2, 0.69897, 0.30103, 0.0,
] as const;

export function rankFromQuantiles(axisIdx: number, rawVal: number, _speciesId: number): number {
  const q = ATTRIBUTE_QUANTILES[axisIdx];
  const tk = ATTRIBUTE_TAIL_KNOTS?.[axisIdx];
  if (!q || q.length < 2) {
    return clamp(Math.round((1 - clamp((rawVal + 10) / 120, 0.001, 0.999)) * TOTAL_SPECIES), 1, TOTAL_SPECIES);
  }
  const m = q.length - 1;
  if (rawVal <= q[0]) {
    return TOTAL_SPECIES;
  }
  if (rawVal <= q[m] || !tk || tk.length < 2) {
    let lo = 0;
    let hi = m;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (q[mid] <= rawVal) lo = mid;
      else hi = mid;
    }
    const frac = clamp((rawVal - q[lo]) / Math.max(1e-9, q[hi] - q[lo]), 0, 1);
    const cdf = ((lo + frac) / m) * 0.99;
    return Math.max(RARITY_META[1].threshold, Math.round((1 - cdf) * TOTAL_SPECIES));
  }
  // Strictly monotonic Top-1% tail (Rank 50,000,000 down to Rank 1)
  const tm = tk.length - 1;
  if (rawVal >= tk[tm]) return 1;
  let lo = 0;
  let hi = tm;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (tk[mid] <= rawVal) lo = mid;
    else hi = mid;
  }
  const frac = clamp((rawVal - tk[lo]) / Math.max(1e-9, tk[hi] - tk[lo]), 0, 1);
  const logR = TAIL_LOG10_RANKS[lo] + frac * (TAIL_LOG10_RANKS[hi] - TAIL_LOG10_RANKS[lo]);
  return Math.max(1, Math.round(Math.pow(10, logR)));
}

export const TIER_X_LIMITS = [
  Infinity,
  SCORE_A,
  SCORE_A * SCORE_Q ** 2,
  SCORE_A * SCORE_Q ** 4,
  SCORE_A * SCORE_Q ** 6,
];

export function computeCardX(axes: { rank: number }[], tags: { tier: RarityTier; rank: number }[]): number {
  let sum = 0;
  let count = 0;
  for (const ax of axes) {
    sum += Math.log(Math.max(1, ax.rank));
    count++;
  }
  for (const tg of tags) {
    if (tg.tier >= 1) {
      sum += Math.log(Math.max(1, tg.rank));
      count++;
    }
  }
  return Math.exp(sum / count);
}

export function scoreAndTierForX(x: number): { score: number; tier: RarityTier } {
  const a = SCORE_A;
  const q = SCORE_Q;
  if (x <= a) {
    const sc = Math.min(179, Math.floor(100 + (10 * Math.log(x / a)) / Math.log(q) + 1e-9));
    const tier: RarityTier = sc >= 160 ? 4 : sc >= 140 ? 3 : sc >= 120 ? 2 : 1;
    return { score: sc, tier };
  }
  if (N_SCORE_X.length === 99) {
    let sc = 0;
    while (sc < 99 && x <= N_SCORE_X[sc]) sc++;
    return { score: Math.max(1, sc), tier: 0 };
  }
  const sc = clamp(Math.round(99 * (1 - Math.log(x / a) / Math.log(TOTAL_SPECIES / a))), 1, 99);
  return { score: sc, tier: 0 };
}

export function formatPhysicalSize(logV: number, cVol: number): { lengthStr: string; massStr: string; combined: string } {
  const mm3 = Math.pow(10, logV);
  const L = Math.pow(mm3 / cVol, 1 / 3);
  const lengthStr = L < 1 ? `${Math.max(5, Math.round(L * 1000))} µm`
    : L < 100 ? `${L.toFixed(1)} mm`
    : L < 1000 ? `${(L / 10).toFixed(1)} cm`
    : `${(L / 1000).toFixed(2)} m`;
  const g = mm3 * 1.04e-3;
  const massStr = g < 1e-3 ? `${Math.max(1, Math.round(g * 1e6))} µg`
    : g < 1 ? `${(g * 1e3).toFixed(1)} mg`
    : g < 1000 ? `${g.toFixed(1)} g`
    : g < 1e6 ? `${(g / 1e3).toFixed(1)} kg`
    : `${(g / 1e6).toFixed(2)} t`;
  return { lengthStr, massStr, combined: `${lengthStr} (~${massStr})` };
}

export function latinizeEponym(rawName: string, gender: 'm' | 'f' | 'n'): string {
  const cleaned = rawName.trim().toLowerCase().replace(/[^a-z]/g, '').slice(0, 14) || 'darwini';
  if (cleaned.endsWith('i') || cleaned.endsWith('ae')) return cleaned;
  return gender === 'f' ? `${cleaned}ae` : `${cleaned}i`;
}

export interface RawLatentSpecimen {
  ivIdx: number;
  iv: IntervalDef;
  mg: MorphogroupDef;
  subclade: SubcladeDef;
  fm: FormationDef;
  binomial: string;
  gender: 'm' | 'f' | 'n';
  lat: number;
  hemi: 'N' | 'S';
  fad: number;
  lad: number;
  dur: number;
  extinct: boolean;
  fate: string;
  grade: number;
  logV: number;
  logAbund: number;
  rawAxes: [number, number, number, number, number, number];
  tags: ExpressedTag[];
}

const CLADE_MAX_LOGV: Record<string, number> = {
  stromatolite: 7.4,
  radiolarian: 0.9,
  foram_paleo: 2.2,
  foram_modern: 1.8,
  ediacaran: 6.4,
  sponge: 7.6,
  coral_paleo: 7.5,
  coral_modern: 7.8,
  spiriferid: 5.5,
  productid: 5.6,
  bivalve: 8.35,
  gastropod: 7.2,
  ammonoid: 8.75,
  nautiloid: 8.85,
  trilobite_camb: 6.3,
  trilobite_post: 6.3,
  chelicerate: 7.75,
  crinoid: 7.0,
  echinoid: 6.2,
  insect: 4.5,
  placoderm: 9.25,
  chondrichthyes: 10.72,
  osteichthyes: 10.45,
  marine_reptile: 10.92,
  dinosaur: 10.92,
  avialae: 8.75,
  synapsid: 10.35,
  plant: 12.6,
  graptolite: 5.0,
  conodont_agnatha: 6.0,
  bryozoa_ssfs: 6.0,
  fungi_lichen: 11.7,
  amphibian: 8.8,
  turtle_croc: 9.95,
  ichnofossil: 7.8,
};

export function computeRawSpecimen(speciesId: number, gradeOverride?: number): RawLatentSpecimen {
  const rng = randomFor(speciesId, 0x243f6a88);
  const ivIdx = intervalIndexOfId(speciesId);
  const iv = INTERVALS[ivIdx];
  const mgIdx = weightedPick(INTERVAL_MORPH_WEIGHTS[ivIdx], rng);
  const mg = MORPHOGROUPS[mgIdx];

  // Biovolume first (Payne pO2 ceiling + clade biomechanical ceiling + Cope's Rule drift)
  const copeShift = iv.startMa < 540 ? 0.34 * (1 - iv.startMa / 540) : 0;
  const maxCladeLogV = Math.min(iv.maxLogV, CLADE_MAX_LOGV[mg.code] ?? iv.maxLogV);
  const logV = Math.min(maxCladeLogV, gauss(rng, mg.vMu + copeShift, mg.vSd));

  // Compatible formation (Amber strictly requires small adult logV <= 3.5)
  const allFm = FORMATIONS_BY_INTERVAL.get(iv.id) ?? FORMATIONS;
  let compatFm = allFm.filter(f => mg.salinity.includes(f.salinity) && (!f.isAmber || logV <= 3.5));
  if (!compatFm.length) compatFm = allFm.filter(f => !f.isAmber);
  const fm = pick(compatFm, rng);

  // Paleolatitude (Mannion et al. 2014 climate-state LDG)
  const lat = fm.paleoEnv.includes('Reef') ? Math.floor(4 + rng() * 24)
    : iv.climate === 'Icehouse' ? Math.min(80, Math.abs(Math.round(gauss(rng, 0, 22))))
    : iv.climate === 'Hothouse' ? Math.min(82, Math.abs(Math.round(gauss(rng, 32, 15))))
    : Math.floor(4 + rng() * 60);
  const hemi: 'N' | 'S' = rng() < 0.5 ? 'N' : 'S';

  // Taphonomic Grade (0..4) — always consume ug from rng so downstream attributes stay invariant to gradeOverride
  const ug = rng();
  let grade: number;
  if (gradeOverride !== undefined && gradeOverride >= 0 && gradeOverride <= 4) {
    grade = gradeOverride;
  } else if (fm.isAmber) {
    grade = 4;
  } else {
    const lagBoost = fm.isLagerstatte ? 2.6 : 1.0;
    const bstBoost = ivIdx === 3 || ivIdx === 4 ? 1.6 : 1.0;
    const p4 = Math.min(0.055, 0.0014 * lagBoost * bstBoost);
    const p3 = 0.036 * (0.55 + mg.pPres) * (fm.isLagerstatte ? 1.4 : 1.0);
    const p2 = 0.18 * (0.55 + mg.pPres);
    const p1 = 0.39;
    grade = ug < p4 ? 4 : ug < p4 + p3 ? 3 : ug < p4 + p3 + p2 ? 2 : ug < p4 + p3 + p2 + p1 ? 1 : 0;
  }

  // FAD, LAD & Stratigraphic Duration (Jablonski range coupling + Precambrian bradytely + Big 5 truncation + Modern Extant survival!)
  const hiMa = Math.min(iv.startMa - (iv.id === 'modern' ? 0.02 : 0.15), mg.fadMa);
  const loMa = Math.max(iv.endMa, mg.ladMa);
  const minFadFloor = iv.id === 'modern' ? 0.03 : 0.2;
  const fad = Number((loMa + minFadFloor + rng() * Math.max(0.05, hiMa - loMa - minFadFloor)).toFixed(2));

  const pareto = 1 / Math.pow(Math.max(1e-5, rng()), 1 / 1.35);
  const logAbund = (Math.log10(pareto) - 0.3218) - 0.12 * Math.max(0, logV - 4.5) + gauss(rng, 0, 0.22);
  const isPrecamMicro = mg.code === 'stromatolite' && iv.startMa >= 540;
  const effDurMed = isPrecamMicro ? 26.0 : mg.durMed;
  const durSd = isPrecamMicro ? 0.88 : 0.58;
  let dur = Number(Math.exp(Math.log(effDurMed) + 0.44 * logAbund + gauss(rng, 0, durSd)).toFixed(2));
  let extinct = true;
  let lad: number;
  let fate = 'Background Lineage Turnover';

  if (iv.id === 'modern' && mg.ladMa === 0) {
    if (rng() > iv.killProb) {
      extinct = false;
      lad = 0;
      dur = Number(Math.max(0.03, fad).toFixed(2));
      fate = 'Extant Modern Biosphere';
    } else {
      lad = Number(Math.max(0.01, Math.min(fad - 0.01, rng() * 0.12)).toFixed(2));
      dur = Number(Math.max(0.02, fad - lad).toFixed(2));
      fate = `† ${iv.crisis ?? 'Quaternary–Anthropocene Turnover'}`;
    }
  } else {
    if (fad - dur <= loMa) {
      dur = Number(Math.max(0.08, fad - loMa).toFixed(2));
      if (Math.abs(loMa - iv.endMa) < 1.0 && iv.crisis && rng() < iv.killProb) {
        fate = `† ${iv.crisis}`;
      }
    }
    lad = Number(Math.max(0.01, fad - dur).toFixed(2));
  }
  const sizeZ = (logV - mg.vMu) / Math.max(0.5, mg.vSd);

  // Temporally, ecologically & allometrically coupled Subclade + Greco-Latin Binomial on dedicated sub-RNG
  const taxRng = randomFor(speciesId, 0x51a7c9);
  const { subclade, binomial, gender } = synthesizeTaxonIdentity(taxRng, {
    morphogroup: mg.code,
    fadMa: fad,
    salinity: fm.salinity,
    lat,
    hemi,
    sizeZ,
  });

  // Subclade-normalized Evolutionary Adaptation Tags + Mutual Exclusion
  const eligTags = ADAPTATIONS.filter(a =>
    a.fadMa >= fad && a.ladMa <= fad &&
    (a.morphogroups === 'all' || (Array.isArray(a.morphogroups) && a.morphogroups.includes(mg.code))) &&
    (!a.subclades || a.subclades.includes(subclade.id))
  );

  const byExcl = new Map<string, ExpressedTag>();
  const standaloneTags: ExpressedTag[] = [];
  if (eligTags.length > 0) {
    const rCutoff = Math.floor(TOTAL_SPECIES * Math.min(0.5, 1.28 / eligTags.length));
    for (const ad of eligTags) {
      const rawR = rankAtPerm(TAG_PERMS[ad.id], speciesId);
      if (rawR <= rCutoff) {
        // Normalize rank into standard Top-1% R threshold (50,000,000)
        const scaledRank = Math.max(1, Math.round((rawR / rCutoff) * RARITY_META[1].threshold));
        const tier = tierForRank(scaledRank);
        const entry: ExpressedTag = {
          name: ad.name,
          tier,
          tierKey: RARITY_META[tier].key as RarityKey,
          guild: ad.guild,
          rank: scaledRank,
          desc: ad.desc,
        };
        if (ad.exclGroup) {
          const prev = byExcl.get(ad.exclGroup);
          if (!prev || entry.rank < prev.rank) byExcl.set(ad.exclGroup, entry);
        } else {
          standaloneTags.push(entry);
        }
      }
    }
  }
  const tags = [...standaloneTags, ...byExcl.values()];

  // Specimen Taphonomic Signature Tag at Grade 3-4 (uses dedicated sub-RNG so species axes stay stream-aligned)
  const taphRng = randomFor(speciesId, 0x9931c0 + grade);
  if (grade === 4) {
    const sigKey = fm.isAmber ? 'amber'
      : /Pyritic/i.test(fm.lithology) ? 'pyrite'
      : fm.lithStyle === 'siderite' ? 'siderite'
      : fm.lithStyle === 'chert' ? 'chert'
      : ['dinosaur', 'avialae', 'synapsid'].includes(mg.code) ? 'plumage'
      : 'bst';
    const [sName, sDesc] = TAPHONOMIC_SIGNATURES[sigKey];
    const gTier = giftTierOf(speciesId);
    const uTap1 = taphRng();
    const uTap2 = taphRng();
    const tRank = gTier >= 3 && mg.pPres < 0.12
      ? Math.floor(55 + uTap2 * 4400)
      : gTier >= 2 || (!fm.isAmber && mg.pPres < 0.08 && uTap1 < 0.08)
      ? Math.floor(15_000 + uTap2 * 420_000)
      : Math.floor(600_000 + uTap2 * 32_000_000);
    const tTier = tierForRank(tRank);
    tags.push({ name: sName, tier: tTier, tierKey: RARITY_META[tTier].key as RarityKey, guild: 'Taphonomy', rank: tRank, desc: sDesc });
  } else if (grade === 3 && taphRng() < 0.65) {
    const [sName, sDesc] = TAPHONOMIC_SIGNATURES.obrution;
    const tRank = Math.floor(500_001 + taphRng() * 30_000_000);
    tags.push({ name: sName, tier: 1, tierKey: 'R', guild: 'Taphonomy', rank: tRank, desc: sDesc });
  }
  tags.sort((a, b) => a.rank - b.rank);

  // 6 Raw Coupled Paleobiological Latent Values
  const ecospaceRaw = mg.tropMu + 8.5 * sizeZ + gauss(rng, 0, 10.5);
  const miracle = (1 - mg.pPres) * (grade === 4 ? 24 : grade === 3 ? 11 : 0);
  const presRaw = grade * 20 + miracle + gauss(rng, 0, 4.0);
  const edRaw = mg.edMu + (tags.length >= 3 ? 9 : 0) + gauss(rng, 0, 11.5);

  return {
    ivIdx, iv, mg, subclade, fm, binomial, gender, lat, hemi, fad, lad, dur, extinct, fate, grade, logV, logAbund,
    rawAxes: [logV, dur, presRaw, logAbund, ecospaceRaw, edRaw],
    tags,
  };
}

export function buildCuratedSpecimen(speciesId: number, gradeOverride?: number): SpecimenCard {
  const cur = CURATED_BY_ID.get(speciesId)!;
  const iv = INTERVALS.find(x => x.id === cur.intervalId)!;
  const mg = MORPHOGROUPS.find(x => x.code === cur.morphogroup)!;
  const rng = randomFor(speciesId, 0x7711ab);
  const grade = gradeOverride !== undefined ? clamp(gradeOverride, 0, 4) : pick(cur.preferredGrades, rng);
  const durationMyr = Number(Math.max(0.05, cur.fadMa - cur.ladMa).toFixed(2));
  const elem = mg.elements[grade];
  const details = [
    `${cur.lengthDesc} (~${cur.massDesc})`,
    `${durationMyr} Myr (${cur.fadMa}–${cur.ladMa} Ma)`,
    `Gr.${grade} · ${elem}`,
    cur.abundanceDesc,
    cur.ecospace[2],
    cur.meritTier >= 4
      ? 'Iconic Holotype / Transitional'
      : cur.meritTier === 3
      ? 'Landmark Museum Taxon'
      : cur.meritTier === 2
      ? 'Classic Formation Taxon'
      : 'PBDB Index Taxon',
  ];

  // Physical axes (0=Biovolume, 1=Persistence, 2=Preservation) use the EXACT same 5B quantile scale as procedural taxa!
  const isKonservatLith = cur.lithStyle === 'amber' || cur.lithStyle === 'blackShale' || cur.lithStyle === 'chert' || cur.lithStyle === 'siderite' || cur.lithStyle === 'asphalt';
  const lagerBonus =
    grade === 4
      ? 11.2 + (isKonservatLith ? 3.4 : 0) + (cur.meritTier >= 4 && mg.pPres < 0.06 ? 2.4 : 0)
      : grade === 3
      ? 2.8 + (isKonservatLith ? 1.8 : 0)
      : 0;
  const presMiracle = (1 - mg.pPres) * (grade === 4 ? 24 : grade === 3 ? 11 : grade === 2 ? 3 : 0);
  const idJitter = (((speciesId * 2654435761) >>> 0) % 1000) / 1000; // 0.000 .. 0.999
  const curatedPresRaw = grade * 20 + presMiracle + lagerBonus + (idJitter - 0.5) * 2.2;

  const axes: AxisStat[] = AXIS_NAMES.map((ax, i) => {
    let rank: number;
    let sc: number;
    if (i === 0) {
      rank = rankFromQuantiles(0, cur.logV, speciesId);
      sc = scoreForRank(rank);
    } else if (i === 1) {
      rank = rankFromQuantiles(1, durationMyr, speciesId);
      sc = scoreForRank(rank);
    } else if (i === 2) {
      rank = rankFromQuantiles(2, curatedPresRaw, speciesId);
      sc = scoreForRank(rank);
    } else {
      // Semi-quantitative axes (Abundance, Ecospace, Distinctiveness): compress >155 smoothly so UR count stays < 25 (< Top 50 pigeonhole!)
      const bSc = cur.baseScores[i];
      const compressed = bSc > 155 ? 155 + (bSc - 155) * 0.52 : bSc;
      const smoothSc = Math.min(168.5, compressed + (idJitter - 0.5) * 1.1);
      rank = smoothSc >= 100
        ? Math.max(7, Math.round(RARITY_META[1].threshold * Math.pow(10, -(smoothSc - 100) / 10)))
        : Math.max(RARITY_META[1].threshold + 1, Math.round((1 - clamp(smoothSc, 1, 99) / 100) * TOTAL_SPECIES));
      sc = scoreForRank(rank);
    }
    return { key: ax.key, name: ax.name, score: sc, rank, tier: tierForRank(rank), detail: details[i] };
  });

  const tags: ExpressedTag[] = cur.signatureTags.map(([name, tTier, guild], k) => {
    const rank = Math.max(1, Math.floor(RARITY_META[tTier].threshold * (0.28 + k * 0.12)));
    return { name, tier: tTier, tierKey: RARITY_META[tTier].key as RarityKey, guild, rank };
  });

  const targetTier = cur.meritTier;
  const targetLimit = TIER_X_LIMITS[targetTier];
  const prevLimit = targetTier < 4 ? TIER_X_LIMITS[targetTier + 1] : targetLimit * 0.25;
  const rawX = computeCardX(axes, tags);
  const clampedX = clamp(rawX, prevLimit * 1.08, targetLimit * 0.88);
  const { score } = scoreAndTierForX(clampedX);
  const finalScore = clamp(score, [0, 100, 120, 140, 160][targetTier], [99, 119, 139, 159, 178][targetTier]);

  return {
    key: `${speciesId}:${grade}`,
    speciesId,
    grade,
    isCurated: true,
    binomial: cur.binomial,
    commonName: cur.commonName,
    authority: cur.authority,
    extinct: cur.extinct,
    tier: targetTier,
    tierKey: RARITY_META[targetTier].key as RarityKey,
    score: finalScore,
    cardX: clampedX,
    morphogroup: mg.code,
    breadcrumb: CURATED_TAXONOMY[speciesId]?.en ?? mg.breadcrumb,
    art: cur.artOverride ?? mg.art,
    intervalId: iv.id,
    era: iv.era,
    period: iv.name,
    stage: iv.stage,
    icsColor: iv.icsColor,
    fadMa: cur.fadMa,
    ladMa: cur.ladMa,
    durationMyr,
    extinctionFate: cur.extinct ? (iv.crisis && Math.abs(cur.ladMa - iv.endMa) < 1.2 ? `† ${iv.crisis}` : '† Extinct Lineage') : 'Extant Lazarus / Bradytelic',
    paleoLocality: cur.paleoLocality,
    modernOutcrop: cur.modernOutcrop,
    regionIndex: cur.regionIndex,
    regionName: REGIONS[cur.regionIndex],
    lithology: cur.lithology,
    lithStyle: cur.lithStyle,
    mineralogy: cur.mineralogy,
    gradeLabel: GRADE_LABELS[grade],
    specimenElement: elem,
    physicalSize: `${cur.lengthDesc} (~${cur.massDesc})`,
    ecospace: cur.ecospace,
    abundanceLabel: cur.abundanceDesc,
    axes,
    tags,
    vignette: cur.vignette,
  };
}

export function resolveSpecimen(speciesId: number, gradeOverride?: number, eponymOverride?: string): SpecimenCard {
  if (CURATED_BY_ID.has(speciesId)) {
    return buildCuratedSpecimen(speciesId, gradeOverride);
  }
  const raw = computeRawSpecimen(speciesId, gradeOverride);
  const { iv, mg, fm, lat, hemi, fad, lad, dur, fate, grade, logV, tags } = raw;
  const phys = formatPhysicalSize(logV, mg.cVol);
  const elem = mg.elements[grade];

  let binomial = raw.binomial;
  if (eponymOverride) {
    const genus = binomial.split(' ')[0];
    binomial = `${genus} ${latinizeEponym(eponymOverride, raw.gender)}`;
  }

  // Convert raw axes to calibrated population ranks
  const ranks = raw.rawAxes.map((v, i) => rankFromQuantiles(i, v, speciesId));

  // Apply Gifted Block overrides ONLY to ecological/evolutionary axes (3=Abundance, 4=Ecospace, 5=Distinctiveness) & tags
  // so observable physical axes (0=Biovolume, 1=Persistence, 2=Preservation) NEVER contradict displayed size, Myr, or grade!
  const giftTier = giftTierOf(speciesId);
  if (giftTier >= 1) {
    const gRng = randomFor(speciesId, 0x91f600 + giftTier);
    const boostCount = giftTier >= 3 ? 3 : 2;
    const indices = [3, 4, 5].sort(() => gRng() - 0.5).slice(0, boostCount);
    const tierMaxRank = RARITY_META[giftTier].threshold;
    for (const ix of indices) {
      const giftedRank = Math.max(8, Math.floor((0.12 + gRng() * 0.72) * tierMaxRank));
      ranks[ix] = Math.min(ranks[ix], giftedRank);
    }
    if (giftTier >= 2 && tags.length === 0) {
      // Ensure gifted SR+ lineages express at least one signature adaptation if eligible
      const elig = ADAPTATIONS.filter(
        a =>
          a.fadMa >= fad &&
          a.ladMa <= fad &&
          Array.isArray(a.morphogroups) &&
          a.morphogroups.includes(mg.code) &&
          (!a.subclades || a.subclades.includes(raw.subclade.id))
      );
      if (elig.length > 0) {
        const chosen = pick(elig, gRng);
        const rTag = Math.max(1, Math.floor((0.1 + gRng() * 0.6) * RARITY_META[giftTier].threshold));
        const tT = tierForRank(rTag);
        tags.push({ name: chosen.name, tier: tT, tierKey: RARITY_META[tT].key as RarityKey, guild: chosen.guild, rank: rTag, desc: chosen.desc });
      }
    }
  }

  const abundScorePreview = scoreForRank(ranks[3]);
  const abundDesc = abundScorePreview < 55 ? 'Single-Basin Endemic'
    : abundScorePreview < 88 ? 'Regional Province'
    : abundScorePreview < 120 ? 'Multi-Basin Marker'
    : 'Cosmopolitan Zone Taxon';

  const details = [
    phys.combined,
    `${dur} Myr (${fad}–${lad === 0 ? 'Present' : `${lad} Ma`})`,
    `Gr.${grade} · ${elem}`,
    abundDesc,
    mg.ecospace[2],
    scoreForRank(ranks[5]) >= 115 ? 'Stem / Relict Bauplan' : 'Crown Radiation',
  ];

  const axes: AxisStat[] = AXIS_NAMES.map((ax, i) => ({
    key: ax.key,
    name: ax.name,
    rank: ranks[i],
    score: scoreForRank(ranks[i]),
    tier: tierForRank(ranks[i]),
    detail: details[i],
  }));

  let cardX = computeCardX(axes, tags);
  // Ensure gifted tier hits at least its own rarity band
  if (giftTier >= 1 && cardX > TIER_X_LIMITS[giftTier]) {
    const loLim = giftTier < 4 ? TIER_X_LIMITS[giftTier + 1] : TIER_X_LIMITS[4] * 0.25;
    cardX = loLim + (TIER_X_LIMITS[giftTier] - loLim) * (0.25 + randomFor(speciesId, 0x33c1)() * 0.65);
  }

  const { score, tier } = scoreAndTierForX(cardX);

  // Sedimentologically accurate burial / living-biosphere vignette
  const isMarine = fm.salinity === 'marine' || fm.salinity === 'brackish';
  let vignette: string;
  if (!raw.extinct) {
    vignette = fm.isAmber
      ? `Encased in Quaternary subfossil copal resin within the ${fm.paleoEnv.toLowerCase()} (${lat}°${hemi}) while conspecific populations continue to thrive in the living biosphere today.`
      : `Recorded in Late Quaternary ${fm.lithology.toLowerCase()} across the ${fm.paleoEnv.toLowerCase()} (${lat}°${hemi}), bridging Pleistocene glacial cycles into the modern living biosphere.`;
  } else if (fm.isAmber) {
    vignette = `Mired in warm resin seeping down a tree trunk in the ${fm.paleoEnv.toLowerCase()}; polymerized terpenes sealed delicate cuticular structures in three dimensions.`;
  } else if (grade === 4) {
    vignette = `Carried below the anoxic chemocline of the ${fm.paleoEnv.toLowerCase()}; rapid authigenic mineralization replicated soft anatomy before scavengers arrived.`;
  } else if (grade === 3) {
    vignette = `Blanketed instantaneously by ${isMarine ? 'a distal storm tempestite' : 'overbank flood silt and volcanic ash'} across the ${fm.paleoEnv.toLowerCase()} (${lat}°${hemi}), locking the skeleton in life articulation.`;
  } else if (fate.startsWith('†')) {
    vignette = `Deposited in ${fm.lithology.toLowerCase()} near ${lat}°${hemi} during the final millennia before the ${iv.crisis}; overlying strata mark an abrupt post-crisis turnover.`;
  } else if (grade <= 1) {
    vignette = `${isMarine ? 'Winnowed by bottom currents' : 'Transported by seasonal streamwash'} across the ${fm.paleoEnv.toLowerCase()} (${lat}°${hemi}) until this ${elem.toLowerCase()} settled into ${fm.lithology.toLowerCase()}.`;
  } else {
    vignette = `Entombed in ${fm.lithology.toLowerCase()} within the ${fm.paleoEnv.toLowerCase()} (${lat}°${hemi}), where early pore-water cementation stabilized a crisp ${elem.toLowerCase()}.`;
  }

  return {
    key: `${speciesId}:${grade}`,
    speciesId,
    grade,
    isCurated: false,
    isEponymous: Boolean(eponymOverride),
    binomial,
    commonName: buildProceduralCommonNameEn(iv.name, raw.subclade, mg.code, eponymOverride),
    authority: eponymOverride ? `sp. nov. (Named for ${eponymOverride})` : !raw.extinct ? 'recens (Extant Lineage)' : 'gen. et sp. indet.',
    extinct: raw.extinct,
    tier,
    tierKey: RARITY_META[tier].key as RarityKey,
    score,
    cardX,
    morphogroup: mg.code,
    subcladeId: raw.subclade.id,
    breadcrumb: raw.subclade.breadcrumbEn,
    art: raw.subclade.artOverride ?? mg.art,
    intervalId: iv.id,
    era: iv.era,
    period: iv.name,
    stage: iv.stage,
    icsColor: iv.icsColor,
    fadMa: fad,
    ladMa: lad,
    durationMyr: dur,
    extinctionFate: fate,
    paleoLocality: `${fm.paleoEnv} · ${lat}°${hemi} (${iv.climate})`,
    modernOutcrop: fm.modernOutcrop,
    regionIndex: fm.regionIndex,
    regionName: REGIONS[fm.regionIndex],
    lithology: fm.lithology,
    lithStyle: fm.lithStyle,
    mineralogy: mg.mineralogy,
    gradeLabel: GRADE_LABELS[grade],
    specimenElement: elem,
    physicalSize: phys.combined,
    ecospace: mg.ecospace,
    abundanceLabel: abundDesc,
    axes,
    tags,
    vignette,
  };
}

export function loadSpecimenByKey(key: string, eponymMap?: Record<string, string>): SpecimenCard | null {
  const [idStr, grStr] = String(key).split(':');
  const id = Number(idStr);
  const gr = Number(grStr);
  if (!Number.isSafeInteger(id) || id < 1 || id > TOTAL_SPECIES || !Number.isInteger(gr) || gr < 0 || gr > 4) {
    return null;
  }
  return resolveSpecimen(id, gr, eponymMap?.[key]);
}
