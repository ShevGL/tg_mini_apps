// Тест планировщика: node tools/test_srs.mjs
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const SRS = require('../assets/srs.js');
const { DAY, MIN } = SRS.K;

let failed = 0;
function ok(cond, msg) {
  if (cond) console.log('  ok  ' + msg);
  else { console.log('  FAIL ' + msg); failed++; }
}

// ---- 1. Новая карточка: good -> обучение (через 10 мин) -> выпуск (1 день)
console.log('1) новая карточка, оценка «Хорошо»');
let t0 = new Date(2026, 11, 1, 9, 0, 0).getTime();
let c = SRS.newCard();
ok(c.s === 'new' && c.ivl === 0, 'старт: state=new, ivl=0');
c = SRS.grade(c, 'good', t0);
ok(c.s === 'learning' && c.due === t0 + 10 * MIN, 'new+good -> learning, повтор через 10 мин');
c = SRS.grade(c, 'good', t0 + 10 * MIN);
ok(c.s === 'review' && c.ivl === 1, 'learning+good -> review, ivl=1 день');
const ag = SRS.grade(SRS.newCard(), 'again', t0);
ok(ag.s === 'learning' && ag.due === t0 + 1 * MIN, 'new+again -> повтор через 1 мин (в этой сессии)');

// ---- 2. 30 дней подряд «Хорошо» на карточке review: интервалы растут
console.log('2) 30 дней «Хорошо» на карточке review');
let card = { s: 'review', ef: 250, ivl: 1, due: t0, reps: 0, lapses: 0, at: 0 };
let now = t0, ivls = [], shows = 0;
for (let day = 0; day < 30; day++) {
  const end = t0 + (day + 1) * DAY;
  // в течение дня отвечаем на все карточки, у которых подошёл срок
  while (card.due <= end) {
    card = SRS.grade(card, 'good', Math.max(now, card.due));
    ivls.push({ day, ivl: card.ivl, state: card.s });
    shows++;
    now = Math.max(now, card.due);
    if (shows > 100) break;
  }
}
console.log('   показов за 30 дней:', shows, 'интервалы:', ivls.map(x => x.ivl).join(' -> '));
ok(shows >= 3 && shows <= 6, 'показов за месяц 3..6 (интервалы растут, а не каждый день)');
ok(ivls.every((x, i) => i === 0 || x.ivl > ivls[i - 1].ivl), 'каждый следующий интервал больше предыдущего');
ok(card.ivl >= 20, 'к концу месяца интервал вырос до ' + card.ivl + ' дней (следующий показ уже за пределами месяца)');
ok(card.ef === 250, 'на «Хорошо» множитель лёгкости не меняется');

// ---- 3. «Не знаю» сбрасывает интервал
console.log('3) «Не знаю» на зрелой карточке');
let old = { s: 'review', ef: 250, ivl: 40, due: t0, reps: 5, lapses: 0, at: t0 };
let r = SRS.grade(old, 'again', t0);
ok(r.s === 'learning' && r.ivl === 0 && r.due === t0 + 1 * MIN, 'again -> learning, ivl=0, повтор через 1 мин');
ok(r.lapses === 1, 'lapses увеличился');
ok(r.ef === 230, 'ef снизился на 20 (' + r.ef + ')');
r = SRS.grade(r, 'good', t0 + 1 * MIN);
ok(r.s === 'review' && r.ivl === 1, 'после обучения интервал начинается заново с 1 дня');
r = SRS.grade(r, 'good', r.due);
ok(r.ivl === Math.round(1 * 230 / 100) || r.ivl === 2, 'дальше растёт от нового ef (' + r.ivl + ')');

// ---- 4. «Трудно» растёт медленнее «Хорошо»; «Легко» быстрее
console.log('4) hard / good / easy на review');
const base = { s: 'review', ef: 250, ivl: 10, due: t0, reps: 3, lapses: 0, at: 0 };
const h = SRS.grade(base, 'hard', t0), g = SRS.grade(base, 'good', t0), e = SRS.grade(base, 'easy', t0);
ok(h.ivl === 12 && h.ef === 235, 'hard: ivl 10*1.2=12, ef 235');
ok(g.ivl === 25 && g.ef === 250, 'good: ivl 10*2.5=25, ef 250');
ok(e.ivl === 33 && e.ef === 265, 'easy: ivl round(10*2.5*1.3)=33, ef 265');
ok(h.ivl < g.ivl && g.ivl < e.ivl, 'hard < good < easy');
ok(SRS.grade(base, 'hard', t0).due === t0 + 12 * DAY, 'due = now + ivl дней');

// ---- 5. «Уже знаю» выводит карточку навсегда
console.log('5) «Уже знаю»');
const k = SRS.grade(SRS.newCard(), 'known', t0);
ok(k.s === 'known' && k.due === 0, 'state=known, due=0');
ok(!SRS.isDue(k, t0 + 999 * DAY), 'known никогда не попадает в очередь');
ok(SRS.grade(k, 'good', t0 + DAY).s === 'known', 'повторная оценка не выводит из known');

// ---- 6. Лёгкая с новой карточки — сразу в review на 4 дня
console.log('6) «Легко» с новой карточки');
const ne = SRS.grade(SRS.newCard(), 'easy', t0);
ok(ne.s === 'review' && ne.ivl === 4 && ne.due === t0 + 4 * DAY, 'new+easy -> review, 4 дня');

// ---- 7. Границы: ef не уходит за 130..300, ivl не меньше 1
console.log('7) границы');
let x = base;
for (let i = 0; i < 40; i++) x = SRS.grade(x, 'hard', t0 + i * 1000);
ok(x.ef >= 130 && x.ef <= 300, 'ef в пределах 130..300 (' + x.ef + ')');
let y = base;
for (let i = 0; i < 20; i++) y = SRS.grade(y, 'easy', t0 + i * 1000);
ok(y.ef <= 300, 'easy не поднимает ef выше 300 (' + y.ef + ')');
ok(SRS.grade({ s: 'review', ef: 250, ivl: 1, due: 0, reps: 0, lapses: 0 }, 'good', t0).ivl >= 1, 'ivl >= 1');

// ---- 8. dayKey — локальная дата
console.log('8) dayKey');
ok(SRS.dayKey(new Date(2026, 11, 24, 1, 5).getTime()) === '2026-12-24', 'локальный день, а не UTC');
ok(SRS.dayKey(new Date(2026, 11, 24, 23, 59).getTime()) === '2026-12-24', 'поздний вечер — тот же день');

console.log(failed ? `\nПРОВАЛЕНО: ${failed}` : '\nВСЕ ТЕСТЫ ПРОШЛИ');
process.exit(failed ? 1 : 0);
