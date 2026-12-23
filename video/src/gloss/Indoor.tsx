// 場面1 部屋（朝）／2 キッチン／3 机まわり
import React from 'react';
import * as THREE from 'three';
import {BODY_A, HumanA} from '../human/HumanA';
import type {Act} from '../human/acts';
import {sitAt} from '../human/footplan';
import {Look, V3, glass, gloss, matte} from './Engine';
import {Ball, Blocker, Books, Box, Cyl, FlatBook, Glow, Mug, Plant, Ring, Sky, Tube, Turn, clearGlass, darkWood, floorWood, once, paint, rng, softWood, steel, topWood} from './Props';

export const ease = (v: number) => {const u = Math.min(1, Math.max(0, v)); return u * u * (3 - 2 * u);};
export type Scene = {look: Look; cam: (u: number) => {pos: V3; at: V3; fov: number}; Set: React.FC; Move: React.FC<{t: number}>};
const mix = (a: V3, b: V3, u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

// 窓の穴があいた壁。横 w・高さ h の壁の、下から y0〜y1、左から x0〜x1 が穴。壁の左下が原点、厚みは z
const HoleWall: React.FC<{w: number; h: number; x0: number; x1: number; y0: number; y1: number; d?: number; m: THREE.Material; frame: THREE.Material}> = ({w, h, x0, x1, y0, y1, d = 0.12, m, frame}) => {
  // 継ぎ目に光の筋が出ないよう、穴のあいた1枚の板として作る。絵柄は横1m・縦0.5mで1回り
  const g = React.useMemo(() => {
    const q = new THREE.Shape([[0, 0], [w, 0], [w, h], [0, h]].map(([x, y]) => new THREE.Vector2(x, y)));
    q.holes.push(new THREE.Path([[x0, y0], [x0, y1], [x1, y1], [x1, y0]].map(([x, y]) => new THREE.Vector2(x, y))));
    const e = new THREE.ExtrudeGeometry(q, {depth: d, bevelEnabled: false}).translate(0, 0, -d / 2), v = e.attributes.uv; for (let i = 0; i < v.count; i++) v.setY(i, v.getY(i) * 2);
    return e;
  }, []); // eslint-disable-line
  const W = x1 - x0, H = y1 - y0, cx = (x0 + x1) / 2, F = (x: number, y: number, a: number, b: number, z = 0.02) => <Box size={[a, b, d + z]} r={0.012} at={[x, y, 0]} m={frame} />;
  return <group><mesh geometry={g} material={m} castShadow receiveShadow />
    {F(x0 - 0.01, y0 - 0.03, 0.06, H + 0.06)}{F(x1 + 0.01, y0 - 0.03, 0.06, H + 0.06)}{F(cx, y1 - 0.03, W + 0.08, 0.06)}{F(cx, y0 - 0.04, W + 0.16, 0.05, 0.12)}{F(cx, y0, 0.035, H, -0.05)}{F(cx, y0 + H * 0.52, W, 0.035, -0.05)}</group>;
};
// ひだのあるカーテン。上のはしが原点、下へ h
const Curtain: React.FC<{at: V3; rot?: V3; w: number; h: number; color: string; t?: number}> = ({at, rot, w, h, color, t = 0}) => {
  // 後ろから日が当たる布。光がかすめる向きで計算の影だとムラが出るので、ひだの明暗は形から直接決める
  const g = React.useMemo(() => {const q = new THREE.PlaneGeometry(w, h, 80, 20); q.setAttribute('color', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count * 3), 3)); return q;}, [w, h]);
  const m = React.useMemo(() => new THREE.MeshBasicMaterial({vertexColors: true, side: THREE.DoubleSide}), []);
  const p = g.attributes.position, k0 = new THREE.Color(color).multiply(new THREE.Color('#b9987c')), k1 = new THREE.Color(color).multiply(new THREE.Color('#f0d4b2')), c = new THREE.Color();
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 80; j++) {
    const k = i * 81 + j, u = j / 80, v = i / 20, ph = u * Math.PI * 14 + 0.6 * Math.sin(v * 2.2);
    p.setXYZ(k, (u - 0.5) * w * (1 - 0.1 * Math.sin(v * 3)) + 0.03 * v * Math.sin(t * 1.1), -v * h, (0.032 + 0.018 * v) * Math.sin(ph) + 0.05 * v * v * Math.sin(t * 1.1 + u * 2));
    c.copy(k0).lerp(k1, 0.5 + 0.5 * Math.sin(ph + 0.5)); g.attributes.color.setXYZ(k, c.r, c.g, c.b);
  }
  p.needsUpdate = true; g.attributes.color.needsUpdate = true; g.computeVertexNormals();
  return <group position={at} rotation={rot}><mesh geometry={g} material={m} castShadow userData={{noAO: true}} /></group>;
};
// 額に入った家族の絵（粘土の丸い人のかたち）
const Family: React.FC<{at: V3; w: number; h: number; bg: string; people: [number, number, string, string][]}> = ({at, w, h, bg, people}) => (
  <group position={at}><Box size={[w + 0.07, h + 0.07, 0.035]} r={0.01} at={[0, -h / 2 - 0.035, 0]} m={softWood()} /><Box size={[w, h, 0.01]} r={0.004} at={[0, -h / 2, 0.016]} m={matte(bg)} />
    {people.map(([x, s, hair, top], i) => <group key={i} position={[x, -h / 2 + 0.005, 0.024]} scale={s}><Ball m={matte(top)} at={[0, 0.035, 0]} s={[0.06, 0.06, 0.008]} /><Ball m={matte(hair)} at={[0, 0.123, 0.001]} s={[0.047, 0.045, 0.008]} /><Ball m={matte('#f2d3b8')} at={[0, 0.113, 0.006]} s={[0.036, 0.034, 0.006]} /></group>)}
  </group>
);

// ==== 1 部屋（朝） ====
const wall1 = once(() => matte('#f3dcb6')), wall1b = once(() => matte('#f0d6b0')), white = once(() => matte('#f5ead6'));
const rugTex = once(() => paint(512, 512, (c) => {const C = ['#d9785a', '#f0dfc0', '#7fa39a', '#f0dfc0', '#e3a85a']; C.forEach((q, i) => {c.fillStyle = q; c.beginPath(); c.arc(256, 256, 256 - i * 46, 0, 7); c.fill();}); c.strokeStyle = 'rgba(80,50,30,.10)'; c.lineWidth = 2; for (let r = 4; r < 256; r += 7) {c.beginPath(); c.arc(256, 256, r, 0, 7); c.stroke();}}));
const Room: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0, 0.6]} material={floorWood()} receiveShadow><planeGeometry args={[7, 6]} /></mesh>
    <mesh position={[1.2, 1.3, -1.76]} material={wall1()} castShadow receiveShadow><boxGeometry args={[7.4, 2.6, 0.12]} /></mesh>
    <group position={[-2.36, 0, 3.1]} rotation={[0, Math.PI / 2, 0]}><HoleWall w={4.86} h={2.6} x0={1.95} x1={3.7} y0={0.72} y1={2.12} m={wall1b()} frame={white()} /></group>
    <Blocker at={[-2.46, 1.3, -1.45]} size={[0.06, 2.6, 1.1]} /><Blocker at={[-2.4, 4.6, 1]} size={[0.12, 4, 9]} /><Blocker at={[-2.4, 1.3, 5.2]} size={[0.12, 2.6, 4]} />
    <Box size={[6.6, 0.12, 0.03]} at={[1.0, 0, -1.685]} m={white()} /><Box size={[0.03, 0.12, 4.6]} at={[-2.285, 0, 0.8]} m={white()} />
    {/* 窓の外 */}
    <Sky top="#a9d3e6" low="#fbeed6" />
    {[[-4.6, 0.4, -1.2, 0.8], [-5.2, 0.7, 0.3, 1]].map(([x, y, z, s], i) => <Ball key={i} m={matte('#9dbb82')} at={[x, y, z]} s={s} cast={false} />)}
    <Tube id="rod" pts={[[-2.2, 2.3, -1.0], [-2.2, 2.3, 0.2], [-2.2, 2.3, 1.55]]} r={0.016} m={darkWood()} />
    {/* 敷物と座布団 */}
    <Cyl r={1.12} h={0.022} n={72} at={[0.12, 0, 0.2]} m={matte('#c96f55')} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.12, 0.0235, 0.2]} material={matte('#ffffff', {map: rugTex(), key: 'rug'})} receiveShadow><circleGeometry args={[1.11, 72]} /></mesh>
    <Box size={[0.62, 0.17, 0.6]} r={0.08} at={[0.05, 0.022, 0]} rot={[0, -0.32, 0]} m={matte('#6f93a3')} />
    {/* 本棚 */}
    <group position={[1.28, 0, -1.5]}>
      <Box size={[1.06, 0.04, 0.32]} at={[0, 0.06, 0]} m={softWood()} />{[0.5, 0.92, 1.34].map((y) => <Box key={y} size={[1.06, 0.035, 0.32]} at={[0, y, 0]} m={softWood()} />)}
      {[-0.53, 0.53].map((x) => <Box key={x} size={[0.045, 1.38, 0.33]} at={[x, 0, 0]} m={softWood()} />)}<Box size={[1.04, 1.36, 0.02]} at={[0, 0, -0.16]} m={darkWood()} />
      <Books at={[-0.48, 0.1, 0]} w={0.6} h={0.33} d={0.2} seed={2} /><Books at={[-0.1, 0.535, 0]} w={0.56} h={0.3} d={0.2} seed={5} /><Books at={[-0.48, 0.955, 0]} w={0.46} h={0.3} d={0.2} seed={8} />
      <Turn id="vase" pts={[[0, 0], [0.06, 0], [0.09, 0.08], [0.05, 0.17], [0.035, 0.2], [0.045, 0.23]]} at={[-0.32, 0.535, 0.02]} m={matte('#7fa39a')} />
      <Box size={[0.2, 0.17, 0.2]} r={0.02} at={[0.28, 0.1, 0.02]} m={matte('#e2b562')} /><Ball r={0.07} at={[0.2, 1.025, 0.02]} m={matte('#c9705a')} /><Mug at={[0.36, 0.955, 0.03]} color="#8fb0a5" />
      <Plant at={[0.2, 1.375, 0]} s={0.55} n={11} l={0.36} pot="#efe0c4" seed={6} /><FlatBook at={[-0.25, 1.375, 0.02]} size={[0.26, 0.045, 0.19]} color="#6d8fae" /><FlatBook at={[-0.23, 1.42, 0.02]} rot={[0, 0.2, 0]} size={[0.22, 0.035, 0.17]} color="#e2b562" />
    </group>
    <Family at={[-0.55, 1.66, -1.68]} w={0.44} h={0.34} bg="#bcd6cf" people={[[-0.12, 1.4, '#3a2a22', '#c9705a'], [0.02, 1.55, '#5a3a28', '#6d8fae'], [0.14, 1.0, '#3a2a22', '#e2b562']]} />
    <Family at={[0.08, 1.8, -1.68]} w={0.24} h={0.3} bg="#f2dcb0" people={[[0, 1.35, '#6b4a34', '#7fa08a']]} />
    {/* 小机とマグ・本 */}
    <group position={[0.98, 0, 0.2]}><Cyl r={0.24} h={0.03} at={[0, 0.4, 0]} m={topWood()} />{[0, 1, 2].map((i) => <Cyl key={i} r={0.016} r2={0.022} h={0.4} at={[0.16 * Math.cos(i * 2.09), 0, 0.16 * Math.sin(i * 2.09)]} m={softWood()} />)}<Mug at={[0.07, 0.43, 0.06]} rot={[0, -0.6, 0]} s={1.25} color="#f0e2c8" /><FlatBook at={[-0.07, 0.43, -0.05]} rot={[0, 0.4, 0]} color="#c9705a" /></group>
    {/* かご */}
    <group position={[-0.98, 0, -1.36]}><Turn id="bask" smooth={false} pts={[[0, 0], [0.17, 0], [0.21, 0.26], [0.2, 0.28], [0.185, 0.26], [0.15, 0.03], [0, 0.03]]} m={matte('#c99a63')} />{[0.05, 0.11, 0.17, 0.23].map((y) => <Ring key={y} r={0.172 + y * 0.155} t={0.011} rot={[Math.PI / 2, 0, 0]} at={[0, y, 0]} m={matte('#b98450')} />)}<Ball at={[0.02, 0.26, 0]} s={[0.16, 0.1, 0.16]} m={matte('#f0dfc0')} /></group>
  </group>
);
const sit1 = sitAt(BODY_A, 0.17), sit3 = sitAt(BODY_A, 0.36);
export const S1: Scene = {
  look: {sun: [-1, 0.46, 0.14], sunColor: '#ffe6c2', sunK: 8.2, soft: 0.009, box: 3.7, target: [0, 0.9, 0], sky: '#fdf4ec', ground: '#d8b699', fill: 1.85, ao: 0.95, aoR: 0.32, shade: '#5a3426', exposure: 1.12, bg: '#fbeed6', env: {top: '#8a7a68', mid: '#c9a684', low: '#5b3d28', panels: [{dir: [-1, 0.5, 0.1], w: 7, h: 7, color: '#fff2d8', k: 9, bars: true}]}},
  cam: (u) => ({pos: mix([0.55, 1.62, 5.25], [0.42, 1.5, 4.7], u), at: [-0.1, 0.86, -0.2], fov: 31}),
  Set: React.memo(Room),
  Move: ({t}) => (
    <group>
      <Curtain at={[-2.2, 2.28, -0.78]} rot={[0, Math.PI / 2, 0]} w={0.42} h={1.75} color="#f3dfc0" t={t} /><Curtain at={[-2.2, 2.28, 1.32]} rot={[0, Math.PI / 2, 0]} w={0.42} h={1.75} color="#f3dfc0" t={t + 1} />
      <Plant at={[-1.72, 0, -1.12]} s={1.2} n={17} t={t} pot="#c9705a" w={0.2} l={0.46} />
      <group position={[0.05, 0.192, 0]} rotation={[0, -0.42, 0]}><HumanA pose={sit1(t)} t={t} act="readBook" face="smile" seed={2} eyes={[0.25 * Math.sin(t * 2.2), -0.6]} look={{hairStyle: 'bob', hair: '#5a3a28', top: '#e3a24f', bottom: '#4d6f7c', sleeve: 'long', shoe: '#efe0c8'}} /></group>
    </group>
  ),
};

// ==== 2 キッチン ====
const tile = once(() => paint(1024, 512, (c, r) => {c.fillStyle = '#d8cbb0'; c.fillRect(0, 0, 1024, 512); for (let y = 0; y < 4; y++) for (let x = -1; x < 5; x++) {const q = new THREE.Color('#b9d6cc').offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * 0.045); c.fillStyle = '#' + q.getHexString(); c.beginPath(); (c as unknown as {roundRect: (...a: number[]) => void}).roundRect(x * 205 + (y % 2) * 102 + 5, y * 128 + 5, 195, 118, 14); c.fill();}}));
const clothTex = once(() => paint(256, 256, (c) => {c.fillStyle = '#f3ead8'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#cf6f55'; [28, 44, 200, 216].forEach((x) => c.fillRect(x, 0, 9, 256)); c.globalAlpha = 0.08; c.fillStyle = '#5a4030'; for (let i = 0; i < 256; i += 4) {c.fillRect(i, 0, 1, 256); c.fillRect(0, i, 256, 1);}}));
const drop = once(() => glass({color: '#8fc6d2', opacity: 0.06, rim: 0.55, env: 1.2, side: THREE.FrontSide})), sinkSteel = once(() => {const m = gloss({color: '#c9ced2', rough: 0.3, metal: 1, env: 1.1}); m.side = THREE.DoubleSide; return m;});
const HOLE = {x0: 0.06, x1: 0.52, z0: -0.33, z1: 0.13}, DEEP = 0.14;
// 角の丸い四角の輪かく
const rr = (w: number, h: number, r: number) => {const s = new THREE.Shape(), x = w / 2, y = h / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y); return s;};
const ringGeo = (w: number, h: number, r: number, t: number, deep: number, bevel: number) => {const s = rr(w, h, r); s.holes.push(rr(w - t * 2, h - t * 2, Math.max(0.01, r - t)) as unknown as THREE.Path); return new THREE.ExtrudeGeometry(s, {depth: deep, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 14});};
const counterGeo = once(() => {const s = new THREE.Shape(); s.moveTo(-1.6, -0.62); s.lineTo(1.6, -0.62); s.lineTo(1.6, 0.6); s.lineTo(-1.6, 0.6); s.closePath(); const h = rr(HOLE.x1 - HOLE.x0, HOLE.z1 - HOLE.z0, 0.05), pts = h.getPoints(14).map((p) => new THREE.Vector2(p.x + (HOLE.x0 + HOLE.x1) / 2, p.y - (HOLE.z0 + HOLE.z1) / 2)); s.holes.push(new THREE.Path(pts)); return new THREE.ExtrudeGeometry(s, {depth: 0.05, bevelEnabled: false});});
const counterMat = once(() => {const m = topWood().clone() as THREE.MeshStandardMaterial; m.map = topWood().map!.clone(); m.map.repeat.set(0.9, 0.9); m.userData = {...topWood().userData}; return m;});
const CX = (HOLE.x0 + HOLE.x1) / 2, CZ = (HOLE.z0 + HOLE.z1) / 2, SW = HOLE.x1 - HOLE.x0, SD = HOLE.z1 - HOLE.z0;
const GLASS: V3 = [-0.2, 0, 0.17], SPOUT: V3 = [CX, 0.142, -0.14];
// 流しの中。ふちから底まで、角の丸い四角を少しずつ小さくしてつないだ1枚の面（底の角も丸い）
const basinGeo = once(() => {
  const R = 0.045, prof: [number, number][] = [[0, 0.002]]; for (let i = 0; i <= 6; i++) prof.push([0.004 * (i / 6), -(DEEP - R) * (i / 6)]); for (let i = 1; i <= 10; i++) {const a = (i / 10) * Math.PI / 2; prof.push([0.004 + R * (1 - Math.cos(a)), -(DEEP - R) - R * Math.sin(a)]);} [0.08, 0.13, 0.2].forEach((q) => prof.push([q, -DEEP]));
  const pos: number[] = [], idx: number[] = [], M = 28; // 1つの角の分け方
  prof.forEach(([q, y]) => {const w = SW / 2 - q, d = SD / 2 - q, c = Math.max(0.006, 0.055 - q * 0.4); for (let k = 0; k < 4; k++) for (let i = 0; i < M; i++) {const a = ((k + i / (M - 1)) * Math.PI) / 2, sx = k === 0 || k === 3 ? 1 : -1, sz = k < 2 ? 1 : -1; pos.push(sx * (w - c) + c * Math.cos(a), y, sz * (d - c) + c * Math.sin(a));}});
  const n = M * 4; for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) {const a = j * n + i, b = j * n + ((i + 1) % n), c = a + n, d = b + n; idx.push(a, b, c, b, d, c);}
  const last = (prof.length - 1) * n, m = pos.length / 3; pos.push(0, -DEEP, 0); for (let i = 0; i < n; i++) idx.push(last + i, last + ((i + 1) % n), m);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}), rimGeo = once(() => ringGeo(SW + 0.03, SD + 0.03, 0.06, 0.017, 0.002, 0.003));
const Kitchen: React.FC = () => {
  const drops = React.useMemo(() => {const r = rng(41); return Array.from({length: 26}, () => {const a = r() * 6.28, d = 0.065 + r() * 0.17; return {x: GLASS[0] + Math.cos(a) * d * 1.25, z: GLASS[2] + Math.sin(a) * d * 0.7, s: 0.0035 + r() * r() * 0.0085, q: 0.8 + r() * 0.5};}).filter((q) => q.x < HOLE.x0 - 0.03);}, []);
  return (
    <group>
      <Sky top="#bcdcea" low="#fdf3df" />
      <mesh geometry={counterGeo()} material={counterMat()} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} castShadow receiveShadow />
      <group position={[-2, -0.1, -0.66]}><HoleWall w={4} h={2.4} x0={0.3} x1={2.24} y0={0.36} y1={1.95} d={0.08} m={matte('#ffffff', {map: (() => {const q = tile(); q.repeat.set(1, 1); return q;})(), key: 'tile'})} frame={white()} /></group>
      <Blocker at={[0, 3.8, -0.66]} size={[6, 3, 0.08]} /><Blocker at={[-4, 1, -0.66]} size={[4, 3, 0.08]} />
      <Ball m={matte('#a7c48c')} at={[-1.2, 0.2, -3]} s={0.9} cast={false} /><Ball m={matte('#93b57e')} at={[0.3, 0, -3.6]} s={1} cast={false} />
      {/* 流し（ステンレス） */}
      <group position={[CX, 0, CZ]}>
        <mesh geometry={basinGeo()} material={sinkSteel()} castShadow receiveShadow />
        <mesh geometry={rimGeo()} material={steel()} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} castShadow receiveShadow />
        <Cyl r={0.03} h={0.003} at={[-0.1, -DEEP, 0.02]} m={steel()} /><Cyl r={0.018} h={0.002} at={[-0.1, -DEEP + 0.003, 0.02]} m={matte('#4a4d50')} />
      </group>
      {/* 蛇口 */}
      <Cyl r={0.034} r2={0.03} h={0.012} at={[CX, 0, -0.42]} m={steel()} /><Cyl r={0.02} r2={0.017} h={0.07} at={[CX, 0.012, -0.42]} m={steel()} />
      <Tube id="tap" r={0.0125} pts={[[CX, 0.07, -0.42], [CX, 0.2, -0.42], [CX, 0.275, -0.38], [CX, 0.3, -0.29], [CX, 0.275, -0.19], [CX, 0.215, -0.142], [CX, 0.165, SPOUT[2]]]} m={steel()} /><Cyl r={0.016} h={0.022} at={[SPOUT[0], SPOUT[1], SPOUT[2]]} m={steel()} />
      <Tube id="lever" r={0.0065} pts={[[CX + 0.015, 0.055, -0.42], [CX + 0.05, 0.068, -0.418], [CX + 0.085, 0.09, -0.415]]} m={steel()} /><Ball r={0.011} at={[CX + 0.087, 0.091, -0.415]} m={matte('#c9705a')} />
      {/* 水のしずく */}
      {drops.map((q, i) => <group key={i}><mesh position={[q.x, 0.0003, q.z]} scale={[q.s * q.q, q.s * 0.5, q.s]} material={drop()} renderOrder={4}><sphereGeometry args={[1, 24, 12, 0, 6.2832, 0, 1.5708]} /></mesh><Glow at={[q.x + q.s * 0.5, 0.0006, q.z + q.s * 0.5]} w={q.s * 3} color="#3a1f10" o={0.4} add={false} /><Glow at={[q.x + q.s * 0.35, 0.0009, q.z + q.s * 0.35]} w={q.s * 1.5} color="#ffd9a0" o={0.55} /></group>)}
      {/* 陶器・布巾・まな板（つや消し） */}
      <Mug at={[-0.43, 0, -0.06]} rot={[0, -0.5, 0]} s={1.25} color="#d98a6a" drink="#6a3f28" /><Mug at={[-0.57, 0, -0.2]} rot={[0, 2.2, 0]} s={1.15} color="#efe3cb" drink="#d9c4a0" />
      <group position={[-0.47, 0, 0.23]} rotation={[0, 0.22, 0]}>{[0, 1, 2].map((i) => <Box key={i} size={[0.23 - i * 0.004, 0.012, 0.15 - i * 0.004]} r={0.006} at={[i * 0.003, i * 0.0115, 0]} m={matte('#ffffff', {map: clothTex(), key: 'towel'})} />)}</group>
      <group position={[0.74, 0, 0.06]} rotation={[0, 0.25, 0]}><Box size={[0.3, 0.018, 0.22]} r={0.009} m={softWood()} /><Ball at={[-0.05, 0.05, 0]} s={[0.042, 0.033, 0.033]} m={matte('#f0c64a')} /><Ball at={[0.045, 0.049, -0.03]} s={[0.033, 0.032, 0.04]} m={matte('#eebb3e')} /></group>
      <Plant at={[-0.62, 0.285, -0.61]} s={0.3} n={14} l={0.24} w={0.13} pot="#f0dfc0" seed={9} />
      <Turn id="jar" pts={[[0, 0], [0.045, 0], [0.052, 0.02], [0.05, 0.1], [0.04, 0.115], [0.043, 0.13]]} at={[0.7, 0, -0.35]} m={matte('#7fa39a')} />{[0, 1, 2].map((i) => <group key={i} position={[0.7, 0.02, -0.35]} rotation={[0.12 * (i - 1), i, 0.16 * (i - 1)]}><Cyl r={0.006} h={0.2} m={softWood()} /><Ball at={[0, 0.215, 0]} s={[0.02, 0.028, 0.008]} m={softWood()} /></group>)}
      {/* 水の入ったガラス */}
      <group position={GLASS}>
        <Turn id="gl" smooth={false} cast={false} pts={[[0, 0], [0.034, 0], [0.0365, 0.003], [0.043, 0.148], [0.042, 0.1505], [0.0405, 0.148], [0.0345, 0.013], [0, 0.011]]} m={clearGlass()} />
        {/* ガラスを通った光：うすい影の中に、水が集めた明るいすじ */}
        <Glow at={[0.066, 0.0012, 0.057]} rot={[-Math.PI / 2, 0, -0.71]} w={0.27} h={0.12} color="#3b2113" o={0.62} add={false} /><Glow at={[0.07, 0.0018, 0.06]} rot={[-Math.PI / 2, 0, -0.71]} w={0.15} h={0.05} color="#ffdf9f" o={0.75} /><Glow at={[0.055, 0.0021, 0.047]} rot={[-Math.PI / 2, 0, -0.71]} w={0.075} h={0.018} color="#fff4d6" o={1} />
        <Glow at={[0, 0.0009, 0]} w={0.1} color="#2a160c" o={0.6} add={false} />
      </group>
    </group>
  );
};
const waterIn = once(() => glass({color: '#8cc9d2', opacity: 0.16, rim: 0.6, env: 0.7, side: THREE.FrontSide})), surf = once(() => glass({color: '#a5d5dc', opacity: 0.16, rim: 0.2, env: 0.75}));
export const S2: Scene = {
  look: {sun: [-0.72, 0.86, -0.62], sunColor: '#fff0d8', sunK: 5.0, soft: 0.03, box: 1.15, target: [0, 0.05, -0.1], sky: '#fbf6f0', ground: '#d9c3ae', fill: 1.8, ao: 0.9, aoR: 0.075, shade: '#54362a', bg: '#fdf3df', env: {top: '#d8d3ca', mid: '#8d9a98', low: '#a58c78', panels: [{dir: [-0.75, 0.5, -0.7], w: 6, h: 6, color: '#fff6e6', k: 3.4, bars: true}, {dir: [0.9, 0.3, 0.5], w: 2.6, h: 7, color: '#fff2e0', k: 1.7}, {dir: [0.1, 0.05, 1], w: 5, h: 2.6, color: '#4a4340', k: 1}]}},
  cam: (u) => ({pos: mix([-0.03, 0.6, 1.16], [-0.05, 0.52, 1.0], u), at: [0.02, 0.045, -0.02], fov: 32}),
  Set: React.memo(Kitchen),
  Move: ({t}) => {
    // しずく：ふくらんで、1.25秒ごとに落ちる
    const P = 1.25, q = (t + 0.35) % P, grow = ease(q / 0.86), fall = Math.max(0, q - 0.86), y = SPOUT[1] - 0.006 - 4.9 * fall * fall, hit = -DEEP + 0.004, on = y > hit, land = 0.86 + Math.sqrt((SPOUT[1] - 0.006 - hit) / 4.9), r = (q - land + P) % P, ring = q > land || t > 1 ? r : -1;
    return (
      <group>
        <mesh position={[GLASS[0], 0.0125 + 0.0475, GLASS[2]]} material={waterIn()}><cylinderGeometry args={[0.0391, 0.0343, 0.095, 56]} /></mesh>
        <mesh position={[GLASS[0], 0.1083, GLASS[2]]} rotation={[-Math.PI / 2 + 0.012 * Math.sin(t * 3), 0.012 * Math.cos(t * 2.6), 0]} material={surf()} renderOrder={2}><circleGeometry args={[0.0388, 48]} /></mesh>
        {on && <mesh position={[SPOUT[0], y, SPOUT[2]]} scale={[0.0062 * grow, (0.0062 + 0.004 * grow + Math.min(0.006, fall * 0.04)) * grow, 0.0062 * grow]} material={drop()} renderOrder={5}><sphereGeometry args={[1, 24, 18]} /></mesh>}
        <mesh position={[SPOUT[0], -DEEP + 0.0012, SPOUT[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[1.25, 0.8, 1]} material={surf()} renderOrder={2}><circleGeometry args={[0.062, 56]} /></mesh>
        {ring >= 0 && [0, 0.12].map((d) => {const u = (ring - d) / 0.7; return u > 0 && u < 1 && <mesh key={d} position={[SPOUT[0], -DEEP + 0.002, SPOUT[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.01 + 0.05 * u, 0.008 + 0.036 * u, 0.02 * (1 - u)]} material={drop()} renderOrder={6}><torusGeometry args={[1, 0.07, 10, 56]} /></mesh>;})}
      </group>
    );
  },
};

// ==== 3 机まわり ====
const DESK = 0.62, SEATX = -0.44;
const screenTex = once(() => paint(1024, 640, (c) => {
  const g = c.createLinearGradient(0, 0, 1024, 640); g.addColorStop(0, '#1d4a63'); g.addColorStop(1, '#2f8a8c'); c.fillStyle = g; c.fillRect(0, 0, 1024, 640);
  const R = (x: number, y: number, w: number, h: number, r: number, f: string) => {c.fillStyle = f; c.beginPath(); (c as unknown as {roundRect: (...a: number[]) => void}).roundRect(x, y, w, h, r); c.fill();};
  R(60, 60, 560, 520, 26, '#f3ecd8'); R(660, 60, 304, 244, 26, '#ffcf7a'); R(660, 336, 304, 244, 26, '#8fd3c4');
  [0, 1, 2, 3, 4, 5].forEach((i) => R(110, 210 + i * 52, [410, 450, 360, 430, 300, 380][i], 18, 9, i === 2 ? '#e07b55' : '#a9b8b4')); R(110, 110, 260, 44, 14, '#2f6d7a');
  c.fillStyle = '#e07b55'; c.beginPath(); c.arc(812, 182, 70, 0, 7); c.fill(); [0, 1, 2, 3].forEach((i) => R(700 + i * 60, 530 - [70, 120, 95, 160][i], 40, [70, 120, 95, 160][i], 10, '#2f6d7a'));
}));
const screen = once(() => gloss({color: '#0a0f12', rough: 0.07, env: 1.1, emissive: '#ffffff', emissiveMap: screenTex(), ei: 0.95}));
const paperTex = once(() => paint(512, 700, (c, r) => {c.fillStyle = '#fbf4e4'; c.fillRect(0, 0, 512, 700); c.strokeStyle = '#c9d3d2'; c.lineWidth = 2; for (let y = 90; y < 660; y += 44) {c.beginPath(); c.moveTo(30, y); c.lineTo(482, y); c.stroke();} c.strokeStyle = '#5b6b78'; c.lineWidth = 4; c.lineCap = 'round'; for (let y = 82; y < 420; y += 44) {let x = 46; const e = 260 + r() * 190; c.beginPath(); while (x < e) {c.moveTo(x, y); c.quadraticCurveTo(x + 8, y - 16 - r() * 8, x + 15, y - 2); x += 20 + (r() > 0.8 ? 14 : 0);} c.stroke();}}));
const page = once(() => matte('#ffffff', {map: paperTex(), key: 'page'}));
const Pencil: React.FC<{at: V3; rot: number; color: string}> = ({at, rot, color}) => <group position={at} rotation={[0, rot, 0]}><group rotation={[0, 0, -Math.PI / 2]}><Cyl r={0.0065} h={0.15} n={6} m={matte(color)} /><Cyl r={0.0065} r2={0.0016} h={0.02} n={12} at={[0, 0.15, 0]} m={matte('#ecd0a4')} /><Cyl r={0.0018} r2={0.0002} h={0.006} n={8} at={[0, 0.169, 0]} m={matte('#3a3a3e')} /><Cyl r={0.0068} h={0.014} at={[0, -0.014, 0]} m={matte('#e59a8e')} /></group></group>;
const Desk: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={floorWood()} receiveShadow><planeGeometry args={[7, 5]} /></mesh>
    <mesh position={[0, 1.4, -1.25]} material={matte('#b7cbb4')} receiveShadow><boxGeometry args={[7, 2.8, 0.1]} /></mesh><Box size={[7, 0.11, 0.03]} at={[0, 0, -1.185]} m={white()} />
    {/* 机 */}
    <Box size={[1.5, 0.036, 0.94]} r={0.014} at={[0.53, DESK - 0.036, 0]} m={topWood()} />{[[-0.14, -0.4], [1.2, -0.4], [-0.14, 0.4], [1.2, 0.4]].map(([x, z], i) => <Cyl key={i} r={0.022} r2={0.03} h={DESK - 0.036} at={[x, 0, z]} m={softWood()} />)}<Box size={[1.36, 0.07, 0.03]} at={[0.53, DESK - 0.106, -0.4]} m={softWood()} />
    {/* いす */}
    <group position={[SEATX, 0, 0]}><Box size={[0.44, 0.05, 0.44]} r={0.024} at={[0, 0.31, 0]} m={matte('#d9825b')} />{[[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].map(([x, z], i) => <Cyl key={i} r={0.016} r2={0.02} h={0.31} at={[x, 0, z]} m={darkWood()} />)}{[-0.17, 0.17].map((z) => <Cyl key={z} r={0.017} h={0.5} at={[-0.225, 0.31, z]} m={darkWood()} />)}<Box size={[0.034, 0.17, 0.42]} r={0.016} at={[-0.225, 0.62, 0]} m={matte('#d9825b')} /></group>
    {/* モニター：画面だけ強い艶、わくはつや消し */}
    <group position={[0.8, DESK, -0.14]} rotation={[0, -0.72, 0]}>
      <Box size={[0.26, 0.012, 0.17]} r={0.006} m={matte('#efe4cf')} /><Box size={[0.05, 0.14, 0.03]} r={0.012} at={[0, 0.01, -0.03]} m={matte('#efe4cf')} /><Box size={[0.66, 0.43, 0.035]} r={0.016} at={[0, 0.1, 0]} m={matte('#efe4cf')} />
      <mesh position={[0, 0.315, 0.0182]} material={screen()}><planeGeometry args={[0.615, 0.385]} /></mesh>
      <Glow at={[0, 0.0016, 0.2]} w={0.62} h={0.3} color="#5fb7b4" o={0.2} />
    </group>
    <group position={[0.4, DESK, -0.06]} rotation={[0, -0.95, 0]}><Box size={[0.34, 0.014, 0.12]} r={0.007} m={matte('#efe4cf')} />{Array.from({length: 33}, (_, i) => <Box key={i} size={[0.024, 0.006, 0.026]} r={0.003} at={[-0.145 + (i % 11) * 0.029, 0.013, -0.033 + Math.floor(i / 11) * 0.032]} m={matte(i % 11 === 10 ? '#e08a64' : '#fbf5e8')} />)}</group>
    {/* 紙の本とノート */}
    <group position={[0.66, DESK, 0.3]} rotation={[0, 0.18, 0]}>{[1, -1].map((s) => <group key={s} position={[s * 0.068, 0.004, 0]} rotation={[0, 0, s * 0.07]}><Box size={[0.136, 0.004, 0.19]} r={0.0018} at={[0, -0.003, 0]} m={matte('#c9705a')} /><Box size={[0.13, 0.013, 0.18]} r={0.004} m={matte('#f4ead4')} /><mesh position={[0, 0.0137, 0]} rotation={[-Math.PI / 2, 0, 0]} material={page()} receiveShadow><planeGeometry args={[0.124, 0.174]} /></mesh></group>)}</group>
    <Pencil at={[0.31, DESK + 0.0065, 0.36]} rot={0.35} color="#e2b04a" /><Pencil at={[0.3, DESK + 0.0065, 0.29]} rot={-0.2} color="#6d8fae" />
    <group position={[1.1, DESK, 0.24]}><FlatBook at={[0, 0, 0]} rot={[0, 0.12, 0]} size={[0.21, 0.038, 0.16]} color="#6d8fae" /><FlatBook at={[0.005, 0.038, 0]} rot={[0, -0.14, 0]} size={[0.2, 0.03, 0.15]} color="#e2b562" /><FlatBook at={[-0.005, 0.068, 0]} rot={[0, 0.3, 0]} size={[0.18, 0.034, 0.14]} color="#7fa08a" /></group>
    <group position={[0.14, DESK, -0.3]}><Turn id="pen" smooth={false} pts={[[0, 0], [0.04, 0], [0.042, 0.09], [0.037, 0.09], [0.035, 0.01], [0, 0.01]]} m={matte('#c9705a')} />{[0, 1, 2, 3].map((i) => <group key={i} rotation={[0.14 * Math.cos(i * 1.7), 0, 0.14 * Math.sin(i * 1.7)]}><Cyl r={0.0055} h={0.15 + 0.012 * i} n={6} at={[0, 0.012, 0]} m={matte(['#e2b04a', '#6d8fae', '#7fa08a', '#efe3cc'][i])} /></group>)}</group>
    <Plant at={[1.62, 0, -0.75]} s={1.5} n={15} l={0.48} pot="#efe0c4" seed={12} />
    {/* 壁の棚と絵 */}
    <group position={[0.15, 1.42, -1.1]}><Box size={[1.25, 0.032, 0.21]} m={softWood()} /><Books at={[-0.56, 0.032, 0]} w={0.52} h={0.25} d={0.16} seed={14} /><Mug at={[0.12, 0.032, 0.02]} color="#d98a6a" s={1.1} /><Turn id="v3" pts={[[0, 0], [0.04, 0], [0.07, 0.07], [0.03, 0.16], [0.036, 0.19]]} at={[0.42, 0.032, 0]} m={matte('#efe0c4')} /></group>
    <Family at={[-0.98, 1.45, -1.18]} w={0.34} h={0.3} bg="#f2dcb0" people={[[-0.07, 1.4, '#3a2a22', '#6d8fae'], [0.07, 1.4, '#7a4f2f', '#c9705a']]} />
    {/* 画面の外の窓の桟。壁に光の形を作る */}
    <group position={[-1.65, 2.95, 1.75]} rotation={new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.62, 0.72, 0.66).normalize())).toArray().slice(0, 3) as V3}>{[-1.28, 0, 1.28].map((x) => <Blocker key={x} at={[x, 0, 0]} size={[x ? 0.5 : 0.07, 3, 0.05]} />)}{[-1.35, 0.1, 1.35].map((y) => <Blocker key={y} at={[0, y, 0]} size={[3, y === 0.1 ? 0.07 : 0.6, 0.05]} />)}</group>
  </group>
);
// 右手でコップを取って口もとへ。コップの置き場所から手首の場所を逆算するので、手とコップは離れない
const CUP: V3 = [-0.075, DESK, 0.2], GRIP = new THREE.Vector3(0.052, -0.052, 0.068); // GRIP＝手首から見たコップの底（胸の座標）
const cupMove = (t: number) => {
  const reach = ease((t - 0.7) / 1.0), lift = ease((t - 2.05) / 1.5), lean = 0.05 + 0.1 * reach * (1 - lift), pose = sit3(t), TY = 0.9;
  const tr = (pose.trunk ?? 0) + lean, qP = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5 * (pose.trunk ?? 0), 0, 0, 'YXZ')), qC = new THREE.Quaternion().setFromEuler(new THREE.Euler(tr, 0, 0, 'YXZ')), qM = qP.clone().slerp(qC, 0.5);
  const chest = new THREE.Vector3(...pose.hip).add(new THREE.Vector3(0, 0.1 * TY, 0).applyQuaternion(qP)).add(new THREE.Vector3(0, 0.17 * TY, 0).applyQuaternion(qM)), inv = qC.clone().invert();
  // 場面の座標 ⇔ 人の座標（人は +x を向いて座る）
  const toMan = (p: V3) => new THREE.Vector3(-(p[2]), p[1] - 0.36, p[0] - SEATX), toWorld = (p: THREE.Vector3): V3 => [p.z + SEATX, p.y + 0.36, -p.x];
  const grab = toMan(CUP).sub(chest).applyQuaternion(inv).sub(GRIP), rest = new THREE.Vector3(-0.17, -0.055, 0.2), mouth = new THREE.Vector3(-0.11, 0.17, 0.27);
  const p = rest.clone().lerp(grab, reach); p.x -= 0.05 * Math.sin(Math.PI * reach); p.y += 0.05 * Math.sin(Math.PI * reach); p.lerp(mouth, lift); p.y += 0.02 * Math.sin(Math.PI * lift);
  const cup = lift > 0 ? toWorld(p.clone().add(GRIP).applyQuaternion(qC).add(chest)) : CUP, flat = 1 - ease(reach / 0.75);
  const act: Act = {trunk: lean, head: 0.1 - 0.06 * lift, arms: [{p: [0.1, -0.06, 0.25], pole: [1, -0.5, 0], f: [-0.45, -0.12, 1], th: [-1, 0.1, -0.3]}, {p: [-p.x, p.y, p.z], pole: [1, -0.6, -0.1], f: [-0.05 - 0.2 * flat, 0, 1], th: [-flat, 1.05 - flat, 0], hand: 'loose'}]};
  return {pose, act, cup, tilt: 0.1 * lift};
};
export const S3: Scene = {
  look: {sun: [-0.62, 0.72, 0.66], sunColor: '#ffebcf', sunK: 4.6, soft: 0.022, box: 2.5, target: [0.2, 0.8, -0.1], sky: '#fbf6ee', ground: '#d0b092', fill: 1.8, ao: 0.95, aoR: 0.2, shade: '#4a3428', bg: '#b7cbb4', env: {top: '#7f7a6c', mid: '#a3967c', low: '#6b4629', panels: [{dir: [-0.95, -0.12, 0.37], w: 2.2, h: 2.4, color: '#fff6e4', k: 6.5, bars: true}, {dir: [-0.62, 0.72, 0.66], w: 3, h: 3, color: '#fff3da', k: 5}]}},
  cam: (u) => ({pos: mix([0.02, 1.36, 2.75], [0.3, 1.36, 2.72], u), at: mix([0.12, 0.8, -0.02], [0.26, 0.8, -0.02], u), fov: 30}),
  Set: React.memo(Desk),
  Move: ({t}) => {
    const q = cupMove(t);
    return <group><group position={[SEATX, 0.36, 0]} rotation={[0, Math.PI / 2, 0]}><HumanA pose={q.pose} t={t} act={q.act} face="smile" seed={5} turn={-0.28} eyes={[-0.2, -0.25]} look={{hairStyle: 'side', hair: '#4a3024', top: '#5f8f96', bottom: '#c9ab7e', sleeve: 'long', shoe: '#8a5333'}} /></group><Mug at={q.cup} rot={[0, 0, q.tilt]} color="#f0e2c8" /></group>;
  },
};
