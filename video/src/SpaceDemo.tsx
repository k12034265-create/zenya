// SpaceKit の見本：ラジオ・電波望遠鏡・電子レンジ・窓・留守番電話・星空・否定の小物
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Composition,registerRoot} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {MONO,MonoStage,MonoCam,ramp} from './MonoKit';
import {Nightstand,NIGHT_TOP} from './MonoKit3';
import {RadioSet,RadioDish,Microwave,WindowWall,AnswerPhone,StarField,Ufo,Siren,Megaphone,RedCross} from './SpaceKit';
const FPS=30,SC=3,N=7;
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['枕元のラジオ（ダイヤルと雑音の波）','電波望遠鏡の皿','電子レンジ（ドアが開く）','窓と朝の光','留守番電話','星空','否定の小物と赤い×'];
const CAMS:number[][][]=[
 [[0.5,0.78,0.95],[0.3,0.72,0.8],[0,0.66,0],[0,0.64,0]],
 [[2.2,1.1,2.6],[1.8,1.0,2.4],[0,0.6,0],[0,0.6,0]],
 [[0.7,0.45,1.0],[0.5,0.4,0.85],[0,0.15,0],[0,0.15,0]],
 [[0,1.5,4.2],[0,1.4,3.4],[0,1.35,0],[0,1.3,0]],
 [[0.5,0.3,0.7],[0.35,0.28,0.55],[0,0.07,0],[0,0.07,0]],
 [[0,2,6],[0,3,5],[0,10,-20],[0,14,-20]],
 [[0,1.2,5],[0.6,1.2,4.6],[0,0.5,0],[0,0.5,0]]];
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
const Scene:React.FC<{sc:number,L:number,t:number}>=({sc,L,t})=>{
  if(sc===0)return <><Nightstand/><RadioSet at={[0,NIGHT_TOP,0]} s={0.9} needle={0.62} wave={1} t={t} redFrom={0.45} redTo={0.55}/></>;
  if(sc===1)return <><RadioDish at={[0,0,0]} s={1.4} el={0.4+L*0.3} az={L*0.3}/></>;
  if(sc===2)return <Microwave open={ramp(L,0.8,1.6)*0.8} run={1-ramp(L,0.8,1.6)} t={t}/>;
  if(sc===3)return <WindowWall dawn={ramp(L,0,2.5)}/>;
  if(sc===4)return <AnswerPhone blink={1} t={t}/>;
  if(sc===5)return <StarField red={5} n={900}/>;
  return <><Ufo at={[-2,0.5,0]} s={1}/><Siren at={[0,0,0]} s={1.4}/><Megaphone at={[2,0,0]}/>
    {[-2,0,2].map((x,i)=><RedCross key={i} at={[x,0.8,1]} k={ramp(L,0.4+i*0.5,0.8+i*0.5)}/>)}</>;};
export const SpaceDemo:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=only??Math.min(N-1,Math.floor(s/SC));const L=only!==undefined?1.8:s-sc*SC;
  const k=ramp(L,0,SC);const c=CAMS[sc];
  return <AbsoluteFill style={{background:MONO.BG}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,2,8],near:0.02,far:200}}>
      <MonoCam pos={mix(c[0],c[1],k)} look={mix(c[2],c[3],k)} fov={34}/>
      <MonoStage size={60} fogNear={16} fogFar={60}><Scene sc={sc} L={L} t={only!==undefined?3+L:s}/></MonoStage>
    </ThreeCanvas>
    <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(24,30,40,0.85)',fontFamily:SANS,fontWeight:700,fontSize:30,color:MONO.LIGHT,whiteSpace:'nowrap'}}>部品の見本：{LABEL[sc]}</div>
  </AbsoluteFill>;};
export const RootSpace=()=>(<>
  {Array.from({length:N},(_,i)=><Composition key={i} id={`SpaceClose${i}`} component={SpaceDemo} defaultProps={{only:i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="SpaceDemo" component={SpaceDemo} durationInFrames={N*SC*FPS} fps={30} width={1920} height={1080}/></>);
