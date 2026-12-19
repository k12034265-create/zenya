// 代表の静止画3枚（コマ0=資料庫の全景／1=研究者の作業机／2=候補を選ぶ場面）。映像はまだ作らない。
import React, {useCallback} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {Mug, PaperStack, DeskLamp, OpenNotebook, Plant} from '../../RoomKit';
import {Cam, V3} from '../wx/WX';
import {
  PS, BENCH_H, Floor, Stacks, Bottles, HangSign, hangTex, Gate, Ceiling, Bench, Dish, TubeRack, rackTex, Microscope, MolModel, NextStand, Easel, recordTex, growthTex, h1, STACK,
} from './Art';

const Aka: React.FC<{at: V3; s: number; power?: number}> = ({at, s, power = 1}) => (
  <group position={at}>
    <AiNet2 f={40} s={s} col="#2f6dff" power={power} />
    <mesh userData={{lintSkip: true}}>
      <sphereGeometry args={[s * 1.25, 32, 24]} />
      <meshBasicMaterial color="#6fa0ff" transparent opacity={0.18} depthWrite={false} toneMapped={false} />
    </mesh>
    <pointLight intensity={2.2} distance={5} color="#8fb8ff" />
  </group>
);

// 机の上の画面（モニター）
const Monitor: React.FC<{at: V3; rotY?: number; tex: THREE.Texture}> = ({at, rotY = 0, tex}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <mesh position={[0, 0.02, 0]}>
      <boxGeometry args={[0.16, 0.02, 0.1]} />
      <meshStandardMaterial color="#2b3d48" />
    </mesh>
    <mesh position={[0, 0.12, -0.01]}>
      <boxGeometry args={[0.03, 0.2, 0.02]} />
      <meshStandardMaterial color="#2b3d48" />
    </mesh>
    <mesh position={[0, 0.3, 0]}>
      <boxGeometry args={[0.52, 0.34, 0.025]} />
      <meshStandardMaterial color="#2b3d48" roughness={0.5} />
    </mesh>
    <mesh position={[0, 0.3, 0.0131]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.48, 0.3]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  </group>
);

// 研究者の実験の一角（通路の手前、左寄り）
const LabCorner: React.FC<{shot: number}> = ({shot}) => {
  const clear = shot === 2;
  return (
    <group>
      {/* 主の実験台（通路に直角、左手前） */}
      <Bench at={[-2.4, 0, 1.3]} w={2.4} d={0.85} />
      <group position={[-2.4, BENCH_H, 1.3]}>
        <Microscope at={[-0.62, 0, -0.08]} rotY={Math.PI + 0.3} />
        <TubeRack at={[-0.22, 0, 0.14]} label={rackTex()} tested={shot === 0 ? 0 : shot === 1 ? 0.35 : 1} />
        {/* 菌の皿：試した物の多くは菌が残る。同じ骨組みの物だけ菌が消える */}
        {Array.from({length: 8}, (_, i) => {
          const x = 0.15 + (i % 4) * 0.19;
          const z = -0.12 + Math.floor(i / 4) * 0.2;
          const win = clear && (i === 2 || i === 5);
          return <Dish key={i} at={[x, 0, z]} seed={i + 3} clear={win ? 1 : 0} />;
        })}
        <Monitor at={[0.92, 0, -0.22]} rotY={-0.35} tex={growthTex()} />
        <OpenNotebook at={[-0.55, 0, -0.22]} rotY={Math.PI + 0.15} />
        <Mug at={[1.08, 0, 0.22]} color="#81b29a" />
        <DeskLamp at={[-1.05, 0, -0.3]} rotY={-2.2} on />
        {shot === 2 && (
          <group position={[0.35, 0, 0.27]}>
            <mesh position={[0, 0.008, 0]}>
              <cylinderGeometry args={[0.07, 0.07, 0.016, 24]} />
              <meshStandardMaterial color="#c9a25a" metalness={0.5} roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.006, 0.006, 0.18, 8]} />
              <meshStandardMaterial color="#9aa6ad" metalness={0.5} />
            </mesh>
            <MolModel at={[0, 0.24, 0]} s={0.36} glow={clear ? 1 : 0.0} />
          </group>
        )}
        {clear && <Easel at={[-0.95, 0, 0.1]} rotY={0.3} tex={recordTex()} w={0.62} />}
      </group>
      {/* 壁ぎわの書類の棚と台車 */}
      <Bench at={[-4.3, 0, -0.2]} w={1.4} d={0.7} rotY={Math.PI / 2} />
      <group position={[-4.3, BENCH_H, -0.2]}>
        <PaperStack at={[0, 0, 0.3]} n={18} />
        <PaperStack at={[0.05, 0, -0.1]} n={10} seed={3} />
        <Plant at={[0, 0, -0.5]} s={0.9} seed={2} />
      </group>
      {/* 次の実験台（右手前、光の輪） */}
      {shot !== 1 && <NextStand at={[-0.85, 0, 1.0]} lit={clear ? 1 : 0.25} />}
      {clear && (
        <group position={[-0.7, 0.76, 1.08]}>
          <mesh position={[0, 0.03, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.06, 20]} />
            <meshStandardMaterial color="#e7eef0" />
          </mesh>

        </group>
      )}
    </group>
  );
};

export const MEDS: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const shot = Math.min(2, f);

  // 点数の光：アカツキのいる所から波のように広がり、有望な小瓶だけが光る（全体のごく一部）
  const glow = useCallback(
    (b: {p: V3; k: number}) => {
      if (shot === 1) return 0;
      const pick = h1(b.k * 1.7 + 5) < (shot === 0 ? 0.025 : 0.012);
      if (!pick) return 0;
      if (shot === 2) return b.p[2] > -16 ? 1 : 0.5;
      const d = Math.hypot(b.p[0] - 0, b.p[2] + 10);
      return d < 15 ? 0.9 : 0;
    },
    [shot],
  );

  const cams: {pos: V3; look: V3; fov: number}[] = [
    {pos: [2.4, 4.6, 7.6], look: [-0.8, 1.75, -10], fov: 50},
    {pos: [-2.0, 1.45, 4.1], look: [-2.75, 0.95, 0.8], fov: 40},
    {pos: [0.35, 1.62, 3.5], look: [-1.15, 0.82, 0.95], fov: 46},
  ];
  const {pos, look, fov} = cams[shot];

  return (
    <AbsoluteFill style={{background: '#16242f'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.05, far: 200, position: [0, 3, 8]}}>
        <Cam pos={pos} look={look} fov={fov} />
        <fog attach="fog" args={['#2c4352', shot === 0 ? 16 : 10, shot === 0 ? 70 : 46]} />
        <hemisphereLight args={['#dceaf2', '#4d5f66', shot === 2 ? 1.3 : 1.05]} />
        <directionalLight position={[-6, 10, 8]} intensity={shot === 2 ? 1.0 : 0.85} color={shot === 2 ? '#ffe6c4' : '#e6f0ff'} />
        <ambientLight intensity={0.32} />
        {Array.from({length: 5}, (_, i) => <pointLight key={'a' + i} position={[0, 4.3, -4 - i * 7]} intensity={2.2} distance={9} color="#ffe9c4" />)}
        {/* 実験の一角の暖かい灯り */}
        <pointLight position={[-2.2, 2.6, 2.0]} intensity={shot === 2 ? 4.5 : 3} distance={7} color="#ffe2b8" />
        {shot === 2 && <pointLight position={[-0.85, 2.4, 1.0]} intensity={3} distance={4} color="#ffd98f" />}
        {/* 奥の棚に一列ともる灯り（着地の希望） */}
        {shot === 2 &&
          Array.from({length: 6}, (_, i) => <pointLight key={i} position={[0, 4.2, -6 - i * 4.6]} intensity={1.6} distance={6} color="#ffd98f" />)}

        <Floor />
        <Stacks />
        <Bottles glow={glow} dim={shot === 0 ? 0.8 : 1} />
        <Gate z={-3.9} />
        <Ceiling warm={shot === 2 ? 1 : 0} />
        {/* 大きな数字の看板（世界の中に吊るす） */}
        {shot === 0 && <HangSign at={[0, 4.9, -11]} w={4.4} tex={hangTex('12,076,365', '点数をつけた化合物の数', 'all')} />}
        {shot === 0 && <HangSign at={[0, 4.6, -24]} w={3.2} tex={hangTex('39,312', 'まず学んだ実験の記録', 'learn')} />}

        <LabCorner shot={shot} />

        {/* 研究者と同僚 */}
        {shot === 0 && <Person2 at={[-2.2, 0, 0.55]} rotY={Math.PI * 0.85} s={PS} pose="lookUp" outfit="labcoat" hairStyle="bob" hair="#2e2622" glasses="square" face="awe" t={2} />}
        {shot === 1 && <Person2 at={[-3.1, 0, 0.7]} rotY={0.1} s={PS} pose="microscope" outfit="labcoat" hairStyle="bob" hair="#2e2622" glasses="square" face="worried" t={2} />}
        {shot === 2 && <Person2 at={[-0.3, 0, 0.72]} rotY={-0.95} s={PS} pose="operate" outfit="labcoat" hairStyle="bob" hair="#2e2622" glasses="square" face="determined" t={2} holdR="tube" gripR="hold" gripL="relax" />}
        {shot === 0 && <Person2 at={[-3.75, 0, -0.2]} rotY={-Math.PI / 2} s={PS} pose="clipboard" outfit="labcoat" hairStyle="short" hair="#4a3a30" face="focus" t={2} />}

        {/* アカツキ */}
        {shot === 0 && <Aka at={[-0.4, 2.2, -8.0]} s={0.5} />}
        {shot === 1 && <Aka at={[-1.75, 1.6, 0.75]} s={0.24} />}
        {shot === 2 && <Aka at={[-1.25, 1.62, 0.75]} s={0.22} />}
        {/* 点数の波の輪（全景のみ） */}
        {shot === 0 &&
          [6, 10, 14].map((r, i) => (
            <mesh key={r} position={[0, 0.05, -10]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
              <ringGeometry args={[r, r + 0.12, 96]} />
              <meshBasicMaterial color="#8fc8ff" transparent opacity={0.55 - i * 0.12} toneMapped={false} depthWrite={false} />
            </mesh>
          ))}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
