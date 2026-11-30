// 4本目 第3稿：博物館の展示室を巡る形（全124場面）
import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import * as K from './DKit';
import * as Q from './DKit2';
import * as R from './DKit3';
import {C,sc,fo,Sfx,T3,Tel,Cd} from './E3Kit';
import {SERIF,SANS} from './Pilot';
import scenes from './scenes4c.json';
const {D}=K;
const cl=(x:number)=>Math.max(0,Math.min(1,x));
const ez=(x:number)=>{const t=cl(x);return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;};
export const mkC=(i:number,T:number)=>{const tx=(scenes as any[]).find(s=>s.i===i).text as string;return (sub:string,off=0)=>{const k=tx.indexOf(sub);return T*(Math.max(0,k)/tx.length)+off;};};
type W={i:number;f:number;g:number;T:number;A:(s:string,o?:number)=>number;mode:string};

// ================= 共通の部品 =================
export const plateTx=(t:string,o:any={})=>K.txt(t,{w:768,h:160,size:84,bg:'#22283a',fg:'#fffdf6',...o});
// 展示室：床・3方の壁・腰板・柱・天井の照明・部屋名・ロープ柵・観客
const Gallery:React.FC<any>=({w=14,d=10,wall='#f1ebe0',acc='#c9b48a',name='',g=0,visitors=true,rope=true,lights=true,ropeZ=2.4})=>(<group>
  <K.B p={[0,-0.05,0]} s={[w,0.1,d]} c="#c99e72" map={K.woodTex('#c99e72','#a87d55',w/2,d/2)} rad={0}/>
  <K.B p={[0,2.3,-d/2]} s={[w,4.6,0.2]} c={wall}/>
  {[-1,1].map(k=><K.B key={k} p={[k*w/2,2.3,0]} s={[0.2,4.6,d]} c={wall}/>)}
  <K.B p={[0,0.5,-d/2+0.11]} s={[w,1.0,0.03]} c={acc} rad={0}/>
  {[-1,1].map(k=><K.B key={'w'+k} p={[k*(w/2-0.11),0.5,0]} s={[0.03,1.0,d]} c={acc} rad={0}/>)}
  <K.B p={[0,4.5,-d/2+0.12]} s={[w,0.18,0.06]} c={acc} rad={0}/>
  {[[-w/2+0.35,-d/2+0.35],[w/2-0.35,-d/2+0.35]].map((q,k)=><K.Cy key={'c'+k} p={[q[0],2.3,q[1]]} r1={0.28} h={4.6} c="#f7f2e8"/>)}
  {lights&&[-w/4,0,w/4].map((x,k)=><K.B key={'l'+k} p={[x,4.55,-0.5]} s={[1.8,0.06,0.3]} c="#fffbea" rad={0}/>)}
  {name&&<K.Pl p={[0,3.85,-d/2+0.13]} s={[4.2,0.8]} map={plateTx(name)}/>}
  {rope&&<group>{[-w/2+1.2,-w/4,0,w/4,w/2-1.2].map((x,k)=><group key={'r'+k}><K.Cy p={[x,0.45,ropeZ]} r1={0.05} h={0.9} c="#c9a54a"/><K.Sp p={[x,0.92,ropeZ]} r={0.07} c="#c9a54a"/></group>)}
    {[[-w/2+1.2,-w/4],[-w/4,0],[0,w/4],[w/4,w/2-1.2]].map((q,k)=><K.B key={'rp'+k} p={[(q[0]+q[1])/2,0.82,ropeZ]} s={[q[1]-q[0],0.05,0.05]} c="#b0342c" rad={0.02}/>)}</group>}
  {visitors&&[[-w/2+1.0,ropeZ+1.0,0.5],[w/2-1.2,ropeZ+0.8,-0.5]].map((q,k)=><K.Doll key={'v'+k} p={[q[0],0,q[1]]} rot={Math.PI+q[2]} kind={k?'w':'old'} body={k?'#f2a3b3':'#cfe2b4'} s={0.95} nod={Math.sin(g*0.03+k)*0.05}/>)}
</group>);
// 研究所の窓の外：高層ビル街
const Skyline:React.FC<any>=({night=false,z=-14})=>(<group position={[0,0,z]}>{Array.from({length:14},(_,k)=>{const x=-14+k*2.2,h=4+((k*37)%9),w=1.6;return <group key={k}><K.B p={[x,h/2,-(k%3)*1.5]} s={[w,h,1.4]} c={night?'#2a3350':['#cfd9e6','#dfe6ee','#c4d1e0','#e6ecf2'][k%4]} rough={0.3}/>{Array.from({length:Math.floor(h/0.7)},(_,j)=><K.B key={j} p={[x,0.5+j*0.7,-(k%3)*1.5+0.71]} s={[w*0.85,0.18,0.01]} c={night?(j%3?'#ffe9a8':'#3a4566'):'#9fb6cf'} rad={0} sh={false}/>)}</group>;})}</group>);
// 書斎の窓の外：イギリス郊外の丘とレンガの家
const Hills:React.FC<any>=({z=-12})=>(<group position={[0,0,z]}>{[[-8,3.2],[-1,4.2],[7,3.6]].map((q,k)=><K.Sp key={k} p={[q[0],-1.6,-4-k]} r={q[1]+2} c={['#a9c98e','#9cc184','#b5d197'][k]}/>)}{[-5,-2.4,2,5.4].map((x,k)=><group key={'h'+k} position={[x,0,-1+(k%2)]}><K.B p={[0,0.7,0]} s={[1.4,1.4,1.2]} c="#b5654a"/><K.B p={[0,1.6,0]} s={[1.5,0.5,1.3]} r={[0,0,0]} c="#5a4a44"/></group>)}{[-6.5,0.5,6.8].map((x,k)=><K.Tree key={'t'+k} p={[x,0,1]} s={1.2}/>)}</group>);
// 静かなたき火（動かない）
export const Campfire:React.FC<any>=({s=1})=>(<group scale={s}>{[0,1,2].map(k=><K.Cy key={k} p={[0,0.07,0]} r1={0.05} h={0.55} r={[Math.PI/2,k*Math.PI/3,0.25]} c="#6b4a30"/>)}<K.Cone p={[0,0.32,0]} r={0.17} h={0.42} c="#f08a3a" e="#f08a3a" ei={0.25}/><K.Cone p={[0.02,0.27,0.02]} r={0.1} h={0.28} c="#ffd25a" e="#ffd25a" ei={0.25}/>{[-1,1].map(k=><K.Sp key={'s'+k} p={[k*0.17,0.04,0.1]} r={0.06} c="#8a8a8a"/>)}</group>);
const Wheel3:React.FC<any>=({s=1})=>(<group scale={s} rotation={[0,0.5,0]}><group position={[0,0.42,0]}><K.Tor r={0.36} t={0.06} c={D.woodD}/>{[0,1,2,3].map(k=><K.B key={k} s={[0.7,0.05,0.05]} r={[0,0,k*Math.PI/4]} c={D.wood}/>)}<K.Cy r1={0.08} h={0.12} c={D.woodD} r={[Math.PI/2,0,0]}/></group></group>);
// 展示ケース（札は天板の上）
const Case:React.FC<any>=({p=[0,0,0],name='',children,ghost=false})=>(<group position={p}>
  <K.B p={[0,0.55,0]} s={[1.3,1.1,1.1]} c={ghost?'#cfe0ff':'#f7f4ee'} o={ghost?0.35:1}/><K.B p={[0,1.12,0]} s={[1.38,0.06,1.18]} c="#d9cdb8"/>
  <K.B p={[0,1.75,0]} s={[1.2,1.2,1.0]} c="#dff1ff" o={0.26} rough={0.1}/>
  {[[-0.6,-0.5],[0.6,-0.5],[-0.6,0.5],[0.6,0.5]].map((q,k)=><K.B key={k} p={[q[0],1.75,q[1]]} s={[0.04,1.2,0.04]} c="#c2b291"/>)}
  <K.B p={[0,2.37,0]} s={[1.26,0.05,1.06]} c="#c2b291"/>
  {name&&<K.Pl p={[0,2.62,0]} s={[1.3,0.36]} map={plateTx(name,{w:640,h:176,size:80})}/>}
  <group position={[0,1.15,0]}>{children}</group></group>);
// 承認ボタン（台の上）
const ApproveBtn:React.FC<any>=({p=[0,0,0],s=1,press=0})=>(<group position={p} scale={s}><K.B p={[0,0.05,0]} s={[0.5,0.1,0.36]} c="#2b3342"/><K.Cy p={[0,0.13-0.04*press,0]} r1={0.13} h={0.08} c="#2fae6a"/><K.Pl p={[0,0.101,0.14]} s={[0.36,0.07]} rot={[-Math.PI/2,0,0]} map={K.txt('承認',{w:256,h:52,size:44,bg:'#2b3342',fg:'#fff'})}/></group>);
// 机の上に平らに置く紙
export const FlatPaper:React.FC<any>=({p=[0,0,0],ry=0,s=0.2,text='',stamp=''})=>(<group position={p} rotation={[0,ry,0]}><K.Paper rx={-Math.PI/2} s={s} text={text} stamp={stamp} size={70}/></group>);

// ================= 2Dの数字パネル =================
export const Panel:React.FC<any>=({f,t=0,x=1290,y=470,w=1060,h=640,title,children,src})=>(<Cd x={x} y={y} w={w} h={h} f={f} t={t}><div style={{position:'absolute',top:26,left:40,right:40,fontFamily:SANS,fontWeight:900,fontSize:38,color:C.sub,letterSpacing:2,textAlign:'left',lineHeight:1.3}}>{title}</div><div style={{position:'absolute',top:140,left:40,right:40,bottom:src?70:30}}>{children}</div>{src&&<div style={{position:'absolute',left:40,right:40,bottom:22,fontFamily:SANS,fontWeight:700,fontSize:20,color:'#8a93a6',textAlign:'left'}}>{src}</div>}</Cd>);
export const num=(f:number,t:number,to:number,d=30,dec=0)=>{const v=to*ez((f-t)/d);return v.toFixed(dec);};
export const Cnt:React.FC<any>=({f,t,to,d=30,dec=0})=><span style={{opacity:f>=t?1:0}}>{num(f,t,to,d,dec)}</span>;
export const Big:React.FC<any>=({children,color=C.ink,size=120})=><div style={{fontFamily:SERIF,fontWeight:900,fontSize:size,color,lineHeight:1.1}}>{children}</div>;
// 横棒の比較（数字は棒が伸び切るのと一緒に数え上がる）
export const BarsH:React.FC<any>=({f,t,items,max,unit='',dec=0,d=36})=>(<div style={{display:'flex',flexDirection:'column',gap:28,marginTop:20}}>{items.map((it:any,k:number)=>{const tt=t+k*(it.lag??18);const p=ez((f-tt)/d);return <div key={k} style={{display:'flex',alignItems:'center',gap:20,opacity:fo(f,tt,6)}}><div style={{width:230,fontFamily:SANS,fontWeight:800,fontSize:32,color:C.ink,textAlign:'right',whiteSpace:'nowrap'}}>{it.label}</div><div style={{flex:1,height:62,background:'#eef1f6',borderRadius:12,overflow:'hidden'}}><div style={{width:`${100*p*it.v/max}%`,height:'100%',background:it.c||C.blue,borderRadius:12}}/></div><div style={{width:290,fontFamily:SERIF,fontWeight:900,fontSize:52,color:it.c||C.blue,textAlign:'left',whiteSpace:'nowrap'}}>{(it.v*p).toFixed(it.dec??dec)}{it.unit??unit}</div></div>;})}</div>);
// メーター（針と数字が同時に動く）
export const Gauge:React.FC<any>=({f,t,v,label,d=40,c=C.grn})=>{const p=ez((f-t)/d)*v;const a=-Math.PI+Math.PI*p;return <div style={{position:'relative',width:520,height:330,margin:'10px auto 0'}}><svg width={520} height={290}><path d="M 40 270 A 220 220 0 0 1 480 270" stroke="#e5e9f0" strokeWidth={46} fill="none"/><path d={`M 40 270 A 220 220 0 0 1 ${260+220*Math.cos(a)} ${270+220*Math.sin(a)}`} stroke={c} strokeWidth={46} fill="none"/><line x1={260} y1={270} x2={260+190*Math.cos(a)} y2={270+190*Math.sin(a)} stroke={C.ink} strokeWidth={10} strokeLinecap="round"/><circle cx={260} cy={270} r={16} fill={C.ink}/></svg><div style={{position:'absolute',left:0,right:0,top:150,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:92,color:c}}>{Math.round(p*100)}%</div><div style={{textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:28,color:C.sub,marginTop:-10}}>{label}</div></div>;};
// 箱が1個ずつ増える
const Boxes:React.FC<any>=({f,t,n,label,unit,each=8,c=C.blue})=>{const k=Math.min(n,Math.floor(Math.max(0,f-t)/each)+1);return <div style={{display:'flex',alignItems:'center',gap:30,marginTop:30}}><div style={{width:190,textAlign:'center'}}><div style={{width:90,height:120,margin:'0 auto',borderRadius:45,background:'#cfe2b4',border:`4px solid ${C.ink}`}}/><div style={{fontFamily:SANS,fontWeight:800,fontSize:26,color:C.sub,marginTop:8}}>{label}</div></div><div style={{display:'flex',flexWrap:'wrap',gap:12,width:440}}>{Array.from({length:k},(_,j)=><div key={j} style={{width:92,height:92,borderRadius:12,background:c,opacity:0.85}}/>)}</div>{f>t+each*(n-1)&&<div style={{fontFamily:SERIF,fontWeight:900,fontSize:110,color:c,transform:`scale(${0.6+0.4*sc(f,t+each*(n-1))})`}}>{unit}</div>}</div>;};
// 時間の目盛りと積み上げ（×1→×2→×4→×約7）
const Stack:React.FC<any>=({f,t})=>{const cols=[['今',1,'×1'],['4か月後',2,'×2'],['8か月後',4,'×4'],['1年後',7,'×約7']];return <div style={{display:'flex',alignItems:'flex-end',justifyContent:'space-around',height:360}}>{cols.map((c:any,k)=>{const tt=t+k*16;const on=f>=tt;return <div key={k} style={{textAlign:'center',opacity:on?1:0.15}}><div style={{display:'flex',flexDirection:'column-reverse',gap:6,alignItems:'center'}}>{Array.from({length:c[1]},(_,j)=><div key={j} style={{width:96,height:34,borderRadius:6,background:['#3a6fd8','#1f9d61','#e07b00','#e0453a'][k]}}/>)}</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:44,color:['#3a6fd8','#1f9d61','#e07b00','#e0453a'][k],marginTop:8}}>{c[2]}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:26,color:C.sub}}>{c[0]}</div></div>;})}</div>;};
// 倍々の曲線（7か月→4か月）
const Curve:React.FC<any>=({f,t,fast=false})=>{const p=ez((f-t)/50);const pts=Array.from({length:41},(_,k)=>{const x=k/40;const y=fast&&x>0.6?Math.pow(2,(x-0.6)*14)*Math.pow(2,0.6*8)/Math.pow(2,8.2):Math.pow(2,x*8)/Math.pow(2,8.2);return [40+x*720,330-Math.min(1.05,y)*300];}).filter((_,k)=>k/40<=p);return <svg width={800} height={360}><line x1={40} y1={330} x2={780} y2={330} stroke={C.line} strokeWidth={4}/><line x1={40} y1={20} x2={40} y2={330} stroke={C.line} strokeWidth={4}/>{['2019','2022','2025'].map((y,k)=><text key={k} x={60+k*330} y={356} fontSize={24} fill={C.sub} fontFamily={SANS}>{y}</text>)}<polyline points={pts.map(q=>q.join(',')).join(' ')} fill="none" stroke={C.red} strokeWidth={8}/></svg>;};
// アムダールの法則：4工程の帯
const Amdahl:React.FC<any>=({f,t})=>{const p=ez((f-t)/40);const st=[['アイデア',1],['実装',1],['実験',1],['評価',1]];return <div style={{marginTop:20}}>{['人間だけ','AIで3工程を速くすると'].map((row,r)=><div key={r} style={{marginBottom:30}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:26,color:C.sub,marginBottom:8,textAlign:'left'}}>{row}</div><div style={{display:'flex',gap:4}}>{st.map((s:any,k)=>{const fast=r===1&&k!==2;const w=fast?160-130*p:160;return <div key={k} style={{width:w,height:70,borderRadius:8,background:k===2?'#e0453a':['#3a6fd8','#1f9d61','#e07b00','#7a4fd6'][k],color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:w>90?26:14,display:'flex',alignItems:'center',justifyContent:'center',overflow:'hidden',whiteSpace:'nowrap'}}>{s[0]}</div>;})}</div></div>)}<div style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:C.red,textAlign:'left',opacity:fo(f,t+40,8)}}>「実験」の待ち時間は縮まらない</div></div>;};
export const Quote:React.FC<any>=({f,t=0,head,children,x=960,y=400,w=1400,h=360,hl,size=50})=>(<Cd x={x} y={y} w={w} h={h} f={f} t={t} bg="#fbf6e8" bc="#c9b48a"><div style={{position:'absolute',top:22,left:44,fontFamily:SANS,fontWeight:800,fontSize:26,color:'#8a6a3a',letterSpacing:2}}>{head}</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:size,lineHeight:1.5,color:C.ink,padding:'50px 50px 0'}}>{children}</div></Cd>);
const Steps:React.FC<any>=({f,on,t=0})=>{const ss=['人間より、あらゆる知的な作業で上をいく機械＝超知能','機械の設計も、知的な作業の1つ','だから超知能は、自分より優れた機械を設計できる'];return <div style={{position:'absolute',left:860,top:180,width:960}}>{ss.map((s,k)=><div key={k} style={{display:'flex',gap:20,alignItems:'center',marginBottom:24,opacity:k<on?1:0.25,transform:`translateX(${k===on-1?(1-sc(f,t))*40:0}px)`}}><div style={{width:72,height:72,borderRadius:36,background:k<on?C.ink:C.line,color:'#fff',fontFamily:SERIF,fontWeight:900,fontSize:40,display:'flex',alignItems:'center',justifyContent:'center'}}>{k+1}</div><div style={{flex:1,background:'#fff',border:`4px solid ${k<on?C.ink:C.line}`,borderRadius:16,padding:'16px 24px',fontFamily:SANS,fontWeight:800,fontSize:34,color:C.ink,textAlign:'left'}}>{s}</div></div>)}</div>;};
export const Bio:React.FC<any>=({f,t=2,name,years,lines})=>(<Cd x={520} y={420} w={760} h={420} f={f} t={t} style={{alignItems:'flex-start',justifyContent:'flex-start',padding:'34px 44px'}}><div style={{fontFamily:SERIF,fontWeight:900,fontSize:56,color:C.ink}}>{name}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:28,color:C.sub,marginBottom:18}}>{years}</div>{lines.map((l:string,k:number)=><div key={k} style={{fontFamily:SANS,fontWeight:800,fontSize:32,color:C.ink,textAlign:'left',lineHeight:1.55,opacity:fo(f,t+8+k*10,6)}}>・{l}</div>)}</Cd>);
export const Hor:React.FC<any>=({f,t=0,children})=>{const a=f>=t?Math.min(1,(f-t)/4):0;const sh=f>=t&&f<t+10?Math.sin(f*3.1)*10*(1-(f-t)/10):0;return <AbsoluteFill style={{transform:`translate(${sh}px,${sh*0.4}px)`}}>{children}<AbsoluteFill style={{opacity:a,boxShadow:'inset 0 0 260px 70px rgba(170,0,10,.6)',background:'rgba(20,0,0,.22)'}}/></AbsoluteFill>;};
export const Dim:React.FC<any>=({o=0.35})=><AbsoluteFill style={{background:`rgba(250,246,238,${Math.min(0.78,o+0.3)})`}}/>;
const numSt:any={fontFamily:SERIF,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #2a2018',paintOrder:'stroke fill',whiteSpace:'nowrap'};
export const Tag:React.FC<any>=({at,cv,f,t=0,children,bg=C.ink,color='#fff',size=38,dy=0})=>{const n=K.proj3(cv.cam,cv.look,cv.fov,at);return f<t?null:<div style={{position:'absolute',left:n[0],top:n[1]+dy,transform:`translate(-50%,-50%) scale(${0.7+0.3*sc(f,t)})`,opacity:fo(f,t,5),fontFamily:SANS,fontWeight:900,fontSize:size,color,background:bg,padding:'6px 22px',borderRadius:12,whiteSpace:'nowrap',boxShadow:'0 8px 20px rgba(20,33,63,.25)'}}>{children}</div>;};
const Room:React.FC<any>=({f,t=2,children})=><Tel f={f} t={t} y={170} bg="#8a6a3a">{children}</Tel>;

// ================= 舞台 =================
// 1) ユウトの研究所（冒頭とオチだけ）
const LAB_SHOTS:any={wide:{cam:[5.6,4.4,7.6],look:[0,1.3,-1.0],fov:36},desk:{cam:[3.8,2.8,-2.6],look:[1.4,0.95,-0.4],fov:36},btn:{cam:[2.8,1.8,-1.9],look:[1.9,0.85,-0.55],fov:30},orb:{cam:[0.6,2.6,4.4],look:[-2.0,1.6,-1.5],fov:34},big:{cam:[3.2,3.4,7.4],look:[-1.6,2.6,-2.0],fov:40},night:{cam:[3.4,3.0,5.6],look:[-1.2,1.4,-1.6],fov:36}};
const Lab:React.FC<W>=({i,f,g,T,A,mode})=>{const night=mode==='night';const ghost=mode==='ghost'?ez((f-A('次のAI'))/30):mode==='night'?0.6:0;const press=mode==='btn'?Math.sin(cl((f-A('押す'))/12)*Math.PI):0;
  return <><K.RoomShell w={13} d={9.5} wallL="#e3ebf2" wallB="#f4f1ea" win={[-1.0,5.6]}/><Skyline night={night}/>
    <K.Rug p={[-1.4,0,-0.8]} s={[3.6,3.2]} c="#d8e6ee"/><K.OrbStand p={[-2.0,0,-1.5]} f={g}/><K.Orb p={[-2.0,1.55,-1.5]} s={0.75} f={g} ring={false} c={mode==='ghost'?D.red:D.ai}/>
    {ghost>0.02&&<group scale={ghost}><K.Orb p={[-2.6,2.8,-3.4]} s={2.2} f={g*0.5} n={70} c={mode==='ghost'?D.red:'#9fbdf0'} ring={false}/></group>}
    {night&&<group position={[-0.4,0,-1.2]}><Q.TableRect w={1.4} d={0.9}/><K.B p={[0,0.8,0]} s={[1.2,0.012,0.8]} c="#2f5d9a" rad={0}/><K.Tor p={[0,0.815,0]} r={0.28} t={0.012} c="#e8f0ff" rot={[Math.PI/2,0,0]}/></group>}
    <K.Desk p={[1.6,0,-0.8]} w={2.0}/><K.Mon p={[0.95,0.8,-1.0]} rot={0.35} s={1.1} screen={mode==='log'?'AI：作業開始済み':night?'':'承認待ち：1件'} red={mode==='log'}/>
    <ApproveBtn p={[2.05,0.8,-0.55]} s={0.9} press={press}/><FlatPaper p={[1.55,0.815,-0.7]} ry={0.2} s={0.17} text={'次のAIの\n設計図'}/>
    <K.Chair p={[1.6,0,0.0]} rot={Math.PI}/>{!night&&<K.Doll p={[1.6,0,-0.05]} rot={Math.PI} kind="m" body="#8cb4d9" hair="#3a2a20" sit armR={mode==='btn'||mode==='ghost'?0.9:0} face={mode==='ghost'?'fear':'normal'}/>}
    <K.Board p={[1.2,2.25,-4.66]} stand={false} w={2.6} h={0.8} text="2028年 研究所"/><K.Shelf p={[5.95,0,-2.4]} w={1.6} h={2.4} n={4} rot={-Math.PI/2}/><K.Clock p={[3.4,2.6,-4.68]} s={0.4} wall hour={night?23.5:8.5}/><K.Pot p={[5.4,0,3.6]} s={1.4}/>
  </>;};
// 2) 博物館の大広間（入口・最後のケース）
const XS=[0,2.6,5.2,7.8,10.4];const CN=['火','車輪','印刷','電気','コンピューター'];
const HALL_SHOTS:any={wide:{cam:[6.4,4.8,12.4],look:[7.2,1.6,-0.4],fov:40},wide2:{cam:[9.6,4.0,10.6],look:[9.0,1.6,-0.6],fov:38},last:{cam:[13.0,2.7,6.0],look:[14.4,1.8,0],fov:34},last2:{cam:[14.0,2.4,5.0],look:[14.4,1.9,0],fov:32},title:{cam:[7.0,4.4,13.0],look:[7.2,2.0,-0.4],fov:40},door:{cam:[2.0,3.0,9.6],look:[4.0,1.8,-1.0],fov:40}};
const Hall:React.FC<W>=({i,f,g,mode})=>(<group><group position={[7.2,0,0]}><Gallery w={22} d={10} name="人類の発明 展" g={g} rope={false} visitors={false}/></group>
  {XS.map((x,k)=><Case key={k} p={[x,0,0]} name={CN[k]}>{k===0&&<Campfire s={0.9}/>}{k===1&&<Wheel3 s={0.9}/>}{k===2&&<group><K.B p={[-0.15,0.1,0]} s={[0.45,0.2,0.6]} c="#8a5f4a"/><K.B p={[-0.15,0.21,0]} s={[0.4,0.02,0.55]} c="#fffdf6"/></group>}{k===3&&<K.Bulb p={[0,0.25,0]} s={0.7}/>}{k===4&&<R.OldComputer s={0.42} f={g}/>}</Case>)}
  <Case p={[14.4,0,0]} name="最後の発明">{mode==='pair'&&<K.Orb p={[0,0.55,0]} s={0.3} f={g} ring={false}/>}</Case>
  {mode==='pair'&&<K.Doll p={[13.4,0,1.3]} rot={0.5} kind="m" body="#8cb4d9"/>}
  {[0,1,2].map(k=><K.Doll key={k} p={[((g*0.018+k*6.3)%18)-2,0,2.8+(k%2)*0.6]} rot={Math.PI/2} kind={['w','m','old'][k]} body={['#f2a3b3','#8cb4d9','#cfe2b4'][k]} step={g*0.25+k} s={0.9}/>)}
  {[0,5.2,10.4].map((x,k)=><K.Bench key={k} p={[x+1.3,0,3.6]} s={0.9}/>)}
</group>);
// 3) 第1展示室：1965年の書斎（再現展示）
const R1_SHOTS:any={wide:{cam:[0.6,3.6,9.4],look:[0,1.5,-1.4],fov:40},desk:{cam:[1.6,2.4,3.6],look:[0,1.0,-1.6],fov:32},code:{cam:[-1.2,2.4,3.4],look:[-2.8,1.0,-2.0],fov:32},left:{cam:[-2.6,2.6,5.4],look:[-1.4,1.2,-2.0],fov:36},comp:{cam:[3.6,2.6,4.2],look:[4.4,1.2,-2.4],fov:34}};
const R1:React.FC<W>=({i,f,g,mode})=>(<group><Gallery name="第1展示室　1965年の予言" wall="#eadcc6" acc="#a88a60" g={g}/>
  <K.Rug p={[0,0,-1.6]} s={[4.4,3.0]} c="#c9a98a"/><K.Desk p={[0,0,-1.8]} w={2.2}/>
  <group position={[0,0.8,-1.8]}><K.B p={[0,0.1,0]} s={[0.7,0.2,0.5]} c="#2e3138" rough={0.4}/><K.B p={[0,0.35,-0.18]} s={[0.42,0.4,0.01]} r={[-0.25,0,0]} c="#fffdf6" rad={0}/></group>
  {[0,1,2].map(k=><K.B key={k} p={[0.7,0.81+k*0.012,-1.7]} s={[0.3,0.01,0.4]} r={[0,k*0.07,0]} c="#fffdf6" rad={0}/>)}
  <K.Chair p={[0,0,-1.0]} rot={Math.PI}/><K.Lamp p={[-0.8,0.8,-2.0]} on={false}/>
  <K.Calendar p={[1.6,2.2,-4.85]} s={0.5} wall top={mode==='1998'?'1998年':'1965年'} big="" sub="" c="#8a5f4a"/>
  <K.Shelf p={[-6.6,0,-2.6]} w={1.6} h={2.6} n={5} rot={Math.PI/2}/><K.Shelf p={[-3.6,0,-4.6]} w={1.6} h={2.6} n={5}/>
  <group position={[-2.8,0,-2.0]}><K.Table r={0.6}/><K.B p={[0,0.84,0]} s={[0.5,0.18,0.42]} c="#5a4a38"/>{Array.from({length:10},(_,k)=><K.Cy key={k} p={[-0.2+(k%5)*0.1,0.95,-0.05+Math.floor(k/5)*0.1]} r1={0.03} h={0.02} c="#efe6d0"/>)}<K.Chair p={[-0.6,0,0.6]} rot={0.6}/><K.Chair p={[0.6,0,0.6]} rot={-0.6}/></group>
  <group position={[4.4,0,-2.4]}><R.OldComputer s={0.9} f={g}/></group>
  <K.Pot p={[6.2,0,-4.2]} s={1.2}/>
</group>);
// 4) 第2展示室：研究のループ
const ST=['アイデア','実装','実験','評価'];const SP=[[0,-3.2],[2.6,-1.6],[0,0.0],[-2.6,-1.6]];
const R2_SHOTS:any={wl:{cam:[2.8,6.0,8.4],look:[2.8,0.6,-1.6],fov:42},wide:{cam:[0,6.4,8.6],look:[0,0.8,-1.6],fov:40},top:{cam:[0,8.6,4.4],look:[0,0.4,-1.6],fov:42},s0:{cam:[0.8,3.8,2.6],look:[0,0.9,-3.2],fov:38},s1:{cam:[5.2,3.6,2.8],look:[2.6,0.9,-1.6],fov:38},s2:{cam:[1.2,3.4,4.8],look:[0,0.9,0],fov:38},s3:{cam:[-5.2,3.6,2.8],look:[-2.6,0.9,-1.6],fov:38}};
const R2:React.FC<W>=({i,f,g,T,A,mode})=>{const ai=(k:number)=>(k===1&&i>=33)||(k===2&&i>=38)||(k===3&&i>=42)||(k===0&&i>=51);const hl=mode.startsWith('s')?+mode[1]:-1;const out=i===51?ez(f/(T*0.8)):i>51?1:0;const many=i===52;
  return <group><Gallery name="第2展示室　研究のループ" wall="#e6eef4" acc="#8fb3cf" g={g} ropeZ={2.8}/>
    <K.B p={[0,0.01,-1.6]} s={[7.2,0.02,5.2]} c="#dfe7ef" rad={0}/>
    {SP.map((q,k)=>{const nx=SP[(k+1)%4];return <group key={'a'+k}><K.B p={[(q[0]+nx[0])/2,0.06,(q[1]+nx[1])/2]} s={[Math.hypot(nx[0]-q[0],nx[1]-q[1])-1.2,0.06,0.14]} r={[0,-Math.atan2(nx[1]-q[1],nx[0]-q[0]),0]} c="#9fb3cf" rad={0}/><K.Cone p={[q[0]+(nx[0]-q[0])*0.72,0.1,q[1]+(nx[1]-q[1])*0.72]} r={0.16} h={0.36} r2={[0,0,0]} rot={[Math.PI/2,0,-Math.atan2(nx[0]-q[0],nx[1]-q[1])]} c="#9fb3cf"/></group>;})}
    {SP.map((q,k)=><group key={k} position={[q[0],0,q[1]]}><K.Cy p={[0,0.3,0]} r1={0.7} h={0.6} c={hl===k?'#fff3c4':'#f7f4ee'}/><K.Pl p={[0,0.32,0.71]} s={[1.2,0.3]} map={plateTx(ST[k],{w:512,h:128,size:72})}/>
      {ai(k)?<K.Orb p={[0,1.2,0]} s={0.34} f={g+k*15} ring={false}/>:(k===0&&out>0?null:<K.Doll p={[0,0.6,0]} rot={0.2} kind={k%2?'w':'m'} body={['#8cb4d9','#f2a3b3','#cfe2b4','#f5dca0'][k]} s={0.8}/>)}</group>)}
    {out>0&&<K.Doll p={[-0.5-out*4.0,0,-3.2+out*5.0]} rot={-0.8} kind="m" body="#8cb4d9" step={g*0.3} s={0.8} face="sad"/>}
    {many&&Array.from({length:12},(_,k)=><K.Orb key={'m'+k} p={[-5+(k%6)*2,0.5+Math.floor(k/6)*0.6,1.4]} s={0.22} f={g+k*9} ring={false}/>)}
  </group>;};
// 5) 第3展示室：加速（壁の大きな曲線）
const R3_SHOTS:any={wl:{cam:[3.0,3.6,9.0],look:[3.0,2.0,-2.0],fov:40},wide:{cam:[0,3.6,9.0],look:[0,2.0,-2.0],fov:40},left:{cam:[-3.4,2.6,5.4],look:[-3.0,1.4,-1.0],fov:38},right:{cam:[3.4,2.6,5.4],look:[3.0,1.4,-1.0],fov:38}};
const R3:React.FC<W>=({i,f,g,mode})=>(<group><Gallery name="第3展示室　加速" wall="#eef0e6" acc="#a9b98e" g={g}/>
  <K.B p={[0,2.1,-4.86]} s={[7.0,2.4,0.06]} c="#22283a"/>
  {Array.from({length:30},(_,k)=>{const x=k/29;const y=Math.pow(2,x*7)/Math.pow(2,7);return <K.Sp key={k} p={[-3.2+x*6.4,1.1+y*2.0,-4.8]} r={0.06} c={x>0.7?'#e0453a':'#f2b632'}/>;})}
  {mode==='copy'&&Array.from({length:18},(_,k)=><K.Orb key={k} p={[-4.5+(k%6)*1.8,0.4+Math.floor(k/6)*0.55,0.4]} s={0.2} f={g+k*7} ring={false}/>)}
  {mode==='human'&&<group position={[-3.0,0,-0.6]}>{[0.6,0.8,1.0].map((s,k)=><K.Doll key={k} p={[k*0.9,0,0]} rot={0} kind={k?'m':'kid'} s={s} body="#8cb4d9"/>)}</group>}
  {mode==='human'&&<group position={[2.2,0,-0.6]}>{[0,1,2,3,4,5].map(k=><K.Orb key={k} p={[(k%3)*0.8,0.6+Math.floor(k/3)*0.7,0]} s={0.25} f={g+k*11} ring={false}/>)}</group>}
  {mode==='office'&&<group position={[-1.2,0,-0.4]}><K.Desk w={1.4}/><K.Doll p={[0,0,0.6]} rot={Math.PI} kind="w" body="#f2a3b3" sit/><K.Chair p={[0,0,0.6]} rot={Math.PI}/><K.Calendar p={[1.4,0,0.2]} s={0.6} top="評価面談" big={String(1+Math.floor(g/6)%12)} sub="月"/></group>}
</group>);
// 6) 第4展示室：反論（ベルトコンベアと渋滞）
const R4_SHOTS:any={wl:{cam:[2.8,4.2,8.8],look:[2.8,1.0,-1.4],fov:40},wide:{cam:[0,4.2,8.8],look:[0,1.0,-1.4],fov:40},jam:{cam:[1.8,2.6,3.4],look:[0.6,0.9,-1.4],fov:34}};
const R4:React.FC<W>=({i,f,g,mode})=>{const ph=(g*0.02)%1;return <group><Gallery name="第4展示室　反論" wall="#f2e6e2" acc="#c99080" g={g}/>
  <K.B p={[0,0.45,-1.4]} s={[9,0.1,0.9]} c="#4a5160"/>{[-4,-2,0,2,4].map((x,k)=><K.Cy key={k} p={[x,0.22,-1.4]} r1={0.08} h={0.45} c="#7a8190"/>)}
  {ST.map((s,k)=><group key={k} position={[-3.4+k*2.3,0,-1.4]}><K.B p={[0,1.0,-0.8]} s={[1.4,1.0,0.2]} c={k===2?'#e0453a':['#3a6fd8','#1f9d61','#e07b00','#7a4fd6'][k]}/><K.Pl p={[0,1.0,-0.69]} s={[1.2,0.32]} map={plateTx(s,{w:512,h:136,size:72,bg:'none'})}/></group>)}
  {Array.from({length:9},(_,k)=>{const pile=k>=4;const x=pile?1.2-(k-4)*0.0+0.0:-4+((k*0.9+ph*2)%5.2);return <group key={'b'+k} position={pile?[0.6+(k-4)%3*0.36-0.4,0.68+Math.floor((k-4)/3)*0.36,-1.4]:[x,0.68,-1.4]}><K.B s={[0.32,0.32,0.32]} c={['#cfe2ef','#e3ecd6','#f3e0c8'][k%3]}/></group>;})}
  {mode==='idea'&&<group position={[-3.6,0,0.6]}>{[0,1,2,3,4,5,6].map(k=><K.Doll key={k} p={[k*0.55,0,(k%2)*0.4]} rot={Math.PI} kind={k%2?'w':'m'} s={0.75} body={['#8cb4d9','#f2a3b3','#cfe2b4','#f5dca0'][k%4]}/>)}</group>}
  {mode==='swap'&&<group position={[-3.6,0,0.6]}>{[0,1,2,3,4,5,6].map(k=><K.Orb key={k} p={[k*0.55,0.6,(k%2)*0.4]} s={0.2} f={g+k*9} ring={false}/>)}</group>}
</group>;};
// 7) 第5展示室：人間の役割（書類の山と承認ボタン）
const R5_SHOTS:any={wide:{cam:[0,3.8,8.6],look:[0,1.2,-1.4],fov:40},desk:{cam:[2.6,2.4,-4.2],look:[0.2,0.9,-1.2],fov:40},btn:{cam:[2.0,1.9,-3.4],look:[0.8,0.85,-1.4],fov:34},meet:{cam:[-2.2,2.6,-4.3],look:[-3.7,0.8,-1.1],fov:42}};
const R5:React.FC<W>=({i,f,g,T,mode})=>{const pile=mode==='pile8'?3+Math.floor(cl(f/(T*0.7))*21):mode==='pile'?3:mode==='ringi'?14:0;
  return <group><Gallery name="第5展示室　人間の役割" wall="#efe9f4" acc="#a998c0" g={g}/>
    <K.Desk p={[0,0,-1.8]} w={2.2}/><K.Chair p={[0,0,-1.0]} rot={Math.PI}/><K.Doll p={[0,0,-1.05]} rot={Math.PI} kind="m" body="#cfe2b4" sit face={mode==='pile8'?'surprise':'normal'} armR={mode==='btn'||mode==='ringi'?0.9:0}/>
    <K.Mon p={[-0.6,0.8,-2.1]} s={1.0} screen={mode==='sum'?'要約 by AI':'レビュー待ち'}/>
    {Array.from({length:pile},(_,k)=><K.B key={k} p={[0.55+0.015*Math.sin(k),0.82+k*0.028,-1.75]} s={[0.36,0.022,0.48]} r={[0,0.12*Math.sin(k*1.7),0]} c={mode==='ringi'?'#fff6e0':'#fffdf6'} rad={0}/>)}
    {mode==='ringi'&&<group position={[0.95,0.8,-1.55]}><K.Stamp s={0.22}/></group>}
    {(mode==='btn'||mode==='sum')&&<ApproveBtn p={[0.95,0.8,-1.5]} s={0.9}/>}
    {mode==='sum'&&<FlatPaper p={[0.5,0.83,-1.55]} ry={0.1} s={0.16} text={'要約\nby AI'}/>}
    <group position={[-3.6,0,-1.8]}><Q.TableRect w={1.8} d={1.0}/>{[-0.5,0.5].map((x,k)=><FlatPaper key={k} p={[x,0.79,0.1]} ry={0} s={0.15} text={'会議資料\nby AI'}/>)}{mode==='meet'&&[[-0.6,0.9],[0.6,0.9]].map((q,k)=><group key={k}><K.Chair p={[q[0],0,q[1]]} rot={Math.PI}/><K.Doll p={[q[0],0,q[1]-0.05]} rot={Math.PI} kind={k?'w':'m'} sit body={k?'#f2a3b3':'#8cb4d9'}/></group>)}</group>
  </group>;};
// 8) 第6展示室：止められるか（非常停止ボタンとレースのジオラマ）
const R6_SHOTS:any={wl:{cam:[2.8,4.0,9.0],look:[2.8,1.2,-1.6],fov:40},wide:{cam:[0,4.0,9.0],look:[0,1.2,-1.6],fov:40},stop:{cam:[-0.6,3.0,4.6],look:[-2.4,1.1,-1.8],fov:38},race:{cam:[0.6,3.4,3.2],look:[3.2,0.8,-1.6],fov:40}};
const R6:React.FC<W>=({i,f,g,T,mode})=>{const t=f/T;const lanes=[0.2,0.25,0.15,0.22].map((b,k)=>mode==='race'?cl(b+(k===1?0.05:0.55*t)*(0.8+k*0.1)):b+0.05*Math.sin(g*0.02+k));
  return <group><Gallery name="第6展示室　止められるか" wall="#f4ece4" acc="#c9a080" g={g}/>
    <group position={[-2.6,0,-1.8]}><K.Cy p={[0,0.4,0]} r1={0.7} h={0.8} c="#f7f4ee"/><group position={[0,0.8,0]}><R.EStop s={1.4} cover={0}/></group>{mode==='ai'&&<FlatPaper p={[0.75,0.82,0.3]} ry={-0.4} s={0.16} text={'判断材料\nby AI'}/>}</group>
    <group position={[3.0,0,-1.6]}><K.B p={[0,0.35,0]} s={[5.2,0.7,2.6]} c="#e9e3d8"/><group position={[0,0.72,0]} scale={0.4}><R.RaceTrack lanes={lanes} names={['A社','B社','C国','D国']} colors={[D.blue,D.red,D.mint,D.yel]} len={12} goal="超知能" f={g} runner={(k:number)=><K.Car rot={Math.PI/2} s={0.55} c={[D.blue,D.red,D.mint,D.yel][k]} spin={mode==='race'&&k!==1?g*0.3:0}/>}/></group></group>
  </group>;};
// 9) あなたの家（スマホ）
const HOME_SHOTS:any={sofa:{cam:[2.4,2.6,4.8],look:[0,1.1,-0.4],fov:32},wide:{cam:[5.4,4.6,8.0],look:[0,1.0,-0.6],fov:32}};
const Home:React.FC<W>=({i,g})=>(<><K.RoomShell w={11} d={8} wallL="#f3e3d8" wallB="#eef2e4" win={[-1.0,4.2]}/><Skyline z={-12}/>
  <K.Rug s={[4,3]} c="#e7c8b8"/><K.Sofa p={[0,0,-1.2]} c="#8cb4d9"/><K.Doll p={[0.1,0,-1.0]} kind="w" body="#f5dca0" sit armR={0.9}/><K.Phone p={[0.3,0.72,-0.5]} s={0.32} screen="AI" rx={-1.1}/>
  <K.Table p={[0,0,0.6]} r={0.5}/><K.Lamp p={[-1.6,0,-1.6]} s={1.6} on={false}/><K.Pot p={[2.6,0,-2.6]} s={1.2}/></>);

const WORLDS:any={lab:[Lab,LAB_SHOTS,'day'],hall:[Hall,HALL_SHOTS,'day'],r1:[R1,R1_SHOTS,'day'],r2:[R2,R2_SHOTS,'day'],r3:[R3,R3_SHOTS,'day'],r4:[R4,R4_SHOTS,'day'],r5:[R5,R5_SHOTS,'day'],r6:[R6,R6_SHOTS,'day'],home:[Home,HOME_SHOTS,'day']};
const P=(w:string,a:string,b:string,m='')=>[w,a,b,m];
export const PLAN:any={1:P('lab','wide','desk'),2:P('lab','night','big','night'),3:P('hall','door','wide'),4:P('lab','desk','desk','log'),5:P('hall','wide','wide2'),6:P('hall','wide2','wide2'),7:P('hall','door','last'),8:P('hall','last','last2'),9:P('hall','title','title'),
  10:P('r1','wide','wide'),11:P('r1','code','left'),12:P('r1','wide','wide'),13:P('r1','wide','wide'),14:P('r1','wide','wide'),15:P('r1','wide','wide'),16:P('r1','desk','desk'),17:P('r1','desk','wide'),18:P('r1','desk','desk'),19:P('r1','wide','left'),20:P('r1','left','left'),21:P('r1','left','wide'),22:P('r1','wide','wide'),23:P('r1','wide','wide'),24:P('r1','left','wide'),25:P('r1','wide','desk'),26:P('r1','comp','comp'),27:P('r1','desk','wide'),
  28:P('r2','wide','wide'),29:P('r2','top','top'),30:P('r2','top','top'),31:P('r2','wide','wide'),32:P('r2','wide','top'),33:P('r2','s1','s1','s1'),34:P('r2','wl','wl','s1'),35:P('r2','wl','wl','s1'),36:P('r2','wl','wl','s1'),37:P('r2','wl','wl','s1'),38:P('r2','s2','s2','s2'),39:P('r2','wl','wl','s2'),40:P('r2','wl','wl','s2'),41:P('r2','wl','wl','s2'),42:P('r2','s3','s3','s3'),43:P('r2','wl','wl','s3'),44:P('r2','wl','wl','s3'),45:P('r2','s3','s3','s3'),46:P('r2','top','top'),47:P('r2','wl','wl','s3'),48:P('r2','wl','wl','s3'),49:P('r2','s0','s0','s0'),50:P('r2','wl','wl','s0'),51:P('r2','wide','top'),52:P('r2','wide','wide'),
  53:P('r3','wide','wide'),54:P('r3','wl','wl',''),55:P('r3','wl','wl',''),56:P('r3','wl','wl',''),57:P('r3','wide','wide','copy'),58:P('r3','wide','wide','human'),59:P('r3','wl','wl',''),60:P('r3','wl','wl',''),61:P('r3','wl','wl',''),62:P('r3','wl','wl',''),63:P('r3','wide','wide'),64:P('r3','wide','wide'),65:P('r3','left','left','office'),66:P('r3','wide','wide'),
  67:P('r4','wide','wide'),68:P('r4','wide','jam'),69:P('r4','wl','wl',''),70:P('r4','wl','wl',''),71:P('r4','wl','wl',''),72:P('r4','wl','wl',''),73:P('r4','wide','wide','idea'),74:P('r4','wl','wl','idea'),75:P('r4','wide','wide','swap'),76:P('r4','wide','wide'),77:P('r4','wl','wl',''),78:P('r4','wide','wide'),
  79:P('r5','wide','wide'),80:P('r5','desk','desk','pile'),81:P('r5','desk','desk','pile8'),82:P('r5','desk','desk','pile8'),83:P('r5','desk','desk','ringi'),84:P('r5','desk','desk','ringi'),85:P('r5','btn','btn','ringi'),86:P('r5','desk','desk','pile'),87:P('r5','desk','btn','sum'),88:P('r5','btn','btn','btn'),89:P('r5','btn','desk','btn'),90:P('r5','meet','meet','meet'),91:P('r5','meet','meet','meet'),92:P('home','wide','sofa'),
  93:P('r6','wide','wide'),94:P('r6','wide','wide'),95:P('r6','wide','wide'),96:P('r6','stop','stop'),97:P('r6','stop','wide'),98:P('r6','wide','wide'),99:P('r6','wl','wl',''),100:P('r6','race','race','race'),101:P('r6','race','race','race'),102:P('r6','stop','stop','ai'),103:P('r6','stop','stop','ai'),104:P('r6','stop','wide','ai'),
  105:P('r1','wide','desk'),106:P('r1','desk','desk'),107:P('r1','desk','desk','1998'),108:P('r1','desk','desk','1998'),109:P('r1','wide','wide','1998'),110:P('r6','wide','wide'),
  111:P('hall','wide','wide'),112:P('hall','wide','wide'),113:P('hall','wide','wide'),114:P('hall','wide','wide'),115:P('home','wide','sofa'),116:P('home','sofa','sofa'),
  117:P('hall','last','last2'),118:P('hall','last','last','pair'),119:P('lab','desk','btn','btn'),120:P('lab','big','big','ghost'),121:P('home','wide','sofa'),122:P('lab','orb','big','ghost'),123:P('hall','wide','wide'),124:P('lab','wide','wide')};
export const HORROR_C=[108,120,122];
export const camOfC=(i:number,f:number,T:number)=>{const p=PLAN[i];const S=WORLDS[p[0]][1];const a=S[p[1]],b=S[p[2]];const t=ez(f/T);return {cam:K.camMix(a.cam,b.cam,t),look:K.camMix(a.look,b.look,t),fov:a.fov+(b.fov-a.fov)*t};};

// ================= 場面ごとの重ね物 =================
const S_A='アンソロピック「When AI builds itself」2026年6月',S_O='オープンAI「Research acceleration」2026年9月',S_E='Google DeepMind「AlphaEvolve」2025年5月',S_M='METR 2025年3月／2026年1月',S_F='Forethought（Davidson & Houlden）2025年8月',S_W='Whitfill & Wu（MIT・イェール大）2025年8月',S_BL='Bloom ほか（American Economic Review）2020年';
const Calc=()=> <div style={{position:'absolute',top:-4,right:0,fontFamily:SANS,fontWeight:900,fontSize:22,color:'#fff',background:C.blue,padding:'4px 14px',borderRadius:8}}>このチャンネルの試算</div>;
const Over:React.FC<any>=({i,f,T,A,cv})=>{switch(i){
  case 1:return <><Tel f={f} t={2} y={170} bg="#7a4fd6">もしも　2028年</Tel><Tag at={[2.05,1.3,-0.55]} cv={cv} f={f} t={A('承認ボタン')} bg={C.grn}>承認ボタン</Tag><Sfx at={A('承認ボタン')} s="pop"/></>;
  case 2:return <><Tag at={[-0.4,1.4,-1.2]} cv={cv} f={f} t={A('次のAI')} bg={C.blue}>次のAIの設計図</Tag><Sfx at={A('次のAI')} s="ding"/></>;
  case 3:return <><T3 x={960} y={340} size={90} f={f} t={A('半分')} font={SERIF} stroke>半分は、もう現実</T3><Sfx at={A('半分')} s="whoosh"/></>;
  case 4:return <><Cd x={1360} y={360} w={720} h={300} f={f} t={4}><div style={{fontFamily:'monospace',fontSize:34,textAlign:'left',lineHeight:1.7,color:C.ink}}><div>08:59　<span style={{color:C.red}}>AI：作業開始</span></div><div style={{opacity:fo(f,A('もう遠い'),6)}}>09:12　人間：承認</div></div></Cd><Sfx at={4} s="flip"/></>;
  case 5:return <><Dim o={0.2}/><Panel f={f} t={0} title="社内で採用されたプログラムのうち、AIが書いた割合" src={S_A}><div style={{textAlign:'center',marginTop:40}}><div style={{opacity:fo(f,A('8割')-30,6)}}><Big color={C.red} size={190}><Cnt f={f} t={A('8割')-30} to={8}/>割<span style={{fontSize:80}}>以上</span></Big></div></div></Panel><Sfx at={A('8割')} s="ding"/></>;
  case 6:return <><T3 x={960} y={330} size={64} color={C.blue} f={f} t={A('次のAI')} font={SERIF} stroke>次のAIのためのプログラムも</T3><Sfx at={A('次のAI')} s="pop"/></>;
  case 7:return <><Dim o={0.15}/><Quote f={f} t={A('人類最後')-4} head="1965年　ある数学者の論文" y={300} h={240}>人類<span style={{color:C.red}}>最後の発明</span></Quote><Sfx at={A('人類最後')-4} s="flip"/></>;
  case 8:return <><T3 x={960} y={330} size={70} color={C.red} f={f} t={A('人間に')} font={SERIF} stroke>人間に、何が残るのか</T3><Sfx at={A('人間に')} s="pop"/></>;
  case 9:return <><Dim o={0.5}/><AbsoluteFill style={{alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center',marginTop:-80}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:64,color:C.sub,letterSpacing:10,opacity:fo(f,0,10)}}>超知能は、</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:150,color:C.ink,transform:`scale(${0.7+0.3*sc(f,6)})`,opacity:fo(f,6,6)}}>人類<span style={{color:C.red}}>最後の発明</span>になる</div></div></AbsoluteFill><Sfx at={4} s="whoosh"/></>;
  case 10:return <><Sfx at={2} s="whoosh"/></>;
  case 11:return <><Dim o={0.1}/><Bio f={f} t={8} name="I・J・グッド" years="1916〜2009年　イギリスの数学者・統計学者" lines={['戦時中、ブレッチリー・パークで','チューリングらと暗号解読','1965年の論文で「知能の爆発」を提唱']}/><Sfx at={A('グッド')} s="pop"/></>;
  case 12:return <><Dim o={0.25}/><Steps f={f} on={0}/><T3 x={1340} y={130} size={56} f={f} t={A('3段')} font={SERIF}>グッドの論理は3段</T3><Sfx at={A('3段')} s="pop"/></>;
  case 13:return <><Dim o={0.25}/><Steps f={f} on={1} t={2}/><Sfx at={2} s="pop"/></>;
  case 14:return <><Dim o={0.25}/><Steps f={f} on={2} t={2}/><Sfx at={2} s="pop"/></>;
  case 15:return <><Dim o={0.25}/><Steps f={f} on={3} t={2}/><Sfx at={2} s="pop"/></>;
  case 16:return <><Dim o={0.15}/><Quote f={f} t={A('最初の')-6} head="1965年の論文より" y={330}>最初の超知能は、人間が作る必要のある<br/><span style={{color:C.red}}>最後の発明</span>になる</Quote><T3 x={960} y={170} size={80} color={C.red} f={f} t={A('知能の爆発')} font={SERIF} stroke>知能の爆発</T3><Sfx at={A('知能の爆発')} s="pop"/></>;
  case 17:return <><Dim o={0.15}/><Quote f={f} t={2} head="なぜ「最後」なのか" y={330} h={240}>その先の発明は、すべて機械がやる</Quote><Sfx at={2} s="flip"/></>;
  case 18:return <><Dim o={0.15}/><Quote f={f} t={0} head="1965年の論文より" y={300}>最後の発明になる<br/><span style={{color:C.red}}>ただし、その機械が、人間に制御できるほど従順であれば</span></Quote><Sfx at={A('ただし')} s="pop"/></>;
  case 19:return <><Dim o={0.1}/><Bio f={f} t={2} name="ヴァーナー・ヴィンジ" years="1944〜2024年　アメリカの数学者・SF作家" lines={['サンディエゴ州立大学で数学を教えた','1993年、NASA主催の会議で','「技術的特異点」の論文を発表']}/><Sfx at={2} s="pop"/></>;
  case 20:return <><Dim o={0.15}/><Quote f={f} t={2} head="1993年　NASA主催のシンポジウムでの論文" y={330}>30年以内に、人間を超える知能を作る技術が手に入る。<br/><span style={{color:C.red}}>その直後に、人間の時代は終わる。</span></Quote><Sfx at={2} s="flip"/></>;
  case 21:{const t=A('2023');return <><Cd x={1340} y={380} w={560} h={340} f={f} t={t-6}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:C.sub}}>予言の期限</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:130,color:C.ink,position:'relative'}}>2023<span style={{position:'absolute',left:40,right:40,top:'50%',height:12,background:C.red,transform:`scaleX(${ez((f-t-10)/14)})`,transformOrigin:'left'}}/></div><div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:C.red,opacity:fo(f,A('外れた'),6)}}>外れた？　遅れているだけ？</div></Cd><Sfx at={t+10} s="pop"/></>;}
  case 22:return <><Dim o={0.1}/><Bio f={f} t={2} name="ニック・ボストロム" years="1973年〜　スウェーデン出身の哲学者" lines={['オックスフォード大学で','人類の未来研究所を率いた','2014年『スーパーインテリジェンス』']}/><Sfx at={2} s="pop"/></>;
  case 23:{const t=A('作ったあと');return <><Cd x={960} y={380} w={1200} h={300} f={f} t={0}><div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:40,marginTop:30}}><div style={{fontFamily:SERIF,fontWeight:900,fontSize:72,color:C.sub,textDecoration:f>t?'line-through 8px #e0453a':'none'}}>作れるか</div><div style={{fontSize:72}}>→</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:72,color:C.red,opacity:fo(f,t,8)}}>制御できるか</div></div></Cd><Sfx at={t} s="pop"/></>;}
  case 24:return <><Tag at={[-3.6,2.9,-4.6]} cv={cv} f={f} t={A('安全性')} bg={C.ink} size={32}>今の安全性研究の出発点の1つ</Tag><Sfx at={A('安全性')} s="pop"/></>;
  case 25:return <><T3 x={960} y={220} size={84} color={C.red} f={f} t={A('本気')} font={SERIF} stroke>本気で、そう考えていた</T3><Sfx at={A('本気')} s="pop"/></>;
  case 26:return <><Tag at={[4.4,2.4,-2.4]} cv={cv} f={f} t={A('部屋を埋める')} bg={C.ink} size={32}>1960年代の計算機（模型）</Tag><Sfx at={A('部屋を埋める')} s="pop"/></>;
  case 27:return <><Dim o={0.25}/><Steps f={f} on={3} t={-30}/><Sfx at={2} s="ding"/></>;
  case 28:return <><Sfx at={2} s="whoosh"/></>;
  case 29:return <><T3 x={960} y={210} size={70} f={f} t={A('4つ')} font={SERIF} stroke>AIの研究＝4つの作業のループ</T3><Sfx at={A('4つ')} s="pop"/></>;
  case 30:return <>{ST.map((s,k)=><Tag key={k} at={[SP[k][0],1.9,SP[k][1]]} cv={cv} f={f} t={A(['アイデア','プログラム','実験','評価'][k])} bg={['#3a6fd8','#1f9d61','#e07b00','#7a4fd6'][k]}>{s}</Tag>)}<Sfx at={A('アイデア')} s="pop"/><Sfx at={A('評価')} s="pop"/></>;
  case 31:return <><Tag at={[0,2.6,-1.6]} cv={cv} f={f} t={A('何週間')} bg={C.ink}>1周＝何週間</Tag><Sfx at={A('何週間')} s="pop"/></>;
  case 32:return <><T3 x={960} y={210} size={70} color={C.red} f={f} t={A('どこまで')} font={SERIF} stroke>どこまでAIに置き換わった？</T3><Sfx at={A('どこまで')} s="pop"/></>;
  case 33:return <><Tag at={[2.6,2.0,-1.6]} cv={cv} f={f} t={2} bg="#1f9d61">実装：プログラムを書く</Tag><Sfx at={2} s="pop"/></>;
  case 34:return <><Dim o={0.2}/><Panel f={f} t={0} title="社内で採用されたコードのうち、AIが書いた割合" src={S_A}><BarsH f={f} t={A('8割')-36} max={100} unit="%" items={[{label:'2026年5月',v:80,unit:'%以上',c:C.red}]}/></Panel><Sfx at={A('8割')} s="ding"/></>;
  case 35:return <><Dim o={0.2}/><Panel f={f} t={0} title="社内で採用されたコードのうち、AIが書いた割合" src={S_A}><BarsH f={f} t={A('数パーセント')-36} max={100} items={[{label:'2025年初め',v:3,unit:'%前後',c:'#9fb3cf',lag:0},{label:'2026年5月',v:80,unit:'%以上',c:C.red,lag:A('逆転')-A('数パーセント')}]}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:C.red,marginTop:40,opacity:fo(f,A('逆転'),6)}}>1年あまりで、ほぼ逆転</div></Panel><Sfx at={A('逆転')} s="pop"/></>;
  case 36:return <><Dim o={0.2}/><Panel f={f} t={0} title="「採用」とは" src={S_A}><div style={{display:'flex',alignItems:'center',justifyContent:'space-around',marginTop:70,fontFamily:SANS,fontWeight:900,fontSize:38}}>{['AIが書く','人間のレビュー','採用'].map((s,k)=><React.Fragment key={k}><div style={{padding:'24px 26px',borderRadius:16,background:['#e8f0ff','#fff3c4','#e7f6ee'][k],border:`4px solid ${[C.blue,C.org,C.grn][k]}`,opacity:fo(f,4+k*12,6)}}>{s}</div>{k<2&&<div style={{fontSize:50,opacity:fo(f,10+k*12,6)}}>→</div>}</React.Fragment>)}</div></Panel><Sfx at={16} s="pop"/></>;
  case 37:return <><Dim o={0.2}/><Panel f={f} t={0} title="アンソロピック社内（2026年）" src={S_A}><div style={{display:'flex',gap:30,marginTop:10}}><div style={{flex:1,textAlign:'center'}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:C.sub}}>1人あたりのコード量（2024年比）</div><div style={{display:'grid',gridTemplateColumns:'repeat(4,70px)',gap:10,justifyContent:'center',margin:'24px 0'}}>{Array.from({length:8},(_,j)=><div key={j} style={{width:70,height:70,borderRadius:10,background:C.blue,opacity:f>=A('8倍')-42+j*6?0.9:0.08}}/>)}</div><Big color={C.blue} size={100}><Cnt f={f} t={A('8倍')-42} to={8} d={42}/>倍</Big></div><div style={{width:2,background:C.line}}/><div style={{flex:1,textAlign:'center'}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:C.sub}}>最難関の作業の成功率</div><div style={{transform:'scale(0.82)',transformOrigin:'top center',opacity:fo(f,A('76')-40,6)}}><Gauge f={f} t={A('76')-40} v={0.76} label=""/></div></div></div></Panel><Sfx at={A('8倍')} s="ding"/><Sfx at={A('76')} s="ding"/></>;
  case 38:return <><Tag at={[0,2.0,0]} cv={cv} f={f} t={2} bg="#e07b00">実験：計算機で回す</Tag><Sfx at={2} s="pop"/></>;
  case 39:return <><Dim o={0.2}/><Panel f={f} t={0} title="人間の研究者が1日働くあいだの仕事量" src={S_O}><BarsH f={f} t={A('1日')-30} max={3.5} dec={1} items={[{label:'人間',v:1,unit:'日',c:'#9fb3cf',lag:0},{label:'AIエージェント',v:3.1,unit:'日分',c:C.red,lag:A('3.1')-A('1日')}]}/></Panel><Sfx at={A('3.1')} s="ding"/></>;
  case 40:return <><Dim o={0.2}/><Panel f={f} t={0} title="人数に直すと" src={'元データ：'+S_O}><Calc/><div style={{textAlign:'center',marginTop:70,fontFamily:SERIF,fontWeight:900,fontSize:80,color:C.ink}}>1人 ＋ AI 3.1人分</div><div style={{textAlign:'center',marginTop:20,fontFamily:SERIF,fontWeight:900,fontSize:110,color:C.red}}><span style={{opacity:fo(f,A('4.1')-24,6)}}>＝ </span><Cnt f={f} t={A('4.1')-24} to={4.1} d={24} dec={1}/><span style={{opacity:fo(f,A('4.1')-24,6)}}>人分</span></div></Panel><Sfx at={A('4.1')} s="ding"/></>;
  case 41:return <><Dim o={0.2}/><Panel f={f} t={0} title="1,000人の研究所なら" src={'元データ：'+S_O}><Calc/><BarsH f={f} t={2} max={4200} items={[{label:'実際の人数',v:1000,unit:'人',c:'#9fb3cf',lag:0},{label:'実質',v:4100,unit:'人分',c:C.red,lag:Math.max(10,A('4,100')-38)}]}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:C.red,marginTop:36,opacity:fo(f,A('4倍'),6)}}>採用ゼロで、研究者が約4倍</div></Panel><Sfx at={A('4倍')} s="pop"/></>;
  case 42:return <><Tag at={[-2.6,2.0,-1.6]} cv={cv} f={f} t={2} bg="#7a4fd6">評価・改良：計算を速くする</Tag><Sfx at={2} s="pop"/></>;
  case 43:return <><Dim o={0.2}/><Panel f={f} t={0} title="アルファエボルブ：AIの訓練プログラムの一部" src={S_E}><div style={{opacity:fo(f,A('23')-40,6)}}><Gauge f={f} t={A('23')-40} v={0.23} label="速くなった" c={C.blue}/></div></Panel><Sfx at={A('23')} s="ding"/></>;
  case 44:return <><Dim o={0.2}/><Panel f={f} t={0} title="その結果：ジェミニの訓練時間" src={S_E}><div style={{textAlign:'center',marginTop:50}}><Big color={C.red} size={190}><span style={{opacity:fo(f,A('1%')-24,6)}}>−</span><Cnt f={f} t={A('1%')-24} to={1} d={24}/><span style={{opacity:fo(f,A('1%')-24,6)}}>%</span></Big><div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:C.sub}}>ジェミニ＝アルファエボルブの土台のAI</div></div></Panel><Sfx at={A('1%')} s="ding"/></>;
  case 45:return <><Tag at={[-2.6,2.0,-1.6]} cv={cv} f={f} t={A('自分の育ち方')} bg={C.red}>AIが、自分の育ち方を速くした</Tag><Sfx at={A('自分の育ち方')} s="pop"/></>;
  case 46:return <><T3 x={960} y={210} size={70} color={C.red} f={f} t={A('もっと速く')} font={SERIF} stroke>速くなったAIが、次をもっと速く</T3><Sfx at={A('もっと速く')} s="whoosh"/></>;
  case 47:{const t=A('56');return <><Dim o={0.2}/><Panel f={f} t={0} title="行列のかけ算の手順（4×4）" src={S_E}><div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:40,marginTop:50}}><div style={{textAlign:'center'}}><Big color={C.sub} size={100}>1969</Big><div style={{fontFamily:SANS,fontWeight:800,fontSize:28,color:C.sub}}>人間が発見</div></div><div style={{fontSize:70}}>→</div><div style={{textAlign:'center',opacity:fo(f,t-10,6)}}><Big color={C.red} size={100}>2025</Big><div style={{fontFamily:SANS,fontWeight:800,fontSize:28,color:C.red}}>AIが更新</div></div></div><div style={{textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:56,color:C.red,marginTop:30,opacity:fo(f,t,6)}}>56年ぶり</div></Panel><Sfx at={t} s="ding"/></>;}
  case 48:return <><Dim o={0.2}/><Panel f={f} t={0} title="グーグル全体の計算機のうち、使わずに済むようになった割合" src={S_E}><div style={{textAlign:'center',marginTop:50}}><Big color={C.grn} size={190}><Cnt f={f} t={A('0.7')-24} to={0.7} d={24} dec={1}/><span style={{opacity:fo(f,A('0.7')-24,6)}}>%</span></Big><div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:C.sub,opacity:fo(f,A('データセンター'),6)}}>＝ 巨大なデータセンター1つ分が浮いた計算</div></div></Panel><Sfx at={A('0.7')} s="ding"/></>;
  case 49:return <><Tag at={[0,2.0,-3.2]} cv={cv} f={f} t={A('アイデア')} bg="#3a6fd8">残るのは、アイデアだけ</Tag><Sfx at={A('アイデア')} s="pop"/></>;
  case 50:return <><Dim o={0.2}/><Panel f={f} t={0} title="オープンAIの公式目標" src={S_O}><div style={{textAlign:'center',marginTop:30}}><Big size={110}>2028年 <span style={{color:C.red,display:'inline-block',border:`8px solid ${C.red}`,borderRadius:'50%',padding:'0 26px',transform:`scale(${0.6+0.4*sc(f,A('3月'))})`}}>3月</span></Big><div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:C.ink,marginTop:20,opacity:fo(f,A('自動化'),6)}}>AIの研究者そのものを自動化</div></div></Panel><Sfx at={A('3月')} s="pop"/></>;
  case 51:return <><T3 x={960} y={210} size={70} color={C.red} f={f} t={A('人間が入る')} font={SERIF} stroke>ループから、人間が外れる</T3><Sfx at={A('人間が入る')} s="whoosh"/></>;
  case 52:return <><T3 x={960} y={200} size={56} f={f} t={A('あなたの職場')} font={SANS} stroke>企画も作業も検証も、寝ない新人が何千人</T3><Sfx at={A('あなたの職場')} s="pop"/></>;
  case 53:return <><Sfx at={2} s="whoosh"/></>;
  case 54:return <><Dim o={0.2}/><Panel f={f} t={0} title="METRの物差し：AIが自力でやり切れる作業の長さ" src={S_M}><div style={{fontFamily:SANS,fontWeight:800,fontSize:36,color:C.ink,marginTop:30,lineHeight:1.7,textAlign:'left'}}>人間の専門家なら<br/><span style={{color:C.red,fontSize:60}}>何分？　何時間？</span><br/>かかる仕事を、最後まで1人でやれるか</div></Panel><Sfx at={A('何時間')} s="pop"/></>;
  case 55:return <><Dim o={0.2}/><Panel f={f} t={0} title="AIがやり切れる作業の長さ" src={S_M}><Curve f={f} t={4} fast={f>A('最近')}/><div style={{position:'absolute',left:70,top:0,fontFamily:SERIF,fontWeight:900,fontSize:40,color:C.red,textAlign:'left'}}><div style={{opacity:fo(f,A('7か月'),6)}}>約7か月で2倍</div><div style={{opacity:fo(f,A('4か月'),6)}}>→ 最近は約4か月</div></div></Panel><Sfx at={A('7か月')} s="pop"/><Sfx at={A('4か月')} s="pop"/></>;
  case 56:return <><Dim o={0.2}/><Panel f={f} t={0} title="4か月で2倍なら" src={'元データ：'+S_M}><Calc/><Stack f={f} t={6}/></Panel><Sfx at={6+48} s="ding"/></>;
  case 57:return <><Tag at={[0,1.9,0.4]} cv={cv} f={f} t={A('何千体')} bg={C.blue}>寝ない・休まない・何千体でも</Tag><Sfx at={A('何千体')} s="pop"/></>;
  case 58:return <><Tag at={[-2.1,1.9,-0.6]} cv={cv} f={f} t={A('20年')} bg={C.ink} size={32}>人間：育てるのに20年以上</Tag><Tag at={[3.0,2.3,-0.6]} cv={cv} f={f} t={A('コピー')} bg={C.red} size={32}>AI：コピーするだけ</Tag><Sfx at={A('コピー')} s="pop"/></>;
  case 59:return <><Dim o={0.2}/><Panel f={f} t={0} title="Forethoughtの試算：AIが研究を完全に自動化したら" src={S_F}><div style={{fontFamily:SANS,fontWeight:800,fontSize:38,color:C.ink,marginTop:30,textAlign:'left',lineHeight:1.8}}>{['前提①　AIが研究者の仕事を全部こなせる','前提②　計算機の量は増やさない（ソフトだけで加速）','方法　過去の進歩データからモデルで見積もり'].map((l,k)=><div key={k} style={{opacity:fo(f,4+k*14,6)}}>{l}</div>)}</div></Panel><Sfx at={2} s="flip"/></>;
  case 60:return <><Dim o={0.2}/><Panel f={f} t={0} title="ソフトウェアの進歩の速さ（今と比べて）" src={S_F}><div style={{textAlign:'center',marginTop:50}}><Big color={C.red} size={190}><span style={{opacity:fo(f,A('8倍')-24,6)}}>約</span><Cnt f={f} t={A('8倍')-24} to={8} d={24}/><span style={{opacity:fo(f,A('8倍')-24,6)}}>倍</span></Big><div style={{fontFamily:SANS,fontWeight:800,fontSize:32,color:C.sub}}>見積もりの中央値</div></div></Panel><Sfx at={A('8倍')} s="ding"/></>;
  case 61:return <><Dim o={0.2}/><Panel f={f} t={0} title="8倍の速さなら" src={'元データ：'+S_F}><Calc/><BarsH f={f} t={2} max={12} dec={1} items={[{label:'今',v:12,unit:'か月',c:'#9fb3cf',lag:0},{label:'8倍の速さ',v:1.5,unit:'か月',c:C.red,lag:Math.max(12,A('1か月半')-38)}]}/></Panel><Sfx at={A('1か月半')} s="ding"/></>;
  case 62:return <><Dim o={0.2}/><Panel f={f} t={0} title="3年分のAIの進歩が、1年以内に起きる確率" src={S_F}><div style={{opacity:fo(f,A('約6割')-40,6)}}><Gauge f={f} t={A('約6割')-40} v={0.6} label="約6割（見積もり）" c={C.red}/></div></Panel><Sfx at={A('約6割')} s="ding"/></>;
  case 63:return <><T3 x={960} y={210} size={70} f={f} t={A('数か月')} font={SERIF} stroke>人間の1年 → 数か月</T3><Sfx at={A('数か月')} s="pop"/></>;
  case 64:return <><T3 x={960} y={210} size={70} color={C.red} f={f} t={A('ついていける')} font={SERIF} stroke>人間は、ついていけるか</T3><Sfx at={A('ついていける')} s="pop"/></>;
  case 65:return <><Tag at={[-1.2,2.4,-0.4]} cv={cv} f={f} t={A('毎月')} bg={C.org}>評価面談が毎月</Tag><Sfx at={A('毎月')} s="pop"/></>;
  case 66:return <><T3 x={960} y={210} size={64} f={f} t={A('後ろへ')} font={SERIF} stroke>人間の出番は、後ろへ</T3><Sfx at={A('後ろへ')} s="whoosh"/></>;
  case 67:return <><Sfx at={2} s="whoosh"/></>;
  case 68:return <><Tag at={[1.2,1.9,-2.2]} cv={cv} f={f} t={A('計算機')} bg={C.red}>壁①：計算機</Tag><Sfx at={A('計算機')} s="pop"/></>;
  case 69:return <><Dim o={0.2}/><Panel f={f} t={0} title="アムダールの法則（1967年）"><div style={{fontFamily:SANS,fontWeight:800,fontSize:40,color:C.ink,marginTop:60,textAlign:'center',lineHeight:1.6}}>一部だけ速くしても、<br/>全体は<span style={{color:C.red}}>いちばん遅い所</span>で決まる</div></Panel><Sfx at={2} s="flip"/></>;
  case 70:return <><Dim o={0.2}/><Panel f={f} t={0} title="アムダールの法則"><Amdahl f={f} t={10}/></Panel><Sfx at={50} s="pop"/></>;
  case 71:return <><Dim o={0.2}/><Panel f={f} t={0} title="2025年の論文：計算機はボトルネックになるか" src={S_W}><div style={{fontFamily:SANS,fontWeight:800,fontSize:36,color:C.ink,marginTop:40,lineHeight:1.7,textAlign:'left'}}>最先端の実験に頼るほど<br/><span style={{color:C.red,fontSize:48}}>計算機が本当の壁になりうる</span></div></Panel><Sfx at={2} s="flip"/></>;
  case 72:{const t=4;return <><Dim o={0.2}/><Panel f={f} t={0} title="2つのシナリオ"><svg width={800} height={380}><line x1={40} y1={340} x2={780} y2={340} stroke={C.line} strokeWidth={4}/><polyline points={Array.from({length:30},(_,k)=>{const x=k/29;return `${40+x*720},${340-Math.pow(2,x*6)/64*320}`;}).join(' ')} fill="none" stroke={C.red} strokeWidth={8} strokeDasharray="1400" strokeDashoffset={1400*(1-ez((f-t)/40))}/><polyline points={Array.from({length:30},(_,k)=>{const x=k/29;return `${40+x*720},${340-(1-Math.exp(-x*4))*220}`;}).join(' ')} fill="none" stroke={C.blue} strokeWidth={8} strokeDasharray="1400" strokeDashoffset={1400*(1-ez((f-t-20)/40))}/><text x={560} y={40} fontSize={32} fill={C.red} fontFamily={SANS} fontWeight={900}>知能の爆発</text><text x={480} y={270} fontSize={32} fill={C.blue} fontFamily={SANS} fontWeight={900}>急加速して頭打ち</text></svg></Panel><Sfx at={A('急加速')} s="pop"/></>;}
  case 73:return <><Tag at={[-2.0,2.2,0.6]} cv={cv} f={f} t={A('アイデアの壁')} bg={C.red}>壁②：アイデア</Tag><Sfx at={A('アイデアの壁')} s="pop"/></>;
  case 74:return <><Dim o={0.2}/><Panel f={f} t={0} title="同じ成果に必要な研究者の数" src={S_BL}><svg width={800} height={340}><line x1={40} y1={310} x2={780} y2={310} stroke={C.line} strokeWidth={4}/><polyline points={Array.from({length:30},(_,k)=>{const x=k/29;return `${40+x*720},${310-Math.pow(1.9,x*5)/25*280}`;}).join(' ')} fill="none" stroke={C.org} strokeWidth={8} strokeDasharray="1400" strokeDashoffset={1400*(1-ez((f-4)/40))}/><text x={60} y={336} fontSize={24} fill={C.sub} fontFamily={SANS}>昔</text><text x={720} y={336} fontSize={24} fill={C.sub} fontFamily={SANS}>今</text><text x={60} y={60} fontSize={34} fill={C.org} fontFamily={SANS} fontWeight={900} opacity={fo(f,40,6)}>例：半導体の集積度を2倍にするのに必要な研究者</text><text x={60} y={110} fontSize={44} fill={C.red} fontFamily={SERIF} fontWeight={900} opacity={fo(f,52,6)}>1970年代の約18倍</text></svg></Panel><Sfx at={4} s="pop"/></>;
  case 75:return <><Tag at={[-2.0,1.6,0.6]} cv={cv} f={f} t={A('何千人')} bg={C.blue}>人手の壁は、AIが一番越えやすい</Tag><Sfx at={A('何千人')} s="pop"/></>;
  case 76:return <><T3 x={960} y={210} size={64} f={f} t={A('変わらない')} font={SERIF} stroke>どちらの道でも、変わらないこと</T3><Sfx at={A('変わらない')} s="pop"/></>;
  case 77:return <><Dim o={0.2}/><Panel f={f} t={0} title="止まるとしても"><svg width={800} height={360}><line x1={40} y1={330} x2={780} y2={330} stroke={C.line} strokeWidth={4}/><line x1={40} y1={300} x2={780} y2={290} stroke="#9fb3cf" strokeWidth={8}/><text x={600} y={280} fontSize={26} fill={C.sub} fontFamily={SANS} fontWeight={900}>人間</text><polyline points={Array.from({length:30},(_,k)=>{const x=k/29;return `${40+x*720},${330-(1-Math.exp(-x*4))*290}`;}).join(' ')} fill="none" stroke={C.red} strokeWidth={8}/><text x={520} y={50} fontSize={30} fill={C.red} fontFamily={SANS} fontWeight={900}>AI（頭打ちでも上）</text></svg></Panel><Sfx at={A('人間より')} s="pop"/></>;
  case 78:return <><T3 x={960} y={210} size={60} color={C.red} f={f} t={A('どれだけ')} font={SERIF} stroke>壁の手前で、どれだけ進むか</T3><Sfx at={A('どれだけ')} s="pop"/></>;
  case 79:return <><Sfx at={2} s="whoosh"/></>;
  case 80:return <><Tag at={[0,2.2,-1.05]} cv={cv} f={f} t={A('確認')} bg={C.org}>人間の仕事＝レビュー</Tag><Sfx at={A('確認')} s="pop"/></>;
  case 81:return <><Tag at={[0.55,2.0,-1.75]} cv={cv} f={f} t={A('8倍')} bg={C.red}>読む量も8倍</Tag><Sfx at={A('8倍')} s="pop"/></>;
  case 82:return <><Tag at={[0,2.4,-1.05]} cv={cv} f={f} t={A('読む速さ')} bg={C.sub}>読む速さは、そのまま</Tag><Sfx at={A('読む速さ')} s="pop"/></>;
  case 83:return <><Tag at={[0.55,1.6,-1.75]} cv={cv} f={f} t={A('稟議')} bg={C.ink}>日本の会社なら：稟議書</Tag><Sfx at={A('稟議')} s="pop"/></>;
  case 84:return <><Tag at={[0.55,1.6,-1.75]} cv={cv} f={f} t={A('8倍')} bg={C.red}>稟議が8倍</Tag><Sfx at={A('8倍')} s="pop"/></>;
  case 85:return <><Tag at={[0.95,1.3,-1.55]} cv={cv} f={f} t={A('件名と金額')} bg={C.org}>件名と金額だけ見て、ポン</Tag><Sfx at={A('押す')} s="stamp"/></>;
  case 86:return <><Tag at={[0,2.2,-1.05]} cv={cv} f={f} t={A('読む力')} bg={C.sub}>読む力も落ちる</Tag><Sfx at={A('読む力')} s="pop"/></>;
  case 87:return <><Tag at={[0.5,1.3,-1.55]} cv={cv} f={f} t={A('要約を書く')} bg={C.red}>要約も、AIが書く</Tag><Sfx at={A('要約を書く')} s="pop"/></>;
  case 88:return <><Tag at={[0.95,1.3,-1.5]} cv={cv} f={f} t={A('ボタン')} bg={C.grn}>人間の仕事：ボタンを押すだけ</Tag><Sfx at={A('押さなくても')} s="pop"/></>;
  case 89:return <><T3 x={960} y={210} size={70} color={C.red} f={f} t={A('今のところ')} font={SERIF} stroke>今のところは</T3><Sfx at={A('今のところ')} s="pop"/></>;
  case 90:return <><Tag at={[-3.6,1.8,-1.8]} cv={cv} f={f} t={A('目的')} bg={C.grn}>残る仕事：目的を決める</Tag><Sfx at={A('目的')} s="pop"/></>;
  case 91:return <><Tag at={[-3.6,1.3,-1.6]} cv={cv} f={f} t={A('資料')} bg={C.red}>会議資料も、AI</Tag><Sfx at={A('資料')} s="pop"/></>;
  case 92:return <><Tag at={[0.1,2.4,-1.0]} cv={cv} f={f} t={A('あなたも')} bg={C.blue}>あなたも？</Tag><Tag at={[0.1,1.9,-1.0]} cv={cv} f={f} t={A('確認しなくなった')} bg={C.red} size={32}>いつの間にか、確認しなくなった</Tag><Sfx at={A('確認しなくなった')} s="pop"/></>;
  case 93:return <><Sfx at={2} s="whoosh"/></>;
  case 94:return <><Dim o={0.15}/><Quote f={f} t={4} head="2026年6月　アンソロピックの報告書" y={330} h={220}>When AI builds itself</Quote><Sfx at={4} s="flip"/></>;
  case 95:return <><Dim o={0.15}/><Quote f={f} t={0} head="2026年6月　アンソロピックの報告書より" y={420} h={420} size={46}>AIが自分を改良する流れは、多くの組織の準備より<span style={{color:C.red}}>早く来る</span>かもしれない。<br/>それは、人間が<span style={{color:C.red}}>制御を失う危険</span>を高めるかもしれない。</Quote><Sfx at={A('制御')} s="pop"/></>;
  case 96:return <><Tag at={[-2.6,2.4,-1.8]} cv={cv} f={f} t={A('止める')} bg={C.red}>開発を止める仕組み</Tag><Sfx at={A('止める')} s="ding"/></>;
  case 97:return <><Tag at={[-2.6,2.4,-1.8]} cv={cv} f={f} t={A('会社自身')} bg={C.ink}>作る会社自身が「必要」</Tag><Sfx at={A('会社自身')} s="pop"/></>;
  case 98:return <><T3 x={960} y={210} size={64} f={f} t={A('前から')} font={SERIF} stroke>ブレーキを求める声は、前から</T3><Sfx at={A('前から')} s="pop"/></>;
  case 99:return <><Dim o={0.2}/><Panel f={f} t={0} title="2023年3月　公開書簡" src="Future of Life Institute「Pause Giant AI Experiments」"><div style={{fontFamily:SANS,fontWeight:900,fontSize:42,color:C.ink,marginTop:30,textAlign:'center'}}>最先端のAI開発を<span style={{color:C.red}}>6か月止めて</span></div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:100,color:C.ink,textAlign:'center',marginTop:20}}>署名 {Math.round(1000*ez((f-A('千人')+10)/30)).toLocaleString()}人以上</div></Panel><Sfx at={A('署名')} s="pop"/></>;
  case 100:return <><T3 x={960} y={210} size={84} color={C.red} f={f} t={A('止まった')} font={SERIF} stroke>止まった会社：0</T3><Sfx at={A('止まった')} s="pop"/></>;
  case 101:return <><Tag at={[3.0,1.9,-1.6]} cv={cv} f={f} t={A('止まりません')} bg={C.red}>1社が止まっても、他は止まらない</Tag><Sfx at={A('止まりません')} s="pop"/></>;
  case 102:return <><Tag at={[-1.9,1.5,-1.5]} cv={cv} f={f} t={A('判断する材料')} bg={C.red}>判断材料も、AIが用意</Tag><Sfx at={A('判断する材料')} s="pop"/></>;
  case 103:return <><T3 x={960} y={210} size={60} f={f} t={A('本人')} font={SERIF} stroke>止めるべきか、本人に聞いている</T3><Sfx at={A('本人')} s="pop"/></>;
  case 104:return <><T3 x={960} y={210} size={60} color={C.red} f={f} t={A('最後の判断')} font={SERIF} stroke>最後の判断にも、AIの手</T3><Sfx at={A('最後の判断')} s="pop"/></>;
  case 105:return <><Sfx at={2} s="whoosh"/></>;
  case 106:return <><Dim o={0.15}/><Quote f={f} t={A('人類の生き残り')-6} head="1965年　論文の1行目" y={330}>人類の<span style={{color:C.grn}}>生き残り</span>は、<br/>超知能を早く作れるかにかかっている</Quote><Sfx at={A('人類の生き残り')-6} s="flip"/></>;
  case 107:return <><Tel f={f} t={A('1998')} y={170} bg="#8a6a3a">1998年</Tel><Tag at={[0.7,1.4,-1.7]} cv={cv} f={f} t={A('短い文章')} bg={C.ink} size={32}>自分について書いた短い文章</Tag><Sfx at={A('1998')} s="whoosh"/></>;
  case 108:{const t=A('絶滅');return <Hor f={f} t={t}><Quote f={f} t={0} head="1998年　伝えられている言葉"><>人類の<span style={{color:C.grn,textDecoration:f>A('生き残り')+10?'line-through 8px #e0453a':'none'}}>生き残り</span>{f>t?<span style={{color:C.red}}>→絶滅</span>:null}は、<br/>超知能を早く作れるかにかかっている</></Quote></Hor>;}
  case 109:return <><Tag at={[0,2.4,-1.0]} cv={cv} f={f} t={A('晩年')} bg={C.sub}>唱えた本人が、いちばん強い警告</Tag><Sfx at={A('晩年')} s="pop"/></>;
  case 110:return <><T3 x={960} y={210} size={60} f={f} t={A('報告書')} font={SERIF} stroke>議論の場所：論文 → 会社の報告書</T3><Sfx at={A('報告書')} s="pop"/></>;
  case 111:case 112:case 113:case 114:{const cs=[['緑','事実',C.grn,'#e7f6ee'],['黄','目標・予定',C.yel,'#fff6dc'],['灰','わからない','#8a93a6','#eef0f4']];const hi=i-112;return <><Dim o={0.45}/><div style={{position:'absolute',left:140,right:140,top:170,display:'flex',gap:36}}>{cs.map((c,k)=><div key={k} style={{flex:1,height:520,borderRadius:24,background:c[3],border:`6px solid ${c[2]}`,transform:`scale(${hi===k?1.06:hi>=0?0.94:1})`,opacity:(i===111&&f<A('3色')+k*10)?0:(hi>=0&&hi!==k?0.5:1),padding:30,boxShadow:'0 12px 30px rgba(20,33,63,.15)'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:72,color:c[2]}}>{c[0]}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:C.ink,marginTop:14}}>{c[1]}</div>{[['AIがコードの8割以上を書く','AIが自分の訓練を速くした','AIが3.1日分の研究作業'],['2028年3月 研究者を自動化（目標）','止める仕組みづくり（提案）'],['知能の爆発は起きるか','計算機の壁で止まるか','人間が止められるか']][k].map((t,j)=><div key={j} style={{fontFamily:SANS,fontWeight:800,fontSize:28,color:C.ink,textAlign:'left',marginTop:16,opacity:i===111?0:fo(f,hi===k?6+j*8:0,6)}}>・{t}</div>)}</div>)}</div><Sfx at={2} s="pop"/></>;}
  case 115:return <><Dim o={0.3}/><div style={{position:'absolute',left:560,top:150,width:800}}><div style={{background:'#fff',border:`4px solid ${C.line}`,borderRadius:28,padding:'22px 30px',fontFamily:SANS,fontWeight:800,fontSize:44,color:C.ink,opacity:fo(f,2,6),width:'fit-content',marginLeft:'auto'}}>AIがAIを作ってるって、本当？</div></div><Sfx at={2} s="pop"/></>;
  case 116:return <><Dim o={0.3}/><div style={{position:'absolute',left:560,top:150,width:800}}><div style={{background:'#fff',border:`4px solid ${C.line}`,borderRadius:28,padding:'22px 30px',fontFamily:SANS,fontWeight:800,fontSize:44,color:C.ink,width:'fit-content',marginLeft:'auto'}}>AIがAIを作ってるって、本当？</div><div style={{background:C.blue,borderRadius:28,padding:'22px 30px',fontFamily:SANS,fontWeight:800,fontSize:44,color:'#fff',marginTop:24,width:'fit-content',opacity:fo(f,2,6)}}>本当。半分はもう始まっている。問題は、人間の確認が、いつまで追いつくか。</div></div><Sfx at={2} s="ding"/></>;
  case 117:return <><T3 x={960} y={620} size={64} f={f} t={A('まだ何も')} font={SERIF} stroke>最後の発明：まだ空</T3><Sfx at={A('まだ何も')} s="pop"/></>;
  case 118:return <><Tag at={[14.0,2.6,1.0]} cv={cv} f={f} t={A('人間だけ')} bg={C.blue}>人間とAIで、作っている</Tag><Sfx at={A('人間だけ')} s="pop"/></>;
  case 119:return <><Tel f={f} t={2} y={170} bg="#7a4fd6">もしも　2028年</Tel><Sfx at={2} s="whoosh"/></>;
  case 120:return <Hor f={f} t={A('押しても')}><T3 x={960} y={220} size={70} color="#ffdede" f={f} t={A('押しても')} font={SERIF} stroke>押しても、押さなくても</T3></Hor>;
  case 121:return <><Dim o={0.3}/><Cd x={960} y={420} w={600} h={620} f={f} t={2}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:C.sub,textAlign:'left'}}>AI：</div><div style={{fontSize:28,color:C.ink,textAlign:'left',lineHeight:1.5}}>{'ご依頼の資料をまとめました。要点は次のとおりです。まず…'.repeat(3)}</div><div style={{fontSize:28,color:C.ink,textAlign:'left',lineHeight:1.5,opacity:0.25}}>{'さらに、例外として次の条件では…'.repeat(4)}</div></Cd><Sfx at={A('全部')} s="pop"/></>;
  case 122:return <Hor f={f} t={A('次の私')}><></></Hor>;
  case 123:return <><Dim o={0.35}/><Cd x={960} y={400} w={1100} h={300} f={f} t={2}><div style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:C.sub}}>コメントで教えてください</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:60,color:C.ink,marginTop:24}}>AIの仕事の承認、<br/>どこまで任せますか？</div></Cd><Sfx at={2} s="pop"/></>;
  case 124:{const t=A('チャンネル');return <><Dim o={0.35}/><div style={{position:'absolute',left:0,right:0,top:300,display:'flex',justifyContent:'center',gap:40,opacity:fo(f,t,8),transform:`scale(${0.8+0.2*sc(f,t)})`}}><div style={{background:'#e0302a',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:64,padding:'26px 60px',borderRadius:60}}>チャンネル登録</div><div style={{background:'#fff',color:C.ink,border:`5px solid ${C.ink}`,fontFamily:SANS,fontWeight:900,fontSize:64,padding:'20px 50px',borderRadius:60}}>👍 高評価</div></div><div style={{position:'absolute',left:0,right:0,top:520,display:'flex',justifyContent:'center',opacity:fo(f,A('承認ボタン'),6)}}><div style={{background:'#2fae6a',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:48,padding:'16px 50px',borderRadius:20}}>承認ボタンの代わりに</div></div><Sfx at={t} s="pop"/></>;}
  default:return null;}};

export const SceneC:React.FC<{s:any;g0:number}>=({s,g0})=>{const f=useCurrentFrame();const T=Math.ceil(s.dur*30);const A=mkC(s.i,T);const p=PLAN[s.i];const [Comp,,mood0]=WORLDS[p[0]];const cv=camOfC(s.i,f,T);
  const mood=HORROR_C.includes(s.i)?'horror':p[3]==='night'?'dusk':mood0;
  return <AbsoluteFill><K.DStage cam={cv.cam} look={cv.look} fov={cv.fov} mood={mood} tilt={0} area={p[0]==='hall'?24:14}><Comp i={s.i} f={f} g={g0+f} T={T} A={A} mode={p[3]}/></K.DStage><Over i={s.i} f={f} T={T} A={A} cv={cv}/></AbsoluteFill>;};
