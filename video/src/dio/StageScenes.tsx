// 舞台表から場面を切り替える型：台本の舞台表（章ごとの舞台・時間帯・天気・カメラ・秒数）をそのまま渡すと、
// 1行ずつ Diorama を並べ、つなぎ目は 0.5 秒の重ねがけ（前の場面の上に次の場面がふわっと出る）で切り替える。
// 使い方：<StageScenes rows={[{stage:'station',time:'morning',view:'move',sec:6}, …]}/>（総コマ数は stageScenesFrames(rows)）
import React from 'react';
import {AbsoluteFill,Sequence,useCurrentFrame,interpolate} from 'remotion';
import {Diorama} from './Dioramas';
import {TimeOfDay} from '../SkyKit';
import {Weather} from './DioStage';
export type StageRow={stage:string,era?:'now'|'near',time?:TimeOfDay,weather?:Weather,view?:string,sec:number,label?:string,children?:any};
export const FADE=15;
export const stageScenesFrames=(rows:StageRow[],fps=30)=>rows.reduce((a,r)=>a+Math.round(r.sec*fps),0);
const FadeIn:React.FC<{on:boolean,children:any}>=({on,children})=>{const f=useCurrentFrame();const o=on?interpolate(f,[0,FADE],[0,1],{extrapolateRight:'clamp'}):1;return <AbsoluteFill style={{opacity:o}}>{children}</AbsoluteFill>;};
export const StageScenes:React.FC<{rows:StageRow[],fps?:number,label?:(r:StageRow,i:number)=>React.ReactNode}>=({rows,fps=30,label})=>{
  let t=0;
  return <AbsoluteFill>{rows.map((r,i)=>{const d=Math.round(r.sec*fps);const from=t;t+=d;const tail=i<rows.length-1?FADE:0;
    return <Sequence key={i} from={from} durationInFrames={d+tail}>
      <FadeIn on={i>0}><Diorama id={r.stage} era={r.era||'near'} time={r.time||'day'} weather={r.weather||'clear'} view={r.view||'wide'} dur={d+tail}>{r.children}</Diorama>{label&&label(r,i)}</FadeIn>
    </Sequence>;})}</AbsoluteFill>;};
