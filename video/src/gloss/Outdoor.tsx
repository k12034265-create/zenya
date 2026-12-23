// 場面4 ミニチュアの町／5 海辺／6 夜明け前
import React from 'react';
import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {V3, glass, gloss, matte} from './Engine';
import {Ball, Box, Cyl, Glow, GroundGlow, Ring, Sky, Tube, Turn, brass, brassNight, darkWood, deckWood, once, rng, softWood} from './Props';
import {Scene, ease} from './Indoor';

const mix = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const lump = (seed: number, k = 0.09) => {const g = mergeVertices(new THREE.IcosahedronGeometry(1, 12).deleteAttribute('uv').deleteAttribute('normal'), 1e-3), p = g.attributes.position; for (let i = 0; i < p.count; i++) {const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + k * (Math.sin(x * 4 + seed) + Math.sin(y * 5 + seed * 2) + Math.sin(z * 4.5 + seed * 3)) * 0.6; p.setXYZ(i, x * n, y * n, z * n);} g.computeVertexNormals(); return g;};
const lumps = [1, 2.3, 4.1].map((s) => once(() => lump(s)));
const Lump: React.FC<{at: V3; s: number | V3; c: string; k?: number; cast?: boolean}> = ({at, s, c, k = 0, cast = true}) => <mesh geometry={lumps[k % 3]()} material={matte(c)} position={at} scale={s} castShadow={cast} receiveShadow />;
const Tree: React.FC<{at: V3; s?: number; c?: string; k?: number; sway?: number}> = ({at, s = 1, c = '#7fa468', k = 0, sway = 0}) => (
  <group position={at} scale={s} rotation={[0, k * 1.3, sway]}><Cyl r={0.055} r2={0.035} h={0.5} n={14} m={darkWood()} /><Lump at={[0, 0.78, 0]} s={[0.36, 0.38, 0.36]} c={c} k={k} /><Lump at={[0.22, 0.6, 0.08]} s={0.2} c={c} k={k + 1} /><Lump at={[-0.2, 0.62, 0.1]} s={0.17} c={c} k={k + 2} /></group>
);
const Cone: React.FC<{at: V3; s?: number; c?: string}> = ({at, s = 1, c = '#5f8c6a'}) => <group position={at} scale={s}><Cyl r={0.045} h={0.25} n={12} m={darkWood()} />{[0, 1, 2].map((i) => <Turn key={i} id="cone" pts={[[0, 0.42], [0.05, 0.36], [0.27, 0.05], [0.26, 0.0], [0, 0.02]]} at={[0, 0.18 + i * 0.22, 0]} s={1 - i * 0.2} m={matte(c)} />)}</group>;
const pane = once(() => gloss({color: '#58788a', rough: 0.14, env: 1})), panelLit = (c: string, k: number) => matte(c, {glow: k});
// 粘土の家。正面 +z、底の中心が原点
const House: React.FC<{at: V3; rot?: number; s?: number; w?: number; h?: number; d?: number; wall: string; roof: string; door?: string; lit?: boolean; win?: number}> = ({at, rot = 0, s = 1, w = 1, h = 0.8, d = 0.85, wall, roof, door = '#8a5a3c', lit, win = 2}) => {
  const g = React.useMemo(() => {const q = new THREE.Shape(); q.moveTo(-w / 2, 0); q.lineTo(w / 2, 0); q.lineTo(0, w * 0.44); q.closePath(); return new THREE.ExtrudeGeometry(q, {depth: d - 0.03, bevelEnabled: false});}, [w, d]);
  const a = Math.atan2(0.44, 0.5), L = Math.hypot(0.5, 0.44) * w + 0.12, W = lit ? panelLit('#ffb95e', 1.1) : pane();
  return (
    <group position={at} rotation={[0, rot, 0]} scale={s}>
      <Box size={[w + 0.06, 0.05, d + 0.06]} r={0.02} m={matte('#c9b394')} /><Box size={[w, h, d]} r={0.025} m={matte(wall)} /><mesh geometry={g} material={matte(wall)} position={[0, h - 0.015, -d / 2 + 0.015]} castShadow receiveShadow />
      {[1, -1].map((q) => <group key={q} position={[0, h + w * 0.44 + 0.012, 0]} rotation={[0, 0, -q * a]}><Box size={[L, 0.055, d + 0.16]} r={0.024} at={[(q * L) / 2 - q * 0.012, -0.004, 0]} m={matte(roof)} /></group>)}
      <Box size={[0.13, 0.32, 0.13]} r={0.018} at={[w * 0.26, h + w * 0.2, -d * 0.15]} m={matte('#b9785c')} />
      <Box size={[0.2, 0.36, 0.04]} r={0.016} at={[win > 1 ? 0 : -w * 0.22, 0.04, d / 2]} m={matte(door)} /><Box size={[0.3, 0.05, 0.14]} r={0.016} at={[win > 1 ? 0 : -w * 0.22, 0, d / 2 + 0.06]} m={matte('#d9c6a6')} />
      {(win > 1 ? [-w * 0.3, w * 0.3] : [w * 0.2]).map((x) => <group key={x} position={[x, 0.3, d / 2]}><Box size={[0.23, 0.25, 0.035]} r={0.012} m={matte('#f6ecd8')} /><Box size={[0.17, 0.19, 0.012]} r={0.004} at={[0, 0.03, 0.016]} m={W} /><Box size={[0.014, 0.19, 0.014]} r={0.004} at={[0, 0.03, 0.02]} m={matte('#f6ecd8')} /><Box size={[0.27, 0.03, 0.08]} r={0.012} at={[0, -0.02, 0.03]} m={softWood()} /></group>)}
      <Cyl r={0.07} h={0.02} rot={[Math.PI / 2, 0, 0]} at={[0, h + w * 0.13, d / 2 - 0.012]} m={W} />
    </group>
  );
};
const Cloud: React.FC<{at: V3; s: number; c?: string}> = ({at, s, c = '#fff6e6'}) => <group position={at} scale={s}>{[[0, 0, 0, 0.5], [0.5, -0.06, 0.05, 0.36], [-0.5, -0.08, 0, 0.34], [0.16, 0.2, -0.05, 0.36], [0.85, -0.14, 0, 0.2]].map(([x, y, z, r], i) => <Ball key={i} m={matte(c, {glow: 0.3})} at={[x, y, z]} s={[r, r * 0.8, r * 0.7]} cast={false} />)}</group>;

// ==== 4 ミニチュアの町 ====
const roadZ = (x: number) => 0.85 + 0.35 * Math.sin(x * 0.42 + 0.4);
const strip = (half: number, y: number, x0 = -9, x1 = 9, dz = 0) => {
  const pos: number[] = [], idx: number[] = [], N = 120;
  for (let i = 0; i <= N; i++) {const x = x0 + ((x1 - x0) * i) / N, z = roadZ(x) + dz, s = 0.147 * Math.cos(x * 0.42 + 0.4), l = Math.hypot(1, s); [1, -1].forEach((q) => {pos.push(x + (q * half * s) / l * -1, y, z + (q * half) / l); pos.push(x + (q * half * s) / l * -1, y - 0.06, z + (q * (half + 0.012)) / l);}); if (i) {const b = i * 4, a = b - 4; idx.push(a, b, a + 2, a + 2, b, b + 2, a + 1, b + 1, a, a, b + 1, b, a + 2, b + 2, a + 3, a + 3, b + 2, b + 3);}}
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < n.count; i++) if (i % 2 === 0) n.setXYZ(i, 0, 1, 0); return g;
};
const walk = once(() => strip(0.62, 0.035)), road = once(() => strip(0.42, 0.045));
const hill = (seed: number, w: number, h: number, base = 0) => {const s = new THREE.Shape(); s.moveTo(-w / 2, -1); for (let i = 0; i <= 80; i++) {const u = i / 80, x = (u - 0.5) * w; s.lineTo(x, base + h * (0.5 + 0.28 * Math.sin(u * 7 + seed) + 0.16 * Math.sin(u * 15 + seed * 2.1)));} s.lineTo(w / 2, -1); s.closePath(); return new THREE.ExtrudeGeometry(s, {depth: 0.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 4});};
const Town: React.FC = () => {
  const hills = React.useMemo(() => [hill(1.2, 34, 3.0), hill(3.4, 30, 2.0)], []);
  return (
    <group>
      <Sky top="#7fb6cf" low="#ffe3b8" glow="#ffcf8a" dir={[0.8, 0.12, -0.6]} pow={5} h={0.42} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={matte('#b7c98f')} receiveShadow><planeGeometry args={[60, 30]} /></mesh>
      <mesh geometry={walk()} material={matte('#dfccab')} receiveShadow castShadow /><mesh geometry={road()} material={matte('#8f8a88')} receiveShadow />
      {Array.from({length: 22}, (_, i) => {const x = -7 + i * 0.64; return <Box key={i} size={[0.3, 0.004, 0.035]} r={0.0015} at={[x, 0.0455, roadZ(x)]} rot={[0, -Math.atan(0.147 * Math.cos(x * 0.42 + 0.4)), 0]} m={matte('#f3e6c8')} cast={false} />;})}
      {/* 中景：家なみ */}
      <House at={[-2.75, 0, -0.95]} rot={0.16} wall="#f0dcb8" roof="#c9674c" /><House at={[-1.2, 0, -1.25]} rot={-0.05} w={0.9} h={1.02} wall="#a9c6c4" roof="#5d7f92" door="#e0a050" win={1} /><House at={[0.35, 0, -1.1]} rot={0.08} w={1.15} h={0.72} wall="#eec0a0" roof="#8a6a86" /><House at={[1.95, 0, -1.35]} rot={-0.12} w={0.95} h={0.95} wall="#f3e3b4" roof="#6f9478" door="#b9604c" win={1} /><House at={[3.35, 0, -1.0]} rot={-0.2} wall="#d9e0cc" roof="#d08a4c" />
      <Tree at={[-1.95, 0, -0.75]} s={0.95} c="#86a860" /><Tree at={[-0.42, 0, -0.55]} s={0.7} c="#d99a4e" k={1} /><Tree at={[1.18, 0, -0.7]} s={0.85} c="#7a9f66" k={2} /><Cone at={[2.68, 0, -0.75]} s={1.05} /><Cone at={[-3.7, 0, -1.3]} s={1.3} /><Cone at={[4.3, 0, -1.6]} s={1.4} c="#6a9470" />
      {/* 柵・ポスト・街灯 */}
      {Array.from({length: 9}, (_, i) => <Box key={i} size={[0.035, 0.2, 0.025]} r={0.01} at={[1.35 + i * 0.13, 0, -0.42]} m={matte('#f6ecd8')} />)}{[0.07, 0.14].map((y) => <Box key={y} size={[1.12, 0.022, 0.016]} r={0.006} at={[1.87, y, -0.435]} m={matte('#f6ecd8')} />)}
      {[-1.55, 2.35].map((x) => <group key={x} position={[x, 0.03, roadZ(x) - 0.54]}><Cyl r={0.016} r2={0.012} h={0.72} n={12} m={matte('#54606a')} /><Cyl r={0.05} h={0.014} at={[0, 0, 0]} m={matte('#54606a')} /><Ball r={0.052} at={[0, 0.76, 0]} m={matte('#fff0c8')} /></group>)}
      <group position={[0.05, 0.03, roadZ(0.05) - 0.55]}><Cyl r={0.02} h={0.16} n={12} m={darkWood()} /><Box size={[0.13, 0.13, 0.1]} r={0.03} at={[0, 0.15, 0]} m={matte('#c9553f')} /></group>
      {/* 背景：簡略な建物と丘 */}
      {[[-6.2, 1.5, 0.9], [-5.1, 2.1, 0.8], [-4.0, 1.6, 1], [-2.6, 2.5, 0.9], [-1.4, 1.9, 0.8], [0.9, 2.3, 0.9], [2.1, 1.7, 1], [3.6, 2.6, 0.8], [4.8, 1.9, 1], [6.1, 2.2, 0.9]].map(([x, h, w], i) => <Box key={i} size={[w, h, 0.8]} r={0.06} at={[x, 0, -5.2 - (i % 3) * 0.5]} m={matte(['#c3cfc8', '#e2cdb4', '#b7c6cc', '#dcbfae'][i % 4])} />)}
      {hills.map((g, i) => <mesh key={i} geometry={g} material={matte(['#a3bfae', '#b4c596'][i])} position={[i * 2 - 1, 0, -12 + i * 3]} receiveShadow />)}
      <Cloud at={[-3.4, 4.2, -14]} s={1.5} /><Cloud at={[4.2, 4.9, -15]} s={1.9} />
      {/* 前景。右の木は画面の外にあり、長い影だけが芝生に落ちる */}
      <Tree at={[4.6, 0, 3.3]} s={1.5} k={2} /><Tree at={[6.0, 0, 2.2]} s={1.7} /><Cone at={[5.4, 0, 3.9]} s={1.7} />
      <Tree at={[-1.86, 0, 2.55]} s={1.25} c="#6f9a5c" k={1} /><Lump at={[-1.3, 0.05, 2.75]} s={[0.26, 0.2, 0.22]} c="#8bab64" /><Lump at={[1.85, 0.06, 2.65]} s={[0.34, 0.26, 0.28]} c="#7a9f5e" k={2} /><Lump at={[2.65, 0.04, 2.9]} s={0.2} c="#93b06a" k={1} />
      {[[1.5, 2.6, '#e8896a'], [1.62, 2.9, '#f3d27a'], [-1.1, 2.85, '#f0b0a0'], [-0.95, 2.95, '#f7ead0'], [1.9, 2.98, '#f7ead0']].map(([x, z, c], i) => <group key={i} position={[x as number, 0, z as number]}><Cyl r={0.008} h={0.13} n={8} m={matte('#6f9a5c')} /><Ball r={0.035} at={[0, 0.14, 0]} m={matte(c as string)} /></group>)}
    </group>
  );
};
// 粘土の車。正面 +x
const Car: React.FC<{at: V3; rot: number; roll: number; c: string}> = ({at, rot, roll, c}) => (
  <group position={at} rotation={[0, rot, 0]}><Box size={[0.52, 0.13, 0.25]} r={0.05} at={[0, 0.045, 0]} m={matte(c)} /><Box size={[0.3, 0.13, 0.22]} r={0.05} at={[-0.03, 0.15, 0]} m={matte('#f6ecd8')} /><Box size={[0.27, 0.075, 0.226]} r={0.012} at={[-0.03, 0.175, 0]} m={pane()} /><Box size={[0.306, 0.07, 0.17]} r={0.012} at={[-0.03, 0.175, 0]} m={pane()} />
    {[[0.16, 0.115], [0.16, -0.115], [-0.16, 0.115], [-0.16, -0.115]].map(([x, z], i) => <group key={i} position={[x, 0.055, z]} rotation={[0, 0, -roll]}><Cyl r={0.055} h={0.05} n={24} rot={[Math.PI / 2, 0, 0]} at={[0, 0, -0.025]} m={matte('#4a4644')} /><Box size={[0.05, 0.02, 0.054]} r={0.006} at={[0, -0.01, 0]} m={matte('#e6dac2')} /></group>)}
    {[0.07, -0.07].map((z) => <Ball key={z} r={0.02} at={[0.255, 0.12, z]} m={matte('#fff0c0')} />)}</group>
);
export const S4: Scene = {
  look: {sun: [0.9, 0.34, 0.28], sunColor: '#ffdcae', sunK: 5.4, soft: 0.02, box: 6.2, target: [0, 0.4, -0.6], sky: '#dfe9f2', ground: '#cbbf98', fill: 1.8, ao: 0.9, aoR: 0.3, shade: '#3f3a4c', bg: '#ffe3b8', fog: ['#f7dcb4', 8.5, 30], env: {top: '#7fb6cf', mid: '#ffe3b8', low: '#8a8a58', panels: [{dir: [0.5, 0.3, 0.8], w: 3, h: 2, color: '#fff1d8', k: 3}, {dir: [0.9, 0.34, 0.28], w: 2.4, h: 2.4, color: '#ffdca0', k: 14}]}},
  cam: (u) => ({pos: mix([-0.42, 1.75, 6.5], [0.42, 1.75, 6.5], u), at: mix([-0.22, 0.62, 0], [0.22, 0.62, 0], u), fov: 30}),
  Set: React.memo(Town),
  Move: ({t}) => {const x = -1.9 + t * 0.52; return <Car at={[x, 0.045, roadZ(x) + 0.19]} rot={-Math.atan(0.147 * Math.cos(x * 0.42 + 0.4))} roll={(t * 0.52) / 0.055} c="#d9694e" />;},
};

// ==== 5 海辺 ====
const sandY = (x: number, z: number) => 0.1 * (z - 0.42 - 0.13 * Math.sin(x * 1.1 + 0.6) - 0.05 * Math.sin(x * 2.7)) + 0.008 * Math.sin(x * 5.2 + z * 3) * Math.min(1, Math.max(0, z - 0.6)) + 0.006 * Math.sin(x * 2 - z * 7) * Math.min(1, Math.max(0, z - 0.7));
const tide = (t: number) => 0.004 + 0.009 * Math.sin(t * 1.25 - 0.9);
const sandGeo = once(() => {
  const g = new THREE.PlaneGeometry(9, 5.4, 200, 150), p = g.attributes.position, c = new Float32Array(p.count * 3), dry = new THREE.Color('#ecd2a2'), wet = new THREE.Color('#c39a6b'), q = new THREE.Color(), r = rng(5);
  for (let i = 0; i < p.count; i++) {const x = p.getX(i), z = -p.getY(i) + 0.9, y = sandY(x, z), w = 1 - ease((y - 0.008) / 0.026); p.setXYZ(i, x, y, z); q.copy(dry).lerp(wet, w * 0.85).offsetHSL(0, 0, (r() - 0.5) * 0.02); c.set([q.r, q.g, q.b], i * 3);}
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return g;
});
const sandMat = once(() => new THREE.MeshStandardMaterial({vertexColors: true, roughness: 1}));
const seaMat = once(() => glass({color: '#ffffff', opacity: 1, rim: 0.25, rough: 0.16, env: 0.7, vertexColors: true, body: 0}));
const WAVES: [number, number, number, number][] = [[0.5, 2.6, 1.3, 0.011], [-0.9, 4.3, 1.7, 0.0065], [2.3, 6.1, 2.1, 0.0038], [-3.6, 7.4, 2.6, 0.0024], [5.2, 9.6, 3.1, 0.0014]]; // kx, kz, 速さ, 高さ
const NX = 190, NZ = 190;
const Sea: React.FC<{t: number}> = ({t}) => {
  const g = React.useMemo(() => {const q = new THREE.BufferGeometry(), n = (NX + 1) * (NZ + 1), idx: number[] = []; q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); q.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 4), 4)); for (let i = 0; i < NZ; i++) for (let j = 0; j < NX; j++) {const a = i * (NX + 1) + j, b = a + NX + 1; idx.push(a, a + 1, b, a + 1, b + 1, b);} q.setIndex(idx); return q;}, []);
  const P = g.attributes.position as THREE.BufferAttribute, N = g.attributes.normal as THREE.BufferAttribute, C = g.attributes.color as THREE.BufferAttribute, L = tide(t);
  const deep = new THREE.Color('#1f6f8c'), mid = new THREE.Color('#3fa3a8'), thin = new THREE.Color('#9fd6cb'), far = new THREE.Color('#4f97b2'), c = new THREE.Color();
  for (let i = 0; i <= NZ; i++) {
    const z = 1.15 - 62 * (i / NZ) ** 3;
    for (let j = 0; j <= NX; j++) {
      const k = i * (NX + 1) + j, x = (j / NX - 0.5) * (7 + Math.max(0, -z) * 1.5), off = Math.min(1, Math.max(0, (0.55 - z) / 1.6)), amp = 0.12 + 0.88 * off, fade = 1 / (1 + Math.max(0, -z - 3) * 0.16);
      let y = L, dx = 0, dz = 0; WAVES.forEach(([a, b, w, h]) => {const s = a * x + b * z - w * t + 0.7 * Math.sin(0.5 * x), A = h * amp * fade; y += A * Math.sin(s); dx += A * Math.cos(s) * (a + 0.35 * Math.cos(0.5 * x)); dz += A * Math.cos(s) * b;});
      const D = y - sandY(x, z), l = Math.hypot(dx, 1, dz), u = ease(D / 0.09), v = ease((D - 0.05) / 0.35);
      P.setXYZ(k, x, y, z); N.setXYZ(k, -dx / l, 1 / l, -dz / l); c.copy(thin).lerp(mid, u).lerp(deep, v).lerp(far, ease((-z - 4) / 26) * 0.9); C.setXYZW(k, c.r, c.g, c.b, Math.min(0.97, 0.14 + 0.5 * u + 0.4 * v));
    }
  }
  P.needsUpdate = N.needsUpdate = C.needsUpdate = true;
  // 波打ちぎわの泡：粘土の白いひも。水面と砂が出会う線をなぞる
  const foam = (dz: number, amp: number, seed: number, from: number, to: number) => {
    const pts: THREE.Vector3[] = []; for (let i = 0; i <= 90; i++) {const x = from + ((to - from) * i) / 90; let z = 1.2; for (let q = 0; q < 30; q++) z -= (sandY(x, z) - L) / 0.1 * 0.6; z += dz; pts.push(new THREE.Vector3(x, Math.max(L, sandY(x, z)) + 0.001, z + 0.012 * Math.sin(x * 9 + seed)));}
    const curve = new THREE.CatmullRomCurve3(pts), q = new THREE.TubeGeometry(curve, 360, 1, 10), p = q.attributes.position, m = new THREE.Vector3();
    for (let i = 0; i <= 360; i++) {const u = i / 360; curve.getPointAt(u, m); const e = Math.sqrt(Math.sin(Math.PI * Math.min(1, Math.max(0, u)))), R = amp * e * (0.62 + 0.25 * Math.sin(u * 70 + seed) + 0.2 * Math.sin(u * 163 + seed * 2 + t * 0.6)); for (let j = 0; j <= 10; j++) {const k = i * 11 + j; p.setXYZ(k, m.x + (p.getX(k) - m.x) * R, m.y + (p.getY(k) - m.y) * R * 0.55, m.z + (p.getZ(k) - m.z) * R * 1.5);}}
    q.computeVertexNormals(); return q;
  };
  const F = React.useMemo(() => [foam(0, 0.034, 1, -4.2, 4.2), foam(-0.4, 0.019, 4, -2.6, -0.45), foam(-0.52, 0.02, 7, 0.2, 2.7)], [t]); // eslint-disable-line
  React.useEffect(() => () => F.forEach((q) => q.dispose()), [F]);
  return <group><mesh geometry={g} material={seaMat()} receiveShadow frustumCulled={false} renderOrder={1} />{F.map((q, i) => <mesh key={i} geometry={q} material={matte('#fffaf0', {glow: 0.12})} receiveShadow />)}</group>;
};
// 濡れたプラスチックのボトル。寝かせて置く。底が原点、口は +x
const pet = once(() => glass({color: '#66b2c6', opacity: 0.12, rim: 0.75, body: 0.5, rough: 0.07, env: 1.5})), bead = once(() => glass({color: '#b8dfe6', opacity: 0.1, rim: 0.6, env: 2.0, side: THREE.FrontSide}));
const BR = 0.085, prof: [number, number][] = [[0, 0.012], [0.05, 0.004], [0.078, 0.006], [BR, 0.03], [BR, 0.07], [0.079, 0.082], [BR, 0.094], [BR, 0.135], [0.079, 0.147], [BR, 0.159], [BR, 0.2], [0.079, 0.212], [BR, 0.224], [BR, 0.27], [0.074, 0.33], [0.045, 0.385], [0.03, 0.41], [0.03, 0.435]];
const Bottle: React.FC<{t: number}> = ({t}) => {
  const B = React.useMemo(() => {const r = rng(19); return Array.from({length: 46}, () => {const h = 0.04 + r() * 0.27, a = -1.35 + r() * 2.7; return {h, a, s: 0.004 + r() * r() * 0.0085, v: r() > 0.82 ? 1 : 0};});}, []);
  return (
    <group>
      <group rotation={[0, 0, -Math.PI / 2]}>
        <Turn id="pet" pts={prof} m={pet()} cast={false} /><Ring r={0.033} t={0.005} rot={[Math.PI / 2, 0, 0]} at={[0, 0.42, 0]} m={pet()} cast={false} />
        <Cyl r={0.036} h={0.035} at={[0, 0.432, 0]} m={gloss1()} />{Array.from({length: 20}, (_, i) => <Box key={i} size={[0.004, 0.03, 0.004]} r={0.0015} at={[0.036 * Math.cos(i * 0.314), 0.434, 0.036 * Math.sin(i * 0.314)]} m={matte('#4c93b8')} cast={false} />)}
        {/* 表面のしずく。いくつかはゆっくり流れる */}
        {B.map((q, i) => {const a = q.a + (q.v ? 0.12 * t * Math.sign(q.a || 1) : 0); return <mesh key={i} position={[-BR * Math.cos(a), q.h, BR * Math.sin(a)]} rotation={[0, a, 0]} scale={[q.s * 0.55, q.s, q.s * 1.15]} material={bead()} renderOrder={5}><sphereGeometry args={[1, 16, 12]} /></mesh>;})}
      </group>
    </group>
  );
};
const gloss1 = once(() => gloss({color: '#4c93b8', rough: 0.42, env: 0.6}));
const BOT: V3 = [-0.08, 0, 1.13], BROT = -0.38;
const Beach: React.FC = () => (
  <group>
    <Sky top="#4fa3d0" low="#eef3ea" glow="#fff3d6" dir={[-0.5, 0.35, -0.8]} pow={14} h={0.26} />
    <mesh geometry={sandGeo()} material={sandMat()} receiveShadow castShadow />
    {/* 遠くの島と灯台 */}
    <group position={[3.4, -0.1, -13]}><Lump at={[0, 0, 0]} s={[2.4, 0.75, 0.9]} c="#8fae7c" cast={false} /><Lump at={[-1.5, -0.05, 0.2]} s={[1.2, 0.4, 0.6]} c="#a3b988" k={1} cast={false} /><Cyl r={0.17} r2={0.12} h={1.05} at={[0.5, 0.6, 0]} m={matte('#fbf2e2')} /><Cyl r={0.158} r2={0.142} h={0.24} at={[0.5, 0.95, 0]} m={matte('#d9694e')} /><Cyl r={0.17} h={0.05} at={[0.5, 1.65, 0]} m={matte('#d9694e')} /><Cyl r={0.09} h={0.16} at={[0.5, 1.7, 0]} m={matte('#fff0c0')} /><Turn id="cap" pts={[[0, 0.14], [0.05, 0.11], [0.14, 0]]} at={[0.5, 1.86, 0]} m={matte('#d9694e')} /></group>
    <Cloud at={[-6, 4.4, -22]} s={2} /><Cloud at={[5.4, 5.6, -24]} s={2.4} /><Cloud at={[0.2, 3.1, -26]} s={1.4} />
    {/* 岩・貝・ヒトデ・流木 */}
    <Lump at={[-1.42, 0.04, 0.35]} s={[0.34, 0.24, 0.26]} c="#9a8f86" k={1} /><Lump at={[-1.08, 0.01, 0.55]} s={[0.15, 0.1, 0.13]} c="#aca096" k={2} /><Lump at={[-1.75, 0.02, 0.7]} s={[0.2, 0.14, 0.18]} c="#8d847e" />
    <group position={[0.78, sandY(0.78, 1.3) + 0.012, 1.3]} rotation={[0, 0.4, 0]}>{[0, 1, 2, 3, 4].map((i) => <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}><Ball at={[0.045, 0, 0]} s={[0.052, 0.014, 0.02]} m={matte('#e58a62')} /></group>)}<Ball at={[0, 0.002, 0]} s={[0.032, 0.019, 0.032]} m={matte('#e9976c')} /></group>
    {[[0.4, 1.5, 0.04, '#f7e2d0', 0.3], [-0.78, 1.36, 0.034, '#f2c4ac', 1.4], [-0.92, 1.46, 0.022, '#fbf1de', 2.2]].map(([x, z, s, c, a], i) => <group key={i} position={[x as number, sandY(x as number, z as number) + 0.002, z as number]} rotation={[0.1, a as number, 0]} scale={s as number}>{[-3, -2, -1, 0, 1, 2, 3].map((k) => <group key={k} rotation={[0, k * 0.27, 0]}><Ball at={[0, 0.12, 0.5]} s={[0.15, 0.24 - Math.abs(k) * 0.03, 0.52]} m={matte(c as string)} /></group>)}</group>)}
    <group position={[1.0, sandY(1.0, 0.86) + 0.03, 0.86]} rotation={[0, 0.3, 0]}><Tube id="drift" r={0.036} pts={[[-0.34, 0, 0], [-0.1, 0.012, 0.03], [0.14, 0.004, -0.01], [0.36, 0.02, 0.05]]} m={softWood()} /><Ball r={0.036} at={[-0.34, 0, 0]} s={[0.55, 1, 1]} m={softWood()} /><Ball r={0.036} at={[0.36, 0.02, 0.05]} m={softWood()} /><Ball r={0.017} at={[0.15, 0.14, -0.1]} m={softWood()} /><Tube id="drift2" r={0.017} pts={[[0.02, 0.01, 0], [0.1, 0.08, -0.04], [0.15, 0.14, -0.1]]} m={softWood()} /></group>
    {/* ボトルの下の影と、通りぬけた光 */}
    <GroundGlow at={[BOT[0] + 0.26, BOT[2] + 0.2]} w={0.74} h={0.31} a={-BROT} y={sandY} color="#6a4628" o={0.8} /><GroundGlow at={[BOT[0] + 0.2, BOT[2] + 0.085]} w={0.56} h={0.17} a={-BROT} y={sandY} lift={0.007} color="#4a2c18" o={0.9} />
    <GroundGlow at={[BOT[0] + 0.28, BOT[2] + 0.25]} w={0.34} h={0.07} a={-BROT} y={sandY} lift={0.009} color="#ffe2ac" o={0.3} add />
  </group>
);
export const S5: Scene = {
  look: {sun: [-0.36, 0.38, -0.85], sunColor: '#fff0d4', sunK: 4.7, soft: 0.02, box: 3.4, target: [0, 0.1, 0.2], sky: '#e4f1f6', ground: '#e6d2b0', fill: 1.9, ao: 0.85, aoR: 0.12, shade: '#6a4a3a', bg: '#fdeed2', env: {top: '#4d9cc4', mid: '#c9e0e6', low: '#c9a878', panels: [{dir: [0.1, 0.75, 0.65], w: 12, h: 1.3, color: '#ffffff', k: 7}]}},
  cam: (u) => ({pos: mix([0.16, 0.74, 2.95], [0.12, 0.62, 2.55], u), at: [0.1, 0.24, 0.45], fov: 33}),
  Set: React.memo(Beach),
  Move: ({t}) => <group><Sea t={t} /><group position={[BOT[0], sandY(BOT[0], BOT[2]) + BR - 0.02, BOT[2]]} rotation={[0, BROT, -0.06]}><Bottle t={t} /></group></group>,
};

// ==== 6 夜明け前 ====
const visor = once(() => gloss({color: '#231c48', rough: 0.09, env: 1.2})), eye = once(() => gloss({color: '#2a1606', rough: 0.2, env: 0.6, emissive: '#ffb14e', ei: 2.1})), lampM = matte('#ffc86e', {glow: 0.95});
// 小さなロボット（よあけ）。足の裏が原点、正面 +z。体はつや消しの粘土、顔のガラスと目だけ艶
const Robot: React.FC<{at: V3; rot: number; s: number; yaw: number; tilt: number; blink: number; t: number}> = ({at, rot, s, yaw, tilt, blink, t}) => (
  <group position={at} rotation={[0, rot, 0]} scale={s}><group position={[0, 1.22, 0]}>
    {[-1, 1].map((q) => <Ball key={q} at={[q * 0.42, -1.08, 0.2]} s={[0.21, 0.143, 0.273]} m={matte('#5a4384')} />)}
    <group position={[0, -1, 0]} rotation={[0, yaw, tilt]}><group position={[0, 1 + 0.012 * Math.sin(t * 1.8), 0]}>
      <Ball s={[1, 1.14, 0.98]} m={matte('#efe2ee')} /><Ball at={[0, -0.02, 0.52]} s={[0.74, 0.6, 0.57]} m={visor()} />
      <Ring r={0.15} t={0.026} arc={Math.PI} rot={[0.3, 0, Math.PI]} at={[0, -0.13, 1.075]} m={eye()} cast={false} />
      {[-1, 1].map((q) => <Ball key={q} at={[q * 0.27, 0.13, 1.035]} rot={[0, q * 0.3, 0]} s={[0.095, 0.135 * blink + 0.008, 0.04]} m={eye()} cast={false} />)}
      <Glow at={[0, 0.06, 1.1]} rot={[0, 0, 0]} w={1.3} h={0.9} color="#ff9d3c" o={0.13 * (0.35 + 0.65 * blink)} />
      <Cyl r={0.035} h={0.36} at={[0.02, 1.1, 0]} rot={[0, 0, -0.14]} m={matte('#8a6a48')} /><Ball r={0.17} at={[0.08, 1.56, 0]} m={lampM} />
      {[-1, 1].map((q) => <group key={q} position={[q * 0.96, -0.2, 0.12]} rotation={[-0.25, 0, q * 0.42]}><mesh position={[0, -0.28, 0]} material={matte('#a878c0')} castShadow receiveShadow><capsuleGeometry args={[0.14, 0.46, 8, 18]} /></mesh><Ball r={0.165} at={[0, -0.64, 0]} m={matte('#9468ae')} /></group>)}
    </group></group>
  </group></group>
);
// 真鍮の望遠鏡。三脚の足もとが原点
const Scope: React.FC<{at: V3; rot: number; s: number; up: number}> = ({at, rot, s, up}) => (
  <group position={at} rotation={[0, rot, 0]} scale={s}>
    {[0, 1, 2].map((i) => {const a = i * 2.094 + 0.5; return <Tube key={i} id={'leg' + i} r={0.022} n={8} pts={[[0.05 * Math.cos(a), 0.86, 0.05 * Math.sin(a)], [0.2 * Math.cos(a), 0.43, 0.2 * Math.sin(a)], [0.35 * Math.cos(a), 0.01, 0.35 * Math.sin(a)]]} m={darkWood()} />;})}
    <Cyl r={0.075} h={0.05} at={[0, 0.84, 0]} m={brassNight()} /><Cyl r={0.028} h={0.12} at={[0, 0.88, 0]} m={brassNight()} /><Ball r={0.055} at={[0, 1.02, 0]} m={brassNight()} />
    <group position={[0, 1.08, 0]} rotation={[0, 0, up]}><group rotation={[0, 0, -Math.PI / 2]}>
      <Cyl r={0.088} h={0.72} at={[0, -0.2, 0]} m={brassNight()} /><Cyl r={0.108} r2={0.112} h={0.14} at={[0, 0.5, 0]} m={brassNight()} />{[-0.18, 0.12, 0.46].map((y) => <Ring key={y} r={0.092} t={0.011} rot={[Math.PI / 2, 0, 0]} at={[0, y, 0]} m={brassNight()} />)}<Cyl r={0.062} h={0.18} at={[0, -0.37, 0]} m={brassNight()} /><Cyl r={0.04} h={0.12} at={[0, -0.48, 0]} m={matte('#3a3050')} />
      <Cyl r={0.098} h={0.004} at={[0, 0.638, 0]} m={visor()} /><Cyl r={0.024} h={0.3} at={[0.125, -0.12, 0]} m={brassNight()} />{[-0.08, 0.12].map((y) => <Cyl key={y} r={0.008} h={0.05} rot={[0, 0, -Math.PI / 2]} at={[0.08, y, 0]} m={brassNight()} />)}
    </group></group>
  </group>
);
const DOME: V3 = [0.68, 0, 0.12], domeGlass = once(() => glass({color: '#cfe0ff', opacity: 0.05, rim: 0.42, body: 0.75, rough: 0.04, env: 1.25}));
const Dawn: React.FC = () => {
  const H = React.useMemo(() => [hill(0.6, 40, 3.6, 0.3), hill(2.6, 34, 2.4), hill(5.1, 30, 1.2, -0.2)], []), dots = React.useMemo(() => {const r = rng(61); return Array.from({length: 26}, () => [(r() - 0.5) * 13, -0.55 + r() * 0.75, -6.8 + r() * 0.2, 0.018 + r() * 0.018]);}, []);
  return (
    <group>
      <Sky top="#141a45" low="#4b4482" glow="#ffa04e" dir={[0.62, 0.02, -0.78]} pow={16} h={0.42} stars />
      {H.map((g, i) => <mesh key={i} geometry={g} material={matte(['#6a63a6', '#4d4a8c', '#3a3974'][i])} position={[i - 1, -0.9, -15 + i * 3.8]} />)}
      {dots.map(([x, y, z, s], i) => <mesh key={i} position={[x, y, z]} scale={s} userData={{noAO: true}}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#ffbf6e" fog={false} /></mesh>)}
      {/* 木の見晴らし台 */}
      <Box size={[5.2, 0.12, 2.7]} r={0.03} at={[0, -0.12, 0.35]} m={deckWood()} />
      {Array.from({length: 11}, (_, i) => <Cyl key={i} r={0.026} h={0.46} n={14} at={[-2.4 + i * 0.48, 0, -0.88]} m={softWoodNight()} />)}<Box size={[5.1, 0.05, 0.09]} r={0.02} at={[0, 0.46, -0.88]} m={softWoodNight()} />
      {/* ガラスのドーム。中に小さな町 */}
      <group position={DOME}>
        <Cyl r={0.47} h={0.07} n={72} m={darkWood()} /><Cyl r={0.44} h={0.022} n={72} at={[0, 0.07, 0]} m={brass()} />
        <group position={[0, 0.09, 0]}><Ball s={[0.36, 0.09, 0.36]} m={matte('#4f7d72')} /><House at={[-0.1, 0.07, 0.06]} s={0.17} rot={0.35} wall="#f0dcb8" roof="#c9674c" lit /><House at={[0.1, 0.075, 0.0]} s={0.19} rot={-0.2} h={1.1} wall="#c4b4dc" roof="#5d5a92" lit /><House at={[0.0, 0.055, 0.2]} s={0.14} rot={0.05} wall="#eec0a0" roof="#7a5a86" lit /><Cone at={[-0.2, 0.06, -0.06]} s={0.24} c="#5f9484" /><Cone at={[0.22, 0.045, 0.13]} s={0.18} c="#6fa38c" /><Cone at={[0.02, 0.075, -0.14]} s={0.28} c="#548a7c" /><Glow at={[0, 0.17, 0.27]} rot={[-0.3, 0, 0]} w={0.5} h={0.26} color="#ff9d4a" o={0.16} /></group>
        <Turn id="dome" n={96} cast={false} pts={[[0.41, 0.092], [0.412, 0.2], [0.405, 0.36], [0.36, 0.52], [0.25, 0.64], [0.12, 0.69], [0, 0.7]]} m={domeGlass()} /><Ball r={0.034} at={[0, 0.735, 0]} m={brass()} /><Cyl r={0.024} h={0.02} at={[0, 0.695, 0]} m={brass()} />
      </group>
      {/* 手前の小物 */}
      <group position={[-0.42, 0, 0.98]} rotation={[0, 0.3, 0]}><Box size={[0.3, 0.03, 0.22]} r={0.006} m={matte('#6a5a9a')} /><Box size={[0.28, 0.02, 0.2]} r={0.004} at={[0.004, 0.024, 0]} m={matte('#efe2cc')} /><Box size={[0.3, 0.008, 0.22]} r={0.003} at={[0, 0.043, 0]} m={matte('#6a5a9a')} /></group>
    </group>
  );
};
const softWoodNight = once(() => matte('#7a5f78', {key: 'n'}));
export const S6: Scene = {
  look: {sun: [0.9, 0.36, -0.08], sunColor: '#ffa552', sunK: 4.4, soft: 0.022, box: 2.9, target: [0, 0.4, 0.2], sky: '#8791de', ground: '#5d4a80', fill: 1.6, ao: 0.95, aoR: 0.22, shade: '#15123a', bg: '#141a45', fog: ['#5a5090', 5.5, 26], env: {top: '#1a2258', mid: '#5a4a86', low: '#1c1636', panels: [{dir: [0.95, 0.25, 0.1], w: 7, h: 2.4, color: '#ffa858', k: 5}, {dir: [0.2, 0.75, 0.65], w: 7, h: 1.6, color: '#ffc58a', k: 1.6}, {dir: [0.2, 0.3, 1], w: 16, h: 9, color: '#f0b078', k: 1.1}, {dir: [-0.8, 0.35, 0.5], w: 4, h: 4, color: '#7f94ff', k: 1.5}]}},
  cam: (u) => ({pos: mix([0.02, 0.86, 3.5], [0.02, 0.95, 3.95], u), at: [0.0, 0.52, 0], fov: 32}),
  Set: React.memo(Dawn),
  Move: ({t}) => {
    const b = Math.min(1, Math.abs(((t + 0.2) % 2.6) - 1.5) / 0.09), look = ease((t - 1.9) / 1.1);
    return <group><Robot at={[-0.28, 0, 0.42]} rot={0.12} s={0.33} yaw={0.62 - 0.72 * look} tilt={-0.05 + 0.09 * look} blink={b} t={t} /><Scope at={[-1.15, 0, -0.05]} rot={-0.45} s={0.98} up={0.52} /></group>;
  },
};
