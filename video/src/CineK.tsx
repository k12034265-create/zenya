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
import {Room,Table,Kids,Gates,Store,Kitchen,Egg,Harlow,Night,D0,G0,Y0,S0,K0,E0,H0,N0,RAB,BOOK_AT,CHART_X,CHART_Y0,CHART_H,CRIB_AT,GATE_Z,GATE_T,gateOn,kidsN,chartAge,hoursAt,WIRE_X,CLOTH_X} from './CKsets';
import {T,VOICE_LINES,DUR,ST,CK_DUR,st,en,at,dur,cl,ease,fo,FPS,prevEn} from './ckscript';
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
const segAt=(s:number)=>{let i=0;while(i<SEGS.length-1&&s>=SEGS[i+1].a)i++;return i;};
export const pose=(s:number)=>{const i=segAt(s);const g=SEGS[i];const b=i<SEGS.length-1?SEGS[i+1].a:CK_DUR/FPS;const u=ease(cl((s-g.a)/(b-g.a))*0.5+0.0)*2; // 前半のなめらかな動き出しだけ使い、止まらずに次へ
  const k=Math.min(1,u);return {pos:g.p[0].clone().lerp(g.q[0],k),look:g.p[1].clone().lerp(g.q[1],k),fov:g.p[2]+(g.q[2]-g.p[2])*k,set:g.set};};
const camArr=(s:number)=>{const p=pose(s);return [p.pos.toArray(),p.look.toArray(),p.fov] as [number[],number[],number];};
const P3=(s:number,pt:number[])=>{const [c,l,f]=camArr(s);return proj3(c,l,f,pt);};

const Rig:React.FC<{p:any}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= 3Dの世界 =================
const NIGHT_SETS=['roomN','table','night'];
const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const set=p.set;const night=NIGHT_SETS.includes(set);
  const bg=set==='roomN'?'#3b3d4c':set==='table'?'#3a3c48':set==='night'?'#262a38':set==='gates'?'#dfeef5':set==='harlow'?'#e7e3d8':'#f1e6d6';
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[bg]}/>
    <hemisphereLight args={[night?'#aab4d6':'#fff6ea',night?'#5a4c40':'#b89c7c',set==='night'?0.5:night?0.62:1.15]}/>
    <ambientLight intensity={night?0.12:0.2}/>
    {!night&&<directionalLight position={[3,8,5]} intensity={1.5} color={'#ffffff'}/>}
    {night&&<directionalLight position={[-3,5,4]} intensity={0.45} color={'#9fb4e8'}/>}
    {(set==='room'||set==='roomN')&&<Room s={s} night={set==='roomN'}/>}
    {set==='table'&&<Table s={s}/>}
    {set==='kids'&&<Kids s={s}/>}
    {set==='gates'&&<Gates s={s}/>}
    {set==='store'&&<Store s={s}/>}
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
const Hud:React.FC<{s:number}>=({s})=>{let o=cl((s-st('c1')+0.2)/0.6);for(const [a,b] of HUD_HIDE)o*=1-fo(s,st(a)-0.2,en(b)+0.3,0.25,0.3);if(s<st('c1')-0.2||o<=0)return null;
  const pred=s>=st('c16')-0.1;const [ai,pa]=hoursAt(0.02+0.1*cl((s-st('c1'))/(en('c20')-st('c1'))));const night=NIGHT_SETS.includes(pose(s).set);const bg=night?'rgba(20,24,32,.72)':'rgba(255,255,255,.92)';const fg=night?'#fff':INK;
  return <><div style={{position:'absolute',left:56,top:48,opacity:o,display:'flex',alignItems:'center',gap:14}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:'#fff',background:pred?YEL:GREEN,padding:'6px 18px',whiteSpace:'nowrap'}}>{pred?'予測':'事実'}</div>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:fg,background:bg,padding:'6px 20px',whiteSpace:'nowrap'}}>出発点　2026年・0歳</div></div>
    <div style={{position:'absolute',right:56,top:48,opacity:o,background:bg,color:fg,padding:'10px 20px',width:400}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:20,opacity:.8,whiteSpace:'nowrap'}}>この子が話した時間の合計（試算）</div>
      {[['AI',ai,BLUE],['親',pa,PARENT]].map(([n,v,c])=><div key={n as string} style={{display:'flex',alignItems:'center',gap:10,marginTop:6}}>
        <div style={{fontFamily:SANS,fontWeight:900,fontSize:24,width:44,whiteSpace:'nowrap'}}>{n}</div>
        <div style={{flex:1,height:14,background:night?'rgba(255,255,255,.18)':'#e5e1d8'}}><div style={{width:`${Math.min(100,(v as number)/18000*100*40)}%`,height:'100%',background:c as string}}/></div>
        <div style={{fontFamily:SANS,fontWeight:800,fontSize:22,width:92,textAlign:'right',whiteSpace:'nowrap'}}>{Math.round(v as number)}時間</div></div>)}</div></>;};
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
