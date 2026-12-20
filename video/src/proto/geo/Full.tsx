// 「AIが数学オリンピックの難問を解く」本編（2026-12-20）。一つの世界＝床が黒板の広場。
// 主役は点数ではなく「人の見本なしに、自分で作った1億問で学んだ」こと。朝→昼→金→夕方へ光が移る。
// 研究の事実は左上のすりガラスの板（出典つき）、架空の高校生は右上の札で分ける。カメラは1画角1回、ゆっくり寄るか引くだけ。
// 台本・声・キーワード時刻は git 外の public/geo/。
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {CharLine, Line, cueOf} from '../cue';
import {Cam, V3, rnd, canvasTex} from '../wx/WX';
import {A, B, C, Dm, SHOP, STU, MINE, EASELS, towers, Plaza, Towers, Easel, Chalk, Dot, FloorText, Arc, Tick, Tri, angOf, SkyDome, Sign, signTex} from './Art';
import {Blob} from '../../DKit';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
const sm = (x: number) => Easing.inOut(Easing.sin)(cl(x));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const lerpC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), cl(k)).getHexString();
// 色の段（0..n-1 の連続値で補間）
const ramp = (cols: string[], x: number) => {
  const i = Math.min(cols.length - 2, Math.max(0, Math.floor(x)));
  return lerpC(cols[i], cols[i + 1], x - i);
};
const rampN = (vals: number[], x: number) => {
  const i = Math.min(vals.length - 2, Math.max(0, Math.floor(x)));
  return vals[i] + (vals[i + 1] - vals[i]) * cl(x - i);
};

// ---- すりガラスの板（左上・セーフエリア内に固定）----
const SRC = 'Trinh ほか, Nature 625（2024）';
const Board: React.FC<{o: number; w?: number; children: React.ReactNode; src?: string}> = ({o, w = 600, children, src}) =>
  o <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 64, top: 54, width: w, opacity: o, transform: `translateY(${(1 - o) * -12}px)`, background: 'rgba(250,248,242,0.62)', backdropFilter: 'blur(16px) saturate(1.2)', WebkitBackdropFilter: 'blur(16px)', border: '1.5px solid rgba(255,255,255,0.75)', borderRadius: 26, boxShadow: '0 10px 34px rgba(20,30,40,0.22)', padding: '24px 32px 20px', fontFamily: ZSANS, color: '#1f2d3d'}}>
      {children}
      {src && <div style={{marginTop: 12, fontSize: 21, fontWeight: 700, color: '#566173'}}>出典：{src}</div>}
    </div>
  );
const Big: React.FC<{c?: string; s?: number; children: React.ReactNode}> = ({c = '#1f2d3d', s = 60, children}) => <div style={{fontSize: s, fontWeight: 900, color: c, lineHeight: 1.15}}>{children}</div>;
const Small: React.FC<{c?: string; s?: number; children: React.ReactNode; o?: number}> = ({c = '#2f3c4c', s = 32, children, o = 1}) => <div style={{fontSize: s, fontWeight: 800, color: c, lineHeight: 1.35, marginTop: 6, opacity: o}}>{children}</div>;


// 7行目：問題文の紙（ことば → AIの読める形）
const paperTex = (kind: 0 | 1) =>
  canvasTex('geo-paper' + kind, 640, 440, (g) => {
    g.fillStyle = kind ? '#1f2a3c' : '#fbf7ec';
    g.fillRect(0, 0, 640, 440);
    g.fillStyle = kind ? '#9fc4ff' : '#566173';
    g.font = `800 30px ${ZSANS}`;
    g.fillText(kind ? 'AIの読める形（例）' : '問題文（ことば）', 34, 56);
    g.fillStyle = kind ? '#e8f0ff' : '#1f2d3d';
    if (kind) {
      g.font = '700 40px monospace';
      ['a b c = triangle', 'cong a b a c', 'd = midpoint b c', '? eqangle ...'].forEach((l, i) => g.fillText(l, 34, 140 + i * 66));
    } else {
      g.font = `800 38px ${ZSANS}`;
      ['三角形ABCで、AB＝AC', 'のとき、角Bと角Cが', '等しいことを示せ。'].forEach((l, i) => g.fillText(l, 34, 150 + i * 70));
    }
  });

type Shot = {id: string; from: number; to: number; a: {pos: V3; look: V3}; b: {pos: V3; look: V3}; fov: number};

export const GEOF: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean; still?: number}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const cue = cueOf(chars);
  const L = (n: number) => lines[n - 1] || {start: 999, dur: 0, text: ''};
  const E = (n: number) => L(n).start + L(n).dur;
  // 語の時刻
  const kMise = cue(1, '見せられなかった'), kImo = cue(1, '数学オリンピック'), kToki = cue(1, '解きました');
  const kTomatta = cue(2, '手が止まった'), kTosh = cue(2, 'としましょう'), kIppon = cue(2, '1本の補助線');
  const k2024 = cue(3, '2024年'), kAG = cue(3, 'アルファジオメトリ'), kOtehon = cue(3, 'お手本'), kJibun = cue(3, '自分で問題');
  const kTen = cue(4, '点を打ち'), kSen = cue(4, '線を引き'), kShomei = cue(4, '証明する'), kOku = cue(4, '1億問'), k900 = cue(4, '900万問');
  const kKoko = cue(5, 'ここに点'), kHojo = cue(5, '補助線を'), kKigou = cue(5, '記号で'), kIppo = cue(5, '一歩ずつ');
  const k30 = cue(6, '30問'), k25 = cue(6, '25問'), k10 = cue(6, '10問');
  const kKika = cue(7, '幾何だけ'), kKakinaoshi = cue(7, '書き直して');
  const kSen1 = cue(8, '1本の線'), kUke = cue(8, '受け取った'), kSaki = cue(8, 'その先へ'), kJisen = cue(8, '自分の線');

  // ---- 画角（1画角1回、ゆっくり寄るか引く。切り替えは行の頭）----
  const s0 = (n: number) => L(n).start - 0.15;
  const shots: Shot[] = [
    {id: 'hook', from: 0, to: s0(2), a: {pos: [0.5, 10.5, 13.5], look: [0, 0.2, -0.8]}, b: {pos: [0.4, 9.4, 12.2], look: [0, 0.2, -0.6]}, fov: 50},
    {id: 'student', from: s0(2), to: s0(3), a: {pos: [-9.0, 2.6, 4.6], look: [-0.6, 0.5, -0.6]}, b: {pos: [-8.5, 2.5, 4.2], look: [-0.6, 0.5, -0.6]}, fov: 46},
    {id: 'shop', from: s0(3), to: s0(4), a: {pos: [2.2, 3.4, 4.0], look: [5.0, 0.4, -1.0]}, b: {pos: [2.6, 3.2, 3.5], look: [5.0, 0.4, -1.0]}, fov: 52},
    {id: 'towers', from: s0(4), to: s0(5), a: {pos: [0.4, 3.2, 6.6], look: [3.8, 2.8, -10.0]}, b: {pos: [-0.2, 4.2, 9.0], look: [3.2, 3.4, -10.0]}, fov: 52},
    {id: 'proof', from: s0(5), to: s0(6), a: {pos: [-2.6, 9.4, 9.4], look: [-0.6, 0, -0.4]}, b: {pos: [-2.4, 8.8, 8.6], look: [-0.6, 0, -0.4]}, fov: 52},
    {id: 'easels', from: s0(6), to: s0(7), a: {pos: [1.4, 3.6, 5.4], look: [-1.6, 1.8, -8.0]}, b: {pos: [1.2, 3.4, 4.6], look: [-1.6, 1.8, -8.0]}, fov: 54},
    {id: 'side', from: s0(7), to: s0(8), a: {pos: [8.6, 3.2, 6.6], look: [0, 0.6, -0.6]}, b: {pos: [8.0, 3.0, 6.0], look: [0, 0.6, -0.6]}, fov: 50},
    {id: 'final', from: s0(8), to: 9999, a: {pos: [-3.0, 2.1, 10.2], look: [-5.4, 0.7, 5.6]}, b: {pos: [-1.0, 4.0, 13.2], look: [-5.4, 0.8, 4.4]}, fov: 50},
  ];
  const si = Math.max(0, shots.findIndex((s) => t >= s.from && t < s.to));
  const S = shots[si];
  const endT = Math.min(S.to, total / FPS);
  // 語の前後（-0.6〜+0.8秒）はカメラを止める「止まる時計」
  const cueTimes = [kToki, kTomatta, kIppon, kJibun, kTen, kSen, kOku, k900, kKoko, kHojo, kKigou, kIppo, k30, k25, k10, kKika, kKakinaoshi, kUke, kSaki, kJisen];
  const moving = (x: number) => (cueTimes.some((c) => x > c - 0.6 && x < c + 0.8) ? 0 : 1);
  const clock = (a: number, b: number) => {
    let acc = 0;
    for (let x = a; x < b; x += 1 / FPS) acc += moving(x);
    return acc;
  };
  const k = sm(clock(S.from, Math.min(t, endT)) / Math.max(0.001, clock(S.from, endT)));
  const pos = lerp3(S.a.pos, S.b.pos, k);
  const look = lerp3(S.a.look, S.b.look, k);
  const shot = S.id;

  // ---- 光の時刻：朝(0) → 昼(1, 3行目) → 金の午後(2, 5〜6行目) → 夕方(3, 8行目) ----
  const ph = ip(t, [0, L(3).start, L(5).start, L(6).start + 2, L(8).start, total / FPS], [0, 1, 1.4, 2, 2.6, 3]);
  const sky = ramp(['#e4eef2', '#e8f2f6', '#f7ead2', '#f6cfa6'], ph); // 地平線（霧の色）
  const skyTop = ramp(['#9cc2dc', '#8fbde0', '#b9c8dc', '#9a8fb8'], ph);
  const sunC = ramp(['#f4f6ff', '#fff6e4', '#ffe0a8', '#ffb070'], ph);
  const sunI = rampN([1.15, 1.45, 1.35, 1.05], ph);
  const hemiI = rampN([0.9, 0.95, 0.85, 0.7], ph);
  const sunPos: V3 = [rampN([-9, -4, 6, 12], ph), rampN([10, 14, 9, 4.5], ph), rampN([6, 4, 3, -2], ph)];
  const lamps = eo(ip(t, [kSaki + 0.03, kSaki + 0.6], [0, 1]));

  // ---- 物の状態 ----
  // 塔：最初は低い → 自分で問題を作るたび少しずつ → 「1億問」で一気に
  const grow = 0.12 * eo(ip(t, [0, 1.5], [0, 1])) + 0.18 * ip(t, [kJibun, kOku - 0.1], [0, 1]) + 0.7 * eo(ip(t, [kOku, kOku + 1.3], [0, 1]));
  const gold = eo(ip(t, [k900, k900 + 0.6], [0, 1])) * (1 - 0.7 * ip(t, [L(5).start, L(5).start + 1], [0, 1]));
  // 予告の金の線（1行目「解きました」）
  const preview = eo(ip(t, [kToki, kToki + 0.6], [0, 1])) * (1 - ip(t, [E(1) + 0.1, L(2).start - 0.05], [0, 1]));
  // 2行目：高校生の試し線（引いては消える）
  const tries: [V3, V3, number][] = [
    [B, [1.2, 0, -0.6], kTomatta + 0.1],
    [C, [-1.6, 0, -1.2], kTomatta + 1.0],
    [A, [-2.0, 0, 2.3], kTomatta + 1.9],
  ];
  const ghost = t > kIppon - 0.1 && t < s0(3) ? 0.55 + 0.45 * Math.sin((t - kIppon) * 6) : 0;
  // 3〜4行目：工房の小さな図（点→線→証明の印）
  const shopFigs = [0, 1, 2, 3, 4].map((i) => {
    const off = [[-0.9, 0.2], [0.9, -0.5], [1.5, 1.1], [-0.3, 1.6], [0.2, -1.7]][i];
    const c: V3 = [5.5 + off[0], 0, -0.7 + off[1]];
    const pts: V3[] = [0, 1, 2].map((q) => [c[0] + Math.cos(q * 2.1 + i) * 0.55, 0, c[2] + Math.sin(q * 2.1 + i) * 0.45]);
    return {c, pts, d: i * 0.18};
  });
  const shopOn = t > kJibun - 0.3 && t < L(5).start + 0.5;
  const early = (i: number) => i < 2;
  const ptK = (d: number, i = 9) => eo(ip(t, early(i) ? [kJibun + d, kJibun + d + 0.3] : [kTen + d, kTen + d + 0.3], [0, 1]));
  const lnK = (d: number, i = 9) => eo(ip(t, early(i) ? [kJibun + 0.5 + d, kJibun + 1.0 + d] : [kSen + d, kSen + d + 0.5], [0, 1]));
  const ckK = (d: number, i = 9) => eo(ip(t, early(i) ? [kJibun + 1.2 + d, kJibun + 1.5 + d] : [kShomei + d, kShomei + d + 0.3], [0, 1]));
  // 飛ぶ紙（工房 → 塔のてっぺん）
  const flyOn = t > kJibun && t < L(5).start;
  const flyClock = flyOn ? clock(kJibun, t) / FPS * 30 / 30 : 0;
  // 5行目：補助線と裏返し
  const dK = eo(ip(t, [kKoko, kKoko + 0.4], [0, 1]));
  const adK = eo(ip(t, [kHojo, kHojo + 0.9], [0, 1]));
  const tick1 = eo(ip(t, [kKigou, kKigou + 0.35], [0, 1]));
  const tick2 = eo(ip(t, [kKigou + 0.7, kKigou + 1.05], [0, 1]));
  const flip = eo(ip(t, [kIppo + 0.03, kIppo + 1.6], [0, 1]));
  const triO = eo(ip(t, [kIppo - 0.3, kIppo], [0, 1])) * (1 - ip(t, [E(5) + 0.6, L(6).start + 0.6], [0, 1]));
  const angK = eo(ip(t, [kIppo + 1.8, kIppo + 2.2], [0, 1]));
  // 6行目：30枚の黒板
  const unsolved = [4, 11, 17, 23, 28];
  const prevSet = [1, 3, 6, 9, 13, 15, 19, 21, 25, 27];
  const solvedOrder = EASELS.map((_, i) => i).filter((i) => !unsolved.includes(i));
  // 8行目：高校生の図（ちがう形の三角形）と、受け取った金の線・自分の線
  const myA: V3 = [MINE[0] + 0.2, 0, MINE[2] - 1.5], myB: V3 = [MINE[0] - 1.3, 0, MINE[2] + 0.4], myC: V3 = [MINE[0] + 1.5, 0, MINE[2] + 0.2];
  const myD: V3 = [(myB[0] + myC[0]) / 2, 0, (myB[2] + myC[2]) / 2];
  const myE: V3 = [(myA[0] + myC[0]) / 2, 0, (myA[2] + myC[2]) / 2];
  const myFig = eo(ip(t, [L(8).start - 0.1, L(8).start + 0.3], [0, 1]));
  const copyK = eo(ip(t, [kUke, kUke + 0.9], [0, 1]));
  const ownK = eo(ip(t, [kJisen, kJisen + 1.0], [0, 1]));

  // ---- アカツキ（光る球）の位置：A の上 → 工房 → D の上 → 図の上 → 高校生のそば ----
  const akaPath: [number, V3, number][] = [
    [0, [0, 2.4, -3.4], 0.85],
    [s0(3) - 0.01, [0, 2.4, -3.4], 0.85],
    [s0(3), [5.6, 1.4, -1.6], 0.5],
    [L(5).start + 0.1, [5.6, 1.4, -1.6], 0.5],
    [kKoko - 0.1, [2.4, 1.7, -2.0], 0.5],
    [E(5) + 0.3, [2.4, 1.7, -2.0], 0.5],
    [L(6).start + 1.2, [0.5, 1.9, -3.0], 0.5],
    [s0(8) - 0.01, [0.5, 1.9, -3.0], 0.5],
    [s0(8), [-4.0, 1.9, 5.0], 0.32],
    [999, [-4.0, 1.9, 5.0], 0.32],
  ];
  let ai = 0;
  while (ai < akaPath.length - 2 && t >= akaPath[ai + 1][0]) ai++;
  const [ta, pa, sa] = akaPath[ai];
  const [tb, pb, sb] = akaPath[ai + 1];
  const ak = sm(ip(t, [ta, tb], [0, 1]));
  const akaP = lerp3(pa, pb, ak);
  const bob = 0.06 * Math.sin(t * 1.6);
  const pulse = (kk: number, d = 0.7) => Math.sin(Math.PI * ip(t, [kk, kk + d], [0, 1]));
  const akaS = (sa + (sb - sa) * ak) * (1 + 0.25 * (pulse(kMise) + pulse(kJibun) + pulse(kKoko)));
  const akaPow = 0.9 * (1 - 0.45 * eo(ip(t, [kUke, kUke + 1], [0, 1])));

  // 語の直後に物を照らす光
  const cueLights: {k: number; p: V3; c: string; pow: number; d: number}[] = [
    {k: kToki, p: [0, 1.6, -0.5], c: '#ffd36a', pow: 5, d: 9},
    {k: kTomatta, p: [STU[0], 1.6, STU[2]], c: '#fff1d0', pow: 6, d: 4},
    {k: kIppon, p: [0, 1.2, -0.5], c: '#ffd36a', pow: 5, d: 7},
    {k: kJibun, p: [SHOP[0], 1.4, SHOP[2]], c: '#bcd6ff', pow: 3, d: 5},
    {k: kSen, p: [5.5, 1.2, -0.7], c: '#bcd6ff', pow: 10, d: 6},
    {k: kOku, p: [2, 6, -12], c: '#fff1d0', pow: 4, d: 18},
    {k: k900, p: [2, 5, -14], c: '#ffc845', pow: 12, d: 22},
    {k: kKoko, p: [Dm[0], 1.0, Dm[2]], c: '#ffd36a', pow: 3, d: 4},
    {k: kHojo, p: [0, 1.4, -0.5], c: '#ffd36a', pow: 5, d: 6},
    {k: kKigou, p: [0, 1.6, 0], c: '#fff6dc', pow: 5, d: 7},
    {k: kIppo, p: [-1.2, 1.4, 0], c: '#7fb0ff', pow: 10, d: 7},
    {k: k25, p: [0, 2.2, -6.5], c: '#ffd36a', pow: 3, d: 8},
    {k: k10, p: [-3.4, 3.0, -8.0], c: '#ffffff', pow: 6, d: 9},
    {k: kUke, p: [MINE[0], 1.2, MINE[2] - 0.6], c: '#ffd36a', pow: 5, d: 4},
    {k: kJisen, p: [MINE[0], 1.4, MINE[2]], c: '#ffd36a', pow: 10, d: 6},
    {k: kKika, p: [0, 1.5, 0], c: '#fff1d0', pow: 3, d: 7},
  ];

  // 人：高校生（架空）
  const stuAt: V3 = t < s0(8) ? STU : [MINE[0] - 0.2, 0, MINE[2] + 1.5];
  const stuRot = t < s0(8) ? Math.atan2(-STU[0] + 0.5, -STU[2] + 0.5) : Math.atan2(MINE[0] - stuAt[0], MINE[2] - stuAt[2]);
  const stuPose = t < s0(8) ? (t > kTomatta && t < kTomatta + 2.6 ? 'whiteboard' : 'think') : t < kUke ? 'think' : t < kSaki ? 'crouch' : t < kJisen + 1.4 ? 'crouch' : 'none';
  const stuFace = t < s0(8) ? (t < kIppon ? 'focus' : 'worried') : t < kUke ? 'thinking' : t < kJisen ? 'focus' : 'happy';

  const PAPER: V3 = [6.3, 1.9, 2.4];
  const paperO = eo(ip(t, [kKika, kKika + 0.4], [0, 1])) * (1 - ip(t, [s0(8) - 0.3, s0(8)], [0, 1]));
  const paperFlip = sm(ip(t, [kKakinaoshi, kKakinaoshi + 0.7], [0, 1]));
  const CNT_P: V3 = [Math.sin(0.42) * 9.9, 0, -Math.cos(0.42) * 9.9];
  const CNT_R = -0.42;
  const SCORE_P: V3 = [Math.sin(-0.36) * 9.9, 0, -Math.cos(-0.36) * 9.9];
  const SCORE_R = 0.36;
  // 板の出入り
  const inOut = (a: number, b: number) => eo(ip(t, [a, a + 0.4], [0, 1])) * (1 - ip(t, [b - 0.35, b], [0, 1]));
  const tagO = eo(ip(t, [kTosh, kTosh + 0.5], [0, 1])) * (1 - ip(t, [s0(3) - 0.3, s0(3)], [0, 1]));
  const agO = inOut(k2024 - 0.05, s0(4));
  const howO = inOut(kKoko - 0.05, s0(6));
  const limO = inOut(kKika - 0.05, s0(8));
  const bar = (kk: number, d = 0.9) => eo(ip(t, [kk, kk + d], [0, 1]));
  const okuNum = t < kOku ? Math.floor(10 ** ip(t, [kTen, kOku - 0.1], [1, 7.6])) : 100000000;
  const okuTxt = t < kTen - 0.3 ? '…' : t < kOku ? Number(okuNum.toPrecision(2)).toLocaleString('ja-JP') + '問' : '1億問';

  return (
    <AbsoluteFill style={{background: sky}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 45, near: 0.05, far: 300, position: [0, 3, 8]}}>
        <Cam pos={pos} look={look} fov={S.fov} />
        <fog attach="fog" args={[sky, 26, 60]} />
        <hemisphereLight args={[lerpC('#eef4ff', '#ffe2c0', ph / 3), '#6a5a40', hemiI + 0.35 * lamps]} />
        <directionalLight position={sunPos} intensity={sunI} color={sunC} />
        <ambientLight intensity={0.18} />
        {cueLights.map((c, i) => {
          const e = eo(ip(t, [c.k, c.k + 0.25], [0, 1])) * (1 - ip(t, [c.k + 0.7, c.k + 1.9], [0, 1]));
          return e > 0.001 ? <pointLight key={'cl' + i} position={c.p} intensity={1.7 * c.pow * e} distance={c.d} color={c.c} /> : null;
        })}
        <SkyDome top={skyTop} bottom={sky} />
        <Plaza lamps={lamps} />
        <Towers grow={grow} gold={gold} />
        {/* 世界の中の数字：問題の数のカウンター（右奥）と、30問の得点板（左奥） */}
        <Sign p={CNT_P} rot={CNT_R} w={6.0} h={3.0} post={1.9} glow={pulse(kOku, 1.0) + 0.6 * pulse(k900, 0.8)} tex={signTex('cnt' + okuTxt + (gold > 0.3 ? 'g' : ''), 1024, 512, (g) => {
          g.fillStyle = 'rgba(240,240,230,0.9)';
          g.font = `800 52px ${ZSANS}`;
          g.fillText('AIが自分で作った問題と証明', 56, 92);
          g.fillStyle = '#ffffff';
          g.font = `900 ${okuTxt.length > 6 ? 150 : 190}px ${ZSANS}`;
          g.fillText(okuTxt, 56, 290);
          if (gold > 0.3) {
            g.fillStyle = 'rgba(200,210,205,0.35)';
            g.fillRect(56, 340, 900, 40);
            g.fillStyle = '#ffc845';
            g.fillRect(56, 340, 900 * 0.09, 40);
            g.font = `900 56px ${ZSANS}`;
            g.fillText('うち900万問は、補助線が要る', 56, 450);
          }
        })} />
        <Sign p={SCORE_P} rot={SCORE_R} w={5.8} h={3.17} post={1.9} glow={pulse(k25, 1.0)} tex={signTex('score' + (t > k25 ? 1 : 0) + (t > k10 ? 1 : 0) + (t > k30 ? 1 : 0), 1024, 560, (g) => {
          g.fillStyle = 'rgba(240,240,230,0.9)';
          g.font = `800 48px ${ZSANS}`;
          g.fillText('数学オリンピックの幾何30問（2000年以降）', 50, 84);
          g.font = `800 40px ${ZSANS}`;
          g.fillText('時間内に解けた数', 50, 140);
          if (t > k30) {
            for (let i = 0; i < 30; i++) {
              g.strokeStyle = 'rgba(240,240,230,0.7)';
              g.lineWidth = 3;
              g.strokeRect(50 + i * 30, 180, 24, 24);
              if (t > k25 && i < 25) { g.fillStyle = '#ffc845'; g.fillRect(52 + i * 30, 182, 20, 20); }
            }
          }
          if (t > k25) {
            g.fillStyle = '#ffc845';
            g.font = `900 120px ${ZSANS}`;
            g.fillText('25問', 50, 350);
            g.font = `800 44px ${ZSANS}`;
            g.fillText('AlphaGeometry', 340, 340);
          }
          if (t > k10) {
            g.fillStyle = '#e8eef8';
            g.font = `900 80px ${ZSANS}`;
            g.fillText('10問', 50, 480);
            g.font = `800 40px ${ZSANS}`;
            g.fillText('それまでの一番の方法', 260, 470);
          }
        })} />
        {EASELS.map((e, i) => {
          const order = solvedOrder.indexOf(i);
          const lit = order < 0 ? 0 : eo(ip(t, [k25 + order * 0.045, k25 + order * 0.045 + 0.25], [0, 1])) * (1 - ip(t, [E(7), E(7) + 1], [0, 0.4]));
          const prev = prevSet.includes(i) ? eo(ip(t, [k10, k10 + 0.4], [0, 1])) * (1 - ip(t, [s0(7), s0(7) + 0.5], [0, 1])) : 0;
          const pop = pulse(k30 + i * 0.02, 0.5);
          return <Easel key={i} p={e.p} rot={e.rot} i={i} lit={lit} prev={prev} pop={pop} />;
        })}

        {/* 大きな図：二等辺三角形 ABC（AB＝AC） */}
        <Chalk a={A} b={B} />
        <Chalk a={B} b={C} />
        <Chalk a={C} b={A} />
        {([[A, 'A', [0, 0, -0.75]], [B, 'B', [-0.6, 0, 0.45]], [C, 'C', [0.6, 0, 0.45]]] as [V3, string, V3][]).map(([p, n, o]) => (
          <group key={n}>
            <Dot p={p} />
            <FloorText p={[p[0] + o[0], 0, p[2] + o[2]]} text={n} s={0.75} />
          </group>
        ))}
        {/* 予告の金の線（1行目） */}
        <Chalk a={A} b={Dm} col="#ffc845" w={0.12} o={preview} y={0.014} />
        {/* 2行目：試し線（引いては消える）と、足りない1本の影 */}
        {tries.map(([a, b, k0], i) => {
          const kk = eo(ip(t, [k0, k0 + 0.6], [0, 1]));
          const o = 1 - ip(t, [k0 + 0.9, k0 + 1.4], [0, 1]);
          return t > k0 && t < s0(3) ? <Chalk key={'try' + i} a={a} b={b} k={kk} o={0.8 * o} w={0.05} /> : null;
        })}
        {ghost > 0 && <Chalk a={A} b={Dm} col="#ffd36a" w={0.08} o={0.5 * ghost} dash y={0.014} />}
        {/* 5行目：D と補助線 AD、等しい印、裏返す三角形、等しい角 */}
        {dK > 0.001 && (
          <group>
            <Dot p={Dm} r={0.13 + 0.12 * pulse(kKoko, 0.6)} col="#ffc845" o={dK} />
            <FloorText p={[Dm[0], 0, Dm[2] + 0.62]} text="D" s={0.75} col="#ffd36a" o={dK} />
          </group>
        )}
        <Chalk a={A} b={Dm} col="#ffc845" w={0.12} k={adK} o={t > kHojo ? 1 - ip(t, [L(6).start + 0.6, L(6).start + 1.4], [0, 0.6]) : 0} y={0.015} />
        <Tick a={A} b={B} o={tick1} />
        <Tick a={A} b={C} o={tick1} />
        <Tick a={B} b={Dm} n={2} o={tick2} />
        <Tick a={Dm} b={C} n={2} o={tick2} />
        <Tri p={[A, Dm, C]} col="#ffd36a" o={0.22 * triO * flip} y={0.026} />
        {triO > 0.001 && (
          <group position={[0, 0.04, 0]} rotation={[0, 0, -Math.PI * flip]}>
            <Tri p={[A, B, Dm]} col="#5a9bff" o={0.45 * triO} y={0} />
          </group>
        )}
        <Arc c={B} r={0.85} a0={0} a1={angOf(B, A)} o={angK * (1 - ip(t, [L(6).start + 0.6, L(6).start + 1.4], [0, 1]))} />
        <Arc c={C} r={0.85} a0={angOf(C, A)} a1={Math.PI} o={angK * (1 - ip(t, [L(6).start + 0.6, L(6).start + 1.4], [0, 1]))} />

        {/* 3〜4行目：工房の小さな図（点→線→証明の印） */}
        {shopOn &&
          shopFigs.map((F, i) => (
            <group key={'sf' + i}>
              {F.pts.map((p, q) => (
                <Dot key={q} p={p} r={0.07} o={ptK(F.d, i)} col="#dfeaff" />
              ))}
              {F.pts.map((p, q) => (
                <Chalk key={'l' + q} a={p} b={F.pts[(q + 1) % 3]} k={lnK(F.d, i)} w={0.035} col="#dfeaff" />
              ))}
              <FloorText p={[F.c[0] + 0.65, 0, F.c[2] - 0.5]} text="✓" s={0.55} col="#8ff0b8" o={ckK(F.d, i)} />
            </group>
          ))}
        {/* 飛ぶ紙（工房 → 塔） */}
        {flyOn &&
          Array.from({length: 12}, (_, i) => {
            const per = t > kOku ? 0.9 : 1.6;
            const q = ((flyClock) / per + i / 12) % 1;
            const far = towers.filter((q) => Math.abs(q.x) > 7.5);
            const T = far[(i * 7) % far.length];
            const th = T.h * (0.12 + 0.88 * grow);
            const s: V3 = [5.6, 1.4, -1.6];
            const e: V3 = [T.x, th + 0.3, T.z];
            const p = lerp3(s, e, q);
            p[1] += Math.sin(Math.PI * q) * 1.6;
            const o = Math.sin(Math.PI * q);
            return (
              <mesh key={'fly' + i} position={p} rotation={[0.4 + q * 2, i + q * 3, 0.2]} userData={{lintSkip: true}}>
                <boxGeometry args={[0.42, 0.01, 0.56]} />
                <meshStandardMaterial color="#fffaf0" transparent opacity={o} />
              </mesh>
            );
          })}

        {/* 8行目：高校生の図・受け取った金の線・自分の線 */}
        {myFig > 0.001 && (
          <group>
            <Chalk a={myA} b={myB} w={0.05} o={myFig} />
            <Chalk a={myB} b={myC} w={0.05} o={myFig} />
            <Chalk a={myC} b={myA} w={0.05} o={myFig} />
            <Chalk a={myA} b={myD} w={0.07} col="#ffc845" k={copyK} />
            <Chalk a={myB} b={myE} w={0.07} col={lerpC('#f3f1e6', '#ffe08a', ownK)} k={ownK} y={0.013} />
          </group>
        )}

        {/* 人：高校生（架空）と、接地の影 */}
        <Blob p={stuAt} s={[0.45, 0.45]} o={0.9} />
        <Blob p={[akaP[0], 0, akaP[2]]} s={[akaS * 1.4, akaS * 1.4]} o={Math.max(0.15, 0.7 - akaP[1] * 0.15)} />
        <Person2 at={stuAt} rotY={stuRot} s={2.0} pose={stuPose as any} outfit="blazer" top="#3d4f7a" skirt="#4a5672" hairStyle="pony2" hair="#3a2a22" skin="#f0c9a6" face={stuFace as any} t={t} />
        {/* アカツキ */}
        <group position={[akaP[0], akaP[1] + bob, akaP[2]]} userData={{float: true}}>
          <AiNet2 f={f} s={akaS} col="#2f6dff" power={akaPow} />
          <mesh>
            <sphereGeometry args={[akaS * 0.42, 24, 16]} />
            <meshStandardMaterial color="#1d3a8a" emissive="#2f6dff" emissiveIntensity={0.5} roughness={0.4} />
          </mesh>
          <pointLight intensity={1.2 * akaPow} distance={3.5} color="#8fb8ff" />
        </group>
        {/* 7行目：問題文の紙（人が書き直す） */}
        {paperO > 0.001 && (
          <group position={PAPER} rotation={[0, Math.atan2(pos[0] - PAPER[0], pos[2] - PAPER[2]), 0]} userData={{float: true}}>
            <mesh scale={[Math.max(0.02, Math.abs(Math.cos(Math.PI * paperFlip))), 1, 1]} userData={{lintSkip: true}}>
              <planeGeometry args={[2.2, 1.51]} />
              <meshBasicMaterial map={paperTex(paperFlip > 0.5 ? 1 : 0)} transparent opacity={paperO} toneMapped={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )}
        {lint ? <SceneLint s={f} tag={'3D ' + shot} /> : null}
      </ThreeCanvas>

      {/* 右上：架空の札 */}
      {tagO > 0.01 && (
        <div style={{position: 'absolute', right: 64, top: 54, opacity: Math.min(1, tagO), background: 'rgba(40,34,30,0.62)', backdropFilter: 'blur(10px)', color: '#fff', borderRadius: 16, padding: '10px 22px', fontFamily: ZSANS, fontWeight: 800, fontSize: 28}}>たとえの高校生（架空）</div>
      )}
      {/* 3行目：何のAIか */}
      <Board o={agO} src={SRC} w={660}>
        <Big s={58}>AlphaGeometry</Big>
        <Small s={32}>アルファジオメトリ</Small>
        <Small s={30} c="#566173">Google DeepMind（2024年）</Small>
        <div style={{marginTop: 16}}>
          <div style={{fontSize: 34, fontWeight: 800, color: '#7a8493', textDecoration: 'line-through', opacity: bar(kOtehon)}}>人の解き方のお手本</div>
          <div style={{fontSize: 40, fontWeight: 900, color: '#2f6dff', opacity: bar(kJibun), marginTop: 4}}>→ 自分で作った問題で学ぶ</div>
        </div>
      </Board>
      {/* 5行目：しくみ */}
      <Board o={howO} src={SRC} w={640}>
        <Small s={28} c="#566173">しくみ（例：教科書の二等辺三角形）</Small>
        <div style={{display: 'flex', gap: 12, marginTop: 8}}>
          <div style={{flex: 1, background: 'rgba(255,214,106,0.35)', borderRadius: 14, padding: '10px 14px', opacity: bar(kKoko, 0.5)}}>
            <div style={{fontSize: 32, fontWeight: 900}}>言葉のAI</div>
            <div style={{fontSize: 27, fontWeight: 800}}>補助線の案を出す</div>
          </div>
          <div style={{flex: 1, background: 'rgba(90,155,255,0.22)', borderRadius: 14, padding: '10px 14px', opacity: bar(kKigou, 0.5)}}>
            <div style={{fontSize: 32, fontWeight: 900}}>記号の推論</div>
            <div style={{fontSize: 27, fontWeight: 800}}>一歩ずつ確かめる</div>
          </div>
        </div>
        {([['AB＝AC（はじめから）', kKigou], ['BD＝DC（Dは真ん中）', kKigou + 0.7], ['ADは2つの三角形で共通', kIppo], ['だから ∠B＝∠C', kIppo + 1.8]] as [string, number][]).map(([l, kk], i) => (
          <div key={l} style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, opacity: bar(kk, 0.4)}}>
            <span style={{fontSize: 34, fontWeight: 900, color: i === 3 ? '#b05a00' : '#2a9a5a'}}>✓</span>
            <span style={{fontSize: 34, fontWeight: 900, color: i === 3 ? '#a04a00' : '#1f2d3d'}}>{l}</span>
          </div>
        ))}
      </Board>
      {/* 7行目：限界 */}
      <Board o={limO} w={860}>
        <Big s={42}>ただし</Big>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, opacity: bar(kKika, 0.4)}}>
          <div style={{width: 16, height: 16, borderRadius: 8, background: '#e0742a'}} />
          <span style={{fontSize: 40, fontWeight: 900}}>解けたのは幾何だけ</span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, opacity: bar(kKakinaoshi - 1.2, 0.4)}}>
          <div style={{width: 16, height: 16, borderRadius: 8, background: '#e0742a'}} />
          <span style={{fontSize: 36, fontWeight: 900}}>問題文は、人がAIの読める形に書き直した</span>
        </div>
      </Board>

      {/* 字幕 */}
      {lines.map((ln, li) =>
        t >= ln.start - 0.2 && t < ln.start + ln.dur + 0.3 ? (
          <div key={li} style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
            <span style={{display: 'inline-block', maxWidth: 1760, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>
              {(() => {
                const sents = ln.text.split(/(?<=。)/).filter((x) => x.trim());
                const ch = chars[li];
                let p2 = 0, cur = sents[0];
                for (const sn of sents) {
                  if (ch && t >= ch.t[p2] - 0.1) cur = sn;
                  p2 += sn.length;
                }
                return cur;
              })()}
            </span>
          </div>
        ) : null,
      )}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`geo/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="geo/bgm.m4a" gain={0.8} />
    </AbsoluteFill>
  );
};
