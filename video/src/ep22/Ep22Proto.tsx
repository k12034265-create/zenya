// ep22「100万ドルは誰のもの」冒頭1分の試作（台本v1の1・2・4〜9行。3行は本編の1章へ移した）
// 方針C：題材に合う時間帯の屋外ジオラマを物で埋める3D＋数字・原文・札は2Dで重ねる。
// 舞台：夕方（金色の時間）の大学の広場（1〜7行）→ 夜の図書館の前、ビルより高い紙の塔（8〜9行）。見本は ep22/見本 A1・A2。
// 2段階：既存の部品で組む（人・木・施設・町）→ 目立つ物を精密版に作り直す（PrizeKit：トロフィー・石の台座・紙の塔・舞う紙・金貨の山）。
// 時間はすべて useCurrentFrame から。影は形を決めた Shade。
import React,{useMemo} from 'react';
import {AbsoluteFill,Sequence,Audio,staticFile,useCurrentFrame,Composition,getInputProps} from 'remotion';
import T from './timeline.json';
import {TOWN,Person,Bench,StreetLamp,Bush,Crowd} from '../TownKit';
import {Sitter} from '../LifeKit';
import {Maple,Ginkgo,Cypress} from '../NatureKit';
import {Library,Museum,Church,PoliceBox,CityHall} from '../CivicKit';
import {TimeStage,LampGlow} from '../SkyKit';
import {TownDiorama} from '../TownSetKit';
import {PrizeTrophy,StonePedestal,PaperTower,FlyingSheets,CoinPile} from '../PrizeKit';
import {Ladder} from '../PropKit';
import {PersonCard,PaperCard,KindLine,Sub,DateTag} from '../FactKit';
import {BgmTrack} from '../Bgm';
import {TextRoot} from '../TextFit';
import {HtmlLint} from '../SceneLint';
import {shotAt,Shot,ez,mix,NetBall,paper,SUBC,COL,io,Veil,NAVY,chunks} from '../ep21/Ep21Proto';

export const LINT=!!(getInputProps() as any).lint;
export const FPS=30;
export const EP22P_DUR=Math.ceil(T.total*FPS);
export const LN=T.lines;
const LI=(n:number)=>LN.find(l=>l.n===n)!;
export const S=(n:number)=>Math.round(LI(n).start*FPS);
const L=(n:number)=>LI(n).start;
const sec=(f:number)=>f/FPS;

// ======================= 場面1：夕方の大学の広場（1〜7行） =======================
// 色の組み：空＝青→金の地平／地面＝石畳の生成り・芝の黄緑／主役＝金のトロフィー／差し色＝赤いリボン。木は紅葉と銀杏。
const MATH=[-1.05,0,0.55];   // 数学者（トロフィーへ手をのばす）
const AI0=[1.15,1.35,0.45];   // アカツキ（右から）
const OLD=[2.5,0,2.0];        // 薬の袋を持つお年寄り
export const Plaza:React.FC<{base:number}>=({base})=>{
  const f=useCurrentFrame();const s=sec(f)+base;const F=(t:number)=>(t-base)*FPS;
  const shots:Shot[]=[
    {t:0,cam:[0.55,0.32,2.7],cam2:[0.45,0.3,2.25],look:[0,1.35,0],side:1},                    // 寄り：下から見上げるトロフィー
    {t:4.4,cam:[3.4,4.6,9.2],cam2:[2.8,4.1,8.2],look:[0,0.8,-1],side:1},                      // 遠景：夕方の広場と大学の建物
    {t:L(2),cam:[0,1.45,4.3],cam2:[0,1.4,3.7],look:[0,1.05,0]},                               // 中景：左右から手がのびる
    {t:L(4),cam:[1.6,3.2,6.4],cam2:[1.2,3.0,5.9],look:[0,0.8,0]},                             // 遠景（全画面の報告の後ろ）
    {t:L(5),cam:[-2.5,1.15,3.5],cam2:[-2.2,1.15,3.15],look:[0,1.25,0],side:1},                 // 中景：数学者の肩ごしにトロフィー
    {t:L(6),cam:[0.4,5.2,8.2],cam2:[0.4,6.4,10.6],look:[0,0.5,-9],side:1},                    // 遠景：広場の向こうの町へ
    {t:L(6)+3.6,cam:[3.6,1.2,-7.2],cam2:[2.9,1.2,-7.4],look:[-0.5,0.5,-10.8],side:1},          // 中景：町の通りの車
    {t:L(7),cam:[0,0.95,3.0],cam2:[0,2.6,4.8],look:[0,1.35,0],side:1},                        // 中景→引き：トロフィーから上がる（右に4人の候補）
    {t:L(7)+5.0,cam:[-1.2,1.05,1.3],cam2:[-1.0,1.0,1.1],look:[-3.4,0.55,-2.0],side:1},         // 中景：広場の隅の交番
  ];
  const {cam,look}=shotAt(shots,s);
  // 2行：両側から手をのばし、途中で止まる（数学者は指さし、アカツキは寄ってきて止まる）
  const reach=ez(f,F(L(2)+0.2),F(L(2)+1.6));
  const ai=mix([2.6,1.6,0.9],AI0,ez(f,F(L(2)-0.8),F(L(2)+1.4)));
  const lift=ez(f,F(L(7)+0.3),F(L(7)+3.0));
  const TREES=useMemo(()=>{const a:number[][]=[];for(let i=0;i<16;i++){const ang=i/16*Math.PI*2+0.2;const d=5.2+((i*37)%10)/10*0.9;a.push([Math.cos(ang)*d*1.2,0,Math.sin(ang)*d*0.75-0.6,i]);}
    return a.filter(q=>q[2]<4.2&&!(Math.abs(q[0]+3.4)<1.0&&Math.abs(q[2]+2.0)<1.0));},[]);
  return <TimeStage time="golden" cam={cam} look={look} fov={38} tag="夕方の大学の広場" ground="#9db56b">
    {/* 石畳の広場（丸）と外周の小道 */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]} userData={{lintSkip:true}}><circleGeometry args={[3.4,72]}/><meshStandardMaterial color="#d9cdb4" roughness={0.95}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.010,0]} userData={{lintSkip:true}}><ringGeometry args={[1.0,1.08,72]}/><meshStandardMaterial color="#b9ab90" roughness={0.95}/></mesh>
    {/* 主役：石の台座の上の100万ドルのトロフィー（精密版）。7行で少し持ち上がって光る */}
    {/* トロフィーを前から照らす光（夕日が逆光なので、金が茶色く沈まないように） */}
    <pointLight position={[0.5,1.9,1.7]} intensity={5+3*lift} distance={4.5} decay={1.2} color="#fff1cc"/>
    <pointLight position={[0.3,0.95,1.3]} intensity={3} distance={2.5} decay={1.2} color="#ffe6b0"/>
    <StonePedestal at={[0,0,0]} w={0.62} h={0.62}>
      <group position={[0,0.06*lift,0]}><PrizeTrophy s={1} shade={false}/></group>
    </StonePedestal>
    <CoinPile at={[0.62,0,0.5]} r={0.2} n={34}/>
    <CoinPile at={[-0.55,0,-0.62]} r={0.16} n={24} seed={5}/>
    {/* 数学者（ツイードの上着・眼鏡）：トロフィーを指さして手をのばす */}
    <Person at={MATH} rotY={Math.atan2(-MATH[0],-MATH[2])} s={1.15} cloth="#8a6a4a" pants="#3b3a44" hair={TOWN.HAIR[1]} glasses face={s>L(4)?'flat':'open'} pose={reach>0.05?'point':'none'} blend={reach}/>
    {/* アカツキ（AI）：右から寄ってきて止まる */}
    {s>L(2)-1.0&&<NetBall f={f} p={ai} s={0.26}/>}
    {/* 見物の人たち（後ろの列はトロフィーの方を向く） */}
    <Crowd n={8} cols={4} at={[-0.4,0,-2.4]} rotY={0} s={1.05} seed={7} t={f*0.05}/>
    {/* 家族（親子）と薬の袋のお年寄り */}
    <Person at={[-2.55,0,1.9]} rotY={Math.atan2(2.55,-1.9)} s={1.12} cloth="#5fa8d3" pants="#34425a" hair={TOWN.HAIR[0]} skirt="#3f5f8a" hairStyle="long" face="smile"/>
    <Person at={[-2.15,0,2.15]} rotY={Math.atan2(2.15,-2.15)} s={1.12} kid cloth="#f2c14e" hair={TOWN.HAIR[2]} face="happy"/>
    <Person at={OLD} rotY={Math.atan2(-OLD[0],-OLD[2])} s={1.12} old bag cloth="#7f8fa6" face="flat"/>
    {/* 外周の小道を同じ向き（左回り）に歩く学生。向きは円の接線 */}
    {[0,1,2,3].map(i=>{const th=f*0.004+base*0.12+i*Math.PI*2/4+0.4;const R=4.0;const x=Math.cos(th)*R,z=Math.sin(th)*R*0.75-0.3;const dx=-Math.sin(th)*R,dz=Math.cos(th)*R*0.75;
      return <Person key={i} at={[x,0,z]} rotY={Math.atan2(dx,dz)} s={1.1} walk={f*0.2+i} cloth={['#e0604f','#6fbf8a','#8c6bc7','#5fa8d3'][i]} hair={TOWN.HAIR[(i+1)%4]} skin={TOWN.SKIN[i%3]} face="smile" bag={i===1}/>;})}
    <Bench at={[2.9,0,-0.9]} rotY={-Math.PI/2}/>
    {/* 広場の隅の交番（たとえの伏線）。正面は広場の方 */}
    <PoliceBox at={[-3.4,0,-2.0]} rotY={0.5} glow={0.4}/>
    {/* 大学の古い建物 */}
    <Museum at={[-3.6,0,-5.6]} rotY={0.25}/>
    <Library at={[3.4,0,-5.4]} rotY={-0.25}/>
    <Church at={[0.2,0,-6.6]}/>
    <CityHall at={[-6.6,0,-5.4]} rotY={0.6} hour={4}/>
    {/* 紅葉と銀杏、糸杉 */}
    {TREES.map((q,i)=><group key={i} position={[q[0],0,q[2]]} rotation={[0.01*Math.sin(f*0.06+i),0,0.015*Math.sin(f*0.05+i*1.7)]}>
      {i%4===0?<Cypress at={[0,0,0]} s={0.9}/>:i%2?<Maple at={[0,0,0]} s={0.95} seed={i}/>:<Ginkgo at={[0,0,0]} s={0.95} seed={i}/>}</group>)}
    {[[-5.4,0,0.9],[5.5,0,0.7],[-1.9,0,-3.6],[2.0,0,-3.6]].map((q,i)=><Bush key={i} at={q} seed={i}/>)}
    {/* 舞う紙（1行：答えの紙が風に舞う） */}
    <FlyingSheets at={[0,1.4,0]} n={14} t={s} spread={1.6} rise={2.2} o={0.9}/>
    {/* 広場の外の町（夕方） */}
    <TownDiorama s={s} time="golden"/>
  </TimeStage>;};

// ======================= 場面2：夜の図書館の前、紙の塔（8〜9行） =======================
// 色の組み：空＝藍／地面＝濡れた石の青灰／主役＝白い紙の塔／差し色＝窓と街灯の橙。
const LAMP2=[[-3.2,0,1.6],[3.6,0,1.8],[-1.4,0,3.4],[1.8,0,3.6]];
export const PaperNight:React.FC<{base:number}>=({base})=>{
  const f=useCurrentFrame();const s=sec(f)+base;const F=(t:number)=>(t-base)*FPS;
  const shots:Shot[]=[
    {t:L(8),cam:[-5.2,2.2,9.0],cam2:[-4.4,2.4,8.0],look:[0.6,2.6,-2]},                      // 遠景：夜の図書館とビルより高い紙の塔
    {t:L(8)+5.6,cam:[-1.4,0.9,3.6],cam2:[-1.2,1.0,3.2],look:[1.6,1.5,-1.4],side:1},          // 中景：塔の足もと（右に7つの扉）
    {t:L(9),cam:[1.2,0.7,3.2],cam2:[1.1,1.0,2.9],look:[2.2,5.5,-1.6],side:1},                 // 下から：塔を見上げる（右に人物）
    {t:L(9)+6.2,cam:[-2.6,6.6,4.6],cam2:[-2.2,7.0,4.0],look:[2.2,5.8,-1.6],side:1},           // 高い所：塔のてっぺんのアカツキ（右にメモ）
  ];
  const {cam,look}=shotAt(shots,s);
  const grow=0.55+0.45*ez(f,F(L(8)+0.5),F(L(9)+4));
  const top=6.4*grow;
  const lights=[...LAMP2.map(q=>[q[0]+0.26*(q[0]<0?1:-1),1.6,q[2],1,2.6,4.2]),[0,1.4,-2.2,1,3.0,4.5]];
  return <TimeStage time="night" cam={cam} look={look} fov={40} tag="夜の図書館と紙の塔" ground="#33404f" lights={lights}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0.6]} userData={{lintSkip:true}}><planeGeometry args={[12,6]}/><meshStandardMaterial color="#56627a" roughness={0.55} metalness={0.15}/></mesh>
    {/* 図書館（既存の部品を2倍）と、その横の紙の塔（精密の新部品） */}
    <group scale={2}><Library at={[-0.8,0,-1.6]} glow={1}/></group>
    <PaperTower at={[2.2,0,-1.6]} h={6.4} w={1.7} grow={grow} ledges={[0.3,0.62]}/>
    <Ladder at={[2.2,0,-0.75]} n={10} lean={0.18}/>
    {/* てっぺんのアカツキと、舞い上がる紙 */}
    <NetBall f={f} p={[2.2,top+0.55,-1.6]} s={0.36}/>
    <FlyingSheets at={[2.2,top-0.6,-1.6]} n={26} t={s} spread={1.4} rise={2.6}/>
    {/* 見上げる人たち・階段で読む人 */}
    <Person at={[0.6,0,1.2]} rotY={Math.atan2(1.6,-2.8)} s={1.15} cloth="#3f6fb5" pants="#2b3242" hair={TOWN.HAIR[0]} face="surprised" glasses/>
    <Person at={[1.3,0,1.75]} rotY={Math.atan2(0.9,-3.3)} s={1.12} cloth="#c76b5a" skirt="#3b3a52" hairStyle="long" hair={TOWN.HAIR[1]} face="open" pose="phone" blend={1}/>
    <Person at={[3.6,0,0.9]} rotY={Math.atan2(-1.4,-2.5)} s={1.12} cloth="#6fbf8a" hair={TOWN.HAIR[2]} face="flat" pose="think" blend={1}/>
    <Sitter at={[-2.2,0.255,1.2]} rotY={0.3} s={1.1} cloth="#8c6bc7" pants="#2b3242" hair={TOWN.HAIR[3]} seatPose="book" face="flat"/>
    <Bench at={[-2.2,0,1.2]} rotY={0.3}/>
    {LAMP2.map((q,i)=><group key={i}><StreetLamp at={q} rotY={q[0]<0?0:Math.PI} on/><LampGlow at={[q[0]+0.26*(q[0]<0?1:-1),0,q[2]]} h={1.57}/></group>)}
    {[[-5.0,0,-2.6],[5.4,0,-2.2],[-5.6,0,0.6],[5.8,0,1.0]].map((q,i)=><Maple key={i} at={q} s={1.0} seed={i+3}/>)}
    <TownDiorama s={s} time="night"/>
  </TimeStage>;};

// ======================= 2Dの札 =======================
// 1行目：答えの1文（右の列）
const Hook:React.FC<{t:number}>=({t})=>{const a=io(t-4,12),b=io(t-150,12);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:170,opacity:a,transform:`translateX(${(1-a)*24}px)`}}>
    <div style={{...paper({padding:'24px 40px'})}}>
      <div style={{fontSize:36,fontWeight:900,color:SUBC}}>167年の難問が解けて3週間</div>
      <div style={{fontSize:118,fontWeight:900,lineHeight:1.05,marginTop:10,color:'#b8862e'}}>100万ドル</div>
      <div style={{fontSize:56,fontWeight:900,marginTop:12,opacity:b}}>受け取った人：<span style={{color:'#d9604f'}}>0人</span></div>
    </div></div>;};

// 2行目：ふたり組（右の列）
const Duo:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:COL.left+30,width:620,top:230,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'22px 34px',textAlign:'center'})}}>
    <div style={{fontSize:28,fontWeight:800,color:SUBC}}>解いたのは</div>
    <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:26,marginTop:8}}>
      <div style={{fontSize:66,fontWeight:900}}>人間</div><div style={{fontSize:56,fontWeight:900,color:'#d9604f'}}>＋</div><div style={{fontSize:66,fontWeight:900,color:'#3a6fc0'}}>AI</div></div>
  </div>;};

// 5行目：所長の言葉（右の列）
const Quote:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:190,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'26px 36px'})}}>
    <div style={{fontSize:24,fontWeight:800,color:SUBC}}>クレイ数学研究所 所長（BBCの取材に）</div>
    <div style={{fontSize:30,fontWeight:700,color:'#5a6378',fontStyle:'italic',marginTop:12,lineHeight:1.35}}>“drawn up in a pre-AI era”<br/>“We haven't decided”</div>
    <div style={{fontSize:50,fontWeight:900,lineHeight:1.3,marginTop:14}}>規則は<span style={{color:'#d9604f'}}>AI以前</span>に作られた。<br/>まだ決めていない</div>
  </div>;};

// 6行目：同じ問題が来る所（右の列に2枚）
const Bubbles:React.FC<{t:number}>=({t})=>{const A=[{y:210,at:20,h:'10年後に飲む薬',s:'見つけたのはAI。名前は誰？'},{y:430,at:70,h:'乗る車の部品',s:'設計したのはAI。特許は誰？'}];
  return <>{A.map((b,i)=>{const a=io(t-b.at,10);return <div key={i} style={{position:'absolute',left:COL.left+40,width:580,top:b.y,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'20px 30px'})}}>
    <div style={{fontSize:48,fontWeight:900}}>{b.h}</div><div style={{fontSize:28,fontWeight:700,color:SUBC,marginTop:6}}>{b.s}</div></div>;})}</>;};

// 定点：持ち主の候補（4枚＋受け取った人の数）。big 1＝右の列に大きく、0＝右上の角
export const CANDS=['人間','AI','会社','？？？'];
const Owners:React.FC<{t:number,big:number,lit:number}>=({t,big,lit})=>{const a=io(t,12);const sc=0.42+0.58*big;
  const x=1920-30-560*0.42+(COL.left+60-(1920-30-560*0.42))*big;const y=22+(200-22)*big;
  return <div style={{position:'absolute',left:x,top:y,transform:`scale(${sc})`,transformOrigin:'left top',opacity:a}}>
    <div style={{...paper({padding:'16px 18px 18px',width:560})}}>
      <div style={{fontSize:30,fontWeight:900,marginBottom:10}}>100万ドルの持ち主の候補</div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10}}>
        {CANDS.map((c,i)=>{const on=i===lit;const ai=io(t-12-i*10,8);return <div key={i} style={{height:92,borderRadius:12,display:'flex',alignItems:'center',justifyContent:'center',fontSize:46,fontWeight:900,
          background:on?'rgba(255,209,102,.85)':'rgba(255,255,255,.7)',border:`2px solid ${i===3?'#d9604f':'rgba(20,40,75,.25)'}`,color:i===3?'#d9604f':NAVY,opacity:ai,transform:`scale(${0.9+0.1*ai})`}}>{c}</div>;})}
      </div>
      <div style={{fontSize:32,fontWeight:900,marginTop:12,textAlign:'center'}}>受け取った人：<span style={{color:'#d9604f'}}>0人</span></div>
    </div></div>;};

// 8行目：7つの扉（懸賞つきの7問。開いたのは1つ）
const DOORS=[['リーマン予想',0],['P対NP問題',0],['ナビエ–ストークス方程式',0],['ヤン–ミルズ理論',0],['ホッジ予想',0],['BSD予想',0],['ポアンカレ予想',1]] as const;
const Doors:React.FC<{t:number}>=({t})=>{const a=io(t,10);
  return <div style={{position:'absolute',left:COL.left,width:COL.width,top:200,opacity:a,transform:`translateX(${(1-a)*24}px)`,...paper({padding:'22px 28px'})}}>
    <div style={{fontSize:30,fontWeight:900}}>100万ドルの懸賞つき「7つの問題」（2000年）</div>
    <div style={{display:'flex',flexDirection:'column',gap:7,marginTop:12}}>
      {DOORS.map(([nm,open],i)=>{const hi=i===0&&t>60;const b=io(t-8-i*5,8);return <div key={i} style={{display:'flex',alignItems:'center',gap:14,height:52,opacity:b}}>
        <div style={{width:34,height:46,borderRadius:'6px 6px 2px 2px',background:open?'#f3e2b8':hi?'#e2b347':'#8a6a4a',border:'2px solid #5a4330',boxShadow:hi?'0 0 14px rgba(226,179,71,.9)':undefined}}/>
        <div style={{fontSize:32,fontWeight:hi?900:800,color:hi?'#b8862e':NAVY}}>{nm}</div>
        {open?<div style={{fontSize:22,fontWeight:800,color:'#2f7d5b'}}>解決（2003年、賞は辞退）</div>:i===0?<div style={{fontSize:22,fontWeight:800,color:'#d9604f',opacity:io(t-60,8)}}>1859年の予想</div>:null}
      </div>;})}
    </div></div>;};

// 字幕
const subAt=(f:number)=>{const s=f/FPS;for(const l of LN){if(s>=l.start-0.05&&s<l.start+l.dur+0.1){const cs=chunks(l.text);const tot=cs.reduce((a,c)=>a+c.length,0);let t=l.start;for(const c of cs){const d=l.dur*c.length/tot;if(s<t+d)return c;t+=d;}return cs[cs.length-1];}}return '';};
const lineAt=(f:number)=>{let n=0;LN.forEach(l=>{if(f>=Math.round(l.start*FPS)-3)n=l.n;});return n;};
const SRC1='クレイ数学研究所・各社報道（2026年11〜12月）';
const KIND:Record<number,{kind:'fact'|'pred'|'meta',src?:string}|null>={1:{kind:'fact',src:SRC1},2:{kind:'fact',src:'アルポゲのメモ（2026年11月20日）'},4:{kind:'fact',src:'BBC（2026年12月2日）'},5:{kind:'fact',src:'BBC（2026年12月2日）'},6:{kind:'pred'},7:null,
  8:{kind:'fact',src:'クレイ数学研究所「ミレニアム懸賞問題」（2000年）'},9:{kind:'fact',src:'アルポゲのメモ（2026年11月20日、日本語訳）'}};
const DATE:Record<number,[string,string]>={1:['2026.12.11','いま'],2:['2026.11.20','証明のメモ'],4:['2026.12.2','BBCの取材'],5:['2026.12.2','BBCの取材'],6:['2036?','予測'],7:['2026.12.11','いま'],8:['1859','リーマンの論文'],9:['2026.11.20','証明のメモ']};

export const Ep22Proto:React.FC=()=>{const f=useCurrentFrame();const n=lineAt(f);const k=n?KIND[n]:null;const sub=subAt(f);
  const night=S(8);
  // 7行：候補は右の列に大きく出て、8行の前に右上の角へ縮む（定点）
  const big=n===7?1-ez(f,S(8)-22,S(8)-2):0;
  const full=ez(f,S(4)+12,S(4)+24)*(1-ez(f,S(5)-12,S(5)));
  const on=(a:number,b:number)=>ez(f,a,a+12)*(1-ez(f,b-12,b));
  const veil=Math.max(on(S(1)+2,S(2)-2),on(S(2)+4,S(4)),on(S(5),S(6)-2),on(S(6)+10,S(7)-2),big>0?on(S(7),S(8)-10):0,on(S(8)+168,S(9)-2),on(S(9)+20,EP22P_DUR+20));
  const d=n?DATE[n]:DATE[1];
  return <AbsoluteFill style={{background:'#14244f'}}>
    {LN.map(l=><Sequence key={l.n} from={Math.round(l.start*FPS)} durationInFrames={Math.ceil(l.dur*FPS)+6}><Audio src={staticFile(`z22/${String(l.n).padStart(3,'0')}.wav`)}/></Sequence>)}
    <BgmTrack totalFrames={EP22P_DUR}/>
    <AbsoluteFill style={{filter:full>0?`blur(${(full*9).toFixed(2)}px) brightness(${(1+full*0.08).toFixed(3)})`:undefined}}>
      <Sequence from={0} durationInFrames={night} layout="none"><AbsoluteFill><Plaza base={0}/></AbsoluteFill></Sequence>
      <Sequence from={night} layout="none"><AbsoluteFill><PaperNight base={night/FPS}/></AbsoluteFill></Sequence>
    </AbsoluteFill>
    {full>0&&<AbsoluteFill style={{background:`rgba(14,26,58,${(full*0.38).toFixed(3)})`}}/>}
    <Veil a={veil}/>
    <TextRoot>
      {n===1&&<Hook t={f-S(1)}/>}
      {n===2&&<Duo t={f-S(2)-4}/>}
      {n===4&&<div style={{opacity:Math.min(1,full*1.4)}}>
        <PaperCard t={f-S(4)-16} kind="記事" from="BBC（イギリスの放送局）" date="2026年12月2日" title="クレイ数学研究所の所長が取材に答える" authors="所長 マーティン・ブリッドソン（数学者）" gist="AIと組んだ証明に、賞金を払うかは未定" y={230}/></div>}
      {n===5&&<Quote t={f-S(5)-6}/>}
      {n===6&&<Bubbles t={f-S(6)-10}/>}
      {n>=7&&<Owners t={f-S(7)} big={big} lit={-1}/>}
      {n===8&&f>S(8)+170&&<Doors t={f-S(8)-170}/>}
      {n===9&&f<S(9)+186&&<div style={{transform:'translateY(60px)'}}><PersonCard t={f-S(9)-20} name="レヴェント・アルポゲ" role="数学者（AIの会社アンソロピック）" note="リーマン予想の証明をClaudeと発表"/></div>}
      {n===9&&f>=S(9)+186&&<PaperCard t={f-S(9)-186} kind="メモ" from="アルポゲ本人のサイト" date="2026年11月20日" title="「Claudeと一緒に、証明を見つけたと思う」" authors="4ページのメモの1文目（日本語訳）" gist="1,700万行の証明のコードつき" x={COL.left+COL.width/2} w={COL.width} y={250}/>}
      <DateTag date={d[0]} sub={d[1]}/>
      {k&&<KindLine kind={k.kind} src={k.src} t={f-S(n)+3}/>}
      {sub&&<Sub text={sub}/>}
      {LINT&&<HtmlLint s={f/FPS} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};

export const RootEp22P=()=>(<Composition id="Ep22P" component={Ep22Proto} durationInFrames={EP22P_DUR} fps={FPS} width={1920} height={1080}/>);
