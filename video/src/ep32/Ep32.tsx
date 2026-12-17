// ep32：AIの工場と電気。ep31 の「型」（lines.ts＋timeline.json だけで全編を組む）をそのまま使う。
// 舞台：AIの工場の町（DcKit の DcCampus、夕・昼・夜）／住宅街（夕）／オフィス街（夜・昼）／宇宙（月の基地の空と地球、衛星）／田舎（昼・夕、奥にAIの工場）／未来都市（朝）
// 定点装置：右上の「AIの電気メーター」（世界のデータセンターの電気と9つの記録のスタンプ）。AIは AiNet2（NetBall）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps,interpolate,Easing} from 'remotion';
import T from './timeline.json';
import {LINES,CH_NAMES,Line,Ov} from './lines';
import {Diorama} from '../dio/Dioramas';
import {DioStage} from '../dio/DioStage';
import {TIME_LOOK} from '../SkyKit';
import {Person2} from '../Person2';
import {NetBall} from '../hyb/World3D';
import {Satellite} from '../StoryKit';
import {OutdoorUnit,CoolingTower} from '../InfraKit';
import {DcCampus,DcHall} from './DcKit';
import {KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {KeyDataSfx} from '../KeySfx';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
const TL:any=T;
export const EP32_DUR=Math.ceil((TL.total+2.2)*FPS);
const LN:{n:number,start:number,dur:number,text:string}[]=TL.lines;
const S=(i:number)=>Math.round(LN[i].start*FPS);
const ez=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const io=(t:number,d=10)=>t<0?0:Math.min(1,t/d);
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const RED='#d23a32',GOLD='#ffd15a',INK='#1b1f2a',NAVY='#14284b',SUBC='#3d5275',TEAL='#1f8a8a';
const SANS="'Noto Sans CJK JP','Noto Sans JP',sans-serif";
export const lineIdx=(f:number)=>{let n=0;for(let i=0;i<LN.length;i++)if(f>=S(i)-4)n=i;return n;};
const chapterOf=(i:number)=>{let c=-1;for(let k=0;k<=i;k++)if(k===0||LINES[k].ch)c++;return c;};
const idxOf=(head:string)=>LINES.findIndex(l=>l.text.startsWith(head));

// ======================= 舞台とカメラ =======================
type Stage={kind:'dc'|'dio',id?:string,time:'morning'|'day'|'evening'|'night',era?:'now'|'near'};
export const STAGES:Record<string,Stage>={
  dcEve:{kind:'dc',time:'evening'},dcDay:{kind:'dc',time:'day'},dcMorn:{kind:'dc',time:'morning'},
  resEve:{kind:'dio',id:'residential',time:'evening',era:'now'},
  officeNight:{kind:'dio',id:'office',time:'night',era:'now'},officeDay:{kind:'dio',id:'office',time:'day',era:'now'},
  space:{kind:'dio',id:'moon',time:'night',era:'now'},
  countryDay:{kind:'dio',id:'country',time:'day',era:'now'},countryEve:{kind:'dio',id:'country',time:'evening',era:'now'},
  futureMorn:{kind:'dio',id:'future',time:'morning',era:'now'},
};
type Sh={cam:number[],cam2:number[],look:number[],fov:number};
const DC:Record<string,Sh>={
  wide:{cam:[8.2,4.2,9.2],cam2:[7.3,3.9,8.5],look:[-0.5,0.4,-1.5],fov:42},
  sky:{cam:[-0.5,0.42,4.7],cam2:[-0.45,0.46,4.4],look:[-2.6,2.5,0.4],fov:52},
  turbine:{cam:[-6.6,0.5,3.3],cam2:[-6.0,0.5,3.1],look:[-2.2,0.45,1.2],fov:44},
  high:{cam:[-7.5,7.2,8.0],cam2:[-6.7,6.8,7.4],look:[0.5,0,-2.2],fov:40},
  frame:{cam:[5.8,1.1,-3.2],cam2:[5.4,1.05,-3.5],look:[-0.4,0.5,-5.4],fov:46},
  road:{cam:[4.8,1.4,7.4],cam2:[4.2,1.4,7.2],look:[-2.5,0.4,1.6],fov:46},
  roof:{cam:[-6.6,2.0,-3.9],cam2:[-6.1,2.0,-4.1],look:[-2.6,1.05,-1.4],fov:46},
  hall:{cam:[-7.5,1.55,80],cam2:[-6.2,1.55,80],look:[0,1.15,80],fov:56},
};
const OFFICE:Record<string,Sh>={
  wide:{cam:[-6.5,5.2,9.5],cam2:[-5.6,4.8,8.8],look:[0.5,1.0,-1],fov:42},
  street:{cam:[-2.6,0.7,3.2],cam2:[-2.3,0.72,2.7],look:[1.5,0.9,-1.5],fov:48},
  window:{cam:[-2.0,1.4,3.4],cam2:[-1.8,1.5,3.0],look:[1.8,1.8,-2.5],fov:46},
};
const HOME:Record<string,Sh>={
  wide:{cam:[-6.0,4.6,7.5],cam2:[-5.2,4.3,7.0],look:[-1,0.4,-2.5],fov:44},
  street:{cam:[4.5,2.6,4.0],cam2:[4.0,2.5,3.6],look:[-1.5,0.3,-3.0],fov:44},
  home:{cam:[-0.7,0.75,-2.3],cam2:[-0.85,0.7,-2.45],look:[-1.95,0.25,-3.7],fov:40},
};
// 宇宙：月の基地から地球の方の空を見上げる。衛星は視線の先に並べる
const SPACE:Record<string,Sh>={
  orbit:{cam:[3.5,0.6,4.5],cam2:[3.3,0.66,4.2],look:[-5,8.0,-20],fov:50},
  close:{cam:[2.2,1.1,1.0],cam2:[2.0,1.15,0.8],look:[0.3,3.8,-3.4],fov:44},
  wide:{cam:[6.0,1.0,7.0],cam2:[5.6,1.05,6.6],look:[-4,7.5,-20],fov:54},
  many:{cam:[2.2,1.0,1.2],cam2:[2.1,1.05,1.0],look:[0.0,4.2,-3.4],fov:60},
};
const COUNTRY:Record<string,Sh>={
  wide:{cam:[1.5,4.0,7.5],cam2:[2.2,3.8,7.1],look:[1.5,0.4,-3.2],fov:50},
  far:{cam:[6.0,1.5,4.2],cam2:[6.6,1.5,3.9],look:[15.8,0.7,-6.0],fov:44},
  road:{cam:[-8.8,0.95,2.9],cam2:[-8.2,0.95,2.8],look:[6,0.6,-2],fov:48},
};
const FUTURE:Record<string,Sh>={
  wide:{cam:[4.2,3.1,10.8],cam2:[3.6,3.0,10.0],look:[0,2.1,-3.5],fov:50},
  plaza:{cam:[0.6,1.6,3.6],cam2:[0.3,1.6,3.2],look:[-0.4,2.2,-1.5],fov:52},
  sky:{cam:[3.2,1.2,2.4],cam2:[3.0,1.3,2.2],look:[-1.5,5.0,-9],fov:56},
};
const shotOf=(st:string,sh:string):Sh=>{const S0=STAGES[st];const tb=S0.kind==='dc'?DC:S0.id==='office'?OFFICE:S0.id==='residential'?HOME:S0.id==='moon'?SPACE:S0.id==='country'?COUNTRY:FUTURE;return tb[sh]||Object.values(tb)[0];};
const DOOR=[-1.878,0,-3.897];

// 宇宙の衛星（AIの頭脳を積んだ衛星＝小さな AiNet2 の球つき）
const Sats:React.FC<{f:number,n:number,s:number,sh:Sh}>=({f,n,s,sh})=>{const cam=sh.cam,dir=sh.look.map((v,i)=>v-cam[i]);const L=Math.hypot(dir[0],dir[1],dir[2]);
  // 視線に直交する2本の向き（横 u・縦 v）
  const u=[-dir[2],0,dir[0]].map(x=>x/Math.hypot(dir[0],dir[2]));const v=[u[1]*dir[2]-u[2]*dir[1],u[2]*dir[0]-u[0]*dir[2],u[0]*dir[1]-u[1]*dir[0]].map(x=>x/L);
  return <group userData={{float:true,lintSkip:true}}>{Array.from({length:n},(_,i)=>{const d=3.2+i*0.9;const a=i*2.39+s*0.04;const r=(0.35+0.11*i)*(n>6?1.4:1);
    const p=[0,1,2].map(j=>cam[j]+dir[j]/L*d+u[j]*Math.cos(a)*r*1.6+v[j]*(Math.sin(a)*r*0.8+0.15));
    return <group key={i}><Satellite at={p} rotY={0.6+i*0.7+s*0.08} s={0.6} tilt={0.25}/><NetBall f={f+i*13} p={[p[0],p[1]-0.34,p[2]]} s={0.075} power={0.7} rings={false}/></group>;})}</group>;};

const Extras:React.FC<{st:string,line:Line,li:number,f:number}>=({st,line,li,f})=>{const s=f/FPS;const S0=STAGES[st];
  return <group>
    {S0.id==='moon'&&<Sats f={f} n={line.sh==='many'?16:line.sh==='close'?3:6} s={s} sh={shotOf(st,line.sh)}/>}
    {S0.id==='country'&&<group>
      {/* 田んぼの奥の町はずれに、小さなAIの工場（建屋2棟と屋根の室外機） */}
      <DcHall at={[15.6,0,-6.9]} rotY={-0.5} t={s} glow={S0.time==='evening'?0.8:0}/>
      <DcHall at={[17.9,0,-3.7]} rotY={-0.5} w={3.6} t={s+2} units={4} glow={S0.time==='evening'?0.8:0}/>
      <group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[16.2,1.9,-5.6]} s={0.22} power={0.7} rings={false}/></group>
    </group>}
    {S0.id==='residential'&&line.sh==='home'&&<group>
      {/* 家の前の室外機と、うちわを持って夕方に外へ出た人 */}
      <group position={[DOOR[0]+0.5,0,DOOR[2]+0.05]} scale={0.16}><OutdoorUnit fans={1} t={s} pipes={false}/></group>
      <Person2 at={[DOOR[0]-0.05,0,DOOR[2]+0.3]} rotY={0.35} s={0.8} t={s} pose="shadeEyes" face="flat" hairStyle="short" top="#7a8aa0"/>
    </group>}
    {S0.id==='residential'&&<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[1.5,2.6,-6]} s={0.16} power={0.6} rings={false}/></group>}
    {S0.id==='office'&&<group userData={{float:true,lintSkip:true}}>{[0,1,2].map(k=><NetBall key={k} f={f+k*23} p={[0.2+k*0.9,1.6+0.3*k+0.06*Math.sin(s+k),-1.6-k*0.6]} s={0.12} power={0.7} rings={false}/>)}</group>}
    {S0.kind==='dc'&&<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[-0.1,2.3,-1.6]} s={0.32} power={0.7} rings={true}/></group>}
  </group>;};

const Scene3D:React.FC<{f:number}>=({f})=>{const li=lineIdx(f);const line=LINES[li];
  const a=S(li),b=li+1<LN.length?S(li+1):EP32_DUR;const k=ez(f,a,b+10);
  const sh=shotOf(line.st,line.sh);let cam=mix(sh.cam,sh.cam2,k),look=sh.look,fov=sh.fov;
  if(li>0&&LINES[li-1].st===line.st&&LINES[li-1].sh!==line.sh&&!(line.sh==='hall'||LINES[li-1].sh==='hall')){const p=shotOf(line.st,LINES[li-1].sh);const m=ez(f,a-4,a+32);cam=mix(p.cam2,cam,m);look=mix(p.look,look,m);fov=p.fov+(fov-p.fov)*m;}
  const st=STAGES[line.st];const s=f/30+3;
  if(st.kind==='dc'){const T0=TIME_LOOK[st.time];const glow=st.time==='night'?0.9:st.time==='evening'?0.5:0;
    return <DioStage time={st.time} cam={cam} look={look} fov={fov} tag={'AIの工場 '+st.time} ground="#a9b98c" lights={[]}>
      <DcCampus c={{f,s,time:st.time,weather:'clear',glow,lamp:!!T0.lamp}} smoke={0.8}/><Extras st={line.st} line={line} li={li} f={f}/></DioStage>;}
  return <Diorama id={st.id!} era={st.era} time={st.time} cam={cam} look={look} fov={fov}><Extras st={line.st} line={line} li={li} f={f}/></Diorama>;};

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
const Overlay:React.FC<{o:Ov,t:number}>=({o,t})=>{switch(o.k){
  case 'big':return <Big o={o} t={t}/>;case 'num':return <Num o={o} t={t}/>;case 'fact':return <Fact o={o} t={t}/>;
  case 'board':return <Board o={o} t={t}/>;case 'bars':return <Bars o={o} t={t}/>;case 'list':return <List o={o} t={t}/>;
  case 'pred':return <Pred o={o} t={t}/>;default:return null;}};


// ======================= 定点：右上の「AIの電気メーター」 =======================
const Meter:React.FC<{rec:number,k:number,t:number}>=({rec,k,t})=>{const v=Math.round(415+(945-415)*k);
  return <div style={{position:'absolute',right:30,top:22,width:340,background:'rgba(255,253,246,.94)',borderRadius:12,border:`3px solid ${NAVY}`,padding:'8px 12px',fontFamily:SANS,boxShadow:'0 8px 22px rgba(0,0,0,.25)',opacity:io(t,10)}}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}><span style={{fontSize:22,fontWeight:900,color:NAVY}}>AIの電気メーター</span><span style={{fontSize:16,fontWeight:800,color:SUBC}}>{k<0.5?'2024年':'2030年 予測'}</span></div>
  <div style={{position:'relative',height:26,borderRadius:6,background:'#e3e6ee',marginTop:6,overflow:'hidden'}}>
    <div style={{width:`${v/1000*100}%`,height:'100%',background:k>0.5?RED:'#e8a33a'}}/>
    <div style={{position:'absolute',left:'90%',top:0,bottom:0,width:3,background:NAVY}}/>
    <div style={{position:'absolute',left:8,top:0,lineHeight:'26px',fontSize:18,fontWeight:900,color:INK}}>世界 {v} TWh</div></div>
  <div style={{fontSize:14,fontWeight:800,color:SUBC,textAlign:'right',marginTop:2}}>｜＝日本の1年ぶん（約900 TWh）</div>
  <div style={{display:'flex',gap:4,marginTop:5}}>{Array.from({length:9},(_,i)=><div key={i} style={{flex:1,height:24,borderRadius:12,background:i<rec?RED:'#e3e6ee',color:i<rec?'#fff':'#9aa1b0',fontSize:15,fontWeight:900,textAlign:'center',lineHeight:'24px'}}>{i+1}</div>)}</div>
</div>;};

// ======================= 字幕 =======================
const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>26&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);});return out;};
const subAt=(f:number)=>{const s=f/FPS;for(let i=0;i<LN.length;i++){const l=LN[i];if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(LINES[i].text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;
  for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d+0.05)return c;t+=d;}return cs[cs.length-1];}}return '';};
const kindOf=(o:Ov):{kind:'fact'|'pred'|'meta',src?:string}|null=>{const a:any=o;if(o.k==='pred')return {kind:a.kind==='meta'?'meta':'pred',src:a.who};if(a.src)return {kind:a.kind||'fact',src:a.src};if(o.k==='fact')return {kind:'fact',src:a.org};return null;};

const DATES=['2026年12月','たとえ','2025年8月〜2026年12月','2026年10月〜12月','2026年12月 日本','冷やす','この先','2026年12月'];

export const Ep32:React.FC=()=>{const f=useCurrentFrame();const li=lineIdx(f);const line=LINES[li];const t=f-S(li);const ch=chapterOf(li);
  const board=line.ov.k==='board';const sub=subAt(f);const kd=kindOf(line.ov);
  const i2030=idxOf('2030年。');const mk=li>=i2030?ez(f,S(i2030)+10,S(i2030)+70):0;const m0=idxOf('今日は');
  return <AbsoluteFill style={{background:'#cfd8e3'}}>
    {LN.map((l,i)=><Sequence key={i} from={S(i)} durationInFrames={Math.ceil(l.dur*FPS)+8}><Audio src={staticFile(`z32/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP32_DUR}/>
    {LINES.map((l,i)=>l.sfx?<KeyDataSfx key={'x'+i} at={S(i)+6} kind={l.sfx}/>:null)}
    {!(board&&t>12)&&<AbsoluteFill><Scene3D f={f}/></AbsoluteFill>}
    <TextRoot>
      {line.ov.k!=='none'&&<Overlay key={li} o={line.ov} t={t-4}/>}
      {!board&&li>=m0&&<Meter rec={line.rec??0} k={mk} t={f-S(m0)}/>}
      {!board&&<DateTag date={DATES[ch]} sub={CH_NAMES[ch]}/>}
      {kd&&!board&&<KindLine kind={kd.kind} src={kd.src} t={t+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const Ep32Bg:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill><Scene3D f={f}/></AbsoluteFill>;};
export const RootEp32=()=><>
  <Composition id="Ep32Bg" component={Ep32Bg} durationInFrames={EP32_DUR} fps={FPS} width={1920} height={1080}/>
  <Composition id="Ep32" component={Ep32} durationInFrames={EP32_DUR} fps={FPS} width={1920} height={1080}/>
  <Composition id="Ep32Proto" component={Ep32} durationInFrames={Math.min(EP32_DUR,Math.round(62*FPS))} fps={FPS} width={1920} height={1080}/>
</>;
