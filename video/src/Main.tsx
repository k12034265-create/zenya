import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile} from 'remotion';
import scenes from './scenes.json';
import {GAP,frames,Sky,Sub,Chrome,V} from './Pilot';
import {VA} from './P2a';
import {VB} from './P2b';
import {VC} from './P2c';
import {VD} from './P2d';
import {V1} from './Part1';
const LABEL:any={OP:'OPENING','午前0時':'0:00','午前1時':'1:00','午前3時':'3:00','午前6時':'6:00','午前9時':'9:00','正午':'12:00','午後3時':'15:00','午後6時':'18:00','午後9時':'21:00','24時':'24:00','巻き戻し':'巻き戻し','現実':'現実では','ED':'ENDING'};
export const TAIL=75;
export const Full:React.FC<{upto?:number}>=({upto})=>{
  let at=0; const list=(scenes as any[]).filter(s=>s.i!==7&&(!upto||s.i<=upto)); const n=list[list.length-1].i;
  return <AbsoluteFill style={{background:'#02040d'}}><Sky/>
    {list.map((s:any)=>{const d=frames(s.dur)+GAP;const from=at;at+=d;const last=s.i===n;const title=s.i===8||s.i===108;
      return <Sequence key={s.i} from={from} durationInFrames={d+(last?TAIL:0)}>
        <AbsoluteFill>{(s.i===8||s.i===108)?<V i={s.i} dur={s.dur}/>:s.i<=15?<V1 i={s.i} dur={s.dur}/>:s.i<=37?<VA i={s.i} dur={s.dur}/>:s.i<=60?<VB i={s.i} dur={s.dur}/>:s.i<=86?<VC i={s.i} dur={s.dur}/>:<VD i={s.i} dur={s.dur}/>}</AbsoluteFill>
        {!title&&<Sub text={s.text} dur={s.dur}/>}
        <Chrome label={LABEL[s.ch]||s.ch} tag={s.tag}/>
        <Audio src={staticFile(`a/${String(s.i).padStart(3,'0')}.wav`)}/>
      </Sequence>;})}
  </AbsoluteFill>;
};
