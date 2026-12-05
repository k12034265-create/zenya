// 話の小道具の部品キット（StoryKit）の見本。約30秒
// A 裁きと勝負 → B 宝と守り → C 報道 → D エネルギーと乗り物 → E 宇宙と観察
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp} from './SoftKit';
import {STORY,Gavel,JudgeBench,ChessPiece,ChessBoard,boardCell,Dice,DominoRow,Trophy,Crown,Shield,Padlock,Key,Newspaper,Mic,TVCamera,Podium,EStop,BrickWall,SolarPanel,Windmill,Airplane,Ship,Sea,Rocket,Satellite,Telescope,Microscope} from './StoryKit';
import {RoundTable,TABLE_TOP} from './PropKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const STORY_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['裁きと勝負','宝と守り','報道','エネルギーと乗り物','宇宙と観察'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[1.6,1.9,3.8],[1.1,1.7,3.3],[0,0.5,-0.2],[0,0.5,-0.2],42],
  [[0.6,1.2,2.6],[0.3,1.05,2.2],[0,0.3,0],[0,0.3,0],40],
  [[1.4,1.6,3.6],[0.9,1.5,3.1],[0,0.8,0],[0,0.8,0],42],
  [[3.5,3.0,8.5],[2.2,2.6,7.6],[0,1.3,0],[0,1.3,0],44],
  [[1.0,1.6,5.2],[0.6,1.5,4.6],[0,1.4,0],[0,1.5,0],44],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  const L=t-sc*SC;
  if(sc===0){const hit=L<1.4?ramp(L,1.0,1.25):L<2.6?1-ramp(L,1.5,1.9)+ramp(L,2.2,2.45):1;
    return <group>
    <JudgeBench at={[-0.9,0,-1.3]} w={1.8}/>
    <Gavel at={[-0.9,1.18,-1.2]} rotY={0.4} swing={hit}/>
    <ChessBoard at={[0.9,0,0.3]} rotY={-0.3}/>
    <group position={[0.9,0,0.3]} rotation={[0,-0.3,0]}>
      <ChessPiece at={boardCell(4,0)} kind="king" white={false} fall={ramp(L,3.5,4.3)}/>
      <ChessPiece at={boardCell(0,0)} kind="rook" white={false}/>
      {[1,2,5,6].map(i=><ChessPiece key={i} at={boardCell(i,1)} kind="pawn" white={false}/>)}
      <ChessPiece at={boardCell(3,7)} kind="king"/><ChessPiece at={boardCell(7,7)} kind="rook"/>
      {[1,3,4,6].map(i=><ChessPiece key={i} at={boardCell(i,6)} kind="pawn"/>)}
      <ChessPiece at={boardCell(4,3)} kind="rook"/>
    </group>
    <DominoRow at={[-0.9,0,0.9]} n={9} fall={ramp(L,0.8,4.5)*9.5}/>
    <Dice at={[-0.45,0,1.5]} rotY={0.5}/><Dice at={[-0.75,0,1.4]} rotY={-0.3} color="#f2c14e"/>
  </group>;}
  if(sc===1)return <group>
    <Trophy at={[-0.75,0,0]}/>
    <Crown at={[-0.25,0,0.15]} rotY={t*0.3}/>
    <Shield at={[0.3,0,-0.1]} rotY={-0.2}/>
    <Padlock at={[0.85,0,0.1]} rotY={-0.2} open={ramp(L,2.5,4)}/>
    <Key at={[0.75,0,0.45]} rotY={0.5}/>
    <EStop at={[-0.25,0,0.65]} press={ramp(L,3,3.3)}/>
  </group>;
  if(sc===2)return <group>
    <BrickWall at={[0,0,-1.2]} w={5} h={1.8}/>
    <Podium at={[0,0,0]}/>
    <TVCamera at={[1.5,0,0.3]} rotY={Math.PI+0.9} rec={Math.sin(t*5)>-0.3}/>
    <RoundTable at={[-1.3,0,0.5]} r={0.4}/>
    <Newspaper at={[-1.35,TABLE_TOP,0.5]} rotY={0.3} hl/>
    <Mic at={[-1.05,TABLE_TOP,0.35]} rotY={-0.5}/>
  </group>;
  if(sc===3)return <group>
    <SolarPanel at={[-2.8,0,1.2]} rotY={0.3} cols={3}/>
    <Windmill at={[-0.5,0,-1.5]} t={t}/><Windmill at={[1.2,0,-2.4]} t={t+1} s={0.85}/>
    <Sea at={[3.2,0,0.6]} w={4.5} d={4} t={t}/>
    <Ship at={[3.0-L*0.12,0.06,0.8]} rotY={Math.PI+0.2} bob={t*2}/>
    <Airplane at={[-3.5+L*1.0,3.4,-2]} bank={-0.15}/>
  </group>;
  return <group>
    <Rocket at={[-0.9,0,0]} fire={ramp(L,1.5,2.2)} lift={Math.pow(Math.max(0,L-2.2),2)*0.35} t={t}/>
    <Satellite at={[1.1,2.6,-0.5]} rotY={t*0.3}/>
    <Telescope at={[0.6,0,0.6]} rotY={0.4}/>
    <RoundTable at={[1.6,0,0.9]} r={0.3}/>
    <Microscope at={[1.6,TABLE_TOP,0.9]} rotY={-0.6}/>
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+3:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const StoryDemo:React.FC<{only?:number}>=({only})=>{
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
  ['木づちとチェス',()=><><Gavel at={[-0.5,0,0.1]} rotY={0.3} swing={0.3}/><ChessPiece at={[0.1,0,0]} kind="king"/><ChessPiece at={[0.32,0,0.1]} kind="rook" white={false}/><ChessPiece at={[0.5,0,-0.05]} kind="pawn"/><Dice at={[0.2,0,0.4]} rotY={0.5}/></>,[0.3,0.6,1.5],[0,0.12,0],34],
  ['トロフィーと王冠',()=><><Trophy at={[-0.3,0,0]}/><Crown at={[0.25,0,0.05]} rotY={0.3}/></>,[0.2,0.6,1.5],[0,0.22,0],34],
  ['盾と錠前と停止ボタン',()=><><Shield at={[-0.45,0,0]} rotY={0.2}/><Padlock at={[0.1,0,0.05]} rotY={-0.2} open={0.6}/><Key at={[0.1,0,0.35]} rotY={0.4}/><EStop at={[0.55,0,0.1]}/></>,[0.3,0.8,1.9],[0.05,0.25,0],34],
  ['報道',()=><><Podium at={[-0.5,0,0]}/><TVCamera at={[0.8,0,0.4]} rotY={Math.PI+0.9}/></>,[1.0,1.5,3.6],[0.1,0.75,0],38],
  ['風車と太陽光パネル',()=><><Windmill at={[-1.2,0,-1]} t={1}/><SolarPanel at={[1.0,0,0.5]} rotY={-0.3} cols={2}/></>,[1.5,2.4,9.0],[0,2.0,0],40],
  ['飛行機と船',()=><><Sea at={[0,0,0]} w={6} d={4}/><Ship at={[0.3,0.06,0.5]} rotY={0.5}/><Airplane at={[-0.6,1.9,-0.5]} rotY={0.4} bank={0.15}/></>,[1.5,2.0,5.0],[0,0.9,0],40],
  ['ロケットと人工衛星',()=><><Rocket at={[-0.5,0,0]}/><Satellite at={[0.7,1.2,0]} rotY={0.5}/><Telescope at={[1.5,0,0.8]} rotY={0.4}/></>,[0.8,1.3,4.2],[0.4,0.85,0],38],
];
export const StoryClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const LockTest:React.FC<{}>=()=>
  <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={[0.25,0.5,1.5]} look={[0,0.17,0]} fov={30}/><SoftStage>{[0,0.25,0.5,0.75,1].map((o,i)=><Padlock key={i} at={[-0.72+i*0.36,0,0]} open={o}/>)}</SoftStage>
    </ThreeCanvas>
  </AbsoluteFill>;
export const RootStory=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`StoryClose${i}`} component={StoryClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="LockTest" component={LockTest} durationInFrames={1} fps={30} width={1920} height={1080}/>
  <Composition id="StoryDemo" component={StoryDemo} durationInFrames={STORY_DUR} fps={30} width={1920} height={1080}/>
</>);
