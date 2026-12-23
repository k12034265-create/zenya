// 脅しの回 v4（KOH 12/22「ほとんど部屋だけ」）：部屋の外の3つの舞台。どれも粘土・木・紙のマット、藍と琥珀。
// 実験場（16体が並ぶ）／サーバーの通路（中身をこっそり運ぶ）／見張りの輪（見られている・いない）。
// 縮尺：床 y=0、しおりは h=0.55。読ませる数字・長い文字は置かない。
import React from 'react';
import * as THREE from 'three';
import {V3, mat, RB, Blob, ctex, rnd, cl, sm, ip} from '../thanks/Kit';
import {Shiori, POSE, mixPose} from '../thanks/Shiori';
import {shine, glare} from './gloss/g';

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
// 空：ぐるりと囲む丸い幕（カメラが回っても端が見えない）
const Backdrop: React.FC<{top: string; bot: string}> = ({top, bot}) => {
  const tex = ctex(`bd-${top}-${bot}`, 16, 512, (g) => { const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, top); gr.addColorStop(0.3, top); gr.addColorStop(0.5, bot); gr.addColorStop(1, bot); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); });
  return <mesh userData={{lintSkip: true}}><sphereGeometry args={[60, 32, 24]} /><meshBasicMaterial map={tex} side={THREE.BackSide} toneMapped={false} fog={false} /></mesh>;
};
const Floor: React.FC<{c: string}> = ({c}) => <mesh rotation={[-Math.PI / 2, 0, 0]} material={mat(c, 0.95)} userData={{lintSkip: true}}><circleGeometry args={[58, 48]} /></mesh>;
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
  shine(mat(C.desk, 0.92), 0.55, 0, 0.35); shine(mat('#2e3550', 0.92), 0.3, 0, 0.7);
  const LET: V3 = [0, 0, 0.4];
  return (
    <group>
      <Backdrop top="#1b2450" bot="#7a5a6e" />
      <Floor c="#3a466e" />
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
            <mesh position={[u.x, 0.45 + 0.18, u.z - 0.08 + 0.039]} material={glare()} userData={{lintSkip: true}} renderOrder={3}><planeGeometry args={[0.5, 0.3]} /></mesh>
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
  shine(mat(C.rack, 0.92), 0.32, 0.35, 1), shine(mat('#4a4a6e', 0.92), 0.28, 0.35, 1.1),
  <group>
    <Backdrop top="#141c40" bot="#3d4f8c" />
    <Floor c="#39446a" />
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
  shine(mat('#4a5476', 0.9), 0.32, 0.35, 1), shine(mat('#e6ddd0', 0.8), 0.3, 0, 0.8), shine(mat('#1b2038', 0.4), 0.06, 0, 1.5),
  <group>
    <Backdrop top="#0a0f28" bot="#33406e" />
    <Floor c="#2f3a60" />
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
        </group>
      );
    })}
  </group>
);

// ===== メールの棚の谷：無数のメールの中から、封をした1通を見つける =====
const envTex = (c: string) => ctex('env-' + c, 180, 120, (g) => {
  g.fillStyle = c; g.fillRect(0, 0, 180, 120); g.strokeStyle = '#8b7a5c'; g.lineWidth = 4; g.strokeRect(2, 2, 176, 116);
  g.beginPath(); g.moveTo(2, 4); g.lineTo(90, 70); g.lineTo(178, 4); g.stroke();
});
const envMats = new Map<string, THREE.Material>();
const envMat = (c: string) => { if (!envMats.has(c)) envMats.set(c, new THREE.MeshStandardMaterial({map: envTex(c), roughness: 0.95})); return envMats.get(c)!; };
const flapGeo = (() => { const q = new THREE.Shape(); q.moveTo(-0.94, 0); q.lineTo(0.94, 0); q.lineTo(0, -0.74); q.closePath(); return new THREE.ExtrudeGeometry(q, {depth: 0.02, bevelEnabled: false}); })();
export const SECRET_Z = -10;
export const Mails: React.FC<{t: number; at: V3; rotY: number; walk: number; open: number; carry: boolean; lean: number}> = ({t, at, rotY, walk, open, carry, lean}) => (
  shine(mat(C.desk, 0.92), 0.55, 0, 0.35), shine(mat(C.deskD, 0.92), 0.55, 0, 0.35),
  <group>
    <Backdrop top="#2b2a58" bot="#c98a5a" />
    <Floor c="#6d5a5a" />
    {Array.from({length: 9}, (_, u) => [-1, 1].map((q) => {
      const z = -0.6 - u * 1.5;
      return (
        <group key={u + '/' + q} position={[q * 1.75, 0, z]}>
          {/* 棚：両脇の板・3段の板 */}
          {[-0.7, 0.7].map((dz) => <RB key={dz} w={0.46} h={3.0} d={0.06} at={[0, 0, dz]} c={C.deskD} />)}
          {[0.1, 1.0, 1.9].map((y, r) => (
            <group key={y}>
              <RB w={0.42} h={0.05} d={1.34} at={[0, y, 0]} c={C.desk} skip />
              {[-0.44, 0, 0.44].map((dz, i) => rnd(u * 31 + r * 7 + i * 3 + q) < 0.1 ? null : (
                <mesh key={i} position={[-q * (0.04 + 0.1 * rnd(u * 5 + r + i)), y + 0.05 + 0.2, dz]} rotation={[0, -q * Math.PI / 2, 0]} material={envMat(['#efe4cc', '#e3d3b4', '#d4dcee', '#f4ecdc'][Math.floor(rnd(u * 9 + r * 4 + i + q) * 4)])} userData={{lintSkip: true}}><boxGeometry args={[0.38, 0.4 * (0.7 + 0.25 * rnd(u + r + i)), 0.05]} /></mesh>
              ))}
            </group>
          ))}
        </group>
      );
    }))}
    {/* 封をした大きな1通 */}
    <group position={[0, 0, SECRET_Z]}>
      <RB w={2.0} h={1.4} d={0.12} r={0.03} c="#e8d9b8" />
      <mesh position={[0, 1.02, 0.066]} userData={{lintSkip: true}}><planeGeometry args={[1.8, 0.62]} /><meshBasicMaterial color={new THREE.Color('#ffb454').multiplyScalar(0.25 + 1.1 * open)} toneMapped={false} /></mesh>
      <group position={[0, 1.36, 0.08]} rotation={[-2.3 * open, 0, 0]}>
        <mesh geometry={flapGeo} material={mat('#f6ecd4', 0.9)} userData={{lintSkip: true}} />
        <mesh position={[0, -0.66, 0.035]} rotation={[Math.PI / 2, 0, 0]} material={mat(C.amber, 0.6)} userData={{lintSkip: true, noCast: open > 0}}><cylinderGeometry args={[0.13, 0.14, 0.04, 28]} /></mesh>
      </group>
      <Glow at={[0, 0, 0.9]} r={2.2} k={0.25 + 0.7 * open} />
      <pointLight position={[0, 1.2, 0.9]} intensity={0.8 + 2.6 * open} distance={6} decay={1.6} color="#ffb454" />
    </group>
    <Shiori at={at} rotY={rotY} h={0.8} tone="indigo" walk={walk} lean={lean} bob={t * 0.25} pose={carry ? POSE.carry : POSE.rest} shadow={0.32}
      held={carry ? <group rotation={[0.1, 0, 0]}><RB w={0.42} h={0.28} d={0.03} r={0.01} at={[0, -0.08, 0.06]} c={C.paper} skip /><mesh position={[0, 0.06, 0.085]} rotation={[Math.PI / 2, 0, 0]} material={mat(C.amber, 0.6)} userData={{lintSkip: true}}><cylinderGeometry args={[0.04, 0.04, 0.012, 20]} /></mesh></group> : undefined} />
  </group>
);

// ===== 屋上：夜の街の上で、メール・予定・文書・鍵が次々に渡される =====
export const ROOF_Y = 7;
const Drop: React.FC<{k: number; x: number; z: number; children: React.ReactNode; rot?: number}> = ({k, x, z, children, rot = 0}) => {
  if (k <= 0) return null;
  const y = k < 0.6 ? 4.2 * (1 - (k / 0.6) ** 2) : 0.22 * Math.sin(((k - 0.6) / 0.4) * Math.PI) * (1 - k); // 落ちて1回だけ小さく跳ねる
  return <group position={[x, y, z]} rotation={[0, rot, 0]} userData={{float: true}}><Blob at={[0, 0.012 - y, 0]} w={1.0} d={0.7} o={0.3 * cl(k * 1.4)} />{children}</group>;
};
export const Roof: React.FC<{t: number; mail: number; cal: number; doc: number; key1: number; rotY: number}> = ({t, mail, cal, doc, key1, rotY}) => {
  const ky = 1.12 + (1 - sm(key1)) * 4.5;
  shine(mat('#8d97b8', 0.92), 0.38, 0.35, 0.9); shine(mat('#b9844f', 0.9), 0.55, 0, 0.35); shine(mat('#efb74f', 0.5), 0.22, 0.45, 1.2);
  return (
    <group position={[0, ROOF_Y, 0]}>
      <mesh position={[0, -7.5, 0]} material={mat('#5a668f', 0.95)} userData={{lintSkip: true}}><boxGeometry args={[8, 15, 6]} /></mesh>
      {[[0, -2.9, 8, 0.2], [-3.9, 0, 0.2, 5.6], [3.9, 0, 0.2, 5.6]].map(([x, z, w, d], i) => <RB key={i} w={w} h={0.32} d={d} at={[x, 0, z]} c="#7683ad" skip />)}
      {/* 室外機と水のタンク */}
      <RB w={0.9} h={0.7} d={0.6} r={0.06} at={[-3.0, 0, -2.1]} c="#8d97b8" />
      <mesh position={[2.9, 0.6, -2.0]} material={mat('#b9844f', 0.9)}><cylinderGeometry args={[0.55, 0.55, 1.2, 28]} /></mesh>
      <Glow at={[0, 0, 0]} r={2.6} k={0.3 + 0.35 * key1} c={C.gold} />
      <pointLight position={[0.5, 3.4, 2.2]} intensity={5} distance={11} decay={1.5} color="#ffd2a0" />
      <Drop k={mail} x={-1.35} z={0.25} rot={0.35}><RB w={0.95} h={0.62} d={0.1} r={0.03} c={C.paper} /><mesh position={[0, 0.31, 0.056]} userData={{lintSkip: true}} material={envMat('#f4ecdc')}><planeGeometry args={[0.9, 0.57]} /></mesh></Drop>
      <Drop k={cal} x={1.35} z={0.25} rot={-0.35}>
        <RB w={0.85} h={0.8} d={0.1} r={0.03} c={C.paper} /><RB w={0.86} h={0.18} d={0.12} r={0.02} at={[0, 0.64, 0]} c="#4f74b8" skip />
        {Array.from({length: 12}, (_, i) => <mesh key={i} position={[-0.29 + (i % 4) * 0.195, 0.5 - Math.floor(i / 4) * 0.18, 0.056]} material={mat(i === 6 ? C.amber : '#c4bda9', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[0.14, 0.12]} /></mesh>)}
      </Drop>
      <Drop k={doc} x={-0.75} z={1.05} rot={0.2}>
        {[0, 1, 2].map((i) => <RB key={i} w={0.6} h={0.05} d={0.76} r={0.01} at={[i * 0.03, i * 0.05, -i * 0.02]} rot={[0, i * 0.08, 0]} c={['#d9cdb2', '#e9dfca', '#f7f0e0'][i]} skip />)}
        {[0, 1, 2, 3].map((i) => <mesh key={i} position={[0.06, 0.156, -0.24 + i * 0.13]} rotation={[-Math.PI / 2, 0, 0.16]} material={mat('#8b8794', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[0.42, 0.04]} /></mesh>)}
      </Drop>
      <Shiori at={[0, 0, 0]} rotY={rotY} h={1.0} tone="indigo" pose={mixPose(POSE.rest, POSE.up, sm(key1 * 1.6))} bob={t * 0.25} shadow={0.34} />
      {/* 大きな鍵：両手の上へ降りる */}
      {key1 > 0 && <group position={[0, ky, 0.06]} rotation={[0, 0.2 * (1 - key1), 0]} userData={{float: true}}>
        <mesh position={[-0.62, 0, 0]} material={mat('#efb74f', 0.5)} userData={{lintSkip: true}}><torusGeometry args={[0.24, 0.075, 16, 40]} /></mesh>
        <mesh position={[0.18, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mat('#efb74f', 0.5)} userData={{lintSkip: true}}><cylinderGeometry args={[0.07, 0.07, 1.16, 20]} /></mesh>
        {[0.5, 0.69].map((x, i) => <mesh key={x} position={[x, -0.14, 0]} material={mat('#efb74f', 0.5)} userData={{lintSkip: true}}><boxGeometry args={[0.1, 0.24 - i * 0.05, 0.1]} /></mesh>)}
      </group>}
    </group>
  );
};
