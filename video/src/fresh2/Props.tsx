// 実験室・薬局・病院の作り込み（ゼロから）
import React from 'react';
import * as THREE from 'three';
import {Blob, M, canvasTex, rnd, mix} from './Town';

const skip = {lintSkip: true};

// モニターの画面（英数字だけ。日本語は画面の札で出す）
export const screenTex = (kind: 'plan' | 'chart') =>
  canvasTex('scr_' + kind, 512, 300, (x) => {
    x.fillStyle = '#0f1f33';
    x.fillRect(0, 0, 512, 300);
    x.fillStyle = '#1d3b5c';
    x.fillRect(0, 0, 512, 34);
    x.fillStyle = '#9fd3ff';
    x.font = 'bold 20px sans-serif';
    x.fillText(kind === 'plan' ? 'REACTION PLAN  v3' : 'RESULTS  96 RUNS', 14, 24);
    x.fillStyle = '#4fe08a';
    x.beginPath();
    x.arc(490, 17, 7, 0, Math.PI * 2);
    x.fill();
    if (kind === 'plan') {
      // 分子の線画（六角形2つと線）
      x.strokeStyle = '#e8f3ff';
      x.lineWidth = 4;
      const hex = (cx: number, cy: number, r: number) => {
        x.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = Math.PI / 6 + (i * Math.PI) / 3;
          const px = cx + r * Math.cos(a), py = cy + r * Math.sin(a);
          if (i) x.lineTo(px, py);
          else x.moveTo(px, py);
        }
        x.stroke();
      };
      hex(80, 140, 38);
      hex(200, 140, 38);
      x.beginPath();
      x.moveTo(113, 140);
      x.lineTo(167, 140);
      x.stroke();
      x.fillStyle = '#ffd27a';
      x.font = 'bold 22px sans-serif';
      x.fillText('-N', 128, 128);
      // 手順のリスト
      ['1  idea', '2  papers', '3  conditions', '4  384 wells', '5  robot run'].forEach((t, i) => {
        x.fillStyle = i < 4 ? '#e8f3ff' : '#7fa3c4';
        x.font = '20px sans-serif';
        x.fillText(t, 300, 80 + i * 40);
        x.fillStyle = i < 4 ? '#4fe08a' : '#3a5a7a';
        x.fillRect(282, 66 + i * 40, 10, 10);
      });
      x.fillStyle = '#2b4c70';
      x.fillRect(20, 250, 470, 14);
      x.fillStyle = '#6fd6ff';
      x.fillRect(20, 250, 470 * 0.8, 14);
    } else {
      // 散布図と棒
      x.strokeStyle = '#3d6185';
      x.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        x.beginPath();
        x.moveTo(30, 60 + i * 45);
        x.lineTo(300, 60 + i * 45);
        x.stroke();
      }
      for (let i = 0; i < 96; i++) {
        const ok = rnd(i * 1.3) < 0.385;
        x.fillStyle = ok ? '#4fe08a' : '#7fa3c4';
        x.beginPath();
        x.arc(36 + rnd(i * 2.1) * 260, 70 + (ok ? rnd(i * 3.7) * 70 : 90 + rnd(i * 3.7) * 140), 4, 0, Math.PI * 2);
        x.fill();
      }
      for (let i = 0; i < 6; i++) {
        x.fillStyle = i === 2 ? '#4fe08a' : '#6fa8dc';
        const h = 40 + rnd(i * 5.5) * 150;
        x.fillRect(330 + i * 28, 260 - h, 18, h);
      }
    }
  });

// 白い板に貼る簡単な絵（ポスター・注意の札）
const posterTex = () =>
  canvasTex('poster', 128, 180, (x) => {
    x.fillStyle = '#fbfaf6';
    x.fillRect(0, 0, 128, 180);
    x.fillStyle = '#2f6f8f';
    x.fillRect(0, 0, 128, 30);
    x.fillStyle = '#e0574a';
    x.beginPath();
    x.moveTo(64, 50);
    x.lineTo(100, 110);
    x.lineTo(28, 110);
    x.closePath();
    x.fill();
    x.fillStyle = '#fff';
    x.fillRect(61, 68, 6, 26);
    x.fillRect(61, 98, 6, 6);
    x.fillStyle = '#9aa6b8';
    for (let i = 0; i < 4; i++) x.fillRect(16, 128 + i * 12, 96 - (i % 2) * 30, 5);
  });

// 薬びん（茶色・透明・白）
const Bottle: React.FC<{p: [number, number, number]; c: string; h?: number; r?: number}> = ({p, c, h = 0.09, r = 0.025}) => (
  <group position={p}>
    <mesh position={[0, h / 2, 0]} userData={skip}><cylinderGeometry args={[r, r, h, 14]} /><M c={c} r={0.15} t={c === '#cfe8f0' ? 0.55 : undefined} /></mesh>
    <mesh position={[0, h + 0.012, 0]} userData={skip}><cylinderGeometry args={[r * 0.55, r * 0.55, 0.024, 10]} /><M c={c === '#7a4a22' ? '#222' : '#2f6fb4'} r={0.5} /></mesh>
  </group>
);
const BOT = ['#7a4a22', '#cfe8f0', '#f4f4f0', '#7a4a22', '#cfe8f0'];

// 壁ぎわの棚（2段、びんが並ぶ）
export const Shelf: React.FC<{p: [number, number, number]; w: number; ry?: number; seed?: number}> = ({p, w, ry = 0, seed = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    {[0, 0.26].map((y, j) => (
      <group key={j} position={[0, y, 0]}>
        <mesh userData={skip}><boxGeometry args={[w, 0.02, 0.2]} /><M c="#e8e4dc" r={0.6} /></mesh>
        {Array.from({length: Math.floor(w / 0.08)}, (_, i) => (
          <Bottle key={i} p={[-w / 2 + 0.05 + i * 0.08, 0.01, (rnd(i + j * 9 + seed) - 0.5) * 0.06]} c={BOT[Math.floor(rnd(i * 2 + j + seed) * 5)]} h={0.06 + rnd(i + seed * 3) * 0.06} />
        ))}
      </group>
    ))}
    {[-1, 1].map((k) => (
      <mesh key={k} position={[k * w / 2, 0.14, -0.08]} userData={skip}><boxGeometry args={[0.02, 0.3, 0.04]} /><M c="#8d949f" r={0.4} m={0.6} /></mesh>
    ))}
  </group>
);

// 実験室Aの作り込み（LabAの座標の中に置く）。W=4.4 D=3.0 H=1.5
export const LabAProps: React.FC<{night: number}> = ({night}) => (
  <group>
    {/* 床のタイルの目地 */}
    {Array.from({length: 10}, (_, i) => (
      <mesh key={'gx' + i} position={[-2.0 + i * 0.44, 0.081, 0]} userData={skip}><boxGeometry args={[0.008, 0.002, 2.9]} /><M c="#9d8266" r={0.8} /></mesh>
    ))}
    {Array.from({length: 6}, (_, i) => (
      <mesh key={'gz' + i} position={[0, 0.081, -1.25 + i * 0.5]} userData={skip}><boxGeometry args={[4.2, 0.002, 0.008]} /><M c="#9d8266" r={0.8} /></mesh>
    ))}
    {/* 奥の壁：腰の板と、上の戸棚（ガラス戸の中にびん） */}
    <mesh position={[0, 0.2, -1.39]} userData={skip}><boxGeometry args={[4.2, 0.32, 0.02]} /><M c="#6f9e93" r={0.8} /></mesh>
    <group position={[-1.2, 1.05, -1.3]}>
      <mesh userData={skip}><boxGeometry args={[1.4, 0.42, 0.22]} /><M c="#e9e5dc" r={0.6} /></mesh>
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} position={[x, 0, 0.112]} userData={skip}><planeGeometry args={[0.62, 0.36]} /><meshStandardMaterial color="#cfe0e6" roughness={0.05} metalness={0.3} transparent opacity={0.35} /></mesh>
      ))}
      {Array.from({length: 12}, (_, i) => (
        <Bottle key={i} p={[-0.6 + i * 0.11, -0.19, 0.0]} c={BOT[i % 5]} h={0.08 + rnd(i) * 0.06} />
      ))}
    </group>
    {/* ドラフト（排気の箱）：右奥 */}
    <group position={[1.35, 0, -1.1]}>
      <mesh position={[0, 0.3, 0]} userData={skip}><boxGeometry args={[1.1, 0.44, 0.55]} /><M c="#dfe3e8" r={0.5} /></mesh>
      <mesh position={[0, 0.535, 0]} userData={skip}><boxGeometry args={[1.12, 0.03, 0.58]} /><M c="#2a3340" r={0.3} /></mesh>
      <mesh position={[0, 0.83, -0.05]} userData={skip}><boxGeometry args={[1.1, 0.58, 0.45]} /><M c="#c9ced6" r={0.45} m={0.3} /></mesh>
      <mesh position={[0, 0.83, 0.18]} userData={skip}><boxGeometry args={[1.0, 0.5, 0.01]} /><meshStandardMaterial color="#d6ecf2" roughness={0.05} metalness={0.2} transparent opacity={0.3} /></mesh>
      <mesh position={[0, 1.14, -0.05]} userData={skip}><boxGeometry args={[1.12, 0.06, 0.47]} /><M c="#f0f2f5" r={0.4} /></mesh>
      <mesh position={[0, 1.3, -0.12]} userData={skip}><cylinderGeometry args={[0.07, 0.07, 0.26, 16]} /><M c="#b7bec8" r={0.35} m={0.6} /></mesh>
      {[0, 1, 2].map((i) => <Bottle key={i} p={[-0.3 + i * 0.25, 0.55, -0.05]} c={BOT[i]} h={0.1} />)}
      <mesh position={[0, 1.1, 0.0]} userData={skip}><boxGeometry args={[0.9, 0.02, 0.02]} /><M c="#fff" e="#fff8e8" ei={1.0} /></mesh>
    </group>
    {/* 左の壁の棚 */}
    <Shelf p={[-1.98, 0.75, 0.2]} w={1.4} ry={Math.PI / 2} seed={3} />
    {/* 流し台（右の手前） */}
    <group position={[1.7, 0, 0.5]}>
      <mesh position={[0, 0.22, 0]} userData={skip}><boxGeometry args={[0.6, 0.36, 0.5]} /><M c="#dfe3e8" r={0.5} /></mesh>
      <mesh position={[0, 0.405, 0]} userData={skip}><boxGeometry args={[0.62, 0.02, 0.52]} /><M c="#b7bec8" r={0.25} m={0.7} /></mesh>
      <mesh position={[0, 0.4, 0]} userData={skip}><boxGeometry args={[0.36, 0.022, 0.28]} /><M c="#7d8794" r={0.2} m={0.8} /></mesh>
      <mesh position={[0, 0.48, -0.17]} userData={skip}><cylinderGeometry args={[0.01, 0.01, 0.16, 8]} /><M c="#c9ced6" r={0.2} m={0.9} /></mesh>
      <mesh position={[0, 0.55, -0.12]} rotation={[Math.PI / 2, 0, 0]} userData={skip}><cylinderGeometry args={[0.009, 0.009, 0.1, 8]} /><M c="#c9ced6" r={0.2} m={0.9} /></mesh>
    </group>
    {/* 丸い椅子 */}
    {[[-1.0, -0.5], [-1.75, -0.5]].map(([x, z], i) => (
      <group key={'st' + i} position={[x, 0.08, z]}>
        <mesh position={[0, 0.24, 0]} userData={skip}><cylinderGeometry args={[0.09, 0.09, 0.03, 20]} /><M c="#2f3a48" r={0.6} /></mesh>
        <mesh position={[0, 0.12, 0]} userData={skip}><cylinderGeometry args={[0.012, 0.012, 0.22, 8]} /><M c="#b7bec8" r={0.3} m={0.8} /></mesh>
        <mesh position={[0, 0.01, 0]} userData={skip}><cylinderGeometry args={[0.08, 0.08, 0.015, 16]} /><M c="#b7bec8" r={0.3} m={0.8} /></mesh>
      </group>
    ))}
    {/* 掛け時計とポスター */}
    <group position={[0.3, 1.15, -1.39]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} userData={skip}><cylinderGeometry args={[0.11, 0.11, 0.02, 28]} /><M c="#ffffff" r={0.4} /></mesh>
      <mesh position={[0, 0.03, 0.012]} userData={skip}><boxGeometry args={[0.01, 0.07, 0.004]} /><M c="#222" /></mesh>
      <mesh position={[0.025, 0, 0.012]} rotation={[0, 0, -1.2]} userData={skip}><boxGeometry args={[0.008, 0.06, 0.004]} /><M c="#222" /></mesh>
    </group>
    <mesh position={[-2.09, 1.05, -0.9]} rotation={[0, Math.PI / 2, 0]} userData={skip}><planeGeometry args={[0.26, 0.36]} /><M c="#ffffff" map={posterTex()} r={0.8} /></mesh>
    {/* 実験台の上の小物：ピペット立て・ビーカー */}
    {[0, 1, 2].map((i) => (
      <mesh key={'bk' + i} position={[0.95 + i * 0.09, 0.48, -0.12]} userData={skip}><cylinderGeometry args={[0.028, 0.024, 0.07, 14, 1, true]} /><meshStandardMaterial color="#e6f3f8" roughness={0.05} transparent opacity={0.45} side={THREE.DoubleSide} /></mesh>
    ))}
    <mesh position={[-0.95, 0.47, -0.15]} userData={skip}><boxGeometry args={[0.2, 0.05, 0.1]} /><M c="#2f6fb4" r={0.5} /></mesh>
    {Array.from({length: 5}, (_, i) => (
      <mesh key={'pp' + i} position={[-1.03 + i * 0.04, 0.54, -0.15]} rotation={[0.1, 0, 0]} userData={skip}><cylinderGeometry args={[0.006, 0.003, 0.14, 6]} /><M c="#f0f0f0" r={0.4} /></mesh>
    ))}
  </group>
);

// 研究棟Bの1階の作り込み（W=8 D=4.2 F=0.95）
export const LabBProps: React.FC = () => (
  <group>
    <Shelf p={[-3.0, 0.45, -1.88]} w={1.6} seed={7} />
    <Shelf p={[3.0, 0.45, -1.88]} w={1.6} seed={11} />
    {/* 奥の冷蔵庫・装置の列 */}
    {[-1.2, -0.4, 0.4, 1.2].map((x, i) => (
      <group key={i} position={[x, 0, -1.75]}>
        <mesh position={[0, 0.4, 0]} userData={skip}><boxGeometry args={[0.7, 0.72, 0.45]} /><M c={i % 2 ? '#e9ecef' : '#dfe3e8'} r={0.4} m={0.2} /></mesh>
        <mesh position={[0, 0.55, 0.23]} userData={skip}><planeGeometry args={[0.4, 0.2]} /><meshBasicMaterial color={i % 2 ? '#6fd6ff' : '#4fe08a'} toneMapped={false} /></mesh>
        <mesh position={[0.28, 0.4, 0.235]} userData={skip}><boxGeometry args={[0.02, 0.3, 0.02]} /><M c="#8d949f" r={0.3} m={0.8} /></mesh>
      </group>
    ))}
    {/* 台の上を流れる小さなトレー（ベルト） */}
    <mesh position={[0, 0.405, 0.02]} userData={skip}><boxGeometry args={[6.2, 0.01, 0.12]} /><M c="#2a2f38" r={0.6} /></mesh>
  </group>
);

// 薬局の中：3段の棚に箱、カウンター、窓の桟
const BOX = ['#ffffff', '#7fc8a9', '#f4a3a3', '#9cc3f5', '#ffd27a', '#c9a7e8'];
export const PharmacyProps: React.FC<{night: number}> = ({night}) => (
  <group>
    {[-0.82, 0, 0.82].map((x, u) => (
      <group key={u} position={[x, 0, -0.93]}>
        <mesh position={[0, 0.58, 0.065]} userData={skip}><boxGeometry args={[0.78, 0.96, 0.01]} /><M c="#e8e4dc" r={0.7} /></mesh>
        {[0.2, 0.48, 0.76].map((y, j) => (
          <group key={j} position={[0, y, -0.02]}>
            <mesh userData={skip}><boxGeometry args={[0.78, 0.02, 0.11]} /><M c="#f4f1ea" r={0.6} /></mesh>
            {Array.from({length: 7}, (_, i) => (
              <mesh key={i} position={[-0.33 + i * 0.11, 0.065 + rnd(i * 3 + j + u) * 0.02, 0.0]} userData={skip}>
                <boxGeometry args={[0.08, 0.11 + rnd(i * 3 + j + u) * 0.04, 0.06]} />
                <M c={BOX[Math.floor(rnd(i * 5 + j * 3 + u * 11) * 6)]} r={0.6} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    ))}
    {/* 窓の桟 */}
    {[-0.6, 0, 0.6].map((x) => (
      <mesh key={'mu' + x} position={[x, 0.65, -1.07]} userData={skip}><boxGeometry args={[0.03, 0.92, 0.03]} /><M c="#e9ecef" r={0.4} m={0.4} /></mesh>
    ))}
    <mesh position={[0, 1.11, -1.07]} userData={skip}><boxGeometry args={[2.45, 0.03, 0.03]} /><M c="#e9ecef" r={0.4} m={0.4} /></mesh>
    <mesh position={[0, 0.19, -1.07]} userData={skip}><boxGeometry args={[2.45, 0.03, 0.03]} /><M c="#e9ecef" r={0.4} m={0.4} /></mesh>
    {/* 日よけ（緑と白のしま） */}
    {Array.from({length: 10}, (_, i) => (
      <mesh key={'aw' + i} position={[-1.35 + i * 0.3, 1.32, -1.32]} rotation={[0.45, 0, 0]} userData={skip}><boxGeometry args={[0.3, 0.02, 0.45]} /><M c={i % 2 ? '#ffffff' : '#21a35a'} r={0.8} /></mesh>
    ))}
    {/* 店の前の鉢植えとのぼり */}
    {[-1.3, 1.3].map((x) => (
      <group key={'pot' + x} position={[x, 0, -1.3]}>
        <mesh position={[0, 0.07, 0]} userData={skip}><cylinderGeometry args={[0.07, 0.055, 0.14, 14]} /><M c="#b86b4b" r={0.8} /></mesh>
        <mesh position={[0, 0.2, 0]} userData={skip}><sphereGeometry args={[0.1, 14, 10]} /><M c="#4f8f45" r={0.9} /></mesh>
      </group>
    ))}
    <pointLight position={[0, 1.0, -1.3]} intensity={0.4 + night * 0.8} distance={3} decay={1.5} color="#fff1d8" />
  </group>
);

// 病院の作り込み：入口のガラス戸、屋上の機械、看板の帯、植え込み
export const HospitalProps: React.FC<{night: number}> = ({night}) => (
  <group>
    <mesh position={[0, 0.19, -1.41]} userData={skip}><boxGeometry args={[1.0, 0.34, 0.02]} /><meshStandardMaterial color={mix('#bcd9ea', '#ffe8b8', night)} emissive="#fff0c8" emissiveIntensity={0.1 + night * 0.6} roughness={0.05} metalness={0.3} /></mesh>
    <mesh position={[0, 0.19, -1.425]} userData={skip}><boxGeometry args={[0.02, 0.34, 0.01]} /><M c="#8d949f" r={0.3} m={0.7} /></mesh>
    <mesh position={[0, 2.45, -1.42]} userData={skip}><boxGeometry args={[3.2, 0.2, 0.04]} /><M c="#2f6fb4" r={0.5} /></mesh>
    {[-2.2, -0.6, 1.4].map((x, i) => (
      <mesh key={'ru' + i} position={[x, 2.86, 0.2 - i * 0.3]} userData={skip}><boxGeometry args={[0.8, 0.32, 0.6]} /><M c="#b7bec8" r={0.4} m={0.4} /></mesh>
    ))}
    <mesh position={[0, 2.76, -1.42]} userData={skip}><boxGeometry args={[6.1, 0.12, 0.06]} /><M c="#e9ecef" r={0.5} /></mesh>
    {[-2.2, -1.4, 1.4, 2.2].map((x) => (
      <group key={'hb' + x} position={[x, 0, -1.7]}>
        <mesh position={[0, 0.06, 0]} userData={skip}><boxGeometry args={[0.6, 0.12, 0.3]} /><M c="#c9c4bc" r={0.8} /></mesh>
        <mesh position={[0, 0.16, 0]} scale={[1, 0.5, 0.6]} userData={skip}><sphereGeometry args={[0.28, 16, 10]} /><M c="#4f8f45" r={0.9} /></mesh>
      </group>
    ))}
    <Blob x={0} z={-1.9} w={1.8} d={0.8} o={0.6} />
  </group>
);
