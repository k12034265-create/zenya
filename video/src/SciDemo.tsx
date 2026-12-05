// 科学と未来・宇宙の部品キット（SciKit）の見本。約30秒
// A 宇宙 → B 実験室 → C 未来の道具 → D 昔といま → E 人生
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp} from './SoftKit';
import {Planet,Astronaut,MoonGround,Flask,TestTubeRack,PillBottle,LightBulb,LabBench,LAB_TOP,DNAModel,Syringe,VRHeadset,CryoPod,Drone,Tokamak,Battery,Lever,OldComputer,GoBoard,Balloon,Tombstone,SCI} from './SciKit';
import {PERSON_S} from './LifeKit';
import {Desk,DESK_TOP} from './RoomKit';
import {Person,TOWN} from './TownKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const SCI_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['宇宙','実験室','未来の道具','昔といま','人生'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[3.4,2.2,5.6],[2.6,1.9,5.0],[0,1.0,0],[0,1.1,0],42],
  [[2.6,2.0,4.4],[2.0,1.8,3.9],[0,1.05,0],[0,1.05,0],42],
  [[3.4,2.4,5.4],[2.7,2.1,4.9],[0,0.8,0],[0,0.8,0],42],
  [[2.8,2.1,4.4],[2.2,1.9,4.0],[0,0.6,0],[0,0.6,0],42],
  [[2.3,1.6,3.7],[1.9,1.5,3.3],[0,0.75,0],[0,0.8,0],42],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};
const P=PERSON_S;

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  const L=t-sc*SC;
  if(sc===0)return <group>
    <MoonGround at={[0,0,-0.2]} r={2.4}/>
    <Astronaut at={[-0.5,0.08,0.5]} rotY={0.5} wave={Math.max(0,Math.sin(t*2.5))*0.5}/>
    <Astronaut at={[0.6,0.08,-0.4]} rotY={-0.4} walk={t*3}/>
    <Planet at={[-1.2,2.4,-1.6]} r={0.45} t={t}/>
    <Planet at={[1.6,2.7,-2.2]} r={0.22} ring={false} colors={['#7fb0e0','#5a8fc8','#9cc6ee']} t={t}/>
  </group>;
  if(sc===1){const T=LAB_TOP;return <group>
    <LabBench at={[0,0,-0.5]} w={2.0}/>
    <Flask at={[-0.7,T,-0.35]} fill={0.4+0.2*ramp(L,0.5,4)} t={t} bubble/>
    <Flask at={[-0.45,T,-0.25]} s={0.7} color={SCI.PURPLE} fill={0.6}/>
    <TestTubeRack at={[-0.05,T,-0.35]}/>
    <DNAModel at={[0.5,T,-0.45]} s={0.7} t={t}/>
    <LightBulb at={[0.75,T,-0.2]} s={0.7} on={ramp(L,1.5,2.0)}/>
    <Flask at={[-0.3,T+0.525,-0.8]} s={0.6} color={SCI.BLUE} fill={0.5}/>
    <Flask at={[0.2,T+0.525,-0.8]} s={0.6} color={SCI.ORANGE} fill={0.3}/>
    <Person at={[-1.35,0,0.15]} rotY={0.9} s={P} cloth={SCI.WHITE} hair={TOWN.HAIR[1]}/>
  </group>;}
  if(sc===2)return <group>
    <CryoPod at={[-1.1,0,0.2]} rotY={0.3} open={ramp(L,1,4)}/>
    <Tokamak at={[1.0,0,-1.2]} s={0.8} t={t} power={ramp(L,0.5,3)}/>
    <Drone at={[0.25,1.5+0.05*Math.sin(t*2),0.9]} rotY={0.5+t*0.3} s={1.6} t={t}/>
    <Person at={[2.15,0,-0.3]} rotY={-2.0} s={P} cloth={TOWN.CLOTH[3]}/>
  </group>;
  if(sc===3){const T=DESK_TOP;return <group>
    <Desk at={[-0.6,0,-0.3]} w={1.3} d={0.75}/>
    <OldComputer at={[-0.85,T,-0.35]} rotY={0.2} t={t}/>
    <VRHeadset at={[-0.25,T,-0.2]} rotY={-0.3}/>
    <GoBoard at={[1.0,0,0.2]} rotY={-0.3}/>
    <Lever at={[1.2,0,-1.0]} rotY={-0.4} pull={ramp(L,2,3)}/>
    <Battery at={[0.25,0,0.8]} s={0.6} level={1-0.85*ramp(L,0.5,5)}/>
    <Person at={[-1.65,0,0.25]} rotY={1.2} s={P} cloth={TOWN.CLOTH[1]} hair={TOWN.HAIR[0]}/>
  </group>;}
  return <group>
    <Person at={[-0.9,0,0.4]} rotY={0.6} s={P*0.62} kid cloth={TOWN.CLOTH[5]}/>
    <Balloon at={[-0.75,1.55,0.45]} anchor={[-0.83,0.62,0.48]} color={SCI.RED} t={t}/>
    <Tombstone at={[0.9,0,-0.6]} rotY={-0.3}/>
    <Person at={[0.55,0,-0.05]} rotY={Math.PI+0.2} s={P} cloth="#2b2e34" hair={TOWN.HAIR[3]}/>
    <PillBottle at={[-0.45,0,1.1]} rotY={0.4}/>
    <Syringe at={[-0.1,0,1.3]} rotY={-0.6}/>
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+3:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const SciDemo:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=f/FPS;const sc=only??Math.min(4,Math.floor(s/SC));
  const cut=only!==undefined?0:[1,2,3,4].map(i=>1-Math.min(1,Math.abs(s-i*SC)/0.18)).reduce((a,b)=>Math.max(a,b),0);
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <World s={s} only={only}/>
    </ThreeCanvas>
    <AbsoluteFill style={{background:SOFT.SKY,opacity:cut}}/>
    <TextRoot>
      <div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>部品の見本：{LABEL[sc]}</div>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
  </AbsoluteFill>;};

const CLOSE:[string,()=>any,number[],number[],number][]=[
  ['惑星・宇宙飛行士・月の地面',()=><><MoonGround r={1.4} flag/><Astronaut at={[-0.2,0.08,0.3]} rotY={0.4} wave={0.5}/><Planet at={[0.9,1.6,-0.6]} r={0.3} t={1}/></>,[0.3,1.3,3.6],[0,0.9,0],42],
  ['フラスコ・試験管立て・DNAの模型',()=><><Flask at={[-0.45,0,0.1]} t={1} bubble/><TestTubeRack at={[0,0,0.1]}/><DNAModel at={[0.45,0,0]} s={0.6} t={1}/></>,[0,0.55,1.6],[0,0.2,0],40],
  ['電球・薬びんと錠剤・注射器',()=><><LightBulb at={[-0.3,0,0]} on={1}/><PillBottle at={[0.05,0,0]} rotY={0.3}/><Syringe at={[0.35,0,0.12]} rotY={-0.5}/></>,[0,0.45,1.2],[0,0.12,0],40],
  ['実験台・研究する人',()=><><LabBench w={1.8}/><Flask at={[-0.4,LAB_TOP,0.1]} s={0.8}/><TestTubeRack at={[0.2,LAB_TOP,0.1]}/><Person at={[1.2,0,0.6]} rotY={-0.9} s={P} cloth={SCI.WHITE}/></>,[0.4,1.6,3.6],[0.2,0.9,0],42],
  ['冷凍睡眠のカプセル・VRゴーグル',()=><><CryoPod at={[-0.3,0,0]} rotY={0.2} open={0.6}/><VRHeadset at={[1.0,0,0.5]} rotY={-0.4} s={1.6}/></>,[0.6,1.6,3.4],[0.2,0.5,0],42],
  ['核融合炉・ドローン',()=><><Tokamak at={[-0.4,0,-0.3]} s={0.8} t={1}/><Drone at={[0.9,1.0,0.4]} rotY={0.6} s={1.4} t={1}/></>,[0.4,1.6,3.4],[0.2,0.6,0],42],
  ['昔のパソコン・碁盤・大きなレバー・電池',()=><><OldComputer at={[-0.7,0,0.1]} rotY={0.25} t={1}/><GoBoard at={[0.05,0,0.2]}/><Lever at={[0.75,0,-0.2]} rotY={-0.3} pull={0.2}/><Battery at={[1.0,0,0.45]} s={0.5} level={0.3}/></>,[0.1,1.0,2.4],[0,0.3,0],40],
  ['風船・お墓',()=><><Balloon at={[-0.5,1.3,0.2]} anchor={[-0.5,0.0,0.2]} t={1}/><Balloon at={[-0.25,1.45,0.0]} anchor={[-0.5,0.0,0.2]} color={SCI.YELLOW} t={2}/><Tombstone at={[0.5,0,0]} rotY={-0.2}/></>,[0.1,1.0,2.8],[0,0.6,0],40],
];
export const SciClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootSci=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`SciClose${i}`} component={SciClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="SciDemo" component={SciDemo} durationInFrames={SCI_DUR} fps={30} width={1920} height={1080}/>
</>);
