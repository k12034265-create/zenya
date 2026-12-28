// HumanA の見た目：髪型・色・表情・手・小道具
import React from 'react';
import * as THREE from 'three';

import {Face2, Face2Kind, Glasses2, Hair2, Hair2Style, Hat, Hat2} from '../Person2';
import {HAT} from './hats';
import {camoMat} from './camo';

// short bob long pony curly spiky side mush（丸いおかっぱ） crop（丸刈り）はこの人の専用の形。ほかの名前は Person2 の髪型をそのまま使う
export type HairStyle = Hair2Style | 'mush' | 'crop';
export type JobHat = 'helmet' | 'fire' | 'police' | 'toque' | 'straw' | 'beret' | 'space' | 'field' | 'station' | 'pilot' | 'guard' | 'clean'; // 仕事の帽子（gear.tsx の HAT）
export type FaceName = Face2Kind | 'worry' | 'surprise';
export type Look = {hairStyle: HairStyle; hair: string; skin: string; top: string; bottom: string; shoe: string; sleeve: 'short' | 'long'; hood: boolean; teen: boolean; wear: 'pants' | 'skirt' | 'shorts'; socks: string; // skirt・shorts はくつ下つき（色は bottom と socks）
  // ここから下は個性を出すための物。書かなければ付かない
  build?: number; // 体の幅（1＝ふつう、0.9＝細め、1.14＝がっしり）
  stripe?: string; overalls?: string; // しま模様の色、オーバーオールの色（bottom とそろえる）
  glasses?: 'round' | 'square'; hat?: Hat | JobHat; hatColor?: string; freckles?: boolean; bandaid?: boolean};
export const LOOK_A: Look = {hairStyle: 'short', hair: '#2b2320', skin: '#f2d3b8', top: '#eceae4', bottom: '#4d6f9c', shoe: '#8a5333', sleeve: 'short', hood: false, teen: false, wear: 'pants', socks: '#f4f1ea'};

// 男の子の見本6人。髪型・服・小物・体つきで見分けがつくように
export const BOYS: Partial<Look>[] = [
  {hairStyle: 'spiky', hair: '#2b2320', top: '#f1ece0', stripe: '#cf5b4a', bottom: '#4d6f9c', wear: 'shorts', bandaid: true},
  {hairStyle: 'mush', hair: '#4a3024', top: '#e2b85a', bottom: '#4a5a78', shoe: '#5a4636', sleeve: 'long', glasses: 'round', build: 0.92},
  {hairStyle: 'crop', hair: '#241d1b', top: '#7f9a6a', bottom: '#5a5048', sleeve: 'long', hood: true, build: 1.14, freckles: true},
  {hairStyle: 'side', hair: '#6d452b', top: '#8fb4d0', bottom: '#d3c19c', shoe: '#6b4a3a', sleeve: 'long', glasses: 'square', build: 0.95},
  {hairStyle: 'short', hair: '#3a2820', top: '#e08a4e', bottom: '#3f4a63', hat: 'cap', hatColor: '#3f6aa0', hood: true, sleeve: 'long'},
  {hairStyle: 'curly', hair: '#33241c', skin: '#b97f5c', top: '#f1ece0', stripe: '#5f93a8', bottom: '#4d6f9c', overalls: '#4d6f9c', sleeve: 'long'},
];
// スカートの見本4種
export const SKIRTS: Partial<Look>[] = [
  {hairStyle: 'bob', hair: '#5a3a28', top: '#7fae8e', bottom: '#d8c7a4', shoe: '#6b4a3a', sleeve: 'long', wear: 'skirt'},
  {hairStyle: 'long', hair: '#1f1a1c', top: '#eceae4', bottom: '#3f4a63', shoe: '#4a3a34', sleeve: 'long', wear: 'skirt', socks: '#3f4a63'},
  {hairStyle: 'pony', hair: '#7a4f2f', top: '#e2b85a', bottom: '#5b6f86', wear: 'skirt'},
  {hairStyle: 'curly', hair: '#33241c', skin: '#b97f5c', top: '#e9dfcd', bottom: '#c46f5a', wear: 'skirt'},
];

export const cl = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
export const sm = (n: number) => {const u = cl(n); return u * u * (3 - 2 * u);};
export const ramp = (u: number, pts: [number, number][]) => {
  for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) {const k = sm((u - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k;}
  return pts[pts.length - 1][1];
};
const mats = new Map<string, THREE.MeshStandardMaterial>();
export const matOf = (color: string, roughness = 0.85) => {
  const k = color + roughness;
  if (!mats.has(k)) mats.set(k, color === 'camo' ? camoMat(roughness) : new THREE.MeshStandardMaterial({color, roughness, side: THREE.DoubleSide}));
  return mats.get(k)!;
};
const geos = new Map<string, THREE.BufferGeometry>();
const geo = (k: string, f: () => THREE.BufferGeometry) => {if (!geos.has(k)) geos.set(k, f()); return geos.get(k)!;};
const ball = (lite: boolean) => geo('ball' + lite, () => (lite ? new THREE.SphereGeometry(1, 10, 8) : new THREE.SphereGeometry(1, 22, 16)));
const pill = (r: number, l: number, lite: boolean) => geo(`pill${r}${l}${lite}`, () => (lite ? new THREE.CapsuleGeometry(r, l, 2, 6) : new THREE.CapsuleGeometry(r, l, 6, 12)));

export const HEAD_R = 0.255; // 頭は大きな球。身長の約3分の1
const HX = HEAD_R, HY = HEAD_R, HZ = HEAD_R, HF = HEAD_R / 0.146;
// 生え際。角度0＝正面、π＝真後ろ
const LINE: [number, number][] = [[0, 0.4], [0.8, 0.46], [1.15, 0.2], [1.35, 0.08], [1.75, 0.1], [2.0, -0.38], [3.2, -0.5]];
const PONY: [number, number][] = [[0, 0.52], [0.8, 0.5], [1.2, 0.24], [1.75, 0.12], [2.1, -0.24], [3.2, -0.36]];
const SPIKY: [number, number][] = [[0, 0.5], [0.8, 0.5], [1.15, 0.24], [1.35, 0.1], [1.75, 0.1], [2.0, -0.3], [3.2, -0.42]];
const MUSH: [number, number][] = [[0, 0.3], [0.7, 0.3], [1.15, 0.12], [1.5, -0.1], [2.1, -0.3], [3.2, -0.34]];
const CROP: [number, number][] = [[0, 0.58], [0.75, 0.56], [1.05, 0.3], [1.35, 0.12], [1.75, 0.08], [2.0, -0.22], [3.2, -0.3]];
const capGeo = (style: HairStyle, lite: boolean) => geo('cap' + style + lite, () => {
  const g = lite ? new THREE.SphereGeometry(1, 26, 20) : new THREE.SphereGeometry(1, 72, 56), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), az = Math.atan2(x, z), front = sm((Math.cos(az) - 0.1) / 0.7);
    const wave = style === 'crop' ? 0 : style === 'mush' ? 0.012 * Math.sin(az * 14) : style === 'side' ? 0.24 * Math.sin(az * 1.1 + 0.25) : 0.05 * Math.sin(az * 6 + 0.8);
    const line = ramp(Math.abs(az), {pony: PONY, spiky: SPIKY, side: SPIKY, mush: MUSH, crop: CROP}[style as string] ?? LINE) + wave * front;
    const tight = style === 'pony' ? 0.55 : style === 'crop' ? 0.62 : style === 'mush' ? 1.35 : style === 'side' ? 1 + 0.5 * front * sm((x + 0.5) / 0.9) : 1;
    const k = sm((y - line) / 0.16), tuft = (style === 'crop' || style === 'mush' ? 0.004 : 0.02) * Math.sin(az * 9 + y * 5) * k, under = 1 - 0.06 * (1 - k);
    const r = (0.95 + ((0.14 + tuft) * tight) * k + 0.05 * sm((y - 0.3) / 0.7)) * under;
    p.setXYZ(i, x * HX * r, y * HY * r, z * HZ * r - 0.002);
  }
  g.computeVertexNormals(); return g;
});
// 肩へ落ちる髪。頭のてっぺんから下ろした布のような面で、前は顔の分だけ開ける
const dropGeo = (style: 'bob' | 'long', lite: boolean) => geo('drop' + style + lite, () => {
  const S = lite ? 22 : 64, N = lite ? 10 : 30, pos: number[] = [], idx: number[] = [], hem = style === 'bob' ? -0.13 : -0.225;
  for (let k = 0; k <= N; k++) for (let i = 0; i <= S; i++) {
    const az = -Math.PI + (2 * Math.PI * i) / S, a = Math.abs(az), bangs = 0.066 + 0.006 * Math.sin(az * 7);
    const h = ramp(a, [[0, bangs], [0.72, bangs - 0.012], [1.02, hem + 0.02], [1.6, hem], [3.2, hem - (style === 'long' ? 0.03 : -0.01)]]);
    const v = k / N, R = 1.13 + 0.018 * Math.sin(az * 11), top = 0.158;
    const y = top - (top - h) * v ** 1.0, q = cl(y / top, 0, 1), r = y > 0 ? Math.sqrt(1 - q ** 2.3) : 1 + 0.06 * sm(-y / 0.1) - (style === 'bob' ? 0.2 : 0.1) * sm((-y - 0.08) / 0.09);
    const back = Math.cos(az) < 0 ? 0.012 + 0.03 * sm(-y / 0.2) : 0;
    pos.push(Math.sin(az) * HX * R * r, (y + 0.004) * HF, Math.cos(az) * HZ * R * r - back * HF * r);
    if (k && i) {const c = k * (S + 1) + i; idx.push(c, c - 1, c - S - 2, c, c - S - 2, c - S - 1);}
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
});
const curls = Array.from({length: 74}, (_, i) => {
  const y = 1 - (i + 0.5) * (1.45 / 74), az = i * 2.39996, r = Math.sqrt(Math.max(0, 1 - y * y));
  return {x: r * Math.sin(az), y, z: r * Math.cos(az), az: Math.abs(Math.atan2(Math.sin(az), Math.cos(az))), s: 0.052 + 0.012 * Math.sin(i * 5.1)};
}).filter((c) => c.y > ramp(c.az, LINE) + 0.12 && (c.az < 1.2 || c.az > 2.35 || c.y > 0.3));

// つんつんの髪。先を丸めた房を頭の丸みに沿って立てる
const spikeGeo = (lite: boolean) => geo('spike' + lite, () => new THREE.LatheGeometry([[0.0001, -0.3], [0.8, -0.3], [1, 0], [0.9, 0.3], [0.62, 0.75], [0.32, 1.15], [0.12, 1.33], [0.0001, 1.36]].map(([x, y]) => new THREE.Vector2(x, y)), lite ? 8 : 18));
const spikes = [[0, 0.72, 0.2], [-0.42, 0.68, 0.15], [0.42, 0.68, 0.15], [-0.66, 0.66, -0.05], [0.66, 0.66, -0.05], [-0.3, 0.95, -0.12], [0.3, 0.95, -0.12], [0, 1, -0.45], [-0.7, 0.5, -0.5], [0.7, 0.5, -0.5], [0, 0.55, -0.85], [-0.45, 0.25, -0.88], [0.45, 0.25, -0.88]].map(([x, y, z], i) => {
  const d = new THREE.Vector3(x, y, z).normalize(), up = d.clone().add(new THREE.Vector3(0.12, 0.45, z > 0 ? 0.35 : -0.1)).normalize();
  return {p: d.multiplyScalar(HEAD_R * 1.03), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), up), s: 0.068 + 0.008 * Math.sin(i * 4)};
});
// 顔の丸みの上の点（a＝左右、b＝上下の角度）に置く
const OnFace: React.FC<{a: number; b: number; r?: number; children: React.ReactNode}> = ({a, b, r = 1, children}) => <group rotation={[0, a, 0]}><group rotation={[-b, 0, 0]}><group position={[0, 0, HEAD_R * r]}>{children}</group></group></group>;

// 野球帽。つばは前へ出し、目にかからないよう少し上向きにかぶる
const Cap: React.FC<{color: string}> = ({color}) => {
  const H = HEAD_R, m = matOf(color, 0.85), dark = matOf('#' + new THREE.Color(color).multiplyScalar(0.6).getHexString(), 0.85);
  return (
    <group rotation={[-0.2, 0, 0]}>
      <mesh material={m} castShadow><sphereGeometry args={[H * 1.13, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.43]} /></mesh>
      <mesh position={[0, H * 0.3, H * 1.02]} rotation={[0.42, 0, 0]} scale={[H * 0.72, H * 0.05, H * 0.66]} material={dark} castShadow><sphereGeometry args={[1, 32, 14]} /></mesh>
      <group rotation={[-0.66, 0, 0]}><mesh position={[0, 0, H * 1.12]} scale={[H * 0.2, H * 0.2, H * 0.035]} material={matOf('#f4f1ea', 0.9)}><sphereGeometry args={[1, 24, 14]} /></mesh></group>
      <mesh position={[0, H * 1.13, 0]} scale={[H * 0.09, H * 0.05, H * 0.09]} material={dark}><sphereGeometry args={[1, 14, 10]} /></mesh>
    </group>
  );
};

const Hair: React.FC<{look: Look; lite: boolean; sway: number}> = ({look, lite, sway}) => {
  const m = matOf(look.hair, 0.7), st = look.hairStyle, hat = !!look.hat && look.hat !== 'none' && look.hat !== 'headband';
  if (hat && !['bob', 'long', 'pony'].includes(st)) return <mesh geometry={capGeo('crop', lite)} material={m} castShadow />; // 帽子の下はぺたんこ
  return (
    <group>
      <mesh geometry={capGeo(['pony', 'spiky', 'side', 'mush', 'crop'].includes(st) ? st : 'short', lite)} material={m} castShadow />
      {st === 'short' && <mesh geometry={ball(lite)} material={m} position={[-0.03, HEAD_R * 1.16, 0.01]} rotation={[0.2, 0, 0.75]} scale={[0.016, 0.055, 0.02]} castShadow />}
      {st === 'spiky' && spikes.map((c, i) => <mesh key={i} geometry={spikeGeo(lite)} material={m} position={c.p} quaternion={c.q} scale={[c.s, c.s * 1.05, c.s]} castShadow />)}
      {(st === 'bob' || st === 'long') && <mesh geometry={dropGeo(st, lite)} material={m} castShadow />}
      {st === 'curly' && curls.map((c, i) => <mesh key={i} geometry={ball(true)} material={m} position={[c.x * HX * 1.07, c.y * HY * 1.07, c.z * HZ * 1.07]} scale={c.s} castShadow />)}
      {st === 'pony' && (
        <group position={[0, 0.065, -0.25]} rotation={[0.45 + sway * 0.4, 0, sway * 0.5]} scale={1.75}>
          <mesh geometry={ball(lite)} material={matOf('#c8714f')} scale={[0.026, 0.026, 0.02]} />
          {[0, 1, 2, 3, 4].map((k) => <mesh key={k} geometry={ball(lite)} material={m} position={[sway * 0.02 * k, -0.03 - k * 0.036, -0.018 - 0.012 * Math.sin(k * 0.8)]} scale={[0.036 - k * 0.0035, 0.04, 0.036 - k * 0.0035]} castShadow />)}
        </group>
      )}
    </group>
  );
};

// ---- 顔。目・まゆ・口は Person2 と同じ部品なので、今までの人と同じ顔になる ----
const KIND = (f: FaceName): Face2Kind => (f === 'worry' ? 'worried' : f === 'surprise' ? 'surprised' : f === 'focus' ? 'thinking' : f);
const blush = (skin: string) => '#' + new THREE.Color(skin).lerp(new THREE.Color('#e8776a'), 0.32).getHexString(); // ほお
const OWN: HairStyle[] = ['short', 'bob', 'long', 'pony', 'curly', 'spiky', 'side', 'mush', 'crop'];

export const Head: React.FC<{look: Look; face?: FaceName; faceFrom?: FaceName; faceK?: number; t: number; seed?: number; lite?: boolean; sway?: number; eyes?: [number, number]}> = ({look, face = 'smile', faceFrom, faceK = 1, t, seed = 0, lite = false, sway = 0, eyes}) => {
  const skin = matOf(look.skin, 0.7), H = HEAD_R, bt = (t + seed * 1.37) % 3.7;
  // 表情はまばたきの間に切り替える
  const kind = KIND(faceFrom && faceK < 0.5 ? faceFrom : face), blink = bt < 0.12 || (!!faceFrom && faceK > 0.3 && faceK < 0.7);
  return (
    <group>
      <mesh geometry={ball(lite)} scale={H} material={skin} castShadow receiveShadow />
      {OWN.includes(look.hairStyle) ? <Hair look={look} lite={lite} sway={sway} /> : <Hair2 style={look.hairStyle as Hair2Style} H={H} color={look.hair} />}
      {look.hat && look.hat !== 'none' && (look.hat === 'cap' ? <Cap color={look.hatColor ?? '#3f6aa0'} /> : HAT[look.hat as JobHat] ? HAT[look.hat as JobHat]({c: look.hatColor}) : <group scale={1.03}><Hat2 kind={look.hat as Hat} H={H} color={look.hatColor} /></group>)}
      {look.glasses && <group><Glasses2 H={H * 1.05} kind={look.glasses} />{[1, -1].map((s) => <group key={s} scale={[s, 1, 1]}><mesh rotation={[Math.PI / 2, 0, 0.12]} position={[0, H * 0.02, 0]} material={matOf('#3a3f48', 0.4)}><torusGeometry args={[H * 1.075, H * 0.022, 6, 24, 0.82]} /></mesh></group>)}</group>}
      {look.freckles && [1, -1].flatMap((s) => [[0.42, -0.2], [0.55, -0.15], [0.52, -0.28]].map(([a, b], i) => <OnFace key={s * (i + 1)} a={s * a} b={b} r={1.025}><mesh geometry={ball(true)} scale={[0.006, 0.006, 0.0025]} material={matOf('#c58a68', 0.95)} /></OnFace>))}
      {look.bandaid && <OnFace a={-0.62} b={-0.3} r={1.03}><group rotation={[0, 0, 0.45]}><mesh geometry={pill(0.017, 0.045, lite)} rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.35]} material={matOf('#8fc3dc', 0.95)} /><mesh position={[0, 0, 0.0035]} material={matOf('#e9f3f7', 0.95)}><boxGeometry args={[0.024, 0.026, 0.006]} /></mesh></group></OnFace>}
      <Face2 kind={kind} H={H} t={t} look={eyes} blink={blink} brow={look.hair} skin={look.skin} />
      {[1, -1].map((s) => <mesh key={s} geometry={ball(lite)} position={[s * H * 0.56, -H * 0.2, H * 0.785]} rotation={[0.2, s * 0.62, 0]} scale={[H * 0.13, H * 0.08, H * 0.03]} material={matOf(blush(look.skin), 0.95)} />)}
      <mesh geometry={ball(lite)} position={[0, -H * 0.12, H]} scale={[H * 0.075, H * 0.06, H * 0.06]} material={skin} />
      {!['bob', 'long', 'bangs', 'wavy'].includes(look.hairStyle) && [1, -1].map((s) => <mesh key={s} geometry={ball(lite)} position={[s * H, -H * 0.06, -H * 0.04]} scale={[H * 0.1, H * 0.17, H * 0.13]} material={skin} castShadow />)}
    </group>
  );
};

// ---- 手。手首が原点、指先は -y、親指は +z（side=+1 が左手） ----
export const Hand: React.FC<{s: number; skin: THREE.Material; lite?: boolean; shape?: 'loose' | 'fist' | 'point' | 'open' | 'grip'}> = ({s, skin, lite = false, shape = 'loose'}) => {
  const c = (i: number): [number, number] => (shape === 'open' ? [0.12, 0.15] : shape === 'grip' ? [1.05, 1.55] : shape === 'fist' || (shape === 'point' && i > 0) ? [1.35, 1.7] : shape === 'point' ? [0.02, 0.03] : [0.5 + i * 0.07, 1 + i * 0.08]);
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
