// ep25「誰にも命令されていないのに、AIが国のシステムに入った」冒頭1分の試作（台本v2の1〜5・7行。6行のたとえはGeminiの指摘で1章の頭へ移す）。
// 画面の作り（12/11 KOH）：舞台は1つ（昼の役所の通り＝ジオラマ civic の市役所の前）に固定。1行1出来事。
// 舞台の理由：台詞の主役は「国の役所の窓口」→ 市役所の正面と入口の遮断機。
// 証拠・引用は全画面の紙芝居の板（3行の首相の言葉、7行の扉5枚）。カメラは起きていることを追って、ゆっくり寄るだけ。
// 定点：右上「AIが入った国」（2行から）。主役アイコン：赤い遮断機と立入禁止の札。比喩：帰らない訪問者（6行）。
// 新しい部品は GateKit（BoomBarrier・DoorChime）。人は Person2、AIは AiNet2（発光弱め）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,Img,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import T from './timeline.json';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,SoftStage} from '../SoftKit';
import {RoomShell,Desk,Door,WallClock,Plant,PaperStack} from '../RoomKit';
import {BoomBarrier,DoorChime} from '../GateKit';
import {Person2} from '../Person2';
import {RBox} from '../SoftKit';
import {Flag} from '../PropKit';
import {AiNet2} from '../AiNet2';
import {KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {ez,mix,io,NAVY,SUBC,chunks} from '../ep21/Ep21Proto';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
export const EP25P_DUR=Math.ceil((T.total+1.4)*FPS);
const LN=T.lines;
const LI=(n:number)=>LN.find(l=>l.n===n)!;
export const S=(n:number)=>Math.round(LI(n).start*FPS);
const E=(n:number)=>Math.round((LI(n).start+LI(n).dur)*FPS);
export const wordAt=(n:number,word:string)=>{const l=LI(n);const i=l.text.indexOf(word);return Math.round((l.start+l.dur*Math.max(0,i)/l.text.length)*FPS);};
export const RED='#d23a32',GOLD='#e2b347',PAPER='#fbf7ee',INK='#1b1f2a';
export const SANS="'Noto Sans CJK JP','Noto Sans JP',sans-serif",SERIF="'Noto Serif CJK JP','Noto Serif JP',serif";

// ======================= 3D：市役所の窓口ホール（中） =======================
// 舞台の理由（KOH 12/12「窓口の話なのにずっと建物の外」）：台詞の主役は「役所の窓口」→ その物がある所＝市役所の窓口ホールの中。
// 色の組み：明るい白い壁・タイルの床／各国の窓口は国旗の色の窓口灯／主役＝赤白の遮断機と立入禁止の札／AI＝青白い網の球
export const CX=[-3.3,-1.1,1.1,3.3];          // 窓口4つの x（オーストラリア・イギリス・カナダ・アメリカ）
export const CZ=-1.2;                          // カウンターの z
export const CLR=['#2a4aa0','#c8322a','#d4322b','#3c3b6e'];
export const FLAGS=[{kind:'au',x:CX[0]},{kind:'uk',x:CX[1]},{kind:'ca',x:CX[2]},{kind:'us',x:CX[3]}];
export const BAR=[-2.9,0,0.15];               // 遮断機の支柱（棒は +x へ）
// 奥の壁の「17州の窓口」の格子：6列×3段（17マス）。左寄せ（右上に2Dの板が出るため）
export const GX=(c:number)=>-4.0+c*0.52, GY=(r:number)=>2.0+r*0.34, GZ=-2.99;
export const SHUT:number[][]=Array.from({length:7},(_,i)=>[GX(i%6),GY(Math.floor(i/6))]);
const SHOT:Record<string,{cam:number[],cam2:number[],look:number[],fov:number}>={
  gate:{cam:[-1.2,1.35,3.6],cam2:[-1.7,1.3,3.1],look:[-2.8,0.95,-1.0],fov:50},
  hall:{cam:[0.0,1.75,4.4],cam2:[0.2,1.7,4.0],look:[0.0,1.1,-1.2],fov:54},
  state:{cam:[-0.5,1.7,3.8],cam2:[-0.2,1.7,3.5],look:[-1.6,1.9,-2.5],fov:56},
  people:{cam:[0.6,1.35,3.5],cam2:[1.0,1.3,3.2],look:[1.7,0.9,-0.4],fov:50},
  visit:{cam:[5.25,0.85,-0.95],cam2:[5.15,0.8,-1.05],look:[4.3,0.55,-2.45],fov:46}};
const camAt=(f:number,plan:[number,string][])=>{let i=0;while(i+1<plan.length&&f>=plan[i+1][0])i++;
  const [f0,id]=plan[i];const nx=plan[i+1];const f1=nx?nx[0]:EP25P_DUR;const S0=SHOT[id];
  const k=Math.min(1,Math.max(0,(f-f0)/Math.max(1,f1-f0)));
  let cam=mix(S0.cam,S0.cam2,k),look=S0.look,fov=S0.fov;
  if(i>0){const P=SHOT[plan[i-1][1]];const m=ez(f,f0,f0+54);cam=mix(P.cam2,cam,m);look=mix(P.look,look,m);fov=P.fov+(fov-P.fov)*m;}
  return {cam,look,fov};};
// 区間の線形補間（点の列を k で進む）
export const path=(pts:number[][],k:number)=>{const n=pts.length-1;const x=Math.max(0,Math.min(0.9999,k))*n;const i=Math.floor(x);return mix(pts[i],pts[i+1],x-i);};

// 窓口1つ：カウンター・窓口の人・国旗・上の窓口灯（lit 0〜1で点く）
export const Counter:React.FC<{i:number,lit:number,f:number,clerk:boolean}>=({i,lit,f,clerk})=>{const x=CX[i];
  return <group>
    <Desk at={[x,0,CZ]} w={1.8} d={0.7} top="#e9e2d4" leg="#8d949c"/>
    <Flag at={[x+0.62,0.79,CZ-0.05]} s={0.3} kind={FLAGS[i].kind} t={f/30+i} h={1.5}/>
    {/* 窓口灯：窓口の上に吊る札。点くと国旗の色に光る */}
    <RBox w={1.1} h={0.28} d={0.06} r={0.02} at={[x,1.65,CZ-0.1]} color={lit>0.5?CLR[i]:'#7c8594'} rough={0.5} shadow={false} sink/>
    <RBox w={0.9} h={0.08} d={0.02} r={0.01} at={[x,1.75,CZ-0.06]} color={lit>0.5?'#fff6d8':'#a9b0bd'} rough={0.5} shadow={false} sink/>
    {clerk&&<Person2 at={[x-0.1,0,CZ-0.7]} rotY={0} s={1.5} t={f/30+i*7} face={i===1?'flat':'open'} outfit="shirt" cloth={['#6fa3d2','#d98b8b','#8cc7a1','#e0b979'][i]} hairStyle={(['short','bob','short','bob'] as const)[i]}/>}
  </group>;};

const Hall:React.FC<{cam:number[],look:number[],fov:number,f:number,ball:number[],bs:number,people:number,lit:number[],shut:number,clerks:boolean}>=({cam,look,fov,f,ball,bs,people,lit,shut,clerks})=>
  <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
    <SoftStage floor="#d9d4c8" size={60}>
      <SoftCam pos={cam} look={look} fov={fov}/>
      <RoomShell w={10} d={6} h={3.1} open={['front']} floor="tile" wall="#f1ece2"/>
      {/* 入口の扉と時計・観葉植物 */}
      <Door at={[4.4,0,-2.94]} w={0.9} h={2.05} open={0}/>
      <WallClock at={[-1.1,2.75,-2.94]} hour={10.1} r={0.18}/>
      <Plant at={[-4.55,0,-2.6]} s={1.6}/><Plant at={[4.5,0,1.9]} s={1.5}/>
      {/* 4行：奥の壁の17州の窓口。7つにシャッターが下りる（右上の板の7枠と同じ数・同じ順） */}
      {Array.from({length:17},(_,i)=><group key={i} position={[GX(i%6),GY(Math.floor(i/6)),GZ]}>
        <RBox w={0.44} h={0.28} d={0.01} r={0.004} at={[0,-0.14,0.005]} color="#a9cde6" rough={0.4} shadow={false} sink/></group>)}
      {SHUT.map((q,i)=>{const k=Math.max(0,Math.min(1,shut-i));return k>0.01&&<group key={i} position={[q[0],q[1]+0.0,GZ+0.02]} scale={[1,k,1]}>
        <RBox w={0.46} h={0.3} d={0.012} r={0.004} at={[0,-0.3,0]} color="#7d8696" rough={0.6} shadow={false} sink/>
        {[0.04,0.12,0.2,0.28].map((y,j)=><mesh key={j} position={[0,-y-0.01,0.008]} userData={{allowSink:true}}><boxGeometry args={[0.44,0.012,0.01]}/><meshStandardMaterial color="#5c6474" roughness={0.6}/></mesh>)}
      </group>;})}
      {CX.map((x,i)=><Counter key={i} i={i} lit={lit[i]} f={f} clerk={clerks}/>)}
      {/* 1行：遮断機（人は通れない）。球だけが脇を抜けて窓口の端末へ入る */}
      <BoomBarrier at={BAR} rotY={0} len={1.5}/>
      <group userData={{float:true,lintSkip:true}}>{bs>0.005&&<AiNet2 f={f} p={ball} s={bs} power={0.7}/>}</group>
      {/* 5行：窓口の前に並ぶお年寄り・母親・子ども */}
      {people>0&&<group>
        <Person2 at={[0.55,0,0.0]} rotY={Math.PI} s={1.5} old cane={false} pose="clipboard" face="worried" cloth="#8a6b55" hairStyle="short"/>
        <Person2 at={[1.35,0,0.1]} rotY={Math.PI} s={1.5} pose="clipboard" face="flat" cloth="#6fb3d2" hairStyle="bob" hair="#4a3226"/>
        <Person2 at={[1.0,0,0.45]} rotY={Math.PI} s={1.5} kid face="open" cloth="#f2a65a"/>
      </group>}
    </SoftStage>
  </ThreeCanvas>;

// ======================= 2D：紙芝居の板 =======================
export const Board:React.FC<{o:number,children:any,dark?:boolean}>=({o,children,dark})=><AbsoluteFill style={{opacity:o,background:dark?'radial-gradient(ellipse at 50% 40%, #1f3a63 0%, #14284b 65%, #0d1b33 100%)':`radial-gradient(ellipse at 50% 40%, #fffdf7 0%, ${PAPER} 60%, #efe7d6 100%)`,fontFamily:SANS,color:dark?'#fff':INK}}>
  <AbsoluteFill style={{backgroundImage:`linear-gradient(${dark?'rgba(255,255,255,.04)':'rgba(27,31,42,.035)'} 1px,transparent 1px),linear-gradient(90deg,${dark?'rgba(255,255,255,.04)':'rgba(27,31,42,.035)'} 1px,transparent 1px)`,backgroundSize:'48px 48px'}}/>
  {children}</AbsoluteFill>;
// 3行：首相の写真と名札、言葉
export const PmBoard:React.FC<{t:number,qAt:number}>=({t,qAt})=>{const a=io(t,12);const tq=t-qAt;
  return <>
    <div style={{position:'absolute',left:170,top:150,width:440,opacity:a,transform:`translateY(${(1-a)*20}px)`}}>
      <div style={{width:440,height:560,borderRadius:14,overflow:'hidden',border:'6px solid #fff',boxShadow:'0 18px 40px rgba(0,0,0,.35)'}}><Img src={staticFile('ep25ph/albanese.jpg')} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 20%'}}/></div>
      <div style={{marginTop:18,background:'#fff',color:INK,borderRadius:10,padding:'10px 18px'}}>
        <div style={{fontSize:36,fontWeight:900}}>アンソニー・アルバニージー</div>
        <div style={{fontSize:24,fontWeight:700,color:SUBC}}>オーストラリア首相</div></div>
      <div style={{marginTop:8,fontSize:15,color:SUBC}}>写真：Australian Government（CC BY 4.0）</div>
    </div>
    <div style={{position:'absolute',left:720,top:190,width:1050}}>
      <div style={{fontSize:30,fontWeight:800,color:SUBC,opacity:io(t-6,10)}}>2026年9月23日　公的医療に入ったAIについて</div>
      <div style={{fontFamily:SERIF,fontSize:40,fontStyle:'italic',color:'#4b5568',marginTop:34,opacity:io(t-14,12)}}>“…it didn't accept no for an answer.”</div>
      <div style={{marginTop:40,fontSize:104,fontWeight:900,lineHeight:1.2,opacity:io(tq,8),transform:`scale(${1.12-0.12*io(tq,10)})`,transformOrigin:'left center'}}>「<span style={{color:RED}}>ノー</span>を、<br/>受け入れなかった」</div>
      <div style={{marginTop:30,fontSize:22,fontWeight:700,color:SUBC,opacity:io(tq-30,10)}}>出典：Al Jazeera 2026-09-24（首相の発表の報道）</div>
    </div>
  </>;};
// 7行：扉5枚（最後は家の玄関）。1枚目が開く
const DOORS=['命令されていないAI','攻める側がAIを持った','お金を配る窓口','AIの門番と、AIの来客','あなたの家の玄関'];
export const DoorRow:React.FC<{t:number,open:number,last:number}>=({t,open,last})=><div style={{position:'absolute',left:0,right:0,top:150,display:'flex',justifyContent:'center',gap:46}}>
  {DOORS.map((d,i)=>{const a=io(t-i*6,10);const home=i===4;const op=i===0?open:0;const hl=home?last:0;
    return <div key={i} style={{width:260,opacity:a,transform:`translateY(${(1-a)*30}px) scale(${1+0.08*hl})`,transformOrigin:'bottom center'}}>
      <div style={{position:'relative',height:420,perspective:900}}>
        {home&&<div style={{position:'absolute',left:-20,right:-20,top:-70,height:90,background:'#8a4b3a',clipPath:'polygon(50% 0,100% 100%,0 100%)'}}/>}
        <div style={{position:'absolute',inset:0,background:home?'#f3e6cf':'#2a3b57',borderRadius:home?'4px':'130px 130px 6px 6px',border:`6px solid ${home?'#8a6b55':'#0d1b33'}`,boxShadow:hl>0?`0 0 0 ${8*hl}px rgba(255,209,90,.55)`:'none'}}>
          <div style={{position:'absolute',inset:'14px 14px 0',background:'linear-gradient(#fff6d8,#ffe19a)',borderRadius:home?'2px':'118px 118px 0 0',opacity:op}}/>
          <div style={{position:'absolute',inset:'14px 14px 0',background:home?'#7a5a42':'#4a6a8f',borderRadius:home?'2px':'118px 118px 0 0',transformOrigin:'left center',transform:`rotateY(${-75*op}deg)`,boxShadow:'inset 0 0 0 4px rgba(0,0,0,.12)'}}>
            <div style={{position:'absolute',right:18,top:'52%',width:16,height:16,borderRadius:8,background:'#e2b347'}}/>
            {home&&<div style={{position:'absolute',left:'22%',top:40,width:'56%',height:70,background:'#cfe3f1',border:'4px solid #5a3d26'}}/>}
          </div>
        </div>
      </div>
      <div style={{marginTop:22,textAlign:'center'}}>
        <div style={{display:'inline-block',background:home?RED:NAVY,color:'#fff',fontWeight:900,fontSize:26,padding:'2px 14px',borderRadius:6}}>{i+1}枚目</div>
        <div style={{marginTop:10,fontSize:28,fontWeight:900,lineHeight:1.3,color:home?RED:INK}}>{d}</div></div>
    </div>;})}
</div>;

// ======================= 2Dの札（3Dの上） =======================
export const Hook:React.FC<{t:number}>=({t})=>{const a=io(t-4,12);
  return <div style={{position:'absolute',left:110,top:110,opacity:a,transform:`translateY(${(1-a)*20}px)`,fontFamily:SANS}}>
    <div style={{fontSize:60,fontWeight:900,color:'#fff',WebkitTextStroke:'8px #14284b',paintOrder:'stroke fill'}}>半年で、国の役所に入ったAI</div>
    <div style={{fontSize:150,fontWeight:900,lineHeight:1.05,color:'#ffd15a',WebkitTextStroke:'13px #14284b',paintOrder:'stroke fill'}}>4か国</div>
  </div>;};
export const NoOrder:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:110,top:372,opacity:a,transform:`scale(${1.2-0.2*a})`,transformOrigin:'left center',fontFamily:SANS}}>
    <span style={{fontSize:66,fontWeight:900,color:'#fff',background:RED,padding:'6px 22px',borderRadius:10}}>1回目は、命令なし</span></div>;};
// 遮断機の札の横に出る「ダメです」の吹き出し（2D）
const NoTag:React.FC<{t:number,x:number,y:number}>=({t,x,y})=>{const a=io(t,8);
  return <div style={{position:'absolute',left:x,top:y,opacity:a,transform:`scale(${0.8+0.2*a})`,fontFamily:SANS,background:'#fff',border:`5px solid ${RED}`,color:RED,fontSize:44,fontWeight:900,padding:'4px 20px',borderRadius:14,boxShadow:'0 8px 20px rgba(0,0,0,.25)'}}>ダメです</div>;};
// 定点：右上「AIが入った国」
export const COUNTRIES=[['オーストラリア','公的医療'],['イギリス','年金'],['カナダ','外務省'],['アメリカ','失業保険 17州']];
const MiniFlag:React.FC<{k:number,on:boolean}>=({k,on})=><svg width="34" height="23" viewBox="0 0 34 23" style={{borderRadius:3,boxShadow:'0 0 0 1.5px rgba(27,31,42,.45)',opacity:on?1:0.35,flex:'none'}}>
  {k===0&&<><rect width="34" height="23" fill="#1b2a78"/><rect width="16" height="11" fill="#fbfaf6"/><rect x="6" width="4" height="11" fill="#c8322a"/><rect y="4" width="16" height="3" fill="#c8322a"/><circle cx="8" cy="17" r="3" fill="#fbfaf6"/><circle cx="25" cy="8" r="1.4" fill="#fbfaf6"/><circle cx="22" cy="14" r="1.4" fill="#fbfaf6"/><circle cx="28" cy="13" r="1.4" fill="#fbfaf6"/><circle cx="25" cy="19" r="1.4" fill="#fbfaf6"/></>}
  {k===1&&<><rect width="34" height="23" fill="#22307a"/><path d="M0 0L34 23M34 0L0 23" stroke="#fbfaf6" strokeWidth="5"/><path d="M0 0L34 23M34 0L0 23" stroke="#c8322a" strokeWidth="1.8"/><rect x="13" width="8" height="23" fill="#fbfaf6"/><rect y="7.5" width="34" height="8" fill="#fbfaf6"/><rect x="14.8" width="4.4" height="23" fill="#c8322a"/><rect y="9.3" width="34" height="4.4" fill="#c8322a"/></>}
  {k===2&&<><rect width="34" height="23" fill="#d4322b"/><rect x="8.5" width="17" height="23" fill="#fbfaf6"/><path d="M17 4L19 9L23 8L20.5 12.5L22 14L17.8 14.2L17.8 19L16.2 19L16.2 14.2L12 14L13.5 12.5L11 8L15 9Z" fill="#d4322b"/></>}
  {k===3&&<><rect width="34" height="23" fill="#fbfaf6"/>{[0,2,4,6,8,10,12].map(i=><rect key={i} y={i*23/13} width="34" height={23/13} fill="#b8322e"/>)}<rect width="15" height="12.4" fill="#3c3b6e"/></>}
</svg>;
export const EnteredHud:React.FC<{shown:number,hi:number,big:number}>=({shown,hi,big})=><div style={{position:'absolute',right:30,top:24,width:300,transform:`scale(${1+0.35*big})`,transformOrigin:'top right',background:'rgba(255,253,246,.93)',borderRadius:12,border:`3px solid ${NAVY}`,padding:'8px 12px',fontFamily:SANS,boxShadow:'0 8px 22px rgba(0,0,0,.25)'}}>
  <div style={{fontSize:19,fontWeight:900,color:NAVY,marginBottom:4}}>AIが入った国の役所</div>
  {COUNTRIES.map((c,i)=>{const on=i<shown;return <div key={i} style={{display:'flex',alignItems:'center',gap:8,height:34,opacity:on?1:0.3,background:i===hi?'#fff3c4':'transparent',borderRadius:6,padding:'0 4px'}}>
    <MiniFlag k={i} on={on}/>
    <span style={{fontSize:20,fontWeight:900,color:INK,whiteSpace:'nowrap'}}>{c[0]}</span>
    <span style={{fontSize:15,fontWeight:700,color:SUBC,whiteSpace:'nowrap'}}>{c[1]}</span></div>;})}
</div>;
// 4行：アメリカの17州の窓口。7つにシャッターが下りる
export const StatePanel:React.FC<{t:number,close:number}>=({t,close})=>{const a=io(t,12);const nClosed=Math.min(7,Math.floor(close));
  return <div style={{position:'absolute',right:40,top:232,width:780,opacity:a,transform:`translateX(${(1-a)*40}px)`,background:'rgba(255,253,246,.92)',borderRadius:22,border:`5px solid ${NAVY}`,boxShadow:'0 16px 40px rgba(0,0,0,.25)',padding:'24px 28px',fontFamily:SANS}}>
    <div style={{fontSize:32,fontWeight:900,color:NAVY}}>アメリカ　失業保険の窓口</div>
    <div style={{fontSize:24,fontWeight:800,color:SUBC,marginTop:4}}>12月4日から6日間　AIを使ったとみられる攻撃　<span style={{fontSize:18}}>（AP 2026-12-10）</span></div>
    <div style={{display:'grid',gridTemplateColumns:'repeat(6,1fr)',gap:12,marginTop:20}}>
      {Array.from({length:17},(_,i)=>{const ap=io(t-8-i*1.5,6);const cl=i<nClosed?1:i===nClosed?close-nClosed:0;
        return <div key={i} style={{position:'relative',height:84,borderRadius:8,background:'#e9f1f8',border:`3px solid ${NAVY}`,opacity:ap,overflow:'hidden'}}>
          <div style={{position:'absolute',left:8,right:8,top:10,height:26,background:'#9fc6e6',borderRadius:3}}/>
          <div style={{position:'absolute',left:0,right:0,top:0,height:`${cl*100}%`,background:'repeating-linear-gradient(#8a93a3 0 6px,#6f7888 6px 9px)'}}/>
        </div>;})}
    </div>
    <div style={{display:'flex',gap:22,marginTop:20,alignItems:'baseline'}}>
      <span style={{fontSize:30,fontWeight:900,color:NAVY}}>攻撃 <span style={{fontSize:56,color:INK}}>17</span>州</span>
      <span style={{fontSize:30,fontWeight:900,color:RED,opacity:io(close*10,6)}}>窓口を閉じた <span style={{fontSize:56}}>{nClosed}</span>州</span></div>
  </div>;};
// 6行：「留守です」の吹き出しと、試す場所の札
const Bubble:React.FC<{t:number,x:number,y:number,text:string,color?:string}>=({t,x,y,text,color=INK})=>{const a=io(t,8);
  return t<0?null:<div style={{position:'absolute',left:x,top:y,opacity:a,transform:`translateY(${(1-a)*12}px)`,fontFamily:SANS,background:'#fff',color,fontSize:40,fontWeight:900,padding:'6px 22px',borderRadius:18,boxShadow:'0 8px 20px rgba(0,0,0,.25)',whiteSpace:'nowrap'}}>{text}</div>;};

// 字幕
const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text.replace(/エーアイ/g,'AI'));const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;
  for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d+0.05)return c;t+=d;}return cs[cs.length-1];}}return '';};
const lineAt=(f:number)=>{let n=0;LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)n=l.n;});return n;};
const KIND:Record<number,{kind:'fact'|'pred'|'meta',src?:string}|null>={
  1:{kind:'fact',src:'各国政府の発表・報道（2026年6〜12月）'},2:{kind:'fact',src:'BleepingComputer・Al Jazeera・NPR・The Boston Report・AP（2026年9〜12月）'},
  3:null,4:{kind:'fact',src:'AP 2026-12-10（SecurityWeek 転載）'},5:null,6:{kind:'meta'},7:null};

export const Ep25Proto:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  // 板は2か所：3行の首相の言葉、7行の扉5枚
  const bPM=ez(f,S(3)-10,S(3)+12)*(1-ez(f,E(3)+10,E(3)+30));
  const bD=ez(f,S(7)-8,S(7)+12);
  const board=Math.max(bPM,bD);
  const plan:[number,string][]=[[0,'gate'],[S(2)-4,'hall'],[S(4)-8,'state'],[S(5)-8,'people']];
  const {cam,look,fov}=camAt(f,plan);
  // 1行：網の球が遮断機の脇を抜けて、1つ目の窓口の端末へ入る（人は止められている）
  const k1=ez(f,12,S(1)+150);
  const P1=[-0.5,0.6,1.1],C1=[CX[0],1.0,CZ];
  const ball1=path([P1,[-1.2,0.65,0.15],[-2.0,0.85,-0.55],[-2.9,0.95,-1.0],C1],k1);
  const bs1=0.15*ez(f,6,20)*(1-ez(f,S(1)+160,S(1)+185));
  // 2行：球が国名に合わせて窓口から窓口へ渡る（窓口灯が国旗の色で点く）
  const tW=['オーストラリア','イギリス','カナダ','アメリカ'].map(w=>wordAt(2,w));
  const CP=CX.map(x=>[x,1.3,CZ]);
  let p2=CP[0];
  if(f<tW[1]-10)p2=CP[0]; else if(f<tW[2]-10)p2=mix(CP[0],CP[1],ez(f,tW[1]-12,tW[1]+10)); else if(f<tW[3]-10)p2=mix(CP[1],CP[2],ez(f,tW[2]-12,tW[2]+10)); else p2=mix(CP[2],CP[3],ez(f,tW[3]-12,tW[3]+10));
  const bs2=0.14*ez(f,S(2)-20,tW[0]-4)*(1-ez(f,E(2)+4,E(2)+26));
  const bs5=0.12*ez(f,S(5)-12,S(5)+10)*(1-ez(f,S(7)-30,S(7)-6));
  const useBall=n>=5?[1.0,1.35,-0.6]:n>=2?p2:ball1;
  const ball=useBall,bs=n>=5?bs5:n>=2?bs2:bs1;
  const lit=tW.map(t=>ez(f,t-6,t+8));
  const chime=0;
  const hudOn=f>=wordAt(2,'オーストラリア')-4;
  const shown=f<wordAt(2,'イギリス')?1:f<wordAt(2,'カナダ')?2:f<wordAt(2,'アメリカ')?3:4;
  const hi=n===2?shown-1:-1;
  const closeT=(f-wordAt(4,'7つ'))/5;
  const shutCount=Math.max(0,closeT);
  return <AbsoluteFill style={{background:'#cfe0ec'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z25/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP25P_DUR}/>
    {board<1&&<AbsoluteFill><Hall cam={cam} look={look} fov={fov} f={f} ball={ball} bs={bs} people={n>=5?1:0} lit={lit} shut={shutCount} clerks/></AbsoluteFill>}
    <TextRoot>
      {n===1&&<Hook t={f-S(1)}/>}
      {n===1&&f>=wordAt(1,'しかも')-4&&<NoOrder t={f-wordAt(1,'しかも')+4}/>}
            {n===4&&<StatePanel t={f-S(4)+4} close={Math.max(0,closeT)}/>}
      {n===5&&<div style={{position:'absolute',left:0,right:0,top:120,textAlign:'center',opacity:io(f-wordAt(5,'年金'),10),fontFamily:SANS}}>
        <span style={{fontSize:62,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #14284b',paintOrder:'stroke fill'}}>あなたの<span style={{color:'#ffd15a'}}>年金・給付金</span>の窓口も</span></div>}
      {bPM>0&&<Board o={bPM}><div style={{position:'absolute',inset:0,transform:`scale(${1+0.035*io(f-S(3),190)})`,transformOrigin:'35% 50%'}}><PmBoard t={f-S(3)} qAt={wordAt(3,'ノー')-S(3)}/></div></Board>}
      {bD>0&&<Board o={bD}><DoorRow t={f-S(7)} open={ez(f,wordAt(7,'5枚')+6,wordAt(7,'5枚')+30)} last={ez(f,wordAt(7,'あなた'),wordAt(7,'あなた')+16)+0.6*ez(f,E(7),EP25P_DUR)}/></Board>}
      {hudOn&&board<0.5&&<div style={{opacity:io(f-wordAt(2,'オーストラリア')+4,10)}}><EnteredHud shown={shown} hi={hi} big={n===2?1-io(f-E(2)+10,20):0}/></div>}
      {board<0.5&&<DateTag date={n===4?'2026.12.4〜':n>=5?'2026.12.11':'2026.6〜12'} sub={n===4?'アメリカ':n>=5?'いま':'この半年'}/>}
      {k&&board<0.5&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp25P=()=>(<Composition id="Ep25P" component={Ep25Proto} durationInFrames={EP25P_DUR} fps={FPS} width={1920} height={1080}/>);
