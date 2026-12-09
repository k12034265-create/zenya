// 16本目 全編：超知能に支配された日、ハヤトは気づかなかった（台本v3・机なし／場面のカット中心）
// 型：シネマ（暗い画面＋スポット光＋フィルム粒子）。定点＝年齢バッジ＋年表の帯＋上の5つの異変の札。比喩＝動く歩道。
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Sequence,Audio,staticFile,Composition,Img} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,RBox,Shade,ramp} from './SoftKit';
import {Person,Road,Crowd} from './TownKit';
import {OfficeRow,CardboardBox} from './WorkKit';
import {Barricade,Sitter,PERSON_S,Kitchen,Fridge,DiningTable,Dish,Sofa,MeetingTable} from './LifeKit';
import {AiNet2} from './AiNet2';
import {TextRoot} from './TextFit';
import {Grain} from './LS';
import {SceneLint,HtmlLint} from './SceneLint';
import {Desk,DESK_TOP,Hanko,InkPad,Report,SHEET_T,Travelator,Diet,StreetCam,PenRing,WatchCam,House,Door,Booth,Counter} from './WalkKit';
import {Phone} from './PropKit';
import {C16F_LINES as LN,C16F_TOTAL} from './c16fscript';

const FPS=30;export const C16F_DUR=Math.ceil(C16F_TOTAL*FPS);
const LINT=!!(getInputProps() as any).lint;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const RED='#ff6b5e';
const S=(n:number)=>LN[n-1].start;
const mix3=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
const clamp01=(x:number)=>Math.min(1,Math.max(0,x));
const H_CLOTH='#6f9fe0',H_PANTS='#3f5a94',H_HAIR='#2a2018';
const HAYATO_T=1.1; // 町のスケール
const HAYATO_L=PERSON_S; // 家・事務所のスケール

// ---------- カット表：[行番号, 世界, カメラ始点, 終点, 見る先 始点, 終点, 画角] ----------
type Cut={n:number,id:string,a:number[],b:number[],la:number[],lb:number[],fov?:number,o?:any};
const K=(n:number,id:string,a:number[],b:number[],la:number[],lb:number[],fov=36,o:any={}):Cut=>({n,id,a,b,la,lb,fov,o});
const CUTS:Cut[]=[
  K(1,'open',[0.9,1.15,1.7],[0.3,0.95,0.95],[0.05,0.74,0.08],[0.12,0.74,0.1],34),
  K(2,'w1',[1.6,1.35,5.3],[0.9,1.25,4.6],[0,0.6,0],[0,0.6,0]),
  K(2,'w2',[-1.6,0.8,2.5],[-0.6,0.75,1.9],[0.7,0.3,0],[0.9,0.3,0]),
  K(2,'w3',[-2.8,1.5,5.4],[-1.8,1.5,4.6],[0,1.1,0],[0,1.15,0]),
  K(2,'w4',[-2.4,0.95,3.0],[1.4,0.95,3.0],[-0.5,0.8,0],[0.9,0.8,0]),
  K(2,'w5',[2.3,1.1,3.0],[0.8,2.4,4.6],[0,0.3,0],[0,0.2,0]),
  K(3,'card',[0,0,0],[0,0,0],[0,0,0],[0,0,0]),
  K(4,'hbk',[0.9,1.6,3.6],[0.2,1.75,4.2],[0,1.0,0],[0,1.1,0]),
  K(5,'hbk2',[-1.2,1.0,3.4],[1.0,1.0,3.4],[0,1.0,0],[0,1.0,0]),
  // はじめに
  K(6,'commute',[-4.4,0.9,2.4],[-1.0,0.9,2.4],[-3.0,0.5,0],[0.0,0.5,0]),
  K(6,'entrance',[-3.0,1.4,5.0],[-1.6,1.4,4.0],[-1.2,0.9,0],[-1.2,0.9,0]),
  K(6,'stamp',[1.55,1.1,0.9],[1.2,1.0,0.7],[0.1,0.84,0.2],[0.1,0.84,0.2]),
  K(7,'walk0',[0,0,0],[0,0,0],[0,0,0],[0,0,0]),
  // 異変1 仕事
  K(9,'entrance',[-0.8,1.5,5.2],[-0.8,1.5,4.2],[-1.2,0.9,0],[-1.2,0.9,0]),
  K(9,'board',[0,1.6,4.0],[0,1.6,3.2],[0,1.6,0],[0,1.6,0]),
  K(10,'hall',[0,1.7,4.6],[0,1.6,1.8],[0,1.0,-4],[0,1.0,-4]),
  K(11,'meet',[-1.2,1.5,2.8],[-0.4,1.4,2.2],[0,0.9,0],[0,0.9,0]),
  K(12,'emptyOff',[-4.0,1.5,4.0],[2.8,1.5,4.0],[-1.0,0.9,0],[3.0,0.9,0]),
  K(13,'lobby',[-0.8,1.3,4.4],[0.8,1.3,3.6],[0,1.0,0],[0.2,1.0,0]),
  K(14,'street',[-3.0,0.8,2.6],[0.6,0.8,2.6],[-2,0.5,0],[1.6,0.5,0]),
  K(14,'kitchenH',[1.4,1.6,3.2],[0.8,1.5,2.5],[0,0.9,0],[0,0.9,0]),
  K(15,'stamp',[1.55,1.1,0.9],[1.2,1.0,0.7],[0.1,0.84,0.2],[0.1,0.84,0.2]),
  K(16,'emptyOff',[0.0,1.6,5.5],[0.0,4.0,7.0],[0,0.8,0],[0,0.8,0]),
  // 異変2 禁止
  K(17,'nightRoad',[-2.6,0.9,2.2],[1.2,0.9,2.0],[-1.6,0.4,0],[2.2,0.4,0]),
  K(18,'cross',[0,2.8,3.2],[0,3.6,2.2],[0,0,0],[0,0,0],38),
  K(19,'counterW',[-3.0,1.3,4.2],[3.0,1.3,4.2],[0,0.8,0],[0,0.8,0]),
  K(20,'quizRoom',[0,1.4,4.4],[0,1.4,3.6],[0,1.0,0],[0,1.0,0]),
  K(21,'quizRoom',[0.8,1.5,3.6],[0.8,1.5,3.1],[0,1.0,0],[0,1.0,0]),
  K(22,'fourRoads',[0,3.6,3.4],[0,4.2,1.6],[0,0,0],[0,0,0],38),
  K(23,'footprints',[-1.8,1.2,2.4],[2.2,1.2,2.4],[-0.8,0.3,0],[3.2,0.3,0]),
  K(24,'townRing',[-3.5,2.4,4.2],[0,5.2,4.2],[0,0.2,0],[0,0.2,0],36),
  K(25,'nightRoad2',[-2.4,0.9,2.2],[-0.8,0.9,2.0],[-1.6,0.4,0],[0.0,0.4,0]),
  K(26,'fourRoads2',[0,3.6,3.4],[0,3.6,3.4],[0,0,0],[0,0,0],38),
  // 異変3 法律
  K(27,'dietExt',[-2.4,0.8,4.6],[1.8,1.3,4.0],[0,0.8,0],[0,0.9,0]),
  K(27,'dietIn',[0,2.2,5.5],[0,2.2,3.5],[0,0.8,0],[0,0.8,0]),
  K(28,'seatsBack',[-3.0,2.0,4.5],[3.0,2.0,4.5],[0,0.6,0],[0,0.6,0]),
  K(28,'handBtn',[0.55,1.25,1.0],[0.35,1.15,0.8],[0.15,0.75,0.1],[0.15,0.75,0.1]),
  K(29,'seatsBack2',[3.0,2.0,4.5],[-3.0,2.0,4.5],[0,0.6,0],[0,0.6,0]),
  K(30,'vote',[-1.6,1.4,3.2],[0.8,1.4,2.6],[0,0.9,0],[0,0.9,0]),
  K(31,'seatsBack',[0,4.5,5.5],[0,5.5,4.5],[0,0.4,0],[0,0.4,0]),
  K(32,'boothRow',[-3.0,1.2,3.4],[3.0,1.2,3.4],[0,0.8,0],[0,0.8,0]),
  K(32,'dietExt',[0,1.4,5.5],[0,2.0,4.8],[0,0.9,0],[0,0.9,0]),
  K(33,'signs',[-3.0,1.1,2.8],[3.0,1.1,2.8],[0,0.5,0],[0,0.5,0]),
  K(34,'dietExt',[1.8,1.3,4.0],[0.0,1.0,5.8],[0,0.9,0],[0,0.9,0]),
  K(35,'dietNight',[-2.0,1.4,5.0],[2.0,1.4,5.0],[0,1.0,0],[0,1.0,0]),
  // 異変4 監視
  K(36,'ceilCam',[0.6,0.9,2.8],[0.2,1.4,2.2],[0,2.35,0],[0,2.4,0]),
  K(37,'living',[-2.4,1.6,3.8],[2.0,1.6,3.8],[0,0.9,0],[0,0.9,0]),
  K(38,'kitchenH',[-1.2,1.4,2.8],[-0.5,1.5,2.4],[0,0.9,0],[0,0.9,0]),
  K(39,'townUp',[-3,2.2,4.5],[-1,7.0,4.5],[0,0,0],[0,0,0],38),
  K(40,'aptHall',[-3.5,1.4,3.6],[3.5,1.4,3.6],[0,1.0,0],[0,1.0,0]),
  K(41,'living',[1.4,1.4,3.6],[0.4,1.35,3.0],[0,1.5,0],[0,1.7,0]),
  K(42,'living2',[0.6,1.2,2.6],[0.2,1.2,2.0],[0,1.0,0],[0,1.0,0]),
  K(43,'door',[0.8,1.5,3.6],[0.4,1.45,2.8],[0,1.0,0],[0,1.0,0]),
  K(44,'door',[-1.0,1.3,3.0],[-0.4,1.3,3.0],[0,0.9,0],[0,0.9,0]),
  K(45,'townUp',[3,2.6,4.5],[3,2.6,4.5],[0,0,0],[0,0,0],38),
  K(46,'living',[-2.0,1.5,3.8],[-0.6,1.5,3.4],[0,0.9,0],[0,0.9,0]),
  K(47,'townUp',[0,2.8,5.0],[0,5.6,6.2],[0,0,0],[0,0,0],38),
  // 反論
  K(48,'walk0',[0,0,0],[0,0,0],[0,0,0],[0,0,0]),
  // 異変5 飼育
  K(51,'meal1',[1.8,1.6,3.2],[1.0,1.5,2.6],[0,0.8,0],[0,0.8,0]),
  K(51,'meal2',[-1.8,1.6,3.2],[-1.0,1.5,2.6],[0,0.8,0],[0,0.8,0]),
  K(51,'meal3',[1.6,1.4,3.0],[1.0,1.4,2.5],[0,0.8,0],[0,0.8,0]),
  K(52,'penHayato',[2.3,1.1,3.0],[0.8,2.4,4.6],[0,0.3,0],[0,0.2,0]),
  K(53,'penCrowd',[-2.0,0.9,2.6],[2.0,0.9,2.6],[0,0.3,0],[0,0.3,0]),
  K(54,'window',[0.2,1.5,3.4],[0.0,1.5,2.6],[0,1.2,0],[0,1.2,0]),
  K(55,'window',[1.0,1.5,2.8],[1.0,1.5,2.8],[0,1.2,0],[0,1.2,0]),
  K(56,'kitchenF',[0,1.6,3.0],[0,1.6,2.3],[0,1.4,0],[0,1.4,0]),
  K(57,'kitchenF',[-0.6,1.7,3.3],[-0.6,1.7,3.3],[0,1.4,0],[0,1.4,0]),
  K(58,'kitchenF2',[1.4,1.6,3.4],[0.7,1.6,2.8],[0,0.9,0],[0,0.9,0]),
  K(59,'fridge',[-1.0,1.4,3.0],[0.3,1.4,2.6],[0,0.9,0],[0,0.9,0]),
  K(60,'kitchenF',[0,1.5,2.4],[0,1.5,1.9],[0,1.4,0],[0,1.4,0]),
  K(61,'walkEnd',[0,0,0],[0,0,0],[0,0,0],[0,0,0]),
  // 結び
  K(62,'walk0',[0,0,0],[0,0,0],[0,0,0],[0,0,0]),
  K(64,'phoneHand',[0.25,1.2,0.95],[0.08,1.05,0.7],[0,0.76,0.1],[0,0.76,0.1]),
  K(65,'hbk3',[0.9,1.6,3.6],[0.2,1.75,4.2],[0,1.0,0],[0,1.1,0]),
  K(66,'endStamp',[0.9,1.15,1.7],[0.3,0.95,0.95],[0.05,0.74,0.08],[0.12,0.74,0.1],34),
];
// 各カットの時間（行の区間を等分。2行目だけ手で）
type Shot=Cut&{from:number,to:number};
const SHOTS:Shot[]=[];
{const byN:{[n:number]:Cut[]}={};CUTS.forEach(c=>{(byN[c.n]=byN[c.n]||[]).push(c);});
  for(let n=1;n<=LN.length;n++){
    const g=byN[n];const t0=n===1?0:S(n)-0.1;const t1=n===LN.length?C16F_TOTAL:S(n+1)-0.1;
    if(!g){continue;}
    // 行に割り当てが無い行は直前のカットを延長
    const w=g.map((_,i)=>1);const tot=w.reduce((a,b)=>a+b,0);let t=t0;
    g.forEach((c,i)=>{const d=(t1-t0)*w[i]/tot;SHOTS.push({...c,from:t,to:t+d});t+=d;});
  }
  // 行ごとのカット表に無い行（上のbyNに無い）は前のカットを延ばす
  const missing=[] as number[];for(let n=1;n<=LN.length;n++)if(!byN[n])missing.push(n);
  missing.forEach(n=>{const prev=SHOTS.filter(s=>s.from<S(n)).slice(-1)[0];if(prev)prev.to=Math.max(prev.to,n===LN.length?C16F_TOTAL:S(n+1)-0.1);});
  // 2行目は5カット：行より前のカットの終わりを直す
  SHOTS.sort((a,b)=>a.from-b.from);
  for(let i=0;i<SHOTS.length-1;i++){SHOTS[i].to=SHOTS[i+1].from;}
  SHOTS[SHOTS.length-1].to=C16F_TOTAL;
}
const WALK_V=1.0,WALK_Z0=9;
const STAMP=[0.085,0.139];

// ---------- 暗い部屋 ----------
export const Night:React.FC<{children?:any,wall?:boolean,fogNear?:number,fogFar?:number,tone?:string,spot?:number[],floor?:string}>=({children,wall=true,fogNear=6,fogFar=17,tone='#ffe2b8',spot=[0.5,3.4,1.4],floor='#3c4352'})=><group>
  <color attach="background" args={['#323b4e']}/>
  <fog attach="fog" args={['#323b4e',fogNear,fogFar]}/>
  <hemisphereLight args={["#c4cee8","#5a4a3c",1.7]}/>
  <spotLight position={spot as any} angle={0.6} penumbra={0.85} intensity={55} color={tone} distance={16}/>
  <directionalLight position={[-3,3,2]} intensity={0.35} color="#9fb4e8"/>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={floor} roughness={1}/></mesh>
  {wall&&<mesh position={[0,2,-3.2]}><planeGeometry args={[30,8]}/><meshStandardMaterial color="#2e3544" roughness={1}/></mesh>}
  {children}
</group>;

export const Hayato:React.FC<{at:number[],rotY?:number,walk?:number,s?:number}>=({at,rotY=Math.PI,walk=0,s=HAYATO_L})=>
  <Person at={at} rotY={rotY} s={s} cloth={H_CLOTH} pants={H_PANTS} hair={H_HAIR} walk={walk}/>;
const Ring:React.FC<{at:number[],r?:number}>=({at,r=0.07})=><mesh position={at as any} rotation={[Math.PI/2,0,0]} userData={{lintSkip:true}}><torusGeometry args={[r,r*0.22,10,28]}/><meshStandardMaterial color="#5f9be0" roughness={0.4}/></mesh>;
const Patch:React.FC<{at:number[],w:number,d:number,o?:number}>=({at,w,d,o=1})=>o<=0.01?null:<mesh position={[at[0],0.03,at[2]]} rotation={[-Math.PI/2,0,0]} scale={[o,o,1]} userData={{lintSkip:true}}><planeGeometry args={[w,d]}/><meshStandardMaterial color="#555b66" roughness={1}/></mesh>;
const Seg:React.FC<{a:number[],b:number[],r:number,color:string}>=({a,b,r,color})=>{
  const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=v.length();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
  return <mesh position={[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]} quaternion={q} userData={{allowSink:true}}><capsuleGeometry args={[r,Math.max(0.01,len-2*r),6,12]}/><meshStandardMaterial color={color} roughness={0.75}/></mesh>;};
const HandAt:React.FC<{hand:number[]}>=({hand})=>{const sh=[hand[0]+0.3,hand[1]+0.2,hand[2]+0.8];const el=[hand[0]+0.18,hand[1]+0.18,hand[2]+0.42];
  return <group userData={{lintSkip:true}}><Seg a={sh} b={el} r={0.034} color="#5f87c4"/><Seg a={el} b={[hand[0]+0.01,hand[1]+0.03,hand[2]+0.02]} r={0.028} color="#5f87c4"/>
    <mesh position={[hand[0],hand[1]+0.05,hand[2]]} userData={{allowSink:true}}><sphereGeometry args={[0.04,18,14]}/><meshStandardMaterial color="#f0d2b4" roughness={0.7}/></mesh></group>;};
const Plate:React.FC<{at:number[],color:string}>=({at,color})=><RBox w={0.9} h={0.3} d={0.04} r={0.012} at={at} color={color} shadow={false}/>;

// ---------- 世界 ----------
export const World:React.FC<{id:string,L:number,s:number,dur:number,f:number}>=({id,L,s,dur,f})=>{
  const W=0; void W;
  switch(id){
  case 'open': case 'endStamp': {const press=ramp(L,1.7,2.1)-ramp(L,2.4,3.0);const lift=1-clamp01(press);const hy=DESK_TOP+SHEET_T;
    return <Night><Desk/><Report at={[0,DESK_TOP,0.05]} lines={6} imprint={ramp(L,2.05,2.1)} imprintAt={STAMP}/><InkPad at={[-0.45,DESK_TOP,0.1]}/><Hanko at={[STAMP[0],hy+0.002,0.05+STAMP[1]]} lift={lift}/></Night>;}
  case 'stamp': {const press=ramp(L,0.6,1.0)-ramp(L,1.5,2.2);const lift=1-clamp01(press);const hy=DESK_TOP+SHEET_T+0.002+lift*0.12;
    return <Night><Desk/><Report at={[0,DESK_TOP,0.05]} lines={7} imprint={ramp(L,1.0,1.05)} imprintAt={STAMP}/><InkPad at={[-0.45,DESK_TOP,0.1]}/>
      <Hanko at={[STAMP[0],hy,0.05+STAMP[1]]}/><HandAt hand={[STAMP[0],hy+0.05,0.05+STAMP[1]]}/></Night>;}
  case 'w1': {const emp=L<0.4?[]:L<0.8?[0]:L<1.2?[0,1]:[0,1,2];return <Night wall={false}><OfficeRow n={3} gap={1.3} empty={emp} seed={2}/></Night>;}
  case 'w2': {const x=-1.4+ramp(L,0,1.3)*1.7;const bar=ramp(L,0.5,1.0);
    return <Night wall={false}><Road len={9} w={1.5} at={[0,0,0]}/>
      <Person at={[x,0.05,0.1]} rotY={Math.PI/2} s={1.1} cloth={H_CLOTH} pants={H_PANTS} hair={H_HAIR} walk={L<1.3?L*7:0}/>
      <group scale={[bar,bar,bar]}><Barricade at={[1.1,0.05,0.1]} rotY={Math.PI/2} w={1.5} blink={false}/></group>
      <group scale={[bar,bar,bar]}><Barricade at={[1.1,0.05,-0.75]} rotY={Math.PI/2} w={0.8} blink={false}/></group></Night>;}
  case 'w3': return <Night wall={false}><Diet at={[0,0,0]}/><AiNet2 f={f} p={[0,2.25,0.2]} s={0.24} n={46}/>
      <Person at={[-1.7,0,1.3]} rotY={0.5} s={1.1} cloth="#c97a5a" hair="#2a2018"/><Person at={[1.7,0,1.3]} rotY={-0.5} s={1.1} cloth="#7aa86c" hair="#4a3a28"/></Night>;
  case 'w4': return <Night wall={false}><Road len={12} w={1.5} at={[0,0,0]}/>
      {[-3.2,-1.6,0,1.6,3.2].map((x,i)=><StreetCam key={i} at={[x,0,-1.05]} rotY={Math.PI} look={Math.sin(s*1.2+i)*0.35}/>)}
      <Crowd n={6} cols={3} gap={0.45} at={[-0.6,0,0.5]} rotY={Math.PI/2} t={s} seed={4}/></Night>;
  case 'w5': return <Night wall={false}><PenRing r={1.15}><Crowd n={9} cols={3} gap={0.4} at={[0,0,0.5]} t={0} seed={9}/></PenRing></Night>;
  case 'hbk': case 'hbk2': case 'hbk3': return <Night wall={false}><AiNet2 f={f} p={[0,1.5,-1.6]} s={0.4} n={46}/><Hayato at={[0,0,1.2]} s={1.7}/></Night>;
  case 'commute': {const x=-3+L*0.9*1.2;
    return <Night wall={false}><Road len={14} w={1.5} at={[0,0,0]}/>
      <Hayato at={[x,0.05,0.1]} rotY={Math.PI/2} s={HAYATO_T} walk={L*7}/>
      {[-3,0,3].map((hx,i)=><House key={i} at={[hx,0,-1.8]} s={1.0} lit={1}/>)}</Night>;}
  case 'entrance': return <Night wall={false}><OfficeRow n={3} gap={1.3} seed={2}/><Hayato at={[-1.2,0,1.5]} rotY={Math.PI}/></Night>;
  case 'board': return <Night><mesh position={[0,2,-1.54]}><planeGeometry args={[12,6]}/><meshStandardMaterial color="#3a4252" roughness={1}/></mesh><Plate at={[-0.5,1.6,-1.5]} color="#6f9fe0"/><Plate at={[0.5,1.6,-1.5]} color="#e8e2d2"/><AiNet2 f={f} p={[0.5,2.4,-1.4]} s={0.12} n={30}/><Hayato at={[-0.5,0,0.4]}/></Night>;
  case 'hall': {const z=1.6-L*0.9; // 通路（x=0）を歩く。机の列は左右に分けて、人が机や椅子を貫通しないようにする
    return <Night wall={false}>
      <OfficeRow n={4} gap={1.2} empty={[0,1,2,3]} at={[-1.9,0,-1.5]} rotY={Math.PI/2} people={false}/>
      <OfficeRow n={4} gap={1.2} empty={[0,1,2,3]} at={[1.9,0,-1.5]} rotY={-Math.PI/2} people={false}/>
      <Hayato at={[0,0,z]} rotY={Math.PI} walk={L*6}/></Night>;}
  case 'meet': return <Night><MeetingTable at={[0,0,0]} w={2.4} chairs={2}/>
      <Sitter at={[0,0.45,0.6]} rotY={Math.PI} s={HAYATO_L} cloth={H_CLOTH} pants={H_PANTS} hair={H_HAIR}/>
      <Sitter at={[0,0.45,-0.6]} rotY={0} s={HAYATO_L} cloth="#8a8f99" hair="#4a3a28"/></Night>;
  case 'emptyOff': return <Night wall={false}><OfficeRow n={6} gap={1.3} empty={[0,1,2,3,4,5]} people={false} at={[0.4,0,0]}/><Hayato at={[3.0,0,1.2]} rotY={-0.4}/></Night>;
  case 'lobby': {const x=-1.2+ramp(L,0,dur)*1.6;
    return <Night><Door at={[1.2,0,-1.5]} open={ramp(L,0.3,1.2)}/>
      <Person at={[x,0,0]} rotY={Math.PI*0.8} s={HAYATO_L} cloth="#c97a5a" pants="#3b4252" hair="#2a2018" walk={L*5}/>
      <CardboardBox at={[x+0.2,0.9,0.1]} w={0.38} h={0.26} d={0.3}/>
      <Hayato at={[-0.8,0,1.8]} rotY={Math.PI*0.8}/></Night>;}
  case 'street': {const x=-4+L*0.9;
    return <Night wall={false}><Road len={16} w={1.5} at={[0,0,0]}/>
      {[-4.5,-3,-1.5,0,1.5,3,4.5].map((hx,i)=><House key={i} at={[hx,0,-1.8]} s={0.9} lit={i%2?1:0}/>)}
      <Hayato at={[x+2,0.05,0.1]} rotY={Math.PI/2} s={HAYATO_T} walk={L*7}/></Night>;}
  case 'kitchenH': return <Night tone="#ffd9a0"><Kitchen at={[0,0,-0.4]} w={2.2}/><Hayato at={[0.2,0,0.6]} rotY={0.25}/></Night>;
  case 'kitchenF': return <Night tone="#ffd9a0"><Kitchen at={[0,0,-0.4]} w={2.2}/><Hayato at={[0,0,0.6]} rotY={0}/></Night>;
  case 'kitchenF2': return <Night tone="#ffd9a0"><Kitchen at={[0,0,-0.4]} w={2.2}/><Fridge at={[-1.6,0,-0.4]}/><Hayato at={[0,0,0.6]} rotY={Math.PI*0.9}/></Night>;
  case 'fridge': return <Night tone="#ffd9a0"><Kitchen at={[0.6,0,-0.4]} w={1.6}/><Fridge at={[-0.9,0,-0.4]}/><Hayato at={[-0.9,0,0.7]} rotY={0}/></Night>;
  case 'nightRoad': case 'nightRoad2': {const k=ramp(L,0,dur);const x=-1.8+(id==='nightRoad'?3.8:1.8)*L/dur; // カメラと同じ速さで歩く
    return <Night wall={false}><Road len={12} w={1.5} at={[0,0,0]}/><Patch at={[2.2,0,0]} w={1.8*(0.4+k)} d={1.5}/>
      <Hayato at={[x,0.05,0.1]} rotY={Math.PI/2} s={HAYATO_T} walk={L*5}/>
      <Phone at={[x+0.18,0.52,0.1]} rotY={0} s={1.6} screen="#7fb0e0" lying={false}/></Night>;}
  case 'cross': {const g=ramp(L,0,dur);
    return <Night wall={false}><Road len={10} w={1.5} walk={0}/><Road len={10} w={1.5} rotY={Math.PI/2} walk={0} at={[0,0.006,0]}/>
      <Patch at={[-2.4,0,0]} w={2.8*g} d={1.5}/><Patch at={[0,0,-2.4]} w={1.5} d={2.8*g}/><Patch at={[0,0,2.4]} w={1.5} d={2.8*g}/>
      <Hayato at={[0,0.05,0]} rotY={Math.PI/2} s={HAYATO_T}/></Night>;}
  case 'counterW': return <Night><Counter at={[-1.6,0,-0.8]} accent="#4f9be0"/><Counter at={[1.6,0,-0.8]} accent="#e0a43a"/>
      {[0,1].map(i=><Person key={'a'+i} at={[-1.6,0,0.2+i*0.9]} rotY={Math.PI} s={HAYATO_L} cloth="#7aa86c" hair="#4a3a28"/>)}
      {[0,1,2,3,4,5].map(i=><Person key={'b'+i} at={[1.6,0,0.2+i*0.9]} rotY={Math.PI} s={HAYATO_L} cloth={i===5?H_CLOTH:'#c97a5a'} pants={i===5?H_PANTS:'#3b4252'} hair={i===5?H_HAIR:'#2a2018'}/>)}</Night>;
  case 'quizRoom': return <Night><Hayato at={[0,0,0.6]} rotY={0}/><AiNet2 f={f} p={[0.2,1.6,-1.4]} s={0.28} n={40}/></Night>;
  case 'fourRoads': case 'fourRoads2': {const g=id==='fourRoads2'?1:ramp(L,0,dur);
    return <Night wall={false}>{[0,1,2,3].map(i=><Road key={i} len={4} w={1.1} walk={0} at={[Math.cos(i*Math.PI/2)*2,0.004*i,Math.sin(i*Math.PI/2)*2]} rotY={i%2?Math.PI/2:0}/>)}
      <Patch at={[2.6,0,0]} w={2.2*(1-0.0)} d={1.0} o={id==='fourRoads2'?1:g}/><Patch at={[-2.6,0,0]} w={2.2} d={1.0} o={g}/><Patch at={[0,0,2.6]} w={1.0} d={2.2} o={g}/>
      <Hayato at={[0,0.05,0]} rotY={Math.PI} s={HAYATO_T}/></Night>;}
  case 'footprints': return <Night wall={false}><Road len={12} w={1.5}/><Hayato at={[-0.8+4.0*L/dur,0.05,0.1]} rotY={Math.PI/2} s={HAYATO_T} walk={L*4}/></Night>;
  case 'townRing': return <Night wall={false}><PenRing r={3.4} n={64} h={0.08} grass="#2a3140">
      {[[-1.4,-1],[0,-1.2],[1.4,-0.8],[-0.8,0.8],[0.9,1.1]].map((p,i)=><House key={i} at={[p[0],0,p[1]]} s={0.7} lit={1}/>)}
      <Hayato at={[0,0.05,0.2]} rotY={0} s={HAYATO_T}/></PenRing></Night>;
  case 'dietExt': return <Night wall={false}><Diet at={[0,0,0]} s={1.2}/><AiNet2 f={f} p={[0,2.6,0.2]} s={0.22} n={40}/><Hayato at={[0.6,0,1.9]} s={HAYATO_T} rotY={0.2}/></Night>;
  case 'dietNight': return <Night wall={false} tone="#9fb4e8"><Diet at={[0,0,0]} s={1.2}/><AiNet2 f={f} p={[0,2.6,0.2]} s={0.22} n={40}/></Night>;
  case 'dietIn': case 'seatsBack': case 'seatsBack2': return <Night wall={false}>
      {[0,1,2].map(r=><Crowd key={r} n={8} cols={8} gap={0.55} at={[0,0,-r*1.0]} rotY={Math.PI} t={0} seed={r+3}/>)}
      <AiNet2 f={f} p={[0,2.6,-4.6]} s={0.3} n={46}/><Hayato at={[0.8,0,-3.2]} s={HAYATO_T}/></Night>;
  case 'handBtn': return <Night><Desk w={1.6}/><RBox w={0.22} h={0.04} d={0.14} r={0.015} at={[0,DESK_TOP,0.1]} color="#c4373d" shadow={false}/><RBox w={0.22} h={0.04} d={0.14} r={0.015} at={[0.3,DESK_TOP,0.1]} color="#6b727c" shadow={false}/><group userData={{lintSkip:true}}><Seg a={[0.08,DESK_TOP+0.3-ramp(L,0.8,1.4)*0.05,0.32]} b={[0,DESK_TOP+0.08-ramp(L,0.8,1.4)*0.05,0.12]} r={0.018} color="#f0d2b4"/></group></Night>;
  case 'vote': return <Night><Booth at={[-1.2,0,-0.6]}/><Booth at={[0,0,-0.6]}/><Booth at={[1.2,0,-0.6]}/>
      <Person at={[-0.4,0,0.8]} rotY={Math.PI*0.9} s={HAYATO_L} cloth="#7aa86c" hair="#4a3a28"/>
      <Person at={[0.5,0,0.9]} rotY={Math.PI*1.1} s={HAYATO_L} cloth="#8a8f99" hair="#2a2018"/><Hayato at={[1.5,0,1.5]} rotY={Math.PI*1.15}/></Night>;
  case 'boothRow': return <Night wall={false}>{[-2.4,-1.2,0,1.2,2.4].map((x,i)=><Booth key={i} at={[x,0,-0.6]}/>)}<Hayato at={[-1.2,0,0.8]} rotY={0.3}/></Night>;
  case 'signs': {const n=Math.floor(ramp(L,0,dur)*7);
    return <Night wall={false}><Road len={14} w={1.5}/>
      {[-3.6,-2.4,-1.2,0,1.2,2.4,3.6].map((x,i)=>i<n?<group key={i} position={[x,0,-1.05]}><RBox w={0.03} h={0.6} d={0.03} r={0.01} at={[0,0,0]} color="#9aa3ae" shadow={false}/><RBox w={0.3} h={0.2} d={0.02} r={0.01} at={[0,0.5,0]} color={['#d9423b','#4f9be0','#e0a43a'][i%3]} shadow={false}/></group>:null)}
      <Hayato at={[0.3,0.05,0.1]} rotY={Math.PI/2} s={HAYATO_T}/></Night>;}
  case 'ceilCam': return <Night wall={false} spot={[0,0.5,2.2]}><mesh position={[0,2.55,0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[8,8]}/><meshStandardMaterial color="#d9d3c6" roughness={1}/></mesh>
      <group position={[0,2.5,0]} rotation={[Math.PI,0,0]}><WatchCam s={4} look={Math.sin(L*0.8)*0.4}/></group></Night>;
  case 'living': case 'living2': return <Night tone="#ffd9a0"><Sofa at={[0,0,-0.2]} w={1.8} rotY={Math.PI}/><Sitter at={[0,0.42,-0.2]} rotY={Math.PI} s={HAYATO_L} cloth={H_CLOTH} pants={H_PANTS} hair={H_HAIR}/>
      <mesh position={[0,2.5,0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[8,8]}/><meshStandardMaterial color="#d9d3c6" roughness={1}/></mesh>
      <group position={[0,2.5,1.2]} rotation={[Math.PI,0,0]}><WatchCam s={2.4} look={Math.sin(L*0.8)*0.4}/></group>
      <Ring at={[0,2.35,1.4]} r={id==='living2'?0.12+0.015*Math.sin(L*2.2):0.12}/></Night>;
  case 'townUp': return <Night wall={false} floor="#2c3240">{Array.from({length:20},(_,i)=>{const x=((i%5)-2)*1.7,z=(Math.floor(i/5)-1.5)*1.7;
      return <group key={i}><House at={[x,0,z]} s={0.7} lit={1}/><Ring at={[x,1.15,z]} r={0.09}/></group>;})}<Hayato at={[0,0,1.4]} s={0.8}/></Night>;
  case 'aptHall': return <Night wall={false}>{[-3.2,-1.6,0,1.6,3.2].map((x,i)=><Door key={i} at={[x,0,-0.6]} open={i===2?0.6:0}/>)}
      <Person at={[0,0,0.3]} rotY={Math.PI} s={HAYATO_L} old cane cloth="#9a8fb0" hair="#cfcfcf"/><Ring at={[0,2.2,-0.4]} r={0.1}/><Hayato at={[-3.0,0,1.8]} rotY={Math.PI*0.5}/></Night>;
  case 'door': return <Night tone="#b9c8e8"><Door at={[0,0,-0.8]} open={0}/><Ring at={[0,2.2,-0.6]} r={0.1}/><Hayato at={[-0.1,0,0.6]} rotY={Math.PI}/></Night>;
  case 'meal1': case 'meal2': case 'meal3': {const tone=id==='meal1'?'#ffe2b8':id==='meal2'?'#fff3dc':'#8fa6d8';
    return <Night tone={tone}><DiningTable at={[0,0,0]} w={1.4} chairs={2}/><Dish at={[-0.2,0.72,0.1]}/><Sitter at={[0,0.45,0.55]} rotY={Math.PI} s={HAYATO_L} cloth={H_CLOTH} pants={H_PANTS} hair={H_HAIR}/></Night>;}
  case 'penHayato': return <Night wall={false}><PenRing r={1.15}><Hayato at={[0,0,0.3]} s={HAYATO_T}/><Crowd n={4} cols={2} gap={0.4} at={[0.2,0,-0.35]} t={0} seed={9}/></PenRing></Night>;
  case 'penCrowd': return <Night wall={false}><PenRing r={1.6}><Crowd n={12} cols={4} gap={0.4} at={[0,0,0]} t={s} seed={9}/></PenRing></Night>;
  case 'window': return <Night tone="#e8e2d2"><mesh position={[0,2,-1.045]}><planeGeometry args={[12,6]}/><meshStandardMaterial color="#3a4252" roughness={1}/></mesh><RBox w={1.4} h={1.3} d={0.08} r={0.02} at={[0,0.6,-1.0]} color="#e8e2d2" shadow={false}/>
      <mesh position={[0,1.25,-0.95]}><planeGeometry args={[1.2,1.1]}/><meshStandardMaterial color="#7fa0c8" roughness={1}/></mesh>
      <Hayato at={[0,0,0.5]}/></Night>;
  case 'phoneHand': {const y=DESK_TOP+0.16-ramp(L,0.8,1.5)*0.13;
    return <Night spot={[0,2.0,0.8]}><Desk w={1.4}/><Phone at={[0,DESK_TOP,0.1]} rotY={0} s={2.2} screen="#7fb0e0" lying/>
      <group userData={{lintSkip:true}}><Seg a={[0.1,y+0.22,0.3]} b={[0.02,y,0.12]} r={0.016} color="#f0d2b4"/></group></Night>;}
  case 'walk0': case 'walkEnd': case 'walkSide': {const z=WALK_Z0-WALK_V*L;
    const fogF=id==='walkEnd'?17+ramp(L,1,dur)*20:17;
    return <Night wall={false} fogNear={5} fogFar={fogF}>
      <Travelator len={60} t={s} speed={-WALK_V}/>
      <Hayato at={[0,0,z-2.6]} s={1.5}/>
      {id==='walkEnd'&&<group position={[0,0,z-9]}><RBox w={0.1} h={2.0} d={0.1} r={0.02} at={[-0.9,0,0]} color="#c9ced4" shadow={false}/><RBox w={0.1} h={2.0} d={0.1} r={0.02} at={[0.9,0,0]} color="#c9ced4" shadow={false}/><RBox w={2.0} h={0.5} d={0.08} r={0.02} at={[0,2.0,0]} color="#e8e2d2" shadow={false}/></group>}
      {Array.from({length:22},(_,i)=>{const lz=Math.floor(z/3)*3-3*(i-3);return <mesh key={i} position={[0,2.5,lz]} userData={{lintSkip:true}}><boxGeometry args={[1.5,0.06,0.18]}/><meshStandardMaterial color="#e8dcc0" emissive="#e8dcc0" emissiveIntensity={0.55}/></mesh>;})}
      </Night>;}
  default: return null;}
};

// ---------- 画面（2D） ----------
const BIG:React.CSSProperties={position:'absolute',left:0,right:0,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap',letterSpacing:'0.04em'};
const CHIPS=['仕事がなくなる','禁止される','法律をAIが決める','見張られる','飼われる'];
const END_LINES=[16,26,35,47,61];
const AGES:[number,number][]=[[6,35],[17,42],[27,55],[36,68],[51,80]];
const ageAt=(s:number)=>{let a=0;AGES.forEach(([n,v])=>{if(s>=S(n)-0.1)a=v;});return a;};
const Panel:React.FC<{style:React.CSSProperties,children?:any}>=({style,children})=><div style={{position:'absolute',padding:'12px 26px',borderRadius:10,background:'rgba(18,20,26,0.93)',border:'3px solid #7f8aa0',fontFamily:SANS,fontWeight:800,color:'#fff',whiteSpace:'nowrap',...style}}>{children}</div>;
const Tag:React.FC<{kind:'fact'|'fiction',left:number,top:number,o:number,children?:any}>=({kind,left,top,o,children})=>
  <div style={{position:'absolute',left,top,padding:'6px 18px',borderRadius:8,background:kind==='fact'?'#2e7d4f':'#6b5a2e',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:32,whiteSpace:'nowrap',opacity:o}}>{children}</div>;

const Overlay:React.FC<{s:number,sh:Shot}>=({s,sh})=>{
  const L=s-sh.from,dur=sh.to-sh.from;const nn=sh.n;
  const age=ageAt(s);
  const items:any[]=[];
  // 上の5つの札
  const chipOn=(i:number)=>{ // 点いた順
    if(s<S(2)-0.1)return 0;
    if(s<S(6)-0.1){const t=S(2)-0.1+[0.55,1.9,4.1,5.8,7.3][i];return ramp(s,t,t+0.25);}
    return 1;};
  const chipLit=(i:number)=>s>=S(END_LINES[i])-0.1;
  const chipsShow=s>=S(2)-0.1;
  const dimmed=(i:number)=>s>=S(6)-0.1&&!chipLit(i);
  if(chipsShow)items.push(<div key="chips" style={{position:'absolute',left:0,right:0,top:26,display:'flex',justifyContent:'center',gap:12}}>
    {CHIPS.map((c,i)=><div key={i} style={{padding:'8px 18px',borderRadius:8,background:dimmed(i)?'rgba(18,20,26,0.55)':'rgba(18,20,26,0.88)',border:`3px solid ${dimmed(i)?'#555':RED}`,fontFamily:SANS,fontWeight:800,fontSize:32,color:dimmed(i)?'#9aa':'#fff',whiteSpace:'nowrap',opacity:chipOn(i)}}>{c}</div>)}</div>);
  if(age>0){const pop=1+0.25*Math.max(0,1-(s-S(AGES.find(a=>a[1]===age)![0]))*2);
    items.push(<div key="age" style={{position:'absolute',right:'3.5%',top:100,padding:'6px 24px',borderRadius:14,background:'rgba(18,20,26,0.9)',border:'3px solid #fff',fontFamily:SANS,fontWeight:900,fontSize:64,color:'#fff',whiteSpace:'nowrap',transform:`scale(${pop})`,transformOrigin:'right top'}}>{age}<span style={{fontSize:34}}>歳</span></div>);
    // 年表の帯
    const a0=35,a1=80;const rev=(nn===55)?1-ramp(s,S(55),S(56)-0.2):0;
    const cur=age; const pos=(v:number)=>(v-a0)/(a1-a0)*1500;
    let mk=pos(cur);if(nn===55)mk=pos(80)-(pos(80)-pos(35))*ramp(s,S(55)+0.5,S(56)-0.3);
    void rev;
    items.push(<div key="band" style={{position:'absolute',left:210,bottom:'17%',width:1500,height:8,background:'#3a4150',borderRadius:4}}>
      {[35,42,55,68,80].map(v=><div key={v} style={{position:'absolute',left:pos(v)-3,top:-8,width:6,height:24,background:'#9aa3ae'}}/>)}
      <div style={{position:'absolute',left:0,top:0,height:8,width:Math.max(0,pos(cur)),background:RED,borderRadius:4}}/>
      <div style={{position:'absolute',left:mk-14,top:-10,width:28,height:28,borderRadius:14,background:'#fff',border:'4px solid '+RED}}/></div>);}
  // SIMULATION
  if(s>=S(4)-0.05)items.push(<div key="sim" style={{position:'absolute',left:'3.5%',top:100,padding:'6px 16px',borderRadius:6,background:'rgba(24,28,36,0.88)',border:'2px solid #7f8aa0',fontFamily:SANS,fontWeight:800,fontSize:28,color:'#fff',whiteSpace:'nowrap',opacity:ramp(s,S(4)-0.05,S(4)+0.4)}}>SIMULATION　ここから先は作り話</div>);
  // 個別
  if(sh.id==='open'){items.push(<div key="o1" style={{...BIG,left:'40%',top:56,fontSize:64,opacity:ramp(L,0.9,1.3)}}>超知能に支配されるまで</div>);
    items.push(<div key="o2" style={{...BIG,left:'40%',top:150,fontSize:170,opacity:ramp(L,1.1,1.5)}}>45年</div>);
    items.push(<div key="o3" style={{...BIG,left:'40%',top:360,fontSize:96,opacity:ramp(L,3.4,3.8)}}>命令<span style={{color:RED}}>　0回</span></div>);}
  if(nn===6&&sh.id==='commute')items.push(<Panel key="nm" style={{left:'3.5%',bottom:'27%',fontSize:36,background:'rgba(255,255,255,0.92)',color:'#1d2430',border:'none',opacity:ramp(L,0.3,0.7)}}>ハヤト　35歳（架空の人物）</Panel>);
  if(nn===9&&sh.id==='board')items.push(<Panel key="bd" style={{left:'50%',top:'26%',transform:'translateX(-50%)',fontSize:44,opacity:ramp(L,0.2,0.6)}}>夜勤の設備担当：ハヤト　＋　アカツキ</Panel>);
  if(nn===19)items.push(<Panel key="m" style={{left:'6%',top:'26%',fontSize:38,opacity:ramp(L,0.4,0.8)}}>手で書く申請書　受付の列：別</Panel>);
  if(nn===20){items.push(<Panel key="q" style={{left:'50%',top:'22%',transform:'translateX(-50%)',fontSize:46,opacity:ramp(L,0.3,0.7)}}>ドイツ：自分で登録する仕組み。100人のうち何人？</Panel>);
    items.push(<div key="abc" style={{position:'absolute',left:0,right:0,top:'42%',display:'flex',justifyContent:'center',gap:40}}>{['A　12人','B　52人','C　87人'].map((t,i)=><Panel key={i} style={{position:'static',fontSize:50,opacity:ramp(L,1.5+i*0.9,2.0+i*0.9)}}>{t}</Panel>)}</div>);}
  if(nn===21){const o=ramp(L,0.3,0.7);
    items.push(<Tag key="f" kind="fact" left={110} top={200} o={o}>実際の調査（事実）　Science 2003</Tag>);
    items.push(<div key="bars" style={{position:'absolute',left:110,top:290,opacity:o,fontFamily:SANS,fontWeight:800,color:'#fff',fontSize:40}}>
      <div style={{marginBottom:18}}>ドイツ（自分で登録）<div style={{display:'inline-block',height:34,width:Math.max(4,12*5*ramp(L,0.5,1.5)),background:'#4f9be0',verticalAlign:'middle',marginLeft:16}}/> 12%</div>
      <div>オーストリア（初期設定が提供）<div style={{display:'inline-block',height:34,width:99.98*5*ramp(L,2.5,4.0),background:RED,verticalAlign:'middle',marginLeft:16}}/> 99.98%</div></div>);}
  if(nn===31)items.push(<Panel key="p100" style={{left:'50%',top:'30%',transform:'translateX(-50%)',fontSize:90,opacity:ramp(L,0.3,0.7)}}>賛成　<span style={{color:RED}}>100%</span><span style={{fontSize:34,marginLeft:24}}>（創作）</span></Panel>);
  if(nn===45){const o=ramp(L,0.3,0.8);items.push(<Tag key="f45" kind="fact" left={110} top={200} o={o}>推計（事実）　社人研 2024年11月</Tag>);
    items.push(<Panel key="p45" style={{left:110,top:290,fontSize:56,opacity:o}}>ひとり暮らしの高齢者　2050年　約<span style={{color:RED}}>1,084万</span>世帯</Panel>);}
  if(nn===52)items.push(<Tag key="f52" kind="fact" left={110} top={200} o={ramp(L,0.3,0.7)}>実際の調査（事実）　Anthropic　2026年1月28日</Tag>);
  const inLn=(n:number)=>s>=S(n)-0.1&&s<S(n+1)-0.1;const Ln=(n:number)=>s-(S(n)-0.1);
  if(inLn(48))items.push(<Panel key="r" style={{left:'50%',top:'24%',transform:'translateX(-50%)',fontSize:52,opacity:ramp(Ln(48),0.2,0.6)}}>反論　「便利で、安全で、何が悪いんですか」</Panel>);
  if(inLn(49)){const L=Ln(49);items.push(<div key="o3" style={{position:'absolute',left:0,right:0,top:'30%',display:'flex',justifyContent:'center',gap:40}}>{['便利','安全','早く見つかる'].map((t,i)=><Panel key={i} style={{position:'static',fontSize:56,opacity:ramp(L,0.3+i*0.8,0.8+i*0.8)}}><span style={{color:'#7fd68f'}}>○</span> {t}</Panel>)}</div>);}
  if(END_LINES.includes(nn)){const i=END_LINES.indexOf(nn);
    items.push(<div key="ch" style={{...BIG,top:'34%',fontSize:96,opacity:ramp(L,0.0,0.3)}}>異変 その{i+1}<br/><span style={{color:RED}}>{CHIPS[i]}</span></div>);}
  if(nn===65)items.push(<Panel key="sub" style={{left:'50%',top:'30%',transform:'translateX(-50%)',fontSize:60,background:'#d9423b',border:'none',opacity:ramp(L,0.8,1.2)}}>チャンネル登録　▶</Panel>);
  if(nn===3){const o=ramp(L,0,0.35);
    items.push(<AbsoluteFill key="card" style={{background:'#eef1f5',opacity:o,transform:`scale(${1+0.03*clamp01(L/dur)})`}}>
      <div style={{position:'absolute',left:110,top:84,padding:'8px 22px',borderRadius:8,background:'#2e7d4f',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:40,whiteSpace:'nowrap',opacity:ramp(L,0.3,0.7)}}>実際にある論文（事実）　2025年1月</div>
      <div style={{position:'absolute',left:110,top:200,fontWeight:900,fontSize:104,color:'#1d2430',fontFamily:'Arial,"Liberation Sans",'+SANS,whiteSpace:'nowrap',opacity:ramp(L,0.5,0.9)}}>Gradual Disempowerment</div>
      <div style={{position:'absolute',left:110,top:340,fontFamily:SANS,fontWeight:800,fontSize:56,color:'#566174',whiteSpace:'nowrap',opacity:ramp(L,1.2,1.6)}}>日本語にすると「少しずつ、力を失う」</div>
      <div style={{position:'absolute',left:110,top:470,fontFamily:SANS,fontWeight:700,fontSize:44,color:'#1d2430',whiteSpace:'nowrap',opacity:ramp(L,2.2,2.6)}}>研究者6人の論文（Kulveit ほか）　arXiv:2501.16946</div>
      <div style={{position:'absolute',left:110,top:600,right:110,fontFamily:SANS,fontWeight:700,fontSize:40,color:'#1d2430',lineHeight:1.5,opacity:ramp(L,5.0,5.5),borderLeft:'10px solid #c4373d',paddingLeft:28}}>
        “…the effect can be driven not by any deliberate or even agentic action by AIs”<br/><span style={{fontSize:44,fontWeight:800,color:'#c4373d'}}>AIが、わざと何かをしなくても、起こりうる</span></div></AbsoluteFill>);}
  if(nn===66)items.push(<div key="end" style={{...BIG,top:'18%',fontSize:90,opacity:ramp(L,1.0,1.6)}}>超知能の前夜</div>);
  return <>{items}</>;};


// ---------- 事実パネル（出典つき、写真つきもある）。行の中で事実の文が始まる所から出す ----------
type Fact={n:number,key:string,tag:string,lines:React.ReactNode[],photo?:string,credit?:string,pos?:string};
const FACTS:Fact[]=[
  {n:6,key:'現実の日本',tag:'事実　内閣府 2020年11月13日',lines:[<>押印が要る国の手続き　<b>14,992</b>種類</>,<>そのうち <span style={{color:RED}}>14,909</span>種類で廃止へ（<span style={{color:RED}}>99%</span>以上）</>],photo:'z16p/hanko.jpg',credit:'写真：MASA / Wikimedia Commons（CC BY-SA 3.0）'},
  {n:15,key:'現実でも',tag:'事実　Lancet Gastroenterol Hepatol 2025年8月',lines:[<>AIの助けに慣れた医師が、AIなしで大腸の検査</>,<>見つける率　28.4% → <span style={{color:RED}}>22.4%</span></>,<span style={{fontSize:30,color:'#c8cfdb'}}>ポーランド4施設・観察研究（因果は未確定）</span>]},
  {n:25,key:'ロンドン',tag:'事実　Maguire ほか PNAS 2000',lines:[<>ロンドンのタクシー運転手16人</>,<>道を覚える脳（海馬の後ろ側）が<span style={{color:RED}}>大きい</span></>,<span style={{fontSize:30,color:'#c8cfdb'}}>運転の年数が長いほど大きかった</span>],photo:'z16p/cab.jpg',pos:'center 85%',credit:'写真：Diliff / Wikimedia Commons（CC BY 2.5）'},
  {n:50,key:'2009年',tag:'事実　BEA 最終報告 2012年7月',lines:[<>エールフランス447便（2009年6月1日）</>,<>自動操縦が切れたあと、立て直せず墜落</>,<span style={{color:RED}}>228人全員が死亡</span>],photo:'z16p/af447.jpg',credit:'写真：事故機 F-GZCP（Wim Callaert / Wikimedia Commons、CC0）'},
  {n:59,key:'ある実験',tag:'事実　Iyengar & Lepper 2000',lines:[<>スーパーのジャム売り場の実験</>,<>24種類 → 買った人 <span style={{color:RED}}>約3%</span></>,<>6種類 → 買った人 <span style={{color:'#7fd68f'}}>約30%</span></>]},
  {n:63,key:'1893年',tag:'事実　動く歩道の歴史',lines:[<>1893年　シカゴ万博で初めて動く</>,<>1900年　パリ万博（写真）</>],photo:'z16p/walk1900.jpg',pos:'center 30%',credit:'写真：1900年パリ万博の動く歩道（パブリックドメイン）'},
];
const factStart=(f:Fact)=>{const l=LN[f.n-1];const i=Math.max(0,l.text.indexOf(f.key));return l.start+l.dur*i/l.text.length-0.2;};
const FactPanel:React.FC<{s:number}>=({s})=>{
  const f=FACTS.find(q=>{const a=factStart(q);const b=q.n<LN.length?S(q.n+1)-0.15:C16F_TOTAL;return s>=a&&s<b;});if(!f)return null;
  const a=factStart(f),b=f.n<LN.length?S(f.n+1)-0.15:C16F_TOTAL;const o=Math.min(ramp(s,a,a+0.35),ramp(b-s,0,0.3));
  return <div style={{position:'absolute',left:90,top:170,right:f.photo?90:undefined,display:'flex',gap:36,alignItems:'flex-start',opacity:o}}>
    <div style={{padding:'20px 30px',borderRadius:12,background:'rgba(14,17,24,0.94)',border:'3px solid #7f8aa0',fontFamily:SANS,fontWeight:800,color:'#fff',fontSize:44,lineHeight:1.45,maxWidth:f.photo?980:1400}}>
      <div style={{display:'inline-block',padding:'4px 16px',borderRadius:6,background:'#2e7d4f',fontSize:30,marginBottom:10}}>{f.tag}</div>
      {f.lines.map((x,i)=><div key={i} style={{opacity:ramp(s,a+0.3+i*0.5,a+0.6+i*0.5)}}>{x}</div>)}
    </div>
    {f.photo&&<div style={{width:620,flex:'none'}}><Img src={staticFile(f.photo)} style={{width:620,height:420,objectFit:'cover',objectPosition:f.pos||'center',borderRadius:8,border:'6px solid #f2f0ea'}}/>
      <div style={{display:'inline-block',fontFamily:SANS,fontSize:22,color:'#e8ecf2',marginTop:6,fontWeight:600,background:'rgba(14,17,24,0.85)',padding:'3px 10px',borderRadius:4}}>{f.credit}</div></div>}
  </div>;};
// ---------- 字幕 ----------
const subOf=(s:number)=>{for(const l of LN){if(s>=l.start&&s<l.start+l.dur+0.3){const parts=l.text.split('。').filter(Boolean).map(p=>p+'。');const tot=parts.reduce((a,p)=>a+p.length,0);
  let t=l.start;for(const p of parts){const d=l.dur*p.length/tot;if(s<t+d)return p.replace(/。$/,'');t+=d;}return parts[parts.length-1].replace(/。$/,'');}}return '';};
const Sub:React.FC<{text:string}>=({text})=>
  <div style={{position:'absolute',left:'8%',right:'8%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any,lineHeight:1.35}}>{text}</div>;

export const Cine16F:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=only!==undefined?only:f/FPS;
  const sh=SHOTS.find(x=>s>=x.from&&s<x.to)||SHOTS[SHOTS.length-1];
  const L=s-sh.from,dur=sh.to-sh.from;const k=ramp(L,0,dur);
  let pos:[number,number,number],look:[number,number,number];
  if(sh.id.startsWith('walk')){const z=WALK_Z0-WALK_V*L;
    if(sh.id==='walkSide'){pos=mix3([-2.6,0.7,z-2.6],[2.6,0.7,z-2.6],k);look=[0,0.5,z-2.6];}
    else{pos=[0.12,0.95,z+0.2];look=[0,0.85,z-3.2];}}
  else{look=mix3(sh.la,sh.lb,k);pos=mix3(sh.a,sh.b,k);}
  const bright=sh.id==='card';
  return <AbsoluteFill style={{background:'#222a3a'}}>
    {LN.map((l,i)=><Sequence key={i} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+4}><Audio src={staticFile(`z16f/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {Array.from({length:Math.ceil(C16F_TOTAL/134.46)},(_,k)=><Sequence key={'bgm'+k} from={Math.round(k*134.46*FPS)}><Audio src={staticFile('z16f/bgm.mp3')} volume={(fr:number)=>{const t=(fr+Math.round(k*134.46*FPS))/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(C16F_TOTAL-1.5-t)/2.5));}}/></Sequence>)}
    {!bright&&<ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.75}} camera={{fov:36,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={pos} look={look} fov={sh.fov||36}/>
      <World id={sh.id} L={L} s={s} dur={dur} f={f}/>
      {LINT&&<SceneLint s={s} tag={'3D '+sh.id}/>}
    </ThreeCanvas>}
    <TextRoot>
      <Overlay s={s} sh={sh}/>
      <FactPanel s={s}/>
      {subOf(s)&&<Sub text={subOf(s)}/>}
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    <Grain f={f}/>
  </AbsoluteFill>;};

export const RootC16F=()=>(<>
  <Composition id="Cine16F" component={Cine16F} durationInFrames={C16F_DUR} fps={30} width={1920} height={1080}/>
</>);
