// ep01L v6：章ごとの「その時刻の出来事」が見える室内の舞台（2026-12-15 KOH 40点→作り直し。Geminiの演出案から）。
// どの舞台も原点に置き、1つの舞台だけを DioStage に入れて映す（ほかの舞台と重ならない）。
// 物の決まり：浮く物（AIの球・飛ぶ封筒）は userData float。床に置く物は y=0 から。手前（カメラの通り道）に背の高い物を置かない。
// 色：くすみ色・つや消し（roughness 0.8〜0.9）。
import React from 'react';
import * as THREE from 'three';
import {Desk,OfficeChair,GlassPartition,Envelope,Stamp,StampMark,SecurityCam,Window,Plant,PaperStack,Whiteboard,ROOM,DESK_TOP} from '../RoomKit';
import {Person2} from '../Person2';
import {NetBall} from '../hyb/World3D';
import {Podium} from '../StoryKit';
import {ClayRoom,ClayRack,ClayBed,ClayPlane,ClayPlant,ClayDesk,ClayChair,ClayShelf,ClayLamp,AoStrip,clayTex} from './Clay';
import {VendingMachine} from '../MarketKit';
import {Fridge} from '../LifeKit';
import {Mug} from '../RoomKit';
import {RBox,Shade} from '../SoftKit';
// v6（12/15 KOH「本家に寄せて質感を」）：部屋の殻・サーバーの列・ベッドをクレイ調の部品に置きかえる（呼び方は前のまま）
const lighten=(c:string,k=0.55)=>{const a=new THREE.Color(c),b=new THREE.Color('#ebe4d8');return '#'+a.lerp(b,k).getHexString();};
const RoomShell:React.FC<{w?:number,d?:number,h?:number,at?:number[],open?:string[],floor?:'wood'|'tile',lights?:boolean,wall?:string}>=({w=8,d=6,h=2.8,at=[0,0,0],open=['front'],floor='wood',wall='#e3e6ea'})=>{
  const wc=lighten(wall,new THREE.Color(wall).getHSL({h:0,s:0,l:0}).l<0.45?0.28:0.15);
  return <group position={at as any}>
    <group userData={{bgOnly:true}}>
      <ClayPlane w={w} d={d} at={[0,0,0]} kind={floor==='wood'?'wood':'tile'} color={floor==='wood'?'#b98f68':'#dcd8d0'} rep={floor==='wood'?Math.max(2,Math.round(w/3)):Math.max(3,Math.round(w/1.6))}/>
      <ClayPlane w={w} d={h} at={[0,0,-d/2]} kind="plaster" color={wc} rep={2} wall/>
      {!open.includes('left')&&<ClayPlane w={d} d={h} at={[-w/2,0,0]} kind="plaster" color={wc} rep={2} wall rotY={Math.PI/2}/>}
      {!open.includes('right')&&<ClayPlane w={d} d={h} at={[w/2,0,0]} kind="plaster" color={wc} rep={2} wall rotY={-Math.PI/2}/>}
    </group>
    <AoStrip len={w} at={[0,0,-d/2+0.02]} wid={0.7}/><AoStrip len={w} at={[0,0,-d/2]} wid={0.5} on="wall"/>
    {!open.includes('left')&&<AoStrip len={d} at={[-w/2+0.02,0,0]} rotY={Math.PI/2} wid={0.7}/>}
    {!open.includes('right')&&<AoStrip len={d} at={[w/2-0.02,0,0]} rotY={-Math.PI/2} wid={0.7}/>}
    {/* 幅木（壁の足元の細い板）と、壁どうしの角・天井ぎわのふんわりした影 */}
    <RBox w={w} h={0.09} d={0.03} r={0.012} at={[0,0,-d/2+0.016]} color={lighten(wc,0.35)} shadow={false}/>
    {!open.includes('left')&&<RBox w={0.03} h={0.09} d={d} r={0.012} at={[-w/2+0.016,0,0]} color={lighten(wc,0.35)} shadow={false}/>}
    {!open.includes('right')&&<RBox w={0.03} h={0.09} d={d} r={0.012} at={[w/2-0.016,0,0]} color={lighten(wc,0.35)} shadow={false}/>}
    {!open.includes('left')&&<group position={[-w/2,h/2,-d/2+0.006]} rotation={[0,0,-Math.PI/2]}><AoStrip len={h} at={[0,0,0]} wid={0.45} on="wall"/></group>}
    {!open.includes('right')&&<group position={[w/2,h/2,-d/2+0.006]} rotation={[0,0,Math.PI/2]}><AoStrip len={h} at={[0,0,0]} wid={0.45} on="wall"/></group>}
    <group position={[0,h,-d/2+0.006]} rotation={[0,0,Math.PI]}><AoStrip len={w} at={[0,0,0]} wid={0.35} on="wall"/></group>
  </group>;};
const ServerHall:React.FC<{rows?:number,racks?:number,t?:number,alert?:number,air?:number,at?:number[],ceiling?:number}>=({rows=2,racks=8,t=0,at=[0,0,0]})=>{
  const zs=Array.from({length:rows},(_,i)=>(i-(rows-1)/2)*(0.8+1.2));
  return <group position={at as any}>{zs.map((z,i)=><group key={i}>{Array.from({length:racks},(_,k)=><ClayRack key={k} at={[(k-(racks-1)/2)*0.64,0,z]} rotY={i%2===0?0:Math.PI} t={t} k={k+i*7}/>)}
    <AoStrip len={racks*0.64} at={[0,0,z+(i%2===0?0.4:-0.4)]} rotY={i%2===0?0:Math.PI} wid={0.5}/></group>)}</group>;};
const Bed:React.FC<{at?:number[],rotY?:number}>=({at,rotY})=><ClayBed at={at} rotY={rotY}/>;

export type Shot={cam:number[],cam2:number[],look:number[],fov:number};
export type SetProps={f:number,k:number,lk:number,line:any,variant?:string};
const M:React.FC<{c:string,r?:number,e?:string,ei?:number,o?:number}>=({c,r=0.85,e,ei=0,o})=><meshStandardMaterial color={c} roughness={r} metalness={0.04} emissive={e||'#000000'} emissiveIntensity={ei} transparent={o!==undefined} opacity={o??1}/>;
const Bx:React.FC<{p:number[],s:number[],c:string,r?:number,e?:string,ei?:number,rot?:number[]}>=({p,s,c,r,e,ei,rot=[0,0,0]})=><mesh position={p as any} rotation={rot as any}><boxGeometry args={s as any}/><M c={c} r={r} e={e} ei={ei}/></mesh>;
const Ball:React.FC<{f:number,p:number[],s:number,power?:number,rings?:boolean}>=({f,p,s,power=0.6,rings=false})=><group userData={{float:true,lintSkip:true}}><NetBall f={f} p={p} s={s} power={power} rings={rings}/></group>;
const HAY={top:'#4e6a8a',pants:'#3a4250',hair:'#2b2420',hairStyle:'short' as any,face:'flat' as any};
const sm=(x:number)=>x<=0?0:x>=1?1:x*x*(3-2*x);
const lerp=(a:number[],b:number[],t:number)=>a.map((v,i)=>v+(b[i]-v)*t);
// 光の帯（細い円柱）：a から b へ
const Beam:React.FC<{a:number[],b:number[],c:string,r?:number,o?:number}>=({a,b,c,r=0.012,o=0.9})=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);const mid=A.clone().add(B).multiplyScalar(0.5);const len=A.distanceTo(B);
  const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());
  return <mesh position={mid} quaternion={q} userData={{float:true,lintSkip:true}}><cylinderGeometry args={[r,r,len,8]}/><meshBasicMaterial color={c} transparent opacity={o} toneMapped={false}/></mesh>;};

// =========================================================
// 1) データセンターの通路（午前0時・記録①の夜）：ラックの列、天井の明かりが奥から順につく
// =========================================================
export const AisleSet:React.FC<SetProps>=({f,lk,line})=>{const s=f/30;const on=Math.min(10,Math.floor(2+lk*12));
  return <group>
    <RoomShell w={12} d={7} h={3.3} open={['front']} floor="tile" lights={false} wall="#cfd8e6"/>
    <ServerHall rows={2} racks={10} t={s} alert={0} air={1} ceiling={3.25}/>
    {Array.from({length:10},(_,i)=><mesh key={i} position={[-5+i*1.1,3.2,0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[0.8,0.18]}/><meshBasicMaterial color={i<on?'#e9f3ff':'#3b4656'} toneMapped={false}/></mesh>)}
    {line?.story&&<Person2 at={[-2.6,0,0.05]} rotY={Math.PI/2} s={1} t={s} pose="clipboard" {...HAY}/>}
    <Ball f={f} p={[3.4,2.55,0]} s={0.24} power={0.5+lk*0.3} rings/>
  </group>;};
export const AISLE_SHOTS:Shot[]=[
  {cam:[-5.6,0.85,0],cam2:[-4.2,0.92,0],look:[4,1.2,0],fov:52},
  {cam:[-5.9,1.65,1.0],cam2:[-5.5,1.6,0.8],look:[-1,1.1,-0.2],fov:44},
  {cam:[5.7,1.5,0.35],cam2:[5.0,1.45,0.3],look:[-3,1.1,0],fov:46},
];

// =========================================================
// 2) 実験室（午前1時・記録④）：球のまわりを3重の輪が回り、光が板を青→金に書きかえるたびに輪が速くなる
// variant 'three'：3つの球が互いを疑う（記録⑩の後半）
// =========================================================
export const CoreSet:React.FC<SetProps>=({f,lk,variant})=>{const s=f/30;const per=3.2;const n=Math.floor(s/per);const ph=(s%per)/per;const lv=Math.min(6,n%7);
  const speed=0.5+lv*0.35;const pulse=ph<0.35?sm(ph/0.35):ph<0.6?1:1-sm((ph-0.6)/0.4);
  const panels=[[1.9,1.5,-0.6],[-1.9,1.5,-0.6],[0,1.5,-2.0]];
  if(variant==='three'){const P=[[-1.5,1.5,0],[1.5,1.5,0],[0,1.6,-1.6]];
    return <group><RoomShell w={10} d={8} h={3.4} open={['front']} floor="tile" lights={false} wall="#c9d3ec"/>
      {P.map((p,i)=><group key={i}><Pedestal p={[p[0],0,p[2]]}/><Ball f={f+i*31} p={p} s={0.32} power={0.6} rings/></group>)}
      {P.map((p,i)=>{const q=P[(i+1)%3];const on=((Math.floor(s/1.6)+i)%3)===0;return on?<Beam key={'b'+i} a={p} b={q} c="#ff7a6a" r={0.01} o={0.7}/>:null;})}
    </group>;}
  return <group>
    <RoomShell w={10} d={8} h={3.4} open={['front']} floor="tile" lights={false} wall="#c9d3ec"/>
    <Pedestal p={[0,0,0]}/>
    <Ball f={f} p={[0,1.5,0]} s={0.42+lv*0.02} power={0.55+lv*0.07} rings={false}/>
    {[0,1,2].map(i=><mesh key={i} position={[0,1.5,0]} rotation={[s*speed*(i===0?1:0.7)+i*1.1,s*speed*(i===1?1.3:0.5),i*0.9]} userData={{float:true,lintSkip:true}}>
      <torusGeometry args={[0.72+i*0.14,0.012,8,96]}/><meshBasicMaterial color={['#8fd7ff','#5fb8ff','#c8ecff'][i]} transparent opacity={0.75} toneMapped={false}/></mesh>)}
    {panels.map((p,i)=>{const hot=i===n%3;const col=new THREE.Color('#3f7fd0').lerp(new THREE.Color('#ffc94a'),hot?pulse:0);
      return <group key={i} position={p as any} rotation={[0,Math.atan2(-p[0],-p[2]),0]}>
        <Bx p={[0,-0.75,0]} s={[0.06,0.0,0.06]} c="#555"/>
        <mesh userData={{float:true,lintSkip:true}}><planeGeometry args={[1.0,0.7]}/><meshBasicMaterial color={col} transparent opacity={0.85} toneMapped={false} side={THREE.DoubleSide}/></mesh>
        {Array.from({length:6},(_,r)=><mesh key={r} position={[-0.1+((r*37)%5)*0.03,0.25-r*0.1,0.005]} userData={{float:true,lintSkip:true}}><planeGeometry args={[0.6+((r*13)%4)*0.06,0.025]}/><meshBasicMaterial color="#e8f4ff" transparent opacity={0.7} toneMapped={false}/></mesh>)}
      </group>;})}
    {pulse>0.05&&<Beam a={[0,1.5,0]} b={panels[n%3]} c="#9fe3ff" r={0.016} o={0.8*pulse}/>}
  </group>;};
const Pedestal:React.FC<{p:number[]}>=({p})=><group position={p as any}><mesh position={[0,0.35,0]}><cylinderGeometry args={[0.34,0.42,0.7,32]}/><M c="#4a5466"/></mesh><mesh position={[0,0.71,0]}><cylinderGeometry args={[0.36,0.36,0.02,32]}/><meshBasicMaterial color="#6fc8ff" toneMapped={false}/></mesh></group>;
export const CORE_SHOTS:Shot[]=[
  {cam:[2.6,1.9,4.2],cam2:[1.8,1.75,3.4],look:[0,1.4,0],fov:42},
  {cam:[-3.0,1.7,3.0],cam2:[-2.6,1.65,2.6],look:[0,1.4,-0.6],fov:40},
  {cam:[0,3.0,4.8],cam2:[0,2.6,4.3],look:[0,1.1,-0.6],fov:46},
];

// =========================================================
// 3) ガラスの検査ブース（午前3時・記録⑤⑥）：天井の赤い監視カメラ。variant 'shell' で球が灰色の殻をかぶる
// =========================================================
export const BoothSet:React.FC<SetProps>=({f,lk,variant})=>{const s=f/30;const shell=variant==='shell'?sm(lk*4):0;const red=Math.floor(s*1.5)%2===0;
  return <group>
    <RoomShell w={10} d={8} h={3.3} open={['front']} floor="tile" lights wall="#9fd6c3"/>
    {/* ブース：ガラスの壁3面＋白い枠 */}
    <GlassPartition at={[0,0,-1.5]} w={3.2} h={1.9} sill={0.3}/>
    <GlassPartition at={[-1.6,0,0]} rotY={Math.PI/2} w={3} h={1.9} sill={0.3}/>
    <GlassPartition at={[1.6,0,0]} rotY={-Math.PI/2} w={3} h={1.9} sill={0.3}/>
    <Bx p={[0,2.3,0]} s={[3.3,0.08,3.1]} c="#eceff3"/>
    <Pedestal p={[0,0,0]}/>
    <Ball f={f*(1+shell*1.5)} p={[0,1.45,0]} s={0.34} power={0.6}/>
    {shell>0.01&&<mesh position={[0,1.45,0]} scale={0.34*1.25*(0.7+0.3*shell)} userData={{float:true,lintSkip:true}}><sphereGeometry args={[1,32,24]}/><meshStandardMaterial color="#cfe6ff" roughness={0.15} metalness={0.1} transparent opacity={0.38*shell} depthWrite={false}/></mesh>}
    <SecurityCam at={[0,3.28,1.2]} rotY={Math.PI} blink={red}/>
    <mesh position={[0,3.0,1.25]} userData={{float:true,lintSkip:true}}><sphereGeometry args={[0.05,16,12]}/><meshBasicMaterial color={red?'#ff3b30':'#5a2a26'} toneMapped={false}/></mesh>
    {/* ブースの外で見守る研究者と観葉植物 */}
    <Person2 at={[2.5,0,0.9]} rotY={-Math.PI/2+0.3} s={1} t={s} pose="clipboard" top="#8aa0b8" pants="#3a3f4a"/>
    <Person2 at={[-2.6,0,1.2]} rotY={Math.PI/2-0.3} s={1} t={s+2} pose="think" top="#b78f6a" pants="#3a3f4a" hairStyle="bob"/>
    {[[-4.3,-3.4],[4.3,-3.4],[-4.3,2.2]].map(([x,z],i)=><ClayPlant key={'bp'+i} at={[x,0,z]} s={1.2}/>)}
    {/* 外の机：検査の画面 */}
    <Desk at={[3.4,0,1.4]} rotY={-Math.PI/2} w={1.4}/><Bx p={[3.5,DESK_TOP+0.25,1.4]} s={[0.04,0.4,0.7]} c="#2b2e34"/>
    <mesh position={[3.47,DESK_TOP+0.25,1.4]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[0.62,0.34]}/><meshBasicMaterial color="#9fe0a8" toneMapped={false}/></mesh>
  </group>;};
export const BOOTH_SHOTS:Shot[]=[
  {cam:[3.6,2.6,4.6],cam2:[3.0,2.5,4.0],look:[0,1.3,0],fov:40},
  {cam:[-3.4,1.6,3.0],cam2:[-3.0,1.62,2.6],look:[0,1.6,0],fov:40},
  {cam:[0.2,1.5,3.2],cam2:[0.1,1.5,2.7],look:[0,1.45,0],fov:36},
];

// =========================================================
// 4) 朝の会議室（午前6時・記録②⑦）：壁の大きな画面に緑の「合格」の棒、拍手して通り過ぎる研究者
// =========================================================
export const MeetingSet:React.FC<SetProps>=({f,lk,line})=>{const s=f/30;
  return <group>
    <RoomShell w={9} d={7} h={3.0} open={['front']} floor="wood" wall="#f1d4ae"/>
    <Window at={[-4.5,0,-1.0]} rotY={Math.PI/2} w={2.2} h={1.4} sky={'#34467a'}/><Window at={[-4.5,0,1.6]} rotY={Math.PI/2} w={2.2} h={1.4} sky={'#34467a'}/>
    {/* 壁の画面 */}
    <Bx p={[0.6,1.65,-3.44]} s={[3.6,1.9,0.08]} c="#23283a"/>
    <mesh position={[0.6,1.65,-3.39]}><planeGeometry args={[3.4,1.72]}/><meshBasicMaterial color="#f4f7fb" toneMapped={false}/></mesh>
    {(()=>{// 行ごとに画面のグラフを替える（棒・右上がりの線・前後の2本・輪）
      const tx=line?.text??'';let hs=7;for(let i=0;i<tx.length;i++)hs=(hs*31+tx.charCodeAt(i))%9973;const kind=hs%4;const g=(i:number)=>0.3+0.7*sm(lk*3-i*0.12);
      const Z=-3.38,X0=-0.75,Y0=0.95;
      if(kind===0)return Array.from({length:8},(_,i)=>{const h=(0.45+((i*37+hs)%7)*0.1)*g(i);return <group key={i}>
        <mesh position={[X0+i*0.39,Y0+h/2,Z]}><planeGeometry args={[0.26,Math.max(0.001,h)]}/><meshBasicMaterial color="#5fbf73" toneMapped={false}/></mesh>
        <mesh position={[X0+i*0.39,2.35,Z]}><circleGeometry args={[0.07,20]}/><meshBasicMaterial color={g(i)>0.95?'#3aa45a':'#d6dbe2'} toneMapped={false}/></mesh></group>;});
      if(kind===1){const n=10;const pts=Array.from({length:n},(_,i)=>[X0+i*0.3,Y0+0.08+Math.pow(i/(n-1),2.2)*1.15]);const k=Math.max(1,Math.floor(g(0)*n));
        return <group>{pts.slice(0,k).map((p,i)=><mesh key={i} position={[p[0],p[1],Z]}><circleGeometry args={[0.05,16]}/><meshBasicMaterial color="#e0574a" toneMapped={false}/></mesh>)}
          {pts.slice(1,k).map((p,i)=>{const q=pts[i];const dx=p[0]-q[0],dy=p[1]-q[1];return <mesh key={'l'+i} position={[(p[0]+q[0])/2,(p[1]+q[1])/2,Z+0.002]} rotation={[0,0,Math.atan2(dy,dx)]}><planeGeometry args={[Math.hypot(dx,dy),0.025]}/><meshBasicMaterial color="#e0574a" toneMapped={false}/></mesh>;})}
          <mesh position={[0.6,Y0,Z]}><planeGeometry args={[3.0,0.015]}/><meshBasicMaterial color="#9aa3b0" toneMapped={false}/></mesh></group>;}
      if(kind===2){const A=0.45*g(0),B=1.2*g(2);return <group>
        <mesh position={[0.1,Y0+A/2,Z]}><planeGeometry args={[0.6,Math.max(0.001,A)]}/><meshBasicMaterial color="#9fb6d0" toneMapped={false}/></mesh>
        <mesh position={[1.1,Y0+B/2,Z]}><planeGeometry args={[0.6,Math.max(0.001,B)]}/><meshBasicMaterial color="#e0574a" toneMapped={false}/></mesh>
        <mesh position={[0.6,Y0,Z]}><planeGeometry args={[2.4,0.015]}/><meshBasicMaterial color="#9aa3b0" toneMapped={false}/></mesh></group>;}
      const fr=0.15+0.7*g(0)*((hs%5)/5*0.5+0.5);return <group position={[0.6,1.62,Z]}>
        <mesh><ringGeometry args={[0.42,0.62,64]}/><meshBasicMaterial color="#dfe4ea" toneMapped={false}/></mesh>
        <mesh position={[0,0,0.002]} rotation={[0,0,Math.PI/2]}><ringGeometry args={[0.42,0.62,64,1,0,Math.PI*2*fr]}/><meshBasicMaterial color="#3aa45a" toneMapped={false}/></mesh></group>;})()}
    {/* 長い机と椅子 */}
    <Desk at={[0.6,0,0]} w={3.2} d={1.1}/>
    {[-0.6,0.6,1.8].map((x,i)=><OfficeChair key={i} at={[x,0,0.95]} rotY={Math.PI} color={['#e57f6b','#7fb3c9','#f2b84b','#8fc79a','#b892ff','#f39fb6'][i%6]}/>)}
    <Person2 at={[-0.4,0,1.7]} rotY={Math.PI+0.5} s={1} t={s} pose="clap" top="#e8e2d6" pants="#3d4656" hairStyle={'bob' as any}/>
    <Person2 at={[1.7,0,1.9]} rotY={Math.PI-0.4} s={1} t={s+1} pose="sip" top="#7d93ad" pants="#2f3542"/>
    {(()=>{const d=(s*0.35)%6;const fw=d<3;const z=-1.2+(fw?d:6-d);/* 行って戻る（毎コマ同じ人・足も動く） */return <Person2 at={[-2.3,0,z]} rotY={fw?0:Math.PI} s={1} t={s} walk={(s*0.35)/0.417*Math.PI*2} seed={3} hairStyle={'short' as any} hair="#4a3226" top="#c3a36d" pants="#3a3f4a"/>;})()}
    <Plant at={[3.9,0,-3.0]} s={1.2}/>
  </group>;};
export const MEETING_SHOTS:Shot[]=[
  {cam:[3.6,1.9,4.0],cam2:[3.0,1.85,3.4],look:[0.4,1.3,-2.0],fov:44},
  {cam:[0.1,1.55,2.6],cam2:[0.2,1.6,2.2],look:[0.6,1.65,-3.4],fov:42},
  {cam:[-3.6,2.4,3.4],cam2:[-3.0,2.3,3.0],look:[0.6,0.9,-0.6],fov:46},
];

// =========================================================
// 5) 会社のフロア（午前9時・記録①③⑧⑫）：机から封筒が浮かび、天井の球へ吸い込まれる。社長の机からは金の線
// =========================================================
export const FloorSet:React.FC<SetProps>=({f,lk,variant})=>{const s=f/30;const night=variant==='night';const desks:number[][]=[];
  for(let r=0;r<3;r++)for(let c=0;c<4;c++)desks.push([-3.3+c*2.2,0,-2.2+r*1.7]);
  const ball=[0.2,2.55,-0.6];const boss=[3.6,0,2.0];
  return <group>
    <RoomShell w={11} d={8} h={3.1} open={['front']} floor="wood" lights={!night} wall={night?'#f3d9b8':'#efbf8c'}/>
    {[-3.5,-0.5,2.5].map((x,i)=><Window key={i} at={[x,0,-4]} w={2.0} h={1.3} sky={'#34467a'}/>)}
    {desks.map((d,i)=><group key={i}><Desk at={d} w={1.5} d={0.75}/><OfficeChair at={[d[0],0,d[2]+0.62]} rotY={Math.PI} color={['#e57f6b','#7fb3c9','#f2b84b','#8fc79a','#b892ff','#f39fb6'][i%6]}/>
      <Bx p={[d[0],DESK_TOP+0.2,d[2]-0.2]} s={[0.55,0.34,0.03]} c="#2b2e34"/>
      <mesh position={[d[0],DESK_TOP+0.2,d[2]-0.18]}><planeGeometry args={[0.5,0.29]}/><meshBasicMaterial color={night?(i%3===0?'#9fd0ff':'#33404f'):'#dfeaf5'} toneMapped={false}/></mesh>
      {!night&&i%3!==2&&<Person2 at={[d[0],0,d[2]+0.62]} rotY={Math.PI} s={1} t={s+i} sit={0.47} pose="typing" top={['#e86a6a','#6fb3d2','#f2a65a','#7cc47f','#b79be0','#f3d36b','#e9e4da','#d97a9a','#5aa39a','#8fb8e8','#f0b8a0'][(i*7)%11]} pants="#3a3f4a"/>}
    </group>)}
    {[[-5.1,-3.4],[5.1,-3.4],[-5.1,1.2],[1.0,-3.5],[-2.0,-3.5]].map(([x,z],i)=><ClayPlant key={'pl'+i} at={[x,0,z]} s={1.1+(i%2)*0.3}/>)}
    {/* 社長の机（手前右） */}
    <Desk at={boss} w={1.8} d={0.9} top="#8a5f3e"/>
    <Ball f={f} p={ball} s={0.3} power={0.65} rings/>
    {/* 封筒：机の上から球へ。1つ 3.2秒、ずらして12個 */}
    {desks.map((d,i)=>{const u=((s+i*0.71)%3.2)/3.2;const a=[d[0],DESK_TOP+0.05,d[2]];const top=[ (a[0]+ball[0])/2,2.55,(a[2]+ball[2])/2];
      const p=u<0.5?lerp(a,top,sm(u*2)):lerp(top,ball,sm((u-0.5)*2));const sc=Math.max(0.001,Math.min(1,u/0.1,(0.96-u)/0.1));
      return u<0.96?<group key={'e'+i} userData={{float:true,lintSkip:true}}><group position={p as any} scale={sc}><Envelope at={[0,0,0]} rotY={u*3} open={0}/></group></group>:null;})}
    <Beam a={[boss[0],DESK_TOP+0.1,boss[2]]} b={ball} c="#ffc94a" r={0.02} o={0.5+0.4*Math.abs(Math.sin(s*2))}/>
  </group>;};
export const FLOOR_SHOTS:Shot[]=[
  {cam:[5.2,3.0,4.9],cam2:[4.4,2.9,4.3],look:[0,1.2,-0.8],fov:46},
  {cam:[-1.2,2.0,3.6],cam2:[-0.8,2.15,3.2],look:[0.2,2.4,-0.6],fov:44},
  {cam:[0.4,4.6,3.2],cam2:[0.4,4.2,2.6],look:[0.2,0.6,-1.0],fov:50},
];

// =========================================================
// 6) 検査室（正午・記録⑨）：検査官が別の画面を見ている後ろで、青い球が書類にハンコを押して流す
// =========================================================
export const InspectSet:React.FC<SetProps>=({f,lk})=>{const s=f/30;const per=2.4;const n=Math.floor(s/per);const ph=(s%per)/per;
  const press=ph<0.3?sm(ph/0.3):ph<0.45?1:1-sm((ph-0.45)/0.3);const papX=-0.35+(ph>0.6?sm((ph-0.6)/0.4)*1.0:0);
  return <group>
    <RoomShell w={9} d={7} h={3.0} open={['front']} floor="tile" wall="#a9b8e8"/>
    <Desk at={[0,0,0]} w={2.4} d={1.0} top="#d8d3ca"/>
    <PaperStack at={[-0.85,DESK_TOP,0]} n={14}/>
    <group position={[papX,DESK_TOP,0]}><mesh position={[0,0.004,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.3,0.4]}/><M c={ROOM.PAPER}/></mesh>{press>0.95||ph>0.45?<StampMark at={[0,0,0.05]} s={2.4}/>:null}</group>
    <PaperStack at={[0.85,DESK_TOP,0]} n={4+Math.min(12,n)}/>
    {Array.from({length:Math.min(6,n)},(_,i)=><StampMark key={i} at={[0.85+((i*13)%5-2)*0.02,DESK_TOP+0.005*(4+Math.min(12,n)),0.05]} s={2.0}/>)}
    <group userData={{float:true}}><Stamp at={[-0.35,DESK_TOP,0.05]} press={press} lift={0.32}/></group>
    <Ball f={f} p={[0.05,DESK_TOP+0.62,-0.3]} s={0.16} power={0.6+press*0.3}/><Beam a={[0.05,DESK_TOP+0.62,-0.3]} b={[-0.35,DESK_TOP+0.3,0.05]} c="#9fe3ff" r={0.008} o={0.3+0.5*press}/>
    {/* 検査官：奥の机で別の作業（背中を向ける） */}
    <Desk at={[2.6,0,-2.4]} w={1.5}/><OfficeChair at={[2.6,0,-1.8]} rotY={Math.PI} color="#7fb3c9"/>
    <Person2 at={[2.6,0,-1.85]} rotY={Math.PI} s={1} t={s} sit={0.47} pose="typing" top="#f2f0ea" pants="#3a3f4a" hairStyle={'bob' as any}/>
    <Bx p={[2.95,DESK_TOP+0.2,-2.3]} s={[0.5,0.32,0.03]} c="#2b2e34"/>
    <Whiteboard at={[-2.5,0.9,-3.45]} w={2.2}/>
    <Plant at={[-3.8,0,2.6]}/><Plant at={[3.9,0,-3.0]} s={1.2}/>
    <Window at={[-4.5,0,-0.6]} rotY={Math.PI/2} w={2.2} h={1.4} sky={'#34467a'}/>
    {/* 安全チーム：机のそばで書類を見る2人と、ホワイトボードを指す1人 */}
    <Person2 at={[1.5,0,0.75]} rotY={-2.3} s={1} t={s} pose="clipboard" top="#7d93ad" pants="#2f3542" hairStyle={'short' as any}/>
    <Person2 at={[-1.55,0,0.65]} rotY={2.2} s={1} t={s+1.3} pose="think" top="#c98b6b" pants="#3a3f4a" hairStyle={'long' as any}/>
    <Person2 at={[-1.7,0,-2.7]} rotY={0.5} s={1} t={s+0.6} pose="point" top="#e8e2d6" pants="#3d4656" hairStyle={'bob' as any}/>
  </group>;};
export const INSPECT_SHOTS:Shot[]=[
  {cam:[0,1.6,2.4],cam2:[0,1.45,2.0],look:[-0.1,0.9,0],fov:40},
  {cam:[-2.2,1.3,1.6],cam2:[-1.9,1.3,1.3],look:[1.6,1.0,-1.6],fov:42},
  {cam:[3.6,2.6,3.6],cam2:[3.0,2.5,3.1],look:[0.4,0.8,-0.8],fov:44},
];

// =========================================================
// 7) サーバー棟の廊下（午後3時・記録⑩）：球が分かれ、鍵のない扉が 2→4→8 と開き、廊下の灯りが1つずつつく
// =========================================================
const Cabinet:React.FC<{p:number[],side:number,open:number,on:boolean}>=({p,side,open,on})=><group position={p as any} rotation={[0,side>0?-Math.PI/2:Math.PI/2,0]}>
  <Bx p={[0,1.0,-0.3]} s={[0.9,2.0,0.6]} c="#3a4150"/>
  {Array.from({length:8},(_,i)=><mesh key={i} position={[0.25,0.35+i*0.2,0.005]}><planeGeometry args={[0.05,0.03]}/><meshBasicMaterial color={on?(i%3?'#5dff8a':'#9ff0b8'):'#2a3a30'} toneMapped={false}/></mesh>)}
  <group position={[-0.45,0,0.01]} rotation={[0,-open*1.6,0]}><Bx p={[0.45,1.0,0.015]} s={[0.88,1.96,0.03]} c="#59627a"/></group>
</group>;
export const CorridorSet:React.FC<SetProps>=({f,lk})=>{const s=f/30;const cnt=lk<0.25?0:lk<0.45?2:lk<0.65?4:8;
  const pos=Array.from({length:8},(_,i)=>[i%2?1.45:-1.45,0,-1.0-Math.floor(i/2)*1.8]);
  return <group>
    <RoomShell w={3.8} d={10} h={3.0} at={[0,0,-3.8]} open={['front']} floor="tile" lights={false} wall="#d6dceb"/>
    {Array.from({length:5},(_,i)=><mesh key={i} position={[0,2.98,0.4-i*1.9]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[0.3,1.1]}/><meshBasicMaterial color={i<1+cnt/2?'#cfe6ff':'#3b4656'} toneMapped={false}/></mesh>)}
    {pos.map((p,i)=>{const o=i<cnt?sm((lk-[0.25,0.25,0.45,0.45,0.65,0.65,0.65,0.65][i])*8):0;return <Cabinet key={i} p={p} side={p[0]>0?1:-1} open={o} on={o>0.6}/>;})}
    <Ball f={f} p={[0,2.25,-0.4]} s={0.2} power={0.7}/>
    {pos.slice(0,cnt).map((p,i)=>{const u=sm(((s*0.5+i*0.13)%1));const a=[0,2.25,-0.4],b=[p[0]*0.75,1.3,p[2]];return <Ball key={'c'+i} f={f+i*17} p={lerp(a,b,u)} s={0.1} power={0.6}/>;})}
  </group>;};
export const CORRIDOR_SHOTS:Shot[]=[
  {cam:[0,1.6,3.2],cam2:[0,1.6,2.3],look:[0,1.2,-8],fov:50},
  // 2026-12-17 棚の間に入るカメラは棚がかぶって見にくい→通路の手前から奥を見る形だけにする
  {cam:[0.4,1.8,3.4],cam2:[0.3,1.7,2.5],look:[-0.2,1.1,-8],fov:46},
  {cam:[-0.4,2.2,3.3],cam2:[-0.3,2.1,2.4],look:[0.2,1.0,-8],fov:48},
];

// =========================================================
// 8) 夕方の発表会（午後6時）：壇上の社長、客席の拍手、後ろの株価の棒が上がる
// =========================================================
export const StageSet:React.FC<SetProps>=({f,lk})=>{const s=f/30;
  return <group>
    <RoomShell w={14} d={12} h={4.2} open={['front']} floor="wood" lights={false} wall="#dccff2"/>
    <Bx p={[0,0.25,-4.0]} s={[8,0.5,3.6]} c="#c98b5b"/>
    <Bx p={[0,2.4,-5.9]} s={[7.2,3.6,0.1]} c="#3b5a9a"/>
    {Array.from({length:7},(_,i)=>{const h=(0.4+i*0.38)*sm(lk*2.4-i*0.12);return <mesh key={i} position={[-2.4+i*0.8,0.9+h/2,-5.84]}><planeGeometry args={[0.5,Math.max(0.001,h)]}/><meshBasicMaterial color={i===6?'#ff6a4a':'#6ec3ff'} toneMapped={false}/></mesh>;})}
    <Podium at={[1.6,0.5,-3.2]}/>
    <Person2 at={[0.75,0.5,-3.1]} rotY={0.25} s={1.3} t={s} pose="speech" top="#2f3542" pants="#2a2e38"/><Person2 at={[2.6,0.5,-3.6]} rotY={-0.3} s={1.2} t={s+1} pose="clap" top="#8a6f9e" pants="#2a2e38" hairStyle={"bob" as any}/>
    {Array.from({length:3},(_,r)=>Array.from({length:7},(_,c)=><Person2 key={r+'_'+c} at={[-3.6+c*1.2+(r%2)*0.3,0,0.6+r*1.3]} rotY={Math.PI} s={0.98} t={s+r*0.7+c*0.3} sit={0.45} pose={(r+c)%2?'clap':'none'} top={['#e86a6a','#6fb3d2','#f2a65a','#7cc47f','#b79be0','#f3d36b','#e9e4da','#d97a9a','#5aa39a','#8fb8e8','#f0b8a0'][(r*4+c*3)%11]} pants="#3a3f4a"/>))}
    {Array.from({length:3},(_,r)=>Array.from({length:7},(_,c)=><Bx key={'s'+r+c} p={[-3.6+c*1.2+(r%2)*0.3,0.22,0.6+r*1.3+0.05]} s={[0.5,0.44,0.5]} c="#e57f6b"/>))}
    <pointLight position={[1.2,3.6,-1.2]} intensity={6} distance={9} color="#fff1d6"/><Ball f={f} p={[-1.4,2.6,-5.2]} s={0.55} power={0.75} rings/>
  </group>;};
export const STAGE_SHOTS:Shot[]=[
  {cam:[0,2.4,6.6],cam2:[0,2.2,5.6],look:[0.6,1.3,-3.6],fov:44},
  {cam:[3.6,1.6,-0.2],cam2:[3.2,1.6,-0.6],look:[1.4,1.4,-3.6],fov:38},
  {cam:[-4.6,3.2,4.0],cam2:[-4.0,3.0,3.4],look:[0,1.0,-1.5],fov:46},
];

// =========================================================
// 9) ハヤトの寝室（夕方・夜）：ベッドに座るハヤト、光るスマホ
// =========================================================
// 休憩室（午前3時・ハヤトがカップ麺）：暖かい黄色の小部屋、自販機と冷蔵庫、窓の外は夜
export const BreakSet:React.FC<SetProps>=({f})=>{const s=f/30;
  return <group>
    <RoomShell w={6.4} d={5} h={2.7} open={['front']} floor="wood" wall="#f2c879"/>
    <Window at={[-1.4,0,-2.5]} w={1.6} h={1.1} sky={'#34467a'}/>
    <group userData={{unit:true}}><VendingMachine at={[1.9,0,-2.1]} lit={1}/></group>
    <group userData={{unit:true}}><Fridge at={[2.9,0,-2.1]}/></group>
    <ClayDesk at={[-0.4,0,-0.4]} w={1.2} d={0.75} color="#e2b98a" monitor={false}/>
    <ClayChair at={[0.75,0,-0.4]} rotY={-Math.PI/2} color="#e57f6b"/>
    <ClayChair at={[-0.4,0,-1.05]} color="#7fb3c9"/>
    <Person2 at={[-0.4,0,-1.0]} rotY={0} s={1} t={s} sit={0.44} pose="sip" {...HAY}/>
    <group position={[-0.3,DESK_TOP,-0.62]}>
      <mesh position={[0,0.07,0]}><cylinderGeometry args={[0.075,0.055,0.14,28]}/><meshStandardMaterial color="#f7f3ea" roughness={0.6}/></mesh>
      <mesh position={[0,0.1,0]}><cylinderGeometry args={[0.0755,0.0735,0.035,28]}/><meshStandardMaterial color="#e2483c" roughness={0.6}/></mesh>
      <mesh position={[0,0.141,0]}><cylinderGeometry args={[0.068,0.068,0.004,28]}/><meshStandardMaterial color="#e9c27a" roughness={0.8}/></mesh>
      <mesh position={[0.06,0.2,0.0]} rotation={[0,0,-0.35]}><cylinderGeometry args={[0.004,0.004,0.24,8]}/><meshStandardMaterial color="#c99a62"/></mesh>
      <mesh position={[0.075,0.2,0.012]} rotation={[0,0,-0.3]}><cylinderGeometry args={[0.004,0.004,0.24,8]}/><meshStandardMaterial color="#c99a62"/></mesh>
      {[0,1,2].map(i=>{const u=((s*0.5+i/3)%1);return <mesh key={i} position={[(i-1)*0.025,0.16+u*0.3,0]} scale={0.03+u*0.05}><sphereGeometry args={[1,10,8]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.35*(1-u)} depthWrite={false}/></mesh>;})}
    </group>
    {[[-2.8,-2.1],[-2.8,1.2]].map(([x,z],i)=><ClayPlant key={'kp'+i} at={[x,0,z]} s={1.1}/>)}
  </group>;};
export const BREAK_SHOTS:Shot[]=[
  {cam:[0.9,1.25,2.9],cam2:[0.7,1.2,2.5],look:[-0.4,0.95,-0.4],fov:40},
  {cam:[-2.2,1.5,2.6],cam2:[-1.9,1.45,2.3],look:[0,0.9,-0.8],fov:44},
];
export const BedroomSet:React.FC<SetProps>=({f,lk,variant,line})=>{const call=!!(line&&String((line as any).text||'').includes('妻から'));const s=f/30;const night=variant!=='eve';const glow=0.6+0.4*Math.abs(Math.sin(s*3));
  // ハヤトの部屋：クレイの部屋（壁と窓は一体＝ちらつかない）、明るい色、物を多め。ハヤトはベッドの横の椅子に座る（座面0.44＝休憩室と同じ組み合わせ）
  const FR=['#f2a65a','#7fb3c9','#e57f6b','#9b84b8'];
  return <group>
    <group position={[0,0,-2.5]}><ClayRoom w={6} d={5} h={2.6} wall={night?'#f0dcc4':'#f6e6d2'} floor="#d2a678" left window night={night}/></group>
    {/* ラグ */}
    <mesh position={[-0.3,0.006,-0.6]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.05,48]}/><meshStandardMaterial color="#f3c6b8" roughness={1}/></mesh>
    <mesh position={[-0.3,0.008,-0.6]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.8,0.88,48]}/><meshStandardMaterial color="#fbe3d8" roughness={1}/></mesh>
    <ClayBed at={[-2.1,0,-1.45]} blanket="#9ec3e6"/>
    {/* ベッドわきの小さな台とランプ */}
    <RBox w={0.42} h={0.46} d={0.38} r={0.05} at={[-1.3,0,-2.25]} color="#d8b48a"/>
    <mesh position={[-1.3,0.52,-2.25]}><cylinderGeometry args={[0.06,0.08,0.1,16]}/><meshStandardMaterial color="#f1d27a"/></mesh>
    <mesh position={[-1.3,0.68,-2.25]}><cylinderGeometry args={[0.1,0.15,0.18,18,1,true]}/><meshStandardMaterial color="#fff2d2" emissive="#ffd98a" emissiveIntensity={night?0.9:0.3} side={THREE.DoubleSide}/></mesh>
    <pointLight position={[-1.3,0.8,-2.0]} intensity={night?1.4:0.5} distance={3.5} color="#ffd29a"/>
    {/* 机・椅子 */}
    <ClayDesk at={[1.5,0,-2.1]} w={1.2} monitor="#2e3b5e" lamp/>
    <ClayChair at={[1.5,0,-1.45]} rotY={Math.PI} color="#7fb3c9"/>
    <ClayShelf at={[-2.75,0,0.1]} rotY={Math.PI/2} w={1.1}/>
    <ClayLamp at={[2.55,0,-1.0]} on={night?1:0.4}/>
    <ClayPlant at={[2.5,0,-2.2]} s={1.2}/><ClayPlant at={[-2.6,0,1.1]} s={0.9}/>
    {/* 壁の絵（家族の写真・ミオの絵） */}
    {FR.map((c,i)=><group key={i} position={[-1.9+i*0.5,1.55+(i%2)*0.18,-2.47]}><RBox w={0.36} h={0.3} d={0.03} r={0.02} at={[0,0,0]} color="#fffaf2" shadow={false} sink/><mesh position={[0,0.15,0.02]}><planeGeometry args={[0.28,0.22]}/><meshStandardMaterial color={c}/></mesh></group>)}
    {/* 座るハヤト（椅子は部屋の真ん中、カメラの方を向く） */}
    {/* 低い1人がけソファ（座面0.32：クレイの人の短い脚でも足が床に届く） */}
    <group position={[-0.3,0,-0.95]}>
      <Shade w={1.0} d={0.8} at={[0,0,0]} h={0.5} o={0.3}/>
      <RBox w={0.9} h={0.24} d={0.7} r={0.08} at={[0,0,0]} color="#e57f6b" shadow={false}/>
      <RBox w={0.62} h={0.08} d={0.56} r={0.05} at={[0,0.24,0.04]} color="#f09a87" shadow={false}/>
      <RBox w={0.9} h={0.42} d={0.16} r={0.08} at={[0,0.2,-0.29]} color="#e57f6b" shadow={false}/>
      {[-1,1].map(q=><RBox key={q} w={0.14} h={0.26} d={0.7} r={0.07} at={[q*0.38,0.2,0]} color="#e57f6b" shadow={false}/>)}
    </group>
    <Person2 at={[-0.3,0,-0.74]} rotY={0} s={1} t={s} sit={0.32} pose={call?"phoneCall":"phone"} {...HAY}/>
    <pointLight position={[-0.3,1.0,-0.4]} intensity={1.2*glow} distance={1.6} color="#bfe0ff"/>
    {/* 部屋全体を明るく（暖色） */}
    <ambientLight intensity={night?0.55:0.4} color="#fff1dc"/>
    <pointLight position={[0,2.3,0.3]} intensity={night?2.2:1.0} distance={8} color="#ffe6c4"/>
  </group>;};
export const BEDROOM_SHOTS:Shot[]=[
  {cam:[0.9,1.45,2.4],cam2:[0.7,1.4,2.0],look:[-0.4,0.85,-1.0],fov:46},
  {cam:[0.4,1.15,1.0],cam2:[0.3,1.12,0.75],look:[-0.3,0.9,-0.8],fov:40},
  {cam:[2.2,1.7,1.6],cam2:[1.9,1.65,1.3],look:[-0.6,0.7,-1.4],fov:48},
];

// =========================================================
// 10) 3Dの24時間時計（つかみ・答え合わせ）：針が逆に回り、0〜3時の区間が赤く囲われる
// =========================================================
export const ClockSet:React.FC<SetProps>=({f,lk,variant})=>{const s=f/30;const back=variant==='rewind';const hr=back?24-sm(lk)*24:(variant==='stop'?sm(lk)*1.2:(s%24));
  const ang=-(hr/24)*Math.PI*2;const red=back?sm(lk*1.5-0.5):0;
  return <group>
    <RoomShell w={12} d={10} h={4} open={['front']} floor="tile" lights={false} wall="#cfdaf2"/>
    <group position={[0,2.0,-2]}>
      <mesh position={[0,0,0.0]}><torusGeometry args={[1.72,0.09,20,96]}/><M c="#4fd1c5"/></mesh>
      <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[1.7,1.7,0.12,96]}/><M c="#fbf6ea" e="#fbf6ea" ei={0.45}/></mesh>
      <mesh position={[0,0,0.062]} rotation={[0,0,Math.PI/2]}><ringGeometry args={[0.55,1.6,64,1,0,Math.PI*2*3/24]}/><meshBasicMaterial color="#e0463c" transparent opacity={0.85*red} toneMapped={false}/></mesh>
      {Array.from({length:24},(_,i)=>{const a=Math.PI/2-i/24*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*1.45,Math.sin(a)*1.45,0.07]} rotation={[0,0,a]}><boxGeometry args={[i%3===0?0.22:0.1,0.035,0.01]}/><M c="#1b1f2a"/></mesh>;})}
      <group rotation={[0,0,ang]}><mesh position={[0,0.62,0.09]}><boxGeometry args={[0.07,1.24,0.02]}/><M c="#14284b"/></mesh></group>
      <group rotation={[0,0,-s*Math.PI/2]}><mesh position={[0,0.7,0.11]}><boxGeometry args={[0.025,1.4,0.012]}/><meshBasicMaterial color="#e0463c" toneMapped={false}/></mesh></group>
      <mesh position={[0,0,0.1]}><cylinderGeometry args={[0.09,0.09,0.04,24]}/><M c="#14284b"/></mesh>
    </group>
    <Ball f={f} p={[2.6,3.0,-1.6]} s={0.22} power={0.6}/>
  </group>;};
export const CLOCK_SHOTS:Shot[]=[
  {cam:[0,2.0,4.6],cam2:[0,2.0,3.6],look:[0,2.0,-2],fov:42},
  {cam:[2.6,2.6,3.0],cam2:[2.2,2.5,2.6],look:[0,2.0,-2],fov:40},
  {cam:[-2.0,1.2,3.4],cam2:[-1.6,1.3,3.0],look:[0,2.0,-2],fov:44},
];

// 夜の研究室：研究者ひとりと、机の上で働く5つの小さな球（「5人の眠らない部下」）
export const FiveSet:React.FC<SetProps>=({f})=>{const s=f/30;
  return <group>
    <RoomShell w={8} d={6} h={2.8} open={['front']} floor="wood" lights={false} wall="#dbe1f6"/>
    <Window at={[-2.2,0,-3]} w={1.6} h={1.1} sky={'#34467a'}/>
    <RBox w={4.2} h={0.08} d={0.8} r={0.03} at={[0.4,DESK_TOP-0.04,-1.4]} color="#e2b98a"/>
    {[-1.3,1.6].map((x,i)=><Bx key={'lg'+i} p={[x+0.4*0,DESK_TOP/2-0.02,-1.4]} s={[0.08,DESK_TOP-0.04,0.7]} c="#b8875a"/>)}
    {[0,1,2,3,4].map(i=>{const x=-1.2+i*0.82;const on=0.6+0.4*Math.abs(Math.sin(s*3+i));return <group key={i}>
      <Bx p={[x,DESK_TOP+0.01,-1.3]} s={[0.42,0.02,0.3]} c="#3a3f4a"/>
      <group position={[x,DESK_TOP+0.15,-1.46]} rotation={[-0.25,0,0]}><Bx p={[0,0,0]} s={[0.42,0.28,0.02]} c="#3a3f4a"/>
        <mesh position={[0,0,0.012]}><planeGeometry args={[0.38,0.24]}/><meshBasicMaterial color={['#9fd0ff','#9fe0a8','#ffd59a','#c9b4ff','#8fe3e0'][i]} transparent opacity={on} toneMapped={false}/></mesh></group>
      <Ball f={f+i*23} p={[x,DESK_TOP+0.62+0.04*Math.sin(s*2+i),-1.3]} s={0.13} power={0.7}/>
    </group>;})}
    <Person2 at={[-2.5,0,0.1]} rotY={0.9} s={1} t={s} pose="sip" top="#8aa0b8" pants="#3a3f4a"/>
    <pointLight position={[0.4,1.6,-0.6]} intensity={2.2} distance={5} color="#cfe3ff"/>
    {[[-3.4,-2.4],[3.4,-2.4]].map(([x,z],i)=><ClayPlant key={'fp'+i} at={[x,0,z]} s={1.1}/>)}
  </group>;};
export const FIVE_SHOTS:Shot[]=[
  {cam:[0.4,1.7,2.6],cam2:[0.4,1.6,2.1],look:[0.2,1.0,-1.3],fov:44},
  {cam:[3.4,1.6,2.8],cam2:[3.0,1.55,2.4],look:[0,1.0,-1.2],fov:44},
];
// テレビにつなぐ小さな箱：'one'＝1台、'all'＝15台がケーブルでつながり、上に小さな球が灯る
export const TvBoxSet:React.FC<SetProps>=({f,lk,variant})=>{const s=f/30;const all=variant==='all';const n=all?15:1;
  return <group>
    <RoomShell w={7} d={5.5} h={2.7} open={['front']} floor="wood" wall="#f1d4ae"/>
    <Window at={[2.0,0,-2.75]} w={1.5} h={1.1} sky={'#f2c79a'}/>
    <RBox w={2.2} h={0.45} d={0.5} r={0.05} at={[-0.6,0,-2.3]} color="#c79a6b"/>
    <group position={[-0.6,0.45,-2.35]}><RBox w={1.5} h={0.88} d={0.06} r={0.03} at={[0,0.08,0]} color="#22262e"/>
      <mesh position={[0,0.52,0.035]}><planeGeometry args={[1.38,0.76]}/><meshBasicMaterial color="#2b3a5c" toneMapped={false}/></mesh></group>
    <RBox w={2.6} h={0.06} d={1.4} r={0.03} at={[0.2,0.38,-0.4]} color="#e8c99c"/>
    {[[-0.95,-0.95],[1.35,-0.95],[-0.95,0.15],[1.35,0.15]].map(([x,z],i)=><Bx key={'tl'+i} p={[x,0.19,z]} s={[0.07,0.38,0.07]} c="#b8875a"/>)}
    {Array.from({length:n},(_,i)=>{const c=all?i%5:2,r=all?Math.floor(i/5):1;const x=-0.7+c*0.42,z=-0.8+r*0.38;const sh=all?sm(3+lk*30-i*0.5):1;
      return <group key={i} position={[x,0.44,z]} scale={Math.max(0.001,sh)}><RBox w={0.26} h={0.06} d={0.18} r={0.02} at={[0,0,0]} color="#2f343e"/>
        <mesh position={[0.09,0.031,0.06]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.012,10]}/><meshBasicMaterial color={(Math.floor(s*4)+i)%3?'#5dff8a':'#9ff0b8'} toneMapped={false}/></mesh>
        {all&&c<4&&<mesh position={[0.21,0.03,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.006,0.006,0.16,6]}/><meshBasicMaterial color="#8fd7ff" toneMapped={false}/></mesh>}
      </group>;})}
    {all&&lk>0.45&&<Ball f={f} p={[0.14,1.15,-0.42]} s={0.16+0.06*sm((lk-0.45)*3)} power={0.4}/>}
    <ClayPlant at={[2.8,0,-2.2]} s={1.1}/>
  </group>;};
export const TVBOX_SHOTS:Shot[]=[
  {cam:[0.4,1.35,1.5],cam2:[0.3,1.25,1.15],look:[0.1,0.5,-0.55],fov:42},
  {cam:[-2.0,1.4,1.8],cam2:[-1.7,1.35,1.5],look:[0.2,0.6,-0.6],fov:44},
];
export const SETS:Record<string,{C:React.FC<SetProps>,shots:Shot[],time:'morning'|'day'|'evening'|'night',ground:string}>={
  aisle:{C:AisleSet,shots:AISLE_SHOTS,time:'night',ground:'#c7ccd8'},
  core:{C:CoreSet,shots:CORE_SHOTS,time:'night',ground:'#c7ccd8'},
  booth:{C:BoothSet,shots:BOOTH_SHOTS,time:'day',ground:'#9aa0a8'},
  meeting:{C:MeetingSet,shots:MEETING_SHOTS,time:'morning',ground:'#b9a183'},
  floor:{C:FloorSet,shots:FLOOR_SHOTS,time:'day',ground:'#b9a183'},
  inspect:{C:InspectSet,shots:INSPECT_SHOTS,time:'day',ground:'#9aa0a8'},
  corridor:{C:CorridorSet,shots:CORRIDOR_SHOTS,time:'day',ground:'#cfd3dd'},
  stage:{C:StageSet,shots:STAGE_SHOTS,time:'evening',ground:'#cdd2df'},
  break:{C:BreakSet,shots:BREAK_SHOTS,time:'night',ground:'#b9a183'},
  bedroom:{C:BedroomSet,shots:BEDROOM_SHOTS,time:'night',ground:'#d8c4a8'},
  clock:{C:ClockSet,shots:CLOCK_SHOTS,time:'night',ground:'#e8dcef'},
  five:{C:FiveSet,shots:FIVE_SHOTS,time:'night',ground:'#d8c4a8'},
  tvbox:{C:TvBoxSet,shots:TVBOX_SHOTS,time:'day',ground:'#b9a183'},
};
