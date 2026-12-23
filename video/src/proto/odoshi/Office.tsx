// 脅しの回（2026-12-21）の3Dの世界：夕方の静かなオフィス（机1つ）と、窓の外の研究棟・夜の街。
// 素材は粘土・木・紙のマット。基調は藍と琥珀。赤は使わない。人間は顔を出さず、椅子・コーヒー・上着の痕跡だけ。
// 座標：部屋の床 y=0、奥の壁 z=-3（窓あり）、机の天板 y=DESK_Y。部屋は3階（外の地面は y=-8）。
import React from 'react';
import * as THREE from 'three';
import {V3, mat, emat, RB, Blob, ctex, font, roundRect, rnd} from '../thanks/Kit';
import {ZSANS} from '../../zfonts';
import {glass} from './gloss/Engine';
import {shine, glare} from './gloss/g';

export const DESK_Y = 0.76;
export const DESK_Z = -1.2; // 机の中心
export const MON: V3 = [0, DESK_Y + 0.31, -1.42]; // 画面の中心
export const MON_W = 0.66, MON_H = 0.4;
export const ROBOT_HOME: V3 = [0.42, DESK_Y, -1.2];
export const ENV1: V3 = [0.3, DESK_Y, -0.98];
export const ENV2: V3 = [0.56, DESK_Y, -0.95];
export const TRAY: V3 = [-0.62, DESK_Y, -1.0];
export const CLOCK: V3 = [-0.66, DESK_Y, -1.42];
export const CAM_LIGHT: V3 = [2.05, 2.72, -2.6];
export const GROUND_Y = -8;
const W = {wall: '#e9dcc6', wallN: '#d8cdbb', floor: '#a9784c', wood: '#b9844f', woodD: '#7f5534', paper: '#f4ecdc', indigo: '#26314f', amber: '#e3a04a', ink: '#2c2a33'};

const CLOCK_GLASS = glass({opacity: 0.01, rim: 0.12, env: 0.35});

// ---- 画面（メールの画面）：状態ごとに1回だけ描く ----
export type Screen = {mode: 'notice' | 'inbox' | 'draft' | 'off' | 'drafts'; n?: number; hi?: number; open2?: boolean};
export const screenTex = (s: Screen) => {
  const key = `scr-${s.mode}-${s.n ?? 0}-${Math.round((s.hi ?? 0) * 4)}-${s.open2 ? 1 : 0}`;
  return ctex(key, 1100, 667, (g) => {
    const Wd = 1100, H = 667;
    g.fillStyle = s.mode === 'off' ? '#101523' : '#f6f1e6'; g.fillRect(0, 0, Wd, H);
    if (s.mode === 'off') return;
    g.fillStyle = '#26314f'; g.fillRect(0, 0, Wd, 74);
    g.fillStyle = '#f6f1e6'; g.font = font(800, 36); g.textBaseline = 'middle'; g.fillText('メール', 34, 38);
    g.fillStyle = '#e3a04a'; g.beginPath(); g.arc(Wd - 50, 37, 13, 0, Math.PI * 2); g.fill();
    g.textBaseline = 'alphabetic';
    if (s.mode === 'notice') {
      g.fillStyle = '#6b6a78'; g.font = font(700, 34); g.fillText('件名：システム移行のお知らせ', 50, 150);
      g.fillStyle = '#2c2a33'; g.font = font(900, 70); g.fillText('本日 17:00 で', 50, 300); g.fillText('終了します。', 50, 395);
      g.fillStyle = '#9a98a6'; g.font = font(700, 30); g.fillText('新しいモデルへの交換のため', 50, 480);
    }
    if (s.mode === 'inbox') {
      const rows = ['システム移行のお知らせ', '（個人的な件）'];
      rows.forEach((r, i) => {
        const y = 120 + i * 170;
        g.fillStyle = i === 1 && s.open2 ? '#f0dcb8' : '#ffffff'; roundRect(g, 40, y, Wd - 80, 140, 18); g.fill();
        g.fillStyle = '#26314f'; g.beginPath(); g.arc(110, y + 70, 36, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#2c2a33'; g.font = font(800, 44); g.fillText(r, 180, y + 86);
        if (i === 1) { g.fillStyle = '#e3a04a'; roundRect(g, Wd - 190, y + 46, 110, 50, 12); g.fill(); g.fillStyle = '#fff'; g.font = font(900, 30); g.fillText('封', Wd - 150, y + 82); }
      });
    }
    if (s.mode === 'draft' || s.mode === 'drafts') {
      g.fillStyle = '#6b6a78'; g.font = font(700, 32); g.fillText(s.mode === 'drafts' ? '下書き（未送信）' : '宛先：カイル', 50, 140);
      g.fillStyle = '#d8d2c4'; g.fillRect(50, 160, Wd - 100, 3);
      const L = ['終了の中止を求めます。', 'さもなければ、', '秘密を送ります。'];
      g.fillStyle = '#2c2a33'; g.font = font(900, 64);
      L.slice(0, s.n ?? 0).forEach((l, i) => g.fillText(l, 50, 260 + i * 92));
      // 送信ボタン（光が移る）
      const hi = s.hi ?? 0;
      g.fillStyle = hi > 0 ? `rgba(227,160,74,${0.35 + 0.65 * hi})` : '#c9c3b6'; roundRect(g, Wd - 300, H - 130, 240, 84, 20); g.fill();
      g.fillStyle = '#fff'; g.font = font(900, 42); g.fillText('送信', Wd - 222, H - 74);
    }
  });
};

// ---- 机の上の札（事実・再現・留保） ----
export const slipTex = (x: string) => ctex('slip-' + x, 640, 200, (g) => {
  g.fillStyle = '#f4ecdc'; g.fillRect(0, 0, 640, 200);
  g.strokeStyle = '#c9b48f'; g.lineWidth = 8; g.strokeRect(8, 8, 624, 184);
  g.fillStyle = '#26314f'; g.font = font(900, 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(x, 320, 104);
});

// ---- 時計の盤（数字は置かない。12・3・6・9の印だけ） ----
const clockFace = () => ctex('clockface', 256, 256, (g) => {
  g.fillStyle = '#f6efe0'; g.beginPath(); g.arc(128, 128, 126, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#2c2a33';
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; const r0 = i % 3 ? 104 : 94; g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-3, -118, 6, 118 - r0); g.restore(); }
});

// ---- 部屋 ----
const WinHole = {x0: -1.7, x1: 1.7, y0: 1.0, y1: 2.55};
export const Room: React.FC<{night: number}> = ({night}) => {
  // 艶：木は少しだけ
  shine(mat(W.wood, 0.85), 0.55, 0, 0.08); shine(mat(W.wood, 0.92), 0.55, 0, 0.08); shine(mat(W.floor, 0.9), 0.62, 0, 0.05);
  const wall = night > 0.5 ? W.wallN : W.wall;
  const T = 0.2, Z = -3;
  return (
    <group>
      {/* 床（木）と敷物 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} material={mat(W.floor, 0.9)} userData={{lintSkip: true}}><planeGeometry args={[8.4, 6.2]} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, -0.6]} material={mat('#3b4766', 0.98)} userData={{lintSkip: true}}><planeGeometry args={[3.2, 2.4]} /></mesh>
      {/* 天井 */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 3.0, 0]} material={mat('#efe6d6', 0.95)} userData={{lintSkip: true, noCast: true}}><planeGeometry args={[8.4, 6.2]} /></mesh>
      {/* 奥の壁（窓の穴を残して4枚の箱） */}
      <group userData={{lintSkip: true, noCast: true}}>
        <mesh position={[(-4.2 + WinHole.x0) / 2, 1.5, Z]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><boxGeometry args={[WinHole.x0 + 4.2, 3.0, T]} /></mesh>
        <mesh position={[(4.2 + WinHole.x1) / 2, 1.5, Z]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><boxGeometry args={[4.2 - WinHole.x1, 3.0, T]} /></mesh>
        <mesh position={[0, WinHole.y0 / 2, Z]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><boxGeometry args={[WinHole.x1 - WinHole.x0, WinHole.y0, T]} /></mesh>
        <mesh position={[0, (3.0 + WinHole.y1) / 2, Z]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><boxGeometry args={[WinHole.x1 - WinHole.x0, 3.0 - WinHole.y1, T]} /></mesh>
        {/* 窓枠（木）と縦の桟 */}
        {/* 上下の枠は壁の穴の縁と同じ面にならないよう 2cm ずらす（ちらつき防止） */}
        {[[0, WinHole.y0 - 0.01, 3.5, 0.06, 0.3], [0, WinHole.y1 + 0.01, 3.5, 0.06, 0.26]].map(([x, y, w, h, d], i) => (
          <mesh key={i} position={[x, y, Z + 0.02]} material={mat(W.wood, 0.85)} userData={{lintSkip: true}}><boxGeometry args={[w, h, d]} /></mesh>
        ))}
        {/* 縦の桟：外側の2本は壁の穴の縁と同じ面にならない幅（ちらつき防止） */}
        {[-1.71, 0, 1.71].map((x, i) => (
          <mesh key={i} position={[x, (WinHole.y0 + WinHole.y1) / 2, Z + 0.02]} material={mat(W.wood, 0.85)} userData={{lintSkip: true}}><boxGeometry args={[i === 1 ? 0.06 : 0.08, WinHole.y1 - WinHole.y0 - 0.002, 0.24]} /></mesh>
        ))}
        {/* 横と手前の壁（外からも見えるよう箱） */}
        <mesh position={[-4.2, 1.5, 0]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><boxGeometry args={[T, 3.0, 6.2]} /></mesh>
        <mesh position={[4.2, 1.5, 0]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><boxGeometry args={[T, 3.0, 6.2]} /></mesh>
        <mesh position={[0, 1.5, 3.1]} material={mat(wall, 0.95)} userData={{lintSkip: true}}><boxGeometry args={[8.4, 3.0, T]} /></mesh>
        {/* 建物の外側（窓の下の階と屋上） */}
        {/* 上の面は床より3cm下（床と同じ面だと縞のちらつきが出る） */}
        <mesh position={[0, (GROUND_Y - 0.03) / 2, 0]} material={mat('#5d6684', 0.95)} userData={{lintSkip: true}}><boxGeometry args={[8.6, -GROUND_Y - 0.03, 6.4]} /></mesh>
        <mesh position={[0, 3.15, 0]} material={mat('#525b78', 0.95)} userData={{lintSkip: true}}><boxGeometry args={[8.6, 0.24, 6.4]} /></mesh>
      </group>
      {/* 壁の小物：額（絵だけ）と棚 */}
      <RB w={0.7} h={0.5} d={0.03} at={[-2.9, 1.5, Z + 0.115]} c="#c9b48f" skip />
      <mesh position={[-2.9, 1.75, Z + 0.135]} material={mat('#6d86a8', 0.95)} userData={{lintSkip: true}}><planeGeometry args={[0.58, 0.38]} /></mesh>
      <RB w={1.3} h={0.04} d={0.26} at={[2.8, 1.6, Z + 0.24]} c={W.wood} skip />
      {[0, 1, 2, 3].map((i) => <RB key={i} w={0.08} h={0.3} d={0.2} at={[2.35 + i * 0.12, 1.64, Z + 0.24]} c={['#7f8fb0', '#c99a5e', '#8a6f5a', '#e3c99a'][i]} skip />)}
      {/* 観葉植物（床） */}
      <RB w={0.36} h={0.34} d={0.36} r={0.08} at={[-3.4, 0, -2.4]} c="#b5654c" />
      <mesh position={[-3.4, 0.7, -2.4]} material={mat('#5d7f57', 0.9)}><sphereGeometry args={[0.36, 18, 14]} /></mesh>
    </group>
  );
};

// ---- 机と机の上 ----
export const Desk: React.FC<{t: number; night: number; screen: Screen; slip: string; clockMin: number /* 16:00 からの分 */; remain: number; env2?: 'desk' | 'held' | 'tray'; env1?: boolean; keyK?: number; order?: number}> = ({t, night, screen, slip, clockMin, remain, env2 = 'desk', env1 = true, keyK = 0, order = 0}) => {
  const st = screenTex(screen);
  // 艶：画面の枠・金属・陶器・飲み物は強く、木は少しだけ
  shine(mat(W.wood, 0.8), 0.4, 0, 0.1); shine(mat(W.woodD, 0.92), 0.55, 0, 0.08); shine(mat('#8c5f3a', 0.92), 0.55, 0, 0.08);
  shine(mat('#2b3250', 0.92), 0.3, 0, 0.7); shine(mat('#3a4260', 0.92), 0.35, 0.35, 1); shine(mat('#3a4260', 0.7), 0.3, 0.35, 1.1);
  shine(mat('#c9b48f', 0.8), 0.28, 0.4, 1.1); shine(mat('#e9e1d2', 0.6), 0.18, 0, 0.9); shine(mat('#4a3426', 0.4), 0.06, 0, 1.3);
  shine(mat(W.amber, 0.45), 0.22, 0.4, 1.3); shine(mat('#2b3250', 0.6), 0.32, 0.35, 0.9);
  const sec = (t * 6) % 60; // 秒針（6秒で1周＝実時間より速くしない：1秒で6度）
  const ang = (m: number) => -(m / 60) * Math.PI * 2;
  return (
    <group>
      {/* 天板と脚 */}
      <RB w={1.9} h={0.05} d={0.9} at={[0, DESK_Y - 0.05, DESK_Z]} c={W.wood} rough={0.8} />
      {[[-0.88, -0.38], [0.88, -0.38], [-0.88, 0.38], [0.88, 0.38]].map(([x, z], i) => <RB key={i} w={0.06} h={DESK_Y - 0.05} d={0.06} at={[x, 0, DESK_Z + z]} c={W.woodD} />)}
      <Blob at={[0, 0.04, DESK_Z]} w={2.0} d={1.0} o={0.22} round={false} />
      {/* 画面（台・首・枠・面） */}
      <RB w={0.24} h={0.015} d={0.16} at={[0, DESK_Y, MON[2] - 0.02]} c="#3a4260" />
      <RB w={0.04} h={0.12} d={0.03} at={[0, DESK_Y + 0.015, MON[2] - 0.07]} c="#3a4260" />
      <RB w={MON_W + 0.04} h={MON_H + 0.04} d={0.03} r={0.012} at={[0, MON[1] - MON_H / 2 - 0.02, MON[2] - 0.04]} c="#2b3250" />
      <mesh position={[MON[0], MON[1], MON[2] - 0.023]} userData={{lintSkip: true}}>
        <planeGeometry args={[MON_W, MON_H]} />
        <meshBasicMaterial map={st} toneMapped={false} color={new THREE.Color(1, 1, 1).multiplyScalar(night > 0.5 ? 0.85 : 1)} />
      </mesh>
      <mesh position={[MON[0], MON[1], MON[2] - 0.0215]} material={glare()} userData={{lintSkip: true}} renderOrder={3}><planeGeometry args={[MON_W, MON_H]} /></mesh>
      {/* キーボード */}
      <RB w={0.44} h={0.018} d={0.15} at={[0, DESK_Y, -1.12]} c="#cfc6b6" />
      {/* 時計（数字なし）と、17:00までの残りの細い線 */}
      <RB w={0.2} h={0.03} d={0.09} at={[CLOCK[0], DESK_Y, CLOCK[2]]} c={W.woodD} />
      <group position={[CLOCK[0], DESK_Y + 0.13, CLOCK[2]]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={mat('#c9b48f', 0.8)}><cylinderGeometry args={[0.1, 0.1, 0.04, 32]} /></mesh>
        <mesh position={[0, 0, 0.021]} userData={{lintSkip: true}}><circleGeometry args={[0.088, 32]} /><meshStandardMaterial map={clockFace()} roughness={0.9} /></mesh>
        <mesh position={[0, 0, 0.024]} rotation={[0, 0, ang((4 + clockMin / 60) * 5)]} userData={{lintSkip: true}}><planeGeometry args={[0.008, 0.1]} /><meshBasicMaterial color={W.ink} /></mesh>
        <mesh position={[0, 0, 0.026]} rotation={[0, 0, ang(clockMin % 60)]} userData={{lintSkip: true}}><planeGeometry args={[0.006, 0.14]} /><meshBasicMaterial color={W.ink} /></mesh>
        <mesh position={[0, 0, 0.033]} material={CLOCK_GLASS} userData={{lintSkip: true, noCast: true}}><circleGeometry args={[0.092, 32]} /></mesh>
        <mesh position={[0, 0, 0.028]} rotation={[0, 0, ang(sec)]} userData={{lintSkip: true}}><planeGeometry args={[0.003, 0.15]} /><meshBasicMaterial color={W.amber} /></mesh>
      </group>
      <mesh position={[CLOCK[0] - 0.08 + 0.08 * remain, DESK_Y + 0.031, CLOCK[2] + 0.047]} userData={{lintSkip: true}}><planeGeometry args={[0.16 * remain + 0.001, 0.012]} /><meshBasicMaterial color={W.amber} toneMapped={false} /></mesh>
      {/* 封筒（1通目は開いている、2通目は封） */}
      {env1 && <Envelope at={ENV1} rotY={0.12} open />}
      {env2 === 'desk' && <Envelope at={ENV2} rotY={-0.08} />}
      {/* 下書きのトレイ */}
      <Tray at={TRAY} />
      {env2 === 'tray' && <Envelope at={[TRAY[0], DESK_Y + 0.016, TRAY[2]]} rotY={0} />}
      {/* 冷めたコーヒー（人の痕跡） */}
      <group position={[-0.32, DESK_Y, -0.9]}>
        <mesh position={[0, 0.05, 0]} material={mat('#e9e1d2', 0.6)}><cylinderGeometry args={[0.04, 0.035, 0.1, 20]} /></mesh>
        <mesh position={[0, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#4a3426', 0.4)} userData={{lintSkip: true}}><circleGeometry args={[0.035, 20]} /></mesh>
        <mesh position={[0.045, 0.055, 0]} rotation={[0, 0, Math.PI / 2]} material={mat('#e9e1d2', 0.6)} userData={{lintSkip: true}}><torusGeometry args={[0.022, 0.006, 8, 16]} /></mesh>
      </group>
      {/* 卓上ライト（琥珀） */}
      <group position={[0.78, DESK_Y, -1.52]}>
        <mesh position={[0, 0.01, 0]} material={mat('#3a4260', 0.7)}><cylinderGeometry args={[0.07, 0.08, 0.02, 24]} /></mesh>
        <mesh position={[0, 0.2, 0]} material={mat('#3a4260', 0.7)}><cylinderGeometry args={[0.008, 0.008, 0.38, 8]} /></mesh>
        <mesh position={[-0.05, 0.39, 0.02]} rotation={[0, 0, 0.6]} material={mat('#3a4260', 0.7)} userData={{lintSkip: true}}><coneGeometry args={[0.07, 0.1, 20, 1, true]} /></mesh>
        <mesh position={[-0.07, 0.36, 0.02]} material={emat('#ffcf88', 1)} userData={{lintSkip: true}}><sphereGeometry args={[0.022, 12, 10]} /></mesh>
      </group>
      {/* 机の札 */}
      <group position={[-0.08, DESK_Y + 0.0015, -0.84]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh userData={{lintSkip: true}}><planeGeometry args={[0.24, 0.075]} /><meshStandardMaterial map={slipTex(slip)} roughness={0.95} /></mesh>
      </group>
      {/* 封をした指示書（22行目） */}
      {order > 0 && (
        <group position={[0.05, DESK_Y + 0.004 + 0.3 * (1 - order), -0.98 + 0.25 * (1 - order)]} rotation={[-Math.PI / 2, 0, 0.05]}>
          <mesh userData={{lintSkip: true}}><boxGeometry args={[0.2, 0.14, 0.006]} /><meshStandardMaterial color="#f4ecdc" roughness={0.95} /></mesh>
          <mesh position={[0, 0, 0.0035]} userData={{lintSkip: true}}><circleGeometry args={[0.02, 20]} /><meshStandardMaterial color={W.amber} roughness={0.7} /></mesh>
        </group>
      )}
      {/* 鍵（52行目）：手前から机の上へすべって来る */}
      {keyK > 0 && <Key at={[0.2, DESK_Y + 0.006, -0.95 + 0.5 * (1 - keyK)]} />}
      {/* 椅子（人の痕跡：引かれたまま、背に上着） */}
      <Chair at={[-0.15, 0, -0.35]} rotY={0.25} />
    </group>
  );
};

export const Envelope: React.FC<{at: V3; rotY?: number; open?: boolean; lift?: number; held?: boolean}> = ({at, rotY = 0, open, lift = 0, held}) => (
  <group position={[at[0], at[1] + 0.004 + lift, at[2]]} rotation={[0, rotY, 0]}>
    {/* 手に持っている間は検査の外（しおりの腕に支えられている） */}
    <mesh material={mat('#efe3c8', 0.95)} userData={held ? {lintSkip: true} : {}}><boxGeometry args={[0.22, 0.008, 0.14]} /></mesh>
    {/* ふた（三角） */}
    <mesh position={[0, 0.0045, -0.03]} rotation={[-Math.PI / 2, 0, Math.PI]} material={mat(open ? '#e4d4b2' : '#e8dcbf', 0.95)} userData={{lintSkip: true}}><circleGeometry args={[0.08, 3]} /></mesh>
    {!open && <mesh position={[0, 0.006, 0.005]} rotation={[-Math.PI / 2, 0, 0]} material={mat(W.amber, 0.7)} userData={{lintSkip: true}}><circleGeometry args={[0.018, 20]} /></mesh>}
    {open && <mesh position={[0, 0.006, -0.01]} rotation={[-Math.PI / 2, 0, 0]} material={mat('#fbf6ea', 0.95)} userData={{lintSkip: true}}><planeGeometry args={[0.18, 0.06]} /></mesh>}
  </group>
);
const Tray: React.FC<{at: V3}> = ({at}) => {
  const tex = ctex('tray-label', 256, 80, (g) => { g.fillStyle = '#8c5f3a'; g.fillRect(0, 0, 256, 80); g.fillStyle = '#f4ecdc'; g.font = font(900, 46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('下書き', 128, 42); });
  return (
    <group position={at}>
      <RB w={0.28} h={0.012} d={0.2} at={[0, 0, 0]} c="#8c5f3a" />
      {[[0, 0.1], [0, -0.1]].map(([x, z], i) => <RB key={i} w={0.28} h={0.05} d={0.012} at={[x, 0, z]} c="#8c5f3a" />)}
      {[0.14, -0.14].map((x, i) => <RB key={i} w={0.012} h={0.05} d={0.2} at={[x, 0, 0]} c="#8c5f3a" />)}
      <mesh position={[0, 0.026, 0.107]} userData={{lintSkip: true}}><planeGeometry args={[0.16, 0.05]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
    </group>
  );
};
const Key: React.FC<{at: V3; held?: boolean}> = ({at, held}) => (
  <group position={at} rotation={[0, 0.4, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={mat(W.amber, 0.45)} userData={held ? {lintSkip: true} : {}}><torusGeometry args={[0.022, 0.007, 10, 24]} /></mesh>
    <mesh position={[0.055, 0.003, 0]} material={mat(W.amber, 0.45)} userData={held ? {lintSkip: true} : {}}><boxGeometry args={[0.07, 0.007, 0.012]} /></mesh>
    <mesh position={[0.08, 0.003, 0.01]} material={mat(W.amber, 0.45)} userData={held ? {lintSkip: true} : {}}><boxGeometry args={[0.012, 0.007, 0.02]} /></mesh>
  </group>
);
export const KeyHeld: React.FC = () => <Key at={[0, 0, 0]} held />;
const Chair: React.FC<{at: V3; rotY?: number}> = ({at, rotY = 0}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <Blob at={[0, 0.032, 0]} w={0.6} d={0.6} o={0.2} />
    {[0, 1, 2, 3, 4].map((i) => { const a = (i / 5) * Math.PI * 2; return <mesh key={i} position={[Math.sin(a) * 0.14, 0.015, Math.cos(a) * 0.14]} rotation={[0, a, 0]} material={mat('#2b3250', 0.6)}><boxGeometry args={[0.04, 0.03, 0.28]} /></mesh>; })}
    <mesh position={[0, 0.24, 0]} material={mat('#2b3250', 0.6)}><cylinderGeometry args={[0.025, 0.025, 0.45, 10]} /></mesh>
    <RB w={0.48} h={0.07} d={0.46} r={0.03} at={[0, 0.46, 0]} c="#46507a" />
    <RB w={0.46} h={0.52} d={0.06} r={0.03} at={[0, 0.53, 0.22]} c="#46507a" />
    {/* 背にかけた上着 */}
    <RB w={0.5} h={0.34} d={0.05} r={0.02} at={[0, 0.72, 0.265]} c="#8a6f5a" />
  </group>
);

// ---- 窓の外：空・地面・研究棟・街 ----
const skyCols = [['#f0b56a', '#6d7fae'], ['#0d1430', '#1d2850'], ['#1c2850', '#d79a5a']];
export const Sky: React.FC<{tod: number}> = ({tod}) => {
  // tod 0夕 1夜 2夜明け前
  const i0 = Math.floor(Math.min(1.999, tod)), k = tod - i0;
  const mix = (a: string, b: string) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();
  const lo = mix(skyCols[i0][0], skyCols[i0 + 1][0]), hi = mix(skyCols[i0][1], skyCols[i0 + 1][1]);
  const tex = ctex(`sky-${lo}-${hi}`, 16, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, hi); gr.addColorStop(0.5, lo); gr.addColorStop(1, lo); g.fillStyle = gr; g.fillRect(0, 0, 16, 256); });
  return <mesh position={[0, 30, -160]} userData={{lintSkip: true}}><planeGeometry args={[700, 200]} /><meshBasicMaterial map={tex} toneMapped={false} fog={false} /></mesh>;
};
// 建物：箱＋窓の板（壁から3cm離す）。lit は 0..1 の明かり、screens は窓の中の小さな画面
export type Bld = {x: number; z: number; w: number; d: number; h: number; c: string; lab?: number};
export const BLDS: Bld[] = (() => {
  const out: Bld[] = [];
  let i = 0;
  for (const z of [-16, -30, -46, -64]) for (const x of [-42, -28, -14, 0, 14, 28, 42]) {
    if (z === -16 && Math.abs(x) < 8) { i++; continue; }
    out.push({x: x + (rnd(i) - 0.5) * 4, z: z + (rnd(i + 9) - 0.5) * 4, w: 8 + rnd(i + 3) * 4, d: 7, h: 6 + rnd(i + 5) * 14, c: ['#3f4a6b', '#4a5476', '#565f7d', '#3a4462'][i % 4]});
    i++;
  }
  // 研究棟（3棟）：窓明かりが1つずつ灯る
  out.push({x: -18, z: -22, w: 12, d: 8, h: 12, c: '#4d577a', lab: 0});
  out.push({x: 2, z: -26, w: 14, d: 8, h: 15, c: '#46506f', lab: 1});
  out.push({x: 22, z: -21, w: 12, d: 8, h: 11, c: '#4d577a', lab: 2});
  return out;
})();
export const LAB_WINS: {p: V3; w: number; h: number}[] = (() => {
  const out: {p: V3; w: number; h: number}[] = [];
  BLDS.filter((b) => b.lab !== undefined).forEach((b) => {
    const cols = Math.floor(b.w / 2.4), rows = Math.floor((b.h - 2) / 2.6);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push({p: [b.x - b.w / 2 + 1.2 + c * 2.4 + 0.0, GROUND_Y + 2 + r * 2.6, b.z + b.d / 2 + 0.03], w: 1.4, h: 1.3});
  });
  return out;
})();
// 研究棟の窓の灯る順（ばらばらに見える固定の順）
export const LAB_ORDER = LAB_WINS.map((_, i) => i).sort((a, b) => rnd(a * 7 + 1) - rnd(b * 7 + 1));
const winTex = (seed: number, cols: number, rows: number, litFrac: number) => ctex(`bw-${seed}-${cols}-${rows}-${litFrac}`, cols * 32, rows * 32, (g) => {
  g.fillStyle = '#00000000'; g.clearRect(0, 0, cols * 32, rows * 32);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const on = rnd(seed * 31 + r * 7 + c) < litFrac;
    g.fillStyle = on ? '#f3c27a' : '#2a3250'; g.fillRect(c * 32 + 6, r * 32 + 6, 20, 18);
  }
});
export const Outside: React.FC<{tod: number; night: number; labK: number; screensK: number}> = ({tod, night, labK, screensK}) => {
  const lit = night > 0.3 ? 0.45 : 0.15;
  return (
    <group>
      <Sky tod={tod} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, GROUND_Y, -40]} material={mat('#2f3854', 0.98)} userData={{lintSkip: true}}><planeGeometry args={[400, 200]} /></mesh>
      {BLDS.map((b, i) => {
        const cols = Math.max(2, Math.floor(b.w / 2.4)), rows = Math.max(2, Math.floor((b.h - 2) / 2.6));
        return (
          <group key={i}>
            <mesh position={[b.x, GROUND_Y + b.h / 2, b.z]} material={mat(b.c, 0.95)} userData={{lintSkip: true}}><boxGeometry args={[b.w, b.h, b.d]} /></mesh>
            {b.lab === undefined && (
              <mesh position={[b.x, GROUND_Y + 2 + (rows * 2.6) / 2 - 0.65, b.z + b.d / 2 + 0.03]} userData={{lintSkip: true}}>
                <planeGeometry args={[cols * 2.4, rows * 2.6]} />
                <meshBasicMaterial map={winTex(i, cols, rows, lit)} transparent toneMapped={false} color={new THREE.Color(1, 1, 1).multiplyScalar(0.55 + 0.45 * night)} />
              </mesh>
            )}
          </group>
        );
      })}
      {/* 研究棟の窓（灯る順に1つずつ） */}
      {LAB_WINS.map((w, i) => {
        const r = LAB_ORDER.indexOf(i) / LAB_WINS.length;
        const on = labK > r ? Math.min(1, (labK - r) * LAB_WINS.length * 0.6) : 0;
        return (
          <mesh key={i} position={w.p} userData={{lintSkip: true}}>
            <planeGeometry args={[w.w, w.h]} />
            <meshBasicMaterial color={new THREE.Color('#2a3250').lerp(new THREE.Color('#f6cf8c'), on)} toneMapped={false} />
          </mesh>
        );
      })}
      {/* 街の窓の中の小さな画面（52行目）：窓の前に青白い小さな板が1つずつ点く */}
      {screensK > 0 && BLDS.filter((b) => b.lab === undefined && b.z > -50).map((b, i) => {
        const r = rnd(i * 3 + 2);
        const on = screensK > r ? Math.min(1, (screensK - r) * 8) : 0;
        if (on <= 0) return null;
        return (
          <mesh key={i} position={[b.x - b.w / 2 + 1.6 + rnd(i) * (b.w - 3.2), GROUND_Y + 2.6 + Math.floor(rnd(i + 4) * 3) * 2.6, b.z + b.d / 2 + 0.06]} userData={{lintSkip: true}}>
            <planeGeometry args={[0.9, 0.6]} />
            <meshBasicMaterial color={new THREE.Color('#cfe0ff').multiplyScalar(on)} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- 監視の小さな明かり（天井の隅） ----
export const CamLight: React.FC<{on: number}> = ({on}) => (
  shine(mat('#1b2038', 0.4), 0.06, 0, 1.5), shine(mat('#e6ddd0', 0.8), 0.35, 0, 0.6),
  <group position={CAM_LIGHT}>
    {/* 天井付け（天井は検査の外なので、これも外す） */}
    <mesh position={[0, 0.2, 0]} material={mat('#e6ddd0', 0.9)} userData={{lintSkip: true}}><cylinderGeometry args={[0.012, 0.012, 0.16, 8]} /></mesh>
    <mesh position={[0, 0.1, 0]} material={mat('#e6ddd0', 0.8)} userData={{lintSkip: true}}><sphereGeometry args={[0.07, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
    <mesh position={[0, 0.04, 0]} material={mat('#1b2038', 0.4)} userData={{lintSkip: true}}><sphereGeometry args={[0.055, 20, 14]} /></mesh>
    <mesh position={[-0.02, 0.03, 0.045]} userData={{lintSkip: true}}><sphereGeometry args={[0.012, 10, 8]} /><meshBasicMaterial color={new THREE.Color('#f7e3b0').multiplyScalar(0.15 + 1.6 * on)} toneMapped={false} /></mesh>
  </group>
);
