// 声を作る前の読みチェック。崩れやすい書き方・崩れた読みを見つけたら exit 1 で止まる。
// 使い方: node check_reading.mjs <jobフォルダ>   （job_full.json の only の行、なければ全行）
import fs from 'node:fs';
const B = 'http://127.0.0.1:10101', dir = process.argv[2];
const job = JSON.parse(fs.readFileSync(dir + '/job_full.json', 'utf8'));
const sp = await fetch(B + '/speakers').then(r => r.json());
const st = sp.find(s => s.name === job.speaker).styles.find(x => x.name === job.style);

// 書き方のルール（ep09で実際に崩れたもの）
const textRules = [
  [/(いち|に|さん|し|ご|ろく|しち|なな|はち|く|じゅう|じゅういち|じゅうに)がつ/, 'ひらがなの月 → 数字で書く（例: 7月）'],
  [/はちじゅ/, '「はちじゅ…」→ 数字で書く（例: 80パーセント）'],
  [/ひゃく/, '「…ひゃく…」→ 数字で書く（例: 1266）'],
  [/よっつめ/, '「よっつめ」→「よっつ目」'],
  [/こう書/, '「こう書いています」→「こう、書いています」'],
];
// 読み（モーラ）のルール：エンジンの出力に出たら崩れ
const moraRules = [
  [/(^| )ワ チジュ/, 'はちじゅ → ワチジュ'],
  [/ヒヤク/, 'ひゃく → ヒヤク'],
  [/(^| )(シ|シチ|ジュウイチガ|シガ) (ガツ|チガツ|ツノ)/, '月が2つに割れている'],
  [/ヨッ ツメ/, 'よっつめ → ヨッ/ツメ'],
  [/コオカイテ/, 'こう書いて → 公開て'],
  [/(^| )ヨツメ/, '4つ目 → ヨツメ（「よっつ目」と書く）'],
  [/(^| )ミツメ/, '3つ目 → ミツメ（「みっつ目」と書く）'],
  [/レエサイ/, '0歳 → レーサイ（「ゼロ歳」と書く）'],
  [/スィイ/, 'シー → スィー（「シイ」と書く）'],
];
// 漢字の読み分け：本文にあって、この読みが出たら崩れ
const kanjiRules = [[/札/, /サツ/, '札 → サツ（ふだ と書く）'], [/次の/, /(^| |、)ジノ/, '次の → ジノ（つぎの と書く）'], [/黄色/, /オオショク/, '黄色 → オウショク（きいろ と書く）'], [/一番手/, /イチバンテ /, '一番手放す → イチバンテ（一番、手放す と書く）'], [/章/, /アキラ/, '章 → アキラ（しょう と書く）'], [/種として/, /タネトシテ/, '種として → タネ（しゅとして と書く）'], [/歳/, /ツチヤトシ/, '28歳 → ツチヤトシ（にじゅうはっさい と書く）'], [/体の/, /(^| )タイノ/, '体の → タイノ（からだの と書く）'], [/次は/, /(^| |、)ジワ/, '次は → ジワ（つぎは と書く）'], [/シー/, /スィイ/, 'シー → スィイ（シイ と書く）'], [/行/, /イッコオ/, '1行 → イッコウ（いちぎょう と書く。KOH 12/10）']];

const idx = (job.only || job.lines.map((_, i) => i + 1));
let bad = 0;
for (const n of idx) {
  const text = job.lines[n - 1];
  const q = await fetch(B + `/audio_query?speaker=${st.id}&text=${encodeURIComponent(text)}`, { method: 'POST' }).then(r => r.json());
  const mora = q.accent_phrases.map(a => a.moras.map(m => m.text).join('')).join(' ');
  const hits = [];
  const warns = [];
  for (const [re, msg] of textRules) if (re.test(text)) warns.push(msg);
  for (const [re, msg] of moraRules) if (re.test(mora)) hits.push(msg);
  for (const [tre, mre, msg] of kanjiRules) if (tre.test(text) && mre.test(mora)) hits.push(msg);
  const tag = String(n).padStart(3, '0');
  if (hits.length) { bad++; console.log(`NG ${tag} ${text}\n    ${mora}\n    読みが崩れています: ${hits.join(' / ')}${warns.length ? '\n    直し方: ' + warns.join(' / ') : ''}`); }
  else if (warns.length) console.log(`注意 ${tag} ${mora}  （今回は正常。崩れやすい書き方: ${warns.join(' / ')}）`);
}
console.log(bad ? `読みの問題 ${bad} 行。合成しません。` : `読みOK（${idx.length} 行）`);
process.exit(bad ? 1 : 0);
