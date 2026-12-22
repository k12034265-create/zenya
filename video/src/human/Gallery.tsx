// HumanA の見本帳：髪型・姿勢・表情・座る・滑る・軽い版を1画面に並べて確かめる
import React from 'react';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ACTS, ActName} from './acts';
import {makePlan, scaleStair, sitAt, slideDown, standAt, treadsOf} from './footplan';
import {BODY_A, HEIGHT_A, HumanA, HumanProps} from './HumanA';
import {Person2, PPL} from '../Person2';
import {BOYS, FaceName, HairStyle, Look, SKIRTS} from './looks';

export type Page = 'looks' | 'acts' | 'faces' | 'sit' | 'slide' | 'lite' | 'stones' | 'flat' | 'compare' | 'boys' | 'boysBack' | 'boysSit' | 'boysFlat' | 'skirt' | 'skirtSit' | 'skirtStairs' | 'skirtFlat' | 'skirtSlide';
type Item = {at: [number, number, number]; rot?: number} & HumanProps;
export const LOOKS: Partial<Look>[] = [
  {hairStyle: 'short', top: '#e8e4da', bottom: '#4d6f9c'},
  {hairStyle: 'bob', hair: '#5a3a28', top: '#7fae8e', bottom: '#d8c7a4', shoe: '#6b4a3a', teen: true, sleeve: 'long'},
  {hairStyle: 'long', hair: '#1f1a1c', top: '#d98a6a', bottom: '#3f4a63', teen: true, sleeve: 'long', hood: true},
  {hairStyle: 'pony', hair: '#7a4f2f', top: '#e2b85a', bottom: '#5b6f86', teen: true},
  {hairStyle: 'curly', hair: '#33241c', skin: '#b97f5c', top: '#6f8fbf', bottom: '#4a4541', sleeve: 'long', hood: true, teen: true},
];
const hairs: HairStyle[] = ['short', 'bob', 'long', 'pony', 'curly'];
// 段は場面の寸法（子どもの身長 1.47m）で書く。大きな石の間には低い踏み段を足す
const STONES = {rise: 0, run: 0, n: 0, steps: [{rise: 0.225, run: 1.6}, {rise: 0.225, run: 0.45}, {rise: 0.225, run: 1.6}, {rise: 0.225, run: 0.45}, {rise: 0.225, run: 1.6}]};
const HW = {rise: 0.21, run: 0.475, n: 14}, K = 1.47 / HEIGHT_A;
const stonesPlan = makePlan(scaleStair({...STONES, dir: 1}, K), BODY_A, {from: 1, to: 5, step: 0.56});
const slideSt = scaleStair({...HW, dir: -1}, K), slide = slideDown(slideSt, BODY_A, 4, 10);
const upSt = scaleStair({...HW, dir: 1}, K), skirtPlan = makePlan(upSt, BODY_A, {from: 1, to: 7, step: 0.56});
const flat = makePlan(HW as any, BODY_A, {walk: 6, stride: 0.45, step: 0.5});

const items = (page: Page, t: number): Item[] => {
  const st = standAt(BODY_A)(t);
  if (page === 'looks') return LOOKS.flatMap((look, i) => [{at: [(i - 2) * 0.95, 0, 0], rot: 0.35, pose: st, t, look, seed: i}, {at: [(i - 2) * 0.95 + 0.45, 0, -1.2], rot: Math.PI - 0.5, pose: st, t, look, seed: i}] as Item[]);
  if (page === 'boys' || page === 'boysBack') return BOYS.map((look, i) => ({at: [(i - 2.5) * 0.92, 0, 0], rot: page === 'boys' ? 0.25 : Math.PI - 0.5, pose: st, t, look, seed: i} as Item));
  if (page === 'boysSit') return [0, 5, 2].map((n, i) => ({at: [(i - 1) * 1.3, 0.42, 0], rot: 0.6, pose: sitAt(BODY_A, 0.42)(t), t, look: BOYS[n], act: i === 1 ? 'readBook' : undefined} as Item));
  if (page === 'boysFlat') return [0, 5].map((n, i) => ({at: [i * -1.4, 0, i ? -2.2 : -3.4], pose: flat.at(t), t, look: BOYS[n]} as Item));
  if (page === 'skirt') return SKIRTS.flatMap((look, i) => [{at: [(i - 1.5) * 1.15, 0, 0], rot: 0.3, pose: st, t, look, seed: i}, {at: [(i - 1.5) * 1.15 + 0.55, 0, -1.2], rot: Math.PI - 0.6, pose: st, t, look, seed: i}] as Item[]);
  if (page === 'skirtSit') return [{at: [-1, 0.9, 0], rot: 0.7, pose: sitAt(BODY_A)(t), t, look: SKIRTS[0]}, {at: [1, 0.42, 0], rot: 0.7, pose: sitAt(BODY_A, 0.42)(t), t, look: SKIRTS[1], act: 'readBook'}];
  if (page === 'skirtStairs') return [{at: [0, 0, 0], pose: skirtPlan.at(t), t, look: SKIRTS[1]}];
  if (page === 'skirtFlat') return [{at: [0, 0, -3], pose: flat.at(t), t, look: SKIRTS[0]}];
  if (page === 'skirtSlide') return [{at: [0, 0, 0], pose: slide(t - 0.4), t, look: SKIRTS[2], face: 'surprise'}];
  if (page === 'compare') return LOOKS.slice(0, 3).map((look, i) => ({at: [0.35 + i * 0.8, 0, 0], rot: -0.25, pose: st, t, look: {...look, skin: '#f2d3b8'}, seed: i} as Item));
  if (page === 'acts') return (Object.keys(ACTS) as ActName[]).map((act, i) => ({at: [((i % 5) - 2) * 1.0 + (i > 4 ? 0.5 : 0), i > 4 ? 0 : 1.95, 0], rot: 0.45, pose: st, t, act, k: 1, look: LOOKS[i % 5], face: act === 'celebrate' ? 'happy' : act === 'headHold' ? 'worry' : 'focus'} as Item));
  if (page === 'faces') return (['smile', 'happy', 'focus', 'worry', 'surprise'] as FaceName[]).map((face, i) => ({at: [(i - 2) * 0.68, -1.25, 0], pose: st, t, face, look: {...LOOKS[i], hairStyle: hairs[i]}} as Item));
  if (page === 'sit') return [{at: [-1, 0.9, 0], rot: 0.7, pose: sitAt(BODY_A)(t), t, look: LOOKS[1]}, {at: [1, 0.42, 0], rot: 0.7, pose: sitAt(BODY_A, 0.42)(t), t, look: LOOKS[4], act: 'readBook'}];
  if (page === 'slide') return [{at: [0, 0, 0], pose: slide(t - 0.4), t, look: LOOKS[3], face: 'surprise'}];
  if (page === 'stones') return [{at: [0, 0, 0], pose: stonesPlan.at(t), t, look: LOOKS[1]}];
  if (page === 'flat') return [{at: [0, 0, -3], pose: flat.at(t), t, look: LOOKS[2]}];
  return Array.from({length: 16}, (_, i) => ({at: [((i % 8) - 3.5) * 0.8, 0, i > 7 ? -1 : 0], rot: 0.6, pose: standAt(BODY_A)(t + i), t, lite: true, look: LOOKS[i % 5], seed: i} as Item));
};
const Cam: React.FC<{page: Page}> = ({page}) => {
  const c = useThree((s) => s.camera), side = ['slide', 'stones', 'flat', 'boysFlat', 'skirtStairs', 'skirtFlat', 'skirtSlide'].includes(page);
  if (page === 'faces') {c.position.set(0, 0.1, 9.5); c.lookAt(0, 0.05, 0);}
  else if (page === 'acts') {c.position.set(0, 1.9, 11.5); c.lookAt(0, 1.85, 0);}
  else if (page === 'skirtStairs') {c.position.set(9, 2, 2.4); c.lookAt(0, 1.45, 2);}
  else if (side) {const z = page.endsWith('lide') ? 4.2 : page === 'stones' ? 3 : 0, y = page.endsWith('lide') ? 1.9 : page === 'stones' ? 1.3 : 0.9; c.position.set(page === 'stones' ? 12 : 10, y + 1, z - 1); c.lookAt(0, y, z);}
  else {c.position.set(0, 1.5, page.endsWith('it') ? 8 : 9.5); c.lookAt(0, 0.9, 0);}
  c.updateMatrixWorld(); return null;
};
const Steps: React.FC<{page: Page}> = ({page}) => {
  const st = page.endsWith('lide') ? slideSt : page === 'skirtStairs' ? upSt : scaleStair({...STONES, dir: 1}, K);
  return <>{treadsOf(st).map((q, i) => {const a = i ? q.at : q.at === -Infinity ? -2 : 0, w = i ? q.run : 2; return <mesh key={i} position={[0, q.y / 2 - 0.5, a + w / 2]} receiveShadow castShadow><boxGeometry args={[2, q.y + 1, w]} /><meshStandardMaterial color={i % 2 ? '#d9c4a3' : '#cfb893'} roughness={0.95} /></mesh>;})}</>;
};
export const Gallery: React.FC<{page: Page}> = ({page}) => {
  const f = useCurrentFrame(), {fps, width, height} = useVideoConfig(), t = f / fps;
  return (
    <AbsoluteFill>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: page === 'faces' ? 12 : 22, near: 0.1, far: 80}} gl={{antialias: true}}>
        <color attach="background" args={['#dfe7ea']} />
        <Cam page={page} />
        <hemisphereLight args={['#ffffff', '#c9b89c', 1.5]} />
        <directionalLight position={[4, 7, 6]} intensity={2.3} color="#fff3e0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.012} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} shadow-camera-far={24} />
        {page.endsWith('lide') || page === 'stones' || page === 'skirtStairs' ? <Steps page={page} /> : page !== 'acts' && page !== 'faces' && <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[40, 40]} /><meshStandardMaterial color="#cdd6da" roughness={1} /></mesh>}
        {page.endsWith('it') && (page === 'boysSit' ? [[-1.3, 0.42], [0, 0.42], [1.3, 0.42]] : [[-1, 0.9], [1, 0.42]]).map(([x, h]) => <mesh key={x} position={[x, h / 2, 0]} castShadow receiveShadow><boxGeometry args={[0.5, h, 0.5]} /><meshStandardMaterial color="#cfb893" /></mesh>)}
        {page === 'compare' && (['short', 'bob', 'long'] as const).map((h, i) => <Person2 key={h} at={[-2 + i * 0.8, 0, 0]} rotY={0.25} s={2.4} t={t} hairStyle={h} hair={LOOKS[i].hair ?? PPL.HAIR[0]} top={LOOKS[i].top} outfit={i ? 'sweater' : 'tee'} pants={LOOKS[i].bottom} />)}
        {items(page, t).map(({at, rot, ...p}, i) => <group key={i} position={at} rotation={[0, rot ?? 0, 0]}><HumanA {...p} /></group>)}
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
