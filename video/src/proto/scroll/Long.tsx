// 「AIが2000年前の文字を読み解く」本編・長い版（2026-12-20、26行・約3分15秒）。地下の書庫ひとつの世界。
// 光の変化：朝のほの暗い書庫 → X線の青 → 高窓から日が差す → 棚の灯りがひと仕切りずつともる。
// 事実は左上のすりガラスの板（出典つき）、架空の学者は右上の札で分ける。カメラは1画角1回、ゆっくり寄るか引くだけ。
// 台本・声・キーワード時刻は git 外の public/scroll/。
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
import {Cam, V3} from '../wx/WX';
import {BAND, CUBBIES, CUBBY_ORDER, Band, Chalkboard, Checks, ClipOn, ColTags, Desk, HeroScroll, PS, Room, Ruler, SCR, Shelves} from './Art';
import {Shade} from '../../SoftKit';
import {OpenMachine, OpenSign, SecondScroll, VillaModel, WorldMap} from './Art2';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
const sm = (x: number) => Easing.inOut(Easing.sin)(cl(x));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const lerpC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), cl(k)).getHexString();

// ---- 2Dの板（左上・セーフエリアに固定・すりガラス）----
const SAFE = {x: 96, y: 60};
const Glass: React.FC<{o: number; w?: number; children: React.ReactNode; src?: string}> = ({o, w = 620, children, src}) =>
  o <= 0.001 ? null : (
    <div style={{position: 'absolute', left: SAFE.x, top: SAFE.y, width: w, opacity: o, background: 'rgba(255,248,236,0.74)', backdropFilter: 'blur(16px) saturate(1.15)', WebkitBackdropFilter: 'blur(16px) saturate(1.15)', border: '1.5px solid rgba(255,255,255,0.7)', borderRadius: 26, boxShadow: '0 10px 34px rgba(40,24,10,0.22)', padding: '24px 32px 20px', fontFamily: ZSANS, color: '#2e2a26'}}>
      {children}
      {src && <div style={{marginTop: 12, fontSize: 21, fontWeight: 700, color: '#5e5850'}}>出典：{src}</div>}
    </div>
  );
const Big: React.FC<{c?: string; s?: number; children: React.ReactNode}> = ({c = '#2e2a26', s = 60, children}) => <div style={{fontSize: s, fontWeight: 900, color: c, lineHeight: 1.15}}>{children}</div>;
const Small: React.FC<{c?: string; s?: number; children: React.ReactNode}> = ({c = '#3a3530', s = 30, children}) => <div style={{fontSize: s, fontWeight: 800, color: c, lineHeight: 1.35, marginTop: 6}}>{children}</div>;
const SRC = 'Vesuvius Challenge（scrollprize.org, 2026年6月）';

type Shot = {id: string; from: number; to: number; a: {pos: V3; look: V3}; b: {pos: V3; look: V3}; fov: number};

export const SCROLLL: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const cue = cueOf(chars);
  const L = (n: number) => lines[n - 1] || {start: 999, dur: 0, text: ''};
  const end = (n: number) => L(n).start + L(n).dur;
  const S0 = (n: number) => L(n).start - 0.15; // 行の頭の切り替え
  // 語の時刻（行番号は台本 v2 の26行）
  const kKuzu = cue(1, '崩れる'), kHashi = cue(1, '端から端まで'), k2026 = cue(1, '2026年');
  const kDouyatte = cue(2, 'どうやって'), kZenbu = cue(2, '全部は'), kJunban = cue(2, '順番に');
  const kTosh = cue(3, 'としましょう'), kSumi = cue(3, '炭になった');
  const kKowasa = cue(4, '壊さずに'), kNaka = cue(4, '中まで');
  const k79 = cue(5, '西暦79年'), kToshokan = cue(5, '図書館'), kHai = cue(5, '熱い灰');
  const kUmi = cue(6, '海を見下ろす'), kPapy = cue(6, 'パピルス荘');
  const k1752 = cue(7, '1752年'), k1800 = cue(7, '1800あまり'), kGreek = cue(7, 'ギリシャ語');
  const kAke = cue(8, '開けようとした'), kKinu = cue(8, '絹の糸'), k4nen = cue(8, '4年');
  const kKuzure = cue(9, '崩れました'), kNokoShin = cue(9, '残ったのは');
  const kNapoli = cue(10, 'ナポリ');
  const kHirakazu = cue(11, '開かずに'), kXsen = cue(11, 'X線');
  const kFrance = cue(12, 'フランス'), kMawashi = cue(12, '回しながら');
  const kMaki = cue(13, '巻きをたどって'), kHiro = cue(13, '平らに広げます');
  const kShin = cue(14, '小さな芯'), k14 = cue(14, '1.4');
  const kKuroi = cue(15, '黒い炭'), kInk = cue(15, '黒いインク');
  const kAI = cue(16, 'AIが探します'), kUkabi = cue(16, '浮かび上がらせます');
  const kHito = cue(17, '読むのは人'), kGaku = cue(17, '学者が'), kHitomoji = cue(17, '一文字ずつ'), kYomenai = cue(17, '読めない所');
  const kNokotta = cue(18, '残った下の部分'), k13 = cue(18, '3分の1');
  const k20 = cue(19, '20あまり'), kSaigoMade = cue(19, '最後まで');
  const kSaigoDan = cue(20, '最後の段'), kNamae = cue(20, '名前');
  const kRinri = cue(21, '倫理');
  const kBetsu = cue(22, '別の巻物'), kDaimei = cue(22, '題名と書き手');
  const kTeam = cue(23, 'チーム'), kSekai = cue(23, '世界中');
  const kKokai = cue(24, '公開され'), kDaredemo = cue(24, 'だれでも');
  const kSuhyaku = cue(25, '数百巻'), kTsuchi = cue(25, '土の下'), kHeya = cue(25, '掘られていない部屋');
  const kUshina = cue(26, '失われた図書館'), kHitomaki = cue(26, 'ひとまきずつ'), kModoru = cue(26, '戻ってくる');

  // 置き場所（同じ書庫の中）
  const MACH: V3 = [-2.3, 0, 1.5];
  const VILLA: V3 = [2.05, 0, 0.35];
  const CHALK: V3 = [-1.0, 0, 0.98];
  const SCR2: V3 = [-0.72, TOPL, 0.58];
  const sc: V3 = [SCR.x, SCR.y, SCR.z];
  const bandC: V3 = [BAND.x0 + BAND.w / 2, BAND.y, BAND.z];
  const aiX = BAND.x0 + BAND.w * eo(ip(t, [kAI, end(16) + 0.2], [0, 1]));
  const wideA = {pos: [2.3, 2.25, 2.75] as V3, look: [-0.9, 1.1, -0.9] as V3};
  const shots: Shot[] = [
    {id: 'scroll', from: 0, to: kHashi + 0.03, a: {pos: [0.05, 1.1, 0.95], look: [sc[0] + 0.05, sc[1], sc[2]]}, b: {pos: [-0.05, 1.06, 0.82], look: [sc[0] + 0.04, sc[1], sc[2]]}, fov: 36},
    {id: 'preview', from: kHashi + 0.03, to: S0(3), a: {pos: [0.25, 1.65, 3.0], look: [0.1, 1.6, 0]}, b: {pos: [0.25, 1.6, 2.7], look: [0.1, 1.62, 0]}, fov: 54},
    {id: 'wide', from: S0(3), to: S0(4), a: wideA, b: {pos: [2.1, 2.1, 2.45], look: [-0.9, 1.1, -0.9]}, fov: 54},
    {id: 'wish', from: S0(4), to: S0(5), a: {pos: [0.85, 1.4, 1.6], look: [-0.2, 1.1, -0.2]}, b: {pos: [0.75, 1.36, 1.45], look: [-0.2, 1.1, -0.2]}, fov: 42},
    {id: 'shelf', from: S0(5), to: S0(6), a: {pos: [-1.35, 1.5, 1.75], look: [-3.5, 1.35, -1.2]}, b: {pos: [-1.6, 1.45, 1.35], look: [-3.5, 1.35, -1.45]}, fov: 48},
    {id: 'villa', from: S0(6), to: S0(7), a: {pos: [1.45, 1.4, 1.45], look: [2.05, 0.92, 0.35]}, b: {pos: [1.55, 1.33, 1.3], look: [2.05, 0.92, 0.35]}, fov: 40},
    {id: 'chalk7', from: S0(7), to: S0(8), a: {pos: [-0.05, 1.25, 2.05], look: [CHALK[0], 1.05, CHALK[2]]}, b: {pos: [-0.15, 1.22, 1.9], look: [CHALK[0], 1.05, CHALK[2]]}, fov: 44},
    {id: 'machine', from: S0(8), to: S0(9), a: {pos: [-1.35, 1.35, 2.35], look: [MACH[0], 0.95, MACH[2]]}, b: {pos: [-1.45, 1.3, 2.2], look: [MACH[0], 0.95, MACH[2]]}, fov: 40},
    {id: 'tray', from: S0(9), to: kNokoShin + 0.03, a: {pos: [0.78, 1.25, 1.12], look: [0.5, 0.8, 0.5]}, b: {pos: [0.74, 1.2, 1.02], look: [0.5, 0.8, 0.5]}, fov: 40},
    {id: 'core', from: kNokoShin + 0.03, to: S0(10), a: {pos: [0.05, 1.1, 0.95], look: [sc[0] + 0.05, sc[1], sc[2]]}, b: {pos: [0.0, 1.08, 0.86], look: [sc[0] + 0.05, sc[1], sc[2]]}, fov: 36},
    {id: 'shelf2', from: S0(10), to: S0(11), a: {pos: [-0.2, 1.6, 0.6], look: [-1.6, 1.3, -3.2]}, b: {pos: [-0.35, 1.55, 0.35], look: [-1.6, 1.3, -3.2]}, fov: 48},
    {id: 'xray', from: S0(11), to: kHiro + 0.03, a: {pos: [0.25, 1.15, 0.85], look: [sc[0] + 0.05, sc[1] - 0.01, sc[2]]}, b: {pos: [0.16, 1.11, 0.75], look: [sc[0] + 0.05, sc[1] - 0.01, sc[2]]}, fov: 38},
    {id: 'unroll', from: kHiro + 0.03, to: S0(15), a: {pos: [0.15, 1.7, 3.05], look: [0.1, 1.68, 0]}, b: {pos: [0.15, 1.7, 2.8], look: [0.1, 1.7, 0]}, fov: 54},
    {id: 'ink', from: S0(15), to: S0(17), a: {pos: [-0.45, 2.12, 1.35], look: [-0.4, 2.17, 0]}, b: {pos: [0.75, 2.12, 1.35], look: [0.8, 2.17, 0]}, fov: 42},
    {id: 'confirm', from: S0(17), to: S0(18), a: {pos: [0.65, 1.7, 2.35], look: [0.55, 1.6, 0]}, b: {pos: [0.65, 1.68, 2.2], look: [0.55, 1.6, 0]}, fov: 50},
    {id: 'ghost', from: S0(18), to: kSaigoDan + 0.03, a: {pos: [0.15, 2.0, 3.1], look: [0.15, 2.2, 0]}, b: {pos: [0.15, 2.0, 2.9], look: [0.15, 2.2, 0]}, fov: 52},
    {id: 'last', from: kSaigoDan + 0.03, to: S0(22), a: {pos: [0.9, 2.0, 1.25], look: [1.3, 2.15, 0]}, b: {pos: [0.95, 2.0, 1.05], look: [1.3, 2.15, 0]}, fov: 44},
    {id: 'scroll2', from: S0(22), to: S0(23), a: {pos: [-0.3, 1.2, 1.4], look: [SCR2[0], 0.88, SCR2[2]]}, b: {pos: [-0.38, 1.16, 1.28], look: [SCR2[0], 0.88, SCR2[2]]}, fov: 36},
    {id: 'map', from: S0(23), to: S0(24), a: {pos: [-1.55, 1.65, 2.3], look: [-3.6, 1.62, 2.15]}, b: {pos: [-1.75, 1.65, 2.25], look: [-3.6, 1.62, 2.15]}, fov: 46},
    {id: 'stairs', from: S0(24), to: S0(25), a: {pos: [0.9, 1.4, 2.7], look: [2.6, 1.5, 2.1]}, b: {pos: [1.1, 1.45, 2.65], look: [2.6, 1.6, 2.0]}, fov: 50},
    {id: 'chalk25', from: S0(25), to: kTsuchi + 0.03, a: {pos: [-0.05, 1.25, 2.05], look: [CHALK[0], 1.05, CHALK[2]]}, b: {pos: [-0.12, 1.24, 1.95], look: [CHALK[0], 1.05, CHALK[2]]}, fov: 44},
    {id: 'dig', from: kTsuchi + 0.03, to: S0(26), a: {pos: [1.95, 1.2, 1.55], look: [2.05, 0.88, 0.35]}, b: {pos: [1.97, 1.16, 1.42], look: [2.05, 0.88, 0.35]}, fov: 38},
    {id: 'final', from: S0(26), to: 9999, a: {pos: [0.6, 1.7, 2.6], look: [-1.2, 1.4, -1.5]}, b: {pos: [0.9, 2.05, 2.95], look: [-1.2, 1.45, -1.5]}, fov: 56},
  ];
  const si = Math.max(0, shots.findIndex((s) => t >= s.from && t < s.to));
  const S = shots[si];
  const endT = Math.min(S.to, total / FPS);
  const k = sm(ip(t, [S.from, endT], [0, 1]));
  let pos = lerp3(S.a.pos, S.b.pos, k);
  let look = lerp3(S.a.look, S.b.look, k);
  if (S.id === 'ink') {
    const kk = eo(ip(t, [kAI - 0.2, end(16) + 0.2], [0, 1]));
    pos = lerp3(S.a.pos, S.b.pos, kk);
    look = lerp3(S.a.look, S.b.look, kk);
  }
  const shot = S.id;

  // ---- 状態 ----
  const chips = ip(t, [kKuzu, kKuzu + 1.3], [0, 1]);
  const preview = Math.sin(Math.PI * ip(t, [kHashi, S0(3) - 0.2], [0, 1])); // 1〜2行目：帯の予告
  const xray = eo(ip(t, [kXsen, kXsen + 0.6], [0, 1])) * (1 - eo(ip(t, [kHiro + 0.3, kHiro + 1.2], [0, 1])));
  const ringX = ip(t, [kXsen, kMaki - 0.1], [-SCR.len / 2, SCR.len / 2]) + 0 * kMawashi;
  const ringO = t > kXsen - 0.05 && t < kMaki + 0.2 ? 1 - ip(t, [kMaki - 0.2, kMaki + 0.2], [0, 1]) : 0;
  const trace = t > kMaki && t < kHiro + 0.2 ? ip(t, [kMaki, kHiro], [0.02, 0.99]) : 0;
  const un = t < L(11).start ? preview : eo(ip(t, [kHiro, kHiro + 2.2], [0, 1]));
  const bandO = t < S0(3) ? 0.85 * preview : t > L(13).start ? 1 : 0;
  const reveal = t < kAI ? 0 : Math.max(0, eo(ip(t, [kAI, end(16) + 0.2], [0, 1])) - 0.012);
  const dark = t > kInk && t < kAI ? eo(ip(t, [kInk, kInk + 0.4], [0, 1])) : 0;
  const checks = t > kHitomoji - 0.2 ? ip(t, [kHitomoji - 0.2, end(17)], [0, BAND.cols]) * Math.min(1, reveal * 1.2 + 0.1) : 0;
  // 2行目の「全部は」で失われた上の部分を一瞬見せ、18行目で本番
  const ghost = t < S0(3) ? Math.sin(Math.PI * ip(t, [kZenbu, kJunban], [0, 1])) * preview : eo(ip(t, [kNokotta, kNokotta + 0.8], [0, 1])) * (1 - ip(t, [kSaigoDan - 0.3, kSaigoDan], [0, 1]));
  const last = t > kSaigoDan ? eo(ip(t, [kSaigoDan, kSaigoDan + 0.4], [0, 1])) * (1 - ip(t, [S0(22) - 0.3, S0(22)], [0, 1])) : 0;
  const rulerK = eo(ip(t, [kShin, k14 + 0.2], [0, 1]));
  const rulerO = t > kShin - 0.1 ? 1 - ip(t, [S0(15) - 0.2, S0(15) + 0.1], [0, 1]) : 0;
  const tagsN = t > k20 ? ip(t, [k20, kSaigoMade + 0.6], [0, BAND.cols]) : 0;
  // 黒板：7行目は掘り出しの記録、25行目は「まだ巻いたまま 数百巻」
  const chalk7 = t < S0(9);
  const chalkW = chalk7 ? (t < k1752 - 0.4 ? 0 : 0.5 * ip(t, [k1752 - 0.4, k1752 + 0.6], [0, 1]) + 0.5 * ip(t, [k1800 - 0.3, k1800 + 0.6], [0, 1])) : ip(t, [kSuhyaku - 0.6, kSuhyaku + 0.5], [0, 1]);
  // 機械の模型・荘の模型・2本目・地図・札
  const turn = ip(t, [kKinu, end(8)], [0, 0.35]);
  const tag4 = ip(t, [k4nen - 0.3, k4nen + 0.4], [0, 1]);
  const machGlow = t > kKinu && t < S0(9) ? eo(ip(t, [kKinu, kKinu + 0.4], [0, 1])) : 0;
  const villa = eo(ip(t, [kPapy - 0.1, kPapy + 0.4], [0, 1]));
  const sea = t > kUmi && t < S0(7) ? eo(ip(t, [kUmi, kUmi + 0.4], [0, 1])) : 0;
  const cavity = eo(ip(t, [kHeya - 0.1, kHeya + 0.6], [0, 1]));
  const tag139 = ip(t, [kDaimei - 0.3, kDaimei + 0.8], [0, 1]);
  const s2glow = t > kBetsu && t < S0(23) ? eo(ip(t, [kBetsu, kBetsu + 0.4], [0, 1])) : 0;
  const pins = t > kTeam - 0.2 ? ip(t, [kTeam - 0.2, kSekai + 1.4], [1, 16]) : 1;
  const signK = ip(t, [kKokai - 0.3, kDaredemo + 0.6], [0, 1]);
  const doorLight = eo(ip(t, [kKokai, kKokai + 1.2], [0, 1]));
  // 光：朝のほの暗さ(0) → 日が差す(1)
  const sun = eo(ip(t, [kAI, L(18).start + 1.5], [0, 1])) * 0.85 + 0.15 * eo(ip(t, [kUshina, kUshina + 1.5], [0, 1])) + 0.12;
  // 26行目：棚の灯りがひと仕切りずつ（25行目「数百巻」で最初の3つ）
  const litT0 = kHitomaki + 0.02, litT1 = kModoru + 1.2;
  const litRank = new Map<number, number>();
  CUBBY_ORDER.forEach((ci, r) => litRank.set(ci, r));
  const lit = (i: number) => {
    if (t < kSuhyaku) return 0;
    const r = litRank.get(i)!;
    const first = r < 3 ? kSuhyaku + 0.15 * r : litT0 + ((r - 3) / CUBBIES.length) * (litT1 - litT0);
    return eo(ip(t, [first, first + 0.35], [0, 1]));
  };
  const hemiI = 1.3 + 0.15 * sun;
  const sunI = 0.7 + 1.3 * sun;
  const bg = lerpC('#5a4636', '#7a6046', sun);
  const lampOn = 1;
  const aiO = t > kAI - 0.3 && t < L(17).start + 0.5 ? eo(ip(t, [kAI - 0.3, kAI + 0.3], [0, 1])) * (1 - ip(t, [L(17).start, L(17).start + 0.5], [0, 1])) : 0;
  // 学者の表情・視線・しぐさ
  const face = t < L(5).start ? 'thinking' : t < kXsen ? 'worried' : t < kAI ? 'focus' : t < k20 ? 'surprised' : t < kSuhyaku ? 'smile' : 'happy';
  const lookUp = t > kHiro + 0.4 && t < L(22).start ? 1 : 0;
  const lookK = eo(ip(t, [kHiro + 0.4, kHiro + 1.2], [0, 1])) * lookUp;
  const schLook: number[] = t > L(26).start + 0.5 ? [-0.5, 0.15] : t > L(22).start && t < L(23).start ? [-0.6, -0.4] : [0.0, -0.35 + 0.65 * lookK];
  const schPose = t > L(4).start && t < L(5).start ? 'think' : t > kGaku - 0.2 && t < L(18).start ? 'point' : t > kModoru ? 'clap' : 'none';
  const cueLights: {k: number; p: V3; c: string; pow: number; d: number}[] = [
    {k: kSumi, p: [sc[0], sc[1] + 0.5, sc[2] + 0.3], c: '#ffd9a0', pow: 1.2, d: 1.2},
    {k: kNaka, p: [sc[0], sc[1] + 0.4, sc[2] + 0.3], c: '#ffd9a0', pow: 1.2, d: 1.0},
    {k: kPapy, p: [VILLA[0], 1.35, VILLA[2] + 0.3], c: '#ffe2b0', pow: 1.6, d: 1.0},
    {k: k1800, p: [CHALK[0] + 0.3, 1.4, CHALK[2] + 0.4], c: '#ffe2b0', pow: 1.8, d: 1.3},
    {k: k4nen, p: [MACH[0] + 0.2, 1.2, MACH[2] + 0.4], c: '#ffe2b0', pow: 1.8, d: 1.1},
    {k: kKuzure, p: [0.5, 1.05, 0.6], c: '#ffd9a0', pow: 2, d: 0.9},
    {k: kXsen, p: [sc[0], sc[1] + 0.25, sc[2] + 0.25], c: '#9fd0ff', pow: 1, d: 0.8},
    {k: k14, p: [BAND.x0 + BAND.w - 0.2, BAND.y - 0.3, 0.5], c: '#ffe2b0', pow: 2, d: 1.2},
    {k: kHitomoji, p: [bandC[0], BAND.y, 0.6], c: '#ffe2b0', pow: 2, d: 2.2},
    {k: kNamae, p: [1.33, BAND.y, 0.5], c: '#ffd27a', pow: 3, d: 1.2},
    {k: kDaimei, p: [SCR2[0], 1.15, SCR2[2] + 0.25], c: '#ffe2b0', pow: 1.5, d: 0.9},
    {k: kSuhyaku, p: [-1.1, 0.9, 1.6], c: '#ffe2b0', pow: 2.5, d: 1.4},
  ];

  // 2Dの板の出入り
  const inOut = (a: number, b: number) => eo(ip(t, [a + 0.05, a + 0.45], [0, 1])) * (1 - ip(t, [b - 0.35, b], [0, 1]));
  const tagO = eo(ip(t, [kTosh, kTosh + 0.5], [0, 1])) * (1 - ip(t, [total / FPS - 0.8, total / FPS], [0, 1]));
  const g1 = inOut(k2026 - 0.05, S0(2));
  const gQ = inOut(kDouyatte - 0.05, S0(3));
  const g3 = inOut(k79 - 0.05, S0(6));
  const gNap = inOut(kNapoli - 0.05, S0(11));
  const gFr = inOut(kFrance - 0.05, S0(13));
  const g5 = inOut(kKuroi - 0.05, S0(18));
  const g6 = inOut(kNokotta - 0.05, kSaigoDan - 0.1);
  const g6b = inOut(kSaigoDan - 0.05, S0(22));
  const bar = (kk: number) => eo(ip(t, [kk, kk + 0.7], [0, 1]));
  const stepOn = (i: number) => (i < 3 ? (t > kKuroi ? 1 : 0) : i === 3 ? bar(kAI) : bar(kHito));
  return (
    <AbsoluteFill style={{background: bg}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 45, near: 0.03, far: 100, position: [0, 2, 4]}}>
        <ClipOn />
        <Cam pos={pos} look={look} fov={S.fov} />
        <color attach="background" args={[bg]} />
        <hemisphereLight args={[lerpC('#ffe2c0', '#fff0d8', sun), '#7a5236', hemiI]} />
        {/* 高窓（奥・右上）からの一方向の光 */}
        <directionalLight position={[1.8, 6.5, -7]} intensity={sunI} color={lerpC('#dfe6f0', '#ffe2a8', sun)} />
        <ambientLight intensity={0.42} />
        {/* 暖色の返し光（手前の下から。暗い書庫でも壁と人の輪郭を保つ） */}
        <directionalLight position={[-1.5, 1.2, 4]} intensity={0.45} color="#ffcf9a" />
        {/* 作業台の灯り・つり下げの灯り（暖色、暮らしの光） */}
        <pointLight position={[0.8, TOPL + 0.42, 0.05]} intensity={1.6 * lampOn} distance={2.2} decay={1.6} color="#ffc27a" />
        {/* 炭の巻物の輪郭を拾う青みの縁の光（冒頭の寄りと棚の場面で黒く潰れないように） */}
        <pointLight position={[sc[0] - 0.35, sc[1] + 0.45, sc[2] - 0.45]} intensity={0.9 * (1 - xray)} distance={1.4} decay={1.5} color="#b9cdf0" />
        <pointLight position={[-1.7, 2.2, 1.4]} intensity={2.4} distance={4.5} decay={1.4} color="#ffcf8f" />
        {xray > 0.01 && <pointLight position={[sc[0], sc[1] + 0.12, sc[2] + 0.1]} intensity={0.7 * xray} distance={0.8} color="#8fd0ff" />}
        {cueLights.map((c, i) => {
          const e = eo(ip(t, [c.k, c.k + 0.25], [0, 1])) * (1 - ip(t, [c.k + 0.7, c.k + 1.9], [0, 1]));
          return e > 0.001 ? <pointLight key={'cl' + i} position={c.p} intensity={1.7 * c.pow * e} distance={c.d} color={c.c} /> : null;
        })}
        {/* 灯った棚の返しの光（数か所だけ） */}
        {t > kSuhyaku && [[-3.0, 1.4, -1.0], [-1.4, 1.4, -2.8], [-3.0, 1.4, 0.8]].map((p, i) => (
          <pointLight key={'sl' + i} position={p as V3} intensity={1.4 * eo(ip(t, [kHitomaki + i * 0.5, kHitomaki + i * 0.5 + 1], [0, 1]))} distance={3.2} decay={1.5} color="#ffb86a" />
        ))}
        <Room sun={sun} lamp={1} />
        <Shelves lit={lit} />
        <Desk lampOn={lampOn} />
        <HeroScroll xray={xray} ringX={ringX} ringO={ringO} trace={trace} glow={0} chips={chips} />
        <Band un={un} reveal={reveal} ghost={ghost} last={last} o={bandO} dark={dark} />
        <Checks n={t < L(18).start + 0.4 ? checks : 0} />
        <Ruler k={rulerK} o={rulerO} />
        <ColTags n={tagsN} lastGold={last} />
        <Chalkboard at={CHALK} rotY={0.76} w={chalkW} l1={chalk7 ? '1752年 掘り出した巻物と断片' : 'まだ巻いたまま'} l2={chalk7 ? '1800あまり' : '数百巻'} />
        <OpenMachine at={MACH} rotY={0.86} turn={turn} tag={tag4} glow={machGlow} />
        <VillaModel at={VILLA} rotY={-0.25} villa={villa} sea={sea} cavity={cavity} />
        <SecondScroll at={SCR2} tag={tag139} glow={s2glow} />
        <WorldMap at={[-3.6 + 0.0, 1.62, 2.15]} pins={pins} />
        <OpenSign k={signK} />
        {doorLight > 0.01 && <pointLight position={[3.1, 3.0, -0.4]} intensity={2.2 * doorLight} distance={3.5} decay={1.4} color="#fff0c8" />}
        <Shade w={0.62} d={0.5} at={[0.15, 0, -0.55]} h={0.4} o={0.32} round />
        {/* 学者（架空）：作業台の奥に立つ */}
        <Person2 at={[0.15, 0, -0.55]} rotY={0} s={PS} pose={schPose as any} outfit="cardigan" top="#a8643a" hairStyle="lowbun" hair="#4a3428" skin="#e8bf98" glasses face={face as any} look={schLook} t={t} />
        {/* アカツキ（帯の前を、墨の跡を探しながら動く） */}
        {aiO > 0.01 && (
          <group position={[aiX, BAND.y + 0.02, BAND.z + 0.16 - ((aiX - bandC[0]) * (aiX - bandC[0])) / 11]} userData={{float: true}}>
            <AiNet2 f={f} s={0.07} col="#2f6dff" power={0.8 * aiO} />
            <pointLight intensity={0.25 * aiO} distance={0.35} color="#9cc4ff" />
          </group>
        )}
        {lint ? <SceneLint s={f} tag={'3D ' + shot} /> : null}
      </ThreeCanvas>

      {/* 右上：架空の人物の札 */}
      {tagO > 0.01 && (
        <div style={{position: 'absolute', right: SAFE.x, top: SAFE.y, opacity: tagO, background: 'rgba(40,30,24,0.55)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.35)', color: '#fff', borderRadius: 16, padding: '10px 22px', fontFamily: ZSANS, fontWeight: 800, fontSize: 28}}>たとえの学者（架空）</div>
      )}
      {/* 1行目：2026年 */}
      <Glass o={g1} src={SRC} w={640}>
        <Small s={30}>2026年6月</Small>
        <Big s={50}>巻物 PHerc. 1667</Big>
        <Small s={32} c="#7a3a1a">巻いたまま、端から端まで読めた</Small>
      </Glass>
      {/* 2行目：この動画の問い */}
      <Glass o={gQ} w={740}>
        <Small s={30}>この動画で見ること</Small>
        <div style={{fontSize: 40, fontWeight: 900, marginTop: 8, opacity: bar(kDouyatte)}}>① どうやって読んだのか</div>
        <div style={{fontSize: 40, fontWeight: 900, marginTop: 8, opacity: bar(kZenbu), color: '#7a3a1a'}}>② なぜ全部は読めていないのか</div>
      </Glass>
      {/* 5行目：噴火と図書館 */}
      <Glass o={g3} src="ナポリ国立図書館の所蔵資料ほか" w={680}>
        <Big s={46}>西暦79年　ヴェスヴィオ山の噴火</Big>
        <svg width={610} height={170} viewBox="0 0 610 170" style={{marginTop: 8}}>
          <path d="M20 160 L140 40 L170 52 L200 40 L320 160 Z" fill="#8a6a54" />
          <path d="M150 44 C140 20 175 10 165 0" stroke="#7a7068" strokeWidth="10" fill="none" opacity={bar(k79)} strokeLinecap="round" />
          <path d="M170 46 C185 18 205 22 200 2" stroke="#7a7068" strokeWidth="8" fill="none" opacity={bar(k79)} strokeLinecap="round" />
          <path d="M330 160 L600 160" stroke="#6a5a4a" strokeWidth="4" />
          <rect x="330" y={160 - 40 * bar(kHai)} width="270" height={40 * bar(kHai)} fill="#a89480" opacity={0.85} />
          <rect x="420" y="105" width="120" height="55" fill={lerpC('#e8d2a8', '#3a2c22', bar(kToshokan + 0.3))} stroke="#6a5a4a" strokeWidth="3" />
          <path d="M410 105 L480 75 L550 105 Z" fill={lerpC('#c98a5a', '#2a2018', bar(kToshokan + 0.3))} />
          <text x="480" y="62" textAnchor="middle" fontSize="22" fontWeight="800" fill="#3a3530">ヘルクラネウムの図書館</text>
        </svg>
      </Glass>
      {/* 10行目：いまの保管場所 */}
      <Glass o={gNap} src={SRC} w={660}>
        <Small s={30}>巻物の多くはいま</Small>
        <Big s={50}>ナポリ国立図書館</Big>
        <Small s={30} c="#7a3a1a">ヘルクラネウムのパピルスを保管</Small>
      </Glass>
      {/* 12行目：撮った場所 */}
      <Glass o={gFr} src={SRC} w={740}>
        <Small s={30}>撮影</Small>
        <Big s={40}>ESRF（フランス・グルノーブル）</Big>
        <Small s={30} c="#2f5a8a">強いX線で、巻物を回しながら中を撮る</Small>
      </Glass>
      {/* 15〜17行目：読み方の5つの手順 */}
      <Glass o={g5} src={SRC} w={640}>
        <Big s={38}>読み方</Big>
        {['X線で中を撮る', '巻きの形を組み直す', '紙の面をたどって平らに', 'AIが墨の跡を探す', '学者が一文字ずつ確かめる'].map((l, i) => {
          const on = stepOn(i);
          const hi = i >= 3;
          return (
            <div key={l} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10, opacity: 0.35 + 0.65 * on}}>
              <div style={{width: 40, height: 40, borderRadius: 20, background: hi ? (i === 3 ? '#2f6dff' : '#3a9a5a') : '#9a8a7a', color: '#fff', fontSize: 24, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
              <span style={{fontSize: hi ? 36 : 30, fontWeight: 900}}>{l}</span>
            </div>
          );
        })}
      </Glass>
      {/* 18行目：残った下の部分だけ */}
      <Glass o={g6} src={SRC} w={700}>
        <div style={{display: 'flex', gap: 26, alignItems: 'flex-end'}}>
          <svg width={150} height={230} viewBox="0 0 150 230">
            <rect x="30" y="8" width="90" height="214" fill="none" stroke="#7a6a5a" strokeWidth="4" strokeDasharray="12 8" />
            <rect x="30" y={222 - 80 * bar(kNokotta)} width="90" height={80 * bar(kNokotta)} fill="#5a4030" />
            <text x="75" y="120" textAnchor="middle" fontSize="20" fontWeight="800" fill="#7a6a5a">失われた</text>
          </svg>
          <div>
            <Small s={28}>元の高さ 19〜24cm のうち</Small>
            <Big s={48} c="#7a3a1a">残った下の約8cm</Big>
            <Small s={26}>欠けた所もある</Small>
          </div>
        </div>
      </Glass>
      {/* 20〜21行目：最後の段の名前と中身 */}
      <Glass o={g6b} src={SRC} w={700}>
        <Small s={28}>最後の段にあった名前</Small>
        <Big s={54} c="#7a3a1a">アリストクレオン</Big>
        <Small s={27}>哲学者クリュシッポスの甥で弟子</Small>
        <div style={{opacity: bar(kRinri), marginTop: 6}}>
          <Small s={27} c="#3a3530">内容：倫理を論じた哲学の書（紀元前2世紀ごろの作品と見られる）</Small>
        </div>
      </Glass>
      {/* 字幕 */}
      {lines.map((ln, li) =>
        t >= ln.start - 0.2 && t < ln.start + ln.dur + 0.3 ? (
          <div key={li} style={{position: 'absolute', left: 0, right: 0, bottom: 64, textAlign: 'center'}}>
            <span style={{display: 'inline-block', maxWidth: 1720, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>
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
          <Audio src={staticFile(`scrollL/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="scrollL/bgm.m4a" gain={0.8} />
    </AbsoluteFill>
  );
};
const TOPL = 0.78;
