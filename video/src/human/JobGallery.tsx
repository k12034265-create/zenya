// 職業の見本帳。Jobs-0〜4＝6人ずつ（正面）、-v＝2人目の見本、-back＝後ろ、-walk＝歩き、-sit＝座り、Job-名前＝1人を大きく
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {makePlan, sitAt, standAt} from './footplan';
import {BODY_A} from './HumanA';
import {JOB_NAMES, JOBS, JobName, Worker} from './jobs';

export type JobPage = {zoom?: boolean; idle?: boolean; row?: number; mode?: 'front' | 'back' | 'walk' | 'sit' | 'side'; v?: 0 | 1; job?: JobName; ry?: number; lite?: boolean};
const plan = makePlan({rise: 0, run: 1, n: 1, dir: 1} as any, BODY_A, {walk: 6, stride: 0.42, step: 0.5});
const Cam: React.FC<{p: [number, number, number]; to: [number, number, number]}> = ({p, to}) => {const c = useThree((s) => s.camera); c.position.set(...p); c.lookAt(...to); c.updateMatrixWorld(); return null;};
export const JobGallery: React.FC<JobPage> = ({zoom, idle, row = 0, mode = 'front', v = 0, job, ry, lite}) => {
  const f = useCurrentFrame(), {fps, width, height} = useVideoConfig(), t = f / fps, list = job ? [job] : JOB_NAMES.slice(row * 6, row * 6 + 6);
  const sit = mode === 'sit', walk = mode === 'walk', y = sit ? 0.42 : 0;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 20, near: 0.1, far: 80}} gl={{antialias: true}}>
        <color attach="background" args={['#bfe0ea']} />
        <Cam p={zoom ? [0, 1.0, 3.4] : job ? [0, 1.15, 6.6] : [0, 1.35, 10.4]} to={[0, job ? 0.85 : 0.82, 0]} />
        <hemisphereLight args={['#ffffff', '#c9b0a8', 1.35]} />
        <directionalLight position={[4, 7, 6]} intensity={2.4} color="#fff3e0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-far={24} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#a9d3c4" roughness={1} /></mesh>
        {list.map((j, i) => {
          const x = (i - (list.length - 1) / 2) * 1.02, pose = walk ? plan.at(t + 0.6 + i * 0.13) : sit ? sitAt(BODY_A, y)(t) : standAt(BODY_A)(t), z = walk ? -pose.hip[2] : 0, r = ry ?? (mode === 'back' ? Math.PI - 0.45 : mode === 'side' ? Math.PI / 2 : walk ? 0.7 : 0.3);
          return (
            <group key={j} position={[x, 0, 0]} rotation={[0, r, 0]}>
              {sit && <mesh position={[0, y / 2, -0.02]} castShadow receiveShadow><boxGeometry args={[0.5, y, 0.42]} /><meshStandardMaterial color="#e8b98a" /></mesh>}
              <group position={[0, y, z]}><Worker job={j} v={v} pose={pose} t={t} seed={i} lite={lite} act={walk || idle ? null : undefined} /></group>
            </group>);
        })}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
export const JOB_PAGES: [string, JobPage][] = [
  ...[0, 1, 2, 3, 4].flatMap((row): [string, JobPage][] => [[`Jobs-${row}`, {row}], [`Jobs-${row}v`, {row, v: 1}], [`Jobs-${row}back`, {row, mode: 'back'}], [`Jobs-${row}side`, {row, mode: 'side'}], [`Jobs-${row}walk`, {row, mode: 'walk'}], [`Jobs-${row}sit`, {row, mode: 'sit'}]]),
  ...JOB_NAMES.flatMap((job): [string, JobPage][] => [[`Job-${job}`, {job}], [`JobZ-${job}`, {job, zoom: true}], [`JobI-${job}`, {job, zoom: true, idle: true, ry: 0}]]),
];
export {JOBS};
