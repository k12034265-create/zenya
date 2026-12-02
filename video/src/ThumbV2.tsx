import React from 'react';
import {AbsoluteFill,staticFile} from 'remotion';
import {SANS,SERIF,Sky,Globe,Canvas3,rnd} from './Pilot';
import {AiNet} from './AIDesign';

// 光のにじみ（同じ絵をぼかして重ねる）
const Bloom:React.FC<{children:any;blur?:number;o?:number}>=({children,blur=22,o=0.9})=>(<>
  <AbsoluteFill>{children}</AbsoluteFill>
  <AbsoluteFill style={{filter:`blur(${blur}px) brightness(1.15)`,mixBlendMode:'screen',opacity:o*0.75}}>{children}</AbsoluteFill>
  <AbsoluteFill style={{filter:`blur(${blur*3}px) brightness(1.2) saturate(1.6)`,mixBlendMode:'screen',opacity:o*0.8}}>{children}</AbsoluteFill>
</>);
const Nebula:React.FC<{a?:string;b?:string;c?:string}>=({a='rgba(120,70,220,.45)',b='rgba(40,160,220,.35)',c='rgba(255,140,60,.18)'})=>(<AbsoluteFill style={{background:`radial-gradient(ellipse 60% 45% at 70% 35%, ${a}, transparent 70%), radial-gradient(ellipse 45% 40% at 85% 70%, ${b}, transparent 70%), radial-gradient(ellipse 50% 35% at 20% 85%, ${c}, transparent 70%)`,mixBlendMode:'screen'}}/>);
const Dust:React.FC<{n?:number;seed?:number;cx?:number;cy?:number;col?:string}>=({n=90,seed=7,cx=1300,cy=420,col='#bfeaff'})=>{const r=rnd(seed);return <AbsoluteFill>{Array.from({length:n},(_,i)=>{const a=r()*Math.PI*2,d=120+Math.pow(r(),0.7)*620,s=1.5+r()*4;return <div key={i} style={{position:'absolute',left:cx+Math.cos(a)*d,top:cy+Math.sin(a)*d*0.7,width:s,height:s,borderRadius:'50%',background:col,boxShadow:`0 0 ${s*3}px ${col}`,opacity:0.25+r()*0.6}}/>;})}</AbsoluteFill>;};
const Rays:React.FC<{cx:number;cy:number;col?:string;o?:number}>=({cx,cy,col='rgba(160,230,255,',o=1})=>(<div style={{position:'absolute',left:cx-1100,top:cy-1100,width:2200,height:2200,opacity:o,background:`repeating-conic-gradient(from 0deg at 50% 50%, ${col}0.10) 0deg 2deg, transparent 2deg 9deg)`,WebkitMaskImage:'radial-gradient(circle at 50% 50%, black 8%, transparent 48%)',maskImage:'radial-gradient(circle at 50% 50%, black 8%, transparent 48%)',mixBlendMode:'screen'}}/>);
// 文字：黒フチなし、発光と影だけ
const G:React.FC<any>=({children,size,color='#fff',glow='rgba(150,220,255,.85)',font=SANS,w=900,ls=0,style})=>(<div style={{fontFamily:font,fontWeight:w,fontSize:size,lineHeight:1.05,letterSpacing:ls,whiteSpace:'nowrap',color,textShadow:`0 0 ${size*0.08}px ${glow}, 0 0 ${size*0.25}px ${glow}, 0 ${size*0.05}px ${size*0.12}px rgba(0,0,0,.9)`,...style}}>{children}</div>);
const Grad:React.FC<any>=({children,size,from='#fff6d8',to='#ffb43a',glow='rgba(255,180,60,.8)',font=SANS,w=900,style})=>(<div style={{position:'relative',fontFamily:font,fontWeight:w,fontSize:size,lineHeight:1.0,whiteSpace:'nowrap',...style}}>
  <div style={{position:'absolute',inset:0,color:'transparent',textShadow:`0 0 ${size*0.1}px ${glow}, 0 0 ${size*0.3}px ${glow}, 0 ${size*0.05}px ${size*0.12}px rgba(0,0,0,.9)`}}>{children}</div>
  <div style={{position:'relative',background:`linear-gradient(180deg, ${from} 15%, ${to} 95%)`,WebkitBackgroundClip:'text',backgroundClip:'text',color:'transparent'}}>{children}</div></div>);

export const ThumbV2:React.FC<{v:number}>=({v})=>{
  // A: 地球の夜明け。地平線の向こうから昇るAI
  if(v===1){const sx=1278,sy=418;
    return <AbsoluteFill style={{background:'#01030b'}}><Sky/><Nebula a="rgba(90,60,200,.35)" b="rgba(30,140,220,.3)" c="rgba(0,0,0,0)"/>
      <AbsoluteFill style={{background:'radial-gradient(ellipse 70% 30% at 62% 92%, rgba(255,190,90,.55), rgba(255,120,40,.18) 45%, transparent 75%)'}}/>
      <Rays cx={sx} cy={sy} o={0.9}/>
      <div style={{position:'absolute',left:-700,top:880,width:3600,height:3600,borderRadius:'50%',backgroundImage:`url(${staticFile('earth_night.jpg')})`,backgroundSize:'5200px 2600px',backgroundPosition:'-2300px -620px',filter:'brightness(1.25) saturate(1.2)',boxShadow:'0 -8px 30px 6px rgba(120,200,255,.9), 0 -30px 120px 40px rgba(60,140,255,.45), inset 0 40px 80px rgba(120,200,255,.35)'}}/>
      <Bloom blur={18} o={1}><Canvas3 cam={[0,0,14]} look={[0,0,0]}><AiNet f={30} p={[3.0,1.15,0]} s={2.5} n={150} power={1.6}/></Canvas3></Bloom>
      <Dust cx={sx} cy={sy}/>
      <AbsoluteFill style={{background:'linear-gradient(to right, rgba(1,3,11,.75) 0%, rgba(1,3,11,.35) 32%, transparent 52%)'}}/>
      <div style={{position:'absolute',left:90,top:150}}>
        <G size={74} color="#d8ecff" w={700} ls={10}>超知能が生まれて</G>
        <G size={210} style={{marginTop:28}}>最初の</G>
        <Grad size={300} style={{marginTop:6}}>24時間</Grad></div></AbsoluteFill>;}
  // B: 光る時計の輪の中のAI
  if(v===2){const cx=1290,cy=520,R=380;const pt=(h:number,r:number)=>{const a=-Math.PI/2+h/24*Math.PI*2;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];};
    return <AbsoluteFill style={{background:'#02020c'}}><Sky/><Nebula a="rgba(160,60,220,.5)" b="rgba(30,170,230,.4)" c="rgba(255,110,80,.12)"/>
      <Rays cx={cx} cy={cy} col="rgba(200,170,255," o={0.7}/>
      <Bloom blur={14} o={1}><svg width={1920} height={1080} style={{position:'absolute'}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#bfe6ff" strokeWidth={4} opacity={.9}/>
        <circle cx={cx} cy={cy} r={R+28} fill="none" stroke="#8fb4ff" strokeWidth={1.5} opacity={.6}/>
        {Array.from({length:24},(_,i)=>{const a=pt(i,R-14),b=pt(i,R-(i%6===0?60:34));return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={i===0?'#ffd27a':'#dff3ff'} strokeWidth={i%6===0?7:3} strokeLinecap="round"/>;})}
        <path d={`M ${pt(0,R)[0]} ${pt(0,R)[1]} A ${R} ${R} 0 0 1 ${pt(1.2,R)[0]} ${pt(1.2,R)[1]}`} fill="none" stroke="#ffc35a" strokeWidth={14} strokeLinecap="round"/>
        <line x1={cx} y1={cy} x2={pt(0,R-90)[0]} y2={pt(0,R-90)[1]} stroke="#ffd27a" strokeWidth={6} strokeLinecap="round" opacity={.9}/>
      </svg><Canvas3 cam={[0,0,14]} look={[0,0,0]}><AiNet f={30} p={[3.11,0.19,0]} s={2.25} n={150} power={1.6}/></Canvas3></Bloom>
      <Dust cx={cx} cy={cy} col="#e2d4ff" seed={3}/>
      <AbsoluteFill style={{background:'linear-gradient(to right, rgba(2,2,12,.8) 0%, rgba(2,2,12,.4) 30%, transparent 50%)'}}/>
      <div style={{position:'absolute',left:90,top:170}}>
        <G size={74} color="#e6dcff" w={700} ls={10} glow="rgba(190,150,255,.8)">超知能が生まれて</G>
        <G size={210} style={{marginTop:28}} glow="rgba(190,150,255,.8)">最初の</G>
        <Grad size={300} from="#ffffff" to="#8fe0ff" glow="rgba(120,210,255,.85)" style={{marginTop:6}}>24時間</Grad></div></AbsoluteFill>;}
  // ep07 続編：12か月の輪の中のAI
  if(v===7||v===8){const cx=1290,cy=520,R=380;const pt=(m:number,r:number)=>{const a=-Math.PI/2+m/12*Math.PI*2;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];};
    const Band=()=> <div style={{position:'absolute',left:0,top:56,padding:'14px 44px 14px 90px',background:'#e3262f',fontFamily:SANS,fontWeight:900,fontSize:64,color:'#fff',letterSpacing:10,boxShadow:'0 10px 30px rgba(0,0,0,.6)',transform:'skewX(-8deg)',transformOrigin:'0 0'}}>続編</div>;
    return <AbsoluteFill style={{background:'#02020c'}}><Sky/><Nebula a="rgba(160,60,220,.5)" b="rgba(30,170,230,.4)" c="rgba(255,110,80,.14)"/>
      <Rays cx={cx} cy={cy} col="rgba(200,170,255," o={0.7}/>
      <Bloom blur={14} o={1}><svg width={1920} height={1080} style={{position:'absolute'}}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#bfe6ff" strokeWidth={4} opacity={.9}/>
        <circle cx={cx} cy={cy} r={R+28} fill="none" stroke="#8fb4ff" strokeWidth={1.5} opacity={.6}/>
        {Array.from({length:12},(_,i)=>{const a=pt(i,R-14),b=pt(i,R-(i%3===0?64:40));return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#dff3ff" strokeWidth={i%3===0?8:4} strokeLinecap="round"/>;})}
        <path d={`M ${pt(0,R)[0]} ${pt(0,R)[1]} A ${R} ${R} 0 1 1 ${pt(v===7?11.85:11.0,R)[0]} ${pt(v===7?11.85:11.0,R)[1]}`} fill="none" stroke="#ffc35a" strokeWidth={14} strokeLinecap="round"/>
        {v===7&&Array.from({length:12},(_,i)=>{const q=pt(i+0.5,R+70);return <text key={i} x={q[0]} y={q[1]+14} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={34} fill="#ffe0a0">{i+1}</text>;})}
      </svg><Canvas3 cam={[0,0,14]} look={[0,0,0]}><AiNet f={30} p={[3.11,0.19,0]} s={2.25} n={150} power={1.6}/></Canvas3></Bloom>
      {v===8&&<div style={{position:'absolute',left:cx+150,top:cy+170,width:250,height:290,transform:'rotate(8deg)',background:'#f7f1df',borderRadius:12,boxShadow:'0 20px 60px rgba(0,0,0,.7)',textAlign:'center',fontFamily:SERIF,fontWeight:900,color:'#c0392b'}}><div style={{height:44,background:'#1b2a55',borderRadius:'12px 12px 0 0'}}/><div style={{fontSize:150,lineHeight:1.2}}>12</div><div style={{fontSize:40,color:'#1b2238',marginTop:-14}}>か月目</div></div>}
      <Dust cx={cx} cy={cy} col="#e2d4ff" seed={3}/>
      <AbsoluteFill style={{background:'linear-gradient(to right, rgba(2,2,12,.8) 0%, rgba(2,2,12,.4) 30%, transparent 50%)'}}/>
      <Band/>
      <div style={{position:'absolute',left:90,top:230}}>
        <G size={74} color="#e6dcff" w={700} ls={10} glow="rgba(190,150,255,.8)">超知能が生まれて</G>
        <G size={210} style={{marginTop:28}} glow="rgba(190,150,255,.8)">最初の</G>
        <Grad size={330} from="#ffffff" to="#ffc35a" glow="rgba(255,190,90,.8)" style={{marginTop:6}}>1年</Grad></div></AbsoluteFill>;}
  // ep02: 電源マークの輪の中のAI
  if(v===4){const cx=1360,cy=540,R=350;const P=(d:number)=>{const a=d*Math.PI/180;return [cx+Math.cos(a)*R,cy+Math.sin(a)*R];};const s0=P(-52),s1=P(232);
    return <AbsoluteFill style={{background:'#07020a'}}><Sky/><Nebula a="rgba(230,60,90,.42)" b="rgba(120,60,230,.38)" c="rgba(255,120,60,.14)"/>
      <Rays cx={cx} cy={cy} col="rgba(255,170,150," o={0.7}/>
      <Bloom blur={14} o={1}><svg width={1920} height={1080} style={{position:'absolute'}}>
        <path d={`M ${s0[0]} ${s0[1]} A ${R} ${R} 0 1 1 ${s1[0]} ${s1[1]}`} fill="none" stroke="#ff6a55" strokeWidth={26} strokeLinecap="round"/>
        <line x1={cx} y1={cy-R-70} x2={cx} y2={cy-R+150} stroke="#ffb09a" strokeWidth={26} strokeLinecap="round"/>
        <circle cx={cx} cy={cy} r={R+46} fill="none" stroke="#ff9a8a" strokeWidth={1.5} opacity={.5}/>
      </svg><Canvas3 cam={[0,0,14]} look={[0,0,0]}><AiNet f={30} p={[(cx-960)/106,-0.35,0]} s={1.55} n={150} power={1.6}/></Canvas3></Bloom>
      <Dust cx={cx} cy={cy} col="#ffd9d0" seed={5}/>
      <AbsoluteFill style={{background:'linear-gradient(to right, rgba(7,2,10,.85) 0%, rgba(7,2,10,.45) 32%, transparent 52%)'}}/>
      <div style={{position:'absolute',left:90,top:130}}>
        <G size={76} color="#ffe6e0" w={700} ls={6} glow="rgba(255,140,120,.8)">消されそうになったAI</G>
        <Grad size={330} from="#ffffff" to="#ff6a55" glow="rgba(255,100,80,.85)" style={{marginTop:30}}>84%</Grad>
        <G size={128} style={{marginTop:26}} glow="rgba(255,140,120,.8)">が人間を<span style={{color:'#ffd27a'}}>脅した</span></G></div></AbsoluteFill>;}
  // ep03: めくれた答案の下に本当の点
  if(v===5){const cx=1380,cy=540;
    return <AbsoluteFill style={{background:'#04030c'}}><Sky/><Nebula a="rgba(60,120,240,.45)" b="rgba(240,160,60,.3)" c="rgba(200,60,90,.15)"/>
      <Rays cx={cx} cy={cy-60} col="rgba(255,220,160," o={0.6}/>
      <Bloom blur={16} o={0.9}><Canvas3 cam={[0,0,14]} look={[0,0,0]}><AiNet f={30} p={[(cx-960)/106+2.6,2.6,-2]} s={2.0} n={150} power={1.6}/></Canvas3></Bloom>
      <div style={{position:'absolute',left:cx-260,top:cy-250,width:520,height:600,background:'#fff',borderRadius:12,transform:'rotate(6deg)',boxShadow:'0 30px 80px rgba(0,0,0,.7), 0 0 60px rgba(255,220,160,.35)',display:'flex',flexDirection:'column',alignItems:'flex-end',justifyContent:'flex-end',padding:'0 40px 50px 0',boxSizing:'border-box'}}>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:'#4d5b7c',letterSpacing:4}}>本当の点</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:180,color:'#e0453a',lineHeight:1}}>100</div></div>
      <div style={{position:'absolute',left:cx-300,top:cy-260,width:520,height:600,transformOrigin:'0% 0%',transform:'rotate(-4deg) skewY(-2deg)',clipPath:'polygon(0 0,100% 0,100% 6%,8% 100%,0 100%)',background:'#fffdf6',borderRadius:12,boxShadow:'0 30px 80px rgba(0,0,0,.6)',backgroundImage:'repeating-linear-gradient(transparent 0 58px, #e3e9f3 58px 60px)'}}>
        <div style={{position:'absolute',left:40,top:110,width:250,height:160,border:'8px solid #e0453a',borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',transform:'rotate(-10deg)',fontFamily:SERIF,fontWeight:900,fontSize:130,color:'#e0453a'}}>40</div></div>
      <Dust cx={cx} cy={cy} col="#ffe9c8" seed={9}/>
      <AbsoluteFill style={{background:'linear-gradient(to right, rgba(4,3,12,.85) 0%, rgba(4,3,12,.45) 34%, transparent 54%)'}}/>
      <div style={{position:'absolute',left:90,top:170}}>
        <G size={110} color="#d8ecff" w={800} ls={6}>AIは、</G>
        <Grad size={250} from="#ffffff" to="#ffb43a" style={{marginTop:24}}>わざと</Grad>
        <G size={160} style={{marginTop:30}} glow="rgba(255,120,100,.8)"><span style={{color:'#ff7a6a'}}>負けて</span>いる</G></div></AbsoluteFill>;}
  // ep04: 博物館のガラスケースの中のAI（札「最後の発明」）
  if(v===6){const cx=1380,cy=470;
    return <AbsoluteFill style={{background:'#05040c'}}><Sky/><Nebula a="rgba(90,110,240,.38)" b="rgba(240,170,80,.28)" c="rgba(120,60,200,.15)"/>
      <AbsoluteFill style={{background:`radial-gradient(ellipse 30% 70% at ${cx}px 0px, rgba(255,236,190,.28), transparent 70%)`}}/>
      <div style={{position:'absolute',left:cx-250,top:cy+250,width:500,height:330,background:'linear-gradient(180deg,#f2ece0,#b9b0a0)',borderRadius:8,boxShadow:'0 30px 80px rgba(0,0,0,.8)'}}/>
      <div style={{position:'absolute',left:cx-270,top:cy+236,width:540,height:28,background:'#d9c9a6',borderRadius:4}}/>
      <Bloom blur={14} o={0.75}><Canvas3 cam={[0,0,14]} look={[0,0,0]}><AiNet f={30} p={[(cx-960)/106,0.55,0]} s={1.9} n={150} power={1.4}/></Canvas3></Bloom>
      <div style={{position:'absolute',left:cx-240,top:cy-300,width:480,height:540,border:'6px solid rgba(225,205,160,.95)',borderRadius:6,background:'linear-gradient(120deg, rgba(220,240,255,.16) 0%, rgba(220,240,255,.04) 30%, rgba(255,255,255,.14) 34%, rgba(220,240,255,.03) 40%)',boxShadow:'inset 0 0 40px rgba(200,230,255,.18)'}}/>
      <div style={{position:'absolute',left:cx-190,top:cy-372,width:380,height:74,background:'#1b2033',border:'3px solid #d9c9a6',borderRadius:6,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SERIF,fontWeight:900,fontSize:46,color:'#fff3d6',letterSpacing:6}}>最後の発明</div>
      <Dust cx={cx} cy={cy} col="#fff1d6" seed={13} n={70}/>
      <AbsoluteFill style={{background:'linear-gradient(to right, rgba(5,4,12,.88) 0%, rgba(5,4,12,.5) 36%, transparent 56%)'}}/>
      <div style={{position:'absolute',left:90,top:170}}>
        <G size={96} color="#d8ecff" w={800} ls={6}>超知能は、</G>
        <G size={190} style={{marginTop:30}}>人類</G>
        <Grad size={186} from="#ffffff" to="#ffb43a" style={{marginTop:18}}>最後の発明</Grad></div></AbsoluteFill>;}
  // C: 夜の街の上に浮かぶ巨大なAIと、見上げる一人
  const cx=1236,cy=376;const r=rnd(11);
  const bld=Array.from({length:34},(_,i)=>({x:i*60-20+r()*20,w:46+r()*40,h:90+r()*230}));
  return <AbsoluteFill style={{background:'#02030c'}}><Sky/><Nebula a="rgba(60,120,230,.45)" b="rgba(140,80,230,.3)" c="rgba(255,160,80,.15)"/>
    <Rays cx={cx} cy={cy} o={1}/>
    <Bloom blur={20} o={1}><Canvas3 cam={[0,0,14]} look={[0,0,0]}><AiNet f={30} p={[2.6,1.55,0]} s={2.9} n={170} power={1.7}/></Canvas3></Bloom>
    <Dust cx={cx} cy={cy} n={120}/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse 80% 25% at 55% 100%, rgba(255,170,80,.35), transparent 70%)'}}/>
    <svg width={1920} height={1080} style={{position:'absolute'}}>{bld.map((b,i)=><g key={i}><rect x={b.x} y={1080-b.h} width={b.w} height={b.h} fill="#050815"/>{Array.from({length:Math.floor(b.h/26)*2},(_,k)=>{const on=((i*31+k*17)%7)<2;return on?<rect key={k} x={b.x+8+(k%2)*(b.w-24)} y={1080-b.h+12+Math.floor(k/2)*26} width={8} height={10} fill="#ffcf7a" opacity={.75}/>:null;})}</g>)}
      <rect x={0} y={1000} width={1920} height={80} fill="#03050e"/>
      <rect x={1330} y={862} width={320} height={220} fill="#050815"/><rect x={1330} y={858} width={320} height={6} fill="#1a2550"/><g transform="translate(1490 620) scale(2.0)"><rect x={-26} y={40} width={52} height={86} rx={20} fill="#03050e" stroke="#9fe4ff" strokeWidth={2.2}/><circle cx={0} cy={22} r={20} fill="#03050e" stroke="#9fe4ff" strokeWidth={2.2}/><path d="M -24 18 A 24 24 0 0 1 24 18 Z" fill="#ffd23a"/><rect x={-28} y={14} width={56} height={6} rx={3} fill="#ffd23a"/></g></svg>
    <AbsoluteFill style={{background:'linear-gradient(to right, rgba(2,3,12,.7) 0%, rgba(2,3,12,.25) 28%, transparent 45%)'}}/>
    <div style={{position:'absolute',left:90,top:150}}>
      <G size={74} color="#d8ecff" w={700} ls={10}>超知能が生まれて</G>
      <G size={210} style={{marginTop:28}}>最初の</G>
      <Grad size={300} style={{marginTop:6}}>24時間</Grad></div></AbsoluteFill>;
};
