import React from 'react';
import {AbsoluteFill} from 'remotion';
import scenes7 from './scenes7.json';
import {SERIF,SANS,ease,Canvas3,Globe,Card,rnd} from './Pilot';
import {cl,lerp,pj,S3,Txt,AiIcon,PIcon,Tag,proj,MONO} from './Kit';
import {Box,Floor,Wall,Racks,Fan,Desk,Chair,Bed,Win,Building,Paper,Glow} from './Ep';
import {AiNet} from './AIDesign';

export const SC7=scenes7 as any[];
export const mkAt7=(i:number,T:number)=>{const tx=SC7.find(s=>s.i===i).text as string;return (sub:string,off=0)=>T*(Math.max(0,tx.indexOf(sub))/tx.length)+off;};
export const srcOf=(i:number)=>{let k=i;while(k>0){const s=SC7.find(x=>x.i===k);if(s&&s.src&&s.src!=='同上')return s.src;k--;}return '';};

// ---------- 人物（ハヤト・妻・ミオ・タナカさん・医師・ふつうの人） ----------
export const ROLE:any={
  H:{shirt:'#6f9fe0',pants:'#3f5a94',helmet:true},
  W:{shirt:'#c9a6f0',pants:'#5b4a86',hair:'#3a2a20',long:true},
  M:{shirt:'#ffb0c8',pants:'#7a84c0',s:0.62},
  T:{shirt:'#a7b0c2',pants:'#4a5068',hair:'#d9d9d9'},
  D:{shirt:'#ffffff',pants:'#8fa3c8'},
  G:{shirt:'#dfe6f5',pants:'#5d6c96'},
  Y:{shirt:'#ff9a5a',pants:'#7a4a2a'},
  K:{shirt:'#2f3b5f',pants:'#2a3350',cap:true},
};
export const Man:React.FC<any>=({p=[0,0,0],s=1,r='G',rot=0,bob=0,lean=0,shirt,pants})=>{const o={...ROLE[r]};const sc=s*(o.s||1);const sh=shirt||o.shirt,pa=pants||o.pants;
  return <group position={[p[0],p[1]+Math.abs(Math.sin(bob))*0.04*sc,p[2]]} scale={sc} rotation={[lean,rot,0]}>
  <mesh position={[0,0.36,0]}><capsuleGeometry args={[0.17,0.4,8,16]}/><meshStandardMaterial color={pa} roughness={.8}/></mesh>
  <mesh position={[0,0.9,0]}><capsuleGeometry args={[0.215,0.34,8,16]}/><meshStandardMaterial color={sh} roughness={.7}/></mesh>
  <mesh position={[0,1.44,0]}><sphereGeometry args={[0.21,24,24]}/><meshStandardMaterial color="#f3dcc2" roughness={.7}/></mesh>
  {o.helmet?<><mesh position={[0,1.5,0]}><sphereGeometry args={[0.235,24,24,0,Math.PI*2,0,Math.PI*0.5]}/><meshStandardMaterial color="#ffd23a" roughness={.4}/></mesh><mesh position={[0,1.5,0.1]}><cylinderGeometry args={[0.27,0.27,0.03,24]}/><meshStandardMaterial color="#ffd23a" roughness={.4}/></mesh></>
   :o.cap?<><mesh position={[0,1.52,0]}><sphereGeometry args={[0.225,24,24,0,Math.PI*2,0,Math.PI*0.5]}/><meshStandardMaterial color="#26304f" roughness={.6}/></mesh><mesh position={[0,1.52,0.14]}><boxGeometry args={[0.3,0.03,0.18]}/><meshStandardMaterial color="#26304f"/></mesh></>
   :<mesh position={[0,1.5,-0.02]} scale={[1.06,o.long?1.15:0.9,1.06]}><sphereGeometry args={[0.21,24,24,0,Math.PI*2,0,Math.PI*(o.long?0.72:0.55)]}/><meshStandardMaterial color={o.hair||'#2a2018'} roughness={.9}/></mesh>}
  </group>;};
// 2D名札
export const NameTag:React.FC<any>=({at,f=99,r='G',children,size=32})=>{const c=r==='H'?['#04122b','#ffd23a']:r==='A'?['#04122b','#bfeaff']:r==='S'?['#fff','#d23a3a']:r==='M'?['#3a0a1e','#ffc4d6']:r==='Y'?['#2b1204','#ffb07a']:['#fff','rgba(8,14,36,.88)'];
  return <Tag at={at} f={f} color={c[0]} bg={c[1]} border={r==='G'||r==='T'||r==='W'||r==='D'?'rgba(190,205,255,.6)':c[1]} size={size}>{children}</Tag>;};
export const YT:React.FC<any>=({at,f=99,c='#ffd84a',size=32,children})=>(<div style={{position:'absolute',left:at[0],top:at[1],transform:'translate(-50%,-100%)',opacity:ease(f,0,10),fontFamily:SANS,fontWeight:800,fontSize:size,color:c,letterSpacing:2,padding:'6px 18px',borderRadius:10,background:'rgba(8,14,36,.88)',border:`2px solid ${c}`,whiteSpace:'nowrap'}}>{children}</div>);

// ---------- 12枚めくりカレンダー ----------
export const Cal:React.FC<any>=({f=99,m=1,x=150,y=170,s=1,flip=true,o=1,big=false})=>{const fl=flip?ease(f,0,16):1;const W=520,H=600;
  const page=(n:number,st:any)=>(<div style={{position:'absolute',left:0,top:40,width:W,height:H-40,background:'#f7f1df',borderRadius:'0 0 14px 14px',boxShadow:'0 20px 60px rgba(0,0,0,.5)',textAlign:'center',fontFamily:SERIF,color:'#1b2238',...st}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,letterSpacing:6,color:'#6a7391',marginTop:34}}>超知能が生まれて</div>
    <div style={{fontWeight:900,fontSize:n>=10?250:290,lineHeight:1.05,marginTop:6,color:n===12?'#c0392b':'#1b2238'}}>{n}</div>
    <div style={{fontWeight:900,fontSize:62,letterSpacing:8,marginTop:-6}}>か月目</div>
    <div style={{display:'flex',justifyContent:'center',gap:8,marginTop:30}}>{Array.from({length:12},(_,k)=><div key={k} style={{width:26,height:26,borderRadius:6,background:k<n?'#ffb400':'#d8d1bb'}}/>)}</div></div>);
  return <div style={{position:'absolute',left:x,top:y,width:W,height:H,transform:`scale(${s})`,transformOrigin:'0 0',opacity:o,perspective:1600}}>
    {page(m,{})}
    {flip&&m>1&&fl<1&&page(m-1,{transformOrigin:'50% 0',transform:`rotateX(${fl*105}deg)`,opacity:1-fl*0.6})}
    <div style={{position:'absolute',left:0,top:0,width:W,height:56,background:'#1b2a55',borderRadius:'14px 14px 0 0'}}/>
    {Array.from({length:7},(_,k)=><div key={k} style={{position:'absolute',left:44+k*68,top:-14,width:16,height:46,borderRadius:8,background:'#c9d6f0',border:'3px solid #0c1224'}}/>)}
  </div>;};

// ---------- カウンター「自分で決めたこと」 ----------
export const Counter:React.FC<any>=({n='0',cx=960,cy=470,s=1,o=1,hi=0,label='自分で決めたこと',who})=>(<div style={{position:'absolute',left:cx,top:cy,transform:`translate(-50%,-50%) scale(${s})`,opacity:o,textAlign:'center'}}>
  {who&&<div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:'#ffb07a',letterSpacing:6,marginBottom:10}}>{who}</div>}
  <div style={{fontFamily:SANS,fontWeight:800,fontSize:40,color:'#cfe0ff',letterSpacing:6,marginBottom:14}}>{label}</div>
  <div style={{display:'inline-block',minWidth:300,padding:'6px 40px',borderRadius:22,background:'#0b1430',border:`4px solid ${hi>0?`rgba(255,216,74,${0.5+0.5*hi})`:'rgba(143,180,255,.7)'}`,boxShadow:'inset 0 0 30px rgba(0,0,0,.6)',fontFamily:MONO,fontWeight:900,fontSize:230,lineHeight:1.15,color:'#ffd84a'}}>{n}</div></div>);
export const MiniCounter:React.FC<{o?:number;n?:string}>=({o=1,n='0'})=>(<div style={{position:'absolute',right:54,top:108,opacity:o*0.92,display:'flex',alignItems:'center',gap:14,padding:'6px 10px 6px 18px',borderRadius:10,background:'rgba(6,12,30,.6)',border:'2px solid rgba(143,180,255,.45)'}}>
  <div style={{fontFamily:SANS,fontWeight:800,fontSize:22,color:'#cfe0ff',letterSpacing:2}}>自分で決めたこと</div>
  <div style={{fontFamily:MONO,fontWeight:900,fontSize:40,lineHeight:'48px',color:'#ffd84a',background:'#0b1430',borderRadius:8,padding:'0 14px'}}>{n}</div></div>);

// ---------- 事実カード（見出し・出典つき） ----------
export const Fact:React.FC<any>=({f,i,head,title,children,left=560,top=150,w=800,src,dark})=>(<Paper f={f} left={left} top={top} w={w} head={head} title={title} dark={dark}>{children}<div style={{fontFamily:SANS,fontSize:22,fontWeight:700,color:'#7a8099',marginTop:18,letterSpacing:1}}>出典：{src||srcOf(i)}</div></Paper>);
export const BigNum:React.FC<any>=({children,color='#c0392b',size=96})=>(<div style={{fontFamily:SERIF,fontWeight:900,fontSize:size,lineHeight:1.1,color,margin:'6px 0'}}>{children}</div>);

// ---------- 2Dグラフ（見出し・出典つき） ----------
export const GraphBox:React.FC<any>=({f=99,left=240,top=150,w=1000,h=560,title,src,children,unit})=>(<div style={{position:'absolute',left,top,width:w,height:h,background:'rgba(8,15,38,.88)',border:'2px solid rgba(143,180,255,.45)',borderRadius:14,opacity:ease(f,0,12)}}>
  <div style={{position:'absolute',left:28,top:18,fontFamily:SANS,fontWeight:800,fontSize:32,color:'#eaf2ff',letterSpacing:3}}>{title}</div>
  {unit&&<div style={{position:'absolute',right:28,top:24,fontFamily:SANS,fontWeight:700,fontSize:22,color:'#8fa8e8'}}>{unit}</div>}
  {children}
  {src&&<div style={{position:'absolute',left:28,bottom:14,fontFamily:SANS,fontWeight:700,fontSize:20,color:'#8fa8e8'}}>出典：{src}</div>}</div>);

// ---------- スマホ（中身つき） ----------
export const Phone7:React.FC<any>=({x=760,y=120,sc=0.86,o=1,children,glow=0})=>(<div style={{position:'absolute',left:x,top:y,width:400*sc,height:690*sc,opacity:o}}><div style={{width:400,height:690,transform:`scale(${sc})`,transformOrigin:'0 0',borderRadius:54,background:'#0a1020',border:'10px solid #2f3b5f',boxShadow:`0 30px 80px rgba(0,0,0,.6), 0 0 ${30+glow*40}px rgba(120,170,255,${0.2+glow*0.2})`,overflow:'hidden',position:'relative',boxSizing:'border-box'}}><div style={{position:'absolute',left:130,top:12,width:120,height:26,borderRadius:14,background:'#000'}}/>{children}</div></div>);
export const AppHead:React.FC<any>=({title='アカツキ'})=>(<div style={{position:'absolute',left:0,right:0,top:52,height:70,display:'flex',alignItems:'center',justifyContent:'center',gap:12,borderBottom:'2px solid #24315a'}}><div style={{position:'relative',width:50,height:50}}><AiIcon x={25} y={25} r={18}/></div><div style={{fontFamily:SANS,fontWeight:900,fontSize:32,color:'#eaf2ff',letterSpacing:3}}>{title}</div></div>);
export const Chat:React.FC<any>=({y,me,children,o=1,w=290})=>(<div style={{position:'absolute',top:y,left:me?undefined:20,right:me?20:undefined,maxWidth:w,padding:'14px 20px',borderRadius:22,background:me?'#3f6fd8':'#bfeaff',color:me?'#fff':'#04122b',fontFamily:SANS,fontWeight:800,fontSize:28,lineHeight:1.4,opacity:o,transform:`translateY(${(1-o)*14}px)`}}>{children}</div>);
export const AgreeBtn:React.FC<any>=({f=99,tap=40,o=1})=>{const pr=f>tap&&f<tap+8;const dn=f>=tap+8;return <div style={{position:'absolute',left:0,right:0,top:0,bottom:0,opacity:o}}>
  <AppHead/><div style={{position:'absolute',left:30,right:30,top:150,fontFamily:SANS,fontWeight:900,fontSize:32,color:'#eaf2ff',lineHeight:1.5}}>利用規約</div>
  {Array.from({length:11},(_,k)=><div key={k} style={{position:'absolute',left:30,width:k%4===3?200:330,top:210+k*26,height:10,borderRadius:5,background:'#2a3964'}}/>)}
  <div style={{position:'absolute',left:40,right:40,top:540,height:86,borderRadius:43,background:dn?'#3fd08a':'#3f6fd8',transform:`scale(${pr?0.93:1})`,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',textAlign:'center',lineHeight:'86px',letterSpacing:4}}>{dn?'✓ 同意済み':'同意する'}</div></div>;};
export const Finger:React.FC<any>=({x,y,o=1})=>(<svg width={120} height={170} viewBox="0 0 60 85" style={{position:'absolute',left:x-30,top:y-10,opacity:o,filter:'drop-shadow(0 8px 14px rgba(0,0,0,.5))'}}><path d="M22 6 Q22 0 28 0 Q34 0 34 6 L34 38 Q46 36 50 44 L50 70 Q50 84 36 84 L24 84 Q14 84 10 74 L4 56 Q2 50 8 48 Q14 46 18 54 L22 60 Z" fill="#f3dcc2" stroke="#b89a7a" strokeWidth={2}/></svg>);

// ---------- 3Dの舞台セット ----------
export const Room7:React.FC<any>=({wall='#16224a',floor='#0e1730',w=14,zb=-2.2})=>(<group><mesh position={[0,3,zb]}><planeGeometry args={[w,6]}/><meshStandardMaterial color={wall} roughness={1}/></mesh><Box p={[0,-0.03,0.6]} s={[w,0.06,5.6]} c={floor}/></group>);
export const Kitchen:React.FC<any>=({x=-1,night=true,dc=false})=>(<group><Room7 wall="#3b4a7c" floor="#2a3458"/><Win p={[x+3.2,2.6,-2.15]} w={2.2} h={1.5} c={night?'#0c1a44':'#9fc6f2'} moon={night&&!dc}>{dc&&<group position={[0,-0.45,0.02]}>{[-0.7,-0.2,0.35,0.8].map((q,k)=><Box key={k} p={[q,0.1+(k%2)*0.05,0]} s={[0.4,0.3+(k%2)*0.12,0.02]} c="#0c1224" ec="#ffe2a0" e={1.2}/>)}</group>}</Win>
  <Box p={[x-1.6,0.5,-1.6]} s={[3.2,1.0,0.9]} c="#566a9e"/><Box p={[x-1.6,1.03,-1.6]} s={[3.3,0.06,1.0]} c="#c9d6f0"/><Box p={[x-2.6,1.8,-2.05]} s={[1.3,0.7,0.2]} c="#4a5a8a"/>
  <Box p={[x+0.9,0.72,0.3]} s={[1.6,0.07,1.0]} c="#8a6a4a"/>{[[-0.7,-0.4],[0.7,-0.4],[-0.7,0.4],[0.7,0.4]].map((q,k)=><Box key={k} p={[x+0.9+q[0],0.36,0.3+q[1]]} s={[0.06,0.72,0.06]} c="#6a4f36"/>)}</group>);
export const Monitor:React.FC<any>=({p=[0,1.8,-1.5],w=3.2,h=1.8,c='#0c1a33'})=>(<group position={p}><Box s={[w+0.16,h+0.16,0.12]} c="#26304f"/><mesh position={[0,0,0.07]}><planeGeometry args={[w,h]}/><meshBasicMaterial color={c}/></mesh><Box p={[0,-h/2-0.5,0]} s={[0.12,1,0.12]} c="#26304f"/></group>);
export const Table:React.FC<any>=({p=[0,0,0],w=3.6,d=1.4,c='#3a466b'})=>(<group position={p}><Box p={[0,0.74,0]} s={[w,0.08,d]} c={c}/><Box p={[0,0.37,0]} s={[0.2,0.74,0.2]} c="#26304f"/><Box p={[0,0.03,0]} s={[1,0.06,0.6]} c="#26304f"/></group>);
export const Robot:React.FC<any>=({p=[0,0,0],f=0,ph=0,s=1,c='#f2a33a'})=>{const a=Math.sin(f*0.12+ph);return <group position={p} scale={s}><Box p={[0,0.2,0]} s={[0.8,0.4,0.8]} c="#3a466b"/><mesh position={[0,0.5,0]}><cylinderGeometry args={[0.22,0.28,0.25,16]}/><meshStandardMaterial color={c} roughness={.5}/></mesh>
  <group position={[0,0.6,0]} rotation={[0,a*0.9,0]}><group rotation={[0,0,0.5+a*0.25]}><Box p={[0,0.6,0]} s={[0.18,1.2,0.18]} c={c}/><group position={[0,1.2,0]} rotation={[0,0,-1.4-a*0.3]}><Box p={[0,0.45,0]} s={[0.14,0.9,0.14]} c={c}/><Box p={[0,0.95,0]} s={[0.3,0.1,0.18]} c="#c9d6f0"/></group></group></group></group>;};
export const Crate:React.FC<any>=({p,s=[0.7,0.5,0.7],c='#8fa3c8',e=0})=>(<Box p={p} s={s} c={c} e={e}/>);
export const Field:React.FC<any>=({c='#1e3a2a'})=>(<group>{Array.from({length:8},(_,k)=><Box key={k} p={[-7+k*2,-0.02,2]} s={[1.9,0.04,8]} c={k%2?c:'#244632'}/>)}</group>);
export const House:React.FC<any>=({p=[0,0,0],s=1,lit=1,c='#c9d6f0'})=>(<group position={p} scale={s}><Box p={[0,0.4,0]} s={[0.9,0.8,0.8]} c={c}/><mesh position={[0,1.0,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[0.75,0.5,4]}/><meshStandardMaterial color="#8a4a4a" roughness={.7}/></mesh><Box p={[0.2,0.45,0.41]} s={[0.22,0.22,0.02]} c="#0c1224" ec="#ffe2a0" e={lit}/></group>);
export const Sea:React.FC<any>=({f=0,sun=1})=>(<group><mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.01,-10]}><planeGeometry args={[60,20]}/><meshStandardMaterial color="#2a5a9a" roughness={.3} metalness={.2} emissive="#ff9a5a" emissiveIntensity={0.08*sun}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,4]}><planeGeometry args={[60,12]}/><meshStandardMaterial color="#e8d2a6" roughness={1}/></mesh>
  {Array.from({length:5},(_,k)=>{const u=((f/90)+k/5)%1;return <mesh key={k} rotation={[-Math.PI/2,0,0]} position={[0,0.005,-2.0+u*2.0]}><planeGeometry args={[40,0.06]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.5*(1-u)}/></mesh>;})}</group>);
export const Akatsuki:React.FC<any>=({f,p=[0,2.5,0],s=0.8,n=110,power=1})=>(<AiNet f={f} p={p} s={s} n={n} power={power}/>);
export const Sirius:React.FC<any>=({f,p=[0,2.5,0],s=0.8,n=110,power=1})=>(<AiNet f={f} p={p} s={s} n={n} power={power} col="#ff7a6a"/>);

// ---------- その他の2D部品 ----------
export const Lamps:React.FC<any>=({left=600,top=170,cols=10,rows=10,size=46,gap=14,o=1,dim=0,red=-1,blink=0,n=999})=>(<div style={{position:'absolute',left,top,opacity:o}}>{Array.from({length:Math.min(n,cols*rows)},(_,k)=>{const c=k===red?'#ff4b4b':'#3fd08a';return <div key={k} style={{position:'absolute',left:(k%cols)*(size+gap),top:Math.floor(k/cols)*(size+gap),width:size,height:size,borderRadius:'50%',background:c,opacity:(1-dim*0.75)*(blink>0&&(k*7)%10<3?1-blink:1),boxShadow:`0 0 ${8*(1-dim)}px ${c}`}}/>;})}</div>);
export const Btn:React.FC<any>=({x,y,children,pr=false,on=false,color='#3f6fd8',size=40,o=1})=>(<div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%) scale(${pr?0.92:1})`,opacity:o,padding:'16px 44px',borderRadius:40,background:on?'#3fd08a':color,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:size,letterSpacing:4,whiteSpace:'nowrap',boxShadow:on?'0 0 24px rgba(63,208,138,.5)':'0 10px 30px rgba(0,0,0,.4)'}}>{children}</div>);
export const Shadow:React.FC<any>=({x,y,r=60,o=1})=>(<div style={{position:'absolute',left:x,top:y,opacity:o}}><AiIcon x={0} y={0} r={r}/></div>);
export const Envelope:React.FC<any>=({x,y,s=1,o=1,mark=false,label})=>(<div style={{position:'absolute',left:x,top:y,width:220*s,height:140*s,transform:'translate(-50%,-50%)',opacity:o}}><svg width={220*s} height={140*s} viewBox="0 0 220 140"><rect x={2} y={2} width={216} height={136} rx={10} fill="#f7f1df" stroke="#b9b3a0" strokeWidth={3}/><path d="M4 6 L110 80 L216 6" fill="none" stroke="#b9b3a0" strokeWidth={4}/></svg>{mark&&<div style={{position:'absolute',right:14*s,bottom:10*s,width:50*s,height:50*s}}><AiIcon x={25*s} y={25*s} r={18*s}/></div>}{label&&<div style={{position:'absolute',left:14*s,bottom:12*s,fontFamily:SANS,fontWeight:900,fontSize:24*s,color:'#1b2238'}}>{label}</div>}</div>);
export const Notebook:React.FC<any>=({left=700,top=150,w=760,h=600,rows=[],shown=99,hand=true,title='ハヤトのノート',o=1,tilt=-2})=>(<div style={{position:'absolute',left,top,width:w,height:h,opacity:o,transform:`rotate(${tilt}deg)`,background:'#f4efe0',borderRadius:8,boxShadow:'0 24px 60px rgba(0,0,0,.55)',backgroundImage:'repeating-linear-gradient(#f4efe0 0 58px,#9fb8e0 58px 60px)',padding:'26px 40px 0 90px',boxSizing:'border-box',overflow:'hidden'}}>
  <div style={{position:'absolute',left:64,top:0,bottom:0,width:3,background:'#e8a0a0'}}/>
  <div style={{fontFamily:SANS,fontWeight:800,fontSize:26,color:'#6a7391',letterSpacing:3,height:60}}>{title}</div>
  {rows.slice(0,Math.max(0,Math.floor(shown))).map((r:string,k:number)=><div key={k} style={{fontFamily:'"Klee One","Yomogi",'+SERIF,fontWeight:700,fontSize:38,lineHeight:'60px',color:'#2a3a6a',whiteSpace:'nowrap'}}>{r}</div>)}</div>);
export const Doc:React.FC<any>=({f=99,left=560,top=140,w=820,head,title,lines=[],hi=-1,hiP=0,mark=false,stamp,stampF=-99,o=1})=>(<div style={{position:'absolute',left,top,width:w,opacity:o*ease(f,0,12),transform:`translateY(${ease(f,0,14,30,0)}px)`,background:'#f7f1df',color:'#1b2238',borderRadius:10,boxShadow:'0 20px 60px rgba(0,0,0,.55)',padding:'36px 46px',boxSizing:'border-box',fontFamily:SERIF}}>
  {head&&<div style={{fontFamily:SANS,fontWeight:700,fontSize:24,letterSpacing:3,color:'#6a7391'}}>{head}</div>}{title&&<div style={{fontSize:50,fontWeight:900,lineHeight:1.3,marginTop:8}}>{title}</div>}<div style={{height:4,background:'#1b2238',margin:'18px 0 14px'}}/>
  {lines.map((l:string,k:number)=><div key={k} style={{fontFamily:k===hi?SERIF:SANS,fontSize:k===hi?40:30,fontWeight:k===hi?900:700,lineHeight:1.6,padding:'2px 12px',margin:'4px -12px',borderRadius:8,color:l.startsWith('―')?'#b9b3a0':'inherit',background:k===hi?`rgba(255,216,74,${0.85*hiP})`:'transparent'}}>{l}</div>)}
  {mark&&<div style={{position:'absolute',right:26,bottom:22,width:70,height:70}}><AiIcon x={35} y={35} r={24}/></div>}
  {stamp&&<div style={{position:'absolute',right:60,top:40,opacity:ease(f,stampF,stampF+5),transform:`rotate(-12deg) scale(${ease(f,stampF,stampF+8,2.2,1)})`,fontFamily:SERIF,fontWeight:900,fontSize:60,color:'#d92c2c',border:'8px solid #d92c2c',borderRadius:16,padding:'4px 24px',letterSpacing:6,whiteSpace:'nowrap'}}>{stamp}</div>}</div>);
export const Dim:React.FC<{o:number}>=({o})=>(<AbsoluteFill style={{background:'#02040d',opacity:o}}/>);
export {cl,lerp,pj,S3,Txt,AiIcon,PIcon,proj,SERIF,SANS,ease,Canvas3,Globe,Card,rnd,MONO,Box,Floor,Wall,Racks,Fan,Desk,Chair,Bed,Win,Building,Paper,Glow,AiNet};
