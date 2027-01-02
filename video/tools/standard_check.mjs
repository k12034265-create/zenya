#!/usr/bin/env node
// 影・艶、字幕、BGM、効果音、声の間、実名、締め、テンポ、色を、できた動画・字幕・コードから測る。
// 止めるかどうかは gate_check.mjs が決める。止めるのは字幕と台本の食い違い・ぼかした言い方だけで、ほかは参考の数字（KOH 2027-01-02）。1つずつ試す時は、この下の関数を呼ぶか、次の形で回す（video/ で）：
//   node tools/standard_check.mjs 本編.mp4 [--srt 字幕.srt] [--script 台本.md] [--se se.json] [--code 回のコード] [--orig 元の声.wav …] [--used 使った声.wav …]
// 幅は LIMITS だけに書く。どれも、KOHのOKが出た回を測った値から置いた（カッコの中が実績）。目標ではない。
import fs from 'node:fs';
import path from 'node:path';
import {spawn, spawnSync} from 'node:child_process';
import {Worker} from 'node:worker_threads';
import {lookCheck} from './look_check.mjs';

export const LIMITS = {
  tempoMax: 5.0,          // 画面の変化の平均間隔（秒）。守る数字ではない
  subShow: 0.85, subCorr: 0.45, // 字幕の時刻に字が出ている割合と、字の長さとの一致（実績 1.0 と 0.77〜0.95。字幕が無い・ずれている時は 0 前後）
  iroMeyasu: [15, 0.08], iroStop: [30, 0.06], // 色：白っぽい面積（%）と濃さ。目安の外は報告に出すだけ、止めるのは大きく外れた時（実績 7〜18% と .066〜.104。薄いと言われた頃の回は 43% と .052）
  bgmGapDb: -55,          // 頭0.3〜5秒に、これより静かな0.1秒があれば「0秒から鳴っていない」（実績 -47〜-27）
  sfxFound: 0.6,          // 効果音の表の時刻に、その音が見つかる割合（実績 0.94〜1.0。表が違う時は 0.3 以下）
  sfxDb: [4, 22],         // 声よりどれだけ小さいか（dB、0.3秒の大きさ。目安14、実績 6〜20）
  pauseKeep: 0.85,        // 元の声とくらべた、1分あたりの間の回数と、間の長さの割合（実績 0.99〜1.05）
};
const SR = 16000, W = 480, H = 270, FPS = 10;
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const db = (x) => 20 * Math.log10(x + 1e-9);
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * p))] : NaN; };
const rms = (x, a, n) => { let s = 0; for (let i = a; i < a + n; i++) s += (x[i] || 0) ** 2; return Math.sqrt(s / n); };

export const audioOf = (f) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-i', f, '-vn', '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], {maxBuffer: 2 ** 31 - 1}), b = r.stdout;
  if (!b?.length) throw new Error(`音が読めない: ${path.basename(f)}`);
  return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3)));
};

// 色：白っぽい面積と濃さ。計算は iro_check.py と同じ（OKLab、5秒に1コマ）
const LIN = Float64Array.from({length: 256}, (_, i) => (i / 255 <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4));
const iroOf = (b) => {
  let w = 0, sum = 0; const n = b.length / 3;
  for (let i = 0; i < b.length; i += 3) {
    const r = LIN[b[i]], g = LIN[b[i + 1]], u = LIN[b[i + 2]];
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * u), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * u), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * u);
    const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C = Math.hypot(1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s);
    sum += C; if (L > 0.88 && C < 0.06) w++;
  }
  return [(100 * w) / n, sum / n];
};

// 画：1回だけ読んで、①0.4秒で変わった面積 ②字幕の帯の中の字のふちの数 を0.1秒ごとに、③色 を5秒ごとに出す
export const scanVideo = (f) => new Promise((ok, no) => {
  const p = spawn('ffmpeg', ['-v', 'error', '-i', f, '-an', '-filter_complex', `[0:v]split[a][b];[a]fps=${FPS},scale=${W}:${H}:flags=area,format=gray[x];[b]fps=1/5,scale=${W}:${H},format=rgb24[y]`,
    '-map', '[x]', '-f', 'rawvideo', 'pipe:1', '-map', '[y]', '-f', 'rawvideo', 'pipe:3'], {stdio: ['ignore', 'pipe', 'inherit', 'pipe']});
  const iro = []; let rest = Buffer.alloc(0); p.stdio[3].on('data', (d) => { rest = Buffer.concat([rest, d]); while (rest.length >= W * H * 3) { iro.push(iroOf(rest.subarray(0, W * H * 3))); rest = rest.subarray(W * H * 3); } });
  const size = W * H, buf = Buffer.alloc(size), LAG = 4, ring = [], area = [], edge = []; let n = 0;
  const Y1 = 228, w2 = W / 2, h2 = Y1 / 2; // 画面の下の字幕の帯は、変化に数えない
  const frame = () => {
    const a = new Uint8Array(w2 * h2); for (let y = 0, k = 0; y < Y1; y += 2) for (let x = 0; x < W; x += 2) a[k++] = buf[y * W + x];
    let e = 0; for (let y = 232; y < 258; y++) for (let x = 1; x < W; x++) if (Math.abs(buf[y * W + x] - buf[y * W + x - 1]) > 50) e++;
    edge.push(e); ring.push(a);
    if (ring.length > LAG) { const b = ring.shift(); let c = 0; for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > 20) c++; area.push((c / a.length) * 100); }
  };
  p.stdout.on('data', (d) => { let i = 0; while (i < d.length) { const m = Math.min(size - n, d.length - i); d.copy(buf, n, i, i + m); n += m; i += m; if (n === size) { frame(); n = 0; } } });
  p.on('error', no); p.on('close', (c) => (c || !edge.length ? no(new Error('画が読めない')) : ok({area, edge, iro, dur: edge.length / FPS})));
});

/** 画を読むのは時間がかかるので、ほかの検査と並べて裏で進める */
export const scanInBack = (f) => {
  const w = new Worker(`import(${JSON.stringify(import.meta.url)}).then(async (m) => { const {parentPort: p} = await import('node:worker_threads'); try { p.postMessage({v: await m.scanVideo(${JSON.stringify(f)})}); } catch (e) { p.postMessage({e: String(e.message)}); } })`, {eval: true});
  const q = new Promise((ok, no) => { w.on('message', (m) => (m.e ? no(new Error(m.e)) : ok(m.v))); w.on('error', no); }); q.catch(() => {}); return q;
};

// S8 テンポ：画面の変化＝カット・カメラの動き出し・物の出現や増加・字や数字の差し替え。変わった面積の「山」を1回と数える。
// 0.6秒より近い山は1回にまとめ、同じ速さで流れ続けるカメラは動き出しの1回だけ。目で数えた数より少なめに出る（見本：目で29回→17回）
export const tempo = ({area, dur}, min = 3) => {
  const ev = area[0] >= min ? [0] : []; let up = false, lo = area[0], hi = 0, t = 0;
  for (let i = 1; i < area.length; i++) {
    const s = area[i];
    if (!up) { if (s < lo) lo = s; else if (s - lo >= Math.max(min, 0.35 * lo)) { up = true; hi = s; t = i; } }
    else if (s > hi) hi = s;
    else if (hi - s >= Math.max(min, 0.35 * hi) * 0.8) { up = false; lo = s; if (!ev.length || t - ev[ev.length - 1] * FPS >= 0.6 * FPS) ev.push(t / FPS); }
  }
  const g = [0, ...ev, dur], gaps = g.slice(1).map((x, i) => [x - g[i], g[i]]).sort((a, b) => b[0] - a[0]), avg = dur / (ev.length + 1);
  const m = `画面の変化${ev.length}回・平均${avg.toFixed(1)}秒ごと（いちばん長い所 ${mmss(gaps[0][1])}から${gaps[0][0].toFixed(0)}秒）`;
  return {ok: avg <= LIMITS.tempoMax, n: ev.length, avg, msg: avg <= LIMITS.tempoMax ? m : `${m}。長い所：${gaps.slice(0, 4).map(([d, a]) => `${mmss(a)}から${d.toFixed(0)}秒`).join('、')}`};
};

// S9 色（パステル寄り）
export const color = ({iro}) => {
  const av = (k) => iro.reduce((s, q) => s + q[k], 0) / iro.length, w = av(0), c = av(1), [mw, mc] = LIMITS.iroMeyasu, [sw, sc] = LIMITS.iroStop;
  const m = `白っぽい所${w.toFixed(0)}%・濃さ${c.toFixed(3)}`, meyasu = `目安は${mw}%以下・${mc}以上`;
  if (w > sw || c < sc) return {ok: false, msg: `色が薄い（${m}、${meyasu}）。見直す場面は python3 tools/iro_check.py 本編.mp4`};
  return {ok: true, msg: w > mw || c < mc ? `${m}。${meyasu}の外だが、止める幅ではない` : `${m}、目安の内`};
};

export const readSrt = (f) => fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').split(/\n\s*\n/).map((b) => {
  const m = b.match(/(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)[^\n]*\n([\s\S]*)/); if (!m) return null;
  const s = (i) => +m[i] * 3600 + +m[i + 1] * 60 + +m[i + 2] + +`0.${m[i + 3]}`; return {s: s(1), e: s(5), x: m[9].replace(/<[^>]+>/g, '').trim()};
}).filter((q) => q && q.x);

// S2 字幕：.srt の時刻に、画面の下の帯に字が出ているか。字の長さと、画の字のふちの数がそろって増減するかまで見る（ずれた字幕・別の版を見つける）
export const subtitles = ({edge, dur}, srt) => {
  if (srt.length < 5) return {ok: false, msg: `字幕のファイルに${srt.length}行しか無い`};
  const q = srt.filter((c) => c.e <= dur + 0.5), w = q.map((c) => edge[Math.min(edge.length - 1, Math.round(((c.s + c.e) / 2) * FPS))]), l = q.map((c) => c.x.replace(/[、。「」『』・\s]/g, '').length);
  const show = w.filter((v) => v > 120).length / srt.length, mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, mw = mean(w), ml = mean(l);
  const cov = w.reduce((s, v, i) => s + (v - mw) * (l[i] - ml), 0), r = cov / Math.sqrt(w.reduce((s, v) => s + (v - mw) ** 2, 0) * l.reduce((s, v) => s + (v - ml) ** 2, 0) || 1);
  const miss = q.filter((c, i) => w[i] <= 120).slice(0, 4).map((c) => mmss(c.s)), m = `${srt.length}行のうち${Math.round(show * 100)}%で字を確認、長さの一致${r.toFixed(2)}`;
  if (show < LIMITS.subShow) return {ok: false, msg: `字幕が画に出ていない所が多い（${m}${miss.length ? `、例 ${miss.join('・')}` : ''}）`};
  if (r < LIMITS.subCorr) return {ok: false, msg: `画の字幕と .srt の時刻が合わない（${m}）。最後の版の .srt か`};
  return {ok: true, msg: m};
};

// 字幕の台本照合：字幕の行が全部、台本の中にあるか。台本のセリフの行が分かる形（「セリフ」の列がある表、`001` の番号）なら、字幕に無いセリフも探す
const plain = (s) => s.normalize('NFKC').replace(/<[^>]+>|[^\p{L}\p{N}%]/gu, '');
export const script = (srt, file) => {
  const t = fs.readFileSync(file, 'utf8'), D = plain(t), all = plain(srt.map((c) => c.x).join('')), lines = []; let col = -1;
  for (const l of t.split('\n')) {
    const k = l.startsWith('|') ? l.split('|').slice(1, -1).map((x) => x.trim()) : null, m = [...l.matchAll(/`\d{3}`\s*([^`|<\n]+)/g)].map((x) => x[1].trim()).filter(Boolean);
    if (m.length) { lines.push(...m); continue; } if (!k) { col = -1; continue; }
    if (k.includes('セリフ')) col = k.indexOf('セリフ'); else if (col >= 0 && /^\d+/.test(k[0]) && k[col]) lines.push(k[col]);
  }
  const no = srt.filter((c) => !D.includes(plain(c.x))), lack = lines.filter((l) => !all.includes(plain(l)));
  if (!no.length && !lack.length) return {ok: true, msg: `台本と${srt.length}行とも一致${lines.length ? '' : '（字幕に無いセリフは、台本の形から行が分からず未照合）'}`};
  return {ok: false, msg: `字幕と台本（${path.basename(file)}）が合わない：${[no.length && `台本に無い字幕${no.length}行（${no.slice(0, 3).map((c) => `${mmss(c.s)}「${c.x.slice(0, 20)}」`).join('、')}）`, lack.length && `字幕に無いセリフ${lack.length}行（${lack.slice(0, 3).map((l) => `「${l.slice(0, 20)}」`).join('、')}）`].filter(Boolean).join('、')}。最後の版の台本か`};
};

// S3 BGMは0秒から
export const bgmStart = (a) => {
  const w = SR / 10, d = Array.from({length: Math.min(50, Math.floor(a.length / w))}, (_, i) => db(rms(a, i * w, w))), first = d.findIndex((v) => v > LIMITS.bgmGapDb);
  if (first < 0 || first > 4) return {ok: false, msg: `音の始まりが${first < 0 ? '5秒より後' : `${(first / 10).toFixed(1)}秒`}`};
  const q = d.findIndex((v, i) => i >= 3 && v < LIMITS.bgmGapDb);
  return q >= 0 ? {ok: false, msg: `${(q / 10).toFixed(1)}秒で音が途切れる（${d[q].toFixed(0)}dB）。BGMが0秒から鳴っていない`} : {ok: true, msg: `0秒から（頭5秒のいちばん静かな所 ${Math.min(...d.slice(3)).toFixed(0)}dB）`};
};

const SE_DIRS = [process.env.ZENYA_SE, '/mnt/project-files/assets_audio/se', path.join(process.env.HOME ?? '', 'Movies/超知能/素材/se')];
const sfxNo = (n) => `sfx${String(n).padStart(2, '0')}`;
/** 効果音の表。[[秒, 番号], …]・[["sfx04_….mp3", 秒], …]・{"sfx04_….mp3": [秒, …]} のどれでも読む */
export const readSe = (f) => {
  const j = JSON.parse(fs.readFileSync(f, 'utf8')), no = (v) => (typeof v === 'number' ? v : +(String(v).match(/sfx0*(\d{1,2})(?!\d)/)?.[1] ?? NaN)), flat = (v) => (Array.isArray(v) ? v[0] : v);
  const list = Array.isArray(j) ? j.map((q) => (Array.isArray(q) ? (typeof q[0] === 'string' ? [flat(q[1]), no(q[0])] : [q[0], no(q[1])]) : [q.t ?? q.time ?? q.s, no(q.n ?? q.no ?? q.se ?? q.f)])) : Object.entries(j).map(([k, v]) => [flat(v), no(k)]);
  const bad = list.filter(([t, n]) => !Number.isFinite(t) || !(Number.isInteger(n) && n >= 1 && n <= 99)); if (bad.length || !list.length) throw new Error(`効果音の表が読めない（秒と番号が要る）: ${path.basename(f)}`);
  return list;
};
// S4 効果音：表の時刻に、ライブラリのその音が本当に入っているかを、波形の重ね合わせで探す。数の多い少ないは見ない
export const sfx = (a, list) => {
  const dir = SE_DIRS.find((d) => d && fs.existsSync(d)); if (!dir) return {ok: false, msg: '効果音ライブラリのフォルダが無く、測れない（ZENYA_SE=フォルダ で渡す）'};
  const files = fs.readdirSync(dir), T = {}, L = Math.round(0.12 * SR), half = SR / 2, v = []; let vm;
  for (let k = 0; k + half <= a.length; k += half) v.push(db(rms(a, k, half))); vm = pct(v.filter((x) => x > pct(v, 0.99) - 15), 0.5);
  const R = list.map(([t, n]) => {
    if (!T[n]) { const f = files.find((x) => x.startsWith(`${sfxNo(n)}_`)); if (!f) throw new Error(`${sfxNo(n)} がライブラリに無い`); const x = audioOf(path.join(dir, f)); let pk = 0; for (let k = 0; k < Math.max(1, x.length - 4800); k += 1200) pk = Math.max(pk, rms(x, k, 4800)); T[n] = {x: x.subarray(0, Math.min(x.length, 9600)), pk}; }
    const {x: s, pk} = T[n], at = Math.round(t * SR) - L; let ss = 0, b = 0, bi = 0; for (const q of s) ss += q * q;
    for (let l = 0; l <= 2 * L; l++) { let c = 0; const o = at + l; if (o < 0 || o + s.length > a.length) continue; for (let i = 0; i < s.length; i++) c += a[o + i] * s[i]; if (Math.abs(c) > Math.abs(b)) { b = c; bi = l; } }
    return {t, n, lag: b ? (bi - L) / SR : NaN, less: vm - db((pk * Math.abs(b)) / ss)};
  });
  // 入っている音は、どれも同じずれ（頭の無音を切ったぶん）で見つかる。無い音は、ずれがばらばらになる
  const lags = R.map((r) => r.lag).filter(Number.isFinite), best = lags.map((c) => [lags.filter((q) => Math.abs(q - c) <= 0.012).length, -Math.abs(c), c]).sort((p, q) => q[0] - p[0] || q[1] - p[1])[0]?.[2] ?? 0;
  const hit = R.filter((r) => Math.abs(r.lag - best) <= 0.012), rate = hit.length / R.length, less = pct(hit.map((r) => r.less), 0.5), m = `${hit.length}/${R.length}か所で音を確認、声より約${less.toFixed(0)}dB小さい`;
  if (hit.length < 3 && R.length >= 3 || rate < LIMITS.sfxFound) return {ok: false, msg: `効果音の表と動画が合わない（${hit.length}/${R.length}か所だけ確認、無い所の例 ${R.filter((r) => !hit.includes(r)).slice(0, 4).map((r) => `${mmss(r.t)} ${sfxNo(r.n)}`).join('・')}）。間引いた後の、最後に混ぜた表を書く`};
  if (less < LIMITS.sfxDb[0]) return {ok: false, msg: `効果音が大きい（${m}。目安14dB）`};
  if (less > LIMITS.sfxDb[1]) return {ok: false, msg: `効果音が小さくて聞こえない（${m}。目安14dB）`};
  return {ok: true, msg: m};
};

const pausesOf = (files) => {
  let n = 0, tot = 0, dur = 0;
  for (const f of files) {
    const x = audioOf(f), w = SR / 50, e = []; for (let k = 0; k + w <= x.length; k += w) e.push(db(rms(x, k, w)));
    const top = pct(e, 0.9), q = e.map((v) => v < top - 30), a = q.indexOf(false), b = q.lastIndexOf(false); let r = 0; dur += (b - a) / 50;
    for (let i = a; i <= b; i++) if (q[i]) r++; else { if (r >= 7.5) { n++; tot += r / 50; } r = 0; }
  }
  return {perMin: (n / dur) * 60, share: tot / dur, dur};
};
// S5 声の間：元の声と使った声で、間（0.15秒以上の切れ目）の回数と長さの割合を比べる。長さの違う版どうしでも比べられるように、1分あたりで見る
export const pauses = (orig, used) => {
  const o = pausesOf(orig), u = pausesOf(used), a = u.perMin / o.perMin, b = u.share / o.share, m = `間は1分${u.perMin.toFixed(0)}回・全体の${(u.share * 100).toFixed(0)}%（元の声は${o.perMin.toFixed(0)}回・${(o.share * 100).toFixed(0)}%）`;
  return a < LIMITS.pauseKeep || b < LIMITS.pauseKeep ? {ok: false, msg: `声の間が元より大きく減っている（${m}）`} : {ok: true, msg: m, dur: u.dur};
};

// S6 実名：ぼかした言い方をさがす
const BOKASHI = /とある|某(?=[^\s、。]{0,4}(社|国|氏|企業|大学|所))|(?<![でがのもはに])ある(?=(人物|男性|女性|会社|企業|大手|研究者|研究所|研究チーム|大学|教授|専門家|開発者|技術者|エンジニア|社長|経営者|病院|スタートアップ|AI企業|テック企業))/;
export const names = (srt) => { const h = srt.filter((c) => BOKASHI.test(c.x)); return h.length ? {ok: false, hit: h.length, msg: `ぼかした言い方 ${h.length}か所：${h.slice(0, 5).map((c) => `${mmss(c.s)}「${c.x.slice(0, 24)}」`).join('、')}`} : {ok: true, hit: 0, msg: 'ぼかした言い方なし'}; };

// S7 締めの標準形：最後の30秒に、決まった言葉が全部あるか
export const ending = (srt, dur) => {
  const t = srt.filter((c) => c.e > dur - 30 && c.e <= dur + 1).map((c) => c.x).join('').replace(/[、。\s！!]/g, ''), lack = ['ご視聴ありがとうございました', 'ボタン', 'ぽちっ', 'チャンネル登録'].filter((k) => !t.includes(k));
  return lack.length ? {ok: false, msg: `最後の30秒の字幕に「${lack.join('」「')}」が無い`} : {ok: true, msg: '登録の締めの言葉がそろっている'};
};
export {lookCheck};

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2), get = (k) => { const i = a.indexOf('--' + k); if (i < 0) return []; const o = []; for (let j = i + 1; j < a.length && !a[j].startsWith('--'); j++) o.push(a[j]); return o; };
  if (!a[0] || a[0].startsWith('--')) { console.error('使い方: node tools/standard_check.mjs 本編.mp4 [--srt …] [--se …] [--code …] [--orig …] [--used …]'); process.exit(2); }
  const V = await scanVideo(a[0]), A = audioOf(a[0]), srt = get('srt')[0] && readSrt(get('srt')[0]), out = [['テンポ', tempo(V)], ['色', color(V)], ['BGM', bgmStart(A)]];
  if (srt) out.push(['字幕', subtitles(V, srt)], ['実名', names(srt)], ['締め', ending(srt, V.dur)]);
  if (srt && get('script')[0]) out.push(['台本照合', script(srt, get('script')[0])]);
  if (get('se')[0]) out.push(['効果音', sfx(A, readSe(get('se')[0]))]);
  if (get('code')[0]) out.push(['影・艶', lookCheck(get('code'))]);
  if (get('orig')[0]) out.push(['声の間', pauses(get('orig'), get('used').length ? get('used') : get('orig'))]);
  for (const [k, r] of out) console.log(`${r.ok ? 'OK' : 'NG'} ${k}: ${r.msg}`);
}
