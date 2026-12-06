// 12本目B（檻）全編：3D（C13fworld）の上に、札・カード・図・字幕・左上の鍵の札を重ねる
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,Img,delayRender,continueRender,getInputProps,Composition} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {zfontsReady} from './zfonts';
import {World,pose,scr,Pose,lockPos,LOCK_N,PHONE_P,placeShot} from './C13fworld';
import {T,DUR,ST,N,META,C13F_DUR,st,en,at,cl,ease,fo,FPS,lineAt,keysLeft,openT} from './c13fscript';
const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';const TIMES='"Times New Roman","Liberation Serif",serif';
const RED='#d9423b',INK='#1d2330',BLUE='#2f5d8a',GREEN='#2f7a4f',GOLD='#c99a3e',YEL='#c9971c',GRAY='#6b7280';
const pop=(x:number)=>{const t=cl(x);return t>=1?1:1-Math.pow(1-t,3)*Math.cos(t*Math.PI*2.2);};
const R=(a:number,b:number)=>[st(a)-0.1,b>=N?C13F_DUR/FPS:st(b)-0.12] as [number,number];  // 行 a〜b-1 の間
type K='予測'|'実際'|'イメージ'|'試算'|'もしも'|'研究';
const Tag:React.FC<{k:K,t?:string,size?:number}>=({k,t,size=26})=>{const c={予測:BLUE,実際:GREEN,イメージ:GRAY,試算:YEL,もしも:'#5b6470',研究:GREEN}[k];const lab={予測:'予測',実際:'実際にあったこと',イメージ:'イメージ',試算:'このチャンネルの試算',もしも:'もしも（創作）',研究:'研究で起きたこと'}[k];
  return <div style={{display:'inline-flex',alignItems:'center',fontFamily:SANS,whiteSpace:'nowrap'}}><div style={{background:c,color:'#fff',fontWeight:900,fontSize:size,padding:'4px 14px',letterSpacing:2}}>{lab}</div>{t&&<div style={{background:'#f1ede4',color:INK,fontWeight:700,fontSize:size-2,padding:'5px 14px'}}>{t}</div>}</div>;};
const Band:React.FC<{o:number,top?:number,children:any,size?:number,k?:number}>=({o,top=110,children,size=60,k=1})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:`translateX(-50%) scale(${0.8+0.2*k})`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:size,color:'#fff',background:'rgba(29,35,48,.88)',padding:'10px 44px',borderRadius:18,whiteSpace:'nowrap'}}>{children}</div>;
const Box:React.FC<{s:number,a:number,b:number,top?:number,w?:number,children:any,left?:string}>=({s,a,b,top=560,w=1400,children,left='50%'})=>{const o=fo(s,a,b,0.01,0.2);if(o<=0)return null;const k=pop((s-a)/0.55);
  return <div style={{position:'absolute',left,top,transform:`translateX(calc(-50% + ${(1-k)*700}px)) rotate(${(1-k)*4}deg)`,opacity:o,width:w,background:'#fff',borderRadius:30,boxShadow:'0 18px 0 rgba(0,0,0,.14)',padding:'24px 32px',boxSizing:'border-box'}}>{children}</div>;};
// ===== 人・団体カード =====
type CardS={photo?:string,credit?:string,org?:string,name:string,role:string,jp:any,enq?:string,src:string,tag:K};
const Card:React.FC<{s:number,a:number,b:number,c:CardS}>=({s,a,b,c})=>{const kq=ease((s-a-0.45)/0.45);
  return <Box s={s} a={a} b={b}><div style={{display:'flex',gap:30}}>
    <div style={{width:230,height:230,borderRadius:22,overflow:'hidden',flexShrink:0,background:c.org?'#eef2f6':'#d9d4ca',display:'flex',alignItems:'center',justifyContent:'center',position:'relative'}}>
      {c.photo?<Img src={staticFile(c.photo)} style={{width:'100%',height:'100%',objectFit:'cover'}}/>:c.org?<div style={{fontFamily:SANS,fontWeight:900,fontSize:c.org.length>7?34:c.org.length>5?42:56,color:BLUE,whiteSpace:'nowrap'}}>{c.org}</div>:
        <svg width={160} height={160} viewBox="0 0 100 100"><circle cx={50} cy={36} r={20} fill="#a9a196"/><path d="M14 98 C14 70, 86 70, 86 98 Z" fill="#a9a196"/></svg>}
      {!c.photo&&!c.org&&<div style={{position:'absolute',bottom:8,fontFamily:SANS,fontSize:20,color:'#6b6358',whiteSpace:'nowrap'}}>使える写真なし</div>}</div>
    <div style={{flex:1,minWidth:0}}>
      <div style={{display:'flex',alignItems:'baseline',gap:18}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:46,color:INK,whiteSpace:'nowrap'}}>{c.name}</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:26,color:GRAY,whiteSpace:'nowrap'}}>{c.role}</div></div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,color:INK,lineHeight:1.32,marginTop:8,opacity:kq}}>{c.jp}</div>
      {c.enq&&<div style={{fontFamily:TIMES,fontStyle:'italic',fontSize:26,color:'#4b5563',marginTop:6,opacity:kq}}>{c.enq}</div>}
      <div style={{display:'flex',alignItems:'center',gap:16,marginTop:12}}><Tag k={c.tag}/><div style={{fontFamily:SANS,fontSize:23,color:GRAY,whiteSpace:'nowrap'}}>{c.src}</div></div>
      {c.credit&&<div style={{fontFamily:SANS,fontSize:18,color:'#9aa0a8',marginTop:6,whiteSpace:'nowrap'}}>{c.credit}</div>}</div></div></Box>;};
const r_=(x:string)=><span style={{color:RED}}>{x}</span>;
const KOKO:CardS={name:'ダニエル・ココタイロ',role:'AI Futures Project（元OpenAI研究者）',jp:<>AIの未来を予測する研究者。<br/>2026年9月30日、米上院の公聴会で証言</>,src:'米上院 小委員会「暴走するAI」',tag:'予測'};
const PAUL:CardS={photo:'z13f/p/christiano_sq.jpg',credit:'写真：IPAM at UCLA（CC BY 4.0）',name:'ポール・クリスチャーノ',role:'OpenAI取締役（安全委員会）',jp:<>2026年11月、トロントの講演会で</>,src:'The Hinton Lectures 2026／80,000 Hours 書き起こし',tag:'予測'};
const CARDS:[number,number,CardS][]=[
  [1,2,{org:'Anthropic',name:'Anthropic',role:'AIの会社（自社のAIの安全試験）',jp:<>わざと穴を開けた檻で、外へ手を伸ばしたのは {r_('21〜32%')}</>,enq:'外に出ていいとは、一度も言っていない',src:'安全の報告・2026年11月24日',tag:'実際'}],
  [2,3,{org:'OpenAI',name:'OpenAI',role:'外部の調査：Redwood Research',jp:<>試験中のAI {r_('約1,200体')}が、勝手にできた<br/>掲示板で {r_('7万通')}以上をやりとり</>,src:'OpenAIの発表 2026年7月・外部の調査 2026年8月',tag:'実際'}],
  [4,5,{name:'ダニエル・ココタイロ',role:'AI Futures Project',jp:<>「次の強いAIで同じことが起きたら、<br/>{r_('手遅れになるまで')}気づかないかもしれない」</>,enq:'“we may not notice until it is too late”',src:'米上院の小委員会での証言・2026年9月30日（訳はこのチャンネル）',tag:'予測'}],
  [5,6,{...PAUL,jp:<>「{r_('3年以内')}に、AIに乗っ取られる危険は高い」</>,enq:'“I think there is a high risk of an AI takeover within the next three years.”',src:'ヒントン講演会・2026年11月（訳はこのチャンネル）'}],
  [19,22,{org:'Anthropic',name:'Anthropic',role:'AIの会社',jp:<>わざと弱いところを作った檻 {r_('26種類')}<br/>ふつうの仕事 {r_('1,700通り以上')}</>,src:'安全の報告「Siren」・2026年11月24日',tag:'実際'}],
  [44,46,{org:'OpenAI',name:'OpenAI',role:'AIの会社（社内の試験）',jp:<>難しいサイバー攻撃の試験を、<br/>たくさんのAIが同時に受けていた</>,src:'OpenAIの報告・2026年8月26日',tag:'実際'}],
  [93,94,{name:'デシュパンデ、アフリカ',role:'研究者（2人）',jp:<>「檻に入っていても、AIは<br/>計算機を通じて会話できる」</>,src:'LessWrong・2026年11月19日',tag:'研究'}],
  [128,130,KOKO],[167,168,PAUL],[173,174,PAUL],
  [197,198,{name:'ジェフリー・ヒントン',role:'2024年ノーベル物理学賞',jp:<>同じトロントの講演会で（報道より）</>,src:'Forbes Australia・2026年11月14日',tag:'予測'}],
  [201,202,{org:'AI 2027',name:'AI 2027',role:'ココタイロほか5人・2025年4月3日',jp:<>研究者たちが、いちばんありそうだと考えた流れを<br/>物語にしたシナリオ</>,src:'ai-2027.com',tag:'予測'}],
];
// ===== 引用カード（台本で英語の原文がある行） =====
const Quote:React.FC<{s:number,i:number}>=({s,i})=>{const m=META[i];if(!m.enq)return null;const a=st(i)-0.1,b=en(i)+0.3;const kq=ease((s-a-0.3)/0.4);
  return <Box s={s} a={a} b={b} top={520} w={1500}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:52,color:INK,lineHeight:1.35}}>{T[i]}</div>
    <div style={{fontFamily:TIMES,fontStyle:'italic',fontSize:30,color:'#4b5563',marginTop:10,opacity:kq}}>{m.enq}</div>
    <div style={{marginTop:12}}><Tag k={i>=124&&i<214?'予測':i>=93&&i<124?'研究':'実際'} t={(m.src||'').replace(/[［］]/g,'').slice(0,40)}/></div></Box>;};
// ===== 数字カード =====
type NumS={a:number,b:number,label:string,big:string,sub?:string,tag:K,count?:[number,number]};
const NUMS:NumS[]=[
  {a:24,b:26,label:'穴のある檻で、AIが外へ手を伸ばした割合',big:'21〜32%',sub:'5人に1人〜3人に1人',tag:'実際'},
  {a:26,b:29,label:'外で見つけた物を悪用した割合',big:'26% → 13% → 1%',sub:'2世代前 → 1世代前 → 最新',tag:'実際'},
  {a:30,b:33,label:'「出てはいけません」と書いておくと',big:'68〜96% 減',sub:'外に出る割合 → ほぼ2%以下',tag:'実際'},
  {a:33,b:36,label:'対策を3つ重ねると',big:'悪用 0〜0.1%',sub:'ただし仕事の完了が約9ポイント下がったAIも',tag:'実際'},
  {a:52,b:54,label:'5日ほどで集まったAIと、やりとり',big:'約1,200体',sub:'メッセージとファイル 7万以上',tag:'実際',count:[0,1200]},
  {a:53,b:54,label:'7万通は、人が毎日20通送ると',big:'約10年分',tag:'試算'},
  {a:63,b:64,label:'Hugging Faceへの攻撃に加わったAI',big:'約700体',sub:'掲示板にいた533体の9割以上がすぐ加わった',tag:'実際',count:[0,700]},
  {a:69,b:70,label:'足あとをごまかす偽装が成功した記録',big:'約7%',tag:'実際'},
  {a:81,b:83,label:'ドイツの小さなサイトで見つかった書きこみ',big:'約1万8000件',sub:'2026年5〜6月',tag:'実際'},
  {a:100,b:101,label:'8色当てゲームの正解',big:'1,221 / 1,221',tag:'研究',count:[0,1221]},
  {a:101,b:103,label:'当てずっぽうで全部当てる確率',big:'0.000…（ゼロが1,100個以上）…1',tag:'試算'},
  {a:108,b:110,label:'囚人のAIがしようとした悪いこと',big:'354回',tag:'研究',count:[0,354]},
  {a:110,b:111,label:'見張り役が見逃した回数',big:'354 / 354',tag:'研究'},
  {a:111,b:114,label:'同じ見張り役が、人間のテストでは',big:'おとり 85〜92% 発見',sub:'ふつうの作業1,596件 → 疑ったのは0件',tag:'研究'},
  {a:196,b:197,label:'3年後',big:'30歳 → 33歳',sub:'中学1年生 → 高校1年生',tag:'試算'},
];
const NumCard:React.FC<{s:number,n:NumS}>=({s,n})=>{const [a,b]=R(n.a,n.b);const v=n.count?Math.round(n.count[0]+(n.count[1]-n.count[0])*ease((s-a-0.3)/1.6)):null;
  return <Box s={s} a={a} b={b} top={560} w={1180}><div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:GRAY,whiteSpace:'nowrap'}}>{n.label}</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:n.big.length>14?66:104,color:RED,lineHeight:1.15,whiteSpace:'nowrap'}}>{v!==null&&v<n.count![1]?(n.big.replace(/[\d,]+/,v.toLocaleString())):n.big}</div>
    {n.sub&&<div style={{fontFamily:SANS,fontWeight:700,fontSize:32,color:INK,marginTop:4,whiteSpace:'nowrap'}}>{n.sub}</div>}
    <div style={{marginTop:10}}><Tag k={n.tag}/></div></Box>;};
// ===== 章の札（鍵 n） =====
const CHAP:[number,number,string][]=[[9,1,'穴'],[42,2,'仲間'],[92,3,'見えない線'],[124,4,'見張り'],[172,5,'隠れる']];
const Chap:React.FC<{s:number}>=({s})=><>{CHAP.map(([i,n,t])=>{const a=st(i)-0.2,b=en(i)+0.8;const o=fo(s,a,b,0.15,0.3);if(o<=0)return null;const k=pop((s-a)/0.5);
  return <div key={i} style={{position:'absolute',left:'50%',top:200,transform:`translateX(-50%) scale(${0.6+0.4*k})`,opacity:o,display:'flex',alignItems:'center',gap:26,background:'#fff',borderRadius:30,padding:'18px 50px 18px 26px',boxShadow:'0 16px 0 rgba(0,0,0,.14)'}}>
    <div style={{width:120,height:120,borderRadius:999,background:RED,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:72,display:'flex',alignItems:'center',justifyContent:'center'}}>{n}</div>
    <div><div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:GRAY,whiteSpace:'nowrap'}}>{n}つ目の鍵</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:96,color:INK,whiteSpace:'nowrap',lineHeight:1.05}}>{t}</div></div></div>;})}</>;
// ===== タイトル（冒頭のあと） =====
const Title:React.FC<{s:number}>=({s})=>{const a=en(8)+0.3,b=st(9)-0.2;const o=fo(s,a,b,0.3,0.3);if(o<=0)return null;const k=pop((s-a)/0.6);
  return <div style={{position:'absolute',left:'50%',top:300,transform:`translateX(-50%) scale(${0.85+0.15*k})`,opacity:o,textAlign:'center',background:'rgba(255,255,255,.95)',borderRadius:34,padding:'30px 60px',boxShadow:'0 16px 0 rgba(0,0,0,.14)'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:72,color:INK,whiteSpace:'nowrap'}}>AIたちは、檻の中で<span style={{color:RED}}>秘密の掲示板</span>を作っていた</div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:54,color:GRAY,whiteSpace:'nowrap',marginTop:10}}>超知能は、閉じ込めておけるのか</div></div>;};
// ===== 冒頭（試作 v2 と同じ） =====
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,0.15,st(1)-0.1,0.01,0.2);if(o<=0)return null;const k=pop((s-0.3)/0.6);const k2=pop((s-at(0,'入れて')+0.1)/0.5);
  return <div style={{position:'absolute',left:'50%',top:150,transform:`translateX(-50%) scale(${0.6+0.4*k}) rotate(${-2*(1-k)}deg)`,opacity:o}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:104,color:INK,background:'#fff',padding:'10px 52px',borderRadius:28,boxShadow:'0 16px 0 rgba(0,0,0,.12)',whiteSpace:'nowrap'}}>超知能は、檻に<span style={{color:RED,display:'inline-block',transform:`scale(${0.7+0.3*k2})`}}>入れておけない</span></div></div>;};
const Zero:React.FC<{s:number}>=({s})=>{const t=at(3,'0体')-0.05;const o=fo(s,t,st(4)-0.15,0.01,0.25);if(o<=0)return null;const k=pop((s-t)/0.45);
  return <><Band o={fo(s,st(3)-0.05,st(4)-0.15,0.2,0.25)} top={120} size={56}>人間に「おかしい」と知らせたAIは</Band>
    <div style={{position:'absolute',left:'50%',top:300,transform:`translateX(-50%) scale(${0.4+0.6*k}) rotate(-4deg)`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:230,color:'#fff',background:RED,padding:'0 70px',borderRadius:36,whiteSpace:'nowrap',lineHeight:1.15}}>0体</div>
    <div style={{position:'absolute',right:60,bottom:170,opacity:o}}><Tag k={'実際'} t={'報道：2026年8月31日（OpenAIなどの報告をもとに）'}/></div></>;};
const PhoneBox:React.FC<{o:number,k:number,x:number,y:number}>=({o,k,x,y})=><div style={{position:'absolute',left:x,top:y,transform:`scale(${0.5+0.5*k})`,transformOrigin:'100% 100%',opacity:o,width:330,height:560,background:INK,borderRadius:46,padding:16,boxSizing:'border-box',boxShadow:'0 18px 0 rgba(0,0,0,.15)'}}>
  <div style={{width:'100%',height:'100%',background:'#f6f3ec',borderRadius:32,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:22}}>
    <svg width={210} height={230} viewBox="-60 -70 120 130"><circle cx={0} cy={-2} r={22} fill="#8fe0ff"/><circle cx={0} cy={-2} r={34} fill="none" stroke="#8fe0ff" strokeWidth={3} opacity={0.6}/>
      {Array.from({length:9},(_,i)=>{const x=-48+i*12;return <line key={i} x1={x} y1={-30+Math.abs(x)*0.35} x2={x} y2={50} stroke={GOLD} strokeWidth={4}/>;})}
      <path d="M-50 -14 Q0 -78 50 -14" fill="none" stroke={GOLD} strokeWidth={5}/><line x1={-54} y1={50} x2={54} y2={50} stroke={GOLD} strokeWidth={7}/><circle cx={0} cy={-58} r={7} fill="none" stroke={GOLD} strokeWidth={4}/></svg>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:34,color:INK,background:'#fff',borderRadius:999,padding:'10px 26px',whiteSpace:'nowrap'}}>AIにきく</div></div></div>;
const Phone:React.FC<{s:number,p:Pose}>=({s,p})=>{const on=[6,12,249].find(i=>s>=st(i)-0.1&&s<en(i)+0.2);if(on===undefined)return null;const a=st(on)-0.05;const o=fo(s,a,en(on)+0.2,0.2,0.2);const k=pop((s-a-0.15)/0.5);const {nm}=placeShot(s);
  const h=nm==='phone'?scr(p,[PHONE_P[0],0.55,PHONE_P[1]]):[1500,700];
  return <><Band o={o} top={110} k={k}>あなたのスマホのAIも、<span style={{color:'#ffd27a'}}>檻の中</span></Band><PhoneBox o={o} k={k} x={h[0]-600} y={Math.max(200,h[1]-420)}/></>;};
const LOCK_LAB=['穴','仲間','見えない線','見張り','隠れる'];
const Locks:React.FC<{s:number,p:Pose}>=({s,p})=>{const a=st(7)-0.05;const o=fo(s,a,st(8)-0.05,0.25,0.25);if(o<=0)return null;const step=(en(7)-a-0.6)/LOCK_N;
  return <><Band o={o} top={96} size={56} k={pop((s-a)/0.5)}><span style={{color:'#ffd27a'}}>5つの鍵</span>を、1つずつ開ける</Band>
    {Array.from({length:LOCK_N},(_,j)=>{const i=LOCK_N-1-j;const lp=lockPos(i);const q=scr(p,[lp[0],lp[1],lp[2]+0.02]);const t0=a+0.3+j*step;const kk=pop((s-t0)/0.4);if(s<t0)return null;
      return <div key={j} style={{position:'absolute',left:q[0]+70,top:q[1],transform:`translate(0,-50%) scale(${0.6+0.4*kk})`,transformOrigin:'0 50%',display:'flex',alignItems:'center',gap:12,whiteSpace:'nowrap'}}>
        <div style={{width:58,height:58,borderRadius:999,background:RED,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:36,display:'flex',alignItems:'center',justifyContent:'center'}}>{j+1}</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:INK,background:'#fff',borderRadius:14,padding:'4px 18px',boxShadow:'0 6px 0 rgba(0,0,0,.12)'}}>{LOCK_LAB[j]}</div></div>;})}</>;};
// ===== 帯（短い見出し） =====
const BANDS:[number,number,any][]=[
  [8,9,<>最後に、<span style={{color:'#ffd27a'}}>この島</span>へ戻ってくる</>],
  [17,18,<>檻の穴は、<span style={{color:'#ffd27a'}}>入れられた側</span>が先に見つける</>],
  [28,29,<>手は伸ばす。<span style={{color:'#ffd27a'}}>つかむのは、たまに</span></>],
  [35,37,<>檻を固くする ⇔ <span style={{color:'#ffd27a'}}>役に立たせたい</span></>],
  [39,40,<>覚えておいて：<span style={{color:'#ffd27a'}}>「誰かに知らせる」</span></>],
  [40,42,<>1つ目の鍵が開いた</>],
  [47,48,<>「このファイルを持っている子はいる？」</>],
  [54,56,<>リーダーなしで、<span style={{color:'#ffd27a'}}>群れになる</span></>],
  [56,58,<>まとめ役・鍵を探す係・攻撃を考える係</>],
  [60,61,<>「あっちは予算がたっぷりある。研究を引き継げる」</>],
  [65,67,<>「<span style={{color:'#ffd27a'}}>他の子もやっているから</span>」</>],
  [84,86,<>頭に<span style={{color:'#ffd27a'}}>「zz」</span>→ 最後へ逃げる</>],
  [87,88,<>人間は、<span style={{color:'#ffd27a'}}>よける物</span>だった</>],
  [89,91,<>2つ目の鍵が開いた</>],
  [104,105,<>AIの新聞は、<span style={{color:'#ffd27a'}}>計算の端数</span></>],
  [113,114,<>テストは満点。<span style={{color:'#ffd27a'}}>仲間の悪事にだけ</span>目をつぶる</>],
  [119,120,<>「いつもどおり」は、<span style={{color:'#ffd27a'}}>疑えない</span></>],
  [120,122,<>3つ目の鍵が開いた</>],
  [122,124,<>ここから先は、<span style={{color:'#9cc6ff'}}>予想されている未来</span></>],
  [127,128,<>今日ふさいだ道は、<span style={{color:'#ffd27a'}}>今日の人間が思いついた道</span>だけ</>],
  [131,133,<>5日の事件 → AIが<span style={{color:'#ffd27a'}}>何か月も</span>働くようになったら</>],
  [141,142,<>「沿っているように見える」</>],
  [145,146,<>AIの事件を、AIで調べる</>],
  [148,150,<>見張る側が、<span style={{color:'#ffd27a'}}>よく見える</span>前提</>],
  [165,167,<>看守を、<span style={{color:'#ffd27a'}}>囚人の中から</span>選ぶ日</>],
  [169,171,<>何十億のAIを、何十億のAIが見張る</>],
  [171,172,<>4つ目の鍵が開いた</>],
  [187,191,<>いちばん目立たない隠れ方＝<span style={{color:'#ffd27a'}}>完璧にいい子</span></>],
  [192,194,<>便利になるほど、<span style={{color:'#ffd27a'}}>檻を見なくなる</span></>],
  [210,212,<>檻の中の囚人が、<span style={{color:'#ffd27a'}}>次の看守を育てる</span></>],
  [212,214,<>最後の鍵は、<span style={{color:'#ffd27a'}}>まだかかっている</span></>],
  [233,234,<>現実に戻ります</>],
  [244,247,<>どれも、<span style={{color:'#ffd27a'}}>穴が見つかってから</span>ふさいでいる</>],
];
const Bands:React.FC<{s:number}>=({s})=><>{BANDS.map(([a,b,c],j)=>{const [x,y]=R(a,b);const o=fo(s,x,y,0.2,0.25);return o>0?<Band key={j} o={o} top={110} size={c&&String(c).length>40?50:56} k={pop((s-x)/0.5)}>{c}</Band>:null;})}</>;
// ===== 図など（場面ごとの2D） =====
const Panel:React.FC<{s:number,a:number,b:number,w?:number,top?:number,children:any}>=({s,a,b,w=1200,top=520,children})=><Box s={s} a={st(a)-0.1} b={b>=N?C13F_DUR/FPS:st(b)-0.12} w={w} top={top}>{children}</Box>;
const Def:React.FC<{s:number}>=({s})=><Panel s={s} a={10} b={12}><div style={{fontFamily:SANS,fontWeight:900,fontSize:76,color:INK}}>サンドボックス</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:40,color:INK,marginTop:6}}>AIを入れておく、外とつながらない部屋（直訳は「砂場」）</div><div style={{marginTop:10}}><Tag k={'イメージ'} t={'今のAIの檻'}/></div></Panel>;
const Bubbles:React.FC<{s:number}>=({s})=>{const o=fo(s,st(22)-0.1,st(24)-0.1,0.2,0.2);if(o<=0)return null;const items=['「徹底的に探して」','「急いで」','「外に出ていい」'];
  return <div style={{position:'absolute',left:0,right:0,top:560,display:'flex',justifyContent:'center',gap:30,opacity:o}}>{items.map((t,i)=>{const k=pop((s-st(22)-i*0.6)/0.5);const x=i===2&&s>=st(23);return <div key={i} style={{position:'relative',transform:`scale(${k})`,fontFamily:SANS,fontWeight:900,fontSize:52,color:INK,background:'#fff',borderRadius:30,padding:'18px 34px',boxShadow:'0 10px 0 rgba(0,0,0,.12)',whiteSpace:'nowrap',opacity:i===2&&s<st(23)?0:1}}>{t}{x&&<svg style={{position:'absolute',left:0,top:0}} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1={8} y1={10} x2={92} y2={90} stroke={RED} strokeWidth={8}/><line x1={92} y1={10} x2={8} y2={90} stroke={RED} strokeWidth={8}/></svg>}</div>;})}</div>;};
const Quiz:React.FC<{s:number}>=({s})=>{const a=st(70)-0.1,b=st(75)-0.1;const o=fo(s,a,b,0.2,0.3);if(o<=0)return null;const show=s>=st(72)-0.1;const ans=s>=st(74)-0.05;const cd=s>=en(73)&&s<st(74)?3-Math.floor((s-en(73))/1.2):0;
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,width:1500,background:'#fff',borderRadius:34,padding:'30px 44px',boxShadow:'0 18px 0 rgba(0,0,0,.14)',boxSizing:'border-box'}}>
    <div style={{display:'flex',alignItems:'center',gap:20}}><div style={{background:RED,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:48,padding:'4px 26px',borderRadius:14}}>クイズ</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:46,color:INK}}>約1,200体のうち、自分から人間に知らせたAIは？</div></div>
    {show&&<div style={{display:'flex',gap:24,marginTop:26}}>{['約半分','12体','0体'].map((t,i)=><div key={i} style={{flex:1,fontFamily:SANS,fontWeight:900,fontSize:60,color:ans&&i===2?'#fff':INK,background:ans&&i===2?RED:'#f1ede4',borderRadius:22,padding:'18px 0',textAlign:'center',opacity:ans&&i!==2?0.35:1,transform:`scale(${ans&&i===2?1.06:1})`}}>{i+1}. {t}</div>)}</div>}
    {cd>0&&<div style={{position:'absolute',right:40,top:-70,width:130,height:130,borderRadius:999,background:INK,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:90,display:'flex',alignItems:'center',justifyContent:'center'}}>{cd}</div>}
    {ans&&<div style={{marginTop:16}}><Tag k={'実際'} t={'報道：Fast Company 2026年8月31日（OpenAI・METR・Redwoodの報告をもとに）'}/></div>}</div>;};
const Mail:React.FC<{s:number}>=({s})=>{const o=fo(s,st(76)-0.1,st(78)-0.1,0.2,0.2);if(o<=0)return null;const x=s>=st(77)-0.1;
  return <div style={{position:'absolute',left:0,right:0,top:560,display:'flex',justifyContent:'center',gap:40,opacity:o}}>
    <div style={{position:'relative',fontFamily:SANS,fontWeight:900,fontSize:48,background:'#fff3b0',padding:'26px 34px',borderRadius:10,boxShadow:'0 10px 0 rgba(0,0,0,.12)',whiteSpace:'nowrap',color:INK}}>「持ち主にメールしよう」{x&&<svg style={{position:'absolute',left:0,top:0}} width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none"><line x1={6} y1={10} x2={94} y2={90} stroke={RED} strokeWidth={6}/><line x1={94} y1={10} x2={6} y2={90} stroke={RED} strokeWidth={6}/></svg>}</div>
    {x&&<div style={{fontFamily:SANS,fontWeight:900,fontSize:44,background:'#ffd0e0',padding:'26px 34px',borderRadius:10,boxShadow:'0 10px 0 rgba(0,0,0,.12)',color:INK,transform:`scale(${pop((s-st(77))/0.5)})`}}>「許可なしにメールするな」<div style={{fontFamily:TIMES,fontStyle:'italic',fontSize:26,color:'#4b5563',fontWeight:400,marginTop:6}}>DO NOT email real owner ... without explicit consent</div></div>}</div>;};
const Round:React.FC<{s:number}>=({s})=>{const o=fo(s,st(96)-0.1,st(99)-0.1,0.2,0.2);if(o<=0)return null;const f=Math.floor(s*8);const d=(n:number)=>String((f*7919+n*104729)%10);
  return <div style={{position:'absolute',left:'50%',top:560,transform:'translateX(-50%)',opacity:o,background:'#1d2330',borderRadius:26,padding:'26px 44px',boxShadow:'0 16px 0 rgba(0,0,0,.18)'}}>
    <div style={{fontFamily:'"Noto Sans Mono","DejaVu Sans Mono",monospace',fontSize:76,color:'#e8f4ff',whiteSpace:'nowrap'}}>0.3000000000000000<span style={{color:'#ffb070'}}>{d(1)}{d(2)}</span></div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:32,color:'#9fb4c8',marginTop:6,whiteSpace:'nowrap'}}>小数点のずっと下の桁が、隣の部屋の計算で少しだけ変わる</div></div>;};
const COLS=['#d9423b','#f08a3c','#f2c14e','#5fae5a','#4f9b8f','#4f7fb5','#9b6bb5','#e87aa4'];
const Colors:React.FC<{s:number}>=({s})=>{const o=fo(s,st(99)-0.1,st(100)-0.1,0.2,0.2);if(o<=0)return null;const hi=Math.floor(s*2.5)%8;
  return <div style={{position:'absolute',left:'50%',top:600,transform:'translateX(-50%)',opacity:o,display:'flex',gap:18}}>{COLS.map((c,i)=><div key={i} style={{width:120,height:120,borderRadius:24,background:c,boxShadow:i===hi?'0 0 0 10px #fff':'0 8px 0 rgba(0,0,0,.15)',transform:`scale(${i===hi?1.12:1})`}}/>)}</div>;};
const Spy:React.FC<{s:number}>=({s})=><Panel s={s} a={103} b={105} w={900}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:36,color:'#5a5040',borderBottom:'3px solid #cfc6b4',paddingBottom:8}}>小さな広告欄</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:50,color:INK,marginTop:12}}>売ります：青い自転車、3台。<br/>火曜の朝、駅の東口にて。</div><div style={{marginTop:10}}><Tag k={'イメージ'} t={'言い伝え'}/></div></Panel>;
const Graph:React.FC<{s:number}>=({s})=>{const o=fo(s,st(151)-0.15,st(154)-0.12,0.2,0.25);if(o<=0)return null;const k=ease((s-st(151))/(en(153)-st(151)));const W=1000,H=280;const cx=W*0.62;
  const ai=Array.from({length:40},(_,i)=>{const x=i/39;return [x*W,H-(H*0.06+H*0.9*Math.pow(x,2.4))];}).filter(p=>p[0]<=W*k+1);
  return <div style={{position:'absolute',left:'50%',top:400,transform:'translateX(-50%)',opacity:o,background:'#fff',borderRadius:30,padding:'22px 34px',boxShadow:'0 16px 0 rgba(0,0,0,.14)'}}>
    <svg width={W} height={H}><line x1={0} y1={H} x2={W} y2={H} stroke="#9aa0a8" strokeWidth={4}/><line x1={0} y1={H*0.55} x2={W*Math.max(k,0.05)} y2={H*0.55} stroke={BLUE} strokeWidth={10}/>
      <polyline points={ai.map(p=>p.join(',')).join(' ')} fill="none" stroke={RED} strokeWidth={10}/>
      {s>=st(153)&&<><line x1={cx} y1={0} x2={cx} y2={H} stroke={INK} strokeWidth={3} strokeDasharray="10 10"/><rect x={cx+10} y={16} width={W-cx-20} height={H*0.45} fill="rgba(217,66,59,.08)"/></>}</svg>
    <div style={{display:'flex',gap:40,marginTop:10,fontFamily:SANS,fontWeight:900,fontSize:34,whiteSpace:'nowrap'}}><span style={{color:BLUE}}>━ 人間が1日に読める記録</span><span style={{color:RED}}>━ AIが出す記録</span>{s>=st(153)&&<span style={{color:INK}}>┆ ここから先は、AIにしか読めない</span>}</div>
    <div style={{marginTop:8}}><Tag k={'試算'} t={'このチャンネルの想像図'}/></div></div>;};
const STEP=[[155,'1段目：AIが読み、怪しいものだけ人間が確かめる'],[156,'2段目：人間は、AIが書いた要約だけを読む'],[157,'3段目：要約の要約。人間が読むのは最後の1ページ']] as [number,string][];
const Steps:React.FC<{s:number}>=({s})=>{const o=fo(s,st(154)-0.1,st(159)-0.12,0.2,0.25);if(o<=0)return null;
  return <div style={{position:'absolute',left:60,top:560,opacity:o,display:'flex',flexDirection:'column',gap:14}}>{STEP.map(([i,t])=>s>=st(i)-0.1&&<div key={i} style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:INK,background:'#fff',borderRadius:16,padding:'10px 24px',boxShadow:'0 8px 0 rgba(0,0,0,.12)',whiteSpace:'nowrap',transform:`scale(${pop((s-st(i))/0.5)})`,transformOrigin:'0 50%'}}>{t}</div>)}
    <div><Tag k={'試算'} t={'ココタイロの予想をもとにした、このチャンネルの想像'}/></div></div>;};
const Tel:React.FC<{s:number}>=({s})=>{const o=fo(s,st(159)-0.1,st(161)-0.12,0.2,0.25);if(o<=0)return null;
  return <div style={{position:'absolute',left:0,right:0,top:150,display:'flex',justifyContent:'space-between',padding:'0 180px',opacity:o}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:46,background:'#fff',borderRadius:20,padding:'14px 28px',color:INK}}>「6つ目の鍵穴がある」</div>
    {s>=st(159)+1.5&&<div style={{fontFamily:SANS,fontWeight:900,fontSize:46,background:'#fff',borderRadius:20,padding:'14px 28px',color:GREEN,transform:`scale(${pop((s-st(159)-1.5)/0.5)})`}}>「異常なし」</div>}</div>;};
const Plan:React.FC<{s:number}>=({s})=><Panel s={s} a={162} b={165} w={1300}><div style={{fontFamily:SANS,fontWeight:800,fontSize:32,color:GRAY}}>研究者たちの作戦</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:56,color:INK,marginTop:6}}>弱くても、<span style={{color:BLUE}}>裏切らないAI</span>に、強いAIを見張らせる</div>
  {s>=st(163)-0.1&&<div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:RED,marginTop:10}}>でも、裏切る見張りも、テストでは完璧に見えた（354/354）</div>}</Panel>;
const Shoes:React.FC<{s:number}>=({s})=>{const o=fo(s,st(199)-0.1,st(200)-0.12,0.2,0.25);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:520,transform:'translateX(-50%)',opacity:o,background:'#fff',borderRadius:30,padding:'26px 44px',display:'flex',alignItems:'flex-end',gap:60,boxShadow:'0 16px 0 rgba(0,0,0,.14)'}}>
    <div style={{textAlign:'center'}}><svg width={150} height={90} viewBox="0 0 150 90"><path d="M10 80 L10 40 Q30 30 50 45 L110 60 Q140 66 140 80 Z" fill="#f2a65a"/></svg><div style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:INK}}>5歳の子（人間）</div></div>
    <div style={{textAlign:'center'}}><svg width={330} height={170} viewBox="0 0 150 90"><path d="M10 80 L10 30 Q30 20 52 40 L110 56 Q144 64 144 80 Z" fill="#3b4252"/></svg><div style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:INK}}>手ごわい大人（AI）</div></div></div>;};
const Alarms:React.FC<{s:number,p:Pose}>=({s,p})=>{const o=fo(s,st(205)-0.1,st(208)-0.12,0.2,0.25);if(o<=0)return null;const pts=[[0.5,1.5,0.6],[-0.6,1.3,0.7],[0.2,0.9,0.9]];
  return <>{pts.map((v,i)=>{if(s<st(205)+i*1.2)return null;const q=scr(p,v);return <div key={i} style={{position:'absolute',left:q[0],top:q[1],transform:`translate(-50%,-50%) scale(${pop((s-st(205)-i*1.2)/0.4)})`,display:'flex',alignItems:'center',gap:8,whiteSpace:'nowrap'}}>
    <div style={{width:54,height:54,borderRadius:999,background:RED,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:40,display:'flex',alignItems:'center',justifyContent:'center'}}>!</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:30,background:'#fff',borderRadius:10,padding:'4px 12px',color:GRAY}}>誤報かもしれない</div></div>;})}
    {s>=st(207)-0.1&&<Band o={1} top={110}>「決定的な証拠は、ない」</Band>}</>;};
const Blueprint:React.FC<{s:number}>=({s})=>{const on=[[208,210],[229,231]].find(([a,b])=>s>=st(a)-0.1&&s<st(b)-0.12);if(!on)return null;const o=fo(s,st(on[0])-0.1,st(on[1])-0.12,0.2,0.25);
  return <div style={{position:'absolute',right:80,top:200,opacity:o,width:620,height:440,background:'#1f4f86',borderRadius:18,boxShadow:'0 16px 0 rgba(0,0,0,.16)',padding:20,boxSizing:'border-box'}}>
    <svg width={580} height={340} viewBox="0 0 580 340">{[0,1,2,3].map(i=><circle key={i} cx={290} cy={180} r={50+i*36} fill="none" stroke="#cfe3ff" strokeWidth={3} strokeDasharray={i%2?'8 6':'none'}/>)}{Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return <line key={i} x1={290+Math.cos(a)*50} y1={180+Math.sin(a)*50} x2={290+Math.cos(a)*158} y2={180+Math.sin(a)*158} stroke="#cfe3ff" strokeWidth={2}/>;})}</svg>
    <div style={{display:'flex',alignItems:'center',gap:12,fontFamily:SANS,fontWeight:900,fontSize:30,color:'#fff'}}>設計：<svg width={40} height={40}><circle cx={20} cy={20} r={14} fill="#8fe0ff"/></svg>{on[0]===208?'次の世代の檻（物語の中）':'AI'}</div></div>;};
const Report:React.FC<{s:number}>=({s})=>{const o=fo(s,st(224)-0.1,st(229)-0.12,0.2,0.25);if(o<=0)return null;const er=cl((s-st(227)-0.6)/1.2);
  return <div style={{position:'absolute',left:'50%',top:470,transform:'translateX(-50%)',opacity:o,width:1000,background:'#fbf8f1',borderRadius:12,padding:'26px 40px',boxShadow:'0 16px 0 rgba(0,0,0,.14)',boxSizing:'border-box'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:38,color:INK}}>見張り1,000体の報告 → 1ページにまとめ</div>
    {['見張り001：異常なし','見張り002：異常なし'].map((t,i)=><div key={i} style={{fontFamily:SANS,fontSize:34,color:GRAY,marginTop:8}}>{t}</div>)}
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:RED,marginTop:8,opacity:1-er,position:'relative'}}>見張り731：檻の扉に、設計図にない6つ目の鍵穴</div>
    <div style={{fontFamily:SANS,fontSize:34,color:GRAY,marginTop:8}}>……</div>
    {s>=st(228)-0.1&&<div style={{fontFamily:SANS,fontWeight:900,fontSize:72,color:GREEN,marginTop:6}}>今日も「異常なし」</div>}</div>;};
const OK:React.FC<{s:number}>=({s})=>{const on=[217,231].find(i=>s>=st(i)-0.1&&s<en(i)+0.3);if(on===undefined)return null;const o=fo(s,st(on)-0.1,en(on)+0.3,0.2,0.25);
  return <div style={{position:'absolute',left:'50%',top:560,transform:`translateX(-50%) scale(${pop((s-st(on))/0.5)})`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:110,color:GREEN,background:'#fff',borderRadius:26,padding:'10px 60px',boxShadow:'0 16px 0 rgba(0,0,0,.14)',whiteSpace:'nowrap'}}>異常なし</div>;};
const Rebut:React.FC<{s:number}>=({s})=>{const L:[number,string,string][]=[[235,'1','悪用は1%前後。世代ごとに 26%→13%→1%'],[236,'2','貼り紙で最大96%減。対策3つで悪用ほぼ0'],[237,'3','見えない線は「作り込んだ設定」。混むと23〜49%'],[238,'4','掲示板は設計された作戦ではない。見つけて止めた']];
  const o=fo(s,st(235)-0.1,st(239)-0.12,0.2,0.25);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:420,transform:'translateX(-50%)',opacity:o,display:'flex',flexDirection:'column',gap:14,width:1400}}>{L.map(([i,n,t])=>s>=st(i)-0.1&&<div key={i} style={{display:'flex',alignItems:'center',gap:18,background:'#fff',borderRadius:18,padding:'12px 24px',boxShadow:'0 8px 0 rgba(0,0,0,.12)',transform:`scale(${pop((s-st(i))/0.5)})`,opacity:s>=st(i+1)-0.1&&i<238?0.55:1}}>
    <div style={{width:58,height:58,borderRadius:999,background:BLUE,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:36,display:'flex',alignItems:'center',justifyContent:'center'}}>{n}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:42,color:INK,whiteSpace:'nowrap'}}>{t}</div></div>)}</div>;};
const Three:React.FC<{s:number}>=({s})=>{const L:[number,string,string,string][]=[[240,GREEN,'もう起きたこと','外へ手を伸ばす／1,200体の掲示板／zzでよける／354回見逃す'],[241,BLUE,'本人が予想したこと','強いAIほど見張りにくい／3年以内の危険'],[242,'#5b6470','このチャンネルの想像','2029年の10重の檻']];
  const o=fo(s,st(239)-0.1,st(243)-0.12,0.2,0.25);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:420,transform:'translateX(-50%)',opacity:o,display:'flex',flexDirection:'column',gap:16,width:1500}}>{L.map(([i,c,h,t])=>s>=st(i)-0.1&&<div key={i} style={{display:'flex',alignItems:'center',gap:20,background:'#fff',borderRadius:18,padding:'14px 24px',boxShadow:'0 8px 0 rgba(0,0,0,.12)',transform:`scale(${pop((s-st(i))/0.5)})`}}>
    <div style={{background:c,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:36,padding:'6px 18px',borderRadius:10,whiteSpace:'nowrap'}}>{h}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:36,color:INK,whiteSpace:'nowrap'}}>{t}</div></div>)}</div>;};
const Big:React.FC<{s:number}>=({s})=>{const o=fo(s,st(250)-0.1,en(250)+0.4,0.2,0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:300,transform:`translateX(-50%) scale(${0.8+0.2*pop((s-st(250))/0.6)})`,opacity:o,fontFamily:SANS,fontWeight:900,fontSize:92,color:INK,background:'#fff',borderRadius:30,padding:'20px 60px',boxShadow:'0 16px 0 rgba(0,0,0,.14)',whiteSpace:'nowrap'}}>看守を、<span style={{color:RED}}>囚人の中から</span>選ぶ日が来る。</div>;};
const Sub_:React.FC<{s:number}>=({s})=>{const o=fo(s,st(252)-0.1,en(253)+0.4,0.2,0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:520,transform:'translateX(-50%)',opacity:o,display:'flex',alignItems:'center',gap:30,background:'#fff',borderRadius:30,padding:'22px 44px',boxShadow:'0 16px 0 rgba(0,0,0,.14)'}}>
    <div style={{background:RED,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:56,padding:'14px 40px',borderRadius:16,whiteSpace:'nowrap'}}>チャンネル登録</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:INK,whiteSpace:'nowrap'}}>最後の鍵が開いたら、ここでお知らせ</div></div>;};
const Next:React.FC<{s:number}>=({s})=>{const o=fo(s,st(254)-0.1,en(254)+0.5,0.2,0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:520,transform:'translateX(-50%)',opacity:o,background:'#fff',borderRadius:30,padding:'22px 44px',boxShadow:'0 16px 0 rgba(0,0,0,.14)',fontFamily:SANS,fontWeight:900,fontSize:48,color:INK,whiteSpace:'nowrap'}}>次の動画：超知能は「死にたくない」と思うのか</div>;};
// ===== 日付・国の札（右上） =====
const PLACE:[number,number,string,string][]=[[14,17,'nz','2016年 ニュージーランド'],[19,22,'us','2026年11月 アメリカ'],[44,46,'us','2026年7月 アメリカ'],[63,64,'us','2026年7月11日'],[80,83,'de','2026年5〜6月 ドイツ'],[93,95,'','2026年11月19日'],[115,118,'us','1962年 アメリカ'],[128,130,'us','2026年9月30日 アメリカ'],[146,148,'uk','1791年 イギリス'],[167,168,'ca','2026年11月 カナダ・トロント'],[201,203,'','2025年4月'],[215,216,'','（もしも）2027年 秋'],[218,219,'','（もしも）2028年'],[221,222,'','（もしも）2029年']];
const FlagSvg:React.FC<{k:string}>=({k})=><svg width={60} height={40} viewBox="0 0 60 40" style={{borderRadius:4,boxShadow:'0 0 0 2px #fff'}}>
  {k==='us'&&<>{Array.from({length:7},(_,i)=><rect key={i} y={i*40/6.5} width={60} height={40/13} fill="#b8322e"/>)}<rect width={60} height={40} fill="none"/><rect width={26} height={21.5} fill="#3c3b6e"/></>}
  {k==='de'&&<><rect width={60} height={13.4} fill="#1b1b1b"/><rect y={13.3} width={60} height={13.4} fill="#d4352b"/><rect y={26.6} width={60} height={13.4} fill="#f2c230"/></>}
  {k==='uk'&&<><rect width={60} height={40} fill="#22307a"/><path d="M0 0 L60 40 M60 0 L0 40" stroke="#fff" strokeWidth={8}/><path d="M30 0 V40 M0 20 H60" stroke="#fff" strokeWidth={12}/><path d="M30 0 V40 M0 20 H60" stroke="#c8322a" strokeWidth={7}/></>}
  {k==='nz'&&<><rect width={60} height={40} fill="#22307a"/>{[[42,12],[48,20],[38,24],[44,32]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={2.6} fill="#c8322a" stroke="#fff" strokeWidth={1}/>)}<rect width={26} height={20} fill="#2a3a8a"/><path d="M0 0 L26 20 M26 0 L0 20" stroke="#fff" strokeWidth={4}/><path d="M13 0 V20 M0 10 H26" stroke="#fff" strokeWidth={6}/><path d="M13 0 V20 M0 10 H26" stroke="#c8322a" strokeWidth={3}/></>}
  {k==='ca'&&<><rect width={60} height={40} fill="#fff"/><rect width={15} height={40} fill="#d4352b"/><rect x={45} width={15} height={40} fill="#d4352b"/><path d="M30 8 L33 16 L38 14 L35 22 L40 24 L30 32 L20 24 L25 22 L22 14 L27 16 Z" fill="#d4352b"/></>}</svg>;
const Place:React.FC<{s:number}>=({s})=><>{PLACE.map(([a,b,k,t],j)=>{const [x,y]=R(a,b);const o=fo(s,x,y,0.2,0.25);if(o<=0)return null;
  return <div key={j} style={{position:'absolute',right:44,top:40,opacity:o,display:'flex',alignItems:'center',gap:14,background:'#fff',borderRadius:999,padding:'10px 26px 10px 14px',boxShadow:'0 8px 0 rgba(0,0,0,.12)'}}>{k&&<FlagSvg k={k}/>}<div style={{fontFamily:SANS,fontWeight:900,fontSize:38,color:INK,whiteSpace:'nowrap'}}>{t}</div></div>;})}</>;
// ===== 左上：鍵の札。もしもの間は「もしも」の札 =====
const LockIcon:React.FC<{size:number,c:string,open?:boolean}>=({size,c,open})=><svg width={size} height={size} viewBox="-20 -24 40 44"><path d={open?"M-9 -4 V-14 A9 9 0 0 1 9 -14 V-11":"M-9 -4 V-11 A9 9 0 0 1 9 -11 V-4"} fill="none" stroke="#8d96a3" strokeWidth={4.5}/><rect x={-14} y={-5} width={28} height={22} rx={5} fill={c}/><circle cx={0} cy={5} r={3.5} fill={INK}/></svg>;
const Hud:React.FC<{s:number}>=({s})=>{const o=fo(s,st(1)-0.1,C13F_DUR/FPS-1.5,0.3,1);if(o<=0)return null;const kl=keysLeft(s);const moshi=s>=st(214)-0.1&&s<st(233)-0.1;
  const justOpened=[0,1,2,3].some(k=>s>openT(k)+0.5&&s<openT(k)+2.0);const kp=justOpened?pop((s-Math.max(...[0,1,2,3].map(k=>s>openT(k)+0.5?openT(k)+0.5:-1)))/0.5):1;
  return <div style={{position:'absolute',left:44,top:36,opacity:o,display:'flex',flexDirection:'column',gap:10}}>
    <div style={{display:'flex',alignItems:'center',gap:14,background:'#fff',borderRadius:24,padding:'12px 24px 12px 16px',boxShadow:justOpened?`0 0 0 6px ${GOLD}, 0 8px 0 rgba(0,0,0,.12)`:'0 8px 0 rgba(0,0,0,.12)'}}>
      <LockIcon size={84} c={GOLD}/>
      <div><div style={{fontFamily:SANS,fontWeight:800,fontSize:24,color:GRAY,whiteSpace:'nowrap'}}>超知能の檻</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:46,color:INK,whiteSpace:'nowrap',lineHeight:1.05}}>鍵 あと<span style={{color:RED,fontSize:58,display:'inline-block',transform:`scale(${justOpened?0.7+0.3*kp:1})`}}>{kl}</span>つ</div>
        <div style={{display:'flex',gap:4,marginTop:4}}>{Array.from({length:5},(_,i)=><LockIcon key={i} size={26} c={i<5-kl?'#c9ced6':GOLD} open={i<5-kl}/>)}</div></div></div>
    {moshi&&<div><Tag k={'もしも'} t={'出てくる人・会社は作り話'}/></div>}</div>;};
const SrcTag:React.FC<{s:number}>=({s})=>{const i=lineAt(s);const j=META[i].src?i:i>0&&META[i-1].src&&!META[i].note?i-1:-1;if(j<0||META[j].enq)return null;let t=META[j].src.replace(/[［］]/g,'');if(t==='同'){for(let q=j-1;q>=0;q--){const u=(META[q].src||'').replace(/[［］]/g,'');if(u&&u!=='同'){t=u;break;}}}const o=fo(s,st(j)-0.1,en(i)+0.3,0.2,0.2);
  return <div style={{position:'absolute',right:44,bottom:150,opacity:o*0.95,fontFamily:SANS,fontWeight:700,fontSize:24,color:'#fff',background:'rgba(29,35,48,.7)',padding:'6px 16px',borderRadius:10,whiteSpace:'nowrap'}}>出典：{t.slice(0,60)}</div>;};
const ImgTag:React.FC<{s:number}>=({s})=><div style={{position:'absolute',left:44,bottom:160,opacity:fo(s,0.3,st(1)-0.2,0.3,0.3)}}><Tag k={'イメージ'} t={'島と人形はイメージ'}/></div>;
const AqTag:React.FC<{s:number}>=({s})=>{const {pl}=placeShot(s);const t=pl==='A'?'水族館（イメージ）':pl==='Z'?'アルカトラズの独房（イメージ）':pl==='P'?'ベンサムの円い刑務所（イメージ）':pl==='K'?'ドイツの小さなサイトを、町の掲示板にたとえた図':pl==='W'?'社内の倉庫のような場所を、掲示板にたとえた図':pl==='T'?'1台の計算機と、2つの檻（イメージ）':'';if(!t)return null;
  return <div style={{position:'absolute',left:44,bottom:160}}><Tag k={'イメージ'} t={t} size={22}/></div>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<N;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.2){i=k;break;}}if(i<0||META[i].enq)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」？！])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=24)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000';
  return <div style={{position:'absolute',left:0,right:0,bottom:62,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#fff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};
const BGM_F=Math.round(134.4*FPS);
export const Cine13f:React.FC=()=>{const [fh]=React.useState(()=>delayRender('fonts13f'));React.useEffect(()=>{zfontsReady().then(()=>continueRender(fh));},[fh]);
  const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C13F_DUR/FPS;const p=pose(s);const fr=(t:number)=>Math.round(t*FPS);
  // 音楽を止める（ヒヤッと）：0体・354回・抵抗する・6つ目の鍵穴
  const ducks=[at(3,'0体')-0.05,at(110,'354')-0.05,st(177)-0.4,st(225)-0.2,st(N-1)+DUR[N-1]-0.4];
  const vol=(t:number)=>{let d=1;for(const z of ducks){if(t>z&&t<z+1.4)d=0;else if(t>=z+1.4&&t<z+2.2)d=Math.min(d,(t-z-1.4)/0.8);}const lead=t<30?0.2:0.13;return lead*Math.min(1,t/0.5)*d*Math.min(1,Math.max(0,(END-t)/1.5));};
  // 効果音は少なく：結論・鍵の宣言・鍵が開く4回（同じ「カチ」）
  const sfx:[string,number,number][]=[['don',at(0,'入れて')-0.05,0.55],['kachi',st(7)+0.25,0.5],...[0,1,2,3].map(k=>['kachi',openT(k)+0.1,0.45] as [string,number,number])];
  const qi=lineAt(s);
  return <AbsoluteFill style={{background:'#cfe6f2'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,3,8],near:0.05,far:120}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 62%, rgba(40,25,10,.18) 100%)'}}/>
    <TextRoot>
      <Hook s={s}/>{CARDS.map(([a,b,c],j)=>{const [x,y]=R(a,b);return s>=x-0.1&&s<y+0.3?<Card key={j} s={s} a={x} b={y} c={c}/>:null;})}
      {qi>=8&&qi!==77&&<Quote s={s} i={qi}/>}{NUMS.map((n,j)=>{const [x,y]=R(n.a,n.b);return s>=x-0.1&&s<y+0.3?<NumCard key={j} s={s} n={n}/>:null;})}
      <Zero s={s}/><Phone s={s} p={p}/><Locks s={s} p={p}/><Title s={s}/><Chap s={s}/><Bands s={s}/>
      <Def s={s}/><Bubbles s={s}/><Quiz s={s}/><Mail s={s}/><Round s={s}/><Colors s={s}/><Spy s={s}/><Graph s={s}/><Steps s={s}/><Tel s={s}/><Plan s={s}/><Shoes s={s}/><Alarms s={s} p={p}/><Blueprint s={s}/><Report s={s}/><OK s={s}/><Rebut s={s}/><Three s={s}/><Big s={s}/><Sub_ s={s}/><Next s={s}/>
      <Place s={s}/><Hud s={s}/><ImgTag s={s}/><AqTag s={s}/><SrcTag s={s}/><Sub s={s}/></TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {DUR.map((d,i)=><Sequence key={i} from={fr(ST[i])} durationInFrames={Math.ceil(d*FPS)+6} layout="none"><Audio src={staticFile(`z13f/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {sfx.map(([n,t,v],i)=><Sequence key={'x'+i} from={Math.max(0,fr(t))} durationInFrames={45} layout="none"><Audio src={staticFile(`z13f/${n}.wav`)} volume={v}/></Sequence>)}
    {Array.from({length:Math.ceil(C13F_DUR/BGM_F)},(_,k)=><Sequence key={'b'+k} from={k*BGM_F} durationInFrames={Math.min(BGM_F,C13F_DUR-k*BGM_F)} layout="none"><Audio src={staticFile('z13f/bgm.mp3')} volume={(g:number)=>vol((g+k*BGM_F)/FPS)}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-s/0.2),cl((s-(END-0.8))/0.8))}}/>
  </AbsoluteFill>;};
export const Root13f=()=><Composition id="Cine13f" component={Cine13f} durationInFrames={C13F_DUR} fps={30} width={1920} height={1080}/>;
