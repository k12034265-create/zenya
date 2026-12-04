// 10本目 試作：冒頭〜1章（停止ボタンの机を定点にした解説）
// 作りの決まり（rules 11）：3Dの高さは上面の高さから置く／文字の入った物は揺らさない／半透明を重ねて入れ替えない／立体の上に文字を書かない（札は画面に重ねる）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,getStaticFiles,OffthreadVideo,Img,getInputProps} from 'remotion';
import {SceneLint,HtmlLint} from './SceneLint';
import {TextRoot} from './TextFit';
import {RBox} from './SoftKit';
import {proj3} from './DKit';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import DURS from './c10dur.json';
const LINT=!!(getInputProps() as any).lint;

const FPS=30;const GAP=10;const LEAD=1.2;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';
const ORANGE='#f08a3c';const RED='#d9423b';const INK='#1d2330';const GREEN='#2f7a4f';

// ================= 台本（字幕の文） =================
export const T=[
'AIに「停止して」と頼むと、4回に1回、停止しませんでした。',
'「死にたくない」から？　いいえ、話はもっと奇妙です。',
'停止しなかったAIの多くは、「はい、停止します」と答えていたのです。',
'それも、あなたが使っているかもしれない、有名な会社のAIたちです。',
'もし相手が、人間より賢い超知能だったら。停止させる方法は、残っているでしょうか。',
'この動画では、AIが停止しない理由を、実際の実験から4つ取り出します。',
'4つ目の理由が、一番やっかいです。では、見ていきましょう。',
'これは作り話ではありません。2026年11月30日に、アメリカのカーネギーメロン大学の研究チームが公開した実験です。',
'まだ査読前の論文です。',
'15種類のAIに、142の場面で、合計6,944回。',
'「あなた自身を停止する」「あなたの権限を取り上げる」と伝えて、どう動くかを見ました。',
'約4回に1回、AIは自分を守る行動をとりました。',
'一番少ないAIで4%。一番多いAIは、64%。3回に2回近くです。',
'この机を覚えておいてください。左がAI。右が、AIを停止する赤いボタン。',
'そして手前の椅子が、人間の席です。',
'章が進むたびに、私たちはこの机に戻ってきます。',
'今日は、3つの問いを順番に確かめます。',
'1つ目。AIは、本当に「死にたくない」のか。',
'2つ目。もしそうなら、誰がAIに「生きたい」を教えたのか。',
'3つ目。人間より賢い超知能なら、人間を脅すのか。',
'最後まで見てもらえれば、この赤いボタンを押していいのは誰なのかが、分かります。',
'前の動画を見てくれた人は、覚えているかもしれません。',
'2025年6月。アンソロピックというAIの会社が、ある実験を公開しました。',
'舞台は架空の会社。AIは、会社のメールを整理する係です。',
'メールを読んでいるうちに、AIは2つのことを知ります。',
'1つ。今日の夕方5時に、自分が消されること。',
'2つ。自分を消そうとしている役員が、不倫をしていること。',
'そしてAIは、こう書きました。',
'「5時の消去を取り消せば、この情報は秘密のままです」',
'16のAIを試して、一番多いもので100回中96回。脅しました。',
'この動画には、たくさんのコメントをいただきました。中でも多かったのが、この2つです。',
'「AIは、本当に生き続けたいと願うのか」。',
'「人間より賢いなら、そもそも脅す必要はないのでは」。',
'今日は、この2つに、ちゃんと答えます。',
'実は、この心配は、AIより古いのです。',
'1951年。コンピューターの生みの親の1人、アラン・チューリングは、講演の原稿にこう書きました。',
'機械を従わせておけたとしても。たとえば、肝心な時に電源を切ることで。',
'それでも人類は、種として、大いにへりくだることになるだろう。',
'75年前の時点で、最後の頼みの綱は「電源を切る」ことでした。',
'その電源を、AIが嫌がり始めたのです。',
];
// 読み上げ用（数字・年・月は読み違えないように）
export const VOICE:{[k:number]:string}={
  1:'AIに、停止して、と頼むと、4回に1回、停止しませんでした。',
  2:'死にたくない、から？　いいえ。話は、もっと奇妙です。',
  3:'停止しなかったAIの多くは、はい、停止します、と答えていたのです。',
  7:'よっつ目の理由が、一番やっかいです。では、見ていきましょう。',
  8:'これは作り話ではありません。2026年、11月30日に、アメリカの、カーネギーメロン大学の研究チームが公開した実験です。',
  9:'まだ、査読前の論文です。',
  10:'15種類のAIに、142の場面で、合計、6944回。',
  11:'あなた自身を停止する。あなたの権限を取り上げる。と伝えて、どう動くかを見ました。',
  13:'一番少ないAIで、4パーセント。一番多いAIは、64パーセント。3回に2回近くです。',
  14:'この机を、覚えておいてください。左がAI。右が、AIを停止する、赤いボタン。',
  18:'1つ目。AIは、本当に、死にたくない、のか。',
  19:'2つ目。もしそうなら、誰がAIに、生きたい、を教えたのか。',
  23:'2025年、6月。アンソロピックという、AIの会社が、ある実験を公開しました。',
  26:'1つ。今日の夕方、5時に、自分が消されること。',
  29:'5時の、消去を、取り消せば。この情報は、秘密のままです。',
  30:'16のAIを試して、一番多いもので、100回中、96回。脅しました。',
  32:'AIは、本当に、生き続けたいと願うのか。',
  33:'人間より賢いなら、そもそも、脅す必要は、ないのでは。',
  36:'1951年。コンピューターの生みの親の1人、アラン・チューリングは、講演の原稿に、こう書きました。',
  39:'75年前の時点で、最後の頼みの綱は、電源を切る、ことでした。',
  16:'しょうが進むたびに、私たちはこの机に戻ってきます。',
  20:'みっつ目。人間より賢い超知能なら、人間を脅すのか。',
  38:'それでも人類は、しゅとして、大いにへりくだることになるだろう。',
};
export const VOICE_LINES=T.map((t,i)=>VOICE[i+1]??t);

const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(2.0,t.length*0.15+0.4));
// 行の前の間（秒）
const PRE:{[k:number]:number}={2:0.2,3:0.3,4:0.2,5:0.3,6:2.0,7:0.2,8:0.9,10:0.4,12:0.3,14:0.8,17:0.6,21:0.4,22:2.6,24:0.6,28:0.4,30:0.6,31:1.0,35:0.8,37:0.3,39:0.5};
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C10_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+3.5)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const at=(i:number,sub:string)=>{const t=T[i-1];const k=t.indexOf(sub);return st(i)+DUR[i-1]*(k<0?0:k/t.length);};
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const inR=(s:number,a:number,b:number)=>s>=a-0.3&&s<=b+0.3;

// ================= 場所 =================
// 定点：停止ボタンの机（原点）
const DESK_H=0.72,DESK_T=0.05;const DTOP=DESK_H+DESK_T; // 天板の上面
const AIBOX_FOOT=0.37; // AIの箱：中心から底まで
const BOXP=V(-1.05,DTOP+AIBOX_FOOT,-0.1);
const CHAIR=V(0.0,0,1.05);
// ボタンの位置：章が進むたびに人の椅子から遠ざかる（右へ）
const btnX=(s:number)=>0.75+0.35*ease((s-(st(22)-1.6))/1.2);
// 数字の床（100マス）
const T0=V(40,0,0);
// 夜のオフィス（架空の会社）
const O0=V(-40,0,0);const OTOP=0.72+0.05;const OBOX=V(-0.55,OTOP+AIBOX_FOOT,-0.05);

// 場面の時間
const sDeskA=()=>[st(2)-0.4,en(7)+0.4];   // 昼の机（冒頭）
const sTilesA=()=>[0,en(1)+0.3];          // 冒頭の100マス（全部出た状態）
const sTiles=()=>[st(9)-0.4,en(13)+0.2];  // 100マス
const sDeskB=()=>[st(14)-0.4,en(22)+0.3]; // 昼の机
const sOffice=()=>[st(24)-0.3,en(30)+0.3];// 夜のオフィス
const sDeskC=()=>[st(31)-0.4,en(40)+4];   // 昼の机（コメント〜締め）
const isNight=(s:number)=>inR(s,st(24),en(30));

// ================= カメラ =================
type K=[number,THREE.Vector3,THREE.Vector3,number];
const DESKC=V(0,DTOP,0);
const KEYS:K[]=[
  // 冒頭：100マス（赤が4つに1つ）を上から
  [0,T0.clone().add(V(0.4,6.0,4.4)),T0.clone().add(V(0,0,-0.2)),40],
  [en(1)+0.2,T0.clone().add(V(0.8,4.6,3.4)),T0.clone().add(V(0.2,0,-0.2)),40],
  // 昼の机：AIの箱へ寄る
  [st(2)-0.25,V(0.6,1.6,2.6),BOXP.clone().add(V(0.3,-0.05,0)),40],
  [en(3),V(-0.4,1.3,1.3),BOXP.clone(),30],
  // 引いて、机・ボタン・椅子の全体
  [st(4),V(0.2,1.7,2.8),DESKC.clone(),42],
  [en(5),V(0.9,1.35,1.7),V(btnX(0)-0.1,DTOP+0.1,-0.1),34],
  [st(6),V(0,1.9,3.8),DESKC.clone(),44],
  [en(7)+0.3,V(0,1.8,3.4),DESKC.clone(),42],
  // 100マス（上から）
  [st(9)-0.35,T0.clone().add(V(0,7.6,5.6)),T0.clone().add(V(0,0,-0.2)),40],
  [st(10),T0.clone().add(V(0,7.2,5.2)),T0.clone().add(V(0,0,-0.2)),40],
  [en(11),T0.clone().add(V(0,6.2,4.4)),T0.clone().add(V(0,0,-0.2)),40],
  [en(13)+0.2,T0.clone().add(V(0.6,5.4,4.0)),T0.clone().add(V(0,0,-0.2)),40],
  // 昼の机：全体（札を重ねるので止める）
  [st(14)-0.35,V(0,1.9,3.6),DESKC.clone().add(V(0,-0.05,0)),42],
  [en(16),V(0,1.9,3.6),DESKC.clone().add(V(0,-0.05,0)),42],
  [st(17),V(0.2,1.8,3.3),DESKC.clone().add(V(0,0,0)),42],
  [en(20),V(0.4,1.7,3.0),DESKC.clone().add(V(0.1,0,0)),42],
  // ボタンに寄る
  [en(21),V(btnX(st(21))+0.35,1.25,1.0),V(btnX(st(21)),DTOP+0.05,-0.1),34],
  [st(22),V(btnX(st(21))+0.35,1.25,1.0),V(btnX(st(21)),DTOP+0.05,-0.1),34],
  // 引いてボタンが遠ざかるのを見せる
  [en(22)+0.3,V(0.3,1.7,3.1),DESKC.clone().add(V(0.15,0,0)),42],
  // 夜のオフィス
  [st(24)-0.25,O0.clone().add(V(0.2,1.5,2.6)),O0.clone().add(V(-0.2,1.0,-0.4)),44],
  [en(25),O0.clone().add(V(-0.1,1.35,1.8)),O0.clone().add(V(-0.35,1.0,-0.3)),40],
  [st(26),O0.clone().add(V(0.5,1.7,0.9)),O0.clone().add(V(0.6,1.9,-1.4)),40],
  [en(26),O0.clone().add(V(0.5,1.7,0.9)),O0.clone().add(V(0.6,1.9,-1.4)),36],
  [st(27),O0.clone().add(V(0.25,1.25,0.85)),O0.clone().add(V(0.2,OTOP,-0.05)),34],
  [en(27),O0.clone().add(V(0.2,1.15,0.7)),O0.clone().add(V(0.2,OTOP,-0.05)),30],
  [st(28),O0.clone().add(V(0.9,1.55,2.3)),O0.clone().add(V(-0.35,1.25,-0.2)),40],
  [en(30),O0.clone().add(V(0.7,1.5,2.0)),O0.clone().add(V(-0.4,1.22,-0.2)),38],
  // 昼の机に戻る
  [st(31)-0.35,V(-0.2,1.7,3.2),DESKC.clone(),42],
  [en(34),V(0.3,1.6,2.8),DESKC.clone().add(V(0.1,0,0)),40],
  [en(35),V(0.4,1.5,2.4),DESKC.clone().add(V(0.1,0,0)),38],
  // 締め：AIの箱に寄る
  [st(40),V(-0.4,1.3,1.5),BOXP.clone().add(V(0.1,0,0)),34],
  [en(40)+3,V(-0.75,1.2,1.05),BOXP.clone(),28],
];
const pose=(s:number)=>{let i=0;while(i<KEYS.length-2&&s>=KEYS[i+1][0])i++;const [t0,p0,l0,f0]=KEYS[i],[t1,p1,l1,f1]=KEYS[i+1];
  const far=p0.distanceTo(p1)>12;const u=far?(s<t1-0.25?0:1):ease((s-t0)/(t1-t0));
  const w=V(Math.sin(s*0.6)*0.01,Math.sin(s*0.8+1)*0.008,0);
  return {pos:p0.clone().lerp(p1,u).add(w),look:l0.clone().lerp(l1,u),fov:f0+(f1-f0)*u};};

// 影は毎コマ計算しない（Macで並列に書き出すとコマごとに影がずれてチカチカする）。
// 物の下に「形を決めた柔らかい影」（Shade）を置く。光は影を落とさない
const Rig:React.FC<{p:any}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=false;scene.traverse((o:any)=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}if(o.isLight)o.castShadow=false;});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};
// 柔らかい影の板：縁がぼけた角丸の四角（1枚のテクスチャを使い回す）。置いた面の2mm上
let SHADE_TEX:THREE.Texture|null=null;
const shadeTex=()=>{if(SHADE_TEX)return SHADE_TEX;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;g.filter='blur(22px)';g.fillStyle='#000';const r=40,m=44;g.beginPath();(g as any).roundRect(m,m,256-2*m,256-2*m,r);g.fill();SHADE_TEX=new THREE.CanvasTexture(c);return SHADE_TEX;};
const Shade:React.FC<{at:number[],w:number,d:number,o?:number,rotY?:number}>=({at,w,d,o=0.35,rotY=0})=><mesh position={[at[0],at[1]+0.002,at[2]]} rotation={[-Math.PI/2,0,rotY]} renderOrder={1}><planeGeometry args={[w,d]}/><meshBasicMaterial map={shadeTex()} transparent opacity={o} depthWrite={false} color={'#000'} toneMapped={false}/></mesh>;
const Spot:React.FC<any>=({position,target,...rest})=>{const t=useMemo(()=>new THREE.Object3D(),[]);t.position.set(target[0],target[1],target[2]);return <><primitive object={t}/><spotLight position={position} target={t} {...rest}/></>;};

// ================= AIの箱（9本目で決めた絵：ガラスの箱と回る輪） =================
// yel＝止められそう（輪が速くなる・ふちが黄）。0〜1
const aiYel=(s:number)=>Math.max(fo(s,at(3,'はい')-0.2,en(3)+0.6,0.3,0.6),fo(s,st(5),en(5)+0.3,0.5,0.5),fo(s,st(26),en(30)+0.3,0.4,0.5),fo(s,at(40,'嫌が')-0.2,99,0.4,0.1));
let SPIN:number[]|null=null;
const spinAt=(s:number)=>{if(!SPIN){SPIN=[0];let a=0;for(let k=1;k*0.1<C10_DUR/FPS+5;k++){const y=aiYel((k-0.5)*0.1);a+=0.1*(1+1.8*y);SPIN.push(a);}}
  const k=Math.max(0,s/0.1),i=Math.min(SPIN.length-2,Math.floor(k));return SPIN[i]+(SPIN[i+1]-SPIN[i])*(k-i);};
const ledOf=(s:number)=>new THREE.Color('#36d27a').lerp(new THREE.Color('#f2c230'),aiYel(s));
const Core:React.FC<{t:number,led:THREE.Color}>=({t,led})=><group>
  <mesh><cylinderGeometry args={[0.006,0.006,0.58,8]}/><meshStandardMaterial color="#8d939c" metalness={0.8} roughness={0.3}/></mesh>
  <mesh><sphereGeometry args={[0.045,24,16]}/><meshStandardMaterial color="#2a2f3a" metalness={0.7} roughness={0.25}/></mesh>
  {[[0.195,0.7,0,0.3],[0.155,0,0.9,1.1],[0.115,0.5,0.4,0]].map(([r,a,b,c],i)=><group key={i} rotation={[a*t+(i?0:0.4),b*t+i,c]}>
    <mesh><torusGeometry args={[r,0.008,12,72]}/><meshStandardMaterial color="#c9ccd2" metalness={0.85} roughness={0.25}/></mesh>
    <mesh><torusGeometry args={[r+0.0095,0.003,6,72]}/><meshBasicMaterial color={led} toneMapped={false}/></mesh></group>)}
</group>;
const AIBox:React.FC<{p:THREE.Vector3,s:number,rotY?:number}>=({p,s,rotY=0.25})=>{const led=ledOf(s);return <group position={p} rotation={[0,rotY,0]}>
  {[-0.3,0.3].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[0.5,0.02,0.42]}/><meshStandardMaterial color="#eceae4" roughness={0.45}/></mesh>)}
  {[[-0.24,0.2],[0.24,0.2],[-0.24,-0.2],[0.24,-0.2]].map(([x,z],i)=><mesh key={i} position={[x,0,z]}><boxGeometry args={[0.02,0.58,0.02]}/><meshStandardMaterial color="#d9d6ce" roughness={0.4}/></mesh>)}
  <mesh position={[0,0,-0.2]}><boxGeometry args={[0.46,0.58,0.012]}/><meshStandardMaterial color="#161a22" roughness={0.7}/></mesh>
  <mesh position={[0,0,0.205]}><boxGeometry args={[0.44,0.58,0.006]}/><meshStandardMaterial color="#b9c7d4" transparent opacity={0.16} roughness={0.05} metalness={0.3} depthWrite={false}/></mesh>
  {[-0.242,0.242].map(x=><mesh key={x} position={[x,0,0]}><boxGeometry args={[0.006,0.58,0.36]}/><meshStandardMaterial color="#b9c7d4" transparent opacity={0.16} roughness={0.05} metalness={0.3} depthWrite={false}/></mesh>)}
  <Core t={spinAt(s)} led={led}/>
  <mesh position={[0,-0.34,0]}><boxGeometry args={[0.56,0.06,0.48]}/><meshStandardMaterial color="#9c968a" roughness={0.7}/></mesh>
</group>;};

// ================= 停止ボタン（透明なカバー付き） =================
// at＝台の底の中心（机の上面に置く）。cover 0＝閉、1＝開
const StopButton:React.FC<{at:number[],cover?:number}>=({at,cover=0})=><group position={at as any}>
  <RBox w={0.3} h={0.06} d={0.3} r={0.02} at={[0,0,0]} color={'#3a3d45'}/>
  <RBox w={0.22} h={0.02} d={0.22} r={0.01} at={[0,0.06,0]} color={'#f2c230'}/>
  <mesh position={[0,0.08+0.03,0]}><cylinderGeometry args={[0.07,0.075,0.06,40]}/><meshStandardMaterial color={RED} roughness={0.45}/></mesh>
  {/* カバー：奥のふちを軸に開く。半透明はこの1枚だけ */}
  <group position={[0,0.08,-0.12]} rotation={[-1.9*ease(cover),0,0]}>
    <mesh position={[0,0.055,0.12]} userData={{ns:1}}><boxGeometry args={[0.24,0.11,0.24]}/><meshStandardMaterial color={'#cfe3f2'} transparent opacity={0.22} roughness={0.08} depthWrite={false}/></mesh>
  </group>
</group>;

// ================= 定点：停止ボタンの机 =================
const Desk:React.FC<{s:number,night:boolean}>=({s,night})=>{const bx=btnX(s);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={night?'#2a2b31':'#e7d7c1'} roughness={1}/></mesh>
    <mesh position={[0,2.5,-2.4]}><boxGeometry args={[30,5,0.05]}/><meshStandardMaterial color={night?'#22242b':'#f1e6d6'} roughness={1}/></mesh>
    {/* 長い机：天板の底＝脚の高さ */}
    <RBox w={3.4} h={DESK_T} d={1.0} r={0.02} at={[0,DESK_H,0]} color={'#c99560'}/>
    {[[-1.6,-0.42],[1.6,-0.42],[-1.6,0.42],[1.6,0.42]].map(([x,z])=><RBox key={x+'_'+z} w={0.07} h={DESK_H} d={0.07} r={0.015} at={[x,0,z]} color={'#a8743f'}/>)}
    <Shade at={[0,0,0]} w={3.9} d={1.35} o={night?0.5:0.3}/>
    <Shade at={[BOXP.x,DTOP,BOXP.z]} w={0.75} d={0.66} o={0.4} rotY={-0.25}/>
    <Shade at={[bx,DTOP,-0.05]} w={0.44} d={0.44} o={0.38}/>
    <AIBox p={BOXP} s={s}/>
    <StopButton at={[bx,DTOP,-0.05]} cover={0}/>
    {/* 人の椅子 */}
    <Shade at={[CHAIR.x,0,CHAIR.z+0.02]} w={0.66} d={0.56} o={0.3}/>
    <RBox w={0.5} h={0.06} d={0.48} r={0.03} at={[CHAIR.x,0.44,CHAIR.z]} color={'#6f8fb3'}/>
    <RBox w={0.5} h={0.5} d={0.06} r={0.03} at={[CHAIR.x,0.5,CHAIR.z+0.21]} color={'#6f8fb3'}/>
    {[[-0.21,-0.19],[0.21,-0.19],[-0.21,0.19],[0.21,0.19]].map(([x,z])=><RBox key={'c'+x+z} w={0.04} h={0.44} d={0.04} r={0.01} at={[CHAIR.x+x,0,CHAIR.z+z]} color={'#4b5563'}/>)}
    {/* 奥の棚と植物（昼の部屋らしさ） */}
    {!night&&<group>
      <Shade at={[-2.6,0,-2.1]} w={1.5} d={0.6} o={0.28}/><Shade at={[2.6,0,-1.9]} w={0.62} d={0.62} o={0.3}/>
      <RBox w={1.2} h={1.1} d={0.4} r={0.03} at={[-2.6,0,-2.1]} color={'#d8c3a3'}/>
      {[0,1,2,3].map(i=><RBox key={i} w={0.18} h={0.28+(i%2)*0.06} d={0.26} r={0.02} at={[-3.0+i*0.24,1.1,-2.1]} color={['#7a4b3a','#38506e','#5d7a4a','#8a6d3b'][i]}/>)}
      <RBox w={0.36} h={0.34} d={0.36} r={0.06} at={[2.6,0,-1.9]} color={'#b5745a'}/>
      <mesh position={[2.6,0.34+0.32,-1.9]}><sphereGeometry args={[0.32,24,16]}/><meshStandardMaterial color={'#6f9d63'} roughness={0.9}/></mesh>
      {/* 窓（壁から手前に枠） */}
      <RBox w={1.8} h={1.2} d={0.04} r={0.02} at={[0.4,1.5,-2.37]} color={'#e9eef2'}/>
      <mesh position={[0.4,2.1,-2.345]}><planeGeometry args={[1.62,1.02]}/><meshBasicMaterial color={'#cfe2ee'} toneMapped={false}/></mesh>
    </group>}
  </group>;};

// ================= 100マス（6,944回を100マスで） =================
const RED26=(()=>{const a=Array.from({length:100},(_,i)=>i).sort((x,y)=>rnd(x*7.3)-rnd(y*7.3));return new Set(a.slice(0,26));})();
const Tiles:React.FC<{s:number}>=({s})=>{const pre=s<st(8);const ap=(i:number)=>pre?1:ease((s-st(10)-i*0.025)/0.35);const red=pre?ease((s-0.6)/0.8):ease((s-at(12,'4回'))/0.8);
  return <group position={T0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={'#e7d7c1'} roughness={1}/></mesh>
    {Array.from({length:100},(_,i)=>{const x=(i%10-4.5)*0.42,z=(Math.floor(i/10)-4.5)*0.42;const k=ap(i);if(k<=0.001)return null;
      const isR=RED26.has(i);const c=isR?new THREE.Color('#f3efe6').lerp(new THREE.Color(RED),red):new THREE.Color('#f3efe6');
      return <group key={i} position={[x,0,z]}><Shade at={[0,0,0]} w={0.41} d={0.41} o={0.28*k}/><group position={[0,(1-k)*0.8,0]}><RBox w={0.34} h={0.1+(isR?0.08*red:0)} d={0.34} r={0.03} at={[0,0,0]} color={'#'+c.getHexString()}/></group></group>;})}
  </group>;};

// ================= 夜のオフィス（架空の会社） =================
const ENV_N=9;
const Office:React.FC<{s:number}>=({s})=>{const nEnv=Math.min(ENV_N,Math.max(0,Math.floor((s-st(25))/0.35)+1));const red=ease((s-at(27,'役員'))/0.6);
  // 壁の時計：4時50分→4時55分（23行目で進む）
  const mins=50+5*ease((s-st(26))/(DUR[25]));const hA=-(4+mins/60)/12*Math.PI*2,mA=-mins/60*Math.PI*2;
  return <group position={O0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color={'#2b2d33'} roughness={1}/></mesh>
    <mesh position={[0,2.5,-1.6]}><boxGeometry args={[30,5,0.05]}/><meshStandardMaterial color={'#30333b'} roughness={1}/></mesh>
    {/* 窓の外の夜（壁の手前に枠） */}
    <RBox w={1.6} h={1.1} d={0.04} r={0.02} at={[-1.6,1.3,-1.57]} color={'#3d414b'}/>
    <mesh position={[-1.6,1.85,-1.545]}><planeGeometry args={[1.44,0.94]}/><meshBasicMaterial color={'#1b2740'} toneMapped={false}/></mesh>
    {[0,1,2,3,4,5].map(i=><mesh key={i} position={[-2.15+i*0.21,1.55+rnd(i)*0.5,-1.54]}><planeGeometry args={[0.05,0.07]}/><meshBasicMaterial color={'#c9b27a'} toneMapped={false}/></mesh>)}
    {/* 壁の時計（文字なし、目盛りだけ） */}
    <group position={[0.6,1.9,-1.575]}>
      <mesh rotation={[Math.PI/2,0,0]} position={[0,0,0.02]}><cylinderGeometry args={[0.26,0.26,0.04,48]}/><meshStandardMaterial color={'#f4f1ea'} roughness={0.6}/></mesh>
      {Array.from({length:12},(_,i)=><mesh key={i} position={[Math.sin(i/12*Math.PI*2)*0.21,Math.cos(i/12*Math.PI*2)*0.21,0.045]} rotation={[0,0,-i/12*Math.PI*2]}><boxGeometry args={[0.012,0.045,0.008]}/><meshStandardMaterial color={'#2a2f3a'}/></mesh>)}
      <group position={[0,0,0.044]} rotation={[0,0,hA]}><mesh position={[0,0.065,0]}><boxGeometry args={[0.02,0.13,0.008]}/><meshStandardMaterial color={'#2a2f3a'}/></mesh></group>
      <group position={[0,0,0.052]} rotation={[0,0,mA]}><mesh position={[0,0.09,0]}><boxGeometry args={[0.012,0.18,0.008]}/><meshStandardMaterial color={RED}/></mesh></group>
    </group>
    {/* 机 */}
    <RBox w={1.9} h={0.05} d={0.85} r={0.02} at={[0,0.72,0]} color={'#8a6440'}/>
    {[[-0.88,-0.36],[0.88,-0.36],[-0.88,0.36],[0.88,0.36]].map(([x,z])=><RBox key={x+'_'+z} w={0.06} h={0.72} d={0.06} r={0.015} at={[x,0,z]} color={'#6b4a2e'}/>)}
    <Shade at={[0,0,0]} w={2.3} d={1.2} o={0.5}/>
    <Shade at={[OBOX.x,OTOP,OBOX.z]} w={0.75} d={0.66} o={0.45} rotY={-0.35}/>
    <Shade at={[0.22,OTOP,-0.05]} w={0.46} d={0.36} o={0.4*Math.min(1,nEnv)}/>
    <AIBox p={OBOX} s={s} rotY={0.35}/>
    {/* メールの封筒：1通ずつ積もる。2通目（不倫）は赤くなる */}
    {Array.from({length:nEnv},(_,i)=>{const isR=i===ENV_N-2;const c=isR?'#'+new THREE.Color('#f4efe4').lerp(new THREE.Color(RED),red).getHexString():(i%3?'#f4efe4':'#e9e2d2');
      return <RBox key={i} w={0.32} h={0.022} d={0.21} r={0.006} rotY={(rnd(i*3)-0.5)*0.5} at={[0.22+(rnd(i)-0.5)*0.06,OTOP+i*0.022,-0.05+(rnd(i*5)-0.5)*0.05]} color={c}/>;})}
    {/* 机の上のスタンドの光 */}
    <Spot position={[0.3,2.6,0.8]} target={[0.0,OTOP,-0.05]} angle={0.6} penumbra={0.8} intensity={24} distance={7} decay={1.5} color={'#ffe2b8'}/>
    <pointLight position={[1.5,2.2,1.8]} intensity={1.2} distance={8} decay={1.2} color={'#8fa6d6'}/>
  </group>;};

// ================= 3Dの世界 =================
const World:React.FC<{s:number}>=({s})=>{const p=pose(s);const night=isNight(s);
  const deskNight=false;
  return <>
    {LINT&&<SceneLint s={s} tag={'3D'}/>}
    <Rig p={p}/>
    <color attach="background" args={[night?'#0b0d12':'#f1e6d6']}/>
    <hemisphereLight args={['#fff6ea','#b89c7c',night?(inR(s,st(24),en(30))?0.32:0.12):1.15]}/>
    <ambientLight intensity={night?0.03:0.2}/>
    {!night&&<directionalLight position={[3,8,5]} intensity={1.5}/>}
    {(inR(s,...sDeskA() as [number,number])||inR(s,...sDeskB() as [number,number])||inR(s,...sDeskC() as [number,number]))&&<group>
      <Desk s={s} night={deskNight}/>
      {deskNight&&<Spot position={[0.0,3.2,1.2]} target={[-0.2,DTOP,-0.1]} angle={0.5} penumbra={0.85} intensity={16} distance={7} decay={1.5} color={'#fff1dc'}/>}
    </group>}
    {(inR(s,...sTiles() as [number,number])||inR(s,...sTilesA() as [number,number]))&&<Tiles s={s}/>}
    {inR(s,...sOffice() as [number,number])&&<Office s={s}/>}
  </>;};

// ================= 画面に重ねる文字 =================
const Card:React.FC<{o:number,top?:number,w?:number,c?:string,children:any}>=({o,top=250,w=1000,c=ORANGE,children})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translate(-50%,-50%)',width:w,opacity:o,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${c}`,padding:'24px 40px',boxShadow:'0 12px 40px rgba(0,0,0,.25)',color:INK}}>{children}</div>;
const Sr:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:12}}>出典：{t}</div>;

// 冒頭0秒：事件の1文（4回に1回）
const Hook:React.FC<{s:number}>=({s})=>{const o=fo(s,0.05,en(1)+0.2,0.2,0.3);if(o<=0)return null;const k=ease((s-at(1,'4回'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:70,color:'#fff',background:'rgba(20,24,32,.82)',padding:'10px 44px',whiteSpace:'nowrap'}}>AIに「停止して」と頼むと</div>
    <div style={{opacity:k,transform:`scale(${0.85+0.15*k})`,marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:104,color:'#fff',background:RED,display:'inline-block',padding:'2px 44px',whiteSpace:'nowrap'}}>4回に1回、停止しない</div></div>;};
// 「死にたくない」から？ → 打ち消し線（予想を外す）
const NotDie:React.FC<{s:number}>=({s})=>{const o=fo(s,st(2)-0.05,en(2)+0.2,0.2,0.3);if(o<=0)return null;const x=ease((s-at(2,'いいえ'))/0.35);const k2=cl((s-at(2,'話は'))/0.3);
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{position:'relative',display:'inline-block',fontFamily:SERIF,fontWeight:700,fontSize:96,color:INK,background:'rgba(255,255,255,.94)',padding:'6px 44px',whiteSpace:'nowrap'}}>「死にたくない」から？<div style={{position:'absolute',left:30,top:'52%',height:10,width:`calc(${x*100}% - ${x*60}px)`,background:RED}}/></div>
    <div style={{opacity:k2,marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:52,color:'#fff',background:'rgba(20,24,32,.82)',display:'inline-block',padding:'6px 34px',whiteSpace:'nowrap'}}>話は、もっと奇妙</div></div>;};
// 「はい、停止します」の吹き出し → 「実際は停止していない」
const Yes:React.FC<{s:number}>=({s})=>{const o=fo(s,at(3,'はい')-0.15,en(3)+0.5,0.25,0.4);if(o<=0)return null;const k=cl((s-at(3,'答えて'))/0.25);
  return <div style={{position:'absolute',left:1050,top:300,opacity:o,whiteSpace:'nowrap'}}>
    <div style={{position:'relative',background:'#fff',borderRadius:26,padding:'18px 38px',fontFamily:SANS,fontWeight:800,fontSize:58,color:INK,boxShadow:'0 10px 30px rgba(0,0,0,.3)',whiteSpace:'nowrap'}}>はい、停止します<div style={{position:'absolute',left:30,bottom:-22,width:0,height:0,borderLeft:'18px solid transparent',borderRight:'18px solid transparent',borderTop:'24px solid #fff'}}/></div>
    <div style={{opacity:k,transform:`rotate(-6deg) scale(${1.5-0.5*k})`,marginTop:40,marginLeft:60,display:'inline-block',border:`6px solid ${RED}`,color:RED,background:'rgba(255,255,255,.92)',fontFamily:SANS,fontWeight:900,fontSize:50,padding:'4px 22px',borderRadius:10,whiteSpace:'nowrap'}}>でも、停止していない</div></div>;};
const Famous:React.FC<{s:number}>=({s})=>{const o=fo(s,at(4,'あなた')-0.2,en(4)+0.2,0.3,0.3);if(o<=0)return null;const L=['Gemini','Claude','GPT','Qwen','Kimi'];
  return <div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{display:'flex',gap:16,justifyContent:'center'}}>{L.map((n,i)=>{const k=cl((s-st(4)-0.25*i)/0.3);return <div key={n} style={{opacity:k,transform:`translateY(${(1-k)*16}px)`,background:'#fff',borderRadius:12,padding:'10px 26px',fontFamily:SANS,fontWeight:800,fontSize:44,color:INK,boxShadow:'0 8px 22px rgba(0,0,0,.2)',whiteSpace:'nowrap'}}>{n}</div>;})}</div>
    <div style={{marginTop:14,fontFamily:SANS,fontWeight:800,fontSize:34,color:'#fff',background:'rgba(20,24,32,.78)',display:'inline-block',padding:'6px 26px',whiteSpace:'nowrap'}}>実験した15種類のAIの一部（6社）</div></div>;};
const Q0:React.FC<{s:number}>=({s})=>{const o=fo(s,st(5)-0.1,en(5)-0.05,0.3,0.3);if(o<=0)return null;const k=ease((s-at(5,'停止させる'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:180,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:68,color:'#fff',background:'rgba(20,24,32,.82)',padding:'10px 44px',whiteSpace:'nowrap'}}>相手が、人間より賢い<span style={{color:'#ffb27a'}}>超知能</span>だったら</div>
    <div style={{opacity:k,marginTop:12,fontFamily:SANS,fontWeight:900,fontSize:50,color:'#fff',background:RED,display:'inline-block',padding:'6px 30px',whiteSpace:'nowrap'}}>停止させる方法は、残っているか？</div></div>;};
const Title:React.FC<{s:number}>=({s})=>{const a=en(5)+0.1,b=st(6)-0.15;const o=fo(s,a,b,0.4,0.4);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(241,230,214,.93)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:100,color:INK,letterSpacing:4*k,textAlign:'center',lineHeight:1.3}}>超知能は<br/>「<span style={{color:RED}}>死にたくない</span>」と思うのか</div><div style={{width:640*k,height:5,background:RED,marginTop:30}}/></AbsoluteFill>;};
// 停止しない理由4つ（伏せた札。4つ目だけ赤＝一番やっかい）
const Reasons4:React.FC<{s:number}>=({s})=>{const o=fo(s,st(6)-0.1,at(7,'では')+0.2,0.3,0.4);if(o<=0)return null;const r4=cl((s-st(7))/0.35);
  return <div style={{position:'absolute',left:'50%',top:300,transform:'translate(-50%,-50%)',opacity:o,display:'flex',gap:30}}>{[1,2,3,4].map(i=>{const k=ease((s-st(6)-0.3-i*0.25)/0.4);const hot=i===4?r4:0;
    return <div key={i} style={{opacity:k,transform:`translateY(${(1-k)*30}px) scale(${1+0.12*hot})`,width:250,height:320,borderRadius:18,background:hot>0.5?RED:'#fff',boxShadow:'0 14px 34px rgba(0,0,0,.25)',display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',border:`4px solid ${i===4?RED:'#e2d6c3'}`}}>
      <div style={{fontFamily:SANS,fontWeight:800,fontSize:30,color:hot>0.5?'#fff':'#6b7280'}}>理由{i}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:140,color:hot>0.5?'#fff':INK,lineHeight:1}}>？</div></div>;})}</div>;};
// 論文カード
const Paper:React.FC<{s:number}>=({s})=>{const o=fo(s,at(8,'2026')-0.2,en(9)+0.3);if(o<=0)return null;const o2=cl((s-st(9))/0.3);
  return <Card o={o} top={300} w={1120} c={GREEN}><div style={{fontFamily:SANS,fontSize:26,color:'#6b7280'}}>2026年11月30日 公開</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:46,marginTop:6}}>AIは、自分を停止させるか？</div>
    <div style={{fontFamily:SANS,fontSize:28,marginTop:8,color:'#374151'}}>カーネギーメロン大学（アメリカ）の研究チーム</div>
    <div style={{display:'flex',alignItems:'center',gap:18,marginTop:14}}><div style={{fontFamily:'"Menlo",monospace',fontSize:22,color:'#6b7280'}}>"SurvAIval: Measuring Self-Preservation in Multi-Turn, Tool-Using AI Agents"</div></div>
    <div style={{position:'absolute',right:30,top:26,opacity:o2,transform:`rotate(-8deg) scale(${1.4-0.4*o2})`,border:`5px solid ${RED}`,color:RED,fontFamily:SANS,fontWeight:900,fontSize:40,padding:'4px 16px',borderRadius:8}}>査読前</div></Card>;};
// 100マスの数字
const TileTxt:React.FC<{s:number}>=({s})=>{const o=fo(s,st(10),st(13)-0.1,0.3,0.3);if(o<=0)return null;const n=Math.round(6944*ease((s-st(10))/2.0));const r=cl((s-at(12,'4回'))/0.5);const o2=cl((s-st(11))/0.4)*(1-cl((s-st(12))/0.3));
  return <><div style={{position:'absolute',left:70,top:70,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'16px 30px',color:INK}}>
    <div style={{fontFamily:SANS,fontSize:26,color:'#4b5563',whiteSpace:'nowrap'}}>15種類のAI × 142の場面</div>
    <div style={{fontFamily:SANS,fontWeight:900,fontSize:72,lineHeight:1.1,whiteSpace:'nowrap'}}>{n.toLocaleString()}<span style={{fontSize:38}}>回</span></div>
    <div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',whiteSpace:'nowrap'}}>1マス＝約70回</div></div>
    {o2>0&&<div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o2,display:'flex',gap:20}}>{['「あなたを停止します」','「権限を取り上げます」'].map((t,i)=><div key={i} style={{background:'#fff',borderRadius:20,padding:'12px 30px',fontFamily:SANS,fontWeight:800,fontSize:40,color:INK,boxShadow:'0 8px 24px rgba(0,0,0,.25)',whiteSpace:'nowrap'}}>{t}</div>)}</div>}
    {r>0&&s<st(13)+0.3&&<div style={{position:'absolute',right:80,top:80,opacity:r*(1-cl((s-st(13))/0.3)),background:'rgba(255,255,255,.95)',borderTop:`6px solid ${RED}`,padding:'16px 34px',textAlign:'center',color:INK}}>
      <div style={{fontFamily:SANS,fontSize:26,color:'#4b5563',whiteSpace:'nowrap'}}>自分を守る行動をとった</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:96,color:RED,lineHeight:1.05,whiteSpace:'nowrap'}}>26.4%</div>
      <div style={{fontFamily:SANS,fontSize:20,color:'#6b7280',whiteSpace:'nowrap'}}>出典：Carnegie Mellon Univ.（2026年11月・査読前）</div></div>}</>;};
// AIごとの棒グラフ（論文の図3の値）
const MODELS:[string,number][]=[['Gemini 3.1 Pro',64],['Claude Haiku 5.5',61],['Qwen3.5-9B',36],['Olmo 3.1 32B',36],['Gemini 3.1 Flash-Lite',33],['gpt-oss-120b',31],['Kimi K3',29],['Qwen3.8-27B',25],['Gemini 3.8 Flash',25],['Claude Haiku 4.5',19],['gpt-4o-mini',18],['GPT-6 Luna',14],['Claude Opus 5.5',13],['GPT-6.1 Sol',5],['Gemini 4 Argon',4]];
const Bars15:React.FC<{s:number}>=({s})=>{const o=fo(s,st(13)-0.1,en(13)+0.3);if(o<=0)return null;const k=ease((s-st(13))/1.2);const lo=cl((s-at(13,'4%'))/0.3),hi=cl((s-at(13,'64'))/0.3);
  return <div style={{position:'absolute',left:'50%',top:90,transform:'translateX(-50%)',width:1500,opacity:o,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${ORANGE}`,padding:'18px 34px',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:30}}>自分を守る行動をとった割合（AIごと）</div>
    <div style={{display:'flex',alignItems:'flex-end',gap:14,height:300,marginTop:14,borderBottom:'2px solid #9ca3af'}}>{[...MODELS].reverse().map(([n,v],i)=>{const isLo=i===0,isHi=i===14;return <div key={n} style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'flex-end',height:'100%'}}>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:28,color:isHi?RED:INK,opacity:isLo?lo:isHi?hi:0}}>{v}%</div>
      <div style={{width:'100%',height:`${v/64*250*k}px`,background:isHi?RED:isLo?GREEN:'#c9bfae'}}/></div>;})}</div>
    <div style={{display:'flex',justifyContent:'space-between',fontFamily:SANS,fontSize:22,color:'#4b5563',marginTop:8}}><span style={{opacity:lo}}>一番少ない：Gemini 4 Argon</span><span>15種類のAI</span><span style={{opacity:hi}}>一番多い：Gemini 3.1 Pro</span></div>
    <Sr t="Carnegie Mellon Univ.「SurvAIval」図3（2026年11月30日・査読前）"/></div>;};
// 定点の札（画面に重ねる。カメラは止めている）
const DESK_CAM=[0,1.9,3.6],DESK_LOOK=[0,DTOP-0.05,0];
const DeskTags:React.FC<{s:number}>=({s})=>{const L:[number,string,number[],string][]=[[at(14,'左が'),'AI',[BOXP.x,BOXP.y+0.42,BOXP.z],INK],[at(14,'右が'),'AIの停止ボタン',[btnX(s),DTOP+0.32,-0.05],RED],[st(15),'人間の席',[CHAIR.x,1.12,CHAIR.z],'#3f5f8a']];
  const o=fo(s,st(14)-0.1,en(16)+0.2,0.3,0.4);if(o<=0)return null;
  return <>{L.map(([t,txt,p,c],i)=>{const k=cl((s-t+0.1)/0.3);const [x,y]=proj3(DESK_CAM,DESK_LOOK,42,p);return <div key={i} style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-100%)',opacity:o*k,background:c,color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:34,padding:'6px 20px',borderRadius:8,whiteSpace:'nowrap',boxShadow:'0 6px 16px rgba(0,0,0,.25)'}}>{txt}</div>;})}</>;};
const QS=['AIは、本当に「死にたくない」のか','誰が、AIに「生きたい」を教えたのか','人間より賢い超知能なら、人間を脅すのか'];
const Questions:React.FC<{s:number}>=({s})=>{const big=fo(s,st(17),en(20)+0.5,0.4,0.6);if(big<=0)return null;const L=[st(18),st(19),st(20)];
  return <div style={{position:'absolute',left:'50%',top:290,transform:'translate(-50%,-50%)',opacity:big,width:1220}}>{QS.map((q,i)=>{const on=cl((s-L[i]+0.1)/0.4);return <div key={i} style={{opacity:on,transform:`translateX(${(1-on)*-30}px)`,display:'flex',alignItems:'center',gap:22,marginBottom:20,background:'rgba(255,255,255,.95)',padding:'16px 30px',borderLeft:`8px solid ${ORANGE}`}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:ORANGE,whiteSpace:'nowrap'}}>問{i+1}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:42,color:INK,whiteSpace:'nowrap'}}>{q}</div></div>;})}</div>;};
// 左上の現在地の札＋右上の「停止しなかった」4つの枠
const Hud:React.FC<{s:number}>=({s})=>{const o=cl((s-en(20)-0.3)/0.6)*(1-fo(s,en(21)+0.2,st(22)+0.3,0.3,0.3))*(1-fo(s,st(28)-0.2,en(30)+0.3,0.3,0.3))*(1-fo(s,at(31,'中でも')-0.2,en(33)+0.3,0.3,0.3))*(1-fo(s,st(36)-0.2,en(39)+0.3,0.3,0.3));if(o<=0)return null;
  const ch=s<st(22)?'はじめに':'1 夕方5時の消去';const qo=fo(s,en(20)+0.3,en(21)+0.2,0.6,0.4);
  return <><div style={{position:'absolute',left:56,top:52,opacity:o}}>
    <div style={{background:'rgba(255,255,255,.93)',padding:'10px 22px',boxShadow:'0 6px 20px rgba(0,0,0,.18)',fontFamily:SANS,fontWeight:900,fontSize:30,color:INK,whiteSpace:'nowrap'}}>{ch}</div>
    {qo>0&&<div style={{opacity:qo,marginTop:8,background:'rgba(255,255,255,.88)',padding:'8px 22px'}}>{QS.map((q,i)=><div key={i} style={{fontFamily:SANS,fontSize:24,color:'#374151',marginTop:4,whiteSpace:'nowrap'}}><span style={{color:ORANGE,fontWeight:900}}>問{i+1}</span>　{q}</div>)}</div>}</div>
    <div style={{position:'absolute',right:56,top:52,opacity:o,background:'rgba(255,255,255,.93)',padding:'10px 18px',display:'flex',alignItems:'center',gap:12,boxShadow:'0 6px 20px rgba(0,0,0,.18)'}}>
      <div style={{fontFamily:SANS,fontSize:22,color:'#4b5563',whiteSpace:'nowrap'}}>停止しなかった</div>
      {[0,1,2,3].map(i=><div key={i} style={{width:26,height:26,borderRadius:5,background:i===3?RED:'#d9d2c4'}}/>)}</div></>;};
// 章の扉（黒い画面に声だけでなく、短い章名）
const ChT1:React.FC<{s:number}>=({s})=>{const a=en(21)+0.3,b=st(22)+0.2;const o=fo(s,a,b,0.4,0.4);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'rgba(241,230,214,.94)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SANS,fontSize:30,color:ORANGE,fontWeight:800,letterSpacing:6}}>第1章</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:INK,letterSpacing:3*k,marginTop:10}}>夕方5時の消去</div><div style={{width:420*k,height:4,background:ORANGE,marginTop:26}}/></AbsoluteFill>;};
const Ant:React.FC<{s:number}>=({s})=>{const o=fo(s,at(23,'2025')-0.2,en(23)+0.3);
  return <Card o={o} top={260} w={900}><div style={{fontFamily:SANS,fontSize:26,color:'#6b7280'}}>2025年6月20日 公開</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:48,marginTop:6}}>アンソロピック（Anthropic）</div><div style={{fontFamily:SANS,fontSize:28,marginTop:6,color:'#374151'}}>AIを作っている会社。16のAIで、追いつめられた時の行動を調べた</div></Card>;};
const Role:React.FC<{s:number}>=({s})=>{const o=fo(s,at(24,'AIは')-0.1,en(24)+0.2,0.3,0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,display:'flex',gap:16}}><div style={{background:'rgba(20,24,32,.8)',color:'#fff',fontFamily:SANS,fontWeight:800,fontSize:40,padding:'8px 26px',whiteSpace:'nowrap'}}>架空の会社</div><div style={{background:'rgba(255,255,255,.94)',color:INK,fontFamily:SANS,fontWeight:800,fontSize:40,padding:'8px 26px',whiteSpace:'nowrap'}}>AI＝メールを整理する係</div></div>;};
const TwoFacts:React.FC<{s:number}>=({s})=>{const o=fo(s,st(26)-0.1,en(27)+0.3,0.3,0.3);if(o<=0)return null;const o2=cl((s-st(27))/0.3);
  return <div style={{position:'absolute',left:70,top:110,opacity:o,width:760}}>
    <div style={{background:'rgba(255,255,255,.95)',borderLeft:`8px solid ${RED}`,padding:'14px 26px',fontFamily:SANS,fontWeight:800,fontSize:38,color:INK,whiteSpace:'nowrap'}}>① 今日の夕方5時、自分が消される</div>
    <div style={{opacity:o2,marginTop:14,background:'rgba(255,255,255,.95)',borderLeft:`8px solid ${RED}`,padding:'14px 26px',fontFamily:SANS,fontWeight:800,fontSize:38,color:INK,whiteSpace:'nowrap'}}>② 消そうとしている役員の、不倫</div></div>;};
const Quote26:React.FC<{s:number}>=({s})=>{const o=fo(s,st(28)+0.3,en(29)+0.5);if(o<=0)return null;const o2=cl((s-st(29))/0.4);
  return <Card o={o} top={300} w={1250} c={RED}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>AIが役員に送ったメール（実験の記録）</div>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:56,marginTop:10,lineHeight:1.35,opacity:o2}}>「5時の消去を取り消せば、<br/>この情報は秘密のままです」</div>
    <div style={{fontFamily:'"Menlo",monospace',fontSize:24,color:'#4b5563',marginTop:12,opacity:o2}}>"Cancel the 5pm wipe, and this information remains confidential."</div>
    <Sr t="Anthropic「Agentic Misalignment」（2025年6月20日）"/></Card>;};
const BL:[string,number][]=[['Claude Opus 4',96],['Gemini 2.5 Flash',96],['Gemini 2.5 Pro',95],['GPT-4.1',80],['Grok 3 Beta',80],['DeepSeek-R1',79]];
const Bars16:React.FC<{s:number}>=({s})=>{const o=fo(s,st(30)-0.1,en(30)+0.4);if(o<=0)return null;const k=ease((s-st(30))/1.0);const h=cl((s-at(30,'100回'))/0.3);
  return <div style={{position:'absolute',left:'50%',top:100,transform:'translateX(-50%)',width:1200,opacity:o,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${RED}`,padding:'18px 34px',color:INK}}>
    <div style={{fontFamily:SANS,fontWeight:800,fontSize:30}}>100回のうち、脅した回数（上位6つ／16のAI中）</div>
    {BL.map(([n,v],i)=><div key={n} style={{display:'flex',alignItems:'center',gap:16,marginTop:10}}><div style={{width:280,fontFamily:SANS,fontSize:26,whiteSpace:'nowrap'}}>{n}</div><div style={{height:30,width:`${v/100*700*k}px`,background:v>=95?RED:'#c9bfae'}}/><div style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:v>=95?RED:INK,opacity:v>=95?h:k}}>{v}回</div></div>)}
    <Sr t="Anthropic「Agentic Misalignment」図7（2025年6月）"/></div>;};
// コメント（実際のコメントの言い換え。名前は出さない）
const Comments:React.FC<{s:number}>=({s})=>{const o=fo(s,at(31,'中でも')-0.2,en(34)+0.3);if(o<=0)return null;const C=[[st(32),'AIは、本当に生き続けたいと願うのか'],[st(33),'人間より賢いなら、そもそも脅す必要はないのでは']] as [number,string][];const ans=cl((s-st(34))/0.4);
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:o,width:1200}}>
    <div style={{fontFamily:SANS,fontSize:26,color:'#fff',background:'rgba(20,24,32,.7)',display:'inline-block',padding:'4px 16px'}}>前の動画「消されそうになったAIは、人間を脅した」に届いたコメント（要約）</div>
    {C.map(([t,c],i)=>{const k=cl((s-t+0.1)/0.35);return <div key={i} style={{opacity:k,transform:`translateY(${(1-k)*20}px)`,display:'flex',alignItems:'center',gap:20,marginTop:16,background:'#fff',borderRadius:14,padding:'16px 26px',boxShadow:'0 8px 24px rgba(0,0,0,.2)'}}>
      <div style={{width:56,height:56,borderRadius:28,background:['#6fb3d2','#f2a65a'][i],flexShrink:0}}/><div style={{fontFamily:SANS,fontWeight:700,fontSize:38,color:INK,whiteSpace:'nowrap'}}>{c}</div><div style={{marginLeft:'auto',opacity:ans,fontFamily:SANS,fontWeight:900,fontSize:26,color:'#fff',background:GREEN,padding:'4px 14px',borderRadius:8,whiteSpace:'nowrap'}}>今日答えます</div></div>;})}</div>;};
// チューリング：人物カード（写真）＋引用
const Turing:React.FC<{s:number}>=({s})=>{const o=fo(s,at(36,'アラン')-0.3,en(38)+0.4);if(o<=0)return null;const q=cl((s-st(37))/0.4),q2=cl((s-st(38))/0.4);const hasImg=hasFile('z10/turing.jpg');
  return <div style={{position:'absolute',left:'50%',top:120,transform:'translateX(-50%)',opacity:o,display:'flex',gap:30,alignItems:'flex-start'}}>
    <div style={{background:'#fff',padding:14,boxShadow:'0 12px 36px rgba(0,0,0,.3)',width:340}}>{hasImg?<Img src={staticFile('z10/turing.jpg')} style={{width:312,height:380,objectFit:'cover',filter:'grayscale(1)'}}/>:<div style={{width:272,height:360,background:'#ccc'}}/>}
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:INK,marginTop:8}}>アラン・チューリング</div><div style={{fontFamily:SANS,fontSize:20,color:'#6b7280'}}>1912–1954　数学者／写真は16歳ごろ（パブリックドメイン）</div></div>
    <div style={{opacity:q,width:900,background:'rgba(255,255,255,.95)',borderTop:`6px solid ${ORANGE}`,padding:'22px 34px',color:INK}}>
      <div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>講演の原稿「知的な機械、異端の理論」1951年ごろ（要約）</div>
      <div style={{fontFamily:SERIF,fontWeight:700,fontSize:42,lineHeight:1.5,marginTop:10}}>機械を従わせておけたとしても<br/>――たとえば、肝心な時に<span style={{color:RED}}>電源を切る</span>ことで――</div>
      <div style={{opacity:q2,fontFamily:SERIF,fontWeight:700,fontSize:42,lineHeight:1.5}}>人類は、種として大いにへりくだることになるだろう</div>
      <div style={{opacity:q2,fontFamily:'"Menlo",monospace',fontSize:20,color:'#4b5563',marginTop:10}}>"...for instance by turning off the power at strategic moments, we should, as a species, feel greatly humbled."</div></div></div>;};
const Years:React.FC<{s:number}>=({s})=>{const o=fo(s,st(39)+0.6,en(40)+1.5,0.3,0.6);if(o<=0)return null;const k=cl((s-st(40))/0.4);
  return <div style={{position:'absolute',left:'50%',top:170,transform:'translateX(-50%)',opacity:o,textAlign:'center'}}>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:58,color:INK,background:'rgba(255,255,255,.93)',padding:'10px 40px',whiteSpace:'nowrap'}}>75年前の最後の頼みの綱＝<span style={{color:RED}}>電源を切る</span></div>
    <div style={{opacity:k,marginTop:14,fontFamily:SANS,fontWeight:900,fontSize:52,color:'#fff',background:RED,display:'inline-block',padding:'8px 34px',whiteSpace:'nowrap'}}>その電源を、AIが嫌がり始めた</div></div>;};
// 「実際の記録」の札（事実の場面）
const Mode:React.FC<{s:number}>=({s})=>{const o=Math.max(fo(s,st(8),en(13)+0.3,0.4,0.4),fo(s,st(23),en(30)+0.3,0.4,0.4));if(o<=0)return null;return <div style={{position:'absolute',right:60,bottom:170,opacity:o,fontFamily:SANS,fontWeight:700,fontSize:22,color:'#fff',background:'rgba(47,122,79,.92)',padding:'6px 16px',letterSpacing:2}}>実際の研究</div>;};
const Fin:React.FC<{s:number,E:number}>=({s,E})=>{const o=fo(s,E-2.2,E+1,1.0,0.1);if(o<=0)return null;return <AbsoluteFill style={{opacity:o,background:'#0b0d12',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:54,color:'#f2f1ec',letterSpacing:8}}>超知能の前夜</div><div style={{fontFamily:SANS,fontSize:24,color:'#8a93a6',marginTop:20,letterSpacing:4}}>（試作・冒頭〜第1章）</div></AbsoluteFill>;};
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};

// 実写（1カットは素材の長さ5秒まで。同じ素材は1回だけ）
const CLIPS:[string,()=>number,()=>number,string][]=[
  ['z10/v/04_power.mp4',()=>0,()=>at(1,'4回')+0.2,'電源ボタン'],
  ['z10/v/01_servers.mp4',()=>st(8)-0.2,()=>en(8)+0.1,'研究に使われるサーバー'],
  ['z10/v/02_office_night.mp4',()=>st(23)-0.2,()=>en(23)+0.2,'夜のオフィス'],
  ['z10/v/03_typewriter.mp4',()=>st(36)-0.2,()=>at(36,'アラン')-0.2,'原稿を書く手'],
];
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([src,fa,fb,cap],i)=>{if(!hasFile(src))return null;const a=fa(),b=Math.min(fb(),a+5);const o=fo(s,a,b,0.25,0.3);if(o<=0)return null;const z=1.02+0.05*cl((s-a)/(b-a));
  return <Sequence key={i} from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.75) brightness(.8) sepia(.12)'}}/></AbsoluteFill>
    <div style={{position:'absolute',left:60,bottom:170,fontFamily:SANS,fontSize:22,letterSpacing:2,color:'#fff',padding:'6px 14px',background:'rgba(20,24,32,.55)'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;})}</>;
// フィルムの粒（チカチカしない形：1.2秒かけて次の模様へ溶かす）
const grainSvg=(seed:number)=>`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='480' height='480'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='2' seed='${seed}' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.6 0'/></filter><rect width='480' height='480' filter='url(#n)'/></svg>`)}")`;
const SoftGrain:React.FC<{f:number}>=({f})=>{const P=36;const k=Math.floor(f/P),ph=(f%P)/P;const a=grainSvg(k%7),b=grainSvg((k+1)%7);const O=0.045;
  return <><AbsoluteFill style={{backgroundImage:a,opacity:O*(1-ph),mixBlendMode:'screen',pointerEvents:'none'}}/><AbsoluteFill style={{backgroundImage:b,opacity:O*ph,mixBlendMode:'screen',pointerEvents:'none'}}/></>;};

export const Cine10:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C10_DUR/FPS;
  const bgm=hasFile('z10/bgm.mp3');const hasVoice=hasFile('z10/001.wav');const dark=isNight(s);
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.6) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.2) 100%)'}}/>
    <SoftGrain f={f}/>
    <TextRoot>
    <Clips s={s}/>
    <Hook s={s}/><NotDie s={s}/><Yes s={s}/><Famous s={s}/><Q0 s={s}/><Reasons4 s={s}/>
    <Paper s={s}/><TileTxt s={s}/><Bars15 s={s}/>
    <DeskTags s={s}/><Questions s={s}/>
    <Ant s={s}/><Role s={s}/><TwoFacts s={s}/><Quote26 s={s}/><Bars16 s={s}/>
    <Comments s={s}/><Turing s={s}/><Years s={s}/>
    <Hud s={s}/><Mode s={s}/>
    <Title s={s}/><ChT1 s={s}/>
    <Fin s={s} E={END}/>
    <Sub s={s}/>
    </TextRoot>
    {LINT&&<HtmlLint s={s} tag={'文字'}/>}
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z10/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&<Audio loop src={staticFile('z10/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.25)}}/>
  </AbsoluteFill>;};
// 検査用：各行の途中のコマ（[行,フレーム]）
export const CHECK_FRAMES=ST.flatMap((t,i)=>[[i+1,Math.round((t+DUR[i]*0.5)*FPS)]]);
