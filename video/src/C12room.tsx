// 12本目A：定点の部屋＝「あなたの部屋」（試し10秒：春夏秋冬の予告）
// 奥の壁 z=-3 に月めくりカレンダーと付箋（C12world と同じ物）。机・窓・スマホ・コーヒー・ベッド
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,getInputProps,delayRender,continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint,HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {zfontsReady} from './zfonts';
import {RoomShell,Window,Desk,Plant,WallClock,OfficeChair,Mug,DeskLamp,Bookshelf,DESK_TOP} from './RoomKit';
import {DesktopPC} from './InfraKit';
import {Bed,Rug,Phone} from './PropKit';
import {Calendar,Notes,WZ,V,Pose} from './C12world';
import {CalTxt,O89,Sub,SoftGrain} from './Cine12';
import {st,cl,FPS} from './c12script';
const LINT=!!(getInputProps() as any).lint;
export const R12_FROM=45.05;export const R12_DUR=Math.round(10.9*FPS);
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
// カメラ：部屋の入口から、ゆっくりカレンダーへ寄る
const A={pos:V(-0.15,1.55,1.5),look:V(0.0,1.25,-3),fov:50};
const B={pos:V(0.4,1.6,0.2),look:V(0.4,1.78,-3),fov:44};
export const rpose=(s:number):Pose=>{const u=sm((s-R12_FROM-0.3)/9.5);return {pos:A.pos.clone().lerp(B.pos,u),look:A.look.clone().lerp(B.look,u),fov:A.fov+(B.fov-A.fov)*u};};
const Cam:React.FC<{p:Pose}>=({p})=>{const {camera}=useThree();const c=camera as THREE.PerspectiveCamera;c.position.copy(p.pos);c.lookAt(p.look);if(c.fov!==p.fov){c.fov=p.fov;c.updateProjectionMatrix();}return null;};
// 部屋：幅3.8m・奥行3.5m（奥の壁 z=-3）。左に窓と机、右にベッド
const MyRoom:React.FC<{s:number}>=({s})=><group>
  <RoomShell w={3.8} d={3.5} h={2.5} at={[0,0,-1.25]} open={['front']} wall={'#efe6d8'}/>
  <Window at={[-1.9,0,-1.7]} rotY={Math.PI/2} w={1.3} h={1.2} sill={0.85}/>
  <Calendar s={s}/><Notes s={s}/>
  <WallClock at={[-1.1,2.05,WZ]} hour={21.4+s/3600} r={0.13}/>
  {/* 机のまわり：モニター・スマホ・コーヒー・電気スタンド */}
  <Desk at={[-1.1,0,-2.62]} w={1.3} d={0.7} drawer={true}/>
  <DesktopPC at={[-1.2,DESK_TOP,-2.82]} rotY={0} tower={false} accent={'#7cc47f'}/>
  <Phone at={[-0.66,DESK_TOP,-2.42]} rotY={-0.3}/>
  <Mug at={[-0.6,DESK_TOP,-2.78]} color={'#d9423b'}/>
  <DeskLamp at={[-1.6,DESK_TOP,-2.78]} rotY={0.5}/>
  <OfficeChair at={[-1.05,0,-2.0]} rotY={Math.PI+0.25}/>
  {/* 右：ベッドと小さい本棚、植物。床に敷物 */}
  <Bed at={[1.32,0,-1.05]} rotY={0} color={'#a9c4d9'}/>
  <Bookshelf at={[1.62,0,-2.82]} w={0.46} h={1.0} n={3} seed={5}/>
  <Plant at={[0.95,0,-2.75]} s={1.4} seed={4}/>
  <Rug at={[0.0,0,-1.2]} w={1.6} d={1.1} color={'#d9c9a8'} edge={'#b89a6a'}/>
</group>;
export const Room12:React.FC=()=>{const [fh]=React.useState(()=>delayRender('fonts12r'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(fh));},[fh]);
  const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=R12_FROM+f/FPS;const p=rpose(s);const END=R12_DUR/FPS;
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:50,position:[0,1.6,2],near:0.02,far:100}}>
      <Cam p={p}/><color attach="background" args={['#f1e6d6']}/>
      <hemisphereLight args={['#fff6e8','#8a7a66',0.9]}/><ambientLight intensity={0.35}/>
      <directionalLight position={[-4,4,1]} intensity={1.3} color={'#fff1dc'}/>
      <MyRoom s={s}/>
      {LINT&&<SceneLint s={s} tag={'部屋'}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot><CalTxt s={s} p={p}/><O89 s={s}/><Sub s={s}/></TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    <Sequence from={Math.round((st('o8')-R12_FROM)*FPS)} layout="none"><Audio src={staticFile('z12/009.wav')}/></Sequence>
    <Audio src={staticFile('z12/bgm.mp3')} startFrom={Math.round(R12_FROM*FPS)} volume={(fr:number)=>0.09*Math.min(1,fr/15)*Math.min(1,(R12_DUR-fr)/30)}/>
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-f/8),cl((f/FPS-(END-0.4))/0.4))}}/>
  </AbsoluteFill>;};
