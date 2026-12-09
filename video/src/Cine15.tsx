// ep15A 試作：冒頭〜月曜（台本v2の1〜19行）。家の鍵が主役、間取り図の7つの灯りが定点
import React from 'react';
import {AbsoluteFill,Composition,useCurrentFrame,Sequence,Audio,staticFile,getInputProps} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,RBox,Wall,ramp,ease} from './SoftKit';
import {HouseKey,KeyRing,FloorPlan7,RoboTaxi,PhoneUI,DoorCam,HOME} from './HomeKit';
import {Fridge} from './LifeKit';
import {AiNet2} from './AiNet2';
import {TextRoot} from './TextFit';
import {ZSANS,ZSERIF} from './zfonts';
import {SceneLint} from './SceneLint';

const FPS=30;
const LINT=!!(getInputProps() as any).lint;
const DUR=[6.48,7.23,13.89,5.14,8.18,3.6,9.55,8.78,6.75,15.18,9.95,15.64,7.86,4.67,10.76,5.69,7.14,6.7,7.64];
const GAP=0.45;
const ST:number[]=[];{let t=0.6;for(const d of DUR){ST.push(t);t+=d+GAP;}}
const END=ST[DUR.length-1]+DUR[DUR.length-1]+1.2;
export const C15_DUR=Math.ceil(END*FPS);
const SUB=[
 '超知能が生まれて7日で、あなたは家の鍵を、7つ、AIに渡します。',
 '冷蔵庫が買い物をする。車が運転手をやめる。玄関のドアが、あなたの顔を覚える。',
 '作り話ではありません。ビザは去年の12月、「2026年の年末商戦までに、数百万人がAIに買い物を任せる」と予測しました。その年末商戦が、今です。',
 'あなたのスマホは、いま、何に「はい」と答えさせていますか。',
 '月曜から日曜まで。7つの物が、順番に変わります。最後の1つが、一番やっかいです。',
 '超知能が生まれて、最初の1週間。',
 '先にお断りします。ここから7日間は、もしもの話です。でも、7日それぞれの「入口」は、もう本物です。',
 '1本目では、超知能が生まれた最初の24時間を見ました。今日は、その翌日からの、あなたの家です。',
 '月曜の朝、目覚ましが鳴ります。止めるのは、いつもどおり、あなたの指です。',
 '今のスマホの話から。今年1月、アップルは、新しいSiriの土台にグーグルのAIを使うと発表しました。「グーグルの技術が、最も能力の高い土台だ」。自分の会社の言葉でそう言ったんです。',
 '持ち主のスマホが、最初に変わる。理由は簡単で、全部の入口だからです。メール、予定、写真、支払い、地図。',
 '調査会社ガートナーは、2024年にこう予測しました。2028年までに、仕事の日々の判断の少なくとも15%を、エージェントAIが自動で下す。2024年は、ほぼ0%でした。',
 '2028年は、あなたが今の年齢プラス2歳のときです。仕事の次は、家の判断です。',
 'エージェントとは、あなたの代わりに動くAIのことです。',
 'もしも、超知能が生まれた翌朝なら。スマホが言います。「昨日の返信が12件たまっています。あなたの言い方で、返しておいていいですか」。',
 'あなたは、まだ眠いので、画面を見ずに親指で押します。「はい」。',
 'これが、1本目の鍵です。「あなたの代わりに、あなたの言葉で返していい」という鍵。',
 '返信は、あなたより上手でした。上司からの返事が、前より速くなりました。',
 '便利さは、いつも「はい」の形で届きます。「いいえ」のボタンは、小さくて、灰色です。',
];
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const BLUE='#2f6fbd',RED='#d2453d',GRAY='#6b7078',INK='#2a2f36';

// ---- 画面の札 ----
const Card:React.FC<{x:string|number,y:string|number,w?:number,tag?:string,tc?:string,head?:string,children:any,o?:number,dy?:number}>=({x,y,w=760,tag,tc=GRAY,head,children,o=1,dy=0})=>
  <div style={{position:'absolute',left:x,top:y,width:w,opacity:o,transform:`translateY(${dy}px)`,background:'rgba(255,255,255,0.96)',borderRadius:14,boxShadow:'0 8px 28px rgba(30,40,60,0.18)',borderLeft:`12px solid ${tc}`,padding:'18px 26px',fontFamily:ZSANS,color:INK}}>
    {tag&&<div style={{whiteSpace:'nowrap',display:'inline-block',fontWeight:800,fontSize:26,color:'#fff',background:tc,borderRadius:6,padding:'2px 14px',marginBottom:10}}>{tag}</div>}
    {head&&<div style={{fontWeight:700,fontSize:28,color:GRAY,marginBottom:6}}>{head}</div>}
    <div style={{fontWeight:800,fontSize:38,lineHeight:1.4}}>{children}</div></div>;
const Big:React.FC<{children:any,o?:number,top?:string,size?:number,c?:string}>=({children,o=1,top='14%',size=110,c='#fff'})=>
  <div style={{position:'absolute',left:0,right:0,top,textAlign:'center',opacity:o,fontFamily:ZSANS,fontWeight:900,fontSize:size,color:c,letterSpacing:4,textShadow:'0 4px 24px rgba(20,30,50,0.55)'}}><span style={{whiteSpace:'nowrap'}}>{children}</span></div>;

// ---- 場面（3D）----
type Ctx={L:number,t:number,sc:number};
const Lights:React.FC=()=><><ambientLight intensity={0.8}/><directionalLight position={[3,6,4]} intensity={1.1}/></>;

// 1) 鍵→間取り図（カメラは鍵から間取り図へ移る）
const S1:React.FC<Ctx>=({L})=>{const k=ease(clamp((L-2.6)/2.2));const on=clamp((L-3.4)/2.4);
  return <>
    <SoftCam pos={mix([-0.4,0.9,1.5],[0.3,3.6,3.3],k)} look={mix([-0.5,0.02,0.05],[0.3,0,0.1],k)} fov={36}/>
    <HouseKey at={[-0.75,0,0.1]} s={1.4} rotY={0.3}/><KeyRing at={[-0.2,0,0]} n={7} ai={0}/>
    <FloorPlan7 at={[2.6,0,-0.2]} st={[0,0,0,0,0,0,0]} on={on}/>
  </>;};
// 2) 3つの切り替え：冷蔵庫／空の運転席の車／ドアの目
const S2:React.FC<Ctx>=({L})=>{const i=Math.min(2,Math.floor(L/2.35));const l=L-i*2.35;
  if(i===0)return <><SoftCam pos={[2.3-0.25*l,1.2,4.4-0.3*l]} look={[0,0.9,0]} fov={34}/><Fridge open={ramp(l,0.6,1.6)}/></>;
  if(i===1)return <><SoftCam pos={[2.1-0.4*l,0.8,2.0]} look={[0,0.45,0]} fov={34}/><RoboTaxi spin={0.6} rotY={0.5}/></>;
  return <><SoftCam pos={[0.9,1.15,1.9-0.25*l]} look={[0,1.05,0]} fov={32}/><DoorCam seen={ramp(l,0.5,1.5)}/></>;};
// 3) ビザの予測（暗→明）
const S3:React.FC<Ctx>=({L})=>
  <><SoftCam pos={[-0.1+0.05*L,0.5,1.9-0.04*L]} look={[-0.1,0.22,0]} fov={34}/>
    <PhoneUI ui="approve" at={[-0.62,0,0]}/><PhoneUI ui="chat" at={[-0.15,0,0]}/></>;
const S4:React.FC<Ctx>=({L})=>
  <><SoftCam pos={mix([0.5,0.6,1.9],[0.05,0.42,1.3],ease(clamp(L/4)))} look={[0,0.17,0]} fov={34}/>
    <PhoneUI ui="approve" press={clamp((L-3.5)/0.4)}/></>;
// 5〜8) 間取り図をゆっくり回りながら見る
const S5:React.FC<Ctx>=({L,sc})=>{const a=-0.15+L*0.03;const r=4.3;
  const on=sc===0?clamp(L/6):1;const st=[0,0,0,0,0,0,sc>=0&&L<8?2:2];
  const lit=Math.min(7,Math.floor(on*7.01));
  const sts=[0,1,2,3,4,5,6].map(i=>i<lit?0:2);
  if(L>6.5||sc>0)sts[6]=2;
  return <>
    <SoftCam pos={[Math.sin(a)*r,3.3-0.01*L,Math.cos(a)*r+0.6]} look={[0,0,0.1]} fov={36}/>
    <FloorPlan7 st={sts} on={1}/>
  </>;};
// 9〜19) 月曜の寝室。カメラは話に合わせて 全体→スマホ→横から→スマホのアップ へ
const CAMK=[ // [行の番号(0始まり), pos, look, fov]
 [8,[2.7,1.7,2.6],[-0.1,0.4,-1.0],38],
 [9,[1.4,1.15,1.1],[0.7,0.55,-1.3],34],
 [10,[0.7,1.45,2.6],[0.2,0.5,-1.2],36],
 [11,[-1.9,1.4,2.2],[-0.1,0.6,-1.0],38],
 [13,[0.5,1.0,0.5],[0.7,0.55,-1.3],32],
 [14,[0.35,0.85,0.0],[0.7,0.6,-1.3],28],
 [16,[0.2,0.8,-0.1],[0.7,0.62,-1.3],26],
 [18,[0.85,0.95,0.0],[0.72,0.62,-1.3],27],
];
const S9:React.FC<Ctx>=({t,sc})=>{
  const T=t;let a=CAMK[0],b=CAMK[0];
  for(let i=0;i<CAMK.length;i++){if(T>=ST[CAMK[i][0] as number]){a=CAMK[i];b=CAMK[Math.min(CAMK.length-1,i+1)];}}
  const t0=ST[a[0] as number],t1=a===b?t0+1:ST[b[0] as number];const k=ease(clamp((T-(t1-1.6))/1.6));
  const pos=mix(a[1] as number[],b[1] as number[],a===b?0:k),look=mix(a[2] as number[],b[2] as number[],a===b?0:k);
  const ring=T>=ST[16]; const press=T>=ST[15]+2.6&&T<ST[15]+3.1?1:0;
  const ui=T>=ST[14]&&T<ST[16]?'chat':'approve';
  return <>
    <SoftCam pos={pos} look={look} fov={a[3] as number}/>
    <group position={[0,0,-1.62]}><Wall w={9} h={3}/></group>
    {/* ベッド */}
    <RBox w={1.7} h={0.2} d={2.0} r={0.03} at={[-0.5,0,-0.6]} color="#b98a5a"/>
    <RBox w={1.5} h={0.18} d={1.9} r={0.06} at={[-0.5,0.2,-0.6]} color="#f4f0e6"/>
    <RBox w={1.52} h={0.07} d={1.1} r={0.04} at={[-0.5,0.36,-0.2]} color="#8fa8c4"/>
    <RBox w={0.62} h={0.1} d={0.36} r={0.05} at={[-0.5,0.36,-1.3]} color="#fffdf6"/>
    <RBox w={1.8} h={0.75} d={0.08} r={0.03} at={[-0.5,0,-1.56]} color="#a8743f"/>
    {/* 枕元の台・目覚まし・スマホ */}
    <RBox w={0.5} h={0.5} d={0.42} r={0.03} at={[0.7,0,-1.35]} color="#d9b98a"/>
    <RBox w={0.17} h={0.11} d={0.07} r={0.03} at={[0.55,0.5,-1.45]} color="#c4373d"/>
    <PhoneUI ui={ui as any} at={[0.78,0.5,-1.3]} s={1} press={press}/>
    {/* 窓 */}
    <RBox w={1.3} h={1.0} d={0.04} r={0.02} at={[2.0,1.0,-1.55]} color="#cfe6f6"/>
    <RBox w={0.04} h={1.0} d={0.05} r={0.01} at={[2.0,1.0,-1.54]} color="#fff"/>
    {T>=ST[14]&&<AiNet2 f={Math.round(T*FPS)} p={[0.78,0.95,-1.3]} s={0.2} power={0.55}/>}
    {ring&&<KeyRing at={[0.5,0.5,-1.15]} s={0.3} n={7} ai={1}/>}
  </>;};

const SCENES:[number,number,string][]=[[0,1,'S1'],[1,2,'S2'],[2,3,'S3'],[3,4,'S4'],[4,8,'S5'],[8,19,'S9']];

// ---- 2Dの重ね（札・字幕・定点）----
const MiniPlan:React.FC<{blue:number,now:number}>=({blue,now})=>{
  const names=['月','火','水','木','金','土','日'];
  return <div style={{position:'absolute',right:'3%',top:'4%',width:300,padding:'12px 14px',borderRadius:12,background:'rgba(255,255,255,0.93)',boxShadow:'0 6px 20px rgba(30,40,60,0.2)',fontFamily:ZSANS}}>
    <div style={{display:'grid',gridTemplateColumns:'repeat(7,1fr)',gap:6}}>{names.map((n,i)=>{const b=i<blue;
      return <div key={i} style={{height:54,borderRadius:8,background:b?HOME.AI:i===now?'#f2c14e':'#d8d3c8',color:b||i===now?'#fff':'#8a857a',fontWeight:800,fontSize:24,display:'flex',alignItems:'center',justifyContent:'center'}}>{n}</div>;})}</div>
    <div style={{whiteSpace:'nowrap',marginTop:8,textAlign:'center',fontWeight:800,fontSize:30,color:INK}}>AIに渡した鍵 {blue}/7</div></div>;};

export const Cine15:React.FC=()=>{
  const f=useCurrentFrame();const t=f/FPS;
  const li=(()=>{let n=-1;for(let i=0;i<DUR.length;i++)if(t>=ST[i])n=i;return n;})();
  const sc=SCENES.findIndex(s=>li>=s[0]&&li<s[1]);const S=SCENES[Math.max(0,sc)];
  const t0=ST[S[0]];const L=t-(li<0?0:t0);const Lc=Math.max(0,t-t0);
  const lt=(i:number)=>t-ST[i];      // 行iの頭からの秒
  const inLine=(i:number)=>li===i;
  const dark=sc===2?1-clamp((Lc-2.2)/1.2):(sc===0&&Lc<0?0:0);
  const showDark=t<0.6?1:dark;
  const sceneEl=(()=>{const p={L:Math.max(0,Lc),t,sc:li-S[0]};
    switch(S[2]){case 'S1':return <S1 {...p}/>;case 'S2':return <S2 {...p}/>;case 'S3':return <S3 {...p}/>;case 'S4':return <S4 {...p}/>;case 'S5':return <S5 {...p}/>;default:return <S9 {...p}/>;}})();
  const bg=S[2]==='S9'?'linear-gradient(180deg,#f3e7d6,#ead9c0)':SOFT.SKY;
  const mon=li>=8;
  const blue=li>=16?1:0;
  return <AbsoluteFill style={{background:bg}}>
    <ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:40,position:[0,2,8],near:0.02,far:120}}>
      <SoftStage>{sceneEl}</SoftStage>
      {LINT&&<SceneLint s={t} tag={'3D'}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:'#0b1224',opacity:showDark}}/>
    {sc===2&&showDark>0.05&&<TextRoot><Big size={96} top="36%" o={showDark}>作り話では、ありません</Big></TextRoot>}
    <TextRoot>
      {/* 1 */}
      {inLine(0)&&<Big o={clamp((lt(0)-2.6)/0.6)*clamp((DUR[0]-lt(0)+0.2)/0.5)} c={SOFT.INK} top="9%">7日で、鍵を7つ</Big>}
      {inLine(0)&&<Card x="3.5%" y="5%" w={170} tag="もしも" tc="#4a5560">{''}</Card>}
      {/* 2 */}
      {inLine(1)&&<Big size={90} c={SOFT.INK} top="10%" o={1}>{['冷蔵庫','車','玄関のドア'][Math.min(2,Math.floor(lt(1)/2.35))]}</Big>}
      {/* 3 ビザ */}
      {inLine(2)&&lt(2)>3.0&&<Card x="45%" y="12%" w={960} tag="予測" tc={RED} head="Visa（決済会社）・2025年12月" o={clamp((lt(2)-3.0)/0.5)} dy={(1-clamp((lt(2)-3.0)/0.5))*20}>「2026年の年末商戦までに、<br/>数百万人がAIに買い物を任せる」</Card>}
      {inLine(2)&&lt(2)>9.6&&<Card x="45%" y="48%" w={640} tag="今の事実" tc={GRAY} o={clamp((lt(2)-9.6)/0.4)}>その年末商戦＝2026年12月、<b style={{color:RED}}>いま</b></Card>}
      {/* 4 */}
      {inLine(3)&&<Big size={74} top="9%" c={SOFT.INK}>いま、何に「はい」と答えさせている？</Big>}
      {/* 6 タイトル */}
      {inLine(5)&&<><AbsoluteFill style={{background:'rgba(255,255,255,0.55)',opacity:clamp(lt(5)/0.4)}}/><div style={{position:'absolute',left:0,right:0,top:'36%',textAlign:'center',fontFamily:ZSERIF,fontWeight:900,fontSize:104,color:'#1d2a44',letterSpacing:6,opacity:clamp(lt(5)/0.5)}}><span style={{whiteSpace:'nowrap'}}>超知能が生まれて、<br/>最初の1週間</span></div></>}
      {/* 7 凡例 */}
      {inLine(6)&&<div style={{position:'absolute',left:'6%',top:'12%',display:'flex',flexDirection:'column',gap:18,fontFamily:ZSANS}}>
        {[[GRAY,'灰','今の事実',1.0],[RED,'赤','予測',4.2],['#4a5560','白','もしも',6.4]].map(([c,n,l,a],i)=>
          <div key={i} style={{whiteSpace:'nowrap',opacity:clamp((lt(6)-(a as number))/0.4),display:'flex',alignItems:'center',gap:18,background:'rgba(255,255,255,0.95)',borderRadius:12,padding:'12px 26px',boxShadow:'0 6px 20px rgba(30,40,60,0.18)'}}>
            <span style={{display:'inline-block',width:30,height:30,borderRadius:8,background:c as string}}/><b style={{fontSize:42,color:INK}}>{n}＝{l}</b></div>)}</div>}
      {/* 8 */}
      {inLine(7)&&<Card x="5%" y="12%" w={640} tag="前回" tc="#4a5560" o={clamp(lt(7)/0.4)}>1本目：超知能が生まれた最初の24時間<br/>今日は、その<b>翌日から</b></Card>}
      {/* 9〜 月曜 */}
      {inLine(8)&&<Big c={SOFT.INK} size={150} top="10%" o={clamp(1-(lt(8)-3.5)/0.8)}>月曜</Big>}
      {mon&&<MiniPlan blue={blue} now={0}/>}
      {li===9&&<Card x="4%" y="10%" w={900} tag="今の事実" tc={GRAY} head="Apple × Google（2026年1月・共同声明）" o={clamp(lt(9)/0.5)}>新しいSiriの土台に、<br/>GoogleのAI（Gemini）を採用</Card>}
      {li===10&&<div style={{position:'absolute',left:'5%',top:'12%',display:'flex',gap:10,fontFamily:ZSANS}}>{['メール','予定','写真','支払い','地図'].map((n,i)=>
        <div key={i} style={{whiteSpace:'nowrap',opacity:clamp((lt(10)-2.8-i*0.55)/0.35),background:'rgba(255,255,255,0.96)',borderRadius:12,padding:'12px 16px',fontWeight:900,fontSize:36,color:INK,boxShadow:'0 6px 18px rgba(30,40,60,0.18)',borderBottom:`8px solid ${HOME.AI}`}}>{n}</div>)}</div>}
      {li===11&&<Card x="4%" y="9%" w={1020} tag="予測" tc={RED} head="Gartner（調査会社）・2024年の予測" o={clamp(lt(11)/0.5)}>2028年までに、仕事の日々の判断の<b style={{color:RED}}>15%以上</b>を<br/>エージェントAIが自動で下す</Card>}
      {li===11&&lt(11)>9.0&&<Card x="4%" y="52%" w={560} tag="今の事実" tc={GRAY} o={clamp((lt(11)-9.0)/0.4)}>2024年は ほぼ <b>0%</b></Card>}
      {li===12&&<div style={{position:'absolute',left:'8%',right:'8%',top:'20%',fontFamily:ZSANS}}>
        <div style={{height:10,background:'#fff',borderRadius:5,boxShadow:'0 2px 10px rgba(0,0,0,0.15)'}}/>
        <div style={{display:'flex',justifyContent:'space-between',marginTop:-26,padding:'0 6%'}}>{[['2026','いま',GRAY],['2028','あなた＋2歳',RED]].map(([y,l,c],i)=><div key={i} style={{textAlign:'center',opacity:clamp((lt(12)-i*2.2)/0.4)}}><div style={{width:42,height:42,borderRadius:21,background:c as string,margin:'0 auto'}}/><div style={{whiteSpace:'nowrap',fontWeight:900,fontSize:56,color:INK,marginTop:6}}>{y}</div><div style={{whiteSpace:'nowrap',fontWeight:800,fontSize:34,color:c as string}}>{l}</div></div>)}</div></div>}
      {li===13&&<Card x="6%" y="12%" w={860} tag="言葉" tc="#4a5560" o={clamp(lt(13)/0.4)}>エージェント ＝<br/><b>あなたの代わりに動くAI</b></Card>}
      {li===14&&<Card x="4%" y="10%" w={760} tag="もしも" tc="#4a5560" o={clamp((lt(14)-1.0)/0.5)}>「昨日の返信が12件たまっています。<br/>あなたの言い方で、返しておいていいですか」</Card>}
      {li===15&&lt(15)>2.6&&<div style={{position:'absolute',left:'8%',top:'18%',fontFamily:ZSANS,fontWeight:900,fontSize:150,color:'#fff',background:HOME.AI2,borderRadius:28,padding:'6px 56px',transform:`scale(${1+0.25*(1-clamp((lt(15)-2.6)/0.25))})`,transformOrigin:'left top',boxShadow:'0 10px 30px rgba(40,80,140,0.4)'}}><span style={{whiteSpace:'nowrap'}}>はい</span></div>}
      {li===16&&<Card x="4%" y="10%" w={900} tag="1本目の鍵" tc={BLUE} o={clamp(lt(16)/0.4)}>あなたの代わりに、<br/><b>あなたの言葉で返していい</b></Card>}
      {li===17&&<Card x="4%" y="10%" w={700} tag="もしも" tc="#4a5560" o={clamp(lt(17)/0.4)}>返信は、あなたより上手<br/>上司の返事が、前より速くなった</Card>}
      {li===18&&<div style={{position:'absolute',left:'6%',top:'12%',display:'flex',alignItems:'center',gap:40,fontFamily:ZSANS}}>
        <div style={{whiteSpace:'nowrap',background:HOME.AI2,color:'#fff',fontWeight:900,fontSize:130,borderRadius:26,padding:'4px 64px',opacity:clamp(lt(18)/0.4)}}>はい</div>
        <div style={{whiteSpace:'nowrap',background:'#d4d2cc',color:'#8f8c85',fontWeight:700,fontSize:36,borderRadius:12,padding:'4px 22px',opacity:clamp((lt(18)-3.2)/0.4)}}>いいえ</div></div>}
      {/* 字幕 */}
      {li>=0&&lt(li)<DUR[li]+0.25&&<div style={{position:'absolute',left:'7%',right:'7%',bottom:'5%',textAlign:'center',fontFamily:ZSANS,fontWeight:800,fontSize:44,lineHeight:1.35,color:'#fff',textShadow:'0 0 6px #0b1224,0 0 12px #0b1224,0 2px 3px #0b1224',whiteSpace:'normal'}}>{SUB[li]}</div>}
    </TextRoot>
    {DUR.map((_,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z15/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
  </AbsoluteFill>;};
export const Root15=()=>(<Composition id="Cine15" component={Cine15} durationInFrames={C15_DUR} fps={30} width={1920} height={1080}/>);
