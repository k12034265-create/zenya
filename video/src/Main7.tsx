import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame} from 'remotion';
import scenes7 from './scenes7.json';
import {GAP,frames,Sky,Sub,Chrome} from './Pilot';
import {VA7} from './E7a';
import {VB7} from './E7b';
import {MiniCounter} from './K7';
export const TAIL7=75;
const SC=scenes7 as any[];
const label=(ch:string)=>ch==='OP'?'OPENING':ch==='ED'?'ENDING':ch==='数える'?'数えてみる':ch==='現実'?'現実では':ch;
export const dur7=(upto?:number,from=1)=>SC.filter(s=>s.i>=from&&(!upto||s.i<=upto)).reduce((a,s)=>a+frames(s.dur)+GAP,0)+TAIL7;
export const Full7:React.FC<{upto?:number;from?:number}>=({upto,from=1})=>{
  let at=0;const list=SC.filter(s=>s.i>=from&&(!upto||s.i<=upto));const n=list[list.length-1].i;
  return <AbsoluteFill style={{background:'#02040d'}}><Sky/>
    {list.map((s:any)=>{const d=frames(s.dur)+GAP;const st=at;at+=d;const last=s.i===n;const title=s.i===8||s.i===152;
      return <Sequence key={s.i} from={st} durationInFrames={d+(last?TAIL7:0)}>
        <AbsoluteFill>{s.i<=62?<VA7 i={s.i} dur={s.dur}/>:<VB7 i={s.i} dur={s.dur}/>}</AbsoluteFill>
        {s.i>=9&&s.i<=119&&<MiniCounter/>}
        {!title&&<Sub text={s.text} dur={s.dur}/>}
        <Chrome label={label(s.ch)} tag={s.tag}/>
        <Audio src={staticFile(`a7/${String(s.i).padStart(3,'0')}.wav`)}/>
      </Sequence>;})}
  </AbsoluteFill>;
};
// 1場面だけ（確認用）
export const One7:React.FC<{i:number}>=({i})=>{const s=SC.find(x=>x.i===i);return <AbsoluteFill style={{background:'#02040d'}}><Sky/><AbsoluteFill>{i<=62?<VA7 i={i} dur={s.dur}/>:<VB7 i={i} dur={s.dur}/>}</AbsoluteFill>{i>=9&&i<=119&&<MiniCounter/>}{i!==8&&i!==152&&<Sub text={s.text} dur={s.dur}/>}<Chrome label={label(s.ch)} tag={s.tag}/></AbsoluteFill>;};
