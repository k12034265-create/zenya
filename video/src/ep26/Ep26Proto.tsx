// ep26「AIが、インターネットの鍵の弱点を見つけた」冒頭の試作（台本v1の1〜7行）。
// 舞台は1つ：夜明けの住宅街の通り（ジオラマ residential、時間 morning）。台詞の主役は「玄関の鍵」→ 玄関が並ぶ通りで鍵屋が鍵を替える。
// 定点装置：通りの「付け替えカレンダー」（CalendarStand）。7行で右上に小さい版を出す。主役アイコン：玄関の鍵（FrontDoor の錠）。
// 1行1出来事。証拠（4行の声明の原文）は全画面の紙芝居の板。カメラは起きていることへゆっくり移るだけ（寄り引きのくり返しはしない）。
// 部品：FrontDoor（HomeKit）、Person2、AiNet2、KeyKit（CalendarStand・KeyCrate は今回新しく足した）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps,interpolate,Easing} from 'remotion';
import T from './timeline.json';
import {Diorama} from '../dio/Dioramas';
import {FrontDoor} from '../HomeKit';
import {Person2} from '../Person2';
import {AiNet2} from '../AiNet2';
import {CalendarStand,KeyCrate} from '../KeyKit';
import {LedSign} from '../DKit4';
import {KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
export const EP26P_DUR=Math.ceil((T.total+1.6)*FPS);
const LN=T.lines;
const LI=(n:number)=>LN.find(l=>l.n===n)!;
const S=(n:number)=>Math.round(LI(n).start*FPS);
const E=(n:number)=>Math.round((LI(n).start+LI(n).dur)*FPS);
const wordAt=(n:number,word:string)=>{const l=LI(n);const i=l.text.indexOf(word);return Math.round((l.start+l.dur*Math.max(0,i)/l.text.length)*FPS);};
const ez=(f:number,a:number,b:number)=>interpolate(f,[a,b],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp',easing:Easing.inOut(Easing.cubic)});
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const io=(t:number,d=10)=>t<0?0:Math.min(1,t/d);
const RED='#d23a32',GOLD='#ffd15a',PAPER='#fbf7ee',INK='#1b1f2a',NAVY='#14284b',SUBC='#3d5275';
const SANS="'Noto Sans CJK JP','Noto Sans JP',sans-serif",SERIF="'Noto Serif CJK JP','Noto Serif JP',serif";

// ======================= 3D：夜明けの住宅街の通り =======================
// 通りは、歩く人や車の通らない家の間の細い道（z=-3.2）。奥の列の家（ジオラマの家と同じ位置）の玄関に FrontDoor を重ねる（家の扉 0.24×0.36 に合わせて 0.25 倍）
const HOUSES=[{x:-6.029,z:-4.463,w:1.483},{x:-4.051,z:-4.505,w:1.427},{x:-2.259,z:-4.484,w:1.466},{x:-0.394,z:-4.423,w:1.512}];
const DOORS=HOUSES.map(h=>({x:h.x+h.w*0.26,z:h.z+0.575+0.012}));
const CAL=[-2.85,0.006,-3.45];
const SHOT:Record<string,{cam:number[],cam2:number[],look:number[],fov:number}>={
  key:{cam:[-3.5,0.33,-3.45],cam2:[-3.46,0.35,-3.3],look:[-3.6,0.29,-3.92],fov:30},
  cal:{cam:[-1.85,0.56,-2.75],cam2:[-2.08,0.5,-2.95],look:[-2.9,0.4,-3.5],fov:42},
  street:{cam:[0.9,0.85,-2.9],cam2:[0.6,0.82,-2.9],look:[-4.5,0.35,-3.65],fov:44},
  nsa:{cam:[-1.15,0.64,-2.85],cam2:[-1.3,0.64,-2.85],look:[-3.2,0.38,-3.45],fov:42},
  mom:{cam:[-0.95,0.55,-2.6],cam2:[-1.05,0.55,-2.65],look:[-2.15,0.3,-3.62],fov:40},
  smith:{cam:[-6.45,0.92,-2.82],cam2:[-6.3,0.9,-2.84],look:[-5.3,0.3,-3.75],fov:42},
  calc:{cam:[-2.35,0.95,-2.9],cam2:[-2.42,0.92,-2.92],look:[-2.9,0.62,-3.5],fov:46}};
const camAt=(f:number,plan:[number,string][])=>{let i=0;while(i+1<plan.length&&f>=plan[i+1][0])i++;
  const [f0,id0]=plan[i];const cut=id0.startsWith('!');const id=id0.replace('!','');const nx=plan[i+1];const f1=nx?nx[0]:EP26P_DUR;const S0=SHOT[id];
  const k=Math.min(1,Math.max(0,(f-f0)/Math.max(1,f1-f0)));
  let cam=mix(S0.cam,S0.cam2,k),look=S0.look,fov=S0.fov;
  if(i>0&&!cut){const P=SHOT[plan[i-1][1].replace('!','')];const m=ez(f,f0,f0+45);cam=mix(P.cam2,cam,m);look=mix(P.look,look,m);fov=P.fov+(fov-P.fov)*m;}
  return {cam,look,fov};};

type St={f:number,flip:number,nsa:number,nsaUp:number,mom:number,smith:number,crate:number,ball:number,price:number};
const Street:React.FC<{cam:number[],look:number[],fov:number,st:St}>=({cam,look,fov,st})=>{const {f}=st;const s=f/FPS;
  return <Diorama id="residential" era="now" time="morning" cam={cam} look={look} fov={fov}>
    {DOORS.map((d,i)=><FrontDoor key={i} at={[d.x,0.06,d.z]} s={0.25} n={1} color={['#5b7f7a','#7a5a42','#4f6b8a','#8a4b3a'][i]}/>)}
    <CalendarStand at={CAL} s={0.8} flip={st.flip}/>
    {/* 3行：役人（スーツ）は日めくりの横に立っていて、声に合わせて口に手を当てて呼びかける */}
    {st.nsa>0&&<Person2 at={[-3.4,0,-3.32]} rotY={0.5} s={0.8} outfit="suit" t={s} pose="callOut" blend={st.nsaUp} face="shout" hairStyle="short" glasses="square"/>}
    {/* 5行：母親が自分の家の玄関の前でスマホを顔にかざす */}
    {st.mom>0&&<Person2 at={[DOORS[2].x+0.2,0,DOORS[2].z+0.3]} rotY={0.35} s={0.8} t={s} pose="phone" face="smile" hairStyle="bob" hair="#4a3226" top="#e9a7a0" skirt="#5d6b8a"/>}
    {/* 6行：鍵屋2人が玄関の前にしゃがみ、鍵を外す。外した鍵は木箱へ */}
    {st.smith>0&&f<S(7)-6&&<>
      <Person2 at={[DOORS[0].x+0.02,0,DOORS[0].z+0.42]} rotY={Math.PI} s={0.8} t={s} outfit="work" pose="kneel" face="focus" hairStyle="buzz" top="#3f6b8f"/>
      <Person2 at={[DOORS[1].x-0.04,0,DOORS[1].z+0.36]} rotY={Math.PI} s={0.8} t={s+1} outfit="work" pose="kneel" face="flat" hairStyle="buzz" top="#3f6b8f"/>
    </>}
    {st.crate>0&&<KeyCrate at={[DOORS[0].x+0.45,0,DOORS[0].z+0.36]} s={0.5} n={Math.round(3+3*st.crate)}/>}
    {/* 2行：道の端の電光板。値段が100万円から75万円へ下がる */}
    {st.price>=0&&f<E(2)+15&&<LedSign p={[-2.3,0.006,-2.92]} rot={Math.PI/2-0.15} s={0.13} text={`${Math.round(100-25*st.price)}万円`} fg={st.price>0.02?'#ff6b5a':'#ffb347'}/>}
    <group userData={{float:true,lintSkip:true}}>{st.ball>0.005&&<AiNet2 f={f} p={[-5.0,1.35,-5.6]} s={0.35*st.ball} power={0.6}/>}</group>
  </Diorama>;};

// ======================= 2D =======================
const Outline=(c=NAVY,w=10):React.CSSProperties=>({WebkitTextStroke:`${w}px ${c}`,paintOrder:'stroke fill'});
// 1行：大きな日付
const BigDate:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:100,top:90,opacity:a,transform:`translateY(${(1-a)*20}px)`,fontFamily:SANS}}>
    <div style={{fontSize:150,fontWeight:900,lineHeight:1.0,color:GOLD,...Outline(NAVY,13)}}>2027年3月15日</div>
    <div style={{fontSize:62,fontWeight:900,color:'#fff',marginTop:14,...Outline(NAVY,9)}}>Chromeが、ある「鍵」を信用しなくなる</div>
  </div>;};
// 1行の後半：12/2 警告 → 12/3 決定 の2枚の札
const TwoDays:React.FC<{t:number}>=({t})=><div style={{position:'absolute',right:90,top:150,display:'flex',gap:22,fontFamily:SANS}}>
  {[['12月2日','AIの研究所の報告を受け、アメリカ政府が警告'],['12月3日','Chrome（グーグルのブラウザ）が期限を決定']].map(([d,x],i)=>{const a=io(t-i*20,10);
    return <div key={i} style={{width:330,opacity:a,transform:`translateY(${(1-a)*24}px)`,background:'rgba(255,253,246,.95)',borderRadius:14,border:`4px solid ${i?RED:NAVY}`,padding:'14px 18px',boxShadow:'0 12px 26px rgba(0,0,0,.25)'}}>
      <div style={{fontSize:40,fontWeight:900,color:i?RED:NAVY}}>{d}</div>
      <div style={{fontSize:25,fontWeight:800,color:INK,lineHeight:1.35,marginTop:6}}>{x}</div></div>;})}
</div>;
// 2行：100万円 → 75万円
const MoneyDrop:React.FC<{t:number,k:number}>=({t,k})=>{const a=io(t,10);const v=Math.round(100-25*k);
  return <div style={{position:'absolute',left:100,top:120,opacity:a,fontFamily:SANS}}>
    <div style={{fontSize:40,fontWeight:900,color:'#fff',...Outline(NAVY,8)}}>ビットコイン　12月1日〜5日</div>
    <div style={{fontSize:170,fontWeight:900,lineHeight:1.05,color:k>0.02?'#ff8a7a':GOLD,...Outline(NAVY,14)}}>{v}<span style={{fontSize:90}}>万円</span></div>
    <div style={{fontSize:48,fontWeight:900,color:'#fff',opacity:io(k*30-20,8),...Outline(RED,9)}}>4分の1が消えた</div>
  </div>;};
// 3行：NSAの勧告の札
const NsaCard:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',right:100,top:130,width:820,opacity:a,transform:`translateX(${(1-a)*30}px)`,background:'rgba(255,253,246,.96)',borderRadius:18,border:`5px solid ${NAVY}`,padding:'22px 30px',fontFamily:SANS,boxShadow:'0 14px 30px rgba(0,0,0,.28)'}}>
    <div style={{fontSize:28,fontWeight:800,color:SUBC}}>アメリカ国家安全保障局（NSA）　2026年12月2日</div>
    <div style={{fontSize:72,fontWeight:900,color:INK,lineHeight:1.2,marginTop:10}}>「今すぐ、<br/><span style={{color:RED}}>新しい暗号へ</span>移れ」</div>
  </div>;};
// 4行：2社の共同声明（全画面の板）
const Board:React.FC<{o:number,children:any}>=({o,children})=><AbsoluteFill style={{opacity:o,background:`radial-gradient(ellipse at 50% 40%, #fffdf7 0%, ${PAPER} 60%, #efe7d6 100%)`,fontFamily:SANS,color:INK}}>
  <AbsoluteFill style={{backgroundImage:'linear-gradient(rgba(27,31,42,.035) 1px,transparent 1px),linear-gradient(90deg,rgba(27,31,42,.035) 1px,transparent 1px)',backgroundSize:'48px 48px'}}/>{children}</AbsoluteFill>;
const Statement:React.FC<{t:number,qAt:number,hideAt:number}>=({t,qAt,hideAt})=>{const tq=t-qAt;const th=t-hideAt;
  return <div style={{position:'absolute',left:170,right:170,top:120}}>
    <div style={{fontSize:32,fontWeight:800,color:SUBC,opacity:io(t,10)}}>OpenAI・Anthropic　共同声明　2026年12月5日</div>
    <div style={{fontFamily:SERIF,fontSize:40,fontStyle:'italic',color:'#4b5568',marginTop:30,opacity:io(t-8,12)}}>“…weaknesses are in the underlying mathematics and have always existed.”</div>
    <div style={{marginTop:36,fontSize:92,fontWeight:900,lineHeight:1.25,opacity:io(tq,8),transform:`scale(${1.1-0.1*io(tq,10)})`,transformOrigin:'left center'}}>「弱点は、ずっと前から<br/><span style={{backgroundImage:'linear-gradient(transparent 62%, rgba(255,209,90,.85) 62%)',backgroundSize:`${100*io(tq-25,22)}% 100%`,backgroundRepeat:'no-repeat'}}><span style={{color:NAVY}}>数学の中</span>にあった」</span></div>
    <div style={{display:'flex',alignItems:'center',gap:26,marginTop:36,opacity:io(th,8)}}>
      {/* 伏せた白い紙（中身は見せない） */}
      <div style={{width:170,height:120,background:'#fff',borderRadius:6,boxShadow:'0 10px 24px rgba(0,0,0,.22)',transform:`rotate(-4deg) translateY(${(1-io(th,10))*-30}px)`,position:'relative'}}>
        <div style={{position:'absolute',inset:16,borderRadius:4,background:'repeating-linear-gradient(#eef0f3 0 10px,#fff 10px 20px)'}}/></div>
      <div style={{fontSize:76,fontWeight:900,color:RED}}>「でも、中身は言えない」</div>
    </div>
    <div style={{marginTop:24,fontSize:22,fontWeight:700,color:SUBC,opacity:io(th-20,10)}}>出典：両社の共同声明（2026-12-05）。手法と時期は公表していない</div>
  </div>;};
// 5行：スマホの顔認証の鍵
const PhoneKey:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:90,top:110,opacity:a,transform:`translateY(${(1-a)*20}px)`,fontFamily:SANS,display:'flex',alignItems:'center',gap:30,padding:'22px 34px 22px 22px',borderRadius:22,background:'rgba(255,253,246,.72)',backdropFilter:'blur(10px)',boxShadow:'0 10px 26px rgba(0,0,0,.18)'}}>
    <div style={{width:150,height:260,borderRadius:28,background:'#1f2633',border:'6px solid #fff',position:'relative',boxShadow:'0 12px 26px rgba(0,0,0,.3)'}}>
      <div style={{position:'absolute',inset:14,borderRadius:18,background:'linear-gradient(#cfe3f1,#9fc6e6)'}}/>
      {/* 鍵の絵 */}
      <svg width="80" height="80" viewBox="0 0 80 80" style={{position:'absolute',left:35,top:90}}><rect x="18" y="36" width="44" height="34" rx="6" fill={GOLD} stroke={NAVY} strokeWidth="4"/><path d="M28 36 V26 a12 12 0 0 1 24 0 V36" fill="none" stroke={NAVY} strokeWidth="6"/><circle cx="40" cy="52" r="5" fill={NAVY}/></svg>
    </div>
    <div>
      <div style={{fontSize:54,fontWeight:900,color:'#fff',...Outline(NAVY,9)}}>あなたの<span style={{color:GOLD}}>顔認証・指紋</span>も</div>
      <div style={{fontSize:36,fontWeight:900,color:'#fff',marginTop:8,...Outline(NAVY,8)}}>中で動く鍵の多くは、同じ仲間の暗号</div>
    </div></div>;};
// 6行
const Rush:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:100,top:130,opacity:a,fontFamily:SANS}}>
    <div style={{fontSize:86,fontWeight:900,color:GOLD,...Outline(NAVY,12)}}>世界中の会社が、鍵の付け替えへ</div></div>;};
// 7行：10枚と7枚、最後は空欄
const Stacks:React.FC<{t:number,blank:number}>=({t,blank})=><div style={{position:'absolute',left:0,right:0,top:110,display:'flex',justifyContent:'center',gap:90,fontFamily:SANS}}>
  {[['10','異変が起きた日付',NAVY],['7','鍵が入れ替わる期限',RED]].map(([n,x,c],i)=>{const a=io(t-i*24,10);
    return <div key={i} style={{opacity:a,transform:`translateY(${(1-a)*30}px)`,textAlign:'center'}}>
      <div style={{position:'relative',width:300,height:260}}>
        {Array.from({length:Number(n)},(_,j)=><div key={j} style={{position:'absolute',left:20+j*4,top:20+j*4,width:240,height:200,background:'#fff',borderRadius:8,border:'3px solid #d8d2c4',boxShadow:'0 4px 10px rgba(0,0,0,.12)'}}/>)}
        <div style={{position:'absolute',left:20+(Number(n)-1)*4,top:20+(Number(n)-1)*4,width:240,height:200,background:'#fff',borderRadius:8,border:`4px solid ${c}`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:120,fontWeight:900,color:c as string}}>
          {i===1&&blank>0?<span style={{fontSize:110,color:'#b8bcc6',opacity:blank}}>？</span>:n}</div>
      </div>
      <div style={{fontSize:44,fontWeight:900,color:'#fff',...Outline(NAVY,8)}}>{x}</div>
      {i===1&&<div style={{fontSize:34,fontWeight:900,color:'#fff',marginTop:6,opacity:blank,...Outline(RED,7)}}>最後の1枚は、日付が空欄</div>}
    </div>;})}
</div>;
// 定点：右上の小さい「付け替えカレンダー」
const MiniCal:React.FC<{past:number,future:number}>=({past,future})=><div style={{position:'absolute',right:30,top:24,width:330,background:'rgba(255,253,246,.94)',borderRadius:12,border:`3px solid ${NAVY}`,padding:'8px 12px',fontFamily:SANS,boxShadow:'0 8px 22px rgba(0,0,0,.25)'}}>
  <div style={{fontSize:25,fontWeight:900,color:NAVY}}>付け替えカレンダー</div>
  <div style={{display:'flex',gap:4,marginTop:6}}>{Array.from({length:10},(_,i)=><div key={i} style={{flex:1,height:22,borderRadius:3,background:i<past?NAVY:'#d9dde6'}}/>)}</div>
  <div style={{display:'flex',gap:4,marginTop:5}}>{Array.from({length:7},(_,i)=><div key={i} style={{flex:1,height:22,borderRadius:3,background:i===6?'#fff':i<future?RED:'#f1d5d2',border:i===6?`2px dashed ${RED}`:'none'}}/>)}</div>
  <div style={{display:'flex',justifyContent:'space-between',fontSize:21,fontWeight:900,color:NAVY,marginTop:4}}><span>異変 10</span><span>期限 7</span></div>
</div>;

// 字幕：句点・読点で区切って、長い文は分ける
const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>26&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);});return out;};
const disp=(s:string)=>s.replace(/エーアイ/g,'AI').replace(/クローム/g,'Chrome');
const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(disp(l.text));const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;
  for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d+0.05)return c;t+=d;}return cs[cs.length-1];}}return '';};
const lineAt=(f:number)=>{let n=0;LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)n=l.n;});return n;};
const KIND:Record<number,{kind:'fact'|'pred'|'meta',src?:string}|null>={
  1:{kind:'fact',src:'Help Net Security 2026-12-04（Chromeの発表）・CSO 2026-12（AIの研究所の報告）'},2:{kind:'fact',src:'BIT 2026-12-07（12月1〜5日の値動き）'},
  3:{kind:'fact',src:'NSA 2026-12-02（Federal News Network）'},4:null,5:{kind:'fact',src:'パスキーの多くは楕円曲線の署名（FIDO・W3C WebAuthn）'},6:{kind:'fact',src:'各社の移行計画（Let’s Encrypt・Cloudflare・Google 2026-12）'},7:null};
const DATE:Record<number,[string,string]>={2:['2026.12.1〜5','ビットコイン'],3:['2026.12.2','勧告'],5:['いま','あなたのスマホ'],6:['2026.12','いま'],7:['2026.10〜2027','この動画で']};

export const Ep26Proto:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  const bS=ez(f,S(4)-10,S(4)+12)*(1-ez(f,E(4)+8,E(4)+28));
  const plan:[number,string][]=[[0,'key'],[wordAt(1,'エーアイ')-20,'!cal'],[S(2)-6,'street'],[S(3)-6,'nsa'],[S(5)-10,'mom'],[S(6)-6,'smith'],[S(7)-6,'calc']];
  const {cam,look,fov}=camAt(f,plan);
  const st:St={f,
    flip:(()=>{const a=wordAt(1,'すぐ後');const b=S(7)+20;const c=wordAt(7,'最後');const fl=(x:number)=>ez(f,x,x+24);const v=Math.max(0,fl(a)*(1-ez(f,a+24,a+26)));const w=fl(b)*(1-ez(f,b+24,b+26));const z=fl(c)*(1-ez(f,c+24,c+26));return Math.max(v,w,z);})(),
    nsa:f>=S(3)-6&&f<S(4)?1:0,nsaUp:ez(f,wordAt(3,'今すぐ')-6,wordAt(3,'今すぐ')+12),price:ez(f,wordAt(2,'4分の1')-6,wordAt(2,'4分の1')+30),
    mom:f>=S(5)-10&&f<S(6)?1:0,smith:f>=S(6)-6?1:0,crate:ez(f,wordAt(6,'付け替え'),wordAt(6,'付け替え')+40),
    ball:f<S(4)?ez(f,wordAt(1,'エーアイ')-10,wordAt(1,'エーアイ')+20):1};
  const kM=ez(f,wordAt(2,'4分の1')-6,wordAt(2,'4分の1')+30);
  const dt=n?DATE[n]:undefined;
  return <AbsoluteFill style={{background:'#e9d6d0'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z26/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP26P_DUR}/>
    {bS<1&&<AbsoluteFill><Street cam={cam} look={look} fov={fov} st={st}/></AbsoluteFill>}
    <TextRoot>
      {n===1&&f<wordAt(1,'エーアイ')-8&&<BigDate t={f-S(1)-6}/>}
      {n===1&&<TwoDays t={f-wordAt(1,'エーアイ')}/>}
      {n===2&&<MoneyDrop t={f-S(2)} k={kM}/>}
      {n===3&&<NsaCard t={f-wordAt(3,'今すぐ')+6}/>}
      {n===5&&<PhoneKey t={f-S(5)}/>}
      {n===6&&<Rush t={f-S(6)}/>}
      {n===7&&f<E(7)-6&&<div style={{opacity:1-ez(f,E(7)-18,E(7)-6)}}><Stacks t={f-S(7)-6} blank={ez(f,wordAt(7,'最後'),wordAt(7,'最後')+20)}/></div>}
      {bS>0&&<Board o={bS}><div style={{position:'absolute',inset:0,transform:`scale(${1+0.03*io(f-S(4),280)})`,transformOrigin:'30% 50%'}}><Statement t={f-S(4)} qAt={wordAt(4,'弱点は')-S(4)-36} hideAt={wordAt(4,'でも')-S(4)}/></div></Board>}
      {f>=E(7)-6&&<div style={{opacity:io(f-E(7)+6,10)}}><MiniCal past={0} future={0}/></div>}
      {dt&&bS<0.5&&<DateTag date={dt[0]} sub={dt[1]}/>}
      {k&&bS<0.5&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp26P=()=>(<Composition id="Ep26P" component={Ep26Proto} durationInFrames={EP26P_DUR} fps={FPS} width={1920} height={1080}/>);
