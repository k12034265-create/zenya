// 共通の型（FactKit）の見本。約13.5秒、3行ぶん。
// 1つの明るい町（TownKit）を、カメラが1本の道すじで進む。札の位置は FactKit が決める。
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition,Audio,staticFile,interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp} from './SoftKit';
import {TOWN,Person,House,Building,Shop,Road,Crosswalk,Tree,Bush,StreetLamp,Cloud} from './TownKit';
import {AiNet2} from './AiNet2';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';
import {FactFrame,FactRow} from './FactKit';

const FPS=30;const SEG=4.5;export const FACT_DUR=Math.round(3*SEG*FPS);
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);

const CHAPTERS=['始まりの論文','同じ設計図','いまのAI','この先'];
const ROWS:FactRow[]=[
  {date:'2017.6.12',chapter:0,kind:'fact',src:'Vaswani ほか「Attention Is All You Need」arXiv:1706.03762（2017年6月12日）',
   sub:'2017年6月、Googleの研究者たちが、1本の論文を出しました',
   paper:{kind:'論文',from:'arXiv',date:'2017年6月12日',title:'Attention Is All You Need',authors:'Ashish Vaswani, Noam Shazeer, Niki Parmar ほか',gist:'いまのAIの多くが使う「トランスフォーマー」の最初の論文'}},
  {date:'2017.6.12',chapter:0,kind:'fact',src:'同上（著者の欄）',
   sub:'書いた人の先頭にあるのは、アシシュ・ヴァスワニ',
   person:{name:'アシシュ・ヴァスワニ',role:'論文の筆頭著者（当時 Google Brain）'}},
  {date:'2017',dateSub:'たとえ',chapter:1,kind:'meta',
   sub:'町の家が、ぜんぶ同じ設計図で建っている、と考えてください'},
];

// カメラは1本の道すじ：空から町を見下ろす → 研究所のビルへ下りる → 通りの高さへ
const PATH:number[][]=[[-5.5,5.2,9.0],[-2.0,3.6,7.2],[0.6,2.2,5.6],[2.4,1.6,4.6]];
const LOOK:number[][]=[[0,0.6,0],[0.2,1.0,-0.6],[0.6,0.9,-0.8],[1.0,0.8,-0.6]];
const camAt=(s:number)=>{const u=Math.min(2.999,Math.max(0,s/SEG));const i=Math.floor(u);const k=ramp(u-i,0,1);
  return {pos:mix(PATH[i],PATH[i+1],k),look:mix(LOOK[i],LOOK[i+1],k)};};

const Town:React.FC<{t:number,f:number}>=({t,f})=>{
  const w=(x0:number,v:number)=>x0+t*v;
  return <group>
    <Road len={16} w={1.4} at={[0,0,1.2]}/>
    <Crosswalk at={[1.6,0,1.2]}/>
    <Building at={[0.4,0,-1.2]} h={3.0} floors={8} entrance/>
    <Building at={[2.2,0,-1.5]} w={1.2} h={2.0} floors={5} wall={TOWN.WALL[1]} lit={0.2}/>
    <Shop at={[-1.6,0,-0.6]} color="#4f86c6"/>
    {[-6.4,-5.0,-3.6,4.0,5.4].map((x,i)=><House key={x} at={[x,0,-1.0-(i%2)*0.6]} rotY={0.1*(i%3-1)} roof={TOWN.ROOF[i%TOWN.ROOF.length]} wall={TOWN.WALL[i%TOWN.WALL.length]}/>)}
    {[-4.2,-2.8,3.2,6.6].map((x,i)=><Tree key={x} at={[x,0,0.15]} seed={i+2} s={0.9}/>)}
    <Bush at={[-0.9,0,0.3]} seed={1}/><Bush at={[1.4,0,0.35]} seed={3} s={0.8}/>
    <StreetLamp at={[-2.2,0,0.4]} rotY={Math.PI/2}/><StreetLamp at={[3.0,0,0.4]} rotY={Math.PI/2}/>
    {/* 歩く人：顔が向いている方（+x）へ進む */}
    <Person at={[w(-3.0,0.32),0,2.15]} rotY={Math.PI/2} walk={t*6} cloth={TOWN.CLOTH[0]}/>
    <Person at={[w(-2.4,0.30),0,2.35]} rotY={Math.PI/2} walk={t*6+1} kid hair={TOWN.HAIR[2]} cloth={TOWN.CLOTH[5]}/>
    <Person at={[w(2.6,-0.24),0,-0.05]} rotY={-Math.PI/2} walk={t*6+2} cloth={TOWN.CLOTH[3]} hairStyle="bob" hair={TOWN.HAIR[1]}/>
    <Person at={[0.9,0,0.45]} rotY={0.4} cloth={TOWN.CLOTH[2]} glasses/>
    <AiNet2 f={f} p={[-0.6,2.9,-1.0]} s={0.38}/>
    <Cloud at={[-3,4.4,-4]} drift={t*0.1} seed={1}/><Cloud at={[3,4.8,-4.5]} s={1.2} drift={t*0.07} seed={3}/>
  </group>;};

const World:React.FC<{s:number,f:number}>=({s,f})=>{const c=camAt(s);
  return <><SoftCam pos={c.pos} look={c.look} fov={40}/><SoftStage><Town t={s} f={f}/></SoftStage>{LINT&&<SceneLint s={s} tag={'3D'}/>}</>;};

export const FactDemo:React.FC=()=>{
  const f=useCurrentFrame();const s=f/FPS;const i=Math.min(2,Math.floor(s/SEG));const t=f-Math.round(i*SEG*FPS);
  const prevDate=i>0?ROWS[i-1].date:ROWS[0].date;const dateChangeT=ROWS[i].date!==prevDate?t:99;
  const vol=interpolate(f,[0,FACT_DUR-30,FACT_DUR],[0.16,0.16,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.05,far:120}}>
      <World s={s} f={f}/>
    </ThreeCanvas>
    <TextRoot>
      <FactFrame row={ROWS[i]} chapters={CHAPTERS} t={t} dateChangeT={dateChangeT}/>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    <Audio src={staticFile('bgm/bgm.mp3')} volume={vol}/>
  </AbsoluteFill>;};

export const RootFact=()=>(<>
  <Composition id="FactDemo" component={FactDemo} durationInFrames={FACT_DUR} fps={FPS} width={1920} height={1080}/>
</>);
