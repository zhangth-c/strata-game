import type { LithStyle, SpecimenCard, SpriteArchetype } from '../data/types.ts';
import { randomFor } from '../engine/bigintRNG.ts';
import { encodeSpecimenSeal, sealToBits } from '../engine/giftCodec.ts';
import { formatMaEn, formatMaZh, localizeSpecimen, type Lang } from '../i18n/paleoZh.ts';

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
  if (['shark', 'theropod', 'ichthyosaur', 'plesiosaur', 'placoderm', 'fish', 'synapsid', 'tiktaalik', 'helicoprion', 'amphibian', 'croc', 'ceratopsian', 'megatherium'].includes(art)) {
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
  } else if (['crinoid', 'echinoid'].includes(art)) {
    // Pentagonal Star Columnal Ossicle
    S.disc(cx, cy, 8, shade);
    S.disc(cx, cy, 7, main);
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
      S.line(cx, cy, cx + Math.cos(a) * 5, cy + Math.sin(a) * 5, shade);
    }
    S.set(cx, cy, shade);
  } else if (['trilobite', 'anomalocaris', 'opabinia', 'eurypterid', 'insect', 'graptolite'].includes(art)) {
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

// Export a shareable 600x840 Museum Specimen Card PNG containing the 12x12 binary pixel seal
export function renderShareCardPng(card: SpecimenCard, lang: Lang = 'en'): { canvas: HTMLCanvasElement; code: string } {
  const disp = localizeSpecimen(card, lang);
  const code = encodeSpecimenSeal(card.speciesId, card.grade);
  const W = 600, H = 840;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;

  const tierBg: Record<number, [string, string]> = {
    0: ['#272a35', '#171922'],
    1: ['#1d4ed8', '#0f235c'],
    2: ['#6d28d9', '#2e1065'],
    3: ['#d97706', '#5c2804'],
    4: ['#be185d', '#311042'],
  };
  const [cTop, cBot] = tierBg[card.tier];
  const grad = g.createLinearGradient(0, 0, W * 0.5, H);
  grad.addColorStop(0, cTop);
  grad.addColorStop(1, cBot);
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  // ICS Stratigraphic Top Bar
  g.fillStyle = card.icsColor;
  g.fillRect(0, 0, W, 16);
  g.fillRect(0, H - 16, W, 16);

  // Pixel Specimen Art scaled 4.5x crisp
  const pxCanvas = document.createElement('canvas');
  paintPixelSpecimen(pxCanvas, card, 2);
  g.fillStyle = '#0f1117';
  g.fillRect(42, 42, 516, 316);
  g.imageSmoothingEnabled = false;
  g.drawImage(pxCanvas, 48, 48, 504, 304);
  g.strokeStyle = card.icsColor;
  g.lineWidth = 4;
  g.strokeRect(44, 44, 512, 312);

  // Labels: Readable Common Name as Title + Italic Latin Binomial as Subtitle!
  const titleText = disp.commonName || disp.binomial;
  const subBinomial = `${disp.extinct ? '† ' : '🌿 '}${disp.binomial}`;
  g.textAlign = 'center';
  g.fillStyle = '#ffffff';
  g.font = 'bold 27px "Noto Sans SC", "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
  g.fillText(titleText, W / 2, 394, 524);

  g.font = 'italic 20px Georgia, "Times New Roman", serif';
  g.fillStyle = '#e2e8f0';
  g.fillText(subBinomial, W / 2, 424, 524);

  const ageLabel = lang === 'zh' ? formatMaZh(disp.fadMa) : formatMaEn(disp.fadMa);
  g.font = 'bold 20px ui-monospace, "Noto Sans SC", Menlo, monospace';
  g.fillStyle = '#fde68a';
  g.fillText(
    lang === 'zh'
      ? `${disp.tierKey} · ${disp.score}  |  ${disp.period}（${ageLabel}）`
      : `${disp.tierKey} · ${disp.score}  |  ${disp.period} (${ageLabel})`,
    W / 2,
    456,
    524
  );
  g.font = '500 16px "Noto Sans SC", system-ui, sans-serif';
  g.fillStyle = '#cbd5e1';
  g.fillText(`${disp.specimenElement} · ${disp.modernOutcrop}`, W / 2, 486, 524);

  // 12x12 Binary Seal Matrix (with 1-cell black frame + 2-cell white quiet zone for readSealFromImage!)
  const cell = 16, n = 12, size = cell * n;
  const mx = Math.round((W - size) / 2);
  const my = 540;
  g.fillStyle = '#ffffff';
  g.fillRect(mx - cell * 2, my - cell * 2, size + cell * 4, size + cell * 4);
  g.fillStyle = '#000000';
  g.fillRect(mx - cell, my - cell, size + cell * 2, size + cell * 2);
  g.fillStyle = '#ffffff';
  g.fillRect(mx, my, size, size);

  const bits = sealToBits(code);
  g.fillStyle = '#000000';
  for (let i = 0; i < n * n; i++) {
    const bit = i < 125 ? bits[i] : i % 2;
    if (bit) {
      g.fillRect(mx + (i % n) * cell, my + Math.floor(i / n) * cell, cell, cell);
    }
  }

  g.fillStyle = '#f8fafc';
  g.font = 'bold 18px ui-monospace, Menlo, Consolas, monospace';
  g.fillText(code, W / 2, 792);
  g.font = '500 13px "Noto Sans SC", system-ui, sans-serif';
  g.fillStyle = '#94a3b8';
  g.fillText(
    lang === 'zh'
      ? '地层志：五十亿分之一 · 古生物标本数字印章'
      : 'STRATA: 1 IN 5 BILLION · SPECIMEN ARCHIVE SEAL',
    W / 2,
    815
  );

  return { canvas: c, code };
}

export { hexRgb };
