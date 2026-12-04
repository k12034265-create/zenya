import React,{useMemo} from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,interpolate,Easing} from 'remotion';
import * as THREE from 'three';
import scenes from './scenes3.json';
import {SERIF,SANS,ease,rnd,Canvas3,breakLine,frames} from './Pilot';
import {Box} from './Ep';
import {cl,lerp,Person} from './Kit';
export {cl,lerp};
export const mk3=(i:number,T:number)=>{const tx=(scenes as any[]).find(s=>s.i===i).text as string;return (sub:string,off=0)=>T*(Math.max(0,tx.indexOf(sub))/tx.length)+off;};
// ---- 色 ----
export const C={ink:'#14213f',sub:'#4d5b7c',blue:'#2a63d6',red:'#e0453a',org:'#e07b00',grn:'#1f9d61',yel:'#f2b632',paper:'#fffdf6',line:'#d7dfec'};
// ---- 動きの部品 ----
export const sc=(f:number,t:number)=>{if(f<t)return 0;const x=Math.min(1,(f-t)/14);return 1-Math.pow(1-x,3)+Math.sin(x*Math.PI)*0.12;};
export const fo=(f:number,t:number,d=8)=>interpolate(f,[t,t+d],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
export const bob=(f:number,k=0,a=6)=>Math.sin(f*0.07+k*1.7)*a;
export const Sfx:React.FC<{at:number;s:string;v?:number}>=({at,s,v=1})=>at<0?null:<Sequence from={Math.max(0,Math.round(at))} durationInFrames={90}><Audio src={staticFile(`s/${s}.wav`)} volume={v}/></Sequence>;
// ---- 背景 ----
export const Bright:React.FC<{tint?:number;dark?:number}>=({tint=0,dark=0})=>{const f=useCurrentFrame();const d=useMemo(()=>{const r=rnd(7);return Array.from({length:26},()=>({x:r()*100,y:r()*100,s:30+r()*120,p:r()*6,c:r()}))},[]);
  return <AbsoluteFill style={{background:tint?'radial-gradient(ellipse at 50% 40%, #fffaf0 0%, #fbe9d4 60%, #f2d6bd 100%)':'radial-gradient(ellipse at 50% 40%, #ffffff 0%, #eef4fc 55%, #d9e5f5 100%)'}}>
    <AbsoluteFill style={{backgroundImage:'linear-gradient(rgba(42,99,214,.06) 2px, transparent 2px), linear-gradient(90deg, rgba(42,99,214,.06) 2px, transparent 2px)',backgroundSize:'80px 80px',backgroundPosition:`${(f*0.3)%80}px ${(f*0.15)%80}px`}}/>
    {d.map((b,i)=><div key={i} style={{position:'absolute',left:`${(b.x+f*0.012*(i%3+1))%104-2}%`,top:`${b.y+Math.sin(f/50+b.p)*1.2}%`,width:b.s,height:b.s,borderRadius:'50%',background:b.c<0.5?'rgba(120,170,255,.10)':'rgba(255,190,120,.08)',filter:'blur(6px)'}}/>)}
    {dark>0&&<AbsoluteFill style={{background:`rgba(8,10,24,${0.86*dark})`}}/>}
  </AbsoluteFill>;};
// ---- 字幕（明るい背景用）----
export const Sub3:React.FC<{text:string;dur:number}>=({text,dur})=>{const f=useCurrentFrame();
  const parts=useMemo(()=>{const p0=text.split(/(?<=。)/).filter(Boolean);const p:string[]=[];for(const x of p0){if(x.length<=44){p.push(x);continue;}const q=x.split(/(?<=、)/);let c='';for(const y of q){if((c+y).length<=36){c+=y;}else{if(c)p.push(c);c=y;}}if(c)p.push(c);}const out:string[]=[];let cur='';for(const x of p){if((cur+x).length<=46){cur+=x;}else{if(cur)out.push(cur);cur=x;}}if(cur)out.push(cur);return out;},[text]);
  const total=parts.reduce((a,p)=>a+p.length,0);let acc=0;const tf=frames(dur);let show=parts[parts.length-1];let st=0;
  for(const p of parts){const end=acc+p.length;if(f<(end/total)*tf){show=p;st=(acc/total)*tf;break;}acc=end;st=(acc/total)*tf;}
  const lines=breakLine(show);
  const sh='0 0 4px #0b1530,3px 3px 0 #0b1530,-3px 3px 0 #0b1530,3px -3px 0 #0b1530,-3px -3px 0 #0b1530,0 3px 0 #0b1530,0 -3px 0 #0b1530,3px 0 0 #0b1530,-3px 0 0 #0b1530,0 6px 14px rgba(0,0,0,.35)';
  return <AbsoluteFill style={{justifyContent:'flex-end',alignItems:'center'}}>
    <div style={{position:'absolute',bottom:0,left:0,right:0,height:300,background:'linear-gradient(to top, rgba(10,20,48,.55) 0%, rgba(10,20,48,.25) 55%, rgba(10,20,48,0) 100%)'}}/>
    <div style={{position:'relative',zIndex:2,marginBottom:60,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:Math.min(58,Math.floor(1700/Math.max(...lines.map(l=>l.length)))),lineHeight:1.4,color:'#fff',textShadow:sh,letterSpacing:2,whiteSpace:'nowrap'}}>{lines.map((l,i)=><div key={i}>{l}</div>)}</div>
  </AbsoluteFill>;};
export const Chrome3:React.FC<{label:string;tag:string}>=({label,tag})=>(<AbsoluteFill>
  <div style={{position:'absolute',left:54,top:44,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#fff',letterSpacing:4,padding:'8px 22px',borderRadius:10,background:C.ink}}>{label}</div>
  {tag?<div style={{position:'absolute',right:54,top:44,fontFamily:SANS,fontWeight:900,fontSize:28,letterSpacing:4,padding:'8px 22px',borderRadius:10,color:tag==='FACT'?C.ink:'#fff',background:tag==='FACT'?C.yel:'#e07b8a'}}>{tag}</div>:null}</AbsoluteFill>);
// ---- 2Dテキスト：弾んで出る ----
export const T3:React.FC<any>=({x,y,size=56,color=C.ink,f,t=0,children,font=SANS,w=900,ls=2,from='pop',o=1,stroke=false,style})=>{const s=sc(f,t);const a=fo(f,t,6);
  const tr=from==='pop'?`translate(-50%,-50%) scale(${0.6+0.4*s})`:from==='left'?`translate(calc(-50% + ${(1-s)*-80}px),-50%)`:from==='up'?`translate(-50%,calc(-50% + ${(1-s)*50}px))`:`translate(-50%,-50%)`;
  return <div style={{position:'absolute',left:x,top:y,transform:tr,opacity:a*o,fontFamily:font,fontWeight:w,fontSize:size,color,whiteSpace:'nowrap',letterSpacing:ls,lineHeight:1.3,textAlign:'center',textShadow:stroke?'0 0 3px #fff,3px 3px 0 #fff,-3px 3px 0 #fff,3px -3px 0 #fff,-3px -3px 0 #fff':'none',...style}}>{children}</div>;};
// テロップ帯（左から滑って出る）
export const Tel:React.FC<any>=({x=960,y=170,f,t=0,children,bg=C.ink,color='#fff',size=48})=>{const s=sc(f,t);return <div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%) skewX(-8deg) translateX(${(1-s)*-120}px)`,opacity:fo(f,t,6),background:bg,padding:'12px 40px',borderRadius:8,boxShadow:'0 10px 30px rgba(20,33,63,.25)'}}><div style={{transform:'skewX(8deg)',fontFamily:SANS,fontWeight:900,fontSize:size,color,whiteSpace:'nowrap',letterSpacing:3}}>{children}</div></div>;};
// 白いカード
export const Cd:React.FC<any>=({x,y,w=600,h=300,f,t=0,children,bc=C.line,bg='#fff',k=0,o=1,style})=>{const s=sc(f,t);return <div style={{position:'absolute',left:x-w/2,top:y-h/2,width:w,height:h,boxSizing:'border-box',opacity:fo(f,t,6)*o,transform:`scale(${0.85+0.15*s})`,background:bg,border:`4px solid ${bc}`,borderRadius:22,boxShadow:'0 18px 40px rgba(20,33,63,.18)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:800,color:C.ink,textAlign:'center',fontSize:42,lineHeight:1.45,...style}}>{children}</div>;};
// タイプライター
export const Typ:React.FC<any>=({text,f,t=0,cps=1.3,style,cursor=true})=>{const n=Math.max(0,Math.floor((f-t)*cps));return <span style={style}>{text.slice(0,n)}{cursor&&n<text.length&&f>=t&&<span style={{opacity:Math.floor(f/8)%2?1:0}}>▍</span>}</span>;};
export const typSfx=(text:string,t:number,cps=1.3,every=2)=>{const r:number[]=[];for(let k=0;k<text.length;k+=every)r.push(t+k/cps);return r;};
// AIアイコン（明るい背景用）
const AIP=(()=>{const p:number[][]=[];for(let i=0;i<18;i++){const a=i*2.399963,q=Math.sqrt((i+0.5)/18);p.push([Math.cos(a)*q,Math.sin(a)*q]);}const e:number[][]=[];for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])<0.52)e.push([i,j]);return {p,e};})();
export const AI3:React.FC<any>=({x,y,r=60,f=0,k=0,o=1,col=C.blue,name,ns=30,eye=0,red=0})=>{const c=red?C.red:col;const yy=y+bob(f,k,5);const rot=f*0.4+k*30;return <><svg width={r*2.8} height={r*2.8} viewBox="-1.4 -1.4 2.8 2.8" style={{position:'absolute',left:x-r*1.4,top:yy-r*1.4,opacity:o,overflow:'visible'}}>
  <circle r={1.3} fill={red?'rgba(224,69,58,.12)':'rgba(42,99,214,.10)'}/><g transform={`rotate(${rot})`}>{AIP.e.map((q,j)=><line key={j} x1={AIP.p[q[0]][0]} y1={AIP.p[q[0]][1]} x2={AIP.p[q[1]][0]} y2={AIP.p[q[1]][1]} stroke={c} strokeWidth={0.045} opacity={.75}/>)}{AIP.p.map((q,j)=><circle key={j} cx={q[0]} cy={q[1]} r={0.075+0.02*Math.sin(f*0.15+j)} fill={j%4===0?C.ink:c}/>)}</g>
  <circle r={0.17} fill={c}/>{eye>0&&<g opacity={eye}><ellipse rx={0.5} ry={0.3} fill="#fff" stroke={c} strokeWidth={0.06}/><circle r={0.17} fill={c}/><circle r={0.07} fill="#111"/></g>}</svg>
  {name&&<div style={{position:'absolute',left:x,top:y+r*1.25+20,transform:'translate(-50%,-50%)',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:ns,color:C.ink,whiteSpace:'nowrap',background:'#fff',padding:'2px 16px',borderRadius:20,border:`3px solid ${c}`}}>{name}</div>}</>;};
// 人物アイコン（2D）
export const P2:React.FC<any>=({x,y,h=160,f=0,k=0,shirt='#f08a7a',hair='#2a2018',o=1,sweat=0})=>(<svg width={h*0.7} height={h} viewBox="0 0 70 100" style={{position:'absolute',left:x-h*0.35,top:y-h/2+bob(f,k,3),opacity:o,overflow:'visible'}}><rect x={13} y={42} width={44} height={56} rx={20} fill={shirt}/><circle cx={35} cy={24} r={17} fill="#f3dcc2"/><path d="M17 22 A18 18 0 0 1 53 22 Q35 12 17 22 Z" fill={hair}/><circle cx={29} cy={26} r={1.8} fill="#222"/><circle cx={41} cy={26} r={1.8} fill="#222"/>{sweat>0&&<path d="M55 12 q4 7 0 10 q-4 -3 0 -10" fill="#7fc3ff" opacity={sweat}/>}</svg>);
// 答案用紙（めくり）
export const Sheet:React.FC<any>=({x=960,y=430,w=620,h=640,f,score,real,label,flip=0,marks,realNote,o=1,k=0,name='AI'})=>{return <div style={{position:'absolute',left:x-w/2,top:y-h/2,width:w,height:h,perspective:1600,opacity:o}}>
  <div style={{position:'absolute',inset:0,background:'#fff',borderRadius:10,boxShadow:'0 16px 40px rgba(20,33,63,.22)',border:`3px solid ${C.line}`,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,color:C.ink}}>
    <div style={{fontSize:30,color:C.sub,letterSpacing:4}}>本当の点</div><div style={{fontSize:Math.min(150,Math.floor((w-60)/Math.max(1,String(real).length))),color:C.red,fontFamily:SERIF,lineHeight:1.1}}>{real}</div>{realNote&&<div style={{fontSize:36,color:C.red,marginTop:6}}>{realNote}</div>}</div>
  <div style={{position:'absolute',inset:0,transformOrigin:'50% 0%',transform:`rotateX(${-flip*178}deg)`,backfaceVisibility:'hidden',background:C.paper,borderRadius:10,border:`3px solid ${C.line}`,boxShadow:`0 ${16+flip*30}px 40px rgba(20,33,63,${0.22+flip*0.1})`,overflow:'hidden',backgroundImage:'repeating-linear-gradient(transparent 0 58px, #e3e9f3 58px 60px)'}}>
    <div style={{position:'absolute',left:40,top:26,fontFamily:SANS,fontWeight:800,fontSize:30,color:C.sub,letterSpacing:3}}>{label}</div>
    <div style={{position:'absolute',left:40,top:72,fontFamily:SANS,fontWeight:700,fontSize:26,color:C.sub}}>名前：<span style={{fontFamily:SERIF,fontSize:36,color:C.ink}}>{name}</span></div>
    {marks&&<div style={{position:'absolute',left:40,right:40,top:150,display:'flex',flexWrap:'wrap',gap:14}}>{marks.map((m:string,j:number)=><div key={j} style={{width:96,height:96,borderRadius:12,border:`3px solid ${C.line}`,background:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontSize:76,fontWeight:900,color:m==='○'?C.red:C.blue,fontFamily:SANS}}>{m}</div>)}</div>}
    <div style={{position:'absolute',right:40,bottom:30,width:250,height:150,border:`5px solid ${C.red}`,borderRadius:'50%',display:'flex',alignItems:'center',justifyContent:'center',transform:'rotate(-8deg)',fontFamily:SERIF,fontWeight:900,fontSize:Math.min(110,Math.floor(220/Math.max(1,String(score).length))),color:C.red}}>{score}</div>
  </div></div>;};
// 3D：明るい部屋
export const LFloor:React.FC<any>=({c='#e6ecf5'})=>(<mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[80,80]}/><meshStandardMaterial color={c} roughness={1}/></mesh>);
export const LWall:React.FC<any>=({z=-2.4,c='#f6f8fc'})=>(<mesh position={[0,4,z]}><planeGeometry args={[40,8]}/><meshStandardMaterial color={c} roughness={1}/></mesh>);
export const L3:React.FC<any>=({children,cam=[0,2.6,9.2],look=[0,1.5,0]})=>(<Canvas3 cam={cam} look={look}><ambientLight intensity={1.4} color="#ffffff"/><directionalLight position={[-3,8,6]} intensity={1.2}/>{children}</Canvas3>);
export const Desk3:React.FC<any>=({p=[0,0,0]})=>(<group position={p}><Box p={[0,0.74,0]} s={[1.6,0.08,0.8]} c="#c9b18f"/>{[[-0.7,-0.32],[0.7,-0.32],[-0.7,0.32],[0.7,0.32]].map((q,k)=><Box key={k} p={[q[0],0.37,q[1]]} s={[0.07,0.74,0.07]} c="#8f7a5e"/>)}</group>);
export const Orb3:React.FC<any>=({f,p=[0,0,0],s=1,col='#2a63d6',n=110})=>{const g=useMemo(()=>{const pts:THREE.Vector3[]=[];for(let i=0;i<n;i++){const u=(i+0.5)/n*2-1,t=i*2.399963;const q=Math.sqrt(1-u*u);pts.push(new THREE.Vector3(q*Math.cos(t),u,q*Math.sin(t)));}const thr=1.19*Math.sqrt(4*Math.PI/n);const seg:number[]=[];for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++)if(pts[i].distanceTo(pts[j])<thr)seg.push(pts[i].x,pts[i].y,pts[i].z,pts[j].x,pts[j].y,pts[j].z);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(seg,3));return {pts,lg};},[n]);
  return <group position={[p[0],p[1]+Math.sin(f*0.07)*0.06,p[2]]} scale={s}><group rotation={[0.3,f*0.012,0]}><lineSegments geometry={g.lg}><lineBasicMaterial color={col} transparent opacity={0.7}/></lineSegments>{g.pts.map((v,i)=><mesh key={i} position={[v.x,v.y,v.z]}><sphereGeometry args={[0.04,8,8]}/><meshBasicMaterial color={i%5===0?'#14213f':col}/></mesh>)}</group><mesh><sphereGeometry args={[0.17,20,20]}/><meshBasicMaterial color={col}/></mesh></group>;};
export {Person};
// 怖い演出（暗転＋赤い縁＋揺れ）
export const Scare:React.FC<any>=({f,t,children,d=60})=>{const a=f>=t?Math.min(1,(f-t)/4)*(1-Math.max(0,(f-t-d)/20)):0;const sh=f>=t&&f<t+10?Math.sin(f*3.1)*10*(1-(f-t)/10):0;return <AbsoluteFill style={{transform:`translate(${sh}px,${sh*0.4}px)`}}><AbsoluteFill style={{opacity:a}}><AbsoluteFill style={{background:'#07070f'}}/><AbsoluteFill style={{boxShadow:'inset 0 0 220px 60px rgba(200,20,30,.55)'}}/>{children}</AbsoluteFill></AbsoluteFill>;};
export const Ttl3:React.FC<any>=({f})=>(<AbsoluteFill style={{alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center',marginTop:-80}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:C.sub,letterSpacing:10,opacity:fo(f,0,10)}}>AIは、</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:170,color:C.ink,letterSpacing:8,transform:`scale(${0.7+0.3*sc(f,6)})`,opacity:fo(f,6,6)}}>わざと<span style={{color:C.red}}>負けて</span>いる</div></div></AbsoluteFill>);
// ===== 3Dの背景部品 =====
const BCOL=['#b9c9e0','#e2d2b8','#bcd6c4','#e6c3bd','#c9c2e2','#ecdcb8','#aebfd8'];
export const City3:React.FC<any>=({f=0,z=-9,w=30,rows=2,seed=5,cars=true,y=0})=>{const B=useMemo(()=>{const r=rnd(seed);const a:any[]=[];for(let row=0;row<rows;row++){let x=-w/2;while(x<w/2){const bw=0.9+r()*1.6,bh=1.2+r()*(row?6:3.5),bd=0.8+r()*0.8;a.push({x:x+bw/2,z:z-row*3-r()*0.6,w:bw,h:bh,d:bd,c:BCOL[Math.floor(r()*BCOL.length)],row});x+=bw+0.15+r()*0.4;}}return a;},[seed,w,rows,z]);
  return <group position={[0,y,0]}>{B.map((b,i)=><group key={i} position={[b.x,0,b.z]}><Box p={[0,b.h/2,0]} s={[b.w,b.h,b.d]} c={b.c}/>{Array.from({length:Math.max(1,Math.floor((b.h-0.4)/0.55))},(_,k)=><Box key={k} p={[0,0.45+k*0.55,b.d/2+0.01]} s={[b.w*0.8,0.16,0.02]} c={(i+k)%3?'#9fb6d6':'#f7e7b0'}/>)}<Box p={[0,b.h+0.04,0]} s={[b.w+0.06,0.08,b.d+0.06]} c="#b9c3d4"/></group>)}
    <Box p={[0,0.01,z+1.6]} s={[w+10,0.02,1.4]} c="#9aa3b3"/>{[0,1,2,3,4,5,6,7].map(k=><Box key={'l'+k} p={[-w/2+k*w/7,0.025,z+1.6]} s={[0.8,0.02,0.08]} c="#ffffff"/>)}
    {cars&&[0,1,2,3,4].map(k=>{const dir=k%2?1:-1;const x=(((f*0.06*(1+k*0.2)*dir+k*7)%(w+8))+(w+8))%(w+8)-(w+8)/2;return <group key={'c'+k} position={[x,0,z+1.6+(dir>0?0.3:-0.3)]}><Box p={[0,0.22,0]} s={[0.9,0.3,0.42]} c={['#e0453a','#2a63d6','#f2b632','#ffffff','#1f9d61'][k]}/><Box p={[-0.05,0.45,0]} s={[0.5,0.2,0.38]} c="#cfe3f5"/></group>;})}
    {Array.from({length:10},(_,k)=><group key={'t'+k} position={[-w/2+k*w/9+0.5,0,z+2.5]}><Box p={[0,0.3,0]} s={[0.08,0.6,0.08]} c="#8f7a5e"/><mesh position={[0,0.85,0]}><sphereGeometry args={[0.35,12,12]}/><meshStandardMaterial color="#8cc49a"/></mesh></group>)}
  </group>;};
// 大きな窓のある壁（窓の外に街）
export const WinWall:React.FC<any>=({f=0,z=-2.4,c='#f6f8fc',wins=[[-3.2,2.4],[3.2,2.4]],ww=3.4,wh=2.4,city=true,seed=5})=>{const H=8,W=40;const parts:any[]=[];const xs=wins.map((q:number[])=>q[0]).sort((a:number,b:number)=>a-b);let x0=-W/2;
  for(const x of xs){parts.push([(x0+x-ww/2)/2,H/2,x-ww/2-x0,H]);x0=x+ww/2;}parts.push([(x0+W/2)/2,H/2,W/2-x0,H]);
  return <group>{parts.map((p,i)=><mesh key={i} position={[p[0],p[1],z]}><planeGeometry args={[p[2],p[3]]}/><meshStandardMaterial color={c} roughness={1}/></mesh>)}
    {wins.map((q:number[],i:number)=><group key={'w'+i} position={[q[0],q[1],z]}><mesh position={[0,wh/2+(H-q[1]-wh/2)/2,0]}><planeGeometry args={[ww,H-q[1]-wh/2]}/><meshStandardMaterial color={c}/></mesh><mesh position={[0,-(wh/2)-(q[1]-wh/2)/2,0]}><planeGeometry args={[ww,q[1]-wh/2]}/><meshStandardMaterial color={c}/></mesh>
      <Box p={[0,wh/2,0.03]} s={[ww+0.1,0.08,0.08]} c="#9aa6bb"/><Box p={[0,-wh/2,0.03]} s={[ww+0.1,0.08,0.08]} c="#9aa6bb"/><Box p={[-ww/2,0,0.03]} s={[0.08,wh,0.08]} c="#9aa6bb"/><Box p={[ww/2,0,0.03]} s={[0.08,wh,0.08]} c="#9aa6bb"/><Box p={[0,0,0.03]} s={[0.05,wh,0.05]} c="#9aa6bb"/></group>)}
    <mesh position={[0,6,z-30]}><planeGeometry args={[200,60]}/><meshBasicMaterial color="#cfe6fb"/></mesh>
    {city&&<City3 f={f} z={z-6} seed={seed}/>}</group>;};
export const Shelf3:React.FC<any>=({p=[0,0,0],w=1.6})=>(<group position={p}><Box p={[0,1.0,0]} s={[w,2.0,0.4]} c="#d8c7a8"/>{[0.45,1.05,1.65].map((y,k)=><group key={k}><Box p={[0,y-0.24,0.02]} s={[w-0.1,0.04,0.38]} c="#bba786"/>{Array.from({length:6},(_,j)=><Box key={j} p={[-w/2+0.18+j*0.24,y,0.05]} s={[0.16,0.42-((j*k)%3)*0.06,0.3]} c={['#2a63d6','#e0453a','#f2b632','#1f9d61','#ffffff','#9aa4b8'][(j+k)%6]}/>)}</group>)}</group>);
export const Plant3:React.FC<any>=({p=[0,0,0],s=1,f=0})=>(<group position={p} scale={s}><mesh position={[0,0.25,0]}><cylinderGeometry args={[0.25,0.2,0.5,16]}/><meshStandardMaterial color="#e9e3d6"/></mesh>{[0,1,2,3,4].map(k=><mesh key={k} position={[Math.cos(k*1.3)*0.18,0.75+k*0.12,Math.sin(k*1.3)*0.18]} rotation={[0,0,Math.sin(f*0.04+k)*0.05]}><sphereGeometry args={[0.26,12,12]}/><meshStandardMaterial color={k%2?'#6fb383':'#8cc49a'}/></mesh>)}</group>);
export const Mon3:React.FC<any>=({p=[0,0,0],on=1,f=0})=>(<group position={p}><Box p={[0,0.08,0]} s={[0.3,0.04,0.2]} c="#555c70"/><Box p={[0,0.2,0]} s={[0.05,0.24,0.05]} c="#555c70"/><Box p={[0,0.5,0]} s={[0.8,0.48,0.05]} c="#2b3245"/><mesh position={[0,0.5,0.03]}><planeGeometry args={[0.72,0.4]}/><meshBasicMaterial color={on?(Math.floor(f/40)%2?'#dfeafc':'#cfe0fa'):'#333'}/></mesh></group>);
export const Lamp3:React.FC<any>=({p=[0,3.6,0]})=>(<group position={p}><Box p={[0,0,0]} s={[1.6,0.06,0.3]} c="#ffffff" e={0.6} ec="#fffbe8"/></group>);
export const Board3:React.FC<any>=({p=[0,2.2,-2.35],w=4,h=1.6})=>(<group position={p}><Box s={[w+0.16,h+0.16,0.06]} c="#a8916c"/><Box p={[0,0,0.04]} s={[w,h,0.02]} c="#3c6b55"/><Box p={[-1.2,0.3,0.06]} s={[1.0,0.05,0.01]} c="#e8f0ea"/><Box p={[-0.9,0,0.06]} s={[1.6,0.05,0.01]} c="#e8f0ea"/><Box p={[0.9,-0.3,0.06]} s={[1.2,0.05,0.01]} c="#e8f0ea"/></group>);
// 歩く人（左右に横切る）
export const Walker:React.FC<any>=({f=0,z=-1.6,speed=0.025,off=0,range=12,shirt='#9fc6f0',dir=1,s=1.05})=>{const x=(((f*speed*dir+off)%range)+range)%range-range/2;return <Person p={[x,0,z]} s={s} rot={dir>0?Math.PI/2:-Math.PI/2} bob={f*0.32} shirt={shirt}/>;};
