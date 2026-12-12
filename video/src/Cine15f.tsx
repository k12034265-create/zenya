// ep15A 全編「超知能が生まれて、最初の1週間」。台本v2の92行。舞台表 06_舞台表.md のとおりに場面を組む
// 主役＝家の鍵、定点＝間取り図の7つの灯り＋右上「AIに渡した鍵 ○/7」。人は TownKit Person／LifeKit Sitter（顔つき）
import React from 'react';
import {AbsoluteFill,Composition,useCurrentFrame,Sequence,Audio,staticFile,getInputProps,Img} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftCam,RBox,ease} from './SoftKit';
import {HouseKey,KeyRing,FloorPlan7,RoboTaxi,PhoneUI,DoorCam,FrontDoor,RecoTV,HomeHelper,ClinicCounter,DeskPhone,HOME,Bed,BED_TOP,Washstand,SuperShelf,ShoeCabinet} from './HomeKit';
import {Fridge,Kitchen,DiningTable,Sofa,SOFA_SEAT,Chair,CHAIR_SEAT,Sitter,PERSON_S,ATM,Hand,StandMirror} from './LifeKit';
import {Person,Crowd,House,Shop,Building,Road,Crosswalk,StreetLamp,TrafficLight,Tree,Pine,Bush,Bench,Bus,Truck,Hospital,TOWN} from './TownKit';
import {RoomShell,Window,Desk,OfficeChair,Bookshelf,DeskLamp,Whiteboard,Plant,DESK_TOP} from './RoomKit';
import {AiNet2} from './AiNet2';
import {TextRoot} from './TextFit';
import {ZSANS,ZSERIF} from './zfonts';
import {SceneLint} from './SceneLint';
import {VehicleLint} from './VehicleLint';
import {SUB15} from './c15lines';
import {DUR15} from './c15dur';

const FPS=30;
const IP=getInputProps() as any;const LINT=!!IP.lint;
const GAP=0.42;const SIL=1.4; // 無音の行（74・89）の長さ
const DUR=DUR15.map((d,i)=>(i===73||i===88)?SIL:d);
const ST:number[]=[];{let t=0.6;DUR.forEach((d,i)=>{ST.push(t);t+=d+GAP+((i===5||i===7||i===18||i===27||i===38||i===47||i===55||i===65||i===78||i===84)?0.5:0);});}
const END=ST[91]+DUR[91]+2.0;
export const C15F_DUR=Math.ceil(END*FPS);
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const BLUE='#2f6fbd',RED='#d2453d',GRAY='#6b7078',INK='#2a2f36',WHITE_TAG='#4a5560';
const P=PERSON_S;
// あなた・家族の見た目（全場面で同じ）
const YOU={cloth:'#2f4a6e',pants:'#3b4252',hair:TOWN.HAIR[0],hairStyle:'short' as any};
const PARTNER={cloth:'#c46a5a',pants:'#d8c8b0',hair:TOWN.HAIR[1],hairStyle:'bob' as any,skirt:'#7a6a9a'};
const KID1={cloth:'#f2c14e',kid:true,hairStyle:'twin' as any,hair:TOWN.HAIR[0]};
const KID2={cloth:'#5fb36f',kid:true,hairStyle:'short' as any,hair:TOWN.HAIR[2]};

// ---------- 舞台（ライトと床と空） ----------
export const Stage:React.FC<{night?:boolean,eve?:boolean,floor?:string,children?:any}>=({night,eve,floor,children})=>{
  const sky=night?'#1d2742':eve?'#f0c9a8':SOFT.SKY;
  return <group>
    <color attach="background" args={[sky]}/>
    <fog attach="fog" args={[sky,14,40]}/>
    <hemisphereLight args={[night?'#9fb4e8':eve?'#ffd9b8':'#fff6ea',night?'#3a3550':'#b89c7c',night?0.75:1.35]}/>
    <directionalLight position={eve?[-6,4,5]:[5,9,6]} intensity={night?0.45:eve?1.3:1.6} color={eve?'#ffc896':'#ffffff'}/>
    <mesh rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[60,60]}/><meshStandardMaterial color={floor??(night?'#4a4f60':SOFT.FLOOR)} roughness={1}/></mesh>
    {children}
  </group>;};
// 窓の明かり（夜の家）：家の前に色の板
const Glow:React.FC<{at:number[],c:string,w?:number,h?:number}>=({at,c,w=0.22,h=0.2})=><mesh position={at as any}><planeGeometry args={[w,h]}/><meshBasicMaterial color={c} toneMapped={false}/></mesh>;

// ---------- カメラ：場面の頭から終わりまで、a→b へゆっくり。mid があれば2段 ----------
type Cam={a:number[][],b:number[][],fov?:number,k0?:number};
export const camAt=(c:Cam,k:number)=>{const e=ease(clamp(k));return {pos:mix(c.a[0],c.b[0],e),look:mix(c.a[1],c.b[1],e)};};

// ---------- 場面 ----------
export type Ctx={L:number,D:number,t:number,lt:(i:number)=>number,li:number};
type Scene={a:number,b:number,night?:boolean,eve?:boolean,floor?:string,cam?:Cam,fov?:number,draw:(c:Ctx)=>any,camf?:(c:Ctx)=>{pos:number[],look:number[],fov?:number}};

// 部屋の中のあなた（立つ）
const You:React.FC<{at:number[],rotY?:number,walk?:number,wave?:number,face?:any}>=({at,rotY=0,walk=0,wave=0,face})=><Person at={at} rotY={rotY} s={P} walk={walk} wave={wave} face={face} {...YOU}/>;
const YouSit:React.FC<{at:number[],rotY?:number,arm?:number,face?:any}>=({at,rotY=0,arm=0,face})=><Sitter at={at} rotY={rotY} arm={arm} face={face} {...YOU}/>;

// 住宅街（町の大きさ）
const Street:React.FC<{t:number,kids?:boolean}>=({t,kids})=><>
  <Road len={16} w={1.4} at={[0,0,0.9]}/>
  {[-5.4,-3.6,-1.8,0,1.8,3.6,5.4].map((x,i)=><House key={i} at={[x,0,-0.7]} roof={TOWN.ROOF[i%TOWN.ROOF.length]} wall={TOWN.WALL[i%TOWN.WALL.length]}/>)}
  {[-4.5,-0.9,2.7,6.3].map((x,i)=><Tree key={i} at={[x,0,0.05]} s={0.8} seed={i}/>)}
  {kids&&<><Person at={[-2.4+t*0.25,0,1.75]} rotY={Math.PI/2} kid walk={t*6} cloth="#f2c14e" hairStyle="twin" bag/><Person at={[-2.85+t*0.25,0,1.85]} rotY={Math.PI/2} kid walk={t*6+1} cloth="#5fb36f" bag/></>}
</>;

export const SCENES:Scene[]=[
 // 1 朝の住宅街→鍵
 {a:1,b:1,draw:({L})=>L<3.0?<><Street t={L} kids/><Person at={[0.15,0,0.05]} rotY={0} {...YOU} wave={clamp((L-1)/0.6)}/></>
   :<><HouseKey at={[-0.75,0,0.1]} s={1.4} rotY={0.3}/><KeyRing at={[-0.2,0,0]} n={7} ai={0}/><FloorPlan7 at={[2.6,0,-0.2]} on={clamp((L-4.0)/2)}/></>,
  camf:({L})=>L<3.0?{pos:mix([2.2,1.4,4.4],[0.6,0.7,2.2],ease(L/3)),look:[0,0.35,0],fov:36}:{pos:mix([-0.4,0.9,1.5],[0.3,3.6,3.3],ease(clamp((L-3.6)/2.4))),look:mix([-0.5,0.02,0.05],[0.3,0,0.1],ease(clamp((L-3.6)/2.4))),fov:36}},
 // 2 台所／夜の交差点／玄関
 {a:2,b:2,draw:({L})=>{const i=Math.min(2,Math.floor(L/2.4));const l=L-i*2.4;
   if(i===0)return <><RoomShell w={6} d={5} h={2.6} lights={false}/><Kitchen at={[-0.8,0,-2.2]} w={2.2}/><Fridge at={[0.9,0,-2.15]} open={ease(clamp((l-0.3)/1.2))}/><You at={[0.6,0,-0.9]} rotY={Math.PI*0.85}/></>;
   if(i===1)return <><Road len={14} at={[0,0,0]}/><Crosswalk at={[0,0,0]} rotY={Math.PI/2}/><TrafficLight at={[1.0,0,-0.95]} state={2}/><StreetLamp at={[-1.6,0,-0.95]} on/><Building at={[-2.6,0,-2.4]} lit={0.6}/><Building at={[2.4,0,-2.6]} lit={0.5} h={2.4}/>
     <RoboTaxi at={[-2.2+l*1.1,0,0.3]} rotY={0} spin={l*3} dist={l*3}/><Person at={[1.2,0,-0.9]} rotY={-0.4}/></>;
   return <><RBox w={6} h={2.8} d={0.15} at={[0,0,-0.6]} color={HOME.WALL}/><FrontDoor at={[0,0,-0.52]}/><DoorCam at={[0.75,0,-0.52]} seen={clamp((l-0.6)/0.8)}/><Person at={[0.2,0,0.7]} rotY={Math.PI} s={P} cloth="#c07a3a" bag/></>;},
  camf:({L})=>{const i=Math.min(2,Math.floor(L/2.4));const l=L-i*2.4;
   if(i===0)return {pos:[2.2-0.2*l,1.6,2.4-0.2*l],look:[0.4,1.0,-2.0],fov:40};
   if(i===1)return {pos:[2.6,1.1,3.0-0.2*l],look:[-0.3,0.3,0],fov:38};
   return {pos:[1.2-0.15*l,1.5,3.4-0.2*l],look:[0.3,1.2,-0.5],fov:38};}},
 // 3 年末の商店街
 {a:3,b:3,eve:true,draw:({L,t})=><>
   <Road len={14} w={1.2} at={[0,0,0]} rotY={Math.PI/2}/>
   {[-3,-1.4,0.2,1.8].map((z,i)=><group key={i}><Shop at={[-1.5,0,z]} rotY={Math.PI/2} color={['#d9584a','#4f86c6','#5fb36f','#f2c14e'][i]}/><Shop at={[1.5,0,z+0.5]} rotY={-Math.PI/2} color={['#9a6fc0','#e88a3c','#d9584a','#4f86c6'][i]}/></group>)}
   {[-2.2,-0.2,1.8].map((z,i)=><StreetLamp key={i} at={[-0.78,0,z]} on h={1.2}/>)}
   <Pine at={[0.75,0,-1.0]} s={0.9}/>{[[0.6,0.5,-1.0,'#d9423b'],[0.9,0.7,-0.95,'#f2c14e'],[0.75,0.95,-0.9,'#4f86c6'],[0.68,0.3,-0.85,'#f2c14e']].map((b,i)=><mesh key={i} position={[b[0] as number,b[1] as number,b[2] as number]}><sphereGeometry args={[0.04,12,8]}/><meshStandardMaterial color={b[3] as string} emissive={b[3] as string} emissiveIntensity={0.5}/></mesh>)}
   <Crowd n={12} cols={3} gap={0.3} at={[-0.15,0,1.7]} rotY={Math.PI} go={0.17} t={t} seed={3}/>
  </>,cam:{a:[[0.3,1.0,4.6],[0,0.5,-1]],b:[[0.2,0.8,3.2],[0,0.45,-1.2]]},fov:40},
 // 4 バス停
 {a:4,b:4,draw:({L})=><>
   <Road len={14} at={[0,0,0.8]}/><Bench at={[0,0,-0.35]}/><RBox w={0.05} h={1.0} d={0.05} at={[0.7,0,-0.2]} color="#7a8492"/><RBox w={0.34} h={0.2} d={0.03} at={[0.7,0.8,-0.18]} color="#4f86c6"/>
   <Person at={[-0.3,0,-0.05]} rotY={0.15} cloth="#c46a5a" hairStyle="long" skirt="#3b4252" face="flat"/><Person at={[0.2,0,0.0]} rotY={-0.1} {...YOU} face="flat"/><Person at={[0.55,0,-0.1]} rotY={-0.3} old/>
   <Bus at={[-4+L*1.2,0,1.1]} rotY={0} dist={L}/><Building at={[-1.8,0,-2.4]} h={2.6}/><Building at={[1.8,0,-2.6]} h={3.0}/><Tree at={[-1.2,0,-0.7]} s={0.8}/>
  </>,cam:{a:[[0.9,0.75,2.4],[0.05,0.45,0]],b:[[0.35,0.62,1.3],[0.15,0.5,0]]},fov:36},
 // 5〜8 間取り図（定点）
 {a:5,b:8,draw:({L,li})=>{const on=li===4?clamp(L/6):1;const lit=Math.min(7,Math.floor(on*7.01));const st=[0,1,2,3,4,5,6].map(i=>i<lit?0:2);if(L>6.5||li>4)st[6]=2;return <FloorPlan7 st={st}/>;},
  camf:({L})=>{const a=-0.15+L*0.025;return {pos:[Math.sin(a)*4.3,3.3,Math.cos(a)*4.3+0.6],look:[0,0,0.1],fov:36};}},
 // 9 寝室
 {a:9,b:11,draw:(c)=><Bedroom c={c} sit={c.li===8?clamp((c.lt(8)-2.5)/1.5):1}/>,
  camf:({li,lt})=>li===8?{pos:mix([2.8,2.2,2.8],[1.9,1.6,1.6],ease(lt(8)/7)),look:[-0.1,0.6,-1.2],fov:40}:li===9?{pos:mix([1.9,1.6,1.6],[1.6,1.3,0.6],ease(lt(9)/14)),look:[0.7,0.8,-1.6],fov:40}:{pos:mix([1.1,1.1,0.3],[1.6,1.5,0.9],ease(lt(10)/9)),look:[0.6,0.6,-1.6],fov:38}},
 // 12〜14 会社の席
 {a:12,b:14,floor:'#e6e2da',draw:({t})=><>
   <RoomShell w={8} d={6} h={2.7} floor="tile"/>
   <Window at={[-1.8,0,-3]} w={1.6}/><Window at={[1.2,0,-3]} w={1.6}/>
   <Whiteboard at={[2.8,1.0,-2.95]}/>
   {[[-1.4,-0.6],[0.6,-0.6],[-1.4,1.0],[0.6,1.0]].map(([x,z],i)=><group key={i}><Desk at={[x,0,z]} w={1.4}/><OfficeChair at={[x,0,z+0.65]} rotY={Math.PI}/>
     {i===1?<YouSit at={[x,CHAIR_SEAT,z+0.62]} rotY={Math.PI} arm={1} face="flat"/>:<Sitter at={[x,CHAIR_SEAT,z+0.62]} rotY={Math.PI} arm={1} cloth={TOWN.CLOTH[(i*3+2)%TOWN.CLOTH.length]} hairStyle={i===2?'bob':i===0?'pony':'short'} skirt={i===2?'#4a5560':undefined} hair={TOWN.HAIR[i%3]}/>}
     <PhoneUI at={[x+0.4,DESK_TOP,z-0.1]} s={0.6} ui="chat"/></group>)}
   <Plant at={[3.2,0,-2.3]} s={1.2}/>
  </>,cam:{a:[[-2.8,2.2,4.2],[0.2,0.8,-0.5]],b:[[1.8,1.8,3.4],[0.3,0.9,-0.4]]},fov:42},
 // 15〜19 寝室に戻る
 {a:15,b:19,draw:(c)=><Bedroom c={c} sit={1} ai={c.li>=14} ring={c.li>=16} press={c.li===15&&c.lt(15)>2.6&&c.lt(15)<3.2?1:0} ui={c.li>=14&&c.li<16?'chat':'approve'}/>,
  camf:({li,lt})=>li<=15?{pos:mix([1.9,1.2,-0.3],[1.6,1.0,-1.0],ease((lt(14)+(li===15?DUR[14]:0))/16)),look:[0.9,0.62,-1.8],fov:32}:li===16?{pos:mix([1.6,1.0,-1.0],[1.7,1.3,-0.6],ease(lt(16)/7)),look:[0.8,0.6,-1.7],fov:34}:{pos:mix([1.7,1.3,-0.6],[2.2,1.6,1.4],ease((lt(17)+(li===18?DUR[17]:0))/14)),look:[0.2,0.6,-1.4],fov:38}},
 // 20〜23 台所
 {a:20,b:23,draw:({li,lt})=><>
   <RoomShell w={6} d={5} h={2.6}/><Window at={[2.2,0,-2.5]} w={1.2}/>
   <Kitchen at={[-0.9,0,-2.2]} w={2.2}/><Fridge at={[0.9,0,-2.15]} open={li===19?ease(clamp((lt(19)-1)/1.5)):0.15}/>
   <DiningTable at={[0.3,0,0.6]} chairs={4}/>
   <You at={[0.45,0,-0.45]} rotY={2.9}/>
   {li>=20&&<PhoneUI at={[0.6,0.72,0.5]} s={0.7} ui="chat"/>}
  </>,camf:({li,lt})=>li===19?{pos:mix([2.4,1.7,2.4],[1.8,1.5,0.6],ease(lt(19)/8)),look:[0.7,1.0,-1.8],fov:38}:{pos:mix([1.8,1.5,0.6],[-1.6,1.8,2.2],ease((lt(20)+(li>=21?DUR[20]:0)+(li>=22?DUR[21]:0))/36)),look:[0.3,0.8,-0.8],fov:40}},
 // 24〜26 玄関前に宅配
 {a:24,b:26,draw:({t,li,lt})=><>
   <Road len={14} at={[0,0,1.2]}/><House at={[0,0,-0.6]} w={1.6}/><House at={[-2.2,0,-0.6]} roof={TOWN.ROOF[1]}/><House at={[2.2,0,-0.6]} roof={TOWN.ROOF[2]} wall={TOWN.WALL[2]}/>
   <Truck at={[-1.8,0,1.15]} rotY={0}/>
   <Person at={[mix([-0.9],[0.55],ease(clamp(lt(23)/5)))[0],0,0.35]} rotY={li===23&&lt(23)<5?Math.PI/2:Math.PI*0.9} walk={li===23&&lt(23)<5?(mix([-0.9],[0.55],ease(clamp(lt(23)/5)))[0]+0.9)*15:0} cloth="#c07a3a" pants="#5a4a3a" bag/>
   {[0,1,2].map(i=>li>=23&&(lt(23)>3+i*1.2||li>23)?<RBox key={i} w={0.16} h={0.12} d={0.14} at={[-0.25+i*0.18,0,0.1]} color="#c9a274"/>:null)}
   <Person at={[0.05,0,0.12]} {...YOU} wave={li===24?clamp(lt(24)/0.5)*clamp((5-lt(24))/0.5):0}/>
   <Tree at={[1.2,0,0.2]} s={0.7}/><Bush at={[-0.9,0,0.0]} s={0.6}/>
  </>,cam:{a:[[1.8,1.1,3.6],[0,0.35,0]],b:[[-0.6,0.8,2.2],[0,0.3,0]]},fov:38},
 // 27〜28 スーパー
 {a:27,b:28,floor:'#e6e2da',draw:({t})=><>
   <RoomShell w={9} d={7} h={3} floor="tile"/>
   {[-2.4,-0.1].map((z,i)=><group key={i}><SuperShelf at={[-1.2,0,z]} rotY={Math.PI/2} w={2.2} seed={i} hi={i===0?7:-1}/><SuperShelf at={[1.2,0,z]} rotY={-Math.PI/2} w={2.2} seed={i+3}/></group>)}
   <Person at={[0.25,0,-0.6]} s={P} rotY={-0.6} cloth="#5fb36f" hairStyle="bob" skirt="#f2c14e" walk={0}/><Person at={[-0.3,0,-2.0]} s={P} rotY={-Math.PI/2} cloth="#c46a5a" walk={0}/><Person at={[0.2,0,-3.0]} s={P} rotY={0.2} old/>
  </>,cam:{a:[[0.3,1.6,2.8],[0,1.0,-1.6]],b:[[0.2,1.4,1.2],[-0.8,0.9,-1.4]]},fov:42},
 // 29 夜の交差点（水曜）
 {a:29,b:29,night:true,floor:'#3a3f50',draw:({L})=><>
   <Road len={16} at={[0,0,0]}/><Road len={16} at={[0,0.006,0]} rotY={Math.PI/2}/><Crosswalk at={[1.0,0,0]} rotY={Math.PI/2}/>
   <TrafficLight at={[1.1,0,-0.95]} state={0}/>{[-2,2].map(x=><StreetLamp key={x} at={[x,0,-0.95]} on/>)}
   {[-3,3].map((x,i)=><Building key={i} at={[x,0,-2.4]} lit={0.7} h={2.8}/>)}<Building at={[-3,0,2.6]} lit={0.6}/>
   <RoboTaxi at={[-4+L*1.4,0,0.32]} rotY={0} spin={L*3} dist={L*4}/>
   <Person at={[1.5,0,-0.95]} rotY={-0.5}/><Person at={[1.8,0,-1.05]} rotY={-0.7} hairStyle="long" cloth="#c46a5a"/>
   {[-2,2].map(x=><Glow key={x} at={[x,0.02,-0.6]} c="#ffe8b0" w={0.8} h={0.01}/>)}
  </>,cam:{a:[[-1.5,0.7,2.4],[-0.5,0.35,0]],b:[[1.6,0.8,2.2],[1.0,0.35,0]]},fov:36},
 // 30〜33 クイズ（明るい台に車）
 {a:30,b:33,draw:({t})=><><RoboTaxi rotY={t*0.25} spin={t*2}/><RBox w={2.2} h={0.03} d={1.6} r={0.3} at={[0,0,0]} color="#efe6d6"/></>,
  cam:{a:[[1.9,1.1,2.6],[0,0.35,0]],b:[[1.5,0.9,2.0],[0,0.35,0]]},fov:34},
 // 34〜35 東京の大通り
 {a:34,b:35,draw:({t})=><>
   <Road len={18} w={1.8} at={[0,0,0]}/>
   {[-6,-4,-2,0,2,4,6].map((x,i)=><group key={i}><Building at={[x,0,-2.2]} h={2.6+((i*37)%5)*0.5} lit={0.3}/><Building at={[x+1,0,2.4]} h={2.2+((i*23)%4)*0.6} lit={0.3} rotY={Math.PI}/></group>)}
   <RoboTaxi at={[-5+t%10*1.0,0,0.45]} rotY={0} spin={t*3}/><RoboTaxi at={[5-(t+4)%10*1.0,0,-0.45]} rotY={Math.PI} spin={t*3}/>
   <Crowd n={10} cols={10} gap={0.45} at={[0,0,-1.25]} go={0} t={t} seed={5}/><Crowd n={8} cols={8} gap={0.5} at={[0.5,0,1.3]} rotY={Math.PI} go={0} t={t} seed={8}/>
  </>,cam:{a:[[3.4,1.4,3.2],[0,0.4,0]],b:[[-1.2,1.0,2.6],[-0.5,0.4,0]]},fov:40},
 // 36〜39 家の前にロボタクシー、あなたが乗る
 {a:36,b:39,eve:true,draw:({li,lt})=>{const k=li===35?clamp(lt(35)/6):1;return <>
   <Road len={14} at={[0,0,1.2]}/><House at={[0,0,-0.6]} w={1.6}/><House at={[-2.2,0,-0.6]} roof={TOWN.ROOF[1]}/><House at={[2.2,0,-0.6]} roof={TOWN.ROOF[2]}/>
   <RoboTaxi at={[0.4,0,1.1]} rotY={0} spin={lt(35)}/>
   <Person at={[mix([0],[0.25],k)[0],0,mix([0.2],[0.75],k)[0]]} rotY={0.43} walk={li===35&&k<1?k*0.6*15:0} {...YOU} bag/>
   <Tree at={[1.3,0,0.25]} s={0.7}/>
  </>;},cam:{a:[[-1.8,1.0,3.2],[0.2,0.35,0.6]],b:[[1.9,0.9,2.8],[0.3,0.35,0.8]]},fov:38},
 // 40 書斎
 {a:40,b:40,night:true,floor:'#5a5048',draw:(c)=><Study c={c} ring/>,cam:{a:[[2.2,1.7,2.6],[-0.2,0.9,-1.4]],b:[[1.3,1.3,1.2],[-0.2,0.85,-1.5]]},fov:38},
 // 41〜43 書斎（事実のカード）
 {a:41,b:43,night:true,floor:'#5a5048',draw:(c)=><Study c={c}/>,cam:{a:[[-1.6,1.6,2.0],[0,0.9,-1.4]],b:[[-0.6,1.9,2.6],[0,0.9,-1.4]]},fov:40},
 // 44〜46 銀行
 {a:44,b:46,floor:'#e6e2da',draw:({t})=><>
   <RoomShell w={8} d={6} h={2.8} floor="tile"/>
   <RBox w={3.6} h={1.0} d={0.6} at={[-1.0,0,-1.6]} color="#d9cdb8"/><RBox w={3.7} h={0.04} d={0.66} at={[-1.0,1.0,-1.6]} color="#f6f2e8"/>
   <Person at={[-1.6,0,-2.3]} s={P} cloth="#3b4252" hairStyle="bun" face="smile"/><Person at={[-0.3,0,-2.3]} s={P} cloth="#3b4252"/>
   <ATM at={[2.2,0,-2.6]}/><ATM at={[3.0,0,-2.6]}/>
   <You at={[-1.5,0,-0.7]} rotY={Math.PI}/><Person at={[1.0,0,0.4]} s={P} rotY={Math.PI*0.9} old/><Person at={[1.6,0,0.8]} s={P} rotY={Math.PI} hairStyle="pony" cloth="#5fb36f"/>
   <Plant at={[-3.4,0,-2.4]} s={1.2}/>
  </>,cam:{a:[[2.6,1.8,3.6],[-0.6,1.0,-1.6]],b:[[0.2,1.5,2.0],[-1.3,1.1,-1.6]]},fov:40},
 // 47〜48 書斎（4本の鍵）
 {a:47,b:48,night:true,floor:'#5a5048',draw:(c)=><Study c={c} keys={4}/>,cam:{a:[[0.6,1.6,0.4],[-0.2,DESK_TOP,-1.4]],b:[[-0.5,1.5,0.6],[-0.2,DESK_TOP,-1.4]]},fov:34},
 // 49〜51 居間
 {a:49,b:51,night:true,floor:'#5a5048',draw:(c)=><Living c={c} n={1}/>,cam:{a:[[2.6,1.6,3.0],[0,0.9,-1.0]],b:[[-1.4,1.4,-1.5],[0,0.8,0.8]]},fov:42},
 // 52〜53 夜の住宅街（窓ごとに違うテレビの色）
 {a:52,b:53,night:true,floor:'#3a3f50',draw:({t})=><>
   <Road len={16} at={[0,0,1.0]}/>
   {[-5.4,-3.6,-1.8,0,1.8,3.6,5.4].map((x,i)=><group key={i}><House at={[x,0,-0.6]} roof={TOWN.ROOF[i%TOWN.ROOF.length]} wall={TOWN.WALL[i%TOWN.WALL.length]}/>
     <Glow at={[x-0.33,0.46,-0.6+0.556]} c={['#6fa8e8','#e88a3c','#5fb36f','#d9584a','#9a6fc0','#f2c14e','#4fc6c0'][i]}/></group>)}
   {[-2,2].map(x=><StreetLamp key={x} at={[x,0,0.2]} on/>)}
  </>,cam:{a:[[-4,1.3,3.6],[-3,0.4,-0.6]],b:[[4,1.3,3.6],[3,0.4,-0.6]]},fov:38},
 // 54〜56 居間に家族4人
 {a:54,b:56,night:true,floor:'#5a5048',draw:(c)=><Living c={c} n={4}/>,cam:{a:[[1.3,1.4,-1.6],[0,0.85,0.8]],b:[[-1.3,1.3,-1.6],[0,0.85,0.8]]},fov:44},
 // 57 洗面所
 {a:57,b:57,draw:({lt})=><>
   <RoomShell w={4} d={3.5} h={2.5} floor="tile"/>
   <Washstand at={[-0.3,0,-1.5]}/><Window at={[1.2,0,-1.75]} w={0.8} h={0.8} sill={1.2}/>
   <You at={[-0.3,0,-0.75]} rotY={Math.PI*0.6} face="flat"/>
   <PhoneUI at={[0.1,0.82,-1.45]} s={0.6} ui="approve"/>
  </>,cam:{a:[[1.5,1.55,-0.1],[-0.3,1.2,-1.1]],b:[[1.1,1.5,-0.5],[-0.3,1.2,-1.1]]},fov:40},
 // 58〜61 病院の外観
 {a:58,b:61,draw:({t})=><>
   <Hospital at={[0,0,-1.2]}/><Road len={14} at={[0,0,0.9]}/>
   {[-2.2,2.2].map((x,i)=><Tree key={i} at={[x,0,-0.6]} s={0.9} seed={i}/>)}
   <Crowd n={5} cols={5} gap={0.5} at={[-0.4,0,0.1]} go={0} t={t} seed={12}/>
  </>,cam:{a:[[2.8,1.0,4.2],[0,0.9,-1.2]],b:[[-2.0,0.8,3.6],[0,1.0,-1.2]]},fov:40},
 // 62〜63 受付と診察室
 {a:62,b:63,floor:'#e6e2da',draw:({li})=><>
   <RoomShell w={8} d={6} h={2.7} floor="tile"/>
   <ClinicCounter at={[-1.6,0,-2.0]}/><Person at={[-1.6,0,-2.6]} s={P} cloth="#f6f4ef" hairStyle="bob" skirt="#f6f4ef"/>
   {li<62&&<>{[0,1,2].map(i=><group key={i}><Chair at={[0.6+i*0.7,0,0.4]} rotY={Math.PI}/></group>)}
   <Sitter at={[0.6,CHAIR_SEAT,0.4]} rotY={Math.PI} hair={TOWN.HAIR[3]} cloth="#8a7a6a"/><Sitter at={[2.0,CHAIR_SEAT,0.4]} rotY={Math.PI} hairStyle="long" cloth="#9a6fc0" skirt="#3b4252"/></>}
   {li>=62?<><Desk at={[2.2,0,-1.8]} w={1.2}/><PhoneUI at={[2.2,DESK_TOP,-2.0]} s={1.2} ui="chat"/><Person at={[2.9,0,-1.9]} s={P} rotY={-Math.PI/2} cloth="#ffffff" glasses face="smile"/><YouSit at={[1.5,CHAIR_SEAT,-1.6]} rotY={Math.PI/2}/><Chair at={[1.5,0,-1.6]} rotY={Math.PI/2}/></>:<YouSit at={[1.3,CHAIR_SEAT,0.4]} rotY={Math.PI}/>}
  </>,camf:({li,lt})=>li===61?{pos:mix([3.4,1.8,3.4],[1.8,1.5,2.4],ease(lt(61)/8)),look:[-0.4,1.0,-1.2],fov:40}:{pos:mix([2.0,1.6,1.4],[2.2,1.5,0.8],ease(lt(62)/7)),look:[2.2,0.95,-1.8],fov:40}},
 // 64〜66 洗面所→暗く
 {a:64,b:66,draw:({li,lt})=><>
   <RoomShell w={4} d={3.5} h={2.5} floor="tile"/><Washstand at={[-0.3,0,-1.5]}/><Window at={[1.2,0,-1.75]} w={0.8} h={0.8} sill={1.2}/>
   <You at={[-0.3,0,-0.75]} rotY={Math.PI*0.75} face="flat"/>
  </>,cam:{a:[[0.9,1.5,0.6],[-0.3,1.3,-1.0]],b:[[0.4,1.55,0.2],[-0.3,1.35,-0.9]]},fov:36},
 // 67 夕方の玄関前（近づく人影）
 {a:67,b:69,eve:true,draw:({li,lt})=>{const k=li===66?clamp(lt(66)/6):1;return <>
   <RBox w={7} h={2.9} d={0.15} at={[0,0,-0.6]} color={HOME.WALL}/><FrontDoor at={[0,0,-0.52]}/><DoorCam at={[0.75,0,-0.52]} seen={li>=67?1:clamp((lt(66)-4)/1)}/>
   <Plant at={[-1.1,0,-0.2]} s={1.1}/>
   <Person at={[mix([-2.6],[-0.2],k)[0],0,mix([2.2],[0.7],k)[0]]} rotY={2.13+(Math.PI-2.13)*clamp((k-0.9)*10)} walk={k<1?k*2.83*15/P:0} s={P} old hairStyle="bun" cloth="#9a6a7a" skirt="#5a4a5a" face="happy"/>
  </>;},camf:({li,lt})=>li===66?{pos:mix([2.4,1.5,3.6],[1.2,1.4,2.4],ease(lt(66)/8)),look:[0,1.1,-0.4],fov:40}:{pos:mix([1.1,1.3,1.4],[0.9,1.15,0.8],ease((lt(67)+(li===68?DUR[67]:0))/22)),look:[0.7,1.05,-0.5],fov:30}},
 // 70〜71 居間に家庭用ロボ
 {a:70,b:71,draw:(c)=><><Living c={c} n={1} day/><HomeHelper at={[1.6,0,-0.4]} rotY={-0.6} reach={0.6+0.2*Math.sin(c.t)}/></>,cam:{a:[[2.8,1.6,2.6],[0.6,0.9,-0.6]],b:[[0.4,1.4,2.8],[0.9,0.9,-0.6]]},fov:40},
 // 72〜73 玄関前に3人
 {a:72,b:73,eve:true,draw:({t})=><>
   <RBox w={7} h={2.9} d={0.15} at={[0,0,-0.6]} color={HOME.WALL}/><FrontDoor at={[0,0,-0.52]}/><DoorCam at={[0.75,0,-0.52]} seen={1}/>
   <Person at={[-0.1,0,0.5]} rotY={Math.PI} s={P} cloth="#c07a3a" pants="#5a4a3a" bag/>
   <Person at={[-1.0,0,1.2]} rotY={Math.PI*0.9} s={P} old hairStyle="bun" cloth="#9a6a7a" skirt="#5a4a5a"/>
   <Person at={[-1.9,0,1.9]} rotY={Math.PI*0.85} s={P} cloth="#5fb36f" hairStyle="short" hair={TOWN.HAIR[2]}/>
  </>,cam:{a:[[2.6,1.6,3.4],[-0.6,1.0,0.6]],b:[[1.6,1.4,2.6],[-0.6,1.0,0.6]]},fov:40},
 // 74〜79 玄関の内側（錠7つ→引き出しの鍵）
 {a:74,b:79,draw:({li,lt})=>{const ai=li<74?6:7;const dr=li>=76?ease(clamp((lt(76)-1)/1.5)):0;const lift=li>=77?ease(clamp((lt(77)-0.5)/2)):0;return <>
   <RoomShell w={5} d={4} h={2.6} wall="#efe4d2"/>
   <FrontDoor at={[0,0,-2.0]} n={7} ai={li>=74?ai:6}/><ShoeCabinet at={[1.3,0,-1.8]} drawer={dr}>{lift<0.05&&<HouseKey at={[0,0,0]} s={0.9} rotY={0.4}/>}</ShoeCabinet>
   {lift>=0.05&&<HouseKey at={[mix([1.3],[0.75],lift)[0],mix([0.9],[1.25],lift)[0],mix([-1.5],[-0.8],lift)[0]]} s={1.0} rotY={0.4+lift*0.6}/>}
   <You at={[-0.7,0,-0.8]} rotY={Math.PI*0.75} face={li>=78?'smile':'flat'}/>
  </>;},camf:({li,lt})=>li<=75?{pos:mix([1.6,1.6,1.8],[0.6,1.3,0.6],ease(((li-73)*3+Math.min(3,lt(li)))/9)),look:[0,1.1,-2.0],fov:38}:{pos:mix([2.4,1.5,0.4],[1.6,1.4,0.2],ease(((li-76)*4+Math.min(4,lt(li)))/12)),look:[1.0,1.0,-1.5],fov:36}},
 // 80〜85 町の俯瞰（反論）
 {a:80,b:85,draw:({t})=><>
   {[-1,1].map(z=><Road key={z} len={18} at={[0,0,z*1.8]}/>)}<Road len={10} at={[0,0.006,0]} rotY={Math.PI/2}/>
   {[-6,-4.2,-2.4,2.4,4.2,6].map((x,i)=>[-3.2,0,3.2].map((z,j)=><House key={i+'_'+j} at={[x,0,z-0.4]} roof={TOWN.ROOF[(i+j)%TOWN.ROOF.length]} wall={TOWN.WALL[(i*2+j)%TOWN.WALL.length]}/>))}
   {[-5,-1.5,1.5,5].map((x,i)=><Tree key={i} at={[x,0,1.0]} s={0.8} seed={i}/>)}
   <RoboTaxi at={[-8+(t*1.2)%16,0,1.95]} rotY={0} spin={t*3}/><RoboTaxi at={[8-(t*1.0+6)%16,0,-1.65]} rotY={Math.PI} spin={t*3}/>
   <Crowd n={6} cols={6} gap={0.6} at={[-1,0,0.7]} go={0} t={t} seed={4}/>
  </>,camf:({t,L})=>{const a=0.5+L*0.012;return {pos:[Math.sin(a)*8.5,5.2,Math.cos(a)*8.5],look:[0,0,0],fov:40};}},
 // 86〜88 冒頭の鍵に戻る→手
 {a:86,b:88,draw:({li,lt})=><><HouseKey at={[-0.25,0,0.1]} s={1.6} rotY={0.3+(li===87?ease(clamp(lt(87)/2))*0.9:li>87?0.9:0)}/>{li>=87&&<Hand at={[-0.95,0.06,0.15]} rot={[-Math.PI/2,0,-Math.PI/2+0.3]} s={1.6} sleeve="#2f4a6e" point={false}/>}</>,
  cam:{a:[[0.8,1.1,1.6],[-0.3,0.02,0.05]],b:[[0.1,0.9,1.2],[-0.3,0.02,0.05]]},fov:34},
 // 89〜92 間取り図に戻り、灯りが消える
 {a:89,b:92,draw:({li,lt})=>{const st=[1,1,1,1,1,1,1];const off=li===91?clamp((lt(91)-1.5)/2):0;return <FloorPlan7 st={st} on={1-off}/>;},
  camf:({L})=>{const a=0.25-L*0.01;return {pos:[Math.sin(a)*4.6,3.6,Math.cos(a)*4.6+0.6],look:[0,0,0.1],fov:36};}},
];

// ---------- 部屋の組み合わせ ----------
const Bedroom:React.FC<{c:Ctx,sit:number,ai?:boolean,ring?:boolean,press?:number,ui?:string}>=({c,sit,ai,ring,press=0,ui='approve'})=><>
  <RoomShell w={5} d={4.4} h={2.6} wall="#f0e6d8"/>
  <Window at={[-1.6,0,-2.2]} w={1.2} h={1.1}/>
  <Bed at={[-0.3,0,-1.1]} fold={sit}/>
  <RBox w={0.5} h={0.5} d={0.42} r={0.03} at={[0.85,0,-1.9]} color="#d9b98a"/>
  <RBox w={0.17} h={0.11} d={0.07} r={0.03} at={[0.72,0.5,-2.0]} color="#c4373d"/>
  <PhoneUI ui={ui as any} at={[0.95,0.5,-1.85]} s={1} press={press}/>
  {sit<0.5?<group position={[-0.3,BED_TOP+0.13,-0.25]} rotation={[-Math.PI/2,0,0]}><Person s={P*0.98} {...YOU} face="flat"/></group>:null}
  {sit>=0.5&&<YouSit at={[0.45,BED_TOP,-1.25]} rotY={Math.PI/2*0.6} arm={c.li>=14?1:0} face={c.li>=17?'smile':'flat'}/>}
  {ai&&<AiNet2 f={Math.round(c.t*FPS)} p={[0.95,1.0,-1.85]} s={0.2} power={0.55}/>}
  {ring&&<KeyRing at={[0.7,0.5,-1.72]} s={0.3} n={7} ai={1}/>}
  <Plant at={[1.9,0,-1.9]} s={1.0}/>
</>;
// 寝ているあなた：立ち姿をベッドに寝かせる
const Study:React.FC<{c:Ctx,ring?:boolean,keys?:number}>=({c,ring,keys=0})=><>
  <RoomShell w={5} d={4.4} h={2.6} wall="#e9dcc6"/>
  <Bookshelf at={[-1.6,0,-2.0]} w={1.2}/><Window at={[1.4,0,-2.2]} w={1.0}/>
  <Desk at={[-0.2,0,-1.5]} w={1.4}/><DeskLamp at={[-0.7,DESK_TOP,-1.7]} on/>
  <DeskPhone at={[0.25,DESK_TOP,-1.65]} lift={ring&&c.lt(39)>4?0.7:0}/>
  <OfficeChair at={[-0.2,0,-0.85]} rotY={Math.PI}/><YouSit at={[-0.2,CHAIR_SEAT,-0.88]} rotY={Math.PI} arm={1} face="flat"/>
  {Array.from({length:keys},(_,i)=><HouseKey key={i} at={[-0.45+i*0.16,DESK_TOP,-1.35]} s={0.5} rotY={1.57} color={HOME.AI}/>)}
</>;
const Living:React.FC<{c:Ctx,n:number,day?:boolean}>=({c,n,day})=><>
  <RoomShell w={6} d={5} h={2.6} wall="#efe2cf"/>
  <Window at={[-1.8,0,-2.5]} w={1.2}/>
  <RecoTV at={[0,0,-2.2]} hi={(Math.floor(c.t/2))%6}/>
  <Sofa at={[0,0,0.9]} rotY={Math.PI} w={2.2}/>
  <YouSit at={[n>1?-0.75:0,SOFA_SEAT,0.85]} rotY={Math.PI}/>
  {n>1&&<><Sitter at={[0.75,SOFA_SEAT,0.85]} rotY={Math.PI} {...PARTNER}/><Sitter at={[-0.25,SOFA_SEAT,0.85]} rotY={Math.PI} {...KID1}/><Sitter at={[0.25,SOFA_SEAT,0.85]} rotY={Math.PI} {...KID2}/></>}
  <Plant at={[2.4,0,-2.0]} s={1.2}/>
</>;

// ---------- 2Dの札 ----------
const Card:React.FC<{x:string|number,y:string|number,w?:number,tag?:string,tc?:string,head?:string,src?:string,children:any,o?:number,img?:string}>=({x,y,w=760,tag,tc=GRAY,head,src,children,o=1,img})=>
  <div style={{position:'absolute',left:x,top:y,width:w,opacity:o,transform:`translateY(${(1-o)*16}px)`,background:'rgba(255,255,255,0.96)',borderRadius:14,boxShadow:'0 8px 28px rgba(30,40,60,0.18)',borderLeft:`12px solid ${tc}`,padding:'18px 26px',fontFamily:ZSANS,color:INK,display:'flex',gap:22}}>
    {img&&<Img src={staticFile(img)} style={{width:150,height:180,objectFit:'cover',borderRadius:8}}/>}
    <div style={{flex:1}}>
    {tag&&<div style={{whiteSpace:'nowrap',display:'inline-block',fontWeight:800,fontSize:26,color:'#fff',background:tc,borderRadius:6,padding:'2px 14px',marginBottom:10}}>{tag}</div>}
    {head&&<div style={{fontWeight:700,fontSize:28,color:GRAY,marginBottom:6}}>{head}</div>}
    <div style={{fontWeight:800,fontSize:38,lineHeight:1.4}}>{children}</div>
    {src&&<div style={{fontWeight:600,fontSize:22,color:'#8a8f98',marginTop:8}}>出典：{src}</div>}</div></div>;
const Big:React.FC<{children:any,o?:number,top?:string,size?:number,c?:string}>=({children,o=1,top='12%',size=110,c=SOFT.INK})=>
  <div style={{position:'absolute',left:0,right:0,top,textAlign:'center',opacity:o,fontFamily:ZSANS,fontWeight:900,fontSize:size,color:c,letterSpacing:4,textShadow:c==='#fff'?'0 4px 24px rgba(20,30,50,0.55)':'0 2px 16px rgba(255,255,255,0.7)'}}><span style={{whiteSpace:'nowrap'}}>{children}</span></div>;
const Bars:React.FC<{x:string,y:string,title:string,src:string,rows:[string,number,string][],max:number,o?:number,unit?:string}>=({x,y,title,src,rows,max,o=1,unit=''})=>
  <div style={{position:'absolute',left:x,top:y,width:820,opacity:o,background:'rgba(255,255,255,0.96)',borderRadius:14,boxShadow:'0 8px 28px rgba(30,40,60,0.18)',padding:'20px 28px',fontFamily:ZSANS,color:INK}}>
    <div style={{fontWeight:800,fontSize:34,marginBottom:14}}>{title}</div>
    {rows.map(([n,v,c],i)=><div key={i} style={{display:'flex',alignItems:'center',gap:14,marginBottom:12}}>
      <div style={{width:220,fontWeight:700,fontSize:28,whiteSpace:'nowrap'}}>{n}</div>
      <div style={{height:44,width:`${Math.max(2,v/max*460*o)}px`,background:c,borderRadius:6}}/>
      <div style={{fontWeight:900,fontSize:34,whiteSpace:'nowrap'}}>{v}{unit}</div></div>)}
    <div style={{fontWeight:600,fontSize:22,color:'#8a8f98'}}>出典：{src}</div></div>;
const Chips:React.FC<{items:string[],lt:number,t0?:number,x?:string,y?:string,c?:string}>=({items,lt,t0=0,x='5%',y='12%',c=HOME.AI})=>
  <div style={{position:'absolute',left:x,top:y,display:'flex',gap:10,flexWrap:'wrap',maxWidth:'62%',fontFamily:ZSANS}}>{items.map((n,i)=>
    <div key={i} style={{whiteSpace:'nowrap',opacity:clamp((lt-t0-i*0.5)/0.35),background:'rgba(255,255,255,0.96)',borderRadius:12,padding:'12px 18px',fontWeight:900,fontSize:36,color:INK,boxShadow:'0 6px 18px rgba(30,40,60,0.18)',borderBottom:`8px solid ${c}`}}>{n}</div>)}</div>;
const Yes:React.FC<{lt:number,at:number,x?:string,y?:string}>=({lt,at,x='8%',y='16%'})=>lt<at?null:
  <div style={{position:'absolute',left:x,top:y,fontFamily:ZSANS,fontWeight:900,fontSize:140,color:'#fff',background:HOME.AI2,borderRadius:28,padding:'6px 56px',transform:`scale(${1+0.25*(1-clamp((lt-at)/0.25))})`,transformOrigin:'left top',boxShadow:'0 10px 30px rgba(40,80,140,0.4)'}}><span style={{whiteSpace:'nowrap'}}>はい</span></div>;
const KeyCard:React.FC<{n:number,text:string,lt:number}>=({n,text,lt})=><Card x="4%" y="9%" w={920} tag={`${n}本目の鍵`} tc={BLUE} o={clamp(lt/0.4)}>{text}</Card>;
const f=(lt:number,a=0,d=0.45)=>clamp((lt-a)/d);

// 行ごとの札（行の番号は0始まり）
const OV:{[k:number]:(lt:number)=>any}={
 0:lt=><><Big o={f(lt,3.2,0.5)} top="9%">7日で、鍵を7つ</Big><Card x="3.5%" y="5%" w={170} tag="もしも" tc={WHITE_TAG}>{''}</Card></>,
 1:lt=><Big size={90} top="10%">{['冷蔵庫が買い物','車が運転手をやめる','ドアが顔を覚える'][Math.min(2,Math.floor(lt/2.4))]}</Big>,
 2:lt=><><Card x="44%" y="9%" w={980} tag="予測" tc={RED} head="Visa（決済会社）・2025年12月" src="Visa 発表 2025-12" o={f(lt,0.6)}>「2026年の年末商戦までに、<br/>数百万人がAIに買い物を任せる」</Card>
   {lt>DUR[2]-3.6&&<Card x="44%" y="52%" w={640} tag="今の事実" tc={GRAY} o={f(lt,DUR[2]-3.6,0.4)}>その年末商戦＝2026年12月、<b style={{color:RED}}>いま</b></Card>}</>,
 3:lt=><Big size={72} top="8%">いま、何に「はい」と答えさせている？</Big>,
 5:lt=><><AbsoluteFill style={{background:'rgba(255,255,255,0.55)',opacity:f(lt,0,0.4)}}/><div style={{position:'absolute',left:0,right:0,top:'34%',textAlign:'center',fontFamily:ZSERIF,fontWeight:900,fontSize:104,color:'#1d2a44',letterSpacing:6,opacity:f(lt,0,0.5)}}><span style={{whiteSpace:'nowrap'}}>超知能が生まれて、<br/>最初の1週間</span></div></>,
 6:lt=><div style={{position:'absolute',left:'6%',top:'12%',display:'flex',flexDirection:'column',gap:18,fontFamily:ZSANS}}>
   {[[GRAY,'灰','今の事実',3.2],[RED,'赤','予測',5.0],[WHITE_TAG,'白','もしも',1.0]].map(([c,n,l,a],i)=>
    <div key={i} style={{whiteSpace:'nowrap',opacity:f(lt,a as number,0.4),display:'flex',alignItems:'center',gap:18,background:'rgba(255,255,255,0.95)',borderRadius:12,padding:'12px 26px',boxShadow:'0 6px 20px rgba(30,40,60,0.18)'}}>
     <span style={{display:'inline-block',width:30,height:30,borderRadius:8,background:c as string}}/><b style={{fontSize:42,color:INK}}>{n}＝{l}</b></div>)}</div>,
 7:lt=><Card x="5%" y="12%" w={640} tag="前回" tc={WHITE_TAG} o={f(lt)}>1本目：超知能が生まれた最初の24時間<br/>今日は、その<b>翌日から</b></Card>,
 8:lt=><Big size={150} top="10%" o={clamp(1-(lt-3.5)/0.8)}>月曜</Big>,
 9:lt=><Card x="4%" y="9%" w={960} tag="今の事実" tc={GRAY} head="Apple × Google（2026年1月・共同声明）" src="Apple・Google 共同声明 2026-01" o={f(lt)}>新しいSiriの土台に、GoogleのAI（Gemini）<br/>「最も能力の高い土台」</Card>,
 10:lt=><Chips items={['メール','予定','写真','支払い','地図']} lt={lt} t0={DUR[10]-5.0}/>,
 11:lt=><><Card x="4%" y="8%" w={1000} tag="予測" tc={RED} head="Gartner（調査会社）・2024年の予測" src="Gartner 2024-10" o={f(lt)}>2028年までに、仕事の日々の判断の<b style={{color:RED}}>15%以上</b>を<br/>エージェントAIが自動で下す</Card>
   {lt>DUR[11]-4&&<Card x="4%" y="56%" w={520} tag="今の事実" tc={GRAY} o={f(lt,DUR[11]-4,0.4)}>2024年は ほぼ <b>0%</b></Card>}</>,
 12:lt=><div style={{position:'absolute',left:'8%',right:'8%',top:'16%',fontFamily:ZSANS}}>
   <div style={{height:10,background:'#fff',borderRadius:5,boxShadow:'0 2px 10px rgba(0,0,0,0.15)'}}/>
   <div style={{display:'flex',justifyContent:'space-between',marginTop:-26,padding:'0 6%'}}>{[['2026','いま',GRAY],['2028','あなた＋2歳',RED]].map(([y,l,c],i)=><div key={i} style={{textAlign:'center',opacity:f(lt,i*2.2,0.4)}}><div style={{width:42,height:42,borderRadius:21,background:c as string,margin:'0 auto'}}/><div style={{whiteSpace:'nowrap',fontWeight:900,fontSize:56,color:INK,marginTop:6,textShadow:'0 0 12px #fff'}}>{y}</div><div style={{whiteSpace:'nowrap',fontWeight:800,fontSize:34,color:c as string,textShadow:'0 0 12px #fff'}}>{l}</div></div>)}</div></div>,
 13:lt=><Card x="6%" y="12%" w={860} tag="言葉" tc={WHITE_TAG} o={f(lt)}>エージェント ＝<br/><b>あなたの代わりに動くAI</b></Card>,
 14:lt=><Card x="4%" y="9%" w={760} tag="もしも" tc={WHITE_TAG} o={f(lt,1.0,0.5)}>「昨日の返信が12件たまっています。<br/>あなたの言い方で、返しておいていいですか」</Card>,
 15:lt=><Yes lt={lt} at={DUR[15]-2.6}/>,
 16:lt=><KeyCard n={1} lt={lt} text="あなたの代わりに、あなたの言葉で返していい"/>,
 17:lt=><Card x="4%" y="9%" w={700} tag="もしも" tc={WHITE_TAG} o={f(lt)}>返信は、あなたより上手<br/>上司の返事が、前より速くなった</Card>,
 18:lt=><div style={{position:'absolute',left:'6%',top:'12%',display:'flex',alignItems:'center',gap:40,fontFamily:ZSANS}}>
   <div style={{whiteSpace:'nowrap',background:HOME.AI2,color:'#fff',fontWeight:900,fontSize:130,borderRadius:26,padding:'4px 64px',opacity:f(lt)}}>はい</div>
   <div style={{whiteSpace:'nowrap',background:'#d4d2cc',color:'#8f8c85',fontWeight:700,fontSize:36,borderRadius:12,padding:'4px 22px',opacity:f(lt,3.2,0.4)}}>いいえ</div></div>,
 19:lt=><Big size={150} top="10%" o={clamp(1-(lt-3.5)/0.8)}>火曜</Big>,
 20:lt=><Card x="4%" y="8%" w={1000} tag="今の事実" tc={GRAY} head="OpenAI・2025年9月〜" src="OpenAI 発表 2025-09、PayPal・Instacart 発表" o={f(lt)}>チャットの中で、そのまま買える<br/>（PayPal も参加、Instacart はレシピ→購入まで）</Card>,
 21:lt=><Bars x="4%" y="8%" title="AIから小売サイトへ来た人（年末商戦・前年比）" src="Adobe Analytics 2025年の年末商戦" rows={[['2024年',100,'#b9bfc7'],['2025年',793,RED]]} max={800} o={f(lt,0,0.8)} unit=""/>,
 22:lt=><Card x="44%" y="9%" w={980} tag="予測" tc={RED} head="Visa・2025年12月" src="Visa 発表 2025-12" o={f(lt)}>「2026年の年末商戦までに、数百万人」<br/><b style={{color:RED}}>期限＝2026年12月</b></Card>,
 23:lt=><Chips items={['冷蔵庫→牛乳','スマホ→洗剤','車→ガソリン']} lt={lt} t0={3.5} c={RED}/>,
 24:lt=><Card x="4%" y="9%" w={720} tag="もしも" tc={WHITE_TAG} o={f(lt)}>確認：はい／はい／はい<br/>→ <b>「次から確認しない」</b></Card>,
 25:lt=><KeyCard n={2} lt={lt} text="あなたのカードで、あなたの代わりに払う"/>,
 26:lt=><Card x="4%" y="9%" w={860} tag="予測" tc={RED} o={f(lt)}>棚の並び順を決めるのは、店から<br/><b>「あなたの代わりに選ぶAI」</b>へ</Card>,
 27:lt=><Card x="4%" y="9%" w={760} tag="予測" tc={RED} o={f(lt)}>商品の写真は、AIに気に入られるように<br/>人間の目は<b>いちばん最後</b></Card>,
 28:lt=><Big size={150} top="10%" c="#fff" o={clamp(1-(lt-2.5)/0.8)}>水曜</Big>,
 29:lt=><Card x="4%" y="9%" w={760} tag="今の事実" tc={GRAY} head="Waymo（米国）" src="Waymo 公式 2026" o={f(lt)}>🇺🇸 アメリカの<b>15都市</b>で無人の配車</Card>,
 30:lt=><div style={{position:'absolute',left:'5%',top:'9%',fontFamily:ZSANS}}>
   <div style={{whiteSpace:'nowrap',fontWeight:900,fontSize:54,color:INK,background:'rgba(255,255,255,0.95)',borderRadius:14,padding:'10px 26px',display:'inline-block'}}>問1　ウェイモは毎週、何人を乗せている？</div>
   <div style={{display:'flex',gap:20,marginTop:20}}>{['A　5千人','B　5万人','C　50万人'].map((s,i)=><div key={i} style={{whiteSpace:'nowrap',fontWeight:900,fontSize:48,background:'#fff',borderRadius:12,padding:'10px 30px',color:INK,opacity:f(lt,2.5+i*1.0,0.3),boxShadow:'0 6px 18px rgba(30,40,60,0.18)'}}>{s}</div>)}</div>
   {lt>DUR[30]-3&&<div style={{marginTop:20,fontWeight:900,fontSize:80,color:RED}}>{3-Math.min(2,Math.floor((lt-(DUR[30]-3))/1))}</div>}</div>,
 31:lt=><><div style={{position:'absolute',left:'5%',top:'9%',display:'flex',gap:20,fontFamily:ZSANS}}>{['A　5千人','B　5万人','C　50万人'].map((s,i)=><div key={i} style={{whiteSpace:'nowrap',fontWeight:900,fontSize:48,background:i===2?RED:'#fff',color:i===2?'#fff':'#b0b4ba',borderRadius:12,padding:'10px 30px',boxShadow:'0 6px 18px rgba(30,40,60,0.18)'}}>{s}</div>)}</div>
   <Card x="5%" y="26%" w={860} tag="今の事実" tc={GRAY} src="Waymo 発表 2026-03・2026-11" o={f(lt,1.5)}>週<b>50万回超</b>（2026年3月→11月も）<br/>年内に週100万回の目標は、<b>未達</b></Card></>,
 32:lt=><div style={{position:'absolute',left:'6%',top:'10%',fontFamily:ZSANS,background:'rgba(255,255,255,0.95)',borderRadius:14,padding:'18px 30px',boxShadow:'0 8px 28px rgba(30,40,60,0.18)'}}>
   <div style={{fontWeight:800,fontSize:34,color:INK,whiteSpace:'nowrap'}}>50万人 ＝ 東京ドーム 約9杯分（毎週）</div>
   <div style={{display:'flex',gap:12,marginTop:14}}>{Array.from({length:9},(_,i)=><div key={i} style={{width:70,height:40,borderRadius:'40px 40px 6px 6px',background:i<Math.floor(lt*2.2)?'#cfd6df':'#eef0f2',border:'3px solid #9aa4b0'}}/>)}</div></div>,
 33:lt=><Card x="4%" y="9%" w={900} tag="予測" tc={RED} head="Waymo・東京（2027年の計画）" src="Waymo 発表" o={f(lt)}>🇯🇵 東京で完全無人の配車、最初は<b>約100台</b><br/>規制当局の承認が前提</Card>,
 34:lt=><Card x="4%" y="9%" w={760} tag="会社の主張" tc={GRAY} src="Waymo 安全性データ" o={f(lt)}>「人間の運転より<b>15倍</b>安全」</Card>,
 35:lt=><Chips items={['何時に家を出る','どこへ行く','誰と会う']} lt={lt} t0={4} c={WHITE_TAG}/>,
 36:lt=><KeyCard n={3} lt={lt} text="あなたがどこにいたか（行き先）"/>,
 37:lt=><Card x="4%" y="9%" w={760} tag="予測" tc={RED} o={f(lt)}>運転が上手くなるほど、<br/>免許は、いらなくなる</Card>,
 38:lt=><Card x="4%" y="9%" w={760} tag="予測" tc={RED} o={f(lt)}>車の鍵 → <b>アプリの権限</b></Card>,
 39:lt=><><Big size={150} top="10%" c="#fff" o={clamp(1-(lt-2.5)/0.8)}>木曜</Big>{lt>3&&<Card x="44%" y="40%" w={760} tag="もしも" tc={WHITE_TAG} o={f(lt,3)}>「声で、ご本人確認をします。<br/>お名前と、ご登録の声をどうぞ」</Card>}</>,
 40:lt=><Card x="4%" y="8%" w={1040} tag="今の事実" tc={GRAY} head="サム・アルトマン（OpenAI CEO）・2025年7月 FRBの会議" src="FRB 会議の発言、2025-07-22 報道" o={f(lt)} img={PHOTO.altman}>「声で本人確認をしている金融機関が、まだある。<br/>AIはそれを、<b>完全に破った</b>」</Card>,
 41:lt=><Card x="4%" y="8%" w={900} tag="今の事実" tc={GRAY} head="同じ会議で" src="FRB 会議の発言、2025-07-22 報道" o={f(lt)}>「今は電話の声だけだが、<br/>すぐに<b>ビデオ通話</b>になる」</Card>,
 42:lt=><Bars x="4%" y="8%" title="特殊詐欺の被害額（日本）" src="警察庁 2025年の認知・検挙状況" rows={[['2024年',722,'#b9bfc7'],['2025年',1414,RED]]} max={1500} o={f(lt,0,0.8)} unit="億円"/>,
 43:lt=><Card x="4%" y="9%" w={860} tag="もしも" tc={WHITE_TAG} o={f(lt)}>本人確認の主役：声・顔 →<br/><b>「あなたの端末に入っている鍵」</b></Card>,
 44:lt=><Card x="44%" y="9%" w={820} tag="もしも" tc={WHITE_TAG} o={f(lt)}>「今後は、あなたのAIに、<br/>本人確認を任せてください」</Card>,
 45:lt=><><Yes lt={lt} at={0.8} x="60%" y="40%"/><KeyCard n={4} lt={lt-1.5} text="本人確認そのもの"/></>,
 46:lt=><Card x="4%" y="9%" w={820} tag="予測" tc={RED} o={f(lt)}>渡す相手が増えると、どこかの鍵は<br/><b>別の鍵のコピー</b>になる</Card>,
 47:lt=><Card x="4%" y="9%" w={820} tag="皮肉" tc={WHITE_TAG} o={f(lt)}>「本人」は、あなた？<br/>あなたの代わりに答えるAI？</Card>,
 48:lt=><Big size={150} top="10%" c="#fff" o={clamp(1-(lt-2.5)/0.8)}>金曜</Big>,
 49:lt=><Card x="4%" y="8%" w={980} tag="今の事実" tc={GRAY} head="YouTube 製品責任者・2018年（CES）" src="CES 2018 の発言の報道" o={f(lt)}>「見ている時間の<b>7割以上</b>は、<br/>おすすめが決めている」</Card>,
 50:lt=><Big size={80} top="10%" c="#fff" o={f(lt,0.5)}>選んだようで、選ばされている</Big>,
 51:lt=><Card x="4%" y="9%" w={1000} tag="予測" tc={RED} o={f(lt)}>おすすめが読むのは「何が好きか」でなく<br/><b>「今夜見た物で、明日何をするか」</b></Card>,
 52:lt=><Chips items={['ニュース','広告','動画','選挙のお知らせ']} lt={lt} t0={0.5} c={RED}/>,
 53:lt=><KeyCard n={5} lt={lt} text="今夜、何を見るかを決める"/>,
 54:lt=><Card x="4%" y="9%" w={820} tag="皮肉" tc={WHITE_TAG} o={f(lt)}>あなたのための「おすすめ」<br/>誰のためかは、<b>書いていない</b></Card>,
 55:lt=><Big size={76} top="8%" c="#fff" o={f(lt,2)}>同じ部屋、同じテレビ、違う画面</Big>,
 56:lt=><><Big size={150} top="10%" o={clamp(1-(lt-2.5)/0.8)}>土曜</Big>{lt>3&&<Card x="44%" y="40%" w={820} tag="もしも" tc={WHITE_TAG} o={f(lt,3)}>「心拍数と睡眠から、<br/>診察を予約しました。10時です」</Card>}</>,
 57:lt=><Bars x="4%" y="8%" title="難しい症例304件の正しい診断の割合" src="Microsoft AI「Path to Medical Superintelligence」2025-06（査読前）" rows={[['AI（MAI-DxO）',85.5,BLUE],['医師21人の平均',20,'#b9bfc7']]} max={100} o={f(lt,0,0.8)} unit="%"/>,
 58:lt=><Card x="4%" y="8%" w={900} tag="注意" tc={GRAY} o={f(lt)}>医師は、同僚・本・AIを<b>使わず</b>に解いた<br/>試験と現場は別</Card>,
 59:lt=><Card x="4%" y="8%" w={980} tag="今の事実" tc={GRAY} head="研究の題名（原文）" src="Microsoft AI 2025-06" o={f(lt)}>“The Path to <b>Medical Superintelligence</b>”<br/>医療の超知能への道</Card>,
 60:lt=><Card x="4%" y="8%" w={760} tag="今の事実" tc={GRAY} o={f(lt)}>目標は書いてある<br/>いつ着くかは、<b>書いていない</b></Card>,
 61:lt=><Card x="44%" y="9%" w={760} tag="もしも" tc={WHITE_TAG} o={f(lt)}>診察の前に、AIは<br/>あなたの<b>全部の記録</b>を読み終えている</Card>,
 62:lt=><Card x="4%" y="9%" w={760} tag="もしも" tc={WHITE_TAG} o={f(lt)}>「AIの診断と同じです。<br/>念のため、確認しますね」</Card>,
 63:lt=><KeyCard n={6} lt={lt} text="あなたの体の記録"/>,
 64:lt=><Card x="4%" y="9%" w={760} tag="予測" tc={RED} o={f(lt)}>記録は、あなたより先に<br/><b>あなたの未来</b>を知っている</Card>,
 66:lt=><><Big size={150} top="10%" o={clamp(1-(lt-2.5)/0.8)}>日曜</Big>{lt>3.5&&<Card x="44%" y="40%" w={760} tag="もしも" tc={WHITE_TAG} o={f(lt,3.5)}>インターホン：<br/>「おかえりなさい。お母さんです」</Card>}</>,
 67:lt=><Card x="4%" y="8%" w={1000} tag="今の事実" tc={GRAY} head="Amazon Ring（米国）・2025年12月〜" src="Ring 発表 2025-12" o={f(lt)}>玄関カメラの顔認識「Familiar Faces」<br/>名前を付けた顔は<b>最大50人</b>／通知「玄関にお母さん」</Card>,
 68:lt=><Card x="4%" y="8%" w={1000} tag="今の事実" tc={GRAY} src="Ring 説明、EFF・米議員の声明" o={f(lt)}>名前の無い顔は<b>30日で消える</b>（会社の説明）<br/>電子フロンティア財団や議員は<b>反対</b></Card>,
 69:lt=><Card x="4%" y="8%" w={1000} tag="今の事実" tc={GRAY} head="1X（ロボット会社）「NEO」" src="1X 発表 2025-10" o={f(lt)}>家庭用の人型ロボット<br/><b>2万ドル</b>、または<b>月499ドル</b>／来客のドアを開ける</Card>,
 70:lt=><Card x="4%" y="8%" w={900} tag="今の事実" tc={GRAY} src="1X 発表 2025-10" o={f(lt)}>知らない仕事は、会社の人が<b>遠くから操作</b><br/>→ 家の中を会社の人が見ることがある</Card>,
 71:lt=><Card x="4%" y="9%" w={860} tag="予測" tc={RED} o={f(lt)}>ドアが決める：<br/><b>「今、この人を、入れていいか」</b></Card>,
 72:lt=><Chips items={['宅配の人：玄関の中まで','お母さん：鍵なしで','友人：許可が出るまで']} lt={lt} t0={0.3} c={WHITE_TAG}/>,
 74:lt=><KeyCard n={7} lt={lt} text="家に入れる人を決める"/>,
 75:lt=><Big size={80} top="10%" c={INK} o={f(lt,0.3)}>渡したのは、あなた</Big>,
 77:lt=><Card x="4%" y="9%" w={760} tag="あなたの手に" tc={HOME.BRASS2} o={f(lt)}>停電の夜にも、ネットが切れた朝にも<br/>開く、<b>金属の鍵</b></Card>,
 78:lt=><Card x="4%" y="9%" w={760} tag="あなたの手に" tc={HOME.BRASS2} o={f(lt)}>AIに「はい」と言わなくても<br/>ドアを開けられる鍵</Card>,
 79:lt=><Card x="4%" y="9%" w={760} tag="ここから" tc={GRAY} o={f(lt)}>もしもの1週間は、ここまで<br/><b>反論</b>も聞いてください</Card>,
 80:lt=><Card x="4%" y="8%" w={920} tag="反論 1" tc={GRAY} src="Waymo 発表" o={f(lt)}>物が変わる速さ ≠ AIが賢くなる速さ<br/>ウェイモ：50万回でも<b>15都市</b>、東京は2027年に約100台</Card>,
 81:lt=><Card x="4%" y="8%" w={920} tag="反論 2" tc={GRAY} o={f(lt)}>引用した予測を出したのは<b>AIを売る側</b><br/>Visa・OpenAI・Microsoft</Card>,
 82:lt=><Card x="4%" y="8%" w={920} tag="反論 3" tc={GRAY} src="Gartner 2025-06" o={f(lt)}>「エージェントAIの計画の<b>40%超</b>は、<br/>2027年末までに中止される」</Card>,
 83:lt=><Card x="4%" y="8%" w={920} tag="反論 4" tc={GRAY} o={f(lt)}>医療のAIは<b>査読前</b>、臨床の<b>承認なし</b></Card>,
 84:lt=><Big size={76} top="10%" c={INK} o={f(lt,2)}>鍵が渡るのは、便利だから</Big>,
 86:lt=><Big size={90} top="10%" c={INK} o={f(lt,2.5)}>1日1回の「はい」で、少しずつ</Big>,
 87:lt=><Big size={84} top="10%" c={INK} o={f(lt,2.5)}>変わったのは、鍵穴の数</Big>,
 89:lt=><Big size={76} top="10%" c={INK} o={f(lt,3)}>最後に「はい」を押したのは、いつ？</Big>,
 90:lt=><Card x="4%" y="9%" w={760} tag="チャンネル登録" tc={RED} o={f(lt,4)}>あなたの家の鍵、あと何本？<br/>次の動画でも、一緒に数えましょう</Card>,
};
// 実在人物の写真（使えるライセンスのものが見つかった時だけ。無ければ写真なしの札）
const PHOTO:{[k:string]:string|undefined}={altman:IP.altman};

// 何本目の鍵まで渡したか（行の番号0始まりで、その行の頭から）
const KEYAT=[16,25,36,45,53,63,74];
const DAYS=[[8,19],[19,28],[28,39],[39,48],[48,56],[56,66],[66,80]];
const keysAt=(li:number)=>{let n=KEYAT.filter(k=>li>=k).length;if(li>=78)n=6;return n;};
const MiniPlan:React.FC<{blue:number,now:number}>=({blue,now})=>{
  const names=['月','火','水','木','金','土','日'];
  return <div style={{position:'absolute',right:'3%',top:'4%',width:300,padding:'12px 14px',borderRadius:12,background:'rgba(255,255,255,0.93)',boxShadow:'0 6px 20px rgba(30,40,60,0.2)',fontFamily:ZSANS}}>
    <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:6}}>{names.map((n,i)=>{const b=i<blue;
      return <div key={i} style={{height:54,borderRadius:8,background:b?HOME.AI:i===now?'#f2c14e':'#d8d3c8',color:b||i===now?'#fff':'#8a857a',fontWeight:800,fontSize:24,display:'flex',alignItems:'center',justifyContent:'center'}}>{n}</div>;})}</div>
    <div style={{whiteSpace:'nowrap',marginTop:8,textAlign:'center',fontWeight:800,fontSize:30,color:INK}}>AIに渡した鍵 {blue}/7</div></div>;};

export const Cine15f:React.FC=()=>{
  const fr=useCurrentFrame();const t=fr/FPS;
  let li=0;for(let i=0;i<DUR.length;i++)if(t>=ST[i])li=i;
  const si=Math.max(0,SCENES.findIndex(s=>li+1>=s.a&&li+1<=s.b));const S=SCENES[si];
  const t0=ST[S.a-1];const tEnd=S.b<92?ST[S.b]:END;const D=tEnd-t0;const L=Math.max(0,t-t0);
  const lt=(i:number)=>t-ST[i];
  const c:Ctx={L,D,t,lt,li};
  const cam=S.camf?S.camf(c):(()=>{const k=camAt(S.cam!,L/D);return {pos:k.pos,look:k.look,fov:S.fov};})();
  // 場面の切り替え：黒でなく白っぽい紙色に0.35秒だけ寄せる
  const cut=Math.max(clamp(1-(t-t0)/0.35),clamp(1-(tEnd-t)/0.3));
  const night=!!S.night;const dark65=li===65?clamp((lt(65)-2.5)/1.0):0;
  const day=DAYS.findIndex(([a,b])=>li>=a&&li<b);
  const mute=li===73||li===88;
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={cam.pos} look={cam.look} fov={cam.fov??S.fov??38}/>
      <Stage night={night} eve={S.eve} floor={S.floor}>{S.draw(c)}</Stage>
      {LINT&&<SceneLint s={t} tag={'3D'}/>}
      {LINT&&<VehicleLint s={t} tag={'3D'}/>}
    </ThreeCanvas>
    {night&&<AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(10,16,40,0.35) 100%)'}}/>}
    <AbsoluteFill style={{background:'#0b1224',opacity:Math.max(dark65*0.85,mute?0.25:0)}}/>
    {li===65&&dark65>0.3&&<TextRoot><Big size={96} top="36%" c="#fff" o={dark65}>自分の未来を、先に知りたい？</Big></TextRoot>}
    <AbsoluteFill style={{background:'#f3ead9',opacity:cut*0.8}}/>
    <TextRoot>
      {OV[li]&&OV[li](lt(li))}
      {li>=8&&li<79&&<MiniPlan blue={keysAt(li)} now={day}/>}
      {li>=79&&li<88&&<MiniPlan blue={6} now={-1}/>}
      {!mute&&lt(li)<DUR[li]+0.25&&<div style={{position:'absolute',left:'7%',right:'7%',bottom:'5%',textAlign:'center',fontFamily:ZSANS,fontWeight:800,fontSize:44,lineHeight:1.35,color:'#fff',textShadow:'0 0 6px #0b1224,0 0 12px #0b1224,0 2px 3px #0b1224'}}>{SUB15[li]}</div>}
    </TextRoot>
    {DUR.map((_,i)=>(i===73||i===88)?null:<Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z15f/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack/>
  </AbsoluteFill>;};
// BGM：134.4秒ごとに区切って並べる（ループ＋音量関数にしない）。頭30秒0.16、32秒以降0.09、終端だけフェード
const BGM_LEN=134.4;
const BgmTrack:React.FC=()=>{const n=Math.ceil(END/BGM_LEN);return <>{Array.from({length:n},(_,i)=>{const s0=i*BGM_LEN;
  return <Sequence key={i} from={Math.round(s0*FPS)} durationInFrames={Math.round(Math.min(BGM_LEN,END-s0)*FPS)} layout="none">
    <Audio src={staticFile('z15f/bgm.mp3')} volume={(fr:number)=>{const tt=s0+fr/FPS;const base=tt<30?0.16:tt<32?0.16-(tt-30)/2*0.07:0.09;return base*Math.min(1,tt/1.5)*Math.min(1,Math.max(0,(END-tt)/2.5));}}/></Sequence>;})}</>;};
export const Root15f=()=>(<Composition id="Cine15f" component={Cine15f} durationInFrames={C15F_DUR} fps={30} width={1920} height={1080}/>);
