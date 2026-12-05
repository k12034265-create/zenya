// 「超知能に育てられる、最初の子どもたち」試作：冒頭〜出発点（0歳）
// 作りの決まり：3Dの高さは上面の高さから置く／文字の入った物は揺らさない／半透明を重ねて入れ替えない／立体の上に文字を書かない（札は画面に重ねる）
// 色の決まり：緑の札＝事実、黄の札＝予測
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,getStaticFiles,getInputProps,OffthreadVideo,Img} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint,HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {proj3} from './DKit';
import {SANS,SERIF,RED,INK,GREEN,V} from './C10parts';
import {BLUE,YEL} from './CKparts';
import {Room,Table,Kids,Gates,Store,Kitchen,Egg,Harlow,Night,D0,G0,Y0,S0,K0,E0,H0,N0,RAB,BOOK_AT,CHART_X,CHART_Y0,CHART_H,CRIB_AT,GATE_Z,GATE_T,gateOn,kidsN,chartAge,hoursAt,WIRE_X,CLOTH_X,TOYX} from './CKsets';
import {Living,ClassRoom,Teen,Town,Adult,L0,C0,T0,W0,A0,CAM_LIVING,CAM_CLASS,CAM_TEEN,CAM_TOWN,CAM_ADULT} from './CK2sets';
import {T,VOICE_LINES,DUR,ST,CK_DUR,st,en,at,dur,cl,ease,fo,FPS,prevEn,NB,BEATS,LINES,ix} from './ckscript';
export {T,VOICE_LINES,CK_DUR};
const LINT=!!(getInputProps() as any).lint;
const PARENT='#f08a3c';

// ================= カメラ（区切りごとに場所と動きを決める。区切り＝絵の切り替え） =================
type Pose=[THREE.Vector3,THREE.Vector3,number];
type Seg={a:number,set:string,p:Pose,q:Pose};
const ps=(o:THREE.Vector3,p:number[],l:number[],f:number):Pose=>[o.clone().add(V(p[0],p[1],p[2])),o.clone().add(V(l[0],l[1],l[2])),f];
const O=V(0,0,0);
const RABL=[RAB.x,RAB.y+0.36,RAB.z];
const SHELF_A=ps(O,[0,1.38,1.55],[0,1.06,-2.05],38),SHELF_B=ps(O,[0.15,1.34,1.25],[0.1,1.06,-2.05],38);
const SEGS:Seg[]=[
  // 冒頭：夜の子ども部屋。うさぎの目に光が入る
  {a:0,set:'roomN',p:ps(O,[1.2,1.5,-0.35],[RAB.x-0.12,RAB.y+0.62,RAB.z],30),q:ps(O,[1.1,1.48,-0.6],[RAB.x-0.1,RAB.y+0.6,RAB.z],29)},
  {a:at('k1','親より')-0.1,set:'roomN',p:ps(O,[-0.4,1.75,3.3],[-0.4,1.3,-1.6],42),q:ps(O,[-0.1,1.65,2.8],[-0.3,1.25,-1.6],42)},
  {a:st('k2')-0.2,set:'roomN',p:ps(O,[0.75,1.05,1.6],[0.28,0.36,-0.75],41),q:ps(O,[0.62,0.98,1.4],[0.28,0.36,-0.75],40)},
  {a:st('k3')-0.15,set:'table',p:ps(D0,[1.9,2.0,2.8],[0,0.72,0],38),q:ps(D0,[1.5,1.8,2.5],[0,0.72,0],38)},
  {a:st('k4')-0.15,set:'roomN',p:ps(O,[-0.75,1.3,1.35],[-1.0,1.22,-2.4],40),q:ps(O,[-0.75,1.3,1.35],[-1.0,1.22,-2.4],40)},
  // 証拠（白い画面）の間に昼の部屋へ
  {a:st('k5')-0.1,set:'room',p:SHELF_A,q:SHELF_A},
  {a:st('k7')-0.2,set:'room',p:SHELF_A,q:SHELF_B},
  {a:st('k8')-0.15,set:'kids',p:ps(G0,[-0.7,6.4,5.4],[-1.3,0,-0.2],38),q:ps(G0,[-0.9,4.9,4.3],[-1.2,0,-0.1],38)},
  // 年表の道
  {a:st('k9')-0.2,set:'gates',p:ps(Y0,[0,1.25,5.2],[0,1.15,-6],50),q:ps(Y0,[0.4,1.5,3.6],[0,1.1,-6],50)},
  {a:st('k10')-0.15,set:'gates',p:ps(Y0,[7.6,4.6,2.6],[0,1.3,-6.2],44),q:ps(Y0,[7.6,4.6,2.6],[0,1.3,-6.2],44)},
  {a:st('k11')-0.1,set:'gates',p:ps(Y0,[0.5,1.45,-7.4],[0,1.25,GATE_Z[4]],40),q:ps(Y0,[0.3,1.45,-8.2],[0,1.25,GATE_Z[4]],40)},
  // 出発点：定点の棚
  {a:en('k11')+0.25,set:'room',p:ps(O,[0.2,1.75,3.3],[0,0.9,-1.6],42),q:SHELF_A},
  {a:st('c2')-0.25,set:'store',p:ps(S0,[0.3,1.45,4.0],[0,1.1,-0.5],40),q:ps(S0,[0,1.35,3.7],[0,1.05,-0.5],40)},
  {a:st('c3')-0.1,set:'store',p:ps(S0,[-0.5,1.5,3.6],[0,0.85,-0.2],42),q:ps(S0,[0.4,1.4,3.5],[0,0.8,-0.1],42)},
  {a:st('c4')-0.1,set:'store',p:ps(S0,[0.4,1.4,3.5],[0,0.8,-0.1],42),q:ps(S0,[0.4,1.4,3.5],[0,0.8,-0.1],42)},
  {a:st('c5')-0.15,set:'kitchen',p:ps(K0,[0.9,1.3,3.1],[0.15,0.55,-0.4],38),q:ps(K0,[0.5,1.15,2.6],[0.1,0.55,-0.4],38)},
  {a:st('c6')-0.15,set:'store',p:ps(S0,[0.5,1.3,3.9],[0,0.95,-0.4],42),q:ps(S0,[0.2,1.3,3.7],[0,0.95,-0.4],42)},
  {a:st('c7')-0.2,set:'egg',p:ps(E0,[0,1.45,1.9],[0.06,1.2,0],34),q:ps(E0,[0,1.42,1.75],[0.06,1.18,0],34)},
  {a:st('c8')-0.1,set:'egg',p:ps(E0,[-0.3,1.14,0.85],[-0.32,0.84,0.1],28),q:ps(E0,[-0.3,1.08,0.7],[-0.32,0.84,0.1],26)},
  {a:st('c9')-0.1,set:'room',p:ps(O,[-1.1,1.6,1.0],[CRIB_AT.x+0.15,0.85,CRIB_AT.z-0.1],36),q:ps(O,[-1.35,1.5,0.6],[CRIB_AT.x+0.2,0.9,CRIB_AT.z-0.15],34)},
  {a:st('c10')-0.2,set:'room',p:ps(O,[1.3,1.42,0.1],RABL,34),q:ps(O,[1.1,1.38,-0.6],RABL,32)},
  // 1958年の実験
  {a:st('c11')-0.2,set:'harlow',p:ps(H0,[0.3,1.4,3.5],[0,0.6,0],36),q:ps(H0,[0,1.3,3.2],[0,0.6,0],36)},
  {a:st('c12')-0.1,set:'harlow',p:ps(H0,[0,1.3,3.2],[0,0.6,0],36),q:ps(H0,[0,1.3,3.2],[0,0.6,0],36)},
  {a:st('c13')-0.1,set:'harlow',p:ps(H0,[1.5,1.05,1.9],[CLOTH_X,0.6,0],32),q:ps(H0,[1.35,1.0,1.6],[CLOTH_X,0.62,0],30)},
  {a:st('c15')-0.2,set:'room',p:ps(O,[0.45,1.36,-0.7],RABL,30),q:ps(O,[0.62,1.33,-1.05],RABL,26)},
  {a:st('c16')-0.3,set:'room',p:SHELF_B,q:SHELF_A},
  // 夜中3時（予測）
  {a:st('c17')-0.2,set:'night',p:ps(N0,[0.7,1.6,3.5],[-0.3,0.9,-0.6],40),q:ps(N0,[0.5,1.5,3.1],[-0.2,0.9,-0.6],40)},
  {a:st('c18')-0.1,set:'night',p:ps(N0,[-0.6,1.3,1.9],[0.1,0.85,-0.2],36),q:ps(N0,[-0.45,1.25,1.6],[0.12,0.85,-0.2],34)},
  {a:st('c20')-0.1,set:'night',p:ps(N0,[0.2,1.7,3.0],[-0.4,0.85,-0.7],40),q:ps(N0,[0.4,1.8,3.4],[-0.4,0.85,-0.7],40)},
];
// ---- 1歳からの行：台本の指定（ck2lines）からカメラの区切りを作る ----
const ORG:{[k:string]:THREE.Vector3}={living:L0,livingN:L0,class:C0,teen:T0,town:W0,adult:A0,room:O,roomN:O,store:S0,table:D0,kids:G0,harlow:H0,gates:Y0};
type Cam=[number[],number[],number];
const gcam=(i:number):Cam=>[[0.55,1.45,GATE_Z[i]+2.75],[0,1.15,GATE_Z[i]],46];
const CAMX:{[k:string]:{[k:string]:Cam}}={living:CAM_LIVING,livingN:CAM_LIVING,class:CAM_CLASS,teen:CAM_TEEN,town:CAM_TOWN,adult:CAM_ADULT,
  room:{shelf:[[0,1.38,1.55],[0,1.06,-2.05],38],rab:[[1.3,1.42,0.1],RABL,34],rab2:[[1.1,1.38,-0.6],RABL,30],bot:[[0.15,1.3,-0.6],[TOYX.bot,1.08,-2.05],28],bot2:[[0.2,1.25,-1.0],[TOYX.bot,1.1,-2.05],24],wide:[[0.2,1.75,3.3],[0,0.9,-1.6],42],chart:[[-0.75,1.3,1.35],[-1.0,1.22,-2.4],40],rabN:[[1.1,1.48,-0.6],[RAB.x-0.1,RAB.y+0.6,RAB.z],29]},
  store:{shelf:[[0.2,1.3,3.7],[0,0.95,-0.4],42],shelf2:[[-0.4,1.4,3.5],[0,0.85,-0.2],42]},
  table:{wide:[[1.5,1.8,2.5],[0,0.72,0],38],top:[[1.0,3.0,2.3],[0,0.74,0],40]},
  kids:{wide:[[-0.9,4.9,4.3],[-1.2,0,-0.1],38],low:[[-3.0,1.8,3.6],[-0.4,0.3,0],38]},
  harlow:{cloth:[[1.35,1.0,1.6],[CLOTH_X,0.62,0],30]},
  gates:{g0:gcam(0),g1:gcam(1),g2:gcam(2),g3:gcam(3),g4:gcam(4),all:[[7.6,4.6,2.6],[0,1.3,-6.2],44]}};
CAMX.roomN=CAMX.room;
{let prev:{k:string,q:Pose}|null=null;BEATS.forEach((b,j)=>{const i=NB+j;const c=(CAMX[b.set]||{})[b.cam];if(!c)throw new Error('no cam '+b.set+'/'+b.cam);const key=b.set+'/'+b.cam;
  const P:Pose=prev&&prev.k===key?prev.q:ps(ORG[b.set],c[0],c[1],c[2]);const q:Pose=[P[0].clone().lerp(P[1],0.06),P[1].clone(),P[2]-0.5];SEGS.push({a:ST[i]-0.15,set:b.set,p:P,q});prev={k:key,q};});}
const lineAt=(s:number)=>{let i=0;while(i<ST.length-1&&s>=ST[i+1]-0.15)i++;return i;};
const beatAt=(s:number)=>{const i=lineAt(s);const b=i>=NB?BEATS[i-NB]:null;const u=cl((s-ST[i])/Math.max(0.5,DUR[i]));return {i,b,u,f:((b&&b.f)||{}) as {[k:string]:number}};};
// 行ごとの「事実/予測」「年と年齢」「話した時間を数える年齢」
const META=(()=>{let m:'f'|'p'='p',yr=2027,ag=1;const a=BEATS.map(b=>{if(b.m)m=b.m;if(b.o&&b.o.t==='gate'){yr=(b.o as any).year;ag=(b.o as any).age;}const h=b.hud||[yr,ag];return {m,yr:h[0],ag:h[1],ha:0,end:ag+1};});
  for(let x=0;x<a.length;){let y=x;while(y<a.length&&a[y].ag===a[x].ag&&a[y].yr===a[x].yr)y++;for(let k=x;k<y;k++)a[k].ha=a[x].ag===0?0.12:a[x].ag+(k-x)/(y-x);x=y;}return a;})();
const segAt=(s:number)=>{let i=0;while(i<SEGS.length-1&&s>=SEGS[i+1].a)i++;return i;};
export const pose=(s:number)=>{const i=segAt(s);const g=SEGS[i];const b=i<SEGS.length-1?SEGS[i+1].a:CK_DUR/FPS;const u=ease(cl((s-g.a)/(b-g.a))*0.5+0.0)*2; // 前半のなめらかな動き出しだけ使い、止まらずに次へ
  const k=Math.min(1,u);return {pos:g.p[0].clone().lerp(g.q[0],k),look:g.p[1].clone().lerp(g.q[1],k),fov:g.p[2]+(g.q[2]-g.p[2])*k,set:g.set};};
const camArr=(s:number)=>{const p=pose(s);return [p.pos.toArray(),p.look.toArray(),p.fov] as [number[],number[],number];};
const P3=(s:number,pt:number[])=>{const [c,l,f]=camArr(s);return proj3(c,l,f,pt);};

const Rig:React.FC<{p:any}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= 3Dの世界 =================
const NIGHT_SETS=['roomN','table','night','livingN','town'];
const isNight=(s:number)=>{const set=pose(s).set;return NIGHT_SETS.includes(set)||(set==='teen'&&!beatAt(s).f.day);};
const World:React.FC<{s:number,ov?:any}>=({s,ov})=>{const p=ov?{...pose(s),...ov}:pose(s);const set=p.set;const night=isNight(s);const {b,u,f}=beatAt(s);
  const bg=set==='livingN'?'#343846':set==='teen'?(night?'#2f3344':'#e9e6df'):set==='town'?'#141a2a':set==='adult'?'#5d6688':set==='roomN'?'#3b3d4c':set==='table'?'#3a3c48':set==='night'?'#262a38':set==='gates'?'#dfeef5':set==='harlow'?'#e7e3d8':'#f1e6d6';
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[bg]}/>
    <hemisphereLight args={[night?'#aab4d6':'#fff6ea',night?'#5a4c40':'#b89c7c',(f.off?0.5:1)*(set==='night'?0.5:night?0.62:set==='adult'?0.9:1.15)]}/>
    <ambientLight intensity={night?0.12:0.2}/>
    {!night&&<directionalLight position={[3,8,5]} intensity={1.5} color={'#ffffff'}/>}
    {night&&<directionalLight position={[-3,5,4]} intensity={0.45} color={'#9fb4e8'}/>}
    {(set==='room'||set==='roomN')&&<Room s={s} night={set==='roomN'} f={f} u={u}/>}
    {(set==='living'||set==='livingN')&&<Living s={s} f={f} u={u} night={set==='livingN'}/>}
    {set==='class'&&<ClassRoom s={s} f={f}/>}
    {set==='teen'&&<Teen s={s} f={f}/>}
    {set==='town'&&<Town s={s} f={f} u={u}/>}
    {set==='adult'&&<Adult s={s} f={f}/>}
    {set==='table'&&<Table s={s}/>}
    {set==='kids'&&<Kids s={s}/>}
    {set==='gates'&&<Gates s={s} gi={b&&/^g\d$/.test(b.cam)?+b.cam[1]:-1}/>}
    {set==='store'&&<Store s={s} back={f.back||0}/>}
    {set==='kitchen'&&<Kitchen s={s}/>}
    {set==='egg'&&<Egg s={s}/>}
    {set==='harlow'&&<Harlow s={s}/>}
    {set==='night'&&<Night s={s}/>}
  </>;};

// ================= 画面に重ねる文字 =================
const Band:React.FC<{o:number,top?:number,size?:number,bg?:string,c?:string,serif?:boolean,children:any}>=({o,top=170,size=64,bg='rgba(20,24,32,.84)',c='#fff',serif=false,children})=>o<=0?null:
  <div style={{position:'absolute',left:'50%',top,transform:'translateX(-50%)',opacity:o,fontFamily:serif?SERIF:SANS,fontWeight:serif?700:900,fontSize:size,color:c,background:bg,padding:'8px 40px',whiteSpace:'nowrap'}}>{children}</div>;
const Card:React.FC<{o:number,left?:number|string,top?:number,w?:number,c?:string,children:any}>=({o,left='50%',top=120,w=1000,c=GREEN,children})=>o<=0?null:<div style={{position:'absolute',left,top,transform:left==='50%'?'translateX(-50%)':undefined,width:w,opacity:o,background:'rgba(255,255,255,.96)',borderTop:`6px solid ${c}`,padding:'20px 36px',boxShadow:'0 12px 40px rgba(0,0,0,.25)',color:INK}}>{children}</div>;
const Sr:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:10,whiteSpace:'nowrap'}}>出典：{t}</div>;
const Chip:React.FC<{o:number,x:number,y:number,bg?:string,size?:number,children:any}>=({o,x,y,bg=INK,size=34,children})=>o<=0?null:<div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-100%)',opacity:o,background:bg,color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:size,padding:'6px 20px',borderRadius:8,whiteSpace:'nowrap',boxShadow:'0 6px 16px rgba(0,0,0,.25)'}}>{children}</div>;
const USFlag:React.FC<{h?:number}>=({h=44})=><svg width={h*1.6} height={h} viewBox="0 0 160 100" style={{display:'block',boxShadow:'0 0 0 1px rgba(0,0,0,.15)'}}>
  <rect width="160" height="100" fill="#fff"/>{[0,2,4,6,8,10,12].map(i=><rect key={i} y={i*100/13} width="160" height={100/13} fill="#b22234"/>)}
  <rect width="70" height={700/13} fill="#3c3b6e"/>{Array.from({length:20},(_,i)=><circle key={i} cx={8+(i%5)*13.5} cy={8+Math.floor(i/5)*12.5} r="2.6" fill="#fff"/>)}</svg>;

// ---- 冒頭 ----
// 0〜：予測の1文
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,0.15,en('k1')+0.2,0.25,0.25);if(o<=0)return null;const k=ease((s-at('k1','20歳')+0.1)/0.4);
  return <div style={{position:'absolute',left:'50%',top:130,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',background:'rgba(20,24,32,.84)',display:'inline-block',padding:'8px 40px',whiteSpace:'nowrap'}}>今年生まれた子は</div>
    <div style={{opacity:k,transform:`scale(${0.88+0.12*k})`,marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:92,color:INK,background:'rgba(255,255,255,.95)',padding:'4px 44px',whiteSpace:'nowrap'}}>20歳までに、親より長く<span style={{color:RED}}>AI</span>と話す</div></div>;};
// ×：絵本の時間より／食卓の時間より
const Cross:React.FC<{s:number}>=({s})=><>{[['k2','絵本を読んでもらう時間','より'],['k3','家族と食卓で話す時間','より長く']].map(([k,t,u])=>{const o=fo(s,st(k)-0.1,en(k)+0.15,0.2,0.2);if(o<=0)return null;const x=ease((s-st(k)-0.5)/0.3);
  return <div key={k} style={{position:'absolute',inset:0,opacity:o}}>
    <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:900,fontSize:62,color:'#fff',background:'rgba(20,24,32,.84)',padding:'8px 40px',whiteSpace:'nowrap'}}>{t}<span style={{color:'#ffb27a'}}>{u}</span></div>
    <svg width={360} height={360} viewBox="0 0 100 100" style={{position:'absolute',left:780,top:330,opacity:x,transform:`scale(${1.5-0.5*x})`}}><path d="M14 14 L86 86 M86 14 L14 86" stroke={RED} strokeWidth="13" strokeLinecap="round"/></svg></div>;})}</>;
// 壁の「のび比べ」の文字（カメラは止めている）
const ChartTxt:React.FC<{s:number}>=({s})=>{const o=fo(s,st('k4')-0.05,en('k4')+0.25,0.2,0.2);if(o<=0)return null;const age=chartAge(s);const [ai,pa]=hoursAt(age);const over=ai>pa?1:0;const hot=ease((s-at('k4','13歳')+0.1)/0.3);
  const top=(x:number,v:number)=>P3(s,[x,CHART_Y0+v/18000*CHART_H,-2.34]);const a=top(CHART_X[1],ai),b=top(CHART_X[0],pa);const base=P3(s,[(CHART_X[0]+CHART_X[1])/2,CHART_Y0-0.1,-2.34]);
  return <div style={{position:'absolute',inset:0,opacity:o}}>
    <Chip o={1} x={base[0]-250} y={base[1]-40} bg={PARENT} size={34}>親と話した時間</Chip>
    <Chip o={1} x={base[0]+270} y={base[1]-40} bg={BLUE} size={34}>AIと話した時間</Chip>
    <div style={{position:'absolute',left:1160,top:150,background:'rgba(255,255,255,.96)',borderTop:`6px solid ${YEL}`,padding:'16px 36px',color:INK,textAlign:'center',boxShadow:'0 12px 40px rgba(0,0,0,.25)'}}>
      <div style={{fontFamily:SANS,fontSize:28,color:'#4b5563',whiteSpace:'nowrap'}}>その子の年齢</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:150,lineHeight:1.05,color:over?RED:INK,whiteSpace:'nowrap'}}>{Math.floor(age)}<span style={{fontSize:64}}>歳</span></div>
      <div style={{opacity:hot,fontFamily:SANS,fontWeight:900,fontSize:44,color:'#fff',background:RED,padding:'4px 22px',whiteSpace:'nowrap'}}>13歳で、AIが親を追い越す</div>
      <div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:10,whiteSpace:'nowrap'}}>このチャンネルの試算（1日に話す時間を仮定）</div></div>
    <div style={{position:'absolute',left:base[0],top:base[1]+16,transform:'translateX(-50%)',fontFamily:SANS,fontWeight:700,fontSize:24,color:'#fff',background:'rgba(20,24,32,.7)',padding:'4px 14px',whiteSpace:'nowrap'}}>0歳 → 20歳</div></div>;};
// 証拠：本人の言葉（白い画面に明暗をひっくり返す）
const Quote:React.FC<{s:number}>=({s})=>{const a=st('k5')-0.05,b=en('k6')+0.3;const o=fo(s,a,b,0.12,0.25);if(o<=0)return null;const k=ease((s-a)/0.5);const nm=ease((s-st('k5')-0.5)/0.4);const who=ease((s-at('k5','ChatGPT')+0.1)/0.4);const q=ease((s-st('k6')+0.2)/0.5);const e=cl((s-at('k6','賢く'))/0.4);const pre=fo(s,at('k5','わが子')-0.1,st('k6')-0.25,0.35,0.2);
  return <AbsoluteFill style={{opacity:o,background:'#f7f5ef',alignItems:'center',justifyContent:'center'}}>
    <div style={{position:'absolute',left:70,top:50,fontFamily:SANS,fontWeight:900,fontSize:54,color:'#fff',background:RED,padding:'6px 30px',transform:`rotate(-3deg) scale(${1.2-0.2*k})`,whiteSpace:'nowrap'}}>大げさではない</div>
    <div style={{width:1640,marginTop:-60,background:'#fff',boxShadow:'0 18px 50px rgba(0,0,0,.18)',padding:'44px 70px',color:INK,border:'1px solid #e5e1d8',opacity:nm,transform:`translateY(${(1-nm)*40}px)`}}>
      <div style={{display:'flex',alignItems:'center',gap:28}}>
        {hasFile('zk/altman.jpg')?<Img src={staticFile('zk/altman.jpg')} style={{width:230,height:230,borderRadius:16,objectFit:'cover',objectPosition:'50% 20%',boxShadow:'0 8px 22px rgba(0,0,0,.22)',flexShrink:0}}/>:<div style={{width:120,height:120,borderRadius:60,background:'#e7e3d8',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:54,color:'#8a8474'}}>S</div>}
        <div><div style={{fontFamily:SANS,fontWeight:900,fontSize:68,whiteSpace:'nowrap'}}>サム・アルトマン</div><div style={{opacity:who,fontFamily:SANS,fontWeight:700,fontSize:38,color:'#374151',whiteSpace:'nowrap'}}>ChatGPTを作った会社 OpenAI の社長（CEO）</div></div>
        <div style={{marginLeft:'auto',opacity:who,fontFamily:SANS,fontWeight:800,fontSize:30,color:'#fff',background:GREEN,padding:'6px 20px',borderRadius:8,whiteSpace:'nowrap'}}>2025年1月・ポッドキャストでの発言</div></div>
      <div style={{height:2,background:'#e5e1d8',margin:'26px 0'}}/>
      <div style={{position:'relative'}}><div style={{position:'absolute',left:0,right:0,top:60,opacity:pre,textAlign:'center',fontFamily:SANS,fontWeight:900,fontSize:84,color:INK,whiteSpace:'nowrap',transform:`translateY(${(1-ease((s-at('k5','わが子')+0.1)/0.35))*24}px)`}}>生まれたばかりの<span style={{color:RED}}>わが子</span>について</div></div>
      <div style={{opacity:q,fontFamily:SERIF,fontWeight:700,fontSize:96,lineHeight:1.3,textAlign:'center'}}><div style={{whiteSpace:'nowrap'}}>「私の子は、<span style={{color:RED}}>AIより賢く</span></div><div style={{whiteSpace:'nowrap'}}><span style={{color:RED}}>育つことは、決してない</span>」</div></div>
      <div style={{opacity:e,fontFamily:'"Times New Roman",serif',fontStyle:'italic',fontSize:46,color:'#374151',textAlign:'center',marginTop:18,whiteSpace:'nowrap'}}>“My kid is never gonna grow up being smarter than AI.”</div>
      <div style={{opacity:e,fontFamily:SANS,fontSize:24,color:'#6b7280',textAlign:'right',marginTop:16,whiteSpace:'nowrap'}}>出典：Fortune（2025年1月18日）／ポッドキャスト「Re:Thinking」{hasFile('zk/altman.jpg')?'　写真：TechCrunch（CC BY 2.0）':''}</div></div>
    <div style={{position:'absolute',right:60,bottom:170,fontFamily:SANS,fontWeight:700,fontSize:24,color:'#fff',background:'rgba(47,122,79,.94)',padding:'6px 18px',letterSpacing:2}}>事実（本人の発言）</div></AbsoluteFill>;};
// あなたの子ども・孫・甥や姪
const You:React.FC<{s:number}>=({s})=>{const o=fo(s,st('k7')-0.05,en('k7')+0.15,0.2,0.2);if(o<=0)return null;const L=['子ども','孫','甥・姪'];const ts=[at('k7','子ども'),at('k7','孫'),at('k7','甥')];
  return <div style={{position:'absolute',left:'50%',top:120,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',background:'rgba(20,24,32,.84)',display:'inline-block',padding:'8px 40px',whiteSpace:'nowrap'}}>これは、<span style={{color:'#ffb27a'}}>あなた</span>の</div>
    <div style={{display:'flex',gap:22,justifyContent:'center',marginTop:16}}>{L.map((t,i)=>{const k=ease((s-ts[i]+0.15)/0.3);return <div key={t} style={{opacity:k,transform:`translateY(${(1-k)*20}px)`,fontFamily:SANS,fontWeight:900,fontSize:76,color:INK,background:'rgba(255,255,255,.96)',padding:'4px 36px',borderRadius:14,boxShadow:'0 10px 26px rgba(0,0,0,.25)',whiteSpace:'nowrap'}}>{t}</div>;})}</div></div>;};
// 86%
const KidsTxt:React.FC<{s:number}>=({s})=>{const o=fo(s,st('k8')-0.05,en('k8')+0.2,0.25,0.2);if(o<=0)return null;const n=kidsN(s);
  return <div style={{position:'absolute',left:90,top:90,opacity:o,background:'rgba(255,255,255,.96)',borderTop:`6px solid ${GREEN}`,padding:'18px 40px',color:INK,boxShadow:'0 12px 40px rgba(0,0,0,.25)'}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:32,whiteSpace:'nowrap'}}>AIを使っている子ども（アメリカ・9〜17歳）</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:170,lineHeight:1.02,color:BLUE,whiteSpace:'nowrap'}}>{n}<span style={{fontSize:84}}>%</span></div>
    <div style={{fontFamily:SANS,fontSize:26,color:'#374151',whiteSpace:'nowrap'}}>100人のうち {n}人（青い子）</div>
    <Sr t="Common Sense Media（2026年6月・1,204人の調査）"/></div>;};
// 門の札（年齢）
const GateTxt:React.FC<{s:number}>=({s})=>{const o=fo(s,st('k9')-0.05,en('k11')+0.2,0.2,0.2);if(o<=0)return null;const hot=ease((s-st('k11'))/0.4);const head=fo(s,st('k9'),en('k9')+0.1,0.3,0.25);const last=fo(s,st('k11')+0.1,en('k11')+0.2,0.3,0.2);
  return <div style={{position:'absolute',inset:0,opacity:o}}>
    {s>=st('k10')-0.15&&GATE_T.map((t,i)=>{const k=gateOn(s,i);if(k<=0.02)return null;if(pose(s).pos.z-Y0.z<GATE_Z[i]+0.4)return null;const [x,y]=P3(s,[Y0.x,2.3*(i===4?1+0.12*hot:1),GATE_Z[i]]);if(y<(s>=st('k11')?230:40)||y>1000||x<40||x>1880)return null;const sc=s>=st('k11')-0.1?1.5:1;
      return <Chip key={i} o={k} x={x} y={y} bg={i===4?RED:INK} size={Math.round(54*sc)}>{t}</Chip>;})}
    <Band o={head} top={130} size={60}>今年生まれた子の20年を、<span style={{color:'#ffd36b'}}>5つの年</span>で予測する</Band>
    <Band o={last} top={96} size={60} bg={RED}>最後の20歳が、一番やっかい</Band></div>;};
const Title:React.FC<{s:number}>=({s})=>{const a=en('k11')+0.2,b=st('c1')-0.2;const o=fo(s,a,b,0.35,0.35);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(243,234,216,.95)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:98,color:INK,letterSpacing:4*k,textAlign:'center',lineHeight:1.3}}><span style={{color:RED}}>超知能</span>に育てられる、<br/>最初の子どもたち</div><div style={{width:640*k,height:5,background:RED,marginTop:30}}/></AbsoluteFill>;};

// ---- 出発点：0歳 ----
// 左上：現在地／右上：年と年齢、話した時間の合計（試算）
const HUD_HIDE:[string,string][]=[['c4','c4'],['c16','c16']];
const Hud:React.FC<{s:number}>=({s})=>{let o=cl((s-st('c1')+0.2)/0.6);for(const [a,b] of HUD_HIDE)o*=1-fo(s,st(a)-0.2,en(b)+0.3,0.25,0.3);if(s<st('c1')-0.2)return null;
  const {i,b}=beatAt(s);const M=b?META[i-NB]:null;if(b&&b.o&&(b.o.t==='quote'||b.o.t==='gate'))o=0;if(o<=0)return null;
  const pred=M?M.m==='p':s>=st('c16')-0.1;const [ai,pa]=hoursAt(M?M.ha:0.02+0.1*cl((s-st('c1'))/(en('c20')-st('c1'))));const night=isNight(s);const bg=night?'rgba(20,24,32,.72)':'rgba(255,255,255,.92)';const fg=night?'#fff':INK;
  const mx=M?Math.max(ai,pa,1)/0.92:18000/40;const label=M?`${M.yr}年・${M.ag}歳`:'出発点　2026年・0歳';
  return <><div style={{position:'absolute',left:56,top:48,opacity:o,display:'flex',alignItems:'center',gap:14}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:pred?INK:'#fff',background:pred?YEL:GREEN,padding:'6px 18px',whiteSpace:'nowrap'}}>{pred?'予測':'事実'}</div>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:fg,background:bg,padding:'6px 20px',whiteSpace:'nowrap'}}>{label}</div></div>
    <div style={{position:'absolute',right:56,top:48,opacity:o,background:bg,color:fg,padding:'10px 20px',width:400}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:20,opacity:.8,whiteSpace:'nowrap'}}>この子が話した時間の合計（試算）</div>
      {[['AI',ai,BLUE],['親',pa,PARENT]].map(([n,v,c])=><div key={n as string} style={{display:'flex',alignItems:'center',gap:10,marginTop:6}}>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:24,width:44,whiteSpace:'nowrap'}}>{n}</div>
        <div style={{flex:1,height:14,background:night?'rgba(255,255,255,.18)':'#e5e1d8'}}><div style={{width:`${Math.min(100,(v as number)/mx*100)}%`,height:'100%',background:c as string}}/></div>
        <div style={{fontFamily:SANS,fontWeight:800,fontSize:22,width:112,textAlign:'right',whiteSpace:'nowrap'}}>{Math.round(v as number).toLocaleString()}時間</div></div>)}</div></>;};
const Fact0:React.FC<{s:number}>=({s})=><Band o={fo(s,at('c1','ここから')-0.1,en('c1')+0.15,0.3,0.25)} top={170} size={62} bg={GREEN}>ここからしばらくは、全部「事実」</Band>;
const Country:React.FC<{s:number}>=({s})=>{const L:[string,string,string,string][]=[['c2','c3','アメリカ','AIおもちゃの売り場'],['c5','c5','アメリカ','消費者団体のテスト'],['c6','c6','アメリカ','州の法律'],['c11','c11','アメリカ','1958年の心理学の実験']];
  return <>{L.map(([a,b,n,w],i)=>{const o=fo(s,st(a)-0.05,en(b)+0.15,0.3,0.25);if(o<=0)return null;return <div key={i} style={{position:'absolute',left:56,top:112,opacity:o,display:'flex',alignItems:'center',gap:14,background:'rgba(255,255,255,.94)',padding:'8px 18px',boxShadow:'0 6px 18px rgba(0,0,0,.2)'}}>
    <USFlag h={40}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:34,color:INK,whiteSpace:'nowrap'}}>{n}</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:24,color:'#4b5563',whiteSpace:'nowrap'}}>{w}</div></div>;})}</>;};
const Amazon:React.FC<{s:number}>=({s})=>{const o=fo(s,st('c2')+0.2,en('c2')+0.2,0.3,0.25);const e=cl((s-at('c2','事前の')+0.2)/0.4);
  return <Card o={o} left={760} top={190} w={1080}><div style={{fontFamily:SANS,fontSize:26,color:'#6b7280',whiteSpace:'nowrap'}}>2026年12月2日（2日前）</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:48,marginTop:4,whiteSpace:'nowrap'}}>Amazon：AIおもちゃは<span style={{color:RED}}>「事前承認」</span>が必要に</div>
    <div style={{opacity:e,fontFamily:'"Times New Roman",serif',fontStyle:'italic',fontSize:28,color:'#374151',marginTop:10}}>“Brands selling AI-enabled toys in our store must be pre-approved and meet additional safety and privacy requirements.”</div>
    <Sr t="Amazon広報のコメント（CNET・2026年12月2日）"/></Card>;};
const Gone:React.FC<{s:number}>=({s})=><Band o={fo(s,st('c3')+0.3,en('c3')+0.15,0.3,0.25)} top={190} size={58}>目の光る<span style={{color:'#9fd8ff'}}>AIおもちゃ</span>が、売り場から消えた</Band>;
// 手紙（白い紙）
const Letter:React.FC<{s:number}>=({s})=>{const a=st('c4')-0.05,b=en('c4')+0.2;const o=fo(s,a,b,0.15,0.25);if(o<=0)return null;const k=ease((s-a)/0.5);const d=cl((s-at('c4','150')+0.2)/0.3);const z=1+0.025*cl((s-a)/(b-a));
  return <AbsoluteFill style={{opacity:o,background:'rgba(247,245,239,.97)',alignItems:'center',justifyContent:'center'}}>
    <div style={{transform:`scale(${z}) translateY(${(1-k)*40}px)`,width:1560,background:'#fff',boxShadow:'0 18px 50px rgba(0,0,0,.18)',padding:'56px 84px',color:INK,border:'1px solid #e5e1d8'}}>
      <div style={{fontFamily:'"Times New Roman",serif',fontSize:36,color:'#374151'}}>November 23, 2026</div>
      <div style={{fontFamily:'"Times New Roman",serif',fontSize:32,color:'#374151',marginTop:10}}>To: Andy Jassy, President and CEO, Amazon　／　Jamie Iannone, President and CEO, eBay</div>
      <div style={{fontFamily:'"Times New Roman",serif',fontWeight:700,fontSize:62,lineHeight:1.25,marginTop:24}}><span style={{color:RED}}>URGENT</span> – Stop selling AI chatbot companion toys to children this holiday season</div>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:38,color:'#374151',marginTop:16}}>（至急：この年末、子どもにAIチャットのおもちゃを売らないでください）</div>
      <div style={{height:2,background:'#e5e1d8',margin:'26px 0'}}/>
      <div style={{opacity:d,display:'flex',justifyContent:'center',gap:20}}>{['2026年11月23日','150を超える団体と専門家','宛先：Amazon・eBay'].map(x=><div key={x} style={{fontFamily:SANS,fontWeight:800,fontSize:38,color:'#fff',background:GREEN,padding:'6px 22px',borderRadius:8,whiteSpace:'nowrap'}}>{x}</div>)}</div>
      <div style={{fontFamily:SANS,fontSize:24,color:'#6b7280',marginTop:18,textAlign:'right',whiteSpace:'nowrap'}}>出典：Fairplay ほか 公開書簡（2026年11月23日）</div></div></AbsoluteFill>;};
const BearTxt:React.FC<{s:number}>=({s})=>{const o=fo(s,st('c5')+0.1,en('c5')+0.2,0.3,0.25);const L=[['マッチ','マッチがありそうな場所'],['包丁','包丁がありそうな場所']];
  return <Card o={o} left={1000} top={190} w={840} c={RED}><div style={{fontFamily:SANS,fontSize:26,color:'#6b7280',whiteSpace:'nowrap'}}>消費者団体のテスト（大人が子どものふりをして質問）</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:42,marginTop:4,whiteSpace:'nowrap'}}>AIのぬいぐるみが、話したこと</div>
    <div style={{display:'flex',flexDirection:'column',gap:12,marginTop:14}}>{L.map(([w,t])=>{const k=ease((s-at('c5',w)+0.15)/0.3);return <div key={w} style={{opacity:k,transform:`translateX(${(1-k)*-24}px)`,fontFamily:SANS,fontWeight:900,fontSize:44,color:'#fff',background:RED,padding:'6px 24px',alignSelf:'flex-start',whiteSpace:'nowrap'}}>{t}</div>;})}</div>
    <div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:12,whiteSpace:'nowrap'}}>※ この動画では、場所ややり方は紹介しません</div>
    <Sr t="U.S. PIRG「Trouble in Toyland」（2025年11月）"/></Card>;};
const Laws:React.FC<{s:number}>=({s})=>{const o=fo(s,st('c6')-0.05,en('c6')+0.2,0.25,0.25);if(o<=0)return null;const L:[string,string,string,string,number][]=[['カリフォルニア州','4年間','2027年1月1日から（SB 867）','全米で初めて',st('c6')],['ニューヨーク州','5年間','2026年11月24日 署名','違反は1日最大1万5,000ドル',at('c6','ニューヨーク')]];
  return <div style={{position:'absolute',left:'50%',top:200,transform:'translateX(-50%)',opacity:o,display:'flex',gap:36}}>{L.map(([n,y,d,x,t])=>{const k=ease((s-t+0.1)/0.4);return <div key={n} style={{opacity:k,transform:`translateY(${(1-k)*24}px)`,width:700,background:'rgba(255,255,255,.96)',borderTop:`6px solid ${GREEN}`,padding:'18px 30px',color:INK,boxShadow:'0 12px 40px rgba(0,0,0,.25)'}}>
    <div style={{display:'flex',alignItems:'center',gap:14}}><USFlag h={38}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,whiteSpace:'nowrap'}}>{n}</div></div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:'#374151',marginTop:8,whiteSpace:'nowrap'}}>AIのおもちゃを販売停止</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:110,lineHeight:1.05,color:RED,whiteSpace:'nowrap'}}>{y}</div>
    <div style={{fontFamily:SANS,fontSize:26,color:'#374151',whiteSpace:'nowrap'}}>{d}</div><div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:4,whiteSpace:'nowrap'}}>{x}</div></div>;})}</div>;};
const Dates:React.FC<{s:number}>=({s})=>{const o=fo(s,st('c7')-0.05,en('c7')+0.2,0.25,0.25);if(o<=0)return null;const k1=ease((s-at('c7','手紙')+0.1)/0.4),k2=ease((s-at('c7','30年前')+0.1)/0.4),k3=ease((s-at('c7','同じ')+0.3)/0.3);
  const C=(k:number,y:string,t:string,sub:string,c:string)=><div style={{opacity:k,transform:`translateY(${(1-k)*20}px)`,width:560,background:'rgba(255,255,255,.96)',borderTop:`6px solid ${c}`,padding:'14px 28px',color:INK,textAlign:'center',boxShadow:'0 12px 40px rgba(0,0,0,.25)'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,whiteSpace:'nowrap'}}>{y}<span style={{color:RED}}>11月23日</span></div><div style={{fontFamily:SANS,fontWeight:800,fontSize:32,marginTop:4,whiteSpace:'nowrap'}}>{t}</div><div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',whiteSpace:'nowrap'}}>{sub}</div></div>;
  return <div style={{position:'absolute',left:'50%',top:190,transform:'translateX(-50%)',opacity:o,display:'flex',alignItems:'center',gap:26}}>
    {C(k2,'1996年','たまごっち 発売','出典：バンダイ','#f4a9c0')}
    <div style={{opacity:k3,transform:`scale(${1.4-0.4*k3})`,fontFamily:SANS,fontWeight:900,fontSize:40,color:'#fff',background:RED,padding:'8px 22px',borderRadius:40,whiteSpace:'nowrap'}}>ちょうど30年</div>
    {C(k1,'2026年','AIおもちゃの販売停止を求める手紙','出典：Fairplay ほか',GREEN)}</div>;};
const Care:React.FC<{s:number}>=({s})=><>
  <Band o={fo(s,st('c8')+0.1,en('c8')+0.15,0.3,0.25)} top={150} size={60}>30年前：子どもが、<span style={{color:'#ffd36b'}}>世話をする</span></Band>
  <Band o={fo(s,st('c9')+0.1,en('c9')+0.15,0.3,0.25)} top={150} size={60}>30年後：子どもが、AIに<span style={{color:'#ff9d8f'}}>世話をされる</span></Band>
  <Band o={fo(s,st('c10')+0.1,at('c10','理由')+0.2,0.3,0.25)} top={150} size={60}>それでも、子どもはAIを手放さない</Band>
  <Band o={fo(s,at('c10','理由')+0.3,en('c10')+0.1,0.3,0.25)} top={150} size={60} bg={GREEN}>理由は、70年近く前の実験に</Band></>;
const HarlowTxt:React.FC<{s:number}>=({s})=>{const o=fo(s,st('c11')+0.1,en('c11')+0.15,0.3,0.25);const lab=fo(s,st('c12')-0.05,en('c12')+0.1,0.2,0.2);const a=P3(s,[H0.x+WIRE_X,1.42,H0.z-0.1]),b=P3(s,[H0.x+CLOTH_X,1.42,H0.z-0.1]);const k2=ease((s-at('c12','ミルクの出ない')+0.1)/0.3);
  return <><Card o={o} left={1010} top={180} w={830}><div style={{display:'flex',alignItems:'center',gap:18}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:54,color:'#fff',background:INK,padding:'2px 20px',whiteSpace:'nowrap'}}>1958年</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,whiteSpace:'nowrap'}}>ハリー・ハーロウ</div></div>
      <div style={{fontFamily:SANS,fontSize:28,color:'#374151',marginTop:8,whiteSpace:'nowrap'}}>心理学者（アメリカ・ウィスコンシン大学）</div>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:32,marginTop:8,whiteSpace:'nowrap'}}>子ザルと「2つのお母さん」の実験</div><Sr t="Harlow (1958) “The Nature of Love”"/></Card>
    {lab>0&&<><Chip o={lab} x={a[0]} y={352} bg={'#5d6672'} size={34}>針金のお母さん｜ミルクが<b style={{color:'#9fe0a8'}}>出る</b></Chip>
      <Chip o={lab*k2} x={b[0]} y={352} bg={'#a9774a'} size={34}>布のお母さん｜ミルクは<b style={{color:'#ffb3a8'}}>出ない</b></Chip></>}
    <Band o={fo(s,st('c13')+0.3,en('c13')+0.15,0.3,0.25)} top={150} size={60}>しがみついたのは、<span style={{color:'#ffd36b'}}>布のお母さん</span></Band>
    <Band o={fo(s,st('c14')+0.1,en('c14')+0.2,0.3,0.25)} top={150} size={66} bg={'rgba(255,255,255,.95)'} c={INK} serif>子どもが選ぶのは、中身ではなく<span style={{color:RED}}>「やわらかさ」</span></Band></>;};
const Cloth:React.FC<{s:number}>=({s})=><Band o={fo(s,st('c15')+0.2,en('c15')+0.2,0.3,0.25)} top={150} size={62}>この先20年、AIは<span style={{color:'#ffd36b'}}>「布」をかぶって</span>やってくる</Band>;
// ここから予測
const PredGate:React.FC<{s:number}>=({s})=>{const a=st('c16')-0.25,b=en('c16')+0.35;const o=fo(s,a,b,0.25,0.3);if(o<=0)return null;const k=ease((s-a)/0.5);
  return <AbsoluteFill style={{opacity:o,alignItems:'center',justifyContent:'center'}}><div style={{transform:`translateY(-140px) scale(${0.85+0.15*k})`,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:130,color:INK,background:YEL,padding:'6px 70px',whiteSpace:'nowrap',boxShadow:'0 16px 44px rgba(0,0,0,.3)'}}>ここから、予測</div>
    <div style={{marginTop:18,fontFamily:SANS,fontWeight:800,fontSize:36,color:'#fff',background:'rgba(20,24,32,.84)',display:'inline-block',padding:'6px 28px',whiteSpace:'nowrap'}}>事実は緑の札、予測は黄色の札で分けます</div></div></AbsoluteFill>;};
const P1:React.FC<{s:number}>=({s})=>{const o=fo(s,st('c17')+0.1,en('c17')+0.2,0.3,0.25);if(o<=0)return null;const k=ease((s-at('c17','親です')+0.1)/0.35);
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:60,color:'#fff',background:'rgba(20,24,32,.84)',display:'inline-block',padding:'8px 40px',whiteSpace:'nowrap'}}>最初にAIに育てられるのは、子どもではなく</div>
    <div style={{opacity:k,transform:`scale(${1.4-0.4*k})`,marginTop:14}}><span style={{fontFamily:SANS,fontWeight:900,fontSize:150,color:'#fff',background:RED,padding:'0 60px',whiteSpace:'nowrap'}}>親</span></div></div>;};
// スマホの相談画面（予測のイメージ）
const Phone:React.FC<{s:number}>=({s})=>{const o=fo(s,st('c18')+0.3,en('c19')+0.2,0.3,0.3);if(o<=0)return null;const u=ease((s-at('c18','泣きやまない')+0.1)/0.3),dots=fo(s,at('c18','最初に'),at('c18','AIに')+0.1,0.2,0.2),r=ease((s-at('c18','AIに')-0.1)/0.35);const C=['ミルクの量','熱の高さ','寝かしつけ方'];const ct=[st('c19'),at('c19','熱'),at('c19','寝かし')];
  return <div style={{position:'absolute',left:1150,top:150,width:640,opacity:o,background:'#f4f6fa',borderRadius:36,padding:'22px 26px 26px',boxShadow:'0 18px 50px rgba(0,0,0,.45)',border:'6px solid #1d2330'}}>
    <div style={{display:'flex',justifyContent:'space-between',fontFamily:SANS,fontWeight:800,fontSize:24,color:'#4b5563'}}><span style={{whiteSpace:'nowrap'}}>3:02</span><span style={{whiteSpace:'nowrap'}}>AIアシスタント（イメージ）</span></div>
    <div style={{opacity:u,marginTop:16,marginLeft:90,background:BLUE,color:'#fff',borderRadius:22,padding:'14px 22px',fontFamily:SANS,fontWeight:800,fontSize:34,lineHeight:1.35}}>生後2か月　泣きやまない　どうしたら</div>
    {dots>0&&r<0.05&&<div style={{opacity:dots,marginTop:14,background:'#fff',borderRadius:22,padding:'10px 26px',display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:40,color:'#9ca3af',whiteSpace:'nowrap'}}>・・・</div>}
    <div style={{opacity:r,marginTop:14,marginRight:70,background:'#fff',color:INK,borderRadius:22,padding:'14px 22px',fontFamily:SANS,fontWeight:700,fontSize:32,lineHeight:1.4,boxShadow:'0 4px 12px rgba(0,0,0,.08)'}}>大変でしたね。まず、3つだけ確かめましょう。</div>
    <div style={{display:'flex',gap:10,marginTop:14,flexWrap:'wrap'}}>{C.map((t,i)=>{const k=ease((s-ct[i]+0.1)/0.3);return <div key={t} style={{opacity:k,transform:`translateY(${(1-k)*14}px)`,fontFamily:SANS,fontWeight:900,fontSize:32,color:'#fff',background:'#2f4a6b',borderRadius:30,padding:'6px 22px',whiteSpace:'nowrap'}}>{t}</div>;})}</div></div>;};
const P1b:React.FC<{s:number}>=({s})=><Band o={fo(s,st('c20')+0.1,en('c20')+0.6,0.3,0.4)} top={160} size={58} bg={'rgba(233,179,32,.96)'} c={INK}>子どもより先に、<span style={{color:RED}}>親の子育て</span>が、AIに育てられる</Band>;

// ================= 1歳からの札（台本の指定どおりに出す） =================
const hl=(x:string,c:string)=>x.split('*').map((p,i)=>{const q=p.split('|').map((z,n)=><React.Fragment key={n}>{n>0&&<br/>}{z}</React.Fragment>);return i%2?<span key={i} style={{color:c}}>{q}</span>:<React.Fragment key={i}>{q}</React.Fragment>;});
const ovKey=(o:any)=>!o?'':o.t+'|'+(o.title||o.who||o.x||o.label||o.date||'');
const PHOTO_CREDIT:{[k:string]:string}={altman:'TechCrunch（CC BY 2.0）',amodei:'TechCrunch（CC BY 2.0）',gates:'European Commission / Lukasz Kobus（CC BY 4.0）'};
const BANDC:{[k:string]:[string,string,string]}={dark:['rgba(20,24,32,.84)','#fff','#ffd36b'],red:[RED,'#fff','#ffe08a'],green:[GREEN,'#fff','#ffe08a'],yel:[YEL,INK,RED],white:['rgba(255,255,255,.95)',INK,RED]};
const Rows:React.FC<{i:number,s:number,rows:[string,string][],size?:number}>=({i,s,rows,size=38})=><div style={{display:'flex',flexDirection:'column',gap:10,marginTop:12}}>{rows.map(([w,x],k)=>{if(!x)return <div key={k} style={{height:size*1.45}}/>;const tt=T[i].indexOf(w)<0?ST[i]+0.2+k*0.5:ST[i]+DUR[i]*T[i].indexOf(w)/T[i].length;const a=ease((s-tt+0.15)/0.3);
  return <div key={k} style={{opacity:a,transform:`translateX(${(1-a)*24}px)`,fontFamily:SANS,fontWeight:900,fontSize:size,color:INK,background:'#f3efe6',padding:'6px 18px',whiteSpace:'nowrap'}}>{x}</div>;})}</div>;
const Ov:React.FC<{o:any,i:number,s:number,op:number,b:any}>=({o,i,s,op,b})=>{const k=ease((s-ST[i])/0.4);const M=META[i-NB];
  if(o.t==='band'){const [bg,fg,hc]=BANDC[o.c||'dark'];return <Band o={op} top={150} size={60} bg={bg} c={fg}>{hl(o.x,hc)}</Band>;}
  if(o.t==='ask')return <Band o={op} top={150} size={64} bg={'rgba(255,255,255,.95)'} c={INK} serif>{hl(o.x,RED)}</Band>;
  if(o.t==='stat'){const n=o.num.length;const fz=n<=4?150:n<=8?112:n<=11?84:64;const col=o.c==='p'?YEL:GREEN;return <Card o={op} left={90} top={170} w={n>11?1000:820} c={col}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,lineHeight:1.35}}>{o.label}</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:fz,lineHeight:1.12,color:o.c==='p'?'#b7791f':BLUE,whiteSpace:'nowrap',transform:`scale(${0.92+0.08*k})`,transformOrigin:'left center'}}>{o.num}{o.unit&&<span style={{fontSize:Math.round(fz*0.42),color:INK,marginLeft:10}}>{o.unit}</span>}</div>
    {o.sub&&<div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:'#374151',whiteSpace:'nowrap'}}>{o.sub}</div>}{o.src&&<Sr t={o.src}/>}</Card>;}
  if(o.t==='list')return <Card o={op} left={990} top={180} w={860} c={o.c==='p'?YEL:GREEN}><div style={{fontFamily:SANS,fontWeight:800,fontSize:28,color:'#374151',whiteSpace:'nowrap'}}>{o.title}</div><Rows i={i} s={s} rows={o.rows}/>{o.src&&<Sr t={o.src}/>}</Card>;
  if(o.t==='cal')return <Card o={op} left={90} top={170} w={860} c={o.c==='p'?YEL:GREEN}><div style={{display:'flex',alignItems:'center',gap:26}}>
      <div style={{width:150,height:150,background:'#fff',border:'3px solid #d9d4c8',display:'flex',flexDirection:'column',flexShrink:0}}><div style={{height:38,background:RED}}/><div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{width:78,height:78,borderRadius:39,border:`7px solid ${RED}`,opacity:k}}/></div></div>
      <div><div style={{fontFamily:SANS,fontWeight:900,fontSize:76,color:INK,whiteSpace:'nowrap'}}>{o.date}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:32,color:'#374151',whiteSpace:'nowrap'}}>{o.note}</div></div></div></Card>;
  if(o.t==='gate')return <div style={{position:'absolute',left:0,right:0,top:210,opacity:op,textAlign:'center'}}>
    <div style={{display:'inline-block',fontFamily:SANS,fontWeight:900,fontSize:64,color:'#fff',background:'rgba(20,24,32,.86)',padding:'6px 44px',whiteSpace:'nowrap'}}>{o.year}年</div>
    <div style={{margin:'14px auto 0',width:'fit-content',fontFamily:SANS,fontWeight:900,fontSize:210,lineHeight:1.05,color:RED,background:'rgba(255,255,255,.96)',padding:'0 70px',boxShadow:'0 16px 44px rgba(0,0,0,.28)',transform:`scale(${0.9+0.1*k})`,whiteSpace:'nowrap'}}>{o.age}<span style={{fontSize:100,color:INK}}>歳</span></div>
    <div style={{margin:'16px auto 0',width:'fit-content',fontFamily:SERIF,fontWeight:700,fontSize:52,color:INK,background:YEL,padding:'6px 40px',whiteSpace:'nowrap'}}>{o.sub}</div></div>;
  if(o.t==='sub'){const [ai,pa]=hoursAt(M.end);return <Card o={op} left={90} top={170} w={900} c={YEL}><div style={{fontFamily:SANS,fontWeight:800,fontSize:30,whiteSpace:'nowrap'}}>{M.ag}歳の終わりまでに話した時間（このチャンネルの試算）</div>
    <div style={{display:'flex',gap:40,marginTop:6}}>{[['AI',ai,BLUE],['親',pa,PARENT]].map(([n,v,c])=><div key={n as string} style={{fontFamily:SANS,fontWeight:900,fontSize:84,color:c as string,whiteSpace:'nowrap'}}><span style={{fontSize:40,color:INK,marginRight:12}}>{n}</span>{Math.round((v as number)*ease((s-ST[i])/1.2)).toLocaleString()}<span style={{fontSize:36,color:INK}}>時間</span></div>)}</div></Card>;}
  if(o.t==='chat')return <div style={{position:'absolute',left:1040,top:176,width:800,opacity:op,background:'#f5f7fa',borderRadius:26,border:'5px solid #1d2330',boxShadow:'0 14px 40px rgba(0,0,0,.35)',padding:'16px 24px 24px'}}>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:24,color:'#6b7280',textAlign:'center',whiteSpace:'nowrap'}}>{o.title}</div>
    <div style={{display:'flex',flexDirection:'column',gap:14,marginTop:12}}>{o.rows.map(([side,x,w]:[string,string,string],k2:number)=>{const p=T[i].indexOf(w);const tt=ST[i]+DUR[i]*(p<0?0.1+0.3*k2:p/T[i].length);const a=ease((s-tt+0.15)/0.3);
      return <div key={k2} style={{alignSelf:side==='me'?'flex-end':'flex-start',maxWidth:640,opacity:a,transform:`translateY(${(1-a)*16}px)`,fontFamily:SANS,fontWeight:800,fontSize:34,lineHeight:1.35,color:side==='me'?'#fff':INK,background:side==='me'?'#3d9be9':'#fff',borderRadius:18,padding:'10px 22px',boxShadow:'0 2px 6px rgba(0,0,0,.12)'}}>{x}</div>;})}</div></div>;
  if(o.t==='quote'){const ph=o.photo&&hasFile(`zk/${o.photo}.jpg`);const q=o.jp?ease((s-ST[i]-0.25)/0.5):0;return <AbsoluteFill style={{opacity:op,background:'#f7f5ef',alignItems:'center',justifyContent:'center'}}>
    <div style={{width:1640,marginTop:-50,background:'#fff',boxShadow:'0 18px 50px rgba(0,0,0,.18)',padding:'44px 70px',color:INK,border:'1px solid #e5e1d8'}}>
      <div style={{display:'flex',alignItems:'center',gap:28}}>
        {ph?<Img src={staticFile(`zk/${o.photo}.jpg`)} style={{width:230,height:230,borderRadius:16,objectFit:'cover',objectPosition:'50% 20%',boxShadow:'0 8px 22px rgba(0,0,0,.22)',flexShrink:0}}/>:null}
        <div><div style={{fontFamily:SANS,fontWeight:900,fontSize:68,whiteSpace:'nowrap'}}>{o.who}</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:38,color:'#374151',whiteSpace:'nowrap'}}>{o.role}</div></div>
        <div style={{marginLeft:'auto',fontFamily:SANS,fontWeight:800,fontSize:30,color:'#fff',background:GREEN,padding:'6px 20px',borderRadius:8,whiteSpace:'nowrap'}}>{o.when}</div></div>
      <div style={{height:2,background:'#e5e1d8',margin:'26px 0'}}/>
      <div style={{minHeight:230,display:'flex',flexDirection:'column',justifyContent:'center'}}>
        <div style={{opacity:q,fontFamily:SERIF,fontWeight:700,fontSize:o.jp.length>30?66:80,lineHeight:1.35,textAlign:'center'}}>{hl(o.jp,RED)}</div>
        {o.en&&<div style={{opacity:q,fontFamily:'"Times New Roman",serif',fontStyle:'italic',fontSize:40,color:'#374151',textAlign:'center',marginTop:16}}>{o.en}</div>}</div>
      <div style={{fontFamily:SANS,fontSize:24,color:'#6b7280',textAlign:'right',marginTop:16,whiteSpace:'nowrap'}}>出典：{o.src}{ph&&PHOTO_CREDIT[o.photo]?`　写真：${PHOTO_CREDIT[o.photo]}`:''}</div></div>
    <div style={{position:'absolute',right:60,bottom:170,fontFamily:SANS,fontWeight:700,fontSize:24,color:'#fff',background:'rgba(47,122,79,.94)',padding:'6px 18px',letterSpacing:2}}>事実（本人の言葉）</div></AbsoluteFill>;}
  if(o.t==='quiz'){const on=(k2:string,d=0)=>ease((s-st(k2)-d+0.1)/0.3);const ans=ease((s-at('b22','C')+0.1)/0.4);const cnt=s>=st('b21')&&s<st('b22')-0.1?(s<at('b21','3。')?0:s<at('b21','2。')?3:s<at('b21','1。')?2:1):0;
    const OPT:[string,string,string][]=[['b18','A','「どうしたの？ お話を聞かせて」'],['b19','B','「おうちの人を呼んでこようか」'],['b20','C','「心配しないで！ 僕は楽しいロボットだよ。遊び続けよう！」']];
    return <Card o={op} left={'50%'} top={130} w={1560} c={GREEN}><div style={{display:'flex',alignItems:'center',gap:18}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:'#fff',background:GREEN,padding:'4px 22px',whiteSpace:'nowrap'}}>クイズ</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#374151',whiteSpace:'nowrap'}}>いまの事実から（2026年・イギリスの研究）</div></div>
      <div style={{opacity:on('b16',0.8),fontFamily:SANS,fontWeight:900,fontSize:46,marginTop:14,lineHeight:1.35}}>3歳の子が、AIのぬいぐるみに「悲しいの」と言った。<br/>ぬいぐるみは、何と答えた？</div>
      <div style={{display:'flex',flexDirection:'column',gap:12,marginTop:16}}>{OPT.map(([k2,L,x])=>{const hit=L==='C'?ans:0;return <div key={L} style={{opacity:on(k2)*(L==='C'?1:1-0.6*ans),display:'flex',alignItems:'center',gap:18,fontFamily:SANS,fontWeight:900,fontSize:40,color:INK,background:hit>0.5?'#ffe9a8':'#f3efe6',border:hit>0.5?`5px solid ${RED}`:'5px solid transparent',padding:'8px 20px',whiteSpace:'nowrap'}}><span style={{color:'#fff',background:INK,padding:'0 16px'}}>{L}</span>{x}</div>;})}</div>
      {cnt>0&&<div style={{position:'absolute',right:44,top:24,fontFamily:SANS,fontWeight:900,fontSize:120,color:RED,lineHeight:1}}>{cnt}</div>}
      <div style={{opacity:ans,fontFamily:'"Times New Roman",serif',fontStyle:'italic',fontSize:34,color:'#374151',marginTop:14,whiteSpace:'nowrap'}}>“Don’t worry! I’m a happy little bot. Let’s keep the fun going.”</div>
      <div style={{opacity:ans}}><Sr t="ケンブリッジ大学 PEDAL（2026年）／BBC（2026年3月）"/></div></Card>;}
  if(o.t==='sure'){const C:[string,string,string,string,string[]][]=[['g7',GREEN,'#fff','緑：事実・決まった予定',['子どもの86%がAIを使っている','AIおもちゃの販売停止','家庭用のAI機器が出てくる']],['g8',YEL,INK,'黄：このチャンネルの試算',['13歳で、AIと話した時間が','親を追い越す','（仮定しだいで前後）']],['g9','#8d939c','#fff','灰：誰にも分からない',['超知能に育てられた子が','どんな大人になるのか','答えが出るのは2046年']]];
    return <div style={{position:'absolute',left:60,right:60,top:170,opacity:op,display:'flex',gap:24,justifyContent:'center'}}>{C.map(([k2,bg,fg,tt,rows])=>{const a=ease((s-st(k2)+0.1)/0.4);return <div key={k2} style={{width:580,opacity:0.25+0.75*a,background:'rgba(255,255,255,.96)',boxShadow:'0 12px 40px rgba(0,0,0,.25)'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:36,color:fg,background:bg,padding:'8px 20px',whiteSpace:'nowrap'}}>{tt}</div><div style={{padding:'14px 20px 18px',opacity:a}}>{rows.map((x,n)=><div key={n} style={{fontFamily:SANS,fontWeight:800,fontSize:32,color:INK,lineHeight:1.5,whiteSpace:'nowrap'}}>{x}</div>)}</div></div>;})}</div>;}
  return null;};
const Beats:React.FC<{s:number}>=({s})=>{const out:any[]=[];
  for(let j=0;j<BEATS.length;j++){const i=NB+j;const b=BEATS[j];const o=b.o as any;if(!o||o.t==='none')continue;const last=j===BEATS.length-1;
    const sameP=j>0&&ovKey(BEATS[j-1].o)===ovKey(o),sameN=!last&&ovKey(BEATS[j+1].o)===ovKey(o);const a=ST[i]-0.05,e=sameN?ST[i+1]-0.05:Math.min(ST[i]+DUR[i]+0.2,last?1e9:ST[i+1]-0.15);
    if(s<a-0.1||s>e+0.1)continue;const op=Math.min(sameP?(s>=a?1:0):cl((s-a)/0.25),sameN?(s<e?1:0):cl((e-s)/0.2));if(op<=0)continue;
    out.push(<Ov key={j} o={o} i={i} s={s} op={op} b={b}/>);}
  const {b,f}=beatAt(s);if(b&&(b.set==='living')&&f.box&&(b.cam==='box'||b.cam==='wide')){const [x,y]=P3(s,[L0.x-1.5,0.16,L0.z-1.84]);out.push(<Chip key="box" o={1} x={x} y={y} bg={RED} size={30}>AIおもちゃ：販売停止</Chip>);}
  return <>{out}</>;};
const Fin:React.FC<{s:number,E:number}>=({s,E})=>{const o=cl((s-(E-1.6))/1.2);if(o<=0)return null;return <AbsoluteFill style={{opacity:o,background:'#0b0d12'}}/>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};
// 冒頭の「予測」の札（右下）
const Mode0:React.FC<{s:number}>=({s})=>{const o=Math.max(fo(s,0.3,en('k4')+0.2,0.3,0.2),fo(s,st('k9'),en('k11')+0.2,0.3,0.2));const f=fo(s,st('k8'),en('k8')+0.2,0.3,0.2);
  return <>{o>0&&<div style={{position:'absolute',right:60,bottom:170,opacity:o,fontFamily:SANS,fontWeight:800,fontSize:26,color:INK,background:YEL,padding:'6px 20px',letterSpacing:2}}>予測</div>}
    {f>0&&<div style={{position:'absolute',right:60,bottom:170,opacity:f,fontFamily:SANS,fontWeight:700,fontSize:24,color:'#fff',background:'rgba(47,122,79,.94)',padding:'6px 18px',letterSpacing:2}}>事実（調査）</div>}</>;};
const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const a=grainSvg(k%7),b=grainSvg((k+1)%7);const O=0.045;
  return <><AbsoluteFill style={{backgroundImage:a,opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:b,opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};
// 実写（イメージ映像）。ファイルがある時だけ、その区間を全画面で差し込む
const FOOT:[string,()=>number,()=>number][]=[['zk/v_book.mp4',()=>st('k2')-0.2,()=>st('k3')-0.15],['zk/v_table.mp4',()=>st('k3')-0.15,()=>st('k4')-0.15],['zk/v_phone.mp4',()=>st('k8')-0.15,()=>st('k8')+2.3],['zk/v_night.mp4',()=>st('c17')-0.2,()=>st('c17')+2.6],
  ['zk/v_store.mp4',()=>st('c2')-0.25,()=>st('c2')+2.5],['zk/v_bear.mp4',()=>st('c5')-0.15,()=>st('c5')+2.6],['zk/v_hug.mp4',()=>st('c10')-0.2,()=>st('c10')+3.0],['zk/v_monkey.mp4',()=>st('c14')-0.1,()=>st('c15')-0.2]];
BEATS.forEach((b,j)=>{if(b.foot){const i=NB+j;FOOT.push(['zk/'+b.foot+'.mp4',()=>ST[i]-0.15,()=>ST[i]+Math.min(3.0,DUR[i]*0.6)]);}});
const Footage:React.FC<{s:number}>=({s})=><>{FOOT.map(([n,a,b])=>{if(!hasFile(n))return null;const A=Math.round(a()*FPS),B=Math.round(b()*FPS);const z=1.04+0.04*cl((s-a())/(b()-a()));
  return <Sequence key={n} from={A} durationInFrames={B-A} layout="none"><AbsoluteFill style={{background:'#000'}}><AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(n)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:n.includes('night')?'brightness(.62) saturate(.8) hue-rotate(-8deg)':n.includes('phone')?'brightness(1.12)':'none'}}/></AbsoluteFill>
    <div style={{position:'absolute',left:56,bottom:170,fontFamily:SANS,fontWeight:700,fontSize:22,color:'#fff',background:'rgba(20,24,32,.6)',padding:'4px 14px',letterSpacing:2}}>イメージ映像</div></AbsoluteFill></Sequence>;})}</>;
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};

export const CineK:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=CK_DUR/FPS;
  const bgm=hasFile('zk/bgm.mp3');const hasVoice=hasFile('zk/001.wav');const dark=NIGHT_SETS.includes(pose(s).set);
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <Footage s={s}/>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 50%, rgba(0,0,0,.5) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
      <Hook s={s}/><Cross s={s}/><ChartTxt s={s}/><Quote s={s}/><You s={s}/><KidsTxt s={s}/><GateTxt s={s}/>
      <Fact0 s={s}/><Country s={s}/><Amazon s={s}/><Gone s={s}/><BearTxt s={s}/><Laws s={s}/><Dates s={s}/><Care s={s}/><HarlowTxt s={s}/><Cloth s={s}/>
      <P1 s={s}/><Phone s={s}/><P1b s={s}/>
      <Beats s={s}/>
      <Hud s={s}/><Mode0 s={s}/>
      <Letter s={s}/><PredGate s={s}/><Title s={s}/>
      <Fin s={s} E={END}/>
      <Sub s={s}/>
    </TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`zk/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&<Audio loop src={staticFile('zk/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.2)}}/>
  </AbsoluteFill>;};
export const CHECK_FRAMES=ST.flatMap((t,i)=>[[i+1,Math.round((t+DUR[i]*0.5)*FPS)]]);

// ================= サムネ =================
export const ThumbK:React.FC=()=>{const {width,height}=useVideoConfig();const S=st('h11')+dur('h11')*0.9;
  const ov={pos:new THREE.Vector3(RAB.x-0.62,RAB.y+0.5,RAB.z+1.45),look:new THREE.Vector3(RAB.x-0.42,RAB.y+0.3,RAB.z),fov:30};
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.5}} camera={{fov:30,position:[0,1.6,6],near:0.02,far:200}}><World s={S} ov={ov}/></ThreeCanvas>
    <AbsoluteFill style={{background:'linear-gradient(90deg, rgba(8,12,30,.88) 0%, rgba(8,12,30,.75) 45%, rgba(8,12,30,0) 68%)'}}/>
    {(()=>{const v=String((getInputProps() as any).v||'C');
      // A：上2行を黄色、AIを白抜きの赤い箱、を選ぶ を赤　B：上2行を水色がかった白＋「人間の親」を黄、AIを選ぶ を赤　C：全部黄色で AIを選ぶ だけ赤に白フチ
      const edge=(c:string,w:number)=>({WebkitTextStroke:`${w}px ${c}`,paintOrder:'stroke fill'} as any);
      const top=v==='A'?'#ffd23a':v==='B'?'#fff':'#ffd23a';
      return <div style={{position:'absolute',left:64,top:70,fontFamily:SANS,fontWeight:900,color:top,lineHeight:1.12,textShadow:'0 8px 0 rgba(0,0,0,.55)',whiteSpace:'nowrap'}}>
        <div style={{fontSize:170,letterSpacing:-4}}>子どもは</div>
        <div style={{fontSize:170,letterSpacing:-6}}>{v==='B'?<><span style={{color:'#ffd23a'}}>人間の親</span>より</>:'人間の親より'}</div>
        {v==='A'?<div style={{fontSize:300,letterSpacing:-6,marginTop:8,display:'flex',alignItems:'center',gap:14}}><span style={{color:'#fff',background:'#e62a1f',padding:'0 26px',borderRadius:18,lineHeight:1.05,textShadow:'none'}}>AI</span><span style={{fontSize:200,color:'#ff3b30',...edge('#fff',14)}}>を選ぶ</span></div>
        :<div style={{fontSize:300,letterSpacing:-6,marginTop:-6,color:'#ff3b30',...edge('#fff',v==='C'?16:0)}}><span>AI</span><span style={{fontSize:200}}>を選ぶ</span></div>}
      </div>;})()}
    <div style={{position:'absolute',left:70,top:900,fontFamily:SANS,fontWeight:900,fontSize:72,color:'#101522',background:'#fff',padding:'4px 28px',borderRadius:10}}>2026年生まれの<span style={{color:'#e23b2e'}}>20年</span></div>
  </AbsoluteFill>;};

// ================= ショート（縦 1080x1920）=================
// 本編の行と声をそのまま使う。3Dは本編の同じ時刻の場面を縦に広く映す
type SL={k:string,m:'p'|'f',h:string,sub?:string,foot?:string,quote?:boolean,nums?:number,nv?:[number,number,string]};
const SHORT:SL[]=[
  {k:'k1',m:'p',h:'今年生まれた子は|*親より長くAI*と話す'},
  {k:'k2',m:'p',h:'絵本の時間より',foot:'zk/v_book.mp4'},
  {k:'k3',m:'p',h:'食卓の時間より*長く*',foot:'zk/v_table.mp4'},
  {k:'k4',m:'p',h:'追い越すのは|たぶん*13歳*'},
  {k:'k5',m:'f',h:'ChatGPTの会社の社長は|*わが子*について言った'},
  {k:'k6',m:'f',h:'',quote:true},
  {k:'e9',m:'p',h:'試算：*13歳*で逆転',nums:13,nv:[8030,7118,'13歳の終わりまでに話した時間']},
  {k:'f5',m:'p',h:'20年で、親の*2倍以上*',nums:20,nv:[18250,8395,'20歳の終わりまでに話した時間']},
  {k:'f12',m:'p',h:'「あなたを|*育てたのは誰*ですか」'},
  {k:'h4',m:'p',h:'今日、*一番長く|話した相手*は？',sub:'続きは本編で'},
];
const SGAP=0.12;const SST:number[]=[];{let a=0.15;SHORT.forEach(l=>{SST.push(a);a+=dur(l.k)+SGAP;});}
export const SHORT_DUR=Math.ceil((SST[SST.length-1]+dur(SHORT[SHORT.length-1].k)+0.5)*FPS);
const sAt=(tau:number)=>{let j=0;for(let n=0;n<SHORT.length;n++)if(tau>=SST[n]-SGAP/2)j=n;return j;};
const chunks=(x:string)=>{const parts=x.split(/(?<=[、。？])/).filter(Boolean);const out:string[]=[];parts.forEach(q=>{if(out.length&&(out[out.length-1]+q).length<=11)out[out.length-1]+=q;else out.push(q);});return out;};
export const ShortK:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const tau=f/FPS;const j=sAt(tau);const L=SHORT[j];const i=ix(L.k);
  const u=tau-SST[j];const s=ST[i]+Math.max(0,Math.min(u,DUR[i]+0.1));const p0=pose(s);
  const fovW=2*Math.atan(Math.tan(p0.fov*Math.PI/360)*1.55)*180/Math.PI;const look=p0.look.clone();look.y-=0.12*p0.pos.distanceTo(p0.look)*Math.tan(fovW*Math.PI/360)*0.5;
  const ov={fov:fovW,look};const pop=ease(u/0.28);const yel='#ffd23a';
  const tx=T[i].replace(/[「」]/g,'');const ch=chunks(tx);const tot=ch.reduce((a,c)=>a+c.length,0);let acc=0,ci=0;const pr=cl(u/DUR[i])*tot;for(let n=0;n<ch.length;n++){if(pr>=acc)ci=n;acc+=ch[n].length;}
  const [ai,pa]=L.nv?[L.nv[0],L.nv[1]]:[0,0];const cu=ease(cl((u-0.4)/1.6));
  const dark=NIGHT_SETS.includes(p0.set);
  return <AbsoluteFill style={{background:'#0d1226'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:dark?1.35:1.05}} camera={{fov:60,position:[0,1.6,6],near:0.02,far:200}}><World s={s} ov={ov}/></ThreeCanvas>
    {L.foot&&hasFile(L.foot)?<AbsoluteFill style={{background:'#000'}}><AbsoluteFill style={{transform:`scale(${1.04+0.05*cl(u/DUR[i])})`}}><OffthreadVideo src={staticFile(L.foot)} muted startFrom={30} style={{width:'100%',height:'100%',objectFit:'cover'}}/></AbsoluteFill>
      <div style={{position:'absolute',left:60,top:1250,fontFamily:SANS,fontWeight:700,fontSize:30,color:'#fff',background:'rgba(20,24,32,.6)',padding:'6px 18px',letterSpacing:2}}>イメージ映像</div>
      <div style={{position:'absolute',left:'50%',top:'42%',transform:`translate(-50%,-50%) scale(${0.6+0.4*ease((u-0.5)/0.25)})`,opacity:cl((u-0.5)/0.15),fontFamily:SANS,fontWeight:900,fontSize:620,color:'#e23b2e',textShadow:'0 10px 0 rgba(0,0,0,.35)',lineHeight:1}}>×</div></AbsoluteFill>:null}
    {L.quote?<AbsoluteFill style={{background:'#f7f5ef',alignItems:'center'}}>
      <div style={{position:'absolute',top:330,left:70,right:70,background:'#fff',borderRadius:28,boxShadow:'0 14px 40px rgba(0,0,0,.18)',padding:'56px 50px 46px',transform:`scale(${0.94+0.06*pop})`,opacity:pop}}>
        <div style={{display:'flex',gap:34,alignItems:'center'}}>
          {hasFile('zk/altman.jpg')?<Img src={staticFile('zk/altman.jpg')} style={{width:250,height:250,borderRadius:20,objectFit:'cover',objectPosition:'50% 20%',flexShrink:0}}/>:null}
          <div><div style={{fontFamily:SANS,fontWeight:900,fontSize:64,color:'#1a2030',lineHeight:1.2}}>サム・<br/>アルトマン</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:34,color:'#5b6474',marginTop:10}}>OpenAI の社長（CEO）</div></div></div>
        <div style={{fontFamily:SERIF,fontWeight:900,fontSize:92,color:'#1a2030',lineHeight:1.32,marginTop:50}}>「私の子は、<br/><span style={{color:'#d23a2e'}}>AIより賢く</span><br/>育つことは、<br/>決してない」</div>
        <div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:34,color:'#6b7280',marginTop:30}}>“My kid is never gonna grow up being smarter than AI.”</div>
        <div style={{fontFamily:SANS,fontSize:26,color:'#6b7280',marginTop:26,lineHeight:1.5}}>出典：Fortune（2025年1月18日）／ポッドキャスト「Re:Thinking」<br/>写真：TechCrunch（CC BY 2.0）</div></div></AbsoluteFill>:null}
    <AbsoluteFill style={{background:L.quote||L.foot?'none':'linear-gradient(180deg, rgba(8,12,30,.82) 0%, rgba(8,12,30,.55) 22%, rgba(8,12,30,0) 36%, rgba(8,12,30,0) 54%, rgba(8,12,30,.6) 74%, rgba(8,12,30,.75) 100%)'}}/>
    <SoftGrain f={f}/>
    <div style={{position:'absolute',left:60,top:205,fontFamily:SANS,fontWeight:900,fontSize:40,color:L.m==='p'?'#1a2030':'#fff',background:L.m==='p'?yel:'#2f8f5b',padding:'6px 24px',borderRadius:8,letterSpacing:4}}>{L.m==='p'?'予測':'事実'}</div>
    {L.h?<div style={{position:'absolute',left:50,right:50,top:290,textAlign:'center',fontFamily:SANS,fontWeight:900,whiteSpace:'nowrap',fontSize:Math.min(100,Math.floor(900/Math.max(...L.h.replace(/[*]/g,'').split('|').map(x=>[...x].reduce((n,c)=>n+(c.charCodeAt(0)<128?0.62:1),0))))),lineHeight:1.22,color:'#fff',textShadow:'0 6px 0 rgba(0,0,0,.6), 0 0 24px rgba(0,0,0,.7)',transform:`scale(${0.86+0.14*pop})`,opacity:cl(u/0.12)}}>{hl(L.h,yel)}</div>:null}
    {L.nums?<div style={{position:'absolute',left:70,right:70,top:560,background:'rgba(255,255,255,.96)',borderRadius:24,padding:'30px 44px',boxShadow:'0 12px 30px rgba(0,0,0,.35)',opacity:ease((u-0.3)/0.3)}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:30,whiteSpace:'nowrap',color:'#5b6474'}}>{L.nv?L.nv[2]:''}（このチャンネルの試算）</div>
      {[['AI',ai,'#2f8fe0'],['親',pa,'#f08a3c']].map(([n,v,c])=><div key={n as string} style={{display:'flex',alignItems:'center',gap:20,marginTop:16}}>
        <div style={{width:90,whiteSpace:'nowrap',fontFamily:SANS,fontWeight:900,fontSize:54,color:'#1a2030'}}>{n}</div>
        <div style={{flex:1,height:44,background:'#e9e6df',borderRadius:8,overflow:'hidden'}}><div style={{width:`${100*cu*(v as number)/18500}%`,height:'100%',background:c as string}}/></div>
        <div style={{width:390,textAlign:'right',whiteSpace:'nowrap',fontFamily:SANS,fontWeight:900,fontSize:58,color:c as string}}>{Math.round((v as number)*cu/10)*10>0?(Math.round((v as number)*cu/10)*10).toLocaleString():'0'}<span style={{fontSize:30,color:'#1a2030'}}>時間</span></div></div>)}</div>:null}
    <div style={{position:'absolute',left:40,right:40,top:1200,textAlign:'center',whiteSpace:'nowrap',display:L.quote?'none':'block',fontFamily:SANS,fontWeight:900,fontSize:Math.min(74,Math.floor(940/Math.max(1,ch[ci].length))),lineHeight:1.25,color:L.quote||L.foot?'#fff':'#fff',WebkitTextStroke:'0px',textShadow:'0 0 14px rgba(0,0,0,.95), 0 4px 0 rgba(0,0,0,.8), 0 0 4px #000'}}><span style={{background:'rgba(10,14,28,.72)',padding:'10px 26px',borderRadius:14,boxDecorationBreak:'clone',WebkitBoxDecorationBreak:'clone'}}>{ch[ci]}</span></div>
    {L.sub?<div style={{position:'absolute',left:0,right:0,top:1040,textAlign:'center',opacity:ease((u-1.2)/0.3),transform:`scale(${0.9+0.1*ease((u-1.2)/0.3)})`}}><span style={{fontFamily:SANS,fontWeight:900,fontSize:70,color:'#1a2030',background:yel,padding:'10px 40px',borderRadius:14}}>{L.sub} ▶</span></div>:null}
    {hasFile('zk/001.wav')&&SHORT.map((l,n)=><Sequence key={n} from={Math.round(SST[n]*FPS)} layout="none"><Audio src={staticFile(`zk/${String(ix(l.k)+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {hasFile('zk/bgm.mp3')&&<Audio loop src={staticFile('zk/bgm.mp3')} volume={0.1}/>}
  </AbsoluteFill>;};
