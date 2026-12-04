// 電気とデータセンターの部品キット（InfraKit）の見本。約36秒
// A サーバー室 → B ケーブル棚 → C 冷やす機械 → D 電柱と電線 → E 鉄塔と発電所 → F パソコン・小さなサーバー・GPU
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,RBox,Shade,DESK_TOP,ramp} from './SoftKit';
import {INFRA,ServerHall,ServerRack,CableTray,RackRow,OutdoorUnit,CoolingTower,CRAC,AirFlow,PowerLine,TowerLine,PowerPlant,DesktopPC,SmallServer,GPUCard,RACK,rackRowLen} from './InfraKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const INFRA_DUR=6*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['サーバー室','ケーブル棚と電線','サーバーを冷やす機械','電柱と電線','送電の鉄塔と発電所','パソコン・小さなサーバー・GPU'];

// 場面ごとのカメラ（ゆっくり寄る・横に滑るだけ）
const CAMS:[number[],number[],number[],number[],number][]=[
  [[3.4,1.75,0.15],[2.2,1.65,0.0],[-1.5,1.1,-0.1],[-2.2,1.0,0],50],
  [[1.6,2.9,1.8],[0.4,2.75,1.5],[-0.4,2.3,0],[-1.0,2.25,0],38],
  [[4.6,3.2,6.4],[3.4,2.7,5.2],[0.2,1.0,0],[0.0,1.0,0],40],
  [[-4.2,1.8,6.2],[-2.6,1.7,5.6],[0.6,2.2,0],[0.4,2.2,0],40],
  [[-6,3.4,11],[-4.4,3.0,9.6],[1.0,2.0,-1],[1.0,2.0,-1],42],
  [[0.9,1.55,1.6],[0.5,1.4,1.25],[0,0.95,0],[0,0.95,0],38],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  if(sc===0)return <ServerHall rows={2} racks={7} t={t} ceiling={undefined}/>;
  if(sc===1)return <group>
    <RackRow n={5} at={[0,0,0]} t={t}/>
    <CableTray len={rackRowLen(5)+0.6} y={RACK.H+0.42} w={0.42} posts={RACK.H} drops={[-1.22,-0.61,0,0.61,1.22]} dropY={RACK.H+0.003}/>
  </group>;
  if(sc===2)return <group>
    <OutdoorUnit at={[-1.4,0,0.6]} fans={2} t={t}/>
    <CoolingTower at={[1.9,0,-0.4]} t={t}/>
    {[-0.43,0.43].map(x=><AirFlow key={x} pts={[[-1.4+x,1.35,0.6],[-1.4+x,1.9,0.6],[-1.2+x,2.6,0.6]]} t={t+x} color={INFRA.WARM} n={3} speed={0.35}/>)}
  </group>;
  if(sc===3)return <PowerLine n={3} gap={3.2} at={[0,0,0]}/>;
  if(sc===4)return <group>
    <TowerLine n={3} gap={7} at={[-3.6,0,-2.5]} rotY={0}/>
    <PowerPlant at={[2.6,0,1.2]} t={t}/>
  </group>;
  return <group>
    <Shade w={2.0} d={0.9} at={[0,0,0]} h={DESK_TOP} o={0.26}/>
    <RBox w={2.0} h={0.05} d={0.9} r={0.02} at={[0,DESK_TOP-0.05,0]} color={SOFT.WOOD} shadow={false}/>
    {[[-0.92,-0.38],[0.92,-0.38],[-0.92,0.38],[0.92,0.38]].map(([x,z])=><RBox key={x+'_'+z} w={0.06} h={DESK_TOP-0.05} d={0.06} r={0.015} at={[x,0,z]} color={SOFT.WOOD2}/>)}
    <DesktopPC at={[-0.45,DESK_TOP,-0.1]} rotY={0.15}/>
    <GPUCard at={[0.48,DESK_TOP,0.05]} rotY={-0.4} t={t} s={0.36}/>
    {Array.from({length:3},(_,i)=><SmallServer key={i} at={[0.15+i*0.3,0,-0.15]} t={t} seed={i}/>)}
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(5,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={s}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const InfraDemo:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=only??Math.min(5,Math.floor(s/SC));
  const cut=only!==undefined?0:[1,2,3,4,5].map(i=>1-Math.min(1,Math.abs(s-i*SC)/0.18)).reduce((a,b)=>Math.max(a,b),0);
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

// アップ用（部品1つずつ）
const CLOSE:[string,()=>any,number[],number[],number][]=[
  ['サーバーラック',()=><><ServerRack at={[-0.31,0,0]} t={2} seed={1}/><ServerRack at={[0.31,0,0]} t={2} seed={2} alert={0.4}/></>,[1.6,1.6,3.4],[0,1.0,0],38],
  ['室内の冷やす箱',()=><><CRAC at={[0,0,0]} t={1}/><ServerRack at={[1.0,0,0]} t={1}/></>,[1.4,1.5,3.0],[0.3,1.0,0],38],
  ['室外機',()=><OutdoorUnit at={[0,0,0]} fans={3} t={1}/>,[2.4,2.6,3.2],[0,0.9,0],38],
  ['冷却塔',()=><CoolingTower at={[0,0,0]} t={1}/>,[3.4,3.0,4.2],[0,1.3,0],38],
  ['電柱の上',()=><PowerLine n={3} gap={3.2}/>,[1.4,2.4,2.4],[0,2.5,0],40],
  ['送電の鉄塔',()=><TowerLine n={2} gap={7} at={[0,0,-3.5]}/>,[4.6,2.6,7.0],[0,2.9,0],42],
  ['発電所',()=><PowerPlant t={3}/>,[4.6,3.4,6.4],[0,1.3,0],40],
  ['GPU',()=><GPUCard t={1}/>,[1.0,1.0,1.2],[0,0.12,0],34],
];
export const InfraClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.05,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootInfra=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`InfraClose${i}`} component={InfraClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="InfraDemo" component={InfraDemo} durationInFrames={INFRA_DUR} fps={30} width={1920} height={1080}/>
  {[0,1,2,3,4,5].map(i=><Composition key={i} id={`InfraPart${i}`} component={InfraDemo} defaultProps={{only:i}} durationInFrames={INFRA_DUR} fps={30} width={1920} height={1080}/>)}
</>);
