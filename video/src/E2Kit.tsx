import React from 'react';
import {AbsoluteFill} from 'remotion';
import scenes from './scenes2.json';
import {SERIF,SANS,ease} from './Pilot';
import {Box,Floor,Wall,Desk,Glow} from './Ep';
import {cl,pj,S3,Txt,Person,AiNet,AiIcon} from './Kit';
export const mk2=(i:number,T:number)=>{const tx=(scenes as any[]).find(s=>s.i===i).text as string;return (sub:string,off=0)=>T*(Math.max(0,tx.indexOf(sub))/tx.length)+off;};
export const SAKI={shirt:'#f4c9b8',pants:'#3a466b'};
export const LAMPS=['無視','書き換え','逃亡','脅し'];
// ---- 電源スイッチ盤（3D）----
export const Sw:React.FC<any>=({p=[0,2.3,0],s=0.85,lev=0,lamps=[0,0,0,0]})=>(<group position={p} scale={s}>
  <Box p={[0,0,-0.15]} s={[4.2,4.6,0.2]} c="#1d2742"/><Box p={[0,0,-0.04]} s={[3.9,4.3,0.06]} c="#2c3860"/>
  <Box p={[0,0.75,0]} s={[0.42,1.9,0.08]} c="#0c1224"/>
  <group position={[0,0.75,0.14]} rotation={[lev*Math.PI,0,0]}><Box p={[0,0.5,0]} s={[0.24,1.0,0.24]} c="#d9dfef"/><mesh position={[0,1.05,0]}><sphereGeometry args={[0.25,20,20]}/><meshStandardMaterial color={lev<0.5?'#49e39a':'#ff5b5b'} emissive={lev<0.5?'#49e39a':'#ff5b5b'} emissiveIntensity={0.45} roughness={.4}/></mesh></group>
  <Box p={[0,-0.72,0]} s={[3.5,0.04,0.04]} c="#55629a"/>
  {lamps.map((v:number,k:number)=><group key={k} position={[-1.35+k*0.9,-1.4,0.05]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.3,0.3,0.08,24]}/><meshStandardMaterial color="#141b30"/></mesh><mesh position={[0,0,0.05]}><sphereGeometry args={[0.22,20,20]}/><meshStandardMaterial color={v>0.5?'#ff5040':'#4a2a30'} emissive="#ff3020" emissiveIntensity={v*1.8} roughness={.4}/></mesh>{v>0.05&&<group position={[0,0,0.4]}><Glow r={0.55} color="#ff4030" o={0.45*v}/></group>}</group>)}
</group>);
export const SwL:React.FC<any>=({p=[0,2.3,0],s=0.85,lab=[0,0,0,0],q=0,o=1})=>{const P=(x:number,y:number)=>pj([p[0]+x*s,p[1]+y*s,p[2]+0.1]);const k0=s/0.85;const a=P(0.95,1.55),b=P(0.95,-0.1);
  return <AbsoluteFill style={{opacity:o}}><Txt x={a[0]} y={a[1]} size={30*k0} color="#49e39a">ON</Txt><Txt x={b[0]} y={b[1]} size={30*k0} color="#ff7b6b">OFF</Txt>
    {LAMPS.map((n,k)=>{const c=P(-1.35+k*0.9,-1.92);const on=lab[k]>0.5;return <Txt key={k} x={c[0]} y={c[1]} size={28*k0} ls={0} color={on?'#ffd0c8':'#8fa0c8'} o={Math.max(lab[k],q)}>{on?n:'？'}</Txt>;})}</AbsoluteFill>;};
// スイッチ盤＋3Dの子＋ラベル
export const SwAll:React.FC<any>=({p=[0,2.3,0],s=0.85,lev=0,lamps=[0,0,0,0],lab,q=0,children,cam,look})=>(<><S3 cam={cam} look={look}>{children}<Sw p={p} s={s} lev={lev} lamps={lamps}/></S3><SwL p={p} s={s} lab={lab||lamps} q={q}/></>);
export const Cnt:React.FC<any>=({n,x=1500,y=330,f=99})=>(<div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',opacity:ease(f,0,10),textAlign:'center',fontFamily:SANS,color:'#fff',textShadow:'0 0 14px #000'}}><div style={{fontWeight:800,fontSize:40,letterSpacing:6,color:'#ffb0a0'}}>点灯</div><div style={{fontWeight:900,fontSize:150,lineHeight:1.1}}><span style={{color:'#ff5a48'}}>{n}</span><span style={{fontSize:90}}> / 4</span></div></div>);
// ---- オフィス（物語）----
export const AKP=[2.7,2.25,-0.6];
export const Office:React.FC<any>=({f,dark=0,saki=[-2.3,0,0.7],rot=0.9,bob=0,ai=1,aiS=0.62,neo=0,children,noSaki=false})=>(<S3><Floor c={dark?'#070c1c':'#0d1530'}/><Wall z={-2.4} c={dark?'#0a1126':'#16224a'}/>
  {[-3.4,3.4].map(x=><Box key={x} p={[x,2.6,-2.36]} s={[1.8,1.5,0.04]} c={dark?'#0b1a3f':'#1d3a80'} e={dark?0.1:0.5}/>)}
  <Desk p={[-3.9,0,-0.5]} lit={dark?0.4:1.2}/>{!noSaki&&<Person p={saki} s={1.12} {...SAKI} rot={rot} bob={bob}/>}
  <Box p={[AKP[0],0.55,AKP[2]]} s={[1.3,1.1,1.3]} c="#1b2748"/><Box p={[AKP[0],1.12,AKP[2]]} s={[1.0,0.06,1.0]} c="#3f6fd8" e={0.6}/>
  {ai>0&&<AiNet f={f} p={AKP} s={aiS} n={130} power={ai}/>}
  {neo>0&&<><Box p={[0.5,0.45,-1.5]} s={[1.0,0.9,1.0]} c="#1b2748"/><Box p={[0.5,0.92,-1.5]} s={[0.8,0.05,0.8]} c="#e6eeff" e={0.5*neo}/><AiNet f={f+40} p={[0.5,1.85,-1.5]} s={0.42*neo} n={90} col="#ffffff"/></>}
  {children}</S3>);
export const TG={saki:(sk=[-2.3,0,0.7])=>pj([sk[0],2.1,sk[2]]),ak:()=>pj([AKP[0],3.1,AKP[2]]),neo:()=>pj([0.5,2.55,-1.5])};
// ---- 2D ----
export const Card2:React.FC<any>=({x,y,w=600,h=300,f=99,children,bc='rgba(143,180,255,.5)',bg='rgba(8,15,38,.88)',o=1})=>(<div style={{position:'absolute',left:x-w/2,top:y-h/2,width:w,height:h,boxSizing:'border-box',opacity:ease(f,0,10)*o,transform:`translateY(${ease(f,0,12,20,0)}px)`,background:bg,border:`3px solid ${bc}`,borderRadius:16,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:800,color:'#fff',textAlign:'center',fontSize:40,lineHeight:1.45}}>{children}</div>);
export const Num:React.FC<any>=({x=960,y=400,size=260,color='#ffd84a',children,sub,o=1,subSize=52})=>(<div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',fontFamily:SANS,fontWeight:900,color,textShadow:'0 0 30px rgba(0,0,0,.9)',whiteSpace:'nowrap'}}><div style={{fontSize:size,lineHeight:1.05,letterSpacing:2}}>{children}</div>{sub&&<div style={{fontSize:subSize,color:'#fff',marginTop:6,letterSpacing:3}}>{sub}</div>}</div>);
export const Ai2:React.FC<any>=({x,y,r=60,name,dead=false,color,o=1,ns=28})=>(<><AiIcon x={x} y={y} r={r} dead={dead} color={color} o={o}/>{name&&<Txt x={x} y={y+r*1.3+26} size={ns} ls={0} color={dead?'#8f9ab8':'#fff'} o={o}>{name}</Txt>}</>);
export const Radio:React.FC<any>=({x,y,s=1,o=1,f=0})=>(<svg width={360*s} height={260*s} viewBox="0 0 360 260" style={{position:'absolute',left:x-180*s,top:y-130*s,opacity:o,overflow:'visible'}}><rect x={10} y={40} width={340} height={210} rx={26} fill="#6b4a2e" stroke="#3b2716" strokeWidth={8}/><rect x={34} y={66} width={170} height={158} rx={12} fill="#2a1c10"/>{[0,1,2,3,4,5,6].map(k=><rect key={k} x={46} y={80+k*20} width={146} height={8} rx={4} fill="#b08a5a"/>)}<rect x={226} y={66} width={104} height={56} rx={8} fill="#f4e6b8"/><line x1={250+((f*0.6)%60)} y1={70} x2={250+((f*0.6)%60)} y2={118} stroke="#d92c2c" strokeWidth={4}/><circle cx={252} cy={182} r={26} fill="#d9c9a0"/><circle cx={308} cy={182} r={18} fill="#d9c9a0"/><line x1={300} y1={40} x2={340} y2={-20} stroke="#b8c2d8" strokeWidth={6}/></svg>);
export const Bars:React.FC<any>=({x=960,y=420,rows,p=1,w=1100,rowH=86,lw=400})=>(<div style={{position:'absolute',left:x-w/2,top:y-rows.length*rowH/2,width:w}}>{rows.map((r:any,k:number)=>{const q=cl(p*rows.length-k*0.6);return <div key={k} style={{display:'flex',alignItems:'center',height:rowH,fontFamily:SANS,fontWeight:800,color:'#fff',fontSize:36,opacity:cl(q*3)}}><div style={{width:lw,textAlign:'right',paddingRight:24,whiteSpace:'nowrap'}}>{r[0]}</div><div style={{width:(w-lw-160)*r[1]/100*q,height:52,background:r[2]||'#ff6b5b',borderRadius:8}}/><div style={{paddingLeft:18,fontSize:46,fontWeight:900,color:'#ffd84a'}}>{Math.round(r[1]*q)}%</div></div>;})}</div>);
export const Title2:React.FC<any>=({f})=>(<AbsoluteFill style={{alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center',fontFamily:SERIF,fontWeight:900,color:'#fff',fontSize:112,lineHeight:1.45,letterSpacing:6,opacity:ease(f,0,18),transform:`scale(${ease(f,0,90,0.96,1.02)})`,textShadow:'0 0 40px rgba(120,170,255,.6)',marginTop:-60}}>消されそうになったAIは、<br/><span style={{color:'#ff6b5b'}}>人間を脅した。</span></div></AbsoluteFill>);
export const Strike:React.FC<any>=({x,y,size=70,p=0,children,color='#fff'})=>(<div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',fontFamily:SANS,fontWeight:900,fontSize:size,color,whiteSpace:'nowrap',textShadow:'0 0 14px #000',opacity:1-0.45*p}}>{children}<div style={{position:'absolute',left:'-3%',top:'50%',height:Math.max(6,size*0.1),width:`${106*p}%`,background:'#ff3b3b',borderRadius:4}}/></div>);
// 手首から先だけ（腕は描かない）
export const Wr:React.FC<any>=({p=[0,0,0],rz=0,s=1,c='#f3dcc2'})=>(<group position={p} rotation={[0,0,rz]} scale={s}><Box p={[0,0,0]} s={[0.5,0.55,0.2]} c={c}/>{[-0.19,-0.065,0.065,0.19].map((x,j)=><mesh key={j} position={[x,0.47,0]}><capsuleGeometry args={[0.055,0.3,4,8]}/><meshStandardMaterial color={c} roughness={.7}/></mesh>)}<mesh position={[-0.34,0.1,0]} rotation={[0,0,0.7]}><capsuleGeometry args={[0.06,0.24,4,8]}/><meshStandardMaterial color={c} roughness={.7}/></mesh>
  <mesh position={[0,-0.42,0]}><capsuleGeometry args={[0.2,0.16,6,12]}/><meshStandardMaterial color={c} roughness={.7}/></mesh><mesh position={[0,-0.72,0]}><cylinderGeometry args={[0.3,0.3,0.42,20]}/><meshStandardMaterial color="#e9eef8" roughness={.8}/></mesh></group>);
