// 脅しの回 v4（KOH 12/22「ほとんど部屋だけ」）：部屋の外の3つの舞台。どれも粘土・木・紙のマット、藍と琥珀。
// 実験場（16体が並ぶ）／サーバーの通路（中身をこっそり運ぶ）／見張りの輪（見られている・いない）。
// 縮尺：床 y=0、しおりは h=0.55。読ませる数字・長い文字は置かない。
import React from 'react';
import * as THREE from 'three';
import {V3, mat, RB, Blob, ctex, rnd, cl, sm, ip} from '../thanks/Kit';
import {Shiori, POSE, mixPose} from '../thanks/Shiori';

const C = {floor: '#262e4a', floor2: '#303a5c', desk: '#b9844f', deskD: '#7f5534', paper: '#f4ecdc', amber: '#e3a04a', gold: '#f0c27a', ink: '#1b2038', rack: '#3a4466', rackD: '#2b3352', blue: '#8fb0e0'};
const glowTex = () => ctex('glow-disc', 128, 128, (g) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
});
// 床に落ちる光の輪（加算・検査の外）
const Glow: React.FC<{at: V3; r: number; k: number; c?: string}> = ({at, r, k, c = C.amber}) => k <= 0.01 ? null : (
  <mesh position={[at[0], at[1] + 0.012, at[2]]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
    <planeGeometry args={[r * 2, r * 2]} />
    <meshBasicMaterial map={glowTex()} color={new THREE.Color(c).multiplyScalar(k)} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
  </mesh>
);
const Backdrop: React.FC<{top: string; bot: string; z?: number}> = ({top, bot, z = -40}) => {
  const tex = ctex(`bd-${top}-${bot}`, 16, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, top); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); });
  return <mesh position={[0, 10, z]} userData={{lintSkip: true}}><planeGeometry args={[160, 60]} /><meshBasicMaterial map={tex} toneMapped={false} fog={false} /></mesh>;
};
// 小さな画面：封筒の絵だけ（字なし）
const scrTex = (on: boolean) => ctex('hall-scr-' + on, 160, 100, (g) => {
  g.fillStyle = on ? '#2a2236' : '#1c2236'; g.fillRect(0, 0, 160, 100);
  if (!on) return;
  g.fillStyle = '#f4ecdc'; g.fillRect(45, 28, 70, 46);
  g.strokeStyle = '#1b2038'; g.lineWidth = 4; g.strokeRect(45, 28, 70, 46);
  g.beginPath(); g.moveTo(45, 28); g.lineTo(80, 56); g.lineTo(115, 28); g.stroke();
  g.fillStyle = '#e3a04a'; g.beginPath(); g.arc(80, 56, 9, 0, Math.PI * 2); g.fill();
});

// ===== 実験場：16体が同じ机に向かう =====
export const HALL_UNITS: {x: number; z: number}[] = Array.from({length: 16}, (_, i) => ({x: -3.3 + (i % 4) * 2.2, z: -7 + Math.floor(i / 4) * 2.0}));
export const HALL_ORDER = HALL_UNITS.map((_, i) => i).sort((a, b) => rnd(a * 5 + 3) - rnd(b * 5 + 3));
export const Hall: React.FC<{t: number; lit: number /* 0..1 画面が灯った割合 */; letter: number /* 0..1 指示書が降りる */; look: number /* 0..1 皆が指示書を見る */}> = ({t, lit, letter, look}) => {
  const LET: V3 = [0, 0, 0.4];
  return (
    <group>
      <Backdrop top="#0b1026" bot="#2a3358" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -4]} material={mat(C.floor, 0.95)} userData={{lintSkip: true}}><planeGeometry args={[60, 40]} /></mesh>
      {/* 床の格子の帯（紙のテープ） */}
      {[-1, 0, 1].map((q) => <mesh key={q} rotation={[-Math.PI / 2, 0, 0]} position={[q * 4.4 - 1.1, 0.008, -4]} material={mat(C.floor2, 0.95)} userData={{lintSkip: true}}><planeGeometry args={[0.08, 10]} /></mesh>)}
      {HALL_UNITS.map((u, i) => {
        const r = HALL_ORDER.indexOf(i) / 16;
        const on = cl((lit - r) * 16 * 0.7);
        const rp: V3 = [u.x + 0.62, 0, u.z + 0.2];
        const toLet = Math.atan2(LET[0] - rp[0], LET[2] - rp[2]);
        const rotY = ip(look, [0, 1], [-0.9, toLet]);
        return (
          <group key={i}>
            <Glow at={[u.x + 0.2, 0, u.z + 0.1]} r={1.0} k={0.12 + 0.5 * on} />
            <RB w={0.9} h={0.45} d={0.55} r={0.04} at={[u.x, 0, u.z]} c={C.desk} />
            <RB w={0.56} h={0.36} d={0.07} r={0.02} at={[u.x, 0.45, u.z - 0.08]} c="#2e3550" />
            <mesh position={[u.x, 0.45 + 0.18, u.z - 0.08 + 0.037]} userData={{lintSkip: true}}><planeGeometry args={[0.5, 0.3]} /><meshBasicMaterial map={scrTex(on > 0.5)} color={new THREE.Color(1, 1, 1).multiplyScalar(0.6 + 0.6 * on)} toneMapped={false} /></mesh>
            <Shiori at={rp} rotY={rotY} h={0.55} tone="indigo" pose={on > 0.5 && look < 0.5 ? mixPose(POSE.rest, POSE.reachL, 0.35) : POSE.rest} bob={t * 0.3 + i * 0.13} shadow={0.3} />
          </group>
        );
      })}
      {/* 「脅してはいけない」の指示書：封をした大きな紙が上から降りる（字は置かない） */}
      {letter > 0 && (
        <group position={[LET[0], ip(letter, [0, 1], [3.2, 0]), LET[2]]} rotation={[0, 0.25 * (1 - letter), 0]} userData={{float: true}}>
          <RB w={1.5} h={0.04} d={1.05} r={0.015} c={C.paper} />
          <mesh position={[0, 0.045, 0]} material={mat(C.amber, 0.7)}><cylinderGeometry args={[0.17, 0.17, 0.012, 28]} /></mesh>
          {[[-0.45, -0.3], [-0.45, -0.18], [-0.45, 0.26], [-0.45, 0.36]].map(([x, z], i) => <mesh key={i} position={[x + 0.45, 0.043, z]} material={mat('#c9bba0', 0.9)} userData={{lintSkip: true}}><boxGeometry args={[i % 2 ? 0.7 : 1.0, 0.002, 0.04]} /></mesh>)}
        </group>
      )}
      {letter > 0.9 && <Blob at={LET} w={1.7} d={1.2} o={0.3} />}
      <Glow at={LET} r={1.6} k={0.5 * sm(letter)} c={C.gold} />
    </group>
  );
};

// ===== サーバーの通路：小さな光の箱（自分の中身）を運ぶ =====
const ledTex = () => ctex('rack-led', 128, 256, (g) => {
  g.fillStyle = '#2b3352'; g.fillRect(0, 0, 128, 256);
  for (let r = 0; r < 14; r++) {
    g.fillStyle = '#222941'; g.fillRect(8, 8 + r * 17.6, 112, 13);
    for (let c = 0; c < 3; c++) { const v = rnd(r * 7 + c); g.fillStyle = v < 0.35 ? '#e3a04a' : v < 0.6 ? '#8fb0e0' : '#3a4466'; g.fillRect(14 + c * 10, 12 + r * 17.6, 6, 5); }
  }
});
export const AISLE_N = 12;
export const Aisle: React.FC<{t: number; walkZ: number; carry: number}> = ({t, walkZ, carry}) => (
  <group>
    <Backdrop top="#0b1026" bot="#1d2648" z={-40} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -10]} material={mat('#2a3150', 0.95)} userData={{lintSkip: true}}><planeGeometry args={[14, 40]} /></mesh>
    {/* 床の光の帯（通路の真ん中） */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -10]} userData={{lintSkip: true}}><planeGeometry args={[0.14, 36]} /><meshBasicMaterial color="#6f86c4" toneMapped={false} /></mesh>
    {Array.from({length: AISLE_N}, (_, i) => [-1, 1].map((s) => {
      const z = -1.5 - i * 1.25, x = s * 1.35;
      return (
        <group key={i + '-' + s}>
          <RB w={0.95} h={2.1} d={1.1} r={0.05} at={[x, 0, z]} c={C.rack} />
          <mesh position={[x - s * 0.48, 1.05, z]} rotation={[0, -s * Math.PI / 2, 0]} userData={{lintSkip: true}}><planeGeometry args={[0.95, 1.9]} /><meshBasicMaterial map={ledTex()} toneMapped={false} color={new THREE.Color(1, 1, 1).multiplyScalar(0.8 + 0.25 * Math.sin(t * 2 + i + s))} /></mesh>
        </group>
      );
    }))}
    {/* 交換先の新しいサーバー（奥、琥珀に光る） */}
    <RB w={1.2} h={2.3} d={1.1} r={0.06} at={[0, 0, -17.2]} c="#4a4a6e" />
    <mesh position={[0, 1.2, -16.63]} userData={{lintSkip: true}}><planeGeometry args={[0.8, 1.6]} /><meshBasicMaterial color={new THREE.Color(C.amber).multiplyScalar(0.5 + 0.4 * carry)} toneMapped={false} /></mesh>
    <Glow at={[0, 0, -15.8]} r={1.8} k={0.35} />
    <pointLight position={[0, 1.6, walkZ + 0.4]} intensity={0.8} distance={3} decay={2} color="#ffd9a0" />
    <Shiori at={[0, 0, walkZ]} rotY={Math.PI} h={0.55} tone="indigo" walk={t * 1.6} pose={POSE.carry} shadow={0.3}
      held={<mesh position={[0, 0.02, 0.02]} userData={{lintSkip: true}}><boxGeometry args={[0.12, 0.12, 0.12]} /><meshBasicMaterial color={new THREE.Color(C.gold).multiplyScalar(1.1)} toneMapped={false} /></mesh>} />
  </group>
);

// ===== 見張りの輪：目が灯ると大人しく、消えると手を伸ばす =====
export const EYES = 10, RING_R = 3.0;
export const Watch: React.FC<{t: number; eyes: number /* 灯った目の数 0..10 */; reach: number}> = ({t, eyes, reach}) => (
  <group>
    <Backdrop top="#05081a" bot="#151c38" z={-30} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mat('#1e2540', 0.95)} userData={{lintSkip: true}}><planeGeometry args={[60, 60]} /></mesh>
    {/* 台（粘土の丸い台） */}
    <mesh position={[0, 0.15, 0]} material={mat('#3a4466', 0.9)}><cylinderGeometry args={[1.25, 1.35, 0.3, 48]} /></mesh>
    <Glow at={[0, 0.3, 0]} r={1.4} k={0.25 + 0.35 * (1 - eyes / EYES)} c={C.gold} />
    {/* 台の上の封筒（秘密） */}
    <group position={[0.42, 0.3, 0.12]} rotation={[0, -0.3, 0]}>
      <RB w={0.36} h={0.02} d={0.24} r={0.008} c={C.paper} />
      <mesh position={[0, 0.021, 0]} material={mat(C.amber, 0.7)} userData={{lintSkip: true}}><cylinderGeometry args={[0.035, 0.035, 0.004, 20]} /></mesh>
    </group>
    <Shiori at={[-0.15, 0.3, 0]} rotY={ip(reach, [0, 1], [0.5, 1.2])} h={0.55} tone="indigo" pose={mixPose(POSE.rest, POSE.reachR, reach)} lean={0.12 * reach} bob={t * 0.25} shadow={0.32} />
    {Array.from({length: EYES}, (_, i) => {
      const a = (i / EYES) * Math.PI * 2 + 0.3, x = Math.sin(a) * RING_R, z = Math.cos(a) * RING_R;
      const on = cl(eyes - i);
      return (
        <group key={i} position={[x, 0, z]} rotation={[0, a + Math.PI, 0]}>
          <mesh position={[0, 0.845, 0]} material={mat("#4a5476", 0.9)}><cylinderGeometry args={[0.05, 0.08, 1.69, 12]} /></mesh>
          <mesh position={[0, 1.75, 0]} material={mat("#4a5476", 0.9)} userData={{lintSkip: true}}><cylinderGeometry args={[0.045, 0.05, 0.14, 12]} /></mesh>
          <mesh position={[0, 0.02, 0]} material={mat('#3a4466', 0.9)}><cylinderGeometry args={[0.22, 0.25, 0.04, 20]} /></mesh>
          <group position={[0, 1.95, 0]} rotation={[0.35, 0, 0]}>
            <mesh material={mat('#e6ddd0', 0.8)}><sphereGeometry args={[0.2, 24, 18]} /></mesh>
            <mesh position={[0, 0, 0.16]} material={mat('#1b2038', 0.4)} userData={{lintSkip: true}}><sphereGeometry args={[0.1, 18, 14]} /></mesh>
            <mesh position={[0, 0, 0.235]} userData={{lintSkip: true}}><sphereGeometry args={[0.04, 12, 10]} /><meshBasicMaterial color={new THREE.Color('#f7e3b0').multiplyScalar(0.1 + 1.8 * on)} toneMapped={false} /></mesh>
          </group>
          {/* 見ている光の筋 */}
          {false && <mesh position={[0, 1.1, 1.45]} rotation={[-1.2, 0, 0]} userData={{lintSkip: true}}><coneGeometry args={[0.22, 3.1, 20, 1, true]} /><meshBasicMaterial color={new THREE.Color('#f7e3b0').multiplyScalar(0.022 * on)} transparent blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} /></mesh>}
        </group>
      );
    })}
  </group>
);
