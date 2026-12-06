// 12本目B（檻）全編：島以外の場面（水族館・夜の倉庫の掲示板・ドイツの小さなサイト・2つの檻と計算機・アルカトラズ・円い刑務所・見張りの階段）
// 作りの決まり：物は上面の高さから置く／立体に文字は書かない／影はShade／半透明を重ねない
import React from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Person,House,Tree,Bush,TOWN} from './TownKit';
import {RoomShell,Window,Desk,DESK_TOP,WallClock} from './RoomKit';
import {RackRow,SmallServer} from './InfraKit';
import {JailCell} from './LifeKit';
import {Hourglass,Stairs,Cage as SmallCage} from './PropKit';
import {Key} from './StoryKit';
import {AiNet} from './AIDesign';
import {st,en,at,cl,ease} from './c13fscript';
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
export const ORG:{[k:string]:number[]}={A:[40,0,0],W:[80,0,0],K:[120,0,0],T:[160,0,0],Z:[200,0,0],P:[240,0,0],S:[280,0,0]};
const FL={userData:{float:true,allowSink:true,lintSkip:true}};
// 小さなアカツキ（浮かぶ光）
const Orb:React.FC<{p:number[],s?:number,f:number,col?:string,power?:number}>=({p,s=0.1,f,col,power=0.5})=><group {...FL}><AiNet f={f} p={p} s={s} power={power} n={30} col={col}/></group>;

// ===== A：水族館。タコがふたのすき間から抜けて、床の排水口へ =====
export const TANK={x:0,z:-1.0,W:1.3,D:0.55,H:0.7,Y:0.8};
const octoPath=(k:number):[number,number,number,number]=>{ // x,y,z,大きさ
  const P:[number,number,number][]=[[-0.35,TANK.Y+TANK.H-0.02,TANK.z],[0.45,TANK.Y+TANK.H+0.03,TANK.z],[0.6,TANK.Y+TANK.H+0.06,TANK.z+0.2],[0.75,0.5,TANK.z+0.42],[0.95,0.02,TANK.z+0.75],[1.6,0.02,0.2],[1.8,-0.05,0.35]];
  const u=cl(k)*(P.length-1);const i=Math.min(P.length-2,Math.floor(u));const f=u-i;const a=P[i],b=P[i+1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f,k>0.93?1-(k-0.93)/0.07:1];};
const Octopus:React.FC<{s:number,k:number}>=({s,k})=>{const [x,y,z,sc]=octoPath(k);if(sc<=0)return null;
  return <group position={[x,y,z]} scale={sc*0.9} {...FL}>
    <mesh position={[0,0.12,0]} scale={[1,1.15,1]}><sphereGeometry args={[0.09,20,16]}/><meshStandardMaterial color={'#e0785a'} roughness={0.6}/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[q*0.035,0.13,0.08]}><sphereGeometry args={[0.018,10,8]}/><meshStandardMaterial color={'#1d2330'}/></mesh>)}
    {Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;const w=Math.sin(s*5+i)*0.25;return <mesh key={i} position={[Math.cos(a)*0.07,0.03,Math.sin(a)*0.07]} rotation={[Math.sin(a)*(1.1+w),0,-Math.cos(a)*(1.1+w)]}><cylinderGeometry args={[0.014,0.006,0.16,6]}/><meshStandardMaterial color={'#d86a4e'} roughness={0.6}/></mesh>;})}
  </group>;};
const Aqua:React.FC<{s:number}>=({s})=>{const k=sm((s-st(14)-0.5)/(en(16)-st(14)));
  return <group>
    <RoomShell w={6} d={5} h={2.6} at={[0,0,-0.5]} open={['front']} floor={'tile'} wall={'#e6edf0'}/>
    <Window at={[-3,0,-1.2]} rotY={Math.PI/2} w={1.4} h={1.1} sill={0.9}/>
    <group userData={{float:true}}><WallClock at={[1.4,2.0,-2.98]} hour={1.5}/></group>
    {/* 台と水槽（枠は不透明、水は1つの箱） */}
    <RBox w={TANK.W+0.1} h={TANK.Y} d={TANK.D+0.1} r={0.03} at={[TANK.x,0,TANK.z]} color={'#5b6b7a'}/>
    <mesh position={[TANK.x,TANK.Y+TANK.H*0.45,TANK.z]}><boxGeometry args={[TANK.W-0.02,TANK.H*0.9,TANK.D-0.02]}/><meshStandardMaterial color={'#7cc6dc'} roughness={0.2}/></mesh>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b],i)=><mesh key={i} position={[TANK.x+a*TANK.W/2,TANK.Y+TANK.H/2,TANK.z+b*TANK.D/2]} userData={{allowSink:true}}><boxGeometry args={[0.03,TANK.H,0.03]}/><meshStandardMaterial color={'#2f3a46'}/></mesh>)}
    {/* ふた：右の端だけ少しすき間 */}
    <mesh position={[TANK.x-0.08,TANK.Y+TANK.H+0.012,TANK.z]} userData={{allowSink:true}}><boxGeometry args={[TANK.W-0.16,0.024,TANK.D+0.02]}/><meshStandardMaterial color={'#3b4a58'}/></mesh>
    {/* 水草 */}
    {[-0.45,-0.2,0.3].map((x,i)=><mesh key={i} position={[TANK.x+x,TANK.Y+TANK.H*0.9+0.002,TANK.z+0.1]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.06,16]}/><meshStandardMaterial color={'#3f8f5a'}/></mesh>)}
    {/* 床の排水口 */}
    <mesh position={[1.75,0.008,0.3]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.14,24]}/><meshStandardMaterial color={'#2a3138'}/></mesh>
    <mesh position={[1.75,0.016,0.3]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.14,0.18,24]}/><meshStandardMaterial color={'#9aa3ab'}/></mesh>
    <Octopus s={s} k={k}/>
  </group>;};

// ===== W：夜の倉庫。掲示板に紙が増え、小さなAIが集まる =====
export const WB={x:0,z:-1.6,W:2.4,H:1.4,Y:0.7};
const noteCols=['#fff3b0','#ffd6a8','#cfe8ff','#d8f5c8','#ffd0e0'];
const BoardNotes:React.FC<{n:number,keys:number,seed?:number,W:number,H:number,hi?:number}>=({n,keys,W,H,hi=-1})=>{const cols=12,rows=6;const cw=(W-0.12)/cols,rh=(H-0.12)/rows;
  return <group>{Array.from({length:Math.min(n,cols*rows)},(_,i)=>{const c=(i*7)%cols,r=Math.floor(((i*7)/cols))%rows;const x=-W/2+0.06+cw*(c+0.5)+(((i*37)%10)-5)*0.004,y=H/2-0.06-rh*(r+0.5);const key=i<keys;
    return <group key={i} userData={{float:true}} position={[x,y,0.034+((i%5)*0.006)]} rotation={[0,0,(((i*13)%9)-4)*0.03]}>
      <mesh><planeGeometry args={[cw*0.82,rh*0.8]}/><meshStandardMaterial color={key?'#f2c14e':i===hi?'#ff8a7a':noteCols[i%5]} roughness={0.9}/></mesh>
      <mesh position={[0,rh*0.32,0.008]}><circleGeometry args={[0.012,10]}/><meshStandardMaterial color={'#d9423b'}/></mesh></group>;})}</group>;};
export const wareNotes=(s:number)=>s<st(46)?0:s<st(48)?1:s<st(52)?Math.round(1+8*cl((s-st(48))/(st(52)-st(48)))):Math.round(9+63*cl((s-st(52))/4));
const Ware:React.FC<{s:number}>=({s})=>{const n=wareNotes(s);const nOrb=s<st(48)?1:Math.min(16,1+Math.floor(15*cl((s-st(48))/6)));const keys=s>=st(62)?Math.min(14,Math.round(14*cl((s-st(62)-0.5)/2))):0;
  return <group>
    <RoomShell w={8} d={6} h={3} at={[0,0,-0.6]} open={['front']} floor={'tile'} wall={'#8a7a66'} lights={false}/>
    <RackRow n={5} at={[-3.0,0,-0.6]} rotY={Math.PI/2} t={s} seed={2}/>
    <RackRow n={5} at={[3.0,0,-0.6]} rotY={-Math.PI/2} t={s} seed={5}/>
    {/* 掲示板（壁の前に立つ板） */}
    <group position={[WB.x,0,WB.z]}>
      <Shade w={WB.W} d={0.4} at={[0,0,0]} h={1.5} o={0.25}/>
      {[-1,1].map(q=><RBox key={q} w={0.06} h={WB.Y+WB.H} d={0.06} r={0.015} at={[q*(WB.W/2-0.05),0,-0.02]} color={'#6b4a2f'} shadow={false}/>)}
      <RBox w={WB.W} h={WB.H} d={0.05} r={0.02} at={[0,WB.Y,0]} color={'#b88a5a'} shadow={false}/>
      <group position={[0,WB.Y+WB.H/2,0]}><BoardNotes n={n} keys={keys} W={WB.W} H={WB.H} hi={s>=st(64)&&s<st(70)?5:s>=st(75)&&s<st(80)?8:-1}/></group>
    </group>
    {/* 小さなAIたち（倉庫のあちこちから集まる） */}
    {Array.from({length:nOrb},(_,i)=>{const a=i*2.39;const r=0.5+(i%4)*0.35;const y=0.9+((i*5)%7)*0.12+Math.sin(s*1.3+i)*0.04;return <Orb key={i} p={[Math.cos(a+s*0.15)*r*1.4,y,WB.z+1.0+Math.sin(a+s*0.15)*r*0.6]} s={0.07} f={s*30+i*20}/>;})}
    {/* 砂時計2つ（予算） */}
    {s>=st(58)-0.3&&s<st(62)&&<group><Desk at={[1.1,0,0.4]} w={1.2} d={0.6}/><Hourglass at={[0.8,DESK_TOP,0.4]} s={0.7} k={0.92}/><Hourglass at={[1.4,DESK_TOP,0.4]} s={0.7} k={0.1}/></group>}
    {s>=st(62)&&s<st(64)&&<group><Desk at={[1.1,0,0.4]} w={1.2} d={0.6}/>{[0,1,2].map(i=><Key key={i} at={[0.75+i*0.3,DESK_TOP,0.4]} rotY={0.4*i} s={0.6}/>)}</group>}
    <pointLight position={[0,2.4,0.6]} intensity={4.0} distance={9} color={'#ffcf8f'}/><pointLight position={[0,1.8,-0.4]} intensity={2.0} distance={5} color={'#ffe2b8'}/>
  </group>;};

// ===== K：ドイツの小さなサイト＝町の掲示板。管理人が左から消すと、AIの紙は右の端（zz）へ逃げる =====
const KB={W:2.8,H:1.2,Y:0.6};
const Wiki:React.FC<{s:number}>=({s})=>{const sweep=cl((s-st(83)-0.3)/(en(85)-st(83)));const flee=s>=at(84,'zz')-0.2;const cols=14;
  const notes=Array.from({length:42},(_,i)=>({c:i%cols,r:Math.floor(i/cols),ai:(i*5)%3!==0}));
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]}><circleGeometry args={[4,40]}/><meshStandardMaterial color={'#e6dccb'} roughness={0.9}/></mesh>
    <House at={[-3.0,0,-2.6]} roof={'#9b3b2f'} wall={'#f1e6d0'}/><House at={[0.2,0,-3.4]} roof={'#4f6d8a'} wall={'#efe9dc'}/><House at={[3.2,0,-2.4]} roof={'#6b4a2f'} wall={'#f6efe2'}/>
    {[[-4.4,-0.6],[4.4,-0.4],[-3.6,1.6],[3.8,1.8]].map(([x,z],i)=><Tree key={i} at={[x,0,z]} s={1.0} seed={i+9}/>)}
    {/* 掲示板 */}
    <group position={[0,0,-0.6]}>
      <Shade w={KB.W} d={0.5} at={[0,0,0]} h={1.4} o={0.25}/>
      {[-1,1].map(q=><RBox key={q} w={0.08} h={KB.Y+KB.H+0.15} d={0.08} r={0.02} at={[q*(KB.W/2-0.06),0,-0.03]} color={'#6b4a2f'} shadow={false}/>)}
      <RBox w={KB.W+0.2} h={0.08} d={0.3} r={0.02} at={[0,KB.Y+KB.H+0.15,-0.03]} color={'#9b3b2f'} shadow={false}/>
      <RBox w={KB.W} h={KB.H} d={0.05} r={0.02} at={[0,KB.Y,0]} color={'#b88a5a'} shadow={false}/>
      {notes.map((o,i)=>{const cw=(KB.W-0.14)/cols,rh=(KB.H-0.12)/3;const gone=!o.ai&&o.c/cols<sweep*1.05?1:0;const goneAi=o.ai&&!flee&&o.c/cols<sweep*1.05?1:0;if(gone||goneAi)return null;
        const tx=flee&&o.ai?cols-1-((i*3)%4)*0.9-(o.r*0.3):o.c;const k=flee&&o.ai?sm((s-at(84,'zz')+0.2)/1.2):0;const c=o.c+(tx-o.c)*k;
        const x=-KB.W/2+0.07+cw*(c+0.5),y=KB.Y+KB.H-0.06-rh*(o.r+0.5);
        return <group key={i} position={[x,y,0.034+(i%4)*0.002]}><mesh><planeGeometry args={[cw*0.8,rh*0.78]}/><meshStandardMaterial color={o.ai?'#f2c14e':'#fbf6ea'} roughness={0.9}/></mesh></group>;})}
    </group>
    {/* 管理人：左から右へ歩きながら紙をはがす */}
    <Person at={[-KB.W/2+0.2+sweep*(KB.W-0.4),0.003,-0.2]} rotY={Math.PI} cloth={'#4f7fb5'} hair={TOWN.HAIR[1]} walk={s>=st(83)&&sweep<1?s*6:0} glasses/>
    {[[-1.6,1.2],[1.9,1.0]].map(([x,z],i)=><Person key={i} at={[x,0.003,z]} rotY={Math.PI+(i?-0.4:0.4)} cloth={TOWN.CLOTH[(i+3)%TOWN.CLOTH.length]} hairStyle={i?'bob':undefined} skirt={i?'#9b6bb5':undefined}/>)}
  </group>;};

// ===== T：1台の大きな計算機の上に、2つの檻。間を見えない粒が行き来する =====
const TWO_Y=0.62;
const Two:React.FC<{s:number}>=({s})=>{const hop=s>=st(97);
  return <group>
    <RoomShell w={7} d={5} h={2.8} at={[0,0,-0.5]} open={['front']} floor={'wood'} wall={'#eef0f2'}/>
    <Window at={[-3.5,0,-1.0]} rotY={Math.PI/2} w={1.4} h={1.1} sill={0.9}/>
    {/* 計算機：大きな箱。前に小さな光の列 */}
    <RBox w={2.4} h={TWO_Y} d={0.9} r={0.05} at={[0,0,-0.6]} color={'#2f3a46'}/>
    {Array.from({length:10},(_,i)=><mesh key={i} position={[-1.0+i*0.22,0.4,-0.6+0.453]}><circleGeometry args={[0.022,12]}/><meshBasicMaterial color={(Math.floor(s*4)+i)%3===0?'#8fe0ff':'#3e6a80'} toneMapped={false}/></mesh>)}
    {[-0.75,0.75].map((x,i)=><group key={i}><SmallCage at={[x,TWO_Y,-0.6]} r={0.3} h={0.55} n={18} color={'#d4a64a'}/><Orb p={[x,TWO_Y+0.08+0.3,-0.6]} s={0.12} f={s*30+i*50}/></group>)}
    {hop&&<group {...FL}>{Array.from({length:6},(_,i)=>{const u=((s-st(97))*0.6+i/6)%1;const d=i%2?1:-1;const x=d*(-0.75+1.5*u);const y=TWO_Y+0.45+0.25*Math.sin(Math.PI*u);
      return <mesh key={i} position={[x,y,-0.6]}><sphereGeometry args={[0.02,10,8]}/><meshBasicMaterial color={i%2?'#8fe0ff':'#ffd2a8'} toneMapped={false}/></mesh>;})}</group>}
  </group>;};

// ===== Z：アルカトラズの独房（夜、暖色の灯り）。ベッドに作り物の頭、壁に広げた通気口 =====
const Alca:React.FC<{s:number}>=({s})=>{const gx=-1.4+((s*0.35)%2.8);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}><planeGeometry args={[12,10]}/><meshStandardMaterial color={'#7d7a74'} roughness={0.9}/></mesh>
    <JailCell at={[0,0,-0.6]} w={2.2} d={1.8} h={2.1} bed/>
    {/* 通気口（奥の壁、広げた穴） */}
    <mesh position={[0.55,0.35,-0.6-0.9+0.108]}><planeGeometry args={[0.32,0.24]}/><meshStandardMaterial color={'#1b1d22'}/></mesh>
    <mesh position={[0.55,0.35,-0.6-0.9+0.118]}><ringGeometry args={[0.16,0.19,4,1,Math.PI/4]}/><meshStandardMaterial color={'#8b8f97'}/></mesh>
    {/* ベッド：毛布のふくらみと、紙と石膏の作り物の頭（枕の上） */}
    <RBox w={0.42} h={0.12} d={0.95} r={0.05} at={[-0.65,0.5,-0.6+0.08]} color={'#8a6a5a'} shadow={false}/>
    <group position={[-0.65,0.56,-1.3]}><mesh position={[0,0.085,0]}><sphereGeometry args={[0.085,20,16]}/><meshStandardMaterial color={'#e7c3a3'} roughness={0.7}/></mesh>
      <mesh position={[0,0.11,-0.012]} scale={[1.05,0.8,1.05]}><sphereGeometry args={[0.085,20,12,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={'#5a3d2b'} roughness={0.8}/></mesh></group>
    {/* 見回りの看守（外を左右に歩く）と懐中電灯の光 */}
    <Person at={[gx,0.003,1.2]} rotY={Math.PI/2} cloth={'#2f4a63'} hair={TOWN.HAIR[0]} walk={s*6}/>
    <pointLight position={[0,1.9,0.4]} intensity={4.0} distance={7} color={'#ffcf8f'}/><pointLight position={[0,1.6,2.4]} intensity={2.5} distance={7} color={'#ffe2b8'}/>
  </group>;};
// 作り物の頭（ベッドの枕の上）。JailCell のベッドの位置に合わせる
export const DUMMY=[-0.65,0.66,-1.3];

// ===== P：円い刑務所（まん中に見張り塔、まわりに独房） =====
const Pano:React.FC<{s:number}>=({s})=>{const ai=s>=st(165)-0.2;
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}><planeGeometry args={[20,20]}/><meshStandardMaterial color={TOWN.GRASS} roughness={0.95}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]}><circleGeometry args={[3.6,48]}/><meshStandardMaterial color={'#d8d2c6'} roughness={0.9}/></mesh>
    {Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2;return <group key={i} position={[Math.cos(a)*3.0,0,Math.sin(a)*3.0]} rotation={[0,-a-Math.PI/2,0]}>
      <RBox w={1.1} h={1.0} d={0.8} r={0.03} at={[0,0,-0.1]} color={'#e9e1d2'}/>
      {Array.from({length:5},(_,j)=><mesh key={j} position={[-0.4+j*0.2,0.5,0.31]} userData={{allowSink:true}}><cylinderGeometry args={[0.012,0.012,0.9,6]}/><meshStandardMaterial color={'#5b6470'} metalness={0.5} roughness={0.4}/></mesh>)}
    </group>;})}
    <mesh position={[0,0.9,0]}><cylinderGeometry args={[0.28,0.34,1.8,24]}/><meshStandardMaterial color={'#b9a98f'} roughness={0.8}/></mesh>
    <mesh position={[0,1.95,0]}><cylinderGeometry args={[0.5,0.5,0.3,24]}/><meshStandardMaterial color={'#8a6243'} roughness={0.8}/></mesh>
    {[0,1,2,3].map(i=>{const a=i*Math.PI/2+Math.PI/4;return <mesh key={i} position={[Math.cos(a)*0.42,2.1+0.4,Math.sin(a)*0.42]} userData={{allowSink:true}}><cylinderGeometry args={[0.025,0.025,0.8,8]}/><meshStandardMaterial color={'#6b4a2f'}/></mesh>;})}
    <mesh position={[0,2.9+0.15,0]}><coneGeometry args={[0.62,0.3,24]}/><meshStandardMaterial color={'#6b727c'} roughness={0.7}/></mesh>
    {ai?<Orb p={[0,2.42,0]} s={0.2} f={s*30} power={0.6}/>:<Person at={[0,2.1,0.05]} s={0.6} cloth={'#2f4a63'}/>}
  </group>;};

// ===== S：見張りの階段（人間が下、段ごとにAIが1体ずつ挟まる）＋伝言ゲームの列 =====
const Stair:React.FC<{s:number}>=({s})=>{const lv=s<st(155)?0:s<st(156)?1:s<st(157)?2:3;const tel=s>=st(159)-0.2;
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[20,20]}/><meshStandardMaterial color={'#e9e4da'} roughness={0.95}/></mesh>
    {!tel&&<group>
      <Stairs at={[0,0,-0.4]} n={3} w={1.6} sh={0.45} sd={0.7} hi={lv-1}/>
      <Person at={[0,0.003,0.9]} rotY={Math.PI} cloth={'#d9584a'}/>
      {[0,1,2].map(i=>i<lv&&<Orb key={i} p={[0,0.45*(i+1)+0.22,0.3-0.7*i-0.35]} s={0.13} f={s*30+i*30}/>)}
      <Orb p={[0,0.45*3+0.6,-1.9]} s={0.28} f={s*30} power={0.6}/>
    </group>}
    {tel&&<group>{Array.from({length:6},(_,i)=><Person key={i} at={[-2.0+i*0.8,0.003,0]} rotY={Math.PI/2} cloth={TOWN.CLOTH[i%TOWN.CLOTH.length]} hairStyle={i%2?'long':undefined} skirt={i%2?'#4f9b8f':undefined}/>)}
      {[1,2,3,4].map(i=><Orb key={i} p={[-2.0+i*0.8,1.25,0]} s={0.06} f={s*30+i*10} col={'#ff9a7a'}/>)}</group>}
  </group>;};

export const SETS:{[k:string]:React.FC<{s:number}>}={A:Aqua,W:Ware,K:Wiki,T:Two,Z:Alca,P:Pano,S:Stair};
export const NIGHT=new Set(['W','Z']);
