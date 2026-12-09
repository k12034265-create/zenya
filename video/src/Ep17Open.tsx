// ep17 Bパターン「宇宙人」冒頭1分の試作（台本v1の1〜8行）。2色（青灰＋赤）。事実の札は緑、作り話の札は白
import React from 'react';
import {AbsoluteFill,Audio,Sequence,staticFile,useCurrentFrame,Composition,registerRoot} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {MONO,MonoStage,MonoCam,ramp,clamp01} from './MonoKit';
import {Nightstand,NIGHT_TOP} from './MonoKit3';
import {RadioSet,RadioDish,WindowWall,StarField,Ufo,Siren,Megaphone,RedCross} from './SpaceKit';
import {TextRoot} from './TextFit';
const FPS=30;
const SANS='"Noto Sans JP","Hiragino Sans",sans-serif';
// 声の開始秒と長さ（wav の実測）
const ST=[0.5,9.72,18.15,26.23,41.12,48.71,61.69,72.28];
const DU=[8.874,8.073,7.737,14.54,7.237,12.624,10.244,3.778];
export const E17_DUR=Math.ceil(77*FPS);
const LINES=[
 '宇宙人が最初に見つかるのは、あなたが寝ている8時間のあいだです。見つけるのは、人間ではなく、超知能です。',
 '空に円盤は浮かびません。ニュース速報も鳴りません。誰かが望遠鏡の前で、叫ぶこともありません。',
 'あなたの枕元のラジオは、ザーッと鳴っているだけ。その雑音の数秒に、答えが混じっています。',
 '作り話ではありません。2023年、トロント大学の大学生が率いた研究チームは、AIで、人間のやり方では「何もない」とされたデータを読み直し、8つの信号の候補を見つけました。',
 '宇宙人の信号とは、確かめられていません。でも、人間には、見つからなかったものです。',
 'あなたが寝ている間、望遠鏡は毎晩、人間が読みきれないデータを集めます。ルービン天文台だけで、1晩に約1,000万件の通知。1秒に約350件です。',
 '今夜は、4つの朝を見ます。1年後、10年後、100年後、1万年後。最後の朝だけ、ラジオが鳴りやみます。',
 '超知能の前夜。では、見ていきましょう。'];
// 字幕：文ごとに、文字数に比例した時間で切り替える
const chunk=(p:string)=>{ // 長い文は読点で、1行（約24字）までに切る
  if(p.length<=26)return [p];const parts=p.split('、');const out:string[]=[];let cur='';
  parts.forEach((x,i)=>{const piece=x+(i<parts.length-1?'、':'');if(cur&&(cur+piece).length>24){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);return out;};
const SUBS=(()=>{const a:{s:number,e:number,t:string}[]=[];LINES.forEach((l,i)=>{const parts=l.split('。').filter(x=>x).map(x=>x+'。').flatMap(chunk);const tot=parts.reduce((n,p)=>n+p.length,0);let t=ST[i];
  parts.forEach(p=>{const d=DU[i]*p.length/tot;a.push({s:t,e:t+d,t:p});t+=d;});});return a;})();
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k) as [number,number,number];
const rng=(s:number,a:number,b:number)=>s>=a&&s<b;
// 3D：場面の区切り
const SC=[[0,9.7,'sky'],[9.7,18.1,'props'],[18.1,26.2,'bed'],[48.7,61.6,'dishes'],[61.6,72.2,'radio'],[72.2,77,'title']] as [number,number,string][];
const scOf=(s:number)=>SC.find(x=>s>=x[0]&&s<x[1]);
const LIGHT=(s:number)=>s>=26.2&&s<48.7; // 白い場面（論文と星のマス）

const Scene3D:React.FC<{s:number}>=({s})=>{
  const sc=scOf(s);if(!sc)return null;const L=s-sc[0],D=sc[1]-sc[0],k=ramp(L,0,D);const n=sc[2];
  if(n==='sky')return <><StarField at={[0,0,0]} n={1500} radius={45} red={3} size={0.14}/></>;
  if(n==='props')return <>
    <StarField at={[0,0,0]} n={700} radius={40} size={0.12}/>
    <Ufo at={[-2.4,0.55,0]}/><Siren at={[0,0,0]} s={1.4}/><Megaphone at={[2.5,0,0]}/>
    {[2.6,5.0,7.3].map((a,i)=><RedCross key={i} at={[[-2.4,0.95,1.2],[0,0.9,1.2],[2.5,0.85,1.2]][i]} s={1.0} k={ramp(L,a,a+0.35)}/>)}</>;
  if(n==='bed')return <>
    <WindowWall at={[0,0,-1.0]} dawn={0} curtain={0.2}/>
    <Nightstand/><RadioSet at={[0,NIGHT_TOP,0]} s={1.0} needle={0.62} wave={1} t={s} redFrom={0.45+(0.05*ramp(L,5.6,6.6))} redTo={0.5+(0.05*ramp(L,5.6,6.6))}/></>;
  if(n==='dishes')return <>
    <StarField at={[0,0,0]} n={900} radius={40} size={0.12}/>
    {[-6,-3,0,3,6].map((x,i)=><RadioDish key={i} at={[x,0,-Math.abs(x)*0.35-1]} s={1.3} az={0.4*Math.sin(s*0.15+i)} el={0.5+0.25*Math.sin(s*0.12+i*1.3)}/>)}</>;
  if(n==='radio')return <><Nightstand/><RadioSet at={[0,NIGHT_TOP,0]} s={1.0} needle={0.62} wave={1-ramp(L,8.4,9.6)} t={s}/></>;
  return <><StarField at={[0,0,0]} n={1200} radius={45} red={0} size={0.14}/></>;};
const camFor=(s:number):{pos:[number,number,number],look:[number,number,number],fov:number}=>{
  const sc=scOf(s);const D=sc?sc[1]-sc[0]:1,L=sc?s-sc[0]:0,k=ramp(L,0,D);const lin=clamp01(L/D);
  switch(sc?sc[2]:''){
    case 'sky':return {pos:mix([0,1.4,6],[0,1.8,3],lin),look:mix([0,30,-25],[0,17,-25],lin),fov:36};
    case 'props':return {pos:mix([-3.0,0.8,4.4],[3.2,0.8,4.2],lin),look:mix([-1.2,0.75,0],[1.4,0.75,0],lin),fov:36};
    case 'bed':return {pos:mix([1.0,1.3,3.6],[0.3,0.9,1.25],k),look:mix([0,1.25,-1],[0,0.72,0],k),fov:34};
    case 'dishes':return {pos:mix([-5,1.0,6.5],[5,1.3,6.0],lin),look:mix([-2,0.8,-1],[3,0.8,-1],lin),fov:34};
    case 'radio':return {pos:mix([0.5,0.98,1.7],[0.36,0.95,1.45],lin),look:[0,0.82,0],fov:34};
    default:return {pos:mix([0,1.6,5],[0,2.2,4],lin),look:[0,16,-25],fov:36};}};

const fadeIn=(s:number,a:number,d=0.5)=>clamp01((s-a)/d);
const fadeOut=(s:number,b:number,d=0.4)=>clamp01((b-s)/d);
const Sub:React.FC<{s:number}>=({s})=>{if(s<9.7)return null;const x=SUBS.find(q=>s>=q.s&&s<q.e+0.15);if(!x)return null;
  return <div lang="ja" style={{position:'absolute',left:'6%',right:'6%',bottom:'6%',textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,lineHeight:1.3,color:'#fff',WebkitTextStroke:'8px #000',paintOrder:'stroke fill',letterSpacing:1}}>{x.t}</div>;};
// 大きな字（冒頭の1文）。強調語だけ赤
const Big:React.FC<{parts:[string,boolean][],op:number}>=({parts,op})=>
  <div lang="ja" style={{position:'absolute',left:'8%',right:'8%',top:'30%',textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:92,lineHeight:1.25,color:'#eef1f5',opacity:op,textShadow:'0 4px 18px rgba(0,0,0,0.55)'}}>
    {parts.map((p,i)=><span key={i} style={{color:p[1]?MONO.RED:'#eef1f5'}}>{p[0]}</span>)}</div>;
const Tag:React.FC<{kind:'fact'|'scn',text:string,op?:number}>=({kind,text,op=1})=>
  <div style={{position:'absolute',left:'3.5%',top:'4.5%',padding:'8px 20px',borderRadius:8,fontFamily:SANS,fontWeight:800,fontSize:34,whiteSpace:'nowrap',opacity:op,
    background:kind==='fact'?'#2f7d5b':'rgba(238,241,245,0.92)',color:kind==='fact'?'#fff':'#1b2230'}}>{text}</div>;
const Paper:React.FC<{s:number}>=({s})=>{
  const rows=[0.92,0.8,0.86,0.7,0.9,0.76,0.84,0.6,0.88,0.72,0.8,0.5,0.86,0.7];
  const hl=s>=33.4?1:0;
  return <div style={{position:'absolute',left:110,top:110,width:800,height:740,background:'#fbfcfd',borderRadius:12,boxShadow:'0 14px 40px rgba(24,30,40,0.25)',opacity:fadeIn(s,26.4,0.5)}}>
    <div style={{position:'absolute',left:56,top:56,width:520,height:34,background:'#566174',borderRadius:6}}/>
    <div style={{position:'absolute',left:56,top:108,width:300,height:18,background:'#9aa4b4',borderRadius:6}}/>
    {rows.map((w,i)=><div key={i} style={{position:'absolute',left:56,top:170+i*36,width:688*w,height:14,borderRadius:5,background:(i===7&&hl)?MONO.RED:'#c9d0db'}}/>)}
    <div style={{position:'absolute',left:56,bottom:40,fontFamily:SANS,fontWeight:700,fontSize:26,color:'#566174',whiteSpace:'nowrap'}}>Ma ほか／Nature Astronomy／2023</div>
  </div>;};
const Grid:React.FC<{s:number}>=({s})=>{
  const red=[88,203,331,452,560]; // 5つの星（左上から数えた位置）
  const show=fadeIn(s,30.6,1.4),isRed=fadeIn(s,35.0,0.6);
  const cells=[];for(let i=0;i<820;i++){const c=i%41,r=Math.floor(i/41);const isR=red.includes(i);
    cells.push(<div key={i} style={{position:'absolute',left:c*21,top:r*21,width:14,height:14,borderRadius:7,background:isR?`rgb(${Math.round(154+(226-154)*isRed)},${Math.round(164+(72-164)*isRed)},${Math.round(180+(61-180)*isRed)})`:'#aab3c2'}}/>);}
  return <div style={{position:'absolute',left:990,top:200,width:860,opacity:fadeIn(s,30.4,0.5)}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:40,color:'#1b2230',marginBottom:22,whiteSpace:'nowrap'}}>調べた星：820個</div>
    <div style={{position:'relative',width:860,height:420,opacity:show}}>{cells}</div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:40,color:MONO.RED,marginTop:14,opacity:isRed,whiteSpace:'nowrap'}}>信号の候補があった星：5つ（候補は8つ）</div>
  </div>;};
const Stamp:React.FC<{s:number}>=({s})=><div style={{position:'absolute',left:330,top:560,padding:'10px 40px',border:`10px solid ${MONO.RED}`,borderRadius:14,fontFamily:SANS,fontWeight:900,fontSize:96,color:MONO.RED,whiteSpace:'nowrap',opacity:fadeIn(s,41.4,0.2)*fadeOut(s,48.5,0.3)}}>未確認</div>;
const Counter:React.FC<{s:number}>=({s})=>{
  const v=Math.round(10000000*ramp(s,49.3,56.2));const f=v.toLocaleString('en-US');
  return <div style={{position:'absolute',right:'4%',top:'8%',width:760,padding:'26px 34px',borderRadius:14,background:'rgba(24,30,40,0.88)',opacity:fadeIn(s,49.0,0.4)}}>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:34,color:'#c9d0db',whiteSpace:'nowrap'}}>ルービン天文台（チリ）／1晩に出る通知</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:110,color:'#eef1f5',fontVariantNumeric:'tabular-nums',whiteSpace:'nowrap',textAlign:'right',marginTop:6}}>{f}<span style={{fontSize:56}}> 件</span></div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:46,color:MONO.RED,whiteSpace:'nowrap',marginTop:8,opacity:fadeIn(s,56.6,0.5)}}>8時間で割ると、1秒に約350件</div>
    <div style={{fontFamily:SANS,fontWeight:600,fontSize:28,color:'#8d97a8',whiteSpace:'nowrap',marginTop:10}}>出典：Rubin Observatory（計画値）／このチャンネルの計算</div>
  </div>;};
const Cards:React.FC<{s:number}>=({s})=>{
  const t=[65.0,66.3,67.7,69.1],lab=['1年後','10年後','100年後','1万年後'];
  return <div style={{position:'absolute',left:0,right:0,top:'18%',display:'flex',justifyContent:'center',gap:36}}>
    {lab.map((x,i)=>{const last=i===3;return <div key={i} style={{width:360,height:250,borderRadius:16,background:last?'rgba(24,30,40,0.92)':'rgba(238,241,245,0.94)',border:last?`6px solid ${MONO.RED}`:'none',opacity:fadeIn(s,t[i],0.35),display:'flex',alignItems:'center',justifyContent:'center'}}>
      <span style={{fontFamily:SANS,fontWeight:900,fontSize:68,color:last?MONO.RED:'#1b2230',whiteSpace:'nowrap'}}>{x}</span></div>;})}
  </div>;};
const TitleCard:React.FC<{s:number}>=({s})=><div lang="ja" style={{position:'absolute',left:'8%',right:'8%',top:'26%',textAlign:'center',opacity:fadeIn(s,72.3,0.4)}}>
  <div style={{fontFamily:SANS,fontWeight:700,fontSize:44,color:'#c9d0db',letterSpacing:6,whiteSpace:'nowrap'}}>超知能の前夜</div>
  <div style={{fontFamily:SANS,fontWeight:900,fontSize:84,lineHeight:1.3,color:'#eef1f5',marginTop:26,textShadow:'0 4px 18px rgba(0,0,0,0.55)'}}>宇宙人が最初に見つかるとしたら、<br/>見つけるのは人間ではなく<span style={{color:MONO.RED}}>超知能</span>だ</div></div>;

export const Ep17Open:React.FC=()=>{
  const f=useCurrentFrame();const s=f/FPS;const light=LIGHT(s);const c=camFor(s);
  // 切り替えの暗転（暗い場面どうしだけ）
  const cuts=[9.7,18.1,48.7,61.6,72.2];const cut=cuts.map(x=>1-Math.min(1,Math.abs(s-x)/0.1)).reduce((a,b)=>Math.max(a,b),0);
  const tagTxt=s<26?null:s<48.7?['fact','FACT 論文（2023年）']:s<61.6?['fact','FACT 実際の数字']:null;
  return <AbsoluteFill style={{background:light?'#dfe4ec':MONO.BG}}>
    {!light&&<ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0}} camera={{fov:36,position:[0,2,8],near:0.02,far:200}}>
      <MonoCam pos={c.pos} look={c.look} fov={c.fov}/>
      <MonoStage size={80} fogNear={14} fogFar={70}><Scene3D s={s}/></MonoStage>
    </ThreeCanvas>}
    {!light&&<AbsoluteFill style={{background:MONO.BG,opacity:cut*0.9}}/>}
    <TextRoot>
      {rng(s,0.6,5.2)&&<Big op={fadeIn(s,0.7,0.4)*fadeOut(s,5.2,0.3)} parts={[['宇宙人が最初に見つかるのは、',false],['寝ている8時間',true],['のあいだ',false]]}/>}
      {rng(s,5.0,9.6)&&<Big op={fadeIn(s,5.2,0.4)*fadeOut(s,9.6,0.3)} parts={[['見つけるのは、',false],['人間ではなく超知能',true]]}/>}
      {light&&<><Paper s={s}/><Grid s={s}/><Stamp s={s}/></>}
      {tagTxt&&<Tag kind={tagTxt[0] as any} text={tagTxt[1]}/>}
      {rng(s,18.2,26.2)&&<Tag kind='scn' text='SCENARIO 作り話' op={0}/>}
      {rng(s,48.7,61.6)&&<Counter s={s}/>}
      {rng(s,61.6,72.2)&&<Cards s={s}/>}
      {s>=72.2&&<TitleCard s={s}/>}
      <Sub s={s}/>
    </TextRoot>
    {ST.map((st,i)=><Sequence key={i} from={Math.round(st*FPS)}><Audio src={staticFile(`ep17b/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
  </AbsoluteFill>;};
export const RootEp17=()=>(<Composition id="Ep17Open" component={Ep17Open} durationInFrames={E17_DUR} fps={30} width={1920} height={1080}/>);
