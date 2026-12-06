// 12本目B 試作1分：3Dの場面（研究所のAIを試す部屋＝檻の中のアカツキ／AIを閉じ込める5枚の扉の廊下）
// 作りの決まり：高さは上面から置く／文字は立体に書かず画面に重ねる／影は形を決めた影（Shade）／半透明を重ねて入れ替えない
import React from 'react';
import * as THREE from 'three';
import {getInputProps} from 'remotion';
import {useThree} from '@react-three/fiber';
import {SceneLint} from './SceneLint';
import {RBox} from './SoftKit';
import {RoomShell,Window,Desk,WallClock,OfficeChair,SecurityCam,Door,GlassPartition,DESK_TOP} from './RoomKit';
import {DesktopPC} from './InfraKit';
import {Cage} from './PropKit';
import {AiNet} from './AIDesign';
import {st,en,cl} from './c13script';
const LINT=!!(getInputProps() as any).lint;
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};

// ================= 場所 =================
export const C0=V(0,0,0);    // 研究所：AIを試す部屋（檻）
export const D0=V(40,0,0);   // 5枚の扉の廊下（たとえ）
export const DOOR_Z=[3.0,1.2,-0.6,-2.4,-4.2];export const DOOR_X=-1.3;export const DOOR_W=0.9,DOOR_H=2.05;
export const CAGE_H=1.0,CAGE_R=0.5;
export const aiPos=(two:boolean,i=0):number[]=>two?[i?0.95:-0.95,0.62,0]:[0,0.62,0];

// ================= カメラ =================
type Shot=[THREE.Vector3,THREE.Vector3,number];
type Seg=[number,string,Shot,Shot];
const sh=(o:THREE.Vector3,p:number[],l:number[],f=40):Shot=>[o.clone().add(V(p[0],p[1],p[2])),o.clone().add(V(l[0],l[1],l[2])),f];
const DW:Shot=sh(D0,[0.3,1.6,6.0],[-0.5,1.2,-4],50);
const sg=(t:number,pl:string,a:Shot,b:Shot):Seg=>[t,pl,a,b];
// 場所：N=夜の研究所（檻1つ）、T=夜の研究所（檻2つ）、C=昼の研究所、D=扉の廊下、-=2Dの画面（後ろは廊下）
export const SEG=():Seg[]=>[
  sg(0,'N',sh(C0,[0.15,1.25,2.7],[0,0.62,0],38),sh(C0,[0.1,1.15,1.9],[0,0.62,0],36)),
  sg(st('h3')-0.1,'N',sh(C0,[1.9,1.05,1.3],[0.2,0.7,0],38),sh(C0,[1.6,1.0,1.0],[0.3,0.7,0],36)),
  sg(st('h4')-0.1,'-',DW,DW),                 // 掲示板（2D）
  sg(st('h5')-0.1,'T',sh(C0,[0,1.45,3.6],[0,0.6,0],40),sh(C0,[0,1.3,2.9],[0,0.6,0],40)),
  sg(st('h6')-0.15,'-',DW,DW),                // 証拠・スマホ（2D）
  sg(st('h8')-0.15,'D',DW,sh(D0,[0.25,1.6,4.0],[-0.6,1.2,-4],48)),
  sg(st('h9')-0.1,'D',sh(D0,[0.45,1.55,-0.6],[-1.3,1.1,-4.4],40),sh(D0,[0.4,1.5,-1.4],[-1.3,1.1,-4.3],38)),
  sg(en('h9')+0.3,'-',DW,DW),                 // タイトル
  sg(st('c1')-0.4,'D',sh(D0,[0.55,1.5,5.0],[-1.3,1.1,3.0],44),sh(D0,[0.45,1.45,4.4],[-1.3,1.1,3.0],40)),
  sg(st('c2')-0.1,'C',sh(C0,[2.6,1.6,3.3],[0,0.7,0],44),sh(C0,[1.9,1.45,2.5],[0,0.7,0],42)),
];
let _seg:Seg[]|null=null;const segs=()=>_seg??(_seg=SEG());
export const place=(s:number)=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;return S[i][1];};
export type Pose={pos:THREE.Vector3,look:THREE.Vector3,fov:number};
export const pose=(s:number):Pose=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;const [a,,A,B]=S[i];const b=i<S.length-1?S[i+1][0]:a+20;const u=sm((s-a)/(b-a));
  return {pos:A[0].clone().lerp(B[0],u),look:A[1].clone().lerp(B[1],u),fov:A[2]+(B[2]-A[2])*u};};
export const scr=(p:Pose,v:number[],W2=1920,H2=1080)=>{const c=new THREE.PerspectiveCamera(p.fov,W2/H2,0.1,300);c.position.copy(p.pos);c.lookAt(p.look);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(v[0],v[1],v[2]).project(c);const sn=(x:number)=>Math.round(x/3)*3;return [sn((q.x+1)/2*W2),sn((1-q.y)/2*H2)];};
export const isNight=(s:number)=>place(s)==='N'||place(s)==='T';
const Rig:React.FC<{p:Pose}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= 研究所：AIを試す部屋 =================
// 光の手：檻の中のアカツキから、格子の隙間を通って外へ伸びる（h3）
const Reach:React.FC<{s:number}>=({s})=>{const k=sm((s-st('h3')-0.6)/1.6);if(k<=0)return null;const L=0.15+0.9*k;
  return <group position={[0,0.62+0.08,0]} rotation={[0,0,-Math.PI/2+0.12]} userData={{float:true}}>
    <mesh position={[0,L/2+0.12,0]}><cylinderGeometry args={[0.012,0.02,L,10]}/><meshBasicMaterial color={'#ffb070'} toneMapped={false}/></mesh>
    <mesh position={[0,L+0.12,0]}><sphereGeometry args={[0.035,14,10]}/><meshBasicMaterial color={'#ffd2a8'} toneMapped={false}/></mesh></group>;};
// 線のない会話：2つの檻の間を、光の粒が線なしで行き来する（h5）
const Hops:React.FC<{s:number}>=({s})=>{const t=s-st('h5');if(t<0.3)return null;
  return <group userData={{float:true}}>{Array.from({length:5},(_,i)=>{const u=((t*0.55+i/5)%1);const dir=i%2?1:-1;const x=dir*(-0.95+1.9*u);const y=0.75+0.42*Math.sin(Math.PI*u);
    return <mesh key={i} position={[x,y,0.0]}><sphereGeometry args={[0.022,10,8]}/><meshBasicMaterial color={i%2?'#8fe0ff':'#ffd2a8'} toneMapped={false}/></mesh>;})}</group>;};
const Lab:React.FC<{s:number,night:boolean,two:boolean}>=({s,night,two})=><group position={C0}>
  <RoomShell w={8} d={6} h={2.9} at={[0,0,-0.5]} open={['front']} wall={night?'#9aa1ae':'#eef0f2'} floor={'tile'}/>
  <Window at={[-4,0,-1.6]} rotY={Math.PI/2} w={1.6} h={1.3} sill={0.9}/>
  <SecurityCam at={[1.4,2.55,-3.5]} rotY={-0.4}/>
  <WallClock at={[-1.6,2.25,-3.5]} hour={night?2.2:10.4}/>
  {/* 奥：サーバーの棚が並ぶ（AIが動いている機械） */}
  <GlassPartition at={[0,0,-2.3]} w={6} h={1.5} sill={0.9}/>
  <Desk at={[2.4,0,-3.0]} w={1.4} d={0.7}/>
  <DesktopPC at={[2.3,DESK_TOP,-3.1]} tower={false} accent={'#f2a65a'} on={1}/>
  {/* 手前左：研究者の机（夜は誰もいない） */}
  <Desk at={[-2.6,0,0.4]} w={1.4} d={0.7} rotY={Math.PI/2}/>
  <DesktopPC at={[-2.75,DESK_TOP,0.4]} rotY={Math.PI/2} tower={false} accent={'#6fb3d2'} on={1}/>
  <OfficeChair at={[-2.0,0,0.4]} rotY={-Math.PI/2}/>
  {/* 檻：中にアカツキ */}
  {(two?[0,1]:[0]).map(i=>{const p=aiPos(two,i);return <group key={i}>
    <Cage at={[p[0],0,0]} r={CAGE_R} h={CAGE_H} n={22} color={'#8d96a3'}/>
    <group userData={{float:true}}><AiNet f={s*30+i*40} p={[p[0],p[1]+0.08,p[2]]} s={0.22} power={night?0.55:0.45} n={46}/></group></group>;})}
  {!two&&night&&<Reach s={s}/>}
  {two&&<Hops s={s}/>}
</group>;

// ================= 5枚の扉の廊下（たとえ） =================
const Padlock:React.FC<{at:number[],open:number}>=({at,open})=><group position={at as any} userData={{float:true}}>
  <RBox w={0.08} h={0.09} d={0.03} r={0.01} at={[0,0,0]} color={'#c9a24a'} shadow={false}/>
  <mesh position={[0,0.09+0.03*open,0.015]}><torusGeometry args={[0.028,0.007,8,20,Math.PI]}/><meshStandardMaterial color={'#9aa3ab'} metalness={0.6} roughness={0.3}/></mesh></group>;
const Hall:React.FC<{s:number}>=({s})=><group position={D0}>
  <RoomShell w={2.6} d={12} h={2.7} at={[0,0,0]} open={['front']} wall={'#e9e4da'}/>
  {DOOR_Z.map((z,i)=><group key={i} position={[DOOR_X,0,z]} rotation={[0,Math.PI/2,0]}>
    <Door at={[0,0,0]} w={DOOR_W} h={DOOR_H} open={0} color={i===4?'#b9c2cc':'#f4f1ea'}/>
    <Padlock at={[DOOR_W/2-0.1,DOOR_H*0.36,0.03]} open={0}/>
  </group>)}
  {/* 天井の明かり（廊下の奥まで続く） */}
  {[4,1.5,-1,-3.5].map(z=><mesh key={z} position={[0,2.69,z]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[0.5,1.2]}/><meshBasicMaterial color={'#fffaf0'} toneMapped={false}/></mesh>)}
</group>;

export const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const pl=place(s);const night=pl==='N'||pl==='T';
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[night?'#0e1118':'#f1e6d6']}/>
    <hemisphereLight args={['#fff6ea',night?'#2a2f42':'#b89c7c',night?0.4:1.15]}/>
    <ambientLight intensity={night?0.06:0.2}/>
    {!night&&<directionalLight position={[3,8,5]} intensity={1.35} color={'#ffffff'}/>}
    {night&&<pointLight position={[0,2.2,0.6]} intensity={3.0} distance={5} color={'#cfe0ff'}/>}
    {(pl==='N'||pl==='T'||pl==='C')&&<Lab s={s} night={night} two={pl==='T'}/>}
    {(pl==='D'||pl==='-')&&<Hall s={s}/>}
  </>;};
