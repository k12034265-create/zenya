// IQの回（ep17B）全編。1〜7行目は IQ3D の冒頭（IQOpenBody）をそのまま使い、8〜55行目を舞台表どおりにつなぐ。
// 声 public/iq/001〜055.wav、長さ public/iq/durfull.json。BGM は BgmTrack。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,getInputProps,Composition} from 'remotion';
import * as THREE from 'three';
import {SoftCam,ramp,RBox,Shade} from './SoftKit';
import {TOWN,Person,Crowd,Tree} from './TownKit';
import {PERSON_S,Sitter,Chair,CHAIR_SEAT,DiningTable,DINING_TOP,Kitchen,Fridge,SchoolDesk,MeetingTable,Conveyor,RobotArm} from './LifeKit';
import {RoomShell,Window,Desk,DESK_TOP,Bookshelf,Plant,DeskLamp,PaperStack,Pen,Whiteboard,GlassPartition,WallClock,Mug} from './RoomKit';
import {ServerHall} from './InfraKit';
import {AiNet2} from './AiNet2';
import {SchoolFront,slopeY,HeightPillar,ReportSheet,BOARD_W} from './SchoolKit';
import {IQOpenBody,Slope,Living,Canvas3,FPS,SANS,Pop,Big,R,mix,cl} from './IQ3D';
import {LINES} from './IQ3D';
import {SUB_REST} from './iqLines';
import {BgmTrack} from './Bgm';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';
import './zfonts';

const SUBS=[...LINES,...SUB_REST];
let DUR:number[]=SUBS.map(()=>6);
try{DUR=require('../public/iq/durfull.json');}catch(e){}
const LEAD=0.35,GAP=0.3;
// 章の頭の間・無音の間（28行目のあと3秒、37・53行目のあと1秒）
const EXTRA:{[k:number]:number}={8:0.8,15:0.8,22:0.8,29:3.0,38:1.8,44:0.8,50:0.6,52:0.8,54:1.0,55:0.4};
const START:number[]=[];{let t=LEAD;for(let i=0;i<DUR.length;i++){t+=EXTRA[i+1]||0;START.push(t);t+=DUR[i]+GAP;}}
export const IQFULL_DUR=Math.ceil((START[54]+DUR[54]+2.2)*FPS);
const L=(i:number,off=0)=>START[i-1]+off;
const E=(i:number)=>START[i-1]+DUR[i-1]; // その行の声の終わり
const LINT=!!(getInputProps() as any).lint;
const cam=(s:number,a:number,b:number,p0:number[],p1:number[],l0:number[],l1:number[])=>{const k=ramp(s,a,b);return [mix(p0,p1,k),mix(l0,l1,k)] as [number[],number[]];};
const SZ=-12.6;const BY=slopeY(SZ+0.6)+4.75;

// =====================================================================
// 2Dの部品
// =====================================================================
type TK='fact'|'pred'|'if'|'calc';
const TAGC:{[k in TK]:[string,string]}={fact:['#3f8f5a','実際にあったこと'],pred:['#d9a21b','予測'],if:['#e08a2e','もしも'],calc:['#7b8291','このチャンネルの試算・たとえ']};
const Tag2:React.FC<{k:TK,children?:any,label?:string}>=({k,children,label})=><div style={{display:'inline-flex',alignItems:'center',gap:12,fontFamily:SANS,fontSize:24,color:'#3b3f4a'}}>
  <span style={{padding:'4px 12px',borderRadius:4,background:TAGC[k][0],color:'#fff',fontWeight:800}}>{label||TAGC[k][1]}</span>{children}</div>;
const Card:React.FC<{children:any,style?:any}>=({children,style})=><div style={{padding:'18px 30px',borderRadius:14,background:'rgba(255,255,255,0.96)',boxShadow:'0 6px 20px rgba(0,0,0,0.14)',fontFamily:SANS,fontWeight:800,fontSize:44,color:'#2b2f3a',...style}}>{children}</div>;
// 白い紙の事実パネル（ゆっくり寄り続ける。止まった画面にしない）
const Paper:React.FC<{s:number,a:number,b:number,title:any,sub?:string,src?:any,k?:TK,children?:any,bg?:string}>=({s,a,b,title,sub,src,k='fact',children,bg='#f6f2ea'})=>{
  const z=1+0.035*ramp(s,a,b);const t=ramp(s,a,a+0.5);
  return <AbsoluteFill style={{background:bg}}>
    <AbsoluteFill style={{transform:`scale(${z})`,transformOrigin:'50% 45%'}}>
      <div style={{position:'absolute',left:120,top:110,fontFamily:SANS,fontWeight:900,fontSize:58,color:'#2b2f3a',opacity:t,transform:`translateY(${(1-t)*16}px)`}}>{title}</div>
      {sub&&<div style={{position:'absolute',left:122,top:192,fontFamily:SANS,fontSize:28,color:'#6b7280',opacity:t}}>{sub}</div>}
      {children}
    </AbsoluteFill>
    {src&&<div style={{position:'absolute',left:120,bottom:180}}><Tag2 k={k}>{src}</Tag2></div>}
  </AbsoluteFill>;};
const Ab:React.FC<{x:number,y:number,children:any,o?:number,style?:any}>=({x,y,children,o=1,style})=><div style={{position:'absolute',left:x,top:y,opacity:o,...style}}>{children}</div>;
const T:React.FC<{size?:number,color?:string,w?:number,children:any}>=({size=44,color='#2b2f3a',w=800,children})=><span style={{fontFamily:SANS,fontSize:size,fontWeight:w,color,whiteSpace:'nowrap'}}>{children}</span>;

// 字幕：句点ごとに区切り、文字数に比例して時間を割る
const subChunks=(t:string)=>{const parts=t.match(/[^。？！]+[。？！]?/g)||[t];const out:string[]=[];let cur='';for(const p of parts){if((cur+p).length>44&&cur){out.push(cur);cur=p;}else cur+=p;}if(cur)out.push(cur);return out;};
const Sub:React.FC<{s:number}>=({s})=>{const i=START.findIndex((a,j)=>s>=a-0.05&&s<a+DUR[j]+GAP*0.8);if(i<0)return null;
  const ch=subChunks(SUBS[i]);const tot=ch.reduce((a,c)=>a+c.length,0);let acc=0,txt=ch[ch.length-1];const p=(s-START[i])/DUR[i];
  for(const c of ch){acc+=c.length;if(p<acc/tot){txt=c;break;}}
  return <div style={{position:'absolute',left:0,right:0,bottom:46,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',
    WebkitTextStroke:'9px rgba(30,34,44,0.92)',paintOrder:'stroke fill',letterSpacing:1,padding:'0 140px'}}>{txt}</div>;};

// 定点：左上の「点数欄」メーター。章ごとに中身が変わる
const meterOf=(s:number):{chip:string,label:string,v:string[],red?:number,note?:string}=>{
  if(s<L(15)-0.1)return {chip:'1年後',label:'点数欄',v:s<L(9,1.2)?['1','0','0','',''].slice(0,3):['1','6','0','+'],note:s>=L(9,1.2)?'測れる上限':undefined};
  if(s<L(22)-0.1)return {chip:'3年後',label:'点数欄',v:['満','点'],note:s>=L(19)?'飾り？':undefined};
  if(s<L(29)-0.1)return {chip:'10年後',label:'採点者',v:['?','?','?'],note:'読めない'};
  if(s<L(38)-0.1)return {chip:'IQ1万の目',label:'点数欄',v:['1','0','0','0','0'],red:0,note:'桁が足りない'};
  if(s<L(44)-0.1)return {chip:'点数欄の隣',label:'目的欄',v:['','','','','']};
  if(s<L(52)-0.1)return {chip:'答え合わせ',label:'点数欄',v:['1','6','0'],note:'ここで終わり'};
  return {chip:'',label:'目的欄',v:['','','','','']};};
const Meter:React.FC<{s:number}>=({s})=>{const m=meterOf(s);
  return <div style={{position:'absolute',left:44,top:36,display:'flex',alignItems:'center',gap:10,padding:'10px 16px',borderRadius:10,background:'rgba(255,255,255,0.93)',boxShadow:'0 4px 14px rgba(0,0,0,0.12)',fontFamily:SANS}}>
    {m.chip&&<span style={{padding:'4px 10px',borderRadius:6,background:'#2f3a4f',color:'#fff',fontSize:22,fontWeight:800,marginRight:4}}>{m.chip}</span>}
    <span style={{fontSize:24,fontWeight:800,color:'#3b3f4a'}}>{m.label}</span>
    {m.v.map((d,i)=><span key={i} style={{width:34,height:46,borderRadius:6,background:'#f6f2e8',border:'2px solid '+(m.red===i?'#d9423b':'#c9ced4'),display:'flex',alignItems:'center',justifyContent:'center',fontSize:d.length&&/[^0-9?+]/.test(d)?24:32,fontWeight:900,color:'#2f3540'}}>{d}</span>)}
    {m.note&&<span style={{fontSize:24,fontWeight:900,color:'#d9423b',marginLeft:4}}>{m.note}</span>}
  </div>;};

// =====================================================================
// 3Dの舞台
// =====================================================================
const Day:React.FC<{k?:number,warm?:boolean}>=({k=1,warm})=><><hemisphereLight args={[warm?'#fff1dc':'#f4f7fb','#b8ab95',1.1*k]}/><directionalLight position={[-4,6,3]} intensity={1.0*k} color={warm?'#ffe2bd':'#fff6ea'}/><ambientLight intensity={0.15} color="#ffffff"/></>;
const Night:React.FC<{lamp?:number[]}>=({lamp=[0,2,0]})=><><hemisphereLight args={['#ffe9cf','#4a3c30',0.5]}/><ambientLight intensity={0.22} color="#ffe2c2"/><pointLight position={lamp as any} intensity={6} distance={7} decay={1.6} color="#ffd9a0"/><directionalLight position={[2,3,3]} intensity={0.3} color="#ffe6c8"/></>;
const Eve:React.FC=()=><><hemisphereLight args={['#ffe0c0','#8a705e',0.85]}/><directionalLight position={[-6,2.2,1.5]} intensity={2.2} color="#ffb070"/><ambientLight intensity={0.15} color="#ffd8b0"/></>;
// 窓：RoomKit の Window は「外の光の板」が壁の内側の面と同じ高さで重なり、ちらつく。壁より1.8cm手前に不透明の空の板を置いて隠す（ガラスはその手前）
const Win:React.FC<{at:number[],rotY?:number,w?:number,h?:number,sill?:number}>=({at,rotY=0,w=1.4,h=1.1,sill=0.9})=><group position={at as any} rotation={[0,rotY,0]}>
  <mesh position={[0,sill+h/2,-0.012]}><planeGeometry args={[w-0.02,h-0.02]}/><meshBasicMaterial color="#dff0fb" toneMapped={false}/></mesh>
  <Window at={[0,0,0]} w={w} h={h} sill={sill}/>
</group>;
const pick=<T,>(a:T[],i:number)=>a[i%a.length];
const OFFICE=['#3b4a63','#5d6b7a','#2f3a4f','#6b5d52','#4a5a4a','#7a6a8a'];

// --- 8〜9行目：会社の研修室（大人用テストの会場） ---
const Office:React.FC<{s:number}>=({s})=>{
  const [pos,look]=s<L(9)?cam(s,L(8),E(8),[4.6,2.7,5.4],[4.3,2.2,3.6],[0,0.9,-1.4],[1.8,0.9,-0.4]):cam(s,L(9),E(9),[4.3,2.2,3.6],[4.1,1.7,2.3],[1.8,0.9,-0.4],[3.0,1.1,0.4]);
  const seats:[number,number,number][]=[];let i=0;for(const z of [-1.7,0,1.7])for(const x of [-3,-1,1,3]){seats.push([x,z,i]);i++;}
  return <>
    <SoftCam pos={pos} look={look} fov={44}/>
    <color attach="background" args={['#cfe0ee']}/>
    <Day/>
    <RoomShell w={10} d={8} h={3} floor="tile" wall="#eef0ef"/>
    {[-2.6,0,2.6].map((z,k)=><Win key={k} at={[-4.97,0,z]} rotY={Math.PI/2} w={1.8} h={1.4} sill={0.85}/>)}
    <Whiteboard at={[0,0,-3.96]} w={2.6} h={1.2} drawn={false}/>
    <group userData={{float:true}}>{/* 壁掛け時計 */}<WallClock at={[3.2,2.3,-3.995]}/></group>
    {seats.map(([x,z,k])=><group key={k}>
      <Desk at={[x,0,z]} w={1.3} d={0.62}/>
      <ReportSheet at={[x+0.05,DESK_TOP,z+0.02]} rotY={0.05*((k%3)-1)} w={0.36} red={false} seed={k}/>
      <Chair at={[x,0,z+0.62]} rotY={Math.PI}/>
      {k!==7&&<Sitter at={[x,CHAIR_SEAT,z+0.62]} rotY={Math.PI} cloth={pick(OFFICE,k)} pants="#2b2e34" skin={pick(TOWN.SKIN,k)} hair={pick(TOWN.HAIR,k+1)} hairStyle={k%3===0?'bob':k%3===1?'short':'long'} skirt={k%3===0?'#3b4252':undefined} arm={0.6} face={k%2?'smile':'open'}/>}
    </group>)}
    {/* AIの席（右の列の真ん中）：椅子の上に AiNet2 */}
    <group userData={{float:true}}><AiNet2 f={s*30} p={[3,1.25,0.62]} s={0.22} power={0.7}/></group>
    <Plant at={[4.4,0,-3.4]} s={1.1} seed={4}/>
    {LINT&&<SceneLint s={s} tag="研修室"/>}
  </>;};

// --- 10行目：夜の球場（満員の客席に赤い点が2つ） ---
const crowdTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=1024;c.height=64;const g=c.getContext('2d')!;
  g.fillStyle='#39404c';g.fillRect(0,0,1024,64);const C=['#e9d9c4','#d9423b','#f0f0f0','#3b6fb6','#e7c35a','#6b8a5a','#c98576','#2f3a4f','#f3e1cf'];
  let r=7;const rnd=()=>{r=(r*16807)%2147483647;return r/2147483647;};
  for(let y=4;y<64;y+=8)for(let x=2;x<1024;x+=6){g.fillStyle=C[Math.floor(rnd()*C.length)];g.fillRect(x+rnd()*2,y,4,5);g.fillStyle='#f1d3b5';g.fillRect(x+rnd()*2+0.5,y-3,3,3);}
  t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.repeat.set(6,1);t.colorSpace=THREE.SRGBColorSpace;return t;};})();
const Stadium:React.FC<{s:number}>=({s})=>{
  const a=ramp(s,L(10),E(10)+0.3)*0.55;const R0=34;
  const pos=[Math.sin(a)*78,42-a*6,Math.cos(a)*78],look=[0,0,-4];
  const red=ramp(s,L(10,4.0),L(10,4.6));const pulse=0.5+0.5*Math.sin(s*6);
  return <>
    <SoftCam pos={pos} look={look} fov={40}/>
    <color attach="background" args={['#141c30']}/>
    <hemisphereLight args={['#c7d4f0','#2a3324',0.9]}/><directionalLight position={[0,40,10]} intensity={1.3} color="#ffffff"/>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]} scale={[1,0.78,1]}><circleGeometry args={[R0,64]}/><meshStandardMaterial color="#3f8a4a" roughness={1}/></mesh>
    <mesh rotation={[-Math.PI/2,0,Math.PI/4]} position={[0,0.03,8]}><planeGeometry args={[16,16]}/><meshStandardMaterial color="#b98a5e" roughness={1}/></mesh>
    <mesh rotation={[-Math.PI/2,0,Math.PI/4]} position={[0,0.06,8]}><planeGeometry args={[11,11]}/><meshStandardMaterial color="#3f8a4a" roughness={1}/></mesh>
    {Array.from({length:5},(_,k)=><mesh key={k} position={[0,1.6+k*3.2,0]} scale={[1,1,0.78]} userData={{lintSkip:true}}><cylinderGeometry args={[R0+4+(k+1)*5,R0+4+k*5,3.2,96,1,true]}/><meshStandardMaterial map={crowdTex()} side={THREE.DoubleSide} roughness={0.9}/></mesh>)}
    <mesh position={[0,0.8,0]} scale={[1,1,0.78]} userData={{lintSkip:true}}><cylinderGeometry args={[R0+4,R0+4,1.6,96,1,true]}/><meshStandardMaterial color="#2e5a8a" side={THREE.DoubleSide}/></mesh>
    {[[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z],i)=><group key={i} position={[x*44,0,z*34]}>
      <mesh position={[0,14,0]}><cylinderGeometry args={[0.5,0.7,28,8]}/><meshStandardMaterial color="#8d949c"/></mesh>
      <mesh position={[0,28.6,0]}><boxGeometry args={[7,3,0.8]}/><meshBasicMaterial color="#fff8e0" toneMapped={false}/></mesh></group>)}
    {/* 赤い点2つ（約3万人に1人） */}
    {[[0.7,2],[3.6,3]].map(([ang,k],i)=>{const r=R0+4+k*5+2.5;return <group key={i} position={[Math.sin(ang)*r,1.6+k*3.2+0.6,Math.cos(ang)*r*0.78]} userData={{float:true}}>
      <mesh scale={0.01+red*1.1}><sphereGeometry args={[1,20,14]}/><meshBasicMaterial color="#ff3b30" toneMapped={false}/></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} scale={(1.5+pulse*1.6)*red+0.01}><ringGeometry args={[1,1.25,40]}/><meshBasicMaterial color="#ff6b5e" transparent opacity={0.8*(1-pulse*0.6)} toneMapped={false} side={THREE.DoubleSide}/></mesh></group>;})}
    {LINT&&<SceneLint s={s} tag="球場"/>}
  </>;};

// --- 12行目：朝のマンションの台所 ---
const KitchenAM:React.FC<{s:number}>=({s})=>{
  const [pos,look]=cam(s,L(12),E(12)+0.3,[2.3,1.55,2.4],[0.7,1.15,1.15],[-0.4,0.9,-0.8],[-0.15,0.75,0.2]);
  return <>
    <SoftCam pos={pos} look={look} fov={44}/>
    <color attach="background" args={['#f4e7d2']}/>
    <hemisphereLight args={['#fff4e2','#b59f84',1.0]}/><directionalLight position={[-6,3,1.5]} intensity={2.0} color="#ffd9a8"/><ambientLight intensity={0.12}/>
    <RoomShell w={5} d={4.6} h={2.6} wall="#f1e9dc" lights={false}/>
    <Win at={[-2.47,0,-0.6]} rotY={Math.PI/2} w={1.6} h={1.3} sill={0.8}/>
    <Kitchen at={[0.9,0,-1.98]} w={2.2}/>
    <Fridge at={[-1.85,0,-1.95]}/>
    <DiningTable at={[0,0,0.2]} w={1.3} d={0.8} chairs={0}/>
    <Chair at={[-0.3,0,-0.45]}/><Chair at={[0.35,0,-0.45]}/>
    <Sitter at={[-0.3,CHAIR_SEAT,-0.45]} kid cloth="#e7c35a" pants="#5d6b7a" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[0]} hairStyle="short" arm={0.5} face="happy"/>
    <Mug at={[-0.25,DINING_TOP,0.15]} color="#f3d9a5"/>
    {/* 食卓の上のスマホ（画面の数字は2Dで重ねる） */}
    <RBox w={0.08} h={0.01} d={0.16} r={0.008} at={[0.25,DINING_TOP,0.3]} color="#23262d" shadow={false}/>
    <mesh position={[0.25,DINING_TOP+0.0115,0.3]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.068,0.142]}/><meshBasicMaterial color="#cfe6ff" toneMapped={false}/></mesh>
    <Person at={[0.7,0,-1.35]} rotY={-0.5} s={PERSON_S} cloth="#5d7fa8" pants="#2b2e34" skin={TOWN.SKIN[1]} hair={TOWN.HAIR[1]} hairStyle="bun" face="smile"/>
    <Plant at={[-2.1,0,1.6]} s={1.0} seed={6}/>
    {LINT&&<SceneLint s={s} tag="台所"/>}
  </>;};

// --- 13〜14行目：小学校の教室（21行目は夕方の空き教室として再利用） ---
const Classroom:React.FC<{s:number,eve?:boolean,cam:[number[],number[]],plate?:number,tag:string}>=({s,eve,cam:c,plate=-1,tag})=>{
  const desks:[number,number,number][]=[];let i=0;for(const z of [-1.0,0.4,1.8])for(const x of [-2.1,-0.7,0.7,2.1]){desks.push([x,z,i]);i++;}
  return <>
    <SoftCam pos={c[0]} look={c[1]} fov={46}/>
    <color attach="background" args={[eve?'#f3c69a':'#e8eef2']}/>
    {eve?<Eve/>:<Day/>}
    <RoomShell w={8} d={7} h={3} wall={eve?'#efe0cc':'#f3efe6'} lights={!eve}/>
    {[-2.2,0.2,2.4].map((z,k)=><Win key={k} at={[-3.97,0,z]} rotY={Math.PI/2} w={1.7} h={1.4} sill={0.85}/>)}
    {/* 黒板 */}
    <RBox w={3.8} h={1.25} d={0.06} r={0.02} at={[0,0.9,-3.47]} color="#8a6a4a" shadow={false}/>
    <RBox w={3.6} h={1.12} d={0.03} r={0.01} at={[0,0.965,-3.43]} color="#2f4a3c" shadow={false} sink/>
    <RBox w={3.6} h={0.04} d={0.1} r={0.01} at={[0,0.9,-3.39]} color="#8a6a4a" shadow={false}/>
    {/* 先生の机 */}
    <Desk at={[-1.4,0,-2.4]} w={1.2} d={0.6}/>
    {!eve&&<Person at={[0.9,0,-2.6]} rotY={-0.15} s={PERSON_S} cloth="#c9b49a" pants="#3b4252" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[3]} glasses hairStyle="short" face="smile"/>}
    {desks.map(([x,z,k])=><group key={k}>
      <SchoolDesk at={[x,0,z]} rotY={Math.PI}/>
      {!eve&&<Sitter at={[x,CHAIR_SEAT,z+0.42]} rotY={Math.PI} kid cloth={pick(TOWN.CLOTH,k+2)} pants="#3b4252" skin={pick(TOWN.SKIN,k)} hair={pick(TOWN.HAIR,k)} hairStyle={k%2?'pony':'short'} skirt={k%2?'#c96a6a':undefined} arm={0.5} face={k%3?'happy':'smile'}/>}
    </group>)}
    {eve&&<Sitter at={[2.1,CHAIR_SEAT,2.22]} rotY={Math.PI+0.1} cloth="#2f3a4f" pants={TOWN.SKIN[0]} skirt="#2f3a4f" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[0]} hairStyle="long" arm={0.45} face="open"/>}
    {/* 14行目：天井から板が降りてくる（2本の吊り棒で天井につながる） */}
    {plate>=0&&<group position={[0,3-plate*0.75,-3.0]}>
      {[-1.6,1.6].map(x=><mesh key={x} position={[x,plate*0.75/2+0.04,0]}><cylinderGeometry args={[0.02,0.02,plate*0.75+0.08,8]}/><meshStandardMaterial color="#9aa1aa"/></mesh>)}
      <RBox w={3.8} h={0.08} d={0.7} r={0.02} at={[0,0,0]} color="#d9423b" shadow={false}/>
    </group>}
    {LINT&&<SceneLint s={s} tag={tag}/>}
  </>;};

// --- 15行目：大学の大講堂（42〜43行目は誰もいない夕方として再利用） ---
const ROWS=6,STEP=0.32,RD=1.1;
const Lecture:React.FC<{s:number,empty?:boolean,cam:[number[],number[]],tag:string}>=({s,empty,cam:c,tag})=>{
  return <>
    <SoftCam pos={c[0]} look={c[1]} fov={46}/>
    <color attach="background" args={[empty?'#f0c49c':'#e8eef4']}/>
    {empty?<Eve/>:<Day k={1.05}/>}
    <RoomShell w={13} d={14} h={4.8} at={[0,0,-3.5]} wall={empty?'#ecdcc6':'#eef0ef'} lights={!empty}/>
    {/* 段 */}
    {Array.from({length:ROWS},(_,k)=><group key={k}>
      <RBox w={12.6} h={(k+1)*STEP} d={RD} r={0.01} at={[0,0,-k*RD-RD/2-1]} color="#b99a78" shadow={false}/>
      <RBox w={11.6} h={0.05} d={0.42} r={0.01} at={[0,(k+1)*STEP+0.7,-k*RD-1.3]} color="#d8c3a2" shadow={false}/>
      <RBox w={11.6} h={0.7} d={0.04} r={0.01} at={[0,(k+1)*STEP,-k*RD-1.12]} color="#a8876a" shadow={false}/>
      {!empty&&[-4.5,-3,-1.5,0,1.5,3,4.5].map((x,j)=>{const n=k*7+j;if(k===2&&j===4)return null;
        return <Sitter key={j} at={[x,(k+1)*STEP+CHAIR_SEAT-0.02,-k*RD-1.75]} cloth={pick(['#2f3a4f','#3b4256','#5d6b7a','#2b2e34','#6b5d52'],n)} pants="#2b2e34" skin={pick(TOWN.SKIN,n)} hair={pick(TOWN.HAIR,n+1)} hairStyle={n%3===0?'long':n%3===1?'short':'pony'} skirt={n%3===0?'#2f3a4f':undefined} arm={0.55} face={n%2?'open':'smile'}/>;})}
      {!empty&&[-4.5,-3,-1.5,0,1.5,3,4.5].map((x,j)=><RBox key={'c'+j} w={0.46} h={CHAIR_SEAT-0.04} d={0.42} r={0.02} at={[x,(k+1)*STEP,-k*RD-1.75]} color="#7a5a40" shadow={false}/>)}
    </group>)}
    {/* 1席だけ AiNet2 */}
    {!empty&&<group userData={{float:true}}><AiNet2 f={s*30} p={[1.5,3*STEP+1.15,-2*RD-1.55]} s={0.26} power={0.9}/></group>}
    {/* 誰もいない講堂：1つの机にだけスポット */}
    {empty&&<><ReportSheet at={[1.5,3*STEP+0.751,-2*RD-1.3]} w={0.34} red={false}/>
      <spotLight position={[1.5,4.6,-2*RD-0.6]} angle={0.22} penumbra={0.6} intensity={30} distance={9} color="#fff3d6"/></>}
    {/* 教卓 */}
    <RBox w={1.2} h={1.05} d={0.6} r={0.03} at={[0,0,2.2]} color="#8a6a4a"/>
    <RBox w={6} h={1.6} d={0.05} r={0.02} at={[0,1.4,3.3]} color="#2f4a3c" shadow={false}/>
    {[-3.05,3.05].map(x=><RBox key={x} w={0.1} h={3.0} d={0.1} r={0.02} at={[x,0,3.3]} color="#6b5d52"/>)}
    {LINT&&<SceneLint s={s} tag={tag}/>}
  </>;};

// --- 18行目：夜の採点室 ---
const Grading:React.FC<{s:number}>=({s})=>{
  const [pos,look]=cam(s,L(18),E(18)+0.3,[2.2,1.7,2.3],[0.75,1.25,0.6],[-0.2,0.9,-0.7],[0.25,1.0,-0.35]);
  const n=Math.floor(4+ramp(s,L(18,0.5),L(18,6))*22);
  return <>
    <SoftCam pos={pos} look={look} fov={44}/>
    <color attach="background" args={['#1d2433']}/>
    <Night lamp={[-0.6,1.5,-0.7]}/>
    <RoomShell w={5} d={4.4} h={2.6} wall="#e6dccb" lights={false}/>
    <Bookshelf at={[-2.2,0,-1.0]} rotY={Math.PI/2} w={1.4} h={1.9} seed={8}/>
    <Desk at={[0,0,-0.6]} w={2.6} d={0.9}/>
    <DeskLamp at={[-0.9,DESK_TOP,-0.9]} rotY={0.4}/>
    {[-0.6,0,0.6].map((x,i)=><PaperStack key={i} at={[x,DESK_TOP,-0.55]} n={Math.max(2,n-i*5)} seed={i+2}/>)}
    {[-0.8,0,0.8].map((x,i)=><group key={'t'+i}><Chair at={[x,0,-1.45]}/>
      <Sitter at={[x,CHAIR_SEAT,-1.45]} cloth={pick(['#5d6b7a','#6b5d52','#3b4a63'],i)} pants="#2b2e34" skin={pick(TOWN.SKIN,i)} hair={i===1?TOWN.HAIR[3]:pick(TOWN.HAIR,i)} hairStyle={i===2?'bob':'short'} arm={0.6} face="open"/></group>)}
    {/* 宙で止まった赤ペン（手元の動きが止まった瞬間） */}
    <group position={[0.32,DESK_TOP+0.22+0.01*Math.sin(s*2),-0.25]} rotation={[0.3,0.4,0.9]} userData={{float:true}}><Pen color="#d9423b"/></group>
    <group userData={{float:true}}>{/* 壁掛け時計 */}<WallClock at={[1.4,2.0,-2.195]} hour={23.2}/></group>
    {LINT&&<SceneLint s={s} tag="採点室"/>}
  </>;};

// --- 19行目：春の合格発表の掲示板の前 ---
const Results:React.FC<{s:number}>=({s})=>{
  const [pos,look]=cam(s,L(19),E(19)+0.3,[2.6,1.0,4.6],[0.9,0.85,2.2],[0,0.8,-2],[0,0.95,-2.2]);
  return <>
    <SoftCam pos={pos} look={look} fov={42}/>
    <color attach="background" args={['#d9e8f4']}/>
    <fog attach="fog" args={['#e6eef4',14,40]}/>
    <hemisphereLight args={['#f4f8fc','#b5a894',1.15]}/><directionalLight position={[-6,8,4]} intensity={1.8} color="#fff4e4"/>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color="#cbbfa8" roughness={1}/></mesh>
    <SchoolFront at={[0,0,-7]} flip={[0,0,0,0,0]}/>
    {/* 掲示板：柱2本と、番号の紙（字は描かない。灰色の線だけ） */}
    {[-1.9,1.9].map(x=><RBox key={x} w={0.08} h={1.6} d={0.08} r={0.01} at={[x,0,-2.2]} color="#8a6a4a"/>)}
    <RBox w={3.9} h={1.1} d={0.06} r={0.02} at={[0,0.45,-2.2]} color="#f6f2e8" shadow={false}/>
    {Array.from({length:24},(_,i)=><mesh key={i} position={[-1.6+(i%8)*0.46,1.38-Math.floor(i/8)*0.3,-2.165]}><planeGeometry args={[0.3,0.05]}/><meshStandardMaterial color={i===13?'#d9423b':'#7b8291'}/></mesh>)}
    <RBox w={4.1} h={0.08} d={0.16} r={0.02} at={[0,1.55,-2.2]} color="#6b5d52" shadow={false}/>
    <Crowd n={22} cols={8} gap={0.36} at={[0,0,-0.6]} rotY={Math.PI} t={s} seed={5}/>
    {[[-3.4,-3],[3.6,-2.6],[-5.5,-5],[5.8,-5.4]].map(([x,z],i)=><Tree key={i} at={[x,0,z]} s={1.3} seed={i+3} color={['#f4b8c8','#f7c9d4','#efacbf'][i%3]}/>)}
    {LINT&&<SceneLint s={s} tag="合格発表"/>}
  </>;};

// --- 22・24・26行目：未来の試験センター（採点のライン） ---
const Center:React.FC<{s:number}>=({s})=>{
  const a=L(22),b=E(26)+0.3;const k=ramp(s,a,b);
  const pos=mix([-4.4,3.0,4.6],[2.8,2.6,3.8],k),look=mix([0,0.9,-1],[0.4,1.0,-1.6],k);
  const fade=(i:number)=>1-ramp(s,L(24,0.6+i*0.7),L(24,1.2+i*0.7));
  const ai2=ramp(s,L(26),L(26,1.0));
  return <>
    <SoftCam pos={pos} look={look} fov={44}/>
    <color attach="background" args={['#eef3f7']}/>
    <Day k={1.05}/>
    <RoomShell w={12} d={10} h={4} floor="tile" wall="#f2f4f5"/>
    <GlassPartition at={[0,0,-3.2]} w={9} h={1.6} sill={0.9}/>
    <Conveyor at={[0,0,0]} rotY={Math.PI/2} len={8} t={s} speed={0.4}/>
    <RobotArm at={[1.3,0,-0.5]} yaw={Math.sin(s*0.8)*0.6} a1={0.5+0.15*Math.sin(s*1.1)} a2={1.4} color="#4f86c6"/>
    {/* 採点係の机：名札（白い板）が1枚ずつ薄れる */}
    {[-3,-1.5,1.5,3].map((x,i)=><group key={i}>
      <Desk at={[x,0,1.8]} w={1.0} d={0.55}/>
      <mesh position={[x,DESK_TOP+0.07,1.62]} userData={{lintSkip:true}}><boxGeometry args={[0.34,0.12,0.02]}/><meshStandardMaterial color="#ffffff" transparent opacity={0.05+0.95*fade(i)} depthWrite={false}/></mesh>
      <Chair at={[x,0,2.4]} rotY={Math.PI}/>
      <Sitter at={[x,CHAIR_SEAT,2.4]} rotY={Math.PI} cloth={pick(OFFICE,i+2)} pants="#2b2e34" skin={pick(TOWN.SKIN,i)} hair={pick(TOWN.HAIR,i)} hairStyle={i%2?'bob':'short'} arm={0.6} face="open"/>
    </group>)}
    <group userData={{float:true}}><AiNet2 f={s*30} p={[-1.2,2.6,-1.4]} s={0.5} power={0.8}/>{ai2>0&&<AiNet2 f={s*30+40} p={[1.6,2.6,-1.6]} s={0.5*ai2} power={0.8} col="#b3a4ff"/>}</group>
    {LINT&&<SceneLint s={s} tag="試験センター"/>}
  </>;};

// --- 27行目後半：データセンターの通路（読めない証明） ---
const DC:React.FC<{s:number}>=({s})=>{
  const k=ramp(s,L(27,6.5),E(27)+0.3);
  return <>
    <SoftCam pos={[-5.5+k*6,1.5,-4]} look={[4-k*0+k*6,1.25,-4]} fov={52}/>
    <color attach="background" args={['#0f1724']}/>
    <hemisphereLight args={['#bcd6ff','#1a2230',0.8]}/><ambientLight intensity={0.3} color="#9fc0ff"/><directionalLight position={[2,5,3]} intensity={0.6} color="#cfe0ff"/>
    <ServerHall rows={2} racks={12} t={s} at={[0,0,-4]}/>
    {LINT&&<SceneLint s={s} tag="データセンター"/>}
  </>;};

// --- 28行目：夜の子ども部屋（読めない答案） ---
const KidRoom:React.FC<{s:number}>=({s})=>{
  const [pos,look]=cam(s,L(28),E(28)+3.0,[1.6,1.55,1.9],[0.55,1.35,0.55],[-0.2,0.9,-1.3],[-0.1,0.8,-1.15]);
  return <>
    <SoftCam pos={pos} look={look} fov={44}/>
    <color attach="background" args={['#1d2433']}/>
    <Night lamp={[-0.3,1.4,-1.3]}/>
    <RoomShell w={4.2} d={3.8} h={2.5} wall="#e9e2d6" lights={false}/>
    <group position={[1.0,0,-1.89]}><mesh position={[0,1.45,0]}><planeGeometry args={[1.1,1.0]}/><meshBasicMaterial color="#1e2a40" toneMapped={false}/></mesh></group>
    <Desk at={[-0.2,0,-1.45]} w={1.2} d={0.6}/>
    <DeskLamp at={[-0.6,DESK_TOP,-1.6]} rotY={0.5}/>
    <ReportSheet at={[-0.15,DESK_TOP,-1.35]} rotY={-0.08} w={0.34} red={false} seed={9}/>
    <Chair at={[-0.15,0,-0.85]} rotY={Math.PI}/>
    {/* 子どもは大人用の椅子で足が床に届かない（浮いてよい） */}
    <group userData={{float:true}}><Sitter at={[-0.15,CHAIR_SEAT,-0.85]} rotY={Math.PI} kid cloth="#8fb0d6" pants="#3b4252" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[0]} hairStyle="short" arm={0.6} face="open"/></group>
    <Person at={[0.95,0,-1.05]} rotY={-1.9} s={PERSON_S} cloth="#c98576" pants="#4a4f5a" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[1]} hairStyle="bob" face="open"/>
    <Bookshelf at={[-1.85,0,-0.4]} rotY={Math.PI/2} w={1.0} h={1.4} seed={11}/>
    {LINT&&<SceneLint s={s} tag="子ども部屋"/>}
  </>;};

// --- 33〜34行目：古い家の縁側と背比べの柱（足もとに小さな町の人） ---
const shojiTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d')!;
  g.fillStyle='#f4efe2';g.fillRect(0,0,256,512);g.strokeStyle='#9a7b58';g.lineWidth=6;for(let x=0;x<=256;x+=64){g.beginPath();g.moveTo(x,0);g.lineTo(x,512);g.stroke();}for(let y=0;y<=512;y+=86){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();}
  t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();
const Engawa:React.FC<{s:number}>=({s})=>{
  const PH=3.0;
  let pos:number[],look:number[];
  if(s<L(34)){const k=ramp(s,L(33),E(33)+0.3);pos=mix([2.6,1.3,3.2],[0.9,PH-0.2,1.6],k);look=mix([0,1.0,-1.0],[0,PH-0.4,-1.0],k);}
  else{const k=ramp(s,L(34),L(34,2.4));pos=mix([0.9,PH-0.2,1.6],[0.32,0.12,-0.45],k);look=mix([0,PH-0.4,-1.0],[0,0.03,-0.92],k);}
  return <>
    <SoftCam pos={pos} look={look} fov={s<L(34)?44:52}/>
    <color attach="background" args={['#f2c79c']}/>
    <Eve/>
    <RoomShell w={8} d={5} h={3.2} wall="#e7dcc8" lights={false}/>
    {/* 奥の障子 */}
    {[-3,-1,1,3].map(x=><mesh key={x} position={[x,1.15,-2.45]}><planeGeometry args={[1.9,2.3]}/><meshStandardMaterial map={shojiTex()} roughness={0.95}/></mesh>)}
    <RBox w={8} h={0.1} d={0.12} r={0.01} at={[0,2.3,-2.44]} color="#8a6a4a" shadow={false}/>
    <HeightPillar at={[0,0,-1.0]} h={PH} marks={14}/>
    {/* 100と160の傷の間の赤い定規（足もと 3cm〜4.8cm） */}
    <RBox w={0.012} h={0.022} d={0.004} r={0.001} at={[0.03,0.028,-0.94]} color="#d9423b" shadow={false} sink/>
    {/* 足もとの小さな町の人（押し合う） */}
    <group userData={{float:true}}><Crowd n={10} cols={5} gap={0.04} at={[0,0.002,-0.8]} t={s*2} seed={9} s={0.1}/></group>
    {/* 家族3代 */}
    <Person at={[-1.2,0,-0.4]} rotY={0.4} s={PERSON_S} old cloth="#6b5d52" pants="#3b4252" face="smile"/>
    <Person at={[1.2,0,-0.3]} rotY={-0.4} s={PERSON_S} cloth="#5d7fa8" pants="#2b2e34" skin={TOWN.SKIN[1]} hair={TOWN.HAIR[0]} face="smile"/>
    <Person at={[0.6,0,-0.7]} rotY={-0.3} s={PERSON_S} kid cloth="#e7c35a" pants="#5d6b7a" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[0]} hairStyle="short" face="happy"/>
    {LINT&&<SceneLint s={s} tag="縁側の柱"/>}
  </>;};

// --- 41行目：AI会社の会議室 ---
const Meeting:React.FC<{s:number}>=({s})=>{
  const a=ramp(s,L(41),E(41)+0.3)*0.9;
  const pos=[Math.sin(0.6+a)*3.0,2.5,Math.cos(0.6+a)*2.7-0.5],look=[0,0.9,-0.5];
  const seats=[[-1.2,-1],[0,-1],[1.2,-1],[-1.2,1],[0,1]];
  return <>
    <SoftCam pos={pos} look={look} fov={44}/>
    <color attach="background" args={['#cfe0ee']}/>
    <Day/>
    <RoomShell w={7} d={6} h={2.8} at={[0,0,-0.5]} floor="tile" wall="#eef0ef"/>
    {[-1.6,0.6].map((z,k)=><Win key={k} at={[-3.47,0,z]} rotY={Math.PI/2} w={1.6} h={1.3} sill={0.85}/>)}
    <Whiteboard at={[0,0,-3.46]} w={2.2} h={1.1}/>
    <MeetingTable at={[0,0,-0.5]} w={3} chairs={6}/>
    {seats.map(([x,side],i)=><Sitter key={i} at={[x,CHAIR_SEAT,-0.5+side*0.7]} rotY={side>0?Math.PI:0} cloth={pick(OFFICE,i)} pants="#2b2e34" skin={pick(TOWN.SKIN,i+1)} hair={pick(TOWN.HAIR,i)} hairStyle={i%2?'bob':'short'} skirt={i%2?'#3b4252':undefined} arm={0.6} face={i%2?'smile':'open'}/>)}
    <group userData={{float:true}}><AiNet2 f={s*30} p={[2.15,1.3,-0.5]} s={0.28} power={0.75}/></group>
    <Plant at={[3.0,0,-3.0]} s={1.1} seed={2}/>
    {LINT&&<SceneLint s={s} tag="会議室"/>}
  </>;};

// =====================================================================
// 2Dの事実パネル（行ごと）
// =====================================================================
const Bar:React.FC<{x:number,y:number,w:number,h:number,k:number,c:string}>=({x,y,w,h,k,c})=><div style={{position:'absolute',left:x,top:y+h*(1-k),width:w,height:h*k,borderRadius:'10px 10px 0 0',background:c}}/>;
const P11:React.FC<{s:number}>=({s})=>{const a=L(11);const k1=ramp(s,a+1.0,a+2.2),k2=ramp(s,a+3.0,a+4.2);
  return <Paper s={s} a={a} b={E(11)} title={<>メンサ型テスト（公開問題）での<R>AIの点数</R></>} sub="人間向けのIQ問題をAIに解かせた点数" src="TrackingAI（公開問題）／2025年 o3＝136、2026年＝150" k="fact">
    <div style={{position:'absolute',left:200,top:700,width:1100,height:3,background:'#9aa1a9'}}/>
    <div style={{position:'absolute',left:200,top:700-440*(160/170),width:1100,borderTop:'4px dashed #d9423b'}}/>
    <Ab x={1320} y={700-440*(160/170)-26}><T size={34} color="#d9423b">160（大人用テストの上限）</T></Ab>
    <Bar x={360} y={260} w={220} h={440} k={k1*136/170} c="#9fb6d6"/><Bar x={820} y={260} w={220} h={440} k={k2*150/170} c="#4f86c6"/>
    <Ab x={400} y={712}><T size={40}>2025年</T></Ab><Ab x={860} y={712}><T size={40}>2026年</T></Ab>
    <Ab x={420} y={620-440*k1*136/170} o={k1}><T size={64} w={900}>136</T></Ab><Ab x={880} y={620-440*k2*150/170} o={k2}><T size={64} w={900} color="#2f5f9a">150</T></Ab>
    <Ab x={1320} y={560} o={ramp(s,a+6,a+6.6)}><Tag2 k="calc" label="注意">人間のIQと同じ意味ではない</Tag2></Ab>
  </Paper>;};
const P16:React.FC<{s:number}>=({s})=>{const a=L(16);
  const subj=['国語','数学1A','数学2BC','英語R','英語L','物理','化学','生物','地学','日本史','世界史','地理','公共倫理','政経','情報'];const full=[1,2,5,6,7,9,10,13,14];
  return <Paper s={s} a={a} b={E(16)} title={<>2026年1月の共通テスト：AIの得点 <R>9科目が満点</R></>} sub="15科目の平均 約97%（民間の検証）" src="2026年1月17・18日 大学入学共通テスト／民間の検証（LifePrompt）" k="fact">
    <div style={{position:'absolute',left:150,top:280,display:'grid',gridTemplateColumns:'repeat(5,300px)',gap:18}}>
      {subj.map((n,i)=>{const on=full.includes(i)&&s>a+2.6+full.indexOf(i)*0.35;return <div key={i} style={{height:120,borderRadius:12,background:on?'#20324d':'#e3ded3',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',boxShadow:on?'0 0 24px rgba(255,200,80,0.45)':'none'}}>
        <T size={28} color={on?'#c9d6e8':'#6b7280'}>{n}</T><T size={42} w={900} color={on?'#ffd45a':'#9aa1a9'}>{on?'満点':'—'}</T></div>;})}
    </div>
  </Paper>;};
const P17:React.FC<{s:number}>=({s})=>{const a=L(17);const k=ramp(s,a+0.6,a+9);
  return <Paper s={s} a={a} b={E(17)} title={<>10年前：東ロボくんは<R>「合格」をやめた</R></>} src="国立情報学研究所「ロボットは東大に入れるか」2015年11月 模試結果／2016年11月 成果報告" k="fact">
    <div style={{position:'absolute',left:200,top:560,width:1500*k,height:14,borderRadius:7,background:'#4f86c6'}}/>
    {[[0,'2015','模試 偏差値57.8','#2b2f3a',0.6],[0.12,'2016','「合格」目標をやめる','#d9423b',4.2],[1,'2026','共通テストで9科目満点','#2f5f9a',9.4]].map(([p,y,t,c,d]:any,i)=>
      <Ab key={i} x={170+1500*p-(p===1?260:0)} y={i===1?600:380} o={ramp(s,a+d,a+d+0.5)}><div style={{display:'flex',flexDirection:'column',gap:6}}><T size={52} w={900} color={c}>{y}</T><T size={38}>{t}</T></div></Ab>)}
    <Ab x={420} y={760} o={ramp(s,a+11,a+11.6)}><T size={36} color="#6b7280">理由：意味を深く読み取るのが苦手だった</T></Ab>
  </Paper>;};
const P20:React.FC<{s:number}>=({s})=>{const a=L(20);const x=ramp(s,a+3.2,a+3.6),o=ramp(s,a+5.0,a+5.4);
  return <Paper s={s} a={a} b={E(20)} title={<>国語・小説：<R>全部のAIが間違えた</R>問題</>} sub="登場人物の気持ちを読む問い" src="2026年共通テスト・国語（小説）の民間の検証／中高生の読解力調査 約1万5千人（2015年〜）" k="fact">
    <Ab x={240} y={330}><Card style={{width:560,height:280,display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',position:'relative'}}><T size={30} color="#6b7280">AIの答え</T><T size={64} w={900}>過去の反省</T>
      <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:220,fontWeight:900,color:'#d9423b',opacity:x*0.8}}>×</div></Card></Ab>
    <Ab x={1020} y={330} o={o}><Card style={{width:560,height:280,display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',border:'5px solid #3f8f5a'}}><T size={30} color="#6b7280">正解</T><T size={64} w={900} color="#3f8f5a">今への妥協</T></Card></Ab>
  </Paper>;};
const P23:React.FC<{s:number}>=({s})=>{const a=L(23);const k1=ramp(s,a+8.5,a+9.5),k2=ramp(s,a+11,a+12.5);
  return <Paper s={s} a={a} b={E(23)} title={<>「人類最後の試験」での<R>AIの正答率</R></>} sub="2,500問／約50か国・約1,000人の専門家が作成" src="Humanity's Last Exam（Nature 2026年1月28日掲載）／Gemini 3 Pro 38.3%" k="fact">
    <div style={{position:'absolute',left:240,top:700,width:1300,height:3,background:'#9aa1a9'}}/>
    <Bar x={420} y={260} w={260} h={440} k={k1*0.08} c="#9fb6d6"/><Bar x={1000} y={260} w={260} h={440} k={k2*0.383} c="#4f86c6"/>
    <Ab x={380} y={712}><T size={36}>公開直後（2025年）</T></Ab><Ab x={950} y={712}><T size={36}>1年足らずで</T></Ab>
    <Ab x={430} y={600} o={k1}><T size={52} w={900}>ひと桁%</T></Ab><Ab x={1010} y={440} o={k2}><T size={72} w={900} color="#2f5f9a">38.3%</T></Ab>
  </Paper>;};
const P25:React.FC<{s:number}>=({s})=>{const a=L(25);const k1=ramp(s,a+6.5,a+8),k2=ramp(s,a+9,a+11);
  return <Paper s={s} a={a} b={E(25)} title={<>機械が<R>すべての仕事</R>で人間を上回る確率</>} sub="AI研究者2,778人への調査（予測）" src="Grace ほか／2023年調査・2024年発表／2,778人" k="pred" bg="#fbf3dc">
    <div style={{position:'absolute',left:200,top:600,width:1500,height:14,borderRadius:7,background:'#e3d3a6'}}/>
    {[[0.08,'2027年まで',`${Math.round(k1*10)}%`,k1],[0.75,'2047年',`${Math.round(k2*50)}%`,k2]].map(([p,y,v,k]:any,i)=>
      <Ab key={i} x={200+1500*p-60} y={360} o={cl(k*3)}><div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:8}}><T size={96} w={900} color="#b07a00">{v}</T><div style={{width:20,height:20,borderRadius:10,background:'#d9a21b'}}/><T size={40}>{y}</T></div></Ab>)}
  </Paper>;};
const P27:React.FC<{s:number}>=({s})=>{const a=L(27);const n=Math.floor(ramp(s,a+1.5,a+5.8)*60);const stop=s>a+5.2;
  return <Paper s={s} a={a} b={L(27,6.5)} title={<>数を赤と青に塗り分けるパズル：<R>7,825で塗れなくなる</R></>} src="ブール・ピタゴラス三つ組問題（2016年、テキサス大ほか）／証明 約200TB（圧縮 68GB）" k="fact">
    <div style={{position:'absolute',left:140,top:330,width:1640,display:'flex',flexWrap:'wrap',gap:8}}>
      {Array.from({length:n},(_,i)=><div key={i} style={{width:44,height:44,borderRadius:6,background:i===59&&stop?'#fff':((i*7919)%5<2?'#d9423b':'#4f86c6'),border:i===59&&stop?'4px dashed #2b2f3a':'none'}}/>)}
    </div>
    <Ab x={1240} y={640} o={ramp(s,a+4.5,a+5)}><Card><T size={44}>7,824まで ○ ／ <R>7,825 ×</R></T></Card></Ab>
  </Paper>;};
const P30:React.FC<{s:number}>=({s})=>{const a=L(30);const k=ramp(s,a+0.4,a+3.5);const pts=Array.from({length:121},(_,i)=>{const x=40+i;const y=Math.exp(-((x-100)**2)/(2*15*15));return `${200+(x-40)*10},${780-y*420}`;}).join(' ');
  return <Paper s={s} a={a} b={E(30)} title={<>IQ＝<R>同い年の中での順位</R></>} sub="平均100・ばらつき（標準偏差）15点" src="IQ1万＝平均から9,900点＝標準偏差の660個ぶん（このチャンネルの計算）" k="calc">
    <svg style={{position:'absolute',left:0,top:0}} width={1920} height={1080}><polyline points={pts} fill="none" stroke="#4f86c6" strokeWidth={8} strokeDasharray={2400} strokeDashoffset={2400*(1-k)}/>
      <line x1={200} y1={782} x2={1440} y2={782} stroke="#9aa1a9" strokeWidth={3}/>
      {[[100,'100'],[160,'160']].map(([v,t]:any)=><g key={t}><line x1={200+(v-40)*10} y1={360} x2={200+(v-40)*10} y2={782} stroke={v===160?'#d9423b':'#7b8291'} strokeWidth={3} strokeDasharray="8 8"/><text x={200+(v-40)*10-30} y={830} fontSize={40} fontWeight={800} fill={v===160?'#d9423b':'#3b3f4a'} fontFamily="ZenyaSans,Noto Sans JP">{t}</text></g>)}
    </svg>
    <Ab x={1460} y={640} o={ramp(s,a+6,a+6.6)}><div style={{display:'flex',alignItems:'center',gap:16}}><T size={56} w={900} color="#d9423b">→→→</T><Card><T size={40}>IQ1万は<R>660個ぶん</R>右</T></Card></div></Ab>
  </Paper>;};
const P31:React.FC<{s:number}>=({s})=>{const a=L(31);const sh=(s-a)*420;const k=ramp(s,a+9,a+12);
  return <Paper s={s} a={a} b={E(31)} title={<>IQ1万の人が生まれる確率：<R>10の94,593乗分の1</R></>} src="人類の総数 約1,170億人（PRB、2022年の推定）／確率はこのチャンネルの試算" k="calc">
    <div style={{position:'absolute',left:0,right:0,top:300,overflow:'hidden',height:200}}>
      <div style={{position:'absolute',left:-sh%1200,whiteSpace:'nowrap',fontFamily:SANS,fontWeight:900,fontSize:84,color:'#c9ced4',letterSpacing:4}}>{'0'.repeat(160)}</div>
      <div style={{position:'absolute',left:-(sh*0.7)%1200,top:100,whiteSpace:'nowrap',fontFamily:SANS,fontWeight:900,fontSize:84,color:'#dfe2e6',letterSpacing:4}}>{'0'.repeat(160)}</div>
    </div>
    <Ab x={140} y={560} o={k}><div style={{display:'flex',flexWrap:'wrap',width:1100,gap:6}}>{Array.from({length:117},(_,i)=><div key={i} style={{width:14,height:14,borderRadius:7,background:'#4f86c6'}}/>)}</div></Ab>
    <Ab x={1300} y={590} o={k}><Card><T size={40}>人類ぜんぶ 約1,170億人<br/><R>足りない</R></T></Card></Ab>
  </Paper>;};
const P32:React.FC<{s:number}>=({s})=>{const a=L(32);const k=ramp(s,a+2.4,a+3.6);
  return <Paper s={s} a={a} b={E(32)} title={<>IQ1万は、<R>点数ではない</R></>} sub="この動画では「別の物差しの名前」＝たとえとして使う" src="たとえ：IQは足し算・掛け算できる量ではない" k="calc">
    <Ab x={420} y={420} o={1-k}><T size={220} w={900} color="#2b2f3a">10000</T></Ab>
    <Ab x={360} y={470} o={k}><div style={{width:1200,height:120,borderRadius:10,background:'#e7c35a',position:'relative',boxShadow:'0 8px 20px rgba(0,0,0,0.15)'}}>
      {Array.from({length:31},(_,i)=><div key={i} style={{position:'absolute',left:20+i*38.7,top:0,width:4,height:i%5===0?60:34,background:'#5a4a2a'}}/>)}</div></Ab>
  </Paper>;};
const P35:React.FC<{s:number}>=({s})=>{const a=L(35);
  return <Paper s={s} a={a} b={E(35)} title={<>点数のずば抜けた子ども<R>1,528人</R>を一生追った</>} sub="1921年〜 アメリカの心理学者ターマンの追跡調査" src="ターマンの追跡調査（1921年〜、スタンフォード大）" k="fact">
    {[['1921年〜','調査の開始',2.5],['平均IQ 151','選ばれた子ども',6.5],['ノーベル賞 0人','その一生で',10]].map(([b,t,d]:any,i)=><Ab key={i} x={180+i*540} y={380} o={ramp(s,a+d,a+d+0.5)}>
      <Card style={{width:480,height:260,display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',gap:10}}><T size={i===2?64:58} w={900} color={i===2?'#d9423b':'#2b2f3a'}>{b}</T><T size={32} color="#6b7280">{t}</T></Card></Ab>)}
  </Paper>;};
const P36:React.FC<{s:number}>=({s})=>{const a=L(36);
  return <Paper s={s} a={a} b={E(36)} title={<>選ばれなかった子から、<R>2人のノーベル物理学賞</R></>} sub="点数欄は、いちばんいい子を落とした" src="記事による（Nautilus など）／受賞年はノーベル財団" k="fact">
    {[['ウィリアム・ショックレー','1956年 ノーベル物理学賞（トランジスタ）',4.5],['ルイス・アルバレス','1968年 ノーベル物理学賞（素粒子の検出）',6.0]].map(([n,t,d]:any,i)=><Ab key={i} x={200+i*780} y={360} o={ramp(s,a+d,a+d+0.5)}>
      <Card style={{width:700,padding:'30px 36px'}}><div style={{display:'flex',alignItems:'center',gap:24}}><div style={{width:120,height:150,borderRadius:10,background:'#e3ded3',display:'flex',alignItems:'center',justifyContent:'center'}}><T size={24} color="#9aa1a9">実在の人物</T></div>
        <div style={{display:'flex',flexDirection:'column',gap:10}}><T size={42} w={900}>{n}</T><T size={26} color="#6b7280">{t}</T><T size={26} color="#d9423b">調査の選考に漏れた</T></div></div></Card></Ab>)}
  </Paper>;};
const P39:React.FC<{s:number}>=({s})=>{const a=L(39);
  return <Paper s={s} a={a} b={E(39)} title={<>賢さと、何を望むかは、<R>別の欄</R></>} sub="知能の高さと目的は、ほぼ独立（直交性）" src="ニック・ボストロム『Superintelligence』（2014年）第7章" k="fact">
    <Ab x={240} y={330} o={ramp(s,a+3,a+3.5)}><div style={{width:330,height:460,borderRadius:8,background:'#20324d',boxShadow:'8px 10px 24px rgba(0,0,0,0.25)',display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',gap:20}}><T size={34} color="#ffd45a">SUPER</T><T size={34} color="#ffd45a">INTELLIGENCE</T><T size={24} color="#c9d6e8">2014</T></div></Ab>
    <Ab x={760} y={400} o={ramp(s,a+5.5,a+6)}><div style={{display:'flex',gap:40}}>{['知能の高さ','目的'].map((t,i)=><Card key={i} style={{width:380,height:220,display:'flex',alignItems:'center',justifyContent:'center'}}><T size={54} w={900} color={i?'#d9423b':'#2b2f3a'}>{t}</T></Card>)}</div></Ab>
  </Paper>;};
const P40:React.FC<{s:number}>=({s})=>{const a=L(40);
  return <Paper s={s} a={a} b={E(40)} title={<>目的欄は、<R>もう書かれ始めている</R></>} sub="書いているのはAI会社の人たち" src="OpenAI「Model Spec」2024年5月8日／Anthropic「Claude's Constitution」2026年1月22日" k="fact">
    {[['OpenAI','モデル・スペック','2024年5月',2.5],['Anthropic','憲法（AIの価値観）','2026年1月',5.5]].map(([c,t,d,w]:any,i)=><Ab key={i} x={260+i*720} y={330} o={ramp(s,a+w,a+w+0.5)}>
      <div style={{width:560,height:420,borderRadius:10,background:'#fff',boxShadow:'0 8px 22px rgba(0,0,0,0.15)',padding:'40px 44px',display:'flex',flexDirection:'column',gap:18}}><T size={30} color="#6b7280">{c}</T><T size={52} w={900}>{t}</T><T size={32}>{d} 公開</T>
        {[0,1,2,3].map(j=><div key={j} style={{height:12,borderRadius:6,background:'#e3ded3',width:`${90-j*12}%`}}/>)}</div></Ab>)}
  </Paper>;};
// 答え合わせ（44〜49）・反論（50〜51）
const A44:React.FC<{s:number}>=({s})=>{const a=L(44);
  return <Paper s={s} a={a} b={E(44)} title={<>答え合わせ：<R>点数欄の裏側</R></>} sub="ここからは事実だけ" k="fact" src="以下、すべて出典つき">
    <Ab x={560} y={330} o={ramp(s,a+1,a+1.6)}><div style={{width:800,height:480,borderRadius:8,background:'#fff',boxShadow:'0 8px 22px rgba(0,0,0,0.12)',padding:40,display:'flex',flexDirection:'column',gap:22}}>
      {[0,1,2,3,4].map(j=><div key={j} style={{height:16,borderRadius:8,background:'#e3ded3',width:`${92-j*9}%`}}/>)}
      <div style={{marginTop:20,alignSelf:'flex-end',width:200,height:100,border:'4px solid #d9423b',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'center'}}><T size={34} color="#d9423b">点数欄</T></div></div></Ab>
  </Paper>;};
const A45:React.FC<{s:number}>=({s})=>{const a=L(45);
  return <Paper s={s} a={a} b={E(45)} title={<>IQテストの最初は<R>1905年</R></>} sub="フランスのビネとシモン" src="ビネ＆シモン 知能検査（1905年、1908年改訂）" k="fact">
    {[['目的','学校で助けが要る子を見つける',2.5,'#2b2f3a'],['順位づけの道具','ではなかった',7,'#d9423b'],['2人の考え','知能は変わりうる／比べるのは似た背景の子だけ',10,'#2b2f3a']].map(([h,t,d,c]:any,i)=><Ab key={i} x={180} y={300+i*170} o={ramp(s,a+d,a+d+0.5)}>
      <Card style={{display:'flex',gap:30,alignItems:'center'}}><T size={44} w={900} color={c}>{h}</T><T size={38}>{t}</T></Card></Ab>)}
  </Paper>;};
const A46:React.FC<{s:number}>=({s})=>{const a=L(46);const k=ramp(s,a+5,a+11);const k2=ramp(s,a+13,a+16);
  const up=Array.from({length:8},(_,i)=>`${260+i*150},${680-i*40}`).join(' ');
  return <Paper s={s} a={a} b={E(46)} title={<>「100」は固定ではない：<R>昔の基準で測ると上がっていた</R></>} sub="検査は改訂のたびに平均を100に引き直す" src="フリン効果（アメリカで10年に約3点）／Bratsberg & Rogeberg 2018（ノルウェー）" k="fact">
    <svg style={{position:'absolute',left:0,top:0}} width={1920} height={1080}><line x1={240} y1={700} x2={1500} y2={700} stroke="#9aa1a9" strokeWidth={3}/>
      <polyline points={up} fill="none" stroke="#4f86c6" strokeWidth={10} strokeDasharray={1200} strokeDashoffset={1200*(1-k)}/>
      <polyline points={`${1310},${405} ${1420},${410} ${1530},${445}`} fill="none" stroke="#d9423b" strokeWidth={10} strokeDasharray={300} strokeDashoffset={300*(1-k2)}/></svg>
    <Ab x={300} y={715}><T size={34} color="#6b7280">昔の生まれ　→　最近の生まれ</T></Ab>
    <Ab x={640} y={300} o={ramp(s,a+9,a+9.5)}><Card><T size={40}>アメリカ：10年で<R>約3点</R>上がる</T></Card></Ab>
    <Ab x={1260} y={250} o={k2}><Card><T size={36}>ノルウェー：<R>下がり始めた</R>研究も</T></Card></Ab>
  </Paper>;};
const A47:React.FC<{s:number}>=({s})=>{const a=L(47);const k1=ramp(s,a+19,a+20),k2=ramp(s,a+21,a+22);
  return <Paper s={s} a={a} b={E(47)} title={<>計算する馬「<R>クレバー・ハンス</R>」</>} sub="馬は、質問者の体のかすかな緊張を見ていた" src="プフングストの調査（1907年）／正解 89%（50/56）→ 6%（2/35）" k="fact">
    <Ab x={260} y={330} o={ramp(s,a+6,a+6.5)}><Card style={{width:560,height:420,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16}}><T size={36} color="#6b7280">質問者が見える</T><T size={150} w={900} color="#2f5f9a">{Math.round(k1*89)}%</T></Card></Ab>
    <Ab x={1000} y={330} o={ramp(s,a+20.5,a+21)}><Card style={{width:560,height:420,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:16,border:'5px solid #d9423b'}}><T size={36} color="#6b7280">質問者が見えない</T><T size={150} w={900} color="#d9423b">{Math.round(k2*6)}%</T></Card></Ab>
  </Paper>;};
const A48:React.FC<{s:number}>=({s})=>{const a=L(48);
  return <Paper s={s} a={a} b={E(48)} title={<>答えを知っている採点者がいると、<R>答えは漏れる</R></>} sub="AIのテストも同じ心配がつきまとう" src="補足：公開問題は学習に混ざるおそれがあるため、非公開問題で別に測る" k="calc" >
    {[['公開問題','学習に混ざるおそれ','#d9423b'],['非公開問題','別に測る','#3f8f5a']].map(([h,t,c]:any,i)=><Ab key={i} x={300+i*700} y={360} o={ramp(s,a+1+i*2.5,a+1.5+i*2.5)}>
      <Card style={{width:560,height:300,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:18,borderTop:`10px solid ${c}`}}><T size={56} w={900}>{h}</T><T size={36} color="#6b7280">{t}</T></Card></Ab>)}
  </Paper>;};
const Ceiling:React.FC<{s:number,a:number,x:number,y:number}>=({s,a,x,y})=>{const k=ramp(s,a,a+2.5);
  return <Ab x={x} y={y}><div style={{position:'relative',width:500,height:460}}>
    <div style={{position:'absolute',left:0,top:0,width:500,height:22,borderRadius:6,background:'#d9423b'}}/>
    <div style={{position:'absolute',left:200,bottom:0,width:100,height:440*k,background:'#e7c35a',borderRadius:'8px 8px 0 0'}}>{Array.from({length:12},(_,i)=><div key={i} style={{position:'absolute',left:0,bottom:i*36,width:i%2?30:50,height:4,background:'#5a4a2a'}}/>)}</div>
  </div></Ab>;};
const A49:React.FC<{s:number}>=({s})=>{const a=L(49);
  return <Paper s={s} a={a} b={E(49)} title={<>知能とは、<R>新しい技能を身につける効率</R></>} sub="点数は、能力の一部を、ある時代の人の中で並べたもの" src="François Chollet「On the Measure of Intelligence」（2019年）" k="fact">
    <Ceiling s={s} a={a+13} x={1180} y={300}/>
    <Ab x={200} y={420} o={ramp(s,a+4,a+4.6)}><Card><T size={40}>持ち帰る物差し：<R>天井のある物差し</R></T></Card></Ab>
  </Paper>;};
const A50:React.FC<{s:number}>=({s})=>{const a=L(50);
  return <Paper s={s} a={a} b={E(50)} title={<>反論：<R>AIの点数 ≠ 人間のIQ</R></>} sub="点数が上がっても、中身は別かもしれない" src="AIの点数は、人のIQと同列に並べない" k="calc">
    <Ab x={420} y={380} o={ramp(s,a+1.5,a+2)}><div style={{display:'flex',alignItems:'center',gap:50}}><Card><T size={60} w={900}>AIの点数</T></Card><T size={120} w={900} color="#d9423b">≠</T><Card><T size={60} w={900}>人間のIQ</T></Card></div></Ab>
  </Paper>;};
const A51:React.FC<{s:number}>=({s})=>{const a=L(51);
  return <Paper s={s} a={a} b={E(51)} title={<>この動画が言っているのは</>} sub="AIがIQ何点か、ではない" k="calc" src="このチャンネルのまとめ">
    <Ceiling s={s} a={a+5} x={1200} y={300}/>
    <Ab x={200} y={430} o={ramp(s,a+5,a+5.6)}><Card><T size={48}>人間の物差しが、<R>先に頭打ち</R>になる</T></Card></Ab>
  </Paper>;};
const Dark:React.FC<{s:number}>=({s})=>{const k=ramp(s,L(55),L(55,1.2));
  return <AbsoluteFill style={{background:`rgb(${Math.round(240-k*215)},${Math.round(232-k*207)},${Math.round(220-k*195)})`,alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:SANS,fontSize:44,fontWeight:800,color:'#e9e4da',opacity:k,letterSpacing:6}}>超知能の前夜</div></AbsoluteFill>;};

// =====================================================================
// 場面の割り当て
// =====================================================================
const at=(s:number,i:number)=>s>=L(i)-0.15;
const sceneOf=(s:number):string=>{
  const order:[number,string][]=[[8,'office'],[10,'stadium'],[11,'p11'],[12,'kitchen'],[13,'class'],[15,'lecture'],[16,'p16'],[17,'p17'],[18,'grading'],[19,'results'],[20,'p20'],[21,'empty'],
    [22,'center'],[23,'p23'],[24,'center'],[25,'p25'],[26,'center'],[27,'p27'],[28,'kidroom'],[29,'sky'],[30,'p30'],[31,'p31'],[32,'p32'],[33,'engawa'],[35,'p35'],[36,'p36'],[37,'nightTown'],
    [38,'living2'],[39,'p39'],[40,'p40'],[41,'meeting'],[42,'hallEmpty'],[44,'a44'],[45,'a45'],[46,'a46'],[47,'a47'],[48,'a48'],[49,'a49'],[50,'a50'],[51,'a51'],[52,'slopeEnd'],[55,'dark']];
  let sc='open';for(const [i,n] of order)if(at(s,i))sc=n;
  if(sc==='p27'&&s>=L(27,6.5))sc='dc';
  return sc;};

export const IQFull:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const sc=sceneOf(s);
  const end:[number[],number[]]=s<L(54)?cam(s,L(52),E(53)+1,[0.9,0.42,7.4],[0.6,0.6,5.4],[-0.1,1.4,-10],[-0.2,1.7,-10]):cam(s,L(54),E(54)+0.5,[0.6,0.6,5.4],[0.2,BY-1.2,SZ+5],[-0.2,1.7,-10],[0,BY,SZ-1.6]);
  const walk=ramp(s,L(52),E(54));
  return <AbsoluteFill style={{background:'#000'}}>
    {sc==='open'&&<IQOpenBody s={s} sub={false}/>}
    {sc==='office'&&<Canvas3 exposure={1.1}><Office s={s}/></Canvas3>}
    {sc==='stadium'&&<Canvas3 exposure={1.1}><Stadium s={s}/></Canvas3>}
    {sc==='kitchen'&&<Canvas3 exposure={1.15}><KitchenAM s={s}/></Canvas3>}
    {sc==='class'&&<Canvas3 exposure={1.1}><Classroom s={s} tag="小学校の教室" cam={s<L(14)?cam(s,L(13),E(13),[2.6,1.7,3.3],[1.4,1.6,1.9],[0,1.2,-3],[0,1.4,-3]):cam(s,L(14),E(14)+0.3,[1.4,1.6,1.9],[0.6,1.4,1.2],[0,1.4,-3],[0,2.3,-3])} plate={s<L(14)?-1:ramp(s,L(14,1.0),L(14,4.0))}/></Canvas3>}
    {sc==='lecture'&&<Canvas3 exposure={1.1}><Lecture s={s} tag="大講堂" cam={cam(s,L(15),E(15)+0.3,[-3.2,1.6,3.2],[0.4,2.4,0.6],[0,2.0,-5],[1.5,1.6,-3.6])}/></Canvas3>}
    {sc==='hallEmpty'&&<Canvas3 exposure={1.15}><Lecture s={s} empty tag="空の大講堂" cam={cam(s,L(42),E(43)+0.3,[3.8,2.8,0.8],[2.3,2.45,-1.1],[1.2,1.5,-3.8],[1.5,1.6,-3.5])}/></Canvas3>}
    {sc==='grading'&&<Canvas3 exposure={1.25}><Grading s={s}/></Canvas3>}
    {sc==='results'&&<Canvas3 exposure={1.1}><Results s={s}/></Canvas3>}
    {sc==='empty'&&<Canvas3 exposure={1.15}><Classroom s={s} eve tag="夕方の空き教室" cam={cam(s,L(21),E(21)+0.3,[-2.6,1.5,-2.4],[-0.6,1.35,0.2],[1.5,1.0,1.8],[2.1,1.0,2.2])}/></Canvas3>}
    {sc==='center'&&<Canvas3 exposure={1.05}><Center s={s}/></Canvas3>}
    {sc==='dc'&&<Canvas3 exposure={1.1}><DC s={s}/></Canvas3>}
    {sc==='kidroom'&&<Canvas3 exposure={1.25}><KidRoom s={s}/></Canvas3>}
    {sc==='sky'&&<Canvas3 exposure={1.1}><Slope s={s} o={{v:'eve',town:true,people:false,blank:true,cam:cam(s,L(29),E(29)+0.3,[0.15,BY-0.5,SZ+3.4],[0,34,26],[0,BY,SZ-1.6],[0,0,-6])}}/></Canvas3>}
    {sc==='engawa'&&<Canvas3 exposure={1.15}><Engawa s={s}/></Canvas3>}
    {sc==='nightTown'&&<Canvas3 exposure={1.5}><Slope s={s} o={{v:'night',town:true,people:false,blank:true,cam:cam(s,L(37),E(37)+1.2,[4,9,12],[10,20,32],[0,16,-20],[0,24,-20]),extra:<group position={[6.5,slopeY(SZ+0.6)+0.001,-15.5]} scale={15}><HeightPillar h={3} marks={14}/></group>}}/></Canvas3>}
    {sc==='living2'&&<Canvas3 exposure={1.25}><Living s={s} flip={ramp(s,L(38,0.8),L(38,2.2))} cam={cam(s,L(38),E(38)+0.3,[1.5,1.32,1.95],[0.25,1.45,0.6],[-0.3,0.86,-0.6],[-0.22,0.72,-0.3])}/></Canvas3>}
    {sc==='meeting'&&<Canvas3 exposure={1.1}><Meeting s={s}/></Canvas3>}
    {sc==='slopeEnd'&&<Canvas3 exposure={1.1}><Slope s={s} o={{v:'eve',blank:true,people:false,cam:end,extra:<group userData={{float:true}}>
      <Person at={[0.2,slopeY(-6+walk*4.5),-6+walk*4.5]} cloth="#2f3a4f" pants={TOWN.SKIN[0]} skirt="#2f3a4f" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[0]} hairStyle="long" walk={s*4} bag face="smile"/>
      <Person at={[-0.7,0.002,2.6]} rotY={Math.PI} cloth="#c98576" pants="#4a4f5a" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[1]} hairStyle="bob" bag face="smile"/>
      <Person at={[-0.3,0.002,2.75]} rotY={Math.PI} kid cloth="#d9b48a" pants={TOWN.SKIN[0]} skirt="#c96a6a" skin={TOWN.SKIN[0]} hair={TOWN.HAIR[0]} hairStyle="twin" wave={0.4+0.3*Math.sin(s*5)} face="happy"/></group>}}/></Canvas3>}
    {sc==='p11'&&<P11 s={s}/>}{sc==='p16'&&<P16 s={s}/>}{sc==='p17'&&<P17 s={s}/>}{sc==='p20'&&<P20 s={s}/>}{sc==='p23'&&<P23 s={s}/>}{sc==='p25'&&<P25 s={s}/>}{sc==='p27'&&<P27 s={s}/>}
    {sc==='p30'&&<P30 s={s}/>}{sc==='p31'&&<P31 s={s}/>}{sc==='p32'&&<P32 s={s}/>}{sc==='p35'&&<P35 s={s}/>}{sc==='p36'&&<P36 s={s}/>}{sc==='p39'&&<P39 s={s}/>}{sc==='p40'&&<P40 s={s}/>}
    {sc==='a44'&&<A44 s={s}/>}{sc==='a45'&&<A45 s={s}/>}{sc==='a46'&&<A46 s={s}/>}{sc==='a47'&&<A47 s={s}/>}{sc==='a48'&&<A48 s={s}/>}{sc==='a49'&&<A49 s={s}/>}{sc==='a50'&&<A50 s={s}/>}{sc==='a51'&&<A51 s={s}/>}
    {sc==='dark'&&<Dark s={s}/>}
    <TextRoot>
      {sc!=='open'&&sc!=='dark'&&<Meter s={s}/>}
      {/* 創作の場面には「もしも」、試算には灰の札（右上） */}
      {['office','kitchen','class','lecture','grading','results','empty','center','kidroom','living2','meeting','slopeEnd','hallEmpty'].includes(sc)&&<div style={{position:'absolute',right:60,top:40}}><Tag2 k="if">このチャンネルが描いた場面</Tag2></div>}
      {['sky','engawa','nightTown'].includes(sc)&&<div style={{position:'absolute',right:60,top:40}}><Tag2 k="calc">たとえ</Tag2></div>}
      {sc==='stadium'&&<div style={{position:'absolute',right:60,top:40}}><Tag2 k="fact">160＝約3万人に1人（正規分布の計算）</Tag2></div>}
      {/* 1章 */}
      <Pop s={s} a={L(8,6.5)} b={L(9)} style={{left:120,top:170}}><Card>あなたの点数欄：<R>100</R></Card></Pop>
      <Pop s={s} a={L(9,0.3)} b={E(9)+0.3} style={{left:0,right:0,top:170,display:'flex',justifyContent:'center'}}><Big size={100}>AIの欄：<R>{s<L(9,2.2)?String(100+Math.floor(ramp(s,L(9,0.4),L(9,2.2))*60)):'160以上'}</R></Big></Pop>
      <Pop s={s} a={L(10,1.0)} b={E(10)} style={{left:120,top:170}}><Card>日本なら <R>約4,000人</R></Card></Pop>
      <Pop s={s} a={L(10,4.2)} b={E(10)+0.2} style={{left:120,top:290}}><Card>満員の東京ドームで <R>1〜2人</R></Card></Pop>
      <Pop s={s} a={L(12,0.6)} b={E(12)+0.2} style={{right:120,top:180}}><div style={{width:300,padding:'24px 0',borderRadius:30,background:'#20242c',boxShadow:'0 10px 30px rgba(0,0,0,0.3)',display:'flex',flexDirection:'column',alignItems:'center',gap:8}}>
        <T size={26} color="#9fb6d6">今朝のAIの点数</T><T size={84} w={900} color="#fff">{161+Math.floor(ramp(s,L(12,2),L(12,4))*1)}</T><T size={26} color="#ffd45a">昨日より +1</T></div></Pop>
      <Pop s={s} a={L(13,3.4)} b={L(14)} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><div style={{padding:'10px 40px',border:'8px solid #d9423b',borderRadius:16,transform:`rotate(-6deg) scale(${1.4-0.4*ramp(s,L(13,3.4),L(13,3.7))})`,fontFamily:SANS,fontWeight:900,fontSize:110,color:'#d9423b',background:'rgba(255,255,255,0.85)'}}>160以上</div></Pop>
      <Pop s={s} a={L(14,4.2)} b={E(14)+0.2} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={96}>満点＝<R>測れるものの終わり</R></Big></Pop>
      {/* 2章 */}
      <Pop s={s} a={L(15,4.0)} b={E(15)+0.2} style={{left:120,top:170}}><Card>この席だけ <R>AIの答案</R></Card></Pop>
      <Pop s={s} a={L(18,6.0)} b={E(18)+0.2} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={96}>違いが<R>見つからない</R></Big></Pop>
      {['抽選','面接','AIに選ばせる'].map((t,i)=><Pop key={t} s={s} a={L(19,[3.2,4.0,4.9][i])} b={E(19)+0.2} style={{left:180+i*560,top:170}}><Card style={{width:460,textAlign:'center',border:i===2?'5px solid #d9423b':'none'}}>{t}</Card></Pop>)}
      <Pop s={s} a={L(19,8.2)} b={E(19)+0.2} style={{left:0,right:0,top:320,display:'flex',justifyContent:'center'}}><div style={{padding:24,border:'14px solid #b8935a',background:'#fff',fontFamily:SANS,fontWeight:900,fontSize:64,color:'#2b2f3a'}}>点数欄（飾り）</div></Pop>
      <Pop s={s} a={L(19,3.0)} b={E(19)+0.2} style={{left:180,top:270}}><Tag2 k="calc" label="このチャンネルの予想"/></Pop>
      <Pop s={s} a={L(21,0.5)} b={E(21)+0.2} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={92}>最後の席：<R>登場人物の気持ち</R></Big></Pop>
      {/* 3章 */}
      <Pop s={s} a={L(22,2.5)} b={E(22)+0.3} style={{left:120,top:170}}><Card>採点者：<span style={{opacity:1-ramp(s,L(22,5),L(22,7))}}>人間の名前</span></Card></Pop>
      <Pop s={s} a={L(24,0.3)} b={E(24)+0.2} style={{left:120,top:170}}><Card>採点者：<span style={{opacity:1-ramp(s,L(24,1),L(24,3.5)),textDecoration:'line-through'}}>問題を作った人</span></Card></Pop>
      <Pop s={s} a={L(26,0.6)} b={E(26)+0.2} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={96}>AIが、<R>AIを採点する</R></Big></Pop>
      <Pop s={s} a={L(28,0.4)} b={E(28)+2.6} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={92}>正しい答案を、<R>読める人がいない</R></Big></Pop>
      {/* 4章 */}
      <Pop s={s} a={L(29,0.5)} b={E(29)+0.2} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={96}>IQ1万の目に、<R>人類の点数</R>は？</Big></Pop>
      <Pop s={s} a={L(33,6.5)} b={L(34)} style={{left:120,top:170}}><Card>柱の高さ 3m ＝ <R>IQ1万</R></Card></Pop>
      <Pop s={s} a={L(33,10.5)} b={L(34)} style={{left:120,top:290}}><Card>IQ100 → 3cm／IQ160 → 4.8cm　差 <R>1.8cm</R></Card></Pop>
      <Pop s={s} a={L(34,2.6)} b={E(34)+0.2} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={92}><R>1.8cm</R>の中の、押し合い</Big></Pop>
      <Pop s={s} a={L(37,1.0)} b={E(37)+0.8} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={84}>測り間違えてきたことまで、<R>見える</R></Big></Pop>
      {/* 5章 */}
      <Pop s={s} a={L(38,2.6)} b={E(38)+0.3} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Card style={{fontSize:64,padding:'24px 60px'}}>目的：<span style={{display:'inline-block',width:420,borderBottom:'5px solid #2b2f3a'}}>&nbsp;</span></Card></Pop>
      <Pop s={s} a={L(41,0.5)} b={E(41)+0.3} style={{left:120,top:170}}><div style={{padding:'24px 34px',borderRadius:14,background:'#fff',boxShadow:'0 6px 20px rgba(0,0,0,0.14)',fontFamily:SANS,width:760}}>
        <T size={40} w={900}>目的欄</T>
        {[['作った会社','#4f86c6',2.2],['使う人','#3f8f5a',3.5],['超知能自身','#7a5af0',5.2]].map(([n,c,d]:any,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:18,marginTop:16}}><span style={{width:170,fontSize:28,fontWeight:800,color:'#3b3f4a'}}>{n}</span>
          <div style={{height:12,borderRadius:6,background:c,width:480*ramp(s,L(41,d),L(41,d+0.8))}}/>{i===2&&s>L(41,7.5)&&<span style={{fontSize:28,fontWeight:900,color:'#d9423b'}}>消せない</span>}</div>)}</div></Pop>
      <Pop s={s} a={L(42,0.4)} b={E(42)+0.2} style={{left:120,top:170}}><Card>入試の答案に、<R>目的欄はない</R></Card></Pop>
      <Pop s={s} a={L(43,0.5)} b={E(43)+0.3} style={{left:0,right:0,top:300,display:'flex',justifyContent:'center'}}><Big size={92}>目的欄を書いているのは、<R>誰？</R></Big></Pop>
      {/* 結び */}
      <Pop s={s} a={L(52,4.0)} b={E(52)+0.3} style={{left:0,right:0,top:180,display:'flex',justifyContent:'center'}}><Big size={96}>ほぼゼロなのは、<R>点数欄だけ</R></Big></Pop>
      <Pop s={s} a={L(53,0.5)} b={E(53)+1} style={{left:120,top:170}}><Card style={{fontSize:52}}>目的：<span style={{display:'inline-block',width:380,borderBottom:'5px solid #2b2f3a'}}>&nbsp;</span>　<span style={{fontSize:34,color:'#6b7280'}}>まだ空白</span></Card></Pop>
      {['高評価','チャンネル登録'].map((t,i)=><Pop key={t} s={s} a={L(54,6.5+i*0.6)} b={E(54)+0.5} style={{left:520+i*480,top:420}}><div style={{padding:'26px 44px',borderRadius:16,background:i?'#d9423b':'#fff',color:i?'#fff':'#2b2f3a',fontFamily:SANS,fontWeight:900,fontSize:56,boxShadow:'0 8px 24px rgba(0,0,0,0.2)',transform:`scale(${s>L(54,9.5+i*0.4)&&s<L(54,9.8+i*0.4)?0.92:1})`}}>{t}</div></Pop>)}
      {sc!=='dark'&&sc!=='open'&&<Sub s={s}/>}
      {sc==='open'&&<Sub s={s}/>}
      {LINT&&<HtmlLint s={s} tag="文字"/>}
    </TextRoot>
    {SUBS.map((_,i)=><Sequence key={i} from={Math.round(START[i]*FPS)} layout="none"><Audio src={staticFile(`iq/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={IQFULL_DUR} fps={FPS}/>
  </AbsoluteFill>;};

export const RootIQFull=()=>(<Composition id="IQFull" component={IQFull} durationInFrames={IQFULL_DUR} fps={FPS} width={1920} height={1080}/>);
