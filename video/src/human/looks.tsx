// HumanA の見た目：髪型・色・表情・手・小道具
import React from 'react';
import * as THREE from 'three';

export type HairStyle = 'short' | 'bob' | 'long' | 'pony' | 'curly';
export type FaceName = 'smile' | 'focus' | 'worry' | 'surprise' | 'happy';
export type Look = {hairStyle: HairStyle; hair: string; skin: string; top: string; bottom: string; shoe: string; sleeve: 'short' | 'long'; hood: boolean; teen: boolean};
export const LOOK_A: Look = {hairStyle: 'short', hair: '#2b2320', skin: '#e9b594', top: '#eceae4', bottom: '#4d6f9c', shoe: '#8a5333', sleeve: 'short', hood: false, teen: false};

export const cl = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const sm = (n: number) => {const u = cl(n); return u * u * (3 - 2 * u);};
export const ramp = (u: number, pts: [number, number][]) => {
  for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) {const k = sm((u - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k;}
  return pts[pts.length - 1][1];
};
const mats = new Map<string, THREE.MeshStandardMaterial>();
export const matOf = (color: string, roughness = 0.85) => {
  const k = color + roughness;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({color, roughness, side: THREE.DoubleSide}));
  return mats.get(k)!;
};
const geos = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {if (!geos.has(k)) geos.set(k, f()); return geos.get(k)!;};
const ball = (lite: boolean) => geo('ball' + lite, () => (lite ? new THREE.SphereGeometry(1, 10, 8) : new THREE.SphereGeometry(1, 22, 16)));
const pill = (r: number, l: number, lite: boolean) => geo(`pill${r}${l}${lite}`, () => (lite ? new THREE.CapsuleGeometry(r, l, 2, 6) : new THREE.CapsuleGeometry(r, l, 6, 12)));

const HX = 0.118, HY = 0.146, HZ = 0.13;
const jaw = (y: number) => sm((-y - 0.05) / 0.95);
const headGeo = (lite: boolean) => geo('head' + lite, () => {
  const g = lite ? new THREE.SphereGeometry(1, 20, 16) : new THREE.SphereGeometry(1, 48, 40), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), j = jaw(y);
    p.setXYZ(i, x * (1 - 0.3 * j) * HX, y * HY, (z * (1 - 0.16 * j) + 0.1 * j) * HZ);
  }
  g.computeVertexNormals(); return g;
});
// 生え際。角度0＝正面、π＝真後ろ
const LINE: [number, number][] = [[0, 0.4], [0.8, 0.46], [1.15, 0.2], [1.35, 0.08], [1.75, 0.1], [2.0, -0.38], [3.2, -0.5]];
const PONY: [number, number][] = [[0, 0.52], [0.8, 0.5], [1.2, 0.24], [1.75, 0.12], [2.1, -0.24], [3.2, -0.36]];
const capGeo = (style: HairStyle, lite: boolean) => geo('cap' + style + lite, () => {
  const g = lite ? new THREE.SphereGeometry(1, 26, 20) : new THREE.SphereGeometry(1, 72, 56), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), az = Math.atan2(x, z), front = sm((Math.cos(az) - 0.1) / 0.7);
    const line = ramp(Math.abs(az), style === 'pony' ? PONY : LINE) + 0.05 * Math.sin(az * 6 + 0.8) * front, tight = style === 'pony' ? 0.55 : 1;
    const k = sm((y - line) / 0.16), tuft = 0.02 * Math.sin(az * 9 + y * 5) * k, j = jaw(y), under = 1 - 0.06 * (1 - k);
    const r = (0.95 + ((0.14 + tuft) * tight) * k + 0.05 * sm((y - 0.3) / 0.7)) * under;
    p.setXYZ(i, x * (1 - 0.3 * j) * HX * r, y * HY * r, (z * (1 - 0.16 * j) + 0.1 * j * (1 - k)) * HZ * r - 0.002);
  }
  g.computeVertexNormals(); return g;
});
// 肩へ落ちる髪。頭のてっぺんから下ろした布のような面で、前は顔の分だけ開ける
const dropGeo = (style: 'bob' | 'long', lite: boolean) => geo('drop' + style + lite, () => {
  const S = lite ? 22 : 64, N = lite ? 10 : 30, pos: number[] = [], idx: number[] = [], hem = style === 'bob' ? -0.135 : -0.27;
  for (let k = 0; k <= N; k++) for (let i = 0; i <= S; i++) {
    const az = -Math.PI + (2 * Math.PI * i) / S, a = Math.abs(az), bangs = 0.062 + 0.008 * Math.sin(az * 7);
    const h = ramp(a, [[0, bangs], [0.72, bangs - 0.012], [1.02, hem + 0.02], [1.6, hem], [3.2, hem - (style === 'long' ? 0.03 : -0.01)]]);
    const v = k / N, R = 1.13 + 0.018 * Math.sin(az * 11), top = 0.158;
    const y = top - (top - h) * v ** 1.0, q = cl(y / top, 0, 1), r = y > 0 ? Math.sqrt(1 - q ** 2.3) : 1 + 0.06 * sm(-y / 0.1) - (style === 'bob' ? 0.2 : 0.1) * sm((-y - 0.08) / 0.09);
    const back = Math.cos(az) < 0 ? 0.012 + 0.03 * sm(-y / 0.2) : 0;
    pos.push(Math.sin(az) * HX * R * r, y + 0.004, Math.cos(az) * HZ * R * r - back * r);
    if (k && i) {const c = k * (S + 1) + i; idx.push(c, c - 1, c - S - 2, c, c - S - 2, c - S - 1);}
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const curls = Array.from({length: 74}, (_, i) => {
  const y = 1 - (i + 0.5) * (1.45 / 74), az = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y));
  return {x: r * Math.sin(az), y, z: r * Math.cos(az), az: Math.abs(Math.atan2(Math.sin(az), Math.cos(az))), s: 0.03 + 0.007 * Math.sin(i * 5.1)};
}).filter((c) => c.y > ramp(c.az, LINE) + 0.12 && (c.az < 1.2 || c.az > 2.35 || c.y > 0.3));

const Hair: React.FC<{look: Look; lite: boolean; sway: number}> = ({look, lite, sway}) => {
  const m = matOf(look.hair, 0.7), st = look.hairStyle;
  return (
    <group>
      <mesh geometry={capGeo(st === 'pony' ? 'pony' : 'short', lite)} material={m} castShadow />
      {(st === 'bob' || st === 'long') && <mesh geometry={dropGeo(st, lite)} material={m} castShadow />}
      {st === 'curly' && curls.map((c, i) => <mesh key={i} geometry={ball(true)} material={m} position={[c.x * HX * 1.07, c.y * HY * 1.07, c.z * HZ * 1.07]} scale={c.s} castShadow />)}
      {st === 'pony' && (
        <group position={[0, 0.045, -0.135]} rotation={[0.55 + sway * 0.4, 0, sway * 0.5]}>
          <mesh geometry={ball(lite)} material={matOf('#c8714f')} scale={[0.026, 0.026, 0.02]} />
          {[0, 1, 2, 3, 4].map((k) => <mesh key={k} geometry={ball(lite)} material={m} position={[sway * 0.02 * k, -0.03 - k * 0.036, -0.018 - 0.012 * Math.sin(k * 0.8)]} scale={[0.036 - k * 0.0035, 0.04, 0.036 - k * 0.0035]} castShadow />)}
        </group>
      )}
    </group>
  );
};

// ---- 顔 ----
type F = {eye: number; wide: number; browY: number; browIn: number; curve: number; mouth: number; open: number};
const FACES: Record<FaceName, F> = {
  smile: {eye: 1, wide: 1, browY: 0, browIn: 0, curve: 0.75, mouth: 0.019, open: 0},
  happy: {eye: 0.28, wide: 1.25, browY: 0.006, browIn: 0.05, curve: 1, mouth: 0.022, open: 0.8},
  focus: {eye: 0.8, wide: 1, browY: -0.005, browIn: -0.15, curve: -0.12, mouth: 0.013, open: 0},
  worry: {eye: 0.95, wide: 1, browY: 0.003, browIn: 0.38, curve: -0.7, mouth: 0.015, open: 0},
  surprise: {eye: 1.28, wide: 1.2, browY: 0.014, browIn: 0.1, curve: 0, mouth: 0.01, open: 1},
};
const mix = (a: F, b: F, k: number) => Object.fromEntries(Object.keys(a).map((q) => [q, (a as any)[q] + ((b as any)[q] - (a as any)[q]) * k])) as F;
const lipGeo = (curve: number, w: number) => geo(`lip${curve.toFixed(2)}${w.toFixed(3)}`, () => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(-w, curve * w * 0.42, -0.0035), new THREE.Vector3(0, -curve * w * 0.62, 0.0045), new THREE.Vector3(w, curve * w * 0.42, -0.0035)), 14, 0.0027, 8));

export const Head: React.FC<{look: Look; face?: FaceName; faceFrom?: FaceName; faceK?: number; t: number; seed?: number; lite?: boolean; sway?: number}> = ({look, face = 'smile', faceFrom, faceK = 1, t, seed = 0, lite = false, sway = 0}) => {
  const f = mix(FACES[faceFrom ?? face], FACES[face], sm(faceK)), skin = matOf(look.skin, 0.7), hair = matOf(look.hair, 0.7), dark = matOf('#2a1d1a', 0.4), lip = matOf('#a5564a', 0.8);
  const bt = (t + seed * 1.37) % 3.7, blink = bt < 0.16 ? Math.abs(bt / 0.08 - 1) : 1;
  return (
    <group>
      <mesh geometry={headGeo(lite)} material={skin} castShadow receiveShadow />
      <Hair look={look} lite={lite} sway={sway} />
      {[1, -1].map((s) => (
        <group key={s}>
          {f.eye < 0.45 ? <mesh geometry={lipGeo(-1, 0.015)} position={[s * 0.043, -0.004, 0.1195]} rotation={[0, s * 0.33, 0]} material={dark} />
          : <mesh geometry={ball(lite)} position={[s * 0.043, -0.002, 0.117]} rotation={[0, s * 0.33, 0]} scale={[0.0115 * f.wide, Math.max(0.0022, 0.0165 * f.eye * blink), 0.006]} material={dark} />}
          {!lite && f.eye * blink > 0.6 && <mesh geometry={ball(true)} position={[s * 0.043 + 0.004, 0.005, 0.1225]} scale={0.0032} material={matOf('#ffffff', 0.3)} />}
          <mesh geometry={pill(0.0036, 0.024, lite)} position={[s * 0.045, 0.031 + f.browY, 0.1145 - f.browY * 0.25]} rotation={[0, s * 0.36, Math.PI / 2 - s * (0.1 + f.browIn)]} material={hair} />
          {!['bob', 'long'].includes(look.hairStyle) && <mesh geometry={ball(lite)} position={[s * 0.117, -0.012, -0.004]} rotation={[0, s * 0.25, 0]} scale={[0.014, 0.03, 0.02]} material={skin} castShadow />}
        </group>
      ))}
      <mesh geometry={ball(lite)} position={[0, -0.03, 0.128]} scale={[0.0125, 0.013, 0.014]} material={skin} />
      {f.open < 0.3 && <mesh geometry={lipGeo(Math.round(f.curve * 10) / 10, Math.round(f.mouth * 500) / 500)} position={[0, -0.066, 0.1175]} rotation={[0.2, 0, 0]} material={lip} />}
      {f.open >= 0.3 && <mesh geometry={ball(lite)} position={[0, -0.069, 0.113]} rotation={[0.2, 0, 0]} scale={[f.mouth, 0.0165 * f.open, 0.007]} material={matOf('#7c2f2b', 0.8)} />}
    </group>
  );
};

// ---- 手。手首が原点、指先は -y、親指は +z（side=+1 が左手） ----
export const Hand: React.FC<{s: number; skin: THREE.Material; lite?: boolean; shape?: 'loose' | 'fist' | 'point' | 'open'}> = ({s, skin, lite = false, shape = 'loose'}) => {
  const c = (i: number): [number, number] => (shape === 'open' ? [0.12, 0.15] : shape === 'fist' || (shape === 'point' && i > 0) ? [1.35, 1.7] : shape === 'point' ? [0.02, 0.03] : [0.5 + i * 0.07, 1 + i * 0.08]);
  return (
    <group>
      <mesh geometry={ball(lite)} position={[0, -0.03, 0]} scale={[0.02, 0.047, 0.031]} material={skin} castShadow />
      {lite ? <mesh geometry={ball(true)} position={[-s * (shape === 'open' ? 0.002 : 0.012), -0.074, 0]} rotation={[0, 0, -s * c(1)[0]]} scale={[0.013, 0.028, 0.028]} material={skin} castShadow /> : [0, 1, 2, 3].map((i) => (
        <group key={i} position={[0, -0.062 + Math.abs(i - 1.3) * 0.003, 0.0215 - i * 0.0145]} rotation={[0, 0, -s * c(i)[0]]}>
          <mesh geometry={pill(0.0082, 0.022, false)} position={[0, -0.014, 0]} material={skin} castShadow />
          <group position={[0, -0.029, 0]} rotation={[0, 0, -s * c(i)[1]]}><mesh geometry={pill(0.0076, 0.018, false)} position={[0, -0.01, 0]} material={skin} castShadow /></group>
        </group>
      ))}
      <mesh geometry={pill(0.0088, 0.03, lite)} position={[-s * 0.008, -0.034, 0.031]} rotation={[-0.5, 0, -s * 0.25]} material={skin} castShadow />
    </group>
  );
};

// ---- 小道具（手首の座標に付ける） ----
export const Phone = () => (
  <group position={[0.026, -0.075, 0.006]}>
    <mesh material={matOf('#30343c', 0.4)} castShadow><boxGeometry args={[0.009, 0.15, 0.074]} /></mesh>
    <mesh position={[0.0052, 0, 0]} material={matOf('#a9d3e8', 0.3)}><boxGeometry args={[0.001, 0.136, 0.064]} /></mesh>
  </group>
);
export const Book: React.FC<{color?: string}> = ({color = '#c8714f'}) => (
  <group>
    {[1, -1].map((s) => (
      <group key={s} rotation={[0, 0, s * 0.2]}>
        <mesh position={[s * 0.082, 0, 0]} material={matOf(color)} castShadow><boxGeometry args={[0.164, 0.008, 0.225]} /></mesh>
        <mesh position={[s * 0.077, 0.01, 0]} material={matOf('#f7f1e3', 0.95)}><boxGeometry args={[0.15, 0.013, 0.208]} /></mesh>
        {[-3, -2, -1, 0, 1, 2, 3].map((k) => <mesh key={k} position={[s * 0.078, 0.0172, k * 0.025]} material={matOf('#b9b2a4', 1)}><boxGeometry args={[0.112, 0.0008, 0.004]} /></mesh>)}
      </group>
    ))}
  </group>
);
