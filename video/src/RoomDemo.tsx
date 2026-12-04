// 部屋と机まわりの部品キット（RoomKit）の見本。約30秒
// A 研究室（部屋・窓・扉・観察室のガラス・ホワイトボード・時計・防犯カメラ）→ B 机の上（紙の束・ノート・マグ・ペン・スタンド）
// → C 封筒とハンコ → D 本棚と鍵つきの箱 → E 小物の並び
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp} from './SoftKit';
import {ROOM,DESK_TOP,RoomShell,Window,Door,GlassPartition,Desk,OfficeChair,Bookshelf,PaperStack,OpenNotebook,Envelope,Stamp,StampMark,Mug,Pen,Whiteboard,DeskLamp,SecurityCam,WallClock,Plant,LockBox,TrashBin} from './RoomKit';
import {DesktopPC} from './InfraKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const ROOM_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['研究室（部屋・窓・扉・ガラス）','机の上','封筒とハンコ','本棚と鍵つきの箱','小物'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[2.6,1.7,4.6],[1.4,1.6,4.0],[-0.4,1.2,-1],[-0.8,1.2,-1.2],46],
  [[0.7,1.45,1.25],[0.45,1.3,0.95],[0,DESK_TOP,0],[0,DESK_TOP,-0.05],36],
  [[0.55,1.45,0.9],[0.4,1.35,0.75],[0.05,DESK_TOP+0.05,0],[0.05,DESK_TOP+0.05,0],34],
  [[1.6,1.3,2.6],[1.2,1.25,2.2],[0,0.9,0],[0.2,0.8,0],38],
  [[0,1.1,2.4],[0,1.0,2.1],[0,0.35,0],[0,0.35,0],38],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  if(sc===0)return <group>
    <RoomShell w={7} d={6} h={2.8} open={['front','right']}/>
    <Window at={[-2.0,0,-3]} w={1.4} h={1.1} sill={0.95}/>
    <Door at={[1.9,0,-3]} open={0.25}/>
    <WallClock at={[0.1,2.15,-3]} hour={10+t*0.05}/>
    <SecurityCam at={[-3.5,2.45,-2.3]} rotY={Math.PI/2} pan={Math.sin(t*0.6)*0.4} blink={Math.sin(t*4)>0}/>
    <GlassPartition at={[-0.6,0,0.2]} w={3.2} h={1.4} sill={0.8}/>
    <Whiteboard at={[0.8,0,-2.5]} rotY={-0.15}/>
    <Desk at={[-2.0,0,-1.8]} w={1.4} d={0.7}/>
    <DesktopPC at={[-2.1,DESK_TOP,-1.9]}/>
    <OfficeChair at={[-2.0,0,-1.1]} rotY={Math.PI}/>
    <Plant at={[2.9,0,-2.6]} s={1.6}/>
    <TrashBin at={[-1.1,0,-2.6]}/>
  </group>;
  if(sc===1)return <group>
    <Desk at={[0,0,0]} w={1.4} d={0.75} drawer/>
    <PaperStack at={[-0.32,DESK_TOP,0.02]} rotY={0.12} n={14} hl={3}/>
    <OpenNotebook at={[0.15,DESK_TOP,0.08]} rotY={-0.08} hl={4}/>
    <Mug at={[0.48,DESK_TOP,-0.18]}/>
    <Pen at={[0.05,DESK_TOP,0.3]} rotY={0.4}/>
    <DeskLamp at={[-0.52,DESK_TOP,-0.25]} rotY={0.7}/>
  </group>;
  if(sc===2){const p=ramp(t-2*SC,1.2,2.2)-ramp(t-2*SC,2.6,3.4);const pressed=t-2*SC>2.2;
    return <group>
      <Desk at={[0,0,0]} w={1.2} d={0.7}/>
      <PaperStack at={[-0.12,DESK_TOP,0.02]} n={3} hl={-1}/>
      {pressed&&<StampMark at={[-0.05,DESK_TOP+3*0.004,0.08]}/>}
      <Stamp at={[-0.05,DESK_TOP+3*0.004,0.08]} press={p}/>
      <Envelope at={[0.26,DESK_TOP,-0.02]} rotY={-0.2} open={ramp(t-2*SC,3.6,5.6)}/>
    </group>;}
  if(sc===3)return <group>
    <Bookshelf at={[-0.5,0,-0.6]} w={1.2} n={5} seed={2}/>
    <Bookshelf at={[0.75,0,-0.6]} w={1.2} n={5} seed={5}/>
    <Desk at={[0.1,0,0.4]} w={1.1} d={0.6}/>
    <LockBox at={[0.1,DESK_TOP,0.4]} open={ramp(t-3*SC,2.5,4.5)} locked/>
  </group>;
  return <group>
    {[<Mug key="m" at={[-0.9,0,0]}/>,<Plant key="p" at={[-0.45,0,0]}/>,<TrashBin key="t" at={[0.05,0,0]}/>,<LockBox key="l" at={[0.6,0,0]} rotY={-0.3}/>,<DeskLamp key="d" at={[1.05,0,0]} rotY={2.3}/>]}
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+4:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const RoomDemo:React.FC<{only?:number}>=({only})=>{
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

export const MugClose:React.FC=()=><AbsoluteFill style={{background:SOFT.SKY}}><ThreeCanvas width={1920} height={1080} gl={{antialias:true}} camera={{fov:30,position:[0,0.3,0.5],near:0.01,far:50}}><SoftCam pos={[0.12,0.16,0.3]} look={[0.01,0.045,0]} fov={30}/><SoftStage><Mug at={[0,0,0]} rotY={0.4}/></SoftStage></ThreeCanvas></AbsoluteFill>;
export const RootRoom=()=>(<>
  <Composition id="MugClose" component={MugClose} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="RoomDemo" component={RoomDemo} durationInFrames={ROOM_DUR} fps={30} width={1920} height={1080}/>
  {[0,1,2,3,4].map(i=><Composition key={i} id={`RoomPart${i}`} component={RoomDemo} defaultProps={{only:i}} durationInFrames={ROOM_DUR} fps={30} width={1920} height={1080}/>)}
</>);
