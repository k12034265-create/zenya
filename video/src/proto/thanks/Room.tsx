// わが家の部屋（朝の小さな台所兼仕事部屋）。温かい木の床・クリーム色の壁・セージのカーテン・生成りのラグ・植物・家族写真・本・マグ・トースター。
// 部屋は町の南の端の家の中にあり、北（-z）の窓から町が見える。手前（+z）の壁はカメラのために開けてある。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {prism} from './Town';
import {C, V3, mat, emat, rgeo, rnd, RB, Blob, Block, BW, BH, BD, Mug, Toaster, Plant, Stand, ctex, font, cl, sm, ip, paperTex, Silhouette} from './Kit';

export const RX0 = -3.2, RX1 = 3.2, RZ0 = -2.5, RZ1 = 2.5, RH = 2.7;
export const WIN = {x: 0.9, y0: 0.9, y1: 2.2, w: 1.6}; // 北の壁の窓（中心 x、下端・上端、幅）
export const DESK = {x: 0.9, z: -1.62, w: 1.7, d: 0.8, h: 0.74};
export const DESK_TOP = DESK.h;
export const PHONE_AT: V3 = [0.75, DESK_TOP + 0.005, -1.38];
export const AKA_AT: V3 = [0.2, DESK_TOP, -1.82];

// 床（板張り）・壁（漆喰の明るい模様）
const floorTex = () => ctex('floor', 1024, 1024, (g) => {
  for (let i = 0; i < 16; i++) {
    const c = new THREE.Color(C.floor).offsetHSL(0, 0, (rnd(i) - 0.5) * 0.06);
    g.fillStyle = '#' + c.getHexString(); g.fillRect(0, i * 64, 1024, 64);
    g.fillStyle = 'rgba(90,60,35,0.35)'; g.fillRect(0, i * 64, 1024, 2);
    const off = rnd(i + 5) * 1024; g.fillRect(off, i * 64, 2, 64);
    for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(110,70,40,${0.05 + rnd(i * 7 + k) * 0.06})`; g.lineWidth = 1.5; g.beginPath(); const y = i * 64 + 8 + rnd(i * 3 + k) * 48; g.moveTo(0, y); g.bezierCurveTo(300, y + 3, 700, y - 3, 1024, y + 1); g.stroke(); }
  }
});
const wallTex = (key: string, base: string) => ctex('wall-' + key, 512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${rnd(i) > 0.5 ? '255,255,255' : '160,120,80'},${0.03 + rnd(i + 3) * 0.03})`; g.beginPath(); g.arc(rnd(i * 2) * 512, rnd(i * 5) * 512, 2 + rnd(i * 7) * 6, 0, 7); g.fill(); }
});
const wallMat = (key: string, base: string, rep: [number, number]) => {
  const t = wallTex(key, base).clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.needsUpdate = true;
  return new THREE.MeshStandardMaterial({map: t, roughness: 0.95});
};
let FM: THREE.MeshStandardMaterial | null = null;
const floorMat = () => {
  if (FM) return FM;
  const t = floorTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2);
  FM = new THREE.MeshStandardMaterial({map: t, roughness: 0.85});
  return FM;
};
const WM: Record<string, THREE.Material> = {};
const wm = (k: string, base: string, rep: [number, number]) => (WM[k] ??= wallMat(k, base, rep));

// 窓のある壁（穴のまわりを4枚の板で）
const WallWithWindow: React.FC<{dim: number}> = ({dim}) => {
  const L = RX1 - RX0, wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2;
  const m = wm('back', C.wall, [3, 1.4]);
  const T = 0.16;
  return (
    <group position={[0, 0, RZ0 - T / 2]}>
      <mesh position={[(RX0 + wx0) / 2, RH / 2, 0]} material={m} name="wallN-a"><boxGeometry args={[wx0 - RX0, RH, T]} /></mesh>
      <mesh position={[(wx1 + RX1) / 2, RH / 2, 0]} material={m} name="wallN-b"><boxGeometry args={[RX1 - wx1, RH, T]} /></mesh>
      <mesh position={[WIN.x, (WIN.y0 - 0.006) / 2, 0]} material={m} name="wallN-c"><boxGeometry args={[WIN.w, WIN.y0 - 0.006, T]} /></mesh>
      <mesh position={[WIN.x, (WIN.y1 + RH) / 2, 0]} material={m} name="wallN-d"><boxGeometry args={[WIN.w, RH - WIN.y1, T]} /></mesh>
      {/* 腰の板（木） */}
      <mesh position={[0, 0.45, T / 2 + 0.012]} material={mat(C.woodLight, 0.85)} userData={{lintSkip: true}}><boxGeometry args={[L, 0.9, 0.02]} /></mesh>
      {/* 窓枠と窓台 */}
      <mesh position={[WIN.x, WIN.y0 - 0.03, T / 2 + 0.06]} material={mat(C.woodLight, 0.8)} name="sill"><boxGeometry args={[WIN.w + 0.24, 0.06, 0.3]} /></mesh>
      {[[-1, 0], [1, 0]].map(([q]) => <mesh key={q} position={[WIN.x + q * (WIN.w / 2 + 0.04), (WIN.y0 + WIN.y1) / 2, T / 2 + 0.03]} material={mat(C.woodLight, 0.8)} userData={{lintSkip: true}}><boxGeometry args={[0.08, WIN.y1 - WIN.y0 + 0.08, 0.08]} /></mesh>)}
      <mesh position={[WIN.x, WIN.y1 + 0.04, T / 2 + 0.03]} material={mat(C.woodLight, 0.8)} userData={{lintSkip: true}}><boxGeometry args={[WIN.w + 0.16, 0.08, 0.08]} /></mesh>
    </group>
  );
};

// 開き窓（2枚の障子が外へ開く）。open 0..1
export const Casement: React.FC<{open: number; glassO?: number}> = ({open, glassO = 0.18}) => {
  const hw = WIN.w / 2, h = WIN.y1 - WIN.y0;
  return (
    <group position={[WIN.x, WIN.y0, RZ0 - 0.02]}>
      {[-1, 1].map((q) => (
        <group key={q} position={[q * hw, 0, 0]} rotation={[0, -q * (Math.PI * 0.62) * sm(open), 0]}>
          <group position={[-q * hw / 2, h / 2, 0]}>
            {[[0, h / 2 - 0.03, hw, 0.06], [0, -h / 2 + 0.03, hw, 0.06], [q * (hw / 2 - 0.03), 0, 0.06, h], [-q * (hw / 2 - 0.03), 0, 0.06, h], [0, 0, hw, 0.04]].map(([x, y, w, hh], i) => (
              <mesh key={i} position={[x, y, 0]} material={mat(C.woodLight, 0.8)} userData={{lintSkip: true}}><boxGeometry args={[w, hh, 0.05]} /></mesh>
            ))}
            <mesh userData={{lintSkip: true}}><planeGeometry args={[hw - 0.06, h - 0.06]} /><meshStandardMaterial color="#dff0f8" transparent opacity={glassO} roughness={0.1} depthWrite={false} side={THREE.DoubleSide} /></mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

// カーテン（ひだのある布、風でゆれる）
const Curtain: React.FC<{x: number; t: number; side: number; open: number}> = ({x, t, side, open}) => (
  <group position={[x, 0, RZ0 + 0.1]}>
    <mesh position={[0, WIN.y1 + 0.22, 0]} rotation={[0, 0, Math.PI / 2]} material={mat(C.woodDark)} userData={{lintSkip: true}}><cylinderGeometry args={[0.018, 0.018, 0.9, 8]} /></mesh>
    {Array.from({length: 5}, (_, i) => (
      <mesh key={i} position={[side * i * 0.075 * (0.6 + 0.4 * open), WIN.y1 / 2 + 0.2, Math.sin(i * 1.6) * 0.025 + Math.sin(t * 1.4 + i * 0.8) * 0.02 * open]} material={mat(i % 2 ? C.sage : '#9ab896', 0.98)} name={i === 0 ? 'curtain' : undefined} userData={i ? {lintSkip: true} : {lintSkip: true}}>
        <cylinderGeometry args={[0.05, 0.065, WIN.y1 + 0.2, 10]} />
      </mesh>
    ))}
  </group>
);

// 家族写真の額
const photoTex = (k: number) => ctex('photo' + k, 256, 200, (g) => {
  const sky = ['#bcd6e8', '#f2d2a8', '#cfe2c4'][k];
  g.fillStyle = sky; g.fillRect(0, 0, 256, 200);
  g.fillStyle = ['#8fb07a', '#c89a6a', '#7f9fb6'][k]; g.fillRect(0, 130, 256, 70);
  // 後ろ姿の小さな2人と1人（顔は描かない）
  const cols = ['#5b7fa6', '#b5654c', '#e0b04a'];
  [70, 120, 170].slice(0, k === 1 ? 2 : 3).forEach((x, i) => { g.fillStyle = cols[i]; g.beginPath(); g.ellipse(x, 120, 16, 26, 0, 0, 7); g.fill(); g.fillStyle = '#5a3a28'; g.beginPath(); g.arc(x, 86, 12, 0, 7); g.fill(); });
});
const Frame: React.FC<{at: V3; w: number; h: number; k: number}> = ({at, w, h, k}) => (
  <group position={at}>
    <mesh geometry={rgeo(w + 0.06, h + 0.06, 0.03, 0.01)} material={mat(C.woodDark, 0.7)} name="frame" />
    <mesh position={[0, 0, 0.016]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={photoTex(k)} roughness={0.8} /></mesh>
  </group>
);

// 本棚（東の壁）
const Books: React.FC<{at: V3; n: number; seed: number; w?: number}> = ({at, n, seed, w = 0.9}) => {
  let x = -w / 2;
  return (
    <group position={at}>
      {Array.from({length: n}, (_, i) => {
        const bw = 0.035 + rnd(seed + i) * 0.03, bh = 0.2 + rnd(seed + i * 3) * 0.08;
        const px = x + bw / 2; x += bw + 0.004;
        if (x > w / 2) return null;
        return <mesh key={i} geometry={rgeo(bw, bh, 0.2, 0.006)} position={[px, bh / 2, 0]} rotation={[0, 0, i % 9 === 4 ? 0.18 : 0]} material={mat(['#b5654c', '#6f8f6c', '#e0b04a', '#7a8fa6', '#efe2c8', '#8a6a52'][(i + seed) % 6], 0.9)} userData={{lintSkip: true}} />;
      })}
    </group>
  );
};
export const Shelf: React.FC<{at: V3; rotY?: number}> = ({at, rotY = 0}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <Blob at={[0, 0, 0]} w={1.1} d={0.4} round={false} />
    <RB w={1.0} h={1.9} d={0.32} r={0.02} c={C.wood} name="shelf" />
    {[0.45, 0.9, 1.35].map((y, i) => <Books key={i} at={[0, y + 0.02, 0.02]} n={22} seed={i * 30} />)}
  </group>
);

// 冷蔵庫（扉に付箋とマグネット）
const Fridge: React.FC<{at: V3; open: number}> = ({at, open}) => (
  <group position={at}>
    <Blob at={[0, 0, 0]} w={0.8} d={0.8} round={false} />
    <RB w={0.72} h={1.75} d={0.7} r={0.06} c="#efe8da" name="fridge" />
    <group position={[0.36, 0, 0.36]} rotation={[0, -1.2 * sm(open), 0]}>
      <mesh geometry={rgeo(0.71, 1.05, 0.05, 0.03)} position={[-0.355, 1.2, 0]} material={mat('#f6f0e3', 0.7)} userData={{lintSkip: true}} />
      {[['#f2d06a', -0.5, 1.45], ['#9ec7e0', -0.3, 1.3], ['#f2a6a0', -0.55, 1.15]].map(([c, x, y], i) => <mesh key={i} position={[x as number, y as number, 0.03]} rotation={[0, 0, (i - 1) * 0.1]} material={mat(c as string)} userData={{lintSkip: true}}><planeGeometry args={[0.1, 0.1]} /></mesh>)}
    </group>
    <mesh geometry={rgeo(0.71, 0.6, 0.05, 0.03)} position={[0, 0.36, 0.36]} material={mat('#f6f0e3', 0.7)} userData={{lintSkip: true}} />
  </group>
);

// 回数の木の札（壁）。数字は世界の中の物。「たとえ」の小札つき
const counterTex = (n: string) => ctex('counter-' + n, 512, 300, (g) => {
  g.fillStyle = '#ead2ae'; g.fillRect(0, 0, 512, 300);
  g.fillStyle = '#6d4426'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 54); g.fillText('ありがとう', 256, 70);
  g.font = font(900, 130); g.fillText(n, 236, 190);
  g.font = font(800, 54); g.fillText('回', 256 + n.length * 38 + 10, 210);
  g.fillStyle = '#9a7a5a'; g.font = font(700, 30); g.fillText('（時間のたとえ）', 256, 272);
});
export const Counter: React.FC<{at: V3; n: string; flip: number}> = ({at, n, flip}) => (
  <group position={at}>
    <mesh geometry={rgeo(0.68, 0.42, 0.04, 0.02)} material={mat(C.woodDark, 0.8)} name="counter" />
    <group rotation={[-Math.PI * 2 * sm(flip) * 0, 0, 0]}>
      <mesh position={[0, 0, 0.022]} scale={[1, 1 - 0.85 * Math.sin(Math.PI * cl(flip)), 1]} userData={{lintSkip: true}}><planeGeometry args={[0.62, 0.36]} /><meshStandardMaterial map={counterTex(n)} roughness={0.9} /></mesh>
    </group>
  </group>
);

// ---- 部屋（外の家の殻ごと） ----
export type RoomState = {t: number; tod: number; toast: number; fridge: number; winOpen: number; curtainOpen: number; counter: string; counterFlip: number; lamp: number; rearrange?: number};
export const Room: React.FC<{s: RoomState; children?: React.ReactNode}> = ({s, children}) => {
  const night = cl(ip(s.tod, [2, 3, 3.6, 4], [0, 1, 1, 0.8]));
  const floorM = floorMat();
  return (
    <group>
      {/* 床・天井・壁 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={floorM} name="floor" userData={{lintSkip: true}}><planeGeometry args={[RX1 - RX0, RZ1 - RZ0]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, RH, 0]} material={mat('#f6eee0', 1)} userData={{lintSkip: true}}><planeGeometry args={[RX1 - RX0, RZ1 - RZ0]} /></mesh>
      <WallWithWindow dim={night} />
      <mesh position={[RX0 - 0.08, RH / 2, 0]} rotation={[0, Math.PI / 2, 0]} material={wm('west', C.wallWarm, [2.4, 1.4])} userData={{lintSkip: true}}><planeGeometry args={[RZ1 - RZ0, RH]} /></mesh>
      <mesh position={[RX1 + 0.08, RH / 2, 0]} rotation={[0, -Math.PI / 2, 0]} material={wm('east', C.wall, [2.4, 1.4])} userData={{lintSkip: true}}><planeGeometry args={[RZ1 - RZ0, RH]} /></mesh>
      <mesh position={[0, RH / 2, RZ1 + 0.08]} rotation={[0, Math.PI, 0]} material={wm('south', C.wall, [3, 1.4])} userData={{lintSkip: true}}><planeGeometry args={[RX1 - RX0 + 0.2, RH]} /></mesh>
      {/* 幅木 */}
      <mesh position={[RX0 - 0.06, 0.05, 0]} material={mat(C.woodDark)} userData={{lintSkip: true}}><boxGeometry args={[0.04, 0.1, RZ1 - RZ0]} /></mesh>
      <mesh position={[RX1 + 0.06, 0.05, 0]} material={mat(C.woodDark)} userData={{lintSkip: true}}><boxGeometry args={[0.04, 0.1, RZ1 - RZ0]} /></mesh>
      {/* ラグ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.9, 0.006, -0.9]} material={mat(C.rug, 1)} userData={{lintSkip: true}}><circleGeometry args={[1.35, 40]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.9, 0.007, -0.9]} material={mat('#d9c4a0', 1)} userData={{lintSkip: true}}><ringGeometry args={[1.12, 1.2, 40]} /></mesh>
      {/* 机 */}
      <group position={[DESK.x, 0, DESK.z]}>
        <Blob at={[0, 0, 0]} w={DESK.w + 0.2} d={DESK.d + 0.2} round={false} o={0.22} />
        <mesh geometry={rgeo(DESK.w, 0.05, DESK.d, 0.02)} position={[0, DESK.h - 0.025, 0]} material={mat(C.wood, 0.8)} name="desk" />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} position={[a * (DESK.w / 2 - 0.06), (DESK.h - 0.05) / 2, b * (DESK.d / 2 - 0.06)]} material={mat(C.woodDark)} userData={{lintSkip: true}}><cylinderGeometry args={[0.03, 0.025, DESK.h - 0.05, 10]} /></mesh>)}
      </group>
      {/* 机の上：マグ・本の山・眼鏡・メモ */}
      <Mug at={[1.45, DESK_TOP, -1.45]} t={s.t} steam={1 - night * 0.7} />
      <group position={[1.55, DESK_TOP, -1.85]}>
        {[0, 1, 2].map((i) => <mesh key={i} geometry={rgeo(0.26 - i * 0.02, 0.045, 0.19, 0.008)} position={[0, 0.0225 + i * 0.046, 0]} rotation={[0, i * 0.15 - 0.1, 0]} material={mat(['#6f8f6c', '#b5654c', '#efe2c8'][i], 0.9)} name={i === 0 ? 'bookPile' : undefined} userData={i ? {lintSkip: true} : {}} />)}
      </group>
      {/* 台所（西の壁）：カウンター・トースター・冷蔵庫・やかん */}
      <group position={[RX0 + 0.35, 0, -0.2]}>
        <Blob at={[0, 0, 0]} w={0.7} d={2.4} round={false} o={0.2} />
        <RB w={0.62} h={0.88} d={2.2} r={0.02} c="#efe2c8" name="counter-cab" />
        <mesh geometry={rgeo(0.66, 0.04, 2.24, 0.01)} position={[0, 0.9, 0]} material={mat(C.woodLight, 0.7)} userData={{lintSkip: true}} />
        {[-0.7, 0, 0.7].map((z) => <mesh key={z} position={[0.312, 0.45, z]} rotation={[0, Math.PI / 2, 0]} material={mat('#e2d4ba', 0.8)} userData={{lintSkip: true}}><planeGeometry args={[0.6, 0.7]} /></mesh>)}
        <Toaster at={[0.02, 0.92, 0.55]} rotY={Math.PI / 2} pop={s.toast} />
        <group position={[0.02, 0.92, -0.45]}>
          <Blob at={[0, 0, 0]} w={0.22} d={0.22} />
          <mesh position={[0, 0.09, 0]} material={mat('#c8b07a', 0.5)} name="kettle"><sphereGeometry args={[0.1, 18, 12]} /></mesh>
        </group>
        {/* 吊り棚の皿 */}
        <mesh position={[-0.12, 1.7, 0]} material={mat(C.woodLight)} userData={{lintSkip: true}}><boxGeometry args={[0.36, 0.04, 1.8]} /></mesh>
        {[-0.6, -0.3, 0.0, 0.3, 0.6].map((z, i) => <mesh key={z} position={[-0.12, 1.83, z]} rotation={[0, Math.PI / 2, 0]} material={mat(['#f3f0e6', '#9ec7e0', '#f2d06a', '#f3f0e6', '#c8714f'][i])} userData={{lintSkip: true}}><cylinderGeometry args={[0.1, 0.1, 0.03, 16]} /></mesh>)}
      </group>
      <Fridge at={[RX0 + 0.42, 0, -2.0]} open={s.fridge} />
      {/* 家族写真（窓の左）と回数の札 */}
      <Frame at={[-0.55, 1.75, RZ0 + 0.02]} w={0.36} h={0.28} k={0} />
      <Frame at={[-0.95, 1.45, RZ0 + 0.02]} w={0.26} h={0.2} k={1} />
      <Frame at={[-0.5, 1.32, RZ0 + 0.02]} w={0.24} h={0.18} k={2} />
      <Counter at={[-1.65, 1.78, RZ0 + 0.03]} n={s.counter} flip={s.counterFlip} />
      {/* 窓・カーテン */}
      <Casement open={s.winOpen} />
      <Curtain x={WIN.x - WIN.w / 2 - 0.1} t={s.t} side={-1} open={s.curtainOpen} />
      <Curtain x={WIN.x + WIN.w / 2 + 0.1} t={s.t} side={1} open={s.curtainOpen} />
      {/* 植物・本棚・椅子 */}
      <Plant at={[2.65, 0, -2.05]} s={1.5} t={s.t} />
      <Shelf at={[RX1 - 0.2, 0, -0.95]} rotY={-Math.PI / 2} />
      <group position={[0.9, 0, -0.75]}>
        <Blob at={[0, 0, 0]} w={0.55} d={0.55} round={false} o={0.2} />
        <mesh geometry={rgeo(0.46, 0.05, 0.44, 0.02)} position={[0, 0.45, 0]} material={mat(C.woodLight)} name="chair" />
        {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <mesh key={i} position={[a * 0.19, 0.215, b * 0.18]} material={mat(C.woodDark)} userData={{lintSkip: true}}><cylinderGeometry args={[0.02, 0.02, 0.43, 8]} /></mesh>)}
        <mesh geometry={rgeo(0.46, 0.4, 0.04, 0.02)} position={[0, 0.72, 0.2]} material={mat(C.woodLight)} userData={{lintSkip: true}} />
      </group>
      {/* 天井の灯り（夜に点る） */}
      <group position={[0.6, RH - 0.5, -0.6]}>
        <mesh position={[0, 0.25, 0]} material={mat('#8a7a6a')} userData={{lintSkip: true}}><cylinderGeometry args={[0.006, 0.006, 0.5, 4]} /></mesh>
        <mesh material={s.lamp > 0.3 ? emat('#ffe2a8', 0.6 + 0.6 * s.lamp) : mat('#f3e6cf', 0.8)} userData={{lintSkip: true}}><sphereGeometry args={[0.16, 18, 10, 0, 6.283, 0, Math.PI * 0.62]} /></mesh>
        {s.lamp > 0.01 && <pointLight intensity={2.2 * s.lamp} distance={7} decay={1.6} color="#ffd7a0" />}
      </group>
      {/* 窓から差す光だまり（床） */}
      <mesh rotation={[-Math.PI / 2, 0, -0.25]} position={[WIN.x + 0.3, 0.01, RZ0 + 1.3]} userData={{lintSkip: true, shadow: true}} renderOrder={1}>
        <planeGeometry args={[WIN.w * 1.1, 1.6]} />
        <meshBasicMaterial color="#fff2d0" transparent opacity={0.22 * (1 - night) * (1 - (s.rearrange ?? 0) * 0)} depthWrite={false} />
      </mesh>
      {/* 家の外側（殻）。外から見たときの壁と屋根 */}
      <HouseShell />
      {children}
    </group>
  );
};
// 外から見たわが家：北の壁の外面と屋根、東西の外壁
const HouseShell: React.FC = () => {
  const wx0 = WIN.x - WIN.w / 2, wx1 = WIN.x + WIN.w / 2, T = 0.02, z = RZ0 - 0.17;
  const m = mat('#f3e6cf', 0.95);
  return (
    <group>
      <mesh position={[(RX0 - 0.2 + wx0) / 2, 1.6, z]} material={m} userData={{lintSkip: true}}><boxGeometry args={[wx0 - RX0 + 0.2, 3.2, T]} /></mesh>
      <mesh position={[(wx1 + RX1 + 0.2) / 2, 1.6, z]} material={m} userData={{lintSkip: true}}><boxGeometry args={[RX1 - wx1 + 0.2, 3.2, T]} /></mesh>
      <mesh position={[WIN.x, WIN.y0 / 2, z]} material={m} userData={{lintSkip: true}}><boxGeometry args={[WIN.w, WIN.y0, T]} /></mesh>
      <mesh position={[WIN.x, (WIN.y1 + 3.2) / 2, z]} material={m} userData={{lintSkip: true}}><boxGeometry args={[WIN.w, 3.2 - WIN.y1, T]} /></mesh>
      {/* 東・西・南の外壁 */}
      <mesh position={[RX0 - 0.2, 1.6, 0]} material={m} userData={{lintSkip: true}}><boxGeometry args={[0.04, 3.2, RZ1 - RZ0 + 0.36]} /></mesh>
      <mesh position={[RX1 + 0.2, 1.6, 0]} material={m} userData={{lintSkip: true}}><boxGeometry args={[0.04, 3.2, RZ1 - RZ0 + 0.36]} /></mesh>
      <mesh position={[0, 1.6, RZ1 + 0.17]} material={m} userData={{lintSkip: true}}><boxGeometry args={[RX1 - RX0 + 0.44, 3.2, 0.04]} /></mesh>
      {/* 南の窓と玄関（外から見える） */}
      <mesh position={[-1.4, 1.6, RZ1 + 0.2]} material={mat('#7d93a6', 0.4)} userData={{lintSkip: true}}><planeGeometry args={[1.2, 0.9]} /></mesh>
      <mesh position={[1.6, 1.0, RZ1 + 0.2]} material={mat(C.woodDark, 0.8)} userData={{lintSkip: true}}><planeGeometry args={[0.9, 2.0]} /></mesh>
      {/* 天井裏の板と切妻の屋根 */}
      <mesh position={[0, 3.21, 0]} material={m} userData={{lintSkip: true}}><boxGeometry args={[RX1 - RX0 + 0.44, 0.04, RZ1 - RZ0 + 0.36]} /></mesh>
      <mesh position={[0, 3.2, 0]} scale={[7.2, 1.6, 6.0]} geometry={prism} material={mat('#b5654c', 0.9)} userData={{lintSkip: true}} />
      {/* 窓の外の花台 */}
      <mesh position={[WIN.x, WIN.y0 - 0.12, z - 0.16]} material={mat(C.woodDark)} userData={{lintSkip: true}}><boxGeometry args={[WIN.w + 0.2, 0.18, 0.28]} /></mesh>
      {[-0.5, -0.15, 0.2, 0.55].map((x, i) => <mesh key={i} position={[WIN.x + x, WIN.y0 + 0.02, z - 0.16]} material={mat(['#e0604a', '#f2d06a', '#f2a6a0', '#e0604a'][i])} userData={{lintSkip: true}}><sphereGeometry args={[0.07, 8, 6]} /></mesh>)}
    </group>
  );
};

// わが家の庭（北側）：洗濯ひも・自転車・郵便受け・塀・猫の影
export {Silhouette};
