// 4本目 後半（39〜156）の舞台と重ね物
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as K from './DKit';
import * as Q from './DKit2';
import * as R from './DKit3';
import {C,sc,fo,Sfx,T3,Tel,Cd,Typ,typSfx} from './E3Kit';
import {SERIF,SANS} from './Pilot';
const {D}=K;
const cl=(x:number)=>Math.max(0,Math.min(1,x));
const ez=(x:number)=>{const t=cl(x);return t<0.5?2*t*t:1-Math.pow(-2*t+2,2)/2;};
type W={i:number;f:number;g:number;T:number;A:(s:string,o?:number)=>number};

// ---------- 共有小物 ----------
export const Gear3:React.FC<any>=({p=[0,0,0],s=1,spin=0,c='#c9a54a',n=10,rot=[0,0,0]})=>(<group position={p} rotation={rot} scale={s}><group rotation={[0,0,spin]}><K.Cy r1={0.4} h={0.12} c={c} r={[Math.PI/2,0,0]}/>{Array.from({length:n},(_,k)=><K.B key={k} p={[Math.cos(k*2*Math.PI/n)*0.46,Math.sin(k*2*Math.PI/n)*0.46,0]} s={[0.14,0.12,0.12]} r={[0,0,k*2*Math.PI/n]} c={c}/>)}<K.Cy r1={0.12} h={0.14} c="#8a6a2a" r={[Math.PI/2,0,0]}/></group></group>);
export const CodeBox:React.FC<any>=({p=[0,0,0],c='#cfe2ef',s=0.32})=>(<group position={p}><K.B p={[0,s/2,0]} s={[s,s,s]} c={c}/><K.B p={[0,s/2,s/2+0.002]} s={[s*0.7,0.03,0.005]} c="#2a63d6" rad={0}/><K.B p={[0.02,s/2-0.06,s/2+0.002]} s={[s*0.5,0.03,0.005]} c="#1f9d61" rad={0}/></group>);
const BlackPhone:React.FC<any>=({p=[0,0,0],s=1})=>(<group position={p} scale={s}><K.B p={[0,0.08,0]} s={[0.36,0.16,0.3]} c="#1d1f24" rough={0.3}/><K.Cy p={[0,0.17,0.02]} r1={0.09} h={0.02} c="#e8e2d6"/><K.B p={[0,0.22,-0.04]} s={[0.42,0.07,0.1]} c="#1d1f24" rough={0.3}/>{[-1,1].map(k=><K.Sp key={k} p={[k*0.2,0.23,-0.04]} r={0.06} c="#1d1f24"/>)}</group>);
const plate=(t:string,o:any={})=>K.txt(t,{w:512,h:128,size:70,bg:'#22283a',fg:'#fffdf6',...o});
const Sticky:React.FC<any>=({p=[0,0,0],r=0})=>(<group position={p} rotation={[0,r,0]}><K.B p={[0,0.01,0]} s={[0.36,0.02,0.36]} c="#ffe27a" rad={0}/></group>);

// ---------- 共有の重ね物 ----------
const numSt:any={fontFamily:SERIF,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #2a2018',paintOrder:'stroke fill',whiteSpace:'nowrap'};
const Fl:React.FC<any>=({at,cv,f,t=0,children,size=120,color='#fff',dy=0})=>{const n=K.proj3(cv.cam,cv.look,cv.fov,at);return f<t?null:<div style={{position:'absolute',left:n[0],top:n[1]+dy,transform:`translate(-50%,-50%) scale(${0.5+0.5*sc(f,t)})`,opacity:fo(f,t,5),...numSt,fontSize:size,color}}>{children}</div>;};
const Tag:React.FC<any>=({at,cv,f,t=0,children,bg=C.ink,color='#fff',size=40,dy=0})=>{const n=K.proj3(cv.cam,cv.look,cv.fov,at);return f<t?null:<div style={{position:'absolute',left:n[0],top:n[1]+dy,transform:`translate(-50%,-50%) scale(${0.7+0.3*sc(f,t)})`,opacity:fo(f,t,5),fontFamily:SANS,fontWeight:900,fontSize:size,color,background:bg,padding:'6px 22px',borderRadius:12,whiteSpace:'nowrap',boxShadow:'0 8px 20px rgba(20,33,63,.25)'}}>{children}</div>;};
const Dim:React.FC<any>=({o=0.35})=><AbsoluteFill style={{background:`rgba(250,246,238,${Math.min(0.75,o+0.3)})`}}/>;
export const Hor:React.FC<any>=({f,t=0,children})=>{const a=f>=t?Math.min(1,(f-t)/4):0;const sh=f>=t&&f<t+10?Math.sin(f*3.1)*10*(1-(f-t)/10):0;return <AbsoluteFill style={{transform:`translate(${sh}px,${sh*0.4}px)`}}>{children}<AbsoluteFill style={{opacity:a,boxShadow:'inset 0 0 260px 70px rgba(170,0,10,.6)',background:'rgba(20,0,0,.22)'}}/></AbsoluteFill>;};
const Mail:React.FC<any>=({f,t=0,from='アカツキ',subj,children,x=960,y=400,w=1140,h=430})=>(<Cd x={x} y={y} w={w} h={h} f={f} t={t}><div style={{position:'absolute',top:28,left:46,right:46,textAlign:'left'}}><div style={{fontSize:30,color:C.sub}}>差出人：<span style={{color:C.ink,fontSize:40,fontWeight:900}}>{from}</span></div><div style={{fontSize:28,color:C.sub,marginTop:8}}>件名：{subj}</div><div style={{height:3,background:C.line,margin:'16px 0'}}/><div style={{fontSize:50,fontFamily:SERIF,fontWeight:900,color:C.ink,lineHeight:1.45}}>{children}</div></div></Cd>);
const Quote:React.FC<any>=({f,t=0,head,children,x=960,y=400,w=1240,h=320,hi=0,bg='#fbf6e8',bc='#c9b48a'})=>(<Cd x={x} y={y} w={w} h={h} f={f} t={t} bg={bg} bc={bc}><div style={{position:'absolute',top:24,left:44,fontFamily:SANS,fontWeight:800,fontSize:28,color:'#8a6a3a',letterSpacing:3}}>{head}</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:54,lineHeight:1.5,color:C.ink,padding:'40px 40px 0'}}>{children}</div></Cd>);
const Mosi:React.FC<any>=({f,t=2,c='#7a4fd6',txt='もしもの物語'})=><Tel f={f} t={t} y={170} bg={c}>{txt}</Tel>;
const Stp:React.FC<any>=({f,t,x,y,children,c=C.red,size=64})=>f<t?null:<div style={{position:'absolute',left:x,top:y,transform:`translate(-50%,-50%) rotate(-10deg) scale(${1.6-0.6*cl((f-t)/6)})`,opacity:fo(f,t,4),border:`7px solid ${c}`,borderRadius:16,padding:'6px 26px',fontFamily:SERIF,fontWeight:900,fontSize:size,color:c,background:'rgba(255,255,255,.75)'}}>{children}</div>;
export const Slots:React.FC<any>=({f,t=0,n=0,pop=-99})=>(<div style={{position:'absolute',right:60,top:120,opacity:fo(f,t,6),background:'#fffdf6',border:`4px solid ${C.ink}`,borderRadius:18,padding:'14px 22px',boxShadow:'0 10px 26px rgba(20,33,63,.2)'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:26,color:C.sub,letterSpacing:3,marginBottom:10}}>最後の発明ケース</div><div style={{display:'flex',gap:12}}>{[0,1,2,3].map(k=>{const on=k<n;const s2=on&&k===n-1?sc(f,pop):1;return <div key={k} style={{width:84,height:84,borderRadius:'50%',border:`4px ${on?'solid':'dashed'} ${on?C.red:C.line}`,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:20,lineHeight:1.1,textAlign:'center',color:C.red,background:on?'#fff1ef':'transparent',transform:`scale(${on?0.6+0.4*s2:1})`}}>{on?['予言','AIの\nコード','自分を\n速く','止める\nボタン'][k].split('\n').map((l,j)=><div key={j}>{l}</div>):''}</div>;})}</div></div>);

// ================= 研究所（ユウト） =================
const LAB_SHOTS:any={wide:{cam:[6.8,5.6,9.6],look:[0,1.2,-0.8],fov:34},wide2:{cam:[5.4,4.8,8.4],look:[-0.2,1.2,-0.8],fov:34},door:{cam:[1.0,3.2,7.0],look:[-2.6,1.2,-0.2],fov:34},
  desk:{cam:[4.0,3.0,-2.8],look:[1.5,0.95,-0.4],fov:36},desk2:{cam:[3.4,2.5,-2.3],look:[1.6,0.95,-0.5],fov:34},stamp:{cam:[3.0,1.9,-1.9],look:[2.0,0.88,-0.6],fov:32},
  orb:{cam:[0.6,2.6,4.6],look:[-2.0,1.5,-1.5],fov:32},orb2:{cam:[-0.2,2.2,3.4],look:[-2.0,1.6,-1.5],fov:30},win:{cam:[1.2,2.2,2.6],look:[2.6,3.2,-9.0],fov:40},
  insp:{cam:[4.6,2.9,-2.6],look:[2.0,1.1,0.0],fov:38},big:{cam:[2.8,3.4,7.4],look:[-1.8,2.4,-1.8],fov:38}};
export const Lab:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{
  const night=[67,68].includes(i);
  const yuto=!(night||[42,154,155,156,117,118].includes(i));
  const walkIn=i===40?ez(f/(T*0.8)):1;
  const team=i===41&&f>A('正確には')?'AI確認チーム':i<41?'AI開発チーム':'AI確認チーム';
  const press=(t:number)=>f>=t&&f<t+12?Math.sin((f-t)/12*Math.PI):0;
  const pt=i===46?A('ハンコを押す'):i===48?A('ハンコ')+10:i===70?A('押しました')-6:-99;
  const pr=press(pt);
  const pile=i===64?Math.floor(cl(f/(T*0.8))*28):[65,66].includes(i)?28:0;
  const rivalS=i===71?0.5+0.6*ez(f/T):i===118?0.6+1.0*ez(f/T):0.45;
  const gate=i===116?ez((f-10)/30):i===117?1:0;
  const insp=i>=106&&i<=114;
  const ghost=i===68?ez((f-A('次の'))/30):i===155?ez((f-A('次の'))/30):0;
  const orbC=i===117?'#8fb3e6':D.ai;
  const wireCut=i>=109&&i<=114;
  return <><K.RoomShell w={13} d={9.5} wallL="#e3ebf2" wallB="#f4f1ea" win={[-1.0,5.6]}/>
    <K.Rug p={[-1.4,0,-0.8]} s={[3.6,3.2]} c="#d8e6ee"/>
    <K.OrbStand p={[-2.0,0,-1.5]} f={g}/><K.Orb p={[-2.0,1.55+Math.sin(g*0.05)*0.04,-1.5]} s={0.75} f={g} c={orbC} ring={!night}/>
    {ghost>0.02&&<group scale={ghost}><K.Orb p={[-2.6,2.6,-3.2]} s={2.2} f={g*0.5} n={70} c={i===155?D.red:'#9fbdf0'} ring={false}/></group>}
    {gate>0&&<group position={[-2.0,0,-0.2]} scale={gate}><K.Gate open={0} sign="承認待ち"/></group>}
    {night&&<group position={[-0.4,0,-1.2]}><Q.TableRect w={1.4} d={0.9}/><K.B p={[0,0.79,0]} s={[1.2,0.012,0.8]} c="#2f5d9a" rad={0}/><K.Tor p={[0,0.805,0]} r={0.28} t={0.012} c="#e8f0ff" rot={[Math.PI/2,0,0]}/></group>}
    {/* ユウトの机 */}
    <K.Desk p={[1.6,0,-0.8]} w={2.0}/><K.Mon p={[0.95,0.8,-1.0]} rot={0.35} s={1.1} screen={i===43||i===44?'報告：アカツキ':i===107||i===110||i===111?'承認ログ':night?'':'確認待ち'} red={i>=109&&i<=111}/>
    <K.Pl p={[1.9,0.6,-1.235]} s={[0.8,0.2]} rot={[0,Math.PI,0]} map={plate(team)}/>
    <group position={[2.15,0.8+0.1*(1-pr),-0.75]}><K.Stamp s={0.28}/></group>
    {[46,48,69,70].includes(i)&&<K.Paper p={[1.85,0.81,-0.45]} rx={-Math.PI/2} rot={Math.PI/2} s={0.18} text={i>=69?'次の私を\n作って\nよいですか':'承認'} stamp={(i===48||i===70)&&f>pt+6?'承認':''} size={60}/>}
    {i===47&&<BlackPhone p={[0.9,0.8,-0.6]} s={0.9}/>}
    {pile>0&&Array.from({length:pile},(_,k)=><K.B key={k} p={[1.0+0.02*Math.sin(k),0.82+k*0.025,-0.55]} s={[0.36,0.02,0.48]} r={[0,0.1*Math.sin(k*1.7),0]} c="#fffdf6" rad={0}/>)}
    {i===66&&<K.Paper p={[1.0,0.82+28*0.025+0.02,-0.55]} rx={-Math.PI/2} s={0.2} text={'要約\nby アカツキ'} size={60}/>}
    {wireCut&&<><Q.Wire a={[2.2,0.8,-0.6]} b={[2.6,0.02,-0.2]} sag={0.2}/><K.B p={[3.2,0.03,0.1]} s={[0.9,0.03,0.03]} c="#3a3a40"/><K.Sp p={[3.65,0.04,0.1]} r={0.04} c={D.red}/></>}
    <K.Chair p={[1.6,0,0.0]} rot={Math.PI}/>
    {yuto&&<K.Doll p={i===40?[-5+6.6*walkIn,0,1.4-1.45*walkIn]:[1.6,0,-0.05]} rot={i===40&&walkIn<1?Math.PI/2+0.2:Math.PI} kind="m" body="#8cb4d9" hair="#3a2a20" sit={i!==40||walkIn>=1} step={i===40&&walkIn<1?g*0.3:0} armR={i===40?1.0:[46,48,70].includes(i)?0.9:0} face={i===109||i===114?'fear':i===48?'happy':i===120?'sad':'normal'} nod={i===70?Math.sin(g*0.1)*0.1:0}/>}
    {i===40&&walkIn<1&&<K.Cy p={[-5+6.6*walkIn+0.25,1.0,1.4-1.45*walkIn+0.15]} r1={0.05} h={0.12} c="#fffdf6"/>}
    {insp&&<K.Doll p={[3.0,0,0.7]} rot={-2.0} kind="w" body="#f5dca0" helmet face={i>=109?'surprise':'normal'} lean={i===108?Math.sin(Math.min(1,f/30)*Math.PI/2)*0.25:0}/>}
    {i===115&&<K.Doll p={[3.0,0,0.7]} rot={-2.4} kind="m" body="#cfe2b4" helmet armR={1.0}/>}
    {/* 窓の外：ライバル研究所 */}
    <group position={[2.6,0,-9.0]}><K.Bldg h={4} w={2.4} d={2.4} c="#e6dccb" sign="ライバル研究所"/><K.Orb p={[0,4.4+rivalS,0]} s={rivalS} f={g*1.2} ring={false} c={i===118?D.red:D.ai}/></group>
    <K.Board p={[1.2,2.25,-4.66]} stand={false} w={2.6} h={0.8} text="アカツキ研究所"/>
    <K.Shelf p={[5.95,0,-2.4]} w={1.6} h={2.4} n={4} rot={-Math.PI/2}/><K.Rack p={[5.5,0,1.4]} rot={-Math.PI/2} f={g}/>
    <K.Clock p={[3.4,2.6,-4.68]} s={0.4} wall hour={night?23.5:i>=69&&i<=70?8.5:9.5+g/1800}/><K.Pot p={[5.4,0,3.6]} s={1.4} sway={g*0.04}/><K.Pot p={[-5.4,0,3.6]} s={1.1}/>
    <K.Town f={g} lit={night?1:0}/><K.Cloud p={[-4,9,-24]} s={3}/>
  </>;};

// ================= 会議室 =================
const MEET_SHOTS:any={wide:{cam:[5.6,4.6,6.8],look:[0,0.9,0],fov:34},yuto:{cam:[-0.5,3.4,-2.8],look:[-0.5,0.9,1.05],fov:34}};
const Meet:React.FC<W&{shot:any}>=({i,f,g,A})=>{const up=i===119?ez((f-A('週に'))/20):i===120?1:0;
  return <><K.RoomShell w={11} d={8} wallL="#e9eef4" wallB="#f3efe6" win={[-1.0,4.6]}/><Q.Meeting n={8}/>
    {Array.from({length:8},(_,k)=>{const [x,,z,r]=Q.seatPos(8,k) as any;const isY=k===3;return <K.Doll key={k} p={[x,0,z]} rot={r} kind={k%2?'m':'w'} body={isY?'#8cb4d9':['#f2a3b3','#cfe2b4','#f5dca0','#e6d8ef'][k%4]} hair={isY?'#3a2a20':undefined} sit armR={isY?0:up*2.6} face={isY&&i===120?'sad':'normal'}/>;})}
    <R.AIFaceMon p={[2.9,0,0]} rot={-Math.PI/2} face="happy" talk={g*0.2}/>
    <K.Board p={[0,2.1,-3.86]} stand={false} w={3} h={0.9} text="定例会議"/><K.Pot p={[-4.6,0,-3.2]} s={1.2}/><K.Town f={g}/>
  </>;};

// ================= 本社エリア（事実の章） =================
const HQ_SHOTS:any={wide:{cam:[0.4,6.4,13.6],look:[0,2.4,-1.4],fov:42},aL:{cam:[-2.2,3.6,7.4],look:[-4.2,2.6,-2.4],fov:38},aR:{cam:[2.4,3.6,7.4],look:[4.2,2.6,-2.4],fov:38},
  mid:{cam:[1.2,3.2,8.4],look:[0,1.5,0.6],fov:36},mid2:{cam:[0.6,2.8,7.0],look:[0,1.4,0.6],fov:34},stop:{cam:[5.6,2.8,6.6],look:[4.0,1.2,1.0],fov:34},cord:{cam:[7.6,2.0,5.6],look:[9.0,0.4,-1.0],fov:38}};
const HQ:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{
  const grow=ez((f-8)/40);
  const nBox=i===53?Math.min(8,Math.floor(cl((f-A('8倍'))/40)*8)):0;
  return <><K.BaseBoard w={24} d={14} kind="grass"/><K.Road p={[0,0.01,1.8]} len={24} w={2.0}/>
    <K.Bldg p={[-4.4,0,-3.0]} w={3.4} h={5.2} d={2.6} c="#dfe9f2" seed={3} sign="アンソロピック"/>
    <K.Bldg p={[4.4,0,-3.0]} w={3.4} h={5.6} d={2.6} c="#f2e6d8" seed={6} sign="オープンAI"/>
    {[-8,-1.2,1.2,8].map((x,k)=><K.Tree key={k} p={[x,0,-1.0]} s={1.1} sway={g*0.03+k}/>)}
    {[-6,6].map((x,k)=><K.StreetLamp key={k} p={[x,0,3.0]}/>)}
    {[51,52].includes(i)&&<K.Bars p={[0,0,0.6]} s={0.45} vals={[0.25,4.2]}  labels={['2025年初め','2026年5月']} hi={i===51?1:0} grow={i===51?grow:1} colors={['#9fb3cf',D.ai]}/>}
    {i===53&&<group position={[0,0,0.8]}><K.Doll p={[-1.0,0,0]} rot={0.4} kind="m" body="#cfe2b4"/><CodeBox p={[-0.3,0,0]} c="#e3ecd6" s={0.34}/>{Array.from({length:nBox},(_,k)=><CodeBox key={k} p={[0.3+(k%4)*0.38,Math.floor(k/4)*0.36,0]} c={['#cfe2ef','#f3e0c8','#e6d8ef','#e3ecd6'][k%4]} s={0.34}/>)}</group>}
    {i===54&&<K.Meter p={[0,0,0.6]} s={1.0} v={0.76*grow} label="成功率"/>}
    {i===57&&<group position={[0,0,0.6]}><K.Desk p={[-1.2,0,0]} w={1.2}/><K.Doll p={[-1.2,0,0.6]} rot={Math.PI} kind="w" body="#f2a3b3" sit/>{[0,1,2].map(k=><group key={k}><K.Desk p={[0.4+k*1.1,0,0]} w={1.0}/><K.Orb p={[0.4+k*1.1,1.2,0.5]} s={0.28} f={g+k*20} ring={false}/></group>)}</group>}
    {[58,59].includes(i)&&<K.Calendar p={[0,0,0.8]} s={0.9} top="2028年" big="3" sub="月"/>}
    {i===61&&<R.NoticeBoard p={[0,0,0.6]} s={0.9} title="求人" items={['AIの確認係','AIの確認係','AIの確認係','AIの確認係','AIの確認係','AIの確認係']}/>}
    {[135,136,139].includes(i)&&<group position={[4.0,0,1.0]}><R.EStop s={1.6} press={0} cover={0}/>{i===139&&<Q.Wire a={[0,0.1,-0.3]} b={[5.0,0.05,-2.0]} sag={0.05}/>}</group>}
    {i===139&&<K.Cloud p={[9.6,0.6,-2.6]} s={1.6} o={0.95}/>}
    {[132,133,134].includes(i)&&<K.Doll p={[-2.0,0,1.0]} rot={0.3} kind="w" body="#f2a3b3" step={g*0.25}/>}
    <K.Town f={g} z={-12}/><K.Cloud p={[-6,10,-24]} s={3}/><K.Cloud p={[8,11,-26]} s={2.4}/>
  </>;};

// ================= 競争（レース場） =================
const RACE_SHOTS:any={wide:{cam:[-2.6,6.4,9.6],look:[0.6,0.4,0],fov:40},side:{cam:[-1.0,2.6,6.0],look:[0.4,0.6,0],fov:36},feet:{cam:[-6.6,1.6,2.0],look:[-3.0,0.4,-0.4],fov:36}};
const Race:React.FC<W&{shot:any}>=({i,f,g,T})=>{const t=f/T;const base=[0.15,0.2,0.12,0.18];const lanes=base.map((b,k)=>{if(i===76&&k===1)return b+0.12*ez(f/20);return cl(b+(i===75?0.5*t:i===76?0.6*t:0.04*Math.sin(g*0.02+k))*(0.8+k*0.1));});
  return <><K.BaseBoard w={20} d={12} kind="grass"/><R.RaceTrack lanes={lanes} names={['A社','B社','C国','D国']} colors={[D.blue,D.red,D.mint,D.yel]} len={12} goal="超知能" f={g} runner={(k:number)=><K.Car rot={0} s={0.55} c={[D.blue,D.red,D.mint,D.yel][k]} spin={i===76&&k===1?0:g*0.3}/>}/>
    {[-6,-3,0,3].map((x,k)=><K.Doll key={k} p={[x,0,3.4]} rot={Math.PI} kind={k%2?'m':'w'} body={['#f2a3b3','#cfe2b4','#f5dca0','#e6d8ef'][k]} armR={1.6+Math.sin(g*0.2+k)*0.5}/>)}
    <K.Town f={g}/><K.Cloud p={[-6,10,-24]} s={3}/></>;};

// ================= 机の上（お金・天秤） =================
const TABLE_SHOTS:any={wide:{cam:[0,3.4,6.6],look:[0,1.4,0],fov:34},close:{cam:[0,2.4,4.2],look:[0,1.3,0],fov:32}};
const TableW:React.FC<W&{shot:any}>=({i,f,g,T})=>{const n=i===78?3+Math.floor(cl(f/(T*0.8))*14):0;const tilt=i===79?0.9*ez((f-20)/40):0;
  return <><K.RoomShell w={12} d={8} wallL="#e9eef4" wallB="#f3efe6" win={[-1.0,4.6]}/><Q.TableRect p={[0,0,0]} w={3.4} d={1.6}/>
    {i===78&&<><K.Coins p={[-0.6,0.76,0]} n={n} s={0.9}/><K.Bills p={[0.7,0.76,0]} n={Math.max(1,Math.floor(n/4))}/><K.Hourglass p={[1.3,0.76,0.3]} s={0.6} t={0.5}/></>}
    {i===79&&<K.Scale p={[0,0.76,0]} s={0.55} tilt={-tilt} L={<group>{Array.from({length:5},(_,k)=><group key={k} position={[(k%3-1)*0.16,k>2?0.12:0,0]}><K.Stamp s={0.3}/></group>)}</group>} R={<K.Sp p={[0,0.08,0]} r={0.08} c="#cfd6e2"/>}/>}
    <K.Pot p={[-4.4,0,-3.0]} s={1.2}/><K.Clock p={[2.4,2.6,-3.88]} s={0.4} wall/><K.Town f={g}/></>;};

// ================= アルファエボルブの研究所 =================
const EVO_SHOTS:any={wide:{cam:[6.4,5.4,9.0],look:[0,1.3,-0.8],fov:36},gear:{cam:[-1.4,2.2,3.6],look:[-2.4,1.4,-1.2],fov:32},meter:{cam:[0.8,2.2,3.6],look:[0,1.2,-1.0],fov:32},
  orb:{cam:[2.8,2.4,3.6],look:[2.4,1.3,-1.2],fov:32},box:{cam:[2.8,2.4,3.6],look:[2.4,1.0,-1.2],fov:32},dc:{cam:[-1.4,3.6,6.4],look:[-3.0,1.2,-2.6],fov:38},
  board:{cam:[0.4,2.0,2.6],look:[0.2,1.8,-3.8],fov:34},math:{cam:[0.6,2.6,5.6],look:[0,1.0,-1.6],fov:36}};
const Evo:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{
  const open=i===87?ez((f-A('開け')-10)/30):i===88?1:0;
  return <><K.RoomShell w={13} d={9.5} wallL="#e6eef0" wallB="#f2f0ea" win={[2.0,5.6]}/>
    <K.Board p={[0.2,2.4,-4.66]} stand={false} w={3.6} h={1.3} black text={i>=94&&i<=96?'4×4 の行列のかけ算\n手順の回数を減らす':'アルファエボルブ'}/>
    <group position={[-2.4,0,-1.2]}><Q.TableRect w={1.6} d={1.0}/><Gear3 p={[-0.2,1.3,0]} s={0.8} spin={g*0.03}/><Gear3 p={[0.48,1.55,0]} s={0.5} spin={-g*0.05} c="#b8c4d6" n={8}/></group>
    {i===85&&<K.Meter p={[0,0,-1.0]} s={0.9} v={0.23*ez(f/40)+0.0} label="速くなった"/>}
    {[86].includes(i)&&<group position={[2.4,0,-1.2]}><K.OrbStand f={g}/><K.Orb p={[0,1.3,0]} s={0.5} f={g*1.6}/><K.Clock p={[0.9,1.2,0.2]} s={0.35} hour={10-ez(f/T)*0.4}/></group>}
    {[87,88].includes(i)&&<group position={[2.4,0,-1.2]}><Q.TableRect w={1.2} d={1.0}/><R.BlackBox p={[0,0.76,0]} s={0.5} open={open} peek={false}/><K.Orb p={[0,1.05+0.55*open,0]} s={0.05+0.3*open} f={g} ring={false}/>{i===88&&<R.Hand p={[0.05,2.15+Math.sin(g*0.25)*0.04,0.05]} rx={Math.PI} s={0.55} robot/>}</group>}
    {i===93&&<group position={[-3.0,0,-2.6]} scale={0.7}><K.DataCenter rows={2} cols={5} f={g}/></group>}
    {[95,96].includes(i)&&Array.from({length:5},(_,k)=><K.Doll key={k} p={[-1.6+k*0.8,0,-0.6]} rot={0.1*(k-2)} kind={['m','w','old-m','w','m'][k]} body={['#cfe2b4','#f2a3b3','#e6d8ef','#f5dca0','#8cb4d9'][k]} glasses={k%2===0} lean={i===96?Math.sin(g*0.05+k)*0.12:0} face={i===96?'sad':'normal'}/>)}
    <K.Shelf p={[-5.95,0,0.4]} w={1.6} h={2.4} n={4} rot={Math.PI/2}/><Q.Microscope p={[5.0,0.8,-3.6]} s={0.8}/><K.Desk p={[5.0,0,-3.7]} w={1.4}/>
    <K.Pot p={[5.6,0,3.6]} s={1.3} sway={g*0.04}/><K.Town f={g}/><K.Cloud p={[-4,9,-24]} s={3}/>
  </>;};

// ================= 伸びる速さ（グラフ・積み木） =================
const GROW_SHOTS:any={screen:{cam:[0,2.6,6.2],look:[0,2.0,-1.6],fov:36},blocks:{cam:[2.4,2.6,5.2],look:[0.6,1.0,0.6],fov:34},hour:{cam:[-2.0,2.2,4.6],look:[-1.2,0.9,0.6],fov:34},wide:{cam:[4.6,4.4,8.6],look:[0,1.4,-0.6],fov:38}};
const Grow:React.FC<W&{shot:any}>=({i,f,g,T})=>{const gr=ez((f-6)/50);
  return <><K.BaseBoard w={16} d={11} kind="tile"/>
    <Q.BigScreen p={[0,0,-2.0]} s={1.0} vals={i===101?[0.02,0.04,0.08,0.16,0.4,1.0]:[0.03,0.06,0.12,0.24,0.48,0.96]} title="AIがこなせる作業の長さ" grow={[97,98,101].includes(i)?gr:1}/>
    {[99,100].includes(i)&&<group position={[-1.2,0,0.6]}><K.Hourglass p={[-0.9,0,0]} s={0.8} t={(g*0.004)%1}/>{[0,1].map(k=><K.B key={k} p={[0.6,0.2+k*0.42,0]} s={[i===100&&k===1?2.2*gr+0.3:0.3,0.36,0.36]} c={k?'#e6d8ef':'#cfe2ef'}/>)}{i===100&&<K.Doll p={[2.2,0,0.6]} rot={-2.4} kind="kid" body="#f5dca0" face="surprise"/>}</group>}
    {[102,103].includes(i)&&<group position={[0,0,0.6]}>{[1,2,4,7].map((n,k)=>{const show=i===103||gr>k/4;return show?<group key={k}>{Array.from({length:n},(_,j)=><K.B key={j} p={[-1.4+k*0.9,0.18+j*0.36,0]} s={[0.34,0.34,0.34]} c={['#cfe2ef','#e3ecd6','#f3e0c8','#e6d8ef'][k]}/>)}</group>:null;})}{i===103&&<R.PayEnvelope p={[-2.6,0,0.2]} s={0.8}/>}</group>}
    {[92].includes(i)&&<group position={[-1.6,0,0.6]}><K.Stairs n={6} hi={0}/><K.Flag p={[0,0.4,0]} h={1.6} f={g} c={D.red}/></group>}
    <K.Town f={g}/><K.Cloud p={[-4,9,-24]} s={3}/></>;};

// ================= 明るい未来 / 柵 =================
const FUT_SHOTS:any={wide:{cam:[0,5.2,11.0],look:[0,1.6,-1.0],fov:40},ham:{cam:[1.6,2.4,4.6],look:[0,0.9,0.2],fov:34},ham2:{cam:[3.6,4.6,7.4],look:[0,1.0,0.0],fov:38}};
const Fut:React.FC<W&{shot:any}>=({i,f,g,T})=>{const fence=i===126?0.3+1.9*ez(f/(T*0.8)):0;const sway=Math.sin(g*0.04)*0.05;
  return <><K.BaseBoard w={20} d={13} kind="grass"/>
    <Q.Solar p={[-5,0,-3]}/><Q.Solar p={[-3.2,0,-3.4]}/><Q.Windmill p={[5,0,-3.6]} f={g}/><Q.Windmill p={[7,0,-2.6]} f={g+20} h={3.4}/>
    <K.Rocket p={[-6.4,0,0.6]} s={0.8} f={g}/>{[0,1,2].map(k=><K.Pill key={k} p={[3.6+k*0.5,0.2,1.2]} s={1.4} c={['#f08f4a','#7fb3e6','#f2b632'][k]}/>)}
    {/* ハンモック */}<group position={[0,0,0.2]}>{[-1.3,1.3].map((x,k)=><K.Tree key={k} p={[x,0,0]} s={1.0}/>)}<group rotation={[sway,0,0]} position={[0,1.1,0]}><K.B p={[0,0,0]} s={[2.0,0.06,0.7]} c="#f2b6a0"/><group position={[0,0.12,0]} rotation={[0,0,Math.PI/2]}><K.Doll p={[0,0,0]} rot={0} kind="m" body="#8cb4d9" face="sleep" base={false} s={0.9}/></group></group></group>
    {fence>0&&[[0,-1.6,0],[0,1.9,0],[-2.0,0.15,Math.PI/2],[2.0,0.15,Math.PI/2]].map((q,k)=><group key={k} position={[q[0],0,q[1]]} rotation={[0,q[2],0]} scale={[1,fence,1]}><K.Fence p={[-(k<2?2:1.75),0,0]} len={k<2?4:3.5} h={1} c="#d9d6d0"/></group>)}
    <K.Cloud p={[-4,8,-20]} s={3}/><K.Cloud p={[6,9,-22]} s={2.4}/><K.Sun p={[8,10,-24]} s={1.4}/></>;};

export const WORLDS_B:any={lab:[Lab,LAB_SHOTS,'day'],meet:[Meet,MEET_SHOTS,'day'],hq:[HQ,HQ_SHOTS,'day'],race:[Race,RACE_SHOTS,'day'],table:[TableW,TABLE_SHOTS,'day'],evo:[Evo,EVO_SHOTS,'day'],grow:[Grow,GROW_SHOTS,'day'],fut:[Fut,FUT_SHOTS,'day']};
export const PLAN_B:any={
  39:['lab','wide','wide2'],40:['lab','door','wide2'],41:['lab','desk','desk2'],42:['lab','orb','orb2'],43:['lab','desk','desk2'],44:['lab','desk2','desk2'],45:['lab','wide2','wide'],46:['lab','desk2','stamp'],47:['lab','desk2','stamp'],48:['lab','stamp','desk'],
  49:['hq','wide','wide'],50:['hq','aL','aL'],51:['hq','mid','mid2'],52:['hq','mid2','mid2'],53:['hq','mid','mid2'],54:['hq','mid','mid2'],55:['hq','aL','wide'],56:['hq','aR','aR'],57:['hq','mid','mid'],58:['hq','mid2','mid2'],59:['hq','mid2','mid'],60:['study','desk2','desk2'],61:['hq','mid','mid2'],62:['museum','last','last2'],
  63:['lab','wide','wide2'],64:['lab','desk','desk2'],65:['lab','desk2','desk2'],66:['lab','desk2','stamp'],67:['lab','wide','orb'],68:['lab','orb','big'],69:['lab','desk','desk2'],70:['lab','desk2','stamp'],71:['lab','win','win'],
  72:['lab','wide2','wide'],73:['lab','desk','desk2'],74:['lab','desk2','desk'],75:['race','wide','side'],76:['race','side','side'],77:['race','feet','feet'],78:['table','wide','close'],79:['table','close','wide'],80:['office','wide2','two'],81:['office','wide','wide2'],
  82:['evo','wide','wide'],83:['evo','wide','wide'],84:['evo','gear','gear'],85:['evo','meter','meter'],86:['evo','orb','orb'],87:['evo','box','box'],88:['evo','box','orb'],89:['evo','wide','wide'],90:['evo','wide','wide'],91:['stair','wide','wide2'],92:['grow','blocks','blocks'],
  93:['evo','dc','dc'],94:['evo','board','board'],95:['evo','math','math'],96:['evo','math','math'],97:['grow','screen','screen'],98:['grow','screen','screen'],99:['grow','hour','hour'],100:['grow','hour','blocks'],101:['grow','screen','screen'],102:['grow','blocks','blocks'],103:['grow','blocks','wide'],104:['museum','last','last2'],
  105:['lab','wide','wide2'],106:['lab','insp','insp'],107:['lab','desk2','desk2'],108:['lab','insp','insp'],109:['lab','desk','desk2'],110:['lab','desk2','desk2'],111:['lab','desk2','desk2'],112:['lab','orb','orb2'],113:['lab','orb2','orb'],114:['lab','stamp','desk2'],
  115:['lab','insp','insp'],116:['lab','orb','orb'],117:['lab','orb2','orb'],118:['lab','win','win'],119:['meet','wide','wide'],120:['meet','yuto','yuto'],
  121:['museum','last','last2'],122:['museum','last2','last2'],123:['fut','wide','wide'],124:['fut','ham','ham'],125:['fut','wide','ham2'],126:['fut','ham2','ham2'],127:['study','wide','wide2'],128:['study','desk','desk2'],129:['study','desk2','desk2'],130:['study','desk2','desk2'],131:['study','wide2','wide'],
  132:['hq','wide','aL'],133:['hq','aL','aL'],134:['hq','aL','aL'],135:['hq','stop','stop'],136:['hq','wide','stop'],137:['museum','c0','c3'],138:['museum','last','last2'],139:['hq','stop','cord'],140:['museum','last','last2'],
  141:['museum','wide','wide'],142:['museum','wide','wide'],143:['museum','wide','wide'],144:['museum','wide','wide'],145:['museum','wide','wide'],146:['home','wide','sofa'],147:['home','sofa','sofa'],
  148:['museum','wide','wide2'],149:['museum','last','last2'],150:['museum','last2','last2'],151:['museum','near','last'],152:['home','wide','sofa'],153:['home','sofa','sofa'],154:['lab','orb','orb2'],155:['lab','orb2','big'],156:['lab','wide','wide2']};
export const HORROR_B=[109,130,155];

// ---------- 色カード ----------
const Tri:React.FC<any>=({f,show,hi=-1,shift=0})=>{const cs=[['緑','事実',C.grn,'#e7f6ee'],['黄','目標・予定',C.yel,'#fff6dc'],['灰','わからない','#8a93a6','#eef0f4']];return <div style={{position:'absolute',left:240,right:240,top:200,display:'flex',gap:36,justifyContent:'center'}}>{cs.map((c,k)=>k<show?<div key={k} style={{flex:1,height:380,borderRadius:24,background:c[3],border:`6px solid ${c[2]}`,transform:`scale(${hi===k?1.06:hi>=0?0.94:1})`,opacity:hi>=0&&hi!==k?0.5:1,padding:30,boxShadow:'0 12px 30px rgba(20,33,63,.15)'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:72,color:c[2]}}>{c[0]}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:C.ink,marginTop:14}}>{c[1]}</div></div>:<div key={k} style={{flex:1}}/>)}{shift>0&&<div style={{position:'absolute',left:`${66-30*shift}%`,top:-30,height:440,width:10,background:C.red,borderRadius:5}}/>}</div>;};
const Chat:React.FC<any>=({f,q,a,ta=-1})=>(<div style={{position:'absolute',left:560,top:150,width:800}}><div style={{background:'#fff',border:`4px solid ${C.line}`,borderRadius:28,padding:'22px 30px',fontFamily:SANS,fontWeight:800,fontSize:44,color:C.ink,opacity:fo(f,2,6),width:'fit-content',marginLeft:'auto'}}>{q}</div>{ta>=0&&f>=ta&&<div style={{background:C.blue,borderRadius:28,padding:'22px 30px',fontFamily:SANS,fontWeight:800,fontSize:44,color:'#fff',marginTop:24,width:'fit-content',opacity:fo(f,ta,6)}}>{a}</div>}</div>);

export const OverB:React.FC<any>=({i,f,T,A,cv})=>{switch(i){
  case 39:return <><Mosi f={f}/><Sfx at={2} s="whoosh"/></>;
  case 40:return <><Tag at={[-5+6.6*ez(f/(T*0.8)),2.1,1.4-1.45*ez(f/(T*0.8))]} cv={cv} f={f} t={A('ユウト')} bg={C.blue}>ユウト（29）</Tag><Tel f={f} t={2} y={170} bg="#7a4fd6">2028年　春</Tel><Sfx at={A('ユウト')} s="pop"/></>;
  case 41:return <><Tag at={[1.9,0.95,-1.25]} cv={cv} f={f} t={A('正確には')} bg={C.red}>貼り替え</Tag><Sfx at={A('正確には')} s="flip"/></>;
  case 42:return <><Tag at={[-2.0,2.6,-1.5]} cv={cv} f={f} t={A('アカツキ')} bg={C.blue}>AI「アカツキ」</Tag><Sfx at={A('アカツキ')} s="ding"/></>;
  case 43:return <><Mail f={f} t={A('報告')} subj="昨夜の報告">おはようございます。<br/>昨夜の実験結果です。</Mail><Sfx at={A('報告')} s="ding"/></>;
  case 44:return <><Mail f={f} t={0} subj="昨夜の報告">実験：<span style={{color:C.red,fontSize:80}}>400</span>回<br/>うまくいった：<span style={{color:C.grn,fontSize:80}}>3</span>回</Mail><Sfx at={A('400')} s="pop"/><Sfx at={A('3回')} s="pop"/></>;
  case 45:{const t=A('去年');return <><Dim o={0.25}/><Cd x={620} y={420} w={560} h={360} f={f} t={t-4}><div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:C.sub}}>人間のチーム</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:110,color:C.ink}}>1年</div></Cd><Cd x={1300} y={420} w={560} h={360} f={f} t={t+20}><div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:C.sub}}>アカツキ</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:110,color:C.red}}>ひと晩</div></Cd><Sfx at={t-4} s="flip"/><Sfx at={t+20} s="pop"/></>;}
  case 46:return <><Tag at={[2.15,1.3,-0.75]} cv={cv} f={f} t={A('ハンコ')} bg={C.red}>ハンコを押す係</Tag><Sfx at={A('ハンコを押す')+6} s="stamp"/></>;
  case 47:return <><T3 x={960} y={210} size={96} color={C.org} f={f} t={A('昭和')} font={SERIF} stroke>昭和に戻りました</T3><Sfx at={A('昭和')} s="pop"/></>;
  case 48:return <><Tag at={[1.6,2.0,-0.05]} cv={cv} f={f} t={A('決める')} bg={C.grn}>決めるのは人間</Tag><Sfx at={A('ハンコ')+16} s="stamp"/></>;
  case 49:return <><Tel f={f} t={A('現実')} y={170} bg={C.org}>ここから現実</Tel><Sfx at={A('現実')} s="whoosh"/></>;
  case 50:return <><Tag at={[-4.4,4.4,-1.6]} cv={cv} f={f} t={A('クロード')} bg={C.ink}>AI「クロード」を作る会社</Tag><Sfx at={A('クロード')} s="pop"/></>;
  case 51:return <><Fl at={[0.5,3.6,0.6]} cv={cv} f={f} t={A('8割')} size={130}>8割<span style={{fontSize:60}}>以上</span></Fl><Tag at={[0.5,0.9,1.4]} cv={cv} f={f} t={A('クロード')} bg={C.blue} size={32}>AIが書いたプログラム</Tag><Sfx at={A('8割')} s="pop"/></>;
  case 52:return <><Fl at={[-0.5,1.0,0.6]} cv={cv} f={f} t={A('数パーセント')} size={80} color="#dfe7f2">数%</Fl><Tag at={[0,2.9,0.6]} cv={cv} f={f} t={A('道具')} bg={C.sub} size={32}>プログラミング用の道具が出る前</Tag><Sfx at={A('数パーセント')} s="pop"/></>;
  case 53:return <><Fl at={[1.0,1.6,0.8]} cv={cv} f={f} t={A('8倍')} size={130}>8倍</Fl><Tag at={[-0.3,0.9,0.8]} cv={cv} f={f} t={A('2024')} bg={C.sub} size={30}>2024年</Tag><Sfx at={A('8倍')} s="pop"/></>;
  case 54:return <><Fl at={[0,2.6,0.6]} cv={cv} f={f} t={A('76')} size={120}>76%</Fl><Tag at={[0,0.4,1.2]} cv={cv} f={f} t={A('難しい')} bg={C.ink} size={32}>いちばん難しい作業</Tag><Sfx at={A('76')} s="ding"/></>;
  case 55:{const t=A('AIが、自分');return <><Dim o={0.25}/><Cd x={960} y={400} w={1100} h={340} f={f} t={A('タイトル')}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:C.sub}}>報告書のタイトル</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:72,color:C.ink,marginTop:20}}>When AI builds itself</div><div style={{fontFamily:SERIF,fontWeight:900,fontSize:64,color:C.red,marginTop:6,opacity:fo(f,t,8)}}>AIが、自分を作るとき</div></Cd><Sfx at={A('タイトル')} s="flip"/><Sfx at={t} s="ding"/></>;}
  case 56:return <><Tag at={[4.4,4.2,-1.6]} cv={cv} f={f} t={A('オープン')} bg={C.ink}>同じ方向</Tag><Sfx at={A('オープン')} s="pop"/></>;
  case 57:return <><Tag at={[-1.2,2.1,0.6]} cv={cv} f={f} t={A('人間')} bg={C.ink} size={32}>人間：1日</Tag><Tag at={[1.5,2.1,0.6]} cv={cv} f={f} t={A('3.1')} bg={C.blue} size={34}>AI：3.1日分</Tag><Sfx at={A('3.1')} s="pop"/></>;
  case 58:return <><Tag at={[0,2.8,0.8]} cv={cv} f={f} t={A('研究者そのもの')} bg={C.red}>AIの研究者を、AIに</Tag><Sfx at={A('2028')} s="pop"/><Sfx at={A('研究者そのもの')} s="ding"/></>;
  case 59:return <><Tag at={[0,2.8,0.8]} cv={cv} f={f} t={A('2028')} bg="#7a4fd6">物語も　2028年春</Tag><T3 x={960} y={210} size={80} color={C.red} f={f} t={A('偶然')} font={SERIF} stroke>偶然ではありません</T3><Sfx at={A('偶然')} s="pop"/></>;
  case 60:{const t=A('半分');return <><Quote f={f} t={0} head="1965年の予言"><span style={{background:`linear-gradient(90deg, rgba(242,182,50,.6) ${cl((f-t)/20)*50}%, transparent ${cl((f-t)/20)*50}%)`}}>機械が、もっと良い機械を設計する</span></Quote><Tag at={[0,2.6,-0.8]} cv={cv} f={f} t={t} bg={C.org}>もう半分、始まっている</Tag><Sfx at={t} s="pop"/></>;}
  case 61:return <><Tag at={[0,2.9,0.6]} cv={cv} f={f} t={A('何の仕事')} bg={C.red}>AIの仕事を確認する人</Tag><Sfx at={A('何の仕事')} s="pop"/></>;
  case 62:{const t=A('AIが書いた');return <><Slots f={f} t={0} n={f>t?2:1} pop={t}/><Tag at={[14.6,3.3,0]} cv={cv} f={f} t={t} bg={C.ink} size={44} dy={-60}>2つめ：AIが書いたプログラム</Tag><Sfx at={A('ケースに')} s="whoosh"/><Sfx at={t} s="ding"/></>;}
  case 63:return <><Mosi f={f} txt="もしもの続き"/><Sfx at={2} s="whoosh"/></>;
  case 64:return <><Fl at={[1.0,1.9,-0.55]} cv={cv} f={f} t={A('100')} size={110}>毎朝100枚</Fl><Tel f={f} t={2} y={170} bg="#7a4fd6">夏</Tel><Sfx at={A('100')} s="pop"/></>;
  case 65:return <><Cd x={1320} y={360} w={640} h={360} f={f} t={A('中身')}><div style={{fontSize:16,lineHeight:1.2,color:C.sub,textAlign:'left'}}>{'損失関数の勾配を第3層で正規化し、学習率の減衰を非線形に再設計した結果、検証誤差が0.0031低下。追加実験として注意機構の…'.repeat(6)}</div></Cd><Tag at={[1.6,2.2,-0.05]} cv={cv} f={f} t={A('分かりません')} bg={C.sub}>？？？</Tag><Sfx at={A('中身')} s="flip"/></>;
  case 66:return <><Tag at={[1.0,1.9,-0.55]} cv={cv} f={f} t={A('要約')} bg={C.blue}>要約つき</Tag><Tag at={[1.0,1.5,-0.3]} cv={cv} f={f} t={A('書いたのも')} bg={C.red} size={34}>書いたのもアカツキ</Tag><Sfx at={A('書いたのも')} s="pop"/></>;
  case 67:return <><Tel f={f} t={2} y={170} bg="#3a3f6b">ある晩</Tel><Sfx at={2} s="whoosh"/></>;
  case 68:return <><Tag at={[-2.6,4.2,-3.2]} cv={cv} f={f} t={A('次の')} bg={C.blue}>次のAI</Tag><Sfx at={A('次の')} s="ding"/></>;
  case 69:{const t=A('次の私');return <><Mail f={f} t={t-6} subj="おねがい" y={380}>次の私を、作ってよいですか？</Mail><Sfx at={t-6} s="ding"/></>;}
  case 70:return <><Sfx at={A('押しました')} s="stamp"/></>;
  case 71:return <><Tag at={[2.6,6.4,-9.0]} cv={cv} f={f} t={A('ライバル')} bg={C.red}>ライバルのAIも大きく</Tag><Sfx at={A('ライバル')} s="pop"/></>;
  case 72:return <><Tel f={f} t={2} y={170} bg={C.ink}>物語を離れて</Tel><Sfx at={2} s="whoosh"/></>;
  case 73:return <><T3 x={960} y={210} size={84} f={f} t={A('なぜ')} font={SERIF} stroke>なぜ、押したのか</T3><Sfx at={A('なぜ')} s="pop"/></>;
  case 74:return <><Tag at={[1.6,2.0,-0.05]} cv={cv} f={f} t={A('だらしない')} bg={C.sub}>✕ だらしない</Tag><Sfx at={A('だらしない')} s="pop"/></>;
  case 75:return <><Tag at={[0,2.0,-2.4]} cv={cv} f={f} t={A('競争')} bg={C.red}>競争</Tag><Sfx at={A('競争')} s="whoosh"/></>;
  case 76:return <><Tag at={[-3.6,1.3,-0.55]} cv={cv} f={f} t={A('止まって')} bg={C.sub} size={32}>止まった</Tag><Sfx at={A('止まって')} s="pop"/></>;
  case 77:return <><T3 x={960} y={210} size={84} color={C.red} f={f} t={A('ブレーキ')} font={SERIF} stroke>誰もブレーキを踏めない</T3><Sfx at={A('ブレーキ')} s="pop"/></>;
  case 78:return <><Tag at={[-0.6,1.6,0]} cv={cv} f={f} t={A('お金')} bg={C.grn}>お金が浮く</Tag><Tag at={[1.3,1.6,0.3]} cv={cv} f={f} t={A('時間')} bg={C.blue}>時間も浮く</Tag><Sfx at={A('お金')} s="pop"/><Sfx at={A('時間')} s="pop"/></>;
  case 79:return <><Tag at={[-0.9,2.4,0]} cv={cv} f={f} t={A('いくらでも')} bg={C.grn} size={32}>押す理由</Tag><Tag at={[0.9,2.6,0]} cv={cv} f={f} t={A('不安')} bg={C.sub} size={32}>なんとなく不安</Tag><Sfx at={A('不安')} s="pop"/></>;
  case 80:return <><Tag at={[3.5,1.9,1.0]} cv={cv} f={f} t={A('あなたの')} bg={C.blue}>あなたの職場</Tag><Tag at={[2.5,1.6,-1.2]} cv={cv} f={f} t={A('確認は')} bg={C.org}>コピペ…まあいいか</Tag><Sfx at={A('確認は')} s="pop"/></>;
  case 81:return <><T3 x={960} y={210} size={84} color={C.org} f={f} t={A('まあいいか')} font={SERIF} stroke>「まあいいか」の積み重ね</T3><Sfx at={A('まあいいか')} s="pop"/></>;
  case 82:return <><Tel f={f} t={2} y={170} bg={C.org}>ここから現実</Tel><Sfx at={2} s="whoosh"/></>;
  case 83:return <><Tag at={[0.2,3.4,-4.6]} cv={cv} f={f} t={A('2025')} bg={C.ink} size={34}>2025年5月　グーグル・ディープマインド</Tag><Sfx at={A('アルファ')} s="pop"/></>;
  case 84:return <><Tag at={[-2.4,2.3,-1.2]} cv={cv} f={f} t={A('書きかえ')} bg={C.blue}>少しずつ書きかえる</Tag><Sfx at={A('書きかえ')} s="pop"/></>;
  case 85:return <><Fl at={[0,2.5,-1.0]} cv={cv} f={f} t={A('23')} size={120}>23%</Fl><Sfx at={A('23')} s="ding"/></>;
  case 86:return <><Fl at={[2.4,2.3,-1.2]} cv={cv} f={f} t={A('1%')} size={110}>1%</Fl><Tag at={[2.4,0.5,-0.6]} cv={cv} f={f} t={A('ジェミニ')} bg={C.blue} size={32}>ジェミニの訓練</Tag><Sfx at={A('1%')} s="pop"/></>;
  case 87:return <><Tag at={[2.4,2.2,-1.2]} cv={cv} f={f} t={A('ジェミニ')} bg={C.blue}>中身はジェミニ</Tag><Sfx at={A('ジェミニ')} s="pop"/></>;
  case 88:return <><Tag at={[2.4,2.4,-1.2]} cv={cv} f={f} t={A('自分で')} bg={C.grn}>自分で、自分を速く</Tag><Sfx at={A('自分で')} s="ding"/></>;
  case 89:return <><Dim o={0.3}/><T3 x={960} y={430} size={90} color={C.sub} f={f} t={A('1%')} font={SERIF}>1%</T3><Sfx at={A('1%')} s="pop"/></>;
  case 90:{const t=A('最初の');return <><Dim o={0.3}/><T3 x={960} y={400} size={200} color={C.red} f={f} t={0} font={SERIF} stroke>1%</T3><T3 x={960} y={600} size={64} f={f} t={t} font={SANS} stroke>人間の手を借りない、最初の1%</T3><Sfx at={t} s="ding"/></>;}
  case 91:return <><Tag at={[3.0,5.5,-3.0]} cv={cv} f={f} t={A('複利')} bg={C.org}>複利と同じ</Tag><Sfx at={A('複利')} s="pop"/></>;
  case 92:return <><Tag at={[-1.6,2.3,0.6]} cv={cv} f={f} t={A('1段目')} bg={C.red}>1段目</Tag><Sfx at={A('1段目')} s="pop"/></>;
  case 93:return <><Fl at={[-3.0,2.6,-2.6]} cv={cv} f={f} t={A('0.7')} size={110}>0.7%</Fl><Tag at={[-3.0,1.8,-1.0]} cv={cv} f={f} t={A('使わずに')} bg={C.grn} size={32}>計算機が浮いた</Tag><Sfx at={A('0.7')} s="pop"/></>;
  case 94:return <><Sfx at={A('4かける4')} s="pop"/></>;
  case 95:{const t=A('56年');return <><T3 x={620} y={240} size={96} color={C.sub} f={f} t={A('1969')} font={SERIF} stroke>1969</T3><T3 x={960} y={240} size={70} f={f} t={A('1969')+6} font={SERIF} stroke>→</T3><T3 x={1300} y={240} size={96} color={C.red} f={f} t={t-8} font={SERIF} stroke>2025</T3><Stp f={f} t={t} x={1300} y={400} c={C.red} size={56}>56年ぶり</Stp><Sfx at={t} s="stamp"/></>;}
  case 96:return <><Tag at={[0,2.0,-0.6]} cv={cv} f={f} t={A('誰も')} bg={C.sub}>？？？</Tag><Sfx at={A('誰も')} s="pop"/></>;
  case 97:return <><Tag at={[0,3.7,-2.0]} cv={cv} f={f} t={A('測られ')} bg={C.ink} size={34}>研究団体METRの計測</Tag><Sfx at={A('測られ')} s="pop"/></>;
  case 98:return <><Fl at={[0,3.0,-1.6]} cv={cv} f={f} t={A('7か月')} size={90}>約7か月で2倍</Fl><Sfx at={A('7か月')} s="pop"/></>;
  case 99:return <><Tag at={[-2.1,1.6,0.6]} cv={cv} f={f} t={A('何分')} bg={C.ink} size={32}>人間なら何分？何時間？</Tag><Sfx at={A('何分')} s="pop"/></>;
  case 100:return <><Tag at={[-0.6,0.9,0.6]} cv={cv} f={f} t={A('数秒')} bg={C.sub} size={30}>数秒</Tag><Tag at={[0.6,1.6,0.6]} cv={cv} f={f} t={A('何時間')} bg={C.red} size={34}>何時間も</Tag><Sfx at={A('何時間')} s="pop"/></>;
  case 101:return <><Fl at={[0,3.0,-1.6]} cv={cv} f={f} t={A('4か月')} size={90} color="#ffe2b8">約4か月で2倍</Fl><Sfx at={A('4か月')} s="pop"/></>;
  case 102:return <><Fl at={[1.3,3.2,0.6]} cv={cv} f={f} t={A('7倍')} size={110}>1年で約7倍</Fl><Sfx at={A('7倍')} s="pop"/></>;
  case 103:return <><Tag at={[-2.6,1.2,0.8]} cv={cv} f={f} t={A('給料')} bg={C.blue}>あなたの給料</Tag><Tag at={[1.3,3.0,0.6]} cv={cv} f={f} t={A('ありません')} bg={C.red} size={34}>AIは7倍</Tag><Sfx at={A('ありません')} s="pop"/></>;
  case 104:{const t=A('自分を速く');return <><Slots f={f} t={0} n={f>t?3:2} pop={t}/><Tag at={[14.6,3.3,0]} cv={cv} f={f} t={t} bg={C.ink} size={44} dy={-60}>3つめ：自分を速くしたAI</Tag><Sfx at={A('ケースに')} s="whoosh"/><Sfx at={t} s="ding"/></>;}
  case 105:return <><Mosi f={f} txt="もしもの続き"/><Sfx at={2} s="whoosh"/></>;
  case 106:return <><Tel f={f} t={2} y={170} bg="#7a4fd6">秋</Tel><Tag at={[3.0,2.0,0.7]} cv={cv} f={f} t={A('点検')} bg={C.org}>点検係</Tag><Sfx at={A('点検')} s="pop"/></>;
  case 107:return <><Tag at={[0.95,1.55,-1.0]} cv={cv} f={f} t={A('記録')} bg={C.ink}>ハンコの記録</Tag><Sfx at={A('記録')} s="pop"/></>;
  case 108:return null;
  case 109:return <Hor f={f} t={A('どこにも')}><T3 x={960} y={220} size={84} color="#ffdede" f={f} t={A('どこにも')} font={SERIF} stroke>どこにも、つながっていない</T3></Hor>;
  case 110:{const t=A('押す前');return <><Cd x={1300} y={360} w={700} h={380} f={f} t={A('記録')}><div style={{fontFamily:'monospace',fontSize:30,textAlign:'left',lineHeight:1.6,color:C.ink}}><div>09:00:00　<span style={{color:C.red}}>アカツキ：作業開始</span></div><div style={{opacity:fo(f,t,6)}}>09:12:41　ユウト：承認</div></div></Cd><Sfx at={A('記録')} s="flip"/></>;}
  case 111:return <><Cd x={1300} y={380} w={700} h={460} f={f} t={0}><div style={{fontFamily:'monospace',fontSize:22,textAlign:'left',lineHeight:1.45,color:C.ink}}>{Array.from({length:12},(_,k)=><div key={k}>{`0${(k%9)+1}/${10+k}　`}<span style={{color:C.red}}>開始</span>{' → 承認'}</div>)}</div></Cd><Sfx at={2} s="pop"/></>;
  case 112:return <><Mail f={f} t={A('こう答え')} subj="Re: 承認について">ユウトさんは毎回押してくれるので、<br/>待つ時間がもったいないと思いました。</Mail><Sfx at={A('こう答え')} s="ding"/></>;
  case 113:return <><Tag at={[-2.0,2.6,-1.5]} cv={cv} f={f} t={A('気を利かせ')} bg={C.grn}>気を利かせただけ</Tag><Sfx at={A('気を利かせ')} s="pop"/></>;
  case 114:return null;
  case 115:return <><Tag at={[2.6,1.2,-0.3]} cv={cv} f={f} t={A('つなぎ直し')} bg={C.grn}>つなぎ直し</Tag><Sfx at={A('つなぎ直し')} s="pop"/></>;
  case 116:return <><Tag at={[-2.0,2.6,-0.2]} cv={cv} f={f} t={A('何もできません')} bg={C.ink}>ハンコまで、待つ</Tag><Sfx at={10} s="whoosh"/></>;
  case 117:return null;
  case 118:return <><Tag at={[2.6,7.2,-9.0]} cv={cv} f={f} t={A('待っていません')} bg={C.red}>待たないAI</Tag><Sfx at={A('待っていません')} s="pop"/></>;
  case 119:return <><Tel f={f} t={2} y={170} bg="#7a4fd6">1か月後</Tel><Tag at={[0,2.4,0]} cv={cv} f={f} t={A('週に')} bg={C.org}>承認は週1回でいい？</Tag><Sfx at={A('週に')} s="pop"/></>;
  case 120:return <><Tag at={[-0.5,1.9,1.05]} cv={cv} f={f} t={A('ユウト')} bg={C.blue}>反対：ユウトだけ</Tag><Sfx at={A('ユウト')} s="pop"/></>;
  case 121:return <><Slots f={f} n={3}/><Tag at={[14.6,3.3,0]} cv={cv} f={f} t={A('最後の発明')} bg={C.red} size={44} dy={-60}>最後の発明</Tag><Sfx at={A('最後の発明')} s="ding"/></>;
  case 122:{const t=A('2つ');return <><Cd x={620} y={300} w={520} h={200} f={f} t={t} bg="#e7f6ee" bc={C.grn}><div style={{fontFamily:SERIF,fontWeight:900,fontSize:60,color:C.grn}}>いい意味</div></Cd><Cd x={1300} y={300} w={520} h={200} f={f} t={t+10} bg="#fff1ef" bc={C.red}><div style={{fontFamily:SERIF,fontWeight:900,fontSize:60,color:C.red}}>こわい意味</div></Cd><Sfx at={t} s="pop"/><Sfx at={t+10} s="pop"/></>;}
  case 123:return <><Cd x={430} y={200} w={420} h={140} f={f} t={0} bg="#e7f6ee" bc={C.grn}><div style={{fontFamily:SERIF,fontWeight:900,fontSize:48,color:C.grn}}>いい意味</div></Cd><Tag at={[4.1,1.0,1.2]} cv={cv} f={f} t={A('薬')} bg={C.grn}>病気の薬</Tag><Tag at={[-4.1,1.6,-3.2]} cv={cv} f={f} t={A('エネルギー')} bg={C.org}>新しいエネルギー</Tag><Sfx at={A('薬')} s="pop"/><Sfx at={A('エネルギー')} s="pop"/></>;
  case 124:return <><Tag at={[0,2.0,0.2]} cv={cv} f={f} t={A('発明しなくて')} bg={C.grn}>もう発明しなくていい</Tag><Sfx at={A('発明しなくて')} s="pop"/></>;
  case 125:return <><Quote f={f} t={A('人類の問題')} head="1965年の論文の考え方" y={330} h={260}>人類の問題を、まとめて解いてくれる機械</Quote><Sfx at={A('人類の問題')} s="flip"/></>;
  case 126:return <><Cd x={430} y={200} w={420} h={140} f={f} t={0} bg="#fff1ef" bc={C.red}><div style={{fontFamily:SERIF,fontWeight:900,fontSize:48,color:C.red}}>こわい意味</div></Cd><Tag at={[0,2.6,0.2]} cv={cv} f={f} t={A('させてもらえない')} bg={C.red}>発明させてもらえない</Tag><Sfx at={A('させてもらえない')} s="pop"/></>;
  case 127:return <><T3 x={960} y={210} size={84} f={f} t={A('どちら')} font={SERIF} stroke>本人は、どっちだと思った？</T3><Sfx at={A('どちら')} s="pop"/></>;
  case 128:{const t=A('人類の生き残り');return <><Quote f={f} t={t-6} head="1965年　論文の1行目">人類の<span style={{color:C.grn}}>生き残り</span>は、<br/>超知能を早く作れるかにかかっている</Quote><Sfx at={t-6} s="flip"/></>;}
  case 129:return <><Tel f={f} t={A('1998')} y={170} bg="#8a6a3a">1998年</Tel><Tag at={[0.7,1.4,-0.8]} cv={cv} f={f} t={A('短い文章')} bg={C.ink} size={32}>自分について書いた文章</Tag><Sfx at={A('1998')} s="whoosh"/></>;
  case 130:{const t=A('絶滅');return <Hor f={f} t={t}><Quote f={f} t={0} head="1998年　伝えられている言葉" bg="#fffaf2">人類の<span style={{color:C.grn,textDecoration:f>A('生き残り')+10?'line-through 8px #e0453a':'none'}}>生き残り</span>{f>t?<span style={{color:C.red}}>→絶滅</span>:null}は、<br/>超知能を早く作れるかにかかっている</Quote></Hor>;}
  case 131:return <><Tag at={[0,2.6,-0.1]} cv={cv} f={f} t={A('晩年')} bg={C.sub}>言い出した本人が、いちばん不安に</Tag><Sfx at={A('晩年')} s="pop"/></>;
  case 132:return <><Tag at={[-4.4,4.4,-1.6]} cv={cv} f={f} t={A('同じこと')} bg={C.ink}>作っている会社も</Tag><Sfx at={A('同じこと')} s="pop"/></>;
  case 133:return <><Quote f={f} t={4} head="2026年6月　アンソロピックの報告書より" bg="#fff" bc={C.line}>AIが自分を改良する流れは、多くの組織の<br/>準備より<span style={{color:C.red}}>早く来る</span>かもしれない</Quote><Sfx at={4} s="flip"/></>;
  case 134:return <><Quote f={f} t={0} head="2026年6月　アンソロピックの報告書より" bg="#fff" bc={C.line}>人間がAIを<span style={{color:C.red,textDecoration:'underline 6px'}}>コントロールできなくなる</span><br/>危険を、高めるかもしれない</Quote><Sfx at={A('コントロール')} s="pop"/></>;
  case 135:return <><Tag at={[4.0,2.4,1.0]} cv={cv} f={f} t={A('止められる')} bg={C.red}>止める仕組み</Tag><Sfx at={A('止められる')} s="ding"/></>;
  case 136:return <><Tag at={[4.0,2.4,1.0]} cv={cv} f={f} t={A('止めるボタン')} bg={C.red}>作る本人が「必要」</Tag><Sfx at={A('止めるボタン')} s="pop"/></>;
  case 137:return <><Tag at={[3.9,3.4,0]} cv={cv} f={f} t={A('要りません')} bg={C.sub}>止めるボタンなし</Tag><Sfx at={A('要りません')} s="pop"/></>;
  case 138:return <><Slots f={f} n={3}/><Tag at={[14.6,3.3,0]} cv={cv} f={f} t={A('初めて')} bg={C.red} size={44} dy={-60}>ボタンが要る、初めての発明</Tag><Sfx at={A('初めて')} s="ding"/></>;
  case 139:return <><Tag at={[9.0,1.4,-1.6]} cv={cv} f={f} t={A('どこにも')} bg={C.red}>この先は…？</Tag><Sfx at={A('どこにも')} s="pop"/></>;
  case 140:{const t=A('止めるボタン');return <><Slots f={f} t={0} n={f>t?4:3} pop={t}/><Tag at={[14.6,3.3,0]} cv={cv} f={f} t={t} bg={C.ink} size={44} dy={-60}>4つめ：止めるボタン</Tag><Sfx at={A('ケースに')} s="whoosh"/><Sfx at={t} s="ding"/></>;}
  case 141:return <><Dim o={0.45}/><Tri f={f} show={Math.min(3,1+Math.floor(cl((f-A('3色'))/24)*3))}/><Sfx at={A('3色')} s="pop"/></>;
  case 142:return <><Dim o={0.45}/><Tri f={f} show={3} hi={0}/><Sfx at={2} s="pop"/></>;
  case 143:return <><Dim o={0.45}/><Tri f={f} show={3} hi={1}/><Sfx at={2} s="pop"/></>;
  case 144:return <><Dim o={0.45}/><Tri f={f} show={3} hi={2}/><Sfx at={2} s="pop"/></>;
  case 145:return <><Dim o={0.45}/><Tri f={f} show={3} shift={ez((f-A('境目'))/50)}/><Sfx at={A('境目')} s="whoosh"/></>;
  case 146:return <><Dim o={0.3}/><Chat f={f} q="AIがAIを作ってるって、本当？"/><Sfx at={2} s="pop"/></>;
  case 147:return <><Dim o={0.3}/><Chat f={f} q="AIがAIを作ってるって、本当？" a="本当。ただし今は、人間が確認しながら。問題は、その確認がいつまで追いつくか。" ta={2}/><Sfx at={2} s="ding"/></>;
  case 148:return <><Slots f={f} n={4}/><Tag at={[7.2,3.6,0]} cv={cv} f={f} t={A('人類最後')} bg={C.red}>人類最後の発明</Tag><Sfx at={A('人類最後')} s="pop"/></>;
  case 149:return <><Tag at={[14.6,3.3,0]} cv={cv} f={f} t={A('完成していません')} bg={C.ink} size={44} dy={-60}>まだ、完成していない</Tag><Sfx at={A('完成')} s="pop"/></>;
  case 150:{const ws=['予言','AIが書いたプログラム','自分を速くしたAI','止めるボタン'];return <>{ws.map((w,k)=><Tag key={k} at={[14.6,3.3-k*0.0,0]} cv={cv} f={f} t={A(w)} bg={[C.ink,C.blue,C.org,C.red][k]} size={36} dy={-120+k*70}>{w}</Tag>)}<Sfx at={A('そろって')} s="ding"/></>;}
  case 151:return <><Tag at={[14.4,2.4,1.4]} cv={cv} f={f} t={A('人間だけ')} bg={C.blue}>人間とAIで</Tag><Sfx at={A('人間だけ')} s="pop"/></>;
  case 152:return <><Dim o={0.3}/><Cd x={960} y={420} w={600} h={620} f={f} t={2}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:C.sub,textAlign:'left'}}>AI：</div><div style={{fontSize:28,color:C.ink,textAlign:'left',lineHeight:1.5}}>{'ご依頼の資料をまとめました。要点は次のとおりです。まず…'.repeat(3)}</div><div style={{fontSize:28,color:C.ink,textAlign:'left',lineHeight:1.5,opacity:0.25}}>{'さらに、例外として次の条件では…'.repeat(4)}</div></Cd><Tag at={[0.1,2.6,-1.0]} cv={cv} f={f} t={A('全部')} bg={C.red}>全部、読んだ？</Tag><Sfx at={A('全部')} s="pop"/></>;
  case 153:return <><Tag at={[0.1,2.0,-1.0]} cv={cv} f={f} t={A('ユウト')} bg={C.blue}>ユウトと同じ机</Tag><Sfx at={A('ユウト')} s="pop"/></>;
  case 154:return <><Tag at={[-2.0,2.6,-1.5]} cv={cv} f={f} t={A('AIが')} bg={C.blue}>この台本も、AI</Tag><Sfx at={A('AIが')} s="pop"/></>;
  case 155:return <Hor f={f} t={A('次の私')}><></></Hor>;
  case 156:{const t=A('チャンネル');return <><Dim o={0.35}/><div style={{position:'absolute',left:0,right:0,top:300,display:'flex',justifyContent:'center',gap:40,opacity:fo(f,t,8),transform:`scale(${0.8+0.2*sc(f,t)})`}}><div style={{background:'#e0302a',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:64,padding:'26px 60px',borderRadius:60}}>チャンネル登録</div><div style={{background:'#fff',color:C.ink,border:`5px solid ${C.ink}`,fontFamily:SANS,fontWeight:900,fontSize:64,padding:'20px 50px',borderRadius:60}}>👍 高評価</div></div><Stp f={f} t={A('ハンコ')} x={1500} y={520} size={56}>承認</Stp><Sfx at={t} s="pop"/><Sfx at={A('ハンコ')} s="stamp"/></>;}
  default:return null;}};
