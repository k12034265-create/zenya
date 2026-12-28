// HumanA が仕事で使う道具。Held＝手で握る物、Mid＝両手の間の物、Bar＝両手で握る棒、Chest＝胸や背中に付ける物
import React from 'react';
import * as THREE from 'three';
import {matOf} from './looks';
import type {Rig} from './HumanA';

type P = [number, number, number];
const ms = new Map<string, THREE.Material>();
const glass = (c: string, o = 0.3) => {const k = c + o; if (!ms.has(k)) ms.set(k, new THREE.MeshStandardMaterial({color: c, roughness: 0.1, transparent: true, opacity: o, depthWrite: false})); return ms.get(k)!;};
const glow = (c: string) => {const k = 'g' + c; if (!ms.has(k)) ms.set(k, new THREE.MeshBasicMaterial({color: c})); return ms.get(k)!;};
const m = (c: string | THREE.Material, r = 0.7) => (typeof c === 'string' ? matOf(c, r) : c);
type O = {p?: P; rot?: P; c: string | THREE.Material; r?: number; sh?: boolean};
export const Bx: React.FC<O & {s: P}> = ({s, p, rot, c, r, sh = true}) => <mesh position={p} rotation={rot} material={m(c, r)} castShadow={sh} receiveShadow><boxGeometry args={s} /></mesh>;
export const Cy: React.FC<O & {a: number; b?: number; h: number; n?: number}> = ({a, b = a, h, n = 24, p, rot, c, r, sh = true}) => <mesh position={p} rotation={rot} material={m(c, r)} castShadow={sh} receiveShadow><cylinderGeometry args={[a, b, h, n]} /></mesh>;
export const Sp: React.FC<O & {s: P | number}> = ({s, p, rot, c, r, sh = true}) => <mesh position={p} rotation={rot} scale={s} material={m(c, r)} castShadow={sh}><sphereGeometry args={[1, 24, 16]} /></mesh>;
export const Pill: React.FC<O & {a: number; h: number}> = ({a, h, p, rot, c, r, sh = true}) => <mesh position={p} rotation={rot} material={m(c, r)} castShadow={sh}><capsuleGeometry args={[a, h, 8, 16]} /></mesh>;
export const Lat: React.FC<O & {pts: [number, number][]}> = ({pts, p, rot, c, r, sh = true}) => <mesh position={p} rotation={rot} material={m(c, r)} castShadow={sh}><latheGeometry args={[pts.map(([x, y]) => new THREE.Vector2(Math.max(1e-4, x), y)), 32]} /></mesh>;
// 角の丸い板・箱
export const Rb: React.FC<O & {s: P; e?: number}> = ({s: [w, h, d], e = 0.012, p, rot, c, r, sh = true}) => {
  const q = Math.min(e, w / 2.01, h / 2.01), x = w / 2 - q, y = h / 2 - q, sp = new THREE.Shape(); sp.absarc(x, y, q, 0, Math.PI / 2); sp.absarc(-x, y, q, Math.PI / 2, Math.PI); sp.absarc(-x, -y, q, Math.PI, Math.PI * 1.5); sp.absarc(x, -y, q, Math.PI * 1.5, Math.PI * 2);
  const b = Math.min(0.006, d / 4);
  return <mesh position={p} rotation={rot} material={m(c, r)} castShadow={sh} receiveShadow><extrudeGeometry args={[sp, {depth: d - b * 2, bevelEnabled: true, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: 2, curveSegments: 6}]} onUpdate={(g: any) => {if (!g.userData.c) {g.translate(0, 0, -d / 2 + b); g.userData.c = true;}}} /></mesh>;
};

// 手の中。+y＝親指の側（握った棒の上）、+z＝指先の向き、x＝右手なら手のひらの側が +。手の形は hand: 'grip' に
export const Held: React.FC<{r: Rig; i: 0 | 1; children: React.ReactNode; out?: number}> = ({r, i, children, out = 0.03}) => (
  <group position={r.hand[i].p} quaternion={r.hand[i].q} userData={{tool: true}}><group position={[(i ? 1 : -1) * out, -0.07, 0]} rotation={[Math.PI / 2, 0, 0]}>{children}</group></group>);
export const Chest: React.FC<{r: Rig; p?: P; rot?: P; children: React.ReactNode}> = ({r, p, rot, children}) => <group position={r.chest.p} quaternion={r.chest.q} userData={{tool: true}}><group position={p} rotation={rot}>{children}</group></group>;
// 両手の手首のまん中。向きは胸と同じ。d＝そこからのずれ
export const Mid: React.FC<{r: Rig; d?: P; rot?: P; children: React.ReactNode}> = ({r, d = [0, 0, 0], rot, children}) => {
  const c = r.hand[0].p.clone().add(r.hand[1].p).multiplyScalar(0.5).add(new THREE.Vector3(...d).applyQuaternion(r.chest.q));
  return <group position={c} quaternion={r.chest.q} userData={{tool: true}}><group rotation={rot}>{children}</group></group>;
};
// 手で持っていても、まっすぐ立つ物（点滴のスタンドなど）。floor＝手から床まで
export const Plumb: React.FC<{r: Rig; i: 0 | 1; children: (floor: number) => React.ReactNode}> = ({r, i, children}) => {
  const q = r.hand[i].q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0))), y = new THREE.Vector3((i ? 1 : -1) * 0.03, -0.07, 0).applyQuaternion(r.hand[i].q).add(r.hand[i].p).y;
  return <group quaternion={q.invert()}>{children(r.floor - y)}</group>;
};
const palm = (r: Rig, i: 0 | 1, out = 0.03) => new THREE.Vector3((i ? 1 : -1) * out, -0.07, 0).applyQuaternion(r.hand[i].q).add(r.hand[i].p);
// 両手で握る棒。右手から左手へ向かう向きが +y、原点は右手、+z は棒の下側（前へ倒すと手前を向く）
const barOf = (r: Rig) => {const a = palm(r, 1), y = palm(r, 0).sub(a).normalize(), x = new THREE.Vector3(1, 0, 0).applyQuaternion(r.chest.q); x.addScaledVector(y, -x.dot(y)).normalize(); return {a, y, x, z: x.clone().cross(y)};};
export const Bar: React.FC<{r: Rig; children: React.ReactNode; roll?: number}> = ({r, children, roll = 0}) => {
  const {a, y, x, z} = barOf(r);
  return <group position={a} quaternion={new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z))} userData={{tool: true}}><group rotation={[0, roll, 0]}>{children}</group></group>;
};

// ---- 道具。どれも Held の中（握る所が原点）か、書いてある場所に置く ----
export const Flask: React.FC<{t: number; c?: string}> = ({t, c = '#4cc4b0'}) => (
  <group position={[0, -0.03, 0]} scale={1.35}>
    <Lat c={glass('#dff3fa', 0.34)} pts={[[0.02, 0.075], [0.026, 0.078], [0.021, 0.07], [0.02, 0.0], [0.062, -0.115], [0.064, -0.13], [0.056, -0.138], [0, -0.138]]} sh={false} />
    <mesh position={[0, 0.076, 0]} rotation={[Math.PI / 2, 0, 0]} material={m('#cfe6ef', 0.2)}><torusGeometry args={[0.0225, 0.0035, 8, 24]} /></mesh>
    <Lat c={c} r={0.35} pts={[[0, -0.133], [0.054, -0.133], [0.059, -0.126], [0.057, -0.112], [0.04, -0.064], [0, -0.064]]} />
    {[0, 1, 2, 3].map((i) => {const u = (t * 0.7 + i * 0.27) % 1; return <Sp key={i} s={0.006 * (1 - u * 0.4)} p={[0.016 * Math.sin(i * 2.4 + t * 3), -0.064 + u * 0.17, 0.016 * Math.cos(i * 2.4)]} c="#b7f0e4" sh={false} />;})}
  </group>);
export const TestTube: React.FC<{c?: string; pour?: number}> = ({c = '#f0708a', pour = 0}) => ( // pour＝傾けた割合。中身が口のほうへ寄る
  <group><Pill a={0.0155} h={0.12} p={[0, 0.0, 0]} c={glass('#e6f5fb', 0.38)} sh={false} /><Pill a={0.0125} h={0.075} p={[0, -0.0225 + 0.045 * pour, 0]} c={c} r={0.4} /><mesh position={[0, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]} material={m('#cfe6ef', 0.2)}><torusGeometry args={[0.0165, 0.003, 8, 20]} /></mesh></group>);
export const Pen: React.FC<{c?: string}> = ({c = '#3f6fb5'}) => <group><Cy a={0.0065} h={0.12} p={[0, 0.02, 0]} c={c} r={0.5} /><Cy a={0.0065} b={0.0015} h={0.02} p={[0, -0.05, 0]} c="#3a3f4c" /></group>;
export const Clipboard: React.FC<{c?: string; lines?: number}> = ({c = '#c98d5a', lines = 6}) => ( // 紙の面が +z
  <group><Rb s={[0.21, 0.28, 0.01]} c={c} /><Rb s={[0.182, 0.235, 0.005]} p={[0, -0.012, 0.0075]} c="#fdfbf5" r={0.95} e={0.004} /><Rb s={[0.075, 0.026, 0.016]} p={[0, 0.125, 0.011]} c="#aab4c2" r={0.35} e={0.008} />
    {Array.from({length: lines}, (_, i) => <Bx key={i} s={[i % 3 === 2 ? 0.08 : 0.135, 0.0055, 0.001]} p={[i % 3 === 2 ? -0.0275 : 0, 0.07 - i * 0.027, 0.0106]} c={i === 0 ? '#e8806a' : '#a9b6c9'} sh={false} />)}</group>);
export const Laptop: React.FC<{t: number; c?: string}> = ({t, c = '#d9dee6'}) => ( // 使う人が -z 側。原点は台の下のまん中
  <group><Rb s={[0.29, 0.195, 0.014]} rot={[-Math.PI / 2, 0, 0]} p={[0, 0.007, 0]} c={c} r={0.4} /><Bx s={[0.245, 0.002, 0.085]} p={[0, 0.0145, -0.01]} c="#596274" />
    <group position={[0, 0.012, 0.094]} rotation={[0.3, 0, 0]}><Rb s={[0.29, 0.2, 0.01]} p={[0, 0.1, 0]} c={c} r={0.4} /><Bx s={[0.268, 0.176, 0.002]} p={[0, 0.102, -0.0062]} c={glow('#26345c')} sh={false} />
      {Array.from({length: 7}, (_, i) => {const w = 0.05 + 0.13 * Math.abs(Math.sin(i * 2.3 + Math.floor(t * 2 + i * 0.3))); return <Bx key={i} s={[w, 0.009, 0.001]} p={[0.115 - w / 2 - (i % 3) * 0.012, 0.165 - i * 0.021, -0.0078]} c={glow(['#7fe0c8', '#ffd27a', '#9ab8ff'][i % 3])} sh={false} />;})}
      {[1, -1].map((s) => <group key={s} position={[s * 0.034, 0.1, 0.006]}>{[1, -1].map((q) => <Pill key={q} a={0.0045} h={0.026} p={[0, q * 0.0095, 0]} rot={[0, 0, s * q * 0.75]} c="#e87f5a" sh={false} />)}</group>)}<Pill a={0.0045} h={0.034} p={[0, 0.1, 0.006]} rot={[0, 0, -0.3]} c="#e87f5a" sh={false} /></group></group>);
export const Briefcase: React.FC<{c?: string}> = ({c = '#8a5a3c'}) => ( // Held の中。腕を下ろした時、+z が下
  <group><mesh rotation={[0, Math.PI / 2, 0]} position={[0, 0, 0.002]} material={m('#5f3c28')} castShadow><torusGeometry args={[0.04, 0.0085, 10, 24]} /></mesh><group position={[0, 0, 0.128]} rotation={[Math.PI / 2, 0, Math.PI / 2]}><Rb s={[0.27, 0.185, 0.068]} c={c} r={0.6} e={0.02} /><Bx s={[0.272, 0.01, 0.07]} p={[0, 0.03, 0]} c="#6f4630" /><Rb s={[0.036, 0.03, 0.078]} p={[0, 0.028, 0]} c="#e2b84f" r={0.35} e={0.006} /></group></group>);
export const Pointer: React.FC = () => <group><Cy a={0.0075} b={0.0095} h={0.42} p={[0, 0.16, 0]} c="#b98552" /><Sp s={0.014} p={[0, 0.375, 0]} c="#e0584a" /></group>;
export const ClosedBook: React.FC<{c?: string}> = ({c = '#4f86c0'}) => <group><Rb s={[0.15, 0.2, 0.034]} c={c} e={0.006} /><Bx s={[0.142, 0.186, 0.026]} p={[0.007, 0, 0]} c="#f7f1e3" /><Bx s={[0.08, 0.012, 0.001]} p={[0, 0.045, 0.0178]} c="#f7f1e3" sh={false} /><Bx s={[0.05, 0.009, 0.001]} p={[0, 0.02, 0.0178]} c="#f7f1e3" sh={false} /></group>;
export const Verdict: React.FC = () => ( // 判決文の二つ折り。読む人が -z 側
  <group>{[1, -1].map((s) => <group key={s} rotation={[0, 0, s * 0.1]}><Bx s={[0.162, 0.008, 0.225]} p={[s * 0.082, 0, 0]} c="#7a3140" /><Bx s={[0.146, 0.005, 0.205]} p={[s * 0.079, 0.0062, 0]} c="#fbf7ec" />{[-3, -2, -1, 0, 1, 2, 3].map((k) => <Bx key={k} s={[0.11, 0.001, 0.005]} p={[s * 0.079, 0.0092, k * 0.024]} c="#a7a095" sh={false} />)}</group>)}<Sp s={[0.02, 0.003, 0.02]} p={[0, -0.006, 0.05]} c="#e2b84f" r={0.4} /></group>);
export const Nozzle: React.FC = () => <group><Pill a={0.024} h={0.24} p={[0, 0.06, 0]} c="#e0574a" r={0.5} /><Cy a={0.022} b={0.03} h={0.09} p={[0, 0.245, 0]} c="#e8c15a" r={0.35} /><Cy a={0.027} h={0.018} p={[0, 0.29, 0]} c="#c9a03f" r={0.35} /></group>; // Bar の中。+y＝水の出る向き
// ノズルの後ろから床へ下り、体の右後ろへのびるホース。Bar の外（人の座標）に置く
export const Hose: React.FC<{r: Rig; c?: string}> = ({r, c = '#c9b48a'}) => {
  const {a, y} = barOf(r), f = r.floor + 0.03, p = (k: number) => a.clone().addScaledVector(y, -k);
  const cv = new THREE.CatmullRomCurve3([p(0.06), p(0.13), p(0.2).add(new THREE.Vector3(-0.09, -0.05, 0.05)), new THREE.Vector3(-0.47, f + 0.34, 0.06), new THREE.Vector3(-0.5, f + 0.05, -0.1), new THREE.Vector3(-0.48, f, -0.4), new THREE.Vector3(-0.2, f, -0.8), new THREE.Vector3(-0.3, f, -1.3), new THREE.Vector3(-0.1, f, -2.4), new THREE.Vector3(-0.3, f, -4.5)]);
  return <group userData={{tool: true}}><mesh material={m(c, 0.85)} castShadow receiveShadow><tubeGeometry args={[cv, 90, 0.026, 10, false]} /></mesh></group>;
};
// ノズルの先から出て、弧を描いて落ちる水。Bar の外（人の座標）に置く
export const Water: React.FC<{r: Rig; v?: number; dur?: number}> = ({r, v = 2.6, dur = 0.72}) => {
  const {a, y} = barOf(r), o = a.clone().addScaledVector(y, 0.3), at = (u: number) => o.clone().addScaledVector(y, v * u).add(new THREE.Vector3(0, -2.6 * u * u, 0)), N = 34;
  return (
    <group userData={{tool: true, fx: true}}>
      {Array.from({length: N}, (_, i) => {const u = ((i + (r.t * 26) % 1) / N) * dur, p = at(u), d = at(u + 0.01).sub(p).normalize(), k = u / dur, w = (0.013 + 0.034 * k) * (1 + 0.22 * Math.sin(u * 60 - r.t * 30)); return <mesh key={i} position={p} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d)} scale={[w, 0.075, w]} material={m(i % 2 ? '#b2e1f7' : '#bfe6f9', 0.15)}><sphereGeometry args={[1, 12, 8]} /></mesh>;})}
      {Array.from({length: 40}, (_, i) => {const k = (r.t * 1.6 + (i * 0.618) % 1) % 1, u = dur * (0.35 + 0.75 * k), q = i * 2.4, w = 0.03 + 0.13 * k * ((i * 0.377) % 1); return <Sp key={'d' + i} s={0.007 + 0.012 * ((i * 0.713) % 1) * (1 - k * 0.5)} p={at(u).add(new THREE.Vector3(Math.cos(q) * w, Math.sin(q) * w, 0)).toArray() as P} c="#e2f5fd" r={0.15} sh={false} />;})}
    </group>);
};
// 手からまっすぐ下へ落ちる液。Held の中では傾くので、人の座標に置く
export const Drip: React.FC<{r: Rig; i: 0 | 1; up: number; h: number; c: string}> = ({r, i, up, h, c}) => {
  const p = new THREE.Vector3((i ? 1 : -1) * 0.03, -0.07, up).applyQuaternion(r.hand[i].q).add(r.hand[i].p);
  return <group position={p} userData={{tool: true, fx: true}}><Cy a={0.0045} h={h} p={[0, -h / 2, 0]} c={c} r={0.3} sh={false} /></group>;
};
export const Wrench: React.FC = () => ( // 握る所の上に口
  <group><Rb s={[0.026, 0.2, 0.013]} p={[0, 0.035, 0]} c="#b4bfcc" r={0.35} e={0.012} /><Cy a={0.04} h={0.016} p={[0, 0.128, 0]} rot={[Math.PI / 2, 0, 0]} c="#b4bfcc" r={0.35} />{[1, -1].map((s) => <Rb key={s} s={[0.02, 0.055, 0.017]} p={[s * 0.038, 0.176, 0]} rot={[0, 0, -s * 0.1]} c="#b4bfcc" r={0.35} e={0.006} />)}</group>);
export const Gear: React.FC<{a: number; r?: number; c?: string}> = ({a, r = 0.075, c = '#e8a94a'}) => ( // 平らに置いた歯車
  <group rotation={[0, a, 0]}><Cy a={r} h={0.03} c={c} r={0.45} n={36} />{Array.from({length: 10}, (_, i) => {const q = (i / 10) * Math.PI * 2; return <Bx key={i} s={[0.026, 0.028, 0.03]} p={[Math.cos(q) * (r + 0.01), 0, Math.sin(q) * (r + 0.01)]} rot={[0, -q, 0]} c={c} r={0.45} />;})}<Cy a={0.03} h={0.042} n={6} c="#8d99a8" r={0.35} /></group>);
export const Parcel: React.FC<{s?: P}> = ({s: [w, h, d] = [0.27, 0.2, 0.2]}) => <group><Rb s={[w, h, d]} c="#d9a86c" r={0.95} e={0.008} /><Bx s={[0.04, h + 0.002, d + 0.002]} c="#f0dcae" r={0.6} /><Rb s={[0.085, 0.055, 0.003]} p={[-w * 0.3, -h * 0.18, d / 2 + 0.001]} c="#fdfbf5" e={0.004} />{[0, 1].map((i) => <Bx key={i} s={[0.06 - i * 0.02, 0.006, 0.001]} p={[-w * 0.3 - i * 0.01, -h * 0.18 + 0.01 - i * 0.017, d / 2 + 0.0034]} c="#6f7d92" sh={false} />)}</group>;
export const Pan: React.FC<{t: number; per?: number}> = ({t, per = 1.1}) => { // Held の中。+y＝前。具は放り上がって1回転して戻る
  const u = (t / per) % 1, fly = Math.max(0, Math.min(1, (u - 0.32) / 0.56)), h = 0.15 * 4 * fly * (1 - fly);
  return (
    <group><Pill a={0.0125} h={0.15} p={[0, 0.03, 0]} c="#3c3f4a" r={0.6} /><group position={[-0.004, 0.22, 0]} rotation={[0, 0, -Math.PI / 2]}>
      <Lat c="#4a4f5c" r={0.45} pts={[[0, -0.012], [0.085, -0.012], [0.115, 0.02], [0.121, 0.022], [0.112, 0.024], [0.084, -0.002], [0, -0.002]]} />
      {[['#f28a3c', 0.03, 0.01], ['#5fae4e', -0.035, 0.03], ['#e2533f', -0.015, -0.04], ['#f6cf52', 0.045, -0.035], ['#5fae4e', 0.01, 0.055], ['#f28a3c', -0.055, -0.012]].map(([c, x, z], i) => {const d = h * (0.75 + 0.09 * i), a = fly * Math.PI * 2 + i; return <Rb key={i} s={[0.034, 0.024, 0.02]} p={[(x as number) * (1 - 0.25 * (h / 0.15)), 0.014 + d, z as number]} rot={[a, i, a * 0.5]} c={c as string} e={0.007} />;})}</group></group>);
};
export const Scanner: React.FC<{on: boolean}> = ({on}) => ( // Held の中。+z＝読み取る向き
  <group><Rb s={[0.03, 0.1, 0.034]} c="#4a566e" e={0.01} /><Rb s={[0.05, 0.042, 0.1]} p={[0, 0.062, 0.022]} rot={[0.12, 0, 0]} c="#5b6a88" e={0.012} /><Rb s={[0.04, 0.026, 0.01]} p={[0, 0.056, 0.074]} rot={[0.12, 0, 0]} c="#e0574a" e={0.004} />{on && <mesh position={[0, 0.047, 0.14]} rotation={[Math.PI / 2 + 0.12, 0, 0]} material={glass('#ff5a4a', 0.4)}><cylinderGeometry args={[0.045, 0.012, 0.12, 4]} /></mesh>}</group>);
const ROOF = new THREE.Shape([[-0.0375, 0], [0.0375, 0], [0, 0.04]].map(([x, y]) => new THREE.Vector2(x, y)));
export const Carton: React.FC = () => ( // 牛乳パック（正面が +z）
  <group><Bx s={[0.075, 0.12, 0.075]} c="#f7f8fa" /><Bx s={[0.0765, 0.045, 0.0765]} p={[0, -0.012, 0]} c="#6fb6e0" /><mesh position={[-0.0375, 0.06, 0]} rotation={[0, Math.PI / 2, 0]} material={m('#6fb6e0')} castShadow><extrudeGeometry args={[ROOF, {depth: 0.075, bevelEnabled: false}]} /></mesh><Bx s={[0.075, 0.022, 0.008]} p={[0, 0.103, 0]} c="#f7f8fa" />{[-3, -2, -1, 0, 1, 2, 3].map((k) => <Bx key={k} s={[k % 2 ? 0.003 : 0.0045, 0.022, 0.001]} p={[k * 0.0065, -0.045, 0.0385]} c="#2e3442" sh={false} />)}</group>);
export const Hoe: React.FC = () => <group><Cy a={0.0125} h={1.08} p={[0, 0.27, 0]} c="#b98552" r={0.9} /><Rb s={[0.14, 0.13, 0.014]} p={[0, 0.785, 0.062]} rot={[Math.PI / 2 - 0.3, 0, 0]} c="#8f9bab" r={0.4} e={0.012} /><Cy a={0.021} h={0.05} p={[0, 0.8, 0]} c="#7a8698" r={0.4} /></group>; // Bar の中。+y の先に刃、刃は +z
export const Mic: React.FC<{c?: string}> = ({c = '#e0584a'}) => <group><Cy a={0.0135} b={0.0105} h={0.13} p={[0, 0, 0]} c="#3c4356" /><Rb s={[0.052, 0.036, 0.052]} p={[0, 0.078, 0]} c={c} e={0.008} /><Sp s={[0.03, 0.034, 0.03]} p={[0, 0.118, 0]} c="#5a6274" r={0.95} /></group>;
export const Cards: React.FC = () => <group>{[0, 1, 2].map((i) => <Rb key={i} s={[0.11, 0.15, 0.003]} p={[i * 0.004, i * 0.003, -i * 0.004]} c={i ? '#e9e2d0' : '#fdfbf5'} e={0.005} />)}{[0, 1, 2, 3].map((i) => <Bx key={i} s={[0.08, 0.005, 0.001]} p={[0, 0.045 - i * 0.022, 0.0022]} c="#a9b6c9" sh={false} />)}</group>;
export const Palette: React.FC = () => <group>{/* 平らな板。上が +y */}<mesh scale={[0.13, 0.008, 0.1]} material={m('#c8935c')} castShadow><cylinderGeometry args={[1, 1, 1, 40]} /></mesh>{['#e2533f', '#f2b33c', '#5fae4e', '#4a8fd0', '#9b6fc4', '#f7f4ec'].map((c, i) => <Sp key={c} s={[0.02, 0.009, 0.017]} p={[0.085 * Math.cos(i * 0.72 - 0.4), 0.006, 0.066 * Math.sin(i * 0.72 - 0.4)]} c={c} r={0.4} />)}</group>;
export const Brush: React.FC<{c?: string}> = ({c = '#4a8fd0'}) => <group><Cy a={0.007} b={0.005} h={0.2} p={[0, 0.01, 0]} c="#c98d5a" /><Cy a={0.0085} h={0.03} p={[0, 0.12, 0]} c="#b4bfcc" r={0.35} /><Lat c={c} p={[0, 0.134, 0]} pts={[[0, 0], [0.0085, 0], [0.0115, 0.014], [0.007, 0.032], [0, 0.044]]} /></group>;
export const Drawing: React.FC<{w?: number}> = ({w = 0.36}) => ( // 広げた図面。読む人が -z 側、上が +y
  <group><Bx s={[w, 0.24, 0.004]} c="#4f86c8" r={0.95} /><Bx s={[w - 0.02, 0.22, 0.001]} p={[0, 0, -0.0027]} c="#5b93d6" sh={false} />{[[-0.07, 0, 0.12, 0.1], [0.075, -0.02, 0.09, 0.06]].map(([x, y, a, b], i) => <group key={i} position={[x, y, 0]}>{[[0, b / 2, a, 0.004], [0, -b / 2, a, 0.004], [a / 2, 0, 0.004, b], [-a / 2, 0, 0.004, b], [0, 0, 0.004, b]].map(([p, q, e, f], k) => <React.Fragment key={k}><Bx s={[e, f, 0.001]} p={[p, q, 0.0026]} c="#eaf4ff" sh={false} /><Bx s={[e, f, 0.001]} p={[p, q, -0.0036]} c="#eaf4ff" sh={false} /></React.Fragment>)}</group>)}{[1, -1].map((s) => <Cy key={s} a={0.014} h={0.245} p={[s * w / 2, 0, 0]} c="#6a9ddb" r={0.95} />)}</group>);
export const DripStand: React.FC<{floor: number; t: number}> = ({floor, t}) => ( // 原点は握る所。floor＝そこから床まで（負）
  <group><Cy a={0.0105} h={0.66 - floor} p={[0, (0.66 + floor) / 2, 0]} c="#c3ccd8" r={0.35} /><Pill a={0.007} h={0.2} p={[0, 0.655, 0]} rot={[0, 0, Math.PI / 2]} c="#c3ccd8" r={0.35} />{[0, 1, 2, 3, 4].map((i) => {const a = i * Math.PI * 0.4; return <group key={i} rotation={[0, a, 0]}><Pill a={0.008} h={0.13} p={[0.07, floor + 0.034, 0]} rot={[0, 0, Math.PI / 2]} c="#aab4c2" r={0.4} /><Sp s={0.016} p={[0.14, floor + 0.017, 0]} c="#4a5262" /></group>;})}
    <group position={[-0.09, 0.545, 0]} rotation={[0, 0, 0.04 * Math.sin(t * 2.2)]}><Rb s={[0.09, 0.14, 0.034]} c={glass('#eaf6fc', 0.45)} e={0.02} sh={false} /><Rb s={[0.076, 0.085, 0.022]} p={[0, -0.02, 0]} c="#9fdcf0" r={0.3} e={0.016} /><Cy a={0.005} h={0.05} p={[0, 0.09, 0]} c="#c3ccd8" /><Cy a={0.008} h={0.035} p={[0, -0.09, 0]} c="#e6f1f6" /></group></group>);
export const LifePack: React.FC = () => <group><Rb s={[0.34, 0.36, 0.12]} c="#e9ebee" e={0.05} r={0.6} /><Rb s={[0.24, 0.09, 0.02]} p={[0, 0.06, -0.066]} c="#c9ced8" e={0.02} />{[1, -1].map((s) => <Cy key={s} a={0.036} h={0.24} p={[s * 0.09, -0.05, -0.06]} c="#e98a45" r={0.5} />)}</group>;
export const ChestPanel: React.FC<{t: number}> = ({t}) => <group><Rb s={[0.15, 0.095, 0.035]} c="#dfe3e9" e={0.014} />{['#e0574a', '#f2bf3f', '#5fae6e'].map((c, i) => <Sp key={c} s={0.0105} p={[-0.045 + i * 0.03, 0.02, 0.018]} c={(t * 1.5 + i / 3) % 1 < 0.6 ? glow(c) : tintOff(c)} />)}<Rb s={[0.1, 0.026, 0.006]} p={[0, -0.02, 0.018]} c="#2f3f6b" e={0.004} /></group>;
const tintOff = (c: string) => '#' + new THREE.Color(c).multiplyScalar(0.45).getHexString();
