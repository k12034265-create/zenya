import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,Freeze,useCurrentFrame,interpolate} from 'remotion';
import scenes from './scenes4.json';
import {GAP,frames} from './Pilot';
import {Sub3,Chrome3} from './E3Kit';
import {SceneW4} from './E4W';
const LABEL:any={OP:'OPENING','発明の博物館':'発明の博物館','予言':'1965年の予言','研究所の朝':'もしも：研究所の朝','AIがAIを作る':'AIがAIを作る','夜の研究所':'もしも：夜の研究所','ブレーキのない競争':'ブレーキのない競争','自分を速くするAI':'自分を速くするAI','つながっていないハンコ':'もしも：ハンコ','最後の意味':'「最後」の意味','現実チェック':'現実チェック',ED:'ENDING'};
const TAIL=60;export const UPTO4=156;const L=(scenes as any[]).filter(s=>s.i<=UPTO4);
const starts:number[]=[];{let at=0;for(const s of L){starts.push(at);at+=frames(s.dur)+GAP;}}
const One:React.FC<any>=({s,k})=><><SceneW4 s={s} g0={starts[k]}/>{s.i!==8&&<Sub3 text={s.text} dur={s.dur}/>}<Chrome3 label={LABEL[s.ch]||s.ch} tag={s.tag}/></>;
export const total4W=L.reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL;
export const Full4W:React.FC=()=>{const f=useCurrentFrame();
  return <AbsoluteFill style={{background:'#fff'}}>
    {L.map((s:any,k:number)=>{const d=frames(s.dur)+GAP;const last=k===L.length-1;return <Sequence key={s.i} from={starts[k]} durationInFrames={d+(last?TAIL:0)}><One s={s} k={k}/><Audio src={staticFile(`d/${String(s.i).padStart(3,'0')}.wav`)}/></Sequence>;})}
    <AbsoluteFill style={{background:'#000',opacity:interpolate(f,[total4W-40,total4W-6],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}/>
  </AbsoluteFill>;};
export const Check4W:React.FC=()=>{const f=useCurrentFrame();const k=Math.floor(f/2)%L.length;const s=L[k];const T=frames(s.dur);return <AbsoluteFill><Sequence from={f-Math.round(T*(f%2===0?0.35:0.93))} layout="none"><One s={s} k={k}/></Sequence><div style={{position:'absolute',right:54,top:110,color:'#fff',fontSize:40,fontFamily:'sans-serif',background:'#000'}}>#{s.i}{f%2?'b':'a'}</div></AbsoluteFill>;};
const Dbg:React.FC=()=>{const f=useCurrentFrame();return <div style={{position:'absolute',left:40,top:200,fontSize:80,background:'#ff0',color:'#000'}}>inner f={f}</div>;};
export const Dbg4:React.FC=()=>{const s=L[3];const T=frames(s.dur);return <AbsoluteFill><Sequence from={1-Math.round(T*0.93)} layout="none"><One s={s} k={3}/><Dbg/></Sequence><div style={{position:'absolute',left:40,top:320,fontSize:80,background:'#0ff'}}>T={T}</div></AbsoluteFill>;};
