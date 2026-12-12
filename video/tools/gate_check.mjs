#!/usr/bin/env node
// 見せる前ゲートの検査（KOH 2026-12-12「どれもルールを守らないし、改善しない」）
// 回のフォルダの「見せる前ゲート.md」を読み、その段階の必須項目が全部「○」（または理由つきの「対象外」）で、
// 証拠（ファイル・数）が書かれていて、ファイルが本当にあるかを調べる。
// 解像度とBGMは表の自己申告を信じず、動画を測る。precheck の結果は出力フォルダを読んで「問題0件」か確かめる。
//
// 使い方（video/ で）:
//   node tools/gate_check.mjs <見せる前ゲート.md> --stage 台本
//   node tools/gate_check.mjs <見せる前ゲート.md> --stage 試作   --mp4 <試作.mp4>
//   node tools/gate_check.mjs <見せる前ゲート.md> --stage 本編   --mp4 <本編.mp4>
//   node tools/gate_check.mjs <見せる前ゲート.md> --stage ショート --mp4 <ショート.mp4>
//   node tools/gate_check.mjs <見せる前ゲート.md> --stage 公開
// 結果: 0 = 通過（「ゲート通過」の1行を出し、同じフォルダに ゲート通過_<段階>.txt を書く）／1 = 止める（直す所を出す）
// 通過の1行は、KOHに見せる返信の1行目にそのまま貼る。1行が無い物は見せない。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : undefined; };
const gateFile = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
const stage = opt('stage');
const mp4 = opt('mp4');

// 段階ごとの必須項目。表から行を消しても抜けられないよう、ここに固定する。
const STAGES = {
  '台本': {need: ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11'], video: null},
  '試作': {need: ['V1','V2','V3','V4','V5','V6','V7','V8','V9','V10','V11'], video: [1920, 1080]},
  '本編': {need: ['V1','V2','V3','V4','V5','V6','V7','V8','V9','V10','V11','H1'], video: [1920, 1080]},
  'ショート': {need: ['S0','S1','S2','S3','S4','S5','S6'], video: [1080, 1920]},
  '公開': {need: ['U1','U2','U3','U4','U5'], video: null},
};
// 「対象外」にできない項目（どの回でも必ずやる）
const NO_SKIP = new Set(['T1','T2','T11','V1','V3','V4','V6','V11','S0','S1','S2','S3','S4','U1','U2','U4']);
const AUTO_RES = new Set(['V3','S2']);   // 解像度は測る
const AUTO_BGM = new Set(['V4','S3']);   // BGMは測る
const PRECHECK = new Set(['V1','S1']);   // precheck の出力を読む
const GEMINI = new Set(['T11','V11']);   // Gemini の結果ファイル
const KOH_OK = new Set(['S0','U1']);     // KOHのOK（日時つき）

if (!gateFile || !stage || !STAGES[stage]) {
  console.error('使い方: node tools/gate_check.mjs <見せる前ゲート.md> --stage 台本|試作|本編|ショート|公開 [--mp4 動画]');
  process.exit(2);
}
if (!fs.existsSync(gateFile)) { console.error(`ゲートのファイルがありません: ${gateFile}`); process.exit(2); }
const S = STAGES[stage];
if (S.video && !mp4) { console.error(`段階「${stage}」は --mp4 が要ります（解像度・BGM・precheck の新しさを測るため）`); process.exit(2); }
if (mp4 && !fs.existsSync(mp4)) { console.error(`動画がありません: ${mp4}`); process.exit(2); }

const dir = path.dirname(path.resolve(gateFile));
const text = fs.readFileSync(gateFile, 'utf8');

// その段階の節（## 段階名）だけを読む
const sec = (() => {
  const lines = text.split('\n'); let on = false; const out = [];
  for (const l of lines) {
    const h = l.match(/^##\s+(.+?)\s*$/);
    if (h) { on = h[1].startsWith(stage); continue; }
    if (on) out.push(l);
  }
  return out;
})();
const rows = new Map();
for (const l of sec) {
  const m = l.match(/^\|\s*([A-Z]\d+)\s*\|(.*)\|\s*$/);
  if (!m) continue;
  const cells = m[2].split('|').map((s) => s.trim());
  rows.set(m[1], {item: cells[0] || '', judge: cells[1] || '', ev: cells.slice(2).join('|').trim()});
}

const ng = []; const notes = [];
const bad = (id, msg) => ng.push(`× ${id} ${msg}`);

// 証拠の中のファイルのパスを拾う（/ で始まる物、または拡張子つきの物）
const EXT = /\.(md|txt|json|jpg|jpeg|png|webp|mp4|mov|log|srt|csv)$/i;
const pathsIn = (ev) => ev.split(/[\s　、,，（）()「」`]+/).map((s) => s.replace(/[。.]$/, (x) => (EXT.test(s) ? '' : x)))
  .filter((s) => s && (s.startsWith('/') || s.startsWith('~') || s.startsWith('./') || EXT.test(s) || s.endsWith('/')));
const resolveP = (p) => (path.isAbsolute(p) ? p : path.resolve(dir, p));
const isMac = (p) => p.startsWith('~') || p.startsWith('/Users/');
const PLACEHOLDER = /^(|-|ー|—|…|ここに.*|あとで.*|未|TODO.*|\?|？)$/i;

const checkFiles = (id, ev) => {
  const ps = pathsIn(ev); const found = [];
  for (const p of ps) {
    if (isMac(p)) { bad(id, `Macのパスは証拠にならない（回のフォルダに写して、そのパスを書く）: ${p}`); continue; }
    const r = resolveP(p);
    if (!fs.existsSync(r)) bad(id, `証拠のファイルが無い: ${p}`);
    else found.push(r);
  }
  return found;
};

// --- 動画を測る ---
const sh = (cmd, args) => execFileSync(cmd, args, {encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});
let measured = {};
if (mp4) {
  const wh = sh('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', mp4]).trim().split('\n')[0].replace(/x$/, '');
  const dur = Number(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).trim());
  const vol = (ss, t) => {
    // volumedetect の結果は stderr に出る
    const r = spawnSync('ffmpeg', ['-nostats', '-hide_banner', '-ss', String(ss), '-t', String(t), '-i', mp4, '-af', 'volumedetect', '-vn', '-f', 'null', '-'], {encoding: 'utf8'});
    const m = String(r.stderr || '').match(/mean_volume:\s*(-?[\d.]+|-inf)\s*dB/);
    return m ? (m[1] === '-inf' ? -99 : Number(m[1])) : NaN;
  };
  const hasAudio = sh('ffprobe', ['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', mp4]).trim() !== '';
  let bgm = {ok: false, msg: '音声の流れが無い'};
  if (hasAudio) {
    // 頭（3〜29秒）が、32秒以降より1dB以上大きい＝0.16→0.09の段差がある、を見る（tools/check_bgm.sh と同じ考え）
    const a = vol(3, 26);
    const bStart = dur >= 100 ? 40 : 32;
    const bLen = Math.min(60, dur - bStart - 1);
    if (bLen < 4) bgm = {ok: false, msg: `動画が短すぎて段差を測れない（${dur.toFixed(1)}秒）`};
    else {
      const b = vol(bStart, bLen);
      if (!(a > -60) || !(b > -60)) bgm = {ok: false, msg: `ほぼ無音（頭${a}dB／後${b}dB）`};
      else if (a - b >= 1.0) bgm = {ok: true, msg: `BGM段差+${(a - b).toFixed(1)}dB`};
      else bgm = {ok: false, msg: `頭と後の差が${(a - b).toFixed(1)}dB（BGMが無いか、音量が0.16→0.09になっていない）`};
    }
  }
  const st = fs.statSync(mp4);
  const fd = fs.openSync(mp4, 'r'); const buf = Buffer.alloc(Math.min(st.size, 8 << 20)); fs.readSync(fd, buf, 0, buf.length, 0); fs.closeSync(fd);
  const sha = crypto.createHash('sha256').update(buf).update(String(st.size)).digest('hex').slice(0, 10);
  measured = {wh, dur, bgm, mtime: st.mtimeMs, sha};
}

// --- 行ごとに調べる ---
let okCount = 0; const extra = [];
for (const id of S.need) {
  const r = rows.get(id);
  if (!r) { bad(id, 'の行がゲート表に無い（雛形から消さない）'); continue; }
  const judge = r.judge.replace(/\s/g, '');
  const ev = r.ev;

  if (AUTO_RES.has(id)) {
    const want = `${S.video[0]}x${S.video[1]}`;
    if (measured.wh !== want) bad(id, `解像度が ${measured.wh}（${want} が必要。720pは見せない）`);
    else { okCount++; extra.push(measured.wh.replace('x', '×')); }
    continue;
  }
  if (AUTO_BGM.has(id)) {
    if (!measured.bgm.ok) bad(id, `BGM: ${measured.bgm.msg}`);
    else { okCount++; extra.push(measured.bgm.msg); }
    continue;
  }

  const skip = judge.startsWith('対象外');
  if (skip) {
    if (NO_SKIP.has(id)) { bad(id, `は「対象外」にできない（${r.item}）`); continue; }
    const reason = judge.replace(/^対象外[:：]?/, '') + ev;
    if (reason.replace(/[\s|]/g, '').length < 4) { bad(id, '「対象外」の理由が書かれていない'); continue; }
    okCount++; continue;
  }
  if (judge !== '○') { bad(id, `の判定が「${r.judge || '空欄'}」（○ か「対象外：理由」だけ）— ${r.item}`); continue; }
  if (PLACEHOLDER.test(ev)) { bad(id, `の証拠が空（ファイルのパスか、数・結果を書く）— ${r.item}`); continue; }

  const before = ng.length;
  const files = checkFiles(id, ev);

  if (PRECHECK.has(id)) {
    const d = files.map((f) => (fs.statSync(f).isDirectory() ? f : path.dirname(f)))[0];
    if (!d) { bad(id, 'precheck の出力フォルダのパスが無い'); continue; }
    const geom = path.join(d, 'geom.txt'), sum = path.join(d, 'summary.txt');
    if (!fs.existsSync(geom) || !fs.existsSync(sum)) { bad(id, `precheck の出力（geom.txt と summary.txt）が ${d} に無い`); continue; }
    const g1 = fs.readFileSync(geom, 'utf8').split('\n')[0];
    const s = fs.readFileSync(sum, 'utf8');
    const gm = g1.match(/問題\(見せない\)\s*(\d+)件/);
    if (!gm || gm[1] !== '0') bad(id, `precheck の幾何検査で問題 ${gm ? gm[1] : '?'}件（${g1.trim()}）`);
    if (/揺れ検査: 未実施/.test(s)) bad(id, 'precheck に --mp4 を付けて揺れ検査まで回していない');
    const jm = s.match(/揺れ検査: 疑い\s*(\S+)か所/);
    const jn = jm ? jm[1] : '?';
    if (jn !== '0' && !/意図/.test(ev)) bad(id, `揺れの疑い ${jn}か所。拡大で見て、全部意図した動きなら証拠に「意図：…」と書く。本物なら直す`);
    if (/解像度: .*×/.test(s)) bad(id, 'precheck の解像度が×');
    const vm = s.match(/車の向き:.*問題\(見せない\)\s*(\d+)件/);
    if (vm && vm[1] !== '0') bad(id, `precheck の車の向き検査で問題 ${vm[1]}件（横滑り・後ろ向きに走る車）`);
    if (measured.mtime && fs.statSync(sum).mtimeMs < measured.mtime - 60e3) bad(id, 'precheck の結果が、渡す動画より古い（書き出し直した後に回し直す）');
    if (ng.length === before) extra.push(`幾何0件・揺れ${jn}`);
  }
  if (GEMINI.has(id)) {
    const f = files.find((x) => fs.statSync(x).isFile());
    if (!f) bad(id, 'Geminiの結果ファイル（回のフォルダに保存した物）のパスが無い');
    else {
      const t = fs.readFileSync(f, 'utf8');
      if (t.length < 200) bad(id, `Geminiの結果ファイルが短すぎる（${t.length}字）。指摘の本文を貼る`);
      if (!/直した/.test(t)) bad(id, 'Geminiの結果ファイルに「直した所」が無い（指摘／直した所／直さなかった所と理由 を書く）');
      if (ng.length === before) extra.push(`Gemini=${path.basename(f)}`);
    }
  }
  if (KOH_OK.has(id) && !/(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}|\d{1,2}月\d{1,2}日)/.test(ev)) bad(id, 'KOHのOKの日時が無い（日時とKOHの言葉を書く）');

  if (ng.length === before) okCount++;
}

const jst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
const head = `${stage}（${path.basename(dir)}）`;
if (ng.length) {
  console.log(`ゲート止め: ${head} 必須${S.need.length}中 ${okCount}通過・${S.need.length - okCount}未通過。直すまでKOHに見せない。`);
  for (const l of ng) console.log('  ' + l);
  process.exit(1);
}
const line = `ゲート通過: ${head} 必須${okCount}/${S.need.length}○` + (extra.length ? '・' + extra.join('・') : '') +
  (measured.sha ? `（動画 ${measured.sha}）` : '') + ` gate_check ${jst} JST`;
fs.writeFileSync(path.join(dir, `ゲート通過_${stage}.txt`), line + '\n');
console.log(line);
