// 4本目「超知能は、人類最後の発明になる」ジオラマ版（試作：冒頭〜予言の章）
import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import * as K from './DKit';
import * as Q from './DKit2';
import * as R from './DKit3';
import {C,sc,fo,Sfx,T3,Tel,Cd,Typ,typSfx} from './E3Kit';
import {SERIF,SANS} from './Pilot';
import scenes from './scenes4.json';
import {WORLDS_B,PLAN_B,HORROR_B,OverB,Gear3,CodeBox as CodeBoxB} from './E4B';
const {D}=K;
const cl=(x:number)=>Math.max(0,Math.min(1,x));
const ez=(x:number)=>{const t=cl(x);return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;};
export const mk4=(i:number,T:number)=>{const tx=(scenes as any[]).find(s=>s.i===i).text as string;return (sub:string,off=0)=>T*(Math.max(0,tx.indexOf(sub))/tx.length)+off;};

// ---------- 重ね物 ----------
const numSt:any={fontFamily:SERIF,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #2a2018',paintOrder:'stroke fill',whiteSpace:'nowrap'};
const Fl:React.FC<any>=({at,cv,f,t=0,children,size=120,color='#fff',dy=0})=>{const n=K.proj3(cv.cam,cv.look,cv.fov,at);return f<t?null:<div style={{position:'absolute',left:n[0],top:n[1]+dy,transform:`translate(-50%,-50%) scale(${0.5+0.5*sc(f,t)})`,opacity:fo(f,t,5),...numSt,fontSize:size,color}}>{children}</div>;};
const Tag:React.FC<any>=({at,cv,f,t=0,children,bg=C.ink,color='#fff',size=40,dy=0})=>{const n=K.proj3(cv.cam,cv.look,cv.fov,at);return f<t?null:<div style={{position:'absolute',left:n[0],top:n[1]+dy,transform:`translate(-50%,-50%) scale(${0.7+0.3*sc(f,t)})`,opacity:fo(f,t,5),fontFamily:SANS,fontWeight:900,fontSize:size,color,background:bg,padding:'6px 22px',borderRadius:12,whiteSpace:'nowrap',boxShadow:'0 8px 20px rgba(20,33,63,.25)'}}>{children}</div>;};
const Dim:React.FC<any>=({o=0.35})=><AbsoluteFill style={{background:`rgba(250,246,238,${Math.min(0.75,o+0.3)})`}}/>;
// 論文の紙（引用を載せる）
const Quote:React.FC<any>=({f,t=0,head='1965年の論文より',children,x=960,y=400,w=1240,h=360,hi=0,foot})=>(<Cd x={x} y={y} w={w} h={h} f={f} t={t} bg="#fbf6e8" bc="#c9b48a"><div style={{position:'absolute',top:24,left:44,fontFamily:SANS,fontWeight:800,fontSize:28,color:'#8a6a3a',letterSpacing:3}}>{head}</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:56,lineHeight:1.5,color:C.ink,padding:'40px 50px 0',background:hi?`linear-gradient(transparent 62%, rgba(242,182,50,${0.55*hi}) 62%)`:'none'}}>{children}</div>{foot}</Cd>);
const Stp:React.FC<any>=({f,t,x,y,children,c=C.red,size=64})=>f<t?null:<div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%) rotate(-10deg) scale(${1.6-0.6*cl((f-t)/6)})`,opacity:fo(f,t,4),border:`7px solid ${c}`,borderRadius:16,padding:'6px 26px',fontFamily:SERIF,fontWeight:900,fontSize:size,color:c,background:'rgba(255,255,255,.75)'}}>{children}</div>;
const Slots:React.FC<any>=({f,t=0,n=0,pop=-99})=>(<div style={{position:'absolute',right:60,top:120,opacity:fo(f,t,6),transform:`scale(${0.8+0.2*sc(f,t)})`,transformOrigin:'right top',background:'#fffdf6',border:`4px solid ${C.ink}`,borderRadius:18,padding:'14px 22px',boxShadow:'0 10px 26px rgba(20,33,63,.2)'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:26,color:C.sub,letterSpacing:3,marginBottom:10}}>最後の発明ケース</div><div style={{display:'flex',gap:12}}>{[0,1,2,3].map(k=>{const on=k<n;const s2=on&&k===n-1?sc(f,pop):1;return <div key={k} style={{width:78,height:78,borderRadius:'50%',border:`4px dashed ${on?C.red:C.line}`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SERIF,fontWeight:900,fontSize:30,color:C.red,background:on?'#fff1ef':'transparent',transform:`scale(${on?0.6+0.4*s2:1})`}}>{on?['予言','',' ',''][k]:''}</div>;})}</div></div>);
const Ttl4:React.FC<any>=({f})=>(<AbsoluteFill style={{alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center',marginTop:-80}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:64,color:C.sub,letterSpacing:10,opacity:fo(f,0,10)}}>超知能は、</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:150,color:C.ink,letterSpacing:6,transform:`scale(${0.7+0.3*sc(f,6)})`,opacity:fo(f,6,6)}}>人類<span style={{color:C.red}}>最後の発明</span>になる</div></div></AbsoluteFill>);

// ---------- 小物 ----------
const plate=(t:string,o:any={})=>K.txt(t,{w:384,h:128,size:72,bg:'#22283a',fg:'#fffdf6',...o});
// 展示ケース：台＋ガラス＋名札
const Case:React.FC<any>=({p=[0,0,0],name='',children,empty=false,ghost=false,lit=false})=>(<group position={p}>
  {!ghost&&<><K.B p={[0,0.55,0]} s={[1.3,1.1,1.1]} c="#f7f4ee"/><K.B p={[0,1.12,0]} s={[1.38,0.06,1.18]} c="#d9cdb8"/>
  </>}
  {name&&<K.Pl p={[0,2.62,0.0]} s={[1.2,0.4]} map={plate(name)}/>}
  {ghost&&<K.B p={[0,0.55,0]} s={[1.3,1.1,1.1]} c="#cfe0ff" o={0.35}/>}
  <K.B p={[0,1.75,0]} s={[1.2,1.2,1.0]} c={ghost?'#bcd4ff':empty?'#e8f3ff':'#dff1ff'} o={ghost?0.18:0.28} rough={0.1}/>
  {[[-0.6,-0.5],[0.6,-0.5],[-0.6,0.5],[0.6,0.5]].map((q,k)=><K.B key={k} p={[q[0],1.75,q[1]]} s={[0.04,1.2,0.04]} c={ghost?'#9fbdf0':'#c2b291'}/>)}
  <K.B p={[0,2.37,0]} s={[1.26,0.05,1.06]} c={ghost?'#9fbdf0':'#c2b291'}/>
  {lit&&<K.B p={[0,1.16,0]} s={[1.1,0.02,0.9]} c="#fff3c4"/>}
  <group position={[0,1.15,0]}>{children}</group>
</group>);
const Wheel3:React.FC<any>=({s=1,spin=0})=>(<group scale={s} rotation={[0,0.5,0]}><group position={[0,0.42,0]} rotation={[0,0,spin]}><K.Tor r={0.36} t={0.06} c={D.woodD} rot={[0,0,0]}/>{[0,1,2,3].map(k=><K.B key={k} p={[0,0,0]} s={[0.7,0.05,0.05]} r={[0,0,k*Math.PI/4]} c={D.wood}/>)}<K.Cy r1={0.08} h={0.12} c={D.woodD} r={[Math.PI/2,0,0]}/></group></group>);
const Typewriter:React.FC<any>=({p=[0,0,0],rot=0,s=1,out=0.3,f=0})=>(<group position={p} rotation={[0,rot,0]} scale={s}>
  <K.B p={[0,0.1,0]} s={[0.7,0.2,0.5]} c="#2e3138" rough={0.4}/><K.B p={[0,0.2,0.12]} s={[0.62,0.06,0.28]} r={[-0.25,0,0]} c="#3a3e47"/>
  {Array.from({length:12},(_,k)=><K.Cy key={k} p={[-0.25+(k%6)*0.1,0.25+Math.floor(k/6)*0.03,0.14+Math.floor(k/6)*-0.06]} r1={0.03} h={0.03} c="#f2efe6"/>)}
  <K.Cy p={[0,0.28,-0.16]} r1={0.07} h={0.74} r={[0,0,Math.PI/2]} c="#1e2026"/>
  <K.B p={[0,0.3+out*0.25,-0.18]} s={[0.42,0.1+out*0.5,0.01]} r={[-0.25,0,0]} c="#fffdf6" rad={0}/>
</group>);
const CodeBox:React.FC<any>=({p=[0,0,0],c='#cfe2ef',s=0.32})=>(<group position={p}><K.B p={[0,s/2,0]} s={[s,s,s]} c={c}/><K.B p={[0,s/2,s/2+0.002]} s={[s*0.7,0.03,0.005]} c="#2a63d6" rad={0}/><K.B p={[0.02,s/2-0.06,s/2+0.002]} s={[s*0.5,0.03,0.005]} c="#1f9d61" rad={0}/></group>);
const BOXC=['#cfe2ef','#e3ecd6','#f3e0c8','#e6d8ef'];

// ---------- 舞台 ----------
type W={i:number;f:number;g:number;T:number;A:(s:string,o?:number)=>number};
// 1) AI会社のオフィス
const OFFICE_SHOTS:any={wide:{cam:[7.6,6.4,10.6],look:[0,1.2,-0.6],fov:32},wide2:{cam:[6.2,5.4,9.2],look:[-0.4,1.3,-0.8],fov:32},orb:{cam:[3.0,3.0,6.4],look:[-0.3,1.3,-0.9],fov:34},orb2:{cam:[2.4,2.6,5.6],look:[-0.2,1.3,-0.9],fov:32},two:{cam:[1.8,2.8,5.8],look:[-0.3,1.3,-0.9],fov:32},door:{cam:[-2.6,3.4,6.2],look:[-4.0,1.6,-1.0],fov:32}};
const Office:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{
  const nBox=i===1?Math.floor(cl(f/(T*0.85))*9):i===2?9:0;
  const merge=i===2?ez((f-A('次の'))/40):i>2?1:0;
  const child=i>=2?merge:0;
  const paperIn=i===6?ez(f/(T*0.7)):0;
  return <><K.RoomShell w={13} d={9.5} wallL="#e3ebf2" wallB="#f4f1ea" win={[1.8,5.6]}/>
    <K.Rug p={[-0.4,0,-0.4]} s={[4.4,3.6]} c="#d8e6ee"/>
    <K.OrbStand p={[-1.4,0,-1.0]} f={g}/>
    {Array.from({length:9},(_,k)=>{const col=k%3,row=Math.floor(k/3);const base:[number,number,number]=[0.1+col*0.36,row*0.34,-0.9];const tgt:[number,number,number]=[0.6,1.3,-0.9];const m=merge;return k<nBox&&m<0.98?<group key={k} scale={1-m*0.9}><CodeBox p={[base[0]+(tgt[0]-base[0])*m,base[1]+(tgt[1]-base[1])*m,base[2]]} c={BOXC[k%4]}/></group>:null;})}
    {child>0.05&&<group position={[0.6,0.0,-0.9]}><K.Cy p={[0,0.3,0]} r1={0.22} h={0.6} c="#eef0f2"/><K.Orb p={[0,0.95+Math.sin(g*0.08)*0.03,0]} s={0.35*child} f={g*1.3} c={D.mint} ring={false}/></group>}
    {[0,1,2].map(k=><group key={k}><K.Desk p={[2.6+k*0.0,0,-3.4+k*0.0+k*2.2]} w={1.8} rot={-Math.PI/2}/><K.Mon p={[2.5,0.8,-3.4+k*2.2]} rot={-Math.PI/2} s={1.1} screen={['def train():','loss=…','AI→AI'][k]}/><K.Chair p={[3.4,0,-3.4+k*2.2]} rot={-Math.PI/2}/></group>)}
    <K.Doll p={[3.5,0,1.0]} rot={-1.6} kind="m" coat glasses face={i===3?'surprise':'normal'} sit/>
    <K.Board p={[-1.5,2.25,-4.66]} stand={false} w={3.0} h={0.8} text="AI研究室"/>
    <K.Shelf p={[-5.95,0,-2.2]} w={1.6} h={2.4} n={4} rot={Math.PI/2}/><K.Rack p={[-5.6,0,1.6]} rot={Math.PI/2} f={g}/>
    <K.Clock p={[-6.0,2.7,0.2]} rot={Math.PI/2} s={0.4} wall hour={10.2+g/1800}/><K.Pot p={[5.6,0,-3.8]} s={1.5} sway={g*0.04}/><K.Pot p={[-5.6,0,3.8]} s={1.2}/>
    {i===81&&Array.from({length:Math.floor(cl(f/(T*0.8))*22)+2},(_,k)=><K.B key={'st'+k} p={[1.2+Math.sin(k*1.3)*0.05,k*0.05+0.025,1.6]} s={[0.4,0.04,0.4]} r={[0,k*0.4,0]} c={k%3?'#ffe27a':'#ffd2a0'} rad={0}/>)}
    {i===6&&<group position={[-6+paperIn*5.4,2.6-paperIn*0.6,1.0]} rotation={[0,0,Math.sin(g*0.2)*0.3*(1-paperIn)]}><K.Paper s={0.35} text={'最後の\n発明'} size={70}/></group>}
    <K.Town f={g}/><K.Cloud p={[-4,9,-24]} s={3}/><K.Cloud p={[9+g*0.003,10,-26]} s={2.4}/>
  </>;};
// 2) 1965年の書斎（人物は出さない：空の椅子とコート）
const STUDY_SHOTS:any={wide:{cam:[6.0,5.2,8.4],look:[0,1.0,-0.8],fov:32},wide2:{cam:[4.8,4.4,7.2],look:[-0.2,1.1,-0.8],fov:32},desk:{cam:[1.4,2.3,2.6],look:[0,0.95,-0.8],fov:30},desk2:{cam:[0.9,1.9,1.9],look:[0,0.95,-0.85],fov:28},code:{cam:[-1.0,2.3,2.4],look:[-2.6,0.9,-1.4],fov:30},film:{cam:[3.4,2.4,1.8],look:[2.6,1.0,-1.6],fov:30}};
const Study:React.FC<W&{shot:any;mode:string}>=({i,f,g,T,A})=>{const out=i===5?cl(f/(T*0.8)):0.6;
  return <><K.RoomShell w={12} d={9} wallL="#eadcc6" wallB="#f1e6d2" win={[-1.4,4.4]}/>
    <K.Rug p={[0,0,0]} s={[4.8,3.6]} c="#c9a98a"/>
    <K.Desk p={[0,0,-0.9]} w={2.2}/><Typewriter p={[0,0.8,-0.85]} out={out} f={g}/>
    {[0,1,2,3].map(k=><K.B key={k} p={[0.7,0.81+k*0.012,-0.8]} s={[0.3,0.01,0.4]} r={[0,k*0.07,0]} c="#fffdf6" rad={0}/>)}
    <K.Lamp p={[-0.8,0.8,-1.1]} on={false}/><K.Chair p={[0,0,-0.1]} rot={Math.PI}/>
    <K.Calendar p={[1.4,2.3,-4.48]} s={0.5} wall top={i>=129&&i<=131?'1998年':'1965年'} big="" sub="" c="#8a5f4a"/>
    <K.Shelf p={[-5.45,0,-1.6]} w={1.6} h={2.6} n={5} rot={Math.PI/2}/><K.Shelf p={[-3.2,0,-4.2]} w={1.6} h={2.6} n={5}/>
    <K.Clock p={[-5.5,2.8,1.2]} rot={Math.PI/2} s={0.36} wall hour={21.5}/>
    {/* 暗号機（模型）と空の椅子2つ */}<group position={[-2.6,0,-1.4]}><K.Table p={[0,0,0]} r={0.6}/><K.B p={[0,0.84,0]} s={[0.5,0.18,0.42]} c="#5a4a38"/>{Array.from({length:10},(_,k)=><K.Cy key={k} p={[-0.2+(k%5)*0.1,0.95,-0.05+Math.floor(k/5)*0.1]} r1={0.03} h={0.02} c="#efe6d0"/>)}{[0,1,2].map(k=><K.Cy key={'r'+k} p={[-0.12+k*0.12,0.97,-0.16]} r1={0.05} h={0.05} r={[0,0,Math.PI/2]} c="#b8a07a"/>)}
      <K.Chair p={[-0.6,0,0.6]} rot={0.6}/><K.Chair p={[0.6,0,0.6]} rot={-0.6}/><K.Cy p={[0.3,0.79,0.25]} r1={0.05} h={0.08} c="#fffdf6"/></group>
    {/* 映画のカチンコとフィルム */}<group position={[2.6,0,-1.6]}><K.Table p={[0,0,0]} r={0.55}/><group position={[-0.1,0.95,0]} rotation={[-0.15,0.2,0]}><K.B p={[0,0,0]} s={[0.6,0.4,0.04]} c="#222"/>{[0,1,2,3,4,5].map(k=><K.B key={k} p={[-0.25+k*0.1,0.24,0.0]} s={[0.1,0.08,0.045]} c={k%2?'#222':'#f7f4ee'} rad={0}/>)}<group position={[-0.3,0.29,0]} rotation={[0,0,0.25]}><K.B p={[0.3,0,0]} s={[0.62,0.08,0.045]} c="#f7f4ee"/></group><K.B p={[0,-0.02,0.025]} s={[0.4,0.03,0.005]} c="#f7f4ee" rad={0}/></group><group position={[0.38,0.8,0.15]}><K.Cy r1={0.2} h={0.04} c="#4a4f5a"/>{[0,1,2,3,4].map(k=><K.Cy key={k} p={[Math.cos(k*1.256)*0.11,0.025,Math.sin(k*1.256)*0.11]} r1={0.04} h={0.01} c="#d9d2c4"/>)}</group></group>
    <K.Pot p={[4.6,0,-3.6]} s={1.2} sway={g*0.03}/>
    <K.Town f={g}/><K.Cloud p={[-4,9,-24]} s={3}/>
  </>;};
// 3) 知能の階段（機械が機械を作る）
const STAIR_SHOTS:any={plan:{cam:[1.6,3.6,3.2],look:[0,0.8,-0.2],fov:30},plan2:{cam:[1.0,3.0,2.4],look:[0,0.8,-0.3],fov:28},wide:{cam:[-3.6,4.6,9.4],look:[4.0,2.4,-3.0],fov:40},wide2:{cam:[-5.6,7.6,13.6],look:[5.0,4.6,-4.0],fov:44}};
const Stair:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{
  const steps=i===32?2+Math.floor(cl(f/(T*0.8))*2):i>=33?4+Math.floor(ez((f-A('知能の爆発'))/40)*4):1;
  const pencil=i<=31?Math.sin(g*0.18):0;
  return <><K.BaseBoard w={22} d={14} kind="tile"/>
    <Q.TableRect p={[0,0,0]} w={2.0} d={1.2}/>
    <K.B p={[0,0.79,0]} s={[1.6,0.012,1.0]} c="#2f5d9a" rad={0}/>
    {[0,1,2,3,4].map(k=><K.B key={k} p={[-0.6+k*0.3,0.80,0]} s={[0.01,0.005,0.9]} c="#8fb3e6" rad={0}/>)}
    <K.Tor p={[i>=31?0.25:-0.2,0.805,0]} r={i>=31?0.34:0.2} t={0.012} c="#e8f0ff" rot={[Math.PI/2,0,0]}/>
    {i<=31&&<group position={[0.1+pencil*0.25,0.95,0.15]} rotation={[0.3,0,0.4]}><K.Cy r1={0.02} h={0.4} c="#f2b632"/></group>}
    {i>=31&&<K.Orb p={[-0.55,1.15,-0.1]} s={0.22} f={g} ring={false}/>}
    {/* 階段：上へ行くほど大きな球 */}
    <group position={[2.6,0,-2.6]} rotation={[0,-0.5,0]}>{Array.from({length:8},(_,k)=>{const on=k<steps;return <group key={k}><K.B p={[k*0.9,0.25+k*0.5,0]} s={[0.9,0.5+k*1.0,1.8]} c={on?['#dfe9fb','#e3f0e6','#fbefd6','#f6e0dc','#e6def3','#dfe9fb','#f6e0dc','#fbe3d6'][k]:'#f4f6f9'} o={on?1:0.2}/>{on&&<K.Orb p={[k*0.9,0.5+k*1.0+0.3*(1+k*0.4),0]} s={0.3*(1+k*0.4)} f={g+k*10} ring={false} c={k>=5?D.red:D.ai}/>}</group>;})}</group>
    {i>=33&&f>A('知能の爆発')+30&&<Q.Boom p={[8.2,9.8,-6.4]} s={0.8} t={cl((f-A('知能の爆発')-30)/30)}/>}
    <K.Town f={g}/><K.Cloud p={[-4,9,-24]} s={3}/><K.Cloud p={[9,11,-26]} s={2.4}/>
  </>;};
// 4) 発明の博物館
const CN=['火','車輪','印刷','電気','コンピューター'];
const X_EVEN=[0,2.6,5.2,7.8,10.4];const X_TIME=[-6.0,3.0,8.4,11.2,12.6];
const MUSEUM_SHOTS:any={wide:{cam:[5.2,6.6,13.6],look:[6.2,1.4,-0.4],fov:40},wide2:{cam:[9.6,5.0,11.8],look:[8.6,1.4,-0.6],fov:38},c0:{cam:[0.5,2.2,5.4],look:[0,1.75,0],fov:32},c1:{cam:[3.1,2.2,5.4],look:[2.6,1.75,0],fov:32},c2:{cam:[5.7,2.2,5.4],look:[5.2,1.75,0],fov:32},c3:{cam:[8.3,2.2,5.4],look:[7.8,1.75,0],fov:32},c4:{cam:[10.9,2.2,5.4],look:[10.4,1.75,0],fov:32},last:{cam:[13.2,2.8,6.2],look:[14.6,1.8,0],fov:34},last2:{cam:[14.0,2.5,5.2],look:[14.6,1.9,0],fov:32},
  pan0:{cam:[0.4,3.4,6.6],look:[1.0,1.4,0],fov:34},pan1:{cam:[10.2,3.4,6.6],look:[10.0,1.4,0],fov:34},
  time:{cam:[3.4,6.4,12.0],look:[3.6,1.0,-0.2],fov:42},time2:{cam:[3.6,8.6,14.6],look:[3.6,1.0,-0.4],fov:44},near:{cam:[13.6,3.4,7.2],look:[13.2,1.6,0],fov:36},title:{cam:[6.4,4.4,13.2],look:[7.2,2.0,-0.4],fov:40}};
export const Museum:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{
  const tm=i===17?ez((f-10)/50):i>=18&&i<=22?1:0;const xs=X_EVEN.map((x,k)=>x+(X_TIME[k]-x)*tm);
  const ghost=i===22?ez((f-A('次の'))/30):0;
  const prophecy=i===38?ez((f-A('ケースに'))/(A('予言。')-A('ケースに')+10)):i>38?1:0;
  const countV=i>=38&&prophecy>0.95?1:0;
  const lit=(k:number)=>(i===11&&k===0)||(i===12&&k===1)||(i===13&&k===2)||(i===14&&k===3)||(i===15&&k===4)||(i===137&&(k===0||k===3));
  const nIn=i<38?0:i<62?1:i<104?2:i<140?3:4;const dropT=[38,62,104,140].includes(i)?ez((f-A('ケースに'))/(Math.max(20,T*0.55))):1;
  const walk=(k:number)=>(((g*0.018+k*5.3)%22)+22)%22-5;
  return <><group position={[6,0,0]}><K.BaseBoard w={32} d={10} kind="tile"/></group>
    <K.B p={[6,0.0,0]} s={[30,0.04,9]} c="#efe9de" rad={0}/>
    <K.B p={[6,2.2,-4.6]} s={[30,4.4,0.3]} c="#f4efe6"/>
    {![11,12,13,14,15,137].includes(i)&&<K.Pl p={[6,3.6,-4.44]} s={[7.2,0.9]} map={K.txt('人類の発明 展',{w:1024,h:128,size:96,bg:'#fffdf6',fg:'#22283a'})}/>}
    {[-2,3.9,9.1].map((x,k)=><K.Pl key={k} p={[x,2.0,-4.42]} s={[2.2,1.0]} map={K.txt(['石器の時代','古代','近代'][k],{w:512,h:232,size:80,bg:['#e8d9c0','#d9e4ee','#e6dccb','#dfe8d8'][k],fg:'#5a4a38'})}/>)}
    {xs.map((x,k)=><Case key={k} p={[x,0,0]} name={CN[k]} lit={lit(k)}>
      {k===0&&<Q.Fire p={[0,0,0]} s={0.55} f={g}/>}
      {k===1&&<Wheel3 s={0.9} spin={lit(1)?g*0.02:0}/>}
      {k===2&&<group><K.B p={[-0.15,0.1,0]} s={[0.45,0.2,0.6]} c="#8a5f4a"/><K.B p={[-0.15,0.21,0]} s={[0.4,0.02,0.55]} c="#fffdf6"/><group position={[0.3,0,0.1]}><K.Stamp s={0.6}/></group></group>}
      {k===3&&<K.Bulb p={[0,0.25,0]} s={0.7} on={lit(3)}/>}
      {k===4&&<R.OldComputer p={[0,0,0]} s={0.42} f={g}/>}
    </Case>)}
    {tm>0.05&&i<=21&&[[0,1,'数十万年'],[1,2,'数千年'],[2,3,'数百年'],[3,4,'数十年']].map((q:any,k)=>{const a=xs[q[0]]+0.7,b=xs[q[1]]-0.7;return b>a?<K.B key={k} p={[(a+b)/2,0.03,1.2]} s={[b-a,0.02,0.18]} c={['#e0453a','#e07b00','#f2b632','#1f9d61'][k]} rad={0}/>:null;})}
    {i===22&&<group position={[xs[4]+1.5,0,0]} scale={0.2+0.8*ghost}><Case ghost/></group>}
    <group position={[14.4+tm*3.2,0,0]}><Case name="最後の発明" empty>{[0,1,2,3].map(k=>{if(k>=nIn)return null;const dp=k===nIn-1?dropT:1;const pos:[number,number,number]=[[-0.28,0,-0.18],[0.28,0,-0.18],[-0.28,0,0.22],[0.28,0,0.22]][k] as any;return <group key={k} position={[pos[0],pos[1]+2.2*(1-dp),pos[2]]}>{k===0&&<group rotation={[-0.35,0,0]}><K.Paper s={0.2} text={'予言\n1965'} size={70}/></group>}{k===1&&<CodeBoxB s={0.26}/>}{k===2&&<Gear3 p={[0,0.26,0]} s={0.5} spin={g*0.03}/>}{k===3&&<R.EStop s={0.32} cover={0}/>}</group>;})}</Case>{i===138&&<group position={[0,0.7,0.62]}><R.EStop s={0.35} cover={0}/></group>}</group>
    {i===151&&<group position={[13.4,0,1.2]}><K.Doll p={[0,0,0]} rot={0.6} kind="m" body="#8cb4d9" armR={1.0}/><K.Orb p={[1.2,1.2,0.2]} s={0.3} f={g} ring={false}/></group>}
    {![11,12,13,14,15,22,23,24,38,62,104,121,122,138,140,149,150].includes(i)&&[0,1,2,3].map(k=><K.Doll key={k} p={[walk(k),0,2.6+(k%2)*0.7]} rot={Math.PI/2} kind={['w','m','kid','old'][k]} body={['#f2a3b3','#8cb4d9','#f5dca0','#cfe2b4'][k]} step={g*0.25+k} s={0.9}/>)}
    {[-3,3,9,15].map((x,k)=><K.Bench key={k} p={[x+1.3,0,3.4]} s={0.9}/>)}
    <K.Pot p={[-3.6,0,-3.8]} s={1.3} sway={g*0.03}/><K.Pot p={[20.5,0,-3.8]} s={1.3}/>
  </>;};
// 5) 家（あなた）
const HOME_SHOTS:any={sofa:{cam:[2.4,2.6,4.8],look:[0,1.1,-0.4],fov:32},wide:{cam:[5.4,4.6,8.0],look:[0,1.0,-0.6],fov:32}};
const Home:React.FC<W&{shot:any}>=({i,f,g})=>(<><K.RoomShell w={11} d={8} wallL="#f3e3d8" wallB="#eef2e4" win={[-1.0,4.2]}/>
  <K.Rug p={[0,0,0]} s={[4,3]} c="#e7c8b8"/><K.Sofa p={[0,0,-1.2]} c="#8cb4d9"/>
  <K.Doll p={[0.1,0,-1.0]} kind="w" body="#f5dca0" sit face={i===153?'surprise':'normal'} armR={0.9}/><K.Phone p={[0.3,0.72,-0.5]} s={0.32} screen="AI" rx={-1.1}/>
  <K.Table p={[0,0,0.6]} r={0.5}/><K.TV p={[0,0,2.6]} rot={Math.PI} screen=""/><K.Lamp p={[-1.6,0,-1.6]} s={1.6} on={false}/><K.Pot p={[2.6,0,-2.6]} s={1.2} sway={g*0.04}/>
  <K.Town f={g}/><K.Cloud p={[-4,9,-24]} s={3}/>
</>);

const WORLDS:any={office:[Office,OFFICE_SHOTS,'day'],study:[Study,STUDY_SHOTS,'day'],stair:[Stair,STAIR_SHOTS,'day'],museum:[Museum,MUSEUM_SHOTS,'day'],home:[Home,HOME_SHOTS,'day']};
const PLAN:any={1:['office','wide','wide2'],2:['office','orb','orb2'],3:['office','two','orb2'],4:['office','wide2','wide'],5:['study','wide','desk'],6:['office','door','wide2'],7:['home','wide','sofa'],8:['museum','title','title'],
  9:['museum','wide','wide2'],10:['museum','pan0','pan1'],11:['museum','c0','c0'],12:['museum','c1','c1'],13:['museum','c2','c2'],14:['museum','c3','c3'],15:['museum','c4','c4'],16:['museum','wide2','wide'],
  17:['museum','wide','time'],18:['museum','time','time'],19:['museum','time','time'],20:['museum','time','time2'],21:['museum','time2','time2'],22:['museum','near','near'],23:['museum','last','last2'],24:['museum','last2','last'],
  25:['study','wide','wide2'],26:['study','code','code'],27:['study','film','film'],28:['study','desk','desk2'],29:['study','desk2','desk2'],30:['stair','plan','plan2'],31:['stair','plan2','plan'],32:['stair','wide','wide'],33:['stair','wide','wide2'],34:['study','desk2','desk'],
  35:['museum','wide2','wide'],36:['study','desk','desk2'],37:['study','wide2','wide2'],38:['museum','last','last2']};
Object.assign(WORLDS,WORLDS_B);Object.assign(PLAN,PLAN_B);
const HORROR:number[]=[...HORROR_B];
export const camOf=(i:number,f:number,T:number)=>{const p=PLAN[i];const S=WORLDS[p[0]][1];const a=S[p[1]],b=S[p[2]];const t=ez(f/T);return {cam:K.camMix(a.cam,b.cam,t),look:K.camMix(a.look,b.look,t),fov:a.fov+(b.fov-a.fov)*t};};

// ---------- 場面ごとの重ね物 ----------
const Over:React.FC<any>=({i,f,T,A,cv})=>{if(i>=39)return <OverB i={i} f={f} T={T} A={A} cv={cv}/>;switch(i){
  case 1:return <><Fl at={[-3.2,2.4,-0.6]} cv={cv} f={f} t={A('8割')} size={150}>8割<span style={{fontSize:70}}>以上</span></Fl><Tag at={[0.5,1.6,-0.9]} cv={cv} f={f} t={A('AIが')} bg={C.blue}>AIが書いたプログラム</Tag><Sfx at={A('8割')} s="pop"/>{typSfx('プログラムの',A('プログラム'),0.6,1).map((t,k)=><Sfx key={k} at={t} s="type" v={0.35}/>)}</>;
  case 2:return <><Tag at={[0.6,1.9,-0.9]} cv={cv} f={f} t={A('次の')+30} bg={C.grn}>次のAI</Tag><Sfx at={A('次の')+30} s="ding"/></>;
  case 3:return <><Tag at={[-1.4,2.6,-1.0]} cv={cv} f={f} t={A('自分の')} bg={C.blue}>親</Tag><Tag at={[0.6,1.8,-0.9]} cv={cv} f={f} t={A('子ども')} bg={C.grn}>子</Tag><Sfx at={A('子ども')} s="pop"/></>;
  case 4:{const t=A('2026');return <><Dim o={0.25}/><Cd x={960} y={400} w={1200} h={380} f={f} t={t-6}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:C.sub,letterSpacing:3}}>2026年6月　アンソロピック（AI企業）</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:72,color:C.ink,marginTop:18}}>When AI builds itself</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:40,color:C.sub,marginTop:10}}>（AIが、自分を作るとき）</div></Cd><Stp f={f} t={A('数字')} x={1440} y={520}>実話</Stp><Sfx at={t-6} s="flip"/><Sfx at={A('数字')} s="stamp"/></>;}
  case 5:return <><Tel f={f} t={2} y={170} bg="#8a6a3a">1965年</Tel><Quote f={f} t={A('最初の')} x={1150} y={430} w={1100} h={300} head="ある数学者の予言">最初の超知能は、<br/>人類が作る<span style={{color:C.red}}>最後の発明</span>になる</Quote><Sfx at={2} s="whoosh"/>{typSfx('ああああああ',4,0.25,1).map((t,k)=><Sfx key={k} at={t} s="type" v={0.4}/>)}<Sfx at={A('最初の')} s="flip"/></>;
  case 6:return <><Tag at={[-1.0,3.2,1.0]} cv={cv} f={f} t={A('どこまで')} bg={C.org}>予言は、当たり始めている？</Tag><Sfx at={A('どこまで')} s="pop"/></>;
  case 7:return <><Fl at={[0.1,2.5,-1.0]} cv={cv} f={f} t={A('最後に')} size={130} color="#ffe9a8">？</Fl><Tag at={[0.9,1.9,-0.3]} cv={cv} f={f} t={A('あなたが')} bg={C.blue}>あなた</Tag><Tag at={[0.1,3.4,-1.0]} cv={cv} f={f} t={A('自分の頭だけ')} bg={C.ink}>自分の頭だけで、最後に作ったのは？</Tag><Sfx at={A('あなたが')} s="pop"/><Sfx at={A('最後に')} s="ding"/></>;
  case 8:return <><Dim o={0.5}/><Ttl4 f={f}/><Sfx at={4} s="whoosh"/></>;
  case 9:return <><Tel f={f} t={4} y={170} bg={C.ink}>発明の博物館</Tel><Sfx at={4} s="whoosh"/></>;
  case 10:return <><Tag at={[0,3.0,0]} cv={cv} f={f} t={A('古い順')} bg={C.sub} size={34}>古い</Tag><Tag at={[10.4,3.0,0]} cv={cv} f={f} t={A('並んで')} bg={C.blue} size={34}>新しい</Tag></>;
  case 11:case 12:case 13:case 14:case 15:return <Sfx at={2} s="pop"/>;
  case 16:return <>{X_EVEN.map((x,k)=><Fl key={k} at={[x,3.0,0]} cv={cv} f={f} t={A('人間の頭')+k*4} size={70} color="#ffe9a8">💡</Fl>)}<Tag at={[5.2,3.9,0]} cv={cv} f={f} t={A('人間の頭')} bg={C.ink}>ぜんぶ、人間の頭から</Tag><Sfx at={A('人間の頭')} s="ding"/></>;
  case 17:return <><Tag at={[3.0,3.3,0]} cv={cv} f={f} t={A('すき間')} bg={C.red}>すき間に注目</Tag><Sfx at={A('すき間')} s="whoosh"/></>;
  case 18:return <><Fl at={[-1.5,1.2,1.2]} cv={cv} f={f} t={A('数十万年')} size={84} color="#ffdede">数十万年</Fl><Sfx at={A('数十万年')} s="pop"/></>;
  case 19:return <><Fl at={[5.7,1.2,1.2]} cv={cv} f={f} t={A('数千年')} size={76} color="#ffe2b8">数千年</Fl><Sfx at={A('数千年')} s="pop"/></>;
  case 20:return <><Fl at={[9.8,1.6,1.2]} cv={cv} f={f} t={A('数百年')} size={60} color="#fff0b8">数百年</Fl><Fl at={[11.9,0.6,1.6]} cv={cv} f={f} t={A('数十年')} size={52} color="#d7f2e1">数十年</Fl><Sfx at={A('数百年')} s="pop"/><Sfx at={A('数十年')} s="pop"/></>;
  case 21:return <><Tag at={[3.6,3.6,0]} cv={cv} f={f} t={A('どんどん')} bg={C.red} size={46}>間隔が、どんどん縮む</Tag><Sfx at={A('どんどん')} s="whoosh"/></>;
  case 22:return <><Tag at={[14.1,3.2,0]} cv={cv} f={f} t={A('すぐ隣')} bg={C.blue}>次の発明</Tag><Sfx at={A('次の')} s="whoosh"/><Sfx at={A('すぐ隣')} s="pop"/></>;
  case 23:return <><Tag at={[14.6,3.3,0]} cv={cv} f={f} t={A('空っぽ')} bg={C.red} size={46}>最後の発明（空）</Tag><Sfx at={A('空っぽ')} s="ding"/></>;
  case 24:return <><Slots f={f} t={A('中身')} n={0}/><Tag at={[14.6,3.3,0]} cv={cv} f={f} t={A('章が')} bg={C.ink} size={34}>章ごとに1つずつ</Tag><Sfx at={A('中身')} s="pop"/></>;
  case 25:return <><Tel f={f} t={2} y={170} bg="#8a6a3a">1965年　イギリス</Tel><Tag at={[0,1.5,-0.85]} cv={cv} f={f} t={A('論文')} bg={C.ink}>短い論文</Tag><Tag at={[0,2.5,-0.1]} cv={cv} f={f} t={A('アーヴィング')} bg={C.blue} size={34}>数学者　I・J・グッド</Tag><Sfx at={2} s="whoosh"/><Sfx at={A('論文')} s="pop"/></>;
  case 26:return <><Tag at={[-2.6,1.6,-1.4]} cv={cv} f={f} t={A('暗号')} bg={C.ink}>暗号を破る</Tag><Tag at={[-2.6,2.3,-1.4]} cv={cv} f={f} t={A('チューリング')} bg={C.blue} size={34}>チューリングと同じ職場</Tag><Sfx at={A('チューリング')} s="pop"/><Sfx at={A('暗号')} s="pop"/></>;
  case 27:return <><Tag at={[2.6,1.7,-1.6]} cv={cv} f={f} t={A('2001')} bg={C.ink} size={36}>映画「2001年宇宙の旅」</Tag><Tag at={[2.6,1.1,-1.0]} cv={cv} f={f} t={A('監修')} bg={C.blue} size={34}>AIの相談役</Tag><Sfx at={A('2001')} s="pop"/></>;
  case 28:return <><Quote f={f} t={6} x={960} y={420} head="1965年　I・J・グッドの論文">最初の<span style={{color:C.red}}>超知能</span>機械についての考察</Quote><Sfx at={6} s="flip"/></>;
  case 29:{const t=A('超知能');return <><Quote f={f} t={0} x={960} y={420} hi={cl((f-t)/14)}>人間より、あらゆる知的な仕事で<br/>上をいく機械を<span style={{color:C.red}}>「超知能」</span>と呼ぶ</Quote><Sfx at={t} s="ding"/></>;}
  case 30:return <><Tag at={[0,1.3,0]} cv={cv} f={f} t={A('設計')} bg={C.ink}>機械の設計も、知的な仕事</Tag><Sfx at={A('設計')} s="pop"/></>;
  case 31:return <><Tag at={[-0.55,1.6,-0.1]} cv={cv} f={f} t={A('超知能')} bg={C.blue} size={34}>超知能</Tag><Tag at={[0.25,1.05,0]} cv={cv} f={f} t={A('もっと良い')} bg={C.grn} size={34}>自分より良い機械</Tag><Sfx at={A('もっと良い')} s="pop"/></>;
  case 32:return <><Tag at={[3.8,3.6,-2.8]} cv={cv} f={f} t={A('さらに')} bg={C.grn}>さらに良い機械</Tag><Sfx at={A('さらに')} s="pop"/></>;
  case 33:{const t=A('知能の爆発');return <><T3 x={960} y={210} size={110} color={C.red} f={f} t={t} font={SERIF} stroke>知能の爆発</T3><Sfx at={t} s="whoosh"/><Sfx at={t+30} s="pop"/></>;}
  case 34:{const t=A('最初の');return <><Quote f={f} t={t-6} x={960} y={400} hi={cl((f-A('最後の'))/14)}>最初の超知能は、人類が作る必要のある、<br/><span style={{color:C.red}}>最後の発明</span>である</Quote><Sfx at={t-6} s="flip"/><Sfx at={A('最後の')} s="ding"/></>;}
  case 35:return <><Tag at={[8.6,3.4,0]} cv={cv} f={f} t={A('夢')} bg={C.grn} size={44}>夢のある話</Tag><Sfx at={A('夢')} s="ding"/></>;
  case 36:{const t=A('ただし');return <><Quote f={f} t={0} x={960} y={330}>最初の超知能は、人類が作る必要のある、<br/>最後の発明である</Quote><Cd x={1020} y={640} w={1060} h={200} f={f} t={t} bg="#fff1ef" bc={C.red}><div style={{fontFamily:SERIF,fontWeight:900,fontSize:50,color:C.red,lineHeight:1.45}}>ただし、その機械が、おとなしく<br/>人間の言うことを聞くなら。</div></Cd><Tag at={[0,2.8,-0.8]} cv={cv} f={f} t={t} bg={C.red} size={48}>ただし</Tag><Sfx at={t} s="pop"/></>;}
  case 37:{const t=A('家電');return <><Dim o={0.3}/><Cd x={620} y={430} w={520} h={560} f={f} t={t-4} bg="#eef3f8"><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:C.ink}}>家電の説明書</div><div style={{width:300,height:300,marginTop:20,background:'repeating-linear-gradient(#fff 0 10px,#d7dfec 10px 12px)',border:`4px solid ${C.line}`,borderRadius:8}}/><div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:C.sub,marginTop:14}}>注意書き：たくさん</div></Cd><Cd x={1300} y={430} w={520} h={560} f={f} t={2} bg="#fbf6e8" bc="#c9b48a"><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:C.ink}}>1965年の論文</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:40,color:C.red,marginTop:40,lineHeight:1.5}}>「ただし、<br/>言うことを<br/>聞くなら」</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:C.sub,marginTop:24}}>60年前から注意書き</div></Cd><Sfx at={2} s="flip"/><Sfx at={t-4} s="flip"/><Stp f={f} t={A('丁寧')} x={1300} y={700} c={C.grn} size={52}>こっちが丁寧</Stp><Sfx at={A('丁寧')} s="stamp"/></>;}
  case 38:{const t=A('予言。');return <><Tag at={[14.6,3.3,0]} cv={cv} f={f} t={t} bg={C.ink} size={44} dy={-60}>1つめ：予言</Tag><Sfx at={A('ケースに')} s="whoosh"/><Slots f={f} t={0} n={f>t?1:0} pop={t}/><Sfx at={t} s="ding"/></>;}
  default:return null;}};

export const SceneW4:React.FC<{s:any;g0:number}>=({s,g0})=>{const f=useCurrentFrame();const T=Math.ceil(s.dur*30);const A=mk4(s.i,T);const p=PLAN[s.i];const [Comp,,mood0]=WORLDS[p[0]];const cv=camOf(s.i,f,T);
  const mood=HORROR.includes(s.i)?'horror':mood0;
  return <AbsoluteFill><K.DStage cam={cv.cam} look={cv.look} fov={cv.fov} mood={mood} tilt={0} area={p[0]==='museum'?24:14}><Comp i={s.i} f={f} g={g0+f} T={T} A={A} shot={cv} mode=""/></K.DStage><Over i={s.i} f={f} T={T} A={A} cv={cv}/></AbsoluteFill>;};
