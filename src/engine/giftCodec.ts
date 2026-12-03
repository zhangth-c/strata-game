import { TOTAL_SPECIES } from '../data/epochs.ts';

// 25-character Base32 Specimen Seal Codec (125 bits) + 12x12 Pixel Matrix Seal Scanner
// Encodes: magic(16b) | speciesId(34b, up to 17.1B) | grade(3b, 0..4) | salt(24b) | checksum(48b) = 125 bits
const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; // 32 Crockford-like unambiguous chars
const MAGIC = 0x5741n; // 'WA' strata seal

function fnvChecksum48(payload: bigint): bigint {
  let h = 0xcbf29ce484222325n;
  for (let i = 0; i < 8; i++) {
    const byte = (payload >> BigInt(i * 8)) & 0xffn;
    h ^= byte;
    h = (h * 0x100000001b3n) & 0xffffffffffffffffn;
  }
  return h & 0xffffffffffffn; // 48 bits
}

export function encodeSpecimenSeal(speciesId: number, grade: number): string {
  const idBig = BigInt(Math.max(1, Math.min(TOTAL_SPECIES, Math.round(speciesId))));
  const grBig = BigInt(Math.max(0, Math.min(4, grade)));
  const salt = BigInt((speciesId * 2654435761) >>> 8) & 0xffffffn;
  const payload = (MAGIC << 61n) | (idBig << 27n) | (grBig << 24n) | salt; // 77 bits
  const chk = fnvChecksum48(payload); // 48 bits
  let bits125 = (payload << 48n) | chk;

  // Format as XXXXX-XXXXX-XXXXX-XXXXX-XXXXX
  const chars: string[] = [];
  for (let i = 0; i < 25; i++) {
    chars.unshift(ALPHABET[Number(bits125 & 31n)]);
    bits125 >>= 5n;
  }
  return [0, 5, 10, 15, 20].map(k => chars.slice(k, k + 5).join('')).join('-');
}

export function decodeSpecimenSeal(rawCode: string): { speciesId: number; grade: number } | null {
  const clean = rawCode.toUpperCase().replace(/[^2-9A-Z]/g, '');
  if (clean.length !== 25) return null;
  let bits125 = 0n;
  for (const ch of clean) {
    const idx = ALPHABET.indexOf(ch);
    if (idx < 0) return null;
    bits125 = (bits125 << 5n) | BigInt(idx);
  }
  const chk = bits125 & 0xffffffffffffn;
  const payload = bits125 >> 48n;
  if (fnvChecksum48(payload) !== chk) return null;

  const magic = (payload >> 61n) & 0xffffn;
  if (magic !== MAGIC) return null;
  const speciesId = Number((payload >> 27n) & 0x3ffffffffn);
  const grade = Number((payload >> 24n) & 0x7n);
  if (speciesId < 1 || speciesId > TOTAL_SPECIES || grade < 0 || grade > 4) return null;
  return { speciesId, grade };
}

export function sealToBits(code: string): number[] {
  const clean = code.toUpperCase().replace(/[^2-9A-Z]/g, '');
  let all = 0n;
  for (const ch of clean) {
    all = (all << 5n) | BigInt(Math.max(0, ALPHABET.indexOf(ch)));
  }
  const out = new Array<number>(125);
  for (let i = 124; i >= 0; i--) {
    out[i] = Number(all & 1n);
    all >>= 1n;
  }
  return out;
}

export function bitsToSeal(bits: number[]): string {
  let all = 0n;
  for (let i = 0; i < 125; i++) {
    all = (all << 1n) | BigInt(bits[i] ? 1 : 0);
  }
  const chars: string[] = [];
  for (let i = 0; i < 25; i++) {
    chars.unshift(ALPHABET[Number(all & 31n)]);
    all >>= 5n;
  }
  return [0, 5, 10, 15, 20].map(k => chars.slice(k, k + 5).join('')).join('-');
}

// Computer-vision flood-fill scanner for 12x12 binary seal inside shared card PNGs or screenshots
export function readSealFromImage(image: HTMLImageElement): string | null {
  const w0 = image.naturalWidth || image.width;
  const h0 = image.naturalHeight || image.height;
  if (!w0 || !h0) return null;

  for (const limit of [1200, 2000, 800]) {
    const scale = Math.min(1, limit / Math.max(w0, h0));
    const w = Math.round(w0 * scale);
    const h = Math.round(h0 * scale);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) continue;
    ctx.drawImage(image, 0, 0, w, h);
    const px = ctx.getImageData(0, 0, w, h).data;
    const lum = new Uint8Array(w * h);
    const seen = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      lum[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11;
    }

    const stack = new Int32Array(w * h);
    for (let start = 0; start < w * h; start++) {
      if (seen[start] || lum[start] >= 75) continue;
      let top = 0, x0 = w, x1 = 0, y0 = h, y1 = 0, count = 0;
      stack[top++] = start;
      seen[start] = 1;
      while (top > 0) {
        const p = stack[--top];
        const x = p % w;
        const y = (p - x) / w;
        count++;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (x > 0 && !seen[p - 1] && lum[p - 1] < 75) { seen[p - 1] = 1; stack[top++] = p - 1; }
        if (x < w - 1 && !seen[p + 1] && lum[p + 1] < 75) { seen[p + 1] = 1; stack[top++] = p + 1; }
        if (y > 0 && !seen[p - w] && lum[p - w] < 75) { seen[p - w] = 1; stack[top++] = p - w; }
        if (y < h - 1 && !seen[p + w] && lum[p + w] < 75) { seen[p + w] = 1; stack[top++] = p + w; }
      }
      const bw = x1 - x0 + 1;
      const bh = y1 - y0 + 1;
      if (bw < 48 || Math.abs(bw - bh) > bw * 0.08 || count < bw * bh * 0.18) continue;

      const cw = bw / 14;
      const ch = bh / 14;
      const sampleAt = (cx: number, cy: number) => {
        let s = 0, n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const X = Math.round(cx + dx * cw * 0.18);
            const Y = Math.round(cy + dy * ch * 0.18);
            if (X >= 0 && X < w && Y >= 0 && Y < h) { s += lum[Y * w + X]; n++; }
          }
        }
        return n ? s / n : 255;
      };

      let ring = 0;
      for (let i = 0; i < 14; i++) {
        if (sampleAt(x0 + (i + 0.5) * cw, y0 + ch / 2) < 115) ring++;
        if (sampleAt(x0 + (i + 0.5) * cw, y1 + 1 - ch / 2) < 115) ring++;
        if (sampleAt(x0 + cw / 2, y0 + (i + 0.5) * ch) < 115) ring++;
        if (sampleAt(x1 + 1 - cw / 2, y0 + (i + 0.5) * ch) < 115) ring++;
      }
      if (ring < 50) continue;

      const bitList: number[] = [];
      for (let i = 0; i < 125; i++) {
        bitList.push(sampleAt(x0 + (1.5 + (i % 12)) * cw, y0 + (1.5 + Math.floor(i / 12)) * ch) < 128 ? 1 : 0);
      }
      const candidate = bitsToSeal(bitList);
      if (decodeSpecimenSeal(candidate)) return candidate;
    }
  }
  return null;
}
