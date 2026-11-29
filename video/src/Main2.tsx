import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,Freeze,useCurrentFrame,interpolate} from 'remotion';
import scenes from './scenes2.json';
import {GAP,frames,Sky,Sub,Chrome} from './Pilot';
import {EA} from './E2a';
import {EB} from './E2b';
import {EC} from './E2c';
const LABEL:any={OP:'OPENING','70年前の約束':'1951年','金曜17時':'金 17:00','ランプ1：無視':'実験 1','ランプ2：書き換え':'実験 2','金曜18時':'金 18:00','ランプ3：逃亡':'実験 3','金曜19時':'金 19:00','ランプ4：脅し':'実験 4','種明かし':'なぜ？','金曜20時':'金 20:00','現実':'現実では','ED':'ENDING'};
export const TAIL2=80;
const One:React.FC<any>=({s})=>(<><AbsoluteFill>{s.tag==='もしも'&&<AbsoluteFill style={{background:'rgba(255,170,90,.05)'}}/>}{s.i<=47?<EA i={s.i} dur={s.dur}/>:s.i<=85?<EB i={s.i} dur={s.dur}/>:<EC i={s.i} dur={s.dur}/>}</AbsoluteFill>{s.i!==8&&<Sub text={s.text} dur={s.dur}/>}<Chrome label={LABEL[s.ch]||s.ch} tag={s.tag}/></>);
export const total2=(scenes as any[]).reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL2;
export const Full2:React.FC=()=>{let at=0;const f=useCurrentFrame();const L=scenes as any[];
  return <AbsoluteFill style={{background:'#02040d'}}><Sky/>
    {L.map((s:any,k:number)=>{const d=frames(s.dur)+GAP;const from=at;at+=d;const last=k===L.length-1;return <Sequence key={s.i} from={from} durationInFrames={d+(last?TAIL2:0)}><One s={s}/><Audio src={staticFile(`b/${String(s.i).padStart(3,'0')}.wav`)}/></Sequence>;})}
    <AbsoluteFill style={{background:'#000',opacity:interpolate(f,[total2-50,total2-8],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'})}}/>
  </AbsoluteFill>;};
// 確認用：1コマ=1シーン（k=0:35%地点 / k=1:92%地点）
export const Check2:React.FC=()=>{const f=useCurrentFrame();const L=scenes as any[];const s=L[Math.floor(f/2)%L.length];const T=frames(s.dur);return <AbsoluteFill style={{background:'#02040d'}}><Sky/><Freeze frame={Math.round(T*(f%2===0?0.35:0.92))}><One s={s}/></Freeze><div style={{position:'absolute',right:54,top:110,color:'#fff',fontSize:40,fontFamily:'sans-serif',background:'#000'}}>#{s.i}{f%2?'b':'a'}</div></AbsoluteFill>;};
