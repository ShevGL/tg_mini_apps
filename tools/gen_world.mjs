// Тайлы «Руины Исходного Кода», Мировая Машина, эффекты, HUD-иконки.
import { Img } from './lib/img.mjs';

const OUT = '#0a0710';

/* ---------- ТАЙЛЫ 32x32 ---------- */
export function floorTile(v) {
  const img = new Img(32, 32);
  const bases = ['#151326', '#171529', '#12111f', '#191630'];
  img.rect(0, 0, 32, 32, bases[v % 4]);
  // швы плит
  img.hline(0, 31, 0, '#241f3d');
  img.vline(0, 0, 31, '#241f3d');
  img.hline(0, 31, 31, '#0d0c18');
  img.vline(31, 0, 31, '#0d0c18');
  if (v % 4 === 1) { // трещины
    img.line(6, 4, 13, 16, '#3b3560'); img.line(13, 16, 9, 27, '#332d54');
    img.line(20, 8, 24, 20, '#332d54');
  }
  if (v % 4 === 2) { // технологическая панель
    img.rect(6, 12, 20, 12, '#1c1935');
    img.rectO(6, 12, 20, 12, '#2a2550');
    img.set(9, 16, '#39e7c8'); img.set(12, 16, '#39e7c8'); img.set(15, 16, '#7a4fa0');
    img.hline(9, 22, 20, '#2a2550');
  }
  if (v % 4 === 3) { // мох/обломки
    img.set(8, 22, '#2f4a3a'); img.set(9, 23, '#2f4a3a'); img.set(22, 10, '#2f4a3a'); img.set(23, 11, '#28402f');
    img.set(15, 26, '#3b3560');
  }
  // лёгкое затемнение к низу
  for (let y = 28; y < 32; y++) img.hline(0, 31, y, '#00000022');
  return img;
}

export function wallTile() {
  const img = new Img(32, 32);
  img.rect(0, 0, 32, 32, '#171428');
  // верхняя грань
  img.rect(0, 0, 32, 10, '#262147');
  img.hline(0, 31, 0, '#3b3560');
  // фронт с проводами
  img.rect(0, 10, 32, 22, '#1e1a33');
  img.line(0, 14, 12, 14, '#7a3fa0'); img.line(12, 14, 12, 22, '#7a3fa0');
  img.line(20, 10, 20, 18, '#b03040'); img.line(20, 18, 31, 18, '#b03040');
  img.rect(24, 22, 6, 4, '#2f2a4d');
  img.set(26, 23, '#39e7c8'); img.set(28, 23, '#b03040');
  img.hline(0, 31, 31, '#120f22');
  return img;
}

export function rackTile() {
  const img = new Img(32, 32);
  img.rect(2, 3, 28, 27, '#221d3a');
  img.rectO(2, 3, 28, 27, OUT);
  img.rect(4, 5, 24, 6, '#2c2649');
  img.rect(4, 13, 24, 6, '#2c2649');
  img.rect(4, 21, 24, 6, '#2c2649');
  const leds = [['#b03040', 7], ['#39e7c8', 13], ['#7a4fa0', 19]];
  for (let r = 0; r < 3; r++) {
    for (const [c, x] of leds) img.set(x + r * 6 > 26 ? 26 : x, 7 + r * 8, c);
    img.hline(9, 25, 8 + r * 8, '#1b1733');
    img.hline(9, 25, 16 + r * 8, '#1b1733');
  }
  img.rect(2, 3, 28, 2, '#332d54');
  return img;
}

export function rubbleTile() {
  const img = new Img(32, 32);
  img.rect(0, 20, 32, 12, '#00000000');
  img.ellipse(16, 26, 13, 5, '#00000044');
  // обломок колонны
  img.rect(8, 10, 12, 16, '#2b2645');
  img.rect(8, 10, 12, 3, '#3b3560');
  img.rect(10, 3, 8, 8, '#302b52');
  img.rect(10, 3, 8, 2, '#443c6b');
  img.set(12, 15, '#7a4fa0'); img.set(16, 20, '#39e7c8');
  // мусор
  img.rect(22, 24, 5, 4, '#2b2645'); img.rect(4, 24, 4, 3, '#2b2645');
  img.outline(OUT);
  return img;
}

export function doorSprite(open) {
  const img = new Img(32, 48);
  // рама
  img.rect(2, 0, 28, 48, '#241f3d');
  img.rectO(2, 0, 28, 48, '#3b3560');
  img.rect(6, 4, 20, 44, '#0b0918');
  const glow = open ? ['#c060ff', '#7a4fa0'] : ['#3a2b52', '#241a33'];
  img.rectO(5, 3, 22, 45, glow[0]);
  img.rectO(6, 4, 20, 44, glow[1]);
  for (let y = 8; y < 44; y += 5) img.hline(8, 23, y, open ? '#4a2b6b' : '#1a1530');
  if (open) {
    img.rect(14, 18, 4, 12, '#2a1b3d');
    img.set(15, 21, '#63e0ff'); img.set(16, 23, '#63e0ff');
  }
  img.outline(OUT);
  return img;
}

/* ---------- МИРОВАЯ МАШИНА 128x160 ---------- */
export function machineFrame(p) {
  const img = new Img(128, 160);
  const pulse = [0, 1, 2, 1][p % 4];
  // основание
  img.ellipse(64, 146, 52, 12, '#2a253f');
  img.ellipse(64, 142, 48, 10, '#3b3454');
  img.ellipse(64, 138, 40, 8, '#4a4266');
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    img.set(64 + Math.cos(a) * 44, 143 + Math.sin(a) * 9, '#7a4fa0');
  }
  // колонна
  img.rect(40, 70, 48, 66, '#2f2a48');
  img.rect(40, 70, 6, 66, '#3f3861');
  img.rect(82, 70, 6, 66, '#221d3a');
  // экран
  const glow = ['#39e7c8', '#63f0dd', '#8ff7e8', '#63f0dd'][p % 4];
  img.rect(48, 84, 32, 28, '#0f1a26');
  img.rectO(47, 83, 34, 30, glow);
  img.rectO(49, 85, 30, 26, '#1b3a4a');
  // символ-ромб
  for (let i = 0; i < 5; i++) {
    img.hline(64 - i - pulse, 64 + i + pulse, 92 + i, glow);
    img.hline(64 - i - pulse, 64 + i + pulse, 102 - i, glow);
  }
  img.set(64, 97, '#ffffff');
  // боковые трубы
  for (const x of [26, 94]) {
    img.rect(x, 62, 8, 74, '#3a3457');
    img.rect(x, 62, 2, 74, '#4d4574');
    img.rect(x - 2, 62, 12, 5, '#4d4574');
  }
  // кабели к куполу
  const cables = [['#7a3fa0', 44], ['#b03040', 52], ['#7a3fa0', 76], ['#b03040', 84]];
  for (const [c, x] of cables) {
    img.line(x, 62, x + (x < 64 ? -6 : 6), 44 - pulse, c, 2);
  }
  // купол
  img.ellipse(64, 40, 34, 22, '#302a4a');
  img.ellipse(64, 38, 30, 19, '#3f3861');
  img.ellipse(64, 34, 24, 14, '#4d4574');
  img.ellipse(64, 32, 16, 9, '#5b5288');
  img.ellipse(64, 44, 30, 6, '#221d3a');
  // ядро в куполе
  img.ellipse(64, 36, 10 + pulse, 8 + pulse, '#7a3fa055');
  img.ellipse(64, 36, 7, 6, '#a060e0');
  img.ellipse(64, 36, 4, 3, '#e8c8ff');
  // панель на основании
  img.rect(50, 126, 28, 8, '#221d3a');
  img.rectO(50, 126, 28, 8, '#4d4574');
  img.hline(53, 63, 129, '#63e0ff'); img.hline(66, 75, 129, '#63e0ff');
  img.outline(OUT);
  return img;
}

/* ---------- ЭФФЕКТЫ ---------- */
export function slashArc(kind) {
  const img = new Img(40, 40);
  const cols = kind === 0 ? ['#ff4fd8', '#ffb3f0'] : kind === 1 ? ['#ffffff', '#ffd0ff'] : ['#a060e0', '#7a4fa0'];
  for (let a = -70; a <= 70; a += 2) {
    const rad = a * Math.PI / 180;
    const r = 17;
    img.set(20 + Math.cos(rad) * r, 20 + Math.sin(rad) * r, cols[0]);
    img.set(20 + Math.cos(rad) * (r - 1), 20 + Math.sin(rad) * (r - 1), cols[1]);
    if (Math.abs(a) < 40) img.set(20 + Math.cos(rad) * (r - 2), 20 + Math.sin(rad) * (r - 2), cols[0] + 'aa');
  }
  return img;
}

export function bulletBot() {
  const img = new Img(10, 10);
  img.ellipse(5, 5, 4, 4, '#ff4a2a55');
  img.ellipse(5, 5, 3, 3, '#e03030');
  img.ellipse(5, 5, 2, 2, '#ffd0a0');
  return img;
}

export function bulletBoss() {
  const img = new Img(14, 14);
  img.ellipse(7, 7, 6, 6, '#3fd0e044');
  img.ellipse(7, 7, 4, 4, '#3fd0e0');
  img.ellipse(7, 7, 2, 2, '#eaffff');
  return img;
}

export function explosion(f) {
  const img = new Img(40, 40);
  const r = [8, 13, 17, 19][f];
  const cols = [['#fff2c0', '#ffb060'], ['#ffd090', '#ff7a30'], ['#ff8a40', '#b03040'], ['#7a2a3a', '#3a1a28']][f];
  img.ellipse(20, 20, r, r, cols[1] + 'aa');
  img.ellipse(20, 20, r * 0.7, r * 0.7, cols[0]);
  if (f >= 2) { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; img.set(20 + Math.cos(a) * r, 20 + Math.sin(a) * r, cols[0]); } }
  return img;
}

export function tokenSprite(v) {
  const img = new Img(14, 14);
  const c = [['#2f6fe0', '#8fc0ff'], ['#1f4fb0', '#5f9fe0'], ['#4fa0ff', '#d0e8ff']][v % 3];
  img.rect(3, 4, 8, 7, c[0]);
  img.rect(4, 3, 6, 1, c[1]);
  img.rect(4, 11, 6, 1, c[0]);
  img.rect(4, 5, 2, 5, c[1]);
  img.set(8, 6, '#ffffff');
  img.outline('#081018');
  return img;
}

export function coinSprite() {
  const img = new Img(12, 12);
  img.ellipse(6, 6, 5, 5, '#8a6b1a');
  img.ellipse(6, 6, 4, 4, '#f0c030');
  img.ellipse(6, 6, 2, 3, '#ffe08a');
  img.set(5, 4, '#fff8d0');
  return img;
}

export function chestSprite(open) {
  const img = new Img(36, 30);
  img.ellipse(18, 27, 14, 3, '#00000055');
  // корпус
  img.rect(6, 12, 24, 14, '#5a3a20');
  img.rect(6, 12, 24, 3, '#7a5030');
  img.rect(6, 22, 24, 4, '#3f2716');
  img.rectO(6, 12, 24, 14, OUT);
  // крышка
  if (open) {
    img.rect(6, 2, 24, 6, '#6b4426');
    img.rect(6, 2, 24, 2, '#8a5c34');
    img.rectO(6, 2, 24, 6, OUT);
    img.rect(9, 13, 18, 6, '#ffd070');
    img.rect(11, 13, 4, 6, '#fff0b0');
    img.set(20, 14, '#ffffff');
  } else {
    img.rect(6, 6, 24, 8, '#6b4426');
    img.rect(6, 6, 24, 2, '#8a5c34');
    img.rectO(6, 6, 24, 8, OUT);
    img.rect(16, 10, 4, 8, '#8a6b1a');
    img.set(17, 13, '#ffd070');
  }
  return img;
}

/* ---------- ИКОНКИ HUD 16x16 ---------- */
export function icon(kind) {
  const img = new Img(16, 16);
  if (kind === 'heart') {
    img.rect(3, 4, 4, 3, '#ff4a6a'); img.rect(9, 4, 4, 3, '#ff4a6a');
    img.rect(2, 5, 12, 4, '#e03050'); img.rect(4, 9, 8, 3, '#c02040');
    img.rect(6, 12, 4, 2, '#a01830');
    img.set(4, 5, '#ffb0c0'); img.set(11, 5, '#ffb0c0');
  } else if (kind === 'sword') {
    img.line(12, 2, 4, 11, '#c2c7dd', 2);
    img.line(11, 3, 5, 10, '#ffffff');
    img.line(3, 10, 6, 13, '#f0c030', 2);
    img.line(2, 13, 4, 14, '#8a5a20', 2);
  } else if (kind === 'dash') {
    img.rect(3, 4, 3, 8, '#63e0ff'); img.rect(7, 5, 3, 6, '#63e0ff88'); img.rect(11, 6, 2, 4, '#63e0ff55');
  } else if (kind === 'token') {
    img.rect(4, 3, 9, 10, '#3f8fe0'); img.rect(5, 2, 7, 1, '#8fc0ff'); img.rect(5, 13, 7, 1, '#1f4fb0');
    img.rect(6, 5, 2, 6, '#8fc0ff'); img.set(10, 6, '#ffffff');
  } else if (kind === 'corruption') {
    img.rect(3, 3, 10, 10, '#7a3fa0'); img.rect(5, 5, 6, 6, '#e040a0');
    img.set(6, 6, '#ffb3f0'); img.set(9, 9, '#ffffff');
  }
  return img;
}
