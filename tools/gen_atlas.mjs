// Сборка атласа mvp_atlas: раскладка «полками», экспорт PNG + JSON.
import fs from 'node:fs';
import { Img, writePNG } from './lib/img.mjs';
import { heroSet, botSet, kamSet } from './gen_chars.mjs';
import { sectorSet, bossSet } from './gen_foes.mjs';
import * as W from './gen_world.mjs';

const AW = 512, PAD = 1;

const hero = heroSet();
const atlas = {};
const groups = {
  hero_idle: hero.slice(0, 4),
  hero_move: hero.slice(4, 10),
  hero_slash: hero.slice(10, 14),
  hero_hit: hero.slice(14, 15),
  hero_death: hero.slice(15, 20),
  sector: sectorSet(),
  bot: botSet(),
  kam: kamSet(),
  boss: bossSet(),
  floor: [W.floorTile(0), W.floorTile(1), W.floorTile(2), W.floorTile(3)],
  wall: [W.wallTile()],
  rack: [W.rackTile()],
  rubble: [W.rubbleTile()],
  door_closed: [W.doorSprite(false)],
  door_open: [W.doorSprite(true)],
  machine: [W.machineFrame(0), W.machineFrame(1), W.machineFrame(2), W.machineFrame(3)],
  slash: [W.slashArc(0), W.slashArc(1), W.slashArc(2)],
  bullet_bot: [W.bulletBot()],
  bullet_boss: [W.bulletBoss()],
  boom: [W.explosion(0), W.explosion(1), W.explosion(2), W.explosion(3)],
  token: [W.tokenSprite(0), W.tokenSprite(1), W.tokenSprite(2)],
  coin: [W.coinSprite()],
  chest_closed: [W.chestSprite(false)],
  chest_open: [W.chestSprite(true)],
  icon_heart: [W.icon('heart')],
  icon_sword: [W.icon('sword')],
  icon_dash: [W.icon('dash')],
  icon_token: [W.icon('token')],
  icon_corruption: [W.icon('corruption')],
};

// собираем плоский список и укладываем «полками» по убыванию высоты
const items = [];
for (const key of Object.keys(groups)) groups[key].forEach((f, i) => items.push({ key, i, f }));
items.sort((a, b) => b.f.h - a.f.h || b.f.w - a.f.w);
const placed = [];
let cx = 0, cy = 0, shelf = 0;
for (const it of items) {
  const f = it.f;
  if (cx + f.w + PAD > AW) { cx = 0; cy += shelf + PAD; shelf = 0; }
  placed.push({ ...it, x: cx, y: cy });
  cx += f.w + PAD;
  shelf = Math.max(shelf, f.h);
}
const AH = Math.ceil((cy + shelf + PAD) / 32) * 32;
const canvas = new Img(AW, AH);
const json = { meta: { w: AW, h: AH }, frames: {} };
for (const key of Object.keys(groups)) json.frames[key] = [];
for (const p of placed) {
  canvas.blit(p.f, p.x, p.y);
  json.frames[p.key][p.i] = { x: p.x, y: p.y, w: p.f.w, h: p.f.h };
}
fs.mkdirSync('/home/iva/projects/tg_mini_apps/assets', { recursive: true });
const bytes = writePNG(canvas, '/home/iva/projects/tg_mini_apps/assets/mvp_atlas.png');
fs.writeFileSync('/home/iva/projects/tg_mini_apps/assets/mvp_atlas.json', JSON.stringify(json, null, 1));
console.log('atlas', AW + 'x' + AH, 'bytes', bytes);
