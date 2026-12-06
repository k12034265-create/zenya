// 比喩の道具と舞台の部品キット（IdeaKit）の見本。約30秒
// A 進行の小物 → B 比喩の道具 → C 時間と量子 → D 舞台1（スタンド・駅・レース・コースター） → E 舞台2（火山・帆船・銀行・灯台・公園・展示）
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp} from './SoftKit';
import {IDEA,DeskCalendar,Chalkboard,Signpost,TagRack,ScoreBoard,Thermometer,TwistRopes,BeadCurve,MarbleTray,Maze3D,PendulumClock,ClockTower,QuantumRig,Bleachers,StationPlatform,PLATFORM_TOP,RaceCar,Volcano,SailShip,TempleBank,Lighthouse,CoasterTrack,JungleGym,SugorokuBoard,Pedestal,PEDESTAL_TOP} from './IdeaKit';
import {Person,TOWN,TrainCar,Rails} from './TownKit';
import {PERSON_S} from './LifeKit';
import {Sea} from './StoryKit';
import {RoundTable,TABLE_TOP} from './PropKit';
import {RecordDisc} from './MarketKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const IDEA_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['進行の小物','比喩の道具','時間と量子','舞台：スタンド・駅・レース・コースター','舞台：火山・帆船・銀行・灯台・公園'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[3.4,2.6,6.6],[2.6,2.3,5.8],[0,0.8,0],[0,0.8,0],42],
  [[2.8,2.4,5.4],[2.1,2.1,4.8],[0,0.4,0],[0,0.4,0],40],
  [[4.0,2.6,7.0],[3.0,2.3,6.2],[0,1.2,0],[0,1.2,0],42],
  [[4.6,3.6,8.6],[3.6,3.2,7.6],[0,0.8,0],[0,0.8,0],44],
  [[6.0,4.4,10.4],[4.8,4.0,9.2],[0,1.2,0],[0,1.2,0],44],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};
const P=PERSON_S;

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  const L=t-sc*SC;
  if(sc===0)return <group>
    <Chalkboard at={[-1.6,0,-1.2]} rotY={0.3} lines={3}/>
    <TagRack at={[0.9,0,-1.5]} n={6} got={Math.floor(ramp(L,0.5,4.5)*6+0.0001)} t={t}/>
    <RoundTable at={[-0.3,0,0.4]} r={0.4}/>
    <DeskCalendar at={[-0.3,TABLE_TOP,0.4]} flip={ramp(L,1.5,2.5)} mark={L>2.5} rotY={0.3}/>
    <ScoreBoard at={[2.6,0,0.2]} rotY={-0.6} shown={Math.floor(ramp(L,1,5)*5+0.0001)}/>
    <Thermometer at={[1.75,0,-0.5]} level={0.2+0.7*ramp(L,0.5,5)}/>
    <Signpost at={[-2.6,0,0.8]} rotY={0.4}/>
  </group>;
  if(sc===1)return <group>
    <TwistRopes at={[-1.2,0,-0.6]} rotY={0.2} twist={1+ramp(L,0,4)*3}/>
    <BeadCurve at={[1.0,0,-0.8]} rotY={-0.3} k={ramp(L,0.3,4.5)}/>
    <MarbleTray at={[-1.1,0,0.8]} n={Math.round(10+ramp(L,0.5,4)*80)}/>
    <Maze3D at={[1.0,0,0.8]} path={ramp(L,0.8,5.5)}/>
  </group>;
  if(sc===2)return <group>
    <PendulumClock at={[-2.2,0,-0.4]} rotY={0.4} t={t} hour={10} min={10+L*8}/>
    <ClockTower at={[-0.4,0,-1.8]} color="#c97a5a" hour={3+L} min={L*60}/>
    <ClockTower at={[0.9,0,-1.8]} color="#6f8fb8" roof="#3b4252" hour={3+L*0.1} min={L*6}/>
    <QuantumRig at={[2.3,0,0.2]} rotY={-0.4} cool={ramp(L,1,3)} t={t}/>
    <Person at={[0.3,0,0.9]} rotY={-0.3} s={P} cloth={TOWN.CLOTH[2]} glasses/>
  </group>;
  if(sc===3)return <group>
    <Bleachers at={[-2.2,0,-1.4]} rotY={0.35} color={IDEA.BLUE} cheer={ramp(L,2,3)} t={t}/>
    <Bleachers at={[2.2,0,-1.4]} rotY={-0.35} color={IDEA.ORANGE} cheer={1-ramp(L,2,3)} t={t} fill={0.8}/>
    <CoasterTrack at={[0,0,-3.0]} car={ramp(L,0.3,5.5)}/>
    <RaceCar at={[-1.8+ramp(L,0,6)*3.6,0,2.6]} t={t} s={1.2}/>
    <Rails at={[0,0,0.4]} len={6}/>
    <TrainCar at={[-1.0,0,0.4]} color="#ecebe6"/>
    <StationPlatform at={[1.2,0,1.0]} len={2.6}/>
    <Person at={[1.0,PLATFORM_TOP,1.15]} rotY={Math.PI} s={1} cloth={TOWN.CLOTH[5]}/>
  </group>;
  return <group>
    <Volcano at={[-3.8,0,-3.2]} s={1.2} erupt={ramp(L,0.5,4)} t={t}/>
    <Sea at={[2.8,0,-3.0]} w={4} d={2.4} t={t}/>
    <SailShip at={[2.6,0.063,-3.0]} rotY={-0.4} s={0.7} bob={t*1.5}/>
    <Lighthouse at={[4.6,0,-1.4]} h={2.6} spin={t*0.8}/>
    <TempleBank at={[-0.6,0,-2.0]} rotY={0.15}/>
    <JungleGym at={[-2.6,0,1.0]} rotY={0.3}/>
    <SugorokuBoard at={[0.6,0,1.4]} pos={ramp(L,0.5,5.5)*12}/>
    <Pedestal at={[2.9,0,1.2]}><RecordDisc at={[0,0,0]} r={0.22} spin={L*0.4}/></Pedestal>
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+3:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const IdeaDemo:React.FC<{only?:number}>=({only})=>{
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
  ['黒板・番号札・道しるべ',()=><><Chalkboard at={[-1.0,0,0]} rotY={0.3} lines={3}/><TagRack at={[1.1,0,-0.2]} n={5} got={3}/><Signpost at={[2.6,0,0.4]} rotY={0.3}/></>,[1.0,1.9,5.6],[0.6,1.0,0],42],
  ['日めくり・採点板・温度計',()=><><RoundTable at={[-0.9,0,0.2]} r={0.35}/><DeskCalendar at={[-0.9,TABLE_TOP,0.2]} rotY={0.3} mark/><ScoreBoard at={[0.4,0,0]} rotY={-0.15}/><Thermometer at={[1.5,0,0.3]} level={0.7}/></>,[0.6,1.5,4.2],[0.3,0.9,0],40],
  ['ねじれロープ・ビーズのS字',()=><><TwistRopes at={[-0.9,0,0.3]} rotY={0.25}/><BeadCurve at={[0.9,0,-0.1]} rotY={-0.25}/></>,[0.2,1.3,3.2],[0,0.4,0],40],
  ['ビー玉の盆・迷路',()=><><MarbleTray at={[-0.6,0,0]} n={90}/><Maze3D at={[0.7,0,0]} path={0.5}/></>,[0.1,1.4,2.2],[0.05,0.05,0],38],
  ['振り子時計・時計台・量子コンピュータ',()=><><PendulumClock at={[-1.8,0,0]} rotY={0.3} t={0.4}/><ClockTower at={[0,0,-0.4]}/><QuantumRig at={[1.8,0,0]} rotY={-0.3}/></>,[0.4,2.0,6.8],[0,1.5,0],42],
  ['スタンド・駅・レースカー',()=><><Bleachers at={[-1.4,0,-0.4]} rotY={0.3}/><StationPlatform at={[1.4,0,-0.2]} len={2}/><TrainCar at={[1.2,0,-0.75]}/><Rails at={[1.2,0,-0.75]} len={3}/><RaceCar at={[0,0,1.0]} rotY={0.4} s={1.2}/></>,[1.0,2.3,5.2],[0,0.5,0],42],
  ['火山・帆船・灯台',()=><><Volcano at={[-1.8,0,-0.5]} s={0.9}/><Sea at={[0.8,0,0.2]} w={2.6} d={1.8}/><SailShip at={[0.7,0.063,0.2]} rotY={-0.3} s={0.6}/><Lighthouse at={[2.5,0,-0.6]} h={2.2}/></>,[0.6,2.6,6.4],[0.2,1.0,0],42],
  ['銀行・コースター・ジャングルジム・すごろく・展示台',()=><><TempleBank at={[-1.6,0,-0.8]} rotY={0.2} w={2.2}/><CoasterTrack at={[1.4,0,-1.6]} rotY={-0.2} pts={[[-1.4,0.3,0],[-0.6,0.5,0],[0,1.4,0],[0.5,1.4,0],[1.1,0.3,0],[1.6,0.6,0]]} car={0.4}/><JungleGym at={[1.6,0,0.6]} n={2}/><SugorokuBoard at={[-0.4,0,1.0]} w={1.6} d={1.0} pos={5.5}/><Pedestal at={[0.6,0,1.6]} w={0.4} rope={false}><RecordDisc r={0.15}/></Pedestal></>,[0.8,3.0,6.2],[0,0.6,0],44],
];
export const IdeaClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
      {LINT&&<SceneLint s={0} tag={'3D'}/>}
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootIdea=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`IdeaClose${i}`} component={IdeaClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="IdeaDemo" component={IdeaDemo} durationInFrames={IDEA_DUR} fps={30} width={1920} height={1080}/>
</>);
