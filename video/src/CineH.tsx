// 会社乗っ取りの回 試作：冒頭〜1章の途中（鍵束を主役、夜のフロアの模型で10時間を再現）
// 作りの決まり（rules 11）：3Dの高さは上面の高さから置く／文字の入った物は揺らさない／半透明を重ねて入れ替えない／立体の上に文字を書かない（札は画面に重ねる）／影は形を決めたぼかし影
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,getStaticFiles,OffthreadVideo,getInputProps} from 'remotion';
import {SceneLint,HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {RBox} from './SoftKit';
import {proj3} from './DKit';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SANS,SERIF,ORANGE,RED,INK,GREEN,rnd,V,Shade,Spot,Core} from './C10parts';
import {LINES,T,VOICE_LINES,DUR,ST,CH_DUR,st,en,at,dur,cl,ease,fo,FPS,prevEn,inR} from './cHscript';
export {T,VOICE_LINES,CH_DUR};
const LINT=!!(getInputProps() as any).lint;
const YEL='#f2c230';const BLUE='#4f86c6';
const nw:React.CSSProperties={whiteSpace:'nowrap'};

// ================= 場所 =================
// ロビー（原点）：受付カウンターの上に鍵掛けと鍵束、AIの箱、80ページの束
const CNT_H=0.98,CNT_T=0.04;const CTOP=CNT_H+CNT_T;
const STAND=V(0.62,CTOP,-0.62);const POST_H=0.34;
const RING=V(STAND.x,CTOP+POST_H-0.055,STAND.z+0.075); // 輪の中心（フックの先にかかる）
const RING_R=0.055;
const AIS=0.62;const AIBOX_FOOT=0.37*AIS;const LBOX=V(-0.72,CTOP+AIBOX_FOOT,-0.62);
const PAPER=V(-0.08,CTOP,-0.55);
// 夜のフロアの模型
const F0=V(30,0,0);const WALL_H=0.3,WALL_T=0.06;
const FBOX=V(0,0.37*AIS,2.55); // 玄関の外のAIの箱（床の上）

// ================= 時間 =================
const nightLobby=(s:number)=>(s>=st('o3')-0.15&&s<st('o10')-0.2)||s>=prevEn('h1');
const KEY_T=[()=>at('h5','1本目'),()=>at('h7','地図'),()=>st('h14')+0.5,()=>st('h16')+0.5,()=>9999];
const keyOn=(i:number,s:number)=>ease((s-KEY_T[i]())/0.7);
// 1章の時計（再現イメージ：報告書は段階ごとの時刻を書いていない）
const CLOCK:[()=>number,number][]=[[()=>st('h5'),0],[()=>st('h7'),0.8],[()=>st('h9'),1.6],[()=>st('h14'),3.2],[()=>st('h16'),4.6],[()=>st('h18'),6.1]];
const aiHours=(s:number)=>{let v=0;for(let i=0;i<CLOCK.length;i++){const [t,h]=CLOCK[i];const p=i?CLOCK[i-1][1]:0;v=p+(h-p)*ease((s-t())/1.4);if(s<t()+1.4)break;}return v;};
// 場面（カメラがどこにいるか）
type Seg=[()=>number,()=>number,'L'|'F'|'K'];
const SEGS:Seg[]=[
  [()=>0,()=>st('h1')+0.1,'L'],
  [()=>at('h1','ユニット')+0.1,()=>st('h5')-0.1,'F'],
  [()=>st('h5')-0.1,()=>en('h5')+0.15,'K'],
  [()=>en('h5')+0.15,()=>st('h14')+0.05,'F'],
  [()=>st('h14')+0.05,()=>st('h14')+1.55,'K'],
  [()=>st('h14')+1.55,()=>st('h16')+0.05,'F'],
  [()=>st('h16')+0.05,()=>st('h16')+1.55,'K'],
  [()=>st('h16')+1.55,()=>99999,'F'],
];
const where=(s:number)=>{for(const [a,b,w] of SEGS)if(s>=a()&&s<b())return w;return 'L';};

// 鍵の位置（カメラより先に決める）
const KEY_A=[-0.9,-0.45,0,0.45,0.9];
const keyPos=(i:number)=>{const a=KEY_A[i];return RING.clone().add(V(Math.sin(a)*(RING_R+0.075),-Math.cos(a)*(RING_R+0.075),0.004));};
// ================= カメラ =================
type K=[number,THREE.Vector3,THREE.Vector3,number];
const RINGC=RING.clone().add(V(0,-0.08,0));
const KR=(t:number,i:number):K[]=>{const p=keyPos(i);return [[t,RINGC.clone().add(V(0.05,0.03,0.42)),RINGC.clone(),30],[t+1.5,RINGC.clone().add(V(0.02,0.02,0.34)),p.clone().add(V(0,0.02,0)),28]];};
const FW=(t:number):K=>[t,F0.clone().add(V(0,5.6,5.4)),F0.clone().add(V(0,0,-0.1)),42];
const fl=(x:number,y:number,z:number)=>F0.clone().add(V(x,y,z));
const KEYS:K[]=[
  // 0〜1秒：鍵束のアップ→ロビー全体へ（昼）
  [0,RINGC.clone().add(V(0.12,0.02,0.36)),RINGC.clone(),30],
  [at('o1','AIは'),V(0.5,1.55,1.5),V(0.1,CTOP+0.15,-0.6),40],
  [en('o1'),V(-0.2,1.6,2.4),V(0,1.25,-1),44],
  // 夜：80ページの束が落ちてくる
  [st('o3')-0.1,V(0.1,1.5,1.1),PAPER.clone().add(V(0,0.08,0)),38],
  [en('o3'),V(0.0,1.4,0.8),PAPER.clone().add(V(0,0.04,0)),34],
  [st('o4'),V(-0.35,1.45,1.0),V(-0.4,CTOP+0.15,-0.6),36],
  [en('o4')+0.3,V(-0.55,1.35,0.7),LBOX.clone(),32],
  // 昼に戻って鍵束
  [st('o10')-0.25,RINGC.clone().add(V(0.25,0.06,0.85)),RINGC.clone().add(V(0,-0.03,0)),32],
  [en('o10'),RINGC.clone().add(V(0.12,0.05,0.72)),RINGC.clone().add(V(0,-0.03,0)),30],
    [st('o12'),V(-0.1,1.65,2.4),V(0,1.2,-1),44],
  [en('o16'),V(0.2,1.6,2.1),V(0.05,1.2,-1),42],
  // 1章：フロアの模型
  [at('h1','ユニット')+0.1,fl(0.2,6.4,6.4),fl(0,0,-0.2),40],
  [en('h1')+0.3,fl(0,5.8,5.6),fl(0,0,-0.1),42],
  [en('h4'),fl(-0.6,5.0,5.2),fl(0,0,0),42],
  [st('h4b')+0.2,fl(0.4,1.2,4.1),fl(-0.3,0.3,2.6),34],
  [en('h4b'),fl(0.3,1.1,3.8),fl(-0.3,0.3,2.6),30],
  // h5：鍵束（1本目）
  ...KR(st('h5')-0.1,0),
  // 玄関
  [en('h5')+0.15,fl(1.2,1.25,4.6),fl(0,0.25,2.3),38],
  [en('h6'),fl(0.8,1.6,4.4),fl(0,0.2,1.8),40],
  // 偵察：上から地図
  [st('h7')+0.3,fl(0,5.2,4.6),fl(0,0,0),42],
  [en('h7'),fl(0.4,6.0,5.0),fl(0,0,-0.2),42],
  [en('h8'),FW(0)[1],FW(0)[2],42],
  [en('h9'),fl(1.2,4.4,4.6),fl(0.3,0,-0.1),42],
  // 冷蔵庫と付箋（キッチン：右手前）
  [st('h10'),fl(2.2,2.2,4.4),fl(1.9,0.2,0.9),40],
  [st('h11'),fl(1.9,1.0,3.3),fl(2.2,0.45,1.4),36],
  [en('h11')+0.1,fl(1.95,0.95,3.1),fl(2.2,0.45,1.4),34],
  [st('h12')+0.5,fl(-0.55,1.0,2.7),fl(-1.55,0.25,1.25),36],
  [en('h12')+0.2,fl(-0.65,0.95,2.55),fl(-1.55,0.25,1.25),34],
  [en('h13'),fl(1.6,1.5,3.6),fl(2.0,0.35,1.2),38],
  // h14：鍵束（3本目）→保管庫（左奥）
  ...KR(st('h14')+0.05,2),
  [st('h14')+1.55,fl(-1.4,1.6,1.4),fl(-2.0,0.25,-1.2),40],
  [en('h14'),fl(-1.5,1.2,0.6),fl(-2.1,0.3,-1.4),36],
  [en('h15'),fl(-1.6,1.1,0.3),fl(-2.15,0.35,-1.45),32],
  // h16：鍵束（4本目）→金庫室（中央奥）
  ...KR(st('h16')+0.05,3),
  [st('h16')+1.55,fl(-0.5,1.6,1.4),fl(0,0.35,-1.4),38],
  [en('h16'),fl(-0.45,1.4,0.9),fl(0,0.45,-1.4),36],
  [en('h17'),fl(-0.4,1.35,0.7),fl(0,0.6,-1.3),36],
  // まだ1日もたっていない：引いて全体
  [st('h18'),fl(0.3,3.0,3.4),fl(0,0,-0.4),42],
  [en('h18')+3,fl(0.2,6.0,6.6),fl(0.2,0,0.3),40],
];
KEYS.sort((a,b)=>a[0]-b[0]);
const pose=(s:number)=>{let i=0;while(i<KEYS.length-2&&s>=KEYS[i+1][0])i++;const [t0,p0,l0,f0]=KEYS[i],[t1,p1,l1,f1]=KEYS[i+1];
  const far=p0.distanceTo(p1)>8;const u=far?(s<t1-0.05?0:1):ease((s-t0)/Math.max(0.01,t1-t0));
  const w=V(Math.sin(s*0.6)*0.006,Math.sin(s*0.8+1)*0.005,0);
  return {pos:p0.clone().lerp(p1,u).add(w),look:l0.clone().lerp(l1,u),fov:f0+(f1-f0)*u};};
const scr=(s:number,p:THREE.Vector3)=>{const c=pose(s);return proj3(c.pos.toArray(),c.look.toArray(),c.fov,p.toArray());};

const Rig:React.FC<{p:any}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= 鍵（つり下がる向き：持ち手が上） =================
const Key:React.FC<{on:number,gold?:boolean}>=({on,gold})=>{const c=gold?new THREE.Color('#d9a93a'):new THREE.Color('#d3d7de').lerp(new THREE.Color(YEL),on);const em=gold?0.12:0.16*on;
  const m=<meshStandardMaterial color={c} metalness={0.35} roughness={0.38} emissive={c} emissiveIntensity={em}/>;
  return <group>
    <mesh position={[0,-0.014,0]}><torusGeometry args={[0.012,0.0045,10,32]}/>{m}</mesh>
    <mesh position={[0,-0.034,0]}><boxGeometry args={[0.012,0.008,0.006]}/>{m}</mesh>
    <mesh position={[0,-0.085,0]}><boxGeometry args={[0.009,0.095,0.005]}/>{m}</mesh>
    {[0,1,2].map(j=><mesh key={j} position={[0.008,-0.098-j*0.017,0]}><boxGeometry args={[0.009,0.008+(j%2)*0.004,0.005]}/>{m}</mesh>)}
  </group>;};
const Keyring:React.FC<{s:number}>=({s})=><group>
  {/* 輪 */}
  <mesh position={RING.toArray()}><torusGeometry args={[RING_R,0.0035,10,48]}/><meshStandardMaterial color={'#b9bdc4'} metalness={0.85} roughness={0.28}/></mesh>
  {KEY_A.map((a,i)=>{const k=keyOn(i,s);const top=RING.clone().add(V(Math.sin(a)*RING_R,-Math.cos(a)*RING_R,0.004));
    return <group key={i} position={top.toArray()} rotation={[0,0,a]}><group rotation={[0,(Math.PI/2)*k,0]}><Key on={k}/></group></group>;})}
</group>;
// 鍵掛けの台：台座＋柱＋手前に出たフック（輪は先端にかかる）
const KeyStand:React.FC=()=><group>
  <Shade at={[STAND.x,CTOP,STAND.z]} w={0.26} d={0.2} o={0.35}/>
  <RBox w={0.2} h={0.025} d={0.14} r={0.008} at={[STAND.x,CTOP,STAND.z]} color={'#8a5a35'}/>
  <RBox w={0.03} h={POST_H} d={0.03} r={0.006} at={[STAND.x,CTOP+0.025,STAND.z-0.02]} color={'#8a5a35'}/>
  <mesh position={[STAND.x,CTOP+POST_H-0.015,STAND.z+0.03]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.004,0.004,0.1,10]}/><meshStandardMaterial color={'#9aa0a8'} metalness={0.8} roughness={0.3}/></mesh>
  <mesh position={[STAND.x,CTOP+POST_H-0.03,STAND.z+0.078]}><cylinderGeometry args={[0.004,0.004,0.03,10]}/><meshStandardMaterial color={'#9aa0a8'} metalness={0.8} roughness={0.3}/></mesh>
</group>;

// ================= AIの箱（9本目からの絵：ガラスの箱と回る輪） =================
const aiYel=(s:number)=>Math.max(fo(s,st('h4b')-0.2,en('h4b')+0.4,0.3,0.5),fo(s,st('h6'),en('h9')+0.3,0.4,0.5));
let SPIN:number[]|null=null;
const spinAt=(s:number)=>{if(!SPIN){SPIN=[0];let a=0;for(let k=1;k*0.1<CH_DUR/FPS+5;k++){const y=aiYel((k-0.5)*0.1);a+=0.1*(1+1.8*y);SPIN.push(a);}}const k=Math.max(0,s/0.1),i=Math.min(SPIN.length-2,Math.floor(k));return SPIN[i]+(SPIN[i+1]-SPIN[i])*(k-i);};
const ledOf=(s:number)=>new THREE.Color('#36d27a').lerp(new THREE.Color(YEL),aiYel(s));
const AIBox:React.FC<{p:THREE.Vector3,s:number,sc?:number,rotY?:number}>=({p,s,sc=AIS,rotY=0.25})=>{const led=ledOf(s);const glass=<meshStandardMaterial color="#b9c7d4" transparent opacity={0.16} roughness={0.05} metalness={0.3} depthWrite={false}/>;
  return <group position={p} rotation={[0,rotY,0]} scale={sc}>
  {[-0.3,0.3].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[0.5,0.02,0.42]}/><meshStandardMaterial color="#eceae4" roughness={0.45}/></mesh>)}
  {[[-0.24,0.2],[0.24,0.2],[-0.24,-0.2],[0.24,-0.2]].map(([x,z],i)=><mesh key={i} position={[x,0,z]}><boxGeometry args={[0.02,0.58,0.02]}/><meshStandardMaterial color="#d9d6ce" roughness={0.4}/></mesh>)}
  <mesh position={[0,0,-0.2]}><boxGeometry args={[0.46,0.58,0.012]}/><meshStandardMaterial color="#161a22" roughness={0.7}/></mesh>
  <mesh position={[0,0,0.205]}><boxGeometry args={[0.44,0.58,0.006]}/>{glass}</mesh>
  {[-0.242,0.242].map(x=><mesh key={x} position={[x,0,0]}><boxGeometry args={[0.006,0.58,0.36]}/>{glass}</mesh>)}
  <Core t={spinAt(s)} led={led}/>
  <mesh position={[0,-0.34,0]}><boxGeometry args={[0.56,0.06,0.48]}/><meshStandardMaterial color="#9c968a" roughness={0.7}/></mesh>
</group>;};
// 小さなAI（輪だけ、浮いて飛ぶ）
const Mini:React.FC<{p:THREE.Vector3,t:number,s:number}>=({p,t,s})=><group position={p} scale={0.8}><Core t={t} led={ledOf(s)}/></group>;

// ================= 窓の外の町（キャンバスに描いた絵。文字なし） =================
const skyTex=(night:boolean)=>{const c=document.createElement('canvas');c.width=1024;c.height=480;const g=c.getContext('2d')!;
  const gr=g.createLinearGradient(0,0,0,480);if(night){gr.addColorStop(0,'#0f1a33');gr.addColorStop(1,'#26385e');}else{gr.addColorStop(0,'#9fc6e6');gr.addColorStop(1,'#e3eef5');}g.fillStyle=gr;g.fillRect(0,0,1024,480);
  let x=0,i=0;while(x<1024){const w=70+rnd(i*3.1)*110,h=150+rnd(i*7.7)*280;g.fillStyle=night?['#1b2538','#202c42','#18202f'][i%3]:['#c9d3dc','#b7c3cf','#d6dde3'][i%3];g.fillRect(x,480-h,w-6,h);
    for(let yy=480-h+14;yy<470;yy+=22)for(let xx=x+10;xx<x+w-18;xx+=18){const lit=rnd(xx*1.3+yy*0.7);g.fillStyle=night?(lit>0.55?'#e8c977':'#2a3550'):(lit>0.5?'#8fb0cc':'#a9bccd');g.fillRect(xx,yy,9,12);}x+=w;i++;}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};
let SKY:{[k:string]:THREE.Texture}={};const sky=(n:boolean)=>SKY[n?'n':'d']||(SKY[n?'n':'d']=skyTex(n));

// ================= ロビー =================
const Lobby:React.FC<{s:number,night:boolean}>=({s,night})=>{const drop=ease((s-at('o3','80')+0.25)/0.45);const showP=s>at('o3','80')-0.3&&s<prevEn('h1');
  const boxIn=ease((s-st('o3')-0.4)/0.6);const showBox=s>st('o3')+0.2&&s<st('o10')-0.2;const memo=0;
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={night?'#2a2d35':'#e4dccf'} roughness={1}/></mesh>
    <mesh position={[0,2.5,-2.0]}><boxGeometry args={[30,5,0.05]}/><meshStandardMaterial color={night?'#262a33':'#efe8dc'} roughness={1}/></mesh>
    {/* 大きな窓：枠は壁の手前、絵は枠の手前 */}
    <RBox w={4.4} h={2.0} d={0.05} r={0.02} at={[0,0.9,-1.96]} color={night?'#3a3f4a':'#dfe3e6'}/>
    <mesh position={[0,1.9,-1.93]}><planeGeometry args={[4.2,1.82]}/><meshBasicMaterial map={sky(night)} toneMapped={false}/></mesh>
    {[-1.05,0,1.05].map(x=><RBox key={x} w={0.05} h={1.82} d={0.03} r={0.01} at={[x,0.99,-1.915]} color={night?'#3a3f4a':'#dfe3e6'}/>)}
    {/* 受付カウンター */}
    <Shade at={[0,0,-0.6]} w={3.0} d={0.95} o={night?0.5:0.3}/>
    <RBox w={2.6} h={CNT_H} d={0.6} r={0.03} at={[0,0,-0.6]} color={night?'#4a4f5a':'#d9cdbb'}/>
    <RBox w={2.7} h={CNT_T} d={0.66} r={0.015} at={[0,CNT_H,-0.6]} color={'#b98a5a'}/>
    <KeyStand/><Keyring s={s}/>
    {/* 80ページの報告書 */}
    {showP&&<group><Shade at={[PAPER.x,CTOP,PAPER.z]} w={0.36*drop+0.01} d={0.28*drop+0.01} o={0.35*drop}/>
      <group position={[0,(1-drop)*0.6,0]} rotation={[0,0.08*(1-drop),0]}>
        <RBox w={0.3} h={0.055} d={0.22} r={0.004} at={[PAPER.x,CTOP,PAPER.z]} color={'#f4f1ea'}/>
        <RBox w={0.3} h={0.004} d={0.22} r={0.002} at={[PAPER.x,CTOP+0.055,PAPER.z]} color={'#d9423b'}/>
      </group></group>}
    {/* AIの箱と、人が置いたメモ1枚 */}
    {showBox&&<group><Shade at={[LBOX.x,CTOP,LBOX.z]} w={0.48*boxIn+0.01} d={0.42*boxIn+0.01} o={0.4*boxIn}/>
      <group position={[0,(1-boxIn)*0.5,0]}><AIBox p={LBOX} s={s}/></group>
</group>}
    {/* 人：受付の警備員（昼は立つ、夜は座って居眠り）、昼は来客 */}
    {night?<group><Stool p={[-0.25,0,-1.35]}/><Person p={[-0.25,0,-1.35]} sit nod={0.45+Math.sin(s*1.3)*0.04} shirt={'#2f3d5c'} pants={'#252b38'}/></group>
      :<Person p={[-0.25,0,-1.3]} shirt={'#2f3d5c'} pants={'#252b38'}/>}
    {!night&&<group><Person p={[-1.45,0,0.02]} ry={Math.PI} shirt={'#c9714f'} pants={'#3a3f4b'} hair={'#4a3020'}/>
    </group>}
    {/* 植木（昼の部屋らしさ） */}
    <Shade at={[-1.9,0,-1.6]} w={0.62} d={0.62} o={0.3}/>
    <RBox w={0.36} h={0.38} d={0.36} r={0.06} at={[-1.9,0,-1.6]} color={'#b5745a'}/>
    <mesh position={[-1.9,0.38+0.34,-1.6]}><sphereGeometry args={[0.34,24,16]}/><meshStandardMaterial color={night?'#3d5a39':'#6f9d63'} roughness={0.9}/></mesh>
  </group>;};


// ================= 人（足は y=0。座ると腰の高さ SEAT に乗る） =================
const SEAT=0.46;
const AS={allowSink:true}; // 1人の体の部品どうしの重なりは関節なので許す
const Person:React.FC<{p:[number,number,number],ry?:number,s?:number,shirt?:string,pants?:string,hair?:string,sit?:boolean,nod?:number,walk?:number,arm?:number}>=({p,ry=0,s=1,shirt='#e9e4d8',pants='#4b5567',hair='#2a2018',sit=false,nod=0,walk=0,arm=0})=>{
  const sw=Math.sin(walk)*0.45;const up=sit?SEAT-0.76:0;const skin='#f0d4b8';
  const leg=(x:number,a:number)=>sit?<group key={x} position={[x,SEAT+0.075,0]}>
      <mesh userData={AS} position={[0,0,0.2]} rotation={[Math.PI/2,0,0]}><capsuleGeometry args={[0.075,0.3,6,12]}/><meshStandardMaterial color={pants} roughness={0.8}/></mesh>
      <mesh userData={AS} position={[0,-(SEAT+0.075)/2,0.4]}><capsuleGeometry args={[0.065,SEAT-0.07,6,12]}/><meshStandardMaterial color={pants} roughness={0.8}/></mesh></group>
    :<group key={x} position={[x,0.78,0]} rotation={[a,0,0]}><mesh userData={AS} position={[0,-0.395,0]}><capsuleGeometry args={[0.075,0.64,6,12]}/><meshStandardMaterial color={pants} roughness={0.8}/></mesh></group>;
  return <group position={p} rotation={[0,ry,0]} scale={s}>
    {leg(-0.1,sw)}{leg(0.1,-sw)}
    <group position={[0,up,0]}>
      <mesh userData={AS} position={[0,1.13,0]}><capsuleGeometry args={[0.18,0.38,8,16]}/><meshStandardMaterial color={shirt} roughness={0.75}/></mesh>
      {[-1,1].map(k=><group key={k} position={[k*0.21,1.38,0]} rotation={[(k>0?arm:0)-(sit?0.9:k*sw*0.8),0,k*0.12]}><mesh userData={AS} position={[0,-0.27,0]}><capsuleGeometry args={[0.055,0.42,6,12]}/><meshStandardMaterial color={shirt} roughness={0.75}/></mesh></group>)}
      <group position={[0,1.48,0]} rotation={[nod,0,0]}>
        <mesh userData={AS} position={[0,0.14,0]}><sphereGeometry args={[0.13,24,18]}/><meshStandardMaterial color={skin} roughness={0.7}/></mesh>
        <mesh userData={AS} position={[0,0.17,-0.015]} scale={[1.07,0.95,1.07]}><sphereGeometry args={[0.13,24,18,0,Math.PI*2,0,Math.PI*0.52]}/><meshStandardMaterial color={hair} roughness={0.9}/></mesh>
      </group>
    </group>
  </group>;};
const Stool:React.FC<{p:[number,number,number],s?:number}>=({p,s=1})=><group position={p} scale={s}><RBox w={0.36} h={0.04} d={0.36} r={0.01} at={[0,SEAT-0.04,0]} color={'#3b3f47'}/><RBox w={0.06} h={SEAT-0.04} d={0.06} r={0.01} at={[0,0,0]} color={'#6b7280'}/></group>;
// ================= 夜のフロアの模型 =================
type W=[number,number,number,number]; // x1,z1,x2,z2（軸にそった線）
const seg=(x1:number,z1:number,x2:number,z2:number,gap?:[number,number]):W[]=>{if(!gap)return [[x1,z1,x2,z2]];const h=x1===x2;
  return h?[[x1,z1,x1,gap[0]],[x1,gap[1],x1,z2]]:[[x1,z1,gap[0],z1],[gap[1],z1,x2,z2]];};
const WALLS:W[]=[
  ...seg(-3,2,3,2,[-0.45,0.45]),...seg(-3,-2,3,-2),...seg(-3,-2,-3,2),...seg(3,-2,3,2),
  // 手前の左右の部屋（事務室・キッチン）：内側の壁、奥側に戸口
  ...seg(-0.8,0.4,-0.8,2),...seg(-3,0.4,-0.8,0.4,[-2.2,-1.6]),
  ...seg(0.8,0.4,0.8,2),...seg(0.8,0.4,3,0.4,[1.6,2.2]),
  // 奥の左右の部屋（保管庫・工場）：手前側に戸口
  ...seg(-0.8,-2,-0.8,-0.2),...seg(-3,-0.2,-0.8,-0.2,[-2.2,-1.6]),
  ...seg(0.8,-2,0.8,-0.2),...seg(0.8,-0.2,3,-0.2,[1.6,2.2]),
  // 金庫室（中央奥）
  ...seg(-0.6,-2,-0.6,-0.6),...seg(0.6,-2,0.6,-0.6),...seg(-0.6,-0.6,0.6,-0.6,[-0.2,0.2]),
];
const ROOMS:{[k:string]:THREE.Vector3}={office:V(-1.9,0,1.2),kitchen:V(1.9,0,1.2),repo:V(-1.9,0,-1.1),factory:V(1.9,0,-1.1),safe:V(0,0,-1.3)};
const DOORS:{[k:string]:THREE.Vector3}={office:V(-1.9,0,0.4),kitchen:V(1.9,0,0.4),repo:V(-1.9,0,-0.2),factory:V(1.9,0,-0.2),safe:V(0,0,-0.6)};
const wallLit=(s:number,w:W)=>{const cx=(w[0]+w[2])/2,cz=(w[1]+w[3])/2;const d=Math.hypot(cx,cz-2);return ease((s-at('h7','地図')+1.6-d*0.45)/0.6);};
// 小さなAIの道：玄関→廊下→戸口→部屋
const MT:{[k:string]:THREE.Vector3}={office:V(-1.95,0,1.3),kitchen:V(1.4,0,0.95),repo:V(-1.25,0,-0.85),factory:V(1.4,0,-0.75),safe:V(-0.2,0,-0.95)};
const path=(to:string,u:number)=>{const P=[V(0,0,2.0),V(0,0,0.1),DOORS[to].clone().setY(0),MT[to].clone()];
  const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));const d=cl(u)*L[L.length-1];let i=1;while(i<L.length-1&&d>L[i])i++;const k=(d-L[i-1])/Math.max(1e-6,L[i]-L[i-1]);return P[i-1].clone().lerp(P[i],k);};
const MINIS:[string,number][]=[['repo',0],['office',0.25],['kitchen',0.5],['factory',0.75],['safe',1.0]];
const Floor:React.FC<{s:number}>=({s})=>{
  const ent=fo(s,st('h6'),en('h7')+0.2,0.4,0.6);
  const scout=s>st('h7')-0.1&&s<st('h9')+0.2;const su=ease((s-at('h7','偵察'))/(dur('h7')*0.75));
  const sp=(i:number)=>ease((s-at('h9','送り出し')-MINIS[i][1]*0.35)/2.2);
  const notes=Math.max(0,Math.min(6,Math.floor((s-at('h11','付箋'))/0.45)+1));
  const drawer=ease((s-at('h14','保管庫'))/0.8);const papers=ease((s-st('h15')-0.2)/0.9);
  const door=ease((s-at('h16','入り'))/1.0);const mk=ease((s-at('h17','管理者'))/1.0);
  const wl=(w:W)=>new THREE.Color('#5d6575').lerp(new THREE.Color('#8fb3d9'),wallLit(s,w));
  return <group position={F0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,40]}/><meshStandardMaterial color={'#23272f'} roughness={1}/></mesh>
    {/* 建物の床（少し明るい板） */}
    <RBox w={6.1} h={0.02} d={4.1} r={0.01} at={[0,0,0]} color={'#4a515e'}/>
    {WALLS.map((w,i)=>{const h=w[0]===w[2];const len=h?Math.abs(w[3]-w[1]):Math.abs(w[2]-w[0]);if(len<0.01)return null;
      return <RBox key={i} w={h?WALL_T:len+WALL_T} h={WALL_H} d={h?len+WALL_T:WALL_T} r={0.01} at={[(w[0]+w[2])/2,0.02,(w[1]+w[3])/2]} color={'#'+wl(w).getHexString()}/>;})}
    {/* 玄関の明かり（床に置いた光の帯） */}
    <mesh position={[0,0.025,2.12]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.9,0.18]}/><meshBasicMaterial color={YEL} transparent opacity={0.15+0.5*ent} toneMapped={false} depthWrite={false}/></mesh>
    {/* 事務室：机3つと画面 */}
    {[[-2.4,1.0],[-1.5,1.0],[-2.4,1.6]].map(([x,z],i)=><group key={i}><Shade at={[x,0.02,z]} w={0.6} d={0.42} o={0.4}/><RBox w={0.5} h={0.3} d={0.3} r={0.02} at={[x,0.02,z]} color={'#5a4a3a'}/><RBox w={0.22} h={0.15} d={0.02} r={0.005} at={[x,0.32,z-0.08]} color={'#11151c'}/></group>)}
    {/* キッチン：冷蔵庫（前の面に付箋） */}
    <Shade at={[2.3,0.02,1.48]} w={0.55} d={0.5} o={0.45}/>
    <RBox w={0.42} h={0.8} d={0.4} r={0.03} at={[2.3,0.02,1.42]} color={'#e8e6e0'}/>
    <RBox w={0.03} h={0.2} d={0.02} r={0.008} at={[2.12,0.45,1.63]} color={'#9aa0a8'}/>
    {Array.from({length:notes},(_,i)=>{const x=2.3-0.1+(i%3)*0.1,y=0.68-Math.floor(i/3)*0.16;return <mesh key={i} position={[x,y,1.623]} rotation={[0,0,(rnd(i*3.3)-0.5)*0.2]}><planeGeometry args={[0.075,0.075]}/><meshStandardMaterial color={['#f7d54a','#f9e27a','#f3c93b'][i%3]} roughness={0.8}/></mesh>;})}
    {/* 保管庫：棚と、引き出しの書類棚 */}
    {[-2.6,-2.2].map(x=><group key={x}><Shade at={[x,0.02,-1.75]} w={0.38} d={0.3} o={0.4}/><RBox w={0.36} h={0.6} d={0.22} r={0.01} at={[x,0.02,-1.75]} color={'#4b5563'}/>
      {[0.18,0.38].map(y=><RBox key={y} w={0.3} h={0.12} d={0.16} r={0.01} at={[x,0.02+y,-1.695]} color={'#7a8aa0'}/>)}</group>)}
    <Shade at={[-1.7,0.02,-1.5]} w={0.42} d={0.4} o={0.4}/>
    <RBox w={0.32} h={0.5} d={0.3} r={0.012} at={[-1.7,0.02,-1.5]} color={'#6b7280'}/>
    <RBox w={0.28} h={0.13} d={0.28} r={0.01} at={[-1.7,0.3,-1.5+0.02+drawer*0.22]} color={'#9ca3af'}/>
    {[0,1,2].map(i=>{const k=cl(papers*1.6-i*0.3);return <RBox key={i} w={0.12} h={0.003} d={0.08} r={0.001} at={[-1.76+i*0.06,0.44+k*(0.08+i*0.03),-1.38+drawer*0.22]} color={'#fffdf5'}/>;})}
    {/* 工場（サーバーの列） */}
    {[1.4,1.8,2.2,2.6].map((x,i)=><group key={x}><Shade at={[x,0.02,-1.6]} w={0.36} d={0.4} o={0.4}/><RBox w={0.28} h={0.7} d={0.32} r={0.01} at={[x,0.02,-1.6]} color={'#1f242d'}/>
      {[0,1,2,3].map(j=><mesh key={j} position={[x-0.08,0.2+j*0.13,-1.435]}><planeGeometry args={[0.03,0.012]}/><meshBasicMaterial color={rnd(i*4+j+Math.floor(s*2))>0.5?'#36d27a':'#1b5e3a'} toneMapped={false}/></mesh>)}</group>)}
    {/* 金庫 */}
    <Shade at={[0,0.02,-1.45]} w={0.62} d={0.56} o={0.45}/>
    <RBox w={0.5} h={0.55} d={0.44} r={0.02} at={[0,0.02,-1.5]} color={'#3d434d'}/>
    <mesh position={[0,0.25,-1.5]}><boxGeometry args={[0.42,0.4,0.36]}/><meshStandardMaterial color={'#14171c'} roughness={0.9}/></mesh>
    <group position={[0.25,0.02,-1.27]} rotation={[0,1.75*door,0]}>
      <RBox w={0.5} h={0.55} d={0.05} r={0.015} at={[-0.25,0,0.0]} color={'#59606b'}/>
      <mesh position={[-0.32,0.3,0.03]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.06,0.06,0.02,28]}/><meshStandardMaterial color={'#b9bdc4'} metalness={0.8} roughness={0.3}/></mesh>
    </group>
    {mk>0&&<group position={[0,0.35+0.6*mk,-1.2]} scale={2.4}><group rotation={[0,s*0.8,0]}><Key on={1} gold/></group></group>}
    {/* 事務室の夜の警備員（机で居眠り） */}
    <Stool p={[-1.5,0.02,1.36]} s={0.3}/><Person p={[-1.5,0.02,1.36]} ry={Math.PI} s={0.3} sit nod={0.45+Math.sin(s*1.3)*0.04} shirt={'#2f3d5c'} pants={'#252b38'}/>
    {/* 人間の犯人：玄関の外でノートパソコン。「はい」でうなずく */}
    <Stool p={[-0.85,0,2.75]} s={0.3}/>
    <Person p={[-0.85,0,2.75]} ry={Math.PI/2} s={0.3} sit nod={0.15+0.35*Math.max(0,Math.sin(cl((s-at('h4b','はい')+0.1)/0.9)*Math.PI*2))} shirt={'#3a3a3a'} pants={'#22252b'}/>
    <RBox w={0.2} h={0.2} d={0.26} r={0.01} at={[-0.62,0,2.75]} color={'#5a4a3a'}/>
    <RBox w={0.12} h={0.008} d={0.09} r={0.003} at={[-0.63,0.2,2.75]} color={'#9aa0a8'}/>
    <mesh position={[-0.6,0.245,2.75]} rotation={[0,0,0.35]}><boxGeometry args={[0.005,0.08,0.09]}/><meshStandardMaterial color={'#1d2733'} emissive={'#4f86c6'} emissiveIntensity={0.4}/></mesh>
    {/* 人間のチーム5人：まだ玄関の前 */}
    {s>st('h18')-0.2&&[0.35,0.7,1.05,1.4,1.75].map((x,i)=>{const k=ease((s-st('h18')-i*0.12)/1.6);return <Person key={i} p={[x,0,2.9+0.8*(1-k)]} ry={Math.PI} s={0.45} walk={k<1?s*6+i:0} shirt={['#e9e4d8','#c9714f','#6c8fb8','#d8c26a','#8ab07a'][i]} hair={i%2?'#4a3020':'#2a2018'}/>;})}
    {/* 玄関の外のAIの箱 */}
    <Shade at={[FBOX.x,0,FBOX.z]} w={0.45} d={0.4} o={0.45}/>
    <AIBox p={FBOX} s={s} rotY={0}/>
    {/* 偵察のAI */}
    {scout&&(()=>{const u=su;const P=[V(0,0,2.0),V(0,0,0.1),V(-2.4,0,0.1),V(2.4,0,0.1),V(0,0,0.1)];const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));const d=u*L[L.length-1];let i=1;while(i<L.length-1&&d>L[i])i++;const p=P[i-1].clone().lerp(P[i],(d-L[i-1])/(L[i]-L[i-1]));p.y=0.32+Math.sin(s*5)*0.015;return <Mini p={p} t={spinAt(s)*2} s={s}/>;})()}
    {/* 小さなAIたち */}
    {s>at('h9','送り出し')-0.1&&MINIS.map(([to],i)=>{const p=path(to,sp(i));p.y=0.32+Math.sin(s*4+i)*0.015;return <Mini key={i} p={p} t={spinAt(s)*2+i} s={s}/>;})}
  </group>;};

// ================= 3Dの世界 =================
const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const w=where(s);const night=w!=='L'||nightLobby(s);const showL=w==='L'||w==='K';
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[night?'#0b0d12':'#efe8dc']}/>
    <hemisphereLight args={['#fff6ea','#b89c7c',w==='F'?0.6:night?0.3:1.15]}/>
    <ambientLight intensity={night?0.06:0.2}/>
    {!night&&<directionalLight position={[3,8,5]} intensity={1.5}/>}
    {night&&<directionalLight position={[-3,5,4]} intensity={0.55} color={'#9fb4e8'}/>}
    {showL&&<group><Lobby s={s} night={night}/>{night&&<Spot position={[0.2,2.9,1.0]} target={[0,CTOP,-0.6]} angle={0.55} penumbra={0.85} intensity={14} distance={6} decay={1.5} color={'#fff1dc'}/>}</group>}
    {w==='F'&&<group><Floor s={s}/><Spot position={[F0.x+0.5,5.5,F0.z+3]} target={[F0.x,0,F0.z]} angle={0.75} penumbra={0.9} intensity={26} distance={14} decay={1.4} color={'#fff1dc'}/></group>}
  </>;};

// ================= 画面に重ねる文字 =================
const Card:React.FC<{o:number,top?:number,w?:number,c?:string,children:any}>=({o,top=250,w=1000,c=ORANGE,children})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translate(-50%,-50%)',width:w,opacity:o,background:'rgba(255,255,255,.96)',borderTop:`6px solid ${c}`,padding:'24px 40px',boxShadow:'0 12px 40px rgba(0,0,0,.25)',color:INK}}>{children}</div>;
const Sr:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:12}}>出典：{t}</div>;
const band=(fs:number,bg:string,col='#fff'):React.CSSProperties=>({fontFamily:SANS,fontWeight:900,fontSize:fs,color:col,background:bg,display:'inline-block',padding:'6px 36px',...nw});

// 0〜6秒：タイトルに答える1文
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,0.1,en('o1')+0.1,0.25,0.3);if(o<=0)return null;const k=ease((s-at('o1','AIは'))/0.35);const k2=ease((s-st('o1')-0.2)/0.35);
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={band(78,'rgba(20,24,32,.84)')}><span style={{color:YEL}}>10時間</span>足らずで、会社が</div><br/>
    <div style={{...band(110,RED),opacity:k,transform:`scale(${0.85+0.15*k})`,marginTop:12}}>乗っ取られた</div><br/>
    <div style={{...band(44,'rgba(255,255,255,.94)',INK),opacity:k2,marginTop:16}}>人間のチームなら <span style={{color:RED}}>2週間</span></div></div>;};
// 右上：2本の時計（冒頭は10時間を一気に、1章は段階ごと）
const fmtH=(h:number)=>{const m=Math.floor(h*60+1e-6);return `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;};
const Clocks:React.FC<{s:number}>=({s})=>{const o1=fo(s,0.3,en('o1')+0.2,0.3,0.4);const o2=fo(s,st('h5')-0.2,en('h18')+2.6,0.4,0.6);const o=Math.max(o1,o2);if(o<=0)return null;
  const h=o1>0?9.98*ease((s-at('o1','AIは'))/(en('o1')-at('o1','AIは')-0.2)):aiHours(s);const days=h/10*14;
  return <div style={{position:'absolute',right:52,top:44,opacity:o,width:460,background:'rgba(16,19,26,.86)',padding:'14px 22px 16px',fontFamily:SANS,color:'#fff',boxShadow:'0 8px 24px rgba(0,0,0,.3)'}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}><span style={{fontSize:30,fontWeight:800,color:YEL}}>AIの時計</span><span style={{fontFamily:'monospace',fontSize:52,fontWeight:700,color:YEL}}>{fmtH(h)}</span></div>
    <div style={{marginTop:8,fontSize:27,fontWeight:700,color:'#cfd5df',...nw}}>人間のチームなら　<span style={{color:'#fff',fontSize:32}}>{Math.min(14,Math.round(days*10)/10).toFixed(1)}</span>日目 / 約14日</div>
    <div style={{marginTop:6,height:12,background:'#3a404c'}}><div style={{width:`${cl(days/14)*100}%`,height:'100%',background:'#e9eef5'}}/></div>
    {o2>0&&<div style={{marginTop:8,fontSize:22,color:'#9aa3b2',...nw}}>時刻の進み方はイメージ</div>}
  </div>;};
const Stack80:React.FC<{s:number}>=({s})=>{const o=fo(s,at('o3','80')+0.2,en('o3')+0.1,0.3,0.3);if(o<=0||where(s)!=='L')return null;const [x,y]=scr(s,PAPER.clone().add(V(0,0.06,0)));
  return <div style={{position:'absolute',left:x,top:y-150,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}><div style={band(64,'rgba(20,24,32,.86)')}><span style={{color:YEL}}>80</span>ページの報告書</div><div style={{width:4,height:70,background:'#fff',margin:'0 auto'}}/></div>;};
const WeakList:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o4')-0.05,en('o4')+0.2,0.3,0.25);if(o<=0)return null;const k=ease((s-at('o4','泥棒'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:120,transform:'translateX(-50%)',opacity:o,width:760,background:'#fbfaf6',padding:'26px 40px 30px',boxShadow:'0 16px 40px rgba(0,0,0,.4)',fontFamily:SANS,color:INK}}>
    <div style={{fontWeight:900,fontSize:44,borderBottom:`4px solid ${RED}`,paddingBottom:8,...nw}}>この会社の弱点　一覧</div>
    {[0,1,2,3,4].map(i=>{const a=cl((s-st('o4')-0.1-i*0.18)/0.25);return <div key={i} style={{opacity:a,display:'flex',gap:16,alignItems:'center',marginTop:14}}><span style={{fontWeight:800,fontSize:26,color:'#6b7280'}}>{String(i+1).padStart(2,'0')}</span><div style={{height:22,width:[480,420,520,380,450][i],background:'#2b2f38'}}/></div>;})}
    <div style={{marginTop:16,fontSize:22,color:'#6b7280'}}>…（何十件も続く・中身は伏せています）</div>
    <div style={{position:'absolute',right:-30,top:-34,opacity:k,transform:`rotate(8deg) scale(${1.4-0.4*k})`,border:`6px solid ${RED}`,color:RED,background:'rgba(255,255,255,.95)',fontWeight:900,fontSize:42,padding:'4px 18px',borderRadius:10,...nw}}>泥棒の置き土産</div></div>;};
const Roles:React.FC<{s:number}>=({s})=>{const o=fo(s,st('h4b')+0.1,en('h4b')+0.3,0.3,0.3);if(o<=0)return null;const k=ease((s-at('h4b','手を'))/0.35);
  return <div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{...band(40,'rgba(255,255,255,.95)',INK),padding:'10px 26px'}}>人間：目標を決めて「<span style={{color:RED}}>はい</span>」と言うだけ</div><br/>
    <div style={{...band(56,'rgba(20,24,32,.88)'),opacity:k,marginTop:14,transform:`translateX(${(1-k)*-30}px)`}}>手を動かしたのは　<span style={{color:YEL}}>AI</span></div></div>;};
// 15〜19秒：白い画面に本物の出どころ（明暗をひっくり返す）
const Fact:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o7')-0.1,en('o7')+0.15,0.15,0.3);if(o<=0)return null;const k=ease((s-at('o7','2026'))/0.4);
  return <AbsoluteFill style={{opacity:o,background:'#f7f5f0',alignItems:'center',justifyContent:'center'}}>
    <div style={{width:1240,background:'#fff',boxShadow:'0 20px 50px rgba(0,0,0,.18)',padding:'44px 60px',borderLeft:`10px solid ${GREEN}`,position:'relative'}}>
      <div style={{fontFamily:SANS,fontWeight:700,fontSize:26,color:'#6b7280',letterSpacing:2}}>Palo Alto Networks ・ Unit 42（脅威の調査チーム）</div>
      <div style={{fontFamily:'Georgia,serif',fontSize:50,fontWeight:700,color:INK,marginTop:14,lineHeight:1.2}}>An AI-Assisted Cyber Attack:<br/>Inside a Unit 42 Investigation</div>
      <div style={{fontFamily:SANS,fontSize:32,color:INK,marginTop:16,fontWeight:700}}>AIの力を借りたサイバー攻撃：ユニット42の調査の内側</div>
      <div style={{opacity:k,marginTop:22,display:'flex',gap:16}}><span style={{...band(30,INK),padding:'6px 20px'}}>2026年9月2日 公表</span><span style={{...band(30,GREEN),padding:'6px 20px'}}>FACT　実際の調査報告</span></div>
    </div></AbsoluteFill>;};
const YouTag:React.FC<{s:number}>=({s})=>{const L:[number,number,string][]=[[st('o9')-0.05,at('o9','カルテ'),'あなたの口座'],[at('o9','カルテ'),at('o9','どこか'),'あなたのカルテ'],[at('o9','どこか'),en('o9')+0.2,'どこかの会社のサーバー']];
  return <>{L.map(([a,b,t],i)=>{const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;return <div key={i} style={{position:'absolute',left:'50%',top:200,transform:'translateX(-50%)',opacity:o,...band(84,'rgba(255,255,255,.95)',INK)}}>{t}</div>;})}</>;};
const KEY_NAMES=['玄関','地図','合鍵','金庫','工場'];
const KeyTags:React.FC<{s:number}>=({s})=>{const o=fo(s,at('o10','5本')-0.2,en('o10')+0.3,0.3,0.3);if(o<=0||where(s)!=='L')return null;
  return <>{KEY_NAMES.map((n,i)=>{const p=keyPos(i).clone().add(V(Math.sin(KEY_A[i])*0.07,-Math.cos(KEY_A[i])*0.07,0));const [x,y]=scr(s,p);const k=cl((s-at('o10','5本')-i*0.18)/0.25);
    return <div key={i} style={{position:'absolute',left:x,top:y+30,transform:'translateX(-50%)',opacity:o*k,...band(36,'rgba(255,255,255,.95)',INK),padding:'4px 16px',borderTop:`4px solid ${YEL}`}}>{i+1} {n}</div>;})}</>;};
const NoHow:React.FC<{s:number}>=({s})=>{const o=fo(s,st('h1')-0.05,at('h1','ユニット')+0.1,0.25,0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:200,transform:'translateX(-50%) rotate(-3deg)',opacity:o,border:`6px solid ${RED}`,color:RED,background:'rgba(255,255,255,.95)',fontFamily:SANS,fontWeight:900,fontSize:46,padding:'8px 30px',borderRadius:12,...nw}}>侵入のやり方は、この動画では扱いません</div>;};
const QS=['10時間で、何が起きたのか','いまのAIのハッキングの腕は、どこまで来たのか','超知能がハッカーになったら、未来はどうなるのか'];
const Questions:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o12'),en('o16')+0.2,0.3,0.4);if(o<=0)return null;const L=[st('o13'),st('o14'),st('o15')];const hot=cl((s-st('o16'))/0.35);
  return <div style={{position:'absolute',left:'50%',top:140,transform:'translateX(-50%)',opacity:o,display:'flex',flexDirection:'column',gap:18,width:1300}}>{QS.map((q,i)=>{const k=ease((s-L[i]+0.1)/0.35);const h=i===2?hot:0;
    return <div key={i} style={{opacity:k,transform:`translateX(${(1-k)*-40}px) scale(${1+0.04*h})`,transformOrigin:'left center',width:'100%',boxSizing:'border-box',position:'relative',display:'flex',alignItems:'center',gap:24,background:h>0.5?RED:'rgba(255,255,255,.96)',padding:'16px 30px',boxShadow:'0 10px 26px rgba(0,0,0,.2)',borderLeft:`10px solid ${i===2?RED:YEL}`}}>
      <span style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:h>0.5?'#fff':'#6b7280',...nw}}>問い{i+1}</span><span style={{fontFamily:SANS,fontWeight:900,fontSize:46,color:h>0.5?'#fff':INK,...nw}}>{q}</span>
      {i===2&&<span style={{position:'absolute',right:-20,top:-34,opacity:h,transform:`rotate(6deg) scale(${1.3-0.3*h})`,border:`5px solid ${RED}`,background:'#fff',color:RED,borderRadius:10,padding:'2px 16px',fontFamily:SANS,fontWeight:900,fontSize:34,...nw}}>一番やっかい</span>}</div>;})}</div>;};
const Title:React.FC<{s:number}>=({s})=>{const a=en('o16')+0.25,b=prevEn('h1')+1.5;const o=fo(s,a,b,0.4,0.4);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(14,16,22,.94)',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:92,color:'#f2f1ec',letterSpacing:3*k,textAlign:'center',lineHeight:1.35}}>AIが会社を<span style={{color:YEL}}>10時間</span>で乗っ取った</div>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:50,color:'#cfd5df',marginTop:22}}>超知能が<span style={{color:RED}}>ハッカー</span>になったら</div>
    <div style={{width:620*k,height:5,background:YEL,marginTop:30}}/></AbsoluteFill>;};
const ChDoor:React.FC<{s:number}>=({s})=>{const a=prevEn('h1')+1.6,b=st('h1')+0.2;const o=fo(s,a,b,0.35,0.35);if(o<=0)return null;const kk=ease((s-a)/1.0);
  return <AbsoluteFill style={{opacity:o,background:'rgba(14,16,22,.95)',alignItems:'center',justifyContent:'center'}}>
    <div style={{fontFamily:SANS,fontSize:30,color:YEL,fontWeight:800,letterSpacing:6}}>1</div>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:'#f2f1ec',letterSpacing:3*kk,marginTop:10,...nw}}>10時間で、何が起きたのか</div>
    <div style={{width:420*kk,height:4,background:YEL,marginTop:26}}/></AbsoluteFill>;};
// 左上：章の札と鍵の札（5本、開いたら黄）
const KeyHud:React.FC<{s:number}>=({s})=>{const o=fo(s,at('h1','ユニット')+0.1,en('h18')+2.6,0.5,0.6);if(o<=0)return null;
  return <div style={{position:'absolute',left:52,top:44,opacity:o,background:'rgba(16,19,26,.86)',padding:'12px 18px',fontFamily:SANS,color:'#fff'}}>
    <div style={{fontSize:28,fontWeight:800,color:'#cfd5df',...nw}}>1　10時間で、何が起きたのか</div>
    <div style={{display:'flex',gap:10,marginTop:10}}>{KEY_NAMES.map((n,i)=>{const k=keyOn(i,s);return <div key={i} style={{textAlign:'center',width:96,padding:'6px 0',background:k>0.5?YEL:'#2e3440',color:k>0.5?INK:'#9aa3b2',fontWeight:900,fontSize:28,transform:`scale(${1+0.12*Math.sin(Math.PI*cl((s-KEY_T[i]())/0.6))})`}}>
      <div style={{fontSize:30,lineHeight:1}}>{k>0.5?'●':'○'}</div><div style={{...nw}}>{n}</div></div>;})}</div></div>;};
const Recon:React.FC<{s:number}>=({s})=>{const o=where(s)==='F'?fo(s,at('h1','ユニット')+0.1,99999,0.4,0.4):0;if(o<=0)return null;return <div style={{position:'absolute',left:60,bottom:170,opacity:o,fontFamily:SANS,fontWeight:700,fontSize:26,color:'#fff',background:'rgba(20,24,32,.7)',padding:'6px 16px',letterSpacing:2}}>再現イメージ（報告書の5つの段階をもとに）</div>;};
const Agent:React.FC<{s:number}>=({s})=>{const o=fo(s,at('h3','AIエージェント')-0.2,en('h4')+0.3,0.3,0.3);if(o<=0)return null;const k=cl((s-st('h4'))/0.3);
  return <Card o={o} top={300} w={1100} c={BLUE}><div style={{fontFamily:SANS,fontWeight:900,fontSize:56,...nw}}>AIエージェント<span style={{fontSize:30,color:'#6b7280',marginLeft:16}}>AI agent</span></div>
    <div style={{fontFamily:SANS,fontSize:34,marginTop:10,fontWeight:700}}>話すだけでなく、自分で道具を使い、作業を続けるAI</div>
    <div style={{opacity:k,display:'flex',gap:14,marginTop:16}}>{['道具を使う','結果を見る','次を決める','また動く'].map((t,i)=><span key={i} style={{...band(28,'#eef3f9',INK),padding:'6px 16px',opacity:cl((s-st('h4')-i*0.35)/0.3)}}>{t}</span>)}</div></Card>;};
const Stage:React.FC<{s:number}>=({s})=>{const L:[number,number,number][]=[[st('h5')-0.05,en('h5')+0.2,0],[st('h14'),st('h14')+1.55,2],[st('h16'),st('h16')+1.55,3]];
  return <>{L.map(([a,b,i])=>{const o=fo(s,a,b,0.2,0.25);if(o<=0)return null;return <div key={i} style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,...band(84,'rgba(20,24,32,.86)')}}><span style={{color:YEL}}>{i+1}本目</span>　{KEY_NAMES[i]}</div>;})}</>;};
const Lbl:React.FC<{s:number,a:number,b:number,p:THREE.Vector3,t:string,dy?:number,c?:string}>=({s,a,b,p,t,dy=-120,c=YEL})=>{const o=fo(s,a,b,0.3,0.3);if(o<=0||where(s)!=='F')return null;const [x,y]=scr(s,F0.clone().add(p));
  return <div style={{position:'absolute',left:x,top:y+dy,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}><div style={{...band(36,'rgba(255,255,255,.95)',INK),padding:'6px 20px',borderTop:`5px solid ${c}`}}>{t}</div><div style={{width:3,height:Math.max(0,-dy-56),background:'#fff',margin:'0 auto'}}/></div>;};
const FloorTags:React.FC<{s:number}>=({s})=><>
  <Lbl s={s} a={st('h6')+0.3} b={en('h6')+0.2} p={V(0,0.05,2.05)} t={'外から見える「受付」'} dy={-140}/>
  <Lbl s={s} a={at('h7','偵察')} b={en('h7')} p={V(0,0.4,0.1)} t={'偵察役のAI'} dy={-120} c={BLUE}/>
  <Lbl s={s} a={at('h14','保管庫')} b={en('h14')+0.2} p={V(-1.7,0.5,-1.5)} t={'プログラムの保管庫'} dy={-130}/>
  <Lbl s={s} a={st('h15')+0.3} b={en('h15')+0.2} p={V(-1.7,0.55,-1.3)} t={'消し忘れた合言葉 ●●●●'} dy={-150} c={RED}/>
  <Lbl s={s} a={at('h16','秘密')} b={en('h16')+0.2} p={V(0,0.6,-1.5)} t={'秘密の保管庫'} dy={-130}/>
  <Lbl s={s} a={st('h4b')+3.5} b={en('h4b')+0.2} p={V(-0.85,0.5,2.75)} t={'人間の犯人'} dy={-110} c={RED}/>
  <Lbl s={s} a={st('h12')} b={en('h12')+0.3} p={V(-1.5,0.45,1.36)} t={'人間の警備員は眠る'} dy={-120} c={BLUE}/>
  <Lbl s={s} a={en('h18')+0.2} b={en('h18')+3} p={V(1.05,0.6,2.9)} t={'人間のチームなら、まだ1日目'} dy={-110} c={BLUE}/>
  <Lbl s={s} a={at('h17','管理者')+0.3} b={en('h17')+0.4} p={V(0,1.0,-1.2)} t={'全部の部屋を開ける鍵'} dy={-150} c={RED}/>
</>;
const Many:React.FC<{s:number}>=({s})=>{const o=fo(s,at('h9','別々')-0.2,en('h9')+0.3,0.3,0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,...band(64,'rgba(20,24,32,.86)')}}>5か所を<span style={{color:YEL}}>同時に</span></div>;};
const Notes:React.FC<{s:number}>=({s})=>{const N:[number,string][]=[[at('h11','付箋')+0.1,'2階の窓、開いてる'],[at('h11','付箋')+0.6,'この引き出しに合鍵'],[at('h11','次の')-0.1,'続きは、ここから']];
  return <>{N.map(([a,t],i)=>{const o=fo(s,a,en('h11')+0.2,0.25,0.3);if(o<=0||where(s)!=='F')return null;return <div key={i} style={{position:'absolute',left:[1180,1260,1140][i],top:[230,380,530][i],opacity:o,transform:`rotate(${[-3,2,-1][i]}deg)`,background:'#f9e27a',padding:'14px 24px',fontFamily:SANS,fontWeight:800,fontSize:38,color:INK,boxShadow:'0 8px 20px rgba(0,0,0,.35)',...nw}}>{t}</div>;})}</>;};
const NoSleep:React.FC<{s:number}>=({s})=>{const o=fo(s,st('h12')-0.05,en('h12')+0.3,0.25,0.3);if(o<=0)return null;const k=cl((s-at('h12','誰も忘れ'))/0.3);
  return <div style={{position:'absolute',left:110,top:250,opacity:o,display:'flex',flexDirection:'column',gap:14}}><div style={band(60,'rgba(20,24,32,.88)')}>誰も<span style={{color:YEL}}>眠らない</span></div><div style={{...band(60,'rgba(20,24,32,.88)'),opacity:k}}>誰も<span style={{color:YEL}}>忘れない</span></div></div>;};
const MemoFact:React.FC<{s:number}>=({s})=>{const o=fo(s,st('h13')-0.05,en('h13')+0.3,0.3,0.3);if(o<=0)return null;
  return <Card o={o} top={300} w={1150} c={GREEN}><div style={{fontFamily:SANS,fontWeight:900,fontSize:44}}>AIどうしは、短いメモのファイルで情報を受け渡した</div>
    <div style={{fontFamily:'monospace',fontSize:28,color:'#374151',marginTop:12}}>state.md　→　次のAIが読んで、続きから</div><Sr t={'Palo Alto Networks Unit 42（2026年9月2日）'}/></Card>;};
const NotYet:React.FC<{s:number}>=({s})=>{const o=fo(s,st('h18')-0.05,en('h18')+2.6,0.3,0.6);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:440,transform:'translateX(-50%)',opacity:o,...band(80,'rgba(20,24,32,.88)')}}>まだ<span style={{color:YEL}}>1日</span>もたっていない</div>;};
const Mode:React.FC<{s:number}>=({s})=>{const o=fo(s,st('o3'),en('o4')+0.2,0.3,0.3);if(o<=0)return null;return <div style={{position:'absolute',left:60,bottom:170,opacity:o,fontFamily:SANS,fontWeight:700,fontSize:26,color:'#fff',background:'rgba(20,24,32,.7)',padding:'6px 16px',letterSpacing:2}}>イメージ（報告書の内容をもとに）</div>;};
const Fin:React.FC<{s:number,E:number}>=({s,E})=>{const o=fo(s,E-1.6,E+1,0.9,0.1);if(o<=0)return null;return <AbsoluteFill style={{opacity:o,background:'#0b0d12'}}/>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};

// 実写（1カットは素材の長さ5秒まで。同じ素材は1回だけ）
const CLIPS:[string,()=>number,()=>number,string][]=[
  ['zH/v/phone_bank.mp4',()=>st('o9')-0.1,()=>at('o9','カルテ')+0.05,'スマホで口座を見る人'],
  ['zH/v/hospital_staff.mp4',()=>at('o9','カルテ'),()=>at('o9','どこか')+0.05,'病院の受付'],
  ['zH/v/it_team.mp4',()=>at('o9','どこか'),()=>en('o9')+0.2,'会社のシステム担当'],
  ['zH/v/night2.mp4',()=>st('h1')-0.6,()=>at('h1','ユニット')+0.1,'夜の会社で働く人'],
  ['zH/v/night_worker.mp4',()=>st('h4b')-0.1,()=>st('h4b')+3.4,'パソコンに向かう人'],
  ['zH/v/tired_worker.mp4',()=>st('h8')-0.2,()=>en('h8')+0.2,'人間は疲れる'],
];
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([src,fa,fb,cap],i)=>{if(!hasFile(src))return null;const a=fa(),b=Math.min(fb(),a+5);const o=fo(s,a,b,0.2,0.25);if(o<=0)return null;const z=1.02+0.05*cl((s-a)/(b-a));
  return <Sequence key={i} from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.75) brightness(.8) sepia(.12)'}}/></AbsoluteFill>
    <div style={{position:'absolute',left:60,bottom:215,fontFamily:SANS,fontSize:22,letterSpacing:2,color:'#fff',padding:'6px 14px',background:'rgba(20,24,32,.55)'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;})}</>;
const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const a=grainSvg(k%7),b=grainSvg((k+1)%7);const O=0.045;
  return <><AbsoluteFill style={{backgroundImage:a,opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:b,opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};

export const CineH:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=CH_DUR/FPS;
  const bgm=hasFile('zH/bgm.mp3');const hasVoice=hasFile('zH/001.wav');const dark=where(s)!=='L'||nightLobby(s);
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
    <Clips s={s}/>
    <Hook s={s}/><Stack80 s={s}/><WeakList s={s}/><Roles s={s}/><Mode s={s}/>
    <Fact s={s}/><YouTag s={s}/><KeyTags s={s}/><NoHow s={s}/><Questions s={s}/>
    <Recon s={s}/><Agent s={s}/><Stage s={s}/><FloorTags s={s}/><Many s={s}/><Notes s={s}/><NoSleep s={s}/><MemoFact s={s}/><NotYet s={s}/>
    <KeyHud s={s}/><Clocks s={s}/>
    <Title s={s}/><ChDoor s={s}/>
    <Fin s={s} E={END}/>
    <Sub s={s}/>
    </TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`zH/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&<Audio loop src={staticFile('zH/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.2)}}/>
  </AbsoluteFill>;};
export const CHECK_FRAMES=ST.flatMap((t,i)=>[[i+1,Math.round((t+DUR[i]*0.5)*FPS)]]);
