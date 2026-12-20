// 「AIが薬の候補を見つける」本編（2026-12-20）。化合物データを棚に見立てた資料庫（模式の表現）1つの世界で進む。
// 数字は世界の中（吊り看板・試験管立ての札・机の額）に大きく。カメラは1画角につき1回、ゆっくり寄るか引くだけ。
// 台本・声・キーワード時刻は git 外の public/med/。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {Mug, PaperStack, DeskLamp, OpenNotebook, Plant} from '../../RoomKit';
import {CharLine, Line, cueOf} from '../cue';
import {Cam, V3, canvasTex} from '../wx/WX';
import {
  PS, BENCH_H, Floor, Stacks, Bottles, GlowSet, useBottles, Bottle, HangSign, hangTex, Gate, Ceiling, Bench, Dish, TubeRack, rackTex, Microscope, MolModel, NextStand, Easel, recordTex, growthTex, h1, STACK, stackZ,
} from './Art';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
const eb = (x: number) => Easing.out(Easing.back(1.6))(cl(x));
const sm = (x: number) => Easing.inOut(Easing.sin)(cl(x));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const bump = (t: number, k: number, d = 0.5) => Math.sin(Math.PI * ip(t, [k, k + d], [0, 1]));

const DESK: V3 = [-2.4, 0, 1.3];
const RES_DESK: V3 = [-3.1, 0, 0.7];
const STAND: V3 = [-0.85, 0, 1.0];

const Aka: React.FC<{at: V3; s: number; power?: number; f: number}> = ({at, s, power = 1, f}) => (
  <group position={at} userData={{float: true}}>
    <AiNet2 f={f} s={s} col="#2f6dff" power={power} />
    <mesh userData={{lintSkip: true}}>
      <sphereGeometry args={[s * 0.95, 32, 24]} />
      <meshBasicMaterial color="#1c3c8c" transparent opacity={0.28 + 0.2 * power} depthWrite={false} />
    </mesh>
    <mesh userData={{lintSkip: true}}>
      <sphereGeometry args={[s * 1.3, 32, 24]} />
      <meshBasicMaterial color="#4f86ff" transparent opacity={0.12 + 0.12 * power} depthWrite={false} toneMapped={false} />
    </mesh>
    <pointLight intensity={2.5 * power} distance={5} color="#7fa8ff" />
  </group>
);

const Monitor: React.FC<{at: V3; rotY?: number; tex: THREE.Texture}> = ({at, rotY = 0, tex}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.02, 0]}>
      <boxGeometry args={[0.16, 0.02, 0.1]} />
      <meshStandardMaterial color="#2b3d48" />
    </mesh>
    <mesh position={[0, 0.12, -0.01]}>
      <boxGeometry args={[0.03, 0.2, 0.02]} />
      <meshStandardMaterial color="#2b3d48" />
    </mesh>
    <mesh position={[0, 0.3, 0]}>
      <boxGeometry args={[0.52, 0.34, 0.025]} />
      <meshStandardMaterial color="#2b3d48" roughness={0.78} />
    </mesh>
    <mesh position={[0, 0.3, 0.0131]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.48, 0.3]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  </group>
);

type Shot = {id: string; from: number; to: number; a: {pos: V3; look: V3}; b: {pos: V3; look: V3}; fov: number};

export const MEDF: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const cue = cueOf(chars);
  const L = (n: number) => lines[n - 1] || {start: 999, dur: 0, text: ''};
  // 語の時刻
  const k1208 = cue(1, '1208万'), kSono = cue(1, 'その中から'), k283 = cue(1, '283');
  const kKoko = cue(2, 'ここは'), kShiryo = cue(2, '資料庫'), kRes = cue(2, '研究者'), kKiki = cue(2, '効きにくい'), kMrsa = cue(2, 'MRSA');
  const kAka = cue(3, 'アカツキ'), k39 = cue(3, '3万9千'), kKiroku = cue(3, '実験の記録'), kKata = cue(3, '形の特徴');
  const kSoshite = cue(4, 'そして'), k1208b = cue(4, '1208万'), kTen = cue(4, '点数'), kYubo = cue(4, '有望な棚'), kHikari = cue(4, '光を当て');
  const k283b = cue(5, '283'), kOoku = cue(5, '多くは'), kKikan = cue(5, '効きません'), kDemo5 = cue(5, 'でも'), kHone = cue(5, '同じ骨組み'), kTome = cue(5, '菌を止めた');
  const kMouse = cue(6, 'マウス'), kHeri = cue(6, '減りました'), kTada = cue(6, 'ただ'), kHito = cue(6, '人に効く'), kMada = cue(6, 'まだ');
  const kKusuri = cue(7, '薬の完成'), kDemo7 = cue(7, 'でも'), kTsugi = cue(7, '次に'), kMie = cue(7, '見えてきた');

  // 画角（1画角1回、ゆっくり寄るか引く。切り替えは語の瞬間）
  const shots: Shot[] = [
    {id: 'sign', from: 0, to: kSono + 0.03, a: {pos: [0.6, 2.9, -5.4], look: [5.6, 4.5, -11]}, b: {pos: [0.3, 2.7, -4.4], look: [5.4, 4.4, -11]}, fov: 52},
    {id: 'rack', from: kSono + 0.03, to: L(2).start - 0.15, a: {pos: [-1.95, 1.4, 3.3], look: [-2.75, 0.9, 1.05]}, b: {pos: [-2.05, 1.32, 2.85], look: [-2.75, 0.88, 1.1]}, fov: 40},
    {id: 'gate', from: L(2).start - 0.15, to: kRes + 0.03, a: {pos: [0.45, 1.75, 3.0], look: [0, 3.05, -3.9]}, b: {pos: [0.35, 1.85, 2.0], look: [0, 3.2, -3.9]}, fov: 46},
    {id: 'desk', from: kRes + 0.03, to: kAka + 0.03, a: {pos: [-2.0, 1.48, 4.2], look: [-2.75, 0.95, 0.8]}, b: {pos: [-2.0, 1.42, 3.85], look: [-2.75, 0.95, 0.8]}, fov: 40},
    {id: 'learn', from: kAka + 0.03, to: L(4).start - 0.15, a: {pos: [-0.9, 2.1, -0.2], look: [-4.4, 2.3, -4.6]}, b: {pos: [-1.2, 2.2, -1.3], look: [-4.6, 2.3, -4.7]}, fov: 50},
    {id: 'wide', from: L(4).start - 0.15, to: L(5).start - 0.15, a: {pos: [1.8, 3.85, 5.8], look: [-0.65, 1.85, -10]}, b: {pos: [2.2, 4.35, 7.0], look: [-0.75, 1.8, -10]}, fov: 50},
    {id: 'dish', from: L(5).start - 0.15, to: kMouse + 0.03, a: {pos: [-1.3, 1.75, 3.4], look: [-2.3, 0.95, 1.0]}, b: {pos: [-1.42, 1.7, 3.05], look: [-2.3, 0.95, 1.0]}, fov: 44},
    {id: 'record', from: kMouse + 0.03, to: L(7).start - 0.15, a: {pos: [-2.5, 1.28, 3.6], look: [-3.15, 1.0, 1.2]}, b: {pos: [-2.6, 1.22, 3.2], look: [-3.15, 1.0, 1.2]}, fov: 40},
    {id: 'next', from: L(7).start - 0.15, to: kTsugi + 0.03, a: {pos: [0.35, 1.62, 3.5], look: [-1.15, 0.82, 0.95]}, b: {pos: [0.2, 1.55, 3.05], look: [-1.1, 0.85, 0.95]}, fov: 46},
    {id: 'final', from: kTsugi + 0.03, to: 9999, a: {pos: [0.7, 1.9, 4.6], look: [-0.95, 1.1, -2]}, b: {pos: [1.6, 2.6, 6.2], look: [-0.9, 1.4, -6]}, fov: 46},
  ];
  const si = Math.max(0, shots.findIndex((s) => t >= s.from && t < s.to));
  const S = shots[si];
  const endT = Math.min(S.to, total / FPS);
  const k = S.id === 'final' ? 0.9 * eo(ip(t, [S.from, kMie - 0.1], [0, 1])) + 0.1 * ip(t, [kMie - 0.1, endT], [0, 1]) : sm(ip(t, [S.from, endT], [0, 1]));
  const pos = lerp3(S.a.pos, S.b.pos, k);
  const look = lerp3(S.a.look, S.b.look, k);
  const shot = S.id;

  // 光の移り変わり：朝の白い光 → 点数の青 → 見つかった金色 → 夕方の暖かい灯り
  const warm = ip(t, [kHone, kTome + 1, L(7).start, kMie + 0.5], [0, 0.35, 0.45, 1]);
  const sunCol = new THREE.Color('#fff6e6').lerp(new THREE.Color('#ffd9a0'), warm);

  // 小瓶
  const B = useBottles();
  const picks = useMemo(() => B.filter((b) => h1(b.k * 1.7 + 5) < 0.025), [B]);
  const first = useMemo(() => B.filter((b) => b.p[0] < 0 && Math.abs(b.p[2] - stackZ(0)) < 0.5), [B]);
  // 4行目：点数の波（アカツキの位置から広がる）
  const waveC: V3 = [0, 0, -10];
  const waveR = ip(t, [kTen, kTen + 2.2], [0, 60]);
  const glowWave = (b: Bottle): [number, string] => {
    if (t < kTen) return [0, '#fff'];
    const d = Math.hypot(b.p[0] - waveC[0], b.p[2] - waveC[2]);
    if (d > waveR) return [0, '#fff'];
    const born = kTen + (d / 60) * 2.2;
    const s = eb(ip(t, [born, born + 0.35], [0, 1]));
    const gold = h1(b.k * 3.3) < 0.25;
    const hk = eo(ip(t, [kHikari, kHikari + 0.4], [0, 1])) * (1 - ip(t, [kHikari + 1.4, kHikari + 2.4], [0, 1]));
    const lift = gold ? 1 + 0.3 * hk : 1 - 0.4 * hk;
    return [s * (gold ? 1.4 : 1.15) * lift, gold ? '#ffb020' : '#2f7dff'];
  };
  // 3行目：最初の棚を一段ずつ読む光
  const scanX = ip(t, [kKiroku, kKata + 1.2], [-STACK.x0 - 0.1, -STACK.x0 - STACK.len - 0.2]);
  const glowScan = (b: Bottle): [number, string] => {
    if (t < kKiroku || t > L(4).start + 1) return [0, '#fff'];
    const dx = b.p[0] - scanX;
    const act = h1(b.k * 7.7) < 0.06; // 効いた記録（全体のごく一部）
    if (dx > 0 && dx < 0.35) return [0.5, '#2f7dff'];
    if (dx >= 0.35 && act) return [0.75 * eo(ip(dx, [0.35, 0.8], [0, 1])), '#ffb020'];
    return [0, '#fff'];
  };

  // アカツキ
  const sleepP: V3 = [DESK[0] + 0.28, BENCH_H + 0.55, DESK[2] - 0.32];
  const learnP: V3 = [-4.6, 2.2, -3.9];
  const aisleP: V3 = [0, 3.0, -9];
  const deskAirP: V3 = [-1.75, 1.6, 0.35];
  const recAirP: V3 = [-2.55, 1.6, 0.6];
  const standP: V3 = [-1.25, 1.65, 0.75];
  let akaP: V3 = sleepP;
  let akaS = 0.1;
  let akaPow = 0.25;
  if (t >= L(3).start - 0.2) {
    const up = eo(ip(t, [kAka, kAka + 0.8], [0, 1]));
    const go = sm(ip(t, [kAka + 0.4, k39 - 0.5], [0, 1]));
    akaP = lerp3(lerp3(sleepP, [sleepP[0], 1.8, sleepP[2]], up), learnP, go);
    akaS = 0.1 + 0.28 * up;
    akaPow = 0.25 + 0.75 * up;
  }
  if (t >= L(4).start - 0.2) {
    akaP = lerp3(learnP, aisleP, sm(ip(t, [kSoshite, k1208b + 0.6], [0, 1])));
    akaS = 0.38 + 0.2 * eo(ip(t, [kSoshite, kTen], [0, 1]));
    akaPow = 1;
  }
  if (t >= L(5).start - 0.2) {
    akaP = deskAirP;
    akaS = 0.26;
  }
  if (t >= L(6).start - 0.2) {
    akaP = recAirP;
    akaS = 0.18;
  }
  if (t >= L(7).start - 0.2) {
    akaP = lerp3(standP, [STAND[0] - 0.1, 1.75, STAND[2] - 0.15], sm(ip(t, [kTsugi, kTsugi + 1], [0, 1])));
    akaS = 0.26;
  }

  // 吊り看板の降りる動き
  const signDrop = (kk: number) => 3.2 * (1 - eb(ip(t, [kk - 0.05, kk + 0.6], [0, 1])));
  const bigY = 5.35 + signDrop(k1208) + 0.15 * bump(t, k1208b, 0.5);
  const learnY = 3.75 + signDrop(k39);

  // 研究者
  const testedK = t < L(5).start ? 0.35 * ip(t, [kSono + 1.2, k283 + 0.1], [0, 1]) : ip(t, [k283b, kOoku + 0.8], [0.35, 1]);
  const clearK = eo(ip(t, [kTome, kTome + 0.9], [0, 1]));
  const failK = ip(t, [kKikan, kKikan + 0.8], [0, 1]);
  const molO = eb(ip(t, [kHone, kHone + 0.7], [0, 1]));
  const recStage = t < kMouse - 0.1 ? 0 : t < kHito ? 1 : t < kMada ? 2 : 3;
  const recUp = eo(ip(t, [L(6).start - 0.2, kMouse + 0.2], [0, 1]));
  const growth = ip(t, [kMrsa, kMrsa + 1.2], [0.2, 1]);
  const tubeY = ip(t, [kKusuri, kDemo7 + 0.1], [0.42, 0.05]);
  const ringLit = eo(ip(t, [kTsugi, kTsugi + 0.6], [0, 1]));
  const lampWarm = ip(t, [kMie, kMie + 1.6], [0, 1]);

  const D = (x: number, y: number, z: number): V3 => [DESK[0] + x, y, DESK[2] + z];
  const cueLights: {k: number; p: V3; c: string; pow: number; d: number}[] = [
    {k: k283, p: D(-0.22, 1.0, 0.55), c: '#ffd98f', pow: 7, d: 2.2},
    {k: kShiryo, p: [0, 3.7, -2.6], c: '#fff1c4', pow: 14, d: 4},
    {k: kMrsa, p: D(0.85, 1.0, 0.35), c: '#ff9c86', pow: 7, d: 2},
    {k: k39, p: [-4.6, 3.6, stackZ(0) + 1.8], c: '#fff1c4', pow: 14, d: 4},
    {k: kKiroku, p: [-3.6, 2.2, stackZ(0) + 1.5], c: '#8fb6ff', pow: 14, d: 5},
    {k: kTen, p: [0, 4.5, -10], c: '#8fb6ff', pow: 45, d: 30},
    {k: kHikari, p: [0, 4.5, -14], c: '#ffc860', pow: 45, d: 30},
    {k: kHone, p: D(0.35, 1.0, 0.5), c: '#ffd98f', pow: 3.5, d: 2},
    {k: kTome, p: D(0.45, 0.9, 0.3), c: '#9be8cf', pow: 7, d: 2},
    {k: kHeri, p: D(-0.95, 1.1, 0.7), c: '#c9f2e0', pow: 6, d: 2},
    {k: kMada, p: D(-0.95, 1.1, 0.7), c: '#ffc2a8', pow: 6, d: 2},
    {k: kTsugi, p: [STAND[0], 1.7, STAND[2] + 0.4], c: '#ffd98f', pow: 9, d: 3},
    {k: kMie, p: [0, 4, -2], c: '#ffd98f', pow: 30, d: 14},
  ];

  const resFace = t < kMrsa ? 'focus' : t < L(3).start ? 'worried' : t < kOoku ? 'focus' : t < kHone ? 'worried' : t < kTome ? 'awe' : t < kHito ? 'happy' : t < L(7).start ? 'thinking' : 'determined';

  return (
    <AbsoluteFill style={{background: '#dfeef4'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.05, far: 200, position: [0, 3, 8]}}>
        <Cam pos={pos} look={look} fov={S.fov} />
        <fog attach="fog" args={['#e3eef0', 14, 85]} />
        <hemisphereLight args={['#f3fbff', '#b9a98a', 0.95 - 0.12 * warm]} />
        <directionalLight position={[-9, 13, 4]} intensity={2.1} color={sunCol} />
        <ambientLight intensity={0.22} />
        <pointLight position={[-2.2, 2.6, 2.0]} intensity={2.5 + 2 * warm} distance={7} color="#ffe2b8" />
        {Array.from({length: 5}, (_, i) => (
          <pointLight key={'a' + i} position={[0, 4.3, -4 - i * 7]} intensity={1.2 + 1.8 * lampWarm * (i < 5 * lampWarm + 0.5 ? 1 : 0)} distance={9} color="#ffd98f" />
        ))}
        <pointLight position={[STAND[0], 2.4, STAND[2]]} intensity={3 * ringLit} distance={4} color="#ffd98f" />
        {/* 語の直後に、その物へ注意を向ける光（直前は動かさない） */}
        {cueLights.map((c, i) => {
          const e = eo(ip(t, [c.k, c.k + 0.25], [0, 1])) * (1 - ip(t, [c.k + 0.7, c.k + 1.9], [0, 1]));
          return e > 0.001 ? <pointLight key={'cl' + i} position={c.p} intensity={1.7 * c.pow * e} distance={c.d} color={c.c} /> : null;
        })}

        <Floor />
        <Stacks />
        <Ceiling warm={lampWarm} />
        <Bottles />
        <GlowSet list={picks} fn={glowWave} />
        <GlowSet list={first} fn={glowScan} />
        <Gate z={-3.9} />
        {/* 看板（世界の中に吊るす数字） */}
        <HangSign at={[6.0, bigY, -11]} w={4.4} tex={hangTex('12,076,365', '点数をつけた化合物の数', 'all')} />
        {t > k39 - 0.1 && <HangSign at={[-4.6, learnY, stackZ(0) + 0.9]} w={2.6} tex={hangTex('39,312', 'まず学んだ実験の記録', 'learn')} />}
        {/* 入口の銘板のきらめき（「資料庫」で） */}
        {bump(t, kShiryo, 0.7) > 0.01 && (
          <mesh position={[0, 3.61, -3.69]} userData={{lintSkip: true}} scale={1 + 0.08 * bump(t, kShiryo, 0.7)}>
            <planeGeometry args={[1.62, 0.95]} />
            <meshBasicMaterial color="#fff3c4" transparent opacity={0.45 * bump(t, kShiryo, 0.7)} depthWrite={false} toneMapped={false} />
          </mesh>
        )}

        {/* 「資料庫」で入口の奥が明るむ */}
        {bump(t, kShiryo, 1.2) > 0.01 && (
          <mesh position={[0, 1.5, -4.0]} userData={{lintSkip: true}}>
            <planeGeometry args={[2.2, 3.0]} />
            <meshBasicMaterial color="#fff3c4" transparent opacity={0.55 * bump(t, kShiryo, 1.2)} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
          </mesh>
        )}
        {/* 「光を当て」で有望な棚に光の柱 */}
        {t > kHikari && t < L(5).start &&
          ([[-4.2, stackZ(2) + 1.15], [3.6, stackZ(4) + 1.15], [-6.0, stackZ(7) + 1.15], [5.4, stackZ(10) + 1.15]] as [number, number][]).map(([x, z], i) => {
            const e = eo(ip(t, [kHikari + i * 0.12, kHikari + i * 0.12 + 0.4], [0, 1]));
            return (
              <mesh key={'cone' + i} position={[x, 3.6, z]} userData={{lintSkip: true}}>
                <cylinderGeometry args={[0.45, 1.8, 7.2, 32, 1, true]} />
                <meshBasicMaterial color="#ffc860" transparent opacity={0.45 * e} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
              </mesh>
            );
          })}
        {/* 1行目：資料庫から選ばれた小瓶が実験台の試験管立てへ飛んで集まる */}
        {t > kSono && t < k283 + 0.4 &&
          Array.from({length: 18}, (_, i) => {
            const st = kSono + 0.3 + i * 0.13;
            const u = ip(t, [st, st + 0.9], [0, 1]);
            if (u <= 0 || u >= 1) return null;
            const e = sm(u);
            const a: V3 = [-0.6 + (i % 4) * 0.5, 2.6 + (i % 3) * 0.25, -2.6 - (i % 5) * 0.6];
            const b: V3 = [DESK[0] - 0.43 + (i % 16) * 0.028, BENCH_H + 0.16, DESK[2] + 0.11 + (i % 2) * 0.06];
            const p: V3 = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + 0.9 * Math.sin(Math.PI * e), a[2] + (b[2] - a[2]) * e];
            return (
              <group key={'fly' + i} position={p} userData={{float: true}}>
                <mesh userData={{lintSkip: true}}>
                  <capsuleGeometry args={[0.03, 0.1, 4, 8]} />
                  <meshBasicMaterial color={i % 4 === 0 ? '#ffc94a' : '#9fd3c7'} toneMapped={false} />
                </mesh>
                <mesh userData={{lintSkip: true}}>
                  <sphereGeometry args={[0.13, 12, 8]} />
                  <meshBasicMaterial color="#ffd98f" transparent opacity={0.45} depthWrite={false} toneMapped={false} />
                </mesh>
              </group>
            );
          })}
        {/* 研究者の実験の一角 */}
        <Bench at={DESK} w={2.4} d={0.85} />
        <group position={[DESK[0], BENCH_H, DESK[2]]}>
          <Microscope at={[-0.62, 0, -0.08]} rotY={Math.PI + 0.3} />
          <group scale={1 + 0.12 * bump(t, k283, 0.5) + 0.12 * bump(t, k283b, 0.5)} position={[-0.22, 0, 0.14]}>
            <TubeRack at={[0, 0, 0]} label={rackTex()} tested={testedK} hit={clearK} />
          </group>
          {Array.from({length: 8}, (_, i) => {
            const x = 0.15 + (i % 4) * 0.19;
            const z = -0.12 + Math.floor(i / 4) * 0.2;
            const win = i === 2 || i === 5;
            return <Dish key={i} at={[x, 0, z]} seed={i + 3} clear={win ? clearK : 0} grow={win ? 0 : failK} />;
          })}
          {clearK > 0.05 &&
            [2, 5].map((i) => {
              const x = 0.15 + (i % 4) * 0.19;
              const z = -0.12 + Math.floor(i / 4) * 0.2;
              const r = 0.08 + 0.12 * eo(ip(t, [kTome, kTome + 0.8], [0, 1]));
              return (
                <mesh key={i} position={[x, 0.03, z]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
                  <ringGeometry args={[r, r + 0.012, 40]} />
                  <meshBasicMaterial color="#3fb39a" transparent opacity={1 - ip(t, [kTome + 0.5, kTome + 1.4], [0, 0.6])} toneMapped={false} depthWrite={false} />
                </mesh>
              );
            })}
          <Monitor at={[0.92, 0, -0.22]} rotY={-0.35} tex={growthTex(Math.round(growth * 20) / 20, Math.round(clearK * 10) / 10)} />
          <OpenNotebook at={[-0.55, 0, -0.22]} rotY={Math.PI + 0.15} />
          <Mug at={[0.95, 0, 0.25]} color="#81b29a" />
          <DeskLamp at={[-1.05, 0, -0.3]} rotY={-2.2} on />
          {molO > 0.01 && (
            <group position={[0.35, 0, 0.27]} userData={{float: true}}>
              <mesh position={[0, 0.008, 0]}>
                <cylinderGeometry args={[0.07, 0.07, 0.016, 24]} />
                <meshStandardMaterial color="#c9a25a" metalness={0.08} roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.1 * molO, 0]}>
                <cylinderGeometry args={[0.006, 0.006, 0.18 * molO + 0.001, 8]} />
                <meshStandardMaterial color="#9aa6ad" metalness={0.08} />
              </mesh>
              <MolModel at={[0, 0.24 * molO, 0]} s={0.36 * molO + 0.001} glow={molO} rotY={0.4 * Math.sin(t * 0.6)} />
            </group>
          )}
          {t > L(6).start - 0.3 && (
            <group position={[-0.95, 0, 0.1]} scale={0.001 + 0.999 * recUp}>
              <Easel at={[0, 0, 0]} rotY={0.3} tex={recordTex(Math.floor(recStage))} w={0.62} />
            </group>
          )}
        </group>
        <Bench at={[-5.3, 0, -0.6]} w={1.4} d={0.7} rotY={Math.PI / 2} />
        <group position={[-5.3, BENCH_H, -0.6]}>
          <PaperStack at={[0, 0, 0.3]} n={18} />
          <PaperStack at={[0.05, 0, -0.1]} n={10} seed={3} />
          <Plant at={[0, 0, -0.5]} s={0.9} seed={2} />
        </group>
        <NextStand at={STAND} lit={0.25 + 0.75 * ringLit} />
        {t > L(7).start - 0.3 && (
          <group position={[STAND[0] + 0.15, 0.76, STAND[2] + 0.08]} userData={{float: true}}>
            <mesh position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.05, 0.05, 0.06, 20]} />
              <meshStandardMaterial color="#e7eef0" />
            </mesh>
            <group position={[0, tubeY, 0]}>
              <mesh position={[0, 0.08, 0]} userData={{allowSink: true}}>
                <cylinderGeometry args={[0.013, 0.013, 0.16, 12]} />
                <meshStandardMaterial color="#d8ecf2" transparent opacity={0.7} />
              </mesh>
              <mesh position={[0, 0.05, 0]} userData={{lintSkip: true}}>
                <cylinderGeometry args={[0.011, 0.011, 0.08, 12]} />
                <meshBasicMaterial color="#ffc94a" toneMapped={false} />
              </mesh>
            </group>
          </group>
        )}

        {/* 研究者：1〜6行目は実験台の奥、7行目は次の実験台へ */}
        {shot !== 'next' && shot !== 'final' && shot !== 'wide' && (
          <Person2
            at={RES_DESK}
            rotY={shot === 'gate' ? 0.1 : shot === 'learn' ? -0.9 : 0.1}
            s={PS}
            pose={shot === 'learn' ? 'lookUp' : shot === 'dish' ? (t > kTome ? 'fistUp' : 'pipette') : shot === 'record' ? (t < kMouse + 0.3 ? 'present' : 'think') : shot === 'rack' ? (t < k283 + 0.15 ? 'present' : 'pipette') : shot === 'desk' && t > kMrsa ? 'think' : 'microscope'}
            outfit="labcoat"
            hairStyle="layered"
            hair="#2e2622"
            glasses="square3d"
            face={resFace as any}
            t={t}
          />
        )}
        {shot === 'wide' && <Person2 at={[-0.7, 0, -1.9]} rotY={Math.PI * 0.95} s={PS} pose="lookUp" outfit="labcoat" hairStyle="layered" hair="#2e2622" glasses="square3d" face="awe" t={t} />}
        {(shot === 'next' || shot === 'final') && (
          <Person2 at={[-0.3, 0, 0.72]} rotY={-0.95} s={PS} pose="operate" outfit="labcoat" hairStyle="layered" hair="#2e2622" glasses="square3d" face={t > kMie ? 'smile' : 'determined'} t={t} gripR="hold" gripL="relax" />
        )}
        {/* 同僚（奥の机で記録を整理） */}
        {shot !== 'record' && shot !== 'wide' && <Person2 at={[-4.75, 0, -0.6]} rotY={-Math.PI / 2} s={PS} pose="clipboard" outfit="labcoat" hairStyle="short" hair="#4a3a30" face="focus" t={t} />}

        <Aka at={akaP} s={akaS} power={akaPow} f={f} />
        {/* 点数の波の輪 */}
        {t > kTen - 0.1 &&
          t < L(5).start &&
          [0, 0.5, 1.0].map((d, i) => {
            const r = ip(t, [kTen + d * 0.6, kTen + d * 0.6 + 1.6], [0.5, 22]);
            return (
              <mesh key={i} position={[waveC[0], 0.05, waveC[2]]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
                <ringGeometry args={[r, r + 0.45, 96]} />
                <meshBasicMaterial color="#4f9bff" transparent opacity={0.85 * (1 - r / 22)} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
              </mesh>
            );
          })}
        {lint ? <SceneLint s={f} tag={'3D ' + shot} /> : null}
      </ThreeCanvas>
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
          <Audio src={staticFile(`med/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="med/bgm.m4a" gain={0.8} />
    </AbsoluteFill>
  );
};
