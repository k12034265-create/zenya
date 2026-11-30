// 2Dの共通部品の見本（3Dの部屋の上に重ねる）
import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import * as K from './DKit';
import * as V from './DKit4';
import * as O from './DKit4o';
export const DDemo4:React.FC<{v:number}>=({v})=>{const f=useCurrentFrame()+60;const cam=[6.5,5.2,10],look=[0,1.2,0];
  return <AbsoluteFill><K.DStage cam={cam} look={look} fov={32} tilt={3}><K.BaseBoard w={16} d={10}/><V.GraphBoard p={[-2.2,0,-1]} prog={0.85} rider="car" title="売上の伸び" s={0.9}/><V.Gears p={[3,0,-1.5]} s={0.6} spin={f*0.03}/><K.Doll p={[0.8,0,1.2]} kind="m" glasses armR={1.2}/><V.LedSign p={[2.6,0,1.6]} s={0.5} tab="料金"/></K.DStage>
    <O.YearBadge year="2026" sub="11月"/><O.ChapterTag n={2} total={5} title="お金はどこから来る？"/>
    {v===1&&<><O.PersonCard name="山田 花子" role="架空の研究者（見本）" note="名前と肩書は例"/><O.DefCard y={640} word="用語カード" en="DEFINITION" body={'専門用語が初めて出たら、この札で1行説明する'}/><O.HudGauge v={0.62} top="目標" val="62%"/></>}
    {v===2&&<><O.QuoteCard y={200} text="「引用はこのカードに入れて、話者と日付を必ず書く」" orig="Quotes go here with speaker and date." who="話者の名前" when="2026年11月"/><O.HudAccount title="今の残高" amount="306万円" diff="+12.4%"/><O.BigNum y={720} size={170} text="81倍" sub="2年足らずで"/></>}
    {v===3&&<><O.HudCountdown sec={71*3600+59*60+58}/><O.BigNum y={500} size={190} text="3300人に1人" c="#ffffff" sub="身近な数に置き換える"/></>}
  </AbsoluteFill>;};
