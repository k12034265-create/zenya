// これから作る回の3Dは、<ThreeCanvas> の代わりにこれを使う。影・艶パターン3・影の範囲・描き終わりの待ちが、書かなくても全部入る。
//   <LitCanvas path={(k) => ({p: [0, 3, 9 - k], l: [0, 1, 0], fov: 38})} k={k} sky={SKY_IRO.morn}>{場面}</LitCanvas>
// path はカットの間のカメラ（k＝0→1）。影を作る範囲を、カットの間ずっと同じにするために使う（コマごとに決めると影のふちが揺れる）。
import React from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useVideoConfig} from 'remotion';
import type {SkyC} from '../iro';
import {Lux, boxOf, useHold} from './Lux';
import type {Cam} from './Lux';

const SetCam: React.FC<{c: Cam}> = ({c}) => {
  const q = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  q.position.set(...c.p); q.up.set(0, 1, 0); q.lookAt(...c.l); if (c.roll) q.rotateZ(c.roll); q.fov = c.fov ?? 42; q.near = 0.8; q.far = 1500; q.updateProjectionMatrix(); q.updateMatrixWorld();
  return null;
};
export const LitCanvas: React.FC<{path: (k: number) => Cam; k?: number; sky?: SkyC; bg?: string; fog?: [string, number, number]; ready?: boolean; children: React.ReactNode}> = ({path, k = 0, sky, bg, fog, ready = true, children}) => {
  const {width, height} = useVideoConfig(), box = React.useMemo(() => boxOf(path, width / height), []), hold = useHold(true); // eslint-disable-line
  return (
    <ThreeCanvas linear={false} flat width={width} height={height} dpr={1} frameloop="never" shadows={{type: THREE.PCFShadowMap}} gl={{antialias: true, preserveDrawingBuffer: true}}>
      <SetCam c={path(k)} />{(bg || sky) && <color attach="background" args={[bg ?? sky!.mid]} />}{fog && <fog attach="fog" args={fog} />}
      {children}
      <Lux hold={hold} box={box} sky={sky} ready={ready} />
    </ThreeCanvas>
  );
};
export type {Cam};
