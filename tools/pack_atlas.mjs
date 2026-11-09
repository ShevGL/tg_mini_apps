// Вшивает PNG-атлас (base64) и его JSON в rogue.html между маркерами.
import fs from 'node:fs';

const HTML = '/home/iva/projects/tg_mini_apps/rogue.html';
const PNG = '/home/iva/projects/tg_mini_apps/assets/mvp_atlas.png';
const JSONF = '/home/iva/projects/tg_mini_apps/assets/mvp_atlas.json';

const b64 = fs.readFileSync(PNG).toString('base64');
const json = JSON.parse(fs.readFileSync(JSONF, 'utf8'));

let s = fs.readFileSync(HTML, 'utf8');
const start = s.indexOf('/*__ATLAS_DATA__*/');
const end = s.indexOf('/*__ATLAS_DATA_END__*/');
if (start < 0 || end < 0) { console.error('markers not found'); process.exit(1); }

const block = '/*__ATLAS_DATA__*/\n' +
  "var ATLAS_SRC = 'data:image/png;base64," + b64 + "';\n" +
  'var ATLAS_JSON = ' + JSON.stringify(json) + ';\n' +
  '/*__ATLAS_DATA_END__*/';

s = s.slice(0, start) + block + s.slice(end + '/*__ATLAS_DATA_END__*/'.length);
fs.writeFileSync(HTML, s);
console.log('packed', (b64.length / 1024).toFixed(1), 'KB base64,', 'html', s.length, 'bytes');
