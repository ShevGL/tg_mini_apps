// Контрольные листы: зомби 8x и босс 3x на фоне пола.
import { Img, writePNG } from './lib/img.mjs';
import { sectorSet, bossSet } from './gen_foes.mjs';

function sheet(frames, S, bg1, bg2, file) {
  const fw = frames[0].w, fh = frames[0].h;
  const W = fw * S * frames.length, H = fh * S;
  const out = new Img(W, H);
  for (let y = 0; y < H; y += 16) for (let x = 0; x < W; x += 16) {
    out.rect(x, y, 16, 16, ((x / 16) + (y / 16)) % 2 === 0 ? bg1 : bg2);
  }
  frames.forEach((f, i) => {
    const ox = i * fw * S;
    for (let y = 0; y < fh; y++) for (let x = 0; x < fw; x++) {
      const p = f.get(x, y);
      if (!p || p[3] < 20) continue;
      for (let j = 0; j < S; j++) for (let k = 0; k < S; k++) out.set(ox + x * S + k, y * S + j, p);
    }
  });
  writePNG(out, file);
  console.log(file, W, H);
}
sheet(sectorSet(), 8, '#1b1832', '#1e1b37', '/tmp/prev_zombie.png');
sheet(bossSet(), 3, '#1b1832', '#1e1b37', '/tmp/prev_boss.png');
