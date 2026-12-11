// 人の部品・改良版（Person2）の見本帳と動きの見本。入口 indexPeople2.ts
//  静止画：P2-Jobs（職業12人）/ P2-OldNew（旧と新の並べ比べ）/ P2-Hands（手の形）/ P2-Faces0..3 / P2-Hair0..2 / P2-Outfit0..1 / P2-Body / P2-Acc0..1 / P2-Pose0..4
//  動画：P2-Motion（約48秒・1080p・BGMつき）
import React from 'react';
import {AbsoluteFill,useCurrentFrame,getInputProps,Composition,Audio,staticFile,Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {SOFT,SoftStage,SoftCam,ramp,RBox,Shade} from './SoftKit';
import {Person2,Crowd2,PPL,Hand2,FACES2,HAIRS2,OUTFITS,POSE2_NEW,Cart2,Face2Kind,Hair2Style,Outfit,Pose2Name,Grip,Person2Props} from './Person2';
import {Person as OldPerson} from './TownKit';
import {Chair,CHAIR_SEAT,PERSON_S} from './LifeKit';
import {Desk,DESK_TOP,Whiteboard} from './RoomKit';
import {DesktopPC} from './InfraKit';
import {Microscope} from './StoryKit';
import {Road,Tree,Bench,StreetLamp,Building,Shop,House} from './TownKit';
import {TextRoot} from './TextFit';
import {SceneLint,HtmlLint} from './SceneLint';

const FPS=30;const LINT=!!(getInputProps() as any).lint;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';
const GL={antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.0};
const Tag:React.FC<{text:string}>=({text})=><div style={{position:'absolute',left:'3%',top:'3.5%',padding:'6px 18px',borderRadius:8,background:'rgba(255,255,255,0.92)',fontFamily:SANS,fontWeight:800,fontSize:34,color:SOFT.INK,whiteSpace:'nowrap'}}>{text}</div>;

// ---------- 見本帳（1列に並べる） ----------
type Item={label:string,el:(x:number)=>any};
const Sheet:React.FC<{title:string,items:Item[],gap?:number,y?:number,fov?:number,dist?:number,camY?:number,labelY?:number,t?:number}>=({title,items,gap=0.3,y=0.34,fov=24,dist,camY,labelY=0.9})=>{
  const n=items.length;const W=(n-1)*gap+gap*1.1;const tanH=Math.tan(fov/2*Math.PI/180)*16/9;const D=dist??(W/2)/tanH;
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={GL} camera={{fov,position:[0,y,D],near:0.02,far:200}}>
      <SoftCam pos={[0,camY??y,D]} look={[0,y,0]} fov={fov}/>
      <SoftStage floor="#ece3d6">{items.map((it,i)=><group key={i}>{it.el((i-(n-1)/2)*gap)}</group>)}</SoftStage>
      {LINT&&<SceneLint s={0} tag={title}/>}
    </ThreeCanvas>
    <TextRoot><Tag text={title}/>
      {items.map((it,i)=>{const x=(i-(n-1)/2)*gap;const sx=0.5+x/(2*D*tanH);return <div key={i} style={{position:'absolute',left:`${sx*100}%`,top:`${labelY*100}%`,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:700,fontSize:n>9?20:24,color:SOFT.INK,whiteSpace:'nowrap'}}>{it.label}</div>;})}
      {LINT&&<HtmlLint s={0} tag="文字"/>}
    </TextRoot>
  </AbsoluteFill>;};
const P=(x:number,q:Person2Props)=><Person2 at={[x,0,0]} t={1.3} {...q}/>;

// 職業12人（Gemini の見本と同じ並び）
const JOBS:Item[]=[
  {label:'会社員',el:x=>P(x,{outfit:'suit',hairStyle:'side',pose:'laptop',face:'smile',lanyard:true})},
  {label:'研究者',el:x=>P(x,{outfit:'labcoat',cloth:'#7cc47f',top:'#f7f7f4',hairStyle:'pony',hair:PPL.HAIR[2],goggles:'up',pose:'pipette',skirt:'#3b3f4a'})},
  {label:'医師',el:x=>P(x,{outfit:'labcoat',hairStyle:'side',stethoscope:true,pose:'point',face:'smile',pants:'#2f3a4e',shoes:'leather'})},
  {label:'看護師',el:x=>P(x,{outfit:'scrubs',hairStyle:'bob',hair:PPL.HAIR[1],pose:'present',face:'smile',lanyard:true})},
  {label:'作業員',el:x=>P(x,{outfit:'work',vest:true,hat:'hardhat',pose:'thumbsUp',skin:PPL.SKIN[3],build:'stocky'})},
  {label:'店員',el:x=>P(x,{outfit:'apron',top:'#f2efe8',accent:'#3f8a4f',hairStyle:'bob',hair:PPL.HAIR[2],face:'happy',pose:'sitIdle',pants:'#4a5f86'})},
  {label:'学生',el:x=>P(x,{outfit:'hoodie',top:'#e98a5a',hairStyle:'spiky',hair:PPL.HAIR[2],backpack:'#2f3a4e',pose:'peace',pants:'#4a5f86',age:'teen'})},
  {label:'小学生',el:x=>P(x,{age:'kid',outfit:'blazer',top:'#2f3a4e',accent:'#c4373d',bottom:'shorts',pants:'#2f3a4e',hat:'schoolhat',backpack:'#c4373d',pose:'wave2',face:'open',shoes:'leather'})},
  {label:'赤ちゃんを抱く親',el:x=>P(x,{outfit:'cardigan',top:'#f2e6d6',cloth:'#f2e6d6',skirt:'#e7a3b0',bottom:'longSkirt',hairStyle:'bob',hair:PPL.HAIR[1],pose:'carryBaby',shoes:'pumps',shoeColor:'#e7a3b0'})},
  {label:'中年男性',el:x=>P(x,{outfit:'sweater',top:'#b98a4a',accent:'#7a4a2b',build:'heavy',hairStyle:'receding',hair:PPL.HAIR[1],beard:'mustache',glasses:'square',pose:'hips',pants:'#6b4a35',shoes:'leather',shoeColor:'#5a3a26'})},
  {label:'祖母',el:x=>P(x,{age:'old',outfit:'cardigan',top:'#b79be0',hairStyle:'perm',bottom:'longSkirt',skirt:'#9a8fb0',cane:true,face:'happy',shoes:'pumps',shoeColor:'#8a7f9e'})},
  {label:'ランナー',el:x=>P(x,{outfit:'sport',top:'#e86a6a',pants:'#2f3a4e',hairStyle:'spiky',hat:'headband',hatColor:'#3fa0c6',run:2.0,face:'determined',watch:true,skin:PPL.SKIN[3]})},
];
const OLDNEW:Item[]=[
  ...[0,1,2,3,4].map(i=>({label:'旧',el:(x:number)=><OldPerson at={[x,0,0]} {...([{cloth:'#6fb3d2'},{cloth:'#b79be0',hairStyle:'long',skirt:'#e86a6a'},{cloth:'#e9e4da',old:true},{cloth:'#f3d36b',kid:true},{cloth:'#3f6aa0',pose:'point'}] as any)[i]} t={1}/>})),
  ...[0,1,2,3,4].map(i=>({label:'新',el:(x:number)=>P(x,([{top:'#6fb3d2',hairStyle:'short'},{top:'#b79be0',hairStyle:'long',skirt:'#e86a6a'},{top:'#e9e4da',age:'old',outfit:'cardigan'},{top:'#f3d36b',age:'kid'},{outfit:'suit',pose:'point',hairStyle:'side'}] as Person2Props[])[i])})),
];
const faceItems=(a:number,b:number):Item[]=>FACES2.slice(a,b).map((f,i)=>({label:({smile:'にっこり',happy:'うれしい',open:'大笑い',flat:'まじめ',wink:'ウインク',angry:'怒り',sad:'悲しい',cry:'泣く',surprised:'驚き',laugh:'爆笑',smirk:'にやり',sleepy:'眠い',blush:'照れ',worried:'心配',scared:'こわい',determined:'決意',thinking:'考え中',talk:'話す',proud:'得意',confused:'困惑',shout:'叫ぶ',focus:'集中',relieved:'ほっとする',tired:'疲れ',awe:'見とれる',jito:'ジト目',coldSweat:'冷や汗',idea:'ひらめき',blank:'虚無'} as any)[f],
  el:(x:number)=>P(x,{face:f as Face2Kind,hairStyle:(['short','bob','side','pony','curly','bangs','spiky'] as Hair2Style[])[i%7],hair:PPL.HAIR[i%4],skin:PPL.SKIN[i%6],top:PPL.CLOTH[i%12],t:1.37})}));
const HL:Record<string,string>={short:'短髪',side:'七三',bangs:'ぱっつん',spiky:'つんつん',curly:'くせ毛',afro:'アフロ',buzz:'坊主',bob:'ボブ',long:'ロング',wavy:'ゆるふわ',pony:'ポニーテール',braid:'三つ編み',bun:'おだんご',twin:'ツイン',manbun:'後ろで結ぶ',perm:'パーマ（年配）',receding:'おでこ広め',bald:'はげ'};
const hairItems=(a:number,b:number):Item[]=>HAIRS2.slice(a,b).map((h,i)=>({label:HL[h],el:(x:number)=><group><Person2 at={[x-0.05,0,0]} rotY={0.6} hairStyle={h as Hair2Style} hair={PPL.HAIR[(i+a)%6]} top={PPL.CLOTH[(i+a+3)%12]} age={h==='perm'||h==='receding'?'old':'adult'}/></group>}));
const OL:Record<string,string>={tee:'Tシャツ',longTee:'長そで',polo:'ポロシャツ',sweater:'セーター',shirt:'シャツ',shirtTie:'シャツ＋ネクタイ',suit:'スーツ',blazer:'制服ブレザー',labcoat:'白衣',scrubs:'医療着',work:'作業着',hoodie:'パーカー',apron:'エプロン',cardigan:'カーディガン',dress:'ワンピース',sport:'運動着',coat:'コート',kimono:'着物'};
const outfitItems=(a:number,b:number):Item[]=>OUTFITS.slice(a,b).map((o,i)=>({label:OL[o],el:(x:number)=>P(x,{outfit:o as Outfit,top:o==='suit'||o==='labcoat'||o==='scrubs'||o==='work'?undefined:PPL.CLOTH[(i+a)%12],hairStyle:o==='dress'||o==='kimono'||o==='cardigan'?'bun':'short',bottom:o==='dress'||o==='kimono'?'none':undefined,accent:o==='kimono'?'#d9a33b':undefined,rotY:0.25})}));
const BODY:Item[]=[
  {label:'細身',el:x=>P(x,{build:'slim',top:PPL.CLOTH[1]})},{label:'ふつう',el:x=>P(x,{build:'normal',top:PPL.CLOTH[3]})},{label:'ぽっちゃり',el:x=>P(x,{build:'heavy',top:PPL.CLOTH[2]})},{label:'がっしり',el:x=>P(x,{build:'stocky',top:PPL.CLOTH[6]})},
  {label:'背が高い',el:x=>P(x,{height:1.12,top:PPL.CLOTH[4]})},{label:'幼児',el:x=>P(x,{age:'toddler',top:PPL.CLOTH[5],hairStyle:'twin',hair:PPL.HAIR[2]})},{label:'子供',el:x=>P(x,{age:'kid',top:PPL.CLOTH[0],bottom:'shorts'})},
  {label:'中高生',el:x=>P(x,{age:'teen',outfit:'blazer',top:'#2f3a4e',skirt:'#5a6270',hairStyle:'long'})},{label:'大人',el:x=>P(x,{top:PPL.CLOTH[9]})},{label:'老人',el:x=>P(x,{age:'old',outfit:'cardigan',top:'#9a8f7a',cane:true,hairStyle:'bald'})},
];
const ACC:Item[][]=[[
  {label:'キャップ',el:x=>P(x,{hat:'cap'})},{label:'ヘルメット',el:x=>P(x,{hat:'hardhat',outfit:'work'})},{label:'ニット帽',el:x=>P(x,{hat:'beanie',outfit:'coat',top:'#6b4a35'})},{label:'手術帽＋マスク',el:x=>P(x,{hat:'surgical',mask:true,outfit:'scrubs'})},
  {label:'つば広帽',el:x=>P(x,{hat:'sunhat',outfit:'dress',top:'#f3d36b',bottom:'none',hairStyle:'long'})},{label:'ヘアバンド',el:x=>P(x,{hat:'headband',outfit:'sport'})},{label:'通学帽',el:x=>P(x,{hat:'schoolhat',age:'kid',backpack:'#c4373d'})},{label:'コック帽',el:x=>P(x,{hat:'chef',outfit:'apron',top:'#f7f7f4',accent:'#3b3f4a'})},{label:'ナースキャップ',el:x=>P(x,{hat:'nurse',outfit:'scrubs',top:'#f4b8c8',hairStyle:'bun'})},
],[
  {label:'丸めがね',el:x=>P(x,{glasses:'round'})},{label:'四角めがね',el:x=>P(x,{glasses:'square',outfit:'shirtTie'})},{label:'ゴーグル',el:x=>P(x,{goggles:true,outfit:'labcoat'})},{label:'ヘッドセット',el:x=>P(x,{headset:true,outfit:'polo',top:'#3f6aa0'})},{label:'名札',el:x=>P(x,{lanyard:true,outfit:'shirt'})},
  {label:'あごひげ',el:x=>P(x,{beard:'beard',hairStyle:'side',hair:PPL.HAIR[1]})},{label:'口ひげ',el:x=>P(x,{beard:'mustache',hairStyle:'receding',age:'old'})},{label:'無精ひげ',el:x=>P(x,{beard:'stubble',hairStyle:'buzz'})},{label:'リュック',el:x=>P(x,{backpack:true,rotY:2.4})},{label:'手さげかばん',el:x=>P(x,{bag:true,outfit:'suit'})},
]];
const PL:Record<string,string>={raiseHand:'手を挙げる',present:'説明する',talk:'身振りで話す',whiteboard:'ボードに書く',pipette:'ピペット',pushCart:'カートを押す',operate:'パネル操作',kneel:'片ひざ',crouch:'しゃがむ',pickUp:'拾う',lookUp:'見上げる',shadeEyes:'遠くを見る',scared:'こわがる',worried:'頭を抱える',thumbsUp:'いいね',peace:'ピース',pointUp:'上を指す',pray:'手を合わせる',stretch:'のび',yawn:'あくび',hug:'抱きしめる',holdHand:'手をつなぐ',holdHandUp:'子が手をのばす',carryBaby:'赤ちゃんを抱く',holdSign:'プラカード',selfie:'自撮り',speech:'マイクで話す',callOut:'呼びかける',laptop:'ノートPC',clipboard:'記録する',microscope:'のぞきこむ',tool:'工具',cheerJump:'喜んで跳ぶ',lean:'もたれる',wave2:'手を振る',celebrate:'ばんざい'};
const poseItems=(a:number,b:number):Item[]=>POSE2_NEW.slice(a,b).map((ps,i)=>({label:PL[ps],el:(x:number)=><group>
  <Person2 at={[x,0,0]} rotY={['pushCart','kneel','crouch','pickUp','microscope','tool','lean','pipette'].includes(ps)?0.55:0.15} pose={ps as Pose2Name} t={1.1+i*0.37} top={PPL.CLOTH[(i+a)%12]} hairStyle={(['short','bob','side','pony','curly','bangs','spiky'] as Hair2Style[])[(i+a)%7]} hair={PPL.HAIR[(i+a)%5]} skin={PPL.SKIN[(i+a)%6]}
    outfit={ps==='pipette'||ps==='microscope'?'labcoat':ps==='tool'||ps==='operate'?'work':ps==='speech'||ps==='laptop'?'suit':undefined}/>
  {ps==='pushCart'&&<Cart2 at={[x+0.17*Math.sin(0.55),0,0.17*Math.cos(0.55)]} rotY={0.55}/>}
  {ps==='holdHand'&&<Person2 at={[x-0.35*Math.cos(0.15),0,0.35*Math.sin(0.15)]} rotY={0.15} age="kid" pose="holdHandUp" top="#f3d36b" hairStyle="twin" hair={PPL.HAIR[2]}/>}
  {ps==='microscope'&&<group><RBox w={0.16} h={0.2} d={0.12} r={0.01} at={[x+0.21*Math.sin(0.55),0,0.21*Math.cos(0.55)]} rotY={0.55} color="#d9dde2" shadow={false}/><Microscope at={[x+0.21*Math.sin(0.55),0.2,0.21*Math.cos(0.55)]} rotY={0.55+Math.PI} s={0.4}/></group>}
</group>}));

const HANDS:[Grip,string][]=[['open','開く'],['relax','ふつう'],['fist','にぎる'],['hold','持つ'],['point','指さす'],['thumbsUp','いいね'],['peace','ピース'],['flat','まっすぐ'],['pinch','つまむ']];
const HandSheet:React.FC=()=><AbsoluteFill style={{background:SOFT.SKY}}>
  <ThreeCanvas width={1920} height={1080} gl={GL} camera={{fov:30,position:[0,0,1.2],near:0.01,far:50}}>
    <SoftCam pos={[0,0.02,0.75]} look={[0,0.02,0]} fov={30}/>
    <color attach="background" args={['#efe6d8']}/><hemisphereLight args={['#fff6ea','#b89c7c',1.35]}/><directionalLight position={[3,5,6]} intensity={1.6}/>
    {HANDS.map(([g],i)=><group key={g} position={[(i-4)*0.075,0.06,0]} rotation={[0.2,-0.6,0.0]} scale={1}><Hand2 q={1} skin={PPL.SKIN[1+(i%4)]} grip={g}/></group>)}
    {HANDS.map(([g],i)=><group key={'L'+g} position={[(i-4)*0.075,-0.06,0]} rotation={[0.2,0.6,0]}><Hand2 q={-1} skin={PPL.SKIN[1+(i%4)]} grip={g}/></group>)}
  </ThreeCanvas>
  <TextRoot><Tag text="手（5本指）：右手（上）と左手（下）の9つの形"/>
    {HANDS.map(([,l],i)=><div key={l} style={{position:'absolute',left:`${50+((i-4)*0.075)/(2*0.75*Math.tan(15*Math.PI/180)*16/9)*100}%`,top:'86%',transform:'translateX(-50%)',fontFamily:SANS,fontWeight:700,fontSize:26,color:SOFT.INK,whiteSpace:'nowrap'}}>{l}</div>)}
  </TextRoot></AbsoluteFill>;

// ---------- 動きの見本（6場面×8秒） ----------
const SC=8;export const P2_MOTION_DUR=6*SC*FPS;
const S=PERSON_S;
const step=(s:number,k=1)=>2*0.24*k*Math.sin(0.45)*s; // 1歩の長さ
const wph=(dist:number,s=S,k=1)=>dist/(2*step(s,k))*Math.PI*2; // 進んだ距離→歩く位相
const MoScene:React.FC<{sc:number,t:number}>=({sc,t})=>{
  if(sc===0){ // 町の通り：歩く人（両方向）・走る人・親子で手をつなぐ・自撮り。歩く人どうし・木と重ならない列に分ける
    return <group>
      <Road len={30} w={3.2} at={[0,0,-3.6]}/>
      <RBox w={30} h={0.12} d={5} r={0.02} at={[0,0,0.5]} color="#d9d3c7" shadow={false}/>
      {[-6,-2.5,1.5,5].map((x,i)=><Tree key={i} at={[x,0.12,-1.45]} seed={i} s={1.4}/>)}
      {[-7,-3,1,4.5,8].map((x,i)=><Building key={'b'+i} at={[x,0,-6.2]} w={2.6} d={2} h={3+i%3*1.2} floors={6+i%3*2} wall={['#f3e7d6','#dfe7ea','#e9dcc6'][i%3]}/>)}
      <Person2 at={[-3+t*1.25,0.12,0.15]} rotY={Math.PI/2} s={S} walk={wph(t*1.25)} outfit="suit" hairStyle="side" bag t={t}/>
      <Person2 at={[2.5-t*1.1,0.12,-0.55]} rotY={-Math.PI/2} s={S} walk={wph(t*1.1)} outfit="coat" top="#8a6b55" hairStyle="long" hair={PPL.HAIR[1]} skirt="#3b3f4a" shoes="pumps" t={t}/>
      <Person2 at={[-7+t*2.6,0.12,0.85]} rotY={Math.PI/2} s={S} run={wph(t*2.6)*0.5} outfit="sport" top="#e86a6a" hat="headband" face="determined" t={t}/>
      <Person2 at={[3.2-t*0.7,0.12,2.45]} rotY={-Math.PI/2} s={S} walk={wph(t*0.7)} pose="holdHand" outfit="cardigan" top="#5aa39a" hairStyle="bob" hair={PPL.HAIR[2]} t={t}/>
      <Person2 at={[3.2-t*0.7,0.12,2.45-0.35*S]} rotY={-Math.PI/2} s={S} walk={wph(t*0.7,S,0.62)} age="kid" pose="holdHandUp" top="#f3d36b" hairStyle="twin" hair={PPL.HAIR[2]} bottom="shorts" t={t}/>
      <Person2 at={[3.3,0.12,-0.9]} rotY={0.2} s={S} pose="selfie" age="teen" outfit="hoodie" top="#b79be0" hairStyle="pony" backpack="#3b3f4a" t={t}/>
      <Person2 at={[4.2,0.12,-0.8]} rotY={-0.35} s={S} pose="peace" age="teen" outfit="tee" top="#6fb3d2" hairStyle="spiky" t={t}/>
    </group>;}
  if(sc===1){ // 会社：ボードに書く→ふり向いて説明・パソコン入力・うなずく・手を挙げる
    const xs=[-0.6,0.4,1.4];const wr=t<4;const ry=wr?-Math.PI/2:-Math.PI/2+ (Math.PI)*0+ ramp(t,4,4.8)*(-Math.PI/2+0.25-(-Math.PI/2))+ramp(t,4,4.8)*Math.PI/2*0;
    return <group>
      <RBox w={9} h={0.02} d={7} r={0.005} at={[0,0,0]} color="#cfd6dc" shadow={false}/>
      <Whiteboard at={[-2.7,0,0.4]} rotY={Math.PI/2} w={1.6} h={1.0}/>
      <Person2 at={[-2.15,0.02,0.75]} rotY={wr?-Math.PI/2:-Math.PI/2+ramp(t,4,4.8)*(Math.PI-0.35)} s={S} pose={wr?'whiteboard':'present'} from={wr?'none':'whiteboard'} blend={wr?ramp(t,0,0.8):ramp(t,4,4.8)} outfit="shirtTie" accent={PPL.TIE[1]} hairStyle="side" t={t} lanyard/>
      {xs.map((x,i)=><group key={i}><Desk at={[x,0,0.2]} w={0.9} d={0.6}/><DesktopPC at={[x,DESK_TOP,0.1]} on={1}/>
        <Chair at={[x,0.02,0.85]} rotY={Math.PI}/>
        <Person2 at={[x,0.02,0.8]} rotY={Math.PI} s={S} sit={CHAIR_SEAT} pose={i===1&&t>5?'raiseHand':i===2?'nodYes':'typing'} from={i===1&&t>5?'typing':'none'} blend={i===1&&t>5?ramp(t,5,5.6):1} t={t+i}
          outfit={(['cardigan','shirt','polo'] as Outfit[])[i]} top={['#f2e6d6','#f4f6f8','#5aa39a'][i]} hairStyle={(['bob','short','curly'] as Hair2Style[])[i]} hair={PPL.HAIR[i+1]} skin={PPL.SKIN[i+1]} skirt={i===0?'#3b4252':undefined} glasses={i===2}/></group>)}
    </group>;}
  if(sc===2){ // 研究室：ピペット・顕微鏡・記録（台の向こうから見る）
    return <group>
      <RBox w={9} h={0.02} d={7} r={0.005} at={[0,0,0]} color="#e3ebee" shadow={false}/>
      <RBox w={2.4} h={0.9} d={0.7} r={0.02} at={[0,0,-0.6]} color="#f1f3f4"/>
      <Microscope at={[0.6,0.9,-0.5]} rotY={0} s={1.1}/>
      <Person2 at={[-0.55,0.02,0.02]} rotY={Math.PI} s={S} pose="pipette" outfit="labcoat" cloth="#6fb3d2" top="#f7f7f4" goggles hairStyle="pony" hair={PPL.HAIR[3]} t={t}/>
      <Person2 at={[0.6,0.02,0.05]} rotY={Math.PI} s={S} pose="microscope" outfit="labcoat" cloth="#e86a6a" top="#f7f7f4" hairStyle="buzz" t={t}/>
      <Person2 at={[1.75,0.02,-0.2]} rotY={-2.4} s={S} pose="clipboard" outfit="labcoat" glasses="square" hairStyle="receding" age="old" t={t} face={t>5?'surprised':'focus'}/>
    </group>;}
  if(sc===3){ // 工事・倉庫：箱を運ぶ・工具・パネル操作・カート
    return <group>
      <RBox w={12} h={0.02} d={8} r={0.005} at={[0,0,0]} color="#cdc6b8" shadow={false}/>
      <RBox w={1.0} h={1.2} d={0.4} r={0.02} at={[1.6,0,-1.2]} color="#5a6270"/>
      <RBox w={0.7} h={0.3} d={0.05} r={0.01} at={[1.6,0.85,-0.99]} color="#2b3442" shadow={false}/>
      <Person2 at={[1.6,0.02,-0.55]} rotY={Math.PI} s={S} pose="operate" outfit="work" hat="hardhat" vest t={t}/>
      <Person2 at={[-3.2+t*0.7,0.02,0.2]} rotY={Math.PI/2} s={S} walk={wph(t*0.7)} pose="carryBox" outfit="work" top={PPL.WORK[2]} hat="hardhat" hatColor="#f2f2f2" t={t}/>
      <Person2 at={[-0.4,0.02,-0.9]} rotY={0.4} s={S} pose="tool" outfit="work" top={PPL.WORK[1]} vest hat="hardhat" build="stocky" skin={PPL.SKIN[4]} t={t}/>
      <group position={[3.0-t*0.45,0,1.7]}><Person2 at={[0,0.02,0]} rotY={-Math.PI/2} s={S} walk={wph(t*0.45)} pose="pushCart" outfit="apron" top="#f2efe8" accent="#c4373d" hairStyle="bun" hair={PPL.HAIR[1]} t={t}/>
        <Cart2 at={[-0.17*S,0.02,0]} rotY={-Math.PI/2} s={S}/></group>
    </group>;}
  if(sc===4){ // 公園：赤ちゃんを抱く・跳んで喜ぶ子・杖の祖母・ベンチで本
    return <group>
      <RBox w={14} h={0.02} d={10} r={0.005} at={[0,0,0]} color="#b9d49a" shadow={false}/>
      {[-3,-1.2,2.4,4].map((x,i)=><Tree key={i} at={[x,0,-2.2-i%2*0.6]} seed={i+3} s={1.5}/>)}
      <Bench at={[1.4,0,-0.6]}/>
      <Person2 at={[-0.9,0.02,0.1]} rotY={0.3} s={S} pose="carryBaby" outfit="dress" top="#e7a3b0" bottom="none" hairStyle="long" hair={PPL.HAIR[1]} shoes="pumps" t={t}/>
      <Person2 at={[0.0,0.02,0.5]} rotY={-0.2} s={S} age="kid" pose="cheerJump" outfit="tee" top="#f2a65a" bottom="shorts" hairStyle="spiky" t={t}/>
      <Person2 at={[-2.6+t*0.25,0.02,0.9]} rotY={Math.PI/2} s={S} age="old" walk={wph(t*0.25)*1.4} cane outfit="cardigan" top="#b79be0" hairStyle="perm" bottom="longSkirt" skirt="#8a7f9e" t={t}/>
      <Person2 at={[1.4,0.02,-0.55]} s={S} sit={0.45} pose="readBook" outfit="sweater" top="#5aa39a" glasses hairStyle="curly" hair={PPL.HAIR[0]} skin={PPL.SKIN[5]} t={t}/>
    </group>;}
  // sc===5 動きのつなぎ：1人がなめらかに動きを変える
  const seq:Pose2Name[]=['wave2','think','raiseHand','thumbsUp','scared','worried','celebrate','kneel'];const k=Math.min(seq.length-1,Math.floor(t/1.0));const bl=ramp(t-k,0,0.45);
  return <group>
    <RBox w={10} h={0.02} d={8} r={0.005} at={[0,0,0]} color="#e2d6c4" shadow={false}/>
    <Person2 at={[0,0.02,0]} rotY={0.25} s={S} pose={seq[k]} from={k>0?seq[k-1]:'none'} blend={bl} outfit="polo" top="#3f6aa0" hairStyle="side" t={t}/>
    <Person2 at={[-0.8,0.02,-0.5]} rotY={0.5} s={S} pose={t<4?'crouch':'pickUp'} from={t<4?'none':'crouch'} blend={t<4?ramp(t,0.5,1.5):ramp(t,4,5)} outfit="hoodie" top="#7cc47f" age="teen" hairStyle="bangs" hair={PPL.HAIR[3]} t={t}/>
    <Person2 at={[0.85,0.02,-0.45]} rotY={-0.4} s={S} pose={t<4?'talk':'nodYes'} t={t} outfit="blazer" top="#5a6270" skirt="#3b3f4a" hairStyle="braid" hair={PPL.HAIR[1]}/>
  </group>;};
const MCAM:[number[],number[],number[],number[],number][]=[
  [[0.0,1.9,7.4],[2.0,1.9,7.2],[0.0,0.9,0.6],[2.0,0.9,0.6],40],
  [[1.6,2.7,-2.6],[0.4,2.6,-2.9],[-0.5,0.8,0.6],[-0.4,0.8,0.6],42],
  [[1.3,2.0,-3.4],[0.3,1.9,-3.3],[0.3,1.0,0],[0.2,1.0,0],38],
  [[3.4,2.6,5.0],[1.8,2.4,5.4],[0.2,0.8,0],[-0.3,0.8,0],40],
  [[1.8,1.6,4.6],[0.0,1.5,4.8],[-0.4,0.8,0],[-0.6,0.8,0],38],
  [[0.6,1.4,3.6],[-0.3,1.3,3.5],[0,0.9,-0.2],[0,0.9,-0.2],34],
];
const ML=['町：歩く・走る・手をつなぐ・自撮り','会社：ボードで説明・入力・手を挙げる','研究室：ピペット・顕微鏡・記録','現場：運ぶ・工具・パネル・カート','公園：赤ちゃん・跳ぶ子・杖・読書','動きのつなぎ：表情と手の形もいっしょに変わる'];
const mix=(a:number[],b:number[],k:number)=>a.map((v,i)=>v+(b[i]-v)*k);
export const P2Motion:React.FC=()=>{const f=useCurrentFrame();const s=f/FPS;const sc=Math.min(5,Math.floor(s/SC));const t=s-sc*SC;const c=MCAM[sc];const k=ramp(t,0,SC);
  const cut=[1,2,3,4,5].map(i=>1-Math.min(1,Math.abs(s-i*SC)/0.2)).reduce((a,b)=>Math.max(a,b),0);const END=P2_MOTION_DUR/FPS;
  return <AbsoluteFill style={{background:SOFT.SKY}}>
    <ThreeCanvas width={1920} height={1080} gl={GL} camera={{fov:40,position:[0,2,8],near:0.05,far:150}}>
      <SoftCam pos={mix(c[0],c[1],k)} look={mix(c[2],c[3],k)} fov={c[4]}/>
      <SoftStage floor={sc===0?'#c9c2b6':'#e8dccb'} size={60}><MoScene sc={sc} t={t}/></SoftStage>
      {LINT&&<SceneLint s={s} tag={'3D '+ML[sc]}/>}
    </ThreeCanvas>
    <AbsoluteFill style={{background:SOFT.SKY,opacity:cut}}/>
    <TextRoot><Tag text={'人の部品（改良版）　'+ML[sc]}/>{LINT&&<HtmlLint s={s} tag="文字"/>}</TextRoot>
    <Audio src={staticFile('p2bgm.mp3')} volume={(fr:number)=>{const tt=fr/FPS;const base=tt<30?0.16:tt<32?0.16-(tt-30)/2*0.07:0.09;return base*Math.min(1,tt/1.0)*Math.min(1,Math.max(0,(END-tt)/2.0));}}/>
  </AbsoluteFill>;};

const ST:[string,()=>any][]=[
  ['P2-Jobs',()=><Sheet title="職業12人（Geminiの見本と同じ並び）" items={JOBS} gap={0.3}/>],
  ['P2-OldNew',()=><Sheet title="旧（左5人）と改良版（右5人）の並べ比べ" items={OLDNEW} gap={0.27}/>],
  ['P2-Hands',()=><HandSheet/>],
  ...[0,1,2,3,4].map(i=>[`P2-Faces${i}`,()=><Sheet title={`表情29種（${i+1}/5）`} items={faceItems(i*6,Math.min(29,i*6+6))} gap={0.22} y={0.56} fov={20} labelY={0.84}/>] as [string,()=>any]),
  ...[0,1,2].map(i=>[`P2-Hair${i}`,()=><Sheet title={`髪型18種（${i+1}/3）`} items={hairItems(i*6,i*6+6)} gap={0.3} y={0.5} fov={20} labelY={0.86}/>] as [string,()=>any]),
  ...[0,1].map(i=>[`P2-Outfit${i}`,()=><Sheet title={`服18種（${i+1}/2）`} items={outfitItems(i*9,i*9+9)} gap={0.28}/>] as [string,()=>any]),
  ['P2-Body',()=><Sheet title="体型4種・背の高さ・年齢5段階" items={BODY} gap={0.28}/>],
  ...[0,1].map(i=>[`P2-Acc${i}`,()=><Sheet title={i?'小物・ひげ・かばん':'帽子9種'} items={ACC[i]} gap={0.27}/>] as [string,()=>any]),
  ...[0,1,2,3,4,5].map(i=>[`P2-Pose${i}`,()=><Sheet title={`新しい動き36種（${i+1}/6）`} items={poseItems(i*6,i*6+6)} gap={i===3?0.6:0.36}/>] as [string,()=>any]),
];
export const RootPeople2=()=>(<>
  {ST.map(([id,C])=><Composition key={id} id={id} component={C} durationInFrames={1} fps={FPS} width={1920} height={1080}/>)}
  <Composition id="P2-Motion" component={P2Motion} durationInFrames={P2_MOTION_DUR} fps={FPS} width={1920} height={1080}/>
</>);
// 調整用：近くから4人
export const P2Dbg:React.FC<{ids:number[]}>=({ids})=><Sheet title="近くから" items={ids.map(i=>JOBS[i])} gap={0.3}/>;
export const RootDbg=()=>(<Composition id="P2-Dbg" component={P2Dbg as any} defaultProps={{ids:[0,1,2,5]}} durationInFrames={1} fps={FPS} width={1920} height={1080}/>);
const SIDE:Item[]=[
  {label:'片ひざ',el:x=>P(x,{pose:'kneel',rotY:Math.PI/2})},{label:'しゃがむ',el:x=>P(x,{pose:'crouch',rotY:Math.PI/2})},{label:'拾う',el:x=>P(x,{pose:'pickUp',rotY:Math.PI/2})},
  {label:'座る',el:x=><group><Chair at={[x,0,0]} rotY={Math.PI/2} /><Person2 at={[x,0,0]} s={1/PERSON_S*PERSON_S} rotY={Math.PI/2} sit={CHAIR_SEAT/PERSON_S}/></group>},
  {label:'歩く',el:x=>P(x,{walk:1.2,rotY:Math.PI/2})},{label:'走る',el:x=>P(x,{run:1.2,rotY:Math.PI/2,outfit:'sport'})},{label:'カート',el:x=><group>{P(x,{pose:'pushCart',rotY:Math.PI/2})}<Cart2 at={[x+0.17,0,0]} rotY={Math.PI/2}/></group>},
];
export const P2Side:React.FC=()=><Sheet title="横から（脚の確認）" items={SIDE} gap={0.36}/>;
export const RootDbg2=()=>(<><Composition id="P2-Dbg" component={P2Dbg as any} defaultProps={{ids:[0,1,2,5]}} durationInFrames={1} fps={FPS} width={1920} height={1080}/><Composition id="P2-Side" component={P2Side} durationInFrames={1} fps={FPS} width={1920} height={1080}/><Composition id="P2-HairSide" component={P2HairSide as any} defaultProps={{a:0}} durationInFrames={1} fps={FPS} width={1920} height={1080}/></>);
export const P2HairSide:React.FC<{a:number}>=({a})=><Sheet title="髪・帽子 横から" items={[...HAIRS2.slice(a,a+9).map(h=>({label:HL[h],el:(x:number)=>P(x,{hairStyle:h as Hair2Style,rotY:Math.PI/2+0.4,age:h==='perm'||h==='receding'?'old':'adult'})}))]} gap={0.24} y={0.5} fov={20} labelY={0.86}/>;
export const P2HatSide:React.FC=()=><Sheet title="帽子 横から" items={ACC[0].map(it=>({label:it.label,el:(x:number)=><group rotation={[0,0,0]}>{it.el(x)}</group>}))} gap={0.27}/>;
