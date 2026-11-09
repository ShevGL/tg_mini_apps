#!/usr/bin/env python3
# Внедрение спрайтового атласа в rogue.html (одноразовый патч, идемпотентен по маркерам).
import re, sys

P = 'rogue.html'
s = open(P, encoding='utf-8').read()

def repl_func(src, name, body):
    pat = re.compile(r'function ' + name + r'\([^)]*\) \{.*?\n\}\n', re.S)
    if not pat.search(src):
        print('!! not found:', name)
        return src
    return pat.sub(body.strip('\n') + '\n', src, count=1)

ATLAS_BLOCK = r'''
/* ---------- атлас спрайтов (один PNG, вшит в файл) ---------- */
/*__ATLAS_DATA__*/
var ATLAS_SRC = '';
var ATLAS_JSON = { frames: {} };
/*__ATLAS_DATA_END__*/
var ATLAS = new Image();
ATLAS.src = ATLAS_SRC;
var AF = ATLAS_JSON.frames;

function spriteOk() { return ATLAS.complete && ATLAS.naturalWidth > 0; }

function spr(key, idx, cx, cy, w, h, flip) {
  if (!spriteOk()) return;
  var fr = AF[key] && AF[key][idx];
  if (!fr) return;
  ctx.imageSmoothingEnabled = false;
  var dw = (w === undefined || w === null) ? fr.w : w;
  var dh = (h === undefined || h === null) ? fr.h : h;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  if (flip && flip < 0) ctx.scale(-1, 1);
  ctx.drawImage(ATLAS, fr.x, fr.y, fr.w, fr.h, -dw / 2, -dh / 2, dw, dh);
  ctx.restore();
}

function glow(cx, cy, r, col, a) {
  var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  g.addColorStop(0, col + Math.round(a * 255).toString(16).padStart(2, '0'));
  g.addColorStop(1, col + '00');
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
}

function sprFlash(key, idx, cx, cy, w, h, flip, flash) {
  spr(key, idx, cx, cy, w, h, flip);
  if (flash > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = Math.min(1, flash * 3.2);
    spr(key, idx, cx, cy, w, h, flip);
    ctx.restore();
  }
}
'''

# 1. блок атласа перед секцией спрайтов
if '/* ---------- атлас спрайтов' not in s:
    s = s.replace("/* ---------- спрайты ---------- */", ATLAS_BLOCK + "\n/* ---------- спрайты ---------- */", 1)

# 2. герой
s = repl_func(s, 'drawKnight', r'''
function drawKnight(px, py, ang, walk, flash, alpha) {
  var p = game.player;
  var flip = Math.cos(ang) < -0.05 ? -1 : 1;
  var moving = Math.abs(input.x) + Math.abs(input.y) > 0.12;
  var key = 'hero_idle', idx = Math.floor(game.t * 5) % 4;
  if (p && p.atkAnim > 0) {
    key = 'hero_slash';
    idx = Math.min(3, Math.floor((1 - p.atkAnim / 0.22) * 4));
  } else if (moving) {
    key = 'hero_move';
    idx = Math.floor(walk * 9) % 6;
    if (idx < 0) idx += 6;
  }
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  glow(px, py + 12, 26, '#63d8ff', 0.09);
  spr(key, idx, px, py + 1, 48, 48, flip);
  if (flash > 0) {
    ctx.globalAlpha = Math.min(1, flash * 3) * 0.75;
    spr('hero_hit', 0, px, py + 1, 48, 48, flip);
  }
  ctx.globalAlpha = 1;
}
''')

# 3. враги
s = repl_func(s, 'drawSector', r'''
function drawSector(e) {
  var idx = Math.floor(e.t * 6) % 4;
  glow(e.x, e.y + 10, 24, '#9be86b', 0.10);
  sprFlash('sector', idx, e.x, e.y + 2, 32, 32, e.x > game.player.x ? -1 : 1, e.flash);
}
''')
s = repl_func(s, 'drawBot', r'''
function drawBot(e) {
  var idx = e.cd > 1.35 ? 2 : Math.floor(e.t * 6) % 2;
  glow(e.x, e.y + 8, 26, '#ff4d6b', 0.11);
  sprFlash('bot', idx, e.x, e.y + Math.sin(e.t * 5) * 2, 32, 32, e.x > game.player.x ? -1 : 1, e.flash);
}
''')
s = repl_func(s, 'drawVirus', r'''
function drawVirus(e) {
  var sc = e.fuse > 0 ? 1 + (0.5 - e.fuse) * 0.9 : 1;
  var idx = e.fuse > 0 ? 2 : Math.floor(e.t * 8) % 2;
  glow(e.x, e.y + 8, 22, '#c86bff', 0.13);
  sprFlash('kam', idx, e.x, e.y + 2, 24 * sc, 24 * sc, e.x > game.player.x ? -1 : 1, e.flash);
}
''')
s = repl_func(s, 'drawBoss', r'''
function drawBoss(b) {
  var idx = Math.floor(b.t * 2) % 2;
  if (b.mode === 'fan' || b.mode === 'charge') idx = 2;
  else if (b.mode === 'dash') idx = 3;
  if (b.teleg > 0) {
    ctx.strokeStyle = 'rgba(255,79,216,' + (0.3 + Math.sin(b.t * 30) * 0.25) + ')';
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(b.x, b.y, 56, 0, 6.283); ctx.stroke();
  }
  glow(b.x, b.y + 26, 72, '#ff4fd8', 0.10);
  sprFlash('boss', idx, b.x, b.y + 2, 96, 96, b.x > game.player.x ? -1 : 1, b.flash);
}
''')

# 4. машина, сундук, дроп
s = repl_func(s, 'drawMachine', r'''
function drawMachine(m, t) {
  var glow = 0.10 + Math.sin(t * 2) * 0.06;
  ctx.fillStyle = 'rgba(200,107,255,' + glow + ')';
  ctx.beginPath(); ctx.arc(m.x, m.y - 48, 74, 0, 6.283); ctx.fill();
  spr('machine', Math.floor(t * 4) % 4, m.x, m.y - 18, 128, 160);
}
''')
s = repl_func(s, 'drawChest', r'''
function drawChest(c, t) {
  if (!c.opened) {
    ctx.globalAlpha = 0.16 + Math.sin(t * 3) * 0.08;
    ctx.fillStyle = '#ffd24a';
    ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, 6.283); ctx.fill();
    ctx.globalAlpha = 1;
  }
  spr(c.opened ? 'chest_open' : 'chest_closed', 0, c.x, c.y + 4, 36, 30);
}
''')
s = repl_func(s, 'drawDrop', r'''
function drawDrop(d) {
  var y = d.y + Math.sin(d.t * 6) * 2;
  if (d.type === 'gold') {
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#ffd24a';
    ctx.beginPath(); ctx.arc(d.x, y, 9, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
    spr('coin', 0, d.x, y, 12, 12);
  } else {
    ctx.globalAlpha = 0.22; ctx.fillStyle = '#63d8ff';
    ctx.beginPath(); ctx.arc(d.x, y, 10, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1;
    spr('token', Math.floor(d.t * 6) % 3, d.x, y, 14, 14);
  }
}
''')

# 5. фон комнаты из тайлов
s = repl_func(s, 'renderRoomBg', r'''
function renderRoomBg(r) {
  var cv = document.createElement('canvas');
  cv.width = PX; cv.height = PX;
  var g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  function tile(key, idx, dx, dy) {
    var fr = AF[key] && AF[key][idx];
    if (!fr) return;
    g.drawImage(ATLAS, fr.x, fr.y, fr.w, fr.h, dx, dy, fr.w, fr.h);
  }
  for (var y = 1; y < N - 1; y++) {
    for (var x = 1; x < N - 1; x++) {
      tile('floor', (x * 7 + y * 13) % 4, x * T, y * T);
    }
  }
  for (var wy = 0; wy < N; wy++) {
    for (var wx = 0; wx < N; wx++) {
      if (r.tiles[wy][wx] === 1) tile('wall', 0, wx * T, wy * T);
      else if (r.tiles[wy][wx] === 2) tile(((wx * 3 + wy * 5) % 3) ? 'rack' : 'rubble', 0, wx * T, wy * T);
    }
  }
  return cv;
}
''')

# 6. иконки узлов Машины
s = re.sub(r'function drawIcon\(kind, cx, cy, col\) \{.*?\n\}\n', r'''function drawIcon(kind, cx, cy, col) {
  var map = { hp: 'icon_heart', dmg: 'icon_sword', dash: 'icon_dash', tok: 'icon_token', shift: 'icon_corruption' };
  var key = map[kind];
  if (!key) return;
  spr(key, 0, cx, cy, 22, 22);
}
''', s, count=1, flags=re.S)

# 7. фон комнаты: не кешировать пустой кадр до загрузки атласа
s = s.replace("""  var r = game.room;
  if (!r.bg) r.bg = renderRoomBg(r);
  ctx.drawImage(r.bg, ROOM_X, ROOM_Y);""",
"""  var r = game.room;
  if (!r.bg && spriteOk()) r.bg = renderRoomBg(r);
  if (r.bg) ctx.drawImage(r.bg, ROOM_X, ROOM_Y);
  else { ctx.fillStyle = '#11101f'; ctx.fillRect(ROOM_X, ROOM_Y, PX, PX); }""", 1)

# 8. двери спрайтами
s = s.replace("""  function door(x, y, open, forward) {
    ctx.fillStyle = open ? (forward ? 'rgba(57,231,200,0.85)' : 'rgba(99,216,255,0.7)') : 'rgba(120,140,165,0.30)';
    ctx.fillRect(x, y, 8, 68);
    if (open) {
      ctx.fillStyle = 'rgba(57,231,200,0.16)';
      ctx.fillRect(x - (forward ? 22 : 0), y - 6, 28, 76);
    }
  }
  door(PX - 10, 158, r.cleared, true);
  if (game.roomIdx > 0) door(0, 160, true, false);""",
"""  function door(x, y, open, forward) {
    if (open) {
      ctx.fillStyle = forward ? 'rgba(57,231,200,0.13)' : 'rgba(99,216,255,0.10)';
      ctx.fillRect(x - 18, y - 4, 36, 64);
    }
    spr(open ? 'door_open' : 'door_closed', 0, x, y + 28, 30, 56);
  }
  door(PX - 16, 158, r.cleared, true);
  if (game.roomIdx > 0) door(16, 158, true, false);""", 1)

# 9. смерть героя кадрами распада
s = s.replace("""  } else {
    ctx.globalAlpha = 0.4;
    drawKnight(p.x, p.y, p.ang, 0, 0, 0.4);
    ctx.globalAlpha = 1;
  }""",
"""  } else {
    var dk = clamp(1 - game.deadT / 1.1, 0, 0.999);
    spr('hero_death', Math.min(4, Math.floor(dk * 5)), p.x, p.y + 1, 48, 48, 1);
  }""", 1)

# 10. снаряды спрайтами
s = s.replace("""    ctx.fillStyle = 'rgba(255,90,138,0.25)';
    ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r + 4, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#ff5a8a';
    ctx.beginPath(); ctx.arc(pr.x, pr.y, pr.r, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#ffe0e8'; ctx.fillRect(pr.x - 1, pr.y - 1, 2, 2);""",
"""    var bk = pr.boss ? 'bullet_boss' : 'bullet_bot';
    var bs = pr.boss ? 16 : 12;
    spr(bk, 0, pr.x, pr.y, bs, bs);""", 1)

# 11. снаряды босса помечаем
s = s.replace("""        r.proj.push({ x: b.x, y: b.y, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, r: 5, dmg: 10, who: 'enemy', life: 4 });""",
"""        r.proj.push({ x: b.x, y: b.y, vx: Math.cos(aa) * sp, vy: Math.sin(aa) * sp, r: 5, dmg: 10, who: 'enemy', life: 4, boss: true });""", 1)

# 12. HUD: портрет, монета, токен
s = s.replace("""  ctx.save();
  ctx.translate(30, 26);
  ctx.scale(0.62, 0.62);
  ctx.fillStyle = '#8d94a8'; ctx.fillRect(-9, -7, 18, 13);
  ctx.fillStyle = '#a6adc0'; ctx.fillRect(-6, -18, 12, 11);
  ctx.fillStyle = '#0b1219'; ctx.fillRect(-5, -13, 10, 3);
  ctx.fillStyle = '#63d8ff'; ctx.fillRect(-4, -13, 3, 2); ctx.fillRect(1, -13, 3, 2);
  ctx.fillStyle = '#7a2331'; ctx.fillRect(-10, -8, 3, 17);
  ctx.restore();""",
"""  spr('hero_idle', 0, 32, 28, 40, 40);""", 1)

s = s.replace("""  ctx.fillStyle = '#ffd24a'; ctx.fillRect(48, 36, 7, 7);
  ctx.fillStyle = '#fff2b8'; ctx.fillRect(49, 37, 2, 2);
  txt(fmt(game.goldRun), 60, 40, 10, '#ffd24a');""",
"""  spr('coin', 0, 51, 40, 12, 12);
  txt(fmt(game.goldRun), 60, 40, 10, '#ffd24a');""", 1)

s = s.replace("""  ctx.fillStyle = '#63d8ff';
  ctx.beginPath(); ctx.moveTo(104, 33); ctx.lineTo(108, 39); ctx.lineTo(104, 45); ctx.lineTo(100, 39); ctx.closePath(); ctx.fill();
  txt(fmt(save.tokens + game.tokensRun), 113, 40, 10, '#63d8ff');""",
"""  spr('token', 0, 105, 40, 14, 14);
  txt(fmt(save.tokens + game.tokensRun), 115, 40, 10, '#63d8ff');""", 1)

open(P, 'w', encoding='utf-8').write(s)
print('patched', len(s), 'bytes')
