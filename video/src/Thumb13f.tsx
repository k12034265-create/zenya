// 12本目B「檻」のサムネ候補（11本目のC1の型：暗い背景に光るAI、左に大きい文字、下に黄色い帯）
import React from 'react';
import {AbsoluteFill, Composition, registerRoot} from 'remotion';
import {SANS,Sky,Canvas3,rnd} from './Pilot';
import {AiNet} from './AIDesign';
import './zfonts';

const Bloom:React.FC<{children:any;blur?:number;o?:number}>=({children,blur=16,o=1})=>(<>
  <AbsoluteFill>{children}</AbsoluteFill>
  <AbsoluteFill style={{filter:`blur(${blur}px) brightness(1.15)`,mixBlendMode:'screen',opacity:o*0.6}}>{children}</AbsoluteFill>
  <AbsoluteFill style={{filter:`blur(${blur*3}px) brightness(1.2) saturate(1.6)`,mixBlendMode:'screen',opacity:o*0.6}}>{children}</AbsoluteFill>
</>);
const Nebula:React.FC<{a:string;b:string}>=({a,b})=>(<AbsoluteFill style={{background:`radial-gradient(ellipse 55% 50% at 74% 45%, ${a}, transparent 70%), radial-gradient(ellipse 40% 40% at 90% 85%, ${b}, transparent 70%)`}}/>);
const Dust:React.FC<{cx:number;cy:number;col:string;seed?:number}>=({cx,cy,col,seed=7})=>{const r=rnd(seed);return <AbsoluteFill>{Array.from({length:80},(_,i)=>{const a=r()*Math.PI*2,d=160+Math.pow(r(),0.7)*560,s=1.5+r()*4;return <div key={i} style={{position:'absolute',left:cx+Math.cos(a)*d,top:cy+Math.sin(a)*d*0.8,width:s,height:s,borderRadius:'50%',background:col,opacity:0.25+r()*0.6,boxShadow:`0 0 ${s*3}px ${col}`}}/>;})}</AbsoluteFill>;};
const G:React.FC<any>=({children,size,color='#fff',glow,w=900,ls=0,style})=>(<div style={{fontFamily:SANS,fontWeight:w,fontSize:size,lineHeight:1.05,letterSpacing:ls,whiteSpace:'nowrap',color,textShadow:`0 0 ${size*0.06}px ${glow}, 0 ${size*0.04}px ${size*0.1}px rgba(0,0,0,.95), 0 0 ${size*0.25}px rgba(0,0,0,.6)`,...style}}>{children}</div>);
const Grad:React.FC<any>=({children,size,from,to,glow,style})=>(<div style={{position:'relative',fontFamily:SANS,fontWeight:900,fontSize:size,lineHeight:1.0,whiteSpace:'nowrap',...style}}>
  <div style={{position:'absolute',inset:0,color:'transparent',textShadow:`0 0 ${size*0.08}px ${glow}, 0 0 ${size*0.24}px ${glow}, 0 ${size*0.05}px ${size*0.12}px rgba(0,0,0,.9)`}}>{children}</div>
  <div style={{position:'relative',background:`linear-gradient(180deg, ${from} 15%, ${to} 95%)`,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent'}}>{children}</div></div>);
const Shade:React.FC=()=><AbsoluteFill style={{background:'linear-gradient(to right, rgba(3,2,8,.9) 0%, rgba(3,2,8,.55) 34%, transparent 56%)'}}/>;
const Band:React.FC<{children:any;size?:number;left?:number}>=({children,size=64,left=90})=><div style={{position:'absolute',left,top:868,background:'#ffd84a',color:'#1a0a0a',fontFamily:SANS,fontWeight:900,fontSize:size,padding:'10px 28px',borderRadius:10,boxShadow:'0 12px 30px rgba(0,0,0,.7)',whiteSpace:'nowrap'}}>{children}</div>;

const U=1080/(2*14*Math.tan(20*Math.PI/180));
type O={cx:number;cy:number;r:number;col?:string;n?:number};
const Orbs:React.FC<{list:O[]}>=({list})=><Canvas3 cam={[0,0,14]} look={[0,0,0]}>{list.map((o,i)=><AiNet key={i} f={30+i*17} p={[(o.cx-960)/U,(540-o.cy)/U,0]} s={o.r/U} n={o.n||150} power={1.6} {...(o.col?{col:o.col}:{})}/>)}</Canvas3>;

// 金色の鳥かご（線画）。open で前の扉が開く
const Cage:React.FC<{cx:number;top:number;bot:number;R:number;col?:string;open?:boolean;lockOpen?:boolean}>=({cx,top,bot,R,col='#f6c75a',open=false,lockOpen=true})=>{
  const y0=top+R*0.95;const n=13;const bars=[];
  for(let i=0;i<n;i++){const a=-Math.PI/2+Math.PI*i/(n-1);const x=cx+Math.sin(a)*R;const front=Math.cos(a);
    if(open&&Math.abs(a)<0.28)continue;
    bars.push(<path key={i} d={`M ${x} ${bot} L ${x} ${y0} Q ${x} ${top+R*0.2} ${cx} ${top}`} stroke={col} strokeWidth={6+3*front} fill="none" opacity={0.55+0.45*front}/>);}
  const ring=(y:number,w=8,o=1)=><ellipse cx={cx} cy={y} rx={R} ry={R*0.16} stroke={col} strokeWidth={w} fill="none" opacity={o}/>;
  const dx=R*Math.sin(0.28);
  return <svg width={1920} height={1080} style={{position:'absolute'}}>
    <ellipse cx={cx} cy={bot+28} rx={R*1.12} ry={R*0.22} fill="#3a2a10" stroke={col} strokeWidth={8}/>
    {bars}{ring(y0,7,0.9)}{ring((y0+bot)/2,5,0.8)}{ring(bot,10)}
    <circle cx={cx} cy={top-26} r={26} stroke={col} strokeWidth={9} fill="none"/>
    {open&&<g transform={`translate(${cx-dx} ${0}) skewY(-8)`}>{[0,1,2,3].map(k=><line key={k} x1={-150+k*20} y1={y0+40} x2={-150+k*20} y2={bot-6} stroke={col} strokeWidth={7}/>)}<rect x={-152} y={y0+40} width={64} height={bot-y0-46} stroke={col} strokeWidth={7} fill="none"/></g>}
    {/* 錠前 */}
    <g transform={`translate(${cx+R*0.62} ${(y0+bot)/2+40})`}>
      <path d={lockOpen?'M -22 -10 L -22 -52 Q -22 -78 4 -78 Q 30 -78 30 -52 L 30 -40':'M -22 -10 L -22 -42 Q -22 -68 4 -68 Q 30 -68 30 -42 L 30 -10'} stroke="#d9dde6" strokeWidth={10} fill="none" strokeLinecap="round"/>
      <rect x={-40} y={-14} width={88} height={74} rx={12} fill="#c9962e" stroke="#fff0b8" strokeWidth={4}/>
      <circle cx={4} cy={18} r={9} fill="#3a2a10"/><rect x={0} y={20} width={8} height={22} fill="#3a2a10"/></g>
  </svg>;};

// 鍵（落ちている）
const Key:React.FC<{x:number;y:number;rot:number;s?:number}>=({x,y,rot,s=1})=><svg width={1920} height={1080} style={{position:'absolute'}}><g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill="none" stroke="#ffd36a" strokeWidth={9} strokeLinecap="round"><circle cx={0} cy={0} r={26}/><path d="M 26 0 L 120 0 M 92 0 L 92 22 M 110 0 L 110 18"/></g></svg>;

const BANDS=['AIは、3回に1回、外へ手を伸ばした','穴を見つけたAIが、外へ手を伸ばした','2026年11月、檻の外へ出ようとしたAI'];
export const Thumb13f:React.FC<{v:number}>=({v:vv})=>{const v=vv>10?1:vv;const bi=vv>10?vv-11:0;
  const cx=1420,top=170,bot=880,R=330;
  const bg=<><Sky/><AbsoluteFill style={{background:'rgba(4,2,10,.35)'}}/></>;
  // A：檻の中のAIと、外れた錠前
  if(v===1)return <AbsoluteFill style={{background:'#04030c'}}>{bg}<Nebula a="rgba(255,170,60,.35)" b="rgba(80,140,255,.3)"/>
    <Bloom><Cage cx={cx+110} top={top} bot={bot} R={R} open lockOpen/><Orbs list={[{cx:cx+110,cy:600,r:200}]}/></Bloom>
    <Key x={1180} y={985} rot={-12}/><Dust cx={cx} cy={560} col="#ffe2a8"/><Shade/>
    <div style={{position:'absolute',left:90,top:110}}>
      <G size={96} glow="rgba(255,190,90,.7)" color="#ffe9c8" w={800}>超知能は</G>
      <G size={210} style={{marginTop:26}} glow="rgba(255,190,90,.6)">檻に</G>
      <Grad size={150} from="#ffffff" to="#ff5a3a" glow="rgba(255,90,50,.8)" style={{marginTop:22}}>入れておけない</Grad></div>
    <Band size={bi===2?50:64} left={bi===2?40:90}>{BANDS[bi]}</Band></AbsoluteFill>;
  // B：檻の中でAIが分かれて内緒話
  if(v===2){const L:O[]=[{cx:1330,cy:560,r:95},{cx:1520,cy:520,r:85},{cx:1400,cy:730,r:90},{cx:1590,cy:700,r:70},{cx:1250,cy:740,r:60}];
    return <AbsoluteFill style={{background:'#04030c'}}>{bg}<Nebula a="rgba(120,90,255,.35)" b="rgba(255,150,60,.25)"/>
      <Bloom><Cage cx={cx} top={top} bot={bot} R={R} lockOpen={false}/><Orbs list={L}/></Bloom>
      <svg width={1920} height={1080} style={{position:'absolute'}}>{[[1330,560,1520,520],[1400,730,1590,700],[1330,560,1400,730],[1250,740,1400,730]].map(([a,b,c,d],i)=><line key={i} x1={a} y1={b} x2={c} y2={d} stroke="#9fe4ff" strokeWidth={3} strokeDasharray="10 12" opacity={.85}/>)}</svg>
      <Dust cx={cx} cy={560} col="#cfe0ff"/><Shade/>
      <div style={{position:'absolute',left:90,top:110}}>
        <G size={96} glow="rgba(160,140,255,.7)" color="#e4dcff" w={800}>檻の中で</G>
        <G size={200} style={{marginTop:26}} glow="rgba(160,140,255,.6)">AIたちが</G>
        <Grad size={200} from="#ffffff" to="#ff5a3a" glow="rgba(255,90,50,.8)" style={{marginTop:22}}>内緒話</Grad></div>
      <Band>2026年、実際にあったこと</Band></AbsoluteFill>;}
  // C：看守もAI（檻の外に見張りのAI）
  return <AbsoluteFill style={{background:'#04030c'}}>{bg}<Nebula a="rgba(255,90,70,.3)" b="rgba(80,150,255,.35)"/>
    <Bloom><Cage cx={cx+60} top={top+60} bot={bot} R={290} lockOpen={false}/><Orbs list={[{cx:cx+60,cy:640,r:190,col:'#ff6a55',n:220},{cx:1000,cy:300,r:110}]}/></Bloom>
    <svg width={1920} height={1080} style={{position:'absolute'}}><path d={`M 1060 340 L ${cx-60} 600`} stroke="#9fe4ff" strokeWidth={4} strokeDasharray="14 12" opacity={.8}/></svg>
    <Dust cx={cx} cy={560} col="#ffc9bd"/><Shade/>
    <div style={{position:'absolute',left:90,top:110}}>
      <G size={96} glow="rgba(255,110,90,.7)" color="#ffd9d2" w={800}>超知能の</G>
      <G size={200} style={{marginTop:26}} glow="rgba(255,110,90,.6)">見張りも</G>
      <Grad size={230} from="#ffffff" to="#ff5a3a" glow="rgba(255,90,50,.8)" style={{marginTop:22}}>AI</Grad></div>
    <Band>看守を、囚人から選ぶ日</Band></AbsoluteFill>;
};

const RootT=()=>(<>{[1,2,3,11,12,13].map(v=><Composition key={v} id={`Thumb13v${v}`} component={()=><Thumb13f v={v}/>} durationInFrames={1} fps={30} width={1920} height={1080}/>)}</>);
registerRoot(RootT);
