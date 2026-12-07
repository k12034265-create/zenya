// 16本目 試作（冒頭1分）：超知能に支配された日、ハヤトは気づかなかった（Aパターン・シミュレーションの物語）
// 型：シネマ（暗い画面＋スポット光＋フィルム粒子）。主役アイコン＝机の上のハンコ、定点＝机の5つの物（手前→奥のアカツキの光へすべる）、比喩＝動く歩道
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Sequence,Audio,staticFile,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,RBox,Shade,ramp,SOFT} from './SoftKit';
import {Person,Road,Crowd} from './TownKit';
import {OfficeRow} from './WorkKit';
import {Barricade} from './LifeKit';
import {AiNet2} from './AiNet2';
import {TextRoot} from './TextFit';
import {Grain} from './LS';
import {SceneLint,HtmlLint} from './SceneLint';
import {Desk,DESK_TOP,Hanko,InkPad,INK_TOP,Report,SHEET_T,FiveThings,BackLight,Travelator,BELT_TOP,WK,fiveAt,Diet,StreetCam,PenRing} from './WalkKit';
import {C16_LINES as LN,C16_TOTAL} from './c16script';

const FPS=30;export const C16_DUR=Math.ceil(C16_TOTAL*FPS);
const LINT=!!(getInputProps() as any).lint;
const SANS='"Noto Sans JP","Hiragino Sans","Noto Sans CJK JP","IPAGothic",sans-serif';
const S=(i:number)=>LN[i].start, E=(i:number)=>LN[i].start+LN[i].dur;
const mix3=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
const clamp01=(x:number)=>Math.min(1,Math.max(0,x));
const RED='#ff6b5e';

// ---------- カメラ（1つの動きを最後まで。同じ場所で寄って戻るはしない） ----------
type Cam={a:number[],b:number[],la:number[],lb:number[],fov?:number};
type Shot={id:string,from:number,to:number,cam:Cam};
const C=(a:number[],b:number[],la:number[],lb:number[],fov=36):Cam=>({a,b,la,lb,fov});
const T_START=S(6)-0.15;
const SHOTS:Shot[]=[
  // 1 ハンコが押される：机の上へ、ゆっくり寄る
  {id:'open',from:0,to:S(1)-0.1,cam:C([0.9,1.15,1.7],[0.3,0.95,0.95],[0.05,0.74,0.08],[0.12,0.74,0.1],34)},
  // 2 5つの異変を、1つずつ別の場面で（仕事・禁止・法律・見張り・飼育）。各カットは1方向の動きだけ
  {id:'w1',from:S(1)-0.1,to:S(1)+1.7,cam:C([1.6,1.35,5.3],[0.9,1.25,4.6],[0,0.6,0],[0,0.6,0],36)},
  {id:'w2',from:S(1)+1.7,to:S(1)+4.0,cam:C([-1.6,0.8,2.5],[-0.6,0.75,1.9],[0.7,0.3,0],[0.9,0.3,0],36)},
  {id:'w3',from:S(1)+4.0,to:S(1)+5.7,cam:C([-2.8,1.5,5.4],[-1.8,1.5,4.6],[0,1.1,0],[0,1.15,0],36)},
  {id:'w4',from:S(1)+5.7,to:S(1)+7.2,cam:C([-2.4,0.95,3.0],[1.4,0.95,3.0],[-0.5,0.8,0],[0.9,0.8,0],36)},
  {id:'w5',from:S(1)+7.2,to:S(2)-0.05,cam:C([2.3,1.1,3.0],[0.8,2.4,4.6],[0,0.3,0],[0,0.2,0],36)},
  // 3 論文カード（2D）
  {id:'card',from:S(2)-0.05,to:S(3)-0.05,cam:C([0,0,0],[0,0,0],[0,0,0],[0,0,0])},
  // 4 ハヤトの後ろ姿：肩の後ろから上へ
  {id:'sim',from:S(3)-0.05,to:S(4)-0.1,cam:C([0.7,1.25,2.35],[0.15,1.5,2.7],[0,0.8,0],[0,0.85,0],36)},
  // 5 5つの物が奥の光へ：右から左へ回り込んで引く
  {id:'slide',from:S(4)-0.1,to:S(5)-0.1,cam:C([1.6,1.1,1.5],[-0.3,1.3,2.3],[0.3,0.78,-0.1],[0,0.8,-0.15],36)},
  // 6 ハヤトの手がハンコを押す：手元へ寄る
  {id:'hand',from:S(5)-0.1,to:T_START,cam:C([1.55,1.1,0.7],[1.15,1.0,0.55],[0.1,0.85,0.2],[0.1,0.84,0.2],36)},
  // 7 動く歩道：歩道と同じ速さで前へ進む
  {id:'walk',from:T_START,to:C16_TOTAL,cam:C([0,0,0],[0,0,0],[0,0,0],[0,0,0])},
];
const WALK_V=1.0, WALK_Z0=9;

// ---------- 暗い部屋 ----------
const Night:React.FC<{children?:any,wall?:boolean,fogNear?:number,fogFar?:number}>=({children,wall=true,fogNear=6,fogFar=17})=><group>
  <color attach="background" args={['#0a0c11']}/>
  <fog attach="fog" args={['#0a0c11',fogNear,fogFar]}/>
  <hemisphereLight args={['#8d9bbd','#1c1712',0.55]}/>
  <spotLight position={[0.5,3.4,1.4]} angle={0.5} penumbra={0.85} intensity={36} color="#ffe2b8" distance={14}/>
  <directionalLight position={[-3,3,2]} intensity={0.35} color="#9fb4e8"/>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color="#14171d" roughness={1}/></mesh>
  {wall&&<mesh position={[0,2,-3.2]}><planeGeometry args={[30,8]}/><meshStandardMaterial color="#1b1f29" roughness={1}/></mesh>}
  {children}
</group>;

// ---------- 赤い×（3D、物の上に浮かべる。文字ではない） ----------
const XMark:React.FC<{at:number[],o:number}>=({at,o})=>o<=0.01?null:<group position={[at[0],at[1]+0.2,at[2]]} scale={o} userData={{lintSkip:true}}>
  {[0.785,-0.785].map((r,i)=><mesh key={i} rotation={[0,0,r]}><boxGeometry args={[0.2,0.026,0.026]}/><meshStandardMaterial color="#d9423b" roughness={0.5}/></mesh>)}</group>;

// ---------- 腕＋手（ハンコを持つ） ----------
const Seg:React.FC<{a:number[],b:number[],r:number,color:string}>=({a,b,r,color})=>{
  const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const len=v.length();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.clone().normalize());
  return <mesh position={[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]} quaternion={q} userData={{allowSink:true}}><capsuleGeometry args={[r,Math.max(0.01,len-2*r),6,12]}/><meshStandardMaterial color={color} roughness={0.75}/></mesh>;};
const SLEEVE='#5f87c4',SKIN='#f0d2b4';
const HandHold:React.FC<{hand:number[]}>=({hand})=>{
  const sh=[hand[0]+0.34,hand[1]+0.22,hand[2]+0.95];const el=[hand[0]+0.2,hand[1]+0.2,hand[2]+0.5];
  return <group userData={{lintSkip:true}}><Seg a={sh} b={el} r={0.034} color={SLEEVE}/><Seg a={el} b={[hand[0]+0.012,hand[1]+0.05,hand[2]+0.02]} r={0.028} color={SLEEVE}/>
    <mesh position={[hand[0],hand[1]+0.1,hand[2]]} userData={{allowSink:true}}><sphereGeometry args={[0.04,18,14]}/><meshStandardMaterial color={SKIN} roughness={0.7}/></mesh></group>;};

// ---------- 場面ごとの3D ----------
const HAYATO_S=1.7;
const STAMP=[0.085,0.139]; // 日報の「確認」の枠の中心（日報の中心からの位置）
const Hayato:React.FC<{at:number[],rotY?:number}>=({at,rotY=Math.PI})=><Person at={at} rotY={rotY} s={HAYATO_S} cloth="#6f9fe0" pants="#3f5a94" hair="#2a2018"/>;
const ORB_AT=[0,1.06,-0.6];
const World:React.FC<{id:string,L:number,s:number,dur:number,f:number}>=({id,L,s,dur,f})=>{
  switch(id){
  case 'open': {const press=ramp(L,1.7,2.1)-ramp(L,2.4,3.0);const lift=1-Math.min(1,Math.max(0,press));
    const hy=DESK_TOP+SHEET_T;const imp=ramp(L,2.05,2.1)*1;
    return <Night><Desk/><Report at={[0,DESK_TOP,0.05]} lines={6} imprint={imp} imprintAt={STAMP}/>
      <InkPad at={[-0.45,DESK_TOP,0.1]}/>
      <Hanko at={[STAMP[0],hy+0.002,0.05+STAMP[1]]} lift={lift}/></Night>;}
  case 'w1': {const emp=L<0.4?[]:L<0.8?[0]:L<1.2?[0,1]:[0,1,2];
    return <Night wall={false}><OfficeRow n={3} gap={1.3} empty={emp} seed={2}/></Night>;}
  case 'w2': {const x=-1.4+ramp(L,0,1.3)*1.7;const bar=ramp(L,0.5,1.0);
    return <Night wall={false}><Road len={9} w={1.5} at={[0,0,0]}/>
      <Person at={[x,0.05,0.1]} rotY={Math.PI/2} s={1.1} cloth="#6f9fe0" pants="#3f5a94" hair="#2a2018" walk={L<1.3?L*7:0}/>
      <group scale={[bar,bar,bar]}><Barricade at={[1.1,0.05,0.1]} rotY={Math.PI/2} w={1.5} blink={false}/></group>
      <group scale={[bar,bar,bar]}><Barricade at={[1.1,0.05,-0.75]} rotY={Math.PI/2} w={0.8} blink={false}/></group></Night>;}
  case 'w3': return <Night wall={false}><Diet at={[0,0,0]}/>
      <AiNet2 f={f} p={[0,2.25,0.2]} s={0.24} n={46}/>
      <Person at={[-1.7,0,1.3]} rotY={0.5} s={1.1} cloth="#c97a5a" hair="#2a2018"/><Person at={[1.7,0,1.3]} rotY={-0.5} s={1.1} cloth="#7aa86c" hair="#4a3a28"/></Night>;
  case 'w4': return <Night wall={false}><Road len={12} w={1.5} at={[0,0,0]}/>
      {[-3.2,-1.6,0,1.6,3.2].map((x,i)=><StreetCam key={i} at={[x,0,-1.05]} rotY={Math.PI} look={Math.sin(s*1.2+i)*0.35}/>)}
      <Crowd n={6} cols={3} gap={0.45} at={[-0.6+(s%6)*0.0,0,0.5]} rotY={Math.PI/2} t={s} seed={4}/></Night>;
  case 'w5': return <Night wall={false}><PenRing r={1.15}><Crowd n={9} cols={3} gap={0.4} at={[0,0,0.5]} t={0} seed={9}/></PenRing></Night>;
  case 'sim': return <Night><Desk w={3.6}/><FiveThings/><AiNet2 f={f} p={ORB_AT} s={0.15} n={46}/><Hayato at={[0,0,0.95]}/></Night>;
  case 'slide': {const ks=[0,1,2,3,4].map(i=>ramp(L,0.5+i*1.05,1.9+i*1.05));ks[4]=ramp(L,dur+1,dur+2);
    return <Night><Desk w={3.6}/><BackLight/><FiveThings k={ks}/><AiNet2 f={f} p={ORB_AT} s={0.15} n={46}/><Hayato at={[0,0,0.95]}/></Night>;}
  case 'hand': {const phase=(L%3.6)/3.6; // 押す→持ち上げる→戻す。ゆっくり繰り返さず、1回押して持ち上げて止まる
    const press=ramp(L,0.8,1.2)-ramp(L,1.9,2.6);const lift=1-Math.min(1,Math.max(0,press));
    const hx=STAMP[0],hz=0.05+STAMP[1],hy=DESK_TOP+SHEET_T+0.002+lift*0.12;
    const imp=ramp(L,1.2,1.25);
    return <Night><Desk/><Report at={[0,DESK_TOP,0.05]} lines={7} imprint={imp} imprintAt={STAMP}/><InkPad at={[-0.45,DESK_TOP,0.1]}/>
      <Hanko at={[hx,hy,hz]}/><HandHold hand={[hx,hy+0.05,hz]}/></Night>;}
  case 'walk': {const z=WALK_Z0-WALK_V*L;
    return <Night wall={false} fogNear={5} fogFar={17}>
      <Travelator len={60} t={s} speed={-WALK_V}/>
      <Person at={[0,0,z-2.6]} rotY={Math.PI} s={1.5} cloth="#6f9fe0" pants="#3f5a94" hair="#2a2018"/>
      {Array.from({length:22},(_,i)=>{const lz=Math.floor(z/3)*3-3*(i-3);return <mesh key={i} position={[0,2.5,lz]} userData={{lintSkip:true}}><boxGeometry args={[1.5,0.06,0.18]}/><meshStandardMaterial color="#e8dcc0" emissive="#e8dcc0" emissiveIntensity={0.55}/></mesh>;})}
      </Night>;}
  default: return null;}
};

// ---------- 画面（2D） ----------
const BIG:React.CSSProperties={position:'absolute',left:0,right:0,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #000',paintOrder:'stroke fill' as any,whiteSpace:'nowrap',letterSpacing:'0.04em'};
const CHIPS=['仕事がなくなる','禁止される','法律をAIが決める','見張られる','飼われる'];
const Overlay:React.FC<{id:string,L:number,s:number,dur:number}>=({id,L,s,dur})=>{
  switch(id){
  case 'open': return <>
    <div style={{...BIG,left:'40%',top:56,fontSize:64,opacity:ramp(L,0.9,1.3)}}>超知能に支配されるまで</div>
    <div style={{...BIG,left:'40%',top:150,fontSize:170,opacity:ramp(L,1.1,1.5)}}>45年</div>
    <div style={{...BIG,left:'40%',top:360,fontSize:96,opacity:ramp(L,3.4,3.8)}}>命令<span style={{color:RED}}>　0回</span></div></>;
  case 'w1': case 'w2': case 'w3': case 'w4': case 'w5': {const cuts=[0.55,1.9,4.1,5.8,7.3];
    return <div style={{position:'absolute',left:0,right:0,top:46,display:'flex',justifyContent:'center',gap:16}}>
      {CHIPS.map((c,i)=><div key={i} style={{padding:'10px 22px',borderRadius:8,background:'rgba(18,20,26,0.88)',border:`3px solid ${RED}`,fontFamily:SANS,fontWeight:800,fontSize:40,color:'#fff',whiteSpace:'nowrap',opacity:ramp(s,S(1)+cuts[i],S(1)+cuts[i]+0.25)}}>{c}</div>)}</div>;}
  case 'card': {const o=ramp(L,0,0.35);
    return <AbsoluteFill style={{background:'#eef1f5',opacity:o,transform:`scale(${1+0.03*clamp01(L/dur)})`}}>
      <div style={{position:'absolute',left:110,top:84,padding:'8px 22px',borderRadius:8,background:'#2e7d4f',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:40,whiteSpace:'nowrap',opacity:ramp(L,0.3,0.7)}}>実際にある論文（事実）　2025年1月</div>
      <div style={{position:'absolute',left:110,top:200,fontWeight:900,fontSize:104,color:'#1d2430',fontFamily:'Arial,"Liberation Sans",'+SANS,whiteSpace:'nowrap',opacity:ramp(L,0.5,0.9)}}>Gradual Disempowerment</div>
      <div style={{position:'absolute',left:110,top:340,fontFamily:SANS,fontWeight:800,fontSize:56,color:'#566174',whiteSpace:'nowrap',opacity:ramp(L,1.2,1.6)}}>日本語にすると「少しずつ、力を失う」</div>
      <div style={{position:'absolute',left:110,top:470,fontFamily:SANS,fontWeight:700,fontSize:44,color:'#1d2430',whiteSpace:'nowrap',opacity:ramp(L,2.2,2.6)}}>研究者6人の論文（Kulveit ほか）　arXiv:2501.16946</div>
      <div style={{position:'absolute',left:110,top:600,right:110,fontFamily:SANS,fontWeight:700,fontSize:40,color:'#1d2430',lineHeight:1.5,opacity:ramp(L,5.0,5.5),borderLeft:'10px solid #c4373d',paddingLeft:28}}>
        “…the effect can be driven not by any deliberate or even agentic action by AIs”<br/><span style={{fontSize:44,fontWeight:800,color:'#c4373d'}}>AIが、わざと何かをしなくても、起こりうる</span></div>
    </AbsoluteFill>;}
  case 'slide': {const t0=dur-2.6;
    return <div style={{...BIG,top:120,fontSize:84,opacity:ramp(L,t0,t0+0.5)}}>超知能に支配された日、<br/><span style={{color:RED}}>ハヤトは気づかなかった</span></div>;}
  case 'hand': return <div style={{position:'absolute',left:'3.5%',bottom:'22%',padding:'8px 20px',borderRadius:8,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:800,fontSize:36,color:'#1d2430',whiteSpace:'nowrap',opacity:ramp(L,0.3,0.7)}}>ハヤト　35歳（架空の人物）</div>;
  default: return null;}
};

// ---------- 字幕 ----------
const subOf=(s:number)=>{for(const l of LN){if(s>=l.start&&s<l.start+l.dur+0.3){const parts=l.text.split('。').filter(Boolean).map(p=>p+'。');const tot=parts.reduce((a,p)=>a+p.length,0);
  let t=l.start;for(const p of parts){const d=l.dur*p.length/tot;if(s<t+d)return p.replace(/。$/,'');t+=d;}return parts[parts.length-1].replace(/。$/,'');}}return '';};
const Sub:React.FC<{text:string}>=({text})=>
  <div style={{position:'absolute',left:'8%',right:'8%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill' as any,lineHeight:1.35}}>{text}</div>;

export const Cine16:React.FC<{only?:number}>=({only})=>{
  const f=useCurrentFrame();const s=only!==undefined?only:f/FPS;
  const sh=SHOTS.find(x=>s>=x.from&&s<x.to)||SHOTS[SHOTS.length-1];
  const L=s-sh.from,dur=sh.to-sh.from;const k=ramp(L,0,dur);
  let cam=sh.cam;let pos:[number,number,number],look:[number,number,number];
  if(sh.id==='walk'){const z=WALK_Z0-WALK_V*L;pos=[0.12,0.95,z+0.2];look=[0,0.85,z-3.2];}
  else{look=mix3(cam.la,cam.lb,k);pos=mix3(cam.a,cam.b,k);}
  const bright=sh.id==='card';
  return <AbsoluteFill style={{background:'#0a0c11'}}>
    {LN.map((l,i)=><Sequence key={i} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+4}><Audio src={staticFile(`z16b/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {!bright&&<ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,2,8],near:0.02,far:120}}>
      <SoftCam pos={pos} look={look} fov={cam.fov||36}/>
      <World id={sh.id} L={L} s={s} dur={dur} f={f}/>
      {LINT&&<SceneLint s={s} tag={'3D'}/>}
    </ThreeCanvas>}
    <TextRoot>
      <Overlay id={sh.id} L={L} s={s} dur={dur}/>
      {s>=S(3)-0.05&&<div style={{position:'absolute',left:'3.5%',top:'4%',padding:'6px 16px',borderRadius:6,background:'rgba(24,28,36,0.88)',border:'2px solid #7f8aa0',fontFamily:SANS,fontWeight:800,fontSize:30,color:'#fff',whiteSpace:'nowrap',opacity:ramp(s,S(3)-0.05,S(3)+0.4)}}>SIMULATION　ここから先は作り話</div>}
      {subOf(s)&&<Sub text={subOf(s)}/>}
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    <Grain f={f}/>
  </AbsoluteFill>;};

export const RootC16=()=>(<>
  <Composition id="Cine16" component={Cine16} durationInFrames={C16_DUR} fps={30} width={1920} height={1080}/>
</>);
