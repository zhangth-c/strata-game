import fs from 'node:fs';
import path from 'node:path';
import { INTERVALS, REGION_EPOCH_WEIGHTS, REGIONS, TOTAL_SPECIES } from '../src/data/epochs.ts';
import { computeCardX, computeRawSpecimen } from '../src/engine/generator.ts';
import { randomFor } from '../src/engine/bigintRNG.ts';

const N_SAMPLES = 120_000;
const BODY_KNOTS = 256; // 256 knots spanning 0.00 .. 0.9900 (scores 1..100, rank 5B down to 50M)
const rng = randomFor(20261203, 0x99aa11);

console.log(`Simulating ${N_SAMPLES.toLocaleString()} outcrop-weighted specimens across 5,000,000,000 IDs...`);

const rawCols: number[][] = [[], [], [], [], [], []];
const sampleMeta: { rawAxes: number[]; tags: { tier: any; rank: number }[]; id: number }[] = [];

let accepted = 0;
let trials = 0;
while (accepted < N_SAMPLES) {
  trials++;
  const id = Math.floor(rng() * TOTAL_SPECIES) + 1;
  const raw = computeRawSpecimen(id);
  // Taphonomic outcrop preservation acceptance (Foote & Sepkoski 1999)
  if (rng() > raw.mg.pPres / 0.74) continue;
  accepted++;
  for (let i = 0; i < 6; i++) {
    rawCols[i].push(raw.rawAxes[i]);
  }
  sampleMeta.push({ rawAxes: raw.rawAxes, tags: raw.tags, id });
}

console.log(`Outcrop taphonomic acceptance rate: ${((accepted / trials) * 100).toFixed(1)}%`);

const sortedCols = rawCols.map(col => [...col].sort((a, b) => a - b));

// Body quantiles: 256 strictly non-decreasing knots spanning CDF 0.00 -> 0.99 (Rank 5B -> 50M)
const quantiles = sortedCols.map(sorted =>
  Array.from({ length: BODY_KNOTS }, (_, k) => {
    const cdf = (k / (BODY_KNOTS - 1)) * 0.99;
    const idx = Math.min(N_SAMPLES - 1, Math.round(cdf * (N_SAMPLES - 1)));
    return Number(sorted[idx].toFixed(4));
  })
);

// 17 Log-Rank Tail Knots for Top 1% (scores 100, 105, 110, ..., 170, 174, 177 -> Rank 50M down to Rank 1)
// Axes 0 (Biovolume logV), 1 (Persistence Myr), and 2 (Preservation) are anchored to true Earth biosphere ceilings!
function buildTailKnots(axisIdx: number, q99: number, sorted: number[]): number[] {
  if (axisIdx === 0) {
    // Biovolume log10(mm^3): q99 (~8.85, ~750 kg) -> 14.30 (clonal forest ceiling)
    const raw = [q99, 9.18, 9.48, 9.76, 10.0, 10.22, 10.42, 10.58, 10.74, 10.9, 11.06, 11.24, 11.55, 11.98, 12.48, 13.3, 14.3];
    for (let i = 1; i < raw.length; i++) raw[i] = Math.max(raw[i], Number((raw[i - 1] + 0.08).toFixed(4)));
    return raw.map(v => Number(v.toFixed(4)));
  }
  if (axisIdx === 1) {
    // Persistence (Myr): q99 (~13.8 Myr) -> 1250 Myr (Proterozoic acritarch/stromatolite ceiling)
    const raw = [q99, 19.0, 26.0, 35.0, 46.0, 60.0, 78.0, 105.0, 142.0, 192.0, 260.0, 350.0, 465.0, 610.0, 795.0, 990.0, 1250.0];
    for (let i = 1; i < raw.length; i++) raw[i] = Math.max(raw[i], Number((raw[i - 1] + 2.0).toFixed(4)));
    return raw.map(v => Number(v.toFixed(4)));
  }
  if (axisIdx === 2) {
    // Preservation raw: q99 (~87.9, Grade 4 mineralized) -> 118.5 (unmineralized G4 cellular Lagerstatte ceiling)
    const raw = [q99, 89.8, 91.6, 93.4, 95.2, 97.0, 98.8, 100.6, 102.4, 104.2, 106.0, 107.8, 109.6, 111.5, 113.5, 115.8, 118.5];
    for (let i = 1; i < raw.length; i++) raw[i] = Math.max(raw[i], Number((raw[i - 1] + 0.8).toFixed(4)));
    return raw.map(v => Number(v.toFixed(4)));
  }
  // Axes 3 (Abundance), 4 (Ecospace), 5 (Distinctiveness): empirical upper quantiles + smooth Gaussian/Pareto tail extrapolation
  const q995 = sorted[Math.floor(0.995 * (N_SAMPLES - 1))];
  const q999 = sorted[Math.floor(0.999 * (N_SAMPLES - 1))];
  const q9998 = sorted[Math.floor(0.9998 * (N_SAMPLES - 1))];
  const step = Math.max(0.06, (q9998 - q99) / 3.8);
  const knots = [q99];
  for (let s = 1; s <= 16; s++) {
    let target: number;
    if (s === 1) target = (q99 + q995) * 0.5;
    else if (s === 2) target = q999;
    else if (s === 3) target = q9998;
    else target = q9998 + (s - 3) * step * 0.58;
    knots.push(Number(Math.max(knots[s - 1] + step * 0.18, target).toFixed(4)));
  }
  return knots.map(v => Number(v.toFixed(4)));
}

const tailKnots = sortedCols.map((sorted, i) => buildTailKnots(i, quantiles[i][BODY_KNOTS - 1], sorted));

const TAIL_LOG10_RANKS = [
  7.69897, 7.2, 6.69897, 6.2, 5.69897, 5.2, 4.69897, 4.2,
  3.69897, 3.2, 2.69897, 2.2, 1.69897, 1.2, 0.69897, 0.30103, 0.0,
];

function calibratedRank(i: number, val: number): number {
  const q = quantiles[i];
  const tk = tailKnots[i];
  const m = q.length - 1;
  if (val <= q[0]) return TOTAL_SPECIES;
  if (val <= q[m]) {
    let lo = 0, hi = m;
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1;
      if (q[mid] <= val) lo = mid;
      else hi = mid;
    }
    const frac = (val - q[lo]) / Math.max(1e-9, q[hi] - q[lo]);
    const cdf = ((lo + frac) / m) * 0.99;
    return Math.max(50_000_000, Math.round((1 - cdf) * TOTAL_SPECIES));
  }
  const tm = tk.length - 1;
  if (val >= tk[tm]) return 1;
  let lo = 0, hi = tm;
  while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (tk[mid] <= val) lo = mid;
    else hi = mid;
  }
  const frac = (val - tk[lo]) / Math.max(1e-9, tk[hi] - tk[lo]);
  const logR = TAIL_LOG10_RANKS[lo] + frac * (TAIL_LOG10_RANKS[hi] - TAIL_LOG10_RANKS[lo]);
  return Math.max(1, Math.round(Math.pow(10, logR)));
}

// Compute empirical cardX distribution using exact calibratedRank
const xs: number[] = [];
for (const item of sampleMeta) {
  const axes = item.rawAxes.map((v, i) => ({ rank: calibratedRank(i, v) }));
  xs.push(computeCardX(axes, item.tags));
}
xs.sort((a, b) => a - b);

// Natural R threshold (0.8% natural R + ~0.7% gifted R => ~1.5% R in pool)
const scoreA = Number(xs[Math.floor(0.0085 * N_SAMPLES)].toFixed(2));
const urCeiling = 22_000;
const scoreQ = Number(Math.pow(urCeiling / scoreA, 1 / 6).toFixed(8));

// 99 N_SCORE_X knots dividing ordinary N draws (> scoreA) into 1% score buckets (1..99)
const nOnly = xs.filter(x => x > scoreA); // sorted ascending (best to worst)
// N_SCORE_X[s - 1] is the X threshold for score >= s (s = 1..99): s=99 is closest to scoreA, s=1 is worst 99th pct!
const nScoreX = Array.from({ length: 99 }, (_, i) => {
  const s = i + 1; // score 1..99
  const shareBetter = (100 - s) / 100; // s=99 -> top 1% of N; s=1 -> top 99% of N
  const idx = Math.min(nOnly.length - 1, Math.floor(shareBetter * nOnly.length));
  return Math.round(nOnly[idx]);
});

// Spatiotemporal Bayes Rejection Matrix (13 intervals x 10 regions)
const geoAccept: number[][] = INTERVALS.map((_, ti) => {
  const rowSum = REGION_EPOCH_WEIGHTS[ti].reduce((a, b) => a + b, 0);
  return REGIONS.map((__, ri) => REGION_EPOCH_WEIGHTS[ti][ri] / rowSum);
});
for (let ri = 0; ri < REGIONS.length; ri++) {
  const maxP = Math.max(...geoAccept.map(row => row[ri]));
  for (let ti = 0; ti < INTERVALS.length; ti++) {
    geoAccept[ti][ri] = Number((geoAccept[ti][ri] / maxP).toFixed(5));
  }
}

const outCode = `// Auto-generated by scripts/calibrate_quantiles.ts from ${N_SAMPLES.toLocaleString()} simulated specimens
export const ATTRIBUTE_QUANTILES: number[][] = ${JSON.stringify(quantiles)};

export const ATTRIBUTE_TAIL_KNOTS: number[][] = ${JSON.stringify(tailKnots)};

export const SCORE_A = ${scoreA};
export const SCORE_Q = ${scoreQ};

export const N_SCORE_X: number[] = ${JSON.stringify(nScoreX)};

export const GEOGRAPHY_ACCEPT: number[][] = ${JSON.stringify(geoAccept)};
`;

const targetPath = path.resolve('src/data/calibration.ts');
fs.writeFileSync(targetPath, outCode, 'utf8');
console.log(`Wrote calibrated tables to ${targetPath} (SCORE_A=${scoreA}, SCORE_Q=${scoreQ})`);
