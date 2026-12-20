// 幾何の回の美術（2026-12-20）。一つの世界＝床が黒板の広場。
// まわりは木の板の縁・ベンチ・植木・街灯・高校生の勉強机（生活の小物）。奥にAIが自分で作った問題の紙の塔。
// 影は計算しない（並列書き出しでちらつく）→ DKit の Blob（形を決めたぼかし影）。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Tree, StreetLamp, Bench, Blob, Pot, woodTex} from '../../DKit';
import {Desk, Plant, Mug, PaperStack, DeskLamp, DESK_TOP} from '../../RoomKit';
import {canvasTex, rnd, V3} from '../wx/WX';

export const FLOOR_R = 9.2; // 黒板の床の半径
export const DECK_R = 12.5; // 木の縁の外側
// 図形：二等辺三角形 ABC（AB=AC）。D は BC の中点（AIが足す点）
export const A: V3 = [0, 0, -3.4];
export const B: V3 = [-3.3, 0, 2.3];
export const C: V3 = [3.3, 0, 2.3];
export const Dm: V3 = [0, 0, 2.3];
// AIの工房（自分で問題を作る場所）と、高校生の場所
export const SHOP: V3 = [6.0, 0, -1.6];
export const STU: V3 = [-5.4, 0, 1.4];
export const MINE: V3 = [-5.6, 0, 6.3]; // 結びで高校生が自分の図を描く所

const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);

// 黒板の床（濃い緑にうっすらチョークの消し跡）
const chalkTex = () =>
  canvasTex('geo-chalk', 1024, 1024, (g) => {
    g.fillStyle = '#24453b';
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 260; i++) {
      const x = rnd(i * 3.1) * 1024, y = rnd(i * 7.7) * 1024, r = 30 + rnd(i * 1.3) * 140;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, `rgba(220,235,225,${0.025 + rnd(i) * 0.035})`);
      gr.addColorStop(1, 'rgba(220,235,225,0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // 消し跡の筋
    g.strokeStyle = 'rgba(230,240,232,0.04)';
    for (let i = 0; i < 90; i++) {
      g.lineWidth = 10 + rnd(i * 5) * 30;
      g.beginPath();
      const x = rnd(i * 9) * 1024, y = rnd(i * 4) * 1024;
      g.moveTo(x, y);
      g.lineTo(x + 120 + rnd(i) * 200, y + (rnd(i * 2) - 0.5) * 60);
      g.stroke();
    }
  });

// 床に描くチョークの線（平らな帯）。y の重なりはずらしてちらつきを防ぐ
export const Chalk: React.FC<{a: V3; b: V3; w?: number; col?: string; k?: number; o?: number; y?: number; dash?: boolean}> = ({a, b, w = 0.07, col = '#f3f1e6', k = 1, o = 1, y = 0.012, dash}) => {
  if (k <= 0.001 || o <= 0.001) return null;
  const bx = a[0] + (b[0] - a[0]) * k, bz = a[2] + (b[2] - a[2]) * k;
  const len = Math.hypot(bx - a[0], bz - a[2]);
  const ang = Math.atan2(bz - a[2], bx - a[0]);
  const n = dash ? Math.max(1, Math.floor(len / 0.32)) : 1;
  return (
    <group position={[a[0], y, a[2]]} rotation={[0, -ang, 0]}>
      {Array.from({length: n}, (_, i) => {
        const seg = dash ? len / n : len;
        const L = dash ? seg * 0.55 : len;
        return (
          <mesh key={i} position={[seg * i + L / 2, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={2} userData={{lintSkip: true}}>
            <planeGeometry args={[L, w]} />
            <meshBasicMaterial color={col} transparent opacity={o} toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-3} />
          </mesh>
        );
      })}
    </group>
  );
};
// 床の点（チョークの丸）
export const Dot: React.FC<{p: V3; r?: number; col?: string; o?: number; y?: number}> = ({p, r = 0.13, col = '#f3f1e6', o = 1, y = 0.016}) =>
  o <= 0.001 ? null : (
    <mesh position={[p[0], y, p[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3} userData={{lintSkip: true}}>
      <circleGeometry args={[r, 32]} />
      <meshBasicMaterial color={col} transparent opacity={o} toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-4} />
    </mesh>
  );
// 床の文字（点の名前など）
export const FloorText: React.FC<{p: V3; text: string; s?: number; col?: string; o?: number; rot?: number}> = ({p, text, s = 0.6, col = '#f3f1e6', o = 1, rot = 0}) => {
  const tx = canvasTex('geo-ft-' + text + col, 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.font = '900 190px "Noto Sans JP", sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = col;
    g.fillText(text, 128, 136);
  });
  return o <= 0.001 ? null : (
    <mesh position={[p[0], 0.018, p[2]]} rotation={[-Math.PI / 2, 0, rot]} renderOrder={3} userData={{lintSkip: true}}>
      <planeGeometry args={[s, s]} />
      <meshBasicMaterial map={tx} transparent opacity={o} toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-4} />
    </mesh>
  );
};
// 角の弧（床の上）
export const Arc: React.FC<{c: V3; r: number; a0: number; a1: number; col?: string; o?: number; w?: number}> = ({c, r, a0, a1, col = '#ffc845', o = 1, w = 0.07}) =>
  o <= 0.001 ? null : (
    <mesh position={[c[0], 0.02, c[2]]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={3} userData={{lintSkip: true}}>
      <ringGeometry args={[r - w / 2, r + w / 2, 48, 1, a0, a1 - a0]} />
      <meshBasicMaterial color={col} transparent opacity={o} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-5} />
    </mesh>
  );
// 床に向けた角度（three の ring は x軸から反時計回り。床に寝かせると z が反転するので -z を使う）
export const angOf = (from: V3, to: V3) => Math.atan2(-(to[2] - from[2]), to[0] - from[0]);

// 等しい印（線の真ん中に短い横棒）
export const Tick: React.FC<{a: V3; b: V3; n?: number; col?: string; o?: number}> = ({a, b, n = 1, col = '#ffc845', o = 1}) => {
  if (o <= 0.001) return null;
  const mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2;
  const ang = Math.atan2(b[2] - a[2], b[0] - a[0]);
  return (
    <group position={[mx, 0.022, mz]} rotation={[0, -ang, 0]}>
      {Array.from({length: n}, (_, i) => (
        <mesh key={i} position={[(i - (n - 1) / 2) * 0.22, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={4} userData={{lintSkip: true}}>
          <planeGeometry args={[0.09, 0.62]} />
          <meshBasicMaterial color={col} transparent opacity={o} toneMapped={false} depthWrite={false} polygonOffset polygonOffsetFactor={-6} />
        </mesh>
      ))}
    </group>
  );
};

// 塗った三角形（床から少し浮かせ、flip で AD の軸のまわりに裏返す）
export const Tri: React.FC<{p: [V3, V3, V3]; col: string; o: number; y?: number}> = ({p, col, o, y = 0.03}) => {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([...p[0], ...p[1], ...p[2]], 3));
    g.computeVertexNormals();
    return g;
  }, [p.map((q) => q.join(',')).join('|')]);
  return o <= 0.001 ? null : (
    <mesh geometry={geo} position={[0, y, 0]} renderOrder={1} userData={{lintSkip: true}}>
      <meshBasicMaterial color={col} transparent opacity={o} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

// 紙の塔（AIが自分で作った問題の山）。grow 0..1 で伸びる。gold 0..1 で約9%の段が金色に光る
const PLAZA_TREE_A = [-1.25, 1.25, -2.2, 2.2, 0.0]; // Plaza の木と同じ角度
type TowerDef = {x: number; z: number; rot: number; h: number; w: number};
export const towers: TowerDef[] = (() => {
  const out: TowerDef[] = [];
  // 塔どうし・木と重ならないよう、置く前に距離を確かめる（幾何検査で塔の食い込みが出た 12/20）
  for (let i = 0; i < 34; i++) {
    const w = 1.0 + rnd(i * 11) * 0.5;
    for (let k = 0; k < 40; k++) {
      const a = -1.45 + (i / 33) * 2.9 + (rnd(i * 5 + k * 101) - 0.5) * (0.05 + k * 0.01);
      const R = DECK_R + 2.9 + rnd(i * 3 + k * 37) * (3.5 + k * 0.1);
      const x = Math.sin(a) * R, z = -Math.cos(a) * R;
      if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 0.9 * (o.w + w) + 0.25)) continue;
      if (PLAZA_TREE_A.some((ta) => Math.hypot(Math.sin(ta) * (DECK_R + 0.9) - x, -Math.cos(ta) * (DECK_R + 0.9) - z) < 1.9 + 0.9 * w)) continue; // 木の葉と重ねない
      out.push({x, z, rot: -a + (rnd(i) - 0.5) * 0.4, h: 3 + rnd(i * 7) * 7, w});
      break;
    }
  }
  return out;
})();
const sheetTex = () =>
  canvasTex('geo-sheet-side', 64, 512, (g) => {
    g.fillStyle = '#f6f1e4';
    g.fillRect(0, 0, 64, 512);
    for (let y = 0; y < 512; y += 6) {
      g.fillStyle = `rgba(150,130,100,${0.12 + 0.12 * rnd(y)})`;
      g.fillRect(0, y, 64, 1.2);
    }
  });
export const Towers: React.FC<{grow: number; gold: number}> = ({grow, gold}) => {
  const st = sheetTex();
  return (
    <group>
      {towers.map((T, i) => {
        const h = Math.max(0.25, T.h * (0.12 + 0.88 * grow));
        const tex = st.clone();
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, h / 4 / 1.2);
        tex.needsUpdate = true;
        const gy = h * (0.25 + 0.5 * rnd(i * 13)); // 金の段の高さ
        return (
          <group key={i} position={[T.x, 0, T.z]} rotation={[0, T.rot, 0]}>
            <Blob s={[T.w * 0.7, T.w * 0.85]} o={0.8} />
            {Array.from({length: 4}, (_, b) => {
              const bh = h / 4;
              const ox = (rnd(i * 17 + b) - 0.5) * 0.12, oz = (rnd(i * 19 + b) - 0.5) * 0.12, ry = (rnd(i * 23 + b) - 0.5) * 0.12;
              return (
                <mesh key={b} position={[ox, bh * b + bh / 2, oz]} rotation={[0, ry, 0]}>
                  <boxGeometry args={[T.w, bh * 0.985, T.w * 1.3]} />
                  <meshStandardMaterial map={tex} roughness={0.95} color="#fffdf6" emissive="#fff6e6" emissiveIntensity={0.12} />
                </mesh>
              );
            })}
            <mesh position={[0.04, h + 0.012, 0.03]} rotation={[0, 0.12, 0]}>
              <boxGeometry args={[T.w * 0.98, 0.02, T.w * 1.26]} />
              <meshStandardMaterial color="#fffaf0" roughness={0.9} />
            </mesh>
            {gold > 0.001 && (
              <mesh position={[0, gy, 0]}>
                <boxGeometry args={[T.w + 0.03, h * 0.09, T.w * 1.3 + 0.03]} />
                <meshStandardMaterial color="#ffd36a" emissive="#ffb320" emissiveIntensity={0.9 * gold} transparent opacity={gold} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
};

// 30枚の小さな黒板（30問）。図の奥に弧で並べる
export const EASELS: {p: V3; rot: number}[] = Array.from({length: 30}, (_, i) => {
  const a = -1.15 + (i / 29) * 2.3;
  const R = i % 2 ? 7.4 : 8.1;
  return {p: [Math.sin(a) * R, 0, -Math.cos(a) * R - 0.4], rot: -a};
});
const easelFaceTex = (i: number) =>
  canvasTex('geo-easel-' + i, 256, 192, (g) => {
    g.fillStyle = '#2c4f44';
    g.fillRect(0, 0, 256, 192);
    g.strokeStyle = 'rgba(240,240,230,0.85)';
    g.lineWidth = 4;
    // 問題ごとにちがう小さな図
    const cx = 128, cy = 100;
    g.beginPath();
    const n = 3 + (i % 3);
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2 + rnd(i) * 3;
      const r = 52 + 18 * rnd(i * 3 + k);
      const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8;
      k ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    if (i % 2) {
      g.beginPath();
      g.arc(cx, cy, 64, 0, Math.PI * 2);
      g.stroke();
    }
    g.fillStyle = 'rgba(240,240,230,0.9)';
    g.font = '800 26px "Noto Sans JP", sans-serif';
    g.fillText(String(i + 1), 12, 30);
  });
export const Easel: React.FC<{p: V3; rot: number; i: number; lit: number; prev: number; pop: number}> = ({p, rot, i, lit, prev, pop}) => (
  <group position={p} rotation={[0, rot, 0]}>
    <Blob s={[0.5, 0.35]} o={0.7} />
    {/* 脚 */}
    {[-0.36, 0.36].map((x) => (
      <mesh key={x} position={[x, 0.62, 0.06]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[0.05, 1.26, 0.05]} />
        <meshStandardMaterial color="#9a6c44" roughness={0.8} />
      </mesh>
    ))}
    <mesh position={[0, 0.6, -0.2]} rotation={[0.3, 0, 0]}>
      <boxGeometry args={[0.04, 1.2, 0.04]} />
      <meshStandardMaterial color="#9a6c44" roughness={0.8} />
    </mesh>
    <group position={[0, 1.05 + pop * 0.12, 0.13]} rotation={[-0.12, 0, 0]}>
      {/* 枠（解けたら金） */}
      <mesh position={[0, 0, -0.025]}>
        <boxGeometry args={[0.98, 0.76, 0.04]} />
        <meshStandardMaterial color={lit > 0.5 ? '#f2c14e' : '#b07a4c'} emissive={lit > 0.5 ? '#ffb020' : '#000000'} emissiveIntensity={0.55 * lit} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.0]}>
        <planeGeometry args={[0.86, 0.64]} />
        <meshStandardMaterial map={easelFaceTex(i)} roughness={0.9} emissive="#ffffff" emissiveMap={easelFaceTex(i)} emissiveIntensity={0.15 + 0.25 * lit} />
      </mesh>
    </group>
    {/* 前の方法で解けた10問の印（板の上の白い札） */}
    {prev > 0.001 && (
      <mesh position={[0, 1.62, 0.2]} rotation={[-0.12, 0, 0]} scale={0.6 + 0.4 * prev}>
        <boxGeometry args={[0.5, 0.2, 0.04]} />
        <meshStandardMaterial color="#f4f7fc" emissive="#ffffff" emissiveIntensity={0.35} transparent opacity={prev} />
      </mesh>
    )}
  </group>
);

// 広場：黒板の床・木の縁・ベンチ・植木・街灯・高校生の机（生活の小物）
export const Plaza: React.FC<{lamps: number}> = ({lamps}) => {
  const ch = chalkTex();
  const deck = useMemo(() => {
    const t = woodTex('#c8915e', '#a36f42', 10, 3).clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(8, 8);
    t.needsUpdate = true;
    return t;
  }, []);
  const lampPos = [-0.95, -0.66, 0.68, 0.95, 1.6, -1.6, 2.3, -2.3].map((a) => [Math.sin(a) * (FLOOR_R + 1.4), 0, -Math.cos(a) * (FLOOR_R + 1.4)] as V3);
  return (
    <group>
      {/* 外の芝と道 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} userData={{lintSkip: true}}>
        <circleGeometry args={[80, 64]} />
        <meshStandardMaterial color="#9bb27a" roughness={1} />
      </mesh>
      {/* 木の縁 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]} userData={{lintSkip: true}}>
        <ringGeometry args={[FLOOR_R - 0.05, DECK_R, 128]} />
        <meshStandardMaterial map={deck} roughness={0.85} />
      </mesh>
      {/* 黒板の床と、木の縁取り */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} userData={{lintSkip: true}}>
        <circleGeometry args={[FLOOR_R, 128]} />
        <meshStandardMaterial map={ch} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} renderOrder={1} userData={{lintSkip: true}}>
        <ringGeometry args={[FLOOR_R - 0.12, FLOOR_R + 0.04, 128]} />
        <meshStandardMaterial color="#8a5a34" roughness={0.7} polygonOffset polygonOffsetFactor={-1} />
      </mesh>
      {/* 縁のベンチ・植木・街灯 */}
      {[-0.65, 0.65, 1.95, -1.95, 2.75, -2.75].map((a, i) => (
        <Bench key={'b' + i} p={[Math.sin(a) * (FLOOR_R + 1.2), 0, -Math.cos(a) * (FLOOR_R + 1.2)]} rot={-a + Math.PI} s={1.2} />
      ))}
      {[-1.25, 1.25, -2.2, 2.2, 0.0].map((a, i) => (
        <Tree key={'t' + i} p={[Math.sin(a) * (DECK_R + 0.9), 0, -Math.cos(a) * (DECK_R + 0.9)]} s={2.2 + rnd(i * 4) * 0.8} kind={i % 3 === 2 ? 'pine' : 'round'} />
      ))}
      {[-0.15, 0.15, 1.45, -1.45, 2.5, -2.5].map((a, i) => (
        <Pot key={'p' + i} p={[Math.sin(a) * (FLOOR_R + 2.3), 0, -Math.cos(a) * (FLOOR_R + 2.3)]} s={1.6} />
      ))}
      {lampPos.map((p, i) => (
        <group key={'l' + i}>
          <StreetLamp p={p} rot={Math.atan2(-p[0], -p[2])} s={1.5} on={lamps > 0.5} />
          {lamps > 0.01 && <pointLight position={[p[0] * 0.95, 3.4, p[2] * 0.95]} intensity={3.2 * lamps} distance={7} decay={1.4} color="#ffcf8a" />}
        </group>
      ))}
      {/* 手前の層（各画角の手前に入る小物） */}
      <Pot p={[-8.3, 0, 3.0]} s={1.5} />
      <Bench p={[-2.6, 0, 9.6]} rot={0.3} s={1.2} />
      <Pot p={[7.9, 0, 4.4]} s={1.6} />
      <Pot p={[1.9, 0, 8.6]} s={1.4} />
      <ChalkBox p={[3.9, 0, 1.4]} rot={0.4} />
      <ChalkBox p={[-4.4, 0, 5.2]} rot={-0.3} />
      {/* 高校生の勉強机（縁の手前左）：本・マグ・スタンド・鉢植え・ノート */}
      <group position={[-7.6, 0, 6.4]} rotation={[0, 0.9, 0]}>
        <Blob s={[0.9, 0.55]} o={0.8} />
        <Desk at={[0, 0, 0]} w={1.4} d={0.7} top="#c48a58" leg="#7a5636" />
        <PaperStack at={[-0.35, DESK_TOP, 0.05]} n={6} seed={4} />
        <Mug at={[0.35, DESK_TOP, 0.15]} color="#e8a07a" />
        <DeskLamp at={[0.5, DESK_TOP, -0.2]} rotY={-2.4} on={lamps > 0.3} color="#3e6b5a" />
        <Plant at={[-0.58, DESK_TOP, -0.22]} s={0.7} seed={3} />
        <mesh position={[0.05, DESK_TOP + 0.012, 0.05]} rotation={[-Math.PI / 2, 0, 0.2]}>
          <boxGeometry args={[0.42, 0.3, 0.02]} />
          <meshStandardMaterial color="#f7f1e2" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
};

// 空のグラデーション（上ほど濃く、地平線は明るく）。ph の色を受けて大きな球の内側に貼る
export const SkyDome: React.FC<{top: string; bottom: string}> = ({top, bottom}) => {
  const tx = canvasTex('geo-sky-' + top + bottom, 4, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, top);
    gr.addColorStop(0.55, bottom);
    gr.addColorStop(1, bottom);
    g.fillStyle = gr;
    g.fillRect(0, 0, 4, 256);
  });
  return (
    <mesh userData={{lintSkip: true}} renderOrder={-10}>
      <sphereGeometry args={[90, 32, 16]} />
      <meshBasicMaterial map={tx} side={THREE.BackSide} fog={false} depthWrite={false} toneMapped={false} />
    </mesh>
  );
};

// 世界の中の看板（木の枠の黒板に、数字を描く）。draw で中身を描く
export const Sign: React.FC<{p: V3; rot: number; w: number; h: number; tex: THREE.Texture; glow?: number; post?: number}> = ({p, rot, w, h, tex, glow = 0, post = 1.6}) => (
  <group position={p} rotation={[0, rot, 0]}>
    <Blob s={[w * 0.4, 0.4]} o={0.8} />
    {[-w * 0.38, w * 0.38].map((x) => (
      <mesh key={x} position={[x, (post - 0.1) / 2, -0.04]}>
        <cylinderGeometry args={[0.07, 0.08, post - 0.1, 12]} />
        <meshStandardMaterial color="#8a5c38" roughness={0.85} />
      </mesh>
    ))}
    <group position={[0, post + h / 2, 0]}>
      <mesh position={[0, 0, -0.06]}>
        <boxGeometry args={[w + 0.2, h + 0.2, 0.1]} />
        <meshStandardMaterial color="#b07a4c" roughness={0.8} emissive="#ffb020" emissiveIntensity={0.4 * glow} />
      </mesh>
      <mesh position={[0, 0, 0.0]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} roughness={0.92} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.35} />
      </mesh>
    </group>
  </group>
);
// 看板の中身（黒板の緑にチョークの字）
export const signTex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) =>
  canvasTex('geo-sign-' + key, w, h, (g) => {
    g.fillStyle = '#2c4f44';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(230,240,232,0.05)';
    for (let i = 0; i < 40; i++) g.fillRect(rnd(i * 3) * w, rnd(i * 7) * h, 80 + rnd(i) * 160, 10 + rnd(i * 2) * 20);
    draw(g);
  });
// 手前の小物：チョークの箱と黒板消し
export const ChalkBox: React.FC<{p: V3; rot?: number}> = ({p, rot = 0}) => (
  <group position={p} rotation={[0, rot, 0]}>
    <Blob s={[0.32, 0.22]} o={0.8} />
    <mesh position={[0, 0.07, 0]}>
      <boxGeometry args={[0.5, 0.14, 0.32]} />
      <meshStandardMaterial color="#c99a68" roughness={0.85} />
    </mesh>
    {['#f6f2e6', '#f7d36b', '#f2a3b3', '#8cb4d9', '#f6f2e6'].map((c, i) => (
      <mesh key={i} position={[-0.16 + i * 0.08, 0.16, 0]} rotation={[Math.PI / 2, 0, 0.1 * i]}>
        <cylinderGeometry args={[0.022, 0.022, 0.26, 10]} />
        <meshStandardMaterial color={c} roughness={0.95} />
      </mesh>
    ))}
    <mesh position={[0.42, 0.05, 0.12]} rotation={[0, 0.5, 0]}>
      <boxGeometry args={[0.3, 0.1, 0.12]} />
      <meshStandardMaterial color="#5a6f8c" roughness={0.9} />
    </mesh>
  </group>
);
