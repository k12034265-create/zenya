// 2色の図解キット 追加部品 その2（MonoKit3）の見本。月と街並み・マグ・目覚まし時計・ピペット・小カード・光の帯・承認画面。各3秒、約21秒
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {MONO,MonoStage,MonoCam,ramp} from './MonoKit';
import {SkylineMoon,MonoMug,Nightstand,AlarmClock,NIGHT_TOP,Pipette,FloatingCards,LightBand,ApprovalPhone} from './MonoKit3';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30,SC=3;const N=7;export const MONO3_DUR=N*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
const LABEL=['月と街並み＋赤い光の帯','湯気つきマグ','ナイトテーブルと目覚まし時計','ピペット','小カードの群れ','（光の帯）空を横切る赤','承認ボタンのスマホ画面'];
// [始点位置, 終点位置, 始点注視, 終点注視, fov]
const CAMS:[number[],number[],number[],number[],number][]=[
  [[-6,2.2,6],[-2,2.4,6],[0,4,-14],[1,4,-14],38],
  [[0.5,0.7,0.9],[0.3,0.55,0.75],[0,0.22,0],[0,0.2,0],34],
  [[0.9,0.95,1.5],[0.6,0.9,1.2],[0,0.5,0],[0,0.55,0],34],
  [[0.6,0.5,0.9],[0.45,0.45,0.75],[0,0.28,0],[0,0.25,0],34],
  [[0,2,9],[0.8,2,7.8],[0,2,0],[0,2,0],36],
  [[-3,1.8,6],[0,2.2,6],[0,4.5,-10],[0,4.8,-10],38],
  [[0.8,0.9,1.6],[0.55,0.85,1.3],[0,0.42,0],[0,0.42,0],34],
];
const Scene:React.FC<{sc:number,L:number,t:number}>=({sc,L,t})=>{
  if(sc===0)return <><SkylineMoon at={[0,0,-14]} lit={0.22}/><LightBand t={t} k={ramp(L,0.2,2.6)} from={[-16,5,-10]} to={[16,3.4,-10]} bow={1.4}/></>;
  if(sc===1)return <><MonoMug t={t} steam={1}/></>;
  if(sc===2)return <><Nightstand drawer={0}/><AlarmClock at={[0.08,NIGHT_TOP,0]} rotY={0.2} hour={0.25} minute={ramp(L,0,3)*0.3} ring={ramp(L,1.6,1.8)} t={t}/></>;
  if(sc===3)return <Pipette drop={ramp(L,1,2.2)}/>;
  if(sc===4)return <FloatingCards t={t} pick={7} pickK={ramp(L,1,2.2)}/>;
  if(sc===5)return <><SkylineMoon at={[0,0,-14]} lit={0.15} moon={false}/><LightBand t={t} from={[-18,7,-12]} to={[18,5,-12]} bow={-1.6} width={0.3} k={ramp(L,0,2.5)}/></>;
  return <ApprovalPhone checks={ramp(L,0.2,2.0)*4} press={ramp(L,2.2,2.6)}/>;};

export const Mono3Demo:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=only??Math.min(N-1,Math.floor(s/SC));const L=only!==undefined?1.8:s-sc*SC;
  const k=ramp(L,0,SC);const c=CAMS[sc];const pos=mix(c[0],c[1],k),look=mix(c[2],c[3],k);
  const cut=only!==undefined?0:Array.from({length:N-1},(_,i)=>i+1).map(i=>1-Math.min(1,Math.abs(s-i*SC)/0.18)).reduce((a,b)=>Math.max(a,b),0);
  return <AbsoluteFill style={{background:MONO.BG}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,2,8],near:0.02,far:120}}>
      <MonoCam pos={pos} look={look} fov={c[4]}/>
      <MonoStage size={50} fogNear={16} fogFar={46}><Scene sc={sc} L={L} t={only!==undefined?3+L:s}/></MonoStage>
      {LINT&&<SceneLint s={s} tag={'3D'}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:MONO.BG,opacity:cut}}/>
    <TextRoot>
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(24,30,40,0.85)',fontFamily:SANS,fontWeight:700,fontSize:30,color:MONO.LIGHT,whiteSpace:'nowrap'}}>部品の見本：{LABEL[sc]}</div>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
  </AbsoluteFill>;};
export const RootMono3=()=>(<>
  {Array.from({length:N},(_,i)=><Composition key={i} id={`Mono3Close${i}`} component={Mono3Demo} defaultProps={{only:i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="Mono3Demo" component={Mono3Demo} durationInFrames={MONO3_DUR} fps={30} width={1920} height={1080}/>
</>);
