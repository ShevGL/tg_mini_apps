// Мини-растр + запись PNG без зависимостей.
import zlib from 'node:zlib';
import fs from 'node:fs';

export function parseColor(c) {
  if (Array.isArray(c)) return c;
  let s = c.trim();
  if (s[0] === '#') s = s.slice(1);
  const r = parseInt(s.slice(0, 2), 16);
  const g = parseInt(s.slice(2, 4), 16);
  const b = parseInt(s.slice(4, 6), 16);
  const a = s.length >= 8 ? parseInt(s.slice(6, 8), 16) : 255;
  return [r, g, b, a];
}

export class Img {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.d = new Uint8Array(w * h * 4);
  }
  clone() { const o = new Img(this.w, this.h); o.d.set(this.d); return o; }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  set(x, y, col) {
    x = Math.round(x); y = Math.round(y);
    if (!this.inside(x, y)) return;
    const [r, g, b, a] = parseColor(col);
    const i = (y * this.w + x) * 4;
    if (a >= 255) { this.d[i] = r; this.d[i + 1] = g; this.d[i + 2] = b; this.d[i + 3] = 255; return; }
    if (a <= 0) return;
    const sa = a / 255, da = this.d[i + 3] / 255;
    const outA = sa + da * (1 - sa);
    if (outA <= 0) return;
    this.d[i] = Math.round((r * sa + this.d[i] * da * (1 - sa)) / outA);
    this.d[i + 1] = Math.round((g * sa + this.d[i + 1] * da * (1 - sa)) / outA);
    this.d[i + 2] = Math.round((b * sa + this.d[i + 2] * da * (1 - sa)) / outA);
    this.d[i + 3] = Math.round(outA * 255);
  }
  get(x, y) {
    if (!this.inside(x, y)) return null;
    const i = (y * this.w + x) * 4;
    return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]];
  }
  rect(x, y, w, h, col) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, col);
  }
  rectO(x, y, w, h, col) {
    this.hline(x, x + w - 1, y, col); this.hline(x, x + w - 1, y + h - 1, col);
    this.vline(x, y, y + h - 1, col); this.vline(x + w - 1, y, y + h - 1, col);
  }
  hline(x0, x1, y, col) { for (let x = x0; x <= x1; x++) this.set(x, y, col); }
  vline(x, y0, y1, col) { for (let y = y0; y <= y1; y++) this.set(x, y, col); }
  line(x0, y0, x1, y1, col, thick = 1) {
    const dx = x1 - x0, dy = y1 - y0;
    const n = Math.max(Math.abs(dx), Math.abs(dy), 1);
    for (let i = 0; i <= n; i++) {
      const x = x0 + (dx * i) / n, y = y0 + (dy * i) / n;
      if (thick <= 1) this.set(x, y, col);
      else for (let oy = 0; oy < thick; oy++) for (let ox = 0; ox < thick; ox++) this.set(x + ox, y + oy, col);
    }
  }
  ellipse(cx, cy, rx, ry, col) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / (rx + 0.35), dy = (y - cy) / (ry + 0.35);
        if (dx * dx + dy * dy <= 1) this.set(x, y, col);
      }
    }
  }
  ellipseO(cx, cy, rx, ry, col) {
    for (let a = 0; a < 360; a += 0.7) {
      this.set(cx + Math.cos(a * Math.PI / 180) * rx, cy + Math.sin(a * Math.PI / 180) * ry, col);
    }
  }
  blit(src, dx, dy) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const i = (y * src.w + x) * 4;
      if (src.d[i + 3] === 0) continue;
      this.set(dx + x, dy + y, [src.d[i], src.d[i + 1], src.d[i + 2], src.d[i + 3]]);
    }
  }

  // тёмный контур по силуэту — читаемость на тёмном фоне
  outline(col = '#0a0710') {
    const src = this.clone();
    const [r, g, b, a] = parseColor(col);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const i = (y * this.w + x) * 4;
      if (src.d[i + 3] !== 0) continue;
      const nb = [[1,0],[-1,0],[0,1],[0,-1]];
      let touch = false;
      for (const [dx, dy] of nb) {
        const p = src.get(x + dx, y + dy);
        if (p && p[3] > 40) { touch = true; break; }
      }
      if (!touch) continue;
      this.d[i] = r; this.d[i+1] = g; this.d[i+2] = b; this.d[i+3] = a;
    }
    return this;
  }
  // замена палитры (для белой вспышки при получении урона)
  tint(col) {
    const o = this.clone();
    for (let i = 0; i < o.d.length; i += 4) {
      if (o.d[i + 3] === 0) continue;
      o.d[i] = parseColor(col)[0]; o.d[i + 1] = parseColor(col)[1];
      o.d[i + 2] = parseColor(col)[2];
    }
    return o;
  }
  // детерминированная "рассыпание" в пиксель-шум
  dissolve(p, seed = 1) {
    const o = this.clone();
    let s = seed * 9301 + 49297;
    const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
      const i = (y * o.w + x) * 4;
      if (o.d[i + 3] === 0) continue;
      if (rand() < p) { o.d[i + 3] = 0; }
    }
    return o;
  }
  // разбросанные пиксели вокруг (эффект распада)
  scatter(count, seed, cols, cx = this.w / 2, cy = this.h / 2, spread = 10) {
    let s = seed * 7919 + 104729;
    const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2, r = rand() * spread;
      this.set(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8, cols[Math.floor(rand() * cols.length)]);
    }
    return this;
  }
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = c ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const t = Buffer.from(type, 'ascii');
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([t, data])));
  return Buffer.concat([len, t, data, crc]);
}

export function writePNG(img, file) {
  const { w, h, d } = img;
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0;
    Buffer.from(d.buffer, d.byteOffset + y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  fs.writeFileSync(file, png);
  return png.length;
}
