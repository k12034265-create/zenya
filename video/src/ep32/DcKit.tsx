// DcKit：AIの工場（データセンター）の町の部品（ep32で作成）。既存に無い物だけ。
//  DcHall       … 窓の少ない白い大きな建屋。屋根に室外機（InfraKit の CoolingTower を縮めて並べる）と、横に電気の入口（変圧器の箱）
//  GasTurbine   … 発電機のトレーラー（台車・ガスタービンの箱・排気の筒）。smoke 0〜1 で筒から茶色がかった煙の玉が上がる。前は +x
//  SteelFrame   … 建てかけの建屋（鉄骨の柱と梁だけ）。built 0〜1 で梁の段が増える。止まった工事の場面用
//  Substation   … 変電所（金網の柵・変圧器の箱・がいしの柱）
//  DcCampus     … 上の部品をまとめた「AIの工場の町」（建屋2棟・発電機の列・建てかけ1棟・変電所・鉄塔の列・松林・山）
// 既存で使う物：InfraKit（CoolingTower・TowerLine・OutdoorUnit・ServerHall）、LifeKit（WireFence）、TownKit（Pine・Tree・Road・Person）、StageKit（Worker）
import React from 'react';
import {RBox,Shade} from '../SoftKit';
import {CoolingTower,TowerLine,ServerHall} from '../InfraKit';
import {WireFence} from '../LifeKit';
import {Pine,Tree,Road} from '../TownKit';
import {Worker} from '../dio/StageKit';
import {Hills,Traffic,DioCtx} from '../dio/Dioramas';

const WALL='#eef0f1',WALL2='#d7dbdf',ROOF='#b9bfc6',DARK='#4b5560';
const rnd=(i:number)=>{const x=Math.sin(i*91.7+17.3)*43758.5453;return x-Math.floor(x);};

export const DcHall:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,h?:number,t?:number,units?:number,steam?:number,glow?:number}>=({at=[0,0,0],rotY=0,w=5,d=2.6,h=1.0,t=0,units=6,steam=0.6,glow=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w+0.6} d={d+0.6} at={[0,0,0]} h={1.2} o={0.32}/>
    <RBox w={w} h={h} d={d} r={0.04} at={[0,0,0]} color={WALL}/>
    <RBox w={w+0.06} h={0.08} d={d+0.06} r={0.02} at={[0,h,0]} color={ROOF} shadow={false}/>
    {/* 縦のすじ（壁のパネル）：面から3mm */}
    {Array.from({length:Math.floor(w/0.5)},(_,i)=><mesh key={i} position={[-w/2+0.25+i*0.5,h*0.5,d/2+0.003]}><planeGeometry args={[0.02,h*0.92]}/><meshStandardMaterial color={WALL2}/></mesh>)}
    {/* 細い窓の帯と扉 */}
    <mesh position={[0,h*0.78,d/2+0.009]}><planeGeometry args={[w*0.8,0.07]}/><meshStandardMaterial color="#8fb3cf" emissive="#ffd9a0" emissiveIntensity={0.5*glow} roughness={0.3}/></mesh>
    <mesh position={[w*0.32,0.17,d/2+0.004]}><planeGeometry args={[0.26,0.34]}/><meshStandardMaterial color={DARK}/></mesh>
    {/* 屋根の室外機（実寸の CoolingTower を 0.2 倍） */}
    {Array.from({length:units},(_,i)=><group key={i} position={[-w/2+w/(units)*(i+0.5),h+0.08,-d*0.12]} scale={0.2}><CoolingTower t={t+i*0.37} speed={4} steam={steam} ladder={false}/></group>)}
    {/* 横の電気の入口（変圧器の箱） */}
    {[0,1].map(i=><RBox key={i} w={0.3} h={0.32} d={0.36} r={0.03} at={[w/2+0.28,0,-d*0.25+i*0.5]} color="#8d969f"/>)}
  </group>;

// 発電機のトレーラー（前は +x）。smoke で煙
export const GasTurbine:React.FC<{at?:number[],rotY?:number,t?:number,smoke?:number,seed?:number}>=({at=[0,0,0],rotY=0,t=0,smoke=1,seed=0})=>{
  const puffs=Array.from({length:7},(_,i)=>{const ph=((t*0.18+i/7+rnd(seed)*0.5)%1);return {y:0.95+ph*2.4,s:(0.08+ph*0.34)*(1-Math.max(0,ph-0.72)/0.28),x:-0.42+ph*0.5+Math.sin(i*2.1+seed)*0.08,z:Math.cos(i*1.7+seed)*0.08,c:ph};});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.4} d={0.5} at={[0,0,0]} h={0.5} o={0.32}/>
    {/* 台車と車輪 */}
    <RBox w={1.25} h={0.06} d={0.34} r={0.01} at={[0,0.09,0]} color="#3d434a" shadow={false}/>
    {[-0.42,-0.3,0.38].map((x,i)=>[-1,1].map(q=><mesh key={i+'_'+q} position={[x,0.06,q*0.2]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.06,0.06,0.05,16]}/><meshStandardMaterial color="#222"/></mesh>))}
    {[-0.36,0.38].map((x,i)=><mesh key={'ax'+i} position={[x,0.075,0]}><boxGeometry args={[0.03,0.03,0.42]}/><meshStandardMaterial color="#2a2e33"/></mesh>)}
    {/* タービンの箱 */}
    <RBox w={0.95} h={0.34} d={0.32} r={0.03} at={[-0.08,0.15,0]} color="#d9d4c8"/>
    <mesh position={[-0.08,0.33,0.162]}><planeGeometry args={[0.8,0.06]}/><meshStandardMaterial color="#c0392b"/></mesh>
    {/* 吸気の箱と排気の筒 */}
    <RBox w={0.22} h={0.2} d={0.3} r={0.02} at={[0.5,0.15,0]} color="#a8b0b8"/>
    <mesh position={[-0.42,0.67,0]}><cylinderGeometry args={[0.06,0.07,0.36,20]}/><meshStandardMaterial color="#7d858c" metalness={0.3} roughness={0.5}/></mesh>
    {smoke>0&&<group userData={{float:1,lintSkip:true}}>{puffs.map((p,i)=>p.s>0.02&&<mesh key={i} position={[p.x,p.y,p.z]} scale={p.s*smoke}><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={p.c<0.35?'#8a7f72':'#a9a29a'} roughness={1} transparent opacity={0.9-0.4*p.c}/></mesh>)}</group>}
  </group>;};

// 建てかけの建屋（鉄骨だけ）
export const SteelFrame:React.FC<{at?:number[],w?:number,d?:number,h?:number,built?:number}>=({at=[0,0,0],w=5,d=2.4,h=1.0,built=0.6})=>{
  const nx=7,nz=4;const C='#9aa3ab';
  return <group position={at as any}>
    <Shade w={w+0.4} d={d+0.4} at={[0,0,0]} h={0.6} o={0.25}/>
    <mesh position={[0,0.012,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w+0.3,d+0.3]}/><meshStandardMaterial color="#b8b2a6" roughness={1}/></mesh>
    {Array.from({length:nx},(_,i)=>Array.from({length:nz},(_,j)=>{const x=-w/2+i*w/(nx-1),z=-d/2+j*d/(nz-1);const hh=h*(i/(nx-1)<built+0.15?1:0.45);
      return <mesh key={i+'_'+j} position={[x,hh/2,z]}><boxGeometry args={[0.05,hh,0.05]}/><meshStandardMaterial color={C} metalness={0.4} roughness={0.5}/></mesh>;}))}
    {/* 梁：built の割合まで */}
    {Array.from({length:nz},(_,j)=><mesh key={'b'+j} position={[-w/2+w*built*0.5,h,-d/2+j*d/(nz-1)]}><boxGeometry args={[w*built,0.04,0.04]}/><meshStandardMaterial color={C} metalness={0.4} roughness={0.5}/></mesh>)}
    {Array.from({length:Math.ceil(nx*built)},(_,i)=><mesh key={'c'+i} position={[-w/2+i*w/(nx-1),h,0]}><boxGeometry args={[0.04,0.04,d]}/><meshStandardMaterial color={C}/></mesh>)}
    {/* 止まった重機の代わりに、資材の山（鉄骨の束） */}
    {[0,1,2].map(i=><mesh key={'m'+i} position={[w/2+0.5,0.03+i*0.05,0.4]}><boxGeometry args={[1.0,0.04,0.3]}/><meshStandardMaterial color="#7a838b"/></mesh>)}
  </group>;};

export const Substation:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <mesh position={[0,0.01,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[2.2,1.6]}/><meshStandardMaterial color="#a7a49c" roughness={1}/></mesh>
    {[[-0.5,-0.3],[0.2,-0.3],[-0.5,0.35],[0.2,0.35]].map((q,i)=><group key={i}><RBox w={0.4} h={0.36} d={0.3} r={0.03} at={[q[0],0,q[1]]} color="#8d969f"/>
      {[-0.1,0,0.1].map(x=><mesh key={x} position={[q[0]+x,0.46,q[1]]}><cylinderGeometry args={[0.018,0.024,0.2,10]}/><meshStandardMaterial color="#8a5a3c"/></mesh>)}</group>)}
    {[[0.8,-0.4],[0.8,0.4]].map((q,i)=><mesh key={'p'+i} position={[q[0],0.45,q[1]]}><boxGeometry args={[0.05,0.9,0.05]}/><meshStandardMaterial color="#8a939c"/></mesh>)}
    <group scale={0.2}>{[[0,-4],[0,4]].map((q,i)=><WireFence key={i} at={[q[0],0,q[1]]} len={11} h={1.8} barbed={false}/>)}{[[-5.5,0],[5.5,0]].map((q,i)=><WireFence key={'s'+i} at={[q[0],0,q[1]]} rotY={Math.PI/2} len={8} h={1.8} barbed={false}/>)}</group>
  </group>;

// まとめた舞台。frame で建てかけ、smoke で煙の量。ServerHall（実寸）は z=80 に置く（中の場面用）
export const DcCampus:React.FC<{c:DioCtx,smoke?:number}>=({c,smoke=1})=>{const {s,glow}=c;
  return <group>
    {/* 道（手前） */}
    <Road len={44} w={1.3} at={[0,0,3.6]}/>
    <Traffic s={s} z={3.6} dir={1} n={3} L={36} v={1.2} kinds={['truck']}/>
    <Traffic s={s} z={3.6} dir={-1} n={2} L={36} v={1.0} seed={2}/>
    {/* 建屋2棟 */}
    <DcHall at={[-3.0,0,-1.5]} t={s} glow={glow}/>
    <DcHall at={[2.8,0,-1.5]} t={s+3} glow={glow} units={6}/>
    {/* 発電機のトレーラーの列（前は +x） */}
    {Array.from({length:8},(_,i)=><GasTurbine key={i} at={[-5.4+i*1.32,0,1.35]} t={s} smoke={smoke} seed={i}/>)}
    <Worker at={[2.6,0,2.3]} rotY={2.6} s={1.15}/>
    <Worker at={[0.5,0,2.2]} rotY={-2.8} s={1.15}/>
    {/* 建てかけ（奥） */}
    <SteelFrame at={[-0.2,0,-5.4]} built={0.55}/>
    {/* 変電所と鉄塔の列（右から入る） */}
    <Substation at={[6.9,0,0.4]}/>
    <group scale={0.5}><TowerLine n={4} gap={9} at={[15,0,-2]} rotY={Math.PI/2}/></group>
    {/* 松林・木・山 */}
    {Array.from({length:22},(_,i)=><Pine key={'p'+i} at={[-11+i*1.05+rnd(i)*0.5,0,-8.6-rnd(i*3)*2.4]} s={1.2+rnd(i*7)*0.5}/>)}
    {Array.from({length:8},(_,i)=><Tree key={'t'+i} at={[-10.5+i*0.9,0,-0.5+rnd(i*5)*1.6]} s={1.1}/>)}
    {Array.from({length:6},(_,i)=><Tree key={'u'+i} at={[9+rnd(i)*1.5,0,-3.5-i*1.1]} s={1.2}/>)}
    <Hills c={c} z={-34}/>
    {/* 中の場面（実寸の機械の部屋） */}
    <ServerHall at={[0,0,80]} rows={2} racks={10} t={s} ceiling={3.2}/>
  </group>;};
