// 5本目「もしもAIが人類を裁いたら？」専用の舞台と場面（全101文）
import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import * as K from './DKit';
import * as Q from './DKit2';
import * as R from './DKit3';
import {C,sc,fo,Sfx,T3 as T3b,Tel,Cd} from './E3Kit';
const T3:React.FC<any>=(p)=><T3b color="#fff" {...p}/>;
import {SERIF,SANS} from './Pilot';
import {Panel,Cnt,Big,BarsH,Gauge,Quote,Hor,Dim,FlatPaper,Campfire} from './E4C';
import {World5,cam5} from './E5W';
import scenes from './scenes5.json';
const {D}=K;
const cl=(x:number)=>Math.max(0,Math.min(1,x));
const ez=(x:number)=>{const t=cl(x);return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;};
const mkA=(i:number,T:number)=>{const tx=(scenes as any[]).find(s=>s.i===i).text as string;return (sub:string,off=0)=>{const k=tx.indexOf(sub);return T*(Math.max(0,k)/tx.length)+off;};};
type W={i:number;f:number;g:number;T:number;A:(s:string,o?:number)=>number;mode:string};

// ================= 部品 =================
// 正義の女神像（目隠し：blind 0〜1）
export const Justice:React.FC<any>=({p=[0,0,0],s=1,blind=1,fool=0,rot=0})=>(<group position={p} rotation={[0,rot,0]} scale={s}>
  <K.B p={[0,0.4,0]} s={[1.1,0.8,1.1]} c="#e9e3d6"/><K.B p={[0,0.84,0]} s={[1.2,0.08,1.2]} c="#d8d0bf"/>
  <K.Cone p={[0,1.75,0]} r={0.5} h={1.8} c="#f1ece2"/><K.Cy p={[0,2.75,0]} r1={0.2} r2={0.28} h={0.5} c="#f1ece2"/>
  <K.Sp p={[0,3.2,0]} r={0.24} c="#f3eee4"/><K.Sp p={[0,3.3,-0.05]} r={0.25} c="#c9b88e"/>
  {blind>0&&<group position={[0,3.22,0]} scale={[1,1,1]}><K.Tor r={0.25} t={0.045} c="#b0342c" rot={[Math.PI/2,0,0]}/><K.B p={[0,0,0.255]} s={[0.36*blind,0.11,0.02]} c="#b0342c"/></group>}
  <K.Cy p={[-0.38,2.75,0.15]} r1={0.07} h={0.7} r={[0.5,0,0.9]} c="#f1ece2"/><K.Cy p={[0.4,2.5,0.12]} r1={0.07} h={0.6} r={[0.3,0,-0.4]} c="#f1ece2"/>
  <group position={[-0.75,3.05,0.3]}><K.Cy r1={0.025} h={0.5} c={D.gold}/><K.B p={[0,0.25,0]} s={[0.9,0.03,0.03]} c={D.gold}/>{[-0.42,0.42].map(x=><K.Cy key={x} p={[x,-0.05,0]} r1={0.13} r2={0.09} h={0.04} c={D.gold}/>)}</group>
  <K.B p={[0.55,2.6,0.25]} s={[0.05,1.1,0.08]} c="#cfd6de" metal={0.6} rough={0.3}/><K.B p={[0.55,2.05,0.25]} s={[0.22,0.05,0.08]} c={D.gold}/>
  {fool>0&&<group position={[-1.0,0,0.45]}><K.B p={[0,0.7,0]} s={[0.6,1.4,0.6]} c="#7d4fb0"/><K.Doll p={[0,1.4,0]} rot={0.9} kind="m" body="#e0453a" s={1.15} armL={1.4*fool}/><K.Cone p={[-0.12,3.26,0]} r={0.14} h={0.4} c="#f2b632" rot={[0,0,0.6]}/><K.Cone p={[0.12,3.26,0]} r={0.14} h={0.4} c="#2a63d6" rot={[0,0,-0.6]}/></group>}
</group>);
// ガベル：台座の上に横たわり、叩くときは頭だけが台座に下りる（hit 0=持ち上げ 1=打撃）
const Gavel5:React.FC<any>=({p=[0,0,0],hit=0})=>(<group position={p}>
  <K.Cy p={[0,0.03,0]} r1={0.16} h={0.06} c="#6b4630"/>
  <group position={[0.42,0.11,0]} rotation={[0,0,-0.35*(1-hit)]}>
    <K.Cy p={[-0.22,0,0]} r1={0.022} h={0.44} c="#b07a4f" r={[0,0,Math.PI/2]}/>
    <K.Cy p={[-0.44,0,0]} r1={0.065} h={0.24} c="#6b4630" r={[Math.PI/2,0,0]}/>
  </group></group>);
// 法廷
const Courtroom:React.FC<any>=({g,mode='',f=0,T=1})=>{const ai=['ai','china2'].includes(mode);
  return <group>
  <K.B p={[0,-0.05,0]} s={[16,0.1,13]} c="#a77a55" map={K.woodTex('#a77a55','#8a6040',8,6)} rad={0}/>
  <K.B p={[0,4.5,-6.05]} s={[16.6,9,0.2]} c="#d9c3a5" rad={0}/><K.B p={[0,1.0,-5.88]} s={[16,2.0,0.06]} c="#8a5f40" rad={0}/>
  {[-1,1].map(k=><K.B key={k} p={[k*8,4.5,0]} s={[0.2,9,13]} c="#d9c3a5" rad={0}/>)}
  <K.Cy p={[0,4.2,-5.88]} r1={0.7} h={0.06} r={[Math.PI/2,0,0]} c="#c9a54a"/>
  {[-5,5].map(x=><group key={x}><K.B p={[x,2.8,-5.86]} s={[0.4,5.6,0.2]} c="#efe4d2"/></group>)}
  {/* 裁判官席 */}
  <K.B p={[0,0.25,-4.2]} s={[5,0.5,2.2]} c="#7a5038"/>
  <group position={[0,0.5,-3.4]}><Q.JudgeBench sign="" s={1.1}/></group>
  {(mode==='ai')?<group><K.Orb p={[0,2.75,-4.2]} s={0.55} f={g} ring={false} c={mode==='ai'?D.ai:D.ai}/></group>:mode==='emptyjudge'?null:<><K.B p={[0,0.8,-4.4]} s={[2.2,1.6,1.2]} c="#7a5038"/><group position={[0,1.6,-4.2]}><K.Chair p={[0,0,0]}/><K.Doll p={[0,0,0.05]} kind="old" body="#22283a" hair="#ddd" sit s={1.05} armR={mode==='gavel'?0.9:0} face={mode==='hungry2'?'sad':'normal'}/></group></>}
  <Gavel5 p={[0.9,2.22,-3.45]} hit={mode==='gavel'?Math.max(0,Math.sin(cl((f-6)/14)*Math.PI)):0}/>
  {mode==='laptop'&&<K.Laptop p={[-0.9,2.25,-3.3]} rot={0.3} s={0.9} screen="ChatGPT"/>}{mode==='fake'&&<group>{Array.from({length:6},(_,k)=><FlatPaper key={k} p={[-3.9+(k%3)*0.55,0.82,1.4+Math.floor(k/3)*0.5]} ry={0.1*k} s={0.22} text={'判例'} stamp={f>T*0.3?'偽':''}/>)}</group>}{['loomis','score'].includes(mode)&&<K.Mon p={[-1.0,2.2,-3.3]} rot={0.25} s={0.9} screen="高" red/>}
  {mode==='hungry'||mode==='hungry2'?<group><K.Clock p={[3.5,3.6,-5.85]} s={0.6} wall hour={mode==='hungry'?9:12.8}/>{Array.from({length:mode==='hungry2'?9:3},(_,k)=><K.B key={k} p={[1.3,2.3+k*0.04,-3.4]} s={[0.5,0.03,0.38]} r={[0,0.1*Math.sin(k),0]} c="#fffdf6" rad={0}/>)}</group>:null}
  {mode==='lunch'&&<group position={[1.1,2.33,-3.35]}><K.Cy r1={0.28} h={0.03} c="#fff"/><K.B p={[0,0.08,0]} s={[0.36,0.1,0.22]} r={[0,0.4,0]} c="#e9c48a"/></group>}
  {/* 被告席 */}
  <group position={[3.2,0,-0.6]}><K.B p={[0,0.5,0.55]} s={[1.8,1.0,0.08]} c="#8a5f40"/>{[-1,1].map(k=><K.B key={k} p={[k*0.88,0.5,0]} s={[0.08,1.0,1.1]} c="#8a5f40"/>)}
    {mode==='chatbot'?<K.Robot p={[0,0,0]} rot={-0.6} s={0.9}/>:mode==='crowd'?null:<K.Doll p={[0,0,0]} rot={-0.7} kind="m" body="#f2f0ea" s={1.0} face={mode==='blind'?'sad':'normal'}/>}
    {mode==='blind'&&<group position={[0,1.5,0.02]}><K.Tor r={0.3} t={0.05} c="#b0342c" rot={[Math.PI/2,0,0]}/></group>}
  </group>
  {mode==='crowd'&&<group position={[0,0,1.5]}><K.Crowd n={64} cols={16} gap={0.55} f={g} seed={3}/></group>}
  {/* 弁護側・検察側の机 */}
  {[-3.4,3.2].map((x,k)=><group key={k} position={[x,0,1.6]}><K.Desk w={1.8}/></group>)}
  {/* 傍聴席 */}
  {[0,1].map(r=><group key={r}>{[-4,-1.2,1.6,4.4].map((x,k)=><K.Bench key={k} p={[x,0,3.8+r*1.4]} s={0.9}/>)}</group>)}
  {mode==='objection'&&<K.Doll p={[-1.2,0,4.2]} rot={Math.PI} kind="w" body="#f2a3b3" armR={2.6}/>}
  <Justice p={[-6.6,0,-4.6]} s={0.75} rot={0.6}/>
  {mode==='chatbot'&&<K.Bubble p={[3.2,3.1,-0.6]} s={0.8} text="責任は私に" w={2.4} h={0.9}/>}
  {mode==='france'&&<group position={[-3.4,0.8,1.6]}><K.Bars vals={[0.4,0.8,0.55,0.95]} s={0.35}/><K.Lock p={[0.4,0.9,0.3]} s={0.4}/></group>}
  {['china','china2'].includes(mode)&&<group>{[-3.4,3.2].map((x,k)=><K.Mon key={k} p={[x,0.8,1.4]} s={0.8} screen="AI"/>)}<K.Mon p={[-1.0,2.2,-3.3]} rot={0.25} s={0.9} screen="提案"/></group>}
</group>;};
// 古代の釜（盟神探湯）
const Kuga:React.FC<W>=({g,mode,f,T})=>(<group>
  <K.B p={[0,-0.05,0]} s={[16,0.1,12]} c="#b9a17e" map={K.mottle('#b9a17e',0.12,6,700,[4,3])} rad={0}/>
  <group position={[0,0,-3.5]}><K.Cy p={[-1.6,1.6,0]} r1={0.16} h={3.2} c="#c0392b"/><K.Cy p={[1.6,1.6,0]} r1={0.16} h={3.2} c="#c0392b"/><K.B p={[0,3.2,0]} s={[4.4,0.25,0.35]} c="#c0392b"/><K.B p={[0,2.7,0]} s={[3.6,0.18,0.25]} c="#c0392b"/></group>
  {[[-6,-4],[6,-3.6],[-5,2.5]].map((q,k)=><K.Tree key={k} p={[q[0],0,q[1]]} s={1.3}/>)}
  <group position={[0,0,0]}>{Array.from({length:7},(_,k)=><K.Sp key={k} p={[Math.cos(k*0.9)*0.75,0.12,Math.sin(k*0.9)*0.75]} r={0.18} c="#8a8a8a"/>)}
    <group position={[0,0.05,0]}><Campfire s={1.4}/></group>
    <K.Cy p={[0,0.9,0]} r1={0.62} r2={0.48} h={0.7} c="#2b2b2b" metal={0.4} rough={0.5}/><K.Cy p={[0,1.26,0]} r1={0.56} h={0.02} c="#9ec7d8"/>
    {[0,1,2,3].map(k=><K.Sp key={'st'+k} p={[Math.sin(g*0.03+k)*0.15,1.6+((g*0.012+k*0.35)%1.4),0]} r={0.16+0.08*((g*0.012+k*0.35)%1.4)} c="#ffffff" o={0.45*(1-((g*0.012+k*0.35)%1.4)/1.4)}/>)}</group>
  {mode==='hand'&&<K.Doll p={[-1.0,0,0.3]} rot={1.3} kind="m" body="#f4f1ea" armR={1.3}/>}
  {Array.from({length:6},(_,k)=>{const back=mode==='back'?ez((f-20)/40)*1.2:0;return <K.Doll key={k} p={[-3+k*1.2,0,3.0+back]} rot={Math.PI} kind={k%2?'w':'m'} body="#f4f1ea" s={0.9} face={mode==='back'?'fear':'normal'}/>;})}
  {mode==='god'&&<K.Cloud p={[0,4.6,-1]} s={1.4}/>}
</group>);
// 中世の町の広場（1386年）
const Pig:React.FC<any>=({p=[0,0,0],rot=0,s=1,dress=false})=>(<group position={p} rotation={[0,rot,0]} scale={s}><K.Sp p={[0,0.55,0]} r={0.42} c="#f0a8a8" s={[1.3,0.9,0.9]}/><K.Sp p={[0.5,0.62,0]} r={0.27} c="#f2b0b0"/><K.Cy p={[0.74,0.6,0]} r1={0.1} h={0.1} r={[0,0,Math.PI/2]} c="#e48c8c"/>{[[-0.25,-0.18],[-0.25,0.18],[0.25,-0.18],[0.25,0.18]].map((q,k)=><K.Cy key={k} p={[q[0],0.15,q[1]]} r1={0.07} h={0.3} c="#e8a0a0"/>)}<K.Sp p={[0.6,0.72,0.12]} r={0.03} c="#222"/><K.Sp p={[0.6,0.72,-0.12]} r={0.03} c="#222"/>{dress&&<K.B p={[-0.12,0.6,0]} s={[0.62,0.46,0.9]} c="#3a5a8c"/>}</group>);
const Medieval:React.FC<W>=({g,mode,f})=>(<group>
  <K.B p={[0,-0.05,0]} s={[18,0.1,14]} c="#9a948a" map={K.mottle('#9a948a',0.15,7,900,[5,4])} rad={0}/>
  {[-6,-3.2,-0.4,2.4,5.2].map((x,k)=><K.House key={k} p={[x,0,-5]} c={['#e8dcc0','#d8c7a8','#efe2c8','#e0cfb0','#d6c4a6'][k]} roof="#6b4a38"/>)}
  <group position={[0,0,-1]}><K.B p={[0,0.3,0]} s={[3.4,0.6,2.2]} c="#7a5a3e"/><K.B p={[-1.2,2.2,0]} s={[0.2,3.6,0.2]} c="#5e432c"/><K.B p={[0,3.9,0]} s={[2.6,0.2,0.2]} c="#5e432c"/></group>
  {mode==='trial'&&<group><Pig p={[2.5,0,1.5]} rot={-2.5}/><K.B p={[2.5,0.5,1.5]} s={[1.6,1,0.06]} c="#6b4a38" o={0.0}/><K.Doll p={[-2,0,1.2]} kind="old" body="#3a2a5a" s={1} armR={0.9}/></group>}
  {mode==='exec'&&<Pig p={[0,0.6,-1]} rot={0.4} dress/>}
  {mode==='swap'&&<group><Pig p={[-1.6,0.6,-1]} rot={0.4} s={0.8}/><K.Orb p={[1.6,1.8,-1]} s={0.5} f={g} ring={false}/></group>}
  <group position={[0,0,3.4]}>{Array.from({length:8},(_,k)=><K.Doll key={k} p={[-4+k*1.15,0,(k%2)*0.6]} rot={Math.PI} kind={['m','w','old','kid'][k%4]} body={['#8a6a4a','#b07a5a','#6a7a5a','#a08a6a'][k%4]} s={0.9}/>)}</group>
</group>);
// 人の列（統計用・暗め）
const People:React.FC<W>=({g,mode,f,T})=>{const N=mode==='many'?120:40;const cols=mode==='many'?20:10;const red=(k:number)=>mode==='err'&&((k<20&&k%20<9)||(k>=20&&(k-20)%20<5));
  return <group><K.B p={[0,-0.05,0]} s={[20,0.1,14]} c="#2a3142" rad={0}/>
  {Array.from({length:N},(_,k)=>{const r=Math.floor(k/cols),c=k%cols;const x=(c-(cols-1)/2)*0.7,z=r*0.9-1.5+(mode==='err'&&k>=20?0.6:0);
    return <group key={k}><K.Doll p={[x,0,z]} rot={0} kind={k%3?'m':'w'} s={0.55} body={mode==='err'?(k<20?'#8a6a50':'#e6d4bc'):['#8cb4d9','#f2a3b3','#cfe2b4','#f5dca0'][k%4]}/>{red(k)&&<K.Tor p={[x,0.02,z]} r={0.32} t={0.04} c={D.red} rot={[Math.PI/2,0,0]}/>}</group>;})}
  {mode==='coin'&&<group position={[0,1.5,1.6]} rotation={[0,(g*0.05),0]}><K.Cy r1={0.5} h={0.08} r={[Math.PI/2,0,0]} c={D.gold} metal={0.6}/></group>}
  {mode==='scale'&&<K.Scale p={[0,0,1.2]} s={0.9} tilt={Math.sin(g*0.03)}/>}
</group>;};
// オランダの家並み
const Dutch:React.FC<W>=({g,mode,f,T})=>{const n=mode==='many'?Math.floor(3+cl(f/(T*0.7))*11):mode==='mark'?4:0;
  return <group><K.B p={[0,-0.05,0]} s={[22,0.1,14]} c="#9fb59a" rad={0}/><K.B p={[0,0,1.5]} s={[22,0.02,1.6]} c="#7aa0c8" rad={0}/>
  {Array.from({length:14},(_,k)=>{const x=-9.1+k*1.4;return <group key={k}><K.House p={[x,0,-2.2]} s={0.55} c={['#a0523c','#7a3e2e','#c4a27a','#5a5a6a'][k%4]} roof="#3a2e2a"/>{k<n&&<group><K.B p={[x,0.02,-0.9]} s={[1.0,0.04,0.7]} c={D.red} rad={0}/><K.B p={[x,1.0,-0.9]} s={[0.06,2.0,0.06]} c="#555"/><K.B p={[x,1.85,-0.88]} s={[0.7,0.45,0.05]} c={D.red} rad={0}/></group>}</group>;})}
  {mode==='parl'&&<group position={[0,0,-5.5]}><K.Public p={[0,0,0]} s={1.2}/></group>}
  <K.Doll p={[-2,0,3]} rot={Math.PI} kind="w" body="#f2a3b3" s={0.9}/><K.Doll p={[-1.3,0,3.1]} rot={Math.PI} kind="kid" body="#8cb4d9" s={0.9}/>
  {mode==='sign'&&<FlatPaper p={[1.0,0.05,2.6]} ry={0.2} s={0.4} text={'署名：\n'}/>}
</group>;};
// オーストラリア：封筒が家々へ
const Mail:React.FC<W>=({g,mode,f,T})=>(<group><K.B p={[0,-0.05,0]} s={[22,0.1,14]} c="#d8c08a" rad={0}/>
  {Array.from({length:12},(_,k)=><K.House key={k} p={[-8+(k%6)*3.2,0,-3.5+Math.floor(k/6)*4.5]} s={0.55} c={['#f6e6c4','#e8d6b0','#f0dcc8'][k%3]} roof="#b0503a"/>)}
  <K.Public p={[0,0,-7]} s={0.9}/>
  {mode!=='avg'&&Array.from({length:14},(_,k)=>{const t=((g*0.01+k*0.11)%1);const tx=-8+(k%6)*3.2,tz=-3.5+Math.floor((k%12)/6)*4.5;return <group key={k} position={[tx*t,2.5+Math.sin(t*Math.PI)*2,-7+(tz+7)*t]} rotation={[0.3,t*4,0]}><R.PayEnvelope s={0.35} text="請求"/></group>;})}
  {mode==='avg'&&<group position={[0,0,4.2]}><K.Bars vals={[0.4,1.8,0.2,1.4,0.6,1.6]} s={1.0} p={[-3,0,0]}/><K.Bars vals={[1,1,1,1,1,1]} s={1.0} p={[3,0,0]} colors={[D.red,D.red,D.red,D.red,D.red,D.red]}/></group>}
</group>);
// 英国の教室
const School:React.FC<W>=({g,mode,f})=>(<group><K.RoomShell w={14} d={10} wallL="#e6ecef" wallB="#f3efe6" win={[-1,5]}/>
  {Array.from({length:12},(_,k)=><Q.SchoolDesk key={k} p={[-3.6+(k%4)*2.2,0,-1.8+Math.floor(k/4)*1.8]}/>)}
  <group position={[4.8,0,-3]}><K.B p={[0,0.9,0]} s={[1.4,1.8,1.0]} c="#4a5160"/><K.B p={[0,1.4,0.51]} s={[0.9,0.1,0.02]} c="#222"/><K.Sp p={[0.5,1.75,0.51]} r={0.06} c={D.red}/></group>
  {Array.from({length:6},(_,k)=>{const t=((g*0.012+k*0.17)%1);return <K.B key={k} p={[4.8-t*2,1.3-t*1.2,-2.4+t*1.5]} r={[0.4,t*3,0.2]} s={[0.4,0.01,0.56]} c="#fffdf6" rad={0}/>;})}
  {mode==='senior'&&<group>{Array.from({length:6},(_,k)=><K.Doll key={k} p={[-3.6+k*1.4,0,-4.2]} kind={k%2?'w':'m'} s={1.1} body="#3a3f52" face="normal"/>)}</group>}
</group>);
// 採用のオフィス
const Office:React.FC<W>=({g,mode,f})=>(<group><K.RoomShell w={13} d={9} wallL="#e3ebf2" wallB="#f4f1ea" win={[-1,5]}/>
  <K.Desk p={[0,0,-1.2]} w={2.4}/><K.Laptop p={[0.2,0.8,-1.3]} s={0.9} screen="★★★☆☆"/>
  <group position={[-1.8,0,-1.4]}><R.ResumePile s={1.1} n={18}/></group><group position={[2.2,0,-1.6]}><R.ResumePile s={0.9} n={12}/></group>
  {mode==='women'&&<FlatPaper p={[0.9,0.82,-1.0]} ry={-0.2} s={0.22} text={"履歴書\n女子チェス部 部長"}/>}
  <K.Shelf p={[-5.6,0,-3]} rot={Math.PI/2}/><K.Pot p={[5.4,0,3]} s={1.3}/>
</group>);
// AIがAIを裁く法廷（暗い）
const AICourt:React.FC<W>=({g,mode,f,T})=>(<group>
  <K.B p={[0,-0.05,0]} s={[16,0.1,12]} c="#1c2232" rad={0}/>
  {Array.from({length:9},(_,k)=><K.B key={k} p={[-8+k*2,0.002,0]} s={[0.02,0.01,12]} c="#33415c" rad={0}/>)}
  <group position={[0,0.5,-3.2]}><Q.JudgeBench sign="" s={1.1}/></group><K.B p={[0,0.25,-4.0]} s={[5,0.5,2.2]} c="#2a3142"/>
  <K.Orb p={[0,2.75,-4.0]} s={0.6} f={g} ring={false}/>
  {mode!=='face'&&[-2.2,2.2].map((x,k)=><group key={k} position={[x,0,0.2]}><K.Cy p={[0,0.5,0]} r1={0.6} h={1} c="#2f3a52"/><FlatPaper p={[0,1.02,0]} ry={0} s={0.3} text={k?'回答B':'回答A'}/>{mode==='judge'&&k===0&&f>T*0.4&&<K.Tor p={[0,1.1,0]} r={0.55} t={0.06} c={D.green} rot={[Math.PI/2,0,0]}/>}</group>)}
  {mode==='flood'&&Array.from({length:24},(_,k)=>{const t=((g*0.02+k*0.13)%1);return <K.Tor key={k} p={[-6+(k%8)*1.7,4.5-t*4.5,1.5+Math.floor(k/8)*1.2]} r={0.25} t={0.04} c={D.green} rot={[Math.PI/2,0,0]}/>;})}
  {mode==='face'&&<group position={[0,0,1.5]}><K.Crowd n={40} cols={10} gap={0.6} f={g} seed={5}/></group>}
</group>);
// 証拠棚（ホラー）
const Evidence:React.FC<W>=({g,mode})=>(<group><K.RoomShell w={12} d={9} wallL="#3a3a48" wallB="#454556" win={null}/>
  {[-3,0,3].map((x,k)=><group key={k} position={[x,0,-3.6]}><K.Shelf w={2.4} h={3.2} n={5}/></group>)}
  <Q.Newspaper p={[-2.2,0.9,-1]} rx={-0.9} head="" sub=""/><K.Phone p={[1.0,0.95,-0.6]} s={0.5} screen="あなたのコメント" rx={-1.0}/>
  <K.Desk p={[0,0,-0.8]} w={3}/>
</group>);

const SH:any={
 court:{wide:{cam:[0,4.6,10.5],look:[0,1.6,-2],fov:42},judge:{cam:[1.8,3.0,0.6],look:[0,2.2,-3.6],fov:36},mon:{cam:[0.6,2.8,-1.2],look:[-1,2.2,-3.3],fov:34},dock:{cam:[1.2,2.4,2.2],look:[3.2,1.2,-0.6],fov:36},gal:{cam:[-2,2.4,7.2],look:[-1,1.2,3.5],fov:40},statue:{cam:[-4.2,3.0,-1.6],look:[-6.6,2.4,-4.6],fov:34},high:{cam:[0,9,9],look:[0,0.5,0],fov:44},def:{cam:[-2.6,3.2,4.2],look:[-3.4,0.8,1.6],fov:36},bench:{cam:[-2.6,3.0,1.0],look:[-0.2,2.1,-3.4],fov:36}},
 justice:{front:{cam:[0,3.0,5.2],look:[0,2.6,0],fov:34},close:{cam:[0.5,3.4,3.4],look:[0,3.0,0],fov:32},side:{cam:[3.4,2.6,3.8],look:[0.4,2.2,0],fov:36}},
 kuga:{wide:{cam:[0,4.0,9],look:[0,1.4,-1],fov:40},pot:{cam:[2.0,2.6,3.0],look:[0,1.1,0],fov:34},crowd:{cam:[0,2.2,6.8],look:[0,1,2.5],fov:40},sky:{cam:[0,2.4,6],look:[0,3.6,-1],fov:42}},
 med:{wide:{cam:[0,5,11],look:[0,1.5,-1.5],fov:40},close:{cam:[6.0,2.6,5.0],look:[0.6,0.9,1.2],fov:40},gal:{cam:[2.4,2.6,3.2],look:[0,2.0,-1],fov:36}},
 people:{wide:{cam:[0,6.5,9],look:[0,0,0.5],fov:40},low:{cam:[0,2.2,7],look:[0,0.6,0],fov:40}},
 dutch:{wide:{cam:[0,4.6,9.5],look:[0,1.2,-2],fov:40},low:{cam:[2.0,2.8,4.8],look:[0.8,0.3,2.4],fov:40},parl:{cam:[0,5,8],look:[0,1.5,-4],fov:42}},
 mail:{wide:{cam:[0,9,11],look:[0,0,-1.5],fov:42},low:{cam:[0,3.4,11],look:[0,1.2,3.5],fov:42}},
 school:{wide:{cam:[2,4.4,7.4],look:[0,0.8,-1.5],fov:40},machine:{cam:[2.4,2.4,1.6],look:[4.6,1.2,-2.6],fov:36}},
 office:{wide:{cam:[2.4,3.6,6.4],look:[0,0.9,-1.2],fov:40},desk:{cam:[1.6,2.0,0.8],look:[0.4,0.9,-1.1],fov:34}},
 aic:{wide:{cam:[0,4.4,9.5],look:[0,1.6,-1.5],fov:42},judge:{cam:[0,2.8,1.6],look:[0,2.6,-4],fov:36},desk:{cam:[0,4.0,6.6],look:[0,1.2,-1.4],fov:44}},
 evi:{wide:{cam:[0,3.0,6.0],look:[0,1.4,-2],fov:42},phone:{cam:[1.0,2.7,1.3],look:[1.0,0.95,-0.6],fov:36}},
};
const WORLDS:any={court:[(p:W)=><Courtroom g={p.g} mode={p.mode} f={p.f} T={p.T}/>,'day'],justice:[(p:W)=><group><K.B p={[0,-0.05,0]} s={[12,0.1,10]} c="#e9e3d6" rad={0}/><K.B p={[0,3,-3]} s={[12,6,0.2]} c="#dcd3c2"/><Justice blind={p.mode==='open'?0:1} fool={p.mode==='fool'?1:0}/></group>,'day'],
 kuga:[Kuga,'dusk'],med:[Medieval,'day'],people:[People,'night'],dutch:[Dutch,'day'],mail:[Mail,'day'],school:[School,'day'],office:[Office,'day'],aic:[AICourt,'night'],evi:[Evidence,'night']};
const P=(w:string,a:string,b:string,m='')=>[w,a,b,m];
export const PLAN5:any={1:P('court','wide','judge','gavel'),2:P('court','judge','mon','score'),3:P('court','mon','mon','score'),4:P('court','dock','dock','score'),5:P('court','wide','wide','score'),6:P('court','wide','high','crowd'),7:P('court','gal','wide','emptyjudge'),8:P('justice','front','front'),
 9:P('court','wide','judge'),10:P('court','judge','judge','hungry'),11:P('court','judge','judge','hungry'),12:P('court','bench','bench','hungry'),13:P('court','bench','bench','hungry2'),14:P('court','bench','judge','lunch'),15:P('court','wide','wide','hungry2'),16:P('court','wide','wide'),17:P('court','high','high'),18:P('court','wide','wide'),19:P('court','dock','dock'),20:P('court','wide','wide','ai'),
 21:P('justice','front','front'),22:P('justice','front','close'),23:P('justice','close','close'),24:P('justice','side','front','fool'),25:P('justice','front','close'),26:P('justice','close','close'),
 27:P('kuga','wide','wide'),28:P('kuga','wide','pot'),29:P('kuga','pot','pot','hand'),30:P('kuga','crowd','crowd','back'),31:P('kuga','sky','sky','god'),32:P('med','wide','wide'),33:P('med','close','close','trial'),34:P('med','gal','gal','exec'),35:P('med','wide','wide','swap'),
 36:P('court','dock','dock','score'),37:P('court','mon','mon','score'),38:P('court','dock','dock','score'),39:P('court','wide','high','score'),40:P('people','wide','wide','many'),41:P('people','low','low','coin'),42:P('people','wide','wide','err'),43:P('people','wide','wide','err'),44:P('people','low','low','err'),45:P('people','low','low','scale'),46:P('people','low','low','scale'),47:P('people','wide','wide','scale'),
 48:P('dutch','wide','wide','mark'),49:P('dutch','low','low','sign'),50:P('dutch','wide','parl','many'),51:P('mail','wide','wide'),52:P('mail','low','low','avg'),53:P('mail','wide','wide'),54:P('school','wide','machine'),55:P('school','machine','machine'),56:P('school','wide','wide','senior'),57:P('school','wide','wide'),58:P('office','wide','wide'),59:P('office','desk','desk','women'),60:P('office','wide','wide'),
 61:P('court','wide','wide','china'),62:P('court','mon','mon','china2'),63:P('court','judge','judge','china'),
 64:P('court','judge','judge','laptop'),65:P('court','judge','judge','laptop'),66:P('court','def','def','fake'),67:P('court','def','def','fake'),68:P('court','wide','judge','gavel'),69:P('court','dock','dock','chatbot'),70:P('court','dock','dock','chatbot'),71:P('court','wide','wide','chatbot'),72:P('court','dock','dock','emptydock'),
 73:P('court','gal','gal','objection'),74:P('court','wide','wide','ai'),75:P('court','wide','wide','france'),76:P('court','wide','dock','france'),77:P('court','high','high'),78:P('court','high','high'),79:P('people','low','low','scale'),80:P('people','low','low','scale'),
 81:P('aic','wide','wide'),82:P('aic','wide','judge'),83:P('aic','desk','desk'),84:P('aic','desk','desk','judge'),85:P('aic','wide','wide','flood'),86:P('aic','judge','judge','face'),87:P('evi','wide','wide'),88:P('evi','phone','phone'),
 89:P('court','high','high'),90:P('court','wide','wide'),91:P('court','wide','wide'),92:P('court','wide','wide'),93:P('court','gal','gal'),94:P('court','gal','gal'),
 95:P('justice','front','close'),96:P('justice','close','close'),97:P('court','dock','dock'),98:P('court','dock','dock','blind'),99:P('evi','wide','wide'),100:P('court','wide','wide','ai'),101:P('court','wide','wide')};
export const HORROR5=[88,99];
const camOf=(i:number,f:number,T:number)=>{const p=PLAN5[i];const S=SH[p[0]]||SH.court;const a=S[p[1]],b=S[p[2]];const t=ez(f/T);return {cam:K.camMix(a.cam,b.cam,t),look:K.camMix(a.look,b.look,t),fov:a.fov+(b.fov-a.fov)*t};};

// ================= 重ね物 =================
const S_LO='State v. Loomis（ウィスコンシン州最高裁 2016）',S_PP='ProPublica「Machine Bias」2016年5月',S_DZ='Danziger ほか（PNAS 2011）',S_NO='カーネマンほか『NOISE』が紹介する1974年の実験',S_NL='オランダ議会調査報告 2020年12月',S_RD='豪州 ロボデット王立委員会 2023年',S_UK='英国 Ofqual 2020年8月',S_AMZ='Reuters 2018年10月',S_CN='中国 最高人民法院 2022年',S_FR='フランス 司法改革法 第33条（2019）',S_CAI='Anthropic「Constitutional AI」2022年12月';
const Card:React.FC<any>=({f,t=2,x=520,y=420,title,lines=[],w=760,h=380})=>(<Cd x={x} y={y} w={w} h={h} f={f} t={t} style={{alignItems:'flex-start',justifyContent:'flex-start',padding:'32px 44px'}}><div style={{display:'flex',gap:22,alignItems:'center'}}><div style={{width:86,height:86,borderRadius:43,background:'#3a3f52'}}/><div style={{fontFamily:SERIF,fontWeight:900,fontSize:50,color:C.ink}}>{title}</div></div>{lines.map((l:string,k:number)=><div key={k} style={{fontFamily:SANS,fontWeight:800,fontSize:32,color:C.ink,marginTop:14,opacity:fo(f,t+8+k*10,6),textAlign:'left'}}>・{l}</div>)}</Cd>);
const Saw:React.FC<any>=({f,t,upto=1})=>{const pts:[number,number][]=[];const segs=[[0,65],[0.3,3],[0.3,65],[0.62,3],[0.62,65],[0.95,4]];const p=ez((f-t)/60)*upto;for(let k=0;k<segs.length;k++){const x=segs[k][0];if(x>p*0.95+0.001&&k>0)break;pts.push([60+x*700,320-segs[k][1]*4]);}
  return <svg width={960} height={430} viewBox="0 0 800 360"><line x1={60} y1={320} x2={780} y2={320} stroke={C.line} strokeWidth={4}/><line x1={60} y1={40} x2={60} y2={320} stroke={C.line} strokeWidth={4}/><text x={10} y={64} fontSize={24} fill={C.sub} fontFamily={SANS}>65%</text><text x={20} y={324} fontSize={24} fill={C.sub} fontFamily={SANS}>0%</text>{[0.3,0.62].map((x,k)=>p>x?<text key={k} x={60+x*700-34} y={30} fontSize={26} fill={C.org} fontFamily={SANS} fontWeight={900}>休憩</text>:null)}{pts.length>0&&<circle cx={pts[pts.length-1][0]} cy={pts[pts.length-1][1]} r={12} fill={C.red}/>}<polyline points={pts.map(q=>q.join(',')).join(' ')} fill="none" stroke={C.red} strokeWidth={8}/><text x={60} y={352} fontSize={22} fill={C.sub} fontFamily={SANS}>朝</text><text x={720} y={352} fontSize={22} fill={C.sub} fontFamily={SANS}>夕方</text></svg>;};
const Chat:React.FC<any>=({f,q,a,ta=40})=>(<div style={{position:'absolute',left:560,top:170,width:800}}><div style={{background:'#fff',border:`4px solid ${C.line}`,borderRadius:28,padding:'22px 30px',fontFamily:SANS,fontWeight:800,fontSize:42,color:C.ink,width:'fit-content',marginLeft:'auto',opacity:fo(f,2,6)}}>{q}</div>{a&&<div style={{background:C.blue,borderRadius:28,padding:'22px 30px',fontFamily:SANS,fontWeight:800,fontSize:42,color:'#fff',marginTop:24,width:'fit-content',opacity:fo(f,ta,6)}}>{a}</div>}</div>);


// 3Dに文字を置かない：ラベルは画面上の帯で出す（左右の位置だけ物に合わせる）
let tagN=0;
const Tag:React.FC<any>=({at=[0,0,0],f,t=0,children,bg=C.ink,color='#fff',size=40})=>{const n=tagN++;const x=at[0]<-1?560:at[0]>1?1360:960;const y=x===960?330+n*86:330;return f<t?null:<div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%) scale(${0.8+0.2*sc(f,t)})`,opacity:fo(f,t,5),fontFamily:SANS,fontWeight:900,fontSize:size,color,background:bg,padding:'8px 26px',borderRadius:12,whiteSpace:'nowrap',boxShadow:'0 8px 20px rgba(0,0,0,.35)'}}>{children}</div>;};
const Over:React.FC<any>=({i,f,T,A,cv})=>{tagN=0;switch(i){
 case 1:return <><Tel f={f} t={2} y={170}>2013年　アメリカ・ウィスコンシン州</Tel><Tag at={[3.2,2.4,-0.6]} cv={cv} f={f} t={A('懲役6年')} bg={C.red}>懲役6年</Tag><Sfx at={A('懲役6年')} s="pop"/></>;
 case 2:return <><Dim o={0.1}/><Panel f={f} t={A('再び')-6} x={1340} y={430} w={720} h={420} title="AIの判定：再び罪を犯す危険"><div style={{textAlign:'center',marginTop:20}}><Big color={C.red} size={170}>高</Big></div></Panel><Sfx at={A('再び')} s="ding"/></>;
 case 3:return <><Tag at={[-1,2.5,-3.3]} cv={cv} f={f} t={A('企業秘密')} bg={C.ink}>中身は企業秘密</Tag><Sfx at={A('企業秘密')} s="pop"/></>;
 case 4:return <><T3 x={960} y={240} size={64} f={f} t={4} font={SERIF} stroke>誰も、中を見られない</T3><Sfx at={4} s="pop"/></>;
 case 5:return <><Tel f={f} t={A('作り話')} y={170} bg={C.org}>実際の事件</Tel><Sfx at={A('作り話')} s="flip"/></>;
 case 6:return <><Tel f={f} t={2} y={170} bg="#7a4fd6">もしも</Tel><T3 x={960} y={300} size={70} color={C.red} f={f} t={A('人類全員')} font={SERIF} stroke>被告：人類全員</T3><Sfx at={A('人類全員')} s="whoosh"/></>;
 case 7:return <><Tag at={[0,3.2,-4.2]} cv={cv} f={f} t={A('人間の裁判官')} bg={C.blue}>人間の裁判官？</Tag><Tag at={[0,2.4,-4.2]} cv={cv} f={f} t={A('AIの裁判官')} bg={C.ink}>AIの裁判官？</Tag><Sfx at={A('AIの裁判官')} s="pop"/></>;
 case 8:return <><Dim o={0.45}/><AbsoluteFill style={{alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:900,fontSize:140,color:C.ink,transform:`scale(${0.7+0.3*sc(f,4)})`,opacity:fo(f,4,6)}}>もしも<span style={{color:C.red}}>AI</span>が<br/>人類を裁いたら？</div></AbsoluteFill><Sfx at={4} s="whoosh"/></>;
 case 10:return <><Dim o={0.15}/><Panel f={f} t={2} title="イスラエルの仮釈放審査（2011年発表）" src={S_DZ}><div style={{fontFamily:SANS,fontWeight:800,fontSize:60,color:C.ink,marginTop:60,lineHeight:1.8,textAlign:'left'}}>ベテラン裁判官 <span style={{color:C.red}}>8人</span><br/>10か月で <span style={{color:C.red}}>1,100件あまり</span></div></Panel><Sfx at={2} s="flip"/></>;
 case 11:case 12:case 13:case 14:case 15:{const up=i===11?0:i===12?0.05:i===13?0.4:i===14?0.75:1;return <><Dim o={0.15}/><Panel f={f} t={0} title="仮釈放が認められた割合（時刻順）" src={S_DZ}><Saw f={f} t={i===11?999:-60} upto={up}/>{i===12&&<div style={{position:'absolute',left:140,top:70,fontFamily:SERIF,fontWeight:900,fontSize:64,color:C.red,opacity:fo(f,A('65'),6)}}>約65%</div>}</Panel>{i===14&&<Sfx at={A('昼ごはん')} s="ding"/>}</>;}
 case 16:return <><Tag at={[0,3.2,-4.3]} cv={cv} f={f} t={A('反論')} bg={C.sub}>反論：並び順のせい？</Tag><Sfx at={A('反論')} s="pop"/></>;
 case 17:return <><Tel f={f} t={2} y={170}>1974年　アメリカの判事たち</Tel><Sfx at={2} s="whoosh"/></>;
 case 18:return <><Dim o={0.15}/><Panel f={f} t={0} title="同じヘロインの売人への判決" src={S_NO}><BarsH f={f} t={A('懲役1年')-30} max={10} items={[{label:'判事A',v:1,unit:'年',c:'#9fb3cf',lag:0},{label:'判事B',v:10,unit:'年',c:C.red,lag:A('懲役10年')-A('懲役1年')}]}/></Panel><Sfx at={A('懲役10年')} s="ding"/></>;
 case 19:return <><T3 x={960} y={250} size={84} color={C.red} f={f} t={A('10倍')} font={SERIF} stroke>罪は同じ、刑は10倍</T3><Sfx at={A('10倍')} s="pop"/></>;
 case 20:return <><Tag at={[0,3.6,-4.2]} cv={cv} f={f} t={A('お腹')} bg={C.blue}>AIは、お腹が空かない</Tag><Sfx at={A('お腹')} s="pop"/></>;
 case 21:return <><Tel f={f} t={A('問題')} y={170} bg={C.org}>問題</Tel><Sfx at={A('問題')} s="ding"/></>;
 case 22:{const t=A('3つ');const n=3-Math.floor(Math.max(0,f-t)/30);return <><T3 x={960} y={220} size={60} f={f} t={2} font={SANS} stroke>目隠しの、最初の意味は？</T3>{f>t&&n>0&&<div style={{position:'absolute',right:120,top:420,fontFamily:SERIF,fontWeight:900,fontSize:220,color:C.red}}>{n}</div>}</>;}
 case 23:return <><T3 x={960} y={240} size={110} color={C.red} f={f} t={A('悪口')} font={SERIF} stroke>悪口</T3><Sfx at={A('悪口')} s="ding"/></>;
 case 24:return <><Tag at={[-1.0,3.9,0.45]} cv={cv} f={f} t={A('道化')} bg="#7d4fb0">道化</Tag><Tel f={f} t={A('1494')} y={170}>1494年『阿呆船』の挿絵より</Tel><Sfx at={A('道化')} s="pop"/></>;
 case 25:{const t=A('今では');return <><Cd x={960} y={300} w={1400} h={200} f={f} t={0}><div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:40,fontFamily:SERIF,fontWeight:900,fontSize:56,whiteSpace:'nowrap'}}><span style={{color:C.sub,textDecoration:f>t?'line-through 8px #e0453a':'none'}}>目が見えていない</span><span>→</span><span style={{color:C.blue,opacity:fo(f,t,8)}}>誰もひいきしない</span></div></Cd><Sfx at={t} s="pop"/></>;}
 case 26:return <><Tag at={[0,3.8,0]} cv={cv} f={f} t={2} bg={C.red}>覚えておいてください</Tag><Sfx at={2} s="pop"/></>;
 case 27:return <><Tel f={f} t={2} y={170} bg="#8a6a3a">人間以外の裁き</Tel><Sfx at={2} s="whoosh"/></>;
 case 28:return <><Tel f={f} t={A('盟神探湯')} y={170} bg="#8a6a3a">盟神探湯（くかたち）　古代の日本</Tel><Sfx at={A('盟神探湯')} s="whoosh"/></>;
 case 29:return <><Tag at={[0.6,2.2,0.2]} cv={cv} f={f} t={A('ただれたら')} bg={C.red}>ただれたら：嘘</Tag><Tag at={[0.6,1.6,0.2]} cv={cv} f={f} t={A('無事なら')} bg={C.grn}>無事なら：正直</Tag><Sfx at={A('無事なら')} s="pop"/></>;
 case 30:return <><Tel f={f} t={2} y={170} bg="#8a6a3a">『日本書紀』允恭天皇の巻</Tel><Tag at={[0,2.2,3.2]} cv={cv} f={f} t={A('怖くなって')} bg={C.sub}>近づけない…</Tag><Sfx at={A('怖くなって')} s="pop"/></>;
 case 31:return <><T3 x={960} y={250} size={70} f={f} t={A('神')} font={SERIF} stroke>裁いたのは、神</T3><Sfx at={A('神')} s="pop"/></>;
 case 32:return <><Tel f={f} t={A('1386')} y={170} bg="#8a6a3a">1386年　フランス・ファレーズ</Tel><Sfx at={A('1386')} s="whoosh"/></>;
 case 33:return <><Tag at={[2.5,1.6,1.5]} cv={cv} f={f} t={2} bg={C.ink}>被告：豚</Tag><Tag at={[2.5,2.3,1.5]} cv={cv} f={f} t={A('有罪')} bg={C.red}>有罪</Tag><Sfx at={A('有罪')} s="stamp"/></>;
 case 34:return <><Tag at={[0,2.2,-1]} cv={cv} f={f} t={A('手袋')} bg={C.ink}>処刑人に手袋代</Tag><Sfx at={A('手袋')} s="pop"/></>;
 case 35:return <><Tag at={[-1.6,1.8,-1]} cv={cv} f={f} t={A('600年前')} bg={C.sub}>600年前：人間が裁く</Tag><Tag at={[1.6,2.8,-1]} cv={cv} f={f} t={A('そして今')} bg={C.red}>今：人間が裁かれる</Tag><Sfx at={A('そして今')} s="whoosh"/></>;
 case 36:return <><Card f={f} t={2} title="エリック・ルーミス" lines={['2013年に逮捕','判断材料に再犯予測AI「COMPAS」']} /><Sfx at={2} s="pop"/></>;
 case 37:return <><Dim o={0.1}/><Panel f={f} t={0} x={1340} y={430} w={760} h={480} title="COMPASの点数（1〜10）" src={S_PP}><div style={{display:'flex',gap:8,marginTop:40,justifyContent:'center'}}>{Array.from({length:10},(_,k)=><div key={k} style={{width:58,height:120,borderRadius:8,background:k<3?C.grn:k<6?C.yel:C.red,opacity:f>A('高リスク')&&k>=7?1:0.35,transform:f>A('高リスク')&&k>=7?'scaleY(1.15)':'none'}}/>)}</div><div style={{textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:72,color:C.red,marginTop:20,opacity:fo(f,A('高リスク'),6)}}>高リスク</div></Panel><Sfx at={A('高リスク')} s="ding"/></>;
 case 38:return <><Tag at={[3.2,2.4,-0.6]} cv={cv} f={f} t={A('おかしい')} bg={C.org}>確かめられない計算で裁くな</Tag><Sfx at={A('おかしい')} s="pop"/></>;
 case 39:return <><Dim o={0.15}/><Quote f={f} t={0} head="2016年　ウィスコンシン州最高裁" y={340} h={260} size={46}>注意書きを付ければ、使ってよい<br/><span style={{color:C.red,fontSize:40,opacity:fo(f,A('連邦'),6)}}>→ 2017年、連邦最高裁は取り上げず</span></Quote><Sfx at={A('連邦')} s="stamp"/></>;
 case 40:return <><Tel f={f} t={A('プロパブリカ')} y={170}>2016年　プロパブリカの調査</Tel><T3 x={960} y={300} size={70} f={f} t={A('1万人')} font={SERIF} stroke>フロリダ州 1万人以上</T3><Sfx at={A('1万人')} s="pop"/></>;
 case 41:return <><Dim o={0.15}/><Panel f={f} t={0} title="予測が当たった割合" src={S_PP}><BarsH f={f} t={A('約6割')-36} max={100} unit="%" items={[{label:'コイン',v:50,c:'#9fb3cf',lag:0},{label:'COMPAS',v:61,c:C.blue,lag:10}]}/></Panel><Sfx at={A('約6割')} s="ding"/></>;
 case 42:return <><T3 x={960} y={220} size={64} color="#fff" f={f} t={A('偏り')} font={SERIF} stroke>間違え方が、違った</T3><Sfx at={A('偏り')} s="pop"/></>;
 case 43:return <><Dim o={0.15}/><Panel f={f} t={0} title="再犯しなかったのに「危険」とされた割合" src={S_PP}><BarsH f={f} t={A('黒人')-36} max={50} unit="%" items={[{label:'黒人',v:45,c:C.red,lag:0},{label:'白人',v:23,c:'#9fb3cf',lag:A('白人')-A('黒人')}]}/><div style={{fontFamily:SERIF,fontWeight:900,fontSize:52,color:C.red,marginTop:30,opacity:fo(f,A('約2倍'),6)}}>約2倍</div></Panel><Sfx at={A('約2倍')} s="ding"/></>;
 case 44:return <><Dim o={0.15}/><Panel f={f} t={0} title="作った会社の反論" src={S_PP}><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:C.ink,marginTop:60,textAlign:'center',lineHeight:1.6}}>同じ点数なら、<br/>当たる確率は<span style={{color:C.blue}}>人種に関係なく同じ</span></div></Panel><Sfx at={2} s="flip"/></>;
 case 45:return <><T3 x={960} y={220} size={84} color={C.red} f={f} t={A('両方')} font={SERIF} stroke>両方、正しい</T3><Sfx at={A('両方')} s="ding"/></>;
 case 46:return <><Dim o={0.15}/><Panel f={f} t={0} title="2つの「公平」" src="Chouldechova 2017 ほか"><div style={{display:'flex',gap:30,marginTop:30}}>{[['間違え方が同じ',C.red],['点数の意味が同じ',C.blue]].map((q,k)=><div key={k} style={{flex:1,borderRadius:18,border:`5px solid ${q[1]}`,padding:24,fontFamily:SANS,fontWeight:900,fontSize:36,color:q[1],textAlign:'center'}}>{q[0]}</div>)}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:38,color:C.ink,marginTop:40,textAlign:'center',opacity:fo(f,A('同時には'),6)}}>再犯の割合が違うと、<span style={{color:C.red}}>同時には満たせない</span></div></Panel><Sfx at={A('同時には')} s="pop"/></>;
 case 47:return <><T3 x={960} y={220} size={64} color="#fff" f={f} t={A('人間です')} font={SERIF} stroke>選んでいるのは、人間</T3><Sfx at={A('人間です')} s="pop"/></>;
 case 48:return <><Tel f={f} t={2} y={170}>オランダ　保育の給付金</Tel><Sfx at={2} s="whoosh"/></>;
 case 49:return <><Tag at={[1.0,0.8,2.6]} cv={cv} f={f} t={A('サイン')} bg={C.red}>サイン1つ抜け＝不正扱い</Tag><Sfx at={A('サイン')} s="stamp"/></>;
 case 50:return <><Dim o={0.1}/><Panel f={f} t={0} x={1380} y={380} w={820} h={420} title="誤って不正とされた家庭" src={S_NL}><div style={{textAlign:'center',marginTop:20}}><Big color={C.red} size={96}>最大 約2万6千</Big></div><div style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:C.ink,textAlign:'center',opacity:fo(f,A('総辞職'),6)}}>2021年1月　内閣が総辞職</div></Panel><Sfx at={A('総辞職')} s="stamp"/></>;
 case 51:return <><Tel f={f} t={2} y={170}>オーストラリア　「ロボデット」</Tel><T3 x={960} y={300} size={70} f={f} t={A('40万人')} font={SERIF} stroke>約40万人に請求</T3><Sfx at={A('40万人')} s="pop"/></>;
 case 52:return <><Tag at={[-3,2.8,4.2]} cv={cv} f={f} t={2} bg={C.sub}>実際の収入</Tag><Tag at={[3,2.8,4.2]} cv={cv} f={f} t={A('乱暴')-10} bg={C.red}>全部同じとみなす</Tag><Sfx at={A('乱暴')} s="pop"/></>;
 case 53:return <><Dim o={0.15}/><Quote f={f} t={0} head="2023年　国の調査委員会の結論" y={360} h={260}>粗雑で、残酷。<br/><span style={{color:C.red}}>公正でも、合法でもない。</span></Quote><Sfx at={2} s="flip"/></>;
 case 54:return <><Tel f={f} t={2} y={170}>2020年夏　イギリス</Tel><Tag at={[4.8,0.3,-3]} cv={cv} f={f} t={A('アルゴリズム')} bg={C.ink}>成績を決める計算式</Tag><Sfx at={A('アルゴリズム')} s="pop"/></>;
 case 55:return <><Dim o={0.15}/><Panel f={f} t={0} x={1340} y={450} w={760} h={540} title="先生の予想より下がった成績" src={S_UK}><Gauge f={f} t={A('39')-40} v={0.39} label="約28万件" c={C.red}/></Panel><Sfx at={A('39')} s="ding"/></>;
 case 56:return <><Tag at={[0,2.6,-4.2]} cv={cv} f={f} t={A('先輩たち')} bg={C.red}>決めたのは先輩たち</Tag><Sfx at={A('先輩たち')} s="pop"/></>;
 case 57:return <><T3 x={960} y={250} size={90} color={C.red} f={f} t={A('4日後')} font={SERIF} stroke>4日で撤回</T3><Sfx at={A('4日後')} s="stamp"/></>;
 case 58:return <><Tel f={f} t={2} y={170}>2018年　アマゾンの採用AI</Tel><Sfx at={2} s="whoosh"/></>;
 case 59:return <><Tag at={[0.9,1.3,-1.0]} cv={cv} f={f} t={A('女子チェス部')} bg={C.red}>「女性の」で減点</Tag><Sfx at={A('点数を下げ')} s="pop"/></>;
 case 60:return <><Tag at={[-1.8,1.9,-1.4]} cv={cv} f={f} t={A('10年分')} bg={C.ink}>過去10年の履歴書</Tag><T3 x={960} y={220} size={60} f={f} t={A('そのまま')} font={SERIF} stroke>AIは、過去のクセを写す</T3><Sfx at={A('そのまま')} s="pop"/></>;
 case 61:return <><Tel f={f} t={2} y={170}>2022年　中国の最高裁判所</Tel><Tag at={[0,3.4,-4.2]} cv={cv} f={f} t={A('2025年')} bg={C.ink}>2025年までに全国へ</Tag><Sfx at={A('2025年')} s="pop"/></>;
 case 62:return <><Tag at={[-1,2.6,-3.3]} cv={cv} f={f} t={A('従わない')} bg={C.red}>従わないなら、理由を書く</Tag><Sfx at={A('従わない')} s="pop"/></>;
 case 63:return <><T3 x={960} y={220} size={60} f={f} t={A('書類が1枚')} font={SERIF} stroke>逆らうたびに、書類が1枚</T3><Sfx at={A('書類が1枚')} s="pop"/></>;
 case 64:return <><Tel f={f} t={2} y={170}>2023年　コロンビア</Tel><Tag at={[-0.9,2.75,-3.3]} cv={cv} f={f} t={A('ChatGPT')} bg={C.blue}>判決文にChatGPTとのやりとり</Tag><Sfx at={A('ChatGPT')} s="pop"/></>;
 case 65:return <><Dim o={0.15}/><Panel f={f} t={0} x={1340} y={430} w={720} h={420} title="判決文7ページのうち" src="Verfassungsblog 2023年2月"><div style={{display:'flex',gap:12,justifyContent:'center',marginTop:30}}>{Array.from({length:7},(_,k)=><div key={k} style={{width:70,height:100,borderRadius:6,background:k>=5?C.blue:'#e6e9ef',opacity:fo(f,4+k*4,4)}}/>)}</div><div style={{textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:60,color:C.blue,marginTop:20}}>2ページ</div></Panel><Sfx at={A('2ページ')} s="ding"/></>;
 case 66:return <><Tel f={f} t={2} y={170}>2023年　アメリカの弁護士</Tel><Sfx at={2} s="whoosh"/></>;
 case 67:return <><T3 x={960} y={230} size={80} color={C.red} f={f} t={A('6件')} font={SERIF} stroke>存在しない判例　6件</T3><Sfx at={A('6件')} s="ding"/></>;
 case 68:return <><Tag at={[0,3.0,-3.4]} cv={cv} f={f} t={A('5,000')} bg={C.red}>罰金5,000ドル</Tag><Sfx at={A('5,000')} s="stamp"/></>;
 case 69:return <><Tel f={f} t={2} y={170}>2024年　エア・カナダ</Tel><div style={{position:'absolute',left:200,top:300,background:'#fff',border:`4px solid ${C.line}`,borderRadius:24,padding:'18px 28px',fontFamily:SANS,fontWeight:800,fontSize:40,color:C.ink,opacity:fo(f,A('AIチャット'),6)}}>AIチャット：「忌引の割引、、あとから申請できます」</div><Sfx at={2} s="whoosh"/></>;
 case 70:return <><Tag at={[3.2,2.7,-0.6]} cv={cv} f={f} t={A('独立')} bg={C.ink}>「チャットボットは独立した主体」</Tag><Sfx at={A('独立')} s="pop"/></>;
 case 71:return <><T3 x={960} y={240} size={72} color={C.red} f={f} t={A('驚くべき')} font={SERIF} stroke>「驚くべき主張だ」</T3><Tag at={[0,3.0,-3.4]} cv={cv} f={f} t={A('812')} bg={C.ink}>約812カナダドル</Tag><Sfx at={A('驚くべき')} s="stamp"/></>;
 case 72:return <><T3 x={960} y={240} size={60} f={f} t={A('今のところ')} font={SERIF} stroke>少なくとも、今のところは</T3><Sfx at={A('今のところ')} s="pop"/></>;
 case 73:return <><Tag at={[-1.2,2.8,4.2]} cv={cv} f={f} t={2} bg={C.org}>反論！</Tag><Sfx at={2} s="pop"/></>;
 case 74:return <><Tag at={[0,3.6,-4.2]} cv={cv} f={f} t={A('疲れない')} bg={C.blue}>疲れない・いつも同じ答え</Tag><Sfx at={A('疲れない')} s="pop"/></>;
 case 75:return <><Tel f={f} t={A('フランス')} y={170}>2019年　フランス</Tel><Tag at={[-3.4,2.4,1.6]} cv={cv} f={f} t={A('禁止')} bg={C.red}>裁判官のクセの分析：禁止</Tag><Sfx at={A('禁止')} s="stamp"/></>;
 case 76:return <><T3 x={960} y={240} size={84} color={C.red} f={f} t={A('懲役5年')} font={SERIF} stroke>最大 懲役5年</T3><Sfx at={A('懲役5年')} s="ding"/></>;
 case 77:return <><T3 x={960} y={220} size={60} f={f} t={A('過去の判断')} font={SERIF} stroke>AIが学ぶのは、過去の判断</T3><Sfx at={A('過去の判断')} s="pop"/></>;
 case 78:return <><T3 x={960} y={220} size={60} color={C.red} f={f} t={A('何万回')} font={SERIF} stroke>偏りを、何万回でも</T3><Sfx at={A('何万回')} s="pop"/></>;
 case 79:return <><Tag at={[-2.2,2.0,1.2]} cv={cv} f={f} t={A('揺れます')} bg={C.sub}>人間：揺れる</Tag><Tag at={[2.2,2.0,1.2]} cv={cv} f={f} t={A('揺れません')} bg={C.red}>AI：揺れない</Tag><Sfx at={A('揺れません')} s="pop"/></>;
 case 80:return <><T3 x={960} y={220} size={60} color="#fff" f={f} t={2} font={SERIF} stroke>どちらがましか、まだ分からない</T3></>;
 case 81:return <><Tel f={f} t={2} y={170} bg="#7a4fd6">もしも</Tel><T3 x={960} y={640} size={64} color="#ffdede" f={f} t={A('もしも')} font={SERIF} stroke>AIが、人類を裁いたら</T3></>;
 case 82:return <><Tag at={[0,3.6,-4]} cv={cv} f={f} t={A('AIです')} bg={C.red}>被告：AI</Tag><Sfx at={A('AIです')} s="pop"/></>;
 case 83:return <><Tel f={f} t={2} y={170}>2022年　アンソロピック「憲法AI」</Tel><Sfx at={2} s="whoosh"/></>;
 case 84:return <><Tag at={[0,3.7,-4]} cv={cv} f={f} t={A('原則')} bg={C.blue}>原則のリストを読んだAI</Tag><Sfx at={A('判定')} s="ding"/></>;
 case 85:return <><T3 x={960} y={230} size={60} f={f} t={A('いちばん多く')} font={SERIF} stroke>いちばん判決を出す裁判官は？</T3><Sfx at={A('いちばん多く')} s="pop"/></>;
 case 86:return <><Tel f={f} t={2} y={170} bg="#7a4fd6">もしも</Tel><Sfx at={2} s="whoosh"/></>;
 case 87:return <><Tag at={[-3,2.6,-3.6]} cv={cv} f={f} t={A('歴史')} bg={C.ink}>歴史</Tag><Tag at={[-2.2,1.6,-1]} cv={cv} f={f} t={A('ニュース')} bg={C.ink}>ニュース</Tag><Tag at={[1.0,1.6,-0.6]} cv={cv} f={f} t={A('書き込み')} bg={C.red}>ネットの書き込み</Tag><Sfx at={A('書き込み')} s="pop"/></>;
 case 88:return <Hor f={f} t={4}><T3 x={960} y={150} size={70} color="#fff" f={f} t={4} font={SERIF} stroke>証拠品：あなたのコメント</T3></Hor>;
 case 89:case 90:case 91:case 92:{const cs=[['緑','事実',C.grn,'#e7f6ee',['AIの点数が懲役の判断に使われた','自動の判定で政府が総辞職','中国でAIへの相談が仕組みに']],['黄','先走った話',C.yel,'#fff6dc',['エストニアの「ロボット裁判官」は誤報（2022年 司法省が否定）']],['灰','分からない','#8a93a6','#eef0f4',['AIは人間より公平に裁けるのか']]];const hi=i-90;return <><Dim o={0.45}/><div style={{position:'absolute',left:140,right:140,top:170,display:'flex',gap:36}}>{cs.map((c:any,k)=><div key={k} style={{flex:1,height:520,borderRadius:24,background:c[3],border:`6px solid ${c[2]}`,transform:`scale(${hi===k?1.06:hi>=0?0.94:1})`,opacity:(i===89&&f<6+k*10)?0:(hi>=0&&hi!==k?0.5:1),padding:30,boxShadow:'0 12px 30px rgba(20,33,63,.15)'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:72,color:c[2]}}>{c[0]}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:C.ink,marginTop:14}}>{c[1]}</div>{c[4].map((t:string,j:number)=><div key={j} style={{fontFamily:SANS,fontWeight:800,fontSize:28,color:C.ink,textAlign:'left',marginTop:16,opacity:i===89?0:fo(f,hi===k?6+j*8:0,6)}}>・{t}</div>)}</div>)}</div><Sfx at={2} s="pop"/></>;}
 case 93:return <><Dim o={0.3}/><Chat f={f} q="AIが裁判してるって、本当？"/><Sfx at={2} s="pop"/></>;
 case 94:return <><Dim o={0.3}/><Chat f={f} q="AIが裁判してるって、本当？" a="判決を出すのは、まだ人間。でも、判断の材料を出しているのは、もうAI。" ta={4}/><Sfx at={4} s="ding"/></>;
 case 97:return <><T3 x={960} y={240} size={60} f={f} t={A('AIではありません')} font={SERIF} stroke>目をふさがれているのは…</T3></>;
 case 98:return <><T3 x={960} y={240} size={76} color={C.red} f={f} t={A('私たち')} font={SERIF} stroke>裁かれる、私たち</T3><Sfx at={A('私たち')} s="pop"/></>;
 case 99:return <Hor f={f} t={A('記録')}><T3 x={960} y={240} size={64} color="#ffdede" f={f} t={A('記録')} font={SERIF} stroke>● 記録中</T3></Hor>;
 case 100:return <><Dim o={0.35}/><Cd x={960} y={400} w={1560} h={320} f={f} t={2}><div style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:C.sub}}>コメントで教えてください</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:50,color:C.ink,marginTop:24,whiteSpace:'nowrap'}}>お腹の空く人間の裁判官と、<br/>中の見えないAIの裁判官。どちらに裁かれたい？</div></Cd><Sfx at={2} s="pop"/></>;
 case 101:{const t=A('チャンネル');return <><Dim o={0.35}/><div style={{position:'absolute',left:0,right:0,top:330,display:'flex',justifyContent:'center',gap:40,opacity:fo(f,t,8),transform:`scale(${0.8+0.2*sc(f,t)})`}}><div style={{background:'#e0302a',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:64,padding:'26px 60px',borderRadius:60}}>チャンネル登録</div><div style={{background:'#fff',color:C.ink,border:`5px solid ${C.ink}`,fontFamily:SANS,fontWeight:900,fontSize:64,padding:'20px 50px',borderRadius:60}}>👍 高評価</div></div><div style={{position:'absolute',left:0,right:0,top:560,display:'flex',justifyContent:'center',opacity:fo(f,2,6)}}><div style={{background:C.ink,color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:42,padding:'14px 44px',borderRadius:16}}>AIの裁判官に、有利な証拠を</div></div><Sfx at={t} s="pop"/></>;}
 default:return null;}};

export const SceneE5:React.FC<{s:any;g0:number}>=({s,g0})=>{const f=useCurrentFrame();const T=Math.ceil(s.dur*30);const A=mkA(s.i,T);const cv=cam5(s.i,f,T);
  const mood=HORROR5.includes(s.i)?'horror':'file';
  return <AbsoluteFill><K.DStage cam={cv.cam} look={cv.look} fov={cv.fov} mood={mood} tilt={0} area={14}><World5 i={s.i} f={f} g={g0+f} T={T} A={A}/></K.DStage><Over i={s.i} f={f} T={T} A={A} cv={cv}/></AbsoluteFill>;};
