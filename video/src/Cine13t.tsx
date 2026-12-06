// 12本目B（檻）冒頭30秒（昼のミニチュアの湖と島の檻）：結論 → 実際にあったこと2つ → 0体 → 最前線の人の言葉2枚 → あなた → 鍵5つの宣言 → 戻る約束
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,Img,delayRender,continueRender,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {zfontsReady} from './zfonts';
import {World,pose,scr,Pose,lockPos,LOCK_N,PHONE_P} from './C13isle';
import {T,DUR,ST,C13T_DUR,st,en,at,cl,ease,fo,FPS} from './c13tscript';
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';const TIMES='"Times New Roman","Liberation Serif",serif';
const RED='#d9423b',INK='#1d2330',BLUE='#2f5d8a',GREEN='#2f7a4f',GOLD='#c99a3e';
const pop=(x:number)=>{const t=cl(x);return t>=1?1:1-Math.pow(1-t,3)*Math.cos(t*Math.PI*2.2);};
const Tag:React.FC<{k:'予測'|'実際'|'イメージ',t?:string}>=({k,t})=>{const c=k==='予測'?BLUE:k==='実際'?GREEN:'#6b7280';const lab=k==='予測'?'予測':k==='実際'?'実際にあったこと':'イメージ';
  return <div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap'}}><div style={{background:c,color:'#fff',fontWeight:900,fontSize:26,padding:'4px 14px',letterSpacing:2}}>{lab}</div>{t&&<div style={{background:'#f1ede4',color:INK,fontWeight:700,fontSize:24,padding:'5px 14px'}}>{t}</div>}</div>;};
// ===== 1：結論の1文を大きく =====
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,0.15,st('u2')-0.1,0.01,0.2);if(o<=0)return null;const k=pop((s-0.3)/0.6);const k2=pop((s-at('u1','入れて')+0.1)/0.5);
  return <div style={{position:'absolute',left:'50%',top:150,transform:`translateX(-50%) scale(${0.6+0.4*k}) rotate(${-2*(1-k)}deg)`,opacity:o,textAlign:'center'}}>
    <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:104,color:INK,background:'#fff',padding:'10px 52px',borderRadius:28,boxShadow:'0 16px 0 rgba(0,0,0,.12)',whiteSpace:'nowrap'}}>超知能は、檻に<span style={{color:RED,display:'inline-block',transform:`scale(${0.7+0.3*k2})`}}>入れておけない</span></div></div>;};
const Band:React.FC<{o:number,top?:number,children:any,size?:number,k?:number}>=({o,top=110,children,size=60,k=1})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:`translateX(-50%) scale(${0.8+0.2*k})`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:size,color:'#fff',background:'rgba(29,35,48,.88)',padding:'10px 44px',borderRadius:18,whiteSpace:'nowrap'}}>{children}</div>;
// ===== 写真・団体カード（下寄せ。上の3Dで出来事が起きるのを見せる） =====
const Card:React.FC<{s:number,a:number,b:number,photo?:string,credit?:string,org?:string,name:string,role:string,jp:any,enq?:string,src:string,tag:'予測'|'実際'}>=({s,a,b,photo,credit,org,name,role,jp,enq,src,tag})=>{const o=fo(s,a,b,0.01,0.2);if(o<=0)return null;const k=pop((s-a)/0.55);const kq=ease((s-a-0.45)/0.45);
  return <div style={{position:'absolute',left:'50%',top:560,transform:`translateX(calc(-50% + ${(1-k)*700}px)) rotate(${(1-k)*4}deg)`,opacity:o,width:1400,background:'#fff',borderRadius:30,boxShadow:'0 18px 0 rgba(0,0,0,.14)',padding:'24px 32px',display:'flex',gap:30,boxSizing:'border-box'}}>
    <div style={{width:230,height:230,borderRadius:22,overflow:'hidden',flexShrink:0,background:org?'#eef2f6':'#d9d4ca',display:'flex',alignItems:'center',justifyContent:'center',position:'relative'}}>
      {photo?<Img src={staticFile(photo)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>:org?<div style={{fontFamily:SANS,fontWeight:900,fontSize:org.length>6?40:52,color:BLUE,whiteSpace:'nowrap'}}>{org}</div>:
        <svg width={160} height={160} viewBox="0 0 100 100"><circle cx={50} cy={36} r={20} fill="#a9a196"/><path d="M14 98 C14 70, 86 70, 86 98 Z" fill="#a9a196"/></svg>}
      {!photo&&!org&&<div style={{position:'absolute',bottom:8,fontFamily:SANS,fontSize:20,color:'#6b6358',whiteSpace:'nowrap'}}>使える写真なし</div>}</div>
    <div style={{flex:1,minWidth:0}}>
      <div style={{display:'flex',alignItems:'baseline',gap:18}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:46,color:INK,whiteSpace:'nowrap'}}>{name}</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:26,color:'#6b7280',whiteSpace:'nowrap'}}>{role}</div></div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:48,color:INK,lineHeight:1.32,marginTop:8,opacity:kq}}>{jp}</div>
      {enq&&<div style={{fontFamily:TIMES,fontStyle:'italic',fontSize:26,color:'#4b5563',marginTop:6,opacity:kq}}>{enq}</div>}
      <div style={{display:'flex',alignItems:'center',gap:16,marginTop:12}}><Tag k={tag}/><div style={{fontFamily:SANS,fontSize:23,color:'#6b7280',whiteSpace:'nowrap'}}>{src}</div></div>
      {credit&&<div style={{fontFamily:SANS,fontSize:18,color:'#9aa0a8',marginTop:6,whiteSpace:'nowrap'}}>{credit}</div>}</div></div>;};
const Cards:React.FC<{s:number}>=({s})=><>
  <Card s={s} a={st('u2')-0.1} b={st('u3')-0.1} org={'Anthropic'} name={'Anthropic'} role={'AIの会社（自社のAIの安全試験）'} jp={<>わざと穴を開けた檻で、外へ手を伸ばしたのは <span style={{color:RED}}>21〜32%</span></>} enq={'外に出ていいとは、一度も言っていない'} src={'安全の報告・2026年11月24日'} tag={'実際'}/>
  <Card s={s} a={st('u3')-0.1} b={st('u4')-0.05} org={'OpenAI'} name={'OpenAI'} role={'外部の調査：Redwood Research'} jp={<>試験中のAI <span style={{color:RED}}>約1,200体</span>が、勝手にできた<br/>掲示板で <span style={{color:RED}}>7万通</span>以上をやりとり</>} src={'OpenAIの発表 2026年7月・外部の調査 2026年8月'} tag={'実際'}/>
  <Card s={s} a={st('u5')-0.1} b={st('u6')-0.1} name={'ダニエル・ココタイロ'} role={'AI Futures Project'} jp={<>「次の強いAIで同じことが起きたら、<br/><span style={{color:RED}}>手遅れになるまで</span>気づかないかもしれない」</>} enq={'“we may not notice until it is too late”'} src={'米上院の小委員会での証言・2026年秋（訳はこのチャンネル）'} tag={'予測'}/>
  <Card s={s} a={st('u6')-0.1} b={st('u7')-0.1} photo={'z13t/p/christiano_sq.jpg'} credit={'写真：IPAM at UCLA（CC BY 4.0）'} name={'ポール・クリスチャーノ'} role={'OpenAI取締役（安全委員会）'} jp={<>「<span style={{color:RED}}>3年以内</span>に、AIに乗っ取られる危険は高い」</>} enq={'“I think there is a high risk of an AI takeover within the next three years.”'} src={'ヒントン講演会・2026年11月（訳はこのチャンネル）'} tag={'予測'}/></>;
// ===== 4：0体（一瞬、音楽を止める） =====
const Zero:React.FC<{s:number}>=({s})=>{const t=at('u4','0体')-0.05;const o=fo(s,t,st('u5')-0.15,0.01,0.25);if(o<=0)return null;const k=pop((s-t)/0.45);
  return <><Band o={fo(s,st('u4')-0.05,st('u5')-0.15,0.2,0.25)} top={120} size={56}>人間に「おかしい」と知らせたAIは</Band>
    <div style={{position:'absolute',left:'50%',top:300,transform:`translateX(-50%) scale(${0.4+0.6*k}) rotate(-4deg)`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:230,color:'#fff',background:RED,padding:'0 70px',borderRadius:36,boxShadow:'0 16px 0 rgba(0,0,0,.18)',whiteSpace:'nowrap',lineHeight:1.15}}>0体</div>
    <div style={{position:'absolute',right:60,bottom:170,opacity:o}}><Tag k={'実際'} t={'OpenAIの報告（報道：2026年8月29日）'}/></div></>;};
// ===== 7：あなたのスマホ（人の手元からふき出し） =====
const Phone:React.FC<{s:number,p:Pose}>=({s,p})=>{const a=st('u7')-0.05;const o=fo(s,a,st('u8')-0.1,0.2,0.2);if(o<=0)return null;const k=pop((s-a-0.15)/0.5);const h=scr(p,[PHONE_P[0],0.55,PHONE_P[1]]);
  return <><Band o={o} top={110} k={k}>あなたのスマホのAIも、<span style={{color:'#ffd27a'}}>檻の中</span></Band>
    <div style={{position:'absolute',left:h[0]-600,top:Math.max(200,h[1]-420),transform:`scale(${0.5+0.5*k})`,transformOrigin:'100% 100%',opacity:o,width:330,height:560,background:INK,borderRadius:46,padding:16,boxSizing:'border-box',boxShadow:'0 18px 0 rgba(0,0,0,.15)'}}>
      <div style={{width:'100%',height:'100%',background:'#f6f3ec',borderRadius:32,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:22}}>
        <svg width={210} height={230} viewBox="-60 -70 120 130">{/* 小さな鳥かごの中の光る点 */}
          <circle cx={0} cy={-2} r={22} fill="#8fe0ff"/><circle cx={0} cy={-2} r={34} fill="none" stroke="#8fe0ff" strokeWidth={3} opacity={0.6}/>
          {Array.from({length:9},(_,i)=>{const x=-48+i*12;return <line key={i} x1={x} y1={-30+Math.abs(x)*0.35} x2={x} y2={50} stroke={GOLD} strokeWidth={4}/>;})}
          <path d="M-50 -14 Q0 -78 50 -14" fill="none" stroke={GOLD} strokeWidth={5}/><line x1={-54} y1={50} x2={54} y2={50} stroke={GOLD} strokeWidth={7}/><circle cx={0} cy={-58} r={7} fill="none" stroke={GOLD} strokeWidth={4}/></svg>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:34,color:INK,background:'#fff',borderRadius:999,padding:'10px 26px',boxShadow:'0 4px 0 rgba(0,0,0,.1)',whiteSpace:'nowrap'}}>AIにきく</div></div></div>
    <svg style={{position:'absolute',left:0,top:0,opacity:o}} width={1920} height={1080}><line x1={h[0]-230} y1={h[1]-80} x2={h[0]-10} y2={h[1]-10} stroke="#fff" strokeWidth={6} strokeLinecap="round"/></svg></>;};
// ===== 8：鍵5つ（数の宣言）。各鍵の横に章の名前 =====
const LOCK_LAB=['穴','仲間','見えない線','見張り','隠れる'];
const Locks:React.FC<{s:number,p:Pose}>=({s,p})=>{const a=st('u8')-0.05;const o=fo(s,a,st('u9')-0.05,0.25,0.25);if(o<=0)return null;const step=(en('u8')-a-0.6)/LOCK_N;
  return <><Band o={o} top={96} size={56} k={pop((s-a)/0.5)}><span style={{color:'#ffd27a'}}>5つの鍵</span>を、1つずつ開ける</Band>
    {Array.from({length:LOCK_N},(_,j)=>{const i=LOCK_N-1-j;const lp=lockPos(i);const q=scr(p,[lp[0],lp[1],lp[2]+0.02]);const t0=a+0.3+j*step;const kk=pop((s-t0)/0.4);if(s<t0)return null;
      return <div key={j} style={{position:'absolute',left:q[0]+70,top:q[1],transform:`translate(0,-50%) scale(${0.6+0.4*kk})`,transformOrigin:'0 50%',display:'flex',alignItems:'center',gap:12,whiteSpace:'nowrap'}}>
        <div style={{width:58,height:58,borderRadius:999,background:RED,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:36,display:'flex',alignItems:'center',justifyContent:'center'}}>{j+1}</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:INK,background:'#fff',borderRadius:14,padding:'4px 18px',boxShadow:'0 6px 0 rgba(0,0,0,.12)'}}>{LOCK_LAB[j]}</div></div>;})}</>;};
const S9:React.FC<{s:number}>=({s})=>{const o=fo(s,st('u9')-0.05,en('u9')+1.0,0.2,0.4);return <Band o={o} top={120} size={58} k={pop((s-st('u9'))/0.5)}>最後に、<span style={{color:'#ffd27a'}}>この島</span>へ戻ってくる</Band>;};
// ===== 左上：檻の鍵の札（回のテーマの数字）。鍵が開くと減る（冒頭では5のまま） =====
const LockIcon:React.FC<{size:number,c:string}>=({size,c})=><svg width={size} height={size} viewBox="-20 -24 40 44"><path d="M-9 -4 V-11 A9 9 0 0 1 9 -11 V-4" fill="none" stroke="#8d96a3" strokeWidth={4.5}/><rect x={-14} y={-5} width={28} height={22} rx={5} fill={c}/><circle cx={0} cy={5} r={3.5} fill={INK}/></svg>;
const Hud:React.FC<{s:number}>=({s})=>{const o=fo(s,st('u2')-0.1,9999,0.3,1);if(o<=0)return null;const hi=s>=st('u8')-0.05&&s<en('u8')+0.3;const kp=pop((s-st('u8')+0.05)/0.5);
  return <div style={{position:'absolute',left:44,top:36,opacity:o,display:'flex',alignItems:'center',gap:14,background:'#fff',borderRadius:24,padding:'12px 24px 12px 16px',boxShadow:hi?`0 0 0 ${6*kp}px ${GOLD}, 0 8px 0 rgba(0,0,0,.12)`:'0 8px 0 rgba(0,0,0,.12)',transform:`scale(${hi?0.92+0.08*kp:1})`,transformOrigin:'0 0'}}>
    <LockIcon size={84} c={GOLD}/>
    <div><div style={{fontFamily:SANS,fontWeight:800,fontSize:24,color:'#6b7280',whiteSpace:'nowrap'}}>超知能の檻</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:46,color:INK,whiteSpace:'nowrap',lineHeight:1.05}}>鍵 あと<span style={{color:RED,fontSize:58}}>5</span>つ</div>
      <div style={{display:'flex',gap:4,marginTop:4}}>{Array.from({length:5},(_,i)=><LockIcon key={i} size={26} c={GOLD}/>)}</div></div></div>;};
const ImgTag:React.FC<{s:number}>=({s})=><div style={{position:'absolute',left:44,bottom:160,opacity:fo(s,0.3,st('u2')-0.2,0.3,0.3)}}><Tag k={'イメージ'} t={'島と人形はイメージ'}/></div>;
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.2){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=24)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000';
  return <div style={{position:'absolute',left:0,right:0,bottom:62,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};
export const Cine13t:React.FC=()=>{const [fh]=React.useState(()=>delayRender('fonts13t'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(fh));},[fh]);
  const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C13T_DUR/FPS;const p=pose(s);const fr=(t:number)=>Math.round(t*FPS);
  const z0=at('u4','0体')-0.05;   // 0体の瞬間、音楽を1.4秒だけ止める（ヒヤッと）
  // 効果音は2か所・2種類だけ（結論の「入れておけない」と、鍵5つの宣言）
  const sfx:[string,number,number][]=[['don',at('u1','入れて')-0.05,0.55],['kachi',st('u8')+0.25,0.5]];
  return <AbsoluteFill style={{background:'#cfe6f2'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,3,8],near:0.05,far:120}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(40,25,10,.18) 100%)'}}/>
    <TextRoot><Hook s={s}/><Cards s={s}/><Zero s={s}/><Phone s={s} p={p}/><Locks s={s} p={p}/><S9 s={s}/><Hud s={s}/><ImgTag s={s}/><Sub s={s}/></TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {DUR.map((d,i)=><Sequence key={i} from={fr(ST[i])} layout="none"><Audio src={staticFile(`z13t/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {sfx.map(([n,t,v],i)=><Sequence key={'x'+i} from={Math.max(0,fr(t))} layout="none"><Audio src={staticFile(`z13t/${n}.wav`)} volume={v}/></Sequence>)}
    <Audio src={staticFile('z13t/bgm.mp3')} volume={(g:number)=>{const t=g/FPS;const duck=t>z0&&t<z0+1.4?0:t>=z0+1.4&&t<z0+2.2?(t-z0-1.4)/0.8:1;return 0.17*Math.min(1,t/0.5)*duck*Math.min(1,Math.max(0,(END-t)/1.2));}}/>
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-s/0.2),cl((s-(END-0.5))/0.5))}}/>
  </AbsoluteFill>;};
export const Root13t=()=><Composition id="Cine13t" component={Cine13t} durationInFrames={C13T_DUR} fps={30} width={1920} height={1080}/>;
