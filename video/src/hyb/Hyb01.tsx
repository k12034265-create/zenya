// お試し（ハイブリッド構成）：「AI 2027」予言の答え合わせ（約3分40秒）
// 情景＝画像生成の絵（public/hyb/img*.jpg）をゆっくり動かす。図解＝hyb/ の再利用部品を重ねる。
// 定点＝左上の日付の札と章の一覧（FactKit）。字幕と「事実／予測／たとえ」の札も FactKit。
// 時間はすべて useCurrentFrame から（useFrame は使わない）。
import React from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import T from './timeline.json';
import {DS,FPS,ease,glass,sp,SP} from './designSystem';
import {SceneImage,AmbientStage} from './AmbientStage';
import {TimelineProgress} from './TimelineProgress';
import {BranchingPath} from './BranchingPath';
import {ScaleComparison} from './ScaleComparison';
import {NetworkNodes} from './NetworkNodes';
import {DepthScene} from './DepthScene';
import {BookPlaza,AiCampus,ForkRoad} from './World3D';
import {StepMechanism} from './StepMechanism';
import {CoreQuotePanel} from './CoreQuotePanel';
import {DateTag,ChapterRail,PersonCard,PaperCard,KindLine,Sub} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';

const LINT=!!(getInputProps() as any).lint;
// 背景の作り方の比べ：img=生成画像（今のお試し） depth=奥行きの層（B） 3d=明るい昼の世界を物で埋める3D（C）
const MODE:string=(getInputProps() as any).mode??'img';
export const HYB_DUR=Math.ceil(T.total*FPS);
const LN=T.lines;
const S=(n:number)=>Math.round(LN[n-1].start*FPS);                 // 行の始まり（コマ）
const E=(n:number)=>Math.round((LN[n-1].start+LN[n-1].dur)*FPS);  // 行の終わり
const span=(a:number,b:number)=>({from:S(a)-6,dur:(b<LN.length?S(b+1):HYB_DUR)-(S(a)-6)});

const CHAPTERS=['予言','当たった所','AIがAIを作る','外れた所','2つの結末','結び'];
const chapterOf=(n:number)=>n<=4?0:n<=8?1:n<=11?2:n<=14?3:n<=17?4:5;
type Kind={kind:'fact'|'pred'|'meta',src?:string}|null;
const MIT='MIT Technology Review（2026年12月9日）';
const KIND:Record<number,Kind>={1:{kind:'fact',src:MIT},2:{kind:'fact',src:'AI Futures Project「AI 2027」（2025年4月）'},3:{kind:'fact',src:MIT},4:{kind:'fact',src:MIT},
  5:{kind:'fact',src:MIT+'・ハウスの追跡'},6:{kind:'fact',src:MIT},7:{kind:'fact',src:MIT},8:{kind:'fact',src:MIT},9:{kind:'pred',src:'AI 2027 の中心の予想'},10:{kind:'meta'},
  11:{kind:'fact',src:'METRの見積もり（'+MIT+'より）'},12:{kind:'fact',src:MIT},13:{kind:'fact',src:'METR（2025年7月の実験）'},14:{kind:'fact',src:'METR（2025年7月の実験）'},
  15:{kind:'pred',src:'AI 2027 の2つの結末'},16:{kind:'pred',src:'Forecasting Research Institute（'+MIT+'より）'},17:{kind:'pred',src:MIT+'・ハウスの見方'},18:{kind:'fact',src:MIT},19:null};

// 字幕：句点で区切り、長い文は読点で分ける。声の長さを文字数で割り振る
const chunks=(text:string)=>{const out:string[]=[];text.split('。').filter(Boolean).forEach(s=>{let cur='';s.split('、').forEach((p,i,a)=>{const piece=p+(i<a.length-1?'、':'');if((cur+piece).length>30&&cur){out.push(cur);cur=piece;}else cur+=piece;});if(cur)out.push(cur);});return out.map(c=>c.replace(/、$/,''));};
const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.25){const cs=chunks(l.text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d)return c;t+=d;}return cs[cs.length-1];}}return '';};
const lineAt=(f:number)=>{let n=1;LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-6)n=l.n;});return n;};

// 冒頭の答え（大きな見出し）
const Hook:React.FC=()=>{const f=useCurrentFrame();const top=MODE==='3d'?110:300;const a=sp(f,FPS,40,SP.pop),b=sp(f,FPS,150,SP.pop);
  return <div style={{position:'absolute',left:0,right:0,top,textAlign:'center',fontFamily:DS.sans}}>
    <div style={{display:'inline-block',...glass({padding:'26px 56px'}),opacity:a,transform:`scale(${0.85+0.15*a})`}}>
      <div style={{fontSize:40,fontWeight:900,color:DS.sub}}>AIが人類を追い越す「予言」の答え合わせ</div>
      <div style={{fontSize:110,fontWeight:900,lineHeight:1.15,marginTop:8}}>技術は<span style={{color:DS.amber}}>5か月</span>早い</div>
      <div style={{fontSize:30,fontWeight:800,color:DS.sub,marginTop:10,opacity:b}}>予言「AI 2027」（2025年4月）と、12月9日の答え合わせ</div>
    </div></div>;};

// 1枚だけの小さな札（画像の上の説明）
const Caption:React.FC<{text:string,at?:number,top?:number}>=({text,at=8,top=200})=>{const f=useCurrentFrame();const a=sp(f,FPS,at,SP.enter);
  return <div style={{...glass({padding:'14px 26px'}),position:'absolute',left:'50%',top,transform:`translate(-50%,${(1-a)*14}px)`,opacity:a,fontSize:38,fontWeight:900,whiteSpace:'nowrap'}}>{text}</div>;};

// クイズの札
const Quiz:React.FC=()=>{const f=useCurrentFrame();const a=sp(f,FPS,6,SP.pop);const q=sp(f,FPS,Math.round(7.5*FPS),SP.pop);const L=(LN[12].dur+1.6)*FPS;
  return <>
    <div style={{position:'absolute',left:120,top:190,fontFamily:DS.sans,fontSize:40,fontWeight:900,color:DS.deep0,background:DS.amber,padding:'6px 22px',borderRadius:10,transform:`scale(${0.8+0.2*a})`,transformOrigin:'left top',opacity:a}}>クイズ</div>
    <div style={{...glass({padding:'30px 44px'}),position:'absolute',left:120,top:270,width:900,opacity:a}}>
      <div style={{fontSize:28,fontWeight:800,color:DS.sub}}>2025年の実験・ベテランのプログラマー</div>
      <div style={{fontSize:52,fontWeight:900,marginTop:8,lineHeight:1.3}}>AIを使うと<br/>体感は <span style={{color:DS.amber}}>20%速い</span></div>
      <div style={{fontSize:60,fontWeight:900,marginTop:18,opacity:q,color:DS.teal}}>実際に測ると？</div>
      <div style={{marginTop:20,height:12,borderRadius:6,background:'rgba(255,255,255,.15)'}}><div style={{height:'100%',width:`${Math.min(1,f/L)*100}%`,borderRadius:6,background:DS.amber}}/></div>
    </div></>;};

// 最後の札
const EndCard:React.FC=()=>{const f=useCurrentFrame();const a=sp(f,FPS,Math.round(6.5*FPS),SP.pop);
  return <div style={{position:'absolute',left:0,right:0,top:560,textAlign:'center',opacity:a}}>
    <div style={{display:'inline-block',fontFamily:DS.sans,fontSize:48,fontWeight:900,color:DS.deep0,background:DS.amber,padding:'10px 36px',borderRadius:14,transform:`scale(${0.8+0.2*a})`}}>チャンネル登録で、次の答え合わせも一緒に</div></div>;};

const Sc:React.FC<{a:number,b:number,children:any}>=({a,b,children})=>{const s=span(a,b);return <Sequence from={s.from} durationInFrames={s.dur} layout="none"><AbsoluteFill>{children}</AbsoluteFill></Sequence>;};
const rel=(n:number,base:number,sec=0)=>S(n)-(S(base)-6)+Math.round(sec*FPS); // base行の場面の中での、n行目の始まり（コマ）

export const Hyb01:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const k=KIND[n];const sub=subAt(f);
  const dateSub=n<=2?'予言は2025年4月':'答え合わせの記事';
  return <AbsoluteFill style={{background:DS.deep0}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`hyb/v/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={HYB_DUR} src="z16f/bgm.mp3"/>
    {/* ---- 場面 ---- */}
    <Sc a={1} b={2}>{MODE==='3d'?<BookPlaza/>:MODE==='depth'?<DepthScene src="hyb/img1.jpg" depth="hyb/d1.png" cam0={[0,-0.6,10.4]} cam1={[0.6,-0.2,7.6]} amount={2.0} dur={600} shade={0.35}/>:<SceneImage src="hyb/img1.jpg" from={[1.02,0,0]} to={[1.16,-3,-1]} shade={0.35}/>}
      <Sequence from={0} durationInFrames={rel(2,1)} layout="none"><Hook/></Sequence>
      <Sequence from={rel(2,1)} layout="none"><TimelineProgress min={2025} max={2030.6} from={2025.25} to={2026.92} moveAt={[40,200]} x0={420} x1={1640} y={260} nowLabel="今"
        milestones={[{at:2025.25,label:'予言の公開',sub:'2025年4月',tone:'amber'},{at:2026.92,label:'答え合わせ',sub:'2026年12月',tone:'teal'},{at:2027.6,label:'AIがAI研究を自動化',sub:'予言',tone:'dim'},{at:2030.2,label:'人間を追い越す',sub:'予言',tone:'red'}]}/></Sequence></Sc>
    <Sc a={3} b={4}><SceneImage src="hyb/img5.jpg" from={[1.1,2,0]} to={[1.0,0,0]} shade={0.45}/>
      <Sequence from={0} durationInFrames={rel(4,3)} layout="none"><PersonCard t={f-(S(3)-6)-10} name="ダニエル・ココタジロ" role="元OpenAIの研究者" note="AI Futures Project・「AI 2027」の著者" photo={undefined}/></Sequence>
      <Sequence from={rel(4,3)} layout="none"><PaperCard t={f-S(4)-4} kind="記事" from="MIT Technology Review" date="2026年12月9日" title="A landmark report forecast AI doom by 2030. We checked if it’s on track" authors="Amit Katwala" gist="予言を1つずつ確かめた"/></Sequence></Sc>
    <Sc a={5} b={5}><AmbientStage hue="teal"/>
      <PersonCard t={f-(S(5)-6)-120} name="ヨハネス・ハウス" role="AI導入のコンサルタント" note="予言を66個の予想に分けて追跡"/>
      <ScaleComparison title="66個の「確かめられる予想」のうち、すでに起きた割合（ハウスの見立て）" unit="%" max={100} y={430} w={1400} x={260}
        rows={[{label:'起きた',sub:'つい最近までの見立て',value:70,tone:'amber',at:150,fmt:'およそ7割'}]} source="MIT Technology Review（2026年12月9日）"/></Sc>
    <Sc a={6} b={6}><SceneImage src="hyb/img6.jpg" from={[1.0,0,0]} to={[1.14,0,1]} shade={0.45}/>
      <StepMechanism title="技術と数字の予想" y={360} activeAt={[30,75,120,165]} steps={[{head:'売上',mark:'hit',at:20},{head:'電力',mark:'hit',at:65},{head:'データセンターへの投資',mark:'hit',at:110},{head:'コードを書く力',mark:'hit',at:155}]}/></Sc>
    <Sc a={7} b={7}><AmbientStage hue="amber"/>
      <ScaleComparison title="2026年の売上" max={40} y={290}
        rows={[{label:'予言',sub:'架空の会社',value:35,tone:'amber',at:40,fmt:'350億ドル'},{label:'現実',sub:'Anthropic・10月の時点',value:34,tone:'teal',at:170,fmt:'ほぼ到達'}]}
        note={{text:'予言の数字に、ほぼ届いた',at:260}} source="MIT Technology Review（2026年12月9日）"/></Sc>
    <Sc a={8} b={8}><SceneImage src="hyb/img6.jpg" from={[1.14,0,1]} to={[1.24,2,2]} shade={0.5}/>
      <StepMechanism title="ハッキングの力" y={330} activeAt={[30,150]} steps={[{head:'予言',body:'2027年の初めに起きる',mark:'none',at:20},{head:'現実',body:'もう起きた（ココタジロ本人の見方）',mark:'early',at:140}]}/></Sc>
    <Sc a={9} b={9}>{MODE==='3d'?<><AiCampus/><Caption text="AIが、AIの研究を自動化する" at={10} top={170}/></>:<>{MODE==='depth'?<DepthScene src="hyb/img6.jpg" depth="hyb/d6.png" cam0={[0,0,10.6]} cam1={[-0.6,0.1,7.8]} amount={2.0} shade={0.5}/>:<AmbientStage hue="teal" particles={40}/>}
      <NetworkNodes gens={5} start={20} gap0={70} ratio={0.62} cy={600} caption="AIが、AIの研究を自動化する" labels={['1世代目','2世代目','3世代目','4世代目','5世代目']}/></>}</Sc>
    <Sc a={10} b={10}>{MODE==='depth'?<DepthScene src="hyb/img2.jpg" depth="hyb/d2.png" cam0={[-0.6,0.6,10.6]} cam1={[0.9,0,7.8]} amount={2.2} shade={0.2}/>:<SceneImage src="hyb/img2.jpg" from={[1.0,0,0]} to={[1.18,-4,3]} shade={0.2}/>}
      <Caption text="大きくなるほど、1回転でつく雪が増える" at={40} top={180}/></Sc>
    <Sc a={11} b={11}><SceneImage src="hyb/img2.jpg" from={[1.18,-4,3]} to={[1.26,-6,4]} shade={0.6}/>
      <ScaleComparison title="モデルを良くする速さ（METRの見積もり・Anthropic）" unit="倍" max={2.3} y={300}
        rows={[{label:'2024〜25年',value:1,tone:'dim',at:30,fmt:'1倍'},{label:'いま',sub:'AIの助けを借りて',value:2,tone:'amber',at:110,fmt:'およそ2倍'}]}
        note={{text:'予言より5か月早い（ココタジロの見方）',at:300}} source="METR（MIT Technology Review 2026年12月9日より）"/></Sc>
    <Sc a={12} b={12}><AmbientStage hue="amber" particles={40}/>
      <StepMechanism title="外れた予想" y={330} activeAt={[30,140]} steps={[{head:'株価が30%上がる',mark:'miss',at:20},{head:'ワシントンで1万人の反AIデモ',mark:'miss',at:130}]}/></Sc>
    <Sc a={13} b={13}><SceneImage src="hyb/img4.jpg" from={[1.0,2,0]} to={[1.12,4,-1]} shade={0.35}/><Quiz/></Sc>
    <Sc a={14} b={14}><AmbientStage hue="teal"/>
      <ScaleComparison title="AIを使ったときの作業の速さ（ベテランのプログラマー）" unit="%" signed max={25} y={300}
        rows={[{label:'体感',sub:'本人の感じ方',value:20,tone:'amber',at:10},{label:'実測',sub:'測った結果',value:-19,tone:'red',at:40}]}
        note={{text:'感じる速さ と 本当の速さ は違う',at:150}} source="METR（2025年7月の実験）"/></Sc>
    <Sc a={15} b={17}>{MODE==='3d'?<ForkRoad/>:MODE==='depth'?<DepthScene src="hyb/img3.jpg" depth="hyb/d3.png" cam0={[0,-0.8,10.6]} cam1={[0,-0.3,7.2]} amount={2.4} dur={600} shade={0.55}/>:<SceneImage src="hyb/img3.jpg" from={[1.0,0,0]} to={[1.2,0,-3]} shade={0.55}/>}
      {MODE==='3d'&&<Sequence from={0} durationInFrames={rel(16,15)} layout="none"><Caption text="予言の2つの結末" at={10} top={170}/></Sequence>}
      {MODE!=='3d'&&<Sequence from={0} durationInFrames={rel(16,15)} layout="none"><BranchingPath root="予言の2つの結末" a={{label:'ブレーキの道',sub:'話し合って減速する',tone:'green',startAt:60}} b={{label:'競争の道',sub:'止まらず、言うことを聞かない超知能',tone:'red',startAt:150}}/></Sequence>}
      <Sequence from={rel(16,15)} durationInFrames={rel(17,15)-rel(16,15)} layout="none"><ScaleComparison title="2027年末までに、AIがAI研究を自動化して一気に進む年が来る確率" unit="%" max={100} y={330}
        rows={[{label:'専門家の予測',sub:'FRIの専門家パネル',value:26,tone:'amber',at:60,fmt:'26%'}]} source="Forecasting Research Institute（MIT Technology Review 2026年12月9日より）"/></Sequence>
      <Sequence from={rel(17,15)} layout="none"><CoreQuotePanel kind="ハウスの見方（記事より・要旨）" who="ヨハネス・ハウス" parts={[{text:'この速さで進むには、'},{text:'人間が、確認の輪から外れる',hl:true},{text:'必要がある。'}]}/></Sequence></Sc>
    <Sc a={18} b={18}><SceneImage src="hyb/img7.jpg" from={[1.0,0,0]} to={[1.15,0,0]} shade={0.45}/>
      <CoreQuotePanel kind="記事の結び（要旨）" who="MIT Technology Review" when="2026年12月9日" start={20} step={22} parts={[{text:'会社が一番強いモデルを、'},{text:'中だけで使いはじめたら、',br:true},{text:'外から答え合わせができるのは、',br:true},{text:'今回が最後かもしれない。',hl:true}]}/></Sc>
    <Sc a={19} b={19}><SceneImage src="hyb/img1.jpg" from={[1.16,-3,-1]} to={[1.0,0,0]} shade={0.4}/>
      <TimelineProgress min={2025} max={2030.6} from={2026.92} to={2026.92} moveAt={[0,1]} x0={420} x1={1640} y={260}
        milestones={[{at:2025.25,label:'予言の公開',sub:'2025年4月',tone:'amber'},{at:2026.92,label:'答え合わせ',sub:'2026年12月',tone:'teal'},{at:2027.9,label:'次の答え合わせ？',sub:'',tone:'dim'},{at:2030.2,label:'人間を追い越す',sub:'予言',tone:'red'}]}/>
      <EndCard/></Sc>
    {/* ---- 定点と字幕 ---- */}
    <TextRoot>
      <DateTag date="2026.12.9" sub={dateSub}/>
      <ChapterRail items={CHAPTERS} now={chapterOf(n)}/>
      {k&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+6}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootHyb01=()=>(<Composition id="Hyb01" component={Hyb01} durationInFrames={HYB_DUR} fps={FPS} width={1920} height={1080}/>);
