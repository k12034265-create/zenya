import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,interpolate} from 'remotion';
import scenes from './scenes4c.json';
import {GAP,frames,SANS} from './Pilot';
import {Sub3,C} from './E3Kit';
import {SceneC} from './E4C';
const LABEL:any={OP:'OPENING',ED:'ENDING'};
const Chrome4:React.FC<{label:string;tag:string}>=({label,tag})=>{const m:any={FACT:['FACT',C.ink,C.yel],'もしも':['もしも','#fff','#e07b8a'],'計算':['このチャンネルの試算','#fff',C.blue]};const t=m[tag];return <AbsoluteFill>
  <div style={{position:'absolute',left:54,top:44,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#fff',letterSpacing:4,padding:'8px 22px',borderRadius:10,background:C.ink}}>{label}</div>
  {t?<div style={{position:'absolute',right:54,top:44,fontFamily:SANS,fontWeight:900,fontSize:28,letterSpacing:3,padding:'8px 22px',borderRadius:10,color:t[1],background:t[2]}}>{t[0]}</div>:null}</AbsoluteFill>;};
const TAIL=60;export const L4C=(scenes as any[]);const L=L4C;
const starts:number[]=[];{let at=0;for(const s of L){starts.push(at);at+=frames(s.dur)+GAP;}}
export const starts4C=starts;
const One:React.FC<any>=({s,k})=><><SceneC s={s} g0={starts[k]}/>{s.i!==9&&<Sub3 text={s.text} dur={s.dur}/>}<Chrome4 label={LABEL[s.ch]||s.ch} tag={s.tag}/></>;
export const total4C=L.reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL;
export const Full4C:React.FC=()=>{const f=useCurrentFrame();
  return <AbsoluteFill style={{background:'#fff'}}>
    {L.map((s:any,k:number)=>{const d=frames(s.dur)+GAP;const last=k===L.length-1;return <Sequence key={s.i} from={starts[k]} durationInFrames={d+(last?TAIL:0)}><One s={s} k={k}/><Audio src={staticFile(`d/${String(s.i).padStart(3,'0')}.wav`)}/></Sequence>;})}
    <AbsoluteFill style={{background:'#000',opacity:interpolate(f,[total4C-40,total4C-6],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}/>
  </AbsoluteFill>;};
export const Check4C:React.FC=()=>{const f=useCurrentFrame();const k=Math.floor(f/2)%L.length;const s=L[k];const T=frames(s.dur);return <AbsoluteFill><Sequence from={f-Math.round(T*(f%2===0?0.35:0.93))} layout="none"><One s={s} k={k}/></Sequence><div style={{position:'absolute',right:54,top:110,color:'#fff',fontSize:40,fontFamily:'sans-serif',background:'#000'}}>#{s.i}{f%2?'b':'a'}</div></AbsoluteFill>;};
