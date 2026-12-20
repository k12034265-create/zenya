// 「ありがとう」の回（暮らし編 2026-12-20）の部品。素材は木・紙・粘土のマットな質感にそろえる。
// 影は毎コマ計算せず、物の下に形を決めたぼかし影（Shade）を置く。光は右上手前（朝）から。
// 人は手元・袖・影だけ（顔と髪は出さない）。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {ZSANS} from '../../zfonts';
import {Shade} from '../../SoftKit';

export type V3 = [number, number, number];
export const cl = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const sm = (x: number) => { const c = cl(x); return c * c * (3 - 2 * c); };
export const ip = (t: number, a: number[], b: number[]) => {
  if (t <= a[0]) return b[0];
  for (let i = 1; i < a.length; i++) if (t <= a[i]) return b[i - 1] + ((b[i] - b[i - 1]) * (t - a[i - 1])) / (a[i] - a[i - 1]);
  return b[b.length - 1];
};
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---- 色（温かい木・紙・粘土） ----
export const C = {
  floor: '#c99a6b', floorDark: '#a87a50', wall: '#f1e2c8', wallWarm: '#ead2ae', trim: '#b98a5e',
  wood: '#c8925a', woodLight: '#e2bb86', woodDark: '#8c5f3a', paper: '#fbf6ea', cream: '#f6ecd6',
  sage: '#8fae8a', sageDark: '#6f8f6c', rug: '#efe2c9', terracotta: '#c8714f', mustard: '#e0b04a',
  skin: '#e3b48f', sleeve: '#5b7fa6', sleeve2: '#b5654c', sleeve3: '#6e8a5a', sleeve4: '#8a6fa0', sleeve5: '#d39a3c',
  roofs: ['#b5654c', '#7a8fa6', '#8a6a52', '#c98a4a', '#6f8f6c', '#9a5a5a'],
  walls: ['#f3e6cf', '#ead8bd', '#f6eee0', '#e9d2b4', '#efe0c4', '#dfe6e2'],
  grass: '#9fbf7a', grassDark: '#86a866', road: '#b9ab98', ink: '#3a2c22', glass: '#cfe6f2',
  lamp: '#ffd27a', night: '#1d2440',
};

// ---- 材質（同じ色は1つを使い回す） ----
const mats = new Map<string, THREE.Material>();
export const mat = (c: string, r = 0.92) => {
  const k = c + r;
  if (!mats.has(k)) mats.set(k, new THREE.MeshStandardMaterial({color: c, roughness: r, metalness: 0}));
  return mats.get(k)!;
};
export const emat = (c: string, k = 1) => {
  const key = 'e' + c + k;
  if (!mats.has(key)) mats.set(key, new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(k), toneMapped: false}));
  return mats.get(key)!;
};
const geos = new Map<string, THREE.BufferGeometry>();
export const rgeo = (w: number, h: number, d: number, r: number) => {
  const k = [w, h, d, r].join(',');
  if (!geos.has(k)) geos.set(k, new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2, h / 2, d / 2)));
  return geos.get(k)!;
};

// ---- 文字・模様のテクスチャ（一度だけ描く） ----
const texs: Record<string, THREE.Texture> = {};
export const ctex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  if (texs[key]) return texs[key];
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texs[key] = t;
  return t;
};
export const font = (wt: number, px: number) => `${wt} ${px}px ${ZSANS}`;
// 紙に文字（中央寄せ、複数行は \n）
export const paperTex = (key: string, text: string, o: {w?: number; h?: number; bg?: string; fg?: string; px?: number; wt?: number; border?: string} = {}) =>
  ctex('p-' + key, o.w ?? 512, o.h ?? 256, (g) => {
    const W = o.w ?? 512, H = o.h ?? 256;
    g.fillStyle = o.bg ?? C.paper; g.fillRect(0, 0, W, H);
    if (o.border) { g.strokeStyle = o.border; g.lineWidth = 10; g.strokeRect(5, 5, W - 10, H - 10); }
    g.fillStyle = o.fg ?? C.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
    const ls = text.split('\n'); const px = o.px ?? 72;
    g.font = font(o.wt ?? 800, px);
    ls.forEach((l, i) => g.fillText(l, W / 2, H / 2 + (i - (ls.length - 1) / 2) * px * 1.25));
  });

// ---- 基本の形 ----
// 角丸の箱（at は底の中心）
export const RB: React.FC<{w: number; h: number; d: number; r?: number; at?: V3; c: string; rot?: V3; shadow?: boolean; rough?: number; name?: string; skip?: boolean}> = ({w, h, d, r = 0.02, at = [0, 0, 0], c, rot = [0, 0, 0], shadow = false, rough, name, skip}) => (
  <group position={at} rotation={rot}>
    {shadow && <Shade w={w * 1.05} d={d * 1.05} at={[0, 0, 0]} h={h} o={0.26} />}
    <mesh geometry={rgeo(w, h, d, r)} position={[0, h / 2, 0]} material={mat(c, rough)} name={name} userData={skip ? {lintSkip: true} : {}} />
  </group>
);
// 置いた物の下の影（浮いた物にも使える）
export const Blob: React.FC<{at: V3; w: number; d: number; o?: number; round?: boolean}> = ({at, w, d, o = 0.25, round = true}) => <Shade w={w} d={d} at={at} h={0.05} o={o} round={round} />;

// ---- ありがとうのブロック（淡い木に焼き印） ----
export const BW = 0.26, BH = 0.12, BD = 0.12;
const blockFace = () =>
  ctex('block-face', 512, 236, (g) => {
    g.fillStyle = '#e8c999'; g.fillRect(0, 0, 512, 236);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(150,100,55,${0.05 + rnd(i) * 0.08})`; g.lineWidth = 2 + rnd(i + 9) * 3; g.beginPath(); const y = rnd(i + 3) * 236; g.moveTo(0, y); g.bezierCurveTo(170, y + 8, 340, y - 8, 512, y + 4); g.stroke(); }
    g.fillStyle = '#6d4426'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(900, 92);
    g.fillText('ありがとう', 256, 124);
  });
const blockMats = () => {
  const side = mat('#e3c18f', 0.9);
  const face = new THREE.MeshStandardMaterial({map: blockFace(), roughness: 0.9});
  return [side, side, mat('#ecd0a2', 0.9), side, face, face];
};
let BM: THREE.Material[] | null = null;
const bgeo = new THREE.BoxGeometry(BW, BH, BD);
export const Block: React.FC<{at: V3; rot?: V3; s?: number; name?: string; float?: boolean}> = ({at, rot = [0, 0, 0], s = 1, name, float}) => {
  if (!BM) BM = blockMats();
  return <mesh geometry={bgeo} material={BM} position={[at[0], at[1] + (BH * s) / 2, at[2]]} rotation={rot} scale={s} name={name ?? 'block'} userData={float ? {lintSkip: true} : {}} />;
};

// ---- 手（袖・手のひら・指。顔と髪は出さない） ----
// pose: type=打つ, hold=物を持つ, reach=伸ばす, flat=置く。k は打つ動きの時刻
export const Hand: React.FC<{at: V3; rot?: V3; s?: number; sleeve?: string; pose?: 'type' | 'hold' | 'reach' | 'flat'; k?: number; left?: boolean; cuff?: string}> = ({at, rot = [0, 0, 0], s = 1, sleeve = C.sleeve, pose = 'flat', k = 0, left, cuff}) => {
  const F = [[-0.028, 0.072], [-0.009, 0.082], [0.01, 0.078], [0.028, 0.064]];
  const curl = pose === 'hold' ? 0.9 : pose === 'type' ? 0.35 : 0.15;
  const sx = left ? -1 : 1;
  return (
    <group position={at} rotation={rot} scale={[s * sx, s, s]} userData={{lintSkip: true}}>
      {/* 袖 */}
      <mesh position={[0, 0.02, -0.2]} rotation={[Math.PI / 2 + 0.08, 0, 0]} material={mat(sleeve, 0.95)} userData={{lintSkip: true}}><cylinderGeometry args={[0.05, 0.062, 0.3, 18]} /></mesh>
      <mesh position={[0, 0.012, -0.05]} rotation={[Math.PI / 2 + 0.08, 0, 0]} material={mat(cuff ?? sleeve, 0.95)} userData={{lintSkip: true}}><cylinderGeometry args={[0.052, 0.052, 0.03, 18]} /></mesh>
      {/* 手のひら */}
      <mesh geometry={rgeo(0.082, 0.03, 0.088, 0.014)} position={[0, 0, 0.02]} material={mat(C.skin, 0.75)} userData={{lintSkip: true}} />
      {F.map(([x, L], i) => {
        const tap = pose === 'type' ? Math.max(0, Math.sin(k * 11 + i * 1.9)) * 0.35 : 0;
        return (
          <group key={i} position={[x, 0, 0.062]} rotation={[curl + tap, 0, 0]}>
            <mesh position={[0, 0, L / 2]} rotation={[Math.PI / 2, 0, 0]} material={mat(C.skin, 0.75)} userData={{lintSkip: true}}><capsuleGeometry args={[0.0105, L * 0.75, 4, 8]} /></mesh>
          </group>
        );
      })}
      <group position={[-0.045, -0.004, 0.02]} rotation={[0.2, -0.7 + (pose === 'hold' ? 0.5 : 0), 0]}>
        <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={mat(C.skin, 0.75)} userData={{lintSkip: true}}><capsuleGeometry args={[0.012, 0.035, 4, 8]} /></mesh>
      </group>
    </group>
  );
};

// ---- スマホ（画面は会話の吹き出し） ----
export type Bubble = {me: boolean; text: string; tone?: 'soft' | 'rough' | 'star'};
export const chatTex = (key: string, bubbles: Bubble[], o: {dark?: boolean} = {}) =>
  ctex('chat-' + key, 360, 720, (g) => {
    g.fillStyle = o.dark ? '#1f2633' : '#f7f3ea'; g.fillRect(0, 0, 360, 720);
    g.fillStyle = o.dark ? '#2b3446' : '#e9e1d0'; g.fillRect(0, 0, 360, 64);
    g.fillStyle = '#7a8aa0'; g.beginPath(); g.arc(40, 32, 14, 0, 7); g.fill();
    let y = 96;
    for (const b of bubbles) {
      g.font = font(800, 26);
      const lines = wrap(g, b.text, 230);
      const h = lines.length * 34 + 22;
      const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 34;
      const x = b.me ? 340 - w : 20;
      g.fillStyle = b.me ? '#f2b45a' : b.tone === 'rough' ? '#c9b8b0' : '#ffffff';
      roundRect(g, x, y, w, h, 18); g.fill();
      if (b.tone === 'star') { g.fillStyle = '#e0a020'; g.font = font(900, 30); g.fillText('★', x + w - 22, y + 2); g.font = font(800, 26); }
      g.fillStyle = '#2d241c';
      lines.forEach((l, i) => g.fillText(l, x + 17, y + 38 + i * 34));
      y += h + 18;
    }
  });
const wrap = (g: CanvasRenderingContext2D, s: string, w: number) => {
  const out: string[] = []; let cur = '';
  for (const ch of s) { if (g.measureText(cur + ch).width > w) { out.push(cur); cur = ch; } else cur += ch; }
  if (cur) out.push(cur);
  return out;
};
export const roundRect = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
};
export const Phone: React.FC<{at: V3; rot?: V3; tex: THREE.Texture; s?: number; glow?: number; held?: boolean}> = ({at, rot = [-Math.PI / 2, 0, 0], tex, s = 1, glow = 1, held}) => (
  <group position={at} rotation={rot} scale={s}>
    {/* held：手に持っている（下に支えが無いのが正しい）ので浮きの検査から外す */}
    <mesh geometry={rgeo(0.082, 0.16, 0.009, 0.012)} material={mat('#2a2f38', 0.5)} userData={held ? {lintSkip: true} : {}} />
    <mesh position={[0, 0, 0.0052]} userData={held ? {lintSkip: true} : {}}><planeGeometry args={[0.072, 0.146]} /><meshBasicMaterial map={tex} color={new THREE.Color(glow, glow, glow)} toneMapped={false} /></mesh>
  </group>
);

// ---- 湯気（マグの上で上る） ----
const steamTex = () => ctex('steam', 128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
export const Steam: React.FC<{at: V3; t: number; s?: number; o?: number}> = ({at, t, s = 1, o = 1}) => (
  <group position={at}>
    {[0, 1, 2, 3, 4].map((i) => {
      const ph = (t * 0.45 + i / 5) % 1;
      return (
        <sprite key={i} position={[Math.sin(t * 1.3 + i * 2) * 0.02 * s, ph * 0.28 * s, 0]} scale={[0.09 * s * (0.6 + ph), 0.12 * s * (0.6 + ph), 1]} userData={{lintSkip: true}}>
          <spriteMaterial map={steamTex()} transparent opacity={0.5 * o * Math.sin(Math.PI * ph)} depthWrite={false} />
        </sprite>
      );
    })}
  </group>
);
export const Mug: React.FC<{at: V3; c?: string; t: number; steam?: number}> = ({at, c = C.terracotta, t, steam = 1}) => (
  <group position={at}>
    <Blob at={[0, 0, 0]} w={0.11} d={0.11} o={0.3} />
    <mesh position={[0, 0.045, 0]} material={mat(c, 0.85)} name="mug"><cylinderGeometry args={[0.042, 0.038, 0.09, 20]} /></mesh>
    <mesh position={[0, 0.088, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#6b4330', 0.6)} userData={{lintSkip: true}}><circleGeometry args={[0.036, 20]} /></mesh>
    <mesh position={[0.046, 0.048, 0]} rotation={[0, 0, Math.PI / 2]} material={mat(c, 0.85)} userData={{lintSkip: true}}><torusGeometry args={[0.022, 0.007, 8, 16, Math.PI]} /></mesh>
    {steam > 0 && <Steam at={[0, 0.1, 0]} t={t} o={steam} />}
  </group>
);

// ---- トースター（パンが跳ねる） ----
export const Toaster: React.FC<{at: V3; rotY?: number; pop: number}> = ({at, rotY = 0, pop}) => {
  const up = Math.sin(Math.PI * cl(pop)) * 0.09 + (pop >= 1 ? 0.05 : 0) * cl(pop);
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <Blob at={[0, 0, 0]} w={0.3} d={0.2} o={0.3} round={false} />
      <mesh geometry={rgeo(0.26, 0.17, 0.16, 0.05)} position={[0, 0.085, 0]} material={mat('#d9c6a8', 0.6)} name="toaster" />
      <mesh geometry={rgeo(0.03, 0.03, 0.02, 0.008)} position={[0.13, 0.12 - 0.06 * (1 - cl(pop * 4)), 0]} material={mat('#5a4a3a', 0.6)} userData={{lintSkip: true}} />
      {[-0.04, 0.04].map((x, i) => (
        <mesh key={i} geometry={rgeo(0.012, 0.11, 0.1, 0.01)} position={[x, 0.15 + up, 0]} material={mat('#d49b5a', 0.95)} userData={{lintSkip: true}} />
      ))}
    </group>
  );
};

// ---- 観葉植物 ----
export const Plant: React.FC<{at: V3; s?: number; t: number}> = ({at, s = 1, t}) => (
  <group position={at} scale={s}>
    <Blob at={[0, 0, 0]} w={0.36} d={0.36} o={0.3} />
    <mesh position={[0, 0.13, 0]} material={mat(C.terracotta, 0.9)} name="pot"><cylinderGeometry args={[0.13, 0.1, 0.26, 18]} /></mesh>
    {Array.from({length: 9}, (_, i) => {
      const a = i * 2.4, r = 0.06 + (i % 3) * 0.03;
      const sw = Math.sin(t * 0.9 + i) * 0.04;
      return (
        <mesh key={i} position={[Math.cos(a) * r, 0.36 + (i % 4) * 0.07, Math.sin(a) * r]} rotation={[Math.sin(a) * 0.6 + sw, a, Math.cos(a) * 0.6]} scale={[1, 1.6, 0.35]} material={mat(i % 2 ? C.sageDark : '#7fa06a', 0.9)} userData={{lintSkip: true}}>
          <sphereGeometry args={[0.07, 10, 8]} />
        </mesh>
      );
    })}
  </group>
);

// ---- アカツキ（ガラスの球と細い輪）用の台 ----
export const Stand: React.FC<{at: V3}> = ({at}) => (
  <group position={at}>
    <Blob at={[0, 0, 0]} w={0.16} d={0.16} o={0.3} />
    <mesh position={[0, 0.012, 0]} material={mat(C.woodDark, 0.7)} name="stand"><cylinderGeometry args={[0.06, 0.07, 0.024, 24]} /></mesh>
  </group>
);

// ---- 鳥（2枚の羽が羽ばたく） ----
export const Bird: React.FC<{at: V3; t: number; heading?: number; s?: number; c?: string}> = ({at, t, heading = 0, s = 1, c = '#4a4038'}) => {
  const fl = Math.sin(t * 14) * 0.7;
  return (
    <group position={at} rotation={[0, heading, 0]} scale={s} userData={{lintSkip: true}}>
      <mesh material={mat(c)} scale={[0.5, 0.45, 1]} userData={{lintSkip: true}}><sphereGeometry args={[0.12, 10, 8]} /></mesh>
      {[-1, 1].map((q) => (
        <group key={q} rotation={[0, 0, q * fl]}>
          <mesh position={[q * 0.16, 0, 0]} scale={[1, 0.15, 0.5]} material={mat(c)} userData={{lintSkip: true}}><sphereGeometry args={[0.14, 8, 6]} /></mesh>
        </group>
      ))}
    </group>
  );
};

// ---- 平らな影（人・猫）。地面に寝かせた黒い形 ----
const silTex = (kind: 'person' | 'cat' | 'bike', ph: number) =>
  ctex('sil-' + kind + Math.round(ph * 4), 256, 512, (g) => {
    g.fillStyle = 'rgba(30,24,30,1)';
    if (kind === 'person') {
      g.beginPath(); g.ellipse(128, 70, 34, 40, 0, 0, 7); g.fill();
      roundRect(g, 84, 112, 88, 190, 36); g.fill();
      const s = Math.sin(ph * Math.PI * 2) * 30;
      g.save(); g.translate(112, 290); g.rotate((s * Math.PI) / 180 / 2); roundRect(g, -16, 0, 32, 200, 14); g.fill(); g.restore();
      g.save(); g.translate(144, 290); g.rotate((-s * Math.PI) / 180 / 2); roundRect(g, -16, 0, 32, 200, 14); g.fill(); g.restore();
    } else if (kind === 'cat') {
      g.beginPath(); g.ellipse(128, 300, 60, 110, 0, 0, 7); g.fill();
      g.beginPath(); g.ellipse(128, 160, 46, 44, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(92, 140); g.lineTo(100, 90); g.lineTo(120, 128); g.fill();
      g.beginPath(); g.moveTo(164, 140); g.lineTo(156, 90); g.lineTo(136, 128); g.fill();
      g.lineWidth = 18; g.strokeStyle = 'rgba(30,24,30,1)'; g.beginPath(); g.moveTo(128, 400); g.quadraticCurveTo(200 + Math.sin(ph * 6.28) * 30, 450, 170, 500); g.stroke();
    }
  });
export const Silhouette: React.FC<{at: V3; rotY?: number; h?: number; kind?: 'person' | 'cat'; ph?: number; o?: number; wall?: boolean}> = ({at, rotY = 0, h = 1.7, kind = 'person', ph = 0, o = 0.32, wall}) => (
  <mesh position={at} rotation={wall ? [0, rotY, 0] : [-Math.PI / 2, 0, rotY]} userData={{lintSkip: true, shadow: true}} renderOrder={2}>
    <planeGeometry args={[h * 0.5, h]} />
    <meshBasicMaterial map={silTex(kind, ((ph % 1) + 1) % 1)} transparent opacity={o} depthWrite={false} />
  </mesh>
);

// ---- 雲（綿の塊、ゆっくり流れる） ----
export const Cloud: React.FC<{at: V3; s?: number; seed?: number; c?: string}> = ({at, s = 1, seed = 0, c = '#fffaf2'}) => (
  <group position={at} scale={s} userData={{lintSkip: true}}>
    {Array.from({length: 6}, (_, i) => (
      <mesh key={i} position={[(i - 2.5) * 1.1 + rnd(seed + i) * 0.6, Math.sin(i * 1.7) * 0.4 + 0.3 * rnd(seed + i + 9), rnd(seed + i * 3) * 0.8]} scale={1 + rnd(seed + i * 7) * 0.8} material={mat(c, 1)} userData={{lintSkip: true}}>
        <sphereGeometry args={[1, 12, 10]} />
      </mesh>
    ))}
  </group>
);

// ---- 文字の札（世界の中の木の板。条件札は2Dで小さく別に出す） ----
export const Sign: React.FC<{at: V3; rot?: V3; w: number; h: number; tex: THREE.Texture; frame?: string; name?: string}> = ({at, rot = [0, 0, 0], w, h, tex, frame = C.woodDark, name}) => (
  <group position={at} rotation={rot}>
    <mesh geometry={rgeo(w + 0.04, h + 0.04, 0.03, 0.012)} material={mat(frame, 0.8)} name={name ?? 'sign'} />
    <mesh position={[0, 0, 0.0155]}><planeGeometry args={[w, h]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>
  </group>
);
// 空中に浮かぶ数字（世界の中に立つ木の数字。カメラに正対）
export const useNumTex = (key: string, text: string, col = '#5a3a22', bg = 'rgba(0,0,0,0)', px = 220, w = 1024, h = 300) =>
  useMemo(() => ctex('num-' + key, w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(900, px);
    g.lineWidth = px * 0.16; g.strokeStyle = 'rgba(255,250,240,0.95)'; g.lineJoin = 'round'; g.strokeText(text, w / 2, h / 2 + 8);
    g.fillStyle = col; g.fillText(text, w / 2, h / 2 + 8);
  }), [key, text]);
