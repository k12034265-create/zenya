import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,interpolate} from 'remotion';
import scenes from './scenesP.json';
import {GAP,frames,SANS} from './Pilot';
import {Sub3,C} from './E3Kit';
import {SceneP} from './E5P';
const L=scenes as any[];const TAIL=60;
const starts:number[]=[];{let at=0;for(const s of L){starts.push(at);at+=frames(s.dur)+GAP;}}
const Tag:React.FC<{tag:string;ch:string}>=({tag,ch})=><AbsoluteFill><div style={{position:'absolute',left:54,top:44,fontFamily:SANS,fontWeight:800,fontSize:26,color:'#c9d3e6',letterSpacing:3}}>{ch}</div>{tag?<div style={{position:'absolute',left:54,top:84,fontFamily:SANS,fontWeight:900,fontSize:22,letterSpacing:3,padding:'4px 14px',borderRadius:8,color:tag==='FACT'?'#0b0f17':'#fff',background:tag==='FACT'?'#ffd24a':'#e07b8a',display:'none'}}>{tag}</div>:null}</AbsoluteFill>;
const NOSUB=[5];
const One:React.FC<any>=({s,k})=><><SceneP s={s} g0={starts[k]}/>{!NOSUB.includes(s.i)&&<Sub3 text={s.text} dur={s.dur}/>}<Tag tag={s.tag} ch={s.tag==='FACT'?'実際の出来事':s.tag==='もしも'?'もしも':''}/></>;
export const totalP=L.reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL;
export const FullP:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:'#0b0f17'}}>{L.map((s:any,k:number)=>{const d=frames(s.dur)+GAP;const last=k===L.length-1;return <Sequence key={s.i} from={starts[k]} durationInFrames={d+(last?TAIL:0)}><One s={s} k={k}/><Audio src={staticFile(`e5p/${String(s.i).padStart(3,'0')}.wav`)}/></Sequence>;})}<AbsoluteFill style={{background:'#000',opacity:interpolate(f,[totalP-40,totalP-6],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}/></AbsoluteFill>;};
export const CheckP:React.FC=()=>{const f=useCurrentFrame();const SELP=[5,6,24];const k=SELP[Math.floor(f/3)%SELP.length];const s=L[k];const T=frames(s.dur);const q=f%3;return <AbsoluteFill><Sequence from={f-Math.round(T*[0.15,0.55,0.92][q])} layout="none"><One s={s} k={k}/></Sequence><div style={{position:'absolute',right:54,top:200,color:'#fff',fontSize:36,background:'#000'}}>#{s.i}{'abc'[q]}</div></AbsoluteFill>;};
