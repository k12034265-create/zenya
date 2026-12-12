// 人と町の部品キット（TownKit）
// 人のコマ・群衆／家・マンション・会社のビル・店・工場・病院・学校／車・トラック・バス・列車と線路／
// 道路・横断歩道・歩道・街灯・信号・ベンチ・柵／木・針葉樹・植え込み・山・雲
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。角は丸める（RBox）。模様は面から3mm手前。半透明なし。文字は3Dに書かない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Strut} from './InfraKit';

export const TOWN={
  ROAD:'#6b6f76',LINE:'#f4f1e8',WALK:'#d9d3c7',CURB:'#c4bdb0',GRASS:'#a9c98a',
  ROOF:['#c8644a','#5d7896','#8a6a55','#6f8b6a'],WALL:['#f3e7d6','#e9dcc6','#f6efe4','#dfe7ea'],
  GLASS:'#a9cbe0',FRAME:'#f7f5f0',DARK:'#3b3f4a',TRUNK:'#8a6243',LEAF:['#79b46a','#5f9b58','#8cc47a'],PINE:'#4f8a5a',
  CAR:['#d9584a','#4f86c6','#f2c14e','#ecebe6','#6aa07a'],TIRE:'#2b2e34',SKIN:['#f2d3b8','#e0b48f','#c98f6a','#8d5a3b'],
  HAIR:['#2b2420','#5a3a26','#a0703d','#d9d2c6'],CLOTH:['#e86a6a','#6fb3d2','#f2a65a','#7cc47f','#b79be0','#f3d36b','#3f6aa0','#e9e4da'],
};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat?:[number,number])=>{
  const k=key+(repeat?repeat.join('x'):'');if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  texCache[k]=t;return t;};
const rr=(g:CanvasRenderingContext2D,x:number,y:number,w:number,h:number,r:number)=>{g.beginPath();(g as any).roundRect(x,y,w,h,r);g.fill();};
// 窓の並び（ビルの面）。cols×rows、ところどころ明かりやカーテン
const winGrid=(key:string,cols:number,rows:number,wall:string,lit=0.15)=>canvasTex('wg'+key+cols+rows+wall,cols*64,rows*64,g=>{
  g.fillStyle=wall;g.fillRect(0,0,cols*64,rows*64);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=c*64+10,y=r*64+10;g.fillStyle='#ffffff';rr(g,x-3,y-3,50,50,4);
    const k=rnd(r*31+c*7+key.length);g.fillStyle=k<lit?'#f7e3a8':TOWN.GLASS;rr(g,x,y,44,44,3);
    g.fillStyle='rgba(255,255,255,0.45)';g.beginPath();g.moveTo(x+4,y+40);g.lineTo(x+16,y+4);g.lineTo(x+22,y+4);g.lineTo(x+10,y+40);g.fill();
    if(k>0.8){g.fillStyle='#e9e1d2';g.fillRect(x,y,16,44);}g.fillStyle='#ffffff';g.fillRect(x+21,y,2,44);}});
// 夜の窓明かり用：winGrid と同じ並びで、灯る窓だけ黄色・ほかは黒（emissiveMap に使う）
const winMask=(key:string,cols:number,rows:number,lit=0.15)=>canvasTex('wm'+key+cols+rows,cols*64,rows*64,g=>{
  g.fillStyle='#000';g.fillRect(0,0,cols*64,rows*64);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=c*64+10,y=r*64+10;const k=rnd(r*31+c*7+key.length);if(k<lit){g.fillStyle='#ffd88a';rr(g,x,y,44,44,3);}}});
const awningTex=(c:string)=>canvasTex('aw'+c,256,64,g=>{for(let i=0;i<8;i++){g.fillStyle=i%2?'#fbf7ef':c;g.fillRect(i*32,0,32,64);}});
const roadTex=(rep:number)=>canvasTex('road',128,512,g=>{g.fillStyle=TOWN.ROAD;g.fillRect(0,0,128,512);
  for(let i=0;i<200;i++){g.fillStyle=`rgba(255,255,255,${0.03+rnd(i)*0.04})`;g.fillRect(rnd(i*3)*128,rnd(i*5)*512,2,2);}
  g.fillStyle=TOWN.LINE;g.fillRect(60,0,8,256);},[1,rep]);

// =====================================================================
// 1) 人のコマ（顔なしの丸い人形。ロボットではない）と群衆
// =====================================================================
// 顔：頭の前（+z）の面に小さな部品をのせる。個性として混ぜて使う（2026-12-06 KOH。顔なし・ほっぺ・点の目だけの顔は使わない）
// none＝顔なし（使わない。後ろ姿の影絵だけ） / smile＝目と口 / happy＝目を閉じた笑顔 / open＝口をあけて笑う / flat＝まじめ（横一文字の口） / wink＝ウインク
export type FaceKind='none'|'smile'|'happy'|'open'|'flat'|'wink'|'angry'|'sad'|'cry'|'surprised'|'laugh'|'smirk'|'sleepy'|'blush';
export const FACES:FaceKind[]=['smile','happy','open','flat','wink'];
const FM:React.FC<{a:number,b:number,H:number,children:any}>=({a,b,H,children})=><group rotation={new THREE.Euler(-b,a,0,'YXZ')}><group position={[0,0,H]}>{children}</group></group>;
export const Face:React.FC<{kind:FaceKind,H:number}>=({kind,H})=>{
  if(kind==='none')return null;
  const SK={userData:{allowSink:true}};const ink='#2a2420';const ex=0.36,ey=-0.01;
  const mat=<meshStandardMaterial color={ink} roughness={0.5}/>;
  const arc=(q:number,up:boolean,y:number,w:number)=><FM key={'a'+q+y} a={q*ex} b={y} H={H}><mesh rotation={[0,0,up?Math.PI*0.2:Math.PI*1.2]} {...SK}><torusGeometry args={[H*w,H*0.035,6,16,Math.PI*0.6]}/>{mat}</mesh></FM>;
  const dot=(q:number)=><FM key={'e'+q} a={q*ex} b={ey} H={H}><mesh scale={[1,1,0.45]} {...SK}><sphereGeometry args={[H*0.13,14,10]}/><meshStandardMaterial color={ink} roughness={0.35}/></mesh></FM>;
  const out:any[]=[];
  const brow=(q:number,tilt:number,y:number,a=0)=><FM key={'b'+q+y} a={q*ex+a} b={y} H={H}><mesh rotation={[0,0,Math.PI/2+q*tilt]} {...SK}><capsuleGeometry args={[H*0.03,H*0.2,4,8]}/>{mat}</mesh></FM>;
  const bigDot=(q:number)=><FM key={'g'+q} a={q*ex} b={ey} H={H}><mesh scale={[1,1.15,0.45]} {...SK}><sphereGeometry args={[H*0.17,14,10]}/><meshStandardMaterial color={ink} roughness={0.35}/></mesh></FM>;
  const lineEye=(q:number)=><FM key={'l'+q} a={q*ex} b={ey-0.02} H={H}><mesh rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[H*0.03,H*0.17,4,8]}/>{mat}</mesh></FM>;
  const blobMouth=(w:number,y:number,col='#a83c3a')=><FM key={'m'+y} a={0} b={y} H={H}><mesh scale={[1,1.05,0.4]} {...SK}><sphereGeometry args={[H*w,16,12]}/><meshStandardMaterial color={col} roughness={0.6}/></mesh></FM>;
  const tear=(q:number)=><FM key={'t'+q} a={q*ex*1.08} b={-0.2} H={H}><mesh scale={[1,2.2,0.5]} {...SK}><sphereGeometry args={[H*0.06,10,8]}/><meshStandardMaterial color="#6ec3f4" roughness={0.2}/></mesh></FM>;
  const cheek=(q:number)=><FM key={'c'+q} a={q*0.62} b={-0.14} H={H}><mesh scale={[1.5,1,0.3]} {...SK}><sphereGeometry args={[H*0.11,12,8]}/><meshStandardMaterial color="#f08a8a" roughness={0.8}/></mesh></FM>;
  if(kind==='angry')return <>{[dot(-1),dot(1),brow(-1,0.5,0.2),brow(1,0.5,0.2),arc(0,true,-0.36,0.14)]}</>;
  if(kind==='sad')return <>{[dot(-1),dot(1),brow(-1,-0.45,0.2),brow(1,-0.45,0.2),arc(0,true,-0.36,0.12)]}</>;
  if(kind==='cry')return <>{[lineEye(-1),lineEye(1),brow(-1,-0.45,0.2),brow(1,-0.45,0.2),arc(0,true,-0.36,0.13),tear(-1),tear(1)]}</>;
  if(kind==='surprised')return <>{[bigDot(-1),bigDot(1),brow(-1,0,0.3),brow(1,0,0.3),blobMouth(0.09,-0.3,'#4a2a28')]}</>;
  if(kind==='laugh')return <>{[arc(-1,true,ey-0.05,0.13),arc(1,true,ey-0.05,0.13),<FM key="lm" a={0} b={-0.3} H={H}><mesh rotation={[0,0,Math.PI]} scale={[1,1,0.4]} {...SK}><sphereGeometry args={[H*0.3,18,8,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#a83c3a" roughness={0.6}/></mesh></FM>]}</>;
  if(kind==='smirk')return <>{[dot(-1),dot(1),brow(1,0.15,0.34),brow(-1,0,0.26),arc(0.5,false,-0.3,0.14)]}</>;
  if(kind==='sleepy')return <>{[lineEye(-1),lineEye(1),blobMouth(0.06,-0.3,'#7a3a38')]}</>;
  if(kind==='blush')return <>{[arc(-1,true,ey-0.05,0.13),arc(1,true,ey-0.05,0.13),arc(0,false,-0.3,0.14),cheek(-1),cheek(1)]}</>;
  if(kind==='happy')out.push(arc(-1,true,ey-0.05,0.13),arc(1,true,ey-0.05,0.13));
  else if(kind==='wink')out.push(dot(-1),arc(1,true,ey-0.05,0.13));
  else out.push(dot(-1),dot(1));
  if(kind==='smile'||kind==='happy'||kind==='wink')out.push(arc(0,false,-0.3,0.18));
  if(kind==='open')out.push(<FM key="m" a={0} b={-0.3} H={H}><mesh rotation={[0,0,Math.PI]} scale={[1,0.9,0.4]} {...SK}><sphereGeometry args={[H*0.21,16,8,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#a83c3a" roughness={0.6}/></mesh></FM>);
  if(kind==='flat')out.push(<FM key="m" a={0} b={-0.3} H={H}><mesh rotation={[0,0,Math.PI/2]} {...SK}><capsuleGeometry args={[H*0.035,H*0.24,4,8]}/>{mat}</mesh></FM>);
  return <>{out}</>;};
// 髪型：short＝今までの短い髪 / bob＝あごまでのボブ / long＝肩の下までのロング / pony＝ポニーテール / bun＝おだんご。頭の中心を原点に置く
export type HairStyle='short'|'bob'|'long'|'pony'|'bun'|'twin'|'bald';
export const Hair:React.FC<{style:HairStyle,H:number,color:string}>=({style,H,color})=>{
  const SK={userData:{allowSink:true}};const m=<meshStandardMaterial color={color} roughness={0.85} side={THREE.DoubleSide}/>;
  const FRONT=0.95; // 顔の前を空ける角度（片側）
  return <group>
    {style==='bald'?<mesh position={[0,0,-0.002]} {...SK}><sphereGeometry args={[H*1.05,24,10,Math.PI/2+FRONT+0.35,Math.PI*2-FRONT*2-0.7,Math.PI*0.36,Math.PI*0.2]}/>{m}</mesh>
    :<mesh position={[0,0.008,-0.006]} rotation={[-0.25,0,0]} {...SK}><sphereGeometry args={[H*1.06,24,14,0,Math.PI*2,0,Math.PI*0.52]}/>{m}</mesh>}
    {style==='twin'&&[-1,1].map(q=><group key={q} position={[q*H*0.92,H*0.15,-H*0.25]} rotation={[0,0,q*0.35]}>
      <mesh {...SK}><sphereGeometry args={[H*0.2,12,10]}/>{m}</mesh>
      <mesh position={[q*H*0.12,-H*0.5,0]} rotation={[0,0,q*0.25]} {...SK}><capsuleGeometry args={[H*0.2,H*0.6,6,12]}/>{m}</mesh></group>)}
    {(style==='bob'||style==='long')&&<mesh position={[0,0,-0.004]} {...SK}><sphereGeometry args={[H*1.1,24,16,Math.PI/2+FRONT,Math.PI*2-FRONT*2,Math.PI*0.3,style==='bob'?Math.PI*0.42:Math.PI*0.5]}/>{m}</mesh>}
    {style==='long'&&<mesh position={[0,-H*1.0,-0.004]} {...SK}><cylinderGeometry args={[H*1.1,H*1.18,H*2.0,24,1,true,FRONT,Math.PI*2-FRONT*2]}/>{m}</mesh>}
    {style==='long'&&<mesh position={[0,-H*2.0,-0.004]} rotation={[Math.PI/2,0,0]} {...SK}><ringGeometry args={[H*1.0,H*1.18,24,1,Math.PI/2+FRONT,Math.PI*2-FRONT*2]}/>{m}</mesh>}
    {style==='pony'&&<group position={[0,H*0.35,-H*0.95]} rotation={[-0.5,0,0]}>
      <mesh {...SK}><sphereGeometry args={[H*0.22,14,10]}/>{m}</mesh>
      <mesh position={[0,-H*0.75,-H*0.2]} rotation={[0.3,0,0]} {...SK}><capsuleGeometry args={[H*0.26,H*1.1,6,12]}/>{m}</mesh></group>}
    {style==='bun'&&<mesh position={[0,H*1.0,-H*0.35]} {...SK}><sphereGeometry args={[H*0.42,16,12]}/>{m}</mesh>}
  </group>;};
// めがね：目のまわりの丸い枠2つと、つなぐ棒
export const Glasses:React.FC<{H:number,color?:string}>=({H,color='#3a3f48'})=><group>
  {[-1,1].map(q=><FM key={q} a={q*0.36} b={-0.01} H={H*1.02}><mesh {...{userData:{allowSink:true}}}><torusGeometry args={[H*0.21,H*0.03,8,24]}/><meshStandardMaterial color={color} roughness={0.4} metalness={0.4}/></mesh></FM>)}
  <FM a={0} b={-0.01} H={H*1.03}><mesh rotation={[0,0,Math.PI/2]} {...{userData:{allowSink:true}}}><capsuleGeometry args={[H*0.025,H*0.12,4,6]}/><meshStandardMaterial color={color} roughness={0.4} metalness={0.4}/></mesh></FM>
</group>;
// 動作(pose)：両腕と頭の向きの組。腕は [肩の前後, 肩の外向き, ひじの曲げ, ひじの外向き]（0で下ろす）。t は経過秒で、拍手・タイプなどの繰り返しに使う
export type PoseName='none'|'phone'|'phoneCall'|'point'|'clap'|'armsCrossed'|'think'|'shrug'|'hips'|'salute'|'facepalm'|'coverFace'|'stop'|'readBook'|'carryBox'|'sip'|'bow'|'typing'|'fistUp'|'tablet'|'handshake'|'headShake'|'nodYes';
type Arm=[number,number,number,number];
type PoseDef={L:Arm;R:Arm;nod?:number;turn?:number;tilt?:number;hold?:'phone'|'book'|'box'|'cup'|'tablet';lean?:number};
export const POSES:Record<Exclude<PoseName,'none'>,PoseDef>={
  phone:{L:[-0.95,-0.05,-1.6,-0.55],R:[-0.95,-0.05,-1.6,-0.55],nod:0.38,hold:'phone'},
  phoneCall:{L:[0,0,0,0],R:[0,2.3,0,1.2],tilt:0.1},
  point:{L:[0,0,0,0],R:[-1.45,0.15,0,0],turn:-0.15},
  clap:{L:[-0.85,-0.1,-1.3,-0.9],R:[-0.85,-0.1,-1.3,-0.9]},
  armsCrossed:{L:[-0.5,-0.35,-2.1,-1.3],R:[-0.55,-0.35,-2.1,-1.3],tilt:0.05},
  think:{L:[-0.45,-0.35,-1.9,-0.9],R:[-0.9,0.0,-2.4,-0.3],tilt:0.15,nod:0.1},
  shrug:{L:[-0.25,0.65,-1.3,0.3],R:[-0.25,0.65,-1.3,0.3],tilt:0.14},
  hips:{L:[0.15,0.75,-1.1,-0.9],R:[0.15,0.75,-1.1,-0.9],nod:-0.08},
  salute:{L:[0,0,0,0],R:[-0.3,1.0,-2.5,0.0],nod:-0.05},
  facepalm:{L:[0,0,0,0],R:[-0.9,0,-2.6,0],nod:0.3,tilt:-0.1},
  coverFace:{L:[-0.85,0.0,-2.6,-0.5],R:[-0.85,0.0,-2.6,-0.5],nod:0.35},
  stop:{L:[0,0,0,0],R:[-1.5,0.1,-0.2,0],turn:0.05},
  readBook:{L:[-0.8,-0.05,-1.5,-0.5],R:[-0.8,-0.05,-1.5,-0.5],nod:0.4,hold:'book'},
  carryBox:{L:[-1.0,-0.1,-0.9,-0.1],R:[-1.0,-0.1,-0.9,-0.1],hold:'box',lean:-0.12},
  sip:{L:[0,0,0,0],R:[-1.7,-0.3,-1.0,-0.3],hold:'cup',nod:-0.1},
  bow:{L:[0,0,0,0],R:[0,0,0,0],lean:1.0,nod:0.2},
  typing:{L:[-0.85,-0.05,-1.0,-0.2],R:[-0.85,-0.05,-1.0,-0.2],nod:0.3},
  fistUp:{L:[0,0,0,0],R:[-0.2,2.7,-0.1,0],tilt:0.05},
  tablet:{L:[-0.95,-0.05,-1.5,-0.5],R:[-0.95,-0.05,-1.5,-0.5],nod:0.33,hold:'tablet'},
  handshake:{L:[0,0,0,0],R:[-0.9,0.0,-0.9,0.0]},
  headShake:{L:[0,0,0,0],R:[0,0,0,0]},
  nodYes:{L:[0,0,0,0],R:[0,0,0,0]},
};
export const PERSON_H=0.62;
// walk：歩く位相（0で止まる）。wave：片手を上げる 0〜1。bend：前にかがんで物を拾う 0〜1（腰を曲げ、腕が下へ）。cheer：両手を上げる 0〜1
// kid＝子供（頭が大きめ・脚が短い）。old＝老人（少し前かがみ。glasses・cane は老人でなくても付けられる）
export const Person:React.FC<{at?:number[],rotY?:number,s?:number,cloth?:string,pants?:string,skin?:string,hair?:string,walk?:number,wave?:number,bend?:number,cheer?:number,kid?:boolean,old?:boolean,glasses?:boolean,cane?:boolean,bag?:boolean,face?:FaceKind,hairStyle?:HairStyle,skirt?:string,pose?:PoseName,t?:number,blend?:number}>=({at=[0,0,0],rotY=0,s=1,cloth=TOWN.CLOTH[1],pants='#3b4252',skin=TOWN.SKIN[0],hair,walk=0,wave=0,bend=0,cheer=0,kid=false,old=false,glasses,cane,bag=false,face='smile',hairStyle,skirt,pose='none',t=0,blend=1})=>{
  const kL=kid?0.6:1,kB=kid?0.68:1,kH=kid?0.86:1,k=kid?0.72:1;
  const hc=hair??(old?TOWN.HAIR[3]:TOWN.HAIR[0]);const hs=hairStyle??'short';const gl=glasses??old;const cn=cane??old;
  const sw=Math.sin(walk)*(old?0.25:0.45);const LEG=0.24*kL,BODY=0.22*kB,HEAD=0.085*kH;
  const PD=pose!=='none'?POSES[pose]:undefined;
  const osc=pose==='clap'?Math.max(0,Math.sin(t*14))*0.25:pose==='typing'?Math.sin(t*22)*0.07:pose==='handshake'?Math.sin(t*10)*0.22:0;
  const stoop=(old?0.12:0)+bend*1.05+(PD?.lean??0)*(pose==='bow'?(0.5-0.5*Math.cos(Math.min(1,t/1.2)*Math.PI*2)):1);
  const hn=((PD?.nod??0)*blend)+(pose==='nodYes'?Math.sin(t*8)*0.22+0.1:0);const ht=((PD?.turn??0)*blend)+(pose==='headShake'?Math.sin(t*9)*0.5:0);const hl=(PD?.tilt??0)*blend;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.22*k} d={0.18*k} at={[0,0,0]} h={0.5} round o={0.34}/>
    {/* 脚と靴：腰を軸に前後に振る */}
    {[-1,1].map(q=><group key={q} position={[q*0.042*kB,LEG,0]} rotation={[q*sw,0,0]}>
      <mesh position={[0,-LEG/2+0.015,0]} userData={{allowSink:true}}><capsuleGeometry args={[0.03*kB,Math.max(0.01,LEG-0.07*kB),6,12]}/><meshStandardMaterial color={pants} roughness={0.8}/></mesh>
      <RBox w={0.06*kB} h={0.035*kB} d={0.1*kB} r={0.015*kB} at={[0,-LEG,0.015]} color="#2b2e34" shadow={false} sink/>
    </group>)}
    {skirt&&<mesh position={[0,LEG-0.03*kB,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.068*kB,0.105*kB,0.11*kB,24]}/><meshStandardMaterial color={skirt} roughness={0.75}/></mesh>}
    {/* 上半身：腰を軸に前かがみ（老人） */}
    <group position={[0,LEG,0]} rotation={[stoop,0,0]}>
      <mesh position={[0,BODY/2,0]} userData={{allowSink:true}}><capsuleGeometry args={[0.07*kB,BODY-0.08*kB,8,16]}/><meshStandardMaterial color={cloth} roughness={0.75}/></mesh>
      {[-1,1].map(q=>{const up=q>0?wave*2.6:0;const ch=cheer*2.7;const cq=cn&&q>0?0.35:0;const rb=-bend*0.9;
        const A=(PD?(q<0?PD.L:PD.R):[0,0,0,0]).map(v=>v*blend) as number[];const o=pose==='handshake'&&q<0?0:osc*(q>0||pose==='clap'?1:-1);
        return <group key={q} position={[q*0.088*kB,BODY-0.02,0]} rotation={[-q*sw*0.8-cq+rb+A[0]+(pose==='typing'?o*0.5:0),0,q*(0.12+up+ch+A[1])]}>
        <mesh position={[0,-0.045*kB,0]} userData={{allowSink:true}}><capsuleGeometry args={[0.024*kB,0.05*kB,6,10]}/><meshStandardMaterial color={cloth} roughness={0.75}/></mesh>
        <group position={[0,-0.09*kB,0]} rotation={[A[2]+(pose==='typing'?o:0)+(pose==='handshake'?o:0),0,q*A[3]+(pose==='clap'?-q*osc:0)]}>
          <mesh position={[0,-0.04*kB,0]} userData={{allowSink:true}}><capsuleGeometry args={[0.022*kB,0.04*kB,6,10]}/><meshStandardMaterial color={skin} roughness={0.7}/></mesh>
          <mesh position={[0,-0.085*kB,0]} userData={{allowSink:true}}><sphereGeometry args={[0.026*kB,12,10]}/><meshStandardMaterial color={skin} roughness={0.7}/></mesh>
          
          {pose==='sip'&&q>0&&blend>0.2&&<group position={[0,-0.085,0.0]} rotation={[2.7,0,0]} scale={Math.min(1,blend*1.5)}><mesh position={[0,0.0,0.0]} userData={{allowSink:true}}><cylinderGeometry args={[0.034,0.027,0.075,20]}/><meshStandardMaterial color="#f2efe8" roughness={0.5}/></mesh><mesh position={[0,0.0375,0]} rotation={[-Math.PI/2,0,0]} userData={{allowSink:true}}><circleGeometry args={[0.03,20]}/><meshStandardMaterial color="#4a2e1c" roughness={0.3}/></mesh><mesh position={[0.04,0,0]} userData={{allowSink:true}}><torusGeometry args={[0.02,0.005,8,16]}/><meshStandardMaterial color="#f2efe8" roughness={0.5}/></mesh></group>}
        </group>
      </group>;})}
      {PD?.hold==='phone'&&blend>0.7&&<group position={[0,0.195*kB,0.125*kB]} rotation={[-1.15,0,0]} ><RBox w={0.065} h={0.012} d={0.115} r={0.008} at={[0,0,0]} color="#d8573f" shadow={false} sink/><mesh position={[-0.017,0.0128,-0.037]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.009,14]}/><meshStandardMaterial color="#222" roughness={0.3}/></mesh></group>}
      {PD?.hold==='tablet'&&blend>0.7&&<group position={[0,0.215*kB,0.13*kB]} rotation={[-1.05,0,0]} ><RBox w={0.19} h={0.01} d={0.13} r={0.008} at={[0,0,0]} color="#c9ced6" shadow={false} sink/><mesh position={[0,0.0105,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.011,16]}/><meshStandardMaterial color="#9aa1ac" roughness={0.4}/></mesh><mesh position={[-0.085,0.0105,-0.05]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.005,12]}/><meshStandardMaterial color="#222"/></mesh></group>}
      {PD?.hold==='book'&&blend>0.7&&<group position={[0,0.2*kB,0.125*kB]} rotation={[-1.0,0,0]} >{[-1,1].map(q=><group key={q} rotation={[0,0,q*0.4]}><RBox w={0.058} h={0.01} d={0.135} r={0.003} at={[q*0.029,-0.005,0]} color="#b8432f" shadow={false} sink/><mesh position={[q*0.029,0.0075,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.052,0.125]}/><meshStandardMaterial color="#f4efe0" roughness={0.85}/></mesh>{[0,1,2,3,4].map(r=><mesh key={r} position={[q*0.029,0.0078,-0.045+r*0.022]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.036,0.002]}/><meshStandardMaterial color="#a9a496" roughness={0.9}/></mesh>)}</group>)}</group>}
      {PD?.hold==='box'&&<group position={[0,0.17*kB,0.15*kB]}><RBox w={0.15} h={0.12} d={0.12} r={0.006} at={[0,-0.06,0]} color="#d2a469" shadow={false} sink/></group>}
      <mesh position={[0,BODY+0.02,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.025*kB,0.028*kB,0.04*kB,10]}/><meshStandardMaterial color={skin}/></mesh>
      <group position={[0,BODY+0.03+HEAD,0]} rotation={[-stoop+hn,ht,hl]}>
        <mesh userData={{allowSink:true}}><sphereGeometry args={[HEAD,24,18]}/><meshStandardMaterial color={skin} roughness={0.7}/><Face kind={face} H={HEAD}/></mesh>
        <Hair style={hs} H={HEAD} color={hc}/>
        {pose==='phoneCall'&&blend>0.8&&<group position={[HEAD*1.0+0.008,-0.012,0.0]}><RBox w={0.014} h={0.11} d={0.05} r={0.006} at={[0,-0.055,-0.025]} color="#2f6fb0" shadow={false} sink/></group>}
        {gl&&<Glasses H={HEAD}/>}
      </group>
      {bag&&<RBox w={0.1*kB} h={0.12*kB} d={0.04*kB} r={0.012} at={[-0.12*kB,0.02,0]} color="#8a5a35" shadow={false} sink/>}
    </group>
    {cn&&<group><Strut a={[0.112*kB,0.0,0.12]} b={[0.108*kB,LEG+0.045,0.065]} r={0.008} color="#7a5232"/>
      <Strut a={[0.108*kB,LEG+0.045,0.065]} b={[0.108*kB,LEG+0.05,0.11]} r={0.009} color="#7a5232"/></group>}
  </group>;};
// 群衆：n 人を列と行に（少しずつずらす）。色・肌・髪はばらばら。walk に時間を入れると足踏み
export const Crowd:React.FC<{n?:number,cols?:number,gap?:number,at?:number[],rotY?:number,t?:number,seed?:number,s?:number}>=({n=12,cols=4,gap=0.32,at=[0,0,0],rotY=0,t=0,seed=0,s=1})=>{
  const P=useMemo(()=>Array.from({length:n},(_,i)=>{const r=Math.floor(i/cols),c=i%cols;return {x:(c-(cols-1)/2)*gap+(rnd(seed+i)-0.5)*gap*0.35+(r%2)*gap*0.3,z:-r*gap*0.9+(rnd(seed*3+i)-0.5)*gap*0.3,
    cloth:TOWN.CLOTH[Math.floor(rnd(seed*7+i)*TOWN.CLOTH.length)],skin:TOWN.SKIN[Math.floor(rnd(seed*11+i)*TOWN.SKIN.length)],hair:TOWN.HAIR[Math.floor(rnd(seed*13+i)*TOWN.HAIR.length)],ph:rnd(seed*17+i)*6,rot:(rnd(seed*19+i)-0.5)*0.5,kid:rnd(seed*23+i)>0.85,old:rnd(seed*23+i)<0.12,face:FACES[Math.floor(rnd(seed*29+i)*FACES.length)],fem:rnd(seed*31+i)>0.5,hs:(['bob','long','pony','bun'] as HairStyle[])[Math.floor(rnd(seed*37+i)*4)],sk:rnd(seed*41+i)>0.4};}),[n,cols,gap,seed]);
  return <group position={at as any} rotation={[0,rotY,0]}>{P.map((p,i)=><Person key={i} at={[p.x,0,p.z]} rotY={p.rot} cloth={p.cloth} skin={p.skin} hair={p.old?TOWN.HAIR[3]:p.hair} walk={t?Math.sin(t*3+p.ph)*0.6:0} kid={p.kid} old={p.old} s={s} face={p.face} hairStyle={p.fem?p.hs:'short'} skirt={p.fem&&p.sk?TOWN.CLOTH[(Math.floor(rnd(seed*43+i)*TOWN.CLOTH.length))]:undefined} pants={p.fem&&p.sk?p.skin:undefined}/>)}</group>;};

// =====================================================================
// 2) 建物
// =====================================================================
// 家：壁・切妻屋根（軒が出る）・煙突・窓（枠）・扉・玄関の段
// glow 0〜1：夜に窓が灯る（窓の明るさ）
export const House:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,h?:number,roof?:string,wall?:string,s?:number,glow?:number}>=({at=[0,0,0],rotY=0,w=1.4,d=1.1,h=0.9,roof=TOWN.ROOF[0],wall=TOWN.WALL[0],s=1,glow=0})=>{
  const RH=0.55,E=0.1;
  const roofG=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-(d/2+E),0);sh.lineTo(0,RH);sh.lineTo(d/2+E,0);sh.lineTo(d/2+E-0.06,0);sh.lineTo(0,RH-0.07);sh.lineTo(-(d/2+E-0.06),0);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:w+E*2,bevelEnabled:true,bevelSize:0.012,bevelThickness:0.012,bevelSegments:2});g.translate(0,0,-(w+E*2)/2);return g;},[w,d]);
  const gable=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-d/2,0);sh.lineTo(0,RH-0.06);sh.lineTo(d/2,0);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:false});g.translate(0,0,-w/2);return g;},[w,d]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={w*1.12} d={d*1.15} at={[0,0,0]} h={h} o={0.3}/>
    <RBox w={w+0.06} h={0.08} d={d+0.06} r={0.02} at={[0,0,0]} color="#cfc6b8" shadow={false}/>
    <RBox w={w} h={h} d={d} r={0.03} at={[0,0.08,0]} color={wall} shadow={false}/>
    <mesh geometry={gable} position={[0,0.08+h,0]} rotation={[0,Math.PI/2,0]} userData={{allowSink:true}}><meshStandardMaterial color={wall} roughness={0.9}/></mesh>
    <mesh geometry={roofG} position={[0,0.08+h-0.02,0]} rotation={[0,Math.PI/2,0]} userData={{allowSink:true}}><meshStandardMaterial color={roof} roughness={0.75}/></mesh>
    {/* 煙突（屋根に刺さる） */}
    <RBox w={0.14} h={0.4} d={0.14} r={0.02} at={[w*0.25,0.08+h+0.1,-d*0.18]} color="#b9826a" shadow={false} sink/>
    {/* 前面の窓2つと扉（面から3mm、枠は少し出る） */}
    {[-1,1].map(q=><group key={q} position={[q*w*0.28,0.08+h*0.55,d/2]}>
      <RBox w={0.3} h={0.3} d={0.03} r={0.01} at={[0,-0.15,0.012]} color={TOWN.FRAME} shadow={false}/>
      <mesh position={[0,0,0.031]}><planeGeometry args={[0.24,0.24]}/>{glow>0?<meshStandardMaterial color="#ffe0a0" emissive="#ffc870" emissiveIntensity={1.6*glow} roughness={0.6}/>:<meshStandardMaterial map={winGrid('h',1,1,TOWN.FRAME)} roughness={0.4}/>}</mesh>
      <RBox w={0.36} h={0.03} d={0.07} r={0.008} at={[0,-0.18,0.03]} color={TOWN.FRAME} shadow={false}/>
    </group>)}
    <RBox w={0.28} h={0.5} d={0.03} r={0.012} at={[0,0.08,d/2+0.012]} color="#8a5a35" shadow={false}/>
    <mesh position={[0.08,0.08+0.25,d/2+0.033]}><sphereGeometry args={[0.014,10,8]}/><meshStandardMaterial color="#d8b85a" metalness={0.4} roughness={0.3}/></mesh>
    <RBox w={0.42} h={0.05} d={0.18} r={0.01} at={[0,0.03,d/2+0.08]} color="#cfc6b8" shadow={false} sink/>
  </group>;};
// ビル（マンション・会社）：窓の並びの模様を4面に、屋上のへり、入口のひさし
// glow 0〜1：夜に lit の割合の窓が灯る
export const Building:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,h?:number,floors?:number,wall?:string,lit?:number,entrance?:boolean,glow?:number}>=({at=[0,0,0],rotY=0,w=1.6,d=1.2,h=3.2,floors=8,wall=TOWN.WALL[3],lit=0.15,entrance=true,glow=0})=>{
  const cols=Math.max(2,Math.round(w/0.32)),cd=Math.max(2,Math.round(d/0.32));const G=0.3; // 1階の高さ
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.1} d={d*1.1} at={[0,0,0]} h={h*0.6} o={0.3}/>
    <RBox w={w} h={h} d={d} r={0.03} at={[0,0,0]} color={wall} shadow={false}/>
    {/* 窓の模様：1階より上、4面（面から3mm） */}
    {[0,1,2,3].map(k=>{const a=k*Math.PI/2;const side=k%2===0;const L=side?w:d;const off=(side?d:w)/2+0.003;
      return <mesh key={k} position={[Math.sin(a)*off,G+(h-G-0.12)/2,Math.cos(a)*off]} rotation={[0,a,0]}><planeGeometry args={[L-0.12,h-G-0.18]}/><meshStandardMaterial map={winGrid('b'+k+lit,side?cols:cd,floors,wall,lit)} roughness={0.5} emissiveMap={glow>0?winMask('b'+k+lit,side?cols:cd,floors,lit):null} emissive={glow>0?'#ffffff':'#000000'} emissiveIntensity={1.3*glow}/></mesh>;})}
    {/* 屋上のへり */}
    {[[0,d/2],[0,-d/2]].map(([x,z],i)=><RBox key={'p'+i} w={w} h={0.08} d={0.05} r={0.01} at={[x,h,z-(z>0?0.025:-0.025)]} color="#cfd4d9" shadow={false} sink/>)}
    {[[-w/2,0],[w/2,0]].map(([x,z],i)=><RBox key={'q'+i} w={0.05} h={0.08} d={d-0.1} r={0.01} at={[x-(x>0?0.025:-0.025),h,z]} color="#cfd4d9" shadow={false} sink/>)}
    {/* 入口：ガラスの扉（不透明の青）とひさし */}
    {entrance&&<group position={[0,0,d/2]}>
      <mesh position={[0,0.13,0.003]}><planeGeometry args={[0.36,0.24]}/><meshStandardMaterial color={TOWN.GLASS} roughness={0.2}/></mesh>
      <mesh position={[0,0.13,0.006]}><planeGeometry args={[0.012,0.24]}/><meshStandardMaterial color="#ffffff"/></mesh>
      <RBox w={0.56} h={0.03} d={0.22} r={0.01} at={[0,0.27,0.1]} color="#cfd4d9" shadow={false} sink/>
    </group>}
  </group>;};
// 店：低い建物＋しま模様のひさし＋大きなガラス窓＋看板の板（文字なし）
// glow 0〜1：夜に大きな窓が灯る
export const Shop:React.FC<{at?:number[],rotY?:number,color?:string,w?:number,glow?:number}>=({at=[0,0,0],rotY=0,color='#d9584a',w=1.4,glow=0})=>{
  const d=1.0,h=0.9;
  const aw=useMemo(()=>{const g=new THREE.PlaneGeometry(w+0.1,0.32,1,1);return g;},[w]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.12} d={d*1.15} at={[0,0,0]} h={h} o={0.3}/>
    <RBox w={w} h={h} d={d} r={0.03} at={[0,0,0]} color={TOWN.WALL[1]} shadow={false}/>
    <RBox w={w+0.04} h={0.08} d={d+0.04} r={0.02} at={[0,h,0]} color="#cfc6b8" shadow={false} sink/>
    {/* 大きな窓と入口（面から3mm） */}
    <mesh position={[-w*0.18,0.36,d/2+0.003]}><planeGeometry args={[w*0.5,0.44]}/><meshStandardMaterial color={glow>0?'#ffe6b0':TOWN.GLASS} emissive={glow>0?'#ffc070':'#000000'} emissiveIntensity={1.5*glow} roughness={0.2}/></mesh>
    <mesh position={[w*0.28,0.26,d/2+0.003]}><planeGeometry args={[0.26,0.5]}/><meshStandardMaterial color="#7a5a3f"/></mesh>
    {/* ひさし：前に傾いた板（壁から出る） */}
    <mesh geometry={aw} position={[0,0.7,d/2+0.13]} rotation={[-1.05,0,0]} userData={{allowSink:true}}><meshStandardMaterial map={awningTex(color)} side={THREE.DoubleSide} roughness={0.8}/></mesh>
    {/* 看板の板（文字は画面に重ねる） */}
    <RBox w={w*0.6} h={0.14} d={0.03} r={0.01} at={[0,h-0.18,d/2+0.012]} color="#fbf7ef" shadow={false}/>
  </group>;};
// 工場：のこぎり屋根・煙突（煙は不透明の玉）・シャッター
export const Factory:React.FC<{at?:number[],rotY?:number,t?:number,smoke?:boolean}>=({at=[0,0,0],rotY=0,t=0,smoke=true})=>{
  const w=2.4,d=1.4,h=0.9,n=4;
  const tooth=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(w/n,0);sh.lineTo(w/n,0.32);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false});g.translate(-w/n/2,0,-d/2);return g;},[]);
  const puffs=Array.from({length:4},(_,i)=>{const ph=((t*0.25+i/4)%1);return {y:h+1.3+ph*1.1,s:(0.1+ph*0.2)*(1-Math.max(0,ph-0.75)/0.25),x:ph*ph*0.7};});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.08} d={d*1.12} at={[0,0,0]} h={h} o={0.3}/>
    <RBox w={w} h={h} d={d} r={0.03} at={[0,0,0]} color="#d9d4ca" shadow={false}/>
    {Array.from({length:n},(_,i)=><group key={i} position={[-w/2+(i+0.5)*w/n,h,0]}>
      <mesh geometry={tooth} userData={{allowSink:true}}><meshStandardMaterial color="#9aa3ab" roughness={0.7}/></mesh>
      <mesh position={[w/n/2-0.004,0.16,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[d-0.1,0.24]}/><meshStandardMaterial color={TOWN.GLASS} roughness={0.2}/></mesh>
    </group>)}
    {/* シャッター（横の線の模様） */}
    <mesh position={[-w*0.25,0.3,d/2+0.003]}><planeGeometry args={[0.6,0.56]}/><meshStandardMaterial map={canvasTex('shutter',64,64,g=>{g.fillStyle='#b8bec6';g.fillRect(0,0,64,64);g.fillStyle='#9aa1aa';for(let i=0;i<10;i++)g.fillRect(0,i*6.4,64,1.6);})}/></mesh>
    {/* 煙突と煙 */}
    <mesh position={[w*0.36,h+0.6,-d*0.25]}><cylinderGeometry args={[0.08,0.1,1.2,20]}/><meshStandardMaterial color="#b9826a"/></mesh>
    <mesh position={[w*0.36,h+1.2,-d*0.25]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.08,0.015,8,24]}/><meshStandardMaterial color="#8a5a45"/></mesh>
    {smoke&&<group userData={{float:1}}>{puffs.map((p,i)=>p.s>0.02&&<mesh key={i} position={[w*0.36+p.x,p.y,-d*0.25]} scale={p.s} userData={{lintSkip:true}}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#e9e6df" roughness={1}/></mesh>)}</group>}
  </group>;};
// 病院・学校：中くらいのビル＋印（病院＝赤十字の板、学校＝時計の塔）
export const Hospital:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Building w={2.2} d={1.2} h={1.6} floors={4} wall="#f6f4ef" lit={0.05}/>
    <group position={[0,1.45,0.6+0.012]}>
      <RBox w={0.36} h={0.36} d={0.02} r={0.03} at={[0,-0.18,0]} color="#ffffff" shadow={false}/>
      <mesh position={[0,0,0.013]}><planeGeometry args={[0.24,0.07]}/><meshStandardMaterial color="#d9423b"/></mesh>
      <mesh position={[0,0,0.016]}><planeGeometry args={[0.07,0.24]}/><meshStandardMaterial color="#d9423b"/></mesh>
    </group>
  </group>;
export const School:React.FC<{at?:number[],rotY?:number,hour?:number}>=({at=[0,0,0],rotY=0,hour=8.5})=>{const ha=-(hour%12)/12*Math.PI*2,ma=-(hour%1)*Math.PI*2;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Building w={2.8} d={1.1} h={1.2} floors={3} wall="#f3e7d6" lit={0.05}/>
    <RBox w={0.6} h={0.7} d={0.6} r={0.03} at={[0,1.2,0]} color="#f3e7d6" shadow={false} sink/>
    <mesh position={[0,1.9+0.18,0]}><coneGeometry args={[0.46,0.36,4]}/><meshStandardMaterial color={TOWN.ROOF[1]} roughness={0.7}/></mesh>
    <group position={[0,1.55,0.303]}>
      <mesh><circleGeometry args={[0.2,32]}/><meshStandardMaterial color="#fbfaf6"/></mesh>
      <group position={[0,0,0.004]} rotation={[0,0,ha]}><mesh position={[0,0.045,0]}><planeGeometry args={[0.022,0.11]}/><meshStandardMaterial color="#2b2e34"/></mesh></group>
      <group position={[0,0,0.007]} rotation={[0,0,ma]}><mesh position={[0,0.07,0]}><planeGeometry args={[0.014,0.16]}/><meshStandardMaterial color="#2b2e34"/></mesh></group>
      <mesh position={[0,0,0.01]}><circleGeometry args={[0.014,16]}/><meshStandardMaterial color="#2b2e34"/></mesh>
    </group>
  </group>;};

// =====================================================================
// 3) 乗り物
// =====================================================================
const Wheel:React.FC<{p:number[],r?:number,spin?:number}>=({p,r=0.09,spin=0})=>
  <group position={p as any} rotation={[0,0,-spin]}>
    <mesh rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[r,r,0.07,24]}/><meshStandardMaterial color={TOWN.TIRE} roughness={0.8}/></mesh>
    {[-1,1].map(s=><mesh key={s} position={[0,0,s*0.036]} rotation={[Math.PI/2,0,0]} userData={{allowSink:true}}><cylinderGeometry args={[r*0.55,r*0.55,0.004,20]}/><meshStandardMaterial color="#cfd4d9" metalness={0.3} roughness={0.4}/></mesh>)}
  </group>;
// 車：角の丸い車体＋上の部屋（窓は不透明の青）＋ライト＋タイヤ。dist は走った距離（タイヤが回る）
export const Car:React.FC<{at?:number[],rotY?:number,color?:string,dist?:number,s?:number}>=({at=[0,0,0],rotY=0,color=TOWN.CAR[0],dist=0,s=1})=>{
  const L=0.9,W=0.42,R=0.09;const spin=dist/R;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={L*1.05} d={W*1.15} at={[0,0,0]} h={0.3} o={0.34}/>
    <RBox w={L} h={0.2} d={W} r={0.07} at={[0,R*0.75,0]} color={color} shadow={false}/>
    <RBox w={L*0.55} h={0.17} d={W*0.88} r={0.06} at={[-0.05,R*0.75+0.18,0]} color={color} shadow={false} sink/>
    {/* 窓：前・後ろ・横（面から3mm） */}
    {[-1,1].map(q=><mesh key={q} position={[-0.05,R*0.75+0.27,q*(W*0.44+0.003)]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[L*0.46,0.1]}/><meshStandardMaterial color="#5a7a94" roughness={0.2}/></mesh>)}
    <mesh position={[-0.05+L*0.275+0.003,R*0.75+0.27,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[W*0.76,0.1]}/><meshStandardMaterial color="#5a7a94" roughness={0.2}/></mesh>
    <mesh position={[-0.05-L*0.275-0.003,R*0.75+0.27,0]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[W*0.76,0.1]}/><meshStandardMaterial color="#5a7a94" roughness={0.2}/></mesh>
    {/* ライト */}
    {[-1,1].map(q=><mesh key={'l'+q} position={[L/2+0.003,R*0.75+0.12,q*W*0.32]} rotation={[0,Math.PI/2,0]}><circleGeometry args={[0.03,16]}/><meshBasicMaterial color="#fff6d8" toneMapped={false}/></mesh>)}
    {[-1,1].map(q=><mesh key={'r'+q} position={[-L/2-0.003,R*0.75+0.12,q*W*0.34]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[0.05,0.03]}/><meshStandardMaterial color="#c8322a"/></mesh>)}
    {[[L*0.3,1],[L*0.3,-1],[-L*0.3,1],[-L*0.3,-1]].map(([x,z],i)=><Wheel key={i} p={[x,R,z*(W/2-0.02)]} r={R} spin={spin}/>)}
  </group>;};
// トラック：運転席＋荷台の箱
export const Truck:React.FC<{at?:number[],rotY?:number,color?:string,box?:string,dist?:number}>=({at=[0,0,0],rotY=0,color=TOWN.CAR[1],box='#f2efe8',dist=0})=>{
  const R=0.1;const spin=dist/R;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.5} d={0.55} at={[0,0,0]} h={0.5} o={0.34}/>
    <RBox w={0.4} h={0.42} d={0.48} r={0.06} at={[0.5,R*0.6,0]} color={color} shadow={false}/>
    <mesh position={[0.7+0.003,R*0.6+0.3,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.38,0.14]}/><meshStandardMaterial color="#5a7a94" roughness={0.2}/></mesh>
    <RBox w={1.0} h={0.55} d={0.52} r={0.03} at={[-0.22,R*0.6,0]} color={box} shadow={false}/>
    <RBox w={1.4} h={0.05} d={0.44} r={0.01} at={[0,R*0.6-0.02,0]} color="#3b3f4a" shadow={false} sink/>
    {[[0.5,1],[0.5,-1],[-0.45,1],[-0.45,-1]].map(([x,z],i)=><Wheel key={i} p={[x,R,z*0.24]} r={R} spin={spin}/>)}
  </group>;};
// バス：長い箱＋窓の帯＋扉
export const Bus:React.FC<{at?:number[],rotY?:number,color?:string,dist?:number}>=({at=[0,0,0],rotY=0,color='#f2c14e',dist=0})=>{
  const L=1.8,W=0.52,H=0.6,R=0.1;const spin=dist/R;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={L*1.04} d={W*1.15} at={[0,0,0]} h={0.6} o={0.34}/>
    <RBox w={L} h={H} d={W} r={0.08} at={[0,R*0.6,0]} color={color} shadow={false}/>
    {[-1,1].map(q=><mesh key={q} position={[0,R*0.6+H*0.66,q*(W/2+0.003)]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[L-0.2,0.18]}/><meshStandardMaterial map={winGrid('bus',6,1,'#5a7a94',0)} roughness={0.2}/></mesh>)}
    <mesh position={[L/2+0.003,R*0.6+H*0.62,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[W*0.82,0.24]}/><meshStandardMaterial color="#5a7a94" roughness={0.2}/></mesh>
    <mesh position={[L*0.3,R*0.6+0.24,W/2+0.010]}><planeGeometry args={[0.2,0.42]}/><meshStandardMaterial color="#d9a441"/></mesh>
    {[[L*0.33,1],[L*0.33,-1],[-L*0.33,1],[-L*0.33,-1]].map(([x,z],i)=><Wheel key={i} p={[x,R,z*(W/2-0.02)]} r={R} spin={spin}/>)}
  </group>;};
// 列車（1両）と線路
export const TrainCar:React.FC<{at?:number[],rotY?:number,color?:string,front?:boolean}>=({at=[0,0,0],rotY=0,color='#ecebe6',front=true})=>{
  const L=2.0,W=0.5,H=0.55,B=0.12;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={L} d={W*1.1} at={[0,0,0]} h={0.6} o={0.32}/>
    {[-0.65,0.65].map(x=><RBox key={x} w={0.4} h={B} d={W*0.7} r={0.02} at={[x,0.03,0]} color="#3b3f4a" shadow={false}/>)}
    <RBox w={L} h={H} d={W} r={0.1} at={[0,0.03+B,0]} color={color} shadow={false} sink/>
    {[-1,1].map(q=><group key={q}>
      <mesh position={[0,0.03+B+H*0.62,q*(W/2+0.003)]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[L-0.3,0.16]}/><meshStandardMaterial map={winGrid('tr',7,1,'#4a6680',0)} roughness={0.2}/></mesh>
      <mesh position={[0,0.03+B+H*0.25,q*(W/2+0.003)]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[L-0.1,0.05]}/><meshStandardMaterial color="#3f9a6a"/></mesh>
    </group>)}
    {front&&<mesh position={[L/2+0.003,0.03+B+H*0.62,0]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[W*0.7,0.2]}/><meshStandardMaterial color="#4a6680" roughness={0.2}/></mesh>}
  </group>;};
export const Rails:React.FC<{len?:number,at?:number[],rotY?:number}>=({len=6,at=[0,0,0],rotY=0})=>{const n=Math.round(len/0.3);
  return <group position={at as any} rotation={[0,rotY,0]}>
    {Array.from({length:n},(_,i)=><RBox key={i} w={0.1} h={0.03} d={0.6} r={0.008} at={[-len/2+(i+0.5)*len/n,0,0]} color="#8a6a55" shadow={false}/>)}
    {[-0.18,0.18].map(z=><RBox key={z} w={len} h={0.03} d={0.03} r={0.006} at={[0,0.03,z]} color="#9aa1aa" shadow={false}/>)}
  </group>;};

// =====================================================================
// 4) 道と街の小物
// =====================================================================
// 道路（local x 方向に len）：アスファルトの板＋中央の破線＋両側の歩道（縁石つき）
export const Road:React.FC<{len?:number,w?:number,at?:number[],rotY?:number,walk?:number}>=({len=10,w=1.4,at=[0,0,0],rotY=0,walk=0.5})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <mesh rotation={[-Math.PI/2,0,Math.PI/2]} position={[0,0.003,0]}><planeGeometry args={[w,len]}/><meshStandardMaterial map={roadTex(Math.round(len/2))} roughness={0.95}/></mesh>
    {walk>0&&[-1,1].map(s=><RBox key={s} w={len} h={0.05} d={walk} r={0.01} at={[0,0,s*(w/2+walk/2)]} color={TOWN.WALK} shadow={false}/>)}
  </group>;
// 横断歩道：白い帯（道路の面から3mm）
export const Crosswalk:React.FC<{at?:number[],rotY?:number,w?:number,n?:number}>=({at=[0,0,0],rotY=0,w=1.4,n=6})=>
  <group position={at as any} rotation={[0,rotY,0]}>{Array.from({length:n},(_,i)=><mesh key={i} position={[(i-(n-1)/2)*0.16,0.006,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.09,w*0.9]}/><meshStandardMaterial color={TOWN.LINE} roughness={0.9}/></mesh>)}</group>;
// 街灯：柱・曲がった腕・かさ・明かり
export const StreetLamp:React.FC<{at?:number[],rotY?:number,on?:boolean,h?:number}>=({at=[0,0,0],rotY=0,on=false,h=1.6})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.16} d={0.16} at={[0,0,0]} h={0.4} round o={0.3}/>
    <mesh position={[0,0.04,0]}><cylinderGeometry args={[0.05,0.06,0.08,16]}/><meshStandardMaterial color="#4a5058"/></mesh>
    <mesh position={[0,h/2,0]}><cylinderGeometry args={[0.022,0.028,h,14]}/><meshStandardMaterial color="#4a5058"/></mesh>
    <Strut a={[0,h-0.02,0]} b={[0.22,h+0.06,0]} r={0.016} color="#4a5058"/>
    <group position={[0.26,h+0.04,0]}>
      <mesh><coneGeometry args={[0.09,0.08,20,1,true]}/><meshStandardMaterial color="#4a5058" side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,-0.03,0]}><sphereGeometry args={[0.035,14,10]}/><meshBasicMaterial color={on?'#fff1c8':'#e6e2d6'} toneMapped={false}/></mesh>
    </group>
  </group>;
// 信号：柱＋3つの灯（state 0=青 1=黄 2=赤）＋ひさし
export const TrafficLight:React.FC<{at?:number[],rotY?:number,state?:number,h?:number}>=({at=[0,0,0],rotY=0,state=0,h=1.4})=>{
  const C=['#3ec46a','#f2c14e','#e0483d'];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.14} d={0.14} at={[0,0,0]} h={0.4} round o={0.3}/>
    <mesh position={[0,h/2,0]}><cylinderGeometry args={[0.022,0.026,h,14]}/><meshStandardMaterial color="#5d636b"/></mesh>
    <RBox w={0.36} h={0.14} d={0.09} r={0.03} at={[0.06,h,0.03]} color="#3b3f4a" shadow={false} sink/>
    {[0,1,2].map(i=><group key={i} position={[-0.06+i*0.12,h+0.07,0.077]}>
      <mesh><circleGeometry args={[0.038,20]}/><meshBasicMaterial color={state===i?C[i]:'#2a2d33'} toneMapped={false}/></mesh>
      <mesh position={[0,0.006,0.018]} rotation={[-Math.PI/2,0,0]}><cylinderGeometry args={[0.046,0.046,0.03,20,1,true,-Math.PI/2,Math.PI]}/><meshStandardMaterial color="#3b3f4a" side={THREE.DoubleSide}/></mesh>
    </group>)}
  </group>;};
// ベンチ：座面の板3枚＋背もたれ2枚＋鉄の脚
export const Bench:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.9} d={0.4} at={[0,0,0]} h={0.4} o={0.3}/>
    {[-0.36,0.36].map(x=><group key={x}>
      <RBox w={0.04} h={0.24} d={0.3} r={0.01} at={[x,0,0]} color="#3b3f4a" shadow={false}/>
      <RBox w={0.04} h={0.28} d={0.04} r={0.01} at={[x,0.24,-0.14]} color="#3b3f4a" shadow={false} sink/>
    </group>)}
    {[-0.1,0,0.1].map(z=><RBox key={z} w={0.9} h={0.03} d={0.08} r={0.01} at={[0,0.24,z]} color="#b9826a" shadow={false} sink/>)}
    {[0.36,0.46].map(y=><RBox key={y} w={0.9} h={0.07} d={0.025} r={0.01} at={[0,y,-0.165]} color="#b9826a" shadow={false} sink/>)}
  </group>;
// 柵（local x 方向に len）
export const Fence:React.FC<{len?:number,at?:number[],rotY?:number,h?:number,color?:string}>=({len=3,at=[0,0,0],rotY=0,h=0.4,color='#f2efe8'})=>{const n=Math.round(len/0.15);
  return <group position={at as any} rotation={[0,rotY,0]}>
    {Array.from({length:n+1},(_,i)=>{const x=-len/2+i*len/n;return <group key={i}><RBox w={0.04} h={h} d={0.025} r={0.008} at={[x,0,0]} color={color} shadow={false}/>
      <mesh position={[x,h+0.012,0]} rotation={[0,0,Math.PI/4]}><boxGeometry args={[0.028,0.028,0.025]}/><meshStandardMaterial color={color}/></mesh></group>;})}
    {[h*0.3,h*0.75].map(y=><RBox key={y} w={len} h={0.035} d={0.02} r={0.006} at={[0,y,-0.022]} color={color} shadow={false} sink/>)}
  </group>;};

// =====================================================================
// 5) 自然
// =====================================================================
// 広葉樹：幹＋丸い葉のかたまり3〜5個（でこぼこ）
export const Tree:React.FC<{at?:number[],s?:number,seed?:number,color?:string}>=({at=[0,0,0],s=1,seed=0,color})=>{
  const B=useMemo(()=>Array.from({length:5},(_,i)=>({x:(rnd(seed*7+i)-0.5)*0.36,y:1.0+rnd(seed*3+i)*0.35,z:(rnd(seed*5+i)-0.5)*0.3,r:0.26+rnd(seed*11+i)*0.12,c:color??TOWN.LEAF[Math.floor(rnd(seed*13+i)*3)]})),[seed,color]);
  return <group position={at as any} scale={s}>
    <Shade w={0.8} d={0.8} at={[0,0,0]} h={0.8} round o={0.32}/>
    <mesh position={[0,0.5,0]}><cylinderGeometry args={[0.05,0.08,1.0,12]}/><meshStandardMaterial color={TOWN.TRUNK} roughness={0.9}/></mesh>
    {B.map((b,i)=><mesh key={i} position={[b.x,b.y,b.z]} userData={{allowSink:true}}><icosahedronGeometry args={[b.r,2]}/><meshStandardMaterial color={b.c} roughness={0.85} flatShading/></mesh>)}
  </group>;};
// 針葉樹：幹＋円すいを3段
export const Pine:React.FC<{at?:number[],s?:number}>=({at=[0,0,0],s=1})=>
  <group position={at as any} scale={s}>
    <Shade w={0.6} d={0.6} at={[0,0,0]} h={0.8} round o={0.32}/>
    <mesh position={[0,0.15,0]}><cylinderGeometry args={[0.045,0.06,0.3,10]}/><meshStandardMaterial color={TOWN.TRUNK}/></mesh>
    {[[0.55,0.36,0.3],[0.85,0.28,0.55],[1.12,0.2,0.8]].map(([h,r,y],i)=><mesh key={i} position={[0,y as number,0]} userData={{allowSink:true}}><coneGeometry args={[r as number,h as number*0.6,10]}/><meshStandardMaterial color={i===1?'#5a9a64':TOWN.PINE} roughness={0.85} flatShading/></mesh>)}
  </group>;
// 植え込み：低い丸いかたまり
export const Bush:React.FC<{at?:number[],s?:number,seed?:number}>=({at=[0,0,0],s=1,seed=0})=>
  <group position={at as any} scale={s}>
    <Shade w={0.5} d={0.35} at={[0,0,0]} h={0.2} round o={0.3}/>
    {[-0.12,0.02,0.14].map((x,i)=><mesh key={i} position={[x,0.1+rnd(seed+i)*0.03,(rnd(seed*3+i)-0.5)*0.08]} userData={{allowSink:true}}><icosahedronGeometry args={[0.12+rnd(seed*5+i)*0.03,2]}/><meshStandardMaterial color={TOWN.LEAF[i%3]} roughness={0.85} flatShading/></mesh>)}
  </group>;
// 山：kind で種類を選ぶ。snow＝雪の帽子の山（既定） / round＝まるい草山 / rocky＝とがった岩山 / volcano＝火山（噴火口・溶岩のすじ・けむり） / mesa＝テーブル状の赤い岩山 / range＝連なる山脈 / forest＝森におおわれた山 / dune＝砂丘 / autumn＝紅葉の山
export type MountainKind='snow'|'round'|'rocky'|'volcano'|'mesa'|'range'|'forest'|'dune'|'autumn';
export const MOUNT_KINDS:MountainKind[]=['snow','round','rocky','volcano','mesa','range','forest','dune','autumn'];
const NZ=(c:THREE.ConeGeometry|THREE.CylinderGeometry,h:number,amp:number,seed:number)=>{const p=c.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y>-h/2+0.01&&y<h/2-0.01){const k=1+(rnd(i*3+seed)-0.5)*amp;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);}}c.computeVertexNormals();c.translate(0,h/2,0);return c;};
export const Mountain:React.FC<{at?:number[],h?:number,r?:number,snow?:boolean,color?:string,kind?:MountainKind,seed?:number,rotY?:number}>=({at=[0,0,0],h=3,r=2.2,snow=true,color,kind='snow',seed=1,rotY=0})=>{
  const SK={userData:{allowSink:true}};
  const g=useMemo(()=>kind==='snow'?NZ(new THREE.ConeGeometry(r,h,9,4),h,0.18,0):kind==='rocky'?NZ(new THREE.ConeGeometry(r*0.8,h*1.1,7,7),h*1.1,0.42,seed):kind==='volcano'?NZ(new THREE.CylinderGeometry(r*0.22,r,h,18,4),h,0.12,seed):null,[h,r,kind,seed]);
  const M=(c:string,extra?:any)=><meshStandardMaterial color={c} roughness={0.95} flatShading {...extra}/>;
  const pines=(n:number,col:string,sc:number,topFrac=0.8)=>Array.from({length:n},(_,i)=>{const a=rnd(seed*7+i)*Math.PI*2;const f=0.15+rnd(seed*11+i)*0.7;const rr=r*(1-f)*0.97;const y=h*f;return <group key={i} position={[Math.cos(a)*rr,y,Math.sin(a)*rr]} scale={sc*2.4}><mesh position={[0,0.09,0]} {...SK}><coneGeometry args={[0.07,0.2,7]}/>{M(col)}</mesh><mesh position={[0,0.02,0]} {...SK}><cylinderGeometry args={[0.012,0.014,0.05,6]}/>{M('#6b4a2e')}</mesh></group>;});
  return <group position={at as any} rotation={[0,rotY,0]}>
    {kind==='snow'&&<><mesh geometry={g!}>{M(color??'#7f9e74')}</mesh>{snow&&<mesh position={[0,h*0.73+h*0.14,0]} {...SK}><coneGeometry args={[r*0.33,h*0.28,9]}/><meshStandardMaterial color="#f7f5f0" flatShading/></mesh>}</>}
    {kind==='round'&&<><mesh scale={[1,h/r,1]} {...SK}><sphereGeometry args={[r,28,16,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={color??'#8fb36f'} roughness={0.95}/></mesh>
      {[0,1,2,3,4,5].map(i=>{const a=rnd(seed+i)*6.28,f=0.2+rnd(seed*5+i)*0.55;return <mesh key={i} position={[Math.cos(a)*r*f,h*Math.sqrt(1-f*f)*0.99,Math.sin(a)*r*f]} scale={[1,0.8,1]} {...SK}><icosahedronGeometry args={[r*0.15,1]}/>{M(i%2?'#5f8f4f':'#76a35b')}</mesh>;})}</>}
    {kind==='rocky'&&<><mesh geometry={g!}>{M(color??'#8c9097')}</mesh>
      <mesh position={[0,h*1.1*0.86,0]} {...SK}><coneGeometry args={[r*0.17,h*1.1*0.2,7]}/>{M('#f2f0ea')}</mesh>
      {[0,1,2,3].map(i=>{const a=rnd(seed*3+i)*6.28;return <mesh key={i} position={[Math.cos(a)*r*0.85,0.08*r*0.3,Math.sin(a)*r*0.85]} {...SK}><dodecahedronGeometry args={[r*0.1,0]}/>{M('#767a80')}</mesh>;})}</>}
    {kind==='volcano'&&<><mesh geometry={g!}>{M(color??'#6e5a50')}</mesh>
      <mesh position={[0,h+0.002,0]} rotation={[-Math.PI/2,0,0]} {...SK}><circleGeometry args={[r*0.2,18]}/><meshStandardMaterial color="#2a1c18" roughness={1}/></mesh>
      <mesh position={[0,h*0.99,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[r*0.22,r*0.03,6,18]}/>{M('#9a4a2e')}</mesh>
      {[0.3,2.4,4.4].map((a,i)=><mesh key={i} position={[Math.sin(a)*r*0.52,h*0.58,Math.cos(a)*r*0.52]} rotation={[Math.cos(a)*0.62,a,0]} {...SK}><boxGeometry args={[r*0.15,h*0.62,0.012]}/><meshStandardMaterial color="#e2672e" roughness={0.7}/></mesh>)}
      {[[0,0.2,0,0.3],[0.1,0.55,0.04,0.4],[-0.04,1.0,-0.04,0.5]].map(([x,y,z,rr],i)=><mesh key={i} position={[x*r,h+y*r*0.8,z*r]} {...SK}><sphereGeometry args={[rr*r*0.5,14,10]}/><meshStandardMaterial color={i?'#b9b5b0':'#8c8883'} roughness={1}/></mesh>)}</>}
    {kind==='mesa'&&<>{[[1,0.38,'#b5593d'],[0.84,0.26,'#d98b5a'],[0.72,0.2,'#c9714a'],[0.62,0.16,'#d9a066']].reduce((acc:any,[w,hh,c]:any)=>{const y=acc.y;acc.n.push(<mesh key={acc.n.length} position={[0,y+h*hh/2,0]} {...SK}><cylinderGeometry args={[r*w*0.9,r*w,h*hh,20]}/>{M(c)}</mesh>);acc.y=y+h*hh;return acc;},{y:0,n:[] as any[]}).n}</>}
    {kind==='range'&&<>{[[-0.95,0.75,0.55],[-0.3,1.0,0.7],[0.4,0.85,0.62],[1.0,0.6,0.5],[0.05,0.55,0.8]].map(([x,hh,rr],i)=><group key={i} position={[x*r,0,(i===4?0.55:0)*r*0.5]}><mesh geometry={NZ(new THREE.ConeGeometry(r*rr,h*hh,8,3),h*hh,0.2,seed+i)}>{M(color??(i%2?'#7b8f9c':'#6f8896'))}</mesh>{hh>0.8&&<mesh position={[0,h*hh*0.84,0]} {...SK}><coneGeometry args={[r*rr*0.22,h*hh*0.3,8]}/><meshStandardMaterial color="#f7f5f0" flatShading/></mesh>}</group>)}</>}
    {kind==='forest'&&<><mesh geometry={NZ(new THREE.ConeGeometry(r,h,10,4),h,0.12,seed)}>{M(color??'#3f6b45')}</mesh>{pines(22,'#2f7a4a',1.2)}{pines(10,'#4d9a5c',1.0)}</>}
    {kind==='dune'&&<><mesh scale={[1,h/r,0.7]} position={[-r*0.2,0,0]} {...SK}><sphereGeometry args={[r,28,14,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={color??'#e6c98f'} roughness={1}/></mesh><mesh scale={[1,h*0.6/r,0.6]} position={[r*0.55,0,r*0.25]} {...SK}><sphereGeometry args={[r*0.7,24,12,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#efd6a0" roughness={1}/></mesh></>}
    {kind==='autumn'&&<><mesh scale={[1,h/r,1]} {...SK}><sphereGeometry args={[r,24,14,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color={color??'#c9893f'} roughness={0.95}/></mesh>
      {Array.from({length:14},(_,i)=>{const a=rnd(seed*3+i)*6.28,f=0.1+rnd(seed*9+i)*0.75;return <mesh key={i} position={[Math.cos(a)*r*f,h*Math.sqrt(1-f*f)*0.98,Math.sin(a)*r*f]} {...SK}><icosahedronGeometry args={[r*0.17,1]}/>{M(['#d8452f','#e8943a','#e6c23c','#b5532e'][i%4])}</mesh>;})}</>}
  </group>;};
// 雲：平らな底の丸いかたまり（宙に浮く印つき）。drift で横に流れる
export const Cloud:React.FC<{at?:number[],s?:number,drift?:number,seed?:number}>=({at=[0,0,0],s=1,drift=0,seed=0})=>
  <group position={[at[0]+drift,at[1],at[2]]} scale={s} userData={{float:1}}>
    {[[-0.35,0,0,0.3],[0,0.1,0,0.4],[0.38,0,0,0.3],[0.15,-0.02,0.15,0.28],[-0.15,-0.02,-0.12,0.26]].map(([x,y,z,r],i)=><mesh key={i} position={[x,y,z]} scale={[1,0.8,1]}><sphereGeometry args={[r*(0.9+rnd(seed+i)*0.2),20,14]}/><meshStandardMaterial color="#ffffff" roughness={1}/></mesh>)}
  </group>;
