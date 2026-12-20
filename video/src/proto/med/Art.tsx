// 「AIが薬の候補を見つける」の美術：化合物データを棚に見立てた資料庫（模式の表現）と研究者の実験の一角。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {RBox, Shade} from '../../SoftKit';
import {Strut} from '../../InfraKit';
import {ZSANS} from '../../zfonts';
import {canvasTex, V3} from '../wx/WX';

export const PS = 2.2; // 人の大きさ（約1.45）
export const BENCH_H = 0.6; // 実験台の天板の高さ（人の腰の少し上）

// ---- 色の組み（資料庫＝深い青緑と真鍮、実験の一角＝淡いセージ） ----
export const C = {
  floor: '#d6d9cc',
  floor2: '#c9cebf',
  runner: '#a5473f',
  shelf: '#4f8a8c',
  shelfEdge: '#c9a25a',
  bench: '#cfe0d6',
  benchSide: '#5d7f86',
  agar: '#f0d48a',
  colony: '#c9c3a2',
  glass: '#d8ecf2',
};

// 決まった乱数（同じ番号なら毎回同じ値）
export const h1 = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---- 床：大きな石のタイル ----
// 床の石：1枚ごとに色味・石目・すり減りが違う（2026-12-20 均一すぎる指摘）
const tileTex = () =>
  canvasTex('med-tile2', 1024, 1024, (g) => {
    g.fillStyle = '#b9b6aa';
    g.fillRect(0, 0, 1024, 1024);
    const tones = ['#d9dccf', '#d3d6c8', '#cfd2c3', '#dcdccf', '#c9cbbd', '#d6d3c4'];
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const k = h1(x * 7.3 + y * 13.1);
        const X = x * 128 + 2, Y = y * 128 + 2;
        g.fillStyle = tones[Math.floor(k * tones.length)];
        g.fillRect(X, Y, 124, 124);
        // 石目（細い筋と斑点）
        for (let i = 0; i < 26; i++) {
          const a = h1(x * 31 + y * 17 + i * 3.7);
          g.fillStyle = `rgba(${a > 0.5 ? '120,118,105' : '255,255,250'},${0.05 + 0.07 * h1(i + x + y * 9)})`;
          g.beginPath();
          g.ellipse(X + h1(i * 5.1 + x) * 124, Y + h1(i * 2.3 + y) * 124, 3 + 14 * h1(i * 9.7 + k), 1.5 + 4 * h1(i * 4.1), h1(i + k) * 3, 0, Math.PI * 2);
          g.fill();
        }
        // つや（窓の光の映り）
        g.fillStyle = `rgba(255,255,255,${0.06 + 0.1 * h1(k * 9)})`;
        g.fillRect(X + 8, Y + 8, 50 + 40 * h1(k * 3), 22);
      }
  });
// 壁：漆喰のむら＋腰板＋幅木
const wallTex = () =>
  canvasTex('med-wall', 512, 512, (g) => {
    g.fillStyle = '#ece6d8';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = `rgba(${h1(i) > 0.5 ? '200,190,170' : '255,252,244'},${0.05 + 0.06 * h1(i * 3.3)})`;
      g.beginPath();
      g.ellipse(h1(i * 1.7) * 512, h1(i * 2.9) * 512, 10 + 40 * h1(i * 5.3), 6 + 20 * h1(i * 7.1), 0, 0, Math.PI * 2);
      g.fill();
    }
    // 腰板（下 15%）と幅木
    g.fillStyle = '#5f8f8f';
    g.fillRect(0, 435, 512, 77);
    g.fillStyle = 'rgba(255,255,255,0.12)';
    for (let x = 0; x < 512; x += 64) g.fillRect(x + 6, 445, 52, 50);
    g.fillStyle = '#c9a25a';
    g.fillRect(0, 430, 512, 6);
    g.fillStyle = '#3e5f62';
    g.fillRect(0, 500, 512, 12);
  });
// 窓：クリーム色の枠と桟、外の空（上が濃い青→下が白、雲）
const windowTex = () =>
  canvasTex('med-window', 256, 640, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 640);
    gr.addColorStop(0, '#9fcdea');
    gr.addColorStop(0.7, '#d9eef8');
    gr.addColorStop(1, '#f3f6ee');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 640);
    g.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.ellipse(40 + h1(i * 3.1) * 180, 120 + h1(i * 7.7) * 300, 40 + 30 * h1(i), 14 + 8 * h1(i * 2), 0, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = '#f1ead8';
    g.fillRect(0, 0, 256, 14);
    g.fillRect(0, 626, 256, 14);
    g.fillRect(0, 0, 14, 640);
    g.fillRect(242, 0, 14, 640);
    g.fillRect(121, 0, 14, 640);
    for (const y of [160, 320, 480]) g.fillRect(0, y - 5, 256, 10);
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.beginPath();
    g.moveTo(30, 600);
    g.lineTo(90, 600);
    g.lineTo(230, 40);
    g.lineTo(170, 40);
    g.fill();
  });

export const Floor: React.FC = () => {
  const t = useMemo(() => {
    const tx = tileTex().clone();
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(7.5, 15);
    tx.needsUpdate = true;
    return tx;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -40]} userData={{lintSkip: true}}>
        <planeGeometry args={[60, 120]} />
        <meshStandardMaterial map={t} roughness={0.55} metalness={0.05} />
      </mesh>
      {/* 中央の通路の敷物 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, -40]} userData={{lintSkip: true}}>
        <planeGeometry args={[1.6, 84]} />
        <meshStandardMaterial color={C.runner} roughness={0.95} />
      </mesh>
      {[-0.74, 0.74].map((x) => (
        <mesh key={x} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.006, -40]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.06, 84]} />
          <meshBasicMaterial color="#d8b25a" />
        </mesh>
      ))}
    </group>
  );
};

// ---- 資料庫の棚：通路の左右に、奥へ続く長い棚の列。棚には小瓶（化合物の見立て）がぎっしり ----
export const STACK = {len: 6.4, h: 3.3, d: 0.62, gap: 2.3, n: 30, x0: 1.9, z0: -5.2, rows: 7, cols: 30};
export const stackZ = (k: number) => STACK.z0 - k * STACK.gap;

export type Bottle = {p: V3; col: THREE.Color; k: number};
// 全部の小瓶の位置（k は「点数」の見立てに使う番号）
export const useBottles = () =>
  useMemo(() => {
    const out: Bottle[] = [];
    const caps = ['#e07a5f', '#81b29a', '#f2cc8f', '#6d9dc5', '#b48ead', '#e9c46a', '#9fc5a8', '#f4a261'];
    let id = 0;
    for (let k = 0; k < STACK.n; k++)
      for (const side of [-1, 1])
        for (const face of [-1, 1])
          for (let r = 0; r < STACK.rows; r++)
            for (let c = 0; c < STACK.cols; c++) {
              const x = side * (STACK.x0 + 0.15 + ((c + 0.5) / STACK.cols) * (STACK.len - 0.3));
              const y = 0.28 + r * ((STACK.h - 0.35) / STACK.rows);
              const z = stackZ(k) + face * (STACK.d / 2 - 0.12);
              const col = new THREE.Color(caps[Math.floor(h1(id * 3.1) * caps.length)]);
              out.push({p: [x, y, z], col, k: id});
              id++;
            }
    return out;
  }, []);

const shelfBoards = (() => {
  const a: number[] = [];
  for (let r = 0; r <= STACK.rows; r++) a.push(0.22 + r * ((STACK.h - 0.35) / STACK.rows));
  return a;
})();

const StackUnit: React.FC<{x: number; z: number; label: string; plate: THREE.Texture}> = ({x, z, plate}) => (
  <group position={[x, 0, z]}>
    {/* 側板と天板 */}
    {[-1, 1].map((s) => (
      <RBox key={s} w={0.08} h={STACK.h} d={STACK.d} r={0.02} at={[s * (STACK.len / 2), 0, 0]} color={C.shelf} shadow={false} />
    ))}
    <RBox w={STACK.len + 0.12} h={0.08} d={STACK.d + 0.04} r={0.02} at={[0, STACK.h, 0]} color={C.shelf} shadow={false} />
    {/* 背板（中央） */}
    <mesh position={[0, STACK.h / 2, 0]} userData={{lintSkip: true}}>
      <boxGeometry args={[STACK.len, STACK.h, 0.04]} />
      <meshStandardMaterial color="#e6efe9" roughness={0.9} />
    </mesh>
    {/* 棚板と真鍮の縁 */}
    {shelfBoards.map((y, i) => (
      <group key={i}>
        <mesh position={[0, y, 0]} userData={{lintSkip: true}}>
          <boxGeometry args={[STACK.len, 0.035, STACK.d]} />
          <meshStandardMaterial color={C.shelf} roughness={0.7} />
        </mesh>
        {[-1, 1].map((f) => (
          <mesh key={f} position={[0, y + 0.01, f * (STACK.d / 2 + 0.004)]} userData={{lintSkip: true}}>
            <boxGeometry args={[STACK.len, 0.02, 0.008]} />
            <meshStandardMaterial color={C.shelfEdge} metalness={0.6} roughness={0.35} />
          </mesh>
        ))}
      </group>
    ))}
    {/* 通路側の端の札（棚の番号） */}
    <mesh position={[-Math.sign(x) * (STACK.len / 2 + 0.045), 2.4, 0]} rotation={[0, -Math.sign(x) * Math.PI / 2, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.46, 0.3]} />
      <meshBasicMaterial map={plate} toneMapped={false} />
    </mesh>
  </group>
);

const platesTex = (n: number) =>
  canvasTex('med-plate' + n, 256, 168, (g) => {
    g.fillStyle = '#e9dcc0';
    g.beginPath();
    g.roundRect(4, 4, 248, 160, 18);
    g.fill();
    g.strokeStyle = '#8a6a33';
    g.lineWidth = 6;
    g.stroke();
    g.fillStyle = '#22394a';
    g.textAlign = 'center';
    g.font = `900 92px ${ZSANS}`;
    g.fillText(String(n).padStart(3, '0'), 128, 118);
  });

// 小瓶の群れ（体＝ガラス、ふた＝色）。glow(i) が 0〜1 の小瓶だけ、ふたが光る
export const Bottles: React.FC<{glow?: (b: Bottle) => number; dim?: number}> = ({glow, dim = 1}) => {
  const B = useBottles();
  const {body, cap, lit, nLit} = useMemo(() => {
    const body = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.06, 0.2, 10), new THREE.MeshStandardMaterial({color: '#bfe2ea', roughness: 0.2, metalness: 0.1, transparent: true, opacity: 0.85}), B.length);
    const cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 0.06, 10), new THREE.MeshStandardMaterial({roughness: 0.5}), B.length);
    const lit = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 12, 8), new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false, transparent: true, opacity: 0.95}), B.length);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    let n = 0;
    B.forEach((b, i) => {
      m.makeTranslation(b.p[0], b.p[1] + 0.1, b.p[2]);
      body.setMatrixAt(i, m);
      m.makeTranslation(b.p[0], b.p[1] + 0.23, b.p[2]);
      cap.setMatrixAt(i, m);
      c.copy(b.col).multiplyScalar(dim);
      cap.setColorAt(i, c);
      const g = glow ? glow(b) : 0;
      if (g > 0.02) {
        m.makeScale(g, g, g).setPosition(b.p[0], b.p[1] + 0.12, b.p[2]);
        lit.setMatrixAt(n, m);
        lit.setColorAt(n, c.set('#9fd8ff').lerp(new THREE.Color('#ffe08a'), g > 0.85 ? 1 : 0));
        n++;
      }
    });
    lit.count = n;
    [body, cap, lit].forEach((x) => {
      x.instanceMatrix.needsUpdate = true;
      if (x.instanceColor) x.instanceColor.needsUpdate = true;
      x.userData.lintSkip = true;
      x.frustumCulled = false;
    });
    return {body, cap, lit, nLit: n};
  }, [B, glow, dim]);
  return (
    <group>
      <primitive object={body} />
      <primitive object={cap} />
      {nLit > 0 && <primitive object={lit} />}
    </group>
  );
};

// 光る小瓶の組（毎コマ大きさだけ変える）。list は光らせ得る小瓶、fn が 0〜1 と色を返す
export const GlowSet: React.FC<{list: Bottle[]; fn: (b: Bottle) => [number, string]}> = ({list, fn}) => {
  const mesh = useMemo(() => {
    const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshBasicMaterial({color: '#ffffff', toneMapped: false}), Math.max(1, list.length));
    m.userData.lintSkip = true;
    m.frustumCulled = false;
    return m;
  }, [list]);
  const M = new THREE.Matrix4();
  const c = new THREE.Color();
  let n = 0;
  list.forEach((b) => {
    const [g, col] = fn(b);
    if (g < 0.02) return;
    M.makeScale(g, g, g).setPosition(b.p[0], b.p[1] + 0.12, b.p[2]);
    mesh.setMatrixAt(n, M);
    mesh.setColorAt(n, c.set(col));
    n++;
  });
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return n > 0 ? <primitive object={mesh} /> : null;
};

export const Stacks: React.FC = () => (
  <group>
    {Array.from({length: STACK.n}, (_, k) =>
      [-1, 1].map((s) => <StackUnit key={k + '_' + s} x={s * (STACK.x0 + STACK.len / 2)} z={stackZ(k)} label="" plate={platesTex(k * 2 + (s > 0 ? 2 : 1))} />),
    )}
    {/* 奥の壁一面の棚（遠くで続いていく見え方） */}
    <mesh position={[0, 4.5, -76]} userData={{lintSkip: true}}>
      <planeGeometry args={[60, 9]} />
      <meshStandardMaterial map={farWallTex()} roughness={0.9} />
    </mesh>

  </group>
);

const farWallTex = () =>
  canvasTex('med-farwall', 1024, 256, (g) => {
    g.fillStyle = '#9fc2c0';
    g.fillRect(0, 0, 1024, 256);
    for (let r = 0; r < 10; r++)
      for (let c = 0; c < 120; c++) {
        g.fillStyle = ['#e07a5f', '#81b29a', '#f2cc8f', '#6d9dc5', '#b48ead'][Math.floor(h1(r * 131 + c) * 5)];
        g.globalAlpha = 0.55;
        g.fillRect(c * 8.5 + 2, 14 + r * 24, 5, 10);
      }
    g.globalAlpha = 1;
    g.fillStyle = '#c9a25a';
    for (let r = 0; r <= 10; r++) g.fillRect(0, 26 + r * 24, 1024, 2);
  });

// ---- 世界の中に吊るした大きな数字の看板（ほうろうの板と鎖） ----
export const hangTex = (big: string, sub: string, key: string) =>
  canvasTex('med-hang' + key, 1600, 560, (g) => {
    g.fillStyle = '#f3ead6';
    g.beginPath();
    g.roundRect(10, 10, 1580, 540, 46);
    g.fill();
    g.strokeStyle = '#b08a44';
    g.lineWidth = 16;
    g.stroke();
    g.strokeStyle = '#22394a';
    g.lineWidth = 4;
    g.beginPath();
    g.roundRect(40, 40, 1520, 480, 30);
    g.stroke();
    g.textAlign = 'center';
    g.fillStyle = '#22394a';
    g.font = `900 250px ${ZSANS}`;
    g.fillText(big, 800, 320);
    g.fillStyle = '#8a3b33';
    g.font = `800 82px ${ZSANS}`;
    g.fillText(sub, 800, 460);
  });

export const HangSign: React.FC<{at: V3; w: number; tex: THREE.Texture; rotY?: number}> = ({at, w, tex, rotY = 0}) => {
  const h = (w * 560) / 1600;
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <mesh userData={{lintSkip: true}}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * w * 0.38, h / 2 + 0.9, 0]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.012, 0.012, 1.8, 6]} />
          <meshStandardMaterial color="#b08a44" metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
};

// 入口の柱の銘板（模式の表現だと示す）
export const plaqueTex = () =>
  canvasTex('med-plaque', 900, 500, (g) => {
    g.fillStyle = '#c9a25a';
    g.beginPath();
    g.roundRect(6, 6, 888, 508, 28);
    g.fill();
    g.fillStyle = '#f6efdc';
    g.beginPath();
    g.roundRect(26, 26, 848, 468, 20);
    g.fill();
    g.fillStyle = '#22394a';
    g.textAlign = 'center';
    g.font = `900 104px ${ZSANS}`;
    g.fillText('化合物データの', 450, 170);
    g.fillText('資料庫', 450, 300);
    g.fillStyle = '#8a3b33';
    g.font = `800 64px ${ZSANS}`;
    g.fillText('（データベースの模式図）', 450, 420);
  });

export const Gate: React.FC<{z: number}> = ({z}) => (
  <group position={[0, 0, z]}>
    {[-1, 1].map((sx) => (
      <group key={sx} position={[sx * 1.3, 0, 0]}>
        <RBox w={0.42} h={3.0} d={0.42} r={0.04} at={[0, 0, 0]} color="#4f8a8c" shadow={false} />
        <RBox w={0.54} h={0.28} d={0.54} r={0.04} at={[0, 0, 0]} color="#c9a25a" shadow={false} />
        <RBox w={0.54} h={0.16} d={0.54} r={0.03} at={[0, 3.0, 0]} color="#c9a25a" shadow={false} />
      </group>
    ))}
    <RBox w={3.2} h={0.9} d={0.36} r={0.05} at={[0, 3.16, 0]} color="#4f8a8c" shadow={false} />
    <mesh position={[0, 3.61, 0.185]} userData={{lintSkip: true}}>
      <planeGeometry args={[1.48, 0.82]} />
      <meshBasicMaterial map={plaqueTex()} toneMapped={false} />
    </mesh>
  </group>
);

// 天井と吊り灯（通路に沿って暖かい灯りが並ぶ）
export const Ceiling: React.FC<{warm?: number}> = ({warm = 0}) => {
  const wallMap = useMemo(() => {
    const tx = wallTex().clone();
    tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
    tx.repeat.set(14, 1);
    tx.needsUpdate = true;
    return tx;
  }, []);
  return (
  <group>
    {/* ガラスの天井：白い格子＋明るい空。昼の自然光がそのまま落ちる */}
    <mesh position={[0, 7.2, -36]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[44, 100]} />
      <meshBasicMaterial color="#eaf5fb" side={THREE.DoubleSide} toneMapped={false} />
    </mesh>
    {Array.from({length: 26}, (_, i) => (
      <mesh key={'r' + i} position={[0, 7.1, 2 - i * 3.6]} userData={{lintSkip: true}}>
        <boxGeometry args={[44, 0.12, 0.14]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.6} />
      </mesh>
    ))}
    {Array.from({length: 9}, (_, i) => (
      <mesh key={'c' + i} position={[-16 + i * 4, 7.08, -36]} userData={{lintSkip: true}}>
        <boxGeometry args={[0.12, 0.12, 100]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.6} />
      </mesh>
    ))}
    {/* 左右の壁：背の高い窓が並ぶ */}
    {[-1, 1].map((sx) => (
      <group key={sx} position={[sx * 11.5, 0, 0]}>
        <mesh position={[0, 3.6, -36]} rotation={[0, -sx * Math.PI / 2, 0]} userData={{lintSkip: true}}>
          <planeGeometry args={[100, 7.2]} />
          <meshStandardMaterial map={wallMap} roughness={0.9} />
        </mesh>
        {Array.from({length: 20}, (_, i) => (
          <mesh key={i} position={[-sx * 0.02, 3.5, 1 - i * 4.4]} rotation={[0, -sx * Math.PI / 2, 0]} userData={{lintSkip: true}}>
            <planeGeometry args={[2.0, 5.0]} />
            <meshBasicMaterial map={windowTex()} toneMapped={false} />
          </mesh>
        ))}
      </group>
    ))}
    {/* 天窓から落ちる光の筋（奥へ並ぶ） */}
    {Array.from({length: 8}, (_, i) => (
      <mesh key={'b' + i} position={[-0.8 + (i % 2) * 1.6, 3.6, -6 - i * 5.5]} rotation={[0.0, 0, 0.18]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.9, 1.6, 7.2, 24, 1, true]} />
        <meshBasicMaterial color="#fff6dc" transparent opacity={0.06} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
    ))}
    {[-15.5, -19.5, -28.5, -33, -38, -43].flatMap((z, i) =>
      [-1, 1].map((sx) => (
        <group key={i + '_' + sx} position={[sx * 1.0, 0, z]}>
          <mesh position={[0, 5.9, 0]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.006, 0.006, 2.4, 4]} />
            <meshBasicMaterial color="#8a7a5a" />
          </mesh>
          <mesh position={[0, 4.65, 0]} userData={{lintSkip: true}}>
            <coneGeometry args={[0.22, 0.18, 20, 1, true]} />
            <meshStandardMaterial color="#c9a25a" metalness={0.5} roughness={0.4} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 4.56, 0]} userData={{lintSkip: true}}>
            <sphereGeometry args={[0.09, 14, 10]} />
            <meshBasicMaterial color={warm > 0 && i < 6 * warm ? '#ffcf6a' : '#f3efe4'} toneMapped={false} />
          </mesh>
        </group>
      )),
    )}
  </group>
);
};

// =====================================================================
// 研究者の実験の一角
// =====================================================================
export const Bench: React.FC<{at: V3; w: number; d: number; rotY?: number}> = ({at, w, d, rotY = 0}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <Shade w={w * 1.04} d={d * 1.08} at={[0, 0, 0]} h={BENCH_H} o={0.3} />
    <RBox w={w} h={0.05} d={d} r={0.02} at={[0, BENCH_H - 0.05, 0]} color={C.bench} rough={0.45} shadow={false} />
    {/* 下の収納（引き出し付きの箱） */}
    <RBox w={w * 0.96} h={BENCH_H - 0.05} d={d * 0.9} r={0.03} at={[0, 0, 0]} color={C.benchSide} shadow={false} />
    {Array.from({length: Math.round(w / 0.5)}, (_, i) => {
      const a = {length: Math.round(w / 0.5)};
      const x = -w * 0.48 + ((i + 0.5) / a.length) * w * 0.96;
      return (
        <group key={i}>
          <mesh position={[x, BENCH_H * 0.62, d * 0.451]} userData={{lintSkip: true}}>
            <planeGeometry args={[(w * 0.96) / a.length - 0.04, 0.003]} />
            <meshBasicMaterial color="#3f5f66" />
          </mesh>
          <RBox w={0.12} h={0.02} d={0.02} r={0.008} at={[x, BENCH_H * 0.47, d * 0.45 + 0.005]} color="#c9a25a" shadow={false} />
        </group>
      );
    })}
  </group>
);

// 寒天の皿（菌の点々。clear=1 で菌が消え、透明な輪が広がる）
const dishTex = (seed: number, clear: number, grow = 0) =>
  canvasTex('med-dish' + seed + '_' + (Math.round(clear * 20) / 20).toFixed(2) + '_' + (Math.round(grow * 10) / 10).toFixed(1), 256, 256, (g) => {
    grow = Math.round(grow * 10) / 10;
    g.fillStyle = C.agar;
    g.beginPath();
    g.arc(128, 128, 124, 0, Math.PI * 2);
    g.fill();
    clear = Math.round(clear * 20) / 20;
    const keep = 1 - clear;
    for (let i = 0; i < 90; i++) {
      const a = h1(seed * 97 + i) * Math.PI * 2;
      const r = Math.sqrt(h1(seed * 31 + i * 7)) * 108;
      if (h1(seed * 13 + i * 3) > keep) continue;
      g.fillStyle = i % 3 ? '#d9cfa4' : '#c2b688';
      g.beginPath();
      g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, (4 + h1(i + seed) * 7) * (1 + 0.9 * grow), 0, Math.PI * 2);
      g.fill();
    }
    if (grow > 0.3) {
      // 効かなかった皿：菌が広がったまま、赤い×
      g.strokeStyle = `rgba(200,70,55,${Math.min(1, (grow - 0.3) / 0.5)})`;
      g.lineCap = 'round';
      for (const [lw, col] of [[48, 'rgba(255,255,255,0.9)'], [34, g.strokeStyle]] as [number, string | CanvasGradient | CanvasPattern][]) {
        g.strokeStyle = col;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(40, 40);
        g.lineTo(216, 216);
        g.moveTo(216, 40);
        g.lineTo(40, 216);
        g.stroke();
      }
    }
    if (clear > 0.5) {
      g.fillStyle = `rgba(160,225,215,${0.55 * (clear - 0.5) * 2})`;
      g.beginPath();
      g.arc(128, 128, 96, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = 'rgba(60,170,150,1)';
      g.lineWidth = 12;
      g.beginPath();
      g.arc(128, 128, 60 + clear * 40, 0, Math.PI * 2);
      g.stroke();
    }
  });

export const Dish: React.FC<{at: V3; seed: number; clear?: number; grow?: number; r?: number}> = ({at, seed, clear = 0, grow = 0, r = 0.085}) => (
  <group position={at}>
    <mesh position={[0, 0.006, 0]}>
      <cylinderGeometry args={[r, r, 0.012, 32]} />
      <meshStandardMaterial color="#eef7f8" transparent opacity={0.5} roughness={0.1} />
    </mesh>
    <mesh position={[0, 0.0125, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <circleGeometry args={[r * 0.95, 32]} />
      <meshStandardMaterial map={dishTex(seed, clear, grow)} roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.02, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[r * 1.03, r * 1.03, 0.012, 32, 1, true]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.35} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

// 試験管立て（283本を試す見立て。札は台の正面）
export const TubeRack: React.FC<{at: V3; rotY?: number; label: THREE.Texture; tested?: number; hit?: number}> = ({at, rotY = 0, label, tested = 0, hit = 0}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <RBox w={0.5} h={0.035} d={0.14} r={0.01} at={[0, 0, 0]} color="#e7eef0" shadow={false} />
    <RBox w={0.5} h={0.02} d={0.14} r={0.008} at={[0, 0.1, 0]} color="#e7eef0" shadow={false} />
    {[-1, 1].map((s) => (
      <RBox key={s} w={0.02} h={0.12} d={0.14} r={0.006} at={[s * 0.24, 0, 0]} color="#c4d2d6" shadow={false} />
    ))}
    {Array.from({length: 16}, (_, i) =>
      [0, 1].map((r) => {
        const done = i + r * 16 < tested * 32;
        const isHit = hit > 0 && ((i === 5 && r === 0) || (i === 11 && r === 1));
        return (
          <group key={i + '_' + r} position={[-0.21 + i * 0.028, 0.02, -0.03 + r * 0.06]}>
            <mesh position={[0, 0.07, 0]} userData={{allowSink: true}}>
              <cylinderGeometry args={[0.009, 0.009, 0.14, 8]} />
              <meshStandardMaterial color={C.glass} transparent opacity={0.6} roughness={0.1} />
            </mesh>
            <mesh position={[0, 0.035, 0]} userData={{lintSkip: true}}>
              <cylinderGeometry args={[0.0085, 0.0085, 0.06, 8]} />
              <meshStandardMaterial emissive={isHit ? '#ff8a00' : '#000000'} emissiveIntensity={isHit ? 3 * hit : 0} color={isHit ? '#ffa31a' : done ? (hit > 0 ? '#aab4b8' : '#9fd3c7') : ['#e07a5f', '#81b29a', '#f2cc8f', '#6d9dc5', '#b48ead'][Math.floor(h1(i * 5 + r) * 5)]} />
            </mesh>
          </group>
        );
      }),
    )}
    <mesh position={[0, 0.055, 0.0715]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.36, 0.09]} />
      <meshBasicMaterial map={label} toneMapped={false} />
    </mesh>
  </group>
);

export const rackTex = () =>
  canvasTex('med-rack', 512, 128, (g) => {
    g.fillStyle = '#22394a';
    g.beginPath();
    g.roundRect(0, 0, 512, 128, 18);
    g.fill();
    g.fillStyle = '#ffe08a';
    g.textAlign = 'center';
    g.font = `900 96px ${ZSANS}`;
    g.fillText('283', 180, 100);
    g.fillStyle = '#ffffff';
    g.font = `800 48px ${ZSANS}`;
    g.fillText('種類を試す', 385, 92);
  });

// 顕微鏡（台・柱・筒・接眼）
export const Microscope: React.FC<{at: V3; rotY?: number}> = ({at, rotY = 0}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <RBox w={0.16} h={0.03} d={0.2} r={0.012} at={[0, 0, 0]} color="#e9edf0" shadow={false} />
    <RBox w={0.05} h={0.26} d={0.06} r={0.015} at={[0, 0.02, -0.07]} color="#e9edf0" shadow={false} sink />
    <RBox w={0.12} h={0.015} d={0.1} r={0.006} at={[0, 0.1, 0.01]} color="#2b3d48" shadow={false} />
    <group position={[0, 0.24, -0.02]} rotation={[0.45, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[0.022, 0.026, 0.16, 16]} />
        <meshStandardMaterial color="#2b3d48" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 0.05, 12]} />
        <meshStandardMaterial color="#e9edf0" />
      </mesh>
    </group>
    <mesh position={[0, 0.15, 0.015]}>
      <cylinderGeometry args={[0.012, 0.016, 0.06, 12]} />
      <meshStandardMaterial color="#9aa6ad" metalness={0.5} roughness={0.3} />
    </mesh>
  </group>
);

// 分子の骨組みの模型（2つの六角の環を「O–C–C–N」の鎖がつなぐ形。見つかったなかまの共通の骨組みの見立て）
export const MolModel: React.FC<{at: V3; s?: number; glow?: number; rotY?: number}> = ({at, s = 1, glow = 0, rotY = 0}) => {
  const atoms = useMemo(() => {
    const A: {p: V3; c: string; r: number}[] = [];
    const ring = (cx: number, cy: number, rot: number) => {
      for (let i = 0; i < 6; i++) {
        const a = rot + (i * Math.PI) / 3;
        A.push({p: [cx + Math.cos(a) * 0.14, cy + Math.sin(a) * 0.14, 0], c: '#3a4650', r: 0.035});
      }
    };
    ring(-0.42, 0, 0);
    ring(0.42, 0.02, 0);
    // 鎖（O, C, C, N）
    const chain: [number, number, string][] = [
      [-0.22, 0.06, '#d9423b'],
      [-0.08, -0.03, '#3a4650'],
      [0.06, 0.06, '#3a4650'],
      [0.2, -0.02, '#3d6fd6'],
    ];
    chain.forEach(([x, y, c]) => A.push({p: [x, y, 0], c, r: 0.04}));
    A.push({p: [-0.49, 0.2, 0.0], c: '#4caf50', r: 0.045}); // 塩素
    return A;
  }, []);
  const bonds = useMemo(() => {
    const b: [V3, V3][] = [];
    for (const off of [0, 6]) for (let i = 0; i < 6; i++) b.push([atoms[off + i].p, atoms[off + ((i + 1) % 6)].p]);
    b.push([atoms[0].p, atoms[12].p], [atoms[12].p, atoms[13].p], [atoms[13].p, atoms[14].p], [atoms[14].p, atoms[15].p], [atoms[15].p, atoms[9].p], [atoms[1].p, atoms[16].p]);
    return b;
  }, [atoms]);
  return (
    <group position={at} rotation={[0, rotY, 0]} scale={s}>
      {atoms.map((a, i) => (
        <mesh key={i} position={a.p}>
          <sphereGeometry args={[a.r, 16, 12]} />
          <meshStandardMaterial color={a.c} emissive={glow > 0 ? '#ffd36a' : '#000000'} emissiveIntensity={glow * 0.12} roughness={0.35} />
        </mesh>
      ))}
      {bonds.map(([a, b], i) => (
        <Strut key={i} a={a} b={b} r={0.012} color="#c9ced3" />
      ))}
      {glow > 0 && (
        <mesh userData={{lintSkip: true}}>
          <sphereGeometry args={[0.7, 24, 16]} />
          <meshBasicMaterial color="#ffd36a" transparent opacity={0.035 * glow} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
};

// 次の実験台（丸い小さな台と、上から当たる光の輪）
export const NextStand: React.FC<{at: V3; lit: number}> = ({at, lit}) => (
  <group position={at}>
    <Shade w={0.7} d={0.7} at={[0, 0, 0]} h={0.8} round o={0.3} />
    <mesh position={[0, 0.36, 0]}>
      <cylinderGeometry args={[0.05, 0.12, 0.72, 20]} />
      <meshStandardMaterial color="#2b4556" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.74, 0]}>
      <cylinderGeometry args={[0.3, 0.3, 0.04, 36]} />
      <meshStandardMaterial color="#e9edf0" roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.762, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <ringGeometry args={[0.22, 0.26, 48]} />
      <meshBasicMaterial color="#ffd36a" transparent opacity={0.4 + 0.6 * lit} toneMapped={false} />
    </mesh>
    {lit > 0 && (
      <mesh position={[0, 1.6, 0]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.12, 0.34, 1.7, 32, 1, true]} />
        <meshBasicMaterial color="#ffe6a6" transparent opacity={0.16 * lit} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
      </mesh>
    )}
  </group>
);

// 机の上に立てる記録の板（実物の額。すりガラス調の明るい板）
export const recordTex = (stage = 3) =>
  canvasTex('med-record' + stage, 1024, 720, (g) => {
    g.fillStyle = '#f4f7f8';
    g.beginPath();
    g.roundRect(8, 8, 1008, 704, 36);
    g.fill();
    g.strokeStyle = '#5d7f86';
    g.lineWidth = 12;
    g.stroke();
    g.textAlign = 'left';
    g.fillStyle = '#22394a';
    g.font = `900 92px ${ZSANS}`;
    g.fillText('マウスの実験', 70, 150);
    g.fillStyle = '#2f8a6e';
    g.font = `900 84px ${ZSANS}`;
    if (stage >= 1) g.fillText('菌の量が減った', 70, 270);
    g.strokeStyle = '#c4d2d6';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(60, 340);
    g.lineTo(964, 340);
    g.stroke();
    g.fillStyle = '#22394a';
    g.font = `900 92px ${ZSANS}`;
    if (stage >= 2) g.fillText('人では', 70, 470);
    g.fillStyle = '#b0563f';
    g.font = `900 84px ${ZSANS}`;
    if (stage >= 3) g.fillText('まだ確かめていない', 70, 590);
    // マウスの絵（右上）
    g.fillStyle = '#8c9aa3';
    g.beginPath(); g.ellipse(860, 150, 78, 46, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(790, 112, 26, 26, 0, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(925, 128, 34, 30, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#8c9aa3'; g.lineWidth = 8; g.beginPath(); g.moveTo(785, 165); g.quadraticCurveTo(730, 200, 720, 150); g.stroke();
    g.fillStyle = '#22394a'; g.beginPath(); g.arc(945, 122, 6, 0, Math.PI * 2); g.fill();
    if (stage >= 1) { g.strokeStyle = '#2f8a6e'; g.lineWidth = 14; g.beginPath(); g.moveTo(800, 250); g.lineTo(840, 290); g.lineTo(920, 210); g.stroke(); }
    // 人の絵（右下）
    g.fillStyle = '#8c9aa3';
    g.beginPath(); g.arc(910, 410, 38, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.roundRect(855, 456, 110, 110, 40); g.fill();
    if (stage >= 3) { g.fillStyle = '#b0563f'; g.font = `900 120px ${ZSANS}`; g.textAlign = 'center'; g.fillText('?', 910, 690); }
  });

export const Easel: React.FC<{at: V3; rotY?: number; tex: THREE.Texture; w?: number}> = ({at, rotY = 0, tex, w = 0.62}) => {
  const h = (w * 720) / 1024;
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <group position={[0, h / 2 + 0.02, 0]} rotation={[-0.18, 0, 0]}>
        <RBox w={w + 0.04} h={h + 0.04} d={0.025} r={0.012} at={[0, -h / 2 - 0.02, -0.014]} color="#c9a25a" shadow={false} />
        <mesh position={[0, 0, 0.0]} userData={{lintSkip: true}}>
          <planeGeometry args={[w, h]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      </group>
      <Strut a={[0, 0, -0.12]} b={[0, h * 0.7, -0.03]} r={0.008} color="#8a6a33" />
    </group>
  );
};

// 増えていく菌の皿をうつす小さな画面（机の奥）
export const growthTex = (prog = 1, drop = 0) =>
  canvasTex('med-growth' + prog.toFixed(2) + '_' + drop.toFixed(2), 640, 400, (g) => {
    g.fillStyle = '#e8f0ef';
    g.fillRect(0, 0, 640, 400);
    g.strokeStyle = '#b9c9cb';
    g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      g.beginPath();
      g.moveTo(40, 60 + i * 56);
      g.lineTo(610, 60 + i * 56);
      g.stroke();
    }
    g.strokeStyle = '#b0563f';
    g.lineWidth = 10;
    g.beginPath();
    for (let x = 0; x <= 560 * prog; x += 8) {
      const y = 340 - 260 / (1 + Math.exp(-(x - 300) / 60));
      x === 0 ? g.moveTo(50 + x, y) : g.lineTo(50 + x, y);
    }
    g.stroke();
    if (drop > 0) {
      // 見つけた物質を入れた皿：途中から菌が減る（緑）
      g.strokeStyle = '#2f8a6e';
      g.lineWidth = 12;
      g.beginPath();
      const y0 = 340 - 260 / (1 + Math.exp(-(250 - 300) / 60));
      g.moveTo(300, y0);
      for (let x = 250; x <= 250 + 310 * drop; x += 8) {
        const y = y0 + (330 - y0) * (1 - Math.exp(-(x - 250) / 90));
        g.lineTo(50 + x, y);
      }
      g.stroke();
    }
    g.fillStyle = '#22394a';
    g.font = `900 52px ${ZSANS}`;
    g.fillText('MRSA', 50, 52);
  });
