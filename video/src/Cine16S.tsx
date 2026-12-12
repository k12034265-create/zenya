// 16本目 ショート（縦1080×1920・約33秒）：本編の80歳の台所の場面から。最後は本編へ
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Sequence,Audio,staticFile,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,ramp} from './SoftKit';
import {TextRoot} from './TextFit';
import {Grain} from './LS';
import {World} from './Cine16F';
import {C16S_LINES as LN,C16S_TOTAL} from './c16sscript';
const FPS=30;export const C16S_DUR=Math.ceil(C16S_TOTAL*FPS);
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const RED='#ff6b5e';
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
type Sh={id:string,from:number,to:number,a:number[],b:number[],la:number[],lb:number[]};
const SH:Sh[]=[
 {id:'hbk',from:0,to:7.7,a:[0.9,1.7,4.6],b:[0.2,1.8,5.2],la:[0,1.0,0],lb:[0,1.1,0]},
 {id:'kitchenF',from:7.7,to:14.3,a:[0,1.6,3.4],b:[0,1.6,2.5],la:[0,1.4,0],lb:[0,1.4,0]},
 {id:'kitchenF2',from:14.3,to:22.1,a:[1.4,1.6,3.6],b:[0.6,1.6,2.9],la:[0,0.9,0],lb:[0,0.9,0]},
 {id:'kitchenF',from:22.1,to:28.3,a:[0,1.5,2.4],b:[0,1.5,1.9],la:[0,1.4,0],lb:[0,1.4,0]},
 {id:'walk0',from:28.3,to:C16S_TOTAL,a:[0,0,0],b:[0,0,0],la:[0,0,0],lb:[0,0,0]},
];
const BIG:React.CSSProperties={position:'absolute',left:0,right:0,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'14px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap'};
const subOf=(s:number)=>{for(const l of LN){if(s>=l.start&&s<l.start+l.dur+0.3){const parts=l.text.split('。').filter(Boolean).map(p=>p+'。');const tot=parts.reduce((a,p)=>a+p.length,0);let t=l.start;for(const p of parts){const d=l.dur*p.length/tot;if(s<t+d)return p.replace(/。$/,'');t+=d;}return parts[parts.length-1].replace(/。$/,'');}}return '';};
export const Cine16S:React.FC=()=>{
  const f=useCurrentFrame();const s=f/FPS;
  const sh=SH.find(x=>s>=x.from&&s<x.to)||SH[SH.length-1];const L=s-sh.from,dur=sh.to-sh.from,k=ramp(L,0,dur);
  let pos:[number,number,number],look:[number,number,number];
  if(sh.id==='walk0'){const z=9-L;pos=[0.12,0.95,z+0.2];look=[0,0.85,z-3.2];}else{pos=mix(sh.a,sh.b,k);look=mix(sh.la,sh.lb,k);}
  const sub=subOf(s);
  return <AbsoluteFill style={{background:'#0a0c11'}}>
    {LN.map((l,i)=><Sequence key={i} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+4}><Audio src={staticFile(`z16s/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <Audio src={staticFile('z16s/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;return 0.16*Math.min(1,t/1.0)*Math.min(1,Math.max(0,(C16S_TOTAL-1-t)/1.5));}}/>
    <ThreeCanvas width={1080} height={1920} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.75}} camera={{fov:36,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={pos} look={look} fov={44}/>
      <World id={sh.id} L={L} s={s} dur={dur} f={f}/>
    </ThreeCanvas>
    <TextRoot>
      {s<7.7&&<><div style={{...BIG,top:300,fontSize:84,opacity:ramp(s,0.3,0.7)}}>超知能に支配されるまで</div>
        <div style={{...BIG,top:410,fontSize:230,opacity:ramp(s,0.5,0.9)}}>45年</div>
        <div style={{...BIG,top:700,fontSize:130,opacity:ramp(s,2.2,2.6)}}>命令<span style={{color:RED}}>　0回</span></div></>}
      {s>=7.7&&s<28.3&&<div style={{position:'absolute',left:60,top:230,padding:'10px 28px',borderRadius:10,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:800,fontSize:44,color:'#1d2430'}}>ハヤト　80歳（架空の人物）</div>}
      {s>=28.3&&<div style={{...BIG,top:520,fontSize:110,opacity:ramp(s,28.5,28.9)}}>続きは<span style={{color:RED}}>本編</span>で</div>}
      {sub&&<div style={{position:'absolute',left:'6%',right:'6%',top:1180,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:64,color:'#fff',WebkitTextStroke:'11px #000',paintOrder:'stroke fill' as any,lineHeight:1.3}}>{sub}</div>}
    </TextRoot>
    <Grain f={f}/>
  </AbsoluteFill>;};
export const RootC16S=()=>(<Composition id="Cine16S" component={Cine16S} durationInFrames={C16S_DUR} fps={30} width={1080} height={1920}/>);
