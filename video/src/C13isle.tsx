// 12本目B（檻）冒頭30秒：昼のミニチュアの湖。まん中の島に金色の大きな鳥かご型の檻（戻ってくる場所）。扉に鍵が5つ
// 作りの決まり：物は上面の高さから置く／立体に文字は書かない（札は画面に重ねる）／影はShade／半透明を重ねない
import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {getInputProps} from 'remotion';
import {SceneLint} from './SceneLint';
import {RBox,Shade} from './SoftKit';
import {Person,House,Building,StreetLamp,Bench,Tree,Bush,Cloud,Mountain,TOWN} from './TownKit';
import {Padlock} from './StoryKit';
import {GuardTower} from './LifeKit';
import {NoticeBoard} from './WorkKit';
import {Swarm} from './HeroKit';
import {AiNet} from './AIDesign';
import {st,en,at,cl,ease} from './c13tscript';
const LINT=!!(getInputProps() as any).lint;
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
export type Pose={pos:THREE.Vector3,look:THREE.Vector3,fov:number};
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
const GOLD='#e2b553',GOLD2='#c4963a';
// ===== 寸法 =====
export const LAKE_R=5.4;
export const ISL={r:1.95,h:0.2};export const ISL_TOP=ISL.h+0.006;   // 島の上面（芝の板の上）
export const CG={r:1.0,h:1.5,base:0.1};export const CG_Y=ISL_TOP+CG.base; // 檻の床の高さ
export const AI_Y=CG_Y+0.78;
export const GAP_A=0;                     // 穴（格子が1本ない所）の向き：+x
export const DOOR_A=Math.PI/2;           // 扉の向き：+z（手前）
export const LOCK_N=5;
export const lockPos=(i:number)=>[0,CG_Y+0.32+i*0.24,CG.r+0.075];   // 鍵の中心（上から1→5の順は画面で決める）
// 鍵が開く：本編で1つずつ。冒頭では閉じたまま（u6 で1つ揺れる）
export const lockShake=(s:number,i:number)=>i===2&&s>st('u6')+0.4&&s<st('u6')+2.2?Math.sin((s-st('u6'))*38)*0.12*Math.sin(Math.PI*cl((s-st('u6')-0.4)/1.8)):0;
// ===== 檻 =====
const BAR=0.012;
const Cage:React.FC<{s:number}>=({s})=>{const n=32;const bars=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;
    if(Math.abs(Math.atan2(Math.sin(a-GAP_A),Math.cos(a-GAP_A)))<0.01)continue;               // 穴：1本ない
    if(Math.abs(Math.atan2(Math.sin(a-DOOR_A),Math.cos(a-DOOR_A)))<0.3)continue;              // 扉の所は扉の格子
    bars.push(<mesh key={i} position={[Math.cos(a)*CG.r,CG_Y+CG.h/2,Math.sin(a)*CG.r]} userData={{allowSink:true}}><cylinderGeometry args={[BAR,BAR,CG.h,6]}/><meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.55}/></mesh>);}
  const ring=(y:number,t=0.016)=><mesh position={[0,y,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[CG.r,t,8,72]}/><meshStandardMaterial color={GOLD2} roughness={0.35} metalness={0.55}/></mesh>;
  // 屋根：半円の骨を8本（Y軸まわり）
  const ribs=Array.from({length:8},(_,i)=><group key={i} rotation={[0,i/8*Math.PI,0]}><mesh userData={{allowSink:true}}><torusGeometry args={[CG.r,BAR*1.2,6,40,Math.PI]}/><meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.55}/></mesh></group>);
  return <group>
    <Shade w={CG.r*2.5} d={CG.r*2.5} at={[0,ISL_TOP,0]} h={CG.h} round o={0.32}/>
    {/* 石の台座 */}
    <mesh position={[0,ISL_TOP+CG.base/2,0]}><cylinderGeometry args={[CG.r+0.1,CG.r+0.14,CG.base,56]}/><meshStandardMaterial color={'#8b8f97'} roughness={0.8}/></mesh>
    {bars}
    {ring(CG_Y+0.02,0.02)}{ring(CG_Y+CG.h*0.36)}{ring(CG_Y+CG.h*0.72)}{ring(CG_Y+CG.h,0.022)}
    <group position={[0,CG_Y+CG.h,0]} scale={[1,0.62,1]}>{ribs}</group>
    {/* てっぺんの吊り輪 */}
    <mesh position={[0,CG_Y+CG.h+CG.r*0.62+0.07,0]} userData={{allowSink:true}}><torusGeometry args={[0.08,0.016,8,24]}/><meshStandardMaterial color={GOLD2} roughness={0.35} metalness={0.55}/></mesh>
    {/* 扉：枠の柱2本・上の横木・扉の格子・まん中のかんぬき棒 */}
    <group rotation={[0,-DOOR_A+Math.PI/2,0]}>
      {[-1,1].map(q=><mesh key={q} position={[Math.sin(q*0.3)*CG.r,CG_Y+CG.h*0.4,Math.cos(q*0.3)*CG.r]} userData={{allowSink:true}}><cylinderGeometry args={[0.024,0.024,CG.h*0.8,10]}/><meshStandardMaterial color={GOLD2} roughness={0.35} metalness={0.55}/></mesh>)}
      {[-0.2,-0.1,0.1,0.2].map(a=><mesh key={a} position={[Math.sin(a)*(CG.r+0.012),CG_Y+CG.h*0.4,Math.cos(a)*(CG.r+0.012)]} userData={{allowSink:true}}><cylinderGeometry args={[BAR,BAR,CG.h*0.8,6]}/><meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.55}/></mesh>)}
      <mesh position={[0,CG_Y+CG.h*0.4,CG.r+0.03]} userData={{allowSink:true}}><cylinderGeometry args={[0.022,0.022,CG.h*0.8,10]}/><meshStandardMaterial color={'#7c858f'} roughness={0.3} metalness={0.7}/></mesh>
      {Array.from({length:LOCK_N},(_,i)=>{const p=lockPos(i);return <group key={i} position={[p[0],p[1]-0.045,p[2]]} rotation={[0,0,lockShake(s,i)]} userData={{float:true,allowSink:true}}><Padlock s={0.36} at={[0,0,0]} open={0}/></group>;})}
    </group>
  </group>;};
// 光の手：アカツキから、格子の穴（+x）を通って外の箱へ伸びる（u2）
const Reach:React.FC<{s:number}>=({s})=>{const k=sm((s-st('u2')-1.0)/2.2);const out=fo2(s,st('u2')+0.8,en('u2')+0.4);if(k<=0||out<=0)return null;const L=0.2+1.3*k;
  return <group position={[0.18,AI_Y-0.05,0]} rotation={[0,0,-Math.PI/2-0.5]} userData={{float:true,allowSink:true,lintSkip:true}}>
    <mesh position={[0,L/2,0]} userData={{lintSkip:true,float:true}}><cylinderGeometry args={[0.014,0.026,L,10]}/><meshBasicMaterial color={'#ffb070'} toneMapped={false}/></mesh>
    <mesh position={[0,L,0]} userData={{lintSkip:true,float:true}}><sphereGeometry args={[0.05,14,10]}/><meshBasicMaterial color={'#ffe0bd'} toneMapped={false}/></mesh></group>;};
const fo2=(s:number,a:number,b:number)=>Math.min(cl((s-a)/0.3),cl((b-s)/0.4));
// 檻の外の箱（パスワードの入った箱のつもり）。島の上面に置く
const Prize:React.FC=()=><group position={[1.55,ISL_TOP,-0.2]}><Shade w={0.32} d={0.24} at={[0,0,0]} h={0.2} o={0.3}/><RBox w={0.26} h={0.16} d={0.18} r={0.025} at={[0,0,0]} color={'#4f7fb5'}/><RBox w={0.08} h={0.03} d={0.03} r={0.01} at={[0,0.16,0]} color={'#2f3a4a'} shadow={false}/></group>;
// ===== 島 =====
const Island:React.FC<{s:number}>=({s})=>{const nb=s>=st('u3')-0.2;const shown=nb?Math.round(2+16*cl((s-st('u3')-0.3)/3.2)):0;const sw=fo2(s,st('u3')+0.4,st('u4')+0.6);
  return <group>
    <mesh position={[0,ISL.h/2,0]}><cylinderGeometry args={[ISL.r,ISL.r+0.12,ISL.h,64]}/><meshStandardMaterial color={'#d9c49a'} roughness={0.9}/></mesh>
    <mesh position={[0,ISL.h+0.003,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[ISL.r-0.06,64]}/><meshStandardMaterial color={'#8cc56f'} roughness={0.95}/></mesh>
    <Cage s={s}/>
    {/* 檻の中：アカツキ。u3 で小さな粒の群れに分かれる */}
    <group userData={{float:true,allowSink:true,lintSkip:true}}><AiNet f={s*30} p={[0,AI_Y,0]} s={0.36*(1-0.5*sw)} power={0.55} n={46}/></group>
    {sw>0&&<group userData={{float:true,allowSink:true,lintSkip:true}}><Swarm at={[0,AI_Y,0]} s={0.55*sw} t={s} power={0.5}/></group>}
    {/* 檻の中の奥：内緒の掲示板（u3 で紙が増える） */}
    <NoticeBoard at={[0,CG_Y,-0.62]} w={0.95} h={0.62} n={18} strings={6} shown={nb?shown:0} seed={3}/>
    <Prize/><Reach s={s}/>
    {[[-1.45,0.6],[1.3,1.1],[-1.2,-1.1]].map(([x,z],i)=><Bush key={i} at={[x,ISL_TOP,z]} s={0.7} seed={i+3}/>)}
  </group>;};
// ===== 橋 =====
const BR={z0:ISL.r-0.1,z1:LAKE_R+0.4,w:0.7,y:0.2};
const Bridge:React.FC=()=>{const L=BR.z1-BR.z0;const zs=Array.from({length:5},(_,i)=>BR.z0+0.4+i*(L-0.8)/4);
  return <group position={[0,0,0]}>
    {zs.map((z,i)=>[-1,1].map(q=><mesh key={i+'_'+q} position={[q*(BR.w/2-0.05),BR.y/2,z]} userData={{allowSink:true}}><cylinderGeometry args={[0.035,0.035,BR.y,10]}/><meshStandardMaterial color={'#7a5536'} roughness={0.8}/></mesh>))}
    <RBox w={BR.w} h={0.05} d={L} r={0.015} at={[0,BR.y,(BR.z0+BR.z1)/2]} color={'#b88a5a'} shadow={false} sink/>
    {[-1,1].map(q=><RBox key={q} w={0.04} h={0.04} d={L} r={0.01} at={[q*(BR.w/2-0.02),BR.y+0.05+0.22,(BR.z0+BR.z1)/2]} color={'#8a6243'} shadow={false} sink/>)}
    {zs.map((z,i)=>[-1,1].map(q=><RBox key={i+'r'+q} w={0.04} h={0.22} d={0.04} r={0.01} at={[q*(BR.w/2-0.02),BR.y+0.05,z]} color={'#8a6243'} shadow={false} sink/>))}
  </group>;};
// ===== 岸の人たち（島を見ている） =====
const CROWD:[number,number,number,number][]=[[-1.4,6.2,0.15,0],[-1.0,6.75,0.05,1],[-1.9,6.9,0.25,2],[1.2,6.25,-0.1,3],[1.75,6.7,-0.2,4],[-0.95,7.2,0.1,5],[2.4,6.3,-0.3,6],[-3.6,6.1,0.35,7]];
export const PHONE_P=[1.2,6.25];   // スマホを持つ人（u7 で画面に札）
const Shore:React.FC<{s:number}>=({s})=><group>
  {CROWD.map(([x,z,r,i])=><Person key={i} at={[x,0.006,z]} rotY={Math.PI+r} cloth={TOWN.CLOTH[i%TOWN.CLOTH.length]} hair={TOWN.HAIR[i%TOWN.HAIR.length]} kid={i===1||i===6} old={i===5} hairStyle={i%2?(['bob','long','pony','bun'] as any)[i%4]:undefined} skirt={i%2?TOWN.CLOTH[(i+2)%TOWN.CLOTH.length]:undefined} wave={i===1&&s<3.5?Math.sin(s*6)*0.5+0.5:0}/>)}
  <Person at={[-4+((s*0.32)%8),0.006,7.9]} rotY={Math.PI/2} cloth={'#4f9b8f'} walk={s*7}/>
  <group position={[-3.3,0,5.95]} scale={0.55}><GuardTower at={[0,0,0]} rotY={Math.PI*1.15} h={3.0}/></group>
  {[[-3.4,6.9,0.5],[3.6,7.1,-0.5]].map(([x,z,r],i)=><Bench key={i} at={[x,0.006,z]} rotY={Math.PI+r}/>)}
  {[[-0.75,5.9],[0.75,5.9]].map(([x,z],i)=><StreetLamp key={i} at={[x,0,z]}/>)}
</group>;
// ===== 湖・まわりの町 =====
const Lake:React.FC<{s:number}>=({s})=><group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]}><circleGeometry args={[LAKE_R,72]}/><meshStandardMaterial color={'#6fbad3'} roughness={0.35} metalness={0.1}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.006,0]}><ringGeometry args={[LAKE_R,LAKE_R+0.35,72]}/><meshStandardMaterial color={'#e3d3ad'} roughness={0.95}/></mesh>
  {/* 島のまわりの波紋：不透明の細い輪がゆっくり広がる */}
  {[0,1,2].map(i=>{const u=((s*0.18+i/3)%1);const r=ISL.r+0.25+u*2.6;return <mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,0.006,0]}><ringGeometry args={[r,r+0.03,72]}/><meshStandardMaterial color={'#a6dbea'} roughness={0.4}/></mesh>;})}
</group>;
const Surround:React.FC<{s:number}>=({s})=><group>
  {[[-4.6,4.6],[4.7,4.4],[-6.2,1.5],[6.2,1.2],[-6.0,-2.4],[6.1,-2.8],[-3.8,-5.6],[3.9,-5.7],[-1.2,-6.6],[1.5,-6.4],[-5.0,6.6],[5.2,6.8]].map(([x,z],i)=><Tree key={i} at={[x,0,z]} s={1.15} seed={i+1}/>)}
  {[[-6.8,3.6],[6.9,3.4],[-2.6,-6.2],[2.8,-6.1]].map(([x,z],i)=><Bush key={i} at={[x,0,z]} seed={i}/>)}
  <Building at={[-5.6,0,-9.0]} w={1.8} d={1.4} h={3.6} floors={9} wall={TOWN.WALL[3]} entrance={false}/>
  <Building at={[5.8,0,-9.2]} w={1.6} d={1.3} h={4.2} floors={10} wall={TOWN.WALL[2]} entrance={false}/>
  <Building at={[-2.4,0,-9.8]} w={1.5} d={1.2} h={2.6} floors={6} wall={TOWN.WALL[1]} entrance={false}/>
  <Building at={[2.4,0,-10.0]} w={1.7} d={1.2} h={3.0} floors={7} wall={TOWN.WALL[0]} entrance={false}/>
  <House at={[-7.4,0,-1.0]} rotY={Math.PI/2} roof={TOWN.ROOF[1]}/>
  <House at={[7.4,0,-1.2]} rotY={-Math.PI/2} roof={TOWN.ROOF[2]}/>
  <Mountain at={[-10,0,-19]} h={4.5} r={4}/><Mountain at={[1,0,-21]} h={6} r={5}/><Mountain at={[11,0,-18]} h={4} r={3.6}/>
  <Cloud at={[-4,6.5,-8]} s={1.6} drift={s*0.15} seed={1}/><Cloud at={[3,7.2,-10]} s={2.0} drift={s*0.1} seed={4}/><Cloud at={[7,6.0,-6]} s={1.3} drift={s*0.12} seed={7}/>
</group>;
// ===== カメラ：3〜4秒ごとに構図を変える =====
type Shot=[number[],number[],number];
const SH=(p:number[],l:number[],f=40):Shot=>[p,l,f];
export const SEG=():[number,Shot,Shot][]=>[
  [0,SH([6.5,7.2,11.5],[0,0.9,0],38),SH([2.8,2.6,5.6],[0,1.0,0],38)],                              // 空から島の檻へ
  [st('u2')-0.1,SH([1.2,2.0,4.4],[0.9,0.15,-0.1],40),SH([1.1,1.85,3.9],[0.9,0.15,-0.1],40)],        // 穴から伸びる手
  [st('u3')-0.1,SH([1.0,2.3,3.6],[0,0.9,-0.4],40),SH([0.7,2.1,3.1],[0,0.9,-0.45],40)],          // 中の掲示板と群れ
  [st('u4')-0.05,SH([-1.5,1.25,9.4],[-0.6,0.9,0],38),SH([-1.4,1.2,8.9],[-0.6,0.95,0],38)],             // 岸の見張り塔ごしに島
  [st('u5')-0.1,SH([-0.9,1.05,8.6],[0,0.85,0],40),SH([-0.7,1.0,8.0],[0,0.9,0],40)],               // 見ている人たちの後ろから
  [st('u6')-0.1,SH([0.9,1.3,3.7],[0,1.15,0.8],40),SH([0.7,1.25,3.3],[0,1.15,0.8],40)],            // 扉の鍵
  [st('u7')-0.1,SH([2.6,0.85,7.9],[0.9,0.55,5.6],40),SH([2.4,0.8,7.6],[0.9,0.55,5.6],40)],         // スマホを持つ人
  [st('u8')-0.1,SH([0.35,1.2,3.5],[0,1.12,1.05],40),SH([0.3,1.15,3.15],[0,1.12,1.05],40)],     // 5つの鍵
  [st('u9')-0.1,SH([0,1.5,3.6],[0,0.9,0],40),SH([4.5,5.6,11.5],[0,0.8,0],38)],                     // 引いて島の全景へ
];
let _seg:any=null;const segs=()=>_seg??(_seg=SEG());
export const pose=(s:number):Pose=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;const a=S[i][0],b=i<S.length-1?S[i+1][0]:a+6;const u=sm((s-a)/(b-a));const [A,B]=[S[i][1],S[i][2]];
  const L=(x:number[],y:number[])=>V(x[0]+(y[0]-x[0])*u,x[1]+(y[1]-x[1])*u,x[2]+(y[2]-x[2])*u);return {pos:L(A[0],B[0]),look:L(A[1],B[1]),fov:A[2]+(B[2]-A[2])*u};};
export const scr=(p:Pose,v:number[],W2=1920,H2=1080)=>{const c=new THREE.PerspectiveCamera(p.fov,W2/H2,0.1,300);c.position.copy(p.pos);c.lookAt(p.look);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(v[0],v[1],v[2]).project(c);const sn=(x:number)=>Math.round(x/3)*3;return [sn((q.x+1)/2*W2),sn((1-q.y)/2*H2),q.z];};
const Cam:React.FC<{p:Pose}>=({p})=>{const {camera}=useThree();const c=camera as THREE.PerspectiveCamera;c.position.copy(p.pos);c.lookAt(p.look);if(c.fov!==p.fov){c.fov=p.fov;c.updateProjectionMatrix();}return null;};
export const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const sky='#cfe6f2';
  return <><Cam p={p}/><color attach="background" args={[sky]}/><fog attach="fog" args={[sky,18,42]}/>
    <hemisphereLight args={['#fff6e6','#9bb37f',0.95]}/><ambientLight intensity={0.3}/>
    <directionalLight position={[6,10,6]} intensity={1.45} color={'#fff0d8'}/>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[70,70]}/><meshStandardMaterial color={TOWN.GRASS} roughness={0.95}/></mesh>
    <Lake s={s}/><Island s={s}/><Bridge/><Shore s={s}/><Surround s={s}/>
    {LINT&&<SceneLint s={s} tag={'島'}/>}</>;};
export {ease,at,en};
