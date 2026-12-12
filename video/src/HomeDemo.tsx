// 家の中の7つの物の部品キット（HomeKit）の見本。1部品ずつのアップ（HomeClose0〜）
import React from 'react';
import {AbsoluteFill,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam} from './SoftKit';
import {HouseKey,KeyRing,FloorPlan7,DeskPhone,RoboTaxi,PhoneUI,ChildDesk,ClinicCounter,FrontDoor,Randoseru,RecoTV,DoorCam,HomeHelper} from './HomeKit';
import {TextRoot} from './TextFit';

const SANS='"Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const CLOSE:[string,()=>any,number[],number[],number][]=[
  ['家の鍵（1本）と鍵束（7本・青＝AIに渡した鍵）',()=><><HouseKey at={[-0.55,0,0.1]} s={1.3} rotY={0.3}/><KeyRing at={[0.35,0,0]} n={7} ai={3}/></>,[0.1,1.35,1.45],[0,0.0,0.05],36],
  ['間取り図の7つの灯り（暖色＝あなた／青＝AI／灰＝消灯）',()=><FloorPlan7 st={[1,1,1,0,0,2,0]}/>,[0.3,4.3,3.0],[0,0,0.1],38],
  ['受話器つきの固定電話',()=><><DeskPhone at={[-0.3,0,0]}/><DeskPhone at={[0.35,0,0]} lift={0.7} color="#3f7a5a"/></>,[0.1,0.65,0.9],[0,0.06,0],36],
  ['ロボタクシー（運転席は空）',()=><RoboTaxi spin={0.6} rotY={0.5}/>,[0.9,0.7,1.5],[0,0.2,0],36],
  ['スマホ（はい／いいえ・着信）',()=><><PhoneUI at={[-0.28,0,0]} ui="approve"/><PhoneUI at={[0.28,0,0]} ui="ring"/></>,[0,0.35,1.7],[0,0.22,0],34],
  ['子どもの机・連絡帳・タブレット・ランドセル',()=><ChildDesk screen={1}/>,[1.5,1.6,2.3],[0.15,0.4,0.1],38],
  ['診察の受付（診察券・体温計・看板）',()=><ClinicCounter/>,[0.5,1.5,2.7],[0.3,0.8,0],40],
  ['居間のテレビ（おすすめ）',()=><RecoTV hi={2}/>,[0.4,1.1,2.9],[0,0.85,0],38],
  ['玄関ドアベルのカメラ',()=><DoorCam seen={1}/>,[0.6,1.2,1.5],[0,1.05,0],34],
  ['家庭用ロボ（ドアを開ける）',()=><HomeHelper reach={0.8}/>,[1.5,1.0,2.6],[0,0.75,0],36],
  ['玄関ドア（錠7つ・青＝AIの錠）',()=><FrontDoor n={7} ai={6}/>,[0.5,1.3,3.2],[0,1.05,0],40],
];
export const HomeClose:React.FC<{i:number}>=({i})=>{const c=CLOSE[i];
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={c[2]} look={c[3]} fov={c[4]}/><SoftStage>{c[1]()}</SoftStage>
    </ThreeCanvas>
    <TextRoot><div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(255,255,255,0.9)',fontFamily:SANS,fontWeight:700,fontSize:30,color:SOFT.INK,whiteSpace:'nowrap'}}>{c[0]}</div></TextRoot>
  </AbsoluteFill>;};
export const RootHome=()=>(<>{CLOSE.map((_,i)=><Composition key={i} id={`HomeClose${i}`} component={HomeClose} defaultProps={{i}} durationInFrames={1} fps={30} width={1920} height={1080}/>)}</>);
