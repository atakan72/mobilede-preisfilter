// Draws the icon (dark rounded square, five falling bars, the first one green (= cheap)) as PNGs without dependencies.
// node tools/make-icons.mjs  -> extension/icons/icon-<size>.png
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const SIZES = [48, 96, 128, 256, 512];
const BG = [29, 29, 31], BAR = [110, 110, 115], GREEN = [52, 199, 89];

function pixel(x, y, s) {
  const r = s * 0.22; // corner radius
  const cx = Math.min(Math.max(x, r), s - r), cy = Math.min(Math.max(y, r), s - r);
  if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) return [0, 0, 0, 0];
  const pad = s * 0.2, w = (s - 2 * pad) / 5, base = s - pad;
  for (let i = 0; i < 5; i++) {
    const x0 = pad + i * w + w * 0.14, x1 = pad + (i + 1) * w - w * 0.14;
    const top = base - (s - 2 * pad) * (0.3 + 0.175 * (4 - i));
    if (x >= x0 && x < x1 && y >= top && y < base) return [...(i === 0 ? GREEN : BAR), 255];
  }
  return [...BG, 255];
}

function png(s) {
  const raw = Buffer.alloc((s * 4 + 1) * s);
  for (let y = 0; y < s; y++) {
    raw[y * (s * 4 + 1)] = 0;
    for (let x = 0; x < s; x++) {
      // 2x2 supersampling for smooth corners
      const acc = [0, 0, 0, 0];
      for (const [dx, dy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) pixel(x + dx, y + dy, s).forEach((v, i) => (acc[i] += v / 4));
      acc.forEach((v, i) => (raw[y * (s * 4 + 1) + 1 + x * 4 + i] = Math.round(v)));
    }
  }
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const chunk = (type, data) => { const t = Buffer.concat([Buffer.from(type), data]); const len = Buffer.alloc(4); len.writeUInt32BE(data.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(t)); return Buffer.concat([len, t, c]); };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(s, 0); ihdr.writeUInt32BE(s, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

const dir = new URL("../extension/icons/", import.meta.url);
mkdirSync(dir, { recursive: true });
for (const s of SIZES) writeFileSync(new URL(`icon-${s}.png`, dir), png(s));
console.log("icons:", SIZES.join(", "));
