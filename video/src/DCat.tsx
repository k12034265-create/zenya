// 部品カタログ（確認用）。Cat1〜 で一覧を静止画に出す
import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import * as K from './DKit';
import * as Q from './DKit2';
const {D}=K;
const SANS='"Noto Sans CJK JP","Hiragino Sans",sans-serif';
type It=[string,(f:number)=>any,number?];
const PAGES:It[][]=[
 [['女性',f=><K.Doll glasses/>],['男性',f=><K.Doll kind="m" body="#e8e0cc" hair="#3a2a1e"/>],['研究者',f=><K.Doll kind="m" coat glasses hair="#2a2420" armR={1.2}/>],['会社員',f=><K.Doll kind="m" suit hair="#2a2420"/>],['子ども',f=><K.Doll kind="kid" body={D.yel} hair="#3a2a1e" happy armL={2.6} armR={2.6}/>],
  ['お年寄り',f=><K.Doll kind="old-m" body="#9cc9a0"/>],['作業員',f=><K.Doll kind="m" helmet body={D.org}/>],['歩く人',f=><K.Doll kind="w" body={D.blue} step={1.2} base={false}/>],['ロボット',f=><K.Robot armR={1}/>],['悪いロボット',f=><K.Robot evil c="#4b4a52"/>]],
 [['AI（台座つき）',f=><K.OrbStand f={f}/>,0.8],['AI（赤）',f=><K.Orb p={[0,1.3,0]} f={f} evil/>,0.8],['サーバー',f=><K.Rack f={f}/>],['チップ',f=><K.Chip s={1.2}/>],['群衆',f=><K.Crowd n={15} cols={5} p={[0,0,-0.6]}/>],
  ['ロボットの列',f=><K.RobotRow n={6} cols={3} s={0.55} p={[0,0,-0.4]}/>,1],['データセンター',f=><K.DataCenter rows={2} cols={3} f={f} p={[0,0,-1]}/>,0.6],['脳',f=><K.Brain p={[0,1,0]} s={1.2}/>],['電球',f=><K.Bulb s={1.6}/>],['ドローン',f=><K.Drone p={[0,1.2,0]} s={1.6} f={f}/>]],
 [['家',f=><K.House/>,0.75],['ビル',f=><K.Bldg w={2} h={4.2} d={2} sign="会社"/>,0.5],['店',f=><K.Shop/>,0.7],['工場',f=><K.Factory f={f}/>,0.5],['病院',f=><K.Public mark="cross" sign="病院"/>,0.5],
  ['学校',f=><K.Public mark="clock" sign="学校" c="#f6e6c4"/>,0.45],['研究所',f=><K.Public mark="dome" sign="AI研究所" c="#e6eef2"/>,0.5],['役所・銀行',f=><K.Public mark="pillar" sign="銀行"/>,0.5],['塔',f=><K.Tower h={4.5} f={f}/>,0.45],['門',f=><K.Gate open={0.5} sign="研究所"/>,0.65]],
 [['木',f=><><K.Tree p={[-0.6,0,0]}/><K.Tree p={[0.6,0,0]} kind="pine"/></>],['山',f=><K.Mountain h={3} r={2}/>,0.6],['雲と太陽',f=><><K.Cloud p={[-0.4,1,0]}/><K.Sun p={[0.6,1.9,-0.3]} s={0.7}/></>],['地球儀',f=><K.Globe spin={2.2}/>,0.8],['車',f=><K.Car/>,1.2],
  ['トラック',f=><K.Car kind="truck" c={D.blue}/>,1],['列車',f=><K.Train cars={1} rot={0.9} p={[0.5,0,0.8]}/>,0.6],['ロケット',f=><K.Rocket fire={1} p={[0,0.5,0]}/>,0.7],['街灯・信号',f=><><K.StreetLamp p={[-0.5,0,0]} on/><K.Signal p={[0.6,0,0]} state={0}/></>,0.75],['看板',f=><K.Signboard text="AGIまで" sub="あと3年？"/>,0.75]],
 [['時計',f=><K.Clock hour={11.9}/>,0.75],['カレンダー',f=><K.Calendar s={1.3} top="2027年3月" big="14" sub="日曜日"/>],['砂時計',f=><K.Hourglass t={0.6}/>,0.8],['天秤',f=><K.Scale tilt={0.7} L={<K.Doll s={0.5} base={false}/>} R={<K.Orb p={[0,0.5,0]} s={0.42} ring={false}/>}/>,0.62],['メーター',f=><K.Meter v={0.84}/>,0.8],
  ['カウンター',f=><K.Counter text="1,204" label="今日の実験回数"/>,0.75],['棒グラフ',f=><K.Bars vals={[2.2,1.4,0.5]} labels={['99%','61%','34%']} hi={2}/>,0.8],['階段',f=><K.Stairs n={5} hi={3} rot={-0.6} p={[0.3,0,0.8]}/>,0.65],['はしご',f=><K.Ladder n={7} hi={5}/>,0.85],['金庫',f=><K.Safe open={0.6}><K.Coins s={0.7}/></K.Safe>,0.9]],
 [['鍵と錠',f=><><K.Key p={[-0.55,0.1,0]}/><K.Lock p={[0.5,0,0]} open/></>,1.1],['レバー',f=><K.Lever on={1} s={1.2}/>],['スマホ',f=><K.Phone screen={'消さないで\nください'}/>],['段ボール',f=><K.Box open label="AI"/>,1.2],['お金',f=><><K.Coins p={[-0.5,0,0]}/><K.Bills p={[0.55,0,0.1]}/></>,1.1],
  ['薬・実験',f=><><K.Pill p={[-0.5,0,0]}/><K.Flask p={[0.5,0,0]} s={1.3} f={f}/></>,1.2],['檻',f=><K.Cage><K.Orb p={[0,0.95,0]} s={0.5} ring={false} f={f}/></K.Cage>,0.9],['紙とハンコ',f=><><K.Paper text={'査読\n結果'} stamp="不合格" p={[-0.2,0,-0.2]}/><K.Stamp p={[1,0,0.4]}/></>,0.85],['吹き出し',f=><><K.Robot s={0.8}/><K.Bubble p={[0.5,2.3,0]} text="わざと間違えました" w={2.4} h={0.9}/></>,0.75],['旗・演台',f=><><K.Flag p={[-0.8,0,-0.2]} f={f}/><K.Podium p={[0.4,0,0]}/></>,0.75]],
 [['机・椅子',f=><><K.Desk p={[0,0,-0.2]}/><K.Chair p={[-0.2,0,0.7]} rot={Math.PI}/><K.Laptop p={[-0.2,0.8,-0.2]} screen="40点"/><K.Lamp p={[0.8,0.8,-0.3]}/></>,0.75],['本棚',f=><K.Shelf/>,0.65],['モニター',f=><><K.Mon s={1.6} screen="正解率 99%"/></>,1.1],['ソファ',f=><K.Sofa/>,0.8],['ベッド',f=><K.Bed rot={0.7}/>,0.7],
  ['テレビ',f=><K.TV screen={'ニュース\n速報'} red/>,0.8],['黒板',f=><K.Board black text={'1+1=?'}/>,0.75],['ホワイトボード',f=><K.Board text={'計画A'}/>,0.75],['丸テーブル',f=><><K.Table/><K.Pot p={[0,0.76,0]} s={0.8}/></>,0.9],['ドア',f=><K.Door open={0.5}/>,0.8]],
 [['表情：笑う',f=><K.Doll face="happy" armL={2.6} armR={2.6}/>],['表情：驚く',f=><><K.Doll kind="m" face="surprise" body="#e8e0cc"/><Q.Mark p={[0.5,2.1,0]} t="!"/></>],['表情：怒る',f=><K.Doll kind="m" suit face="angry" armR={1.4}/>],['表情：悲しむ',f=><K.Doll face="sad" body={D.blue} nod={0.25}/>],['表情：怖がる',f=><K.Doll kind="m" coat face="fear" lean={-0.15} armL={1.8} armR={1.8}/>],
  ['表情：眠る',f=><K.Doll kind="old-m" face="sleep" body="#9cc9a0" nod={0.3}/>],['座る',f=><><K.Chair/><K.Doll kind="m" sit p={[0,-0.02,0.05]} body="#e8e0cc"/></>],['食卓',f=><Q.DiningSet steam={f}/>,0.8],['台所・冷蔵庫',f=><><Q.Kitchen w={2.2} p={[-0.3,0,0]}/><Q.Fridge p={[1.4,0,0]}/></>,0.65],['病院のベッド',f=><Q.HospitalBed rot={0.6}/>,0.75]],
 [['会議室',f=><Q.Meeting n={6} len={3.4}/>,0.6],['学校の机',f=><Q.SchoolDesk/>,1.1],['裁判の台',f=><><Q.JudgeBench/><Q.Gavel p={[0.8,1.57,0.1]} s={0.6}/></>,0.6],['駅',f=><Q.Station len={6}/>,0.45],['噴水',f=><Q.Fountain f={f}/>,0.8],
  ['すべり台',f=><Q.Slide rot={0.8}/>,0.8],['電柱と電線',f=><><Q.Pole p={[-1.2,0,0]} h={3}/><Q.Pole p={[1.2,0,0]} h={3}/>{[-0.65,0,0.65].map(z=><Q.Wire key={z} a={[-1.2,2.87,z]} b={[1.2,2.87,z]} sag={0.3}/>)}</>,0.6],['発電所',f=><Q.PowerPlant f={f}/>,0.5],['太陽光・風車',f=><><Q.Solar p={[-0.7,0,0.4]}/><Q.Windmill p={[0.8,0,-0.3]} f={f} h={3}/></>,0.7],['ベルトコンベア',f=><Q.Conveyor len={4} f={f} n={3}/>,0.6]],
 [['飛行機',f=><Q.Plane p={[0,1,0]} rot={0.8} s={0.7}/>],['船',f=><Q.Ship rot={0.7} s={0.7}/>],['惑星',f=><Q.Planet p={[0,1.3,0]} s={0.8}/>,0.8],['人工衛星',f=><Q.Satellite p={[0,1.2,0]} s={0.7}/>],['宇宙飛行士',f=><Q.Astronaut/>],
  ['レンガの壁',f=><Q.Wall w={3} h={1.8} broken/>,0.7],['バリケード',f=><Q.Barricade/>],['お墓',f=><Q.Grave text="人類"/>,1.2],['ガラスのドーム',f=><><Q.GlassDome r={1.3}/><K.House s={0.5}/></>,0.9],['地図とピン',f=><Q.MapBoard w={2.8} pins={[[0.86,0.36,D.red],[0.2,0.36,D.blue],[0.52,0.3,D.yel]]}/>,0.7]],
 [['大きな画面',f=><Q.BigScreen w={2.8} h={1.7}/>,0.7],['新聞',f=><Q.Newspaper/>,1.1],['カメラ・マイク',f=><><Q.TVCamera p={[-0.5,0,0]} rot={0.4}/><Q.Mic p={[0.6,0,0]}/></>,0.85],['ATM',f=><Q.ATM/>,0.85],['トロフィー・王冠',f=><><Q.Trophy p={[-0.5,0,0]} s={1.2}/><Q.Crown p={[0.6,0.2,0]} s={1.3}/></>],
  ['盾',f=><Q.Shield s={0.9}/>],['爆弾・爆発',f=><><Q.Bomb p={[-0.7,0,0]} f={f}/><Q.Boom p={[0.8,0,0]} t={0.3} s={0.6}/></>,0.9],['火',f=><Q.Fire s={1.5} f={f}/>],['ドミノ',f=><Q.Domino n={7} fall={0.45} p={[-1.2,0,0]}/>,0.9],['チェス・サイコロ',f=><><Q.ChessPiece p={[-0.7,0,0]} kind="king"/><Q.ChessPiece p={[-0.1,0,0.2]} c="#4b4a52"/><Q.Dice p={[0.7,0,0]}/></>,1.1]],
];
export const catPages=PAGES.length;
const CAM=[0,14.5,19],LOOK=[0,0.4,0.3],FOV=30;
export const DCat:React.FC<{page:number}>=({page})=>{const f=useCurrentFrame()+40;const items=PAGES[page];
  const pos=(i:number)=>[(i%5-2)*4.1,0,(Math.floor(i/5)-0.5)*5.6-0.6];
  return <AbsoluteFill><K.DStage cam={CAM} look={LOOK} fov={FOV} tilt={0} area={16}><K.BaseBoard w={23} d={12.5} kind="wood"/>{items.map((it,i)=>{const p=pos(i);return <group key={i} position={p as any} scale={(it[2]??1)*1.25} rotation={[0,-0.25,0]}>{it[1](f)}</group>;})}</K.DStage>
    {items.map((it,i)=>{const p=pos(i);const n=K.proj3(CAM,LOOK,FOV,[p[0],0,p[2]+2.3]);return <div key={i} style={{position:'absolute',left:n[0],top:n[1],transform:'translate(-50%,-50%)',fontFamily:SANS,fontWeight:900,fontSize:30,color:'#3a2a1a',background:'rgba(255,253,246,.92)',padding:'4px 18px',borderRadius:8,whiteSpace:'nowrap'}}>{it[0]}</div>;})}
    <div style={{position:'absolute',left:40,top:28,fontFamily:SANS,fontWeight:900,fontSize:34,color:'#3a2a1a'}}>部品カタログ {page+1}/{PAGES.length}</div></AbsoluteFill>;};
