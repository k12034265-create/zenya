// 11本目 試作：冒頭〜①2027年の頭（黒板の年表を定点にした、未来の予測の解説）
// 札は3種類：「予測」（実在の人・機関の予想。出典つき）／「このチャンネルの試算」／「実写・イメージ」
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,getStaticFiles,OffthreadVideo,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {World,pose,scr,Pose,SANS,SERIF,ORANGE,RED,INK,GREEN,BLUE,I0,TT,ITX,BX,BS,AIFOOT,BOX,BF,BZ,TLY,PLW,PLH,PLY,plX,PL,plOpen,plHot,numAp,RESET,boxAp,itemAp,inRoom,inInv,isO5} from './C11world';
import {T,VOICE_LINES,DUR,ST,C11_DUR,st,en,at,dur,cl,ease,fo,FPS} from './c11script';
export {T,VOICE_LINES,C11_DUR};
const LINT=!!(getInputProps() as any).lint;
const MONO='"Menlo","DejaVu Sans Mono",monospace';const TIMES='"Times New Roman","Liberation Serif",serif';

// ================= 共通の部品 =================
// 札：予測／試算／実際の文章
const Tag:React.FC<{k:'予測'|'試算'|'実際',t?:string,style?:any}>=({k,t,style})=>{const c=k==='予測'?BLUE:k==='試算'?ORANGE:GREEN;const lab=k==='予測'?'予測':k==='試算'?'このチャンネルの試算':'実際の文章・発言';
  return <div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap',boxShadow:'0 6px 18px rgba(0,0,0,.2)',...style}}>
    <div style={{background:c,color:'#fff',fontWeight:900,fontSize:34,padding:'6px 20px',letterSpacing:3}}>{lab}</div>
    {t&&<div style={{background:'rgba(255,255,255,.95)',color:INK,fontWeight:700,fontSize:32,padding:'7px 20px'}}>{t}</div>}</div>;};
// 上の帯（黒）と強調（赤）
const Band:React.FC<{o:number,top?:number,a:any,b?:any,kb?:number,serif?:boolean,size?:number}>=({o,top=120,a,b,kb=1,serif,size=64})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
  <div style={{fontFamily:serif?SERIF:SANS,fontWeight:serif?700:900,fontSize:size,color:'#fff',background:'rgba(20,24,32,.84)',padding:'10px 44px',whiteSpace:'nowrap'}}>{a}</div>
  {b&&<div style={{opacity:kb,transform:`scale(${0.9+0.1*kb})`,marginTop:12,fontFamily:SANS,fontWeight:900,fontSize:size*0.8,color:'#fff',background:RED,display:'inline-block',padding:'6px 34px',whiteSpace:'nowrap'}}>{b}</div>}</div>;
// 3Dの物の上に重ねる小さな名札
const Lbl:React.FC<{xy:number[],o:number,children:any,c?:string,size?:number,dy?:number}>=({xy,o,children,c=INK,size=34,dy=0})=>o<=0?null:<div style={{position:'absolute',left:xy[0],top:xy[1]+dy,transform:'translate(-50%,-50%)',opacity:o,fontFamily:SANS,fontWeight:800,fontSize:size,color:c,background:'rgba(255,255,255,.94)',padding:'4px 18px',borderRadius:10,boxShadow:'0 6px 16px rgba(0,0,0,.22)',whiteSpace:'nowrap'}}>{children}</div>;

// ================= 冒頭 =================
// 0秒：答えの1文（タイトルの問いへの答え。時間を1つ入れる）
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,0.08,en('o1')+0.15,0.2,0.25);if(o<=0)return null;const k=ease((s-at('o1','2030年代')+0.15)/0.4);const k2=ease((s-at('o1','終わり')+0.1)/0.3);
  return <div style={{position:'absolute',left:'50%',top:560,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:76,color:'#fff',background:'rgba(20,24,32,.86)',padding:'10px 46px',whiteSpace:'nowrap',display:'inline-block'}}>人類が発明をする時代は</div><br/>
    <div style={{opacity:k,transform:`scale(${0.88+0.12*k})`,marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:112,color:INK,background:'rgba(255,255,255,.96)',display:'inline-block',padding:'2px 46px',whiteSpace:'nowrap'}}>2030年代に<span style={{color:k2>0.5?'#fff':RED,background:k2>0.5?RED:'transparent',padding:'0 14px',marginLeft:8}}>終わる</span></div></div>;};
// 3つの未来（早口で。1つごとに場面が変わる）
const Three:React.FC<{s:number}>=({s})=>{const L:[string,string,string,string,string][]=[['o3','2028年','AIが、AIの研究者になる','予測','OpenAIの目標（2025年10月）'],['o4','2030年代','100年分の医学の進歩が、10年で','予測','Anthropic CEO（2024年10月）'],['o5','その先','発明は全部、機械の仕事になる','予測','I・J・グッド（1965年）']];
  return <>{L.map(([k,y,t,tg,src],i)=>{const a=st(k)-0.05,b=i<2?st(L[i+1][0])-0.12:st('o6')-0.1;const o=fo(s,a,b,0.15,0.12);if(o<=0)return null;const kk=ease((s-a-0.5)/0.35);
    return <React.Fragment key={k}><div style={{position:'absolute',left:90,top:90,opacity:o}}>
      <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:92,color:'#fff',background:i===2?RED:ORANGE,padding:'0 34px',whiteSpace:'nowrap',lineHeight:1.25}}>{y}</div><br/>
      <div style={{opacity:kk,transform:`translateX(${(1-kk)*-30}px)`,display:'inline-block',marginTop:12,fontFamily:SANS,fontWeight:900,fontSize:62,color:INK,background:'rgba(255,255,255,.96)',padding:'6px 30px',whiteSpace:'nowrap'}}>{t}</div></div>
      <Tag k={'予測'} t={src} style={{position:'absolute',left:90,bottom:180,opacity:o*kk}}/></React.Fragment>;})}</>;};
// 作り話ではない → 本人たちの名前と日付（白い画面に明暗をひっくり返す）
const PEOPLE:[string,string,string,string,string][]=[
  ['サム・アルトマン','OpenAI　CEO','2025年・本人の文章','2030年代、|知能と|エネルギーは、|とてつもなく|豊富になる','“In the 2030s, intelligence and energy … are going to become wildly abundant.”'],
  ['ダリオ・アモデイ','Anthropic　CEO','2024年10月・本人の文章','50〜100年分の|生物学の進歩が、|5〜10年で','“the next 50-100 years of biological progress in 5-10 years”'],
  ['デミス・ハサビス','Google DeepMind　CEO','2025年4月・テレビ番組','AIの助けで、|いつか|全ての病気を|治せるかもしれない','“I think one day maybe we can cure all disease with the help of AI.”']];
const Proof:React.FC<{s:number}>=({s})=>{const a=st('o6')-0.1,b=st('o7')-0.2;const o=fo(s,a,b,0.12,0.2);if(o<=0)return null;const k=ease((s-a)/0.4);
  const tm=[st('o6')+0.1,st('o6')+0.8,st('o6')+1.5];const kr=ease((s-at('o6','トップ')+0.2)/0.4),kn=ease((s-at('o6','名前')+0.2)/0.5);const zz=1+0.025*cl((s-a)/(b-a));
  return <AbsoluteFill style={{opacity:o,background:'#f7f5ef'}}>
    <div style={{position:'absolute',left:80,top:56,fontFamily:SANS,fontWeight:900,fontSize:54,color:'#fff',background:RED,padding:'6px 30px',transform:`rotate(-3deg) scale(${1.25-0.25*k})`,whiteSpace:'nowrap'}}>作り話ではない</div>
    <div style={{position:'absolute',left:560,top:74,fontFamily:SANS,fontWeight:800,fontSize:40,color:INK,whiteSpace:'nowrap'}}>AIを作る会社のトップ本人が、名前を出して残した予想</div>
    <div style={{position:'absolute',left:80,right:80,top:200,display:'flex',gap:30,transform:`scale(${zz})`}}>{PEOPLE.map(([n,r,d,j,e],i)=>{const kk=ease((s-tm[i])/0.4);
      return <div key={n} style={{flex:1,opacity:kk,transform:`translateY(${(1-kk)*40}px)`,background:'#fff',borderTop:`8px solid ${BLUE}`,boxShadow:'0 16px 40px rgba(0,0,0,.16)',padding:'28px 30px 30px',color:INK,height:590,position:'relative'}}>
        <div style={{fontFamily:SANS,fontWeight:800,fontSize:27,whiteSpace:'nowrap'}}><span style={{color:kr>0.5?'#fff':'#6b7280',background:kr>0.5?BLUE:'transparent',padding:'2px 10px',marginLeft:-10}}>{r}</span></div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:52,marginTop:4,whiteSpace:'nowrap'}}><span style={{backgroundImage:'linear-gradient(#ffe27a,#ffe27a)',backgroundRepeat:'no-repeat',backgroundPosition:'0 88%',backgroundSize:`${kn*100}% 34%`}}>{n}</span></div>
        <div style={{display:'inline-block',marginTop:12,fontFamily:SANS,fontWeight:800,fontSize:26,color:'#fff',background:GREEN,padding:'4px 16px',borderRadius:6,whiteSpace:'nowrap'}}>{d}</div>
        <div style={{height:2,background:'#e5e1d8',margin:'22px 0'}}/>
        <div style={{fontFamily:SERIF,fontWeight:700,fontSize:42,lineHeight:1.4}}>{('「'+j+'」').split('|').map((x,q)=><span key={q} style={{display:'inline-block'}}>{x}</span>)}</div>
        <div style={{position:'absolute',left:30,right:30,bottom:26,fontFamily:TIMES,fontStyle:'italic',fontSize:27,lineHeight:1.3,color:'#4b5563'}}>{e}</div></div>;})}</div>
    <Tag k={'予測'} t={'それぞれ本人の文章・発言から（訳はこのチャンネル）'} style={{position:'absolute',left:80,bottom:176}}/>
  </AbsoluteFill>;};
// あなたの年齢（実写の上に）
const You:React.FC<{s:number}>=({s})=>{const m=at('o7','いま小学生')-0.1;const L:[number,number,string,string,string][]=[[st('o7')-0.1,m,'いま30歳のあなたなら','40歳になる前に','40歳'],[m,en('o7')+0.25,'いま小学生の子なら','就職する前に','就職']];
  return <>{L.map(([a,b,x,y],i)=>{const o=fo(s,a,b,0.15,0.15);if(o<=0)return null;const k=ease((s-(i===0?at('o7','40歳'):at('o7','就職'))+0.15)/0.35);
    return <div key={i} style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
      <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:72,color:'#fff',background:'rgba(20,24,32,.86)',padding:'8px 44px',whiteSpace:'nowrap'}}>{x}</div><br/>
      <div style={{opacity:k,transform:`scale(${0.9+0.1*k})`,display:'inline-block',marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:100,color:'#fff',background:RED,padding:'2px 46px',whiteSpace:'nowrap'}}>{y}</div></div>;})}</>;};

// ================= 定点：黒板の札の文字（立体には書かず、画面に重ねる） =================
const Plaques:React.FC<{s:number,p:Pose}>=({s,p})=>{if(!inRoom(s))return null;const hot=plHot(s);
  const cover=Math.max(fo(s,0.05,en('o1')+0.15,0.2,0.25)); // 冒頭の大きい文字の間は「？」を出さない（重なるため）
  return <>{[0,1,2,3,4].map(i=>{const c=scr(p,[plX(i),PLY+PLH/2,BF+0.035]);const top=scr(p,[plX(i),PLY+PLH,BF+0.035]);const bot=scr(p,[plX(i),PLY,BF+0.035]);const lf=scr(p,[plX(i)-PLW/2,PLY+PLH/2,BF+0.035]),rt=scr(p,[plX(i)+PLW/2,PLY+PLH/2,BF+0.035]);
    const hpx=bot[1]-top[1],wpx=rt[0]-lf[0];if(lf[0]<110||rt[0]>1810||top[1]<70||bot[1]>1000)return null;const o=plOpen(s,i);const sx=Math.abs(Math.cos(o*Math.PI));const open=o>0.5;const red=i===4&&hot>0.5;
    const txt=open?PL[i]:'？';const fs=open?Math.min(hpx*0.42,wpx*0.9/Math.max(3.2,PL[i].length)):hpx*0.62;
    const nk=s<RESET()?ease((s-numAp(i))/0.3):1;const bx=scr(p,[plX(i),TLY-0.2,BF+0.01]);
    return <React.Fragment key={i}>
      <div style={{position:'absolute',left:c[0],top:c[1],transform:`translate(-50%,-50%) scaleX(${sx})`,fontFamily:SANS,fontWeight:900,fontSize:fs,color:red?'#fff':open?(i===4?RED:INK):'#8a7550',whiteSpace:'pre',lineHeight:1}}>{txt}</div>
      {nk>0&&(cover<=0)&&bx[0]>110&&bx[0]<1810&&bx[1]>70&&bx[1]<1000&&<div style={{position:'absolute',left:bx[0],top:bx[1],transform:'translate(-50%,-50%)',opacity:nk,fontFamily:SANS,fontWeight:900,fontSize:hpx*0.3,color:i===4&&hot>0.5?'#ffb0a8':'#f4f1e6',whiteSpace:'pre',lineHeight:1}}>{'①②③④⑤'[i]}</div>}
    </React.Fragment>;})}</>;};
// 予告：5つの未来
const Preview:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o8')-0.05,st('o9')-0.25,0.25,0.2);const o2=fo(s,st('o10')-0.05,en('o10')+0.1,0.25,0.25);
  return <><Band o={o} top={96} a={<>予想されている未来を、年表の順に<span style={{color:'#ffb27a'}}>5つ</span></>}/>
    <Band o={o2} top={96} a={<><span style={{color:'#ff9a90'}}>5つ目</span>が、一番やっかい</>}/></>;};
const Title:React.FC<{s:number}>=({s})=>{const a=en('o10')+0.1,b=st('a1')-0.2;const o=fo(s,a,b,0.35,0.35);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(241,230,214,.97)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:104,color:INK,letterSpacing:4*k,textAlign:'center',lineHeight:1.35}}>超知能は<br/>「<span style={{color:RED}}>人類最後の発明</span>」になる</div><div style={{width:700*k,height:5,background:RED,marginTop:30}}/></AbsoluteFill>;};

// ================= 1章：なぜ「最後」と言えるのか =================
const Ch1:React.FC<{s:number,p:Pose}>=({s,p})=>{
  const oA=fo(s,st('a1')-0.2,st('a2')-0.2,0.3,0.2);
  // グッドの名札（顔写真は使わず、名前・肩書き・年）
  const oG=fo(s,at('a2','イギリス')-0.3,st('a3')-1.05,0.3,0.2);const kG=ease((s-at('a2','I・J')+0.2)/0.4);const c65=scr(p,[-2.4,TLY-0.26,BF]);const o65=fo(s,at('a2','1965年')-0.2,st('a3')-1.05,0.3,0.2);
  return <>
    <Band o={oA} top={120} a={<>最初に、理屈を<span style={{color:'#ffb27a'}}>1分</span>だけ</>} b={'なぜ「最後」と言えるのか'} kb={ease((s-st('a1')-0.5)/0.4)}/>
    {o65>0&&<div style={{position:'absolute',left:c65[0],top:c65[1],transform:'translate(-50%,-50%)',opacity:o65,fontFamily:SANS,fontWeight:900,fontSize:64,color:'#f2c14e',whiteSpace:'nowrap'}}>1965</div>}
    {oG>0&&<div style={{position:'absolute',left:1040,top:150,width:760,opacity:oG,background:'rgba(255,255,255,.96)',borderTop:`8px solid ${BLUE}`,padding:'26px 40px 30px',color:INK,boxShadow:'0 14px 40px rgba(0,0,0,.25)'}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:30,color:'#6b7280',whiteSpace:'nowrap'}}>この未来を、最初に予想した人</div>
      <div style={{opacity:kG,fontFamily:SERIF,fontWeight:700,fontSize:84,marginTop:4,whiteSpace:'nowrap'}}>I・J・グッド</div>
      <div style={{opacity:kG,fontFamily:SANS,fontWeight:700,fontSize:34,marginTop:4,whiteSpace:'nowrap'}}>イギリスの数学者</div>
      <div style={{opacity:kG,display:'inline-block',marginTop:14,fontFamily:SANS,fontWeight:800,fontSize:28,color:'#fff',background:GREEN,padding:'4px 16px',borderRadius:6,whiteSpace:'nowrap'}}>1965年の論文</div></div>}
  </>;};
// 発明の机に重ねる文字
const TableTxt:React.FC<{s:number,p:Pose}>=({s,p})=>{if(!inInv(s)||isO5(s))return null;const P3=(x:number,y:number,z=0)=>scr(p,[I0.x+x,y,I0.z+z]);
  const NM=['火','車輪','電気','コンピューター'];
  const oI=fo(s,st('a3')-0.1,st('a5')-0.25,0.2,0.2);const head=P3(-1.55,1.72,-0.85);const kH=ease((s-at('a3','全部'))/0.5);
  const oB=fo(s,st('a4')-0.05,st('a5')-0.25,0.25,0.2);
  const o5=fo(s,st('a5')-0.1,st('a6')-0.25,0.25,0.2);const k5=ease((s-at('a5','発明できたら')+0.3)/0.4);
  const o6=fo(s,st('a6')-0.1,st('a7')-0.3,0.25,0.2);
  const o9=fo(s,st('a9')-0.1,st('a10')-0.3,0.25,0.2);const k9=ease((s-at('a9','最後。'))/0.35);
  return <>
    {oI>0&&<svg width={1920} height={1080} style={{position:'absolute',left:0,top:0,opacity:oI*kH}}>{[0,1,2,3].map(i=>{const q=P3(ITX[i],TT+0.52);return <line key={i} x1={head[0]} y1={head[1]+10} x2={head[0]+(q[0]-head[0])*kH} y2={head[1]+10+(q[1]-head[1]-10)*kH} stroke={ORANGE} strokeWidth={6} strokeDasharray="4 14" strokeLinecap="round"/>;})}</svg>}
    {[0,1,2,3].map(i=><Lbl key={i} xy={P3(ITX[i],TT-0.2,0.5)} o={oI*ease((s-itemAp(i)-0.1)/0.3)}>{NM[i]}</Lbl>)}
    <Lbl xy={head} dy={-58} o={oI*kH} c={'#fff'} size={40}><span style={{color:ORANGE}}>人間の頭</span></Lbl>
    <Band o={oB} top={96} a={<>発明の工場は、ずっと<span style={{color:'#ffb27a'}}>人間の頭</span>だけ</>}/>
    <Band o={o5} top={96} serif a={<>人間より賢い<span style={{color:'#ffb27a'}}>頭そのもの</span>を、発明できたら？</>}/>
    <Lbl xy={P3(BX[0],TT-0.16,0.5)} o={o5*k5} size={38}>人間より賢い頭</Lbl>
    <Band o={o6} top={96} a={<>その頭は、<span style={{color:'#ffb27a'}}>もっと賢い頭</span>を設計できる</>}/>
    {o6>0&&[0,1,2].map(i=>{const k=ease((s-boxAp(i)-0.2)/0.3);return <Lbl key={i} xy={P3(BX[i],TT-0.18,0.5)} o={o6*k} size={30+i*4} c={i===2?RED:INK}>{['賢い頭','もっと賢い頭','さらに賢い頭'][i]}</Lbl>;})}
    {o6>0&&<svg width={1920} height={1080} style={{position:'absolute',left:0,top:0,opacity:o6}}>{[0,1].map(i=>{const k=ease((s-boxAp(i+1)+0.2)/0.4);if(k<=0)return null;const a=P3(BX[i]+0.3*BS[i],TT+0.3),b=P3(BX[i+1]-0.3*BS[i+1],TT+0.3);const x2=a[0]+(b[0]-a[0])*k;
      return <g key={i}><line x1={a[0]} y1={a[1]} x2={x2} y2={a[1]} stroke={RED} strokeWidth={9} strokeLinecap="round"/><polygon points={`${x2+18},${a[1]} ${x2-4},${a[1]-14} ${x2-4},${a[1]+14}`} fill={RED}/></g>;})}</svg>}
    {o6>0&&[0,1].map(i=>{const a=P3((BX[i]+BX[i+1])/2+0.05*i,TT+0.3);return <div key={i} style={{position:'absolute',left:a[0],top:a[1]-34,transform:'translate(-50%,-50%)',opacity:o6*ease((s-boxAp(i+1))/0.4),fontFamily:SANS,fontWeight:900,fontSize:28,color:RED,background:'rgba(255,255,255,.92)',padding:'0 10px',borderRadius:6,whiteSpace:'nowrap'}}>設計</div>;})}
    <Band o={o9} top={96} a={<>ここから先の発明は、<span style={{color:'#ffb27a'}}>全部その機械がやる</span></>} b={'だから、人間にとっては「最後の発明」'} kb={k9}/>
  </>;};
// グッドの文（原文と訳）。「…」の先は動画の最後に
const Quote:React.FC<{s:number}>=({s})=>{const o=Math.max(fo(s,st('a7')-0.1,st('a9')-0.3,0.2,0.25),fo(s,st('a10')-0.1,st('a11')-0.3,0.2,0.25));if(o<=0)return null;const late=s>st('a10')-0.3;
  const k1=late?1:ease((s-st('a8')+0.1)/0.5),k2=late?1:ease((s-at('a8','人間が')+0.1)/0.5),k3=late?1:ease((s-at('a8','最後の')+0.1)/0.5);
  const blink=0.35+0.65*(0.5+0.5*Math.sin(s*5));const kt=ease((s-at('a10','続き')+0.1)/0.4);const z=1+0.02*cl((s-st('a7'))/12);
  return <AbsoluteFill style={{opacity:o,background:'#f7f5ef',alignItems:'center',justifyContent:'center'}}>
    <div style={{transform:`scale(${z})`,width:1500,background:'#fff',boxShadow:'0 18px 50px rgba(0,0,0,.18)',padding:'50px 80px 56px',color:INK,border:'1px solid #e5e1d8',marginTop:-70,position:'relative'}}>
      <div style={{fontFamily:MONO,fontSize:24,color:'#6b7280',whiteSpace:'nowrap'}}>Advances in Computers, Vol. 6 (1965)</div>
      <div style={{fontFamily:TIMES,fontWeight:700,fontSize:40,lineHeight:1.25,marginTop:12,whiteSpace:'nowrap'}}>Speculations Concerning the First Ultraintelligent Machine</div>
      <div style={{fontFamily:TIMES,fontSize:30,color:'#374151',marginTop:8,whiteSpace:'nowrap'}}>Irving John Good</div>
      <div style={{height:2,background:'#e5e1d8',margin:'26px 0'}}/>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:66,lineHeight:1.45}}>
        <span style={{opacity:k1}}>「最初の超知能の機械は、</span><br/><span style={{opacity:k2}}>人間が作る必要のある、</span><br/><span style={{opacity:k3}}><span style={{color:'#fff',background:RED,padding:'0 14px'}}>最後の発明</span>になる</span><span style={{opacity:k3*blink,color:RED,fontWeight:900}}> ……</span><span style={{opacity:k3}}>」</span></div>
      <div style={{opacity:k3,fontFamily:TIMES,fontStyle:'italic',fontSize:32,lineHeight:1.35,color:'#4b5563',marginTop:26}}>“Thus the first ultraintelligent machine is the last invention that man need ever make, <span style={{opacity:blink,color:RED,fontStyle:'normal',fontWeight:700}}>…</span>”</div>
      {late&&<div style={{position:'absolute',right:60,top:150,opacity:kt,transform:`rotate(-5deg) scale(${1.3-0.3*kt})`,border:`6px solid ${RED}`,color:RED,background:'rgba(255,255,255,.95)',fontFamily:SANS,fontWeight:900,fontSize:44,padding:'6px 24px',borderRadius:10,whiteSpace:'nowrap'}}>続きは、動画の最後に</div>}
    </div>
    <Tag k={'予測'} t={'I・J・グッド（1965年）の論文より。訳はこのチャンネル'} style={{position:'absolute',left:80,bottom:176}}/>
  </AbsoluteFill>;};
// 60年前の予想 → いま何年の日付がついているか
const Sixty:React.FC<{s:number,p:Pose}>=({s,p})=>{const o=fo(s,st('a11')-0.1,st('b1')-0.7,0.3,0.2);if(o<=0)return null;const a=scr(p,[-2.4,TLY-0.22,BF]);const kq=ease((s-at('a11','いま、')+0.1)/0.4);
  return <><Band o={o} top={70} size={58} a={<><span style={{color:'#ffb27a'}}>60年前</span>の予想に</>} b={'いま、何年の日付がついているのか'} kb={kq}/>
    <div style={{position:'absolute',left:a[0],top:a[1],transform:'translate(-50%,-50%)',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:34,color:'#f2c14e',whiteSpace:'nowrap'}}>1965</div></>;};

// ================= ① 2027年 =================
// 物差し：AIが人の手を借りずに片づけられる仕事の長さ
const Ruler:React.FC<{s:number}>=({s})=>{const a=at('b2','AIが人の')-0.1,b=st('b3')-0.3;const o=fo(s,a,b,0.25,0.2);if(o<=0)return null;const k=ease((s-a-0.3)/(b-a-0.8));const W0=1200;
  return <div style={{position:'absolute',left:'50%',top:110,transform:'translateX(-50%)',opacity:o,width:W0+120,background:'rgba(255,255,255,.96)',borderTop:`8px solid ${ORANGE}`,padding:'22px 60px 26px',boxShadow:'0 14px 40px rgba(0,0,0,.25)',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:46,whiteSpace:'nowrap'}}>物差し＝AIが<span style={{color:RED}}>1人で片づけられる仕事の長さ</span></div>
    <div style={{position:'relative',height:74,marginTop:18,background:'#f2c14e',borderRadius:6,overflow:'hidden'}}>
      {Array.from({length:49},(_,i)=><div key={i} style={{position:'absolute',left:i*25+(W0-1200)/2,top:0,width:3,height:i%4===0?40:22,background:'#5a4a1f'}}/>)}
      <div style={{position:'absolute',left:0,bottom:0,height:20,width:W0*k,background:RED}}/></div>
    <div style={{fontFamily:SANS,fontSize:28,color:'#6b7280',marginTop:12,whiteSpace:'nowrap'}}>人なら何時間かかる仕事を、助けなしでやり切れるか（出典：METR／AIの力を測る研究機関）</div></div>;};
// グラフ（2D）：仕事の長さ。実測の点と、このチャンネルの試算（点線）
const HRS=(dy:number)=>27*Math.pow(2,dy/0.3); // dy＝2026年11月からの年数。3.6か月（0.3年）ごとに2倍
const Graph:React.FC<{s:number}>=({s})=>{const a=st('b3')-0.15,b=st('b7')-0.35;const o=fo(s,a,b,0.2,0.25);if(o<=0)return null;
  const GW=1400,GH=500,X0=250,Y0=230;
  const ym=60+(420-60)*ease((s-st('b4')-0.6)/Math.max(1,(at('b5','約270')-st('b4')-0.6)))+(3200-420)*ease((s-st('b6'))/Math.max(1,at('b6','約2,700')-st('b6')));
  const tEnd=s<st('b4')?0:s<st('b5')?0.3*ease((s-st('b4')-0.5)/(dur('b4')))*1.0:s<st('b6')?0.3+0.7*ease((s-st('b5'))/(at('b5','約270')-st('b5'))):1+ease((s-st('b6'))/(at('b6','約2,700')-st('b6')));
  const X=(dy:number)=>X0+(dy+0.25)/2.45*GW;const Y=(h:number)=>Y0+GH-Math.min(1.08,h/ym)*GH;
  const path=(d0:number,d1:number)=>{const n=60;let p='';for(let i=0;i<=n;i++){const d=d0+(d1-d0)*i/n;p+=(i?'L':'M')+X(d).toFixed(1)+','+Y(HRS(d)).toFixed(1)+' ';}return p;};
  const n27=Math.round(27*ease((s-at('b3','最大')+0.4)/0.7));const k27=ease((s-at('b3','最大')+0.4)/0.4);const kx=ease((s-at('b3','約3.6')+0.2)/0.4);
  const k270=ease((s-at('b5','約270')+0.1)/0.35),k2700=ease((s-at('b6','約2,700')+0.1)/0.35);const kTag=ease((s-at('b4','このチャンネル')+0.2)/0.35);
  const kM=ease((s-at('b5','会社員')+0.1)/0.4),kY=ease((s-at('b6','会社員')+0.1)/0.4);
  const ref=(h:number,t:string,k:number,c:string)=>k<=0||h/ym>1.05?null:<g opacity={k}><line x1={X0} y1={Y(h)} x2={X0+GW} y2={Y(h)} stroke={c} strokeWidth={3} strokeDasharray="14 10"/><rect x={X0+12} y={Y(h)-46} width={t.length*30+30} height={40} fill={c}/><text x={X0+26} y={Y(h)-17} fontFamily={SANS} fontWeight={800} fontSize={28} fill="#fff">{t}</text></g>;
  const dot=(dy:number,k:number,c:string,r=14)=>k<=0?null:<circle cx={X(dy)} cy={Y(HRS(dy))} r={r*k} fill={c} stroke="#fff" strokeWidth={5}/>;
  return <AbsoluteFill style={{opacity:o,background:'#f7f5ef'}}>
    <div style={{position:'absolute',left:90,top:50,fontFamily:SANS,fontWeight:900,fontSize:56,color:INK,whiteSpace:'nowrap'}}>AIが1人で片づけられる<span style={{color:RED}}>仕事の長さ</span></div>
    <div style={{position:'absolute',left:92,top:132,fontFamily:SANS,fontSize:30,color:'#6b7280',whiteSpace:'nowrap'}}>人なら何時間かかる仕事か。出典：METR（2026年11月20日の報告）。点線はこのチャンネルの試算</div>
    <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}>
      <line x1={X0} y1={Y0+GH} x2={X0+GW} y2={Y0+GH} stroke="#9aa0a8" strokeWidth={3}/><line x1={X0} y1={Y0} x2={X0} y2={Y0+GH} stroke="#9aa0a8" strokeWidth={3}/>
      {[[0,'2026年11月'],[1,'1年後（2027年の終わり）'],[2,'2年後（2028年の終わり）']].map(([d,t])=><g key={d as number}><line x1={X(d as number)} y1={Y0+GH} x2={X(d as number)} y2={Y0+GH+14} stroke="#9aa0a8" strokeWidth={3}/><text x={X(d as number)} y={Y0+GH+56} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={32} fill={INK}>{t as string}</text></g>)}
      {ref(170,'会社員の1か月（約170時間）',kM*(1-ease((s-st('b6'))/0.5)),'#5b7fa6')}{ref(2000,'会社員の1年（約2,000時間）',kY,'#5b7fa6')}
      <path d={path(-0.25,0)} fill="none" stroke={GREEN} strokeWidth={8} strokeLinecap="round" opacity={k27}/>
      {tEnd>0&&<path d={path(0,tEnd)} fill="none" stroke={ORANGE} strokeWidth={8} strokeDasharray="4 18" strokeLinecap="round"/>}
      {dot(0,k27,GREEN,16)}{dot(1,k270,ORANGE)}{dot(2,k2700,RED,18)}
    </svg>
    {k27>0&&(()=>{const c=ease((s-st('b6'))/0.6);return <div style={{position:'absolute',left:X(0)+26,top:Y(HRS(0))-118+50*c,opacity:k27,background:'#fff',borderLeft:`8px solid ${GREEN}`,padding:'6px 22px',boxShadow:'0 8px 22px rgba(0,0,0,.16)',color:INK}}>
      {c<0.5&&<div style={{opacity:1-2*c,fontFamily:SANS,fontWeight:700,fontSize:24,color:'#6b7280',whiteSpace:'nowrap'}}>2026年11月の報告（実測）</div>}<div style={{fontFamily:SANS,fontWeight:900,fontSize:62-22*c,lineHeight:1.1,whiteSpace:'nowrap'}}>最大 {n27}<span style={{fontSize:34-8*c}}>時間</span></div></div>;})()}
    {kx>0&&<div style={{position:'absolute',left:1180,top:210,opacity:kx*(1-ease((s-st('b5')+0.2)/0.3)),transform:`scale(${0.9+0.1*kx})`,background:GREEN,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:50,padding:'8px 30px',whiteSpace:'nowrap'}}>約3.6か月ごとに 2倍</div>}
    {k270>0&&(()=>{const c=ease((s-st('b6'))/0.6);return <div style={{position:'absolute',left:X(1)-20+20*c,top:Y(HRS(1))-20-6*c,transform:`translate(${-100+50*c}%,-100%)`,opacity:k270,background:'#fff',borderRight:`8px solid ${ORANGE}`,padding:'6px 22px',boxShadow:'0 8px 22px rgba(0,0,0,.16)',color:INK,textAlign:'right'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:66-26*c,lineHeight:1.1,whiteSpace:'nowrap'}}>約270<span style={{fontSize:34-8*c}}>時間</span></div>{c<0.5&&<div style={{opacity:kM*(1-2*c),fontFamily:SANS,fontWeight:800,fontSize:30,color:RED,whiteSpace:'nowrap'}}>会社員の1か月半</div>}</div>;})()}
    {k2700>0&&<div style={{position:'absolute',left:X(2)-24,top:Y(HRS(2))-10,transform:'translate(-100%,-50%)',opacity:k2700,background:'#fff',borderRight:`8px solid ${RED}`,padding:'8px 26px',boxShadow:'0 8px 22px rgba(0,0,0,.16)',color:INK,textAlign:'right'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:84,lineHeight:1.1,color:RED,whiteSpace:'nowrap'}}>約2,700<span style={{fontSize:40}}>時間</span></div><div style={{opacity:kY,fontFamily:SANS,fontWeight:800,fontSize:34,whiteSpace:'nowrap'}}>会社員の1年分を超える</div></div>}
    <Tag k={'試算'} t={'「3.6か月ごとに2倍」がそのまま続いた場合'} style={{position:'absolute',left:90,bottom:176,opacity:kTag}}/>
  </AbsoluteFill>;};
// 仕事を渡す
const Give:React.FC<{s:number,p:Pose}>=({s,p})=>{const o=fo(s,st('b7')-0.1,en('b7')+1.6,0.3,0.6);if(o<=0)return null;const k=ease((s-at('b7','この仕事')+0.15)/0.3);const k2=ease((s-at('b7','人間だけ')+0.1)/0.4);const h=scr(p,[-1.55,1.7,-1.5]);
  return <><div style={{position:'absolute',left:h[0]-560,top:h[1]-170,opacity:o*k*(1-k2),transform:`scale(${0.9+0.1*k})`,transformOrigin:'100% 100%'}}>
      <div style={{position:'relative',width:'max-content',background:'#fff',borderRadius:26,padding:'16px 34px',fontFamily:SANS,fontWeight:800,fontSize:50,color:INK,boxShadow:'0 10px 30px rgba(0,0,0,.3)',whiteSpace:'nowrap'}}><div style={{whiteSpace:'nowrap'}}>この仕事、<span style={{color:RED}}>1年かけて</span>やっておいて</div><div style={{position:'absolute',right:60,bottom:-22,width:0,height:0,borderLeft:'18px solid transparent',borderRight:'18px solid transparent',borderTop:'24px solid #fff'}}/></div></div>
    <Band o={o*k2} top={96} a={<>頼める相手が、<span style={{color:'#ffb27a'}}>人間だけではなくなる</span></>}/></>;};

// ================= いつも出ている物 =================
// 左上：章の札／右上：定点のカウンター「最後の発明まで あと？年」
const Hud:React.FC<{s:number}>=({s})=>{const full=(s>=st('o6')-0.1&&s<st('o8')-0.3)||(s>en('o10')&&s<st('a1')-0.2);
  const oc=full?0:Math.max(fo(s,0.6,en('o1'),0.3,0.2)*0,cl((s-st('o8')+0.2)/0.4));const ch=s>=st('b1')-0.6?'① 2027年':s>=st('a1')-0.2?'はじめに':'';const ochap=ch?cl((s-(s>=st('b1')-0.6?st('b1')-0.6:st('a1')-0.2))/0.4):0;
  const pulse=0.55+0.45*(0.5+0.5*Math.sin(s*2.6));const shiftDown=(s>=st('o8')-0.2&&s<en('o10'))||(s>=st('a1')-0.2&&s<st('a2')-0.2)||(s>=st('a4')-0.05&&s<st('a7')-0.3)||(s>=st('a9')-0.1&&s<st('a10')-0.3)||(s>=st('a11')-0.1&&s<st('b1')-0.7);
  return <>{oc>0&&<div style={{position:'absolute',right:50,top:44,opacity:oc*0.96,background:'rgba(20,24,32,.84)',padding:'10px 22px 12px',textAlign:'center',color:'#fff'}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:22,letterSpacing:2,whiteSpace:'nowrap'}}>最後の発明まで</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,whiteSpace:'nowrap',lineHeight:1.15}}>あと <span style={{color:'#ffb27a',opacity:pulse,fontSize:52}}>？</span> 年</div></div>}
    {ochap>0&&!full&&<div style={{position:'absolute',left:50,top:44,opacity:ochap,fontFamily:SANS,fontWeight:900,fontSize:32,color:'#fff',background:s>=st('b1')-0.6?RED:'rgba(20,24,32,.84)',padding:'8px 24px',whiteSpace:'nowrap'}}>{ch}</div>}</>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};

// 実写（1カット5秒まで。同じ素材は1回だけ）
const CLIPS:[string,()=>number,()=>number,string][]=[
  ['z11/v/01_commute.mp4',()=>st('o7')-0.2,()=>at('o7','いま小学生')-0.1,'街を歩く人'],
  ['z11/v/02_kids.mp4',()=>at('o7','いま小学生')-0.1,()=>st('o8')-0.25,'学校へ向かう子どもたち'],
  ['z11/v/03_fire.mp4',()=>st('a3')-1.0,()=>st('a3')+0.45,'たき火'],
];
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([src,fa,fb,cap],i)=>{if(!hasFile(src))return null;const a=fa(),b=Math.min(fb(),a+5);const o=fo(s,a,b,0.15,0.15);if(o<=0)return null;const z=1.02+0.05*cl((s-a)/(b-a));
  return <Sequence key={i} from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.8) brightness(.82) sepia(.1)'}}/></AbsoluteFill>
    <div style={{position:'absolute',left:60,bottom:170,fontFamily:SANS,fontSize:22,letterSpacing:2,color:'#fff',padding:'6px 14px',background:'rgba(20,24,32,.55)',whiteSpace:'nowrap'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;})}</>;
// フィルムの粒（チカチカしない形：1.2秒かけて次の模様へ溶かす）
const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const a=grainSvg(k%7),b=grainSvg((k+1)%7);const O=0.04;
  return <><AbsoluteFill style={{backgroundImage:a,opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:b,opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};

export const Cine11:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C11_DUR/FPS;const p=pose(s);
  const bgm=hasFile('z11/bgm.mp3');const hasVoice=hasFile('z11/001.wav');const dark=inInv(s)&&isO5(s);
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
    <Plaques s={s} p={p}/>
    <Hook s={s}/><Three s={s}/><Preview s={s}/>
    <Ch1 s={s} p={p}/><TableTxt s={s} p={p}/><Sixty s={s} p={p}/>
    <Ruler s={s}/><Give s={s} p={p}/>
    <Hud s={s}/>
    <Clips s={s}/><You s={s}/>
    <Proof s={s}/><Quote s={s}/><Graph s={s}/>
    <Title s={s}/>
    <AbsoluteFill style={{background:'#0b0d12',opacity:cl((s-(END-1.6))/1.2)}}/>
    <Sub s={s}/>
    </TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z11/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&<Audio loop src={staticFile('z11/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.25)}}/>
  </AbsoluteFill>;};
// 検査用：各行の途中のコマ（[行,フレーム]）
export const CHECK_FRAMES=ST.flatMap((t,i)=>[[i+1,Math.round((t+DUR[i]*0.5)*FPS)]]);
