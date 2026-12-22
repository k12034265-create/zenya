// 人の部品・改良版（Person2）。TownKit の Person と同じ呼び方（at・rotY・s・cloth・pants・skin・hair・walk・wave・bend・cheer・kid・old・glasses・cane・bag・face・hairStyle・skirt・pose・t・blend）に、
// 5本指の手・服の種類・体型・年齢・髪型・帽子・小物・表情・動きを足したもの。旧 Person は壊さずそのまま残す（使っている回があるため）。
// 大きさの単位は Person と同じ（立った高さ約0.66。家具と並べるときは s=PERSON_S≒2.6）。正面は +z、at は足の裏の中心。
// 決まり（rules 11）: 影は形を決めた影（Shade）。体の部品どうしは重なってよい（allowSink）。半透明・グローなし。文字は3Dに書かない
// 足の高さ：ひざをつく・しゃがむ・歩くときも、脚の形から一番低い点を計算して床（y=0）にぴったり付ける（浮き・床へのめり込みが出ない）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';

export const PPL={
  SKIN:['#f6dcc4','#f2d3b8','#e0b48f','#c98f6a','#a86b47','#8d5a3b','#5e3a26'],
  HAIR:['#2b2420','#4a3226','#6b4630','#a0703d','#d1a25e','#8c8c8c','#d9d2c6','#b8432f'],
  CLOTH:['#e86a6a','#6fb3d2','#f2a65a','#7cc47f','#b79be0','#f3d36b','#3f6aa0','#e9e4da','#2f3a4e','#8a6b55','#d97a9a','#5aa39a'],
  SUIT:['#2f3a4e','#3b3f4a','#5a6270','#4a3c34'],TIE:['#c4373d','#3f6aa0','#d9a33b','#2f6b4f'],
  SCRUB:['#7cc8c0','#6fa7d9','#8fb87a','#c89bd8'],WORK:['#4a6a8f','#6b7a5a','#8a6b4a','#3b4252'],VEST:'#f28a2e',REFLECT:'#e9edf0',
  SHOE:['#2b2e34','#5a3a26','#f2efe8','#c4373d','#3f6aa0'],
};
const SK={userData:{allowSink:true}};
const M:React.FC<{c:string,r?:number,m?:number,side?:THREE.Side}>=({c,r=0.75,m=0,side})=><meshStandardMaterial color={c} roughness={r} metalness={m} side={side}/>;
const shade=(c:string,k:number)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
const clamp=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x));
const ez=(x:number)=>{x=clamp(x);return x*x*(3-2*x);};

// =====================================================================
// 顔（Face2）：目（光の点つき）・まゆ・口・ほお・涙・汗。look で目線を動かす。t で口が動く（talk・shout）
// =====================================================================
export type Face2Kind='none'|'smile'|'happy'|'open'|'flat'|'wink'|'angry'|'sad'|'cry'|'surprised'|'laugh'|'smirk'|'sleepy'|'blush'
  |'worried'|'scared'|'determined'|'thinking'|'talk'|'proud'|'confused'|'shout'|'focus'|'relieved'|'tired'|'awe'|'jito'|'coldSweat'|'idea'|'blank';
export const FACES2:Face2Kind[]=['smile','happy','open','flat','wink','angry','sad','cry','surprised','laugh','smirk','sleepy','blush','worried','scared','determined','thinking','talk','proud','confused','shout','focus','relieved','tired','awe','jito','coldSweat','idea','blank'];
const FM:React.FC<{a:number,b:number,H:number,children:any}>=({a,b,H,children})=><group rotation={new THREE.Euler(-b,a,0,'YXZ')}><group position={[0,0,H]}>{children}</group></group>;
export const Face2:React.FC<{kind:Face2Kind,H:number,t?:number,look?:number[],brow?:string,skin?:string,blink?:boolean}>=({kind,H,t=0,look=[0,0],brow='#3a2a22',skin='#f2d3b8',blink=false})=>{
  if(kind==='none')return null;
  const ink='#2a2420';const ex=0.37,ey=0.01;const lx=look[0]*0.12,ly=look[1]*0.1;
  const mat=<meshStandardMaterial color={ink} roughness={0.5}/>;const bm=<meshStandardMaterial color={brow} roughness={0.7}/>;
  const out:any[]=[];
  // 目：黒目＋光の点（右上）。sz で大きさ、sy で縦長
  const eye=(q:number,sz=1,sy=1.12)=>blink?lineEye(q):<FM key={'e'+q} a={q*ex+lx} b={ey+ly} H={H}><mesh scale={[1,sy,0.45]} {...SK}><sphereGeometry args={[H*0.15*sz,16,12]}/><meshStandardMaterial color={ink} roughness={0.3}/></mesh>
    <mesh position={[H*0.05*sz,H*0.06*sz,H*0.06]} {...SK}><sphereGeometry args={[H*0.042*sz,10,8]}/><meshStandardMaterial color="#ffffff" roughness={0.3}/></mesh></FM>;
  const arc=(q:number,up:boolean,y:number,w:number,thick=0.035)=><FM key={'a'+q+y+(up?1:0)} a={q*ex} b={y} H={H}><mesh rotation={[0,0,up?Math.PI*0.2:Math.PI*1.2]} {...SK}><torusGeometry args={[H*w,H*thick,6,16,Math.PI*0.6]}/>{mat}</mesh></FM>;
  const browM=(q:number,tilt:number,y:number,a=0,len=0.2)=><FM key={'b'+q+y+tilt} a={q*(ex+0.02)+a} b={y} H={H*1.005}><mesh rotation={[0,0,Math.PI/2+q*tilt]} {...SK}><capsuleGeometry args={[H*0.032,H*len,4,8]}/>{bm}</mesh></FM>;
  const lineEye=(q:number,y=ey-0.02)=><FM key={'l'+q} a={q*ex} b={y} H={H}><mesh rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[H*0.03,H*0.17,4,8]}/>{mat}</mesh></FM>;
  const blobMouth=(w:number,y:number,col='#a83c3a',sy=1.05)=><FM key={'m'+y+w} a={0} b={y} H={H}><mesh scale={[1,sy,0.4]} {...SK}><sphereGeometry args={[H*w,16,12]}/><meshStandardMaterial color={col} roughness={0.6}/></mesh></FM>;
  const halfMouth=(w:number,sy:number,y=-0.3)=><FM key={'h'+w+sy} a={0} b={y} H={H}><mesh rotation={[0,0,Math.PI]} scale={[1,sy,0.4]} {...SK}><sphereGeometry args={[H*w,18,8,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#a83c3a" roughness={0.6}/></mesh>
    <mesh position={[0,-H*w*sy*0.55,H*0.01]} scale={[1,0.45,0.3]} {...SK}><sphereGeometry args={[H*w*0.55,12,8]}/><meshStandardMaterial color="#e8837a" roughness={0.6}/></mesh></FM>;
  const flatMouth=(w=0.24,y=-0.3,rot=0)=><FM key={'f'+y+rot} a={0} b={y} H={H}><mesh rotation={[0,0,Math.PI/2+rot]} {...SK}><capsuleGeometry args={[H*0.033,H*w,4,8]}/>{mat}</mesh></FM>;
  const tear=(q:number,k=0)=><FM key={'t'+q} a={q*ex*1.08} b={-0.2-k} H={H}><mesh scale={[1,2.2,0.5]} {...SK}><sphereGeometry args={[H*0.06,10,8]}/><meshStandardMaterial color="#6ec3f4" roughness={0.2}/></mesh></FM>;
  const sweat=()=><FM key="sw" a={0.62} b={0.28} H={H}><mesh scale={[1,1.6,0.5]} {...SK}><sphereGeometry args={[H*0.07,10,8]}/><meshStandardMaterial color="#8fd3f7" roughness={0.2}/></mesh></FM>;
  const cheek=(q:number,c='#f08a8a')=><FM key={'c'+q} a={q*0.62} b={-0.16} H={H}><mesh scale={[1.5,1,0.3]} {...SK}><sphereGeometry args={[H*0.11,12,8]}/><meshStandardMaterial color={c} roughness={0.85}/></mesh></FM>;
  const bags=(q:number)=><FM key={'bg'+q} a={q*ex} b={ey-0.17} H={H}><mesh rotation={[0,0,Math.PI*1.2]} {...SK}><torusGeometry args={[H*0.11,H*0.02,6,12,Math.PI*0.6]}/><meshStandardMaterial color={shade(skin,0.78)} roughness={0.8}/></mesh></FM>;
  const nb=()=>[browM(-1,0,0.27),browM(1,0,0.27)];
  const talkOpen=0.25+0.75*Math.abs(Math.sin(t*11))*(0.6+0.4*Math.sin(t*3.1));
  switch(kind){
    case 'angry':return <>{[eye(-1),eye(1),browM(-1,0.5,0.22),browM(1,0.5,0.22),arc(0,true,-0.36,0.14)]}</>;
    case 'sad':return <>{[eye(-1,0.95),eye(1,0.95),browM(-1,-0.45,0.24),browM(1,-0.45,0.24),arc(0,true,-0.36,0.12)]}</>;
    case 'cry':return <>{[lineEye(-1),lineEye(1),browM(-1,-0.45,0.22),browM(1,-0.45,0.22),halfMouth(0.16,0.7,-0.32),tear(-1),tear(1,(t*0.3)%0.15)]}</>;
    case 'surprised':return <>{[eye(-1,1.25,1.2),eye(1,1.25,1.2),browM(-1,0,0.36),browM(1,0,0.36),blobMouth(0.09,-0.32,'#4a2a28',1.3)]}</>;
    case 'laugh':return <>{[arc(-1,true,ey-0.05,0.13),arc(1,true,ey-0.05,0.13),...nb(),halfMouth(0.3,1)]}</>;
    case 'smirk':return <>{[eye(-1),eye(1),browM(1,0.15,0.34),browM(-1,0,0.27),arc(0.5,false,-0.3,0.14)]}</>;
    case 'sleepy':return <>{[lineEye(-1),lineEye(1),...nb(),blobMouth(0.06,-0.3,'#7a3a38')]}</>;
    case 'blush':return <>{[arc(-1,true,ey-0.05,0.13),arc(1,true,ey-0.05,0.13),...nb(),arc(0,false,-0.3,0.14),cheek(-1),cheek(1)]}</>;
    case 'worried':return <>{[eye(-1,0.95),eye(1,0.95),browM(-1,-0.5,0.26),browM(1,-0.5,0.26),flatMouth(0.16,-0.32,0.15),sweat()]}</>;
    case 'scared':return <>{[eye(-1,1.15,1.25),eye(1,1.15,1.25),browM(-1,-0.55,0.3),browM(1,-0.55,0.3),flatMouth(0.22,-0.33,Math.sin(t*30)*0.12),sweat()]}</>;
    case 'determined':return <>{[eye(-1,1,1.0),eye(1,1,1.0),browM(-1,0.32,0.22,0,0.24),browM(1,0.32,0.22,0,0.24),flatMouth(0.2,-0.31)]}</>;
    case 'thinking':return <>{[eye(-1),eye(1),browM(-1,0.0,0.3),browM(1,-0.25,0.33),flatMouth(0.12,-0.31,0.35)]}</>;
    case 'talk':return <>{[eye(-1),eye(1),...nb(),halfMouth(0.16,talkOpen*0.95,-0.3)]}</>;
    case 'shout':return <>{[eye(-1,0.9),eye(1,0.9),browM(-1,0.4,0.22),browM(1,0.4,0.22),halfMouth(0.22,0.8+0.6*Math.abs(Math.sin(t*6)),-0.31)]}</>;
    case 'proud':return <>{[arc(-1,true,ey-0.05,0.13),arc(1,true,ey-0.05,0.13),browM(-1,-0.1,0.3),browM(1,-0.1,0.3),arc(0,false,-0.28,0.2)]}</>;
    case 'confused':return <>{[eye(-1,0.9),eye(1,1.05),browM(-1,0.3,0.24),browM(1,-0.35,0.34),flatMouth(0.16,-0.32,-0.3)]}</>;
    case 'focus':return <>{[eye(-1,0.85,0.8),eye(1,0.85,0.8),browM(-1,0.2,0.2),browM(1,0.2,0.2),flatMouth(0.12,-0.31)]}</>;
    case 'relieved':return <>{[arc(-1,true,ey-0.05,0.13),arc(1,true,ey-0.05,0.13),browM(-1,-0.3,0.27),browM(1,-0.3,0.27),arc(0,false,-0.3,0.15)]}</>;
    case 'tired':return <>{[lineEye(-1,ey),lineEye(1,ey),bags(-1),bags(1),browM(-1,-0.35,0.25),browM(1,-0.35,0.25),flatMouth(0.14,-0.32,0.1)]}</>;
    case 'jito':return <>{[eye(-1,0.9,0.55),eye(1,0.9,0.55),browM(-1,0.12,0.3),browM(1,0.12,0.3),flatMouth(0.17,-0.31,0.04)]}</>;
    case 'coldSweat':return <>{[eye(-1,0.8,1.2),eye(1,0.8,1.2),browM(-1,-0.5,0.3),browM(1,-0.5,0.3),flatMouth(0.2,-0.33,Math.sin(t*14)*0.1),sweat(),<FM key="sw2" a={-0.7} b={0.05} H={H}><mesh scale={[1,1.6,0.5]} {...SK}><sphereGeometry args={[H*0.055,10,8]}/><meshStandardMaterial color="#8fd3f7" roughness={0.2}/></mesh></FM>]}</>;
    case 'idea':return <>{[eye(-1,1.3,1.3),eye(1,1.3,1.3),browM(-1,0,0.4),browM(1,0,0.4),blobMouth(0.07,-0.31,'#a83c3a',1.1),<FM key="sp" a={0.55} b={0.5} H={H*1.04}><mesh rotation={[0,0,0.5]} scale={[0.35,1.8,0.5]} {...SK}><sphereGeometry args={[H*0.09,8,6]}/><meshStandardMaterial color="#ffd23f" roughness={0.5}/></mesh></FM>]}</>;
    case 'blank':return <>{[eye(-1,0.45,1),eye(1,0.45,1),flatMouth(0.1,-0.31)]}</>;
    case 'awe':return <>{[eye(-1,1.2,1.2),eye(1,1.2,1.2),browM(-1,-0.1,0.34),browM(1,-0.1,0.34),blobMouth(0.07,-0.31,'#4a2a28',1.2),cheek(-1,'#f4a0a0'),cheek(1,'#f4a0a0')]}</>;
  }
  if(kind==='happy')out.push(arc(-1,true,ey-0.05,0.13),arc(1,true,ey-0.05,0.13));
  else if(kind==='wink')out.push(eye(-1),arc(1,true,ey-0.05,0.13));
  else out.push(eye(-1),eye(1));
  out.push(...nb());
  if(kind==='smile'||kind==='happy'||kind==='wink')out.push(arc(0,false,-0.3,0.18));
  if(kind==='open')out.push(halfMouth(0.21,0.9));
  if(kind==='flat')out.push(flatMouth());
  return <>{out}</>;};

// =====================================================================
// 髪型（Hair2）：旧7種（short・bob・long・pony・bun・twin・bald）＋ side（七三）・bangs（ぱっつん）・spiky（つんつん）・curly（くせ毛）・afro・buzz（坊主）
//   ・wavy（ゆるい長め）・braid（三つ編み）・receding（おでこが広い年配の男性）・manbun（後ろでまとめる）・perm（年配の女性のパーマ）
// =====================================================================
export type Hair2Style='layered'|'dad'|'crop'|'bobA'|'lowbun'|'pony2'|'gray'|'short'|'bob'|'long'|'pony'|'bun'|'twin'|'bald'|'side'|'bangs'|'spiky'|'curly'|'afro'|'buzz'|'wavy'|'braid'|'receding'|'manbun'|'perm';
export const HAIRS2:Hair2Style[]=['short','side','bangs','spiky','curly','afro','buzz','bob','long','wavy','pony','braid','bun','twin','manbun','perm','receding','bald'];
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
// 髪の筋の模様（つむじから下へ流れる筋と、つやの帯）。球の u=周り・v=上から下 に貼る
let strandTexC:THREE.Texture|null=null;
const strandTex=()=>{if(strandTexC)return strandTexC;const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d')!;
  g.fillStyle='#d2d2d2';g.fillRect(0,0,256,256);
  for(let i=0;i<120;i++){const x=rnd(i*3+1)*256,w=1+rnd(i*5+2)*3,l=0.75+rnd(i*7+3)*0.25;g.fillStyle=`rgba(${Math.round(160*l)},${Math.round(160*l)},${Math.round(160*l)},0.55)`;g.fillRect(x,0,w,256);}
  const gr=g.createLinearGradient(0,40,0,110);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(0.5,'rgba(255,255,255,0.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,40,256,70);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,1);strandTexC=t;return t;};
// 頭の球の上の1点（a=周りの角度・0が正面、th=てっぺんからの角度）から下へ垂れる毛束（先が細く、頭の面に沿って平たい）
const lockQ=(a:number,th:number)=>{const t=new THREE.Vector3(Math.cos(th)*Math.sin(a),-Math.sin(th),Math.cos(th)*Math.cos(a)).normalize();
  const n=new THREE.Vector3(Math.sin(th)*Math.sin(a),Math.cos(th),Math.sin(th)*Math.cos(a)).normalize();const x=new THREE.Vector3().crossVectors(n,t).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,t.clone().negate(),n));};
const Lock:React.FC<{H:number,R:number,a:number,th:number,len:number,w:number,curl?:number,mat:React.ReactNode}>=({H,R,a,th,len,w,curl=0.25,mat})=>{
  const p=new THREE.Vector3(Math.sin(th)*Math.sin(a),Math.cos(th),Math.sin(th)*Math.cos(a)).multiplyScalar(H*R);
  return <group position={p} quaternion={lockQ(a,th)}>
    <group rotation={[curl,0,0]}><mesh position={[0,-H*len*0.5,0]} scale={[1,1,0.42]} rotation={[Math.PI,0,0]} {...SK}><coneGeometry args={[H*w,H*len,10,1]}/>{mat}</mesh></group></group>;};
// 細かい髪（fine）：筋の濃淡を強く、つやの帯を2本。前髪とすその毛束を細く多くして、生え際とすそが殻の縁に見えないようにする（天気の回 2026-12-20）
let strandTexF:THREE.Texture|null=null;
const strandTexFine=()=>{if(strandTexF)return strandTexF;const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d')!;
  g.fillStyle='#e2e2e2';g.fillRect(0,0,256,256);
  for(let i=0;i<220;i++){const x=rnd(i*3+7)*256,w=0.8+rnd(i*5+9)*2.2,l=0.45+rnd(i*7+5)*0.45;g.fillStyle=`rgba(${Math.round(150*l)},${Math.round(150*l)},${Math.round(150*l)},0.6)`;g.fillRect(x,0,w,256);}
  for(const [y0,y1,a] of [[30,90,0.32],[120,150,0.15]] as [number,number,number][]){const gr=g.createLinearGradient(0,y0,0,y1);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(0.5,`rgba(255,255,255,${a})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,y0,256,y1-y0);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,1);strandTexF=t;return t;};
export const Hair2:React.FC<{style:Hair2Style,H:number,color:string,fine?:boolean}>=({style,H,color,fine})=>{
  const NATS=['dad','crop','bobA','lowbun','pony2','gray'];
  const m=fine?<meshStandardMaterial color={color} roughness={0.95} side={THREE.DoubleSide}/>:<meshStandardMaterial color={color} map={strandTex()} roughness={NATS.includes(style)?0.95:0.6} side={THREE.DoubleSide}/>;
  const md=<meshStandardMaterial color={shade(color,0.85)} roughness={0.9}/>;
  const FRONT=0.95;
  // 頭の上の部分（おでこの上まで）＋横と後ろ（えり足まで・顔の前は空ける）。傾けない
  const cap=(k=1.06,top=0.36,low=0.66,gapF=1.0)=><group>
    <mesh position={[0,0.002,-0.004]} {...SK}><sphereGeometry args={[H*k,28,12,0,Math.PI*2,0,Math.PI*top]}/>{m}</mesh>
    <mesh position={[0,0.002,-0.004]} {...SK}><sphereGeometry args={[H*k*0.995,28,12,Math.PI/2+gapF,Math.PI*2-gapF*2,Math.PI*(top-0.02),Math.PI*(low-top+0.02)]}/>{m}</mesh></group>;
  const back=(len:number,k=1.1)=><mesh position={[0,0,-0.004]} {...SK}><sphereGeometry args={[H*k,24,16,Math.PI/2+FRONT,Math.PI*2-FRONT*2,Math.PI*0.3,len]}/>{m}</mesh>;
  const blobs=(n:number,r:number,R:number,seed:number,y0=0.1,spread=0.9)=>Array.from({length:n},(_,i)=>{const a=rnd(seed+i)*Math.PI*2,b=y0+rnd(seed*3+i)*spread;
    const yy=Math.cos(b)*R,rr=Math.sin(b)*R;const x=Math.sin(a)*rr,z=Math.cos(a)*rr;if(z>H*0.55&&yy<H*0.7)return null; // 顔の前は空ける
    return <mesh key={i} position={[x,yy,z]} {...SK}><sphereGeometry args={[H*r*(0.8+rnd(seed*5+i)*0.4),10,8]}/>{i%3?m:md}</mesh>;});
  // 前髪：額の線をまっすぐにしないよう、長さの違う毛束を並べる（目にはかからない）
  const fringe=(n=7,span=0.62,len=0.42,th=0.27)=>fine?Array.from({length:n+1},(_,i)=>{const N=n+1;const a=-span*1.08+(2*span*1.08*i)/(N-1)+(rnd(i+41)-0.5)*0.06;const row=i%2;
    return <Lock key={'f'+i} H={H} R={1.065+row*0.02} a={a} th={Math.PI*(th-0.03+row*0.05)} len={len*(0.8+0.35*rnd(i+17))*(1-Math.abs(a)*0.3)} w={0.3} curl={0.14+row*0.08} mat={m}/>;})
    :Array.from({length:n},(_,i)=>{const a=-span+(2*span*i)/(n-1)+(rnd(i+41)-0.5)*0.08;
    return <Lock key={'f'+i} H={H} R={1.07} a={a} th={Math.PI*th} len={len*(0.75+0.5*rnd(i+17))*(1-Math.abs(a)*0.35)} w={0.25} curl={0.18} mat={m}/>;});
  // すその毛束：帽子のような水平の切れ目を、毛先の並びに変える（顔の前は空ける）
  const hem=(th:number,len=0.3,from=1.05,n=12,k=1.06)=>{const N=fine?n+2:n;return Array.from({length:N},(_,i)=>{const a=from+((Math.PI*2-from*2)*i)/(N-1);
    return <Lock key={'h'+i} H={H} R={k+(fine?(i%2)*0.015:0)} a={a} th={Math.PI*th-0.05} len={len*(fine?0.55+0.9*rnd(i+29):0.7+0.6*rnd(i+29))} w={fine?0.32:0.24} curl={fine?0.03+0.08*rnd(i+31):0.04} mat={m}/>;});};
  // ---- 自然な髪（2026-12-20）：頭の形に沿う薄い殻（前を上げて生え際を出す）＋えり足＋毛束（前髪・分け目・ボリューム）。泡の塊・厚い殻・かつらの縁を作らない ----
  type L5=[number,number,number,number,number,number,number,number,number,number]; // x,y,z（H単位）, rx,ry,rz, sx,sy,sz, r
  const lk=(v:L5,i:number,mat=m)=><mesh key={'lk'+i} position={[v[0]*H,v[1]*H,v[2]*H]} rotation={[v[3],v[4],v[5]]} scale={[v[6],v[7],v[8]]} {...SK}><sphereGeometry args={[H*v[9],24,14]}/>{mat}</mesh>;
  const nat=(o:{tilt:number,k?:number,nape?:number,locks:L5[],bob?:number,bun?:'low'|'pony',temple?:string})=>{const k=o.k??1.035;return <group>
    <group rotation={[-o.tilt,0,0]}><mesh {...SK}><sphereGeometry args={[H*k,36,16,0,Math.PI*2,0,Math.PI*0.5]}/>{m}</mesh></group>
    {/* えり足：後ろ半分だけ、首の上まで下ろす */}
    <mesh {...SK}><sphereGeometry args={[H*(k-0.006),36,10,Math.PI/2+1.5,Math.PI*2-3.0,Math.PI*0.45,Math.PI*((o.nape??0.66)-0.45)]}/>{m}</mesh>
    {/* 耳の上の横：前の端を耳の前で斜めに */}
    {[-1,1].map(q=><mesh key={'sd'+q} position={[q*H*0.8,H*0.18,-H*0.05]} rotation={[0,0,q*0.15]} scale={[0.35,0.75,1.0]} {...SK}><sphereGeometry args={[H*0.48,20,12]}/>{m}</mesh>)}
    {o.bob&&<group>
      <mesh {...SK}><sphereGeometry args={[H*1.1,36,16,Math.PI/2+1.05,Math.PI*2-2.1,Math.PI*0.3,Math.PI*(o.bob-0.3)]}/>{m}</mesh>
      <group position={[0,Math.cos(Math.PI*o.bob)*H*1.1,0]} rotation={[Math.PI/2,0,0]}><mesh rotation={[0,0,Math.PI/2+1.05]} {...SK}><torusGeometry args={[H*Math.sin(Math.PI*o.bob)*1.08,H*0.08,10,40,Math.PI*2-2.1]}/>{m}</mesh></group></group>}
    {o.bun==='low'&&<group>{lk([0,-0.2,-1.08,0,0,0,1.15,1,0.95,0.36],90)}{lk([0,-0.2,-0.9,0,0,0,1.35,0.4,0.4,0.36],91,md)}</group>}
    {o.bun==='pony'&&<group>{lk([0,0.05,-1.05,0,0,0,0.9,0.7,0.7,0.24],92,md)}<mesh position={[0,-H*0.55,-H*1.2]} rotation={[0.25,0,0]} {...SK}><capsuleGeometry args={[H*0.2,H*0.9,6,14]}/>{m}</mesh></group>}
    {o.temple&&[-1,1].map(q=><mesh key={'tp'+q} position={[q*H*0.9,H*0.25,H*0.12]} scale={[0.3,0.7,0.6]} {...SK}><sphereGeometry args={[H*0.3,14,10]}/><meshStandardMaterial color={o.temple} map={strandTex()} roughness={0.7}/></mesh>)}
    {o.locks.map((v,i)=>lk(v,i))}
  </group>;};
  // 分け目つきの短髪（大人の男性）。前髪は横へ流し、てっぺんに少しボリューム
  const SIDE_PART:L5[]=[[0.12,0.8,0.42,0.55,0.15,-0.32,1.75,0.5,1.05,0.36],[-0.42,0.78,0.38,0.55,0,0.4,1.1,0.42,0.9,0.3],[0.05,0.95,-0.1,0,0,0,1.6,0.45,1.5,0.4]];
  switch(style){
    case 'bald':return <mesh position={[0,0,-0.002]} {...SK}><sphereGeometry args={[H*1.05,24,10,Math.PI/2+FRONT+0.35,Math.PI*2-FRONT*2-0.7,Math.PI*0.36,Math.PI*0.2]}/>{m}</mesh>;
    case 'receding':return <group><mesh position={[0,0,-0.002]} {...SK}><sphereGeometry args={[H*1.05,24,12,Math.PI/2+FRONT+0.1,Math.PI*2-FRONT*2-0.2,Math.PI*0.22,Math.PI*0.34]}/>{m}</mesh>
      <mesh position={[0,0,-0.004]} rotation={[-0.5,0,0]} {...SK}><sphereGeometry args={[H*1.055,24,10,0,Math.PI*2,0,Math.PI*0.2]}/>{m}</mesh></group>;
    case 'buzz':return <group><mesh position={[0,0.002,-0.004]} {...SK}><sphereGeometry args={[H*1.025,28,12,0,Math.PI*2,0,Math.PI*0.36]}/><meshStandardMaterial color={color} roughness={1}/></mesh><mesh position={[0,0.002,-0.004]} {...SK}><sphereGeometry args={[H*1.022,28,12,Math.PI/2+1.15,Math.PI*2-2.3,Math.PI*0.34,Math.PI*0.25]}/><meshStandardMaterial color={color} roughness={1}/></mesh></group>;
    case 'side':return <group>{cap(1.07,0.35,0.68,1.1)}
      <mesh position={[-H*0.22,H*0.74,H*0.55]} rotation={[0.75,0,0.45]} scale={[1.7,0.5,0.8]} {...SK}><sphereGeometry args={[H*0.32,16,10]}/>{m}</mesh>
      {back(Math.PI*0.3,1.08)}</group>;
    case 'bangs':return <group>{cap(1.08,0.36,0.58)}{back(Math.PI*0.43,1.1)}
      <mesh position={[0,H*0.6,0]} {...SK}><cylinderGeometry args={[H*0.74,H*0.97,H*0.32,28,1,true,-1.0,2.0]}/>{m}</mesh>{[-1,1].map(q=><mesh key={q} position={[q*H*0.98,-H*0.55,H*0.05]} {...SK}><capsuleGeometry args={[H*0.16,H*0.95,4,10]}/>{m}</mesh>)}</group>;
    case 'spiky':return <group>{cap(1.06,0.36,0.68,1.1)}{Array.from({length:9},(_,i)=>{const a=(i-4)*0.32,b=0.45+(i%2)*0.25;
      return <mesh key={i} position={[Math.sin(a)*H*0.75,H*(0.7+Math.cos(b)*0.25),Math.cos(a)*H*0.2-H*0.05]} rotation={[-0.4+(i%2)*0.3,0,-a*0.9]} {...SK}><coneGeometry args={[H*0.2,H*0.55,8]}/>{m}</mesh>;})}</group>;
    case 'curly':return <group>{cap(1.05,0.36,0.68,1.1)}{blobs(30,0.26,H*1.05,7,0.05,1.25)}</group>;
    case 'afro':return <group>{cap(1.1,0.36,0.62,1.05)}<mesh position={[0,H*0.25,-H*0.12]} {...SK}><sphereGeometry args={[H*1.4,28,18,Math.PI/2+0.95,Math.PI*2-1.9,0,Math.PI*0.72]}/>{m}</mesh>
      <mesh position={[0,H*0.25,-H*0.12]} {...SK}><sphereGeometry args={[H*1.4,28,10,0,Math.PI*2,0,Math.PI*0.3]}/>{m}</mesh>{blobs(22,0.3,H*1.42,11,0.05,1.0)}</group>;
    case 'wavy':return <group>{cap()}{back(Math.PI*0.5,1.12)}
      {[-1,1].map(q=><group key={q}>{[0,1,2].map(k=><mesh key={k} position={[q*H*(0.95+0.06*(k%2)),-H*(0.35+k*0.45),-H*0.25]} {...SK}><sphereGeometry args={[H*0.32,12,10]}/>{m}</mesh>)}</group>)}
      {[0,1,2].map(k=><mesh key={'b'+k} position={[0,-H*(0.35+k*0.45),-H*0.8]} scale={[2.2,1,1]} {...SK}><sphereGeometry args={[H*0.38,14,10]}/>{m}</mesh>)}</group>;
    case 'braid':return <group>{cap()}{back(Math.PI*0.42)}{[0,1,2,3,4].map(k=><mesh key={k} position={[H*0.05*(k%2?1:-1),-H*(0.15+k*0.32),-H*(1.0+k*0.04)]} {...SK}><sphereGeometry args={[H*(0.2-k*0.015),12,10]}/>{k%2?md:m}</mesh>)}
      <mesh position={[0,-H*1.6,-H*1.17]} {...SK}><sphereGeometry args={[H*0.09,8,6]}/><M c="#d9584a"/></mesh></group>;
    case 'manbun':return <group>{cap(1.06,0.36,0.68,1.1)}<mesh position={[0,H*0.55,-H*0.95]} {...SK}><sphereGeometry args={[H*0.3,14,10]}/>{m}</mesh></group>;
    case 'perm':return <group>{cap(1.08,0.36,0.6,1.05)}{blobs(34,0.3,H*1.12,23,0.05,1.35)}</group>;
    case 'dad':return nat({tilt:0.4,locks:SIDE_PART,temple:shade(color,1.6)});
    case 'gray':return nat({tilt:0.55,locks:[[0.1,0.88,0.2,0.4,0.1,-0.25,1.6,0.35,1.2,0.34]],nape:0.62});
    case 'crop':return nat({tilt:0.3,locks:[[0.1,0.66,0.66,0.75,0.1,-0.25,1.7,0.45,0.75,0.33],[-0.32,0.62,0.66,0.75,-0.1,0.3,1.2,0.42,0.7,0.28],[0,0.92,0.15,0.2,0,0,1.6,0.5,1.5,0.4]]});
    case 'bobA':return nat({tilt:0.36,bob:0.66,locks:[[-0.3,0.66,0.62,0.6,-0.2,0.5,1.4,0.45,0.6,0.33],[0.3,0.66,0.62,0.6,0.2,-0.5,1.4,0.45,0.6,0.33]]});
    case 'lowbun':return nat({tilt:0.36,bun:'low',nape:0.6,locks:[[-0.34,0.68,0.6,0.6,-0.2,0.55,1.4,0.42,0.6,0.32],[0.34,0.68,0.6,0.6,0.2,-0.55,1.4,0.42,0.6,0.32]]});
    case 'pony2':return nat({tilt:0.34,bun:'pony',nape:0.6,locks:[[-0.05,0.6,0.68,0.55,0,0.35,1.9,0.48,0.6,0.33]]});
    case 'layered':{ // 2026-12-20 薬の試作：殻に見えないよう、下地を小さく・毛束を3段に重ね、生え際を見せる流した前髪
      const ring=(n:number,th:number,len:number,w:number,curl:number,k:number,seed:number,face=0.95)=>Array.from({length:n},(_,i)=>{
        const a=face+((Math.PI*2-face*2)*i)/(n-1)+(rnd(seed+i)-0.5)*0.12;
        return <Lock key={seed+'_'+i} H={H} R={k} a={a} th={Math.PI*th+(rnd(seed*3+i)-0.5)*0.06} len={len*(0.8+0.4*rnd(seed*7+i))} w={w} curl={curl} mat={i%4===1?md:m}/>;});
      return <group>
        <mesh position={[0,0.002,-0.004]} {...SK}><sphereGeometry args={[H*1.02,28,12,0,Math.PI*2,0,Math.PI*0.3]}/>{md}</mesh>
        <mesh position={[0,0.002,-0.004]} {...SK}><sphereGeometry args={[H*1.015,28,12,Math.PI/2+1.05,Math.PI*2-2.1,Math.PI*0.28,Math.PI*0.3]}/>{md}</mesh>
        {Array.from({length:14},(_,i)=>{const a=(i/14)*Math.PI*2;return <Lock key={'c'+i} H={H} R={1.03} a={a} th={Math.PI*0.06} len={0.55} w={0.26} curl={0.12} mat={i%3?m:md}/>;})}
        {ring(18,0.28,0.5,0.3,0.05,1.05,101,0.8)}
        {ring(18,0.46,0.48,0.3,0.02,1.07,131,1.15)}
        {ring(16,0.6,0.3,0.28,0,1.09,151,1.3)}
        {Array.from({length:6},(_,i)=>{const a=-0.62+i*0.2;return <Lock key={'fr'+i} H={H} R={1.08} a={a} th={Math.PI*(0.15+0.01*i)} len={0.46-0.03*i} w={0.28} curl={0.1} mat={i%2?m:md}/>;})}
      </group>;}
  }
  return <group>
    {style==='short'?cap(1.07,0.36,0.62,1.1):cap(1.06,0.37,0.6)}
    {fringe(style==='short'?7:9,style==='short'?0.55:0.68,style==='short'?0.34:0.42)}
    {style==='short'?hem(0.62,0.22,1.15,11,1.07):style==='bob'||style==='long'?null:hem(0.6,0.26,1.05,13)}
    {style==='twin'&&[-1,1].map(q=><group key={q} position={[q*H*0.92,H*0.15,-H*0.25]} rotation={[0,0,q*0.35]}>
      <mesh {...SK}><sphereGeometry args={[H*0.2,12,10]}/>{m}</mesh>
      <mesh position={[q*H*0.12,-H*0.5,0]} rotation={[0,0,q*0.25]} {...SK}><capsuleGeometry args={[H*0.2,H*0.6,6,12]}/>{m}</mesh></group>)}
    {(style==='bob'||style==='long')&&back(style==='bob'?Math.PI*0.38:Math.PI*0.5)}
    {style==='bob'&&hem(0.68,0.3,FRONT,14,1.1)}
    {style==='long'&&<mesh position={[0,-H*1.0,-0.004]} {...SK}><cylinderGeometry args={[H*1.1,H*1.18,H*2.0,24,1,true,FRONT,Math.PI*2-FRONT*2]}/>{m}</mesh>}
    {style==='long'&&<mesh position={[0,-H*2.0,-0.004]} rotation={[Math.PI/2,0,0]} {...SK}><ringGeometry args={[H*1.0,H*1.18,24,1,Math.PI/2+FRONT,Math.PI*2-FRONT*2]}/>{m}</mesh>}
    {style==='pony'&&<group position={[0,H*0.35,-H*0.95]} rotation={[-0.5,0,0]}>
      <mesh {...SK}><sphereGeometry args={[H*0.22,14,10]}/>{m}</mesh>
      <mesh position={[0,-H*0.75,-H*0.2]} rotation={[0.3,0,0]} {...SK}><capsuleGeometry args={[H*0.26,H*1.1,6,12]}/>{m}</mesh></group>}
    {style==='bun'&&<mesh position={[0,H*1.0,-H*0.35]} {...SK}><sphereGeometry args={[H*0.42,16,12]}/>{m}</mesh>}
    {style==='short'&&<mesh position={[H*0.1,H*0.7,H*0.5]} rotation={[0.7,0,-0.2]} scale={[1.7,0.5,0.9]} {...SK}><sphereGeometry args={[H*0.3,14,10]}/>{m}</mesh>}
    {style==='short'&&<mesh position={[-H*0.12,H*1.12,H*0.15]} rotation={[0.2,0,0.55]} {...SK}><capsuleGeometry args={[H*0.055,H*0.3,4,8]}/>{m}</mesh>}
    {style==='bob'&&[-1,1].map(q=><Lock key={q} H={H} R={1.05} a={q*1.15} th={Math.PI*0.42} len={0.75} w={0.3} curl={0.02} mat={m}/>)}
    {fine&&style==='bob'&&[-1,1].map(q=>[0,1,2].map(k=><Lock key={q+'s'+k} H={H} R={1.07+k*0.01} a={q*(1.0+k*0.16)} th={Math.PI*(0.36+k*0.03)} len={0.55+0.2*rnd(k+q*5+60)} w={0.3} curl={0.06} mat={m}/>))}
  </group>;};

// =====================================================================
// 手（Hand2）：てのひら＋4本の指（2節）＋親指。grip で握り方
//   open（開く）/ relax（軽く曲げる・既定）/ fist（にぎる）/ hold（物を持つ）/ point（人さし指）/ thumbsUp / peace / flat（まっすぐ）/ pinch（つまむ）
// 指先は手首から -y（腕の続き）、てのひらは体の内側（-q*x）を向く。q＝-1 左手、+1 右手
// =====================================================================
export type Grip='open'|'relax'|'fist'|'hold'|'point'|'thumbsUp'|'peace'|'flat'|'pinch';
export const Hand2:React.FC<{q:number,skin:string,grip?:Grip,k?:number,glove?:string}>=({q,skin,grip='relax',k=1,glove})=>{
  const c=glove??skin;const mt=<M c={c} r={0.7}/>;
  const curl=({open:[0.1,0.1,0.1,0.1,0.1],relax:[0.45,0.5,0.55,0.6,0.3],fist:[1.5,1.5,1.5,1.5,0.9],hold:[1.05,1.1,1.15,1.2,0.8],point:[0,1.5,1.5,1.5,0.9],
    thumbsUp:[1.5,1.5,1.5,1.5,-0.6],peace:[0,0,1.5,1.5,0.9],flat:[0,0,0,0,0.05],pinch:[0.9,0.6,0.7,0.8,0.9]} as Record<Grip,number[]>)[grip];
  const PW=0.031*k,PH=0.033*k,PT=0.013*k,FR=0.0046*k,F1=0.0135*k,F2=0.0115*k;
  return <group>
    {/* てのひら（角の丸い板） */}
    <mesh position={[0,-PH*0.5,0]} scale={[PT/PW,PH/PW,1]} {...SK}><sphereGeometry args={[PW*0.55,14,10]}/>{mt}</mesh>
    {[0,1,2,3].map(i=>{const z=(0.75-i*0.5)*PW*0.42;const L=i===3?0.8:i===0||i===2?0.95:1.05;const cv=curl[i];
      return <group key={i} position={[0,-PH*0.92,z]} rotation={[0,0,-q*cv*0.9]}>
        <mesh position={[0,-F1*L*0.5,0]} {...SK}><capsuleGeometry args={[FR,F1*L,4,8]}/>{mt}</mesh>
        <group position={[0,-F1*L,0]} rotation={[0,0,-q*cv]}>
          <mesh position={[0,-F2*L*0.5,0]} {...SK}><capsuleGeometry args={[FR*0.95,F2*L,4,8]}/>{mt}</mesh></group></group>;})}
    {/* 親指：てのひらの前の付け根から前下へ */}
    <group position={[-q*PT*0.3,-PH*0.35,PW*0.42]} rotation={[grip==='thumbsUp'?Math.PI*0.95:-0.6-curl[4]*0.5,0,-q*(0.35+curl[4]*0.5)]}>
      <mesh position={[0,-F1*0.55,0]} {...SK}><capsuleGeometry args={[FR*1.1,F1*1.1,4,8]}/>{mt}</mesh></group>
  </group>;};

// =====================================================================
// 服・体型・年齢・帽子・小物
// =====================================================================
export type Outfit='tee'|'longTee'|'sweater'|'shirt'|'shirtTie'|'suit'|'labcoat'|'scrubs'|'work'|'hoodie'|'apron'|'cardigan'|'dress'|'blazer'|'sport'|'coat'|'polo'|'kimono';
export const OUTFITS:Outfit[]=['tee','longTee','polo','sweater','shirt','shirtTie','suit','blazer','labcoat','scrubs','work','hoodie','apron','cardigan','dress','sport','coat','kimono'];
export type Bottom='pants'|'shorts'|'skirt'|'longSkirt'|'none';
export type Shoes='sneaker'|'leather'|'boots'|'pumps';
export type Build='slim'|'normal'|'heavy'|'stocky';
export type Age='toddler'|'kid'|'teen'|'adult'|'old';
export type Hat='none'|'cap'|'hardhat'|'beanie'|'surgical'|'sunhat'|'headband'|'schoolhat'|'chef'|'nurse';
export type Hold='phone'|'tablet'|'book'|'box'|'cup'|'laptop'|'clipboard'|'marker'|'pipette'|'tube'|'mic'|'sign'|'baby'|'wrench'|'umbrella'|'flask'|'bag'|'pen'|'none';

// 2つの手でかかえる物と、片手で持つ物
const Baby:React.FC<{skin:string}>=({skin})=><group>
  <mesh rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[0.036,0.06,8,14]}/><M c="#f6e3a6" r={0.9}/></mesh>
  <mesh position={[0.075,0.012,0.004]} {...SK}><sphereGeometry args={[0.036,16,12]}/><M c={skin} r={0.7}/></mesh>
  <mesh position={[0.08,0.018,0.0]} rotation={[0,0,-0.5]} {...SK}><sphereGeometry args={[0.04,14,10,0,Math.PI*2,0,Math.PI*0.42]}/><M c="#f7d9e1" r={0.9}/></mesh>
  {[-1,1].map(q=><mesh key={q} position={[0.084+q*0.0,0.012,0.033]} rotation={[0,0,0]} {...SK}><sphereGeometry args={[0.0001,4,4]}/><M c="#000"/></mesh>)}
  {[-1,1].map(q=><mesh key={'e'+q} position={[0.088,0.02,0.031+q*0.0]} rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[0.002,0.008,2,4]}/><M c="#2a2420"/></mesh>)}
</group>;
// 片手の物：手の握りの穴（手の z 方向）に通す。原点は握りの中心
const InHand:React.FC<{what:Hold,q:number}>=({what,q})=>{
  const g=(c:any)=><group position={[-q*0.004,-0.03,0.004]}>{c}</group>;
  switch(what){
    case 'marker':return g(<group rotation={[Math.PI/2,0,0]}><mesh {...SK}><cylinderGeometry args={[0.007,0.007,0.07,12]}/><M c="#f2efe8"/></mesh><mesh position={[0,0.04,0]} {...SK}><cylinderGeometry args={[0.0072,0.0072,0.012,12]}/><M c="#2f6fb0"/></mesh></group>);
    case 'phone':return g(<group position={[0,-0.02,0]}><mesh {...SK}><boxGeometry args={[0.036,0.078,0.008]}/><M c="#2b2e34" r={0.4}/></mesh><mesh position={[0,0,0.0042]}><planeGeometry args={[0.03,0.068]}/><M c="#8fc3e8" r={0.3}/></mesh></group>);
    case 'pen':return g(<group rotation={[Math.PI/2,0,0]}><mesh {...SK}><cylinderGeometry args={[0.004,0.004,0.065,10]}/><M c="#2b2e34"/></mesh></group>);
    case 'pipette':return g(<group rotation={[Math.PI/2,0,0]}><mesh position={[0,0.0,0]} {...SK}><cylinderGeometry args={[0.009,0.009,0.05,12]}/><M c="#e9edf0"/></mesh>
      <mesh position={[0,0.035,0]} {...SK}><cylinderGeometry args={[0.005,0.005,0.02,10]}/><M c="#d9584a"/></mesh><mesh position={[0,-0.045,0]} {...SK}><coneGeometry args={[0.006,0.045,10]}/><M c="#f6f3ea"/></mesh></group>);
    case 'tube':return g(<group rotation={[Math.PI/2,0,0]}><mesh {...SK}><cylinderGeometry args={[0.008,0.008,0.06,12]}/><M c="#dfe8ee" r={0.2}/></mesh><mesh position={[0,-0.015,0]} {...SK}><cylinderGeometry args={[0.0082,0.0082,0.03,12]}/><M c="#5fb3e0" r={0.3}/></mesh><mesh position={[0,0.033,0]} {...SK}><cylinderGeometry args={[0.009,0.009,0.008,12]}/><M c="#d9584a"/></mesh></group>);
    case 'flask':return g(<group position={[0,-0.02,0]}><mesh position={[0,-0.02,0]} {...SK}><coneGeometry args={[0.03,0.045,16]}/><M c="#dfe8ee" r={0.2}/></mesh><mesh position={[0,-0.03,0]} {...SK}><coneGeometry args={[0.025,0.025,16]}/><M c="#7cc47f" r={0.3}/></mesh><mesh position={[0,0.012,0]} {...SK}><cylinderGeometry args={[0.009,0.009,0.03,10]}/><M c="#dfe8ee" r={0.2}/></mesh></group>);
    case 'mic':return g(<group rotation={[Math.PI/2,0,0]}><mesh {...SK}><cylinderGeometry args={[0.008,0.006,0.06,12]}/><M c="#2b2e34"/></mesh><mesh position={[0,0.04,0]} {...SK}><sphereGeometry args={[0.014,12,10]}/><M c="#6b727c" m={0.3} r={0.4}/></mesh></group>);
    case 'wrench':return g(<group rotation={[Math.PI/2,0,0]}><mesh {...SK}><boxGeometry args={[0.01,0.08,0.005]}/><M c="#9aa3ae" m={0.5} r={0.4}/></mesh><mesh position={[0,0.045,0]} {...SK}><torusGeometry args={[0.011,0.004,6,12,Math.PI*1.4]}/><M c="#9aa3ae" m={0.5} r={0.4}/></mesh></group>);
    case 'umbrella':return g(<group rotation={[0,0,0]}><mesh position={[0,0.12,0]} {...SK}><cylinderGeometry args={[0.003,0.003,0.26,8]}/><M c="#3b3f4a"/></mesh><mesh position={[0,0.245,0]} {...SK}><coneGeometry args={[0.16,0.06,16,1,true]}/><M c="#4f86c6" side={THREE.DoubleSide}/></mesh></group>);
    case 'cup':return g(<group rotation={[Math.PI/2,0,0]}><mesh {...SK}><cylinderGeometry args={[0.02,0.017,0.05,16]}/><M c="#f2efe8" r={0.5}/></mesh><mesh position={[0,0.0252,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.018,16]}/><M c="#4a2e1c" r={0.3}/></mesh></group>);
    case 'bag':return <group position={[0,-0.035,0]}><mesh rotation={[0,0,0]} {...SK}><torusGeometry args={[0.018,0.003,6,12,Math.PI]}/><M c="#5a3a26"/></mesh><RBox w={0.035} h={0.08} d={0.11} r={0.01} at={[0,-0.085,0]} color="#8a5a35" shadow={false} sink/></group>;
  }
  return null;};

// =====================================================================
// 動き（pose）：腕 [肩の前後, 肩の外向き, ひじの曲げ, ひじの外向き]（旧 Person と同じ数え方）、手の形、頭（nod・turn・tilt）、体（lean・twist）、脚（legs）
// =====================================================================
type Arm=[number,number,number,number];
type Legs='stand'|'kneel'|'crouch'|'squat'|'lunge'|'tiptoe'|'wide';
type PoseDef={L:Arm;R:Arm;nod?:number;turn?:number;tilt?:number;lean?:number;twist?:number;legs?:Legs;gL?:Grip;gR?:Grip;hold?:Hold;holdL?:Hold;holdR?:Hold;face?:Face2Kind;wR?:number;wL?:number};
const Z:Arm=[0,0,0,0];
export type Pose2Name='none'|'phone'|'phoneCall'|'point'|'clap'|'armsCrossed'|'think'|'shrug'|'hips'|'salute'|'facepalm'|'coverFace'|'stop'|'readBook'|'carryBox'|'sip'|'bow'|'typing'|'fistUp'|'tablet'|'handshake'|'headShake'|'nodYes'
  |'raiseHand'|'present'|'talk'|'whiteboard'|'pipette'|'pushCart'|'operate'|'kneel'|'crouch'|'pickUp'|'lookUp'|'shadeEyes'|'scared'|'worried'|'thumbsUp'|'peace'|'pointUp'|'pray'|'stretch'|'yawn'|'hug'|'holdHand'|'carryBaby'|'holdSign'|'selfie'|'speech'|'callOut'|'laptop'|'clipboard'|'microscope'|'tool'|'cheerJump'|'lean'|'wave2'|'celebrate'|'sitIdle'|'holdHandUp';
export const POSES2:Record<Exclude<Pose2Name,'none'>,PoseDef>={
  // 旧 Person と同じ動き（同じ名前・同じ角度）＋手の形
  phone:{L:[-0.95,-0.05,-1.6,-0.55],R:[-0.95,-0.05,-1.6,-0.55],nod:0.38,hold:'phone',gL:'hold',gR:'hold'},
  phoneCall:{L:Z,R:[0,2.3,0,1.2],tilt:0.1,gR:'hold',face:'talk'},
  point:{L:Z,R:[-1.45,0.15,0,0],turn:-0.15,gR:'point'},
  clap:{L:[-0.85,-0.1,-1.3,-0.9],R:[-0.85,-0.1,-1.3,-0.9],gL:'flat',gR:'flat',face:'happy'},
  armsCrossed:{L:[-0.5,-0.35,-2.1,-1.3],R:[-0.55,-0.35,-2.1,-1.3],tilt:0.05,gL:'fist',gR:'fist'},
  think:{L:[-0.45,-0.35,-1.9,-0.9],R:[-0.9,0.0,-2.4,-0.3],tilt:0.15,nod:0.1,gR:'fist',face:'thinking'},
  shrug:{L:[-0.25,0.65,-1.3,0.3],R:[-0.25,0.65,-1.3,0.3],tilt:0.14,gL:'open',gR:'open',face:'confused'},
  hips:{L:[0.15,0.75,-1.1,-0.9],R:[0.15,0.75,-1.1,-0.9],nod:-0.08,gL:'fist',gR:'fist',face:'proud'},
  salute:{L:Z,R:[-0.3,1.0,-2.5,0.0],nod:-0.05,gR:'flat',face:'determined'},
  facepalm:{L:Z,R:[-0.9,0,-2.6,0],nod:0.3,tilt:-0.1,gR:'flat',face:'tired'},
  coverFace:{L:[-0.85,0.0,-2.6,-0.5],R:[-0.85,0.0,-2.6,-0.5],nod:0.35,gL:'flat',gR:'flat',face:'cry'},
  stop:{L:Z,R:[-1.5,0.1,-0.2,0],turn:0.05,gR:'flat',wR:1.3},
  readBook:{L:[-0.8,-0.05,-1.5,-0.5],R:[-0.8,-0.05,-1.5,-0.5],nod:0.4,hold:'book',gL:'hold',gR:'hold'},
  carryBox:{L:[-1.0,-0.1,-0.9,-0.1],R:[-1.0,-0.1,-0.9,-0.1],hold:'box',lean:-0.12,gL:'open',gR:'open'},
  sip:{L:Z,R:[-1.7,-0.3,-1.0,-0.3],holdR:'cup',nod:-0.1,gR:'hold'},
  bow:{L:Z,R:Z,lean:1.0,nod:0.2,gL:'flat',gR:'flat'},
  typing:{L:[-0.85,-0.05,-1.0,-0.2],R:[-0.85,-0.05,-1.0,-0.2],nod:0.3,gL:'relax',gR:'relax',face:'focus'},
  fistUp:{L:Z,R:[-0.2,2.7,-0.1,0],tilt:0.05,gR:'fist',face:'open'},
  tablet:{L:[-0.95,-0.05,-1.5,-0.5],R:[-0.95,-0.05,-1.5,-0.5],nod:0.33,hold:'tablet',gL:'hold',gR:'point'},
  handshake:{L:Z,R:[-0.9,0.0,-0.9,0.0],gR:'hold'},
  headShake:{L:Z,R:Z},
  nodYes:{L:Z,R:Z},
  // 新しい動き
  raiseHand:{L:Z,R:[-0.25,2.75,-0.15,0.0],gR:'flat',face:'open',tilt:-0.05},
  present:{L:[-0.35,0.15,-0.5,0],R:[-0.6,0.55,-0.6,0.2],turn:-0.25,gL:'relax',gR:'open',face:'talk'},
  talk:{L:[-0.5,0.1,-1.0,-0.2],R:[-0.5,0.1,-1.0,-0.2],gL:'open',gR:'open',face:'talk'},
  whiteboard:{L:[-0.2,0.05,-0.6,0],R:[-1.9,0.15,-0.4,0],nod:-0.1,turn:-0.1,gR:'hold',holdR:'marker',face:'focus'},
  pipette:{L:[-0.85,0.05,-1.1,-0.2],R:[-1.05,0.0,-1.45,-0.3],nod:0.35,gL:'hold',gR:'hold',holdL:'tube',holdR:'pipette',face:'focus'},
  pushCart:{L:[-1.05,-0.05,-0.35,0],R:[-1.05,-0.05,-0.35,0],lean:0.18,gL:'hold',gR:'hold'},
  operate:{L:[-0.95,0.0,-0.55,-0.1],R:[-0.95,0.0,-0.55,-0.1],nod:0.4,lean:0.1,gL:'point',gR:'point',face:'focus'},
  kneel:{L:[-0.2,0.05,-0.6,0],R:[-0.6,0.05,-1.2,-0.3],legs:'kneel',nod:0.25,gL:'relax',gR:'relax'},
  crouch:{L:[-0.9,0.1,-0.9,0],R:[-0.9,0.1,-0.9,0],legs:'crouch',lean:0.35,nod:0.2},
  pickUp:{L:[-0.4,0.15,-0.2,0],R:[-1.1,0.05,-0.2,0],legs:'squat',lean:0.55,nod:0.35,gR:'hold'},
  lookUp:{L:Z,R:Z,nod:-0.55,face:'awe'},
  shadeEyes:{L:Z,R:[-2.6,-0.3,0.0,-0.1],nod:-0.25,gR:'flat',face:'focus'},
  scared:{L:[-1.6,-0.3,-1.0,-0.3],R:[-1.6,-0.3,-1.0,-0.3],lean:-0.15,nod:0.2,legs:'wide',gL:'open',gR:'open',face:'scared'},
  worried:{L:[-2.4,0.5,-1.2,-0.7],R:[-2.4,0.5,-1.2,-0.7],nod:0.15,gL:'open',gR:'open',face:'worried'},
  thumbsUp:{L:Z,R:[-0.9,0.15,-1.1,0],gR:'thumbsUp',face:'happy'},
  peace:{L:Z,R:[-0.4,0.6,-2.3,0.4],gR:'peace',tilt:-0.12,face:'wink'},
  pointUp:{L:Z,R:[-0.3,2.6,-0.3,0],gR:'point',nod:-0.2,face:'open'},
  pray:{L:[-1.7,0.0,-0.8,-1.3],R:[-1.7,0.0,-0.8,-1.3],nod:0.3,gL:'flat',gR:'flat',face:'sleepy'},
  stretch:{L:[-0.2,2.8,-0.1,0],R:[-0.2,2.8,-0.1,0],nod:-0.15,legs:'tiptoe',gL:'open',gR:'open',face:'happy'},
  yawn:{L:Z,R:[-0.9,0.0,-2.6,0.1],nod:-0.2,gR:'relax',face:'tired'},
  hug:{L:[-1.2,0.0,-0.8,0.1],R:[-1.2,0.0,-0.8,0.1],gL:'open',gR:'open',face:'happy'},
  holdHand:{L:[-0.05,0.5,-0.05,0],R:Z,gL:'hold',face:'smile'},
  holdHandUp:{L:Z,R:[0,1.45,0,0],gR:'hold',face:'happy'},
  carryBaby:{L:[-0.7,-0.15,-1.6,-0.9],R:[-0.85,-0.1,-1.25,-0.6],hold:'baby',nod:0.3,gL:'open',gR:'open',face:'happy'},
  holdSign:{L:[-0.2,2.55,-0.25,0.0],R:[-0.2,2.55,-0.25,0.0],hold:'sign',gL:'hold',gR:'hold',face:'shout'},
  selfie:{L:Z,R:[-1.6,0.55,-0.5,0.4],turn:-0.2,tilt:0.12,gR:'hold',holdR:'phone',face:'wink'},
  speech:{L:[-0.4,0.15,-0.7,0],R:[-1.2,-0.1,-1.7,-0.4],gR:'hold',holdR:'mic',face:'talk'},
  callOut:{L:[-1.9,-0.4,-0.8,-0.1],R:[-1.9,-0.4,-0.8,-0.1],nod:-0.1,gL:'open',gR:'open',face:'shout'},
  laptop:{L:[-0.65,-0.1,-1.35,-0.6],R:[-0.85,0.0,-1.0,-0.2],hold:'laptop',nod:0.35,gL:'open',gR:'point',face:'focus'},
  clipboard:{L:[-0.75,-0.05,-1.5,-0.6],R:[-0.85,-0.05,-1.4,-0.4],hold:'clipboard',nod:0.35,gL:'hold',gR:'hold',holdR:'pen',face:'focus'},
  microscope:{L:[-0.7,0.1,-1.1,0],R:[-0.7,0.1,-1.1,0],lean:0.45,nod:0.35,gL:'pinch',gR:'pinch',face:'focus'},
  tool:{L:[-0.8,0.1,-0.8,0],R:[-1.1,0.05,-1.0,-0.2],lean:0.2,nod:0.3,gL:'hold',gR:'hold',holdR:'wrench',face:'determined'},
  cheerJump:{L:[-0.3,2.5,-0.3,0],R:[-0.3,2.5,-0.3,0],gL:'fist',gR:'fist',face:'laugh'},
  lean:{L:[-0.1,0.2,-0.4,0],R:[0.1,0.5,-1.4,-0.8],tilt:0.12,gR:'relax',face:'smirk'},
  wave2:{L:Z,R:[-0.3,2.2,-0.5,0],gR:'open',face:'happy'},
  celebrate:{L:[-0.3,2.3,-0.4,0],R:[-0.3,2.3,-0.4,0],gL:'fist',gR:'fist',face:'laugh'},
  sitIdle:{L:[-0.5,0.05,-0.5,0],R:[-0.5,0.05,-0.5,0],gL:'relax',gR:'relax'},
};
export const POSE2_NEW:Pose2Name[]=['raiseHand','present','talk','whiteboard','pipette','pushCart','operate','kneel','crouch','pickUp','lookUp','shadeEyes','scared','worried','thumbsUp','peace','pointUp','pray','stretch','yawn','hug','holdHand','holdHandUp','carryBaby','holdSign','selfie','speech','callOut','laptop','clipboard','microscope','tool','cheerJump','lean','wave2','celebrate'];

// 脚の角度 [ももの前後, ひざの曲げ, 足首の向き(床と平行からのずれ)]。負＝前へ
type LegA=[number,number,number];
const LEGS:Record<Legs,[LegA,LegA]>={ // [左, 右]
  stand:[[0,0,0],[0,0,0]],
  tiptoe:[[0,0,0.55],[0,0,0.55]],
  wide:[[-0.15,0.25,0],[0.1,0.2,0]],
  kneel:[[-1.4,1.42,0],[0.05,1.62,1.15]], // 右ひざを床につく
  crouch:[[-1.85,2.35,0],[-1.6,2.3,0.25]],
  squat:[[-1.3,1.9,0],[-0.7,1.55,0.2]],
  lunge:[[-0.9,0.9,0],[0.45,0.25,0.3]],
};

// =====================================================================
// 人（Person2）
// =====================================================================
export type Person2Props={at?:number[],rotY?:number,s?:number,
  cloth?:string,top?:string,pants?:string,skin?:string,hair?:string,accent?:string,
  walk?:number,run?:number,wave?:number,bend?:number,cheer?:number,jump?:number,sit?:number,
  kid?:boolean,old?:boolean,age?:Age,build?:Build,height?:number,
  glasses?:boolean|'round'|'square'|'square3d',cane?:boolean,bag?:boolean,backpack?:string|boolean,
  face?:Face2Kind,look?:number[],hairStyle?:Hair2Style,hairFine?:boolean,beard?:'none'|'beard'|'mustache'|'stubble',
  skirt?:string,outfit?:Outfit,bottom?:Bottom,shoes?:Shoes,shoeColor?:string,
  hat?:Hat,hatColor?:string,mask?:boolean,headset?:boolean,stethoscope?:boolean,lanyard?:boolean,goggles?:boolean|'up',vest?:boolean,watch?:boolean,
  pose?:Pose2Name,from?:Pose2Name,blend?:number,t?:number,hold?:Hold,holdL?:Hold,holdR?:Hold,gripL?:Grip,gripR?:Grip,
  nod?:number,turn?:number,name?:string};
export const PERSON2_H=0.66;

// 胴の形（回転体）。y は腰の関節から上、r は半径（左右）。奥行きは 0.78 倍
const torsoProfile=(b:Build,kB:number,top=0.226)=>{const w=b==='slim'?0.9:b==='heavy'?1.0:b==='stocky'?1.08:1;const belly=b==='heavy'?1.32:b==='stocky'?1.08:1;
  const P:[number,number][]=[[0,-0.025],[0.055,-0.022],[0.07,0.0],[0.072,0.03],[0.067*belly,0.085],[0.072*Math.max(belly*0.95,1),0.13],[0.076,0.165],[0.073,0.192],[0.058,0.212],[0.03,top-0.004],[0,top]];
  return P.map(([r,y])=>new THREE.Vector2(r*w*kB,y*kB));};
const latheCache=new Map<string,THREE.LatheGeometry>();
const lathe=(key:string,pts:THREE.Vector2[],phiStart=0,phiLen=Math.PI*2)=>{const k=key+phiStart.toFixed(3)+phiLen.toFixed(3);if(!latheCache.has(k))latheCache.set(k,new THREE.LatheGeometry(pts,40,phiStart,phiLen));return latheCache.get(k)!;};
// 胴の一部（y0〜y1）を少し大きくした回転体（服の重ね着・ズボンの上の部分）
const band=(b:Build,kB:number,y0:number,y1:number,grow:number,flare=0)=>{const P=torsoProfile(b,kB);const out:THREE.Vector2[]=[];
  const rAt=(y:number)=>{for(let i=1;i<P.length;i++){if(P[i].y>=y){const a=P[i-1],c=P[i];const k=(y-a.y)/((c.y-a.y)||1);return a.x+(c.x-a.x)*k;}}return 0;};
  const n=8;for(let i=0;i<=n;i++){const y=y0+(y1-y0)*i/n;const fl=y<0?(-y)*flare:0;out.push(new THREE.Vector2(Math.max(0.004,rAt(Math.max(y,0.0))+grow+fl),y));}
  return out;};

export const Person2:React.FC<Person2Props>=(p)=>{
  const {at=[0,0,0],rotY=0,s=1,walk=0,run=0,wave=0,bend=0,cheer=0,jump=0,sit,t=0,blend=1,pose='none',from='none',look=[0,0]}=p;
  const age:Age=p.age??(p.kid?'kid':p.old?'old':'adult');
  const kid=age==='kid'||age==='toddler';const old=age==='old';
  const kL=age==='toddler'?0.45:age==='kid'?0.62:age==='teen'?0.92:1;const kB=age==='toddler'?0.6:age==='kid'?0.7:age==='teen'?0.93:1;const kH=age==='toddler'?0.9:age==='kid'?0.88:age==='teen'?0.97:1;
  const hgt=p.height??1;const LK=kL*hgt,BK=kB*(0.5+hgt*0.5);
  const build=p.build??'normal';
  const outfit:Outfit=p.outfit??'tee';
  const skin=p.skin??PPL.SKIN[1];const hc=p.hair??(old?PPL.HAIR[6]:PPL.HAIR[0]);
  const hs:Hair2Style=p.hairStyle??(old?'receding':'short');
  const top=p.top??p.cloth??(outfit==='suit'?PPL.SUIT[0]:outfit==='labcoat'?'#f7f7f4':outfit==='scrubs'?PPL.SCRUB[0]:outfit==='work'?PPL.WORK[0]:outfit==='shirt'||outfit==='shirtTie'?'#f4f6f8':PPL.CLOTH[1]);
  const pants=p.pants??(outfit==='suit'?top:outfit==='scrubs'?top:outfit==='work'?top:'#3b4252');
  const accent=p.accent??PPL.TIE[0];
  const bottom:Bottom=p.bottom??(p.skirt?'skirt':outfit==='sport'?'shorts':outfit==='dress'||outfit==='kimono'?'none':'pants');
  const skirtC=p.skirt??top;
  const shoes:Shoes=p.shoes??(outfit==='suit'||outfit==='shirtTie'?'leather':outfit==='work'?'boots':'sneaker');
  const shoeC=p.shoeColor??(shoes==='leather'?PPL.SHOE[0]:shoes==='boots'?'#6b4a2e':shoes==='pumps'?'#3b3f4a':'#4a5160');
  const gl=p.glasses??old;const cn=p.cane??false;
  const P=pose!=='none'?POSES2[pose]:undefined;const F=from!=='none'?POSES2[from]:undefined;
  const bl=pose==='none'?0:ez(blend);
  const mixA=(a:Arm|undefined,b:Arm|undefined)=>[0,1,2,3].map(i=>((a?.[i]??0)*(1-bl)+(b?.[i]??0)*bl));
  const mixN=(a:number|undefined,b:number|undefined)=>(a??0)*(1-bl)+(b??0)*bl;
  const fromBl=pose==='none'&&F?ez(blend):0; // pose 'none' に戻すとき：from から 0 へ
  const A_L=F&&pose==='none'?mixA(F.L,Z).map(v=>v*(1-fromBl)/(1)):mixA(F?.L??Z,P?.L);
  const A_R=F&&pose==='none'?mixA(F.R,Z).map(v=>v*(1-fromBl)):mixA(F?.R??Z,P?.R);
  const cur=bl>0.5?P:F; // 手の形・持ち物は切り替えの真ん中で入れ替える
  const face:Face2Kind=p.face??(cur?.face??'smile');
  // ---- 繰り返しの動き ----
  const run01=run?1:0;const ph=run?run:walk;const amp=run?0.95:(old?0.28:0.45);
  const sw=Math.sin(ph)*amp*(walk||run?1:0);
  let osc=0;if(pose==='clap')osc=Math.max(0,Math.sin(t*14))*0.25;else if(pose==='typing'||pose==='operate')osc=Math.sin(t*22)*0.07;else if(pose==='handshake')osc=Math.sin(t*10)*0.22;
  const talkW=pose==='talk'||pose==='present'?Math.sin(t*2.4):0;
  const wbW=pose==='whiteboard'?Math.sin(t*5):0;
  const legs:Legs=(bl>0.5?P?.legs:F?.legs)??'stand';
  // ---- 脚の角度 ----
  const legA=(i:number):LegA=>{
    if(sit!==undefined){ // 座る：ももを前へ。ひざから下は床へ向ける（届かなければ下ろしたまま）
      const T=0.115*LK,S=0.105*LK,FH=0.022*LK;const seat=sit/s;const drop=seat+0.03*kB-T*0-S-FH;let h=-Math.PI/2,k=Math.PI/2;
      if(drop>0){const a=Math.asin(clamp(drop/T,0,0.6));h=-Math.PI/2+a;k=Math.PI/2-a;}else{const th=Math.acos(clamp((seat+0.03*kB-FH)/S,-1,1));k=Math.PI/2-th;}
      return [h+(i?0.04:-0.04),k,0];}
    const base=LEGS[legs][i];const st=LEGS.stand[i];const lb=legs==='stand'?0:1;
    let h=base[0]*lb+st[0]*(1-lb),k=base[1]*lb,f=base[2]*lb;
    if(walk||run){const s1=Math.sin(ph+(i?Math.PI:0));h+=s1*amp;const lift=Math.max(0,Math.sin(ph+(i?Math.PI:0)+Math.PI/2));k+=lift*(run?1.5:0.55)+(run?0.25:0.06);}
    if(bend){h+=-bend*0.25;k+=bend*0.45;}
    return [h,k,f];};
  const LA=[legA(0),legA(1)];
  const T=0.115*LK,S=0.105*LK,FH=0.022*LK,KR=0.03*kB;
  // 足の一番低い点（腰の関節からの高さ）
  const lowOf=(a:LegA)=>{const [h,k,f]=a;const ky=-Math.cos(h)*T,kz=-Math.sin(h)*T;const ay=ky-Math.cos(h+k)*S,az=kz-Math.sin(h+k)*S;
    const fa=f;const pts=[[ -0.02,-FH],[0.065*kB,-FH],[0.065*kB,-FH*0.3]].map(([z,y])=>ay+(y*Math.cos(fa)+z*Math.sin(fa)));
    return Math.min(ky-KR,ay-FH*0.6,...pts);};
  let hipY=sit!==undefined?sit/s+0.03*kB:-Math.min(lowOf(LA[0]),lowOf(LA[1]));
  // 両足を床に付ける：もう一方の脚のひざの角度を、足首が床から FH の高さに来るように直す（歩く・座る・片ひざの床に付くひざは除く）
  if(sit===undefined&&!walk&&!run&&legs!=='stand'&&legs!=='tiptoe'){for(let i=0;i<2;i++){if(legs==='kneel'&&i===1)continue;const [h,k0,f]=LA[i];
    const v=(hipY-FH-Math.cos(h)*T)/S;if(Math.abs(v)<=1){const a=Math.acos(v);const c1=a-h,c2=-a-h;LA[i]=[h,Math.abs(c1-k0)<Math.abs(c2-k0)?c1:c2,f];}}}
  if(jump||pose==='cheerJump'){const j=pose==='cheerJump'?Math.max(0,Math.sin(t*6))*0.06*bl:jump*0.08;hipY+=j;}
  if(run)hipY+=Math.abs(Math.sin(ph))*0.015;
  const lean=(old?0.12:0)+bend*1.05+mixN(F?.lean,P?.lean)*(pose==='bow'?(0.5-0.5*Math.cos(Math.min(1,t/1.2)*Math.PI*2)):1)+(run?0.18:walk?0.04:0)+(sit!==undefined?-0.04:0);
  const twist=mixN(F?.twist,P?.twist)+(walk||run?Math.sin(ph)*0.06:0);
  const hn=mixN(F?.nod,P?.nod)+(pose==='nodYes'?Math.sin(t*8)*0.22+0.1:0)+(p.nod??0)+(pose==='talk'?Math.sin(t*3.3)*0.05:0);
  const ht=mixN(F?.turn,P?.turn)+(pose==='headShake'?Math.sin(t*9)*0.5:0)+(p.turn??0);const hl=mixN(F?.tilt,P?.tilt);
  const BODY=0.226*BK,HEAD=0.095*kH*(age==='toddler'?1.05:1);const SX=0.086*BK*(build==='heavy'?1.06:build==='slim'?0.94:1);const SY=0.19*BK;
  const tp=useMemo(()=>torsoProfile(build,BK),[build,BK]);
  const longSleeve=!['tee','scrubs','sport','dress','polo','apron'].includes(outfit);
  const sleeveC=outfit==='suit'||outfit==='blazer'?top:outfit==='labcoat'?'#f7f7f4':top;
  const inner=outfit==='suit'||outfit==='blazer'?'#f4f6f8':outfit==='labcoat'?(p.cloth&&p.top?p.cloth:'#9fb7cf'):outfit==='cardigan'?'#f4efe6':top;
  const hasCoat=outfit==='suit'||outfit==='blazer'||outfit==='labcoat'||outfit==='cardigan'||outfit==='coat';
  const coatLen=outfit==='labcoat'?-0.13:outfit==='coat'?-0.16:outfit==='cardigan'?-0.02:0.005;
  const gap=outfit==='coat'?0.12:outfit==='labcoat'?0.36:outfit==='cardigan'?0.26:0.5;
  const coatTop=outfit==='labcoat'||outfit==='coat'?0.215:0.205;
  const coatG=useMemo(()=>hasCoat?new THREE.LatheGeometry(band(build,BK,coatLen*BK,coatTop*BK,0.007,0.28),40,gap,Math.PI*2-gap*2):null,[hasCoat,build,BK,coatLen,gap,coatTop]);
  const pantsG=useMemo(()=>new THREE.LatheGeometry(band(build,BK,-0.026*BK,0.038*BK,0.002),40),[build,BK]);
  const apronG=useMemo(()=>outfit==='apron'?new THREE.LatheGeometry(band(build,BK,-0.1*BK,0.17*BK,0.006,0.15),24,-0.85,1.7):null,[outfit,build,BK]);
  const vestG=useMemo(()=>p.vest?new THREE.LatheGeometry(band(build,BK,0.03*BK,0.2*BK,0.011),40,0.32,Math.PI*2-0.64):null,[p.vest,build,BK]);
  const hold=p.hold??(bl>0.6?P?.hold:F?.hold);const holdR=p.holdR??(bl>0.5?P?.holdR:F?.holdR);const holdL=p.holdL??(bl>0.5?P?.holdL:F?.holdL);
  const gripOf=(q:number):Grip=>(q<0?p.gripL:p.gripR)??((q<0?cur?.gL:cur?.gR)??(holdR&&q>0||holdL&&q<0?'hold':(cheer>0.3||wave>0.3)&&q>0?'open':'relax'));
  const hand=(q:number)=><Hand2 q={q} skin={skin} grip={gripOf(q)} k={kB} glove={outfit==='work'&&p.vest?'#e9e4c8':undefined}/>;
  // 腕：肩から。長袖なら前腕も服の色
  const arm=(q:number)=>{const A=q<0?A_L:A_R;const up=q>0?wave*2.6:0;const ch=cheer*2.7;const cq=cn&&q>0?0.35:0;const rb=-bend*0.9;
    const o=pose==='handshake'&&q<0?0:osc*(q>0||pose==='clap'?1:-1);
    const swing=walk||run?-q*sw*(run?0.9:0.8):0;const runEl=run?-1.4:walk?-0.25:0;
    const tw=(pose==='talk'?(q>0?talkW:-talkW)*0.25:pose==='present'&&q>0?talkW*0.12:0);
    const wb=pose==='whiteboard'&&q>0?wbW*0.12:0;const pip=pose==='pipette'&&q>0?Math.max(0,Math.sin(t*3))*0.12:0;
    const w2=pose==='wave2'&&q>0?Math.sin(t*9)*0.35:0;
    const rx=swing-cq+rb+A[0]+((pose==='typing'||pose==='operate')?o*0.5:0)+tw+wb+pip;
    const rz=q*(0.1+(build==='heavy'?0.08:0)+up+ch+A[1]+w2*0.2);
    const UA=0.088*BK,FA=0.082*BK;
    return <group key={q} position={[q*SX,SY,0]} rotation={[rx,0,rz]}>
      <mesh position={[0,-UA*0.5,0]} {...SK}><capsuleGeometry args={[0.024*BK*(build==='heavy'?1.12:1),UA*0.75,6,12]}/><M c={sleeveC}/></mesh>
      <mesh position={[-q*0.006,-0.008,0]} {...SK}><sphereGeometry args={[0.026*BK*(build==='heavy'?1.12:1),14,10]}/><M c={sleeveC}/></mesh>
      {!longSleeve&&<mesh position={[0,-UA*0.62,0]} {...SK}><capsuleGeometry args={[0.021*BK,UA*0.45,6,10]}/><M c={skin} r={0.7}/></mesh>}
      <group position={[0,-UA,0]} rotation={[A[2]+runEl+(pose==='typing'||pose==='operate'?o:0)+(pose==='handshake'?o:0)+wb*0.8,0,q*A[3]+(pose==='clap'?-q*osc:0)+w2]}>
        <mesh position={[0,-FA*0.45,0]} {...SK}><capsuleGeometry args={[0.021*BK*(build==='heavy'?1.1:1),FA*0.75,6,12]}/><M c={longSleeve?sleeveC:skin} r={0.72}/></mesh>
        {longSleeve&&<mesh position={[0,-FA*0.86,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.019*BK,0.005*BK,6,16]}/><M c={outfit==='suit'||outfit==='blazer'?'#f4f6f8':shade(sleeveC,0.9)}/></mesh>}
        {p.watch&&q<0&&<mesh position={[0,-FA*0.8,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.019*BK,0.006*BK,6,16]}/><M c="#2b2e34"/></mesh>}
        <group position={[0,-FA*0.95,0]} rotation={[(q<0?P?.wL:P?.wR)??0,0,0]}>
          {hand(q)}
          {q>0&&holdR&&holdR!=='none'&&bl>0.4&&<InHand what={holdR} q={q}/>}
          {q<0&&holdL&&holdL!=='none'&&bl>0.4&&<InHand what={holdL} q={q}/>}
          {q>0&&p.bag&&!holdR&&<InHand what="bag" q={q}/>}
        </group>
      </group>
    </group>;};
  // 脚
  const leg=(i:number)=>{const q=i?1:-1;const [h,k,f]=LA[i];const shortsT=bottom==='shorts';const skirtLeg=bottom==='skirt'||bottom==='longSkirt'||bottom==='none';
    const legC=skirtLeg?(outfit==='kimono'?top:skin):pants;const shinC=shortsT||skirtLeg&&outfit!=='kimono'?skin:pants;
    const sockC=shoes==='sneaker'?'#f2efe8':undefined;
    return <group key={i} position={[q*0.04*BK*(build==='heavy'?1.12:1),0,0]} rotation={[h,0,legs==='wide'?q*0.08:0]}>
      <mesh position={[0,-T*0.5,0]} {...SK}><capsuleGeometry args={[KR*(build==='heavy'?1.15:1),T*0.8,6,12]}/><M c={shortsT?pants:legC} r={0.8}/></mesh>
      {shortsT&&<mesh position={[0,-T*0.8,0]} {...SK}><capsuleGeometry args={[KR*0.9,T*0.3,6,10]}/><M c={skin} r={0.7}/></mesh>}
      <group position={[0,-T,0]} rotation={[k,0,0]}>
        <mesh position={[0,-S*0.5,0]} {...SK}><capsuleGeometry args={[KR*0.92,S*0.8,6,12]}/><M c={shinC} r={0.8}/></mesh>
        {sockC&&shinC===skin&&<mesh position={[0,-S*0.92,0]} {...SK}><cylinderGeometry args={[KR*0.9,KR*0.9,S*0.2,12]}/><M c={sockC}/></mesh>}
        <group position={[0,-S,0]} rotation={[-(h+k)+f,0,0]}>
          {shoes==='boots'&&<mesh position={[0,-FH*0.2,0]} {...SK}><cylinderGeometry args={[KR*1.05,KR*1.08,FH*2.4,12]}/><M c={shoeC} r={0.7}/></mesh>}
          <RBox w={0.062*kB} h={FH*1.5} d={(shoes==='pumps'?0.09:0.1)*kB} r={0.014*kB} at={[0,-FH*1.2,0.022*kB]} color={shoeC} shadow={false} sink/>
          {shoes==='sneaker'&&<RBox w={0.064*kB} h={FH*0.45} d={0.102*kB} r={0.008*kB} at={[0,-FH*1.22,0.022*kB]} color="#f4f2ec" shadow={false} sink/>}
          {shoes==='leather'&&<mesh position={[0,-FH*0.12,0.06*kB]} scale={[1,0.4,1]} {...SK}><sphereGeometry args={[0.022*kB,10,8]}/><M c={shade(shoeC,1.4)} r={0.35}/></mesh>}
        </group>
      </group>
    </group>;};
  const H=HEAD;
  const sweaterHem=outfit==='sweater'||outfit==='hoodie';
  return <group position={at as any} rotation={[0,rotY,0]} scale={s} userData={{person:true,walk:walk||run||(pose==='cheerJump'||jump?1:0),name:p.name??'Person2',sit}}>
    <Shade w={0.24*kB} d={0.2*kB} at={[0,0,0]} h={0.5} round o={0.32}/>
    <group position={[0,hipY,0]}>
      {[0,1].map(leg)}
      {/* スカート・ワンピース・着物のすそ（腰から下の円すい） */}
      {(bottom==='skirt'||bottom==='longSkirt')&&<mesh position={[0,-(bottom==='longSkirt'?0.08:0.045)*BK,0]} scale={[1,1,hasCoat&&coatLen<-0.05?0.76:1]} {...SK}><cylinderGeometry args={[0.07*BK,(hasCoat&&coatLen<-0.05?0.082:bottom==='longSkirt'?0.105:0.11)*BK,(bottom==='longSkirt'?0.17:0.1)*BK,28]}/><M c={skirtC}/></mesh>}
      {bottom==='none'&&outfit==='dress'&&<mesh position={[0,-0.07*BK,0]} {...SK}><cylinderGeometry args={[0.07*BK,0.118*BK,0.15*BK,28]}/><M c={top}/></mesh>}
      {outfit==='kimono'&&<mesh position={[0,-0.11*BK,0]} {...SK}><cylinderGeometry args={[0.072*BK,0.082*BK,0.22*BK,28]}/><M c={top}/></mesh>}
      {/* 上半身（腰を軸に曲げる） */}
      <group rotation={[lean,twist,0]}>
        <mesh geometry={lathe('t'+build+BK,tp)} scale={[1,1,0.78]} {...SK}><M c={inner}/></mesh>
        {bottom!=='none'&&outfit!=='dress'&&outfit!=='kimono'&&<mesh geometry={pantsG} scale={[1,1,0.78]} {...SK}><M c={bottom==='skirt'||bottom==='longSkirt'?skirtC:pants} r={0.8}/></mesh>}
        {bottom!=='none'&&!hasCoat&&outfit!=='dress'&&<mesh position={[0,0.038*BK,0]} rotation={[Math.PI/2,0,0]} scale={[1,0.78,1]} {...SK}><torusGeometry args={[0.068*BK*(build==='heavy'?1.25:1),0.006*BK,6,28]}/><M c={outfit==='shirtTie'?'#2b2e34':shade(pants,0.75)}/></mesh>}
        {/* 上着（前が開いた回転体）：スーツ・ブレザー・白衣・カーディガン・コート */}
        {coatG&&<mesh geometry={coatG} scale={[1,1,0.8]} {...SK}><M c={outfit==='labcoat'?'#f7f7f4':top} side={THREE.DoubleSide}/></mesh>}
        {(outfit==='suit'||outfit==='blazer'||outfit==='labcoat')&&[-1,1].map(q=><mesh key={'lp'+q} position={[q*0.03*BK,0.17*BK,0.056*BK]} rotation={[-0.25,q*0.45,q*0.42]} {...SK}><boxGeometry args={[0.024*BK,0.06*BK,0.004]}/><M c={shade(outfit==='labcoat'?'#f7f7f4':top,0.9)}/></mesh>)}
        {/* ネクタイ・リボン */}
        {(outfit==='suit'||outfit==='shirtTie'||outfit==='blazer')&&<group position={[0,0.205*BK,0.045*BK]}>
          <mesh position={[0,0,0.004]} {...SK}><sphereGeometry args={[0.009*BK,10,8]}/><M c={accent}/></mesh>
          {outfit!=='blazer'&&<mesh position={[0,-0.052*BK,0.012*BK]} rotation={[-0.2,0,0]} {...SK}><boxGeometry args={[0.018*BK,0.09*BK,0.004]}/><M c={accent}/></mesh>}
          {outfit==='blazer'&&[-1,1].map(q=><mesh key={q} position={[q*0.013*BK,-0.004,0.006]} rotation={[0,0,q*Math.PI/2]} {...SK}><coneGeometry args={[0.01*BK,0.02*BK,4]}/><M c={accent}/></mesh>)}
        </group>}
        {/* えり（シャツ・ポロ） */}
        {(outfit==='shirt'||outfit==='shirtTie'||outfit==='polo'||outfit==='work')&&[-1,1].map(q=><mesh key={'c'+q} position={[q*0.017*BK,0.212*BK,0.036*BK]} rotation={[-0.6,q*0.3,q*0.9]} {...SK}><coneGeometry args={[0.014*BK,0.026*BK,3]}/><M c={shade(top,1.05)}/></mesh>)}
        {(outfit==='shirt'||outfit==='polo'||outfit==='cardigan')&&[0,1,2].map(i=><mesh key={'bt'+i} position={[0,(0.18-i*0.045)*BK,0.06*BK]} {...SK}><sphereGeometry args={[0.004*BK,6,6]}/><M c="#d9d4c8"/></mesh>)}
        {/* 首まわり：Tシャツの丸首／スクラブのV */}
        {(outfit==='tee'||outfit==='sport'||outfit==='longTee'||outfit==='dress')&&<mesh position={[0,0.214*BK,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.029*BK,0.005*BK,6,20]}/><M c={shade(top,0.85)}/></mesh>}
        {outfit==='scrubs'&&<mesh position={[0,0.195*BK,0.05*BK]} rotation={[-0.35,0,Math.PI]} {...SK}><coneGeometry args={[0.02*BK,0.04*BK,3]}/><M c={skin}/></mesh>}
        {outfit==='scrubs'&&<RBox w={0.03*BK} h={0.026*BK} d={0.006} r={0.003} at={[-0.035*BK,0.13*BK,0.058*BK]} color={shade(top,0.88)} shadow={false} sink/>}
        {/* セーター・パーカーのすそ／パーカーのフードとひも・ポケット */}
        {sweaterHem&&<mesh position={[0,0.05*BK,0]} rotation={[Math.PI/2,0,0]} scale={[1,0.78,1]} {...SK}><torusGeometry args={[0.07*BK*(build==='heavy'?1.25:1),0.009*BK,6,28]}/><M c={shade(top,0.88)}/></mesh>}
        {outfit==='sweater'&&<mesh position={[0,0.214*BK,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[0.03*BK,0.008*BK,6,20]}/><M c={shade(top,0.88)}/></mesh>}
        {outfit==='sweater'&&[0,1].map(i=><mesh key={'sw'+i} position={[0,(0.12+i*0.035)*BK,0]} rotation={[Math.PI/2,0,0]} scale={[1,0.78,1]} {...SK}><torusGeometry args={[0.0755*BK*(build==='heavy'?1.1:1),0.004*BK,4,28]}/><M c={p.accent??shade(top,0.78)}/></mesh>)}
        {outfit==='hoodie'&&<group>
          <mesh position={[0,0.215*BK,-0.028*BK]} rotation={[0.4,0,0]} {...SK}><torusGeometry args={[0.04*BK,0.018*BK,8,20,Math.PI]}/><M c={shade(top,0.92)}/></mesh>
          <mesh position={[0,0.2*BK,-0.05*BK]} rotation={[0.9,0,0]} {...SK}><sphereGeometry args={[0.045*BK,14,10,0,Math.PI*2,0,Math.PI*0.5]}/><M c={shade(top,0.92)} side={THREE.DoubleSide}/></mesh>
          {[-1,1].map(q=><mesh key={q} position={[q*0.012*BK,0.17*BK,0.059*BK]} {...SK}><capsuleGeometry args={[0.0025*BK,0.03*BK,3,6]}/><M c="#f2efe8"/></mesh>)}
          <RBox w={0.08*BK} h={0.035*BK} d={0.008} r={0.006} at={[0,0.075*BK,0.054*BK]} color={shade(top,0.9)} shadow={false} sink/>
        </group>}
        {/* エプロン（前だけの布）と首ひも */}
        {apronG&&<mesh geometry={apronG} scale={[1,1,0.8]} {...SK}><M c={p.accent??'#5f9b58'} side={THREE.DoubleSide}/></mesh>}
        {apronG&&<mesh position={[0,0.205*BK,0.0]} rotation={[Math.PI/2-0.3,0,0]} {...SK}><torusGeometry args={[0.034*BK,0.003*BK,4,20]}/><M c={p.accent??'#5f9b58'}/></mesh>}
        {/* 作業着：胸ポケット */}
        {outfit==='work'&&!p.vest&&[-1,1].map(q=><RBox key={q} w={0.03*BK} h={0.028*BK} d={0.006} r={0.003} at={[q*0.032*BK,0.13*BK,0.057*BK]} color={shade(top,0.85)} shadow={false} sink/>)}
        {/* 安全ベスト（オレンジ＋反射の帯） */}
        {vestG&&<mesh geometry={vestG} scale={[1,1,0.8]} {...SK}><M c={PPL.VEST} side={THREE.DoubleSide}/></mesh>}
        {vestG&&[0.085,0.14].map(y=><mesh key={y} position={[0,y*BK,0]} rotation={[Math.PI/2,0,0]} scale={[1,0.8,1]} {...SK}><torusGeometry args={[0.0795*BK*(build==='heavy'?1.15:1),0.005*BK,4,32]}/><M c={PPL.REFLECT} r={0.4}/></mesh>)}
        {/* 着物：前の合わせ（右前の斜めの帯）と帯 */}
        {outfit==='kimono'&&<><mesh position={[0,0.09*BK,0]} rotation={[Math.PI/2,0,0]} scale={[1,0.78,1]} {...SK}><cylinderGeometry args={[0.073*BK,0.073*BK,0.035*BK,28,1,true]}/><M c={p.accent??'#c4373d'} side={THREE.DoubleSide}/></mesh>
          <mesh position={[0.01*BK,0.17*BK,0.056*BK]} rotation={[-0.25,0,-0.55]} {...SK}><boxGeometry args={[0.012*BK,0.08*BK,0.004]}/><M c={shade(top,0.75)}/></mesh></>}
        {/* 名札（ストラップと札） */}
        {p.lanyard&&<group><mesh position={[0,0.16*BK,0.035*BK]} rotation={[-0.35,0,0]} {...SK}><torusGeometry args={[0.04*BK,0.0025*BK,4,20,Math.PI]} /><M c="#3f6aa0"/></mesh>
          <RBox w={0.03*BK} h={0.04*BK} d={0.004} r={0.003} at={[0,0.1*BK,0.06*BK]} color="#f4f6f8" shadow={false} sink/></group>}
        {/* 聴診器 */}
        {p.stethoscope&&<group><mesh position={[0,0.19*BK,0.02*BK]} rotation={[-1.2,0,0]} {...SK}><torusGeometry args={[0.042*BK,0.0035*BK,6,24,Math.PI*1.2]}/><M c="#2b2e34"/></mesh>
          <mesh position={[0.03*BK,0.12*BK,0.062*BK]} rotation={[0.1,0,0]} {...SK}><capsuleGeometry args={[0.003*BK,0.06*BK,3,6]}/><M c="#2b2e34"/></mesh>
          <mesh position={[0.03*BK,0.08*BK,0.066*BK]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.009*BK,0.009*BK,0.005,14]}/><M c="#b9bfc7" m={0.5} r={0.3}/></mesh></group>}
        {/* リュック・かばん */}
        {p.backpack&&<group><RBox w={0.11*BK} h={0.13*BK} d={0.05*BK} r={0.018} at={[0,0.06*BK,-0.088*BK]} color={typeof p.backpack==='string'?p.backpack:'#3f6aa0'} shadow={false} sink/>
          {[-1,1].map(q=><mesh key={q} position={[q*0.04*BK,0.15*BK,0]} rotation={[0,Math.PI/2,0]} scale={[1,1.3,1]} {...SK}><torusGeometry args={[0.058*BK,0.004*BK,4,16,Math.PI]}/><M c="#2b2e34"/></mesh>)}</group>}
        {[0,1].map(i=>arm(i?1:-1))}
        {/* 両手でかかえる物（胴の前） */}
        {hold==='phone'&&bl>0.6&&<group position={[0,0.195*kB,0.13*kB]} rotation={[-1.15,0,0]}><RBox w={0.06} h={0.008} d={0.115} r={0.007} at={[0,0,0]} color="#2b2e34" shadow={false} sink/><mesh position={[0,0.0085,0.002]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.05,0.1]}/><M c="#8fc3e8" r={0.3}/></mesh></group>}
        {hold==='tablet'&&bl>0.6&&<group position={[0,0.215*kB,0.13*kB]} rotation={[-1.05,0,0]}><RBox w={0.19} h={0.01} d={0.13} r={0.008} at={[0,0,0]} color="#c9ced6" shadow={false} sink/><mesh position={[0,0.0105,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.17,0.11]}/><M c="#2b3442" r={0.3}/></mesh><mesh position={[0.03,0.011,0.01]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.07,0.04]}/><M c="#6fb3d2" r={0.3}/></mesh></group>}
        {hold==='book'&&bl>0.6&&<group position={[0,0.2*kB,0.125*kB]} rotation={[-1.0,0,0]}>{[-1,1].map(q=><group key={q} rotation={[0,0,q*0.4]}><RBox w={0.058} h={0.01} d={0.135} r={0.003} at={[q*0.029,-0.005,0]} color="#b8432f" shadow={false} sink/><mesh position={[q*0.029,0.0075,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.052,0.125]}/><meshStandardMaterial color="#f4efe0" roughness={0.85}/></mesh></group>)}</group>}
        {hold==='box'&&<group position={[0,0.17*kB,0.15*kB]}><RBox w={0.15} h={0.12} d={0.12} r={0.006} at={[0,-0.06,0]} color="#d2a469" shadow={false} sink/><mesh position={[0,0.0605,0.0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.15,0.03]}/><M c="#c99a5c"/></mesh></group>}
        {hold==='laptop'&&bl>0.6&&<group position={[-0.01,0.125*kB,0.125*kB]} rotation={[-0.1,0.1,0]}><RBox w={0.17} h={0.008} d={0.115} r={0.006} at={[0,0,0]} color="#b9bfc7" shadow={false} sink/>
          <group position={[0,0.008,-0.056]} rotation={[1.95,0,0]}><RBox w={0.17} h={0.006} d={0.11} r={0.006} at={[0,0,-0.055]} color="#b9bfc7" shadow={false} sink/><mesh position={[0,-0.0005,-0.055]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[0.15,0.09]}/><M c="#2b3442" r={0.3}/></mesh></group></group>}
        {hold==='clipboard'&&bl>0.6&&<group position={[-0.02,0.17*kB,0.12*kB]} rotation={[-1.1,0,0.15]}><RBox w={0.1} h={0.006} d={0.14} r={0.004} at={[0,0,0]} color="#8a6243" shadow={false} sink/><mesh position={[0,0.0065,0.005]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.085,0.115]}/><M c="#f4efe0" r={0.9}/></mesh><RBox w={0.04} h={0.008} d={0.015} r={0.003} at={[0,0.006,-0.062]} color="#9aa3ae" shadow={false} sink/></group>}
        {hold==='baby'&&bl>0.5&&<group position={[-0.01,0.165*kB,0.11*kB]} rotation={[0.15,0,0.3]} scale={1.15}><Baby skin={skin}/></group>}
        {hold==='sign'&&bl>0.6&&<group position={[0,0.335*BK,0.035*BK]}><RBox w={0.36*BK} h={0.16*BK} d={0.01} r={0.006} at={[0,0,0]} color="#f7f3e8" shadow={false} sink/><RBox w={0.37*BK} h={0.012*BK} d={0.013} r={0.003} at={[0,-0.004,0]} color="#a8743f" shadow={false} sink/></group>}
        {/* 首と頭 */}
        <mesh position={[0,BODY+0.008,0]} {...SK}><cylinderGeometry args={[0.024*kB,0.027*kB,0.04*kB,12]}/><M c={skin} r={0.7}/></mesh>
        <group position={[0,BODY+0.012+H*0.95,0]} rotation={[-lean*0.6+hn,ht,hl]}>
          <mesh {...SK}><sphereGeometry args={[H,28,20]}/><M c={skin} r={0.7}/></mesh>
          {/* 耳と鼻 */}
          {[-1,1].map(q=><mesh key={'ear'+q} position={[q*H*0.97,-H*0.08,-H*0.05]} scale={[0.5,1,0.75]} {...SK}><sphereGeometry args={[H*0.2,10,8]}/><M c={shade(skin,0.96)} r={0.7}/></mesh>)}
          <mesh position={[0,-H*0.13,H*0.985]} scale={[1.1,0.8,0.7]} {...SK}><sphereGeometry args={[H*0.075,10,8]}/><M c={shade(skin,0.93)} r={0.65}/></mesh>
          <Face2 kind={face} H={H} t={t} look={look} brow={old&&hs!=='bald'?shade(hc,0.7):shade(hc,0.9)} skin={skin}/>
          {hs!=='bald'||true?<Hair2 style={hs} H={H} color={hc} fine={p.hairFine}/>:null}
          {p.beard&&p.beard!=='none'&&<group>
            {(p.beard==='beard'||p.beard==='stubble')&&<mesh position={[0,-H*0.18,0.0]} rotation={[0.3,0,0]} {...SK}><sphereGeometry args={[H*1.02,24,12,-1.25+Math.PI/2+Math.PI,2.5,Math.PI*0.55,Math.PI*0.3]}/><M c={p.beard==='stubble'?shade(skin,0.78):hc} r={0.95} side={THREE.DoubleSide}/></mesh>}
            {(p.beard==='mustache'||p.beard==='beard')&&[-1,1].map(q=><FM key={q} a={q*0.13} b={-0.27} H={H*1.01}><mesh rotation={[0,0,q*0.25]} scale={[1.7,0.7,0.5]} {...SK}><sphereGeometry args={[H*0.09,10,8]}/><M c={hc} r={0.9}/></mesh></FM>)}
          </group>}
          {gl&&<Glasses2 H={H} kind={gl==='square'||gl==='square3d'?gl:'round'}/>}
          {p.goggles&&<group position={[0,p.goggles==='up'?H*0.55:H*0.02,0]} rotation={[p.goggles==='up'?-0.45:0,0,0]}>
            <mesh rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[H*1.03,H*0.05,6,32]}/><M c="#3b4252"/></mesh>
            <mesh position={[0,0,H*0.97]} scale={[1.9,0.8,0.45]} {...SK}><sphereGeometry args={[H*0.26,16,10]}/><M c="#cfe3ee" r={0.15}/></mesh></group>}
          {p.mask&&<mesh position={[0,-H*0.35,0.0]} rotation={[0.15,0,0]} {...SK}><sphereGeometry args={[H*1.02,24,10,Math.PI/2+Math.PI-1.05+Math.PI,2.1,Math.PI*0.55,Math.PI*0.25]}/><M c="#f4f6f8" r={0.9} side={THREE.DoubleSide}/></mesh>}
          {p.headset&&<group><mesh rotation={[0,0,0]} {...SK}><torusGeometry args={[H*1.1,H*0.04,6,24,Math.PI]}/><M c="#2b2e34"/></mesh>
            {[-1,1].map(q=><mesh key={q} position={[q*H*1.06,0,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[H*0.25,H*0.25,H*0.14,16]}/><M c="#2b2e34"/></mesh>)}
            <mesh position={[-H*0.75,-H*0.5,H*0.55]} rotation={[0.9,0.6,0]} {...SK}><capsuleGeometry args={[H*0.025,H*0.6,3,6]}/><M c="#2b2e34"/></mesh></group>}
          {p.hat&&p.hat!=='none'&&<Hat2 kind={p.hat} H={H} color={p.hatColor}/>}
        </group>
      </group>
    </group>
    {cn&&<group position={[0.12*kB,0,0.1]}><mesh position={[0,0.16,0]} {...SK}><cylinderGeometry args={[0.006,0.006,0.32,8]}/><M c="#7a5232"/></mesh><mesh position={[-0.015,0.32,0]} rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[0.007,0.03,3,6]}/><M c="#7a5232"/></mesh></group>}
  </group>;};

// めがね：丸／四角
export const Glasses2:React.FC<{H:number,kind?:'round'|'square'|'square3d',color?:string}>=({H,kind='round',color='#3a3f48'})=>kind==='square3d'?<group>
  {/* 2026-12-20 立体の眼鏡：丸みのある太い縁・薄い色のレンズ・耳へ伸びるつる */}
  {[-1,1].map(q=><FM key={q} a={q*0.36} b={-0.03} H={H*1.05}>
    <mesh rotation={[0,0,Math.PI/4]} scale={[1.12,0.82,1]} {...SK}><torusGeometry args={[H*0.29,H*0.032,8,4,Math.PI*2]}/><M c={color} r={0.35} m={0.3}/></mesh>
    <mesh position={[0,0,-H*0.01]} rotation={[0,0,Math.PI/4]} scale={[1.12,0.82,1]} userData={{lintSkip: true}}><circleGeometry args={[H*0.28,4]}/><meshStandardMaterial color="#cfe6f2" transparent opacity={0.28} roughness={0.05} metalness={0.2}/></mesh>
    <mesh position={[-q*H*0.06,H*0.09,H*0.012]} rotation={[0,0,0.6]} userData={{lintSkip: true}}><planeGeometry args={[H*0.05,H*0.16]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.45} toneMapped={false}/></mesh>
  </FM>)}
  <FM a={0} b={-0.03} H={H*1.06}><mesh rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[H*0.026,H*0.12,4,6]}/><M c={color} r={0.35} m={0.3}/></mesh></FM>
  {[-1,1].map(q=>{const x0=q*H*0.62,z0=H*0.86,x1=q*H*1.0,z1=-H*0.05;const L=Math.hypot(x1-x0,z1-z0);
    return <mesh key={'t'+q} position={[(x0+x1)/2,-H*0.03,(z0+z1)/2]} rotation={[0,Math.atan2(x1-x0,z1-z0),0]} {...SK}><boxGeometry args={[H*0.035,H*0.05,L]}/><M c={color} r={0.35}/></mesh>;})}
</group>:<group>
  {[-1,1].map(q=><FM key={q} a={q*0.36} b={-0.03} H={H*1.02}>{kind==='round'?<mesh {...SK}><torusGeometry args={[H*0.21,H*0.03,8,24]}/><M c={color} r={0.4} m={0.4}/></mesh>
    :<group>{[[0,H*0.17,H*0.46,H*0.04],[0,-H*0.17,H*0.46,H*0.04],[H*0.22,0,H*0.04,H*0.34],[-H*0.22,0,H*0.04,H*0.34]].map(([x,y,w,h],i)=><mesh key={i} position={[x,y,0]} {...SK}><boxGeometry args={[w,h,H*0.04]}/><M c={color} r={0.4}/></mesh>)}</group>}</FM>)}
  <FM a={0} b={-0.03} H={H*1.03}><mesh rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[H*0.025,H*0.12,4,6]}/><M c={color} r={0.4} m={0.4}/></mesh></FM>
</group>;
// 帽子：キャップ・ヘルメット・ニット帽・手術帽・つば広・ヘアバンド・通学帽（黄色）・コック帽・ナースキャップ
export const Hat2:React.FC<{kind:Hat,H:number,color?:string}>=({kind,H,color})=>{
  const c=color??({cap:'#3f6aa0',hardhat:'#f2c14e',beanie:'#c4373d',surgical:'#7cc8c0',sunhat:'#e8d3a6',headband:'#e86a6a',schoolhat:'#f2c94c',chef:'#f7f7f4',nurse:'#f7f7f4',none:'#000'} as any)[kind];
  const dome=(k:number,f:number,tilt=0.12)=><mesh position={[0,H*0.05,-H*0.02]} rotation={[tilt,0,0]} {...SK}><sphereGeometry args={[H*k,28,14,0,Math.PI*2,0,Math.PI*f]}/><M c={c} r={0.6} side={THREE.DoubleSide}/></mesh>;
  switch(kind){
    case 'cap':return <group>{dome(1.12,0.48)}<mesh position={[0,H*0.42,H*0.85]} rotation={[0.25,0,0]} scale={[1,0.12,1]} {...SK}><cylinderGeometry args={[H*0.55,H*0.55,H*0.2,20,1,false,-Math.PI/2,Math.PI]}/><M c={shade(c,0.9)}/></mesh></group>;
    case 'hardhat':return <group>{dome(1.2,0.5,-0.1)}<mesh position={[0,H*0.22,0]} rotation={[-0.1,0,0]} {...SK}><cylinderGeometry args={[H*1.32,H*1.32,H*0.06,32]}/><M c={c} r={0.5}/></mesh>
      <mesh position={[0,H*0.95,-H*0.05]} rotation={[-0.1,0,0]} scale={[0.25,0.25,1.1]} {...SK}><sphereGeometry args={[H*1.0,16,10]}/><M c={shade(c,0.95)} r={0.5}/></mesh></group>;
    case 'beanie':return <group>{dome(1.12,0.5,-0.2)}<mesh position={[0,H*0.12,-H*0.04]} rotation={[Math.PI/2-0.2,0,0]} {...SK}><torusGeometry args={[H*1.08,H*0.1,8,28]}/><M c={shade(c,0.85)}/></mesh><mesh position={[0,H*1.18,-H*0.25]} {...SK}><sphereGeometry args={[H*0.22,12,10]}/><M c="#f2efe8"/></mesh></group>;
    case 'surgical':return dome(1.1,0.47,-0.25);
    case 'sunhat':return <group>{dome(1.1,0.5)}<mesh position={[0,H*0.3,-H*0.02]} rotation={[-0.12,0,0]} {...SK}><cylinderGeometry args={[H*1.9,H*1.9,H*0.04,32]}/><M c={c}/></mesh><mesh position={[0,H*0.4,-H*0.02]} rotation={[Math.PI/2-0.12,0,0]} {...SK}><torusGeometry args={[H*1.08,H*0.07,6,28]}/><M c="#c4373d"/></mesh></group>;
    case 'headband':return <mesh position={[0,H*0.38,0]} rotation={[Math.PI/2-0.25,0,0]} {...SK}><torusGeometry args={[H*0.98,H*0.09,6,28]}/><M c={c}/></mesh>;
    case 'schoolhat':return <group>{dome(1.14,0.5,-0.1)}<mesh position={[0,H*0.2,0]} rotation={[-0.1,0,0]} {...SK}><cylinderGeometry args={[H*1.45,H*1.45,H*0.05,32]}/><M c={c}/></mesh></group>;
    case 'chef':return <group>{dome(1.08,0.5)}<mesh position={[0,H*1.2,-H*0.1]} {...SK}><cylinderGeometry args={[H*0.95,H*0.8,H*0.9,24]}/><M c={c}/></mesh><mesh position={[0,H*1.7,-H*0.1]} {...SK}><sphereGeometry args={[H*1.05,20,12]}/><M c={c}/></mesh></group>;
    case 'nurse':return <RBox w={H*1.2} h={H*0.35} d={H*0.5} r={H*0.05} at={[0,H*0.88,H*0.1]} color={c} shadow={false} sink/>;
  }
  return null;};

// 群衆（Crowd2）：服・髪型・体型・年齢・持ち物をまぜる。seed で入れかえ。t で足踏み・おしゃべり
export const Crowd2:React.FC<{n?:number,cols?:number,gap?:number,at?:number[],rotY?:number,t?:number,seed?:number,s?:number,kind?:'town'|'office'|'lab'|'site'|'hospital'|'school'|'audience'}>=({n=12,cols=4,gap=0.32,at=[0,0,0],rotY=0,t=0,seed=0,s=1,kind='town'})=>{
  const P=useMemo(()=>Array.from({length:n},(_,i)=>{const r=(k:number)=>rnd(seed*97+i*13+k);const row=Math.floor(i/cols),c=i%cols;
    const fem=r(1)>0.5;const age:Age=kind==='school'?(r(2)>0.15?'kid':'adult'):kind==='town'?(r(2)<0.1?'kid':r(2)>0.88?'old':'adult'):r(2)>0.92?'old':'adult';
    const outs:Record<string,Outfit[]>={town:['tee','longTee','hoodie','sweater','cardigan','coat','polo','shirt','dress'],office:['suit','shirtTie','shirt','cardigan','blazer','polo'],lab:['labcoat','labcoat','shirt','sweater'],site:['work','work','work','tee'],hospital:['scrubs','scrubs','labcoat','shirt'],school:['blazer','tee','hoodie'],audience:['tee','shirt','hoodie','sweater','cardigan','suit','polo']};
    const ol=outs[kind];let outfit=ol[Math.floor(r(3)*ol.length)];if(outfit==='dress'&&!fem)outfit='tee';
    const hsF:Hair2Style[]=['bob','long','pony','bun','wavy','bangs','braid'],hsM:Hair2Style[]=['short','side','spiky','buzz','curly','short','side'];
    const hairStyle:Hair2Style=age==='old'?(fem?'perm':r(4)>0.5?'receding':'bald'):fem?hsF[Math.floor(r(4)*hsF.length)]:hsM[Math.floor(r(4)*hsM.length)];
    const poses:Pose2Name[]=kind==='audience'?['none','clap','none','talk','none','raiseHand']:['none','none','phone','talk','none','armsCrossed','none','sip'];
    return {x:(c-(cols-1)/2)*gap+(r(5)-0.5)*gap*0.35+(row%2)*gap*0.3,z:-row*gap*0.9+(r(6)-0.5)*gap*0.3,rot:(r(7)-0.5)*0.5,fem,age,outfit,hairStyle,
      top:PPL.CLOTH[Math.floor(r(8)*PPL.CLOTH.length)],pants:['#3b4252','#4a5f86','#5a4a3a','#2f3a4e','#7a6a58'][Math.floor(r(9)*5)],skin:PPL.SKIN[Math.floor(r(10)*PPL.SKIN.length)],hair:PPL.HAIR[Math.floor(r(11)*6)],
      build:(['normal','normal','slim','heavy','stocky'] as Build[])[Math.floor(r(12)*5)],ph:r(13)*6,pose:poses[Math.floor(r(14)*poses.length)],glasses:r(15)>0.8,skirt:fem&&r(16)>0.55&&outfit!=='dress'};}),[n,cols,gap,seed,kind]);
  return <group position={at as any} rotation={[0,rotY,0]}>{P.map((q,i)=><Person2 key={i} at={[q.x,0,q.z]} rotY={q.rot} s={s} age={q.age} outfit={q.outfit as Outfit} hairStyle={q.hairStyle} top={q.outfit==='labcoat'?undefined:q.outfit==='suit'?PPL.SUIT[i%4]:q.outfit==='scrubs'?PPL.SCRUB[i%4]:q.outfit==='work'?PPL.WORK[i%4]:q.top}
    pants={q.outfit==='suit'||q.outfit==='scrubs'||q.outfit==='work'?undefined:q.pants} skin={q.skin} hair={q.age==='old'?PPL.HAIR[6]:q.hair} build={q.build} glasses={q.glasses} skirt={q.skirt?PPL.CLOTH[(i*5)%PPL.CLOTH.length]:undefined}
    hat={kind==='site'?'hardhat':kind==='hospital'&&q.outfit==='scrubs'?'surgical':undefined} vest={kind==='site'&&i%2===0} stethoscope={kind==='hospital'&&q.outfit==='labcoat'} lanyard={kind==='office'&&i%3===0}
    pose={q.pose} t={t+q.ph} walk={0}/>)}</group>;};

// 買い物カート（Cart2）：人の pushCart と組む。原点は持ち手の真下の床、前は +z。大きさは人と同じ単位（s=PERSON_S で実寸）
// 人の前 0.17*s に置き、向きを人と同じにすると、持ち手が両手の位置に来る
export const Cart2:React.FC<{at?:number[],rotY?:number,s?:number,color?:string}>=({at=[0,0,0],rotY=0,s=1,color='#b9bfc7'})=>{
  const m=<meshStandardMaterial color={color} roughness={0.35} metalness={0.5}/>;
  const bar=(a:number[],b:number[],r=0.004)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);const L=A.distanceTo(B);const mid=A.clone().add(B).multiplyScalar(0.5);
    const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());return <mesh position={mid} quaternion={q} {...SK}><cylinderGeometry args={[r,r,L,8]}/>{m}</mesh>;};
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.2} d={0.3} at={[0,0,0.14]} h={0.3} o={0.28}/>
    {/* 持ち手 */}
    <mesh position={[0,0.33,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.007,0.007,0.17,10]}/><M c="#c4373d" r={0.5}/></mesh>
    {[-1,1].map(q=><group key={q}>{bar([q*0.075,0.33,0],[q*0.08,0.3,0.03])}{bar([q*0.08,0.3,0.03],[q*0.08,0.02,0.04])}{bar([q*0.08,0.06,0.04],[q*0.07,0.06,0.25])}</group>)}
    {/* かご：底と4面の網（細い棒） */}
    <RBox w={0.17} h={0.008} d={0.22} r={0.003} at={[0,0.16,0.145]} color={color} shadow={false} sink/>
    {[0,1,2,3,4].map(i=><group key={'w'+i}>{bar([-0.09,0.16,0.035+i*0.05],[-0.1,0.3,0.035+i*0.05],0.003)}{bar([0.09,0.16,0.035+i*0.05],[0.1,0.3,0.035+i*0.05],0.003)}</group>)}
    {[0.2,0.25,0.3].map(y=><group key={'h'+y}>{bar([-0.1,y,0.03],[-0.1,y,0.26],0.003)}{bar([0.1,y,0.03],[0.1,y,0.26],0.003)}{bar([-0.1,y,0.26],[0.1,y,0.26],0.003)}{bar([-0.1,y,0.03],[0.1,y,0.03],0.003)}</group>)}
    {[0,1,2,3].map(i=><mesh key={'c'+i} position={[(i%2?1:-1)*0.07,0.018,i<2?0.04:0.25]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.018,0.018,0.012,14]}/><M c="#2b2e34"/></mesh>)}
  </group>;};
