// 兵器の部品キット（WeaponKit）の見本：静止画（アップ4枚）
import React from 'react';
import {AbsoluteFill,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam} from './SoftKit';
import {Tank,FighterJet,AttackDrone,Missile,MissileLauncher,Warship,Soldier,WarTable} from './WeaponKit';
import {Sea} from './StoryKit';
import {Person,TOWN} from './TownKit';
import {PERSON_S} from './LifeKit';
import {TextRoot} from './TextFit';
const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const C:[string,()=>any,number[],number[]][]=[
  ['戦車・ミサイル発射車・兵士',()=><><Tank at={[-1.15,0,0.2]} rotY={0.6} turret={-0.5} aim={0.1}/><MissileLauncher at={[1.15,0,-0.3]} rotY={-0.5} raise={0.6}/><Soldier at={[-0.05,0,-1.0]} rotY={0.2}/><Soldier at={[0.4,0,-1.15]} rotY={-0.2} face="smile"/></>,[0.6,2.1,5.2],[0,0.5,-0.2]],
  ['戦闘機・無人機・ミサイル',()=><><FighterJet at={[-0.8,1.4,0]} rotY={0.9} bank={0.25} t={1}/><AttackDrone at={[1.0,1.7,-0.5]} rotY={-0.6} t={1}/><Missile at={[0.4,0.9,0.8]} rotY={1.2} pitch={0.15} t={1}/></>,[0.5,1.6,4.6],[0,1.2,0]],
  ['軍艦',()=><><Sea w={6} d={3.2}/><Warship at={[0,0.063,0]} rotY={0.35} s={0.8}/></>,[1.6,1.6,3.6],[0,0.4,0]],
  ['作戦室の地図台',()=><><WarTable/><Person at={[-1.4,0,0.2]} rotY={1.4} s={PERSON_S} cloth="#3f4a66" face="flat"/><Soldier at={[1.45,0,-0.2]} rotY={-1.5}/><Person at={[0.2,0,-1.05]} rotY={0} s={PERSON_S} cloth={TOWN.CLOTH[6]} hairStyle="bob" skirt="#3f4a66" pants={TOWN.SKIN[0]} face="flat"/></>,[0.4,2.4,3.4],[0,0.8,0]],
];
export const WeaponClose:React.FC<{i:number}>=({i})=>{const c=C[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}><ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
    <SoftCam pos={c[2]} look={c[3]} fov={42}/><SoftStage>{c[1]()}</SoftStage></ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootWeapon=()=>(<>{C.map((_,i)=><Composition key={i} id={`WeaponClose${i}`} component={WeaponClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}</>);
