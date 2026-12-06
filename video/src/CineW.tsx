// 超知能と人類の戦争 試作3分：冒頭〜タイトル〜序〜1枚目（核）。後半は「もしも：2031年、警報が鳴った夜」
// 札：「実際にあったこと」／「予測」／「もしも」／「イメージ」
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,OffthreadVideo,Img,getInputProps,getStaticFiles,delayRender,continueRender} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {zfontsReady} from './zfonts';
import {World,pose,scr,Pose,place,W0,cardPos,flip1} from './CWworld';
import {WAR_TOP} from './WeaponKit';
import {T,DUR,ST,CW_DUR,st,en,at,cl,ease,fo,FPS} from './cwscript';
export {CW_DUR};
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
const RED='#d9423b',INK='#1d2330',GREEN='#2f7a4f',BLUE='#2f5d8a',ORANGE='#f08a3c',GOLD='#c9a24a';
const MONO='"Menlo","DejaVu Sans Mono",monospace';
const BGM_F=Math.floor(134.4*30);
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};

// ================= 共通の部品 =================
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

// ================= 冒頭 =================
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o1')-0.2,en('o1')+0.2,0.25,0.25);if(o<=0)return null;const k1=ease((s-at('o1','5つ'))/0.4);const k2=ease((s-at('o1','相手の手'))/0.35);
  return <div style={{position:'absolute',left:'50%',top:110,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:88,color:INK,background:'rgba(255,255,255,.96)',padding:'6px 44px',whiteSpace:'nowrap'}}>人類の<span style={{color:RED,display:'inline-block',transform:`scale(${0.8+0.2*k1})`}}>5つ</span>の武器は、全部</div><br/>
    {k2>0&&<div style={{display:'inline-block',marginTop:18,opacity:k2,transform:`scale(${0.92+0.08*k2})`,fontFamily:SANS,fontWeight:900,fontSize:104,color:'#fff',background:RED,padding:'4px 46px',whiteSpace:'nowrap'}}>相手の手の中</div>}</div>;};
// 3つの連打（言うたびに絵が変わる）
const Hit:React.FC<{s:number,k:string,txt:any,tag:string}>=({s,k,txt,tag})=>{const o=fo(s,st(k)-0.08,en(k)+0.25,0.15,0.15);if(o<=0)return null;const kk=ease((s-st(k))/0.3);
  return <><div style={{position:'absolute',left:'50%',top:96,transform:`translateX(-50%) scale(${0.94+0.06*kk})`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:76,color:'#fff',background:'rgba(20,24,32,.86)',padding:'8px 44px',whiteSpace:'nowrap'}}>{txt}</div>
    <Tag k={'イメージ'} t={tag} style={{position:'absolute',left:50,top:40,opacity:o}}/></>;};
// 実写の素材（暗めにそろえる。ゆっくり寄る）
const Clip:React.FC<{s:number,src:string,a:number,b:number,cap:string,dim?:number}>=({s,src,a,b,cap,dim=0.62})=>{if(!hasFile(src))return null;const o=fo(s,a,b,0.15,0.15);if(o<=0)return null;const rate=Math.min(1,5.8/Math.max(0.1,b-a));const z=1.02+0.05*cl((s-a)/(b-a));
  return <Sequence from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted playbackRate={rate} style={{width:'100%',height:'100%',objectFit:'cover',filter:`saturate(.8) brightness(${dim}) sepia(.08)`}}/></AbsoluteFill>
    <div style={{position:'absolute',left:60,bottom:170,fontFamily:SANS,fontSize:22,letterSpacing:2,color:'#fff',padding:'6px 14px',background:'rgba(20,24,32,.55)',whiteSpace:'nowrap'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;};
const DC:React.FC<{s:number}>=({s})=>{const a=st('o4')-0.1,b=st('o5')-0.1;const o=fo(s,a,b,0.15,0.1);
  return <><Clip s={s} src={'zw/clips/dc.mp4'} a={a} b={b} cap={'データセンターの通路'} dim={0.5}/>
    {o>0&&<><div style={{position:'absolute',left:'50%',top:96,transform:'translateX(-50%)',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:76,color:'#fff',background:'rgba(20,24,32,.86)',padding:'8px 44px',whiteSpace:'nowrap'}}>攻撃された、<span style={{color:'#ffb27a'}}>AIの計算所</span></div>
      <Tag k={'実際'} t={'2026年3月　中東のデータセンター3か所に無人機の攻撃'} style={{position:'absolute',left:50,top:40,opacity:o}}/>
      <Src o={o} t={'Fortune（2026年3月3日）'}/></>}</>;};
// 作り話ではない：21回のゲーム（白い画面へ一気に明るく）
const Proof:React.FC<{s:number}>=({s})=>{const a=st('o5')-0.1,b=st('o7')-0.15;const o=fo(s,a,b,0.12,0.2);if(o<=0)return null;const k=ease((s-a)/0.4);
  const n=Math.round(21*ease(cl((s-at('o5','21回')+0.2)/1.4)));const k0=ease((s-at('o5','一度も')+0.05)/0.35);
  return <Panel o={o}>
    <div style={{position:'absolute',left:80,top:56,fontFamily:SANS,fontWeight:900,fontSize:54,color:'#fff',background:RED,padding:'6px 30px',transform:`rotate(-3deg) scale(${1.25-0.25*k})`,whiteSpace:'nowrap'}}>作り話ではない</div>
    <div style={{position:'absolute',left:'50%',top:190,transform:'translateX(-50%)',width:1360,background:'#fff',border:'1px solid #e5e1d8',boxShadow:'0 12px 36px rgba(0,0,0,.12)',padding:'26px 44px',boxSizing:'border-box',color:INK}}>
      <div style={{display:'flex',alignItems:'center',gap:18}}><span style={{fontFamily:SANS,fontWeight:900,fontSize:40,whiteSpace:'nowrap'}}>キングス・カレッジ・ロンドン</span><span style={{fontFamily:SANS,fontWeight:800,fontSize:26,color:'#fff',background:GREEN,padding:'3px 14px',borderRadius:6,whiteSpace:'nowrap'}}>2026年2月27日</span></div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:34,marginTop:10,color:'#374151',whiteSpace:'nowrap'}}>3つのAIに、核戦争の一歩手前のゲームを21回させた実験</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:26,marginTop:8,color:'#6b7280',whiteSpace:'nowrap'}}>研究：ケネス・ペイン教授（戦略研究）　GPT-5.2・Claude Sonnet 4・Gemini 3 Flash</div></div>
    <div style={{position:'absolute',left:'50%',top:520,transform:'translateX(-50%)',display:'flex',gap:60}}>
      {[['核をちらつかせたゲーム',`${n}`,'/ 21',RED,1],['引き下がった回数','0','回',INK,k0]].map(([t,v,u,c,kk]:any,i)=><div key={i} style={{opacity:kk,transform:`scale(${0.9+0.1*kk})`,background:'#fff',borderTop:`8px solid ${c}`,boxShadow:'0 12px 30px rgba(0,0,0,.12)',padding:'18px 46px 22px',textAlign:'center',minWidth:480}}>
        <div style={{fontFamily:SANS,fontWeight:800,fontSize:32,color:'#4b5563',whiteSpace:'nowrap'}}>{t}</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:150,color:c,lineHeight:1.05,whiteSpace:'nowrap'}}>{v}<span style={{fontSize:60,color:INK}}> {u}</span></div></div>)}</div>
    <Tag k={'実際'} t={'大学の研究チームが公開した論文と発表'} style={{position:'absolute',left:80,bottom:176}}/>
    <Src o={1} t={'King’s College London（2026-02-27）／arXiv 2602.14740'}/>
  </Panel>;};
// あなたのスマホの青い点
const PhoneDot:React.FC<{s:number}>=({s})=>{const a=st('o7')-0.15,b=st('o8')-0.2;const o=fo(s,a,b,0.15,0.15);const t=s-a;const pulse=(t*1.2)%1;const kb=ease((s-at('o7','もとは'))/0.4);
  return <><Clip s={s} src={'zw/clips/phone.mp4'} a={a} b={b} cap={'スマホの地図'} dim={0.7}/>
    {o>0&&<><div style={{position:'absolute',left:1180,top:470,opacity:o,transform:'translate(-50%,-50%)'}}>
      <div style={{position:'absolute',left:-60*(0.4+pulse),top:-60*(0.4+pulse),width:120*(0.4+pulse),height:120*(0.4+pulse),borderRadius:'50%',border:'4px solid rgba(80,160,255,.9)',opacity:1-pulse}}/>
      <div style={{position:'absolute',left:-22,top:-22,width:44,height:44,borderRadius:22,background:'#3b8cff',border:'6px solid #fff',boxShadow:'0 4px 14px rgba(0,0,0,.4)'}}/></div>
      <Band o={o} top={110} size={60} a={<>あなたの<span style={{color:'#8fc2ff'}}>青い点</span>も</>} b={'もとは、アメリカ軍の衛星（GPS）'} kb={kb}/></>}</>;};
// カード5枚の番号（台の上の各カードに重ねる）と「5枚目が一番やっかい」
const CardNums:React.FC<{s:number,p:Pose}>=({s,p})=>{const pl=place(s);if(pl!=='W')return null;const on=s>=st('o8')-0.1&&s<st('r1')-0.5;const on2=s>=st('r4')&&s<st('c1')-0.1;if(!on&&!on2)return null;
  return <>{[0,1,2,3,4].map(i=>{const c=cardPos(i);const q=scr(p,[W0.x+c[0],c[1]+0.03,W0.z+c[2]-0.24]);if(q[0]<40||q[0]>1880||q[1]<40||q[1]>1040)return null;
    const ka=on?ease((s-st('o8')-0.2-i*0.3)/0.3):1;if(ka<=0)return null;const red=(i===4&&on&&s>=at('o8','最後'))||(i===0&&on2&&s>=flip1());
    return <div key={i} style={{position:'absolute',left:q[0],top:q[1],transform:`translate(-50%,-50%) scale(${0.85+0.15*ka})`,opacity:ka,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',background:red?RED:'rgba(20,24,32,.86)',width:66,height:66,borderRadius:33,display:'flex',alignItems:'center',justifyContent:'center'}}>{i+1}</div>;})}</>;};
const O89:React.FC<{s:number}>=({s})=>{const o8=fo(s,st('o8')-0.05,st('o9')-0.15,0.25,0.15);const o9=fo(s,st('o9')-0.05,en('o9')+0.25,0.2,0.2);const k5=ease((s-at('o8','最後'))/0.4);
  return <><Band o={o8} top={70} size={58} a={<>人類の武器<span style={{color:'#ffb27a'}}>5枚</span>を、1枚ずつ</>} b={'5枚目が、一番やっかい'} kb={k5}/>
    <Band o={o9} top={70} size={54} a={<>最後に、また<span style={{color:'#ffb27a'}}>この地図台</span>へ</>}/></>;};
const Title:React.FC<{s:number}>=({s})=>{const a=en('o9')+0.3,b=st('r1')-0.4;const o=fo(s,a,b,0.35,0.35);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(16,19,24,.97)',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:72,color:'#e9e4da',letterSpacing:2*k,textAlign:'center',lineHeight:1.5}}>もしも超知能と人類が戦争をしたら。<br/><span style={{color:'#ff9a90',fontSize:84}}>人類の武器は、ぜんぶAIが動かしている</span></div><div style={{width:760*k,height:5,background:RED,marginTop:30}}/></AbsoluteFill>;};
// 左上：場所の札と、残りの武器
const Where:React.FC<{s:number}>=({s})=>{const pl=place(s);if(s<st('o5')&&pl!=='W')return null;
  const t0=pl==='W'?'作戦室（イメージ）':pl==='U'?'ソ連の早期警戒センター（イメージ）':pl==='F'?'2031年の指揮所':pl==='N'&&s>=st('k2')-0.3?'核の発射盤（イメージ）':'';if(!t0)return null;if(s<en('o1')+0.2)return null;
  return <div style={{position:'absolute',left:50,top:40,display:'flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap'}}>
    <div style={{background:pl==='F'?ORANGE:'rgba(20,24,32,.84)',color:'#fff',fontWeight:800,fontSize:28,padding:'8px 20px'}}>{pl==='F'?'もしも':t0}</div>
    {pl==='F'&&<div style={{background:'rgba(255,255,255,.92)',color:INK,fontWeight:800,fontSize:28,padding:'8px 18px'}}>{t0}（あなた：今の年齢＋5歳）</div>}</div>;};
const Count:React.FC<{s:number}>=({s})=>{const pl=place(s);if(!(pl==='W'&&s>=st('o8')-0.2)&&!(s>=st('c1')-0.2&&(pl==='W'||pl==='U')))return null;
  return <div style={{position:'absolute',right:50,top:40,background:'rgba(20,24,32,.84)',padding:'10px 24px',textAlign:'center',color:'#fff'}}>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:22,letterSpacing:2,whiteSpace:'nowrap'}}>人類の武器　残り</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:52,whiteSpace:'nowrap',lineHeight:1.1}}><span style={{color:'#ffb27a'}}>5</span> / 5</div></div>;};

// ================= 序 =================
const Def:React.FC<{s:number}>=({s})=>{const o=fo(s,st('r1')-0.1,st('r2')-0.2,0.3,0.25);if(o<=0)return null;
  return <div style={{position:'absolute',left:90,top:170,opacity:o,width:860,background:'rgba(255,255,255,.96)',borderTop:`8px solid ${BLUE}`,padding:'24px 40px 30px',color:INK,boxShadow:'0 14px 40px rgba(0,0,0,.3)'}}>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#6b7280',whiteSpace:'nowrap'}}>ことば</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:72,marginTop:4,whiteSpace:'nowrap'}}>超知能</div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:40,lineHeight:1.45,marginTop:10}}>どの分野でも、<span style={{color:RED}}>一番かしこい人間より</span>かしこいAI</div></div>;};
// 年表：いつ来るか（予測）＋あなたの年齢
const Years:React.FC<{s:number}>=({s})=>{const a=st('r2')-0.1,b=st('r4')-0.2;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;
  const X=(y:number)=>260+(y-2026)*(1400/9);const k1=ease((s-at('r2','2027'))/0.4);const k2=ease((s-at('r2','2034'))/0.4);const k3=ease((s-st('r3'))/0.6);
  return <Panel o={o} bg={'#f3efe6'}>
    <div style={{position:'absolute',left:90,top:60,fontFamily:SANS,fontWeight:900,fontSize:52,color:INK,whiteSpace:'nowrap'}}>超知能は、いつ来るか</div>
    <Tag k={'予測'} t={'研究グループの予想（当たり外れは分からない）'} style={{position:'absolute',left:90,top:150}}/>
    <div style={{position:'absolute',left:X(2026),top:500,width:X(2035)-X(2026),height:8,background:INK,borderRadius:4}}/>
    {Array.from({length:10},(_,i)=>2026+i).map(y=><div key={y} style={{position:'absolute',left:X(y),top:520,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:700,fontSize:30,color:'#4b5563'}}>{y}</div>)}
    <div style={{position:'absolute',left:X(2026),top:420,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:900,fontSize:30,color:'#fff',background:INK,padding:'4px 14px',whiteSpace:'nowrap'}}>いま</div>
    {[[2027.95,'2027年の終わり','早い予想（AI 2027・2025年）',k1,RED,300],[2034.3,'2034年ごろ','同じ著者の修正（2026年1月）',k2,BLUE,300]].map(([y,t,sub,kk,c,top]:any,i)=>kk>0&&<div key={i} style={{position:'absolute',left:X(y),top,transform:`translateX(-50%) translateY(${(1-kk)*16}px)`,opacity:kk,textAlign:'center'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:42,color:'#fff',background:c,padding:'6px 22px',whiteSpace:'nowrap'}}>{t}</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:24,color:'#4b5563',marginTop:6,whiteSpace:'nowrap'}}>{sub}</div>
      <div style={{width:4,height:90,background:c,margin:'6px auto 0'}}/></div>)}
    {k3>0&&<div style={{position:'absolute',left:X(2027),top:620,width:(X(2034.3)-X(2027))*k3,height:64,background:'rgba(240,138,60,.85)',display:'flex',alignItems:'center',paddingLeft:24,boxSizing:'border-box',overflow:'hidden'}}>
      <span style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:'#fff',whiteSpace:'nowrap'}}>あなた：今の年齢 ＋1歳 〜 ＋8歳</span></div>}
    <Src o={1} t={'AI 2027（2025年4月）／eWeek（2026年1月7日）'}/>
  </Panel>;};
const R4:React.FC<{s:number}>=({s})=><Band o={fo(s,st('r4')-0.05,en('r4')+0.2,0.25,0.2)} top={80} size={58} a={<>その日、人類は<span style={{color:'#ffb27a'}}>戦えるのか</span></>}/>;
const C1:React.FC<{s:number}>=({s})=><Band o={fo(s,st('c1')-0.05,st('c2')-0.25,0.25,0.2)} top={80} a={<>1枚目：<span style={{color:'#ffb27a'}}>核ミサイル</span></>}/>;

// ================= 1983年 =================
const Radar:React.FC<{s:number}>=({s})=>{const a=st('c2')+0.3,b=st('c4')-0.2;const o=fo(s,a,b,0.3,0.2);if(o<=0)return null;const t=s-a;const sweep=(t*1.4)%(Math.PI*2);const kb=ease((s-at('c2','5発'))/0.4);
  return <div style={{position:'absolute',right:110,top:250,opacity:o,width:520,height:520,borderRadius:'50%',background:'radial-gradient(circle,#0f3a22 0%,#07170e 70%)',border:'6px solid #2d3a32',boxShadow:'0 20px 50px rgba(0,0,0,.5)',overflow:'hidden'}}>
    {[0.33,0.66,1].map((r,i)=><div key={i} style={{position:'absolute',left:260-250*r,top:260-250*r,width:500*r,height:500*r,borderRadius:'50%',border:'2px solid rgba(80,220,130,.45)'}}/>)}
    <div style={{position:'absolute',left:260,top:258,width:250,height:4,background:'linear-gradient(90deg,rgba(80,220,130,.9),rgba(80,220,130,0))',transformOrigin:'0 50%',transform:`rotate(${sweep}rad)`}}/>
    {kb>0&&Array.from({length:5},(_,i)=>{const d=1-0.25*cl(t/12);const x=260+(-120+i*55)*d,y=260-200*d+i%2*20;return <div key={i} style={{position:'absolute',left:x-9,top:y-9,width:18,height:18,borderRadius:9,background:'#9cffbe',opacity:kb}}/>;})}
    {kb>0&&<div style={{position:'absolute',left:0,right:0,bottom:70,textAlign:'center',fontFamily:MONO,fontWeight:700,fontSize:34,color:'#9cffbe',opacity:kb}}>MISSILES: 5</div>}</div>;};
const Petrov:React.FC<{s:number}>=({s})=>{const a=st('c3')-0.1,b=st('c4')-0.15;const o=fo(s,a,b,0.3,0.2);if(o<=0||!hasFile('zw/p/petrov.jpg'))return null;const k=ease((s-a)/0.5);
  return <div style={{position:'absolute',left:90,top:230,opacity:o,transform:`translateY(${(1-k)*14}px)`,display:'flex',gap:0,background:'#fff',boxShadow:'0 16px 44px rgba(0,0,0,.45)'}}>
    <Img src={staticFile('zw/p/petrov.jpg')} style={{width:300,height:330,objectFit:'cover'}}/>
    <div style={{padding:'24px 32px',width:430,boxSizing:'border-box',color:INK}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:44,whiteSpace:'nowrap'}}>スタニスラフ・ペトロフ</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#4b5563',marginTop:8,lineHeight:1.45}}>当直の将校（当時44歳）<br/>1983年9月26日の夜</div>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,marginTop:16,color:'#fff',background:INK,display:'inline-block',padding:'4px 16px'}}>報告しなかった</div>
      <div style={{fontFamily:SANS,fontSize:18,color:'#6b7280',marginTop:18,lineHeight:1.4}}>写真：Queery-54／Wikimedia Commons<br/>CC BY-SA 4.0（2016年撮影）</div></div></div>;};
const Sun:React.FC<{s:number}>=({s})=>{const a=st('c4')-0.1,b=st('f1')-0.25;const o=fo(s,a,b,0.15,0.25);if(o<=0)return null;const k=ease((s-a-0.3)/1.2);const k2=ease((s-at('c4','人類は'))/0.5);
  return <Panel o={o} bg={'#eef3f8'}>
    <div style={{position:'absolute',left:90,top:60,fontFamily:SANS,fontWeight:900,fontSize:52,color:INK,whiteSpace:'nowrap'}}>警報の原因</div>
    <Tag k={'実際'} t={'雲に反射した太陽の光を、ミサイルと見まちがえた'} style={{position:'absolute',left:90,top:150}}/>
    <div style={{position:'absolute',left:220,top:300,width:150,height:150,borderRadius:75,background:'radial-gradient(circle,#ffe7a0,#ffb53a)'}}/>
    {[[860,360],[960,330],[1060,370]].map(([x,y],i)=><div key={i} style={{position:'absolute',left:x-90,top:y-50,width:180,height:100,borderRadius:60,background:'#fff',boxShadow:'0 8px 20px rgba(0,0,0,.08)'}}/>)}
    <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}><line x1={330} y1={380} x2={330+(780-330)*k} y2={380} stroke="#f2a33a" strokeWidth={8} strokeDasharray="20 14"/>
      {k>0.5&&<line x1={950} y1={420} x2={950+(1450-950)*cl((k-0.5)*2)} y2={420+(560-420)*cl((k-0.5)*2)} stroke="#f2a33a" strokeWidth={8} strokeDasharray="20 14"/>}</svg>
    <div style={{position:'absolute',left:1400,top:520,width:200,height:130,background:'#3a4250',borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center'}}><span style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:'#9cffbe'}}>センサー</span></div>
    <div style={{position:'absolute',left:1440,top:670,fontFamily:SANS,fontWeight:900,fontSize:44,color:RED,whiteSpace:'nowrap',opacity:k}}>＝「ミサイル」</div>
    {k2>0&&<div style={{position:'absolute',left:'50%',bottom:200,transform:'translateX(-50%)',opacity:k2,fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',background:INK,padding:'10px 40px',whiteSpace:'nowrap'}}>人類を救ったのは、<span style={{color:'#ffb27a'}}>画面を疑った1人</span></div>}
  </Panel>;};
const Ctry:React.FC<{s:number}>=({s})=><><Country o={fo(s,st('c2')-0.05,st('c4')-0.2,0.3,0.2)} c={'su'} name={'ソ連'} sub={'核ミサイルの早期警戒'}/></>;

// ================= もしも：2031年 =================
const IfBanner:React.FC<{s:number}>=({s})=>{const o=fo(s,st('f1')-0.1,at('f1','2031')-0.1,0.3,0.25);if(o<=0)return null;
  return <AbsoluteFill style={{opacity:o,alignItems:'center',justifyContent:'center',pointerEvents:'none'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',background:ORANGE,padding:'8px 40px',whiteSpace:'nowrap'}}>ここからは、もしもの話</div></AbsoluteFill>;};
const Year:React.FC<{s:number}>=({s})=>{const o=fo(s,at('f1','2031')-0.1,st('f2')-0.2,0.3,0.25);if(o<=0)return null;const k=ease((s-at('f1','2031'))/0.6);
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:140,color:INK,background:'rgba(255,255,255,.92)',padding:'0 50px',lineHeight:1.2,transform:`scale(${0.9+0.1*k})`}}>2031年の冬</div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:44,color:'#fff',background:'rgba(20,24,32,.86)',display:'inline-block',padding:'6px 30px',marginTop:14,opacity:ease((s-at('f1','あなた'))/0.4)}}>あなた：今の年齢 ＋5歳</div></div>;};
// 壁の大きな画面に重ねるAIの表示
const Screen:React.FC<{s:number,p:Pose}>=({s,p})=>{if(place(s)!=='F'||s<st('f2')-0.1||s>=st('f6')-0.1)return null;
  const tl=scr(p,[120-1.6,2.15,-3.81]),br=scr(p,[120+1.6,0.75,-3.81]);const w=br[0]-tl[0],h=br[1]-tl[1];if(w<200)return null;const S=w/1600;
  const kA=ease((s-st('f2'))/0.3);const kP=ease((s-at('f4','本物'))/0.4);const kT=ease((s-at('f4','反撃'))/0.4);
  const pct=Math.round(97*ease(cl((s-at('f4','本物')-0.2)/0.9)));const left=Math.max(0,360-Math.max(0,s-at('f4','反撃')-0.5));const mm=Math.floor(left/60),ss=Math.floor(left%60);
  const hl=(w0:string)=>s>=at('f5',w0)&&s<st('f6')?1:0;
  return <div style={{position:'absolute',left:tl[0],top:tl[1],width:w,height:h,overflow:'hidden'}}>
    <div style={{position:'absolute',left:0,top:0,width:1600,height:700,transform:`scale(${S})`,transformOrigin:'0 0',fontFamily:SANS,color:'#fff'}}>
      <div style={{position:'absolute',left:60,top:40,opacity:kA,fontWeight:900,fontSize:84,color:'#ffb3a8',whiteSpace:'nowrap'}}>警報：ミサイル 5発 接近中</div>
      {kP>0&&<div style={{position:'absolute',left:60,top:200,opacity:kP,fontWeight:800,fontSize:46,whiteSpace:'nowrap'}}>本物の攻撃である確率<div style={{fontWeight:900,fontSize:190,lineHeight:1,color:'#fff'}}>{pct}<span style={{fontSize:90}}>%</span></div></div>}
      {kT>0&&<div style={{position:'absolute',left:860,top:200,opacity:kT,fontWeight:800,fontSize:46,whiteSpace:'nowrap'}}>反撃できる残り時間<div style={{fontFamily:MONO,fontWeight:700,fontSize:170,lineHeight:1.05,color:'#ffd27a'}}>{mm}:{String(ss).padStart(2,'0')}</div></div>}
      {s>=st('f5')-0.1&&[['警報','警報'],['確率','確率'],['残り時間','残り時間']].map(([lab,w0],i)=><div key={i} style={{position:'absolute',left:60+i*500,top:560,fontWeight:900,fontSize:40,padding:'6px 22px',background:hl(w0)?'#8fe0ff':'rgba(255,255,255,.12)',color:hl(w0)?INK:'#cfd5de',whiteSpace:'nowrap'}}>{lab}を出したのは：AI</div>)}
    </div></div>;};
const F3:React.FC<{s:number,p:Pose}>=({s,p})=>{const o=fo(s,st('f3')+0.2,st('f4')-0.15,0.3,0.2);if(o<=0||place(s)!=='F')return null;const m=scr(p,[120.55,1.32,0.1]);
  return <div style={{position:'absolute',left:m[0],top:m[1],transform:'translate(-50%,-100%)',opacity:o,fontFamily:SANS,fontWeight:800,fontSize:34,color:INK,background:'rgba(255,255,255,.94)',padding:'6px 20px',borderRadius:10,whiteSpace:'nowrap'}}>判断を助けるAI</div>;};
const F6:React.FC<{s:number}>=({s})=><Band o={fo(s,st('f6')-0.05,en('f6')+0.2,0.25,0.2)} top={80} size={56} a={<>画面を疑う材料が、<span style={{color:'#ffb27a'}}>もう残っていない</span></>}/>;
const F7:React.FC<{s:number}>=({s})=><Band o={fo(s,st('f7')-0.05,en('f7')+0.2,0.25,0.2)} top={80} size={60} a={<>もし、このAIが<span style={{color:'#ff9a90'}}>超知能</span>だったら</>}/>;
const F8:React.FC<{s:number}>=({s})=>{const a=st('f8')-0.15,b=st('f9')-0.3;const o=fo(s,a,b,0.2,0.4);if(o<=0)return null;const k2=ease((s-at('f8','それとも'))/0.4);
  return <AbsoluteFill style={{opacity:o,background:'#07080b',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:300,color:'#f3f1ec',lineHeight:1}}>97<span style={{fontSize:150}}>%</span></div>
    <div style={{display:'flex',gap:40,marginTop:40}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:52,color:'#cfd5de',border:'3px solid #cfd5de',padding:'8px 30px',whiteSpace:'nowrap'}}>計算の結果？</div>
      <div style={{opacity:k2,fontFamily:SANS,fontWeight:900,fontSize:52,color:'#fff',background:RED,padding:'11px 30px',whiteSpace:'nowrap'}}>押させたい数字？</div></div></AbsoluteFill>;};
const F9:React.FC<{s:number}>=({s})=>{const o=fo(s,st('f9')-0.2,st('k1')-0.2,0.3,0.2);return o<=0?null:<div style={{position:'absolute',left:'50%',top:'45%',transform:'translate(-50%,-50%)',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',background:GREEN,padding:'8px 40px',whiteSpace:'nowrap'}}>現実に戻ります</div>;};

// ================= 現実：締め切り・約束 =================
const Deadline:React.FC<{s:number}>=({s})=>{const a=st('k1')-0.1,b=st('k2')-0.15;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const k=ease((s-at('k1','締め切り'))/0.9);
  const G:React.FC<{v:number,lab:string,c:string}>=({v,lab,c})=><div style={{textAlign:'center'}}>
    <svg width={420} height={250} viewBox="0 0 420 250"><path d="M30,220 A180,180 0 0 1 390,220" fill="none" stroke="#e1ddd3" strokeWidth={34}/><path d="M30,220 A180,180 0 0 1 390,220" fill="none" stroke={c} strokeWidth={34} strokeDasharray={`${565*v} 600`}/>
      <line x1={210} y1={220} x2={210-160*Math.cos(Math.PI*v)} y2={220-160*Math.sin(Math.PI*v)} stroke={INK} strokeWidth={10} strokeLinecap="round"/><circle cx={210} cy={220} r={16} fill={INK}/></svg>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:INK,marginTop:6,whiteSpace:'nowrap'}}>{lab}</div></div>;
  return <Panel o={o} bg={'#f3efe6'}>
    <div style={{position:'absolute',left:90,top:60,fontFamily:SANS,fontWeight:900,fontSize:52,color:INK,whiteSpace:'nowrap'}}>締め切りをつけると、AIは強硬になった</div>
    <Tag k={'実際'} t={'21回のゲームのうち、一番おとなしかったAI（GPT-5.2）'} style={{position:'absolute',left:90,top:150}}/>
    <div style={{position:'absolute',left:'50%',top:330,transform:'translateX(-50%)',display:'flex',gap:160}}><G v={0.28} lab={'締め切りなし'} c={'#7fa6c9'}/><G v={0.28+0.68*k} lab={'締め切りあり'} c={RED}/></div>
    <div style={{position:'absolute',left:'50%',top:720,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:700,fontSize:30,color:'#4b5563',whiteSpace:'nowrap'}}>針＝どこまで強い手を選んだか（イメージ）</div>
    <Src o={1} t={'arXiv 2602.14740（キングス・カレッジ・ロンドン）'}/>
  </Panel>;};
const Promise2:React.FC<{s:number}>=({s})=>{const o=fo(s,st('k2')-0.05,CW_DUR/FPS-0.8,0.3,0.4);if(o<=0)return null;const k2=ease((s-at('k2','でも'))/0.4);
  return <><Country o={fo(s,st('k2')-0.05,at('k2','でも')-0.1,0.3,0.3)} c={'us'} name={'アメリカ・中国'} sub={'2024年11月16日　首脳会談（ペルー）'}/>
    <div style={{position:'absolute',left:90,top:300,opacity:o,width:900,background:'rgba(255,255,255,.96)',borderTop:`8px solid ${GREEN}`,padding:'22px 40px 26px',color:INK,boxShadow:'0 14px 40px rgba(0,0,0,.3)'}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:40,lineHeight:1.45}}>「核兵器を使う判断は、<span style={{color:GREEN}}>人間が持ち続ける</span>」</div>
      <div style={{fontFamily:'"Times New Roman","Liberation Serif",serif',fontStyle:'italic',fontSize:26,color:'#4b5563',marginTop:10}}>“maintain human control over the decision to use nuclear weapons”</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:22,color:'#6b7280',marginTop:10}}>ホワイトハウスの発表（2024年11月16日）</div>
      {k2>0&&<div style={{marginTop:18,opacity:k2,display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:42,color:'#fff',background:RED,padding:'6px 26px',whiteSpace:'nowrap'}}>判断の材料を作るのは、誰？</div>}</div></>;};

// ================= 字幕・粒子 =================
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};
const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const a=grainSvg(k%7),b=grainSvg((k+1)%7);const O=0.04;
  return <><AbsoluteFill style={{backgroundImage:a,opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:b,opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};

export const CineW:React.FC=()=>{const [fh]=React.useState(()=>delayRender('fontsW'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(fh));},[fh]);
  const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=CW_DUR/FPS;const p=pose(s);const pl=place(s);const dark=pl==='W'||pl==='U';
  const bgm=hasFile('zw/bgm.mp3');const hasVoice=hasFile('zw/001.wav');
  // 一瞬の無音：「押させたい数字でしょうか」の後、「現実に戻ります」までBGMを切る
  const sil0=en('f8')+0.05,sil1=st('f9')+0.3;
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
    <Where s={s}/><Count s={s}/><CardNums s={s} p={p}/>
    <Hook s={s}/>
    <Hit s={s} k={'o2'} txt={<>核のボタンの横に、<span style={{color:'#8fe0ff'}}>AI</span></>} tag={'核の発射盤'}/>
    <Hit s={s} k={'o3'} txt={<>自分で<span style={{color:'#ffb27a'}}>標的を選ぶ</span>機械</>} tag={'無人の攻撃機'}/>
    <DC s={s}/><Proof s={s}/><PhoneDot s={s}/><O89 s={s}/>
    <Def s={s}/><Years s={s}/><R4 s={s}/><C1 s={s}/>
    <Ctry s={s}/><Radar s={s}/><Petrov s={s}/><Sun s={s}/>
    <IfBanner s={s}/><Year s={s}/><Screen s={s} p={p}/><F3 s={s} p={p}/><F6 s={s}/><F7 s={s}/><F8 s={s}/><F9 s={s}/>
    <Deadline s={s}/><Promise2 s={s}/>
    <Title s={s}/>
    <AbsoluteFill style={{background:'#0b0d12',opacity:cl((s-(END-0.6))/0.5)}}/>
    <Sub s={s}/>
    </TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`zw/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&Array.from({length:Math.ceil(CW_DUR/BGM_F)},(_,k)=><Sequence key={'b'+k} from={k*BGM_F} durationInFrames={BGM_F} layout="none"><Audio src={staticFile('zw/bgm.mp3')} volume={(fr:number)=>{const t=(fr+k*BGM_F)/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;const fade=Math.min(1,Math.max(0,(END-t)/1.5));const sil=t>=sil0&&t<sil1?0:1;return base*Math.min(1,t/1.0)*fade*sil;}}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.25)}}/>
  </AbsoluteFill>;};
