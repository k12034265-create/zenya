// ep23 本番 章1〜2（job の 8〜23 行）。冒頭1分（Ep23Town）のあとにつながる。
// 章1＝気象台の丘とその庭（資料棚・計算機の列・チップ・電気メーター・家々）。章2＝夕方の交差点（信号・ガス灯・救急車）。
// 3D の物が台詞を演じる：言葉を言うタイミングで、その物が現れる・動く。大事な数字は物の上の看板（板の紙芝居にしない）。
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Composition,getInputProps} from 'remotion';
import TC from './timeline_c.json';
import {DioStage} from '../dio/DioStage';
import {Hills,Traffic,KCar} from '../dio/Dioramas';
import type {DioCtx} from '../dio/Dioramas';
import {Person,Car,Road,Crosswalk,TrafficLight,Tree,Cloud,StreetLamp,TOWN} from '../TownKit';
import {GlassOffice,SteppedTower,LowOffice,Apartment} from '../CivicKit';
import {Paving,JHouse} from '../dio/StageKit';
import {RackRow} from '../InfraKit';
import {PowerMeter} from '../DKit3';
import {PanelRain,PanelGreen,panelK} from './Panels';
import {Chip} from '../PropKit';
import {WeatherStation,NumPlate,TextSign,RecordShelf,GasLampSignal,CapeMound} from '../RepairKit';
import {KindLine,Sub,DateTag} from '../FactKit';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {ez,mix,io,chunks} from '../ep21/Ep21Proto';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
const OFF=54.6;                                   // 部分の0コマ目＝全体の 54.6 秒（1章の頭の1秒ほど前）
const LN=TC.lines.filter(l=>l.n>=8);
const LI=(n:number)=>LN.find(l=>l.n===n)!;
const lf=(n:number)=>Math.round((LI(n).start-OFF)*FPS);           // n 行目の頭のコマ
export const EP23C_DUR=Math.ceil((TC.total-OFF+1.2)*FPS);
const wordAt=(n:number,word:string)=>{const l=LI(n);const i=l.text.indexOf(word);return Math.round((l.start-OFF+l.dur*Math.max(0,i)/l.text.length)*FPS);};
const CH2=lf(16)-8;                                              // 章2の頭（舞台を切り替える）

// ---------------- 共通：カメラ（同じ舞台の中で、行の変わり目に2秒かけて移る） ----------------
type Shot={cam:number[],cam2:number[],look:number[],fov:number};
const camAt=(f:number,plan:[number,Shot][],end:number)=>{let i=0;while(i+1<plan.length&&f>=plan[i+1][0])i++;
  const [f0,S0]=plan[i];const f1=plan[i+1]?plan[i+1][0]:end;const k=Math.min(1,Math.max(0,(f-f0)/Math.max(1,f1-f0)));
  let cam=mix(S0.cam,S0.cam2,k),look=S0.look,fov=S0.fov;
  if(i>0){const P=plan[i-1][1];const m=ez(f,f0,f0+54);cam=mix(P.cam2,cam,m);look=mix(P.look,look,m);fov=P.fov+(fov-P.fov)*m;}
  return {cam,look,fov};};
const sh=(cam:number[],look:number[],fov=38,dx=-0.35,dz=-0.4):Shot=>({cam,cam2:[cam[0]+dx,cam[1],cam[2]+dz],look,fov});

// ================== 章1：気象台の丘の庭 ==================
// 色の組み：空＝水色→夕立の灰／地面＝芝の緑・丘／主役＝白い気象台と看板の紺／差し色＝赤い丸・黄の冊子
const HILLC=[0,0.0,-1.0];
const SH1=[0,2.3,13]; 
type Y={t:number,weather:'clear'|'rain',s:number,f:number};
const Yard:React.FC<Y>=({t,weather,s,f})=>{
  const glow=weather==='rain'?0.5:0.2;
  const a=(n:number,w:string,len=14)=>ez(f,wordAt(n,w),wordAt(n,w)+len);   // その言葉から現れる 0〜1
  const gone=(n:number)=>1-ez(f,lf(n+1)+30,lf(n+1)+50);
  const fill=ez(f,wordAt(10,'40年')-4,wordAt(10,'全部読んで'));
  return <group>
    {/* 丘と気象台、係の人 */}
    <mesh position={[0,-0.55,-1]} scale={[7,1.1,5]} userData={{allowSink:true}}><sphereGeometry args={[1,40,20]}/><meshStandardMaterial color="#7fa35e" roughness={0.95}/></mesh>
    <group userData={{lintSkip:true}}><WeatherStation at={[0,0.5,-1]} s={1.7} rotY={0.8} t={s}/></group>
    <NumPlate at={[-1.2,0.49,0.8]} rotY={0} s={1.4} num="1"/>
    <Person at={[2.0,0.38,-0.1]} rotY={-0.6} s={1.15} cloth={TOWN.CLOTH[2]} face="smile" pose={f>wordAt(9,'次の日')&&f<wordAt(9,'次の日')+90?'nodYes':'none'} t={s}/>
    {/* 奥の町と山 */}
    {[-9,-5.4,5.4,9].map((x,i)=><Apartment key={i} at={[x,0,-8-(i%2)*0.8]} floors={4+i%3} glow={glow} wall={['#f3e7d6','#e8dccb','#f1ece4','#efe6d8'][i]}/>)}
    {[-7,-3,3,7].map((x,i)=><Tree key={'t'+i} at={[x,0,-5.5]} s={1.3}/>)}
    <Hills c={{f:0,s,time:'day',weather,glow,lamp:false} as DioCtx} z={-24}/>
    {/* 9：答え合わせ（きのうの予報ときょうの空） */}
    <TextSign at={[-2.0,0,3.2]} w={1.5} h={0.8} text={'きのうの予報\n雨'} k={a(9,'予報は')*gone(9)} bg="#2f4f73" size={92}/>
    <TextSign at={[2.0,0,3.2]} w={1.5} h={0.8} text={'きょうの空\n雨'} k={a(9,'次の日')*gone(9)} bg="#3a6b8a" size={92}/>
    <TextSign at={[0,0,3.6]} w={0.9} h={0.9} text="○" k={a(9,'当たりか')*gone(9)} bg="#fbf6ea" fg="#d23a32" size={300} pole={0.5}/>
    {/* 10：40年分の記録 */}
    <RecordShelf at={[-6.4,0,2.4]} rotY={0.45} cols={20} rows={4} fill={fill}/>
    <TextSign at={[-8.0,0,3.4]} rotY={0.45} w={0.9} h={0.45} text="1979" k={a(10,'1979年')*gone(10)} size={170} pole={0.45}/>
    <TextSign at={[-4.8,0,4.2]} rotY={0.45} w={0.9} h={0.45} text="2018" k={a(10,'2018年')*gone(10)} size={170} pole={0.45}/>
    {/* 11：スパコン（数時間）と1枚のチップ（8分） */}
    {a(11,'スーパー')>0.02&&<group position={[5.2,0,1.0]} scale={[1,Math.max(0.001,a(11,'スーパー')),1]}><group userData={{lintSkip:true}}><RackRow n={6} at={[0,0,0]} rotY={-0.3} t={s}/></group></group>}
    <group userData={{lintSkip:true}}><TextSign at={[5.2,1.0,3.0]} rotY={-0.3} w={1.5} h={0.6} text="数時間" k={a(11,'何時間')*gone(11)} pole={0} size={190} bg="#8a2a30"/></group>
    <Chip at={[9.0,0,2.6]} s={3.2} rotY={-0.5}/>
    <group userData={{lintSkip:true}}><TextSign at={[9.0,0,3.6]} rotY={-0.5} w={1.1} h={0.6} text="8分" k={a(11,'8分')*gone(11)} pole={1.15} size={220} bg="#2f7d5b"/></group>
    {/* 12：電気メーター（物理の予報 vs エーアイの予報） */}
    {a(12,'電気')>0.01&&<group scale={Math.max(0.001,a(12,'電気'))}>
      <group userData={{lintSkip:true}}><PowerMeter p={[5.6,0,5.8]} rot={-0.2} s={0.8} text="1000" spin={1} unit="電気"/></group>
      <group userData={{lintSkip:true}}><PowerMeter p={[8.2,0,5.8]} rot={-0.2} s={0.8} text="1" spin={0.03} unit="電気"/></group></group>}
    <TextSign at={[5.6,0,7.2]} rotY={-0.2} w={1.4} h={0.5} text="物理の予報" k={a(12,'電気')*gone(12)} size={100} pole={0.5}/>
    <TextSign at={[8.2,0,7.2]} rotY={-0.2} w={1.4} h={0.5} text="AIの予報" k={a(12,'電気')*gone(12)} size={100} pole={0.5} bg="#2f7d5b"/>
    {/* 13：家ごとの雨の時刻 */}
    {[[-2.6,'9:10'],[0,'9:40'],[2.6,'10:20']].map(([x,tm]:any,i)=><group key={i}>
      <group position={[x,0,6.4]} scale={Math.max(0.001,ez(f,wordAt(13,'予報は')-6,wordAt(13,'予報は')+10))}><JHouse at={[0,0,0]} rotY={Math.PI} roof={['#c8644a','#4d6a8f','#5f8a5a'][i]} wall="#f3e7d6" glow={glow}/></group>
      <group userData={{lintSkip:true}}><TextSign at={[x+1.35,0,7.5]} w={1.2} h={0.6} text={tm+'〜'} pole={1.2} size={120} k={(i===0?1:0)*ez(f,wordAt(13,'何時何分'),wordAt(13,'何時何分')+14)*gone(13)} bg="#2f4f73"/></group>
      {i===0&&ez(f,wordAt(13,'何時何分'),wordAt(13,'何時何分')+14)*gone(13)>0.02&&<group userData={{lintSkip:true}}><Cloud at={[x,2.6,6.4]} s={0.5} seed={i}/>
        {Array.from({length:14},(_,j)=>{const ph=((f*0.045+j*0.37)%1);return <mesh key={j} position={[x-0.45+((j*0.131)%0.9),2.5-ph*1.0,6.4+((j*0.17)%0.5)-0.25]}><boxGeometry args={[0.012,0.16,0.012]}/><meshBasicMaterial color="#cfe6ff" transparent opacity={0.85*(1-ph)}/></mesh>;})}</group>}</group>)}
    {/* 14：まれな大雨はまだ苦手 */}
    {a(14,'まれな')>0.01&&<group position={[-3.4,4.2,-3.0]} scale={0.7+0.5*a(14,'まれな')}><group userData={{lintSkip:true}}><Cloud at={[0,0,0]} s={1.4} seed={3}/></group></group>}
    <TextSign at={[-2.2,0,5.0]} w={1.9} h={0.8} text={'まれな大雨\nまだ苦手'} k={a(14,'まれな')*(1-ez(f,lf(15)-34,lf(15)-12))} bg="#6e1f24" size={100}/>
    {/* 15：修理中の判子（定点の1番） */}
    <TextSign at={[1.2,0,0.8]} w={0.95} h={0.45} text="修理中" k={a(15,'データの多い順',10)} bg="#d23a32" size={130} pole={0.5}/>
  </group>;};

// ================== 章2：夕方の交差点 ==================
const HS=1.35;
const Crossing:React.FC<Y>=({s,f})=>{
  const A=(n:number,w:string,len=14)=>ez(f,wordAt(n,w),wordAt(n,w)+len);
  const g2=(n:number)=>1-ez(f,lf(n+1)+30,lf(n+1)+50);
  // 19：決まった秒数（z側の車は赤で待ち、x側は誰もいないのに青）／20・21：青の長さを直す／22：救急車
  const inFix=f>=lf(19)&&f<lf(20);
  const waveG=(i:number)=>((s*1.3-i*0.9)%6+6)%6<3.2;
  const amb=14-ez(f,lf(22),lf(22)+Math.round(LI(22).dur*FPS))*28;      // 救急車の x
  const ambOn=f>=lf(22)-10&&f<lf(23)+10;
  const stX=(i:number,x:number)=>f>=lf(22)?(f<lf(23)+20?0:2):f>=lf(21)?(waveG(i)?0:2):inFix?0:(f>=lf(20)?1:0);
  const XS=[-9,-6,-3,3,6,9];
  return <group>
    <group userData={{lintSkip:true}}><Road at={[0,0,0]} len={44} w={1.8} walk={0.5}/></group>
    <group userData={{lintSkip:true}}><Road at={[0,0,0]} len={34} w={1.8} walk={0.5} rotY={Math.PI/2}/></group>
    <group position={[0,0.012,0]} userData={{lintSkip:true}}>{[[-1.55,0,Math.PI/2],[1.55,0,Math.PI/2],[0,-1.55,0],[0,1.55,0]].map((q,i)=><Crosswalk key={i} at={[q[0],0,q[1]]} rotY={q[2]} w={1.7} n={7}/>)}</group>
    {/* 四つ角：オフィスと店 */}
    <GlassOffice at={[-4.2,0,-4.4]} w={1.8} d={1.5} h={4.6} glow={0.5}/>
    <SteppedTower at={[4.4,0,-4.6]} h={5.4} glow={0.5}/>
    <GlassOffice at={[-9.5,0,-4.6]} w={1.5} d={1.3} h={3.6} glow={0.5}/>
    <GlassOffice at={[9.8,0,-4.6]} w={1.5} d={1.3} h={4.0} glow={0.5}/>
    {[-7.2,-2.2,2.4,7.4].map((x,i)=><StreetLamp key={i} at={[x,0,-1.45]} on/>)}
    {/* 信号：四つ角＋通りに並ぶ信号（町じゅうで1つの頭） */}
    {[[-1.3,1.3],[1.3,1.3]].map((q,i)=><TrafficLight key={'c'+i} at={[q[0],0,q[1]]} rotY={0} state={stX(i,q[0])} h={1.4}/>)}
    {XS.map((x,i)=><TrafficLight key={'r'+i} at={[x,0,-1.45]} rotY={Math.PI} state={stX(i+2,x)} h={1.4}/>)}
    {/* 17〜18：クイズの3枚＋ガス灯の信号 */}
    {/* 17：クイズの選択肢はテロップ（画面側）で出す */}
    {f>=lf(17)&&<GasLampSignal at={[-3.1,0,2.6]} flash={ez(f,wordAt(18,'爆発'),wordAt(18,'爆発')+8)*(1-ez(f,wordAt(18,'爆発')+8,wordAt(18,'爆発')+40))} arm={f<lf(18)?0.0:0.7}/>}
    {f>=lf(17)&&<Person at={[-3.9,0,2.6]} rotY={0.8} s={1.15} cloth="#2f3a5a" face="open" pose={f>=wordAt(18,'爆発')&&f<wordAt(18,'爆発')+60?'coverFace':'stop'} hair={TOWN.HAIR[0]}/>}
    {/* 19：誰もいない向きが青、車の列が赤で待つ */}
    {[3.1,4.4,5.7].map((z,i)=><Car key={i} at={[0.45,0,z]} rotY={-Math.PI/2} color={TOWN.CAR[i+1]} dist={0}/>)}
    {/* 20：青の長さを交差点ごとに */}
        {[['青 24秒',-1.9,3.5],['青 41秒',4.2,0.6],['青 33秒',-2.9,-3.0],['青 52秒',2.9,-3.0]].map(([tx,x,z]:any,i)=><TextSign key={i} at={[x,0,z]} w={1.3} h={0.55} text={tx} pole={1.5} k={ez(f,wordAt(20,'青の長さ')+i*14,wordAt(20,'青の長さ')+i*14+12)*g2(21)} bg="#2f7d5b" size={110} glow={0.85}/>)}
    {/* 22：救急車が止まらず走る（前＝進む向き） */}
    {ambOn&&<KCar name="ambulance" at={[amb,0,0.45]} rotY={Math.PI} w={0.95}/>}
    <Traffic s={s} z={0} dir={-1} n={2} L={40} v={1.0} seed={4}/>
    {/* 23：赤信号で待つ人 */}
    <Person at={[-1.8,0,1.5]} rotY={Math.PI} s={1.15} cloth={TOWN.CLOTH[4]} face="flat" pose="phone"/>
    <Person at={[-2.2,0,1.5]} rotY={Math.PI} s={1.15} cloth={TOWN.CLOTH[1]} face="smile" hairStyle="bob" hair={TOWN.HAIR[1]}/>
    <TextSign at={[-0.9,0,-0.6]} w={2.4} h={1.08} text={'赤信号の待ち時間\n人生で数日分 減る'} k={A(23,'待つ時間')} bg="#1d3557" size={78} glow={0.9}/>
    <Hills c={{f:0,s,time:'evening',weather:'clear',glow:0.5,lamp:true} as DioCtx} z={-30}/>
  </group>;};

// ================== 組み立て ==================
const SHOT1:[number,Shot][]=[
  [0,sh([3.2,3.2,14.5],[0,1.5,-0.5],40)],
  [lf(9)-40,sh([1.0,2.0,9.6],[0,1.1,3.0],36)],
  [lf(10)-48,sh([-2.2,2.0,9.0],[-6.0,1.0,2.6],38)],
  [lf(11)-50,sh([5.6,2.2,11.5],[6.6,0.9,1.8],44)],
  [lf(12)-48,sh([7.2,1.7,11.0],[6.9,1.1,5.8],36)],
  [lf(13)-48,sh([0.2,2.2,12.5],[0,1.2,6.2],38)],
  [lf(14)-48,sh([0.0,2.6,12.5],[0,2.4,-1.0],40)],
  [lf(15)-40,sh([1.8,2.4,9.8],[0.5,1.0,0.6],36)]];
const SHOT2:[number,Shot][]=[
  [CH2,sh([6.5,3.0,9.5],[0,1.0,0],42)],
  [lf(17)-40,sh([4.8,1.8,8.5],[4.4,0.9,3.2],40)],
  [wordAt(18,'ガス灯')-24,sh([0.8,1.6,6.6],[-3.4,1.0,2.6],36)],
  [lf(19)-40,sh([5.0,2.2,8.0],[0.4,0.6,3.2],40)],
  [lf(20)-40,sh([7.0,3.4,9.5],[0,1.6,0],44)],
  [lf(21)-40,sh([5.5,2.6,8.5],[0,1.1,-1.4],46)],
  [lf(22)-40,sh([-4.5,2.2,6.5],[3.0,0.7,0],50,0.2,0)],
  [lf(23)-40,sh([1.4,1.7,6.2],[-2.0,1.0,1.5],34)]];

const KIND:Record<number,{kind:'fact'|'pred',src?:string}|null>={
  10:{kind:'fact',src:'GenCast 論文（学習は1979〜2018年の気象再解析 ERA5）'},11:{kind:'fact',src:'グーグル・ディープマインド GenCast（チップ1枚で約8分）'},
  12:{kind:'fact',src:'ECMWF AIFS（10倍以上速く、電力は約1,000分の1）'},13:{kind:'pred'},
  14:{kind:'fact',src:'npj Climate and Atmospheric Science（2026年12月）'},15:{kind:'pred'},
  17:{kind:'fact',src:'交通信号の歴史（1868年12月、ロンドン）'},18:{kind:'fact',src:'交通信号の歴史（1869年1月）'},19:{kind:'fact',src:'Google Project Green Light（2025年5月）'},
  20:{kind:'fact',src:'Google Project Green Light（2025年5月時点）'},21:{kind:'pred'},22:{kind:'pred'},23:{kind:'pred'}};
const DATE:Record<number,[string,string]>={10:['1979〜2018','記録'],11:['2024.12','GenCast'],12:['2025','正式運用'],13:['これから','予測'],14:['2026.12','研究'],15:['これから','予測'],17:['1868','ロンドン'],18:['1869.1','翌年'],19:['2026.12.11','いま'],20:['2025.5','18都市'],21:['これから','予測'],22:['これから','予測'],23:['これから','予測']};
const subAt=(f:number)=>{const s=f/FPS+OFF;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text.replace(/エーアイ/g,'AI'));const tot=cs.reduce((a:number,c:string)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d)return c;t+=d;}return cs[cs.length-1];}}return '';};
const lineAt=(f:number)=>{let n=8;LN.forEach(l=>{if(f>=lf(l.n)-3)n=l.n;});return n;};

export const Ep23Ch12:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const s=f/FPS+3;const k=KIND[n]||null;const sub=subAt(f);
  const ch2=f>=CH2-6;const mixK=ez(f,CH2-6,CH2+12);
  // 章1の天気：14行の「まれな大雨」から夕立（雨の舞台へ重ねて切り替える）
  const rainK=ez(f,wordAt(14,'まれな'),wordAt(14,'まれな')+40)*(1-ez(f,lf(15)+30,lf(15)+80));
  const P14:[number,number]=[lf(14)+24,lf(15)-6],P20:[number,number]=[lf(20)+24,lf(21)-6];
  const pr=panelK(f,P14[0],P14[1]),pg=panelK(f,P20[0],P20[1]);
  const cam1=camAt(f,SHOT1,CH2),cam2=camAt(f,SHOT2,EP23C_DUR);
  const d=DATE[n]||['2026.12.11','いま'];
  return <AbsoluteFill style={{background:'#8da3b8'}}>
    {mixK<1&&<AbsoluteFill><DioStage time="day" weather="clear" {...cam1} tag="気象台の丘 晴れ" ground="#9bbf7e" lights={[]}><Yard t={f} weather="clear" s={s} f={f}/></DioStage></AbsoluteFill>}
    {mixK<1&&rainK>0&&<AbsoluteFill style={{opacity:rainK}}><DioStage time="day" weather="rain" {...cam1} tag="気象台の丘 雨" ground="#9bbf7e" lights={[]}><Yard t={f} weather="rain" s={s} f={f}/></DioStage></AbsoluteFill>}
    {ch2&&<AbsoluteFill style={{opacity:mixK}}><DioStage time="evening" weather="clear" {...cam2} tag="夕方の交差点" ground="#8f9a86" lights={[]}><Crossing t={f} weather="clear" s={s} f={f}/></DioStage></AbsoluteFill>}
    {pr>0.001&&<PanelRain k={pr} t={f-P14[0]} b0={Math.max(40,wordAt(14,'まれな')-P14[0]-6)}/>}
    {pg>0.001&&<PanelGreen k={pg} t={f-P20[0]} c0={Math.max(6,wordAt(20,'18都市')-P20[0]-8)} s0={Math.max(40,wordAt(20,'3割')-P20[0]-8)}/>}
    {f>=lf(17)-2&&f<=lf(19)+14&&<AbsoluteFill style={{opacity:1-ez(f,lf(19)-6,lf(19)+14),pointerEvents:'none'}}>
      <div style={{position:'absolute',top:150,left:0,right:0,display:'flex',justifyContent:'center',gap:36}}>
        {[['①','馬がこわがって撤去','いち'],['②','爆発した','に、爆'],['③','警官が寝坊した','さん']].map(([no,tx,w]:any,i)=>{const kk=ez(f,wordAt(17,w),wordAt(17,w)+14);const hot=i===1&&f>=lf(18);return <div key={i} style={{opacity:kk,transform:`translateY(${(1-kk)*24}px)`,background:hot?'#d23a32':'rgba(29,53,87,0.94)',color:'#fff6e8',borderRadius:18,padding:'18px 30px',minWidth:430,textAlign:'center',fontFamily:'"Noto Sans JP",sans-serif',fontWeight:900,boxShadow:'0 8px 24px rgba(0,0,0,.3)'}}><div style={{fontSize:64,lineHeight:1}}>{no}</div><div style={{fontSize:44,marginTop:8}}>{tx}</div></div>;})}
      </div>
    </AbsoluteFill>}
    <TextRoot>
      <DateTag date={d[0]} sub={d[1]}/>
      {k&&pr+pg<0.5&&<KindLine kind={k.kind} src={k.src} t={f-lf(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};
export const RootEp23C=()=>(<Composition id="Ep23C" component={Ep23Ch12} durationInFrames={EP23C_DUR} fps={FPS} width={1920} height={1080}/>);
