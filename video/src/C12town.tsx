// 12本目A 冒頭30秒：昼のミニチュアの町。広場に巨大な月めくりカレンダー（戻ってくる場所）
// 作りの決まり：物は地面(y=0)の上に置く／立体に文字は書かない（月の数字は画面に重ねる）／影はShade／半透明を重ねない
import React from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {getInputProps} from 'remotion';
import {SceneLint} from './SceneLint';
import {RBox,Shade} from './SoftKit';
import {Person,House,Building,Shop,School,Car,Road,StreetLamp,Bench,Tree,Bush,Cloud,Mountain,TOWN} from './TownKit';
import {st,en,at,cl,ease} from './c12tscript';
const LINT=!!(getInputProps() as any).lint;
export const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
export type Pose={pos:THREE.Vector3,look:THREE.Vector3,fov:number};
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
// ===== カレンダーの塔（広場の奥） =====
export const CT={x:0,z:-1.3,W:1.5,H:1.8,Y:0.95}; // 板の左右幅・高さ・下端の高さ
export const PAGE_Y=CT.Y+CT.H/2; // 板の中心の高さ
// めくる月：t6の間に 1月→12月 を2倍速でめくる。それまでは「2026年12月」
export const monthAt=(s:number)=>{const a=st('t6')+0.2,b=en('t6')+0.3;if(s<a)return 0;const k=cl((s-a)/(b-a));return Math.min(12,1+Math.floor(k*12));};
export const flipK=(s:number)=>{const a=st('t6')+0.2,b=en('t6')+0.3;if(s<a||s>=b)return 0;const k=cl((s-a)/(b-a))*12;return k-Math.floor(k);};
export const seasonOf=(m:number)=>m===0?3:[3,3,0,0,0,1,1,1,2,2,2,3][m-1]; // 0春 1夏 2秋 3冬
export const SEASON_C=['#f29bb8','#5fae5a','#e8913a','#6f9fd8'];
const texCache:{[k:string]:THREE.Texture}={};
const pageTex=(m:number,hot:boolean)=>{const key=`p${m}${hot}`;if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=600;c.height=720;const g=c.getContext('2d')!;
  g.fillStyle='#fbf8f1';g.fillRect(0,0,600,720);const hc=m===0||hot?'#d9423b':SEASON_C[seasonOf(m)];g.fillStyle=hc;g.fillRect(0,0,600,190);
  g.strokeStyle='#d5cdbd';g.lineWidth=4;for(let r=0;r<=5;r++){g.beginPath();g.moveTo(30,230+r*90);g.lineTo(570,230+r*90);g.stroke();}for(let q=0;q<=7;q++){g.beginPath();g.moveTo(30+q*77.1,230);g.lineTo(30+q*77.1,680);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};
const CalTower:React.FC<{s:number}>=({s})=>{const m=monthAt(s);const fk=flipK(s);const hot=s>=at('t7','12月')-0.1;const prev=Math.max(0,m-1);
  return <group position={[CT.x,0,CT.z]}>
    <Shade w={2.0} d={0.8} at={[0,0,0]} h={2.6} o={0.3}/>
    {/* 台座と2本の柱 */}
    <RBox w={2.0} h={0.16} d={0.6} r={0.04} at={[0,0,0]} color={'#c9b38f'}/>
    {[-1,1].map(q=><RBox key={q} w={0.1} h={CT.Y+CT.H+0.1-0.16} d={0.1} r={0.03} at={[q*(CT.W/2+0.12),0.16,-0.05]} color={'#8a6243'} shadow={false}/>)}
    {/* 屋根 */}
    <RBox w={CT.W+0.6} h={0.1} d={0.5} r={0.04} at={[0,CT.Y+CT.H+0.1,-0.05]} color={'#d9584a'} shadow={false}/>
    {/* 台紙（板） */}
    <RBox w={CT.W+0.1} h={CT.H+0.1} d={0.06} r={0.02} at={[0,CT.Y-0.05,-0.05]} color={'#efe4cf'} shadow={false}/>
    {/* 今のページ（台紙の前面 z=-0.02 から3mm） */}
    <mesh position={[0,PAGE_Y,-0.017]}><planeGeometry args={[CT.W,CT.H]}/><meshStandardMaterial map={pageTex(m,hot&&m===12)} roughness={0.9}/></mesh>
    {/* めくれていく前のページ：上の辺を軸に回る */}
    {fk>0&&fk<0.95&&<group position={[0,CT.Y+CT.H,-0.012]} rotation={[-Math.PI*0.92*ease(fk),0,0]}><mesh position={[0,-CT.H/2,0]}><planeGeometry args={[CT.W,CT.H]}/><meshStandardMaterial map={pageTex(prev,false)} roughness={0.9} side={THREE.DoubleSide}/></mesh></group>}
    {/* とじ金具 */}
    {[-0.5,-0.25,0,0.25,0.5].map(x=><mesh key={x} position={[x,CT.Y+CT.H-0.02,-0.004]}><torusGeometry args={[0.03,0.007,8,20]}/><meshStandardMaterial color="#6b7280" metalness={0.6} roughness={0.3}/></mesh>)}
  </group>;};
// ===== 広場と町 =====
const PEOPLE:[number,number,number,string][]=[[-0.9,0.7,0.2,'#d9584a'],[-0.35,1.05,-0.1,'#4f7fb5'],[0.3,0.85,0.15,'#f2c14e'],[0.85,1.2,-0.2,'#5d8a5a'],[0.05,1.6,0,'#9b6bb5'],[-0.6,1.75,0.3,'#e8913a']];
export const Town:React.FC<{s:number}>=({s})=>{const m=monthAt(s);const se=seasonOf(m);const leaf=m===0?undefined:['#f4a7c0','#5fae5a','#e0883a','#eef2f6'][se];
  return <group>
    {/* 地面（芝）と広場（石の床）：3mmずつ重ねる */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={m>0&&se===3?'#e9edf0':TOWN.GRASS} roughness={0.95}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]}><circleGeometry args={[3.0,48]}/><meshStandardMaterial color={'#e6dccb'} roughness={0.9}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.006,0]}><ringGeometry args={[2.85,3.0,48]}/><meshStandardMaterial color={'#c9b99c'} roughness={0.9}/></mesh>
    <CalTower s={s}/>
    {/* カレンダーを見上げる人たち。少しずつ体を揺らす */}
    {PEOPLE.map(([x,z,r,c],i)=><Person key={i} at={[x,0.006,z]} rotY={Math.PI+r} cloth={c} hair={TOWN.HAIR[i%TOWN.HAIR.length]} kid={i===4} wave={i===2&&s<4?Math.sin(s*6)*0.5+0.5:0}/>)}
    <Person at={[-2.2+((s*0.35)%4.4),0.006,2.2]} rotY={Math.PI/2} cloth={'#4f9b8f'} walk={s*7}/>
    <Person at={[2.0-((s*0.3)%4.0),0.006,-2.3]} rotY={-Math.PI/2} cloth={'#c26a3a'} walk={s*7} bag/>
    {/* 広場のまわり：木・ベンチ・街灯 */}

    {[[-2.6,-1.6],[2.6,-1.6],[-3.3,0.6],[3.3,0.6],[-2.2,-3.0],[2.2,-3.0]].map(([x,z],i)=><Tree key={i} at={[x,0,z]} s={1.1} seed={i+2} color={leaf}/>)}
    {[[-1.9,1.9,0.7],[1.9,1.9,-0.7]].map(([x,z,r],i)=><Bench key={i} at={[x,0.006,z]} rotY={r}/>)}
    {[[-2.95,-0.6],[2.95,-0.6]].map(([x,z],i)=><StreetLamp key={i} at={[x,0,z]}/>)}
    {[[-3.8,-0.9],[3.8,-0.9],[-1.2,-3.4],[1.2,-3.4]].map(([x,z],i)=><Bush key={i} at={[x,0,z]} seed={i}/>)}
    {/* 町並み */}
    <Building at={[-5.2,0,-4.6]} w={1.8} d={1.4} h={3.6} floors={9} wall={TOWN.WALL[3]} entrance={false}/>
    <Building at={[5.4,0,-4.8]} w={1.6} d={1.3} h={4.2} floors={10} wall={TOWN.WALL[2]}/>
    <Building at={[-2.6,0,-6.0]} w={1.5} d={1.2} h={2.6} floors={6} wall={TOWN.WALL[1]}/>
    <Building at={[2.8,0,-6.2]} w={1.7} d={1.2} h={3.0} floors={7} wall={TOWN.WALL[0]}/>
    <School at={[0,0,-5.6]}/>
    <Shop at={[-5.0,0,-1.2]} rotY={Math.PI/2} color={'#d9584a'}/>
    <Shop at={[5.0,0,-1.2]} rotY={-Math.PI/2} color={'#4f7fb5'}/>
    <House at={[-5.2,0,1.6]} rotY={Math.PI/2} roof={TOWN.ROOF[1]}/>
    <House at={[5.2,0,1.6]} rotY={-Math.PI/2} roof={TOWN.ROOF[2]}/>
    {/* 手前の道と車（ゆっくり走る） */}
    <Road len={24} w={1.4} at={[0,0,4.4]}/>
    <Car at={[-8+((s*1.1)%16),0.003,4.1]} rotY={Math.PI/2} color={TOWN.CAR[0]} dist={s*1.1}/>
    <Car at={[8-((s*0.8)%16),0.003,4.7]} rotY={-Math.PI/2} color={TOWN.CAR[2]} dist={s*0.8}/>
    {/* 遠くの山と雲 */}
    <Mountain at={[-9,0,-16]} h={4.5} r={4} snow={se===3||m===0}/><Mountain at={[2,0,-18]} h={6} r={5} snow/><Mountain at={[11,0,-15]} h={4} r={3.6} snow={se===3||m===0}/>
    <Cloud at={[-4,6.5,-7]} s={1.6} drift={s*0.15} seed={1}/><Cloud at={[3,7.2,-9]} s={2.0} drift={s*0.1} seed={4}/><Cloud at={[7,6.0,-5]} s={1.3} drift={s*0.12} seed={7}/>
  </group>;};
// ===== カメラ：3〜4秒ごとに構図を変える =====
type Shot=[number[],number[],number];
const SH=(p:number[],l:number[],f=40):Shot=>[p,l,f];
export const SEG=():[number,Shot,Shot][]=>[
  [0,SH([7,7.5,10],[0,0.9,-1],38),SH([4,4.2,6.5],[0,1.1,-1],38)],                         // 空から広場へ
  [st('t2')-0.1,SH([1.4,0.55,2.6],[0,1.6,-1.3],42),SH([0.9,0.5,2.3],[0,1.7,-1.3],42)],   // 見上げる人たち越しにカレンダー
  [st('t3')-0.1,SH([-3.2,2.0,4.0],[0.2,1.1,-1.2],40),SH([-2.6,1.8,3.4],[0.2,1.1,-1.2],40)],
  [st('t4')-0.1,SH([3.6,1.5,3.2],[-0.2,1.2,-1.2],40),SH([3.0,1.4,2.7],[-0.2,1.2,-1.2],40)],
  [st('t5')-0.1,SH([0,3.6,6.2],[0,1.0,-1.2],40),SH([0,3.0,5.2],[0,1.1,-1.2],40)],
  [st('t6')-0.1,SH([0.6,2.6,6.0],[0,1.3,-1.2],42),SH([0.3,2.2,5.0],[0,1.4,-1.2],42)],   // 季節が2倍速で変わる
  [st('t7')-0.1,SH([0,1.7,3.6],[0,PAGE_Y+0.5,-1.3],40),SH([0,1.65,2.7],[0,PAGE_Y+0.55,-1.3],40)], // カレンダーへ寄る
];
let _seg:any=null;const segs=()=>_seg??(_seg=SEG());
export const pose=(s:number):Pose=>{const S=segs();let i=0;while(i<S.length-1&&s>=S[i+1][0])i++;const a=S[i][0],b=i<S.length-1?S[i+1][0]:a+6;const u=sm((s-a)/(b-a));const [A,B]=[S[i][1],S[i][2]];
  const L=(x:number[],y:number[])=>V(x[0]+(y[0]-x[0])*u,x[1]+(y[1]-x[1])*u,x[2]+(y[2]-x[2])*u);return {pos:L(A[0],B[0]),look:L(A[1],B[1]),fov:A[2]+(B[2]-A[2])*u};};
export const scr=(p:Pose,v:number[],W2=1920,H2=1080)=>{const c=new THREE.PerspectiveCamera(p.fov,W2/H2,0.1,300);c.position.copy(p.pos);c.lookAt(p.look);c.updateMatrixWorld();c.updateProjectionMatrix();const q=new THREE.Vector3(v[0],v[1],v[2]).project(c);const sn=(x:number)=>Math.round(x/3)*3;return [sn((q.x+1)/2*W2),sn((1-q.y)/2*H2),q.z];};
const Cam:React.FC<{p:Pose}>=({p})=>{const {camera}=useThree();const c=camera as THREE.PerspectiveCamera;c.position.copy(p.pos);c.lookAt(p.look);if(c.fov!==p.fov){c.fov=p.fov;c.updateProjectionMatrix();}return null;};
export const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const se=seasonOf(monthAt(s));const sky=monthAt(s)===0?'#cfe6f2':['#f6dce6','#bfe3f5','#f3d9b8','#dfe6ee'][se];
  return <><Cam p={p}/><color attach="background" args={[sky]}/><fog attach="fog" args={[sky,18,40]}/>
    <hemisphereLight args={['#fff6e6','#9bb37f',0.95]}/><ambientLight intensity={0.3}/>
    <directionalLight position={[6,10,6]} intensity={1.45} color={'#fff0d8'}/>
    <Town s={s}/>{LINT&&<SceneLint s={s} tag={'町'}/>}</>;};
