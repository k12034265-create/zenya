// 今のキットの人（TownKit Person / LifeKit Sitter）の見本帳：表情13種・動き25種・人の種類・座っての作業
import React from 'react';
import {Composition,useCurrentFrame,AbsoluteFill} from 'remotion';
import {DayStage} from './hyb/World3D';
import {Person,TOWN,FaceKind,HairStyle,PoseName} from './TownKit';
import {Sitter,Chair,CHAIR_SEAT,PERSON_S} from './LifeKit';
import {Desk} from './RoomKit';
import {Laptop} from './DKit';
const PAGE=90;
const C=TOWN.CLOTH,SKN=TOWN.SKIN,HR=TOWN.HAIR;
const label=(x:number,t:string,y=905,fs=44)=><div key={t+x} style={{position:'absolute',left:x-220,width:440,top:y,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:fs,color:'#22283a'}}>{t}</div>;
const Title:React.FC<{t:string}>=({t})=><div style={{position:'absolute',top:36,left:0,right:0,textAlign:'center',fontFamily:'"Noto Sans JP"',fontWeight:800,fontSize:56,color:'#22283a'}}>{t}</div>;
const Floor=()=><mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.012,0]}><circleGeometry args={[14,64]}/><meshStandardMaterial color="#efe4d2" roughness={0.95}/></mesh>;
const FACE_PAGES:[string,FaceKind][][]=[
  [['にっこり','smile'],['うれしい','happy'],['大笑い','open'],['まじめ','flat'],['ウインク','wink']],
  [['怒り','angry'],['悲しい','sad'],['泣く','cry'],['驚き','surprised'],['爆笑','laugh']],
  [['にやり','smirk'],['眠い','sleepy'],['照れ','blush']]];
type Item={n:string,p?:PoseName,x?:any};
const POSE_PAGES:Item[][]=[
  [{n:'スマホを見る',p:'phone',x:{face:'smile'}},{n:'電話する',p:'phoneCall',x:{rotY:-1.1}},{n:'タブレット',p:'tablet'},{n:'本を読む',p:'readBook',x:{rotY:0.7}},{n:'コップで飲む',p:'sip'}],
  [{n:'指さす',p:'point'},{n:'手を上げる',x:{wave:1}},{n:'両手を上げる',x:{cheer:1}},{n:'ガッツポーズ',p:'fistUp'},{n:'止まれ',p:'stop'}],
  [{n:'拍手',p:'clap'},{n:'腕組み',p:'armsCrossed'},{n:'考える',p:'think'},{n:'肩をすくめる',p:'shrug'},{n:'腰に手',p:'hips'}],
  [{n:'敬礼',p:'salute'},{n:'頭をかかえる',p:'facepalm'},{n:'顔をおおう',p:'coverFace'},{n:'箱を運ぶ',p:'carryBox'},{n:'握手',p:'handshake'}],
  [{n:'おじぎ',p:'bow'},{n:'うなずく',p:'nodYes'},{n:'首をふる',p:'headShake'},{n:'拾う',x:{bend:1}},{n:'歩く',x:{walk:1}}]];
const FACE_FOR:Record<string,FaceKind>={phone:'smile',phoneCall:'smile',tablet:'flat',readBook:'flat',sip:'happy',point:'open',clap:'laugh',armsCrossed:'smirk',think:'flat',shrug:'smile',hips:'smirk',salute:'smile',facepalm:'sad',coverFace:'cry',carryBox:'flat',handshake:'smile',bow:'smile',nodYes:'happy',headShake:'angry',stop:'surprised',fistUp:'open'};
const HS:HairStyle[]=['short','bob','pony','short','long','bun','twin'];
const BODY_PAGES:{n:string,x:any}[][]=[
  [{n:'男性（短髪）',x:{}},{n:'ボブ',x:{hairStyle:'bob',skirt:C[3],pants:SKN[0]}},{n:'ロング',x:{hairStyle:'long',skirt:C[5],pants:SKN[1]}},{n:'ポニーテール',x:{hairStyle:'pony',skirt:C[0],pants:SKN[2]}},{n:'おだんご',x:{hairStyle:'bun',skirt:C[6],pants:SKN[0]}},{n:'ツインテール',x:{hairStyle:'twin',kid:true}}],
  [{n:'子供',x:{kid:true,cloth:C[4]}},{n:'老人（杖・めがね）',x:{old:true}},{n:'めがね',x:{glasses:true,cloth:C[2]}},{n:'はげ',x:{hairStyle:'bald',cloth:C[6]}},{n:'かばん',x:{bag:true,cloth:C[5]}},{n:'肌の色いろいろ',x:{skin:SKN[2],hair:HR[2],cloth:C[3]}}]];
const Lineup:React.FC<{items:{n:string,x?:any,p?:PoseName}[],f:number,spacing:number,s:number,cam:number[],look:number[],ly:number,faceCam?:boolean}>=({items,f,spacing,s,cam,look,ly})=>{
  const t=(f%PAGE)/30;const e=Math.min(1,(f%PAGE)/12);
  const half=cam[2]*Math.tan(17*Math.PI/180)*16/9;const ppm=960/half;
  const x0=-(items.length-1)*spacing/2;
  return <>
    <DayStage cam={cam as any} look={look as any} fov={34} tag="人"><Floor/>
      {items.map((it,i)=>{const x=x0+i*spacing;const pr:any={...(it.x||{})};if(pr.walk)pr.walk=f*0.26+i;if(pr.wave)pr.wave=e;if(pr.cheer)pr.cheer=e;if(pr.bend)pr.bend=e;
        return <Person key={i} at={[x,0,0]} rotY={-Math.atan2(x,cam[2])*0.9} s={s} cloth={C[(i*3+1)%8]} hair={HR[i%4]} skin={SKN[i%3]} hairStyle={HS[(i+2)%7]} face={(it.p&&FACE_FOR[it.p])||'smile'} pose={it.p||'none'} t={t} {...pr}/>;})}
    </DayStage>
    {items.map((it,i)=>label(960+(x0+i*spacing)*ppm,it.n,ly))}
  </>;};
const FacePage:React.FC<{items:[string,FaceKind][]}>=({items})=>{
  const cam=[0,1.55,4.2];const half=4.2*Math.tan(17*Math.PI/180)*16/9;const ppm=960/half;const sp=0.78;const x0=-(items.length-1)*sp/2;
  return <><DayStage cam={cam as any} look={[0,1.38,0] as any} fov={34} tag="顔"><Floor/>
    {items.map(([n,k],i)=><Person key={i} at={[x0+i*sp,0,0]} s={2.6} cloth={C[(i*3+1)%8]} hair={HR[i%4]} skin={SKN[i%3]} hairStyle={HS[(i+1)%7]} face={k}/>)}</DayStage>
    {items.map(([n],i)=>label(960+(x0+i*sp)*ppm,n,170,48))}</>;};
const SeatPage:React.FC<{f:number}>=({f})=>{
  const t=(f%PAGE)/30;const cam=[0,1.5,7.2];const half=7.2*Math.tan(17*Math.PI/180)*16/9;const ppm=960/half;
  const xs=[-2.5,-1.25,0,1.25,2.5];const names=['PC入力','スマホ','読書','考える','泣く'];
  const SP:any[]=['type','phone','book','think','coverFace'];const FC:FaceKind[]=['flat','smile','flat','flat','cry'];
  return <><DayStage cam={cam as any} look={[0,0.85,0] as any} fov={34} tag="座る"><Floor/>
    <Desk at={[xs[0],0,0.62]} w={1.1} d={0.7}/>
    <Laptop p={[xs[0],0.77,0.62]} rot={Math.PI} s={0.8}/>
    {xs.map((x,i)=><React.Fragment key={i}><Chair at={[x,0,0]}/><Sitter at={[x,CHAIR_SEAT,0.02]} s={PERSON_S} cloth={C[(i*3+2)%8]} hair={HR[i%4]} skin={SKN[i%3]} hairStyle={HS[(i+3)%7]} face={FC[i]} seatPose={SP[i]} t={t} arm={0}/></React.Fragment>)}
    </DayStage>{xs.map((x,i)=>label(960+x*ppm,names[i],940,44))}</>;};
type Pg={title:string,node:(f:number)=>React.ReactNode};
const PAGES:Pg[]=[
  ...FACE_PAGES.map((it,i):Pg=>({title:`表情（${i+1}/3）`,node:()=><FacePage items={it}/>})),
  ...POSE_PAGES.map((it,i):Pg=>({title:`動き（${i+1}/5）`,node:(f)=><Lineup items={it} f={f} spacing={0.78} s={1.55} cam={[0,0.78,3.9]} look={[0,0.46,0]} ly={915}/>})),
  ...BODY_PAGES.map((it,i):Pg=>({title:`人の種類（${i+1}/2）`,node:(f)=><Lineup items={it} f={f} spacing={0.66} s={1.55} cam={[0,0.78,3.9]} look={[0,0.46,0]} ly={915}/>})),
  {title:'座っての作業',node:(f)=><SeatPage f={f}/>},
];
export const TOTAL_PAGES=PAGES.length;
const All:React.FC=()=>{const f=useCurrentFrame();const k=Math.min(PAGES.length-1,Math.floor(f/PAGE));
  return <AbsoluteFill>{PAGES[k].node(f)}<Title t={`今のキットの人　${PAGES[k].title}`}/></AbsoluteFill>;};
export const RootPerson2=()=><><Composition id="PersonAll" component={All} durationInFrames={PAGES.length*PAGE} fps={30} width={1920} height={1080}/>
  {PAGES.map((p,i)=><Composition key={i} id={'PersonPage'+i} component={()=>{const f=useCurrentFrame();return <AbsoluteFill>{p.node(f+0)}<Title t={`今のキットの人　${p.title}`}/></AbsoluteFill>;}} durationInFrames={PAGE} fps={30} width={1920} height={1080}/>)}</>;
