#!/usr/bin/env node
// 見せる前ゲートの検査（KOH 2026-12-12「どれもルールを守らないし、改善しない」）
// 回のフォルダの「見せる前ゲート.md」を読み、その段階の必須項目が全部「○」（または理由つきの「対象外」）で、
// 証拠（ファイル・数）が書かれていて、ファイルが本当にあるかを調べる。
// 解像度とBGMは表の自己申告を信じず、動画を測る。precheck の結果は出力フォルダを読んで「問題0件」か確かめる。
//
// 使い方（video/ で）:
//   node tools/gate_check.mjs <見せる前ゲート.md> --stage 完成 --mp4 <本編.mp4>
//   node tools/gate_check.mjs <見せる前ゲート.md> --stage 公開 --mp4 <ショート.mp4>
// 結果: 0 = 通過（「ゲート通過」の1行を出し、同じフォルダに ゲート通過_<段階>.txt を書く）／1 = 止める（直す所を出す）
// 通過の1行は、KOHに見せる返信の1行目にそのまま貼る。1行が無い物は見せない。
// 止めるのは事故と、事実・権利の確かめ漏れだけ（KOH 2027-01-02 方針リセット）。影・艶／BGMの始まり／効果音／声の間／締め／テンポ／色は、
// standard_check.mjs で測れた数字を参考に出すだけで、行が無くても、目安の外でも止めない。
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {bgmCheck} from './bgm_level.mjs';
import {renderCheck} from './render_check.mjs';
import * as STD from './standard_check.mjs';

const argv = process.argv.slice(2);
const opt = (k) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : undefined; };
const gateFile = argv.find((a, i) => !a.startsWith('--') && !(i > 0 && argv[i - 1].startsWith('--')));
const stage = opt('stage');
const mp4 = opt('mp4');

// 段階ごとの必須項目。表から行を消しても抜けられないよう、ここに固定する。
// 2026-12-14 KOH「どんどん削ろう」：段階は「完成」「公開」の2つ、機械が測る・読む項目だけ。旧5段階は git の履歴に。
const STAGES = {
  '完成': {need: ['C1','C2','C3','C4','C5','S2','S6'], video: [1920, 1080]},
  '公開': {need: ['P0','P1','P2','P3','P4','P5','P6'], video: [1080, 1920]},
};
// 「対象外」にできない項目（どの回でも必ずやる）
const NO_SKIP = new Set(['C1','C2','C3','C4','C5','P0','P1','P2','P3','P4','P5','P6']);
const AUTO_RES = new Set(['C2','P2']);   // 解像度は測る
const AUTO_BGM = new Set(['C3','P3']);   // BGMは測る
const PRECHECK = new Set(['C1','P1']);   // precheck の出力を読む
const FACTS = new Set(['C4']);           // 事実・権利・実在の人物のセリフを確かめた記録
const KOH_OK = new Set(['P0']);          // KOHのOK（日時つき）
const ENDSCREEN = new Set(['P5']);       // 終了画面の「チャンネル登録」を置く予定（YouTubeの決まり：最後の5〜20秒、登録ボタンだけでは保存できず動画か再生リストが1つ要る）
// 画の字は日本語か（KOH 2026-12-29：公開した動画に、訳の無い外国語が大きく出ていた）。画の中の字を全部読んだ一覧を読む
const SCREENTEXT = {C5: 3, P6: 1};       // 何秒おきに見るか（本編3秒、ショート1秒）
const NOT_JA = /[妳你您們们嗎吗麼么這这說说爱让请谁]|[\uAC00-\uD7AF]/; // 日本語の文に出ない字（中国語・ハングル）
const TEXT_ROW = 'か（画の中の字を全部読んだ一覧） | ○ | 画の字の一覧.md（「見た間隔：N秒おき」の1行と、時刻・画の字・言語・訳の4列の表。外国語は訳か「固有名詞」を書く） |';
// あとから足した行。古いゲート表には無いので、足し方を出す
const ADDED = {P5: '| P5 | 終了画面の「チャンネル登録」と動画を置く予定 | ○ | 登録ボタン 10:46〜10:52 横50%・縦46%、動画 右下 |',
  C5: `| C5 | 画の字は日本語${TEXT_ROW}`, P6: `| P6 | ショートとサムネの画の字は日本語${TEXT_ROW}`};

// 動画と材料から測る項目。止めるのは S2（字幕と台本の食い違い）と S6（ぼかした言い方）だけ。ほかは参考の数字（KOH 2027-01-02）
const STOP = new Set(['S2', 'S6']);
const STANDARD = {
  S1: ['影・艶パターン3', '回の画のコードのフォルダ（か .tgz）'],
  S2: ['字幕（台本照合）', '最後の版の 字幕.srt と、最後の版の 台本.md'],
  S3: ['BGM（0秒から）', '曲名（パターン記号）'],
  S4: ['効果音', '最後に混ぜた効果音の表 se.json（[[秒, 番号], …]）'],
  S5: ['声の間', '元：録ったままの声.wav　使用：本編に入れた声.wav'],
  S6: ['実名', '画と声に出した人・会社・場所の名前'],
  S7: ['締めの標準形', '登録の締めの部品'],
  S8: ['テンポ', '機械が測る'],
  S9: ['色（パステル寄り）', '機械が測る'],
};
const stdRow = (id) => `| ${id} | ${STANDARD[id][0]} | 適用した | ${STANDARD[id][1]} |`;
if (!gateFile || !stage || !STAGES[stage]) {
  console.error('使い方: node tools/gate_check.mjs <見せる前ゲート.md> --stage 完成|公開 --mp4 動画');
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

const ng = [];
const info = []; // 参考の項目は、ここに書くだけで止めない
const bad = (id, msg) => (STANDARD[id] && !STOP.has(id) ? info : ng).push(STANDARD[id] && !STOP.has(id) ? `${STANDARD[id][0]}：${msg}` : `× ${id} ${msg}`);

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
const scan = mp4 && S.need.some((id) => STANDARD[id]) ? STD.scanInBack(path.resolve(mp4)) : null;
if (mp4) {
  const wh = sh('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', mp4]).trim().split('\n')[0].replace(/x$/, '');
  const dur = Number(sh('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).trim());
  // BGMは声の切れ目で測る（tools/bgm_level.mjs）。区間の平均だと声に埋もれて誤検出する
  const bgm = bgmCheck(mp4, dur);
  const st = fs.statSync(mp4);
  const fd = fs.openSync(mp4, 'r'); const buf = Buffer.alloc(Math.min(st.size, 8 << 20)); fs.readSync(fd, buf, 0, buf.length, 0); fs.closeSync(fd);
  const sha = crypto.createHash('sha256').update(buf).update(String(st.size)).digest('hex').slice(0, 10);
  // 書き出したら確かめる（黒・止まり・無音・音量・長さずれ・一覧画像）。表の行は要らない、毎回自動
  const rc = renderCheck(mp4, {sheet: path.join(dir, `一覧_${stage}.jpg`)});
  measured = {wh, dur, bgm, mtime: st.mtimeMs, sha, rc};
}

// --- 動画と材料から測る（完成だけ） ---
let okCount = 0; const extra = []; const stdLines = [];
const filesOf = (id, ev) => ev.split(/[\s　、,，（）()「」`：:]+/).filter((p) => /[/.]/.test(p) && (/^[~./]/.test(p) || /\.(srt|json|wav|flac|m4a|mp3|tgz|tar|gz|md|txt|tsx?|jsx?)$/i.test(p))).map((p) => {
  if (isMac(p)) { bad(id, `Macのパスは証拠にならない（共有フォルダに写して、そのパスを書く）: ${p}`); return null; }
  const f = resolveP(p); if (!fs.existsSync(f)) { bad(id, `証拠のファイルが無い: ${p}`); return null; } return f;
}).filter(Boolean);
const checkStandard = async () => {
  if (!scan) return;
  if (!rows.has('S2')) bad('S2', `の行がゲート表に無い。「${stage}」の表にこの形で足す： ${stdRow('S2')}`);
  const V = await scan, A = STD.audioOf(mp4);
  const srtOf = (id) => { const f = [rows.get(id)?.ev, rows.get('S2')?.ev].flatMap((ev) => (ev ? ev.split(/[\s　、,，（）()]+/) : [])).find((p) => /\.srt$/i.test(p) && fs.existsSync(resolveP(p))); return f ? STD.readSrt(resolveP(f)) : null; };
  const noSrt = {ok: false, msg: '字幕の .srt が無くて調べられない（S2 の証拠に書く）'};
  const measure = {
    S1: (ev) => { const f = filesOf('S1', ev); return f.length ? STD.lookCheck(f) : {ok: false, msg: '回の画のコードの場所が無い'}; },
    S2: (ev) => {
      const all = filesOf('S2', ev), f = all.find((x) => /\.srt$/i.test(x)), d = all.find((x) => /\.(md|txt)$/i.test(x)); if (!f || !d) return {ok: false, msg: `最後の版の${f ? '' : '字幕 .srt '}${d ? '' : '台本 .md '}の場所が無い`};
      const q = STD.readSrt(f), a = STD.subtitles(V, q), b = STD.script(q, d); return {ok: a.ok && b.ok, msg: a.ok === b.ok ? `${a.msg}、${b.msg}` : a.ok ? b.msg : a.msg};
    },
    S3: () => STD.bgmStart(A),
    S4: (ev) => { const f = filesOf('S4', ev).find((x) => /\.json$/i.test(x)); return f ? STD.sfx(A, STD.readSe(f)) : {ok: false, msg: '最後に混ぜた効果音の表（.json）の場所が無い'}; },
    S5: (ev) => {
      const [a, b] = ev.split(/使用|使った声/), o = filesOf('S5', a), u = b ? filesOf('S5', b) : []; if (!o.length || !u.length) return {ok: false, msg: '「元：録ったままの声　使用：本編に入れた声」の2つの場所を書く'};
      const q = STD.pauses(o, u); return q.ok && (q.dur < V.dur * 0.7 || q.dur > V.dur + 2) ? {ok: false, msg: `使った声が${(q.dur / 60).toFixed(1)}分で、本編の${(V.dur / 60).toFixed(1)}分と合わない`} : q;
    },
    S6: (ev) => { const q = srtOf('S6'); if (!q) return noSrt; const n = STD.names(q); return n.ok || /意図[:：]/.test(ev) ? {ok: true, msg: `${ev ? `${ev.slice(0, 60)}・` : ''}${n.ok ? n.msg : `ぼかした言い方${n.hit}か所は意図どおり`}`} : {ok: false, msg: `${n.msg}。実名にするか、わざとなら証拠に「意図：…」`}; },
    S7: () => { const q = srtOf('S7'); return q ? STD.ending(q, V.dur) : noSrt; },
    S8: () => STD.tempo(V),
    S9: () => STD.color(V),
  };
  // 材料の場所が要らない物はいつも測る。要る物は、表に場所を書いた時だけ測る
  const FREE = new Set(['S3', 'S6', 'S7', 'S8', 'S9']);
  for (const id of Object.keys(STANDARD)) {
    const r = rows.get(id), name = STANDARD[id][0], ev = r?.ev ?? '', blank = PLACEHOLDER.test(ev) || ev === STANDARD[id][1];
    if (id === 'S2' ? !r : !FREE.has(id) && blank) continue;
    if ((id === 'S6' || id === 'S7') && !srtOf(id)) continue;
    const why = (r?.judge ?? '').match(/していない[\s　:：]*(.{4,})/)?.[1]; // 字幕を付けない回など、わざと外した理由が書いてあれば止めない
    if (STOP.has(id) && why) { okCount++; stdLines.push(`${name}：していない（理由：${why}）`); continue; }
    const before = ng.length + info.length; let m;
    try { m = measure[id](ev); } catch (e) { m = {ok: false, msg: `測れない（${String(e.message).slice(0, 160)}）`}; }
    if (!m.ok && ng.length + info.length === before) bad(id, `${m.msg}${m.bad ? `\n      ${m.bad.join('\n      ')}` : ''}`);
    if (m.ok && ng.length + info.length === before) { if (STOP.has(id)) okCount++; stdLines.push(`${name}：${m.msg}`); }
  }
};
await checkStandard();

// --- 行ごとに調べる ---
for (const id of S.need) {
  if (STANDARD[id]) continue;
  const r = rows.get(id);
  if (!r) { bad(id, ADDED[id] ? `の行がゲート表に無い。「${stage}」の表にこの形で足す： ${ADDED[id]}` : 'の行がゲート表に無い（雛形から消さない）'); continue; }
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
    if (/明るさ: .*×/.test(s)) bad(id, 'precheck の明るさが×（暗い画面が多い・長い）');
    if (/冒頭の否定: 未実施/.test(s) || !/冒頭の否定:/.test(s)) bad(id, 'precheck に --script（台本）を付けて冒頭の否定まで回していない');
    else if (/冒頭の否定: .*×/.test(s)) bad(id, 'precheck の冒頭の否定が×（冒頭30秒に「〜ではありません」が2回以上）');
    const vm = s.match(/車の向き:.*問題\(見せない\)\s*(\d+)件/);
    if (vm && vm[1] !== '0') bad(id, `precheck の車の向き検査で問題 ${vm[1]}件（横滑り・後ろ向きに走る車）`);
    if (measured.mtime && fs.statSync(sum).mtimeMs < measured.mtime - 60e3) bad(id, 'precheck の結果が、渡す動画より古い（書き出し直した後に回し直す）');
    if (ng.length === before) extra.push(`幾何0件・揺れ${jn}`);
  }
  if (FACTS.has(id)) {
    const recs = files.filter((x) => fs.statSync(x).isFile());
    if (!recs.length) bad(id, '事実・権利・実在の人物のセリフを確かめた記録（回のフォルダの .md）のパスが無い');
    else {
      const t = recs.map((f) => fs.readFileSync(f, 'utf8')).join('\n'), lack = [['事実', /事実|出典|https?:/], ['権利', /権利|著作|引用|ライセンス|商用|再利用/]].filter(([, re]) => !re.test(t)).map(([w]) => w);
      if (t.length < 200) bad(id, `確かめた記録が短すぎる（${t.length}字）。何を、どの一次資料で確かめたかを書く`);
      if (lack.length) bad(id, `確かめた記録に「${lack.join('」「')}」のことが書かれていない。事実の確認と出典、素材の権利を書いたファイルを証拠に足す`);
      if (ng.length === before) extra.push(`事実と権利=${recs.map((f) => path.basename(f)).join('・')}`);
    }
  }
  if (KOH_OK.has(id) && !/(\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}|\d{1,2}月\d{1,2}日)/.test(ev)) bad(id, 'KOHのOKの日時が無い（日時とKOHの言葉を書く）');

  if (SCREENTEXT[id]) {
    const f = files.find((x) => fs.statSync(x).isFile());
    if (!f) bad(id, '画の字の一覧（回のフォルダの .md）のパスが無い');
    else {
      const t = fs.readFileSync(f, 'utf8'), step = Number(t.match(/見た間隔[:：]\s*([\d.]+)\s*秒/)?.[1] ?? NaN);
      if (!(step > 0 && step <= SCREENTEXT[id])) bad(id, `画の字の一覧に「見た間隔：${SCREENTEXT[id]}秒おき」（それより細かくてもよい）の行が無い`);
      const list = t.split('\n').filter((l) => /^\s*\|/.test(l)).map((l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()))
        .filter((c) => c.length >= 3 && c[0] !== '時刻' && !/^[-: ]*$/.test(c.join('')));
      if (!list.length) bad(id, '画の字の一覧に行が無い（| 時刻 | 画の字 | 言語 | 訳 |）');
      for (const [at, text, lang, tr = ''] of list) {
        if (!lang) bad(id, `画の字の一覧 ${at}「${text}」の言語が空`);
        else if (/^日本語$/.test(lang)) { if (NOT_JA.test(text)) bad(id, `画の字の一覧 ${at}「${text}」に、日本語に無い字がある。日本語に直す`); }
        else if (!tr || PLACEHOLDER.test(tr)) bad(id, `${at} の「${text}」（${lang}）に訳が無い。画の字を日本語にするか、画に訳を付ける`);
      }
      if (measured.mtime && fs.statSync(f).mtimeMs < measured.mtime - 60e3) bad(id, '画の字の一覧が、渡す動画より古い（書き出し直した後に読み直す）');
      if (ng.length === before) extra.push(`画の字${list.length}行`);
    }
  }

  if (ENDSCREEN.has(id)) {
    const m = ev.match(/(\d+):(\d{2}(?:\.\d+)?)\s*[〜～~\-–]\s*(\d+):(\d{2}(?:\.\d+)?)/);
    if (!/登録/.test(ev) || !/(動画|再生リスト)/.test(ev) || !m) bad(id, `終了画面の「登録」ボタンの始まりと終わり、いっしょに置く動画（か再生リスト）の場所を書く（例：${ADDED[id].split('|')[4].trim()}）`);
    else {
      const len = (Number(m[3]) * 60 + Number(m[4])) - (Number(m[1]) * 60 + Number(m[2]));
      if (len < 5 || len > 20) bad(id, `終了画面が ${len.toFixed(1)}秒（YouTubeの決まりは5〜20秒）`);
      else extra.push(`終了画面${len.toFixed(0)}秒`);
    }
  }

  if (ng.length === before) okCount++;
}

if (measured.rc) {
  for (const m of measured.rc.ng) bad('R', `書き出し: ${m}`);
  for (const m of measured.rc.warn) console.log(`  ! ${m}`);
}

const jst = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 16).replace('T', ' ');
const head = `${stage}（${path.basename(dir)}）`;
// 参考の数字。合否ではない。数字を良くするために作品を変えない
const ref = () => { const l = [...stdLines, ...info]; return l.length ? `\n参考の数字（合否なし）\n${l.map((x) => '- ' + x).join('\n')}` : ''; };
if (ng.length) {
  console.log(`ゲート止め: ${head} 必須${S.need.length}中 ${okCount}通過・${S.need.length - okCount}未通過。直すまでKOHに見せない。`);
  for (const l of ng) console.log('  ' + l);
  if (ref()) console.log(ref().trim());
  process.exit(1);
}
const line = `ゲート通過: ${head} 必須${okCount}/${S.need.length}○` + (extra.length ? '・' + extra.join('・') : '') + (measured.rc ? `・${measured.rc.info[0]}` : '') +
  (measured.sha ? `（動画 ${measured.sha}）` : '') + ` gate_check ${jst} JST`;
const std = ref();
fs.writeFileSync(path.join(dir, `ゲート通過_${stage}.txt`), line + std + '\n');
console.log(line + std);
