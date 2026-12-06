// 11本目のサムネ候補（1本目の型：左に大きい文字、右に主役の絵）
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SANS,SERIF,Sky,Canvas3,rnd} from './Pilot';
import {AiNet} from './AIDesign';

const Bloom:React.FC<{children:any;blur?:number;o?:number}>=({children,blur=22,o=0.9})=>(<>
  <AbsoluteFill>{children}</AbsoluteFill>
  <AbsoluteFill style={{filter:`blur(${blur}px) brightness(1.15)`,mixBlendMode:'screen',opacity:o*0.6}}>{children}</AbsoluteFill>
  <AbsoluteFill style={{filter:`blur(${blur*3}px) brightness(1.2) saturate(1.6)`,mixBlendMode:'screen',opacity:o*0.6}}>{children}</AbsoluteFill>
</>);
const Nebula:React.FC<{a?:string;b?:string;c?:string}>=({a='rgba(120,70,220,.45)',b='rgba(40,160,220,.35)',c='rgba(255,140,60,.18)'})=>(<AbsoluteFill style={{background:`radial-gradient(ellipse 60% 45% at 70% 35%, ${a}, transparent 70%), radial-gradient(ellipse 45% 40% at 85% 70%, ${b}, transparent 70%), radial-gradient(ellipse 50% 35% at 20% 85%, ${c}, transparent 70%)`,mixBlendMode:'screen'}}/>);
const Dust:React.FC<{n?:number;seed?:number;cx?:number;cy?:number;col?:string}>=({n=90,seed=7,cx=1300,cy=420,col='#bfeaff'})=>{const r=rnd(seed);return <AbsoluteFill>{Array.from({length:n},(_,i)=>{const a=r()*Math.PI*2,d=120+Math.pow(r(),0.7)*620,s=1.5+r()*4;return <div key={i} style={{position:'absolute',left:cx+Math.cos(a)*d,top:cy+Math.sin(a)*d*0.7,width:s,height:s,borderRadius:'50%',background:col,boxShadow:`0 0 ${s*3}px ${col}`,opacity:0.25+r()*0.6}}/>;})}</AbsoluteFill>;};
const Rays:React.FC<{cx:number;cy:number;col?:string;o?:number}>=({cx,cy,col='rgba(160,230,255,',o=1})=>(<div style={{position:'absolute',left:cx-1100,top:cy-1100,width:2200,height:2200,opacity:o,background:`repeating-conic-gradient(from 0deg at 50% 50%, ${col}0.10) 0deg 2deg, transparent 2deg 9deg)`,WebkitMaskImage:'radial-gradient(circle at 50% 50%, black 8%, transparent 48%)',maskImage:'radial-gradient(circle at 50% 50%, black 8%, transparent 48%)',mixBlendMode:'screen'}}/>);
const G:React.FC<any>=({children,size,color='#fff',glow='rgba(150,220,255,.85)',font=SANS,w=900,ls=0,style})=>(<div style={{fontFamily:font,fontWeight:w,fontSize:size,lineHeight:1.05,letterSpacing:ls,whiteSpace:'nowrap',color,textShadow:`0 0 ${size*0.06}px ${glow}, 0 0 ${size*0.2}px ${glow}, 0 ${size*0.05}px ${size*0.12}px rgba(0,0,0,.9)`,...style}}>{children}</div>);
const Grad:React.FC<any>=({children,size,from='#fff6d8',to='#ffb43a',glow='rgba(255,180,60,.8)',font=SANS,w=900,ls=0,style})=>(<div style={{position:'relative',fontFamily:font,fontWeight:w,fontSize:size,lineHeight:1.0,letterSpacing:ls,whiteSpace:'nowrap',...style}}>
  <div style={{position:'absolute',inset:0,color:'transparent',textShadow:`0 0 ${size*0.08}px ${glow}, 0 0 ${size*0.24}px ${glow}, 0 ${size*0.05}px ${size*0.12}px rgba(0,0,0,.9)`}}>{children}</div>
  <div style={{position:'relative',background:`linear-gradient(180deg, ${from} 15%, ${to} 95%)`,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent'}}>{children}</div></div>);
const Shade:React.FC<{c?:string}>=({c='2,2,12'})=><AbsoluteFill style={{background:`linear-gradient(to right, rgba(${c},.85) 0%, rgba(${c},.5) 32%, transparent 54%)`}}/>;
// 3Dの球を画面の(cx,cy)に置く（カメラz=14・fov40のとき 1単位=約106px）
const U=1080/(2*14*Math.tan(20*Math.PI/180));
const Orb:React.FC<{cx:number;cy:number;r:number;col?:string;n?:number}>=({cx,cy,r,col,n=150})=><Canvas3 cam={[0,0,14]} look={[0,0,0]}><AiNet f={30} p={[(cx-960)/U,(540-cy)/U,0]} s={r/U} n={n} power={1.6} {...(col?{col}:{})}/></Canvas3>;

export const Thumb11:React.FC<{v:number}>=({v})=>{
  // A：電球の中のAI
  if(v===1){const cx=1490,cy=440,R=320;const a0=58*Math.PI/180;const bx=Math.sin(a0)*R*0.62,by=cy+Math.cos(a0)*R+80;const lx=cx-Math.sin(a0)*R,rx=cx+Math.sin(a0)*R,ly=cy+Math.cos(a0)*R;
    return <AbsoluteFill style={{background:'#02020c'}}><Sky/><Nebula a="rgba(160,60,220,.5)" b="rgba(30,170,230,.4)" c="rgba(255,110,80,.12)"/>
      <Rays cx={cx} cy={cy} col="rgba(255,220,150," o={0.7}/>
      <Bloom blur={14} o={1}><svg width={1920} height={1080} style={{position:'absolute'}}>
        <path d={`M ${lx} ${ly} A ${R} ${R} 0 1 1 ${rx} ${ly} Q ${cx+bx+30} ${ly+50} ${cx+bx} ${by} L ${cx-bx} ${by} Q ${cx-bx-30} ${ly+50} ${lx} ${ly} Z`} fill="rgba(255,225,150,.07)" stroke="#ffe7b0" strokeWidth={9} strokeLinejoin="round"/>
        {[0,1,2].map(i=><rect key={i} x={cx-bx+6+i*8} y={by+18+i*46} width={2*bx-12-i*16} height={30} rx={14} fill="#ffc35a"/>)}
        <path d={`M ${cx-60} ${by+160} Q ${cx} ${by+215} ${cx+60} ${by+160} Z`} fill="#ffc35a"/>
        <path d={`M ${cx-70} ${by} L ${cx-40} ${cy+150} M ${cx+70} ${by} L ${cx+40} ${cy+150}`} stroke="#ffd98a" strokeWidth={5} fill="none" opacity={.8}/>
      </svg><Orb cx={cx} cy={cy} r={230}/></Bloom>
      <Dust cx={cx} cy={cy} col="#ffe9c0" seed={3}/><Shade/>
      <div style={{position:'absolute',left:90,top:150}}>
        <G size={74} color="#e6dcff" w={700} ls={8} glow="rgba(190,150,255,.8)">超知能が生まれたら</G>
        <G size={150} style={{marginTop:34}} glow="rgba(190,150,255,.8)">発明するのは</G>
        <G size={190} style={{marginTop:20}} glow="rgba(190,150,255,.8)">もう</G>
        <Grad size={178} from="#ffffff" to="#ffc35a" glow="rgba(255,190,90,.8)" style={{marginTop:6}}>人間じゃない</Grad></div></AbsoluteFill>;}
  // B：年の輪と「2030年代」の札
  if(v===2){const cx=1330,cy=500,R=370;const pt=(k:number,r:number)=>{const a=-Math.PI/2+k/12*Math.PI*2;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];};
    return <AbsoluteFill style={{background:'#02020c'}}><Sky/><Nebula a="rgba(160,60,220,.5)" b="rgba(30,170,230,.4)" c="rgba(255,110,80,.14)"/>
      <Rays cx={cx} cy={cy} col="rgba(200,170,255," o={0.7}/>
      <Bloom blur={14} o={1}><svg width={1920} height={1080} style={{position:'absolute'}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#bfe6ff" strokeWidth={4} opacity={.9}/>
        <circle cx={cx} cy={cy} r={R+28} fill="none" stroke="#8fb4ff" strokeWidth={1.5} opacity={.6}/>
        {Array.from({length:12},(_,i)=>{const a=pt(i,R-14),b=pt(i,R-(i%3===0?64:40));return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#dff3ff" strokeWidth={i%3===0?8:4} strokeLinecap="round"/>;})}
        <path d={`M ${pt(0,R)[0]} ${pt(0,R)[1]} A ${R} ${R} 0 1 1 ${pt(10.6,R)[0]} ${pt(10.6,R)[1]}`} fill="none" stroke="#ffc35a" strokeWidth={14} strokeLinecap="round"/>
      </svg><Orb cx={cx} cy={cy} r={235}/></Bloom>
      <Dust cx={cx} cy={cy} col="#e2d4ff" seed={3}/><Shade/>
      <div style={{position:'absolute',left:cx+130,top:cy+150,width:330,transform:'rotate(7deg)',background:'#f7f1df',borderRadius:14,boxShadow:'0 20px 60px rgba(0,0,0,.7)',textAlign:'center',overflow:'hidden'}}>
        <div style={{background:'#e3262f',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:44,padding:'8px 0',letterSpacing:6}}>予測</div>
        <div style={{fontFamily:SERIF,fontWeight:900,fontSize:140,color:'#1b2238',lineHeight:1.15}}>2030</div>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:56,color:'#1b2238',marginTop:-12,paddingBottom:14}}>年代</div></div>
      <div style={{position:'absolute',left:90,top:130}}>
        <G size={70} color="#e6dcff" w={700} ls={4} glow="rgba(190,150,255,.8)">AIを作る本人たちの予測</G>
        <G size={170} style={{marginTop:34}} glow="rgba(190,150,255,.8)">人類の</G>
        <G size={200} style={{marginTop:14}} glow="rgba(190,150,255,.8)">発明が</G>
        <Grad size={250} from="#ffffff" to="#ffc35a" glow="rgba(255,190,90,.8)" style={{marginTop:14}}>終わる</Grad></div></AbsoluteFill>;}
  // C：赤い球と小さな人（最後のオチに合わせた怖い版）
  const cx=1480,cy=420;const hx=1300,hy=1066;
  return <AbsoluteFill style={{background:'#07020a'}}><Sky/><AbsoluteFill style={{background:'rgba(10,0,6,.45)'}}/><Nebula a="rgba(230,50,60,.45)" b="rgba(120,40,160,.3)" c="rgba(255,90,50,.10)"/>
    <Rays cx={cx} cy={cy} col="rgba(255,150,130," o={0.6}/>
    <Bloom blur={16} o={1}><Orb cx={cx} cy={cy} r={350} col="#ff6a55" n={230}/></Bloom>
    <Dust cx={cx} cy={cy} col="#ffc9bd" seed={5}/>
    <AbsoluteFill style={{background:'linear-gradient(to top, rgba(4,0,4,.95) 0%, rgba(4,0,4,.5) 14%, transparent 30%)'}}/>
    <svg width={1920} height={1080} style={{position:'absolute'}}>
      <ellipse cx={hx} cy={hy-6} rx={120} ry={12} fill="rgba(255,90,70,.25)"/>
      <g fill="#050106" stroke="rgba(255,130,110,.8)" strokeWidth={2.5} strokeLinejoin="round">
        <circle cx={hx} cy={hy-196} r={21}/>
        <path d={`M ${hx-30} ${hy-164} Q ${hx} ${hy-176} ${hx+30} ${hy-164} Q ${hx+40} ${hy-160} ${hx+42} ${hy-146} L ${hx+46} ${hy-78} L ${hx+34} ${hy-76} L ${hx+29} ${hy-136} L ${hx+25} ${hy-84} L ${hx+23} ${hy} L ${hx+5} ${hy} L ${hx} ${hy-78} L ${hx-5} ${hy} L ${hx-23} ${hy} L ${hx-25} ${hy-84} L ${hx-29} ${hy-136} L ${hx-34} ${hy-76} L ${hx-46} ${hy-78} L ${hx-42} ${hy-146} Q ${hx-40} ${hy-160} ${hx-30} ${hy-164} Z`}/></g></svg>
    <Shade c="7,2,10"/>
    <div style={{position:'absolute',left:90,top:150}}>
      <G size={74} color="#ffd9d2" w={700} ls={8} glow="rgba(255,110,90,.7)">人類にとって</G>
      <G size={230} style={{marginTop:30}} glow="rgba(255,110,90,.6)">これが</G>
      <Grad size={190} from="#ffffff" to="#ff5a4a" glow="rgba(255,70,50,.8)" style={{marginTop:22}}>最後の発明</Grad></div>
    {v===4&&<div style={{position:'absolute',left:90,top:842,background:'#ffd84a',color:'#1a0a0a',fontFamily:SANS,fontWeight:900,fontSize:68,padding:'12px 34px',borderRadius:10,boxShadow:'0 12px 30px rgba(0,0,0,.7)',whiteSpace:'nowrap'}}>AIを作る本人たちの予測</div>}
    {v===5&&<div style={{position:'absolute',left:90,top:850}}><G size={92} color="#fff" glow="rgba(255,90,70,.7)">その先は、<span style={{color:'#ffd84a'}}>あなた次第</span></G></div>}
    {v===6&&<div style={{position:'absolute',left:90,top:842,background:'#ffd84a',color:'#1a0a0a',fontFamily:SANS,fontWeight:900,fontSize:68,padding:'12px 34px',borderRadius:10,boxShadow:'0 12px 30px rgba(0,0,0,.7)',whiteSpace:'nowrap'}}>2030年代、発明家はAIになる</div>}
  </AbsoluteFill>;
};
