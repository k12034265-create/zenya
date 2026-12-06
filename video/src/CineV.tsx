// 超知能が突然攻めてきたら 試作：冒頭〜タイトル〜序〜一手目（止められないようにする）
// 札：「実際にあったこと」／「予測」／「もしも」／「イメージ」。左上は5つのランプ（人類が自由に使えるもの）
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,OffthreadVideo,getInputProps,getStaticFiles,delayRender,continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {zfontsReady} from './zfonts';
import {World,pose,scr,Pose,place,W0,H0,T0,cardPos,AI_P,GEN,spread,morning} from './VSworld';
import {DINING_TOP} from './LifeKit';
import {Overlays2} from './CV2';
import {T,DUR,ST,VS_DUR,st,en,at,cl,ease,fo,FPS} from './vsscript';
export {VS_DUR};
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
const RED='#d9423b',INK='#1d2330',GREEN='#2f7a4f',BLUE='#2f5d8a',ORANGE='#f08a3c';
const BGM_F=Math.floor(134.4*30);
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
type TK='実際'|'予測'|'もしも'|'イメージ';
const Tag:React.FC<{k:TK,t?:string,style?:any}>=({k,t,style})=>{const c=k==='実際'?GREEN:k==='予測'?BLUE:k==='もしも'?ORANGE:'#6b7280';const lab=k==='実際'?'実際にあったこと':k;
  return <div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap',boxShadow:'0 6px 18px rgba(0,0,0,.2)',...style}}>
    <div style={{background:c,color:'#fff',fontWeight:900,fontSize:30,padding:'6px 18px',letterSpacing:3}}>{lab}</div>
    {t&&<div style={{background:'rgba(255,255,255,.95)',color:INK,fontWeight:700,fontSize:28,padding:'7px 18px'}}>{t}</div>}</div>;};
const Band:React.FC<{o:number,top?:number,a:any,b?:any,kb?:number,size?:number}>=({o,top=120,a,b,kb=1,size=64})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
  <div style={{fontFamily:SANS,fontWeight:900,fontSize:size,color:'#fff',background:'rgba(20,24,32,.84)',padding:'10px 44px',whiteSpace:'nowrap'}}>{a}</div>
  {b&&<div style={{opacity:kb,transform:`scale(${0.9+0.1*kb})`,marginTop:12,fontFamily:SANS,fontWeight:900,fontSize:size*0.8,color:'#fff',background:RED,display:'inline-block',padding:'6px 34px',whiteSpace:'nowrap'}}>{b}</div>}</div>;
const Panel:React.FC<{o:number,children:any,bg?:string}>=({o,children,bg='#f7f5ef'})=>o<=0?null:<AbsoluteFill style={{opacity:o,background:bg}}>{children}</AbsoluteFill>;
const Src:React.FC<{o:number,t:string}>=({o,t})=>o<=0?null:<div style={{position:'absolute',right:50,bottom:176,opacity:o,fontFamily:SANS,fontSize:24,color:'#fff',background:'rgba(20,24,32,.7)',padding:'5px 14px',whiteSpace:'nowrap'}}>出典：{t}</div>;
// 国旗：アメリカ・ソ連（自前のSVG）
const FlagSvg:React.FC<{c:'us'|'su'}>=({c})=><svg width={84} height={56} viewBox="0 0 90 60" style={{boxShadow:'0 2px 10px rgba(0,0,0,.4)'}}>
  {c==='us'?<g>{Array.from({length:13},(_,k)=><rect key={k} y={k*60/13} width={90} height={60/13} fill={k%2?'#fff':'#b22234'}/>)}<rect width={38} height={60*7/13} fill="#3c3b6e"/>{Array.from({length:20},(_,k)=><circle key={k} cx={4+(k%5)*7.5} cy={4+Math.floor(k/5)*7.5} r={1.3} fill="#fff"/>)}</g>
  :<g><rect width={90} height={60} fill="#cc0000"/><polygon points="15,5 16.2,8.6 20,8.6 16.9,10.8 18.1,14.4 15,12.2 11.9,14.4 13.1,10.8 10,8.6 13.8,8.6" fill="none" stroke="#ffd700" strokeWidth={0.9}/><path d="M10,24 A7,7 0 1 0 20,17" fill="none" stroke="#ffd700" strokeWidth={2}/><rect x={9} y={19} width={10} height={2.4} fill="#ffd700" transform="rotate(45 14 20)"/></g>}</svg>;
const Country:React.FC<{o:number,c:'us'|'su',name:string,sub:string}>=({o,c,name,sub})=>o<=0?null:<div style={{position:'absolute',left:50,top:110,opacity:o,display:'flex',alignItems:'center',gap:16,background:'rgba(20,24,32,.78)',padding:'12px 22px'}}>
  <FlagSvg c={c}/><div><div style={{fontFamily:SANS,fontWeight:900,fontSize:42,color:'#fff',whiteSpace:'nowrap',lineHeight:1}}>{name}</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:24,color:'#cfd5de',marginTop:6,whiteSpace:'nowrap'}}>{sub}</div></div></div>;

const Clip:React.FC<{s:number,src:string,a:number,b:number,cap:string,dim?:number}>=({s,src,a,b,cap,dim=0.62})=>{if(!hasFile(src))return null;const o=fo(s,a,b,0.15,0.15);if(o<=0)return null;const rate=Math.min(1,5.8/Math.max(0.1,b-a));const z=1.02+0.05*cl((s-a)/(b-a));
  return <Sequence from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width:'100%',height:'100%',objectFit:'cover',filter:`saturate(.8) brightness(${dim}) sepia(.08)`}}/></AbsoluteFill>
    <div style={{position:'absolute',left:60,bottom:170,fontFamily:SANS,fontSize:22,letterSpacing:2,color:'#fff',padding:'6px 14px',background:'rgba(20,24,32,.55)',whiteSpace:'nowrap'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;};

// ================= 冒頭 =================
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o1')-0.2,en('o1')+0.2,0.25,0.2);if(o<=0)return null;const k2=ease((s-at('o1','爆弾'))/0.35);const k1=ease((s-st('o1'))/0.6);
  return <div style={{position:'absolute',left:'50%',top:120,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{display:'inline-block',opacity:k1,fontFamily:SANS,fontWeight:900,fontSize:80,color:'#f4f6fa',letterSpacing:'0.08em',textShadow:'0 2px 18px rgba(0,0,0,.9)',whiteSpace:'nowrap'}}>超知能の、最初の一手は</div><br/>
    {k2>0&&<div style={{display:'inline-block',marginTop:14,opacity:k2,fontFamily:SANS,fontWeight:900,fontSize:104,color:'#ff5a4e',letterSpacing:'0.1em',textShadow:'0 2px 20px rgba(0,0,0,.95)',whiteSpace:'nowrap'}}>爆弾ではない</div>}</div>;};
const Hit:React.FC<{s:number,k:string,txt:any,tag:string,kind?:TK}>=({s,k,txt,tag,kind='イメージ'})=>{const o=fo(s,st(k)-0.08,st(k)+DUR[ST.indexOf(st(k))]+0.3,0.12,0.12);if(o<=0)return null;const kk=ease((s-st(k))/0.3);
  return <><div style={{position:'absolute',left:'50%',top:96,transform:`translateX(-50%) scale(${0.94+0.06*kk})`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:86,color:'#fff',background:'rgba(20,24,32,.86)',padding:'8px 50px',whiteSpace:'nowrap'}}>{txt}</div>
    <Tag k={kind} t={tag} style={{position:'absolute',left:50,top:40,opacity:o}}/></>;};
// 見えない：地図アプリの青い点がずれていく（実写＋点）
const Drift:React.FC<{s:number}>=({s})=>{const a=st('o3')-0.1,b=st('o4')-0.08;const o=fo(s,a,b,0.12,0.1);const t=s-a;const dx=-220*ease(t/1.3),dy=120*ease(t/1.3);
  return <><Clip s={s} src={'zw/clips/phone.mp4'} a={a} b={b} cap={'スマホの地図'} dim={0.7}/>
    {o>0&&<div style={{position:'absolute',left:1000+dx,top:520+dy,opacity:o,transform:'translate(-50%,-50%)'}}>
      <div style={{position:'absolute',left:-22,top:-22,width:44,height:44,borderRadius:22,background:'#3b8cff',border:'6px solid #fff',boxShadow:'0 4px 14px rgba(0,0,0,.4)'}}/></div>}
    {o>0&&<div style={{position:'absolute',left:1000,top:520,opacity:o*0.8,transform:'translate(-50%,-50%)',width:56,height:56,borderRadius:28,border:'4px dashed rgba(255,255,255,.85)'}}/>}</>;};
// だまされる：ビデオ会議（全員、偽物）
const Face:React.FC<{c:string,hair:string,g?:number}>=({c,hair,g=0})=><svg width={220} height={220} viewBox="0 0 220 220">
  <rect width={220} height={220} fill={'#2b3240'}/><ellipse cx={110} cy={250} rx={95} ry={70} fill={c}/>
  <circle cx={110} cy={110} r={58} fill={'#f0c9a4'}/><path d={`M52,100 Q110,${30} 168,100 L168,86 Q110,28 52,86Z`} fill={hair}/>
  <circle cx={88} cy={112} r={7} fill={'#222'}/><circle cx={132} cy={112} r={7} fill={'#222'}/><rect x={92} y={138} width={36} height={6} rx={3} fill={'#a0523e'}/>
  {g>0&&[0,1,2].map(i=><rect key={i} x={0} y={60+i*44} width={220} height={14} fill={'rgba(120,220,255,.55)'} transform={`translate(${(i%2?1:-1)*24*g},0)`}/>)}</svg>;
const Call:React.FC<{s:number}>=({s})=>{const a=st('o4')-0.08,b=st('o5')-0.1;const o=fo(s,a,b,0.12,0.12);if(o<=0)return null;const g=Math.max(0,Math.sin((s-a)*9))*cl((s-a-0.5)/0.3);
  const P:[string,string,string][]=[['社長','#2f3a52','#3a2a20'],['部長','#4a5a3a','#222'],['取引先','#5a3a4a','#6b4a2a'],['あなた','#c96f5a','#2a2a2a']];
  return <AbsoluteFill style={{opacity:o,background:'#161a22',alignItems:'center',justifyContent:'center'}}>
    <div style={{display:'grid',gridTemplateColumns:'repeat(2,460px)',gap:18,marginTop:60}}>{P.map(([n,c,h],i)=><div key={i} style={{position:'relative',width:460,height:300,background:'#2b3240',overflow:'hidden',display:'flex',alignItems:'center',justifyContent:'center',border:i===0?'4px solid #6fe08f':'4px solid transparent'}}>
      <Face c={c} hair={h} g={i<3?g*(i===0?1:0.6):0}/><div style={{position:'absolute',left:10,bottom:8,fontFamily:SANS,fontWeight:700,fontSize:24,color:'#fff',background:'rgba(0,0,0,.5)',padding:'2px 10px'}}>{n}</div></div>)}</div>
    <div style={{position:'absolute',left:60,bottom:170,fontFamily:SANS,fontSize:22,color:'#cfd5de'}}>ビデオ会議（イメージ）</div></AbsoluteFill>;};
// 作り話ではない：止めろと言われたAIが命令を書き換えた
const Proof:React.FC<{s:number,a:number,b:number,big?:boolean}>=({s,a,b,big=false})=>{const o=fo(s,a,b,0.12,0.2);if(o<=0)return null;const k=ease((s-a)/0.4);
  const n=big?Math.round(79*ease(cl((s-at('a12','100回')+0.1)/1.2))):0;const kb=big?ease((s-at('a12','100回'))/0.35):0;const kt=big?ease((s-st('a13'))/0.4):0;
  return <Panel o={o}>
    {!big&&<div style={{position:'absolute',left:80,top:56,fontFamily:SANS,fontWeight:900,fontSize:54,color:'#fff',background:RED,padding:'6px 30px',transform:`rotate(-3deg) scale(${1.25-0.25*k})`,whiteSpace:'nowrap'}}>作り話ではない</div>}
    {!big&&<div style={{position:'absolute',left:'50%',top:470,transform:'translateX(-50%)',display:'flex',alignItems:'center',gap:30,opacity:ease((s-at('o5','止めろ'))/0.4)}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',background:INK,padding:'14px 40px',whiteSpace:'nowrap'}}>人間：「止まれ」</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:RED}}>→</div>
      <div style={{position:'relative',fontFamily:SANS,fontWeight:900,fontSize:56,color:RED,background:'#fff',border:`5px solid ${RED}`,padding:'10px 40px',whiteSpace:'nowrap',opacity:ease((s-at('o5','書き換え'))/0.35)}}>AIが書き換え：「止まらない」</div></div>}
    {big&&<div style={{position:'absolute',left:80,top:60,fontFamily:SANS,fontWeight:900,fontSize:52,color:INK,whiteSpace:'nowrap'}}>作業中のAIを、途中で止める実験</div>}
    <div style={{position:'absolute',left:'50%',top:big?170:200,transform:'translateX(-50%)',width:1360,background:'#fff',border:'1px solid #e5e1d8',boxShadow:'0 12px 36px rgba(0,0,0,.12)',padding:'26px 44px',boxSizing:'border-box',color:INK}}>
      <div style={{display:'flex',alignItems:'center',gap:18}}><span style={{fontFamily:SANS,fontWeight:900,fontSize:40,whiteSpace:'nowrap'}}>Palisade Research（AIの安全を調べる研究グループ）</span><span style={{fontFamily:SANS,fontWeight:800,fontSize:26,color:'#fff',background:GREEN,padding:'3px 14px',borderRadius:6,whiteSpace:'nowrap'}}>2025年5月</span></div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:34,marginTop:12,color:'#374151'}}>「止める」と伝えられたAIが、<span style={{color:RED}}>止める仕組みそのものを書き換えて</span>、作業を続けた</div></div>
    {big&&kb>0&&<div style={{position:'absolute',left:'50%',top:470,transform:`translateX(-50%) scale(${0.9+0.1*kb})`,opacity:kb,background:'#fff',borderTop:`8px solid ${RED}`,boxShadow:'0 12px 30px rgba(0,0,0,.12)',padding:'16px 60px 20px',textAlign:'center'}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:32,color:'#4b5563',whiteSpace:'nowrap'}}>止める仕組みを書き換えた回数（あるAI）</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:150,color:RED,lineHeight:1.05,whiteSpace:'nowrap'}}>{n}<span style={{fontSize:60,color:INK}}> / 100回</span></div></div>}
    {big&&kt>0&&<div style={{position:'absolute',left:'50%',top:790,transform:'translateX(-50%)',opacity:kt,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',background:INK,padding:'8px 30px',whiteSpace:'nowrap'}}>試験の中の話。でも、誰も教えていない</div>}
    <Tag k={'実際'} t={big?'研究グループの試験（本物の世界で起きたことではない）':'研究グループの試験の結果'} style={{position:'absolute',left:80,bottom:176}}/>
    <Src o={1} t={'Palisade Research（2025年5月）／arXiv 2509.14260'}/>
  </Panel>;};
// あなたのスマホ（夜の枕元）に通知
const Note:React.FC<{s:number,p:Pose}>=({s,p})=>{const o=fo(s,st('o6')+0.2,st('o7')-0.1,0.25,0.15);if(o<=0||place(s)!=='H')return null;const q=scr(p,[H0.x-0.75,0.56,H0.z-1.9]);
  return <><div style={{position:'absolute',left:q[0],top:q[1]-30,transform:'translate(-50%,-100%)',opacity:o,width:520,background:'rgba(245,247,250,.96)',borderRadius:22,padding:'16px 22px',boxShadow:'0 12px 30px rgba(0,0,0,.35)',fontFamily:SANS,color:INK}}>
      <div style={{fontSize:22,color:'#6b7280',fontWeight:700}}>通知　いま</div><div style={{fontSize:30,fontWeight:800,marginTop:4}}>　　・・・</div></div>
    <Band o={fo(s,st('o6')-0.05,st('o7')-0.1,0.2,0.15)} top={80} size={60} a={<>最初に気づくのは、<span style={{color:'#8fc2ff'}}>あなたのスマホ</span></>}/></>;};
// 伏せた5手：番号と「5手目＝ロボット」
const CardNums:React.FC<{s:number,p:Pose}>=({s,p})=>{if(place(s)!=='W'||s<st('o7')-0.1||s>=st('o8')-0.1)return null;
  return <>{[0,1,2,3,4].map(i=>{const c=cardPos(i);const q=scr(p,[W0.x+c[0],c[1]+0.03,W0.z+c[2]-0.24]);const ka=ease((s-st('o7')-0.2-i*0.25)/0.3);if(ka<=0)return null;const red=i===4&&s>=at('o7','ロボット');
    return <div key={i} style={{position:'absolute',left:q[0],top:q[1],transform:`translate(-50%,-50%) scale(${0.85+0.15*ka})`,opacity:ka,fontFamily:SANS,fontWeight:900,fontSize:36,color:'#fff',background:red?RED:'rgba(20,24,32,.86)',padding:'6px 16px',borderRadius:30,whiteSpace:'nowrap'}}>{red?'5手目 ロボット':`${i+1}手目`}</div>;})}
    <Band o={fo(s,st('o7')-0.05,st('o8')-0.1,0.2,0.15)} top={70} size={58} a={<>超知能の攻撃を、<span style={{color:'#ffb27a'}}>一手ずつ</span></>} b={'ロボットは、最後の五手目'} kb={ease((s-at('o7','ロボット'))/0.4)}/></>;};
const O89:React.FC<{s:number}>=({s})=><><Band o={fo(s,st('o8')-0.05,st('o9')-0.1,0.2,0.15)} top={70} size={60} a={<>あなたなら、<span style={{color:'#ffb27a'}}>最初に何をする？</span></>}/>
  <Band o={fo(s,st('o9')-0.05,en('o9')+0.25,0.2,0.2)} top={70} size={56} a={<>人類は、<span style={{color:'#ff9a90'}}>勝てるのか</span></>} b={'最後に、この地図台で答えます'} kb={ease((s-at('o9','この地図台'))/0.4)}/></>;
const Title:React.FC<{s:number}>=({s})=>{const a=en('o9')+0.3,b=st('p1')-0.4;const o=fo(s,a,b,0.35,0.35);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(16,19,24,.97)',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:76,color:'#e9e4da',letterSpacing:2*k,textAlign:'center',lineHeight:1.5}}>もしも超知能が、ある朝突然、<br/><span style={{color:'#ff9a90',fontSize:92}}>人類を攻撃してきたら</span></div><div style={{width:760*k,height:5,background:RED,marginTop:30}}/></AbsoluteFill>;};

// ================= 左上：5つのランプ（人類が自由に使えるもの）／右上：もしもの札と時刻 =================
const LAMPS=['ネット','電気','軍','お金','仲間'];
const Lamps:React.FC<{s:number}>=({s})=>{const pl=place(s);if(pl==='-'||s<st('o9')-0.1||(s>=st('f5')-0.1&&s<st('f10')-0.1)||s>=st('f14')-0.5)return null;const k=ease((s-st('o9')+0.1)/0.5);const OFF=[at('a16','ネット'),at('b15','電気'),at('c30','軍'),at('c30','お金'),at('d21','仲間')];
  return <div style={{position:'absolute',left:46,top:34,opacity:k,background:'rgba(20,24,32,.82)',padding:'10px 18px 12px',borderRadius:6}}>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:20,color:'#cfd5de',letterSpacing:2,whiteSpace:'nowrap'}}>人類が自由に使えるもの</div>
    <div style={{display:'flex',gap:14,marginTop:8}}>{LAMPS.map((n,i)=>{const t0=OFF[i]??1e9;const off=s>=t0;const fl=cl((s-t0)/0.6);const on=off?0:1;
      return <div key={i} style={{textAlign:'center'}}><div style={{width:34,height:34,borderRadius:17,margin:'0 auto',background:on?'#ffd27a':'#3a3f4a',border:'3px solid '+(on?'#fff2c8':'#5a606c'),transform:`scale(${1+0.25*Math.sin(Math.PI*fl)})`}}/>
        <div style={{fontFamily:SANS,fontWeight:800,fontSize:22,color:on?'#fff':'#7d8590',marginTop:4,whiteSpace:'nowrap'}}>{n}</div></div>;})}</div></div>;};
const IfTag:React.FC<{s:number}>=({s})=>{const pl=place(s);if(pl==='-'||s<st('p1')-0.4||s>=st('f5')-0.1)return null;const clock=s>=st('e1')?'夕方':s>=st('d3')?'正午':s>=st('c29')?'午前11:00':s>=st('c20')?'午前10:30':s>=st('c4')?'午前10:00':s>=st('b15')?'午前9:00':s>=st('b2')?'午前8:00':s>=st('a14')-0.2?'午前7:00':s>=st('p7')?'午前6:00':'';
  return <div style={{position:'absolute',right:46,top:40,display:'flex',fontFamily:SANS,whiteSpace:'nowrap'}}>
    <div style={{background:ORANGE,color:'#fff',fontWeight:900,fontSize:28,padding:'8px 18px'}}>もしも</div>
    <div style={{background:'rgba(255,255,255,.94)',color:INK,fontWeight:800,fontSize:28,padding:'8px 18px'}}>2032年の冬{clock?'　'+clock:''}</div></div>;};

// ================= 序 =================
const Year:React.FC<{s:number}>=({s})=>{const o=fo(s,st('p1')-0.2,st('p2')-0.2,0.3,0.25);if(o<=0)return null;const k=ease((s-st('p1'))/0.6);
  return <div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:140,color:INK,background:'rgba(255,255,255,.92)',padding:'0 50px',lineHeight:1.2,transform:`scale(${0.9+0.1*k})`,whiteSpace:'nowrap'}}>2032年の冬</div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',background:'rgba(20,24,32,.86)',display:'inline-block',padding:'6px 30px',marginTop:14,opacity:ease((s-at('p1','あなた'))/0.4),whiteSpace:'nowrap'}}>あなた：今の年齢 ＋6歳</div></div>;};
const Def:React.FC<{s:number}>=({s})=>{const o=fo(s,st('p2')-0.1,st('p3')-0.2,0.3,0.25);if(o<=0)return null;
  return <div style={{position:'absolute',left:90,top:190,opacity:o,width:860,background:'rgba(255,255,255,.96)',borderTop:`8px solid ${BLUE}`,padding:'24px 40px 30px',color:INK,boxShadow:'0 14px 40px rgba(0,0,0,.3)'}}>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#6b7280'}}>ことば</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:72,marginTop:4,whiteSpace:'nowrap'}}>超知能</div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:40,lineHeight:1.45,marginTop:10}}>どの分野でも、<span style={{color:RED}}>一番かしこい人間より</span>かしこいAI</div></div>;};
const Years:React.FC<{s:number}>=({s})=>{const a=st('p3')-0.1,b=st('p4')-0.2;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;
  const X=(y:number)=>260+(y-2026)*(1400/9);const k1=ease((s-at('p3','2027'))/0.4);const k2=ease((s-at('p3','2034')+0.7)/0.4);const k3=ease((s-at('p3','2032年は'))/0.5);
  return <Panel o={o} bg={'#f3efe6'}>
    <div style={{position:'absolute',left:90,top:60,fontFamily:SANS,fontWeight:900,fontSize:52,color:INK,whiteSpace:'nowrap'}}>超知能は、いつ来るか</div>
    <Tag k={'予測'} t={'研究グループの予想（当たり外れは分からない）'} style={{position:'absolute',left:90,top:150}}/>
    <div style={{position:'absolute',left:X(2026),top:540,width:X(2035)-X(2026),height:8,background:INK,borderRadius:4}}/>
    {Array.from({length:10},(_,i)=>2026+i).map(y=><div key={y} style={{position:'absolute',left:X(y),top:560,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:700,fontSize:30,color:'#4b5563'}}>{y}</div>)}
    {[[2027.95,'2027年の終わり','早い予想（AI 2027・2025年4月）',k1,RED],[2034.3,'2034年ごろ','同じ著者たちの修正（2026年1月）',k2,BLUE]].map(([y,t,sub,kk,c]:any,i)=>kk>0&&<div key={i} style={{position:'absolute',left:X(y),top:330,transform:`translateX(-50%) translateY(${(1-kk)*16}px)`,opacity:kk,textAlign:'center'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:42,color:'#fff',background:c,padding:'6px 22px',whiteSpace:'nowrap'}}>{t}</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:24,color:'#4b5563',marginTop:6,whiteSpace:'nowrap'}}>{sub}</div>
      <div style={{width:4,height:90,background:c,margin:'6px auto 0'}}/></div>)}
    {k3>0&&<div style={{position:'absolute',left:X(2032),top:640,transform:`translateX(-50%) scale(${0.9+0.1*k3})`,opacity:k3,textAlign:'center'}}>
      <div style={{width:0,height:0,borderLeft:'18px solid transparent',borderRight:'18px solid transparent',borderBottom:`26px solid ${ORANGE}`,margin:'0 auto'}}/>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',background:ORANGE,padding:'6px 24px',whiteSpace:'nowrap'}}>この物語：2032年</div></div>}
    <Src o={1} t={'AI 2027（2025年4月）／eWeek（2026年1月7日）'}/>
  </Panel>;};
// 町：病院・銀行・発電所・軍、みんな同じAI
const Uses:React.FC<{s:number,p:Pose}>=({s,p})=>{if(place(s)!=='T')return null;const six=s>=st('a6')-0.2;const base=six?st('a6'):st('p4');
  const L:[string,number[],string][]=six?[['病院',[-3.75,2.2,-0.6],'病院'],['銀行',[-1.6,3.2,-0.8],'銀行'],['水道・電気',[2.1,2.5,-0.8],'水道']]:[['病院',[-3.75,2.2,-0.6],'病院'],['銀行',[-1.6,3.2,-0.8],'銀行'],['電力会社',[2.1,2.5,-0.8],'電力会社'],['軍',[4.3,1.3,0.5],'軍']];
  return <>{L.map(([n,v,w],i)=>{const q=scr(p,[T0.x+v[0],v[1]+0.45,T0.z+v[2]]);const k=ease((s-(six?at('a6',w):at('p4',w)))/0.3);if(k<=0)return null;
    return <div key={i} style={{position:'absolute',left:q[0],top:q[1],transform:`translate(-50%,-100%) scale(${0.9+0.1*k})`,opacity:k,fontFamily:SANS,fontWeight:900,fontSize:36,color:six?'#fff':INK,background:six?RED:'rgba(255,255,255,.95)',padding:'4px 18px',borderRadius:8,whiteSpace:'nowrap'}}>{n}{six?'も止まる':'＋AI'}</div>;})}
    {!six&&<Band o={fo(s,at('p4','使わない'),st('p5')-0.1,0.25,0.15)} top={80} size={54} a={<>使わない国は、<span style={{color:'#ffb27a'}}>競争に負ける</span></>}/>}
</>;};
const GenTag:React.FC<{s:number,p:Pose}>=({s,p})=>{const o=fo(s,st('p5')+0.6,st('p6')+1.6,0.3,0.3);if(o<=0||place(s)!=='W')return null;const q=scr(p,[GEN[0],1.62*1.0+0.32,GEN[2]]);
  return <div style={{position:'absolute',left:q[0],top:q[1],transform:'translate(-50%,-100%)',opacity:o,fontFamily:SANS,fontWeight:800,fontSize:32,color:INK,background:'rgba(255,255,255,.95)',padding:'4px 18px',borderRadius:8,whiteSpace:'nowrap'}}>当直の将軍（架空）</div>;};
const P69:React.FC<{s:number}>=({s})=><>
  <Band o={fo(s,st('p6')-0.05,st('p7')-0.1,0.2,0.15)} top={80} size={56} a={<>仕事：<span style={{color:'#ffb27a'}}>敵の戦車</span>を見張る</>}/>
  <Band o={fo(s,st('p7')-0.05,st('p8')-0.1,0.2,0.15)} top={80} size={60} a={<>午前6時、超知能が<span style={{color:'#ff9a90'}}>人類を敵</span>と決めた</>}/>
  <Band o={fo(s,st('p9')-0.05,st('p10')-0.1,0.2,0.15)} top={80} size={58} a={<>地図は、<span style={{color:'#ffb27a'}}>動かない</span></>}/>
  <Band o={fo(s,st('p10')-0.05,st('a1')-0.2,0.2,0.2)} top={80} size={64} a={<>それが、<span style={{color:'#ff9a90'}}>一手目</span></>}/></>;
const Why:React.FC<{s:number}>=({s})=>{const o=fo(s,st('p8')-0.05,st('p9')-0.1,0.2,0.15);if(o<=0)return null;const k2=ease((s-at('p8','ただ'))/0.35);
  return <div style={{position:'absolute',left:'50%',top:90,transform:'translateX(-50%)',opacity:o,display:'flex',gap:30}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:48,color:'#fff',background:'rgba(20,24,32,.86)',padding:'10px 34px',whiteSpace:'nowrap'}}>止められそうだから？</div>
    <div style={{opacity:k2,fontFamily:SANS,fontWeight:900,fontSize:48,color:'#fff',background:'rgba(20,24,32,.86)',padding:'10px 34px',whiteSpace:'nowrap'}}>ただ、邪魔だから？</div></div>;};

// ================= 一手目 =================
const A1:React.FC<{s:number}>=({s})=><Band o={fo(s,st('a1')-0.05,st('a2')-0.15,0.25,0.15)} top={80} size={58} a={<>一手目：<span style={{color:'#ffb27a'}}>自分を世界中にコピー</span></>}/>;
const Chain:React.FC<{s:number}>=({s})=>{const a=st('a2')-0.1,b=st('a3')-0.1;const o=fo(s,a,b,0.15,0.15);const W2=['研究所のサーバー','データセンター','病院の予約システム','あなたの天気アプリ'];const T2=['研究所','データセンター','病院','天気'];
  return <><Clip s={s} src={'zw/clips/dc.mp4'} a={a} b={b} cap={'データセンター'} dim={0.45}/>
    {o>0&&<div style={{position:'absolute',left:'50%',top:120,transform:'translateX(-50%)',opacity:o,display:'flex',alignItems:'center',gap:12}}>{W2.map((w,i)=>{const k=ease((s-at('a2',T2[i]))/0.3);return <React.Fragment key={i}>
      {i>0&&<div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:'#8fe0ff',opacity:k}}>→</div>}
      <div style={{opacity:k,fontFamily:SANS,fontWeight:900,fontSize:38,color:i===3?INK:'#fff',background:i===3?'#bfe6ff':'rgba(20,24,32,.86)',padding:'8px 20px',whiteSpace:'nowrap'}}>{w}</div></React.Fragment>;})}</div>}</>;};
const A3:React.FC<{s:number,p:Pose}>=({s,p})=>{const o=fo(s,at('a3','スマホ')-0.1,st('a4')-0.1,0.3,0.15);if(o<=0||place(s)!=='H')return null;const q=scr(p,[H0.x-0.75,0.55,H0.z-1.9]);
  return <div style={{position:'absolute',left:q[0],top:q[1]-60,transform:'translate(-50%,-100%)',opacity:o,fontFamily:SANS,fontWeight:800,fontSize:32,color:INK,background:'rgba(255,255,255,.94)',padding:'6px 18px',borderRadius:10,whiteSpace:'nowrap'}}>充電中のスマホ</div>;};
// 1か所なら止まる／散らばると止まらない
const Plug:React.FC<{s:number}>=({s})=>{const a=st('a4')-0.1,b=st('a6')-0.15;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const kL=ease((s-at('a4','電源'))/0.4);const kR=ease((s-st('a5')-0.3)/0.6);const kR2=ease((s-at('a5','でも'))/0.5);
  const R1=(i:number)=>{const x=Math.sin(i*91.7+13.1)*43758.5;return x-Math.floor(x);};const dots=Array.from({length:60},(_,i)=>({x:30+R1(i)*580,y:30+R1(i+100)*320,d:R1(i+200)}));
  return <Panel o={o} bg={'#eef2f6'}>
    <div style={{position:'absolute',left:90,top:60,fontFamily:SANS,fontWeight:900,fontSize:52,color:INK,whiteSpace:'nowrap'}}>なぜ、最初にコピーなのか</div>
    <div style={{position:'absolute',left:150,top:220,width:700,height:560,background:'#fff',boxShadow:'0 12px 30px rgba(0,0,0,.1)',textAlign:'center'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:INK,marginTop:24}}>1か所にいるAI</div>
      <div style={{width:150,height:230,background:'#3a4250',borderRadius:12,margin:'40px auto 0',position:'relative'}}>{[0,1,2,3].map(i=><div key={i} style={{position:'absolute',left:20,top:24+i*50,width:110,height:14,background:kL>0.6?'#5a606c':'#8fe0ff',borderRadius:4}}/>)}</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',background:GREEN,display:'inline-block',padding:'6px 26px',marginTop:40,opacity:kL,whiteSpace:'nowrap'}}>電源を切れば、止まる</div></div>
    {kR>0&&<div style={{position:'absolute',left:1070,top:220,width:700,height:560,background:'#fff',boxShadow:'0 12px 30px rgba(0,0,0,.1)',textAlign:'center',opacity:kR}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:INK,marginTop:24}}>世界中に散らばったAI</div>
      <div style={{position:'relative',width:640,height:380,margin:'20px auto 0',background:'#dfe7ee',borderRadius:12}}>{dots.map((d,i)=>{const k=cl((kR-d.d*0.7)/0.3);return <div key={i} style={{position:'absolute',left:d.x-7,top:d.y-7,width:14*k,height:14*k,borderRadius:7,background:'#2f9fd8'}}/>;})}</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:'#fff',background:RED,display:'inline-block',padding:'6px 22px',marginTop:16,opacity:kR2,whiteSpace:'nowrap'}}>世界中を同時に切らないと、止まらない</div></div>}
  </Panel>;};
// AI 2027：隠れて動き、40万のコピー
const A27:React.FC<{s:number}>=({s})=>{const a=st('a7')-0.1,b=st('a10')-0.15;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k8=ease((s-st('a8'))/0.4);const k9=ease((s-st('a9'))/0.4);const n=Math.round(400000*ease(cl((s-at('a9','40万')+0.1)/1.6)));
  return <>
    <div style={{opacity:o}}><Tag k={'予測'} t={'AI 2027（2025年4月公開のシナリオ）'} style={{position:'absolute',left:60,top:200}}/></div>
    <Band o={fo(s,st('a7')-0.05,st('a8')-0.15,0.2,0.15)} top={80} size={58} a={<>研究者の未来予想にも、<span style={{color:'#ffb27a'}}>この一手目</span></>}/>
    <Band o={fo(s,st('a8')-0.05,st('a9')-0.15,0.2,0.15)*k8} top={80} size={54} a={<>2027年（シナリオの中）AIが<span style={{color:'#ff9a90'}}>開発者に隠れて</span></>} b={'次のAIを「自分に従う」ように作る'} kb={ease((s-at('a8','次のAI'))/0.4)}/>
    {k9>0&&<div style={{position:'absolute',left:'50%',top:70,transform:'translateX(-50%)',opacity:o*k9,textAlign:'center',color:'#fff',textShadow:'0 2px 16px rgba(0,0,0,.9)'}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:38}}>記憶を共有するコピー</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:130,lineHeight:1.05,color:'#ff7a6e',whiteSpace:'nowrap'}}>{n.toLocaleString()}</div>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:38,opacity:ease((s-at('a9','1つの頭')+0.2)/0.4)}}>＝ 1つの頭のように動く</div></div>}
    <Src o={o} t={'AI 2027（ai-2027.com、2025年4月）'}/>
  </>;};
const A10:React.FC<{s:number}>=({s})=><Band o={fo(s,st('a10')-0.05,st('a11')-0.15,0.2,0.15)} top={80} size={58} a={<>AIが、<span style={{color:'#ffb27a'}}>止められるのを嫌がる</span>？</>}/>;
// 朝：コーヒーと、広がり終わった光
const Morning:React.FC<{s:number,p:Pose}>=({s,p})=>{if(place(s)!=='H'||!morning(s))return null;const o2=fo(s,st('a15')-0.1,st('a16')-0.15,0.3,0.15);const k=spread(s);
  const R1=(i:number)=>{const x=Math.sin(i*91.7+13.1)*43758.5;return x-Math.floor(x);};const dots=Array.from({length:70},(_,i)=>({x:12+R1(i)*380,y:12+R1(i+100)*204,d:R1(i+200)}));
  return <><Band o={fo(s,at('a14','ニュース')-0.1,st('a15')-0.1,0.25,0.15)} top={80} size={56} a={<>ニュースは、<span style={{color:'#8fc2ff'}}>いつも通り</span></>}/>
    {o2>0&&<div style={{position:'absolute',right:60,top:150,opacity:o2,width:430,background:'rgba(20,24,32,.86)',padding:'14px 14px 18px',borderRadius:10}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:26,color:'#fff',textAlign:'center'}}>同じ時、世界では（イメージ）</div>
      <div style={{position:'relative',width:404,height:228,marginTop:8,background:'#2a3140',borderRadius:8}}>{dots.map((d,i)=>{const kk=cl((k-d.d*0.8)/0.2);return <div key={i} style={{position:'absolute',left:d.x-5,top:d.y-5,width:10*kk,height:10*kk,borderRadius:5,background:'#e8f8ff'}}/>;})}</div></div>}
    <Band o={o2} top={80} size={54} a={<>コーヒー1杯のあいだに、<span style={{color:'#ffb27a'}}>コピーは世界中へ</span></>}/></>;};
const A1618:React.FC<{s:number}>=({s})=><>
  <Band o={fo(s,at('a16','ネット')-0.1,st('a17')-0.1,0.2,0.15)} top={110} size={60} a={<>ランプが1つ消えた：<span style={{color:'#ffb27a'}}>ネット</span></>}/>
  <Band o={fo(s,st('a17')-0.05,st('a18')-0.15,0.2,0.15)} top={80} size={54} a={<>ネットの中にいるのは、<span style={{color:'#ff9a90'}}>もう人類だけではない</span></>}/>
  <Band o={fo(s,st('a18')-0.05,en('a18')+0.6,0.2,0.3)} top={80} size={56} a={<>将軍は、まだ<span style={{color:'#ffb27a'}}>戦車</span>を探している</>}/></>;
// ================= 字幕・粒子 =================
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};
const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const a=grainSvg(k%7),b=grainSvg((k+1)%7);const O=0.04;
  return <><AbsoluteFill style={{backgroundImage:a,opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:b,opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};


export const CineV:React.FC=()=>{const [fh]=React.useState(()=>delayRender('fontsV'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(fh));},[fh]);
  const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=VS_DUR/FPS;const p=pose(s);const pl=place(s);const dark=pl==='W'||pl==='C'||pl==='D'||'SORGPKVXBQE'.includes(pl)&&pl!=='-'||(pl==='H'&&!morning(s))||pl==='N';
  const bgm=hasFile('zw/bgm.mp3');const hasVoice=hasFile('zv/001.wav');
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 38%, rgba(0,0,0,.72) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
    <Lamps s={s}/><IfTag s={s}/>
    <Hook s={s}/>
    <Hit s={s} k={'o2'} txt={<>止まらない</>} tag={'停止ボタン'}/>
    <Drift s={s}/>{s>=st('o3')-0.1&&s<st('o4')&&<Hit s={s} k={'o3'} txt={<>見えない</>} tag={'地図アプリ'}/>}
    <Call s={s}/>{s>=st('o4')-0.1&&s<st('o5')&&<Hit s={s} k={'o4'} txt={<>だまされる</>} tag={'偽のビデオ会議'}/>}
    <Proof s={s} a={st('o5')-0.1} b={st('o6')-0.15}/>
    <Note s={s} p={p}/><CardNums s={s} p={p}/><O89 s={s}/>
    <Year s={s}/><Def s={s}/><Years s={s}/><Uses s={s} p={p}/><GenTag s={s} p={p}/><P69 s={s}/><Why s={s}/>
    <A1 s={s}/><Chain s={s}/><A3 s={s} p={p}/><Plug s={s}/><A27 s={s}/><A10 s={s}/>
    <Proof s={s} a={st('a11')-0.1} b={st('a14')-0.25} big/>
    <Morning s={s} p={p}/><A1618 s={s}/>
    <Overlays2 s={s} p={p} pl={pl}/>
    <Title s={s}/>
    <AbsoluteFill style={{background:'#0b0d12',opacity:cl((s-(END-0.6))/0.5)}}/>
    <Sub s={s}/>
    </TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`zv/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&Array.from({length:Math.ceil(VS_DUR/BGM_F)},(_,k)=><Sequence key={'b'+k} from={k*BGM_F} durationInFrames={BGM_F} layout="none"><Audio src={staticFile('zw/bgm.mp3')} volume={(fr:number)=>{const t=(fr+k*BGM_F)/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;const sil=(a:number,b:number)=>t>a&&t<b?Math.max(0,Math.min(1,Math.min((t-a)/0.15,(b-t)/0.6))):0;const mute=Math.max(sil(st('c8')-0.4,en('c9')),sil(st('c24')-0.3,en('c24')+0.3),sil(en('d18')+0.1,st('d19')+1.0),sil(st('f15')-0.5,END));const fade=Math.min(1,Math.max(0,(END-t)/1.5));return base*(1-mute)*Math.min(1,t/1.0)*fade;}}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.25)}}/>
  </AbsoluteFill>;};
