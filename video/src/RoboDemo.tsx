// ロボットの部品キット（RoboKit）の見本：並べた静止画（正面・横）
import React from 'react';
import {AbsoluteFill,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam} from './SoftKit';
import {Humanoid,HelperBot,RoboDog,PebbleBot} from './RoboKit';
import {Person,TOWN} from './TownKit';
import {PERSON_S} from './LifeKit';
const V:{[k:string]:{pos:number[],look:number[]}}={front:{pos:[0,1.1,3.4],look:[0,0.6,0]},side:{pos:[4.2,1.2,0.3],look:[0,0.7,0]},three:{pos:[2.6,1.6,3.4],look:[0,0.65,0]}};
export const RoboStill:React.FC<{v:string}>=({v})=>{const c=V[v];const sd=v==='side';const P=(x:number)=>(sd?[0,0,-x]:[x,0,0]);
  return <AbsoluteFill style={{background:SOFT.SKY}}><ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
    <SoftCam pos={c.pos} look={c.look} fov={40}/><SoftStage>
      <Person at={P(-1.6)} s={PERSON_S} cloth={TOWN.CLOTH[1]}/>
      <Humanoid at={P(-0.85)} wave={0.6}/>
      <HelperBot at={P(0.05)} t={1}/>
      <RoboDog at={P(0.95)} rotY={-0.4} walk={1}/>
      <PebbleBot at={P(1.6)} look={-0.3}/>
    </SoftStage></ThreeCanvas></AbsoluteFill>;};
export const RootRobo=()=>(<>{Object.keys(V).map(v=><Composition key={v} id={`Robo-${v}`} component={RoboStill} defaultProps={{v}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}</>);
