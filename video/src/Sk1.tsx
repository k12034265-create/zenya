// 速報パターン 1本目：冒頭1分試作（Anthropicが次のAIの学習を延期）
import React from 'react';
import {AbsoluteFill,Sequence,Audio,OffthreadVideo,staticFile,useCurrentFrame,interpolate,Easing} from 'remotion';
import {frames,rnd,SERIF,SANS,ease} from './Pilot';

export const GAP=6, TAIL=45;
export const RED='#e5262f', GOLD='#ffd23a', INK='#0b1020';
export const SRC_ESSAY='出典：ダリオ・アモデイ「We Must Pace the Frontier, Part 2」（2026年11月）';

type S={t:string;v:number;src?:string};
// t＝字幕、v＝音声の長さ（秒）
export const SK1:S[]=[
 {t:'速報です。AIの会社が、自分たちの次のAIづくりに、ブレーキをかけました。',v:6.67},
 {t:'11月30日。Claudeを作るアメリカの会社、Anthropicが発表しました。',v:6.93},
 {t:'次のAIの学習を、少なくとも6週間、遅らせる。',v:4.90},
 {t:'11月に始める予定だった学習は、早くても、来年1月にずれ込みます。',v:6.44},
 {t:'きっかけは、事故ではありません。先に守りを固めるための、予防だといいます。',v:6.43},
 {t:'社内のシステムでは、すでに1万8000件を超える問題を見つけて、直しました。',v:6.31},
 {t:'そして、もう1つ。',v:2.32},
 {t:'新しく生まれた最強のAIには、14日間、次のAIづくりを手伝わせない。',v:6.23},
 {t:'AIが、AIを作る。そのスピードに、作っている会社自身が、上限を付けたのです。',v:7.04},
 {t:'たった6週間、と思ったでしょうか。',v:3.11},
 {t:'でも、アメリカのトップ企業どうしの差は、ふだん数か月しかありません。',v:5.55},
 {t:'6週間は、マラソンの先頭集団で、自分から立ち止まるのと同じです。',v:5.77},
 {t:'いったい彼らは、何を見たのか。',v:3.05},
 {t:'この速報を、ここから読み解いていきます。',v:3.55},
];
const D=(i:number)=>frames(SK1[i-1].v)+GAP;
export const durSk1=()=>SK1.reduce((a,_,k)=>a+D(k+1),0)+TAIL;

const sh='0 0 6px #000,0 0 6px #000,0 0 14px #000,3px 3px 0 #000,-3px 3px 0 #000,3px -3px 0 #000,-3px -3px 0 #000';
const br2=(t:string)=>{if(t.length<=25)return [t];const mid=t.length/2;let best=-1,bs=1e9;for(let i=5;i<t.length-5;i++){const a=t[i-1],b=t[i];if('、。？！」』）ぁぃぅぇぉっゃゅょー'.includes(b))continue;let pen=3;if('、。？！」'.includes(a))pen=0;else if('はがをにでともへ'.includes(a)&&!/[ぁ-ん]/.test(b))pen=1;else if(/[ぁ-ん]/.test(a)&&/[一-龠ァ-ヶA-Za-z0-9]/.test(b))pen=1.6;const sc=Math.abs(i-mid)+pen*4;if(sc<bs){bs=sc;best=i;}}return [t.slice(0,best),t.slice(best)];};
export const Sub:React.FC<{text:string}>=({text})=>{const lines=br2(text);
  return <div style={{position:'absolute',left:0,right:0,bottom:96,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:Math.min(54,Math.floor(1700/Math.max(...lines.map(l=>l.length)))),lineHeight:1.38,color:'#fff',textShadow:sh,letterSpacing:2,whiteSpace:'nowrap',zIndex:20}}>{lines.map((l,i)=><div key={i}>{l}</div>)}</div>;};

// ── 番組の枠（ずっと出ている） ──
const TICK='速報　Anthropic、次のAIの学習を「少なくとも6週間」延期　／　新しい最強AIは14日間、次のAI開発に使わない　／　アモデイCEO、議会に「60〜90日の待ち期間」を要求　／　';
export const Chrome:React.FC=()=>{const f=useCurrentFrame();const blink=0.75+0.25*Math.sin(f/6);
  return <AbsoluteFill style={{pointerEvents:'none',zIndex:30}}>
    <div style={{position:'absolute',left:48,top:38,display:'flex',alignItems:'stretch',fontFamily:SANS,fontWeight:900}}>
      <div style={{background:RED,color:'#fff',fontSize:34,letterSpacing:6,padding:'6px 18px 6px 22px',display:'flex',alignItems:'center',gap:12}}><span style={{width:14,height:14,borderRadius:7,background:'#fff',opacity:blink}}/>速報</div>
      <div style={{background:'rgba(8,12,26,.86)',color:'#fff',fontSize:24,letterSpacing:4,padding:'0 20px',display:'flex',alignItems:'center',borderTop:'2px solid rgba(255,255,255,.18)',borderBottom:'2px solid rgba(255,255,255,.18)'}}>AI NEWS</div></div>
    <div style={{position:'absolute',right:48,top:42,fontFamily:SANS,fontWeight:700,fontSize:24,letterSpacing:3,color:'rgba(235,240,250,.9)',textShadow:'0 0 8px #000'}}>2026.12.03　超知能の前夜</div>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:52,background:'rgba(6,9,20,.92)',borderTop:`3px solid ${RED}`,overflow:'hidden',display:'flex',alignItems:'center'}}>
      <div style={{position:'absolute',left:0,top:0,bottom:0,width:150,background:RED,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:24,letterSpacing:4,display:'flex',alignItems:'center',justifyContent:'center',zIndex:2}}>NEWS</div>
      <div style={{position:'absolute',left:170-((f*3.2)%2600),whiteSpace:'nowrap',fontFamily:SANS,fontWeight:700,fontSize:26,color:'#eef2fa',letterSpacing:2}}>{TICK+TICK+TICK}</div></div>
  </AbsoluteFill>;};

// ── 背景 ──
export const Studio:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 40%, #1b2a52 0%, #0a1024 60%, #04060f 100%)'}}>
  <AbsoluteFill style={{backgroundImage:'linear-gradient(rgba(120,160,255,.07) 1px, transparent 1px),linear-gradient(90deg, rgba(120,160,255,.07) 1px, transparent 1px)',backgroundSize:'80px 80px',backgroundPosition:`${-f*0.6}px ${-f*0.3}px`}}/>
  <AbsoluteFill style={{background:'linear-gradient(115deg, rgba(229,38,47,0) 40%, rgba(229,38,47,.10) 52%, rgba(229,38,47,0) 64%)',transform:`translateX(${((f*4)%2400)-1200}px)`}}/></AbsoluteFill>;};
export const Foot:React.FC<{src:string;dim?:number;blur?:number;from?:number}>=({src,dim=.55,blur=0,from=0})=>{const f=useCurrentFrame();
  return <AbsoluteFill><AbsoluteFill style={{transform:`scale(${1.06+f*0.0006})`,filter:blur?`blur(${blur}px)`:undefined}}><OffthreadVideo src={staticFile(src)} startFrom={from} muted style={{width:'100%',height:'100%',objectFit:'cover'}}/></AbsoluteFill>
    <AbsoluteFill style={{background:`rgba(4,7,18,${dim})`}}/></AbsoluteFill>;};

// ── 部品 ──
export const Panel:React.FC<{x:number;y:number;w:number;h:number;f:number;title?:string;src?:string;children:any;delay?:number}>=({x,y,w,h,f,title,src,children,delay=0})=>{const a=ease(f,delay,delay+12);
  return <div style={{position:'absolute',left:x,top:y,width:w,height:h,opacity:a,transform:`translateY(${(1-a)*30}px)`,background:'linear-gradient(180deg, rgba(14,22,46,.94), rgba(8,12,28,.94))',border:'2px solid rgba(150,180,255,.28)',borderRadius:14,boxShadow:'0 20px 60px rgba(0,0,0,.5)',overflow:'hidden'}}>
    {title&&<div style={{height:64,display:'flex',alignItems:'center',padding:'0 28px',borderBottom:'2px solid rgba(150,180,255,.18)',fontFamily:SANS,fontWeight:800,fontSize:30,color:'#e9eefb',letterSpacing:2}}><span style={{width:8,height:30,background:RED,marginRight:16}}/>{title}</div>}
    <div style={{position:'absolute',left:0,right:0,top:title?64:0,bottom:src?46:0}}>{children}</div>
    {src&&<div style={{position:'absolute',left:28,right:28,bottom:12,fontFamily:SANS,fontSize:20,color:'rgba(200,210,235,.75)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{src}</div>}
  </div>;};
export const USFlag:React.FC<{w:number}>=({w})=>{const h=w*0.526;return <svg width={w} height={h} viewBox="0 0 190 100" style={{display:'block',boxShadow:'0 4px 14px rgba(0,0,0,.5)'}}>
  {Array.from({length:13}).map((_,i)=><rect key={i} x={0} y={i*100/13} width={190} height={100/13} fill={i%2?'#fff':'#b22234'}/>)}
  <rect x={0} y={0} width={76} height={53.85} fill="#3c3b6e"/>
  {Array.from({length:9}).map((_,r)=>Array.from({length:r%2?5:6}).map((_,c)=><circle key={r+'-'+c} cx={(r%2?12.7:6.3)+c*12.7} cy={3+r*5.4} r={1.7} fill="#fff"/>))}</svg>;};
export const CountryTag:React.FC<{f:number}>=({f})=><div style={{position:'absolute',left:48,top:104,display:'flex',alignItems:'center',gap:14,opacity:ease(f,4,14),fontFamily:SANS,fontWeight:800,fontSize:28,color:'#fff',background:'rgba(8,12,26,.8)',padding:'8px 18px 8px 10px',borderRadius:8,zIndex:25}}><USFlag w={58}/>アメリカ</div>;
export const Lower:React.FC<{f:number;k:string;t:string}>=({f,k,t})=>{const a=ease(f,6,18);return <div style={{position:'absolute',left:120,top:770,display:'flex',transform:`translateX(${(1-a)*-60}px)`,opacity:a,fontFamily:SANS,fontWeight:900,zIndex:15}}>
  <div style={{background:RED,color:'#fff',fontSize:30,padding:'10px 18px',letterSpacing:3}}>{k}</div>
  <div style={{background:'#fff',color:INK,fontSize:40,padding:'6px 26px',letterSpacing:1}}>{t}</div></div>;};
export const Count:React.FC<{f:number;a:number;b:number;to:number;fmt?:(n:number)=>string}>=({f,a,b,to,fmt=(n)=>String(n)})=><>{fmt(Math.round(ease(f,a,b,0,to)))}</>;

// ── 各場面 ──
export const V:React.FC<{i:number}>=({i})=>{const f=useCurrentFrame();
  switch(i){
  case 1:{const fl=f<26;return <AbsoluteFill><Foot src="e6m/r3_data.mp4" dim={.62}/>
    {fl&&<AbsoluteFill style={{background:`rgba(229,38,47,${0.88-f*0.03})`,display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:300,color:'#fff',letterSpacing:40,transform:`scale(${1.25-ease(f,0,10)*0.25})`}}>速報</div></AbsoluteFill>}
    {!fl&&<div style={{position:'absolute',left:0,right:0,top:300,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:'0 6px 30px rgba(0,0,0,.8)'}}>
      <div style={{fontSize:54,letterSpacing:6,opacity:ease(f,28,40),color:'#dfe6f7'}}>AIの会社が、自分たちの次のAIに</div>
      <div style={{display:'inline-block',marginTop:18,fontSize:150,letterSpacing:10,padding:'0 40px',background:RED,transform:`scale(${ease(f,44,58,1.4,1)})`,opacity:ease(f,44,52)}}>ブレーキ</div></div>}
  </AbsoluteFill>;}
  case 2:return <AbsoluteFill><Foot src="e6m/r6_news.mp4" dim={.5} blur={6}/><CountryTag f={f}/>
    <Panel x={360} y={200} w={1200} h={480} f={f} title="発表">
      <div style={{display:'flex',height:'100%',alignItems:'center',padding:'0 50px',gap:50}}>
        <USFlag w={300}/>
        <div style={{fontFamily:SANS,color:'#fff'}}>
          <div style={{fontSize:34,color:GOLD,fontWeight:800,opacity:ease(f,10,22)}}>2026年11月30日（現地）</div>
          <div style={{fontSize:96,fontWeight:900,letterSpacing:2,marginTop:6,opacity:ease(f,22,34)}}>Anthropic</div>
          <div style={{fontSize:34,fontWeight:700,color:'#cfd8ee',opacity:ease(f,34,46)}}>アンソロピック ／ 米国・AI「Claude」の開発元</div>
        </div></div></Panel></AbsoluteFill>;
  case 3:return <AbsoluteFill><Foot src="e6m/r3_data.mp4" dim={.72} blur={10}/>
    <Panel x={360} y={170} w={1200} h={560} f={f} title="次のAIの学習（事前学習）" src={SRC_ESSAY}>
      <div style={{textAlign:'center',fontFamily:SANS,color:'#fff',marginTop:24}}>
        <div style={{fontSize:44,fontWeight:700,color:'#cfd8ee'}}>少なくとも</div>
        <div style={{fontSize:190,fontWeight:900,lineHeight:1.05,color:GOLD}}><Count f={f} a={8} b={34} to={6}/><span style={{fontSize:110}}>週間</span></div>
        <div style={{display:'inline-block',fontSize:64,fontWeight:900,background:RED,padding:'2px 40px',letterSpacing:12,opacity:ease(f,36,44),transform:`scale(${ease(f,36,46,1.3,1)})`}}>延期</div>
      </div></Panel></AbsoluteFill>;
  case 4:{const months=['11月','12月','2027年1月'];const p=ease(f,30,110);const X=(k:number)=>200+k*400;const px=X(0)+(X(2)-X(0))*p;
    return <AbsoluteFill><Foot src="e5s/srv.mp4" dim={.74} blur={10}/>
    <Panel x={260} y={180} w={1400} h={540} f={f} title="学習を始める時期" src={SRC_ESSAY}>
      <div style={{position:'absolute',left:0,right:0,top:0,bottom:0}}>
        <div style={{position:'absolute',left:120,right:120,top:250,height:8,background:'rgba(200,215,250,.25)',borderRadius:4}}/>
        {months.map((m,k)=><div key={k} style={{position:'absolute',left:X(k)-150,width:300,top:280,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:40,color:k===2?GOLD:'#cfd8ee'}}><div style={{width:22,height:22,borderRadius:11,background:k===2?GOLD:'#8fa3cf',margin:'-40px auto 18px'}}/>{m}</div>)}
        <div style={{position:'absolute',left:X(0)-110,top:110,width:220,textAlign:'center',fontFamily:SANS,fontWeight:700,fontSize:30,color:'#9fb0d6'}}>当初の予定</div>
        <div style={{position:'absolute',left:X(0),top:204,width:px-X(0),height:6,background:`repeating-linear-gradient(90deg, ${RED} 0 18px, transparent 18px 30px)`}}/>
        <div style={{position:'absolute',left:px-120,top:150,width:240,textAlign:'center'}}><div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:34,color:'#fff',background:RED,padding:'6px 18px',borderRadius:8}}>学習スタート</div><div style={{width:0,height:0,margin:'0 auto',borderLeft:'14px solid transparent',borderRight:'14px solid transparent',borderTop:`16px solid ${RED}`}}/></div>
        <div style={{position:'absolute',left:0,right:0,top:370,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:34,color:'#fff',opacity:ease(f,100,116)}}>早くても1月。安全の目標に届かなければ、<span style={{color:GOLD}}>さらに延長</span></div>
      </div></Panel></AbsoluteFill>;}
  case 5:return <AbsoluteFill><Studio/>
    <Panel x={260} y={190} w={1400} h={520} f={f} title="なぜ止めたのか" src="出典：Decrypt（2026年11月30日）／アモデイ氏のエッセイ">
      <div style={{display:'flex',gap:50,justifyContent:'center',alignItems:'center',height:'100%'}}>
        <div style={{width:520,height:300,borderRadius:16,border:'3px solid rgba(160,170,200,.4)',background:'rgba(255,255,255,.03)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:SANS,opacity:ease(f,6,18)}}>
          <div style={{fontSize:40,fontWeight:800,color:'#9aa6c4'}}>事故・情報漏れ</div>
          <div style={{fontSize:66,fontWeight:900,color:'#9aa6c4',marginTop:8}}>が起きた</div>
          <div style={{marginTop:18,fontSize:44,fontWeight:900,color:'#fff',background:'#5a6380',padding:'4px 26px',borderRadius:8}}>ではない</div></div>
        <div style={{width:640,height:330,borderRadius:16,border:`4px solid ${GOLD}`,background:'rgba(255,210,58,.08)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:SANS,opacity:ease(f,70,84),transform:`scale(${ease(f,70,86,1.12,1)})`}}>
          <svg width={90} height={100} viewBox="0 0 90 100"><path d="M45 4 L84 18 V48 C84 74 66 90 45 97 C24 90 6 74 6 48 V18 Z" fill="none" stroke={GOLD} strokeWidth={7}/><path d="M27 50 L40 63 L64 37" fill="none" stroke={GOLD} strokeWidth={8} strokeLinecap="round"/></svg>
          <div style={{fontSize:60,fontWeight:900,color:GOLD,marginTop:6,whiteSpace:'nowrap'}}>先に守りを固める</div>
          <div style={{fontSize:36,fontWeight:800,color:'#fff'}}>＝ 予防のための延期</div></div>
      </div></Panel></AbsoluteFill>;
  case 6:return <AbsoluteFill><Foot src="e5s/srv.mp4" dim={.6}/>
    <Panel x={460} y={200} w={1000} h={500} f={f} title="Anthropic社内で見つけて直した問題" src={SRC_ESSAY}>
      <div style={{textAlign:'center',fontFamily:SANS,color:'#fff',marginTop:60}}>
        <div style={{fontSize:200,fontWeight:900,color:GOLD,lineHeight:1}}><Count f={f} a={6} b={60} to={18000} fmt={(n)=>n.toLocaleString('ja-JP')}/><span style={{fontSize:90}}>件</span><span style={{fontSize:70,color:'#fff'}}>超</span></div>
        <div style={{fontSize:40,fontWeight:700,color:'#cfd8ee',marginTop:24}}>社内システムのセキュリティ上の問題</div>
      </div></Panel></AbsoluteFill>;
  case 7:{const a=ease(f,0,14);return <AbsoluteFill><Studio/>
    <div style={{position:'absolute',left:0,right:0,top:330,height:220,background:RED,transform:`translateX(${(1-a)*-2000}px) skewX(-8deg)`}}/>
    <div style={{position:'absolute',left:0,right:0,top:345,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:150,color:'#fff',letterSpacing:16,opacity:ease(f,8,16)}}>もう1つの決定</div></AbsoluteFill>;}
  case 8:{const n=Math.floor(ease(f,20,120,0,14.99));return <AbsoluteFill><Foot src="e6m/ai_circuit.mp4" dim={.7} blur={14}/>
    <Panel x={220} y={150} w={1480} h={600} f={f} title="最強クラスの新しいAIが生まれたら" src={SRC_ESSAY}>
      <div style={{display:'flex',height:'100%',alignItems:'center',padding:'0 60px',gap:60}}>
        <div style={{display:'grid',gridTemplateColumns:'repeat(7,90px)',gap:12}}>
          {Array.from({length:14}).map((_,k)=><div key={k} style={{width:90,height:90,borderRadius:10,border:`3px solid ${k<n?GOLD:'rgba(160,180,230,.35)'}`,background:k<n?'rgba(255,210,58,.18)':'transparent',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:800,fontSize:34,color:k<n?GOLD:'#7f8fb8'}}>{k+1}</div>)}</div>
        <div style={{fontFamily:SANS,color:'#fff'}}>
          <div style={{fontSize:110,fontWeight:900,color:GOLD,lineHeight:1}}>14日間</div>
          <div style={{fontSize:48,fontWeight:900,marginTop:14}}>次のAIづくりに<br/>使わない</div>
          <div style={{fontSize:28,fontWeight:700,color:'#aebbd9',marginTop:18,opacity:ease(f,110,126)}}>※安全・セキュリティの仕事には使える</div></div>
      </div></Panel></AbsoluteFill>;}
  case 9:{const nodes=[0,1,2,3];const sp=f<120?f:120;const gate=ease(f,110,126);
    return <AbsoluteFill><Studio/>
    <Panel x={160} y={160} w={1600} h={580} f={f} title="AIが、次のAIを作る" src={SRC_ESSAY}>
      <svg width={1600} height={470} style={{position:'absolute',left:0,top:0}}>
        {nodes.map(k=>{const x=200+k*400;const on=ease(f,k*18,k*18+14);return <g key={k} opacity={on}>
          <circle cx={x} cy={210} r={70+k*6} fill="rgba(110,160,255,.12)" stroke="#8fb4ff" strokeWidth={4}/>
          <text x={x} y={225} textAnchor="middle" fontFamily="Noto Sans CJK JP" fontWeight={900} fontSize={44} fill="#fff">AI{k+1}</text>
          {k<3&&<g><line x1={x+80+k*6} y1={210} x2={x+320} y2={210} stroke="#8fb4ff" strokeWidth={5} strokeDasharray="14 10" strokeDashoffset={-sp*(2+k*2)}/><polygon points={`${x+320},196 ${x+344},210 ${x+320},224`} fill="#8fb4ff"/>
          <text x={x+200} y={180} textAnchor="middle" fontFamily="Noto Sans CJK JP" fontWeight={700} fontSize={26} fill="#aebbd9">作る</text></g>}</g>;})}
        <g opacity={gate} transform={`translate(0,${(1-gate)*-60})`}>
          <rect x={457} y={130} width={26} height={170} rx={6} fill={RED}/>
          <rect x={357} y={320} width={226} height={64} rx={10} fill={RED}/>
          <text x={470} y={364} textAnchor="middle" fontFamily="Noto Sans CJK JP" fontWeight={900} fontSize={36} fill="#fff">速度制限</text></g>
      </svg>
      <div style={{position:'absolute',left:0,right:0,bottom:6,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:34,color:'#fff',opacity:ease(f,130,146)}}>作っている会社が、<span style={{color:GOLD}}>自分で上限をつけた</span></div>
    </Panel></AbsoluteFill>;}
  case 10:return <AbsoluteFill><Studio/>
    <div style={{position:'absolute',left:0,right:0,top:270,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff'}}>
      <div style={{fontSize:60,color:'#cfd8ee',opacity:ease(f,0,10)}}>たった</div>
      <div style={{fontSize:220,lineHeight:1.05,color:GOLD,transform:`scale(${ease(f,6,20,1.3,1)})`,opacity:ease(f,6,14)}}>6週間<span style={{color:'#fff'}}>？</span></div></div></AbsoluteFill>;
  case 11:{const bars=[{n:'A社',v:.92},{n:'B社',v:.88},{n:'C社',v:.85}];return <AbsoluteFill><Studio/>
    <Panel x={260} y={170} w={1400} h={560} f={f} title="アメリカのトップ企業どうしの差（AIの性能）" src="出典：アモデイ氏のエッセイ（「ふだん数か月以上離れることはまれ」）※棒はイメージ">
      <div style={{position:'absolute',left:60,right:60,top:50}}>
        {bars.map((b,k)=><div key={k} style={{display:'flex',alignItems:'center',marginBottom:34}}>
          <div style={{width:120,fontFamily:SANS,fontWeight:800,fontSize:36,color:'#cfd8ee'}}>{b.n}</div>
          <div style={{height:56,width:ease(f,8+k*6,50+k*6,0,b.v)*1000,background:k===0?'#8fb4ff':'#5d77b0',borderRadius:6}}/></div>)}
        <div style={{position:'absolute',left:120+838,top:-10,width:96,height:290,borderLeft:`4px solid ${GOLD}`,borderRight:`4px solid ${GOLD}`,opacity:ease(f,70,84)}}/>
        <div style={{position:'absolute',left:120+776,width:220,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:44,color:GOLD,opacity:ease(f,76,90)}}>数か月</div>
      </div></Panel></AbsoluteFill>;}
  case 12:{const t=f/30;return <AbsoluteFill><Studio/>
    <Panel x={160} y={170} w={1600} h={560} f={f} title="6週間とまる ＝ 先頭集団で、自分から立ち止まる" src="※たとえ">
      <svg width={1600} height={450} style={{position:'absolute',left:0,top:0}}>
        <rect x={0} y={250} width={1600} height={120} fill="#7a2a22"/><line x1={0} y1={310} x2={1600} y2={310} stroke="#fff" strokeWidth={3} strokeDasharray="30 30" strokeDashoffset={t*120}/>
        {[0,1,2,3].map(k=>{const stop=k===1;const x=stop?Math.max(380,820-Math.max(0,t-1.2)*260):820+k*60-(k===1?0:0)+((k*37)%30);const bob=stop&&t>1.2?0:Math.sin(t*14+k)*6;
          return <g key={k} transform={`translate(${stop?x:760+k*90},${250+bob})`}>
            <circle cx={0} cy={-120} r={22} fill={stop?GOLD:'#cfd8ee'}/><rect x={-14} y={-96} width={28} height={70} rx={10} fill={stop?GOLD:'#cfd8ee'}/>
            <line x1={-6} y1={-30} x2={stop&&t>1.2?-6:-6+Math.sin(t*14+k)*22} y2={0} stroke={stop?GOLD:'#cfd8ee'} strokeWidth={10} strokeLinecap="round"/>
            <line x1={6} y1={-30} x2={stop&&t>1.2?6:6-Math.sin(t*14+k)*22} y2={0} stroke={stop?GOLD:'#cfd8ee'} strokeWidth={10} strokeLinecap="round"/>
            {stop&&<text x={0} y={-160} textAnchor="middle" fontFamily="Noto Sans CJK JP" fontWeight={900} fontSize={34} fill={GOLD} opacity={t>1.4?1:0}>Anthropic</text>}</g>;})}
      </svg></Panel></AbsoluteFill>;}
  case 13:return <AbsoluteFill><Foot src="e6m/type_dark.mp4" dim={.72}/>
    <div style={{position:'absolute',left:0,right:0,top:340,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:110,color:'#fff',letterSpacing:10,opacity:ease(f,6,30),textShadow:'0 0 30px rgba(0,0,0,.9)'}}>何を見たのか</div></AbsoluteFill>;
  case 14:return <AbsoluteFill><Studio/>
    <div style={{position:'absolute',left:0,right:0,top:250,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff'}}>
      <div style={{display:'inline-block',fontSize:56,background:RED,padding:'6px 30px',letterSpacing:10,opacity:ease(f,0,8)}}>速報解説</div>
      <div style={{fontSize:104,marginTop:30,letterSpacing:4,opacity:ease(f,6,18),transform:`translateY(${ease(f,6,18,20,0)}px)`}}>AI企業が、<span style={{color:GOLD}}>自分のAIを止めた</span></div></div></AbsoluteFill>;
  }return null;};

export const SFX:{[i:number]:[string,number,number][]}={1:[['sting',0,.35]],3:[['stamp',36,.3]],5:[['ding',70,.22]],6:[['type',6,.12]],7:[['whoosh',0,.3]],8:[['pop',20,.12]],9:[['stamp',110,.28]],10:[['pop',6,.2]],13:[['heart',0,.35]],14:[['riser',0,.22]]};

export const Sk1:React.FC=()=>{let at=0;const T=durSk1();
  return <AbsoluteFill style={{background:'#04060f'}}>
    {SK1.map((s,k)=>{const i=k+1,d=D(i),st=at;at+=d;return <Sequence key={i} from={st} durationInFrames={d+(i===SK1.length?TAIL:0)}>
      <V i={i}/>{i===1?<SubLate text={s.t}/>:<Sub text={s.t}/>}
      <Audio src={staticFile(`sk1/${String(i).padStart(3,'0')}.wav`)}/>
      {(SFX[i]||[]).map((x,q)=><Sequence key={'s'+q} from={x[1]} durationInFrames={90}><Audio src={staticFile(`s/${x[0]}.wav`)} volume={x[2]}/></Sequence>)}
    </Sequence>;})}
    <Audio src={staticFile('bgm.mp3')} volume={(fr)=>{const t=fr/30;const v=0.065*(1+0.41*Math.min(1,Math.max(0,(34-t)/4)));const fin=Math.min(1,t/2);const fout=Math.min(1,Math.max(0,(T/30-t)/3));return v*fin*fout;}}/>
    <Chrome/>
  </AbsoluteFill>;};
export const SubLate:React.FC<{text:string}>=({text})=>{const f=useCurrentFrame();return f<26?null:<Sub text={text}/>;};
