// Спрайты по референс-листу: «Битый сектор» (зомби, 32x32) и босс «Ядро Памяти».
// Остальные спрайты — в gen_chars.mjs, тайлы и мир — в gen_world.mjs.
import { Img } from './lib/img.mjs';

const OUT = '#0a0710';

/* ======================= БИТЫЙ СЕКТОР: 32x32 ======================= */
const Z = {
  skin: '#8fb866',
  skinLite: '#b7dc8e',
  skinMid: '#6d9648',
  skinDark: '#547c40',
  skinDeep: '#3a5a30',
  shirt: '#3b3547',
  shirtLite: '#5c5578',
  shirtDark: '#282333',
  pants: '#3a3349',
  pantsLite: '#514868',
  pantsDark: '#262130',
  ink: '#141019',
  socket: '#0e1710',
  rot: '#7a1f3a',
  belt: '#4a2a3a',
};

export function sectorFrame(o = {}) {
  const img = new Img(32, 32);
  const bob = o.bob || 0;      // покачивание корпуса
  const la = o.legA || 0;      // дальняя нога
  const lb = o.legB || 0;      // ближняя нога
  const ar = o.arm || 0;       // качание рук
  const lean = o.lean || 0;    // наклон головы

  img.ellipse(16, 30, 9, 2, '#00000055');

  /* ---------- дальняя нога: бедро / колено / голень / ступня ---------- */
  img.rect(11, 20 + la, 5, 6, Z.pantsDark);
  img.vline(11, 21 + la, 25 + la, Z.pants);
  img.hline(11, 15, 25 + la, Z.ink);          // сгиб колена
  img.rect(10, 26 + la, 4, 4, Z.ink);
  img.rect(8, 29 + la, 6, 2, Z.skinDark);     // босая ступня
  img.set(9, 29 + la, Z.skinMid);

  /* ---------- корпус: сутулый, в лохмотьях ---------- */
  img.rect(12, 11 + bob, 11, 11, Z.shirt);
  img.rect(13, 10 + bob, 9, 1, Z.shirtLite);  // плечевой горб
  img.rect(12, 11 + bob, 12, 2, Z.shirtLite);
  img.vline(12, 13 + bob, 20 + bob, Z.shirtLite);
  img.vline(22, 13 + bob, 20 + bob, Z.shirtDark);
  // рваный подол
  const hem = [2, 0, 1, 0, 2, 1, 0, 1, 0, 2, 0];
  for (let i = 0; i < hem.length; i++) {
    const x = 12 + i;
    for (let j = 0; j < hem[i]; j++) img.set(x, 22 + bob - j, Z.shirtDark);
  }
  // заплатки и прореха
  img.rect(16, 14 + bob, 3, 2, Z.shirtLite);
  img.set(16, 14 + bob, Z.shirtDark);
  img.rect(14, 17 + bob, 2, 3, Z.skinDark);   // кожа в прореху
  img.set(20, 16 + bob, Z.rot); img.set(21, 17 + bob, Z.rot);
  img.hline(13, 21, 21 + bob, Z.belt);        // пояс
  img.set(17, 21 + bob, '#c0a060');

  /* ---------- дальняя рука: выше, тянется вперёд ---------- */
  img.rect(21, 11 + bob, 3, 3, Z.shirtDark);
  img.line(24, 12 + bob - ar, 25, 12 + bob - ar, Z.skinDark, 2);
  img.line(25, 12 + bob - ar, 29, 11 + bob - ar, Z.skinMid, 2);
  img.rect(29, 10 + bob - ar, 2, 3, Z.skin);  // кисть
  img.set(31, 10 + bob - ar, Z.skinLite);
  img.set(31, 12 + bob - ar, Z.skinLite);

  /* ---------- ближняя нога ---------- */
  img.rect(16, 20 + lb, 5, 5, Z.pants);
  img.vline(16, 21 + lb, 24 + lb, Z.pantsLite);
  img.hline(16, 20, 24 + lb, Z.pantsLite);    // колено
  img.hline(16, 20, 25 + lb, Z.ink);          // сгиб
  img.rect(18, 25 + lb, 4, 4, Z.pantsDark);
  img.vline(18, 26 + lb, 28 + lb, Z.pants);
  img.rect(18, 29 + lb, 6, 2, Z.skin);        // босая ступня
  img.set(23, 29 + lb, Z.skinMid);

  /* ---------- ближняя рука: ниже, с локтем ---------- */
  img.rect(21, 16 + bob, 3, 4, Z.shirt);
  img.line(24, 18 + bob + ar, 26, 18 + bob + ar, Z.skin, 2);
  img.set(26, 19 + bob + ar, Z.skinDark);     // локоть
  img.line(27, 19 + bob + ar, 29, 19 + bob + ar, Z.skinLite, 2);
  img.rect(28, 18 + bob + ar, 3, 3, Z.skin);
  img.set(30, 20 + bob + ar, Z.skinMid);

  /* ---------- голова: сутулая, выдвинута вперёд ---------- */
  const hx = 21 + lean, hy = 7 + bob;
  img.rect(19 + lean, 10 + bob, 4, 3, Z.skinDark);   // шея
  img.ellipse(hx, hy, 4.4, 4.2, Z.skin);
  img.ellipse(hx, hy - 1, 3.6, 2.4, Z.skinMid);      // лоб в тени
  img.set(hx - 2, hy - 3, Z.skinLite);
  img.hline(hx - 3, hx + 3, hy - 1, Z.skinDeep);     // надбровье
  img.ellipse(hx, hy + 3, 2.6, 1.6, Z.skinDark);     // челюсть
  img.rect(hx - 3, hy, 2, 2, Z.socket);              // глазницы
  img.rect(hx + 1, hy, 2, 2, Z.socket);
  img.set(hx + 2, hy, '#b8ff6a');
  img.hline(hx - 2, hx + 1, hy + 3, '#241820');      // рот
  img.set(hx - 1, hy + 3, Z.skinLite);
  img.set(hx - 4, hy + 1, Z.skinMid);                // ухо
  return img.outline(OUT);
}

export function sectorSet() {
  const f = [];
  const legs = [[0, 2], [2, 0], [1, 1], [-1, 3]];
  const tilts = [0, 1, 0, -1];
  for (let i = 0; i < 4; i++) {
    f.push(sectorFrame({
      bob: i % 2, legA: legs[i][0], legB: legs[i][1],
      arm: i % 2 ? 1 : 0, lean: tilts[i],
    }));
  }
  // кадр смерти не нужен: враг гибнет вспышкой и искрами (см. killEnemy)
  return f;
}

/* ===================== БОСС «ЯДРО ПАМЯТИ»: 96x96 ===================== */
const B = {
  plumDark: '#241436',
  plumBase: '#3a2354',
  plumMid: '#4e3170',
  plumLite: '#6b4796',
  plumEdge: '#8d63bd',
  metalDark: '#2b2b3a',
  metal: '#565a74',
  metalLite: '#9aa0c0',
  cable: '#c0308f',
  cableDark: '#1e0f2a',
  mag: '#ff4fd8',
  magHot: '#ffd9f5',
  magDeep: '#a02a78',
  cyan: '#63e0ff',
  cyanDim: '#2f9fc0',
  ink: '#170c22',
};

function bevel(img, x, y, w, h, base, lite, dark) {
  img.rect(x, y, w, h, base);
  img.hline(x, x + w - 1, y, lite);
  img.vline(x, y, y + h - 1, lite);
  img.hline(x, x + w - 1, y + h - 1, dark);
  img.vline(x + w - 1, y, y + h - 1, dark);
}

function rivet(img, x, y) {
  img.set(x, y, B.metalLite);
  img.set(x + 1, y, B.metal);
}

function cable(img, pts) {
  for (let i = 0; i < pts.length - 1; i++) {
    img.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], B.cableDark, 3);
  }
  for (let i = 0; i < pts.length - 1; i++) {
    img.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], B.cable, 1);
  }
}

// нога с суставами: бедро -> колено -> голень -> ступня
function leg(img, hx, kx, ax) {
  img.line(hx, 57, kx, 66, B.ink, 10);          // бедро
  img.line(hx, 57, kx, 66, B.plumBase, 8);
  img.line(hx - 1, 57, kx - 1, 65, B.plumMid, 2);
  img.set(hx + 2, 60, B.plumLite);
  rivet(img, hx, 62);
  img.ellipse(kx, 67, 6, 5, B.ink);             // колено
  img.ellipse(kx, 66, 4, 3, B.metalDark);
  img.ellipseO(kx, 66, 4, 3, B.metal);
  img.set(kx, 66, B.metalLite);
  img.line(kx, 69, ax, 78, B.ink, 10);          // голень
  img.line(kx, 69, ax, 78, B.plumDark, 8);
  img.line(kx - 2, 70, ax - 2, 77, B.plumMid, 2);
  bevel(img, ax - 7, 79, 15, 6, B.plumDark, B.plumMid, '#120a1a'); // ступня
  for (let k = 0; k < 3; k++) img.vline(ax - 4 + k * 4, 81, 83, '#0d0614');
  img.hline(ax - 6, ax + 6, 84, B.plumBase);
}

export function bossFrame(o = {}) {
  const img = new Img(96, 96);
  const s = o.state || 'idle';
  const pulse = o.pulse || 0;
  const dash = s === 'dash';
  const lean = dash ? 6 : 0;
  const rec = s === 'shoot' ? -5 : 0;          // отдача пушки
  const aim = s === 'shoot' ? 2 : 0;           // ствол приподнят

  img.ellipse(48 + (dash ? 4 : 0), 89, dash ? 33 : 30, 5, '#00000070');

  /* ---------- ноги ---------- */
  if (dash) {
    leg(img, 33, 25, 19);                      // задняя отведена
    leg(img, 61, 71, 79);                      // передняя выброшена вперёд
  } else {
    leg(img, 34, 33, 32);
    leg(img, 62, 63, 64);
  }

  /* ---------- таз ---------- */
  bevel(img, 30 + lean, 52, 36, 9, B.plumDark, B.plumMid, '#150b20');
  img.hline(33 + lean, 62 + lean, 56, B.metal);
  img.hline(33 + lean, 62 + lean, 57, B.metalDark);
  img.rect(45 + lean, 54, 6, 4, B.plumBase);
  rivet(img, 34 + lean, 54); rivet(img, 60 + lean, 54);

  /* ---------- корпус: расширяется вверх ---------- */
  for (let y = 29; y <= 55; y++) {
    const t = (y - 29) / 26;
    const w = Math.round(30 + t * 22);
    const x0 = 48 - Math.round(w / 2) + lean;
    const col = y < 32 ? B.plumMid : (y > 51 ? B.plumDark : B.plumBase);
    img.hline(x0, x0 + w - 1, y, col);
  }
  for (let y = 29; y <= 55; y++) {
    const t = (y - 29) / 26;
    const w = Math.round(30 + t * 22);
    const x0 = 48 - Math.round(w / 2) + lean;
    img.set(x0, y, B.plumMid);
    img.set(x0 + 1, y, y < 46 ? B.plumMid : B.plumBase);
    img.set(x0 + w - 1, y, '#1c1028');
    img.set(x0 + w - 2, y, B.plumDark);
  }
  // шов, вентиляция на боку
  img.hline(35 + lean, 61 + lean, 34, pulse ? B.plumEdge : B.plumLite);
  for (let k = 0; k < 3; k++) {
    img.hline(60 + lean, 68 + lean, 40 + k * 3, '#1c1028');
    img.hline(60 + lean, 68 + lean, 41 + k * 3, B.plumMid);
  }

  /* ---------- грудная пластина ---------- */
  for (let y = 33; y <= 52; y++) {
    const t = (y - 33) / 19;
    const w = Math.round(42 - t * 8);
    const x0 = 48 - Math.round(w / 2) + lean;
    img.hline(x0, x0 + w - 1, y, y < 36 ? B.plumMid : B.plumBase);
  }
  img.hline(28 + lean, 68 + lean, 33, B.plumEdge);
  img.hline(30 + lean, 66 + lean, 52, '#1c1028');
  rivet(img, 29 + lean, 35); rivet(img, 66 + lean, 35);
  rivet(img, 30 + lean, 50); rivet(img, 65 + lean, 50);

  /* ---------- ядро ---------- */
  const cx = 48 + lean, cy = 43;
  const r = 11 + pulse + (dash ? 1 : 0);
  img.ellipse(cx, cy, r + 3, r + 3, '#ff4fd822');
  img.ellipse(cx, cy, r + 1, r + 1, '#4a1038');
  img.ellipse(cx, cy, r, r, B.magDeep);
  img.ellipse(cx, cy, r - 3, r - 3, B.mag);
  img.ellipse(cx, cy, r - 6, r - 6, B.magHot);
  img.set(cx - 3, cy - 4, '#ffffff');
  img.set(cx - 4, cy - 2, '#ffffff');
  img.line(cx - 12, cy - 6, cx - 16, cy - 9, B.magDeep, 1);
  img.line(cx + 12, cy - 5, cx + 16, cy - 8, B.magDeep, 1);
  img.line(cx - 11, cy + 8, cx - 15, cy + 11, B.magDeep, 1);
  img.line(cx + 11, cy + 7, cx + 15, cy + 11, B.magDeep, 1);

  /* ---------- плечи ---------- */
  img.ellipse(23 + lean, 36, 13, 12, B.plumDark);
  img.ellipse(23 + lean, 35, 11, 10, B.plumMid);
  img.ellipseO(23 + lean, 34, 11, 10, B.plumLite);
  img.rect(17 + lean, 32, 12, 3, B.plumLite);
  rivet(img, 19 + lean, 39); rivet(img, 27 + lean, 40);

  img.ellipse(74 + lean, 36, 14, 12, B.plumDark);
  img.ellipse(74 + lean, 35, 12, 10, B.plumMid);
  img.ellipseO(74 + lean, 34, 12, 10, B.plumEdge);
  img.rect(67 + lean, 31, 14, 3, B.plumLite);
  rivet(img, 70 + lean, 39); rivet(img, 79 + lean, 40);

  /* ---------- голова: купол, утопленный в плечи ---------- */
  const hx = 48 + lean, hy = 22;
  img.rect(hx - 5, hy + 5, 10, 4, '#1c1028');
  img.ellipse(hx, hy, 10, 9, B.plumDark);
  img.ellipse(hx, hy - 1, 8.5, 7.5, B.plumBase);
  img.ellipseO(hx, hy - 1, 8.5, 7.5, B.plumMid);
  img.hline(hx - 5, hx + 5, hy - 6, B.plumLite);
  img.rect(hx - 7, hy - 1, 14, 6, '#0a0a18');
  img.hline(hx - 6, hx + 6, hy - 1, B.metalDark);
  img.rect(hx - 6, hy + 1, 5, 3, B.cyanDim);
  img.rect(hx + 1, hy + 1, 5, 3, B.cyanDim);
  img.rect(hx - 5, hy + 2, 3, 1, B.cyan);
  img.rect(hx + 2, hy + 2, 3, 1, B.cyan);
  img.vline(hx, hy - 8, hy - 10, B.metal);
  img.set(hx, hy - 11, s === 'shoot' ? B.mag : (pulse ? B.mag : B.magDeep));
  if (pulse) { img.set(hx, hy - 12, B.magHot); img.ellipse(hx, hy - 11, 1.5, 1.5, '#ff4fd866'); }
  img.set(hx - 9, hy - 4, B.metal); img.set(hx + 9, hy - 4, B.metal);

  /* ---------- левая рука: когтистая лапа ---------- */
  bevel(img, 11 + lean, 40, 13, 11, B.plumDark, B.plumMid, B.ink);
  img.ellipse(12 + lean, 53, 7, 6, B.ink);
  img.ellipse(12 + lean, 52, 5, 4, B.metalDark);
  img.ellipseO(12 + lean, 52, 5, 4, B.metal);
  bevel(img, 4 + lean, 52, 15, 13, B.plumBase, B.plumMid, '#1a0e26');
  img.rect(6 + lean, 55, 4, 3, B.plumLite);
  for (let k = 0; k < 3; k++) {
    const gx = 5 + lean + k * 5;
    img.rect(gx, 64, 4, 3, B.plumDark);
    img.vline(gx + 1, 66, 69, B.metal);
    img.set(gx + 1, 70, B.metalLite);
  }
  img.hline(5 + lean, 18 + lean, 52, B.plumLite);

  /* ---------- правая рука: пушка ---------- */
  const gx0 = 74 + lean + rec;
  bevel(img, gx0, 40, 13, 11, B.plumDark, B.plumMid, B.ink);
  rivet(img, gx0 + 3, 43); rivet(img, gx0 + 8, 46);
  img.ellipse(84 + lean + rec, 53, 7, 6, B.ink);
  img.ellipse(84 + lean + rec, 52, 5, 4, B.metalDark);
  img.ellipseO(84 + lean + rec, 52, 5, 4, B.metal);
  bevel(img, 74 + lean + rec, 50, 17, 13, B.metal, B.metalLite, B.metalDark);
  img.hline(77 + lean + rec, 86 + lean + rec, 55, B.metalDark);
  img.hline(77 + lean + rec, 86 + lean + rec, 56, B.metal);
  rivet(img, 76 + lean + rec, 59); rivet(img, 85 + lean + rec, 59);
  bevel(img, 88 + lean + rec, 53 - aim, 7, 8, B.metalDark, B.metal, '#12121c');
  img.rect(92 + lean + rec, 55 - aim, 3, 4, s === 'shoot' ? B.cyan : '#0d1a20');
  if (s === 'shoot') {
    const my = 57 - aim;
    img.ellipse(94 + lean, my, 5, 4, '#3fd0e0bb');
    img.ellipse(95 + lean, my, 3, 2, '#aef6ff');
    img.ellipse(96 + lean, my, 1.5, 1.5, '#ffffff');
    img.hline(90 + lean, 92 + lean, my - 3, '#aef6ff');
    img.hline(90 + lean, 92 + lean, my + 3, '#aef6ff');
    img.set(88 + lean, my - 4, '#63e0ff');
    img.set(87 + lean, my + 5, '#63e0ff');
  }

  /* ---------- кабели на руках ---------- */
  cable(img, [[30 + lean, 44], [24 + lean, 48], [17 + lean, 56], [16 + lean, 62]]);
  cable(img, [[66 + lean, 44], [76 + lean, 46], [86 + lean, 56], [86 + lean, 62]]);
  img.set(19 + lean, 57, B.magHot);

  /* ---------- шлейф при рывке: чистые полосы позади корпуса ---------- */
  if (dash) {
    const streak = (y, len, col) => { img.hline(0, len, y, col); img.hline(0, Math.round(len * 0.6), y + 1, col); };
    streak(33, 22, '#63e0ff44');
    streak(42, 30, '#63e0ff33');
    streak(51, 26, '#63e0ff44');
    streak(60, 18, '#63e0ff33');
    streak(72, 12, '#63e0ff22');
  }
  return img.outline(OUT);
}

export function bossSet() {
  return [
    bossFrame({ state: 'idle', pulse: 0 }),
    bossFrame({ state: 'idle', pulse: 1 }),
    bossFrame({ state: 'shoot' }),
    bossFrame({ state: 'dash' }),
  ];
}
