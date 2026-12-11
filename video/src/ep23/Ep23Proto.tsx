// ep23「超知能が、最初に直す“世界の仕組み”」冒頭1分の試作（台本v1の1〜8行）。
// v2（KOH 12/11「紙芝居じゃん」）：全画面の板をやめ、港の3Dを1分通しで映したまま、情報を港の中の物で見せる。
// 論文＝空から降りる大きな紙、1,320項目＝台船の小さなコンテナが金色に灯る、毎朝の天気＝岸壁の表示板、5つ＝綱に吊った修理札。
// カメラは同じ港の中を、行の変わり目に2秒かけてゆっくり移る（回り込み・場所の飛びはしない）。
// 舞台：港町（ジオラマ12種の port）の朝。雨が上がる→岬の気象台に赤い修理札。見本は ep23/見本 S01。
// 新しい部品は RepairKit（WeatherStation・RepairTag・CapeMound）。それ以外は既存のキット。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import T from './timeline.json';
import {Diorama} from '../dio/Dioramas';
import {TrafficLight,Tree} from '../TownKit';
import {TowerLine} from '../InfraKit';
import {BigHospital} from '../dio/StageKit';
import {WeatherStation,RepairTag,CapeMound,PaperSheet,ContainerBarge,WeatherBoard,TagString,stringPoint} from '../RepairKit';
import {ClockPole} from '../dio/StageKit';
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
export const BARGE=[6.6,0,-3.75];          // 台船（1,320個のコンテナ）
export const PAPER_AT=[4.1,2.15,-6.9];        // 降りてくる論文の紙（気象台の左）
export const WBOARD=[9.7,0,0.9];           // 岸壁の端の天気の表示板
export const ROPE_A=[2.2,3.3,-1.5],ROPE_B=[9.3,3.3,-1.5],ROPE_SAG=0.3; // 5枚の札の綱
const COLS=44,ROWS=30,WIN=1283;
const LOSE=(()=>{const s=new Set<number>();let x=7;while(s.size<1320-WIN){x=(x*48271)%2147483647;s.add(x%1320);}return s;})();
type SceneP={weather:'rain'|'clear',cam:number[],look:number[],fov:number,tags:number[],paper:number,lit:number,five:number[],swing5:number,hour:number,stamp:boolean};
const PortScene:React.FC<SceneP>=({weather,cam,look,fov,tags,paper,lit,five,swing5,hour,stamp})=>{
  const f=useCurrentFrame();const s=f/FPS;
  return <Diorama id="port" time="morning" weather={weather} cam={cam} look={look} fov={fov}>
    {/* 岬と気象台（見本の右の手前） */}
    <CapeMound at={[ST[0],-0.05,ST[2]]} w={2.6} h={0.55} d={2.0}/>
    <WeatherStation at={ST} s={1.35} rotY={-0.6} t={s}/>
    <RepairTag at={T1} rotY={face(T1)} s={2.4} num="1" drop={tags[0]} stamp={stamp} swing={0.05*Math.sin(s*1.7)} cord={0.14}/>
    {/* 町：交差点の信号・丘の鉄塔・病院（2行で札が下がる） */}
    <TrafficLight at={TL} rotY={Math.PI} state={2} h={1.4}/>
    <RepairTag at={[TL[0],1.5,TL[2]-0.08]} rotY={face(TL)} s={2.0} num="2" drop={tags[1]} swing={0.06*Math.sin(s*1.9+1)}/>
    <mesh position={[0,-0.6,17]} scale={[26,3.4,5]} userData={{allowSink:true}}><sphereGeometry args={[1,40,20]}/><meshStandardMaterial color="#7fa35e" roughness={0.95}/></mesh>
    {[-12,-8,-4,4,9,13].map((x,i)=><Tree key={i} at={[x,1.6+0.4*Math.cos(x*0.3),14.2+(i%2)*0.8]} s={1.6}/>)}
    <TowerLine at={[TOWERS_AT[0],2.2,TOWERS_AT[2]]} rotY={Math.PI/2} n={4} gap={7} h={4.2}/>
    <RepairTag at={[3.5,2.2+3.4,TOWERS_AT[2]-0.3]} rotY={face([3.5,0,15])} s={4.6} num="3" drop={tags[2]} swing={0.04*Math.sin(s*1.3+2)} cord={0.2}/>
    <BigHospital at={HOSP} rotY={Math.PI} glow={weather==='rain'?0.6:0.2}/>
    <RepairTag at={[HOSP[0]-0.4,2.45,HOSP[2]-1.0]} rotY={face(HOSP)} s={3.4} num="4" drop={tags[3]} swing={0.05*Math.sin(s*1.5+3)}/>
    {/* 3行：論文の紙が空から降りてくる */}
    <PaperSheet at={PAPER_AT} rotY={face(PAPER_AT,[7.6,2.6,-10.2])} w={1.7} drop={paper} sway={Math.sin(s*1.1)} title="Probabilistic weather forecasting with machine learning" authors="Price, Sanchez-Gonzalez, Alet, … Willson" foot="Nature  2024.12.4"/>
    {/* 4行：台船の1,320個のコンテナが金色に灯る */}
    <ContainerBarge at={BARGE} cols={COLS} rows={ROWS} gap={0.09} lit={lit} lose={LOSE} bob={s*1.2}/>
    {/* 5行：岸壁の端の天気の表示板 */}
    <WeatherBoard at={WBOARD} rotY={face(WBOARD,[12.9,2.4,-3.3])} w={2.3} leg={1.0}/>
    {/* 6・7行：綱に吊った5枚の札、7行で5枚目が揺れ、時計の針が回る */}
    {five[0]>0&&<>
      {[ROPE_A,ROPE_B].map((q,i)=><mesh key={i} position={[q[0],q[1]/2,q[2]]}><cylinderGeometry args={[0.03,0.035,q[1],10]}/><meshStandardMaterial color="#4a4f57" roughness={0.6}/></mesh>)}
      <TagString a={ROPE_A} b={ROPE_B} sag={ROPE_SAG}/>
      {[0,1,2,3,4].map(i=>{const p=stringPoint(ROPE_A,ROPE_B,ROPE_SAG,1-(i+1)/6);/* カメラから見て左が1 */return <RepairTag key={i} at={p} rotY={face(p,[11.0,3.4,-8.6])} s={3.0} num={i<4?String(i+1):'?'} drop={five[i]} swing={i===4?swing5:0.03*Math.sin(s*1.4+i)} cord={0.05}/>;})}
    </>}
    <ClockPole at={[10.3,0,-0.9]} rotY={-0.9} hour={hour}/>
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

const FIVE=['天気','信号','電線','薬','？'];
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

// カメラの置き場（同じ港の中）。行の変わり目に2秒かけて移る
const SHOT:Record<string,{cam:number[],cam2:number[],look:number[],fov:number}>={
  wide:{cam:CAM0,cam2:CAM1,look:LOOK,fov:40},
  paper:{cam:[8.0,2.75,-10.6],cam2:[7.6,2.6,-10.2],look:[5.6,1.9,-6.0],fov:40},
  barge:{cam:[10.8,4.9,-9.4],cam2:[10.4,4.6,-9.0],look:[6.4,0.1,-3.7],fov:42},
  board:{cam:[13.2,2.5,-3.6],cam2:[12.9,2.4,-3.3],look:[9.4,1.5,0.9],fov:40},
  rope:{cam:[11.4,3.6,-9.0],cam2:[11.0,3.4,-8.6],look:[5.4,2.1,-1.5],fov:42},
  end:{cam:[15.4,6.4,-14.6],cam2:[14.0,5.8,-13.2],look:[-0.8,0.8,2.6],fov:42}};
const camAt=(f:number,plan:[number,string][])=>{let i=0;while(i+1<plan.length&&f>=plan[i+1][0])i++;
  const [f0,id]=plan[i];const nx=plan[i+1];const f1=nx?nx[0]:EP23P_DUR;const S0=SHOT[id];
  const k=Math.min(1,Math.max(0,(f-f0)/Math.max(1,f1-f0)));
  let cam=mix(S0.cam,S0.cam2,k),look=S0.look,fov=S0.fov;
  if(i>0){const P=SHOT[plan[i-1][1]];const pc=P.cam2;const m=ez(f,f0,f0+60);cam=mix(pc,cam,m);look=mix(P.look,look,m);fov=P.fov+(fov-P.fov)*m;}
  return {cam,look,fov};};

export const Ep23Proto:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  // 雨が上がる：1行の「15日」の少し前に、雨の舞台から晴れの舞台へ重ねて切り替える
  const clearAt=wordAt(1,'15日')-6;const fade=ez(f,clearAt,clearAt+24);
  const tags=[ez(f,wordAt(1,'天気予報')-4,wordAt(1,'天気予報')+12),ez(f,wordAt(2,'信号')-2,wordAt(2,'信号')+14),ez(f,wordAt(2,'電線')-2,wordAt(2,'電線')+14),ez(f,wordAt(2,'薬')-2,wordAt(2,'薬')+14)];
  const plan:[number,string][]=[[0,'wide'],[S(3)-20,'paper'],[S(4)-20,'barge'],[S(5)-20,'board'],[S(6)-20,'rope'],[S(8)-12,'end']];
  const {cam,look,fov}=camAt(f,plan);
  const paper=ez(f,S(3)+6,S(3)+46);
  const lit=Math.min(1,Math.max(0,(f-S(4)-30)/150));
  const pct=Math.round(972*lit)/10;
  const five=[0,1,2,3,4].map(i=>ez(f,S(6)+10+i*14,S(6)+26+i*14));
  const t7=f-S(7);const swing5=t7>0?Math.sin(t7*0.22)*0.22*Math.exp(-Math.max(0,t7-40)/70):0;
  const hour=10+Math.max(0,t7-10)/90*12;
  const P={cam,look,fov,tags,paper,lit,five,swing5,hour,stamp:f>=S(8)};
  const d=n?DATE[n]:DATE[1];
  return <AbsoluteFill style={{background:'#8da3b8'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z23/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP23P_DUR}/>
    {fade<1&&<AbsoluteFill><PortScene weather="rain" {...P}/></AbsoluteFill>}
    {fade>0&&<AbsoluteFill style={{opacity:fade}}><PortScene weather="clear" {...P}/></AbsoluteFill>}
    <TextRoot>
      {n===1&&f<S(2)-4&&<Hook t={f-S(1)}/>}
      {n===2&&<Queue t={f-S(2)} on={tags}/>}
      {n===3&&<Card t={f-S(3)-30} x={110} y={150}><div style={{display:'flex',gap:12}}><Pill c={NAVY}>2024年12月4日</Pill><Pill c="#2f7d5b">科学誌ネイチャー</Pill></div>
        <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:18}}>グーグル・ディープマインド</div>
        <div style={{fontSize:76,fontWeight:900,color:NAVY,lineHeight:1.15}}>予報のAI<span style={{color:'#b8862e'}}>「GenCast」</span></div>
        <div style={{fontSize:36,fontWeight:900,color:NAVY,marginTop:10,opacity:io(f-S(3)-120,12)}}>15日先の予報を <span style={{color:RED}}>1枚のチップで約8分</span></div></Card>}
      {n===4&&<Card t={f-S(4)-10} x={110} y={140}>
        <div style={{fontSize:30,fontWeight:800,color:SUBC}}>世界一とされてきたヨーロッパの予報と</div>
        <div style={{fontSize:34,fontWeight:900,color:NAVY}}>1,320項目で比べて</div>
        <div style={{fontSize:140,fontWeight:900,color:'#b8862e',lineHeight:1.05,fontVariantNumeric:'tabular-nums'}}>{pct.toFixed(1)}<span style={{fontSize:64}}>%</span></div>
        <div style={{fontSize:40,fontWeight:900,color:NAVY}}>でAIが上回った</div>
        <div style={{display:'flex',gap:20,marginTop:12,fontSize:24,fontWeight:800,color:SUBC}}><span><Dot c={GOLD}/>AIが上</span><span><Dot c="#aeb4be"/>従来が上</span></div></Card>}
      {n===5&&<Card t={f-S(5)-40} x={110} y={150}><div style={{display:'flex'}}><Pill c={NAVY}>ヨーロッパ中期予報センター</Pill></div>
        <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:16}}>毎朝見る天気の、元になる予報</div>
        <div style={{fontSize:56,fontWeight:900,color:NAVY,lineHeight:1.3,marginTop:6}}>2025年2月から<br/><span style={{color:'#b8862e'}}>AIの予報</span>を正式に</div>
        <div style={{fontSize:34,fontWeight:900,color:NAVY,marginTop:10,opacity:io(f-S(5)-200,12)}}>7月には、50通りの予報もAIで</div></Card>}
      {(n===6||n===7)&&<div style={{position:'absolute',left:0,right:0,top:120,textAlign:'center',opacity:io(f-S(6),12)}}>
        <span style={{fontSize:58,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #14284b',paintOrder:'stroke fill'}}>超知能が直す「世界の仕組み」　<span style={{color:'#ffd15a'}}>早い順に5つ</span></span></div>}
      {f>=S(8)-6&&<QueueHud t={f-S(8)+6}/>}
      {n===8&&<TitleCard t={f-S(8)}/>}
      {n!==8&&<DateTag date={d[0]} sub={d[1]}/>}
      {k&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};
// 3D の横に出す情報の札（左上、物を隠さない大きさ）
const Card:React.FC<{t:number,x:number,y:number,children:any}>=({t,x,y,children})=>{const a=io(t,12);
  return <div style={{position:'absolute',left:x,top:y,maxWidth:820,opacity:a,transform:`translateX(${(1-a)*-40}px)`,background:'rgba(255,253,246,.95)',borderRadius:18,border:`5px solid ${NAVY}`,padding:'24px 34px',boxShadow:'0 14px 36px rgba(0,0,0,.28)'}}>{children}</div>;};
const Pill:React.FC<{c:string,children:any}>=({c,children})=><span style={{background:c,color:'#fff',fontWeight:900,fontSize:24,padding:'4px 14px',borderRadius:6,whiteSpace:'nowrap'}}>{children}</span>;
const Dot:React.FC<{c:string}>=({c})=><span style={{display:'inline-block',width:20,height:20,background:c,borderRadius:4,marginRight:8,verticalAlign:'-3px'}}/>;

export const RootEp23P=()=>(<Composition id="Ep23P" component={Ep23Proto} durationInFrames={EP23P_DUR} fps={FPS} width={1920} height={1080}/>);
