// 場面ごとの物の当たり検査（クラウドで先に回す。KOH 2026-12-20「場面ができたらクラウドで先行検査、Macは書き出し専用」）
//
// 使い方（video/ で）:
//   CHROME=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome GL=swangle \
//   node tools/lint_scenes.mjs --entry src/indexX.ts --id CompId --timeline public/x/timeline.json --out lint_scenes_out [--jobs 4] [--step 3]
//   - 場面の区切りは timeline.json の行（短い行は --min 秒 まで前とまとめる。既定20秒）。--every 30 なら30秒ずつ。
//   - 場面ごとの結果を <out>/scenes/ に残す。止まっても、もう一度同じコマンドで続きから回る（済んだ場面は飛ばす）。
//   - コードを直したら、直した場面だけ --only 3,7-9 で回し直す（場面の番号は <out>/scenes.txt）。
//     絵が変わったのに回し直していない場面は「古い結果」として問題に数える（bundle の中身で見分ける）。
//   - --cuts : 全編ができた後の最終確認用。行の頭（場面の切り替わり）の前・瞬間・後（1秒ごと）だけを見る（場面をまたぐ貫通・カメラが動くときの違和感）。10分の回で約20分。
//   - --vehicles : 車の向きの検査（check_vehicles.mjs）も場面ごとに回す。
// 出力: <out>/geom.txt と geom.json（precheck の geom.txt と同じ形。precheck.sh --geom-from <out> でそのまま使える）
// 終了コード: 問題（見せない）か古い結果・失敗した場面があれば 1
import {bundle} from '@remotion/bundler';
import {spawn} from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const arg = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const flag = (k) => argv.includes('--' + k);
const id = arg('id'), entry = arg('entry'), serveArg = arg('serve');
if (!id || (!entry && !serveArg)) { console.error('--id と --entry（または --serve 書き出し済みの bundle）が要ります'); process.exit(2); }
const out = path.resolve(arg('out', 'lint_scenes_out'));
const jobs = Number(arg('jobs', '4'));
const cuts = flag('cuts');
const step = Number(arg('step', cuts ? '1' : '3'));
const minLen = Number(arg('min', '20'));
const every = arg('every') ? Number(arg('every')) : 0;
const tlPath = arg('timeline');
const HERE = path.dirname(new URL(import.meta.url).pathname);
const VIDEO = path.resolve(HERE, '..');
fs.mkdirSync(out + '/scenes', {recursive: true});

// 1) bundle（--entry のときは1回だけ作って全部の場面で使い回す）
let serve = serveArg ? path.resolve(serveArg) : null;
if (!serve) {
  process.stderr.write('bundle を作っています…\n');
  serve = await bundle({entryPoint: path.resolve(entry), outDir: out + '/bundle', publicDir: arg('public-dir') ? path.resolve(arg('public-dir')) : undefined});
}
// 絵の中身の印：bundle の js（public の声・画像は含めない＝声だけ変えたときは古い扱いにしない）
const jsFiles = fs.readdirSync(serve).filter((f) => f.endsWith('.js')).sort();
const h = crypto.createHash('sha1');
for (const f of jsFiles) h.update(fs.readFileSync(path.join(serve, f)));
const BH = h.digest('hex').slice(0, 10);

// 2) 場面の区切り
let total = Number(arg('total', '0'));
let bounds = []; // 場面の頭の秒
if (tlPath) {
  const tl = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  const L = tl.lines;
  const last = L[L.length - 1];
  if (!total) total = last.start + last.dur + 1.0;
  if (every) for (let t = 0; t < total; t += every) bounds.push(t);
  else {
    bounds.push(0);
    for (const l of L.slice(1)) if (l.start - bounds[bounds.length - 1] >= minLen) bounds.push(Math.max(0, l.start - 0.25));
  }
} else {
  if (!total) { console.error('--timeline か --total（秒）が要ります'); process.exit(2); }
  const ev = every || 30;
  for (let t = 0; t < total; t += ev) bounds.push(t);
}
// 最後の場面が短すぎたら前とまとめる
if (bounds.length > 1 && total - bounds[bounds.length - 1] < minLen / 2) bounds.pop();
const r2 = (x) => Math.round(x * 100) / 100;
let scenes = bounds.map((b, i) => ({no: i + 1, from: r2(b), to: r2(i + 1 < bounds.length ? bounds[i + 1] - 0.01 : total)}));
if (cuts) {
  // 場面の切り替わり（行の頭）の前後1秒。timeline の行の頭を全部使う
  const tl = tlPath ? JSON.parse(fs.readFileSync(tlPath, 'utf8')).lines : null;
  const ts = tl ? tl.slice(1).map((l) => l.start - 0.25) : bounds.slice(1);
  scenes = ts.map((t, i) => ({no: i + 1, from: r2(Math.max(0, t - 1)), to: r2(t + 1)}));
}
const kindTag = cuts ? 'cut' : 's';
const keyOf = (s) => `${kindTag}${String(s.no).padStart(3, '0')}_${s.from}-${s.to}_st${step}`;
fs.writeFileSync(out + '/scenes.txt', scenes.map((s) => `${s.no}\t${s.from}〜${s.to}秒`).join('\n') + '\n');

// 3) 回す場面（--only 3,7-9。無ければ、結果がない場面と古い場面）
const parseOnly = (s) => { const set = new Set(); for (const p of s.split(',')) { const [a, b] = p.split('-').map(Number); for (let k = a; k <= (b || a); k++) set.add(k); } return set; };
const only = arg('only') ? parseOnly(arg('only')) : null;
const resOf = (s) => { const f = `${out}/scenes/${keyOf(s)}.json`; return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : null; };
const todo = scenes.filter((s) => {
  if (only) return only.has(s.no);
  const r = resOf(s);
  return !r || r.error || (flag('refresh') && r.bundle !== BH);
});
process.stderr.write(`場面 ${scenes.length}（${cuts ? '切り替わりの前後' : step + '秒ごと'}）・今回回す ${todo.length}・並列 ${jobs}・bundle ${BH}\n`);

// 4) 並べて回す（1場面＝check_geom.mjs 1回。落ちたら1回だけやり直す）
const env = {...process.env, STILL_TIMEOUT: process.env.STILL_TIMEOUT || '600000'};
const runOne = (tool, s, tag) => new Promise((resolve) => {
  const o = `${out}/scenes/${keyOf(s)}_${tag}`;
  const p = spawn('node', [path.join(VIDEO, tool), '--serve', serve, '--id', id, '--step', String(step), '--from', String(s.from), '--to', String(s.to), '--out', o], {cwd: VIDEO, env});
  let err = '';
  p.stderr.on('data', (d) => { err += d; });
  p.on('close', (code) => {
    let rows = null;
    try { rows = JSON.parse(fs.readFileSync(o + '.json', 'utf8')); } catch (e) { /* 結果なし＝落ちた */ }
    resolve({code, rows, err: err.slice(-400)});
  });
});
const runScene = async (s) => {
  const t0 = Date.now();
  const res = {no: s.no, from: s.from, to: s.to, bundle: BH, rows: [], error: null};
  for (const [tool, tag] of [['check_geom.mjs', 'geom'], ...(flag('vehicles') ? [['check_vehicles.mjs', 'veh']] : [])]) {
    let r = await runOne(tool, s, tag);
    if (!r.rows) r = await runOne(tool, s, tag);
    if (!r.rows) { res.error = `${tool} が落ちた: ${r.err.replace(/\s+/g, ' ')}`; break; }
    res.rows.push(...r.rows.map((x) => ({...x, tool: tag})));
  }
  res.sec = Math.round((Date.now() - t0) / 1000);
  fs.writeFileSync(`${out}/scenes/${keyOf(s)}.json`, JSON.stringify(res));
  const nf = res.rows.filter((x) => x.fail).length;
  process.stderr.write(`  場面${s.no}（${s.from}〜${s.to}秒）${res.error ? '失敗' : `問題${nf}件`}・${res.sec}秒\n`);
};
const q = [...todo];
await Promise.all(Array.from({length: Math.min(jobs, q.length)}, async (_, w) => {
  if (w) await new Promise((r) => setTimeout(r, w * 8000)); // 立ち上げを少しずらす
  while (q.length) await runScene(q.shift());
}));

// 5) まとめ（全場面の結果から geom.txt を作る）
const tf = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
let fails = 0, warns = 0, stale = 0, missing = 0;
const lines = [];
const all = [];
for (const s of scenes) {
  const r = resOf(s);
  if (!r || r.error) { missing++; lines.push(`× ${tf(s.from)}〜${tf(s.to)}  [場面${s.no}] 未検査${r && r.error ? '（' + r.error.slice(0, 120) + '）' : ''}`); continue; }
  if (r.bundle !== BH) { stale++; lines.push(`× ${tf(s.from)}〜${tf(s.to)}  [場面${s.no}] 古い結果（絵を直した後に回し直していない。--only ${s.no} か --refresh）`); }
  for (const x of r.rows) {
    all.push({...x, sceneNo: s.no});
    if (x.fail) fails++; else warns++;
    lines.push(`${x.fail ? '×' : '△'} ${tf(x.first)}〜${tf(x.len !== undefined ? x.first + x.len : x.last + step)}  [${x.scene}] ${x.kind}  ${x.detail}`);
  }
}
const bad = fails + stale + missing;
const head = `幾何検査 ${id}  サンプル間隔${step}秒  問題(見せない) ${bad}件／注意 ${warns}件` +
  `（${cuts ? '場面の切り替わり' : '場面ごと'} ${scenes.length}・古い結果${stale}・未検査${missing}${flag('vehicles') ? '・車の向きも' : ''}・bundle ${BH}）`;
fs.writeFileSync(out + '/geom.txt', head + '\n' + lines.join('\n') + '\n');
fs.writeFileSync(out + '/geom.json', JSON.stringify(all, null, 1));
console.log(head);
for (const l of lines.filter((l) => l.startsWith('×'))) console.log(l);
process.exit(bad ? 1 : 0);
