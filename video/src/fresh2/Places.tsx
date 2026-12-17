// 町の建物と分子の模型（ゼロから）
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Easing} from 'remotion';
import {rbox} from '../fresh/Fresh';
import {Arm, Blob, M, Person, Plate, Win, mix, rnd, brickTex} from './Town';

const skip = {lintSkip: true};
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);

// 研究所A（小さな化学の実験室）。前の壁を外した「断面の模型」で中が見える
export type LabState = {t: number; night: number; fill: number; fail: number; ok: number; plan: number; worker: number; mk1: number; mk2: number};
export const LabA: React.FC<{s: LabState}> = ({s}) => {
  const W = 4.4, D = 3.0, H = 1.5;
  const wellCol = (i: number, r: number, k: number) => {
    const order = (r * 7 + k * 13) % 384;
    const filled = s.fill * 384 > order;
    if (!filled) return '#dfe4ee';
    const bad = s.fail > 0 && r >= 4 && r < 10 && k >= 6 && k < 16;
    if (bad) return mix('#7ab8ff', '#6c6a66', s.fail);
    const good = rnd(i * 1.3) < 0.385 && s.ok > 0;
    if (good) return mix('#7ab8ff', '#4fe08a', s.ok);
    return '#7ab8ff';
  };
  const arm = Math.sin(s.t * 1.6);
  return (
    <group position={[-7, 0, -4.4]}>
      <Blob x={0} z={0} w={W + 1.2} d={D + 1.2} />
      {/* 床・奥の壁・横の壁・天井 */}
      <mesh position={[0, 0.04, 0]}><boxGeometry args={[W, 0.08, D]} /><M c="#b99b7c" r={0.6} /></mesh>
      <mesh position={[0, H / 2 + 0.04, -D / 2 + 0.05]} userData={skip}><boxGeometry args={[W, H, 0.1]} /><M c="#8fc1b5" r={0.85} /></mesh>
      {[-1, 1].map((k) => (
        <mesh key={k} position={[k * (W / 2 - 0.05), H / 2 + 0.04, 0]} userData={skip}><boxGeometry args={[0.1, H, D]} /><M c="#ffffff" map={brickTex('lab', [178, 112, 92])} r={0.85} /></mesh>
      ))}
      <mesh position={[0, H + 0.1, 0]} userData={skip}><boxGeometry args={[W + 0.1, 0.12, D + 0.1]} /><M c="#8d97a6" r={0.6} /></mesh>
      {/* 屋上の機械 */}
      <mesh position={[1.2, H + 0.3, -0.6]} userData={skip}><boxGeometry args={[0.8, 0.28, 0.6]} /><M c="#b7bec8" r={0.4} m={0.4} /></mesh>
      <mesh position={[-1.0, H + 0.24, 0.3]} userData={skip}><cylinderGeometry args={[0.18, 0.18, 0.16, 20]} /><M c="#b7bec8" r={0.4} m={0.4} /></mesh>
      {/* 前の柱と看板の帯 */}
      {[-1, 1].map((k) => (
        <mesh key={'pl' + k} position={[k * (W / 2 - 0.05), H / 2 + 0.04, D / 2 - 0.05]} userData={skip}><boxGeometry args={[0.12, H, 0.1]} /><M c="#6f7886" r={0.5} /></mesh>
      ))}
      <mesh position={[0, H - 0.05, D / 2 - 0.05]} userData={skip}><boxGeometry args={[W, 0.18, 0.1]} /><M c="#2f6f8f" r={0.5} /></mesh>
      {/* 天井の照明 */}
      {[-1.2, 0, 1.2].map((x) => (
        <mesh key={'cl' + x} position={[x, H - 0.03, 0]} userData={skip}><boxGeometry args={[0.7, 0.03, 0.12]} /><M c="#ffffff" e="#fff6e0" ei={1.2} /></mesh>
      ))}
      <pointLight position={[0, H - 0.25, 0.2]} intensity={1.0} distance={5} decay={1.4} color="#fff1d8" />
      {/* 実験台（中央）と、奥の机 */}
      <mesh position={[0, 0.25, 0.1]} userData={skip}><boxGeometry args={[2.2, 0.34, 0.8]} /><M c="#5d8fa8" r={0.5} /></mesh>
      <mesh position={[0, 0.43, 0.1]} userData={skip}><boxGeometry args={[2.3, 0.03, 0.88]} /><M c="#1f2a36" r={0.25} m={0.1} /></mesh>
      <Plate p={[-0.1, 0.445, 0.15]} col={wellCol} s={1.6} />
      <Arm p={[0.65, 0.445, 0.05]} a={-1.9 + arm * 0.5} b={0.5 + Math.sin(s.t * 2.3) * 0.25} c={-1.3 + Math.cos(s.t * 1.9) * 0.3} s={1.5} />
      <group scale={0.55} position={[-0.8, 0.5, 0.25]}>
        <Molecule p={[0, 0, 0]} k1={s.mk1} k2={s.mk2} t={s.t} />
      </group>
      {/* 試験管立て */}
      {Array.from({length: 8}, (_, i) => (
        <mesh key={'tb' + i} position={[0.9 + (i % 4) * 0.05, 0.505, 0.35 + Math.floor(i / 4) * 0.06]} userData={skip}>
          <cylinderGeometry args={[0.014, 0.014, 0.12, 10]} />
          <M c={i % 3 ? '#9fd0ff' : '#ffd27a'} r={0.1} t={0.85} />
        </mesh>
      ))}
      {/* 奥の机とモニター（計画・分析の画面） */}
      <mesh position={[-1.2, 0.3, -1.05]} userData={skip}><boxGeometry args={[1.4, 0.04, 0.6]} /><M c="#c9a77f" r={0.6} /></mesh>
      {[-0.6, 0.6].map((x) => (
        <mesh key={'lg' + x} position={[-1.2 + x, 0.15, -1.05]} userData={skip}><boxGeometry args={[0.04, 0.3, 0.5]} /><M c="#6f7886" r={0.5} /></mesh>
      ))}
      <group position={[-1.2, 0.33, -1.2]}>
        <mesh position={[0, 0.02, 0]} userData={skip}><boxGeometry args={[0.16, 0.02, 0.1]} /><M c="#2b2f36" r={0.4} /></mesh>
        <mesh position={[0, 0.2, 0]} userData={skip}><boxGeometry args={[0.6, 0.36, 0.03]} /><M c="#1b1f27" r={0.3} /></mesh>
        <mesh position={[0, 0.2, 0.017]} userData={skip}>
          <planeGeometry args={[0.56, 0.32]} />
          <meshBasicMaterial color={mix('#1d3b5c', '#6fd6ff', 0.4 + s.plan * 0.4)} toneMapped={false} />
        </mesh>
        {/* 画面の中の棒（計画が積み上がる） */}
        {Array.from({length: 8}, (_, i) => (
          <mesh key={'br' + i} position={[-0.22 + i * 0.062, 0.07 + 0.11 * cl(s.plan * 8 - i) * (0.4 + rnd(i) * 0.6) / 2, 0.019]} userData={skip}>
            <planeGeometry args={[0.04, Math.max(0.001, 0.11 * cl(s.plan * 8 - i) * (0.4 + rnd(i) * 0.6))]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* 研究者（白衣） */}
      {s.worker > 0 && <Person p={[-0.3, 0.08, -0.75]} ry={-2.03} coat="#f4f6f8" pants="#3a4150" hair="#3b2a20" arm={0.6} s={1.1} />}
      {/* 前の歩道からの入口の段 */}
      <mesh position={[0, 0.03, D / 2 + 0.2]} userData={skip}><boxGeometry args={[1.2, 0.06, 0.4]} /><M c="#c9c4bc" r={0.8} /></mesh>
      <Win w={0.5} h={0.4} on={s.night} p={[-W / 2 - 0.001, 0.9, 0.4]} ry={-Math.PI / 2} />
      <Win w={0.5} h={0.4} on={s.night} p={[W / 2 + 0.001, 0.9, 0.4]} ry={Math.PI / 2} />
    </group>
  );
};

// 研究所B（大きなガラスの研究棟、24時間の実験）。1階の前は断面で、腕が3本見える
export const LabB: React.FC<{t: number; night: number}> = ({t, night}) => {
  const W = 8, D = 4.2, F = 0.95;
  return (
    <group position={[6, 0, -4.7]}>
      <Blob x={0} z={0} w={W + 1.4} d={D + 1.4} />
      <mesh position={[0, 0.04, 0]}><boxGeometry args={[W, 0.08, D]} /><M c="#d9dde3" r={0.5} /></mesh>
      {/* 2階と3階はガラスの箱 */}
      <mesh position={[0, F + F + 0.04, -0.1]} userData={skip}><boxGeometry args={[W, F * 2, D - 0.2]} /><M c="#9fb6c8" r={0.08} m={0.6} /></mesh>
      {Array.from({length: 2}, (_, fl) =>
        Array.from({length: 12}, (_, k) => {
          const on = night > 0.2 ? 1 : 0.15;
          return (
            <mesh key={`w${fl}_${k}`} position={[-W / 2 + 0.36 + k * 0.665, F + 0.5 + fl * F, D / 2 - 0.09]} userData={skip}>
              <planeGeometry args={[0.58, 0.68]} />
              <meshStandardMaterial color={mix('#5d7891', '#ffe2a6', on * (0.6 + rnd(k + fl * 12) * 0.4))} emissive="#ffd894" emissiveIntensity={on * 0.9} roughness={0.08} metalness={0.3} />
            </mesh>
          );
        }),
      )}
      {/* 階の帯 */}
      {[F, F * 2, F * 3].map((y) => (
        <mesh key={'band' + y} position={[0, y + 0.04, 0]} userData={skip}><boxGeometry args={[W + 0.06, 0.07, D + 0.06]} /><M c="#e9ecef" r={0.5} /></mesh>
      ))}
      {/* 1階：奥の壁と柱、中に腕3本 */}
      <mesh position={[0, F / 2 + 0.04, -D / 2 + 0.05]} userData={skip}><boxGeometry args={[W, F, 0.1]} /><M c="#e7b98f" r={0.85} /></mesh>
      {[-1, 1].map((k) => (
        <mesh key={'sw' + k} position={[k * (W / 2 - 0.05), F / 2 + 0.04, 0]} userData={skip}><boxGeometry args={[0.1, F, D]} /><M c="#d9a27a" r={0.7} /></mesh>
      ))}
      {[-2, 0, 2].map((x) => (
        <mesh key={'cl' + x} position={[x, F - 0.03, 0]} userData={skip}><boxGeometry args={[1.0, 0.03, 0.12]} /><M c="#ffffff" e="#fff6e0" ei={1.2} /></mesh>
      ))}
      <pointLight position={[0, F - 0.2, 0.6]} intensity={1.1} distance={7} decay={1.3} color="#fff1d8" />
      <mesh position={[0, 0.22, 0.3]} userData={skip}><boxGeometry args={[6.4, 0.3, 0.7]} /><M c="#5d8fa8" r={0.5} /></mesh>
      <mesh position={[0, 0.385, 0.3]} userData={skip}><boxGeometry args={[6.5, 0.03, 0.78]} /><M c="#1f2a36" r={0.25} /></mesh>
      {[-2.2, 0, 2.2].map((x, i) => (
        <group key={'arm' + i}>
          <Plate p={[x - 0.45, 0.4, 0.35]} col={(j) => (rnd(j + i * 400 + Math.floor(t * 2) * 3) < 0.5 ? '#7ab8ff' : '#ffd27a')} s={1.2} />
          <Arm p={[x + 0.4, 0.4, 0.3]} a={-2.0 + Math.sin(t * 1.7 + i) * 0.6} b={0.45 + Math.sin(t * 2.1 + i * 2) * 0.3} c={-1.2 + Math.cos(t * 1.8 + i) * 0.35} s={1.3} />
        </group>
      ))}
      {/* 屋上の機械 */}
      {[-2.5, 0.5, 2.8].map((x, i) => (
        <mesh key={'ru' + i} position={[x, F * 3 + 0.25, -0.5 + i * 0.3]} userData={skip}><boxGeometry args={[1.0, 0.3, 0.8]} /><M c="#b7bec8" r={0.4} m={0.4} /></mesh>
      ))}
    </group>
  );
};

// 薬局（緑の十字の看板、棚に薬の箱）
export const Pharmacy: React.FC<{night: number}> = ({night}) => (
  <group position={[-1.4, 0, 4.4]}>
    <Blob x={0} z={0} w={4} d={3.2} />
    <mesh position={[0, 0.75, 0.125]}><boxGeometry args={[3, 1.5, 1.95]} /><M c="#bfe0cc" r={0.8} /></mesh>
    {[-1.45, 1.45].map((x) => (
      <mesh key={'pf' + x} position={[x, 0.75, -0.98]} userData={skip}><boxGeometry args={[0.1, 1.5, 0.26]} /><M c="#bfe0cc" r={0.8} /></mesh>
    ))}
    <mesh position={[0, 0.06, -0.98]} userData={skip}><boxGeometry args={[3, 0.12, 0.26]} /><M c="#9fc4ad" r={0.8} /></mesh>
    <mesh position={[0, 1.55, 0]} userData={skip}><boxGeometry args={[3.1, 0.1, 2.3]} /><M c="#7d8794" r={0.6} /></mesh>
    {/* 正面の大きなガラス（道路側＝ -z） */}
    <mesh position={[0, 0.65, -1.06]} userData={skip}>
      <planeGeometry args={[2.4, 0.9]} />
      <meshStandardMaterial color={mix('#c9e3ea', '#ffeec4', night)} emissive="#fff0c8" emissiveIntensity={0.1 + night * 0.3} roughness={0.05} metalness={0.2} side={THREE.DoubleSide} transparent opacity={0.35} depthWrite={false} />
    </mesh>
    {/* 中の棚の箱（ガラスの奥に見える） */}
    {Array.from({length: 18}, (_, i) => (
      <mesh key={i} position={[-1.0 + (i % 9) * 0.25, 0.38 + Math.floor(i / 9) * 0.34, -0.87]} userData={skip}>
        <boxGeometry args={[0.18, 0.2, 0.02]} />
        <M c={['#ffffff', '#7fc8a9', '#f4a3a3', '#9cc3f5'][i % 4]} r={0.6} />
      </mesh>
    ))}
    {/* 看板：緑の十字 */}
    <group position={[1.6, 1.25, -1.0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh userData={skip}><boxGeometry args={[0.5, 0.5, 0.06]} /><M c="#ffffff" r={0.5} /></mesh>
      <mesh position={[0, 0, 0.035]} userData={skip}><boxGeometry args={[0.32, 0.1, 0.01]} /><M c="#21a35a" e="#21c35a" ei={0.3 + night} /></mesh>
      <mesh position={[0, 0, 0.035]} userData={skip}><boxGeometry args={[0.1, 0.32, 0.01]} /><M c="#21a35a" e="#21c35a" ei={0.3 + night} /></mesh>
    </group>
    <mesh position={[0, 1.15, -1.17]} userData={skip}><boxGeometry args={[3.0, 0.22, 0.12]} /><M c="#21a35a" r={0.5} /></mesh>
  </group>
);

// 病院（白い3階、青いHの看板）
export const Hospital: React.FC<{night: number}> = ({night}) => (
  <group position={[6.8, 0, 4.9]}>
    <Blob x={0} z={0} w={7} d={4} />
    <mesh position={[0, 1.3, 0]}><boxGeometry args={[6, 2.6, 2.8]} /><M c="#cfe0f0" r={0.7} /></mesh>
    <mesh position={[0, 2.65, 0]} userData={skip}><boxGeometry args={[6.1, 0.1, 2.9]} /><M c="#9aa4b0" r={0.6} /></mesh>
    {Array.from({length: 3}, (_, fl) =>
      Array.from({length: 9}, (_, k) => (
        <Win key={`h${fl}_${k}`} w={0.36} h={0.36} on={night * (rnd(k * 3 + fl) > 0.35 ? 1 : 0.1)} p={[-2.6 + k * 0.65, 0.55 + fl * 0.8, -1.4]} ry={Math.PI} />
      )),
    )}
    {/* 入口のひさし */}
    <mesh position={[0, 0.62, -1.75]} userData={skip}><boxGeometry args={[1.6, 0.06, 0.7]} /><M c="#2f6fb4" r={0.5} /></mesh>
    {[-0.7, 0.7].map((x) => (
      <mesh key={x} position={[x, 0.3, -2.0]} userData={skip}><cylinderGeometry args={[0.03, 0.03, 0.6, 10]} /><M c="#c9ced6" r={0.4} m={0.5} /></mesh>
    ))}
    <group position={[2.4, 2.25, -1.45]} rotation={[0, Math.PI, 0]}>
      <mesh userData={skip}><boxGeometry args={[0.55, 0.55, 0.05]} /><M c="#2f6fb4" r={0.5} e="#2f6fb4" ei={night * 0.6} /></mesh>
      {[-0.12, 0.12].map((x) => (
        <mesh key={x} position={[x, 0, -0.03]} userData={skip}><boxGeometry args={[0.07, 0.34, 0.01]} /><M c="#ffffff" e="#ffffff" ei={night * 0.6} /></mesh>
      ))}
      <mesh position={[0, 0, -0.03]} userData={skip}><boxGeometry args={[0.24, 0.07, 0.01]} /><M c="#ffffff" e="#ffffff" ei={night * 0.6} /></mesh>
    </group>
  </group>
);

// 分子の模型（机の上の、玉と棒の模型キット）。
// k1: 窒素(青)が抜ける 0→1、k2: 2つの部品が近づいてつながる 0→1
export const Molecule: React.FC<{p: [number, number, number]; k1: number; k2: number; t: number}> = ({p, k1, k2, t}) => {
  const ring = (cx: number, n: number) =>
    Array.from({length: 6}, (_, i) => {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      return new THREE.Vector3(cx + Math.cos(a) * 0.13, 0, Math.sin(a) * 0.13).toArray() as [number, number, number];
    }).map((v, i) => ({v, n: i === n}));
  const e2 = Easing.inOut(Easing.cubic)(cl(k2));
  const A = ring(-0.42 + e2 * 0.12, 0); // 右端が窒素
  const B = ring(0.42 - e2 * 0.12, -1);
  const atom = (v: [number, number, number], c: string, key: string, r = 0.045) => (
    <mesh key={key} position={v} userData={skip}><sphereGeometry args={[r, 24, 16]} /><M c={c} r={0.25} /></mesh>
  );
  const bond = (a: [number, number, number], b: [number, number, number], key: string, s = 1) => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const len = va.distanceTo(vb);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    return (
      <mesh key={key} position={mid} quaternion={q} scale={[1, s, 1]} userData={skip}>
        <cylinderGeometry args={[0.012, 0.012, len, 10]} />
        <M c="#d9dce2" r={0.3} m={0.4} />
      </mesh>
    );
  };
  const nUp = Easing.inOut(Easing.cubic)(cl(k1));
  const nPos: [number, number, number] = [A[0].v[0] + nUp * 0.25, nUp * 0.35, A[0].v[2]];
  const bondS = cl((k2 - 0.6) / 0.4);
  return (
    <group position={p} rotation={[0, Math.sin(t * 0.4) * 0.15, 0]} userData={skip}>
      {A.map((a, i) => (i === 0 ? null : atom(a.v, '#3a3d44', 'a' + i)))}
      {A.map((a, i) => (i === 0 || i === 1 ? null : bond(A[i - 1].v, a.v, 'ab' + i)))}
      {bond(A[5].v, A[0].v, 'abx', 1 - nUp)}
      {bond(A[0].v, A[1].v, 'aby', 1 - nUp)}
      {k1 < 1 || k2 < 0.6 ? atom(nPos, '#3f7cff', 'N', 0.05 * (1 - cl((k2 - 0.3) / 0.3))) : null}
      {B.map((a, i) => atom(a.v, i === 3 ? '#e0483f' : '#3a3d44', 'b' + i))}
      {B.map((a, i) => (i === 0 ? null : bond(B[i - 1].v, a.v, 'bb' + i)))}
      {bond(B[5].v, B[0].v, 'bbx')}
      {bondS > 0 && bond(A[5].v, B[3].v, 'new', bondS)}
      {/* 水素（白い小さな玉）を外側に */}
      {[...A.slice(1), ...B].map((a, i) => {
        const v = new THREE.Vector3(...a.v);
        const c = new THREE.Vector3(i < 5 ? -0.42 + e2 * 0.12 : 0.42 - e2 * 0.12, 0, 0);
        const d = v.clone().sub(c).normalize().multiplyScalar(0.08);
        if (Math.abs(d.x) > 0.05 && ((i < 5 && d.x > 0) || (i >= 5 && d.x < 0))) return null; // 内側には付けない
        return atom(v.add(d).toArray() as [number, number, number], '#f4f4f4', 'h' + i, 0.028);
      })}
      {/* 台 */}
      <mesh position={[0, -0.09, 0]} userData={skip}><cylinderGeometry args={[0.07, 0.09, 0.02, 24]} /><M c="#2b2f36" r={0.4} /></mesh>
      <mesh position={[0, -0.045, 0]} userData={skip}><cylinderGeometry args={[0.008, 0.008, 0.09, 8]} /><M c="#9aa0aa" r={0.3} m={0.7} /></mesh>
    </group>
  );
};
void rbox; void useMemo;
