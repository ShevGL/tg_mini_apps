import { Img, writePNG } from './lib/img.mjs';
import { heroSet, sectorSet, botSet, kamSet, bossSet } from './gen_chars.mjs';

const Z = 4;
function sheet(groups) {
  // groups: [{name, frames:[]}]  → раскладка в ряд с зумом
  const pad = 6;
  let totalW = 0, maxH = 0;
  for (const g of groups) {
    g.w = g.frames.reduce((a, f) => a + f.w * Z + pad, 0);
    g.h = Math.max(...g.frames.map(f => f.h * Z));
    maxH = Math.max(maxH, g.h);
    totalW = Math.max(totalW, g.w);
  }
  const out = new Img(totalW + pad * 2, maxH * groups.length + pad * (groups.length + 1));
  out.rect(0, 0, out.w, out.h, '#2b2d31');
  let oy = pad;
  for (const g of groups) {
    let ox = pad;
    for (const f of g.frames) {
      const z = new Img(f.w * Z, f.h * Z);
      for (let y = 0; y < z.h; y++) for (let x = 0; x < z.w; x++) {
        const p = f.get(Math.floor(x / Z), Math.floor(y / Z));
        if (p && p[3] > 0) z.set(x, y, p);
      }
      out.blit(z, ox, oy);
      ox += f.w * Z + pad;
    }
    oy += g.h + pad;
  }
  return out;
}

const groups = [
  { name: 'hero', frames: heroSet() },
  { name: 'sector', frames: sectorSet() },
  { name: 'bot', frames: botSet() },
  { name: 'kam', frames: kamSet() },
  { name: 'boss', frames: bossSet() },
];
const bytes = writePNG(sheet(groups), '/tmp/prev_chars.png');
console.log('ok', bytes, 'bytes');
