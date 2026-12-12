import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import scenes from './scenes.json';
import {SERIF,SANS,ease,Canvas3,rnd} from './Pilot';
import {proj,Tag,Person,HAYATO} from './Part1';
import {Box,Hand,Building,Floor} from './Ep';
import {AiNet} from './AIDesign';
import {AiNet2} from './AiNet2';
import {KeyDataSfx,SE_FILES,SE_VOL} from './KeySfx';
export const cl=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export const MONO='"SF Mono",Menlo,"DejaVu Sans Mono",monospace';
export const CAM=[0,2.0,9.4],LOOK=[0,1.6,0];
export const pj=(p:number[],cam:number[]=CAM,look:number[]=LOOK)=>proj(cam,look,40,p);
export const S3:React.FC<any>=({children,cam=CAM,look=LOOK})=><Canvas3 cam={cam} look={look}>{children}</Canvas3>;
export const mkAt=(i:number,T:number)=>{const tx=(scenes as any[]).find(s=>s.i===i).text as string;return (sub:string,off=0)=>T*(Math.max(0,tx.indexOf(sub))/tx.length)+off;};
export const fin=(f:number,a:number,d=10)=>ease(f,a,a+d);
export const Txt:React.FC<any>=({x,y,size=44,color='#fff',o=1,children,w=900,font=SANS,ls=2,style})=>(<div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',fontFamily:font,fontWeight:w,fontSize:size,color,opacity:o,whiteSpace:'nowrap',letterSpacing:ls,textShadow:'0 0 10px #000,0 0 14px #000',textAlign:'center',lineHeight:1.3,...style}}>{children}</div>);
export const AITag:React.FC<any>=(p)=><Tag color="#04122b" bg="#bfeaff" border="#bfeaff" size={34} {...p}/>;
export const HTag:React.FC<any>=(p)=><Tag color="#04122b" bg="#ffd23a" border="#ffd23a" size={34} {...p}/>;
export const NTag:React.FC<any>=(p)=><Tag size={32} {...p}/>;
// 2D ×印（中心と半径を指定）
export const XX:React.FC<any>=({c,R,p=1,th=22})=>(<>{[45,-45].map(a=><div key={a} style={{position:'absolute',left:c[0],top:c[1],width:R*2*p,height:th,marginLeft:-R*p,marginTop:-th/2,background:'#ff3b3b',borderRadius:th/2,transform:`rotate(${a}deg)`,boxShadow:'0 0 18px rgba(255,59,59,.7)',opacity:p>0?1:0}}/>)}</>);
export const Disc:React.FC<any>=({c,R,o=1})=>(<div style={{position:'absolute',left:c[0]-R,top:c[1]-R,width:R*2,height:R*2,borderRadius:'50%',background:'rgba(15,31,71,.85)',border:'5px solid rgba(143,180,255,.85)',boxShadow:'0 0 40px rgba(63,111,216,.35)',boxSizing:'border-box',opacity:o}}/>);
// 矢印（曲げ・点線・進み具合つき）
export const Arr:React.FC<any>=({a,b,p=1,color='#ffd84a',w=8,bend=0,dash=false,head=24,o=1})=>{const dx=b[0]-a[0],dy=b[1]-a[1];const L=Math.hypot(dx,dy)||1;const cx=(a[0]+b[0])/2-dy/L*bend,cy=(a[1]+b[1])/2+dx/L*bend;const q=(t:number)=>[(1-t)*(1-t)*a[0]+2*(1-t)*t*cx+t*t*b[0],(1-t)*(1-t)*a[1]+2*(1-t)*t*cy+t*t*b[1]];const pp=cl(p);if(pp<=0.01)return null;const N=28;const pts=Array.from({length:N+1},(_,k)=>q(pp*k/N));const e=pts[N],e0=q(Math.max(0,pp-0.06));const ang=Math.atan2(e[1]-e0[1],e[0]-e0[0])*180/Math.PI;
  return <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0,opacity:o}}><polyline points={pts.map(v=>v.join(',')).join(' ')} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash?'6 20':undefined}/>{head>0&&<polygon points={`0,0 ${-head*1.5},${-head*0.75} ${-head*1.5},${head*0.75}`} fill={color} transform={`translate(${e[0]},${e[1]}) rotate(${ang}) translate(${head*0.5},0)`}/>}</svg>;};
// 2DのAIアイコン（点の球の平面版）
const AIP=(()=>{const r=rnd(9);const p:number[][]=[];for(let i=0;i<16;i++){const a=i*2.399963,q=Math.sqrt((i+0.5)/16);p.push([Math.cos(a)*q,Math.sin(a)*q]);}const e:number[][]=[];for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++)if(Math.hypot(p[i][0]-p[j][0],p[i][1]-p[j][1])<0.55)e.push([i,j]);return {p,e};})();
export const AiIcon:React.FC<any>=({x,y,r=40,o=1,dead=false,color})=>{const c=color||(dead?'#5a6384':'#8fe0ff');return <svg width={r*2.6} height={r*2.6} viewBox="-1.3 -1.3 2.6 2.6" style={{position:'absolute',left:x-r*1.3,top:y-r*1.3,opacity:o,overflow:'visible'}}>{!dead&&<circle r={1.25} fill="rgba(111,208,255,.18)"/>}{AIP.e.map((q,k)=><line key={k} x1={AIP.p[q[0]][0]} y1={AIP.p[q[0]][1]} x2={AIP.p[q[1]][0]} y2={AIP.p[q[1]][1]} stroke={c} strokeWidth={0.05} opacity={.8}/>)}{AIP.p.map((q,k)=><circle key={k} cx={q[0]} cy={q[1]} r={0.085} fill={dead?'#7a84a6':(k%4===0?'#fff':'#bfeaff')}/>)}</svg>;};
// 2Dの人アイコン
export const PIcon:React.FC<any>=({x,y,h=90,color='#dfe6f5',helmet=false,o=1})=>(<svg width={h*0.7} height={h} viewBox="0 0 70 100" style={{position:'absolute',left:x-h*0.35,top:y-h/2,opacity:o,overflow:'visible'}}><rect x={13} y={40} width={44} height={58} rx={20} fill={color}/><circle cx={35} cy={22} r={17} fill="#f3dcc2"/>{helmet?<><path d="M16 22 A19 19 0 0 1 54 22 Z" fill="#ffd23a"/><rect x={12} y={20} width={46} height={5} rx={2} fill="#ffd23a"/></>:<path d="M17 20 A18 18 0 0 1 53 20 Q35 10 17 20 Z" fill="#2a2018"/>}</svg>);
// 24時間の時計（2D）
export const Clock2D:React.FC<any>=({cx,cy,r=240,hour=0,lit=0,arc,o=1,nums=true,hand=true})=>{const pt=(h:number,rr:number)=>{const a=-Math.PI/2+(h/24)*Math.PI*2;return [cx+Math.cos(a)*rr,cy+Math.sin(a)*rr];};const h0=pt(hour,r*0.78);
  return <svg width={1920} height={1080} style={{position:'absolute',left:0,top:0,opacity:o}}><circle cx={cx} cy={cy} r={r} fill="rgba(6,12,30,.35)" stroke="#eaf2ff" strokeWidth={5}/><circle cx={cx} cy={cy} r={r*1.06} fill="none" stroke="#8fb4ff" strokeWidth={1.5} opacity={.7}/>
    {arc&&(()=>{const a=pt(arc[0],r*0.9),b=pt(arc[1],r*0.9);const big=(arc[1]-arc[0])>12?1:0;return <path d={`M ${a[0]} ${a[1]} A ${r*0.9} ${r*0.9} 0 ${big} 1 ${b[0]} ${b[1]}`} fill="none" stroke="#ffd84a" strokeWidth={r*0.09} opacity={.9}/>;})()}
    {Array.from({length:24},(_,i)=>{const a=pt(i,r*0.84),b=pt(i,r*(i%6===0?0.96:0.92));return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={i<lit?'#ffd84a':'#eaf2ff'} strokeWidth={i%6===0?7:4} opacity={i<lit?1:(i%6===0?0.95:0.6)}/>;})}
    {hand&&<line x1={cx} y1={cy} x2={h0[0]} y2={h0[1]} stroke="#fff" strokeWidth={7} strokeLinecap="round"/>}<circle cx={cx} cy={cy} r={10} fill="#fff"/>
    {nums&&[0,6,12,18].map(h=>{const q=pt(h,r*1.2);return <text key={h} x={q[0]} y={q[1]+13} textAnchor="middle" fontFamily={SANS} fontWeight={900} fontSize={36} fill="#eaf2ff">{h}時</text>;})}</svg>;};
// プログラムの箱
const CODE=(()=>{const r=rnd(77);const w=['def','train','step','loss','grad','return','if','model','layer','update','self','eval','for','in','range','weights','optim','x','y','batch'];return Array.from({length:120},()=>{const n=2+Math.floor(r()*5);return ' '.repeat(Math.floor(r()*4)*2)+Array.from({length:n},()=>w[Math.floor(r()*w.length)]).join(r()>.5?' ':'.')+(r()>.6?'()':'');});})();
export const CodeBox:React.FC<any>=({x,y,w=700,h=520,off=0,title,scan,fix=0,o=1})=>(<div style={{position:'absolute',left:x,top:y,width:w,height:h,overflow:'hidden',background:'rgba(4,10,26,.9)',border:'2px solid rgba(143,180,255,.5)',borderRadius:12,opacity:o}}>{title&&<div style={{position:'absolute',left:0,top:0,right:0,height:54,background:'#16244d',fontFamily:SANS,fontWeight:800,fontSize:26,color:'#cfe0ff',letterSpacing:2,lineHeight:'54px',paddingLeft:22,zIndex:2}}>{title}</div>}<div style={{position:'absolute',top:title?54:0,left:0,right:0,bottom:0,overflow:'hidden'}}><div style={{transform:`translateY(${-(off%2200)}px)`,padding:'12px 24px',fontFamily:MONO,fontSize:24,lineHeight:'36px',color:'#8fe0b0',whiteSpace:'pre'}}>{CODE.concat(CODE).map((l,i)=><div key={i} style={{color:(fix>0&&i%4===1&&i<fix)?'#04122b':(i%7===0?'#ffd84a':(i%5===0?'#8fb4ff':'#8fe0b0')),background:(fix>0&&i%4===1&&i<fix)?'#9fe4ff':'transparent'}}>{l}</div>)}</div>{scan!==undefined&&<div style={{position:'absolute',left:0,right:0,top:scan,height:6,background:'#9fe4ff',boxShadow:'0 0 24px 8px rgba(159,228,255,.6)'}}/>}</div></div>);
// 立方体の枠（テスト中の箱）
const EDGE=new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1));
export const Cage:React.FC<any>=({p=[0,0,0],s=2,color='#9fc4ff',o=0.8})=>(<group position={p} scale={s}><lineSegments geometry={EDGE}><lineBasicMaterial color={color} transparent opacity={o}/></lineSegments><mesh><boxGeometry args={[1,1,1]}/><meshBasicMaterial color={color} transparent opacity={0.05} depthWrite={false}/></mesh></group>);
// 腕（画面の外から伸びる）
export const Arm:React.FC<any>=({p=[0,0,0],rz=0,s=1,sleeve='#6f9fe0'})=>(<group position={p} rotation={[0,0,rz]} scale={s}><Hand sleeve={sleeve}/><Box p={[0,-4.6,0]} s={[0.5,6,0.5]} c={sleeve}/></group>);
export const Coin:React.FC<any>=({x,y,r=22,o=1})=>(<div style={{position:'absolute',left:x-r,top:y-r,width:r*2,height:r*2,borderRadius:'50%',background:'radial-gradient(circle at 35% 30%,#fff3b0,#f2b632 60%,#b9801a)',border:'2px solid #8a5f10',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:r*1.1,color:'#7a5208',textAlign:'center',lineHeight:`${r*2-4}px`,boxSizing:'border-box'}}>¥</div>);
export const Ico:React.FC<any>=({k,x,y,s=1,o=1})=>(<svg width={90*s} height={70*s} viewBox="0 0 90 70" style={{position:'absolute',left:x-45*s,top:y-35*s,opacity:o}}>{k==='mail'&&<><rect x={6} y={10} width={78} height={50} rx={6} fill="#f7f1df"/><path d="M8 13 L45 40 L82 13" fill="none" stroke="#39415c" strokeWidth={5}/></>}{k==='rec'&&<>{[0,1,2,3,4,5,6].map(j=><rect key={j} x={8+j*11} y={35-[10,22,14,30,18,26,9][j]} width={7} height={[10,22,14,30,18,26,9][j]*2} rx={3} fill="#9fe4ff"/>)}</>}{k==='chat'&&<><rect x={6} y={8} width={78} height={44} rx={16} fill="#bfeaff"/><path d="M24 50 L18 66 L40 52 Z" fill="#bfeaff"/>{[0,1,2].map(j=><circle key={j} cx={30+j*15} cy={30} r={5} fill="#04122b"/>)}</>}</svg>);
export const Mag:React.FC<any>=({x,y,r=70,o=1})=>(<svg width={r*3} height={r*3} viewBox="-1.5 -1.5 3 3" style={{position:'absolute',left:x-r*1.5,top:y-r*1.5,opacity:o,overflow:'visible'}}><circle r={1} fill="rgba(191,234,255,.14)" stroke="#eaf2ff" strokeWidth={0.14}/><line x1={0.75} y1={0.75} x2={1.5} y2={1.5} stroke="#eaf2ff" strokeWidth={0.24} strokeLinecap="round"/></svg>);
export const Check:React.FC<any>=({x,y,s=40,on=true,color='#3fd08a'})=>(<svg width={s} height={s} viewBox="0 0 40 40" style={{position:'absolute',left:x-s/2,top:y-s/2}}><rect x={3} y={3} width={34} height={34} rx={6} fill="none" stroke="#8fa8e8" strokeWidth={3}/>{on&&<path d="M9 21 L17 29 L32 10" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round"/>}</svg>);
// スマホ（枠内に収まる大きさ）
export const Ph:React.FC<any>=({x=760,y=130,sc=0.82,shake=0,o=1,children})=>(<div style={{position:'absolute',left:x+shake,top:y,width:400*sc,height:690*sc,opacity:o}}><div style={{width:400,height:690,transform:`scale(${sc})`,transformOrigin:'0 0',borderRadius:54,background:'#0a1020',border:'10px solid #2f3b5f',boxShadow:'0 30px 80px rgba(0,0,0,.6), 0 0 60px rgba(120,170,255,.25)',overflow:'hidden',position:'relative',boxSizing:'border-box'}}><div style={{position:'absolute',left:130,top:12,width:120,height:26,borderRadius:14,background:'#000'}}/>{children}</div></div>);
export const Noti:React.FC<any>=({top=80,app,children,o=1})=>(<div style={{position:'absolute',left:18,right:18,top,background:'rgba(235,240,255,.95)',borderRadius:22,padding:'16px 20px',opacity:o,fontFamily:SANS,color:'#1b2238'}}><div style={{fontWeight:800,fontSize:28,color:'#55618a',letterSpacing:2}}>{app}</div><div style={{fontWeight:800,fontSize:38,lineHeight:1.4,marginTop:6}}>{children}</div></div>);
// 見取り図：ノースラボ本体と、外の別のデータセンター
export const MCAM=[0,7.0,11.5],MLOOK=[0,0.5,0];
export const MSITE=[[-3.9,0,0.2],[0.3,0,-3.0],[4.2,0,-1.9],[2.0,0,0.9]];
export const mp=(p:number[])=>proj(MCAM,MLOOK,40,p);
export const MapStage:React.FC<any>=({f,copies=[0,0,0],mainDead=0,lit=[1,1,1,1],fly=[1,1,1]})=>(<Canvas3 cam={MCAM} look={MLOOK}><Floor c="#0a1228"/>{MSITE.map((s,k)=><group key={k}><Building p={s} w={k===0?3.2:2.2} h={k===0?1.9:1.4} d={k===0?2.2:1.6} lit={lit[k]}/></group>)}<AiNet f={f} p={[MSITE[0][0],3.1,MSITE[0][2]]} s={0.55} dead={mainDead} power={1-mainDead}/>{[0,1,2].map(k=>{const t=cl(copies[k]);if(t<=0)return null;const a=[MSITE[0][0],3.1,MSITE[0][2]],b=[MSITE[k+1][0],2.4,MSITE[k+1][2]];const u=fly[k]?t:1;return <AiNet key={k} f={f+k*30} p={[lerp(a[0],b[0],u),lerp(a[1],b[1],u)+Math.sin(u*Math.PI)*1.3,lerp(a[2],b[2],u)]} s={0.36}/>;})}</Canvas3>);
// 時間の帯（前の日／0時〜24時）
export const TLX=(h:number)=>h>=0?560+h/24*1220:560+h*100;
export const Timeline:React.FC<any>=({y=560,ptr,zone=0,gray=0,hi=[],o=1,q=false,ptrLabel,noZone=false})=>(<AbsoluteFill style={{opacity:o}}>
  <AbsoluteFill style={{opacity:noZone?0:1}}>
  <div style={{position:'absolute',left:140,top:y-34,width:420,height:68,borderRadius:'12px 0 0 12px',background:zone>0.5?`rgba(255,216,74,${0.25+0.5*(zone-0.5)*2})`:'rgba(143,180,255,.12)',border:`3px ${zone>0?'solid':'dashed'} ${zone>0.5?'#ffd84a':'rgba(143,180,255,.5)'}`,boxSizing:'border-box',opacity:cl(zone*3+0.0001)>0?Math.max(0.25,cl(zone*3)):0.25}}/>
  <Txt x={350} y={y+70} size={34} color={zone>0.5?'#ffd84a':'#8fa8e8'}>前の日</Txt></AbsoluteFill>
  <div style={{position:'absolute',left:560,top:y-34,width:1220,height:68,borderRadius:'0 12px 12px 0',background:gray>0?`rgba(90,99,132,${0.5})`:'linear-gradient(to right,#1c3a86,#3f6fd8)',border:'3px solid rgba(207,224,255,.7)',boxSizing:'border-box'}}/>
  {[0,3,6,9,12,15,18,21,24].map(h=><div key={h}><div style={{position:'absolute',left:TLX(h)-2,top:y-34,width:4,height:68,background:'rgba(234,242,255,.8)'}}/><Txt x={TLX(h)} y={y+70} size={hi.includes(h)?40:30} color={hi.includes(h)?'#ffd84a':(gray>0?'#7a84a6':'#eaf2ff')}>{h}時</Txt></div>)}
  {ptr!==undefined&&<><div style={{position:'absolute',left:TLX(ptr)-4,top:y-80,width:8,height:128,background:'#ffd84a',borderRadius:4,boxShadow:'0 0 20px rgba(255,216,74,.8)'}}/><div style={{position:'absolute',left:TLX(ptr)-22,top:y-112,width:0,height:0,borderLeft:'22px solid transparent',borderRight:'22px solid transparent',borderTop:'34px solid #ffd84a'}}/>{q&&<Txt x={TLX(ptr)} y={y-160} size={84} color="#ffd84a" font={SERIF}>？</Txt>}{ptrLabel&&<Txt x={TLX(ptr)} y={y-150} size={46} color="#ffd84a">{ptrLabel}</Txt>}</>}
</AbsoluteFill>);
export {Person,HAYATO,Tag,proj,AiNet,AiNet2,KeyDataSfx,SE_FILES,SE_VOL};
export * from './Bgm';
