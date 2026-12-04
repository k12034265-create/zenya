// 5本目 v3：人形の法廷をやめ「暗い机の上の事件ファイル」で見せる舞台（文字は3Dに置かない）
import React from 'react';
import * as K from './DKit';
import * as R from './DKit3';
const {D}=K;
const cl=(x:number)=>Math.max(0,Math.min(1,x));
const ez=(x:number)=>{const t=cl(x);return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;};
const P3=(x:number,y:number,z:number)=>[x,y,z];

// ---------- 小道具 ----------
// 書類：白い紙＋灰色の行。stamp=赤い枠、photo=顔写真の四角、tint=色付き紙
export const Doc:React.FC<any>=({p=[0,0,0],ry=0,rx=0,s=1,stamp=0,photo=false,tint,lines=7,miss=false})=>(<group position={p} rotation={[rx,ry,0]} scale={s}>
  <K.B p={[0,0.006,0]} s={[1.0,0.012,1.4]} c={tint||'#ebe7dc'} rad={0}/>
  {Array.from({length:lines},(_,k)=><K.B key={k} p={[k===0?-0.12:0,0.014,-0.5+k*0.15]} s={[k===0?0.55:0.78-(k%3)*0.12,0.004,0.035]} c={k===0?'#5a6170':'#a9adb6'} rad={0}/>)}
  {photo&&<K.B p={[0.28,0.015,-0.45]} s={[0.26,0.006,0.32]} c="#3a4252" rad={0}/>}
  {miss&&<group position={[0.18,0.016,0.5]}><K.B p={[0,0,0]} s={[0.5,0.004,0.16]} c="#f6f3ea" rad={0}/>{[[0,-0.08,0.5,0.02],[0,0.08,0.5,0.02],[-0.25,0,0.02,0.18],[0.25,0,0.02,0.18]].map((q,k)=><K.B key={k} p={[q[0],0.002,q[1]]} s={[q[2],0.004,q[3]]} c={D.red} rad={0}/>)}</group>}
  {stamp>0&&<group position={[0.2,0.018,0.35]} rotation={[0,-0.3,0]} scale={0.6+0.4*stamp}>{[[0,-0.17,0.56,0.04],[0,0.17,0.56,0.04],[-0.26,0,0.04,0.34],[0.26,0,0.04,0.34]].map((q,k)=><K.B key={k} p={[q[0],0,q[1]]} s={[q[2],0.004,q[3]]} c={D.red} rad={0}/>)}<K.B p={[0,0,0]} s={[0.3,0.004,0.05]} c={D.red} rad={0}/></group>}
</group>);
export const Folder:React.FC<any>=({p=[0,0,0],ry=0,s=1,open=0,c='#c9a56a',children})=>(<group position={p} rotation={[0,ry,0]} scale={s}>
  <K.B p={[0,0.01,0]} s={[1.2,0.02,1.6]} c={c} rad={0}/><K.B p={[-0.35,0.01,-0.84]} s={[0.4,0.02,0.1]} c={c} rad={0}/>
  {children}
  <group position={[-0.6,0.03,0]} rotation={[0,0,-open*2.9]}><K.B p={[0.6,0,0]} s={[1.2,0.02,1.6]} c="#d6b67e" rad={0}/></group></group>);
export const Stack:React.FC<any>=({p=[0,0,0],ry=0,s=1,n=10,c='#ebe7dc',jit=0.04})=>(<group position={p} rotation={[0,ry,0]} scale={s}>{Array.from({length:n},(_,k)=><K.B key={k} p={[Math.sin(k*2.3)*jit,0.01+k*0.022,Math.cos(k*1.7)*jit]} r={[0,Math.sin(k*1.3)*0.05,0]} s={[1.0,0.018,1.4]} c={k%7===3?'#dfdacd':c} rad={0}/>)}</group>);
// 人を表すコマ（人形ではなく駒）
export const Pawn:React.FC<any>=({p=[0,0,0],s=1,c='#c9d2e0',hl=0})=>(<group position={p} scale={s}><K.Cy p={[0,0.06,0]} r1={0.26} h={0.12} c={c}/><K.Cone p={[0,0.42,0]} r={0.2} h={0.62} c={c}/><K.Sp p={[0,0.82,0]} r={0.15} c={c}/>{hl>0&&<K.Tor p={[0,0.02,0]} r={0.36} t={0.035} c={D.red} rot={[Math.PI/2,0,0]}/>}</group>);
// 10段階の点数ブロック
export const Score10:React.FC<any>=({p=[0,0,0],s=1,lit=-1,on=1})=>(<group position={p} scale={s}><K.B p={[0,0.05,0]} s={[3.4,0.1,0.6]} c="#2a303b"/>{Array.from({length:10},(_,k)=>{const col=k<3?'#5fbf86':k<6?'#e8c45a':'#e0574a';const up=k>=lit&&lit>=0?on:0;return <K.B key={k} p={[-1.4+k*0.31,0.25+up*0.15,0]} s={[0.24,0.3+up*0.3,0.3]} c={col} o={lit<0||k>=lit?1:0.35}/>;})}</group>);
// 画面（中身は色の箱）
export const Screen:React.FC<any>=({p=[0,0,0],ry=0,s=1,children,bg='#1d2633'})=>(<group position={p} rotation={[0,ry,0]} scale={s}><K.B p={[0,0.03,0.1]} s={[0.5,0.06,0.4]} c="#3a414d"/><K.B p={[0,0.4,0]} s={[0.08,0.7,0.06]} c="#3a414d"/><K.B p={[0,1.05,0]} s={[1.9,1.15,0.08]} c="#2a303b"/><K.B p={[0,1.05,0.045]} s={[1.75,1.0,0.01]} c={bg} rad={0}/><group position={[0,1.05,0.06]}>{children}</group></group>);
export const Gavel:React.FC<any>=({p=[0,0,0],ry=0,s=1,hit=0})=>(<group position={p} rotation={[0,ry,0]} scale={s}><K.Cy p={[0,0.03,0]} r1={0.16} h={0.06} c="#6b4630"/><group position={[0.42,0.11,0]} rotation={[0,0,-0.35*(1-hit)]}><K.Cy p={[-0.22,0,0]} r1={0.022} h={0.44} c="#b07a4f" r={[0,0,Math.PI/2]}/><K.Cy p={[-0.44,0,0]} r1={0.065} h={0.24} c="#6b4630" r={[Math.PI/2,0,0]}/></group></group>);
const Plate:React.FC<any>=({p=[0,0,0],full=1})=>(<group position={p}><K.Cy p={[0,0.015,0]} r1={0.42} h={0.03} c="#f4f2ec"/>{full>0&&<group scale={full}><K.B p={[0,0.08,0]} s={[0.46,0.06,0.3]} c="#e2bf86"/><K.B p={[0,0.12,0]} s={[0.44,0.03,0.28]} c="#7dbb62"/><K.B p={[0,0.16,0]} s={[0.46,0.06,0.3]} c="#e2bf86"/></group>}</group>);
const Gloves:React.FC<any>=({p=[0,0,0]})=>(<group position={p}>{[-0.3,0.3].map((x,k)=><group key={k} position={[x,0,0]} rotation={[0,k?-0.3:0.3,0]}><K.B p={[0,0.04,0]} s={[0.36,0.08,0.5]} c="#8a6a4a"/>{[-0.12,-0.04,0.04,0.12].map((fx,j)=><K.B key={j} p={[fx,0.04,-0.36]} s={[0.07,0.07,0.26]} c="#8a6a4a"/>)}<K.B p={[k?-0.2:0.2,0.04,-0.12]} s={[0.08,0.07,0.2]} r={[0,k?0.6:-0.6,0]} c="#8a6a4a"/></group>)}</group>);
const PigFig:React.FC<any>=({p=[0,0,0],ry=0,s=1,dress=false})=>(<group position={p} rotation={[0,ry,0]} scale={s}><K.Sp p={[0,0.55,0]} r={0.42} c="#e8a6a6" s={[1.3,0.9,0.9]}/><K.Sp p={[0.5,0.62,0]} r={0.27} c="#eeb0b0"/><K.Cy p={[0.74,0.6,0]} r1={0.1} h={0.1} r={[0,0,Math.PI/2]} c="#d98a8a"/>{[[-0.25,-0.18],[-0.25,0.18],[0.25,-0.18],[0.25,0.18]].map((q,k)=><K.Cy key={k} p={[q[0],0.15,q[1]]} r1={0.07} h={0.3} c="#e0a0a0"/>)}<K.Sp p={[0.6,0.72,0.12]} r={0.03} c="#222"/><K.Sp p={[0.6,0.72,-0.12]} r={0.03} c="#222"/>{dress&&<K.B p={[-0.12,0.6,0]} s={[0.62,0.46,0.9]} c="#3a5a8c"/>}</group>);
const Cauldron:React.FC<any>=({p=[0,0,0],g=0,fire=1})=>(<group position={p}>{Array.from({length:7},(_,k)=><K.Sp key={k} p={[Math.cos(k*0.9)*0.75,0.1,Math.sin(k*0.9)*0.75]} r={0.16} c="#6d6d6d"/>)}
  {fire>0&&[0,1,2,3,4].map(k=><K.Cone key={'f'+k} p={[Math.cos(k*1.3)*0.25,0.28,Math.sin(k*1.3)*0.25]} r={0.14} h={0.4+0.08*Math.sin(g*0.3+k)} c={k%2?'#f08a3a':'#f4b24a'}/>)}
  <K.Cy p={[0,0.85,0]} r1={0.62} r2={0.48} h={0.7} c="#262626" metal={0.4} rough={0.5}/><K.Cy p={[0,1.21,0]} r1={0.56} h={0.02} c="#9ec7d8"/>
  {[0,1,2,3].map(k=>{const q=(g*0.012+k*0.35)%1.4;return <K.Sp key={'s'+k} p={[Math.sin(g*0.03+k)*0.15,1.5+q,0]} r={0.16+0.08*q} c="#ffffff" o={0.4*(1-q/1.4)}/>;})}</group>);
const Scroll:React.FC<any>=({p=[0,0,0],ry=0})=>(<group position={p} rotation={[0,ry,0]}><K.B p={[0,0.006,0]} s={[2.2,0.012,0.9]} c="#e9dcc0" rad={0}/>{Array.from({length:9},(_,k)=><K.B key={k} p={[-0.85+k*0.2,0.014,0]} s={[0.05,0.004,0.7]} c="#7a6a55" rad={0}/>)}<K.Cy p={[1.15,0.08,0]} r1={0.08} h={0.95} c="#7a5038" r={[Math.PI/2,0,0]}/><K.Cy p={[-1.15,0.08,0]} r1={0.08} h={0.95} c="#7a5038" r={[Math.PI/2,0,0]}/></group>);
const OldBook:React.FC<any>=({p=[0,0,0],ry=0})=>(<group position={p} rotation={[0,ry,0]}><K.B p={[0,0.05,0]} s={[2.0,0.1,1.4]} c="#6b3e2a"/>{[-0.5,0.5].map((x,k)=><group key={k}><K.B p={[x,0.12,0]} s={[0.92,0.04,1.3]} c="#e7dcc2" rad={0}/><K.B p={[x,0.145,-0.1]} s={[0.6,0.004,0.6]} c="#3a3026" rad={0}/></group>)}</group>);
const Jester:React.FC<any>=({p=[0,0,0]})=>(<group position={p}><K.Cy p={[0,0.1,0]} r1={0.3} h={0.2} c="#7d4fb0"/><K.Cone p={[-0.22,0.45,0]} r={0.14} h={0.6} c="#f2b632" rot={[0,0,0.7]}/><K.Cone p={[0.22,0.45,0]} r={0.14} h={0.6} c="#2a63d6" rot={[0,0,-0.7]}/><K.Sp p={[-0.46,0.66,0]} r={0.07} c={D.gold}/><K.Sp p={[0.46,0.66,0]} r={0.07} c={D.gold}/></group>);
const HouseB:React.FC<any>=({p=[0,0,0],s=1,c='#d9dde4',mark=0,lit=true})=>(<group position={p} scale={s}><K.B p={[0,0.3,0]} s={[0.7,0.6,0.6]} c={c}/><K.B p={[0,0.72,0]} s={[0.52,0.52,0.62]} r={[0,0,Math.PI/4]} c={mark?'#c94a3e':'#8a93a3'}/>{lit&&<K.B p={[0,0.3,0.305]} s={[0.18,0.2,0.01]} c="#f3d58a" rad={0}/>}{mark>0&&<K.B p={[0,0.02,0.6]} s={[0.7*mark,0.02,0.3*mark]} c={D.red} rad={0}/>}</group>);
const Envelope:React.FC<any>=({p=[0,0,0],r=[0,0,0],s=1,c='#d8c39a'})=>(<group position={p} rotation={r} scale={s}><K.B p={[0,0,0]} s={[0.8,0.04,0.5]} c={c} rad={0}/><K.B p={[0,0.025,-0.08]} s={[0.56,0.01,0.3]} r={[0,Math.PI/4,0]} c="#c7ae80" rad={0}/><K.B p={[0.2,0.03,0.12]} s={[0.18,0.01,0.12]} c={D.red} rad={0}/></group>);
const Machine:React.FC<any>=({p=[0,0,0],g=0,out=true})=>(<group position={p}><K.B p={[0,0.7,0]} s={[1.4,1.4,1.0]} c="#3f4655"/><K.B p={[0,1.0,0.51]} s={[0.9,0.08,0.02]} c="#11151c"/><K.Sp p={[0.5,1.25,0.51]} r={0.06} c={D.red}/>{out&&Array.from({length:6},(_,k)=>{const t=((g*0.012+k*0.17)%1);return <K.B key={k} p={[t*0.2,1.0-t*0.95,0.55+t*1.2]} r={[-0.3,t*2,0.1]} s={[0.4,0.01,0.56]} c="#f4f1e8" rad={0}/>;})}</group>);
const Stars:React.FC<any>=({p=[0,0,0],n=3})=>(<group position={p}>{Array.from({length:5},(_,k)=><K.Cy key={k} p={[-0.6+k*0.3,0.03,0]} r1={0.12} h={0.04} seg={5} c={k<n?D.gold:'#555c69'}/>)}</group>);
const Cracked:React.FC<any>=({p=[0,0,0]})=>(<group position={p}><K.B p={[0,0.4,0]} s={[2.4,0.8,1.2]} c="#3b4254"/>{[0,1,2,3,4,5].map(k=><K.B key={k} p={[-0.9+k*0.36,0.85,0]} s={[0.2,0.1+0.05*k,0.2]} c="#f3d58a" o={0.2}/>)}</group>);
const Plane:React.FC<any>=({p=[0,0,0],ry=0,s=1})=>(<group position={p} rotation={[0,ry,0]} scale={s}><K.Cy p={[0,0.3,0]} r1={0.14} r2={0.1} h={1.6} c="#e8ebf0" r={[0,0,Math.PI/2]}/><K.B p={[0,0.3,0]} s={[0.35,0.03,1.6]} c="#c9d0da"/><K.B p={[-0.7,0.45,0]} s={[0.25,0.3,0.04]} c={D.red}/><K.B p={[-0.7,0.32,0]} s={[0.2,0.03,0.6]} c="#c9d0da"/></group>);

// ---------- 机（全場面の床） ----------
const Table:React.FC<any>=({c='#262d38'})=>(<group><K.B p={[0,-0.05,0]} s={[40,0.1,30]} c={c} rad={0}/>{Array.from({length:21},(_,k)=><K.B key={k} p={[-20+k*2,0.001,0]} s={[0.01,0.002,30]} c="#2f3743" rad={0}/>)}</group>);
export const Justice2:React.FC<any>=({p=[0,0,0],s=1,blind=1,rot=0})=>(<group position={p} rotation={[0,rot,0]} scale={s}>
  <K.B p={[0,0.4,0]} s={[1.1,0.8,1.1]} c="#d9d3c6"/><K.Cone p={[0,1.75,0]} r={0.5} h={1.8} c="#ece7dc"/><K.Cy p={[0,2.75,0]} r1={0.2} r2={0.28} h={0.5} c="#ece7dc"/><K.Sp p={[0,3.2,0]} r={0.24} c="#efeae0"/><K.Sp p={[0,3.3,-0.05]} r={0.25} c="#cfc2a0"/>
  {blind>0&&<group position={[0,3.22,0]}><K.Tor r={0.25} t={0.045} c="#b0342c" rot={[Math.PI/2,0,0]}/></group>}
  <K.Cy p={[-0.38,2.75,0.15]} r1={0.07} h={0.7} r={[0.5,0,0.9]} c="#ece7dc"/><K.Cy p={[0.4,2.5,0.12]} r1={0.07} h={0.6} r={[0.3,0,-0.4]} c="#ece7dc"/>
  <group position={[-0.75,3.05,0.3]}><K.Cy r1={0.025} h={0.5} c={D.gold}/><K.B p={[0,0.25,0]} s={[0.9,0.03,0.03]} c={D.gold}/>{[-0.42,0.42].map(x=><K.Cy key={x} p={[x,-0.05,0]} r1={0.13} r2={0.09} h={0.04} c={D.gold}/>)}</group>
  <K.B p={[0.55,2.6,0.25]} s={[0.05,1.1,0.08]} c="#cfd6de" metal={0.6} rough={0.3}/></group>);

// ---------- 場面 ----------
type A={i:number;f:number;g:number;T:number;A:(s:string,o?:number)=>number};
const crowd=(n:number,cols:number,gap:number,f:(q:any)=>any)=>Array.from({length:n},(_,k)=>{const r=Math.floor(k/cols),c=k%cols;return f({k,x:(c-(cols-1)/2)*gap,z:(r-(Math.ceil(n/cols)-1)/2)*gap});});
const PCOL=['#8fb3d9','#e3a0b0','#a8cf98','#e8cf8a','#b8a8dc'];
const W5=(a:A):any=>{const {i,f,g,T,A:Aw}=a;const t=f/T;switch(i){
 // --- OPENING ---
 case 1:return <><Folder p={[-0.3,0,0]} open={ez(f/25)}><Doc p={[0,0.03,0]} photo stamp={f>Aw('懲役6年')?ez((f-Aw('懲役6年'))/6):0}/></Folder><Gavel p={[1.6,0,0.6]} hit={Math.max(0,Math.sin(cl((f-Aw('懲役6年')+6)/12)*Math.PI))}/></>;
 case 2:case 3:return <><Screen p={[0,0,-0.6]} s={1.4}><group position={[0,-0.1,0]} scale={0.45}><Score10 p={[0,-0.3,0]} lit={i===2?(f>Aw('高')?7:-1):7}/></group></Screen>{i===3&&<K.Lock p={[1.6,0,0.6]} s={0.7}/>}<Doc p={[-1.8,0,0.8]} ry={0.2}/></>;
 case 4:return <><R.BlackBox p={[0,0,-0.3]} s={1.1} peek={false}/>{[[-2,0.8,'#8fb3d9'],[0,1.9,'#e8cf8a'],[2,0.8,'#e3a0b0']].map((q:any,k)=><Pawn key={k} p={[q[0],0,q[1]]} s={1.3} c={q[2]}/>)}</>;
 case 5:return <><Folder p={[0,0,0]} open={1}><Doc p={[0,0.03,0]} photo stamp={1}/></Folder><Stack p={[-2,0,-0.2]} n={14}/><Stack p={[2,0,-0.4]} n={9} ry={0.2}/></>;
 case 6:return <>{crowd(240,24,0.45,({k,x,z})=><Pawn key={k} p={[x,0,z]} s={0.5} c={PCOL[k%5]}/>)}</>;
 case 7:return <><Pawn p={[-1.6,0,0]} s={2.2} c="#d9c9a8"/><K.Orb p={[1.6,1.4,0]} s={0.7} f={g} ring={false}/><K.B p={[0,0.03,0]} s={[0.04,0.04,3]} c="#555d6b"/></>;
 case 8:return <Justice2 p={[0,0,0]} s={1}/>;
 // --- 人間の裁判官 ---
 case 9:return <><Gavel p={[0.6,0,0.2]} s={2.2}/><Folder p={[-1.6,0,0.2]} ry={0.15}/></>;
 case 10:return <>{Array.from({length:8},(_,k)=><Stack key={k} p={[-3.2+k*0.92,0,0]} n={8+((k*5)%9)} s={0.6}/>)}</>;
 case 11:case 12:case 13:case 14:case 15:{const hour=i===11?9:i===12?9.2:i===13?11.8:i===14?13.2:16.5;return <><K.Clock p={[-1.6,0,-0.2]} s={1.2} hour={hour}/><Plate p={[0.2,0,0.9]} full={i===13?0:i===14?1:i===15?0.4:1}/><Stack p={[1.6,0,-0.2]} n={i===11?4:i===12?6:i===13?16:i===14?8:18} s={0.7}/></>;}
 case 16:return <><Stack p={[-1.2,0,0]} n={12} s={0.8}/><Stack p={[1.2,0,0]} n={12} s={0.8} c="#e6d4c6"/></>;
 case 17:return <>{[-2.4,-1.2,0,1.2,2.4].map((x,k)=><Doc key={k} p={[x,0,0]} ry={0.05*(k-2)} s={0.9}/>)}</>;
 case 18:return <><Folder p={[-1.4,0,0]}/><Folder p={[1.4,0,0]}/></>;
 case 19:return <><K.Hourglass p={[-1.4,0,0]} s={0.35} t={0.5}/><K.Hourglass p={[1.4,0,0]} s={1.1} t={0.5}/></>;
 case 20:return <><K.Orb p={[0,1.3,0]} s={0.8} f={g} ring={false}/><Plate p={[-2,0,0.8]} full={0}/><K.Clock p={[2,0,0.2]} s={0.8} hour={13}/></>;
 // --- 正義の女神 ---
 case 21:case 22:case 23:case 25:case 26:case 95:case 96:return <Justice2/>;
 case 24:return <><OldBook p={[0,0,0.6]}/><Jester p={[1.8,0,-0.2]}/><Justice2 p={[-1.8,0,-0.8]} s={0.6}/></>;
 // --- 人間以外の裁き ---
 case 27:case 28:case 29:case 31:return <><Cauldron p={[0,0,0]} g={g}/>{i>=28&&<Scroll p={[0,0,1.9]}/>}{i===29&&<Pawn p={[1.3,0,0.3]} s={1.2} c="#e8e2d4"/>}</>;
 case 30:return <><Cauldron p={[0,0,-0.6]} g={g}/>{Array.from({length:6},(_,k)=><Pawn key={k} p={[-2.5+k,0,1.6+ez((f-Aw('怖くなって'))/25)*1.2]} s={0.9} c="#e8e2d4"/>)}</>;
 case 32:return <><Doc p={[0,0,0]} s={1.6} tint="#e3d4b0" lines={9}/><PigFig p={[2.2,0,-0.4]} ry={-2.4} s={0.9}/></>;
 case 33:return <><PigFig p={[0,0,0]} ry={-2.4} s={1.3}/>{Array.from({length:5},(_,k)=><Pawn key={k} p={[-2.6+k*1.3,0,-1.8]} s={0.8} c="#cfc7b6"/>)}<Gavel p={[2.2,0,1]} hit={Math.max(0,Math.sin(cl((f-Aw('有罪')+6)/12)*Math.PI))}/></>;
 case 34:return <><PigFig p={[-1.2,0,0]} ry={-2.4} s={1.2} dress/><Gloves p={[1.4,0,0.4]}/><K.Coins p={[2.4,0,-0.4]} s={0.9} n={6}/></>;
 case 35:return <K.Scale p={[0,0,0]} s={1.1} tilt={0.6-ez((f-Aw('そして今'))/30)*1.2} L={<PigFig s={0.5} ry={-2.4}/>} R={<K.Orb s={0.35} f={g} ring={false}/>}/>;
 // --- もう裁いている ---
 case 36:return <><Folder p={[0,0,0]} open={1}><Doc p={[0,0.03,0]} photo/></Folder></>;
 case 37:return <Screen p={[-0.6,0,-0.4]} s={1.6}><group scale={0.45}><Score10 p={[0,-0.3,0]} lit={f>Aw('高リスク')?7:-1}/></group></Screen>;
 case 38:return <><R.BlackBox p={[-0.4,0,0]} s={1.1} peek={false}/><K.Lock p={[1.4,0,0.6]} s={0.8}/></>;
 case 39:return <><Doc p={[-1.3,0,0]} s={1.2} stamp={1}/><Doc p={[1.3,0,0]} s={1.2} tint={f>Aw('連邦')?'#c9ccd2':undefined}/></>;
 case 40:return <>{crowd(200,20,0.5,({k,x,z})=><Pawn key={k} p={[x,0,z]} s={0.55} c={PCOL[k%5]}/>)}</>;
 case 41:return <><group position={[0,0.8+Math.abs(Math.sin(g*0.12))*0.8,0]} rotation={[g*0.25,0,0]}><K.Cy r1={0.6} h={0.08} c={D.gold} metal={0.5}/></group>{crowd(30,10,0.6,({k,x,z})=><Pawn key={k} p={[x-0.3,0,z+2]} s={0.5} c={PCOL[k%5]}/>)}</>;
 case 42:case 43:return <>{crowd(40,10,0.62,({k,x,z})=>{const grp=k<20;const red=(grp&&k%20<9)||(!grp&&(k-20)%20<5);return <Pawn key={k} p={[x,0,z+(grp?-0.5:0.5)]} s={0.6} c={grp?'#8a6a50':'#e6d4bc'} hl={red?1:0}/>;})}</>;
 case 44:return <><Score10 p={[0,0,-0.6]} s={0.9} lit={-1}/>{crowd(20,10,0.62,({k,x,z})=><Pawn key={k} p={[x,0,z+1.2]} s={0.55} c={k<10?'#8a6a50':'#e6d4bc'}/>)}</>;
 case 45:case 46:case 47:case 79:case 80:return <K.Scale p={[0,0,0]} s={1.0} tilt={Math.sin(g*0.03)*(i===79?(f>Aw('揺れません')?0.15:1):1)} L={<Pawn s={0.5} c="#8a6a50"/>} R={<Pawn s={0.5} c="#e6d4bc"/>}/>;
 // オランダ
 case 48:case 50:{const n=i===48?3:Math.floor(3+cl(f/(T*0.7))*30);return <>{crowd(48,12,1.0,({k,x,z})=><HouseB key={k} p={[x,0,z]} mark={k<n?1:0} lit={i===50?f<Aw('総辞職'):true}/>)}</>;}
 case 49:return <Doc p={[0,0,0]} s={2.2} miss/>;
 // オーストラリア
 case 51:case 53:return <><K.B p={[0,0.6,-3.2]} s={[2.4,1.2,1.4]} c="#c9ced8"/>{crowd(24,8,1.1,({k,x,z})=><HouseB key={k} p={[x,0,z+0.8]} s={0.8}/>)}{Array.from({length:14},(_,k)=>{const q=((g*0.01+k*0.11)%1);const hx=-3.85+(k%8)*1.1,hz=-0.3+Math.floor((k%24)/8)*1.1;return <Envelope key={k} p={[hx*q,0.3+Math.sin(q*Math.PI)*2,-3.2+(hz+3.2)*q]} r={[0.3,q*4,0]} s={0.6}/>;})}</>;
 case 52:return <><K.Bars p={[-4.2,0,0]} vals={[0.4,1.8,0.2,1.4,0.6,1.6]} s={0.8}/><K.Bars p={[4.2,0,0]} vals={[1,1,1,1,1,1]} s={0.8} colors={[D.red,D.red,D.red,D.red,D.red,D.red]}/></>;
 // イギリス
 case 54:case 55:case 57:return <><Machine p={[-1.2,0,-0.6]} g={g}/>{Array.from({length:8},(_,k)=><Doc key={k} p={[0.8+(k%4)*0.55,0.01*k,0.9+Math.floor(k/4)*0.6]} ry={0.2*Math.sin(k)} s={0.45} tint={i===57?'#d9d2c4':undefined} stamp={i===57?1:0}/>)}</>;
 case 56:return <><Machine p={[1.8,0,-0.6]} g={g} out={false}/>{[2014,2015,2016,2017,2018,2019].map((y,k)=><Stack key={y} p={[-3+k*0.85,0,0.4]} n={6+k} s={0.55} c={['#e9e4d6','#e2dccb','#dad3c0','#d2cab5','#cac1aa','#c2b8a0'][k]}/>)}</>;
 // アマゾン
 case 58:case 60:return <>{Array.from({length:10},(_,k)=><Stack key={k} p={[-3.6+k*0.8,0,-0.3]} n={6+(k*3)%8} s={0.55} c={k%3===1?'#e3e7ee':'#ebe7dc'}/>)}<K.Laptop p={[0,0,1.6]} s={1.6}/></>;
 case 59:return <><Doc p={[-0.9,0,0.1]} s={1.3} photo stamp={f>Aw('点数を下げ')?1:0}/><Stars p={[1.4,0,0.2]} n={f>Aw('点数を下げ')?2:4}/></>;
 // 中国
 case 61:case 62:case 63:return <><Screen p={[-0.8,0,-0.6]} s={1.3}><K.Orb p={[0,0,0.1]} s={0.22} f={g} ring={false}/></Screen><Stack p={[1.6,0,0.6]} n={i===63?Math.floor(2+cl(f/T)*14):i===62?4:2} s={0.7}/><Gavel p={[0.4,0,1.4]}/></>;
 // コロンビア
 case 64:return <><K.Laptop p={[-1.4,0,-0.2]} s={1.7}/><Doc p={[1.2,0,0.2]} s={1.2}/></>;
 case 65:return <>{Array.from({length:7},(_,k)=><Doc key={k} p={[-3+k,0,0]} s={0.85} tint={k>=5&&f>Aw('2ページ')-10?'#bcd2f2':undefined}/>)}</>;
 // アメリカの弁護士
 case 66:case 67:return <>{Array.from({length:6},(_,k)=><Doc key={k} p={[-1.8+(k%3)*1.8,0,-0.8+Math.floor(k/3)*1.7]} ry={0.15*Math.sin(k*2)} s={1.1} stamp={i===67&&f>Aw('存在しない')+k*4?1:0}/>)}</>;
 case 68:return <><Gavel p={[-1.2,0,0]} s={2} hit={Math.max(0,Math.sin(cl((f-6)/14)*Math.PI))}/><K.Bills p={[1.4,0,0.2]} s={0.9} n={5}/></>;
 // エア・カナダ
 case 69:case 70:return <><Plane p={[0.8,0.6,0.2]} ry={0.5} s={1.6}/><K.Orb p={[-2.0,1.0,-0.4]} s={0.45} f={g} ring={false}/></>;
 case 71:return <><Gavel p={[-1.2,0,0]} s={2} hit={Math.max(0,Math.sin(cl((f-Aw('驚くべき')+6)/12)*Math.PI))}/><K.Bills p={[1.4,0,0.2]} s={0.9} n={2}/></>;
 case 72:return <><K.Orb p={[-1.2,1.2,0]} s={0.6} f={g} ring={false}/><Gavel p={[1.4,0,0.2]} s={1.6}/></>;
 // 反論
 case 73:return <>{crowd(30,10,0.6,({k,x,z})=><Pawn key={k} p={[x,k===14?0.25+0.25*Math.sin(cl(f/12)*Math.PI/2):0,z]} s={0.6} c={k===14?'#f2b632':'#6b7486'}/>)}</>;
 case 74:return <><K.Orb p={[0,1.3,0]} s={0.8} f={g} ring={false}/><K.Clock p={[-2,0,0.4]} s={0.8} hour={(g/30)%12}/></>;
 case 75:case 76:return <><Folder p={[-1.0,0,0]} ry={0.1}><Doc p={[0,0.03,0]}/></Folder><K.Lock p={[1.4,0,0.2]} s={1.0}/>{i===76&&<K.Hourglass p={[2.8,0,-0.6]} s={0.6} t={0.3}/>}</>;
 case 77:case 78:{const n=i===77?3:Math.floor(3+cl(f/T)*9);return <><K.Orb p={[2.2,1.3,0]} s={0.7} f={g} ring={false}/>{Array.from({length:n},(_,k)=><Stack key={k} p={[-3+(k%4)*1.0,0,-0.8+Math.floor(k/4)*1.2]} n={6} s={0.5}/>)}</>;}
 default:return null;}};

// AIを裁くAI（81〜86）・証拠（87,88,99）・現実チェック背景（89〜94）・オチ（97,98）・ED（100,101）
const W5b=(a:A):any=>{const {i,f,g,T,A:Aw}=a;switch(i){
 case 81:case 82:case 86:return <><K.Orb p={[0,1.4,-0.6]} s={i===86?1.1:0.8} f={g} ring={false} evil={i===86&&f>T*0.5}/>{i===86&&crowd(60,15,0.5,({k,x,z})=><Pawn key={k} p={[x,0,z+2.4]} s={0.45} c="#6b7486"/>)}</>;
 case 83:case 84:return <><K.Orb p={[0,1.4,-1.2]} s={0.6} f={g} ring={false}/>{[-1.5,1.5].map((x,k)=><group key={k}><Doc p={[x,0,0.8]} s={1.0} tint={k?'#cfd9ea':'#e5dcc8'}/>{i===84&&k===0&&f>T*0.4&&<K.Tor p={[x,0.05,0.8]} r={0.9} t={0.06} c={D.green} rot={[Math.PI/2,0,0]}/>}</group>)}</>;
 case 85:return <><K.Orb p={[0,1.4,-1.2]} s={0.6} f={g} ring={false}/>{Array.from({length:24},(_,k)=>{const q=((g*0.02+k*0.13)%1);return <K.Tor key={k} p={[-3.5+(k%8),3.5-q*3.4,0.4+Math.floor(k/8)*0.9]} r={0.22} t={0.04} c={D.green} rot={[Math.PI/2,0,0]}/>;})}</>;
 case 87:case 88:case 99:return <><OldBook p={[-2.2,0,-0.4]} ry={0.2}/><Stack p={[0,0,-0.8]} n={10} s={0.8}/><K.Phone p={[1.8,0,0.4]} s={0.9} rx={-0.9}/></>;
 case 89:case 90:case 91:case 92:case 93:case 94:return <><Folder p={[-1.8,0,0]} ry={0.2}/><Stack p={[1.2,0,-0.2]} n={8} s={0.8}/><Gavel p={[0,0,1.4]}/></>;
 case 97:case 98:return <><K.Doll p={[0,0,0]} kind="m" body="#f2f0ea" s={1.4} face={i===98?'sad':'normal'}/>{i===98&&<group position={[0,1.92,0.02]}><K.Tor r={0.42} t={0.07} c="#b0342c" rot={[Math.PI/2,0,0]}/></group>}</>;
 case 100:return <K.Scale p={[0,0,0]} s={1.0} tilt={Math.sin(g*0.03)*0.6} L={<Pawn s={0.5} c="#d9c9a8"/>} R={<K.Orb s={0.3} f={g} ring={false}/>}/>;
 case 95:case 96:return <Justice2/>;
 case 101:return <><K.Orb p={[0,1.4,-0.6]} s={0.7} f={g} ring={false}/><Folder p={[-2,0,0.6]}/><Gavel p={[2,0,0.6]}/></>;
 default:return null;}};

// カメラ：各場面ごとに少し寄る。数字パネルが右に出る場面は被写体を左に寄せる
const PANEL=new Set([2,10,11,12,13,14,15,18,37,39,41,43,44,46,50,53,55,65]);
const WIDE=new Set([6,40,48,50,51,52,53,86]);
const TALL=new Set([8,21,22,23,25,26,95,96]);
export const cam5=(i:number,f:number,T:number)=>{const t=ez(f/T);const dx=PANEL.has(i)?1.7:0;
  if(TALL.has(i)){const close=[22,23,26,96].includes(i);return {cam:[0.6-0.4*t,close?3.3:2.8,close?4.2-0.6*t:6.4-0.8*t],look:[0,close?3.0:2.2,0],fov:34};}
  if(i===97||i===98)return {cam:[0,2.0,4.6-0.5*t],look:[0,1.5,0],fov:32};
  if(WIDE.has(i))return {cam:[dx+0.8-1.6*t,7.5,9.5-0.6*t],look:[dx,0,0],fov:38};
  if([45,46,47,79,80,100,35].includes(i))return {cam:[dx+1.2-0.8*t,3.6,7.0-0.6*t],look:[dx,1.8,0],fov:36};
  if([27,28,29,30,31].includes(i))return {cam:[1.6-1.2*t,i===31?2.6:3.8,6.0-0.6*t],look:[0,i===31?1.8:0.9,0.4],fov:38};
  if([4,7,81,82,72,74].includes(i))return {cam:[0.8-0.6*t,3.0,6.2-0.6*t],look:[0,1.0,0],fov:36};
  return {cam:[dx+1.0-0.8*t,3.9,4.9-0.6*t],look:[dx,0.35,0],fov:36};};
export const World5:React.FC<A>=(a)=>{const w=a.i>=81?W5b(a):W5(a);return <><Table/>{w}</>;};
