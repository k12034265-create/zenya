import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,interpolate} from 'remotion';
import scenes from './scenes5.json';
import {GAP,frames,SANS} from './Pilot';
import {Sub3,C} from './E3Kit';
import {SceneE5} from './E5';
const LABEL:any={OP:'OPENING',ED:'ENDING'};
const Chrome5:React.FC<{label:string;tag:string}>=({label,tag})=>{const m:any={FACT:['FACT',C.ink,C.yel],'もしも':['もしも','#fff','#e07b8a']};const t=m[tag];return <AbsoluteFill>
  <div style={{position:'absolute',left:54,top:44,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#fff',letterSpacing:4,padding:'8px 22px',borderRadius:10,background:C.ink}}>{label}</div>
  {t?<div style={{position:'absolute',right:54,top:44,fontFamily:SANS,fontWeight:900,fontSize:28,letterSpacing:3,padding:'8px 22px',borderRadius:10,color:t[1],background:t[2]}}>{t[0]}</div>:null}</AbsoluteFill>;};
const TAIL=60;export const L5=(scenes as any[]);const L=L5;
const starts:number[]=[];{let at=0;for(const s of L){starts.push(at);at+=frames(s.dur)+GAP;}}
export const starts5=starts;
const NOSUB=[8,89];
const One:React.FC<any>=({s,k})=><><SceneE5 s={s} g0={starts[k]}/>{!NOSUB.includes(s.i)&&<Sub3 text={s.text} dur={s.dur}/>}<Chrome5 label={LABEL[s.ch]||s.ch} tag={s.tag}/></>;
export const total5=L.reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL;
export const Full5:React.FC=()=>{const f=useCurrentFrame();
  return <AbsoluteFill style={{background:'#fff'}}>
    {L.map((s:any,k:number)=>{const d=frames(s.dur)+GAP;const last=k===L.length-1;return <Sequence key={s.i} from={starts[k]} durationInFrames={d+(last?TAIL:0)}><One s={s} k={k}/><Audio src={staticFile(`e5/${String(s.i).padStart(3,'0')}.wav`)}/></Sequence>;})}
    <AbsoluteFill style={{background:'#000',opacity:interpolate(f,[total5-40,total5-6],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}/>
  </AbsoluteFill>;};
export const Check5:React.FC=()=>{const f=useCurrentFrame();const k=Math.floor(f/2)%L.length;const s=L[k];const T=frames(s.dur);return <AbsoluteFill><Sequence from={f-Math.round(T*(f%2===0?0.35:0.93))} layout="none"><One s={s} k={k}/></Sequence><div style={{position:'absolute',right:54,top:110,color:'#fff',fontSize:40,fontFamily:'sans-serif',background:'#000'}}>#{s.i}{f%2?'b':'a'}</div></AbsoluteFill>;};
const SEL=[1,2,10,12,24,25,26,33,49,50,52,54,64,66,67,68,79,83,84,95,96,98,100];
export const Check5S:React.FC=()=>{const f=useCurrentFrame();const i=SEL[Math.floor(f/2)];const k=L.findIndex(s=>s.i===i);const s=L[k];const T=frames(s.dur);return <AbsoluteFill><Sequence from={f-Math.round(T*(f%2===0?0.35:0.93))} layout="none"><One s={s} k={k}/></Sequence><div style={{position:'absolute',right:54,top:110,color:'#fff',fontSize:40,background:'#000'}}>#{s.i}{f%2?'b':'a'}</div></AbsoluteFill>;};
export const SELN=SEL.length;
