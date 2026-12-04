// 人と町の部品キット（TownKit）の見本。約30秒
// A 人と群衆 → B 町並み（家・ビル・店・病院・学校） → C 道と乗り物 → D 工場と列車 → E 自然と公園
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp} from './SoftKit';
import {TOWN,Person,Crowd,House,Building,Shop,Factory,Hospital,School,Car,Truck,Bus,TrainCar,Rails,Road,Crosswalk,StreetLamp,TrafficLight,Bench,Fence,Tree,Pine,Bush,Mountain,Cloud} from './TownKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const TOWN_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['人と群衆','町並み（家・ビル・店・病院・学校）','道と乗り物','工場と列車','自然と公園'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[1.6,1.2,3.2],[1.0,1.0,2.6],[0,0.35,-0.3],[0,0.35,-0.3],38],
  [[-2.0,3.2,8.2],[0.6,2.8,7.4],[0,1.0,0],[0.4,1.0,0],42],
  [[3.6,2.4,4.6],[2.6,2.0,3.8],[0,0.2,0],[-0.3,0.2,0],40],
  [[-3.4,2.6,5.6],[-1.8,2.2,5.0],[0.3,0.7,0],[0.6,0.7,0],42],
  [[0,2.2,7.5],[0.8,2.0,6.6],[0,1.0,-3],[0,1.0,-3],44],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  if(sc===0)return <group>
    <Crowd n={14} cols={5} gap={0.34} at={[-0.4,0,-0.6]} t={t} seed={3}/>
    <Person at={[0.9,0,0.3]} rotY={-0.5} cloth={TOWN.CLOTH[0]} wave={0.5+0.5*Math.sin(t*4)} bag/>
    <Person at={[0.55,0,0.55]} rotY={-0.3} cloth={TOWN.CLOTH[5]} kid hair={TOWN.HAIR[2]} skin={TOWN.SKIN[1]}/>
  </group>;
  if(sc===1)return <group>
    <House at={[-3.4,0,0.6]} rotY={0.2}/>
    <House at={[-1.8,0,1.2]} roof={TOWN.ROOF[1]} wall={TOWN.WALL[2]} w={1.2}/>
    <Building at={[0,0,-0.8]} h={3.4} floors={9}/>
    <Building at={[1.8,0,-1.2]} w={1.3} h={2.4} floors={6} wall={TOWN.WALL[1]} lit={0.3}/>
    <Shop at={[1.6,0,1.0]} color="#4f86c6"/>
    <Hospital at={[-2.4,0,-2.4]}/>
    <School at={[3.6,0,-0.6]} rotY={-0.5}/>
    <Tree at={[-0.7,0,1.4]} seed={1}/><Tree at={[0.4,0,1.8]} seed={4} s={0.8}/>
  </group>;
  if(sc===2){const L=(t-2*SC);const state=L<2.5?0:L<3.3?1:2;
    return <group>
      <Road len={12} w={1.4} at={[0,0,0]}/>
      <Crosswalk at={[-1.2,0,0]}/>
      <Car at={[-4+L*1.1,0,0.33]} dist={L*1.1}/>
      <Car at={[2.8-L*0.9,0,-0.33]} rotY={Math.PI} color={TOWN.CAR[1]} dist={L*0.9}/>
      <Truck at={[-6+L*1.1,0,0.33]} dist={L*1.1}/>
      <Bus at={[5-L*0.6,0,-0.33]} rotY={Math.PI} dist={L*0.6}/>
      <TrafficLight at={[-1.8,0,1.05]} rotY={Math.PI/2} state={state}/>
      <StreetLamp at={[0.6,0,-1.05]} rotY={-Math.PI/2}/>
      <StreetLamp at={[-3.4,0,1.05]} rotY={Math.PI/2}/>
      <Person at={[-1.5,0.05,1.25]} rotY={Math.PI} cloth={TOWN.CLOTH[3]}/>
    </group>;}
  if(sc===3){const L=t-3*SC;const x=-2.2+L*0.7;
    return <group>
      <Factory at={[0.4,0,-1.6]} t={t}/>
      <Rails len={9} at={[0,0,0.6]}/>
      <TrainCar at={[x,0.03,0.6]}/>
      <TrainCar at={[x-2.1,0.03,0.6]} front={false}/>
      <Fence len={5} at={[0,0,1.25]}/>
    </group>;}
  return <group>
    <Mountain at={[-3,0,-7]} h={3.6} r={2.8}/>
    <Mountain at={[1.5,0,-8]} h={4.2} r={3.2} color="#6f8f68"/>
    <Mountain at={[5,0,-6.5]} h={2.6} r={2.2} snow={false}/>
    {[-2.6,-1.6,2.4,3.2].map((x,i)=><Pine key={x} at={[x,0,-2.6+i%2*0.5]} s={1.2}/>)}
    <Tree at={[-1.0,0,-0.8]} seed={2}/><Tree at={[1.4,0,-1.0]} seed={7} s={1.1}/>
    <Bush at={[-0.3,0,0.4]} seed={1}/><Bush at={[0.8,0,0.5]} seed={5} s={0.9}/>
    <Bench at={[0.2,0,-0.3]}/>
    <Fence len={4} at={[0,0,1.2]} color="#d9c3a0"/>
    <Cloud at={[-2.5,3.6,-3.4]} drift={(t-4*SC)*0.12} seed={1}/>
    <Cloud at={[2.0,4.0,-3.6]} s={1.3} drift={(t-4*SC)*0.08} seed={3}/>
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+3:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const TownDemo:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=only??Math.min(4,Math.floor(s/SC));
  const cut=only!==undefined?0:[1,2,3,4].map(i=>1-Math.min(1,Math.abs(s-i*SC)/0.18)).reduce((a,b)=>Math.max(a,b),0);
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.05,far:120}}>
      <World s={s} only={only}/>
    </ThreeCanvas>
    <AbsoluteFill style={{background:SOFT.SKY,opacity:cut}}/>
    <TextRoot>
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>部品の見本：{LABEL[sc]}</div>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
  </AbsoluteFill>;};

const CLOSE:[string,()=>any,number[],number[],number][]=[
  ['人のコマ',()=><><Person at={[-0.25,0,0]} rotY={0.3} walk={0.5}/><Person at={[0.25,0,0]} rotY={-0.3} cloth={TOWN.CLOTH[0]} wave={1} bag/></>,[0.6,0.6,1.5],[0,0.35,0],34],
  ['家',()=><House rotY={-0.5}/>,[2.2,1.8,3.2],[0,0.7,0],36],
  ['ビルと店',()=><><Building at={[-0.6,0,-0.4]} h={2.6} floors={7}/><Shop at={[1.0,0,0.3]}/></>,[2.6,2.2,5.0],[0.2,1.1,0],38],
  ['車とトラック',()=><><Car at={[-0.6,0,0.2]} rotY={0.5}/><Truck at={[0.9,0,-0.3]} rotY={0.5} color={TOWN.CAR[4]}/></>,[0.7,1.0,2.4],[0.15,0.25,0],34],
  ['信号と街灯',()=><><TrafficLight at={[-0.3,0,0]}/><StreetLamp at={[0.5,0,0]} on/></>,[0.4,1.1,2.6],[0.1,0.85,0],36],
  ['木と山',()=><><Mountain at={[0,0,-4]} h={3} r={2.4}/><Tree at={[-0.7,0,0]} seed={3}/><Pine at={[0.6,0,0.2]}/><Bush at={[0,0,0.8]}/></>,[0,1.4,4.2],[0,1.0,-1],40],
];
export const TownClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootTown=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`TownClose${i}`} component={TownClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="TownDemo" component={TownDemo} durationInFrames={TOWN_DUR} fps={30} width={1920} height={1080}/>
  {[0,1,2,3,4].map(i=><Composition key={i} id={`TownPart${i}`} component={TownDemo} defaultProps={{only:i}} durationInFrames={TOWN_DUR} fps={30} width={1920} height={1080}/>)}
</>);
