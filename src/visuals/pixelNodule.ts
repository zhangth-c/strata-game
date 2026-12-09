import type { LithStyle, RarityTier } from '../data/types.ts';
import type { BedrockVariationKind } from '../engine/bedrockCracking.ts';
import { randomFor } from '../engine/bigintRNG.ts';

// 80x80 Crisp Pixel-Art Rock Nodule Renderer with 6 Geological Cleavage Variations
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

const CORTEX_RIND_COLORS = {
  dark: [84, 52, 34] as RGB,
  mid: [136, 88, 56] as RGB,
  light: [184, 132, 92] as RGB,
};

const FROSTED_AMBER_RIND = {
  dark: [112, 74, 38] as RGB,
  mid: [164, 118, 66] as RGB,
  light: [208, 166, 108] as RGB,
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

export interface PaintNoduleExtraOpts {
  variation?: BedrockVariationKind;
  seamAngleRad?: number;
  rindBroken?: boolean;
  xrayHint?: boolean;
}

export function paintPixelNodule(
  canvas: HTMLCanvasElement,
  style: LithStyle | 'geode',
  seed: number,
  crackProgress = 0, // 0 = intact, 0..0.85 = glowing fracture, 0.85..1.0 = splitting halves
  glowTier: RarityTier = 0,
  tick = 0,
  halfFilter: 'both' | 'left' | 'right' = 'both',
  extra?: PaintNoduleExtraOpts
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
  const variation: BedrockVariationKind =
    extra?.variation ?? (style === 'amber' ? 'amber_window' : style === 'geode' ? 'crystal_vug' : 'mineral_veins');
  const seamAngle = extra?.seamAngleRad ?? 0.22;
  const rindSpalled = extra?.rindBroken ?? crackProgress >= 0.38;

  const glow: RGB =
    glowTier === 4 && tick > 0
      ? tick % 3 === 0
        ? [255, 92, 182]
        : tick % 3 === 1
        ? [253, 224, 71]
        : [34, 211, 238]
      : GLOW_BY_TIER[glowTier];

  // Silhouette geometry varies by geological variation!
  const lobeCount = variation === 'conchoidal_flint' || variation === 'crystal_vug' ? 9 : 18;
  const radii = Array.from({ length: lobeCount }, () =>
    variation === 'concretion_rind'
      ? 0.88 + rng() * 0.10 // round ironstone nodule
      : variation === 'conchoidal_flint'
      ? 0.72 + rng() * 0.28 // sharp angular flint block
      : 0.78 + rng() * 0.22
  );
  const rxScale = variation === 'bedding_seam' ? 34 : variation === 'concretion_rind' ? 29.5 : 31;
  const ryScale = variation === 'bedding_seam' ? 23.5 : variation === 'concretion_rind' ? 29.5 : 28;

  const splitSep =
    halfFilter !== 'both' ? 0 : crackProgress > 0.76 ? Math.round(((crackProgress - 0.76) / 0.24) * 8) : 0;

  // Vertical fracture line (used for halfFilter left/right split & non-bedding vertical seams)
  const crackXAt = (y: number) =>
    Math.round(NW * 0.5 + Math.sin(y * 0.24 + seed) * 4 + (y - NH * 0.5) * 0.18);

  // Bedding-plane tilted seam coordinates
  const ca = Math.cos(seamAngle);
  const sa = Math.sin(seamAngle);

  // Secondary branching fractures
  const branch1YAt = (x: number) =>
    Math.round(NH * 0.42 + (x - NW * 0.5) * 0.45 + Math.sin(x * 0.31 + seed) * 2.5);
  const branch2YAt = (x: number) =>
    Math.round(NH * 0.62 - (x - NW * 0.5) * 0.38 + Math.cos(x * 0.27 + seed) * 2.5);

  for (let y = 3; y < NH - 3; y++) {
    const cxFracture = crackXAt(y);
    for (let x = 3; x < NW - 3; x++) {
      if (halfFilter === 'left' && x > cxFracture) continue;
      if (halfFilter === 'right' && x <= cxFracture) continue;

      const srcX = splitSep > 0 ? (x < cxFracture ? x + splitSep : x - splitSep) : x;
      const dx = (srcX - NW * 0.5) / rxScale;
      const dy = (y - NH * 0.5) / ryScale;
      const ang = ((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * radii.length;
      const i0 = Math.floor(ang) % radii.length;
      const i1 = (i0 + 1) % radii.length;
      const frac = ang - Math.floor(ang);
      // Flat facet interpolation on angular flint/vug boulders
      const blend = variation === 'conchoidal_flint' ? (frac < 0.5 ? frac * 0.7 : 0.35 + (frac - 0.5) * 1.3) : frac;
      let lim = radii[i0] + (radii[i1] - radii[i0]) * blend;

      // Tabular superellipse corner boost for bedding slabs
      const dist =
        variation === 'bedding_seam'
          ? Math.pow(Math.abs(dx) ** 3.1 + Math.abs(dy) ** 3.1, 1 / 3.1)
          : Math.sqrt(dx * dx + dy * dy);

      // When concretion rind is spalled, outer shell chunks disappear on upper/lateral quadrants!
      if (variation === 'concretion_rind' && rindSpalled && halfFilter === 'both') {
        const spallMask = Math.sin(ang * 1.7 + seed) > -0.35;
        if (spallMask) lim *= 0.84;
      }

      if (dist > lim) continue;
      if (splitSep > 0 && Math.abs(x - cxFracture) < splitSep) continue;

      const bayer = BAYER[y & 3][srcX & 3] / 16;
      const strataWave =
        variation === 'bedding_seam'
          ? Math.sin((-srcX * sa + y * ca) * 0.95) * 0.19
          : variation === 'conchoidal_flint'
          ? Math.sin(Math.hypot(srcX - NW * 0.45, y - NH * 0.4) * 0.65) * 0.16
          : Math.sin(srcX * 0.28 + y * 0.19) * 0.12;
      const lightDot = -dx * 0.6 - dy * 0.7 + 0.55 + strataWave;

      // Choose surface palette (weathered cortex rind vs exposed core, or frosted amber vs clear resin window)
      let activePal: { dark: RGB; mid: RGB; light: RGB; vein: RGB } = pal;
      const centerDistNorm = Math.hypot((srcX - NW * 0.5) / 28, (y - NH * 0.5) / 26);

      if (variation === 'concretion_rind' && halfFilter === 'both') {
        const inOuterRind = !rindSpalled || dist > lim * 0.84;
        if (inOuterRind) {
          activePal = { ...CORTEX_RIND_COLORS, vein: pal.vein };
        }
      } else if (variation === 'amber_window' && halfFilter === 'both') {
        const windowRadius = 0.16 + crackProgress * 0.92;
        if (centerDistNorm > windowRadius + (bayer - 0.5) * 0.12) {
          activePal = { ...FROSTED_AMBER_RIND, vein: pal.vein };
        }
      }

      let rgb: RGB;
      if (dist > lim - 0.08) {
        rgb = dx + dy < -0.1 ? activePal.light : activePal.dark;
      } else if ((style === 'geode' || variation === 'crystal_vug') && dist < 0.38) {
        // Sparkling crystal vug cavity
        rgb = (srcX + y + tick) % 4 === 0 ? [255, 250, 215] : glowTier >= 1 ? glow : pal.vein;
      } else if (
        variation === 'amber_window' &&
        (crackProgress >= 0.42 || extra?.xrayHint) &&
        centerDistNorm < 0.34 &&
        Math.abs(Math.sin((srcX - 40) * 0.25) * 4 + (y - 40)) < 4.2
      ) {
        // Dark 3D bioinclusion silhouette peeking through polished amber window!
        rgb = [46, 18, 6];
      } else if (
        extra?.xrayHint &&
        crackProgress >= 0.35 &&
        centerDistNorm < 0.32 &&
        (srcX + y) % 2 === 0
      ) {
        // Faint Prep-Scribe internal fossil contour shimmer
        rgb = glowTier >= 1 ? glow : pal.vein;
      } else if (
        variation === 'mineral_veins' &&
        (Math.abs(Math.sin(srcX * 0.15 - y * 0.21 + seed)) < 0.08 ||
          Math.abs(Math.cos(srcX * 0.19 + y * 0.14 + seed * 0.7)) < 0.065)
      ) {
        rgb = pal.vein;
      } else if (Math.abs(Math.sin(srcX * 0.16 - y * 0.22 + seed)) < 0.05) {
        rgb = activePal.vein;
      } else if (lightDot > 0.65 + (bayer - 0.5) * 0.3) {
        rgb = activePal.light;
      } else if (lightDot > 0.32 + (bayer - 0.5) * 0.3) {
        rgb = activePal.mid;
      } else {
        rgb = activePal.dark;
      }

      // Variation-specific live fracture propagation!
      if (crackProgress > 0 && halfFilter === 'both') {
        if (variation === 'bedding_seam') {
          // Glowing cleavage propagates along tilted bedding seam across the slab!
          const along = (x - NW * 0.5) * ca + (y - NH * 0.5) * sa;
          const perp = -(x - NW * 0.5) * sa + (y - NH * 0.5) * ca + Math.sin(along * 0.3 + seed) * 1.6;
          const maxAlong = -32 + Math.min(1, crackProgress) * 66;
          const seamW = glowTier >= 3 && crackProgress > 0.45 ? 2.4 : 1.6;
          if (along <= maxAlong && Math.abs(perp) <= seamW) {
            rgb = Math.abs(perp) < 0.75 ? [255, 255, 255] : glow;
          }
        } else if (variation === 'crystal_vug') {
          // 5 radial starburst crystal cracks shooting outward from center vug!
          const rPx = Math.hypot(x - NW * 0.5, y - NH * 0.5);
          const theta = Math.atan2(y - NH * 0.5, x - NW * 0.5);
          const maxRayLen = 6 + Math.min(1, crackProgress) * 28;
          for (let ray = 0; ray < 5; ray++) {
            if (ray / 5 > crackProgress + 0.15) break;
            const rayAng = -Math.PI / 2 + (ray * Math.PI * 2) / 5 + ((seed % 17) - 8) * 0.03;
            let diff = Math.abs(theta - rayAng);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            const arcDist = diff * rPx + Math.sin(rPx * 0.4 + ray) * 0.9;
            if (rPx <= maxRayLen && arcDist <= 1.5) {
              rgb = arcDist < 0.65 ? [255, 255, 255] : glow;
              break;
            }
          }
        } else if (variation === 'conchoidal_flint') {
          // Curved Hertzian conchoidal shell arcs + sharp fracture
          const coneR = Math.hypot(x - NW * 0.48, y - NH * 0.44);
          const maxR = Math.min(1, crackProgress) * 34;
          if (coneR <= maxR && Math.abs((coneR % 8) - 4) < 0.85 && y >= NH * 0.34) {
            rgb = glow;
          }
          const distToSeam = Math.abs(x - cxFracture);
          if (y <= 8 + crackProgress * (NH - 12) && distToSeam <= 1.6) {
            rgb = distToSeam === 0 ? [255, 255, 255] : glow;
          }
        } else {
          // Standard / Mineral-Vein / Post-Rind Core jagged glowing seam + lateral branches
          const effProg = variation === 'concretion_rind' ? Math.max(0, (crackProgress - 0.25) / 0.75) : crackProgress;
          const crackReachY = 8 + Math.min(1, effProg) * (NH - 12);
          const distToSeam = Math.abs(x - cxFracture);
          const seamWidth = glowTier >= 3 && effProg > 0.45 ? 3 : 2;
          if (effProg > 0.02 && y <= crackReachY && distToSeam <= seamWidth) {
            rgb = distToSeam === 0 ? [255, 255, 255] : glow;
          } else if ((glowTier >= 2 || variation === 'mineral_veins') && effProg > 0.30) {
            const reachBranch = (effProg - 0.30) / 0.70;
            const maxBranchDx = 6 + reachBranch * 22;
            if (x < cxFracture && cxFracture - x <= maxBranchDx && Math.abs(y - branch1YAt(x)) <= 1) {
              rgb = Math.abs(y - branch1YAt(x)) === 0 ? [255, 255, 255] : glow;
            } else if (x > cxFracture && x - cxFracture <= maxBranchDx && Math.abs(y - branch2YAt(x)) <= 1) {
              rgb = Math.abs(y - branch2YAt(x)) === 0 ? [255, 255, 255] : glow;
            }
          }
        }
      }

      // Glowing rim along broken inner edge when rendered as split halves in RareCrackOverlay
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
