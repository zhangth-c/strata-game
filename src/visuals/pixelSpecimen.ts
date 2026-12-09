import { RARITY_META } from '../data/epochs.ts';
import type { LithStyle, SpecimenCard, SpriteArchetype } from '../data/types.ts';
import { randomFor } from '../engine/bigintRNG.ts';
import { encodeSpecimenSeal, sealToBits } from '../engine/giftCodec.ts';
import { AXIS_NAMES_ZH, formatMaEn, formatMaZh, localizeSpecimen, type Lang } from '../i18n/paleoZh.ts';

export const PX_W = 112;
export const PX_H = 68;

type RGB = [number, number, number];

function hexRgb(hex: string): RGB {
  const v = parseInt(hex.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function mixRgb(a: RGB, b: RGB, t: number): RGB {
  return [
    Math.round(a[0] + (b[0] - a[0]) * t),
    Math.round(a[1] + (b[1] - a[1]) * t),
    Math.round(a[2] + (b[2] - a[2]) * t),
  ];
}

// 4x4 Bayer matrix for authentic pixel-art dithering
const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

const LITH_PALETTES: Record<LithStyle, { dark: RGB; mid: RGB; light: RGB; accent: RGB; fossilMain: RGB; fossilShade: RGB; fossilHi: RGB }> = {
  blackShale: { dark:[18,22,30], mid:[33,39,51], light:[52,60,76], accent:[222,184,72], fossilMain:[188,196,210], fossilShade:[106,116,134], fossilHi:[238,242,250] },
  limestone:  { dark:[74,71,64], mid:[118,113,102], light:[158,152,138], accent:[214,208,192], fossilMain:[228,221,204], fossilShade:[148,140,124], fossilHi:[250,246,236] },
  chalk:      { dark:[124,117,102], mid:[182,174,155], light:[218,211,194], accent:[92,78,60], fossilMain:[96,82,64], fossilShade:[62,52,40], fossilHi:[142,126,104] },
  sandstone:  { dark:[88,48,34], mid:[138,80,56], light:[182,116,82], accent:[218,164,118], fossilMain:[234,218,196], fossilShade:[162,134,108], fossilHi:[252,244,230] },
  siderite:   { dark:[58,28,24], mid:[110,54,42], light:[168,98,76], accent:[218,176,148], fossilMain:[238,222,204], fossilShade:[156,118,98], fossilHi:[255,245,235] },
  amber:      { dark:[92,36,6], mid:[186,92,12], light:[245,168,28], accent:[255,228,118], fossilMain:[54,22,6], fossilShade:[28,10,2], fossilHi:[112,52,14] },
  chert:      { dark:[32,44,48], mid:[56,78,84], light:[92,122,128], accent:[178,92,72], fossilMain:[216,230,228], fossilShade:[128,154,156], fossilHi:[246,252,252] },
  coal:       { dark:[14,14,16], mid:[28,28,32], light:[48,48,54], accent:[116,138,104], fossilMain:[164,176,154], fossilShade:[92,102,86], fossilHi:[214,224,204] },
  asphalt:    { dark:[20,17,16], mid:[42,35,32], light:[68,58,52], accent:[118,156,184], fossilMain:[198,172,136], fossilShade:[124,98,68], fossilHi:[234,214,182] },
};

class PixelSurface {
  data: Uint8ClampedArray;
  mask: Uint8Array; // 1 = inside irregular rock slab

  constructor() {
    this.data = new Uint8ClampedArray(PX_W * PX_H * 4);
    this.mask = new Uint8Array(PX_W * PX_H);
  }

  set(x: number, y: number, rgb: RGB, respectMask = true): void {
    const ix = Math.round(x);
    const iy = Math.round(y);
    if (ix < 0 || ix >= PX_W || iy < 0 || iy >= PX_H) return;
    const idx = iy * PX_W + ix;
    if (respectMask && !this.mask[idx]) return;
    const o = idx * 4;
    this.data[o] = rgb[0];
    this.data[o + 1] = rgb[1];
    this.data[o + 2] = rgb[2];
    this.data[o + 3] = 255;
  }

  disc(cx: number, cy: number, r: number, rgb: RGB): void {
    const r2 = r * r;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      for (let dx = -Math.ceil(r); dx <= Math.ceil(r); dx++) {
        if (dx * dx + dy * dy <= r2) this.set(cx + dx, cy + dy, rgb);
      }
    }
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, fill: RGB | null, stroke: RGB | null): void {
    const x0 = Math.floor(cx - rx - 1), x1 = Math.ceil(cx + rx + 1);
    const y0 = Math.floor(cy - ry - 1), y1 = Math.ceil(cy + ry + 1);
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
        if (d <= 1.0) {
          if (stroke && d >= 0.72) this.set(x, y, stroke);
          else if (fill) this.set(x, y, fill);
        }
      }
    }
  }

  line(x0: number, y0: number, x1: number, y1: number, rgb: RGB, thick = 1): void {
    let ix0 = Math.round(x0), iy0 = Math.round(y0);
    const ix1 = Math.round(x1), iy1 = Math.round(y1);
    const dx = Math.abs(ix1 - ix0), sx = ix0 < ix1 ? 1 : -1;
    const dy = -Math.abs(iy1 - iy0), sy = iy0 < iy1 ? 1 : -1;
    let err = dx + dy;
    while (true) {
      if (thick <= 1) this.set(ix0, iy0, rgb);
      else this.disc(ix0, iy0, (thick - 0.4) * 0.5, rgb);
      if (ix0 === ix1 && iy0 === iy1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; ix0 += sx; }
      if (e2 <= dx) { err += dx; iy0 += sy; }
    }
  }
}

export function renderPixelSpecimenBuffer(card: SpecimenCard, animTick = 0): ImageData {
  const S = new PixelSurface();
  const rng = randomFor(card.speciesId, 0x4419a + card.grade * 31);
  const pal = LITH_PALETTES[card.lithStyle] ?? LITH_PALETTES.limestone;
  const isAmber = card.lithStyle === 'amber';
  const isPyrite = /Pyritic/i.test(card.lithology) || (card.lithStyle === 'blackShale' && card.grade === 4);

  const fMain: RGB = isPyrite ? [232, 194, 82] : pal.fossilMain;
  const fShade: RGB = isPyrite ? [154, 114, 34] : pal.fossilShade;
  const fHi: RGB = isPyrite ? [255, 238, 158] : pal.fossilHi;

  // 1. Dark museum felt background
  for (let i = 0; i < PX_W * PX_H; i++) {
    const o = i * 4;
    S.data[o] = 15; S.data[o + 1] = 17; S.data[o + 2] = 23; S.data[o + 3] = 255;
  }

  // 2. Irregular Chiseled Rock Slab Polygon Mask (smaller shard for Grade 0-1!)
  const rxSlab = card.grade === 0 ? 34 : card.grade === 1 ? 42 : 50;
  const rySlab = card.grade === 0 ? 22 : card.grade === 1 ? 26 : 30;
  const jitter = Array.from({ length: 24 }, () => 0.86 + rng() * 0.22);

  for (let y = 2; y < PX_H - 2; y++) {
    for (let x = 3; x < PX_W - 3; x++) {
      const dx = (x - PX_W / 2) / rxSlab;
      const dy = (y - PX_H / 2) / rySlab;
      const ang = ((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2)) * jitter.length;
      const i0 = Math.floor(ang) % jitter.length;
      const i1 = (i0 + 1) % jitter.length;
      const lim = jitter[i0] + (jitter[i1] - jitter[i0]) * (ang - Math.floor(ang));
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= lim) {
        const idx = y * PX_W + x;
        S.mask[idx] = 1;

        // Bayer-dithered slab shading + bedding strata
        const bayer = BAYER4[y & 3][x & 3] / 16;
        let t: number;
        if (isAmber) {
          // Radial glowing cabochon gradient
          t = Math.max(0, Math.min(1, 1.08 - dist * 0.92 + Math.sin((x + animTick * 2) * 0.14) * 0.08));
        } else {
          const strata = Math.sin((y * 0.55 + x * 0.08) + rng() * 0.25) * 0.14;
          t = Math.max(0, Math.min(1, 0.55 - dy * 0.22 + strata));
        }

        let col: RGB;
        if (dist > lim - 0.09) {
          // Chiseled 3D rock rim bevel (top-left lit, bottom-right shadowed)
          col = dx + dy < 0 ? pal.light : pal.dark;
        } else if (t > 0.62 + (bayer - 0.5) * 0.28) {
          col = pal.light;
        } else if (t > 0.30 + (bayer - 0.5) * 0.28) {
          col = pal.mid;
        } else {
          col = pal.dark;
        }
        S.set(x, y, col, false);
      }
    }
  }

  // Siderite concretion central halo OR Grade 4 soft-tissue carbonaceous aura
  if (card.lithStyle === 'siderite' && card.grade >= 2) {
    for (let y = 12; y < PX_H - 12; y++) {
      for (let x = 22; x < PX_W - 22; x++) {
        const d = ((x - PX_W / 2) / 34) ** 2 + ((y - PX_H / 2) / 19) ** 2;
        if (d < 0.95 && BAYER4[y & 3][x & 3] / 16 > d * 0.85) {
          S.set(x, y, pal.accent);
        }
      }
    }
  } else if (card.grade === 4 && !isAmber) {
    for (let y = 14; y < PX_H - 14; y++) {
      for (let x = 24; x < PX_W - 24; x++) {
        const d = ((x - PX_W / 2) / 36) ** 2 + ((y - PX_H / 2) / 20) ** 2;
        if (d < 0.9 && BAYER4[y & 3][x & 3] / 16 > d + 0.15) {
          S.set(x, y, mixRgb(pal.dark, [10, 12, 16], 0.45));
        }
      }
    }
  }

  // Matrix inclusions: amber bubbles, pyrite cubes, or limestone dendrites
  for (let i = 0; i < 12; i++) {
    const mx = 16 + Math.floor(rng() * (PX_W - 32));
    const my = 10 + Math.floor(rng() * (PX_H - 20));
    if (isAmber) {
      S.set(mx, my, pal.accent);
      if (i % 3 === 0) S.set(mx + 1, my, [255, 250, 210]);
    } else if (card.lithStyle === 'blackShale') {
      const glint = (animTick + i) % 7 === 0 ? [255, 244, 170] as RGB : pal.accent;
      S.set(mx, my, glint);
      if (i % 4 === 0) S.set(mx + 1, my + 1, pal.accent);
    } else if (card.lithStyle === 'chalk' && i < 4) {
      S.line(mx, my, mx + (rng() > 0.5 ? 5 : -5), my + 4, pal.accent);
    }
  }

  // 3. Draw Pixel-Art Fossil Specimen (Grade 0 draws magnified diagnostic micro-element; Grades 1-4 draw clade anatomy!)
  const cx = Math.round(PX_W / 2);
  const cy = Math.round(PX_H / 2);

  // For Grade 1 (disarticulated partial), mask off one side with a jagged break!
  if (card.grade === 1) {
    const side = rng() < 0.5 ? 1 : -1;
    const cutX = cx + side * 8;
    for (let y = 0; y < PX_H; y++) {
      const wave = Math.round(Math.sin(y * 0.25) * 4);
      for (let x = 0; x < PX_W; x++) {
        if (side > 0 ? x > cutX + wave : x < cutX + wave) {
          // Only mask fossil drawing in this half while keeping rock visible: handled via helper
        }
      }
    }
  }

  const fRng = randomFor(card.speciesId, 0x88b21);
  if (card.grade === 0) {
    drawGrade0Element(S, cx, cy, card.art, fMain, fShade, fHi, fRng);
  } else {
    // Save slab background copy on clipped side if Grade 1
    const saved = card.grade === 1 ? new Uint8ClampedArray(S.data) : null;
    drawCladeSprite(S, cx, cy, card.art, card.grade, fMain, fShade, fHi, pal.accent, fRng);
    if (saved) {
      const cutSign = fRng() < 0.5 ? 1 : -1;
      for (let y = 0; y < PX_H; y++) {
        const edge = cx + cutSign * (6 + Math.round(Math.sin(y * 0.31) * 4));
        for (let x = 0; x < PX_W; x++) {
          if ((cutSign > 0 && x > edge) || (cutSign < 0 && x < edge)) {
            const o = (y * PX_W + x) * 4;
            S.data[o] = saved[o];
            S.data[o + 1] = saved[o + 1];
            S.data[o + 2] = saved[o + 2];
          }
        }
      }
    }
  }

  // Pixel scale-bar tick in bottom-right corner
  const barCol: RGB = isAmber || card.lithStyle === 'chalk' ? [45, 36, 26] : [215, 220, 228];
  for (let x = PX_W - 22; x <= PX_W - 8; x++) S.set(x, PX_H - 5, barCol, false);
  S.set(PX_W - 22, PX_H - 6, barCol, false);
  S.set(PX_W - 8, PX_H - 6, barCol, false);

  return new ImageData(new Uint8ClampedArray(S.data), PX_W, PX_H);
}

function drawGrade0Element(S: PixelSurface, cx: number, cy: number, art: SpriteArchetype, main: RGB, shade: RGB, hi: RGB, rng: () => number): void {
  if (['shark', 'theropod', 'ichthyosaur', 'plesiosaur', 'placoderm', 'fish', 'synapsid', 'tiktaalik', 'helicoprion', 'amphibian', 'croc', 'ceratopsian', 'megatherium', 'pterosaur', 'squamate', 'ornithischian', 'proboscidean', 'carnivoran', 'bat', 'raptor', 'penguin', 'hominin', 'cetacean'].includes(art)) {
    // Pixelated Serrated Tooth / Molar Crown + Root
    S.line(cx - 8, cy + 7, cx + 8, cy + 7, shade, 3);
    for (let y = -10; y <= 5; y++) {
      const w = Math.max(1, Math.round(((y + 11) / 16) * 7));
      S.line(cx - w + Math.round((y + 10) * 0.15), cy + y, cx + w, cy + y, y < -4 ? hi : main);
      if (y % 2 === 0) S.set(cx + w + 1, cy + y, hi); // serrations!
    }
  } else if (art === 'conodont' || art === 'agnathan') {
    // Comb-like phosphatic conodont denticle bar
    S.line(cx - 11, cy + 5, cx + 11, cy + 4, main, 3);
    for (let k = -9; k <= 9; k += 3) {
      const h = k === 0 ? 12 : 8 - Math.abs(k) * 0.35;
      S.line(cx + k, cy + 4, cx + k + 1, cy + 4 - h, hi, 2);
    }
  } else if (art === 'turtle') {
    // Sutured polygonal costal osteoderm plate
    S.ellipse(cx, cy, 10, 8, main, hi);
    for (let x = -8; x <= 8; x += 4) S.set(cx + x, cy - 8, shade);
    S.line(cx - 8, cy, cx + 8, cy, shade);
  } else if (['trackway', 'egg_clutch', 'coprolite'].includes(art)) {
    // Single three-toed ichnite / eggshell fragment
    S.disc(cx, cy + 4, 4, shade);
    S.line(cx, cy + 4, cx - 6, cy - 6, hi, 2);
    S.line(cx, cy + 4, cx, cy - 8, hi, 2);
    S.line(cx, cy + 4, cx + 6, cy - 6, hi, 2);
  } else if (['crinoid', 'echinoid', 'starfish'].includes(art)) {
    // Pentagonal Star Columnal Ossicle
    S.disc(cx, cy, 8, shade);
    S.disc(cx, cy, 7, main);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      S.line(cx, cy, cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, shade);
    }
    S.set(cx, cy, shade);
  } else if (['trilobite', 'anomalocaris', 'opabinia', 'eurypterid', 'insect', 'graptolite', 'crustacean', 'arachnid', 'coleoid', 'worm'].includes(art)) {
    // Genal Spine / Serrated Appendage / Graptolite Sicula
    S.line(cx - 10, cy - 6, cx + 4, cy - 2, main, 3);
    S.line(cx + 4, cy - 2, cx + 12, cy + 9, hi, 2);
    for (let k = -8; k <= 2; k += 3) S.line(cx + k, cy - 2, cx + k - 1, cy + 4, main);
  } else {
    // Microfossil / Spore / Hyphal / Bryozoan Fenestrule Fragment
    S.disc(cx, cy, 7, shade);
    S.disc(cx, cy, 5, main);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + rng() * 0.2;
      S.line(cx, cy, cx + Math.cos(a) * 10, cy + Math.sin(a) * 10, hi);
    }
  }
}

function drawCladeSprite(
  S: PixelSurface, cx: number, cy: number, art: SpriteArchetype, grade: number,
  main: RGB, shade: RGB, hi: RGB, accent: RGB, rng: () => number
): void {
  switch (art) {
    case 'ammonite':
    case 'helicoprion': {
      const turns = art === 'helicoprion' ? 2.6 : 2.9 + rng() * 0.5;
      let px0 = cx, py0 = cy;
      for (let t = 0; t <= turns * Math.PI * 2; t += 0.08) {
        const r = 1.5 + Math.pow(t, 1.38) * 1.15;
        const x = cx + Math.cos(t) * r * 1.15;
        const y = cy + Math.sin(t) * r;
        const thick = Math.max(1, r * 0.34);
        S.disc(x, y, thick, main);
        if (Math.floor(t * 3) % 2 === 0) S.set(x, y - thick * 0.5, hi);
        px0 = x; py0 = y;
      }
      // Septal ribs / buzzsaw teeth
      for (let t = 2.0; t <= turns * Math.PI * 2; t += 0.52) {
        const r = 1.5 + Math.pow(t, 1.38) * 1.15;
        const x = cx + Math.cos(t) * r * 1.15;
        const y = cy + Math.sin(t) * r;
        if (art === 'helicoprion') {
          S.line(x, y, cx + Math.cos(t) * (r + 4.5) * 1.15, cy + Math.sin(t) * (r + 4.5), hi);
        } else {
          S.line(cx + Math.cos(t) * (r * 0.68) * 1.15, cy + Math.sin(t) * (r * 0.68), x, y, shade);
        }
      }
      void px0; void py0;
      break;
    }

    case 'trilobite': {
      const segs = 7 + Math.floor(rng() * 5);
      // Soft antennae + gill legs in Grade 4!
      if (grade === 4) {
        S.line(cx - 6, cy - 16, cx - 18, cy - 25, accent);
        S.line(cx + 6, cy - 16, cx + 18, cy - 25, accent);
        for (let y = -8; y <= 14; y += 4) {
          S.line(cx - 14, cy + y, cx - 22, cy + y + 3, accent);
          S.line(cx + 14, cy + y, cx + 22, cy + y + 3, accent);
        }
      }
      S.ellipse(cx, cy + 1, 15, 20, shade, main);
      // Cephalon + genal spines
      S.ellipse(cx, cy - 11, 16, 8, main, hi);
      S.line(cx - 15, cy - 9, cx - 18, cy + 4, hi);
      S.line(cx + 15, cy - 9, cx + 18, cy + 4, hi);
      // Crescent compound eyes
      S.line(cx - 8, cy - 13, cx - 7, cy - 9, shade, 2);
      S.line(cx + 8, cy - 13, cx + 7, cy - 9, shade, 2);
      S.set(cx - 8, cy - 12, hi); S.set(cx + 8, cy - 12, hi);
      // Thoracic pleurae + axial lobe
      for (let i = 0; i < segs; i++) {
        const y = cy - 4 + i * Math.floor(20 / segs);
        const hw = Math.round(Math.sqrt(Math.max(0.1, 1 - ((y - cy) / 22) ** 2)) * 15);
        S.line(cx - hw, y, cx + hw, y, main);
        S.set(cx - hw, y + 1, shade); S.set(cx + hw, y + 1, shade);
      }
      S.ellipse(cx, cy + 1, 5, 17, main, shade);
      break;
    }

    case 'anomalocaris':
    case 'opabinia': {
      // Segmented swimming lobes
      for (let i = -4; i <= 4; i++) {
        const x = cx + i * 5;
        const span = 12 - Math.abs(i) * 1.4;
        S.ellipse(x, cy, 3.2, span, shade, main);
      }
      S.ellipse(cx, cy, 24, 6, main, hi);
      // Tail fan
      S.line(cx - 24, cy, cx - 33, cy - 7, hi, 2);
      S.line(cx - 24, cy, cx - 33, cy + 7, hi, 2);
      if (art === 'opabinia') {
        // 5 stalked eyes + long flexible nozzle
        for (const [ex, ey] of [[18, -7], [21, -5], [20, -2], [23, -3], [22, 0]]) {
          S.disc(cx + ex, cy + ey, 1.5, hi);
        }
        S.line(cx + 24, cy + 1, cx + 35, cy + 6, main, 2);
        S.line(cx + 35, cy + 6, cx + 39, cy + 3, hi);
      } else {
        // Stalked compound eyes + dual spiny raptorial appendages
        S.line(cx + 18, cy - 4, cx + 22, cy - 11, main); S.disc(cx + 22, cy - 12, 2.5, hi);
        S.line(cx + 18, cy + 4, cx + 22, cy + 11, main); S.disc(cx + 22, cy + 12, 2.5, hi);
        S.line(cx + 23, cy - 2, cx + 35, cy - 7, hi, 2);
        S.line(cx + 23, cy + 2, cx + 35, cy + 7, hi, 2);
        for (let sx = 26; sx <= 34; sx += 3) {
          S.line(cx + sx, cy - 5, cx + sx - 1, cy - 2, main);
          S.line(cx + sx, cy + 5, cx + sx - 1, cy + 2, main);
        }
      }
      break;
    }

    case 'tullimonstrum': {
      S.ellipse(cx - 4, cy, 20, 7, main, hi);
      for (let x = cx - 20; x <= cx + 12; x += 4) S.line(x, cy - 5, x, cy + 5, shade);
      // Diamond tail fin
      S.line(cx - 24, cy, cx - 34, cy - 6, main, 2);
      S.line(cx - 24, cy, cx - 34, cy + 6, main, 2);
      // Transverse eyestalk bar
      S.line(cx + 8, cy - 13, cx + 8, cy + 13, hi, 1);
      S.disc(cx + 8, cy - 14, 2, hi); S.disc(cx + 8, cy + 14, 2, hi);
      // Long clawed proboscis
      S.line(cx + 16, cy, cx + 34, cy - 3, main, 2);
      S.line(cx + 34, cy - 3, cx + 39, cy - 6, hi);
      S.line(cx + 34, cy - 3, cx + 39, cy, hi);
      break;
    }

    case 'brachiopod':
    case 'bivalve': {
      const rx = art === 'brachiopod' ? 21 : 19;
      const ry = art === 'brachiopod' ? 16 : 18;
      S.ellipse(cx, cy + 2, rx, ry, main, hi);
      // Umbo / Hinge line
      if (art === 'brachiopod') S.line(cx - rx - 3, cy - 8, cx + rx + 3, cy - 8, hi, 2);
      S.disc(cx, cy - ry + 3, 3, hi);
      const ribs = 9 + Math.floor(rng() * 6);
      for (let i = 0; i < ribs; i++) {
        const a = -1.05 + (2.1 * i) / (ribs - 1);
        S.line(cx, cy - ry + 3, cx + Math.sin(a) * rx, cy - ry + 3 + Math.cos(a) * (ry * 1.85), shade);
      }
      break;
    }

    case 'gastropod':
    case 'nautiloid': {
      const len = art === 'nautiloid' ? 34 : 24;
      for (let i = 0; i < 6; i++) {
        const x = cx - len * 0.5 + i * (len / 5.2);
        const r = 2 + i * (art === 'nautiloid' ? 1.5 : 2.3);
        S.ellipse(x, cy, r * 0.85, r, main, hi);
        S.line(x - r * 0.5, cy - r + 1, x - r * 0.5, cy + r - 1, shade);
      }
      if (art === 'nautiloid' && grade === 4) {
        for (let dy = -6; dy <= 6; dy += 3) S.line(cx + 22, cy + dy * 0.5, cx + 34, cy + dy, accent);
      }
      break;
    }

    case 'crinoid': {
      // Stalk + Calyx + Pinnulate arms
      S.line(cx - 2, cy + 26, cx, cy + 6, main, 3);
      for (let y = cy + 8; y <= cy + 25; y += 3) S.line(cx - 3, y, cx + 2, y, shade);
      S.ellipse(cx, cy + 3, 7, 5, hi, main);
      for (let i = -2; i <= 2; i++) {
        const xEnd = cx + i * 8;
        S.line(cx + i * 2, cy, xEnd, cy - 20, hi, 2);
        for (let y = cy - 4; y >= cy - 19; y -= 4) {
          const xMid = cx + i * 2 + ((cy - y) / 20) * (i * 6);
          S.line(xMid, y, xMid - 3, y - 2, main);
          S.line(xMid, y, xMid + 3, y - 2, main);
        }
      }
      break;
    }

    case 'echinoid':
    case 'radiolarian':
    case 'foram':
    case 'coral':
    case 'sponge':
    case 'stromatolite': {
      if (art === 'stromatolite') {
        for (let r = 22; r >= 4; r -= 3) {
          for (let a = Math.PI; a <= Math.PI * 2; a += 0.08) {
            S.set(cx + Math.cos(a) * r * 1.3, cy + 12 + Math.sin(a) * r, r % 6 === 0 ? hi : main);
          }
        }
      } else {
        S.disc(cx, cy, 15, shade);
        S.disc(cx, cy, 13, main);
        const rays = art === 'echinoid' ? 5 : 8;
        for (let i = 0; i < rays; i++) {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / rays;
          S.line(cx, cy, cx + Math.cos(a) * (art === 'radiolarian' ? 23 : 17), cy + Math.sin(a) * (art === 'radiolarian' ? 23 : 17), hi);
        }
        S.disc(cx, cy, 4, hi);
      }
      break;
    }

    case 'eurypterid':
    case 'insect': {
      S.ellipse(cx, cy + 2, 6, 17, main, hi);
      S.disc(cx, cy - 16, 5, hi);
      for (let y = cy - 10; y <= cy + 14; y += 4) S.line(cx - 5, y, cx + 5, y, shade);
      if (art === 'insect') {
        // 4 veined wings
        S.ellipse(cx - 17, cy - 6, 13, 5, shade, hi);
        S.ellipse(cx + 17, cy - 6, 13, 5, shade, hi);
        S.ellipse(cx - 14, cy + 3, 10, 4, shade, main);
        S.ellipse(cx + 14, cy + 3, 10, 4, shade, main);
        S.line(cx - 2, cy - 20, cx - 9, cy - 26, hi);
        S.line(cx + 2, cy - 20, cx + 9, cy - 26, hi);
      } else {
        // Eurypterid swimming paddles + pincers + telson spike
        S.line(cx - 6, cy - 8, cx - 22, cy - 4, hi, 3);
        S.line(cx + 6, cy - 8, cx + 22, cy - 4, hi, 3);
        S.line(cx - 4, cy - 18, cx - 10, cy - 25, hi, 2);
        S.line(cx + 4, cy - 18, cx + 10, cy - 25, hi, 2);
        S.line(cx, cy + 18, cx, cy + 27, hi, 2);
      }
      break;
    }

    case 'fern':
    case 'frond': {
      S.line(cx - 2, cy + 24, cx + 2, cy - 23, hi, 2);
      for (let y = -20; y <= 18; y += 5) {
        const span = Math.round((1 - Math.abs(y) / 26) * 20) + 4;
        S.line(cx, cy + y, cx - span, cy + y - 3, main, art === 'frond' ? 2 : 1);
        S.line(cx, cy + y, cx + span, cy + y - 3, main, art === 'frond' ? 2 : 1);
      }
      if (art === 'frond') S.disc(cx - 2, cy + 24, 4, shade);
      break;
    }

    case 'placoderm':
    case 'fish':
    case 'shark':
    case 'ichthyosaur':
    case 'tiktaalik': {
      if (grade === 4) S.ellipse(cx, cy, 34, 11, shade, null);
      // Spine
      S.line(cx - 32, cy + 1, cx + 18, cy - 1, hi, 2);
      // Tail fin
      S.line(cx - 32, cy + 1, cx - 41, cy - 9, main, 2);
      S.line(cx - 32, cy + 1, cx - 40, cy + 9, main, 2);
      // Ribs
      for (let x = cx - 20; x <= cx + 10; x += 4) S.line(x, cy, x - 2, cy + 9, main);
      // Cranial armor / rostrum
      const snout = art === 'ichthyosaur' ? 42 : 34;
      S.line(cx + 14, cy - 7, cx + snout, cy + 1, hi, 2);
      S.line(cx + 14, cy + 6, cx + snout - 2, cy + 3, hi, 2);
      S.line(cx + 14, cy - 7, cx + 14, cy + 6, main, 3);
      S.disc(cx + 21, cy - 2, art === 'ichthyosaur' ? 3.5 : 2, shade);
      if (art === 'tiktaalik' || art === 'ichthyosaur') {
        S.line(cx + 10, cy + 6, cx + 16, cy + 17, hi, 3);
        S.line(cx - 14, cy + 5, cx - 10, cy + 15, main, 2);
      }
      break;
    }

    case 'theropod':
    case 'sauropod':
    case 'synapsid':
    case 'bird': {
      // Grade 4 feather / fur halo!
      if (grade === 4 || art === 'bird') {
        S.ellipse(cx - 2, cy - 2, 26, 13, shade, null);
        if (art === 'bird') {
          for (let k = -8; k <= 10; k += 3) S.line(cx + k, cy - 2, cx + k - 6, cy - 18, accent);
        }
      }
      // Tail -> Spine -> S-Neck -> Skull
      S.line(cx - 38, cy - 2, cx - 6, cy - 4, main, 2);
      S.line(cx - 6, cy - 4, cx + 12, cy - 5, hi, 3);
      const neckX = art === 'sauropod' ? cx + 28 : cx + 20;
      const neckY = art === 'sauropod' ? cy - 20 : cy - 15;
      S.line(cx + 12, cy - 5, neckX, neckY, hi, 2);
      // Skull & Jaws
      const jawLen = art === 'sauropod' ? 8 : 14;
      S.line(neckX, neckY - 3, neckX + jawLen, neckY - 1, hi, 3);
      S.line(neckX, neckY + 2, neckX + jawLen - 1, neckY + 2, main, 2);
      S.set(neckX + 4, neckY - 2, shade);
      // Ribs + Neural spines
      for (let x = cx - 6; x <= cx + 11; x += 3) {
        S.line(x, cy - 5, x - 1, cy + 6, main);
        if (art === 'synapsid' && rng() < 0.45) S.line(x, cy - 5, x, cy - 15, hi); // dorsal sail!
      }
      // Hindlimb & Forelimb
      S.line(cx - 5, cy - 3, cx - 8, cy + 10, hi, 2);
      S.line(cx - 8, cy + 10, cx - 3, cy + 20, hi, 2);
      if (art === 'sauropod' || art === 'synapsid') {
        S.line(cx + 10, cy - 3, cx + 11, cy + 20, hi, 2);
      } else {
        S.line(cx + 11, cy - 3, cx + 17, cy + 7, main, 2);
      }
      break;
    }

    case 'graptolite': {
      // Tuning-fork / multiramous sawblade rhabdosome with sicula & serrated hydrothecae
      const stipes = rng() < 0.45 ? 4 : 2;
      S.line(cx, cy - 22, cx, cy - 15, hi, 2); // nema / sicula apex
      const angles = stipes === 2 ? [-0.42, 0.42] : [-0.85, -0.32, 0.32, 0.85];
      for (const a of angles) {
        const xEnd = cx + Math.sin(a) * 34;
        const yEnd = cy - 15 + Math.cos(a) * 38;
        S.line(cx, cy - 15, xEnd, yEnd, hi, 2);
        for (let step = 4; step <= 34; step += 4) {
          const sx = cx + Math.sin(a) * step;
          const sy = cy - 15 + Math.cos(a) * step * 1.08;
          const nx = a < 0 ? 4 : -4;
          S.line(sx, sy, sx + nx, sy + 2, main, 2);
          S.set(sx + nx, sy + 1, hi);
        }
      }
      if (grade === 4) {
        S.disc(cx, cy - 22, 3.5, accent); // nema float pneumatophore!
      }
      break;
    }

    case 'conodont': {
      // Paired multi-element phosphatic feeding apparatus (P1/P2 pectiniform + S ramiform bars)
      if (grade === 4) {
        // Eel-like soft chordate trunk & V-myomeres!
        S.ellipse(cx - 4, cy, 34, 6, shade, null);
        for (let x = cx - 32; x <= cx + 18; x += 4) {
          S.line(x, cy, x - 3, cy - 4, accent);
          S.line(x, cy, x - 3, cy + 4, accent);
        }
      }
      for (const [oy, dir] of [[-7, 1], [7, -1]] as const) {
        S.line(cx - 18, cy + oy, cx + 18, cy + oy * 0.6, main, 2);
        for (let x = -15; x <= 16; x += 4) {
          const h = x === 1 ? 8 : 5;
          S.line(cx + x, cy + oy * 0.8, cx + x + 2, cy + oy * 0.8 + dir * h, hi, 1.5);
        }
      }
      S.disc(cx + 22, cy - 4, 2, hi);
      S.disc(cx + 22, cy + 4, 2, hi);
      break;
    }

    case 'agnathan': {
      // Jawless armored ostracoderm (Sacabambaspis / Cephalaspis crescentic headshield + scaly tail)
      S.ellipse(cx + 12, cy, 18, 12, main, hi);
      // Cornual lateral headshield spines
      S.line(cx + 4, cy - 11, cx - 5, cy - 16, hi, 2);
      S.line(cx + 4, cy + 11, cx - 5, cy + 16, hi, 2);
      // Paired close-set dorsal orbits + pineal foramen
      S.disc(cx + 22, cy - 4, 2, shade);
      S.disc(cx + 22, cy + 4, 2, shade);
      S.set(cx + 18, cy, hi);
      // Segmented scale-covered trunk + hypocercal tail lobe
      S.ellipse(cx - 14, cy, 16, 6, shade, main);
      for (let x = cx - 26; x <= cx - 2; x += 4) S.line(x, cy - 5, x - 2, cy + 5, hi);
      S.line(cx - 28, cy, cx - 39, cy + 8, hi, 2);
      S.line(cx - 28, cy, cx - 37, cy - 6, main, 2);
      break;
    }

    case 'bryozoan': {
      // Helical Archimedes screw-axis / fenestrate lacy fan zoarium
      S.line(cx - 2, cy + 23, cx + 2, cy - 22, hi, 2);
      for (let k = -2; k <= 2; k++) {
        const y = cy + k * 8;
        const w = 18 - Math.abs(k) * 2.5;
        S.ellipse(cx, y, w, 4.2, shade, hi);
        for (let fx = -w + 3; fx <= w - 3; fx += 4) {
          S.set(cx + fx, y, main);
          S.line(cx + fx, y - 3, cx + fx + 1, y - 6, main);
        }
      }
      break;
    }

    case 'fungus': {
      // Columnar Prototaxites spire + secondary mycelial fruiting caps & basal hyphal network
      for (let dx = -6; dx <= 6; dx += 3) {
        S.line(cx + dx, cy + 18, cx + dx * 2.2, cy + 25, shade);
      }
      S.ellipse(cx - 3, cy + 1, 7, 19, main, hi);
      for (let y = cy - 14; y <= cy + 16; y += 5) {
        S.line(cx - 8, y, cx + 2, y - 1, shade);
      }
      // Umbrella pileus cap / sporangiophore branch
      S.ellipse(cx + 11, cy - 4, 10, 5, hi, main);
      S.line(cx + 11, cy + 1, cx + 9, cy + 18, main, 3);
      for (let gx = 4; gx <= 18; gx += 3) S.line(cx + gx, cy - 2, cx + 11, cy, shade);
      break;
    }

    case 'amphibian': {
      // Dorsal sprawling stem-tetrapod / boomerang-headed Diplocaulus / broad-skulled temnospondyl
      if (grade === 4) S.ellipse(cx, cy, 30, 15, shade, null);
      const boomerang = rng() < 0.38;
      // Vertebral column & tail
      S.line(cx - 35, cy + 2, cx + 14, cy, hi, 2);
      for (let x = cx - 14; x <= cx + 10; x += 4) {
        S.line(x, cy - 6, x, cy + 6, main);
      }
      // Broad parabolic or boomerang skull
      if (boomerang) {
        S.line(cx + 14, cy, cx + 26, cy, hi, 4);
        S.line(cx + 18, cy, cx + 10, cy - 18, hi, 3);
        S.line(cx + 18, cy, cx + 10, cy + 18, hi, 3);
      } else {
        S.ellipse(cx + 21, cy, 11, 9, main, hi);
      }
      S.disc(cx + 22, cy - 4, 2, shade);
      S.disc(cx + 22, cy + 4, 2, shade);
      // 4 sprawling pentadactyl limbs!
      for (const [lx, sy] of [[8, -1], [8, 1], [-12, -1], [-12, 1]] as const) {
        S.line(cx + lx, cy + sy * 4, cx + lx + 3, cy + sy * 15, hi, 2);
        S.line(cx + lx + 3, cy + sy * 15, cx + lx + 8, cy + sy * 18, main, 2);
      }
      break;
    }

    case 'turtle': {
      // Sutured costal-plate oval carapace + 4 marine paddles + beaked skull + tail
      S.ellipse(cx - 2, cy, 20, 16, main, hi);
      S.ellipse(cx - 2, cy, 15, 11, shade, main);
      // Neural & costal sutures
      S.line(cx - 16, cy, cx + 12, cy, hi, 2);
      for (let x = cx - 12; x <= cx + 8; x += 5) {
        S.line(x, cy - 11, x, cy + 11, hi);
      }
      // Head & hooked beak
      S.ellipse(cx + 23, cy, 6, 4.5, hi, main);
      S.set(cx + 25, cy - 2, shade);
      // 4 flippers & tail
      S.line(cx + 11, cy - 13, cx + 22, cy - 23, hi, 3);
      S.line(cx + 11, cy + 13, cx + 22, cy + 23, hi, 3);
      S.line(cx - 15, cy - 12, cx - 25, cy - 19, main, 2);
      S.line(cx - 15, cy + 12, cx - 25, cy + 19, main, 2);
      S.line(cx - 22, cy, cx - 32, cy + 2, main, 2);
      break;
    }

    case 'croc': {
      // Osteoderm-armored crocodylomorph skeleton with long toothy rostrum & keeled tail
      S.line(cx - 39, cy + 2, cx + 12, cy, hi, 3);
      // Dorsal osteoderm scute rows
      for (let x = cx - 32; x <= cx + 10; x += 4) {
        S.set(x, cy - 3, hi);
        S.line(x, cy, x - 1, cy + 6, main);
      }
      // Elongated skull + tooth row
      S.line(cx + 12, cy - 4, cx + 38, cy - 1, hi, 3);
      S.line(cx + 12, cy + 4, cx + 37, cy + 3, main, 2);
      for (let tx = 18; tx <= 35; tx += 4) S.set(cx + tx, cy + 1, hi);
      S.disc(cx + 17, cy - 3, 2, shade);
      // Sprawling limbs
      S.line(cx + 7, cy + 3, cx + 12, cy + 15, hi, 2);
      S.line(cx - 12, cy + 3, cx - 8, cy + 15, hi, 2);
      break;
    }

    case 'ceratopsian': {
      // Horned frilled ceratopsian / armored quadrupedal ornithischian skeleton
      S.line(cx - 35, cy + 1, cx + 10, cy - 4, hi, 3);
      for (let x = cx - 12; x <= cx + 8; x += 3) {
        S.line(x, cy - 4, x - 1, cy + 8, main);
        // Dorsal armor plates / neural spines
        S.line(x, cy - 5, x - 2, cy - 11, hi, 2);
      }
      // Massive parietal neck frill + parrot beak + brow/nasal horns!
      S.ellipse(cx + 14, cy - 9, 7, 10, main, hi);
      S.line(cx + 16, cy - 6, cx + 31, cy - 1, hi, 3);
      S.line(cx + 18, cy - 12, cx + 34, cy - 17, hi, 2); // long brow horn!
      S.line(cx + 28, cy - 3, cx + 31, cy - 8, hi, 2);   // nasal horn!
      S.set(cx + 20, cy - 6, shade);
      // Heavy quadrupedal limbs
      S.line(cx - 9, cy - 1, cx - 7, cy + 19, hi, 3);
      S.line(cx + 8, cy - 1, cx + 10, cy + 19, hi, 3);
      break;
    }

    case 'plesiosaur': {
      // Barrel torso + 4 hydrofoil paddles + sinuous multi-vertebra neck + small skull
      if (grade === 4) S.ellipse(cx - 6, cy + 2, 22, 11, shade, null);
      S.ellipse(cx - 6, cy + 2, 16, 8, main, hi);
      S.line(cx - 22, cy + 2, cx - 34, cy + 4, main, 2);
      // 4 wing-like paddles
      S.line(cx + 4, cy - 5, cx + 12, cy - 20, hi, 3);
      S.line(cx + 4, cy + 8, cx + 13, cy + 22, hi, 3);
      S.line(cx - 15, cy - 4, cx - 23, cy - 17, main, 2.5);
      S.line(cx - 15, cy + 7, cx - 23, cy + 19, main, 2.5);
      // Long serpentine S-neck
      S.line(cx + 9, cy, cx + 22, cy - 12, hi, 2.5);
      S.line(cx + 22, cy - 12, cx + 33, cy - 10, hi, 2);
      S.ellipse(cx + 36, cy - 9, 5, 2.5, hi, main);
      break;
    }

    case 'megatherium': {
      // Giant ground sloth / domed glyptodont xenarthran megafauna
      const armored = rng() < 0.42;
      if (armored) {
        // Domed Glyptodon osteoderm carapace + tail club
        S.ellipse(cx - 2, cy + 1, 21, 14, main, hi);
        for (let y = cy - 9; y <= cy + 9; y += 5) {
          for (let x = cx - 16; x <= cx + 12; x += 6) S.set(x, y, shade);
        }
        S.ellipse(cx + 23, cy + 3, 6, 5, hi, main);
        S.line(cx - 23, cy + 4, cx - 36, cy + 2, hi, 3);
        S.disc(cx - 37, cy + 2, 3.5, hi);
        S.line(cx - 11, cy + 12, cx - 11, cy + 20, hi, 3);
        S.line(cx + 10, cy + 12, cx + 10, cy + 20, hi, 3);
      } else {
        // Rearing Megatherium skeleton with huge pelvis, stout tail & curved foreclaws
        S.line(cx - 28, cy + 16, cx - 8, cy + 4, hi, 3);
        S.line(cx - 8, cy + 4, cx + 12, cy - 10, hi, 4);
        for (let k = -4; k <= 8; k += 3) S.line(cx + k, cy - 4, cx + k + 2, cy + 7, main);
        S.ellipse(cx + 18, cy - 14, 7, 4.5, hi, main);
        S.line(cx - 8, cy + 5, cx - 5, cy + 21, hi, 3);
        S.line(cx + 10, cy - 7, cx + 24, cy + 2, hi, 2.5);
        S.line(cx + 24, cy + 2, cx + 30, cy + 6, hi, 1.5); // giant claws!
        S.line(cx + 24, cy + 2, cx + 29, cy + 9, hi, 1.5);
      }
      break;
    }

    case 'trackway': {
      // Alternating 3-toed tridactyl / pentadactyl trackway impressed across ripple-marked slab
      for (let ry = -18; ry <= 18; ry += 9) {
        S.line(cx - 34, cy + ry, cx + 34, cy + ry + 2, shade);
      }
      const prints = [[-22, 6, 0.2], [0, -7, 0.15], [21, 5, 0.22]] as const;
      for (const [px, py, rot] of prints) {
        const bx = cx + px, by = cy + py;
        S.disc(bx, by, 4, shade);
        for (const da of [-0.55, 0, 0.55]) {
          const a = rot + da;
          S.line(bx, by, bx + Math.cos(a) * 10, by + Math.sin(a) * 10, shade, 3);
          S.line(bx + 1, by - 1, bx + Math.cos(a) * 9, by + Math.sin(a) * 9, hi, 1);
        }
      }
      break;
    }

    case 'egg_clutch': {
      // Paired radial ring of elongated dinosaur/amniote fossilized eggs in nest sediment
      S.ellipse(cx, cy, 28, 17, shade, null);
      const nEggs = 8;
      for (let i = 0; i < nEggs; i++) {
        const a = (i * Math.PI * 2) / nEggs + 0.2;
        const ex = cx + Math.cos(a) * 15;
        const ey = cy + Math.sin(a) * 8.5;
        S.ellipse(ex, ey, 5.2, 3.4, main, hi);
        S.set(ex - 1, ey - 1, hi);
      }
      if (grade === 4) {
        // Curled embryonic skeleton visible inside central cracked egg!
        S.ellipse(cx, cy, 6.5, 4.5, shade, hi);
        S.line(cx - 3, cy + 1, cx + 2, cy - 2, accent, 1.5);
        S.disc(cx + 3, cy - 1, 1.5, accent);
      }
      break;
    }

    case 'coprolite': {
      // Spiral heteropolar phosphatic bromalite / Zoophycos-Cruziana spreiten burrow!
      const isBurrow = rng() < 0.5;
      if (isBurrow) {
        // Bilobed Cruziana / spiral Zoophycos trace with chevron scratch ridges
        S.line(cx - 32, cy - 3, cx + 32, cy - 1, main, 5);
        S.line(cx - 32, cy + 4, cx + 32, cy + 6, main, 5);
        S.line(cx - 32, cy + 1, cx + 32, cy + 3, shade, 2);
        for (let x = -28; x <= 28; x += 5) {
          S.line(cx + x, cy + 1, cx + x - 4, cy - 6, hi);
          S.line(cx + x, cy + 2, cx + x - 4, cy + 9, hi);
        }
      } else {
        // Coiled phosphatic spiral coprolite with bone/scale inclusions
        for (let k = 0; k < 5; k++) {
          const x = cx - 18 + k * 9;
          const r = 9 - Math.abs(k - 1.8) * 1.6;
          S.ellipse(x, cy, 6, Math.max(3, r), main, hi);
          S.line(x - 3, cy - r + 1, x - 2, cy + r - 1, shade);
        }
        if (grade >= 3) {
          S.line(cx - 6, cy - 2, cx + 2, cy + 2, accent);
          S.set(cx + 8, cy - 1, accent);
        }
      }
      break;
    }

    case 'hominin': {
      // Upright bipedal Hominin / Homo sapiens anatomical plate + ochre cave-handprint & knapped handaxe
      if (grade >= 3) {
        // Warm ochre/aura contour + cave-wall hand stencil on left
        S.ellipse(cx + 2, cy, 12, 24, shade, null);
        const hx = cx - 26, hy = cy - 6;
        S.disc(hx, hy + 2, 4.5, accent);
        for (let f = -2; f <= 2; f++) {
          const ang = -Math.PI / 2 + f * 0.34;
          S.line(hx, hy + 1, hx + Math.cos(ang) * 9, hy + 1 + Math.sin(ang) * 9, accent, 1.4);
        }
      }
      // Globular high-vaulted cranium + orthognathic jaw & orbit
      S.disc(cx + 2, cy - 18, 5.5, hi);
      S.ellipse(cx + 3, cy - 15, 4, 3.5, main, hi);
      S.set(cx + 4, cy - 18, shade);
      // Upright S-curved spine, broad clavicles & ribcage
      S.line(cx + 1, cy - 12, cx + 1, cy + 3, hi, 2);
      S.line(cx - 7, cy - 10, cx + 9, cy - 10, hi, 2);
      for (let r = -9; r <= -2; r += 2) {
        S.ellipse(cx + 1, cy + r + 1, 5.5, 1.6, main, hi);
      }
      // Bowl-shaped bipedal pelvis & long striding femora/tibiae
      S.ellipse(cx + 1, cy + 3, 5.5, 2.8, hi, main);
      S.line(cx - 2, cy + 5, cx - 6, cy + 15, hi, 2.5);
      S.line(cx - 6, cy + 15, cx - 8, cy + 24, hi, 2);
      S.line(cx + 4, cy + 5, cx + 8, cy + 15, hi, 2.5);
      S.line(cx + 8, cy + 15, cx + 10, cy + 24, hi, 2);
      // Free dexterous arms + raised tool/geological pick in right hand
      S.line(cx - 7, cy - 10, cx - 12, cy, main, 2);
      S.line(cx - 12, cy, cx - 10, cy + 7, hi, 1.5);
      S.line(cx + 9, cy - 10, cx + 16, cy - 4, main, 2);
      S.line(cx + 16, cy - 4, cx + 22, cy - 11, hi, 1.8);
      // Tear-drop Acheulean biface / surveyor hammer head
      S.ellipse(cx + 25, cy - 13, 3.5, 2.2, accent, hi);
      break;
    }

    case 'cetacean': {
      // Streamlined giant baleen/toothed whale with rostrum, throat pleats & horizontal tail flukes
      if (grade >= 2) {
        // Subtle blowhole mist plume above cranium
        for (let my = 1; my <= 4; my++) {
          S.set(cx + 12 - my, cy - 11 - my * 2, accent);
          S.set(cx + 12 + my, cy - 11 - my * 2, hi);
        }
      }
      // Massive fusiform body & arched rostrum
      S.ellipse(cx + 2, cy - 1, 24, 9.5, main, hi);
      S.line(cx + 16, cy - 4, cx + 38, cy - 1, hi, 3.5);
      S.line(cx + 14, cy + 4, cx + 37, cy + 2, main, 2.8);
      // Ventral rorqual throat pleats
      for (let py = 1; py <= 6; py += 2) {
        S.line(cx + 6, cy + py, cx + 31, cy + Math.min(4, py), shade);
      }
      S.set(cx + 19, cy - 2, shade); // eye
      // Long swept pectoral flipper + dorsal fin
      S.line(cx + 8, cy + 5, cx - 2, cy + 20, hi, 3);
      S.line(cx - 10, cy - 8, cx - 15, cy - 14, hi, 2.5);
      // Powerful caudal peduncle & broad horizontal flukes
      S.line(cx - 20, cy - 1, cx - 34, cy, main, 4);
      S.line(cx - 33, cy, cx - 41, cy - 10, hi, 3);
      S.line(cx - 33, cy, cx - 41, cy + 10, hi, 3);
      break;
    }

    case 'pterosaur': {
      // Winged Pterosaur with hypertrophied 4th-digit wing spar, patagium membrane & cranial crest
      const longTail = rng() < 0.38;
      if (grade >= 3) {
        // Actinofibril-striated patagium wing membranes
        for (let s = 0; s <= 12; s++) {
          const t = s / 12;
          S.line(cx - 4, cy + 2, cx - 36 + t * 24, cy - 19 + t * 14, shade, 1.4);
          S.line(cx + 3, cy + 2, cx + 10 + t * 28, cy - 17 + t * 15, shade, 1.4);
        }
      }
      // Compact pneumatic torso + long cervical vertebrae
      S.ellipse(cx - 1, cy + 2, 7.5, 4.5, main, hi);
      S.line(cx + 4, cy, cx + 14, cy - 9, hi, 2.5);
      // Elongated lance-like rostrum + swept occipital crest
      S.line(cx + 14, cy - 9, cx + 32, cy - 8, hi, 2.2);
      S.line(cx + 14, cy - 8, cx + 29, cy - 6, main, 1.5);
      S.line(cx + 14, cy - 10, cx + 4, cy - 18, accent, 2.2);
      S.set(cx + 16, cy - 9, shade);
      // Left & right wing spars (humerus + radius/ulna + giant 4th wing phalanx)
      S.line(cx - 4, cy, cx - 16, cy - 9, hi, 2.2);
      S.line(cx - 16, cy - 9, cx - 38, cy - 18, hi, 1.8);
      S.line(cx + 3, cy + 1, cx + 16, cy - 4, hi, 2.2);
      S.line(cx + 16, cy - 4, cx + 38, cy - 15, hi, 1.8);
      // Three small clawed wing fingers at wrist + hindlimbs
      for (const d of [-2, 0, 2]) S.line(cx - 16, cy - 9, cx - 18 + d, cy - 13, hi);
      S.line(cx - 5, cy + 5, cx - 11, cy + 16, main, 1.8);
      S.line(cx - 1, cy + 5, cx - 4, cy + 17, main, 1.8);
      if (longTail) {
        S.line(cx - 8, cy + 3, cx - 32, cy + 16, hi, 1.5);
        S.ellipse(cx - 33, cy + 16, 3.5, 2.2, accent, hi);
      }
      break;
    }

    case 'squamate': {
      // Serpentine snake / mosasaur / varanid squamate with kinetic skull & S-curved vertebral column
      const hasLimbs = rng() < 0.48;
      let prevX = cx - 36, prevY = cy + 6;
      for (let i = 1; i <= 26; i++) {
        const t = i / 26;
        const x = cx - 36 + t * 64;
        const y = cy + Math.sin(t * Math.PI * 2.35) * 11;
        const w = Math.max(1.4, Math.sin(Math.pow(t, 0.7) * Math.PI) * 5.2 + 1.2);
        S.line(prevX, prevY, x, y, main, w + 1.2);
        S.line(prevX, prevY - 0.8, x, y - 0.8, hi, Math.max(1, w * 0.55));
        if (i % 2 === 0 && grade <= 3) {
          S.line(x, y, x - 1, y + w + 2.5, hi); // curved ribs!
        }
        prevX = x; prevY = y;
      }
      // Triangular kinetic skull + wide gape & forked tongue / recurved teeth
      const hx = prevX + 4, hy = prevY - 1;
      S.ellipse(hx, hy - 1, 6.5, 3.6, hi, main);
      S.line(hx - 2, hy + 1, hx + 7, hy + 4, main, 2);
      S.set(hx + 2, hy - 2, shade);
      if (grade >= 3) {
        S.line(hx + 7, hy, hx + 12, hy - 2, accent);
        S.line(hx + 7, hy, hx + 12, hy + 2, accent);
      }
      if (hasLimbs) {
        // Sprawling lizard claws or mosasaur hydrofoil paddles
        S.line(cx + 8, cy - 6, cx + 14, cy + 5, hi, 2.4);
        S.line(cx - 14, cy + 7, cx - 20, cy + 17, hi, 2.4);
      }
      break;
    }

    case 'crustacean': {
      // Brachyuran crab / decapod lobster with calcified carapace, stalked eyes & cheliped pincers
      const isCrab = rng() < 0.55;
      if (isCrab) {
        // Broad hexagonal serrated crab carapace
        S.ellipse(cx, cy + 2, 16, 11, main, hi);
        for (let sx = -12; sx <= 12; sx += 4) S.set(cx + sx, cy - 9, hi);
        // Stalked compound eyes
        S.disc(cx - 5, cy - 10, 1.8, accent);
        S.disc(cx + 5, cy - 10, 1.8, accent);
        // Symmetrical crushing chelipeds curving forward
        for (const sgn of [-1, 1]) {
          S.line(cx + sgn * 13, cy - 3, cx + sgn * 24, cy - 12, main, 3);
          S.ellipse(cx + sgn * 23, cy - 15, 5.5, 3.2, hi, main);
          S.line(cx + sgn * 20, cy - 17, cx + sgn * 15, cy - 14, hi, 1.6);
          // 4 pairs of jointed pereiopod walking legs
          for (let leg = 0; leg < 4; leg++) {
            const ly = cy - 1 + leg * 3.8;
            S.line(cx + sgn * 15, ly, cx + sgn * (28 - leg * 1.5), ly + 3, main, 2);
            S.line(cx + sgn * (28 - leg * 1.5), ly + 3, cx + sgn * (34 - leg * 2), ly + 10, hi, 1.4);
          }
        }
      } else {
        // Macruran lobster/shrimp with segmented pleon, tail fan & long antennae
        S.ellipse(cx + 8, cy - 2, 13, 6.5, main, hi);
        for (let seg = 0; seg < 6; seg++) {
          S.ellipse(cx - 6 - seg * 4.2, cy - 1 + seg * 1.1, 3.4, 5.2 - seg * 0.45, main, hi);
        }
        // Uropod tail fan
        S.line(cx - 29, cy + 5, cx - 37, cy + 1, hi, 2.5);
        S.line(cx - 29, cy + 5, cx - 36, cy + 10, hi, 2.5);
        // Forward chelae + long sweeping antennae
        S.line(cx + 18, cy - 1, cx + 31, cy - 7, hi, 2.8);
        S.ellipse(cx + 33, cy - 8, 5, 2.6, hi, main);
        S.line(cx + 20, cy - 5, cx + 40, cy - 16, accent);
        S.line(cx + 20, cy - 4, cx + 41, cy - 11, hi);
        for (let k = -2; k <= 12; k += 4) S.line(cx + k, cy + 4, cx + k - 3, cy + 14, hi, 1.5);
      }
      break;
    }

    case 'arachnid': {
      // Spider or scorpion with prosoma, opisthosoma, 8 jointed legs & chelicerae / metasomal stinger
      const isScorpion = rng() < 0.46;
      if (grade >= 3 && !isScorpion) {
        // Delicate radiating silk strands in amber / shale
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3 + 0.2;
          S.line(cx, cy, cx + Math.cos(ang) * 36, cy + Math.sin(ang) * 21, shade);
        }
      }
      // Prosoma + opisthosoma
      S.ellipse(cx + 7, cy + 1, 6.5, 5.2, hi, main);
      S.ellipse(cx - 7, cy + 2, isScorpion ? 9 : 10.5, isScorpion ? 5.5 : 8, main, hi);
      // 4 pairs of 2-segment arched arachnid legs
      for (let leg = 0; leg < 4; leg++) {
        const kx = cx + 10 - leg * 3.2;
        const spread = -11 + leg * 7.5;
        S.line(kx, cy - 3, kx + spread * 0.6, cy - 15, main, 1.8);
        S.line(kx + spread * 0.6, cy - 15, kx + spread * 1.25, cy - 20 + Math.abs(leg - 1.5) * 2, hi, 1.3);
        S.line(kx, cy + 4, kx + spread * 0.6, cy + 16, main, 1.8);
        S.line(kx + spread * 0.6, cy + 16, kx + spread * 1.25, cy + 21 - Math.abs(leg - 1.5) * 2, hi, 1.3);
      }
      if (isScorpion) {
        // Pedipalp pincers + segmented curved tail ending in venomous aculeus stinger!
        S.line(cx + 13, cy - 3, cx + 25, cy - 9, hi, 2.2);
        S.ellipse(cx + 27, cy - 10, 4.2, 2.2, hi, main);
        S.line(cx + 13, cy + 4, cx + 25, cy + 10, hi, 2.2);
        S.ellipse(cx + 27, cy + 11, 4.2, 2.2, hi, main);
        let tx = cx - 16, ty = cy + 1;
        for (let s = 1; s <= 5; s++) {
          const nx = cx - 16 - Math.sin(s * 0.42) * 14;
          const ny = cy + 1 - s * 3.4;
          S.line(tx, ty, nx, ny, hi, 2.4);
          tx = nx; ty = ny;
        }
        S.disc(tx + 2, ty, 2.4, accent);
        S.line(tx + 3, ty, tx + 8, ty + 2, hi, 1.4);
      } else {
        // Fanged chelicerae + pedipalps & eye cluster
        S.line(cx + 13, cy - 2, cx + 19, cy - 5, hi, 2);
        S.line(cx + 13, cy + 3, cx + 19, cy + 6, hi, 2);
        S.set(cx + 11, cy - 1, accent);
        S.set(cx + 11, cy + 2, accent);
      }
      break;
    }

    case 'coleoid': {
      // Octopus, squid, vampire squid or soft-tissue belemnite with mantle fins, camera eye & sucker arms
      const isOctopus = rng() < 0.45;
      if (isOctopus) {
        S.ellipse(cx - 12, cy - 4, 13, 10, main, hi);
        S.disc(cx - 2, cy - 3, 3.2, hi);
        S.disc(cx - 2, cy - 3, 1.6, shade);
        for (let a = 0; a < 8; a++) {
          const baseAng = -0.85 + (a / 7) * 1.75;
          let ax = cx - 1, ay = cy - 1 + (a - 3.5) * 1.8;
          for (let seg = 1; seg <= 6; seg++) {
            const nx = ax + Math.cos(baseAng + Math.sin(seg * 0.8 + a) * 0.28) * 5.2;
            const ny = ay + Math.sin(baseAng + Math.cos(seg * 0.7 + a) * 0.25) * 3.6;
            S.line(ax, ay, nx, ny, a % 2 === 0 ? hi : main, Math.max(1.2, 3.2 - seg * 0.35));
            if (grade >= 3 && seg % 2 === 0) S.set(nx, ny + 1, accent);
            ax = nx; ay = ny;
          }
        }
      } else {
        // Torpedo squid / belemnite mantle with rhomboidal lateral fins & 8 arms + 2 tentacles
        S.line(cx - 34, cy, cx - 22, cy - 9, hi, 2.5);
        S.line(cx - 34, cy, cx - 22, cy + 9, hi, 2.5);
        S.ellipse(cx - 11, cy, 18, 6.8, main, hi);
        if (grade <= 3) S.line(cx - 28, cy, cx + 3, cy, hi, 1.4); // internal gladius / guard
        S.disc(cx + 5, cy - 2, 2.8, hi);
        S.set(cx + 5, cy - 2, shade);
        for (let a = -3; a <= 3; a++) {
          S.line(cx + 8, cy + a * 0.9, cx + 25, cy + a * 2.4, a % 2 === 0 ? hi : main, 1.6);
        }
        // Two long feeding tentacles with clubs
        S.line(cx + 8, cy - 1, cx + 37, cy - 7, hi, 1.4);
        S.ellipse(cx + 38, cy - 7, 3, 1.6, accent, hi);
        S.line(cx + 8, cy + 2, cx + 37, cy + 8, hi, 1.4);
        S.ellipse(cx + 38, cy + 8, 3, 1.6, accent, hi);
      }
      break;
    }

    case 'jellyfish': {
      // Translucent medusa bell with radial gastrovascular canals, frilled oral arms & trailing tentacles
      S.ellipse(cx, cy - 7, 19, 11, shade, hi);
      S.ellipse(cx, cy - 8, 15, 8, main, null);
      // Scalloped bell margin & radial canals
      S.line(cx - 19, cy - 3, cx + 19, cy - 3, hi, 2);
      for (let k = -14; k <= 14; k += 7) {
        S.line(cx, cy - 16, cx + k, cy - 3, hi);
      }
      // Four central oral arms + fine trailing nematocyst tentacles
      for (let arm = -1.5; arm <= 1.5; arm += 1) {
        let ox = cx + arm * 3.5, oy = cy - 2;
        for (let s = 1; s <= 5; s++) {
          const nx = ox + Math.sin(s * 1.1 + arm) * 2.4;
          const ny = oy + 4.2;
          S.line(ox, oy, nx, ny, hi, 2);
          ox = nx; oy = ny;
        }
      }
      for (let t = -16; t <= 16; t += 4) {
        S.line(cx + t, cy - 2, cx + t + Math.sin(t) * 3, cy + 19, grade >= 3 ? accent : shade);
      }
      break;
    }

    case 'angiosperm': {
      // Broad-leaved flowering angiosperm branch with netted-vein leaf & radial 5-petal blossom
      S.line(cx - 32, cy + 15, cx + 8, cy - 3, main, 2.5);
      // Netted-vein dicot leaf on left
      S.ellipse(cx - 13, cy - 4, 13, 7, main, hi);
      S.line(cx - 25, cy - 4, cx - 1, cy - 4, hi, 1.4);
      for (let vx = -20; vx <= -6; vx += 4) {
        S.line(cx + vx, cy - 4, cx + vx + 3, cy - 9, shade);
        S.line(cx + vx, cy - 4, cx + vx + 3, cy + 1, shade);
      }
      // Radial 5-petaled flower blossom on right with stamen corona!
      const fx = cx + 17, fy = cy - 4;
      for (let p = 0; p < 5; p++) {
        const ang = -Math.PI / 2 + (p * Math.PI * 2) / 5;
        const px = fx + Math.cos(ang) * 8.5;
        const py = fy + Math.sin(ang) * 8.5;
        S.ellipse(px, py, 5.2, 4.4, hi, main);
      }
      S.disc(fx, fy, 4.2, grade >= 3 ? accent : shade);
      for (let s = 0; s < 6; s++) {
        const ang = (s * Math.PI) / 3;
        S.set(fx + Math.cos(ang) * 3, fy + Math.sin(ang) * 3, hi);
      }
      break;
    }

    case 'conifer': {
      // Gymnosperm conifer cone + needle shoot OR bilobed Ginkgo fan-leaf with dichotomous venation
      const isGinkgo = rng() < 0.42;
      if (isGinkgo) {
        S.line(cx - 22, cy + 17, cx - 4, cy + 5, main, 2.4);
        // Bilobed fan-shaped Ginkgo lamina
        for (let r = 2; r <= 24; r++) {
          for (let a = -0.95; a <= 0.65; a += 0.04) {
            if (Math.abs(a + 0.15) < 0.11 && r > 13) continue; // median notch!
            const x = cx - 4 + Math.cos(a - 0.35) * r * 1.25;
            const y = cy + 5 + Math.sin(a - 0.35) * r;
            const isRim = r >= 22;
            const isVein = Math.abs(((a * 18) % 1)) < 0.16;
            S.set(x, y, isRim ? hi : isVein ? shade : main);
          }
        }
      } else {
        // Needle-laden conifer bough + overlapping ovuliferous woody seed cone
        S.line(cx - 34, cy - 8, cx + 26, cy - 2, main, 2.6);
        for (let nx = -30; nx <= 22; nx += 4) {
          S.line(cx + nx, cy - 5, cx + nx + 3, cy - 15, hi);
          S.line(cx + nx, cy - 4, cx + nx + 2, cy + 5, main);
        }
        // Woody ovulate cone hanging on right
        const kx = cx + 10, ky = cy + 7;
        S.ellipse(kx, ky, 9.5, 12.5, main, hi);
        for (let row = -8; row <= 8; row += 4) {
          for (let col = -5; col <= 5; col += 5) {
            S.ellipse(kx + col, ky + row, 3.2, 2.2, hi, shade);
          }
        }
      }
      break;
    }

    case 'ornithischian': {
      // Armored Stegosaur / Ankylosaur / Crested Hadrosaur with dorsal plates & tail weaponry
      const hasClub = rng() < 0.5;
      // Arched quadrupedal trunk, heavy hindlimb & shorter forelimb
      S.ellipse(cx + 1, cy + 2, 16, 8.5, main, hi);
      S.line(cx - 7, cy + 8, cx - 9, cy + 21, hi, 3.5);
      S.line(cx + 10, cy + 9, cx + 11, cy + 21, hi, 3);
      // Small low-browsing beak & head (+ optional hadrosaur crest)
      S.line(cx + 15, cy + 1, cx + 26, cy + 4, main, 3.5);
      S.ellipse(cx + 28, cy + 4, 5.5, 3.2, hi, main);
      // Alternating diamond dorsal stegosaur plates / osteoderm scutes!
      for (let px = -14; px <= 12; px += 6) {
        const ph = 8 - Math.abs(px + 1) * 0.25;
        S.line(cx + px - 2, cy - 6, cx + px, cy - 6 - ph, accent, 3);
        S.line(cx + px + 2, cy - 6, cx + px, cy - 6 - ph, hi, 2);
      }
      // Muscular tail ending in either 4-spiked thagomizer or fused ankylosaur tail club!
      S.line(cx - 14, cy + 1, cx - 35, cy + 3, hi, 3.4);
      if (hasClub) {
        S.ellipse(cx - 37, cy + 3, 5, 3.8, accent, hi);
      } else {
        S.line(cx - 33, cy + 2, cx - 39, cy - 6, hi, 1.8);
        S.line(cx - 35, cy + 3, cx - 41, cy - 3, hi, 1.8);
      }
      break;
    }

    case 'proboscidean': {
      // Mammoth, Mastodon or Elephant with high-domed skull, sweeping spiral tusks & prehensile trunk
      S.ellipse(cx - 4, cy + 1, 17, 11, main, hi);
      // High-domed cranium
      S.ellipse(cx + 14, cy - 6, 7.5, 8.5, hi, main);
      S.set(cx + 17, cy - 7, shade);
      // Four gravigrade pillar limbs
      for (const lx of [-15, -8, 6, 12]) {
        S.line(cx + lx, cy + 10, cx + lx, cy + 22, lx % 2 === 0 ? hi : main, 3.4);
      }
      S.line(cx - 20, cy - 2, cx - 26, cy + 8, main, 2); // short tail
      // Prehensile muscular trunk (preserved in permafrost / extant / outline)
      if (grade >= 2) {
        S.line(cx + 20, cy - 3, cx + 25, cy + 10, main, 3.2);
        S.line(cx + 25, cy + 10, cx + 21, cy + 18, main, 2.5);
      }
      // Magnificent upward-spiraling ivory tusks!
      let tx = cx + 19, ty = cy - 1;
      for (let s = 1; s <= 8; s++) {
        const ang = 0.45 - s * 0.19;
        const nx = tx + Math.cos(ang) * 3.1;
        const ny = ty + Math.sin(ang) * 3.1;
        S.line(tx, ty, nx, ny, grade >= 3 ? accent : hi, 2.4);
        tx = nx; ty = ny;
      }
      break;
    }

    case 'carnivoran': {
      // Saber-toothed felid / dire wolf / bear with lithe cursorial skeleton & hypertrophied canines
      const isSaber = rng() < 0.55;
      S.ellipse(cx - 1, cy - 1, 15, 6.8, main, hi);
      // Ribcage bars
      for (let rx = -6; rx <= 8; rx += 3) S.line(cx + rx, cy - 6, cx + rx - 1, cy + 4, shade);
      // Powerful neck & predatory skull with sagittal crest
      S.line(cx + 11, cy - 3, cx + 20, cy - 9, hi, 4);
      S.ellipse(cx + 24, cy - 10, 6.8, 4.6, hi, main);
      S.line(cx + 21, cy - 6, cx + 29, cy - 4, main, 2.2); // lower jaw
      S.set(cx + 26, cy - 11, shade);
      if (isSaber) {
        // Twin curved dirk-tooth saber canines!
        S.line(cx + 29, cy - 8, cx + 28, cy + 1, accent, 2.2);
        S.line(cx + 27, cy - 8, cx + 26, cy, hi, 1.5);
      }
      // Striding digitigrade fore- and hindlimbs with retractile claws
      S.line(cx + 10, cy + 4, cx + 16, cy + 20, hi, 2.8);
      S.line(cx + 6, cy + 5, cx + 9, cy + 20, main, 2.4);
      S.line(cx - 12, cy + 3, cx - 18, cy + 13, hi, 3);
      S.line(cx - 18, cy + 13, cx - 14, cy + 21, hi, 2.4);
      S.line(cx - 15, cy - 2, cx - 32, cy - 6 + (isSaber ? 8 : 0), hi, 2.2);
      break;
    }

    case 'bat': {
      // Chiropteran bat with spread 5-digit dactylopatagium wing membranes, large ears & biosonar arcs
      if (grade >= 3) {
        // Ultrasonic echolocation arcs radiating forward!
        for (let r = 6; r <= 14; r += 4) {
          for (let a = -0.6; a <= 0.6; a += 0.15) {
            S.set(cx + Math.cos(a - Math.PI / 2) * r, cy - 13 + Math.sin(a - Math.PI / 2) * r, accent);
          }
        }
      }
      // Webbed wing membranes stretched between elongated metacarpals
      for (const sgn of [-1, 1]) {
        const wx = cx + sgn * 15, wy = cy - 9;
        S.line(cx + sgn * 4, cy - 3, wx, wy, hi, 2.2); // forearm
        S.line(wx, wy, wx + sgn * 2, wy - 5, accent, 1.5); // clawed thumb
        const tips = [
          [cx + sgn * 39, cy - 12],
          [cx + sgn * 35, cy + 2],
          [cx + sgn * 24, cy + 9],
          [cx + sgn * 13, cy + 11],
        ] as const;
        for (let f = 0; f < tips.length; f++) {
          const [tx, ty] = tips[f];
          // Fill subtle membrane between fingers
          for (let m = 1; m <= 5; m++) {
            const u = m / 6;
            S.line(wx, wy, cx + sgn * 5 + (tx - cx - sgn * 5) * u, cy + 6 + (ty - cy - 6) * u, shade);
          }
          S.line(wx, wy, tx, ty, hi, 1.4);
        }
      }
      // Compact furry torso, large pinnae ears & hindfeet + uropatagium
      S.ellipse(cx, cy, 5.2, 7.5, main, hi);
      S.disc(cx, cy - 9, 4, hi);
      S.line(cx - 3, cy - 11, cx - 6, cy - 17, hi, 2);
      S.line(cx + 3, cy - 11, cx + 6, cy - 17, hi, 2);
      S.line(cx - 3, cy + 7, cx - 6, cy + 16, hi, 1.6);
      S.line(cx + 3, cy + 7, cx + 6, cy + 16, hi, 1.6);
      break;
    }

    case 'raptor': {
      // Soaring/striking Eagle, Owl, Falcon or Terror Bird with hooked raptor beak, keen eye & talons
      // Swept primary-feathered wings
      for (const sgn of [-1, 1]) {
        S.line(cx + sgn * 4, cy - 2, cx + sgn * 24, cy - 13, hi, 3.2);
        S.line(cx + sgn * 24, cy - 13, cx + sgn * 38, cy - 7, hi, 2.4);
        for (let f = 0; f < 6; f++) {
          const fx = cx + sgn * (12 + f * 4.5);
          S.line(fx, cy - 8, fx + sgn * 3, cy + 3 - f * 0.6, f % 2 === 0 ? main : hi, 2);
        }
      }
      // Torso, fanned tail rectrices, raptor head & hooked tomial beak
      S.ellipse(cx, cy + 1, 7, 9, main, hi);
      for (let t = -3; t <= 3; t++) {
        S.line(cx + t, cy + 9, cx + t * 2.2, cy + 20, t % 2 === 0 ? hi : main, 1.8);
      }
      S.disc(cx + 2, cy - 10, 4.8, hi);
      S.line(cx + 6, cy - 11, cx + 13, cy - 9, accent, 2.4);
      S.line(cx + 13, cy - 9, cx + 12, cy - 5, accent, 1.8); // sharp hook!
      S.set(cx + 4, cy - 11, shade);
      // Forward-striking zygodactyl/anisodactyl talons
      S.line(cx - 4, cy + 8, cx - 9, cy + 16, hi, 2);
      S.line(cx + 4, cy + 8, cx + 9, cy + 16, hi, 2);
      S.line(cx + 9, cy + 16, cx + 13, cy + 18, accent, 1.4);
      S.line(cx - 9, cy + 16, cx - 13, cy + 18, accent, 1.4);
      break;
    }

    case 'penguin': {
      // Upright Giant Eocene / Modern Penguin with countershaded torpedo torso & hydrofoil flippers
      S.ellipse(cx, cy + 2, 10, 17, shade, hi);
      S.ellipse(cx + 2.5, cy + 4, 6.5, 13, hi, null); // bright countershaded belly!
      // Streamlined head, eye & stout spear-like bill
      S.disc(cx + 1, cy - 15, 5.8, shade);
      S.disc(cx + 3, cy - 15, 2.2, accent);
      S.set(cx + 3, cy - 15, shade);
      S.line(cx + 6, cy - 15, cx + 17, cy - 14, hi, 2.4);
      S.line(cx + 6, cy - 13, cx + 15, cy - 13, main, 1.6);
      // Stiffened hydrofoil flipper-wings
      S.line(cx - 8, cy - 7, cx - 18, cy + 8, hi, 3.2);
      S.line(cx + 9, cy - 6, cx + 19, cy + 8, main, 2.8);
      // Webbed feet & short stiff tail prop
      S.line(cx - 4, cy + 19, cx - 8, cy + 22, accent, 2.4);
      S.line(cx + 4, cy + 19, cx + 9, cy + 22, accent, 2.4);
      S.line(cx - 8, cy + 16, cx - 15, cy + 20, shade, 2.2);
      break;
    }

    case 'starfish': {
      // Pentaradial Asterozoan Sea Star or Ophiuroid Brittle Star with ambulacral grooves & ossicles
      const isBrittle = rng() < 0.38;
      S.disc(cx, cy, isBrittle ? 6.5 : 8.5, main);
      for (let i = 0; i < 5; i++) {
        const ang = -Math.PI / 2 + (i * Math.PI * 2) / 5 + 0.12;
        const len = isBrittle ? 24 : 21;
        let ax = cx, ay = cy;
        for (let s = 1; s <= 7; s++) {
          const t = s / 7;
          const bend = isBrittle ? Math.sin(s * 0.7 + i) * 0.22 : 0.04;
          const nx = cx + Math.cos(ang + bend) * (len * t) * 1.15;
          const ny = cy + Math.sin(ang + bend) * (len * t);
          const w = isBrittle ? Math.max(1.3, 3.2 - t * 1.6) : Math.max(1.8, (1 - t * 0.72) * 7.5);
          S.line(ax, ay, nx, ny, main, w + 1);
          S.line(ax, ay, nx, ny, hi, Math.max(1, w * 0.45));
          if (s % 2 === 0) {
            const px = -Math.sin(ang) * (w * 0.7 + 1.5);
            const py = Math.cos(ang) * (w * 0.7 + 1.5);
            S.set(nx + px, ny + py, grade >= 3 ? accent : hi);
            S.set(nx - px, ny - py, grade >= 3 ? accent : hi);
          }
          ax = nx; ay = ny;
        }
      }
      S.disc(cx, cy, 2.5, shade);
      break;
    }

    case 'worm': {
      // Annulated Polychaete Bristle Worm, Priapulid or Spined Lobopodian (Hallucigenia)
      const isLobopod = rng() < 0.35;
      let wx = cx - 34, wy = cy + 2;
      for (let i = 1; i <= 20; i++) {
        const t = i / 20;
        const nx = cx - 34 + t * 68;
        const ny = cy + Math.sin(t * Math.PI * 2.1) * (isLobopod ? 4 : 9);
        S.line(wx, wy, nx, ny, main, isLobopod ? 4.2 : 5.4);
        S.set(nx, ny - 1, hi);
        if (isLobopod && i >= 3 && i <= 17 && i % 2 === 1) {
          // Paired dorsal defensive spines + ventral lobopod legs!
          S.line(nx, ny - 2, nx - 2, ny - 14, accent, 1.5);
          S.line(nx, ny + 2, nx - 1, ny + 12, hi, 1.5);
        } else if (!isLobopod) {
          // Biramous parapodial bristle bundles (chaetae)
          S.line(nx, ny - 3, nx - 2, ny - 8, hi);
          S.line(nx, ny + 3, nx - 2, ny + 8, hi);
        }
        wx = nx; wy = ny;
      }
      // Eversible pharynx / head prostomium tentacles
      S.disc(wx + 2, wy, 3.5, hi);
      S.line(wx + 4, wy - 1, wx + 9, wy - 4, accent);
      S.line(wx + 4, wy + 1, wx + 9, wy + 4, accent);
      break;
    }
  }
}

export function paintPixelSpecimen(canvas: HTMLCanvasElement, card: SpecimenCard, tick = 0): void {
  canvas.width = PX_W;
  canvas.height = PX_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.imageSmoothingEnabled = false;
  ctx.putImageData(renderPixelSpecimenBuffer(card, tick), 0, 0);
}

export const SHARE_CARD_W = 640;
export const SHARE_CARD_H = 1000;

export const SHARE_SEAL_GEOMETRY = {
  cell: 11,
  n: 12,
  quietX: 414,
  quietY: 658,
  quietSize: 192,
  matrixX: 444,
  matrixY: 688,
  matrixSize: 132,
} as const;

const SHARE_TEXT_TOKEN_RE =
  /[“‘（《「『(\[]?[A-Za-z0-9À-ÖØ-öø-ÿ'’%+°]+(?:,[0-9]{3}|\.[0-9]+)*(?:-(?=[A-Za-z0-9])|[”’）》」』)\],.;:!?—，。、；：！？]+)?|[“‘（《「『(\[]?[\u3400-\u9fff\uf900-\ufaff][”’）》」』)\],.;:!?—，。、；：！？]*|\s+|./gu;

export function wrapShareCardText(
  text: string,
  measureWidth: (s: string) => number,
  maxWidth: number,
  maxLines: number
): { lines: string[]; truncated: boolean } {
  const clean = text.trim();
  if (!clean) return { lines: [], truncated: false };
  const tokens = clean.match(SHARE_TEXT_TOKEN_RE) ?? [clean];
  const lines: string[] = [];
  let cur = '';

  for (const tok of tokens) {
    if (!cur && /^\s+$/.test(tok)) continue;
    const next = cur + tok;
    if (cur && measureWidth(next.trimEnd()) > maxWidth) {
      lines.push(cur.trimEnd());
      cur = /^\s+$/.test(tok) ? '' : tok;
    } else {
      cur = next;
    }
  }
  if (cur.trim()) lines.push(cur.trimEnd());

  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    let last = kept[maxLines - 1].replace(/[.,;:!?，。、；：！？\s]+$/u, '');
    while (last.length > 1 && measureWidth(`${last}…`) > maxWidth) {
      last = last.slice(0, -1).trimEnd();
    }
    kept[maxLines - 1] = `${last}…`;
    return { lines: kept, truncated: true };
  }
  return { lines, truncated: false };
}

function drawRoundedPanel(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke: string
): void {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = stroke;
  g.lineWidth = 1;
  g.stroke();
}

// Export a shareable 640x1000 Museum Specimen Card PNG with 6-axis radar values, take-home vignette & 12x12 binary pixel seal
export function renderShareCardPng(card: SpecimenCard, lang: Lang = 'en'): { canvas: HTMLCanvasElement; code: string } {
  const disp = localizeSpecimen(card, lang);
  const zh = lang === 'zh';
  const code = encodeSpecimenSeal(card.speciesId, card.grade);
  const W = SHARE_CARD_W;
  const H = SHARE_CARD_H;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d')!;

  const tierBg: Record<number, [string, string]> = {
    0: ['#272b38', '#141720'],
    1: ['#1e40af', '#0d1d4a'],
    2: ['#6b21a8', '#250e4d'],
    3: ['#b45309', '#451d04'],
    4: ['#9d174d', '#2b0d3a'],
  };
  const [cTop, cBot] = tierBg[card.tier] ?? tierBg[0];
  const grad = g.createLinearGradient(0, 0, W * 0.5, H);
  grad.addColorStop(0, cTop);
  grad.addColorStop(1, cBot);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // Subtle museum monograph inner frame hairline
  g.strokeStyle = 'rgba(248, 250, 252, 0.14)';
  g.lineWidth = 1;
  g.strokeRect(14.5, 22.5, W - 29, H - 45);

  // ICS Stratigraphic Top & Bottom Ribbons
  g.fillStyle = card.icsColor;
  g.fillRect(0, 0, W, 14);
  g.fillRect(0, H - 14, W, 14);

  // Pixel Specimen Art scaled 4.5x crisp (112x68 -> 504x306)
  const pxCanvas = document.createElement('canvas');
  paintPixelSpecimen(pxCanvas, card, 2);
  g.fillStyle = '#0b0e15';
  g.fillRect(62, 28, 516, 318);
  g.imageSmoothingEnabled = false;
  g.drawImage(pxCanvas, 68, 34, 504, 306);
  g.strokeStyle = card.icsColor;
  g.lineWidth = 3.5;
  g.strokeRect(64, 30, 512, 314);

  // Identity & Stratigraphic Header
  const titleText = disp.commonName || disp.binomial;
  const subBinomial = `${disp.extinct ? '† ' : '🌿 '}${disp.binomial} · ${disp.authority}`;
  g.textAlign = 'center';
  g.fillStyle = '#ffffff';
  g.font = 'bold 26px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
  g.fillText(titleText, W / 2, 378, 580);

  g.font = 'italic 17px Georgia, "Times New Roman", serif';
  g.fillStyle = '#e2e8f0';
  g.fillText(subBinomial, W / 2, 407, 580);

  const ageLabel = zh ? formatMaZh(disp.fadMa) : formatMaEn(disp.fadMa);
  g.font = 'bold 17.5px ui-monospace, "Noto Sans SC", Menlo, monospace';
  g.fillStyle = '#fde68a';
  g.fillText(
    zh
      ? `${disp.tierKey} · 评分 ${disp.score} · G${disp.grade}  |  ${disp.period}（${ageLabel}）`
      : `${disp.tierKey} · SCORE ${disp.score} · G${disp.grade}  |  ${disp.period} (${ageLabel})`,
    W / 2,
    436,
    580
  );
  g.font = '500 14.5px "Noto Sans SC", system-ui, sans-serif';
  g.fillStyle = '#cbd5e1';
  g.fillText(`${disp.specimenElement} · ${disp.modernOutcrop}`, W / 2, 461, 580);

  // Take-Home Paleobiological Sentence Panel (disp.vignette)
  const vigX = 28;
  const vigY = 478;
  const vigW = 584;
  const vigH = 128;
  drawRoundedPanel(g, vigX, vigY, vigW, vigH, 6, 'rgba(10, 13, 21, 0.76)', 'rgba(226, 232, 240, 0.22)');
  g.fillStyle = card.icsColor;
  g.fillRect(vigX, vigY + 2, 4, vigH - 4);

  g.textAlign = 'left';
  g.font = 'bold 11.5px ui-monospace, "Noto Sans SC", system-ui, sans-serif';
  g.fillStyle = '#fbbf24';
  g.fillText(zh ? '演化与埋藏志要 · TAKE-HOME' : 'PALEOBIOLOGICAL TAKE-HOME', vigX + 18, vigY + 21);

  g.textAlign = 'right';
  g.font = '600 11.5px ui-monospace, "Noto Sans SC", Menlo, monospace';
  g.fillStyle = '#94a3b8';
  g.fillText(disp.physicalSize, vigX + vigW - 16, vigY + 21, 250);

  const quotedVignette = `“${disp.vignette}”`;
  const vigInnerW = vigW - 34;
  const fontSpecs: Array<{ size: number; lineH: number; maxLines: number }> = [
    { size: 15, lineH: 22, maxLines: 3 },
    { size: 14, lineH: 20, maxLines: 4 },
    { size: 13, lineH: 17.5, maxLines: 5 },
  ];
  let chosenFont = fontSpecs[fontSpecs.length - 1];
  let wrappedLines: string[] = [];
  for (const spec of fontSpecs) {
    g.font = `500 ${spec.size}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
    const res = wrapShareCardText(quotedVignette, s => g.measureText(s).width, vigInnerW, spec.maxLines);
    chosenFont = spec;
    wrappedLines = res.lines;
    if (!res.truncated) break;
  }
  g.font = `500 ${chosenFont.size}px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
  g.fillStyle = '#f1f5f9';
  g.textAlign = 'left';
  const bodyZoneTop = vigY + 30;
  const bodyZoneH = vigH - 38;
  const totalTextH = wrappedLines.length * chosenFont.lineH;
  const firstBaseline = bodyZoneTop + Math.max(0, (bodyZoneH - totalTextH) / 2) + chosenFont.size;
  wrappedLines.forEach((ln, idx) => {
    g.fillText(ln, vigX + 18, firstBaseline + idx * chosenFont.lineH, vigInnerW);
  });

  // Bottom 2-Column Row: Left = 6-Axis Radar + Axis Values | Right = 12x12 Optical Binary Seal
  const rowY = 618;
  const rowH = 310;
  const radX = 28;
  const radW = 368;
  drawRoundedPanel(g, radX, rowY, radW, rowH, 6, 'rgba(10, 13, 21, 0.76)', 'rgba(226, 232, 240, 0.22)');

  g.textAlign = 'left';
  g.font = 'bold 12.5px "Noto Sans SC", system-ui, sans-serif';
  g.fillStyle = '#f1f5f9';
  g.fillText(zh ? '校准六维古生物属性' : '6-AXIS PALEOBIOLOGY', radX + 16, rowY + 22);

  g.textAlign = 'right';
  g.font = 'bold 12.5px ui-monospace, Menlo, monospace';
  g.fillStyle = '#fde68a';
  g.fillText(zh ? `综合 ${disp.score}` : `SCORE ${disp.score}`, radX + radW - 16, rowY + 22);

  g.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(radX + 14, rowY + 31);
  g.lineTo(radX + radW - 14, rowY + 31);
  g.stroke();

  // 6-Spoke Hexagonal Radar Polygon + Vertex Labels & Scores
  const cx = radX + radW / 2; // 212
  const cy = rowY + 113;      // 731
  const rMax = 49;
  const axes = disp.axes;
  const nAxes = axes.length;
  const radarPt = (i: number, norm: number): [number, number] => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / nAxes;
    return [cx + Math.cos(ang) * rMax * norm, cy + Math.sin(ang) * rMax * norm];
  };

  for (const frac of [0.33, 0.66, 1.0]) {
    g.beginPath();
    axes.forEach((_, i) => {
      const [px, py] = radarPt(i, frac);
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    });
    g.closePath();
    g.strokeStyle = 'rgba(203, 213, 225, 0.24)';
    g.lineWidth = 1;
    g.stroke();
  }

  axes.forEach((_, i) => {
    const [xEnd, yEnd] = radarPt(i, 1.0);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(xEnd, yEnd);
    g.strokeStyle = 'rgba(203, 213, 225, 0.24)';
    g.lineWidth = 1;
    g.stroke();
  });

  const polyStrokes = ['#94a3b8', '#60a5fa', '#c084fc', '#fbbf24', '#f472b6'];
  const polyFills = [
    'rgba(148, 163, 184, 0.30)',
    'rgba(96, 165, 250, 0.32)',
    'rgba(192, 132, 252, 0.32)',
    'rgba(251, 191, 36, 0.34)',
    'rgba(244, 114, 182, 0.34)',
  ];
  const axisValueColors = ['#e2e8f0', '#93c5fd', '#d8b4fe', '#fde68a', '#f9a8d4'];
  const polyStroke = polyStrokes[card.tier] ?? '#fbbf24';
  const polyFill = polyFills[card.tier] ?? 'rgba(251, 191, 36, 0.32)';

  g.beginPath();
  axes.forEach((ax, i) => {
    const norm = Math.max(0.12, Math.min(1, ax.score / 155));
    const [px, py] = radarPt(i, norm);
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  });
  g.closePath();
  g.fillStyle = polyFill;
  g.fill();
  g.strokeStyle = polyStroke;
  g.lineWidth = 2.2;
  g.stroke();

  axes.forEach((ax, i) => {
    const norm = Math.max(0.12, Math.min(1, ax.score / 155));
    const [px, py] = radarPt(i, norm);
    g.beginPath();
    g.arc(px, py, 2.8, 0, Math.PI * 2);
    g.fillStyle = '#ffffff';
    g.fill();
    g.strokeStyle = polyStroke;
    g.lineWidth = 1.4;
    g.stroke();
  });

  const shortEn = ['VOL', 'DUR', 'TAP', 'ABN', 'ECO', 'DST'];
  g.font = 'bold 12px ui-monospace, "Noto Sans SC", Menlo, sans-serif';
  axes.forEach((ax, i) => {
    const shortLbl = zh ? (AXIS_NAMES_ZH[ax.key]?.short ?? ax.name) : (shortEn[i] ?? ax.name.slice(0, 3).toUpperCase());
    const [vx, vy] = radarPt(i, 1.0);
    let lx = vx;
    let ly = vy;
    if (i === 0) {
      g.textAlign = 'center';
      ly = vy - 10;
    } else if (i === 3) {
      g.textAlign = 'center';
      ly = vy + 18;
    } else if (i === 1 || i === 2) {
      g.textAlign = 'left';
      lx = vx + 8;
      ly = vy + 4;
    } else {
      g.textAlign = 'right';
      lx = vx - 8;
      ly = vy + 4;
    }
    g.fillStyle = axisValueColors[ax.tier] ?? '#e2e8f0';
    g.fillText(`${shortLbl} ${ax.score}`, lx, ly, 92);
  });

  // Separator + 2x3 Full-Axis Value & Progress Bar Grid
  g.strokeStyle = 'rgba(255, 255, 255, 0.09)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(radX + 14, rowY + 193);
  g.lineTo(radX + radW - 14, rowY + 193);
  g.stroke();

  const gridTop = rowY + 202;
  const colW = 160;
  axes.forEach((ax, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cellX = radX + 16 + col * (colW + 16);
    const cellY = gridTop + row * 33;
    const axTierKey = RARITY_META[ax.tier]?.key ?? 'N';

    g.textAlign = 'left';
    g.font = '500 12px "Noto Sans SC", system-ui, sans-serif';
    g.fillStyle = '#cbd5e1';
    g.fillText(ax.name, cellX, cellY + 13, 98);

    g.textAlign = 'right';
    g.font = 'bold 12px ui-monospace, Menlo, monospace';
    g.fillStyle = axisValueColors[ax.tier] ?? '#e2e8f0';
    g.fillText(`${axTierKey} ${ax.score}`, cellX + colW, cellY + 13, 60);

    g.fillStyle = 'rgba(30, 41, 59, 0.9)';
    g.fillRect(cellX, cellY + 18, colW, 5);
    const barW = Math.max(6, Math.min(colW, Math.round((ax.score / 160) * colW)));
    g.fillStyle = polyStrokes[ax.tier] ?? '#94a3b8';
    g.fillRect(cellX, cellY + 18, barW, 5);
  });

  // Right Column: 12x12 Binary Optical Seal Panel
  const sealPanelX = 408;
  const sealPanelW = 204;
  drawRoundedPanel(g, sealPanelX, rowY, sealPanelW, rowH, 6, 'rgba(10, 13, 21, 0.76)', 'rgba(226, 232, 240, 0.22)');

  g.textAlign = 'center';
  g.font = 'bold 12.5px "Noto Sans SC", system-ui, sans-serif';
  g.fillStyle = '#f1f5f9';
  g.fillText(zh ? '12×12 光学标本印章' : '12×12 OPTICAL SEAL', sealPanelX + sealPanelW / 2, rowY + 22);

  g.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(sealPanelX + 12, rowY + 31);
  g.lineTo(sealPanelX + sealPanelW - 12, rowY + 31);
  g.stroke();

  // 12x12 Binary Seal Matrix (1-cell #000000 border inside a pure #ffffff quiet zone for readSealFromImage!)
  const { cell, n, quietX, quietY, quietSize, matrixX, matrixY, matrixSize } = SHARE_SEAL_GEOMETRY;
  g.fillStyle = '#ffffff';
  g.fillRect(quietX, quietY, quietSize, quietSize);
  g.fillStyle = '#000000';
  g.fillRect(matrixX - cell, matrixY - cell, matrixSize + cell * 2, matrixSize + cell * 2);
  g.fillStyle = '#ffffff';
  g.fillRect(matrixX, matrixY, matrixSize, matrixSize);

  const bits = sealToBits(code);
  g.fillStyle = '#000000';
  for (let i = 0; i < n * n; i++) {
    const bit = i < 125 ? bits[i] : i % 2;
    if (bit) {
      g.fillRect(matrixX + (i % n) * cell, matrixY + Math.floor(i / n) * cell, cell, cell);
    }
  }

  const sealCenterX = sealPanelX + sealPanelW / 2;
  g.textAlign = 'center';
  g.font = 'bold 11.5px ui-monospace, Menlo, monospace';
  g.fillStyle = '#fde68a';
  g.fillText(
    zh ? `标本号 #${card.speciesId.toLocaleString()}` : `NO. #${card.speciesId.toLocaleString()}`,
    sealCenterX,
    872,
    186
  );
  g.font = '500 11.5px "Noto Sans SC", system-ui, sans-serif';
  g.fillStyle = '#cbd5e1';
  g.fillText(disp.lithology, sealCenterX, 893, 186);
  g.font = '600 10.5px "Noto Sans SC", system-ui, sans-serif';
  g.fillStyle = '#94a3b8';
  g.fillText(zh ? '扫码复刻收录同款标本' : 'SCAN TO CATALOG REPLICA', sealCenterX, 913, 186);

  // Full 25-Char Base32 Seal Code & Monograph Footer
  g.textAlign = 'center';
  g.fillStyle = '#f8fafc';
  g.font = 'bold 17.5px ui-monospace, Menlo, Consolas, monospace';
  g.fillText(code, W / 2, 954);
  g.font = '500 12.5px "Noto Sans SC", system-ui, sans-serif';
  g.fillStyle = '#94a3b8';
  g.fillText(
    zh
      ? '地层志：五十亿分之一 · 古生物标本数字印章图版'
      : 'STRATA: 1 IN 5 BILLION · PALEOBIOLOGICAL SPECIMEN SEAL PLATE',
    W / 2,
    975
  );

  return { canvas: c, code };
}

export { hexRgb };
