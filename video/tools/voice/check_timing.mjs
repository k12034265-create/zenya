// 声を作り直した後の「字幕・画のタイミングずれ」を自動で止める（2026-12-20 KOH「行の長さ変化による字幕・画のずれを自動で防ぐ」）
//
// 使い方（video/ で）: node tools/voice/check_timing.mjs public/<回> --src src/proto/<回>/Full.tsx [--src 他のファイル] [--allow-renumber]
//
// 前提（この形で作った回は、行が伸び縮みしても画と字幕が自動でついてくる）:
//   - 尺は index の calculateMetadata で loadVoice（timeline.json）から決める（durationInFrames を手で書かない）
//   - 画角・動きの時刻は S(n)（n行目の頭）/ E(n)（n行目の終わり）/ cue(n,'語')（n行目でその語を読み始めた時刻）から決める
//   - 字幕は timeline.json と chars.json から作る
// 止めるもの（×）:
//   1. chars.json が timeline.json と合っていない（行の数・文・時刻が行の外）→ align.py を回し直していない
//   2. コードの cue(n,'語') の語が n 行目に無い（台本を直して語が消えた・行がずれた）→ 黙って行の頭に落ちるので止める
//   3. S(n)/E(n)/cue(n,…) の n が行の数を越えている
//   4. 前の版（timeline.prev.json）から行の数が変わった → 番号がずれて別の行を指すので、確かめてから --allow-renumber
//   5. index の Composition に durationInFrames が数字で書いてあって calculateMetadata が無い（尺がついてこない）
// 知らせるもの（△）: 秒を直に書いた比べ（t > 123.4 など。行が伸び縮みしてもついてこない）、伸び縮みした行と、動いた語の時刻
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const dir = argv[0];
if (!dir || dir.startsWith('--')) { console.error('使い方: node tools/voice/check_timing.mjs public/<回> --src <場面のコード> [--allow-renumber]'); process.exit(2); }
const srcs = []; for (let i = 0; i < argv.length; i++) if (argv[i] === '--src') srcs.push(argv[++i]);
const allowRenumber = argv.includes('--allow-renumber');
const rd = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const tl = rd('timeline.json').lines;
const ng = [], warn = [], info = [];

// 1. chars.json と timeline.json
if (!fs.existsSync(path.join(dir, 'chars.json'))) ng.push('chars.json が無い（python3 -I tools/cue/align.py ' + dir + '）');
else {
  const ch = rd('chars.json');
  if (ch.length !== tl.length) ng.push(`chars.json の行の数 ${ch.length} ≠ timeline.json ${tl.length}（align.py を回し直す）`);
  tl.forEach((l, i) => {
    const c = ch[i]; if (!c) return;
    if (c.text !== l.text) { ng.push(`${i + 1}行目: chars.json の文が timeline と違う（align.py を回し直す）`); return; }
    const bad = c.t.findIndex((t, k) => t < l.start - 0.35 || t > l.start + l.dur + 0.35 || (k && t < c.t[k - 1]));
    if (bad >= 0) ng.push(`${i + 1}行目: chars.json の時刻が行の外（${c.t[bad]}秒、行は ${l.start}〜${(l.start + l.dur).toFixed(2)}秒）→ align.py を回し直す`);
    if (c.match !== undefined && c.match < 0.6) warn.push(`${i + 1}行目: 声と文の一致が低い（${c.match}）。cue の時刻が不確か`);
  });
}

// 2〜3. コードの S(n)/E(n)/cue(n,'語'[,k])
const chars = fs.existsSync(path.join(dir, 'chars.json')) ? rd('chars.json') : [];
const prevCh = fs.existsSync(path.join(dir, 'chars.prev.json')) ? rd('chars.prev.json') : null;
const prevTl = fs.existsSync(path.join(dir, 'timeline.prev.json')) ? rd('timeline.prev.json').lines : null;
const cueAt = (C, n, w, k) => { const l = C[n - 1]; if (!l) return null; let i = -1; for (let j = 0; j <= k; j++) i = l.text.indexOf(w, i + 1); return i < 0 ? null : l.t[i]; };
let nCue = 0;
for (const f of srcs) {
  const s = fs.readFileSync(f, 'utf8');
  const rel = path.basename(f);
  const lineNo = (idx) => s.slice(0, idx).split('\n').length;
  for (const m of s.matchAll(/\bcue\(\s*(\d+)\s*,\s*(['"`])([^'"`]+)\2\s*(?:,\s*(\d+)\s*)?\)/g)) {
    nCue++;
    const n = +m[1], w = m[3], k = m[4] ? +m[4] : 0;
    if (n < 1 || n > tl.length) { ng.push(`${rel}:${lineNo(m.index)} cue(${n},'${w}'): ${n}行目が無い（全${tl.length}行）`); continue; }
    let i = -1; for (let j = 0; j <= k; j++) i = tl[n - 1].text.indexOf(w, i + 1);
    if (i < 0) { ng.push(`${rel}:${lineNo(m.index)} cue(${n},'${w}'${k ? ',' + k : ''}): 「${w}」が${n}行目に無い（台本を直した？ 行がずれた？）`); continue; }
    if (prevCh) {
      const a = cueAt(prevCh, n, w, k), b = cueAt(chars, n, w, k);
      if (a !== null && b !== null && Math.abs(b - a) >= 0.05) info.push(`cue(${n},'${w}') ${a.toFixed(2)}→${b.toFixed(2)}秒（${b - a > 0 ? '+' : ''}${(b - a).toFixed(2)}）`);
    }
  }
  for (const m of s.matchAll(/\b([SE])\(\s*(\d+)\s*\)/g)) {
    const n = +m[2];
    if (n < 1 || n > tl.length) ng.push(`${rel}:${lineNo(m.index)} ${m[1]}(${n}): ${n}行目が無い（全${tl.length}行）`);
  }
  // 秒を直に書いた比べ（t は今の秒）。3秒以上の数だけ
  for (const m of s.matchAll(/\bt\s*[<>]=?\s*(\d+(?:\.\d+)?)\b/g)) if (+m[1] >= 3) warn.push(`${rel}:${lineNo(m.index)} 「${m[0]}」秒を直に書いている（行が伸び縮みしてもついてこない。S(n)・cue に替える）`);
  // 5. 尺を手で書いた Composition
  if (/registerRoot|<Composition|Composition,/.test(s) && /durationInFrames\s*:\s*\d+/.test(s) && !/calculateMetadata/.test(s)) ng.push(`${rel}: durationInFrames を数字で書いていて calculateMetadata が無い（尺が声についてこない。loadVoice を使う）`);
}

// 4. 前の版との違い
if (prevTl) {
  if (prevTl.length !== tl.length) {
    const msg = `行の数が ${prevTl.length}→${tl.length} に変わった。S(n)・cue(n,…)・章の番号の表が別の行を指していないか確かめる`;
    (allowRenumber ? warn : ng).push(msg + (allowRenumber ? '（--allow-renumber で通した）' : '（確かめたら --allow-renumber）'));
  }
  const ch = [];
  tl.forEach((l, i) => { const p = prevTl[i]; if (!p) return; if (p.text !== l.text || Math.abs(p.dur - l.dur) >= 0.02) ch.push(`${i + 1}行目 ${p.dur.toFixed(2)}→${l.dur.toFixed(2)}秒${p.text !== l.text ? '（文を直した）' : ''}`); });
  const pt = prevTl[prevTl.length - 1], lt = tl[tl.length - 1];
  info.unshift(`変わった行 ${ch.length}：${ch.join('、') || 'なし'}`, `全体 ${(pt.start + pt.dur).toFixed(2)}→${(lt.start + lt.dur).toFixed(2)}秒`);
} else info.unshift('前の版（timeline.prev.json）が無いので、伸び縮みの比べはしていない');

const head = `声のタイミング検査: ${dir}  問題(見せない) ${ng.length}件／注意 ${warn.length}件（cue ${nCue}個・${tl.length}行）`;
console.log(head);
for (const x of ng) console.log('× ' + x);
for (const x of warn) console.log('△ ' + x);
for (const x of info) console.log('・' + x);
fs.writeFileSync(path.join(dir, 'timing_check.txt'), [head, ...ng.map((x) => '× ' + x), ...warn.map((x) => '△ ' + x), ...info.map((x) => '・' + x)].join('\n') + '\n');
process.exit(ng.length ? 1 : 0);
