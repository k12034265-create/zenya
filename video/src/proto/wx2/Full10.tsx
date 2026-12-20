// 「AIが天気を当てる」本番10分（2026-12-20）。v13の岬の観測室と海岸の町を軸に、架空の台風を「あと10日→1日」で追う。
// 3つのAIは色で分け、同じ画面に2色の線を出さない：白＝GraphCast（1本）、金＝ECMWF AIFS ENS（51本）、青緑＝台風専用のAI（1000本）。
// 記録の場面だけ本物の衛星写真（公有）に切り替える。台本・声・写真・BGMは git 外の public/wx10/。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {SceneLint} from '../../SceneLint';
import {bgmVolume} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {RBox} from '../../SoftKit';
import {CharLine, Line, cueOf} from '../cue';
import {Cam, GC, GR, FACE, ll, useImgTex, canvasTex, trackPts, TRACKS, rnd, V3} from '../wx/WX';
import {PS2, Room2, Outside, globeCloudTex} from './Art';
import {tangent} from './Stills';
import {onGlobe, TOWN_LL, Ripple, OneLine, TyOnGlobe, QMark, TimeRing, Speaker, TownLife, TownPin, FHouse} from './Full';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
const sm = (x: number) => Easing.inOut(Easing.cubic)(cl(x));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const bump = (t: number, k: number, d = 0.5) => Math.sin(Math.PI * ip(t, [k, k + d], [0, 1]));
const fadeIO = (t: number, a: number, b: number, d = 0.3) => ip(t, [a, a + d], [0, 1]) * (1 - ip(t, [b - d, b], [0, 1]));

// 色（3つのAI）
const C_GC = '#ffffff', C_EU = '#ffb347', C_TC = '#3fd0c0';
// 日めくり（壁）：窓の右の壁、画面の上
const CAL_A = Math.PI * 0.6;
const CAL_P: V3 = [Math.sin(CAL_A) * 8.86, 4.0, Math.cos(CAL_A) * 8.86];
// 母の家（町の奥の2階建ての前）
const MOM_HOUSE: V3 = [35.2, -6, -42.4];
const MOM_AT: V3 = [35.9, -6, -39.5];

// 区分の印（画面の右上）：本物の記録・作り話・しくみ・予測
type Kind = '記録' | '作り話' | 'しくみ' | '予測' | '';
const KIND: Kind[] = ['', '記録', '記録', '', '作り話', '作り話', '作り話', '作り話', '作り話', 'しくみ', 'しくみ', 'しくみ', '作り話', '記録', '記録', 'しくみ', '記録', '記録', '記録', 'しくみ', '作り話',
  '作り話', 'しくみ', 'しくみ', 'しくみ', '記録', '記録', '記録', 'しくみ', '作り話', '作り話', 'しくみ', 'しくみ', 'しくみ', '記録', '記録', 'しくみ', 'しくみ', '作り話', '作り話', '記録',
  '記録', '記録', '記録', '記録', 'しくみ', '作り話', '作り話', '作り話', '作り話', 'しくみ', '記録', '作り話', '作り話', '作り話', '記録', '記録', '予測', '予測', '作り話', ''];
// 字幕だけ読みを英語の名前に戻す
const SUB = (s: string) => s.replace('エーアイエフエス・エンス', 'AIFS ENS').replace('グラフキャスト。', 'グラフキャスト（GraphCast）。');

// ---- 字幕を句に分ける（1行22字まで。、で区切り、長い句は助詞のあとで割る） ----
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
const HI = /([0-9][0-9.,]*(?:万|千|百)?(?:分の1|本|日|倍|年|時間|コマ|枚|通り|キロ|パーセント|%|か月|人)?|あと[0-9]+日)/;
const hiParts = (x: string) => x.split(HI).filter((z) => z).map((z) => ({x: z, hi: /^[0-9あ]/.test(z) && HI.test(z)}));

// 画面の端で人が切れる画角では、その人を出さない（proj で測った）
const CUT_RES = new Set(['grid2', 'ens', 'demo', 'tick']);
const CUT_COL = new Set(['gcW', 'tick', 'demo', 'ens', 'obs', 'tc']);

type Kn = 'room' | 'town' | 'sky' | 'rec' | 'cal';
type Shot = {id: string; at: number; kind: Kn; p0: V3; p1: V3; l0: V3; l1?: V3; fov?: number; rec?: string};

// 1000本（台風専用のAI）：進路のばらつきを正規分布で。多くは町の近くを通る
const gauss = (i: number) => {
  const u = Math.max(1e-4, rnd(i * 13 + 5)), v = rnd(i * 17 + 9);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const tcTrack = (i: number): V3[] => {
  const v1 = THREE.MathUtils.clamp(gauss(i) * 0.38, -1.4, 1.4), v2 = THREE.MathUtils.clamp(gauss(i + 5000) * 0.38, -1.4, 1.4);
  const pts: V3[] = [];
  for (let k = 0; k <= 40; k++) {
    const s = k / 40;
    pts.push(ll(15 + s * 26 + v2 * 7 * s * s, 138 - 16 * s + 26 * s * s + v1 * 14 * s * s, GR + 0.026));
  }
  return pts;
};
// 線の束を1つの形に（刻み順に並べると、全部の線が同時に伸びる）
const bundle = (tracks: V3[][]) => {
  const pos: number[] = [];
  for (let k = 0; k < 40; k++) for (const p of tracks) pos.push(...p[k], ...p[k + 1]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  return g;
};

export const WX10: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const cue = cueOf(chars);
  const subs = useMemo(() => {
    const L: {s: number; e: number; x: string}[] = [];
    lines.forEach((ln, li) => {
      const ch = chars[li];
      const ph = phrases(ln.text);
      const nextLine = li + 1 < lines.length ? lines[li + 1].start - 0.05 : ln.start + ln.dur + 0.6;
      const at = (i0: number) => (ch && ch.t[i0] !== undefined ? ch.t[i0] - 0.12 : ln.start + (ln.dur * i0) / ln.text.length);
      ph.forEach((q, k) => {
        const e = k + 1 < ph.length ? at(ph[k + 1].i0) : Math.min(ln.start + ln.dur + 0.35, nextLine);
        L.push({s: at(q.i0), e, x: SUB(q.x).replace(/[、。]+$/, '')});
      });
    });
    return L;
  }, [lines, chars]);
  const S = (n: number) => (lines[n - 1] ? lines[n - 1].start : 999);
  const E = (n: number) => (lines[n - 1] ? lines[n - 1].start + lines[n - 1].dur : 999);
  const lineIdx = lines.findIndex((l, i) => t >= l.start - 0.25 && (i === lines.length - 1 || t < lines[i + 1].start - 0.25));

  // ---- 章（日めくり） ----
  const CH = [6, 13, 21, 31, 39, 47, 55];
  const DAYS = [10, 9, 8, 6, 4, 3, 1];
  const chIdx = CH.reduce((a, n, i) => (t >= E(n - 1) ? i : a), -1);
  const day = chIdx < 0 ? 10 : DAYS[chIdx];
  const prevDay = chIdx <= 0 ? 10 : DAYS[chIdx - 1];
  const calStart = chIdx < 0 ? -9 : E(CH[chIdx] - 1) + 0.15;
  const flip = ip(t, [calStart + 0.55, calStart + 1.35], [0, 1]);

  // ---- キーワード ----
  const k1ai = cue(1, 'AIでした'), k2 = cue(2, '1分足らず');
  const k4fic = cue(4, '作り話'), k4real = cue(4, '出てくるAI');
  const k5 = cue(5, '集まります'), k5who = cue(5, '誰なのか');
  const k6 = cue(6, '生まれた');
  const k9 = cue(9, 'マス目'), k9b = cue(9, '物理の式');
  const k10 = cue(10, 'スーパーコンピューター'), k10e = cue(10, '電気');
  const k11 = cue(11, 'ずれが');
  const k12 = cue(12, '地球の模型'), k12q = cue(12, 'どう動く');
  const k13 = cue(13, 'グラフキャスト');
  const k14 = cue(14, '過去の天気');
  const k15 = cue(15, 'パラパラ'), k15b = cue(15, '6時間先'), k15c = cue(15, '40枚');
  const k16 = cue(16, '1分足らず');
  const k17 = cue(17, '9割');
  const k19 = cue(19, '1本だけ'), k19b = cue(19, 'どれくらい');
  const k20 = cue(20, '白い線');
  const k21 = cue(21, 'でも');
  const k22 = cue(22, '今日の風'), k22b = cue(22, '大きくずれる');
  const k23a = cue(23, 'ほとんど同じ'), k23b = cue(23, 'ばらばら');
  const k24 = cue(24, 'アンサンブル');
  const k25 = cue(25, 'ヨーロッパ'), k25b = cue(25, '51通り');
  const k27 = cue(27, '10倍'), k27b = cue(27, '1000分の1');
  const k29 = cue(29, '51本'), k29b = cue(29, '集まっている'), k29c = cue(29, '広がるほど');
  const k32 = cue(32, '強くなるか');
  const k33 = cue(33, 'マス目'), k33b = cue(33, '風の壁');
  const k34 = cue(34, '時速50');
  const k35 = cue(35, '時速4');
  const k36 = cue(36, '急に強まる');
  const k37 = cue(37, '観測'), k37b = cue(37, '物理の積み重ね');
  const k39 = cue(39, '弱点');
  const k40 = cue(40, '台風専用');
  const k41 = cue(41, 'メリッサ'), k41b = cue(41, '約1週間前');
  const k43 = cue(43, '3日先'), k43b = cue(43, 'まる1日');
  const k44 = cue(44, '1000通り');
  const k45 = cue(45, '端の方');
  const k46 = cue(46, '同じ海岸の町');
  const k48 = cue(48, '呼びかけ');
  const k49 = cue(49, '電話'), k49m = cue(49, '母です'), k49w = cue(49, '線が集まって');
  const k50 = cue(50, '決めるのは');
  const k52 = cue(52, '窓に板'), k52b = cue(52, '避難の道'), k52c = cue(52, '確かめ');
  const k53 = cue(53, '1日目'), k53b = cue(53, '2日目'), k53c = cue(53, '3日目');
  const k54 = cue(54, '高台');
  const k55 = cue(55, 'アメリカ'), k55b = cue(55, '日本の気象庁');
  const k57 = cue(57, 'スマホ'), k57b = cue(57, '幅のある');
  const k59 = cue(59, '1分で描く'), k59b = cue(59, '窓に板');

  // ---- 場面 ----
  const ROOM_WIN = {p0: [-0.5, 1.62, -4.9] as V3, p1: [-0.85, 1.56, -5.6] as V3, l0: [-1.9, 1.2, -9.4] as V3};
  const calCam = (): Pick<Shot, 'p0' | 'p1' | 'l0' | 'fov'> => {
    const n = new THREE.Vector3(-Math.sin(CAL_A), 0, -Math.cos(CAL_A));
    const p = new THREE.Vector3(...CAL_P).addScaledVector(n, 2.6);
    return {p0: [p.x, CAL_P[1] - 0.25, p.z], p1: [p.x + n.x * -0.35, CAL_P[1] - 0.18, p.z + n.z * -0.35], l0: [CAL_P[0], CAL_P[1] - 0.05, CAL_P[2]], fov: 34};
  };
  const cc = calCam();
  const calShots: Shot[] = CH.map((n, i) => ({id: 'cal' + i, at: E(n - 1) + 0.15, kind: 'cal', ...cc}));
  const tyG = onGlobe(16, 137, GR);
  const townG = onGlobe(TOWN_LL[0], TOWN_LL[1], GR);
  const out = (p: V3, d: number, up = 0.35): V3 => {
    const v = new THREE.Vector3(p[0] - GC[0], p[1] - GC[1], p[2] - GC[2]).normalize();
    return [GC[0] + v.x * (GR + d), GC[1] + v.y * (GR + d) + up, GC[2] + v.z * (GR + d)];
  };
  const shots: Shot[] = [
    {id: 'recM', at: 0, kind: 'rec', rec: 'melissa', p0: [0, 0, 0], p1: [0, 0, 0], l0: [0, 0, 0]},
    {id: 'ring', at: S(2) - 0.3, kind: 'room', p0: [-1.2, 2.3, 6.0], p1: [-1.0, 2.35, 5.4], l0: [-1.6, 1.8, 0], fov: 44},
    {id: 'winOut', at: S(3) - 0.3, kind: 'room', p0: [2.6, 2.1, -7.55], p1: [2.8, 2.05, -7.75], l0: [38, -4.5, -36], fov: 40},
    {id: 'sky0', at: S(4) - 0.3, kind: 'sky', p0: [-120, 175, -40], p1: [-100, 158, -5], l0: [-95, 10, -175], l1: [-75, 0, -130], fov: 48},
    {id: 'pre', at: S(5) - 0.3, kind: 'room', ...{p0: out(townG, 1.9), p1: out(townG, 1.65), l0: onGlobe(TOWN_LL[0] - 4, TOWN_LL[1], GR)}, fov: 40},
    {id: 'preSpk', at: k5 + 0.6, kind: 'town', p0: [39.5, -4.4, -30.5], p1: [39.1, -4.25, -30.1], l0: [44.2, -1.6, -36.6], fov: 47},
    calShots[0],
    {id: 'sky1', at: E(5) + 3.0, kind: 'sky', p0: [-120, 175, -40], p1: [-95, 150, 10], l0: [-95, 10, -175], l1: [-70, 0, -120], fov: 48},
    {id: 'win1', at: S(7) - 0.2, kind: 'room', ...ROOM_WIN, fov: 42},
    {id: 'mom', at: S(8) - 0.2, kind: 'town', p0: [40.6, -4.1, -33.6], p1: [40.0, -4.25, -34.4], l0: [35.6, -4.6, -41.0], fov: 42},
    {id: 'grid', at: S(9) - 0.2, kind: 'room', p0: [1.2, 2.9, 4.4], p1: [0.9, 2.95, 3.8], l0: [-0.2, 2.3, 0.2], fov: 40},
    {id: 'rack', at: S(10) - 0.2, kind: 'room', p0: [0.9, 1.9, -2.3], p1: [0.6, 1.85, -2.6], l0: [-1.6, 1.0, -4.6], fov: 46},
    {id: 'grid2', at: S(11) - 0.2, kind: 'room', p0: [1.3, 3.0, 4.8], p1: [1.1, 3.05, 4.3], l0: [-0.2, 2.4, 0.3], fov: 40},
    {id: 'walk', at: S(12) - 0.2, kind: 'room', p0: [1.6, 2.7, 7.6], p1: [1.2, 2.6, 6.6], l0: [-0.4, 1.7, -1.0], fov: 48},
    calShots[1],
    {id: 'gcW', at: E(12) + 3.0, kind: 'room', p0: [2.6, 2.0, 5.6], p1: [2.1, 2.05, 4.9], l0: [-0.2, 1.4, 0], fov: 43},
    {id: 'maps', at: S(14) - 0.2, kind: 'room', p0: [0.8, 2.3, 6.4], p1: [0.4, 2.3, 5.9], l0: [-2.6, 1.7, 0.6], fov: 48},
    {id: 'tick', at: S(15) - 0.2, kind: 'room', p0: [2.4, 2.4, 5.0], p1: [1.95, 2.4, 4.5], l0: [-0.25, 1.75, 0], fov: 42},
    {id: 'nine', at: S(17) - 0.2, kind: 'room', p0: [3.4, 2.3, 5.4], p1: [3.0, 2.3, 4.9], l0: [-1.6, 1.9, 0], fov: 44},
    {id: 'recL', at: S(18) - 0.2, kind: 'rec', rec: 'lee', p0: [0, 0, 0], p1: [0, 0, 0], l0: [0, 0, 0]},
    {id: 'one', at: S(19) - 0.2, kind: 'room', p0: [1.4, 3.0, 4.1], p1: [1.0, 3.05, 3.5], l0: [-0.2, 2.7, 0.4], fov: 38},
    {id: 'oneT', at: S(20) - 0.2, kind: 'room', p0: [1.1, 3.0, 3.75], p1: [0.88, 3.08, 3.2], l0: [-0.2, 2.75, 0.4], fov: 37},
    calShots[2],
    {id: 'demo', at: E(20) + 3.0, kind: 'room', p0: [2.3, 2.55, 5.9], p1: [2.0, 2.55, 5.3], l0: [-0.6, 2.45, -0.4], fov: 40},
    {id: 'ghost', at: S(22) - 0.2, kind: 'room', p0: [0.95, 3.25, 4.45], p1: [0.7, 3.2, 3.8], l0: [-0.45, 2.95, 0.3], fov: 39},
    {id: 'plane', at: S(23) - 0.2, kind: 'room', p0: [0.6, 1.9, 7.4], p1: [0.4, 1.85, 6.8], l0: [0.2, 0.7, 2.6], fov: 50},
    {id: 'ens', at: S(24) - 0.2, kind: 'room', p0: [2.3, 2.6, 5.9], p1: [2.0, 2.6, 5.3], l0: [-0.6, 2.7, -0.2], fov: 42},
    {id: 'fan', at: S(29) - 0.2, kind: 'room', p0: [0.95, 3.25, 4.45], p1: [0.62, 3.2, 3.55], l0: [-0.45, 2.95, 0.3], fov: 39},
    {id: 'win3', at: S(30) - 0.2, kind: 'room', p0: [-0.6, 1.6, -4.7], p1: [-0.9, 1.56, -5.4], l0: [-1.9, 1.2, -9.4], fov: 42},
    calShots[3],
    {id: 'str', at: E(30) + 3.0, kind: 'room', ...{p0: [tyG[0] + 0.3, tyG[1] + 0.6, tyG[2] + 2.1] as V3, p1: [tyG[0] + 0.2, tyG[1] + 0.55, tyG[2] + 1.85] as V3, l0: [tyG[0] - 0.25, tyG[1] - 0.05, tyG[2]] as V3}, fov: 40},
    {id: 'cell', at: S(33) - 0.2, kind: 'room', p0: out(tyG, 0.75, 0.1), p1: out(tyG, 0.6, 0.08), l0: tyG, fov: 36},
    {id: 'bars', at: S(34) - 0.2, kind: 'room', p0: [3.4, 2.3, 5.4], p1: [3.0, 2.3, 4.9], l0: [-1.6, 1.9, 0], fov: 44},
    {id: 'rapid', at: S(36) - 0.2, kind: 'room', ...{p0: [tyG[0] + 0.25, tyG[1] + 0.55, tyG[2] + 1.9] as V3, p1: [tyG[0] + 0.2, tyG[1] + 0.5, tyG[2] + 1.7] as V3, l0: [tyG[0] - 0.2, tyG[1] - 0.05, tyG[2]] as V3}, fov: 40},
    {id: 'obs', at: S(37) - 0.2, kind: 'room', p0: [3.4, 2.6, 4.6], p1: [3.0, 2.55, 4.0], l0: [-1.0, 1.9, -2.6], fov: 50},
    {id: 'win4', at: S(38) - 0.2, kind: 'room', p0: [0.6, 1.7, -3.6], p1: [0.2, 1.65, -4.6], l0: [-3.0, 1.4, -10], fov: 46},
    calShots[4],
    {id: 'tc', at: E(38) + 3.0, kind: 'room', p0: [2.6, 2.0, 5.6], p1: [2.2, 2.05, 5.0], l0: [-0.2, 1.4, 0], fov: 43},
    {id: 'recM2', at: S(41) - 0.2, kind: 'rec', rec: 'melissa', p0: [0, 0, 0], p1: [0, 0, 0], l0: [0, 0, 0]},
    {id: 'lead', at: S(43) - 0.2, kind: 'room', p0: [3.4, 2.3, 5.4], p1: [3.0, 2.3, 4.9], l0: [-1.6, 1.9, 0], fov: 44},
    {id: 'k1000', at: S(44) - 0.2, kind: 'room', p0: [0.95, 3.25, 4.45], p1: [0.7, 3.2, 3.8], l0: [-0.45, 2.95, 0.3], fov: 39},
    {id: 'conv', at: S(46) - 0.2, kind: 'room', p0: out(onGlobe(TOWN_LL[0] - 6, TOWN_LL[1] - 1, GR), 1.75), p1: out(onGlobe(TOWN_LL[0] - 6, TOWN_LL[1] - 1, GR), 1.55), l0: onGlobe(TOWN_LL[0] - 4, TOWN_LL[1], GR), fov: 40},
    calShots[5],
    {id: 'face', at: E(46) + 3.0, kind: 'room', p0: [3.35, 1.62, -7.95], p1: [3.25, 1.6, -7.8], l0: [2.45, 1.3, -6.6], fov: 48},
    {id: 'spk', at: S(48) - 0.2, kind: 'town', p0: [39.5, -4.4, -30.5], p1: [39.0, -4.2, -30.0], l0: [44.2, -1.6, -36.6], fov: 47},
    {id: 'call', at: S(49) - 0.2, kind: 'room', p0: [3.35, 1.62, -7.95], p1: [3.3, 1.62, -7.85], l0: [2.45, 1.3, -6.6], fov: 46},
    {id: 'momCall', at: k49m - 0.2, kind: 'town', p0: [38.6, -4.6, -35.4], p1: [38.3, -4.65, -36.0], l0: [35.8, -4.4, -40.2], fov: 40},
    {id: 'lines', at: k49w - 0.15, kind: 'room', p0: out(onGlobe(TOWN_LL[0] - 6, TOWN_LL[1] - 1, GR), 1.6), p1: out(onGlobe(TOWN_LL[0] - 6, TOWN_LL[1] - 1, GR), 1.5), l0: onGlobe(TOWN_LL[0] - 4, TOWN_LL[1], GR), fov: 40},
    {id: 'human', at: S(50) - 0.2, kind: 'room', p0: [0.6, 1.9, 6.6], p1: [0.2, 1.85, 6.0], l0: [-1.6, 1.5, 1.4], fov: 44},
    {id: 'board', at: S(52) - 0.2, kind: 'town', p0: [49.6, -4.3, -36.4], p1: [49.3, -4.3, -36.8], l0: [46.0, -4.7, -40.6], fov: 40},
    {id: 'street', at: k52b - 0.2, kind: 'town', p0: [50.2, -3.3, -30.6], p1: [49.0, -3.5, -31.4], l0: [40.5, -4.6, -41.5], l1: [39.5, -4.8, -40.5], fov: 46},
    {id: 'order', at: S(53) - 0.2, kind: 'room', p0: [-0.2, 1.6, -4.4], p1: [-0.5, 1.58, -5.0], l0: [-1.9, 1.2, -9.4], fov: 44},
    {id: 'go', at: S(54) - 0.2, kind: 'town', p0: [24.8, -4.4, -37.4], p1: [25.4, -4.45, -37.5], l0: [34.5, -5.0, -37.9], l1: [31.5, -5.0, -37.9], fov: 38},
    calShots[6],
    {id: 'wide', at: E(54) + 3.0, kind: 'town', p0: [66, 6, -2], p1: [57, 8, -10], l0: [14, -1, -24], l1: [8, 0, -18], fov: 40},
    {id: 'phone', at: S(57) - 0.2, kind: 'town', p0: [50.2, -3.3, -30.6], p1: [49.6, -3.4, -31.0], l0: [40.5, -4.6, -41.5], fov: 46},
    {id: 'end', at: S(59) - 0.2, kind: 'town', p0: [70, 9, 2], p1: [60, 12, -6], l0: [14, -1, -24], l1: [6, 0, -16], fov: 40},
  ];
  shots.sort((a, b) => a.at - b.at);
  let si = 0;
  for (let i = 0; i < shots.length; i++) if (t >= shots[i].at) si = i;
  const sh = shots[si];
  const shEnd = si + 1 < shots.length ? shots[si + 1].at : total / FPS;
  const m = Easing.inOut(Easing.sin)(cl((t - sh.at) / Math.max(0.1, shEnd - sh.at)));
  const pos = lerp3(sh.p0, sh.p1, m);
  const look = sh.l1 ? lerp3(sh.l0, sh.l1, m) : sh.l0;
  const fov = sh.fov ?? 42;
  const room = sh.kind === 'room' || sh.kind === 'cal';
  const town = sh.kind === 'town';

  // ---- 光・空 ----
  const dark = [0, 0, 0, 0.12, 0.2, 0.26, 0.26][Math.max(0, chIdx)] ?? 0;
  const winK = (1.55 - 1.1 * dark) * (0.86 + 0.14 * Math.sin(t * 0.55) * Math.sin(t * 0.23 + 1));
  const globeOn = t < S(9) ? 1 : ip(t, [k12 - 0.2, k12 + 0.5], [0.35, 1]) * (t < S(12) ? 0 : 1) + (t < S(12) && t > S(9) ? 0.6 : 0);
  const tyS = 0.62 + 0.08 * Math.max(0, chIdx) + (t < S(6) ? 0.3 : 0);
  const warm = town ? (t > S(52) ? 1 : 0.55) : 0;
  const sun = town ? 1.3 + (t > S(54) ? 1.0 * eo(ip(t, [S(54), S(54) + 2], [0, 1])) : 0) : 0;

  // ---- 模型の上 ----
  const earth = useImgTex('wx/earth.png');
  const globeGeo = useMemo(() => new THREE.SphereGeometry(GR, 96, 64).rotateY(FACE), []);
  const clouds = globeCloudTex();
  const tubes = useMemo(() => Array.from({length: TRACKS}, (_, i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackPts(i).map((p) => new THREE.Vector3(...p))), 60, 0.009, 6, false)), []);
  const oneGeo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackPts(0, 0).map((p) => new THREE.Vector3(...p))), 80, 0.013, 8, false), []);
  const ghostGeo = useMemo(() => [-0.5, 0.55].map((fo) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackPts(0, fo).map((p) => new THREE.Vector3(...p))), 80, 0.01, 6, false)), []);
  const fanGeo = useMemo(() => {
    const L = trackPts(-1, -1.4), Rr = trackPts(-1, 1.4);
    const p: number[] = [];
    for (let k = 0; k < L.length - 1; k++) p.push(...L[k], ...Rr[k], ...L[k + 1], ...Rr[k], ...Rr[k + 1], ...L[k + 1]);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, []);
  const tc = useMemo(() => {
    const tp = new THREE.Vector3(...ll(TOWN_LL[0], TOWN_LL[1], GR));
    const near: V3[][] = [], far: V3[][] = [], edge: V3[][] = [];
    for (let i = 0; i < 1000; i++) {
      const tr = tcTrack(i);
      const d = Math.min(...tr.map((p) => new THREE.Vector3(...p).distanceTo(tp)));
      if (d < 0.09) near.push(tr);
      else if (Math.abs(gauss(i)) > 1.6 || Math.abs(gauss(i + 5000)) > 1.6) edge.push(tr);
      else far.push(tr);
    }
    return {near: bundle(near), far: bundle(far), edge: bundle(edge), n: near.length};
  }, []);
  const nearTown = useMemo(() => {
    const tp = new THREE.Vector3(...ll(TOWN_LL[0], TOWN_LL[1], GR));
    return Array.from({length: TRACKS}, (_, i) => trackPts(i).some((p) => new THREE.Vector3(...p).distanceTo(tp) < 0.1));
  }, []);

  // 線の出入り（同じ画面に2色を出さない）
  const oneGrow = ip(t, [k19, k19 + 1.2], [0, 1]);
  const oneO = t < k21 ? 1 : 1 - ip(t, [k21, k21 + 0.45], [0, 1]);
  const ghostO = fadeIO(t, k22, S(23) - 0.2, 0.4);
  const ghostK = ip(t, [k22b, k22b + 1.0], [0, 1]);
  const grow51 = ip(t, [k29, k29 + 1.1], [0, 1]);
  const o51 = t < S(31) ? 1 : 0.35 * (1 - ip(t, [E(38), E(38) + 0.5], [0, 1]));
  const fanO = 0.5 * eo(ip(t, [k29c, k29c + 0.3], [0, 1])) * (t < S(31) ? 1 : 0.4) * (t < S(39) ? 1 : 0);
  const grow1000 = ip(t, [k44, k44 + 1.6], [0, 1]);
  const o1000 = t < S(44) - 0.2 || t > S(52) ? 0 : 1;
  const edgeHot = bump(t, k45, 1.6);
  const conv = ip(t, [k46, k46 + 1.2], [0, 1]);
  const townDot = t > k46 && t < S(52) ? ip(t, [k46, k46 + 0.3], [0, 1]) : 0;
  const strW = t > k32 && t < S(37) ? 1 : 0;
  const rapid = ip(t, [k36, k36 + 1.4], [0, 1]);
  // 時を刻む輪（6時間ずつ40刻み）
  const step = Math.floor(40 * ip(t, [k15b, k16 + 0.6], [0, 1]));
  const ringO = t > S(2) - 0.3 && t < S(3) - 0.3 ? 1 : fadeIO(t, k15 - 0.2, S(17) - 0.2);
  const step2 = Math.floor(40 * ip(t, [S(2), k2], [0, 1]));
  const cloudRot = 0.012 * (t < S(3) ? step2 : step);
  // マス目と矢印（物理の計算）
  const gridO = fadeIO(t, k9, S(12) - 0.2, 0.4) + fadeIO(t, k33, S(34) - 0.2) + 0.6 * fadeIO(t, k37b, S(38) - 0.2);
  const arrowsSpread = ip(t, [k11, k11 + 2.5], [0, 1]) * (t < S(12) ? 1 : 0);
  // 観測の光の粒
  const obsK = t > k37 - 0.2 && t < S(38) ? (t - k37) : -1;
  // 台座の3つの灯
  const lampW = fadeIO(t, k13, k21 + 0.5);
  const lampE = fadeIO(t, k25, S(39));
  const lampT = fadeIO(t, k40, S(52));
  // 金の球（ECMWF）と青緑の球（台風専用）
  const euAI = eo(ip(t, [k25, k25 + 0.5], [0, 1])) * (1 - ip(t, [S(31), S(31) + 0.6], [0, 1]));
  const tcAI = eo(ip(t, [k40, k40 + 0.5], [0, 1])) * (1 - ip(t, [S(47), S(47) + 0.6], [0, 1]));
  // アカツキ（観測室のAI＝作り話の役）：机の横から模型の脇へ。線は描かない
  const akaOn = t > S(12) ? eo(ip(t, [k12q - 1.2, k12q - 0.4], [0, 1])) : 0;
  const akaP: V3 = lerp3([3.45, 1.3, -1.6], [2.2, 3.2, 1.1], sm(ip(t, [k12q - 1.2, k12q], [0, 1])));
  const akaDim = t > k50 ? 1 - 0.55 * ip(t, [k50, k50 + 0.8], [0, 1]) : 1;
  // 過去の天気の束（40枚が模型へ）
  const mapsK = t > k14 - 0.3 && t < S(15) ? ip(t, [k14, S(15) - 0.6], [0, 1]) : -1;
  // 計算機の棚（1つの行だけ）
  const rackOn = t > S(10) - 0.3 && t < S(11) - 0.2;
  // 紙飛行機
  const planeA = t > k23a - 0.6 && t < S(24) - 0.2 ? t - (k23a - 0.6) : -1;
  const planeB = t > k23b - 0.5 && t < S(24) - 0.2 ? t - (k23b - 0.5) : -1;
  const outside = !room;

  // ---- 人 ----
  const walkK = ip(t, [S(12) + 0.1, k12q - 0.6], [0, 1]);
  const resRoom: V3 = lerp3([-3.4, 0, -3.6], [-2.3, 0, 2.0], walkK);
  const RES = {outfit: 'labcoat' as const, hairStyle: 'bob' as const, hairFine: true, hair: '#86604a', s: PS2};
  const MOM = {old: true, outfit: 'cardigan' as const, hairStyle: 'bun' as const, hairFine: true, hair: '#bdb6ae', s: 1.95, cloth: '#b8866b'};
  const roomShots = ['ring', 'grid', 'grid2', 'gcW', 'maps', 'tick', 'nine', 'one', 'oneT', 'demo', 'ghost', 'ens', 'fan', 'str', 'bars', 'rapid', 'obs', 'tc', 'lead', 'k1000', 'human'];
  const atGlobe = roomShots.includes(sh.id);
  const resPose = t > k50 ? 'point' : t > k29 && t < S(31) ? 'point' : 'tablet';
  const resFace = t > k50 ? 'determined' : t > S(31) && t < S(39) ? 'thinking' : t > k44 ? 'awe' : t > k21 ? 'focus' : t > k16 ? 'surprised' : 'focus';

  // 板（左上・すりガラス・前が消えてから次）
  type P = {a: number; b: number; title: string; sub?: string; note?: string; accent: string; big?: boolean; kind?: 'bars' | 'grid' | 'dots' | 'lead' | 'steps' | 'phone'};
  const panels: P[] = [
    {a: k1ai, b: E(1) + 0.4, title: '進路のずれが最も小さい＝AI', sub: '2025年 大西洋のハリケーン', note: '出典：NPR（2025年11月）', accent: C_TC},
    {a: k2 - 0.2, b: E(2) + 0.6, title: '10日先の空を 1分足らず', sub: 'いまのAIの天気予報', accent: '#2f7fd6'},
    {a: k4fic - 0.3, b: E(4) + 0.4, title: '台風・町・研究者＝作り話', sub: '出てくるAIと数字＝本物', accent: '#7a8a9c'},
    {a: k9 + 0.3, b: E(9) - 0.2, title: '物理の計算', sub: 'マス目ごとに 風や温度の変化を解く', accent: '#7a8a9c'},
    {a: k13 + 0.2, b: E(13) + 0.6, title: 'GraphCast（グラフキャスト）', sub: 'Google DeepMind ／ 2023年・研究のAI', note: '色：白', accent: '#8a9bb0'},
    {a: k15c - 0.1, b: E(16) + 0.4, title: '6時間 × 40コマ ＝ 10日', sub: '専用の計算機1台で 1分足らず', note: 'Science（2023年11月）', accent: '#2f7fd6'},
    {a: S(17) + 0.2, b: E(17) + 0.5, title: '1,380項目の9割以上で上回る', sub: '比べた相手：ヨーロッパの気象機関の従来の予報', note: 'Science（2023年11月）', accent: '#2f7fd6', kind: 'grid'},
    {a: S(18) + 0.4, b: E(18) + 0.4, title: 'ハリケーン・リー（2023年）', sub: 'カナダ上陸を 約9日前に（従来は約6日前）', note: 'Google DeepMind（2023年11月） 画像：NASA', accent: '#2f7fd6'},
    {a: k24 - 0.1, b: E(24) + 0.4, title: 'アンサンブル予報', sub: 'Ensemble ／ 出発の条件を少しずつ変えて何十通り', accent: C_EU},
    {a: k25 + 0.3, b: E(25) + 0.3, title: 'AIFS ENS', sub: 'ヨーロッパの気象機関（ECMWF） ／ 2025年7月から毎日', note: '色：金 ／ 51通り', accent: C_EU},
    {a: S(26) + 0.2, b: E(26) + 0.3, title: '51本', sub: 'これまでの物理の計算の予報と同じ本数', accent: C_EU, big: true},
    {a: k27 - 0.1, b: E(28) + 0.4, title: '10倍以上速い ／ 電気は約1000分の1', sub: '同じ電気で 千回分の予報', note: 'ECMWF（2025年7月）', accent: C_EU, kind: 'dots'},
    {a: k29 + 0.3, b: E(29) + 0.2, title: '線の幅＝先の不確かさ', sub: '1本＝1通りの進路（例）', accent: C_EU},
    {a: k34 - 0.3, b: E(35) + 0.4, title: '最大の風の見積もり', sub: '2025年の嵐・平均（ECMWFの検証）', note: 'ECMWF AIFSブログ（2026年8月）', accent: '#c25b4a', kind: 'bars'},
    {a: k37b - 0.2, b: E(37) + 0.3, title: 'AIの出発点は 物理がまとめた「いまの空」', sub: 'データ同化 ／ Data assimilation', accent: '#7a8a9c'},
    {a: k40 + 0.2, b: E(40) + 0.4, title: '台風専用のAI', sub: 'Google DeepMind ／ GraphCastとは別のAI', note: '2025年 米国立ハリケーンセンターが参考に ／ 色：青緑', accent: C_TC},
    {a: k41 + 0.3, b: E(41) + 0.3, title: 'ハリケーン・メリッサ（2025年10月）', sub: '約1週間前に 進路と最も強い等級', note: 'NPR（2025年11月） 画像：NOAA', accent: C_TC},
    {a: S(42) + 0.4, b: E(42) + 0.3, title: '今季いちばん頼りになった道具', sub: '元・米国立ハリケーンセンター部門長の評価', note: 'NPR（2025年11月）', accent: C_TC},
    {a: k43 - 0.1, b: E(43) + 0.4, title: '備える時間 ＋1日', sub: '3日先の正確さ ＝ これまでの2日先', note: 'Nature（2026年8月）', accent: C_TC, kind: 'lead'},
    {a: k44 + 0.2, b: E(44) + 0.6, title: '1000通り', sub: '台風専用のAIが描く進路の数', accent: C_TC, big: true},
    {a: k50 + 0.1, b: E(50) + 0.4, title: '描くのはAI ／ 決めるのは人', sub: '呼びかけを出すかどうか', accent: '#c9761a'},
    {a: S(51) + 0.3, b: E(51) + 0.4, title: 'AIは 予報官が見比べる材料の一つ', sub: '米国立ハリケーンセンター（2025年）', note: 'NPR（2025年11月）', accent: '#2f7fd6'},
    {a: k53 - 0.2, b: E(53) + 0.4, title: '1日早いと 備えの順番が変わる', sub: '例：作り話', accent: '#c9761a', kind: 'steps'},
    {a: k55 - 0.1, b: k55b - 0.2, title: '米国 NOAA：AIの予報を業務に', sub: '2025年12月', note: 'WMO（2025年12月）', accent: '#2f7fd6'},
    {a: k55b, b: E(55) + 0.4, title: '気象庁：AIと物理の計算を併用する方針', sub: '2026年6月 数値予報の計画', note: '気象庁 報道発表（2026年6月）', accent: '#2f7fd6'},
    {a: S(56) + 0.2, b: E(56) + 0.4, title: 'ECMWF：AIと物理の組み合わせを探る', sub: 'ヨーロッパの気象機関', note: 'ECMWF（2025年7月）', accent: C_EU},
    {a: k57 - 0.2, b: E(58) + 0.4, title: '1本の線より 幅のある未来', sub: 'これから起こるかもしれないこと', accent: '#7a5ac2', kind: 'phone'},
  ];

  const recSrc = sh.rec === 'lee' ? 'wx10/sat_lee.jpg' : 'wx10/sat_melissa.jpg';
  const kind = lineIdx >= 0 ? KIND[lineIdx + 1] ?? '' : '';
  const kindShown: Kind = sh.kind === 'rec' ? '記録' : sh.kind === 'cal' ? '作り話' : kind;

  return (
    <AbsoluteFill style={{background: '#8d9aab'}}>
      {sh.kind !== 'rec' && (
        <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.05, far: 600, position: [0, 3, 8]}}>
          <Cam pos={pos} look={look} fov={fov} />
          {town ? (
            <>
              <hemisphereLight args={['#c7cfdc', '#7d6c58', 0.75]} />
              <directionalLight position={[30, 14, 40]} intensity={sun} color="#ffcf96" />
              <ambientLight intensity={0.25} />
            </>
          ) : sh.kind === 'sky' ? (
            <>
              <hemisphereLight args={['#d6e6f8', '#1f3c58', 0.75]} />
              <directionalLight position={[160, 70, -120]} intensity={2.1} color="#fff1dc" />
              <ambientLight intensity={0.08} />
            </>
          ) : (
            <>
              <hemisphereLight args={['#dfe9f7', '#4f4a44', 0.58 - 0.5 * dark]} />
              <directionalLight position={[-4, 7, -15]} intensity={winK} color="#dfe9fa" />
              <directionalLight position={[7, 5, 9]} intensity={0.34} color="#ffd9b0" />
              <ambientLight intensity={0.1} />
              <spotLight position={[0.4, 6.4, 1.4]} angle={0.4} penumbra={0.75} intensity={14 + 22 * globeOn} distance={14} decay={2} color="#fff2df" />
              <pointLight position={[0, 2.3, 2.4]} intensity={0.4 + 2.2 * globeOn} distance={5} color="#bfe0ff" />
              <pointLight position={[-3.9, 1.45, -0.6]} intensity={2.4} distance={3.2} color="#ffc98a" />
              <pointLight position={[3.9, 1.45, -1.4]} intensity={2.4} distance={3.2} color="#ffc98a" />
              <pointLight position={[CAL_P[0] * 0.8, 3.3, CAL_P[2] * 0.8]} intensity={1.4} distance={4} color="#ffd9a8" />
              {(sh.id.startsWith('win') || sh.id === 'order' || sh.id === 'face' || sh.id === 'call') && <pointLight position={[-2.2, 1.7, -6.4]} intensity={1.6} distance={5} color="#9ccfff" />}
            </>
          )}
          <Outside warm={warm} lit={0.4} cam={pos} tyS={tyS} spin={-0.02 * t}
            people={town || sh.id === 'winOut' || sh.id === 'face' || sh.id === 'call' ? (
              <>
                {(sh.id === 'board' || sh.id === 'street' || sh.id === 'go' || sh.id === 'phone' || sh.id === 'wide' || sh.id === 'end') && (
                  <TownLife t={t} k={{kMado: k52, kHinan: k52b, kTashi: k52c, kKime: 9999}} sayO={1} />
                )}
                <Mom t={t} sh={sh.id} k49m={k49m} k54={k54} k52c={k52c} cfg={MOM} />
              </>
            ) : null} />
          <Speaker t={t} on={t > k48 ? 1 : sh.id === 'preSpk' ? ip(t, [k5 + 0.7, k5 + 1.0], [0, 1]) : 0} kYobi={sh.id === 'spk' ? k48 : sh.id === 'preSpk' ? k5 + 0.8 : 0} />
          {(sh.id === 'wide' || sh.id === 'end') && (
            <mesh position={[0, 2.25, 0]} userData={{lintSkip: true}}>
              <cylinderGeometry args={[9.32, 9.32, 1.9, 72, 1, true]} />
              <meshBasicMaterial color="#9fe0ff" transparent opacity={0.95 * eo(ip(t, [k59, k59 + 0.6], [0, 1]))} toneMapped={false} depthWrite={false} />
            </mesh>
          )}
          {(sh.id === 'wide' || sh.id === 'end') && (
            <group position={[0, 11.5, 0]}>
              <AiNet2 f={f} s={3.2} col="#2f6dff" power={0.55} />
            </group>
          )}
          {room && <Room2 scr={1} ped={0.3 + 0.7 * globeOn} sun={winK / 1.55} />}
          {room && <Calendar day={day} prev={prevDay} flip={flip} />}
          {/* 地球の模型 */}
          {room && (
            <group position={GC} rotation={[0, FACE, 0]}>
              <mesh rotation={[0, -FACE, 0]} geometry={globeGeo}>
                <meshStandardMaterial map={earth} roughness={0.75} color={new THREE.Color('#7f8c9a').lerp(new THREE.Color('#ffffff'), globeOn)} />
              </mesh>
              <mesh rotation={[0, cloudRot, 0]} userData={{lintSkip: true}}>
                <sphereGeometry args={[GR + 0.012, 96, 64]} />
                <meshStandardMaterial map={clouds} transparent depthWrite={false} roughness={0.9} />
              </mesh>
              <TyOnGlobe spin={0.25 * t} o={Math.max(0.5, globeOn)} pulse={bump(t, k12q, 0.6) + bump(t, k21, 0.6) + 0.6 * bump(t, k29, 0.5) + (strW ? 0.5 * rapid : 0)} wob={strW ? Math.sin(t * 9) * 0.5 + 0.5 : 0} />
              {gridO > 0.01 && <GridShell o={Math.min(1, gridO)} t={t} spread={arrowsSpread} fine={t > S(33) - 0.3 && t < S(34)} />}
              {ghostO > 0.01 && ghostGeo.map((g, i) => <OneLine key={i} geo={g} grow={ghostK} o={0.6 * ghostO} glow={0} />)}
              {oneGrow > 0.001 && oneO > 0.01 && <OneLine geo={oneGeo} grow={oneGrow} o={oneO} glow={bump(t, k20, 0.6) + bump(t, k19b, 0.6)} />}
              {grow51 > 0.001 && o51 > 0.01 &&
                tubes.map((g, i) => {
                  const cnt = g.index ? g.index.count : 0;
                  g.setDrawRange(0, Math.floor((cnt * Math.min(1, grow51 * (0.9 + 0.2 * rnd(i + 70)))) / 6) * 6);
                  return (
                    <mesh key={i} geometry={g} userData={{lintSkip: true}}>
                      <meshBasicMaterial color={C_EU} transparent opacity={o51 * (0.75 + 0.25 * bump(t, k29c, 0.7)) * (nearTown[i] ? 1 : 0.85)} toneMapped={false} />
                    </mesh>
                  );
                })}
              {fanO > 0.01 && (
                <mesh geometry={fanGeo} userData={{lintSkip: true}}>
                  <meshBasicMaterial color={C_EU} transparent opacity={fanO * 0.7} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
                </mesh>
              )}
              {o1000 > 0.01 && grow1000 > 0.001 && (
                <TcLines g={tc} grow={grow1000} conv={conv} edge={edgeHot} hot={t > k49w && t < k49w + 1.2 ? 1 : 0} />
              )}
              {townDot > 0.01 && (
                <group position={ll(TOWN_LL[0], TOWN_LL[1], GR + 0.03)} rotation={tangent(ll(TOWN_LL[0], TOWN_LL[1], GR + 0.03))}>
                  <mesh scale={1 + 0.5 * bump(t, k46, 0.5)} userData={{lintSkip: true}}>
                    <circleGeometry args={[0.045, 24]} />
                    <meshBasicMaterial color="#ff8a3d" transparent opacity={townDot} toneMapped={false} depthWrite={false} />
                  </mesh>
                </group>
              )}
              {(t > k19 || (sh.id === 'pre')) && <TownPin p={ll(TOWN_LL[0], TOWN_LL[1], GR + 0.004)} o={1} pulse={bump(t, k46, 0.6)} />}
              {sh.id === 'pre' && <TcLines g={tc} grow={ip(t, [S(5), S(5) + 1.5], [0, 1])} conv={ip(t, [k5 - 0.6, k5 + 0.4], [0, 1])} edge={0} hot={0} />}
              {strW > 0 &&
                [0, 1, 2].map((q) => (
                  <mesh key={q} position={ll(16, 137, GR + 0.06)} rotation={tangent(ll(16, 137, GR + 0.06))} scale={(0.75 + 0.35 * Math.sin(t * (2.3 + q * 0.9) + q * 2)) * (1 - 0.35 * rapid * (q === 0 ? 1 : 0))} userData={{lintSkip: true}}>
                    <ringGeometry args={[0.2, 0.225, 48]} />
                    <meshBasicMaterial color={q === 0 && rapid > 0 ? '#ff6a4a' : '#ffb347'} transparent opacity={0.75} depthWrite={false} toneMapped={false} />
                  </mesh>
                ))}
              {t > k12q - 0.1 && t < k13 && <QMark p={ll(16, 137, GR + 0.6)} o={fadeIO(t, k12q - 0.1, k13)} pulse={bump(t, k12q, 0.5)} cam={pos} />}
              {t > k6 && t < k6 + 0.8 && <Ripple p={ll(16, 137, GR + 0.05)} k={ip(t, [k6, k6 + 0.8], [0, 1])} />}
              {t > k21 && t < k21 + 0.8 && <Ripple p={ll(16, 137, GR + 0.05)} k={ip(t, [k21, k21 + 0.8], [0, 1])} />}
            </group>
          )}
          {room && ringO > 0.01 && <TimeRing step={t < S(3) ? step2 : step} o={ringO} done={t < S(3) ? t > k2 : t > k16} pulse={bump(t, k16, 0.6) + bump(t, k2, 0.6)} />}
          {room && <PedLamps w={lampW} e={lampE} c={lampT} t={t} />}
          {room && euAI > 0.01 && (
            <group position={[-0.62, 4.22, 1.05]}>
              <AiNet2 f={f + 300} s={0.42 * (0.4 + 0.6 * euAI) * (1 + 0.2 * bump(t, k29, 0.5))} col={C_EU} power={euAI} />
            </group>
          )}
          {room && tcAI > 0.01 && (
            <group position={[0.7, 4.25, 1.05]}>
              <AiNet2 f={f + 600} s={0.42 * (0.4 + 0.6 * tcAI) * (1 + 0.2 * bump(t, k44, 0.5))} col={C_TC} power={tcAI} />
            </group>
          )}
          {room && akaOn > 0.01 && (
            <group position={akaP}>
              <AiNet2 f={f} s={0.3 * akaOn} col="#2f6dff" power={(0.35 + 0.65 * akaOn) * akaDim} />
            </group>
          )}
          {room && mapsK >= 0 && <PastMaps k={mapsK} earth={earth} />}
          {room && rackOn && <Racks t={t} k10e={k10e} />}
          {room && obsK >= 0 && <ObsFlow k={obsK} />}
          {room && planeA >= 0 && <Planes age={planeA} spread={0.25} seed={1} />}
          {room && planeB >= 0 && <Planes age={planeB} spread={1.4} seed={2} />}
          {/* 人（観測室） */}
          {room && (sh.id === 'win1' || sh.id === 'win3' || sh.id === 'win4' || sh.id === 'order') && (
            <Person2 at={[-1.55, 0, -7.15]} rotY={sh.id === 'win4' ? Math.PI - 0.4 : 0.3} {...RES} pose={sh.id === 'win3' ? 'clipboard' : 'tablet'} face={sh.id === 'win4' ? 'worried' : sh.id === 'order' ? 'focus' : t > S(7) + 2 ? 'thinking' : 'flat'} look={[0.3, 0.1]} t={t} />
          )}
          {room && (sh.id === 'win1') && <Person2 at={[-5.8, 0, -3.9]} rotY={2.0} s={PS2} pose="tablet" outfit="labcoat" hairStyle="bun" hairFine hair="#5a4030" face="focus" t={t} />}
          {room && sh.id === 'walk' && (
            <Person2 at={resRoom} rotY={walkK < 1 ? 0.19 : 0.6} {...RES} walk={walkK > 0 && walkK < 1 ? t * 7 : 0} pose={t > k12q - 0.5 ? 'point' : 'tablet'} from="tablet" blend={ip(t, [k12q - 0.5, k12q - 0.1], [0, 1])} face={t > k12q ? 'thinking' : 'focus'} t={t} />
          )}
          {room && sh.id === 'plane' && <Person2 at={[3.2, 0, 2.7]} rotY={-Math.PI / 2 - 0.15} {...RES} pose="point" face="smile" t={t} />}
          {room && atGlobe && !CUT_RES.has(sh.id) && <Person2 at={[-2.3, 0, 2.0]} rotY={0.6} {...RES} pose={resPose} face={resFace as any} look={[0.6, 0.5]} t={t} />}
          {room && atGlobe && !CUT_COL.has(sh.id) && <Person2 at={[3.2, 0, 0.5]} rotY={-0.35} s={PS2} pose={t > k25 && t < S(30) ? 'typing' : 'clipboard'} outfit="labcoat" hairStyle="bun" hairFine hair="#5a4030" face="focus" t={t} />}
          {room && (sh.id === 'face' || sh.id === 'call') && (
            <Person2 at={[2.6, 0, -7.0]} rotY={Math.PI - 0.95} {...RES} pose={sh.id === 'call' ? 'phoneCall' : 'tablet'} holdR={sh.id === 'call' ? 'phone' : undefined} face={sh.id === 'call' ? 'talk' : 'thinking'} t={t} />
          )}
          {lint ? <SceneLint s={f} tag={'3D ' + sh.id} /> : null}
        </ThreeCanvas>
      )}
      {/* 記録の場面：本物の衛星写真（公有）をゆっくり寄せる */}
      {sh.kind === 'rec' && (
        <AbsoluteFill style={{background: '#050a12', overflow: 'hidden'}}>
          <Img src={staticFile(recSrc)} style={{position: 'absolute', left: '50%', top: '50%', width: 1920, height: 1920 * (sh.rec === 'lee' ? 1 : 4 / 3), objectFit: 'cover',
            transform: `translate(-50%, -${sh.rec === 'lee' ? 50 : 46}%) scale(${1.0 + 0.08 * m})`}} />
          <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 75% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)'}} />
          <div style={{position: 'absolute', right: 54, top: 104, fontFamily: ZSANS, fontWeight: 800, fontSize: 24, color: 'rgba(255,255,255,0.85)', textShadow: '0 2px 6px rgba(0,0,0,0.7)'}}>
            {sh.rec === 'lee' ? '画像：NASA Worldview（2023年9月8日）' : '画像：NOAA GOES-19（2025年10月28日）'}
          </div>
        </AbsoluteFill>
      )}
      {room && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 75% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,16,26,0.38) 100%)'}} />}
      {/* 板 */}
      {panels.map((p, i) => {
        const o = fadeIO(t, p.a, p.b, 0.3);
        // 前の板が消えきってから次（重なりを防ぐ）
        return o > 0.01 ? <Panel key={i} o={o} p={p} t={t} /> : null;
      })}
      {/* 区分の印（右上） */}
      {kindShown && (
        <div style={{position: 'absolute', right: 54, top: 50, fontFamily: ZSANS, fontWeight: 900, fontSize: 30, padding: '8px 20px', borderRadius: 14,
          color: '#fff', background: kindShown === '記録' ? 'rgba(40,110,190,0.82)' : kindShown === '予測' ? 'rgba(122,90,194,0.85)' : kindShown === 'しくみ' ? 'rgba(70,96,120,0.78)' : 'rgba(170,112,50,0.82)'}}>
          {kindShown}
        </div>
      )}
      {/* 字幕：句ごとに1行（22字まで）、声の時刻で切り替え、半透明の帯、数字は橙 */}
      {(() => {
        const cur = subs.find((u) => t >= u.s && t < u.e);
        if (!cur) return null;
        const a = eo(ip(t, [cur.s, cur.s + 0.14], [0, 1])) * (1 - ip(t, [cur.e - 0.1, cur.e], [0, 1]));
        return (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 60, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
            <span style={{display: 'inline-block', fontFamily: ZSANS, fontWeight: 900, fontSize: 54, color: '#fff', background: 'rgba(24,20,26,0.56)', borderRadius: 18, padding: '8px 30px 12px', WebkitTextStroke: '5px #18141a', paintOrder: 'stroke fill', lineHeight: 1.3, whiteSpace: 'nowrap', letterSpacing: 1}}>
              {hiParts(cur.x).map((pp, k) => (
                <span key={k} style={{color: pp.hi ? '#ffb85c' : '#fff'}}>{pp.x}</span>
              ))}
            </span>
          </div>
        );
      })()}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`wx10/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      {/* BGM：Sunoの2曲を前もって1本につないだもの（ループしない）。頭30秒は大きめ、以降一定 */}
      <Audio src={staticFile('wx10/bgm_mix.m4a')} volume={(fr: number) => 0.45 * bgmVolume(fr / FPS, total / FPS)} />
    </AbsoluteFill>
  );
};

// ---- 部品 ----
const Mom: React.FC<{t: number; sh: string; k49m: number; k54: number; k52c: number; cfg: any}> = ({t, sh, k49m, k54, k52c, cfg}) => {
  const going = sh === 'go' || sh === 'wide' || sh === 'phone' || sh === 'end';
  const goRaw = going ? Math.max(0, t - k54 + 2.5) : 0;
  const goK = Math.min(goRaw, 9);
  const wk = (ph: number) => (goRaw < 9 ? t * 6 + ph : 0);
  return (
    <group>
      <FHouse at={MOM_HOUSE} wall="#e9d6b8" roof="#7a5a4a" boards={t > k52c ? 1 : 0} w={1.3} h={0.95} d={1.05} upper />
      {/* 庭の鉢と小さな花壇 */}
      <RBox w={0.5} h={0.4} d={0.5} r={0.08} at={[MOM_HOUSE[0] + 2.0, -6, MOM_HOUSE[2] + 2.0]} color="#b5694a" shadow={false} />
      <mesh position={[MOM_HOUSE[0] + 2.0, -5.35, MOM_HOUSE[2] + 2.0]} userData={{allowSink: true}}>
        <sphereGeometry args={[0.36, 16, 12]} />
        <meshStandardMaterial color="#5f8f4e" roughness={0.9} />
      </mesh>
      {!going && (
        <Person2 at={MOM_AT} rotY={sh === 'momCall' ? 0.5 : 0.35} {...cfg} pose={sh === 'momCall' ? 'phoneCall' : 'none'} holdR={sh === 'momCall' ? 'phone' : undefined} face={sh === 'momCall' ? (t > k49m + 1.5 ? 'relieved' : 'surprised') : 'smile'} t={t} />
      )}
      {going && (
        <Person2 at={[MOM_AT[0] - 1.0 * goK, -6, MOM_AT[2] + 2.2]} rotY={-Math.PI / 2} {...cfg} walk={wk(0)} pose="none" bag face="focus" t={t} />
      )}
      {/* 近所の家族（いっしょに高台へ） */}
      {going && (
        <>
          <Person2 at={[MOM_AT[0] + 1.3 - 1.0 * goK, -6, MOM_AT[2] + 2.75]} rotY={-Math.PI / 2} s={2.0} outfit="hoodie" hairStyle="short" hairFine hair="#3a2a20" walk={wk(1.3)} pose="none" bag face="focus" t={t} />
          <Person2 at={[MOM_AT[0] + 0.9 - 1.0 * goK, -6, MOM_AT[2] + 1.75]} rotY={-Math.PI / 2} s={1.35} kid outfit="tee" hairStyle="bob" hairFine hair="#4a3426" walk={wk(0.6) * 7 / 6} pose="none" face="focus" t={t} />
        </>
      )}
    </group>
  );
};

// 壁の日めくり（木の板＋紙）。flip で前の紙が上へめくれる
const calTex = (n: number) =>
  canvasTex('wx10-cal' + n, 512, 640, (g) => {
    g.fillStyle = '#fbf7ee';
    g.fillRect(0, 0, 512, 640);
    g.fillStyle = '#c0704a';
    g.fillRect(0, 0, 512, 110);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.font = `900 70px ${ZSANS}`;
    g.fillText('あと', 256, 82);
    g.fillStyle = n <= 3 ? '#c0392b' : '#26364a';
    g.font = `900 360px ${ZSANS}`;
    g.fillText(String(n), 256, 470);
    g.fillStyle = '#26364a';
    g.font = `900 90px ${ZSANS}`;
    g.fillText('日', 256, 600);
  });
const Calendar: React.FC<{day: number; prev: number; flip: number}> = ({day, prev, flip}) => (
  <group position={CAL_P} rotation={[0, CAL_A + Math.PI, 0]}>
    <RBox w={0.86} h={1.02} d={0.05} r={0.03} at={[0, -0.51, -0.03]} color="#8a5a3a" shadow={false} />
    <mesh position={[0, 0, 0.005]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.72, 0.9]} />
      <meshStandardMaterial map={calTex(day)} roughness={0.95} />
    </mesh>
    {flip < 1 && prev !== day && (
      <group position={[0, 0.45, 0.012]} rotation={[-Math.PI * 0.95 * eo(flip), 0, 0]}>
        <mesh position={[0, -0.45, 0]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.72, 0.9]} />
          <meshStandardMaterial map={calTex(prev)} roughness={0.95} side={THREE.FrontSide} transparent opacity={1 - ip(flip, [0.45, 0.8], [0, 1])} />
        </mesh>
        <mesh position={[0, -0.45, 0]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.72, 0.9]} />
          <meshStandardMaterial color="#efe8dc" roughness={0.95} side={THREE.BackSide} transparent opacity={1 - ip(flip, [0.45, 0.8], [0, 1])} />
        </mesh>
      </group>
    )}
    <mesh position={[0, 0.47, 0.02]} rotation={[0, 0, Math.PI / 2]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[0.025, 0.025, 0.8, 10]} />
      <meshStandardMaterial color="#5a3a26" />
    </mesh>
  </group>
);

// 台座の3つの灯（白＝GraphCast、金＝AIFS ENS、青緑＝台風専用のAI）。話しているAIの灯だけ点く
const PedLamps: React.FC<{w: number; e: number; c: number; t: number}> = ({w, e, c}) => (
  <group>
    {[[w, C_GC, -0.5], [e, C_EU, 0], [c, C_TC, 0.5]].map(([o, col, x], i) => {
      const a = (x as number) * 0.9 + 0.05;
      const p: V3 = [Math.sin(a) * 1.02, 0.42, Math.cos(a) * 1.02];
      return (
        <group key={i} position={p}>
          <mesh userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.07, 0.08, 0.05, 20]} />
            <meshStandardMaterial color="#9aa6b4" metalness={0.4} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.06, 0]} userData={{lintSkip: true}}>
            <sphereGeometry args={[0.055, 16, 12]} />
            <meshBasicMaterial color={new THREE.Color('#4a5562').lerp(new THREE.Color(col as string), o as number)} toneMapped={false} />
          </mesh>
        </group>
      );
    })}
  </group>
);

// 1000本：遠い線は薄く、端の線は「端の方」で光り、「同じ海岸の町」で町を通る線が明るい青緑に（金のAIと混ぜない）
const TcLines: React.FC<{g: {near: THREE.BufferGeometry; far: THREE.BufferGeometry; edge: THREE.BufferGeometry}; grow: number; conv: number; edge: number; hot: number}> = ({g, grow, conv, edge, hot}) => {
  for (const geo of [g.near, g.far, g.edge]) {
    const n = geo.getAttribute('position').count;
    geo.setDrawRange(0, Math.floor((n * grow) / 2) * 2);
  }
  return (
    <group>
      <lineSegments geometry={g.far} userData={{lintSkip: true}}>
        <lineBasicMaterial color={C_TC} transparent opacity={0.28 * (1 - 0.6 * conv)} depthWrite={false} toneMapped={false} />
      </lineSegments>
      <lineSegments geometry={g.edge} userData={{lintSkip: true}}>
        <lineBasicMaterial color={edge > 0.05 ? '#ff6a4a' : C_TC} transparent opacity={0.3 + 0.6 * edge - 0.2 * conv} depthWrite={false} toneMapped={false} />
      </lineSegments>
      <lineSegments geometry={g.near} userData={{lintSkip: true}}>
        <lineBasicMaterial color={conv > 0.3 ? '#b4fff4' : C_TC} transparent opacity={Math.min(1, 0.45 + 0.5 * conv + 0.3 * hot)} depthWrite={false} toneMapped={false} />
      </lineSegments>
    </group>
  );
};

// 物理の計算のマス目：緯度経度の網＋マスごとの風の矢印。spread で矢印の向きが少しずつずれる。fine は台風のまわりの1マスに寄った時
const GridShell: React.FC<{o: number; t: number; spread: number; fine: boolean}> = ({o, t, spread, fine}) => {
  const geo = useMemo(() => {
    const p: number[] = [];
    for (let lat = -80; lat <= 80; lat += 10) for (let lon = 0; lon < 360; lon += 3) p.push(...ll(lat, lon, GR + 0.02), ...ll(lat, lon + 3, GR + 0.02));
    for (let lon = 0; lon < 360; lon += 10) for (let lat = -80; lat < 80; lat += 3) p.push(...ll(lat, lon, GR + 0.02), ...ll(lat + 3, lon, GR + 0.02));
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    return g;
  }, []);
  const arrows: React.ReactNode[] = [];
  for (let la = -35; la <= 55; la += 10)
    for (let lo = 105; lo <= 175; lo += 10) {
      const i = la * 7 + lo;
      const p = ll(la + 5, lo + 5, GR + 0.03);
      const ang = (la > 20 ? 0 : Math.PI) + Math.sin(t * 0.8 + i) * 0.25 + spread * (rnd(i) - 0.5) * 3.2;
      arrows.push(
        <group key={i} position={p} rotation={tangent(p)}>
          <mesh rotation={[0, 0, ang]} position={[0, 0, 0.004]} userData={{lintSkip: true}}>
            <planeGeometry args={[0.1, 0.018]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.85 * o} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>,
      );
    }
  const ty = ll(16, 137, GR + 0.05);
  return (
    <group>
      <lineSegments geometry={geo} userData={{lintSkip: true}}>
        <lineBasicMaterial color="#cfe6ff" transparent opacity={0.55 * o} depthWrite={false} toneMapped={false} />
      </lineSegments>
      {!fine && arrows}
      {fine && (
        <group position={ty} rotation={tangent(ty)}>
          {/* 1マス（約30km）の枠と、その中に隠れる細い目の壁 */}
          <mesh userData={{lintSkip: true}}>
            <ringGeometry args={[0.07, 0.075, 4, 1, Math.PI / 4]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={o} depthWrite={false} toneMapped={false} />
          </mesh>
          <mesh userData={{lintSkip: true}}>
            <ringGeometry args={[0.018, 0.024, 32]} />
            <meshBasicMaterial color="#ff6a4a" transparent opacity={o * (0.6 + 0.4 * Math.sin(t * 6))} depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      )}
    </group>
  );
};

// 過去の天気の束：本棚の方から40枚の地図が模型へ吸い込まれる
const PastMaps: React.FC<{k: number; earth: THREE.Texture}> = ({k, earth}) => (
  <group>
    {Array.from({length: 40}, (_, i) => {
      const s = cl(k * 1.6 - i / 40);
      if (s <= 0 || s >= 1) return null;
      const from: V3 = [-6.2 + 0.2 * rnd(i), 1.2 + 0.02 * i, 3.2 + 0.4 * rnd(i + 9)];
      const to: V3 = [GC[0], GC[1], GC[2]];
      const pp = lerp3(from, to, sm(s));
      pp[1] += Math.sin(Math.PI * s) * 1.2;
      return (
        <mesh key={i} position={pp} rotation={[-0.5 + s, 0.4 * i, 0]} scale={0.5 * (1 - 0.8 * s)} userData={{lintSkip: true}}>
          <planeGeometry args={[0.8, 0.5]} />
          <meshStandardMaterial map={earth} color="#f2e6cf" side={THREE.DoubleSide} transparent opacity={1 - ip(s, [0.85, 1], [0, 1])} />
        </mesh>
      );
    })}
  </group>
);

// 計算機の棚（物理の計算）：窓ぎわに3台。電気のメーターの針が振れる
const Racks: React.FC<{t: number; k10e: number}> = ({t, k10e}) => (
  <group position={[-1.6, 0, -4.6]} rotation={[0, 0.5, 0]}>
    {[-0.75, 0, 0.75].map((x, i) => (
      <group key={i} position={[x, 0, 0]}>
        <RBox w={0.66} h={1.9} d={0.7} r={0.04} at={[0, 0, 0]} color="#3a4452" shadow={false} />
        {Array.from({length: 9}, (_, j) => (
          <mesh key={j} position={[-0.18 + 0.06 * (j % 3), 0.35 + 0.16 * j, 0.36]} userData={{lintSkip: true}}>
            <boxGeometry args={[0.03, 0.03, 0.01]} />
            <meshBasicMaterial color={Math.sin(t * 9 + i * 3 + j * 1.7) > 0 ? '#7fd1ff' : '#24405a'} toneMapped={false} />
          </mesh>
        ))}
      </group>
    ))}
    {/* 電気のメーター */}
    <group position={[1.35, 0.9, 0.32]}>
      <RBox w={0.5} h={0.5} d={0.12} r={0.04} at={[0, -0.25, 0]} color="#e8dcc6" shadow={false} sink />
      <mesh position={[0, 0, 0.07]} rotation={[0, 0, 0.9 - 1.8 * eo(ip(t, [k10e, k10e + 0.8], [0, 1])) + 0.05 * Math.sin(t * 20)]} userData={{lintSkip: true}}>
        <planeGeometry args={[0.02, 0.36]} />
        <meshBasicMaterial color="#c0392b" />
      </mesh>
    </group>
    <RBox w={0.12} h={0.9} d={0.12} r={0.03} at={[1.35, 0, 0.2]} color="#8a6a4a" shadow={false} />
  </group>
);

// 観測の光の粒：窓の外から模型へ集まる
const ObsFlow: React.FC<{k: number}> = ({k}) => (
  <group>
    {Array.from({length: 60}, (_, i) => {
      const s = ((k * 0.55 + rnd(i)) % 1);
      const a = Math.PI * (0.75 + 0.5 * rnd(i + 3));
      const from: V3 = [Math.sin(a) * 8.6, 0.8 + 2.6 * rnd(i + 7), Math.cos(a) * 8.6];
      const pp = lerp3(from, GC, eo(s));
      return (
        <mesh key={i} position={pp} userData={{lintSkip: true}}>
          <sphereGeometry args={[0.035, 8, 6]} />
          <meshBasicMaterial color="#cfe8ff" transparent opacity={Math.sin(Math.PI * s) * Math.min(1, k * 2)} toneMapped={false} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

// 紙飛行機：同じつもりで51回。spread が小さい日は1か所に、大きい日は散る
const Planes: React.FC<{age: number; spread: number; seed: number}> = ({age, spread, seed}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const v = [0, 0, 0.16, -0.07, 0, -0.08, 0, 0.0, -0.08, 0, 0, 0.16, 0, 0.0, -0.08, 0.07, 0, -0.08, 0, 0, 0.16, 0, -0.03, -0.08, 0, 0, -0.08];
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group>
      {Array.from({length: 51}, (_, i) => {
        const st = i * 0.045;
        const s = cl((age - st) / 1.1);
        if (s <= 0) return null;
        const from: V3 = [2.75, 1.55, 2.6];
        const dx = (rnd(i * 5 + seed * 31) - 0.5) * spread * 2.2, dz = (rnd(i * 7 + seed * 17) - 0.5) * spread * 1.6;
        const to: V3 = [-1.6 + dx, 0.02, 2.7 + dz];
        const pp = lerp3(from, to, s);
        pp[1] = from[1] + (to[1] - from[1]) * s + Math.sin(Math.PI * s) * 0.5;
        const dir = Math.atan2(to[0] - from[0], to[2] - from[2]);
        return (
          <mesh key={i} geometry={geo} position={pp} rotation={[s < 1 ? 0.2 : 0, dir, 0]} userData={{lintSkip: true}}>
            <meshStandardMaterial color={seed === 1 ? '#fbf7ee' : '#fff3dc'} side={THREE.DoubleSide} roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

// すりガラスの板（左上に固定）。kind で小さな2Dの図を足す
const Panel: React.FC<{o: number; p: {title: string; sub?: string; note?: string; accent: string; big?: boolean; kind?: string; a: number; b: number}; t: number}> = ({o, p, t}) => {
  const k = ip(t, [p.a + 0.3, p.a + 1.3], [0, 1]);
  return (
    <div style={{position: 'absolute', left: 100, top: 84, maxWidth: 1180, opacity: o, transform: `translateY(${(1 - eo(o)) * 18}px)`,
      background: 'rgba(246,250,255,0.76)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', border: '2px solid rgba(255,255,255,0.9)', borderLeft: `10px solid ${p.accent}`,
      borderRadius: 26, padding: '20px 40px 22px 36px', boxShadow: '0 12px 40px rgba(20,40,70,0.18)', fontFamily: ZSANS}}>
      <div style={{fontWeight: 900, fontSize: p.big ? 104 : 56, color: '#17263a', lineHeight: 1.1}}>{p.title}</div>
      {p.sub && <div style={{fontWeight: 800, fontSize: 36, color: p.accent === '#ffffff' ? '#5a6a7a' : shade(p.accent), marginTop: 10}}>{p.sub}</div>}
      {p.kind === 'grid' && (
        <div style={{display: 'flex', gap: 10, marginTop: 16}}>
          {Array.from({length: 10}, (_, i) => (
            <div key={i} style={{width: 54, height: 54, borderRadius: 8, background: i < Math.floor(9.1 * k) + (k > 0.98 ? 0 : 0) && i < 9 ? '#2f7fd6' : '#d6dde6', transform: `scale(${i === Math.floor(9 * k) ? 1.1 : 1})`}} />
          ))}
        </div>
      )}
      {p.kind === 'dots' && (
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(50, 12px)', gap: 3, marginTop: 16}}>
          {Array.from({length: 1000}, (_, i) => (
            <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: i === 0 ? '#9a520c' : i < 1000 * ip(t, [p.a + 1.6, p.a + 4.0], [0, 1]) ? '#f29a2e' : '#cfd6de'}} />
          ))}
        </div>
      )}
      {p.kind === 'dots' && <div style={{fontWeight: 800, fontSize: 26, color: '#3a4656', marginTop: 10}}>● 1つ＝予報1回分（イメージ）</div>}
      {p.kind === 'bars' && <Bars t={t} a={p.a} />}
      {p.kind === 'lead' && (
        <div style={{marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12, fontWeight: 800, fontSize: 30, color: '#26364a'}}>
          {[['これまで', 2, '#9aa6b4'], ['台風専用のAI', 3, C_TC]].map(([lb, d, col], i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <div style={{width: 230}}>{lb as string}</div>
              <div style={{height: 34, width: 160 * (d as number) * (i === 1 ? 0.67 + 0.33 * k : 1), background: col as string, borderRadius: 8}} />
              <div>{d as number}日先まで 同じ正確さ</div>
            </div>
          ))}
        </div>
      )}
      {p.kind === 'steps' && (
        <div style={{display: 'flex', gap: 18, marginTop: 16}}>
          {['1日目 窓', '2日目 買い物', '3日目 移動'].map((s2, i) => (
            <div key={i} style={{fontWeight: 900, fontSize: 40, padding: '14px 24px', borderRadius: 14, background: '#fff', border: '3px solid #c9761a', color: '#26364a', opacity: ip(t, [p.a + 0.4 + i * 1.6, p.a + 0.8 + i * 1.6], [0.15, 1])}}>{s2}</div>
          ))}
        </div>
      )}
      {p.kind === 'phone' && (
        <div style={{display: 'flex', alignItems: 'center', gap: 34}}>
          <PhoneBand t={t} a={p.a} />
          <div style={{display: 'flex', flexDirection: 'column', gap: 22, fontWeight: 900, fontSize: 34, color: '#26364a', marginTop: 16}}>
            {[['細い帯', '確かめやすい'], ['広い帯', 'まだ分からない'], ['幅を見て', '早めに動く']].map(([a2, b2], i) => (
              <div key={i} style={{opacity: ip(t, [p.a + 1.0 + i * 0.9, p.a + 1.4 + i * 0.9], [0, 1])}}>
                <span style={{color: '#7a5ac2'}}>{a2}</span> → {b2}
              </div>
            ))}
          </div>
        </div>
      )}
      {p.note && <div style={{fontWeight: 700, fontSize: 24, color: '#4d5b6b', marginTop: 12}}>{p.note}</div>}
    </div>
  );
};
const shade = (hex: string) => {
  const c = new THREE.Color(hex).multiplyScalar(0.72);
  return '#' + c.getHexString();
};
// 最大の風：実際（灰）と AIの見積もり（赤）。くせを直すと差が縮む
const Bars: React.FC<{t: number; a: number}> = ({t, a}) => {
  const fix = ip(t, [a + 7.0, a + 8.2], [0, 1]);
  const real = 560, ai = 560 - 200 * (1 - fix) - 15 * fix;
  return (
    <div style={{marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12, fontWeight: 800, fontSize: 30, color: '#26364a'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{width: 200}}>実際</div>
        <div style={{height: 34, width: real, background: '#7a8a9c', borderRadius: 8}} />
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{width: 200}}>{fix > 0.5 ? 'くせを直す' : 'AIの見積もり'}</div>
        <div style={{height: 34, width: ai, background: fix > 0.5 ? '#2f9e6a' : '#c25b4a', borderRadius: 8}} />
        <div style={{fontWeight: 900, color: fix > 0.5 ? '#2f9e6a' : '#c25b4a'}}>{fix > 0.5 ? '時速 約4km 弱い' : '時速 約50km 弱い'}</div>
      </div>
    </div>
  );
};
// これからの天気（予測）：スマホの画面に、1本の線ではなく幅のある帯
const PhoneBand: React.FC<{t: number; a: number}> = ({t, a}) => {
  const k = ip(t, [a + 0.8, a + 2.2], [0, 1]);
  return (
    <div style={{marginTop: 16, width: 300, height: 420, borderRadius: 36, background: '#1d2633', padding: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.25)'}}>
      <div style={{width: '100%', height: '100%', borderRadius: 26, background: 'linear-gradient(#bcd7ef, #e9f2fa)', position: 'relative', overflow: 'hidden'}}>
        <svg width={272} height={392} viewBox="0 0 272 392">
          <path d="M40 360 C 80 250, 120 200, 200 60" stroke="#ffffff" strokeWidth={4} fill="none" opacity={1 - k} />
          <path d={`M40 360 C ${80 - 50 * k} 250, ${120 - 70 * k} 200, ${200 - 120 * k} 60 L ${200 + 50 * k} 60 C ${120 + 60 * k} 200, ${80 + 40 * k} 250, 40 360 Z`} fill="rgba(122,90,194,0.45)" />
          <circle cx={150} cy={150} r={10} fill="#ff8a3d" />
          <text x={166} y={156} fontSize={22} fontWeight={800} fill="#26364a">あなたの町</text>
        </svg>
      </div>
    </div>
  );
};
