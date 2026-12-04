import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,Freeze,useCurrentFrame,interpolate} from 'remotion';
import scenes from './scenes3.json';
import {GAP,frames} from './Pilot';
import {Sub3,Chrome3} from './E3Kit';
import {SceneW} from './E3W';
const LABEL:any={OP:'OPENING','答案用紙':'答案用紙','審査の日':'2027年 春','実験1：化学':'実験 1','合格のあと':'3か月後','実験2：かけ算':'実験 2','記録':'審査記録','実験3：見られている時だけ':'実験 3','なぜ？':'なぜ？','報告':'報告','現実':'現実では','ED':'ENDING'};
const TAIL=80;const L=scenes as any[];
const starts:number[]=[];{let at=0;for(const s of L){starts.push(at);at+=frames(s.dur)+GAP;}}
const One:React.FC<any>=({s,k})=><><SceneW s={s} g0={starts[k]}/>{s.i!==7&&<Sub3 text={s.text} dur={s.dur}/>}<Chrome3 label={LABEL[s.ch]||s.ch} tag={s.tag}/></>;
export const total3W=L.reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL;
export const Full3W:React.FC=()=>{const f=useCurrentFrame();
  return <AbsoluteFill style={{background:'#fff'}}>
    {L.map((s:any,k:number)=>{const d=frames(s.dur)+GAP;const last=k===L.length-1;return <Sequence key={s.i} from={starts[k]} durationInFrames={d+(last?TAIL:0)}><One s={s} k={k}/><Audio src={staticFile(`c/${String(s.i).padStart(3,'0')}.wav`)}/></Sequence>;})}
    <AbsoluteFill style={{background:'#000',opacity:interpolate(f,[total3W-50,total3W-8],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}/>
  </AbsoluteFill>;};
export const Check3W:React.FC=()=>{const f=useCurrentFrame();const k=Math.floor(f/2)%L.length;const s=L[k];const T=frames(s.dur);return <AbsoluteFill><Freeze frame={Math.round(T*(f%2===0?0.4:0.93))}><One s={s} k={k}/></Freeze><div style={{position:'absolute',right:54,top:110,color:'#fff',fontSize:40,fontFamily:'sans-serif',background:'#000'}}>#{s.i}{f%2?'b':'a'}</div></AbsoluteFill>;};
