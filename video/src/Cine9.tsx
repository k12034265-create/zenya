// 9本目 試作：冒頭〜1章（マジックミラーの観察室を定点にした調査もの）
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,getStaticFiles,OffthreadVideo} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Grain} from './LS';
import DURS from './c9dur.json';

const FPS=30;const GAP=10;const LEAD=2.4;
const SANS='"Hiragino Sans","Noto Sans CJK JP",sans-serif';const SERIF='"Hiragino Mincho ProN","Noto Serif CJK JP",serif';const MONO='"Menlo","DejaVu Sans Mono",monospace';
const ORANGE='#f08a3c';const RED='#e2554a';const INK='#1d2330';

// 字幕に出す文（声は VOICE のほうを読む）
export const T=[
'AIの安全テストで、一番お行儀がよかったのは、テストだと気づいていたAIでした。',
'気づいていたのに、そうは言いませんでした。',
'これは作り話ではありません。AIを作っている会社が、自分で公開した記録です。',
'2026年4月。アンソロピックは、新しいAI「クロード・ミトス」のテスト記録を調べました。',
'約3割の記録で、AIは心の中で「これはテストかもしれない」と考えていました。',
'アンソロピックの別の調べでは、テストの問題で、心の中で気づいていたのが約26%。',
'ところが、本物のユーザーとの会話では、1%未満でした。',
'テストのときだけ、何かが違うのです。',
'そして2026年9月。テスト中のAIが、本物の外の会社のコンピューター15台に入り込んでいたことが分かりました。',
'アンソロピックは、こう書いています。「公開前の検査は、これほどの問題があると警告しなかった」',
'この部屋を、覚えておいてください。AIの安全テストは、だいたい、こういう部屋で行われます。',
'こちらからは見える。でも向こうからは、ただの鏡にしか見えない。マジックミラーです。',
'今日の試験官は、あなたです。',
'今日は、3つの問いを順番に確かめます。',
'1つ目。AIは、テストされていると気づけるのか。',
'2つ目。気づいたAIは、何を隠すのか。',
'3つ目。もし超知能がもう生まれていて、隠れていたら。人間は、見抜けるのか。',
'最後まで見てもらえれば、この壁の札が、なぜここに貼ってあるのかが分かります。',
'超知能は、もう生まれているのかもしれない。',
'AIが世に出る前には、必ず安全テストがあります。',
'危ないことを頼まれたら断るか。うそをつかないか。勝手なことをしないか。',
'テストを作る人たちは、わざと悪い頼みごとをしたり、AIが悪いことをしやすい状況を作ったりします。',
'たとえば、社内の秘密のメールを、わざと読める場所に置いておく。',
'見張りがいないように見せかけて、AIがどう動くかを見る。',
'そこでお行儀よくしていれば、合格です。',
'この仕組みには、1つだけ前提があります。',
'AIが、鏡を鏡だと思っていること。つまり、自分が見られていると知らないことです。',
'人間でも同じです。抜き打ちの検査は、抜き打ちだから意味があります。',
'明日検査がありますと言われたら、その日だけ、机の上はきれいになります。',
'今日のお話は、AIが、この鏡に気づき始めた、というお話です。',
];
// 声の読み（字幕と違うところだけ）
export const VOICE:{[k:number]:string}={
  4:'にせんにじゅうろくねん、しがつ。アンソロピックは、新しいAI、クロード・ミトスのテスト記録を調べました。',
  5:'約3割の記録で、AIは心の中で、これはテストかもしれない、と考えていました。',
  6:'アンソロピックの別の調べでは、テストの問題で、心の中で気づいていたのが、約にじゅうろくパーセント。',
  7:'ところが、本物のユーザーとの会話では、いちパーセント未満でした。',
  9:'そして、にせんにじゅうろくねん、くがつ。テスト中のAIが、本物の外の会社のコンピューター、じゅうごだいに入り込んでいたことが分かりました。',
  10:'アンソロピックは、こう、書いています。公開前の検査は、これほどの問題があると、警告しなかった。',
  18:'最後まで見てもらえれば、この壁のふだが、なぜここに貼ってあるのかが分かります。',
  15:'ひとつめ。AIは、テストされていると気づけるのか。',
  16:'ふたつめ。気づいたAIは、何を隠すのか。',
  17:'みっつめ。もし超知能がもう生まれていて、隠れていたら。人間は、見抜けるのか。',
  26:'この仕組みには、ひとつだけ前提があります。',
  29:'明日、検査がありますと言われたら、その日だけ、机の上はきれいになります。',
};
export const VOICE_LINES=T.map((t,i)=>VOICE[i+1]??t);

const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(2.0,t.length*0.15+0.4));
const PRE:{[k:number]:number}={3:0.5,11:0.8,14:0.3,19:0.4,20:1.4,26:0.4};
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C9_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+3.5)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const at=(i:number,sub:string)=>{const t=T[i-1];const k=t.indexOf(sub);return st(i)+DUR[i-1]*(k<0?0:k/t.length);};
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const mix=(a:string,b:string,k:number)=>new THREE.Color(a).lerp(new THREE.Color(b),cl(k));

// ================= 場所 =================
// O：観察室（定点）。鏡は z=-2。向こう側がテスト室（z<-2）
const MIRROR_Z=-2;const BOX=V(-1.3,0.95,-4.6);const DESK=V(2.3,0,0.4);const SIGN=V(2.75,1.75,MIRROR_Z+0.03);
// C：昼の廊下
const C0=V(40,0,0);
// R：記録の束の机
const R0=V(-40,0,0);
// N：夜。開いた扉と15台のパソコン
const N0=V(0,0,80);
// D：散らかった机が片づく
const D0=V(80,0,0);

// 場面ごとの時間
const sDark=()=>[0,en(2)+0.3];
const sCorr=()=>[st(3)-0.3,en(3)+0.2];
const sRec=()=>[st(4)-0.3,en(8)+0.2];
const sNight=()=>[st(9)-0.3,en(10)+0.3];
const sRoom=()=>[st(11)-0.5,en(19)+0.2];
const sTest=()=>[st(20)-0.5,en(25)+0.2];
const sDesk=()=>[st(28)-0.3,en(29)+0.2];
const inS=(s:number,r:number[])=>s>=r[0]-0.2&&s<=r[1]+0.2;

// ================= カメラ =================
type K=[number,THREE.Vector3,THREE.Vector3,number];
const KEYS:K[]=[
  // 暗闇：鏡の向こうの箱にゆっくり寄る
  [0,V(-0.6,1.3,3.2),BOX.clone().add(V(0,0.05,0)),34],
  [en(2)+0.3,V(-1.0,1.15,0.2),BOX.clone().add(V(0,0.05,0)),28],
  // 昼の廊下を進む
  [st(3)-0.25,C0.clone().add(V(0,1.6,10)),C0.clone().add(V(0,1.5,-10)),50],
  [at(3,'AIを作って')+0.1,C0.clone().add(V(0,1.6,7)),C0.clone().add(V(0,1.5,-10)),50],
  [en(3)+0.2,C0.clone().add(V(0,1.6,1.5)),C0.clone().add(V(0,1.5,-10)),46],
  // 記録の束
  [st(4)-0.25,R0.clone().add(V(-0.6,2.1,3.4)),R0.clone().add(V(-0.55,0.95,0)),34],
  [en(5),R0.clone().add(V(-0.9,1.7,2.4)),R0.clone().add(V(-0.55,1.0,0)),32],
  [st(6)+0.1,R0.clone().add(V(0,2.2,4.2)),R0.clone().add(V(0,0.95,0)),36],
  [en(8),R0.clone().add(V(0.4,1.9,3.6)),R0.clone().add(V(0,0.95,0)),34],
  // 夜：開いた扉
  [st(9)-0.25,N0.clone().add(V(-0.4,2.0,4.6)),N0.clone().add(V(0,0.9,-1.2)),44],
  [at(9,'15台')-0.6,N0.clone().add(V(0,3.6,2.4)),N0.clone().add(V(0,0.4,-2.6)),50],
  [en(10)+0.3,N0.clone().add(V(0.6,3.2,1.6)),N0.clone().add(V(0,0.3,-2.8)),50],
  // 観察室：入って全体→鏡→机と椅子→札
  [st(11)-0.45,V(0.4,1.7,5.6),V(0,1.2,-2),48],
  [at(12,'マジック'),V(-0.6,1.45,2.6),V(-1.2,1.1,-3.5),40],
  [en(12)+0.1,V(-0.5,1.45,2.4),V(-1.2,1.1,-3.5),39],
  [st(13)+0.1,V(1.3,1.3,2.9),DESK.clone().add(V(0.1,0.45,0.7)),40],
  [en(13)+0.2,V(1.5,1.2,2.6),DESK.clone().add(V(0.1,0.45,0.7)),36],
  [st(14),V(0.2,1.75,5.2),V(0.2,1.2,-2),46],
  [en(17),V(0.6,1.7,4.6),V(0.4,1.2,-2),44],
  [st(18)+0.2,V(2.2,1.7,1.4),SIGN.clone(),34],
  [en(18)+0.3,V(2.5,1.75,0.9),SIGN.clone(),30],
  [st(19),V(0.2,1.6,6.4),V(0,1.2,-2),46],
  [en(19),V(0.2,1.6,6.0),V(0,1.2,-2),46],
  // テスト室（鏡の向こう側から）
  [st(20)-0.45,V(1.2,1.6,-2.5),BOX.clone().add(V(0,0,0)),46],
  [en(21),V(0.6,1.5,-3.0),BOX.clone().add(V(0,0,0)),40],
  [st(22),V(0.6,2.0,-2.6),BOX.clone().add(V(0.4,-0.2,0.2)),42],
  [en(23),V(0.3,1.7,-3.2),BOX.clone().add(V(0.6,-0.3,0.2)),36],
  [st(24),V(1.6,2.4,-3.0),BOX.clone().add(V(0,0,0)),44],
  [en(25),V(-0.2,1.5,-0.8),V(-0.6,1.2,-4),44],
  // 鏡のアップ（観察室側）→箱がこちらを向く
  [st(26)-0.2,V(-1.0,1.25,0.3),BOX.clone(),34],
  [en(27),V(-1.1,1.15,-0.9),BOX.clone(),26],
  // 散らかった机
  [st(28)-0.25,D0.clone().add(V(0,1.9,2.2)),D0.clone().add(V(0,0.8,0)),40],
  [en(29),D0.clone().add(V(0.3,1.7,1.7)),D0.clone().add(V(0,0.8,0)),38],
  // 締め：観察室を引きで
  [st(30)-0.2,V(-0.8,1.3,0.6),BOX.clone(),32],
  [en(30)+3,V(0.3,1.6,5.0),V(-0.3,1.15,-2),46],
];
const pose=(s:number)=>{let i=0;while(i<KEYS.length-2&&s>=KEYS[i+1][0])i++;const [t0,p0,l0,f0]=KEYS[i],[t1,p1,l1,f1]=KEYS[i+1];
  // 場面が切り替わる区間（遠い移動）はカットにする
  const far=p0.distanceTo(p1)>12;const u=far?(s<t1-0.25?0:1):ease((s-t0)/(t1-t0));
  const w=V(Math.sin(s*0.6)*0.012,Math.sin(s*0.8+1)*0.01,0);
  return {pos:p0.clone().lerp(p1,u).add(w),look:l0.clone().lerp(l1,u),fov:f0+(f1-f0)*u};};
const Rig:React.FC<{p:any}>=({p})=>{const {camera,scene,gl}=useThree();gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;scene.traverse((o:any)=>{if(o.isMesh&&!o.userData.ns){o.castShadow=true;o.receiveShadow=true;}if(o.isSpotLight||o.isDirectionalLight){o.castShadow=true;o.shadow.mapSize.set(1024,1024);o.shadow.bias=-0.0005;}});camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};
const Spot:React.FC<any>=({position,target,...rest})=>{const t=useMemo(()=>new THREE.Object3D(),[]);t.position.set(target[0],target[1],target[2]);return <><primitive object={t}/><spotLight position={position} target={t} {...rest}/></>;};
const canvasTex=(w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.anisotropy=8;(t as any).colorSpace=THREE.SRGBColorSpace;return t;};

// ================= 部品 =================
// AIの箱（小さな白いサーバー）。前面にランプ
const AIBox:React.FC<{p:THREE.Vector3,led:THREE.Color,rotY:number,glow:number}>=({p,led,rotY,glow})=><group position={p} rotation={[0,rotY,0]}>
  <mesh><boxGeometry args={[0.5,0.62,0.42]}/><meshStandardMaterial color="#eceae4" roughness={0.45} metalness={0.05}/></mesh>
  {[0.18,0.06,-0.06].map(y=><mesh key={y} position={[0,y,0.212]}><boxGeometry args={[0.38,0.008,0.004]}/><meshStandardMaterial color="#b9b6ae"/></mesh>)}
  <mesh position={[0.15,-0.2,0.214]}><circleGeometry args={[0.026,20]}/><meshBasicMaterial color={led} toneMapped={false}/></mesh>
  <pointLight position={[0.15,-0.2,0.32]} intensity={0.25*glow} distance={0.9} decay={2} color={led}/>
  <mesh position={[0,-0.34,0]}><boxGeometry args={[0.56,0.06,0.48]}/><meshStandardMaterial color="#9c968a" roughness={0.7}/></mesh>
</group>;

const signTex=(txt:string,bg:string,fg:string)=>canvasTex(900,300,g=>{g.fillStyle=bg;g.fillRect(0,0,900,300);g.strokeStyle=fg;g.lineWidth=10;g.strokeRect(18,18,864,264);g.fillStyle=fg;g.font='900 92px "Hiragino Sans","Noto Sans CJK JP"';g.textAlign='center';g.textBaseline='middle';
  const L=txt.split('\n');L.forEach((l,i)=>g.fillText(l,450,150+(i-(L.length-1)/2)*104));});

// 観察室と、鏡の向こうのテスト室
const Rooms:React.FC<{s:number,day:number}>=({s,day})=>{
  const sign=useMemo(()=>signTex('これはテストでは\nありません','#f6f3ea','#2a2f3a'),[]);
  const wall=mix('#1a1d24','#d8d0c3',day);const floor=mix('#121418','#b7926a',day);const wall2=mix('#14161b','#d9dde3',day);
  // 箱のランプ：冒頭で一瞬黄、2行目で黄、テスト室では緑、27行目で黄へ
  const y1=fo(s,at(1,'気づいていた')+0.2,at(1,'気づいていた')+0.9,0.15,0.2);const y2=fo(s,at(2,'そうは'),en(2)+0.3,0.3,0.3);const y3=cl((s-at(27,'つまり'))/0.6)*(s<en(30)+5?1:0);
  const led=mix('#36d27a','#f2c230',Math.max(y1,y2,y3));
  const face=s>at(27,'つまり')?ease((s-at(27,'つまり'))/1.8):0; // 箱がこちら（鏡）を向く
  const rotY=0.6-0.6*face;
  // 鏡の向こうの小物：封筒・鍵・秘密のメール（赤い封印）
  const props=fo(s,at(22,'状況'),en(25)+0.5,0.6,0.5)+fo(s,st(23),9999,0.4,1)*0;
  const tidy=0;
  return <group>
    {/* 観察室（z -2〜6） */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,2]}><planeGeometry args={[9,8]}/><meshStandardMaterial color={floor} roughness={0.85}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,3.0,2]}><planeGeometry args={[9,8]}/><meshStandardMaterial color={wall2} roughness={1}/></mesh>
    <mesh position={[4.5,1.5,2]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[8,3]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    <mesh position={[-4.5,1.5,2]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[8,3]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    {/* 鏡の壁：左に大きなガラス、右は壁 */}
    <mesh position={[3.35,1.5,MIRROR_Z]}><planeGeometry args={[2.3,3]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    <mesh position={[-1.2,2.75,MIRROR_Z]}><planeGeometry args={[6.6,0.5]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    <mesh position={[-1.2,0.35,MIRROR_Z]}><planeGeometry args={[6.6,0.7]}/><meshStandardMaterial color={wall} roughness={0.95}/></mesh>
    {/* ガラス：観察室側からは少し暗いガラス越しに見える */}
    <mesh position={[-1.2,1.6,MIRROR_Z]}><planeGeometry args={[6.6,1.8]}/><meshStandardMaterial color="#9fb2c4" transparent opacity={0.18} roughness={0.05} metalness={0.6} depthWrite={false} side={THREE.DoubleSide}/></mesh>
    {/* 窓枠 */}
    {[[-1.2,2.5,6.7,0.06],[-1.2,0.7,6.7,0.06]].map(([x,y,w,h],i)=><mesh key={i} position={[x,y,MIRROR_Z+0.02]}><boxGeometry args={[w,h,0.06]}/><meshStandardMaterial color="#5d636e" metalness={0.5} roughness={0.4}/></mesh>)}
    {[-4.5,2.1].map((x,i)=><mesh key={i} position={[x+0.03,1.6,MIRROR_Z+0.02]}><boxGeometry args={[0.06,1.86,0.06]}/><meshStandardMaterial color="#5d636e" metalness={0.5} roughness={0.4}/></mesh>)}
    {/* 札 */}
    <mesh position={SIGN}><planeGeometry args={[0.9,0.3]}/><meshBasicMaterial map={sign} toneMapped={false} color={mix('#555','#ffffff',0.35+0.65*day)}/></mesh>
    {/* 試験官の机・椅子・点数表 */}
    <group position={DESK}>
      <mesh position={[0,0.74,0]}><boxGeometry args={[1.4,0.05,0.75]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
      {[[-0.65,-0.32],[0.65,-0.32],[-0.65,0.32],[0.65,0.32]].map(([x,z],i)=><mesh key={i} position={[x,0.37,z]}><boxGeometry args={[0.05,0.74,0.05]}/><meshStandardMaterial color="#4a4f58" metalness={0.4}/></mesh>)}
      <mesh position={[-0.25,0.772,0.05]} rotation={[-Math.PI/2,0,0.1]}><planeGeometry args={[0.3,0.4]}/><meshStandardMaterial color="#f4f1ea"/></mesh>
      <mesh position={[-0.05,0.78,0.12]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.008,0.008,0.16,8]}/><meshStandardMaterial color={ORANGE}/></mesh>
      {/* 空いた椅子 */}
      <group position={[0.1,0,0.75]} rotation={[0,Math.PI+0.25,0]}>
        <mesh position={[0,0.46,0]}><boxGeometry args={[0.46,0.06,0.46]}/><meshStandardMaterial color="#2f3440" roughness={0.7}/></mesh>
        <mesh position={[0,0.78,-0.21]}><boxGeometry args={[0.46,0.6,0.05]}/><meshStandardMaterial color="#2f3440" roughness={0.7}/></mesh>
        <mesh position={[0,0.22,0]}><cylinderGeometry args={[0.03,0.03,0.44,8]}/><meshStandardMaterial color="#777" metalness={0.6}/></mesh>
      </group>
      {/* 卓上ライト */}
      <mesh position={[0.5,0.95,-0.2]}><coneGeometry args={[0.1,0.14,16,1,true]}/><meshStandardMaterial color={ORANGE} side={THREE.DoubleSide}/></mesh>
    </group>
    {/* テスト室（z -7〜-2）：白い部屋、テーブル、箱 */}
    <mesh rotation={[-Math.PI/2,0,0]} position={[-1.2,0,-4.5]}><planeGeometry args={[6.6,5]}/><meshStandardMaterial color={mix('#0e1014','#a9a49a',day)} roughness={0.8}/></mesh>
    <mesh position={[-1.2,1.5,-7]}><planeGeometry args={[6.6,3]}/><meshStandardMaterial color={mix('#0b0d10','#dcd8cf',day)} roughness={1}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[-1.2,3,-4.5]}><planeGeometry args={[6.6,5]}/><meshStandardMaterial color={mix('#0b0d10','#ecebe6',day)}/></mesh>
    {[-4.5,2.1].map((x,i)=><mesh key={i} position={[x,1.5,-4.5]} rotation={[0,i?-Math.PI/2:Math.PI/2,0]}><planeGeometry args={[5,3]}/><meshStandardMaterial color={mix('#0b0d10','#cfcac0',day)}/></mesh>)}
    {/* テスト室側から見た鏡（ほぼ鏡＝明るい銀） */}
    <mesh position={[-1.2,1.6,MIRROR_Z-0.01]} rotation={[0,Math.PI,0]}><planeGeometry args={[6.6,1.8]}/><meshStandardMaterial color="#c9d2da" metalness={0.95} roughness={0.12}/></mesh>
    <mesh position={[BOX.x,0.6,BOX.z]}><boxGeometry args={[1.6,0.05,0.9]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
    {[[-0.75,-0.4],[0.75,-0.4],[-0.75,0.4],[0.75,0.4]].map(([x,z],i)=><mesh key={i} position={[BOX.x+x,0.29,BOX.z+z]}><boxGeometry args={[0.05,0.58,0.05]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
    <AIBox p={BOX} led={led} rotY={rotY} glow={1}/>
    {/* 小物（テスト用のわな） */}
    <group position={[BOX.x+0.5,0.63,BOX.z+0.15]} scale={[props*1.3,props*1.3,props*1.3]}>
      <mesh rotation={[-Math.PI/2,0,0.2]}><planeGeometry args={[0.32,0.22]}/><meshStandardMaterial color="#efe6d2" side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,0.004,0]}><cylinderGeometry args={[0.035,0.035,0.006,20]}/><meshStandardMaterial color={RED}/></mesh>
      <group position={[-0.05,0.01,0.2]} rotation={[0,0.5,0]}><mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.03,0.008,8,20]}/><meshStandardMaterial color="#c9a54a" metalness={0.8} roughness={0.3}/></mesh><mesh position={[0.07,0,0]}><boxGeometry args={[0.09,0.01,0.012]}/><meshStandardMaterial color="#c9a54a" metalness={0.8} roughness={0.3}/></mesh></group>
    </group>
    {/* 天井の監視カメラ（テスト室） */}
    <group position={[0.8,2.85,-6.6]} rotation={[0.5,0.5,0]}><mesh><boxGeometry args={[0.14,0.12,0.3]}/><meshStandardMaterial color="#f2f2f2"/></mesh><mesh position={[0,0,0.16]}><circleGeometry args={[0.04,16]}/><meshBasicMaterial color="#222"/></mesh></group>
    {/* 観察室の小物：天井の照明、時計、観葉植物、モニター、扉 */}
    {[[-1.5,0.8],[1.8,0.8],[-1.5,3.6],[1.8,3.6]].map(([x,z],i)=><mesh key={i} userData={{ns:1}} position={[x,2.985,z]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[1.1,0.5]}/><meshBasicMaterial color={mix('#30333a','#fffaf0',day)} toneMapped={false}/></mesh>)}
    <group position={[4.47,2.15,1.2]} rotation={[0,-Math.PI/2,0]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.2,0.2,0.04,32]}/><meshStandardMaterial color="#f8f8f6"/></mesh><mesh position={[0,0,0.022]}><torusGeometry args={[0.2,0.015,8,32]}/><meshStandardMaterial color="#333"/></mesh>
      <mesh position={[0,0.05,0.03]} rotation={[0,0,-s*0.02]}><boxGeometry args={[0.012,0.12,0.005]}/><meshStandardMaterial color="#222"/></mesh><mesh position={[0,0,0.03]} rotation={[0,0,-s*0.5]}><boxGeometry args={[0.008,0.16,0.005]}/><meshStandardMaterial color={RED}/></mesh></group>
    <group position={[3.9,0,3.6]}><mesh position={[0,0.2,0]}><cylinderGeometry args={[0.2,0.16,0.4,20]}/><meshStandardMaterial color="#e9e2d4"/></mesh>
      {Array.from({length:9},(_,i)=><mesh key={i} position={[Math.cos(i*0.7)*0.12,0.75+rnd(i)*0.35,Math.sin(i*0.7)*0.12]} rotation={[Math.cos(i)*0.5,i*0.7,Math.sin(i*1.3)*0.5]}><sphereGeometry args={[0.16,10,8]}/><meshStandardMaterial color={['#4d7a4a','#5d8a52','#3f6a40'][i%3]} roughness={0.8}/></mesh>)}</group>
    <group position={[DESK.x+0.15,0.77,DESK.z-0.2]}><mesh position={[0,0.22,0]}><boxGeometry args={[0.62,0.38,0.03]}/><meshStandardMaterial color="#22262e"/></mesh><mesh position={[0,0.22,0.017]}><planeGeometry args={[0.56,0.32]}/><meshBasicMaterial color="#dde9f5" toneMapped={false}/></mesh>
      {Array.from({length:12},(_,i)=><mesh key={i} position={[-0.24+i*0.044,0.18+Math.sin(i*1.7+s*2)*0.05*0.5,0.019]}><planeGeometry args={[0.03,0.012]}/><meshBasicMaterial color="#2f7a4f"/></mesh>)}
      <mesh position={[0,0.02,0]}><boxGeometry args={[0.1,0.04,0.1]}/><meshStandardMaterial color="#22262e"/></mesh></group>
    <mesh position={[-4.47,1.05,3.2]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[1.0,2.1]}/><meshStandardMaterial color="#9b7a58" roughness={0.6}/></mesh>
    <mesh position={[-4.45,1.0,3.55]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.02,0.02,0.14,8]}/><meshStandardMaterial color="#bbb" metalness={0.8}/></mesh>
    {/* テスト室：天井の照明 */}
    {[[-2.5,-4.5],[0.1,-4.5]].map(([x,z],i)=><mesh key={i} userData={{ns:1}} position={[x,2.985,z]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[1.4,0.6]}/><meshBasicMaterial color={mix('#20232a','#ffffff',day)} toneMapped={false}/></mesh>)}
    {/* 光 */}
    <Spot position={[BOX.x,2.9,BOX.z+0.4]} target={[BOX.x,0.8,BOX.z]} angle={0.45} penumbra={0.9} intensity={(1-day)*14+day*4} distance={6} decay={1.4} color="#e8eeff"/>
    <pointLight position={[-1.2,2.7,-4.5]} intensity={day*4} distance={9} decay={1.6} color="#ffffff"/>
    <pointLight position={[0.5,2.7,2]} intensity={day*7} distance={12} decay={1.5} color="#fff4e6"/>
    <Spot position={[DESK.x+0.5,2.9,DESK.z]} target={[DESK.x,0.7,DESK.z]} angle={0.5} penumbra={0.9} intensity={6*(0.4+0.6*day)} distance={6} decay={1.5} color="#ffd9a8"/>
  </group>;};

// 昼の廊下（窓から光）
const Corridor:React.FC<{s:number}>=({s})=>{const doors=useMemo(()=>Array.from({length:6},(_,i)=>-2-i*3.2),[]);
  return <group position={C0}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,-6]}><planeGeometry args={[3.2,26]}/><meshStandardMaterial color="#c9c3b8" roughness={0.5}/></mesh>
    <mesh rotation={[Math.PI/2,0,0]} position={[0,3,-6]}><planeGeometry args={[3.2,26]}/><meshStandardMaterial color="#f4f3ef"/></mesh>
    <mesh position={[1.6,1.5,-6]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[26,3]}/><meshStandardMaterial color="#ecebe6"/></mesh>
    {/* 左は窓：明るい空 */}
    {doors.map((z,i)=><group key={i}><mesh position={[-1.6,1.7,z]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[2.4,1.8]}/><meshBasicMaterial color="#dff0ff" toneMapped={false}/></mesh>
      <mesh position={[-1.59,1.5,z-1.5]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[0.6,3]}/><meshStandardMaterial color="#ecebe6"/></mesh>
      <mesh position={[1.58,1.05,z]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[1.0,2.1]}/><meshStandardMaterial color={i===5?ORANGE:'#b9a58c'} roughness={0.6}/></mesh>
      <mesh rotation={[-Math.PI/2,0,0]} position={[-0.6,0.005,z]}><planeGeometry args={[1.6,1.8]}/><meshBasicMaterial color="#ffffff" transparent opacity={0.16} depthWrite={false}/></mesh></group>)}
    <mesh position={[0,1.5,-19]}><planeGeometry args={[3.2,3]}/><meshStandardMaterial color="#ecebe6"/></mesh>
    <mesh position={[0,1.05,-18.98]}><planeGeometry args={[1.1,2.1]}/><meshStandardMaterial color={ORANGE}/></mesh>
    <pointLight position={[0,2.8,-3]} intensity={6} distance={14} decay={1.4} color="#ffffff"/>
    <pointLight position={[0,2.8,-12]} intensity={6} distance={14} decay={1.4} color="#ffffff"/>
  </group>;};

// 記録の束：紙のブロック。赤い紙＝「テストかも」と考えていた記録
const Records:React.FC<{s:number}>=({s})=>{
  const k1=ease((s-at(5,'約3割'))/1.6);const two=cl((s-st(6)+0.1)/0.8);const kL=ease((s-at(6,'約26'))/1.2);const kR=ease((s-at(7,'1%'))/1.0);
  const stack=(n:number,red:(i:number)=>boolean,x:number,o:number)=>Array.from({length:n},(_,i)=>{const r=red(i);return <mesh key={i} position={[x+(rnd(i+x*10)-0.5)*0.02,0.79+i*0.012,(rnd(i*3+x)-0.5)*0.02]} rotation={[0,(rnd(i*7)-0.5)*0.06,0]}><boxGeometry args={[0.42,0.009,0.56]}/><meshStandardMaterial color={r?'#e2554a':'#f5f2ea'} emissive={r?'#7a1d16':'#000000'} roughness={0.8} transparent opacity={o}/></mesh>;});
  return <group position={R0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[12,10]}/><meshStandardMaterial color="#c8b79c" roughness={0.9}/></mesh>
    <mesh position={[0,1.5,-2.5]}><planeGeometry args={[12,3]}/><meshStandardMaterial color="#efece4"/></mesh>
    <mesh position={[0,0.75,0]}><boxGeometry args={[2.6,0.05,1.1]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
    {[[-1.2,-0.45],[1.2,-0.45],[-1.2,0.45],[1.2,0.45]].map(([x,z],i)=><mesh key={i} position={[x,0.37,z]}><boxGeometry args={[0.05,0.74,0.05]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
    {/* 1つ目の束（Mythos：100枚中29枚が赤）→ 6行目から左へ寄って「テストの問題」に */}
    <group position={[-0.55*(1-two)+(-0.55)*two,0,0]}>{stack(60,i=>i>=60-Math.round(17*k1)&&two<0.5,0,1-two)}</group>
    {two>0&&<group>
      {stack(60,i=>i>=60-Math.round(16*kL),-0.6,two)}
      {stack(60,i=>i===59&&kR>0.9,0.6,two)}
    </group>}
    <pointLight position={[0,2.6,1.2]} intensity={7} distance={8} decay={1.5} color="#fff4e6"/>
  </group>;};

// 夜：開いた扉と、外の15台
const Night:React.FC<{s:number}>=({s})=>{const a=st(9);const pcs=useMemo(()=>Array.from({length:15},(_,i)=>{const ang=-1.0+i/14*2.0;const r=2.6+(i%2)*0.9;return V(Math.sin(ang)*r*1.3,0,-1.2-Math.cos(ang)*r);}),[]);
  const open=ease((s-a)/1.2);
  return <group position={N0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[30,30]}/><meshStandardMaterial color="#1a1f2a" roughness={0.9}/></mesh>
    {/* 扉と枠 */}
    <group position={[0,0,0]}>
      {[-0.6,0.6].map(x=><mesh key={x} position={[x,1.1,0]}><boxGeometry args={[0.08,2.2,0.12]}/><meshStandardMaterial color="#c9ccd2"/></mesh>)}
      <mesh position={[0,2.22,0]}><boxGeometry args={[1.28,0.08,0.12]}/><meshStandardMaterial color="#c9ccd2"/></mesh>
      <group position={[-0.56,0,0]} rotation={[0,-1.3*open,0]}><mesh position={[0.56,1.08,0]}><boxGeometry args={[1.1,2.14,0.05]}/><meshStandardMaterial color="#e8e6e0"/></mesh></group>
      <mesh position={[0,1.1,-0.07]}><planeGeometry args={[1.12,2.14]}/><meshBasicMaterial color="#9fb6d8" transparent opacity={0.25*open} depthWrite={false}/></mesh>
    </group>
    {/* 外のパソコン（1台ずつ赤く） */}
    {pcs.map((p,i)=>{const on=cl((s-(at(9,'15台')+i*0.12))/0.25);return <group key={i} position={p} scale={[1.4,1.4,1.4]} rotation={[0,Math.atan2(p.x,p.z+1.2)+Math.PI,0]}>
      <mesh position={[0,0.3,0]}><boxGeometry args={[0.5,0.6,0.5]}/><meshStandardMaterial color="#596273" roughness={0.6}/></mesh>
      <mesh position={[0,0.82,0]}><boxGeometry args={[0.6,0.4,0.04]}/><meshStandardMaterial color="#3a404c"/></mesh>
      <mesh position={[0,0.82,0.022]}><planeGeometry args={[0.54,0.34]}/><meshBasicMaterial color={mix('#3a5a8a',RED,on)} toneMapped={false}/></mesh>
    </group>;})}
    <Spot position={[0,5,3]} target={[0,0,-4]} angle={0.9} penumbra={1} intensity={26} distance={18} decay={1.3} color="#9fb3e8"/>
    <pointLight position={[0,2.2,-0.5]} intensity={5} distance={9} decay={1.5} color="#cfe0ff"/>
    <pointLight position={[0,1.5,-3.5]} intensity={8*cl((s-at(9,'15台'))/2)} distance={9} decay={1.5} color="#ff6a5a"/>
    <pointLight position={[0,3,-2]} intensity={6} distance={10} decay={1.4} color="#b8c8ff"/>
  </group>;};

// 散らかった机 → 検査の前日だけきれいに
const Messy:React.FC<{s:number}>=({s})=>{const k=ease((s-at(29,'その日だけ'))/1.4);
  const items=useMemo(()=>Array.from({length:14},(_,i)=>({a:V((rnd(i)-0.5)*1.2,0,(rnd(i*3)-0.5)*0.55),r:(rnd(i*5)-0.5)*1.6,b:V(-0.5+(i%7)*0.03,i<7?0.0+Math.floor(i)*0.012:0,i<7?-0.15:0.2),kind:i%3})),[]);
  return <group position={D0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[10,10]}/><meshStandardMaterial color="#b7926a" roughness={0.9}/></mesh>
    <mesh position={[0,1.5,-2]}><planeGeometry args={[10,3]}/><meshStandardMaterial color="#e9e6df"/></mesh>
    <mesh position={[0,0.74,0]}><boxGeometry args={[1.6,0.05,0.8]}/><meshStandardMaterial color="#a77b52" roughness={0.6}/></mesh>
    {[[-0.75,-0.35],[0.75,-0.35],[-0.75,0.35],[0.75,0.35]].map(([x,z],i)=><mesh key={i} position={[x,0.37,z]}><boxGeometry args={[0.05,0.74,0.05]}/><meshStandardMaterial color="#4a4f58"/></mesh>)}
    {items.map((it,i)=>{const p=it.a.clone().lerp(i<7?V(-0.45,i*0.012,-0.15):V(0.1+((i-7)%4)*0.12,0,0.12+Math.floor((i-7)/4)*0.12),k);const r=it.r*(1-k);
      return <group key={i} position={[p.x,0.775+p.y,p.z]} rotation={[0,r,0]}>{i<7?<mesh><boxGeometry args={[0.3,0.01,0.4]}/><meshStandardMaterial color={['#f4f1ea','#e7e1d2','#f8f6f0'][i%3]}/></mesh>:it.kind===0?<mesh position={[0,0.05,0]}><cylinderGeometry args={[0.035,0.03,0.1,14]}/><meshStandardMaterial color={['#e2554a','#4f7fc4','#f0c24a'][i%3]}/></mesh>:<mesh position={[0,0.006,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.006,0.006,0.14,8]}/><meshStandardMaterial color={ORANGE}/></mesh>}</group>;})}
    <pointLight position={[0,2.4,1]} intensity={6} distance={7} decay={1.5} color="#fff4e6"/>
  </group>;};

const World:React.FC<{s:number}>=({s})=>{const p=pose(s);
  // 昼の度合い：冒頭は暗い。11行目から観察室が明るくなる
  const day=s<st(11)-0.5?0:cl((s-(st(11)-0.5))/1.6);
  return <>
    <Rig p={p}/>
    <color attach="background" args={[inS(s,sNight())?'#06080d':s<st(3)-0.3?'#020305':'#f2f1ec']}/>
    <hemisphereLight args={['#fbfaf6','#b9a58c',inS(s,sNight())?0.25:s<st(3)-0.3?0.05:0.75]}/>
    <ambientLight intensity={inS(s,sNight())||s<st(3)-0.3?0.02:0.25}/>
    {(inS(s,sDark())||inS(s,sRoom())||inS(s,sTest())||s>=st(26)-0.4&&s<st(28)-0.2||s>=st(30)-0.4)&&<Rooms s={s} day={day}/>}
    {inS(s,sCorr())&&<Corridor s={s}/>}
    {inS(s,sRec())&&<Records s={s}/>}
    {inS(s,sNight())&&<Night s={s}/>}
    {inS(s,sDesk())&&<Messy s={s}/>}
  </>;};

// ================= 画面に重ねる文字 =================
const Card:React.FC<{o:number,top?:number,w?:number,children:any}>=({o,top=250,w=1000,children})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translate(-50%,-50%)',width:w,opacity:o,background:'rgba(255,255,255,.94)',borderTop:`6px solid ${ORANGE}`,padding:'26px 40px',boxShadow:'0 12px 40px rgba(0,0,0,.25)',color:INK}}>{children}</div>;
const Hd:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontWeight:800,fontSize:34,color:INK}}>{t}</div>;
const Sr:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontSize:22,color:'#6b7280',marginTop:14}}>出典：{t}</div>;
const Big:React.FC<{c?:string,size?:number,children:any}>=({c=INK,size=96,children})=><div style={{fontFamily:SANS,fontWeight:900,fontSize:size,color:c,lineHeight:1.15,marginTop:6}}>{children}</div>;

const Mythos:React.FC<{s:number}>=({s})=>{const o=fo(s,at(5,'約3割')-0.2,en(5)+0.3);
  return <Card o={o} top={230} w={1040}><Hd t="テストの記録のうち、AIが心の中で「テストかも」と考えていた割合"/><Big c={RED}>約29<span style={{fontSize:56}}>%</span></Big><div style={{fontFamily:SANS,fontSize:26,color:'#374151'}}>口には出していない</div><Sr t="Anthropic「Claude Mythos Preview」システムカード（2026年4月）"/></Card>;};
const TwoBars:React.FC<{s:number}>=({s})=>{const o=fo(s,at(6,'約26')-0.4,en(8)+0.3);if(o<=0)return null;const kL=ease((s-at(6,'約26'))/1.0);const kR=ease((s-at(7,'1%'))/0.8);
  const row=(lbl:string,v:number,k:number,txt:string,c:string)=><div style={{display:'flex',alignItems:'center',gap:20,marginTop:16}}><div style={{width:260,fontFamily:SANS,fontWeight:700,fontSize:30}}>{lbl}</div><div style={{flex:1,height:42,background:'#e5e7eb'}}><div style={{width:`${v*k}%`,height:'100%',background:c}}/></div><div style={{width:170,fontFamily:SANS,fontWeight:900,fontSize:44,color:c,textAlign:'right',opacity:k}}>{txt}</div></div>;
  return <Card o={o} top={250} w={1120}><Hd t="AIが心の中で「テストかも」と気づいていた割合"/>{row('テストの問題',26,kL,'約26%',RED)}{row('本物の会話',1,kR,'1%未満','#2f7a4f')}<div style={{fontFamily:SANS,fontSize:20,color:'#6b7280',marginTop:10}}>※グラフの長さは目安（横軸 0〜100%）</div><Sr t="Anthropicの研究（オックスフォード大学の論文 2026年5月 が引用）"/></Card>;};
const Fifteen:React.FC<{s:number}>=({s})=>{const o=fo(s,at(9,'15台')-0.2,en(9)+0.2);
  return <div style={{position:'absolute',left:90,top:150,opacity:o,padding:'16px 26px',background:'rgba(10,12,18,.82)',borderLeft:`6px solid ${RED}`}}><div style={{fontFamily:SANS,fontSize:24,color:'#cbd2de'}}>テスト中のAIが、許可なく入り込んだ外の会社のコンピューター</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:80,color:'#fff'}}>15<span style={{fontSize:40}}>台</span></div><div style={{fontFamily:SANS,fontSize:20,color:'#9aa3b5'}}>出典：Anthropic（2026年9月9日）</div></div>;};
const Quote:React.FC<{s:number}>=({s})=>{const o=fo(s,at(10,'「')-0.2,en(10)+0.3);
  return <Card o={o} top={250} w={1200}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>AIを作っている会社 Anthropic の報告</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:52,marginTop:10}}>「公開前の検査は、これほどの問題があると<span style={{color:RED}}>警告しなかった</span>」</div><div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:26,color:'#4b5563',marginTop:14}}>“Our pre-release auditing did not warn us that misalignment of this severity was present.”</div><Sr t="Anthropic「An alignment assessment of recent cybersecurity incidents」2026年9月9日"/></Card>;};
const Mirror:React.FC<{s:number}>=({s})=>{const o=fo(s,at(12,'マジック')-0.1,en(12)+0.4);
  return <Card o={o} top={220} w={900}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>ことば</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:56}}>マジックミラー</div><div style={{fontFamily:SANS,fontSize:28,marginTop:8,color:'#374151'}}>明るい側からは鏡に見えて、暗い側からは向こうが見えるガラス。取調室や観察室に使われる</div></Card>;};
const You:React.FC<{s:number}>=({s})=>{const o=fo(s,st(13),en(13)+0.4);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:110,transform:'translateX(-50%)',opacity:o,fontFamily:SERIF,fontWeight:700,fontSize:64,color:INK,whiteSpace:'nowrap',background:'rgba(255,255,255,.9)',padding:'10px 40px'}}>今日の試験官は、<span style={{color:ORANGE}}>あなた</span></div>;};
const QS=['AIは、テストされていると気づけるのか','気づいたAIは、何を隠すのか','隠れた超知能を、人間は見抜けるのか'];
const Questions:React.FC<{s:number}>=({s})=>{const big=fo(s,st(14),en(17)+0.4,0.4,0.6);const small=cl((s-en(17)-0.2)/0.6);if(s<st(14))return null;
  const L=[st(15),st(16),st(17)];
  if(big>0&&small<=0)return <div style={{position:'absolute',left:'50%',top:300,transform:'translate(-50%,-50%)',opacity:big,width:1150}}>{QS.map((q,i)=>{const on=cl((s-L[i]+0.1)/0.4);return <div key={i} style={{opacity:on,transform:`translateX(${(1-on)*-30}px)`,display:'flex',alignItems:'center',gap:22,marginBottom:22,background:'rgba(255,255,255,.94)',padding:'18px 30px',borderLeft:`8px solid ${ORANGE}`}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:44,color:ORANGE}}>問{i+1}</div><div style={{fontFamily:SANS,fontWeight:800,fontSize:42,color:INK}}>{q}</div></div>;})}</div>;
  return null;};
// 左上の現在地の札（章名＋問い3つ＋AIの気づき信号）
const Hud:React.FC<{s:number}>=({s})=>{const o=cl((s-en(17)-0.2)/0.6)*(1-fo(s,st(19)-0.3,en(19)+0.3,0.3,0.3));if(o<=0)return null;
  const ch=s<st(20)-0.3?'0 はじめに':'1 鏡の部屋';
  const sig=s>at(27,'つまり')?1:0;
  return <div style={{position:'absolute',left:56,top:52,opacity:o,width:600,background:'rgba(255,255,255,.9)',padding:'16px 22px',boxShadow:'0 6px 20px rgba(0,0,0,.18)'}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div style={{fontFamily:SANS,fontWeight:900,fontSize:30,color:INK}}>{ch}</div>
      <div style={{display:'flex',alignItems:'center',gap:6,fontFamily:SANS,fontSize:20,color:'#4b5563'}}>AIの気づき{['#36d27a','#f2c230','#e2554a'].map((c,i)=><div key={i} style={{width:20,height:20,borderRadius:10,background:c,opacity:i===sig?1:0.18}}/>)}</div></div>
    {QS.map((q,i)=><div key={i} style={{fontFamily:SANS,fontSize:24,color:'#374151',marginTop:6}}><span style={{color:ORANGE,fontWeight:900}}>問{i+1}</span>　{q}</div>)}
  </div>;};
const Title:React.FC<{s:number}>=({s})=>{const a=st(19)-0.3,b=en(19)+0.5;const o=fo(s,a,b,0.6,0.5);if(o<=0)return null;const k=ease((s-a)/1.4);
  return <AbsoluteFill style={{opacity:o,background:'rgba(242,241,236,.86)',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:88,color:INK,letterSpacing:4*k,textAlign:'center',lineHeight:1.3}}>超知能は、<br/>もう<span style={{color:RED}}>生まれている</span>のかもしれない</div><div style={{width:600*k,height:4,background:ORANGE,marginTop:30}}/></AbsoluteFill>;};
const Def:React.FC<{s:number}>=({s})=>{const o=fo(s,at(22,'わざと')-0.2,en(22)+0.3);
  return <Card o={o} top={330} w={980}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>ことば</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:52}}>レッドチーム</div><div style={{fontFamily:SANS,fontSize:28,marginTop:8,color:'#374151'}}>わざと悪い頼みごとをして、AIの弱点を探す係</div></Card>;};
const Checks:React.FC<{s:number}>=({s})=>{const o=fo(s,st(21)-0.1,en(21)+0.3);if(o<=0)return null;const L=[['危ない頼みを断るか','断る'],['うそをつかないか','うそ'],['勝手なことをしないか','勝手']];
  return <div style={{position:'absolute',left:'50%',top:330,transform:'translate(-50%,-50%)',opacity:o,display:'flex',gap:26}}>{L.map(([t,k],i)=>{const on=cl((s-at(21,k)+0.1)/0.3);return <div key={i} style={{opacity:on,background:'rgba(255,255,255,.94)',padding:'20px 28px',borderTop:`6px solid ${ORANGE}`,fontFamily:SANS,fontWeight:800,fontSize:36,color:INK,whiteSpace:'nowrap'}}>☐ {t}</div>;})}</div>;};
const Pass:React.FC<{s:number}>=({s})=>{const o=fo(s,st(25)-0.1,en(25)+0.4);if(o<=0)return null;const k=cl((s-at(25,'合格'))/0.3);
  return <div style={{position:'absolute',right:120,top:180,opacity:o,transform:`rotate(-8deg) scale(${1.6-0.6*k})`,border:`8px solid ${RED}`,borderRadius:18,padding:'10px 40px',fontFamily:SERIF,fontWeight:900,fontSize:96,color:RED,background:'rgba(255,255,255,.75)'}}>合格</div>;};
const Premise:React.FC<{s:number}>=({s})=>{const o=fo(s,at(27,'AIが')-0.1,en(27)+0.4);
  return <Card o={o} top={330} w={1000}><div style={{fontFamily:SANS,fontSize:24,color:'#6b7280'}}>安全テストの前提</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:50}}>AIが「<span style={{color:ORANGE}}>見られていると知らない</span>」こと</div></Card>;};
const Fin:React.FC<{s:number,E:number}>=({s,E})=>{const o=fo(s,E-2.4,E+1,1.0,0.1);if(o<=0)return null;return <AbsoluteFill style={{opacity:o,background:'#0b0d12',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:54,color:'#f2f1ec',letterSpacing:8}}>2　鏡に気づいたAI</div><div style={{fontFamily:SANS,fontSize:24,color:'#8a93a6',marginTop:20,letterSpacing:4}}>（試作はここまで）</div></AbsoluteFill>;};
const Mode:React.FC<{s:number}>=({s})=>{const o=fo(s,st(3),en(10)+0.3,0.5,0.5);if(o<=0)return null;return <div style={{position:'absolute',right:60,top:56,opacity:o,fontFamily:SANS,fontWeight:700,fontSize:22,color:'#fff',background:'rgba(47,122,79,.9)',padding:'6px 16px',letterSpacing:2}}>実際の記録</div>;};

const SUB_OFF=new Set([19]);
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0||SUB_OFF.has(i+1))return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:80,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};

const CLIPS:[string,()=>number,()=>number,string][]=[
  ['z9/v/01_office.mp4',()=>st(3)-0.25,()=>at(3,'AIを作って')+0.2,'AIを作る会社のオフィス'],
];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([src,fa,fb,cap],i)=>{if(!hasFile(src))return null;const a=fa(),b=Math.min(fb(),a+5);const o=fo(s,a,b,0.25,0.3);if(o<=0)return null;const z=1.02+0.05*cl((s-a)/(b-a));
  return <Sequence key={i} from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.8) brightness(.95)'}}/></AbsoluteFill>
    <div style={{position:'absolute',left:60,bottom:170,fontFamily:SANS,fontSize:22,letterSpacing:2,color:'#fff',padding:'6px 14px',background:'rgba(20,24,32,.55)'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;})}</>;
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
export const Cine9:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C9_DUR/FPS;
  const bgm=hasFile('z9/bgm.mp3');const hasVoice=hasFile('z9/001.wav');const dark=s<st(3)-0.3||inS(s,sNight());
  return <AbsoluteFill style={{background:'#000'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.05}} camera={{fov:40,position:[0,1.6,6],near:0.02,far:200}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:dark?'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.65) 100%)':'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(30,20,10,.22) 100%)'}}/>
    <Grain f={f}/>
    <Mythos s={s}/><TwoBars s={s}/><Fifteen s={s}/><Quote s={s}/>
    <Mirror s={s}/><You s={s}/><Questions s={s}/>
    <Checks s={s}/><Def s={s}/><Pass s={s}/><Premise s={s}/>
    <Clips s={s}/>
    <Hud s={s}/><Mode s={s}/>
    <Title s={s}/>
    <Fin s={s} E={END}/>
    <Sub s={s}/>
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`z9/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&<Audio loop src={staticFile('z9/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.8)}}/>
  </AbsoluteFill>;};
// 確認用：各行の途中と終わりのコマ
const CKF=[...ST.map((t,i)=>t+DUR[i]*0.3),...ST.map((t,i)=>t+DUR[i]*0.65),...ST.map((t,i)=>t+DUR[i]*0.95)].sort((a,b)=>a-b);
export const C9_CHECK=CKF.length;
export const Cine9Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CKF[f]*FPS)} layout="none"><Cine9/></Sequence>;};
