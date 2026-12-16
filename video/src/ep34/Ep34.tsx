// ep34：来年、あなたのパソコンはAIのほうが上手に使う。ep31/32 の「型」（lines.ts＋timeline.json だけで全編を組む）。
// 調子：朝の光が入る明るい机とオフィスの柔らかいジオラマ風3D＋淡い2Dの札。音は打楽器のない静かな曲1本、効果音は紙とマリンバの2種類を大事な6か所だけ。
// 舞台：あなたの机（部屋・朝/昼/夕/夜）＋オフィス街・住宅街・未来都市のジオラマ。定点：右上「あなたの1日8時間」。AIは NetBall（AiNet2）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps,interpolate,Easing} from 'remotion';
import T from './timeline.json';
import {LINES,CH_NAMES,DATES,Line,Ov} from './lines';
import * as THREE from 'three';
import {Diorama,DIORAMAS} from '../dio/Dioramas';
import {DioStage} from '../dio/DioStage';
import {TIME_LOOK} from '../SkyKit';
import {Person2} from '../Person2';
import {NetBall} from '../hyb/World3D';
import {DesktopPC} from '../InfraKit';
import {RoomShell,Window,Desk,OfficeChair,Bookshelf,PaperStack,Mug,Plant,WallClock,Envelope,DESK_TOP} from '../RoomKit';
import {Sub,DateTag} from '../FactKit';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
const TL:any=T;
export const EP34_DUR=Math.ceil((TL.total+2.2)*FPS);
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
type Stage={kind:'desk'|'dio',id?:string,time:'morning'|'day'|'evening'|'night',era?:'now'|'near'};
export const STAGES:Record<string,Stage>={
  deskMorn:{kind:'desk',time:'morning'},deskDay:{kind:'desk',time:'day'},deskEve:{kind:'desk',time:'evening'},deskNight:{kind:'desk',time:'night'},
  officeDay:{kind:'dio',id:'office',time:'day',era:'now'},officeNight:{kind:'dio',id:'office',time:'night',era:'now'},officeEve:{kind:'dio',id:'office',time:'evening',era:'now'},
  resEve:{kind:'dio',id:'residential',time:'evening',era:'now'},
  campusNight:{kind:'dio',id:'campus',time:'night',era:'now'},campusDay:{kind:'dio',id:'campus',time:'day',era:'now'},stationMorn:{kind:'dio',id:'station',time:'morning',era:'now'},shopMorn:{kind:'dio',id:'shopstreet',time:'morning',era:'now'},civicDay:{kind:'dio',id:'civic',time:'day',era:'now'},
  futureMorn:{kind:'dio',id:'future',time:'morning',era:'now'},
};
type Sh={cam:number[],cam2:number[],look:number[],fov:number};
// あなたの机：机 z=-1.5、人 z=-0.95、見えない2台目の画面は机の右上
const SCR=[0.98,1.28,-1.62];
const DESK:Record<string,Sh>={
  wide:{cam:[2.3,1.85,2.0],cam2:[2.0,1.75,1.7],look:[0.1,0.95,-1.4],fov:44},
  desk:{cam:[1.35,1.5,-0.45],cam2:[1.25,1.46,-0.6],look:[-0.05,0.95,-1.55],fov:42},
  screen:{cam:[1.95,1.6,0.25],cam2:[1.8,1.56,0.05],look:[0.75,1.2,-1.6],fov:36},
  side:{cam:[-2.3,1.35,-0.3],cam2:[-2.1,1.32,-0.45],look:[0.2,1.0,-1.45],fov:42},
  high:{cam:[1.9,2.45,1.0],cam2:[1.7,2.4,0.8],look:[0.1,0.8,-1.3],fov:44},
  // AIの画面を正面から大きく：AIが画面を動かす様子そのものを主役にする
  mon:{cam:[0.70,1.33,-0.50],cam2:[0.74,1.31,-0.68],look:[0.98,1.27,-1.62],fov:38},
};
const OFFICE:Record<string,Sh>={
  wide:{cam:[-5.2,7.4,8.6],cam2:[-4.6,7.0,8.0],look:[0.5,0.6,-1],fov:42},
  street:{cam:[-1.2,0.78,1.95],cam2:[-1.0,0.8,1.65],look:[1.5,0.9,-1.5],fov:48},
  window:{cam:[-2.0,1.4,3.4],cam2:[-1.8,1.5,3.0],look:[1.8,1.8,-2.5],fov:46},
};
const HOME:Record<string,Sh>={
  wide:{cam:[-6.0,4.6,7.5],cam2:[-5.2,4.3,7.0],look:[-1,0.4,-2.5],fov:44},
  street:{cam:[4.5,2.6,4.0],cam2:[4.0,2.5,3.6],look:[-1.5,0.3,-3.0],fov:44},
  home:{cam:[-0.3,1.35,-1.5],cam2:[-0.5,1.25,-1.8],look:[-1.95,0.55,-3.7],fov:40},
};
const FUTURE:Record<string,Sh>={
  wide:{cam:[4.2,3.1,10.8],cam2:[3.6,3.0,10.0],look:[0,2.1,-3.5],fov:50},
  plaza:{cam:[0.6,1.6,3.6],cam2:[0.3,1.6,3.2],look:[-0.4,2.2,-1.5],fov:52},
  sky:{cam:[3.2,1.2,2.4],cam2:[3.0,1.3,2.2],look:[-1.5,5.0,-9],fov:56},
};
// ほかのジオラマは各舞台の決まった視点を使い、少しだけ寄る（2026-12-17 KOH「前半で同じ3Dシーンを使い回しすぎ」）
const dioShots=(id:string):Record<string,Sh>=>{const d=DIORAMAS.find(x=>x.id===id) as any;const o:Record<string,Sh>={};for(const [k,v] of Object.entries<any>(d?.views||{})){const c2=v.cam.map((x:number,i:number)=>x+(v.look[i]-x)*0.07);o[k]={cam:v.cam,cam2:c2,look:v.look,fov:v.fov};}return o;};
const shotOf=(st:string,sh:string):Sh=>{const S0=STAGES[st];const tb=S0.kind==='desk'?DESK:S0.id==='office'?OFFICE:S0.id==='residential'?HOME:S0.id==='future'?FUTURE:dioShots(S0.id!);return tb[sh]||Object.values(tb)[0];};

// 見えない2台目の画面：AIだけが使う画面。四角いウィンドウが開いては閉じ、カーソル（AIの球）が動く
const uiTex=(()=>{let t:THREE.CanvasTexture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=512;c.height=320;const g=c.getContext('2d')!;
  g.fillStyle='#eaf4fb';g.fillRect(0,0,512,320);g.fillStyle='#bcd6ea';g.fillRect(0,0,512,26);
  [[20,44,220,120],[260,44,232,70],[260,126,232,170],[20,176,220,120]].forEach(([x,y,w,h])=>{g.fillStyle='#ffffff';g.fillRect(x,y,w,h);g.fillStyle='#cfe1ee';g.fillRect(x,y,w,14);
    g.fillStyle='#d9e6ef';for(let k=0;k<Math.floor((h-24)/16);k++)g.fillRect(x+10,y+22+k*16,w-30-((k*37)%60),7);});
  t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();
const GhostScreen:React.FC<{f:number,o:number,fast:boolean}>=({f,o,fast})=>{const s=f/FPS;const sp=fast?2.4:0.55;
  const path=[[-0.28,0.12],[0.2,0.13],[0.22,-0.05],[-0.2,-0.1],[0.05,0.02]];const u=(s*sp)%path.length;const i=Math.floor(u),k=u-i;const p0=path[i],p1=path[(i+1)%path.length];
  const e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;const cx=p0[0]+(p1[0]-p0[0])*e,cy=p0[1]+(p1[1]-p0[1])*e;const click=Math.max(0,1-Math.abs(k-0.98)*12);
  return <group position={SCR as any} rotation={[0,-0.32,0]} userData={{float:true,lintSkip:true}}>
    <mesh userData={{lintSkip:true}}><planeGeometry args={[0.82,0.52]}/><meshBasicMaterial map={uiTex()} transparent opacity={0.78*o} toneMapped={false} depthWrite={false}/></mesh>
    <mesh position={[0,0,-0.004]} userData={{lintSkip:true}}><planeGeometry args={[0.86,0.56]}/><meshBasicMaterial color="#7fc4f0" transparent opacity={0.35*o} toneMapped={false} depthWrite={false}/></mesh>
    {o>0.05&&<NetBall f={f} p={[cx,cy,0.03]} s={0.022+0.006*click} power={0.8} rings={false}/>}
    {/* AIが開いては閉じる小さな窓と、入力されていく行：画面が「勝手に、速く」動いているのが一目でわかるように */}
    {o>0.05&&[0,1,2].map(q=>{const per=fast?1.6:4.2;const u=((s+q*per/3)%per)/per;const sc=u<0.12?u/0.12:u>0.85?Math.max(0,(1-u)/0.15):1;
      const px=[-0.2,0.16,-0.04][q],py=[0.08,-0.04,-0.14][q];
      return <group key={q} position={[px,py,0.012+q*0.004]} scale={[sc,sc,1]}>
        <mesh userData={{lintSkip:true}}><planeGeometry args={[0.3,0.17]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.95*o} toneMapped={false} depthWrite={false}/></mesh>
        <mesh position={[0,0.072,0.001]} userData={{lintSkip:true}}><planeGeometry args={[0.3,0.026]}/><meshBasicMaterial color={['#7fb6e0','#8fd0a8','#f2c14e'][q]} transparent opacity={0.95*o} toneMapped={false} depthWrite={false}/></mesh>
        {[0,1,2,3].map(r=>{const w=0.24*Math.min(1,Math.max(0,(u-0.12-r*0.12)/0.12));return <mesh key={r} position={[-0.12+w/2,0.03-r*0.034,0.001]} userData={{lintSkip:true}}><planeGeometry args={[Math.max(0.001,w),0.012]}/><meshBasicMaterial color="#9fb4c6" transparent opacity={0.9*o} toneMapped={false} depthWrite={false}/></mesh>;})}
      </group>;})}
  </group>;};

const DeskRoom:React.FC<{f:number,line:Line,time:string}>=({f,line,time})=>{const s=f/FPS;const ai=line.ai??0;const lit=time==='night'||time==='evening';
  return <group>
    <RoomShell w={6} d={5} h={2.7} open={['front','right']} wall="#f1ebe1"/>
    <Window at={[-1.3,0,-2.5]} w={1.7} h={1.25} sill={0.9}/>
    <WallClock at={[0.6,2.05,-2.5]} hour={time==='morning'?8.6:time==='day'?13.2:time==='evening'?17.4:22.1}/>
    <Bookshelf at={[-2.4,0,-2.2]} w={1.0} n={4} seed={3}/>
    <Plant at={[-1.9,0,-0.3]} s={1.3}/>
    <Desk at={[0,0,-1.5]} w={1.5} d={0.75}/>
    <DesktopPC at={[-0.15,DESK_TOP,-1.62]} on={1}/>
    <Mug at={[0.45,DESK_TOP,-1.3]}/>
    <PaperStack at={[-0.55,DESK_TOP,-1.35]} rotY={0.15} n={line.story?20:8} hl={-1}/>
    {(line as any).trap&&<Envelope at={[0.3,DESK_TOP,-1.55]} rotY={-0.3} open={0.6} color="#f2c4b8"/>}
    <OfficeChair at={[-0.12,0,-0.82]} rotY={Math.PI}/>
    <Person2 at={[-0.12,0.02,-0.86]} rotY={Math.PI} s={2.6} sit={0.46} t={s} pose={line.story&&ai>0.5?'sip':'typing'} hairStyle={line.story?'bob':'short'} top={line.story?'#e9a07a':'#7a8aa0'}/>
    {ai>0.02&&<GhostScreen f={f} o={ai} fast={STAGES[line.st].time!=='night'}/>}
    {(line.minis??0)>0&&<group userData={{float:true,lintSkip:true}}>{Array.from({length:line.minis!},(_,k)=><NetBall key={k} f={f+k*17} p={[0.55+k*0.42,1.86+0.03*Math.sin(s*1.3+k),-2.05]} s={0.07} power={0.7} rings={false}/>)}</group>}
    {lit&&<pointLight position={[0.6,1.4,-1.3]} intensity={0.6} distance={3} color="#ffd9a8"/>}
  </group>;};

const Scene3D:React.FC<{f:number}>=({f})=>{const li=lineIdx(f);const line=LINES[li];
  const a=S(li),b=li+1<LN.length?S(li+1):EP34_DUR;let k=ez(f,a,b+10);if(line.flip)k=Math.floor(k*6)/6; // 2024年はパラパラ漫画のように止まりながら動く
  const sh=shotOf(line.st,line.sh);let cam=mix(sh.cam,sh.cam2,k),look=sh.look,fov=sh.fov;
  if(li>0&&LINES[li-1].st===line.st&&LINES[li-1].sh!==line.sh&&!line.flip){const p=shotOf(line.st,LINES[li-1].sh);const m=ez(f,a-4,a+32);cam=mix(p.cam2,cam,m);look=mix(p.look,look,m);fov=p.fov+(fov-p.fov)*m;}
  const st=STAGES[line.st];
  if(st.kind==='desk')return <DioStage time={st.time} cam={cam} look={look} fov={fov} tag={'机 '+st.time} ground="#cdbb9e" lights={[]}><DeskRoom f={f} line={line} time={st.time}/></DioStage>;
  const ex=st.id==='office'?<group userData={{float:true,lintSkip:true}}>{[0,1,2].map(q=><NetBall key={q} f={f+q*23} p={[0.2+q*0.9,1.6+0.3*q+0.06*Math.sin(f/30+q),-1.6-q*0.6]} s={0.12} power={0.7} rings={false}/>)}</group>
    :st.id==='future'?<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[0,3.2,-3]} s={0.3} power={0.7} rings={true}/></group>
    :<group userData={{float:true,lintSkip:true}}><NetBall f={f} p={[1.5,2.6,-6]} s={0.16} power={0.6} rings={false}/></group>;
  return <Diorama id={st.id!} era={st.era} time={st.time} cam={cam} look={look} fov={fov}>{ex}{st.id==='residential'&&line.sh==='home'&&<Person2 at={[-1.93,0,-3.6]} rotY={0.35} s={0.8} t={f/30} pose="phone" face="flat" hairStyle="short" top="#7a8aa0"/>}</Diorama>;};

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
  return <div style={{position:'absolute',right:80,top:155,width:780,opacity:a,transform:`translateX(${(1-a)*30}px)`,...glassBox,padding:'26px 34px'}}>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,lineHeight:1.35,whiteSpace:'pre-line'}}>{o.label}</div>
    <div style={{fontSize:150,fontWeight:900,lineHeight:1.05,color:String(o.v).startsWith('−')?RED:NAVY,marginTop:6,whiteSpace:'nowrap'}}>{shown}<span style={{fontSize:80}}>{o.unit||''}</span></div>
    {o.sub&&<div style={{fontSize:40,fontWeight:900,color:RED,marginTop:4}}>{o.sub}</div>}
  </div>;};
const Fact:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);
  return <div style={{position:'absolute',right:80,top:150,width:860,opacity:a,transform:`translateY(${(1-a)*24}px)`,...glassBox,border:`5px solid ${TEAL}`,padding:'22px 32px'}}>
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
  return <div style={{position:'absolute',right:80,top:155,width:900,opacity:a,...glassBox,padding:'24px 32px'}}>
    <div style={{fontSize:34,fontWeight:900,color:NAVY,lineHeight:1.3}}>{o.title}</div>
    {o.rows.map((r:any,i:number)=>{const g=ez(t,8+i*14,40+i*14);return <div key={i} style={{marginTop:18}}>
      <div style={{fontSize:28,fontWeight:800,color:SUBC}}>{r[0]}</div>
      <div style={{display:'flex',alignItems:'center',gap:16,marginTop:6}}>
        <div style={{height:54,width:Math.max(10,620*r[1]/mx*g),background:i===o.rows.length-1?RED:'#7f93b5',borderRadius:8}}/>
        <div style={{fontSize:44,fontWeight:900,color:i===o.rows.length-1?RED:NAVY,opacity:io(t-20-i*14,8),whiteSpace:'nowrap'}}>{r[2]}</div></div></div>;})}
  </div>;};
const List:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const many=o.items.length>4;
  return <div style={{position:'absolute',right:80,top:150,width:many?820:900,opacity:a,...glassBox,padding:'22px 30px'}}>
    <div style={{fontSize:38,fontWeight:900,color:NAVY}}>{o.title}</div>
    <div style={{display:'grid',gridTemplateColumns:many?'1fr 1fr 1fr':'1fr',gap:many?10:14,marginTop:14}}>
      {o.items.map((x:string,i:number)=>{const b=io(t-6-i*(many?5:10),8);const hot=o.hi===i+1;
        return <div key={i} style={{opacity:b,transform:`translateY(${(1-b)*12}px)`,background:hot?RED:many?'#eef1f6':'transparent',color:hot?'#fff':INK,borderRadius:10,padding:many?'10px 12px':'4px 0',fontSize:many?30:42,fontWeight:900,lineHeight:1.3}}>
          {many&&<span style={{color:hot?'#fff':TEAL}}>{'①②③④⑤⑥⑦⑧⑨'[i]} </span>}{!many&&<span style={{color:hot?'#fff':TEAL}}>● </span>}{x}</div>;})}
    </div></div>;};
const Pred:React.FC<{o:any,t:number}>=({o,t})=>{const a=io(t,10);const meta=o.kind==='meta';const c=meta?'#b5600f':'#7a5cc7';
  return <div style={{position:'absolute',right:80,top:155,width:860,opacity:a,transform:`translateY(${(1-a)*24}px)`,...glassBox,border:`5px solid ${c}`,padding:'22px 32px'}}>
    <div style={{display:'flex',gap:14,alignItems:'center'}}><span style={{background:c,color:'#fff',fontWeight:900,fontSize:26,padding:'3px 14px',borderRadius:8}}>{meta?'見立て':'予測'}</span><span style={{fontSize:30,fontWeight:900,color:SUBC}}>{o.when}</span></div>
    <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:10}}>{o.who}</div>
    <div style={{fontSize:58,fontWeight:900,lineHeight:1.22,marginTop:6}}>{o.v}</div>
    {o.sub&&<div style={{fontSize:32,fontWeight:800,color:SUBC,marginTop:10}}>{o.sub}</div>}
  </div>;};
const Overlay:React.FC<{o:Ov,t:number}>=({o,t})=>{switch(o.k){
  case 'big':return <Big o={o} t={t}/>;case 'num':return <Num o={o} t={t}/>;case 'fact':return <Fact o={o} t={t}/>;
  case 'board':return <Board o={o} t={t}/>;case 'bars':return <Bars o={o} t={t}/>;case 'list':return <List o={o} t={t}/>;
  case 'pred':return <Pred o={o} t={t}/>;default:return null;}};


// ======================= 定点：右上「あなたの1日8時間」 =======================
const Meter:React.FC<{h:number,label:string,t:number,tr:number}>=({h,label,t,tr})=>{const show=Math.min(8,h);
  return <div style={{position:'absolute',right:30,top:22,width:360,background:'rgba(255,253,246,.94)',borderRadius:12,border:`3px solid ${NAVY}`,padding:'8px 12px',fontFamily:SANS,boxShadow:'0 8px 22px rgba(0,0,0,.2)',opacity:io(t,10)}}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}><span style={{fontSize:22,fontWeight:900,color:NAVY}}>あなたの1日8時間</span><span style={{fontSize:16,fontWeight:800,color:label==='いま'?SUBC:'#a85a10'}}>{label}</span></div>
  <div style={{display:'flex',gap:3,marginTop:6}}>{Array.from({length:8},(_,i)=>{const fill=Math.max(0,Math.min(1,show-i));return <div key={i} style={{flex:1,height:26,borderRadius:5,background:'#e3e6ee',position:'relative',overflow:'hidden'}}>
    <div style={{position:'absolute',left:0,top:0,bottom:0,width:`${fill*100}%`,background:TEAL}}/></div>;})}</div>
  <div style={{display:'flex',justifyContent:'space-between',fontSize:17,fontWeight:900,marginTop:4}}><span style={{color:TEAL}}>AI {h<1?(h>0?'少し':'0時間'):h+'時間'}</span><span style={{color:SUBC}}>人間 {h<1?'ほぼ8時間':(8-h)+'時間'}</span></div>
</div>;};
// この行の種類（記録・予測・試算・作り話）と出典
const KindLine2:React.FC<{kind:'fact'|'pred'|'meta'|'story',src?:string,t:number}>=({kind,src='',t})=>{const L={fact:['記録','#2f8f6f'],pred:['予測','#7a5cc7'],meta:['試算','#b5600f'],story:['作り話','#c2577a']}[kind];
  return <div style={{position:'absolute',left:110,right:110,bottom:158,display:'flex',justifyContent:'center',opacity:io(t,8),fontFamily:SANS}}>
    <div style={{display:'flex',alignItems:'center',gap:12,background:'rgba(255,253,246,.92)',borderRadius:6,padding:'4px 14px 4px 4px'}}>
      <span style={{background:L[1],color:'#fff',fontWeight:900,fontSize:19,padding:'3px 10px',borderRadius:4,whiteSpace:'nowrap'}}>{L[0]}</span>
      {src&&<span style={{fontSize:18,color:SUBC,whiteSpace:'nowrap'}}>出典：{src}</span>}</div></div>;};

// ======================= 字幕 =======================
const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>26&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);});return out;};
const subAt=(f:number)=>{const s=f/FPS;for(let i=0;i<LN.length;i++){const l=LN[i];if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(LINES[i].text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;
  for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d+0.05)return c;t+=d;}return cs[cs.length-1];}}return '';};
const kindOf=(o:Ov):{kind:'fact'|'pred'|'meta',src?:string}|null=>{const a:any=o;if(o.k==='pred')return {kind:a.kind==='meta'?'meta':'pred',src:a.who};if(a.src)return {kind:a.kind||'fact',src:a.src};if(o.k==='fact')return {kind:'fact',src:a.org};return null;};

// 効果音（Geminiと決めた6か所だけ）：紙＝札が出る・章の転換、マリンバ＝操作の完了・数字の確定
const SFX:[string,'paper'|'marimba'][]=[['人間なら1時間半','paper'],['画面を、動画のように','marimba'],['12月15日、MacのGemini','paper'],['同じ時代に、同じ道具','marimba'],['ここからは、これからの話','paper'],['そして今日、パソコンを閉じる前に','paper']];
// 一瞬の無音（BGMを抜く）：罠にかかる直前・2030年の結論の直前
const HUSH=['しかけ役のAIは','ミサキの8時間のうち、マウス'];
const BGM_SRC='bgm/suno01.m4a',BGM_LEN=405;
const BGM_GAIN=2.8; // 声とBGMの差を約29dB→約20dBに（ゲートの検査 2026-12-17）
const bgmVol=(t:number,total:number,hush:number[])=>{let v=t<30?0.045:t<32?0.045-(t-30)/2*0.013:0.032;for(const h of hush){if(t>h-1.4&&t<h+0.1)v*=Math.max(0,Math.min(1,Math.abs(t-(h-0.65))/0.75-0.2));}
  return v*Math.min(1,Math.max(0,(total-t)/2.5));};
const Bgm34:React.FC=()=>{const seg=Math.floor(BGM_LEN*FPS);const n=Math.ceil(EP34_DUR/seg);const total=EP34_DUR/FPS;const hush=HUSH.map(h=>LN[idxOf(h)].start);
  return <>{Array.from({length:n},(_,k)=><Sequence key={'b'+k} from={k*seg} durationInFrames={seg} layout="none"><Audio src={staticFile(BGM_SRC)} volume={(fr:number)=>BGM_GAIN*bgmVol((fr+k*seg)/FPS,total,hush)}/></Sequence>)}</>;};
const meterAt=(li:number)=>{if(chapterOf(li)===11)return 0.25;let m=0;for(let i=0;i<=li;i++)if(LINES[i].m!==undefined)m=LINES[i].m!;return m;};
const yearOf=(m:number)=>m>=4.5?'2030年（試算）':m>=3?'2028年（試算）':m>=1?'2027年（試算）':'いま';

export const Ep34:React.FC=()=>{const f=useCurrentFrame();const li=lineIdx(f);const line=LINES[li];const t=f-S(li);const ch=chapterOf(li);
  const board=line.ov.k==='board';const sub=subAt(f);const kd=kindOf(line.ov);const m0=idxOf('あなたは1日に');const mh=meterAt(li);
  const storyK=line.story&&kd?.kind!=='meta';const kind:any=storyK?'story':kd?.kind;const src=storyK?'':kd?.src;
  return <AbsoluteFill style={{background:'#cfd8e3'}}>
    {LN.map((l,i)=><Sequence key={i} from={S(i)} durationInFrames={Math.ceil(l.dur*FPS)+8}><Audio src={staticFile(`z34/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <Bgm34/>
    {SFX.map(([h,k])=>{const i=idxOf(h);return i<0?null:<Sequence key={h} from={S(i)+8} durationInFrames={20} layout="none"><Audio src={staticFile(`ep34/sfx_${k}.wav`)} volume={k==='paper'?0.16:0.14}/></Sequence>;})}
    {!(board&&t>12)&&<AbsoluteFill><Scene3D f={f}/></AbsoluteFill>}
    <TextRoot>
      {line.ov.k!=='none'&&<Overlay key={li} o={line.ov} t={t-4}/>}
      {!board&&li>=m0&&<Meter h={mh} label={yearOf(mh)} t={f-S(m0)} tr={t}/>}
      {!board&&<DateTag date={line.story?'作り話':DATES[ch]} sub={CH_NAMES[ch]}/>}
      {kind&&!board&&<KindLine2 kind={kind} src={src} t={t+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const Ep34Bg:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill><Scene3D f={f}/></AbsoluteFill>;};
export const RootEp34=()=><>
  <Composition id="Ep34Bg" component={Ep34Bg} durationInFrames={EP34_DUR} fps={FPS} width={1920} height={1080}/>
  <Composition id="Ep34" component={Ep34} durationInFrames={EP34_DUR} fps={FPS} width={1920} height={1080}/>
  <Composition id="Ep34Proto" component={Ep34} durationInFrames={Math.min(EP34_DUR,Math.round(62*FPS))} fps={FPS} width={1920} height={1080}/>
</>;
