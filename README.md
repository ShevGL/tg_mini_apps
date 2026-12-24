# tg_mini_apps

Мини-приложения для Telegram. Каждое в своей папке.

Сейчас в корне — «Погода в Алматы»: `index.html` (погода, качество воздуха, совет по одежде,
пиксельный фон) и `shake.html` (шар предсказаний).
`rogue.html` — мини-рогалик: выбор героя (воин/маг/плут) и локация вид сверху.
`words.html` — тренажёр английских слов в духе Anki: 5000 частотных слов (`assets/words5k.json`),
интервальные повторения (`assets/srs.js`, тест `node tools/test_srs.mjs`), прогресс в localStorage
по Telegram id. Статический сайт без сборки, единственные внешние зависимости — telegram.org (SDK)
и открытые API Open-Meteo.

Адрес: https://shevgl.github.io/tg_mini_apps/
