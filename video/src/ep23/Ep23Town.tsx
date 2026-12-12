// ep23「超知能が、最初に直す“世界の仕組み”」冒頭1分（v6：舞台を港から町へ）。
// 町の通りの北側の広場に、直す順番に実物の模型（気象台・信号・鉄塔・薬びん・布をかけた箱）と番号の看板が並ぶ。背景に病院・集合住宅・鉄塔の列。
// 港の版は Ep23Proto.tsx（v5）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import T from './timeline.json';
import {DioStage} from '../dio/DioStage';
import {Hills,Walker,Traffic} from '../dio/Dioramas';
import type {DioCtx} from '../dio/Dioramas';
import {TrafficLight,Tree,Road,Person,TOWN} from '../TownKit';
import {Apartment} from '../CivicKit';
import {Ginkgo} from '../NatureKit';
import {TowerLine,TransmissionTower} from '../InfraKit';
import {PillBottle} from '../SciKit';
import {Paving} from '../dio/StageKit';
import {BigHospital} from '../dio/StageKit';
import {WeatherStation,PaperSheet,WeatherBoard,NumPlate,CoveredCrate} from '../RepairKit';
import {ClockPole} from '../dio/StageKit';
import {KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {PanelPaper,panelK} from './Panels';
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

// ======================= 3D：町の朝（1・2行、8行） =======================
// 色の組み：空＝雨雲の灰→洗われた水色／地面＝広場の灰ベージュ・芝／主役＝白い気象台・信号・鉄塔・薬びん・えんじの布の箱／差し色＝薬びんの橙
// 舞台：町の通り（車道）と、その北側の広場。広場に順番待ちの実物が並ぶ。奥は病院・集合住宅・鉄塔の列・丘。
const CAM0=[1.6,2.3,6.6],CAM1=[0.4,2.2,6.1],LOOK=[-0.4,0.9,-1.2];
export const ROW_Z=-1.15;
export const SLOT_X=[-3.4,-1.7,0,1.7,3.4];
export const PAPER_AT=[-4.6,2.2,-3.4];
export const WBOARD=[8.6,0,-1.5];
type SceneP={weather:'rain'|'clear',cam:number[],look:number[],fov:number,tags:number[],paper:number,glow5:number,hour:number,screen:number};
const NATS=[-10.5,-7.8,7.2,10.0];
const TownSet:React.FC<{weather:'rain'|'clear',tags:number[],paper:number,glow5:number,hour:number,screen:number,s:number}>=({weather,tags,paper,glow5,hour,screen,s})=>{
  const glow=weather==='rain'?0.6:0.2;
  return <group>
    <Road at={[0,0,1.4]} len={46} w={1.6} walk={0.5}/>
    <group position={[0,0.012,1.4]}><Crosswalk2/></group>
    {/* 北側の広場：順番待ちの行列が立つ所 */}
    <Paving at={[0,0,-1.45]} w={2.9} len={26} rotY={Math.PI/2} color="#d6cfc2"/>
    <Traffic s={s} z={1.4} dir={-1} n={2} L={36} v={1.2} seed={4}/>
    <Traffic s={s} z={1.4} dir={1} n={2} L={36} v={1.0} seed={7}/>
    <TrafficLight at={[5.4,0,0.5]} rotY={Math.PI} state={2} h={1.4}/>
    {/* 奥：病院・集合住宅・並木・鉄塔の列・丘 */}
    <BigHospital at={[-7.4,0,-5.6]} rotY={0} glow={glow}/>
    {[2.5,5.4,8.3,11.2].map((x,i)=><Apartment key={'a'+i} at={[x,0,-6.1-(i%2)*0.9]} floors={4+i%3} glow={glow} wall={['#f3e7d6','#e8dccb','#f1ece4','#efe6d8'][i]}/>)}
    {[-3.6,-0.6,2.4].map((x,i)=><Apartment key={'b'+i} at={[x,0,-6.6]} floors={3+i} glow={glow} wall={['#efe6d8','#f6efe4','#e9e2d6'][i]}/>)}
    {NATS.map((x,i)=><Ginkgo key={i} at={[x,0,-3.3]} s={0.9} seed={i}/>)}
    {[-5.2,1.2,6.0].map((x,i)=><Tree key={'t'+i} at={[x,0,-4.1]} s={1.2}/>)}
    <TowerLine at={[0,0,-10.5]} rotY={Math.PI/2} n={5} gap={7} h={4.2}/>
    <Hills c={{f:0,s,time:'morning',weather,glow,lamp:weather==='rain'} as DioCtx} z={-26}/>
    {/* 通りを行く人 */}
    <Person at={[-6.3,0,-1.3]} rotY={0.5} s={1.15} cloth={TOWN.CLOTH[2]} face="smile"/>
    <Person at={[6.6,0,-1.1]} rotY={-0.6} s={1.15} old cane face="happy" cloth={TOWN.CLOTH[5]}/>
    {/* 3行：論文の紙が空から降りてくる */}
    <PaperSheet at={PAPER_AT} rotY={0.0} w={1.7} drop={paper} sway={0} title="Probabilistic weather forecasting with machine learning" authors="Price, Sanchez-Gonzalez, Alet, … Willson" foot="Nature  2024.12.4"/>
    {/* 5行：広場の端の天気の表示板 */}
    <WeatherBoard at={WBOARD} rotY={0} w={2.3} leg={1.0} on={screen}/>
    {/* 順番待ちの行列：言葉に合わせて実物の模型が下から伸びて並ぶ（カメラから見て左が1） */}
    {SLOT_X.map((x,i)=>{const k=i<4?tags[i]:tags[4];if(k<=0.001)return null;
      return <group key={i}>
        <group position={[x,0.01,ROW_Z]} scale={[1,Math.max(0.001,k),1]}>
          {i===0&&<WeatherStation at={[0,0,0]} s={0.85} rotY={0.8} t={0}/>}
          {i===1&&<TrafficLight at={[0,0,0]} rotY={0} state={2} h={1.55}/>}
          {i===2&&<group scale={0.34}><TransmissionTower at={[0,0,0]} rotY={0}/></group>}
          {i===3&&<group scale={10}><PillBottle at={[0,0,0]} rotY={0.25} open={false}/></group>}
          {i===4&&<CoveredCrate at={[0,0,0]} rotY={0} s={1.5} glow={glow5}/>}
        </group>
        {k>0.6&&<NumPlate at={[x,0.01,ROW_Z+(i===4?0.95:i===3?0.9:0.62)]} rotY={0} s={0.95} num={i<4?String(i+1):'?'}/>}
      </group>;})}
    <ClockPole at={[-9.2,0,-0.8]} rotY={0.4} hour={hour}/>
  </group>;};
const Crosswalk2:React.FC=()=><group>{Array.from({length:8},(_,i)=><mesh key={i} position={[-3.5+i*0.5,0,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.28,1.5]}/><meshStandardMaterial color="#f4f2ec" roughness={0.9}/></mesh>)}</group>;
const PortScene:React.FC<SceneP>=({weather,cam,look,fov,tags,paper,glow5,hour,screen})=>{
  const f=useCurrentFrame();const s=f/FPS+3;
  return <DioStage time="morning" weather={weather} cam={cam} look={look} fov={fov} tag={'町の朝 '+weather} ground="#a9c08e" lights={[]}>
    <TownSet weather={weather} tags={tags} paper={paper} glow5={glow5} hour={hour} screen={screen} s={s}/>
  </DioStage>;};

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
// 2行目：桟橋に並ぶ実物に「修理の順番待ち」の見出しだけ（右上）
const Queue:React.FC<{t:number}>=({t})=>
  <div style={{position:'absolute',right:110,top:110,opacity:io(t,10)}}>
    <div style={{fontSize:48,fontWeight:900,color:'#fff',WebkitTextStroke:'8px #14284b',paintOrder:'stroke fill'}}>修理の順番待ち</div>
  </div>;
// 定点の小さな絵（天気・信号・鉄塔・薬・布の箱）
const Icon:React.FC<{i:number,w:number}>=({i,w})=><svg width={w} height={w} viewBox="0 0 100 100">
  {i===0&&<><circle cx="40" cy="40" r="18" fill="#ffc83d"/>{[0,1,2,3,4,5,6,7].map(k=><line key={k} x1={40+Math.cos(k*0.785)*24} y1={40+Math.sin(k*0.785)*24} x2={40+Math.cos(k*0.785)*31} y2={40+Math.sin(k*0.785)*31} stroke="#ffc83d" strokeWidth="6" strokeLinecap="round"/>)}<path d="M38 82 a16 16 0 0 1 8-30 a20 20 0 0 1 38 6 a12 12 0 0 1 0 24 Z" fill="#fff" stroke="#9aa8b8" strokeWidth="4"/></>}
  {i===1&&<><rect x="44" y="60" width="12" height="38" fill="#4a4f57"/><rect x="14" y="18" width="72" height="34" rx="10" fill="#2f3540"/>{['#3ec46a','#f2c14e','#e0483d'].map((c,k)=><circle key={k} cx={30+k*20} cy="35" r="9" fill={c} opacity={k===2?1:0.45}/>)}</>}
  {i===2&&<g stroke="#5b6573" strokeWidth="5" fill="none" strokeLinejoin="round"><path d="M30 96 L46 12 L54 12 L70 96"/><path d="M38 60 L62 60 M34 78 L66 78 M42 40 L58 40"/><path d="M38 60 L66 78 M62 60 L34 78"/><path d="M16 30 L84 30 M22 46 L78 46"/></g>}
  {i===3&&<><rect x="28" y="26" width="44" height="66" rx="8" fill="#e8892e"/><rect x="24" y="12" width="52" height="16" rx="4" fill="#f4f2ec" stroke="#c9c4b8" strokeWidth="3"/><rect x="34" y="46" width="32" height="26" fill="#f4f2ec"/><path d="M50 50 v18 M41 59 h18" stroke="#d23a32" strokeWidth="5"/></>}
  {i===4&&<><rect x="16" y="30" width="68" height="64" rx="10" fill="#8a2a30"/><path d="M16 50 H84 M50 30 V94" stroke="#d9b25a" strokeWidth="5"/><text x="50" y="80" fontSize="52" fontWeight="900" fill="#fff6e8" textAnchor="middle" fontFamily="'Noto Sans CJK JP','Noto Sans JP',sans-serif">？</text></>}
</svg>;
const FIVE=['天気','信号','電線','薬','？'];
// 定点：右上の「修理の順番」5枚（6行の後から）
export const QueueHud:React.FC<{t:number,now?:number}>=({t,now=-1})=>{const a=io(t,12);
  return <div style={{position:'absolute',right:34,top:22,opacity:a,display:'flex',gap:6,background:'rgba(255,253,246,.9)',borderRadius:12,padding:'6px 12px 4px'}}>
    {FIVE.map((q,i)=><div key={i} style={{opacity:i===now||now<0?1:0.75,display:'flex',flexDirection:'column',alignItems:'center',width:62}}>
      <div style={{fontSize:18,fontWeight:900,color:'#fff',background:'#1d3557',borderRadius:6,padding:'0 7px'}}>{i<4?i+1:'？'}</div>
      <Icon i={i} w={50}/><div style={{fontSize:17,fontWeight:900,color:NAVY,whiteSpace:'nowrap'}}>{q}</div></div>)}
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
  3:{kind:'fact',src:'Price ほか, Nature（2024年12月4日オンライン）'},
  4:{kind:'fact',src:'ECMWF（2025年2月 AIFS Single を正式運用）'},5:null,6:null,7:null};
const DATE:Record<number,[string,string]>={1:['2026.12.11','いま'],2:['2026.12.11','いま'],3:['2024.12.4','論文'],4:['2025.2','正式運用'],5:['2026.12.11','いま'],6:['2026.12.11','いま'],7:['2026.12.11','いま']};

// カメラの置き場（同じ町の中）。行の変わり目に2秒かけて移る
const ix=(i:number,dx=1.3)=>({cam:[SLOT_X[i]+dx,1.95,4.3],cam2:[SLOT_X[i]+dx-0.3,1.9,3.9],look:[SLOT_X[i],0.7,ROW_Z],fov:36});
const SHOT:Record<string,{cam:number[],cam2:number[],look:number[],fov:number}>={
  wide:{cam:CAM0,cam2:CAM1,look:LOOK,fov:38},
  paper:{cam:[-0.6,2.5,6.0],cam2:[-1.2,2.4,5.5],look:[-4.4,2.0,-3.0],fov:40},
  board:{cam:[3.6,1.8,5.2],cam2:[4.2,1.8,4.8],look:[8.4,1.5,-1.4],fov:40},
  row:{cam:[2.8,1.7,7.6],cam2:[1.9,1.6,7.0],look:[0,0.85,ROW_Z],fov:36},
  i2:ix(1),i3:ix(2),i4:ix(3),i5:ix(4),
  end:{cam:[10.5,5.6,12.5],cam2:[9.6,5.2,11.6],look:[0,0.6,-2.4],fov:42}};
const camAt=(f:number,plan:[number,string][])=>{let i=0;while(i+1<plan.length&&f>=plan[i+1][0])i++;
  const [f0,id]=plan[i];const nx=plan[i+1];const f1=nx?nx[0]:EP23P_DUR;const S0=SHOT[id];
  const k=Math.min(1,Math.max(0,(f-f0)/Math.max(1,f1-f0)));
  let cam=mix(S0.cam,S0.cam2,k),look=S0.look,fov=S0.fov;
  if(i>0){const P=SHOT[plan[i-1][1]];const pc=P.cam2;const m=ez(f,f0,f0+60);cam=mix(pc,cam,m);look=mix(P.look,look,m);fov=P.fov+(fov-P.fov)*m;}
  return {cam,look,fov};};

export const Ep23Town:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  // 雨が上がる：1行の「15日」の少し前に、雨の舞台から晴れの舞台へ重ねて切り替える
  const pp=panelK(f,S(3)+24,S(4)-6);
  const clearAt=wordAt(1,'15日')-6;const fade=ez(f,clearAt,clearAt+24);
  const tags=[ez(f,wordAt(1,'天気予報')-4,wordAt(1,'天気予報')+14),ez(f,wordAt(2,'信号')-2,wordAt(2,'信号')+16),ez(f,wordAt(2,'電線')-2,wordAt(2,'電線')+16),ez(f,wordAt(2,'薬')-2,wordAt(2,'薬')+16),ez(f,S(5)+20,S(5)+40)];
  const plan:[number,string][]=[[0,'wide'],[wordAt(2,'信号')-52,'i2'],[wordAt(2,'電線')-52,'i3'],[wordAt(2,'薬')-52,'i4'],[S(3)-20,'paper'],[S(4)-20,'board'],[S(5)-20,'row'],[S(6)-40,'i5'],[S(7)-12,'end']];
  const {cam,look,fov}=camAt(f,plan);
  const paper=ez(f,S(3)+6,S(3)+46)*(1-ez(f,S(4)-6,S(4)+14));
  const t7=f-S(6);const glow5=t7>0?0.5+0.5*Math.sin(t7*0.18):0; /* 5つ目の箱の「？」がゆっくり明滅 */
  const hour=10+Math.max(0,t7-10)/90*12;
  const screen=ez(f,S(4)+6,S(4)+30);
  const P={cam,look,fov,tags,paper,glow5,hour,screen};
  const d=n?DATE[n]:DATE[1];
  return <AbsoluteFill style={{background:'#8da3b8'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z23/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP23P_DUR}/>
    {fade<1&&<AbsoluteFill><PortScene weather="rain" {...P}/></AbsoluteFill>}
    {fade>0&&<AbsoluteFill style={{opacity:fade}}><PortScene weather="clear" {...P}/></AbsoluteFill>}
    {pp>0.001&&<PanelPaper k={pp} t={f-S(3)-24}/>}
    <TextRoot>
      {n===1&&f<S(2)-4&&<Hook t={f-S(1)}/>}
      {n===2&&<Queue t={f-S(2)}/>}
      {n===3&&pp<0.5&&<Card t={f-S(3)-30} x={110} y={150}><div style={{display:'flex',gap:12}}><Pill c={NAVY}>2024年12月4日</Pill><Pill c="#2f7d5b">科学誌ネイチャー</Pill></div>
        <div style={{fontSize:30,fontWeight:800,color:SUBC,marginTop:18}}>グーグル・ディープマインド</div>
        <div style={{fontSize:76,fontWeight:900,color:NAVY,lineHeight:1.15}}>予報のAI<span style={{color:'#b8862e'}}>「GenCast」</span></div></Card>}
      {n===4&&<Card t={f-S(4)-40} x={110} y={150}><div style={{display:'flex'}}><Pill c={NAVY}>ヨーロッパ中期予報センター</Pill></div>
        <div style={{fontSize:56,fontWeight:900,color:NAVY,lineHeight:1.3,marginTop:12}}>2025年2月から<br/><span style={{color:'#b8862e'}}>AIの予報</span>を正式に</div></Card>}
      {(n===5||n===6)&&<div style={{position:'absolute',left:0,right:0,top:120,textAlign:'center',opacity:io(f-S(5),12)}}>
        <span style={{fontSize:58,fontWeight:900,color:'#fff',WebkitTextStroke:'10px #14284b',paintOrder:'stroke fill'}}>超知能が直す「世界の仕組み」　<span style={{color:'#ffd15a'}}>早い順に5つ</span></span></div>}
      {f>=S(7)-6&&<QueueHud t={f-S(7)+6}/>}
      {n===7&&<TitleCard t={f-S(7)}/>}
      {n!==8&&<DateTag date={d[0]} sub={d[1]}/>}
      {k&&pp<0.5&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};
// 3D の横に出す情報の札（左上、物を隠さない大きさ）
const Card:React.FC<{t:number,x:number,y:number,children:any}>=({t,x,y,children})=>{const a=io(t,12);
  return <div style={{position:'absolute',left:x,top:y,maxWidth:820,opacity:a,transform:`translateX(${(1-a)*-40}px)`,background:'rgba(255,253,246,.95)',borderRadius:18,border:`5px solid ${NAVY}`,padding:'24px 34px',boxShadow:'0 14px 36px rgba(0,0,0,.28)'}}>{children}</div>;};
const Pill:React.FC<{c:string,children:any}>=({c,children})=><span style={{background:c,color:'#fff',fontWeight:900,fontSize:24,padding:'4px 14px',borderRadius:6,whiteSpace:'nowrap'}}>{children}</span>;
const Dot:React.FC<{c:string}>=({c})=><span style={{display:'inline-block',width:20,height:20,background:c,borderRadius:4,marginRight:8,verticalAlign:'-3px'}}/>;

export const RootEp23T=()=>(<Composition id="Ep23T" component={Ep23Town} durationInFrames={EP23P_DUR} fps={FPS} width={1920} height={1080}/>);
