// AIの中身・仕事・リスクの部品キット（WorkKit）の見本。約30秒
// A AIの中身 → B 人とAIの関係 → C 仕事 → D リスク → E 火と爆発・つり合い
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp} from './SoftKit';
import {AICore,AI_CORE_TOP,NeuralNet,BlackBox,DataFunnel,Handshake,Leash,PuppetBar,MaskStand,Contract,OfficeRow,CardboardBox,BoxCarrier,ResumePile,PayEnvelope,NoticeBoard,DeliveryBot,HazardSign,Virus,ClipPile,SandCastle,CrackedEarth,Campfire,Bomb,Explosion,Seesaw,SEESAW_LEGGAP} from './WorkKit';
import {PERSON_S,Sitter} from './LifeKit';
import {Person,TOWN} from './TownKit';
import {Pen} from './RoomKit';
import {RoundTable,TABLE_TOP} from './PropKit';
import {Sea} from './StoryKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const SC=6;export const WORK_DUR=5*SC*FPS;
const LINT=!!(getInputProps() as any).lint;
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const LABEL=['AIの中身','人とAIの関係','仕事','リスク','火と爆発・つり合い'];
const CAMS:[number[],number[],number[],number[],number][]=[
  [[3.4,2.6,5.6],[2.6,2.3,5.0],[0,0.8,0],[0,0.8,0],42],
  [[3.6,2.8,6.0],[2.8,2.5,5.4],[0,1.0,0],[0,1.0,0],42],
  [[3.8,3.0,6.4],[3.0,2.7,5.8],[0,0.8,0],[0,0.8,0],44],
  [[3.4,2.6,5.6],[2.6,2.3,5.0],[0,0.6,0],[0,0.6,0],42],
  [[2.6,1.9,4.4],[2.0,1.7,3.9],[-0.3,0.5,0],[-0.3,0.5,0],42],
];
const camAt=(sc:number,k:number)=>{const c=CAMS[sc];return {pos:mix(c[0],c[1],k),look:mix(c[2],c[3],k),fov:c[4]};};
const P=PERSON_S;
// 人の頭の上と手の位置（Person を s=P で立たせたとき、at からの差）
const HEAD_TOP=0.66*P,HAND_Y=0.271*P,HAND_X=0.108*P;

const Scene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  const L=t-sc*SC;
  if(sc===0)return <group>
    <AICore at={[0,0,0]} t={t} think={0.5+0.5*Math.sin(t*1.5)}/>
    <NeuralNet at={[-1.9,0,-0.6]} rotY={0.4} t={ramp(L,0.5,4.5)*4}/>
    <BlackBox at={[1.5,0,0.4]} rotY={-0.4} open={ramp(L,2,3.5)}/>
    <DataFunnel at={[1.6,0,-1.6]} t={t}/>
    <Person at={[-0.9,0,1.3]} rotY={2.5} s={P} cloth={TOWN.CLOTH[1]}/>
  </group>;
  if(sc===1){const sw=0.12*Math.sin(t*1.6);const pa=[1.6,0,-0.6];const bar=[pa[0],pa[1]+HEAD_TOP+0.7,pa[2]];
    return <group>
    <AICore at={[-1.6,0,0.3]} t={t} rings={false}/>
    <Person at={[-0.5,0,0.6]} rotY={-Math.PI/2} s={P} cloth={TOWN.CLOTH[3]}/>
    <Leash a={[-0.5,HAND_Y,0.6+HAND_X+0.03]} b={[-1.6,AI_CORE_TOP+0.05+0.21,0.3]} sag={0.2} ring={0.27}/>
    <Person at={pa} s={P} cloth={TOWN.CLOTH[6]} hair={TOWN.HAIR[2]}/>
    <PuppetBar at={bar} swing={sw} to={[[pa[0]-HAND_X,pa[1]+HAND_Y,pa[2]],[pa[0]+HAND_X,pa[1]+HAND_Y,pa[2]],[pa[0],pa[1]+HEAD_TOP-0.02,pa[2]-0.05],[pa[0],pa[1]+HEAD_TOP-0.02,pa[2]+0.05]]}/>
    <Handshake at={[0.1,1.55,-1.1]} s={2.2} rotY={0.3}/>
    <MaskStand at={[0.6,0,1.4]} rotY={-0.3}/>
    <MaskStand at={[0.95,0,1.25]} rotY={-0.5} frown color="#3a3f48"/>
    <RoundTable at={[-0.6,0,1.9]} r={0.38}/>
    <Contract at={[-0.6,TABLE_TOP,1.9]} rotY={0.3} signed={ramp(L,1.5,4)} seal={L>4.5}/>
    <Pen at={[-0.38,TABLE_TOP,2.0]} rotY={0.8}/>
  </group>;}
  if(sc===2){const cx=-2.6+ramp(L,0,6)*3.2;
    return <group>
    <OfficeRow at={[-0.6,0,-1.2]} n={3} empty={[1]}/>
    <BoxCarrier at={[cx,0,0.5]} rotY={Math.PI/2} walk={t*5}/>
    <CardboardBox at={[1.9,0,0.6]} open={ramp(L,1,2.5)}/>
    <CardboardBox at={[2.0,0,1.15]} rotY={0.3}/>
    <CardboardBox at={[2.0,0.302,1.15]} rotY={0.1} w={0.36} h={0.26} d={0.28} shadow={false}/>
    <NoticeBoard at={[2.4,0,-1.0]} rotY={-0.6} shown={ramp(L,0.5,3.5)*9} hi={4}/>
    <RoundTable at={[0.5,0,1.5]} r={0.4}/>
    <ResumePile at={[0.38,TABLE_TOP,1.45]} rotY={0.3}/>
    <PayEnvelope at={[0.68,TABLE_TOP,1.6]} rotY={-0.5} out={ramp(L,2,4)}/>
    <DeliveryBot at={[-1.3+ramp(L,0,6)*1.6,0,2.4]} rotY={Math.PI/2} dist={ramp(L,0,6)*1.6}/>
  </group>;}
  if(sc===3)return <group>
    <HazardSign at={[-1.7,0,-0.9]}/>
    <HazardSign at={[-1.1,0,-1.5]} kind="stop"/>
    <Virus at={[0.2,1.45,-0.7]} t={t}/>
    <Virus at={[0.75,1.2,-1.1]} t={t+2} r={0.1} color="#7d6bc0"/>
    <ClipPile at={[-0.3,0,0.8]} r={0.4} h={0.2} n={260}/>
    <Sea at={[2.45,0,0.4]} w={1.8} d={1.8} t={t}/>
    <SandCastle at={[1.0,0,0.6]} wash={ramp(L,2.5,5.5)}/>
    <CrackedEarth at={[0.2,0,-1.7]} crack={ramp(L,0.5,4)}/>
    <Person at={[-1.9,0,0.7]} rotY={0.9} s={P} cloth={TOWN.CLOTH[5]} hair={TOWN.HAIR[1]}/>
  </group>;
  const tl=0.3*Math.sin(t*1.4);
  return <group>
    <Campfire at={[-1.5,0,0.4]} t={t} s={1.3}/>
    <Person at={[-2.4,0,-0.9]} rotY={0.75} s={P} cloth={TOWN.CLOTH[0]}/>
    {L<3.75&&<Bomb at={[0.5,0,1.2]} burn={ramp(L,0,3.6)} t={t}/>}
    <Explosion at={[0.5,0,1.2]} k={ramp(L,3.6,5.6)} s={0.8}/>
    <Seesaw at={[0.9,0,-1.2]} tilt={tl}
      left={<Sitter at={[0,0,0]} rotY={Math.PI/2} kid legGap={SEESAW_LEGGAP} s={P} cloth={TOWN.CLOTH[5]}/>}
      right={<Sitter at={[0,0,0]} rotY={-Math.PI/2} kid legGap={SEESAW_LEGGAP} s={P} cloth={TOWN.CLOTH[2]} hair={TOWN.HAIR[3]}/>}/>
  </group>;};

const World:React.FC<{s:number,only?:number}>=({s,only})=>{const sc=only??Math.min(4,Math.floor(s/SC));const k=only!==undefined?0.5:ramp(s-sc*SC,0,SC);const c=camAt(sc,k);
  const tt=only!==undefined?sc*SC+3:s;
  return <>
    <SoftCam pos={c.pos} look={c.look} fov={c.fov}/>
    <SoftStage><Scene sc={sc} t={tt}/></SoftStage>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
  </>;};

export const WorkDemo:React.FC<{only?:number}>=({only})=>{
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
  ['AIの玉・神経網・黒い箱',()=><><AICore t={1} think={0.6}/><NeuralNet at={[-1.5,0,-0.3]} rotY={0.3} t={2.5}/><BlackBox at={[1.1,0,0.1]} rotY={-0.4} open={0.6}/></>,[0.4,1.5,3.6],[-0.2,0.6,0],42],
  ['データの漏斗・握手・仮面',()=><><DataFunnel at={[-0.9,0,0]} t={1.3}/><Handshake at={[0.3,1.0,0.2]} s={2} rotY={0.3}/><MaskStand at={[1.0,0,0]} rotY={-0.3}/><MaskStand at={[1.35,0,-0.2]} rotY={-0.5} frown color="#3a3f48"/></>,[0.4,1.3,3.4],[0.2,0.75,0],40],
  ['事務の机の列',()=><OfficeRow n={3} empty={[1]}/>,[1.4,2.0,3.6],[0,0.7,0],42],
  ['箱を運ぶ人・段ボール・掲示板',()=><><BoxCarrier at={[-0.9,0,0.4]} rotY={0.6} walk={0.6}/><CardboardBox at={[-0.1,0,0.6]} open={0.7}/><NoticeBoard at={[0.9,0,-0.3]} rotY={-0.3} hi={4}/></>,[0.2,1.4,3.6],[0,0.75,0],42],
  ['履歴書・給料袋・契約書',()=><><ResumePile at={[-0.2,0,0]} rotY={0.2}/><PayEnvelope at={[0.12,0,0.1]} rotY={-0.4} out={0.8}/><Contract at={[0.38,0,-0.05]} rotY={0.15} signed={1} seal/></>,[0.1,0.55,0.6],[0.1,0,0],40],
  ['標識・ウイルス・クリップ・砂の城',()=><><HazardSign at={[-1.0,0,-0.3]}/><HazardSign at={[-0.55,0,-0.6]} kind="stop"/><Virus at={[0.0,1.0,-0.4]} t={1}/><ClipPile at={[0.0,0,0.5]} r={0.3} h={0.15}/><SandCastle at={[0.9,0,0.2]}/></>,[0.2,1.3,3.2],[0,0.55,0],40],
  ['たき火・爆弾・爆発',()=><><Campfire at={[-0.6,0,0]} t={1}/><Bomb at={[0.2,0,0.2]} burn={0.5} t={1}/><Explosion at={[1.0,0,-0.3]} k={0.35}/></>,[0.2,1.0,2.6],[0.2,0.35,0],40],
  ['シーソー・配達機・ひび割れ',()=><><CrackedEarth at={[1.2,0,0.6]} w={1.2} d={0.9} crack={1}/><DeliveryBot at={[1.2,0.05,0.6]} rotY={-0.6}/><Seesaw at={[-0.6,0,-0.3]} rotY={0.1} tilt={0.2}
    left={<Sitter at={[0,0,0]} rotY={Math.PI/2} kid legGap={SEESAW_LEGGAP} s={P} cloth={TOWN.CLOTH[5]}/>} right={<Sitter at={[0,0,0]} rotY={-Math.PI/2} kid legGap={SEESAW_LEGGAP} s={P} cloth={TOWN.CLOTH[2]}/>}/></>,[0.4,1.8,4.2],[0.2,0.5,0],42],
];
export const WorkClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootWork=()=>(<>
  {CLOSE.map((_,i)=><Composition key={'c'+i} id={`WorkClose${i}`} component={WorkClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}
  <Composition id="WorkDemo" component={WorkDemo} durationInFrames={WORK_DUR} fps={30} width={1920} height={1080}/>
</>);
