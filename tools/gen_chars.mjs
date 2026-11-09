// Спрайты персонажей: герой «Файрвол», «Битый сектор», «Спам-бот», «Камикадзе», босс «Ядро Памяти».
import { Img } from './lib/img.mjs';

const PAL = {
  out: '#120d1c',
  armorDark: '#221436',
  armorBase: '#38235a',
  armorMid: '#4e3175',
  armorLite: '#6d47a2',
  metal: '#8b8fa8',
  metalLite: '#c2c7dd',
  visorDark: '#08141c',
  visorCyan: '#63e0ff',
  cyanDim: '#2f9fc0',
  mag: '#ff4fd8',
  magLite: '#ffb3f0',
  gold: '#f0c030',
  shadow: '#00000055',
};

/* ---------------- ГЕРОЙ: 48x48 ---------------- */
function sword(img, hx, hy, ang, len) {
  const cx = Math.cos(ang), sy = Math.sin(ang);
  const tipX = hx + cx * len, tipY = hy + sy * len;
  // свечение
  img.line(hx, hy, tipX, tipY, '#ff4fd855', 4);
  // клинок
  img.line(hx + cx * 3, hy + sy * 3, tipX, tipY, PAL.mag, 3);
  img.line(hx + cx * 3, hy + sy * 3, tipX, tipY, PAL.magLite, 1);
  // гарда
  const gx = hx + cx * 2, gy = hy + sy * 2;
  img.line(gx - sy * 4, gy + cx * 4, gx + sy * 4, gy - cx * 4, PAL.gold, 2);
  // рукоять
  img.line(hx - cx * 3, hy - sy * 3, hx, hy, '#8a5a20', 2);
}

export function heroFrame(opts = {}) {
  const o = Object.assign({ bob: 0, legA: 0, legB: 0, lean: 0, swordAng: -1.9, armLift: 0, alpha: 1 }, opts);
  const img = new Img(48, 48);
  const b = o.bob;
  // тень
  img.ellipse(24, 43, 10, 3, PAL.shadow);

  // ноги
  img.rect(18, 30 + o.legA + b, 6, 8, PAL.armorDark);
  img.rect(18, 30 + o.legA + b, 6, 2, PAL.armorMid);
  img.rect(18, 36 + o.legA + b, 7, 4, '#0f0a18');
  img.rect(25, 30 + o.legB + b, 6, 8, PAL.armorBase);
  img.rect(25, 30 + o.legB + b, 6, 2, PAL.armorLite);
  img.rect(25, 36 + o.legB + b, 7, 4, '#171025');

  // торс
  img.rect(16, 17 + b, 17, 14, PAL.armorBase);
  img.rect(16, 17 + b, 4, 14, PAL.armorMid);
  img.rect(16, 17 + b, 17, 2, PAL.armorLite);
  img.rect(29, 17 + b, 4, 14, PAL.armorDark);
  // пояс
  img.rect(16, 29 + b, 17, 3, PAL.armorDark);
  img.rect(22, 29 + b, 5, 3, PAL.gold);
  // ядро на груди
  img.rect(22, 21 + b, 5, 5, PAL.visorCyan);
  img.rect(23, 22 + b, 3, 3, '#d8fbff');

  // плечи
  img.rect(10, 15 + b, 7, 7, PAL.armorMid);
  img.rect(10, 15 + b, 7, 2, PAL.armorLite);
  img.rect(31, 15 + b, 7, 7, PAL.armorMid);
  img.rect(31, 15 + b, 7, 2, PAL.armorLite);

  // шлем
  img.rect(19, 6 + b, 11, 11, PAL.armorBase);
  img.rect(19, 6 + b, 11, 2, PAL.armorLite);
  img.rect(19, 6 + b, 3, 11, PAL.armorMid);
  img.rect(19, 14 + b, 11, 3, PAL.armorDark);
  img.rect(20, 10 + b, 9, 4, PAL.visorDark);
  img.rect(21, 11 + b, 3, 2, PAL.visorCyan);
  img.rect(26, 11 + b, 3, 2, PAL.visorCyan);
  img.rect(19, 4 + b, 11, 2, PAL.armorMid); // гребень

  // левая рука (щит/кулак)
  img.rect(11, 22 + b + o.armLift, 5, 10, PAL.armorBase);
  img.rect(11, 22 + b + o.armLift, 5, 2, PAL.armorMid);
  img.rect(10, 31 + b + o.armLift, 7, 4, PAL.metal);

  // правая рука с мечом
  img.rect(30, 21 + b, 6, 9, PAL.armorBase);
  img.rect(30, 21 + b, 6, 2, PAL.armorLite);
  img.rect(31, 28 + b, 5, 4, PAL.metal);

  sword(img, 34, 30 + b, o.swordAng, 20);

  img.outline('#0a0710');
  if (o.alpha !== 1) {
    for (let i = 3; i < img.d.length; i += 4) img.d[i] = Math.round(img.d[i] * o.alpha);
  }
  return img;
}

export function heroSet() {
  const frames = [];
  // idle 4
  const bobSeq = [0, 1, 1, 0];
  for (let i = 0; i < 4; i++) frames.push(heroFrame({ bob: bobSeq[i], swordAng: -1.75 + i * 0.05, armLift: i === 2 ? 1 : 0 }));
  // move 6
  const legSeq = [0, 3, 4, 0, -2, -3];
  for (let i = 0; i < 6; i++) {
    frames.push(heroFrame({ bob: i % 3 === 0 ? 1 : 0, legA: legSeq[i], legB: -legSeq[i], swordAng: -1.5 }));
  }
  // slash 4
  const angs = [-2.3, -1.4, -0.45, 0.25];
  for (let i = 0; i < 4; i++) {
    frames.push(heroFrame({ bob: 0, legA: 1, legB: -1, swordAng: angs[i], armLift: -1 }));
  }
  // hit 1
  frames.push(heroFrame({ bob: 0, swordAng: -1.7 }).tint('#ffffff'));
  // death 5
  const drop = [0.15, 0.35, 0.55, 0.78, 1];
  for (let i = 0; i < 5; i++) {
    const f = heroFrame({ bob: Math.min(i, 2), legA: 2, legB: -1, swordAng: -0.3, alpha: 1 - i * 0.15 });
    const d = f.dissolve(drop[i], i + 3);
    if (i >= 2) d.scatter(6 + i * 5, i + 11, [PAL.mag, PAL.armorMid, PAL.magLite], 24, 26, 10 + i * 3);
    frames.push(d);
  }
  return frames;
}

/* ---------------- БИТЫЙ СЕКТОР: 32x32 ---------------- */
export function sectorFrame(o = {}) {
  const img = new Img(32, 32);
  const bob = o.bob || 0, la = o.legA || 0, lb = o.legB || 0, tilt = o.tilt || 0;
  img.ellipse(16, 30, 8, 3, PAL.shadow);
  // ноги
  img.rect(11, 22 + la, 5, 7, '#3f5a34');
  img.rect(11, 27 + la, 6, 2, '#2a3a24');
  img.rect(17, 22 + lb, 5, 7, '#4b6b46');
  img.rect(17, 27 + lb, 6, 2, '#2a3a24');
  // торс в лохмотьях
  img.rect(9, 12 + bob, 14, 11, '#4a4038');
  img.rect(9, 12 + bob, 14, 3, '#5f5347');
  img.rect(10, 15 + bob, 5, 5, '#7aa060');
  img.rect(18, 16 + bob, 4, 6, '#5f8a4a');
  img.rect(9, 20 + bob, 14, 3, '#332b26');
  // прорехи
  img.set(12, 21 + bob, '#2a231f'); img.set(19, 20 + bob, '#2a231f'); img.set(15, 18 + bob, '#2a231f');
  // руки
  img.rect(6, 13 + bob + tilt, 4, 9, '#5f8a4a');
  img.rect(22, 14 + bob - tilt, 4, 9, '#6d9648');
  img.set(6, 22 + bob, '#7aa060'); img.set(25, 23 + bob, '#7aa060');
  // голова
  img.rect(13 + tilt, 5 + bob, 8, 8, '#6d9648');
  img.rect(13 + tilt, 5 + bob, 8, 2, '#8fb866');
  img.rect(14 + tilt, 9 + bob, 6, 3, '#3f5a34');
  img.set(15 + tilt, 8 + bob, '#ff4fd8'); img.set(19 + tilt, 8 + bob, '#ff4fd8');
  // шрам и глитч
  img.set(17 + tilt, 6 + bob, '#7a4fa0'); img.set(21, 17 + bob, '#40c060'); img.set(8, 19 + bob, '#40c060');
  return img.outline('#0a0710');
}

export function sectorSet() {
  const f = [];
  const legs = [[0, 2], [2, 0], [1, 1], [-1, 3]];
  const tilts = [0, 1, 0, -1];
  for (let i = 0; i < 4; i++) f.push(sectorFrame({ bob: i % 2, legA: legs[i][0], legB: legs[i][1], tilt: tilts[i] }));
  // смерть: куча
  const dead = new Img(32, 32);
  dead.ellipse(16, 27, 10, 4, PAL.shadow);
  dead.ellipse(16, 25, 9, 4, '#4a4038');
  dead.ellipse(16, 24, 7, 3, '#3f5a34');
  dead.rect(11, 23, 3, 2, '#7aa060'); dead.set(20, 24, '#40c060'); dead.set(14, 22, '#7a4fa0');
  f.push(dead);
  return f;
}

/* ---------------- СПАМ-БОТ: 32x32 ---------------- */
export function botFrame(o = {}) {
  const img = new Img(32, 32);
  const b = o.bob || 0, shoot = !!o.shoot;
  img.ellipse(16, 29, 7, 2, PAL.shadow);
  // крылья
  img.rect(3, 15 + b, 7, 4, '#4a3568');
  img.rect(3, 15 + b, 7, 1, '#8e6fc0');
  img.rect(22, 15 + b, 7, 4, '#4a3568');
  img.rect(22, 15 + b, 7, 1, '#8e6fc0');
  // корпус
  img.ellipse(16, 17 + b, 9, 7, '#3f2c5a');
  img.ellipse(16, 16 + b, 8, 6, '#503a73');
  img.hline(10, 21, 12 + b, '#8e6fc0');
  img.hline(10, 21, 13 + b, '#6b4a94');
  // глаз
  img.ellipse(16, 16 + b, 4, 4, '#ff2a3a55');
  img.ellipse(16, 16 + b, 3, 3, '#5a1414');
  img.ellipse(16, 16 + b, 2, 2, shoot ? '#ff6a4a' : '#e03030');
  img.set(15, 15 + b, '#ffd0d0');
  // антенна и брюхо
  img.vline(16, 8 + b, 10 + b, '#52406e');
  img.set(16, 7 + b, shoot ? '#ffd0a0' : '#7a4fa0');
  img.rect(12, 23 + b, 8, 2, '#241a33');
  if (shoot) {
    img.rect(14, 24 + b, 4, 3, '#ffb060');
    img.rect(13, 27 + b, 6, 2, '#ff4a2a55');
  }
  return img.outline('#0a0710');
}

export function botSet() {
  return [botFrame({ bob: 0 }), botFrame({ bob: 1 }), botFrame({ bob: 0, shoot: true })];
}

/* ---------------- КАМИКАДЗЕ: 24x24 ---------------- */
export function kamFrame(o = {}) {
  const img = new Img(24, 24);
  const b = o.bob || 0, angry = !!o.angry;
  img.ellipse(12, 21, 6, 2, PAL.shadow);
  // лапки
  const legs = [[5, 15], [18, 15], [6, 18], [17, 18]];
  for (const [x, y] of legs) { img.line(x, y + b, x + (x < 12 ? -3 : 3), y + 5 + b, '#5a4278', 2); }
  // корпус
  img.ellipse(12, 13 + b, 8, 7, '#3a2a52');
  img.ellipse(12, 12 + b, 7, 6, angry ? '#7a2a3a' : '#4a3568');
  img.ellipseO(12, 12 + b, 7, 6, '#8e6fc0');
  // глаз
  img.ellipse(12, 12 + b, 2.5, 2.5, '#3a0a0a');
  img.ellipse(12, 12 + b, 1.8, 1.8, angry ? '#ffa060' : '#e03030');
  img.set(11, 11 + b, '#ffe0d0');
  // красные полосы-предупреждение
  img.set(7, 8 + b, '#e03030'); img.set(17, 8 + b, '#e03030');
  img.set(7, 16 + b, '#e03030'); img.set(17, 16 + b, '#e03030');
  return img.outline('#0a0710');
}

export function kamSet() {
  return [kamFrame({ bob: 0 }), kamFrame({ bob: 1 }), kamFrame({ bob: 0, angry: true })];
}

/* ---------------- БОСС «ЯДРО ПАМЯТИ»: 96x96 ---------------- */
export function bossFrame(o = {}) {
  const img = new Img(96, 96);
  const s = o.state || 'idle';
  const lean = s === 'dash' ? 3 : 0;
  const rec = s === 'shoot' ? -3 : 0;
  const pulse = o.pulse === undefined ? 0 : o.pulse;

  img.ellipse(48, 90, 30, 5, '#00000066');

  // ноги-опоры
  for (const lx of [26, 54]) {
    img.rect(lx, 66, 16, 22, '#2a1b3d');
    img.rect(lx, 66, 16, 3, '#463057');
    img.rect(lx + 2, 76, 12, 12, '#221632');
    img.rect(lx, 84, 18, 5, '#171024');
    img.set(lx + 3, 80, '#7a4fa0'); img.set(lx + 12, 80, '#7a4fa0');
  }

  // торс
  img.rect(22 + lean, 30, 52, 40, '#34204d');
  img.rect(22 + lean, 30, 52, 4, '#4a3468');
  img.rect(22 + lean, 30, 6, 40, '#462d63');
  img.rect(68 + lean, 30, 6, 40, '#221435');
  img.rect(22 + lean, 62, 52, 8, '#1f1230');

  // грудная броня
  img.rect(30 + lean, 36, 36, 26, '#3e2759');
  img.rect(30 + lean, 36, 36, 2, '#5a3d7d');
  // ядро
  const cx = 48 + lean, cy = 49;
  img.ellipse(cx, cy, 12 + pulse, 12 + pulse, '#ff4fd833');
  img.ellipse(cx, cy, 10, 10, '#7a1f5e');
  img.ellipse(cx, cy, 8, 8, '#ff4fd8');
  img.ellipse(cx, cy, 5, 5, '#ffd9f5');
  img.set(cx - 3, cy - 3, '#ffffff');

  // плечи
  img.rect(14 + lean, 28, 12, 16, '#3e2759');
  img.rect(14 + lean, 28, 12, 3, '#5a3d7d');
  img.rect(70 + lean, 28, 12, 16, '#3e2759');
  img.rect(70 + lean, 28, 12, 3, '#5a3d7d');

  // голова
  img.rect(40 + lean, 14, 18, 18, '#34204d');
  img.rect(40 + lean, 14, 18, 3, '#4a3468');
  img.rect(42 + lean, 22, 14, 5, '#0a1a22');
  img.rect(43 + lean, 23, 5, 3, '#63e0ff');
  img.rect(50 + lean, 23, 5, 3, '#63e0ff');
  img.set(41 + lean, 12, '#7a4fa0'); img.set(56 + lean, 12, '#7a4fa0');

  // левая рука — кулак
  img.rect(6, 40, 10, 14, '#2a1b3d');
  img.rect(4, 50, 14, 10, '#3e2759');
  img.rect(4, 50, 14, 2, '#5a3d7d');

  // правая рука — пушка
  const gunY = 42 + rec;
  img.rect(78, gunY, 8, 16, '#2a1b3d');
  img.rect(76, gunY + 2, 18, 12, '#5c5c72');
  img.rect(76, gunY + 2, 18, 2, '#8b8fa8');
  img.rect(88, gunY + 4, 6, 8, '#3f3f52');
  img.rect(90, gunY + 6, 4, 4, s === 'shoot' ? '#aef6ff' : '#1d2b33');
  if (s === 'shoot') {
    img.ellipse(93, gunY + 8, 5, 4, '#3fd0e0aa');
    img.ellipse(94, gunY + 8, 3, 2, '#eaffff');
    img.rect(70, gunY + 4, 6, 8, '#4a3468');
  }
  if (s === 'dash') {
    img.rect(2, 44, 10, 10, '#3fd0e055');
    img.rect(0, 40, 6, 18, '#3fd0e033');
    img.ellipse(20, 66, 6, 6, '#3fd0e066');
  }
  return img.outline('#0a0710');
}

export function bossSet() {
  return [bossFrame({ state: 'idle', pulse: 0 }), bossFrame({ state: 'idle', pulse: 1 }), bossFrame({ state: 'shoot' }), bossFrame({ state: 'dash' })];
}
