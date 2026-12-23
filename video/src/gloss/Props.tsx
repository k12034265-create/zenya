// 6場面で使う部品。粘土・木・紙のつや消しが基本で、艶は gloss / glass で作った物だけ。
import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {V3, glass, gloss, matte} from './Engine';

export const rng = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
export const once = <T,>(f: () => T) => {let v: T | undefined; return () => (v ??= f());};
type M = THREE.Material;
type P = {at?: V3; rot?: V3; s?: number | V3; m: M; cast?: boolean};
const geos = new Map<string, THREE.BufferGeometry>();
const keep = (k: string, f: () => THREE.BufferGeometry) => {if (!geos.has(k)) geos.set(k, f()); return geos.get(k)!;};
const At: React.FC<P & {g: THREE.BufferGeometry}> = ({at, rot, s, m, cast = true, g}) => <mesh geometry={g} material={m} position={at} rotation={rot} scale={s} castShadow={cast} receiveShadow />;

// 角の丸い箱。at は底の中心
export const Box: React.FC<P & {size: V3; r?: number}> = ({size: [w, h, d], r = 0.015, at = [0, 0, 0], ...p}) => {
  const q = Math.min(r, w * 0.49, h * 0.49, d * 0.49);
  return <group position={at} rotation={p.rot} scale={p.s}><At m={p.m} cast={p.cast} at={[0, h / 2, 0]} g={keep(`b${w},${h},${d},${q}`, () => new RoundedBoxGeometry(w, h, d, 3, q))} /></group>;
};
export const Ball: React.FC<P & {r?: number}> = ({r = 1, ...p}) => <At {...p} g={keep(`s${r}`, () => new THREE.SphereGeometry(r, 64, 44))} />;
// 円柱。at は底の中心
export const Cyl: React.FC<P & {r: number; r2?: number; h: number; n?: number}> = ({r, r2 = r, h, n = 40, at = [0, 0, 0], ...p}) => <group position={at} rotation={p.rot} scale={p.s}><At m={p.m} cast={p.cast} at={[0, h / 2, 0]} g={keep(`c${r},${r2},${h},${n}`, () => new THREE.CylinderGeometry(r2, r, h, n))} /></group>;
// ろくろの形。pts は [半径, 高さ]
export const Turn: React.FC<P & {id: string; pts: [number, number][]; n?: number; smooth?: boolean}> = ({id, pts, n = 64, smooth = true, ...p}) => <At {...p} g={keep('l' + id, () => {
  const v = pts.map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(smooth ? new THREE.SplineCurve(v).getPoints(pts.length * 8).map((q) => new THREE.Vector2(Math.max(0, q.x), q.y)) : v, n);
})} />;
export const Ring: React.FC<P & {r: number; t: number; arc?: number}> = ({r, t, arc = Math.PI * 2, ...p}) => <At {...p} g={keep(`t${r},${t},${arc}`, () => new THREE.TorusGeometry(r, t, 16, 56, arc))} />;
// 点を通る管
export const Tube: React.FC<P & {id: string; pts: V3[]; r: number; n?: number}> = ({id, pts, r, n = 60, ...p}) => <At {...p} g={keep('p' + id, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), n, r, 16))} />;

// ---- 絵柄（紙・木・布）。毎回同じ絵になる乱数で描く ----
export const paint = (w: number, h: number, f: (c: CanvasRenderingContext2D, r: () => number) => void, seed = 11, color = true) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')!, rng(seed));
  const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
const woodTex = (base: string, dark: string, planks: number, seed: number) => paint(1024, 1024, (c, r) => {
  const H = 1024 / planks;
  for (let i = 0; i < planks; i++) {
    const col = new THREE.Color(base).offsetHSL((r() - 0.5) * 0.012, 0, (r() - 0.5) * 0.05);
    c.fillStyle = '#' + col.getHexString(); c.fillRect(0, i * H, 1024, H);
    c.strokeStyle = dark;
    for (let k = 0; k < (planks > 1 ? 9 : 34); k++) {
      const y = i * H + (k + r()) * (H / (planks > 1 ? 9 : 34)), a = 1.5 + r() * 5, ph = r() * 6; c.globalAlpha = 0.09 + r() * 0.17; c.lineWidth = 1 + r() * 2.4;
      c.beginPath(); for (let x = 0; x <= 1024; x += 32) c.lineTo(x, y + a * Math.sin((x / 1024) * Math.PI * 2 + ph)); c.stroke();
    }
    c.globalAlpha = 0.5; c.lineWidth = planks > 1 ? 4 : 0.01; c.beginPath(); c.moveTo(0, i * H); c.lineTo(1024, i * H); c.stroke();
    if (planks > 1) {const x = r() * 1024; c.beginPath(); c.moveTo(x, i * H); c.lineTo(x, (i + 1) * H); c.stroke();}
    c.globalAlpha = 1;
  }
}, seed);
// 木の床・天板。ここだけ少し艶（粗さ0.42、映り込みは弱く）
export const floorWood = once(() => {const m = woodTex('#c79a6e', '#6a4526', 9, 21); m.repeat.set(1.1, 1.1); return gloss({map: m, rough: 0.42, env: 0.5});});
export const topWood = once(() => gloss({map: woodTex('#bd9064', '#5f3a1e', 1, 5), rough: 0.4, env: 0.5}));
export const deckWood = once(() => {const m = woodTex('#86727c', '#2a1f30', 7, 31); return gloss({map: m, rough: 0.5, env: 0.45});});
// 家具・小物の木はつや消し
export const softWood = once(() => matte('#ffffff', {map: woodTex('#c29468', '#6d4020', 1, 9), key: 'soft'}));
export const darkWood = once(() => matte('#ffffff', {map: woodTex('#8f6040', '#4a2a16', 1, 13), key: 'dark'}));
export const steel = once(() => gloss({color: '#c3c8cc', rough: 0.24, metal: 1, env: 1.15}));
// 夜の望遠鏡用。暗い場所でも金色に見えるよう、映り込みを強くする
export const brassNight = once(() => gloss({color: '#ffcb7d', rough: 0.27, metal: 1, env: 2.2}));
export const brass = once(() => gloss({color: '#d9a24e', rough: 0.22, metal: 1, env: 1.3}));
export const clearGlass = once(() => glass({color: '#e4f3f3', opacity: 0.08, rim: 0.4, env: 1.5}));

// 影と光のにじみの飾り。床すれすれに置く丸いぼかし（ガラスを通った光・水面の輪・光る目のまわり）
const blob = once(() => paint(256, 256, (c) => {const g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256);}));
export const Glow: React.FC<{at: V3; w: number; h?: number; color: string; o: number; rot?: V3; add?: boolean}> = ({at, w, h = w, color, o, rot = [-Math.PI / 2, 0, 0], add = true}) => (
  <mesh position={at} rotation={rot} userData={{noAO: true}} renderOrder={3}><planeGeometry args={[w, h]} /><meshBasicMaterial map={blob()} color={color} transparent opacity={o} depthWrite={false} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} fog={false} /></mesh>
);
// 地面の形にそって貼る、ぼかした影や光。y(x,z)＝地面の高さ、a＝長い方の向き
export const GroundGlow: React.FC<{at: [number, number]; w: number; h: number; a: number; y: (x: number, z: number) => number; lift?: number; color: string; o: number; add?: boolean}> = ({at, w, h, a, y, lift = 0.006, color, o, add = false}) => {
  const g = React.useMemo(() => {const q = new THREE.PlaneGeometry(1, 1, 24, 12), p = q.attributes.position; for (let i = 0; i < p.count; i++) {const u = p.getX(i) * w, v = -p.getY(i) * h, x = at[0] + u * Math.cos(a) - v * Math.sin(a), z = at[1] + u * Math.sin(a) + v * Math.cos(a); p.setXYZ(i, x, y(x, z) + lift, z);} return q;}, []); // eslint-disable-line
  return <mesh geometry={g} userData={{noAO: true}} renderOrder={add ? 4 : 3}><meshBasicMaterial map={blob()} color={color} transparent opacity={o} depthWrite={false} blending={add ? THREE.AdditiveBlending : THREE.NormalBlending} fog={false} /></mesh>;
};
// 影だけを落とす見えない板（画面の外の壁や天井の代わり）
export const Blocker: React.FC<{at: V3; size: V3}> = ({at, size}) => <mesh position={at} castShadow userData={{noAO: true}}><boxGeometry args={size} /><meshBasicMaterial colorWrite={false} depthWrite={false} /></mesh>;
// 空。上・地平線の2色と、地平線ぎわの光
export const Sky: React.FC<{top: string; low: string; glow?: string; dir?: V3; pow?: number; h?: number; stars?: boolean}> = ({top, low, glow = low, dir = [0, 0, -1], pow = 6, h = 0.45, stars = false}) => {
  const m = React.useMemo(() => new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {a: {value: new THREE.Color(top)}, b: {value: new THREE.Color(low)}, g: {value: new THREE.Color(glow)}, d: {value: new THREE.Vector3(...dir).normalize()}, p: {value: pow}, h: {value: h}},
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 v; uniform vec3 a; uniform vec3 b; uniform vec3 g; uniform vec3 d; uniform float p; uniform float h; void main(){ vec3 n = normalize(v); float y = clamp(n.y / h, 0.0, 1.0); vec3 c = mix(b, a, pow(y, 0.7)); c = mix(c, g, pow(max(dot(normalize(vec3(n.x, n.y * 1.8, n.z)), d), 0.0), p)); gl_FragColor = vec4(c, 1.0); }'}), []); // eslint-disable-line
  const st = React.useMemo(() => {const r = rng(77); return Array.from({length: 90}, () => {const a = (r() - 0.5) * 2.4, y = 0.12 + r() * 0.6, q = Math.sqrt(1 - y * y); return {p: [Math.sin(a) * q * 70, y * 70, -Math.cos(a) * q * 70] as V3, s: 0.05 + r() * r() * 0.12};});}, []);
  return <group><mesh material={m} userData={{noAO: true}} renderOrder={-5}><sphereGeometry args={[90, 48, 32]} /></mesh>{stars && st.map((q, i) => <mesh key={i} position={q.p} scale={q.s} userData={{noAO: true}}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#dfe3ff" fog={false} /></mesh>)}</group>;
};

// ---- 小物 ----
// 陶器のマグ（つや消し）。底が原点、取っ手は +x
export const Mug: React.FC<{at?: V3; rot?: V3; color?: string; s?: number; drink?: string}> = ({at, rot, color = '#e9dcc6', s = 1, drink = '#7a4a2c'}) => (
  <group position={at} rotation={rot} scale={s}>
    <Turn id="mug" pts={[[0, 0], [0.036, 0], [0.043, 0.006], [0.045, 0.02], [0.045, 0.092], [0.043, 0.097], [0.04, 0.092], [0.039, 0.03], [0.034, 0.014], [0, 0.012]]} smooth={false} m={matte(color)} />
    <Cyl r={0.0395} h={0.002} at={[0, 0.078, 0]} m={matte(drink)} cast={false} />
    <Ring r={0.026} t={0.0072} arc={Math.PI} rot={[0, 0, -Math.PI / 2]} at={[0.043, 0.05, 0]} m={matte(color)} />
  </group>
);
// 観葉植物。鉢の底が原点。葉は細長い板を反らせた形
const leaf = (w: number, l: number, bend: number) => keep(`leaf${w},${l},${bend}`, () => {
  const g = new THREE.PlaneGeometry(1, 1, 8, 14), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {const x = p.getX(i) * 2, v = p.getY(i) + 0.5, k = Math.sin(Math.PI * Math.pow(v, 0.75)) ** 0.8; p.setXYZ(i, x * w * 0.5 * k, l * Math.sin(v * bend) / bend + Math.abs(x) * w * 0.12 * k, (l * (1 - Math.cos(v * bend))) / bend);}
  g.computeVertexNormals(); return g;
});
const leafMat = (c: string) => {const m = matte(c, {key: 'leaf'}); m.side = THREE.DoubleSide; return m;};
export const Plant: React.FC<{at?: V3; s?: number; t?: number; n?: number; pot?: string; w?: number; l?: number; seed?: number; colors?: string[]}> = ({at, s = 1, t = 0, n = 15, pot = '#d9825b', w = 0.17, l = 0.5, seed = 3, colors = ['#5f8f5a', '#7aa566', '#4d7d55']}) => {
  const L = React.useMemo(() => {const r = rng(seed * 97 + 5); return Array.from({length: n}, (_, i) => ({a: i * 2.4 + r() * 0.5, tilt: 0.12 + 0.62 * ((i + 0.5) / n), stem: 0.2 + 0.24 * (1 - i / n) + r() * 0.06, k: 0.75 + r() * 0.4, c: Math.floor(r() * colors.length), ph: r() * 6}));}, []); // eslint-disable-line
  return (
    <group position={at} scale={s}>
      <Turn id="pot" smooth={false} pts={[[0, 0], [0.11, 0], [0.125, 0.012], [0.165, 0.21], [0.178, 0.215], [0.18, 0.255], [0.165, 0.26], [0.155, 0.235], [0, 0.235]]} m={matte(pot)} />
      <Cyl r={0.155} h={0.01} at={[0, 0.228, 0]} m={matte('#5b4334')} />
      {L.map((q, i) => (
        <group key={i} position={[0, 0.23, 0]} rotation={[0, q.a, 0]}><group rotation={[q.tilt + 0.02 * Math.sin(t * 1.3 + q.ph), 0, 0.015 * Math.sin(t + q.ph)]}>
          <Cyl r={0.008} r2={0.005} h={q.stem} n={8} m={matte('#6b8f52')} />
          <mesh geometry={leaf(w, l * q.k, 1.1)} position={[0, q.stem - 0.01, 0]} material={leafMat(colors[q.c])} castShadow receiveShadow />
        </group></group>
      ))}
    </group>
  );
};
// 本の列。棚板の上、左はしが原点。背は +z
export const Books: React.FC<{at: V3; w: number; h?: number; d?: number; seed?: number}> = ({at, w, h = 0.24, d = 0.17, seed = 1}) => {
  const B = React.useMemo(() => {
    const r = rng(seed * 131 + 17), C = ['#c9705a', '#e2b562', '#7fa08a', '#6d8fae', '#efe3cc', '#a9728c', '#8a6a4f', '#d9a08a'], out: {x: number; w: number; h: number; c: string; lean: number}[] = [];
    let x = 0; while (x < w - 0.05) {const b = 0.026 + r() * 0.028; out.push({x: x + b / 2, w: b, h: h * (0.74 + r() * 0.26), c: C[Math.floor(r() * C.length)], lean: 0}); x += b + 0.003;}
    return out;
  }, []); // eslint-disable-line
  return <group position={at}>{B.map((b, i) => <group key={i}><Box size={[b.w, b.h, d]} r={0.006} at={[b.x, 0, 0]} m={matte(b.c)} /><Box size={[b.w * 0.55, 0.014, 0.002]} r={0.0008} at={[b.x, b.h * 0.72, d / 2]} m={matte('#f6ecd6')} cast={false} /></group>)}</group>;
};
// 寝かせた本
export const FlatBook: React.FC<{at: V3; rot?: V3; size?: V3; color: string}> = ({at, rot, size: [w, h, d] = [0.2, 0.03, 0.15], color}) => (
  <group position={at} rotation={rot}><Box size={[w, 0.005, d]} r={0.002} m={matte(color)} /><Box size={[w - 0.012, h - 0.01, d - 0.012]} r={0.002} at={[0.004, 0.005, 0]} m={matte('#f4ead4')} /><Box size={[w, 0.005, d]} r={0.002} at={[0, h - 0.005, 0]} m={matte(color)} /><Box size={[0.006, h, d]} r={0.0025} at={[-w / 2 + 0.003, 0, 0]} m={matte(color)} /></group>
);
