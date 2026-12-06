// 14本目 試作（約2分50秒）：超知能が生まれて10年後、世界から「本物」が消える
// 型：2色の図解（青みの灰色＋赤1色）、作り話は前・事実は最後、止まった画面を作らない。主役アイコン＝赤いハンコ、定点＝書類の山と机
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Sequence,Audio,staticFile,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {MONO,MonoStage,MonoCam,CellRow,TimeRail,ChapterCut,MonoSub,ramp,clamp01} from './MonoKit';
import {DotGlobe} from './MonoKit2';
import {AlarmClock} from './MonoKit3';
import {Sheet,DocStack,Hanko,InkPad,Landline,PlayScreen,Wave,SHEET_T,INK_TOP,PLAY_H} from './MonoKit4';
import {RBox} from './SoftKit';
import {TextRoot} from './TextFit';
import {Grain} from './LS';
import {SceneLint,HtmlLint} from './SceneLint';
import {C14_LINES as LN,C14_TOTAL} from './c14script';

const FPS=30;export const C14_DUR=Math.ceil(C14_TOTAL*FPS);
const LINT=!!(getInputProps() as any).lint;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const S=(i:number)=>LN[i].start, E=(i:number)=>LN[i].start+LN[i].dur;
const TT=0.45; // 机の天板の上面
const mix3=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];

// ---------- 場面（時間の区切りとカメラ） ----------
type Cam={a:number[],b:number[],la:number[],lb:number[],fov?:number};
type Shot={id:string,from:number,to:number,cam:Cam};
const C=(a:number[],b:number[],la:number[],lb:number[],fov=36):Cam=>({a,b,la,lb,fov});
const SHOTS:Shot[]=[
  {id:'open1',from:0,to:3.3,cam:C([0.7,0.95,1.9],[0.35,0.78,1.35],[0,0.78,0.05],[0.12,0.74,0.1],34)},
  {id:'open2',from:3.3,to:S(1),cam:C([0.2,1.25,1.1],[0.1,1.45,0.65],[0.15,0.82,0.1],[0.15,0.8,0.1],36)},
  {id:'v1',from:S(1),to:S(1)+2.3,cam:C([-1.2,0.9,2.0],[-0.7,0.8,1.5],[-0.6,0.55,0],[-0.6,0.55,0],36)},
  {id:'v2',from:S(1)+2.3,to:S(1)+4.6,cam:C([0.4,1.1,2.6],[0.2,1.05,2.0],[0.4,0.95,0],[0.4,0.95,0],36)},
  {id:'v3',from:S(1)+4.6,to:S(2),cam:C([1.6,1.1,1.5],[1.2,0.95,1.1],[0.5,0.55,0],[0.5,0.55,0],36)},
  {id:'ev1',from:S(2),to:S(2)+6.2,cam:C([0,0,0],[0,0,0],[0,0,0],[0,0,0])},
  {id:'ev2',from:S(2)+6.2,to:S(3)-0.2,cam:C([0,0,0],[0,0,0],[0,0,0],[0,0,0])},
  {id:'you1',from:S(3)-0.2,to:S(3)+4.6,cam:C([-0.2,1.6,3.8],[-0.35,0.95,1.7],[0,0.55,0],[-0.5,0.62,0],34)},
  {id:'you2',from:S(3)+4.6,to:S(4),cam:C([-0.7,0.95,1.5],[-0.55,0.85,1.1],[-0.5,0.62,0],[-0.5,0.62,0],34)},
  {id:'pre',from:S(4),to:S(5),cam:C([-4.6,1.9,4.6],[3.4,1.9,4.4],[-2.6,0.55,0],[2.6,0.55,0],36)},
  {id:'go',from:S(5),to:S(6)-0.3,cam:C([3.4,1.9,4.4],[0.5,3.2,8.2],[2.6,0.55,0],[0,0.4,0],36)},
  {id:'c1',from:S(7),to:S(8),cam:C([-1.6,1.5,3.4],[1.4,1.3,3.0],[0,0.5,0],[0,0.5,0],36)},
  {id:'c2',from:S(8),to:S(9),cam:C([0.7,1.2,1.5],[0.3,1.1,0.9],[0.1,0.5,0.05],[0.1,0.5,0.05],34)},
  {id:'c3',from:S(9),to:S(10),cam:C([-1.8,1.3,3.2],[1.8,1.3,3.2],[0,0.5,0],[0,0.5,0],36)},
  {id:'c4',from:S(10),to:S(11),cam:C([1.4,1.0,1.9],[0.2,1.5,1.5],[0,0.5,0],[0,0.5,0],34)},
  {id:'c5',from:S(11),to:S(12),cam:C([-0.2,1.3,3.0],[-0.6,0.95,1.9],[0,0.55,0],[-0.5,0.62,0],36)},
  {id:'c6',from:S(12),to:S(13)-0.4,cam:C([-0.9,0.9,1.5],[-0.6,0.85,1.2],[-0.5,0.62,0],[-0.5,0.62,0],34)},
  {id:'c7',from:S(13)-0.4,to:S(14),cam:C([0.6,1.1,1.4],[0.35,0.95,1.0],[0.18,0.5,0.1],[0.18,0.5,0.1],34)},
  {id:'c8',from:S(14),to:S(15),cam:C([0.2,1.1,3.0],[0.2,1.0,2.1],[0,0.95,0],[0,0.95,0],36)},
  {id:'c9',from:S(15),to:S(16),cam:C([-2.4,1.4,3.2],[2.0,1.4,3.0],[0.2,0.7,0],[0.2,0.7,0],36)},
  {id:'c10',from:S(16),to:S(17),cam:C([0,2.0,7.5],[0,1.9,4.8],[0,1.8,0],[0,1.8,0],34)},
  {id:'c11',from:S(17),to:S(18),cam:C([0,3.2,3.6],[0,4.6,2.0],[0,0.4,0.1],[0,0.4,0.1],36)},
  {id:'c12',from:S(18),to:S(19),cam:C([-2.8,1.2,3.0],[1.8,1.2,3.0],[0,0.5,0],[0.6,0.5,0],36)},
  {id:'c13',from:S(19),to:S(20),cam:C([0,2.0,6.5],[0,2.0,5.2],[0,0.8,0],[0,0.8,0],36)},
  {id:'c14',from:S(20),to:S(21),cam:C([-3.2,1.5,3.6],[3.2,1.5,3.6],[0,0.5,0],[0,0.5,0],36)},
];
const SHOT_END=S(21)+0.3;

// ---------- 机 ----------
const Table:React.FC<{w?:number,d?:number}>=({w=7,d=3})=><RBox w={w} h={TT} d={d} r={0.03} at={[0,0,0]} color={MONO.OBJ2} rough={0.95} sink/>;

// ---------- 3Dの中身 ----------
const World:React.FC<{id:string,L:number,s:number,dur:number}>=({id,L,s,dur})=>{
  const K=L/Math.max(0.1,dur);
  const sheetY=TT;
  switch(id){
  case 'open1': return <><Table/>
      <Sheet at={[0,sheetY,0]} lines={6} seed={2}/>
      <InkPad at={[-0.5,sheetY,0.05]}/>
      <Hanko at={[0.18,sheetY+SHEET_T,0.12]} lift={0}/></>;
  case 'open2': {const lift=ramp(L,0,0.5)-ramp(L,0.6,1.0)+ramp(L,1.5,2.0);const imp=ramp(L,0.95,1.1)*(1-ramp(L,2.4,4.4)); // 印が押され、やがて薄れて消える
    return <><Table/><Sheet at={[0,sheetY,0]} lines={6} seed={2} imprint={imp}/><InkPad at={[-0.5,sheetY,0.05]}/>
      <Hanko at={[0.18,sheetY+SHEET_T,0.12]} lift={Math.min(1,Math.max(0,lift))}/></>;}
  case 'v1': return <><Table/><Landline at={[-0.6,TT,0]} s={1.5} ring={1} tt={s}/><DocStack at={[0.7,TT,0.1]} n={6} seed={4}/></>;
  case 'v2': return <><Table/><PlayScreen at={[0.4,TT,0]} p={ramp(L,0,2.3)} s={1.2}/><DocStack at={[-0.9,TT,0.2]} n={5} seed={7}/></>;
  case 'v3': return <><Table/><DocStack at={[0.5,TT,0]} n={9} imprint={ramp(L,0.3,0.8)} seed={3}/><InkPad at={[-0.2,TT,0.45]}/><Hanko at={[-0.2,TT+INK_TOP,0.45]} lift={0}/></>;
  case 'you1': return <><Table/><Landline at={[-0.5,TT,0]} ring={ramp(L,0.2,0.6)} tt={s}/><DocStack at={[0.6,TT,0.1]} n={4} seed={9}/></>;
  case 'you2': return <><Table/><Landline at={[-0.5,TT,0]} lift={ramp(L,0.3,1.4)} ring={ramp(L,3.2,3.6)*0} tt={s}/></>;
  case 'pre': return <><Table w={10}/>
      <DocStack at={[-2.6,TT,0]} n={7} seed={11}/><DocStack at={[0,TT,0]} n={10} seed={12}/><DocStack at={[2.6,TT,0]} n={14} seed={13} red/>
      <InkPad at={[-1.3,TT,0.5]}/><InkPad at={[1.3,TT,0.5]}/></>;
  case 'go': return <><Table w={10}/><DocStack at={[-2.6,TT,0]} n={7} seed={11}/><DocStack at={[0,TT,0]} n={10} seed={12}/><DocStack at={[2.6,TT,0]} n={14} seed={13} red/></>;
  case 'c1': {const tg=[-1.1,0,1.1];
    return <><Table/>{[0,1,2].map(i=>{const st=0.3+i*1.8;if(L<st)return null;const k=ramp(L,st,st+1.2);return <Sheet key={i} at={[tg[i]+(1-k)*4.2,TT,0.1*i-0.1]} seed={20+i} lines={6}/>;})}<InkPad at={[-0.2,TT,-0.75]}/></>;}
  case 'c2': {const tr=ramp(L,1.0,1.8);const dip=L<1.0?1-Math.sin(ramp(L,0.2,1.0)*Math.PI):1;const press=ramp(L,2.2,2.6)-ramp(L,3.2,3.8);
    const lift=L<1.0?dip:(1-Math.min(1,press));
    const hx=-0.5+(0.18+0.5)*tr,hz=0.05+0.07*tr,hy=TT+INK_TOP+(SHEET_T-INK_TOP)*tr;
    return <><Table/><Sheet at={[0,TT,0]} lines={6} seed={30} imprint={ramp(L,2.55,2.8)}/><InkPad at={[-0.5,TT,0.05]}/>
      <Hanko at={[hx,hy,hz]} lift={lift}/></>;}
  case 'c3': return <><Table w={8}/>{[-1.4,0,1.4].map((x,i)=><Sheet key={i} at={[x,TT,0.1]} seed={40} lines={6} imprint={ramp(L,0.6+i*0.9,1.0+i*0.9)}/>)}</>;
  case 'c4': return <><Table/><Sheet at={[-0.4,TT,0.1]} seed={40} lines={6} imprint={1}/><Sheet at={[0.45,TT,0.1]} seed={40} lines={6} imprint={1}/><Landline at={[1.7,TT,0]} tt={s}/></>;
  case 'c5': return <><Table/><Landline at={[-0.5,TT,0]} lift={ramp(L,0.4,1.4)} tt={s}/><Sheet at={[0.6,TT,0.1]} seed={40} lines={6} imprint={1}/></>;
  case 'c6': return <><Table/><Landline at={[-0.5,TT,0]} lift={1} ring={ramp(L,0,0.4)} tt={s}/></>;
  case 'c7': return <><Table/><Sheet at={[0,TT,0]} lines={6} seed={50} imprint={ramp(L,1.2,1.4)}/><InkPad at={[-0.5,TT,0.05]}/><Hanko at={[0.18,TT+SHEET_T,0.12]} lift={1-ramp(L,0.6,1.2)*(1-ramp(L,1.6,2.2))}/></>;
  case 'c8': return <><Table w={5}/><PlayScreen at={[0,TT,0]} s={1.5} p={ramp(L,0,6)} hot={1}/></>;
  case 'c9': {const n=Math.round(4+ramp(L,0.5,9.5)*36);return <><Table w={8}/><AlarmClock at={[-1.3,TT,0.3]} s={3} hour={0.1+ramp(L,0,10)*1.4} minute={ramp(L,0,10)*14} red/><DocStack at={[0.9,TT,0]} n={n} seed={60}/></>;}
  case 'c10': return <><DotGlobe at={[0,1.8,0]} r={1.5} spin={-0.4+L*0.12} marks={[[35,139],[22,114],[51,0],[40,-74]]} ring={ramp(L,1.0,5.0)}/></>;
  case 'c11': {const items=[];for(let r=0;r<3;r++)for(let c=0;c<6;c++){const i=r*6+c;const fade=1-ramp(L,0.8+i*0.2,1.2+i*0.2);
      items.push(<Sheet key={i} at={[(c-2.5)*0.8,TT,(r-1)*0.62]} s={0.6} seed={70} lines={5} imprint={fade}/>);}
    return <><Table w={7} d={2.8}/>{items}</>;}
  case 'c12': {const k=ramp(L,0.5,5.5);return <><Table w={9}/><Sheet at={[-2.2+k*4.2,TT,0.1]} seed={80} lines={6} imprint={1}/><InkPad at={[-2.6,TT,0.7]} s={0.8}/><Hanko at={[-2.6,TT+INK_TOP*0.8,0.7]} s={0.8} lift={0}/></>;}
  case 'c13': return <><Table w={8}/><DocStack at={[0,TT,0]} n={16} seed={90}/></>;
  case 'c14': {const items=[];for(let i=0;i<10;i++){items.push(<Sheet key={i} at={[(i-4.5)*0.9,TT,0.1]} s={0.7} seed={95+i} lines={5} imprint={i<3?ramp(L,0.4+i*0.5,0.8+i*0.5):0}/>);}
    return <><Table w={10.5} d={2}/>{items}</>;}
  default: return null;}
};

// ---------- 画面（2D） ----------
const BIG:React.CSSProperties={position:'absolute',left:0,right:0,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap',letterSpacing:'0.04em'};
const Face:React.FC<{x:number,y:number,sz:number,fake:number,real?:boolean,o:number}>=({x,y,sz,fake,real,o})=>
  <div style={{position:'absolute',left:x,top:y,width:sz,height:sz,opacity:o,boxSizing:'border-box',borderRadius:10,background:real?'#ffffff':'#f3f5f8',border:`${fake>0.5?5:2}px solid ${fake>0.5?MONO.RED:'#9aa5b6'}`,overflow:'hidden'}}>
    <svg width={sz} height={sz} viewBox="0 0 100 100"><circle cx="50" cy="42" r="19" fill="#b9c3d2"/><path d="M14 100 Q50 52 86 100Z" fill="#b9c3d2"/>
      <circle cx="43" cy="40" r="2.6" fill="#3a4456"/><circle cx="57" cy="40" r="2.6" fill="#3a4456"/><path d="M43 49 Q50 55 57 49" stroke="#3a4456" strokeWidth="2.4" fill="none" strokeLinecap="round"/></svg>
  </div>;

const Overlay:React.FC<{id:string,L:number,s:number,dur:number}>=({id,L,s,dur})=>{
  switch(id){
  case 'open1': return <>
      <div style={{...BIG,top:50,fontSize:96,opacity:ramp(L,0.3,0.6)}}>超知能が生まれて10年後</div></>;
  case 'open2': return <>
      <div style={{...BIG,top:50,fontSize:96}}>超知能が生まれて10年後</div>
      <div style={{...BIG,top:190,fontSize:120,opacity:ramp(L,0.4,0.7),color:'#fff'}}>世界から、<span style={{color:'#ff6b5e'}}>本物</span>が消える</div></>;
  case 'v1': return <Wave x={1000} y={380} w={760} h={240} tt={s} hot={ramp(L,0.5,1.5)} o={ramp(L,0.2,0.5)}/>;
  case 'ev1': {const o=ramp(L,0,0.4);const lbl=ramp(L,0.3,0.8);
    return <AbsoluteFill style={{background:'#e9edf3',opacity:o,transform:`scale(${1+0.035*clamp01(L/6.2)})`}}>
      <div style={{position:'absolute',left:110,top:84,padding:'8px 22px',borderRadius:8,background:'#1d2430',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:40,whiteSpace:'nowrap',opacity:lbl}}>実際にあったこと　2024年　香港</div>
      <div style={{position:'absolute',left:110,top:170,fontFamily:SANS,fontWeight:800,fontSize:56,color:'#1d2430',whiteSpace:'nowrap',opacity:lbl}}>ビデオ会議の参加者</div>
      {Array.from({length:9},(_,i)=>{const c=i%3,r=Math.floor(i/3);const real=i===4;const fk=real?0:ramp(L,1.0+i*0.35,1.3+i*0.35);
        return <Face key={i} x={520+c*300} y={250+r*215} sz={195} fake={fk} real={real} o={ramp(L,0.4+i*0.08,0.7+i*0.08)}/>;})}
      <div style={{position:'absolute',left:110,top:300,width:330,fontFamily:SANS,fontWeight:700,fontSize:40,color:'#1d2430',lineHeight:1.5,opacity:ramp(L,3.6,4.2)}}>本物は、<br/>たった1人</div>
      <div style={{position:'absolute',left:1500,top:300,width:330,fontFamily:SANS,fontWeight:700,fontSize:40,color:MONO.RED,lineHeight:1.5,opacity:ramp(L,4.2,4.8)}}>赤い枠＝<br/>偽物</div>
    </AbsoluteFill>;}
  case 'ev2': {const k=ramp(L,0.3,3.2);const v=Math.round(200000000*k);
    return <AbsoluteFill style={{background:'#e9edf3',transform:`scale(${1.035+0.03*clamp01(L/dur)})`}}>
      <div style={{position:'absolute',left:110,top:84,padding:'8px 22px',borderRadius:8,background:'#1d2430',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:40,whiteSpace:'nowrap'}}>実際にあったこと　2024年　香港</div>
      <div style={{position:'absolute',left:0,right:0,top:300,textAlign:'center',fontFamily:SANS,fontWeight:700,fontSize:52,color:'#1d2430',whiteSpace:'nowrap'}}>会社が送ったお金（香港ドル）</div>
      <div style={{position:'absolute',left:0,right:0,top:390,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:200,color:MONO.RED,whiteSpace:'nowrap',fontVariantNumeric:'tabular-nums'}}>{v.toLocaleString('en-US')}</div>
      <div style={{position:'absolute',left:0,right:0,top:650,textAlign:'center',fontFamily:SANS,fontWeight:600,fontSize:36,color:'#566174',whiteSpace:'nowrap',opacity:ramp(L,2.8,3.4)}}>出典：報道各社（2024年に会社名が公表された事案）</div>
    </AbsoluteFill>;}
  case 'you2': return <Wave x={1060} y={340} w={700} h={260} tt={s} hot={ramp(L,0.6,1.4)} o={ramp(L,0.5,1.0)}/>;
  case 'pre': {const p=ramp(L,0.2,dur-0.5);return <TimeRail x={260} y={150} w={1400} stops={['今','1年後','3年後','10年後']} p={p} o={ramp(L,0,0.5)}/>;}
  case 'c6': return <Wave x={1060} y={340} w={700} h={260} tt={s} hot={1} o={ramp(L,0.2,0.6)}/>;
  case 'c13': {const a=ramp(L,0.4,3.0),b=ramp(L,0.4,3.0);
    const Row:React.FC<{y:number,label:string,v:number,red?:boolean}>=({y,label,v,red})=><div style={{position:'absolute',left:260,top:y,width:1400}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:46,color:MONO.LIGHT,whiteSpace:'nowrap'}}>{label}</div>
      <div style={{marginTop:14,height:46,width:1400*v,borderRadius:8,background:red?MONO.RED:MONO.LIGHT}}/></div>;
    return <AbsoluteFill><div style={{position:'absolute',inset:0,background:MONO.BG,opacity:0.96}}/>
      <div style={{position:'absolute',left:260,top:140,fontFamily:SANS,fontWeight:800,fontSize:40,color:'#fff',padding:'6px 18px',borderRadius:6,background:'#2a3240',whiteSpace:'nowrap'}}>もしもの数字（作り話）</div>
      <Row y={290} label="仕事の速さ　10倍" v={a}/><Row y={560} label="請求書の確認の速さ　1倍（昔のまま）" v={a*0.1} red/></AbsoluteFill>;}
  case 'c14': return <CellRow x={960-(10*74-14)/2} y={170} n={10} size={60} gap={14} done={ramp(L,0.4,2.4)*3} cur={false} label="ハンコを押せる書類（10枚中）" o={ramp(L,0.2,0.6)}/>;
  default: return null;}
};

// ---------- 字幕：句点で区切って文字数に比例して切り替える ----------
const subOf=(s:number)=>{for(const l of LN){if(s>=l.start&&s<l.start+l.dur+0.3){const parts=l.text.split('。').filter(Boolean).map(p=>p+'。');const tot=parts.reduce((a,p)=>a+p.length,0);
  let t=l.start;for(const p of parts){const d=l.dur*p.length/tot;if(s<t+d)return p.replace(/。$/,'');t+=d;}return parts[parts.length-1].replace(/。$/,'');}}return '';};

export const Cine14:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=only!==undefined?only:f/FPS;
  const sh=SHOTS.find(x=>s>=x.from&&s<x.to);
  const inChapterBlack=(s>=S(6)-0.3&&s<S(7)-0.0)||s>=SHOT_END;
  const bright=sh&&(sh.id==='ev1'||sh.id==='ev2');
  const L=sh?s-sh.from:0,dur=sh?sh.to-sh.from:1;const k=sh?ramp(L,0,dur):0;
  const cam=sh?sh.cam:SHOTS[0].cam;
  const look=mix3(cam.la,cam.lb,k);const pos0=mix3(cam.a,cam.b,k);const ZM=sh&&sh.id==='c10'?1:0.72;const pos=pos0.map((v,i)=>look[i]+(v-look[i])*ZM) as [number,number,number];
  const cut=sh?Math.max(1-Math.min(1,(s-sh.from)/0.12),0)*(sh.id==='open1'?0:1):0;
  const chapter=s>=S(7)&&s<S(21)+0.3;
  return <AbsoluteFill style={{background:MONO.BG}}>
    {LN.map((l,i)=><Sequence key={i} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+4}><Audio src={staticFile(`z14/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {sh&&!bright&&<ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,2,8],near:0.02,far:120}}>
      <MonoCam pos={pos} look={look} fov={cam.fov||36}/>
      <MonoStage size={50} grid={sh.id==='c10'} fogNear={sh.id==='c10'?14:6} fogFar={sh.id==='c10'?44:19}><World id={sh.id} L={L} s={s} dur={dur}/></MonoStage>
      {LINT&&<SceneLint s={s} tag={'3D'}/>}
    </ThreeCanvas>}
    {cut>0&&<AbsoluteFill style={{background:MONO.BG,opacity:cut}}/>}
    <TextRoot>
      {sh&&<Overlay id={sh.id} L={L} s={s} dur={dur}/>}
      {chapter&&<div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(24,30,40,0.85)',border:`2px solid ${MONO.LINE}`,fontFamily:SANS,fontWeight:700,fontSize:30,color:MONO.LIGHT,whiteSpace:'nowrap'}}>SCENARIO　作り話（1年後）</div>}
      <ChapterCut label={s>=SHOT_END-0.0?'3年後':'1年後'} o={inChapterBlack?(s>=SHOT_END?ramp(s,SHOT_END,SHOT_END+0.4):Math.min(ramp(s,S(6)-0.3,S(6)),1-ramp(s,S(7)-0.4,S(7)))):0}/>
      {(s>=S(6)&&s<S(7))&&<div style={{position:'absolute',left:0,right:0,top:620,textAlign:'center',fontFamily:SANS,fontWeight:700,fontSize:40,color:MONO.OBJ,whiteSpace:'nowrap'}}>SCENARIO　ここから先は作り話です</div>}
      {subOf(s)&&!(sh&&(sh.id==='ev1'||sh.id==='ev2')&&false)&&<MonoSub text={subOf(s)}/>}
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    <Grain f={f}/>
  </AbsoluteFill>;};

export const RootC14=()=>(<>
  <Composition id="Cine14" component={Cine14} durationInFrames={C14_DUR} fps={30} width={1920} height={1080}/>
  <Composition id="Cine14Still" component={Cine14} durationInFrames={C14_DUR} fps={30} width={1920} height={1080}/>
</>);
