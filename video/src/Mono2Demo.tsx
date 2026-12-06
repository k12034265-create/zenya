// 2色の図解キット 追加部品（MonoKit2）の見本。電卓・分子・議事堂・点の地球。各5秒、約20秒
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {MONO,MonoStage,MonoCam,ramp} from './MonoKit';
import {Calculator,MoleculeModel,GovBuilding,DotGlobe} from './MonoKit2';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30,SC=5;export const MONO2_DUR=4*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
const LABEL=['電卓（表示窓は灰色の棒）','分子（球と棒）','議事堂（ドーム付き・左右の棟）','点の地球（三日月の縁）'];
// 位置・注視点を、そのシーンの中でゆっくり動かす（同じ向きに進めるだけ）
const CAMS:[number[],number[],number[],number[],number][]=[
  [[1.6,1.7,2.9],[0.9,1.5,2.4],[0,0.15,0],[0,0.15,-0.1],36],
  [[5.0,2.6,6.0],[4.0,2.4,5.2],[0,1.0,0],[0,1.0,0],36],
  [[-4.6,2.4,8.8],[-1.0,2.2,8.0],[0,1.6,0],[0,1.6,0],34],
  [[0,2.1,8.6],[0.5,2.2,7.6],[0,2.0,0],[0,2.0,0],34],
];
const Scene:React.FC<{sc:number,L:number}>=({sc,L})=>{
  if(sc===0)return <Calculator lit={ramp(L,0.5,3)*8} redBar={7} press={ramp(L,0.8,1.0)-ramp(L,3.2,3.4)>0.5?14:-1} pressK={1} />;
  if(sc===1)return <MoleculeModel t={L} build={ramp(L,0.2,3.2)} hot={[0,5,8]} />;
  if(sc===2)return <GovBuilding dome wings accent={ramp(L,2,3.5)} lit={ramp(L,0.5,2.5)}/>;
  return <DotGlobe at={[0,2,0]} r={1.3} spin={L*0.18} marks={[[18,30]]} ring={ramp(L,1,3.5)}/>;};

export const Mono2Demo:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=only??Math.min(3,Math.floor(s/SC));const L=only!==undefined?2.5:s-sc*SC;
  const k=ramp(L,0,SC);const c=CAMS[sc];const pos=mix(c[0] as any,c[1] as any,k),look=mix(c[2] as any,c[3] as any,k);
  const cut=only!==undefined?0:[1,2,3].map(i=>1-Math.min(1,Math.abs(s-i*SC)/0.18)).reduce((a,b)=>Math.max(a,b),0);
  return <AbsoluteFill style={{background:MONO.BG}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,2,8],near:0.02,far:120}}>
      <MonoCam pos={pos} look={look} fov={c[4]}/>
      <MonoStage size={40} fogNear={14} fogFar={40}><Scene sc={sc} L={L}/></MonoStage>
      {LINT&&<SceneLint s={s} tag={'3D'}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:MONO.BG,opacity:cut}}/>
    <TextRoot>
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(24,30,40,0.85)',fontFamily:SANS,fontWeight:700,fontSize:30,color:MONO.LIGHT,whiteSpace:'nowrap'}}>部品の見本：{LABEL[sc]}</div>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
  </AbsoluteFill>;};
export const RootMono2=()=>(<>
  {[0,1,2,3].map(i=><Composition key={i} id={`Mono2Close${i}`} component={Mono2Demo} defaultProps={{only:i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="Mono2Demo" component={Mono2Demo} durationInFrames={MONO2_DUR} fps={30} width={1920} height={1080}/>
</>);
