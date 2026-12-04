// 速報パターン 1本目：本編（冒頭は試作v2、15場面目から本編）
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {frames,SANS,SERIF,ease} from './Pilot';
import {S3} from './K7';
import {AiNet} from './AIDesign';
import {Box,Rack} from './Ep';
import {GAP,RED,GOLD,SRC_ESSAY,Sub,Chrome,Foot,USFlag,Count,SFX} from './Sk1';
import {L2,Fog,Floor,Hall,RedWall,Ring,Info,Vig,V as V2,lerp,V3} from './Sk2';
import M from './sk1m.json';

const TAIL=60;
const BLUE='#8fe0ff',GREEN='#4ad991',GREY='#8a93ab';
const ESS=SRC_ESSAY.replace('出典：','');
type Row={i:number;t:string;v:number;id:string;ch:string;wav:string};
const ROWS:Row[]=[...L2.map((s,k)=>({i:k+1,t:s.t,v:s.v,id:'op'+(k+1),ch:'OP',wav:k===0?'sk1b/001.wav':`sk1/${String(k+1).padStart(3,'0')}.wav`})),
  ...(M as any[]).map((x,k)=>({i:15+k,t:x.t,v:x.v,id:x.id,ch:x.ch,wav:`sk1m/${String(k+1).padStart(3,'0')}.wav`}))];
const D=(r:Row)=>frames(r.v)+GAP;
export const durSk3=()=>ROWS.reduce((a,r)=>a+D(r),0)+TAIL;
const CHN:{[k:string]:string}={'決定':'決まったこと','AI→AI':'AIがAIを作る','法律':'国へのお願い','何を見た':'彼らは何を見たのか','OpenAI':'OpenAIも動いた','反対':'反対の声','確かさ':'確かさで分ける','ED':'これから'};

// ── 共通の3D背景 ──
const Orb:React.FC<{f:number;look?:[number,number,number];r?:number;y?:number;children?:any;col?:string;s?:number;n?:number;power?:number;fog?:number}>=({f,look=[0,2.2,0],r=7.5,y=2.6,children,col,s=1.1,n=110,power=0.9,fog=6})=>{const th=f*0.004;
  return <S3 cam={[Math.sin(th)*r,y,Math.cos(th)*r]} look={look} fov={40} amb={0.3}><Fog n={fog} far={24}/><Floor/>{s>0&&<AiNet f={f*0.6} p={[0,2.2,0]} s={s} n={n} power={power} col={col}/>}{children}</S3>;};
const Figure:React.FC<{p:[number,number,number];c?:string;s?:number;e?:number}>=({p,c='#dfe6f7',s=1,e=0.1})=>(<group position={p} scale={s}>
  <mesh position={[0,1.55,0]}><sphereGeometry args={[0.17,20,20]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} roughness={0.5}/></mesh>
  <mesh position={[0,0.95,0]}><capsuleGeometry args={[0.2,0.6,8,16]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={e} roughness={0.6}/></mesh>
  <mesh position={[-0.09,0.32,0]}><capsuleGeometry args={[0.07,0.45,6,10]}/><meshStandardMaterial color={c} roughness={0.6}/></mesh>
  <mesh position={[0.09,0.32,0]}><capsuleGeometry args={[0.07,0.45,6,10]}/><meshStandardMaterial color={c} roughness={0.6}/></mesh></group>);
const Big:React.FC<{f:number;top?:number;children:any;size?:number;c?:string;delay?:number}>=({f,top=300,children,size=120,c='#fff',delay=0})=><div style={{position:'absolute',left:0,right:0,top,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:size,color:c,letterSpacing:4,textShadow:'0 6px 30px rgba(0,0,0,.85)',opacity:ease(f,delay,delay+12),transform:`translateY(${ease(f,delay,delay+14,24,0)}px)`}}>{children}</div>;
const Chip:React.FC<{f:number;x:number;y:number;c?:string;children:any;delay?:number;size?:number}>=({f,x,y,c=GOLD,children,delay=0,size=40})=><div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%) scale(${ease(f,delay,delay+10,0.8,1)})`,opacity:ease(f,delay,delay+10),fontFamily:SANS,fontWeight:900,fontSize:size,color:'#fff',background:'rgba(8,12,28,.85)',border:`3px solid ${c}`,borderRadius:12,padding:'8px 22px',whiteSpace:'nowrap',boxShadow:'0 10px 30px rgba(0,0,0,.5)'}}>{children}</div>;
const UKFlag:React.FC<{w:number}>=({w})=><svg width={w} height={w/2} viewBox="0 0 60 30" style={{display:'block',boxShadow:'0 4px 14px rgba(0,0,0,.5)'}}><clipPath id="uk"><path d="M0,0 v30 h60 v-30 z"/></clipPath><g clipPath="url(#uk)"><path d="M0,0 v30 h60 v-30 z" fill="#012169"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2.4"/><path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10"/><path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6"/></g></svg>;
const CNFlag:React.FC<{w:number}>=({w})=><svg width={w} height={w*2/3} viewBox="0 0 30 20" style={{display:'block',boxShadow:'0 4px 14px rgba(0,0,0,.5)'}}><rect width="30" height="20" fill="#de2910"/><polygon points="5,2 5.9,4.7 8.8,4.7 6.5,6.4 7.3,9.1 5,7.5 2.7,9.1 3.5,6.4 1.2,4.7 4.1,4.7" fill="#ffde00"/>{[[10,2],[12,4],[12,7],[10,9]].map((q,k)=><circle key={k} cx={q[0]} cy={q[1]} r={0.8} fill="#ffde00"/>)}</svg>;
const Country:React.FC<{f:number;name:string;flag:'us'|'uk'|'cn'}>=({f,name,flag})=><div style={{position:'absolute',left:48,top:104,display:'flex',alignItems:'center',gap:14,opacity:ease(f,2,12),fontFamily:SANS,fontWeight:800,fontSize:28,color:'#fff',background:'rgba(8,12,26,.8)',padding:'8px 18px 8px 10px',borderRadius:8,zIndex:25}}>{flag==='us'?<USFlag w={58}/>:flag==='uk'?<UKFlag w={58}/>:<CNFlag w={48}/>}{name}</div>;
const NewsCard:React.FC<{f:number;flag?:any;date:string;org:string;sub?:string;head?:string;x?:number;y?:number;w?:number}>=({f,flag,date,org,sub,head,x=330,y=200,w=1260})=>{const a=ease(f,0,12);
  return <div style={{position:'absolute',left:x,top:y,width:w,opacity:a,transform:`translateY(${(1-a)*30}px)`,background:'linear-gradient(180deg, rgba(14,22,46,.95), rgba(8,12,28,.95))',border:'2px solid rgba(150,180,255,.28)',borderRadius:14,boxShadow:'0 20px 60px rgba(0,0,0,.5)',padding:'34px 44px',display:'flex',gap:40,alignItems:'center',fontFamily:SANS,color:'#fff'}}>
    {flag}<div style={{flex:1}}><div style={{fontSize:30,color:GOLD,fontWeight:800}}>{date}</div><div style={{fontSize:76,fontWeight:900,lineHeight:1.15}}>{org}</div>{sub&&<div style={{fontSize:30,fontWeight:700,color:'#cfd8ee'}}>{sub}</div>}
    {head&&<div style={{marginTop:18,fontSize:38,fontWeight:900,borderLeft:`6px solid ${RED}`,paddingLeft:18,opacity:ease(f,16,28)}}>{head}</div>}</div></div>;};
const Quote:React.FC<{f:number;children:any;src:string}>=({f,children,src})=><div style={{position:'absolute',left:260,right:260,top:230,opacity:ease(f,4,18),fontFamily:SERIF,color:'#fff',textAlign:'center'}}>
  <div style={{fontSize:140,lineHeight:0.6,color:RED,fontWeight:900}}>“</div><div style={{fontSize:62,fontWeight:900,lineHeight:1.45,textShadow:'0 4px 24px #000'}}>{children}</div><div style={{fontFamily:SANS,fontSize:24,color:'#aebbd9',marginTop:22}}>{src}</div></div>;
// チェーン（AIがAIを作る）
const Chain:React.FC<{f:number;n:number;speed?:number;wall?:number;far?:number;dark?:number}>=({f,n,speed=1,wall=0,far=0,dark=0})=>{const xs=Array.from({length:n},(_,k)=>-7+k*(14/(n-1||1)));const ss=xs.map((_,k)=>0.45+k*(0.9/(n-1||1)));
  return <group>{xs.map((x,k)=>{const b=ease(f,k*14/speed,k*14/speed+14);return <group key={k} scale={Math.max(0.001,b)}><AiNet f={f*(1+k*0.5)} p={[x,2.4,0]} s={ss[k]} n={50+k*25} power={1} dead={k>=2?wall*0.7:dark*k/n}/></group>;})}
    {xs.slice(0,-1).map((x,k)=>{const t=((f*(0.03+k*0.015)*speed)%1);const on=ease(f,(k+1)*14/speed,(k+1)*14/speed+14);return <group key={'b'+k}><mesh position={[lerp(x+ss[k],xs[k+1]-ss[k+1],t),2.4,0]}><sphereGeometry args={[0.08,12,12]}/><meshBasicMaterial color="#eaffff" transparent opacity={on}/></mesh>
      <mesh position={[(x+xs[k+1])/2,2.4,0]}><boxGeometry args={[xs[k+1]-x,0.015,0.015]}/><meshBasicMaterial color="#8fb4ff" transparent opacity={0.45*on}/></mesh></group>;})}</group>;};
// 3Dの棒
const Bar3:React.FC<{x:number;h:number;c:string;w?:number}>=({x,h,c,w=1.2})=><mesh position={[x,Math.max(0.01,h)/2,0]}><boxGeometry args={[w,Math.max(0.01,h),w]}/><meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.25} roughness={0.4}/></mesh>;
// スピードメーター
const Gauge:React.FC<{f:number;val:number;red?:boolean}>=({f,val,red=true})=>{const a0=Math.PI*0.9,a1=Math.PI*0.1;const ang=lerp(a0,a1,val);
  return <group position={[0,2.0,0]}>
    <mesh rotation={[0,0,a1]}><torusGeometry args={[2.2,0.06,12,80,a0-a1]}/><meshBasicMaterial color="#5d77b0"/></mesh>
    {red&&<mesh rotation={[0,0,a1]}><torusGeometry args={[2.2,0.14,12,40,(a0-a1)*0.22]}/><meshBasicMaterial color={RED}/></mesh>}
    {Array.from({length:11},(_,k)=>{const q=lerp(a0,a1,k/10);return <mesh key={k} position={[Math.cos(q)*1.95,Math.sin(q)*1.95,0]} rotation={[0,0,q]}><boxGeometry args={[0.3,0.04,0.04]}/><meshBasicMaterial color="#cfd8ee"/></mesh>;})}
    <group rotation={[0,0,ang]}><mesh position={[0.9,0,0.05]}><boxGeometry args={[1.8,0.07,0.05]}/><meshBasicMaterial color={GOLD}/></mesh></group>
    <mesh position={[0,0,0.06]}><circleGeometry args={[0.18,32]}/><meshBasicMaterial color="#fff"/></mesh></group>;};
const ListPanel:React.FC<{f:number;items:string[];hi:number;x?:number;y?:number;w?:number;title:string;src?:string;shown?:number}>=({f,items,hi,x=1100,y=150,w=740,title,src,shown=99})=>(<div style={{position:'absolute',left:x,top:y,width:w,background:'rgba(8,12,28,.86)',borderRadius:12,border:'2px solid rgba(150,180,255,.25)',padding:'20px 28px',fontFamily:SANS,color:'#fff',opacity:ease(f,0,10),boxShadow:'0 20px 50px rgba(0,0,0,.5)'}}>
  <div style={{fontSize:28,fontWeight:800,color:'#c9d4ee',marginBottom:10}}><span style={{display:'inline-block',width:8,height:26,background:RED,marginRight:12,verticalAlign:'middle'}}/>{title}</div>
  {items.map((it,k)=>k<shown&&<div key={k} style={{display:'flex',alignItems:'center',gap:16,padding:'10px 8px',fontSize:31,fontWeight:k===hi?900:700,color:k===hi?'#fff':'rgba(220,228,245,.55)',background:k===hi?'rgba(229,38,47,.22)':'transparent',borderRadius:8}}>
    <span style={{minWidth:46,height:46,borderRadius:23,background:k===hi?RED:'#33406a',display:'flex',alignItems:'center',justifyContent:'center',fontSize:26}}>{k+1}</span>{it}</div>)}
  {src&&<div style={{fontSize:16,color:'rgba(200,210,235,.7)',marginTop:10}}>{src}</div>}</div>);
const LAWS=['新しいAIのたびに危険度を評価','国・外部の専門家がテストと監査','外部の評価役を社内に入れる','AIがAIを作る前に60〜90日待つ','危険な学習・公開を国が止められる'];
const SURE:[string,string,string][]=[[GREEN,'確か','6週間以上の延期と、14日ルール（本人のエッセイ）'],[GREEN,'確か','英研究所の演習で12回すべて突破（研究所の発表）'],['#f2c94c','未確定','1月に学習が始まるか／他社も止まるか'],[GREY,'不明','社内の最強AIの本当の強さ（外から見えない）']];

const V:React.FC<{r:Row;d:number}>=({r,d})=>{const f=useCurrentFrame();const id=r.id;
  if(id.startsWith('op'))return <V2 i={r.i} d={d}/>;
  switch(id){
  case 'three':case 'three2':{const items=[['時間','学習を6週間以上延期'],['AI','新AIは14日間、次のAIづくりに使わない'],['人','100人以上を安全の担当へ']];const red=id==='three2';
    return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={1.0} power={0.5} look={[0,2.6,0]}/><Vig/>
      <div style={{position:'absolute',left:140,right:140,top:150,display:'flex',gap:40,justifyContent:'center'}}>{items.map((it,k)=>{const a=ease(f,8+k*14,20+k*14);const on=red?ease(f,20+k*16,32+k*16):0;
        return <div key={k} style={{width:500,height:430,opacity:a,transform:`translateY(${(1-a)*40}px)`,background:`linear-gradient(180deg, rgba(${on?'90,14,20':'14,22,46'},.92), rgba(8,12,28,.92))`,border:`3px solid ${on?RED:'rgba(150,180,255,.3)'}`,borderRadius:16,padding:'34px 30px',fontFamily:SANS,color:'#fff',textAlign:'center'}}>
          <div style={{fontSize:30,fontWeight:800,color:'#9fb0d6'}}>{k+1}つ目</div><div style={{fontSize:120,fontWeight:900,color:on?'#ff8a8a':GOLD,lineHeight:1.2}}>{it[0]}</div><div style={{fontSize:32,fontWeight:800,lineHeight:1.4,marginTop:10}}>{it[1]}</div>
          {red&&<div style={{marginTop:18,display:'inline-block',fontSize:30,fontWeight:900,background:RED,padding:'2px 18px',opacity:on}}>ブレーキ側へ</div>}</div>;})}</div></AbsoluteFill>;}
  case 'pre1':return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={V3([0,1.8,8],[0,2.2,3],ease(f,0,d))} look={[0,1.9,-6]} fov={46} amb={0.25}><Fog n={4} far={26}/><Floor/><Hall on={lerp(1,0.35,ease(f,30,70))}/><AiNet f={f*0.3} p={[0,2.0,-7]} s={1.1} n={110} power={0.5}/></S3><Vig/>
    <Info f={f} x={1240} y={170} w={600} head="1つ目：時間" src={ESS}><div style={{fontSize:40,fontWeight:900,marginTop:8}}>次のAIの<span style={{color:GOLD}}>事前学習</span>を</div><div style={{fontSize:72,fontWeight:900,color:GOLD}}>6週間以上 延期</div></Info></AbsoluteFill>;
  case 'pre2':{const th=f*0.003;return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[Math.sin(th)*14,9,Math.cos(th)*14]} look={[0,1,0]} fov={42} amb={0.3}><Fog n={10} far={40}/><Floor/>
      {Array.from({length:6},(_,rr)=>Array.from({length:10},(_,c)=><Rack key={rr+'-'+c} p={[-9+c*2,0,-6+rr*2.4]} seed={rr*10+c} on={0.9}/>))}
      {Array.from({length:60},(_,k)=>{const t=((f*0.012+k*0.137)%1);const sx=-9+(k*37%20),sz=-6+(k*13%12);return <mesh key={'p'+k} position={[lerp(sx,0,t),lerp(3.2,6,t),lerp(sz,0,t)]}><boxGeometry args={[0.18,0.12,0.02]}/><meshBasicMaterial color="#eaf2ff" transparent opacity={0.8*(1-t)}/></mesh>;})}
      <AiNet f={f} p={[0,6.2,0]} s={1.2*ease(f,0,d,0.4,1)} n={110} power={0.8}/></S3><Vig/>
    <Info f={f} x={110} y={150} w={620} head="事前学習とは" delay={6}><div style={{fontSize:34,fontWeight:800,lineHeight:1.5,marginTop:6}}>何千台もの計算機に<br/>膨大な文章を何週間も読ませ<br/><span style={{color:GOLD}}>AIの土台</span>をつくる工程</div></Info></AbsoluteFill>;}
  case 'pre3':{const drop=ease(f,d*0.55,d*0.55+20);return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,2.3,6.5]} look={[0,2.2,0]} fov={40} amb={0.25}><Fog n={4} far={18}/><Floor/>
      <AiNet f={f*0.5} p={[0,2.2,-0.5]} s={0.55+0.05*Math.sin(f/8)} n={60} power={0.5}/><Ring r={1.3} c="#5d77b0" o={0.6} p={[0,2.2,-0.5]} rot={[0,0,0]}/><Ring r={1.5} c="#3d4f80" o={0.4} p={[0,2.2,-0.5]} rot={[0,0,0]}/>
      <group position={[0,lerp(5,0,drop),0]}><RedWall p={[0,0,1.2]} h={4.4} o={drop} w={4.6}/></group></S3><Vig/>
    <Big f={f} top={150} size={64} delay={8}>AIが<span style={{color:GOLD}}>生まれる前の時間</span></Big></AbsoluteFill>;}
  case 'pre4':{const R=1.6,camZ=7.6,px=1484/camZ;const ang=(m:number)=>Math.PI/2-(m-1)/12*Math.PI*2-Math.PI/12;const blink=0.5+0.5*Math.sin(f/5);const p2=ease(f,40,110);const a=ang(lerp(13,14.2,p2));
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,2.2,camZ]} look={[0,2.2,0]} fov={40} amb={0.3}><Fog n={6} far={22}/>
      <group position={[0,2.2,0]}>{Array.from({length:12},(_,k)=>{const st=Math.PI/2-k/12*Math.PI*2-Math.PI/6+0.03;const on=k===0||k===1;return <mesh key={k} rotation={[0,0,st]}><torusGeometry args={[R,0.075,12,40,Math.PI/6-0.06]}/><meshBasicMaterial color={k===0?GOLD:k===1?'#ffb04a':'#5a4a2a'} transparent opacity={k===1?0.4+0.5*blink*p2:on?1:0.5}/></mesh>;})}
        <group position={[Math.cos(a)*R,Math.sin(a)*R,0.05]}><mesh><sphereGeometry args={[0.13,24,24]}/><meshBasicMaterial color="#fff"/></mesh></group><AiNet f={f} p={[0,0,-0.6]} s={0.6} n={80} power={0.5}/></group></S3><Vig/>
      <div style={{position:'absolute',left:960+Math.cos(ang(13))*(R+0.6)*px-100,top:540-Math.sin(ang(13))*(R+0.6)*px-30,width:200,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:42,color:GOLD}}>1月</div>
      <div style={{position:'absolute',left:960+Math.cos(ang(14))*(R+0.7)*px-60,top:540-Math.sin(ang(14))*(R+0.7)*px-40,width:220,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:56,color:'#ffb04a',opacity:p2}}>？</div>
      <Info f={f} x={1260} y={600} w={580} head="1月は「約束」ではない" src={ESS} delay={20}><div style={{fontSize:34,fontWeight:900,marginTop:6}}>安全の目標に届かなければ<br/><span style={{color:'#ffb04a'}}>さらに延長</span></div></Info></AbsoluteFill>;}
  case 'd14a':case 'rsi5':{const n=id==='d14a'?Math.floor(ease(f,20,d-20,0,14.99)):14;const th=f*0.004;
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[Math.sin(th)*8,3.0,Math.cos(th)*8]} look={[2.1,2.3,0]} fov={40} amb={0.3}><Fog n={6} far={24}/><Floor/>
      <AiNet f={f} p={[0,2.3,0]} s={1.25} n={160} power={1.1}/>
      {Array.from({length:14},(_,k)=><Ring key={k} r={2.3} t={0.022} c={k<n?GOLD:'#34446e'} o={k<n?0.9:0.4} p={[0,2.3,0]} rot={[Math.PI/2,k/14*Math.PI,0]}/>)}
      {id==='rsi5'&&<><Figure p={[3.4,0,1.2]} c="#dfe6f7" s={1.1}/><Figure p={[4.2,0,0.4]} c="#dfe6f7" s={1.1}/></>}</S3><Vig/>
      {id==='d14a'?<Info f={f} x={1280} y={260} w={560} head="2つ目：AI" src={ESS} delay={8}><div style={{fontSize:96,fontWeight:900,color:GOLD,lineHeight:1.05}}>{Math.max(1,n)}<span style={{fontSize:46,color:'#fff'}}> / 14日</span></div><div style={{fontSize:36,fontWeight:900}}>次のAIの開発に使わない</div></Info>
      :<Info f={f} x={1280} y={200} w={560} head="14日間の意味" delay={8}><div style={{fontSize:40,fontWeight:900,lineHeight:1.4,marginTop:6}}>生まれたAIの中身を<br/><span style={{color:GOLD}}>人間が確かめる時間</span></div></Info>}</AbsoluteFill>;}
  case 'd14b':{const g=ease(f,10,30),rr=ease(f,40,60);return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,3.2,10]} look={[0,2.2,0]} fov={40} amb={0.3}><Fog n={6} far={24}/><Floor/>
      <AiNet f={f} p={[0,2.4,0]} s={1.0} n={110} power={1}/>
      <mesh position={[-2.6,2.4,0]}><boxGeometry args={[3.2*g,0.05,0.05]}/><meshBasicMaterial color={GREEN}/></mesh>
      <mesh position={[2.6,2.4,0]}><boxGeometry args={[3.2*rr,0.05,0.05]}/><meshBasicMaterial color={RED}/></mesh>
      <group position={[3.4,0,0]}><RedWall p={[0,0,0]} h={4} o={rr} w={2.6}/></group></S3><Vig/>
      <Chip f={f} x={420} y={300} c={GREEN} delay={20}>○ 安全・セキュリティの仕事</Chip>
      <Chip f={f} x={1500} y={300} c={RED} delay={50}>× もっと賢いAIの研究</Chip></AbsoluteFill>;}
  case 'staff':case 'staff2':{const mv=ease(f,10,d-10);const N=18;return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,6.5,12]} look={[0,0.8,0]} fov={42} amb={0.4}><Fog n={10} far={34}/><Floor/>
      <mesh position={[-4.5,0.02,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[6,5]}/><meshBasicMaterial color="#1a3066" transparent opacity={0.6}/></mesh>
      <mesh position={[4.5,0.02,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[6,5]}/><meshBasicMaterial color="#5a4510" transparent opacity={0.6}/></mesh>
      {Array.from({length:N},(_,k)=>{const sx=-6.5+(k%6)*0.8,sz=-1.6+Math.floor(k/6)*1.2;const go=id==='staff'?(k<10?ease(mv,(k/10)*0.6,(k/10)*0.6+0.35):0):(k<14?1:0);const lead=id==='staff2'&&k>=14&&k<17;const g2=lead?ease(f,10,50):0;const tx=2.5+(k%6)*0.8;
        const gx=lead?lerp(sx,tx,g2):lerp(sx,tx,go);return <Figure key={k} p={[gx,0,sz]} c={lead?GOLD:(go>0.5||id==='staff2'&&k<14)?'#ffe3a0':'#9fb8ff'} s={0.8} e={lead?0.4:0.1}/>;})}</S3><Vig/>
      <Chip f={f} x={560} y={200} c="#5f8cff" size={34}>AIを強くする側</Chip><Chip f={f} x={1360} y={200} c={GOLD} size={34}>安全・セキュリティの担当</Chip>
      {id==='staff'?<Info f={f} x={1180} y={680} w={680} head="3つ目：人" src={ESS} delay={20}><div style={{fontSize:36,fontWeight:900,marginTop:6,whiteSpace:'nowrap'}}>数十人を移動済み＋<span style={{color:GOLD}}>さらに100人以上</span></div></Info>
      :<Info f={f} x={1180} y={680} w={680} head="移る人の中には" src="The Rundown AI（2026年12月）" delay={20}><div style={{fontSize:38,fontWeight:900,marginTop:6}}>AIを強くするチームの<span style={{color:GOLD}}>幹部</span>も</div></Info>}</AbsoluteFill>;}
  case 'rsi0':return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={V3([-6,2.6,6],[0,3.4,14],ease(f,0,d))} look={[lerp(-5,0,ease(f,0,d)),2.4,0]} fov={42} amb={0.3}><Fog n={8} far={34}/><Floor/><Chain f={f} n={4}/></S3><Vig/>
    <Big f={f} top={140} size={86} delay={6}>「AIが、<span style={{color:GOLD}}>AIを作る</span>」</Big></AbsoluteFill>;
  case 'rsi1':return <AbsoluteFill><Foot src="e5s/law.mp4" dim={.55}/>
    <Chip f={f} x={560} y={300} c={BLUE} delay={10}>プログラムを書く</Chip><Chip f={f} x={1360} y={300} c={BLUE} delay={40}>実験を回す</Chip><Chip f={f} x={960} y={520} c={GOLD} delay={80} size={46}>次のAIの開発を手伝う</Chip></AbsoluteFill>;
  case 'rsi2':return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={V3([-4,2.8,9],[3,3.6,13],ease(f,0,d))} look={[0,2.4,0]} fov={42} amb={0.3}><Fog n={8} far={34}/><Floor/><Chain f={f} n={5} speed={1.4}/></S3><Vig/></AbsoluteFill>;
  case 'rsi3':{const pts=Array.from({length:40},(_,k)=>{const x=k/39;return [x,Math.pow(x,3.2)];});const show=ease(f,10,d-10);
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={V3([0,3.4,14],[0,6,26],ease(f,0,d))} look={[0,2.4,0]} fov={42} amb={0.3}><Fog n={12} far={46}/><Floor/><Chain f={f*1.6} n={8} speed={3}/></S3><Vig/>
      <svg width={640} height={360} style={{position:'absolute',left:1220,top:150,background:'rgba(8,12,28,.82)',borderRadius:12,opacity:ease(f,6,16)}}><text x={24} y={40} fill="#c9d4ee" fontFamily="Noto Sans CJK JP,Hiragino Sans,sans-serif" fontWeight={800} fontSize={24}>進歩のスピード（イメージ）</text>
        <polyline points={pts.filter(q=>q[0]<=show).map(q=>`${40+q[0]*560},${330-q[1]*260}`).join(' ')} fill="none" stroke={GOLD} strokeWidth={6}/><line x1={40} y1={330} x2={610} y2={330} stroke="#5d77b0" strokeWidth={2}/></svg></AbsoluteFill>;}
  case 'rsi4':return <AbsoluteFill style={{background:'#020309'}}><S3 cam={[0,1.4,9]} look={[0,3.5,-4]} fov={46} amb={0.2}><Fog n={4} far={22} c="#020309"/><Floor/>
      {Array.from({length:6},(_,k)=><AiNet key={k} f={f*(1+k*0.4)} p={[(k%2?1:-1)*1.5*(k%3),3+k*0.9,-2-k*3]} s={0.7+k*0.25} n={70} power={0.7}/>)}
      <Figure p={[-0.5,0,1.5]} c="#dfe6f7" s={0.75}/></S3><Vig/>
    <Info f={f} x={1240} y={160} w={600} head="アモデイ氏が恐れること" src="Decrypt（2026年11月30日）" delay={20}><div style={{fontSize:36,fontWeight:900,lineHeight:1.4,marginTop:6}}>開発がまるごと自動になり<br/><span style={{color:'#ff8a8a'}}>人間が中身を理解できなくなる</span></div></Info></AbsoluteFill>;
  case 'rsi6':return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={0.9} power={0.4} look={[-2,2.2,0]}/><Vig/>
    <div style={{position:'absolute',left:170,right:170,top:250,display:'flex',alignItems:'center',justifyContent:'center',gap:30,fontFamily:SANS,color:'#fff'}}>
      {[['新しい薬','#8fb4ff'],['副作用を調べる期間','#ffd23a'],['次の薬づくり','#8fb4ff']].map((x,k)=><React.Fragment key={k}><div style={{opacity:ease(f,10+k*18,22+k*18),padding:'26px 34px',border:`3px solid ${x[1]}`,borderRadius:14,background:'rgba(8,12,28,.85)',fontSize:44,fontWeight:900,color:k===1?GOLD:'#fff'}}>{x[0]}</div>{k<2&&<div style={{fontSize:60,color:'#8fb4ff',opacity:ease(f,16+k*18,26+k*18)}}>→</div>}</React.Fragment>)}</div>
    <div style={{position:'absolute',left:0,right:0,top:470,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:34,color:'#aebbd9',opacity:ease(f,70,84)}}>※たとえ。14日間 ＝ 次の開発に使う前の「確かめる期間」</div></AbsoluteFill>;
  case 'law0':return <AbsoluteFill><Foot src="e5s/usc.mp4" dim={.55}/><Country f={f} name="アメリカ" flag="us"/>
    <Big f={f} top={360} size={72} delay={6}>自分の会社だけでは<span style={{color:GOLD}}>足りない</span></Big></AbsoluteFill>;
  case 'law1':return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={0.8} power={0.3}/><AbsoluteFill style={{background:'rgba(2,3,9,.55)'}}/><Vig/>
    <Quote f={f} src={'アモデイ氏のエッセイ「We Must Pace the Frontier, Part 2」より（要約訳）'}>大手IT企業の自主規制を<br/>完全な解決策として信じてはいけない</Quote></AbsoluteFill>;
  case 'law2':case 'law3':case 'law4':case 'law5':case 'law6':{const hi={law2:-1,law3:1,law4:2,law5:3,law6:4}[id] as number;const lit=hi<0?0:hi+1;const th=f*0.003;
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[-1+Math.sin(th)*3,3.2,12]} look={[-1.2,2.2,0]} fov={42} amb={0.35}><Fog n={8} far={30}/><Floor/>
      {Array.from({length:5},(_,k)=>{const on=k<lit||(id==='law3'&&k===0);const h=on?lerp(0.3,4.2,ease(f,k===hi||(id==='law3'&&k===0)?6:0,k===hi||(id==='law3'&&k===0)?26:1)):0.3;return <group key={k}><Bar3 x={-9.2+k*1.9} h={h} c={k===hi||(id==='law3'&&k===0)?RED:on?'#c9a24a':'#2a3558'} w={1.1}/></group>;})}
      <AiNet f={f*0.4} p={[-2.8,6.2,-3]} s={0.9} n={90} power={0.5}/></S3><Vig/>
      {id==='law2'?<Info f={f} x={1180} y={200} w={640} head="議会への提案" src={ESS} delay={6}><div style={{fontSize:56,fontWeight:900,marginTop:6}}>法律で決めてほしい<br/><span style={{color:GOLD}}>5つのこと</span></div></Info>
      :<ListPanel f={f} items={LAWS} hi={id==='law3'?1:hi} title="アモデイ氏が議会に求めたこと" src={ESS}/>}
      {id==='law3'&&<div style={{position:'absolute',left:1100,top:150,width:740,height:0}}/>}</AbsoluteFill>;}
  case 'law7':{const a=ease(f,8,40),b=ease(f,30,80);return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,3.0,10]} look={[0,2.0,0]} fov={42} amb={0.35}><Fog n={8} far={30}/><Floor/><Bar3 x={-2.4} h={0.5*a} c={GOLD} w={1.6}/><Bar3 x={2.4} h={lerp(0,4.6,b)} c={RED} w={1.6}/></S3><Vig/>
    <Chip f={f} x={620} y={190} c={GOLD} delay={10}>Anthropicの自主ルール：14日</Chip><Chip f={f} x={1300} y={190} c={RED} delay={40}>法律で求める：60〜90日</Chip>
    <div style={{position:'absolute',right:70,top:120,fontFamily:SANS,fontSize:18,color:'rgba(200,210,235,.7)'}}>{ESS}</div></AbsoluteFill>;}
  case 'see0':return <AbsoluteFill><Foot src="e6m/r6_news.mp4" dim={.55} blur={4}/><Country f={f} name="アメリカ" flag="us"/>
    <Chip f={f} x={960} y={300} c={RED} size={56} delay={6}>発表の6日前</Chip><Big f={f} top={400} size={70} delay={20}>11月24日</Big></AbsoluteFill>;
  case 'see1':return <AbsoluteFill><Foot src="e6m/r6_news.mp4" dim={.65} blur={8}/><Country f={f} name="アメリカ" flag="us"/>
    <NewsCard f={f} flag={<USFlag w={220}/>} date="2026年11月24日" org="Axios（アクシオス）" sub="米国のニュースサイト" head="AnthropicとOpenAIの社員が、社内の最強AIを「安全に出せるのか」疑い始めている"/></AbsoluteFill>;
  case 'see2':{const lit=Math.floor(ease(f,6,d-10,0,24.99));return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,7,12]} look={[0,0.8,0]} fov={42} amb={0.35}><Fog n={10} far={34}/><Floor/>
      {Array.from({length:24},(_,k)=><Figure key={k} p={[-5.5+(k%8)*1.55,0,-2.6+Math.floor(k/8)*2]} s={0.85} c={k<lit?'#ffe3a0':'#3a4770'} e={k<lit?0.35:0.05}/>)}</S3><Vig/>
    <Info f={f} x={1280} y={160} w={560} head="取材に応じた関係者" src="Axios（2026年11月24日）" delay={6}><div style={{fontSize:80,fontWeight:900,color:GOLD}}>20人超</div></Info></AbsoluteFill>;}
  case 'see3':{const th=f*0.003;return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[Math.sin(th)*3,3,11]} look={[0,2.3,0]} fov={42} amb={0.3}><Fog n={8} far={30}/><Floor/>
      <AiNet f={f} p={[-4,1.6,1]} s={0.55} n={60} power={0.7}/>
      <AiNet f={f*1.3} p={[2.4,2.6,-1]} s={2.0} n={220} power={1}/>
      <mesh position={[2.4,2.6,-1]}><boxGeometry args={[5,5,5]}/><meshBasicMaterial color="#9fb8ff" transparent opacity={0.06} depthWrite={false}/></mesh>
      <lineSegments position={[2.4,2.6,-1]}><edgesGeometry args={[new THREE.BoxGeometry(5,5,5)]}/><lineBasicMaterial color="#9fb8ff" transparent opacity={0.6}/></lineSegments></S3><Vig/>
    <Chip f={f} x={420} y={700} c={BLUE} delay={6} size={34}>公開しているAI</Chip><Chip f={f} x={1180} y={130} c={RED} delay={20} size={38}>社内のAI（はるかに強い）</Chip>
    <Info f={f} x={1300} y={640} w={540} head="制御する技術は" src="Axios（2026年11月24日）" delay={70}><div style={{fontSize:44,fontWeight:900,color:'#ff8a8a'}}>まだ見つかっていない</div></Info></AbsoluteFill>;}
  case 'see4':return <AbsoluteFill style={{background:'#020309'}}><S3 cam={[0,2.3,7]} look={[0,2.2,0]} fov={40} amb={0.2}><Fog n={3} far={16} c="#020309"/><Floor/><AiNet f={f*0.2} p={[0,2.2,-1]} s={1.3} n={160} power={0.4} dead={0.6}/><RedWall p={[0,0,1]} h={4.4} o={ease(f,10,30)} w={4.6}/></S3><Vig/>
    <Big f={f} top={330} size={74} delay={16}>「もう、作るべきではない」</Big></AbsoluteFill>;
  case 'see5':return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f*2} s={1.2} power={1.2} col="#ff9a8a"/><Vig/><Big f={f} top={160} size={64} delay={4}>その強さを示す<span style={{color:'#ff8a8a'}}>データ</span></Big></AbsoluteFill>;
  case 'uk0':return <AbsoluteFill><Foot src="e5s/lon.mp4" dim={.55}/><Country f={f} name="イギリス" flag="uk"/>
    <NewsCard f={f} flag={<UKFlag w={240}/>} date="2026年12月1日" org="AI安全研究所（AISI）" sub="イギリス政府のAI安全機関" y={260}/></AbsoluteFill>;
  case 'uk1':case 'uk2':{const N=7;const path=[[0,0],[1,0],[1,1],[2,1],[3,1],[3,2],[4,2],[4,3],[5,3],[6,3],[6,4],[6,5],[6,6]];const pr=id==='uk2'?ease(f,4,d*0.7):0;const th=f*0.003;const cnt=Math.floor(ease(f,d*0.5,d-10,0,12.99));
    return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[Math.sin(th)*4+2,11,13]} look={[0,0,0]} fov={40} amb={0.4}><Fog n={14} far={44}/><Floor/>
      {Array.from({length:N*N},(_,k)=>{const x=k%N,z=Math.floor(k/N);const hit=path.findIndex(q=>q[0]===x&&q[1]===z);const on=hit>=0&&hit<pr*path.length;const core=x===6&&z===6;
        return <Box key={k} p={[-6+x*2,core?1:0.5,-6+z*2]} s={[1.4,core?2:1,1.4]} c={on?'#7a1a1a':core?'#5a4510':'#1c2850'} e={on?0.6:core?0.4:0.15}/>;})}
      {[-7.2,6.8].map(z=><Box key={z} p={[0,0.9,z]} s={[15,1.8,0.25]} c="#c9a24a" e={0.25}/>)}{[-7.2,6.8].map(x=><Box key={'x'+x} p={[x,0.9,0]} s={[0.25,1.8,14]} c="#c9a24a" e={0.25}/>)}
      {pr>0&&path.slice(0,Math.ceil(pr*path.length)).map((q,k)=><mesh key={'p'+k} position={[-6+q[0]*2,1.25,-6+q[1]*2]}><sphereGeometry args={[0.22,12,12]}/><meshBasicMaterial color="#ff4040"/></mesh>)}</S3><Vig/>
      {id==='uk1'?<Info f={f} x={1240} y={160} w={600} head="ハッキング演習「Zero Energy」" src="英AI安全研究所（2026年12月1日）" delay={6}><div style={{fontSize:36,fontWeight:900,lineHeight:1.45,marginTop:6}}>守りを固めた会社のネットワーク<br/>約<span style={{color:GOLD}}>5か月</span>かけて構築・いちばん難しい演習</div></Info>
      :<Info f={f} x={1240} y={160} w={600} head="OpenAIの最新AI（GPT-6.2 Astra）" src="英AI安全研究所（2026年12月1日）" delay={4}><div style={{fontSize:92,fontWeight:900,color:'#ff6a6a',lineHeight:1.05}}>{Math.max(cnt,0)}<span style={{fontSize:44,color:'#fff'}}> / 12回 突破</span></div><div style={{fontSize:40,fontWeight:900}}>最速 <span style={{color:GOLD}}>5時間18分</span></div></Info>}
      <Country f={f} name="イギリス" flag="uk"/></AbsoluteFill>;}
  case 'uk3':return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={0.9} power={0.5} look={[2,2.2,0]}/><Vig/><Country f={f} name="イギリス" flag="uk"/>
    <Info f={f} x={1180} y={240} w={640} head="最速で突破したときの費用" src="英AI安全研究所（2026年12月1日）※利用料金からの推定" delay={4}><div style={{fontSize:120,fontWeight:900,color:GOLD,lineHeight:1.05}}>約50<span style={{fontSize:56}}>ドル</span></div><div style={{fontSize:40,fontWeight:900,marginTop:6}}>＝ 日本円で<span style={{color:GOLD}}>1万円未満</span></div></Info></AbsoluteFill>;
  case 'uk4':{const a=ease(f,8,40),b=ease(f,24,60);return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,3.0,10]} look={[0,2.0,0]} fov={42} amb={0.35}><Fog n={8} far={30}/><Floor/><Bar3 x={-2.4} h={0.05} c="#5d77b0" w={1.6}/><Bar3 x={2.4} h={4.6*b} c="#ff5050" w={1.6}/></S3><Vig/><Country f={f} name="イギリス" flag="uk"/>
    <Chip f={f} x={620} y={190} c="#5d77b0" delay={6}>ひとつ前の世代：0回</Chip><Chip f={f} x={1300} y={190} c={RED} delay={24}>最新AI：12回中12回</Chip>
    <div style={{position:'absolute',right:70,top:120,fontFamily:SANS,fontSize:18,color:'rgba(200,210,235,.7)',opacity:a}}>英AI安全研究所（2026年12月1日）</div></AbsoluteFill>;}
  case 'uk5':return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={1.0} power={0.6} col="#ff9a8a"/><Vig/><Country f={f} name="イギリス" flag="uk"/>
    <Info f={f} x={1180} y={300} w={680} head="ただし、演習の条件" src="英AI安全研究所（2026年12月1日）" delay={4}><div style={{fontSize:40,fontWeight:900,marginTop:6,whiteSpace:'nowrap'}}>AIの<span style={{color:GOLD}}>安全装置をオフ</span>にして実施</div></Info></AbsoluteFill>;
  case 'oa0':case 'oa7':{const th=f*0.004;const br=id==='oa7'?ease(f,40,60):0;return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[Math.sin(th)*2,3,10]} look={[0,2.3,0]} fov={42} amb={0.3}><Fog n={8} far={28}/><Floor/>
      <AiNet f={f} p={[-2.6,2.3,0]} s={1.1} n={110} col="#ffd884" power={1}/><AiNet f={f*1.1} p={[2.6,2.3,0]} s={1.1} n={110} power={1}/>
      {id==='oa7'&&[-2.6,2.6].map(x=><group key={x} position={[x,lerp(5,0,br),0]}><RedWall p={[0,0,1.5]} h={4} o={br} w={2.6}/></group>)}</S3><Vig/>
    <Chip f={f} x={640} y={250} c={GOLD} delay={6}>Anthropic</Chip><Chip f={f} x={1280} y={250} c={BLUE} delay={20}>OpenAI</Chip></AbsoluteFill>;}
  case 'oa1':return <AbsoluteFill><Foot src="e6m/type_dark.mp4" dim={.65}/><Country f={f} name="アメリカ" flag="us"/>
    <NewsCard f={f} flag={<USFlag w={220}/>} date="2026年11月22日" org="OpenAI" sub="研究トップ（チーフサイエンティスト） ヤクブ・パホツキ氏" head="論考「Perplexity and Intelligence」で、業界共通の“上限”を提案"/></AbsoluteFill>;
  case 'oa2':case 'oa3':{const val=id==='oa2'?ease(f,10,d-10,0.1,0.72):0.72+0.02*Math.sin(f/6);return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,3.0,8.5]} look={[0,3.0,0]} fov={40} amb={0.3}><Fog n={6} far={20}/><Gauge f={f} val={val}/><AiNet f={f} p={[0,1.6,-2]} s={0.6} n={70} power={0.5}/></S3><Vig/>
    {id==='oa2'?<><Chip f={f} x={960} y={160} c={BLUE} size={44} delay={4}>AIの賢さのスピードメーター</Chip><Chip f={f} x={1440} y={330} c={RED} size={32} delay={50}>ここを越える前に、全社で止まる</Chip></>
    :<Info f={f} x={1240} y={640} w={600} head="目盛り＝パープレキシティ" src="OpenAI・パホツキ氏（2026年11月22日）" delay={6}><div style={{fontSize:32,fontWeight:900,lineHeight:1.45,marginTop:6}}>次の言葉をどれだけ当てられるか<br/><span style={{color:GOLD}}>小さいほど賢い</span></div></Info>}</AbsoluteFill>;}
  case 'oa4':case 'oa5':{const data:[string,number][]= [['GPT-3.5',0.99],['GPT-4',0.91],['今の最先端',0.79]];const X=(v:number)=>(1.02-v)/(1.02-0.6);const band=id==='oa5'?ease(f,6,24):0;
    return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={0.8} power={0.35} look={[-3,2.2,0]}/><Vig/>
      <div style={{position:'absolute',left:200,top:150,width:1520,height:620,background:'rgba(8,12,28,.9)',borderRadius:14,border:'2px solid rgba(150,180,255,.25)',fontFamily:SANS,color:'#fff',opacity:ease(f,0,10)}}>
        <div style={{position:'absolute',left:34,top:22,fontSize:30,fontWeight:800,color:'#c9d4ee'}}><span style={{display:'inline-block',width:8,height:28,background:RED,marginRight:12,verticalAlign:'middle'}}/>OpenAIが公開した社内の数字（log-perplexity：数字が小さいほど賢い／棒は右に長いほど賢い）</div>
        {data.map((q,k)=><div key={k} style={{position:'absolute',left:60,top:120+k*120,display:'flex',alignItems:'center'}}><div style={{width:230,fontSize:36,fontWeight:900,color:k===2?GOLD:'#cfd8ee'}}>{q[0]}</div>
          <div style={{height:62,width:ease(f,6+k*10,40+k*10,0,X(q[1]))*1000,background:k===2?GOLD:'#5d77b0',borderRadius:6}}/><div style={{marginLeft:18,fontSize:40,fontWeight:900,opacity:ease(f,30+k*10,40+k*10)}}>{k===2?'0.8未満':q[1].toFixed(2)}</div></div>)}
        <div style={{position:'absolute',left:290+X(0.70)*1000,top:100,width:(X(0.68)-X(0.70))*1000+16,height:400,background:'rgba(229,38,47,.35)',border:`3px solid ${RED}`,opacity:band}}/>
        {id==='oa5'&&<div style={{position:'absolute',left:290+X(0.70)*1000-210,top:510,width:440,textAlign:'center',fontSize:30,fontWeight:900,color:'#ff8a8a',opacity:band}}>0.68〜0.70：次の大きな変化？</div>}
        <div style={{position:'absolute',left:34,bottom:16,fontSize:18,color:'rgba(200,210,235,.7)'}}>出典：OpenAI・パホツキ氏「Perplexity and Intelligence」（2026年11月22日）※「今の最先端」は0.8未満とだけ公表</div></div></AbsoluteFill>;}
  case 'oa6':{const rise=ease(f,6,d*0.6);return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,3,11]} look={[0,3,0]} fov={42} amb={0.3}><Fog n={8} far={30}/><Floor/>
      <AiNet f={f} p={[0,lerp(1.4,4.1,rise),0]} s={lerp(0.6,1.3,rise)} n={140} power={1}/>
      <mesh position={[0,5.6,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[8,5]}/><meshBasicMaterial color="#ff6a6a" transparent opacity={0.18} side={THREE.DoubleSide} depthWrite={false}/></mesh>
      <lineSegments position={[0,5.6,0]} rotation={[-Math.PI/2,0,0]}><edgesGeometry args={[new THREE.PlaneGeometry(8,5)]}/><lineBasicMaterial color="#ff6a6a"/></lineSegments>
      <Figure p={[-4.4,0,-0.5]} s={1.0}/></S3><Vig/>
    <Info f={f} x={1240} y={180} w={600} head="11月30日 OpenAI（アルトマン氏ら）" src="Unite.AI（2026年11月30日）" delay={6}><div style={{fontSize:38,fontWeight:900,lineHeight:1.4,marginTop:6}}>超知能が人間より<br/><span style={{color:GOLD}}>どこまで賢くなっていいか</span><br/>上限を決めよう</div></Info></AbsoluteFill>;}
  case 'con0':return <AbsoluteFill style={{background:'#0a0206'}}><Orb f={f} s={1} power={0.4} col="#ff8a8a"/><AbsoluteFill style={{background:'rgba(60,0,10,.35)'}}/><Vig/><Big f={f} top={380} size={110} delay={4}>反対の声</Big></AbsoluteFill>;
  case 'con1':{const a=ease(f,8,30);return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,3.0,10]} look={[0,2.0,0]} fov={42} amb={0.35}><Fog n={8} far={30}/><Floor/><Bar3 x={-2.4} h={0.5*a} c={GOLD} w={1.6}/><Bar3 x={2.4} h={5.4*ease(f,30,70)} c="#8a93ab" w={1.6}/></S3><Vig/>
    <Chip f={f} x={620} y={190} c={GOLD} delay={10}>14日</Chip><Chip f={f} x={1300} y={190} c={GREY} delay={36}>条件なしで止まるべき</Chip>
    <Info f={f} x={1240} y={420} w={620} head="批判①" src="研究者オーレ・ヘッグストロム氏のブログ（2026年12月）" delay={4}><div style={{fontSize:44,fontWeight:900,marginTop:6}}>14日は<span style={{color:'#ff8a8a'}}>短すぎる</span></div></Info></AbsoluteFill>;}
  case 'con2':{const T=f;return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[-3,6,12]} look={[1,1,0]} fov={42} amb={0.32}><Fog n={8} far={30}/><Floor/>
      <AiNet f={T} p={[3.5,1.2,0]} s={0.85} n={90} col="#ffd884" power={1}/>
      {[0,1,2].map(k=><AiNet key={k} f={T*1.2} p={[-3.5-k*1.2,1.0,-1.5+k*1.5]} s={0.55} n={60} power={0.7}/>)}
      <group position={[0,lerp(5,0,ease(f,20,44)),0]}><group rotation={[0,Math.PI/2,0]}><RedWall p={[0,0,-1.2]} h={3} o={ease(f,20,44)} w={6}/></group></group></S3><Vig/>
    <Info f={f} x={1240} y={150} w={600} head="批判②" src="Tech Policy Press（2026年9月）ほか" delay={4}><div style={{fontSize:38,fontWeight:900,lineHeight:1.4,marginTop:6}}>先頭の会社が規制を求めるのは<br/><span style={{color:'#ff8a8a'}}>ライバル締め出し</span>では？</div></Info></AbsoluteFill>;}
  case 'con3':return <AbsoluteFill><Foot src="e5s/cn.mp4" dim={.55}/><Country f={f} name="中国" flag="cn"/>
    <div style={{position:'absolute',left:300,right:300,top:260,display:'flex',justifyContent:'space-between',alignItems:'center',opacity:ease(f,4,16)}}><USFlag w={300}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:GOLD,textShadow:'0 4px 20px #000',textAlign:'center'}}>差は<br/>半年〜1年</div><CNFlag w={240}/></div>
    <Info f={f} x={1240} y={660} w={600} head="アモデイ氏自身の見立て" src={ESS} delay={20}><div style={{fontSize:32,fontWeight:900,marginTop:6}}>米国の最先端が中国より先を行くのは<br/>せいぜい<span style={{color:GOLD}}>6〜12か月</span></div></Info></AbsoluteFill>;
  case 'con4':{const pts=Array.from({length:30},(_,k)=>[k/29,0.2+0.6*Math.pow(k/29,1.6)+0.04*Math.sin(k*1.7)]);const sh=ease(f,6,d*0.7);return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={0} power={0.4}/><Vig/>
    <svg width={900} height={460} style={{position:'absolute',left:140,top:180,background:'rgba(8,12,28,.85)',borderRadius:12,opacity:ease(f,0,10)}}><text x={26} y={44} fill="#c9d4ee" fontFamily="Noto Sans CJK JP,Hiragino Sans,sans-serif" fontWeight={800} fontSize={26}>投資家の期待（イメージ）</text>
      <polyline points={pts.filter(q=>q[0]<=sh).map(q=>`${40+q[0]*820},${430-q[1]*360}`).join(' ')} fill="none" stroke={GREEN} strokeWidth={6}/></svg>
    <Info f={f} x={1180} y={240} w={640} head="2026年11月" src="Wikipedia「Anthropic」ほか各社報道" delay={14}><div style={{fontSize:44,fontWeight:900,marginTop:6}}>Anthropicが上場<br/><span style={{color:GOLD}}>史上最大の規模</span></div></Info></AbsoluteFill>;}
  case 'sure0':case 'sure1':case 'sure2':case 'sure3':case 'sure4':{const n={sure0:0,sure1:1,sure2:2,sure3:3,sure4:4}[id] as number;
    return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={0.9} power={0.35} look={[-3.4,2.2,0]}/><Vig/>
      <div style={{position:'absolute',left:110,top:150,width:1120,fontFamily:SANS,color:'#fff'}}><div style={{fontSize:40,fontWeight:900,marginBottom:20,opacity:ease(f,0,10)}}>今日の話を、確かさで分けると</div>
        {SURE.map((q,k)=>k<n&&<div key={k} style={{display:'flex',alignItems:'center',gap:20,marginBottom:20,padding:'18px 24px',background:'rgba(8,12,28,.86)',borderLeft:`10px solid ${q[0]}`,borderRadius:8,opacity:k===n-1?ease(f,4,16):1,transform:`translateX(${k===n-1?ease(f,4,16,-30,0):0}px)`}}>
          <div style={{minWidth:120,textAlign:'center',fontSize:32,fontWeight:900,color:'#0a0f1e',background:q[0],borderRadius:8,padding:'4px 0'}}>{q[1]}</div><div style={{fontSize:34,fontWeight:800}}>{q[2]}</div></div>)}</div></AbsoluteFill>;}
  case 'ask0':case 'ask1':return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,2.4,9]} look={[0,1.6,0]} fov={40} amb={0.4}><Fog n={6} far={22}/><Floor/><Figure p={[-2.8,0,0]} s={1.3} c="#9fb8ff"/><Figure p={[2.8,0,0]} s={1.3} c="#ffe3a0"/></S3><Vig/>
    <div style={{position:'absolute',left:180,top:170,width:640,padding:'26px 34px',background:'#fff',color:'#111',borderRadius:22,fontFamily:SANS,fontWeight:900,fontSize:42,opacity:ease(f,4,14)}}>AIの会社がブレーキなんて、<br/>宣伝でしょ？</div>
    {id==='ask1'&&<div style={{position:'absolute',right:120,top:300,width:820,padding:'26px 34px',background:GOLD,color:'#111',borderRadius:22,fontFamily:SANS,fontWeight:900,fontSize:38,lineHeight:1.45,opacity:ease(f,6,18)}}>宣伝かもしれない。でも、作っている本人たちが「止まる理由がある」と言い始めた。<br/>それ自体がニュースなんだ。</div>}</AbsoluteFill>;
  case 'ed0':return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={V3([0,1.9,1.5],[0,2.6,11],ease(f,0,d))} look={[0,1.9,-8]} fov={46} amb={0.25}><Fog n={4} far={28}/><Floor/><Hall on={0.7}/><AiNet f={f} p={[0,2.0,-7]} s={1.15} n={110} power={0.9}/><RedWall p={[0,0,-4.6]} h={3.4} o={0.9} w={4.2}/></S3><Vig/></AbsoluteFill>;
  case 'ed1':{const up=0.5+0.5*Math.sin(f/9);return <AbsoluteFill style={{background:'#03050c'}}><S3 cam={[0,2.4,8]} look={[0,2.2,0]} fov={40} amb={0.25}><Fog n={5} far={22}/><Floor/><AiNet f={f} p={[0,2.2,-1.5]} s={1.2} n={110} power={0.8}/><group position={[0,up*3.5,0]}><RedWall p={[0,0,0.4]} h={4.4} o={0.9} w={5}/></group></S3><Vig/>
    <Chip f={f} x={560} y={220} c={BLUE} delay={6} size={40}>ブレーキを外す？</Chip><Chip f={f} x={1360} y={220} c={RED} delay={30} size={40}>もっと強く踏む？</Chip></AbsoluteFill>;}
  case 'ed2':return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={1} power={0.5}/><Vig/>
    <div style={{position:'absolute',left:560,right:560,top:300,padding:'30px 40px',background:'rgba(255,255,255,.95)',borderRadius:24,fontFamily:SANS,fontWeight:900,fontSize:46,color:'#111',textAlign:'center',opacity:ease(f,4,14)}}>💬 あなたはどっち？<div style={{fontSize:30,color:'#555',marginTop:8}}>コメントで教えてください</div></div></AbsoluteFill>;
  case 'ed3':{const gl=f>20&&f%23<3;return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={1.2} power={1.3} col={gl?'#ff6a6a':undefined}/><Vig/>
    <div style={{position:'absolute',left:1180,top:330,transform:`rotate(-8deg) scale(${ease(f,40,50,1.6,1)})`,opacity:ease(f,40,48),border:`8px solid ${RED}`,color:RED,fontFamily:SANS,fontWeight:900,fontSize:64,padding:'10px 30px',borderRadius:12,background:'rgba(0,0,0,.4)'}}>待ち期間：なし</div>
    <div style={{position:'absolute',left:140,top:170,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#cfd8ee',opacity:ease(f,4,14)}}>この動画を作ったAI</div></AbsoluteFill>;}
  case 'ed4':return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f} s={0} power={0.7}/><Vig/>
    <div style={{position:'absolute',left:0,right:0,top:250,textAlign:'center',fontFamily:SANS,color:'#fff'}}><div style={{fontSize:44,fontWeight:800,color:'#cfd8ee',opacity:ease(f,0,10)}}>次の速報も、すぐに。</div>
      <div style={{display:'inline-block',marginTop:30,fontSize:72,fontWeight:900,background:RED,padding:'14px 60px',borderRadius:16,transform:`scale(${ease(f,10,24,0.8,1)})`,opacity:ease(f,10,20)}}>チャンネル登録</div>
      <div style={{fontSize:38,fontWeight:800,marginTop:26,opacity:ease(f,20,30)}}>超知能の前夜</div></div></AbsoluteFill>;
  }
  return <AbsoluteFill style={{background:'#03050c'}}><Orb f={f}/></AbsoluteFill>;};

const ChTag:React.FC<{ch:string}>=({ch})=>{const f=useCurrentFrame();const n=CHN[ch];if(!n)return null;return <div style={{position:'absolute',left:352,top:38,height:44,display:'flex',alignItems:'center',fontFamily:SANS,fontWeight:800,fontSize:24,color:'#fff',background:'rgba(8,12,26,.8)',padding:'0 18px',borderLeft:`4px solid ${GOLD}`,letterSpacing:2,zIndex:31}}>{n}</div>;};
const SFX3:{[id:string]:[string,number,number][]}={pre3:[['stamp',60,.25]],three2:[['pop',20,.15]],rsi0:[['whoosh',0,.2]],law1:[['sting',0,.2]],see0:[['noti',0,.25]],see4:[['heart',0,.3]],uk2:[['glitch',20,.2]],con0:[['sting',0,.25]],ed3:[['stamp',40,.3]],ed4:[['ding',10,.25]]};
const OPENS=['three','rsi0','law0','see0','oa0','con0','sure0','ed0'];
export const Sk3:React.FC=()=>{let at=0;const T=durSk3();
  return <AbsoluteFill style={{background:'#04060f'}}>
    {ROWS.map((r,k)=>{const d=D(r),st=at;at+=d;const last=k===ROWS.length-1;const op=r.i<=14;
      return <Sequence key={k} from={st} durationInFrames={d+(last?TAIL:0)}>
        <V r={r} d={d}/><Sub text={r.t}/><ChTag ch={r.ch}/>
        <Audio src={staticFile(r.wav)}/>
        {(op?(SFX as any)[r.i]&&r.i!==1?(SFX as any)[r.i]:r.i===1?[['riser',0,.2],['stamp',62,.35]]:[]:(SFX3[r.id]||[])).map((x:any,q:number)=><Sequence key={'s'+q} from={x[1]} durationInFrames={90}><Audio src={staticFile(`s/${x[0]}.wav`)} volume={x[2]}/></Sequence>)}
        {OPENS.includes(r.id)&&<Sequence from={0} durationInFrames={60}><Audio src={staticFile('s/whoosh.wav')} volume={0.18}/></Sequence>}
      </Sequence>;})}
    <Audio src={staticFile('bgm.mp3')} loop volume={(fr)=>{const t=fr/30;const v=0.065*(1+0.41*Math.min(1,Math.max(0,(34-t)/4)));const fin=Math.min(1,0.4+t/2);const fout=Math.min(1,Math.max(0,(T/30-t)/4));return v*fin*fout;}}/>
    <Chrome/>
  </AbsoluteFill>;};
