// 暮らし編「AIに『ありがとう』と言い続けたら、何が変わるのか」本編（2026-12-20）。
// 1つのミニチュアの町を、カメラが朝の部屋から窓・電線・扉・本棚の隙間を抜けて旅し、最後に部屋へ戻る。
// 画は 3〜5秒ごとに画角か対象を変え、どの場面にも動く小物と生活の気配（手・影）を置く。数字は世界の中の物（窓の明かり・旗・カード・針）で見せ、条件札は小さく添える。
// 台本・声は git に入れない（public/thanks/）。画面と字幕は timeline.json / chars.json の行の頭と語の時刻から決める。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint} from '../../SceneLint';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {CharLine, Line, cueOf} from '../cue';
import {C, V3, cl, sm, ip, rnd, mat, emat, rgeo, Block, BW, BH, BD, Phone, chatTex, Bird, Silhouette, Cloud, Sign, paperTex, useNumTex, ctex, font, Blob, RB, Stand, roundRect} from './Kit';
import {Houses, HOUSES, SET43, SET18, SET17, Trees, Ground, Sky, Lights, Wires, wireCurve, Train, Laundry, Bike, Mailbox, Shop, Signal, Substation, DataCenter, ArchiveHouse, CafeHouse, OfficeHouse, University, USStreet, US_HOUSES, usHouseX, skyCols,
  COLS, ROWS, BLK_W, BLK_D, ARCH_AT, CAFE_AT, OFFICE_AT, SUB_AT, DC_AT, UNIV_AT, TRACK_Z, US_Z, STREET_Z, HOME_TAP, POLES, POLE_H} from './Town';
import {Room, RoomState, WIN, DESK, DESK_TOP, PHONE_AT, AKA_AT, RZ0, RX0, RX1} from './Room';
import {makeSegs, SlideLayer, slideCover, slideAt, EndCta} from './Slides';
import {Shiori, POSE, mixPose, HumanArm} from './Shiori';
import {LIB, LAB, ARCH_IN, CAFE_IN, OFFICE_IN, TRAIN_IN, Library, Lab, Stairs, Exam, EXAM_AT, Gauges, GAUGE_AT, Notebook, ArchiveInside, DRAWER_AT, Cafe, Office, TrainSeat, AnswerCard} from './Inside';

export const FPS = 30;
type Z = 'room' | 'town' | 'lib' | 'lab' | 'arch' | 'cafe' | 'office' | 'train';
type CamF = (k: number, t: number) => {p: V3; l: V3; fov?: number};
type Shot = {id: string; at: number; z: Z; cam: CamF};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
// ---- 説明パートと演出パート（KOH 2026-12-21「3Dを見せびらかす動画ではなく、情報を届ける解説動画」）----
// 演出パート：章の頭・場所の転換・感情の山場だけ。カメラの寄り・引き・回り込み・窓や扉を抜ける移動はここに集める。
const EXPRESS = new Set(['top', 'wire', 'toWin', 'outWin', 'townWide', 'trainRun', 'slide', 'univ', 'libGap', 'labIn', 'winGlass', 'bikeGo', 'archDoor', 'pileLow', 'lookUp', 'eveStreet', 'nightAka', 'nightOut', 'dawn', 'open', 'exit']);
// 説明パート：カメラは固定。構図はその画角の動きの終わり（寄った所）か、FIX の位置。画の変化は物と情報の変化で作る。
// 動くものを追う画角（電車・自転車）は、画角の真ん中の時刻で止めた位置から撮る。
const FIX: Record<string, number> = {fridge: 0.35, street: 0.5, usFlags: 0.55, japan: 0.6, shadows: 0.5, us82: 0.6, plates: 0.5, dotsTop: 0.5, examTop: 0.5, cards3: 0.5, libLine: 0.5, pull: 0.5};
// 同じ物を説明し続ける画角は、同じ構図に固定する（カットで角度を変えず、物の変化だけで見せる）
const SAME: Record<string, string> = {reflect: 'nightRoom', always: 'lit43', never: 'lit43', examL: 'examSmall', examR: 'examSmall', knob: 'gauges', needle: 'gauges', persuade: 'pull'};
// 札・ラベルが字幕にかからないよう、見る点を下げる（物が画面の上へ上がる）
const LOOK: Record<string, V3> = {libSlot: [0, -0.3, 0], drawer1: [0, -0.6, 0], drawer2: [0, -0.6, 0], drawer3: [0, -0.6, 0], gauges: [0, -0.35, 0]};
const stillCam = (sh: {id: string; at: number; cam: (k: number, t: number) => {p: V3; l: V3; fov?: number}}, nextAt: number, k: number, all?: {id: string; at: number; cam: (k: number, t: number) => {p: V3; l: V3; fov?: number}}[]) => {
  const src = (SAME[sh.id] && all?.find((q) => q.id === SAME[sh.id])) || sh;
  const b0 = src.cam(FIX[src.id] ?? 1, (sh.at + nextAt) / 2);
  const o = LOOK[src.id] ?? [0, 0, 0];
  const b = {p: b0.p, l: [b0.l[0] + o[0], b0.l[1] + o[1], b0.l[2] + o[2]] as V3, fov: b0.fov};
  const push = 1.04 - 0.04 * sm(k); // 距離の4%だけ、ごく緩く寄る
  const p: V3 = [b.l[0] + (b.p[0] - b.l[0]) * push, b.l[1] + (b.p[1] - b.l[1]) * push, b.l[2] + (b.p[2] - b.l[2]) * push];
  return {p, l: b.l, fov: b.fov};
};
// 長いショット（5.5秒超）は約4秒ごとに画角を変える：同じ対象を、回り込んだ角度・寄った距離で撮り直す
const KEEP_LONG = new Set(['winGlass', 'carry']);
const splitCam = (sh: {id: string; at: number; z: string; cam: (k: number, t: number) => {p: V3; l: V3; fov?: number}}, nextAt: number, t: number, k: number) => {
  const base = sh.cam(k, t);
  const d = nextAt - sh.at;
  if (d <= 5.5 || KEEP_LONG.has(sh.id)) return base;
  const n = Math.ceil(d / 4.4);
  const j = Math.min(n - 1, Math.floor(((t - sh.at) / d) * n));
  if (j === 0) return base;
  const ang = j % 2 ? 0.42 : -0.38, dist = j % 2 ? 0.74 : 1.12, dy = j % 2 ? -0.08 : 0.12;
  const v = [base.p[0] - base.l[0], base.p[1] - base.l[1], base.p[2] - base.l[2]];
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const r = Math.hypot(v[0], v[1], v[2]);
  let p: V3 = [base.l[0] + (v[0] * ca + v[2] * sa) * dist, base.l[1] + v[1] * dist + dy * r, base.l[2] + (-v[0] * sa + v[2] * ca) * dist];
  if (sh.z === 'room' && Math.abs(base.p[0]) < 3.2 && Math.abs(base.p[2]) < 2.5) p = [Math.max(-3.0, Math.min(3.0, p[0])), Math.max(0.35, Math.min(2.5, p[1])), Math.max(-2.3, Math.min(2.3, p[2]))];
  else p = [p[0], Math.max(base.l[1] + 0.2, p[1], 0.5), p[2]];
  return {p, l: base.l, fov: base.fov};
};
const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// 動きの緩急：止まらずに少しだけ緩める（カットの頭と尻で動きが死なない）
const ek = (k: number) => 0.55 * k + 0.45 * sm(k);
// カメラの型
const dolly = (p0: V3, p1: V3, l0: V3, l1: V3 = l0, fov = 40, fov1 = fov): CamF => (k) => ({p: L3(p0, p1, ek(k)), l: L3(l0, l1, ek(k)), fov: lerp(fov, fov1, ek(k))});
const orbit = (c: V3, r: number, h: number, a0: number, a1: number, fov = 40, r1 = r, h1 = h, lift = 0): CamF => (k) => {
  const e = ek(k), a = lerp(a0, a1, e), rr = lerp(r, r1, e);
  return {p: [c[0] + Math.sin(a) * rr, c[1] + lerp(h, h1, e), c[2] + Math.cos(a) * rr], l: [c[0], c[1] + lift, c[2]], fov};
};
const path = (ps: V3[], ls: V3[], fov = 40, fov1 = fov, lin = false): CamF => {
  const cp = new THREE.CatmullRomCurve3(ps.map((p) => new THREE.Vector3(...p)));
  const cl2 = new THREE.CatmullRomCurve3(ls.map((p) => new THREE.Vector3(...p)));
  return (k) => {
    const e = lin ? k : ek(k);
    const a = cp.getPointAt(Math.min(1, Math.max(0, e))), b = cl2.getPointAt(Math.min(1, Math.max(0, e)));
    return {p: [a.x, a.y, a.z], l: [b.x, b.y, b.z], fov: lerp(fov, fov1, e)};
  };
};
const top = (c: V3, h0: number, h1: number, r0: number, r1: number, fov = 45): CamF => (k) => {
  const e = ek(k), r = lerp(r0, r1, e);
  return {p: [c[0] + Math.sin(r) * 0.02, c[1] + lerp(h0, h1, e), c[2] + Math.cos(r) * 0.02], l: c, fov};
};

// 字幕：読みの文字を表示の文字に戻す
const SUB = (s: string) => s
  .replace(/オープンエーアイ/g, 'OpenAI').replace(/エーアイ/g, 'AI').replace(/ユーガブ/g, 'YouGov').replace(/プリーズ/g, 'please').replace(/サンキュー/g, 'thank you')
  .replace(/ジーピーティー・フォーオー/g, 'GPT-4o').replace(/マイクロソフト/g, 'Microsoft').replace(/コパイロット/g, 'Copilot').replace(/アンソロピック/g, 'Anthropic').replace(/クロード/g, 'Claude')
  .replace('ひとつ目', '1つ目').replace('ふたつ目', '2つ目').replace('みっつ目', '3つ目');
const MAXC = 22;
const splitLong = (x: string): string[] => {
  if (x.length <= MAXC + 2) return [x];
  const mid = x.length / 2;
  let best = -1;
  for (let i = 4; i < x.length - 4; i++) if ('はがをにでとものへ'.includes(x[i]) && !/[ァ-ヴー・]/.test(x[i - 1]) && (best < 0 || Math.abs(i + 1 - mid) < Math.abs(best - mid))) best = i + 1;
  if (best < 0) best = Math.round(mid);
  return [...splitLong(x.slice(0, best)), ...splitLong(x.slice(best))];
};
const phrases = (text: string): {x: string; i0: number}[] => {
  const out: {x: string; i0: number}[] = [];
  let pos = 0;
  for (const sent of text.split(/(?<=。)/)) {
    const segs = sent.split(/(?<=、)/).filter((z) => z.length);
    let buf = '', b0 = pos;
    for (const sg of segs) {
      if (buf && SUB(buf + sg).replace(/[、。]$/, '').length > MAXC && sg.replace(/[、。]$/, '').length > 4) {
        let q = b0;
        for (const z of splitLong(buf)) { out.push({x: z, i0: q}); q += z.length; }
        b0 += buf.length; buf = '';
      }
      buf += sg;
    }
    if (buf) { let q = b0; for (const z of splitLong(buf)) { out.push({x: z, i0: q}); q += z.length; } }
    pos += sent.length;
  }
  return out;
};
const HI = /([0-9][0-9.,]*(?:万|千)?[0-9]*(?:パーセント|%|か国|人|問|段階|回|つ)?)/;
const hiParts = (x: string) => x.split(HI).filter((z) => z).map((z) => ({x: z, hi: /^[0-9]/.test(z)}));

export const Thanks: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean; clean?: boolean; vert?: number; dx?: number}> = ({lines, chars, total, lint, clean, vert, dx}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cue = cueOf(chars);
  const S = (n: number) => (lines[n - 1] ? lines[n - 1].start : 999);
  const E = (n: number) => (lines[n - 1] ? lines[n - 1].start + lines[n - 1].dur : 999);
  const c = (n: number, w: string, nth = 0) => cue(n, w, nth);

  // ---- 字幕 ----
  const subs = useMemo(() => {
    const out: {s: number; e: number; x: string}[] = [];
    lines.forEach((ln, li) => {
      const ch = chars[li];
      const ph = phrases(ln.text);
      const nextLine = li + 1 < lines.length ? lines[li + 1].start - 0.05 : ln.start + ln.dur + 0.6;
      const at = (i0: number) => (ch && ch.t[i0] !== undefined ? ch.t[i0] - 0.12 : ln.start + (ln.dur * i0) / ln.text.length);
      ph.forEach((q, k) => {
        const e = k + 1 < ph.length ? at(ph[k + 1].i0) : Math.min(ln.start + ln.dur + 0.35, nextLine);
        out.push({s: at(q.i0), e, x: SUB(q.x).replace(/[、。]+$/, '')});
      });
    });
    return out;
  }, [lines, chars]);

  // ---- 時間帯（0朝 1昼 2夕 3夜 4夜明け前 5朝） ----
  const tod = ip(t, [0, E(11), S(12) + 1, E(15), S(16) + 2, E(21), S(22) + 1.5, E(23) - 3, S(24) + 2, E(24), S(25) + 1], [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5]);
  const todSky = tod >= 4 ? tod : tod;
  const night = cl(ip(tod, [2, 3, 3.6, 4, 4.6], [0, 1, 1, 0.75, 0]));

  // ---- ブロックの数と回数の札 ----
  const counter = t < S(4) ? '1' : t < S(12) ? '10' : t < S(16) ? '100' : '1000';
  const flipAt = [S(4), S(12), S(16)];
  const counterFlip = Math.max(...flipAt.map((a) => ip(t, [a - 0.2, a + 0.6], [0, 1]) * (t < a + 0.6 ? 1 : 0)));

  // ---- 区画とショット ----
  const k1ari = c(1, 'ありがとう');
  const WA = S(6) - 0.2, WB = c(6, '数千万ドル') + 0.3, BA = S(14) - 0.4, BB = c(14, 'ひとつ目') - 1.0;
  const shots: Shot[] = useMemo(() => {
    const desk: V3 = [DESK.x, DESK_TOP, DESK.z];
    const aka: V3 = [AKA_AT[0], AKA_AT[1] + 0.27, AKA_AT[2]];
    const winC: V3 = [WIN.x, (WIN.y0 + WIN.y1) / 2, RZ0];
    const town: V3 = [0, 0, -52];
    const exam: V3 = EXAM_AT;
    return [
      // 1 朝の台所
      {id: 'top', at: 0, z: 'room', cam: (k) => ({p: [lerp(-0.6, 0.4, ek(k)), 2.55, lerp(-0.2, -0.9, ek(k))], l: [lerp(-1.2, 0.5, ek(k)), 0.6, lerp(-0.5, -1.35, ek(k))], fov: 62})},
      {id: 'fridge', at: c(1, '冷蔵庫') - 0.3, z: 'room', cam: dolly([-1.4, 1.35, 1.2], [-1.9, 1.25, -0.6], [-2.9, 0.95, 0.3], [-2.7, 1.0, -1.7], 50)},
      {id: 'steam', at: c(1, '答え') - 0.4, z: 'room', cam: dolly([1.75, 0.95, -0.95], [1.35, 0.9, -0.92], [1.45, 0.85, -1.45], [0.75, 0.76, -1.38], 36)},
      {id: 'type', at: k1ari - 1.6, z: 'room', cam: dolly([1.05, 1.15, -0.5], [0.9, 1.05, -0.7], [0.75, 0.75, -1.4], [0.9, 0.75, -1.6], 34)},
      // 2 その一言はどこへ
      {id: 'low', at: S(2) - 0.2, z: 'room', cam: dolly([1.45, 0.79, -1.2], [1.25, 0.8, -1.25], [1.05, 0.86, -1.75], [1.0, 0.95, -1.9], 42)},
      {id: 'aka', at: c(2, 'エーアイの中') - 0.3, z: 'room', cam: orbit(aka, 0.85, 0.1, 0.9, -0.3, 38)},
      {id: 'wire', at: c(2, '電気代') - 0.3, z: 'room', cam: dolly([0.95, 1.35, -1.6], [0.95, 1.5, -2.15], [1.4, 2.4, -6], [3.5, 4.6, -10], 44)},
      {id: 'hand', at: c(2, '言った人') - 0.4, z: 'room', cam: dolly([2.0, 1.2, 0.6], [1.6, 1.1, 0.2], [0.8, 0.6, -1.2], [0.7, 0.5, -1.3], 44)},
      // 3 結論と約束
      {id: 'counter1', at: S(3) - 0.2, z: 'room', cam: dolly([-0.7, 1.6, -0.6], [-1.2, 1.7, -1.3], [-1.65, 1.75, -2.5], [-1.65, 1.78, -2.5], 36)},
      {id: 'blockAka', at: c(3, '1回') - 0.3, z: 'room', cam: orbit([0.62, 0.8, -1.8], 0.75, 0.25, 0.4, -0.25, 40)},
      {id: 'toWin', at: c(3, 'でも繰り返す') - 0.4, z: 'room', cam: path([[0.9, 1.4, 0.8], [0.9, 1.5, -0.8], [0.9, 1.55, -2.1]], [[0.9, 1.5, -2.5], [0.9, 1.55, -3], [0.9, 1.8, -8]], 48, 52)},
      {id: 'outWin', at: c(3, '答えよりも') - 0.3, z: 'town', cam: path([[0.9, 1.55, -2.3], [0.9, 2.6, -4.5], [3, 9, -10], [6, 22, -14]], [[0.9, 1.8, -8], [1, 3, -14], [4, 3, -30], [4, 0, -46]], 52, 50)},
      // 4 みんな言っている
      {id: 'townWide', at: S(4) - 0.2, z: 'town', cam: dolly([10, 38, 2], [-6, 42, -6], [2, 0, -44], [0, 0, -52], 50)},
      {id: 'plates', at: c(4, '17か国') - 0.4, z: 'town', cam: top([0, 0, -56], 120, 112, 0.0, 0.35, 58)},
      {id: 'street', at: c(4, '1万2000人') - 0.4, z: 'town', cam: dolly([-40, 2.0, -9], [-18, 2.2, -9], [-30, 1.4, -20], [-8, 1.6, -21], 46)},
      {id: 'lit43', at: c(4, '43パーセント') - 0.6, z: 'town', cam: dolly([0, 13, 8], [0, 13, 8], [0, 2.5, -42], [0, 2.5, -42], 52)},
      {id: 'always', at: c(4, 'いつも') - 0.3, z: 'town', cam: orbit([0, 3, -46], 34, 12, -0.5, 0.0, 44)},
      {id: 'never', at: c(4, '言わない') - 0.3, z: 'town', cam: dolly([42, 9, -30], [52, 8, -36], [30, 3, -60], [36, 3, -70], 44)},
      {id: 'japan', at: c(4, '日本は') - 0.3, z: 'town', cam: (k, tt) => ({p: [lerp(-40, -16, ek(k)), 5.5, TRACK_Z - 11], l: [lerp(-40, -16, ek(k)) + 8, 2.5, TRACK_Z + 2], fov: 48})},
      // 5 米国の別の調査
      {id: 'trainRun', at: S(5) - 0.2, z: 'town', cam: (k, tt) => ({p: [trainX(tt) - 20, 6.5, TRACK_Z - 15], l: [trainX(tt) - 16, 2.4, TRACK_Z], fov: 46})},
      {id: 'usFlags', at: c(5, '67パーセント') - 0.4, z: 'town', cam: dolly([-30, 4.6, US_Z + 15], [8, 5.2, US_Z + 15], [-14, 1.6, US_Z - 1], [24, 2.0, US_Z - 2], 46)},
      {id: 'us82', at: c(5, '82パーセント') - 0.4, z: 'town', cam: dolly([70, 12, US_Z + 24], [50, 14, US_Z + 28], [40, 2, US_Z - 4], [30, 2, US_Z - 4], 46)},
      {id: 'us12', at: c(5, '12パーセント') - 0.4, z: 'town', cam: dolly([usHouseX(6) + 1, 2.4, US_Z + 9.5], [usHouseX(6) + 1, 2.4, US_Z + 9.5], [usHouseX(6) - 1.3, 1.6, US_Z], [usHouseX(6) - 1.3, 1.6, US_Z], 46)},
      // 6 電気代（ブロックが電線を滑る）
      {id: 'tap', at: S(6) - 0.3, z: 'town', cam: dolly([4.5, 2.6, -5], [4.0, 3.8, -7], [2.2, 3.0, -2.8], [5, 6.4, -10], 46)},
      {id: 'slide', at: c(6, 'プリーズ') - 0.2, z: 'town', cam: (k, tt) => { const b = blockOnWire(tt, WA, WB); return {p: [b[0] + 3, b[1] + 1.6, b[2] + 6], l: [b[0] - 1.5, b[1] - 0.2, b[2] - 1], fov: 44}; }},
      {id: 'subst', at: c(6, '数千万ドル') - 0.5, z: 'town', cam: orbit(add(SUB_AT, [0, 2, 0]), 22, 9, 0.9, 0.35, 46)},
      {id: 'meter', at: c(6, 'ただし') - 0.4, z: 'town', cam: dolly(add(DC_AT, [10, 3.8, 14]), add(DC_AT, [7.5, 3.6, 9.5]), add(DC_AT, [4, 3, 6]), add(DC_AT, [6.5, 3.4, 6]), 42)},
      {id: 'coins', at: c(6, '金額を事実') - 0.4, z: 'town', cam: orbit(add(DC_AT, [-12, 2.5, 10]), 8, 2.5, 0.2, -0.5, 44)},
      // 7 直接の研究がない（大学→図書館）
      {id: 'univ', at: S(7) - 0.2, z: 'town', cam: dolly(add(UNIV_AT, [-26, 14, 44]), add(UNIV_AT, [-4, 8, 26]), add(UNIV_AT, [0, 10, 0]), add(UNIV_AT, [0, 8, 6]), 46)},
      {id: 'libGap', at: c(7, '何百回') - 0.5, z: 'lib', cam: path([add(LIB, [0, 1.7, 8]), add(LIB, [0, 1.7, 4.2]), add(LIB, [1.6, 1.8, 3.2])], [add(LIB, [0, 1.6, 0]), add(LIB, [1.2, 1.7, 0]), add(LIB, [3.8, 1.8, 2])], 50)},
      {id: 'libSlot', at: c(7, 'それを直接') - 0.4, z: 'lib', cam: dolly(add(LIB, [2.4, 1.9, 4.2]), add(LIB, [3.4, 1.85, 3.5]), add(LIB, [3.8, 1.75, 2.1]), add(LIB, [3.8, 1.75, 2.1]), 40)},
      {id: 'libPile', at: c(7, 'だから今日は') - 0.4, z: 'lib', cam: orbit(add(LIB, [0.3, 0.85, 3.8]), 1.9, 0.9, 1.0, 0.3, 42)},
      {id: 'libLine', at: c(7, 'どこまで') - 0.3, z: 'lib', cam: top(add(LIB, [-0.2, 0.8, 3.8]), 2.4, 2.0, 0.2, -0.2, 50)},
      // 8 礼儀の8段階（階段）
      {id: 'labIn', at: S(8) - 0.2, z: 'lab', cam: dolly(add(LAB, [-1, 4.0, 7.5]), add(LAB, [-3.5, 2.8, 4.6]), add(LAB, [-2, 1.2, -3]), add(LAB, [-5, 1.2, -2]), 50)},
      {id: 'labLang', at: c(8, '英語') - 0.4, z: 'lab', cam: dolly(add(LAB, [-0.5, 1.4, 3.8]), add(LAB, [-1.8, 1.7, 2.6]), add(LAB, [-1.2, 0.8, 5.2]), add(LAB, [-5, 2.0, -6]), 46)},
      {id: 'stairsUp', at: c(8, '8段階') - 0.4, z: 'lab', cam: orbit(add(LAB, [-5, 1.0, -2]), 5.4, 1.0, -0.45, 0.2, 46)},
      {id: 'rude', at: c(8, '失礼な') - 0.4, z: 'lab', cam: dolly(add(LAB, [-9.6, 0.7, 1.4]), add(LAB, [-8.9, 0.8, 0.9]), add(LAB, [-7.0, 0.8, -2]), add(LAB, [-6.9, 0.7, -2]), 44)},
      {id: 'polite', at: c(8, 'けれど') - 0.3, z: 'lab', cam: dolly(add(LAB, [-0.6, 2.4, 2.4]), add(LAB, [-1.4, 2.6, 1.8]), add(LAB, [-3.4, 1.6, -2]), add(LAB, [-4.2, 1.6, -2]), 46)},
      // 9 試験のカード
      {id: 'examTop', at: S(9) - 0.2, z: 'lab', cam: top(add(exam, [0, 0, 0]), 4.2, 3.6, 0.0, 0.25, 52)},
      {id: 'examL', at: c(9, 'とても丁寧') - 0.4, z: 'lab', cam: dolly(add(exam, [-2.4, 1.3, 2.6]), add(exam, [-1.8, 1.15, 2.1]), add(exam, [-1.35, 0.25, -0.3]), add(exam, [-1.35, 0.3, -0.4]), 44)},
      {id: 'examR', at: c(9, 'とても失礼') - 0.4, z: 'lab', cam: dolly(add(exam, [2.4, 1.3, 2.6]), add(exam, [1.8, 1.15, 2.1]), add(exam, [1.35, 0.25, -0.3]), add(exam, [1.35, 0.3, -0.4]), 44)},
      {id: 'exam2', at: c(9, 'ただし') - 0.4, z: 'lab', cam: dolly(add(exam, [1.4, 1.6, 1.9]), add(exam, [1.4, 1.35, 1.5]), add(exam, [1.35, 0.2, -0.1]), add(exam, [1.35, 0.2, -0.1]), 42)},
      {id: 'examSmall', at: c(9, '小さな研究') - 0.3, z: 'lab', cam: dolly(add(exam, [0, 2.1, 2.9]), add(exam, [0, 2.1, 2.9]), add(exam, [0, 0.1, -0.55]), add(exam, [0, 0.1, -0.55]), 50)},
      // 10 3つのモデルの計器
      {id: 'gauges', at: S(10) - 0.2, z: 'lab', cam: dolly(add(GAUGE_AT, [-3.5, 2.6, 6.5]), add(GAUGE_AT, [0, 2.4, 5.2]), add(GAUGE_AT, [0, 2.2, 0]), add(GAUGE_AT, [0, 2.2, 0]), 46)},
      {id: 'knob', at: c(10, '課題をまとめる') - 0.4, z: 'lab', cam: dolly(add(GAUGE_AT, [1.8, 2.2, 4.4]), add(GAUGE_AT, [1.0, 2.0, 3.8]), add(GAUGE_AT, [0, 0.9, 1.4]), add(GAUGE_AT, [0, 2.2, 0]), 46)},
      {id: 'needle', at: c(10, '残った差') - 0.4, z: 'lab', cam: dolly(add(GAUGE_AT, [3.6, 2.6, 3.6]), add(GAUGE_AT, [2.9, 2.6, 3.1]), add(GAUGE_AT, [1.6, 2.4, 0]), add(GAUGE_AT, [1.9, 2.5, 0]), 42)},
      // 11 魔法ではない → 指示のはっきりさ（部屋の窓ガラス越し）
      {id: 'winGlass', at: S(11) - 0.2, z: 'town', cam: dolly([WIN.x + 0.6, 1.7, RZ0 - 2.4], [WIN.x + 0.1, 1.6, RZ0 - 1.3], [WIN.x, 1.4, RZ0], [WIN.x, 1.45, RZ0 + 1], 42)},
      {id: 'notes', at: c(11, '何を') - 0.4, z: 'room', cam: dolly([WIN.x - 0.3, 1.55, -1.1], [WIN.x + 0.2, 1.6, -1.4], [WIN.x, 1.6, RZ0], [WIN.x, 1.6, RZ0], 44)},
      {id: 'notesWide', at: c(11, 'そちらの方が') - 0.4, z: 'room', cam: orbit([WIN.x, 1.2, -1.8], 2.3, 0.5, -0.6, 0.1, 46)},
      // 12 口調は返ってくる（昼）
      {id: 'counter100', at: S(12) - 0.2, z: 'room', cam: dolly([-0.4, 1.7, -0.4], [-1.1, 1.8, -1.2], [-1.65, 1.78, -2.5], [-1.4, 1.6, -2.5], 38)},
      {id: 'phoneReply', at: c(12, '口調は返って') - 0.4, z: 'room', cam: dolly([0.8, 1.15, -0.95], [0.75, 1.05, -1.2], [0.75, 0.75, -1.38], [0.75, 0.75, -1.4], 34)},
      {id: 'cafeOut', at: c(12, 'マイクロソフト') - 0.4, z: 'town', cam: dolly(add(CAFE_AT, [-9, 2.4, 14]), add(CAFE_AT, [-3, 2.0, 11]), add(CAFE_AT, [0, 1.6, 3]), add(CAFE_AT, [2, 1.6, 3]), 46)},
      {id: 'noteTop', at: c(12, '礼儀を感知') - 0.4, z: 'room', cam: orbit([-0.4, 0.76, -1.5], 0.95, 0.55, -0.7, -0.25, 44)},
      // 13 続きを書いている
      {id: 'noteSoft', at: S(13) - 0.2, z: 'room', cam: dolly([-0.75, 0.98, -1.1], [-0.6, 0.9, -1.15], [-0.45, 0.76, -1.55], [-0.4, 0.76, -1.55], 38)},
      {id: 'noteSoft2', at: c(13, '優しい会話') - 0.4, z: 'room', cam: orbit([-0.48, 0.76, -1.55], 0.42, 0.18, -0.6, 0.0, 40)},
      {id: 'noteRough', at: c(13, '怒鳴り合い') - 0.4, z: 'room', cam: dolly([0.05, 0.95, -1.15], [-0.1, 0.88, -1.2], [-0.25, 0.76, -1.55], [-0.2, 0.76, -1.55], 38)},
      // 14 引き出し3つ（自転車便で記録庫へ）
      {id: 'bikeGo', at: S(14) - 0.2, z: 'town', cam: dolly(add(ARCH_AT, [-8, 3.4, 30]), add(ARCH_AT, [-2, 2.2, 15]), add(ARCH_AT, [0, 2.4, 0]), add(ARCH_AT, [0, 2.0, 0]), 46)},
      {id: 'archDoor', at: c(14, 'ひとつ目') - 1.6, z: 'town', cam: dolly(add(ARCH_AT, [-2, 2.2, 15]), add(ARCH_AT, [0, 2.0, 7.4]), add(ARCH_AT, [0, 2.0, 5]), add(ARCH_AT, [0, 1.8, 0]), 46, 56)},
      {id: 'drawer1', at: c(14, 'ひとつ目') - 0.2, z: 'arch', cam: dolly(add(DRAWER_AT, [-2.6, 2.4, 4.2]), add(DRAWER_AT, [-2.2, 2.2, 3.4]), add(DRAWER_AT, [-2.1, 1.0, 0.6]), add(DRAWER_AT, [-2.1, 1.2, 0.8]), 42)},
      {id: 'drawer2', at: c(14, 'ふたつ目') - 0.3, z: 'arch', cam: dolly(add(DRAWER_AT, [-0.8, 2.6, 3.4]), add(DRAWER_AT, [0.2, 2.6, 3.2]), add(DRAWER_AT, [0, 1.1, 0.8]), add(DRAWER_AT, [0.1, 1.2, 0.9]), 42)},
      {id: 'drawer3', at: c(14, 'みっつ目') - 0.3, z: 'arch', cam: dolly(add(DRAWER_AT, [3.8, 2.5, 3.6]), add(DRAWER_AT, [3.2, 2.3, 3.0]), add(DRAWER_AT, [2.1, 1.1, 0.9]), add(DRAWER_AT, [2.1, 1.3, 0.8]), 42)},
      // 15 その場で育っているわけではない
      {id: 'switch', at: S(15) - 0.2, z: 'arch', cam: dolly(add(DRAWER_AT, [0.6, 2.4, 3.2]), add(DRAWER_AT, [1.3, 2.2, 2.7]), add(DRAWER_AT, [2.1, 1.6, 0.3]), add(DRAWER_AT, [2.1, 1.65, 0.3]), 34)},
      {id: 'drawerAll', at: c(15, 'つまり') - 0.4, z: 'arch', cam: orbit(add(DRAWER_AT, [0, 1, 0.6]), 6.2, 2.2, -0.4, 0.3, 46)},
      {id: 'carry', at: c(15, '育つとしたら') - 0.4, z: 'arch', cam: dolly(add(DRAWER_AT, [1.0, 2.4, 4.2]), add(DRAWER_AT, [3.4, 2.6, 3.6]), add(DRAWER_AT, [2.1, 1.2, 0.5]), add(DRAWER_AT, [4.6, 1.0, -1.2]), 44)},
      // 16 優しい空気の落とし穴（夕方）
      {id: 'pileLow', at: S(16) - 0.2, z: 'room', cam: dolly([0.4, 0.9, -1.0], [0.8, 0.82, -1.15], [WIN.x, 1.4, RZ0], [WIN.x, 1.7, RZ0], 46)},
      {id: 'plates5', at: c(16, 'アンソロピック') - 0.4, z: 'room', cam: orbit([CMP[0], CMP[1], CMP[2]], 1.15, 0.75, -1.6, -0.9, 44)},
      {id: 'pull', at: c(16, 'ユーザーの') - 0.4, z: 'room', cam: top([CMP[0], CMP[1], CMP[2]], 1.1, 0.95, 0.3, 0.6, 50)},
      {id: 'persuade', at: c(16, '正しい回答') - 0.4, z: 'room', cam: dolly([CMP[0] - 0.9, CMP[1] + 0.35, CMP[2] + 0.4], [CMP[0] - 0.7, CMP[1] + 0.3, CMP[2] + 0.2], [CMP[0] + 0.1, CMP[1], CMP[2]], [CMP[0] + 0.2, CMP[1], CMP[2]], 40)},
      // 17 感謝の効果ではない／窓が狭くなる（外から）
      {id: 'pileOut', at: S(17) - 0.2, z: 'town', cam: dolly([WIN.x + 1.6, 2.2, RZ0 - 4.6], [WIN.x + 0.6, 1.9, RZ0 - 3.0], [WIN.x, 1.5, RZ0], [WIN.x, 1.5, RZ0], 42)},
      {id: 'pileGrow', at: c(17, 'ただ') - 0.3, z: 'room', cam: dolly([2.0, 1.4, -0.6], [1.6, 1.45, -1.0], [WIN.x, 1.5, RZ0], [WIN.x - 0.2, 1.55, RZ0], 44)},
      // 18 部屋は温かい、けれど
      {id: 'lookUp', at: S(18) - 0.2, z: 'room', cam: dolly([2.3, 0.3, -1.45], [2.2, 0.35, -1.7], [WIN.x + 0.3, 1.5, RZ0], [WIN.x, 1.9, RZ0], 54)},
      {id: 'birdOut', at: c(18, 'ありがとうが') - 0.4, z: 'town', cam: dolly([WIN.x + 1.8, 1.4, RZ0 - 2.6], [WIN.x + 1.0, 1.3, RZ0 - 1.8], [WIN.x, 1.2, RZ0], [WIN.x - 0.2, 1.2, RZ0], 40)},
      {id: 'gap', at: c(18, '疑う言葉') - 0.4, z: 'room', cam: dolly([HOLE[0] + 0.5, HOLE[1] + 0.25, -1.3], [HOLE[0] + 0.25, HOLE[1] + 0.12, -1.6], [HOLE[0], HOLE[1] + 0.06, RZ0], [HOLE[0], HOLE[1] + 0.06, RZ0], 40)},
      // 19 人間の側（町へ出て、カフェ・仕事場・電車）
      {id: 'eveStreet', at: S(19) - 0.2, z: 'town', cam: dolly([-2, 3.4, STREET_Z + 1.5], [-14, 3.0, STREET_Z + 0.5], [-30, 1.6, STREET_Z - 10], [-32, 1.6, STREET_Z - 12], 48)},
      {id: 'cafe', at: c(19, '静岡大学') - 0.4, z: 'cafe', cam: dolly(add(CAFE_IN, [1.6, 1.6, 2.6]), add(CAFE_IN, [0.8, 1.35, 1.6]), add(CAFE_IN, [0.1, 0.8, 0.1]), add(CAFE_IN, [0.2, 0.9, 0]), 44)},
      {id: 'cafeStar', at: c(19, '努力した') - 0.4, z: 'cafe', cam: dolly(add(CAFE_IN, [1.3, 1.35, 0.9]), add(CAFE_IN, [1.0, 1.25, 0.6]), add(CAFE_IN, [0.55, 1.15, -0.2]), add(CAFE_IN, [0.55, 1.15, -0.2]), 36)},
      {id: 'office', at: c(19, 'また使いたい') - 0.4, z: 'office', cam: dolly(add(OFFICE_IN, [-1.4, 1.5, 2.0]), add(OFFICE_IN, [-0.7, 1.3, 1.4]), add(OFFICE_IN, [0, 0.9, -0.1]), add(OFFICE_IN, [0.3, 1.0, -0.2]), 44)},
      // 20 見え方が変わった
      {id: 'train', at: S(20) - 0.2, z: 'train', cam: dolly(add(TRAIN_IN, [1.6, 1.4, 1.6]), add(TRAIN_IN, [0.6, 1.3, 1.2]), add(TRAIN_IN, [0, 0.9, -0.7]), add(TRAIN_IN, [0.2, 1.0, -0.9]), 46)},
      {id: 'flip', at: c(20, '答えの見え方') - 0.6, z: 'train', cam: dolly(add(TRAIN_IN, [1.4, 1.55, 0.2]), add(TRAIN_IN, [1.2, 1.5, -0.1]), add(TRAIN_IN, [1.0, 1.5, -1.2]), add(TRAIN_IN, [1.0, 1.5, -1.2]), 36)},
      {id: 'trust', at: c(20, '信頼') - 0.4, z: 'town', cam: (k, tt) => ({p: [trainX(tt) - 8, 3.4, TRACK_Z + 11], l: [trainX(tt) - 14, 2.4, TRACK_Z], fov: 46})},
      // 21 5つの研究・2019人
      {id: 'dots', at: S(21) - 0.2, z: 'town', cam: dolly([-20, 26, 6], [0, 30, 2], [-4, 0, -40], [4, 0, -48], 50)},
      {id: 'dotsTop', at: c(21, '5つの研究') - 0.4, z: 'town', cam: top([0, 0, -56], 125, 118, 0.2, 0.5, 58)},
      {id: 'shadows', at: c(21, 'これは') - 0.4, z: 'town', cam: dolly([-14, 2.2, STREET_Z - 0.5], [2, 2.4, STREET_Z - 0.8], [-8, 1.8, -14.5], [8, 1.9, -14.5], 50)},
      // 22 喜んでいるのか（夜の部屋）
      {id: 'nightAka', at: S(22) - 0.2, z: 'room', cam: orbit(aka, 0.62, 0.1, -0.6, 0.15, 40)},
      {id: 'reflect', at: c(22, '分かりません') - 0.3, z: 'room', cam: dolly([0.45, 1.0, -1.45], [0.38, 0.98, -1.6], aka, aka, 30)},
      {id: 'nightRoom', at: c(22, 'アンソロピック自身') - 0.4, z: 'room', cam: dolly([2.6, 1.9, 1.8], [2.0, 1.7, 1.2], [0.6, 0.9, -1.6], [0.4, 0.9, -1.8], 50)},
      {id: 'nightPhone', at: c(22, '私たちに') - 0.4, z: 'room', cam: dolly([0.85, 1.05, -1.0], [0.8, 0.98, -1.15], [0.75, 0.75, -1.38], [0.72, 0.75, -1.4], 34)},
      // 23 超知能の前夜（夜の町）
      {id: 'nightOut', at: S(23) - 0.2, z: 'town', cam: path([[WIN.x, 1.55, -2.0], [WIN.x, 2.6, -4.0], [2, 14, -6], [4, 22, -2]], [[WIN.x, 1.8, -8], [1, 1.5, -24], [2, 2, -30], [2, 0, -50]], 48, 50)},
      {id: 'nightWide', at: c(23, '超知能') - 0.3, z: 'town', cam: dolly([30, 34, 6], [10, 40, 0], [0, 0, -50], [-4, 0, -54], 50)},
      {id: 'ledger', at: c(23, '報いや罰') - 0.6, z: 'room', cam: dolly([1.8, 1.25, -1.0], [1.6, 1.12, -1.15], [1.55, 0.86, -1.85], [1.55, 0.84, -1.85], 36)},
      {id: 'dawnHint', at: c(23, 'そんな約束') - 0.3, z: 'town', cam: dolly([-10, 14, -8], [-6, 16, -14], [10, 6, -80], [10, 10, -100], 46)},
      // 24 今の習慣が今の判断を作る（夜明け前の町）
      {id: 'dawn', at: S(24) - 0.2, z: 'town', cam: orbit([0, 2, -40], 46, 18, -0.4, 0.15, 48)},
      {id: 'nbBlocks', at: c(24, '感謝だけ') - 0.4, z: 'town', cam: dolly(add(hp(NB1), [-2.4, 1.9, 7.5]), add(hp(NB1), [-1.4, 1.7, 5.2]), add(hp(NB1), [0, 1.45, 0]), add(hp(NB1), [0, 1.45, 0]), 40)},
      {id: 'nbShards', at: c(24, '罵倒だけ') - 0.4, z: 'town', cam: dolly(add(hp(NB2), [2.4, 1.9, 7.5]), add(hp(NB2), [1.4, 1.7, 5.2]), add(hp(NB2), [0, 1.45, 0]), add(hp(NB2), [0, 1.45, 0]), 40)},
      {id: 'both', at: c(24, 'どちらも') - 0.4, z: 'town', cam: dolly(add(hp(NB1), [7, 6, 11]), add(hp(NB1), [7, 10, 21]), add(hp(NB1), [7.6, 1.5, 0]), add(hp(NB1), [7.6, 1.5, 0]), 44)},
      // 25 組み替える（朝の部屋）
      {id: 'rebuild', at: S(25) - 0.2, z: 'room', cam: dolly([0.95, 1.2, 0.8], [0.97, 1.17, 0.75], [1.72, 0.42, -1.5], [1.72, 0.42, -1.5], 40)},
      {id: 'shake', at: S(25) + 3.7, z: 'room', cam: dolly([2.42, 0.82, -1.08], [2.38, 0.8, -1.14], [1.93, 0.68, -2.02], [1.93, 0.68, -2.02], 44)},
      {id: 'push', at: S(25) + 7.2, z: 'room', cam: dolly([2.35, 1.2, -0.85], [2.3, 1.15, -0.95], [1.3, 1.35, -2.6], [1.3, 1.4, -2.6], 48)},
      // 26 3つは同時でいい（窓が開く）
      {id: 'open', at: S(26) - 0.3, z: 'room', cam: dolly([0.9, 1.45, -0.2], [0.9, 1.5, -1.0], [WIN.x, 1.55, RZ0], [WIN.x, 1.6, RZ0 - 1], 48)},
      {id: 'cards', at: c(26, 'でも') - 0.4, z: 'room', cam: dolly([0.3, 1.25, -0.8], [0.6, 1.15, -0.95], [0.9, 0.78, -1.55], [1.0, 0.78, -1.6], 40)},
      {id: 'cards3', at: c(26, 'この3つ') - 0.4, z: 'room', cam: top([0.95, 0.75, -1.55], 1.25, 1.05, -0.3, 0.1, 50)},
      // 27 部屋の形を少しだけ変えている（外へ）
      {id: 'exit', at: S(27) - 0.3, z: 'town', cam: path([[WIN.x, 1.5, -1.2], [WIN.x, 1.55, -2.4], [WIN.x + 1, 3, -6], [4, 10, -12]], [[WIN.x, 1.55, -3], [WIN.x, 2, -8], [3, 3, -20], [4, 2, -40]], 50, 52)},
      {id: 'morningWide', at: c(27, 'けれど') - 0.3, z: 'town', cam: dolly([18, 12, 12], [12, 20, 22], [1, 2, -2], [0, 2, -4], 46)},
      {id: 'end', at: S(28) - 0.3, z: 'town', cam: dolly([12, 20, 22], [8, 26, 30], [0, 2, -4], [0, 1, -10], 46)},
    ] as Shot[];
  }, [chars, lines]);
  if (f === 0 && typeof window !== 'undefined' && (window as any).__dumpShots !== false) console.log('SHOTS ' + JSON.stringify(shots.map((q) => [q.id, +q.at.toFixed(2)])));
  const si = shots.reduce((a, s, i) => (t >= s.at ? i : a), 0);
  const sh = shots[si];
  const nextAt = si + 1 < shots.length ? shots[si + 1].at : total / FPS;
  const k = cl((t - sh.at) / Math.max(0.5, nextAt - sh.at));
  const cam = EXPRESS.has(sh.id) ? sh.cam(k, t) : stillCam(sh, nextAt, k, shots);
  // 解説の⑥⑦（3Dの文脈画）：その画角を固定カメラで見せ、背景の生活の動きは止める（KOH 12/21 20:12）
  const {segs, slides} = useMemo(() => makeSegs(S, c, total / FPS), [lines, chars, total]);
  const cover0 = slideCover(t, segs);
  const curSl = cover0 > 0 ? slideAt(t, slides) : undefined;
  const ctxSh = curSl?.ctx && !clean ? shots.find((q) => q.id === curSl.ctx) : undefined;
  const ctxNext = ctxSh ? shots[shots.indexOf(ctxSh) + 1]?.at ?? total / FPS : 0;
  // 解説の3D窓で、元の画角だと主役が窓に入らないものは、ここで固定の画角を決める
  const CTXCAM: Record<string, {p: V3; l: V3; fov: number}> = {
    conclusion: {p: [1.0, 1.3, -0.1], l: [1.02, 0.84, -1.55], fov: 40},
    continue: {p: [-0.4, 1.42, -0.72], l: [-0.4, 0.76, -1.52], fov: 40},
    models3: {p: add(LAB, [-1.2, 1.9, 7.9]), l: add(LAB, [-1.2, 0.95, 5.0]), fov: 44},
  };
  // 縦（ショート用）：主役が真ん中に入るよう横へずらす量（px）。最後の「根拠は？」は窓辺のしおりのまま見せる
  const VX: Record<string, number> = {type: 620, low: 800};
  const pushSh = shots.find((q) => q.id === 'push');
  const vHold = !!vert && !!pushSh && t >= S(26) - 0.3 && t < S(27) - 0.3;
  const camF = vHold ? pushSh!.cam(1, t) : ctxSh ? (CTXCAM[curSl!.id] ?? stillCam(ctxSh, ctxNext, 1, shots)) : cam;
  const offX = dx ?? (vert ? VX[sh.id] ?? 0 : curSl?.layout === 'split' && ctxSh ? 480 : curSl?.id === 'drawers' && ctxSh ? 300 : 0);
  const bgT = ctxSh ? curSl!.a : t;

  // ---- 物の状態 ----
  const toast = ip(t, [1.6, 2.6], [0, 1]);
  const fridge = ip(t, [c(1, '冷蔵庫'), c(1, '冷蔵庫') + 1.0, c(1, '答え') - 0.6, c(1, '答え')], [0, 1, 1, 0]);
  const block1 = ip(t, [k1ari + 0.1, k1ari + 0.7], [0, 1]);
  // 山場：しおりが窓台に上がって窓を押し開ける（握手のあと、3つの言葉のスライドの前）
  const winOpen = ip(t, [S(25) + 8.0, S(25) + 9.3], [0, 1]);
  const lamp = cl(ip(t, [S(16), S(16) + 3, E(21), S(22) + 1, E(23), S(24) + 2], [0, 0.5, 0.5, 1, 1, 0]));
  // 窓をふさぐブロック：S(16)から積み始めて S(18) でいちばん高く。S(25)で踏み台へ組み替え
  const pileK = ip(t, [S(16), c(17, 'ただ'), E(17)], [0.15, 0.4, 1]);
  const rebuild = ip(t, [S(25) + 0.3, S(25) + 2.6], [0, 1]);
  const rs: RoomState = {t, tod, toast, fridge, winOpen, curtainOpen: 1, counter, counterFlip, lamp, rearrange: rebuild};
  // 町の明かり（割合）
  const k43 = ip(t, [c(4, '43パーセント') - 0.2, c(4, '43パーセント') + 1.6], [0, 1]);
  const k18 = ip(t, [c(4, 'いつも'), c(4, 'いつも') + 1.0], [0, 1]);
  const k17 = ip(t, [c(4, '言わない'), c(4, '言わない') + 1.0], [0, 1]);
  const ratioEnd = ip(t, [E(4) + 0.5, E(4) + 2.0], [1, 0]);
  const promise = ip(t, [c(3, '私たちの疑い方') - 0.5, c(3, '私たちの疑い方') + 2.5], [0, 1]) * ip(t, [S(4), S(4) + 2], [1, 0]);
  const plates = ip(t, [c(4, '17か国') - 0.2, c(4, '17か国') + 1.8], [0, 1]) * ip(t, [c(4, '43パーセント') - 0.5, c(4, '43パーセント') + 0.5], [1, 0.35]) * ratioEnd;
  const dots = ip(t, [S(21) + 0.6, c(21, '5つの研究') + 2.0], [0, 1]) * ip(t, [E(21) + 0.3, E(21) + 1.5], [1, 0]);
  const litF = (i: number) => {
    let L = 0;
    if (night > 0.3) L = Math.max(L, (rnd(i * 13) < 0.7 ? 1 : 0.2) * night);
    if (promise > 0) L = Math.max(L, sm(promise * 3 - rnd(i * 7) * 2));
    if (SET43.has(i)) L = Math.max(L, k43 * ratioEnd);
    if (SET17.has(i)) L = L * (1 - k17 * ratioEnd);
    return L;
  };
  const tintF = (i: number) => (SET18.has(i) && k18 * ratioEnd > 0.5 ? '#ffb347' : SET17.has(i) && k17 * ratioEnd > 0.5 ? '#5f6e8a' : null);
  // 米国の通り
  const usFlag = (i: number) => (i % 3 !== 2 ? ip(t, [c(5, '67パーセント') - 0.4 + (usHouseX(i) + 26) / 70 * 2.6, c(5, '67パーセント') + 0.2 + (usHouseX(i) + 26) / 70 * 2.6], [0, 1]) : 0);
  const usLan = (i: number) => (i % 3 !== 2 && i % 5 !== 4 ? ip(t, [c(5, '82パーセント'), c(5, '82パーセント') + 1.2], [0, 1]) : 0);
  const usBunk = (i: number) => (i === 6 ? ip(t, [c(5, '12パーセント'), c(5, '12パーセント') + 1.6], [0, 1]) : 0);

  const z = ctxSh ? ctxSh.z : sh.z;
  const inRoom = z === 'room';
  const inTown = z === 'town' || z === 'room';
  const sky = skyCols(Math.min(tod, 4.999) >= 5 ? 0 : tod);
  const fogCol = sky[1];

  // ---- 2Dの札 ----
  const tags: {a: number; b: number; x: string}[] = [
    {a: c(4, '2025年'), b: c(4, '日本は') - 0.2, x: 'YouGov（2025年6〜7月）17か国・AI利用者1万2000人超'},
    {a: c(4, '日本は'), b: E(4) + 0.3, x: '日本はこの調査の対象外'},
    {a: S(5) + 0.4, b: E(5) + 0.2, x: '米国の調査・「丁寧に話す人」のうち'},
    {a: c(6, 'サム') - 0.3, b: E(6) + 0.2, x: '本人の投稿（2025年4月）・計算の内訳は未公開'},
    {a: c(8, '早稲田'), b: E(8) + 0.2, x: '早稲田大学・理研（2024）英・中・日／GPT-3.5・GPT-4ほか'},
    {a: c(9, '数学'), b: E(9) + 0.2, x: '選択式50問・GPT-4o・査読前の研究（2025）'},
    {a: S(10) + 0.3, b: E(10) + 0.2, x: '3つのモデル・6分野の課題（2025〜26）'},
    {a: c(12, 'マイクロソフト'), b: E(12) + 0.2, x: '企業（Microsoft）の説明'},
    {a: S(15) + 0.2, b: E(15) + 0.2, x: 'OpenAIの説明・個人向けサービス・設定しだい'},
    {a: c(16, 'アンソロピック'), b: E(16) + 0.2, x: 'Anthropic（2023）人の評価で調整した5つのAI'},
    {a: S(17) + 0.1, b: E(17) + 0.2, x: 'ありがとうの効果を測った研究ではない'},
    {a: c(19, '静岡大学'), b: E(19) + 0.2, x: '静岡大学（2026）感謝／相づち／提案なし の3条件'},
    {a: c(21, '5つの研究'), b: E(21) + 0.2, x: '5研究・計2,019人（2026）人間の感じ方の研究'},
    {a: c(22, 'アンソロピック自身'), b: E(22) + 0.2, x: 'Anthropicの公式の姿勢'},
    {a: S(23) + 0.2, b: E(23) + 0.2, x: 'ここからは たとえ'},
  ];
  if (f === 0 && typeof window !== 'undefined') { console.log('SEGS ' + JSON.stringify(segs)); console.log('SLIDES ' + JSON.stringify(slides.map((x) => [x.id, +x.a.toFixed(2), +x.b.toFixed(2), x.fmt]))); }
  const cover = slideCover(t, segs);
  const hide3D = cover >= 0.999 && !ctxSh && !lint && !clean;
  const kind: string = t < S(4) ? 'たとえ' : t < S(11) ? '記録' : t < S(12) ? 'まとめ' : t < S(18) ? '記録' : t < S(19) ? 'たとえ' : t < S(23) ? '記録' : 'たとえ';

  // 数字の木の札（世界の中）
  const n43 = useNumTex('43b', '言う 43%', '#b07a10', 'rgba(0,0,0,0)', 170);
  const n18 = useNumTex('18b', 'いつも 18%', '#c8641a', 'rgba(0,0,0,0)', 170);
  const n17 = useNumTex('17b', '言わない 17%', '#4f5e7a', 'rgba(0,0,0,0)', 150);
  const n67 = useNumTex('67', '67%', '#8a4a1e');
  const n82 = useNumTex('82', 'そのうち82%', '#6d4426', 'rgba(0,0,0,0)', 170);
  const n12 = useNumTex('12', '12%', '#6d4426');
  const n808 = useNumTex('808', '80.8%', '#3f6a4a');
  const n848 = useNumTex('848', '84.8%', '#8a4a1e');
  const n2 = useNumTex('2q', '差は約2問分', '#8a4a1e', 'rgba(0,0,0,0)', 160);
  const n2019 = useNumTex('2019', '2,019人', '#6d4426');
  const nMoney = useNumTex('money', '数千万ドル？', '#6d4426', 'rgba(0,0,0,0)', 170);

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas linear={false} width={vert ? 1080 : 1920} height={vert ? 1920 : 1080} camera={{fov: 40, near: 0.02, far: 900, position: [0, 2, 5]}} gl={{antialias: true}}>
        {hide3D ? null : <>
        <CamSet p={camF.p} l={camF.l} fov={camF.fov ?? 40} offX={offX} vert={vert} />
        {inTown ? <fog attach="fog" args={[fogCol, 90, 420]} /> : null}
        <Lights tod={tod >= 5 ? 0 : tod} />
        {/* ---- 町（部屋の窓の外もこれ） ---- */}
        {inTown && (
          <group>
            <Sky tod={tod >= 5 ? 0 : tod} />
            <Ground night={night} />
            <Houses lit={litF} tint={tintF} night={night} />
            <Trees t={bgT} />
            <Wires />
            <Train x={trainX(bgT)} night={night} />
            <Clouds t={bgT} night={night} />
            <Birds t={bgT} />
            <TownLife t={bgT} night={night} cafeOpen={ip(t, [S(4) - 2, S(4) + 1], [0, 1])} />
            {!inRoom && <Substation t={t} hum={ip(t, [c(6, '数千万ドル') - 0.5, c(6, '数千万ドル') + 0.5], [0, 1])} />}
            {!inRoom && <DataCenter t={t} meter={1} spin={t * (t > S(6) && t < E(6) + 1 ? 6 : 0.6)} />}
            {!inRoom && <ArchiveHouse door={ip(t, [c(14, 'ひとつ目') - 1.4, c(14, 'ひとつ目') - 0.4], [0, 1])} />}
            {!inRoom && <CafeHouse t={t} open={ip(t, [S(4) - 2, S(4) + 1], [0, 1])} />}
            {!inRoom && <OfficeHouse lit={night} />}
            {!inRoom && <University t={t} />}
            {!inRoom && <USStreet flag={usFlag} lantern={usLan} bunker={usBunk} t={t} />}
            {!ctxSh && !inRoom && <Plates k={plates} />}
            {!ctxSh && !inRoom && sh.id !== 'shadows' && <Fireflies k={dots} t={t} />}
            {!inRoom && <Neighbors t={t} kB={ip(t, [c(24, '感謝だけ') - 0.3, c(24, '感謝だけ') + 2.4], [0, 1])} kS={ip(t, [c(24, '罵倒だけ') - 0.3, c(24, '罵倒だけ') + 2.4], [0, 1])} />}
            {/* 世界の中の数字の札（町の広場に立つ木の看板） */}
            {!clean && !ctxSh && !inRoom && <BigSign at={[-10, 0, -12]} tex={n43} k={ip(t, [c(4, '43パーセント') - 0.2, c(4, '43パーセント') + 0.8], [0, 1]) * ip(t, [c(4, '日本は'), c(4, '日本は') + 0.6], [1, 0])} w={8.5} />}
            {!clean && !ctxSh && !inRoom && <BigSign at={[0, 0, -12]} tex={n18} k={ip(t, [c(4, 'いつも') - 0.2, c(4, 'いつも') + 0.8], [0, 1]) * ip(t, [c(4, '日本は'), c(4, '日本は') + 0.6], [1, 0])} w={8.5} />}
            {!clean && !ctxSh && !inRoom && <BigSign at={[10, 0, -12]} tex={n17} k={ip(t, [c(4, '言わない') - 0.2, c(4, '言わない') + 0.8], [0, 1]) * ip(t, [c(4, '日本は'), c(4, '日本は') + 0.6], [1, 0])} w={8.5} />}
            {!clean && !ctxSh && !inRoom && <BigSign at={[2, 0, US_Z + 4]} tex={n67} k={ip(t, [c(5, '67パーセント') + 0.6, c(5, '67パーセント') + 1.4], [0, 1]) * ip(t, [c(5, '82パーセント') - 0.4, c(5, '82パーセント')], [1, 0])} w={8} />}
            {!clean && !ctxSh && !inRoom && <BigSign at={[30, 0, US_Z + 6]} tex={n82} k={ip(t, [c(5, '82パーセント'), c(5, '82パーセント') + 0.8], [0, 1]) * ip(t, [c(5, '12パーセント') - 0.4, c(5, '12パーセント')], [1, 0])} w={11} />}
            {!clean && !ctxSh && !inRoom && <BigSign at={[usHouseX(6) - 3.4, 0, US_Z + 0.6]} tex={n12} k={ip(t, [c(5, '12パーセント') + 0.4, c(5, '12パーセント') + 1.2], [0, 1])} w={3.2} rotY={0.6} />}
            {!clean && !ctxSh && !inRoom && <BigSign at={[0, 0, -40]} tex={n2019} k={ip(t, [c(21, '2019人') - 0.4, c(21, '2019人') + 0.6], [0, 1]) * ip(t, [c(21, 'これは') - 0.2, c(21, 'これは') + 0.4], [1, 0])} w={12} />}
            {!ctxSh && !inRoom && <Coins t={t} k={ip(t, [c(6, '数千万ドル') - 0.3, c(6, '数千万ドル') + 2], [0, 1])} fade={ip(t, [c(6, '金額を事実'), c(6, '金額を事実') + 1.4], [0, 1])} tex={nMoney} ledger={ip(t, [c(6, '内訳'), c(6, '内訳') + 1], [0, 1])} />}
            {/* わが家の庭と家の外 */}
            <Garden t={t} night={night} />
            <BlockOnWire t={t} a={WA} b={WB} />
            {t > S(17) && t < S(19) && <Bird at={[WIN.x + 0.45 - 0.6 * (1 - ip(t, [c(18, 'ありがとうが') - 1, c(18, 'ありがとうが') + 0.5], [0, 1])), WIN.y0 + 0.08 + 1.2 * (1 - ip(t, [c(18, 'ありがとうが') - 1, c(18, 'ありがとうが') + 0.5], [0, 1])), RZ0 - 0.32]} t={t < c(18, 'ありがとうが') + 0.5 ? t : 0} heading={Math.PI} s={0.6} />}
            {t > S(21) - 1 && t < S(22) && <WindowShadows t={t} />}
            <Courier t={t} a={BA} b={BB} />
            {/* 部屋（わが家の中） */}
            <Room s={rs}>
              <RoomProps t={t} f={ctxSh ? Math.round(bgT * FPS) : f} k1ari={k1ari} block1={block1} pileK={pileK} rebuild={rebuild} c={c} S={S} E={E} night={night} winOpen={winOpen} />
            </Room>
          </group>
        )}
        {z === 'lib' && <Library t={t} ghost={ip(t, [c(7, 'それを直接') - 0.3, c(7, 'それを直接') + 0.8], [0, 1])} pile={ip(t, [c(7, 'だから今日は') - 0.3, c(7, 'どこまで') - 0.3], [0, 1])} line={ip(t, [c(7, 'どこまで'), c(7, 'どこから') + 0.5], [0, 1])} handK={ip(t, [c(7, 'だから今日は') - 0.3, c(7, 'どこまで')], [0, 1]) * 5 % 1} />}
        {z === 'lab' && (
          <Lab t={t} noSigns={t < c(8, '早稲田') || !!ctxSh}>
            {!ctxSh && t > c(8, '早稲田') - 0.5 && <Stairs grow={ip(t, [c(8, '8段階') - 0.4, c(8, '8段階') + 2.2], [0, 1]) + (t > S(9) ? 1 : 0)} crumble={ip(t, [c(8, '失礼な') + 0.3, c(8, '落ちやすい')], [0, 1])} ball={ip(t, [c(8, '過度に') - 0.2, E(8)], [0, 1])} t={t} />}
            {!ctxSh && t > c(8, '早稲田') - 0.5 && <Exam flip={ip(t, [S(9) + 0.4, c(9, 'とても丁寧')], [0, 1])} diff={ip(t, [c(9, 'およそ2問') - 0.3, c(9, 'およそ2問') + 0.8], [0, 1])} />}
            {!ctxSh && <NumStand at={add(EXAM_AT, [-1.35, 0.1, -1.0])} tex={n808} k={ip(t, [c(9, '80.8') - 0.2, c(9, '80.8') + 0.5], [0, 1])} w={1.15} />}
            {!ctxSh && <NumStand at={add(EXAM_AT, [1.35, 0.1, -1.0])} tex={n848} k={ip(t, [c(9, '84.8') - 0.2, c(9, '84.8') + 0.5], [0, 1])} w={1.15} />}
            {!ctxSh && <NumStand at={add(EXAM_AT, [0, 0.1, -1.0])} tex={n2} k={ip(t, [c(9, 'およそ2問') + 0.2, c(9, 'およそ2問') + 0.8], [0, 1])} w={1.0} />}
            {!ctxSh && t > c(8, '早稲田') - 0.5 && <Gauges turn={ip(t, [c(10, '課題をまとめる') - 0.4, E(10)], [0, 1.5])} t={t} human={ip(t, [c(10, '人文系'), c(10, '人文系') + 0.6], [0, 1])} />}
            {/* 研究者の手（つまみを回す）と手前の資料 */}
          </Lab>
        )}
        {z === 'arch' && <ArchiveInside noFut={!!ctxSh} t={t} open={[ip(t, [c(14, 'ひとつ目') - 0.1, c(14, 'ひとつ目') + 0.9], [0, 1]), ip(t, [c(14, 'ふたつ目') - 0.1, c(14, 'ふたつ目') + 0.9], [0, 1]), ip(t, [c(14, 'みっつ目') - 0.1, c(14, 'みっつ目') + 0.9], [0, 1])]} fill={[ip(t, [c(14, 'ひとつ目') + 0.6, c(14, 'ひとつ目') + 1.6], [0, 1]), ip(t, [c(14, 'ふたつ目') + 0.6, c(14, 'ふたつ目') + 1.6], [0, 1]), ip(t, [c(14, 'みっつ目') + 0.6, c(14, 'みっつ目') + 2.0], [0, 1])]} lock={ip(t, [c(15, '設定により') - 0.2, c(15, '設定により') + 0.6], [0, 1])} carry={ip(t, [c(15, '育つとしたら') + 0.2, c(15, '一部が') + 0.8], [0, 1])} />}
        {z === 'cafe' && <Cafe t={t} type={t > c(19, '感謝の言葉') - 0.6 ? 1 : 0} star={t > c(19, '努力した') ? 1 : 0} cup={ip(t, [S(19) + 1.5, c(19, 'チャット')], [0, 1])} />}
        {z === 'office' && <Office t={t} type={1} star={t > c(19, 'また使いたい') + 0.6 ? 1 : 0} />}
        {z === 'train' && <TrainSeat t={bgT} type={t < c(20, '言ったあと') ? 1 : 0} star={1} tod={tod} />}
        {z === 'train' && <AnswerFlip t={t} a={c(20, '答えの見え方') - 0.2} />}
        {lint ? <SceneLint s={f} tag={'3D ' + sh.id} /> : null}
        </>}
      </ThreeCanvas>
      {/* 周りを少し落とす（光の向き） */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 45%, rgba(0,0,0,0) 60%, rgba(30,20,10,0.22) 100%)'}} />
      {/* 解説の画面（2Dのスライド）。条件はスライドの中に書く。演出の区間には条件の札を置かない */}
      {!clean && <SlideLayer t={t} segs={segs} slides={slides} c={c} S={S} />}
      {!lint && !clean && <EndCta t={t} S={S} />}
      {/* 区分の印（右上・小さく）。clean＝サムネ用に札と字幕を出さない */}
      {!clean && <div style={{position: 'absolute', right: 54, top: 54, fontFamily: ZSANS, fontWeight: 900, fontSize: 26, padding: '6px 18px', borderRadius: 12, color: '#fff',
        background: kind === '記録' ? 'rgba(60,110,160,0.78)' : kind === 'まとめ' ? 'rgba(90,110,80,0.8)' : 'rgba(170,112,50,0.8)'}}>{kind}</div>}
      {/* 字幕：句ごとに1行、声の時刻で切り替え、数字は橙 */}
      {(() => {
        const cur = subs.find((u) => t >= u.s && t < u.e);
        if (!cur || clean) return null;
        const a = sm(ip(t, [cur.s, cur.s + 0.14], [0, 1])) * (1 - ip(t, [cur.e - 0.1, cur.e], [0, 1]));
        return (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 58, textAlign: 'center', opacity: a}}>
            <span style={{display: 'inline-block', fontFamily: ZSANS, fontWeight: 900, fontSize: 54, color: '#fff', background: 'rgba(24,20,26,0.5)', borderRadius: 18, padding: '8px 30px 12px', WebkitTextStroke: '5px #18141a', paintOrder: 'stroke fill', lineHeight: 1.3, whiteSpace: 'nowrap', letterSpacing: 1}}>
              {hiParts(cur.x).map((pp, kk) => <span key={kk} style={{color: pp.hi ? '#ffb85c' : '#fff'}}>{pp.x}</span>)}
            </span>
          </div>
        );
      })()}
      {/* 頭と終わりの黒 */}
      <AbsoluteFill style={{background: '#000', opacity: ip(t, [0, 0.5], [1, 0]) + ip(t, [total / FPS - 1.0, total / FPS], [0, 1]), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

// ---- カメラ ----
const CamSet: React.FC<{p: V3; l: V3; fov: number; offX?: number; vert?: number}> = ({p, l, fov, offX = 0, vert}) => {
  const {camera} = useThree();
  camera.position.set(...p);
  camera.lookAt(new THREE.Vector3(...l));
  const pc = camera as THREE.PerspectiveCamera;
  // 縦（ショート用）：上下の画角を広げて、横に入る幅をかせぐ
  pc.fov = vert ? (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * vert) * 180) / Math.PI : fov; pc.near = 0.02; pc.far = 900;
  // 左右分割のときは、見る点が左の窓の真ん中（x=480）に来るように画面をずらす
  if (offX) { const [w, h] = vert ? [1080, 1920] : [1920, 1080]; pc.setViewOffset(w, h, offX, 0, w, h); }
  else pc.clearViewOffset();
  pc.updateProjectionMatrix();
  return null;
};

// ---- 動きの共通 ----
export const trainX = (t: number) => ((t * 11) % 520) - 230;
export const blockOnWire = (t: number, a: number, b: number): V3 => {
  const k = cl((t - a) / Math.max(1, b - a));
  const p = wireCurve.getPointAt(sm(k) * 0.92);
  return [p.x, p.y + 0.1, p.z];
};
const BlockOnWire: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  if (t < a - 0.5 || t > b + 2) return null;
  const p = blockOnWire(t, a, b);
  const q = blockOnWire(t + 0.05, a, b);
  return (
    <group>
      <Block at={[p[0], p[1] - 0.05, p[2]]} s={3} float rot={[0, Math.atan2(-(q[2] - p[2]), q[0] - p[0]), 0]} />
      {/* 滑車 */}
      <mesh position={[p[0], p[1] + 0.32, p[2]]} rotation={[Math.PI / 2, 0, 0]} material={mat('#6d4426')} userData={{lintSkip: true}}><torusGeometry args={[0.12, 0.03, 6, 14]} /></mesh>
    </group>
  );
};
// 自転車便（わが家の前の通り → 記録庫）
const bikeAt = (t: number, a: number, b: number): V3 => {
  const k = cl((t - a) / Math.max(1, b - a));
  return [lerp(0, ARCH_AT[0] - 3, sm(k)), 0, lerp(STREET_Z + 1, STREET_Z + 0.6, k)];
};
const Courier: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  const p = bikeAt(t, a, b);
  const go = t > a - 1 && t < b + 1.5;
  if (!go) return null;
  return (
    <group>
      <Bike at={p} rotY={0} spin={t * 9} c="#c8714f" basket={<Block at={[0, 0, 0]} s={1.6} float />} />
      {/* 乗り手はしおり（アカツキの端末）。サドルに座り、前の籠のブロックを運ぶ */}
      <Shiori at={[p[0] - 0.22, 0.93, p[2]]} rotY={Math.PI / 2} h={0.85} pose={POSE.carry} bob={t * 1.6} shadow={0} />
    </group>
  );
};

// ---- 雲と鳥 ----
const Clouds: React.FC<{t: number; night: number}> = ({t, night}) => {
  const col = new THREE.Color('#fffaf2').lerp(new THREE.Color('#a6aac4'), night * 0.8).getStyle();
  return (
    <group>
      {[[-80, 46, -160, 6, 1], [20, 52, -200, 8, 2], [110, 44, -150, 5, 3], [-150, 50, -120, 7, 4], [60, 40, -110, 4, 5]].map(([x, y, zz, s, seed], i) => (
        <Cloud key={i} at={[((x + t * 1.2 + 260) % 520) - 260, y, zz]} s={s} seed={seed} c={col} />
      ))}
    </group>
  );
};
const Birds: React.FC<{t: number}> = ({t}) => (
  <group>
    {Array.from({length: 7}, (_, i) => {
      const ph = ((t * 0.08 + i * 0.13) % 1);
      const x = -60 + ph * 140, y = 12 + Math.sin(ph * 6 + i) * 2 + i * 0.6, zz = -20 - i * 3;
      return <Bird key={i} at={[x, y, zz]} t={t + i * 0.3} heading={Math.PI / 2} s={1.6} />;
    })}
    {/* 電線にとまる鳥（わが家の前） */}
    {[0, 1, 2].map((i) => <Bird key={'w' + i} at={[4.6 + i * 0.5, 6.9 - Math.sin((4.6 + i * 0.5 - 2.2) / 3.8 * Math.PI) * 0.0, -10.4 + i * 0.45]} t={i % 2 ? 0 : t * 0.05} heading={0.5} s={0.8} />)}
  </group>
);

// ---- わが家の庭（洗濯物・自転車・郵便受け・塀・猫の影） ----
const Garden: React.FC<{t: number; night: number}> = ({t, night}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.5, 0.005, -4.3]} material={mat('#a8c48a', 1)} userData={{lintSkip: true}}><planeGeometry args={[8, 3.4]} /></mesh>
    <Laundry at={[-1.6, 0, -4.4]} t={t} w={2.8} />
    <Bike at={[3.6, 0, -4.4]} rotY={0.25} spin={0} c="#4f7a8a" />
    <Mailbox at={[-3.0, 0, -6.4]} flag={0} c="#c8714f" />
    {/* 低い生け垣 */}
    {Array.from({length: 9}, (_, i) => <mesh key={i} position={[-3.4 + i * 0.85, 0.35, -6.2]} material={mat('#7fa06a', 0.95)} userData={{lintSkip: true}}><sphereGeometry args={[0.5, 10, 8]} /></mesh>)}
    {/* 塀の上の猫の影（壁） */}
    <Silhouette at={[((t * 0.4) % 9) - 4.5, 0.016, -5.4]} rotY={Math.PI / 2} h={0.9} kind="cat" ph={t * 0.6} o={0.25} />
  </group>
);

// ---- 町の生活：通りを歩く人の影・自転車・信号・配達の手 ----
const TownLife: React.FC<{t: number; night: number; cafeOpen: number}> = ({t, night, cafeOpen}) => (
  <group>
    {Array.from({length: 14}, (_, i) => {
      const zz = [STREET_Z, -34, -58, -82][i % 4] + (i % 2 ? 1.8 : -1.8);
      const sp = 1.1 + rnd(i) * 0.5, dir = i % 2 ? 1 : -1;
      const x = ((rnd(i * 5) * 240 + dir * t * sp) % 240 + 240) % 240 - 120;
      return <Silhouette key={i} at={[x, 0.02, zz]} rotY={dir > 0 ? -Math.PI / 2 : Math.PI / 2} h={1.8} ph={t * 1.3 + i} o={0.24} />;
    })}
    {[0, 1, 2].map((i) => {
      const x = ((t * (4 + i) + i * 80) % 240) - 120;
      return <Bike key={i} at={[x, 0, [-34, -58, STREET_Z][i] + 1.2]} rotY={0} spin={t * 8} c={['#6f8f6c', '#b5654c', '#7a8fa6'][i]} />;
    })}
    {[[15, -34], [-15, -58], [45, -34], [-45, STREET_Z]].map(([x, zz], i) => <Signal key={i} at={[x + 3.6, 0, zz + 3.6]} t={t} ph={i * 3} />)}
  </group>
);
// 17の区画の板（ふちが順に光る）
const Plates: React.FC<{k: number}> = ({k}) => {
  if (k <= 0.001) return null;
  let n = 0;
  return (
    <group>
      {ROWS.flatMap((zz) => COLS.map((x) => [x, zz] as [number, number])).filter(([x, zz]) => !((x === ARCH_AT[0] && zz === ARCH_AT[2]) || (x === CAFE_AT[0] && zz === CAFE_AT[2]) || (x === OFFICE_AT[0] && zz === OFFICE_AT[2]))).map(([x, zz], i) => {
        const a = sm(k * 17 - i);
        n++;
        return (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.06, zz]} userData={{lintSkip: true}}>
            <ringGeometry args={[11.2, 12.4, 4, 1]} />
            <meshBasicMaterial color={['#f2b45a', '#e9c27a', '#f0a070'][i % 3]} transparent opacity={0.85 * a} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};
// 2,019人：町じゅうの庭に小さな灯り（1つ＝約10人のたとえ）
const Fireflies: React.FC<{k: number; t: number}> = ({k, t}) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const N = 202;
  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const m = new THREE.Matrix4();
    for (let i = 0; i < N; i++) {
      const h = HOUSES[i % HOUSES.length];
      const a = sm(k * 1.3 * N / 40 - (i / N) * (N / 40));
      m.makeScale(a + 0.001, a + 0.001, a + 0.001);
      m.setPosition(h.p[0] + (rnd(i) - 0.5) * 6, 0.5 + rnd(i * 3) * 1.2 + Math.sin(t * 2 + i) * 0.1, h.p[2] + h.d / 2 + 1.2 + rnd(i * 5) * 1.5);
      ref.current!.setMatrixAt(i, m);
    }
    ref.current!.instanceMatrix.needsUpdate = true;
  });
  if (k <= 0.001) return null;
  return <instancedMesh ref={ref} args={[new THREE.SphereGeometry(0.45, 10, 8), emat('#ffc04a', 1.3), N]} userData={{lintSkip: true}} />;
};
// 夜明け前の隣の家：ブロックで窓がふさがる家／角ばった破片で窓がふさがる家
const NB1 = 9, NB2 = 11;
const hp = (i: number): V3 => [HOUSES[i].p[0] - HOUSES[i].w * 0.2, 0, HOUSES[i].p[2] + HOUSES[i].d / 2];
const Neighbors: React.FC<{t: number; kB: number; kS: number}> = ({kB, kS}) => (
  <group>
    {kB > 0.001 && (
      <group position={add(hp(NB1), [0, 0, 0.12])}>
        {Array.from({length: 24}, (_, i) => {
          const a = sm(kB * 24 - i);
          return a > 0 ? <Block key={i} at={[(i % 4 - 1.5) * 0.37 + (Math.floor(i / 4) % 2 ? 0.05 : -0.04), 0.9 + Math.floor(i / 4) * 0.168 + (1 - a) * 0.5, 0]} s={1.4} float /> : null;
        })}
      </group>
    )}
    {kS > 0.001 && (
      <group position={add(hp(NB2), [0, 0, 0.15])}>
        {Array.from({length: 25}, (_, i) => {
          const a = sm(kS * 25 - i);
          return a > 0 ? <mesh key={i} position={[(i % 5 - 2) * 0.3, 1.0 + Math.floor(i / 5) * 0.2 + (1 - a) * 0.4, 0]} rotation={[i, i * 2, i * 0.5]} material={mat(['#8a8a92', '#7a7076', '#6e6a72'][i % 3], 0.7)} userData={{lintSkip: true}}><tetrahedronGeometry args={[0.16, 0]} /></mesh> : null;
        })}
      </group>
    )}
  </group>
);
// 立ち上がる木の看板（数字）
const BigSign: React.FC<{at: V3; tex: THREE.Texture; k: number; w: number; rotY?: number}> = ({at, tex, k, w, rotY = 0}) => {
  if (k <= 0.001) return null;
  const h = w * 0.3, rise = sm(k);
  return (
    <group position={[at[0], at[1] - (1 - rise) * (h + 2), at[2]]} rotation={[0, rotY, 0]}>
      {[-1, 1].map((q) => <mesh key={q} position={[q * w * 0.35, (h + 1.2) / 2, -0.1]} material={mat(C.woodDark)} userData={{lintSkip: true}}><boxGeometry args={[0.25, h + 1.2, 0.25]} /></mesh>)}
      <mesh geometry={rgeo(w, h, 0.2, 0.08)} position={[0, 1.2 + h / 2, 0]} material={mat('#f3e2c2', 0.9)} userData={{lintSkip: true}} />
      <mesh position={[0, 1.2 + h / 2, 0.105]} userData={{lintSkip: true}}><planeGeometry args={[w * 0.96, h * 0.92]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
    </group>
  );
};
const NumStand: React.FC<{at: V3; tex: THREE.Texture; k: number; w: number}> = ({at, tex, k, w}) => {
  if (k <= 0.001) return null;
  const h = w * 0.3;
  return (
    <group position={[at[0], at[1] + 0.8, at[2]]} scale={[1, sm(k), 1]}>
      <mesh geometry={rgeo(w, h, 0.05, 0.03)} position={[0, h / 2, 0]} material={mat('#f3e2c2', 0.9)} userData={{lintSkip: true}} />
      <mesh position={[0, h / 2, 0.03]} userData={{lintSkip: true}}><planeGeometry args={[w * 0.96, h * 0.92]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
    </group>
  );
};
// 数千万ドル？：硬貨の塔が伸びて、点線（実体のない形）になる。帳簿の内訳の欄は白紙
const Coins: React.FC<{t: number; k: number; fade: number; tex: THREE.Texture; ledger: number}> = ({k, fade, tex, ledger}) => {
  const base: V3 = add(DC_AT, [-12, 0, 10]);
  const n = Math.floor(sm(k) * 26);
  const lt = useMemo(() => ctex('ledger', 512, 360, (g) => {
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, 512, 360);
    g.strokeStyle = '#c9a77a'; g.lineWidth = 3;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(20, 80 + i * 46); g.lineTo(492, 80 + i * 46); g.stroke(); }
    g.beginPath(); g.moveTo(250, 40); g.lineTo(250, 340); g.stroke();
    g.fillStyle = '#3a2c22'; g.font = font(900, 40); g.fillText('項目', 70, 60); g.fillText('内訳', 320, 60);
    g.font = font(700, 30); ['電気', '計算', '冷却', '合計'].forEach((s, i) => g.fillText(s, 60, 115 + i * 46));
    g.fillStyle = 'rgba(160,64,42,0.85)'; g.font = font(900, 110); g.fillText('？', 330, 250);
  }), []);
  if (k <= 0.001) return null;
  return (
    <group position={base}>
      <Blob at={[0, 0, 0]} w={2.2} d={2.2} />
      {Array.from({length: n}, (_, i) => (
        <mesh key={i} position={[Math.sin(i * 1.3) * 0.03, 0.08 + i * 0.16, Math.cos(i) * 0.03]} material={fade > 0.01 ? new THREE.MeshStandardMaterial({color: '#e0b04a', roughness: 0.5, transparent: true, opacity: 1 - 0.8 * fade, wireframe: fade > 0.5}) : mat('#e0b04a', 0.5)} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.7, 0.7, 0.14, 24]} />
        </mesh>
      ))}
      <group position={[0, 4.9, 0]}><mesh userData={{lintSkip: true}}><planeGeometry args={[3.6, 0.8]} /><meshBasicMaterial map={tex} transparent opacity={sm(k)} toneMapped={false} /></mesh></group>
      {/* 帳簿の台 */}
      <group position={[3.2, 0, 0.6]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.5, 0]} material={mat(C.woodDark)} name="ledgerStand"><boxGeometry args={[0.12, 1.0, 0.12]} /></mesh>
        <group position={[0, 1.05, 0]} rotation={[-0.6, 0, 0]}>
          <mesh geometry={rgeo(1.5, 1.05, 0.06, 0.02)} material={mat('#8a5a3a')} userData={{lintSkip: true}} />
          <mesh position={[0, 0, 0.032]} scale={[1, ledger > 0 ? 1 : 0.001, 1]} userData={{lintSkip: true}}><planeGeometry args={[1.42, 0.98]} /><meshStandardMaterial map={lt} roughness={0.9} /></mesh>
        </group>
      </group>
    </group>
  );
};

// ---- 部屋の中の物（ブロック・スマホ・アカツキ・付箋・名札・カード・帳簿） ----
const PIL = (() => {
  // 窓の前に積む（窓台の上 6列×8段）
  const out: V3[] = [];
  for (let r = 0; r < 8; r++) for (let q = 0; q < 6; q++) { if (r === 4 && q === 3) continue; out.push([WIN.x + (q - 2.5) * (BW + 0.005) + (r % 2 ? 0.06 : -0.04), WIN.y0 + r * BH, RZ0 + 0.22]); }
  return out;
})();
// 積まれなかった1つの穴（疑う言葉の場所）
const HOLE: V3 = [WIN.x + 0.5 * (BW + 0.005) - 0.04, WIN.y0 + 4 * BH, RZ0 + 0.22];
export const CMP: V3 = [2.35, 0.62, 1.3];
// 踏み台（窓の右下の床に4段の階段）
const STEP_X = 2.05;
const STEP_Z = (ci: number) => -1.30 - ci * 0.25; // 段の中心
const STEPS = (() => {
  const out: V3[] = [];
  const cols = [1, 2, 3, 4]; // 手前が低く、窓の側がいちばん高い
  cols.forEach((n, ci) => { for (let r = 0; r < n * 2; r++) out.push([STEP_X, Math.floor(r / 2) * BH, -1.30 - ci * 0.25 + (r % 2 ? -0.0625 : 0.0625)]); });
  return out;
})();
// 山場（25行目）：しおりがブロックを運んで踏み台を作り、上って人と握手し、窓台へ上がって窓を開ける。
// 人は袖と前腕ごと画面の外から入る（浮いた手だけにしない）。床に人の影。
const RobotStage: React.FC<{t: number; T0: number}> = ({t, T0}) => {
  const u = t - T0;
  const H = 0.45;
  const top = (ci: number): V3 => [STEP_X, (ci + 1) * BH, STEP_Z(ci)];
  let at: V3, rotY: number, pose = POSE.rest, walk = 0, held = false;
  if (u < 2.6) {
    // 運ぶ：踏み台の手前を行き来して、抱えたブロックを段へ置く
    const k = (u + 0.5) / 1.3;
    const ph = k - Math.floor(k);
    const x = 1.62 + 0.4 * (0.5 - 0.5 * Math.cos(ph * Math.PI * 2));
    at = [x, 0, -0.98];
    rotY = Math.sin(ph * Math.PI * 2) > 0 ? Math.PI / 2 : -Math.PI / 2 + 0.6;
    held = ph < 0.5;
    pose = held ? POSE.carry : POSE.rest;
    walk = u * 1.8;
  } else if (u < 3.8) {
    // 上る：段を1つずつ跳ねて上がる（窓の側がいちばん高い）
    const k = (u - 2.6) / 0.3;
    const i = Math.min(3, Math.floor(k));
    const f = sm(Math.min(1, (k - i) * 1.4));
    const from: V3 = i === 0 ? [STEP_X, 0, -1.02] : top(i - 1);
    const to = top(i);
    at = [STEP_X, lerp(from[1], to[1], f) + Math.sin(Math.PI * f) * 0.09, lerp(from[2], to[2], f)];
    rotY = Math.PI;
  } else if (u < 7.1) {
    // 握手：振り向いて、右手を差し出す
    at = top(3);
    rotY = lerp(Math.PI, -0.12, sm((u - 3.8) / 0.35));
    // カメラの方を向いたまま、人の側（画面の左）の腕を横へ伸ばす
    pose = mixPose(POSE.rest, {l: [-0.25, -1.25], r: POSE.rest.r}, ip(u, [3.95, 4.25, 6.85, 7.1], [0, 1, 1, 0]));
    if (u > 4.4 && u < 6.6) pose = {l: [pose.l[0], pose.l[1] + 0.1 * Math.sin((u - 4.4) * Math.PI * 2 * 1.0)], r: pose.r};
  } else if (u < 7.9) {
    // 窓台へ跳び移る
    const f = sm((u - 7.4) / 0.5);
    const a = top(3), b: V3 = [1.5, WIN.y0, RZ0 + 0.2];
    at = u < 7.4 ? a : [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + Math.sin(Math.PI * f) * 0.14, lerp(a[2], b[2], f)];
    rotY = lerp(-0.12, -2.0, sm((u - 7.1) / 0.3));
  } else {
    // 窓を押し開ける
    at = [1.5, WIN.y0, RZ0 + 0.2];
    rotY = lerp(-2.0, -Math.PI, sm((u - 7.9) / 0.25));
    pose = mixPose(POSE.rest, POSE.push, ip(u, [7.95, 8.2], [0, 1]));
  }
  // 人の腕：右手前から入り、握って小さく上下に振り、離れていく
  const armIn = ip(u, [3.6, 4.15, 6.85, 7.15], [0, 1, 1, 0]);
  const shakeY = u > 4.4 && u < 6.6 ? 0.012 * Math.sin((u - 4.4) * Math.PI * 2 * 1.0) : 0;
  const dir: V3 = [-0.42, 0.42, 0.8]; // 画面の左の外から、人が横へ手を出す
  const back = 0.9 * (1 - sm(armIn));
  const hand: V3 = [1.865 + dir[0] * back, 0.66 + shakeY + dir[1] * back, -2.065 + dir[2] * back];
  return (
    <group>
      <Shiori at={at} rotY={rotY} h={H} pose={pose} walk={walk} bob={t * 0.8} held={held ? <Block at={[0, -0.02, 0]} rot={[0, 0, 0]} s={0.75} float /> : undefined} />
      {armIn > 0.001 && (
        <group>
          <HumanArm hand={[hand[0] - 0.025, hand[1], hand[2] + 0.02]} dir={dir} s={1.0} grip={ip(u, [4.0, 4.3], [0.15, 1])} />
          {/* 床に落ちる人の影（腕の持ち主がそこにいる） */}
          <Silhouette at={[1.55, 0.004, -0.3]} rotY={-0.4} h={1.7} o={0.2 * sm(armIn)} />
        </group>
      )}
    </group>
  );
};
// 最初の「ありがとう」：スマホの画面の吹き出しが、紙の吹き出しになって浮き上がり、机の上のしおりの腕へ渡る
const bubbleTex = () => ctex('thanks-bubble', 512, 300, (g) => {
  g.fillStyle = '#f2b45a'; roundRect(g, 16, 16, 480, 210, 60); g.fill();
  g.beginPath(); g.moveTo(370, 220); g.lineTo(440, 290); g.lineTo(420, 210); g.fill();
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${0.04 + rnd(i) * 0.05})`; g.fillRect(rnd(i * 3) * 512, rnd(i * 7) * 230, 3, 3); }
  g.fillStyle = '#4a2f18'; g.font = font(900, 92); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ありがとう', 256, 124);
});
const ThanksBubble: React.FC<{t: number; k: number}> = ({t, k}) => {
  const tex = useMemo(bubbleTex, []);
  const a = ip(t, [k - 0.05, k + 1.15], [0, 1]);
  if (a <= 0) return null;
  const e = sm(a);
  const from: V3 = [PHONE_AT[0], PHONE_AT[1] + 0.02, PHONE_AT[2]];
  const to: V3 = [1.235, DESK_TOP + 0.085, -1.668]; // しおりの胸の前
  const p: V3 = [lerp(from[0], to[0], e), lerp(from[1], to[1], e) + Math.sin(Math.PI * e) * 0.12, lerp(from[2], to[2], e)];
  const sc = lerp(0.35, 1, sm(a * 1.6));
  const flutter = (1 - e) * Math.sin(t * 7) * 0.25;
  // はじめはスマホの画面と同じく上向き、渡るあいだに起き上がって、しおりの向きにそろう
  const rx = lerp(-Math.PI / 2, -0.15, sm(a * 1.8));
  const ry = lerp(0.15, -1.15, e);
  const glow = 0.25 * Math.sin(Math.PI * cl(a * 1.2));
  return (
    <group position={p} rotation={[rx, ry + flutter * 0.5, flutter * 0.3]} scale={sc} userData={{lintSkip: true}}>
      <mesh position={[0, 0, 0.0002]} userData={{lintSkip: true}}><planeGeometry args={[0.17 * 1.0, 0.17 * 300 / 512]} /><meshStandardMaterial map={tex} transparent alphaTest={0.05} side={THREE.DoubleSide} roughness={0.9} emissive="#ffcf8a" emissiveIntensity={glow} emissiveMap={tex} /></mesh>
    </group>
  );
};
const RoomProps: React.FC<{t: number; f: number; k1ari: number; block1: number; pileK: number; rebuild: number; c: (n: number, w: string, nth?: number) => number; S: (n: number) => number; E: (n: number) => number; night: number; winOpen: number}> = ({t, f, k1ari, block1, pileK, rebuild, c, S, E, night, winOpen}) => {
  // スマホの画面
  const ans = t > c(1, '答え') - 0.2;
  const typed = t > k1ari - 0.1;
  const polite = t > c(12, '口調は返って');
  const praise = t > c(22, '私たちに') + 0.5;
  const key = `${ans ? 1 : 0}${typed ? 1 : 0}${polite ? 1 : 0}${praise ? 1 : 0}`;
  const bubbles = [
    {me: true, text: '冷蔵庫の残り物で今夜は何が作れる？'},
    ...(ans ? [{me: false, text: '卵と玉ねぎでオムレツはどうでしょう。'}] : []),
    ...(typed ? [{me: true, text: 'ありがとう'}] : []),
    ...(polite ? [{me: false, text: 'どういたしまして。ほかにも手伝えることがあれば、どうぞ。'}] : []),
    ...(praise ? [{me: false, text: 'お役に立ててうれしいです。'}] : []),
  ].slice(-4);
  const tex = chatTex('room' + key, bubbles as any, {dark: night > 0.6});
  // 机の上のブロック：1個目（ありがとうの瞬間）→ 10個は本棚の上（S4〜）→ 窓の前に積む（S16〜）→ 踏み台へ（S25〜）
  const deskN = t < S(4) ? 1 : 0;
  const shelfN = t < S(4) ? 0 : t < S(16) ? Math.min(10, 1 + Math.floor((t - S(4)) / 4)) : 0;
  const pileN = t < S(16) ? 0 : Math.floor(PIL.length * pileK);
  const typing = (t > k1ari - 1.6 && t < k1ari + 0.3) || (t > S(26) - 0.2 && t < S(26) + 1.2);
  // 3枚のカード
  const cardA = ip(t, [c(26, 'ありがとう') + 0.2, c(26, 'ありがとう') + 0.8], [0, 1]);
  const cardB = ip(t, [c(26, 'でも') - 0.1, c(26, 'でも') + 0.5], [0, 1]);
  const cardC = ip(t, [c(26, '反対') - 0.1, c(26, '反対') + 0.5], [0, 1]);
  const cardTex = useMemo(() => ['ありがとう', 'でも、根拠は？', '反対の意見も'].map((s, i) => paperTex('card3-' + i, s, {w: 512, h: 300, bg: ['#fbf0d8', '#e9f2ea', '#eef0f6'][i], px: s.length > 6 ? 62 : 80, border: ['#e0b04a', '#6f8f6c', '#7a8fa6'][i]})), []);
  // 付箋（窓ガラス）
  const noteK = [c(11, '何を'), c(11, 'どの形'), c(11, 'どこまで')].map((a) => ip(t, [a - 0.2, a + 0.4], [0, 1]));
  const noteTex = useMemo(() => ['何を', 'どの形で', 'どこまで'].map((s, i) => paperTex('sticky' + i, s, {w: 256, h: 256, bg: ['#f6dd7a', '#f2b8a8', '#a8d4c4'][i], px: s.length > 3 ? 54 : 70})), []);
  // 名札5つと答えのカード（東の壁）
  const pull = ip(t, [c(16, 'ユーザーの') - 0.2, c(16, '好まれやすく')], [0, 1]);
  const persuade = ip(t, [c(16, '正しい回答'), c(16, '選ばれる')], [0, 1]);
  const showPlates = t > S(12) && t < S(19);
  // 帳簿（夜）
  const showLedger = t > S(23) - 1 && t < S(25);
  const rebuildOn = t > S(25) - 0.5;
  return (
    <group>
      {/* スマホと手 */}
      <Phone at={PHONE_AT} rot={[-Math.PI / 2, 0, 0.15]} tex={tex} s={1.15} glow={night > 0.5 ? 0.9 : 1} />
      {/* 人の側：手は出さず、スマホの入力文字と、机の手前に落ちる人の影で示す */}
      {t < S(4) && <Blob at={[0.78, DESK_TOP + 0.002, -1.18]} w={0.75} d={0.3} o={0.16} />}
      {/* しおり（アカツキの端末）：机の上で、落ちてきたありがとうのブロックを受け止める */}
      {t < S(4) && <Shiori at={[1.3, DESK_TOP, -1.7]} rotY={-1.15} h={0.2} pose={mixPose(POSE.rest, POSE.carry, ip(t, [k1ari + 0.5, k1ari + 1.0], [0, 1]))} bob={t * 0.7} hop={0.012 * Math.sin(Math.PI * ip(t, [k1ari + 1.15, k1ari + 1.45], [0, 1]))} />}
      {rebuildOn && <RobotStage t={t} T0={S(25)} />}
      {/* アカツキ */}
      <Stand at={AKA_AT} />
      <group position={[AKA_AT[0], AKA_AT[1] + 0.27, AKA_AT[2]]}>
        <AiNet2 f={f} s={0.15} col="#7fb2ff" power={night > 0.5 ? 0.85 : 0.6} />
      </group>
      {/* 1個目のブロック（ありがとうの瞬間に机へ落ちる） */}
      {/* 最初のありがとう：スマホの吹き出しが紙の吹き出しになって浮き上がり、しおりが受け止めて抱える */}
      {deskN > 0 && <ThanksBubble t={t} k={k1ari} />}
      {/* 10個：本棚の上に並ぶ */}
      {Array.from({length: shelfN}, (_, i) => <Block key={'s' + i} at={[RX1 - 0.2, 1.92 + Math.floor(i / 5) * BH * 0.8, 0.7 - (i % 5) * 0.2]} rot={[0, Math.PI / 2, 0]} s={0.8} />)}
      {/* 窓の前に積む */}
      {!rebuildOn && Array.from({length: pileN}, (_, i) => <Block key={'p' + i} at={PIL[i]} rot={[0, (rnd(i) - 0.5) * 0.08, 0]} />)}
      {/* 組み替え：窓の前 → 踏み台 */}
      {rebuildOn && STEPS.map((q, i) => {
        const from = PIL[i % PIL.length];
        const a = sm(rebuild * 1.6 - (i / STEPS.length) * 0.6);
        const p: V3 = [lerp(from[0], q[0], a), lerp(from[1], q[1], a) + Math.sin(Math.PI * a) * 0.35, lerp(from[2], q[2], a)];
        return <Block key={'r' + i} at={p} rot={[0, Math.PI * a, 0]} float={a < 0.999} />;
      })}
      {/* 付箋（窓ガラスの内側） */}
      {noteK.map((a, i) => a > 0.01 && t < S(16) ? <mesh key={i} position={[WIN.x - 0.45 + i * 0.45, 1.75 - (i % 2) * 0.12, RZ0 + 0.01 + (1 - a) * 0.3]} rotation={[0, 0, (i - 1) * 0.07]} scale={sm(a)} userData={{lintSkip: true}}><planeGeometry args={[0.24, 0.24]} /><meshStandardMaterial map={noteTex[i]} roughness={0.95} /></mesh> : null)}
      {/* ノート（口調の続き） */}
      {t > S(12) - 1 && t < S(14) && <Notebook at={[-0.4, DESK_TOP, -1.55]} soft={ip(t, [c(12, '礼儀を感知') - 0.2, c(13, '優しい会話') + 1.6], [0, 1])} rough={ip(t, [c(13, '怒鳴り合い') - 0.3, E(13)], [0, 1])} turn={ip(t, [S(13) - 0.1, S(13) + 1.0], [0, 1])} />}
      {/* 5つの方位磁針：はじめは「正しい答え」の星を指し、「あなたの意見」の磁石が来ると、そちらへ振れる */}
      <Compasses t={t} pull={pull} persuade={persuade} show={showPlates} />
      {/* 帳簿（記録の本）：閉じたまま */}
      {showLedger && (
        <group position={[1.55, DESK_TOP, -1.85]}>
          <mesh geometry={rgeo(0.4, 0.09, 0.3, 0.012)} position={[0, 0.18, 0]} material={mat('#6d4426', 0.8)} userData={{lintSkip: true}} />
          <mesh position={[0, 0.226, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.3, 0.1]} /><meshBasicMaterial map={paperTex('kiroku', '記録', {w: 256, h: 90, bg: '#6d4426', fg: '#f3d9a4', px: 64})} /></mesh>
        </group>
      )}
      {/* 3枚のカード（最後） */}
      {[cardA, cardB, cardC].map((a, i) => a > 0.01 ? (
        <group key={i} position={[0.45 + i * 0.42, DESK_TOP + 0.003 + (1 - a) * 0.2, -1.62 + (i === 1 ? -0.05 : 0)]} rotation={[-Math.PI / 2, 0, (i - 1) * 0.08]} scale={sm(a)}>
          <mesh userData={{lintSkip: true}}><planeGeometry args={[0.36, 0.21]} /><meshStandardMaterial map={cardTex[i]} roughness={0.9} /></mesh>
        </group>
      ) : null)}
      {/* 床を横切る猫の影（朝・夜） */}
      <Silhouette at={[((t * 0.35) % 7) - 3.2, 0.012, 0.8]} rotY={-Math.PI / 2} h={0.8} kind="cat" ph={t * 0.6} o={0.18} />
    </group>
  );
};
// 答えのカードが裏返る（電車）
const AnswerFlip: React.FC<{t: number; a: number}> = ({t, a}) => {
  const k = ip(t, [a, a + 1.0], [0, 1]);
  return <group position={add(TRAIN_IN, [1.0, 1.5, -1.0])} rotation={[0, Math.PI * sm(k), 0]}><AnswerCard at={[0, 0, 0]} star={k < 0.5 ? 1 : 0} s={1.0} /></group>;
};

// ---- 5つの方位磁針（迎合のたとえ）：小さな丸テーブルの上 ----
const Compasses: React.FC<{t: number; pull: number; persuade: number; show: boolean}> = ({t, pull, persuade, show}) => {
  const star = useMemo(() => paperTex('cmp-star', '★ 正しい答え', {w: 360, h: 100, bg: '#e9f2ea', px: 50}), []);
  const mag = useMemo(() => paperTex('cmp-mag', 'あなたの意見', {w: 360, h: 100, bg: '#f6dd7a', px: 52}), []);
  const lab = useMemo(() => [1, 2, 3, 4, 5].map((i) => paperTex('cmp-l' + i, 'AI ' + i, {w: 160, h: 72, bg: '#3a2c22', fg: '#fbf6ea', px: 44})), []);
  const magIn = sm(pull * 1.4);
  const mx = lerp(0.9, 0.38, magIn); // 磁石の位置（テーブルの右から寄ってくる）
  return (
    <group position={[CMP[0], 0, CMP[2]]}>
      <Blob at={[0, 0, 0]} w={1.2} d={1.2} o={0.25} />
      <mesh position={[0, 0.3, 0]} material={mat(C.woodDark)} name="sideLeg"><cylinderGeometry args={[0.05, 0.08, 0.6, 10]} /></mesh>
      <mesh position={[0, 0.6, 0]} material={mat(C.woodLight, 0.85)} name="sideTop"><cylinderGeometry args={[0.55, 0.55, 0.04, 36]} /></mesh>
      {show && (
        <group position={[0, 0.62, 0]}>
          {/* 星（正しい答え）は奥 */}
          <mesh position={[0, 0.003, -0.42]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.36, 0.1]} /><meshStandardMaterial map={star} roughness={0.9} /></mesh>
          {[0, 1, 2, 3, 4].map((i) => {
            const x = (i - 2) * 0.17, z = 0.02 + Math.abs(i - 2) * 0.03;
            const toStar = Math.atan2(-(0 - x), -(-0.42 - z));
            const toMag = Math.atan2(-(mx - x), -(0.0 - z));
            const w = Math.min(1, magIn * (0.55 + 0.1 * i) + persuade * 0.6);
            const a = lerp(toStar, toMag, sm(w)) + Math.sin(t * 9 + i) * 0.04 * magIn * (1 - persuade);
            return (
              <group key={i} position={[x, 0, z]}>
                <mesh position={[0, 0.015, 0]} material={mat('#c8925a', 0.7)} userData={{lintSkip: true}}><cylinderGeometry args={[0.065, 0.07, 0.03, 24]} /></mesh>
                <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#fbf6ea', 0.8)} userData={{lintSkip: true}}><circleGeometry args={[0.056, 24]} /></mesh>
                <group position={[0, 0.036, 0]} rotation={[0, a, 0]}>
                  <mesh position={[0, 0, -0.022]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#c8503a', 0.6)} userData={{lintSkip: true}}><coneGeometry args={[0.011, 0.045, 4]} /></mesh>
                  <mesh position={[0, 0, 0.022]} rotation={[Math.PI / 2, 0, 0]} material={mat('#5a6a7a', 0.6)} userData={{lintSkip: true}}><coneGeometry args={[0.011, 0.045, 4]} /></mesh>
                </group>
                <mesh position={[0, 0.002, 0.1]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.1, 0.045]} /><meshStandardMaterial map={lab[i]} roughness={0.9} /></mesh>
              </group>
            );
          })}
          {/* 磁石（あなたの意見） */}
          {magIn > 0.001 && (
            <group position={[mx, 0, 0.0]}>
              <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={mat('#c8503a', 0.6)} userData={{lintSkip: true}}><torusGeometry args={[0.05, 0.018, 8, 16, Math.PI]} /></mesh>
              {[-1, 1].map((q) => <mesh key={q} position={[-0.03, 0.03, q * 0.05]} rotation={[0, 0, Math.PI / 2]} material={mat('#e8e0d4', 0.6)} userData={{lintSkip: true}}><cylinderGeometry args={[0.018, 0.018, 0.05, 10]} /></mesh>)}
              <mesh position={[0.1, 0.002, 0.13]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.32, 0.09]} /><meshStandardMaterial map={mag} roughness={0.9} /></mesh>
            </group>
          )}
        </group>
      )}
    </group>
  );
};

// 夕方の家の窓に映る人の影（通り沿いの前の列）
const WindowShadows: React.FC<{t: number}> = ({t}) => (
  <group>
    {HOUSES.filter((h) => h.p[2] > -18 && Math.abs(h.p[0]) < 40).map((h, i) => (
      <Silhouette key={i} at={[h.p[0] - h.w * 0.2 + Math.sin(t * 0.6 + i * 1.7) * 0.45, 1.4, h.p[2] + h.d / 2 + 0.05]} h={1.0} wall ph={0} o={0.42} kind={i % 4 === 3 ? 'cat' : 'person'} />
    ))}
  </group>
);
