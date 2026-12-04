import fs from 'node:fs';
import path from 'node:path';
import { INTERVALS, REGION_EPOCH_WEIGHTS, REGIONS, TOTAL_SPECIES } from '../src/data/epochs.ts';
import { computeCardX, computeRawSpecimen } from '../src/engine/generator.ts';
import { randomFor } from '../src/engine/bigintRNG.ts';

const N_SAMPLES = 360_000;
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

const TAIL_LOG10_RANKS = [
  7.69897, 7.2, 6.69897, 6.2, 5.69897, 5.2, 4.69897, 4.2,
  3.69897, 3.2, 2.69897, 2.2, 1.69897, 1.2, 0.69897, 0.30103, 0.0,
];

// Physical absolute ceilings at Rank #1 (1 in 5,000,000,000) for each axis
const AXIS_CEILINGS = [
  13.8,   // Axis 0: Biovolume log10(mm^3) (~6,500-tonne clonal tree ceiling; Giant Sequoia 12.28 -> Top ~6-12 / 5B)
  1150.0, // Axis 1: Persistence Myr (Archean-Proterozoic microbial ceiling; Valeria 800 Myr -> Top ~5-8 / 5B, Latimeria 72 Myr -> ~SR)
  119.5,  // Axis 2: Preservation raw (Unmineralized G4 cellular Lagerstatte ceiling)
  4.9,    // Axis 3: Abundance log10
  152.0,  // Axis 4: Ecospace
  134.0,  // Axis 5: Distinctiveness
];

// Purely empirical order-statistic knots for Knots 0..6 (Rank 50M down to Rank 50k, covering 99.999% of the 5B pool!)
// followed by smooth monotone extreme-value continuation from Rank 50k -> Rank 1 physical ceiling!
function buildTailKnots(axisIdx: number, q99: number, sorted: number[]): number[] {
  const knots: number[] = [q99];
  // Knots 1..6 have survival p = 10^logR / 5e9 >= 1e-5 => >= 3.6 samples in N=360,000!
  for (let k = 1; k <= 6; k++) {
    const surv = Math.pow(10, TAIL_LOG10_RANKS[k]) / TOTAL_SPECIES;
    const cdf = 1 - surv;
    const exactPos = cdf * (N_SAMPLES - 1);
    const i0 = Math.min(N_SAMPLES - 1, Math.floor(exactPos));
    const i1 = Math.min(N_SAMPLES - 1, i0 + 1);
    const empVal = sorted[i0] + (exactPos - i0) * (sorted[i1] - sorted[i0]);
    knots.push(empVal);
  }

  // Enforce strict monotonicity on empirical knots 0..6
  const minEps = axisIdx === 1 ? 0.5 : 0.02;
  for (let k = 1; k <= 6; k++) {
    if (knots[k] <= knots[k - 1] + minEps) {
      knots[k] = knots[k - 1] + minEps;
    }
  }

  // Smooth concave/linear continuation from Knot 6 (Rank 50,000, score 130) to Knot 16 (Rank 1, score 177)
  const v6 = knots[6];
  const slope46 = Math.max(minEps, (knots[6] - knots[4]) / 2); // empirical step per 0.5-decade in upper SR
  const ceiling = Math.max(v6 + slope46 * 6.5, AXIS_CEILINGS[axisIdx]);

  for (let k = 7; k <= 16; k++) {
    const t = (k - 6) / 10; // 0.1 .. 1.0
    // Blend initial empirical slope smoothly into physical ceiling
    const tangentPred = v6 + slope46 * (k - 6);
    const ceilPred = v6 + (ceiling - v6) * Math.pow(t, axisIdx === 1 ? 1.45 : 0.92);
    const blended = (1 - t) * Math.min(tangentPred, ceilPred * 1.08) + t * ceilPred;
    knots.push(Math.max(knots[k - 1] + minEps, blended));
  }

  return knots.map(v => Number(v.toFixed(4)));
}

const tailKnots = sortedCols.map((sorted, i) => buildTailKnots(i, quantiles[i][BODY_KNOTS - 1], sorted));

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
