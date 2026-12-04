// 2色の図解キット（MonoKit）の見本。約22秒で部品を順に見せる
// A 蜂の巣タイルの連鎖＋世代のマス → B 章の区切り → C 並べて1つだけ赤＋文書カード → D 時間のレール → E メーター
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {MONO,MonoStage,MonoCam,HexField,PickRow,BarDoc,CellRow,TimeRail,Gauge,ChapterCut,MonoSub,ramp} from './MonoKit';
import {TextRoot} from './TextFit';
import {Grain} from './LS';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;export const MONO_DUR=22*FPS;
const LINT=!!(getInputProps() as any).lint;
const lerp3=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];

const SUBS:[number,number,string][]=[
  [0.3,3.0,'1つの変化が、となりへ、またとなりへ。'],
  [3.0,5.8,'世代が進むたびに、次の世代までの時間が縮んでいく。'],
  [7.4,10.2,'並んだ机の中で、1つだけが先に変わる。'],
  [10.2,12.9,'文書の文字は読ませない。大事な1行だけを赤くする。'],
  [13.3,17.2,'時間は、点線のレールで進める。'],
  [17.6,21.6,'そして、速さには上限を。'],
];

const World:React.FC<{s:number}>=({s})=>{
  // カメラ：場面ごとにゆっくり寄る（物は揺らさない）
  let pos:[number,number,number],look:[number,number,number];
  if(s<6.5){const k=ramp(s,0,6.5);pos=lerp3([0,6.2,8.6],[1.4,3.8,5.8],k);look=[0,0,-0.4];}
  else if(s<13.2){const k=ramp(s,6.8,13.2);pos=lerp3([-5.5,4.8,8.5],[-3.2,3.4,6.2],k);look=[0.3,0.4,0];}
  else{const k=ramp(s,13.2,22);pos=lerp3([0,5.6,8.4],[0,4.4,6.8],k);look=[0,0,-1.6];}
  return <>
    <MonoCam pos={pos} look={look} fov={36}/>
    <MonoStage>
      {s<6.45&&<HexField t={s} start={0.6} speed={0.9} rings={9} r={0.5} maxRing={4}/>}
      {s>=6.45&&s<13.4&&<PickRow t={s-6.4} kind="desk" cols={6} rows={4} pick={14} onAt={1.6} p={[0.4,0,0]}/>}
      {s>=13.4&&<PickRow t={s-13} kind="house" cols={9} rows={4} gap={[1.4,1.5]} pick={22} onAt={1.0} spread={1.8} p={[0,0,-1.5]}/>}
    </MonoStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const MonoDemo:React.FC=()=>{
  const f=useCurrentFrame();const s=f/FPS;
  const sub=SUBS.find(([a,b])=>s>=a&&s<b);
  // 世代のマス：1世代目は1.1秒、次は0.8秒…と縮む
  const gen=[0.6,1.7,2.5,3.1,3.55,3.9,4.15,4.35,4.5,4.62];const done=gen.filter(g=>s>=g).length;
  const docO=ramp(s,9.6,10.0)*(1-ramp(s,12.9,13.2));
  const railO=ramp(s,13.4,13.8)*(1-ramp(s,17.2,17.5));
  const gO=ramp(s,17.5,17.9);
  return <AbsoluteFill style={{background:MONO.BG}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,6,9],near:0.05,far:120}}>
      <World s={s}/>
    </ThreeCanvas>
    {/* 場面Eはメーターを見せるので3Dを暗く沈める */}
    <AbsoluteFill style={{background:MONO.BG,opacity:0.82*gO}}/>
    <TextRoot>
      {s<6.4&&<CellRow x={1920/2-(10*54-10)/2} y={140} n={10} size={44} done={done} label="世代" o={ramp(s,0.2,0.6)*(1-ramp(s,5.9,6.3))}/>}
      <ChapterCut label="1カ月目の終わり" o={ramp(s,6.2,6.45)*(1-ramp(s,7.1,7.4))}/>
      {docO>0&&<BarDoc x={1180} y={170} w={560} lines={7} hi={4} hiOn={ramp(s,11.0,11.5)} reveal={ramp(s,9.7,10.8)} o={docO} seed={3}/>}
      {railO>0&&<TimeRail x={260} y={150} w={1400} stops={['1週間','1カ月','3カ月','1年','3年','10年']} p={ramp(s,13.8,17.0)*0.62} o={railO}/>}
      {gO>0&&<Gauge cx={960} cy={500} r={300} v={Math.min(0.9*ramp(s,17.8,20.2),0.62+0.02*ramp(s,20.2,21))} limit={0.65} limitOn={ramp(s,19.4,20.0)} label="開発のスピード" o={gO}/>}
      {sub&&<MonoSub text={sub[2]}/>}
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    <Grain f={f}/>
  </AbsoluteFill>;};
