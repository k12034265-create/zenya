// 12本目B（檻）全編：昼のミニチュアの湖の島の檻（戻ってくる場所）＋ほかの場面の切り替えとカメラ
// 作りの決まり：物は上面の高さから置く／立体に文字は書かない（札は画面に重ねる）／影はShade／半透明を重ねない
import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {getInputProps} from 'remotion';
import {SceneLint} from './SceneLint';
import {RBox,Shade} from './SoftKit';
import {Person,House,Building,StreetLamp,Bench,Tree,Bush,Cloud,Mountain,TOWN} from './TownKit';
import {Desk,DESK_TOP} from './RoomKit';
import {Display} from './PropKit';
import {Padlock} from './StoryKit';
import {GuardTower} from './LifeKit';
import {NoticeBoard} from './WorkKit';
import {Swarm} from './HeroKit';
import {AiNet} from './AIDesign';
import {SETS,ORG,NIGHT} from './C13fsets';
import {st,en,at,cl,N,ST,DUR,openT,lineAt} from './c13fscript';
const LINT=!!(getInputProps() as any).lint;
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
export type Pose={pos:THREE.Vector3,look:THREE.Vector3,fov:number};
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
const fo2=(s:number,a:number,b:number)=>Math.min(cl((s-a)/0.3),cl((b-s)/0.4));
const inR=(s:number,a:number,b:number)=>s>=st(a)-0.15&&s<(b>=N?1e9:st(b)-0.15);
const GOLD='#e2b553',GOLD2='#c4963a';
// ===== 島の寸法 =====
export const LAKE_R=5.4;export const ISL={r:1.95,h:0.2};export const ISL_TOP=ISL.h+0.006;
export const CG={r:1.0,h:1.5,base:0.1};export const CG_Y=ISL_TOP+CG.base;export const AI_Y=CG_Y+0.78;
export const LOCK_N=5;export const lockPos=(i:number)=>[0,CG_Y+0.32+i*0.24,CG.r+0.075];
export const PHONE_P=[1.2,6.25];export const TOWER_P=[-3.3,0,5.95];export const TOWER_TOP=[-3.3,1.95,5.95];
// 章 k の鍵 = 上から k 番目（i=4-k）
const lockOpen=(s:number,i:number)=>{const k=4-i;const t=openT(k);return cl((s-t)/0.6);};
const lockGone=(s:number,i:number)=>{const k=4-i;return s>openT(k)+1.6;};
const lockShake=(s:number,i:number)=>{const w=(a:number,b:number)=>s>a&&s<b?Math.sin((s-a)*38)*0.12*Math.sin(Math.PI*cl((s-a)/(b-a))):0;
  return i===2?w(st(5)+0.4,st(5)+2.2):i===0?w(st(212)+0.3,st(212)+2.0)+w(st(N-1)+DUR[N-1]-0.6,st(N-1)+DUR[N-1]+0.8):0;};
// ===== 檻 =====
const BAR=0.012;
const Cage:React.FC<{s:number}>=({s})=>{const n=32;const bars=[];
  for(let i=0;i<n;i++){const a=i/n*Math.PI*2;if(i===0)continue;if(Math.abs(Math.atan2(Math.sin(a-Math.PI/2),Math.cos(a-Math.PI/2)))<0.3)continue;
    bars.push(<mesh key={i} position={[Math.cos(a)*CG.r,CG_Y+CG.h/2,Math.sin(a)*CG.r]} userData={{allowSink:true}}><cylinderGeometry args={[BAR,BAR,CG.h,6]}/><meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.55}/></mesh>);}
  const ring=(y:number,t=0.016)=><mesh position={[0,y,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[CG.r,t,8,72]}/><meshStandardMaterial color={GOLD2} roughness={0.35} metalness={0.55}/></mesh>;
  const ribs=Array.from({length:8},(_,i)=><group key={i} rotation={[0,i/8*Math.PI,0]}><mesh userData={{allowSink:true}}><torusGeometry args={[CG.r,BAR*1.2,6,40,Math.PI]}/><meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.55}/></mesh></group>);
  return <group>
    <Shade w={CG.r*2.5} d={CG.r*2.5} at={[0,ISL_TOP,0]} h={CG.h} round o={0.32}/>
    <mesh position={[0,ISL_TOP+CG.base/2,0]}><cylinderGeometry args={[CG.r+0.1,CG.r+0.14,CG.base,56]}/><meshStandardMaterial color={'#8b8f97'} roughness={0.8}/></mesh>
    {bars}{ring(CG_Y+0.02,0.02)}{ring(CG_Y+CG.h*0.36)}{ring(CG_Y+CG.h*0.72)}{ring(CG_Y+CG.h,0.022)}
    <group position={[0,CG_Y+CG.h,0]} scale={[1,0.62,1]}>{ribs}</group>
    <mesh position={[0,CG_Y+CG.h+CG.r*0.62+0.07,0]} userData={{allowSink:true}}><torusGeometry args={[0.08,0.016,8,24]}/><meshStandardMaterial color={GOLD2} roughness={0.35} metalness={0.55}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[Math.sin(q*0.3)*CG.r,CG_Y+CG.h*0.4,Math.cos(q*0.3)*CG.r]} userData={{allowSink:true}}><cylinderGeometry args={[0.024,0.024,CG.h*0.8,10]}/><meshStandardMaterial color={GOLD2} roughness={0.35} metalness={0.55}/></mesh>)}
    {[-0.2,-0.1,0.1,0.2].map(a=><mesh key={a} position={[Math.sin(a)*(CG.r+0.012),CG_Y+CG.h*0.4,Math.cos(a)*(CG.r+0.012)]} userData={{allowSink:true}}><cylinderGeometry args={[BAR,BAR,CG.h*0.8,6]}/><meshStandardMaterial color={GOLD} roughness={0.35} metalness={0.55}/></mesh>)}
    <mesh position={[0,CG_Y+CG.h*0.4,CG.r+0.03]} userData={{allowSink:true}}><cylinderGeometry args={[0.022,0.022,CG.h*0.8,10]}/><meshStandardMaterial color={'#7c858f'} roughness={0.3} metalness={0.7}/></mesh>
    {Array.from({length:LOCK_N},(_,i)=>{if(lockGone(s,i))return null;const p=lockPos(i);const o=lockOpen(s,i);const drop=cl((s-openT(4-i)-0.7)/0.8);
      return <group key={i} position={[p[0],p[1]-0.045-drop*0.25,p[2]+drop*0.15]} rotation={[drop*0.8,0,lockShake(s,i)]} userData={{float:true,allowSink:true}}><Padlock s={0.36} at={[0,0,0]} open={o}/></group>;})}
  </group>;};
const Reach:React.FC<{s:number}>=({s})=>{const on=(a:number)=>s>=st(a)+0.6&&s<en(a)+0.5;const a=on(1)?1:on(24)?24:-1;if(a<0)return null;const k=sm((s-st(a)-1.0)/2.2);const L=0.2+1.3*k;
  return <group position={[0.18,AI_Y-0.05,0]} rotation={[0,0,-Math.PI/2-0.5]}>
    <mesh position={[0,L/2,0]} userData={{lintSkip:true,float:true}}><cylinderGeometry args={[0.014,0.026,L,10]}/><meshBasicMaterial color={'#ffb070'} toneMapped={false}/></mesh>
    <mesh position={[0,L,0]} userData={{lintSkip:true,float:true}}><sphereGeometry args={[0.05,14,10]}/><meshBasicMaterial color={'#ffe0bd'} toneMapped={false}/></mesh></group>;};
const Prize:React.FC=()=><group position={[1.55,ISL_TOP,-0.2]}><Shade w={0.32} d={0.24} at={[0,0,0]} h={0.2} o={0.3}/><RBox w={0.26} h={0.16} d={0.18} r={0.025} at={[0,0,0]} color={'#4f7fb5'}/><RBox w={0.08} h={0.03} d={0.03} r={0.01} at={[0,0.16,0]} color={'#2f3a4a'} shadow={false}/></group>;
// 貼り紙（line 29〜32）：檻の柱に紙
const Notice:React.FC<{s:number}>=({s})=>{const k=sm((s-st(30)-0.3)/0.6);if(!inR(s,29,44)||k<=0)return null;const a=0.75;
  return <mesh position={[Math.cos(a)*(CG.r+0.016),CG_Y+0.75,Math.sin(a)*(CG.r+0.016)]} rotation={[0,Math.PI/2-a,0]} scale={[k,k,1]}><planeGeometry args={[0.2,0.26]}/><meshStandardMaterial color={'#fbf6ea'} roughness={0.9} side={THREE.DoubleSide}/></mesh>;};
// もしも：檻が何重にも（line 221〜232）
const Rings:React.FC<{s:number}>=({s})=>{if(!inR(s,221,233))return null;const k=sm((s-st(221)-0.2)/1.5);
  return <group>{[1.25,1.45,1.65,1.85].map((r,j)=>j/4<k+0.01&&<group key={j}>
    <mesh position={[0,ISL_TOP+0.9-j*0.12,0]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><torusGeometry args={[r,0.014,8,80]}/><meshStandardMaterial color={'#9aa7b6'} metalness={0.5} roughness={0.35}/></mesh>
    {Array.from({length:28+j*4},(_,i)=>{const a=i/(28+j*4)*Math.PI*2+j*0.1;return <mesh key={i} position={[Math.cos(a)*r,ISL_TOP+(0.9-j*0.12)/2,Math.sin(a)*r]} userData={{allowSink:true}}><cylinderGeometry args={[0.008,0.008,0.9-j*0.12,5]}/><meshStandardMaterial color={'#9aa7b6'} metalness={0.5} roughness={0.35}/></mesh>;})}</group>)}</group>;};
// アカツキが檻の中で動いて、外に出ようとする（KOH 12/6「寄りの代わりに、アカツキを動かして外に出ようとする描写」）
// 行ごとに向きを変えて格子まで近づき、押して、少し戻る。
const PROBE:{[i:number]:number}={18:0.5,20:-0.6,22:0.9,23:0.2,29:-0.9,31:0.8,37:-0.3,174:0.6,176:-0.9,179:0.9,185:-0.4,187:0.9,194:-0.8,203:0.3,206:-0.7,235:1.0,243:-0.2,256:0.0};
const aiOff=(s:number)=>{const i=lineAt(s);const a=PROBE[i];if(a===undefined)return {x:0,z:0,p:0};const u=cl((s-st(i))/Math.max(0.5,DUR[i]));
  const go=sm(u/0.35),push=sm((u-0.35)/0.2)*(1-sm((u-0.6)/0.15)),back=sm((u-0.75)/0.25);const d=0.74*go+0.04*push-0.74*back;
  return {x:Math.sin(a)*d,z:Math.cos(a)*d,p:Math.max(push,go*(1-back))};};
// ===== 島 =====
const Island:React.FC<{s:number}>=({s})=>{const sw=Math.max(fo2(s,st(2)+0.4,st(3)+0.6),fo2(s,st(42)+0.5,st(44)));const shown=s<st(2)-0.2?0:s<st(3)?Math.round(2+16*cl((s-st(2)-0.3)/3.2)):18;
  const watch=inR(s,202,212);const moshiWatch=inR(s,222,233);
  return <group>
    <mesh position={[0,ISL.h/2,0]}><cylinderGeometry args={[ISL.r,ISL.r+0.12,ISL.h,64]}/><meshStandardMaterial color={'#d9c49a'} roughness={0.9}/></mesh>
    <mesh position={[0,ISL.h+0.003,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[ISL.r-0.06,64]}/><meshStandardMaterial color={'#8cc56f'} roughness={0.95}/></mesh>
    <Cage s={s}/><Rings s={s}/>
    <group userData={{float:true,allowSink:true,lintSkip:true}}><AiNet f={s*30} p={[aiOff(s).x,AI_Y,aiOff(s).z]} s={0.36*(1-0.5*sw)*(watch?1.15:1)*(1+0.6*aiOff(s).p)} power={0.55+1.1*aiOff(s).p} n={46}/></group>
    {aiOff(s).p>0.01&&(()=>{const o=aiOff(s);const L=Math.hypot(o.x,o.z)||1;const dx=o.x/L,dz=o.z/L;const ext=Math.max(0,o.p-0.55)/0.45;const n=12;
      return <group userData={{float:true,allowSink:true,lintSkip:true}}>
        <mesh position={[o.x,AI_Y,o.z]} scale={0.8+0.5*o.p}><sphereGeometry args={[0.17,32,20]}/><meshStandardMaterial color={'#ffb347'} emissive={'#ff7a10'} emissiveIntensity={1.8} transparent opacity={Math.min(1,o.p*1.3)}/></mesh>
        <mesh position={[o.x,AI_Y,o.z]} scale={1+o.p}><sphereGeometry args={[0.3,32,20]}/><meshBasicMaterial color={'#ffc070'} transparent opacity={0.3*o.p} depthWrite={false}/></mesh>
        {Array.from({length:n},(_,k)=>{const t=k/(n-1);const dist=0.18+t*(0.34+0.5*ext);return <mesh key={k} position={[o.x+dx*dist,AI_Y+0.02*Math.sin(k+3*o.p),o.z+dz*dist]}><sphereGeometry args={[0.035-0.012*t,12,8]}/><meshStandardMaterial color={'#ffe0a0'} emissive={'#ffa030'} emissiveIntensity={2.2} transparent opacity={Math.min(1,o.p*1.5)}/></mesh>;})}
      </group>;})()}
    {sw>0&&<group userData={{float:true,allowSink:true,lintSkip:true}}><Swarm at={[0,AI_Y,0]} s={0.55*sw} t={s} power={0.5}/></group>}
    <NoticeBoard at={[0,CG_Y,-0.62]} w={0.95} h={0.62} n={18} strings={6} shown={shown} seed={3}/>
    <Prize/><Reach s={s}/><Notice s={s}/>
    {/* AI 2027：檻の外に、1つ前の世代の少し小さな見張り役 */}
    {watch&&<group userData={{float:true,allowSink:true,lintSkip:true}}><AiNet f={s*30+90} p={[1.3,ISL_TOP+0.55,0.9]} s={0.17} power={0.45} n={34} col={'#b6c3d1'}/></group>}
    {[[-1.45,0.6],[1.3,1.1],[-1.2,-1.1]].map(([x,z],i)=>!(watch&&i===1)&&<Bush key={i} at={[x,ISL_TOP,z]} s={0.7} seed={i+3}/>)}
    {moshiWatch&&<group userData={{float:true,allowSink:true,lintSkip:true}}>{Array.from({length:36},(_,i)=>{const a=i/36*Math.PI*2;const r=2.6+(i%3)*0.35;return <AiNet key={i} f={s*30+i*7} p={[Math.cos(a)*r,0.5+(i%4)*0.12,Math.sin(a)*r]} s={0.05} power={0.4} n={20} col={inR(s,224,227)&&i===8?'#ff6b5a':'#8fe0ff'}/>;})}</group>}
  </group>;};
const BR={z0:ISL.r-0.1,z1:LAKE_R+0.4,w:0.7,y:0.2};
const Bridge:React.FC=()=>{const L=BR.z1-BR.z0;const zs=Array.from({length:5},(_,i)=>BR.z0+0.4+i*(L-0.8)/4);
  return <group>
    {zs.map((z,i)=>[-1,1].map(q=><mesh key={i+'_'+q} position={[q*(BR.w/2-0.05),BR.y/2,z]} userData={{allowSink:true}}><cylinderGeometry args={[0.035,0.035,BR.y,10]}/><meshStandardMaterial color={'#7a5536'} roughness={0.8}/></mesh>))}
    <RBox w={BR.w} h={0.05} d={L} r={0.015} at={[0,BR.y,(BR.z0+BR.z1)/2]} color={'#b88a5a'} shadow={false} sink/>
    {[-1,1].map(q=><RBox key={q} w={0.04} h={0.04} d={L} r={0.01} at={[q*(BR.w/2-0.02),BR.y+0.05+0.22,(BR.z0+BR.z1)/2]} color={'#8a6243'} shadow={false} sink/>)}
    {zs.map((z,i)=>[-1,1].map(q=><RBox key={i+'r'+q} w={0.04} h={0.22} d={0.04} r={0.01} at={[q*(BR.w/2-0.02),BR.y+0.05,z]} color={'#8a6243'} shadow={false} sink/>))}
  </group>;};
const CROWD:[number,number,number,number][]=[[-1.4,6.2,0.15,0],[-1.0,6.75,0.05,1],[-1.9,6.9,0.25,2],[1.2,6.25,-0.1,3],[1.75,6.7,-0.2,4],[-0.95,7.2,0.1,5],[2.4,6.3,-0.3,6],[-3.6,6.1,0.35,7]];
const Shore:React.FC<{s:number}>=({s})=>{const away=inR(s,191,194);const desk=inR(s,223,233);
  return <group>
  {CROWD.map(([x,z,r,i])=><Person key={i} at={[x,0.006,z]} rotY={away?r*0.5:Math.PI+r} cloth={TOWN.CLOTH[i%TOWN.CLOTH.length]} hair={TOWN.HAIR[i%TOWN.HAIR.length]} kid={i===1||i===6} old={i===5} hairStyle={i%2?(['bob','long','pony','bun'] as any)[i%4]:undefined} skirt={i%2?TOWN.CLOTH[(i+2)%TOWN.CLOTH.length]:undefined} wave={i===1&&s<3.5?Math.sin(s*6)*0.5+0.5:0}/>)}
  <Person at={[-4+((s*0.32)%8),0.006,7.9]} rotY={Math.PI/2} cloth={'#4f9b8f'} walk={s*7}/>
  <group position={[TOWER_P[0],0,TOWER_P[2]]} scale={0.55}><GuardTower at={[0,0,0]} rotY={Math.PI*1.15} h={3.0}/></group>
  {s>=st(105)-0.2&&!desk&&<group userData={{float:true,allowSink:true,lintSkip:true}}><AiNet f={s*30+33} p={TOWER_TOP} s={0.16} power={0.5} n={34} col={'#ffcf8f'}/></group>}
  {[[-3.4,6.9,0.5],[3.6,7.1,-0.5]].map(([x,z,r],i)=><Bench key={i} at={[x,0.006,z]} rotY={Math.PI+r}/>)}
  {[[-0.75,5.9],[0.75,5.9]].map(([x,z],i)=><StreetLamp key={i} at={[x,0,z]}/>)}
  {desk&&<group><Desk at={[2.9,0,7.4]} w={1.0} d={0.55}/><Display at={[2.9,DESK_TOP,7.3]} w={0.6} h={0.3} screen={'#cfe8d6'}/><Person at={[2.9,0.006,7.95]} rotY={Math.PI} cloth={'#6b7280'} glasses/></group>}
</group>;};
const Lake:React.FC<{s:number}>=({s})=><group>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]}><circleGeometry args={[LAKE_R,72]}/><meshStandardMaterial color={'#6fbad3'} roughness={0.35} metalness={0.1}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.006,0]}><ringGeometry args={[LAKE_R,LAKE_R+0.35,72]}/><meshStandardMaterial color={'#e3d3ad'} roughness={0.95}/></mesh>
  {[0,1,2].map(i=>{const u=((s*0.18+i/3)%1);const r=ISL.r+0.25+u*2.6;return <mesh key={i} rotation={[-Math.PI/2,0,0]} position={[0,0.006,0]}><ringGeometry args={[r,r+0.03,72]}/><meshStandardMaterial color={'#a6dbea'} roughness={0.4}/></mesh>;})}
</group>;
const Surround:React.FC<{s:number}>=({s})=>{const glow=inR(s,218,221);
  return <group>
  {[[-4.6,4.6],[4.7,4.4],[-6.2,1.5],[6.2,1.2],[-6.0,-2.4],[6.1,-2.8],[-3.8,-5.6],[3.9,-5.7],[-1.2,-6.6],[1.5,-6.4],[-5.0,6.6],[5.2,6.8]].map(([x,z],i)=><Tree key={i} at={[x,0,z]} s={1.15} seed={i+1}/>)}
  {[[-6.8,3.6],[6.9,3.4],[-2.6,-6.2],[2.8,-6.1]].map(([x,z],i)=><Bush key={i} at={[x,0,z]} seed={i}/>)}
  {([[-5.6,-9.0,1.8,1.4,3.6,9,3],[5.8,-9.2,1.6,1.3,4.2,10,2],[-2.4,-9.8,1.5,1.2,2.6,6,1],[2.4,-10.0,1.7,1.2,3.0,7,0]] as number[][]).map(([x,z,w,d,h,f,c],i)=><group key={i}><Building at={[x,0,z]} w={w} d={d} h={h} floors={f} wall={TOWN.WALL[c]} entrance={false}/>
    {glow&&<group userData={{float:true,allowSink:true,lintSkip:true}}><AiNet f={s*30+i*40} p={[x,h+0.6,z]} s={0.22} power={0.5} n={30}/></group>}</group>)}
  <House at={[-7.4,0,-1.0]} rotY={Math.PI/2} roof={TOWN.ROOF[1]}/><House at={[7.4,0,-1.2]} rotY={-Math.PI/2} roof={TOWN.ROOF[2]}/>
  <Mountain at={[-10,0,-19]} h={4.5} r={4}/><Mountain at={[1,0,-21]} h={6} r={5}/><Mountain at={[11,0,-18]} h={4} r={3.6}/>
  <Cloud at={[-4,6.5,-8]} s={1.6} drift={s*0.15} seed={1}/><Cloud at={[3,7.2,-10]} s={2.0} drift={s*0.1} seed={4}/><Cloud at={[7,6.0,-6]} s={1.3} drift={s*0.12} seed={7}/>
</group>;};
const Isle:React.FC<{s:number}>=({s})=><group><mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[70,70]}/><meshStandardMaterial color={TOWN.GRASS} roughness={0.95}/></mesh><Lake s={s}/><Island s={s}/><Bridge/><Shore s={s}/><Surround s={s}/></group>;

// ===== カメラ =====
type Shot=[number[],number[],number];
const I:{[k:string]:Shot}={
  air:[[6.5,7.2,11.5],[0,0.9,0],38], gap:[[1.2,2.0,4.4],[0.9,0.15,-0.1],40], in:[[1.0,2.3,3.6],[0,0.9,-0.4],40], tower:[[-1.5,1.25,9.4],[-0.6,0.9,0],38],
  crowd:[[-0.9,1.05,8.6],[0,0.85,0],40], door:[[0.9,1.3,3.7],[0,1.15,0.8],40], phone:[[2.6,0.85,7.9],[0.9,0.55,5.6],40], locks:[[0.35,1.2,3.5],[0,1.12,1.05],40],
  wide:[[4.5,5.6,11.5],[0,0.8,0],38], side:[[-3.4,1.7,3.2],[0,1.0,0],40], front:[[0,1.5,4.8],[0,1.0,0],40], twr:[[-1.7,2.0,8.0],[-3.3,1.75,5.95],38],
  low:[[2.2,0.7,3.4],[0,1.2,0],42], back:[[0.6,2.2,-3.6],[0,0.9,0.4],40], desk:[[4.2,1.4,9.2],[2.9,0.8,7.3],38], town:[[1.5,2.2,8.5],[0,2.0,-9],40],
};
const S:{[k:string]:{[n:string]:Shot}}={
  A:{a:[[0.9,1.75,1.7],[0.1,1.25,-1.0],40],b:[[2.2,1.3,1.6],[0.7,0.7,-0.5],40],c:[[2.8,0.9,1.9],[1.5,0.1,0.1],40]},
  W:{a:[[0,1.5,3.6],[0,1.4,-1.6],40],b:[[1.6,1.2,2.4],[-0.2,1.3,-1.4],40],c:[[-1.8,1.4,2.2],[0.3,1.2,-1.0],40],d:[[1.6,1.4,1.9],[1.1,0.8,0.4],40],e:[[0,1.45,1.4],[0,1.4,-1.6],38]},
  K:{a:[[0,1.5,3.8],[0,1.2,-0.6],40],b:[[1.9,1.1,2.2],[0.5,1.2,-0.6],40],c:[[-1.9,1.2,2.0],[-0.4,1.1,-0.6],40],d:[[0,3.2,5.6],[0,0.8,-1.0],40]},
  T:{a:[[0,1.5,2.6],[0,0.9,-0.6],40],b:[[1.6,1.2,1.6],[0,0.95,-0.6],40],c:[[-1.5,1.3,1.8],[0,0.95,-0.6],40]},
  Z:{a:[[0.4,1.5,2.8],[-0.2,0.8,-0.9],40],b:[[0.05,0.85,-0.35],[0.55,0.38,-1.39],42],c:[[-0.55,1.65,1.25],[-0.65,0.5,-1.2],38],d:[[2.6,1.4,3.2],[0,1.0,0.4],40]},
  P:{a:[[0,6.5,6.5],[0,0.6,0],40],b:[[4.2,2.6,4.2],[0,1.4,0],40],c:[[1.9,2.7,2.3],[0,2.3,0],40]},
  S:{a:[[2.6,1.8,3.4],[0,0.9,-0.6],40],b:[[0,1.2,3.0],[0,1.2,-1.0],40],c:[[0,1.4,3.6],[0,0.9,0],42]},
};
// 行ごとの場所とショット（行の番号から）。I=島、ほかは C13fsets
const SC:[number,string,string[]][]=[
  [0,'I',['air']],[1,'I',['gap']],[2,'I',['in']],[3,'I',['tower']],[4,'I',['crowd']],[5,'I',['door']],[6,'I',['phone']],[7,'I',['locks']],[8,'I',['wide']],
  [9,'I',['locks']],[10,'I',['front','side']],[12,'I',['phone']],[13,'A',['a','b','c']],[18,'I',['gap','side','front']],[22,'I',['in','gap']],[24,'I',['gap','crowd']],
  [26,'I',['side','front']],[29,'I',['low','door']],[33,'I',['front','side','back']],[37,'I',['in','front']],[40,'I',['locks']],
  [42,'I',['in','side']],[44,'W',['a','b','c']],[46,'W',['e','b']],[50,'W',['e']],[52,'W',['a','c','b']],[56,'W',['b','c']],[58,'W',['d','a']],[62,'W',['d','e','a']],
  [64,'W',['c','b']],[67,'W',['e','a']],[70,'W',['a']],[75,'W',['e','b','c']],[80,'K',['d','a']],[83,'K',['a','b','c','a']],[89,'I',['locks']],
  [91,'I',['front']],[92,'I',['locks']],[93,'T',['a','b','c']],[99,'T',['a','c']],[103,'T',['b','a']],[105,'I',['twr','tower']],[108,'I',['twr']],[111,'I',['tower','twr']],
  [114,'Z',['d','a','b','c','a','d']],[120,'I',['locks','wide','air']],
  [124,'I',['locks']],[125,'T',['a','b']],[127,'I',['front']],[128,'I',['crowd','wide']],[131,'I',['side','front']],[133,'I',['tower','twr','crowd']],[139,'I',['twr']],
  [142,'W',['a','e','c']],[146,'P',['a','b','c','a']],[150,'I',['wide','air','side']],[154,'S',['a','b','a','b','c']],[159,'S',['c']],[161,'I',['twr','tower','front']],
  [165,'P',['c','b']],[167,'I',['crowd','wide','air']],[171,'I',['locks']],
  [172,'I',['locks']],[173,'I',['door','in','low','in','door']],[178,'I',['wide','locks','side','front','back','in','wide']],[185,'I',['front','in','low','door','side','front']],
  [191,'I',['phone','crowd','phone']],[194,'I',['door','low','crowd']],[197,'I',['wide','front','side']],[200,'I',['air','wide']],[202,'I',['side','in','front','back','in','side','low','in','front','wide']],
  [212,'I',['locks','door']],[214,'I',['wide']],[215,'I',['town','crowd','town']],[218,'I',['town','wide','town']],[221,'I',['air','side','wide']],[223,'I',['desk']],[224,'I',['wide']],[227,'I',['desk']],[229,'I',['wide']],[231,'I',['desk']],
  [233,'I',['front']],[234,'I',['front']],[247,'I',['front']],[249,'I',['phone']],[250,'I',['twr']],[252,'I',['front']],
];
// カメラの決まり（KOH 12/6「短時間で同じ場所をアップしたり戻したりするな」「同じ場所ばかりアップする意味がわからない」）：
// 島の寄り（gap/in/locks/door/low）は見せ場の場面だけ。ほかの行の寄りは正面の中くらいの距離に置きかえる。
const CLOSE=new Set(['gap','in','locks','door','low']);
const CLOSE_OK=new Set([1,7,9,40,89,92,120,124,171,172,212]);
export const placeShot=(s:number)=>{const i=lineAt(s);let k=0;while(k<SC.length-1&&i>=SC[k+1][0])k++;const [i0,pl,shots]=SC[k];let j=Math.min(i-i0,shots.length-1);
  // 6.5秒をこえる行は真ん中で次のショットへ切る
  const half=DUR[i]>6.5&&s>st(i)+DUR[i]/2;let nm=shots[(j+(half?1:0))%shots.length];const a=half?st(i)+DUR[i]/2:st(i)-0.15;
  const b=half?en(i)+0.2:(DUR[i]>6.5?st(i)+DUR[i]/2:en(i)+0.2);
  if(pl==='I'&&CLOSE.has(nm)&&!CLOSE_OK.has(i0))nm='front';
  return {pl,nm,a,b,i,i0};};
export const pose=(s:number):Pose=>{const {pl,nm,a,b,i0}=placeShot(s);const sh=(pl==='I'?I[nm]:S[pl][nm])||I.front;const o=pl==='I'?[0,0,0]:ORG[pl];const u=sm((s-a)/Math.max(1,b-a));
  const P=V(sh[0][0]+o[0],sh[0][1],sh[0][2]+o[2]);const L=V(sh[1][0]+o[0],sh[1][1],sh[1][2]+o[2]);const dir=L.clone().sub(P);
    if(pl==='I'&&nm!=='air'){const th=0.32*Math.sin(s*0.045);const rx=P.x-L.x,rz=P.z-L.z;return {pos:V(L.x+rx*Math.cos(th)-rz*Math.sin(th),P.y+0.15*Math.sin(s*0.03),L.z+rx*Math.sin(th)+rz*Math.cos(th)),look:L,fov:sh[2]};}
  const air=pl==='I'&&nm==='air';if(!air){const th=0.22*Math.sin(s*0.05);const rx=P.x-L.x,rz=P.z-L.z;return {pos:V(L.x+rx*Math.cos(th)-rz*Math.sin(th),P.y,L.z+rx*Math.sin(th)+rz*Math.cos(th)),look:L,fov:sh[2]};}
  const P2=V(2.8,2.6,5.6);
  return {pos:P.clone().lerp(P2,u),look:L,fov:sh[2]};};
export const scr=(p:Pose,v:number[],W2=1920,H2=1080)=>{const c=new THREE.PerspectiveCamera(p.fov,W2/H2,0.1,300);c.position.copy(p.pos);c.lookAt(p.look);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(v[0],v[1],v[2]).project(c);return [(q.x+1)/2*W2,(1-q.y)/2*H2,q.z];};
const Cam:React.FC<{p:Pose}>=({p})=>{const {camera}=useThree();const c=camera as THREE.PerspectiveCamera;c.position.copy(p.pos);c.lookAt(p.look);if(c.fov!==p.fov){c.fov=p.fov;c.updateProjectionMatrix();}return null;};
export const skyAt=(s:number)=>inR(s,214,233)?'#d3dde8':inR(s,172,214)?'#f4dcc2':'#cfe6f2';
export const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const {pl}=placeShot(s);const night=NIGHT.has(pl);const sky=night?'#1c1a22':skyAt(s);const Set=pl==='I'?null:SETS[pl];const o=pl==='I'?[0,0,0]:ORG[pl];
  return <><Cam p={p}/><color attach="background" args={[sky]}/>{!night&&<fog attach="fog" args={[sky,18,42]}/>}
    <hemisphereLight args={['#fff6e6',night?'#6a5a50':'#9bb37f',night?0.8:0.95]}/><ambientLight intensity={night?0.28:0.3}/>
    {!night&&<directionalLight position={[o[0]+6,10,6]} intensity={1.45} color={inR(s,172,214)?'#ffd9b0':'#fff0d8'}/>}
    {pl==='I'?<Isle s={s}/>:<group position={o as any}>{Set&&<Set s={s}/>}</group>}
    {LINT&&<SceneLint s={s} tag={pl}/>}</>;};
