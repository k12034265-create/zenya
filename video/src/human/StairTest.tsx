// 階段テスト：8段の同じ階段・同じカメラ・同じ光で、人の作り方 A と B を比べる。装飾・字幕・BGMなし。
import React from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stair, makePlan} from './footplan';
import {BODY_A, HumanA} from './HumanA';
import {BODY_B, HumanB} from './HumanB';
import {probe} from './probe';

export const ST = {rise: 0.17, run: 0.3, n: 8};
export type P = {who: 'A' | 'B'; dir: 'up' | 'down'; probe?: boolean};
const plans = new Map<string, ReturnType<typeof makePlan>>();
export const planOf = (p: P) => {
  const k = p.who + p.dir;
  if (!plans.has(k)) plans.set(k, makePlan({...ST, dir: p.dir === 'up' ? 1 : -1} as Stair, p.who === 'A' ? BODY_A : BODY_B));
  return plans.get(k)!;
};

const W = 1.5, TOP = 1.6;
const mats = ['#d9c4a3', '#cfb893'].map((color) => new THREE.MeshStandardMaterial({color, roughness: 0.95}));
const floor = new THREE.MeshStandardMaterial({color: '#cdd6da', roughness: 1});
const Stairs = () => (
  <group>
    {Array.from({length: ST.n}, (_, i) => {
      const w = i === ST.n - 1 ? TOP : ST.run, h = (i + 1) * ST.rise;
      return <mesh key={i} position={[i * ST.run + w / 2, h / 2, 0]} material={mats[i % 2]} castShadow receiveShadow><boxGeometry args={[w, h, W]} /></mesh>;
    })}
    <mesh rotation={[-Math.PI / 2, 0, 0]} material={floor} receiveShadow><planeGeometry args={[40, 40]} /></mesh>
  </group>
);
const Cam = () => {
  const c = useThree((s) => s.camera);
  c.position.set(-0.55, 2.15, 8.6); c.lookAt(1.18, 1.44, 0); c.updateMatrixWorld();
  return null;
};
const Probe: React.FC<{p: P; f: number}> = ({p, f}) => {
  const scene = useThree((s) => s.scene);
  React.useEffect(() => {probe(scene, p, f);});
  return null;
};

export const StairTest: React.FC<P> = (p) => {
  const f = useCurrentFrame(), {fps, width, height} = useVideoConfig(), t = f / fps;
  const [, ready] = React.useState(0); // 読み込みが終わったら検査をもう一度
  const plan = planOf(p), pose = React.useMemo(() => plan.at(t), [plan, t]), up = p.dir === 'up';
  return (
    <AbsoluteFill style={{background: '#dfe7ea'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 21.5, near: 0.1, far: 80}} gl={{antialias: true}}>
        <color attach="background" args={['#dfe7ea']} /><fog attach="fog" args={['#dfe7ea', 11, 24]} />
        <Cam />
        <hemisphereLight args={['#ffffff', '#c9b89c', 1.5]} />
        <directionalLight position={[-3.2, 6.5, 5]} intensity={2.3} color="#fff3e0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-camera-left={-3.6} shadow-camera-right={3.6} shadow-camera-top={3.6} shadow-camera-bottom={-2.6} shadow-camera-near={1} shadow-camera-far={18} />
        <Stairs />
        <group position={[up ? 0 : (ST.n - 1) * ST.run, 0, 0.3]} rotation={[0, up ? Math.PI / 2 : -Math.PI / 2, 0]}>
          {p.who === 'A' ? <HumanA pose={pose} t={t} /> : <HumanB pose={pose} t={t} onReady={() => ready(1)} />}
        </group>
        {p.probe && <Probe p={p} f={f} />}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
