// ep20「超知能にとって、人間は止まって見える」冒頭1分の試作（台本 1〜9行）
// 舞台：朝の商店街（俯瞰）→花屋の店先→資料パネル→駅のコンコース→（予告）→朝の台所
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Composition,getInputProps,Audio,Sequence,staticFile,interpolate} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,ramp} from './SoftKit';
import {TOWN,Person,Tree} from './TownKit';
import {STREET,SIDEWALK_Y,ShopHouse,FlowerStand,TicketGates,Concourse} from './StreetKit';
import {StreetScene} from './Ep20Street';
import {RoomShell,Window,WallClock} from './RoomKit';
import {Kitchen,DiningTable,DINING_TOP,Sitter,CHAIR_SEAT,PERSON_S,Fridge} from './LifeKit';
import {Hourglass,Phone,FlowerPot} from './PropKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';
import {EP20_DUR} from './ep20dur';

const FPS=30;const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';
const INK='#3b3f4a',RED='#d9423b';
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const GAP=0.25; // 行の間（秒）
const LINES=[
 "超知能にとって、あなたの「おはよう」は、12日かけて言われた言葉です。",
 "ただし、これは100万倍の速さで考える超知能の場合。それでも、ここまで遅く見える相手は、人類の歴史で初めてです。",
 "花屋の店先の鉢植えを、あなたは毎日見ています。動いているところを、見たことがありますか。",
 "2024年、カリフォルニアの神経科学者2人が、人が1秒に出せる情報は、約10ビットだと発表しました。YouTubeの動画は、1秒に約800万ビット。",
 "哲学者のボストロムは、2014年の本に書きました。「脳の100万倍の速さなら、千年ぶんの知的な仕事を、働く1日で終えられる」",
 "駅の大きな時計を、あなたは毎朝見上げます。その1秒の間に、何が起きているのでしょう。",
 "これから、倍率を3回上げます。1000倍、1万倍、100万倍。あなたの1秒が、17分、2.8時間、12日に伸びていきます。最後の1つが、いちばんゾッとします。",
 "朝7時。あなたがスマホに「おはよう」と話しかけます。1秒。",
 "1000倍の頭にとって、その1秒は、約17分です。",
];
const START:number[]=[];{let t=0.4;for(const d of EP20_DUR){START.push(t);t+=d+GAP;}}
export const TOTAL=START[START.length-1]+EP20_DUR[EP20_DUR.length-1]+1.2;
const lineAt=(s:number)=>{let k=0;for(let i=0;i<START.length;i++)if(s>=START[i]-GAP/2)k=i;return k;};
// 行の中の割合
const pIn=(s:number,i:number)=>Math.max(0,Math.min(1,(s-START[i])/EP20_DUR[i]));

// ---------------- 場面 ----------------
// 1) 商店街：俯瞰でゆっくり奥へ（行1）→手前の止まった人の寄り（行2の前半）→再び俯瞰で上へ（行2の後半）
// 町の時間：最初の1秒はふつうに歩き、「12日」までに100分の2の速さへ落ちて、ほぼ止まって見える
const SLOW=(s:number)=>{let t=0;const n=Math.round(s*30);for(let i=0;i<n;i++){const x=i/30;t+=(x<1.0?1:x>2.6?0.02:1-0.98*ramp(x,1.0,2.6))/30;}return t;};
export const StreetShot:React.FC<{s:number}>=({s})=>{
  let pos:number[],look:number[],fov=44;
  if(s<START[1]){const k=ramp(s,0,START[1]);pos=mix([-1.2,2.7,5.2],[-1.2,2.55,4.2],k);look=mix([1.5,0.35,-1.4],[1.5,0.33,-2.2],k);}
  else if(s<START[1]+EP20_DUR[1]*0.5){const k=ramp(s,START[1],START[1]+EP20_DUR[1]*0.5);pos=mix([0.2,0.95,2.6],[0.35,0.9,2.1],k);look=mix([1.5,0.35,0.0],[1.55,0.33,-0.4],k);fov=40;}
  else{const k=ramp(s,START[1]+EP20_DUR[1]*0.5,START[2]);pos=mix([-0.6,3.8,6.0],[-0.5,5.2,5.2],k);look=mix([0.6,0.3,-4.0],[0.6,0.2,-5.0],k);fov=46;}
  return <><SoftCam pos={pos} look={look} fov={fov}/><StreetScene simT={SLOW(s)}/></>;};
// 2) 花屋の店先：低い位置から横へ（行3）
export const FlowerShot:React.FC<{s:number}>=({s})=>{const k=ramp(s,START[2]-0.2,START[3]);
  return <><SoftCam pos={mix([0.15,0.75,2.0],[0.15,0.72,1.1],k)} look={mix([2.4,0.4,0.9],[2.4,0.4,0.4],k)} fov={42}/><StreetScene simT={2+(s-START[2])} clearNear/></>;};
// 3) 駅のコンコース：改札の手前の低い位置から、大時計を見上げながら前へ（行6）→横へ流す（行7、うしろに薄く）
const StationScene:React.FC<{t:number}>=({t})=><>
  <color attach="background" args={['#eef1f3']}/>
  <hemisphereLight args={['#ffffff','#b9b2a6',1.3]}/>
  <directionalLight position={[3,6,5]} intensity={1.2}/>
  <Concourse hour={7+0.01*t}/>
  <TicketGates at={[0,0,-0.6]} n={7} gap={0.3}/>
  {/* 通勤の人：改札へ向かって歩く（奥へ＝rotY π）と、出てくる人（手前へ＝rotY 0） */}
  {Array.from({length:16},(_,i)=>{const lane=(i%7)-3;const dir=i%3===0?1:-1;const z0=(i*0.37)%2.4;const z=dir<0?1.9-((z0+t*0.32)%2.6):-2.4+((z0+t*0.32)%2.6);
    const x=lane*0.3+0.15;const onGate=Math.abs(z+0.6)<0.28;
    return <Person key={i} at={[onGate?x:x+(i%2?0.05:-0.05),0,z]} rotY={dir<0?Math.PI:0} cloth={TOWN.CLOTH[i%8]} skin={TOWN.SKIN[i%4]} hair={TOWN.HAIR[i%3]} walk={t*6+i} bag={i%3===1}
      face={(['smile','happy','open','flat','wink'] as const)[i%5]} hairStyle={i%2?(['bob','long','pony','bun'] as const)[i%4]:'short'} skirt={i%4===1?TOWN.CLOTH[(i+3)%8]:undefined} pants={i%4===1?TOWN.SKIN[i%4]:undefined}/>;})}
  {/* 腕時計を見て立ち止まる人（あなた） */}
  <Person at={[-1.25,0,0.9]} rotY={Math.PI*0.92} cloth={TOWN.CLOTH[6]} wave={0.35} bag face="flat"/>
</>;
export const StationShot:React.FC<{s:number}>=({s})=>{
  if(s<START[6]-GAP/2){const k=ramp(s,START[5]-0.2,START[6]);return <><SoftCam pos={mix([-1.6,0.42,2.6],[-1.0,0.5,1.7],k)} look={mix([-0.2,1.05,-2.9],[0,1.35,-2.9],k)} fov={46}/><StationScene t={s}/></>;}
  const k=ramp(s,START[6],START[7]);return <><SoftCam pos={mix([2.2,1.6,3.0],[-1.4,1.6,3.0],k)} look={mix([1.4,0.6,-1.0],[-1.8,0.6,-1.0],k)} fov={44}/><StationScene t={s}/></>;};
// 4) 朝の台所：窓の外に緑、食卓に親子3人、テーブルにスマホと砂時計（行8〜9）
export const KitchenScene:React.FC<{s:number}>=({s})=>{const hg=pIn(s,8);
  return <>
  <color attach="background" args={['#cfe3c8']}/>
  <hemisphereLight args={['#fff6ea','#b89c7c',1.25]}/>
  <directionalLight position={[2,5,4]} intensity={1.4} color="#fff1dc"/>
  <RoomShell w={6} d={4.6} h={2.6} open={['front']} floor="wood"/>
  <Window at={[-0.9,0,-2.3]} w={1.6} h={1.1} sill={0.95}/>
  {/* 窓の外の庭木 */}
  {[-1.6,-0.9,-0.2].map((x,i)=><Tree key={i} at={[x,0,-3.0-i%2*0.3]} s={1.5} seed={i+3}/>)}
  <Kitchen at={[1.5,0,-1.97]} w={2.0}/>
  <Fridge at={[2.88,0,-1.95]}/>
  <WallClock at={[0.2,1.95,-2.3]} hour={7.0+0.02*Math.max(0,s-START[7])} r={0.18}/>
  <DiningTable at={[-0.4,0,0.1]} w={1.4} d={0.8} chairs={4}/>
  <Sitter at={[-0.75,CHAIR_SEAT,-0.55]} rotY={0} cloth={TOWN.CLOTH[6]} arm={1}/>
  <Sitter at={[-0.05,CHAIR_SEAT,-0.55]} rotY={0} cloth={TOWN.CLOTH[0]} hairStyle="bob" skirt={TOWN.CLOTH[4]} pants={TOWN.SKIN[0]} arm={1} face="happy"/>
  <Sitter at={[-0.75,CHAIR_SEAT,0.75]} rotY={Math.PI} cloth={TOWN.CLOTH[3]} kid hairStyle="twin" arm={0} face="open"/>
  <Phone at={[-0.62,DINING_TOP,-0.2]} rotY={0.2} screen="#bcd6e8"/>
  <FlowerPot at={[-0.1,DINING_TOP,0.15]} s={0.8}/>
  {s>=START[8]-GAP&&<Hourglass at={[0.12,DINING_TOP,-0.1]} s={0.42} k={Math.min(1,hg*4)%1.0001}/>}
</>;};
export const KitchenShot:React.FC<{s:number}>=({s})=>{
  if(s<START[8]-GAP/2){const k=ramp(s,START[7]-0.2,START[8]);return <><SoftCam pos={mix([1.6,1.7,3.6],[1.0,1.5,2.6],k)} look={mix([-0.4,0.75,-0.6],[-0.4,0.75,-0.4],k)} fov={44}/><KitchenScene s={s}/></>;}
  const k=ramp(s,START[8],TOTAL);return <><SoftCam pos={mix([1.15,1.05,0.55],[0.95,1.0,0.35],k)} look={mix([0.0,0.82,-0.12],[0.05,0.8,-0.12],k)} fov={34}/><KitchenScene s={s}/></>;};

const World:React.FC<{s:number}>=({s})=>{const L=lineAt(s);
  return <>
    {L<=1&&<StreetShot s={s}/>}
    {L===2&&<FlowerShot s={s}/>}
    {(L===5||L===6)&&<StationShot s={s}/>}
    {L>=7&&<KitchenShot s={s}/>}
    {LINT&&<SceneLint s={s} tag={'3D 行'+(L+1)}/>}
  </>;};

// ---------------- 2Dの札・パネル ----------------
export const Tag:React.FC<{kind:'FACT'|'予測'|'試算'|'もしも',children?:any}>=({kind,children})=>{const c={FACT:'#2f8f5b','予測':'#c99a1e','試算':'#7d838c','もしも':'#ffffff'}[kind];
  return <span style={{display:'inline-block',padding:'4px 12px',borderRadius:6,background:c,color:kind==='もしも'?INK:'#fff',fontWeight:800,fontSize:24,border:kind==='もしも'?'2px solid #cfd4d9':'none',marginRight:12}}>{kind}{children}</span>;};
export const Meter:React.FC<{v:string}>=({v})=><div style={{position:'absolute',left:'3%',top:'4%',padding:'10px 18px',borderRadius:8,background:'rgba(255,255,255,0.94)',fontFamily:SANS,fontWeight:800,fontSize:30,color:INK,whiteSpace:'nowrap',boxShadow:'0 2px 8px rgba(0,0,0,0.12)'}}>
  あなたの1秒 ＝ AIの <span style={{color:RED}}>{v}</span></div>;
// 行4：情報の速さの比較パネル（明るい紙色）
export const BitsPanel:React.FC<{s:number}>=({s})=>{const p=pIn(s,3);const a=interpolate(p,[0.55,0.8],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{background:'#f6efe2',fontFamily:SANS,color:INK}}>
    <div style={{position:'absolute',left:'8%',top:'14%'}}><Tag kind="FACT"/><span style={{fontSize:26,fontWeight:700}}>Zheng & Meister「The unbearable slowness of being」『Neuron』2024年12月</span></div>
    <div style={{position:'absolute',left:'8%',top:'24%',fontSize:56,fontWeight:900}}>1秒に流れる情報の量</div>
    <div style={{position:'absolute',left:'8%',top:'40%',width:'84%'}}>
      <div style={{fontSize:34,fontWeight:800,marginBottom:10}}>人が考えて動く速さ <span style={{color:RED,fontSize:52}}>約10ビット</span></div>
      <div style={{height:34,width:6,background:RED,borderRadius:3}}/>
      <div style={{fontSize:34,fontWeight:800,margin:'40px 0 10px',opacity:a}}>高画質のYouTube動画 <span style={{fontSize:52}}>約800万ビット</span></div>
      <div style={{height:34,width:`${100*a}%`,background:'#6b8fb0',borderRadius:4}}/>
      <div style={{fontSize:28,fontWeight:700,marginTop:16,opacity:a,color:'#5d6470'}}>同じ1秒で、およそ80万倍の差（出典：同論文の解説記事 Caltech Magazine）</div>
    </div></AbsoluteFill>;};
// 行5：ボストロムの一文（思考実験の札）
export const QuotePanel:React.FC<{s:number}>=({s})=><AbsoluteFill style={{background:'#f2f4f6',fontFamily:SANS,color:INK}}>
  <div style={{position:'absolute',left:'8%',top:'14%'}}><Tag kind="FACT"/><Tag kind="予測">（思考実験）</Tag><span style={{fontSize:26,fontWeight:700}}>ニック・ボストロム（哲学者）『Superintelligence』2014年 p.64</span></div>
  <div style={{position:'absolute',left:'10%',right:'10%',top:'34%',fontSize:60,fontWeight:900,lineHeight:1.45,borderLeft:`10px solid ${RED}`,paddingLeft:40}}>
    脳の<span style={{color:RED}}>100万倍</span>の速さなら、<br/>千年ぶんの知的な仕事を、<br/>働く1日で終えられる</div>
  <div style={{position:'absolute',left:'10%',bottom:'24%',fontSize:26,color:'#5d6470',fontWeight:700}}>※本人の文を日本語にまとめたもの。予測ではなく「もしそうなら」の思考実験</div>
</AbsoluteFill>;
// 行7：予告（3つの倍率）
export const Preview:React.FC<{s:number}>=({s})=>{const p=pIn(s,6);const items=[['1000倍','17分',0.18],['1万倍','2.8時間',0.3],['100万倍','12日',0.42]] as const;
  return <AbsoluteFill style={{fontFamily:SANS,color:INK,justifyContent:'center',alignItems:'center'}}>
    <div style={{display:'flex',gap:48,marginTop:-60}}>{items.map(([a,b,t],i)=>{const o=interpolate(p,[t,t+0.06],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
      return <div key={i} style={{opacity:o,transform:`translateY(${(1-o)*30}px)`,width:380,padding:'30px 0',borderRadius:16,background:'rgba(255,255,255,0.95)',textAlign:'center',boxShadow:'0 6px 20px rgba(0,0,0,0.15)',border:i===2?`5px solid ${RED}`:'5px solid transparent'}}>
        <div style={{fontSize:30,fontWeight:800,color:'#5d6470'}}>{i+1}つ目　{a}</div>
        <div style={{fontSize:26,fontWeight:700,marginTop:10}}>あなたの1秒が</div>
        <div style={{fontSize:72,fontWeight:900,color:i===2?RED:INK}}>{b}</div></div>;})}</div>
    <div style={{position:'absolute',top:'14%',left:'50%',transform:'translateX(-50%)'}}><Tag kind="試算"/><span style={{fontSize:26,fontWeight:700,background:'rgba(255,255,255,0.9)',padding:'4px 10px',borderRadius:6}}>このチャンネルの計算（倍率×1秒）</span></div>
  </AbsoluteFill>;};
// 冒頭の答えの1文（行1）と、行2の数字
export const BigLine:React.FC<{s:number}>=({s})=>{const o=interpolate(s,[0.3,0.7,START[1]-0.3,START[1]],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <div style={{position:'absolute',top:'16%',left:0,right:0,textAlign:'center',opacity:o,fontFamily:SANS,fontWeight:900,fontSize:76,color:'#fff',WebkitTextStroke:'3px #2b2e34',paintOrder:'stroke fill',textShadow:'0 4px 14px rgba(0,0,0,0.35)',lineHeight:1.3}}>
    あなたの「おはよう」は<br/><span style={{color:'#ffd9d6',fontSize:96}}><span style={{color:RED,WebkitTextStroke:'3px #fff'}}>12日</span>かけて</span>言われた言葉</div>;};
export const Line2Cards:React.FC<{s:number}>=({s})=>{const p=pIn(s,1);const c1=interpolate(p,[0.05,0.15],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});const c2=interpolate(p,[0.55,0.65],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  const n=Math.round(interpolate(p,[0.05,0.4],[1,1000000],{extrapolateLeft:'clamp',extrapolateRight:'clamp'}));
  return <>{p<0.5&&<div style={{position:'absolute',top:'18%',left:'50%',transform:'translateX(-50%)',opacity:c1,padding:'16px 36px',borderRadius:14,background:'rgba(255,255,255,0.95)',fontFamily:SANS,fontWeight:900,fontSize:64,color:INK,whiteSpace:'nowrap'}}>
      <Tag kind="試算"/>考える速さ <span style={{color:RED}}>{n.toLocaleString()}倍</span></div>}
    {p>=0.5&&<div style={{position:'absolute',top:'18%',left:'50%',transform:'translateX(-50%)',opacity:c2,padding:'16px 36px',borderRadius:14,background:'rgba(255,255,255,0.95)',fontFamily:SANS,fontWeight:900,fontSize:60,color:INK,whiteSpace:'nowrap'}}>
      ここまで遅く見える相手は、<span style={{color:RED}}>人類史上はじめて</span></div>}</>;};
export const Line9:React.FC<{s:number}>=({s})=>{const o=interpolate(pIn(s,8),[0.35,0.55],[0,1],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <div style={{position:'absolute',top:'16%',right:'6%',opacity:o,padding:'18px 34px',borderRadius:14,background:'rgba(255,255,255,0.96)',fontFamily:SANS,fontWeight:900,fontSize:64,color:INK,boxShadow:'0 6px 20px rgba(0,0,0,0.15)'}}>
    <Tag kind="試算"/>1秒 ＝ <span style={{color:RED,fontSize:84}}>約17分</span><div style={{fontSize:26,fontWeight:700,color:'#5d6470',marginTop:6}}>1000倍の速さで考える頭にとって</div></div>;};
export const Line8Tag:React.FC=()=><div style={{position:'absolute',top:'15%',left:'3%'}}><Tag kind="もしも"/></div>;

// 字幕：文（。）ごとに、文字数の割合で切り替える
const Sub:React.FC<{s:number}>=({s})=>{const L=lineAt(s);const p=pIn(s,L);if(s<START[L]-0.05||s>START[L]+EP20_DUR[L]+0.15)return null;
  const parts=LINES[L].split(/(?<=。)/).filter(x=>x.trim());const tot=parts.reduce((a,b)=>a+b.length,0);let acc=0,cur=parts[0];for(const q of parts){if(p>=acc/tot)cur=q;acc+=q.length;}
  return <div style={{position:'absolute',bottom:'6%',left:'8%',right:'8%',textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:46,lineHeight:1.35,color:'#fff',WebkitTextStroke:'8px #111',paintOrder:'stroke fill'}}>{cur}</div>;};

export const Ep20Proto:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const L=lineAt(s);
  const panel=L===3?<BitsPanel s={s}/>:L===4?<QuotePanel s={s}/>:null;
  const meter=L>=8?'約17分':'12日';
  return <AbsoluteFill style={{background:'#dfe7ee'}}>
    {!panel&&<ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.18}} camera={{fov:44,position:[0,2,8],near:0.05,far:120}}>
      <World s={s}/>
    </ThreeCanvas>}
    {panel}
    {L===6&&<AbsoluteFill style={{background:'rgba(240,242,245,0.55)'}}/>}
    <TextRoot>
      <Meter v={meter}/>
      {L===0&&<BigLine s={s}/>}
      {L===1&&<Line2Cards s={s}/>}
      {L===6&&<Preview s={s}/>}
      {L===7&&<Line8Tag/>}
      {L===8&&<Line9 s={s}/>}
      <Sub s={s}/>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    {EP20_DUR.map((d,i)=><Sequence key={i} from={Math.round(START[i]*FPS)} durationInFrames={Math.ceil((d+0.1)*FPS)}><Audio src={staticFile(`z20/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <Audio src={staticFile('z20/bgm.mp3')} volume={(fr)=>{const t=fr/FPS;return t<30?0.16:t<32?0.16-(t-30)*0.035:0.09;}} endAt={Math.round(TOTAL*FPS)}/>
  </AbsoluteFill>;};
export const RootEp20P=()=><>
  <Composition id="Ep20Proto" component={Ep20Proto} durationInFrames={Math.round(TOTAL*FPS)} fps={FPS} width={1920} height={1080}/>
</>;
