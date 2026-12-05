// 12本目A 試作：冒頭〜①2倍速の正体〜②の入り（月めくりカレンダーを定点にした、未来の予測の解説）
// 札：「予測」（実在の人・団体の予想）／「実際にあったこと」／「このチャンネルの試算」／「イメージ」
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,OffthreadVideo,getInputProps,getStaticFiles,delayRender,continueRender} from 'remotion';
import {zfontsReady} from './zfonts';
import {ThreeCanvas} from '@remotion/three';
import {HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {World,pose,scr,Pose,isNight,place,SANS,SERIF,ORANGE,RED,INK,GREEN,BLUE,CAL_X,CAL_Y,CAL_W,CAL_H,CAL_Z,WZ,NOTE,noteXY,noteAp,calPage,calFlip,L0,AI_P} from './C12world';
import {T,DUR,ST,C12_DUR,st,en,at,dur,cl,ease,fo,FPS} from './c12script';
export {C12_DUR};
const LINT=!!(getInputProps() as any).lint;
const BGM_F=Math.floor(134.4*30);
const MONO='"Menlo","DejaVu Sans Mono",monospace';const TIMES='"Times New Roman","Liberation Serif",serif';
const PURPLE='#6b4fa0';
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};

// ================= 共通の部品 =================
const Tag:React.FC<{k:'予測'|'試算'|'実際'|'イメージ',t?:string,style?:any}>=({k,t,style})=>{const c=k==='予測'?BLUE:k==='試算'?ORANGE:k==='イメージ'?'#6b7280':GREEN;const lab=k==='予測'?'予測':k==='試算'?'このチャンネルの試算':k==='イメージ'?'イメージ':'実際にあったこと';
  return <div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap',boxShadow:'0 6px 18px rgba(0,0,0,.2)',...style}}>
    <div style={{background:c,color:'#fff',fontWeight:900,fontSize:32,padding:'6px 20px',letterSpacing:3}}>{lab}</div>
    {t&&<div style={{background:'rgba(255,255,255,.95)',color:INK,fontWeight:700,fontSize:30,padding:'7px 20px'}}>{t}</div>}</div>;};
const Band:React.FC<{o:number,top?:number,a:any,b?:any,kb?:number,serif?:boolean,size?:number}>=({o,top=120,a,b,kb=1,serif,size=64})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
  <div style={{fontFamily:serif?SERIF:SANS,fontWeight:serif?700:900,fontSize:size,color:'#fff',background:'rgba(20,24,32,.84)',padding:'10px 44px',whiteSpace:'nowrap'}}>{a}</div>
  {b&&<div style={{opacity:kb,transform:`scale(${0.9+0.1*kb})`,marginTop:12,fontFamily:SANS,fontWeight:900,fontSize:size*0.8,color:'#fff',background:RED,display:'inline-block',padding:'6px 34px',whiteSpace:'nowrap'}}>{b}</div>}</div>;
const Lbl:React.FC<{xy:number[],o:number,children:any,c?:string,size?:number,dy?:number}>=({xy,o,children,c=INK,size=34,dy=0})=>o<=0?null:<div style={{position:'absolute',left:xy[0],top:xy[1]+dy,transform:'translate(-50%,-50%)',opacity:o,fontFamily:SANS,fontWeight:800,fontSize:size,color:c,background:'rgba(255,255,255,.94)',padding:'4px 18px',borderRadius:10,boxShadow:'0 6px 16px rgba(0,0,0,.22)',whiteSpace:'nowrap'}}>{children}</div>;
const Panel:React.FC<{o:number,children:any,bg?:string}>=({o,children,bg='#f7f5ef'})=>o<=0?null:<AbsoluteFill style={{opacity:o,background:bg}}>{children}</AbsoluteFill>;
// 再生速度のボタン（このチャンネルの回の主役アイコン）
const Speed:React.FC<{v:string,size?:number,hot?:boolean,style?:any}>=({v,size=1,hot=false,style})=><div style={{display:'inline-flex',alignItems:'center',gap:18*size,background:'rgba(20,24,32,.92)',borderRadius:999*size,padding:`${14*size}px ${40*size}px ${14*size}px ${30*size}px`,boxShadow:'0 14px 40px rgba(0,0,0,.35)',...style}}>
  <svg width={70*size} height={70*size} viewBox="0 0 70 70"><circle cx={35} cy={35} r={33} fill="none" stroke="#fff" strokeWidth={4}/><polygon points="27,20 27,50 52,35" fill="#fff"/></svg>
  <div style={{fontFamily:SANS,fontWeight:900,fontSize:96*size,color:hot?'#ff8a80':'#fff',lineHeight:1,whiteSpace:'nowrap',letterSpacing:2}}>{v}</div></div>;
const USFlag:React.FC<{w?:number}>=({w=84})=><svg width={w} height={w*2/3} viewBox="0 0 90 60" style={{boxShadow:'0 2px 10px rgba(0,0,0,.4)'}}>{Array.from({length:13},(_,i)=><rect key={i} x={0} y={i*60/13} width={90} height={60/13+0.3} fill={i%2?'#fff':'#b22234'}/>)}<rect x={0} y={0} width={38} height={60*7/13} fill="#3c3b6e"/>{Array.from({length:20},(_,i)=><circle key={i} cx={4+(i%5)*7.5} cy={4+Math.floor(i/5)*7.4} r={1.4} fill="#fff"/>)}</svg>;

// ================= 冒頭 =================
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,0.05,en('o1')+0.2,0.15,0.25);if(o<=0)return null;const k=ease((s-at('o1','あと')+0.1)/0.35);const v=k>0.5?'1.9x':'1.0x';
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <Speed v={v} size={1.25} hot={k>0.5} style={{transform:`scale(${1+0.08*Math.sin(Math.PI*cl((s-at('o1','あと')+0.1)/0.35))})`}}/><br/>
    <div style={{marginTop:34,opacity:k,display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:112,color:INK,background:'rgba(255,255,255,.97)',padding:'4px 48px',whiteSpace:'nowrap'}}>超知能まで、あと<span style={{color:RED}}>12か月</span></div></div>;};
const O2:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o2')-0.05,en('o2')+0.1,0.2,0.2);const k=ease((s-at('o2','一番近く')+0.1)/0.35);
  return <><Band o={o} top={110} a={<>そう予想しているのは</>} b={'AIの進み方を、一番近くで測ってきた人たち'} kb={k}/></>;};
// 2倍速のグラフ（2D）：傾きが途中から倍になる
const Graph:React.FC<{s:number}>=({s})=>{const a=st('o3')-0.1,b=st('o4')-0.1;const o=fo(s,a,b,0.15,0.12);if(o<=0)return null;
  const X0=260,Y0=250,GW=1400,GH=520;const kx=cl((s-a-0.1)/(b-a-0.6));const brk=0.55;
  const y=(x:number)=>x<brk?x*0.6:brk*0.6+(x-brk)*1.14; // 0〜1。折れたあとは傾き1.9倍
  const P=(x:number)=>[X0+x*GW,Y0+GH-y(x)/(brk*0.6+(1-brk)*1.14)*GH*0.92];
  let d='';const n=60;for(let i=0;i<=n;i++){const x=i/n*kx;const [px,py]=P(x);d+=(i?'L':'M')+px.toFixed(1)+','+py.toFixed(1)+' ';}
  const kb=ease((s-at('o3','2倍速')+0.1)/0.3);const [bx,by]=P(brk);
  return <Panel o={o}>
    <div style={{position:'absolute',left:100,top:56,fontFamily:SANS,fontWeight:900,fontSize:56,color:INK,whiteSpace:'nowrap'}}>AIの能力の伸び<span style={{fontSize:36,color:'#6b7280'}}>（Anthropic社内の能力指数）</span></div>
    <div style={{position:'absolute',left:102,top:138,fontFamily:SANS,fontSize:28,color:'#6b7280',whiteSpace:'nowrap'}}>出典：METR（2026年11月5日の報告）。線の形はイメージで、傾きの比（約1.9倍）だけを表しています</div>
    <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}>
      <line x1={X0} y1={Y0+GH} x2={X0+GW} y2={Y0+GH} stroke="#9aa0a8" strokeWidth={3}/><line x1={X0} y1={Y0} x2={X0} y2={Y0+GH} stroke="#9aa0a8" strokeWidth={3}/>
      {[[0,'2024年3月'],[brk,'2025年10月'],[1,'2026年10月']].map(([x,t])=><g key={t as string}><line x1={X0+(x as number)*GW} y1={Y0+GH} x2={X0+(x as number)*GW} y2={Y0+GH+14} stroke="#9aa0a8" strokeWidth={3}/><text x={X0+(x as number)*GW} y={Y0+GH+56} textAnchor="middle" fontFamily={SANS} fontWeight={700} fontSize={32} fill={INK}>{t as string}</text></g>)}
      <text x={X0-20} y={Y0+10} textAnchor="end" fontFamily={SANS} fontWeight={700} fontSize={28} fill="#6b7280">能力</text>
      <path d={d} fill="none" stroke={kx>brk?RED:GREEN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round"/>
      {kx>brk&&<line x1={bx} y1={by} x2={bx+500} y2={by-500*0.6/1*GH*0.92/(GW*(brk*0.6+(1-brk)*1.14))*GW/GW} stroke={GREEN} strokeWidth={5} strokeDasharray="10 12" opacity={0.7}/>}
    </svg>
    {kb>0&&<div style={{position:'absolute',left:1180,top:300,opacity:kb,transform:`scale(${0.9+0.1*kb})`,background:RED,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:62,padding:'8px 34px',whiteSpace:'nowrap'}}>伸びる速さ 約1.9倍</div>}
    <Tag k={'実際'} t={'METRがAnthropicの中を調べた結果'} style={{position:'absolute',left:100,bottom:176}}/>
  </Panel>;};
const O45:React.FC<{s:number,p:Pose}>=({s,p})=>{const o4=fo(s,st('o4')-0.05,st('o5')-0.15,0.2,0.15);const o5=fo(s,st('o5')-0.05,st('o6')-0.2,0.2,0.15);const ai=scr(p,[L0.x+AI_P[0],AI_P[1]+0.3,AI_P[2]]);const ka=ease((s-at('o4','AIの研究')+0.1)/0.3);
  return <><Band o={o4} top={96} a={<>理由は、AIが<span style={{color:'#ffb27a'}}>AIの研究</span>を手伝い始めたから</>}/>
    {place(s)==='L'&&<Lbl xy={ai} dy={150} o={o4*ka} c={BLUE} size={36}>AI（アカツキ）</Lbl>}
    <Band o={o5} top={96} a={<>一番大事なページは、<span style={{color:'#ff9a90'}}>黒塗り</span></>}/></>;};
// 作り話ではない → 報告書の1ページ目（白い画面に明暗をひっくり返す）
const Proof:React.FC<{s:number}>=({s})=>{const a=st('o6')-0.15,b=st('o7')-0.2;const o=fo(s,a,b,0.12,0.2);if(o<=0)return null;const k=ease((s-a)/0.4);const kd=ease((s-at('o6','2026年')+0.1)/0.4);const z=1+0.025*cl((s-a)/(b-a));
  return <Panel o={o}>
    <div style={{position:'absolute',left:80,top:56,fontFamily:SANS,fontWeight:900,fontSize:54,color:'#fff',background:RED,padding:'6px 30px',transform:`rotate(-3deg) scale(${1.25-0.25*k})`,whiteSpace:'nowrap'}}>作り話ではない</div>
    <div style={{position:'absolute',left:'50%',top:190,transform:`translateX(-50%) scale(${z})`,width:1260,background:'#fff',boxShadow:'0 18px 50px rgba(0,0,0,.18)',padding:'46px 70px 50px',color:INK,border:'1px solid #e5e1d8'}}>
      <div style={{fontFamily:MONO,fontSize:26,color:'#6b7280',whiteSpace:'nowrap'}}>METR　｜　2026年11月5日 公開</div>
      <div style={{fontFamily:TIMES,fontWeight:700,fontSize:52,lineHeight:1.2,marginTop:14}}>Independent Assessment of AI R&amp;D Acceleration at Anthropic in October 2026</div>
      <div style={{height:2,background:'#e5e1d8',margin:'24px 0'}}/>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:44,lineHeight:1.4}}>Anthropic社内のAI研究の加速についての、<span style={{backgroundImage:'linear-gradient(#ffe27a,#ffe27a)',backgroundRepeat:'no-repeat',backgroundPosition:'0 88%',backgroundSize:`${ease((s-at('o6','研究団体')+0.1)/0.5)*100}% 34%`}}>外部の団体による評価</span></div>
      <div style={{display:'inline-block',marginTop:20,opacity:kd,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#fff',background:GREEN,padding:'4px 18px',borderRadius:6,whiteSpace:'nowrap'}}>調査期間：2026年8月12日〜10月29日</div>
    </div>
    <Tag k={'実際'} t={'METR＝AIを外から評価する非営利の研究団体（訳はこのチャンネル）'} style={{position:'absolute',left:80,bottom:176}}/>
  </Panel>;};
// 予告：春夏秋冬の付箋（カレンダーの横に重ねる文字）
export const CalTxt:React.FC<{s:number,p:Pose}>=({s,p})=>{if(place(s)!=='O')return null;const pg=calPage(s);const fl=calFlip(s);
  const c=scr(p,[CAL_X,CAL_Y+CAL_H/2-0.1,CAL_Z+0.01]);const l=scr(p,[CAL_X-CAL_W/2,CAL_Y,CAL_Z]),r=scr(p,[CAL_X+CAL_W/2,CAL_Y,CAL_Z]);const wpx=r[0]-l[0];
  const mid=s>=at('b1','2027年')-0.75&&fl<0.5;const txt=pg===1&&!mid?['2027年','3月']:['2026年','12月'];
  const show=c[0]>100&&c[0]<1820&&c[1]>60&&c[1]<1000&&!(mid&&fl>0.15);
  return <>{show&&<div style={{position:'absolute',left:c[0],top:c[1],transform:'translate(-50%,-50%)',textAlign:'center',color:'#fff',fontFamily:SANS,fontWeight:900,lineHeight:1,whiteSpace:'nowrap'}}>
      <span style={{fontSize:wpx*0.09,marginRight:wpx*0.03}}>{txt[0]}</span><span style={{fontSize:wpx*0.17}}>{txt[1]}</span></div>}
    {NOTE.map((n,i)=>{const k=s<noteAp(i)?0:ease((s-noteAp(i))/0.3);if(k<=0)return null;const [x,y]=noteXY(i);const q=scr(p,[x,y,WZ+0.01]);const q2=scr(p,[x+0.15,y,WZ+0.01]);const w=(q2[0]-q[0])*2;if(q[0]<80||q[0]>1840||q[1]<60||q[1]>1000)return null;
      return <div key={n} style={{position:'absolute',left:q[0],top:q[1],transform:'translate(-50%,-50%)',opacity:k,fontFamily:SANS,fontWeight:900,fontSize:w*0.5,color:i===3&&s>=st('o9')-0.1&&s<en('o9')+0.3?'#fff':INK,lineHeight:1,whiteSpace:'nowrap'}}>{n}</div>;})}</>;};
export const O89:React.FC<{s:number}>=({s})=>{const o8=fo(s,st('o8')-0.05,st('o9')-0.15,0.25,0.15);const o9=fo(s,st('o9')-0.05,en('o9')+0.25,0.2,0.2);
  return <><Band o={o8} top={70} size={56} a={<>来年の<span style={{color:'#ffb27a'}}>春・夏・秋・冬</span>に、何が起きると予想されているか</>}/>
    <Band o={o9} top={760} a={<>最後の<span style={{color:'#ff9a90'}}>冬</span>が、一番やっかい</>}/></>;};
const Title:React.FC<{s:number}>=({s})=>{const a=en('o9')+0.3,b=st('a1')-0.4;const o=fo(s,a,b,0.35,0.35);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(241,230,214,.97)',alignItems:'center',justifyContent:'center'}}>
    <Speed v={'1.9x'} size={0.7} style={{marginBottom:40}}/>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:84,color:INK,letterSpacing:3*k,textAlign:'center',lineHeight:1.4}}>AIの進化が「2倍速」になった。<br/><span style={{color:RED,fontSize:104}}>超知能まで、あと12か月</span></div><div style={{width:760*k,height:5,background:RED,marginTop:30}}/></AbsoluteFill>;};

// ================= ① 2倍速の正体 =================
const A1:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a1')-0.1,st('a2')-0.2,0.3,0.2);return <Band o={o} top={110} a={<>まず、<span style={{color:'#ffb27a'}}>2倍速</span>とは何なのか</>} b={'3分だけ、今の話'} kb={ease((s-at('a1','3分')+0.1)/0.4)}/>;};
// アメリカ／外の団体（実写の上）
const A23:React.FC<{s:number}>=({s})=>{const oc=fo(s,st('a2')-0.1,st('a4')-0.25,0.4,0.25);const kc=ease((s-st('a2')+0.1)/0.6);
  const od=fo(s,at('a2','非営利')-0.4,st('a3')-0.2,0.25,0.2);const o3=fo(s,st('a3')-0.05,st('a4')-0.25,0.25,0.2);const k3=ease((s-at('a3','Anthropic')+0.1)/0.4);
  return <>{oc>0&&<div style={{position:'absolute',left:50,top:44,opacity:oc,transform:`translateX(${(1-kc)*-20}px)`,display:'flex',alignItems:'center',gap:18,background:'rgba(20,24,32,.84)',padding:'12px 26px 12px 16px'}}><USFlag/><div><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:'#fff',whiteSpace:'nowrap',lineHeight:1.1}}>アメリカ</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:26,color:'#d7dbe2',whiteSpace:'nowrap'}}>外の団体が、AIの会社の中を調べた</div></div></div>}
    {od>0&&<div style={{position:'absolute',left:'50%',top:300,transform:'translateX(-50%)',opacity:od,width:1100,background:'rgba(255,255,255,.96)',borderTop:`8px solid ${GREEN}`,padding:'26px 44px 30px',color:INK,boxShadow:'0 14px 40px rgba(0,0,0,.3)'}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:30,color:'#6b7280',whiteSpace:'nowrap'}}>METR（メーター）とは</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:56,marginTop:6,lineHeight:1.3}}>AIがどれくらい危ないかを、<br/>会社の<span style={{color:RED}}>外から</span>調べる非営利の団体</div></div>}
    {o3>0&&<div style={{position:'absolute',left:'50%',top:200,transform:'translateX(-50%)',opacity:o3,textAlign:'center'}}>
      <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:64,color:'#fff',background:'rgba(20,24,32,.86)',padding:'10px 44px',whiteSpace:'nowrap'}}>約<span style={{color:'#ffb27a'}}>11週間</span>、会社の中へ</div><br/>
      <div style={{opacity:k3,display:'inline-block',marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:54,color:INK,background:'rgba(255,255,255,.96)',padding:'6px 34px',whiteSpace:'nowrap'}}>Anthropicの<span style={{color:RED}}>社内の数字</span>を見せてもらった</div></div>}</>;};
// 1.0倍 → 1.9倍の棒（2D）
const Bars:React.FC<{s:number}>=({s})=>{const a=st('a4')-0.1,b=st('a6')-0.15;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k1=ease((s-a-0.2)/0.5);const k2=ease((s-at('a4','約1.9')+0.2)/0.7);const H=420,base=740;const n19=(1+0.9*k2).toFixed(1);const k5=ease((s-st('a5')+0.05)/0.4);
  const bar=(x:number,v:number,k:number,c:string,lab:string,val:string)=><><div style={{position:'absolute',left:x,top:base-H*v/1.9*k,width:300,height:H*v/1.9*k,background:c}}/><div style={{position:'absolute',left:x+150,top:base+20,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:800,fontSize:34,color:INK,whiteSpace:'nowrap'}}>{lab}</div>{k>0.05&&<div style={{position:'absolute',left:x+150,top:base-H*v/1.9*k-90,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:900,fontSize:76,color:c,whiteSpace:'nowrap'}}>{val}</div>}</>;
  return <Panel o={o}>
    <div style={{position:'absolute',left:100,top:56,fontFamily:SANS,fontWeight:900,fontSize:54,color:INK,whiteSpace:'nowrap'}}>AIの能力が<span style={{color:RED}}>伸びる速さ</span><span style={{fontSize:34,color:'#6b7280'}}>（それまでを1とした場合）</span></div>
    <div style={{position:'absolute',left:102,top:136,fontFamily:SANS,fontSize:28,color:'#6b7280',whiteSpace:'nowrap'}}>Anthropic社内の能力指数の伸び。出典：METR（2026年11月5日）。推定の幅は1.5〜2.8倍</div>
    <div style={{position:'absolute',left:380,top:base,width:1000,height:3,background:'#9aa0a8'}}/>
    {bar(500,1,k1,'#8a94a6','2025年秋まで','1.0')}{bar(900,1.9,k2,RED,'2025年秋から',n19)}
    {k5>0&&<div style={{position:'absolute',left:1330,top:330,opacity:k5,transform:`scale(${0.9+0.1*k5})`,background:INK,color:'#fff',padding:'18px 34px',textAlign:'center',boxShadow:'0 12px 30px rgba(0,0,0,.25)'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:56,whiteSpace:'nowrap'}}>1年で</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:84,color:'#ffb27a',whiteSpace:'nowrap',lineHeight:1.1}}>約2年分</div></div>}
    <Tag k={'実際'} t={'METRの推定（Anthropic 1社の話）'} style={{position:'absolute',left:100,bottom:176}}/>
  </Panel>;};
// あなたは1つ、AIは2つ年をとる（オフィスの上に）
const Ages:React.FC<{s:number}>=({s})=>{const a=st('a6')-0.1,b=st('a7')-0.15;const o=fo(s,a,b,0.25,0.2);if(o<=0)return null;const k1=ease((s-at('a6','1つ')+0.1)/0.4),k2=ease((s-at('a6','AIは')+0.1)/0.4);
  const card=(x:number,who:string,add:string,k:number,c:string)=><div style={{position:'absolute',left:x,top:230,width:600,opacity:Math.max(0.25,k),background:'rgba(255,255,255,.96)',borderTop:`10px solid ${c}`,padding:'24px 0 30px',textAlign:'center',boxShadow:'0 14px 40px rgba(0,0,0,.28)',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:44,whiteSpace:'nowrap'}}>{who}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:150,color:c,lineHeight:1.1,transform:`scale(${0.8+0.2*k})`,whiteSpace:'nowrap'}}>{add}</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:34,color:'#6b7280',whiteSpace:'nowrap'}}>1年たつと</div></div>;
  return <>{card(300,'あなた','＋1歳',k1,'#5b7fa6')}{card(1020,'AI','＋2歳',k2,RED)}</>;};
// 人類の歴史という動画（2D）：再生位置が進み、途中から2倍速
const HIST=['火','文字','車輪','印刷','電気','コンピューター','インターネット','AI'];
const History:React.FC<{s:number}>=({s})=>{const a=st('a7')-0.1,b=st('a9')-0.15;const o=fo(s,a,b,0.25,0.2);if(o<=0)return null;const t2=at('a7','2倍速')-0.1;const fast=s>=t2;
  const pos=Math.min(0.97,0.08+0.05*Math.max(0,Math.min(s,t2)-a)+(fast?0.1*(s-t2):0));const q=ease((s-st('a8')+0.05)/0.4);const kq=ease((s-at('a8','誰か')+0.1)/0.35);
  return <Panel o={o} bg={'#1a1e27'}>
    <div style={{position:'absolute',left:'50%',top:90,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',whiteSpace:'nowrap'}}>「人類の歴史」という、長い動画</div>
    <div style={{position:'absolute',left:200,right:200,top:430,height:16,background:'#3a4150',borderRadius:8}}><div style={{width:`${pos*100}%`,height:'100%',background:RED,borderRadius:8}}/>
      <div style={{position:'absolute',left:`${pos*100}%`,top:-14,width:44,height:44,marginLeft:-22,borderRadius:22,background:'#fff',boxShadow:'0 4px 14px rgba(0,0,0,.5)'}}/></div>
    {HIST.map((h,i)=>{const x=200+(1520)*(0.06+i*0.13);const lit=pos>=0.06+i*0.13;return <div key={h} style={{position:'absolute',left:x,top:i%2?560:470,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:800,fontSize:32,color:lit?'#fff':'#6b7280',whiteSpace:'nowrap'}}><div style={{position:'absolute',left:'50%',top:-32,width:4,height:24,marginLeft:-2,background:lit?'#fff':'#4b5260'}}/><span>{h}</span></div>;})}
    <Speed v={fast?'2.0x':'1.0x'} size={1} hot={fast} style={{position:'absolute',left:'50%',top:640,transform:`translateX(-50%) scale(${fast?1+0.06*Math.sin(Math.PI*cl((s-t2)/0.35)):1})`}}/>
    {q>0&&<div style={{position:'absolute',left:'50%',top:200,transform:`translateX(-50%) scale(${0.9+0.1*q})`,opacity:q,textAlign:'center'}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:72,color:INK,background:'#fff',padding:'6px 40px',whiteSpace:'nowrap'}}>再生ボタンを押したのは、<span style={{color:RED,opacity:kq}}>誰？</span></div></div>}
    <Tag k={'イメージ'} t={'たとえの図'} style={{position:'absolute',left:100,bottom:176}}/>
  </Panel>;};
const A910:React.FC<{s:number,p:Pose}>=({s,p})=>{const o9=fo(s,st('a9')-0.05,st('a10')-0.15,0.2,0.15);const o10=fo(s,st('a10')-0.05,st('a11')-0.15,0.2,0.15);const ai=scr(p,[L0.x+AI_P[0],AI_P[1]+0.3,AI_P[2]]);const st10=scr(p,[L0.x-0.75,0.79+0.25,0.15]);
  const k8=ease((s-at('a10','約8割')+0.1)/0.4);const kk=ease((s-at('a10','次のAI')+0.1)/0.4);
  return <><Band o={o9} top={96} a={<>押したのは、<span style={{color:'#ffb27a'}}>AI</span></>}/>
    {place(s)==='L'&&<Lbl xy={ai} dy={150} o={Math.max(o9,o10)} c={BLUE} size={36}>AI</Lbl>}
    <Band o={o10} top={96} a={<>加速のうち<span style={{color:'#ffb27a'}}>約8割</span>は、AIのおかげ</>} b={'AIが、次のAIを作る研究を手伝う'} kb={kk}/>
    {place(s)==='L'&&<Lbl xy={st10} dy={-40} o={o10*k8} size={30}>AIが手伝った研究</Lbl>}
    {o10>0&&<Tag k={'実際'} t={'METRの推定（不確かさは大きい）'} style={{position:'absolute',left:80,bottom:176,opacity:o10*k8}}/>}</>;};
// 引用カード
const QuoteCard:React.FC<{o:number,head:string,who:string,date:string,jp:any,en:string,k?:number,tag:string}>=({o,head,who,date,jp,en,k=1,tag})=>o<=0?null:<Panel o={o}>
  <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',width:1400,background:'#fff',boxShadow:'0 18px 50px rgba(0,0,0,.18)',padding:'44px 80px 50px',color:INK,border:'1px solid #e5e1d8'}}>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:30,color:'#6b7280',whiteSpace:'nowrap'}}>{head}</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:46,marginTop:6,whiteSpace:'nowrap'}}>{who}<span style={{marginLeft:20,fontSize:28,color:'#fff',background:GREEN,padding:'4px 14px',borderRadius:6,verticalAlign:'middle'}}>{date}</span></div>
    <div style={{height:2,background:'#e5e1d8',margin:'24px 0'}}/>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:62,lineHeight:1.45,opacity:k}}>{jp}</div>
    <div style={{fontFamily:TIMES,fontStyle:'italic',fontSize:34,lineHeight:1.35,color:'#4b5563',marginTop:24,opacity:k}}>{en}</div></div>
  <Tag k={'実際'} t={tag} style={{position:'absolute',left:80,bottom:176}}/></Panel>;
const Q11:React.FC<{s:number}>=({s})=><QuoteCard o={fo(s,st('a11')-0.1,st('a12')-0.2,0.2,0.2)} head={'報告書の文'} who={'METR'} date={'2026年11月5日'} jp={<>「加速は、学習に使う計算の量を<br/><span style={{color:RED}}>増やしたせいではない</span>と、確信している」</>} en={'“We are confident that the acceleration was not due to an acceleration in the scaling of training compute.”'} k={ease((s-st('a11')+0.1)/0.5)} tag={'METRの報告書より（訳はこのチャンネル）'}/>;
const Q15:React.FC<{s:number}>=({s})=><QuoteCard o={fo(s,st('a15')-0.2,st('a16')-0.25,0.2,0.2)} head={'報告書を読んだ、外の研究者の投稿'} who={'ライアン・グリーンブラット（AIの安全の研究者）'} date={'2026年11月'} jp={<>「私は、<span style={{color:RED}}>大きく間違っていた</span>」</>} en={'“I was seriously wrong.”'} k={ease((s-at('a15','「私は')+0.1)/0.4)} tag={'X（旧ツイッター）の投稿／Defense One 2026-11-19 より'}/>;
// 12倍（実写の上）
const Twelve:React.FC<{s:number}>=({s})=>{const a=at('a12','一番強い')-0.3,b=st('a13')-0.15;const o=fo(s,st('a12')-0.05,b,0.25,0.2);if(o<=0)return null;const k=ease((s-a)/0.4);const n=Math.round(1+11*ease((s-a)/0.9));
  return <><Band o={o*(1-k)} top={140} a={<>社員に聞くと、<span style={{color:'#ffb27a'}}>もっとすごい数字</span></>}/>
    {k>0&&<div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o*k,width:1060,background:'rgba(255,255,255,.96)',borderTop:`8px solid ${ORANGE}`,padding:'24px 44px 30px',color:INK,textAlign:'center',boxShadow:'0 14px 40px rgba(0,0,0,.3)'}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:38,whiteSpace:'nowrap'}}>社員が答えた「AIで仕事が何倍速くなったか」</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:190,color:RED,lineHeight:1.1}}>{n}<span style={{fontSize:90}}>倍</span></div>
      <div style={{fontFamily:SANS,fontSize:28,color:'#6b7280',whiteSpace:'nowrap'}}>一番強い社内のAI・平均（2026年10月）／出典：METRの聞き取り</div></div>}</>;};
// 1か月 → 2日半（2D）
const Month:React.FC<{s:number}>=({s})=>{const a=st('a13')-0.1,b=st('a14')-0.15;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k=ease((s-at('a13','2日半')+0.15)/0.5);
  return <Panel o={o}>
    <div style={{position:'absolute',left:'50%',top:90,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:900,fontSize:60,color:INK,whiteSpace:'nowrap'}}>1か月かかる仕事が → <span style={{color:RED}}>2日半</span></div>
    <div style={{position:'absolute',left:'50%',top:260,transform:'translateX(-50%)',display:'grid',gridTemplateColumns:'repeat(10, 120px)',gap:16}}>{Array.from({length:30},(_,i)=>{const keep=i<2.5;const v=keep?1:1-k;return <div key={i} style={{width:120,height:120,borderRadius:12,background:keep?(i<2?RED:'linear-gradient(90deg,'+RED+' 50%, #e5e1d8 50%)'):'#cfd5de',opacity:keep?1:0.25+0.75*v,transform:`scale(${keep?1:0.6+0.4*v})`}}/>;})}</div>
    <div style={{position:'absolute',left:'50%',top:740,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:700,fontSize:32,color:'#6b7280',whiteSpace:'nowrap'}}>1マス＝1日（30日 ÷ 12倍 ＝ 2.5日）</div>
    <Tag k={'試算'} t={'社員の答え「12倍」をそのまま当てはめた場合'} style={{position:'absolute',left:80,bottom:176}}/>
  </Panel>;};
const Loose:React.FC<{s:number}>=({s})=>{const o=fo(s,st('a14')-0.05,st('a15')-0.15,0.25,0.2);if(o<=0)return null;const k=ease((s-at('a14','とてもゆるい')+0.1)/0.35);const k2=ease((s-at('a14','人間の')+0.1)/0.4);
  return <><div style={{position:'absolute',left:'50%',top:180,transform:`translateX(-50%) rotate(-4deg) scale(${1.3-0.3*k})`,opacity:o*k,border:`8px solid ${RED}`,color:RED,background:'rgba(255,255,255,.94)',fontFamily:SANS,fontWeight:900,fontSize:72,padding:'8px 40px',borderRadius:14,whiteSpace:'nowrap'}}>とてもゆるい証拠</div>
    <Band o={o*k2} top={420} size={52} a={<>人間の自己申告 ＝ <span style={{color:'#ffb27a'}}>体重の自己申告</span>くらい、あてにならない</>}/></>;};
const A16:React.FC<{s:number}>=({s})=><Band o={fo(s,st('a16')-0.05,st('a17')-0.2,0.25,0.15)} top={96} a={<>ただ、この報告書には、<span style={{color:'#ff9a90'}}>穴</span>がある</>}/>;
// 黒塗りのページ（2D・イメージ）
const BARS=[[0,0.92],[1,0.7],[2,0.85],[3,0.6],[4,0.95],[5,0.8],[6,0.5],[7,0.88],[8,0.74],[9,0.9],[10,0.66]];
const Redact:React.FC<{s:number}>=({s})=>{const a=st('a17')-0.15,b=st('a21')-0.25;const o=fo(s,a,b,0.2,0.3);if(o<=0)return null;const kr=(i:number)=>ease((s-st('a17')-0.3-i*0.22)/0.25);
  const k19=ease((s-at('a19','「将来')+0.1)/0.5);const k18=fo(s,st('a18')-0.05,st('a19')-0.2,0.25,0.2);const k20=ease((s-st('a20')+0.05)/0.5);const z=1+0.03*cl((s-a)/(b-a));const HOT=6;
  return <Panel o={o} bg={'#101318'}>
    <div style={{position:'absolute',left:'50%',top:80,transform:`translateX(-50%) scale(${z})`,width:1000,background:'#fbf8f1',padding:'36px 70px 40px',boxShadow:'0 20px 60px rgba(0,0,0,.6)'}}>
      <div style={{fontFamily:MONO,fontSize:24,color:'#6b7280',whiteSpace:'nowrap'}}>METR 報告書（イメージ）</div>
      <div style={{fontFamily:TIMES,fontWeight:700,fontSize:40,color:INK,marginTop:10,whiteSpace:'nowrap'}}>Evidence and Forecasts</div>
      <div style={{height:2,background:'#d8d2c4',margin:'20px 0 26px'}}/>
      {BARS.map(([i,w])=>{const k=kr(i);const hot=i===HOT;return <div key={i} style={{position:'relative',height:38,marginBottom:9}}>
        <div style={{position:'absolute',left:0,top:12,width:`${w*100}%`,height:12,background:'#c9c4ba',borderRadius:4}}/>
        <div style={{position:'absolute',left:0,top:0,width:`${w*100*k}%`,height:38,background:'#0d0f13'}}/>
        {hot&&k19>0&&<div style={{position:'absolute',left:24,top:0,height:38,display:'flex',alignItems:'center',opacity:k19,fontFamily:SANS,fontWeight:900,fontSize:34,color:'#fff',whiteSpace:'nowrap'}}>将来のモデルの予測</div>}</div>;})}
    </div>
    <Band o={k18} top={820} size={46} a={<>理由：ほかの会社に「<span style={{color:'#ffb27a'}}>速く走るための地図</span>」を渡さないため</>}/>
    {k20>0&&<div style={{position:'absolute',left:'50%',top:812,transform:'translateX(-50%)',opacity:k20*fo(s,st('a20'),st('a21')-0.25,0.4,0.25),fontFamily:SANS,fontWeight:900,fontSize:62,color:'#fff',background:RED,padding:'6px 40px',whiteSpace:'nowrap'}}>一番知りたい予測は、黒塗り</div>}
    <Tag k={'イメージ'} t={'黒塗りの様子のイメージ（実際のページではありません）'} style={{position:'absolute',left:60,top:44}}/>
  </Panel>;};
const A21:React.FC<{s:number}>=({s})=><Band o={fo(s,st('a21')-0.05,st('b1')-0.4,0.25,0.2)} top={70} size={56} a={<><span style={{color:'#ffb27a'}}>黒塗りの向こう</span>を、外の人はどう予想？</>}/>;
const B1:React.FC<{s:number}>=({s})=>{const o=fo(s,at('b1','2027年')-0.2,C12_DUR/FPS-1.2,0.3,0.5);return <Band o={o} top={70} a={<>1つ目の季節：<span style={{color:'#ffb27a'}}>2027年の春</span></>}/>;};

// ================= いつも出ている物 =================
const Hud:React.FC<{s:number}>=({s})=>{const full=['-'].includes(place(s));const on=s>=st('a1')-0.4&&!(s>=st('a2')-0.15&&s<st('a4')-0.2);
  const oc=on&&!full?1:0;const ch=s>=at('b1','2027年')-0.3?'② 2027年 春':'① 2倍速の正体';const sp=s>=at('a7','2倍速')-0.1;
  return <>{oc>0&&<div style={{position:'absolute',right:50,top:44,background:'rgba(20,24,32,.84)',padding:'10px 22px 12px',textAlign:'center',color:'#fff'}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:22,letterSpacing:2,whiteSpace:'nowrap'}}>超知能まで</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,whiteSpace:'nowrap',lineHeight:1.15}}>あと <span style={{color:'#ffb27a',fontSize:52}}>12</span> か月</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:18,color:'#cfd5de',whiteSpace:'nowrap'}}>予測の中央値から</div></div>}
    {oc>0&&sp&&<Speed v={'1.9x'} size={0.42} style={{position:'absolute',right:52,top:186}}/>}
    {oc>0&&<div style={{position:'absolute',left:50,top:44,fontFamily:SANS,fontWeight:900,fontSize:32,color:'#fff',background:'rgba(20,24,32,.84)',padding:'8px 24px',whiteSpace:'nowrap'}}>{ch}</div>}</>;};
export const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};
// 実写（1カット5秒まで）
const CLIPS:[string,()=>number,()=>number,string][]=[
  ['z12/v/01_techo.mp4',()=>st('o7')-0.2,()=>st('o8')-0.25,'手帳を開く'],
  ['z12/v/02_hall.mp4',()=>st('a2')-0.15,()=>st('a3')-0.1,'研究施設の廊下'],
  ['z12/v/03_meeting.mp4',()=>st('a3')-0.1,()=>st('a4')-0.2,'会議'],
  ['z12/v/04_lab.mp4',()=>st('a12')-0.15,()=>st('a13')-0.2,'研究室で働く人'],
  ['z12/v/05_write.mp4',()=>st('a14')-0.15,()=>st('a15')-0.2,'ノートに書く手'],
];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([src,fa,fb,cap],i)=>{if(!hasFile(src))return null;const a=fa(),b0=fb();const L=Math.min(b0-a,5);const o=fo(s,a,a+Math.max(L,b0-a),0.15,0.15);if(o<=0)return null;
  // 5秒より長い時は、素材を少しゆっくり再生して足りるようにする（同じ所を繰り返さない）
  const rate=Math.min(1,4.9/Math.max(0.1,b0-a));const z=1.02+0.05*cl((s-a)/(b0-a));
  return <Sequence key={i} from={Math.round(a*FPS)} durationInFrames={Math.round((b0-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.85) brightness(.85) sepia(.08)'}}/></AbsoluteFill>
    <div style={{position:'absolute',left:60,bottom:170,fontFamily:SANS,fontSize:22,letterSpacing:2,color:'#fff',padding:'6px 14px',background:'rgba(20,24,32,.55)',whiteSpace:'nowrap'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;})}</>;
const ClipTxt:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o7')-0.05,st('o8')-0.25,0.2,0.15);return <Band o={o} top={150} a={<>あなたの、<span style={{color:'#ffb27a'}}>来年の手帳</span></>} b={'その、どこかのページの日付'} kb={ease((s-at('o7','その')+0.1)/0.4)}/>;};
const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
export const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const a=grainSvg(k%7),b=grainSvg((k+1)%7);const O=0.04;
  return <><AbsoluteFill style={{backgroundImage:a,opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:b,opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};

export const Cine12:React.FC=()=>{const [fh]=React.useState(()=>delayRender('fonts12'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(fh));},[fh]);const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C12_DUR/FPS;const p=pose(s);
  const bgm=hasFile('z12/bgm.mp3');const hasVoice=hasFile('z12/001.wav');const dark=isNight(s);
  // 一瞬の無音：「将来のモデルの予測」の後、次の声までBGMを切る
  const sil0=en('a19')+0.1,sil1=st('a20')+0.2;
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
    <CalTxt s={s} p={p}/>
    <Hook s={s}/><O2 s={s}/><O45 s={s} p={p}/><O89 s={s}/>
    <A1 s={s}/><Ages s={s}/><A910 s={s} p={p}/><A16 s={s}/><A21 s={s}/><B1 s={s}/>
    <Hud s={s}/>
    <Graph s={s}/><Proof s={s}/><Bars s={s}/><History s={s}/><Q11 s={s}/><Month s={s}/><Q15 s={s}/><Redact s={s}/>
    <Clips s={s}/><ClipTxt s={s}/><A23 s={s}/><Twelve s={s}/><Loose s={s}/>
    <Title s={s}/>
    <AbsoluteFill style={{background:'#0b0d12',opacity:cl((s-(END-0.6))/0.5)}}/>
    <Sub s={s}/>
    </TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z12/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&Array.from({length:Math.ceil(C12_DUR/BGM_F)},(_,k)=><Sequence key={'b'+k} from={k*BGM_F} durationInFrames={BGM_F} layout="none"><Audio src={staticFile('z12/bgm.mp3')} volume={(fr:number)=>{const t=(fr+k*BGM_F)/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;const cut=t>sil0-0.15&&t<sil1?0:(t>=sil1&&t<sil1+1.2?(t-sil1)/1.2:1);const fade=Math.min(1,Math.max(0,(END-t)/1.5));return base*Math.min(1,t/1.0)*cut*fade;}}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.25)}}/>
  </AbsoluteFill>;};
export const CHECK_FRAMES=ST.flatMap((t,i)=>[[i+1,Math.round((t+DUR[i]*0.5)*FPS)]]);
