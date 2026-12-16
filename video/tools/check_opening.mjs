#!/usr/bin/env node
// 冒頭の否定の言い回しを数える（2026-12-09 KOH「冒頭の『〜ではありません』の連発がやかましい」→ 冒頭で1回まで。見本集 #7）
// 使い方: node tools/check_opening.mjs <台本> [--sec 30] [--cps 8]
//   台本は lines.ts / .json / .txt のどれでもよい。日本語の文を出てくる順に拾い、頭から「sec 秒 × 1秒あたり cps 字」分を見る
//   timeline.json のように {"start":秒,"text":…} が並ぶ物なら、時刻で冒頭を切る
// 結果: 1行目に「冒頭の否定: n回 OK|×」。2回以上で exit 1
import fs from 'node:fs';
const a = process.argv.slice(2);
const opt = (k, d) => { const i = a.indexOf('--' + k); return i >= 0 ? Number(a[i + 1]) : d; };
const file = a.find((x) => !x.startsWith('--') && fs.existsSync(x));
if (!file) { console.error('使い方: node tools/check_opening.mjs <台本 lines.ts|.json|.txt> [--sec 30] [--cps 8]'); process.exit(2); }
const SEC = opt('sec', 30), CPS = opt('cps', 8);
const raw = fs.readFileSync(file, 'utf8');
const JP = /[぀-ヿ一-鿿]/;
let lines = [];
try { // 時刻つきの JSON
  const j = JSON.parse(raw); const arr = Array.isArray(j) ? j : (j.lines || j.items || []);
  const t = arr.filter((x) => x && typeof x.text === 'string' && (typeof x.start === 'number' || typeof x.t0 === 'number'));
  if (t.length) lines = t.filter((x) => (x.start ?? x.t0) < SEC).map((x) => x.text);
} catch { /* ts や txt */ }
if (!lines.length) {
  const strs = file.endsWith('.txt') ? raw.split('\n') : [...raw.matchAll(/(["'`])((?:\\.|(?!\1).)*?)\1/g)].map((m) => m[2]);
  let n = 0;
  for (const s of strs.map((x) => x.trim()).filter((x) => x.length >= 4 && JP.test(x))) { if (n >= SEC * CPS) break; lines.push(s); n += s.length; }
}
const NEG = /(では|でも|じゃ)(ありません|ない|なかった|なく)/g;
const hits = lines.flatMap((s) => [...s.matchAll(NEG)].map((m) => `「…${s.slice(Math.max(0, m.index - 10), m.index + m[0].length)}」`));
const ok = hits.length <= 1;
console.log(`冒頭の否定: ${hits.length}回 ${ok ? 'OK' : '×（冒頭' + SEC + '秒で1回まで。言い切りに直す）'}`);
for (const h of hits) console.log('  ' + h);
process.exit(ok ? 0 : 1);
