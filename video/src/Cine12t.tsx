// 12本目A 冒頭30秒（昼のミニチュアの町）：結論 → 最前線の人の写真カード連打 → 数の宣言（4つの季節） → 戻る約束
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,Img,delayRender,continueRender,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {zfontsReady} from './zfonts';
import {World,pose,scr,Pose,CT,PAGE_Y,monthAt,seasonOf,SEASON_C} from './C12town';
import {T,DUR,ST,CT_DUR,st,en,at,cl,ease,fo,FPS} from './c12tscript';
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';const TIMES='"Times New Roman","Liberation Serif",serif';
const RED='#d9423b',INK='#1d2330',BLUE='#2f5d8a',GREEN='#2f7a4f',ORANGE='#f08a3c';
const pop=(x:number)=>{const t=cl(x);return t>=1?1:1-Math.pow(1-t,3)*Math.cos(t*Math.PI*2.2);};
const Tag:React.FC<{k:'予測'|'実際'|'イメージ',t?:string}>=({k,t})=>{const c=k==='予測'?BLUE:k==='実際'?GREEN:'#6b7280';const lab=k==='予測'?'予測':k==='実際'?'実際にあったこと':'イメージ';
  return <div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap'}}><div style={{background:c,color:'#fff',fontWeight:900,fontSize:26,padding:'4px 14px',letterSpacing:2}}>{lab}</div>{t&&<div style={{background:'#f1ede4',color:INK,fontWeight:700,fontSize:24,padding:'5px 14px'}}>{t}</div>}</div>;};
// ===== 1：結論の1文を大きく =====
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,0.15,st('t2')-0.1,0.01,0.2);if(o<=0)return null;const k=pop((s-0.3)/0.6);const k2=pop((s-at('t1','12か月')+0.1)/0.5);
  return <div style={{position:'absolute',left:'50%',top:170,transform:`translateX(-50%) scale(${0.6+0.4*k}) rotate(${-2*(1-k)}deg)`,opacity:o,textAlign:'center'}}>
    <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:118,color:INK,background:'#fff',padding:'10px 56px',borderRadius:28,boxShadow:'0 16px 0 rgba(0,0,0,.12)',whiteSpace:'nowrap'}}>超知能まで、あと<span style={{color:RED,display:'inline-block',transform:`scale(${0.7+0.3*k2})`}}>12か月</span></div></div>;};
const Band:React.FC<{o:number,top?:number,children:any,size?:number,k?:number}>=({o,top=110,children,size=64,k=1})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:`translateX(-50%) scale(${0.8+0.2*k})`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:size,color:'#fff',background:'rgba(29,35,48,.88)',padding:'10px 44px',borderRadius:18,whiteSpace:'nowrap'}}>{children}</div>;
const S2:React.FC<{s:number}>=({s})=>{const o=fo(s,st('t2')-0.05,st('t3')-0.15,0.2,0.15);return <Band o={o} k={pop((s-st('t2'))/0.5)}>言っているのは、<span style={{color:'#ffd27a'}}>AIの最前線</span>の人たち</Band>;};
// ===== 2〜4：写真カードを連打（右から弾んで入る） =====
const Card:React.FC<{s:number,a:number,b:number,photo?:string,credit?:string,org?:boolean,name:string,role:string,jp:any,enq?:string,src:string,tag:'予測'|'実際'}>=({s,a,b,photo,credit,org,name,role,jp,enq,src,tag})=>{const o=fo(s,a,b,0.01,0.2);if(o<=0)return null;const k=pop((s-a)/0.55);const kq=ease((s-a-0.5)/0.5);
  return <div style={{position:'absolute',left:'50%',top:470,transform:`translateX(calc(-50% + ${(1-k)*700}px)) rotate(${(1-k)*4}deg)`,opacity:o,width:1380,background:'#fff',borderRadius:30,boxShadow:'0 18px 0 rgba(0,0,0,.14)',padding:'28px 34px',display:'flex',gap:34,boxSizing:'border-box'}}>
    <div style={{width:250,height:250,borderRadius:22,overflow:'hidden',flexShrink:0,background:org?'#e8f0f7':'#d9d4ca',display:'flex',alignItems:'center',justifyContent:'center',position:'relative'}}>
      {photo?<Img src={staticFile(photo)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>:org?<div style={{fontFamily:SANS,fontWeight:900,fontSize:64,color:BLUE,whiteSpace:'nowrap'}}>{name}</div>:
        <svg width={170} height={170} viewBox="0 0 100 100"><circle cx={50} cy={36} r={20} fill="#a9a196"/><path d="M14 98 C14 70, 86 70, 86 98 Z" fill="#a9a196"/></svg>}
      {!photo&&!org&&<div style={{position:'absolute',bottom:8,fontFamily:SANS,fontSize:20,color:'#6b6358',whiteSpace:'nowrap'}}>使える写真なし</div>}</div>
    <div style={{flex:1,minWidth:0}}>
      <div style={{display:'flex',alignItems:'baseline',gap:18}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:48,color:INK,whiteSpace:'nowrap'}}>{name}</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#6b7280',whiteSpace:'nowrap'}}>{role}</div></div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:52,color:INK,lineHeight:1.35,marginTop:10,opacity:kq}}>{jp}</div>
      {enq&&<div style={{fontFamily:TIMES,fontStyle:'italic',fontSize:28,color:'#4b5563',marginTop:8,opacity:kq}}>{enq}</div>}
      <div style={{display:'flex',alignItems:'center',gap:16,marginTop:14}}><Tag k={tag}/><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280',whiteSpace:'nowrap'}}>{src}</div></div>
      {credit&&<div style={{fontFamily:SANS,fontSize:18,color:'#9aa0a8',marginTop:6,whiteSpace:'nowrap'}}>{credit}</div>}</div></div>;};
const Cards:React.FC<{s:number}>=({s})=><>
  <Card s={s} a={st('t3')-0.1} b={st('t4')-0.1} name={'ダニエル・ココタイロ'} role={'AIの未来を予想する研究団体'} jp={<>人間を超えるAI研究者は<br/><span style={{color:RED}}>2027年5月</span>（いちばんありそうな時期）</>} src={'AI Futures Project・2026年11月10日'} tag={'予測'}/>
  <Card s={s} a={st('t4')-0.1} b={st('t5')-0.1} photo={'z12t/p/christiano_sq.jpg'} credit={'写真：IPAM at UCLA（CC BY 4.0）'} name={'ポール・クリスチャーノ'} role={'OpenAI取締役（安全委員会）'} jp={<>「この<span style={{color:RED}}>6〜12か月</span>でも、AIに乗っ取られる危険は小さくない」</>} enq={'“I think there\'s meaningful risk even in the next six to 12 months.”'} src={'トロントでの講演・2026年11月（訳はこのチャンネル）'} tag={'予測'}/>
  <Card s={s} a={st('t5')-0.1} b={st('t6')-0.15} org name={'METR'} role={'AIを外から調べる非営利の団体'} jp={<>Anthropic社内で、AIの能力の伸びが<br/>それまでの<span style={{color:RED}}>約1.9倍</span>に</>} src={'報告書・2026年11月5日'} tag={'実際'}/></>;
const Speed2x:React.FC<{s:number}>=({s})=>{const t=at('t5','2倍速')-0.1;const o=fo(s,t,st('t6')-0.15,0.01,0.2);if(o<=0)return null;const k=pop((s-t)/0.5);
  return <div style={{position:'absolute',left:'50%',top:150,transform:`translateX(-50%) scale(${0.5+0.5*k}) rotate(${-3}deg)`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:150,color:'#fff',background:RED,padding:'0 50px',borderRadius:30,boxShadow:'0 14px 0 rgba(0,0,0,.15)',whiteSpace:'nowrap'}}>2倍速</div>;};
// ===== 5：数の宣言（4つの季節）。カレンダーの月を画面に重ねる =====
const CalTxt:React.FC<{s:number,p:Pose}>=({s,p})=>{const m=monthAt(s);const c=scr(p,[CT.x,PAGE_Y+CT.H/2-CT.H*0.13,CT.z-0.015]);const l=scr(p,[CT.x-CT.W/2,PAGE_Y,CT.z]),r=scr(p,[CT.x+CT.W/2,PAGE_Y,CT.z]);const w=r[0]-l[0];
  if(c[2]>1||c[0]<80||c[0]>1840||c[1]<40||c[1]>1040||w<60)return null;const y=m===0?'2026年':'2027年';const mm=m===0?12:m;
  return <div style={{position:'absolute',left:c[0],top:c[1],transform:'translate(-50%,-50%)',fontFamily:SANS,fontWeight:900,color:'#fff',whiteSpace:'nowrap',lineHeight:1}}><span style={{fontSize:w*0.1,marginRight:w*0.03}}>{y}</span><span style={{fontSize:w*0.2}}>{mm}月</span></div>;};
const Seasons:React.FC<{s:number}>=({s})=>{const o=fo(s,st('t6')-0.05,st('t7')-0.05,0.25,0.25);if(o<=0)return null;const m=monthAt(s);const cur=m===0?-1:seasonOf(m);
  return <div style={{position:'absolute',left:'50%',top:110,transform:'translateX(-50%)',opacity:o,display:'flex',alignItems:'center',gap:18}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',background:'rgba(29,35,48,.88)',padding:'8px 30px',borderRadius:18,whiteSpace:'nowrap'}}>来年の<span style={{color:'#ffd27a'}}>4つ</span>の季節</div>
    {['春','夏','秋','冬'].map((n,i)=>{const seen=(cur>=i&&i<3&&cur!==3)||(cur===3&&m>=12)||(i<3&&m>=9&&i<=2)||(cur>i&&cur!==3);const on=cur===i;const k=on?1.15:1;
      return <div key={n} style={{width:96,height:96,borderRadius:22,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:58,color:'#fff',background:on||seen?SEASON_C[i]:'rgba(29,35,48,.55)',transform:`scale(${k})`,boxShadow:on?`0 0 0 6px #fff`:'none',whiteSpace:'nowrap'}}>{n}</div>;})}</div>;};
const S7:React.FC<{s:number}>=({s})=>{const o=fo(s,st('t7')-0.05,en('t7')+1.0,0.2,0.4);return <Band o={o} top={120} size={58} k={pop((s-st('t7'))/0.5)}>最後の<span style={{color:'#9cc3ff'}}>冬</span>に、<span style={{color:'#ffd27a'}}>この広場</span>へ戻ってくる</Band>;};
// ===== 左上：あと12か月の時計の札（回のテーマの数字）。右上：再生速度 =====
const Hud:React.FC<{s:number}>=({s})=>{const o=fo(s,st('t2')-0.1,9999,0.3,1);if(o<=0)return null;const sp=s>=at('t5','2倍速')-0.1;const kp=pop((s-(at('t5','2倍速')-0.1))/0.5);
  return <><div style={{position:'absolute',left:44,top:36,opacity:o,display:'flex',alignItems:'center',gap:14,background:'#fff',borderRadius:24,padding:'10px 22px 10px 12px',boxShadow:'0 8px 0 rgba(0,0,0,.12)'}}>
      <svg width={92} height={92} viewBox="-50 -50 100 100">{Array.from({length:12},(_,i)=>{const a=(i/12)*Math.PI*2-Math.PI/2;return <circle key={i} cx={Math.cos(a)*36} cy={Math.sin(a)*36} r={7} fill={RED}/>;})}<circle r={20} fill={INK}/></svg>
      <div><div style={{fontFamily:SANS,fontWeight:800,fontSize:24,color:'#6b7280',whiteSpace:'nowrap'}}>超知能まで</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:48,color:INK,whiteSpace:'nowrap',lineHeight:1.05}}>あと<span style={{color:RED,fontSize:60}}>12</span>か月</div></div></div>
    <div style={{position:'absolute',right:44,top:40,opacity:o,display:'flex',alignItems:'center',gap:10,background:sp?RED:'#fff',borderRadius:999,padding:'8px 26px 8px 12px',boxShadow:'0 8px 0 rgba(0,0,0,.12)',transform:`scale(${sp?0.85+0.15*kp:1})`}}>
      <svg width={56} height={56} viewBox="-30 -30 60 60"><circle r={26} fill={sp?'#fff':INK}/><polygon points="-8,-13 -8,13 14,0" fill={sp?RED:'#fff'}/></svg><div style={{fontFamily:SANS,fontWeight:900,fontSize:48,color:sp?'#fff':INK,whiteSpace:'nowrap'}}>{sp?'1.9x':'1.0x'}</div></div></>;};
const ImgTag:React.FC<{s:number}>=({s})=><div style={{position:'absolute',left:44,bottom:160,opacity:fo(s,0.3,st('t3')-0.2,0.3,0.3)}}><Tag k={'イメージ'} t={'町と人形はイメージ'}/></div>;
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.2){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=24)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000';
  return <div style={{position:'absolute',left:0,right:0,bottom:62,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};
export const Cine12t:React.FC=()=>{const [fh]=React.useState(()=>delayRender('fonts12t'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(fh));},[fh]);
  const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=CT_DUR/FPS;const p=pose(s);const fr=(t:number)=>Math.round(t*FPS);
  const flips=Array.from({length:12},(_,i)=>st('t6')+0.2+(en('t6')+0.3-st('t6')-0.2)*i/12);
  const sfx:[string,number,number][]=[['pon',0.3,0.8],['don',at('t1','12か月'),0.6],['pon',st('t2'),0.5],['shu',st('t3')-0.1,0.6],['pon',st('t3')+0.35,0.6],['shu',st('t4')-0.1,0.6],['pon',st('t4')+0.35,0.6],['shu',st('t5')-0.1,0.6],['don',at('t5','2倍速'),0.8],...flips.map(t=>['kachi',t,0.45] as [string,number,number]),['pon',st('t7'),0.6]];
  return <AbsoluteFill style={{background:'#cfe6f2'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,3,8],near:0.05,far:120}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(40,25,10,.18) 100%)'}}/>
    <TextRoot><CalTxt s={s} p={p}/><Hook s={s}/><S2 s={s}/><Cards s={s}/><Speed2x s={s}/><Seasons s={s}/><S7 s={s}/><Hud s={s}/><ImgTag s={s}/><Sub s={s}/></TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {DUR.map((d,i)=><Sequence key={i} from={fr(ST[i])} layout="none"><Audio src={staticFile(`z12t/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {sfx.map(([n,t,v],i)=><Sequence key={'x'+i} from={fr(t)} layout="none"><Audio src={staticFile(`z12t/${n}.wav`)} volume={v}/></Sequence>)}
    <Audio src={staticFile('z12t/bgm.mp3')} volume={(g:number)=>{const t=g/FPS;return 0.16*Math.min(1,t/0.5)*Math.min(1,Math.max(0,(END-t)/1.2));}}/>
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-s/0.2),cl((s-(END-0.5))/0.5))}}/>
  </AbsoluteFill>;};
export const Root12t=()=><Composition id="Cine12t" component={Cine12t} durationInFrames={CT_DUR} fps={30} width={1920} height={1080}/>;
