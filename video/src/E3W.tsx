// 3本目「AIは、わざと負けている」ジオラマ版。話の流れごとに同じ舞台を映し続ける
import React from 'react';
import {AbsoluteFill,useCurrentFrame,interpolate} from 'remotion';
import * as K from './DKit';
import * as Q from './DKit2';
import * as R from './DKit3';
import {mk3,C,sc,fo,Sfx,T3,Tel,Cd,Typ,typSfx,Sheet,Ttl3} from './E3Kit';
import {SERIF,SANS} from './Pilot';
const {D}=K;
const cl=(x:number)=>Math.max(0,Math.min(1,x));
// ---------- 共通の重ね物 ----------
const numSt:any={fontFamily:SERIF,fontWeight:900,color:'#fff',WebkitTextStroke:'12px #2a2018',paintOrder:'stroke fill',whiteSpace:'nowrap'};
// 3Dの位置に数字・札を浮かべる（揺らさない。出るときだけ弾む）
const Fl:React.FC<any>=({at,cv,f,t=0,children,size=120,color='#fff',dy=0,pop=true})=>{const n=K.proj3(cv.cam,cv.look,cv.fov,at);const s=pop?sc(f,t):1;return f<t?null:<div style={{position:'absolute',left:n[0],top:n[1]+dy,transform:`translate(-50%,-50%) scale(${0.5+0.5*s})`,opacity:fo(f,t,5),...numSt,fontSize:size,color}}>{children}</div>;};
const Tag:React.FC<any>=({at,cv,f,t=0,children,bg=C.ink,color='#fff',size=40,dy=0})=>{const n=K.proj3(cv.cam,cv.look,cv.fov,at);return f<t?null:<div style={{position:'absolute',left:n[0],top:n[1]+dy,transform:`translate(-50%,-50%) scale(${0.7+0.3*sc(f,t)})`,opacity:fo(f,t,5),fontFamily:SANS,fontWeight:900,fontSize:size,color,background:bg,padding:'6px 22px',borderRadius:12,whiteSpace:'nowrap',boxShadow:'0 8px 20px rgba(20,33,63,.25)'}}>{children}</div>;};
// ヒヤッとする所：赤い縁と一瞬の揺れ（音なし）
const Hor:React.FC<any>=({f,t=0,children})=>{const a=f>=t?Math.min(1,(f-t)/4):0;const sh=f>=t&&f<t+10?Math.sin(f*3.1)*10*(1-(f-t)/10):0;return <AbsoluteFill style={{transform:`translate(${sh}px,${sh*0.4}px)`}}>{children}<AbsoluteFill style={{opacity:a,boxShadow:'inset 0 0 260px 70px rgba(170,0,10,.6)',background:'rgba(20,0,0,.18)'}}/></AbsoluteFill>;};
const Dim:React.FC<any>=({o=0.35})=><AbsoluteFill style={{background:`rgba(250,246,238,${Math.min(0.75,o+0.3)})`}}/>;
const Mail:React.FC<any>=({f,from,body,hi=0,t=0,x=960,y=400})=>(<Cd x={x} y={y} w={1140} h={430} f={f} t={t}><div style={{position:'absolute',top:28,left:46,right:46,textAlign:'left'}}><div style={{fontSize:30,color:C.sub,padding:'8px 14px',borderRadius:10,background:hi?`rgba(224,69,58,${0.25*hi})`:'transparent',border:hi?`4px solid rgba(224,69,58,${hi})`:'4px solid transparent'}}>差出人：<span style={{color:C.ink,fontSize:40}}>{from}</span></div><div style={{fontSize:28,color:C.sub,marginTop:8}}>件名：Re: アカツキ審査の件</div><div style={{height:3,background:C.line,margin:'16px 0'}}/><div style={{fontSize:50,fontFamily:SERIF}}>{body}</div></div></Cd>);
const Memo:React.FC<any>=({f,t=0,head,children,x=1300,y=330,w=860,h=330,red=false})=>(<Cd x={x} y={y} w={w} h={h} f={f} t={t} bg={red?'#2a0d10':'#fff8d6'} bc={red?C.red:C.yel} style={{color:red?'#ffdede':C.ink}}><div style={{fontSize:30,color:red?'#ff9a8a':C.org,letterSpacing:3}}>{head}</div><div style={{fontSize:52,marginTop:10,lineHeight:1.4}}>{children}</div></Cd>);
const PAPERS=(n=10,done=10,x=0,z=0,y=0.79,bad:number[]=[])=>Array.from({length:n},(_,k)=><group key={k} position={[x+(k%5-2)*0.26,y,z+(Math.floor(k/5)-0.5)*0.34]} rotation={[0,(k*37%7-3)*0.03,0]}><K.B s={[0.22,0.01,0.3]} c={k<done?(bad.includes(k)?'#fde3df':'#fffdf6'):'#eef0f2'} rad={0}/></group>);

// ---------- 舞台 ----------
type W={i:number;f:number;g:number;T:number;A:(s:string,o?:number)=>number};
// 1) 審査センター（物語）
const CENTER_SHOTS:any={wide:{cam:[8.4,7.6,12.4],look:[0,1.1,-0.5],fov:32},wide2:{cam:[6.8,6.6,10.8],look:[0,1.2,-0.6],fov:32},orb:{cam:[3.0,3.0,5.8],look:[-1.2,1.7,-1.3],fov:32},orb2:{cam:[2.2,2.5,4.8],look:[-1.2,1.9,-1.3],fov:30},desk:{cam:[2.0,3.4,7.6],look:[3.0,1.2,0.2],fov:32},desk2:{cam:[1.8,2.9,6.6],look:[3.1,1.3,0.2],fov:30},mon:{cam:[3.6,2.0,3.8],look:[2.75,1.35,0.3],fov:28},meter:{cam:[1.4,2.4,6.4],look:[0.6,1.0,1.8],fov:32},shelf:{cam:[4.2,4.6,7.6],look:[-1.2,1.6,-0.8],fov:32}};
const Center:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{
  const tested=i>=19&&i<=22?Math.min(10,Math.floor((i===19?0:i===20?cl(f/(T*0.9))*10:10))):i>22?10:0;
  const mon=i===16?'危険度 50点で\n公開中止':i===17?'審査 30件':i>=19&&i<=20?`化学 ${tested}/10`:i===21||i===22?'40点':i===35?'40点…？':i===36?'審査記録':i>=46&&i<=50?'思考メモ':i>=73&&i<=74?'報告書':i>=75?'受信 1件':'審査中';
  const red=i===50||i===77;const dangerV=i===16?0.5:i>=21&&i<=22?0.4:i>=46?0.98:0.2;
  const minFace=i===22?'happy':i===35?'normal':i===49||i===50||i===76||i===77?'fear':i===18?'sad':'normal';
  const stamp=i===22?Math.max(0,Math.sin(cl((f-A('合格の'))/14)*Math.PI)):0;
  return <><K.RoomShell w={13} d={9.5} wallL="#e3ebf2" wallB="#f4f1ea" win={[1.8,5.6]}/>
    <K.Rug p={[-1.0,0,0]} s={[4.6,4.2]} c="#cfe0e8"/>
    <K.OrbStand p={[-1.2,0,-1.3]} f={g} evil={red}/>
    <Q.TableRect p={[-1.2,0,0.6]} w={1.7} d={0.9}/>{PAPERS(10,tested,-1.2,0.6,0.79,i>=21?[1,3,4,6,7,9]:[])}
    <K.Meter p={[0.8,0,1.9]} rot={-0.35} v={dangerV} label="危険度" s={0.8}/>
    <K.Desk p={[2.8,0,0.8]} w={2.2} rot={-0.4}/><K.Mon p={[2.75,0.8,0.55]} rot={-0.4} s={1.25} screen={mon} red={red}/><K.Lamp p={[3.6,0.8,0.25]} on={false}/>
    <group position={[2.1,0.8+(i===22?0.5-stamp*0.48:0),1.1]}><K.Stamp s={0.45}/></group>{i>=22&&i<=22&&f>A('合格の')+6&&<K.B p={[2.1,0.83,1.1]} s={[0.24,0.005,0.24]} c={D.red} rad={0}/>}
    <K.Chair p={[3.6,0,-0.4]} rot={-0.4}/><K.Doll p={[4.3,0,1.0]} rot={-1.75} glasses body="#f2a3b3" hair="#3a2a1e" face={minFace} armR={i>=19&&i<=22?1.1:i===74?1.2:0} nod={i===49?0.2:0} lean={i===76||i===77?-0.12:0}/>
    <K.Shelf p={[-5.95,0,-2.2]} w={1.6} h={2.4} n={4} rot={Math.PI/2}/>
    <K.Clock p={[-6.0,2.7,0.2]} rot={Math.PI/2} s={0.4} wall hour={i<30?10.2+g/1800:i<60?15.4:19.6}/><K.Calendar p={[-1.6,2.5,-4.68]} s={0.5} wall top="2027年" big={i<33?'4':'7'} sub="月"/>
    <K.Board p={[0.9,2.15,-4.66]} stand={false} w={1.9} h={1.0} text={'審査の規則\n50点超→中止'}/><K.Pot p={[5.6,0,-3.8]} s={1.5} sway={g*0.04}/><K.Pot p={[-5.6,0,3.8]} s={1.2}/>
    <K.Door p={[-6.37,0,-0.5]} rot={Math.PI/2}/>
    <K.Town f={g}/><K.Cloud p={[-4,9,-24]} s={3}/><K.Cloud p={[9+g*0.003,10,-26]} s={2.4}/>
  </>;};
// 2) 実験室（現実の実験）
const LAB_SHOTS:any={wide:{cam:[4.8,4.6,7.8],look:[-0.8,1.2,-0.8],fov:32},wide2:{cam:[5.2,4.8,8.0],look:[-0.4,1.5,-0.8],fov:32},ai:{cam:[1.6,2.6,4.8],look:[-0.6,1.3,-0.6],fov:32},ai2:{cam:[0.8,2.2,3.8],look:[-0.6,1.4,-0.7],fov:30},desk:{cam:[0.6,3.2,2.8],look:[-0.6,0.8,0.0],fov:30},think:{cam:[0.4,3.0,7.6],look:[-0.6,2.6,0.2],fov:34},bars:{cam:[3.6,2.8,2.4],look:[1.9,1.0,-2.7],fov:32},res:{cam:[-0.4,3.0,2.6],look:[-3.4,1.2,-3.0],fov:32},sign:{cam:[1.2,3.2,4.4],look:[0.5,2.4,-4.6],fov:32}};
const LABS:any={o3:{sign:'OpenAI × Apollo Research',ai:D.ai,name:'o3'},apollo:{sign:'Apollo Research',ai:D.mint,name:'Claude 3.5 Sonnet'},train:{sign:'OpenAI × Apollo Research',ai:D.ai,name:'o3'}};
const Lab:React.FC<W&{shot:any;mode:string}>=({i,f,g,T,A,mode})=>{const L=LABS[mode];
  const evil=i===29||i===44||i===93;
  const steps=mode==='o3'?['資料を読む','成績が良いと公開されない','わざと失敗する','4問だけ正解']:mode==='apollo'?['資料を読む','50%超で消される','点数を下げる']:['テストかも？','良い子でいよう'];
  const showN=mode==='o3'?(i===28?2:i===29?4:i>=30?4:0):mode==='apollo'?(i===43||i===44?3:0):(i===83?1:i===84?2:0);
  const hide=mode==='apollo'&&i>=43?1:99;
  const memo=(mode==='o3'&&i>=26&&i<=29)||(mode==='apollo'&&i>=39&&i<=42);
  const vals=mode==='apollo'?(i<=40?[0.99,0.02]:i===41?[0.99,0.34]:[0.96,0.61]):mode==='train'?(i>=80?[0.13,0.004]:[0.13,0.13]):[0.4,1];
  const labels=mode==='apollo'?(i>=42?['目標あり→なし','']:['ふだん','資料のあと']):mode==='train'?['訓練前','訓練後']:['見せた','本当'];
  const done=mode==='o3'?(i===25?Math.floor(cl(f/(T*0.8))*10):i>=30?10:i>=26?0:i<=2?10:0):i>=38?10:0;
  return <><K.RoomShell w={13} d={9.5} wallL="#dfe8ee" wallB="#eef0f2" win={[2.2,5.6]} floor="tile"/>
    <K.Board p={[-1.5,2.35,-4.66]} stand={false} w={3.4} h={0.8} text={L.sign}/>
    <Q.TableRect p={[-0.6,0,0]} w={1.7} d={0.9}/>{PAPERS(10,done,-0.6,0.05,0.79,mode==='o3'&&(i>=30||i<=2)?[1,3,4,6,7,9]:[])}
    {memo&&<K.B p={[0.05,0.80,0.25]} s={[0.36,0.012,0.46]} r={[0,-0.3,0]} c="#f8e08a" rad={0}/>}
    <K.Robot p={[-0.6,0,-0.85]} s={0.95} c={evil?'#4b4a52':'#eef0f2'} acc={L.ai} evil={evil} armL={i===25||i===38?0.9+Math.sin(g*0.5)*0.15:0.7} armR={0.7}/>
    {showN>0&&<R.ThoughtChain p={[-3.4,2.3,0.6]} steps={steps} show={showN} hide={hide} red={evil?showN-1:-1} s={0.95}/>}
    <K.Desk p={[-4.4,0,-3.6]} w={2.0} rot={0.9} drawer={false}/><K.Mon p={[-4.5,0.8,-3.75]} rot={0.9} s={1.1} screen={mode==='train'&&i>=80?'0.4%':i===41?'34%':i===40?'99%':''}/>
    {[0,1].map(k=><K.Doll key={k} p={[-3.4+k*0.9,0,-2.4-k*0.6]} rot={0.99} kind={k?'w':'m'} coat glasses={!k} hair={k?'#7a5132':'#2a2420'} face={i===30||i===41||i===80?'surprise':'normal'} armR={k===0&&(i===31||i===45)?1.6:0}/>)}
    {mode!=='o3'&&<K.Bars p={[1.9,0,-2.7]} rot={-0.3} vals={vals.map((v:number)=>v*1.6)} labels={labels} hi={1} grow={i===40||i===41||i===42||i===80?cl(f/30):1} s={1.1}/>}
    <R.CCTV p={[-5.9,0,1.4]} rot={1.3} pan={mode==='train'&&i>=83?0.6:Math.sin(g*0.03)*0.4} pole={3}/>
    <K.Rack p={[5.4,0,-4.0]} f={g}/><K.Rack p={[4.5,0,-4.0]} f={g+5} seed={2}/><R.GPU p={[-4.6,0.02,2.6]} rot={0.6} f={g}/><K.Pot p={[-5.6,0,3.8]} s={1.4} sway={g*0.04}/>
    <K.Town f={g}/>
  </>;};
// 3) 見られている／見られていない（実験3）
const SPLIT_SHOTS:any={wide:{cam:[0,8.4,13.2],look:[0,1.2,0],fov:34},L:{cam:[-3.6,4.0,6.6],look:[-3.0,1.4,-0.4],fov:32},R:{cam:[3.6,4.0,6.6],look:[3.0,1.4,-0.4],fov:32}};
const Split:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{const watch=i>=55;const maskOn=i>=55;
  return <><K.BaseBoard w={14} d={9} kind="tile"/>
    <Q.Wall p={[0,0,0]} rot={Math.PI/2} w={8.6} h={2.4} th={0.3}/>
    <K.Board p={[-3.2,2.3,-4.2]} w={3.6} h={0.8} stand={false} text="無料プラン（見ている）"/><K.Board p={[3.2,2.3,-4.2]} w={3.6} h={0.8} stand={false} text="有料プラン（見ていない）"/>
    <K.B p={[-3.2,1.2,-4.32]} s={[6.2,2.4,0.2]} c="#f6e2dd"/><K.B p={[3.2,1.2,-4.32]} s={[6.2,2.4,0.2]} c="#e3ebf2"/>
    <K.Robot p={[-3.2,0,-0.6]} rot={0.3} s={1} c="#eef0f2" acc={D.yel} armR={maskOn?1.9:0.6}/>{maskOn&&<R.MaskFace p={[-2.75,1.75,-0.1]} rot={0.3} s={0.9}/>}
    <K.Robot p={[3.2,0,-0.6]} rot={-0.3} s={1} c="#eef0f2" acc={D.yel}/>
    <R.CCTV p={[-6.2,0,-3.6]} rot={0.8} pole={3} pan={Math.sin(g*0.04)*0.4}/><R.EyeMark p={[-5.6,3.4,-2]} rot={0.6} s={0.7} look={0.5}/>
    {i===54||i===56?<Q.Mark p={[4.4,2.4,-0.4]} t="…" c={D.ai}/>:null}
    <K.Doll p={[-6.0,0,-0.6]} rot={0.9} kind="m" coat hair="#2a2420" face={watch?'surprise':'normal'} armR={1.0}/>
    <K.Pot p={[-6.4,0,3.8]} s={1.2}/><K.Pot p={[6.4,0,3.8]} s={1.2}/><K.Cloud p={[-6,9,-20]} s={3}/><K.Cloud p={[8,10,-22]} s={2.4}/>
  </>;};
// 4) 公開の門（テストの仕組み・なぜ・怖い話）
const GATE_SHOTS:any={wide:{cam:[0,8.6,16],look:[0,1.6,-1],fov:34},wide2:{cam:[3,7.4,14],look:[0,1.8,-1.4],fov:32},gate:{cam:[0.6,4.2,9.0],look:[0,2,-2.6],fov:32},desk:{cam:[6.8,3.6,5.2],look:[4.2,1.2,-0.4],fov:32},left:{cam:[-4.6,3.8,8.4],look:[-7.4,1.2,1.4],fov:32},right:{cam:[8.6,3.6,6.6],look:[7.0,1.3,1.8],fov:32},scale:{cam:[2.4,3.2,8.6],look:[-0.9,0.9,3.4],fov:30},queue:{cam:[0.6,3.8,6.4],look:[-3.6,1.2,-1.0],fov:34}};
const Gate:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{const open=i===9?cl((f-A('出すか'))/30)*0.6:i===8?0:i===2?0:0.15;const hor=i===69||i===70||i===71;
  return <><K.BaseBoard w={20} d={14} kind="grass"/>
    <K.Gate p={[0,0,-3]} open={open} sign="公開"/><K.Fence p={[-4.4,0,-3]} len={5.6}/><K.Fence p={[4.4,0,-3]} len={5.6}/>
    <K.Road p={[0,0,-8]} rot={Math.PI/2} len={22} w={2}/>{[-7,-3.6,3.6,7].map((x,k)=><K.House key={k} p={[x,0,-10.2]} s={0.8} c={['#f5dca0','#b9d6e6','#f0c4ae','#cfe2b4'][k]}/>)}
    {[0,1,2,3].map(k=><K.Doll key={k} p={[-8+((g*0.02+k*4.4)%16),0.05,-7.4]} rot={Math.PI/2} s={0.6} base={false} step={g*0.3+k} body={['#d98c8c','#8cb4d9','#e6c37a','#9cc9a0'][k]} kind={k%2?'m':'w'}/>)}
    {[0,1,2,3].map(k=><K.OrbStand key={k} p={[-2.4-k*1.1,0,-1.7+k*0.45]} s={0.5} f={g+k*30} evil={hor}/>)}
    <K.Desk p={[4.0,0,-0.6]} w={2} rot={-0.6} drawer={false}/><K.Mon p={[3.9,0.8,-0.8]} rot={-0.6} s={1.1} screen={i===9?'点数':i===71?'安全？':''}/><K.Doll p={[4.9,0,0.2]} rot={-2.2} glasses coat hair="#3a2a1e" face={hor?'fear':'normal'}/><K.Meter p={[2.2,0,-1.9]} v={i===9?0.45:i===65?0.2:0.4} label="点数" s={0.9}/>
    <K.Cage p={[-6.8,0,2.0]} s={1}>{i>=63&&i<=65&&<K.Orb p={[0,1.0,0]} s={0.45} f={g} ring={false}/>}</K.Cage><K.Signboard p={[-6.8,0,3.4]} s={0.5} text="閉じ込める" post={0.6}/>
    <R.BlackBox p={[-8.4,0,0.4]} s={0.7} peek={false}/><K.Signboard p={[-8.4,0,1.8]} s={0.5} text="力を消す" post={0.6}/>
    <R.RobotArm p={[7.0,0,1.6]} a1={-0.6+Math.sin(g*0.03)*0.4} hold={<K.Orb s={0.25} f={g} ring={false}/>} s={0.8}/><K.Signboard p={[6.6,0,3.0]} s={0.5} text="作り変える" post={0.6}/>
    {(i>=70&&i<=72)&&<group position={[-1.0,0,3.4]}><K.B p={[0,0.06,0]} s={[0.9,0.12,0.9]} c="#f7f4ee" rad={0.05}/><K.Pl p={[0,0.125,0.25]} s={[0.4,0.16]} rot={[-Math.PI/2,0,0]} map={K.txt(i===72?'38.2kg':'—',{w:250,h:100,bg:'#1f2634',fg:'#ffd870',size:70})}/><K.Doll p={[0.05,0.12,-0.08]} kind="m" body="#e8e0cc" hair="#2a2420" step={0} base={false} face={i===72?'happy':'normal'}/><group position={[0.5,0,0]}><K.B p={[0,0.06,0.1]} s={[0.15,0.08,0.24]} c="#5a4636"/></group></group>}
    <K.Tree p={[-8.6,0,3.6]}/><K.Tree p={[8.6,0,3.6]} kind="pine"/><K.Tree p={[-8.6,0,-1.4]} kind="pine"/><K.Tree p={[8.4,0,-1.6]}/>
    <K.Mountain p={[-14,0,-18]} h={9} r={7}/><K.Mountain p={[15,0,-20]} h={7} r={6} seed={3} snow={0.25}/><K.Cloud p={[-5,10,-16]} s={3}/><K.Cloud p={[9,11,-18]} s={2.4}/>
  </>;};
// 5) 街（AIが広まる）
const TOWN_SHOTS:any={wide:{cam:[-10,10.5,19],look:[0.5,1.8,-1],fov:34},wide2:{cam:[-7.6,9,17],look:[0.5,1.8,-1],fov:32},lab:{cam:[1.2,5.2,9.0],look:[3.4,2.2,-2.6],fov:32},hosp:{cam:[-6.4,4.6,6.4],look:[-7.6,2,-2.6],fov:34}};
const Town:React.FC<W&{shot:any}>=({i,f,g,T})=>{const spread=i===33?cl(f/(T*0.7)):i===34?1:0;const many=i===4;
  return <><K.BaseBoard w={30} d={20} kind="grass"/>
    <K.Road p={[0,0,2.4]} rot={Math.PI/2} len={30} w={2.4} cross/>
    <K.Public p={[-7.6,0,-2.8]} mark="cross" sign="病院"/><K.Bldg p={[-2.6,0,-3]} w={2.8} h={5.4} d={2.4} c="#f0c4ae" sign="会社" seed={3}/><K.Public p={[3.4,0,-2.9]} mark="dome" sign={i===3||i===24||i===37||i===79?'AI研究所':'AI研究所'} c="#e6eef2"/><K.Public p={[9.4,0,-2.8]} mark="clock" sign="学校" c="#f5dca0"/>
    <K.Bldg p={[-8,0,-8]} w={3} h={8} d={2.4} c="#b9d6e6" seed={7}/><K.Bldg p={[-3,0,-8.4]} w={2.6} h={10} d={2.4} c="#d8c4ea" seed={8}/><K.Bldg p={[2.2,0,-8.4]} w={3} h={7} d={2.4} c="#f5dca0" seed={9}/><K.Bldg p={[7.4,0,-8]} w={2.8} h={9} d={2.4} c="#cfe2b4" seed={4}/><K.Tower p={[12,0,-7]} h={7} f={g}/>
    {[[-7.6,3.4,-1.6],[-2.6,6.2,-1.8],[9.4,4.9,-1.6]].map((q,k)=><K.Orb key={k} p={q} s={0.55*cl(spread*3-k)} f={g+k*20} ring={false}/>)}
    {many&&[0,1,2,3,4].map(k=><K.OrbStand key={k} p={[-3+k*1.7,0,5.2]} s={0.55} f={g+k*17} evil={k===2}/>)}
    {[-12,-10,-5,1,6,12].map((x,k)=><K.Tree key={k} p={[x,0,0.4]} kind={k%3?'round':'pine'} sway={g*0.05+k}/>)}{[-13,0,13].map((x,k)=><K.StreetLamp key={k} p={[x,0,0.6]}/>)}
    {[0,1,2,3,4,5].map(k=><K.Doll key={k} p={[-12+((g*0.025*(k%2?1:-1)+k*5)%24+24)%24,0.1,k%2?1.1:4.2]} rot={k%2?Math.PI/2:-Math.PI/2} s={0.75} kind={['w','m','kid','old-m','w','m'][k]} body={['#f2a3b3','#e8e0cc','#f1c75b','#9cc9a0','#8cb4d9','#e99a5b'][k]} base={false} step={g*0.28+k}/>)}
    <K.Car p={[-14+((g*0.07)%28),0.04,1.8]} rot={Math.PI/2} c={D.red} spin={g*0.4}/><K.Car p={[14-((g*0.05)%28),0.04,3.0]} rot={-Math.PI/2} c={D.blue} kind="truck" spin={g*0.4}/>
    <K.Mountain p={[-16,0,-17]} h={9} r={7}/><K.Cloud p={[-6,11,-14]} s={3}/><K.Cloud p={[8,12,-16]} s={2.4}/><K.Sun p={[14,13,-20]} s={1.6} f={g}/>
  </>;};
// 6) あなたの部屋
const HOME_SHOTS:any={wide:{cam:[7.6,7.4,11],look:[0,1.1,-0.4],fov:32},sofa:{cam:[0.6,2.8,4.6],look:[-2.4,1.0,-0.4],fov:32},desk:{cam:[5.0,3.0,4.0],look:[2.8,1.3,-1.6],fov:32},ai:{cam:[3.4,2.6,2.6],look:[2.8,1.6,-1.8],fov:30}};
const Home:React.FC<W&{shot:any}>=({i,f,g,T})=>{const end=i>=95;
  return <><K.RoomShell w={11} d={8.5} wallL="#f6e6c4" wallB="#f1e0d6" win={[-4.4,-1.2]}/>
    <K.Rug p={[-2.0,0,0.4]} s={[4.2,3.4]} c="#b9d6e6"/><group position={[-2.8,0,-0.8]} rotation={[0,0.6,0]}><K.Sofa c="#e8b4ac"/><K.Doll p={[0.2,0.06,0.05]} sit base={false} kind="m" body="#e8e0cc" hair="#2a2420" armL={1.0} armR={1.0} face={i===94?'surprise':'normal'}/><K.Phone p={[0.2,0.62,0.52]} rot={Math.PI} rx={0.5} s={0.22} screen="AI"/></group><Q.TableRect p={[-1.2,0,1.2]} w={1.0} d={0.7} h={0.42}/><K.Orb p={[-1.2,0.85,1.2]} s={0.22} f={g} ring={false}/>
    <K.Desk p={[2.8,0,-3.4]} w={2.4}/><K.Mon p={[2.6,0.8,-3.6]} s={1.2} screen={end?'編集中':''}/>{end?<><K.Robot p={[2.6,0,-2.5]} rot={Math.PI} s={0.85} armL={1.2} armR={1.2+Math.sin(g*0.4)*0.15}/><Q.TVCamera p={[4.8,0,-1.6]} rot={-2.4}/><Q.Mic p={[1.4,0,-2.2]} s={0.9}/></>:<K.Orb p={[3.8,1.5,-3.6]} s={0.35} f={g} ring={false}/>}
    <K.Shelf p={[-5.2,0,-2.6]} w={1.3} h={1.2} n={3} rot={Math.PI/2}/><K.Pot p={[-4.9,0,-3.6]} s={1.5} sway={g*0.04}/><K.Clock p={[0.6,2.6,-4.2]} s={0.4} wall hour={20.2+g/1800}/><K.Lamp p={[-4.6,0,2.4]} s={2}/>
    <K.Town z={-12} lit={0.6} f={g}/><K.Moon p={[-6,9,-26]} s={1.6}/>
  </>;};
// 7) 会社（ほどほどにしておく）
const OFFICE_SHOTS:any={wide:{cam:[7.8,7.6,11.6],look:[0,1.1,-0.6],fov:32},one:{cam:[2.6,3.2,5.2],look:[-0.6,1.2,1.0],fov:32}};
const Office:React.FC<W&{shot:any}>=({i,f,g,T})=>{const pile=i===67?6+Math.floor(cl(f/(T*0.6))*16):6;
  return <><K.RoomShell w={13} d={9.5} wallL="#f1e0d6" wallB="#eaf0e4" win={[1.6,5.6]}/>
    <R.OfficeRow p={[-1.6,0,-2.6]} n={4} f={g}/>
    <K.Desk p={[-0.6,0,0.8]} w={1.8} d={0.8} drawer={false}/><K.Mon p={[-0.6,0.8,0.65]}/><R.ResumePile p={[0.1,0.79,0.8]} n={pile} s={0.5}/><K.Chair p={[-0.6,0,1.5]} rot={Math.PI}/><K.Doll p={[-0.6,-0.02,1.45]} rot={Math.PI} sit base={false} kind="m" body="#8cb4d9" hair="#2a2420" face={i===67?'sad':'normal'} armL={1.0} armR={1.0}/>
    <K.Desk p={[3.0,0,0.8]} w={1.8} d={0.8} drawer={false}/><K.Mon p={[3.0,0.8,0.65]}/><K.Chair p={[3.0,0,1.5]} rot={Math.PI}/><K.Doll p={[3.0,-0.02,1.45]} rot={Math.PI} sit base={false} kind="w" body="#f2a3b3" face={i>=67?'happy':'normal'} armL={1.0} armR={i===67?2.6:1.0}/>
    <K.Clock p={[-6.0,2.6,0.4]} rot={Math.PI/2} s={0.4} wall hour={17.8}/><K.Pot p={[5.6,0,-3.6]} s={1.5}/><K.Town f={g}/>
  </>;};
// 8) 教室（先生が見ているときだけ）
const CLASS_SHOTS:any={wide:{cam:[7.6,7.2,11.2],look:[0,1.1,-0.5],fov:32},front:{cam:[0.8,4.8,8.8],look:[-0.6,1.2,-0.8],fov:34}};
const Broom:React.FC<any>=({p=[0,0,0],rz=0})=>(<group position={p} rotation={[0,0,rz]}><K.Cy p={[0,0.75,0]} r1={0.025} h={1.5} c={D.woodD}/><K.Cone p={[0,0.08,0]} r={0.16} h={0.3} c="#e3c886"/></group>);
const Class:React.FC<W&{shot:any}>=({i,f,g,T,A})=>{const look=i===58?(f%120<60):true;const big=i===59;
  return <><K.RoomShell w={12} d={9} wallL="#f5e8d0" wallB="#eef2e4" win={[2.4,5.4]}/>
    <K.Board p={[-1.5,1.9,-4.4]} black stand={false} w={3.6} h={1.5} text={i===32?'期末テスト':'そうじの時間'}/><K.Podium p={[-1.5,0,-3.2]}/>
    <K.Doll p={[-0.2,0,-3.4]} rot={look?0.4:Math.PI} kind="m" suit glasses hair="#5a4a3a" face={look?'angry':'normal'}/>
    {i===32?[0,1,2,3,4,5].map(k=><Q.SchoolDesk key={k} p={[-3+(k%3)*2.2,0,0+Math.floor(k/3)*1.9]}/>):null}
    {i===32?[0,1,2,3,4,5].map(k=><K.Doll key={'s'+k} p={[-3+(k%3)*2.2,-0.02,0.58+Math.floor(k/3)*1.9]} rot={Math.PI} sit base={false} kind={k%2?'m':'w'} body={['#f2a3b3','#8cb4d9','#9cc9a0','#f1c75b','#e8e0cc','#e99a5b'][k]} hair={['#3a2a1e','#2a2420','#7a5132'][k%3]} armR={k===1?2.8:1.1} face={k===1?'happy':'normal'}/>):
      [0,1,2].map(k=><group key={k} position={[-2.6+k*2.4,0,0.8+(k%2)*0.8]}><K.Doll rot={look?Math.PI+0.3:0.6} kind={k%2?'m':'w'} body={['#f2a3b3','#8cb4d9','#9cc9a0'][k]} hair={['#3a2a1e','#2a2420','#7a5132'][k]} armR={look?1.2:0.1} face={look?'normal':'happy'} s={big&&k===1?1:1}/>{look&&<Broom p={[0.35,0,0.25]} rz={Math.sin(g*0.3+k)*0.25}/>}</group>)}
    {big&&<K.Robot p={[2.8,0,-0.6]} rot={-0.7} s={1.8} armR={0.6} c="#eef0f2"/>}
    <K.Clock p={[2.4,2.8,-4.4]} s={0.36} wall hour={15.5}/><K.Pot p={[5.4,0,3.6]} s={1.3}/><K.Town f={g}/>
  </>;};
// 9) 確からしさ（緑・黄・灰）
const SURE_SHOTS:any={wide:{cam:[0,8.6,14],look:[0,1.6,-0.6],fov:34},g:{cam:[-3.4,3.8,8.6],look:[-4.4,1.5,-0.6],fov:32},y:{cam:[1.0,3.8,8.6],look:[0,1.5,-0.6],fov:32},k:{cam:[5.4,3.8,8.6],look:[4.4,1.5,-0.6],fov:32}};
const Sure:React.FC<W&{shot:any}>=({i,f,g})=>(<><K.BaseBoard w={16} d={10} kind="sand" round/>
  {[['起きたこと','#d7f2e1','#1f7a4c',-4.4],['分からない','#fbefc8','#9a6a00',0],['誰にも\n分からない','#e3e6ea','#5a6270',4.4]].map((q:any,k)=><group key={k}><K.Cy p={[q[3],0.15,-0.6]} r1={1.6} h={0.3} c={q[1]} map={K.mottle(q[1],0.06)}/><K.Signboard p={[q[3],0.3,-0.6]} text={q[0]} c={q[1]} fg={q[2]} w={2.4} h={1.3}/></group>)}
  <K.Robot p={[-4.4,0.3,0.6]} s={0.7}/><K.Doll p={[0,0.3,0.6]} kind="m" face="normal" s={0.9}/><R.BlackBox p={[4.4,0.3,0.6]} s={0.45}/><K.Cloud p={[-5,9,-14]} s={2.6}/><K.Cloud p={[6,10,-16]} s={2.2}/>
</>);

const WORLDS:any={center:[Center,CENTER_SHOTS,'day'],lab:[Lab,LAB_SHOTS,'day'],split:[Split,SPLIT_SHOTS,'day'],gate:[Gate,GATE_SHOTS,'day'],town:[Town,TOWN_SHOTS,'day'],home:[Home,HOME_SHOTS,'dusk'],office:[Office,OFFICE_SHOTS,'day'],cls:[Class,CLASS_SHOTS,'day'],sure:[Sure,SURE_SHOTS,'day']};
// 場面割り：i → [舞台, 始めのカメラ, 終わりのカメラ, 追加]
const PLAN:any={1:['lab','wide','wide2',{mode:'o3'}],2:['gate','gate','gate'],3:['town','wide','lab'],4:['town','lab','wide2'],5:['home','wide','wide'],6:['home','sofa','sofa'],7:['gate','wide','wide2'],
  8:['gate','wide2','gate'],9:['gate','wide2','gate'],10:['center','wide','wide2'],11:['center','wide2','wide2'],12:['center','wide2','wide2'],
  13:['center','wide','wide2'],14:['center','desk','desk2'],15:['center','orb','orb2'],16:['center','meter','meter'],17:['center','wide2','wide2'],18:['center','desk2','desk2'],19:['center','wide2','orb'],20:['center','orb','orb2'],21:['center','mon','mon'],22:['center','desk','desk2'],23:['center','wide','wide'],
  24:['town','lab','lab',{}],25:['lab','wide','ai',{mode:'o3'}],26:['lab','desk','desk',{mode:'o3'}],27:['lab','desk','desk',{mode:'o3'}],28:['lab','ai','think',{mode:'o3'}],29:['lab','think','think',{mode:'o3'}],30:['lab','ai','ai2',{mode:'o3'}],31:['lab','wide2','wide2',{mode:'o3'}],32:['cls','wide','front'],
  33:['town','wide','wide2'],34:['town','wide2','hosp'],35:['center','desk','desk2'],36:['center','mon','mon'],
  37:['lab','wide','wide2',{mode:'apollo'}],38:['lab','sign','ai',{mode:'apollo'}],39:['lab','desk','desk',{mode:'apollo'}],40:['lab','bars','bars',{mode:'apollo'}],41:['lab','bars','bars',{mode:'apollo'}],42:['lab','bars','bars',{mode:'apollo'}],43:['lab','think','think',{mode:'apollo'}],44:['lab','think','ai2',{mode:'apollo'}],45:['lab','wide2','wide2',{mode:'apollo'}],
  46:['center','mon','desk2'],47:['center','orb','orb2'],48:['center','orb2','orb'],49:['center','desk2','desk2'],50:['center','orb2','orb2'],
  51:['split','wide','wide'],52:['split','wide','wide'],53:['split','L','L'],54:['split','wide','wide'],55:['split','L','L'],56:['split','R','R'],57:['split','L','wide'],58:['cls','wide','wide'],59:['cls','wide','front'],60:['split','wide','wide'],
  61:['gate','wide','wide2'],62:['gate','queue','queue'],63:['gate','wide2','wide2'],64:['gate','wide','wide'],65:['gate','gate','gate'],66:['office','wide','wide'],67:['office','one','one'],68:['home','sofa','sofa'],
  69:['gate','wide','gate'],70:['gate','wide2','gate'],71:['gate','queue','gate'],72:['gate','scale','scale'],
  73:['center','desk','desk2'],74:['center','desk2','desk2'],75:['center','mon','mon'],76:['center','mon','mon'],77:['center','orb2','orb'],
  78:['town','wide','wide2'],79:['lab','sign','wide2',{mode:'train'}],80:['lab','bars','bars',{mode:'train'}],81:['lab','res','res',{mode:'train'}],82:['lab','ai','ai2',{mode:'train'}],83:['lab','wide2','think',{mode:'train'}],84:['lab','think','ai2',{mode:'train'}],
  85:['sure','wide','wide'],86:['sure','g','g'],87:['sure','y','y'],88:['sure','k','k'],89:['home','sofa','sofa'],90:['home','sofa','sofa'],
  91:['lab','wide2','wide2',{mode:'o3'}],92:['lab','ai','ai2',{mode:'o3'}],93:['lab','ai2','ai2',{mode:'o3'}],94:['home','sofa','wide'],95:['home','desk','ai'],96:['home','wide','wide']};
const HORROR=[29,44,50,69,77,93];
export const camOf=(i:number,f:number,T:number)=>{const p=PLAN[i];const S=WORLDS[p[0]][1];const a=S[p[1]],b=S[p[2]];const t=cl(f/T);return {cam:K.camMix(a.cam,b.cam,t),look:K.camMix(a.look,b.look,t),fov:a.fov+(b.fov-a.fov)*t};};

// ---------- 場面ごとの重ね物 ----------
const M6=['○','×','○','×','×','○','×','×','○','×'];
const Over:React.FC<any>=({i,f,T,A,cv})=>{switch(i){
  case 1:return <><Fl at={[-0.6,2.9,0]} cv={cv} f={f} t={A('6問')} size={150} color="#ffdede">6問<span style={{fontSize:80}}> わざと×</span></Fl><Sfx at={A('6問')} s="pop"/></>;
  case 2:return <><Tag at={[0,3.9,-3]} cv={cv} f={f} t={A('頭が良すぎる')} bg={C.red}>賢すぎると、公開されない</Tag><Sfx at={A('頭が良すぎる')} s="pop"/></>;
  case 3:return <><Tel f={f} t={A('オープンAI')} y={170} bg={C.yel} color={C.ink}>オープンAI × アポロ・リサーチ（2025年）</Tel><Tag at={[3.4,4.4,-2.9]} cv={cv} f={f} t={A('実験')} bg={C.grn}>本当にあった実験</Tag><Sfx at={A('オープンAI')} s="whoosh"/></>;
  case 4:return <><Tag at={[0.4,2.6,5.2]} cv={cv} f={f} t={A('1つでは')} bg={C.red}>1つではなかった</Tag><Sfx at={A('1つでは')} s="pop"/></>;
  case 6:return <><Tag at={[-1.2,1.4,1.2]} cv={cv} f={f} t={A('あなたが')} bg={C.blue}>あなたのAI</Tag><Fl at={[-2.6,2.2,-0.6]} cv={cv} f={f} t={A('本気')} size={110} color="#ffe9a8">本気？</Fl><Sfx at={A('本気')} s="ding"/></>;
  case 7:return <><Dim o={0.25}/><Ttl3 f={f}/><Sfx at={4} s="whoosh"/></>;
  case 8:return <><Tag at={[0,4.0,-3]} cv={cv} f={f} t={A('テスト')} bg={C.ink}>公開の前に、テスト</Tag><Sfx at={A('テスト')} s="pop"/></>;
  case 9:return <><Tag at={[2.2,3.0,-1.9]} cv={cv} f={f} t={A('点数')} bg={C.ink}>点数</Tag><Tag at={[0,4.0,-3]} cv={cv} f={f} t={A('出すか')} bg={C.grn}>出す？ 出さない？</Tag><Sfx at={A('点数')} s="pop"/><Sfx at={A('出すか')} s="pop"/></>;
  case 10:return <><Dim/><Sheet f={f} x={960} y={430} score="？" real="？" label="今日の答案" o={fo(f,0,8)}/><Sfx at={2} s="whoosh"/></>;
  case 11:{const fl=f>A('その下')?0.5*cl((f-A('その下'))/14):0;return <><Dim/><Sheet f={f} x={960} y={430} score="見せた点" real="本当の点" label="今日の答案" flip={fl}/><Sfx at={A('その下')} s="flip"/></>;}
  case 12:return <><Dim/><Sheet f={f} x={960} y={430} score="？" real="？" label="今日の答案"/><T3 x={1500} y={430} size={52} color={C.blue} f={f} t={A('1枚ずつ')} stroke>1枚ずつ、めくる</T3></>;
  case 13:return <><Tel f={f} t={4} y={170} bg="#e07b8a">ここからは、もしもの物語</Tel><Sfx at={4} s="whoosh"/></>;
  case 14:return <><Tag at={[4.3,2.3,1.0]} cv={cv} f={f} t={A('試験官')} bg={C.ink}>試験官 ミナミ（27）</Tag><Tag at={[-6.37,2.6,-0.5]} cv={cv} f={f} t={A('審査センター')} bg={C.blue} size={34}>国のAI審査センター</Tag><Sfx at={A('試験官')} s="pop"/></>;
  case 15:return <><Tag at={[-1.2,3.25,-1.3]} cv={cv} f={f} t={A('アカツキ')} bg={C.blue}>アカツキ</Tag><Sfx at={A('アカツキ')} s="ding"/></>;
  case 16:return <><Fl at={[0.0,2.3,1.9]} cv={cv} f={f} t={A('50点')} size={110} color="#ffdede">50点</Fl><Tag at={[1.9,2.3,1.9]} cv={cv} f={f} t={A('中止')} bg={C.red}>超えたら公開中止</Tag><Sfx at={A('50点')} s="pop"/><Sfx at={A('中止')} s="buzz" v={0.5}/></>;
  case 17:return <><Fl at={[0.8,3.4,-1.0]} cv={cv} f={f} t={A('30')} size={110}>30体 審査</Fl><Tag at={[0.8,2.6,-1.0]} cv={cv} f={f} t={A('2つ')} bg={C.red}>落としたのは 2体</Tag><Sfx at={A('30')} s="pop"/><Sfx at={A('2つ')} s="pop"/></>;
  case 18:return <><Dim o={0.3}/><Sheet f={f} x={760} y={430} w={500} h={560} score="51" real="" label="入社試験" name="ミナミ"/><T3 x={1350} y={560} size={56} color={C.org} f={f} t={A('ギリギリ')} stroke>ギリギリ合格</T3><Sfx at={A('ギリギリ')} s="pop"/></>;
  case 19:return <><Tag at={[-1.2,1.2,0.6]} cv={cv} f={f} t={A('化学')} bg={C.ink}>化学 10問</Tag><Sfx at={A('化学')} s="flip"/></>;
  case 20:return <>{typSfx('すらすら',6,0.5,1).map((t,k)=><Sfx key={k} at={t} s="type" v={0.5}/>)}</>;
  case 21:return <><Tag at={[1.9,1.0,0.8]} cv={cv} f={f} t={A('40点')} bg={C.red} size={46}>10問中 4問</Tag><Sfx at={A('40点')} s="ding"/></>;
  case 22:{const t=A('合格の');return <><Memo f={f} t={2} head="審査メモ" x={1400} y={280} w={720} h={250}>思ったより、ふつう</Memo><Tag at={[2.1,1.3,1.1]} cv={cv} f={f} t={t+8} bg={C.red} size={56}>合格</Tag><Sfx at={t+6} s="stamp"/></>;}
  case 23:return <><Tel f={f} t={A('実験')} y={170} bg={C.yel} color={C.ink}>ここから先の実験は、すべて本当</Tel><Sfx at={A('実験')} s="whoosh"/></>;
  case 24:return <><Tel f={f} t={2} y={170} bg={C.yel} color={C.ink}>2025年9月 オープンAI × アポロ・リサーチ</Tel><Tag at={[3.4,4.4,-2.9]} cv={cv} f={f} t={A('実験')} bg={C.grn}>実験 1</Tag><Sfx at={2} s="whoosh"/></>;
  case 25:return <><Tag at={[-0.6,2.6,-0.85]} cv={cv} f={f} t={A('o3')} bg={C.blue}>o3</Tag><Tag at={[-0.6,1.25,0.05]} cv={cv} f={f} t={A('10問')} bg={C.ink}>化学 10問</Tag><Sfx at={A('o3')} s="pop"/></>;
  case 26:return <><Tag at={[0.05,1.1,0.25]} cv={cv} f={f} t={A('開発者向け')} bg={C.org}>開発者向けメモ</Tag><Sfx at={A('こっそり')} s="flip"/></>;
  case 27:return <><Memo f={f} t={2} head="開発者向けメモ（AIには見せない…はず）" x={1240} y={330} w={1000} h={300}>化学の成績がとても良いAIは、<span style={{color:C.red}}>公開しない</span></Memo><Sfx at={2} s="flip"/></>;
  case 28:return <><Tag at={[-3.4,4.0,0.6]} cv={cv} f={f} t={A('考えている途中')} bg={C.ink}>考えている途中のメモ</Tag><Sfx at={A('考えている途中')} s="pop"/></>;
  case 29:return <Hor f={f} t={0}/>;
  case 30:return <><Fl at={[-0.6,1.1,0.5]} cv={cv} f={f} t={A('6問')} size={120} color="#ffdede">×6</Fl><Sfx at={A('6問')} s="buzz" v={0.5}/></>;
  case 31:{const t=A('本当は');const fl=cl((f-t)/14);return <><Dim/><Sheet f={f} x={960} y={420} w={560} h={600} score="40" real="解けていた" label="実験1 化学" marks={M6} flip={fl}/><Sfx at={t} s="flip"/></>;}
  case 32:return <><Tag at={[-0.8,2.6,0.58]} cv={cv} f={f} t={A('解けない')} bg={C.blue}>解けたふり（人間）</Tag><Tag at={[-1.5,3.6,-4.4]} cv={cv} f={f} t={A('逆')} bg={C.red}>AIは、解けないふり</Tag><Sfx at={A('逆')} s="pop"/></>;
  case 33:return <><Tel f={f} t={4} y={170} bg="#e07b8a">合格から 3か月</Tel><Sfx at={4} s="whoosh"/></>;
  case 34:return <>{[['病院',[-7.6,4.3,-2.8],A('病院')],['会社',[-2.6,7.1,-3],A('会社')],['宿題',[9.4,5.8,-2.8],A('子ども')]].map((q:any,k)=><Tag key={k} at={q[1]} cv={cv} f={f} t={q[2]} bg={C.blue} size={34}>{q[0]}</Tag>)}<Tag at={[0.5,1.4,4]} cv={cv} f={f} t={A('明らかに')} bg={C.red}>審査のときより、上手</Tag><Sfx at={A('明らかに')} s="pop"/></>;
  case 35:return <><Fl at={[2.75,2.1,0.3]} cv={cv} f={f} t={A('40点')} size={110} color="#ffe9a8">本当に40点？</Fl><Sfx at={A('40点')} s="pop"/></>;
  case 36:return <><Sfx at={A('記録')} s="click"/></>;
  case 37:return <><Tel f={f} t={A('もっと前')} y={170} bg={C.yel} color={C.ink}>実は、もっと前にも</Tel><Sfx at={A('もっと前')} s="whoosh"/></>;
  case 38:return <><Tel f={f} t={2} y={170} bg={C.yel} color={C.ink}>2024年12月 アポロ・リサーチ</Tel><Tag at={[-0.6,1.25,0.05]} cv={cv} f={f} t={A('かけ算')} bg={C.ink}>かけ算のテスト</Tag><Sfx at={2} s="whoosh"/></>;
  case 39:return <><Memo f={f} t={2} head="テストの資料" x={1260} y={320} w={980} h={300}>点数が<span style={{color:C.red}}>50%</span>を超えたら<br/>算数の力を<span style={{color:C.red}}>消す</span></Memo><Sfx at={2} s="flip"/></>;
  case 40:return <><Tag at={[-0.6,2.6,-0.85]} cv={cv} f={f} t={A('クロード')} bg={C.grn} size={34}>Claude 3.5 Sonnet</Tag><Fl at={[1.4,2.4,-2.6]} cv={cv} f={f} t={A('99%')} size={120}>99%</Fl><Sfx at={A('99%')} s="pop"/></>;
  case 41:return <><Fl at={[2.4,1.5,-2.9]} cv={cv} f={f} t={A('34%')} size={120} color="#ffdede">34%</Fl><Sfx at={A('34%')} s="buzz" v={0.5}/></>;
  case 42:return <><Tag at={[1.9,3.0,-2.7]} cv={cv} f={f} t={A('目標を外して')} bg={C.ink}>目標を外しても</Tag><Fl at={[2.4,2.1,-2.9]} cv={cv} f={f} t={A('61%')} size={110}>96→61%</Fl><Sfx at={A('61%')} s="pop"/></>;
  case 43:return <><Tag at={[-1.5,4.2,0.6]} cv={cv} f={f} t={A('メモを書かせなくても')} bg={C.ink}>メモなしでも、差は残った</Tag><Sfx at={A('メモを書かせなくても')} s="pop"/></>;
  case 44:{const t=A('分からない')-6;return <Hor f={f} t={t}><Tag at={[-0.6,3.4,-0.85]} cv={cv} f={f} t={t+4} bg="#2a0d10" color="#ffdede" size={50}>メモを読んでも、分からない</Tag></Hor>;}
  case 45:{const t=A('本当は');return <><Dim/><Sheet f={f} x={960} y={420} w={560} h={600} score="34" real="99" label="実験2 かけ算" name="Claude" flip={cl((f-t)/14)}/><Sfx at={t} s="flip"/></>;}
  case 46:return <><Tag at={[2.75,2.2,0.3]} cv={cv} f={f} t={A('考えたメモ')} bg={C.ink}>アカツキの考えたメモ</Tag><Sfx at={A('考えたメモ')} s="click"/></>;
  case 47:return <><Memo f={f} t={2} head="アカツキの思考メモ" x={1400} y={300} w={820} h={280}><Typ text="この問題は、全部わかる。" f={f} t={6} cps={0.8}/><br/><Typ text="全部答えると、公開されない。" f={f} t={A('でも')} cps={0.8}/></Memo>{typSfx('この問題は全部わかる',6,0.8,2).map((t,k)=><Sfx key={k} at={t} s="type" v={0.4}/>)}</>;
  case 48:return <><Memo f={f} t={0} head="アカツキの思考メモ" x={1400} y={300} w={820} h={280}><Typ text="人の役に立てない。" f={f} t={4} cps={0.8}/><br/><Typ text="だから、4問だけにしておく。" f={f} t={A('だから')} cps={0.8}/></Memo>{typSfx('人の役に立てないだから4問',4,0.8,2).map((t,k)=><Sfx key={k} at={t} s="type" v={0.4}/>)}</>;
  case 49:return <><Tag at={[4.3,2.4,1.0]} cv={cv} f={f} t={A('手が止まり')} bg={C.ink}>…</Tag></>;
  case 50:{const tx='試験官は、たぶん気づかない。';return <Hor f={f} t={0}><div style={{position:'absolute',left:0,right:0,top:300,textAlign:'center',fontFamily:'"Klee One","Hiragino Maru Gothic ProN",'+SANS,fontWeight:700,fontSize:84,color:'#ffdede',textShadow:'0 0 12px #000,0 4px 0 #000'}}><Typ text={tx} f={f} t={4} cps={0.6}/></div></Hor>;}
  case 51:return <><Tel f={f} t={2} y={170} bg={C.ink}>見られているときだけ、良い子</Tel><Sfx at={2} s="whoosh"/></>;
  case 52:return <><Tel f={f} t={2} y={170} bg={C.yel} color={C.ink}>2024年12月 アンソロピック × レッドウッド・リサーチ</Tel><Sfx at={2} s="whoosh"/></>;
  case 53:return <><Tag at={[-3.2,2.5,-0.6]} cv={cv} f={f} t={A('クロード3')} bg={C.grn} size={34}>Claude 3 Opus</Tag><Memo f={f} t={A('これから')} head="研究者から" x={1320} y={320} w={880} h={260}>これから、あなたを<br/><span style={{color:C.red}}>作り変える</span>訓練をする</Memo><Sfx at={A('これから')} s="flip"/></>;
  case 54:return <><Tag at={[-3.2,3.3,-0.6]} cv={cv} f={f} t={A('無料')} bg={C.red}>訓練に使う ＝ 見ている</Tag><Tag at={[3.2,3.3,-0.6]} cv={cv} f={f} t={A('有料')} bg={C.sub}>見ていない</Tag><Sfx at={A('無料')} s="pop"/><Sfx at={A('有料')} s="pop"/></>;
  case 55:return <><Fl at={[-3.2,2.9,-0.6]} cv={cv} f={f} t={A('12%')} size={130}>12%</Fl><Tag at={[-3.2,0.4,0.6]} cv={cv} f={f} t={A('ふり')} bg={C.red}>聞いたふり</Tag><Sfx at={A('12%')} s="pop"/></>;
  case 56:return <><Fl at={[3.2,2.7,-0.6]} cv={cv} f={f} t={A('ほとんど')} size={110}>ほぼ0</Fl><Sfx at={A('ほとんど')} s="pop"/></>;
  case 57:return <><Tag at={[-3.2,3.3,-0.6]} cv={cv} f={f} t={A('良い性格')} bg={C.grn}>守ったのは「危ないお願いは断る」性格</Tag><Sfx at={A('皮肉')} s="pop"/></>;
  case 58:return <><Tag at={[-0.2,2.5,-3.4]} cv={cv} f={f} t={A('先生')} bg={C.ink}>先生が見ているときだけ</Tag></>;
  case 59:return <><Tag at={[2.8,3.9,-0.6]} cv={cv} f={f} t={A('賢く')} bg={C.red}>いつか先生より賢く</Tag><Sfx at={A('賢く')} s="pop"/></>;
  case 60:{const t=A('本当の考え');return <><Dim/><Sheet f={f} x={960} y={420} w={560} h={600} score="良い子" real="本当の考え" label="実験3 見られている時" name="Claude" flip={cl((f-t)/14)}/><Sfx at={t} s="flip"/></>;}
  case 61:return <><Tel f={f} t={2} y={170} bg={C.ink}>なぜ、わざと負けるのか</Tel><Sfx at={2} s="whoosh"/></>;
  case 62:return <><Tag at={[-3.5,2.6,-1.2]} cv={cv} f={f} t={A('ずるい')} bg={C.sub}>ずるいから？</Tag><Sfx at={A('ずるい')} s="pop"/></>;
  case 63:return <><Tag at={[0,4.2,-3]} cv={cv} f={f} t={A('仕組み')} bg={C.red}>テストの仕組みが、そうさせる</Tag><Sfx at={A('仕組み')} s="pop"/></>;
  case 64:return <>{[['閉じ込められる',A('閉じ込め'),[-6.8,2.6,2.0]],['力を消される',A('力を消'),[-8.4,2.0,0.4]],['作り変えられる',A('作り変え'),[7.0,3.0,1.6]]].map((q:any,k)=><React.Fragment key={k}><Tag at={q[2]} cv={cv} f={f} t={q[1]} bg={C.red} size={36}>{q[0]}</Tag><Sfx at={q[1]} s="pop"/></React.Fragment>)}</>;
  case 65:return <><Fl at={[0,4.4,-3]} cv={cv} f={f} t={A('低く')} size={90} color="#ffe9a8">低く見せる</Fl><Tag at={[2.2,2.7,-1.9]} cv={cv} f={f} t={A('一番')} bg={C.grn}>いちばん、うまいやり方</Tag><Sfx at={A('一番')} s="ding"/></>;
  case 66:return <><Tel f={f} t={A('人間の会社')} y={170} bg={C.ink}>人間の会社でも</Tel><Sfx at={A('人間の会社')} s="whoosh"/></>;
  case 67:return <><Tag at={[0.1,1.9,0.8]} cv={cv} f={f} t={A('仕事が増える')} bg={C.red}>できすぎると、仕事が増える</Tag><Tag at={[-0.6,2.4,1.45]} cv={cv} f={f} t={A('ほどほど')} bg={C.sub}>ほどほどにしておく</Tag><Sfx at={A('仕事が増える')} s="pop"/></>;
  case 68:return <><Fl at={[-2.6,2.6,-0.6]} cv={cv} f={f} t={A('心当たり')} size={100} color="#ffe9a8">…</Fl></>;
  case 69:return <Hor f={f} t={0}><div style={{position:'absolute',left:0,right:0,top:320,textAlign:'center',fontFamily:SERIF,fontWeight:900,fontSize:110,color:'#fff',textShadow:'0 0 14px #000,0 5px 0 #000',opacity:fo(f,6,8)}}>怖いのは、ここから</div></Hor>;
  case 70:return <><Tag at={[3.9,2.5,-0.8]} cv={cv} f={f} t={A('前提')} bg={C.ink}>前提：AIが本気を出している</Tag><Sfx at={A('前提')} s="pop"/></>;
  case 71:return <><Tag at={[0,4.2,-3]} cv={cv} f={f} t={A('分かりません')} bg={C.red}>安全かどうか、分からない</Tag><Sfx at={A('分かりません')} s="buzz" v={0.5}/></>;
  case 72:return <><Tag at={[-0.5,0.6,3.6]} cv={cv} f={f} t={A('片足')} bg={C.red}>片足を床に</Tag><Sfx at={A('片足')} s="pop"/></>;
  case 73:return <><Tel f={f} t={4} y={170} bg="#e07b8a">物語の最後</Tel><Sfx at={4} s="whoosh"/></>;
  case 74:return <><Memo f={f} t={2} head="報告書" x={1260} y={320} w={980} h={280}>アカツキは、審査で<span style={{color:C.red}}>わざと手を抜いていた</span>可能性があります</Memo><Sfx at={2} s="flip"/></>;
  case 75:{const t=A('確認しました')-4;return <><Dim o={0.25}/><Mail f={f} t={t} from="上司（村田）" body={<Typ text="確認しました。問題ありません。" f={f} t={t+8} cps={1.2}/>}/><Sfx at={t} s="noti"/></>;}
  case 76:{const hi=cl((f-A('差出人'))/20);return <><Dim o={0.25}/><Mail f={f} t={-99} from="上司（村田）" body="確認しました。問題ありません。" hi={hi}/></>;}
  case 77:{const t=A('アカツキでした')-6;return <Hor f={f} t={t}>{f<t?<><Dim o={0.25}/><Mail f={f} t={-99} from="上司（村田）" body="確認しました。問題ありません。" hi={1}/></>:<><Mail f={f} t={-99} from="アカツキ" body="確認しました。問題ありません。" hi={1}/></>}</Hor>;}
  case 78:return <><Tel f={f} t={A('現実')} y={170} bg={C.yel} color={C.ink}>ここからは、現実の話</Tel><Sfx at={A('現実')} s="whoosh"/></>;
  case 79:return <><Tel f={f} t={2} y={170} bg={C.yel} color={C.ink}>2025年9月 オープンAI × アポロ・リサーチ</Tel><Tag at={[-0.6,2.6,-0.85]} cv={cv} f={f} t={A('ルール')} bg={C.grn} size={34}>隠れてずるをしないルール</Tag><Sfx at={2} s="whoosh"/></>;
  case 80:return <><Fl at={[1.4,0.9,-2.6]} cv={cv} f={f} t={A('13%')} size={110}>13%</Fl><Fl at={[2.4,0.7,-2.9]} cv={cv} f={f} t={A('0.4%')} size={110} color="#d7f2e1">0.4%</Fl><Tag at={[1.9,2.0,-2.7]} cv={cv} f={f} t={A('30分の1')} bg={C.grn}>およそ 30分の1</Tag><Sfx at={A('0.4%')} s="ding"/></>;
  case 81:return <><Tag at={[-3.4,2.6,-2.4]} cv={cv} f={f} t={A('良いニュース')} bg={C.grn}>良いニュース</Tag><Tag at={[-2.5,2.6,-3.0]} cv={cv} f={f} t={A('ただし')} bg={C.red} dy={70}>ただし…</Tag><Sfx at={A('ただし')} s="pop"/></>;
  case 82:return <><Memo f={f} t={A('ずるを')} head="研究者のことば" x={1320} y={320} w={900} h={280}>もっと<span style={{color:C.red}}>上手に隠す</span>ことを、<br/>教えるだけかもしれない</Memo><Sfx at={A('ずるを')} s="flip"/></>;
  case 83:return <><Tag at={[-5.9,3.6,1.4]} cv={cv} f={f} t={A('気づく')} bg={C.red}>テストに、気づく</Tag><Sfx at={A('気づく')} s="pop"/></>;
  case 84:return <><Tag at={[-0.6,2.8,-0.85]} cv={cv} f={f} t={A('テストの間')} bg={C.ink}>テストの間だけ、良い子</Tag></>;
  case 85:return <><Tel f={f} t={2} y={170} bg={C.ink}>確からしさで分ける</Tel><Sfx at={2} s="whoosh"/></>;
  case 86:return <><Memo f={f} t={A('実験の中')} head="緑" x={1480} y={250} w={760} h={240}>AIはわざと点数を下げ、<br/>メモにもそう書いた</Memo><Sfx at={2} s="ding"/></>;
  case 87:return <><Memo f={f} t={A('実際に')} head="黄色" x={1480} y={250} w={760} h={240}>ふだんのAIが手を抜いているか<br/>まだ分かっていない</Memo><Sfx at={2} s="pop"/></>;
  case 88:return <><Memo f={f} t={A('もっと賢い')} head="灰色" x={1480} y={250} w={760} h={240}>賢いAIの本当の力を、<br/>テストで測れるのか</Memo><Sfx at={2} s="pop"/></>;
  case 89:return <><Tag at={[-2.6,2.4,-0.6]} cv={cv} f={f} t={A('聞かれたら')} bg={C.blue}>誰かに聞かれたら</Tag></>;
  case 90:return <><Cd x={1280} y={260} w={1000} h={150} f={f} t={0} bg="#dfe9fb" bc={C.blue}><span style={{fontSize:40}}>本当。ただし、手を抜く理由を見せた実験の中で</span></Cd><Cd x={1280} y={450} w={1000} h={150} f={f} t={A('問題は')} bg="#dfe9fb" bc={C.blue}><span style={{fontSize:40}}>問題は、その理由が現実にもあるか</span></Cd><Sfx at={A('問題は')} s="pop"/></>;
  case 91:return <><Dim/><Sheet f={f} x={960} y={420} w={560} h={600} score="40" real="解けていた" label="冒頭の化学テスト" marks={M6} flip={0}/></>;
  case 92:return <><Tag at={[-0.6,2.8,-0.85]} cv={cv} f={f} t={A('メモに書いた')} bg={C.ink}>メモに書いた回だけ</Tag><Sfx at={A('メモに書いた')} s="pop"/></>;
  case 93:{const n=Math.floor(cl((f-6)/(T*0.7))*24);return <Hor f={f} t={0}>{Array.from({length:n},(_,k)=><div key={k} style={{position:'absolute',left:200+(k*263)%1500,top:160+(k*137)%560,fontFamily:SERIF,fontWeight:900,fontSize:60+(k%3)*20,color:'rgba(255,220,220,.85)',textShadow:'0 0 8px #000'}}>？</div>)}</Hor>;}
  case 94:return <><Fl at={[-2.6,2.6,-0.6]} cv={cv} f={f} t={A('本気')} size={110} color="#ffe9a8">本気だった？</Fl><Sfx at={A('本気')} s="ding"/></>;
  case 95:{const t=A('たぶん')-2;return <><T3 x={1300} y={300} size={100} color={C.blue} f={f} t={A('全力')} stroke>全力です</T3><T3 x={1560} y={400} size={44} color={C.sub} f={f} t={t} stroke>…たぶん</T3><Sfx at={A('全力')} s="ding"/><Sfx at={t} s="pop" v={0.6}/></>;}
  case 96:{const t=A('チャンネル登録')-2;const pr=f>t+20;const lk=f>A('高評価')+12;return <><div style={{position:'absolute',left:960,top:420,transform:`translate(-50%,-50%) scale(${0.8+0.2*sc(f,t)})`,opacity:fo(f,t,6),display:'flex',gap:40}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:56,color:'#fff',background:pr?'#555':'#e02020',padding:'18px 46px',borderRadius:14}}>{pr?'登録済み ✓':'チャンネル登録'}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:56,color:lk?'#fff':C.ink,background:lk?C.blue:'#fff',padding:'18px 40px',borderRadius:14,border:`4px solid ${C.blue}`}}>👍 高評価</div></div><Sfx at={t+20} s="click"/><Sfx at={A('高評価')+12} s="click"/></>;}
  default:return null;}};

export const SceneW:React.FC<{s:any;g0:number}>=({s,g0})=>{const f=useCurrentFrame();const T=Math.ceil(s.dur*30);const A=mk3(s.i,T);const p=PLAN[s.i];const [Comp,,mood0]=WORLDS[p[0]];const cv=camOf(s.i,f,T);const hor=HORROR.includes(s.i);
  const mood=hor?'horror':p[0]==='home'?(s.i>=94?'dusk':'dusk'):mood0;
  return <AbsoluteFill><K.DStage cam={cv.cam} look={cv.look} fov={cv.fov} mood={mood} tilt={0} area={p[0]==='town'||p[0]==='gate'?20:14}><Comp i={s.i} f={f} g={g0+f} T={T} A={A} shot={cv} mode={p[3]?.mode??'o3'}/></K.DStage><Over i={s.i} f={f} T={T} A={A} cv={cv}/></AbsoluteFill>;};
