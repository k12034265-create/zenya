// ep25「誰にも命令されていないのに、AIが国のシステムに入った」本編（台本v2の全行、約10分）。
// 舞台（06_本編_舞台表）：台詞の主役＝役所の窓口 → 市役所の窓口ホールの中を軸に、章ごとに時間帯・光・小道具を変える。
// 主役が変わる所だけ舞台を足す：サーバー室（23a）・家の玄関（5章）。
// 定点＝右上「AIが入った国」。主役アイコン＝赤白の遮断機と「ダメです」の札。AIは AiNet2、人は Person2。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,Img,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import T from './timeline.json';
import IDS from './ids.json';
import {SoftCam} from '../SoftKit';
import {RoomShell,Door,WallClock,Plant,PaperStack,Desk,OfficeChair} from '../RoomKit';
import {Rack} from '../DKit';
import {FrontDoor} from '../HomeKit';
import {BoomBarrier} from '../GateKit';
import {Person2} from '../Person2';
import {RBox} from '../SoftKit';
import {AiNet2} from '../AiNet2';
import {KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {ez,mix,io,NAVY,SUBC,chunks} from '../ep21/Ep21Proto';
import {Board,PmBoard,DoorRow,EnteredHud,CX,CZ,CLR,FLAGS,BAR,GX,SHUT,Counter,path,RED,GOLD,INK,SANS,SERIF,GY,GZ} from '../ep25/Ep25Proto';
import {BOARDS,KIND,SP,Spec,TM,SHOTS,Bd} from './Ep25Spec';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
export const EP25F_DUR=Math.ceil((T.total+1.6)*FPS);
const LN=T.lines as {n:number,start:number,dur:number,text:string}[];
const IX=(id:string)=>IDS.ids.indexOf(id)+1;               // 台本の行番号 → 通し番号
const L=(id:string)=>LN.find(l=>l.n===IX(id))!;
const S=(id:string)=>Math.round(L(id).start*FPS);
const E=(id:string)=>Math.round((L(id).start+L(id).dur)*FPS);
const wordAt=(id:string,w:string)=>{const l=L(id);const i=l.text.indexOf(w);return Math.round((l.start+l.dur*Math.max(0,i)/l.text.length)*FPS);};
const ID_AT=(f:number)=>{let r=IDS.ids[0];LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)r=IDS.ids[l.n-1];});return r;};

// ---------- 光（時間帯） ----------
const Light:React.FC<{tm:string}>=({tm})=>{const t=(TM as any)[tm];return <>
  <color attach="background" args={[t.bg]}/><fog attach="fog" args={[t.bg,16,40]}/>
  <hemisphereLight args={[t.sky,t.gnd,t.hemi]}/><directionalLight position={[5,9,6]} intensity={t.dir} color={t.dc}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.02,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color={t.floor} roughness={1}/></mesh></>;};

// ---------- 窓の外（時間帯・雨）：左の壁 ----------
const SideWindows:React.FC<{tm:string,f:number}>=({tm,f})=>{const t=(TM as any)[tm];return <group>
  {[-1.6,0.4,2.2].map((z,i)=><group key={i} position={[-4.93,0,z]}>
    <mesh position={[0,1.5,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[1.2,1.2]}/><meshBasicMaterial color={t.win} toneMapped={false}/></mesh>
    <RBox w={0.06} h={1.3} d={0.05} r={0.01} at={[0.01,0.85,-0.62]} color="#f7f5f0" shadow={false}/>
    <RBox w={0.06} h={1.3} d={0.05} r={0.01} at={[0.01,0.85,0.62]} color="#f7f5f0" shadow={false}/>
    <RBox w={0.06} h={0.06} d={1.3} r={0.01} at={[0.01,2.1,0]} color="#f7f5f0" shadow={false}/>
    <RBox w={0.06} h={0.06} d={1.3} r={0.01} at={[0.01,0.85,0]} color="#f7f5f0" shadow={false}/>
    {t.rain&&Array.from({length:7},(_,k)=><mesh key={k} position={[0.02,1.5-((f*0.05+k*0.37+i*0.11)%1.1)+0.55,-0.5+k*0.17]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.012,0.18]}/><meshBasicMaterial color="#e9f2fb" toneMapped={false}/></mesh>)}
  </group>)}</group>;};

// ---------- 「ダメです」札・「AIお断り」札 ----------
const DameSign:React.FC<{at:number[],on:number,ai?:boolean}>=({at,on,ai})=>on<0.02?null:<group position={at as any} scale={on}>
  <RBox w={0.8} h={0.5} d={0.04} r={0.02} at={[0,0,0]} color="#d23a32" rough={0.5} shadow={false} sink/>
  {!ai&&<RBox w={0.5} h={0.1} d={0.02} r={0.01} at={[0,0.2,0.03]} color="#ffffff" rough={0.5} shadow={false} sink/>}
  {ai&&<><mesh position={[0,0.25,0.04]}><sphereGeometry args={[0.15,16,12]}/><meshStandardMaterial color="#f4f8ff"/></mesh>
    <mesh position={[0,0.25,0.07]} rotation={[0,0,0.8]}><boxGeometry args={[0.46,0.05,0.02]}/><meshStandardMaterial color="#8a1c17"/></mesh></>}
</group>;

// ---------- 窓口ホール ----------
export type Scene3={f:number,tm:string,cam:number[],look:number[],fov:number,balls:{p:number[],s:number}[],lit:number[],shut:number,people:string,sign:number,aisign:number,
  papers:number,clerks:boolean,barrier:boolean,knock:number,empty:boolean};
const Hall2:React.FC<Scene3>=(a)=><>
  <Light tm={a.tm}/>
  <RoomShell w={10} d={6} h={3.1} open={['front']} floor="tile" wall={(TM as any)[a.tm].wall}/>
  <SideWindows tm={a.tm} f={a.f}/>
  <Door at={[4.4,0,-2.94]} w={0.9} h={2.05} open={0}/>
  <WallClock at={[-1.1,2.75,-2.94]} hour={10.1} r={0.18}/>
  <Plant at={[-4.55,0,-2.6]} s={1.6}/><Plant at={[4.5,0,1.9]} s={1.5}/>
  {Array.from({length:17},(_,i)=><group key={i} position={[GX(i%6),GY(Math.floor(i/6)),GZ]}>
    <RBox w={0.44} h={0.28} d={0.01} r={0.004} at={[0,-0.14,0.005]} color="#a9cde6" rough={0.4} shadow={false} sink/></group>)}
  {SHUT.map((q,i)=>{const k=Math.max(0,Math.min(1,a.shut-i));return k>0.01&&<group key={i} position={[q[0],q[1],GZ+0.02]} scale={[1,k,1]}>
    <RBox w={0.46} h={0.3} d={0.012} r={0.004} at={[0,-0.3,0]} color="#7d8696" rough={0.6} shadow={false} sink/>
    {[0.04,0.12,0.2,0.28].map((y,j)=><mesh key={j} position={[0,-y-0.01,0.008]} userData={{allowSink:true}}><boxGeometry args={[0.44,0.012,0.01]}/><meshStandardMaterial color="#5c6474" roughness={0.6}/></mesh>)}
  </group>;})}
  {CX.map((x,i)=><Counter key={i} i={i} lit={a.lit[i]} f={a.f} clerk={a.clerks}/>)}
  {/* 書類の山：窓口の机に積まれる（papers 0〜1で高さ） */}
  {a.papers>0&&CX.map((x,i)=>i<=1+Math.floor(a.papers*2.99)&&<PaperStack key={i} at={[x-0.3,0.79,CZ+0.15]} n={Math.max(1,Math.round(4+a.papers*14))} w={0.21} d={0.3} hl={-1} seed={i}/>)}
  {/* 空の椅子の列に申請書だけ（27行） */}
  {a.empty&&[-2.2,-1.4,-0.6,0.2,1.0,1.8].map((x,i)=><group key={i}><OfficeChair at={[x,0,1.0]} rotY={Math.PI}/><PaperStack at={[x,0.5,1.0]} n={3} w={0.2} d={0.28} hl={-1} seed={i+4}/></group>)}
  {a.barrier&&<BoomBarrier at={BAR} rotY={0} len={1.5}/>}
  <DameSign at={[CX[0],1.15,CZ+0.1]} on={a.sign}/>
  <DameSign at={[CX[2],1.15,CZ+0.1]} on={a.aisign} ai/>
  {a.knock>0&&<group>{Array.from({length:7},(_,i)=>i<a.knock&&<mesh key={i} position={[CX[3]+0.9+0.12*(i%7),0.4+0.05*i,CZ+0.6]}><sphereGeometry args={[0.04,8,8]}/><meshStandardMaterial color="#6fa8e8"/></mesh>)}</group>}
  {a.people==='queue'&&<group>
    <Person2 at={[0.55,0,0.0]} rotY={Math.PI} s={1.5} old cane={false} pose="clipboard" face="worried" cloth="#8a6b55" hairStyle="short"/>
    <Person2 at={[1.35,0,0.1]} rotY={Math.PI} s={1.5} pose="clipboard" face="flat" cloth="#6fb3d2" hairStyle="bob" hair="#4a3226"/>
    <Person2 at={[1.0,0,0.45]} rotY={Math.PI} s={1.5} kid face="open" cloth="#f2a65a"/></group>}
  {a.people==='stranded'&&<group>
    <Person2 at={[-0.6,0,0.3]} rotY={Math.PI} s={1.5} old cane={false} pose="clipboard" face="worried" cloth="#8a6b55" hairStyle="short"/>
    <Person2 at={[0.3,0,0.4]} rotY={Math.PI} s={1.5} pose="clipboard" face="worried" cloth="#4f7cb5" hairStyle="short" hair="#2a2a2e"/></group>}
  {a.people==='human_line'&&<group>{[0,1,2,3,4,5].map(i=><Person2 key={i} at={[2.8-i*0.0,0,3.2-i*0.9]} rotY={Math.PI*0.5} s={1.5} face={i%2?'flat':'worried'} cloth={['#6fb3d2','#d98b8b','#8cc7a1','#e0b979','#8a6b55','#4f7cb5'][i]} hairStyle={(['short','bob'] as const)[i%2]}/>)}</group>}
  {a.people==='two_orb_lines'&&null}
  <group userData={{float:true,lintSkip:true}}>{a.balls.map((b,i)=>b.s>0.005&&<AiNet2 key={i} f={a.f+i*37} p={b.p} s={b.s} power={0.6}/>)}</group>
</>;

// ---------- サーバー室 ----------
const Server:React.FC<Scene3>=(a)=><>
  <Light tm={a.tm}/>
  <RoomShell w={9} d={10} h={3.2} open={['front']} floor="tile" wall="#cfd6de"/>
  {[-2.6,-0.9,0.9,2.6].map((x,i)=>[0,1,2,3].map(j=><Rack key={i+'_'+j} p={[x,0,-4.2+j*1.9]} f={a.f} seed={i*5+j+2} h={2.3} rot={0}/>))}
  <group userData={{float:true,lintSkip:true}}>{a.balls.map((b,i)=>b.s>0.005&&<AiNet2 key={i} f={a.f+i*37} p={b.p} s={b.s} power={0.6}/>)}</group>
</>;

// ---------- 家の玄関（夕方の住宅街） ----------
const Home:React.FC<Scene3>=(a)=><>
  <Light tm={a.tm}/>
  <RBox w={7} h={3.0} d={0.3} r={0.03} at={[0,0,-0.4]} color="#efe3cf" rough={0.9} shadow={false} sink/>
  <RBox w={7} h={0.15} d={0.9} r={0.03} at={[0,0,-0.1]} color="#cfc6b8" rough={0.9} shadow={false} sink/>
  <FrontDoor at={[0,0.15,-0.2]} rotY={0} s={1.2} n={1} ai={a.sign>0.5?1:0}/>
  <RBox w={0.4} h={0.5} d={0.2} r={0.03} at={[1.4,0.9,-0.1]} color="#d23a32" rough={0.6} shadow={false} sink/>
  <RBox w={0.3} h={0.04} d={0.02} r={0.01} at={[1.4,1.2,0.01]} color="#1b1f2a" rough={0.6} shadow={false} sink/>
  {a.people==='elder'&&<Person2 at={[-0.7,0.15,1.0]} rotY={Math.PI*0.95} s={1.5} old cane={false} pose="clipboard" face="worried" cloth="#8a6b55" hairStyle="short"/>}
  <Plant at={[-2.6,0.15,0.3]} s={1.6}/><Plant at={[2.6,0.15,0.3]} s={1.5}/>
  <group userData={{float:true,lintSkip:true}}>{a.balls.map((b,i)=>b.s>0.005&&<AiNet2 key={i} f={a.f+i*37} p={b.p} s={b.s} power={0.6}/>)}</group>
</>;

const Stage3:React.FC<{st:string,a:Scene3}>=({st,a})=>
  <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
    <SoftCam pos={a.cam} look={a.look} fov={a.fov}/>
    {st==='s'?<Server {...a}/>:st==='f'?<Home {...a}/>:<Hall2 {...a}/>}
  </ThreeCanvas>;

// ---------- 2Dの板 ----------
const FactBoard:React.FC<{b:Bd,t:number}>=({b,t})=>{const a=io(t,12);return <div style={{position:'absolute',inset:0,fontFamily:SANS}}>
  <div style={{position:'absolute',left:140,right:140,top:150,opacity:a,transform:`translateY(${(1-a)*24}px)`}}>
    <div style={{fontSize:46,fontWeight:900,color:NAVY}}>{b.head}</div>
    {b.sub&&<div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:6}}>{b.sub}</div>}
    {b.big&&<div style={{fontSize:b.bigSize||150,fontWeight:900,color:b.red?RED:INK,marginTop:26,lineHeight:1.1,opacity:io(t-10,10)}}>{b.big}</div>}
    {(b.lines||[]).map((l,i)=><div key={i} style={{fontSize:42,fontWeight:800,color:INK,marginTop:20,opacity:io(t-14-i*12,10)}}>{l}</div>)}
    {b.tl&&<div style={{display:'flex',alignItems:'center',gap:0,marginTop:50}}>{b.tl.map((it,i)=><React.Fragment key={i}>
      <div style={{textAlign:'center',width:230,opacity:io(t-12-i*14,10)}}><div style={{width:28,height:28,borderRadius:14,background:i===b.tl!.length-1?RED:NAVY,margin:'0 auto'}}/><div style={{fontSize:34,fontWeight:900,marginTop:14,color:INK}}>{it[0]}</div><div style={{fontSize:25,fontWeight:700,color:SUBC,marginTop:4,lineHeight:1.3}}>{it[1]}</div></div>
      {i<b.tl!.length-1&&<div style={{flex:'none',width:90,height:6,background:NAVY,opacity:io(t-18-i*14,10)}}/>}</React.Fragment>)}</div>}
    {b.quiz&&<div style={{display:'flex',gap:40,marginTop:44}}>{b.quiz.map((q,i)=><div key={i} style={{flex:1,background:'#fff',border:`5px solid ${NAVY}`,borderRadius:18,padding:'24px 28px',opacity:io(t-16-i*10,10)}}>
      <span style={{fontSize:64,fontWeight:900,color:RED}}>{'ABC'[i]}</span><span style={{fontSize:44,fontWeight:900,marginLeft:20}}>{q}</span></div>)}</div>}
    {b.bars&&<div style={{display:'flex',alignItems:'flex-end',gap:70,marginTop:30,height:380}}>{b.bars.map((q,i)=><div key={i} style={{textAlign:'center'}}>
      <div style={{width:260,height:q[1]*io(t-14-i*12,24),background:i?RED:NAVY,borderRadius:'10px 10px 0 0'}}/><div style={{fontSize:34,fontWeight:900,marginTop:12}}>{q[0]}</div></div>)}</div>}
    {b.src&&<div style={{fontSize:24,fontWeight:700,color:SUBC,marginTop:34,opacity:io(t-30,10)}}>出典：{b.src}</div>}
  </div></div>;};
const QuoteBoard:React.FC<{b:Bd,t:number}>=({b,t})=>{const a=io(t,12);return <div style={{position:'absolute',inset:0,fontFamily:SANS}}>
  <div style={{position:'absolute',left:170,top:200,width:440,opacity:a}}>
    <div style={{background:'#fff',color:INK,borderRadius:10,padding:'14px 20px',boxShadow:'0 18px 40px rgba(0,0,0,.25)'}}>
      <div style={{fontSize:38,fontWeight:900}}>{b.name}</div><div style={{fontSize:26,fontWeight:700,color:SUBC}}>{b.role}</div></div></div>
  <div style={{position:'absolute',left:720,top:200,width:1050,opacity:a}}>
    <div style={{fontSize:30,fontWeight:800,color:SUBC}}>{b.date}</div>
    <div style={{fontSize:92,fontWeight:900,lineHeight:1.25,marginTop:34,color:INK,opacity:io(t-10,10)}}>{b.quote}</div>
    <div style={{fontSize:24,fontWeight:700,color:SUBC,marginTop:40,opacity:io(t-30,10)}}>出典：{b.src}</div></div></div>;};

const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text.replace(/エーアイ/g,'AI'));const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;
  for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d+0.05)return c;t+=d;}return cs[cs.length-1];}}return '';};

export const Ep25Full:React.FC=()=>{const f=useCurrentFrame();
  const id=ID_AT(f);const sp:Spec=SP[id]||SP['__default'];const l0=L(id);const fs=S(id),fe=E(id);const lt=f-fs;const k=Math.max(0,Math.min(1,(f-fs)/Math.max(1,fe-fs)));
  // カメラ：行ごとの shot に向けて 54コマで移る（ゆっくり寄るだけ）
  const shotOf=(i:string)=>{const s=(SP[i]||SP['__default']);return {st:s.st,id:s.cam};};
  const cur=SHOTS[sp.cam];const prevId=IDS.ids[Math.max(0,IX(id)-2)];const ps=(SP[prevId]||SP['__default']);const prevS=SHOTS[ps.cam];
  const kk=Math.min(1,Math.max(0,(f-fs)/Math.max(1,fe-fs)));
  const kh=sp.st===ps.st?ez(f,fs,fs+54):1;
  let cam=mix(cur.cam,cur.cam2,kk),look=cur.look,fov=cur.fov;
  if(sp.st===ps.st&&sp.cam!==ps.cam){cam=mix(mix(prevS.cam,prevS.cam2,1),cam,kh);look=mix(prevS.look,look,kh);fov=prevS.fov+(fov-prevS.fov)*kh;}
  // AIの球
  const balls:{p:number[],s:number}[]=[];
  if(sp.ball){const kb=ez(f,fs+6,fe-10);const p=sp.ball.length>1?path(sp.ball,kb):sp.ball[0];const vis=ez(f,fs,fs+14)*(1-(sp.ballOut?ez(f,fe-14,fe):0));balls.push({p,s:(sp.bs||0.14)*vis});}
  if(sp.flock){const n=sp.flock.n;for(let i=0;i<n;i++){const kb=Math.min(1,Math.max(0,ez(f,fs+4+i*2,fe-6)));const a=sp.flock.from,b=sp.flock.to;
    const q=[a[0]+(b[0]-a[0])*kb+((i%5)-2)*0.18,a[1]+(b[1]-a[1])*kb+Math.sin(f*0.07+i)*0.12+Math.floor(i/5)*0.2,a[2]+(b[2]-a[2])*kb+((i*7)%3)*0.1];
    balls.push({p:q,s:0.07*ez(f,fs,fs+10)*(1-(sp.flockOut?ez(f,fe-10,fe):0))});}}
  // 窓口灯：lit は [4]、lampAnim で行の中で順に消す／点ける
  let lit=sp.lit||[1,1,1,1];
  if(sp.lamps==='off'){lit=[0,1,2,3].map(i=>1-ez(f,fs+10+i*24,fs+24+i*24));}
  if(sp.lamps==='on'){lit=[0,1,2,3].map(i=>ez(f,fs+10+i*30,fs+24+i*30));}
  const shut=sp.shutWord?Math.max(0,Math.min(7,(f-wordAt(sp.shutWord[0],sp.shutWord[1]))/5)):sp.shut==null?0:sp.shutFrom!=null?sp.shutFrom+(sp.shut-sp.shutFrom)*ez(f,fs+(sp.shutAt||20),fe-12):sp.shut;
  const bd=sp.board?BOARDS[sp.board]:null;
  const bIn=bd?ez(f,fs-6,fs+12)*(1-ez(f,fe+4,fe+22)):0;
  const dr=id==='7'?ez(f,fs-8,fs+12):0;
  const board=Math.max(bIn,dr);
  const t3=sp.tm;
  const a:Scene3={f,tm:t3,cam,look,fov,balls,lit,shut,people:sp.people||'',sign:(sp.sign??0)*ez(f,fs+10,fs+24),aisign:(sp.aisign??0)*ez(f,fs+10,fs+24),papers:(sp.papers??0)*ez(f,fs,fe-20),clerks:true,barrier:sp.st==='h'&&sp.barrier!==false,knock:sp.knock?Math.floor(sp.knock*ez(f,fs+10,fe-10)):0,empty:!!sp.empty};
  const kd=KIND[id]||null;const sub=subAt(f);
  const hud=sp.st==='h'||id>='x';
  const hudShown=f>=wordAt('2','オーストラリア')-4;
  const hi=-1;
  const showHud=hudShown&&board<0.5&&sp.st!=='f';
  const date=sp.date||'2026.6〜12';const dsub=sp.dsub||'この半年';
  return <AbsoluteFill style={{background:'#cfe0ec'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z25f/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP25F_DUR}/>
    {board<1&&<AbsoluteFill><Stage3 st={sp.st} a={a}/></AbsoluteFill>}
    <TextRoot>
      {id==='1'&&<Cap t={lt-4} big="4か国" head="半年で、国の役所に入ったAI"/>}
      {id==='1'&&f>=wordAt('1','しかも')-4&&<Band t={f-wordAt('1','しかも')+4} text="1回目は、命令なし"/>}
      {sp.cap&&board<0.5&&<Band2 t={lt-sp.cap[1]} text={sp.cap[0]}/>}
      {sp.num&&board<0.5&&<Counter2 t={lt-4} label={sp.num[0]} to={sp.num[1]} unit={sp.num[2]} from={sp.num[3]||0} dur={fe-fs-24}/>}
      {(id==='4'||id==='25')&&<StateP t={f-fs+4} close={Math.max(0,(f-wordAt('4','7つ'))/5)}/>}
      {id==='25'&&null}
      {bd&&bIn>0&&<Board o={bIn} dark={!!bd.dark}>{bd.kind==='quote'?<QuoteBoard b={bd} t={f-fs}/>:bd.kind==='pm'?<div style={{position:'absolute',inset:0,transform:`scale(${1+0.035*io(f-fs,190)})`,transformOrigin:'35% 50%'}}><PmBoard t={f-fs} qAt={wordAt('3','ノー')-fs}/></div>:<FactBoard b={bd} t={f-fs}/>}</Board>}
      {dr>0&&<Board o={dr}><DoorRow t={f-fs} open={ez(f,wordAt('7','5枚')+6,wordAt('7','5枚')+30)} last={ez(f,wordAt('7','あなた'),wordAt('7','あなた')+16)+0.6*ez(f,E('7'),E('7')+20)}/></Board>}
      {showHud&&<div style={{opacity:io(f-wordAt('2','オーストラリア')+4,10)}}><EnteredHud shown={4} hi={hi} big={0}/></div>}
      {board<0.5&&<DateTag date={date} sub={dsub}/>}
      {kd&&board<0.5&&<KindLine kind={kd.kind} src={kd.src} t={f-fs+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

const Cap:React.FC<{t:number,big:string,head:string}>=({t,big,head})=>{const a=io(t,12);
  return <div style={{position:'absolute',left:110,top:110,opacity:a,transform:`translateY(${(1-a)*20}px)`,fontFamily:SANS}}>
    <div style={{fontSize:60,fontWeight:900,color:'#fff',WebkitTextStroke:'8px #14284b',paintOrder:'stroke fill'}}>{head}</div>
    <div style={{fontSize:150,fontWeight:900,lineHeight:1.05,color:'#ffd15a',WebkitTextStroke:'13px #14284b',paintOrder:'stroke fill'}}>{big}</div></div>;};
const Band:React.FC<{t:number,text:string}>=({t,text})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:110,top:372,opacity:a,transform:`scale(${1.2-0.2*a})`,transformOrigin:'left center',fontFamily:SANS}}>
    <span style={{fontSize:66,fontWeight:900,color:'#fff',background:RED,padding:'6px 22px',borderRadius:10}}>{text}</span></div>;};
const Band2:React.FC<{t:number,text:string}>=({t,text})=>{const a=io(t,10);
  return t<0?null:<div style={{position:'absolute',left:0,right:0,top:130,textAlign:'center',opacity:a,transform:`translateY(${(1-a)*14}px)`,fontFamily:SANS}}>
    <span style={{fontSize:62,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #14284b',paintOrder:'stroke fill'}}>{text}</span></div>;};
const Counter2:React.FC<{t:number,label:string,to:number,unit:string,from:number,dur:number}>=({t,label,to,unit,from,dur})=>{const a=io(t,10);const v=Math.round(from+(to-from)*Math.min(1,Math.max(0,t/Math.max(1,dur))));
  return <div style={{position:'absolute',left:110,top:130,opacity:a,fontFamily:SANS,background:'rgba(255,253,246,.94)',border:`4px solid ${NAVY}`,borderRadius:14,padding:'8px 26px'}}>
    <span style={{fontSize:34,fontWeight:900,color:NAVY}}>{label}</span> <span style={{fontSize:80,fontWeight:900,color:RED}}>{v}</span><span style={{fontSize:34,fontWeight:900,color:NAVY}}>{unit}</span></div>;};
const StateP:React.FC<{t:number,close:number}>=({t,close})=>{const a=io(t,12);const n=Math.min(7,Math.floor(close));
  return <div style={{position:'absolute',right:40,top:232,width:780,opacity:a,background:'rgba(255,253,246,.92)',borderRadius:22,border:`5px solid ${NAVY}`,boxShadow:'0 16px 40px rgba(0,0,0,.25)',padding:'24px 28px',fontFamily:SANS}}>
    <div style={{fontSize:32,fontWeight:900,color:NAVY}}>アメリカ　失業保険の窓口</div>
    <div style={{fontSize:24,fontWeight:800,color:SUBC,marginTop:4}}>12月4日から6日間　<span style={{fontSize:18}}>（AP 2026-12-10）</span></div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:12,marginTop:20}}>
      {Array.from({length:17},(_,i)=>{const ap=io(t-8-i*1.5,6);const cl=i<n?1:i===n?close-n:0;
        return <div key={i} style={{position:'relative',height:84,borderRadius:8,background:'#e9f1f8',border:`3px solid ${NAVY}`,opacity:ap,overflow:'hidden'}}>
          <div style={{position:'absolute',left:8,right:8,top:10,height:26,background:'#9fc6e6',borderRadius:3}}/>
          <div style={{position:'absolute',left:0,right:0,top:0,height:`${cl*100}%`,background:'repeating-linear-gradient(#8a93a3 0 6px,#6f7888 6px 9px)'}}/></div>;})}
    </div>
    <div style={{display:'flex',gap:22,marginTop:20,alignItems:'baseline'}}>
      <span style={{fontSize:30,fontWeight:900,color:NAVY}}>攻撃 <span style={{fontSize:56,color:INK}}>17</span>州</span>
      <span style={{fontSize:30,fontWeight:900,color:RED,opacity:io(close*10,6)}}>窓口を閉じた <span style={{fontSize:56}}>{n}</span>州</span></div></div>;};

export const RootEp25F=()=>(<Composition id="Ep25F" component={Ep25Full} durationInFrames={EP25F_DUR} fps={FPS} width={1920} height={1080}/>);
