// HumanA の仕事の帽子。頭の中心が原点、H＝頭の半径。髪（いちばん外で 1.16H）より外にかぶせる
import React from 'react';
import * as THREE from 'three';
import type {JobHat} from './looks';
import {camoMat} from './camo';

const H = 0.255, ms = new Map<string, THREE.MeshStandardMaterial>();
const M = (c: string, r = 0.7, o = 1) => {const k = c + r + o; if (!ms.has(k)) ms.set(k, new THREE.MeshStandardMaterial({color: c, roughness: r, side: THREE.DoubleSide, transparent: o < 1, opacity: o, depthWrite: o === 1})); return ms.get(k)!;};
const dk = (c: string, k: number) => '#' + new THREE.Color(c).multiplyScalar(k).getHexString();
const G = (p: any) => <group {...p} />;
const Lathe: React.FC<{pts: [number, number][]; c: string; r?: number; seg?: number; p?: any; rot?: any; s?: any}> = ({pts, c, r, seg = 48, p, rot, s}) => <mesh position={p} rotation={rot} scale={s} material={M(c, r)} castShadow receiveShadow><latheGeometry args={[pts.map(([x, y]) => new THREE.Vector2(Math.max(0.0001, x * H), y * H)), seg]} /></mesh>;
const Ball: React.FC<{p?: any; s: any; c: string; r?: number; rot?: any}> = ({p, s, c, r, rot}) => <mesh position={p} scale={s} rotation={rot} material={M(c, r)} castShadow><sphereGeometry args={[1, 24, 16]} /></mesh>;
// 頭の丸みの上（a＝左右、b＝上下）に置く
const On: React.FC<{a?: number; b: number; r: number; children: React.ReactNode}> = ({a = 0, b, r, children}) => <group rotation={[0, a, 0]}><group rotation={[-b, 0, 0]}><group position={[0, 0, H * r]}>{children}</group></group></group>;
// 半球の断面。r＝半径、k＝高さの割合、y0 から上
const dome = (r: number, k: number, y0: number, n = 14): [number, number][] => Array.from({length: n + 1}, (_, i) => {const a = (i / n) * (Math.PI / 2); return [r * Math.cos(a), y0 + r * k * Math.sin(a)];});

const Helmet = ({c = '#f2bf3f'}: {c?: string}) => (
  <G rotation={[-0.14, 0, 0]}>
    <Lathe c={c} r={0.45} pts={[[1.16, 0.26], [1.31, 0.24], [1.33, 0.28], [1.25, 0.33], ...dome(1.23, 0.86, 0.34)]} />
    {[-0.34, 0, 0.34].map((x) => <mesh key={x} position={[x * H, 0.36 * H, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, x ? 0.83 : 0.87, 1.4]} material={M(c, 0.45)} castShadow><torusGeometry args={[H * (x ? 1.195 : 1.235), 0.05 * H, 10, 40, Math.PI]} /></mesh>)}
    <Ball p={[0, 0.27 * H, 1.2 * H]} s={[0.72 * H, 0.045 * H, 0.36 * H]} rot={[0.16, 0, 0]} c={c} r={0.45} />
    <On b={0.52} r={1.235}><mesh material={M('#3f9d6b', 0.6)}><boxGeometry args={[0.2 * H, 0.07 * H, 0.03]} /></mesh><mesh material={M('#3f9d6b', 0.6)}><boxGeometry args={[0.07 * H, 0.2 * H, 0.03]} /></mesh></On>
  </G>);
const Fire = ({c = '#e9e6dc'}: {c?: string}) => (
  <G rotation={[-0.16, 0, 0]}>
    <Lathe c={c} r={0.35} pts={[[1.16, 0.2], [1.38, 0.13], [1.41, 0.17], [1.27, 0.3], ...dome(1.25, 0.88, 0.32)]} />
    <mesh position={[0, 0.34 * H, 0]} rotation={[0, Math.PI / 2, 0]} scale={[1, 0.91, 1]} material={M(dk(c, 0.92), 0.35)} castShadow><torusGeometry args={[H * 1.25, 0.085 * H, 10, 44, Math.PI]} /></mesh>
    <Lathe c="#d9503f" r={0.4} pts={[[1.262, 0.36], [1.275, 0.38], [1.262, 0.46], [1.245, 0.46]]} />
    <On b={0.58} r={1.3}><mesh material={M('#e8b93c', 0.35)} scale={[0.17 * H, 0.2 * H, 0.05 * H]} castShadow><sphereGeometry args={[1, 6, 12]} /></mesh></On>
    {/* 首の後ろをおおう布 */}
    <mesh material={M('#c98a3c', 0.9)} castShadow><cylinderGeometry args={[1.21 * H, 1.3 * H, 0.95 * H, 40, 1, true, Math.PI * 0.58, Math.PI * 0.84]} /></mesh>
  </G>);
const Police: React.FC<{c?: string; band?: string; line?: string; brim?: string; mark?: string}> = ({c = '#2f3f6b', band = dk(c, 0.8), line = '#e0b64a', brim = '#1c2338', mark = '#f0c552'}) => (
  <G rotation={[-0.1, 0, 0]}>
    <Lathe c={band} pts={[[1.14, 0.3], [1.19, 0.3], [1.19, 0.62], [1.14, 0.62]]} />
    <Lathe c={c} pts={[[1.14, 0.6], [1.19, 0.6], [1.46, 0.86], [1.47, 0.93], [1.36, 1.01], [0.95, 1.15], [0, 1.21]]} s={[1, 1, 1.02]} />
    <Lathe c={line} r={0.4} pts={[[1.19, 0.33], [1.205, 0.33], [1.205, 0.4], [1.19, 0.4]]} />
    <Ball p={[0, 0.34 * H, 1.1 * H]} s={[0.74 * H, 0.045 * H, 0.42 * H]} rot={[0.34, 0, 0]} c={brim} r={0.3} />
    <G position={[0, 0.66 * H, 1.235 * H]} rotation={[-0.45, 0, 0]}><mesh material={M(mark, 0.35)} rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.17 * H, 0.17 * H, 0.05 * H, 5]} /></mesh><Ball p={[0, 0, 0.03 * H]} s={[0.07 * H, 0.07 * H, 0.03 * H]} c="#fff3c4" r={0.4} /></G>
  </G>);
const Toque = ({c = '#fbfaf5'}: {c?: string}) => (
  <G rotation={[-0.1, 0, 0]}>
    <Lathe c={dk(c, 0.95)} pts={[[1.13, 0.34], [1.18, 0.34], [1.17, 0.82], [1.1, 0.84]]} />
    <Lathe c={c} pts={[[1.12, 0.8], [1.2, 0.95], [1.38, 1.2], [1.42, 1.42], [1.3, 1.66], [1.0, 1.82], [0.5, 1.88], [0, 1.86]]} />
    {Array.from({length: 11}, (_, i) => {const a = (i / 11) * Math.PI * 2; return <Ball key={i} p={[Math.sin(a) * 1.08 * H, 1.36 * H, Math.cos(a) * 1.08 * H]} s={[0.4 * H, 0.42 * H, 0.4 * H]} c={c} />;})}
  </G>);
const Straw = ({c = '#e6c77e'}: {c?: string}) => (
  <G rotation={[-0.2, 0, 0]}>
    <Lathe c={c} r={0.95} pts={[[1.12, 0.36], [1.5, 0.3], [1.86, 0.2], [1.88, 0.24], [1.5, 0.36], [1.2, 0.44], [1.17, 0.7], [1.08, 0.95], [0.8, 1.1], [0, 1.14]]} />
    {[1.45, 1.62, 1.78].map((r, i) => <mesh key={r} position={[0, (0.375 - i * 0.05) * H, 0]} rotation={[Math.PI / 2, 0, 0]} material={M(dk(c, 0.86), 0.95)}><torusGeometry args={[r * H, 0.012 * H, 6, 48]} /></mesh>)}
    <Lathe c="#c9553f" pts={[[1.19, 0.43], [1.225, 0.43], [1.21, 0.62], [1.18, 0.62]]} />
  </G>);
const Beret = ({c = '#c94f4a'}: {c?: string}) => (
  <G rotation={[-0.16, 0, -0.16]}>
    <Lathe c={dk(c, 0.8)} pts={[[1.13, 0.44], [1.18, 0.44], [1.17, 0.56], [1.12, 0.56]]} />
    <Lathe c={c} pts={[[1.13, 0.54], [1.36, 0.6], [1.46, 0.74], [1.38, 0.9], [1.05, 1.06], [0.5, 1.15], [0, 1.17]]} p={[0.1 * H, 0, -0.06 * H]} />
    <Ball p={[0.1 * H, 1.2 * H, -0.06 * H]} s={[0.05 * H, 0.12 * H, 0.05 * H]} c={dk(c, 0.8)} />
  </G>);
// 宇宙服のヘルメット：後ろは白い殻、前は透きとおった窓
const Space = ({c = '#f6f5f1'}: {c?: string}) => {
  const R = 1.52 * H, a = 1.02;
  return (
    <G position={[0, 0.03 * H, 0]}>
      <G rotation={[Math.PI / 2, 0, 0]}><mesh material={M(c, 0.5)} castShadow><sphereGeometry args={[R, 48, 32, 0, Math.PI * 2, a, Math.PI - a]} /></mesh>
        <mesh position={[0, R * Math.cos(a), 0]} rotation={[Math.PI / 2, 0, 0]} material={M('#e98a45', 0.5)} castShadow><torusGeometry args={[R * Math.sin(a) * 1.005, 0.07 * H, 12, 56]} /></mesh></G>
      <mesh material={M('#bfe3ff', 0.08, 0.16)} rotation={[Math.PI / 2, 0, 0]} renderOrder={5}><sphereGeometry args={[R * 0.995, 40, 20, 0, Math.PI * 2, 0, a]} /></mesh>
      {[1, -1].map((s) => <mesh key={s} position={[s * R, 0, -0.1 * H]} rotation={[0, 0, Math.PI / 2]} material={M('#c9ced8', 0.45)} castShadow><cylinderGeometry args={[0.26 * H, 0.28 * H, 0.12 * H, 24]} /></mesh>)}
      <G position={[0, R * 0.97, -0.2 * H]}><Ball p={[0, 0.02 * H, 0]} s={[0.1 * H, 0.1 * H, 0.1 * H]} c="#e98a45" r={0.4} /></G>
    </G>);
};
// 迷彩の布をかぶせた鉄帽。あごひもつき
let FM: THREE.Material | null = null;
const Field: React.FC<{c?: string}> = () => {
  const m = (FM ??= camoMat(0.9, 1.7, 0.55));
  return (
    <G rotation={[-0.12, 0, 0]}>
      <mesh rotation={[0, Math.PI, 0]} material={m} castShadow receiveShadow><latheGeometry args={[[[1.17, 0.12], [1.25, 0.06], [1.28, 0.1], [1.27, 0.24], ...dome(1.25, 0.9, 0.3)].map(([x, y]) => new THREE.Vector2(Math.max(0.0001, x * H), y * H)), 48]} /></mesh>
      <mesh rotation={[0.12, 0, Math.PI]} position={[0, 0.1 * H, 0.02 * H]} scale={[1, 1.02, 1]} material={M('#5c6a45', 0.9)} castShadow><torusGeometry args={[1.12 * H, 0.04 * H, 8, 40, Math.PI]} /></mesh>
    </G>);
};
const Station = ({c = '#3d5a78'}: {c?: string}) => <Police c={c} band="#c9504a" line="#f0c552" />;
const Pilot = ({c = '#fbfaf5'}: {c?: string}) => <Police c={c} band="#26304f" line="#f0c552" />;
const Guard = ({c = '#5f7f9c'}: {c?: string}) => <Police c={c} line="#dfe5ec" brim="#2c3a4c" mark="#dfe5ec" />;
// 工場の白い布の帽子
const Clean = ({c = '#fbfcfd'}: {c?: string}) => (
  <G rotation={[-0.16, 0, 0]}>
    <Lathe c="#7fb6d6" pts={[[1.13, 0.22], [1.2, 0.22], [1.2, 0.42], [1.13, 0.42]]} />
    <Lathe c={c} pts={[[1.15, 0.4], [1.27, 0.46], [1.33, 0.62], [1.27, 0.84], [1.02, 1.05], [0.6, 1.17], [0, 1.2]]} />
    <Ball p={[0, 0.27 * H, 1.13 * H]} s={[0.68 * H, 0.045 * H, 0.34 * H]} rot={[0.3, 0, 0]} c="#7fb6d6" />
  </G>);
export const HAT: Record<JobHat, React.FC<{c?: string}>> = {helmet: Helmet, fire: Fire, police: Police, toque: Toque, straw: Straw, beret: Beret, space: Space, field: Field, station: Station, pilot: Pilot, guard: Guard, clean: Clean};

// 帽子ではない、頭に付ける物。HumanA の onHead に渡す
export const Headphones: React.FC<{c?: string}> = ({c = '#e87f5a'}) => (
  <G>
    <mesh rotation={[0, 0, 0]} position={[0, 0.02 * H, -0.03 * H]} material={M('#3c4356', 0.5)} castShadow><torusGeometry args={[1.24 * H, 0.055 * H, 10, 40, Math.PI]} /></mesh>
    {[1, -1].map((s) => <G key={s} position={[s * 1.17 * H, -0.05 * H, -0.03 * H]} rotation={[0, 0, Math.PI / 2]}><mesh material={M(c, 0.5)} castShadow><cylinderGeometry args={[0.27 * H, 0.31 * H, 0.2 * H, 28]} /></mesh></G>)}
  </G>);
export const Goggles: React.FC<{c?: string}> = ({c = '#4a90a8'}) => (
  <G>
    <mesh rotation={[Math.PI / 2, 0, Math.PI / 2 + 0.8]} material={M('#3c4356', 0.8)}><torusGeometry args={[1.12 * H, 0.05 * H, 8, 48, Math.PI * 2 - 1.6]} /></mesh>
    <mesh rotation={[0, 0, 0]} material={M('#cdeefa', 0.08, 0.1)} renderOrder={5}><sphereGeometry args={[1.17 * H, 40, 16, Math.PI / 2 - 0.82, 1.64, Math.PI / 2 - 0.27, 0.48]} /></mesh>
    {[1, -1].flatMap((s) => [<mesh key={'h' + s} position={[0, (0.03 + s * 0.27) * H, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2 - 0.82]} material={M(c, 0.45)} castShadow><torusGeometry args={[1.13 * H, 0.04 * H, 8, 32, 1.64]} /></mesh>, <On key={'v' + s} a={s * 0.82} b={0.03} r={1.17}><mesh material={M(c, 0.45)} castShadow><capsuleGeometry args={[0.045 * H, 0.45 * H, 6, 10]} /></mesh></On>])}
  </G>);
export const Headset: React.FC = () => (
  <G>
    <mesh position={[0, 0.02 * H, -0.03 * H]} material={M('#3c4356', 0.5)} castShadow><torusGeometry args={[1.21 * H, 0.035 * H, 8, 40, Math.PI]} /></mesh>
    <mesh position={[1.14 * H, -0.05 * H, -0.03 * H]} rotation={[0, 0, Math.PI / 2]} material={M('#3c4356', 0.5)} castShadow><cylinderGeometry args={[0.2 * H, 0.23 * H, 0.14 * H, 24]} /></mesh>
  </G>);
// 髪に付けるリボン
export const Bow: React.FC<{c?: string; a?: number}> = ({c = '#e0584a', a = 0.7}) => <G rotation={[0, 0, -a]}><G position={[0, 1.2 * H, 0]}>{[1, -1].map((s) => <Ball key={s} p={[s * 0.24 * H, 0.05 * H, 0]} s={[0.24 * H, 0.17 * H, 0.09 * H]} rot={[0, 0, s * 0.35]} c={c} />)}<Ball p={[0, 0.03 * H, 0]} s={[0.085 * H, 0.095 * H, 0.1 * H]} c={dk(c, 0.82)} /></G></G>;
