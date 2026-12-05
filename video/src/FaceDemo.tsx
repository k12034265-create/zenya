// 人の顔の案を並べて比べる見本（近く・ふつうの距離）
import React from 'react';
import {AbsoluteFill,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam} from './SoftKit';
import {Person,TOWN,FaceKind} from './TownKit';
import {PERSON_S} from './LifeKit';
import {TextRoot} from './TextFit';
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const K:FaceKind[]=['none','dot','smile','cheek','happy','anime','nose'];
const NAME=['今（顔なし）','A 点の目','B 点の目＋口','C ほっぺ','D にっこり','E まゆと光る目','F 目と鼻'];
const GAP=0.62;
const X=(i:number)=>(i-(K.length-1)/2)*GAP;
const V:{[k:string]:{pos:number[],look:number[],fov:number}}={
  near:{pos:[0,1.45,3.1],look:[0,1.35,0],fov:46},
  far:{pos:[1.5,2.3,6.8],look:[0,0.9,0],fov:40},
};
export const FaceDemo:React.FC<{v:string}>=({v})=>{const c=V[v];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
      <SoftStage>{K.map((k,i)=><Person key={i} at={[X(i),0,0]} rotY={v==='far'?0.15:0} s={PERSON_S} face={k} cloth={TOWN.CLOTH[i%TOWN.CLOTH.length]} skin={TOWN.SKIN[i%TOWN.SKIN.length]} hair={TOWN.HAIR[i%TOWN.HAIR.length]} kid={false}/>)}</SoftStage>
    </ThreeCanvas>
    <TextRoot>{v==='near'&&K.map((_,i)=><div key={i} style={{position:'absolute',left:`${50+(i-3)*13.3}%`,top:'86%',transform:'translateX(-50%)',padding:'4px 10px',borderRadius:6,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:700,fontSize:24,color:SOFT.INK,whiteSpace:'nowrap'}}>{NAME[i]}</div>)}
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK}}>{v==='near'?'顔の案（近く）':'顔の案（ふつうの距離・左から同じ順）'}</div></TextRoot>
  </AbsoluteFill>;};
export const RootFace=()=>(<>
  <Composition id="FaceNear" component={FaceDemo} defaultProps={{v:'near'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="FaceFar" component={FaceDemo} defaultProps={{v:'far'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
</>);
