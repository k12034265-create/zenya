// 既存の部品キットを使わずにゼロから作る「机の上の町の模型」（2026-12-18）。
// 本物っぽさ：環境の映り込み（RoomEnvironment）・ACESトーンマップ・手続きで描いた質感（アスファルト・れんが・木目）・小さな人と車・手前と奥のぼかし。
// 使うのは three / r3f / remotion の素の機能と、今夜この回のために書いた ../fresh/Fresh の rbox だけ。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {rbox} from '../fresh/Fresh';

export const mix = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(t, 0, 1)).getHexString();
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const C = (h: string) => h;

// ---------- 手続きで描く質感 ----------
const texCache = new Map<string, THREE.Texture>();
export const canvasTex = (key: string, w: number, h: number, draw: (x: CanvasRenderingContext2D) => void, repeat: [number, number] = [1, 1]) => {
  const hit = texCache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  texCache.set(key, t);
  return t;
};
const noiseFill = (x: CanvasRenderingContext2D, w: number, h: number, base: [number, number, number], amp: number, n: number, seed = 1) => {
  x.fillStyle = `rgb(${base.join(',')})`;
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < n; i++) {
    const v = (rnd(i * 3.1 + seed) - 0.5) * amp;
    x.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 255})`;
    const s = 1 + rnd(i + seed * 7) * 2.5;
    x.fillRect(rnd(i * 1.7 + seed) * w, rnd(i * 2.3 + seed) * h, s, s);
  }
};
export const asphaltTex = () => canvasTex('asphalt', 256, 256, (x) => noiseFill(x, 256, 256, [92, 94, 104], 70, 9000, 3), [12, 1]);
export const grassTex = () => canvasTex('grass', 256, 256, (x) => noiseFill(x, 256, 256, [128, 176, 104], 60, 8000, 5), [10, 6]);
export const tileTex = () =>
  canvasTex('tile', 128, 128, (x) => {
    noiseFill(x, 128, 128, [214, 206, 196], 30, 1500, 7);
    x.strokeStyle = 'rgba(120,110,100,0.45)';
    x.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 128); x.stroke();
      x.beginPath(); x.moveTo(0, i * 32); x.lineTo(128, i * 32); x.stroke();
    }
  }, [26, 1]);
export const brickTex = (key: string, base: [number, number, number]) =>
  canvasTex('brick' + key, 256, 256, (x) => {
    noiseFill(x, 256, 256, base, 26, 2500, 11);
    x.strokeStyle = 'rgba(245,240,230,0.55)';
    x.lineWidth = 2;
    for (let r = 0; r < 16; r++) {
      const y = r * 16;
      x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke();
      for (let k = 0; k < 9; k++) {
        const xx = k * 32 + (r % 2) * 16;
        x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + 16); x.stroke();
      }
    }
  }, [2, 2]);
export const woodTex = () =>
  canvasTex('wood', 512, 128, (x) => {
    x.fillStyle = '#a8724a';
    x.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 70; i++) {
      x.strokeStyle = `rgba(${rnd(i) > 0.5 ? '90,50,25' : '210,160,110'},${0.15 + rnd(i + 3) * 0.25})`;
      x.lineWidth = 1 + rnd(i + 9) * 3;
      x.beginPath();
      const y = rnd(i * 5) * 128;
      x.moveTo(0, y);
      for (let k = 0; k <= 16; k++) x.lineTo(k * 32, y + Math.sin(k * 0.7 + i) * 4);
      x.stroke();
    }
  }, [3, 1]);

// 環境の映り込み（部屋の光）。r3f の scene.environment に入れる
export const EnvLight: React.FC<{intensity: number}> = ({intensity}) => {
  const {gl, scene} = useThree();
  const env = useMemo(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const t = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    return t;
  }, [gl]);
  scene.environment = env;
  (scene as any).environmentIntensity = intensity;
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
  return null;
};

// ぼかした接地の影
const blobTex = () =>
  canvasTex('blob', 128, 128, (x) => {
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(20,20,30,0.5)');
    g.addColorStop(0.55, 'rgba(20,20,30,0.2)');
    g.addColorStop(1, 'rgba(20,20,30,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
  });
export const Blob: React.FC<{x: number; z: number; w: number; d: number; y?: number; o?: number; r?: number}> = ({x, z, w, d, y = 0.012, o = 1, r = 0}) => (
  <mesh position={[x, y, z]} rotation={[-Math.PI / 2, 0, r]} userData={{shadow: true}} renderOrder={1}>
    <planeGeometry args={[w, d]} />
    <meshBasicMaterial map={blobTex()} transparent opacity={o} depthWrite={false} />
  </mesh>
);
export const M: React.FC<{c: string; r?: number; m?: number; map?: THREE.Texture; e?: string; ei?: number; t?: number}> = ({c, r = 0.7, m = 0, map, e, ei = 0, t}) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} map={map} emissive={e ?? '#000000'} emissiveIntensity={ei} transparent={t !== undefined} opacity={t ?? 1} />
);
const skip = {lintSkip: true};

// ---------- 地面 ----------
export const Board: React.FC<{night: number}> = ({night}) => (
  <group>
    {/* 模型の台（木）: 上面は y=0 */}
    <mesh position={[0, -0.45, 0]} userData={skip}>
      <boxGeometry args={[27, 0.9, 17]} />
      <M c="#ffffff" map={woodTex()} r={0.55} />
    </mesh>
    <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={skip}>
      <planeGeometry args={[26.6, 16.6]} />
      <M c="#ffffff" map={grassTex()} r={0.95} />
    </mesh>
    {/* 道路（x方向）と白線・横断歩道 */}
    <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={skip}>
      <planeGeometry args={[26.6, 2.2]} />
      <M c="#ffffff" map={asphaltTex()} r={0.9} />
    </mesh>
    {Array.from({length: 22}, (_, i) => (
      <mesh key={'ln' + i} position={[-12.6 + i * 1.2, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={skip}>
        <planeGeometry args={[0.6, 0.06]} />
        <M c="#f2efe6" r={0.6} />
      </mesh>
    ))}
    {Array.from({length: 7}, (_, i) => (
      <mesh key={'cw' + i} position={[-0.5, 0.012, -0.9 + i * 0.3]} rotation={[-Math.PI / 2, 0, 0]} userData={skip}>
        <planeGeometry args={[0.8, 0.15]} />
        <M c="#f2efe6" r={0.6} />
      </mesh>
    ))}
    {/* 歩道（縁石つき） */}
    {[-1, 1].map((s) => (
      <group key={'sw' + s}>
        <mesh position={[0, 0.03, s * 1.6]} userData={skip}>
          <boxGeometry args={[26.6, 0.06, 0.8]} />
          <M c="#ffffff" map={tileTex()} r={0.85} />
        </mesh>
        <mesh position={[0, 0.035, s * 1.18]} userData={skip}>
          <boxGeometry args={[26.6, 0.07, 0.06]} />
          <M c="#c9c4bc" r={0.8} />
        </mesh>
      </group>
    ))}
    {/* 街灯 */}
    {Array.from({length: 9}, (_, i) => {
      const x = -11 + i * 2.8, z = i % 2 ? 1.9 : -1.9;
      return (
        <group key={'sl' + i} position={[x, 0.06, z]} userData={skip}>
          <mesh position={[0, 0.45, 0]} userData={skip}><cylinderGeometry args={[0.018, 0.024, 0.9, 10]} /><M c="#4a4f5c" r={0.4} m={0.6} /></mesh>
          <mesh position={[0, 0.9, z > 0 ? -0.1 : 0.1]} userData={skip}><boxGeometry args={[0.1, 0.03, 0.22]} /><M c="#4a4f5c" r={0.4} m={0.6} /></mesh>
          <mesh position={[0, 0.88, z > 0 ? -0.18 : 0.18]} userData={skip}>
            <sphereGeometry args={[0.035, 12, 8]} />
            <M c="#fff4d6" e="#ffd98a" ei={night * 2.2} />
          </mesh>
        </group>
      );
    })}
  </group>
);

// 木（本物っぽく：幹＋葉の塊を色違いで重ねる）
export const Tree: React.FC<{x: number; z: number; s?: number; c?: string}> = ({x, z, s = 1, c = '#5f9e4f'}) => (
  <group position={[x, 0, z]} scale={s} userData={skip}>
    <Blob x={0} z={0} w={1.1} d={1.1} />
    <mesh position={[0, 0.3, 0]} userData={skip}><cylinderGeometry args={[0.04, 0.06, 0.6, 8]} /><M c="#6b4a33" r={0.9} /></mesh>
    {[[0, 0.75, 0, 0.32], [0.18, 0.62, 0.1, 0.24], [-0.17, 0.66, -0.06, 0.25], [0.03, 0.95, -0.05, 0.22], [-0.05, 0.6, 0.2, 0.2]].map(([a, b, d, r], i) => (
      <mesh key={i} position={[a, b, d]} userData={skip}>
        <icosahedronGeometry args={[r, 2]} />
        <M c={mix(c, i % 2 ? '#7fbf5e' : '#467a3a', 0.35)} r={0.95} />
      </mesh>
    ))}
  </group>
);

// 窓（夜に光る）
export const Win: React.FC<{w: number; h: number; on: number; p: [number, number, number]; ry?: number}> = ({w, h, on, p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]} userData={skip}>
    <mesh position={[0, 0, 0.006]} userData={skip}><boxGeometry args={[w + 0.04, h + 0.04, 0.012]} /><M c="#e9e6e0" r={0.6} /></mesh>
    <mesh position={[0, 0, 0.014]} userData={skip}>
      <boxGeometry args={[w, h, 0.006]} />
      <M c={mix('#2e3a52', '#ffd58a', on)} r={0.08} m={0.2} e="#ffc56b" ei={on * 1.4} />
    </mesh>
  </group>
);

// 家（切妻屋根・れんが）
export const House: React.FC<{x: number; z: number; w?: number; d?: number; h?: number; wall: [number, number, number]; roof: string; night: number; seed: number}> = ({x, z, w = 2, d = 1.6, h = 1.0, wall, roof, night, seed}) => {
  const roofGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 - 0.12, 0);
    s.lineTo(0, 0.7);
    s.lineTo(w / 2 + 0.12, 0);
    s.lineTo(-w / 2 - 0.12, 0);
    const g = new THREE.ExtrudeGeometry(s, {depth: d + 0.2, bevelEnabled: false});
    g.translate(0, 0, -(d + 0.2) / 2);
    return g;
  }, [w, d]);
  const lit = night > 0.3 ? (rnd(seed) > 0.4 ? 1 : 0) * night : 0;
  return (
    <group position={[x, 0, z]}>
      <Blob x={0} z={0} w={w + 1} d={d + 1} />
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <M c="#ffffff" map={brickTex(String(seed), wall)} r={0.85} />
      </mesh>
      <mesh geometry={roofGeo} position={[0, h, 0]} userData={skip}><M c={roof} r={0.7} /></mesh>
      <Win w={0.36} h={0.32} on={lit} p={[-w * 0.25, h * 0.6, -d / 2]} ry={Math.PI} />
      <Win w={0.36} h={0.32} on={lit * 0.8} p={[w * 0.25, h * 0.6, -d / 2]} ry={Math.PI} />
      <mesh position={[0, 0.25, -d / 2 - 0.01]} userData={skip}><boxGeometry args={[0.3, 0.5, 0.02]} /><M c="#5a3b2a" r={0.6} /></mesh>
    </group>
  );
};

// ---------- 実験室の中身 ----------
// 384穴のプレート（16×24）。color(i) で各穴の色を決める
export const Plate: React.FC<{p: [number, number, number]; col: (i: number, r: number, c: number) => string; s?: number}> = ({p, col, s = 1}) => {
  const ref = React.useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.CylinderGeometry(0.0085, 0.0085, 0.006, 10), []);
  const o = useMemo(() => new THREE.Object3D(), []);
  const c = useMemo(() => new THREE.Color(), []);
  const apply = () => {
    if (!ref.current) return;
    for (let r = 0; r < 16; r++)
      for (let k = 0; k < 24; k++) {
        const i = r * 24 + k;
        o.position.set(-0.23 + k * 0.02, 0.0185, -0.15 + r * 0.02);
        o.updateMatrix();
        ref.current.setMatrixAt(i, o.matrix);
        ref.current.setColorAt(i, c.set(col(i, r, k)));
      }
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
  };
  apply();
  React.useLayoutEffect(apply);
  return (
    <group position={p} scale={s} userData={skip}>
      <mesh position={[0, 0.0075, 0]} userData={skip}><boxGeometry args={[0.5, 0.015, 0.34]} /><M c="#f4f6fa" r={0.35} /></mesh>
      <instancedMesh ref={ref} args={[geo, undefined, 384]} userData={skip}>
        <meshStandardMaterial roughness={0.25} emissive="#000000" />
      </instancedMesh>
    </group>
  );
};

// ロボットの腕（台・肩・ひじ・手首・つかみ）。a,b,c は関節角
const ARM_O = '#f08a24', ARM_G = '#d9dde3', ARM_D = '#3a3f4a';
export const Arm: React.FC<{p: [number, number, number]; a: number; b: number; c: number; ry?: number; s?: number}> = ({p, a, b, c, ry = 0, s = 1}) => (
  <group position={p} rotation={[0, ry, 0]} scale={s} userData={skip}>
    {/* 土台：板とボルト */}
    <mesh position={[0, 0.006, 0]} userData={skip}><boxGeometry args={[0.17, 0.012, 0.17]} /><M c="#8d949f" r={0.45} m={0.6} /></mesh>
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], i) => (
      <mesh key={'bt' + i} position={[x * 0.07, 0.014, z * 0.07]} userData={skip}><cylinderGeometry args={[0.006, 0.006, 0.006, 8]} /><M c="#c9ced6" r={0.3} m={0.9} /></mesh>
    ))}
    <mesh position={[0, 0.03, 0]} userData={skip}><cylinderGeometry args={[0.062, 0.07, 0.036, 28]} /><M c={ARM_G} r={0.35} m={0.35} /></mesh>
    <group position={[0, 0.048, 0]} rotation={[0, a, 0]}>
      {/* 回る胴 */}
      <mesh position={[0, 0.035, 0]} userData={skip}><cylinderGeometry args={[0.052, 0.058, 0.07, 28]} /><M c={ARM_O} r={0.38} m={0.15} /></mesh>
      <mesh position={[0, 0.072, 0]} userData={skip}><cylinderGeometry args={[0.054, 0.054, 0.006, 28]} /><M c={ARM_D} r={0.4} m={0.4} /></mesh>
      <group position={[0, 0.095, 0]} rotation={[0, 0, b]}>
        {/* 肩の関節 */}
        <mesh rotation={[Math.PI / 2, 0, 0]} userData={skip}><cylinderGeometry args={[0.036, 0.036, 0.09, 24]} /><M c={ARM_G} r={0.35} m={0.35} /></mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} userData={skip}><cylinderGeometry args={[0.02, 0.02, 0.096, 16]} /><M c={ARM_D} r={0.4} m={0.5} /></mesh>
        {/* 上の腕 */}
        <mesh position={[0, 0.11, 0]} userData={skip}><capsuleGeometry args={[0.028, 0.17, 6, 16]} /><M c={ARM_O} r={0.38} m={0.15} /></mesh>
        {/* ケーブル */}
        <mesh position={[-0.032, 0.11, 0.0]} userData={skip}><cylinderGeometry args={[0.006, 0.006, 0.2, 8]} /><M c="#22252b" r={0.7} /></mesh>
        <group position={[0, 0.22, 0]} rotation={[0, 0, c]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} userData={skip}><cylinderGeometry args={[0.03, 0.03, 0.075, 24]} /><M c={ARM_G} r={0.35} m={0.35} /></mesh>
          {/* 前の腕 */}
          <mesh position={[0.085, 0, 0]} rotation={[0, 0, Math.PI / 2]} userData={skip}><capsuleGeometry args={[0.022, 0.13, 6, 14]} /><M c={ARM_O} r={0.38} m={0.15} /></mesh>
          {/* 手首とつかみ */}
          <mesh position={[0.17, 0, 0]} rotation={[Math.PI / 2, 0, 0]} userData={skip}><cylinderGeometry args={[0.022, 0.022, 0.05, 20]} /><M c={ARM_G} r={0.35} m={0.35} /></mesh>
          <mesh position={[0.17, -0.03, 0]} userData={skip}><cylinderGeometry args={[0.016, 0.02, 0.03, 16]} /><M c={ARM_D} r={0.35} m={0.6} /></mesh>
          {[-1, 1].map((k) => (
            <mesh key={'fg' + k} position={[0.17, -0.06, k * 0.012]} userData={skip}><boxGeometry args={[0.012, 0.035, 0.006]} /><M c="#c9ced6" r={0.3} m={0.8} /></mesh>
          ))}
        </group>
      </group>
    </group>
  </group>
);

// 人（模型の人形。頭は体の約1/7、首・手・靴・服の重ね）
const SHOE = '#2a2522';
export const Person: React.FC<{p: [number, number, number]; ry?: number; coat?: string; pants?: string; hair?: string; skin?: string; walk?: number; s?: number; arm?: number; seed?: number}> = ({p, ry = 0, coat = '#3c6fb4', pants = '#2c2f3a', hair = '#2a2018', skin = '#e9bf9b', walk = 0, s = 1, arm = 0, seed = 0}) => {
  const sw = Math.sin(walk) * 0.42;
  const lab = coat === '#f4f6f8';
  const shirt = lab ? '#8fb2d6' : coat;
  const longHair = !lab && rnd(seed * 3.1 + 2) > 0.6;
  const bob = Math.abs(Math.cos(walk)) * 0.006;
  return (
    <group position={[p[0], p[1] + bob, p[2]]} rotation={[0, ry, 0]} scale={s} userData={skip}>
      <Blob x={0} z={0} w={0.24} d={0.24} y={0.004 - bob} />
      {/* 脚：もも・すね・靴 */}
      {[-1, 1].map((k) => (
        <group key={'l' + k} position={[k * 0.034, 0.3, 0]} rotation={[k * sw, 0, 0]}>
          <mesh position={[0, -0.07, 0]} userData={skip}><capsuleGeometry args={[0.027, 0.11, 4, 12]} /><M c={pants} r={0.85} /></mesh>
          <group position={[0, -0.145, 0]} rotation={[Math.max(0, -k * sw) * 0.8, 0, 0]}>
            <mesh position={[0, -0.065, 0]} userData={skip}><capsuleGeometry args={[0.022, 0.11, 4, 12]} /><M c={pants} r={0.85} /></mesh>
            <mesh position={[0, -0.138, 0.018]} userData={skip}><boxGeometry args={[0.04, 0.026, 0.085]} /><M c={SHOE} r={0.5} /></mesh>
          </group>
        </group>
      ))}
      {/* 胴（肩が広く、腰が細い） */}
      <mesh position={[0, 0.405, 0]} scale={[1, 1, 0.68]} userData={skip}><cylinderGeometry args={[0.068, 0.054, 0.2, 18]} /><M c={shirt} r={0.85} /></mesh>
      <mesh position={[0, 0.505, 0]} scale={[1, 0.5, 0.68]} userData={skip}><sphereGeometry args={[0.068, 18, 10]} /><M c={shirt} r={0.85} /></mesh>
      <mesh position={[0, 0.3, 0]} scale={[1, 0.6, 0.7]} userData={skip}><sphereGeometry args={[0.056, 16, 10]} /><M c={pants} r={0.85} /></mesh>
      {/* 白衣（前の開いた長い上着） */}
      {lab && (
        <mesh position={[0, 0.36, 0]} scale={[1, 1, 0.74]} userData={skip}>
          <cylinderGeometry args={[0.074, 0.082, 0.3, 20, 1, true, 0.35, Math.PI * 2 - 0.7]} />
          <meshStandardMaterial color="#f4f6f8" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* 腕：上・前・手 */}
      {[-1, 1].map((k) => (
        <group key={'a' + k} position={[k * 0.078, 0.5, 0]} rotation={[-k * sw - (k > 0 ? arm : 0), 0, k * 0.1]}>
          <mesh position={[0, -0.06, 0]} userData={skip}><capsuleGeometry args={[0.02, 0.09, 4, 10]} /><M c={lab ? '#f4f6f8' : coat} r={0.85} /></mesh>
          <group position={[0, -0.12, 0]} rotation={[-0.25 - (k > 0 ? arm * 0.6 : 0), 0, 0]}>
            <mesh position={[0, -0.05, 0]} userData={skip}><capsuleGeometry args={[0.017, 0.08, 4, 10]} /><M c={lab ? '#f4f6f8' : coat} r={0.85} /></mesh>
            <mesh position={[0, -0.11, 0]} userData={skip}><sphereGeometry args={[0.017, 10, 8]} /><M c={skin} r={0.6} /></mesh>
          </group>
        </group>
      ))}
      {/* 首と頭 */}
      <mesh position={[0, 0.54, 0]} userData={skip}><cylinderGeometry args={[0.018, 0.02, 0.04, 10]} /><M c={skin} r={0.6} /></mesh>
      <mesh position={[0, 0.6, 0]} scale={[0.9, 1.08, 0.95]} userData={skip}><sphereGeometry args={[0.05, 22, 16]} /><M c={skin} r={0.6} /></mesh>
      <mesh position={[0, 0.613, -0.006]} scale={[0.96, 0.92, 1.0]} userData={skip}><sphereGeometry args={[0.052, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} /><M c={hair} r={0.75} /></mesh>
      {longHair && <mesh position={[0, 0.575, -0.03]} scale={[1, 1.2, 0.6]} userData={skip}><sphereGeometry args={[0.048, 16, 10]} /><M c={hair} r={0.75} /></mesh>}
      <mesh position={[0, 0.595, 0.047]} userData={skip}><sphereGeometry args={[0.008, 8, 6]} /><M c={skin} r={0.6} /></mesh>
      {[-1, 1].map((k) => (
        <mesh key={'e' + k} position={[k * 0.017, 0.607, 0.043]} userData={skip}><sphereGeometry args={[0.0055, 8, 6]} /><M c="#1a1a1a" r={0.3} /></mesh>
      ))}
      {[-1, 1].map((k) => (
        <mesh key={'ear' + k} position={[k * 0.045, 0.6, 0]} userData={skip}><sphereGeometry args={[0.011, 8, 6]} /><M c={skin} r={0.6} /></mesh>
      ))}
    </group>
  );
};

// 車（前は +x）。ライトは夜に光る
export const Car: React.FC<{p: [number, number, number]; ry: number; color: string; night: number; spin: number}> = ({p, ry, color, night, spin}) => (
  <group position={p} rotation={[0, ry, 0]} userData={skip}>
    <Blob x={0} z={0} w={0.95} d={0.55} y={0.014} />
    <mesh geometry={rbox(0.78, 0.16, 0.36, 0.06, 3)} position={[0, 0.13, 0]} userData={skip}><M c={color} r={0.25} m={0.5} /></mesh>
    <mesh geometry={rbox(0.42, 0.13, 0.32, 0.05, 3)} position={[-0.04, 0.26, 0]} userData={skip}><M c="#2a3340" r={0.1} m={0.6} /></mesh>
    {[[-0.25, -0.17], [0.25, -0.17], [-0.25, 0.17], [0.25, 0.17]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.06, z]} rotation={[Math.PI / 2, spin, 0]} userData={skip}>
        <cylinderGeometry args={[0.06, 0.06, 0.05, 14]} />
        <M c="#1d1d22" r={0.8} />
      </mesh>
    ))}
    {[-0.11, 0.11].map((z) => (
      <mesh key={'hl' + z} position={[0.39, 0.14, z]} userData={skip}><sphereGeometry args={[0.025, 8, 6]} /><M c="#fff8e0" e="#fff2c0" ei={night * 3} /></mesh>
    ))}
    {[-0.12, 0.12].map((z) => (
      <mesh key={'tl' + z} position={[-0.39, 0.14, z]} userData={skip}><sphereGeometry args={[0.02, 8, 6]} /><M c="#c0302a" e="#ff3020" ei={night * 1.5} /></mesh>
    ))}
  </group>
);
void C;
