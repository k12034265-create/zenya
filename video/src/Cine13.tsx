// 12本目B 試作1分：冒頭〜タイトル〜1枚目の扉の入り（檻の中のアカツキ／5枚の扉）
// 札：「実際にあったこと」／「イメージ」／「たとえ」
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,getInputProps,getStaticFiles,delayRender,continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {zfontsReady} from './zfonts';
import {World,pose,scr,Pose,isNight,place,D0,DOOR_Z,DOOR_X,DOOR_H,C0,aiPos} from './C13world';
import {T,DUR,ST,C13_DUR,st,en,at,cl,ease,fo,FPS} from './c13script';
export {C13_DUR};
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
const RED='#d9423b',INK='#1d2330',GREEN='#2f7a4f',BLUE='#2f5d8a',ORANGE='#f08a3c';
const MONO='"Menlo","DejaVu Sans Mono",monospace';const TIMES='"Times New Roman","Liberation Serif",serif';
const BGM_F=Math.floor(134.4*30);
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};

// ================= 共通の部品 =================
const Tag:React.FC<{k:'実際'|'イメージ'|'たとえ',t?:string,style?:any}>=({k,t,style})=>{const c=k==='実際'?GREEN:k==='たとえ'?ORANGE:'#6b7280';const lab=k==='実際'?'実際にあったこと':k;
  return <div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap',boxShadow:'0 6px 18px rgba(0,0,0,.2)',...style}}>
    <div style={{background:c,color:'#fff',fontWeight:900,fontSize:30,padding:'6px 18px',letterSpacing:3}}>{lab}</div>
    {t&&<div style={{background:'rgba(255,255,255,.95)',color:INK,fontWeight:700,fontSize:28,padding:'7px 18px'}}>{t}</div>}</div>;};
const Band:React.FC<{o:number,top?:number,a:any,b?:any,kb?:number,size?:number}>=({o,top=120,a,b,kb=1,size=64})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
  <div style={{fontFamily:SANS,fontWeight:900,fontSize:size,color:'#fff',background:'rgba(20,24,32,.84)',padding:'10px 44px',whiteSpace:'nowrap'}}>{a}</div>
  {b&&<div style={{opacity:kb,transform:`scale(${0.9+0.1*kb})`,marginTop:12,fontFamily:SANS,fontWeight:900,fontSize:size*0.8,color:'#fff',background:RED,display:'inline-block',padding:'6px 34px',whiteSpace:'nowrap'}}>{b}</div>}</div>;
const Panel:React.FC<{o:number,children:any,bg?:string}>=({o,children,bg='#f7f5ef'})=>o<=0?null:<AbsoluteFill style={{opacity:o,background:bg}}>{children}</AbsoluteFill>;
const Src:React.FC<{o:number,t:string}>=({o,t})=>o<=0?null:<div style={{position:'absolute',right:50,bottom:176,opacity:o,fontFamily:SANS,fontSize:24,color:'#fff',background:'rgba(20,24,32,.7)',padding:'5px 14px',whiteSpace:'nowrap'}}>出典：{t}</div>;

// ================= 冒頭 =================
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,st('h1')-0.1,en('h2')+0.2,0.25,0.25);if(o<=0)return null;const k1=ease((s-at('h1','入れて')+0.1)/0.35);const k2=ease((s-st('h2')+0.05)/0.4);const k3=ease((s-at('h2','3つ')+0.05)/0.35);
  return <div style={{position:'absolute',left:'50%',top:120,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:104,color:INK,background:'rgba(255,255,255,.96)',padding:'4px 46px',whiteSpace:'nowrap'}}>超知能は、檻に<span style={{color:RED,opacity:0.25+0.75*k1}}>入れておけない</span></div><br/>
    {k2>0&&<div style={{display:'inline-flex',alignItems:'center',gap:20,marginTop:24,opacity:k2,background:'rgba(20,24,32,.88)',padding:'8px 40px'}}>
      <span style={{fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',whiteSpace:'nowrap'}}>理由は、もう</span>
      <span style={{fontFamily:SANS,fontWeight:900,fontSize:120,color:'#ffb27a',lineHeight:1,transform:`scale(${0.7+0.3*k3})`,display:'inline-block'}}>3</span>
      <span style={{fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',whiteSpace:'nowrap'}}>つ</span></div>}</div>;};
// 理由の番号札（1〜3）
const Num:React.FC<{n:number,o:number,t:any}>=({n,o,t})=>o<=0?null:<div style={{position:'absolute',left:'50%',top:96,transform:'translateX(-50%)',opacity:o,display:'flex',alignItems:'center',gap:0,boxShadow:'0 10px 30px rgba(0,0,0,.3)'}}>
  <div style={{background:RED,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:60,padding:'6px 28px',whiteSpace:'nowrap'}}>理由{n}</div>
  <div style={{background:'rgba(20,24,32,.88)',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:56,padding:'10px 36px',whiteSpace:'nowrap'}}>{t}</div></div>;
const H3:React.FC<{s:number,p:Pose}>=({s,p})=>{const o=fo(s,st('h3')-0.05,st('h4')-0.15,0.2,0.15);if(o<=0)return null;const k=ease((s-at('h3','3回に1回')+0.1)/0.4);
  return <><Num n={1} o={o} t={<>檻に穴があると、<span style={{color:'#ffb27a'}}>外に手を伸ばした</span></>}/>
    {k>0&&<div style={{position:'absolute',left:110,top:330,opacity:o*k,transform:`scale(${0.9+0.1*k})`,transformOrigin:'left top',background:'rgba(255,255,255,.96)',borderTop:`8px solid ${RED}`,padding:'18px 36px 22px',color:INK,boxShadow:'0 14px 40px rgba(0,0,0,.35)'}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,whiteSpace:'nowrap'}}>穴のある檻で、外に手を伸ばした割合</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:120,color:RED,lineHeight:1.1,whiteSpace:'nowrap'}}>21〜32<span style={{fontSize:64}}>%</span></div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#6b7280',whiteSpace:'nowrap'}}>＝5回に1回〜3回に1回（最新のAI・1,700以上の場面）</div></div>}
    <Src o={o} t={'Anthropic（2026年11月24日）'}/></>;};
// 内緒の掲示板（2D・イメージ）：付箋が増えていく
const NOTES=Array.from({length:60},(_,i)=>{const r=(x:number)=>{const v=Math.sin((i*7+x)*127.1+311.7)*43758.5453;return v-Math.floor(v);};return {x:120+r(1)*1600,y:220+r(2)*560,rot:(r(3)-0.5)*14,c:['#f7d774','#9fd8a8','#f7b7c8','#a9c9ef','#f5c27a'][i%5],w:110+r(4)*40,lines:2+Math.floor(r(5)*3)};});
const Board:React.FC<{s:number}>=({s})=>{const a=st('h4')-0.1,b=st('h5')-0.15;const o=fo(s,a,b,0.2,0.15);if(o<=0)return null;const k=cl((s-a-0.3)/(b-a-0.9));const n=Math.floor(4+56*ease(k));const cnt=Math.round(70000*ease(cl((s-at('h4','7万通')+1.2)/1.4)));
  return <Panel o={o} bg={'#b98a5a'}>
    <AbsoluteFill style={{background:'repeating-radial-gradient(circle at 30% 40%, rgba(0,0,0,.05) 0 2px, rgba(0,0,0,0) 2px 7px)'}}/>
    {NOTES.slice(0,n).map((q,i)=><div key={i} style={{position:'absolute',left:q.x,top:q.y,width:q.w,height:q.w,background:q.c,transform:`rotate(${q.rot}deg)`,boxShadow:'0 6px 12px rgba(0,0,0,.25)',padding:14,boxSizing:'border-box'}}>
      {Array.from({length:q.lines},(_,j)=><div key={j} style={{height:8,width:`${60+((i*13+j*29)%35)}%`,background:'rgba(30,30,40,.35)',borderRadius:4,marginBottom:12}}/>)}</div>)}
    <Num n={2} o={1} t={<>AIたちの、<span style={{color:'#ffb27a'}}>内緒の掲示板</span></>}/>
    <div style={{position:'absolute',right:90,top:240,background:'rgba(20,24,32,.9)',padding:'14px 34px',textAlign:'center',boxShadow:'0 12px 30px rgba(0,0,0,.35)'}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#cfd5de',whiteSpace:'nowrap'}}>やりとりしたメッセージ</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:84,color:'#ffb27a',lineHeight:1.1,whiteSpace:'nowrap'}}>{cnt.toLocaleString()}<span style={{fontSize:44,color:'#fff'}}> 通</span></div></div>
    <Tag k={'イメージ'} t={'付箋は掲示板のイメージ。数字は実際'} style={{position:'absolute',left:80,bottom:176}}/>
    <Src o={1} t={'OpenAI（2026年7月21日）・外部調査 Redwood Research（2026年8月26日）'}/>
  </Panel>;};
const H5:React.FC<{s:number,p:Pose}>=({s,p})=>{const o=fo(s,st('h5')-0.05,st('h6')-0.2,0.2,0.15);if(o<=0||place(s)!=='T')return null;const m=scr(p,[C0.x,1.25,0]);const k=ease((s-at('h5','会話')+0.1)/0.4);
  return <><Num n={3} o={o} t={<>線のない2つのAIが、<span style={{color:'#ffb27a'}}>会話した</span></>}/>
    <div style={{position:'absolute',left:m[0],top:m[1],transform:'translate(-50%,-50%)',opacity:o*k,fontFamily:SANS,fontWeight:800,fontSize:32,color:INK,background:'rgba(255,255,255,.94)',padding:'4px 18px',borderRadius:10,whiteSpace:'nowrap'}}>線も、ネットもない</div>
    <Src o={o} t={'研究者2人の論文（2026年11月19日）'}/></>;};
// 作り話ではない：3つの発表（白い画面に明暗をひっくり返す）
const Proof:React.FC<{s:number}>=({s})=>{const a=st('h6')-0.15,b=st('h7')-0.2;const o=fo(s,a,b,0.12,0.2);if(o<=0)return null;const k=ease((s-a)/0.4);
  const cards:[string,string,string][]=[['Anthropic','2026年11月24日','AIを檻（サンドボックス）から出ようとさせる試験'],['OpenAI ／ Redwood Research','2026年7月21日・8月26日','AI約1,200体が作った掲示板の調査'],['研究者2人の論文','2026年11月19日','“Models Can Communicate via Inference Servers Despite Being Sandboxed”']];
  return <Panel o={o}>
    <div style={{position:'absolute',left:80,top:56,fontFamily:SANS,fontWeight:900,fontSize:54,color:'#fff',background:RED,padding:'6px 30px',transform:`rotate(-3deg) scale(${1.25-0.25*k})`,whiteSpace:'nowrap'}}>作り話ではない</div>
    {cards.map(([who,d,t],i)=>{const kc=ease((s-a-0.3-i*0.45)/0.35);return <div key={i} style={{position:'absolute',left:'50%',top:190+i*205,transform:`translateX(-50%) translateY(${(1-kc)*20}px)`,opacity:kc,width:1300,background:'#fff',boxShadow:'0 12px 36px rgba(0,0,0,.14)',border:'1px solid #e5e1d8',padding:'22px 40px',color:INK,boxSizing:'border-box'}}>
      <div style={{display:'flex',alignItems:'center',gap:18}}><span style={{fontFamily:SANS,fontWeight:900,fontSize:40,whiteSpace:'nowrap'}}>{who}</span><span style={{fontFamily:SANS,fontWeight:800,fontSize:26,color:'#fff',background:GREEN,padding:'3px 14px',borderRadius:6,whiteSpace:'nowrap'}}>{d}</span></div>
      <div style={{fontFamily:i===2?TIMES:SANS,fontStyle:i===2?'italic':'normal',fontWeight:i===2?400:700,fontSize:i===2?32:34,marginTop:8,color:'#374151',whiteSpace:'nowrap'}}>{t}</div></div>;})}
    <Tag k={'実際'} t={'3つとも、会社と研究者が自分で公開した報告'} style={{position:'absolute',left:80,bottom:176}}/>
  </Panel>;};
// あなたのスマホ（2D・イメージ）：AIのボタンを押す
const Phone:React.FC<{s:number}>=({s})=>{const a=st('h7')-0.15,b=st('h8')-0.2;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const tp=at('h7','AI')-0.2;const press=Math.exp(-Math.pow((s-tp)/0.18,2));const kc=ease((s-tp-0.3)/0.5);const kb=ease((s-at('h7','檻の中')+0.1)/0.4);
  return <Panel o={o} bg={'#e9e2d6'}>
    <div style={{position:'absolute',left:'50%',top:250,transform:'translateX(-50%) scale(.8)',transformOrigin:'top center',width:420,height:820,borderRadius:58,background:'#14171c',padding:18,boxSizing:'border-box',boxShadow:'0 30px 70px rgba(0,0,0,.35)'}}>
      <div style={{width:'100%',height:'100%',borderRadius:42,background:'#f4f6f9',position:'relative',overflow:'hidden'}}>
        <div style={{position:'absolute',left:0,right:0,top:40,textAlign:'center',fontFamily:SANS,fontWeight:700,fontSize:26,color:'#6b7280'}}>21:30</div>
        {kc>0&&<div style={{position:'absolute',left:28,right:28,top:150,opacity:kc}}>
          <div style={{background:'#dbe7f3',borderRadius:22,padding:'16px 20px',width:'72%',marginLeft:'auto',fontFamily:SANS,fontSize:26,color:INK}}>明日の天気は？</div>
          <div style={{background:'#fff',borderRadius:22,padding:'16px 20px',width:'78%',marginTop:18,fontFamily:SANS,fontSize:26,color:INK,boxShadow:'0 4px 10px rgba(0,0,0,.06)'}}>晴れのち、くもりです。</div></div>}
        <div style={{position:'absolute',left:'50%',bottom:70,width:150,height:150,marginLeft:-75,borderRadius:75,background:`radial-gradient(circle at 40% 35%, #ffb27a, ${RED})`,transform:`scale(${1-0.1*press})`,display:'flex',alignItems:'center',justifyContent:'center',boxShadow:`0 0 ${20+40*press}px rgba(217,66,59,.5)`}}>
          <span style={{fontFamily:SANS,fontWeight:900,fontSize:58,color:'#fff'}}>AI</span></div>
      </div></div>
    <div style={{position:'absolute',left:'50%',top:820+48*(1-press),marginLeft:20,width:110,height:110,borderRadius:55,background:'rgba(240,200,170,.85)',opacity:cl((s-a)/0.3)*(s<tp+0.6?1:cl(1-(s-tp-0.6)/0.3))}}/>
    <Band o={kb} top={110} size={52} a={<>このボタンの向こうにも、<span style={{color:'#ffb27a'}}>檻</span></>}/>
    <Tag k={'イメージ'} t={'あなたのスマホ'} style={{position:'absolute',left:80,top:56}}/>
  </Panel>;};
// 5枚の扉：番号を扉の上に重ねる
const Doors:React.FC<{s:number,p:Pose}>=({s,p})=>{if(place(s)!=='D')return null;const hot=s>=st('h9')-0.1&&s<en('h9')+0.3;const c1=s>=st('c1')-0.4;
  return <>{DOOR_Z.map((z,i)=>{const q=scr(p,[D0.x+DOOR_X+0.06,1.5,D0.z+z]);if(q[0]<60||q[0]>1860||q[1]<40||q[1]>1000)return null;const red=(i===4&&hot)||(i===0&&c1);
    const ka=s<st('h8')+i*0.35?0:ease((s-st('h8')-i*0.35)/0.3);const kk=c1?1:ka;if(kk<=0)return null;
    return <div key={i} style={{position:'absolute',left:q[0],top:q[1],transform:`translate(-50%,-50%) scale(${0.85+0.15*kk})`,opacity:kk,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',background:red?RED:'rgba(20,24,32,.86)',width:64,height:64,borderRadius:32,display:'flex',alignItems:'center',justifyContent:'center'}}>{i+1}</div>;})}</>;};
const H89:React.FC<{s:number}>=({s})=>{const o8=fo(s,st('h8')-0.05,st('h9')-0.15,0.25,0.15);const o9=fo(s,st('h9')-0.05,en('h9')+0.25,0.2,0.2);
  return <><Band o={o8} top={70} size={58} a={<>AIを閉じ込める<span style={{color:'#ffb27a'}}>5枚の扉</span>。いま、何枚開いている？</>}/>
    <Band o={o9} top={70} a={<><span style={{color:'#ff9a90'}}>5枚目</span>が、一番やっかい</>}/></>;};
const Title:React.FC<{s:number}>=({s})=>{const a=en('h9')+0.3,b=st('c1')-0.4;const o=fo(s,a,b,0.35,0.35);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(16,19,24,.97)',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:70,color:'#e9e4da',letterSpacing:2*k,textAlign:'center',lineHeight:1.5}}>AIたちは、檻の中で秘密の掲示板を作っていた。<br/><span style={{color:'#ff9a90',fontSize:96}}>超知能は、閉じ込めておけるのか</span></div><div style={{width:760*k,height:5,background:RED,marginTop:30}}/></AbsoluteFill>;};
// 左上：場所の札（何の場所かを必ず書く）と、開いた扉の数
const Where:React.FC<{s:number}>=({s})=>{const pl=place(s);const t0=(pl==='N'||pl==='T'||pl==='C')?'研究所：AIを試す部屋':pl==='D'?'たとえ：AIを閉じ込める5枚の扉':'';if(!t0)return null;
  return <div style={{position:'absolute',left:50,top:40,display:'flex',alignItems:'center',gap:0,fontFamily:SANS,whiteSpace:'nowrap'}}>
    <div style={{background:'rgba(20,24,32,.84)',color:'#fff',fontWeight:800,fontSize:28,padding:'8px 20px'}}>{t0}</div>
    <div style={{background:'rgba(255,255,255,.9)',color:'#4b5563',fontWeight:700,fontSize:24,padding:'9px 14px'}}>イメージ</div></div>;};
const Count:React.FC<{s:number}>=({s})=>{const on=place(s)==='D'||s>=st('c1')-0.4;if(!on||s<st('h8')-0.2)return null;
  return <div style={{position:'absolute',right:50,top:40,background:'rgba(20,24,32,.84)',padding:'10px 24px',textAlign:'center',color:'#fff'}}>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:22,letterSpacing:2,whiteSpace:'nowrap'}}>開いた扉</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:52,whiteSpace:'nowrap',lineHeight:1.1}}><span style={{color:'#ffb27a'}}>0</span> / 5</div></div>;};
const C1:React.FC<{s:number}>=({s})=><Band o={fo(s,st('c1')-0.1,st('c2')-0.2,0.25,0.2)} top={110} a={<>1枚目の扉：<span style={{color:'#ffb27a'}}>檻そのもの</span></>}/>;
const Def:React.FC<{s:number}>=({s})=>{const o=fo(s,at('c2','サンドボックス')-0.4,C13_DUR/FPS-0.8,0.3,0.4);if(o<=0)return null;const k2=ease((s-at('c2','これが')+0.1)/0.4);
  return <div style={{position:'absolute',left:90,top:170,opacity:o,width:820,background:'rgba(255,255,255,.96)',borderTop:`8px solid ${BLUE}`,padding:'24px 40px 30px',color:INK,boxShadow:'0 14px 40px rgba(0,0,0,.3)'}}>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#6b7280',whiteSpace:'nowrap'}}>ことば</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:68,marginTop:4,whiteSpace:'nowrap'}}>サンドボックス</div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:40,lineHeight:1.4,marginTop:10}}>AIを入れておく、<span style={{color:RED}}>外とつながらない部屋</span></div>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#6b7280',marginTop:8,whiteSpace:'nowrap'}}>直訳は「砂場」</div>
    {k2>0&&<div style={{marginTop:16,opacity:k2,display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',background:INK,padding:'6px 26px',whiteSpace:'nowrap'}}>＝ 今のAIの「檻」</div>}</div>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};
const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const a=grainSvg(k%7),b=grainSvg((k+1)%7);const O=0.04;
  return <><AbsoluteFill style={{backgroundImage:a,opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:b,opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};

export const Cine13:React.FC=()=>{const [fh]=React.useState(()=>delayRender('fonts13'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(fh));},[fh]);
  const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C13_DUR/FPS;const p=pose(s);const dark=isNight(s);
  const bgm=hasFile('z13/bgm.mp3');const hasVoice=hasFile('z13/001.wav');
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
    <Where s={s}/><Count s={s}/><Doors s={s} p={p}/>
    <Hook s={s}/><H3 s={s} p={p}/><H5 s={s} p={p}/><H89 s={s}/><C1 s={s}/><Def s={s}/>
    <Board s={s}/><Proof s={s}/><Phone s={s}/>
    <Title s={s}/>
    <AbsoluteFill style={{background:'#0b0d12',opacity:cl((s-(END-0.6))/0.5)}}/>
    <Sub s={s}/>
    </TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z13/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&Array.from({length:Math.ceil(C13_DUR/BGM_F)},(_,k)=><Sequence key={'b'+k} from={k*BGM_F} durationInFrames={BGM_F} layout="none"><Audio src={staticFile('z13/bgm.mp3')} volume={(fr:number)=>{const t=(fr+k*BGM_F)/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;const fade=Math.min(1,Math.max(0,(END-t)/1.5));return base*Math.min(1,t/1.0)*fade;}}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.25)}}/>
  </AbsoluteFill>;};
