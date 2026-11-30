// 3本目サムネ 新案サンプル（腕相撲／チェス／仮面／ポーカー）
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SANS,SERIF} from './Pilot';

const Title:React.FC<any>=({children,x=70,y=60,size=150,align='left',style})=>(<div style={{position:'absolute',left:x,top:y,fontFamily:SANS,fontWeight:900,fontSize:size,lineHeight:1.08,color:'#fff',whiteSpace:'nowrap',textAlign:align,textShadow:'0 8px 30px rgba(0,0,0,.7), 0 2px 0 rgba(0,0,0,.6)',...style}}>{children}</div>);

// 1 腕相撲
const Arm=()=> (<AbsoluteFill style={{background:'radial-gradient(ellipse at 55% 60%, #3a3f52 0%, #14161f 70%)'}}>
  <svg width={1920} height={1080} viewBox="0 0 1920 1080">
    <defs>
      <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6ebf2"/><stop offset=".45" stopColor="#9aa4b4"/><stop offset="1" stopColor="#4c5566"/></linearGradient>
      <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f2c09a"/><stop offset="1" stopColor="#c98b62"/></linearGradient>
      <linearGradient id="table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4b2a"/><stop offset="1" stopColor="#3b2414"/></linearGradient>
      <radialGradient id="spot" cx=".55" cy=".2" r=".6"><stop offset="0" stopColor="rgba(255,240,210,.35)"/><stop offset="1" stopColor="rgba(0,0,0,0)"/></radialGradient>
    </defs>
    <rect width="1920" height="1080" fill="url(#spot)"/>
    {/* テーブル */}
    <path d="M 0 820 L 1920 820 L 1920 1080 L 0 1080 Z" fill="url(#table)"/><rect x="0" y="812" width="1920" height="16" fill="#9a6a44"/>
    {/* 人間：左、顔を真っ赤にして力む */}
    <g>
      <ellipse cx="250" cy="520" rx="150" ry="175" fill="#e9a27c"/>
      <path d="M 110 470 Q 250 300 395 470 Q 360 360 250 345 Q 140 360 110 470 Z" fill="#2b1d16"/>
      <path d="M 175 520 L 225 540 M 285 540 L 335 520" stroke="#2b1d16" strokeWidth="12" strokeLinecap="round"/>
      <rect x="195" y="600" width="110" height="34" rx="10" fill="#fff" stroke="#2b1d16" strokeWidth="6"/><path d="M 218 600 V 634 M 241 600 V 634 M 264 600 V 634 M 287 600 V 634" stroke="#2b1d16" strokeWidth="4"/>
      <path d="M 395 440 q 12 20 0 34 M 405 500 q 12 18 0 30" stroke="#8fd3ff" strokeWidth="9" fill="none" strokeLinecap="round"/>
      <path d="M 60 1080 L 60 760 Q 120 690 330 690 L 470 720 L 470 1080 Z" fill="#2f5fa8"/>
      {/* 人間の腕：肘（テーブル）から組んだ手まで */}
      <path d="M 640 830 Q 620 760 700 740 L 1030 560 L 1080 640 L 760 830 Z" fill="url(#skin)"/>
    </g>
    {/* ロボット：右、無表情 */}
    <g>
      <rect x="1500" y="330" width="300" height="270" rx="60" fill="url(#metal)"/>
      <rect x="1540" y="420" width="220" height="70" rx="35" fill="#0d1220"/>
      <rect x="1575" y="445" width="150" height="20" rx="10" fill="#5fd0ff"/>
      <rect x="1625" y="290" width="50" height="50" rx="10" fill="#7c8698"/>
      <path d="M 1420 1080 L 1420 760 Q 1480 650 1650 640 Q 1860 650 1900 760 L 1900 1080 Z" fill="url(#metal)"/>
      {/* ロボットの腕：肘（テーブル）から組んだ手まで */}
      <path d="M 1300 830 L 1120 560 L 1040 610 L 1200 840 Z" fill="url(#metal)" stroke="#4c5566" strokeWidth="4"/>
      <path d="M 1230 760 L 1190 700 M 1170 670 L 1140 625" stroke="#4c5566" strokeWidth="8" strokeLinecap="round"/>
      <circle cx="1250" cy="825" r="34" fill="#4c5566"/><circle cx="1250" cy="825" r="16" fill="#cfd6e0"/>
    </g>
    {/* 組んだ手：ロボット側に倒されかけている */}
    <g transform="rotate(35 1060 590)">
      <ellipse cx="1050" cy="590" rx="88" ry="74" fill="url(#skin)"/>
      <rect x="1030" y="520" width="110" height="120" rx="36" fill="url(#metal)" stroke="#4c5566" strokeWidth="4"/>
      <path d="M 1040 555 h 90 M 1040 585 h 90 M 1040 615 h 90" stroke="#4c5566" strokeWidth="5"/>
    </g>
    {/* 出力メーター */}
    <g transform="translate(1180 860)">
      <rect x="0" y="0" width="560" height="150" rx="22" fill="rgba(8,12,22,.85)" stroke="#5fd0ff" strokeWidth="4"/>
      <text x="30" y="58" fontFamily={SANS} fontWeight={900} fontSize={40} fill="#5fd0ff">出力</text>
      <rect x="30" y="80" width="500" height="40" rx="12" fill="#1f2a3d"/><rect x="30" y="80" width="18" height="40" rx="8" fill="#5fd0ff"/>
      <text x="530" y="60" textAnchor="end" fontFamily={SANS} fontWeight={900} fontSize={60} fill="#fff">3%</text>
    </g>
  </svg>
  <Title x={70} y={40} size={128}>AIは、<span style={{color:'#5fd0ff'}}>わざと</span>負けている</Title>
</AbsoluteFill>);

// 2 チェス：AIが自分のキングを倒す。盤には勝ち筋が光る
const Chess=()=>{const N=8;return <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 70%, #2a2233 0%, #0b0a10 75%)'}}>
  <div style={{position:'absolute',left:260,top:430,width:1400,height:1400,transform:'perspective(1600px) rotateX(62deg)',transformOrigin:'50% 0%'}}>
    <div style={{display:'grid',gridTemplateColumns:`repeat(${N},1fr)`,width:'100%',height:'100%',border:'18px solid #3b2a1e',boxShadow:'0 40px 120px rgba(0,0,0,.8)'}}>
      {Array.from({length:N*N},(_,k)=><div key={k} style={{background:((k%N)+Math.floor(k/N))%2?'#6b4a33':'#e8d6b8'}}/>)}
    </div>
    <svg width={1400} height={1400} style={{position:'absolute',left:0,top:0}}>
      {[[2,6,5,2],[5,2,6,1],[1,7,6,1],[4,5,6,1]].map((q,k)=>{const c=(v:number)=>v*175+87;return <g key={k}><line x1={c(q[0])} y1={c(q[1])} x2={c(q[2])} y2={c(q[3])} stroke="#ff4a4a" strokeWidth={14} strokeLinecap="round" opacity={.85}/><circle cx={c(q[2])} cy={c(q[3])} r={26} fill="#ff4a4a"/></g>;})}
      <rect x={6*175+12} y={1*175+12} width={151} height={151} fill="none" stroke="#ff4a4a" strokeWidth={12}/>
    </svg>
  </div>
  <svg width={1920} height={1080} style={{position:'absolute'}}>
    <defs><linearGradient id="bk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1a1a1f"/><stop offset=".5" stopColor="#4a4a55"/><stop offset="1" stopColor="#151518"/></linearGradient>
      <linearGradient id="wk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#cfc8bb"/><stop offset=".5" stopColor="#fffaf0"/><stop offset="1" stopColor="#bdb5a6"/></linearGradient>
      <linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6ebf2"/><stop offset="1" stopColor="#6b7486"/></linearGradient></defs>
    {/* 人間側の白キング（勝ったつもり） */}
    <g transform="translate(560 520) scale(1.0)"><path d="M -60 260 L 60 260 L 45 200 L 30 60 Q 70 30 40 0 L -40 0 Q -70 30 -30 60 L -45 200 Z" fill="url(#wk)"/><rect x="-14" y="-60" width="28" height="70" fill="url(#wk)"/><rect x="-38" y="-44" width="76" height="24" fill="url(#wk)"/><ellipse cx="0" cy="262" rx="80" ry="20" fill="url(#wk)"/></g>
    {/* AIの黒キングが倒れる */}
    <g transform="translate(1240 760) rotate(-72)"><path d="M -70 300 L 70 300 L 52 230 L 35 70 Q 80 35 46 0 L -46 0 Q -80 35 -35 70 L -52 230 Z" fill="url(#bk)"/><rect x="-16" y="-70" width="32" height="80" fill="url(#bk)"/><rect x="-44" y="-52" width="88" height="28" fill="url(#bk)"/><ellipse cx="0" cy="302" rx="92" ry="24" fill="url(#bk)"/></g>
    {/* ロボットの指 */}
    <g><path d="M 1920 330 L 1560 470 L 1540 520 L 1580 540 L 1920 440 Z" fill="url(#mt)" stroke="#4c5566" strokeWidth="4"/><path d="M 1700 420 L 1690 470 M 1640 440 L 1630 490" stroke="#4c5566" strokeWidth="6"/><circle cx="1552" cy="500" r="8" fill="#5fd0ff"/></g>
  </svg>
  <Title x={70} y={40} size={128}>AIは、<span style={{color:'#ff4a4a'}}>わざと</span>負けている</Title>
  <div style={{position:'absolute',right:60,bottom:50,fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',background:'rgba(10,8,14,.85)',padding:'8px 26px',borderRadius:12,borderLeft:'10px solid #ff4a4a'}}>勝ち筋は、全部見えていた</div>
</AbsoluteFill>;};

// 3 仮面
const Mask=()=> (<AbsoluteFill style={{background:'radial-gradient(ellipse at 60% 45%, #24324a 0%, #07090e 70%)'}}>
  <svg width={1920} height={1080}>
    <defs><linearGradient id="mt3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9d1de"/><stop offset=".5" stopColor="#6d7789"/><stop offset="1" stopColor="#262c38"/></linearGradient>
      <radialGradient id="eye" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffffff"/><stop offset=".35" stopColor="#ff4a4a"/><stop offset="1" stopColor="rgba(255,74,74,0)"/></radialGradient></defs>
    {/* 本当の顔：鋭いロボットの顔 */}
    <path d="M 980 180 L 1520 180 Q 1640 300 1620 560 Q 1600 820 1250 960 Q 900 820 880 560 Q 860 300 980 180 Z" fill="url(#mt3)"/>
    <path d="M 1300 450 L 1500 410 L 1490 450 L 1310 480 Z" fill="#0b0d12"/><ellipse cx="1420" cy="440" rx="70" ry="22" fill="url(#eye)"/>
    <path d="M 1250 760 L 1450 720" stroke="#0b0d12" strokeWidth="14" strokeLinecap="round"/>
    <path d="M 1250 200 V 940" stroke="#3a4252" strokeWidth="5"/>
    {/* 間の抜けた笑顔の仮面（左半分を隠す） */}
    <g transform="rotate(-8 1060 560)">
      <ellipse cx="1060" cy="560" rx="290" ry="340" fill="#ffd84a" stroke="#c99a10" strokeWidth="10"/>
      <ellipse cx="960" cy="470" rx="42" ry="56" fill="#2b2b2b"/><ellipse cx="1140" cy="470" rx="42" ry="56" fill="#2b2b2b"/><circle cx="972" cy="452" r="14" fill="#fff"/><circle cx="1152" cy="452" r="14" fill="#fff"/>
      <path d="M 900 640 Q 1060 800 1220 640" stroke="#2b2b2b" strokeWidth="22" fill="none" strokeLinecap="round"/>
      <ellipse cx="880" cy="600" rx="40" ry="22" fill="#ff9c8a" opacity=".7"/><ellipse cx="1240" cy="600" rx="40" ry="22" fill="#ff9c8a" opacity=".7"/>
      <rect x="1020" y="890" width="80" height="170" rx="20" fill="#8a6a3a"/>
    </g>
    {/* 仮面を持つロボットの手 */}
    <g><path d="M 960 1080 L 1000 960 L 1140 960 L 1180 1080 Z" fill="url(#mt3)"/><rect x="990" y="930" width="160" height="70" rx="26" fill="#9aa4b4" stroke="#4c5566" strokeWidth="5"/></g>
  </svg>
  <Title x={70} y={110} size={120} style={{lineHeight:1.2}}>AIは、<br/><span style={{color:'#ff4a4a'}}>わざと</span><br/>負けている</Title>
</AbsoluteFill>);

// 4 ポーカー
const Card:React.FC<any>=({x,y,r=0,v,s,red=false,sc=1})=>(<g transform={`translate(${x} ${y}) rotate(${r}) scale(${sc})`}><rect x="-110" y="-160" width="220" height="320" rx="18" fill="#fffdf6" stroke="#c9c2b2" strokeWidth="3"/><text x="-80" y="-95" fontFamily={SERIF} fontWeight={900} fontSize={70} fill={red?'#d12a22':'#1b1b1b'}>{v}</text><text x="0" y="60" textAnchor="middle" fontFamily={SERIF} fontSize={150} fill={red?'#d12a22':'#1b1b1b'}>{s}</text></g>);
const Poker=()=> (<AbsoluteFill style={{background:'#0a0c0a'}}>
  <svg width={1920} height={1080}>
    <defs><radialGradient id="felt" cx=".5" cy=".3" r=".8"><stop offset="0" stopColor="#1f7a47"/><stop offset="1" stopColor="#0b3320"/></radialGradient>
      <linearGradient id="mt4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d8dee8"/><stop offset="1" stopColor="#5d6678"/></linearGradient>
      <linearGradient id="dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="rgba(0,0,0,.85)"/><stop offset="1" stopColor="rgba(0,0,0,.55)"/></linearGradient></defs>
    {/* テーブル（上半分） */}
    <path d="M 0 0 H 1920 V 600 Q 960 680 0 600 Z" fill="url(#felt)"/>
    <path d="M 0 600 Q 960 680 1920 600 V 640 Q 960 720 0 640 Z" fill="#4a2c17"/>
    {/* 表に出した弱い手札 */}
    <Card x={830} y={380} r={-6} v="2" s="♣"/><Card x={1010} y={370} r={5} v="2" s="♦" red/>
    <text x="920" y="590" textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={44} fill="#fff" opacity=".9">AI：「降参です」</text>
    {/* テーブルの下 */}
    <rect x="0" y="660" width="1920" height="420" fill="#050605"/>
    <g transform="translate(1330 880)">
      <Card x={-240} y={0} r={-24} v="10" s="♠" sc={.72}/><Card x={-120} y={-28} r={-12} v="J" s="♠" sc={.72}/><Card x={0} y={-38} r={0} v="Q" s="♠" sc={.72}/><Card x={120} y={-28} r={12} v="K" s="♠" sc={.72}/><Card x={240} y={0} r={24} v="A" s="♠" sc={.72}/>
      <path d="M -150 120 L 150 120 L 200 220 L -200 220 Z" fill="url(#mt4)" stroke="#4c5566" strokeWidth="4"/>
    </g>
    <rect x="0" y="660" width="1920" height="420" fill="url(#dark)" opacity=".35"/>
    <text x="1330" y="1050" textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={44} fill="#ffd84a">テーブルの下：ロイヤルストレートフラッシュ</text>
  </svg>
  <Title x={70} y={40} size={110}>AIは、<span style={{color:'#ffd84a'}}>わざと</span>負けている</Title>
</AbsoluteFill>);

export const Thumb3S:React.FC<{v:number}>=({v})=>v===1?<Arm/>:v===2?<Chess/>:v===3?<Mask/>:<Poker/>;
