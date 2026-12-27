// 色の決まり（KOH 2026-12-27）：これから作る動画は、「ありがとうの回」の頃・パステル寄りの色にする。
// この1ファイルだけで動く。読みこんだ回だけ色が変わり、公開済みやほかの回には影響しない。
// 使い方：
//   空      … SKY_IRO から場面の時間と気分で選び、章ごとに変える。もう書いてある空は skyOf(空, 場面の番号)
//   物      … 材質を作る所を color: rc(c)、まとめて描く部品の setColorAt も rc(色)。キャラの体の色は BODY に足す
//   光      … hemisphereLight の強さ × LIGHT.fill、directionalLight の強さ × LIGHT.key、影の色 = LIGHT.shade
//   図解の背景 … BOARD の2色のグラデーション（クリーム色や白の代わり）
// 同じ色に rc を2回かけない。字・写真・借りた映像・ロゴにはかけない。木の茶色が濃くなりすぎたら、その色だけ rc を外す。
// 確かめ方：video/ で python3 tools/iro_check.py 本編.mp4
export type SkyC = {top: string; mid: string; low: string};

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const toLin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)), toS = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
const NAMES: Record<string, string> = {white: '#ffffff', black: '#000000'};
type LCH = [number, number, number];
const lch = (hex: string): LCH | null => {
  let h = NAMES[hex] ?? hex; if (/^#[0-9a-f]{3}$/i.test(h)) h = '#' + [...h.slice(1)].map((q) => q + q).join(''); if (!/^#[0-9a-f]{6}$/i.test(h)) return null;
  const [r, g, b] = [1, 3, 5].map((i) => toLin(parseInt(h.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
};
const rgb = ([L, C, H]: LCH) => {
  const a = C * Math.cos(H), b = C * Math.sin(H), l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
};
// 画面に出せない濃さになったら、色あいと明るさを保って濃さだけ戻す
const hex = ([L, C, H]: LCH) => { let c = C; for (let i = 0; i < 24 && rgb([L, c, H]).some((v) => v < -0.001 || v > 1.001); i++) c *= 0.95; return '#' + rgb([L, c, H]).map((v) => Math.round(cl(toS(cl(v))) * 255).toString(16).padStart(2, '0')).join(''); };
const ease = (x: number, a: number, b: number) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const memo = new Map<string, string>();
/** キャラの体のように、濃くしすぎると日焼けして見える色。回のキャラの体の色をここに足す */
export const BODY = new Set(['#ffe6c4', '#fffaf0', '#f8ecf8', '#a9e6cf']);
/** 物の色。白い物は白のまま。うすく色のついた広い面（壁・床・草・海）ほど、少し暗く・濃くする */
export const rc = (c: string): string => {
  if (memo.has(c)) return memo.get(c)!;
  const q = lch(c); let out = c;
  if (q) { const [L, C, H] = q, tint = ease(C, 0.018, 0.05) * (BODY.has(c.toLowerCase()) ? 0.25 : 1); out = hex([L - tint * 0.075 * ease(L, 0.55, 0.92), C + tint * Math.min(0.034, C * 0.3), H]); }
  memo.set(c, out); return out;
};

/** 空。場面の時間と気分で選び、章ごとに変える。2場面続けて同じ空にしない */
export const SKY_IRO = {
  // パステル寄り（12/27の試作で作った空）
  yuPastel: {top: '#7f8fe0', mid: '#f8a8a4', low: '#ffcc84'}, // 夕方：青むらさき→もも→あんず
  asaPastel: {top: '#3f8fe0', mid: '#74bdf2', low: '#ffc9a6'}, // 朝：青→水色→もも
  // ありがとうの回で使った空
  morn: {top: '#3f9be0', mid: '#9fdcf5', low: '#fff0cf'}, noon: {top: '#2f8fe0', mid: '#7fd0f5', low: '#e4f7ff'}, sun: {top: '#2f9be8', mid: '#8fdcff', low: '#fff6c0'},
  dawn: {top: '#5a86d8', mid: '#ffbd9a', low: '#fff0b0'}, pink: {top: '#6a6fd0', mid: '#ff9f9a', low: '#ffe0a0'}, dusk: {top: '#4a4fa8', mid: '#f2836a', low: '#ffd27a'},
  mint: {top: '#2fa39b', mid: '#8fe0c8', low: '#fff3cf'}, canyon: {top: '#2f86c8', mid: '#ffc58a', low: '#ffe9b8'}, storm: {top: '#34456a', mid: '#64799a', low: '#a3b6c4'},
  night: {top: '#10163f', mid: '#2b3a8c', low: '#7a62b8'}, deep: {top: '#0f1a4a', mid: '#23509a', low: '#4fa6c8'},
} satisfies Record<string, SkyC>;

const AO = ['asaPastel', 'morn', 'mint', 'sun'] as const, WARM = ['yuPastel', 'canyon', 'dawn', 'pink'] as const;
/** もう書いてある空を直す時用。白っぽい空だけを、上の色あいに近い SKY_IRO に置きかえる。濃い空はそのまま返す。k＝場面の番号（同じ空が続かないように順に変える） */
export const skyOf = (s: SkyC, k = 0): SkyC => {
  const m = lch(s.mid), t = lch(s.top); if (!m || !t || !(m[0] > 0.88 && m[1] < 0.07)) return s;
  const warm = Math.cos(t[2] - 1.1) > 0.2 && t[1] > 0.012, L = warm ? WARM : AO; return SKY_IRO[L[((k % 4) + 4) % 4]];
};

/** 全画面の図解・札の背景（左上→右下）。クリーム色や白の代わりに。字は濃い紺 #1b2442、読ませる表は白い紙の上に置く */
export const BOARD = {
  sora: ['#8cc8f4', '#b9b4f0'], momo: ['#f9b3b0', '#ffd08f'], mint: ['#86d9c4', '#a9dc8c'], fuji: ['#bfaaf0', '#f5b0cf'],
  anzu: ['#ffc487', '#f8a99c'], wakaba: ['#a5d982', '#f2dc7e'], umi: ['#6fc6da', '#93b4f2'], yoru: ['#2b3a8c', '#7a62b8'],
} as const; // yoru だけは白い字にする

/** 光。まわりの光を少し減らして日なたと日かげの差を出し、日かげは灰色でなく青むらさきへ */
export const LIGHT = {fill: 0.84, key: 1.08, shade: '#5b4a86'};
