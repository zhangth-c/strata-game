import { TOTAL_BIG, TOTAL_SPECIES } from '../data/epochs.ts';
import type { RarityTier } from '../data/types.ts';

// Deterministic seeded PRNG (0..1) keyed by (speciesId, salt)
export function randomFor(id: number, salt = 0): () => number {
  const mix = (seed: number): number => {
    let x = Math.imul(seed ^ (seed >>> 16), 0x21f0aaad);
    x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
    return x ^ (x >>> 15);
  };
  const lo = id | 0;
  const hi = Math.floor(id / 4294967296) | 0;
  let a = mix(lo ^ salt);
  let b = mix(hi ^ salt ^ 0x85ebca6b);
  let c = mix(lo ^ 0x9e3779b9);
  let d = mix(hi ^ 0x6d2b79f5);

  return () => {
    a |= 0; b |= 0; c |= 0; d |= 0;
    const t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    const res = (t + d) | 0;
    c = (c + res) | 0;
    return (res >>> 0) / 4294967296;
  };
}

export function gauss(rng: () => number, mu = 0, sd = 1): number {
  const u = Math.max(1e-7, rng());
  const v = rng();
  return mu + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function pick<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)];
}

export function weightedPick<T>(items: readonly [number, T][], rng: () => number): T {
  const total = items.reduce((s, [w]) => s + w, 0);
  let r = rng() * total;
  for (const [w, item] of items) {
    r -= w;
    if (r <= 0) return item;
  }
  return items[items.length - 1][1];
}

export const clamp = (val: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, val));

// Extended Euclidean Algorithm for modular inverse mod TOTAL_BIG (5,000,000,000n)
// Valid multipliers must be coprime to 5e9 (i.e. odd and not divisible by 5).
export function inverseModTotal(multiplier: bigint): bigint {
  let coeff = 0n;
  let nextCoeff = 1n;
  let div = TOTAL_BIG;
  let nextDiv = ((multiplier % TOTAL_BIG) + TOTAL_BIG) % TOTAL_BIG;
  while (nextDiv !== 0n) {
    const q = div / nextDiv;
    [div, nextDiv] = [nextDiv, div - q * nextDiv];
    [coeff, nextCoeff] = [nextCoeff, coeff - q * nextCoeff];
  }
  return ((coeff % TOTAL_BIG) + TOTAL_BIG) % TOTAL_BIG;
}

export function makeCoprimeMultiplier(seed: number): { mult: bigint; offset: bigint; inv: bigint } {
  const rng = randomFor(seed, 0x6b55193d);
  let m = 2 * Math.floor(rng() * (TOTAL_SPECIES / 2)) + 1;
  if (m % 5 === 0) m += 2;
  const mult = BigInt(m);
  const offset = BigInt(Math.floor(rng() * TOTAL_SPECIES));
  return { mult, offset, inv: inverseModTotal(mult) };
}

// 1-indexed bijective rank in 1..5,000,000,000
export function rankAtPerm(perm: { mult: bigint; offset: bigint }, speciesId: number): number {
  const idx = BigInt(speciesId - 1);
  return Number((perm.mult * idx + perm.offset) % TOTAL_BIG) + 1;
}

// Invert target rank (1..5e9) back to speciesId in O(1)
export function speciesIdForRank(perm: { offset: bigint; inv: bigint }, rank: number): number {
  const r0 = BigInt(Math.max(0, Math.min(TOTAL_SPECIES - 1, rank - 1)));
  const diff = ((r0 - perm.offset) % TOTAL_BIG + TOTAL_BIG) % TOTAL_BIG;
  const idx = (diff * perm.inv) % TOTAL_BIG;
  return Number(idx) + 1;
}

// Bijective Gifted Lineage Blocks over 5,000,000,000 species
// Represents undiscovered evolutionary marvels scattered across deep time
export const GIFT_MULT = 2_654_435_761n; // odd, % 5 === 1 => gcd(GIFT_MULT, 5e9) === 1
export const GIFT_OFFSET = 19_937n;
export const GIFT_INV = inverseModTotal(GIFT_MULT);

// [tier, startSlot, slotCount]
export const GIFT_BLOCKS: readonly [RarityTier, number, number][] = [
  [4, 0, 2_500],              // 2,500 undiscovered UR marvels
  [3, 2_500, 50_000],         // 50,000 undiscovered SSR lineages
  [2, 52_500, 1_500_000],     // 1.5M SR lineages
  [1, 1_552_500, 35_000_000], // 35M R lineages
];

export function giftSlotOf(speciesId: number): number {
  const idx = BigInt(speciesId - 1);
  return Number((GIFT_MULT * idx + GIFT_OFFSET) % TOTAL_BIG);
}

export function giftTierOf(speciesId: number): RarityTier {
  const slot = giftSlotOf(speciesId);
  for (const [tier, start, count] of GIFT_BLOCKS) {
    if (slot >= start && slot < start + count) return tier;
  }
  return 0;
}

// O(1) inverse jump into a gifted tier block for u in [0, 1)
export function speciesIdInGiftBlock(tier: RarityTier, u: number): number {
  const block = GIFT_BLOCKS.find(([t]) => t === tier);
  if (!block) {
    return Math.floor(u * TOTAL_SPECIES) + 1;
  }
  const [, start, count] = block;
  const slot = BigInt(start + Math.min(count - 1, Math.floor(u * count)));
  const diff = ((slot - GIFT_OFFSET) % TOTAL_BIG + TOTAL_BIG) % TOTAL_BIG;
  const idx = (diff * GIFT_INV) % TOTAL_BIG;
  return Number(idx) + 1;
}

export function cryptoUniform(): number {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] / 4294967296;
  }
  return Math.random();
}
