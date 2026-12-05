// 人の顔の案を並べて比べる見本（近く・ふつうの距離）
import React from 'react';
import {AbsoluteFill,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam} from './SoftKit';
import {Person,TOWN,FaceKind} from './TownKit';
import {PERSON_S,Sitter,Chair,CHAIR_SEAT} from './LifeKit';
import {TextRoot} from './TextFit';
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const K:FaceKind[]=['none','smile','happy','open','flat','wink'];
const NAME=['顔なし','目と口','にっこり','新：口をあけて笑う','新：まじめ','新：ウインク'];
const GAP=0.7;const NEARFOV=0;
const X=(i:number)=>(i-(K.length-1)/2)*GAP;
const V:{[k:string]:{pos:number[],look:number[],fov:number}}={
  near:{pos:[0,1.35,3.6],look:[0,1.25,0],fov:40},
  far:{pos:[1.5,2.3,6.8],look:[0,0.9,0],fov:40},
};
export const FaceDemo:React.FC<{v:string}>=({v})=>{const c=V[v];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
      <SoftStage>{K.map((k,i)=><Person key={i} at={[X(i),0,0]} rotY={v==='far'?0.15:0} s={PERSON_S} face={k} cloth={TOWN.CLOTH[i%TOWN.CLOTH.length]} skin={TOWN.SKIN[i%TOWN.SKIN.length]} hair={TOWN.HAIR[i%TOWN.HAIR.length]} kid={false}/>)}</SoftStage>
    </ThreeCanvas>
    <TextRoot>{v==='near'&&K.map((_,i)=><div key={i} style={{position:'absolute',left:`${50+(i-2.5)*15.0}%`,top:'84%',transform:'translateX(-50%)',padding:'4px 10px',borderRadius:6,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:700,fontSize:24,color:SOFT.INK,whiteSpace:'nowrap'}}>{NAME[i]}</div>)}
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK}}>{v==='near'?'顔の案（近く）':'顔の案（ふつうの距離・左から同じ順）'}</div></TextRoot>
  </AbsoluteFill>;};
export const FaceSit:React.FC<{side:boolean}>=({side})=><AbsoluteFill style={{background:SOFT.SKY}}><ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}><SoftCam pos={side?[3.2,1.1,0]:[0,1.1,3.2]} look={[0,0.7,0]} fov={40}/><SoftStage>{K.map((k,i)=><group key={i} position={side?[0,0,(i-1.5)*0.9]:[(i-1.5)*0.9,0,0]}><Chair at={[0,0,-0.05]}/><Sitter at={[0,CHAIR_SEAT,0]} face={k} cloth={TOWN.CLOTH[i+1]} skin={TOWN.SKIN[i%3]} hair={TOWN.HAIR[i]}/></group>)}</SoftStage></ThreeCanvas></AbsoluteFill>;
export const RootFace=()=>(<>
  <Composition id="FaceNear" component={FaceDemo} defaultProps={{v:'near'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="FaceFar" component={FaceDemo} defaultProps={{v:'far'}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="FaceSitFront" component={FaceSit} defaultProps={{side:false}} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="FaceSitSide" component={FaceSit} defaultProps={{side:true}} durationInFrames={1} fps={30} width={1920} height={1080}/>
</>);
