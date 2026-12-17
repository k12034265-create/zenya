// 既存の部品キットを一切使わず、この1ファイルでゼロから作る試作（2026-12-17）。
// 使うのは three / @react-three/fiber / @remotion/three / remotion の素の機能と、検査用の SceneLint・BgmTrack・字の ZSANS だけ。
// 見立て：空に浮かぶ小さな丸い島。夜→朝の8時間を島の上の時間で見せる。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint} from '../SceneLint';
import {BgmTrack} from '../Bgm';
import {ZSANS} from '../zfonts';

export type Line = {start: number; dur: number; text: string};
export const FPS = 30;

// ---------- 形をゼロから作る道具 ----------
// 角の丸い箱：細かく割った箱の頂点を「内側の箱に寄せて、半径rだけ外へ押し出す」
const rboxCache = new Map<string, THREE.BufferGeometry>();
export const rbox = (w: number, h: number, d: number, r: number, seg = 6) => {
  const key = [w, h, d, r, seg].join('|');
  const hit = rboxCache.get(key);
  if (hit) return hit;
  r = Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3);
  const g = new THREE.BoxGeometry(w, h, d, seg * 2, seg * 2, seg * 2);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3(), c = new THREE.Vector3();
  const hx = w / 2 - r, hy = h / 2 - r, hz = d / 2 - r;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    c.set(THREE.MathUtils.clamp(v.x, -hx, hx), THREE.MathUtils.clamp(v.y, -hy, hy), THREE.MathUtils.clamp(v.z, -hz, hz));
    const n = v.clone().sub(c);
    if (n.lengthSq() < 1e-12) continue;
    n.normalize().multiplyScalar(r);
    p.setXYZ(i, c.x + n.x, c.y + n.y, c.z + n.z);
  }
  g.computeVertexNormals();
  g.computeBoundingBox();
  rboxCache.set(key, g);
  return g;
};
// 丸い屋根（切妻を丸めた形）：かまぼこ型を押し出す
const roofGeo = (w: number, d: number, h: number) => {
  const s = new THREE.Shape();
  const n = 24;
  s.moveTo(-w / 2, 0);
  for (let i = 0; i <= n; i++) {
    const a = Math.PI - (i / n) * Math.PI;
    s.lineTo(Math.cos(a) * w / 2, Math.sin(a) * h);
  }
  s.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 24});
  g.translate(0, 0, -d / 2);
  g.computeBoundingBox();
  // 縁の厚み（bevel）で底が下にはみ出す分だけ持ち上げて、底を y=0 に
  g.translate(0, -g.boundingBox!.min.y, 0);
  g.computeBoundingBox();
  return g;
};
// 島：上が平ら、下がしずく型
const islandGeo = () => {
  const pts: THREE.Vector2[] = [];
  const R = 7.2;
  pts.push(new THREE.Vector2(0, -5.2));
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    pts.push(new THREE.Vector2(R * Math.pow(Math.sin(t * Math.PI / 2), 0.7), -5.2 + t * 4.85));
  }
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI / 2;
    pts.push(new THREE.Vector2(R - 0.35 + Math.cos(a) * 0.35, -0.35 + Math.sin(a) * 0.35));
  }
  pts.push(new THREE.Vector2(0, 0));
  const g = new THREE.LatheGeometry(pts, 96);
  g.computeVertexNormals();
  return g;
};
// ぼかした影（毎コマ計算する影は使わない）
const blobTex = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const x = c.getContext('2d')!;
    const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(60,40,90,0.42)');
    gr.addColorStop(0.6, 'rgba(60,40,90,0.16)');
    gr.addColorStop(1, 'rgba(60,40,90,0)');
    x.fillStyle = gr;
    x.fillRect(0, 0, 128, 128);
    t = new THREE.CanvasTexture(c);
    return t;
  };
})();
const Blob: React.FC<{x: number; z: number; w: number; d: number; o?: number}> = ({x, z, w, d, o = 1}) => (
  <mesh position={[x, 0.012, z]} rotation={[-Math.PI / 2, 0, 0]} userData={{shadow: true}} renderOrder={1}>
    <planeGeometry args={[w, d]} />
    <meshBasicMaterial map={blobTex()} transparent opacity={o} depthWrite={false} />
  </mesh>
);
const clay = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => (
  <meshStandardMaterial color={color} roughness={0.82} metalness={0} {...extra} />
);

// ---------- 色の時間変化：夜(0)→朝(1) ----------
const mix = (a: string, b: string, t: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), THREE.MathUtils.clamp(t, 0, 1)).getHexString();

const Sky: React.FC<{dawn: number}> = ({dawn}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {top: {value: new THREE.Color()}, mid: {value: new THREE.Color()}, bot: {value: new THREE.Color()}},
        vertexShader: 'varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
        fragmentShader:
          'uniform vec3 top; uniform vec3 mid; uniform vec3 bot; varying vec3 vp; void main(){ float h = vp.y; vec3 c = h>0.0 ? mix(mid, top, smoothstep(0.0,0.6,h)) : mix(mid, bot, smoothstep(0.0,0.5,-h)); gl_FragColor = vec4(c,1.0);} ',
      }),
    [],
  );
  mat.uniforms.top.value.set(mix('#8f84d6', '#9fd4f2', dawn));
  mat.uniforms.mid.value.set(mix('#e7b6d6', '#ffd9b8', dawn));
  mat.uniforms.bot.value.set(mix('#c9b8ec', '#ffeedd', dawn));
  return (
    <mesh material={mat} userData={{lintSkip: true}}>
      <sphereGeometry args={[80, 32, 16]} />
    </mesh>
  );
};

// 雲：丸の集まり（浮いているのは意図どおり）
const Cloud: React.FC<{p: [number, number, number]; s: number; color: string}> = ({p, s, color}) => (
  <group position={p} scale={s}>
    {[[-1, 0, 0, 0.9], [0, 0.35, 0, 1.2], [1.1, 0.05, 0, 0.85], [0.4, -0.1, 0.5, 0.8]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} userData={{lintSkip: true}}>
        <sphereGeometry args={[r, 24, 16]} />
        {clay(color, {roughness: 1})}
      </mesh>
    ))}
  </group>
);

// 家：丸い壁＋丸い屋根＋光る窓＋扉
const House: React.FC<{win: number; dawn: number}> = ({win, dawn}) => {
  const roof = useMemo(() => roofGeo(2.5, 2.3, 1.15), []);
  const winCol = mix('#7d6fa8', '#ffd36b', win);
  return (
    <group position={[-2.6, 0, 1.2]} rotation={[0, 0.35, 0]}>
      <Blob x={0} z={0} w={3.6} d={3.3} />
      <mesh geometry={rbox(2.2, 1.7, 2.0, 0.28)} position={[0, 0.85, 0]}>{clay('#f6a6a0')}</mesh>
      <mesh geometry={roof} position={[0, 1.7, 0]}>{clay('#6fb7a8')}</mesh>
      {/* 窓（壁から少し手前に出してちらつきを防ぐ） */}
      {[-0.6, 0.6].map((x) => (
        <group key={x} position={[x, 1.05, 1.0]}>
          <mesh geometry={rbox(0.56, 0.56, 0.08, 0.08)} position={[0, 0, 0.04]}>{clay('#fff3e6')}</mesh>
          <mesh geometry={rbox(0.42, 0.42, 0.06, 0.06)} position={[0, 0, 0.09]}>
            <meshStandardMaterial color={winCol} emissive={winCol} emissiveIntensity={0.25 + win * 0.9} roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* 扉 */}
      <mesh geometry={rbox(0.5, 0.82, 0.08, 0.1)} position={[0.0, 0.41, 1.04]}>{clay('#9a6b8f')}</mesh>
      {/* 煙突 */}
      <mesh geometry={rbox(0.3, 0.6, 0.3, 0.1)} position={[0.6, 2.25, -0.4]}>{clay('#f6a6a0')}</mesh>
      {/* 家の前の机（朝に物が並ぶ） */}
      <group position={[0.2, 0, 2.05]}>
        <Blob x={0} z={0} w={1.9} d={1.3} o={0.8} />
        <mesh geometry={rbox(1.5, 0.12, 0.9, 0.05)} position={[0, 0.66, 0]}>{clay(mix('#d9a77b', '#e8b98c', dawn))}</mesh>
        {[[-0.6, -0.33], [0.6, -0.33], [-0.6, 0.33], [0.6, 0.33]].map(([x, z], i) => (
          <mesh key={i} geometry={rbox(0.1, 0.6, 0.1, 0.04)} position={[x, 0.3, z]}>{clay('#c48b62')}</mesh>
        ))}
      </group>
    </group>
  );
};

// 研究所：丸いドーム屋根の建物。窓の明かりが1つずつ消える
const Lab: React.FC<{lightsOff: number; stack: number}> = ({lightsOff, stack}) => {
  const wins = 6;
  return (
    <group position={[2.4, 0, -1.4]} rotation={[0, -0.3, 0]}>
      <Blob x={0} z={0} w={4.4} d={3.4} />
      <mesh geometry={rbox(3.4, 1.9, 2.4, 0.3)} position={[0, 0.95, 0]}>{clay('#b8c8f2')}</mesh>
      <mesh position={[0.6, 1.9, 0]}>
        <sphereGeometry args={[0.95, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        {clay('#f2f0ff')}
      </mesh>
      {Array.from({length: wins}, (_, i) => {
        const x = -1.1 + (i % 3) * 1.1, y = 0.6 + Math.floor(i / 3) * 0.75;
        const on = THREE.MathUtils.clamp(1 - (lightsOff * wins - i), 0, 1); // i番目から順に消える
        const col = mix('#6d6a9c', '#ffe08a', on);
        return (
          <group key={i} position={[x, y, 1.2]}>
            <mesh geometry={rbox(0.62, 0.48, 0.08, 0.08)} position={[0, 0, 0.04]}>{clay('#ffffff')}</mesh>
            <mesh geometry={rbox(0.48, 0.34, 0.06, 0.06)} position={[0, 0, 0.09]}>
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.15 + on * 0.9} roughness={0.5} />
            </mesh>
          </group>
        );
      })}
      {/* 屋上に積み上がる「終わった仕事」の紙の束 */}
      <group position={[-0.8, 1.9, 0]}>
        {Array.from({length: 14}, (_, i) => {
          const k = THREE.MathUtils.clamp(stack * 14 - i, 0, 1);
          if (k <= 0) return null;
          return (
            <mesh key={i} geometry={rbox(0.9, 0.09, 0.66, 0.03)} position={[Math.sin(i * 2.1) * 0.05, 0.045 + i * 0.09, Math.cos(i * 1.7) * 0.05]} rotation={[0, i * 0.23, 0]} scale={[1, Math.max(0.01, k), 1]}>
              {clay(i % 3 === 0 ? '#fff7d6' : i % 3 === 1 ? '#ffffff' : '#e6f4ff')}
            </mesh>
          );
        })}
      </group>
    </group>
  );
};

// 木：丸い塊3つ
const Tree: React.FC<{p: [number, number]; s?: number; c?: string}> = ({p, s = 1, c = '#8fd18a'}) => (
  <group position={[p[0], 0, p[1]]} scale={s}>
    <Blob x={0} z={0} w={1.8} d={1.8} />
    <mesh geometry={rbox(0.26, 0.9, 0.26, 0.11)} position={[0, 0.45, 0]}>{clay('#b07a5a')}</mesh>
    <mesh position={[0, 1.25, 0]}><sphereGeometry args={[0.62, 28, 18]} />{clay(c)}</mesh>
    <mesh position={[0.35, 1.0, 0.15]}><sphereGeometry args={[0.42, 24, 16]} />{clay(c)}</mesh>
    <mesh position={[-0.33, 1.05, -0.1]}><sphereGeometry args={[0.45, 24, 16]} />{clay(c)}</mesh>
  </group>
);

// AIの研究者：地面から生える小さな丸い「灯りの台」。人型にしない。数が多いので1つの InstancedMesh
const POD_N = 15 * 12;
const podSpots = (() => {
  const out: {x: number; z: number; d: number}[] = [];
  for (let i = 0; i < 40; i++)
    for (let j = 0; j < 18; j++) {
      const x = -6.4 + i * 0.33 + (j % 2) * 0.16, z = -6.6 + j * 0.3;
      if (Math.hypot(x, z) > 6.5) continue;
      if (Math.hypot(x + 4.8, z + 1.8) < 1.0 || Math.hypot(x + 0.4, z + 3.0) < 0.8) continue; // 木の場所
      if (Math.abs(x - 2.4) < 2.6 && Math.abs(z + 1.4) < 2.0) continue; // 研究所の場所はあける
      out.push({x, z, d: Math.hypot(x - 2.4, z + 1.4)});
    }
  return out;
})();
const Pods: React.FC<{grow: number; t: number; dawn: number; lift: number}> = ({grow, t, dawn, lift}) => {
  const base = useMemo(() => rbox(0.22, 0.16, 0.22, 0.07, 4), []);
  const orb = useMemo(() => new THREE.SphereGeometry(0.075, 14, 10), []);
  const m = useMemo(() => new THREE.Object3D(), []);
  const maxD = Math.max(...podSpots.map((p) => p.d));
  const refB = React.useRef<THREE.InstancedMesh>(null), refO = React.useRef<THREE.InstancedMesh>(null);
  const apply = () => {
    if (!refB.current || !refO.current) return;
    podSpots.forEach((p, i) => {
      const k = THREE.MathUtils.clamp(grow * 1.6 - p.d / maxD * 0.9, 0, 1);
      const e = Easing.out(Easing.back(1.6))(k);
      const s = Math.max(0.001, e);
      m.position.set(p.x, 0.08 * s, p.z);
      m.scale.set(s, s, s);
      m.rotation.set(0, 0, 0);
      m.updateMatrix();
      refB.current!.setMatrixAt(i, m.matrix);
      const pulse = 1 + 0.12 * Math.sin(t * 5 + i * 1.3);
      // 最後は灯りが空へのぼっていく（仕事が終わって、未来へ渡す）
      const up = Math.max(0, lift * 1.4 - ((i * 0.618) % 1) * 0.4);
      m.position.set(p.x + Math.sin(i + up * 2) * up * 0.4, 0.23 * s + up * up * (3 + (i % 7)), p.z);
      m.scale.setScalar(s * pulse * (1 - Math.min(1, up) * 0.6));
      m.updateMatrix();
      refO.current!.setMatrixAt(i, m.matrix);
    });
    refB.current.instanceMatrix.needsUpdate = true;
    refO.current.instanceMatrix.needsUpdate = true;
  };
  apply();
  React.useLayoutEffect(apply);
  const glow = mix('#9ff7e8', '#7fe0d2', dawn);
  return (
    <group>
      <instancedMesh ref={refB} args={[base, undefined, podSpots.length]} userData={{lintSkip: true}}>
        <meshStandardMaterial color="#fbf6ff" roughness={0.8} />
      </instancedMesh>
      <instancedMesh ref={refO} args={[orb, undefined, podSpots.length]} userData={{lintSkip: true}}>
        <meshStandardMaterial color={glow} emissive={glow} emissiveIntensity={0.85 - dawn * 0.4} roughness={0.4} />
      </instancedMesh>
    </group>
  );
};

// 研究者たちから屋上の束へ飛んでいく紙
const Papers: React.FC<{k: number; on: number}> = ({k, on}) => {
  if (on <= 0) return null;
  const target = new THREE.Vector3(2.4 - 0.8 * Math.cos(-0.3), 2.6, -1.4 + 0.8 * Math.sin(-0.3));
  return (
    <group>
      {Array.from({length: 26}, (_, i) => {
        const src = podSpots[(i * 37) % podSpots.length];
        const ph = (k * 3 + i / 26) % 1;
        const a = new THREE.Vector3(src.x, 0.4, src.z);
        const p = a.clone().lerp(target, ph);
        p.y += Math.sin(ph * Math.PI) * 1.6;
        const s = Math.sin(ph * Math.PI) * on;
        if (s < 0.02) return null;
        return (
          <mesh key={i} geometry={rbox(0.26, 0.02, 0.2, 0.008, 2)} position={p} rotation={[0.4 + ph * 3, i, 0.2]} scale={s} userData={{lintSkip: true}}>
            {clay('#ffffff', {emissive: '#ffffff', emissiveIntensity: 0.25})}
          </mesh>
        );
      })}
    </group>
  );
};

// 朝、机の上に出てくる2つ：薬のカプセルと電池
const Finds: React.FC<{a: number; b: number}> = ({a, b}) => {
  // 家の group の中の机の座標に合わせる（家と同じ回転）
  const ea = Easing.out(Easing.back(2))(THREE.MathUtils.clamp(a, 0, 1));
  const eb = Easing.out(Easing.back(2))(THREE.MathUtils.clamp(b, 0, 1));
  return (
    <group position={[-2.6, 0, 1.2]} rotation={[0, 0.35, 0]}>
      <group position={[0.2, 0.72, 2.05]}>
        {ea > 0.001 && (
          <group position={[-0.38, 0.14 * ea, 0]} rotation={[0, 0.5, Math.PI / 2]} scale={Math.max(0.001, ea)}>
            <mesh position={[0, 0.13, 0]}><capsuleGeometry args={[0.14, 0.26, 8, 20]} />{clay('#ff8fa3')}</mesh>
            <mesh position={[0, -0.13, 0]}><capsuleGeometry args={[0.14, 0.26, 8, 20]} />{clay('#ffffff')}</mesh>
          </group>
        )}
        {eb > 0.001 && (
          <group position={[0.38, 0.3 * eb, 0]} scale={Math.max(0.001, eb)}>
            <mesh geometry={rbox(0.32, 0.56, 0.32, 0.15)}>{clay('#8fd18a')}</mesh>
            <mesh geometry={rbox(0.14, 0.08, 0.14, 0.04)} position={[0, 0.31, 0]}>{clay('#d8d8e8')}</mesh>
            <mesh geometry={rbox(0.33, 0.14, 0.33, 0.06)} position={[0, -0.16, 0]}>{clay('#5a5f7a')}</mesh>
          </group>
        )}
      </group>
    </group>
  );
};

// 月と太陽（空の奥を回る）
const SunMoon: React.FC<{dawn: number}> = ({dawn}) => {
  const moonY = interpolate(dawn, [0, 0.6], [9, -6], {extrapolateRight: 'clamp'});
  const sunY = interpolate(dawn, [0.3, 1], [-6, 7], {extrapolateLeft: 'clamp'});
  return (
    <group>
      <mesh position={[-14, moonY, -30]} userData={{lintSkip: true}}>
        <sphereGeometry args={[2.0, 32, 20]} />
        <meshBasicMaterial color="#fff8e8" />
      </mesh>
      <mesh position={[16, sunY, -32]} userData={{lintSkip: true}}>
        <sphereGeometry args={[2.6, 32, 20]} />
        <meshBasicMaterial color="#ffd27a" />
      </mesh>
    </group>
  );
};

// カメラ：ショットごとに始点→終点をゆっくり1方向に
type Shot = {from: number; pos: [number, number, number][]; look: [number, number, number][]; fov?: number};
const Cam: React.FC<{shot: Shot; k: number}> = ({shot, k}) => {
  const {camera} = useThree();
  const e = Easing.inOut(Easing.cubic)(THREE.MathUtils.clamp(k, 0, 1));
  const p = new THREE.Vector3(...shot.pos[0]).lerp(new THREE.Vector3(...shot.pos[1]), e);
  const l = new THREE.Vector3(...shot.look[0]).lerp(new THREE.Vector3(...shot.look[1]), e);
  camera.position.copy(p);
  camera.lookAt(l);
  (camera as THREE.PerspectiveCamera).fov = shot.fov ?? 38;
  camera.updateProjectionMatrix();
  return null;
};

// ---------- 2Dの重ね ----------
const Sub: React.FC<{text: string; k: number}> = ({text, k}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 70, textAlign: 'center', opacity: interpolate(k, [0, 0.06], [0, 1], {extrapolateRight: 'clamp'})}}>
    <span style={{display: 'inline-block', maxWidth: 1500, fontFamily: ZSANS, fontWeight: 900, fontSize: 52, color: '#fff', WebkitTextStroke: '10px #17121f', paintOrder: 'stroke fill', letterSpacing: 1, lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>{text}</span>
  </div>
);
const Chip: React.FC<{clock: string; tag?: string; tagOn: number}> = ({clock, tag, tagOn}) => (
  <div style={{position: 'absolute', left: 48, top: 40, display: 'flex', gap: 14, alignItems: 'center', fontFamily: ZSANS}}>
    <div style={{background: 'rgba(255,255,255,0.88)', borderRadius: 999, padding: '8px 22px', fontSize: 36, fontWeight: 800, color: '#3b2f5c', boxShadow: '0 4px 14px rgba(60,40,90,0.18)'}}>{clock}</div>
    {tag && tagOn > 0 && (
      <div style={{background: '#ffe3a3', borderRadius: 999, padding: '8px 20px', fontSize: 28, fontWeight: 800, color: '#6a4a00', opacity: tagOn}}>{tag}</div>
    )}
  </div>
);
// 「人間なら何年分」：めくれる暦。数字は「1年目〜」の目盛りだけで、断定の数は出さない
const Calendar: React.FC<{k: number; on: number}> = ({k, on}) => {
  if (on <= 0) return null;
  const n = Math.min(9, Math.floor(k * 10) + 1);
  return (
    <div style={{position: 'absolute', right: 70, top: 150, opacity: on, transform: `translateY(${(1 - on) * 20}px)`, fontFamily: ZSANS, textAlign: 'center'}}>
      <div style={{fontSize: 26, fontWeight: 700, color: '#3b2f5c', marginBottom: 8, background: 'rgba(255,255,255,0.75)', borderRadius: 12, padding: '4px 14px'}}>人間の研究者なら</div>
      <div style={{position: 'relative', width: 190, height: 170}}>
        {[2, 1, 0].map((j) => (
          <div key={j} style={{position: 'absolute', left: j * 6, top: j * 6, width: 170, height: 150, background: j ? '#f1e9ff' : '#fff', borderRadius: 18, boxShadow: '0 6px 18px rgba(60,40,90,0.2)'}} />
        ))}
        <div style={{position: 'absolute', left: 0, top: 0, width: 170, height: 150, borderRadius: 18, overflow: 'hidden'}}>
          <div style={{height: 36, background: '#ff8fa3'}} />
          <div style={{fontSize: 64, fontWeight: 900, color: '#3b2f5c', lineHeight: '110px'}}>{n}<span style={{fontSize: 30}}>年目</span></div>
        </div>
      </div>
    </div>
  );
};
const Label: React.FC<{text: string; sub: string; x: number; y: number; on: number}> = ({text, sub, x, y, on}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: on, transform: `translate(-50%, ${(1 - on) * 14}px)`, fontFamily: ZSANS, textAlign: 'center', background: 'rgba(255,255,255,0.9)', borderRadius: 16, padding: '8px 18px', boxShadow: '0 4px 14px rgba(60,40,90,0.18)'}}>
    <div style={{fontSize: 32, fontWeight: 800, color: '#3b2f5c'}}>{text}</div>
    <div style={{fontSize: 20, fontWeight: 600, color: '#7a6d99'}}>{sub}</div>
  </div>
);

// 字幕：1行を文（。）ごとに分け、文字数の割合で時間を割る。長い文は真ん中に近い「、」で2行にする
const wrap2 = (x: string) => {
  if ([...x].length <= 24) return x;
  const mid = x.length / 2;
  let best = -1;
  for (let i = 0; i < x.length; i++) if (x[i] === '、' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  return best > 0 ? x.slice(0, best + 1) + '\n' + x.slice(best + 1) : x;
};
const segOf = (ln: Line, t: number) => {
  const parts = ln.text.split(/(?<=。)/).filter((x) => x.trim());
  const tot = parts.reduce((a, b) => a + b.length, 0);
  let acc = ln.start;
  for (let i = 0; i < parts.length; i++) {
    const d = (ln.dur * parts[i].length) / tot;
    if (t < acc + d || i === parts.length - 1) return {text: wrap2(parts[i]), start: i === 0 ? ln.start : acc};
    acc += d;
  }
  return {text: ln.text, start: ln.start};
};

// 何百万人分を数で見せる札（数は出典の「数百万」に合わせて100万まで）
const Counter: React.FC<{t: number; a: number; b: number; off: number}> = ({t, a, b, off}) => {
  const on = interpolate(t, [a - 0.3, a, off - 0.3, off], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (on <= 0) return null;
  const k = Easing.in(Easing.cubic)(THREE.MathUtils.clamp((t - a) / (b - a), 0, 1));
  const n = Math.round(Math.pow(10, k * 6));
  return (
    <div style={{position: 'absolute', left: '50%', top: 60, transform: 'translateX(-50%)', opacity: on, fontFamily: ZSANS, textAlign: 'center', background: 'rgba(255,255,255,0.9)', borderRadius: 20, padding: '10px 30px', boxShadow: '0 4px 14px rgba(60,40,90,0.18)'}}>
      <div style={{fontSize: 24, fontWeight: 700, color: '#7a6d99'}}>AIの研究者 / AI researchers（予想）</div>
      <div style={{fontSize: 64, fontWeight: 900, color: '#3b2f5c', lineHeight: 1.1}}>{n.toLocaleString('en-US')}<span style={{fontSize: 30}}> 人分</span></div>
    </div>
  );
};
// 出典の札
const Source: React.FC<{on: number}> = ({on}) =>
  on <= 0 ? null : (
    <div style={{position: 'absolute', left: '50%', top: 60, transform: 'translateX(-50%)', opacity: on, fontFamily: ZSANS, background: 'rgba(255,255,255,0.92)', borderRadius: 16, padding: '12px 26px', boxShadow: '0 4px 14px rgba(60,40,90,0.18)', maxWidth: 1500}}>
      <div style={{fontSize: 22, fontWeight: 700, color: '#7a6d99'}}>出典 / Source</div>
      <div style={{fontSize: 30, fontWeight: 800, color: '#3b2f5c'}}>ダリオ・アモデイ（Anthropic CEO）のエッセイ</div>
      <div style={{fontSize: 26, fontWeight: 600, color: '#3b2f5c'}}>「Machines of Loving Grace」2024年10月：AIを数百万体同時に動かせるようになると予想</div>
    </div>
  );

// ---------- 本体 ----------
export const Fresh: React.FC<{lines: Line[]; total: number; lint?: boolean}> = ({lines, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const L = (i: number) => lines[i] ?? {start: 0, dur: 1, text: ''};
  const kOf = (i: number) => (t - L(i).start) / L(i).dur;
  let cur = 0;
  for (let i = 0; i < lines.length; i++) if (t >= L(i).start - 0.25) cur = i;
  const end = L(lines.length - 1).start + L(lines.length - 1).dur;
  // 時計：23:00 → 7:00（行1の頭から行6の頭まで）
  const night = THREE.MathUtils.clamp((t - L(0).start) / (L(5).start + 1.2 - L(0).start), 0, 1);
  const mins = Math.round(23 * 60 + night * 8 * 60) % (24 * 60);
  const clock = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(Math.floor(mins / 10) * 10 % 60).padStart(2, '0')}`;
  const dawn = THREE.MathUtils.clamp((t - (L(5).start - 1.5)) / 3.5, 0, 1);
  const houseWin = dawn > 0 ? 1 - dawn * 0.6 : interpolate(t, [L(0).start + 0.3, L(1).start], [1, 0.5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lightsOff = THREE.MathUtils.clamp((kOf(2) - 0.35) / 0.55, 0, 1);
  const grow = THREE.MathUtils.clamp((kOf(3) - 0.06) / 0.46, 0, 1) + (cur > 3 ? 1 : 0);
  const papersOn = interpolate(t, [L(4).start - 0.2, L(4).start + 0.6, L(5).start + 0.5, L(5).start + 1.5], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const stack = THREE.MathUtils.clamp((t - L(4).start) / (L(4).dur + 0.6), 0, 1);
  const findA = (t - (L(5).start + L(5).dur * 0.28)) / 0.6;
  const findB = (t - (L(5).start + L(5).dur * 0.52)) / 0.6;

  // ショット（行ごと。長い行は途中で1回切り替え）
  const H: [number, number, number] = [-2.6, 1.0, 1.2];
  const shots: Shot[] = [
    {from: 0, pos: [[0.6, 2.4, 10.5], [0.0, 2.2, 9.4]], look: [[-2.3, 1.4, 1.4], [-2.4, 1.4, 1.4]], fov: 34}, // 0 家の窓に寄る
    {from: L(1).start - 0.2, pos: [[4.5, 6.5, 15], [2.5, 7.5, 17]], look: [[0, 0.5, 0], [0, 0.3, 0]], fov: 40}, // 1 島全体へ
    {from: L(2).start - 0.2, pos: [[2.2, 2.4, 7.4], [2.0, 2.1, 6.4]], look: [[2.4, 1.2, -1.2], [2.3, 1.1, -1.3]], fov: 36}, // 2 研究所の窓
    {from: L(3).start - 0.2, pos: [[-1.2, 1.0, -9.2], [-2.4, 2.6, -10.2]], look: [[0.6, 0.4, -3.0], [0.6, 0.3, -2.6]], fov: 40}, // 3 研究者が生える
    {from: L(3).start + L(3).dur * 0.55, pos: [[0.5, 13, 10.5], [0.5, 15, 12.5]], look: [[0.3, 0, -2.4], [0.3, 0, -2.4]], fov: 40}, // 3b 上から何万人分
    {from: L(4).start - 0.2, pos: [[7.5, 5.0, 4.5], [6.5, 5.8, 6.0]], look: [[1.0, 1.6, -2.0], [1.0, 1.8, -2.0]], fov: 40}, // 4 紙が屋上へ
    {from: L(5).start - 0.2, pos: [[0.4, 2.4, 8.2], [0.0, 2.2, 7.5]], look: [[-1.7, 1.05, 3.0], [-1.7, 1.05, 3.0]], fov: 28}, // 5 朝の机
    {from: L(6).start - 0.2, pos: [[-10, 4, 11], [5, 6.5, 15]], look: [[0, 1.2, 0], [0, 1.6, 0]], fov: 38}, // 6 朝の島
    {from: L(7).start - 0.2, pos: [[0, 3, 26], [0, 3.5, 30]], look: [[0, 0, 0], [0, 0, 0]], fov: 34}, // 7 遠く
  ];
  let si = 0;
  for (let i = 0; i < shots.length; i++) if (t >= shots[i].from) si = i;
  const sEnd = si + 1 < shots.length ? shots[si + 1].from : total / FPS;
  const sk = (t - shots[si].from) / Math.max(0.5, sEnd - shots[si].from);
  void H;

  const amb = mix('#c8b8f0', '#fff1e0', dawn);
  const tag = cur <= 1 || (cur >= 3 && cur <= 6) ? '予測 / Forecast' : undefined;
  const tagOn = tag ? (cur <= 1 ? 1 : interpolate(t, [L(3).start, L(3).start + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) : 0;

  return (
    <AbsoluteFill style={{background: '#c9b8ec'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 38, near: 0.1, far: 200, position: [0, 4, 14]}}>
        <Cam shot={shots[si]} k={sk} />
        <Sky dawn={dawn} />
        <fog attach="fog" args={[mix('#d9c6ef', '#ffe6cf', dawn), 28, 70]} />
        <hemisphereLight args={[amb, mix('#8b7bb8', '#e6c9a8', dawn), 1.25]} />
        <directionalLight position={[-6, 10, 8]} intensity={0.55 + dawn * 0.7} color={mix('#e9dcff', '#fff0d6', dawn)} />
        <ambientLight intensity={0.25} />
        <SunMoon dawn={dawn} />
        <Cloud p={[-11, 3, -12]} s={1.6} color={mix('#f3e6ff', '#ffffff', dawn)} />
        <Cloud p={[12, 1, -10]} s={1.3} color={mix('#f3e6ff', '#ffffff', dawn)} />
        <Cloud p={[-9, -4, 4]} s={1.1} color={mix('#f3e6ff', '#ffffff', dawn)} />
        {/* 島 */}
        <mesh geometry={useMemo(islandGeo, [])} position={[0, 0, 0]}>{clay(mix('#a9d98f', '#b7e59a', dawn))}</mesh>
        <mesh position={[0, -0.36, 0]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[7.05, 6.6, 0.5, 96]} />
          {clay('#c99a7a')}
        </mesh>
        {/* 小道 */}
        <mesh position={[-1.2, 0.006, 2.6]} rotation={[-Math.PI / 2, 0, 0.5]} userData={{lintSkip: true}}>
          <circleGeometry args={[1.0, 32]} />
          {clay('#f2dcb8')}
        </mesh>
        <House win={houseWin} dawn={dawn} />
        <Lab lightsOff={lightsOff} stack={stack} />
        <Tree p={[-4.8, -1.8]} s={1.1} />
        <Tree p={[-0.4, -3.0]} s={0.85} c="#7cc8a0" />
        <Tree p={[4.6, 2.8]} s={0.95} c="#a6d97a" />
        <Tree p={[0.9, 4.4]} s={0.7} c="#8fd18a" />
        <Pods grow={Math.min(1, grow)} t={t} dawn={dawn} lift={THREE.MathUtils.clamp((t - L(6).start) / (L(6).dur + 2), 0, 1)} />
        <Papers k={t / 4} on={papersOn} />
        <Finds a={findA} b={findB} />
        {lint ? <SceneLint s={f} tag={'3D 島'} /> : null}
      </ThreeCanvas>
      <Chip clock={clock} tag={tag} tagOn={tagOn} />
      <Calendar k={THREE.MathUtils.clamp((t - L(4).start - 0.4) / (L(4).dur), 0, 1)} on={interpolate(t, [L(4).start, L(4).start + 0.4, L(5).start - 0.3, L(5).start], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      <Counter t={t} a={L(3).start + 0.6} b={L(3).start + L(3).dur * 0.5} off={L(4).start} />
      <Source on={interpolate(t, [L(3).start + L(3).dur * 0.5, L(3).start + L(3).dur * 0.5 + 0.4, L(4).start - 0.3, L(4).start], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      <Label text="新しい薬の候補" sub="Drug candidate" x={width * 0.36} y={height * 0.3} on={THREE.MathUtils.clamp(findA * 1.2 - 0.4, 0, 1) * (cur === 5 ? 1 : 0)} />
      <Label text="電池の新しい材料" sub="Battery material" x={width * 0.64} y={height * 0.3} on={THREE.MathUtils.clamp(findB * 1.2 - 0.4, 0, 1) * (cur === 5 ? 1 : 0)} />
      {t < end + 0.4 && (() => { const sg = segOf(L(cur), t); return <Sub text={sg.text} k={t - sg.start + 0.25} />; })()}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`fresh/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="fresh/bgm.m4a" />
    </AbsoluteFill>
  );
};
