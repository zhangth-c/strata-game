import type { LithStyle, RarityTier } from '../data/types.ts';
import { randomFor } from '../engine/bigintRNG.ts';

// 80x80 Crisp Pixel-Art Rock Nodule Renderer with Crack Progress (0..1)
const NW = 80;
const NH = 80;

type RGB = [number, number, number];

const NODULE_COLORS: Record<LithStyle | 'geode', { dark: RGB; mid: RGB; light: RGB; vein: RGB }> = {
  limestone:  { dark:[68,65,58], mid:[116,111,100], light:[166,160,145], vein:[220,214,198] },
  blackShale: { dark:[18,22,32], mid:[38,45,62], light:[68,78,102], vein:[230,192,78] },
  siderite:   { dark:[62,26,20], mid:[118,52,38], light:[172,92,68], vein:[228,176,142] },
  sandstone:  { dark:[92,50,32], mid:[148,86,54], light:[198,132,88], vein:[238,196,148] },
  amber:      { dark:[96,38,6], mid:[196,98,12], light:[250,178,32], vein:[255,240,148] },
  chert:      { dark:[28,44,48], mid:[56,82,88], light:[96,134,140], vein:[196,98,76] },
  chalk:      { dark:[122,116,102], mid:[182,175,158], light:[224,218,202], vein:[96,82,66] },
  coal:       { dark:[14,14,18], mid:[32,32,38], light:[58,60,68], vein:[112,158,96] },
  asphalt:    { dark:[18,16,16], mid:[42,36,34], light:[76,66,60], vein:[108,164,208] },
  geode:      { dark:[46,28,68], mid:[88,52,134], light:[148,98,212], vein:[252,216,92] },
};

const GLOW_BY_TIER: Record<RarityTier, RGB> = {
  0: [215, 224, 238],
  1: [72, 152, 255],
  2: [184, 112, 255],
  3: [255, 186, 56],
  4: [255, 92, 182],
};

const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export function paintPixelNodule(
  canvas: HTMLCanvasElement,
  style: LithStyle | 'geode',
  seed: number,
  crackProgress = 0, // 0 = intact, 0..0.85 = glowing fracture, 0.85..1.0 = splitting halves
  glowTier: RarityTier = 0,
  tick = 0,
  halfFilter: 'both' | 'left' | 'right' = 'both'
): void {
  canvas.width = NW;
  canvas.height = NH;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;

  const img = ctx.createImageData(NW, NH);
  const d = img.data;
  const rng = randomFor(seed, 0x71a2c);
  const pal = NODULE_COLORS[style] ?? NODULE_COLORS.limestone;
  const glow: RGB =
    glowTier === 4 && tick > 0
      ? tick % 3 === 0
        ? [255, 92, 182]
        : tick % 3 === 1
        ? [253, 224, 71]
        : [34, 211, 238]
      : GLOW_BY_TIER[glowTier];

  const radii = Array.from({ length: 18 }, () => 0.78 + rng() * 0.22);
  const splitSep = halfFilter !== 'both' ? 0 : crackProgress > 0.75 ? Math.round(((crackProgress - 0.75) / 0.25) * 9) : 0;

  // Jagged diagonal main fracture line x(y)
  const crackXAt = (y: number) =>
    Math.round(NW * 0.5 + Math.sin(y * 0.24 + seed) * 4 + ((y - NH * 0.5) * 0.18));

  // Secondary branching fractures for SSR (tier 3) & UR (tier 4) climax!
  const branch1YAt = (x: number) =>
    Math.round(NH * 0.42 + (x - NW * 0.5) * 0.45 + Math.sin(x * 0.31 + seed) * 2.5);
  const branch2YAt = (x: number) =>
    Math.round(NH * 0.62 - (x - NW * 0.5) * 0.38 + Math.cos(x * 0.27 + seed) * 2.5);

  for (let y = 4; y < NH - 4; y++) {
    const cxFracture = crackXAt(y);
    for (let x = 4; x < NW - 4; x++) {
      if (halfFilter === 'left' && x > cxFracture) continue;
      if (halfFilter === 'right' && x <= cxFracture) continue;

      // Shift left/right halves apart during split climax
      const srcX = splitSep > 0 ? (x < cxFracture ? x + splitSep : x - splitSep) : x;
      const dx = (srcX - NW * 0.5) / 31;
      const dy = (y - NH * 0.5) / 28;
      const ang = ((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * radii.length;
      const i0 = Math.floor(ang) % radii.length;
      const i1 = (i0 + 1) % radii.length;
      const lim = radii[i0] + (radii[i1] - radii[i0]) * (ang - Math.floor(ang));
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > lim) continue;
      if (splitSep > 0 && Math.abs(x - cxFracture) < splitSep) continue;

      const bayer = BAYER[y & 3][srcX & 3] / 16;
      const lightDot = (-dx * 0.6 - dy * 0.7 + 0.55) + Math.sin(srcX * 0.28 + y * 0.19) * 0.12;

      let rgb: RGB;
      if (dist > lim - 0.08) {
        rgb = dx + dy < -0.1 ? pal.light : pal.dark;
      } else if (style === 'geode' && dist < 0.42) {
        // Sparkling crystal vug heart on Geode nodules!
        rgb = (srcX + y + tick) % 5 === 0 ? [255, 250, 210] : pal.vein;
      } else if (Math.abs(Math.sin(srcX * 0.16 - y * 0.22 + seed)) < 0.055) {
        rgb = pal.vein;
      } else if (lightDot > 0.65 + (bayer - 0.5) * 0.3) {
        rgb = pal.light;
      } else if (lightDot > 0.32 + (bayer - 0.5) * 0.3) {
        rgb = pal.mid;
      } else {
        rgb = pal.dark;
      }

      // Glowing fracture seam as the player hammers/swipes the nodule
      if (crackProgress > 0) {
        const crackReachY = 8 + Math.min(1, crackProgress) * (NH - 12);
        const distToSeam = Math.abs(x - cxFracture);
        const seamWidth = glowTier >= 3 && crackProgress > 0.45 ? 3 : 2;
        if (y <= crackReachY && distToSeam <= seamWidth) {
          rgb = distToSeam === 0 ? [255, 255, 255] : glow;
        } else if (glowTier >= 3 && crackProgress > 0.32 && halfFilter === 'both') {
          // Glowing lateral spiderweb cracks for SSR / UR!
          const reachBranch = (crackProgress - 0.32) / 0.68;
          const maxBranchDx = 6 + reachBranch * 22;
          if (x < cxFracture && cxFracture - x <= maxBranchDx && Math.abs(y - branch1YAt(x)) <= 1) {
            rgb = Math.abs(y - branch1YAt(x)) === 0 ? [255, 255, 255] : glow;
          } else if (x > cxFracture && x - cxFracture <= maxBranchDx && Math.abs(y - branch2YAt(x)) <= 1) {
            rgb = Math.abs(y - branch2YAt(x)) === 0 ? [255, 255, 255] : glow;
          } else if (glowTier === 4 && crackProgress > 0.55) {
            // Extra upper-right & lower-left prismatic veins on UR!
            const b3 = Math.round(NH * 0.34 - (x - NW * 0.5) * 0.42);
            if (x > cxFracture && x - cxFracture <= maxBranchDx * 0.85 && Math.abs(y - b3) <= 1) {
              rgb = [255, 255, 255];
            }
          }
        }
      }

      // Glowing rim along broken inner edge when rendered as split halves
      if (halfFilter === 'left' && cxFracture - x <= 2) {
        rgb = cxFracture - x === 0 ? [255, 255, 255] : glow;
      } else if (halfFilter === 'right' && x - cxFracture <= 2) {
        rgb = x - cxFracture === 0 ? [255, 255, 255] : glow;
      }

      const o = (y * NW + x) * 4;
      d[o] = rgb[0];
      d[o + 1] = rgb[1];
      d[o + 2] = rgb[2];
      d[o + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
}
