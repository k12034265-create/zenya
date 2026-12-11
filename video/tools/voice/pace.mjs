// ナレーションの「間」を整える（KOH 2026-12-11「話と話の間にほんの少し間を置いて、人間味を」）。
// 値は聞き比べで KOH が選んだ C3（抑揚・緩急すこし強め＋間長め。情報がぽんぽん出ると3Dと理解が追いつかないため）。
// AivisSpeech 1.0.0 の「まい」は、「、」も「。」も行の終わりも同じくらい（約0.4秒）休むので、
// 区切りの強弱がなく棒読みに聞こえる。そこで声を「文」ごとに作り、間をこちらで決めてつなぐ。
//
//   、（文の中の息つぎ）      … 0.35秒まで縮める（直す前は約0.4秒）
//   。（同じ行の文と文）      … 0.75秒（？の後は 1.00秒）
//   行と行（同じ話の続き）    … 1.15秒
//   行頭が「そして・では・ところが…」 … 1.50秒（話の向きが変わる）
//   前の行が問いかけ（？・でしょう） … 1.60秒（考える間）
//   章・話題の切り替え（job.chapters） … 2.00秒
//   （頭と尻に約0.09秒の息の余韻が残るので、耳で聞く間はそれぞれ約0.1秒長い）
//   job.pause で行ごとに上書きできる（例 {"15": 1.0}）
//
// 使い方（synth_full.mjs が文ごとの声 NNN_k.wav を作ったあと自動で呼ぶ。手で呼ぶときも同じ）:
//   node pace.mjs <jobフォルダ> <出力フォルダ>
// 出力: NNN.wav（行ごと。頭と尻の無音は切ってある）、timeline.json（start/dur/gap/text。動画と字幕はこれに合わせる）、
//       narration_all.wav（全行を間つきでつないだ聞き比べ用）
import fs from 'node:fs';

export const PACE = {
  comma: 0.35,          // 文の中の無音（0.2秒以上のもの）をこの長さに縮める
  commaMin: 0.2,        // これより短い無音（子音の詰まりなど）はさわらない
  sentence: 0.75,       // 同じ行の文と文
  sentenceQ: 1.00,      // ？で終わる文の後
  line: 1.15,           // 行と行
  turn: 1.50,           // 行頭が話の向きを変える言葉
  question: 1.60,       // 前の行が問いかけ
  chapter: 2.00,        // 章・話題の切り替え
  lead: 0.40,           // 動画の頭の無音
  th: 0.008,            // 無音とみなす音の大きさ（RMS）
};
const TURN = /^(そして|では|さて|ところが|でも|しかし|ただし|つまり|ここで|じゃあ|一方|それでも|だから|実は)/;
const QEND = /([？?]|でしょう|でしょうか|ますか|ですか)[」』）]?[。]?$/;

// 文に分ける。「。！？」の後で切る（閉じかっこは前の文に付ける）。
export function splitSentences(text) {
  const out = []; let cur = '';
  const chars = [...text];
  for (let i = 0; i < chars.length; i++) {
    cur += chars[i];
    if (/[。！？!?]/.test(chars[i])) {
      while (i + 1 < chars.length && /[」』）)]/.test(chars[i + 1])) cur += chars[++i];
      if (cur.trim()) out.push(cur.trim()); cur = '';
    }
  }
  if (cur.trim()) out.push(cur.trim());
  // 「A 1年、B 16年」のような短すぎる切れ端は前にくっつける
  return out.reduce((a, s) => { if (a.length && s.replace(/[。！？!?」』）)\s]/g, '').length < 3) a[a.length - 1] += s; else a.push(s); return a; }, []);
}

export function readWav(f) {
  const b = fs.readFileSync(f); let p = 12, fmt, data;
  while (p < b.length) { const id = b.toString('ascii', p, p + 4), n = b.readUInt32LE(p + 4); if (id === 'fmt ') fmt = { ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) }; if (id === 'data') data = b.subarray(p + 8, p + 8 + n); p += 8 + n + (n & 1); }
  if (fmt.bits !== 16 || fmt.ch !== 1) throw new Error('16bit モノラルだけ対応: ' + f);
  const s = new Float32Array(data.length / 2); for (let i = 0; i < s.length; i++) s[i] = data.readInt16LE(i * 2) / 32768;
  return { sr: fmt.sr, s };
}
export function writeWav(f, sr, s) {
  const b = Buffer.alloc(44 + s.length * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + s.length * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(s.length * 2, 40);
  for (let i = 0; i < s.length; i++) b.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(s[i] * 32767))), 44 + i * 2);
  fs.writeFileSync(f, b);
}
const zeros = (sr, sec) => new Float32Array(Math.round(sr * sec));
const cat = (arr) => { const n = arr.reduce((a, x) => a + x.length, 0), o = new Float32Array(n); let p = 0; for (const x of arr) { o.set(x, p); p += x.length; } return o; };

// 10ms ごとの音の大きさで、無音の区間を探す
function silences(sr, s, th) {
  const hop = Math.round(sr * 0.01), n = Math.floor(s.length / hop), quiet = [];
  for (let i = 0; i < n; i++) { let e = 0; for (let j = i * hop; j < (i + 1) * hop; j++) e += s[j] * s[j]; quiet.push(Math.sqrt(e / hop) < th); }
  const segs = []; for (let i = 0; i < n;) { if (!quiet[i]) { i++; continue; } let j = i; while (j < n && quiet[j]) j++; segs.push([i * hop, Math.min(j * hop, s.length)]); i = j; }
  return { segs, n, hop };
}
// 頭と尻の無音を切り、文の中の長い無音を縮める（フェード 8ms でつなぐのでプチっと鳴らない）
export function tidy(sr, s, P = PACE) {
  const { segs } = silences(sr, s, P.th);
  let a = 0, z = s.length;
  if (segs.length && segs[0][0] === 0) a = Math.max(0, segs[0][1] - Math.round(sr * 0.03));
  const last = segs[segs.length - 1]; if (last && last[1] >= s.length - Math.round(sr * 0.011)) z = Math.min(s.length, last[0] + Math.round(sr * 0.06));
  const parts = []; let p = a; const keep = Math.round(sr * P.comma), fade = Math.round(sr * 0.008);
  for (const [x, y] of segs) {
    if (x <= a || y >= z) continue;
    if ((y - x) / sr < P.commaMin || (y - x) <= keep) continue;
    const cutA = x + Math.round(keep / 2), cutB = y - (keep - Math.round(keep / 2));
    parts.push(s.slice(p, cutA)); p = cutB;
  }
  parts.push(s.slice(p, z));
  for (const q of parts) { for (let i = 0; i < Math.min(fade, q.length); i++) { const k = i / fade; q[i] *= k; q[q.length - 1 - i] *= k; } }
  return cat(parts);
}

export function lineGap(job, i, P = PACE) { // i 行目（0始まり）の前の間
  const n = i + 1, prev = job.lines[i - 1] || '', cur = job.lines[i];
  if (job.pause && job.pause[n] != null) return job.pause[n];
  if ((job.chapters || []).includes(n)) return P.chapter;
  if (QEND.test(prev.trim())) return P.question;
  if (TURN.test(cur.trim())) return P.turn;
  return P.line;
}

export function compose(dir, out, P = PACE) {
  const job = JSON.parse(fs.readFileSync(dir + '/job_full.json', 'utf8'));
  Object.assign(P, job.paceParams || {});
  const pad = (n) => String(n).padStart(3, '0');
  const lines = [], all = []; let t = P.lead, sr = 44100;
  all.push(null);
  for (let i = 0; i < job.lines.length; i++) {
    const sents = splitSentences(job.lines[i]); const pieces = [];
    let ok = true;
    sents.forEach((sen, k) => {
      const f = `${out}/${pad(i + 1)}_${k + 1}.wav`; if (!fs.existsSync(f)) { ok = false; return; }
      const w = readWav(f); sr = w.sr; const c = tidy(sr, w.s, P);
      if (pieces.length) pieces.push(zeros(sr, /[？?][」』）]?$/.test(sents[k - 1]) ? P.sentenceQ : P.sentence));
      pieces.push(c);
    });
    if (!ok) { // 文ごとの声がない行は、行の声をそのまま整える
      const f = `${out}/${pad(i + 1)}.wav`; if (!fs.existsSync(f)) throw new Error('声がありません: ' + f);
      const w = readWav(f); sr = w.sr; pieces.length = 0; pieces.push(tidy(sr, w.s, P));
    }
    const line = cat(pieces); writeWav(`${out}/${pad(i + 1)}.wav`, sr, line);
    const gap = i ? lineGap(job, i, P) : 0; t += gap;
    const dur = +(line.length / sr).toFixed(3);
    lines.push({ n: i + 1, start: +t.toFixed(3), dur, gap: +gap.toFixed(2), text: job.lines[i] });
    if (i) all.push(zeros(sr, gap)); all.push(line); t += dur;
  }
  all[0] = zeros(sr, P.lead);
  const total = +(t + 0.6).toFixed(2); all.push(zeros(sr, 0.6));
  fs.writeFileSync(out + '/timeline.json', JSON.stringify({ total, pace: P, lines }, null, 1));
  writeWav(out + '/narration_all.wav', sr, cat(all));
  return { total, lines };
}

if (process.argv[1] && process.argv[1].endsWith('pace.mjs')) {
  const r = compose(process.argv[2], process.argv[3]);
  console.log(`間を整えました: ${r.lines.length} 行、全体 ${r.total} 秒 → timeline.json / narration_all.wav`);
}
