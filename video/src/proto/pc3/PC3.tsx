// 再試作 第1本（2026-12-19）＝試作2の第3改善版。3Dの町はそのまま、説明の図を「画面の組み方ごと」変える：
// 3D＋右に青図の流れ図 → 全画面の紙で左右比べ（マス目）→ 全画面の棒グラフ → 3Dの雨 → 左右比べ（100マス）→ 3Dの結び。
// 元：演出の試作2（2026-12-18）「パソコンを使うAI」45〜60秒。
// 世界：パソコンの画面そのものが平らな町。AI（アカツキ AiNet2）は3Dの矢印に乗って町を走る。
// 同期：キーワードを読み始めた時刻（cue）で物を動かす。台本と声は public/pc1（git外）。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {RBox, Shade} from '../../SoftKit';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {CharLine, Line, cueOf} from '../cue';
import {Panel, Iris, DTitle, Src as DSrc, Split, BarRace, Flow, Icon, C2, easeOut} from '../kit2/Diag';

// マス目（割合を数えられる形で）
const Waffle: React.FC<{x: number; y: number; n: number; cols: number; cell: number; lit: number; k: number; col: string; off?: string; icon?: 'ai' | 'person'}> = ({x, y, n, cols, cell, lit, k, col, off = '#d9dee6'}) => (
  <svg width={960} height={1080} style={{position: 'absolute', inset: 0}}>
    {Array.from({length: n}, (_, i) => {
      const on = i < lit ? easeOut(Math.min(1, Math.max(0, k * lit - i))) : 0;
      return <rect key={i} x={x + (i % cols) * cell} y={y + Math.floor(i / cols) * cell} width={cell - 8} height={cell - 8} rx={8} fill={on > 0.5 ? col : off} transform={`translate(0 ${(1 - on) * 0})`} />;
    })}
  </svg>
);

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const sm = (x: number) => Easing.inOut(Easing.cubic)(cl(x));
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const mixc = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), cl(k)).getHexString();
const TOP = 0.32; // 画面（町の地面）の高さ

// ---------- 空 ----------
const Sky: React.FC<{warm: number; cold: number; fut: number}> = ({warm, cold, fut}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        toneMapped: false,
        uniforms: {top: {value: new THREE.Color()}, bot: {value: new THREE.Color()}},
        vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
        fragmentShader: 'uniform vec3 top; uniform vec3 bot; varying vec3 vp; void main(){ float h = smoothstep(-0.3,0.8,vp.y); gl_FragColor = vec4(mix(bot, top, h),1.0);} ',
      }),
    [],
  );
  mat.uniforms.top.value.set(mixc(mixc(mixc('#7fc8c9', '#8a9bb5', cold), '#f0b98a', warm), '#6fb6f2', fut));
  mat.uniforms.bot.value.set(mixc(mixc(mixc('#f7d9c4', '#d9dde6', cold), '#fde3c2', warm), '#e6f4ff', fut));
  return (
    <mesh material={mat} userData={{lintSkip: true}}>
      <sphereGeometry args={[120, 32, 16]} />
    </mesh>
  );
};

// ---------- カメラ ----------
type V3 = [number, number, number];
const Cam: React.FC<{pos: V3; look: V3; fov: number}> = ({pos, look, fov}) => {
  const {camera} = useThree();
  camera.position.set(...pos);
  camera.lookAt(new THREE.Vector3(...look));
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = fov;
  pc.near = 0.05;
  pc.far = 400;
  pc.updateProjectionMatrix();
  return null;
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

// ---------- 画面の町 ----------
type Win = {x: number; z: number; w: number; d: number; bar: string; kind: 'mail' | 'sheet' | 'web'};
const WinBox: React.FC<{w: Win; dx?: number; dz?: number; hl?: number}> = ({w, dx = 0, dz = 0, hl = 0}) => {
  const x = w.x + dx, z = w.z + dz;
  const H = 0.12;
  const rows: React.ReactNode[] = [];
  if (w.kind === 'sheet') {
    for (let r = 0; r < 5; r++)
      for (let c = 0; c < 5; c++)
        rows.push(<RBox key={r * 9 + c} w={w.w / 5 - 0.1} h={0.03} d={0.34} r={0.01} at={[x - w.w / 2 + (c + 0.5) * (w.w / 5), TOP + H + 0.004, z - w.d / 2 + 0.75 + r * 0.42]} color={(r + c) % 4 === 0 ? '#bfe5c8' : '#eef2f6'} shadow={false} />);
  } else {
    for (let r = 0; r < 4; r++)
      rows.push(<RBox key={r} w={w.w * (0.8 - (r % 2) * 0.22)} h={0.03} d={0.18} r={0.02} at={[x - w.w * 0.05 - ((r % 2) * w.w * 0.11), TOP + H + 0.004, z - w.d / 2 + 0.8 + r * 0.42]} color={w.kind === 'web' && r === 0 ? '#ffd7a8' : '#d9dee6'} shadow={false} />);
  }
  return (
    <group>
      <RBox w={w.w} h={H} d={w.d} r={0.06} at={[x, TOP, z]} color={mixc('#fbfcfe', '#fff6c9', hl)} />
      <RBox w={w.w + 0.03} h={H + 0.07} d={0.42} r={0.06} at={[x, TOP, z - w.d / 2 + 0.2]} color={w.bar} shadow={false} />
      {[0, 1, 2].map((i) => (
        <RBox key={'dot' + i} w={0.12} h={0.03} d={0.12} r={0.05} at={[x - w.w / 2 + 0.25 + i * 0.2, TOP + H + 0.074, z - w.d / 2 + 0.2]} color={['#ff8a7a', '#ffd36b', '#7fd38a'][i]} shadow={false} />
      ))}
      {rows}
    </group>
  );
};
export const WINS: Win[] = [
  {x: -3.2, z: -2.4, w: 4.4, d: 2.7, bar: '#6fa8dc', kind: 'mail'},
  {x: 3.4, z: -2.3, w: 4.2, d: 2.9, bar: '#6fbf8a', kind: 'sheet'},
  {x: -0.4, z: 1.9, w: 4.8, d: 2.3, bar: '#f0a868', kind: 'web'},
];
const ICON_C = ['#f28b82', '#fbbc04', '#81c995', '#8ab4f8', '#c58af9'];
const Town: React.FC<{drag: number; hlWin: number}> = ({drag, hlWin}) => (
  <group>
    {/* 縁（ベゼル）と画面 */}
    <RBox w={16.8} h={0.22} d={10.8} r={0.3} at={[0, 0, 0]} color="#2f3a52" shadow={false} />
    <RBox w={16} h={0.3} d={10} r={0.08} at={[0, 0.02, 0]} color="#dbeaf6" shadow={false} />
    {/* 壁紙の模様（低い丘） */}
    {[].map((i: number) => (
      <RBox key={'hill' + i} w={3 + i * 0.6} h={0.02} d={1.1} r={0.3} at={[4.6 - i * 0.4, TOP, 3.0 - i * 0.05 + (i % 2) * 0.2]} color={['#c8e1ef', '#c1dcec', '#bad6e8', '#b4d2e6'][i]} shadow={false} />
    ))}
    {/* アイコン */}
    {ICON_C.map((c, i) => (
      <RBox key={'ic' + i} w={0.62} h={0.32} d={0.62} r={0.14} at={[-7.1, TOP, -4.0 + i * 1.15]} color={c} />
    ))}
    {/* タスクバー */}
    <RBox w={15.2} h={0.1} d={0.62} r={0.08} at={[0, TOP, 4.45]} color="#34405a" shadow={false} />
    {[-2, -1, 0, 1, 2].map((i) => (
      <RBox key={'tb' + i} w={0.4} h={0.08} d={0.4} r={0.08} at={[i * 0.62, TOP + 0.1, 4.45]} color={ICON_C[(i + 5) % 5]} shadow={false} />
    ))}
    {WINS.map((w, i) => (
      <WinBox key={i} w={w} dx={i === 2 ? drag * 3.6 : 0} hl={hlWin === i ? 1 : 0} />
    ))}
  </group>
);

// ---------- 矢印（カーソル） ----------
const arrowShape = () => {
  const s = new THREE.Shape();
  const P: [number, number][] = [[0, 0], [0.62, -0.62], [0.36, -0.64], [0.52, -1.02], [0.36, -1.1], [0.2, -0.72], [0, -0.9]];
  s.moveTo(P[0][0], P[0][1]);
  for (const p of P.slice(1)) s.lineTo(p[0], p[1]);
  s.closePath();
  return s;
};
const Arrow: React.FC<{p: V3; press: number; yaw?: number}> = ({p, press, yaw = 0.5}) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(arrowShape(), {depth: 0.05, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.02, bevelSegments: 2});
    g.translate(0, 0, -0.05);
    return g;
  }, []);
  const out = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(arrowShape(), {depth: 0.03, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.015, bevelSegments: 2});
    g.translate(0, 0, -0.07);
    return g;
  }, []);
  const lift = 0.45 * (1 - press) + 0.36; // 先は窓の上面(0.19)より上：押しても刺さらない
  return (
    <group>
      <Shade w={0.9} d={0.9} at={[p[0] + 0.25, TOP + 0.005, p[2] + 0.4]} h={lift * 2} o={0.28 - press * 0.05} round />
      <group position={[p[0], TOP + lift, p[2]]} rotation={[0, yaw, 0]} userData={{float: true}}>
        {/* 先が(0,0,0)。少し起こして、カメラから形が分かるように */}
        <group rotation={[-1.05, 0, 0]} scale={1.45}>
          <group rotation={[0, 0, Math.PI * 0.92]}>
          <mesh geometry={geo}>
            <meshStandardMaterial color="#ffffff" roughness={0.35} />
          </mesh>
          <mesh geometry={out}>
            <meshStandardMaterial color="#1d2433" roughness={0.6} />
          </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};

const Ghost: React.FC<{p: V3; o: number}> = ({p, o}) => {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(arrowShape(), {depth: 0.04, bevelEnabled: false});
    return g;
  }, []);
  return (
    <group position={[p[0], TOP + 0.58, p[2]]} rotation={[0, 0.5, 0]} userData={{lintSkip: true}}>
      <group rotation={[-1.05, 0, 0]} scale={1.45}>
          <group rotation={[0, 0, Math.PI * 0.92]}>
        <mesh geometry={geo} userData={{lintSkip: true}}>
          <meshBasicMaterial color="#ffffff" transparent opacity={o} depthWrite={false} />
        </mesh>
          </group>
      </group>
    </group>
  );
};

// ---------- 押した所の波紋 ----------
const Ripple: React.FC<{x: number; z: number; age: number; c?: string; big?: number}> = ({x, z, age, c = '#3f7cff', big = 1}) => {
  if (age < 0 || age > 0.8) return null;
  const r = 0.15 + age * 1.3 * big;
  return (
    <mesh position={[x, TOP + 0.16, z]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}} renderOrder={3}>
      <torusGeometry args={[r, 0.045, 8, 48]} />
      <meshBasicMaterial color={c} transparent opacity={0.85 * (1 - age / 0.8)} depthWrite={false} />
    </mesh>
  );
};

// ---------- 3つの駅の輪（見る→考える→押す） ----------
const RING_R = 3, RING_Y = 3.4; // 矢印に乗るアカツキ（高さ約2）と重ならない高さ
const ringPos = (deg: number): V3 => [RING_R * Math.cos((deg * Math.PI) / 180), RING_Y, -RING_R * Math.sin((deg * Math.PI) / 180) - 0.4];
const ST = [210, 90, 330]; // 見る・考える・押す の角度
const Loop: React.FC<{on: number; phase: number; pulse: number[]; f: number}> = ({on, phase, pulse, f}) => {
  if (on <= 0.01) return null;
  const s = sm(on);
  const bead0 = ringPos(210 - 360 * phase);
  const dSt = Math.min(...ST.map((d) => { const a = ((((210 - 360 * phase - d) % 360) + 360) % 360); return Math.min(a, 360 - a); }));
  const bead: V3 = [bead0[0], bead0[1] + 0.3 + 0.8 * cl(1 - dSt / 30), bead0[2]]; // 輪の上を浮いて走る
  const lens = ringPos(ST[0]), brain = ringPos(ST[1]), btn = ringPos(ST[2]);
  return (
    <group>
      <group position={[0, 0, 0]} scale={[1, 1, 1]}>
        <group position={[0, RING_Y, -0.4]} scale={s} userData={{float: true}}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[RING_R, 0.07, 10, 96]} />
            <meshStandardMaterial color="#9fc3ea" roughness={0.4} />
          </mesh>
        </group>
        <Shade w={RING_R * 2.2} d={RING_R * 2.2} at={[0, TOP + 0.01, -0.4]} h={1} o={0.12 * s} round />
        {/* 見る：レンズ */}
        <group position={lens} scale={s * (1 + 0.25 * pulse[0])} userData={{float: true}}>
          <mesh rotation={[0, 0.6, 0]}>
            <torusGeometry args={[0.55, 0.12, 12, 40]} />
            <meshStandardMaterial color="#2f3a52" roughness={0.5} />
          </mesh>
          <mesh rotation={[0, 0.6, 0]} scale={[1, 1, 0.45]}>
            <sphereGeometry args={[0.5, 24, 16]} />
            <meshStandardMaterial color={mixc('#bfe3ff', '#ffffff', pulse[0])} roughness={0.08} metalness={0.1} emissive="#4fa8ff" emissiveIntensity={0.15 + pulse[0] * 0.5} />
          </mesh>
        </group>
        {/* 考える：アカツキ */}
        <group position={[brain[0], brain[1] + 0.3, brain[2] - 2.3]} scale={s * (1 + 0.3 * pulse[1])} userData={{float: true}}> {/* 輪の線と交わらないよう、駅の奥に浮かべる */}
          <AiNet2 f={f} s={0.85} power={0.8 + pulse[1] * 0.6} col="#3f7cff" />
        </group>
        {/* 押す：大きなボタン */}
        <group position={btn} scale={s} userData={{float: true}}>
          <mesh position={[0, -0.18, 0]}>
            <cylinderGeometry args={[0.72, 0.78, 0.22, 36]} />
            <meshStandardMaterial color="#3a4660" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.02 - pulse[2] * 0.12, 0]}>
            <cylinderGeometry args={[0.55, 0.58, 0.24, 36]} />
            <meshStandardMaterial color="#ff7a59" roughness={0.45} />
          </mesh>
        </group>
        {[lens, brain, btn].map((p, i) => (
          <Shade key={'ls' + i} w={1.3} d={1.3} at={[p[0], TOP + 0.01, p[2]]} h={2} o={0.18 * s} round />
        ))}
        {/* 光の玉 */}
        <group position={bead} scale={s} userData={{float: true}}>
          <mesh>
            <sphereGeometry args={[0.2, 20, 14]} />
            <meshStandardMaterial color="#ffd166" emissive="#ffb703" emissiveIntensity={0.6} roughness={0.3} />
          </mesh>
        </group>
      </group>
    </group>
  );
};

// ---------- 砂時計（人の96分） ----------
const Hourglass: React.FC<{at: V3; k: number}> = ({at, k}) => {
  const H = 1.7, R0 = 0.5;
  const top = 1 - k, bot = k;
  return (
    <group position={at}>
      <Shade w={1.3} d={1.3} at={[0, 0.005, 0]} h={1} o={0.25} round />
      {[0, H - 0.12].map((y, i) => (
        <mesh key={i} position={[0, y + 0.06, 0]}>
          <cylinderGeometry args={[R0 + 0.12, R0 + 0.12, 0.12, 32]} />
          <meshStandardMaterial color="#8a6447" roughness={0.6} />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={'p' + i} position={[Math.cos((i * 2 * Math.PI) / 3) * (R0 + 0.06), H / 2, Math.sin((i * 2 * Math.PI) / 3) * (R0 + 0.06)]}>
          <cylinderGeometry args={[0.035, 0.035, H - 0.2, 8]} />
          <meshStandardMaterial color="#8a6447" roughness={0.6} />
        </mesh>
      ))}
      {/* 砂：上は減り、下は積もる */}
      {top > 0.02 && (
        <mesh position={[0, H / 2 + 0.06 + (0.62 * Math.sqrt(top)) / 2, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[R0 * 0.86 * Math.sqrt(top), 0.62 * Math.sqrt(top), 24]} />
          <meshStandardMaterial color="#f2c14e" roughness={0.9} />
        </mesh>
      )}
      <mesh position={[0, 0.12 + (0.5 * Math.sqrt(bot)) / 2, 0]}>
        <coneGeometry args={[R0 * 0.9 * Math.sqrt(Math.max(bot, 0.05)), 0.5 * Math.sqrt(Math.max(bot, 0.05)), 24]} />
        <meshStandardMaterial color="#f2c14e" roughness={0.9} />
      </mesh>
      <mesh position={[0, H / 2 - 0.02, 0]}>
        <cylinderGeometry args={[0.025, 0.025, H / 2 - 0.1, 6]} />
        <meshStandardMaterial color="#f2c14e" />
      </mesh>
      {/* ガラス */}
      {[1, -1].map((q) => (
        <mesh key={'g' + q} position={[0, H / 2 + q * (H / 4 - 0.02), 0]} rotation={[q > 0 ? Math.PI : 0, 0, 0]} userData={{lintSkip: true}}>
          <coneGeometry args={[R0, H / 2 - 0.12, 32, 1, true]} />
          <meshStandardMaterial color="#dff3ff" transparent opacity={0.28} roughness={0.1} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

// ---------- 2つの島（使っている机の数） ----------
const Island: React.FC<{x: number; rise: number; lit: number; litN: number; seed: number; color: string}> = ({x, rise, lit, litN, seed, color}) => {
  if (rise <= 0.01) return null;
  const y = 1.0 + sm(rise) * 2.2;
  const order = useMemo(() => Array.from({length: 50}, (_, i) => i).sort((a, b) => rnd(a + seed) - rnd(b + seed)), [seed]);
  const rank = useMemo(() => {
    const r: number[] = [];
    order.forEach((v, k) => (r[v] = k));
    return r;
  }, [order]);
  const nOn = Math.round(litN * cl(lit));
  return (
    <group>
      <Shade w={6.6} d={3.8} at={[x, TOP + 0.01, -0.6]} h={y} o={0.16 * sm(rise)} />
      <group position={[x, y, -0.6]} scale={sm(rise)} userData={{float: true}}>
        <RBox w={6.2} h={0.28} d={3.4} r={0.12} at={[0, 0, 0]} color={color} shadow={false} />
        {Array.from({length: 50}, (_, i) => {
          const cx = -2.7 + (i % 10) * 0.6, cz = -1.25 + Math.floor(i / 10) * 0.62;
          const on = rank[i] < nOn;
          return (
            <group key={i}>
              <RBox w={0.44} h={0.1} d={0.26} r={0.03} at={[cx, 0.28, cz - 0.04]} color="#f4efe6" shadow={false} />
              <RBox w={0.38} h={0.3} d={0.04} r={0.015} at={[cx, 0.38, cz - 0.1]} color={on ? '#7fd8ff' : '#8f98a6'} shadow={false} />
              {/* 座っている人（駒）：机の手前 */}
              <mesh position={[cx, 0.42, cz + 0.24]}>
                <cylinderGeometry args={[0.07, 0.09, 0.28, 12]} />
                <meshStandardMaterial color={['#6fa7d9', '#f2a65a', '#7cc47f', '#e86a6a', '#b79be0'][i % 5]} roughness={0.8} />
              </mesh>
              <mesh position={[cx, 0.63, cz + 0.24]}>
                <sphereGeometry args={[0.085, 14, 10]} />
                <meshStandardMaterial color="#f2d3b8" roughness={0.8} />
              </mesh>
              {on && litN === 1 && (
                <mesh position={[cx, 1.25, cz - 0.1]} rotation={[Math.PI / 2, 0, 0]} userData={{float: true}}>
                  <torusGeometry args={[0.26, 0.05, 10, 32]} />
                  <meshStandardMaterial color="#ffb14a" emissive="#ff8a00" emissiveIntensity={0.8} />
                </mesh>
              )}
              {on && (
                <mesh position={[cx, 0.82, cz - 0.1]} userData={{float: true}}>
                  <sphereGeometry args={[0.07, 12, 8]} />
                  <meshStandardMaterial color="#bff0ff" emissive="#6fd0ff" emissiveIntensity={0.7} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
};

// ---------- 2D の重ね ----------
const card: React.CSSProperties = {fontFamily: ZSANS, background: 'rgba(255,255,255,0.95)', borderRadius: 20, boxShadow: '0 8px 24px rgba(20,25,40,0.22)', color: '#1f2633'};
const Src: React.FC<{t: string}> = ({t}) => <div style={{fontSize: 22, fontWeight: 600, color: '#7a8494', marginTop: 10}}>{t}</div>;
const Chip: React.FC<{text?: string; warn?: boolean}> = ({text, warn}) =>
  !text ? null : (
    <div style={{position: 'absolute', left: 44, top: 36, fontFamily: ZSANS, fontSize: 30, fontWeight: 800, padding: '8px 22px', borderRadius: 999, background: warn ? '#ffe3a3' : 'rgba(255,255,255,0.92)', color: warn ? '#6a4a00' : '#1f2633', boxShadow: '0 4px 14px rgba(20,25,40,0.2)'}}>{text}</div>
  );
const Steps: React.FC<{on: number; act: number[]}> = ({on, act}) =>
  on <= 0 ? null : (
    <div style={{position: 'absolute', left: '50%', top: 48, transform: 'translateX(-50%)', display: 'flex', gap: 18, alignItems: 'center', opacity: on, fontFamily: ZSANS}}>
      {['見る', '考える', 'クリック'].map((s, i) => (
        <React.Fragment key={i}>
          {i > 0 && <div style={{fontSize: 40, fontWeight: 900, color: '#ffffff', textShadow: '0 2px 6px rgba(0,0,0,0.3)'}}>→</div>}
          <div style={{...card, whiteSpace: 'nowrap', padding: '12px 34px', fontSize: 46, fontWeight: 900, transform: `scale(${1 + act[i] * 0.12})`, background: act[i] > 0.5 ? '#ffd166' : 'rgba(255,255,255,0.95)'}}>{s}</div>
        </React.Fragment>
      ))}
      <div style={{...card, whiteSpace: 'nowrap', padding: '12px 26px', fontSize: 40, fontWeight: 900, marginLeft: 10, opacity: act[3], background: '#e7f1ff'}}>↻ くり返す</div>
    </div>
  );
const Tiles: React.FC<{on: number; a: number; b: number}> = ({on, a, b}) => {
  if (on <= 0) return null;
  const row = (label: string, n: number, k: number, c: string, pct: string) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 16}}>
      <div style={{width: 250, fontSize: 36, fontWeight: 900}}>{label}</div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 34px)', gap: 6}}>
        {Array.from({length: 20}, (_, i) => (
          <div key={i} style={{width: 34, height: 34, borderRadius: 7, background: i < Math.round(n * cl(k)) ? c : '#e3e7ee'}} />
        ))}
      </div>
      <div style={{fontSize: 56, fontWeight: 900, color: c, width: 190, textAlign: 'right', opacity: cl(k * 3)}}>{pct}</div>
    </div>
  );
  return (
    <div style={{...card, position: 'absolute', right: 70, top: 120, padding: '24px 34px', opacity: on, transform: `translateY(${(1 - on) * 16}px)`}}>
      <div style={{fontSize: 32, fontWeight: 800, marginBottom: 16}}>パソコン操作のテストで解けた割合</div>
      {row('AI（当時）', 3, a, '#e0574a', '約15%')}
      {row('人', 14, b, '#2f8f5b', '約7割')}
      <Src t="出典：Anthropic 2024年10月（OSWorld：AI 14.9%、人 70〜75%）" />
    </div>
  );
};
// 1問にかかる時間の横棒。scale：棒の1分あたりの長さ（人の96分が入るように縮む）
const TimeBars: React.FC<{on: number; ai: number; human: number; scale: number}> = ({on, ai, human, scale}) => {
  if (on <= 0) return null;
  const bar = (label: string, min: number, c: string, txt: string, show: number, ghost = 0) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 18, opacity: show, position: 'relative'}}>
      <div style={{width: 330, fontSize: 34, fontWeight: 900, whiteSpace: 'nowrap'}}>{label}</div>
      {ghost > 0 && <div style={{position: 'absolute', left: 348, top: 0, width: ghost * scale, height: 58, borderRadius: 12, border: '4px dashed #9fb6e8', boxSizing: 'border-box'}} />}
      <div style={{width: Math.max(6, min * scale), height: 58, borderRadius: 12, background: c, position: 'relative'}} />
      <div style={{fontSize: 52, fontWeight: 900, color: c, whiteSpace: 'nowrap', marginLeft: ghost > 0 ? Math.max(0, ghost * scale - Math.max(6, min * scale)) : 0}}>{txt}</div>
    </div>
  );
  const aiTxt = ai > 6 ? '約' + Math.round(ai) + '分' : '約2分';
  return (
    <div style={{...card, position: 'absolute', left: 70, top: 110, width: 1500, padding: '24px 34px', opacity: on, transform: `translateY(${(1 - on) * 16}px)`}}>
      <div style={{fontSize: 32, fontWeight: 800, marginBottom: 18}}>1問を解くのにかかる時間</div>
      {bar('AI（12月の新方式）', ai, '#3f7cff', aiTxt, 1, ai < 10.5 ? 11 : 0)}
      {bar('人（真ん中の人）', human, '#2f8f5b', '約96分（1.6時間）', human > 1 ? 1 : 0)}
      <Src t="出典：OpenAI 2026年12月14日（OSWorld 2.1、正確さは従来とほぼ同じ／OpenAIの測定）" />
    </div>
  );
};
const Counter: React.FC<{on: number; n: number}> = ({on, n}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', right: 80, top: 110, padding: '22px 36px', opacity: on, textAlign: 'center'}}>
      <div style={{fontSize: 30, fontWeight: 800}}>いちばん速い設定</div>
      <div style={{fontSize: 96, fontWeight: 900, color: '#3f7cff', lineHeight: 1.1}}>
        {n}
        <span style={{fontSize: 44}}> 回</span>
      </div>
      <div style={{fontSize: 34, fontWeight: 800}}>1分で最大300回（1分ぶんを早送り）</div>
      <Src t="OpenAIの測定（2026年12月）" />
    </div>
  );
const IsleLabel: React.FC<{on: number; x: string; title: string; pct: string; c: string; src?: string}> = ({on, x, title, pct, c, src}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', left: x, top: 80, transform: `translate(-50%, ${(1 - on) * 14}px)`, opacity: on, padding: '14px 32px', textAlign: 'center'}}>
      <div style={{fontSize: 32, fontWeight: 800}}>{title}</div>
      <div style={{fontSize: 80, fontWeight: 900, color: c, lineHeight: 1.1}}>{pct}</div>
      {src && <Src t={src} />}
    </div>
  );
const Swap: React.FC<{on: number; k: number}> = ({on, k}) =>
  on <= 0 ? null : (
    <div style={{position: 'absolute', left: '50%', top: 90, transform: 'translateX(-50%)', display: 'flex', gap: 30, alignItems: 'center', fontFamily: ZSANS, opacity: on}}>
      <div style={{...card, padding: '14px 40px', fontSize: 58, fontWeight: 900, color: k > 0.5 ? '#9aa3b0' : '#1f2633', textDecoration: k > 0.5 ? 'line-through' : 'none'}}>操作する</div>
      <div style={{fontSize: 56, fontWeight: 900, color: '#fff', textShadow: '0 2px 8px rgba(0,0,0,0.35)'}}>→</div>
      <div style={{...card, padding: '14px 40px', fontSize: 58, fontWeight: 900, background: '#ffd166', transform: `scale(${0.7 + 0.3 * cl(k * 2)})`, opacity: cl(k * 2)}}>頼む</div>
    </div>
  );

const Bubble: React.FC<{on: number; text: string}> = ({on, text}) =>
  on <= 0 ? null : (
    <div style={{...card, position: 'absolute', right: 120, top: 330, padding: '16px 30px', fontSize: 40, fontWeight: 900, opacity: on, borderRadius: 30, whiteSpace: 'nowrap', transform: `scale(${0.85 + 0.15 * on})`}}>
      「{text}」
    </div>
  );

const Hook: React.FC<{on: number}> = ({on}) =>
  on <= 0 ? null : (
    <div style={{position: 'absolute', left: '50%', top: 70, transform: `translate(-50%, 0) scale(${0.8 + 0.2 * on})`, opacity: on, fontFamily: ZSANS, fontSize: 96, fontWeight: 900, color: '#fff', WebkitTextStroke: '14px #1d2a52', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
      あなたより<span style={{color: '#ffd166'}}>速い</span>操作役
    </div>
  );

// ---------- 字幕 ----------
const wrap2 = (x: string) => {
  if ([...x].length <= 26) return x;
  const mid = x.length / 2;
  let best = -1;
  for (let i = 0; i < x.length; i++) if (x[i] === '、' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return best > 0 ? x.slice(0, best + 1) + '\n' + x.slice(best + 1) : x;
};
// 字幕は文ごと。文の切り替えは声の文字の時刻で決める（chars）
const subOf = (ln: Line, ch: CharLine | undefined, t: number) => {
  const sents = ln.text.split(/(?<=。)/).filter((x) => x.trim());
  if (!ch || sents.length < 2) return wrap2(ln.text);
  let pos = 0, cur = sents[0];
  for (const s of sents) {
    if (t >= ch.t[pos] - 0.1) cur = s;
    pos += s.length;
  }
  return wrap2(cur);
};
const Sub: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
    <span style={{display: 'inline-block', maxWidth: 1600, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', letterSpacing: 1, lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>{text}</span>
  </div>
);

// ---------- 本体 ----------
export const PC3: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const L = (n: number) => lines[n - 1] ?? {start: 999, dur: 1, text: ''};
  const S = (n: number) => L(n).start;
  const E = (n: number) => L(n).start + L(n).dur;
  const C = cueOf(chars);
  let cur = 1;
  for (let i = 1; i <= lines.length; i++) if (t >= S(i) - 0.3) cur = i;
  const win = (a: number, b: number, fade = 0.35) => ip(t, [a - fade, a, b, b + fade], [0, 1, 1, 0]);
  const winIn = (a: number, b: number) => ip(t, [a, a + 0.18, b, b + 0.3], [0, 1, 1, 0]);

  // --- キーワードの時刻 ---
  const kFast = C(1, '速く');
  const kSee = C(2, '見て'), kThink = C(2, '考えて'), kClick = C(2, 'クリック'), kRep = C(2, 'これを');
  const k15 = C(3, '15'), k7 = C(3, '7割');
  const k11 = C(4, '11分'), k2 = C(4, '2分');
  const kHuman = C(5, '1時間半');
  const k300 = C(6, '300');
  const k75 = C(7, '75'), kNorm = C(7, '普通'), k2p = C(7, '2%');
  const kAsk = C(8, '頼む'), kOp = C(8, '操作');

  // --- 矢印の道すじ（町の上） ---
  type K = [number, number, number, number]; // 時刻, x, z, 押す
  const W3 = WINS[2];
  const barZ = W3.z - W3.d / 2 + 0.2;
  const keys: K[] = [
    [0, 6.2, 3.6, 0],
    [kFast - 0.9, -1.6, barZ, 0],
    [kFast - 0.6, -1.6, barZ, 1],
    [kFast + 0.5, -1.6 + 3.6, barZ, 1],
    [kFast + 0.8, 2.0, barZ, 0],
    [E(1), 3.6, -3.3, 0],
    // 2行目：輪の下で、クリックの瞬間に押す
    [kSee - 0.6, 3.0, 1.0, 0], // 「見て」の前に止まって待つ（語の前の動きを消す）
    [kClick - 0.35, 3.0, 1.0, 0],
    [kClick, 3.0, 1.0, 1],
    [kClick + 0.3, 3.0, 1.0, 0],
    // 3行目：昔は迷う（ふらふら・押し間違い）
    [S(3) + 0.2, 5.5, 3.5, 0],
    [k15 - 0.8, 1.2, 0.2, 0],
    [k15 - 0.4, 1.0, -0.4, 0],
    [k15, 1.4, -0.9, 1],
    [k15 + 0.3, 1.4, -0.9, 0],
    [k15 + 1.6, -1.0, 0.6, 0],
    [k15 + 2.3, -0.6, 1.4, 0],
    [k7, -0.6, 1.4, 1],
    [k7 + 0.3, -0.6, 1.4, 0],
    [E(3), -2.0, -1.5, 0],
    // 4〜5行目：今は素早く
    [k2, -2.6, -2.6, 0],
    [k2 + 0.25, -2.6, -2.6, 1],
    [k2 + 0.45, 3.0, -2.3, 0],
    [k2 + 0.65, 3.0, -2.3, 1],
    [k2 + 0.85, 0.0, 2.0, 0],
    [k2 + 1.05, 0.0, 2.0, 1],
    [k2 + 1.25, -3.0, -1.8, 0],
    [kHuman - 0.2, -2.4, 1.0, 0],
    ...Array.from({length: 6}, (_, j): K[] => {
      const t0 = kHuman + 0.1 + j * 0.42, x = -2.4 + (j % 3) * 1.1, z = 0.2 + (j % 2) * 1.0; // 砂時計(-3.7,2.3)から離す
      return [[t0, x, z, 0], [t0 + 0.14, x, z, 1], [t0 + 0.24, x, z, 0]];
    }).flat(),
    [E(5), -3.0, -1.8, 0],
    [E(7), 2.0, 0.5, 0],
    [kAsk + 0.3, 2.0, 0.5, 0],
    [kAsk + 1.0, -2.8, -2.6, 0],
    [kAsk + 1.2, -2.8, -2.6, 1],
    [kAsk + 1.4, -2.8, -2.6, 0],
    [kAsk + 2.2, 3.2, -2.0, 0],
  ];
  const arrowAt = (tt: number): {p: V3; press: number} => {
    let i = 0;
    while (i < keys.length - 2 && tt >= keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1];
    const k = sm((tt - a[0]) / Math.max(0.01, b[0] - a[0]));
    return {p: [a[1] + (b[1] - a[1]) * k, 0, a[2] + (b[2] - a[2]) * k], press: a[3] + (b[3] - a[3]) * k};
  };
  const ar = arrowAt(t);
  const drag = ip(t, [kFast - 0.6, kFast + 0.5], [0, 1]);

  // 押した瞬間の波紋（press が 1 になる時刻）
  const clicks: {t: number; x: number; z: number; c: string}[] = [];
  keys.forEach((k, i) => {
    if (k[3] === 1 && i > 0 && keys[i - 1][3] === 0) clicks.push({t: k[0], x: k[1], z: k[2], c: k[0] >= S(3) - 0.5 && k[0] < S(4) - 0.5 ? '#e0574a' : '#3f7cff'});
  });
  // 300回：1分ぶんを早送り（言葉の直後から2.6秒で300まで、波紋もその速さで降る）
  const FF = 300 / 1.2; // 1.2秒で300に届き、そのあと1秒以上止めて見せる
  const rainOn = t >= k300 && t < E(6) + 0.3;
  const rain: React.ReactNode[] = [];
  if (t >= k300 - 0.1 && t < E(6) + 1.2) {
    const n1 = Math.min(299, Math.floor((t - k300) * FF)), n0 = n1 - Math.floor(0.5 * FF);
    for (let n = Math.max(0, n0); n <= n1; n++) {
      rain.push(<Ripple key={'rn' + n} x={-6.5 + rnd(n * 3.1) * 13} z={-4 + rnd(n * 7.7) * 7.8} age={t - k300 - n / FF} big={0.65} c="#ff7a59" />);
    }
  }
  const nCount = t < k300 ? 0 : Math.min(300, Math.floor((t - k300) * FF) + 1);

  // 輪の光の玉
  const loopOn = Math.max(win(S(2), E(2) + 0.2, 0.5), win(S(4) + 0.2, E(5), 0.5));
  let phase = 0;
  if (t < S(3)) {
    phase = t < kSee ? 0 : t < kThink ? ip(t, [kSee, kThink], [0, 1 / 3]) : t < kClick ? ip(t, [kThink, kClick], [1 / 3, 2 / 3]) : t < kRep ? ip(t, [kClick, kRep], [2 / 3, 1]) : 1 + (t - kRep) / 1.6;
  } else {
    const t0 = S(4);
    phase = t < k2 ? (t - t0) / 4 : (k2 - t0) / 4 + (t - k2) / 0.55;
  }
  const near = (deg: number) => {
    const a = (((210 - 360 * phase - deg) % 360) + 360) % 360;
    const d = Math.min(a, 360 - a);
    return cl(1 - d / 40);
  };
  const pulse = t < S(3) ? [ip(t, [kSee - 0.1, kSee + 0.1, kSee + 0.6], [0, 1, 0.3]), ip(t, [kThink - 0.1, kThink + 0.15, kThink + 0.8], [0, 1, 0.3]), ip(t, [kClick - 0.1, kClick + 0.05, kClick + 0.4], [0, 1, 0])] : [near(ST[0]), near(ST[1]), near(ST[2])];
  const stepAct = t < S(3) ? [t >= kSee && t < kThink ? 1 : 0, t >= kThink && t < kClick ? 1 : 0, t >= kClick && t < kRep ? 1 : 0, ip(t, [kRep, kRep + 0.3], [0, 1])] : [0, 0, 0, 0];

  // 人：手で窓を運ぶ（5行目）
  const humanOn = t >= S(5) - 0.3 && t < E(5) + 0.4;
  const hx = ip(t, [S(5) - 0.3, E(5) + 0.4], [-6.4, -5.0]);

  // 8行目：画面が起き上がる（前のふちがちょうつがい）
  const lid = ip(t, [S(8) - 0.2, S(8) + 2.6], [0, 1]);
  const lidA = sm(lid) * (Math.PI / 2);

  // --- カメラの時計：キーワードの前後（-0.2〜+0.8秒）は止まり、前後0.25秒でなめらかに減速・加速する ---
  // 試作1の測定で、カメラが動き続けると言葉に合わせた動きが埋もれる（同期 5/14）と分かったため
  const HOLD = [kFast, kSee, kThink, kClick, k15, k7, k11, k2, kHuman, k300, k75, k2p, kAsk];
  const rate = (x: number) => {
    let r = 1;
    for (const c of HOLD) {
      const a = c - 0.45, b = c - 0.2, d = c + 0.8, e = c + 1.05;
      const v = x < a || x > e ? 1 : x < b ? 0.5 + 0.5 * Math.cos(((x - a) / (b - a)) * Math.PI) : x <= d ? 0 : 0.5 - 0.5 * Math.cos(((x - d) / (e - d)) * Math.PI);
      r = Math.min(r, v);
    }
    return r;
  };
  const ctab = useMemo(() => {
    const n = Math.ceil(total) + 2, a = new Float32Array(n);
    for (let i = 1; i < n; i++) a[i] = a[i - 1] + rate((i - 0.5) / FPS) / FPS;
    return a;
  }, [total, lines]);
  const ct = (x: number) => ctab[Math.max(0, Math.min(ctab.length - 1, Math.round(x * FPS)))];
  const kc = (a: number, b: number) => ip(ct(t), [ct(a), ct(b)], [0, 1]);
  // --- カメラ ---
  const avg = (d: number): V3 => {
    let x = 0, z = 0;
    for (let i = 0; i < 6; i++) {
      const q = arrowAt(t - (d * i) / 5).p;
      x += q[0];
      z += q[2];
    }
    return [x / 6, TOP, z / 6];
  };
  let pos: V3, look: V3, fov = 38;
  if (t < S(2) - 0.2) {
    const a = avg(0.5);
    pos = [a[0] - 2.4, 3.3, a[2] + 4.2];
    look = [a[0] + 0.2, 0.8, a[2] - 0.8];
    fov = 42;
  } else if (t < S(3) - 0.2) {
    const k = sm(ip(t, [kRep + 0.8, S(3) - 0.3], [0, 1])); // 見て・考えて・クリックの間はカメラを止め、くり返しの後だけ回す
    pos = [Math.sin(-0.5 + k * 0.6) * 11.5 + 3.4, 7.2 - k * 0.8, Math.cos(-0.5 + k * 0.6) * 11.5];
    look = [3.4, 1.7, -0.6]; // 輪を画面の左に置き、右半分は青図の流れ図
    fov = 38;
  } else if (t < S(4) - 0.2) {
    const k = kc(S(3), E(3));
    pos = lerp3([-6.5, 6.2, 9.2], [-6.0, 5.8, 8.6], k);
    look = [-1.2, 0.4, -0.6];
    fov = 36;
  } else if (t < S(5) - 0.2) {
    const k = sm(kc(S(4), E(4)));
    pos = lerp3([5.0, 6.5, 11.5], [3.2, 5.2, 8.0], k);
    look = lerp3([0.5, 2.6, -0.8], [0.6, 3.0, -0.8], k);
    fov = 36;
  } else if (t < S(6) - 0.2) {
    const k = sm(kc(S(5), E(5)));
    pos = lerp3([-1.2, 3.4, 8.6], [-1.6, 4.2, 9.6], k);
    look = [-3.6, 1.7, 1.2]; // 砂時計と足元を字幕の帯から上へ
    fov = 40;
  } else if (t < S(7) - 0.2) {
    const k = kc(S(6), E(6));
    pos = [0.3 * k, 17 - k * 1.5, 3.2];
    look = [0, 0, -0.2];
    fov = 46;
  } else if (t < S(8) - 0.2) {
    const k = sm(kc(S(7), E(7)));
    pos = lerp3([0, 7.8, 12.0], [0, 7.2, 10.8], k); // 2つの島が同時に入る固定の引き（ゆっくり寄るだけ）
    look = [0, 2.6, -0.6];
    fov = 42;
  } else {
    const k = sm(ip(t, [S(8) - 0.2, S(8) + 3.4], [0, 1]));
    pos = lerp3([0, 9, 13], [-2.5, 6.2, 25.5], k);
    look = lerp3([0, 0.8, 0], [2.2, 4.2, 6.0], k);
    fov = 40;
  }

  const chip = cur === 3 ? '2024年10月' : cur >= 4 && cur <= 7 ? '2026年12月' : cur === 8 ? '予測' : undefined;
  const warm = ip(t, [S(4) - 0.3, S(4) + 0.5], [0, 1]);
  // 島
  const isleOn = win(S(7), S(8) - 0.25, 0.5); // 「2%」は行末の語：行間の間まで残して1.5秒以上見せる

  return (
    <AbsoluteFill style={{background: '#9fd0d0'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 38, near: 0.05, far: 400, position: [0, 6, 14]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <Sky warm={warm} cold={ip(t, [S(3) - 0.3, S(3) + 0.3, E(3), E(3) + 0.6], [0, 1, 1, 0])} fut={ip(t, [S(8) - 0.3, S(8) + 1.0], [0, 1])} />
        <hemisphereLight args={['#f3f8ff', '#c9b8a8', 1.15]} />
        <directionalLight position={[-6, 12, 8]} intensity={1.5} color="#fff3e0" />
        <ambientLight intensity={0.18} />
        {/* 画面の町（8行目でちょうつがいから起き上がる） */}
        <group position={[0, 0, 5.4]} rotation={[lidA, 0, 0]}>
          <group position={[0, 0, -5.4]}>
            <Town drag={drag} hlWin={t >= kClick && t < S(3) ? 2 : -1} />
            {clicks.map((c, i) => (
              <Ripple key={'ck' + i} x={c.x} z={c.z} age={t - c.t} c={c.c} />
            ))}
            {rainOn || t < E(6) + 1.2 ? rain : null}
            <Arrow p={ar.p} press={ar.press} />
            {/* AIは矢印の上に乗っている */}
            <group position={[ar.p[0] + 0.3, TOP + 1.35 - ar.press * 0.45, ar.p[2] - 0.15]} scale={1 - loopOn} userData={{float: true}}>
              <AiNet2 f={f} s={0.42} power={1} col="#3f7cff" />
            </group>
            {/* 速く動くときの残像（意味：速さ） */}
            {[1, 2, 3].map((g) => {
              const q = arrowAt(t - g * 0.07).p;
              const sp = Math.hypot(q[0] - ar.p[0], q[2] - ar.p[2]);
              return sp > 0.35 ? <Ghost key={'gh' + g} p={q} o={0.35 - g * 0.09} /> : null;
            })}
            {humanOn && <Person2 at={[-5.2, TOP, 2.6]} rotY={0.35} s={2.8} outfit="shirt" cloth="#6fa7d9" hairStyle="short" pose="clipboard" face="tired" t={t} />}
            {humanOn && <Hourglass at={[-3.7, TOP, 2.3]} k={ip(t, [kHuman, E(5) + 0.4], [0.05, 0.6])} />}
          </group>
        </group>
        <Loop on={loopOn} phase={phase} pulse={pulse} f={f} />
        <Island x={-3.8} rise={isleOn} lit={ip(t, [k75, k75 + 1.4], [0, 1])} litN={38} seed={3} color="#cfe6f7" />
        <Island x={3.8} rise={isleOn} lit={ip(t, [k2p, k2p + 0.3], [0, 1])} litN={1} seed={9} color="#f1e3cf" />
        {/* 8行目：キーボードの台と、頼む人 */}
        {lid > 0.01 && (
          <group>
            <RBox w={16.8 * sm(lid)} h={0.3} d={9.0} r={0.25} at={[0, 0, 10.0]} color="#c9d3e0" />
            {Array.from({length: 4 * 12}, (_, i) => (
              <RBox key={'key' + i} w={1.0 * sm(lid)} h={0.12} d={0.8} r={0.12} at={[(-5.5 + (i % 12)) * 1.15 * sm(lid), 0.3, 6.8 + Math.floor(i / 12) * 1.0]} color="#eef2f7" shadow={false} />
            ))}
            <Person2 at={[5.2, 0.3, 9.6]} rotY={-1.95} s={4.4} outfit="hoodie" cloth="#f2a65a" hairStyle="bob" hair="#4a3226" pose="talk" t={t} face="talk" />
            {/* 頼まれたアカツキが画面へ飛ぶ */}
            <group position={lerp3([3.2, 3.4, 10.4], [0.5, 5.2, 7.2], sm(ip(t, [kAsk, kAsk + 1.2], [0, 1])))} userData={{float: true}}>
              <AiNet2 f={f} s={0.45} power={1} col="#3f7cff" />
            </group>
          </group>
        )}
        {lint && !(lid > 0 && lid < 1) ? <SceneLint s={f} tag={'3D 画面の町'} /> : null}
      </ThreeCanvas>
      <Hook on={ip(t, [0.15, 0.35, E(1) + 0.3, E(1) + 0.6], [0, 1, 1, 0])} />
      <Chip text={chip} warn={cur === 8} />
      <Counter on={winIn(k300, S(7) - 0.4)} n={nCount} />
      {/* ② 3D＋青図：右半分に「見る→考える→押す」の流れ図。語の瞬間にその箱が光る */}
      {(() => {
        const o = ip(t, [S(2) - 0.1, S(2) + 0.4, E(2) + 0.1, E(2) + 0.45], [0, 1, 1, 0]);
        if (o <= 0) return null;
        const hl = (a: number, b: number) => (t >= a && t < b ? 1 : 0);
        return (
          <div style={{position: 'absolute', left: 1040 + (1 - easeOut(o)) * 300, top: 0, width: 880, height: 1080, opacity: o, overflow: 'hidden', background: C2.bp, borderLeft: '6px solid #9cc3ff'}}>
            <div style={{position: 'absolute', left: -1040, top: 0, width: 1920, height: 1080}}>
              <div style={{position: 'absolute', left: 1040, top: 0, width: 880, height: 1080, backgroundImage: 'linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '40px 40px'}} />
              <div style={{position: 'absolute', left: 1040, width: 880, top: 70, textAlign: 'center', fontFamily: ZSANS, fontSize: 50, fontWeight: 900, color: '#fff'}}>AIがパソコンを使う手順</div>
              <Flow
                dark
                nodes={[
                  {id: 'see', x: 1240, y: 330, label: '画面を見る', icon: 'eye', on: ip(t, [kSee - 0.02, kSee + 0.15], [0.12, 1]), hl: hl(kSee, kThink)},
                  {id: 'think', x: 1720, y: 330, label: '考える', icon: 'brain', on: ip(t, [kThink - 0.02, kThink + 0.15], [0.12, 1]), hl: hl(kThink, kClick)},
                  {id: 'click', x: 1480, y: 640, label: 'クリック', icon: 'cursor', on: ip(t, [kClick - 0.02, kClick + 0.15], [0.12, 1]), hl: hl(kClick, kRep)},
                ]}
                edges={[
                  {from: 'see', to: 'think', k: ip(t, [kThink, kThink + 0.4], [0, 1])},
                  {from: 'think', to: 'click', k: ip(t, [kClick, kClick + 0.4], [0, 1])},
                  {from: 'click', to: 'see', k: ip(t, [kRep, kRep + 0.35], [0, 1]), label: 'くり返す', color: '#ffb347'},
                ]}
              />
            </div>
          </div>
        );
      })()}
      {/* ③ 全画面の紙・左右比べ：20マスのうち、2年前のAIは3マス（15%）、人は14マス（7割） */}
      <Iris cx={960} cy={480} k={ip(t, [k15 - 0.05, k15 + 0.45], [0, 1]) * (1 - ip(t, [S(4) - 0.45, S(4) - 0.1], [0, 1]))}>
        <Split
          k={1}
          lt="2年前のAI"
          rt="人"
          left={
            <>
              <Waffle x={230} y={250} n={20} cols={5} cell={104} lit={3} k={ip(t, [k15, k15 + 0.6], [0, 1])} col="#3f7cff" />
              <div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', fontFamily: ZSANS, fontSize: 96, fontWeight: 900, color: '#3f7cff', opacity: ip(t, [k15 + 0.2, k15 + 0.5], [0, 1])}}>15%</div>
              <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: ZSANS, fontSize: 30, fontWeight: 700, color: C2.sub}}>同じ問題で、解けた割合（2024年）</div>
            </>
          }
          right={
            <>
              <Waffle x={230} y={250} n={20} cols={5} cell={104} lit={14} k={ip(t, [k7, k7 + 0.8], [0, 1])} col="#e0873a" />
              <div style={{position: 'absolute', left: 0, right: 0, top: 700, textAlign: 'center', fontFamily: ZSANS, fontSize: 96, fontWeight: 900, color: '#e0873a', opacity: ip(t, [k7 + 0.2, k7 + 0.5], [0, 1])}}>約7割</div>
            </>
          }
        />
      </Iris>
      {/* ④ 全画面の棒グラフ：1問にかかる時間。人の棒が出ると目盛りが縮み、AIの2分が小さく見える */}
      <Iris cx={960} cy={540} k={ip(t, [C(4, 'オープン') - 0.1, C(4, 'オープン') + 0.4], [0, 1]) * (1 - ip(t, [S(6) - 0.45, S(6) - 0.1], [0, 1]))}>
        <Panel kind="paper">
          <DTitle text="1問を解くのにかかる時間" sub={t < kHuman ? 'AIがパソコンを操作したとき' : 'AIと、人（真ん中の人）'} />
          <BarRace
            x={180}
            y={300}
            w={1560}
            rowH={190}
            lw={360}
            max={ip(t, [kHuman - 0.1, kHuman + 1.0], [12, 135])}
            bars={[
              {label: 'AI（前）', value: 11, show: '約11分', color: '#9aa7bb', k: ip(t, [k11, k11 + 0.5], [0, 1]), icon: 'ai'},
              {label: 'AI（今月）', value: 2, show: '約2分', color: '#3f7cff', k: ip(t, [k2, k2 + 0.6], [0, 1]), icon: 'ai'},
              {label: '人', value: 96, show: '1時間半以上', color: '#e0873a', k: ip(t, [kHuman, kHuman + 1.0], [0, 1]), icon: 'person'},
            ]}
          />
          <DSrc text="OpenAI 2026年12月の発表（同じ問題での比較）" />
        </Panel>
      </Iris>
      {/* ⑦ 左右比べ：100マスのうち何マスか */}
      {t > S(7) && t < S(8) && (
        <div style={{position: 'absolute', inset: 0, opacity: ip(t, [S(8) - 0.45, S(8) - 0.1], [1, 0])}}>
          <Split
            k={ip(t, [S(7) + 0.05, S(7) + 0.55], [0, 1])}
            lt="OpenAIの社員"
            rt="普通の会社"
            left={
              <>
                <Waffle x={210} y={190} n={100} cols={10} cell={56} lit={75} k={ip(t, [k75, k75 + 1.2], [0, 1])} col="#3f7cff" />
                <div style={{position: 'absolute', left: 0, right: 0, top: 770, textAlign: 'center', fontFamily: ZSANS, fontSize: 88, fontWeight: 900, color: '#3f7cff', opacity: ip(t, [k75 + 0.3, k75 + 0.6], [0, 1])}}>75%以上</div>
              </>
            }
            right={
              <>
                <Waffle x={210} y={190} n={100} cols={10} cell={56} lit={2} k={ip(t, [k2p, k2p + 0.3], [0, 1])} col="#e0873a" />
                <div style={{position: 'absolute', left: 0, right: 0, top: 770, textAlign: 'center', fontFamily: ZSANS, fontSize: 88, fontWeight: 900, color: '#e0873a', opacity: ip(t, [k2p + 0.1, k2p + 0.4], [0, 1])}}>2%</div>
              </>
            }
          />
          <div style={{position: 'absolute', left: 960, width: 960, top: 122, textAlign: 'center', fontFamily: ZSANS, fontSize: 22, fontWeight: 600, color: '#7a8494'}}>パソコン作業をAIに任せている人の割合／OpenAI 2026年12月15日</div>
        </div>
      )}
      <Swap on={winIn(kOp, E(8) + 1)} k={ip(t, [kAsk - 0.1, kAsk + 0.4], [0, 1])} />
      <Bubble on={win(kOp, E(8) + 1, 0.3)} text="この表、まとめておいて" />
      {t < E(lines.length) + 0.4 && <Sub text={subOf(L(cur), chars[cur - 1], t)} />}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`pc2/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="pc2/bgm.m4a" />
    </AbsoluteFill>
  );
};
