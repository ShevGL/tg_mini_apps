/* SRS-планировщик тренажёра слов (упрощённый SM-2 + шаги обучения).
   Чистые функции: состояние карточки -> новое состояние по оценке и времени.
   Работает и в браузере (window.SRS), и в node (module.exports). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SRS = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var MIN = 60000, DAY = 86400000;
  var LEARN_MIN = 10;   // шаг обучения: показать снова через 10 минут
  var AGAIN_MIN = 1;    // «Не знаю»: вернуть карточку совсем скоро, в этой же сессии
  var GRAD_IVL = 1;     // интервал после обучения, дней
  var EASY_IVL = 4;     // «Легко» с новой/обучаемой карточки, дней
  var EF_DEF = 250, EF_MIN = 130, EF_MAX = 300; // множитель лёгкости в сотых (250 = 2.50)

  // s: 'new' | 'learning' | 'review' | 'known'
  // ef: множитель лёгкости; ivl: интервал в днях; due: момент следующего показа (мс)
  function newCard() {
    return { s: 'new', ef: EF_DEF, ivl: 0, due: 0, reps: 0, lapses: 0, at: 0 };
  }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  // Локальная дата (не UTC): YYYY-MM-DD — граница дня по устройству.
  function dayKey(ts) {
    var d = new Date(ts);
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function isKnown(card) { return !!card && card.s === 'known'; }

  function isDue(card, now) {
    return !!card && (card.s === 'review' || card.s === 'learning') && card.due <= now;
  }

  // grade: 'known' | 'again' | 'hard' | 'good' | 'easy'
  function grade(card, g, now) {
    var c = Object.assign({}, card || newCard());
    var was = c.s || 'new';

    if (g === 'known') {
      c.s = 'known'; c.ivl = 0; c.due = 0; c.reps = (c.reps || 0) + 1; c.at = now;
      return c;
    }
    if (was === 'known') { c.at = now; return c; }

    c.reps = (c.reps || 0) + 1;
    c.at = now;

    if (was === 'new') {
      if (g === 'easy') {
        c.s = 'review'; c.ivl = EASY_IVL; c.due = now + EASY_IVL * DAY;
        c.ef = Math.min(EF_MAX, c.ef + 15);
        return c;
      }
      c.s = 'learning'; c.ivl = 0;
      c.due = now + (g === 'again' ? AGAIN_MIN : LEARN_MIN) * MIN;
      if (g === 'hard') c.ef = Math.max(EF_MIN, c.ef - 15);
      return c;
    }

    if (was === 'learning') {
      if (g === 'easy') {
        c.s = 'review'; c.ivl = EASY_IVL; c.due = now + EASY_IVL * DAY;
        c.ef = Math.min(EF_MAX, c.ef + 15);
        return c;
      }
      if (g === 'good') {
        c.s = 'review'; c.ivl = GRAD_IVL; c.due = now + GRAD_IVL * DAY;
        return c;
      }
      // again / hard — остаёмся в обучении
      c.s = 'learning'; c.ivl = 0;
      c.due = now + (g === 'again' ? AGAIN_MIN : LEARN_MIN) * MIN;
      if (g === 'hard') c.ef = Math.max(EF_MIN, c.ef - 15);
      return c;
    }

    if (was === 'review') {
      if (g === 'again') {
        // сброс: карточка возвращается в обучение, интервал обнуляется
        c.s = 'learning'; c.ivl = 0; c.due = now + AGAIN_MIN * MIN;
        c.lapses = (c.lapses || 0) + 1;
        c.ef = Math.max(EF_MIN, c.ef - 20);
        return c;
      }
      var ivl;
      if (g === 'hard') {
        ivl = Math.max(1, Math.round(c.ivl * 1.2));
        c.ef = Math.max(EF_MIN, c.ef - 15);
      } else if (g === 'good') {
        ivl = Math.round(c.ivl * c.ef / 100);
        if (ivl <= c.ivl) ivl = c.ivl + 1;
      } else { // easy
        ivl = Math.round(c.ivl * c.ef / 100 * 1.3);
        c.ef = Math.min(EF_MAX, c.ef + 15);
      }
      c.s = 'review';
      c.ivl = Math.max(1, ivl);
      c.due = now + c.ivl * DAY;
      return c;
    }

    return c;
  }

  return {
    newCard: newCard, dayKey: dayKey, isDue: isDue, isKnown: isKnown, grade: grade,
    K: { MIN: MIN, DAY: DAY, LEARN_MIN: LEARN_MIN, AGAIN_MIN: AGAIN_MIN, GRAD_IVL: GRAD_IVL, EASY_IVL: EASY_IVL,
         EF_DEF: EF_DEF, EF_MIN: EF_MIN, EF_MAX: EF_MAX }
  };
});
