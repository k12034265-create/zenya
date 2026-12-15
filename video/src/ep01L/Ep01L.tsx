// ep01L：1本目「最初の24時間」の長尺完全版。ep32 の型（lines.ts＋timeline.json だけで全編を組む）を使う。
// 舞台（題材から）：AIの工場（DcKit、夜・朝・昼・夕）とその中の機械の部屋（ServerHall）／研究所（campus）／会社（office）／ハヤトの家の住宅街（residential）／駅前の朝（station）／役所の通り（civic）／予測は未来都市（future）
// 定点装置：右上の「24時間の時計」。12の目盛り＝12の記録。物語の時刻で針が進み、記録が出るたびに目盛りが赤くなる。
// 人：ハヤト＝Person2（作業着）。AI（アカツキ）＝AiNet2（NetBall）。ブレーカーは既存の Breaker（Ep.tsx）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps,interpolate,Easing} from 'remotion';
import T from './timeline.json';
import {LINES,CH_NAMES,TWELVE,Line,Ov} from './lines';
import {Diorama,dioById} from '../dio/Dioramas';
import {DioStage} from '../dio/DioStage';
import {TIME_LOOK} from '../SkyKit';
import {Person2} from '../Person2';
import {NetBall} from '../hyb/World3D';
import {DcCampus} from '../ep32/DcKit';
import {Breaker} from '../Ep';
import {Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {KeyDataSfx} from '../KeySfx';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {SETS} from './Sets';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
const TL:any=T;
export const EP_DUR=Math.ceil((TL.total+2.2)*FPS);
const LN:{n:number,start:number,dur:number,text:string}[]=TL.lines;
const S=(i:number)=>Math.round(LN[i].start*FPS);
const ez=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const io=(t:number,d=10)=>t<0?0:Math.min(1,t/d);
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const RED='#d23a32',GOLD='#ffd15a',INK='#1b1f2a',NAVY='#14284b',SUBC='#3d5275',TEAL='#1f8a8a';
const SANS="'Noto Sans CJK JP','Noto Sans JP',sans-serif";
export const lineIdx=(f:number)=>{let n=0;for(let i=0;i<LN.length;i++)if(f>=S(i)-4)n=i;return n;};
const chStart=(i:number)=>{let k=i;while(k>0&&!LINES[k].ch)k--;return S(k);};
const chapterOf=(i:number)=>{let c=-1;for(let k=0;k<=i;k++)if(k===0||LINES[k].ch)c++;return c;};
// 同じ舞台・同じカメラが続く行は1つの「ひと続き」として、カメラを最初から最後まで一方向に動かす（行ごとに戻さない）
const runOf=(i:number)=>{let a=i,b=i;const same=(x:number,y:number)=>LINES[x].st===LINES[y].st&&LINES[x].sh===LINES[y].sh;while(a>0&&same(a-1,i))a--;while(b+1<LINES.length&&same(b+1,i))b++;return [a,b];};

// ======================= 舞台とカメラ =======================
type Stage={kind:'dc'|'dio',id?:string,time:'morning'|'day'|'evening'|'night'};
export const STAGES:Record<string,Stage>={
  dcNight:{kind:'dc',time:'night'},dcMorn:{kind:'dc',time:'morning'},dcDay:{kind:'dc',time:'day'},dcEve:{kind:'dc',time:'evening'},
  hallNight:{kind:'dc',time:'day'},hallEve:{kind:'dc',time:'day'},
  campusNight:{kind:'dio',id:'campus',time:'night'},campusDay:{kind:'dio',id:'campus',time:'day'},
  labDay:{kind:'dio',id:'campus',time:'evening'},labNight:{kind:'dio',id:'campus',time:'night'},
  officeMorn:{kind:'dio',id:'office',time:'morning'},officeDay:{kind:'dio',id:'office',time:'day'},officeEve:{kind:'dio',id:'office',time:'evening'},officeNight:{kind:'dio',id:'office',time:'night'},
  resNight:{kind:'dio',id:'residential',time:'night'},resDay:{kind:'dio',id:'residential',time:'day'},resEve:{kind:'dio',id:'residential',time:'evening'},
  stationMorn:{kind:'dio',id:'station',time:'morning'},civicDay:{kind:'dio',id:'civic',time:'day'},futureMorn:{kind:'dio',id:'future',time:'morning'},
};
type Sh={cam:number[],cam2:number[],look:number[],fov:number};
const DC:Record<string,Sh>={
  wide:{cam:[8.2,4.2,9.2],cam2:[7.0,3.8,8.2],look:[-0.5,0.4,-1.5],fov:42},
  sky:{cam:[-0.5,0.42,4.7],cam2:[-0.4,0.5,4.1],look:[-2.6,2.5,0.4],fov:52},
  high:{cam:[-7.5,7.2,8.0],cam2:[-6.4,6.6,7.0],look:[0.5,0,-2.2],fov:40},
  road:{cam:[4.8,1.4,7.4],cam2:[3.9,1.35,6.9],look:[-2.5,0.4,1.6],fov:46},
  roof:{cam:[-6.6,2.0,-3.9],cam2:[-5.9,2.0,-4.2],look:[-2.6,1.05,-1.4],fov:46},
  // 中の機械の部屋（z=80）。通路の端から奥へ、ゆっくり進む
  hall:{cam:[-5.6,1.6,80.1],cam2:[-4.5,1.55,80.05],look:[0,1.15,80],fov:54},
  breaker:{cam:[-0.6,1.75,80.0],cam2:[0.3,1.7,80.0],look:[4.7,1.05,80],fov:46},
};
const OFFICE_EX:Record<string,Sh>={window:{cam:[-2.0,1.4,3.4],cam2:[-1.8,1.5,2.9],look:[1.8,1.8,-2.5],fov:46}};
const CAMPUS_EX:Record<string,Sh>={window:{cam:[-4.0,2.2,4.2],cam2:[-3.6,2.1,3.7],look:[-2.4,1.2,-5],fov:44},close:{cam:[1.5,1.7,2.5],cam2:[1.2,1.65,2.1],look:[-2.4,1.0,-4.5],fov:44}};
const HOME_EX:Record<string,Sh>={home:{cam:[-5.0,0.95,1.9],cam2:[-4.7,0.92,1.78],look:[-2.0,0.75,1.0],fov:44}};
// 舞台の名前つき視点（Dioramas の views）を使う。cam2 が無ければ、見る先へ8%寄る
const fromView=(v:any):Sh=>({cam:v.cam,cam2:v.cam2||mix(v.cam,v.look,0.08),look:v.look,fov:v.fov});
const ALIAS:Record<string,Record<string,string>>={campus:{street:'lawn'},civic:{window:'hospital'},station:{street:'plaza'},residential:{window:'street'},future:{street:'plaza'}};
const shotOf=(st:string,sh:string):Sh=>{const S0=STAGES[st];
  if(S0.kind==='dc'){if(st.startsWith('hall'))return sh==='breaker'?DC.breaker:DC.hall;return DC[sh]||DC.wide;}
  if(S0.id==='office'&&OFFICE_EX[sh])return OFFICE_EX[sh];
  if(S0.id==='residential'&&HOME_EX[sh])return HOME_EX[sh];
  if(S0.id==='campus'&&CAMPUS_EX[sh])return CAMPUS_EX[sh];
  const D=dioById(S0.id!);const name=(ALIAS[S0.id!]||{})[sh]||sh;return fromView(D.views[name]||D.views.wide);};
const DOOR=[-1.878,0,-3.897];
const HAYATO={top:'#4e6a8a',pants:'#3a4250',hairStyle:'short' as any,face:'flat' as any};

// ハヤトが出る場面（物語の行だけ）
const Hayato:React.FC<{line:Line,li:number,f:number}>=({line,li,f})=>{const s=f/FPS;if(!line.story)return null;const st=line.st,sh=line.sh,hr=line.hr??0;
  if(st.startsWith('hall')){if(hr>=21)return <Person2 at={[3.6,0,80.0]} rotY={Math.PI/2} s={1} t={s} pose={hr>=21&&line.text.includes('下ろし')?'none':'point'} {...HAYATO}/>;
    return <Person2 at={[-1.2,0,80.0]} rotY={-Math.PI/2-0.35} s={1} t={s} pose="clipboard" {...HAYATO}/>;}
  if(st.startsWith('dc')&&(sh==='road'||sh==='wide'))return <Person2 at={[1.6,0,4.6]} rotY={-0.9} s={1} t={s} pose={hr===3?'sip':'clipboard'} {...HAYATO}/>;
  if(st==='resNight'||st==='resEve'){if(sh!=='home')return null;return <Person2 at={[-3.0,0,1.25]} rotY={-Math.PI/2+0.35} s={0.8} t={s} pose="phoneCall" {...HAYATO}/>;}
  return null;};

const Extras:React.FC<{st:string,line:Line,li:number,f:number}>=({st,line,li,f})=>{const S0=STAGES[st];const s=f/FPS;
  return <group>
    <Hayato line={line} li={li} f={f}/>
    {st.startsWith('hall')&&<group>
      {/* 通路の突き当たりの壁と主電源のブレーカー */}
      {/* 部屋の壁と天井（外が見えないように閉じる） */}
      <mesh position={[4.8,1.75,80]}><boxGeometry args={[0.1,3.5,5.8]}/><meshStandardMaterial color="#c9ced6" roughness={0.9}/></mesh>
      <mesh position={[-7.3,1.75,80]}><boxGeometry args={[0.1,3.5,5.8]}/><meshStandardMaterial color="#c9ced6" roughness={0.9}/></mesh>
      <mesh position={[-1.25,1.75,77.15]}><boxGeometry args={[12.2,3.5,0.1]}/><meshStandardMaterial color="#d4d8de" roughness={0.9}/></mesh>
      <mesh position={[-1.25,1.75,82.85]}><boxGeometry args={[12.2,3.5,0.1]}/><meshStandardMaterial color="#d4d8de" roughness={0.9}/></mesh>
      <mesh position={[-1.25,3.5,80]}><boxGeometry args={[12.2,0.1,5.8]}/><meshStandardMaterial color="#e6e8ec" roughness={0.9}/></mesh>
      <group ref={(g:any)=>{g&&g.traverse((o:any)=>{o.userData.allowSink=true;});}} position={[4.72,1.3,80]} rotation={[0,-Math.PI/2,0]}>{/* 赤ランプが盤面に少し埋まる作り（わざと） */}<Breaker p={[0,0,0]} s={0.42} ang={0}/></group>
      <group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[0.2,2.75,80]} s={0.22} power={0.55} rings={true}/></group>
    </group>}
    {S0.kind==='dc'&&!st.startsWith('hall')&&<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[-0.1,2.3,-1.6]} s={0.32} power={0.6} rings={true}/></group>}
    {S0.id==='office'&&<group userData={{float:true,lintSkip:true}}>{[0,1,2].map(k=><NetBall key={k} f={f+k*23} p={[0.2+k*0.9,1.6+0.3*k+0.06*Math.sin(s+k),-1.6-k*0.6]} s={0.12} power={0.6} rings={false}/>)}</group>}
    {S0.id==='campus'&&<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[-1.1,2.7,-4.0]} s={0.2} power={0.6} rings={false}/></group>}
    {S0.id==='residential'&&<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[1.5,2.6,-6]} s={0.16} power={0.55} rings={false}/></group>}
  </group>;};

// 1カット4〜8秒（Gemini 12/15）：同じ舞台が続くときは、約6.5秒ごとに別の角度へスパッと切り替える。1カットの中は1方向だけ動く
const CUT=6.5*FPS;
const cutOf=(f:number,a:number,b:number)=>{const n=Math.max(1,Math.round((b-a)/CUT));const L=(b-a)/n;const seg=Math.min(n-1,Math.floor((f-a)/L));return {seg,k:ez(f,a+seg*L,a+(seg+1)*L+6)};};
const DC_ORDER=['wide','road','high','sky','roof'];
const Scene3D:React.FC<{f:number}>=({f})=>{const li=lineIdx(f);const line=LINES[li];const [ra,rb]=runOf(li);
  const a=S(ra),b=rb+1<LN.length?S(rb+1):EP_DUR;const lk=ez(f,a,b);const {seg,k}=cutOf(f,a,b);
  if(line.st.startsWith('set:')){const [,id,variant]=line.st.split(':');const SE=SETS[id];const sh=SE.shots[(ra+seg)%SE.shots.length];
    const C=SE.C;return <DioStage time={SE.time} cam={mix(sh.cam,sh.cam2,k)} look={sh.look} fov={sh.fov} tag={'舞台 '+id} ground={SE.ground} lights={[]}>
      <C f={f} k={k} lk={lk} line={line} variant={variant}/></DioStage>;}
  const st=STAGES[line.st];
  let shName=line.sh;
  if(seg>0){if(st.kind==='dc'&&!line.st.startsWith('hall')){const i0=Math.max(0,DC_ORDER.indexOf(line.sh));shName=DC_ORDER[(i0+seg)%DC_ORDER.length];}
    else if(st.kind==='dio'){const D=dioById(st.id!);const names=Object.keys(D.views);const i0=Math.max(0,names.indexOf((ALIAS[st.id!]||{})[line.sh]||line.sh));shName=names[(i0+seg)%names.length];}}
  const sh=shotOf(line.st,shName);const cam=mix(sh.cam,sh.cam2,k),look=sh.look,fov=sh.fov;
  if(st.kind==='dc'){const T0=TIME_LOOK[st.time];const glow=st.time==='night'?0.9:st.time==='evening'?0.5:0;
    return <DioStage time={st.time} cam={cam} look={look} fov={fov} tag={'AIの工場 '+st.time} ground="#a9b98c" lights={[]}>
      <DcCampus c={{f,s:f/30+3,time:st.time,weather:'clear',glow,lamp:!!T0.lamp}} smoke={0}/><Extras st={line.st} line={{...line,sh:shName}} li={li} f={f}/></DioStage>;}
  return <Diorama id={st.id!} era="now" time={st.time} cam={cam} look={look} fov={fov}><Extras st={line.st} line={{...line,sh:shName}} li={li} f={f}/></Diorama>;};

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
  return <div style={{position:'absolute',right:280,top:120,width:780,opacity:a,transform:`translateX(${(1-a)*30}px)`,...glassBox,padding:'26px 34px'}}>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,lineHeight:1.35}}>{o.label}</div>
    <div style={{fontSize:150,fontWeight:900,lineHeight:1.05,color:String(o.v).startsWith('−')?RED:NAVY,marginTop:6,whiteSpace:'nowrap'}}>{shown}<span style={{fontSize:80}}>{o.unit||''}</span></div>
    {o.sub&&<div style={{fontSize:40,fontWeight:900,color:RED,marginTop:4}}>{o.sub}</div>}
  </div>;};
const Fact:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);
  return <div style={{position:'absolute',right:280,top:110,width:860,opacity:a,transform:`translateY(${(1-a)*24}px)`,...glassBox,border:`5px solid ${TEAL}`,padding:'22px 32px'}}>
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
  return <div style={{position:'absolute',right:280,top:120,width:900,opacity:a,...glassBox,padding:'24px 32px'}}>
    <div style={{fontSize:34,fontWeight:900,color:NAVY,lineHeight:1.3}}>{o.title}</div>
    {o.rows.map((r:any,i:number)=>{const g=ez(t,2+i*8,18+i*8);return <div key={i} style={{marginTop:18}}>
      <div style={{fontSize:28,fontWeight:800,color:SUBC}}>{r[0]}</div>
      <div style={{display:'flex',alignItems:'center',gap:16,marginTop:6}}>
        <div style={{height:54,width:Math.max(10,620*r[1]/mx*g),background:i===o.rows.length-1?RED:'#7f93b5',borderRadius:8}}/>
        <div style={{fontSize:44,fontWeight:900,color:i===o.rows.length-1?RED:NAVY,opacity:io(t-20-i*14,8),whiteSpace:'nowrap'}}>{r[2]}</div></div></div>;})}
  </div>;};
const List:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const many=o.items.length>4;
  return <div style={{position:'absolute',right:280,top:110,width:many?820:900,opacity:a,...glassBox,padding:'22px 30px'}}>
    <div style={{fontSize:38,fontWeight:900,color:NAVY}}>{o.title}</div>
    <div style={{display:'grid',gridTemplateColumns:many?'1fr 1fr 1fr':'1fr',gap:many?10:14,marginTop:14}}>
      {o.items.map((x:string,i:number)=>{const b=io(t-6-i*(many?5:10),8);const hot=o.hi===i+1;
        return <div key={i} style={{opacity:b,transform:`translateY(${(1-b)*12}px)`,background:hot?RED:many?'#eef1f6':'transparent',color:hot?'#fff':INK,borderRadius:10,padding:many?'10px 12px':'4px 0',fontSize:many?30:42,fontWeight:900,lineHeight:1.3}}>
          {many&&<span style={{color:hot?'#fff':TEAL}}>{'①②③④⑤⑥⑦⑧⑨'[i]} </span>}{!many&&<span style={{color:TEAL}}>● </span>}{x}</div>;})}
    </div></div>;};
const Pred:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const meta=o.kind==='meta';const c=meta?'#e08a2e':'#7a5cc7';
  return <div style={{position:'absolute',right:280,top:120,width:860,opacity:a,transform:`translateY(${(1-a)*24}px)`,...glassBox,border:`5px solid ${c}`,padding:'22px 32px'}}>
    <div style={{display:'flex',gap:14,alignItems:'center'}}><span style={{background:c,color:'#fff',fontWeight:900,fontSize:26,padding:'3px 14px',borderRadius:8}}>{meta?'見立て':'予測'}</span><span style={{fontSize:30,fontWeight:900,color:SUBC}}>{o.when}</span></div>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:10}}>{o.who}</div>
    <div style={{fontSize:58,fontWeight:900,lineHeight:1.22,marginTop:6}}>{o.v}</div>
    {o.sub&&<div style={{fontSize:32,fontWeight:800,color:SUBC,marginTop:10}}>{o.sub}</div>}
  </div>;};
const Overlay:React.FC<{o:Ov,t:number}>=({o,t})=>{switch(o.k){
  case 'big':return <Big o={o} t={t}/>;case 'num':return <Num o={o} t={t}/>;case 'fact':return <Fact o={o} t={t}/>;
  case 'board':return <Board o={o} t={t}/>;case 'bars':return <Bars o={o} t={t}/>;case 'list':return <List o={o} t={t}/>;
  case 'pred':return <Pred o={o} t={t}/>;default:return null;}};


// ======================= 字幕 =======================
const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>26&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);});return out;};
const subAt=(f:number)=>{const s=f/FPS;for(let i=0;i<LN.length;i++){const l=LN[i];if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(LINES[i].text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;
  for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d+0.05)return c;t+=d;}return cs[cs.length-1];}}return '';};


// ======================= 定点：右上の「24時間の時計」 =======================
// 針＝物語の時刻（hr）。12の目盛り＝12の記録（出たものは赤）。いまの記録は金色で少し大きく
const Clock24:React.FC<{hr:number,recs:number,now:number,t:number}>=({hr,recs,now,t})=>{const R=92,cx=110,cy=110;const ang=(hr%12)/12*Math.PI*2-Math.PI/2;
  const lab=hr>=24?'24時間後':hr===0?'午前0時':hr<12?`午前${hr}時`:hr===12?'正午':`午後${hr-12}時`;
  return <div style={{position:'absolute',right:28,top:20,width:220,background:'rgba(255,253,246,.94)',borderRadius:16,border:`3px solid ${NAVY}`,padding:'8px 0 6px',fontFamily:SANS,boxShadow:'0 8px 22px rgba(0,0,0,.25)',opacity:io(t,10)}}>
  <svg width={220} height={220} viewBox="0 0 220 220" style={{display:'block'}}>
    <circle cx={cx} cy={cy} r={R+6} fill="#fffdf6" stroke={NAVY} strokeWidth={4}/>
    {Array.from({length:12},(_,i)=>{const a=(i+1)/12*Math.PI*2-Math.PI/2;const x=cx+Math.cos(a)*R*0.8,y=cy+Math.sin(a)*R*0.8;const on=i<recs;const cur=i+1===now;
      return <g key={i}><circle cx={x} cy={y} r={cur?17:14} fill={cur?GOLD:on?RED:'#e3e6ee'}/><text x={x} y={y+6} textAnchor="middle" fontSize={cur?18:16} fontWeight={900} fill={cur?INK:on?'#fff':'#9aa1b0'}>{i+1}</text></g>;})}
    <line x1={cx} y1={cy} x2={cx+Math.cos(ang)*R*0.52} y2={cy+Math.sin(ang)*R*0.52} stroke={NAVY} strokeWidth={8} strokeLinecap="round"/>
    <circle cx={cx} cy={cy} r={7} fill={NAVY}/>
  </svg>
  <div style={{textAlign:'center',fontSize:24,fontWeight:900,color:NAVY,marginTop:-2}}>{lab}</div>
  <div style={{textAlign:'center',fontSize:16,fontWeight:800,color:SUBC}}>記録 {recs} / 12</div>
</div>;};

// 左下の札：物語／記録／予測／見立て
const KIND_L:Record<string,[string,string]>={story:['物語（作り話）','#5a6270'],fact:['記録（実際にあったこと）',TEAL],pred:['予測',' #7a5cc7'.trim()],meta:['この動画の見立て','#e08a2e']};
const KindTag:React.FC<{kind:string,src?:string,t:number}>=({kind,src,t})=>{const L=KIND_L[kind];
  return <div style={{position:'absolute',left:110,right:110,bottom:158,display:'flex',justifyContent:'center',opacity:io(t,8),fontFamily:SANS}}>
    <div style={{display:'flex',alignItems:'center',gap:12,background:'rgba(255,253,246,.98)',borderRadius:8,padding:'5px 16px 5px 5px',maxWidth:'100%',boxShadow:'0 3px 10px rgba(0,0,0,.28)'}}>
      <span style={{background:L[1],color:'#fff',fontWeight:900,fontSize:24,padding:'4px 12px',borderRadius:4,whiteSpace:'nowrap'}}>{L[0]}</span>
      {src&&<span style={{fontSize:22,fontWeight:700,color:INK,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>出典：{src}</span>}
    </div></div>;};
const kindOf=(l:Line):{kind:string,src?:string}|null=>{const o:any=l.ov;
  if(l.story)return {kind:'story'};
  if(o.k==='pred')return {kind:o.kind==='meta'?'meta':'pred',src:o.who};
  if(o.src&&o.src!=='物語')return {kind:o.kind||'fact',src:o.src};
  if(o.k==='fact')return {kind:'fact',src:o.org};
  return null;};

// 音：声＋BGM＋効果音。BGMは声より25dB以上小さく（3秒の短期ラウドネスで全行の最小差を測って決めた、12/14）。
// BGM（12/15〜）：Sunoで作った打楽器なしの曲 suno01（6分46秒、曲ファイルはどのrepoにも入れない＝public/bgm/suno01.wav を手で置く）。
// 曲の長さごとに並べ、継ぎ目は2秒のクロスフェード。音量は声との最小差25dB以上（3秒の短期ラウドネスで全行を測って決めた）。
const BGM_HEAD=0.045,BGM_BODY=0.035,SUNO_SEC=403.9,XF=60;
const SunoBgm:React.FC=()=>{const seg=Math.floor(SUNO_SEC*FPS);const n=Math.ceil(EP_DUR/seg);const tot=EP_DUR/FPS;
  return <>{Array.from({length:n},(_,k)=><Sequence key={'sb'+k} from={k*seg} durationInFrames={Math.min(seg+XF,EP_DUR-k*seg)} layout="none">
    <Audio src={staticFile('bgm/suno01.wav')} volume={(fr:number)=>{const t=(fr+k*seg)/FPS;const base=t<30?BGM_HEAD:t<32?BGM_HEAD-(t-30)/2*(BGM_HEAD-BGM_BODY):BGM_BODY;
      const fin=k>0?Math.min(1,fr/XF):1;const fout=fr>seg?Math.max(0,(seg+XF-fr)/XF):1;const tail=Math.min(1,Math.max(0,(tot-t)/2.5));return base*fin*fout*tail;}}/>
  </Sequence>)}</>;};
const Sound:React.FC=()=><>
    {LN.map((l,i)=><Sequence key={i} from={S(i)} durationInFrames={Math.ceil(l.dur*FPS)+8}><Audio src={staticFile(`z01L/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <SunoBgm/>
    {LINES.map((l,i)=>l.sfx?<KeyDataSfx key={'x'+i} at={S(i)+6} kind={l.sfx}/>:null)}
  </>;
export const Ep01LAudio:React.FC=()=><AbsoluteFill><Sound/></AbsoluteFill>;
export const Ep01L:React.FC=()=>{const f=useCurrentFrame();const li=lineIdx(f);const line=LINES[li];const t=f-S(li);const ch=chapterOf(li);
  const board=line.ov.k==='board';const sub=subAt(f);const kd=kindOf(line);
  let recs=0;for(let i=0;i<=li;i++)recs=Math.max(recs,LINES[i].rec??0);
  const iClk=LINES.findIndex(l=>l.text.startsWith('右上の時計'));const showClock=li>=iClk;
  return <AbsoluteFill style={{background:'#cfd8e3'}}>
    <Sound/>
    {!(board&&t>12)&&<AbsoluteFill><Scene3D f={f}/></AbsoluteFill>}
    <TextRoot>
      {line.ov.k!=='none'&&<Overlay key={li} o={line.ov} t={t-4}/>}
      {!board&&showClock&&<Clock24 hr={line.hr??0} recs={recs} now={line.rec??0} t={f-S(iClk)}/>}
      {!board&&ch>0&&f-chStart(li)<150&&<DateTag date={CH_NAMES[ch]} sub={ch===11?'':'物語と、記録と、予測'}/>}
      {kd&&!board&&<KindTag kind={kd.kind} src={kd.src} t={t+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const Ep01LBg:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill><Scene3D f={f}/></AbsoluteFill>;};
export const RootEp01L=()=><>
  <Composition id="Ep01LBg" component={Ep01LBg} durationInFrames={EP_DUR} fps={FPS} width={1920} height={1080}/>
  <Composition id="Ep01LAudio" component={Ep01LAudio} durationInFrames={EP_DUR} fps={FPS} width={320} height={180}/>
  <Composition id="Ep01L" component={Ep01L} durationInFrames={EP_DUR} fps={FPS} width={1920} height={1080}/>
  <Composition id="Ep01LProto" component={Ep01L} durationInFrames={Math.min(EP_DUR,Math.round(62*FPS))} fps={FPS} width={1920} height={1080}/>
</>;
