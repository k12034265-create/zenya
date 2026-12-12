// 18本目 試作（冒頭1分）：全員が止めたいのに、誰も止められない（Bパターン・予想シミュレーション）
// 型：2色（青グレー＝止まった世界／赤＝止まらなかった世界）。定点＝左上の時計「次のAIが出るまで あと44日」、主役＝夜の地球儀→Y字の線路、比喩＝下り坂のトロッコ（本編で）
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
import {Trolley,SwitchLever,DayEarth,Sky,Clouds,DayGround,ForkRail,WallClock,proj,branchPt} from './RaceKit';
import {C18_LINES as LN,C18_TOTAL} from './c18script';

const FPS=30;export const C18_DUR=Math.ceil(C18_TOTAL*FPS);
const LINT=!!(getInputProps() as any).lint;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const S=(i:number)=>LN[i].start, E=(i:number)=>LN[i].start+LN[i].dur;
const mix3=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
const RED='#ff6b5e',BLUE='#8fb4f0';

type Cam={a:number[],b:number[],la:number[],lb:number[],fov?:number};
type Shot={id:string,from:number,to:number,cam:Cam};
const C=(a:number[],b:number[],la:number[],lb:number[],fov=36):Cam=>({a,b,la,lb,fov});
const SHOTS:Shot[]=[
  {id:'globe',from:0,to:S(1)-0.1,cam:C([0.2,0.5,6.4],[0.1,0.35,5.9],[-1.5,0,0],[-1.4,0,0])},
  {id:'fork',from:S(1)-0.1,to:S(1)+4.5,cam:C([0,0,0],[0,0,0],[0,0,0],[0,0,0])},
  {id:'fork2',from:S(1)+4.5,to:S(2)-0.05,cam:C([0,2.8,-11.5],[0,3.2,-10.0],[0,0.5,2.5],[0,0.5,0.5])},
  {id:'card',from:S(2)-0.05,to:S(3)-0.05,cam:C([0,0,0],[0,0,0],[0,0,0],[0,0,0])},
  {id:'clock',from:S(3)-0.05,to:S(4)-0.1,cam:C([0,0,0],[0,0,0],[0,0,0],[0,0,0])},
  {id:'rails',from:S(4)-0.1,to:S(5)-0.1,cam:C([0,5.4,9.5],[0,3.2,3.2],[0,0,-4],[0,0,-5])},
  {id:'switch',from:S(5)-0.1,to:S(6)-0.1,cam:C([0.6,1.6,5.2],[0.5,1.5,4.3],[0,0.5,-3],[0,0.5,-3])},
  {id:'title',from:S(6)-0.1,to:C18_TOTAL,cam:C([0.5,1.5,4.3],[0.3,1.4,3.2],[0,0.5,-3],[0,0.5,-3])},
];
// 分かれ道を通る経路：u=分かれ目からの距離（マイナスは手前）。side=-1:左(青) +1:右(赤)
const pathPt=(u:number,side:number)=>{const th=0.34;
  if(u<=0)return {x:0,z:-u,yaw:0};
  const k=Math.min(1,u/1.6);return {x:side*Math.sin(th)*u,z:-Math.cos(th)*u,yaw:-side*th*k};};
const uA=(t:number)=>-9+13*(1-Math.pow(Math.max(0,1-t/4.7),2));
const uB=(t:number)=>-7+0.42*t*t;
const tz=(id:string,s:number)=>id==='fork'?12-0.8*(s-10.5):id==='rails'?Math.max(1.15,5.2-1.5*(s-46.3)):1.15;
const camOf=(sh:Shot,L:number,dur:number,s:number)=>{const k=ramp(L,0,dur);
  if(sh.id==='fork'){const t=s-sh.from;const p=pathPt(uA(t),-1);const d=[-Math.sin(p.yaw),-Math.cos(p.yaw)];
    return {pos:[p.x-d[0]*4.6+0.4,1.8,p.z-d[1]*4.6] as [number,number,number],look:[p.x+d[0]*3,0.5,p.z+d[1]*3] as [number,number,number],fov:36};}
  if(sh.id==='clock'){const a=-0.55+1.1*k;return {pos:[Math.sin(a)*5.0,2.0,Math.cos(a)*5.0] as [number,number,number],look:[0,1.9,0] as [number,number,number],fov:36};}
  return {pos:mix3(sh.cam.a,sh.cam.b,k),look:mix3(sh.cam.la,sh.cam.lb,k),fov:sh.cam.fov||36};};

const Night:React.FC<{children?:any}>=({children})=><group>
  <Sky/><Clouds/><fog attach="fog" args={['#d6efff',26,90]}/>
  <hemisphereLight args={['#ffffff','#9bd47f',1.1]}/>
  <directionalLight position={[6,10,6]} intensity={1.9} color="#fff6e0"/>
  <DayGround/>
  {children}
</group>;

const World:React.FC<{id:string,L:number,s:number,f:number}>=({id,L,s,f})=>{
  const tilt=Math.sin(s*1.6)*0.6;
  switch(id){
  case 'globe': return <group><Sky/><Clouds/><hemisphereLight args={['#ffffff','#9bb0d8',1.1]}/><directionalLight position={[4,5,6]} intensity={1.8} color="#fff6e0"/><DayEarth p={[0,0,0]} s={1.3} spin={0.4+s*0.12}/></group>;
  case 'fork': {const p=pathPt(uA(L),-1);return <Night><ForkRail/><Trolley z={p.z} x={p.x} yaw={p.yaw} t={s}/><SwitchLever tilt={-0.6}/></Night>;}
  case 'fork2': {const a=pathPt(uA(4.7),-1),b=pathPt(uB(L),1);return <Night><group scale={[-1,1,1]}><ForkRail back/><Trolley z={a.z} x={a.x} yaw={a.yaw} t={s} look={0.2}/><Trolley z={b.z} x={b.x} yaw={b.yaw} t={s} look={0.2}/><SwitchLever tilt={0.6}/></group></Night>;}
  case 'switch': case 'title': case 'rails': return <Night><ForkRail/><Trolley z={tz(id,s)} t={s}/><SwitchLever tilt={tilt}/></Night>;
  case 'clock': return <Night><WallClock p={[0,1.9,0]} s={1.1} t={(s%6)/6}/><mesh position={[0,0.3725,-0.05]}><boxGeometry args={[0.16,0.745,0.1]}/><meshStandardMaterial color="#3a4a6a"/></mesh><mesh position={[0,0.03,-0.05]}><boxGeometry args={[0.9,0.06,0.5]}/><meshStandardMaterial color="#3a4a6a"/></mesh><AiNet2 f={f} p={[0,1.9,0.35]} s={0.36} n={46}/></Night>;
  default: return null;}
};

const BIG:React.CSSProperties={position:'absolute',left:0,right:0,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap',letterSpacing:'0.04em'};
const TAG=(bg:string,t:string,o:number,x=110,y=70)=><div style={{position:'absolute',left:x,top:y,padding:'8px 22px',borderRadius:8,background:bg,color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:40,whiteSpace:'nowrap',opacity:o}}>{t}</div>;
const Flag:React.FC<{k:string,w?:number}>=({k,w=170})=><svg viewBox="0 0 90 60" width={w} height={w*2/3} style={{border:'3px solid #fff',borderRadius:4,boxShadow:'0 0 0 2px #222'}}>{FLAG[k]}</svg>;
const Pin:React.FC<{x:number,y:number,o:number,color:string,children:any,size?:number}>=({x,y,o,color,children,size=44})=>o<=0.01?null:
  <div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',padding:'8px 20px',borderRadius:8,background:'rgba(14,18,26,0.9)',border:`3px solid ${color}`,fontFamily:SANS,fontWeight:800,fontSize:size,color:'#fff',whiteSpace:'nowrap',opacity:o}}>{children}</div>;

const NAMES=['GPT','Claude','Gemini','DeepSeek','Kimi'];
const Overlay:React.FC<{id:string,L:number,s:number,dur:number,cam:any}>=({id,L,s,dur,cam})=>{
  switch(id){
  case 'globe': return <>
    <div style={{...BIG,left:0,right:'46%',top:70,fontSize:150,opacity:ramp(L,0.5,0.9)}}>10年後</div>
    <div style={{...BIG,left:0,right:'46%',top:300,fontSize:76,color:BLUE,opacity:ramp(L,4.6,5.0)}}>止まった世界</div>
    <div style={{...BIG,left:0,right:'46%',top:410,fontSize:76,color:RED,opacity:ramp(L,6.0,6.4)}}>止まらなかった世界</div>
    <div style={{...BIG,left:0,right:'46%',top:560,fontSize:70,opacity:ramp(L,8.6,9.0)}}>分かれ道は <span style={{color:'#ffe08a'}}>約3年後</span></div></>;
  case 'fork': return <Pin x={500} y={250} o={ramp(L,0.5,0.9)} color={BLUE} size={40}>止まった世界は、平和ではない</Pin>;
  case 'fork2': return <>
    <Pin x={500} y={250} o={1} color={BLUE} size={40}>止まった世界は、平和ではない</Pin>
    <Pin x={1380} y={250} o={ramp(L,0.3,0.7)} color={RED} size={40}>止まらなかった世界は、ただの地獄でもない</Pin>
    <div style={{...BIG,top:400,fontSize:84,opacity:ramp(L,3.0,3.4)}}>どちらも、想像を超える</div></>;
  case 'card': {const o=ramp(L,0,0.35);const flash=Math.max(0,1-(L-12.0)/0.5)*(L>=12.0?1:0);const dark=L>=12.0;
    const n=Math.round(44*Math.min(1,Math.max(0,(L-13.6)/1.2)));
    return <AbsoluteFill style={{background:dark?'#2d5a9e':'#eef1f5',opacity:o}}>
      {!dark&&<>
        {TAG('#2e7d4f','実際にあったこと（事実）　2026年9月',ramp(L,0.3,0.7),560,50)}
        <div style={{position:'absolute',left:110,top:180,display:'flex',alignItems:'center',gap:36,opacity:ramp(L,0.4,0.8)}}>
          <PhotoS k="amodei"/><div style={{fontFamily:SANS,fontWeight:900,fontSize:54,color:'#1d2430',whiteSpace:'nowrap'}}>アモデイ（アンソロピック）<span style={{color:'#2e5f9e'}}>　「ペースを落とそう」と書いた</span></div></div>
        <div style={{position:'absolute',left:110,top:400,display:'flex',alignItems:'center',gap:36,opacity:ramp(L,7.8,8.2)}}>
          <PhotoS k="altman"/><div style={{fontFamily:SANS,fontWeight:900,fontSize:64,color:'#1d2430',whiteSpace:'nowrap'}}>アルトマン（OpenAI）<span style={{color:'#2e5f9e'}}>　賛同した</span></div></div>
        <div style={{position:'absolute',left:110,top:640,display:'flex',alignItems:'center',gap:36,opacity:ramp(L,10.1,10.5)}}>
          <Flag k="cn"/><div style={{fontFamily:SANS,fontWeight:900,fontSize:64,color:'#1d2430',whiteSpace:'nowrap'}}>中国（外務省）<span style={{color:'#c4373d'}}>　批判した</span></div></div>
        <div style={{position:'absolute',left:110,top:850,fontFamily:SANS,fontWeight:700,fontSize:28,color:'#566174',whiteSpace:'nowrap',opacity:ramp(L,10.6,11.0)}}>発言は要約。写真：TechCrunch（CC BY 2.0）。出典：アモデイの文章、Business Today、Rest of World</div></>}
      {dark&&<>
        <div style={{position:'absolute',inset:0,background:'#fff',opacity:flash*0.85}}/>
        {TAG('#2e7d4f','事実：新しいAIが出る間隔（報道の集計・目安）',ramp(L,12.1,12.5),560,50)}
        <div style={{...BIG,top:260,fontSize:70,opacity:ramp(L,12.9,13.3)}}>新しいAIは、平均</div>
        <div style={{...BIG,top:380,fontSize:300,opacity:ramp(L,13.4,13.7)}}>{n}<span style={{fontSize:120}}> 日ごと</span></div>
        <div style={{...BIG,top:760,fontSize:56,color:'#ffe08a',opacity:ramp(L,16.0,16.4)}}>かつては、125日ごとでした</div></>}
    </AbsoluteFill>;}
  case 'clock': {const c=proj([0,1.9,0],cam.pos,cam.look,cam.fov);
    const rx=520,ry=290,names=NAMES.map((nm,i)=>{const v=[1.1,2.3,3.2,4.2,5.2][i];const o=ramp(L,v,v+0.3);const a=i/5*Math.PI*2-Math.PI/2+s*0.35;
      return <Pin key={i} x={c[0]+Math.cos(a)*rx} y={c[1]+Math.sin(a)*ry} o={o} color={i%2?BLUE:'#ffe08a'} size={54}>{nm}</Pin>;});
    return <>{names}
      <div style={{...BIG,top:40,left:'18%',fontSize:52,opacity:ramp(L,0.2,0.6)}}>あなたが使うAIも、全部この時計の中</div>
      <div style={{position:'absolute',left:'50%',bottom:'20%',transform:'translateX(-50%)',padding:'10px 26px',borderRadius:30,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:800,fontSize:40,color:'#1d2430',whiteSpace:'nowrap',opacity:ramp(L,6.4,6.8)}}>あなたのスマホの中のAIも</div></>;}
  case 'rails': {const P=(pt:number[],t:string,t0:number,color:string,size=40)=>{const q=proj(pt,cam.pos,cam.look,cam.fov);return <Pin x={q[0]} y={q[1]} o={q[2]?ramp(L,t0,t0+0.4):0} color={color} size={size}>{t}</Pin>;};
    return <>
      {P([0,1.6,5.5],'1年後',1.0,'#cfd6e4')}
      {P([0,1.8,0],'3年後　分かれ道',2.4,'#ffe08a',44)}
      {P(branchPt(-1,4.5,0.4),'5年後',6.0,BLUE)}{P(branchPt(1,4.5,0.4),'5年後',6.0,RED)}
      {P(branchPt(-1,10,0.4),'10年後',7.5,BLUE)}{P(branchPt(1,10,0.4),'10年後',7.5,RED)}
      {P(branchPt(1,12.5,1.1),'最後の1つ',9.2,RED,38)}</>;}
  case 'switch': {const items=['全員が、同時に','外の人が、確かめる','破ったときの手続き'];
    return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',display:'flex',flexDirection:'column',gap:26}}>
      {items.map((t,i)=>{const o=ramp(L,2.3+i*0.7,2.7+i*0.7);return <div key={i} style={{display:'flex',alignItems:'center',gap:28,padding:'14px 36px',borderRadius:14,background:'rgba(14,18,26,0.92)',border:'4px solid #ffe08a',fontFamily:SANS,fontWeight:900,fontSize:64,color:'#fff',whiteSpace:'nowrap',opacity:o}}>
        <div style={{width:96,height:48,borderRadius:24,background:'#ffe08a',position:'relative'}}><div style={{position:'absolute',right:6,top:6,width:36,height:36,borderRadius:18,background:'#1d2430'}}/></div>{t}</div>;})}</div>;}
  case 'title': return <>
    <div style={{...BIG,top:300,fontSize:170,opacity:ramp(L,0.2,0.7)}}>超知能の前夜</div>
    <div style={{...BIG,top:560,fontSize:78,opacity:ramp(L,1.8,2.3)}}>分かれ道の、先の話</div></>;
  default: return null;}
};

const PhotoS:React.FC<{k:string}>=({k})=><div style={{width:170,height:170,borderRadius:10,overflow:'hidden',border:'5px solid #fff',boxShadow:'0 3px 10px rgba(0,0,0,.25)',flex:'0 0 auto'}}><Img src={staticFile(`z18f/ph/${k}.jpg`)} style={{width:'100%',height:'100%',objectFit:'cover',objectPosition:'50% 25%'}}/></div>;
// 定点：左上の時計
const ClockHud:React.FC<{s:number}>=({s})=>{const o=ramp(s,S(1)+0.2,S(1)+0.7);const sweep=(s%6)/6;const r=40,cir=2*Math.PI*r;
  return <div style={{position:'absolute',left:'3%',top:'4%',display:'flex',alignItems:'center',gap:18,padding:'10px 26px 10px 16px',borderRadius:14,background:'rgba(14,18,26,0.9)',border:'3px solid #7f8aa0',opacity:o}}>
    <svg width={96} height={96} viewBox="0 0 96 96"><circle cx={48} cy={48} r={r} fill="none" stroke="#3a4458" strokeWidth={8}/><circle cx={48} cy={48} r={r} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={`${cir*sweep} ${cir}`} transform="rotate(-90 48 48)"/></svg>
    <div style={{fontFamily:SANS,fontWeight:800,whiteSpace:'nowrap',color:'#fff'}}><div style={{fontSize:30,color:'#b9c3d6'}}>次のAIが出るまで</div><div style={{fontSize:56}}>あと <span style={{color:RED,fontSize:72}}>44</span> 日</div></div></div>;};

const subOf=(s:number)=>{for(const l of LN){if(s>=l.start&&s<l.start+l.dur+0.3){const parts=l.text.split('。').filter(Boolean).map(p=>p+'。');const tot=parts.reduce((a,p)=>a+p.length,0);
  let t=l.start;for(const p of parts){const d=l.dur*p.length/tot;if(s<t+d)return p.replace(/。$/,'');t+=d;}return parts[parts.length-1].replace(/。$/,'');}}return '';};
const Sub:React.FC<{text:string}>=({text})=><div style={{position:'absolute',left:'8%',right:'8%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any,lineHeight:1.35}}>{text}</div>;

export const Cine18:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=only!==undefined?only:f/FPS;
  const sh=SHOTS.find(x=>s>=x.from&&s<x.to)||SHOTS[SHOTS.length-1];
  const L=s-sh.from,dur=sh.to-sh.from;const cam=camOf(sh,L,dur,s);
  const flat=sh.id==='card';
  return <AbsoluteFill style={{background:'#7cc2f5'}}>
    {LN.map((l,i)=><Sequence key={i} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+4}><Audio src={staticFile(`z18/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {!flat&&<ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={cam.pos} look={cam.look} fov={cam.fov}/>
      <World id={sh.id} L={L} s={s} f={f}/>
      {LINT&&<SceneLint s={s} tag={'3D'}/>}
    </ThreeCanvas>}
    <TextRoot>
      {sh.id==='title'&&<div style={{position:'absolute',inset:0,background:'rgba(34,52,90,0.35)'}}/>}
      <Overlay id={sh.id} L={L} s={s} dur={dur} cam={cam}/>
      {sh.id!=='globe'&&<ClockHud s={s}/>}
      {s>=S(2)-0.05&&s<S(3)-0.05&&null}
      {subOf(s)&&<Sub text={subOf(s)}/>}
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    <Grain f={f}/>
  </AbsoluteFill>;};

export const RootC18=()=>(<>
  <Composition id="Cine18" component={Cine18} durationInFrames={C18_DUR} fps={30} width={1920} height={1080}/>
</>);
