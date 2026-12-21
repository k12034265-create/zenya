// Dioramas：使い回せる舞台（ジオラマ）のパターン集。どの舞台も time（朝・昼・夕・夜）と weather（晴れ・くもり・雨・雪）を引数で切り替える。
// 使い方：<Diorama id="residential" time="evening" weather="rain" view="wide"/>（カメラを変えるなら cam / look / fov を渡す。children は舞台の中に足す物）
// 舞台ごとの色の組み（空・地面・主役・差し色）は DIORAMAS[].palette と zenya-notes rules/15。
// 部品は既存のキット（TownKit・CivicKit・NatureKit・MarketKit・StoryKit・IdeaKit・SciKit・InfraKit・AiNet2）を使い、無い物だけ StageKit に作った。
// 人は TownKit の Person（顔・髪・服つき）と LifeKit の Sitter だけを使う（顔なし人形は使わない）。人は前が +z、車は前が +x、左側通行。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import {TIME_LOOK,TimeOfDay} from '../SkyKit';
import {DioStage,Weather} from './DioStage';
import {TOWN,Person,Car,Bus,Road,Crosswalk,StreetLamp,Bench,Tree,Pine,Bush,Mountain,Cloud,FaceKind} from '../TownKit';
import {Apartment} from '../CivicKit';
import {Sakura} from '../NatureKit';
import {PowerLine} from '../InfraKit';
import {Sitter} from '../LifeKit';
import {Seesaw} from '../WorkKit';
import {JHouse,BlockWall,FlowerBed,SwingSet,KidSlide,Sandbox,Rider,Minivan,ShopHouse,LanternString,Nobori,Paving,Bicycle,Taxi,BusShelter,BrickHall,PlazaFountain,BikeRack,ClockPole,BigHospital,Stroller,PortCrane,ContainerStack,Forklift,Tugboat,Worker,Seagulls,Quay,RiceField,Farmhouse,Kura,KeiTruck,Farmer,Creek,Kaki,SnowPine,LogCabin,Snowman,Skier,SkiLift,SnowPlow,IcePond,Beach,Parasol,Swimmer,FishingBoat,Pier,BeachHut,Surfer,Sailboat,Crater,LandingPad,MoonRocket,BigEarth,FutureTower,SkyRail,Monorail,FlyingCar,HoloRing,TerraceRing,SpiralTower,GeoDome,PodCar,CargoDrone,GlowPath,CurvePlanter,HoloSign,ChargeStand,CurveRoad,EraCtx,Era,DensityCtx,DigiSign,DronePad,CrowdDot} from './StageKit';
import {Observatory} from '../SkyKit';
import {SolarPanel,Windmill} from '../StoryKit';
import {Astronaut,Drone} from '../SciKit';
import {DeliveryBot} from '../WorkKit';
import {AiNet2} from '../AiNet2';
import {VendingMachine,MarketStall} from '../MarketKit';
import {Model} from '../CC0Kit';
import {CityHall,PostOffice,PoliceBox,FireStation,Station,Library,ConveniStore,MixedBlock,GlassOffice,SteppedTower,LowOffice,RoundTower,TwinBridge,Hotel} from '../CivicKit';
import {StreetTree,Ginkgo,Maple,Bamboo,Cypress,Palm} from '../NatureKit';
import {Shrine} from '../CivicKit';
import {TrafficLight,TrainCar,Rails,Truck,Factory} from '../TownKit';
import {Ship,Sea} from '../StoryKit';
import {RBox} from '../SoftKit';
import {StationPlatform,Lighthouse} from '../IdeaKit';

export {EraCtx};export type {Era};
export type DioCtx={f:number,s:number,time:TimeOfDay,weather:Weather,glow:number,lamp:boolean};
export type View={cam:number[],look:number[],fov:number,cam2?:number[],look2?:number[]};
export type DioDef={id:string,ja:string,ground:string,views:{[k:string]:View},lamps:number[][],palette:{sky:string,ground:string,hero:string,accent:string,best:string},Set:React.FC<{c:DioCtx}>,space?:boolean};

const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const FACES:FaceKind[]=['smile','happy','open','flat','wink','laugh','smirk'];
const ROOFS=['#d9705f','#6f8fb8','#7fae8a','#c98b5b','#9b84b8','#e0a14f']; // 2026-12-16 くすんだ灰・紺をやめパステルに
const WALLS=['#f4e6cf','#f2d2c4','#dfe8f1','#e9f0dc','#f6dcb5','#e7dcf0'];

// 道に沿って歩く人。from→to をくり返す（向き＝進む向き）。i で服・髪・顔が変わる
// 道（少し先の未来では、車道のふちに水色の光の線＝自動運転の道）
const Rd:React.FC<{len?:number,w?:number,at?:number[],rotY?:number,walk?:number}>=(p)=>{const era=React.useContext(EraCtx);const dn=React.useContext(DensityCtx);const {len=10,w=1.4,at=[0,0,0],rotY=0}=p;
  return <group><Road {...p}/>{era==='near'&&dn.edge&&<group position={at as any} rotation={[0,rotY,0]}>{[-1,1].map(q=><mesh key={q} position={[0,0.032,q*(w/2-0.05)]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[len,0.03]}/><meshBasicMaterial color="#bfeee8" toneMapped={false}/></mesh>)}</group>}</group>;};
// 団地（少し先の未来では屋上に太陽光パネルの列）
const Apt:React.FC<any>=(p)=>{const era=React.useContext(EraCtx);const {at=[0,0,0],rotY=0,floors=6}=p;const H=floors*0.36+0.15;
  return <group><Apartment {...p}/>{era==='near'&&<group position={at} rotation={[0,rotY,0]} userData={{float:true}}>{[-0.3,0,0.3].map(z=><group key={z} position={[0,H+0.07,z]} rotation={[-0.35,0,0]}>
    <mesh><boxGeometry args={[1.9,0.02,0.24]}/><meshStandardMaterial color="#d9dde2" roughness={0.4}/></mesh>
    <mesh position={[0,0.0165,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[1.86,0.2]}/><meshStandardMaterial color="#2f4f86" roughness={0.25} metalness={0.25}/></mesh></group>)}</group>}</group>;};
export const Walker:React.FC<{from:number[],to:number[],s:number,dur:number,i:number,kid?:boolean,old?:boolean,bag?:boolean,sc?:number}>=({from,to,s,dur,i,kid,old,bag,sc=1.15})=>{
  const k=((s/dur)+i*0.137)%1;const p=from.map((v,j)=>v+(to[j]-v)*k);const rot=Math.atan2(to[0]-from[0],to[2]-from[2]);
  const fem=i%2===1;
  return <Person at={p} rotY={rot} s={sc} walk={s*7.8+i} cloth={TOWN.CLOTH[(i*3)%8]} hair={TOWN.HAIR[i%3]} skin={TOWN.SKIN[i%3]} face={FACES[i%FACES.length]} kid={kid} old={old} bag={bag??i%3===0}
    hairStyle={fem?(['bob','long','pony','bun'] as any)[i%4]:'short'} skirt={fem&&i%4===1?TOWN.CLOTH[(i+5)%8]:undefined} pants={fem&&i%4===1?TOWN.SKIN[i%3]:undefined}/>;};
// 道を走る車（左側通行）。dir=1 は +x へ（道の中心より -z 側）、-1 は -x へ（+z 側）。x は L の幅でくり返す
export const Traffic:React.FC<{s:number,z:number,dir:1|-1,n?:number,L?:number,x0?:number,v?:number,seed?:number,lane?:number,bus?:boolean,kinds?:string[]}>=({s,z,dir,n=3,L=40,x0=0,v=1.6,seed=0,lane=0.35,bus=false,kinds})=>
  <group>{Array.from({length:n},(_,i)=>{const d=((s*v+i*L/n+seed*3.1)%L);const x=x0+(dir>0?-L/2+d:L/2-d);const zz=z-dir*lane;const rot=dir>0?0:Math.PI;
    const era=React.useContext(EraCtx);const dn=React.useContext(DensityCtx);
    let kind=kinds?kinds[i%kinds.length]:(bus&&i===0?'bus':i%3===2?'van':'car');if(era==='near'&&kind==='car'&&rnd(i*7+seed*3+1)<dn.pod)kind='pod';
    if(kind==='bus')return <Bus key={i} at={[x,0,zz]} rotY={rot} dist={s*v}/>;
    if(kind==='truck')return <Truck key={i} at={[x,0,zz]} rotY={rot} dist={s*v} color={['#4f86c6','#d9584a','#f2efe8'][i%3]} box={['#e8833a','#4f86c6','#6aa07a','#f2efe8'][(i+seed)%4]}/>;
    if(kind==='pod')return <PodCar key={i} at={[x,0,zz]} rotY={rot} dist={s*v} color={['#f4f6f8','#cfe6f2','#f4f6f8','#f6e7b8'][(i+seed)%4]}/>;
    if(kind==='van')return <Minivan key={i} at={[x,0,zz]} rotY={rot} dist={s*v} color={['#f2efe8','#9ec3e0','#f2c14e'][i%3]}/>;
    return <Car key={i} at={[x,0,zz]} rotY={rot} dist={s*v} color={TOWN.CAR[(i+seed)%5]}/>;})}</group>;
// 遠くの山なみ（霞んだ色の低い山を何重にも）
const HILL:{[k:string]:string[]}={morning:['#8fae9a','#a3b9b4','#b8c6c6'],day:['#6f9a74','#86ab8a','#a2bfa6'],evening:['#6b5f78','#7d6c86','#94809a'],night:['#2f4660','#3a5470','#4a6280']};
export const Hills:React.FC<{c:DioCtx,z?:number,snow?:boolean}>=({c,z=-48,snow=false})=>{const C=HILL[c.time];
  return <group>{[[-34,0,9,12],[-14,1,12,15],[6,0,10,13],[26,1,13,16],[44,2,9,12],[-50,1,11,14]].map((q,i)=><Mountain key={i} at={[q[0],0,z-q[1]*6]} h={q[2]*0.5} r={q[3]*1.3} snow={snow||q[2]>12} color={C[q[1]]}/>)}</group>;};
// 無料(CC0)の乗り物（Kenney Car Kit。public/cc0/kenney）。モデルの前は +z なので、前を +x にそろえて置く
export const KCar:React.FC<{name:string,at:number[],rotY?:number,w?:number}>=({name,at,rotY=0,w=0.95})=><Model name={'kenney/'+name} at={at} rotY={rotY+Math.PI/2} w={w}/>;
// 街灯（灯りの位置を lamps に入れる）
const Lamps:React.FC<{pts:number[][],on:boolean,rotY?:number[]}>=({pts,on,rotY=[]})=><group>{pts.map((q,i)=><StreetLamp key={i} at={[q[0]-0.26*Math.cos(rotY[i]||0),0,q[2]+0.26*Math.sin(rotY[i]||0)]} rotY={rotY[i]||0} on={on}/>)}</group>;

// ======================================================================
// 1) 住宅街：大通り（x方向）沿いの2階建ての家並み・ブロック塀・電柱・公園（ぶらんこ・すべり台・シーソー・砂場）・桜
// ======================================================================
// 手前の街灯は歩道の奥のふち(z0.2)に立てて、歩く人の列(z0.48/0.68)と重ねない（2026-12-15）
const RES_LAMPS=[[-7.2,1.62,0.2,1,2.8,4.2],[-1.5,1.62,0.2,1,2.8,4.2],[3.2,1.62,0.2,1,2.8,4.2],[7.5,1.62,0.2,1,2.8,4.2],[2.8,1.62,-1.3,1,2.6,4]];
const ResidentialSet:React.FC<{c:DioCtx}>=({c})=>{const {s,f,glow}=c;
  const rows=useMemo(()=>{const a:any[]=[];
    const R=[{z:-0.6,rot:0},{z:-2.05,rot:Math.PI},{z:-4.45,rot:0},{z:-6.35,rot:Math.PI},{z:-8.85,rot:0}];
    R.forEach((r,ri)=>{for(let x=-11.5;x<=11.5;x+=1.85){const k=ri*31+Math.round(x*7);
      if(ri<2&&x>0.2&&x<5.8)continue; // 公園
      if(rnd(k)<0.08)continue;
      a.push({x:x+(rnd(k+1)-0.5)*0.2,z:r.z+(rnd(k+2)-0.5)*0.12,rot:r.rot,roof:ROOFS[Math.floor(rnd(k+3)*6)],wall:WALLS[Math.floor(rnd(k+4)*6)],w:1.35+rnd(k+5)*0.25,ri,k});}});return a;},[]);
  const kidSw=[Math.sin(s*2.2)*0.5,Math.sin(s*2.2+1.6)*0.45];
  return <group>
    {/* 大通りと、家の間の細い道 */}
    <Rd at={[0,0,1.5]} len={44} w={1.4} walk={0.5}/>
    <Rd at={[0,0,-3.2]} len={44} w={0.85} walk={0}/><Rd at={[0,0,-7.6]} len={44} w={0.85} walk={0}/>
    <Rd at={[-6.6,0.006,-5.4]} rotY={Math.PI/2} len={9.6} w={0.8} walk={0}/>
    {/* 家並み（前の列はブロック塀つき）。夜は窓が灯る */}
    {rows.map((h,i)=><group key={i}>
      <JHouse at={[h.x,0,h.z]} rotY={h.rot} w={h.w} roof={h.roof} wall={h.wall} glow={glow*(rnd(h.k+9)<0.75?1:0.2)} balcony={rnd(h.k+7)>0.3}/>
      {h.ri===0&&<><BlockWall at={[h.x-0.35,0,0.2]} len={1.0}/><Bush at={[h.x+0.55,0,0.08]} s={0.7} seed={i}/></>}
      {h.ri===2&&rnd(h.k+11)>0.6&&<Tree at={[h.x+0.85,0,h.z-0.5]} s={0.6} seed={i}/>}
    </group>)}
    {/* 奥のマンションと山 */}
    {[-9,-4.5,4,8.5].map((x,i)=><Apt key={i} at={[x,0,-11.6-(i%2)*0.6]} floors={5+(i%3)} glow={glow} wall={['#cfe0ec','#f4d3c6','#d9e9d2','#e2d8ef'][i]}/>)}
    <Hills c={c}/>
    {/* 電柱と電線（町の大きさに縮める） */}
    <group position={[0,0,0.28]} scale={0.5}><PowerLine n={6} gap={8} at={[0,0,0]} h={3.4} sag={0.3}/></group>
    <Lamps pts={RES_LAMPS} on={c.lamp}/>
    {/* 公園：低い塀・砂の地面・遊具・桜・ベンチ */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[3.0,-0.012,-1.25]}><planeGeometry args={[5.2,2.7]}/><meshStandardMaterial color="#e2c993" roughness={1}/></mesh>
    <BlockWall at={[3.0,0,0.15]} len={2.2} h={0.12} color="#cfc8ba"/><BlockWall at={[0.45,0,-1.25]} rotY={Math.PI/2} len={2.6} h={0.12} color="#cfc8ba"/>
    <SwingSet at={[1.7,0,-1.6]} swing={kidSw}/>
    <KidSlide at={[4.4,0,-1.75]} rotY={-0.4}/>
    <group position={[3.0,0,-0.45]} scale={0.44}><Seesaw tilt={Math.sin(s*1.6)*0.22}/></group>
    <Sandbox at={[3.1,0,-2.1]}/>
    <Bench at={[5.0,0,-0.25]} rotY={-Math.PI/2}/>
    {[[0.9,-0.1],[5.4,-2.5],[0.8,-2.5],[5.6,-1.0]].map((q,i)=><Sakura key={i} at={[q[0],0,q[1]]} s={0.95} seed={i+2} fall={0.6}/>)}
    {[[-2.6,0.55],[-8.4,0.55],[7.4,0.55]].map((q,i)=><Sakura key={'s'+i} at={[q[0],0,q[1]-0.5]} s={0.8} seed={i+7}/>)}
    {/* 公園の子供：ぶらんこに2人（座る）・砂場でかがむ・すべり台の上・走る */}
    {[-0.2,0.2].map((x,i)=><group key={x} position={[1.7+x,0.72,-1.6]} rotation={[kidSw[i],0,0]}><Sitter at={[0,-0.5,0.0]} s={1.0} kid cloth={TOWN.CLOTH[i?4:0]} hair={TOWN.HAIR[i]} face={i?'laugh':'happy'} hairStyle={i?'twin':'short'} skirt={i?TOWN.CLOTH[5]:undefined} pants={i?TOWN.SKIN[0]:undefined}/></group>)}
    <Person at={[2.75,0.034,-2.0]} rotY={0.6} s={1.0} kid bend={0.55} cloth={TOWN.CLOTH[3]} face="open"/>
    <Person at={[4.53,0.42,-2.02]} rotY={Math.PI-0.4} s={1.0} kid cheer={0.6+0.4*Math.sin(s*4)} cloth={TOWN.CLOTH[2]} face="laugh" hairStyle="pony" hair={TOWN.HAIR[1]}/>
    <Person at={[3.9,0,-0.9]} rotY={-1.2} s={1.15} cloth={TOWN.CLOTH[4]} hairStyle="bob" face="smile" pose={'phone' as any}/>
    <Sitter at={[5.0,0.245,-0.25]} rotY={-Math.PI/2} s={1.15} cloth={TOWN.CLOTH[7]} hair={TOWN.HAIR[3]} face="smile" seatPose="book"/>
    {/* 歩道を歩く人（親子・犬の散歩の代わりに買い物帰り）と、自転車 */}
    {[0,1,2,3].map(i=><Walker key={i} i={i+1} s={s} dur={26} from={i%2?[12,0,0.48]:[-12,0,0.68]} to={i%2?[-12,0,0.48]:[12,0,0.68]} kid={i===2}/>)}
    {[0,1,2].map(i=><Walker key={'b'+i} i={i+6} s={s} dur={30} from={i%2?[-12,0,2.58]:[12,0,2.32]} to={i%2?[12,0,2.58]:[-12,0,2.32]} old={i===1}/>)}
    {(()=>{const x=-12+((s*0.9)%24);return <Rider at={[x,0,0.95]} dist={s*0.9} bike="#3f86c8" cloth={TOWN.CLOTH[2]} hair={TOWN.HAIR[0]}/>;})()}
    {(()=>{const x=12-((s*0.8+9)%24);return <Rider at={[x,0,2.05]} rotY={Math.PI} dist={s*0.8} bike="#e0483d" cloth={TOWN.CLOTH[1]} hairStyle="long" hair={TOWN.HAIR[2]} skirt={TOWN.CLOTH[6]}/>;})()}
    <Traffic s={s} z={1.5} dir={1} n={3} L={30} v={1.3} seed={1}/>
    <Traffic s={s} z={1.5} dir={-1} n={2} L={30} v={1.2} seed={3}/>
    {/* 手前（通りの向かい側）の植え込みと家 */}
    {[-9,-6.5,-4.6,-2.2,5.6,8.4,10.6].map((x,i)=><Bush key={i} at={[x,0,3.05]} s={0.8} seed={i+20}/>)}
    {[-11.2,-9.3,-7.4,-5.5,-3.6,-1.7,0.2,2.1,4.0,5.9,7.8,9.7,11.6].map((x,i)=><group key={'n'+i}><JHouse at={[x,0,3.95]} rotY={Math.PI} roof={ROOFS[(i+2)%6]} wall={WALLS[i%6]} glow={glow*(i%3?1:0.3)}/><BlockWall at={[x+0.3,0,2.85]} len={1.0}/></group>)}
    {/* 家の間の庭木 */}
    {rows.filter((h:any)=>rnd(h.k+13)>0.55).map((h:any,i:number)=>rnd(h.k+17)>0.5?<Tree key={'t'+i} at={[h.x+0.92,0,h.z+(h.rot?0.35:-0.35)]} s={0.55} seed={i}/>:<Pine key={'t'+i} at={[h.x+0.92,0,h.z+(h.rot?0.35:-0.35)]} s={0.6}/>)}
    {c.weather==='clear'&&c.time!=='night'&&<><Cloud at={[-6+f*0.004,7.5,-20]} s={2.2} seed={1}/><Cloud at={[8+f*0.003,8.5,-24]} s={2.6} seed={2}/></>}
  </group>;};


// ======================================================================
// 2) 商店街：石畳の通り（z方向）の両側に2階建ての店・提灯の列・のぼり・自販機・自転車・買い物の人
// ======================================================================
const SH_LAMPS=[[-1.25,1.3,1.0,1,2.4,3.6],[1.25,1.3,-1.5,1,2.4,3.6],[-1.25,1.3,-4.0,1,2.4,3.6],[1.25,1.3,-6.5,1,2.4,3.6],[-1.25,1.3,-9,1,2.2,3.6],[1.25,1.3,-11.5,1,2.2,3.6]];
const ShopStreetSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow}=c;const lit=Math.max(glow,c.lamp?0.6:0);
  const G=['bread','fruit','flower','cafe','book','fruit','bread','flower','cafe','book'];
  const L=useMemo(()=>Array.from({length:14},(_,i)=>({z:5.84-i*1.42,w:1.3+rnd(i*5)*0.12,awn:i,goods:G[i%10],wall:['#efe3d0','#f3ebe0','#e9dcc6','#f6efe4'][i%4],roof:['#4d5a6a','#6b4a3a','#3f5a7a','#5a5a5a'][i%4]})),[]);
  const R=useMemo(()=>Array.from({length:14},(_,i)=>({z:5.24-i*1.42,w:1.3+rnd(i*7)*0.12,awn:i+2,goods:G[(i+3)%10],wall:['#f6efe4','#efe3d0','#f1ece4','#e8dccb'][i%4],roof:['#6b4a3a','#4d5a6a','#5a5a5a','#3f5a7a'][i%4]})),[]);
  return <group>
    <Paving at={[0,0,-4.5]} w={2.2} len={27}/>
    {/* 両側の店（左は +x、右は -x を向く） */}
    {L.map((q,i)=>i===6?<group key={i} position={[-1.65,0,q.z]} rotation={[0,Math.PI/2,0]}><ConveniStore at={[0,0,-0.4]} glow={lit}/></group>:<ShopHouse key={i} at={[-1.6,0,q.z]} rotY={Math.PI/2} w={q.w} awn={q.awn} goods={q.goods} wall={q.wall} roof={q.roof} glow={lit} seed={i+1}/>)}
    {R.map((q,i)=>i===8?<MixedBlock key={i} at={[1.75,0,q.z]} rotY={-Math.PI/2} glow={lit} h={2.0}/>:<ShopHouse key={i} at={[1.6,0,q.z]} rotY={-Math.PI/2} w={q.w} awn={q.awn} goods={q.goods} wall={q.wall} roof={q.roof} glow={lit} seed={i+21}/>)}
    {/* 店の後ろの町並み */}
    {Array.from({length:9},(_,i)=><group key={'b'+i}><JHouse at={[-3.6,0,2.2-i*2.6]} rotY={Math.PI/2} roof={ROOFS[i%6]} wall={WALLS[i%6]} glow={glow}/><JHouse at={[3.6,0,1.6-i*2.6]} rotY={-Math.PI/2} roof={ROOFS[(i+3)%6]} wall={WALLS[(i+2)%6]} glow={glow}/></group>)}
    {[[-5,0,-22],[0,0,-24],[5,0,-21]].map((q,i)=><Apt key={'a'+i} at={q} floors={6+i} glow={glow}/>)}
    {/* 街灯と、通りをまたぐ提灯の列 */}
    <Lamps pts={SH_LAMPS} on={c.lamp} rotY={SH_LAMPS.map(q=>q[0]<0?0:Math.PI)}/>
    {[1.6,-0.9,-3.4,-5.9,-8.4,-10.9].map((z,i)=><LanternString key={i} a={[-1.05,1.55,z]} b={[1.05,1.55,z-0.3]} n={6} lit={lit} color={i%2?'#f29a3a':'#e86a4a'}/>)}
    {[-1.05,1.05].map(x=>[1.6,-0.9,-3.4,-5.9,-8.4,-10.9].map((z,i)=><mesh key={x+'p'+i} position={[x,0.78,z-(x>0?0.3:0)]}><cylinderGeometry args={[0.012,0.014,1.56,8]}/><meshStandardMaterial color="#5d636b"/></mesh>))}
    {/* のぼり旗・自販機・屋台・自転車 */}
    {[[-0.92,0.4],[0.92,-2.2],[-0.92,-5.0],[0.92,-7.6],[-0.92,-10.2]].map((q,i)=><Nobori key={i} at={[q[0],0,q[1]]} rotY={q[0]<0?0:Math.PI} color={['#d9483d','#3f6aa0','#3f8a5a','#e0a040','#7a4fa0'][i]} wave={Math.sin(s*2+i)}/>)}
    <group position={[0.98,0,1.4]} rotation={[0,-Math.PI/2,0]} scale={0.42}><VendingMachine at={[0,0,0]} lit={lit}/></group>
    <group position={[0.98,0,0.92]} rotation={[0,-Math.PI/2,0]} scale={0.42}><VendingMachine at={[0,0,0]} color="#3f6aa0" lit={lit}/></group>
    <group position={[-0.8,0,-1.6]} rotation={[0,Math.PI/2,0]} scale={0.48}><MarketStall at={[0,0,0]}/></group>
    {[0,1,2].map(i=><Bicycle key={i} at={[0.9,0,3.1-i*0.22]} rotY={Math.PI/2+0.3} color={['#3f86c8','#e0483d','#f2efe8'][i]}/>)}
    {/* 買い物の人（店の方へ、通りを行き来）と、杖のお年寄り・子供 */}
    {[0,1,2,3,4,5].map(i=><Walker key={i} i={i} s={s} dur={24} from={i%2?[0.45,0,-14]:[-0.45,0,4]} to={i%2?[0.45,0,4]:[-0.45,0,-14]} kid={i===4} old={i===3}/>)}
    {[[-0.6,0.6,'happy'],[0.55,-3.0,'open'],[-0.55,-6.4,'smile']].map((q:any,i)=><Person key={'st'+i} at={[q[0],0,q[1]]} rotY={q[0]<0?-Math.PI/2:Math.PI/2} s={1.15} cloth={TOWN.CLOTH[(i*3+2)%8]} hairStyle={i===1?'bun':'short'} face={q[2]} bag/>)}
    <Person at={[-0.15,0,1.9]} rotY={Math.PI*0.9} s={1.0} kid cloth={TOWN.CLOTH[1]} face="laugh" wave={0.5+0.5*Math.sin(s*3)}/>
    <Person at={[0.15,0,2.0]} rotY={Math.PI*1.05} s={1.15} cloth={TOWN.CLOTH[0]} hairStyle="long" hair={TOWN.HAIR[1]} skirt={TOWN.CLOTH[6]} pants={TOWN.SKIN[0]} face="smile" bag/>
    <Hills c={c} z={-50}/>
  </group>;};

// ======================================================================
// 3) オフィス街：大きな交差点（x方向の大通り×z方向の通り）・ガラスのビル・渡り廊下・横断歩道を渡る通勤の人・バスとタクシー
//    大通り（x方向）の車は赤信号で止まり、人が横断歩道を渡る。z方向の通りの車は流れる（ぶつからない）
// ======================================================================
const OF_LAMPS=[[-2.2,1.62,1.55,1,2.6,4],[2.2,1.62,-1.55,1,2.6,4],[-6,1.62,1.55,1,2.6,4],[6,1.62,-1.55,1,2.6,4],[1.55,1.62,4.5,1,2.6,4],[-1.55,1.62,-5,1,2.6,4]];
const OfficeSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow}=c;const lit=glow;
  const suit=['#3b4252','#4a5568','#2f3a4c','#5a6170','#e9e4da'];
  return <group>
    <Rd at={[0,0,0]} len={50} w={1.8} walk={0.7}/>
    <group position={[0,0.008,0]}><Rd at={[0,0,0]} rotY={Math.PI/2} len={50} w={1.6} walk={0.7}/></group>
    {[[0,1.35,0],[0,-1.35,0],[1.45,0,1],[-1.45,0,1]].map((q,i)=><group key={i} position={[q[0],0.012,q[1]]}><Crosswalk rotY={q[2]?Math.PI/2:0} w={q[2]?1.8:1.6} n={q[2]?9:8}/></group>)}
    {[[1.35,1.35,Math.PI],[-1.35,-1.35,0],[1.35,-1.35,Math.PI/2],[-1.35,1.35,-Math.PI/2]].map((q,i)=><TrafficLight key={i} at={[q[0]+Math.sign(q[0])*0.25,0,q[1]+Math.sign(q[1])*0.25]} rotY={q[2]} state={i<2?2:0}/>)}
    {/* ビル：4つの区画 */}
    <GlassOffice at={[-4.2,0,-4.2]} w={2.2} d={1.8} h={5.2} glow={lit}/><SteppedTower at={[-7.6,0,-4.6]} h={6.4} glow={lit}/>
    <TwinBridge at={[4.6,0,-4.6]} h={5.6} glow={lit}/><LowOffice at={[1.9,0,-3.9]} glow={lit}/>
    <RoundTower at={[5.0,0,4.3]} h={5.8} glow={lit}/><GlassOffice at={[8.2,0,4.0]} w={1.8} d={1.6} h={4.2} glass="#6fc1c4" glow={lit}/>
    <Hotel at={[-8.0,0,4.4]} glow={lit}/>
    {/* 区画をうめる低いビル（道と広場と大きなビルをよける） */}
    {useMemo(()=>{const a:any[]=[];const big=[[-4.2,-4.2],[-7.6,-4.6],[4.6,-4.6],[1.9,-3.9],[5,4.3],[8.2,4],[-8,4.4],[2.6,3.4]];
      for(let x=-12;x<=12;x+=2.5)for(let z=-12;z<=8;z+=2.4){if(Math.abs(x)<2.4||Math.abs(z)<2.3)continue;if(big.some(b=>Math.abs(b[0]-x)<2.2&&Math.abs(b[1]-z)<2.0))continue;a.push([x,z,a.length]);}return a;},[]).map((q:any)=>{const k=q[2];const r=rnd(k*13);const rot=q[1]>0?Math.PI:0;
      return r<0.3?<LowOffice key={'lo'+k} at={[q[0],0,q[1]]} rotY={rot} glow={lit} wall={['#d6e6f0','#e6efd9','#f5dccd','#e7def2'][k%4]}/>:r<0.55?<MixedBlock key={'lo'+k} at={[q[0],0,q[1]]} rotY={rot} glow={lit} h={2.2+rnd(k)*1.4}/>:r<0.8?<Apt key={'lo'+k} at={[q[0],0,q[1]]} rotY={rot} floors={5+(k%4)} glow={lit}/>:<GlassOffice key={'lo'+k} at={[q[0],0,q[1]]} w={1.6} d={1.4} h={2.6+rnd(k+3)*2} glass="#8fb8d8" glow={lit}/>;})}
    {[[-11,-4.5,3.6],[-12,-8,5.4],[10.8,-4.8,4.4],[11.6,-8.5,6.0],[-3,-9,7.2],[2,-10,6.4],[7,-10.5,5.2],[-7.5,-10.5,4.6],[11,4,3.2]].map((q,i)=><GlassOffice key={'g'+i} at={[q[0],0,q[1]]} w={1.6+(i%3)*0.3} d={1.4} h={q[2]} glass={['#7fb2d9','#6fc1c4','#8aa6d8','#9fc6e0'][i%4]} glow={lit}/>)}
    {/* 広場（右手前）：石畳・ベンチ・植え込みの木・座る人 */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[2.6,-0.012,3.4]}><planeGeometry args={[3.0,2.4]}/><meshStandardMaterial color="#d9cdb8" roughness={1}/></mesh>
    {[[1.6,2.4],[3.6,2.4],[1.6,4.4],[3.6,4.4]].map((q,i)=><StreetTree key={i} at={[q[0],0,q[1]]} s={1.3}/>)}
    <Bench at={[2.6,0,2.6]}/><Bench at={[2.6,0,4.2]} rotY={Math.PI}/>
    <Sitter at={[2.4,0.245,2.6]} s={1.15} cloth={suit[1]} hair={TOWN.HAIR[0]} seatPose="phone" face="flat"/>
    <Sitter at={[2.85,0.245,2.6]} s={1.15} cloth="#e9e4da" hairStyle="bob" hair={TOWN.HAIR[1]} skirt="#3b4252" pants={TOWN.SKIN[0]} seatPose="book" face="smile"/>
    {/* 歩道の並木（大通りぞい） */}
    {[-10,-7,-4,4,7,10].map((x,i)=><group key={'t'+i}><StreetTree at={[x,0,1.25]} s={1.2}/><StreetTree at={[x+1.5,0,-1.25]} s={1.2}/></group>)}
    <Lamps pts={OF_LAMPS} on={c.lamp}/>
    {/* 横断歩道を渡る通勤の人（行きと帰りで列を分ける） */}
    {[0,1,2,3,4,5,6,7].map(i=>{const x=(i%2?1.3:1.6)*(i<4?-1:1);const up=i%2===0;return <Walker key={i} i={i} s={s} dur={9} from={[x,0,up?1.42:-1.42]} to={[x,0,up?-1.42:1.42]}/>;})}
    {/* 歩道を歩く人 */}
    {/* 歩道を歩く人は車の通り(x=±0.4)を渡らず、x=±10.2 で折り返す（奥のビルの入口枠を通り抜けない）（2026-12-15） */}
    {[0,1,2,3,4,5].map(i=>{const R=i%2?1:-1;const z=R*-1.45;const far=R*10.2,near=R*2.0;return <Walker key={'w'+i} i={i+3} s={s} dur={11} from={i%2?[far,0,z]:[near,0,z]} to={i%2?[near,0,z]:[far,0,z]} bag/>;})}
    {/* 大通り（x）の車：赤信号で横断歩道の手前に止まる */}
    {[0,1,2].map(i=>i===0?<Taxi key={i} at={[-2.9-i*1.1,0,-0.45]} rotY={0}/>:<Car key={i} at={[-2.9-i*1.1,0,-0.45]} rotY={0} color={TOWN.CAR[i]}/>)}
    <Bus at={[3.4,0,0.45]} rotY={Math.PI}/>{[0,1].map(i=><Car key={'r'+i} at={[5.0+i*1.1,0,0.45]} rotY={Math.PI} color={TOWN.CAR[(i+3)%5]}/>)}
    {/* z方向の通りの車は流れる（-z へは x=-0.4、+z へは x=+0.4） */}
    {[0,1,2].map(i=>{const d=(s*1.4+i*9)%27;const z=13-d;return i===1?<Taxi key={'zt'+i} at={[-0.4,0,z]} rotY={Math.PI/2} dist={s*1.4}/>:<Car key={'z'+i} at={[-0.4,0,z]} rotY={Math.PI/2} dist={s*1.4} color={TOWN.CAR[(i+1)%5]}/>;})}
    {[0,1].map(i=>{const d=(s*1.3+i*13)%27;const z=-14+d;return <Car key={'zz'+i} at={[0.4,0,z]} rotY={-Math.PI/2} dist={s*1.3} color={TOWN.CAR[(i+2)%5]}/>;})}
    <Hills c={c} z={-55}/>
    {c.weather==='clear'&&c.time!=='night'&&<><Cloud at={[-8+c.f*0.004,9,-24]} s={2.6} seed={3}/><Cloud at={[9+c.f*0.003,10,-28]} s={3} seed={4}/></>}
  </group>;};

// ======================================================================
// 4) 大学・研究所のキャンパス：れんがの本館と時計塔・図書館・ガラスの研究棟（屋上に太陽光）・天文台・芝生・噴水の広場・イチョウとモミジ・学生
// ======================================================================
const CP_LAMPS=[[-1.6,1.62,1.6,1,2.6,4],[1.6,1.62,-1.6,1,2.6,4],[-3.5,1.62,-1.8,1,2.4,4],[3.6,1.62,1.9,1,2.4,4],[0,1.62,-3.4,1,2.6,4]];
const CampusSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow}=c;
  const T=useMemo(()=>{const a:any[]=[];for(let i=0;i<26;i++){const ang=i/26*Math.PI*2;const r=6.2+rnd(i*3)*1.2;a.push([Math.cos(ang)*r,Math.sin(ang)*r*0.8-0.5,i]);}return a;},[]);
  return <group>
    {/* 広場の石畳と、芝生（右手前）・小道 */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.006,-0.6]}><circleGeometry args={[2.6,64]}/><meshStandardMaterial color="#dcd0bb" roughness={1}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[3.6,-0.016,1.6]}><planeGeometry args={[5.0,3.2]}/><meshStandardMaterial color="#79b05e" roughness={1}/></mesh>
    <Paving at={[1.6,0,1.2]} rotY={-0.9} w={0.6} len={5.4} color="#d6c7ad"/>
    <Paving at={[0,0,-3.2]} rotY={Math.PI/2} w={0.8} len={10} color="#d6c7ad"/>
    <Paving at={[-1.4,0,2.4]} w={0.8} len={4} color="#d6c7ad"/>
    <PlazaFountain at={[0,0,-0.6]} r={0.75} t={s}/>
    {/* 建物 */}
    <BrickHall at={[-2.4,0,-5.0]} glow={glow} hour={c.time==='morning'?8:c.time==='day'?13:c.time==='evening'?17.5:21}/>
    <group position={[3.2,0,-4.8]} rotation={[0,-0.25,0]} scale={1.35}><Library at={[0,0,0]} glow={glow}/></group>
    <GlassOffice at={[6.6,0,-4.0]} rotY={-0.5} w={2.2} d={1.6} h={2.0} glass="#7fb2d9" glow={glow}/>
    <group position={[6.6,2.0,-4.0]} rotation={[0,-0.5,0]} scale={0.32}><SolarPanel at={[-1.6,0,0]} cols={2}/><SolarPanel at={[1.6,0,0]} cols={2}/></group>
    <Observatory at={[8.6,0,-7.2]} r={1.0} h={1.1} slit={c.time==='night'?1:0.2} glow={glow}/>
    {[[-7.6,-6.0,3.0],[-9.4,-3.6,2.4],[11.4,-5.0,2.6]].map((q,i)=><GlassOffice key={i} at={[q[0],0,q[1]]} rotY={i===2?-0.7:0.6} w={1.8} d={1.4} h={q[2]} glass={['#8aa6d8','#9fc6e0','#6fc1c4'][i]} glow={glow}/>)}
    {/* 木：イチョウとモミジ（秋の色）。季節の色は props で変えられる */}
    {T.map((q:any)=>{const k=q[2];return k%3===0?<Ginkgo key={k} at={[q[0],0,q[1]]} s={1.05} seed={k}/>:k%3===1?<Maple key={k} at={[q[0],0,q[1]]} s={1.0} seed={k} autumn={1}/>:<Tree key={k} at={[q[0],0,q[1]]} s={0.95} seed={k}/>;})}
    {[[2.0,3.0],[5.6,2.8],[5.8,0.4]].map((q,i)=><Maple key={'m'+i} at={[q[0],0,q[1]]} s={1.0} seed={i+40} autumn={1}/>)}
    {/* ベンチと座る学生・自転車置き場 */}
    {[[-2.2,0.9,0.6],[2.2,-1.9,-2.5],[-2.4,-2.1,2.4]].map((q,i)=><group key={'bn'+i}><Bench at={[q[0],0,q[1]]} rotY={q[2]}/></group>)}
    <Sitter at={[-2.2,0.245,0.9]} rotY={0.6} s={1.15} cloth={TOWN.CLOTH[4]} hairStyle="long" hair={TOWN.HAIR[1]} seatPose="book" face="smile" skirt={TOWN.CLOTH[6]} pants={TOWN.SKIN[0]}/>
    <Sitter at={[2.2,0.245,-1.9]} rotY={-2.5} s={1.15} cloth={TOWN.CLOTH[1]} seatPose="phone" face="flat" hair={TOWN.HAIR[0]}/>
    <BikeRack at={[-4.4,0,1.2]} rotY={0.3} n={7}/>
    <Lamps pts={CP_LAMPS} on={c.lamp}/>
    {/* 芝生の学生（立ち話・本を読む） */}
    {[[3.0,1.0,-0.4,'readBook'],[3.4,1.2,-2.8,'none'],[4.6,1.6,2.6,'point'],[4.1,1.85,0.4,'none']].map((q:any,i)=><Person key={'g'+i} at={[q[0],0,q[1]]} rotY={q[2]} s={1.15} pose={q[3]} cloth={TOWN.CLOTH[(i*3+1)%8]} hairStyle={i%2?'pony':'short'} hair={TOWN.HAIR[i%3]} face={i%2?'laugh':'smile'} bag={i===1}/>)}
    {/* 歩く学生：広場を横切る・本館へ向かう */}
    {[0,1,2,3,4,5].map(i=>{const a=i%3;const P=[[[-4.6,0,2.6],[4.6,0,2.6]],[[-1.2,0,4],[-1.2,0,-2.6]],[[4.8,0,-3.2],[-4.8,0,-3.2]]][a];/* 建物・木・街灯・ベンチの荷物を通り抜けない長さ（2026-12-15） */const rev=i>=3;const off=rev?0.25:-0.25;
      const fr=P[rev?1:0].map((v,j)=>j===(a===1?0:2)?v+off:v),to=P[rev?0:1].map((v,j)=>j===(a===1?0:2)?v+off:v);
      return <Walker key={'w'+i} i={i+2} s={s} dur={a===1?14:22} from={fr} to={to} bag/>;})}
    {/* 奥の町（研究所の外） */}
    {Array.from({length:12},(_,i)=>{const x=-14+i*2.6;const k=i*7;return rnd(k)>0.5?<Apt key={'fa'+i} at={[x,0,-11.5-rnd(k+1)*2]} floors={4+Math.floor(rnd(k+2)*4)} glow={glow}/>:<GlassOffice key={'fa'+i} at={[x,0,-11.5-rnd(k+1)*2]} w={1.6} d={1.3} h={2.4+rnd(k+3)*2} glass={['#8aa6d8','#9fc6e0','#6fc1c4'][i%3]} glow={glow}/>;})}
    {Array.from({length:16},(_,i)=><Pine key={'fp'+i} at={[-15+i*2,0,-9.2-rnd(i*5)*0.8]} s={1.1}/>)}
    <Hills c={c} z={-52}/>
    {c.weather==='clear'&&c.time!=='night'&&<><Cloud at={[-7+c.f*0.004,8,-22]} s={2.4} seed={5}/><Cloud at={[9+c.f*0.003,9,-26]} s={2.8} seed={6}/></>}
  </group>;};

// ======================================================================
// 5) 駅前：駅舎（大きな時計）・2本のホームと電車・バスのりば（屋根つきの待合）・タクシーのりば・丸い広場（木と時計の柱）・駅から出てくる人
// ======================================================================
const ST_LAMPS=[[-3.2,1.62,1.2,1,2.8,4.2],[3.2,1.62,1.2,1,2.8,4.2],[0,1.62,2.6,1,2.6,4],[-6,1.62,2.3,1,2.4,4],[6,1.62,2.3,1,2.4,4],[0,1.3,-3.9,1,2.4,4]];
const StationSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow}=c;const lit=Math.max(glow,c.lamp?0.5:0);
  // 電車：奥の線路を左から右へ（入ってきて止まり、また出ていく）。手前の線路は止まったまま
  const tx=((s*1.6)%40)-20;
  return <group>
    {/* 線路とホーム（駅舎の裏） */}
    {[-4.9,-6.3].map((z,i)=><Rails key={i} at={[0,0,z]} len={46}/>)}
    <StationPlatform at={[-3.0,0,-4.05]} len={6}/><StationPlatform at={[3.0,0,-4.05]} len={6}/>
    {[-3.0,-1.0,1.0,3.0].map((x,i)=><TrainCar key={i} at={[x+0.02,0,-4.9]} color="#f2f2ee" front={i===3}/>)}
    {[0,1,2,3].map(i=><TrainCar key={'m'+i} at={[tx-i*2.05,0,-6.3]} rotY={0} color="#e9edf2" front={i===0}/>)}
    {/* 駅舎 */}
    <group position={[0,0,-1.6]} scale={1.55}><Station at={[0,0,0]} glow={lit}/></group>
    {/* 駅前の広場：石畳・丸い植え込み・時計の柱・ベンチ */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.014,0.6]}><planeGeometry args={[12,3.4]}/><meshStandardMaterial color="#d9cfbf" roughness={1}/></mesh>
    <mesh position={[0,0.06,0.9]}><cylinderGeometry args={[0.9,0.95,0.12,48]}/><meshStandardMaterial color="#c9c1b4"/></mesh>
    <mesh position={[0,0.121,0.9]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.86,48]}/><meshStandardMaterial color="#6fa85a"/></mesh>
    <group position={[0,0.12,0.9]}><Tree at={[0,0,0]} s={1.3} seed={3}/></group>
    <ClockPole at={[1.4,0,1.4]} hour={c.time==='morning'?7.5:c.time==='day'?12.3:c.time==='evening'?17.8:21.2} glow={lit}/>
    {/* バスのりば（左）とタクシーのりば（右）。前の道路（x方向） */}
    <Rd at={[0,0,3.4]} len={44} w={1.6} walk={0.6}/>
    {[-5.6,-3.6].map((x,i)=><BusShelter key={i} at={[x,0,2.25]} rotY={Math.PI} glow={lit}/>)}
    <Bus at={[-4.4,0,3.05]} rotY={0} dist={0}/>
    {[0,1,2,3].map(i=><Taxi key={i} at={[2.6+i*1.05,0,3.05]} rotY={0}/>)}
    <Traffic s={s} z={3.4} dir={-1} n={3} L={36} v={1.4} seed={2}/>
    {/* 自転車置き場 */}
    <BikeRack at={[-5.0,0,0.2]} n={8}/><BikeRack at={[5.2,0,0.2]} n={7} seed={3}/>
    <Lamps pts={ST_LAMPS.slice(0,5)} on={c.lamp}/>
    {/* 駅から出てくる人・駅へ向かう人（行きと帰りで列を分ける） */}
    {[0,1,2,3,4,5,6,7].map(i=>{const side=i%4<2?-1:1;const out=i%2===0;/* 出る人は内側(x±0.3→±2.3〜3.1)、入る人は外側(x±3.6〜4.1→±0.9)で線を交差させない（2026-12-15） */
      const P0=out?[side*0.3,0,-0.55]:[side*0.9,0,-0.55],P1=out?[side*(2.3+(i%3)*0.4),0,2.0]:[side*(3.6+(i%2)*0.5),0,1.6];return <Walker key={i} i={i} s={s} dur={12} from={out?P0:P1} to={out?P1:P0} bag/>;})}
    {[[-2.3,1.9],[-1.9,1.95],[2.4,2.1]].map((q,i)=><Person key={'q'+i} at={[q[0]-2.9,0,q[1]+0.2]} rotY={Math.PI/2} s={1.15} cloth={TOWN.CLOTH[(i*5+1)%8]} face="flat" pose={(i===1?'phone':'none') as any} bag/>)}
    {/* 駅の後ろ・左右の町 */}
    {Array.from({length:10},(_,i)=>{const x=-13+i*2.9;const k=i*5;return <Apt key={'ba'+i} at={[x,0,-9.5-rnd(k)*1.5]} floors={4+Math.floor(rnd(k+1)*5)} glow={glow} wall={WALLS[i%6]}/>;})}
    {[-9.5,-7.6,7.6,9.6].map((x,i)=><ShopHouse key={'sh'+i} at={[x,0,0.3]} w={1.6} awn={i+1} goods={['cafe','book','bread','fruit'][i]} glow={lit} seed={i+60}/>)}
    {[[-9.4,5.6],[-6.4,5.4],[6.6,5.5],[9.6,5.6]].map((q,i)=><MixedBlock key={'mb'+i} at={[q[0],0,q[1]]} rotY={Math.PI} glow={lit} h={2.0+i*0.3}/>)}
    <Hills c={c} z={-55}/>
  </group>;};

// ======================================================================
// 6) 病院・役所の通り：大きな病院と救急車・市役所（時計塔と旗）・郵便局・交番・消防署と消防車・薬局・イチョウ並木・お年寄り・ベビーカー
// ======================================================================
const CV_LAMPS=[[-6,1.62,-1.0,1,2.6,4],[-1,1.62,-1.0,1,2.6,4],[4,1.62,-1.0,1,2.6,4],[-3.5,1.62,1.45,1,2.6,4],[1.5,1.62,1.45,1,2.6,4],[6.5,1.62,1.45,1,2.6,4]];
const CivicSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow}=c;const lit=glow;
  return <group>
    <Rd at={[0,0,0]} len={46} w={1.6} walk={0.8}/>
    <Paving at={[-3,0.004,-3.2]} w={2.4} len={20} rotY={Math.PI/2} color="#cfc9bd"/><Paving at={[-1,0.004,3.0]} w={1.6} len={18} rotY={Math.PI/2} color="#cfc9bd"/>
    {[[-1.2,-1.6],[0.6,-1.6],[1.8,1.7],[-3.6,1.6]].map((q,i)=><FlowerBed key={'fb'+i} at={[q[0],0,q[1]]} w={0.7} seed={i}/>)}
    <group position={[2.2,0.012,0]}><Crosswalk rotY={Math.PI/2} w={1.6} n={8}/></group>
    <TrafficLight at={[1.6,0,-1.25]} rotY={0} state={2}/><TrafficLight at={[2.8,0,1.25]} rotY={Math.PI} state={2}/>
    {/* 奥の側（-z）：病院・市役所・郵便局 */}
    <BigHospital at={[-4.6,0,-2.6]} glow={lit}/>
    <KCar name="ambulance" at={[-2.85,0,-1.95]} rotY={Math.PI/2} w={0.95}/>
    <group position={[3.4,0,-2.8]}><CityHall at={[0,0,0]} glow={lit} hour={c.time==='morning'?8:c.time==='day'?11:c.time==='evening'?17:20}/></group>
    <PostOffice at={[7.8,0,-2.2]} glow={lit}/>
    {/* 手前の側（+z）：交番・消防署と消防車・薬局 */}
    <PoliceBox at={[-1.8,0,2.0]} rotY={Math.PI} glow={lit}/>
    <FireStation at={[-6.2,0,2.6]} rotY={Math.PI} glow={lit}/>
    <KCar name="firetruck" at={[-6.5,0,1.35]} rotY={0} w={1.2}/>
    <ShopHouse at={[0.2,0,2.1]} rotY={Math.PI} w={1.4} awn={1} goods="none" glow={lit} seed={70}/>
    <ShopHouse at={[5.6,0,2.1]} rotY={Math.PI} w={1.4} awn={2} goods="cafe" glow={lit} seed={71}/>
    {[7.6,9.6].map((x,i)=><JHouse key={i} at={[x,0,2.6]} rotY={Math.PI} roof={ROOFS[i]} wall={WALLS[i+1]} glow={glow}/>)}
    {/* イチョウ並木（奥の歩道だけ。手前の歩道はベビーカーが通るので木を置かない 2026-12-15） */}
    {[-9,-6.5,-4,-1.5,1,3.5,6,8.5].map((x,i)=><group key={'gk'+i}><Ginkgo at={[x+0.6,0,-1.15]} s={0.85} seed={i}/></group>)}
    <Lamps pts={CV_LAMPS} on={c.lamp}/>
    {/* 人：信号待ち・お年寄り・看護師・ベビーカー */}
    {/* イチョウ・街灯に重ならない立ち位置（2026-12-15） */}
    {[[2.15,-0.9],[2.45,-1.0],[2.4,0.95]].map((q,i)=><Person key={'wt'+i} at={[q[0],0,q[1]]} rotY={q[1]<0?0:Math.PI} s={1.15} cloth={TOWN.CLOTH[(i*3+2)%8]} old={i===1} face={i===1?'smile':'flat'} bag={i===0}/>)}
    {[0,1,2].map(i=><Walker key={'ow'+i} i={i+4} s={s} dur={40} from={i%2?[12,0,-0.5]:[-12,0,-0.35]} to={i%2?[-12,0,-0.5]:[12,0,-0.35]} old={i===0}/>)}
    <Person at={[-2.9,0,-0.95]} rotY={1.2} s={1.15} cloth="#8fc7e0" pants="#8fc7e0" hairStyle="bun" hair={TOWN.HAIR[2]} face="smile"/>
    <Person at={[-2.25,0,-1.25]} rotY={-1.9} s={1.15} old cane face="happy" cloth={TOWN.CLOTH[5]}/>
    {(()=>{const x=10-((s*0.32)%20);return <group><Stroller at={[x-0.12,0,0.95]} rotY={Math.PI} dist={s*0.32}/><Person at={[x+0.18,0,0.95]} rotY={-Math.PI/2} s={1.15} walk={s*7} hairStyle="long" hair={TOWN.HAIR[1]} cloth={TOWN.CLOTH[4]} skirt={TOWN.CLOTH[7]} pants={TOWN.SKIN[0]} face="smile"/></group>;})()}
    <Traffic s={s} z={0} dir={-1} n={2} L={36} v={1.2} seed={4}/>
    {/* 奥の町 */}
    {Array.from({length:10},(_,i)=><Apt key={'ap'+i} at={[-13+i*2.9,0,-7.5-rnd(i*3)*1.5]} floors={4+Math.floor(rnd(i*7)*4)} glow={glow} wall={WALLS[i%6]}/>)}
    {Array.from({length:12},(_,i)=><Apt key={'ae'+i} at={[-15-(i>>1)*2.6,0,(i%2?-3.2:3.4)+rnd(i*5)]} floors={3+Math.floor(rnd(i*11)*4)} glow={glow} wall={WALLS[(i+2)%6]}/>)}
    <Hills c={c} z={-55}/><group rotation={[0,Math.PI/2,0]}><Hills c={c} z={-40}/></group>
  </group>;};

// ======================================================================
// 7) 港・工場：岸壁のコンテナクレーン2基・貨物船・コンテナの山・フォークリフト・タグボート・作業員・トラックの通り・工場と煙突・カモメ・対岸の町
// ======================================================================
const PT_LAMPS=[[-6,1.62,2.5,1,2.6,4],[-1,1.62,2.5,1,2.6,4],[4,1.62,2.5,1,2.6,4],[-4,1.62,-1.2,1,2.4,4],[2.5,1.62,-1.2,1,2.4,4],[7,1.62,-1.2,1,2.4,4]];
const Chimney:React.FC<{at:number[],h?:number}>=({at,h=2.6})=><group position={at as any}>
  {Array.from({length:6},(_,i)=><mesh key={i} position={[0,h*(i+0.5)/6,0]}><cylinderGeometry args={[0.13-i*0.008,0.135-i*0.008,h/6+0.001,18]}/><meshStandardMaterial color={i%2?'#f4f2ec':'#d9483d'} roughness={0.7}/></mesh>)}</group>;
const Steam:React.FC<{at:number[],t:number}>=({at,t})=><group userData={{float:true,lintSkip:true}}>{Array.from({length:5},(_,i)=>{const ph=(t*0.18+i/5)%1;return <mesh key={i} position={[at[0]+ph*ph*1.2,at[1]+ph*1.4,at[2]]} scale={0.15+ph*0.35} userData={{lintSkip:true}}><sphereGeometry args={[1,14,10]}/><meshStandardMaterial color="#ffffff" transparent opacity={0.75*(1-ph)} depthWrite={false}/></mesh>;})}</group>;
const PortSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow}=c;
  return <group>
    <Sea at={[0,-0.05,-8.4]} w={90} d={13.6} t={s}/>
    <Quay at={[0,0,-1.62]} len={36}/>
    {[-0.9,0.1].map(z=><mesh key={z} position={[0,0.004,z]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,0.05]}/><meshStandardMaterial color="#e2c25a"/></mesh>)}
    <group userData={{float:true}}><Ship at={[-1.2,-0.02,-2.95]} s={2.2} bob={s*1.3}/></group>
    <PortCrane at={[-3.0,0,-0.4]} t={(s/14)%1} color="#2f6fb3"/>
    <PortCrane at={[0.9,0,-0.4]} t={(s/14+0.45)%1} color="#d9483d"/>
    <Tugboat at={[9-((s*0.5)%26),0.02,-6.2]} rotY={Math.PI} bob={s*2}/>
    <Tugboat at={[-12+((s*0.4)%26),0.02,-9.0]} bob={s*2+1} s={0.9}/>
    {[[-6.2,1],[-3,2],[0.4,3],[3.6,4],[6.6,5]].map(([x,sd])=><ContainerStack key={sd} at={[x,0,1.5]} nx={4} nz={4} ny={3} seed={sd}/>)}
    {(()=>{const d=(s*0.9)%16;return <group><Forklift at={[-8+d,0,0.6]} dist={s*0.9} load="#e8833a" lift={0.2}/><Forklift at={[8-((s*0.7+6)%16),0,0.35]} rotY={Math.PI} dist={s*0.7}/></group>;})()}
    {[[-1.0,0.0,0.6,'point'],[-0.6,-0.2,-2.4,'none'],[2.6,0.0,2.4,'tablet'],[5.0,0.5,-1.6,'none']].map((q:any,i)=><Worker key={i} at={[q[0],0,q[1]]} rotY={q[2]} pose={q[3]} face={i%2?'happy':'smile'} skin={TOWN.SKIN[i%3]} vest={i===2?'#f2d23a':'#f08a24'}/>)}
    {[0,1].map(i=><group key={'ww'+i}>{(()=>{const d=(s*0.55+i*7)%14;const x=i?7-d:-7+d;return <Worker at={[x,0,i?-1.25:-1.05]} rotY={i?-Math.PI/2:Math.PI/2} walk={s*7} skin={TOWN.SKIN[(i+1)%3]}/>;})()}</group>)}
    {/* 通りとトラック */}
    <Rd at={[0,0,3.4]} len={46} w={1.6} walk={0.5}/>
    <Traffic s={s} z={3.4} dir={1} n={3} L={36} v={1.3} seed={1} lane={0.4} kinds={['truck','car','truck']}/>
    <Traffic s={s} z={3.4} dir={-1} n={3} L={36} v={1.1} seed={5} lane={0.4} kinds={['truck','van','car']}/>
    <Lamps pts={PT_LAMPS} on={c.lamp}/>
    {/* 工場と倉庫 */}
    <Factory at={[-4.2,0,6.0]} t={s} smoke={false}/>
    <Factory at={[-1.2,0,6.3]} t={s} smoke={false}/>
    <Chimney at={[0.6,0,5.6]} h={2.8}/><Chimney at={[1.1,0,6.0]} h={2.3}/>
    <Steam at={[0.6,2.85,5.6]} t={s}/><Steam at={[1.1,2.35,6.0]} t={s+2.5}/>
    {[2.9,5.6].map((x,i)=><group key={'wh'+i}><RBox w={2.4} h={1.0} d={1.6} r={0.03} at={[x,0,6.1]} color={i?'#7fa6c9':'#c9cfd6'}/>
      <mesh position={[x,1.0,6.1]} rotation={[0,0,Math.PI/2]} userData={{allowSink:true}}><cylinderGeometry args={[0.3,0.3,2.4,20,1,false,Math.PI/2-0.0,Math.PI]}/><meshStandardMaterial color={i?'#5f86a8':'#a9b2bb'} roughness={0.6}/></mesh>
      {[-0.6,0.4].map(dx=><mesh key={dx} position={[x+dx,0.32,6.1-0.8-0.003]} rotation={[0,Math.PI,0]}><planeGeometry args={[0.6,0.6]}/><meshStandardMaterial color="#b8bec6" emissive={glow>0?'#ffd08a':'#000'} emissiveIntensity={glow*0.3}/></mesh>)}</group>)}
    {Array.from({length:8},(_,i)=><Apt key={'pa'+i} at={[-10+i*2.9,0,9.2+rnd(i)*1.2]} floors={3+Math.floor(rnd(i*7)*4)} glow={glow} wall={WALLS[i%6]}/>)}
    <Seagulls c={[-1,3.4,-3]} n={6} r={2.4} t={s}/>
    {/* 対岸の町 */}
    {Array.from({length:16},(_,i)=><Apt key={'fs'+i} at={[-22+i*2.9,0,-16.5-rnd(i*3)*1.5]} floors={4+Math.floor(rnd(i*5)*6)} glow={glow} wall={WALLS[(i+3)%6]}/>)}
    {[[-6,-17.5],[3,-18],[10,-17]].map((q,i)=><GlassOffice key={'fg'+i} at={[q[0],0,q[1]]} h={4+i} glow={glow}/>)}
    <Hills c={c} z={-50}/>
  </group>;};

// ======================================================================
// 8) 田舎・農地：段々の田んぼ・トラクター・麦わら帽子の農家の人・古い農家と白い蔵・神社と杉・竹やぶ・小川と木の橋・バス停・軽トラ・柿の木・電柱
// ======================================================================
const CT_LAMPS=[[-6,1.62,1.9,1,2.4,4],[0,1.62,1.9,1,2.4,4],[6,1.62,1.9,1,2.4,4]];
const CountrySet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow,time}=c;const sky=time==='evening'?'#e8a878':time==='night'?'#2c4466':'#a9cde6';
  const Terrace=({y,z,xs}:{y:number,z:number,xs:number[]})=><group>{y>0&&<RBox w={20} h={y} d={2.4} r={0.02} at={[2,0,z]} color="#8f8559" shadow={false}/>}
    {xs.map((x,i)=><RiceField key={i} at={[x,y,z]} w={3.0} d={2.1} grow={0.45} sky={sky}/>)}</group>;
  return <group>
    {/* 田んぼ（手前が低く、奥ほど高い段） */}
    <Terrace y={0} z={-0.9} xs={[-2.0,1.2,4.4,7.6]}/>
    <Terrace y={0.14} z={-3.3} xs={[-3.6,-0.4,2.8,6.0,9.2]}/>
    <Terrace y={0.28} z={-5.7} xs={[-2.0,1.2,4.4]}/>
    {[[-1.4,-0.6,0.5],[1.8,-1.1,-0.4],[5.0,-0.4,2.6]].map((q,i)=><Farmer key={'fm'+i} at={[q[0],0.02,q[1]]} rotY={q[2]} bend={0.45+0.1*Math.sin(s*1.5+i)} cloth={['#6f8fb0','#d9a3b8','#8fb070'][i]} old={i===1}/>)}
    <Farmer at={[-4.6,0.14,-2.6]} rotY={0.3} cloth="#c8b28a"/>
    {/* 小川と木の橋 */}
    <Creek at={[0,0,0.55]} len={34} w={0.55} t={s} bridgeX={-3.2}/>
    {/* 農道・バス停・電柱 */}
    <mesh position={[0,0.006,1.45]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,0.95]}/><meshStandardMaterial color="#c9b48a" roughness={1}/></mesh>
    <KCar name="tractor" at={[-9+((s*0.35)%18),0,1.3]} rotY={0} w={0.62}/>
    <KeiTruck at={[3.2,0,1.6]} rotY={Math.PI} load="#6aa07a"/>
    <BusShelter at={[6.5,0,2.3]} rotY={Math.PI} glow={glow}/>
    <Person at={[6.3,0,2.05]} rotY={Math.PI} s={1.15} old face="smile" cloth={TOWN.CLOTH[6]}/>
    <Person at={[7.05,0,2.1]} rotY={Math.PI} s={1.15} kid face="happy" cloth={TOWN.CLOTH[2]} bag/>
    <group position={[0,0,2.05]} scale={0.5}><PowerLine n={6} gap={9} at={[0,0,0]} h={3.4} sag={0.3}/></group>
    <Lamps pts={CT_LAMPS} on={c.lamp}/>
    {/* 農家・蔵・柿 */}
    <Farmhouse at={[-6.8,0,-0.7]} glow={glow}/>
    <Kura at={[-4.7,0,-1.0]}/>
    <Kaki at={[-5.0,0,0.1]} seed={3}/>
    <Bamboo at={[-9.4,0,-1.8]} n={12} seed={2} sway={Math.sin(s)}/><Bamboo at={[-8.6,0,-2.8]} n={10} seed={5} sway={Math.sin(s+1)}/>
    {/* 神社と杉 */}
    <group position={[7.6,0,-7.6]}><Shrine at={[0,0,0]} glow={glow}/></group>
    {[[6.0,-8.4],[9.2,-8.2],[6.4,-9.6],[8.8,-9.8],[10.2,-7.0]].map((q,i)=><Cypress key={'cy'+i} at={[q[0],0,q[1]]} s={1.5}/>)}
    {/* 奥の森と山 */}
    {Array.from({length:26},(_,i)=><Pine key={'pf'+i} at={[-12+i*1.0+rnd(i)*0.6,0,-9.5-rnd(i*3)*2.5]} s={1.2+rnd(i*7)*0.6}/>)}
    {Array.from({length:12},(_,i)=><Tree key={'tf'+i} at={[-12+i*2.1,0,-12.5-rnd(i*5)*2]} s={1.4}/>)}
    {[[-7,0,4.6],[10,0,4.4]].map((q,i)=><Farmhouse key={'fh'+i} at={q} rotY={Math.PI} glow={glow}/>)}
    {[[-2.5,3.2],[0.5,3.6],[2.2,3.0],[4.5,3.4]].map((q,i)=>i%2?<Kaki key={'nk'+i} at={[q[0],0,q[1]]} seed={i+7}/>:<Bush key={'nb'+i} at={[q[0],0,q[1]]} s={1.3}/>)}
    {[0,1,2,3].map(i=><RiceField key={'vg'+i} at={[-4.5+i*0.9,0,3.4]} w={0.7} d={1.4} grow={0.9} sky="#7a5a3e"/>)}
    <Hills c={c} z={-30}/>
  </group>;};

// ======================================================================
// 9) 雪山・スキー場：雪の斜面とリフト・スキーの人・丸太小屋と山小屋・雪だるまと家族・凍った池とスケート・除雪車・雪の松・雪の山なみ
// ======================================================================
const SN_LAMPS=[[-5,1.62,1.9,1,2.6,4],[0,1.62,1.9,1,2.6,4],[5,1.62,1.9,1,2.6,4],[4.5,1.4,0.6,1,2.2,3]];
const SLOPE=(z:number)=>z<-2?(-2-z)*0.45:0;
const SlopeMesh:React.FC<{x0:number,x1:number,color:string}>=({x0,x1,color})=>{const geo=useMemo(()=>{const g=new THREE.BufferGeometry();const zA=-2,zB=-13,yB=SLOPE(zB);
  const v=[x0,0,zA, x1,0,zA, x1,yB,zB, x0,yB,zB, x0,0,zB, x1,0,zB];
  const idx=[0,1,2, 0,2,3, 0,3,4, 1,5,2, 4,3,2, 4,2,5];g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();return g;},[x0,x1]);
  return <mesh geometry={geo} userData={{allowSink:true,lintSkip:true}}><meshStandardMaterial color={color} roughness={0.95} side={THREE.DoubleSide} flatShading/></mesh>;};
const SnowSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow}=c;
  return <group>
    <SlopeMesh x0={-2.4} x1={6.6} color="#f3f7fb"/>
    {/* 斜面の上の物は宙に浮く印（地面の高さが斜面のため） */}
    <group userData={{float:true}}>
      <SkiLift x={-1.2} z0={-2.3} z1={-12.3} slope={SLOPE} t={s}/>
      {[0,1,2,3].map(i=>{const ph=((s*0.06+i*0.25)%1);const z=-12+ph*9.5;const x=2.4+Math.sin(ph*Math.PI*5+i)*1.6+i*0.5-0.75;const dx=Math.cos(ph*Math.PI*5+i);
        return <Skier key={i} at={[x,SLOPE(z),z]} rotY={dx*0.6} lean={-dx} cloth={['#d9483d','#4f86c6','#f2c14e','#6aa07a'][i]} hat={['#f2c14e','#d9483d','#4f86c6','#f6f9fc'][i]} kid={i===3}/>;})}
      {[[-2.0,-5],[-2.3,-8],[-1.9,-11],[6.2,-4.5],[6.4,-7.5],[6.0,-10.5],[6.8,-12]].map((q,i)=><SnowPine key={'sp'+i} at={[q[0],SLOPE(q[1]),q[1]]} s={1.3}/>)}
    </group>
    {/* ふもとの山小屋・丸太小屋 */}
    <LogCabin at={[3.6,0,-0.6]} big glow={glow} t={s}/>
    {[[-3.6,0.2],[-5.6,0.5],[7.6,0.3],[9.4,0.0]].map((q,i)=><LogCabin key={'lc'+i} at={[q[0],0,q[1]]} glow={glow} t={s+i*1.7}/>)}
    {/* 雪だるまと家族 */}
    <Snowman at={[0.4,0,0.9]} rotY={0.3}/>
    <Person at={[0.9,0,1.0]} rotY={-1.2} s={1.15} kid face="happy" cloth="#e8833a" wave={Math.max(0,Math.sin(s*2))}/>
    <Person at={[-0.1,0,1.2]} rotY={1.0} s={1.15} face="smile" cloth="#4f86c6" hairStyle="long" hair={TOWN.HAIR[1]}/>
    <Person at={[1.2,0,1.5]} rotY={-0.8} s={1.15} face="smile" cloth="#6aa07a"/>
    {/* 凍った池とスケート */}
    <IcePond at={[-6.5,0,-2.6]} r={1.5}/>
    {[0,1,2].map(i=>{const a=s*0.5+i*2.1;return <Person key={'sk'+i} at={[-6.5+Math.cos(a)*0.9,0.01,-2.6+Math.sin(a)*0.9]} rotY={-a} s={1.15} walk={Math.sin(s*3+i)*0.6} kid={i===2} face="happy" cloth={TOWN.CLOTH[(i*2+1)%8]}/>;})}
    {/* 除雪した道と雪の壁・除雪車 */}
    <Rd at={[0,0,2.6]} len={46} w={1.4} walk={0.4}/>
    {[-1,1].map(sd=><RBox key={'bk'+sd} w={46} h={0.12} d={0.3} r={0.06} at={[0,0,2.6+sd*1.25]} color="#f6f9fc" shadow={false}/>)}
    <SnowPlow at={[-12+((s*0.6)%24),0,2.25]} dist={s*0.6} t={s}/>
    <Traffic s={s} z={2.6} dir={-1} n={2} L={30} v={1.0} seed={3} kinds={['car','van']}/>
    <Lamps pts={SN_LAMPS.slice(0,3)} on={c.lamp}/>
    {/* 雪の松の森と山 */}
    {Array.from({length:22},(_,i)=><SnowPine key={'fp'+i} at={[-13+i*1.25+rnd(i)*0.5,0,-3.5-rnd(i*3)*3.5+(i>8&&i<15?-8:0)]} s={1.1+rnd(i*7)*0.7}/>)}
    {Array.from({length:10},(_,i)=><SnowPine key={'np'+i} at={[-12+i*2.6,0,4.2+rnd(i*5)]} s={1.2}/>)}
    <Mountain at={[2,0,-24]} h={11} r={10} snow color="#9fb4c8"/>
    <Mountain at={[-12,0,-26]} h={8} r={8} snow color="#a9bccc"/>
    <Hills c={c} z={-34} snow/>
  </group>;};

// ======================================================================
// 10) 海辺：砂浜とパラソル・泳ぐ人と浮き輪・サーフィン・海の家・岬の灯台・漁港と桟橋と漁船・海沿いの道とバス・坂の家並み・沖のヨット・カモメ
// ======================================================================
const SD_LAMPS=[[-6,1.62,2.3,1,2.6,4],[0,1.62,2.3,1,2.6,4],[6,1.62,2.3,1,2.6,4]];
const SeasideSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow}=c;
  return <group>
    <Sea at={[0,-0.05,-16.3]} w={90} d={29.6} t={s}/>
    <Beach at={[-1,0.01,0]} len={22} d={3.2} t={s}/>
    {[[-6.5,0.2,'#e8584a','#4f86c6'],[-4.8,0.6,'#f2c14e','#e8584a'],[-3.0,0.1,'#3f9aa0','#f2c14e'],[-1.2,0.7,'#8a6fb8','#6aa07a'],[0.6,0.2,'#e8833a','#4f86c6'],[2.4,0.6,'#4f86c6','#e8584a'],[4.0,0.1,'#6aa07a','#f2c14e']].map((q:any,i)=><Parasol key={'ps'+i} at={[q[0],0.02,q[1]]} color={q[2]} towel={q[3]} tilt={0.08+rnd(i)*0.1}/>)}
    {[[-5.6,-0.4,0.4,'#e8584a'],[-2.2,-0.6,-0.6,'#4f86c6'],[1.4,-0.3,2.6,'#f2c14e']].map((q:any,i)=><Person key={'bp'+i} at={[q[0],0.02,q[1]]} rotY={q[2]} s={1.15} kid={i===1} face="happy" cloth={q[3]} cheer={i===1?Math.max(0,Math.sin(s*3)):0}/>)}
    {[0,1].map(i=><Walker key={'bw'+i} i={i+2} s={s} dur={30} from={i?[6,0.02,1.2]:[-8,0.02,0.9]} to={i?[-8,0.02,1.2]:[6,0.02,0.9]}/>)}
    {[[-5,-2.4,'#f2c14e'],[-3.6,-2.9,null],[-1.6,-2.2,'#e8584a'],[0.4,-3.1,null],[1.8,-2.5,'#4f86c6']].map((q:any,i)=><Swimmer key={'sw'+i} at={[q[0],0.0,q[1]]} rotY={Math.PI+rnd(i)*0.8} t={s+i} ring={q[2]||undefined} kid={i%2===0} hair={TOWN.HAIR[i%4]}/>)}
    <Surfer at={[-2+((s*0.25)%6),0.02,-4.6]} rotY={Math.PI} t={s}/>
    <Surfer at={[3-((s*0.2)%5),0.02,-3.9]} rotY={0} t={s+2} board="#e8584a" cloth="#3f9aa0"/>
    <BeachHut at={[-8.6,0.02,0.9]} rotY={Math.PI} glow={glow}/>
    <BeachHut at={[5.6,0.02,1.0]} rotY={Math.PI} glow={glow} roof="#e8584a"/>
    {[-9.5,-7.5,-0.2,4.6,6.8].map((x,i)=><Palm key={'pl'+i} at={[x,0,1.7]} s={1.1} seed={i} sway={Math.sin(s+i)*0.5}/>)}
    {Array.from({length:12},(_,i)=><Pine key={'bpn'+i} at={[-11+i*2.0+rnd(i)*0.6,0,2.2+rnd(i*3)*0.3]} s={1.2}/>)}
    {/* 岬と灯台 */}
    {Array.from({length:14},(_,i)=><mesh key={'rk'+i} position={[-11+rnd(i)*3.2,0.05+rnd(i*3)*0.25,-1.6-rnd(i*5)*2.6]} scale={[1,0.7,1]} userData={{allowSink:true}}><dodecahedronGeometry args={[0.35+rnd(i*7)*0.35,0]}/><meshStandardMaterial color={['#8f8a80','#a39d92','#7d786f'][i%3]} roughness={0.9} flatShading/></mesh>)}
    <RBox w={2.6} h={0.4} d={2.2} r={0.2} at={[-10,0,-2.7]} color="#9a948a"/>
    <Lighthouse at={[-10,0.4,-2.7]} h={2.6} spin={s*0.8} lit={c.lamp?1:0.2}/>
    {/* 漁港 */}
    <RBox w={0.6} h={0.22} d={5.0} r={0.03} at={[12.5,0,-3.8]} color="#c4bfb4"/>
    <RBox w={5.6} h={0.22} d={0.6} r={0.03} at={[10.0,0,-6.0]} color="#c4bfb4"/>
    <Pier at={[9.4,0,-1.5]} len={3.4} w={0.5}/>
    <FishingBoat at={[10.2,0.0,-2.6]} rotY={-Math.PI/2} bob={s*1.5}/>
    <FishingBoat at={[10.3,0.0,-4.1]} rotY={-Math.PI/2} bob={s*1.5+1} band="#d9483d"/>
    <FishingBoat at={[8.5,0.0,-3.2]} rotY={Math.PI/2} bob={s*1.5+2} band="#3f9aa0"/>
    <FishingBoat at={[14-((s*0.5)%30),0.0,-8.5]} rotY={Math.PI} bob={s*2}/>
    <Worker at={[9.4,0.18,-2.2]} rotY={1.6} vest="#4f86c6" helmet="#f2c14e"/>
    {/* 沖のヨット・カモメ */}
    {[[-6,-12],[2,-14],[8,-11.5]].map((q,i)=><Sailboat key={'sb'+i} at={[q[0]+Math.sin(s*0.1+i)*0.8,0.0,q[1]]} rotY={i%2?0:Math.PI} s={1.4} bob={s+i} sail={i===1?'#f2c14e':'#ffffff'}/>)}
    <Seagulls c={[4,3.0,-3]} n={5} r={2.2} t={s}/>
    {/* 海沿いの道とバス */}
    <Rd at={[0,0,3.2]} len={46} w={1.4} walk={0.4}/>
    <Traffic s={s} z={3.2} dir={1} n={2} L={36} v={1.2} seed={2} kinds={['bus','car']}/>
    <Traffic s={s} z={3.2} dir={-1} n={2} L={36} v={1.0} seed={6} kinds={['car','van']}/>
    <Lamps pts={SD_LAMPS} on={c.lamp}/>
    {/* 坂の家並み */}
    {[[4.9,0],[6.7,0.35],[8.5,0.7]].map(([z,y],r)=><group key={'tr'+r}>{y>0&&<RBox w={30} h={y} d={1.8} r={0.02} at={[0,0,z]} color="#8fae6a" shadow={false}/>}
      {Array.from({length:8},(_,i)=><JHouse key={i} at={[-10+i*2.6+(r%2)*1.2,y,z]} rotY={Math.PI} roof={ROOFS[(i+r)%ROOFS.length]} wall={WALLS[(i+r*2)%WALLS.length]} glow={glow} balcony={i%2===0}/>)}</group>)}
    <Hills c={c} z={-46}/><Hills c={c} z={48}/>
  </group>;};

// ======================================================================
// 11) 月面基地：ドーム・居住モジュール・太陽光パネルの列・着陸台とロケット・宇宙船・探査車・宇宙飛行士・クレーター・岩・空に地球
// ======================================================================
const MN_LAMPS=[[-2.5,1.2,-0.8,3,2.2,4],[1,1.2,-1.2,3,2.2,4],[-6,0.6,1.5,1,2.0,3],[4,1.0,-1.0,3,2.0,4]];
const ROVER_ROT=0;
const MoonSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow}=c;
  return <group>
    {[[-8,3.5,1.4],[5.5,4.5,1.0],[-1,6,0.7],[9,-6,1.8],[-10,-7,2.2],[3,-9,1.2],[-4,9,1.6],[12,3,1.2]].map((q,i)=><Crater key={'cr'+i} at={[q[0],0,q[1]]} r={q[2]}/>)}
    {Array.from({length:18},(_,i)=><mesh key={'rk'+i} position={[-14+rnd(i)*28,0.08,-12+rnd(i*7)*20]} rotation={[rnd(i)*3,rnd(i*3)*6,0]} scale={[1,0.65,1]} userData={{allowSink:true}}><dodecahedronGeometry args={[0.15+rnd(i*5)*0.35,0]}/><meshStandardMaterial color={['#8f8b84','#7d7972','#a19d95'][i%3]} roughness={1} flatShading/></mesh>)}
    {/* 基地 */}
    <Model name="space/Geodesic_Dome" at={[-2.9,0,-3.0]} w={3.4}/>
    <Model name="space/Base_Large" at={[0.8,0,-3.6]} w={3.4}/>
    <Model name="space/House_Cylinder" at={[3.6,0,-2.2]} w={1.7}/>
    <Model name="space/House_Pod" at={[-5.2,0,-1.8]} w={1.4}/>
    <Model name="space/House_Long" at={[0.8,0,-6.6]} w={3.0}/>
    <Model name="space/Roof_Radar" at={[4.0,0,-4.0]} w={0.8}/>
    <Model name="space/Roof_Antenna" at={[-1.2,0,-5.4]} w={0.6}/>
    {Array.from({length:8},(_,i)=><Model key={'sp'+i} name="space/Solar_Panel_Ground" at={[5.4+(i%4)*1.15,0,-1.0-Math.floor(i/4)*1.3]} w={1.0}/>)}
    <LandingPad at={[-6.5,0,1.8]} glow={glow}/>
    <MoonRocket at={[-6.5,0.06,1.8]} s={0.9}/>
    <LandingPad at={[8.4,0,-4.2]} r={1.6} glow={glow}/>
    <Model name="space/Spaceship" at={[8.4,0.06,-4.2]} rotY={0.6} w={2.2}/>
    <Model name="space/Rover" at={[-3.6,0,1.2]} rotY={0.5} w={0.9}/>
    <Model name="space/Round_Rover" at={[2.5,0,1.8]} rotY={-0.6} w={0.7}/>
    {/* 宇宙飛行士（宇宙服の胸の丸い札が板から少し浮く作りなので、浮きの検査だけ外す） */}
    <group userData={{float:true}}>
    {[0,1].map(i=>{const d=(s*0.35+i*6)%12;const x=i?5-d:-6+d;return <Astronaut key={'aw'+i} s={1.15} at={[x,0,i?0.0:0.45]} rotY={i?-Math.PI/2:Math.PI/2} walk={s*5}/>;})}
    <Astronaut s={1.15} at={[-0.8,0,-0.6]} rotY={0.4} wave={Math.max(0,Math.sin(s*2))}/>
    <Astronaut s={1.15} at={[5.8,0,0.1]} rotY={-2.6}/>
    <Astronaut s={1.15} at={[-5.6,0,2.6]} rotY={2.2}/></group>
    <BigEarth at={[-9,9,-34]} r={3.2} spin={s*0.02}/>
    {[[-30,-40,10,14],[-8,-46,8,12],[14,-42,11,15],[34,-38,9,12]].map((q,i)=><Mountain key={'mm'+i} at={[q[0],0,q[1]]} h={q[2]*0.55} r={q[3]*1.3} snow={false} color={['#8f8b84','#9b978f','#86827b','#a19d95'][i]}/>)}
  </group>;};

// ======================================================================
// 12) 未来都市：ねじれるガラスのタワーと空中庭園・高架のモノレール・空飛ぶ車・ドローン・広場の光の輪とアカツキ(AiNet2)・自動運転の車・人
// ======================================================================
const FC_LAMPS=[[0,2.2,-1,3,3.0,5],[-5,1.62,3.35,1,2.4,4],[5,1.62,3.35,1,2.4,4],[-2.4,1.62,-5.3,1,2.4,4],[2.6,1.62,-5.3,1,2.4,4]];
// アカツキは宙に浮く映像なので浮き・重なりの検査から外す。昼の空でも見えるよう奥に紺のガラス玉（ep の NetBall と同じ考え）
const Holo:React.FC<{children:any}>=({children})=>{const r=React.useRef<THREE.Group>(null);React.useLayoutEffect(()=>{r.current?.traverse(o=>{o.userData.lintSkip=true;o.userData.float=true;});});return <group ref={r} userData={{float:true,lintSkip:true}}>{children}</group>;};
const FutureSet:React.FC<{c:DioCtx}>=({c})=>{const {s,glow,f}=c;const P=[0,0,-1];
  const stand=[[-1.9,0.5,0],[-1.6,0.95,1],[1.8,0.6,2],[2.2,0.1,3],[1.3,1.5,4],[-1.3,1.6,5],[2.6,-1.8,6],[-2.5,-2.0,7]];
  return <group>
    {/* 広場：白い石の丸い広場・光の線・弧の植え込み・まん中の光の輪とアカツキ */}
    <mesh position={[0,0.006,-1]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[3.6,64]}/><meshStandardMaterial color="#eef1ef" roughness={0.6}/></mesh>
    {[1.75,2.6].map((r,i)=><GlowPath key={'gp'+i} at={P} r={r} w={0.04} y={0.012+i*0.006} on={glow}/>)}
    {[0,1,2,3].map(i=><GlowPath key={'ga'+i} at={P} r={3.5} a0={i*Math.PI/2+0.35} len={Math.PI/2-0.7} w={0.05} y={0.024+(i%2)*0.006} on={glow}/>)}
    {[1,3,5,7].map(k=><CurvePlanter key={'cp'+k} at={P} r={3.15} a0={k*Math.PI/4-0.5} len={1.0} seed={k}/>)}
    <HoloRing at={P} r={1.3} t={s}/>
    <Holo><mesh position={[0,2.6,-1]} scale={0.62}><sphereGeometry args={[1,48,32]}/><meshBasicMaterial color="#0f2a40" transparent opacity={0.72} side={THREE.BackSide} depthWrite={false}/></mesh>
      <AiNet2 f={f} p={[0,2.6,-1]} s={0.55} power={0.8}/></Holo>
    {[[-4.1,-3.4],[4.1,-3.4],[-4.0,1.4],[4.0,1.4],[-1.2,-4.3],[1.2,-4.3]].map((q,i)=><StreetTree key={'pt'+i} at={[q[0],0,q[1]]} s={0.95}/>)}
    {[[-2.9,1.25,Math.PI*0.8],[2.9,1.25,-Math.PI*0.8]].map((q,i)=><group key={'bn'+i}><Bench at={[q[0],0,q[1]]} rotY={q[2]}/><Sitter at={[q[0]-0.15*Math.cos(q[2]),0.27,q[1]+0.15*Math.sin(q[2])-0.05*Math.cos(q[2])]} rotY={q[2]} s={1.15} cloth={TOWN.CLOTH[(i*3+1)%8]} face="smile" seatPose={i?'phone':undefined}/></group>)}
    {[[-1.9,0.7,0],[-1.4,0.95,1],[-1.65,0.3,2],[1.9,0.6,3],[2.35,0.35,4],[1.7,-0.15,5],[0.4,1.9,6],[0.85,2.15,7],[-0.1,2.2,8],[2.6,-1.9,9],[2.15,-2.3,10],[-2.4,-2.0,11],[-1.9,-2.45,12]].map(([x,z,i])=>{const cx=x<0?(z>1.2?-1.65:z<-1?-2.15:-1.65):(z<-1?2.4:z>1.5?0.5:2.0),cz=z>1.5?2.1:z<-1?-2.2:0.45;const rot=Math.atan2(cx-x,cz-z)+0.0;const kid=i===1||i===7||i===10;return <Person key={'sp'+i} at={[x,0,z]} rotY={rot} s={kid?1.0:1.15} kid={kid} pose={i===0||i===4?'point':undefined} face={(['happy','smile','surprised','laugh'] as any)[i%4]} cloth={TOWN.CLOTH[(i*3+2)%8]} hair={TOWN.HAIR[i%3]} skin={TOWN.SKIN[i%3]}/>;})}
    {/* 遠くの人影（簡易）：奥の歩道と広場の遠い側 */}
    {Array.from({length:26},(_,i)=>{const row=i%3;const x=-9+rnd(i*5+1)*18;const z=[-6.6,-7.6,-9.2][row]+rnd(i)*0.4;/* 手前の列は歩く人(z-5.9)と重ならない位置（2026-12-15） */return <CrowdDot key={'cd'+i} at={[x,0,z]} c={['#4a6fa5','#c9604a','#5a9b6a','#d9a441','#8a6fb5','#e8e4dc'][i%6]} s={1.1}/>;})}
    {[[-0.95,1.35,-Math.PI/2,'phone'],[-0.55,1.35,Math.PI/2,'none'],[1.05,-2.95,-Math.PI/2,'think'],[1.45,-2.95,Math.PI/2,'none'],[-1.3,-3.0,Math.PI*0.9,'tablet'],[2.75,0.75,Math.PI,'phoneCall']].map((q:any,i)=><Person key={'tk'+i} at={[q[0],0,q[1]]} rotY={q[2]} s={1.15} pose={q[3]} t={s} face={(['smile','laugh','happy','open'] as any)[i%4]} cloth={TOWN.CLOTH[(i*5+3)%8]} hair={TOWN.HAIR[(i+1)%3]} skin={TOWN.SKIN[(i+2)%3]} hairStyle={i%2?'bob':'short'} bag={i===4}/>)}
    {[0,1,2,3,4,5].map(i=>{const z=[2.75,3.0,-5.6,-5.9,2.75,-5.6][i];const d=i%2?-1:1;return <Walker key={'fw'+i} i={i+1} s={s} dur={20+i*2} from={[-12*d,0,z]} to={[12*d,0,z]}/>;})}
    {/* 広場の前を曲がる小道（歩行者と配達ロボ用の弧） */}
    <CurveRoad at={[0,0,-1]} r={3.9} a0={Math.PI+0.9} len={Math.PI-1.8} w={0.6} walk={0.2}/>
    {/* 道と自動運転の丸い車 */}
    <Rd at={[0,0,4.2]} len={50} w={1.5} walk={0.6}/>
    <Traffic s={s} z={4.2} dir={1} n={4} L={36} v={1.6} seed={2} kinds={['pod']}/>
    <Traffic s={s} z={4.2} dir={-1} n={4} L={36} v={1.4} seed={7} kinds={['pod']}/>
    <Lamps pts={FC_LAMPS.slice(1)} on={c.lamp}/>
    {Array.from({length:13},(_,i)=><StreetTree key={'rt'+i} at={[-12+i*2,0,3.55]} s={0.8}/>)}
    {/* 両わきの丸い段々の建物、奥のらせんのタワーとドーム */}
    <TerraceRing at={[-7.4,0,-1.6]} r={2.3} floors={5} glass="#8fc6e2" glow={glow} seed={1}/>
    <TerraceRing at={[7.5,0,-1.2]} r={2.1} floors={4} glass="#9fd4d8" glow={glow} seed={4}/>
    <SpiralTower at={[-1.8,0,-9.5]} h={10} r={1.05} glow={glow}/>
    <GeoDome at={[5.6,0,-8.4]} r={2.0} glow={glow} rotY={-0.3}/>
    <TerraceRing at={[-12.5,0,-8]} r={1.8} floors={6} glass="#a9c8f0" glow={glow} seed={7}/>
    <TerraceRing at={[12.5,0,-7.5]} r={1.7} floors={5} glass="#8fd0c8" glow={glow} seed={9}/>
    {/* 高架のモノレール（広場の奥） */}
    <SkyRail a={[-22,0,-4.8]} b={[22,0,-4.8]} y={2.0} gap={4}/>
    <Monorail at={[-16+((s*1.4)%32),2.0,-4.8]} n={4}/>
    {/* 空飛ぶ車・荷物のドローン・小さなドローン */}
    {[0,1,2,3].map(i=>{const dir=i%2?-1:1;const x=dir*(-14+((s*1.1+i*7)%28));return <FlyingCar key={'fc'+i} at={[x,3.6+i*0.7,-3-i*1.3]} rotY={dir>0?0:Math.PI} color={['#f2c14e','#e8584a','#f4f6f8','#6aa07a'][i]} t={s+i}/>;})}
    {[0,1,2].map(i=>{const dir=i%2?-1:1;const x=dir*(-12+((s*0.8+i*8)%24));return <CargoDrone key={'cd'+i} at={[x,4.2+i*0.6,-1.5-i*2.2]} rotY={dir>0?0:Math.PI} t={s} box={['#e0a35a','#f4f6f8','#e8584a'][i]}/>;})}
    {[0,1].map(i=><Drone key={'dr'+i} at={[Math.cos(s*0.4+i*3)*1.9,3.5+i*0.4,-1+Math.sin(s*0.4+i*3)*1.9]} rotY={-(s*0.4+i*3)} t={s} s={1.2}/>)}
    {/* 白い歩道（広場から奥と左右へ）と、緑の植え込み */}
    {[[0,-6.75,1.4,4.2],[-5.65,-1,3.9,1.1],[5.65,-1,3.9,1.1]].map((q,i)=><mesh key={'wk'+i} position={[q[0],0.006,q[1]]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[q[2],q[3]]}/><meshStandardMaterial color="#e6ebe8" roughness={0.7}/></mesh>)}
    {[[-3.6,-6.9],[3.4,-6.9],[-9.6,-4.6],[9.8,-4.2],[-4.2,1.9],[4.4,1.9],[-10.6,1.8],[10.4,1.6],[-6.8,-6.6],[8.6,-10.6],[-6.6,-10.8]].map((q,i)=><group key={'bh'+i}>
      {[0,1,2,3,4].map(j=><mesh key={j} position={[q[0]+Math.cos(j*1.3+i)*0.45,0.12,q[1]+Math.sin(j*1.3+i)*0.3]} scale={0.8+rnd(i*5+j)*0.6} userData={{allowSink:true}}><icosahedronGeometry args={[0.16,1]}/><meshStandardMaterial color={['#5aa05a','#6db45f','#4f9650','#7cc06a'][(i+j)%4]} roughness={0.9}/></mesh>)}
      {i%2===0&&<StreetTree at={[q[0]+0.7,0,q[1]-0.2]} s={0.95}/>}</group>)}
    {/* 遠くのタワー */}
    {Array.from({length:16},(_,i)=>{const x=-24+i*3.2;if(Math.abs(x+1.8)<2.2||Math.abs(x-5.6)<2.6)return null;return <FutureTower key={'ft'+i} at={[x,0,-14-rnd(i*3)*6]} h={14+Math.floor(rnd(i*7)*16)} w={1.3+rnd(i)*0.5} glass={['#7fc4e0','#8fd0c8','#a9c8f0','#9fc0e8'][i%4]} twist={0.02*(i%3)} glow={glow} garden={[5,11]}/>;})}
    <Hills c={c} z={-50}/>
  </group>;};

// ======================================================================
// 少し先の未来の上乗せ（era='near' のとき各舞台に足す）。空の物は宙に浮く印つき、遠くの風車・太陽光は検査から外す
// ======================================================================
const Far:React.FC<{children:any}>=({children})=>{const r=React.useRef<THREE.Group>(null);React.useLayoutEffect(()=>{r.current?.traverse(o=>{o.userData.lintSkip=true;});});return <group ref={r} userData={{lintSkip:true}}>{children}</group>;};
const Drones:React.FC<{c:DioCtx,y?:number,z?:number[],L?:number,n?:number}>=({c,y=3.0,z=[-1,-4],L=26,n=2})=><group>{Array.from({length:n},(_,i)=>{const dir=i%2?-1:1;const x=dir*(-L/2+((c.s*0.9+i*9)%L));return <CargoDrone key={i} at={[x,y+i*0.5,z[i%z.length]]} rotY={dir>0?0:Math.PI} t={c.s} box={['#e0a35a','#f4f6f8','#e8584a'][i%3]}/>;})}</group>;
const Cars:React.FC<{c:DioCtx,y?:number,z?:number[],L?:number}>=({c,y=5.0,z=[-6,-10],L=34})=><group>{z.map((zz,i)=>{const dir=i%2?-1:1;const x=dir*(-L/2+((c.s*1.3+i*11)%L));return <FlyingCar key={i} at={[x,y+i*0.8,zz]} rotY={dir>0?0:Math.PI} color={['#f4f6f8','#f2c14e','#e8584a'][i%3]} t={c.s+i}/>;})}</group>;
const Mills:React.FC<{c:DioCtx,pts:number[][],s?:number}>=({c,pts,s=1.6})=><Far>{pts.map((q,i)=><Windmill key={i} at={[q[0],0,q[1]]} rotY={q[2]||0} s={s} t={c.s+i*0.7}/>)}</Far>;
// 舞台ごとの濃さ（Gemini の指摘：均等に混ぜず偏らせる）。pod＝自動運転車の割合、solar＝太陽光が載る区画の割合、edge＝道の光の線
const DENSITY:{[id:string]:{pod:number,solar:number,edge:boolean}}={
  residential:{pod:0.3,solar:0.45,edge:false},shopstreet:{pod:0.15,solar:0.2,edge:false},office:{pod:0.75,solar:0.4,edge:true},campus:{pod:0.4,solar:0.3,edge:false},
  station:{pod:0.75,solar:0.3,edge:true},civic:{pod:0.5,solar:0.3,edge:false},port:{pod:0.5,solar:0.3,edge:false},country:{pod:0.15,solar:0.25,edge:false},
  snow:{pod:0.2,solar:0.2,edge:false},seaside:{pod:0.3,solar:0.5,edge:false}};
// 歩道を走る配達ロボ（左右に往復）
const SideBot:React.FC<{c:DioCtx,z:number,L?:number,dir?:1|-1,i?:number}>=({c,z,L=16,dir=1,i=0})=>{const d=((c.s*0.45+i*5)%L);const x=dir>0?-L/2+d:L/2-d;return <DeliveryBot at={[x,0.068,z]} rotY={dir>0?Math.PI/2:-Math.PI/2} dist={c.s*0.45}/>;};
const NEAR:{[id:string]:React.FC<{c:DioCtx}>}={
  residential:({c})=><group><Drones c={c} y={2.6} z={[-1.0,-5.2]}/><SideBot c={c} z={2.25} L={18}/><DronePad at={[7.2,0,-0.2]}/><Mills c={c} pts={[[-16,-26],[-10,-28],[9,-27],[15,-25]]}/></group>,
  shopstreet:({c})=><group><Drones c={c} y={2.4} z={[-3,-8]} n={1}/>{[[-1.0,1.5,Math.PI/2-0.7],[1.0,-3.0,-Math.PI/2+0.7],[-1.0,-6.8,Math.PI/2-0.7]].map((q,i)=><DigiSign key={i} at={[q[0],0,q[1]]} rotY={q[2]} color={['#cfeaf0','#f6e6c8','#d6f0dc'][i]} on={Math.max(0.5,c.glow)}/>)}</group>,
  office:({c})=><group><Drones c={c} y={3.2} z={[-2.6,2.6]}/><SideBot c={c} z={1.15} L={14}/><DigiSign at={[1.6,0,1.45]} rotY={0} on={Math.max(0.5,c.glow)}/><DigiSign at={[-1.7,0,-1.5]} rotY={Math.PI} on={Math.max(0.5,c.glow)}/></group>,
  campus:({c})=><group><Drones c={c} y={3.0} z={[-1.5,-4.5]} n={3}/><DronePad at={[2.4,0,1.4]}/><DigiSign at={[-2.2,0,0.9]} rotY={0.6} on={Math.max(0.5,c.glow)}/><Mills c={c} pts={[[-14,-24],[12,-26]]}/></group>,
  station:({c})=><group><Drones c={c} y={3.2} z={[0.5,-3]}/><DigiSign at={[2.5,0,0.9]} rotY={-0.2} on={Math.max(0.5,c.glow)}/>{[-6.2,-5.6,-5.0].map((x,i)=><ChargeStand key={i} at={[x,0,2.25]} on={1}/>)}</group>,
  civic:({c})=><group><Drones c={c} y={2.8} z={[-1.8,1.8]}/><DigiSign at={[3.6,0,1.3]} rotY={Math.PI/2+0.4} color="#d6f0dc" on={Math.max(0.5,c.glow)}/></group>,
  port:({c})=><group><Drones c={c} y={3.6} z={[-2,1]}/><DronePad at={[-6.5,0,0.3]} s={1.4}/><Mills c={c} pts={[[-12,-20],[-6,-23],[0,-21],[6,-24],[12,-20]]} s={2.0}/></group>,
  country:({c})=><group><Drones c={c} y={2.2} z={[-3,-6]} n={1}/>{[[-0.9,0],[-3.3,0.14]].map((q,i)=><Drone key={'ag'+i} at={[2.5+Math.sin(c.s*0.35+i*2)*4.5,q[1]+0.75,q[0]]} rotY={Math.cos(c.s*0.35+i*2)>0?Math.PI/2:-Math.PI/2} t={c.s} s={1.4}/>)}<Mills c={c} pts={[[-18,-22],[-12,-25],[14,-24],[20,-21]]}/></group>,
  snow:({c})=><group><Drones c={c} y={3.4} z={[0,-3]} n={1}/><Mills c={c} pts={[[-18,-24],[16,-26]]}/></group>,
  seaside:({c})=><group><Drones c={c} y={2.8} z={[1.5,-1]}/><DronePad at={[2.4,0,2.0]}/><Mills c={c} pts={[[14,-14],[19,-17],[24,-15],[-14,24],[-6,27]]} s={1.8}/></group>,
};

export const DIORAMAS:DioDef[]=[
  {id:'residential',ja:'住宅街',ground:'#9cc47e',lamps:RES_LAMPS,Set:ResidentialSet,
    palette:{sky:'晴れた青→朝は桃色',ground:'若草の緑',hero:'公園の遊具（青・黄・赤）',accent:'桜の桃色',best:'朝・昼（始まり、ふつうの暮らし）'},
    views:{wide:{cam:[6.5,6.2,10.5],look:[0.5,0,-2.4],fov:40},street:{cam:[-5.2,0.75,1.6],look:[2,0.6,0.4],fov:44},park:{cam:[1.0,1.9,2.6],look:[3,0.35,-1.4],fov:42}}},
  {id:'shopstreet',ja:'商店街',ground:'#8fae7a',lamps:SH_LAMPS,Set:ShopStreetSet,
    palette:{sky:'夕焼けの橙と桃',ground:'れんが色の石畳',hero:'提灯の列（橙）',accent:'のぼりの赤・青・緑',best:'夕方（帰り道・にぎわい）'},
    views:{wide:{cam:[0.2,0.6,5.0],look:[0,0.9,-6],fov:50},high:{cam:[3.5,5.5,6.5],look:[0,0,-4],fov:40},street:{cam:[-0.5,0.7,2.4],look:[0.4,0.6,-3],fov:50}}},
  {id:'office',ja:'オフィス街',ground:'#b7c9b4',lamps:OF_LAMPS,Set:OfficeSet,
    palette:{sky:'澄んだ青',ground:'灰色の道と石畳',hero:'ガラスのビル（青・水色）',accent:'信号の赤とタクシーの黄',best:'朝・昼（仕事・経済・会社）'},
    views:{wide:{cam:[-6.5,5.2,9.5],look:[0.5,1.0,-1],fov:42},street:{cam:[-2.6,0.7,3.2],look:[1.5,0.9,-1.5],fov:48},top:{cam:[0.5,12,6],look:[0,0,-1],fov:40}}},
  {id:'campus',ja:'大学・研究所',ground:'#8fbf6e',lamps:CP_LAMPS,Set:CampusSet,
    palette:{sky:'澄んだ秋の青',ground:'芝の緑と石畳のベージュ',hero:'れんがの時計塔（赤茶）',accent:'イチョウの黄',best:'昼・夕方（研究・発見・学び）'},
    views:{wide:{cam:[-5.5,5.0,8.5],look:[1,0.6,-2.2],fov:44},lawn:{cam:[5.5,1.0,5.2],look:[0.5,0.9,-2.5],fov:46},hall:{cam:[-1.6,0.7,0.6],look:[-2.4,1.6,-5],fov:50}}},
  {id:'station',ja:'駅前',ground:'#a9bc96',lamps:ST_LAMPS,Set:StationSet,
    palette:{sky:'夕暮れの紫と橙',ground:'石畳の明るい灰',hero:'駅舎の大時計（紺の屋根）',accent:'タクシーの黄',best:'夕方・夜（帰宅・人の流れ）'},
    views:{wide:{cam:[4.5,5.2,10.5],look:[-0.5,0.6,-1.2],fov:44},plaza:{cam:[-2.2,0.85,4.6],look:[0.6,0.9,-1],fov:48},platform:{cam:[-6.5,0.75,-3.6],look:[2,0.6,-5.2],fov:46}}},
  {id:'civic',ja:'病院・役所の通り',ground:'#a9c08e',lamps:CV_LAMPS,Set:CivicSet,
    palette:{sky:'やわらかい曇り空の白青',ground:'明るい歩道の灰',hero:'白い病院と救急車',accent:'イチョウの黄・消防車の赤',best:'くもり・朝（医療・行政・暮らしの制度）'},
    views:{wide:{cam:[8.5,3.0,2.2],look:[-3,0.5,-1.3],fov:46},street:{cam:[6,0.75,0.4],look:[-2,0.8,-0.4],fov:48},hospital:{cam:[-0.3,1.0,0.7],look:[-4.4,1.0,-2.4],fov:50}}},
  {id:'port',ja:'港・工場',ground:'#c4bfb4',lamps:PT_LAMPS,Set:PortSet,
    palette:{sky:'夕方の金色〜昼の青',ground:'岸壁のコンクリ灰と海の青',hero:'青と赤のコンテナクレーン',accent:'色とりどりのコンテナ・紅白の煙突',best:'夕方（物流・産業・サプライチェーン）'},
    views:{wide:{cam:[9.0,4.0,4.0],look:[-1.5,0.5,-2.0],fov:46},quay:{cam:[6.0,0.8,-0.9],look:[-3,1.1,-2.2],fov:50},sea:{cam:[4.5,1.4,-9.5],look:[-1,1.0,0],fov:46}}},
  {id:'country',ja:'田舎・農地',ground:'#93bb68',lamps:CT_LAMPS,Set:CountrySet,
    palette:{sky:'朝の水色',ground:'田んぼの若緑と水に映る空',hero:'段々の田んぼとトラクター',accent:'鳥居の朱・柿のオレンジ',best:'朝（食べ物・人手不足・地方の未来）'},
    views:{wide:{cam:[1.5,4.0,7.5],look:[-1.2,0.4,-2.6],fov:48},road:{cam:[-8.8,0.95,2.9],look:[2,0.5,-0.2],fov:48},shrine:{cam:[4.6,1.2,-1.8],look:[7.6,1.0,-7.6],fov:46}}},
  {id:'snow',ja:'雪山・スキー場',ground:'#eef3f8',lamps:SN_LAMPS,Set:SnowSet,
    palette:{sky:'冬の澄んだ青',ground:'雪の白と青い影',hero:'リフトと雪の斜面',accent:'スキーの人の赤・黄、丸太小屋の茶と灯り',best:'昼〜夕方（冬・気候・遊び・観光）'},
    views:{wide:{cam:[8.0,3.2,8.0],look:[0.5,1.6,-4.5],fov:48},village:{cam:[-1.5,0.9,3.6],look:[-4.5,0.6,-1.5],fov:50},slope:{cam:[3.0,3.4,-11.5],look:[1.5,0.4,0.5],fov:52}}},
  {id:'seaside',ja:'海辺',ground:'#a7c97a',lamps:SD_LAMPS,Set:SeasideSet,
    palette:{sky:'夏の濃い青',ground:'砂浜のベージュと海の水色',hero:'砂浜とパラソルの並び',accent:'パラソルの赤・黄、灯台の赤白',best:'昼（夏休み・観光・海・気候）'},
    views:{wide:{cam:[5.0,3.6,-8.5],look:[-1.5,0.5,0.8],fov:48},beach:{cam:[2.2,0.7,-2.8],look:[-3,0.5,0.6],fov:50},harbor:{cam:[5.4,1.3,-0.4],look:[10.5,0.3,-3.6],fov:50}}},
  {id:'moon',ja:'月面基地',ground:'#9d9990',lamps:MN_LAMPS,Set:MoonSet,space:true,
    palette:{sky:'黒と星・青い地球',ground:'月の砂の灰色',hero:'ドームと着陸ロケット',accent:'ロケットの赤・着陸台の黄・地球の青',best:'いつでも（宇宙・未来・資源）。時間帯は太陽の向きだけ'},
    views:{wide:{cam:[6.5,3.6,8.5],look:[-1,0.8,-2],fov:48},base:{cam:[-3.2,0.9,2.8],look:[0.5,0.8,-3],fov:50},earth:{cam:[3.5,0.6,4.5],look:[-5,3.5,-20],fov:50}}},
  {id:'future',ja:'未来都市',ground:'#a9cf96',lamps:FC_LAMPS,Set:FutureSet,
    palette:{sky:'夕方の桃色〜夜の紺',ground:'白い広場と緑',hero:'ねじれるガラスのタワーと広場のアカツキ',accent:'光の輪の水色・空飛ぶ車の黄と赤',best:'夕方・夜（超知能のあとの暮らし・未来予測）'},
    views:{wide:{cam:[4.2,3.1,10.8],look:[0,2.1,-3.5],fov:50},plaza:{cam:[0.6,1.6,3.6],look:[-0.4,2.2,-1.5],fov:52},sky:{cam:[3.2,1.2,2.4],look:[-1.5,5.0,-9],fov:56}}},
];
export const dioById=(id:string)=>DIORAMAS.find(d=>d.id===id)||DIORAMAS[0];

// 舞台を1つ出す
// 動くカメラ：どの舞台にも view="move"（遠景から2番目の視点へ半分だけ寄りながら回り込む）を自動で足す
const lerp3=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
DIORAMAS.forEach(d=>{if(d.views.move)return;const names=Object.keys(d.views);const W=d.views.wide,B=d.views[names[1]]||W;
  d.views.move={cam:W.cam,look:W.look,fov:W.fov,cam2:lerp3(W.cam,B.cam,0.45),look2:lerp3(W.look,B.look,0.5)};});
export const VIEW_JA:{[k:string]:string}={wide:'遠景',move:'移動',street:'通り',park:'公園',high:'見下ろし',top:'真上寄り',lawn:'芝生',hall:'建物',plaza:'広場',platform:'ホーム',hospital:'病院前',quay:'岸壁',sea:'海から',road:'農道',shrine:'神社',village:'ふもと',slope:'斜面の上',beach:'砂浜',harbor:'漁港',base:'基地',earth:'地球',sky:'空'};
const ease=(k:number)=>k<0?0:k>1?1:k*k*(3-2*k);
// 入口：舞台の名前（id）＋時間帯＋天気＋カメラ（view）で呼ぶ。move のときは dur コマかけてカメラが動く
export const Diorama:React.FC<{id:string,era?:Era,time?:TimeOfDay,weather?:Weather,view?:string,cam?:number[],look?:number[],fov?:number,dur?:number,children?:any}>=({id,era='near',time='day',weather='clear',view='wide',cam,look,fov,dur,children})=>{
  const f=useCurrentFrame();const {durationInFrames}=useVideoConfig();const D=dioById(id);const V=D.views[view]||D.views.wide;const T=TIME_LOOK[time];
  const lamp=T.lamp||weather==='rain'||(weather!=='clear'&&time==='morning');
  const c:DioCtx={f,s:f/30+3,time,weather,glow:Math.max(T.win,weather==='rain'?0.6:weather==='clear'?0:0.3),lamp};
  const k=ease(f/Math.max(1,(dur||durationInFrames)-1));
  const vc=V.cam2?lerp3(V.cam,V.cam2,k):V.cam,vl=V.look2?lerp3(V.look,V.look2!,k):V.look;
  return <DioStage time={time} weather={weather} cam={cam||vc} look={look||vl} fov={fov||V.fov} tag={D.ja+' '+time+' '+weather} ground={D.ground} lights={D.lamps} space={D.space}>
    <EraCtx.Provider value={era}><DensityCtx.Provider value={DENSITY[id]||{pod:0.4,solar:0.3,edge:false}}><D.Set c={c}/>{era==='near'&&NEAR[id]&&React.createElement(NEAR[id],{c})}</DensityCtx.Provider></EraCtx.Provider>{children}
  </DioStage>;};
