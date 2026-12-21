// しおり：アカツキの手足になる小さなロボット（紙・粘土の質感、マフラー、頭の芽、頬の赤み）。
// 部品カタログの見本（variants）の形を r3f に移したもの。足の裏が y=0、正面は +z。
// 物を運ぶ・積む・窓を開けるなど物理の動作だけを受け持つ。人の「ありがとう」を言う側にはしない。
import React from 'react';
import * as THREE from 'three';
import {V3, Blob} from './Kit';

const M = new Map<string, THREE.Material>();
const m = (c: string, r = 0.82, o = 1) => {
  const k = c + r + o;
  if (!M.has(k)) M.set(k, new THREE.MeshStandardMaterial({color: c, roughness: r, metalness: 0, transparent: o < 1, opacity: o}));
  return M.get(k)!;
};
const SKIP = {lintSkip: true};

// 腕の向き：x＝前後に振る角（負で前へ上がる）、z＝横へ開く角
export type Arm = [number, number];
export const POSE: Record<string, {l: Arm; r: Arm}> = {
  rest: {l: [0.05, -0.5], r: [0.05, 0.5]},
  carry: {l: [-1.25, 0.18], r: [-1.25, -0.18]}, // 胸の前で物を抱える
  up: {l: [-2.55, 0.12], r: [-2.55, -0.12]}, // 頭の上へ持ち上げる
  reachR: {l: [0.05, -0.5], r: [-1.45, 0.05]}, // +x側の手を前へ
  reachL: {l: [-1.45, -0.05], r: [0.05, 0.5]}, // -x側の手を前へ（握手）
  push: {l: [-1.6, 0.1], r: [-1.6, -0.1]}, // 両手で前を押す
  wave: {l: [0.05, -0.5], r: [-0.2, 2.3]},
};
export const mixPose = (a: {l: Arm; r: Arm}, b: {l: Arm; r: Arm}, k: number) => ({
  l: [a.l[0] + (b.l[0] - a.l[0]) * k, a.l[1] + (b.l[1] - a.l[1]) * k] as Arm,
  r: [a.r[0] + (b.r[0] - a.r[0]) * k, a.r[1] + (b.r[1] - a.r[1]) * k] as Arm,
});

// 色の組（藍寄り＝前夜編の回、2026-12-21 脅しの回）
type Tone = {body: string; face: string; foot: string; arm: string; hand: string};
export const TONE: Record<string, Tone> = {
  paper: {body: '#f3e2c7', face: '#fffaf0', foot: '#8a5a3b', arm: '#d9b98c', hand: '#cfae80'},
  indigo: {body: '#c9d2e8', face: '#f7f5ef', foot: '#3e4b6e', arm: '#aeb8d2', hand: '#9ea9c6'},
};
const FOOT = 1.62; // 見本の地面の高さ（-1.62）を y=0 にそろえる
const ArmMesh: React.FC<{side: 1 | -1; a: Arm; tn?: Tone}> = ({side, a, tn = TONE.paper}) => (
  // 肩を支点に回す。腕は肩から下へ伸びる
  <group position={[side * 0.78, -0.18 + FOOT, 0.02]} rotation={[a[0], 0, a[1]]}>
    <mesh position={[0, -0.3, 0]} material={m(tn.arm, 0.85)} userData={SKIP}><capsuleGeometry args={[0.13, 0.34, 6, 16]} /></mesh>
    <mesh position={[0, -0.56, 0]} material={m(tn.hand, 0.85)} userData={SKIP}><sphereGeometry args={[0.135, 14, 12]} /></mesh>
  </group>
);

export const Shiori: React.FC<{
  at: V3; rotY?: number; h?: number; pose?: {l: Arm; r: Arm}; walk?: number; bob?: number; lean?: number; hop?: number; shadow?: number; held?: React.ReactNode; tone?: string;
}> = ({at, rotY = 0, h = 0.45, pose = POSE.rest, walk = 0, bob = 0, lean = 0, hop = 0, shadow = 0.28, held, tone = 'paper'}) => {
  const s = h / 3.25;
  const tn = TONE[tone] ?? TONE.paper;
  const step = Math.sin(walk * Math.PI * 2);
  const lift = Math.abs(step) * 0.06 + Math.sin(bob * Math.PI * 2) * 0.025 + hop;
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      {shadow > 0 && <Blob at={[0, 0.004, 0.02]} w={h * 0.62} d={h * 0.5} o={shadow * (1 - Math.min(0.6, hop * 2))} />}
      <group scale={s} position={[0, lift * s, 0]} rotation={[lean, 0, step * 0.05]}>
        {/* 足（左右が前後に出る） */}
        {[-1, 1].map((q) => (
          <mesh key={q} position={[q * 0.4, -1.3 + FOOT + Math.max(0, q * step) * 0.12, 0.08 + q * step * 0.22]} scale={[1, 0.68, 1.3]} material={m(tn.foot, 0.85)} userData={SKIP}><sphereGeometry args={[0.24, 18, 14]} /></mesh>
        ))}
        {/* 体（紙・粘土） */}
        <mesh position={[0, -0.12 + FOOT, 0]} scale={[1, 1, 0.92]} material={m(tn.body, 0.8)} userData={SKIP}><capsuleGeometry args={[0.92, 1.0, 16, 44]} /></mesh>
        {/* 顔の面 */}
        <mesh position={[0, 0.12 + FOOT, 0.6]} scale={[1, 0.62 / 0.7, 0.45]} material={m(tn.face, 0.75)} userData={SKIP}><sphereGeometry args={[0.7, 32, 24]} /></mesh>
        {/* 目・頬・口 */}
        {[-1, 1].map((q) => (
          <group key={q}>
            <mesh position={[q * 0.32, 0.3 + FOOT, 1.0]} scale={[1, 1.4, 0.4]} material={m('#33302e', 0.5)} userData={SKIP}><sphereGeometry args={[0.075, 12, 10]} /></mesh>
            <mesh position={[q * 0.52, 0.02 + FOOT, 0.93]} scale={[1, 0.7, 0.35]} material={m('#f2a49a', 0.9, 0.85)} userData={SKIP}><sphereGeometry args={[0.13, 12, 10]} /></mesh>
          </group>
        ))}
        <mesh position={[0, 0.1 + FOOT, 1.03]} rotation={[0, 0, Math.PI]} material={m('#33302e', 0.6)} userData={SKIP}><torusGeometry args={[0.15, 0.022, 8, 20, Math.PI]} /></mesh>
        {/* マフラーと垂れ */}
        <mesh position={[0, -0.58 + FOOT, 0.05]} rotation={[Math.PI / 2.15, 0, 0]} scale={[1, 1, 0.9]} material={m('#e0a83e', 0.9)} userData={SKIP}><torusGeometry args={[0.76, 0.2, 18, 48]} /></mesh>
        <mesh position={[0.48, -1.02 + FOOT, 0.72]} rotation={[-0.12, 0, 0.14 + step * 0.08]} material={m('#e0a83e', 0.9)} userData={SKIP}><boxGeometry args={[0.3, 0.62, 0.09]} /></mesh>
        {/* 頭の芽 */}
        <mesh position={[0, 1.28 + FOOT, 0]} material={m('#6d9a5f', 0.8)} userData={SKIP}><cylinderGeometry args={[0.03, 0.04, 0.3, 8]} /></mesh>
        {[-1, 1].map((q) => (
          <mesh key={q} position={[q * 0.2, 1.5 + FOOT, 0]} rotation={[0, 0, q * 0.55 + Math.sin(bob * Math.PI * 2 + q) * 0.06]} scale={[1.25, 0.55, 0.5]} material={m('#84b96e', 0.8)} userData={SKIP}><sphereGeometry args={[0.24, 16, 12]} /></mesh>
        ))}
        {/* 腕 */}
        <ArmMesh side={-1} a={pose.l} tn={tn} />
        <ArmMesh side={1} a={pose.r} tn={tn} />
        {/* 抱えている物（胸の前）。中身は呼び出し側の縮尺で置く */}
        {held && <group position={[0, -0.3 + FOOT, 1.15]} scale={1 / s}>{held}</group>}
      </group>
    </group>
  );
};

// 人の腕（握手用）：袖と前腕ごと画面の外から入る。hand＝手の位置、dir＝手から肩へ向かう向き（画面の外へ伸ばす）。
// 手首から先は C.skin、袖は長く伸ばして画面の端を越えさせる。浮いた手だけにしない。
export const HumanArm: React.FC<{hand: V3; dir: V3; sleeve?: string; skin?: string; grip?: number; roll?: number; s?: number}> = ({hand, dir, sleeve = '#8aa0b4', skin = '#e9c4a0', grip = 1, roll = Math.PI / 2, s = 1}) => {
  const d = new THREE.Vector3(...dir).normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, -1), d); // ローカル -z が肩の方
  const e = new THREE.Euler().setFromQuaternion(q);
  return (
    <group position={hand} rotation={e}>
      <group rotation={[0, 0, roll]} scale={s}>
        {/* 袖（前腕〜二の腕、1.4m 伸ばして画面の外へ） */}
        <mesh position={[0, 0, -0.78]} rotation={[Math.PI / 2, 0, 0]} material={m(sleeve, 0.95)} userData={SKIP}><cylinderGeometry args={[0.05, 0.043, 1.4, 20]} /></mesh>
        <mesh position={[0, 0, -0.085]} rotation={[Math.PI / 2, 0, 0]} material={m('#d8d0c2', 0.95)} userData={SKIP}><cylinderGeometry args={[0.05, 0.05, 0.03, 18]} /></mesh>
        {/* 手首と手のひら */}
        <mesh position={[0, 0, -0.04]} rotation={[Math.PI / 2, 0, 0]} material={m(skin, 0.75)} userData={SKIP}><cylinderGeometry args={[0.032, 0.036, 0.07, 14]} /></mesh>
        <mesh position={[0, 0, 0.03]} scale={[1, 0.42, 1.05]} material={m(skin, 0.75)} userData={SKIP}><sphereGeometry args={[0.05, 18, 14]} /></mesh>
        {/* 指（握る量 grip で曲がる） */}
        {[-0.027, -0.009, 0.009, 0.027].map((x, i) => (
          <group key={i} position={[x, 0, 0.07]} rotation={[0.4 + grip * 0.9, 0, 0]}>
            <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={m(skin, 0.75)} userData={SKIP}><capsuleGeometry args={[0.011, 0.045, 4, 8]} /></mesh>
          </group>
        ))}
        <group position={[-0.042, 0.012, 0.035]} rotation={[0, -0.6, 0]}>
          <mesh position={[0, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]} material={m(skin, 0.75)} userData={SKIP}><capsuleGeometry args={[0.013, 0.035, 4, 8]} /></mesh>
        </group>
      </group>
    </group>
  );
};
