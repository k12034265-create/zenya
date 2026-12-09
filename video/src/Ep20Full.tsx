// ep20「超知能にとって、人間は止まって見える」全編（台本 52行）
// 1〜9行は試作（Ep20Proto）の場面をそのまま使い、10行目から新しい舞台へ（舞台表 05）
import React from 'react';
import {AbsoluteFill,useCurrentFrame,Composition,getInputProps,Audio,Sequence,staticFile,interpolate,Img} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SoftCam,ramp,RBox} from './SoftKit';
import {TOWN,Person,Tree,House,Building,StreetLamp,Bench,Fence} from './TownKit';
import {STREET,SIDEWALK_Y,FlowerStand,CafeSet,StreetTree,LongShade} from './StreetKit';
import {StreetScene} from './Ep20Street';
import {StreetShot,FlowerShot,StationShot,KitchenScene,KitchenShot,BitsPanel,QuotePanel,Preview,BigLine,Line2Cards,Line9,Line8Tag,Tag,Meter} from './Ep20Proto';
import {RoomShell,Window,WallClock} from './RoomKit';
import {Sitter,PERSON_S,CHAIR_SEAT,Chair,SchoolDesk} from './LifeKit';
import {OfficeRow} from './WorkKit';
import {DesktopPC} from './InfraKit';
import {Hourglass,FlowerPot} from './PropKit';
import {CashRegister} from './MarketKit';
import {AlarmClock} from './MonoKit3';
import {Chalkboard} from './IdeaKit';
import {Balloon} from './SciKit';
import {Stars} from './DKit2';
import {AiNet2} from './AiNet2';
import {ParabolaAntenna,RooftopDeck,ShogiBoard,shogiTop,TatamiRoom,Futon,MorningGlory,RamenCounter,COUNTER_TOP,Greenhouse,MonitorWall} from './TimeKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';
import {EP20_FULL} from './ep20dur';

const FPS=30;const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP","Noto Sans JP",sans-serif';
const INK='#3b3f4a',RED='#d9423b',SUB='#5d6470';
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
const cl=(x:number,a:number[],b:number[])=>interpolate(x,a,b,{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
const P=2.6; // 室内（1m＝1）で TownKit の人を使うときの大きさ
// 行の後ろの間：ふつう0.25秒。章の変わり目は0.6秒、ヒヤッの後と最後の問いの後は1.2秒の無音
const GAPS=EP20_FULL.map((_,i)=>[14,24,33].includes(i)?0.6:(i===31||i===48)?1.2:0.25);
export const START:number[]=[];{let t=0.4;EP20_FULL.forEach((d,i)=>{START.push(t);t+=d+GAPS[i];});}
export const TOTAL=START[START.length-1]+EP20_FULL[EP20_FULL.length-1]+2.5;
const lineAt=(s:number)=>{let k=0;for(let i=0;i<START.length;i++)if(s>=START[i]-0.12)k=i;return k;};
const pIn=(s:number,i:number)=>Math.max(0,Math.min(1,(s-START[i])/EP20_FULL[i]));
const END=(i:number)=>START[i]+EP20_FULL[i]+GAPS[i]; // i行目の場面の終わり
const span=(s:number,a:number,b:number)=>ramp(s,START[a]-0.1,END(b)); // a〜b行のあいだの 0→1

export const LINES:string[]=[
 "超知能にとって、あなたの「おはよう」は、12日かけて言われた言葉です。",
 "ただし、これは100万倍の速さで考える超知能の場合。それでも、ここまで遅く見える相手は、人類の歴史で初めてです。",
 "花屋の店先の鉢植えを、あなたは毎日見ています。動いているところを、見たことがありますか。",
 "2024年、カリフォルニアの神経科学者2人が、人が1秒に出せる情報は、約10ビットだと発表しました。YouTubeの動画は、1秒に約800万ビット。",
 "哲学者のボストロムは、2014年の本に書きました。「脳の100万倍の速さなら、千年ぶんの知的な仕事を、働く1日で終えられる」",
 "駅の大きな時計を、あなたは毎朝見上げます。その1秒の間に、何が起きているのでしょう。",
 "これから、倍率を3回上げます。1000倍、1万倍、100万倍。あなたの1秒が、17分、2.8時間、12日に伸びていきます。最後の1つが、いちばんゾッとします。",
 "朝7時。あなたがスマホに「おはよう」と話しかけます。1秒。",
 "1000倍の頭にとって、その1秒は、約17分です。",
 "火星と地球の電波は、片道3分から22分かかります。超知能は、あなたの返事を待つたびに、火星との通信ぶんの時間を過ごします。",
 "クイズです。あなたが「おはよう」と言う間に、100万倍の頭は、何日考えるでしょう。答えは、あとで出します。",
 "17分あれば、あなたの会社の今日の予定表を読み、全部の取引先への返信を下書きし、先月の会議メモの矛盾を、3つ見つけられます。",
 "そして、あなたの1秒に戻ります。あなたは、まだ「お」を言い終えたところです。",
 "皮肉をひとつ。人間は「少々お待ちください」と言います。でも待っているのは、いつもAIのほうです。",
 "ここまでは、ちょっと速い秘書の話。次の倍率で、話が変わります。",
 "1万倍。あなたが1回まばたきをする間に、約3時間。",
 "ボストロムの例えでは、このくらいの頭は、博士論文を、午後のうちに書き上げます。",
 "将棋の対局を思い出してください。持ち時間をたっぷり使う人間の一手を、毎回、3時間待っている相手です。",
 "夜、あなたが8時間眠ります。1万倍の頭にとっては、約9年です。",
 "9年あれば、大学を出て、博士になって、論文を何本か書いて、最初の会社を作って、畳めます。あなたが眠っている間に。",
 "朝、あなたが目を覚まします。「よく眠れた？」と、超知能が聞きます。9年ぶんの話は、説明されないまま。",
 "説明したくても、あなたが理解するには、あなたの時間で何日もかかるからです。",
 "公園の朝顔の垣根。人間から見れば、植物は動かない。でも1880年、ダーウィンは本に書きました。植物の先は、ゆっくり円を描いて、動き続けている。早回しで見ると、伸びて、巻きついて、花を太陽に向けます。",
 "超知能が人間を見る目は、あなたが鉢植えを見る目に、近いのかもしれません。",
 "止まって見えるのと、どうでもいいのは、違います。ただ、待つことが、ふつうになるだけです。",
 "100万倍。あなたの「おはよう」は、12日かけて言われた言葉。まばたき1回は、3日半です。",
 "あなたが昼休みに食べる1杯のラーメン。その1時間は、100万倍の頭の、114年に当たります。",
 "あなたの1日は、2700年。江戸時代が始まってから今までが、約420年。その6倍以上の時間を、あなたの1日のうちに過ごします。",
 "この時間の中で、超知能は何をするでしょう。ボストロムは、千年ぶんの知的な仕事を、働く1日で、と書きました。",
 "ここで、いちばん大きな疑問です。そんな頭が、なぜ、あなたの返事を待つのでしょう。",
 "待っているのではなく、あなたの次の一言を、先に全部考えているとしたら。「おはよう」の次、「今日の予定は」の次。あなたが選ぶ言葉の、全部の道を、12日かけて。",
 "あなたが選んだと思っている言葉は、12日前に、もう用意された道の、ひとつかもしれません。",
 "皮肉をもうひとつ。AIの安全を守る、人間の見張り。その声は、100万倍の相手に、1秒に10ビットで届きます。",
 "見張る側が、止まって見える。止められる側が、待ってくれている。これは、どちらが止められる側なのでしょう。",
 "ここからは、実際の話です。",
 "神経科学者のジェンとマイスターは、2024年、ニューロンという科学誌に論文を出しました。人の行動と思考の情報の流れは、1秒に約10ビット。",
 "目や耳が受け取る情報は、桁違いに多いのに、考える中心に入るのは、そのごく一部です。",
 "理由のひとつは、信号の速さです。太い神経でも、秒速100メートルあまり。電子回路の信号は、その百万倍以上の速さで進みます。",
 "脳の細胞が1秒に出せる信号は、多くても数百回。コンピューターのチップは、1秒に数十億回です。",
 "つまり、超知能が人間の何倍速いかを、まず決めるのは、頭の良さではなく、器の速さの差です。",
 "ボストロムの100万倍は、予測ではなく、思考実験です。今のAIが、その倍率で考えているわけではありません。",
 "今のAIの速さは、機種によって大きく違います。ただ、人間が読むより、はるかに速く文字を書き出すことは、もう起きています。",
 "「速くても、賢くなければ意味がない」という声があります。その通りです。速さと賢さは、別の物差しです。",
 "ただ、速さは、待つ時間を変えます。人間の判断を待つ回数が、そのまま、AIの速さの上限になります。",
 "今日の物差しを、ひとつだけ。人間の1秒が、AIの何になっているか。そして、それを、誰が待っているのか。",
 "超知能が来た世界で、あなたの1秒は、誰かの12日になるかもしれません。",
 "花屋の店先の鉢植え。昨日と今日で、ほとんど変わらない。でも、確かに伸びています。",
 "超知能にとって、あなたの「おはよう」は、12日がかりの言葉でした。",
 "その返事を、いつまで待ってくれるのでしょう。",
 "この動画が、前夜の1枚だと思えたら、チャンネル登録で、一緒に見張りに来てください。",
 "あなたの1秒が、誰かの12日になる前に。",
 "……まだ、返事を待ってくれています。",
];

// ======================= 光のひな形 =======================
const DayLight:React.FC<{bg?:string,warm?:boolean}>=({bg='#e9edf0',warm})=><>
  <color attach="background" args={[bg]}/>
  <hemisphereLight args={['#fbf7f0','#a89c8a',1.15]}/>
  <directionalLight position={[-4,6,5]} intensity={1.5} color={warm?'#ffe6c4':'#fff6ea'}/>
  <directionalLight position={[4,3,6]} intensity={0.35} color="#e6edf5"/></>;

// ======================= 場面 =======================
// 10〜11行：夜明け前の屋上。パラボラアンテナが地平線の火星を向く。下に町の明かり
const skyDawn=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=16;c.height=256;const g=c.getContext('2d')!;
  const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#1d2a4a');gr.addColorStop(0.5,'#4a4f78');gr.addColorStop(0.78,'#c98a7a');gr.addColorStop(1,'#f2c08a');g.fillStyle=gr;g.fillRect(0,0,16,256);
  t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();
const RoofScene:React.FC<{s:number}>=({s})=><>
  <color attach="background" args={['#2a3050']}/>
  <fog attach="fog" args={['#5a5a7a',14,40]}/>
  <hemisphereLight args={['#9aa6d0','#3a3446',0.9]}/>
  <directionalLight position={[6,2,-12]} intensity={1.1} color="#ffc69a"/>
  <directionalLight position={[-3,5,6]} intensity={0.35} color="#b8c4ea"/>
  <mesh position={[0,6,-38]}><planeGeometry args={[110,40]}/><meshBasicMaterial map={skyDawn()} fog={false}/></mesh>
  <Stars n={260} r={44} seed={3} size={0.35} f={s*30}/>
  {/* 火星：地平線の上の赤い点 */}
  <mesh position={[4.5,4.6,-30]} userData={{float:1}}><sphereGeometry args={[0.75,24,18]}/><meshBasicMaterial color="#e0704a" fog={false}/></mesh>
  <mesh position={[4.5,4.6,-30.2]} userData={{float:1,lintSkip:true}}><circleGeometry args={[1.25,32]}/><meshBasicMaterial color="#e0704a" transparent opacity={0.18} fog={false} depthWrite={false}/></mesh>
  <RooftopDeck w={7} d={5}/>
  <ParabolaAntenna at={[0.3,0,-0.6]} rotY={-0.25} s={1.25} aim={0.55}/>
  <ParabolaAntenna at={[-2.0,0,-1.2]} rotY={-0.15} s={0.8} aim={0.45}/>
  <Person at={[1.5,0,0.6]} rotY={-2.4} cloth="#3d4a5c" wave={0.25} face="flat" hairStyle="short"/>
  {/* 下の町（屋上より低い） */}
  {Array.from({length:14},(_,i)=><Building key={i} at={[-12+i*1.9,-6,-9-(i%3)*2.5]} h={3+(i*7%5)} floors={6+(i%4)} w={1.6} wall={TOWN.WALL[i%4]} lit={0.35} entrance={false}/>)}
</>;
const RoofShot:React.FC<{s:number}>=({s})=>{const k=span(s,9,9),k2=span(s,10,10);
  if(s<END(9)){return <><SoftCam pos={mix([-1.2,0.35,3.0],[-0.4,0.45,2.2],k)} look={mix([1.2,1.3,-4],[2.4,1.6,-6],k)} fov={46}/><RoofScene s={s}/></>;}
  return <><SoftCam pos={mix([-2.8,1.4,2.6],[-3.2,2.4,1.2],k2)} look={mix([0.6,0.9,-2],[1.6,1.4,-5],k2)} fov={46}/><RoofScene s={s}/></>;};

// 12行：朝のオフィス。机の上で返信の下書きの紙が一瞬で積み上がる
const OfficeScene:React.FC<{s:number}>=({s})=>{const n=Math.floor(cl(pIn(s,11),[0.05,0.9],[0,48]));
  return <><DayLight bg="#dfe6ea"/>
  <RoomShell w={9} d={7} h={2.9} open={['front']} floor="tile" wall="#eef0ee"/>
  {[-2.6,0,2.6].map((x,i)=><Window key={i} at={[x,0,-3.5]} w={2.0} h={1.4} sill={0.8}/>)}
  {[-2.8,-2.4].map((z,i)=><Tree key={i} at={[i?-3.6:3.4,0,-4.6]} s={2.4} seed={i+4}/>)}
  <OfficeRow at={[0,0,-1.8]} n={4} gap={1.4} seed={2}/>
  <OfficeRow at={[0,0,0.8]} n={4} gap={1.4} seed={5} empty={[1]}/>
  {/* 空いた席の机に積み上がる下書き（1枚4mm） */}
  {Array.from({length:n},(_,i)=><RBox key={i} w={0.3} h={0.004} d={0.21} r={0.001} at={[-0.7+((i*37)%5-2)*0.002,0.79+i*0.0045,0.95+((i*13)%3-1)*0.002]} color={i%6===5?'#f6e7b0':'#fbfaf5'} shadow={false} sink/>)}
</>;};
const OfficeShot:React.FC<{s:number}>=({s})=>{const k=span(s,11,11);
  return <><SoftCam pos={mix([-3.2,1.9,4.2],[-1.6,1.4,2.6],k)} look={mix([-0.3,0.8,0.2],[-0.7,0.85,0.9],k)} fov={44}/><OfficeScene s={s}/></>;};

// 13行：台所に戻る（スマホに話しかけた瞬間のまま）
const KitchenBack:React.FC<{s:number}>=({s})=>{const k=span(s,12,12);
  return <><SoftCam pos={mix([0.9,1.45,1.9],[0.7,1.35,1.5],k)} look={mix([-0.5,0.85,-0.45],[-0.55,0.85,-0.45],k)} fov={40}/><KitchenScene s={START[7]+0.5}/></>;};

// 14〜15行：カフェのレジ。「少々お待ちください」
const CafeScene:React.FC<{s:number}>=({s})=><>
  <DayLight bg="#efe5d6" warm/>
  <RoomShell w={7} d={5.5} h={2.8} open={['front']} floor="wood" wall="#efe4d2"/>
  <Window at={[-2.2,0,-2.75]} w={1.8} h={1.4} sill={0.7}/>
  <Tree at={[-2.4,0,-3.6]} s={2.2} seed={7}/>
  {/* カウンターと棚 */}
  <RBox w={2.6} h={0.98} d={0.6} r={0.03} at={[1.2,0,-1.2]} color="#7d5a3c"/>
  <RBox w={2.7} h={0.04} d={0.68} r={0.01} at={[1.2,0.98,-1.2]} color="#e9dcc6" shadow={false} sink/>
  <CashRegister at={[0.6,1.02,-1.2]} rotY={0} />
  {[1.4,1.65,1.9].map((x,i)=><mesh key={i} position={[x,1.07,-1.25]}><cylinderGeometry args={[0.04,0.03,0.1,14]}/><meshStandardMaterial color="#f2efe8"/></mesh>)}
  <RBox w={2.6} h={0.04} d={0.3} r={0.01} at={[1.2,1.55,-2.6]} color="#8a6243" sink/>
  {Array.from({length:8},(_,i)=><mesh key={'j'+i} position={[0.2+i*0.28,1.68,-2.6]}><cylinderGeometry args={[0.07,0.07,0.22,14]}/><meshStandardMaterial color={['#c9b79c','#d7c9b2','#9aa89a'][i%3]} roughness={0.6}/></mesh>)}
  {/* 店員と、並ぶ客（客の1人はスマホ） */}
  <Person at={[1.0,0,-1.9]} s={P} rotY={0} cloth="#f2efe8" pants="#3a3d42" face="smile" hairStyle="bun" hair={TOWN.HAIR[1]}/>
  <Person at={[0.7,0,-0.25]} s={P} rotY={Math.PI} cloth="#6f85a0" face="flat" bag/>
  <Person at={[0.1,0,0.55]} s={P} rotY={Math.PI*0.9} cloth="#b8a48a" pants="#3a3d42" hairStyle="long" face="flat"/>
  <CafeSet at={[-1.6,0,0.6]} rotY={0.3}/>
</>;
const CafeShot:React.FC<{s:number}>=({s})=>{const k=span(s,13,14);
  return <><SoftCam pos={mix([3.0,1.5,2.4],[-1.8,1.7,2.2],k)} look={mix([0.9,1.1,-1.2],[0.9,1.1,-1.3],k)} fov={42}/><CafeScene s={s}/></>;};

// 16〜18行：和室の対局。1万倍の頭にとって、相手の一手は3時間
const ShogiScene:React.FC<{s:number}>=({s})=>{const mv=cl(s,[START[17]+EP20_FULL[17]*0.75,START[17]+EP20_FULL[17]*0.95],[0,1]);
  return <><DayLight bg="#e9e2cf" warm/>
  <TatamiRoom w={5.4} d={4.2} h={2.4}/>
  {/* 低い机に盤、両側にいす（対局の机） */}
  <RBox w={0.8} h={0.66} d={0.7} r={0.02} at={[0,0,0]} color="#7a5232"/>
  <ShogiBoard at={[0,0.66,0]} rotY={Math.PI/2} table moved={mv*0.111*1}/>
  {[-1,1].map(q=><group key={q}><Chair at={[q*0.68,0,0]} rotY={-q*Math.PI/2}/>
    <Sitter at={[q*0.66,CHAIR_SEAT,0]} rotY={-q*Math.PI/2} cloth={q<0?'#3d4a5c':'#6d7158'} arm={1} face="flat" hair={TOWN.HAIR[q<0?0:3]}/></group>)}
  {/* 記録係と対局時計 */}
  <RBox w={0.16} h={0.08} d={0.08} r={0.01} at={[0.05,0.66,0.32]} color="#3b3f4a"/>
  <Sitter at={[0.15,CHAIR_SEAT,1.25]} rotY={Math.PI} cloth="#e2ddd2" arm={1} face="flat" hairStyle="bob"/>
  <Chair at={[0.15,0,1.27]} rotY={Math.PI}/>
</>;};
const ShogiShot:React.FC<{s:number}>=({s})=>{
  if(s<END(16)){const k=span(s,15,16);return <><SoftCam pos={mix([-2.2,1.4,2.6],[-1.2,1.3,1.7],k)} look={mix([0.2,0.75,-0.2],[0,0.75,-0.1],k)} fov={42}/><ShogiScene s={s}/></>;}
  const k=span(s,17,17);return <><SoftCam pos={mix([0.55,1.05,0.7],[0.35,0.98,0.45],k)} look={mix([0,0.7,0],[0,0.69,-0.02],k)} fov={38}/><ShogiScene s={s}/></>;};

// 19〜20行：夜の住宅街。窓1つだけ明かり、星がゆっくり回る
const NightScene:React.FC<{s:number}>=({s})=><>
  <color attach="background" args={['#0f1830']}/>
  <fog attach="fog" args={['#14203a',10,34]}/>
  <hemisphereLight args={['#5a6a9a','#1a1a24',0.7]}/>
  <directionalLight position={[-4,6,3]} intensity={0.45} color="#b8c8f0"/>
  <group rotation={[0,0,(s-START[18])*0.02]}><Stars n={520} r={40} seed={9} size={0.3} f={0}/></group>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color="#2a2f3a"/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.003,0]}><planeGeometry args={[1.6,40]}/><meshStandardMaterial color="#3a3f4a"/></mesh>
  {Array.from({length:10},(_,i)=>{const q=i%2?1:-1;const z=2-Math.floor(i/2)*2.4;return <House key={i} at={[q*2.0,0,z]} rotY={q>0?-Math.PI/2:Math.PI/2} w={1.5} d={1.2} h={0.95} roof={TOWN.ROOF[i%3]} wall={TOWN.WALL[i%4]}/>;})}
  {/* 1つだけ明かりのついた窓（あなたの家）：右手前の家の前の面に */}
  <mesh position={[1.39,0.6,2.0]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[0.32,0.3]}/><meshStandardMaterial color="#ffd98a" emissive="#ffc85a" emissiveIntensity={0.9}/></mesh>
  {[-1,1].map(q=>[0,-4,-8].map((z,i)=><StreetLamp key={q+'_'+i} at={[q*0.95,0,z-q]} rotY={q>0?-Math.PI/2:Math.PI/2} on h={1.5}/>))}
</>;
const NightShot:React.FC<{s:number}>=({s})=>{const k=span(s,18,19);
  return <><SoftCam pos={mix([-0.3,0.5,6.0],[0.0,1.2,4.2],k)} look={mix([0.6,1.4,-4],[1.0,0.8,-2],k)} fov={48}/><NightScene s={s}/></>;};

// 21〜22行：朝の寝室。布団の人が目を覚まし、枕もとのスマホが光る
const BedroomScene:React.FC<{s:number}>=({s})=>{const ring=s<START[20]+1.2?1:0;
  return <><DayLight bg="#e9eef0"/>
  <RoomShell w={5} d={4.4} h={2.5} open={['front']} floor="wood" wall="#eef0ea"/>
  <Window at={[0.6,0,-2.2]} w={1.6} h={1.2} sill={0.8}/>
  <Tree at={[0.4,0,-3.0]} s={2.0} seed={2}/>
  <Futon at={[-0.6,0,1.0]} breath={Math.sin(s*1.6)}/>
  <AlarmClock at={[0.25,0,-0.95]} s={1} hour={0.29} minute={0.0} ring={ring} t={s} red/>
  <RBox w={0.08} h={0.008} d={0.15} r={0.006} at={[0.0,0,-0.6]} color="#2b2e34" sink/>
  <mesh position={[0.0,0.0095,-0.6]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.068,0.135]}/><meshStandardMaterial color="#cfe4f5" emissive="#9fd0f5" emissiveIntensity={0.6}/></mesh>
  <RBox w={0.85} h={0.75} d={0.45} r={0.02} at={[1.95,0,-1.95]} color="#d9cdb8"/>
  <FlowerPot at={[1.95,0.75,-1.95]} s={0.9}/>
</>;};
const BedroomShot:React.FC<{s:number}>=({s})=>{const k=span(s,20,21);
  return <><SoftCam pos={mix([1.8,1.5,2.4],[1.1,1.05,1.0],k)} look={mix([-0.4,0.2,-0.4],[-0.3,0.15,-0.6],k)} fov={44}/><BedroomScene s={s}/></>;};

// 23〜25行：朝の公園。朝顔の垣根が早回しで伸び、親子が散歩する（人はほぼ止まる）
const ParkScene:React.FC<{s:number}>=({s})=>{const g=cl(pIn(s,22),[0.55,0.95],[0.15,1]);const walk=s-START[22];const slow=Math.min(walk,EP20_FULL[22]*0.55)+Math.max(0,walk-EP20_FULL[22]*0.55)*0.03;
  return <><DayLight bg="#e3ece6"/>
  <fog attach="fog" args={['#e6ece6',10,30]}/>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color="#9ab88a" roughness={1}/></mesh>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.004,0.6]}><planeGeometry args={[30,0.9]}/><meshStandardMaterial color="#d8ccb4" roughness={1}/></mesh>
  <MorningGlory at={[0,0,-0.2]} len={4.2} h={0.8} grow={g} seed={3}/>
  {[-3.6,3.4,-6,6.5].map((x,i)=><StreetTree key={i} at={[x,0,-1.4-(i%2)*1.2]} s={1.2} seed={i+11}/>)}
  <Bench at={[-2.6,0,0.05]}/>
  <Person at={[-1.2+slow*0.3,0,0.55]} rotY={Math.PI/2} cloth="#7f9a86" walk={slow*7} face="smile" hairStyle="bob"/>
  <Person at={[-0.85+slow*0.3,0,0.7]} rotY={Math.PI/2} cloth="#f2c14e" kid walk={slow*7+1} face="open"/>
  <Person at={[2.4-slow*0.28,0,0.5]} rotY={-Math.PI/2} cloth="#8a8f96" old walk={slow*6} face="flat"/>
  <LongShade at={[-1.2+slow*0.3,0,0.55]} h={0.62} o={0.22}/>
</>;};
const ParkShot:React.FC<{s:number}>=({s})=>{
  if(s<END(22)){const k=span(s,22,22);return <><SoftCam pos={mix([-1.6,0.55,2.4],[0.6,0.45,1.5],k)} look={mix([-0.6,0.45,-0.3],[0.5,0.45,-0.25],k)} fov={44}/><ParkScene s={s}/></>;}
  const k=span(s,23,24);return <><SoftCam pos={mix([1.6,0.9,2.8],[2.6,1.6,4.2],k)} look={mix([0.4,0.4,0],[0.2,0.45,-0.4],k)} fov={44}/><ParkScene s={s}/></>;};

// 26〜27行：ラーメン屋のカウンター（昼休み）
const RamenScene:React.FC<{s:number}>=({s})=><>
  <DayLight bg="#efe3cf" warm/>
  <RoomShell w={4.2} d={3.2} h={1.15} open={['front']} floor="wood" wall="#efe2c8"/>
  <RamenCounter at={[0,0,-0.4]} len={3.0} seats={5} bowls={[0,1,2,3,4]}/>
  {Array.from({length:5},(_,i)=><Sitter key={i} at={[-1.2+i*0.6,0.29,0.02]} s={1} rotY={Math.PI} arm={1} cloth={['#3d4a5c','#e2ddd2','#4a4d52','#6f85a0','#a68a64'][i]} face="flat" hair={TOWN.HAIR[i%3]}/>)}
  {/* 奥：厨房の湯気の釜と、壁の時計（12時） */}
  <RBox w={3.0} h={0.42} d={0.3} r={0.01} at={[0,0,-1.3]} color="#b9bfc4"/>
  {[-0.8,0,0.8].map((x,i)=><mesh key={i} position={[x,0.48,-1.3]}><cylinderGeometry args={[0.12,0.12,0.12,20]}/><meshStandardMaterial color="#9aa3ab" metalness={0.4} roughness={0.4}/></mesh>)}
  <WallClock at={[1.2,0.85,-1.6]} hour={12.0+(s-START[25])*0.01} r={0.1}/>
</>;
const RamenShot:React.FC<{s:number}>=({s})=>{const k=span(s,25,26);
  return <><SoftCam pos={mix([1.9,0.75,1.4],[-1.4,0.7,1.2],k)} look={mix([0.2,0.45,-0.3],[-0.2,0.45,-0.4],k)} fov={44}/><RamenScene s={s}/></>;};

// 28行：江戸の町並みが、今の東京へ早回しで変わる
const EdoScene:React.FC<{s:number}>=({s})=>{const k=cl(pIn(s,27),[0.15,0.85],[0,1]);
  return <><DayLight bg="#e6e6e0"/>
  <fog attach="fog" args={['#e6e6e0',12,34]}/>
  <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,60]}/><meshStandardMaterial color="#c9c3b2" roughness={1}/></mesh>
  {Array.from({length:42},(_,i)=>{const x=(i%7-3)*1.7,z=-Math.floor(i/7)*1.9+2;const born=(i*0.37)%1;const city=k>born*0.85+0.08;
    const sc=city?Math.min(1,(k-(born*0.85+0.08))/0.08):1;
    return city?<group key={i} scale={[1,Math.max(0.05,sc),1]}><Building at={[x,0,z]} w={1.3} d={1.2} h={2+((i*13)%5)*0.6} floors={6+(i%4)} wall={TOWN.WALL[i%4]} lit={0.1} entrance={false}/></group>
      :<House key={i} at={[x,0,z]} w={1.3} d={1.1} h={0.55} roof="#4a4d55" wall="#d9cdb0"/>;})}
</>;};
const EdoShot:React.FC<{s:number}>=({s})=>{const k=span(s,27,27);
  return <><SoftCam pos={mix([-4,5,8],[-2,6.5,7],k)} look={[0,0.5,-3]} fov={46}/><EdoScene s={s}/></>;};

// 29〜32行：ガラスの温室の真ん中に巨大な砂時計。来園者は止まって見え、つるだけが伸びる
const GreenScene:React.FC<{s:number}>=({s})=>{const t=s-START[28];const k=cl(s,[START[28],END(31)],[0.1,0.9]);
  return <><DayLight bg="#e8efe8"/>
  <Greenhouse w={9} d={9} h={2.4}/>
  <Hourglass at={[0,0,0]} s={5.2} k={k}/>
  {/* 砂時計を囲む花壇とつる（ゆっくり伸びる） */}
  {Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2;return <MorningGlory key={i} at={[Math.cos(a)*2.4,0,Math.sin(a)*2.4]} rotY={-a+Math.PI/2} len={1.3} h={0.7} grow={0.3+k*0.7} seed={i*5}/>;})}
  {[[-3.2,-2.5],[3.4,-2.8],[-3.5,2.9],[3.3,3.0]].map(([x,z],i)=><StreetTree key={i} at={[x,0,z]} s={1.4} seed={i+20}/>)}
  {/* 止まった家族（赤い風船の子ども） */}
  <Person at={[1.2,0,3.0]} rotY={Math.PI*0.9} cloth="#6f85a0" walk={1.25} face="open"/>
  <Person at={[1.55,0,3.15]} rotY={Math.PI*0.95} cloth="#b8a48a" walk={0.6} face="smile" hairStyle="long" skirt="#7d8f80"/>
  <Person at={[1.85,0,2.9]} rotY={Math.PI} cloth="#e2ddd2" kid walk={1.0} face="open"/>
  <Balloon at={[2.0,0.75,2.9]} anchor={[1.93,0.4,2.92]} t={t*0.02}/>
  <Person at={[-1.6,0,3.2]} rotY={Math.PI*1.1} cloth="#4a4d52" old walk={0.8} face="flat"/>
</>;};
const GreenShot:React.FC<{s:number}>=({s})=>{
  if(s<END(29)){const k=span(s,28,29);return <><SoftCam pos={mix([6.2,7.6,7.0],[4.6,6.4,5.6],k)} look={mix([0,1.0,0],[0,1.3,0],k)} fov={44}/><GreenScene s={s}/></>;}
  const k=span(s,30,31);return <><SoftCam pos={mix([2.6,0.5,5.2],[1.4,0.9,4.4],k)} look={mix([0,1.4,0],[0,2.2,0],k)} fov={46}/><GreenScene s={s}/></>;};

export const GreenThumb:React.FC=()=><GreenScene s={START[30]+3}/>;
// 33〜34行：夜の管制室。モニターの壁と、ガラスの向こうのアカツキ
const ControlScene:React.FC<{s:number}>=({s})=><>
  <color attach="background" args={['#1a1f28']}/>
  <hemisphereLight args={['#8090a8','#20242c',0.8]}/>
  <directionalLight position={[2,4,5]} intensity={0.6} color="#cfd8e8"/>
  <RoomShell w={8} d={6} h={2.8} open={['front']} floor="tile" wall="#3a404a" lights={false}/>
  <MonitorWall at={[-1.4,0,-2.95]} rows={3} cols={4} t={s} alert={pIn(s,33)>0.6?5:-1}/>
  {/* ガラスの間仕切りの向こうのアカツキ */}
  <AiNet2 f={Math.round(s*30)} p={[2.4,1.4,-2.2]} s={0.55}/>
  <mesh position={[1.4,1.3,-1.6]} rotation={[0,-0.5,0]} renderOrder={2} userData={{lintSkip:true}}><planeGeometry args={[2.0,2.6]}/><meshStandardMaterial color="#cfe3f0" transparent opacity={0.12} depthWrite={false}/></mesh>
  {/* 監督する2人（顔が見える向き） */}
  {[-1.9,-0.7].map((x,i)=><group key={i}>
    <RBox w={1.0} h={0.74} d={0.6} r={0.02} at={[x,0,-1.2]} color="#4a505a"/>
    <DesktopPC at={[x,0.74,-1.35]} tower={false} accent="#6fc2e0"/>
    <Person at={[x+0.1,0,-0.55]} s={P} rotY={Math.PI*(i?0.85:0.78)} cloth={i?'#6f85a0':'#e2ddd2'} face="flat" hairStyle={i?'bob':'short'}/></group>)}
</>;
const ControlShot:React.FC<{s:number}>=({s})=>{
  if(s<END(32)){const k=span(s,32,32);return <><SoftCam pos={mix([2.0,1.5,0.6],[1.5,1.45,1.0],k)} look={mix([-1.3,1.15,-1.0],[-1.4,1.15,-1.1],k)} fov={46}/><ControlScene s={s}/></>;}
  const k=span(s,33,33);return <><SoftCam pos={mix([0.8,1.5,1.4],[0.0,1.55,1.8],k)} look={mix([0.6,1.3,-1.6],[2.2,1.4,-2.1],k)} fov={46}/><ControlScene s={s}/></>;};

// 43〜44行：昼の講義室
const LectureScene:React.FC<{s:number}>=({s})=><>
  <DayLight bg="#e6ebee"/>
  <RoomShell w={8} d={6.5} h={2.9} open={['front']} floor="wood" wall="#eef0ec"/>
  {[-2.6,0.2,2.8].map((x,i)=><Window key={i} at={[3.97,0,x-0.6]} rotY={-Math.PI/2} w={1.6} h={1.4} sill={0.8}/>)}
  <Chalkboard at={[0,0,-3.15]} w={3.4} h={1.2} stand={false} lines={0}/>
  <Person at={[1.4,0,-2.4]} s={P} rotY={Math.PI*0.15+Math.PI*0.0} cloth="#4a4d52" face="smile" wave={0.3} glasses/>
  {Array.from({length:12},(_,i)=>{const x=(i%4-1.5)*1.3,z=-1.1+Math.floor(i/4)*1.15;return <group key={i}><SchoolDesk at={[x,0,z]} rotY={0}/>
    {i!==6&&<Sitter at={[x,CHAIR_SEAT,z+0.42]} rotY={Math.PI} arm={1} cloth={TOWN.CLOTH[i%8]} face="flat" hair={TOWN.HAIR[i%3]} hairStyle={i%2?'bob':'short'}/>}</group>;})}
</>;
const LectureShot:React.FC<{s:number}>=({s})=>{const k=span(s,42,43);
  return <><SoftCam pos={mix([-3.0,2.3,3.4],[-2.0,2.2,2.7],k)} look={mix([0.4,1.0,-2.6],[0.8,1.0,-2.8],k)} fov={46}/><LectureScene s={s}/></>;};

// 45〜52行：冒頭の商店街に戻り、人が動き出す → 花屋の鉢植え
const EndStreet:React.FC<{s:number}>=({s})=>{const t=s-START[44];
  if(s<END(45)){const k=span(s,44,45);return <><SoftCam pos={mix([-1.2,3.4,6.2],[-1.2,2.7,5.2],k)} look={mix([1.2,0.3,-2.0],[1.5,0.35,-1.6],k)} fov={44}/><StreetScene simT={t*0.6}/></>;}
  if(s<END(46)){const k=span(s,46,46);return <><SoftCam pos={mix([0.15,0.75,2.0],[0.15,0.72,1.1],k)} look={mix([2.4,0.4,0.9],[2.4,0.4,0.4],k)} fov={42}/><StreetScene simT={t} clearNear/></>;}
  const k=span(s,47,51);return <><SoftCam pos={mix([-1.2,2.6,4.6],[-1.4,4.6,7.0],k)} look={mix([1.4,0.4,-1.6],[0.8,0.6,-4.0],k)} fov={44}/><StreetScene simT={t}/></>;};

export const World:React.FC<{s:number}>=({s})=>{const L=lineAt(s);
  return <>
    {L<=1&&<StreetShot s={s}/>}
    {L===2&&<FlowerShot s={s}/>}
    {(L===5||L===6)&&<StationShot s={s}/>}
    {(L===7||L===8)&&<KitchenShot s={s}/>}
    {(L===9||L===10)&&<RoofShot s={s}/>}
    {L===11&&<OfficeShot s={s}/>}
    {L===12&&<KitchenBack s={s}/>}
    {(L===13||L===14)&&<CafeShot s={s}/>}
    {L>=15&&L<=17&&<ShogiShot s={s}/>}
    {(L===18||L===19)&&<NightShot s={s}/>}
    {(L===20||L===21)&&<BedroomShot s={s}/>}
    {L>=22&&L<=24&&<ParkShot s={s}/>}
    {(L===25||L===26)&&<RamenShot s={s}/>}
    {L===27&&<EdoShot s={s}/>}
    {L>=28&&L<=31&&<GreenShot s={s}/>}
    {(L===32||L===33)&&<ControlShot s={s}/>}
    {(L===42||L===43)&&<LectureShot s={s}/>}
    {L>=44&&<EndStreet s={s}/>}
    {LINT&&<SceneLint s={s} tag={'3D 行'+(L+1)}/>}
  </>;};

// ======================= 2Dの札・パネル =======================
const Card:React.FC<{o:number,top?:string,left?:string,right?:string,children?:any,w?:number}>=({o,top='15%',left,right,children,w})=>
  <div style={{position:'absolute',top,left:left??(right?undefined:'50%'),right,transform:(left||right)?`translateY(${(1-o)*20}px)`:`translate(-50%,${(1-o)*20}px)`,opacity:o,padding:'18px 34px',borderRadius:14,background:'rgba(255,255,255,0.96)',fontFamily:SANS,fontWeight:900,fontSize:54,color:INK,boxShadow:'0 6px 20px rgba(0,0,0,0.15)',whiteSpace:'nowrap',width:w}}>{children}</div>;
const Small:React.FC<{children?:any}>=({children})=><div style={{fontSize:24,fontWeight:700,color:SUB,marginTop:8}}>{children}</div>;
const Bubble:React.FC<{o:number,x:string,y:string,children?:any}>=({o,x,y,children})=><div style={{position:'absolute',left:x,top:y,opacity:o,transform:`scale(${0.8+0.2*o})`,padding:'16px 30px',borderRadius:40,background:'#fff',fontFamily:SANS,fontWeight:900,fontSize:56,color:INK,boxShadow:'0 6px 16px rgba(0,0,0,0.18)'}}>{children}</div>;
const fade=(p:number,a=0.08,b?:number)=>cl(p,[a,b??a+0.1],[0,1]);

export const Over:React.FC<{s:number,L:number}>=({s,L})=>{const p=pIn(s,L);
  switch(L){
  case 9:return <Card o={fade(p,0.05)} top="14%" right="5%"><Tag kind="FACT"/>火星との電波 <span style={{color:RED}}>片道3〜22分</span><Small>地球と火星の距離で変わる（NASA）</Small></Card>;
  case 10:return <Card o={fade(p,0.05)} top="20%"><span style={{display:'inline-block',padding:'4px 16px',borderRadius:8,background:RED,color:'#fff',fontSize:40,marginRight:16}}>問1</span>「おはよう」の1秒で、100万倍の頭は<span style={{color:RED}}>何日</span>考える？<Small>答えは後半で</Small></Card>;
  case 11:return <Card o={fade(p,0.05)} top="12%" right="5%"><Tag kind="予測"/>17分でできること<div style={{fontSize:34,fontWeight:800,lineHeight:1.6,marginTop:8}}>
    {['今日の予定表を読む','取引先への返信を全部下書き','会議メモの矛盾を3つ'].map((t,i)=><div key={i} style={{opacity:fade(p,0.15+i*0.22,0.25+i*0.22)}}>✓ {t}</div>)}</div></Card>;
  case 12:return <Bubble o={fade(p,0.45,0.55)} x="22%" y="28%">「お…」</Bubble>;
  case 13:return <><Bubble o={fade(p,0.12,0.22)} x="44%" y="14%">少々お待ちください</Bubble><Card o={fade(p,0.62,0.72)} top="66%"><span style={{fontSize:44}}>待っているのは、いつも<span style={{color:RED}}>AIのほう</span></span></Card></>;
  case 14:return <Card o={fade(p,0.45,0.6)} top="16%">次の倍率で、<span style={{color:RED}}>話が変わる</span></Card>;
  case 15:return <Card o={fade(p,0.1)} top="14%"><Tag kind="試算"/>まばたき1回 ＝ <span style={{color:RED,fontSize:72}}>約3時間</span></Card>;
  case 16:return <Card o={fade(p,0.1)} top="14%" right="5%"><Tag kind="予測">（思考実験）</Tag>博士論文を<span style={{color:RED}}>午後のうちに</span><Small>ボストロム『Superintelligence』2014年の例えから</Small></Card>;
  case 17:return <Card o={fade(p,0.5,0.6)} top="14%"><span style={{fontSize:46}}>人間の一手 ＝ <span style={{color:RED,fontSize:64}}>3時間待ち</span></span></Card>;
  case 18:return <Card o={fade(p,0.35,0.45)} top="14%"><Tag kind="試算"/>8時間の眠り ＝ <span style={{color:RED,fontSize:72}}>約9年</span></Card>;
  case 19:{const items=['大学を出る','博士になる','論文を書く','会社を作る','畳む'];return <Card o={fade(p,0.02)} top="12%" right="5%"><Tag kind="予測"/>9年あれば<div style={{display:'flex',gap:14,marginTop:12}}>{items.map((t,i)=><div key={i} style={{opacity:fade(p,0.1+i*0.12,0.18+i*0.12),fontSize:30,padding:'8px 14px',borderRadius:10,background:i===4?'#fbe3e1':'#eef1f3'}}>{t}</div>)}</div></Card>;}
  case 20:return <Bubble o={fade(p,0.25,0.35)} x="54%" y="20%">よく眠れた？</Bubble>;
  case 21:return <Card o={fade(p,0.2)} top="14%"><Tag kind="予測"/>9年ぶんの説明 ＝ あなたには<span style={{color:RED}}>何日も</span></Card>;
  case 22:{const o=fade(p,0.12,0.2)*cl(p,[0.5,0.58],[1,0]);return <div style={{position:'absolute',top:'10%',right:'5%',opacity:o,display:'flex',gap:20,alignItems:'center',padding:18,borderRadius:14,background:'rgba(255,255,255,0.96)',fontFamily:SANS,color:INK,boxShadow:'0 6px 20px rgba(0,0,0,0.15)'}}>
    <Img src={staticFile('z20f/darwin.jpg')} style={{width:190,height:244,objectFit:'cover',borderRadius:8}}/>
    <div><Tag kind="FACT"/><div style={{fontSize:44,fontWeight:900,marginTop:10}}>チャールズ・ダーウィン</div><div style={{fontSize:28,fontWeight:700,color:SUB}}>博物学者『植物の運動力』1880年</div><div style={{fontSize:28,fontWeight:800,marginTop:12}}>植物の先は、円を描いて<br/>動き続けている</div><div style={{fontSize:18,color:SUB,marginTop:8}}>写真：Wikimedia Commons（パブリックドメイン）</div></div></div>;}
  case 23:return <Card o={fade(p,0.1)} top="14%"><Tag kind="予測"/>人間 ＝ AIにとっての<span style={{color:RED}}>鉢植え</span>？</Card>;
  case 24:return <Card o={fade(p,0.5,0.6)} top="14%">待つことが、<span style={{color:RED}}>ふつうになる</span></Card>;
  case 25:return <Card o={fade(p,0.6,0.7)} top="14%"><Tag kind="試算"/>まばたき1回 ＝ <span style={{color:RED,fontSize:72}}>3日半</span></Card>;
  case 26:return <Card o={fade(p,0.45,0.55)} top="14%"><Tag kind="試算"/>ラーメン1時間 ＝ <span style={{color:RED,fontSize:72}}>114年</span></Card>;
  case 27:return <Card o={fade(p,0.05)} top="12%"><Tag kind="試算"/>あなたの1日 ＝ <span style={{color:RED,fontSize:72}}>2700年</span><Small>江戸時代の始まり（1603年）から今まで 約420年の6倍以上</Small></Card>;
  case 28:return <Card o={fade(p,0.45,0.55)} top="12%" right="5%"><Tag kind="予測">（思考実験）</Tag>千年ぶんの仕事を、<span style={{color:RED}}>働く1日で</span><Small>ボストロム『Superintelligence』2014年</Small></Card>;
  case 29:return <Card o={fade(p,0.3,0.4)} top="14%">なぜ、あなたの返事を<span style={{color:RED}}>待つ</span>のか</Card>;
  case 30:{const w=['「おはよう」','「今日の予定は」','「…」'];return <Card o={fade(p,0.05)} top="12%"><Tag kind="予測"/>次の一言を、先に全部<div style={{display:'flex',gap:14,marginTop:12}}>{w.map((t,i)=><div key={i} style={{opacity:fade(p,0.3+i*0.15,0.38+i*0.15),fontSize:32,padding:'8px 16px',borderRadius:10,background:'#eef1f3'}}>{t} →</div>)}</div></Card>;}
  case 31:return <Card o={fade(p,0.35,0.45)} top="40%"><span style={{fontSize:50}}>その言葉は、<span style={{color:RED}}>12日前</span>に用意されていた？</span></Card>;
  case 32:return <Card o={fade(p,0.5,0.6)} top="12%"><Tag kind="試算"/>見張りの声 ＝ <span style={{color:RED}}>1秒に10ビット</span></Card>;
  case 33:return <Card o={fade(p,0.55,0.65)} top="12%">どちらが<span style={{color:RED}}>「止められる側」</span>？</Card>;
  case 42:return <Card o={fade(p,0.1)} top="12%" right="5%"><div style={{display:'flex',gap:18,fontSize:40}}><span style={{padding:'6px 16px',borderRadius:10,background:'#eef1f3'}}>速さ</span>≠<span style={{padding:'6px 16px',borderRadius:10,background:'#eef1f3'}}>賢さ</span></div></Card>;
  case 43:return <Card o={fade(p,0.35,0.45)} top="12%"><Tag kind="予測"/>人間の判断の回数 ＝ <span style={{color:RED}}>速さの上限</span></Card>;
  case 44:return <Card o={fade(p,0.2)} top="14%"><div style={{fontSize:30,color:SUB}}>今日の物差し</div>人間の1秒は、AIの<span style={{color:RED}}>何</span>になっている？<div style={{fontSize:40,marginTop:6,opacity:fade(p,0.6,0.7)}}>それを、<span style={{color:RED}}>誰が待っている</span>？</div></Card>;
  case 47:return <Card o={fade(p,0.1)} top="16%"><span style={{fontSize:60}}>あなたの「おはよう」は、<span style={{color:RED}}>12日がかり</span></span></Card>;
  case 49:return <Card o={fade(p,0.05)} top="60%"><span style={{fontSize:44}}>チャンネル登録で、<span style={{color:RED}}>一緒に見張り</span>に</span></Card>;
  default:return null;}};

// 35〜42行：白い資料パネル（事実）
const FactPanel:React.FC<{s:number,L:number}>=({s,L})=>{const p=pIn(s,L);
  const head=(src:string,kind:'FACT'|'予測'='FACT',extra?:string)=><div style={{position:'absolute',left:'8%',top:'12%'}}><Tag kind={kind}>{extra}</Tag><span style={{fontSize:26,fontWeight:700}}>{src}</span></div>;
  const bar=(label:string,val:string,w:number,c:string,d=0)=>{const a=fade(p,0.15+d,0.4+d);return <div style={{marginTop:28}}><div style={{fontSize:34,fontWeight:800}}>{label} <span style={{color:c,fontSize:46}}>{val}</span></div><div style={{height:30,width:`${w*a}%`,minWidth:6,background:c,borderRadius:4,marginTop:8}}/></div>;};
  let body:any=null;
  if(L===34)body=<div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',fontSize:84,fontWeight:900,opacity:fade(p,0.0,0.2)}}>ここからは、<span style={{color:'#2f8f5b'}}>実際の話</span></div>;
  if(L===35)body=<>{head('Zheng & Meister「The unbearable slowness of being」『Neuron』2024年')}
    <div style={{position:'absolute',left:'8%',top:'26%',fontSize:56,fontWeight:900}}>人の行動と思考の情報の流れ</div>
    <div style={{position:'absolute',left:'8%',top:'44%',fontSize:120,fontWeight:900,color:RED,opacity:fade(p,0.6,0.75)}}>1秒に約10ビット</div>
    <div style={{position:'absolute',left:'8%',top:'68%',fontSize:28,fontWeight:700,color:SUB,opacity:fade(p,0.6,0.75)}}>タイピング・話す・ゲームなど、いろいろな作業で測っても同じくらい</div></>;
  if(L===36)body=<>{head('同じ論文（Zheng & Meister, Neuron 2024）')}
    <div style={{position:'absolute',left:'8%',top:'24%',width:'84%'}}>
      {bar('目や耳などが受け取る情報','約10億ビット/秒',100,'#6b8fb0')}
      {bar('考える中心に入る情報','約10ビット/秒',0.6,RED,0.3)}
      <div style={{fontSize:30,fontWeight:800,marginTop:30,opacity:fade(p,0.7,0.85)}}>受け取る量の、<span style={{color:RED}}>ごく一部</span>だけ</div></div></>;
  if(L===37)body=<>{head('神経の伝わる速さ：教科書の値（太い神経で毎秒約100m）／電気信号は光の速さの数割')}
    <div style={{position:'absolute',left:'8%',top:'24%',width:'84%'}}>
      {bar('太い神経の信号','秒速 約100m',0.6,RED)}
      {bar('電子回路の信号','秒速 約1億m以上',100,'#6b8fb0',0.35)}
      <div style={{fontSize:28,fontWeight:700,marginTop:20,color:SUB,opacity:fade(p,0.7,0.85)}}>※棒の長さは目安（差が大きすぎて、神経の棒は見えないほど短い）</div></div></>;
  if(L===38)body=<>{head('神経細胞の発火：多くても毎秒数百回／チップのクロック：毎秒数十億回（GHz）')}
    <div style={{position:'absolute',left:'8%',top:'24%',width:'84%'}}>
      {bar('脳の細胞','1秒に 数百回まで',0.6,RED)}
      {bar('コンピューターのチップ','1秒に 数十億回',100,'#6b8fb0',0.35)}</div></>;
  if(L===39)body=<div style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontSize:34,fontWeight:800,color:SUB}}>速さの差を、まず決めるのは</div>
    <div style={{display:'flex',gap:60,marginTop:30,fontSize:72,fontWeight:900}}><span style={{opacity:0.35,textDecoration:'line-through'}}>頭の良さ</span><span style={{color:RED,opacity:fade(p,0.5,0.65)}}>器の速さ</span></div></div>;
  if(L===40)body=<>{head('ニック・ボストロム『Superintelligence』2014年','予測','（思考実験）')}
    <div style={{position:'absolute',left:'10%',right:'10%',top:'34%',fontSize:60,fontWeight:900,lineHeight:1.45,borderLeft:`10px solid #c99a1e`,paddingLeft:40}}>
      「100万倍」は<span style={{color:RED}}>予測ではなく</span>、<br/>もしそうならの<span style={{color:'#c99a1e'}}>思考実験</span></div>
    <div style={{position:'absolute',left:'10%',bottom:'26%',fontSize:28,color:SUB,fontWeight:700}}>今のAIが、この倍率で考えているわけではない</div></>;
  if(L===41)body=<>{head('各社の公開している生成速度（機種で大きく違う）／人の黙読はおよそ毎分数百〜千字')}
    <div style={{position:'absolute',left:'8%',top:'26%',fontSize:56,fontWeight:900}}>文字を出す速さ</div>
    <div style={{position:'absolute',left:'8%',top:'40%',width:'84%'}}>
      {bar('人が読む','1分に 数百〜千字',8,RED)}
      {bar('今のAIが書き出す','人が読むより はるかに速い',100,'#6b8fb0',0.3)}</div></>;
  return <AbsoluteFill style={{background:L===34?'#f7f8f6':'#f6f4ee',fontFamily:SANS,color:INK}}>{body}</AbsoluteFill>;};

// 字幕：文（。）ごとに、文字数の割合で切り替える
export const Sub:React.FC<{s:number}>=({s})=>{const L=lineAt(s);const p=pIn(s,L);if(s<START[L]-0.05||s>START[L]+EP20_FULL[L]+0.15)return null;
  const parts=LINES[L].split(/(?<=。)/).filter(x=>x.trim());const tot=parts.reduce((a,b)=>a+b.length,0);let acc=0,cur=parts[0];for(const q of parts){if(p>=acc/tot)cur=q;acc+=q.length;}
  return <div style={{position:'absolute',bottom:'6%',left:'8%',right:'8%',textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:46,lineHeight:1.35,color:'#fff',WebkitTextStroke:'8px #111',paintOrder:'stroke fill'}}>{cur}</div>;};
export const meterAt=(L:number)=>L<=7?'12日':L<=14?'約17分':L<=24?'2.8時間':'12日';
const ChapterTag:React.FC<{L:number,s:number}>=({L,s})=>{const ch:{[k:number]:string}={7:'1章　1000倍',15:'2章　1万倍',25:'3章　100万倍'};const st=[7,15,25].filter(x=>x<=L).pop();if(st===undefined||L>33)return null;
  const o=cl(s,[START[st],START[st]+0.4],[0,1]);const big=cl(s,[START[st]+2.2,START[st]+2.8],[1,0]);
  return <div style={{position:'absolute',left:'3%',top:'10.5%',opacity:o,padding:'6px 14px',borderRadius:6,background:INK,color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:24+big*10}}>{ch[st]}</div>;};

export const Ep20Full:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const L=lineAt(s);
  const panel=L===3?<BitsPanel s={s}/>:L===4?<QuotePanel s={s}/>:(L>=34&&L<=41)?<FactPanel s={s} L={L}/>:null;
  const endFade=cl(s,[TOTAL-1.6,TOTAL-0.4],[0,1]);
  return <AbsoluteFill style={{background:'#dfe7ee'}}>
    {!panel&&<ThreeCanvas width={1920} height={1080} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.18}} camera={{fov:44,position:[0,2,8],near:0.05,far:140}}>
      <World s={s}/>
    </ThreeCanvas>}
    {panel}
    {L===6&&<AbsoluteFill style={{background:'rgba(240,242,245,0.55)'}}/>}
    {(L===31)&&<AbsoluteFill style={{background:`rgba(20,22,28,${cl(pIn(s,31),[0.3,0.9],[0,0.35])})`}}/>}
    <TextRoot>
      {!(L>=34&&L<=41)&&<Meter v={meterAt(L)}/>}
      <ChapterTag L={L} s={s}/>
      {L===0&&<BigLine s={s}/>}
      {L===1&&<Line2Cards s={s}/>}
      {L===6&&<Preview s={s}/>}
      {L===7&&<Line8Tag/>}
      {L===8&&<Line9 s={s}/>}
      <Over s={s} L={L}/>
      <Sub s={s}/>
      {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    </TextRoot>
    <AbsoluteFill style={{background:'#0e1014',opacity:endFade}}/>
    {EP20_FULL.map((d,i)=><Sequence key={i} from={Math.round(START[i]*FPS)} durationInFrames={Math.ceil((d+0.1)*FPS)}><Audio src={staticFile(`z20/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {/* BGM：134.4秒ごとに並べる。頭30秒は0.16、その後0.09一定、終わりだけフェード。ヒヤッ（32行の後）は一瞬消す */}
    {Array.from({length:Math.ceil(TOTAL/134.4)},(_,i)=>{const from=Math.round(i*134.4*FPS);return <Sequence key={'b'+i} from={from} durationInFrames={Math.min(Math.round(134.4*FPS),Math.round(TOTAL*FPS)-from)}>
      <Audio src={staticFile('z20/bgm.mp3')} volume={(fr)=>{const t=(fr+from)/FPS;const base=t<30?0.16:t<32?0.16-(t-30)*0.035:0.09;const hush=(t>END(31)-1.3&&t<END(31)+0.2)?0:1;return base*hush*Math.max(0,Math.min(1,(TOTAL-t)/2));}}/></Sequence>;})}
  </AbsoluteFill>;};
export const RootEp20F=()=><>
  <Composition id="Ep20Full" component={Ep20Full} durationInFrames={Math.round(TOTAL*FPS)} fps={FPS} width={1920} height={1080}/>
</>;
