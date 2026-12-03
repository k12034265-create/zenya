// 速報パターン 1本目：冒頭試作 v2（3D・シネマ寄り）
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {frames,SANS,SERIF,ease} from './Pilot';
import {S3} from './K7';
import {AiNet} from './AIDesign';
import {Box,Rack,Glow} from './Ep';
import {SK1,GAP,TAIL,RED,GOLD,SRC_ESSAY,Sub,SubLate,Chrome,Foot,Panel,USFlag,CountryTag,Count,V as V1,SFX} from './Sk1';

export const L2=SK1.map((s,k)=>k===0?{t:'AIの会社が、自分たちの次のAIづくりに、ブレーキをかけました。',v:5.67}:s);
const D=(i:number)=>frames(L2[i-1].v)+GAP;
export const durSk2=()=>L2.reduce((a,_,k)=>a+D(k+1),0)+TAIL;
export const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export const V3=(a:number[],b:number[],t:number)=>a.map((x,k)=>lerp(x,b[k],t)) as [number,number,number];

// ── 3D部品 ──
export const Fog:React.FC<{c?:string;n?:number;far?:number}>=({c='#03050c',n=6,far=30})=><fog attach="fog" args={[c,n,far]}/>;
export const Floor:React.FC<{c?:string}>=({c='#070b18'})=><mesh rotation={[-Math.PI/2,0,0]} position={[0,0,0]}><planeGeometry args={[80,80]}/><meshStandardMaterial color={c} roughness={0.55} metalness={0.3}/></mesh>;
export const Hall:React.FC<{on?:number}>=({on=1})=><group>{Array.from({length:14},(_,k)=>[-2.4,2.4].map(x=><Rack key={k+'_'+x} p={[x,0,6-k*1.25]} seed={3+k*2+(x>0?1:0)} on={on}/>))}
  {Array.from({length:10},(_,k)=><mesh key={'l'+k} position={[0,3.6,6-k*2.4]}><boxGeometry args={[3.4,0.04,0.12]}/><meshBasicMaterial color="#9fb8ff"/></mesh>)}</group>;
// 光の壁（ブレーキ）
export const RedWall:React.FC<{p:[number,number,number];h:number;o:number;w?:number}>=({p,h,o,w=3.6})=>(<group position={p}>
  <mesh position={[0,h/2,0]}><planeGeometry args={[w,h]}/><meshBasicMaterial color={RED} transparent opacity={0.22*o} side={THREE.DoubleSide} depthWrite={false}/></mesh>
  <mesh position={[0,h,0]}><boxGeometry args={[w,0.08,0.08]}/><meshBasicMaterial color="#ff6a6a" transparent opacity={o}/></mesh>
  <mesh position={[0,0.02,0]}><boxGeometry args={[w,0.05,0.12]}/><meshBasicMaterial color="#ff6a6a" transparent opacity={o}/></mesh>
  {[-w/2,w/2].map(x=><mesh key={x} position={[x,h/2,0]}><boxGeometry args={[0.07,h,0.07]}/><meshBasicMaterial color="#ff6a6a" transparent opacity={o}/></mesh>)}</group>);
// 輪（トーラス）
export const Ring:React.FC<{r:number;c:string;o?:number;t?:number;rot?:[number,number,number];p?:[number,number,number];arc?:number}>=({r,c,o=1,t=0.03,rot=[Math.PI/2,0,0],p=[0,0,0],arc=Math.PI*2})=>(<mesh position={p} rotation={rot}><torusGeometry args={[r,t,12,128,arc]}/><meshBasicMaterial color={c} transparent opacity={o}/></mesh>);
// 小さめの情報パネル（右下などに添える）
export const Info:React.FC<{f:number;x:number;y:number;w:number;head:string;src?:string;children:any;delay?:number}>=({f,x,y,w,head,src,children,delay=10})=>{const a=ease(f,delay,delay+12);
  return <div style={{position:'absolute',left:x,top:y,width:w,opacity:a,transform:`translateX(${(1-a)*40}px)`,background:'rgba(8,12,28,.82)',borderLeft:`6px solid ${RED}`,borderRadius:6,padding:'16px 24px 14px',fontFamily:SANS,color:'#fff',boxShadow:'0 14px 40px rgba(0,0,0,.5)',zIndex:12}}>
    <div style={{fontSize:24,fontWeight:800,color:'#c9d4ee',letterSpacing:1}}>{head}</div><div>{children}</div>
    {src&&<div style={{fontSize:16,color:'rgba(200,210,235,.7)',marginTop:8,whiteSpace:'nowrap'}}>{src}</div>}</div>;};
export const Vig:React.FC=()=><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,.55) 100%)',pointerEvents:'none'}}/>;

export const V:React.FC<{i:number;d:number}>=({i,d})=>{const f=useCurrentFrame();const u=Math.min(1,f/d);
  switch(i){
  // 1：サーバーホールを進む → 奥のAIの前に赤い壁が降りる
  case 1:{const cam=V3([0,1.7,9],[0,1.9,1.2],ease(f,0,d));const drop=ease(f,60,84);const wallY=lerp(5,0,drop);
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={cam} look={[0,1.9,-8]} fov={46} amb={0.25}><Fog n={4} far={26}/><Floor/><Hall/>
      <AiNet f={f} p={[0,2.0,-7]} s={1.15} n={110} power={1}/>
      <group position={[0,wallY,0]}><RedWall p={[0,0,-4.6]} h={3.4} o={drop} w={4.2}/></group>
      <pointLight position={[0,1.5,-4.4]} intensity={drop*18} color={RED} distance={9}/></S3><Vig/>
      <div style={{position:'absolute',left:0,right:0,top:600,textAlign:'center',fontFamily:SANS,fontWeight:900,opacity:ease(f,86,98)}}>
        <span style={{fontSize:110,color:'#fff',background:RED,padding:'0 36px',letterSpacing:10,boxShadow:'0 10px 40px rgba(0,0,0,.5)'}}>ブレーキ</span></div></AbsoluteFill>;}
  // 3：AIのまわりの6本の輪が止まる（6週間）
  case 3:{const th=f*0.004;return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[Math.sin(th)*7.5,2.6,Math.cos(th)*7.5]} look={[1.9,2.2,0]} fov={40} amb={0.3}><Fog n={6} far={24}/><Floor/>
      <AiNet f={f*0.4} p={[0,2.2,0]} s={1.1} n={110} power={0.8}/>
      {Array.from({length:6},(_,k)=>{const on=ease(f,10+k*7,18+k*7);return <Ring key={k} r={1.9+k*0.22} t={0.035} c={on>0.5?GOLD:'#3a4a78'} o={0.35+0.6*on} p={[0,2.2,0]} rot={[Math.PI/2+0.25,0,k*0.1]}/>;})}</S3><Vig/>
      <Info f={f} x={1300} y={330} w={540} head="次のAIの学習（事前学習）" src={SRC_ESSAY.replace('出典：','')}>
        <div style={{fontSize:40,fontWeight:700,color:'#cfd8ee',marginTop:6}}>少なくとも</div>
        <div style={{fontSize:150,fontWeight:900,color:GOLD,lineHeight:1}}><Count f={f} a={10} b={52} to={6}/><span style={{fontSize:72}}>週間</span></div>
        <div style={{display:'inline-block',fontSize:46,fontWeight:900,background:RED,padding:'0 26px',letterSpacing:10,marginTop:8,opacity:ease(f,54,62)}}>延期</div></Info></AbsoluteFill>;}
  // 4：3Dの金の輪カレンダー。光が11月→1月へ
  case 4:{const R=1.6,cz=0;const ang=(m:number)=>Math.PI/2-(m-1)/12*Math.PI*2-Math.PI/12; // m月の中心
    const p=ease(f,26,110);const mPos=lerp(11,13,p);const a=ang(mPos);const camZ=7.6;const px=1484/camZ;
    const lab=(m:number,txt:string,col:string)=>{const q=ang(m);const x=960+Math.cos(q)*(R+0.6)*px,y=540-Math.sin(q)*(R+0.6)*px;return <div style={{position:'absolute',left:x-120,top:y-30,width:240,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:42,color:col,textShadow:'0 0 10px #000'}}>{txt}</div>;};
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,2.2,camZ]} look={[0,2.2,0]} fov={40} amb={0.3}><Fog n={6} far={22}/>
      <group position={[0,2.2,cz]}>{Array.from({length:12},(_,k)=>{const st=Math.PI/2-k/12*Math.PI*2-Math.PI/6+0.03;const hot=(k===10&&p<0.05)||(k===0&&p>0.95);return <mesh key={k} rotation={[0,0,st]}><torusGeometry args={[R,0.075,12,40,Math.PI/6-0.06]}/><meshBasicMaterial color={hot?'#fff2c0':(k===10||k===11||k===0)?GOLD:'#5a4a2a'} transparent opacity={(k===10||k===11||k===0)?1:0.5}/></mesh>;})}
        <group position={[Math.cos(a)*R,Math.sin(a)*R,0.05]}><mesh><sphereGeometry args={[0.13,24,24]}/><meshBasicMaterial color="#fff"/></mesh><Glow r={0.4} color={RED} o={0.5}/></group>
        <AiNet f={f} p={[0,0,-0.6]} s={0.6} n={80} power={0.6}/></group></S3><Vig/>
      {lab(11,'11月','#cfd8ee')}{lab(12,'12月','#cfd8ee')}{lab(13,'1月',GOLD)}
      <div style={{position:'absolute',left:960+Math.cos(ang(11))*(R+0.6)*px-100,top:540-Math.sin(ang(11))*(R+0.6)*px+22,width:200,textAlign:'center',fontFamily:SANS,fontWeight:700,fontSize:26,color:'#9fb0d6'}}>当初の予定</div>
      <Info f={f} x={1300} y={640} w={540} head="学習を始める時期" src={SRC_ESSAY.replace('出典：','')} delay={96}>
        <div style={{fontSize:34,fontWeight:900,marginTop:4}}>早くても<span style={{color:GOLD}}>2027年1月</span></div>
        <div style={{fontSize:26,fontWeight:700,color:'#cfd8ee'}}>安全の目標に届かなければ、さらに延長</div></Info></AbsoluteFill>;}
  // 5：AIのまわりに盾（多面体）が組み上がる
  case 5:case 6:{const th=f*0.005+(i===6?0.6:0);const build=i===5?ease(f,60,130):1;
    const sh=React.useMemo(()=>{const g=new THREE.IcosahedronGeometry(2.0,2);return {edges:new THREE.EdgesGeometry(g),pts:Array.from({length:80},(_,k)=>{const u=(k+0.5)/80*2-1,t=k*2.399963,q=Math.sqrt(1-u*u);return [q*Math.cos(t)*2.02,u*2.02,q*Math.sin(t)*2.02];})};},[]);
    const fixed=i===6?Math.floor(ease(f,6,70,0,80)):0;
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[Math.sin(th)*7.6,2.4,Math.cos(th)*7.6]} look={[i===5?-1.9:1.9,2.2,0]} fov={40} amb={0.3}><Fog n={6} far={22}/><Floor/>
      <AiNet f={f*0.5} p={[0,2.2,0]} s={1.0} n={110} power={0.9}/>
      <group position={[0,2.2,0]} rotation={[0.2,f*0.003,0]}><lineSegments geometry={sh.edges}><lineBasicMaterial color={GOLD} transparent opacity={0.65*build}/></lineSegments>
        {i===6&&sh.pts.map((q,k)=><mesh key={k} position={q as any}><sphereGeometry args={[0.06,10,10]}/><meshBasicMaterial color={k<fixed?GOLD:'#ff3b3b'}/></mesh>)}</group></S3><Vig/>
      {i===5&&<Info f={f} x={110} y={300} w={640} head="なぜ止めたのか" src="Decrypt（2026年11月30日）／アモデイ氏のエッセイ" delay={4}>
        <div style={{fontSize:30,fontWeight:800,color:'#9aa6c4',marginTop:8,whiteSpace:'nowrap'}}>事故・情報漏れへの対応 … <span style={{color:'#fff',background:'#5a6380',padding:'0 10px'}}>ではない</span></div>
        <div style={{fontSize:46,fontWeight:900,color:GOLD,marginTop:14,opacity:ease(f,66,80)}}>先に守りを固める予防</div></Info>}
      {i===6&&<Info f={f} x={1200} y={300} w={660} head="Anthropic社内で見つけて直した問題" src={SRC_ESSAY.replace('出典：','')} delay={2}>
        <div style={{fontSize:100,fontWeight:900,color:GOLD,lineHeight:1.05,marginTop:6,whiteSpace:'nowrap'}}><Count f={f} a={6} b={70} to={18000} fmt={(n)=>n.toLocaleString('ja-JP')}/><span style={{fontSize:56}}>件</span><span style={{fontSize:44,color:'#fff'}}>超</span></div>
        <div style={{fontSize:28,fontWeight:700,color:'#cfd8ee'}}>社内システムのセキュリティ上の問題</div></Info>}</AbsoluteFill>;}
  // 8：生まれたばかりのAIを14本の輪が囲み、1日ずつ光る
  case 8:{const n=Math.floor(ease(f,24,130,0,14.99));const th=f*0.004;
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[Math.sin(th)*8,3.0,Math.cos(th)*8]} look={[2.1,2.3,0]} fov={40} amb={0.3}><Fog n={6} far={24}/><Floor/>
      <group scale={ease(f,0,24,0.3,1)}><AiNet f={f} p={[0,2.3,0]} s={1.25} n={160} power={1.2}/></group>
      {Array.from({length:14},(_,k)=><Ring key={k} r={2.3} t={0.025} c={k<n?GOLD:'#34446e'} o={k<n?0.95:0.45} p={[0,2.3,0]} rot={[Math.PI/2,k/14*Math.PI,0]}/>)}</S3><Vig/>
      <Info f={f} x={1280} y={280} w={580} head="最強クラスの新しいAIが生まれたら" src={SRC_ESSAY.replace('出典：','')} delay={8}>
        <div style={{fontSize:110,fontWeight:900,color:GOLD,lineHeight:1.05,marginTop:4}}>{Math.max(1,n)}<span style={{fontSize:50,color:'#fff'}}> / 14日</span></div>
        <div style={{fontSize:40,fontWeight:900}}>次のAIづくりに使わない</div>
        <div style={{fontSize:24,fontWeight:700,color:'#aebbd9',marginTop:8}}>※安全・セキュリティの仕事には使える</div></Info></AbsoluteFill>;}
  // 9：AIがAIを生む連鎖 → 赤い壁で止まる
  case 9:{const xs=[-6.5,-2.6,1.6,6.2],ss=[0.55,0.8,1.1,1.45];const born=(k:number)=>ease(f,k*22,k*22+18);const wall=ease(f,112,130);
    const cam=V3([-7.5,2.8,5],[5.5,4.6,11.5],ease(f,0,d*0.85));
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={cam} look={[lerp(-4,0.5,ease(f,0,d*0.85)),2.4,0]} fov={42} amb={0.3}><Fog n={8} far={34}/><Floor/>
      {xs.map((x,k)=>{const b=born(k);const dead=k>=2?wall*0.7:0;return <group key={k} scale={Math.max(0.001,b)}><AiNet f={f*(1+k*0.6)} p={[x,2.4,0]} s={ss[k]} n={60+k*40} power={1} dead={dead}/></group>;})}
      {xs.slice(0,3).map((x,k)=>{const t=((f*(0.03+k*0.02))%1);const on=born(k+1);const blocked=k>=1&&wall>0.5;const tt=blocked?Math.min(t,0.45):t;return <group key={'b'+k}><mesh position={[lerp(x+ss[k],xs[k+1]-ss[k+1],0.5),2.4,0]}><boxGeometry args={[xs[k+1]-x-ss[k]-ss[k+1],0.02,0.02]}/><meshBasicMaterial color="#8fb4ff" transparent opacity={0.5*on}/></mesh>
        <mesh position={[lerp(x+ss[k],xs[k+1]-ss[k+1],tt),2.4,0]}><sphereGeometry args={[0.09,12,12]}/><meshBasicMaterial color="#eaffff" transparent opacity={on}/></mesh></group>;})}
      <group position={[0,lerp(6,0,wall),0]}><group rotation={[0,Math.PI/2,0]}><RedWall p={[0,0,-0.45]} h={4.6} o={wall} w={4}/></group></group>
      <pointLight position={[-0.5,2.4,0]} intensity={wall*16} color={RED} distance={8}/></S3><Vig/>
      <div style={{position:'absolute',left:0,right:0,top:160,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:46,color:'#fff',textShadow:'0 0 14px #000',opacity:ease(f,4,16)*(1-wall)}}>AIが、次のAIを作る</div>
      <div style={{position:'absolute',left:0,right:0,top:160,textAlign:'center',fontFamily:SANS,fontWeight:900,opacity:wall}}><span style={{fontSize:56,color:'#fff',background:RED,padding:'2px 30px',letterSpacing:6}}>速度制限</span></div></AbsoluteFill>;}
  // 11・12：3つのAIが並んで走る → 1つだけ止まる
  case 11:case 12:{const T=(i===11?0:D(11))+f;const run=(k:number)=>{const base=T*0.05+[0.25,0,-0.18][k];if(k===0&&i===12){const stopAt=D(11)+30;return Math.min(base,stopAt*0.05+0.25);}return base;};
    const stopX=(D(11)+30)*0.05+0.25;const camX=i===12?Math.min(T*0.05,stopX+0.2):T*0.05;return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[camX-1,6.8,10.5]} look={[camX+1,0.6,-0.6]} fov={42} amb={0.32}><Fog n={6} far={26}/><Floor/>
      {Array.from({length:4},(_,k)=><mesh key={k} position={[camX,0.012,-4.8+k*3.2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,0.05]}/><meshBasicMaterial color="#3d5590"/></mesh>)}
      {Array.from({length:30},(_,k)=><mesh key={'m'+k} position={[Math.floor(camX/3)*3-30+k*3,0.013,2.6]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.06,0.6]}/><meshBasicMaterial color="#6f86c0"/></mesh>)}
      {[0,1,2].map(k=>{const x=run(k);const stopped=k===0&&i===12&&x<T*0.05+0.2;return <AiNet key={k} f={T*(stopped?0.3:1.5)} p={[x,1.1,-3.2+k*3.2]} s={0.75} n={70} power={k===0?1:0.8} col={k===0?'#ffd884':'#8fe0ff'}/>;})}</S3><Vig/>
      {i===11&&<Info f={f} x={1260} y={120} w={580} head="アメリカのトップ企業どうしの差" src="アモデイ氏のエッセイ（「数か月以上離れることはまれ」）" delay={14}>
        <div style={{fontSize:72,fontWeight:900,color:GOLD,marginTop:4}}>ふだん数か月</div></Info>}
      {i===12&&<div style={{position:'absolute',left:690,top:255,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#ffd884',textShadow:'0 0 12px #000',opacity:ease(f,34,46)}}>Anthropic</div>}
      {i===12&&<Info f={f} x={1260} y={120} w={580} head="たとえると" delay={10}>
        <div style={{fontSize:46,fontWeight:900,marginTop:6}}>6週間とまる ＝<br/><span style={{color:GOLD}}>先頭集団で立ち止まる</span></div></Info>}</AbsoluteFill>;}
  // 10：たった6週間？（暗いAIの前）
  case 10:return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,2.2,8]} look={[0,2.2,0]} fov={40} amb={0.25}><Fog n={5} far={20}/><AiNet f={f*0.3} p={[0,2.2,-4]} s={1.3} n={110} power={0.35}/></S3><Vig/>
    <div style={{position:'absolute',left:0,right:0,top:300,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:'0 0 30px #000'}}>
      <div style={{fontSize:56,color:'#cfd8ee',opacity:ease(f,0,10)}}>たった</div>
      <div style={{fontSize:200,lineHeight:1.05,color:GOLD,transform:`scale(${ease(f,6,20,1.3,1)})`,opacity:ease(f,6,14)}}>6週間<span style={{color:'#fff'}}>？</span></div></div></AbsoluteFill>;
  // 13：AIに寄っていく → 暗く
  case 13:{const z=lerp(7,2.4,ease(f,0,d));return <AbsoluteFill style={{background:'#020309'}}><S3 cam={[0,2.2,z]} look={[0,2.2,0]} fov={40} amb={0.2}><Fog n={2} far={14}/><AiNet f={f*0.6} p={[0,2.2,0]} s={1.2} n={160} power={0.7}/></S3>
    <AbsoluteFill style={{background:'#000',opacity:ease(f,d-30,d)*0.6}}/><Vig/>
    <div style={{position:'absolute',left:0,right:0,top:330,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:110,color:'#fff',letterSpacing:10,opacity:ease(f,10,34),textShadow:'0 0 30px rgba(0,0,0,.9)'}}>何を見たのか</div></AbsoluteFill>;}
  // 14：タイトル
  case 14:return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,2.2,9]} look={[0,2.2,0]} fov={40} amb={0.25}><Fog n={5} far={22}/><Floor/><AiNet f={f} p={[0,2.2,-1.5]} s={1.2} n={110} power={0.8}/><RedWall p={[0,0,0.3]} h={4.4} o={0.9} w={5}/></S3><Vig/>
    <div style={{position:'absolute',left:0,right:0,top:250,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:'0 6px 30px #000'}}>
      <div style={{display:'inline-block',fontSize:56,background:RED,padding:'6px 30px',letterSpacing:10,opacity:ease(f,0,8)}}>速報解説</div>
      <div style={{fontSize:104,marginTop:30,letterSpacing:4,opacity:ease(f,6,18),transform:`translateY(${ease(f,6,18,20,0)}px)`}}>AI企業が、<span style={{color:GOLD}}>自分のAIを止めた</span></div></div></AbsoluteFill>;
  case 7:{const a=ease(f,0,14);return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,2.2,8]} look={[0,2.2,0]} fov={40} amb={0.25}><Fog n={5} far={20}/><AiNet f={f*2} p={[0,2.2,-2]} s={1.3} n={110} power={0.6}/></S3><Vig/>
    <div style={{position:'absolute',left:0,right:0,top:390,height:200,background:RED,opacity:0.92,transform:`translateX(${(1-a)*-2000}px) skewX(-8deg)`}}/>
    <div style={{position:'absolute',left:0,right:0,top:400,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:140,color:'#fff',letterSpacing:16,opacity:ease(f,8,16)}}>もう1つの決定</div></AbsoluteFill>;}
  default:return <V1 i={i}/>;
  }};

const SFX2:{[i:number]:[string,number,number][]}={...SFX,1:[['riser',0,.2],['stamp',62,.35]],9:[['stamp',114,.3]],13:[['heart',0,.3]]};
export const Sk2:React.FC=()=>{let at=0;const T=durSk2();
  return <AbsoluteFill style={{background:'#04060f'}}>
    {L2.map((s,k)=>{const i=k+1,d=D(i),st=at;at+=d;return <Sequence key={i} from={st} durationInFrames={d+(i===L2.length?TAIL:0)}>
      <V i={i} d={d}/><Sub text={s.t}/>
      <Audio src={staticFile(i===1?'sk1b/001.wav':`sk1/${String(i).padStart(3,'0')}.wav`)}/>
      {(SFX2[i]||[]).map((x,q)=><Sequence key={'s'+q} from={x[1]} durationInFrames={90}><Audio src={staticFile(`s/${x[0]}.wav`)} volume={x[2]}/></Sequence>)}
    </Sequence>;})}
    <Audio src={staticFile('bgm.mp3')} volume={(fr)=>{const t=fr/30;const v=0.065*(1+0.41*Math.min(1,Math.max(0,(34-t)/4)));const fin=Math.min(1,0.4+t/2);const fout=Math.min(1,Math.max(0,(T/30-t)/3));return v*fin*fout;}}/>
    <Chrome/>
  </AbsoluteFill>;};
