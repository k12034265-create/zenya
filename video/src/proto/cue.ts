// キーワード同期（2026-12-18 演出の試作）：声の中で、その言葉を読み始めた時刻（秒）を返す。
// public/<dir>/chars.json は tools/cue/align.py が作る（台本の1文字ずつの時刻）。台本は git に入れない。
import {staticFile} from 'remotion';
export type CharLine = {n: number; text: string; t: number[]};
export type Line = {start: number; dur: number; text: string};
export const loadVoice = async (dir: string, fps: number, tail = 1.2) => {
  const tl = await (await fetch(staticFile(dir + '/timeline.json'))).json();
  const ch: CharLine[] = await (await fetch(staticFile(dir + '/chars.json'))).json();
  const lines: Line[] = tl.lines.map((x: any) => ({start: x.start, dur: x.dur, text: x.text}));
  // 行の順番を入れ替えた回もあるので、いちばん遅く終わる行で長さを決める
  const endAt = Math.max(...lines.map((x) => x.start + x.dur));
  return {lines, chars: ch, total: Math.ceil((endAt + tail) * fps)};
};
// n 行目（1始まり）の word を読み始めた時刻。見つからないときは行の頭（書き間違いに気づけるよう console に出す）
export const cueOf = (chars: CharLine[]) => (n: number, word: string, nth = 0) => {
  const l = chars[n - 1];
  if (!l) return 999;
  let i = -1;
  for (let k = 0; k <= nth; k++) i = l.text.indexOf(word, i + 1);
  if (i < 0) { console.log('[CUE] 見つからない', n, word); return l.t[0]; }
  return l.t[i];
};
