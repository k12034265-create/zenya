// ep31：台本（lines.ts）と声の時刻（timeline.json）だけで全編を組む「型」。
// 1行＝1つの画面の変化。舞台（STAGES）はジオラマ、カメラ（SHOT）は舞台ごとの決まった位置から、ゆっくり1方向に流れる。
// 2Dの図は種類（big・num・fact・board・bars・list・pred・memo・idcard・adchat）を決めておき、台本の ov で選ぶ。
// 定点装置：右上の「来客カウンター」（人間とAIの割合＋9つの記録のスタンプ）と、3Dの商店街の入口の電光板2枚。
// AIの客は AiNet2 の小さな球（店の前を行き来し、店に入る）。人は TownKit の Person（中身は Person2）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps,interpolate,Easing} from 'remotion';
import T from './timeline.json';
import {LINES,CH_NAMES,Line,Ov} from './lines';
import {Diorama} from '../dio/Dioramas';
import {Person} from '../TownKit';
import {Person2} from '../Person2';
import {AiNet2} from '../AiNet2';
import {NetBall} from '../hyb/World3D';
import {LedSign} from '../DKit4';
import {DeliveryBot} from '../WorkKit';
import {ATM} from '../LifeKit';
import {KindLine,Sub,DateTag,ChapterRail} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {KeyDataSfx} from '../KeySfx';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
const TL:any=T;
export const EP31_DUR=Math.ceil((TL.total+2.2)*FPS);
const LN:{n:number,start:number,dur:number,text:string}[]=TL.lines;
const S=(i:number)=>Math.round(LN[i].start*FPS);           // i は 0 から
const E=(i:number)=>Math.round((LN[i].start+LN[i].dur)*FPS);
const ez=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const io=(t:number,d=10)=>t<0?0:Math.min(1,t/d);
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const RED='#d23a32',GOLD='#ffd15a',INK='#1b1f2a',NAVY='#14284b',SUBC='#3d5275',PAPER='#fffdf6',TEAL='#1f8a8a';
const SANS="'Noto Sans CJK JP','Noto Sans JP',sans-serif";

// いまの行（0から）。次の行の頭の少し前で切り替える
export const lineIdx=(f:number)=>{let n=0;for(let i=0;i<LN.length;i++)if(f>=S(i)-4)n=i;return n;};
const chapterOf=(i:number)=>{let c=-1;for(let k=0;k<=i;k++)if(k===0||LINES[k].ch)c++;return c;};

// ======================= 舞台とカメラ =======================
type Stage={id:string,time:'morning'|'day'|'evening'|'night',era:'now'|'near',weather?:'clear'|'cloudy'};
export const STAGES:Record<string,Stage>={
  shopEve:{id:'shopstreet',time:'evening',era:'now'},
  shopDay:{id:'shopstreet',time:'day',era:'now'},
  shopNight:{id:'shopstreet',time:'night',era:'now'},
  shopFuture:{id:'shopstreet',time:'morning',era:'near'},
  officeMorn:{id:'office',time:'morning',era:'now'},
  stationEve:{id:'station',time:'evening',era:'now'},
  homeDay:{id:'residential',time:'day',era:'now'},
  homeFuture:{id:'residential',time:'morning',era:'near'},
};
type Sh={cam:number[],cam2:number[],look:number[],look2?:number[],fov:number};
// 商店街：通りは z 方向、店は x=±1.6（中央を向く）。入口の電光板は z=3.3
const SHOP:Record<string,Sh>={
  door:{cam:[0.0,0.62,5.3],cam2:[-0.05,0.62,4.9],look:[-1.2,0.4,3.0],fov:46},
  street:{cam:[0.2,0.62,5.6],cam2:[0.15,0.6,4.6],look:[0,0.85,-6],fov:50},
  lantern:{cam:[0.0,0.85,1.2],cam2:[0.0,0.9,0.6],look:[0.0,1.45,-5],fov:52},
  high:{cam:[3.4,5.2,6.8],cam2:[2.8,5.0,6.2],look:[0,0,-3.5],fov:40},
  phone:{cam:[0.35,0.5,4.15],cam2:[0.3,0.48,3.95],look:[-0.3,0.42,2.6],fov:40},
  window:{cam:[0.35,0.4,4.7],cam2:[0.3,0.4,4.3],look:[-1.35,0.36,1.6],fov:44},
  alley:{cam:[0.0,0.9,-2.0],cam2:[0.0,0.92,-2.7],look:[0.0,0.6,-10],fov:50},
  counter:{cam:[0,0.62,5.9],cam2:[0,0.6,5.5],look:[0,0.62,2.6],fov:46},
  kid:{cam:[0.7,0.45,2.0],cam2:[0.7,0.45,0.6],look:[-0.2,0.35,-0.6],fov:46},
  home:{cam:[0.55,0.42,5.2],cam2:[0.45,0.44,4.7],look:[-1.1,0.42,3.2],fov:46},
};
// オフィス街・駅前・住宅街：ジオラマの決まった視点から、少しずつ流す
const OFFICE:Record<string,Sh>={
  wide:{cam:[-6.5,5.2,9.5],cam2:[-5.6,4.8,8.8],look:[0.5,1.0,-1],fov:42},
  street:{cam:[-2.6,0.7,3.2],cam2:[-2.3,0.72,2.7],look:[1.5,0.9,-1.5],fov:48},
  plaza:{cam:[3.6,1.9,4.8],cam2:[3.2,1.85,4.4],look:[-0.5,0.8,-1.2],fov:46},
  window:{cam:[-2.0,1.4,3.4],cam2:[-1.8,1.5,3.0],look:[1.8,1.8,-2.5],fov:46},
};
const STATION:Record<string,Sh>={
  wide:{cam:[4.5,5.2,10.5],cam2:[3.8,4.9,9.8],look:[-0.5,0.6,-1.2],fov:44},
  plaza:{cam:[-2.2,0.85,4.6],cam2:[-1.9,0.85,4.2],look:[0.6,0.9,-1],fov:48},
  sign:{cam:[-1.9,0.55,3.95],cam2:[-1.75,0.55,3.75],look:[-0.9,0.45,2.6],fov:40},
  bank:{cam:[1.55,0.55,3.45],cam2:[1.45,0.55,3.3],look:[0.5,0.38,2.5],fov:42},
};
const HOME:Record<string,Sh>={
  wide:{cam:[-6.0,4.6,7.5],cam2:[-5.2,4.3,7.0],look:[-1,0.4,-2.5],fov:44},
  door:{cam:[-0.95,0.55,-2.6],cam2:[-1.05,0.55,-2.68],look:[-2.15,0.3,-3.62],fov:40},
  street:{cam:[0.9,0.85,-2.9],cam2:[0.6,0.82,-2.9],look:[-4.5,0.35,-3.65],fov:44},
  home:{cam:[-0.7,0.75,-2.3],cam2:[-0.85,0.7,-2.45],look:[-1.95,0.25,-3.7],fov:40},
};
const shotOf=(st:string,sh:string):Sh=>{const id=STAGES[st].id;const tb=id==='shopstreet'?SHOP:id==='office'?OFFICE:id==='station'?STATION:HOME;return tb[sh]||Object.values(tb)[0];};

// 住宅街の奥の列の家の玄関（ep26 と同じジオラマの家の位置）
const DOOR=[-1.878,0,-3.897];

// AIの客（小さな網の球）：通りを奥へ進み、店に入るように x へ寄って消える。k 番目の球の位置
const orbAt=(k:number,s:number):[number[],number]=>{const T0=9;const ph=((s/T0)+k*0.371)%1;const side=k%2?1:-1;const z=4.2-ph*12;
  const x=side*(0.18+0.9*Math.max(0,(ph-0.75)/0.25));const vis=Math.min(1,ph*8)*Math.min(1,(1-ph)*6);return [[x,0.78+0.05*Math.sin(s*2+k),z],vis];};

const Extras:React.FC<{st:string,line:Line,li:number,f:number}>=({st,line,li,f})=>{const s=f/FPS;const id=STAGES[st].id;const rec=line.rec??0;
  const nOrb=id==='shopstreet'?(st==='shopFuture'?9:Math.min(8,2+rec)):0;
  const aiPct=st==='shopFuture'&&li>=LINES.findIndex(l=>l.text.startsWith('4年後'))?62:33;
  return <group>
    {id==='shopstreet'&&<>
      {/* 入口の電光板2枚（定点装置）：人間とAIの割合 */}
      <LedSign p={[-0.92,0,3.7]} rot={0.25} s={0.1} text={`人間 ${100-aiPct}%`} fg="#ffd27a"/>
      <LedSign p={[0.92,0,3.7]} rot={-0.25} s={0.1} text={`AI ${aiPct}%`} fg="#8fe0ff"/>
      <group userData={{float:true,lintSkip:true}}>{Array.from({length:nOrb},(_,k)=>{const [p,v]=orbAt(k,s);return v>0.02?<NetBall key={k} f={f+k*17} p={p} s={0.1*v} power={0.7} rings={false}/>:null;})}</group>
      {st==='shopFuture'&&li>=LINES.findIndex(l=>l.text.startsWith('3段目'))&&<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[0,1.9,-6]} rings={true} s={0.75*ez(f,S(LINES.findIndex(l=>l.text.startsWith('3段目'))),S(LINES.findIndex(l=>l.text.startsWith('3段目')))+60)} power={0.7}/></group>}
      {/* スマホで選ぶ人（あなた） */}
      {(line.sh==='phone')&&<Person at={[-0.3,0,2.55]} rotY={0.25} s={1.15} t={s} pose="phone" face="smile" hairStyle="bob" hair="#4a3226" cloth="#e9a7a0"/>}
    </>}
    {id==='station'&&<>
      {/* 駅前の掲示板（AIにだけ向けた案内の紙）と、それを読みに来た AI の球 */}
      {line.sh==='sign'&&<group>
        <mesh position={[-0.9,0.42,2.6]}><boxGeometry args={[0.62,0.44,0.03]}/><meshStandardMaterial color="#6b4a3a"/></mesh>
        {[-0.18,0.0,0.18].map((x,i)=><mesh key={i} position={[-0.9+x,0.42+(i%2?0.05:-0.04),2.62]}><planeGeometry args={[0.13,0.18]}/><meshStandardMaterial color={i===1?'#f4fbff':'#fdf7e8'} emissive={i===1?'#9fdcff':'#000'} emissiveIntensity={i===1?0.25*(0.6+0.4*Math.sin(s*2)):0}/></mesh>)}
        {[-0.2,0.2].map((x,i)=><mesh key={'l'+i} position={[-0.9+x*1.35,0.1,2.6]}><boxGeometry args={[0.03,0.2,0.03]}/><meshStandardMaterial color="#4a3a30"/></mesh>)}
        <group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[-0.86,0.55,2.85]} s={0.07} power={0.7} rings={false}/></group>
      </group>}
      {line.sh==='bank'&&<group>
        <group position={[0.55,0,2.45]} scale={0.42}><ATM/></group>
        <Person at={[0.58,0,2.82]} rotY={Math.PI} s={1.15} t={s} face="flat" hairStyle="short" cloth="#3f6b8f"/>
        <group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[0.3,0.62,2.7]} s={0.07} power={0.7} rings={false}/></group>
      </group>}
    </>}
    {id==='office'&&(line.sh==='plaza'||line.sh==='street'||line.sh==='window')&&<group userData={{float:true,lintSkip:true}}>
      {[0,1,2].map(k=><NetBall key={k} f={f+k*23} p={[0.2+k*0.9,1.6+0.3*k+0.06*Math.sin(s+k),-1.6-k*0.6]} s={0.12} power={0.7} rings={false}/>)}
    </group>}
    {id==='residential'&&line.sh==='home'&&<group>
      {/* 届いた箱を受け取る人：配達ロボが玄関に着き、人が出てくる */}
      <group position={[DOOR[0]+0.05,0,DOOR[2]+0.5+0.6*(1-ez(f,S(li),S(li)+90))]} scale={0.42}><DeliveryBot rotY={Math.PI} lid={ez(f,S(li)+100,S(li)+130)}/></group>
      <Person2 at={[DOOR[0],0,DOOR[2]+0.2]} rotY={0} s={0.8} t={s} face="flat" hairStyle="short" top="#7a8aa0"/>
    </group>}
    {id==='residential'&&line.sh==='door'&&<Person2 at={[DOOR[0]+0.2,0,DOOR[2]+0.3]} rotY={0.35} s={0.8} t={s} pose="phone" face="smile" hairStyle="bob" hair="#4a3226" top="#e9a7a0" skirt="#5d6b8a"/>}
  </group>;};

const Scene3D:React.FC<{f:number}>=({f})=>{const li=lineIdx(f);const line=LINES[li];
  // カメラ：その行の頭から次の行の頭まで、cam→cam2 へ1方向に流す。前の行と同じ舞台なら 1.2秒で移る
  const a=S(li),b=li+1<LN.length?S(li+1):EP31_DUR;const k=ez(f,a,b+10);
  const sh=shotOf(line.st,line.sh);let cam=mix(sh.cam,sh.cam2,k),look=sh.look,fov=sh.fov;
  if(li>0&&LINES[li-1].st===line.st&&LINES[li-1].sh!==line.sh){const p=shotOf(line.st,LINES[li-1].sh);const m=ez(f,a-4,a+32);cam=mix(p.cam2,cam,m);look=mix(p.look,look,m);fov=p.fov+(fov-p.fov)*m;}
  const st=STAGES[line.st];
  return <Diorama id={st.id} era={st.era} time={st.time} weather={st.weather} cam={cam} look={look} fov={fov}><Extras st={line.st} line={line} li={li} f={f}/></Diorama>;};

// ======================= 2Dの図（型） =======================
const Out=(c=NAVY,w=10):React.CSSProperties=>({WebkitTextStroke:`${w}px ${c}`,paintOrder:'stroke fill'});
const glassBox:React.CSSProperties={background:'rgba(255,253,246,.9)',backdropFilter:'blur(10px)',borderRadius:20,boxShadow:'0 14px 34px rgba(20,30,50,.25)',fontFamily:SANS,color:INK};
const hl=(text:string,hi?:string,col=GOLD)=>{if(!hi||!text.includes(hi))return text;const [x,...r]=text.split(hi);return <>{x}<span style={{color:col}}>{hi}</span>{r.join(hi)}</>;};
const Big:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,9);const b=io(t-8,9);
  return <div style={{position:'absolute',left:90,top:110,fontFamily:SANS,maxWidth:1250}}>
    <div style={{opacity:a,transform:`translateY(${(1-a)*18}px)`,fontSize:64,fontWeight:900,color:'#fff',...Out(NAVY,10)}}>{hl(o.a,o.hi)}</div>
    {o.b&&<div style={{opacity:b,transform:`translateY(${(1-b)*18}px)`,fontSize:104,fontWeight:900,lineHeight:1.12,color:'#fff',marginTop:6,...Out(NAVY,14)}}>{hl(o.b,o.hi,o.hi==='AI'?'#8fe0ff':GOLD)}</div>}
  </div>;};
// 数字：数えて上がる（単調）。v が数字で始まらないときは文字のまま
const Num:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,9);const m=String(o.v).match(/^([+−-]?)(\d+(?:\.\d+)?)(.*)$/);const k=ez(t,4,34);
  let shown:any=o.v;if(m){const val=parseFloat(m[2]);const dec=(m[2].split('.')[1]||'').length;shown=m[1]+(val*k).toFixed(dec)+m[3];}
  return <div style={{position:'absolute',right:80,top:120,width:780,opacity:a,transform:`translateX(${(1-a)*30}px)`,...glassBox,padding:'26px 34px'}}>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,lineHeight:1.35}}>{o.label}</div>
    <div style={{fontSize:150,fontWeight:900,lineHeight:1.05,color:String(o.v).startsWith('−')?RED:NAVY,marginTop:6,whiteSpace:'nowrap'}}>{shown}<span style={{fontSize:80}}>{o.unit||''}</span></div>
    {o.sub&&<div style={{fontSize:40,fontWeight:900,color:RED,marginTop:4}}>{o.sub}</div>}
  </div>;};
const Fact:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);
  return <div style={{position:'absolute',right:80,top:110,width:860,opacity:a,transform:`translateY(${(1-a)*24}px)`,...glassBox,border:`5px solid ${TEAL}`,padding:'22px 32px'}}>
    <div style={{display:'flex',gap:14,alignItems:'center'}}><span style={{background:TEAL,color:'#fff',fontWeight:900,fontSize:26,padding:'3px 14px',borderRadius:8}}>記録</span><span style={{fontSize:30,fontWeight:900,color:SUBC}}>{o.date}</span></div>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:10}}>{o.org}</div>
    <div style={{fontSize:56,fontWeight:900,lineHeight:1.2,marginTop:6}}>{o.title}</div>
    {o.body&&<div style={{fontSize:32,fontWeight:700,lineHeight:1.45,marginTop:12,whiteSpace:'pre-line'}}>{o.body}</div>}
  </div>;};
// 全画面の紙芝居の板（大事な引用・要約だけ）
const Board:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);
  return <AbsoluteFill style={{opacity:a,background:`radial-gradient(ellipse at 50% 40%, #fffdf7 0%, #f6efe0 65%, #ebe2cf 100%)`,fontFamily:SANS,color:INK}}>
    <AbsoluteFill style={{backgroundImage:'linear-gradient(rgba(27,31,42,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(27,31,42,.035) 1px,transparent 1px)',backgroundSize:'48px 48px'}}/>
    <div style={{position:'absolute',left:170,right:170,top:150,transform:`scale(${1+0.025*io(t,240)})`,transformOrigin:'30% 40%'}}>
      <div style={{fontSize:36,fontWeight:800,color:SUBC}}>{o.head}</div>
      <div style={{fontSize:96,fontWeight:900,lineHeight:1.3,marginTop:34,whiteSpace:'pre-line',opacity:io(t-8,12)}}>{o.q}</div>
      {o.sub&&<div style={{fontSize:44,fontWeight:900,color:RED,marginTop:40,opacity:io(t-22,10)}}>{o.sub}</div>}
    </div></AbsoluteFill>;};
const Bars:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const mx=o.max??Math.max(...o.rows.map((r:any)=>r[1]));
  return <div style={{position:'absolute',right:80,top:120,width:900,opacity:a,...glassBox,padding:'24px 32px'}}>
    <div style={{fontSize:34,fontWeight:900,color:NAVY,lineHeight:1.3}}>{o.title}</div>
    {o.rows.map((r:any,i:number)=>{const g=ez(t,8+i*14,40+i*14);return <div key={i} style={{marginTop:18}}>
      <div style={{fontSize:28,fontWeight:800,color:SUBC}}>{r[0]}</div>
      <div style={{display:'flex',alignItems:'center',gap:16,marginTop:6}}>
        <div style={{height:54,width:Math.max(10,620*r[1]/mx*g),background:i===o.rows.length-1?RED:'#7f93b5',borderRadius:8}}/>
        <div style={{fontSize:44,fontWeight:900,color:i===o.rows.length-1?RED:NAVY,opacity:io(t-20-i*14,8),whiteSpace:'nowrap'}}>{r[2]}</div></div></div>;})}
  </div>;};
const List:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const many=o.items.length>4;
  return <div style={{position:'absolute',right:80,top:110,width:many?820:900,opacity:a,...glassBox,padding:'22px 30px'}}>
    <div style={{fontSize:38,fontWeight:900,color:NAVY}}>{o.title}</div>
    <div style={{display:'grid',gridTemplateColumns:many?'1fr 1fr 1fr':'1fr',gap:many?10:14,marginTop:14}}>
      {o.items.map((x:string,i:number)=>{const b=io(t-6-i*(many?5:10),8);const hot=o.hi===i+1;
        return <div key={i} style={{opacity:b,transform:`translateY(${(1-b)*12}px)`,background:hot?RED:many?'#eef1f6':'transparent',color:hot?'#fff':INK,borderRadius:10,padding:many?'10px 12px':'4px 0',fontSize:many?30:42,fontWeight:900,lineHeight:1.3}}>
          {many&&<span style={{color:hot?'#fff':TEAL}}>{'①②③④⑤⑥⑦⑧⑨'[i]} </span>}{!many&&<span style={{color:TEAL}}>● </span>}{x}</div>;})}
    </div></div>;};
const Pred:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const meta=o.kind==='meta';const c=meta?'#e08a2e':'#7a5cc7';
  return <div style={{position:'absolute',right:80,top:120,width:860,opacity:a,transform:`translateY(${(1-a)*24}px)`,...glassBox,border:`5px solid ${c}`,padding:'22px 32px'}}>
    <div style={{display:'flex',gap:14,alignItems:'center'}}><span style={{background:c,color:'#fff',fontWeight:900,fontSize:26,padding:'3px 14px',borderRadius:8}}>{meta?'見立て':'予測'}</span><span style={{fontSize:30,fontWeight:900,color:SUBC}}>{o.when}</span></div>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:10}}>{o.who}</div>
    <div style={{fontSize:58,fontWeight:900,lineHeight:1.22,marginTop:6}}>{o.v}</div>
    {o.sub&&<div style={{fontSize:32,fontWeight:800,color:SUBC,marginTop:10}}>{o.sub}</div>}
  </div>;};
const Memo:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);
  return <div style={{position:'absolute',right:150,top:110,width:560,opacity:a,transform:`rotate(-3deg) translateY(${(1-a)*24}px)`,background:'#fffef6',borderRadius:6,boxShadow:'0 16px 34px rgba(0,0,0,.28)',padding:'26px 34px',fontFamily:SANS,color:INK,
    backgroundImage:'repeating-linear-gradient(transparent 0 58px,#cfe0f0 58px 60px)'}}>
    <div style={{fontSize:34,fontWeight:900,color:RED}}>おつかいメモ</div>
    <div style={{fontSize:50,fontWeight:900,lineHeight:1.2,marginTop:12,whiteSpace:'pre-line'}}>{o.a||'　'}</div>
  </div>;};
const IdCard:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',right:110,top:120,width:760,opacity:a,transform:`translateY(${(1-a)*24}px)`,...glassBox,padding:0,overflow:'hidden'}}>
    <div style={{background:NAVY,color:'#fff',fontSize:32,fontWeight:900,padding:'12px 26px'}}>社員証（チームのAI）</div>
    <div style={{display:'flex',gap:26,padding:'24px 26px'}}>
      <div style={{width:170,height:200,borderRadius:12,background:'radial-gradient(circle at 50% 45%, #cfefff 0%, #7fb6e6 45%, #2b4a7a 100%)'}}/>
      <div style={{fontSize:36,fontWeight:900,lineHeight:1.7}}>
        {['📧 会社のメールアドレス','📅 カレンダー','💻 自分のパソコン'].map((x,i)=><div key={i} style={{opacity:io(t-10-i*14,8)}}>{x}</div>)}
      </div></div>
    <div style={{fontSize:24,fontWeight:700,color:SUBC,padding:'0 26px 16px'}}>はじめは、社員のメール・チャット・ファイルを見る権利なし（グーグルの説明）</div>
  </div>;};
const AdChat:React.FC<{t:number}>=({t})=>{const a=io(t,10);const p=ez(t,30,40);
  return <div style={{position:'absolute',right:120,top:110,width:700,opacity:a,...glassBox,padding:'22px 26px'}}>
    <div style={{fontSize:24,fontWeight:800,color:SUBC}}>広告（イメージ）</div>
    <div style={{display:'flex',gap:18,alignItems:'center',marginTop:10}}>
      <div style={{width:150,height:110,borderRadius:12,background:'linear-gradient(135deg,#f6d5a8,#e8a27a)'}}/>
      <div><div style={{fontSize:38,fontWeight:900}}>冬のブーツ 30%オフ</div><div style={{fontSize:26,fontWeight:700,color:SUBC}}>〇〇シューズ</div></div></div>
    <div style={{marginTop:18,display:'inline-block',background:p>0.5?'#0f6b6b':TEAL,color:'#fff',fontSize:36,fontWeight:900,padding:'10px 26px',borderRadius:40,transform:`scale(${1-0.06*Math.sin(Math.PI*p)})`}}>💬 チャットを始める</div>
    <div style={{marginTop:16,fontSize:30,fontWeight:900,color:NAVY,opacity:io(t-46,10)}}>→ 会社の「AIの店員」につながる</div>
  </div>;};
const Overlay:React.FC<{o:Ov,t:number}>=({o,t})=>{switch(o.k){
  case 'big':return <Big o={o} t={t}/>;case 'num':return <Num o={o} t={t}/>;case 'fact':return <Fact o={o} t={t}/>;
  case 'board':return <Board o={o} t={t}/>;case 'bars':return <Bars o={o} t={t}/>;case 'list':return <List o={o} t={t}/>;
  case 'pred':return <Pred o={o} t={t}/>;case 'memo':return <Memo o={o} t={t}/>;case 'idcard':return <IdCard t={t}/>;case 'adchat':return <AdChat t={t}/>;default:return null;}};

// ======================= 定点：右上の来客カウンター =======================
const Counter:React.FC<{rec:number,ai:number,t:number}>=({rec,ai,t})=><div style={{position:'absolute',right:30,top:22,width:330,background:'rgba(255,253,246,.94)',borderRadius:12,border:`3px solid ${NAVY}`,padding:'8px 12px',fontFamily:SANS,boxShadow:'0 8px 22px rgba(0,0,0,.25)',opacity:io(t,10)}}>
  <div style={{fontSize:24,fontWeight:900,color:NAVY}}>来客カウンター</div>
  <div style={{display:'flex',height:26,borderRadius:6,overflow:'hidden',marginTop:6}}>
    <div style={{width:`${100-ai}%`,background:'#e8b04a',color:INK,fontSize:18,fontWeight:900,paddingLeft:6,lineHeight:'26px',whiteSpace:'nowrap'}}>人間 {100-ai}%</div>
    <div style={{width:`${ai}%`,background:'#3f8fc9',color:'#fff',fontSize:18,fontWeight:900,paddingLeft:6,lineHeight:'26px',whiteSpace:'nowrap'}}>AI {ai}%</div></div>
  <div style={{display:'flex',gap:4,marginTop:7}}>{Array.from({length:9},(_,i)=><div key={i} style={{flex:1,height:24,borderRadius:12,background:i<rec?RED:'#e3e6ee',color:i<rec?'#fff':'#9aa1b0',fontSize:15,fontWeight:900,textAlign:'center',lineHeight:'24px'}}>{i+1}</div>)}</div>
</div>;

// ======================= 字幕 =======================
const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>26&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);});return out;};
const subAt=(f:number)=>{const s=f/FPS;for(let i=0;i<LN.length;i++){const l=LN[i];if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(LINES[i].text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;
  for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d+0.05)return c;t+=d;}return cs[cs.length-1];}}return '';};
const kindOf=(o:Ov):{kind:'fact'|'pred'|'meta',src?:string}|null=>{const a:any=o;if(o.k==='pred')return {kind:a.kind==='meta'?'meta':'pred',src:a.who};if(a.src)return {kind:a.kind||'fact',src:a.src};if(o.k==='fact')return {kind:'fact',src:a.org};return null;};
const DATES=['2026年 年末','たとえ','2026.11.24〜12.8','2026.12.8〜9','2026.12.8','冷やす','この先','2026年 年末'];

export const Ep31:React.FC<{from?:number}>=()=>{const f=useCurrentFrame();const li=lineIdx(f);const line=LINES[li];const t=f-S(li);const ch=chapterOf(li);
  const board=line.ov.k==='board';const sub=subAt(f);const kd=kindOf(line.ov);
  const futIdx=LINES.findIndex(l=>l.text.startsWith('4年後'));const ai=li>=futIdx&&li<LINES.length-4?62:33;
  return <AbsoluteFill style={{background:'#cfd8e3'}}>
    {LN.map((l,i)=><Sequence key={i} from={S(i)} durationInFrames={Math.ceil(l.dur*FPS)+8}><Audio src={staticFile(`z31/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP31_DUR}/>
    {LINES.map((l,i)=>l.sfx?<KeyDataSfx key={'x'+i} at={S(i)+6} kind={l.sfx}/>:null)}
    {!(board&&t>12)&&<AbsoluteFill><Scene3D f={f}/></AbsoluteFill>}
    <TextRoot>
      {line.ov.k!=='none'&&<Overlay key={li} o={line.ov} t={t-4}/>}
      {!board&&li>=7&&<Counter rec={line.rec??0} ai={ai} t={f-S(7)}/>}
      {!board&&<DateTag date={DATES[ch]} sub={CH_NAMES[ch]}/>}
      {kd&&!board&&<KindLine kind={kd.kind} src={kd.src} t={t+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

// サムネの背景用：字も図もない3Dだけ（frame で場面を選ぶ）
export const Ep31Bg:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill><Scene3D f={f}/></AbsoluteFill>;};
export const RootEp31=()=><>
  <Composition id="Ep31Bg" component={Ep31Bg} durationInFrames={EP31_DUR} fps={FPS} width={1920} height={1080}/>
  <Composition id="Ep31" component={Ep31} durationInFrames={EP31_DUR} fps={FPS} width={1920} height={1080}/>
  <Composition id="Ep31Proto" component={Ep31} durationInFrames={Math.min(EP31_DUR,Math.round(62*FPS))} fps={FPS} width={1920} height={1080}/>
</>;
