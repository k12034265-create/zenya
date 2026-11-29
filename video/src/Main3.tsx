import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,Freeze,useCurrentFrame,interpolate} from 'remotion';
import scenes from './scenes3.json';
import {GAP,frames} from './Pilot';
import {Bright,Sub3,Chrome3} from './E3Kit';
import {FA} from './E3a';
import {FB} from './E3b';
const LABEL:any={OP:'OPENING','答案用紙':'答案用紙','審査の日':'2027年 春','実験1：化学':'実験 1','合格のあと':'3か月後','実験2：かけ算':'実験 2','記録':'審査記録','実験3：見られている時だけ':'実験 3','なぜ？':'なぜ？','報告':'報告','現実':'現実では','ED':'ENDING'};
export const TAIL3=80;
const One:React.FC<any>=({s})=>{const f=useCurrentFrame();const T=frames(s.dur)+GAP;const z=1+0.03*Math.min(1,f/T);
  return <><Bright tint={s.tag==='もしも'?1:0}/><AbsoluteFill style={{transform:`scale(${z})`}}>{s.i<=50?<FA i={s.i} dur={s.dur}/>:<FB i={s.i} dur={s.dur}/>}</AbsoluteFill>{s.i!==7&&<Sub3 text={s.text} dur={s.dur}/>}<Chrome3 label={LABEL[s.ch]||s.ch} tag={s.tag}/></>;};
export const total3=(scenes as any[]).reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL3;
export const Full3:React.FC=()=>{let at=0;const f=useCurrentFrame();const L=scenes as any[];
  return <AbsoluteFill style={{background:'#fff'}}>
    {L.map((s:any,k:number)=>{const d=frames(s.dur)+GAP;const from=at;at+=d;const last=k===L.length-1;return <Sequence key={s.i} from={from} durationInFrames={d+(last?TAIL3:0)}><One s={s}/><Audio src={staticFile(`c/${String(s.i).padStart(3,'0')}.wav`)}/></Sequence>;})}
    <AbsoluteFill style={{background:'#000',opacity:interpolate(f,[total3-50,total3-8],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}/>
  </AbsoluteFill>;};
export const Check3:React.FC=()=>{const f=useCurrentFrame();const L=scenes as any[];const s=L[Math.floor(f/2)%L.length];const T=frames(s.dur);return <AbsoluteFill><Freeze frame={Math.round(T*(f%2===0?0.4:0.93))}><One s={s}/></Freeze><div style={{position:'absolute',right:54,top:110,color:'#fff',fontSize:40,fontFamily:'sans-serif',background:'#000'}}>#{s.i}{f%2?'b':'a'}</div></AbsoluteFill>;};
