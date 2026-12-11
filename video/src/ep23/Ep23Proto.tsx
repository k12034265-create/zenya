// ep23「超知能が、最初に直す“世界の仕組み”」冒頭1分の試作（台本v1の1〜8行）。
// 方針：重要な情報は全画面の紙芝居の板、3Dの舞台は背景（カメラはほぼ固定でゆっくり寄るだけ、人の演技なし）。KOH 2026-12-11。
// 舞台：港町（ジオラマ12種の port）の朝。雨が上がる→岬の気象台に赤い修理札。見本は ep23/見本 S01。
// 新しい部品は RepairKit（WeatherStation・RepairTag・CapeMound）。それ以外は既存のキット。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import T from './timeline.json';
import {Diorama} from '../dio/Dioramas';
import {TrafficLight,Tree} from '../TownKit';
import {TowerLine} from '../InfraKit';
import {BigHospital} from '../dio/StageKit';
import {WeatherStation,RepairTag,CapeMound} from '../RepairKit';
import {KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {ez,mix,io,NAVY,SUBC,chunks} from '../ep21/Ep21Proto';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
export const EP23P_DUR=Math.ceil((T.total+1.6)*FPS);
const LN=T.lines;
const LI=(n:number)=>LN.find(l=>l.n===n)!;
export const S=(n:number)=>Math.round(LI(n).start*FPS);
const L=(n:number)=>LI(n).start;
// 行の中で、ある語を言い始めるコマ（字幕のかたまりの長さで割り振る）
const wordAt=(n:number,word:string)=>{const l=LI(n);const i=l.text.indexOf(word);return Math.round((l.start+l.dur*Math.max(0,i)/l.text.length)*FPS);};
const RED='#d23a32',GOLD='#e2b347',PAPER='#fbf6ea';

// ======================= 3D：港町の朝（1・2行、8行） =======================
// 色の組み：空＝雨雲の灰→洗われた水色／地面＝岸壁の灰・海の青／主役＝白い気象台と赤い修理札／差し色＝札の赤
// カメラ：見本S01と同じ「海側の高い所から、岸壁ごしに町と丘」。1ショットの中はゆっくり寄るだけ
const CAM0=[12.4,4.6,-12.0],CAM1=[11.2,4.0,-10.6],LOOK=[0.4,0.9,2.0];
const face=(p:number[],c:number[]=CAM1)=>Math.atan2(c[0]-p[0],c[2]-p[2]);
const T1=[ST_X()+0.33,2.18,ST_Z()-0.25];
function ST_X(){return 5.6;} function ST_Z(){return -6.4;}
const ST=[5.6,0.5,-6.4];            // 岬の上の気象台
const TL=[1.6,0,2.45];               // 交差点の信号（道の手前の歩道）
const TOWERS_AT=[0,0,15.5];          // 丘の上の鉄塔の列（x方向に並ぶ）
const HOSP=[6.6,0,10.8];             // 病院
const PortScene:React.FC<{weather:'rain'|'clear',k:number,tags:number[],f0?:number}>=({weather,k,tags})=>{
  const f=useCurrentFrame();const s=f/FPS;
  const cam=mix(CAM0,CAM1,k),look=LOOK;
  return <Diorama id="port" time="morning" weather={weather} cam={cam} look={look} fov={40}>
    {/* 岬と気象台（見本の右の手前） */}
    <CapeMound at={[ST[0],-0.05,ST[2]]} w={2.6} h={0.55} d={2.0}/>
    <WeatherStation at={ST} s={1.35} rotY={-0.6} t={s}/>
    <RepairTag at={T1} rotY={face(T1)} s={2.4} num="1" drop={tags[0]} swing={0.05*Math.sin(s*1.7)} cord={0.14}/>
    {/* 町：交差点の信号・丘の鉄塔・病院（2行で札が下がる） */}
    <TrafficLight at={TL} rotY={Math.PI} state={2} h={1.4}/>
    <RepairTag at={[TL[0],1.5,TL[2]-0.08]} rotY={face(TL)} s={2.0} num="2" drop={tags[1]} swing={0.06*Math.sin(s*1.9+1)}/>
    <mesh position={[0,-0.6,17]} scale={[26,3.4,5]} userData={{allowSink:true}}><sphereGeometry args={[1,40,20]}/><meshStandardMaterial color="#7fa35e" roughness={0.95}/></mesh>
    {[-12,-8,-4,4,9,13].map((x,i)=><Tree key={i} at={[x,1.6+0.4*Math.cos(x*0.3),14.2+(i%2)*0.8]} s={1.6}/>)}
    <TowerLine at={[TOWERS_AT[0],2.2,TOWERS_AT[2]]} rotY={Math.PI/2} n={4} gap={7} h={4.2}/>
    <RepairTag at={[3.5,2.2+3.4,TOWERS_AT[2]-0.3]} rotY={face([3.5,0,15])} s={4.6} num="3" drop={tags[2]} swing={0.04*Math.sin(s*1.3+2)} cord={0.2}/>
    <BigHospital at={HOSP} rotY={Math.PI} glow={weather==='rain'?0.6:0.2}/>
    <RepairTag at={[HOSP[0]-0.4,2.45,HOSP[2]-1.0]} rotY={face(HOSP)} s={3.4} num="4" drop={tags[3]} swing={0.05*Math.sin(s*1.5+3)}/>
  </Diorama>;};

// ======================= 2Dの札 =======================
// 1行目：答えの1文（右上、3Dの空の上）
const Hook:React.FC<{t:number}>=({t})=>{const a=io(t-4,12),b=io(t-90,12);
  const c=io(t-150,8);
  return <div style={{position:'absolute',left:110,top:120,opacity:a,transform:`translateY(${(1-a)*20}px)`}}>
    <div style={{fontSize:40,fontWeight:900,color:'#fff',WebkitTextStroke:'6px #14284b',paintOrder:'stroke fill'}}>超知能が最初に直すのは</div>
    <div style={{fontSize:150,fontWeight:900,lineHeight:1.05,color:'#fff',WebkitTextStroke:'12px #14284b',paintOrder:'stroke fill'}}>「<span style={{color:'#ffd15a'}}>天気予報</span>」</div>
    <div style={{marginTop:18,opacity:b,display:'inline-flex',alignItems:'baseline',gap:18,background:'rgba(255,253,246,.94)',borderRadius:14,padding:'10px 26px',boxShadow:'0 8px 24px rgba(0,0,0,.25)'}}>
      <span style={{fontSize:40,fontWeight:900,color:NAVY}}>15日先の予報</span>
      <span style={{fontSize:34,fontWeight:800,color:SUBC}}>スパコンで数時間 →</span>
      <span style={{fontSize:80,fontWeight:900,color:RED,display:'inline-block',opacity:c,transform:`scale(${1.4-0.4*c})`}}>8分</span>
    </div></div>;};
// 2行目：順番待ちの列（左上に小さく、言葉に合わせて1つずつ）
const QUEUE=['天気','信号','電線','薬'];
const Queue:React.FC<{t:number,on:number[]}>=({t,on})=>
  <div style={{position:'absolute',right:110,top:110,display:'flex',gap:16,alignItems:'flex-end'}}>
    <div style={{fontSize:34,fontWeight:900,color:'#fff',WebkitTextStroke:'6px #14284b',paintOrder:'stroke fill',marginRight:8,opacity:io(t,10)}}>修理の順番待ち</div>
    {QUEUE.map((q,i)=>{const a=on[i];return a<=0?null:<div key={i} style={{opacity:a,transform:`translateY(${(1-a)*-40}px)`}}><MiniTag n={i+1} label={q}/></div>;})}
  </div>;
// 2Dの修理札（定点と同じ形）
const MiniTag:React.FC<{n:number,label:string,w?:number,stamp?:boolean,swing?:number,dim?:boolean}>=({n,label,w=110,stamp,swing=0,dim})=>{const h=w*1.5;
  return <div style={{width:w,display:'flex',flexDirection:'column',alignItems:'center',transform:`rotate(${swing}deg)`,transformOrigin:'50% 0'}}>
    <div style={{width:2,height:w*0.22,background:'#efe6cf'}}/>
    <svg width={w} height={h} viewBox="0 0 100 150" style={{filter:'drop-shadow(0 6px 10px rgba(0,0,0,.3))'}}>
      <path d="M22 0 H78 L100 22 V150 H0 V22 Z" fill={dim?'#b9878a':RED} stroke="#a6262a" strokeWidth="3"/>
      <circle cx="50" cy="20" r="9" fill="none" stroke="#d9b25a" strokeWidth="5"/>
      <text x="50" y="98" fontSize="62" fontWeight="900" fill="#fff6e8" textAnchor="middle" fontFamily="'Noto Sans CJK JP','Noto Sans JP',sans-serif">{n}</text>
      {stamp&&<circle cx="50" cy="78" r="34" fill="none" stroke="#fff6e8" strokeWidth="4" opacity="0.9"/>}
    </svg>
    {w>=60&&<div style={{marginTop:6,fontSize:w*0.3,fontWeight:900,color:'#fff',WebkitTextStroke:`${w*0.05}px #14284b`,paintOrder:'stroke fill',whiteSpace:'nowrap'}}>{label}</div>}
  </div>;};

// ======================= 紙芝居の板 =======================
const BOARD={left:90,right:90,top:96,bottom:210};
const Board:React.FC<{f:number,a:number,b:number,children:any,bg?:string}>=({f,a,b,children,bg=PAPER})=>{
  if(f<a-2||f>b+12)return null;const kin=ez(f,a,a+10),kout=ez(f,b,b+10);const x=(1-kin)*1920-kout*1920;
  return <div style={{position:'absolute',left:BOARD.left,right:BOARD.right,top:BOARD.top,bottom:BOARD.bottom,transform:`translateX(${x}px)`,background:bg,borderRadius:18,border:`10px solid ${NAVY}`,boxShadow:'0 18px 50px rgba(0,0,0,.35)',overflow:'hidden'}}>
    <div style={{position:'absolute',inset:0,backgroundImage:'repeating-linear-gradient(0deg,rgba(120,100,70,.035) 0 2px,transparent 2px 6px)'}}/>
    {children}</div>;};
const Tag:React.FC<{c:string,children:any}>=({c,children})=><span style={{background:c,color:'#fff',fontWeight:900,fontSize:26,padding:'4px 14px',borderRadius:6,whiteSpace:'nowrap'}}>{children}</span>;

// 板A（3行）：論文の1ページ目（自前で描いた紙。雑誌の誌面のまねはしない）
const BoardPaper:React.FC<{t:number}>=({t})=>{const a=io(t-6,10),b=io(t-60,12),c=io(t-150,12);
  return <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',padding:'0 80px',gap:70}}>
    <div style={{width:520,height:640,flex:'none',background:'#fff',border:'3px solid #c9c2b2',borderRadius:6,boxShadow:'0 10px 26px rgba(0,0,0,.18)',padding:'40px 38px',opacity:a,transform:`rotate(-2deg) translateY(${(1-a)*30}px)`}}>
      <div style={{fontSize:18,fontWeight:800,color:'#7a8296',letterSpacing:2}}>ARTICLE</div>
      <div style={{fontSize:34,fontWeight:900,color:'#1b1f2a',lineHeight:1.25,marginTop:12,fontFamily:'serif'}}>Probabilistic weather forecasting with machine learning</div>
      <div style={{fontSize:17,color:'#5a6378',marginTop:14}}>Ilan Price, Alvaro Sanchez-Gonzalez, Ferran Alet, … Matthew Willson</div>
      <div style={{height:3,background:'#e2b347',marginTop:22,width:'40%'}}/>
      {Array.from({length:14},(_,j)=><div key={j} style={{height:9,width:`${[96,90,94,84,92,70,95,88,93,60,91,86,94,72][j]}%`,background:'#ddd7c9',borderRadius:4,marginTop:j?13:24}}/>)}
    </div>
    <div style={{flex:1}}>
      <div style={{display:'flex',gap:12,opacity:a}}><Tag c={NAVY}>2024年12月4日</Tag><Tag c="#2f7d5b">科学誌ネイチャー</Tag></div>
      <div style={{fontSize:34,fontWeight:800,color:SUBC,marginTop:26,opacity:b}}>グーグル・ディープマインド</div>
      <div style={{fontSize:92,fontWeight:900,color:NAVY,lineHeight:1.15,marginTop:6,opacity:b}}>予報のAI<br/><span style={{color:'#b8862e'}}>「GenCast」</span></div>
      <div style={{fontSize:40,fontWeight:900,color:NAVY,marginTop:26,opacity:c}}>15日先の予報を <span style={{color:RED}}>1枚のチップで約8分</span></div>
    </div></div>;};
// 板B（4行）：1,320の項目が1つずつ埋まる（勝った項目＝金、負けた項目＝灰）
const COLS=44,ROWS=30,WIN=1283;
const BoardGrid:React.FC<{t:number}>=({t})=>{const k=Math.min(1,Math.max(0,(t-40)/150));const filled=Math.round(1320*k);const wins=Math.round(WIN*k);
  const loseSet=React.useMemo(()=>{const s=new Set<number>();let x=7;while(s.size<1320-WIN){x=(x*48271)%2147483647;s.add(x%1320);}return s;},[]);
  const pct=Math.round(972*k)/10; // 0→97.2 を単調に数える（比で出すと数字が上下にぶれる）
  return <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',padding:'0 70px',gap:60}}>
    <div style={{flex:'none'}}>
      <div style={{fontSize:30,fontWeight:900,color:NAVY,marginBottom:12}}>比べた項目：1,320（気温・風・気圧…×何日先）</div>
      <svg width={COLS*17} height={ROWS*17}>{Array.from({length:1320},(_,i)=>{const on=i<filled;const lose=loseSet.has(i);
        return <rect key={i} x={(i%COLS)*17} y={Math.floor(i/COLS)*17} width={14} height={14} rx={3} fill={!on?'#e7e1d3':lose?'#9aa3b2':GOLD}/>;})}</svg>
    </div>
    <div style={{flex:1}}>
      <div style={{fontSize:30,fontWeight:800,color:SUBC}}>世界一とされてきた</div>
      <div style={{fontSize:40,fontWeight:900,color:NAVY}}>ヨーロッパの予報（ENS）に</div>
      <div style={{fontSize:150,fontWeight:900,color:'#b8862e',lineHeight:1.1,fontVariantNumeric:'tabular-nums',marginTop:16}}>{pct.toFixed(1)}<span style={{fontSize:70}}>%</span></div>
      <div style={{fontSize:44,fontWeight:900,color:NAVY}}>の項目で上回った</div>
      <div style={{display:'flex',gap:22,marginTop:22,fontSize:26,fontWeight:800,color:SUBC}}>
        <span><span style={{display:'inline-block',width:20,height:20,background:GOLD,borderRadius:4,marginRight:8}}/>AIが上</span>
        <span><span style={{display:'inline-block',width:20,height:20,background:'#9aa3b2',borderRadius:4,marginRight:8}}/>従来が上</span></div>
    </div></div>;};
// 板C（5行）：あなたのスマホの天気→元になる予報の札
const BoardPhone:React.FC<{t:number}>=({t})=>{const a=io(t,10),b=io(t-100,14),c=io(t-170,12);
  const hours=['6時','9時','12時','15時','18時'];
  return <div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',padding:'0 110px',gap:90}}>
    <div style={{width:360,height:640,flex:'none',background:'#1d2433',borderRadius:54,padding:16,boxShadow:'0 16px 40px rgba(0,0,0,.35)',opacity:a,transform:`translateY(${(1-a)*40}px)`}}>
      <div style={{width:'100%',height:'100%',borderRadius:40,background:'linear-gradient(180deg,#7fb6e8,#cfe6fb)',padding:'50px 28px',boxSizing:'border-box',textAlign:'center'}}>
        <div style={{fontSize:30,fontWeight:800,color:'#fff'}}>あなたの町</div>
        <svg width="150" height="120" viewBox="0 0 150 120" style={{marginTop:18}}><circle cx="62" cy="52" r="34" fill="#ffd15a"/><g fill="#fff"><circle cx="78" cy="78" r="22"/><circle cx="104" cy="70" r="26"/><circle cx="124" cy="84" r="18"/><rect x="72" y="80" width="64" height="22" rx="11"/></g></svg>
        <div style={{fontSize:96,fontWeight:900,color:'#fff',lineHeight:1}}>18°</div>
        <div style={{display:'flex',justifyContent:'space-between',marginTop:46}}>{hours.map((h,i)=><div key={i} style={{fontSize:20,fontWeight:800,color:'#24405e',whiteSpace:'nowrap',textAlign:'center'}}>{h}<div style={{width:30,height:30,borderRadius:'50%',background:i===3?'#9aa3b2':'#ffd15a',margin:'8px auto 0'}}/></div>)}</div>
      </div></div>
    <div style={{flex:1}}>
      <div style={{fontSize:40,fontWeight:900,color:SUBC,opacity:a}}>毎朝見る天気の、元になる世界の予報</div>
      <div style={{marginTop:30,opacity:b,transform:`translateY(${(1-b)*40}px)`,background:'#fff',borderRadius:16,border:`4px solid ${NAVY}`,padding:'26px 34px'}}>
        <div style={{display:'flex',gap:12}}><Tag c={NAVY}>ヨーロッパ中期予報センター</Tag></div>
        <div style={{fontSize:52,fontWeight:900,color:NAVY,marginTop:18,lineHeight:1.3}}>2025年2月から<br/><span style={{color:'#b8862e'}}>AIの予報</span>を正式に使い始めた</div>
        <div style={{fontSize:40,fontWeight:900,color:NAVY,marginTop:12,opacity:c}}>7月には、50通りの予報もAIで</div>
      </div></div></div>;};
// 板D（6・7行）：修理札が5枚並ぶ→5枚目だけ揺れ、うしろに時計塔の影（針が1周）
const FIVE=['天気','信号','電線','薬','？'];
const BoardFive:React.FC<{t:number,t7:number}>=({t,t7})=>{const sw=t7>0?Math.sin(t7*0.22)*8*Math.exp(-Math.max(0,t7-40)/60):0;const hand=Math.max(0,t7-10)/90*360;
  return <div style={{position:'absolute',inset:0,background:'linear-gradient(180deg,#f7efdc,#efe2c2)'}}>
    <div style={{position:'absolute',left:0,right:0,top:50,textAlign:'center',fontSize:48,fontWeight:900,color:NAVY,opacity:io(t,10)}}>超知能が直す「世界の仕組み」　<span style={{color:RED}}>早い順に5つ</span></div>
    {/* 綱 */}
    <svg style={{position:'absolute',left:0,top:150}} width="1740" height="80"><path d="M80 10 Q870 70 1660 10" stroke="#a89474" strokeWidth="5" fill="none"/></svg>
    {/* 時計塔の影（7行） */}
    <div style={{position:'absolute',left:1468,top:455,width:173,height:300,opacity:io(t7,14)*0.9}}>
      <svg width="173" height="300" viewBox="0 0 300 520"><path d="M110 520 V170 L150 90 L190 170 V520 Z" fill="#cdbf9f"/><rect x="60" y="300" width="180" height="220" fill="#cdbf9f"/>
        <circle cx="150" cy="215" r="34" fill="#f7efdc" stroke="#9c8c6a" strokeWidth="4"/>
        <line x1="150" y1="215" x2={150+26*Math.sin(hand*Math.PI/180)} y2={215-26*Math.cos(hand*Math.PI/180)} stroke={NAVY} strokeWidth="5" strokeLinecap="round"/>
        <line x1="150" y1="215" x2={150+18*Math.sin(hand/12*Math.PI/180)} y2={215-18*Math.cos(hand/12*Math.PI/180)} stroke={NAVY} strokeWidth="6" strokeLinecap="round"/></svg></div>
    {FIVE.map((q,i)=>{const a=io(t-14-i*16,10);const x=150+i*330;const y=165+Math.sin((i+0.5)/5*Math.PI)*45;
      return <div key={i} style={{position:'absolute',left:x,top:y,opacity:a,transform:`translateY(${(1-a)*-60}px)`}}>
        <MiniTag n={i+1} label={q} w={170} swing={i===4?sw:0} dim={i===4&&t7<=0}/></div>;})}
  </div>;};

// 定点：右上の「修理の順番」5枚（6行の後から）
export const QueueHud:React.FC<{t:number,now?:number}>=({t,now=-1})=>{const a=io(t,12);
  return <div style={{position:'absolute',right:34,top:22,opacity:a,display:'flex',gap:6,background:'rgba(255,253,246,.9)',borderRadius:12,padding:'6px 12px 4px'}}>
    {FIVE.map((q,i)=><div key={i} style={{opacity:i===now||now<0?1:0.75}}><MiniTag n={i+1} label={q} w={46}/></div>)}
  </div>;};

// 題の札（8行）
const TitleCard:React.FC<{t:number}>=({t})=>{const a=io(t-6,14);
  return <div style={{position:'absolute',left:0,right:0,top:300,textAlign:'center',opacity:a,transform:`scale(${0.94+0.06*a})`}}>
    <div style={{display:'inline-block',background:'rgba(255,253,246,.94)',borderRadius:20,padding:'26px 60px',border:`6px solid ${NAVY}`,boxShadow:'0 16px 40px rgba(0,0,0,.3)'}}>
      <div style={{fontSize:44,fontWeight:900,color:SUBC}}>超知能が、最初に直す</div>
      <div style={{fontSize:108,fontWeight:900,color:NAVY,lineHeight:1.15}}>“<span style={{color:RED}}>世界の仕組み</span>”</div>
    </div></div>;};

// 字幕
const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text.replace(/エーアイ/g,'AI').replace(/97\.2パーセント/,'97.2%').replace('1320','1,320'));const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d)return c;t+=d;}return cs[cs.length-1];}}return '';};
const lineAt=(f:number)=>{let n=0;LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)n=l.n;});return n;};
const KIND:Record<number,{kind:'fact'|'pred'|'meta',src?:string}|null>={
  1:{kind:'fact',src:'グーグル・ディープマインド GenCast（2024年12月4日）'},2:null,
  3:{kind:'fact',src:'Price ほか, Nature（2024年12月4日オンライン）'},4:{kind:'fact',src:'同上（ECMWF の ENS と比べた 1,320項目）'},
  5:{kind:'fact',src:'ECMWF（2025年2月 AIFS Single・7月 AIFS ENS を正式運用）'},6:null,7:null,8:null};
const DATE:Record<number,[string,string]>={1:['2026.12.11','いま'],2:['2026.12.11','いま'],3:['2024.12.4','論文'],4:['2024.12.4','論文'],5:['2025.2','正式運用'],6:['2026.12.11','いま'],7:['2026.12.11','いま'],8:['2026.12.11','いま']};

export const Ep23Proto:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  // 雨が上がる：1行の「天気予報です」の直後に、雨の舞台から晴れの舞台へ重ねて切り替える
  const clearAt=wordAt(1,'15日')-6;const fade=ez(f,clearAt,clearAt+24);
  const push=ez(f,0,S(3));
  // 札が下がる時刻：1は「天気予報」、2〜4は「信号」「電線」「薬」
  const tags=[ez(f,wordAt(1,'天気予報')-4,wordAt(1,'天気予報')+12),ez(f,wordAt(2,'信号')-2,wordAt(2,'信号')+14),ez(f,wordAt(2,'電線')-2,wordAt(2,'電線')+14),ez(f,wordAt(2,'薬')-2,wordAt(2,'薬')+14)];
  // 紙芝居の板の時間（板が画面を覆う間は3Dを止める）
  const KB=[[S(3)-6,S(4)-6],[S(4)-6,S(5)-6],[S(5)-6,S(6)-6],[S(6)-6,S(8)-6]];
  const covered=f>=KB[0][0]+12&&f<KB[3][1];
  const end=S(8)-6;const tk=ez(f,end,EP23P_DUR);
  const d=n?DATE[n]:DATE[1];
  return <AbsoluteFill style={{background:'#8da3b8'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z23/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP23P_DUR}/>
    {/* 1・2行：雨→晴れの港町 */}
    {f<KB[0][0]+12&&<>
      {fade<1&&<AbsoluteFill><PortScene weather="rain" k={push} tags={tags}/></AbsoluteFill>}
      {fade>0&&<AbsoluteFill style={{opacity:fade}}><PortScene weather="clear" k={push} tags={tags}/></AbsoluteFill>}
    </>}
    {/* 8行：晴れの港町に戻って題 */}
    {f>=end-12&&<AbsoluteFill><Sequence from={0}><PortEnd k={tk}/></Sequence></AbsoluteFill>}
    <TextRoot>
      {n===1&&f<S(2)-4&&<Hook t={f-S(1)}/>}
      {n===2&&<Queue t={f-S(2)} on={tags}/>}
      <Board f={f} a={KB[0][0]} b={KB[0][1]}><BoardPaper t={f-KB[0][0]}/></Board>
      <Board f={f} a={KB[1][0]} b={KB[1][1]} bg="#fffaf0"><BoardGrid t={f-KB[1][0]}/></Board>
      <Board f={f} a={KB[2][0]} b={KB[2][1]} bg="#eef3fb"><BoardPhone t={f-KB[2][0]}/></Board>
      <Board f={f} a={KB[3][0]} b={KB[3][1]}><BoardFive t={f-KB[3][0]} t7={f-S(7)}/></Board>
      {f>=S(8)-6&&<QueueHud t={f-S(8)+6}/>}
      {n===8&&<TitleCard t={f-S(8)}/>}
      {!covered&&n!==8&&<DateTag date={d[0]} sub={d[1]}/>}
      {covered&&<DateTag date={d[0]} sub={d[1]}/>}
      {k&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};
// 8行の港町（晴れ）：見本と同じ向きで少し引いた所から、ゆっくり寄る
const PortEnd:React.FC<{k:number}>=({k})=>{const f=useCurrentFrame();const s=f/FPS;
  return <Diorama id="port" time="morning" weather="clear" cam={mix([15.4,6.4,-14.6],[14.0,5.8,-13.2],k)} look={[-0.8,0.8,2.6]} fov={42}>
    <CapeMound at={[ST[0],-0.05,ST[2]]} w={2.6} h={0.55} d={2.0}/>
    <WeatherStation at={ST} s={1.35} rotY={-0.6} t={s}/>
    <RepairTag at={T1} rotY={face(T1,[14,5.8,-13.2])} s={2.4} num="1" stamp swing={0.05*Math.sin(s*1.7)} cord={0.14}/>
    <TrafficLight at={TL} rotY={Math.PI} state={0} h={1.4}/>
    <mesh position={[0,-0.6,17]} scale={[26,3.4,5]} userData={{allowSink:true}}><sphereGeometry args={[1,40,20]}/><meshStandardMaterial color="#7fa35e" roughness={0.95}/></mesh>
    {[-12,-8,-4,4,9,13].map((x,i)=><Tree key={i} at={[x,1.6+0.4*Math.cos(x*0.3),14.2+(i%2)*0.8]} s={1.6}/>)}
    <TowerLine at={[TOWERS_AT[0],2.2,TOWERS_AT[2]]} rotY={Math.PI/2} n={4} gap={7} h={4.2}/>
    <BigHospital at={HOSP} rotY={Math.PI} glow={0.2}/>
  </Diorama>;};

export const RootEp23P=()=>(<Composition id="Ep23P" component={Ep23Proto} durationInFrames={EP23P_DUR} fps={FPS} width={1920} height={1080}/>);
