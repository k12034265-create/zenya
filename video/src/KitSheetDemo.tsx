// 部品の一覧（木・施設・会社とビル）を1コマ1部品で並べる見本。props: time
import React from 'react';
import {Composition,useCurrentFrame} from 'remotion';
import {TimeStage,TimeOfDay,LampGlow} from './SkyKit';
import * as N from './NatureKit';
import * as C from './CivicKit';
export const SHEET:{k:string,kit:'N'|'C',d:number,h:number}[]=[
  ...N.TREE_KINDS.map(k=>({k,kit:'N' as const,d:3.2,h:0.9})),
  ...C.CIVIC_KINDS.map(k=>({k,kit:'C' as const,d:['SteppedTower','RoundTower','TwinBridge','GlassOffice'].includes(k)?8.5:['MixedBlock','Apartment','Hotel','CityHall','Church'].includes(k)?6.5:5,h:['SteppedTower','RoundTower','TwinBridge','GlassOffice'].includes(k)?2.2:1.0})),
];
const Demo:React.FC<{time:TimeOfDay}>=({time})=>{const f=useCurrentFrame();const it=SHEET[f%SHEET.length];
  const Comp:any=(it.kit==='N'?(N as any):(C as any))[it.k];const night=time==='night'||time==='evening';
  const extra:any=it.kit==='C'?{glow:night?1:0}:{};
  const a=0.55;const cam=[Math.sin(a)*it.d,it.h+it.d*0.32,Math.cos(a)*it.d];
  return <TimeStage time={time} cam={cam} look={[0,it.h*0.9,0]} fov={38} tag={it.k} lights={night?[[1.5,1.6,1.8,1,4,4]]:[]}>
    <Comp at={[0,0,0]} {...extra}/>
  </TimeStage>;};
export const RootSheet=()=><Composition id="KitSheet" component={Demo as any} durationInFrames={SHEET.length} fps={30} width={960} height={720} defaultProps={{time:'day'}}/>;
