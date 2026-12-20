// 「声を失った人の言葉」本編（2026-12-20）。夕方の食卓1つの世界で、夕方→暮れ→夜へ光が移る。
// 研究の事実は左上の板（出典つき）、架空の家族は右上の札で分ける。カメラは1画角1回、ゆっくり寄るか引くだけ。
// 台本・声・キーワード時刻・画面の文は git 外の public/voice/。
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
import {Cam, V3, canvasTex} from '../wx/WX';
import {PS, Room, Table, Chair, TOP} from './Art';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
const eb = (x: number) => Easing.out(Easing.back(1.5))(cl(x));
const sm = (x: number) => Easing.inOut(Easing.sin)(cl(x));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const lerpC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), cl(k)).getHexString();

export type Extra = {sent: string; wrong: [string, string]; talk2: string; mail: string};

// 宙の文：shown 文字まで出す。wrong=[正しい語, ちがう語] を k だけ橙に置きかえる
const sentTex = (text: string, shown: number, wrong: [string, string] | null, wk: number) =>
  canvasTex(`vf-sent-${text}-${shown}-${wrong ? wrong[1] : ''}-${wk.toFixed(1)}`, 2048, 256, (g) => {
    g.clearRect(0, 0, 2048, 256);
    g.font = `900 124px ${ZSANS}`;
    g.textBaseline = 'middle';
    const src = wrong && wk > 0.5 ? text.replace(wrong[0], wrong[1]) : text;
    const wi = wrong ? src.indexOf(wk > 0.5 ? wrong[1] : wrong[0]) : -1;
    const wl = wrong ? (wk > 0.5 ? wrong[1] : wrong[0]).length : 0;
    const chars = [...src];
    const full = g.measureText(src).width;
    let x = 1024 - full / 2;
    chars.forEach((c, i) => {
      const w = g.measureText(c).width;
      if (i < shown) {
        const bad = wi >= 0 && i >= wi && i < wi + wl && wk > 0;
        g.lineWidth = 18;
        g.strokeStyle = '#1b2a3d';
        g.strokeText(c, x, 128);
        g.fillStyle = bad ? lerpC('#ffffff', '#ff9a3c', wk) : '#ffffff';
        g.fillText(c, x, 128);
      }
      x += w;
    });
  });
// タブレットの画面：0=話す文の欄 1=メール
const screenTex = (kind: 0 | 1, text: string) =>
  canvasTex('vf-scr' + kind + text, 512, 340, (g) => {
    g.fillStyle = '#f4f8ff';
    g.fillRect(0, 0, 512, 340);
    g.fillStyle = '#2f6dff';
    g.fillRect(0, 0, 512, 46);
    g.fillStyle = '#fff';
    g.font = `800 26px ${ZSANS}`;
    g.fillText(kind === 0 ? '●  話そうとする信号 → 文' : '✉  メール', 18, 32);
    g.fillStyle = '#26364a';
    g.font = `800 34px ${ZSANS}`;
    const lines = text.match(/.{1,13}/g) || [];
    lines.slice(0, 4).forEach((l, i) => g.fillText(l, 22, 110 + i * 50));
    g.fillStyle = '#c9d6ea';
    if (kind === 1) for (let i = 0; i < 3; i++) g.fillRect(22, 230 + i * 30, 300 + i * 40, 12);
  });

const envTex = () =>
  canvasTex('vf-env', 256, 180, (g) => {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(8, 8, 240, 164, 16);
    g.fill();
    g.strokeStyle = '#2f6dff';
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(20, 24);
    g.lineTo(128, 104);
    g.lineTo(236, 24);
    g.stroke();
  });
// ---- 2Dの板（左上）----
const Board: React.FC<{o: number; w?: number; children: React.ReactNode; src?: string}> = ({o, w = 620, children, src}) =>
  o <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 44, top: 40, width: w, opacity: o, transform: `translateY(${(1 - o) * -14}px)`, background: 'rgba(252,248,240,0.93)', borderRadius: 26, boxShadow: '0 10px 34px rgba(0,0,0,0.25)', padding: '26px 34px 22px', fontFamily: ZSANS, color: '#26364a'}}>
      {children}
      {src && <div style={{marginTop: 14, fontSize: 22, fontWeight: 700, color: '#6a7482'}}>出典：{src}</div>}
    </div>
  );
const Big: React.FC<{c?: string; s?: number; children: React.ReactNode}> = ({c = '#26364a', s = 64, children}) => <div style={{fontSize: s, fontWeight: 900, color: c, lineHeight: 1.15}}>{children}</div>;
const Small: React.FC<{c?: string; s?: number; children: React.ReactNode}> = ({c = '#3a4656', s = 30, children}) => <div style={{fontSize: s, fontWeight: 800, color: c, lineHeight: 1.35, marginTop: 6}}>{children}</div>;
const SRC23 = 'Willett ほか, Nature 2023';
const SRC26 = 'Nature Medicine 2026（UC Davis ほか）';

type Shot = {id: string; from: number; to: number; a: {pos: V3; look: V3}; b: {pos: V3; look: V3}; fov: number};

export const VOICEF: React.FC<{lines: Line[]; chars: CharLine[]; total: number; extra: Extra; lint?: boolean}> = ({lines, chars, total, extra, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const cue = cueOf(chars);
  const L = (n: number) => lines[n - 1] || {start: 999, dur: 0, text: ''};
  const E: Extra = extra || {sent: '', wrong: ['', ''], talk2: '', mail: ''};
  // 語の時刻
  const kMoji = cue(1, '文字になる'), k2nen = cue(1, '2年近く');
  const kTosh = cue(2, 'としましょう'), kYushoku = cue(2, '夕食');
  const kDenkyoku = cue(4, '小さな電極'), kKokoro = cue(4, '心ではなく'), kKuchi = cue(4, '口や舌');
  const kKakera = cue(5, '音のかけら'), kBun = cue(5, '文にします'), k62 = cue(5, '62語'), k3bai = cue(5, '3倍');
  const k125 = cue(6, '12万5千語'), k238 = cue(6, '23.8'), k4go = cue(6, '4語に1語');
  const k2026 = cue(7, '2026年'), kBetsu = cue(7, '別の参加者'), kHobo = cue(7, 'ほぼ2年'), kMail = cue(7, 'メール'), kKazoku = cue(7, '家族と話す');
  const k56 = cue(8, '56語'), k99 = cue(8, '99');
  const kHitori = cue(9, '参加者は1人'), kShujutsu = cue(9, '頭の手術'), kNihon = cue(9, '日本語');
  const kModoru = cue(10, '戻ってくる'), kHakobu = cue(10, '言葉を運ぶ'), kHonnin = cue(10, '本人です');

  // 画角（1画角1回、ゆっくり寄るか引く。切り替えは行の頭）
  const shots: Shot[] = [
    {id: 'enter', from: 0, to: L(2).start - 0.15, a: {pos: [-0.2, 1.75, 4.6], look: [0.2, 1.0, -0.6]}, b: {pos: [-0.25, 1.6, 3.7], look: [0.15, 1.0, -0.5]}, fov: 50},
    {id: 'over', from: L(2).start - 0.15, to: L(4).start - 0.15, a: {pos: [2.35, 1.6, 2.0], look: [-1.0, 1.1, 0.15]}, b: {pos: [2.1, 1.55, 1.75], look: [-1.0, 1.1, 0.2]}, fov: 40},
    {id: 'profile', from: L(4).start - 0.15, to: L(5).start - 0.15, a: {pos: [-0.2, 1.4, 3.0], look: [-1.2, 1.1, 0.2]}, b: {pos: [-0.3, 1.38, 2.6], look: [-1.2, 1.1, 0.2]}, fov: 40},
    {id: 'tablet', from: L(5).start - 0.15, to: L(6).start - 0.15, a: {pos: [0.65, 1.55, 2.8], look: [-0.15, 1.15, 0.2]}, b: {pos: [0.5, 1.5, 2.45], look: [-0.15, 1.15, 0.2]}, fov: 48},
    {id: 'close', from: L(6).start - 0.15, to: L(7).start - 0.15, a: {pos: [0.55, 1.55, 2.45], look: [-0.3, 1.25, 0.3]}, b: {pos: [0.5, 1.52, 2.2], look: [-0.3, 1.25, 0.3]}, fov: 46},
    {id: 'corner', from: L(7).start - 0.15, to: L(8).start - 0.15, a: {pos: [2.7, 1.75, 3.4], look: [-0.2, 1.15, -0.9]}, b: {pos: [2.45, 1.7, 3.05], look: [-0.2, 1.15, -0.9]}, fov: 50},
    {id: 'side', from: L(8).start - 0.15, to: L(9).start - 0.15, a: {pos: [1.7, 1.75, 2.5], look: [-0.8, 1.05, 0.1]}, b: {pos: [1.55, 1.7, 2.25], look: [-0.8, 1.05, 0.1]}, fov: 44},
    {id: 'wide', from: L(9).start - 0.15, to: L(10).start - 0.15, a: {pos: [0.5, 1.95, 4.5], look: [0.3, 1.2, -1]}, b: {pos: [0.55, 2.05, 4.9], look: [0.3, 1.2, -1]}, fov: 52},
    {id: 'final', from: L(10).start - 0.15, to: 9999, a: {pos: [1.5, 1.75, 3.4], look: [-0.1, 1.1, -0.2]}, b: {pos: [1.9, 2.05, 4.3], look: [-0.1, 1.1, -0.3]}, fov: 50},
  ];
  const si = Math.max(0, shots.findIndex((s) => t >= s.from && t < s.to));
  const S = shots[si];
  const endT = Math.min(S.to, total / FPS);
  const k = sm(ip(t, [S.from, endT], [0, 1]));
  const pos = lerp3(S.a.pos, S.b.pos, k);
  const look = lerp3(S.a.look, S.b.look, k);
  const shot = S.id;

  // 光の時刻：夕方(0) → 暮れ(1, 4行目) → 夜(2, 8〜9行目) → 灯り（10行目「戻ってくる」）
  const ph = ip(t, [L(4).start, L(4).start + L(4).dur, L(8).start, L(9).start + 1], [0, 1, 1, 2]);
  const lamp = eo(ip(t, [kModoru, kModoru + 0.8], [0, 1]));
  // 7行目：季節の早送り（窓の外・カレンダー）
  const sOn = t > k2026 - 0.1 && t < L(8).start - 0.2;
  const sp = ip(t, [kHobo, kMail - 0.2], [0, 1]); // 0..1 で一巡り半
  const seg = (a: number, b: number) => (sOn ? Math.sin(Math.PI * ip(sp, [a, b], [0, 1])) : 0);
  const season = {day: Math.max(seg(0, 0.3) + seg(0.75, 1.05), t > k2026 && t < kHobo + 0.5 ? eo(ip(t, [k2026, k2026 + 0.4], [0, 1])) * (1 - ip(t, [kHobo, kHobo + 0.5], [0, 0.3])) : 0), rain: seg(0.15, 0.45), snow: seg(0.4, 0.7), sakura: seg(0.62, 0.92)};
  const month = sOn ? [6, 7, 9, 11, 1, 2, 4, 5][Math.min(7, Math.floor(sp * 8))] : t > L(8).start ? 5 : 11;
  const hour = ip(t, [0, L(4).start, L(8).start, total / FPS], [17.4, 17.8, 18.6, 19.6]);
  const tabOn = ip(t, [kDenkyoku, kDenkyoku + 0.6], [0.15, 1]) * (t < kModoru ? 1 : 1 - 0.5 * ip(t, [kHonnin, kHonnin + 1], [0, 1]));
  const tab = t < kMoji ? 0 : t < L(4).start ? 0.8 * Math.sin(Math.PI * ip(t, [kMoji, kMoji + 2.4], [0, 1])) : tabOn;
  const screen = t > kMail - 0.1 && t < kKazoku ? screenTex(1, E.mail) : screenTex(0, t > kKazoku && t < L(8).start ? E.talk2 : E.sent);

  // 光の量（連続）
  const lit = (a: number, b: number, c: number) => (ph < 1 ? a + (b - a) * ph : b + (c - b) * (ph - 1));
  const hemiI = lit(0.95, 0.75, 0.5) + 0.35 * lamp;
  const hemiSky = ph < 1 ? lerpC('#ffe6c4', '#d8b4a4', ph) : lerpC('#d8b4a4', '#a8a8c8', ph - 1);
  const sunI = lit(2.3, 1.0, 0.45);
  const sunC = ph < 1 ? lerpC('#ffc27a', '#e89a7a', ph) : lerpC('#e89a7a', '#6a7aa8', ph - 1);
  const bg = ph < 1 ? lerpC('#f4cf9c', '#8a7690', ph) : lerpC('#8a7690', '#2a3350', ph - 1);
  const tabLight = 0.8 * tab;

  // 宙の文
  const sentLen = [...E.sent].length;
  let sentShown = 0, sentO = 0, wrongK = 0, sentText = E.sent;
  let sentAt: V3 = [0.05, 1.5, 0.35];
  if (t >= kMoji - 0.1 && t < kMoji + 2.4) {
    // 1行目「文字になる」：タブレットから文が一瞬立ち上がる（予告）
    sentShown = Math.floor(ip(t, [kMoji, kMoji + 0.8], [0, sentLen]));
    sentO = eo(ip(t, [kMoji, kMoji + 0.3], [0, 1])) * (1 - ip(t, [kMoji + 1.8, kMoji + 2.4], [0, 1]));
    sentAt = [-0.1, 1.25 + 0.15 * ip(t, [kMoji, kMoji + 2.4], [0, 1]), 0.55];
  }
  if (t >= L(3).start - 0.1 && t < L(4).start - 0.2) {
    // 3行目：声にならない問い（宙に薄く出て、崩れて消える）
    sentShown = sentLen;
    sentO = 0.8 * eo(ip(t, [L(3).start, L(3).start + 0.5], [0, 1])) * (1 - ip(t, [L(3).start + L(3).dur, L(4).start - 0.3], [0, 1]));
    sentAt = [0, 1.55 + 0.15 * ip(t, [L(3).start, L(4).start], [0, 1]), 0.25];
  }
  if (t >= kBun - 0.1 && t < L(7).start - 0.2) {
    sentShown = Math.floor(ip(t, [kBun, kBun + 1.6], [0, sentLen]));
    sentO = 1;
    sentAt = [shot === 'close' ? 0.05 : 0.45, 1.5, 0.35];
    wrongK = eo(ip(t, [k238, k238 + 0.5], [0, 1])) * (1 - eo(ip(t, [L(6).start + L(6).dur, L(6).start + L(6).dur + 0.6], [0, 1])));
  }
  if (t >= kKazoku && t < L(8).start - 0.2) {
    sentText = E.talk2;
    sentShown = Math.floor(ip(t, [kKazoku, kKazoku + 1.0], [0, [...E.talk2].length]));
    sentO = 1;
  }
  if (t >= kModoru - 0.1) {
    sentShown = sentLen;
    sentO = eo(ip(t, [kModoru, kModoru + 0.6], [0, 1]));
    sentAt = [0.05, 1.55, 0.3];
  }
  const pop = (kk: number) => 0.35 * Math.sin(Math.PI * ip(t, [kk, kk + 0.6], [0, 1]));
  const sentPop = 1 + pop(kBun) + pop(kKazoku) + 0.25 * pop(kModoru);
  // 「口や舌」で口元から広がる青い輪（話そうとする動き）
  const mouthK = ip(t, [kKuchi, kKuchi + 1.6], [0, 1]);
  const sentTx = sentO > 0.01 ? sentTex(sentText, sentShown, wrongK > 0 ? E.wrong : null, Math.round(wrongK * 10) / 10) : null;
  // 音のかけら（タブレットから上がる光の粒）
  const partO = t > kKakera && t < L(6).start ? 1 - ip(t, [kKakera + 3.5, kKakera + 4.5], [0, 1]) : 0;
  // アカツキ（タブレットの上の小さな光）
  const akaOn = eo(ip(t, [kDenkyoku, kDenkyoku + 0.8], [0, 1]));
  const akaPow = akaOn * (1 - 0.65 * eo(ip(t, [kHonnin, kHonnin + 1.0], [0, 1])));
  const akaS = 0.03 + 0.07 * akaOn * (1 - 0.4 * eo(ip(t, [kHonnin, kHonnin + 1.0], [0, 1])));
  // 父の顔を照らす光（「本人です」）
  const faceLit = eo(ip(t, [kHonnin, kHonnin + 0.6], [0, 1]));
  const honPulse = Math.sin(Math.PI * ip(t, [kHonnin, kHonnin + 1.4], [0, 1]));
  // 語の直後に物を照らす光
  const cueLights: {k: number; p: V3; c: string; pow: number; d: number}[] = [
    {k: kMoji, p: [-0.35, 0.85, 0.75], c: '#cfe4ff', pow: 2, d: 1.0},
    {k: kYushoku, p: [0.1, 0.85, 0.3], c: '#ffd9a0', pow: 2, d: 1.2},
    {k: kDenkyoku, p: [-0.35, 0.85, 0.75], c: '#9cc4ff', pow: 2, d: 1.0},
    {k: k62, p: [-0.35, 0.85, 0.75], c: '#9cc4ff', pow: 2, d: 1.0},
    {k: k238, p: [-0.35, 0.85, 0.75], c: '#ffb070', pow: 2, d: 1.0},
    {k: k2026, p: [1.3, 1.6, -2.0], c: '#fff1c4', pow: 4, d: 2.5},
    {k: k56, p: [-0.35, 0.85, 0.75], c: '#9cc4ff', pow: 2, d: 1.0},
    {k: k99, p: [-0.35, 0.85, 0.75], c: '#9cc4ff', pow: 2, d: 1.0},
  ];
  // 人の表情・動き
  const dadFace = t < L(4).start ? 'sad' : t < kBun ? 'focus' : t < k238 ? 'talk' : t < L(7).start ? 'thinking' : t < L(8).start ? 'smile' : t < kModoru ? 'thinking' : t < kHonnin ? 'happy' : 'laugh';
  const dadPose = t > k4go && t < k4go + 1.6 ? 'headShake' : t > kMail - 0.2 && t < kKazoku ? 'typing' : 'none';
  const girlFace = t < L(3).start ? 'smile' : t < L(4).start ? 'worried' : t < kBun ? 'focus' : t < k238 ? 'surprised' : t < L(7).start ? 'smile' : t < kModoru ? (t > kKazoku ? 'talk' : 'smile') : 'laugh';
  const girlPose = t > kKazoku && t < L(8).start ? 'nodYes' : t > kModoru + 0.4 ? 'clap' : 'none';
  const dadLook: number[] = shot === 'profile' || shot === 'tablet' || shot === 'close' ? [0.35, -0.25] : [0, 0];

  // 2Dの板（左上）の出入り
  const inOut = (a: number, b: number) => eo(ip(t, [a, a + 0.4], [0, 1])) * (1 - ip(t, [b - 0.35, b], [0, 1]));
  const famO = eo(ip(t, [kTosh, kTosh + 0.5], [0, 1])) * (1 - ip(t, [L(10).start + L(10).dur - 0.5, L(10).start + L(10).dur + 0.3], [0, 1]));
  const brainO = inOut(L(4).start + 0.3, L(5).start - 0.15);
  const speedO = inOut(k62 - 0.05, L(6).start - 0.15);
  const errO = inOut(k238 - 0.05, L(7).start - 0.15);
  const n26O = inOut(k2026 - 0.05, L(8).start - 0.15);
  const n56O = inOut(k56 - 0.05, L(9).start - 0.15);
  const limO = inOut(L(9).start + 0.2, L(10).start - 0.15);
  const bar = (k: number) => eo(ip(t, [k, k + 0.9], [0, 1]));

  return (
    <AbsoluteFill style={{background: bg}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 45, near: 0.03, far: 100, position: [0, 2, 4]}}>
        <Cam pos={pos} look={look} fov={S.fov} />
        <color attach="background" args={[bg]} />
        <hemisphereLight args={[hemiSky, '#5a4030', hemiI]} />
        <directionalLight position={[1.35 + 1.2, 2.6, -6]} intensity={sunI} color={sunC} />
        <ambientLight intensity={0.28} />
        {/* 部屋の暖かい返し（顔が青白く浮かないように） */}
        <pointLight position={[0.2, 1.9, 1.8]} intensity={1.0 + 1.2 * cl(ph)} distance={5.5} decay={1.3} color="#ffb48a" />
        {lamp > 0.01 && <pointLight position={[0, 2.15, 0.25]} intensity={4.2 * lamp} distance={5.5} decay={1.4} color="#ffc878" />}
        {tabLight > 0.01 && <pointLight position={[-0.2, 0.78, 0.7]} intensity={tabLight} distance={1.5} color="#9cc4ff" />}
        {faceLit > 0.01 && <pointLight position={[-0.4, 1.5, 0.6]} intensity={2.2 * faceLit + 6 * honPulse} distance={2.2} color="#ffe2b8" />}
        {cueLights.map((c, i) => {
          const e = eo(ip(t, [c.k, c.k + 0.25], [0, 1])) * (1 - ip(t, [c.k + 0.7, c.k + 1.9], [0, 1]));
          return e > 0.001 ? <pointLight key={'cl' + i} position={c.p} intensity={1.7 * c.pow * e} distance={c.d} color={c.c} /> : null;
        })}
        <Room ph={ph} lamp={lamp} hour={hour} season={season} month={month} />
        <Table tab={tab} screen={screen} />
        <Chair at={[-1.02, 0, 0.25]} rotY={Math.PI / 2} />
        <Chair at={[1.02, 0, 0.25]} rotY={-Math.PI / 2} />
        {/* 父と娘（架空の家族） */}
        <Person2 at={[-1.0, 0, 0.25]} rotY={Math.PI / 2} s={PS} sit={0.47} pose={dadPose as any} outfit="cardigan" top="#5f7d9a" hairStyle="dad" hair="#6a4e3c" skin="#e2b48e" glasses face={dadFace as any} look={dadLook} t={t} />
        <Person2 at={[1.0, 0, 0.25]} rotY={-Math.PI / 2} s={1.75} sit={0.47} kid pose={girlPose as any} outfit="tee" top="#e88a6a" hairStyle="girl" hair="#7a5236" face={girlFace as any} t={t} />
        {/* アカツキ（タブレットの上の小さな光） */}
        {akaOn > 0.01 && (
          <group position={[-0.3, 0.98, 1.02]} userData={{float: true}}>
            <AiNet2 f={f} s={akaS} col="#2f6dff" power={0.7 * akaPow} />
          </group>
        )}
        {/* 宙の文（タブレットから立ち上がる） */}
        {sentTx && (
          <mesh position={sentAt} scale={sentPop} rotation={[0, Math.atan2(pos[0] - sentAt[0], pos[2] - sentAt[2]), 0]} userData={{lintSkip: true}}>
            <planeGeometry args={[1.9, 0.24]} />
            <meshBasicMaterial map={sentTx} transparent opacity={sentO} toneMapped={false} depthWrite={false} />
          </mesh>
        )}
        {mouthK > 0 && mouthK < 1 &&
          [0, 0.25, 0.5].map((d, i) => {
            const k2 = cl((mouthK - d) / 0.5);
            return k2 > 0 && k2 < 1 ? (
              <mesh key={'mr' + i} position={[-0.86, 1.2, 0.25]} rotation={[0, Math.PI / 2, 0]} userData={{lintSkip: true}}>
                <ringGeometry args={[0.04 + 0.45 * k2, 0.07 + 0.45 * k2, 48]} />
                <meshBasicMaterial color="#6fa8ff" transparent opacity={0.9 * (1 - k2)} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
              </mesh>
            ) : null;
          })}
        {t > kMail && t < kMail + 2.2 && (
          <mesh position={[-0.3 + 0.5 * ip(t, [kMail, kMail + 2.2], [0, 1]), 1.0 + 0.6 * eo(ip(t, [kMail, kMail + 2.2], [0, 1])), 0.6]} rotation={[0, Math.atan2(pos[0] + 0.1, pos[2] - 0.6), 0]} userData={{lintSkip: true}}>
            <planeGeometry args={[0.2, 0.14]} />
            <meshBasicMaterial map={envTex()} transparent opacity={1 - ip(t, [kMail + 1.6, kMail + 2.2], [0, 1])} toneMapped={false} depthWrite={false} />
          </mesh>
        )}
        {/* 音のかけら */}
        {partO > 0.01 &&
          Array.from({length: 14}, (_, i) => {
            const ph2 = ((t - kKakera) * 0.45 + i / 14) % 1;
            return (
              <mesh key={'p' + i} position={[-0.35 + 0.35 * ph2 + 0.04 * Math.sin(i * 2.1), TOP + 0.3 + 0.7 * ph2, 0.6 - 0.25 * ph2 + 0.05 * Math.cos(i)]} userData={{lintSkip: true}}>
                <sphereGeometry args={[0.013, 8, 6]} />
                <meshBasicMaterial color="#cfe4ff" transparent opacity={partO * (1 - ph2)} toneMapped={false} />
              </mesh>
            );
          })}
        {lint ? <SceneLint s={f} tag={'3D ' + shot} /> : null}
      </ThreeCanvas>

      {/* 右上：架空の家族の札 */}
      {famO > 0.01 && (
        <div style={{position: 'absolute', right: 44, top: 40, opacity: famO, background: 'rgba(40,34,30,0.72)', color: '#fff', borderRadius: 16, padding: '10px 22px', fontFamily: ZSANS, fontWeight: 800, fontSize: 28}}>たとえの家族（架空）</div>
      )}
      {/* 4行目：話すための動きを命じる場所 */}
      <Board o={brainO} src={SRC23} w={700}>
        <Big s={36}>話すための動きを命じる脳の場所</Big>
        <svg width={640} height={250} viewBox="0 0 640 250" style={{marginTop: 10}}>
          <path d="M70 200 C40 120 90 40 190 30 C300 18 380 60 390 130 C396 175 360 200 330 205 L320 235 L250 235 L245 210 C180 215 110 220 70 200 Z" fill="#f3d3c6" stroke="#b98a7a" strokeWidth="4" />
          {['M110 120 C140 90 170 140 200 110', 'M120 160 C160 140 190 175 230 150', 'M240 70 C270 95 300 60 330 90', 'M260 160 C290 140 320 170 350 145', 'M150 70 C175 95 200 60 225 85'].map((d, i) => (
            <path key={'gy' + i} d={d} fill="none" stroke="#d9a898" strokeWidth="4" strokeLinecap="round" />
          ))}
          <ellipse cx="225" cy="118" rx="62" ry="40" fill={lerpC('#f3d3c6', '#9cc4ff', bar(kDenkyoku))} opacity={0.9} />
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={192 + (i % 2) * 40} y={94 + Math.floor(i / 2) * 32} width={24} height={20} rx={4} fill={lerpC('#7a8796', '#2f6dff', bar(kDenkyoku + i * 0.12))} />
          ))}
          <text x="405" y="70" fontSize="26" fontWeight="800" fill="#7a8796" style={{textDecoration: 'line-through'}} opacity={bar(kKokoro)}>心（考え）</text>
          <text x="405" y="135" fontSize="28" fontWeight="900" fill="#2f6dff" opacity={bar(kKuchi)}>口・舌を</text>
          <text x="405" y="170" fontSize="28" fontWeight="900" fill="#2f6dff" opacity={bar(kKuchi)}>動かそうとする</text>
          <text x="405" y="205" fontSize="28" fontWeight="900" fill="#2f6dff" opacity={bar(kKuchi)}>信号</text>
          <text x="150" y="245" fontSize="22" fontWeight="700" fill="#3a4656" opacity={bar(kDenkyoku)}>小さな電極（4つ）</text>
        </svg>
      </Board>
      {/* 5行目：速さ */}
      <Board o={speedO} src={SRC23} w={540}>
        <Big s={30}>1分間に伝えられる語の数（英語）</Big>
        {([['それまでの記録（手書きを読む方式）', 18, '#9aa7b6', k62 - 0.05], ['2023年の研究', 62, '#2f6dff', k62 + 0.3], ['ふつうの会話', 160, '#d99a3a', k3bai]] as [string, number, string, number][]).map(([l, v, c, kk]) => (
          <div key={l} style={{marginTop: 14}}>
            <div style={{fontSize: 26, fontWeight: 800, color: '#3a4656'}}>{l}</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 4}}>
              <div style={{height: 30, width: (v / 160) * 360 * bar(kk), background: c, borderRadius: 10}} />
              <span style={{fontSize: 36, fontWeight: 900, opacity: bar(kk)}}>{v}</span>
            </div>
          </div>
        ))}
      </Board>
      {/* 6行目：誤り */}
      <Board o={errO} src={SRC23} w={600}>
        <Small s={30}>単語の誤り</Small>
        <Big s={92} c="#e0742a">23.8%</Big>
        <Small s={28}>12万5千語の中から選ぶとき</Small>
        <div style={{display: 'flex', gap: 10, marginTop: 14}}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{width: 74, height: 44, borderRadius: 10, background: i === 1 ? lerpC('#cfd8e6', '#ff9a3c', bar(k4go)) : '#cfd8e6'}} />
          ))}
        </div>
        <Small s={26}>4語に1語は、まだちがう言葉</Small>
      </Board>
      {/* 7行目：2026年 */}
      <Board o={n26O} src={SRC26} w={620}>
        <Big s={54}>2026年・別の参加者</Big>
        <Small s={30} c={bar(kHobo) > 0.5 ? '#26364a' : '#6a7482'}>家で、ほぼ2年（3,800時間以上）</Small>
        <Small s={30} c={bar(kMail) > 0.5 ? '#26364a' : '#6a7482'}>研究者の手を借りずに使う</Small>
      </Board>
      {/* 8行目：56語・99% */}
      <Board o={n56O} src={SRC26} w={720}>
        <Small s={28}>家での平均</Small>
        <Big s={70} c="#2f6dff">1分に56語</Big>
        <div style={{opacity: bar(k99), marginTop: 10}}>
          <Small s={28}>決まった文で試したとき</Small>
          <Big s={52} c="#2f6dff">単語の99%以上が正しい</Big>
        </div>
      </Board>
      {/* 9行目：課題 */}
      <Board o={limO} w={620}>
        <Big s={44}>まだ残る課題</Big>
        {([['どちらの研究も、参加者は1人', kHitori], ['頭の手術が必要', kShujutsu], ['日本語での結果は、まだない', kNihon]] as [string, number][]).map(([l, kk]) => (
          <div key={l} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 14, opacity: bar(kk), transform: `translateX(${(1 - bar(kk)) * -20}px)`}}>
            <div style={{width: 18, height: 18, borderRadius: 9, background: '#e0742a'}} />
            <span style={{fontSize: 36, fontWeight: 900}}>{l}</span>
          </div>
        ))}
      </Board>

      {/* 字幕 */}
      {lines.map((ln, li) =>
        t >= ln.start - 0.2 && t < ln.start + ln.dur + 0.3 ? (
          <div key={li} style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
            <span style={{display: 'inline-block', maxWidth: 1840, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>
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
          <Audio src={staticFile(`voice/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="voice/bgm.m4a" gain={0.8} />
    </AbsoluteFill>
  );
};
