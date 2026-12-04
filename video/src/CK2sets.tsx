// 1歳〜20歳の場面：居間・教室・10代の部屋・夜の町・20歳の部屋。状態は台本の行の f で受け取る
import React from 'react';
import * as THREE from 'three';
import {RBox} from './SoftKit';
import {V,Shade,rnd,Plush,Crib,Person} from './CKparts';
import {Core} from './C10parts';
import {Floor,BackWall,Win} from './CKsets';
type F={[k:string]:number};
const M=(c:string,r=0.9)=><meshStandardMaterial color={c} roughness={r}/>;
const KID={shirt:'#f2c94c',pants:'#6f8fb3',hair:'#5a4636'};
// 置いて光る板（画面）
const Glow:React.FC<{at:number[],w:number,h:number,c:string,rot?:number[]}>=({at,w,h,c,rot=[0,0,0]})=><mesh position={at as any} rotation={rot as any}><planeGeometry args={[w,h]}/><meshBasicMaterial color={c} toneMapped={false}/></mesh>;
// 家のスピーカー（画面なし・上のふちの輪が光る）。at＝置く面
export const Speaker:React.FC<{at:number[],lamp?:number}>=({at,lamp=0})=><group position={at as any} userData={{one:1}}>
  <mesh position={[0,0.085,0]}><cylinderGeometry args={[0.085,0.095,0.17,36]}/>{M('#8d939c',1)}</mesh>
  <mesh position={[0,0.172,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.07,0.008,10,48]}/><meshBasicMaterial color={new THREE.Color('#3a4150').lerp(new THREE.Color('#7fd0ff'),lamp)} toneMapped={false}/></mesh>
  <mesh position={[0,0.12,0.088]}><sphereGeometry args={[0.012,12,10]}/>{M('#1d2330',0.3)}</mesh></group>;
// 家の中を動く丸いロボット（人型にしない）
export const Rover:React.FC<{at:number[],rotY?:number,lit?:number}>=({at,rotY=0,lit=1})=><group position={at as any} rotation={[0,rotY,0]} userData={{one:1}}>
  <Shade at={[0,0,0]} w={0.6} d={0.6} o={0.3}/>
  <mesh position={[0,0.21,0]}><cylinderGeometry args={[0.17,0.21,0.42,36]}/>{M('#f1ede4',0.6)}</mesh>
  <mesh position={[0,0.44,0]}><sphereGeometry args={[0.17,32,20]}/>{M('#f1ede4',0.6)}</mesh>
  <mesh position={[0,0.46,0.125]} scale={[1,0.55,0.5]}><sphereGeometry args={[0.13,24,16]}/>{M('#1d2330',0.3)}</mesh>
  {[-1,1].map(k=><mesh key={k} position={[k*0.05,0.47,0.185]}><sphereGeometry args={[0.016,12,10]}/><meshBasicMaterial color={new THREE.Color('#2a2f3a').lerp(new THREE.Color('#7fd0ff'),lit)} toneMapped={false}/></mesh>)}</group>;

// ================= 居間（1歳・3歳） =================
export const L0=V(80,0,0);
const SB_TOP=0.72;export const SPK_AT=[1.3,SB_TOP,-2.2];
export const kidAt=(f:F,u:number):[number,number,number]=>{if(f.walk===1)return [0.7-1.2*u,0,-1.2+0.3*u];if(f.walk===2)return [1.75,0,-0.75];return [0.7,0,-1.3];};
export const Living:React.FC<{s:number,f:F,u:number,night?:boolean}>=({s,f,u,night=false})=>{const age=f.age||1;const kp=kidAt(f,u);const wood=night?'#8f7a5e':'#b8916a';
  return <group position={L0}>
    <Floor c={night?'#5c5246':'#d8c3a0'}/><BackWall z={-2.5} c={night?'#4f5364':'#efe7da'}/><Win at={[-1.3,1.25,-2.5]} night={night}/>
    <mesh position={[0.2,0.006,-0.6]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.25,48]}/>{M(night?'#55685e':'#c9dccf',1)}</mesh>
    {/* 棚（サイドボード）とスピーカー */}
    <Shade at={[1.3,0,-2.2]} w={2.0} d={0.8} o={0.3}/><RBox w={1.7} h={SB_TOP} d={0.45} r={0.02} at={[1.3,0,-2.2]} color={wood} shadow={false}/>
    {[0.9,1.7].map(x=><RBox key={x} w={0.7} h={0.5} d={0.02} r={0.01} at={[x,0.1,-1.97]} color={night?'#7d6a50':'#a8804f'} shadow={false}/>)}
    <RBox w={0.22} h={0.28} d={0.03} r={0.01} at={[1.85,SB_TOP,-2.3]} color={'#f6f1e6'} shadow={false}/>
    {f.spk?<Speaker at={SPK_AT} lamp={f.lamp||0}/>:null}
    {f.spk&&f.wave?[0,1,2].map(i=>{const k=((s*0.7+i/3)%1);return <mesh key={i} position={[SPK_AT[0],SB_TOP+0.2+k*0.25,SPK_AT[2]]} rotation={[Math.PI/2,0,0]} scale={0.6+k*2.2} userData={{float:1,lintSkip:1}}><torusGeometry args={[0.1,0.004,6,48]}/><meshBasicMaterial color={'#9fd8ff'} transparent opacity={0.55*(1-k)} depthWrite={false} toneMapped={false}/></mesh>;}):null}
    {/* おもちゃ箱（ふたが閉まっている） */}
    <Shade at={[-1.5,0,-2.1]} w={1.0} d={0.7} o={0.3}/><RBox w={0.8} h={0.42} d={0.5} r={0.03} at={[-1.5,0,-2.1]} color={'#e9a15b'} shadow={false}/>
    {f.box?<RBox w={0.84} h={0.05} d={0.54} r={0.02} at={[-1.5,0.42,-2.1]} color={'#d98a42'} shadow={false}/>:<Plush at={[-1.5,0.42,-2.1]} s={0.6} lit={1} shadow={false}/>}
    {/* ソファ（左の壁ぎわ） */}
    <group userData={{one:1}}><Shade at={[-2.35,0,0.1]} w={1.2} d={1.9} o={0.3}/>
      <RBox w={0.8} h={0.4} d={1.6} r={0.08} at={[-2.3,0,0.1]} color={night?'#5d6b82':'#7d8fa8'} shadow={false}/><RBox w={0.22} h={0.85} d={1.6} r={0.08} at={[-2.62,0,0.1]} color={night?'#55627a':'#6f8099'} shadow={false}/>
      {f.mom?<Person at={[-2.25,0.4,0.1]} pose="chair" rotY={Math.PI/2} shirt={'#c98f7a'} long shadow={false}/>:null}</group>
    {/* 壁の絵・観葉植物・フロアランプ・ローテーブル */}
    {[[0.85,1.55,0.5,0.38,'#c9dccf'],[1.5,1.62,0.34,0.44,'#f2d9a8'],[2.0,1.5,0.3,0.3,'#d9c0d0']].map(([x,y,w,h,c],i)=><group key={i}><RBox w={(w as number)+0.06} h={(h as number)+0.06} d={0.03} r={0.01} at={[x as number,(y as number)-0.03,-2.46]} color={'#f6f1e6'} shadow={false}/><mesh position={[x as number,(y as number)+(h as number)/2,-2.44]}><boxGeometry args={[w as number,h as number,0.012]}/>{M(c as string,1)}</mesh></group>)}
    <group position={[-2.55,0,-1.9]} userData={{one:1}}><Shade at={[0,0,0]} w={0.7} d={0.7} o={0.3}/><mesh position={[0,0.18,0]}><cylinderGeometry args={[0.17,0.13,0.36,24]}/>{M('#c9a57a',0.9)}</mesh>
      {[[0,0.75,0,0.3],[-0.14,0.62,0.05,0.22],[0.15,0.6,-0.04,0.24],[0.02,0.98,0.02,0.2]].map(([x,y,z,r],i)=><mesh key={i} position={[x,y,z]}><sphereGeometry args={[r,20,14]}/>{M(i%2?'#8fbf7f':'#6f9d63',1)}</mesh>)}</group>
    <group position={[-2.6,0,1.25]} userData={{one:1}}><Shade at={[0,0,0]} w={0.5} d={0.5} o={0.3}/><mesh position={[0,0.02,0]}><cylinderGeometry args={[0.15,0.16,0.04,24]}/>{M('#4b5563',0.6)}</mesh><mesh position={[0,0.75,0]}><cylinderGeometry args={[0.014,0.014,1.44,10]}/>{M('#4b5563',0.6)}</mesh>
      <mesh position={[0,1.56,0]}><cylinderGeometry args={[0.14,0.2,0.26,28,1,true]}/><meshStandardMaterial color={'#f6e7c4'} side={THREE.DoubleSide} roughness={0.9} emissive={'#ffd9a0'} emissiveIntensity={night?0.5:0.1}/></mesh></group>
    <group position={[-1.2,0,0.5]} userData={{one:1}}><Shade at={[0,0,0]} w={1.0} d={0.8} o={0.3}/><RBox w={0.8} h={0.04} d={0.55} r={0.015} at={[0,0.34,0]} color={wood} shadow={false}/>{[[-1,-1],[1,-1],[-1,1],[1,1]].map(([p,q],j)=><RBox key={j} w={0.04} h={0.34} d={0.04} r={0.01} at={[p*0.34,0,q*0.22]} color={'#8f7a5e'} shadow={false}/>)}
      <mesh position={[0.15,0.425,0]}><cylinderGeometry args={[0.04,0.035,0.09,18]}/>{M('#e77f67',0.6)}</mesh></group>
    {/* 階段（3歳の章） */}
    {age>=3?[0,1,2].map(i=><RBox key={i} w={0.9} h={0.18*(i+1)} d={0.3} r={0.01} at={[2.6,0,-0.9-0.3*i]} color={'#cdb48d'} shadow={false}/>):null}
    {/* 昔のテレビ（確かさの章） */}
    {f.tv?<group userData={{one:1}}><Shade at={[-0.3,0,-2.2]} w={1.0} d={0.7} o={0.3}/><RBox w={0.8} h={0.4} d={0.45} r={0.02} at={[-0.3,0,-2.2]} color={'#8f7a5e'} shadow={false}/><RBox w={0.66} h={0.5} d={0.42} r={0.05} at={[-0.3,0.4,-2.2]} color={'#5d5348'} shadow={false}/><Glow at={[-0.3,0.66,-1.985]} w={0.46} h={0.34} c={'#b9d6e6'}/></group>:null}
    {/* ベビーベッド（夜） */}
    {f.crib?<Crib at={[-0.3,0,-1.7]} rotY={0.15} night={night}/>:null}
    {/* 子ども */}
    {f.kid?(age<=1?<Person at={kp} pose="sit" k={0.42} head={1.3} rotY={2.5} {...KID}/>:<Person at={kp} k={0.52} head={1.25} rotY={f.walk===1?-1.3:f.walk===2?1.2:2.5} {...KID}/>):null}
    {/* 動くロボット */}
    {f.robot?<Rover at={[kp[0]+(f.walk===2?-0.5:0.6),0,kp[2]+(f.walk===2?0.15:0.25)]} rotY={f.walk===2?1.5:-1.0}/>:null}
    {night?<><pointLight position={[SPK_AT[0],SB_TOP+0.5,SPK_AT[2]+0.3]} intensity={1.6*(f.lamp||0)} distance={4} decay={1.5} color={'#bfe0ff'}/><pointLight position={[-1.2,1.8,0.8]} intensity={1.4} distance={7} decay={1.3} color={'#9fb4e8'}/></>:null}
  </group>;};
export const CAM_LIVING:{[k:string]:[number[],number[],number]}={wide:[[0.3,1.7,3.9],[0,0.8,-1.2],42],spk:[[0.9,1.2,-0.5],[1.3,0.85,-2.2],30],spk2:[[1.9,1.15,-0.9],[1.3,0.86,-2.2],26],box:[[-0.9,1.25,0.0],[-1.5,0.4,-2.1],34],
  kid:[[-0.6,1.0,0.4],[0.9,0.5,-1.6],36],low:[[0.2,0.45,-0.2],[1.2,0.7,-2.1],38],sofa:[[0.6,1.2,1.6],[-2.0,0.7,0.0],38],robot:[[-0.3,1.0,0.9],[1.0,0.45,-1.1],36],stairs:[[-0.3,1.5,1.5],[1.9,0.4,-0.9],40],
  two:[[-0.2,1.1,1.1],[0.95,0.5,-1.15],34],window:[[1.6,1.2,0.8],[-0.6,0.9,-2.0],40],tv:[[1.1,1.1,0.4],[0.1,0.6,-2.0],38],crib:[[1.0,1.4,0.6],[0.2,0.7,-1.9],40],crib2:[[-1.6,1.2,-0.2],[-0.3,0.6,-1.7],34]};

// ================= 教室（7歳） =================
export const C0=V(80,0,40);
const DESKS:[number,number][]=[];for(let j=0;j<3;j++)for(let i=0;i<4;i++)DESKS.push([-1.8+1.2*i,-1.4+1.2*j]);
const SH=['#e77f67','#7fb685','#6fa8dc','#f2c94c','#c98f7a','#9b8fd0'];const TAB=['#bfe0ff','#ffd9a8','#c9f0c2','#ffc9d6','#e0d2ff','#fff0a8'];
export const ClassRoom:React.FC<{s:number,f:F}>=({s,f})=><group position={C0}>
  <Floor c={'#d9c8a8'}/><BackWall z={-3.2} c={'#e9efe6'}/><Win at={[-3.4,1.3,-3.2]}/><Win at={[3.4,1.3,-3.2]}/>
  <RBox w={3.5} h={1.3} d={0.05} r={0.02} at={[0,0.95,-3.16]} color={'#c9a57a'} shadow={false}/><mesh position={[0,1.6,-3.125]}><boxGeometry args={[3.34,1.14,0.02]}/>{M('#2f5d4a',0.95)}</mesh>
  {DESKS.map(([x,z],i)=><group key={i} position={[x,0,z]} userData={{one:1}}><Shade at={[0,0,0.2]} w={0.9} d={1.1} o={0.26}/>
    <RBox w={0.7} h={0.04} d={0.5} r={0.01} at={[0,0.56,0]} color={'#e8d5b5'} shadow={false}/>{[-0.3,0.3].map(q=><RBox key={q} w={0.04} h={0.56} d={0.42} r={0.01} at={[q,0,0]} color={'#9aa0a8'} shadow={false}/>)}
    <RBox w={0.36} h={0.04} d={0.36} r={0.01} at={[0,0.34,0.5]} color={'#6f8fb3'} shadow={false}/>{[[-1,-1],[1,-1],[-1,1],[1,1]].map(([p,q],j)=><RBox key={j} w={0.03} h={0.34} d={0.03} r={0.008} at={[p*0.15,0,0.5+q*0.15]} color={'#4b5563'} shadow={false}/>)}
    <Person at={[0,0.38,0.5]} pose="chair" rotY={Math.PI} k={0.62} head={1.15} shirt={SH[i%6]} hair={['#4a3a30','#2f2a26','#7a5a3a'][i%3]} long={i%3===1} shadow={false}/>
    {f.tab?<><mesh position={[0,0.608,-0.02]}><boxGeometry args={[0.26,0.014,0.18]}/>{M('#2a2f3a',0.4)}</mesh><Glow at={[0,0.6165,-0.02]} w={0.23} h={0.15} c={f.tab>=2?TAB[(i*5)%6]:'#cfe8ff'} rot={[-Math.PI/2,0,0]}/></>:null}</group>)}
  {/* 先生：前に立つ／子どもの輪の中 */}
  <Person at={f.circle?[0,0,-0.8]:[-2.3,0,-2.6]} rotY={f.circle?0.4:0.5} shirt={'#7fb685'} long/>
  {/* 参観の親（後ろ） */}
  {f.parents?[-1.5,-0.5,0.6,1.6].map((x,i)=><Person key={i} at={[x,0,2.5]} rotY={Math.PI+(i-1.5)*0.1} shirt={['#c98f7a','#7d8fa8','#b9a2c9','#8fb39a'][i]} long={i%2===0}/>):null}
</group>;
export const CAM_CLASS:{[k:string]:[number[],number[],number]}={wide:[[0.4,2.5,5.2],[0,0.8,-1.2],42],board:[[0.5,2.0,1.3],[0,1.55,-3.2],40],desk:[[0.0,1.6,0.75],[-0.6,0.62,-1.25],38],side:[[3.4,1.5,0.2],[0,0.7,-0.4],38],
  back:[[0,1.9,5.6],[0,1.0,0],38],parents:[[2.8,1.5,0.6],[0,1.15,2.5],36],circle:[[-2.8,1.9,1.9],[0,0.8,-0.8],38]};

// ================= 10歳・13歳の部屋 =================
export const T0=V(80,0,-40);
const BOOKC=['#e77f67','#f2c94c','#7fb685','#6fa8dc','#9b8fd0','#c98f7a','#8fb39a','#e9a15b','#7d8fa8','#d9a0b8','#b8916a','#6fb3b0','#c9c0a8'];
export const Teen:React.FC<{s:number,f:F}>=({s,f})=>{const day=!!f.day;const k=(f.age||13)<=10?0.72:0.86;
  return <group position={T0}>
    <Floor c={day?'#cdbfa8':'#5a5560'}/><BackWall z={-2.2} c={day?'#e6e9ee':'#444a5e'}/><Win at={[1.5,1.3,-2.2]} night={!day}/>
    {/* ベッド */}
    <group userData={{one:1}}><Shade at={[-1.4,0,-1.0]} w={1.3} d={2.3} o={0.32}/><RBox w={1.0} h={0.4} d={2.0} r={0.05} at={[-1.4,0,-1.0]} color={day?'#8fa6d6':'#5d6f96'} shadow={false}/><RBox w={0.7} h={0.1} d={0.4} r={0.04} at={[-1.4,0.4,-1.75]} color={'#f1ede4'} shadow={false}/>
      <Person at={[-1.05,0.4,-0.7]} pose="chair" rotY={Math.PI/2} k={k} head={1.1} {...KID} shadow={false}/>
      {f.glow?<><mesh position={[-1.05+0.27*k,0.4+0.147*k,-0.7]}><boxGeometry args={[0.16,0.012,0.09]}/>{M('#1d2330',0.4)}</mesh><Glow at={[-1.05+0.27*k,0.4+0.147*k+0.007,-0.7]} w={0.14} h={0.075} c={'#cfe8ff'} rot={[-Math.PI/2,0,0]}/></>:null}</group>
    {f.glow?<pointLight position={[-0.75,0.4+0.5*k,-0.7]} intensity={1.0} distance={2.4} decay={1.6} color={'#bfe0ff'}/>:null}
    {/* 机 */}
    <group userData={{one:1}}><Shade at={[1.3,0,-1.85]} w={1.5} d={0.8} o={0.3}/><RBox w={1.2} h={0.04} d={0.55} r={0.01} at={[1.3,0.7,-1.85]} color={'#e8d5b5'} shadow={false}/>{[0.76,1.84].map(x=><RBox key={x} w={0.04} h={0.7} d={0.5} r={0.01} at={[x,0,-1.85]} color={'#b8916a'} shadow={false}/>)}
      <mesh position={[1.3,0.748,-1.85]}><boxGeometry args={[0.3,0.014,0.21]}/>{M('#2a2f3a',0.4)}</mesh><Glow at={[1.3,0.7565,-1.85]} w={0.27} h={0.18} c={'#bfe0ff'} rot={[-Math.PI/2,0,0]}/></group>
    {/* 壁の棚と13冊の本 */}
    <RBox w={1.7} h={0.03} d={0.22} r={0.008} at={[-0.1,1.1,-2.07]} color={'#b8916a'} shadow={false}/>
    {f.books?BOOKC.map((c,i)=><RBox key={i} w={0.09} h={0.26+0.05*rnd(i*3.1)} d={0.17} r={0.008} at={[-0.82+0.12*i,1.13,-2.07]} color={c} shadow={false}/>):null}
    {f.parent?<Person at={[1.9,0,0.3]} rotY={-1.9} shirt={'#c98f7a'} long/>:null}
    {!day?<pointLight position={[1.6,2.0,0.6]} intensity={1.5} distance={8} decay={1.2} color={'#8fa6d6'}/>:null}
  </group>;};
export const CAM_TEEN:{[k:string]:[number[],number[],number]}={wide:[[0.7,1.6,3.3],[-0.3,0.8,-1.2],40],back:[[0.7,1.1,0.5],[-1.0,0.85,-0.7],32],desk:[[0.6,1.3,0.0],[1.3,0.75,-1.85],34],books:[[-0.1,1.35,-0.1],[-0.1,1.27,-2.1],36],
  books2:[[0.5,1.32,-0.9],[-0.3,1.27,-2.1],30],phone:[[0.9,1.3,0.9],[-0.9,0.75,-0.7],30],door:[[-1.9,1.4,1.9],[0.6,0.9,-0.4],42]};

// ================= 夜の町（何百万人の窓）と超知能 =================
export const W0=V(120,0,0);
const HOUSES:[number,number,number][]=[];for(let j=0;j<5;j++)for(let i=0;i<8;i++)HOUSES.push([-6.65+1.9*i,-6+1.9*j,i+j*8]);
export const Town:React.FC<{s:number,f:F,u:number}>=({s,f,u})=>{const lit=f.lit||0;
  return <group position={W0}>
    <Floor c={'#2a3140'}/>
    {HOUSES.map(([x,z,i])=>{const on=rnd(i*7.3)<lit;const hc=['#6f7896','#7d8fa8','#8a8494','#6f8099'][i%4];return <group key={i} position={[x,0,z]} userData={{one:1}}>
      <RBox w={1.0} h={0.8} d={1.0} r={0.03} at={[0,0,0]} color={hc} shadow={false}/>
      <mesh position={[0,1.04,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[0.86,0.5,4]}/>{M(['#a8605a','#8f6a5a','#7a5f6a'][i%3],0.9)}</mesh>
      <Glow at={[0,0.48,0.507]} w={0.3} h={0.3} c={on?'#ffe08a':'#39415a'}/></group>;})}
    {/* 夜空（紺）・星・月 */}
    <mesh position={[0,8,-20]} userData={{float:1}}><planeGeometry args={[90,30]}/><meshBasicMaterial color={'#1b2750'}/></mesh>
    {Array.from({length:70}).map((_,i)=><mesh key={i} position={[-26+52*rnd(i*3.1+1),3.5+13*rnd(i*5.7+2),-19.8]} userData={{float:1}}><circleGeometry args={[0.035+0.05*rnd(i*9.1),10]}/><meshBasicMaterial color={'#dfe8ff'}/></mesh>)}
    <mesh position={[-9,13,-19.7]} userData={{float:1}}><circleGeometry args={[1.1,40]}/><meshBasicMaterial color={'#f4ecc8'}/></mesh>
    {/* 丘の上の塔に超知能の箱を置く（浮かせない） */}
    <group userData={{one:1}}><RBox w={5} h={0.6} d={3} r={0.2} at={[0,0,-9]} color={'#39445e'} shadow={false}/><RBox w={1.9} h={2.6} d={1.9} r={0.06} at={[0,0.6,-9]} color={'#56627f'} shadow={false}/>
      {f.ai?<Glow at={[0,1.9,-8.04]} w={0.5} h={0.9} c={'#7fd0ff'}/>:null}</group>
    {f.ai?<pointLight position={[0,4.6,-6.6]} intensity={26} distance={9} decay={1.4} color={'#bfe6ff'}/>:null}
    {f.ai?<group position={[0,4.44,-9]} scale={4} rotation={[0,0.3,0]} userData={{one:1}}>
      {[-0.3,0.3].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[0.5,0.02,0.42]}/>{M('#eceae4',0.45)}</mesh>)}
      {[[-0.24,0.2],[0.24,0.2],[-0.24,-0.2],[0.24,-0.2]].map(([x,z],i)=><mesh key={i} position={[x,0,z]}><boxGeometry args={[0.02,0.58,0.02]}/>{M('#d9d6ce',0.4)}</mesh>)}
      <mesh position={[0,0,-0.2]}><boxGeometry args={[0.46,0.58,0.012]}/>{M('#161a22',0.7)}</mesh>
      <Core t={s*0.9} led={new THREE.Color('#7fd0ff')}/></group>:null}
    <pointLight position={[0,6,2]} intensity={30} distance={30} decay={1.3} color={'#8fa6d6'}/>
  </group>;};
export const CAM_TOWN:{[k:string]:[number[],number[],number]}={high:[[0,8.5,12.5],[0,3.0,-4],46],pan:[[-6.5,6.5,11],[0.5,3.0,-4],46],sky:[[0,2.4,7.5],[0,3.9,-9],36],sky2:[[4.2,2.0,5.5],[0,4.1,-9],32]};

// ================= 20歳の部屋 =================
export const A0=V(120,0,40);
export const Adult:React.FC<{s:number,f:F}>=({s,f})=><group position={A0}>
  <Floor c={'#8a8494'}/><BackWall z={-2.4} c={'#6f7896'}/><Win at={[-0.2,1.3,-2.4]} w={1.7}/>
  {/* 机・紙・スマホ */}
  <group userData={{one:1}}><Shade at={[1.2,0,-1.3]} w={1.7} d={1.0} o={0.3}/><RBox w={1.4} h={0.04} d={0.7} r={0.01} at={[1.2,0.72,-1.3]} color={'#e8d5b5'} shadow={false}/>{[0.56,1.84].map(x=><RBox key={x} w={0.04} h={0.72} d={0.64} r={0.01} at={[x,0,-1.3]} color={'#b8916a'} shadow={false}/>)}
    {f.paper?<mesh position={[1.35,0.763,-1.25]} rotation={[0,0.15,0]}><boxGeometry args={[0.3,0.006,0.42]}/>{M('#fbf8f1',0.9)}</mesh>:null}
    <mesh position={[0.85,0.766,-1.2]} rotation={[0,-0.2,0]}><boxGeometry args={[0.085,0.012,0.17]}/>{M('#1d2330',0.4)}</mesh><Glow at={[0.85,0.7735,-1.2]} w={0.072} h={0.15} c={f.phone===2?'#5a6070':f.phone?'#cfe8ff':'#3a4150'} rot={[-Math.PI/2,0,-0.2]}/></group>
  {/* じゅうたん・壁の絵・観葉植物 */}
  <mesh position={[0.1,0.006,0.2]} userData={{allowSink:1,shadow:1}}><cylinderGeometry args={[1.5,1.5,0.012,48]}/>{M('#a9b6cf',1)}</mesh>
  {[[1.05,1.55,'#e9a15b'],[1.6,1.4,'#7fb685'],[2.1,1.6,'#6fa8dc']].map(([x,y,c],i)=><group key={i} position={[x as number,y as number,-2.385]} userData={{one:1}}><mesh><boxGeometry args={[0.4,0.5,0.03]}/>{M('#f4efe6',0.8)}</mesh><mesh position={[0,0,0.017]}><planeGeometry args={[0.3,0.4]}/><meshBasicMaterial color={c as string}/></mesh></group>)}
  <group position={[2.45,0,-1.9]} userData={{one:1}}><Shade at={[0,0,0]} w={0.6} d={0.6} o={0.3}/><mesh position={[0,0.16,0]}><cylinderGeometry args={[0.17,0.13,0.32,24]}/>{M('#c98f7a',0.9)}</mesh>{[[0,0.62,0,0.3],[-0.14,0.9,0.05,0.22],[0.13,0.98,-0.04,0.2]].map(([x,y,z,r],i)=><mesh key={i} position={[x,y,z]}><sphereGeometry args={[r,20,16]}/>{M('#6fa672',1)}</mesh>)}</group>
  {/* 20歳になった子（後ろ姿） */}
  <Person at={[0.75,0,-0.55]} rotY={Math.PI-0.25} {...KID} hair={'#4a3a30'}/>
  {/* 棚：姿を変えてきたAI（うさぎ・スピーカー・タブレット・腕時計・メガネ） */}
  <Shade at={[-1.7,0,-2.1]} w={2.0} d={0.7} o={0.3}/><RBox w={1.7} h={0.62} d={0.36} r={0.02} at={[-1.7,0,-2.1]} color={'#b8916a'} shadow={false}/>
  {true?<><Plush at={[-2.35,0.62,-2.1]} s={0.5} lit={f.row===2?0:1} shadow={false}/><Speaker at={[-1.95,0.62,-2.1]} lamp={f.row===2?0:1}/>
    <group position={[-1.55,0.62,-2.12]} rotation={[-0.35,0,0]} userData={{one:1}}><mesh position={[0,0.1,0]}><boxGeometry args={[0.28,0.2,0.014]}/>{M('#2a2f3a',0.4)}</mesh><Glow at={[0,0.1,0.008]} w={0.25} h={0.17} c={f.row===2?'#4a5060':'#bfe0ff'}/></group>
    <mesh position={[-1.2,0.632,-2.08]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.045,0.012,10,32]}/>{M('#2a2f3a',0.4)}</mesh>
    {[-1,1].map(q=><mesh key={q} position={[-0.95+q*0.045,0.626,-2.08]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.035,0.006,8,28]}/>{M('#2a2f3a',0.4)}</mesh>)}</>:null}
  {/* ひじかけ椅子と親 */}
  <group userData={{one:1}}><Shade at={[-1.95,0,0.6]} w={1.2} d={1.2} o={0.32}/><RBox w={0.8} h={0.4} d={0.8} r={0.08} at={[-1.9,0,0.6]} color={'#7d8fa8'} shadow={false}/><RBox w={0.2} h={0.85} d={0.8} r={0.08} at={[-2.25,0,0.6]} color={'#6f8099'} shadow={false}/>
    {f.parent?<Person at={[-1.85,0.4,0.6]} pose="chair" rotY={Math.PI/2} shirt={'#c98f7a'} hair={f.old?'#c9c6c0':'#4a3a30'} long shadow={false}/>:null}</group>
  {f.spk?<><RBox w={0.4} h={0.5} d={0.4} r={0.02} at={[-1.9,0,-0.35]} color={'#b8916a'}/><Speaker at={[-1.9,0.5,-0.35]} lamp={1}/></>:null}
  <pointLight position={[-0.2,2.2,-1.6]} intensity={3} distance={8} decay={1.3} color={'#cfe0ff'}/>
</group>;
export const CAM_ADULT:{[k:string]:[number[],number[],number]}={back:[[-0.5,1.6,3.0],[0.1,0.95,-1.2],44],desk:[[1.8,2.1,-0.5],[1.3,0.76,-1.3],36],desk2:[[1.9,1.25,-0.3],[1.3,0.76,-1.3],28],shelf:[[-1.0,1.1,-0.2],[-1.65,0.78,-2.1],32],
  two:[[2.4,1.5,2.6],[-0.5,0.95,-0.4],44],phone:[[1.6,1.3,-0.4],[0.9,0.77,-1.2],26],phone2:[[1.5,1.05,-0.8],[0.85,0.77,-1.2],22],parent:[[0.3,1.2,1.7],[-1.8,0.8,0.5],34],parent2:[[-0.5,1.1,2.1],[-1.85,0.8,0.3],30]};
