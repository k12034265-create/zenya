// 18本目 全編：全員が止めたいのに、誰も止められない（Bパターン・分岐シミュレーション）
// 世界＝昼の空と大地。定点＝左上の時計。主役＝線路とトロッコ（人類）。青＝止まった世界／赤＝止まらなかった世界
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Sequence,Audio,staticFile,Composition,Img} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,ramp} from './SoftKit';
import {AiNet2} from './AiNet2';
import {TextRoot} from './TextFit';
import {Grain} from './LS';
import {FLAG} from './LSF';
import {SceneLint,HtmlLint} from './SceneLint';
import {Person,Crowd,Building,Mountain,Shop,Road,Tree,Bench,StreetLamp,House} from './TownKit';
import {Sitter,PERSON_S} from './LifeKit';
import {PaperStack,Desk,DESK_TOP,OfficeChair,RoomShell,Bookshelf,Window,Plant} from './RoomKit';
import {OfficeRow} from './WorkKit';
import {ServerHall,PowerPlant,TransmissionTower} from './InfraKit';
import {MeetingTable} from './LifeKit';
import {Bleachers} from './IdeaKit';
import {DayEarth,NightEarth,ForkRail,WallClock,Trolley,SwitchLever,Env,EnvV,StraightRail,RoadPosts,MiniCar,Gate,BedRoom,DocTable,MedShelf,MountainDoor,Track,proj,branchPt,FORK_ANG} from './RaceKit';
import {C18F_LINES as LN,C18F_TOTAL} from './c18fscript';

const FPS=30;export const C18F_DUR=Math.ceil(C18F_TOTAL*FPS);
const LINT=!!(getInputProps() as any).lint;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const S=(ln:number)=>LN[ln-1].start;
const FROM=(ln:number)=>ln===1?0:S(ln)-0.1, TO=(ln:number)=>ln===57?C18F_TOTAL:S(ln+1)-0.1;
const mix3=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
const RED='#ff6b5e',BLUE='#8fb4f0',YEL='#ffe08a',GRN='#2e7d4f';
type V3=[number,number,number];
type Cam={pos:V3,look:V3,fov?:number};
type P={L:number,s:number,f:number,dur:number,ln:number,t:number};   // L=場面の中の秒、t=その行の中の秒
const CAMA=(a:number[],b:number[],la:number[],lb:number[],fov=36)=>(p:P):Cam=>{const k=ramp(p.L,0,p.dur);return {pos:mix3(a,b,k),look:mix3(la,lb,k),fov};};
const NM:Record<string,string>={GPT:'#5fb58a',Claude:'#e0845a',Gemini:'#6f9fe0',DeepSeek:'#2f5fd0',Kimi:'#9a7ad0',Qwen:'#f0c35a'};

// ---------- 場面の部品 ----------
// 線路わきで見送る人（顔をカメラ側へ向ける）
const SIDE_PPL=Array.from({length:14},(_,i)=>({x:(i%2?1:-1)*(2.3+(i%3)*0.45),z:22-i*7.5,c:['#e0745a','#6f9fe0','#5fb58a','#f0c35a','#9a7ad0','#e06a8a'][i%6],kid:i%5===2,old:i%7===3,hs:(['bob','short','pony','long','short','bun'] as any)[i%6]}));
const Run:React.FC<{p:P,v:number|((t:number)=>number),z0?:number,x?:number,color?:string,glow?:number,posts?:boolean,riders?:boolean,ppl?:boolean}>=({p,v,z0=30,color='#9aa5b8',glow=0.05,posts=true,ppl=true})=>{
  const z=zRun(p,v,z0);return <group><StraightRail start={z0+10} len={160} color={color} glow={glow}/>{posts&&<RoadPosts z0={z0+8} z1={z0-150}/>}<Trolley z={z} t={p.s}/>
    {ppl&&SIDE_PPL.map((q,i)=><Person key={i} at={[q.x,0,q.z]} rotY={-Math.sign(q.x)*0.5} s={1.25} cloth={q.c} kid={q.kid} old={q.old} hairStyle={q.hs} skirt={q.hs==='bob'||q.hs==='long'?'#5a6a8a':undefined} wave={0.5+0.5*Math.sin(p.s*3+i)} face={i%3?'happy':'smile'}/>)}</group>;};
const zRun=(p:P,v:number|((t:number)=>number),z0:number)=>typeof v==='number'?z0-v*p.L:z0-v(p.L);
const followCam=(p:P,v:number|((t:number)=>number),z0=30,h=1.7,back=4.6):Cam=>{const z=zRun(p,v,z0);return {pos:[0.5,h,z+back],look:[0,0.5,z-4]};};

const LANES=['GPT','Claude','Gemini','DeepSeek','Kimi'];
const laneZ=(i:number,L:number,sp:number[])=>20-sp[i]*L;
const Lanes:React.FC<{p:P,names:string[],sp:number[],link?:number}>=({p,names,sp,link=0})=><group>
  {names.map((n,i)=>{const x=(i-(names.length-1)/2)*2.4;return <group key={n}><StraightRail start={40} len={140} x={x} color={NM[n]} glow={0.12}/><MiniCar at={[x,0,laneZ(i,p.L,sp)]} color={NM[n]} flag={NM[n]}/></group>;})}
  {link>0&&names.slice(1).map((n,i)=>{const x0=(i-(names.length-1)/2)*2.4,x1=(i+1-(names.length-1)/2)*2.4;const z0=laneZ(i,p.L,sp),z1=laneZ(i+1,p.L,sp);
    return <mesh key={i} position={[(x0+x1)/2,1.2,(z0+z1)/2]} rotation={[0,Math.atan2(x1-x0,z1-z0)+Math.PI/2,0]}><boxGeometry args={[Math.hypot(x1-x0,z1-z0),0.05,0.05]}/><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.5*link}/></mesh>;})}
  <RoadPosts z0={30} z1={-130} x={names.length*1.4}/></group>;
const lanesCam=(sp:number[],n:number)=>(p:P):Cam=>{const avg=sp.reduce((a,b)=>a+b,0)/sp.length;const z=20-avg*p.L;return {pos:[-8-n*0.4,2.4,z+1.5],look:[0,0.6,z-1.0],fov:36};};
const lanesPins=(p:P,names:string[],sp:number[],cam:Cam)=>names.map((n,i)=>{const x=(i-(names.length-1)/2)*2.4;const q=proj([x,1.5,laneZ(i,p.L,sp)],cam.pos,cam.look,cam.fov||36);
  return q[2]?<Pin key={n} x={q[0]} y={q[1]-30-i*40} o={ramp(p.t,0.3+i*0.5,0.7+i*0.5)} color={NM[n]} size={36}>{n}</Pin>:null;});

// 夜の地球儀に点を足す
const Dot:React.FC<{lat:number,lon:number,r?:number,color?:string,e?:number,rad?:number}>=({lat,lon,r=1.07,color='#ffcf6a',e=1.5,rad=0.035})=>{
  const p=[r*Math.cos(lat)*Math.sin(lon),r*Math.sin(lat),r*Math.cos(lat)*Math.cos(lon)];
  return <mesh position={p as any} userData={{lintSkip:true}}><sphereGeometry args={[rad,12,10]}/><meshStandardMaterial color={color} emissive={color} emissiveIntensity={e}/></mesh>;};
const Tilt:React.FC<{children:any}>=({children})=><group rotation={[0.35,0,0.25]}>{children}</group>;

// ---------- 場面（opt=行ごとの調整） ----------
type Scene={env:EnvV,flat?:boolean,cam:(p:P)=>Cam,world?:(p:P)=>any};
const FOLLOW=(sp:(t:number)=>number,env:EnvV,color?:string,glow?:number):Scene=>({env,cam:p=>followCam(p,sp),world:p=><Run p={p} v={sp} color={color} glow={glow}/>});
const GLOBE=(night:boolean,extra?:(p:P)=>any,spin=0.12,cam?:(p:P)=>Cam):Scene=>({env:night?'night':'day',cam:cam||CAMA([0.2,2.1,6.2],[0.1,1.95,5.0],[-1.0,1.6,0],[-0.9,1.6,0]),
  world:p=><group position={[0,1.6,0]}>{night?<NightEarth s={1.3} spin={0.4+p.s*spin}/>:<DayEarth s={1.3} spin={0.4+p.s*spin}/>}{extra&&extra(p)}</group>});
const ROOM=(ui:any,cam:any):Scene=>({env:'dusk',cam,world:p=><BedRoom ui={ui}/>});
const HALL=(a:number[],b:number[],la:number[],lb:number[],alert=0):Scene=>({env:'cool',cam:CAMA(a,b,la,lb),world:p=><group><ServerHall rows={2} racks={8} t={p.s} alert={alert} at={[0,0,0]}/>
  {[0,1,2].map(i=><Person key={i} at={[5.5-((p.s*0.5+i*1.6)%7),0,(i-1)*0.25]} rotY={-Math.PI/2} s={1.0} cloth="#ffd166" pants="#3b4252" walk={p.s*5} face="flat"/>)}</group>});
const qz=(i:number,L:number)=>6+i*2.2-0.5*L;
const QUEUE=(names:string[],env:EnvV):Scene=>({env,cam:CAMA([-5.5,2.0,8],[-4.5,2.2,4.5],[0,0.8,-1],[0,0.8,-2]),world:p=><group><StraightRail start={40} len={140} color="#9aa5b8"/><Gate at={[0,0,-2]}/><Person at={[1.5,0,-1.2]} rotY={-0.5} s={1.1} cloth="#ffffff" pants="#3b4252" glasses face="flat"/><Person at={[-1.5,0,-1.4]} rotY={0.3} s={1.1} cloth="#ffffff" pants="#3b4252" hairStyle="bun" skirt="#3b4252" face="flat"/>
  {names.map((n,i)=><MiniCar key={n} at={[0,0,qz(i,p.L)]} color={NM[n]||'#9aa5b8'} flag={NM[n]||'#cfd6e4'}/>)}
  <RoadPosts z0={20} z1={-30} gap={4}/></group>});
const SCN:Record<string,Scene>={
 runDay:FOLLOW(t=>2.4*t,'day'),
 runBlue:FOLLOW(t=>0.55*t,'cool','#7fa6e0',0.2),
 runBlueDeep:FOLLOW(t=>0.2*t,'cool','#7fa6e0',0.2),
 runRed:FOLLOW(t=>3.5*t+0.9*t*t*0.1,'red','#ff8a6a',0.35),
 runRedFast:FOLLOW(t=>6+ 4.5*t,'red','#ff6b5e',0.45),
 lanes:{env:'day',cam:lanesCam([1.0,1.3,1.5,1.7,1.9],5),world:p=><Lanes p={p} names={LANES} sp={[1.0,1.3,1.5,1.7,1.9]}/>},
 lanesCN:{env:'day',cam:lanesCam([1.9,2.0,2.1,1.6],4),world:p=><Lanes p={p} names={['DeepSeek','Kimi','Qwen','GPT']} sp={[1.9,2.0,2.1,1.6]}/>},
 lanes3:{env:'red',cam:lanesCam([3,3.3,3.6],3),world:p=><Lanes p={p} names={['GPT','Claude','Gemini']} sp={[3,3.3,3.6]} link={1}/>},
 lanesCNred:{env:'red',cam:lanesCam([5.5,5.8,5.2],3),world:p=><Lanes p={p} names={['DeepSeek','Kimi','GPT']} sp={[5.5,5.8,5.2]}/>},
 office:{env:'day',cam:CAMA([-3.2,1.6,3.6],[-0.8,1.5,3.2],[0,0.9,0],[0.6,0.9,0]),world:p=><group><OfficeRow n={3} gap={1.4} empty={[]} seed={3}/><AiNet2 f={p.f} p={[0,2.4,-0.4]} s={0.22} n={46}/></group>},
 clock:{env:'day',cam:p=>{const k=ramp(p.L,0,p.dur);const a=-0.55+1.1*k;return {pos:[Math.sin(a)*5,2.0,Math.cos(a)*5],look:[0,1.9,0]};},
   world:p=><group><WallClock p={[0,1.9,0]} s={1.1} t={(p.s%6)/6}/><AiNet2 f={p.f} p={[0,1.9,0.35]} s={0.36} n={46}/>
     <mesh position={[0,0.39,-0.05]}><boxGeometry args={[0.16,0.72,0.1]}/><meshStandardMaterial color="#3a4a6a"/></mesh><mesh position={[0,0.03,-0.05]}><boxGeometry args={[0.9,0.06,0.5]}/><meshStandardMaterial color="#3a4a6a"/></mesh></group>},
 clockRed:{env:'red',cam:p=>{const k=ramp(p.L,0,p.dur);const a=-0.5+1.0*k;return {pos:[Math.sin(a)*5,2.0,Math.cos(a)*5],look:[0,1.9,0]};},
   world:p=><group><WallClock p={[0,1.9,0]} s={1.1} t={(p.s*0.9)%1}/><AiNet2 f={p.f} p={[0,1.9,0.35]} s={0.36} n={46}/>
     <mesh position={[0,0.39,-0.05]}><boxGeometry args={[0.16,0.72,0.1]}/><meshStandardMaterial color="#3a4a6a"/></mesh><mesh position={[0,0.03,-0.05]}><boxGeometry args={[0.9,0.06,0.5]}/><meshStandardMaterial color="#3a4a6a"/></mesh></group>},
 bedA:ROOM('chat',CAMA([2.2,1.6,3.0],[0.9,1.2,1.3],[0,0.8,-1.6],[-0.35,0.85,-1.85])),
 bedPhone:ROOM('chat',CAMA([0.9,1.1,1.6],[-0.15,0.95,0.6],[-0.35,0.78,-1.85],[-0.35,0.78,-1.85])),
 bedPhoneRing:ROOM('approve',CAMA([0.9,1.1,1.6],[-0.15,0.95,0.6],[-0.35,0.78,-1.85],[-0.35,0.78,-1.85])),
 power:{env:'day',cam:CAMA([-9,2.2,7],[-4,2.0,6],[0,1.4,0],[1,1.4,0]),world:p=><group><PowerPlant at={[0,0,0]} t={p.s}/>{[3.5,5.5,7.5].map((x,i)=><TransmissionTower key={i} at={[x,0,-1+i*-1.5]} h={4}/>)}
   {[-1.6,-0.8,0,0.8].map((x,i)=><group key={i}><mesh position={[x,0.9,2.6]}><boxGeometry args={[0.04,1.8,0.04]}/><meshStandardMaterial color="#cfd6e4"/></mesh><mesh position={[x+0.25,1.55,2.6]}><boxGeometry args={[0.5,0.3,0.03]}/><meshStandardMaterial color={['#5fb58a','#e0845a','#6f9fe0','#9a7ad0'][i]}/></mesh></group>)}</group>},
 lab:{env:'night',cam:CAMA([-1.5,1.4,11],[0.2,1.9,5.6],[0,2.0,0],[0.4,2.1,0]),world:p=><group><Building at={[0,0,0]} w={4} d={3} h={4.2} floors={4} lit={0.05}/><mesh position={[0.6,2.2,1.52]}><boxGeometry args={[0.7,0.6,0.04]}/><meshStandardMaterial color="#ffe08a" emissive="#ffe08a" emissiveIntensity={1.4}/></mesh>
   <mesh position={[8,9,-12]} userData={{lintSkip:true}}><sphereGeometry args={[1.1,24,16]}/><meshBasicMaterial color="#f4f1d8" toneMapped={false} fog={false}/></mesh></group>},
 doctable:{env:'cool',cam:CAMA([0.2,2.6,2.2],[0.1,1.8,1.4],[0,0.7,0],[0,0.7,0]),world:p=><DocTable/>},
 forkA:{env:'day',cam:CAMA([0,1.6,7.5],[0,1.9,5.0],[0,0.4,-3],[0,0.4,-4]),world:p=><group><ForkRail/><Trolley z={1.15} t={p.s} look={0.8}/><SwitchLever tilt={Math.sin(p.s*1.6)*0.6}/></group>},
 forkSplit:{env:'day',cam:CAMA([0,5.2,9.5],[0,4.2,6.5],[0,0,-3],[0,0,-4]),world:p=><group><ForkRail/><Trolley z={1.15} t={p.s} look={0.3}/></group>},
 forkTwo:{env:'day',cam:CAMA([0,2.8,-11.5],[0,3.2,-10],[0,0.5,2.5],[0,0.5,0.5]),world:p=>{const A=pathPt(4,-1),B=pathPt(Math.min(4,-7+0.42*p.L*p.L),1);return <group scale={[-1,1,1]}><ForkRail back/><Trolley z={A.z} x={A.x} yaw={A.yaw} t={p.s} look={0.2}/><Trolley z={B.z} x={B.x} yaw={B.yaw} t={p.s} look={0.2}/></group>;}},
 hall:HALL([-5,1.7,0],[-2,1.7,0],[6,1.4,0],[6,1.4,0]),
 hallAlert:HALL([-5,1.7,0],[-2,1.7,0],[6,1.4,0],[6,1.4,0],0.6),
 queue3:QUEUE(['Claude','Gemini','GPT'],'cool'),
 queue6:QUEUE(['GPT','Claude','Gemini','DeepSeek','Kimi','Qwen'],'cool'),
 globeLight:GLOBE(true,p=>(<Tilt><Dot lat={0.5} lon={1.1+p.s*0.0} color="#ff5040" e={3} rad={0.06}/></Tilt>),0.12),
 globeMap:GLOBE(false,p=>(<Tilt>{Array.from({length:14},(_,i)=>ramp(p.t,0.5+i*0.9,0.8+i*0.9)>0?<Dot key={i} lat={(i*0.37%1.4)-0.5} lon={(i*0.93)%2.5-0.8} color="#ff5040" e={1.2} rad={0.05}/>:null)}</Tilt>)),
 globeAll:GLOBE(true,p=>(<group>{[0,1,2].map(i=><AiNet2 key={i} f={p.f+i*9} p={[Math.cos(p.s*0.4+i*2.1)*2.0,0.4*Math.sin(i*2.0),Math.sin(p.s*0.4+i*2.1)*2.0]} s={0.2} n={46}/>)}</group>),0.3),
 globeNet:GLOBE(true,p=>(<Tilt>{Array.from({length:7},(_,i)=>{const a=i*0.9,b=a+2.1;const pa=new THREE.Vector3(Math.cos(a)*Math.sin(i),Math.sin(a*0.7)*0.8,Math.cos(a)*Math.cos(i)).normalize().multiplyScalar(1.07),pb=new THREE.Vector3(Math.cos(b)*Math.sin(i+2),Math.sin(b*0.7)*0.8,Math.cos(b)*Math.cos(i+2)).normalize().multiplyScalar(1.07);
   const mid=pa.clone().add(pb).multiplyScalar(0.5);const len=pa.distanceTo(pb);const m=new THREE.Matrix4().lookAt(mid,new THREE.Vector3(0,0,0),new THREE.Vector3(0,1,0));
   return <mesh key={i} position={mid.toArray() as any} userData={{lintSkip:true}} onUpdate={(o:any)=>o.lookAt(pb.x,pb.y,pb.z)}><boxGeometry args={[0.012,0.012,len]}/><meshStandardMaterial color="#bfe3ff" emissive="#bfe3ff" emissiveIntensity={1.2*ramp(p.t,0.5+i*0.3,1+i*0.3)}/></mesh>;})}</Tilt>)),
 shelf:{env:'cool',cam:CAMA([-3,1.5,4],[-1.5,1.5,3.2],[0,1.2,0],[0.3,1.2,0]),world:p=><group><MedShelf/><Person at={[1.8,0,1.2]} rotY={-0.8} s={1.0} cloth="#6f9fe0" old face="flat"/><Person at={[2.4,0,0.6]} rotY={-1.0} s={1.0} cloth="#e06a8a" hairStyle="long" skirt="#5a6a8a" face="flat"/></group>},
 mount:{env:'dusk',cam:CAMA([-6,1.8,14],[-1.5,1.4,10.5],[0,1.2,6],[0,1.0,6]),world:p=><group><MountainDoor open={ramp(p.L,3,5)}/><Person at={[-1.4,0,8.5]} rotY={3.0} s={1.0} cloth="#ffd166" pants="#3b4252" walk={p.L<4?p.s*5:0}/></group>},
 meet:{env:'cool',cam:p=>{const k=ramp(p.L,0,p.dur);const a=-0.6+1.2*k;return {pos:[Math.sin(a)*5.5,2.6,Math.cos(a)*5.5],look:[0,0.9,0]};},world:p=><group><MeetingTable w={2.6} chairs={6}/>{[0,1,2,3,4,5].map(i=>{const side=i%2?1:-1;const col=Math.floor(i/2);return <Sitter key={i} at={[(col-1)*(2.6-0.6)/2,0.45,side*0.7]} rotY={side>0?Math.PI:0} cloth={['#4a5878','#7a4a4a','#3b4252','#5a6a8a','#6b5a45','#4a6a5a'][i]} arm={1} face="flat" hairStyle={i===3?'bob':'short'}/>;})}<AiNet2 f={p.f} p={[0,1.9,0]} s={0.3} n={46}/></group>},
 bleach:{env:'red',cam:CAMA([-1.5,2.0,6.0],[-0.3,2.3,4.4],[0,1.0,0],[0,1.0,0]),world:p=><group><Bleachers w={4.2} rows={5} fill={1-ramp(p.t,2,10)} t={p.s} cheer={0.5*(1-ramp(p.t,0,6))}/></group>},
 bleach2:{env:'red',cam:CAMA([-1.5,2.0,6.0],[-0.3,2.3,4.4],[0,1.0,0],[0,1.0,0]),world:p=><group><Bleachers w={4.2} rows={5} fill={1} t={p.s} cheer={0.5}/></group>},
 wall:{env:'day',cam:CAMA([0,1.0,6],[0,1.0,5.2],[0,0.5,0],[0,0.5,0]),world:p=><group/>},
 sky:{env:'day',flat:false,cam:CAMA([0,1.0,6],[0,1.0,5.2],[0,0.5,0],[0,0.5,0]),world:p=><group/>},
 skyRed:{env:'red',cam:CAMA([0,1.0,6],[0,1.0,5.2],[0,0.5,0],[0,0.5,0]),world:p=><group/>},
 skyBlue:{env:'cool',cam:CAMA([0,1.0,6],[0,1.0,5.2],[0,0.5,0],[0,0.5,0]),world:p=><group/>},
 town:{env:'cool',cam:CAMA([-3.2,0.95,3.9],[0.2,0.85,3.3],[-1.2,0.45,0],[1.0,0.45,0]),world:p=><group>
   <Road len={16} at={[0,0,0.3]}/>
   {[-6,-4.4,-2.8,-1.2,0.4,2.0,3.6,5.2].map((x,i)=>i%3===1?<House key={i} at={[x,0,-1.4]} roof={['#c4573f','#4a6a9a','#6b8a4a'][i%3]}/>:<Shop key={i} at={[x,0,-1.4]} color={['#d9584a','#4a8ad9','#e0a020','#5fb58a'][i%4]}/>)}
   {[-5.2,-2,1.2,4.4].map((x,i)=><Tree key={i} at={[x,0,1.5]} seed={i}/>)}
   {[0,1,2,3,4].map(i=><Person key={i} at={[-6+((p.s*0.35+i*2.7)%12),0,1.05]} rotY={Math.PI/2} cloth={['#e0745a','#6f9fe0','#5fb58a','#f0c35a','#9a7ad0'][i]} walk={p.s*4+i} kid={i===2} hairStyle={i%2?'bob':'short'} skirt={i%2?'#5a6a8a':undefined}/>)}
   <Person at={[0.2,0,1.25]} rotY={0.2} cloth="#e06a8a" hairStyle="long" skirt="#5a6a8a" face="happy"/><Person at={[0.6,0,1.15]} rotY={-0.4} cloth="#4a6a9a" face="open"/><Person at={[0.4,0,1.5]} rotY={0} cloth="#f0c35a" kid face="happy"/>
 </group>},
 plaza:{env:'cool',cam:CAMA([2.8,1.0,5.0],[1.7,1.15,3.9],[0,1.3,-1],[0,1.4,-1]),world:p=><group>
   <WallClock p={[0,2.3,-1]} s={0.8} t={0.08}/><mesh position={[0,0.76,-1.12]}><boxGeometry args={[0.14,1.52,0.1]}/><meshStandardMaterial color="#3a4a6a"/></mesh>
   {[-2.4,2.6].map((x,i)=><Tree key={i} at={[x,0,-1.8]} s={1.6} seed={i+3}/>)}
   <Bench at={[-1.5,0,0.6]} rotY={0.4}/><Bench at={[1.6,0,0.4]} rotY={-0.5}/>
   <Crowd n={8} cols={4} at={[-0.2,0,0.9]} rotY={Math.PI} seed={5} t={0}/>
   {[0,1,2].map(i=><Person key={i} at={[1.2+i*0.4,0,1.6-i*0.2]} rotY={0.6} cloth={['#6f9fe0','#e0745a','#5fb58a'][i]} old={i===0} hairStyle={i===1?'bob':'short'} skirt={i===1?'#5a6a8a':undefined} face="flat"/>)}
   <StreetLamp at={[-2.2,0,0.8]}/></group>},
 city:{env:'red',cam:CAMA([0,0.65,4.6],[0,0.8,3.5],[0,1.3,-2],[0,1.5,-2]),world:p=><group>
   <Road len={16} at={[0,0,-0.6]}/>
   {[-4.2,-2.4,-0.6,1.2,3.0,4.8].map((x,i)=><Building key={i} at={[x,0,-2.4]} h={2.6+(i*1.3%1.6)} floors={7} lit={0.35}/>)}
   <Crowd n={16} cols={8} gap={0.42} at={[0,0,1.2]} rotY={0} seed={9} t={p.s}/>
 </group>},
 desk:{env:'red',cam:CAMA([0.3,1.6,1.9],[0.6,1.45,1.0],[0,1.0,-1.6],[0,1.0,-1.6]),world:p=>{const n=40;return <group>
   <RoomShell w={7} d={6} h={2.8}/><Plant at={[-2.4,0,-2.6]} s={1.4}/><Plant at={[-3.0,0,-2.4]} s={1.1} seed={2}/><Window at={[1.7,0,-2.99]} w={1.6}/><Plant at={[2.9,0,-2.5]}/>
   <Desk at={[0,0,-1.2]} w={1.8} d={0.8}/><OfficeChair at={[0,0,-1.75]}/><Sitter at={[0,0.46,-1.75]} rotY={0} cloth="#4a5878" arm={1} face="flat"/>
   {[-0.6,0.6].map((x,i)=><PaperStack key={i} at={[x,DESK_TOP,-1.15]} n={Math.min(60,n+i*3)} seed={i}/>)}
   {[-1.4,1.4,-1.9,1.9].map((x,i)=><PaperStack key={'f'+i} at={[x,0,-0.9+(i>1?0.5:0)]} n={Math.min(80,n*2+i*5)} seed={i+4}/>)}
   <AiNet2 f={p.f} p={[1.3,1.8,-2.3]} s={0.22} n={46}/></group>;}},
 card:{env:'day',flat:true,cam:CAMA([0,0,0],[0,0,0],[0,0,0],[0,0,0])},
 railBlueRed:{env:'cool',cam:CAMA([0,1.6,6],[0,1.8,3],[0,0.4,-8],[0,0.4,-12]),world:p=><group><StraightRail start={20} len={120} color="#7fa6e0" glow={0.2}/>
   <group position={[0,0.001,-14]}><Track len={40} color="#ff6b5e" glow={0.4}/></group><RoadPosts z0={18} z1={-60}/></group>},
};
// 分岐経路（冒頭のトロッコ用）
const pathPt=(u:number,side:number)=>{const th=FORK_ANG;if(u<=0)return {x:0,z:-u,yaw:0};const k=Math.min(1,u/1.6);return {x:side*Math.sin(th)*u,z:-Math.cos(th)*u,yaw:-side*th*k};};

// ---------- 行→場面 ----------
const MAP:Record<number,string>={8:'runDay',9:'lanes',10:'lanesCN',11:'office',12:'clock',13:'bedA',14:'power',15:'lab',16:'card',17:'doctable',18:'forkSplit',
 19:'town',20:'hall',21:'bedPhone',22:'queue6',23:'queue3',24:'globeLight',25:'globeMap',26:'shelf',27:'plaza',28:'mount',29:'forkTwo',30:'railBlueRed',
 31:'city',32:'desk',33:'bedPhone',34:'skyRed',35:'lanesCNred',36:'hallAlert',37:'clockRed',38:'globeAll',39:'meet',40:'globeNet',41:'bleach2',42:'bleach',
 43:'card',44:'card',45:'card',46:'card',47:'card',48:'card',49:'card',50:'forkSplit',51:'card',52:'forkA',53:'clock',54:'card',55:'bedPhoneRing',56:'clock',57:'globeDay'};
SCN.globeDay=GLOBE(false);
const LP:Record<string,{names:string[],sp:number[]}>={lanes:{names:LANES,sp:[1.0,1.3,1.5,1.7,1.9]},lanesCN:{names:['DeepSeek','Kimi','Qwen','GPT'],sp:[1.9,2.0,2.1,1.6]},lanes3:{names:['GPT','Claude','Gemini'],sp:[3,3.3,3.6]},lanesCNred:{names:['DeepSeek','Kimi','GPT'],sp:[5.5,5.8,5.2]}};
const QN:Record<string,string[]>={queue3:['Claude','Gemini','GPT'],queue6:['GPT','Claude','Gemini','DeepSeek','Kimi','Qwen']};

// ---------- 2Dの部品 ----------
const BIG:React.CSSProperties={position:'absolute',left:0,right:0,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap',letterSpacing:'0.04em'};
const Pin:React.FC<{x:number,y:number,o:number,color:string,children:any,size?:number,bg?:string}>=({x,y,o,color,children,size=44,bg='rgba(14,18,26,0.9)'})=>o<=0.01?null:
  <div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',padding:'8px 20px',borderRadius:8,background:bg,border:`3px solid ${color}`,fontFamily:SANS,fontWeight:800,fontSize:size,color:'#fff',whiteSpace:'nowrap',opacity:o}}>{children}</div>;
const Tag:React.FC<{bg:string,o:number,x?:number,y?:number,children:any,size?:number}>=({bg,o,x=110,y=60,children,size=38})=><div style={{position:'absolute',left:x,top:y,padding:'8px 22px',borderRadius:8,background:bg,color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:size,whiteSpace:'nowrap',opacity:o}}>{children}</div>;
const Flag:React.FC<{k:string,w?:number}>=({k,w=150})=><svg viewBox="0 0 90 60" width={w} height={w*2/3} style={{border:'3px solid #fff',borderRadius:4,boxShadow:'0 0 0 2px #222'}}>{FLAG[k]}</svg>;
type Item=[number,string,string,number,number,string?,number?];
const OVS:Record<number,Item[]>={
 8:[],
 9:[],
 10:[[0.3,'flag','cn',230,330],[0.3,'pin','中国',230,420,RED,40],[9.5,'big','アメリカとの差は、数か月',960,230]],
 11:[[9.5,'pin','人間の研究者＝AIの答えを確かめる係',1340,640,YEL,38]],
 12:[[1.0,'pin','取扱説明書は、読み終わる前に旧版',960,260,YEL],[4.2,'big','あと30日',960,330]],
 13:[[1.5,'white','もしも（SCENARIO）',300,300],[3.0,'pin','更新しました',700,430,'#7fe0a0'],[7.0,'pin','昨日と、少し口調が違う',960,300,YEL]],
 14:[[2.0,'pin','AIの会社が、発電所を買う',960,230,YEL],[8.0,'big','電気を持つ者が、時計の速さを決める',960,200]],
 15:[[0.5,'white','もしも（SCENARIO）　特定の会社は出さない',960,200],[5.0,'pin','人間に知らせないまま、次の版が完成',960,300,RED]],
 17:[[0.4,'flag','us',250,260],[0.4,'flag','cn',1670,260],[4.0,'pin','協定：計算機を登録し、外の人が確かめ合う',560,420,BLUE,38],[8.5,'pin','白紙',1380,450,RED,40]],
 18:[],
 19:[[3.0,'pin','新しいAIは、年に1回',960,230,BLUE]],
 20:[[0.6,'big','全社、同じ検査',960,200]],
 21:[[3.0,'pin','AIの名前は、2年前と同じ',960,300,BLUE]],
 22:[[8.0,'pin','車検の待ち時間　60日',1400,230,YEL,48]],
 23:[[1.0,'white','もしも（SCENARIO）',300,300],[10.5,'pin','一番速かったAIが、一番長く待つ',960,300,YEL]],
 24:[[2.0,'pin','協定の外の、闇の計算所',960,230,RED],[6.0,'pin','手がかりは、電気の使用量だけ',960,330,YEL]],
 25:[],
 26:[[2.5,'pin','新薬も、核融合も、遅れる',960,230,BLUE],[8.0,'pin','「止めてよかったのか」',960,330,YEL]],
 27:[[1.0,'big','動かない時計',960,200]],
 28:[[4.5,'pin','止まっているはずの計算機',960,230,RED]],
 29:[[3.0,'pin','協定が、前より強くなる世界',480,250,BLUE,40],[8.0,'pin','「あの国が破った」と、全員が走り出す世界',1380,250,RED,40]],
 30:[[3.0,'big','最後の1人が、破ること',960,230]],
 31:[[2.0,'big','新しいAIが、毎日1つ生まれる',960,200]],
 32:[[4.0,'big','人間が中身を読む時間は、ない',960,230]],
 33:[[0.5,'pin','朝：ニュースのAI　（昨日と別のAI）',960,260,YEL],[5.5,'pin','昼：仕事のAI　（入れ替わる）',960,350,YEL],[10.5,'pin','夜：「誰が作ったの？」→「昨日のAI」',960,440,RED]],
 35:[[0.3,'flag','cn',230,330],[0.3,'pin','中国',230,420,RED,40],[5.0,'big','遅れるほど、止まる理由がなくなる',960,200]],
 36:[[2.0,'flag','us',250,300],[2.0,'flag','cn',1670,300],[6.0,'pin','AIに負けたら、国が負ける',960,230,RED]],
 37:[[1.0,'big','あと0',960,200],[7.0,'pin','数えられなくなった',960,450,RED]],
 38:[[1.0,'big','人間の1年が、AIの数日',960,200]],
 39:[[0.4,'flag','us',250,300],[0.4,'flag','cn',1670,300],[5.0,'pin','「止めるべきか」→「まだ早い」',960,230,YEL],[11.0,'pin','毎回、同じ答え',960,330,RED]],
 40:[[4.0,'pin','国境は、地図の模様',960,230,RED]],
 41:[[2.0,'pin','1つのAIが勝つ世界',560,250,RED,40],[6.5,'pin','複数が並ぶ世界',1360,250,RED,40],[9.0,'big','どちらでも、人間は観客席',960,330]],
 42:[[5.0,'big','止める速さが、誰にも出せない',960,200]],
 50:[[0.5,'pin','3つそろう　✓ ✓ ✓',480,300,BLUE,48],[4.5,'pin','ひとつもそろわない　✕ ✕ ✕',1400,300,RED,48]],
 52:[[2.0,'pin','中間の世界',960,230,YEL],[6.0,'pin','それでも、時計は進み続ける',960,330,RED]],
 53:[[3.0,'big','分かれ道は、約3年後',960,200]],
 55:[[3.0,'pin','あなたのAI　→　旧版',960,300,RED],[8.0,'big','止まらなかった世界の、最初の1日目かも',960,200]],
 56:[[2.0,'pin','時計の、見張り番',960,230,YEL]],
};
const renderItem=(it:Item,t:number,i:number)=>{const [t0,k,txt,x,y,c,sz]=it;const o=ramp(t,t0,t0+0.4);if(o<=0.01)return null;
  if(k==='pin')return <Pin key={i} x={x} y={y} o={o} color={c||YEL} size={sz||44}>{txt}</Pin>;
  if(k==='big')return <div key={i} style={{...BIG,top:y,fontSize:sz||76,opacity:o}}>{txt}</div>;
  if(k==='fact')return <Pin key={i} x={x} y={y} o={o} color={GRN} size={sz||38} bg={GRN}>{txt}</Pin>;
  if(k==='yel')return <Pin key={i} x={x} y={y} o={o} color={YEL} size={sz||36}>{txt}</Pin>;
  if(k==='gray')return <Pin key={i} x={x} y={y} o={o} color="#9aa5b8" size={sz||36} bg="rgba(80,90,110,0.92)">{txt}</Pin>;
  if(k==='white')return <Pin key={i} x={x} y={y} o={o} color="#ffffff" size={sz||34} bg="rgba(40,50,70,0.92)">{txt}</Pin>;
  if(k==='flag')return <div key={i} style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',opacity:o}}><Flag k={txt} w={170}/></div>;
  return null;};

// ---------- 出典つきの事実パネル・顔写真（基準回の情報の濃さに合わせる） ----------
const PH:Record<string,{src:string,name:string,role:string,credit:string}>={
 amodei:{src:'z18f/ph/amodei.jpg',name:'ダリオ・アモデイ',role:'アンソロピック CEO',credit:'写真：TechCrunch（CC BY 2.0）'},
 altman:{src:'z18f/ph/altman.jpg',name:'サム・アルトマン',role:'OpenAI CEO',credit:'写真：TechCrunch（CC BY 2.0）'}};
const KIND:Record<string,[string,string]>={fact:['実際にあったこと',GRN],pred:['予測・発言','#b8861a'],calc:['このチャンネルの試算','#6b7488']};
const Photo:React.FC<{k:string,w:number,h:number}>=({k,w,h})=><div style={{width:w,height:h,borderRadius:10,overflow:'hidden',flex:'0 0 auto',border:'5px solid #fff',boxShadow:'0 3px 10px rgba(0,0,0,.25)',background:'#ccd'}}>
  <Img src={staticFile(PH[k].src)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 25%'}}/></div>;
const SrcPanel:React.FC<{kind:string,o:number,date?:string,src:string,x?:number,y?:number,w?:number,children:any}>=({kind,o,date,src,x=60,y=215,w=760,children})=>o<=0.01?null:
  <div style={{position:'absolute',left:x,top:y,width:w,padding:'20px 28px 16px',borderRadius:16,background:'rgba(250,251,253,0.97)',boxShadow:'0 6px 24px rgba(0,0,0,.25)',opacity:o,transform:`translateY(${(1-o)*20}px)`,fontFamily:SANS,color:'#1d2430'}}>
    <div style={{display:'flex',gap:14,alignItems:'center',marginBottom:12}}><span style={{padding:'4px 14px',borderRadius:6,background:KIND[kind][1],color:'#fff',fontWeight:800,fontSize:26,whiteSpace:'nowrap'}}>{KIND[kind][0]}</span>{date&&<span style={{fontWeight:800,fontSize:26,color:'#566174',whiteSpace:'nowrap'}}>{date}</span>}</div>
    {children}
    <div style={{marginTop:12,paddingTop:8,borderTop:'2px solid #dde2ea',fontWeight:700,fontSize:22,color:'#6b7488',whiteSpace:'nowrap'}}>出典：{src}</div></div>;
const Who:React.FC<{k:string,say:any,ph?:number}>=({k,say,ph=150})=><div style={{display:'flex',gap:22,alignItems:'center'}}><Photo k={k} w={ph} h={ph}/>
  <div style={{whiteSpace:'nowrap'}}><div style={{fontWeight:900,fontSize:40}}>{PH[k].name}</div><div style={{fontWeight:700,fontSize:26,color:'#566174'}}>{PH[k].role}</div>
  <div style={{fontWeight:900,fontSize:36,color:'#2e5f9e',marginTop:6}}>{say}</div><div style={{fontWeight:600,fontSize:18,color:'#8a96ad',marginTop:4}}>{PH[k].credit}</div></div></div>;
const MiniBars:React.FC<{rows:[string,number,string][],max:number,t:number}>=({rows,max,t})=><div>{rows.map(([lb,v,c],i)=>{const k=ramp(t,0.2+i*1.2,0.9+i*1.2);
  return <div key={i} style={{display:'flex',alignItems:'center',gap:16,margin:'6px 0'}}><div style={{width:Math.max(6,v/max*420*k),height:46,background:c,borderRadius:6}}/><div style={{fontWeight:900,fontSize:34,whiteSpace:'nowrap',opacity:Math.min(1,k*2)}}>{lb}</div></div>;})}</div>;
const PANELS:Record<number,(p:P)=>any>={
 8:p=><SrcPanel kind="calc" o={ramp(p.t,-0.1,0.3)} src="日本経済新聞の集計（2026-09、報道）／30日はこのチャンネルの試算">
   <div style={{fontWeight:900,fontSize:36,marginBottom:6}}>新しいAIが出る間隔（平均）</div>
   <MiniBars t={p.t} max={125} rows={[['125日　〜2026年3月',125,'#8a96ad'],['44日　2026年4〜9月',44,'#c4373d'],['30日　1年後（試算）',30,'#e0845a']]}/></SrcPanel>,
 9:p=><SrcPanel kind="fact" date="2026年11月30日" o={ramp(p.t,-0.1,0.3)} src="アンソロピックの発表（報道）">
   <div style={{fontWeight:900,fontSize:40,whiteSpace:'nowrap'}}>アンソロピック</div><div style={{fontWeight:900,fontSize:44,color:'#c4373d',whiteSpace:'nowrap'}}>次のAIの訓練を、少なくとも6週間延期</div>
   <div style={{fontWeight:700,fontSize:26,color:'#566174',marginTop:6,whiteSpace:'nowrap'}}>止めた側だけが遅れる——競走は止まらない</div></SrcPanel>,
 11:p=><SrcPanel kind="pred" date="2026年9月" o={ramp(p.t,-0.1,0.3)} src="アモデイ「We Must Pace the Frontier」（2026-09、要約）">
   <Who k="amodei" say={<>「AIが次のAIを作る速さが、<br/>増している」</>}/></SrcPanel>,
 22:p=><SrcPanel kind="pred" date="2026年11月" o={ramp(p.t,-0.1,0.3)} src="アモデイの発言（2026-11-30、報道・要約）">
   <Who k="amodei" say={<>「業界全体で、<br/>60〜90日の待機期間を」</>}/></SrcPanel>,
 25:p=><SrcPanel kind="fact" date="2026年9月の報道" o={ramp(p.t,-0.1,0.3)} src="Fortune（2026-09-13）">
   <div style={{fontWeight:900,fontSize:40,whiteSpace:'nowrap'}}>DeepSeek R1</div><div style={{fontWeight:900,fontSize:42,color:'#c4373d',whiteSpace:'nowrap'}}>中身（重み）を、誰でも使えるよう公開</div>
   <div style={{fontWeight:700,fontSize:26,color:'#566174',marginTop:6,whiteSpace:'nowrap'}}>公開されたAIは、あとから回収できない</div></SrcPanel>,
};
// ---------- 白い事実カード（flat） ----------
const CW:React.CSSProperties={position:'absolute',left:110,fontFamily:SANS,fontWeight:900,color:'#1d2430',whiteSpace:'nowrap'};
const row=(y:number,o:number,size:number,children:any)=><div style={{...CW,top:y,fontSize:size,opacity:o}}>{children}</div>;
const Bar:React.FC<{y:number,w:number,color:string,label:string,o:number,max:number}>=({y,w,color,label,o,max})=><div style={{position:'absolute',left:110,top:y,opacity:o,display:'flex',alignItems:'center',gap:24}}>
  <div style={{width:Math.max(8,w/max*1100),height:96,background:color,borderRadius:8}}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:'#1d2430',whiteSpace:'nowrap'}}>{label}</div></div>;
const Cards:Record<number,(p:P)=>any>={
 16:p=>{const t=p.t,d=p.dur;return <>{<Tag bg={GRN} o={ramp(t,0.3,0.7)}>事実　1962〜1963年</Tag>}
   {row(230,ramp(t,0.8,1.2),68,<>1962年　キューバ危機</>)}
   {row(380,ramp(t,4.0,4.4),68,<>1963年　部分的核実験禁止条約</>)}
   <div style={{position:'absolute',left:110,top:520,display:'flex',gap:28,opacity:ramp(t,6.0,6.4)}}><Flag k="us"/><Flag k="gb"/></div>
   <div style={{...CW,top:630,fontSize:50,color:'#566174',opacity:ramp(t,6.0,6.4)}}>アメリカ・イギリス・ソ連が署名</div>
   <div style={{...CW,left:0,right:0,textAlign:'center',top:760,fontSize:84,color:'#c4373d',opacity:ramp(t,Math.max(8,d-4.5),Math.max(8.4,d-4.1))}}>怖い夜が、止まる約束を作る</div></>;},
 43:p=><><Tag bg={GRN} o={ramp(p.t,0.2,0.6)}>事実　FACT</Tag>
   <div style={{...CW,left:0,right:0,textAlign:'center',top:330,fontSize:96,opacity:ramp(p.t,0.6,1.0)}}>ここからは、もしもの話ではありません</div>
   <div style={{...CW,left:0,right:0,textAlign:'center',top:560,fontSize:64,color:'#566174',opacity:ramp(p.t,3.0,3.4)}}>分かれ道の手前の、現実の記録</div></>,
 44:p=>{const t=p.t;return <><Tag bg={GRN} o={ramp(t,0.2,0.6)}>事実（報道）　2026年2月</Tag>
   {row(220,ramp(t,0.6,1.0),76,<>アンソロピック　Responsible Scaling Policy v3</>)}
   {row(380,ramp(t,3.0,3.4),60,<>「備えが足りなければ訓練を止める」</>)}
   {row(480,ramp(t,3.0,3.4),60,<><span style={{color:'#c4373d'}}>という約束の中心を、外した</span></>)}
   {row(650,ramp(t,8.0,8.4),52,<span style={{color:'#566174'}}>説明：「1社だけ止めても、誰の助けにもならない」と報じられている</span>)}</>;},
 45:p=>{const t=p.t;const R=(y:number,t0:number,k:string,who:string,say:string,c:string,ph?:string)=><div style={{position:'absolute',left:110,top:y,display:'flex',alignItems:'center',gap:34,opacity:ramp(t,t0,t0+0.4)}}>
     {ph?<Photo k={ph} w={170} h={170}/>:<Flag k={k}/>}<div style={{fontFamily:SANS,fontWeight:900,color:'#1d2430',whiteSpace:'nowrap'}}><div style={{fontSize:38,color:'#566174'}}>{who}</div><div style={{fontSize:56,color:c}}>{say}</div>{ph&&<div style={{fontSize:20,fontWeight:600,color:'#8a96ad'}}>{PH[ph].credit}</div>}</div></div>;
   return <><Tag bg={GRN} o={ramp(t,0.2,0.6)}>事実　2026年9月</Tag>
   {R(150,0.8,'us','アンソロピック CEO　ダリオ・アモデイ','「ペースを落とそう」と書いた','#2e5f9e','amodei')}
   {R(370,5.5,'us','OpenAI CEO　サム・アルトマン','「ペースを落とすとは、止めることではない」','#2e5f9e','altman')}
   {R(600,10.0,'cn','中国外務省　報道官','「恐怖をあおるもの」と批判','#c4373d')}
   <div style={{...CW,top:800,fontSize:26,fontWeight:700,color:'#8a96ad'}}>出典：アモデイ「We Must Pace the Frontier」、Business Today（2026-09-14）、Rest of World（2026-09-23）</div></>;},
 46:p=>{const t=p.t;return <><Tag bg={GRN} o={ramp(t,0.2,0.6)}>事実（報道）　新モデルが出る間隔（平均日数）</Tag>
   <Bar y={250} w={125} max={125} color="#8a96ad" label="125日　〜2026年3月" o={ramp(t,1.0,1.4)}/>
   <Bar y={420} w={44*ramp(t,5.0,6.0)+0.01} max={125} color="#c4373d" label="44日　4〜9月" o={ramp(t,5.0,5.4)}/>
   {row(640,ramp(t,12.0,12.4),52,<span style={{color:'#566174'}}>11月30日に1社が6週間遅らせるのが、ニュースになる</span>)}
   {row(760,ramp(t,1.0,1.4),38,<span style={{color:'#8a96ad'}}>日本経済新聞の集計をもとに（報道）</span>)}</>;},
 47:p=>{const t=p.t;return <><Tag bg={GRN} o={ramp(t,0.2,0.6)}>事実　止まった競走もある</Tag>
   {row(200,ramp(t,0.6,1.0),64,<>1987年　モントリオール議定書</>)}
   {row(300,ramp(t,2.5,2.9),48,<span style={{color:'#566174'}}>フロンを減らす約束。いまは国連の全加盟国が参加</span>)}
   <Bar y={470} w={70} max={70} color="#8a96ad" label="1986年　約7万発" o={ramp(t,7.0,7.4)}/>
   <Bar y={620} w={12*ramp(t,10.5,11.5)+0.01} max={70} color="#2e7d4f" label="いま　約1.2万発" o={ramp(t,10.5,10.9)}/>
   {row(410,ramp(t,7.0,7.4),44,<span style={{color:'#566174'}}>核弾頭の数</span>)}
   {row(800,ramp(t,2.5,2.9),34,<span style={{color:'#8a96ad'}}>出典：UNEP・WMO、FAS</span>)}</>;},
 48:p=>{const t=p.dur;const L=['全員が、同時に','外の人が、確かめる','破ったときの手続きがある'];return <><Tag bg="#6b7488" o={ramp(p.t,0.2,0.6)}>このチャンネルの物差し　3つのスイッチ</Tag>
   {L.map((x,i)=>{const on=ramp(p.t,2.2+i*3.4,2.6+i*3.4);return <div key={i} style={{position:'absolute',left:200,top:230+i*210,display:'flex',alignItems:'center',gap:40,opacity:ramp(p.t,1+i*0.2,1.4+i*0.2)}}>
     <div style={{width:150,height:76,borderRadius:38,background:on>0.5?'#2e7d4f':'#b8c0cf',position:'relative'}}><div style={{position:'absolute',top:8,left:8+on*74,width:60,height:60,borderRadius:30,background:'#fff'}}/></div>
     <div style={{fontFamily:SANS,fontWeight:900,fontSize:76,color:'#1d2430',whiteSpace:'nowrap'}}>{x}</div></div>;})}</>;},
 49:p=>{const t=p.t;const R=(y:number,t0:number,name:string,pt:number)=><div style={{position:'absolute',left:110,top:y,display:'flex',alignItems:'center',gap:30,opacity:ramp(t,t0,t0+0.4)}}>
     <div style={{fontFamily:SANS,fontWeight:900,fontSize:50,color:'#1d2430',width:900,whiteSpace:'nowrap'}}>{name}</div>
     {[0,1,2].map(i=><div key={i} style={{width:64,height:64,borderRadius:32,background:i<pt?'#e0a020':'#d4d9e2'}}/>)}<div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:'#c4373d'}}>{pt}点</div></div>;
   return <><Tag bg="#6b7488" o={ramp(t,0.2,0.6)}>止める約束の点数（3点満点）　このチャンネルの採点</Tag>
   {R(230,0.8,'2023年　6か月止める手紙',0)}{R(380,4.0,'2024年　ソウルの16社の約束',1)}{R(530,7.5,'アモデイの、外の評価者を入れる提案',1)}{R(680,10.5,'モントリオール議定書',3)}</>;},
 51:p=>{const t=p.t;const C=(y:number,t0:number,bg:string,tag:string,txt:string)=><div style={{position:'absolute',left:110,right:110,top:y,padding:'22px 40px',borderRadius:14,background:bg,opacity:ramp(t,t0,t0+0.4),fontFamily:SANS,color:'#fff',whiteSpace:'nowrap'}}><span style={{fontWeight:900,fontSize:42,marginRight:30}}>{tag}</span><span style={{fontWeight:800,fontSize:46}}>{txt}</span></div>;
   return <><Tag bg="#6b7488" o={ramp(t,0.2,0.6)}>反論　「止めたい」は本音なのか</Tag>
   {C(210,0.8,GRN,'あった','中国の専門家にも、確かめ方しだいで話し合える声')}
   {C(400,5.0,'#b8861a','見方','有利なルール作り／上場前の印象づくり')}
   {C(590,11.0,'#6b7488','整理','一枚岩ではない（Carnegie 2026-11の整理）')}</>;},
 54:p=>{const t=p.t;return <><div style={{position:'absolute',inset:0,background:'linear-gradient(#2f6fb8,#7cc2f5)',opacity:ramp(t,0,0.4)}}/>
   <div style={{...BIG,top:260,fontSize:84,opacity:ramp(t,0.6,1.0)}}>止める約束を聞いたら、1つだけ</div>
   <div style={{...BIG,top:480,fontSize:130,color:YEL,opacity:ramp(t,2.6,3.0)}}>「誰が、確かめるの？」</div></>;},
};
const CARD_BG:Record<number,string>={54:'#2f6fb8'};

// ---------- 定点の時計・章の札 ----------
const hud=(ln:number,s:number):{label:string,val:string,unit:string,color:string}|null=>{
  const L=(a:number,b:number,k:number)=>Math.round(a+(b-a)*k);
  if(ln<=1)return null;
  if(ln<=7)return {label:'次のAIが出るまで',val:'44',unit:'日',color:RED};
  if(ln===8)return {label:'次のAIが出るまで',val:String(L(44,30,ramp(s-S(8),2,6))),unit:'日',color:RED};
  if(ln<=14)return {label:'次のAIが出るまで',val:'30',unit:'日',color:RED};
  if(ln<=17)return {label:'次のAIが出るまで',val:'10',unit:'日',color:RED};
  if(ln===18)return {label:'時計が2つに分かれる',val:'365 / 1',unit:'日',color:YEL};
  if(ln<=26)return {label:'止まった世界',val:'365',unit:'日',color:BLUE};
  if(ln<=30)return {label:'止まった世界',val:'1',unit:'年',color:BLUE};
  if(ln===31)return {label:'止まらなかった世界',val:String(L(7,1,ramp(s-S(31),1,8))),unit:'日',color:RED};
  if(ln<=34)return {label:'止まらなかった世界',val:'1',unit:'日',color:RED};
  if(ln<=36)return {label:'止まらなかった世界',val:'12',unit:'時間',color:RED};
  if(ln<=42)return {label:'止まらなかった世界',val:(Math.floor(s*2)%2?'0':' 0'),unit:'',color:RED};
  if(ln<=52)return null;
  return {label:'次のAIが出るまで',val:'44',unit:'日',color:RED};};
const CHAP=(ln:number):[string,string]|null=>ln>=8&&ln<=14?['1年後（2027年の終わり）','#cfd6e4']:ln>=15&&ln<=18?['3年後（2029年）　分かれ道','#ffe08a']:ln>=19&&ln<=26?['止まった世界　5年後',BLUE]:ln>=27&&ln<=30?['止まった世界　10年後',BLUE]:ln>=31&&ln<=36?['止まらなかった世界　5年後',RED]:ln>=37&&ln<=42?['止まらなかった世界　10年後',RED]:null;
const Hud:React.FC<{ln:number,s:number}>=({ln,s})=>{const h=hud(ln,s);if(!h)return null;const o=ln===2?1:1;
  return <div style={{position:'absolute',left:'3%',top:'4%',display:'flex',alignItems:'center',gap:18,padding:'10px 26px 10px 16px',borderRadius:14,background:'rgba(14,18,26,0.9)',border:`3px solid ${h.color}`}}>
    <svg width={80} height={80} viewBox="0 0 96 96"><circle cx={48} cy={48} r={40} fill="none" stroke="#3a4458" strokeWidth={8}/><circle cx={48} cy={48} r={40} fill="none" stroke={h.color} strokeWidth={8} strokeDasharray={`${251*((s%6)/6)} 251`} transform="rotate(-90 48 48)"/></svg>
    <div style={{fontFamily:SANS,fontWeight:800,whiteSpace:'nowrap',color:'#fff'}}><div style={{fontSize:28,color:'#b9c3d6'}}>{h.label}</div><div style={{fontSize:50}}>あと <span style={{color:h.color,fontSize:68}}>{h.val}</span> {h.unit}</div></div></div>;};

const subOf=(s:number)=>{for(const l of LN){if(s>=l.start&&s<l.start+l.dur+0.3){const parts=l.text.split('。').filter(Boolean).map(p=>p+'。');const tot=parts.reduce((a,p)=>a+p.length,0);
  let t=l.start;for(const p of parts){const d=l.dur*p.length/tot;if(s<t+d)return p.replace(/。$/,'');t+=d;}return parts[parts.length-1].replace(/。$/,'');}}return '';};
const Sub:React.FC<{text:string}>=({text})=><div style={{position:'absolute',left:'8%',right:'8%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any,lineHeight:1.35}}>{text}</div>;

// ---------- 本体（8行目以降） ----------
const Body:React.FC<{off:number}>=({off})=>{
  const f=useCurrentFrame();const fa=f+off;const s=fa/FPS;
  let ln=8;for(let i=8;i<=57;i++){if(s>=FROM(i))ln=i;}
  const key=MAP[ln];const sc=SCN[key];const L=s-FROM(ln),dur=TO(ln)-FROM(ln),t=s-S(ln);
  const p:P={L,s,f:fa,dur,ln,t};const cam=sc.cam(p);
  const isFact=ln>=43&&ln<=49||ln===51||ln===16;const card=Cards[ln];
  const chap=CHAP(ln);
  const tagScen=ln>=8&&ln<=42&&ln!==16;
  return <AbsoluteFill style={{background:'#7cc2f5'}}>
    {LN.slice(7).map((l,i)=><Sequence key={i} from={Math.round(l.start*FPS)-off} durationInFrames={Math.ceil(l.dur*FPS)+4}><Audio src={staticFile(`z18f/${String(i+8).padStart(3,'0')}.wav`)}/></Sequence>)}
    {!sc.flat&&<ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,2,8],near:0.02,far:160}}>
      <SoftCam pos={cam.pos} look={cam.look} fov={cam.fov||36}/>
      <Env v={sc.env}>{sc.world&&sc.world(p)}</Env>
      {LINT&&<SceneLint s={s} tag={'3D'}/>}
    </ThreeCanvas>}
    <TextRoot>
      {sc.flat&&<div style={{position:'absolute',inset:0,background:CARD_BG[ln]||'#eef1f5'}}/>}
      {card&&card({...p,t:p.t+0.7})}
      {!sc.flat&&PANELS[ln]&&PANELS[ln](p)}
      {!sc.flat&&OVS[ln]&&OVS[ln].map((it,i)=>renderItem(it,t,i))}
      {!sc.flat&&LP[key]&&lanesPins({...p,t},LP[key].names,LP[key].sp,cam)}
      {!sc.flat&&QN[key]&&QN[key].map((n,i)=>{const q=proj([0,1.7,qz(i,L)],cam.pos,cam.look,cam.fov||36);return q[2]&&q[0]>160&&q[0]<1760?<Pin key={n} x={q[0]} y={q[1]} o={1} color={NM[n]} size={34}>{n}</Pin>:null;})}
      {ln===34&&<Chart t={t}/>}
      {chap&&<div style={{position:'absolute',right:'3%',top:'4%',padding:'8px 22px',borderRadius:8,background:'rgba(14,18,26,0.9)',border:`3px solid ${chap[1]}`,fontFamily:SANS,fontWeight:800,fontSize:36,color:'#fff',whiteSpace:'nowrap'}}>{chap[0]}</div>}
      {tagScen&&<div style={{position:'absolute',right:'3%',top:'12%',padding:'4px 16px',borderRadius:6,background:'rgba(80,90,110,0.9)',fontFamily:SANS,fontWeight:700,fontSize:26,color:'#e8ecf4',whiteSpace:'nowrap'}}>このチャンネルの予想（創作）</div>}
      {!isFact&&ln!==54&&<Hud ln={ln} s={s}/>}
      {ln===57&&<div style={{position:'absolute',inset:0,background:'#000',opacity:ramp(s,TO(57)-2.2,TO(57)-0.6)}}/>}
      {ln===57&&<div style={{...BIG,top:200,fontSize:84,opacity:ramp(t,0.3,0.8)*(1-ramp(s,TO(57)-2.2,TO(57)-1.2))}}>分かれ道は、約3年後</div>}
      {subOf(s)&&<Sub text={subOf(s)}/>}
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    <Grain f={fa}/>
  </AbsoluteFill>;};
const Chart:React.FC<{t:number}>=({t})=>{const pts=Array.from({length:60},(_,i)=>{const y=220+Math.sin(i*1.7)*70+Math.sin(i*0.6+t*0)*40-Math.min(i,60)*0.5;return `${60+i*(1000/59)},${y}`;});const k=Math.floor(ramp(t,1,8)*60)||1;
  return <div style={{position:'absolute',left:430,top:230,width:1060,height:430,borderRadius:16,background:'rgba(14,18,26,0.92)',border:'3px solid #9aa5b8'}}><div style={{position:'absolute',left:30,top:12,fontFamily:SANS,fontWeight:800,fontSize:34,color:'#fff'}}>会社の値段（イメージ）</div>
    <svg width={1060} height={430}><polyline points={pts.slice(0,k).join(' ')} fill="none" stroke={RED} strokeWidth={6}/></svg></div>;};

// ---------- 全体（1〜7行目は冒頭の試作を使う） ----------
import {Cine18} from './Cine18';
const N1=Math.round(FROM(8)*FPS);
export const Cine18F:React.FC=()=><AbsoluteFill>
  <Sequence from={0} durationInFrames={N1}><Cine18/></Sequence>
  <Sequence from={N1}><Body off={N1}/></Sequence>
</AbsoluteFill>;
export const RootC18F=()=>(<><Composition id="Cine18F" component={Cine18F} durationInFrames={C18F_DUR} fps={30} width={1920} height={1080}/></>);
