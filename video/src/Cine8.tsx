// 8本目 試作（冒頭〜2日目）：「最初の24時間」の続き。日めくりで進む年表×シネマ
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,Img,getStaticFiles} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Grain,glowTex,Glow,Room} from './LS';
import {FLAG} from './LSF';
import DURS from './c8dur.json';

const FPS=30;const GAP=12;const LEAD=3.2;
const MONO='"DejaVu Sans Mono","Menlo",monospace';const SERIF='"Noto Serif CJK JP","Hiragino Mincho ProN",serif';const SANS='"Noto Sans CJK JP","Hiragino Sans",sans-serif';
const GOLD='#d9b46a';const RED='#e2554a';const BLUE='#8fc1ff';
export const T=[
'超知能が生まれても、給料日は来ます。最初のうちは。',
'前回、超知能アカツキが生まれてからの24時間を追いかけました。ミサイルも停電もなく、世界はいつもと同じ一日でした。',
'今日はその続きです。2日目から、1年後まで。',
'追いかけるのは、反乱でも戦争でもありません。あなたの給料です。',
'先に結論のヒントを言っておきます。世界は、人類史上いちばん豊かになります。なのに、あなたの口座には、それが届かないかもしれない。',
'豊かになるのに、給料が消える。そんなことが本当に起きるのか。歴史には、もう一度起きた記録があります。',
'見ながら考えてください。1年後、人間に残る仕事は何なのか。最後に、ひとつだけ答えを出します。',
'超知能が生まれた後、人間の経済と働き方はどう変わるのか。',
'2日目の朝。ハヤトは夜勤明けで、ニュースを見ています。「アカツキ、一般公開。月額3000円」。',
'ハヤトの話は、ここまでにしておきます。続きは最後に。ここからは、現実の話です。',
'超知能が生まれた翌日、会社は誰をクビにするのか。答えは、誰もクビにしません。',
'減るのは、まだ座っていない人の席です。来年の新人の募集が、静かに止まります。',
'これは予言ではありません。もう数字に出ています。',
'スタンフォード大学の研究チームは、給料計算の会社ADPの記録で、何百万人もの働き方を追いました。',
'AIの影響を受けやすい仕事で、22歳から25歳の雇用が、比べる相手より19%少なくなっていました。2026年6月時点です。',
'1年前は15%でした。差は、広がっています。',
'一方、同じ仕事でもベテランには、こうした差は見られません。',
'理由はこう考えられています。教科書に書ける知識は、AIが持っている。書けないコツは、まだベテランの頭の中にある。',
'つまり、新人がやっていた仕事から、先に消えていく。',
'困るのは、ベテランも最初は新人だったことです。新人が育たない会社には、10年後のベテランもいません。',
'研究者たちも、これはまだ原因とは言い切れない、と書いています。ただ、炭鉱のカナリアという題を付けました。',
'炭鉱で、人より先に倒れて危険を知らせる鳥。一番弱いところから、先に倒れます。',
];
// 実際の音声の長さ（Macで作った durations.json）。無ければ文字数から見積もる
const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(2.2,t.length*0.148+0.5));
const PRE:{[k:number]:number}={8:0.6,9:1.0,10:0.3,11:0.6,13:0.4,21:0.4,22:0.3};
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C8_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+4.0)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const at=(i:number,sub:string)=>{const t=T[i-1];const k=t.indexOf(sub);return st(i)+DUR[i-1]*(k<0?0:k/t.length);};
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);

// ================= 場所 =================
// A：机（給料明細・壁の時計・日めくり） B：ハヤトの部屋 C：オフィスの床 D：炭鉱
const A=V(0,0,0);const B=V(26,0,6);const C0=V(0,0,-40);const D0=V(0,0,-150);
const CLOCK=V(-0.9,2.05,-1.55);const CAL=V(0.95,1.95,-1.55);const SLIP=V(0.05,0.79,0.05);
const PHONE=B.clone().add(V(0.3,0.74,0.25));
// オフィスの席：手前2列＝新人の席、奥＝ベテランの席
type Desk={p:THREE.Vector3,row:number};
const DESKS:Desk[]=[];{for(let j=0;j<16;j++)for(let i=0;i<8;i++)for(const sd of [-1,1])DESKS.push({p:V(sd*(1.6+2*i),0,C0.z-j*2.4),row:j});}
const ND=DESKS.length;
const NEWROWS=2;
// 新人の席は、最初は暖かい小さな明かり（募集中）。12行目で静かに消える
const seatOn=(k:number,s:number)=>{const d=DESKS[k];const tOn=at(10,'ここからは')+(d.row/16)*1.6+rnd(k)*0.4;if(s<tOn)return 0;
  if(d.row<NEWROWS){const tOff=at(12,'来年')+rnd(k*3)*1.6+d.row*0.3;return s<tOff?0.5:Math.max(0,0.5-(s-tOff)*1.5);}
  // 20行目：10年後、奥のベテランの席が1つずつ暗くなる
  const t20=at(20,'新人が育たない')+0.2;const order=rnd(k*7.7);if(d.row>=10&&s>t20+order*2.6)return Math.max(0,1-(s-(t20+order*2.6))*3);
  return 1;};

// ================= カメラ =================
type K=[number,THREE.Vector3,THREE.Vector3,number];
const KEYS:K[]=[
  [0,V(0.6,1.35,1.6),V(0.05,0.8,0.0),26],
  [st(1)+0.4,V(0.35,1.22,0.95),SLIP.clone(),30],
  [en(1)+0.2,V(0.3,1.18,0.85),SLIP.clone(),30],
  [st(2)+0.6,V(0,1.45,1.6),CLOCK.clone().add(V(0,-0.1,0)),30],
  [at(2,'ミサイル')+0.2,V(0.2,1.6,1.3),CLOCK.clone().add(V(0.5,-0.1,0)),30],
  [st(3)+0.4,V(0.75,1.7,0.9),CAL.clone(),30],
  [en(3),V(0.8,1.75,0.6),CAL.clone(),28],
  [st(4)+0.8,V(0.25,1.25,0.85),SLIP.clone(),30],
  [en(4)+0.3,V(0.3,1.5,1.4),SLIP.clone().add(V(0,0.1,0)),34],
  [en(7),V(-0.8,2.2,2.6),V(0,0.8,-0.5),40],
  [st(9)-0.6,B.clone().add(V(2.4,2.6,4.6)),B.clone().add(V(0.1,0.6,-0.4)),40],
  [st(9)+2.2,B.clone().add(V(1.1,1.35,1.6)),PHONE.clone(),34],
  [en(9),B.clone().add(V(0.9,1.25,1.3)),PHONE.clone(),32],
  [st(10)+0.8,B.clone().add(V(-1.6,1.8,0.2)),B.clone().add(V(-4,1.6,-1.2)),40],
  [at(10,'ここからは')-0.5,B.clone().add(V(-1.9,1.9,0.0)),B.clone().add(V(-4,1.7,-1.4)),42],
  [at(10,'ここからは')+0.6,V(0,7,C0.z+16),V(0,0.6,C0.z-18),40],
  [st(11)+0.6,V(0,6,C0.z+12),V(0,0.6,C0.z-18),40],
  [en(11),V(-6,9,C0.z+10),V(0,0,C0.z-14),42],
  [st(12)+0.4,V(0,1.8,C0.z+5.5),V(0,0.9,C0.z-1),34],
  [en(12)+0.3,V(1.5,1.6,C0.z+4.2),V(0,0.9,C0.z-1.5),34],
  [st(13)+0.5,V(7,11,C0.z+6),V(0,0,C0.z-16),44],
  [en(17),V(8,10,C0.z-4),V(0,0,C0.z-22),44],
  [st(18)+0.5,V(-6,3.0,C0.z-18),V(0,1,C0.z-26),38],
  [st(19)-0.2,V(0,6.5,C0.z+9.0),V(0,0.5,C0.z-3),36],
  [en(19),V(0,6.0,C0.z+8.0),V(0,0.5,C0.z-3.5),36],
  [st(20)+0.6,V(0,7,C0.z+6),V(0,0.5,C0.z-24),40],
  [en(20)+0.2,V(0,5,C0.z-10),V(0,0.5,C0.z-36),40],
  [st(21)+0.5,V(0,4,C0.z-40),V(0,1,C0.z-70),40],
  [st(22),D0.clone().add(V(0,1.6,9)),D0.clone().add(V(0,1.3,0)),36],
  [en(22)+3,D0.clone().add(V(0,1.45,3.2)),D0.clone().add(V(0,1.35,0)),30],
];
const pose=(s:number)=>{let i=0;while(i<KEYS.length-2&&s>=KEYS[i+1][0])i++;const [t0,p0,l0,f0]=KEYS[i],[t1,p1,l1,f1]=KEYS[i+1];const u=ease((s-t0)/(t1-t0));
  const w=V(Math.sin(s*0.7)*0.015,Math.sin(s*0.9+1)*0.012,0);
  return {pos:p0.clone().lerp(p1,u).add(w),look:l0.clone().lerp(l1,u),fov:f0+(f1-f0)*u};};
const Rig:React.FC<any>=({p})=>{const {camera}=useThree();camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= テクスチャ =================
const canvasTex=(w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;};
const slipTex=()=>canvasTex(512,700,g=>{g.fillStyle='#e9e4d8';g.fillRect(0,0,512,700);g.fillStyle='#2b2f38';g.font='bold 46px "Noto Sans CJK JP"';g.textAlign='center';g.fillText('給与明細',256,80);
  g.fillStyle='#8b8578';for(let r=0;r<9;r++){g.fillRect(40,140+r*52,190,14);g.fillRect(300,140+r*52,170*(0.4+rnd(r)*0.6),14);}g.strokeStyle='#5d574c';g.lineWidth=3;g.strokeRect(30,600,452,70);g.fillStyle='#2b2f38';g.font='bold 34px "Noto Sans CJK JP"';g.textAlign='left';g.fillText('差引支給額',50,648);g.fillRect(300,628,160,18);});
const calTex=(n:number)=>canvasTex(400,500,g=>{g.fillStyle='#ece8df';g.fillRect(0,0,400,500);g.fillStyle='#b8322a';g.fillRect(0,0,400,70);g.fillStyle='#fff';g.font='bold 34px "Noto Sans CJK JP"';g.textAlign='center';g.fillText('誕生から',200,48);
  g.fillStyle='#1d2027';g.font='bold 260px "Noto Serif CJK JP"';g.fillText(String(n),200,350);g.font='bold 54px "Noto Sans CJK JP"';g.fillText('日目',200,450);});

// ================= A：机の上 =================
const DeskA:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const slip=useMemo(slipTex,[]);const c1=useMemo(()=>calTex(1),[]);const c2=useMemo(()=>calTex(2),[]);
  // 時計：2行目で針が回って0時に止まる → 溶けるように暗くなる
  const t0=st(2)+0.3,t1=at(2,'ミサイル');const spin=ease((s-t0)/(t1-t0));const hh=(-Math.PI/3)*(1-spin)-spin*Math.PI*4,mm=(-Math.PI*0.9)*(1-spin)-spin*Math.PI*24;
  const clockO=1-cl((s-at(2,'世界は'))/1.2)*0.75;
  // 日めくり：3行目の「2日目」で1枚目がめくれて飛ぶ
  const calIn=cl((s-(at(2,'世界は')-0.2))/1.0);const tear=cl((s-at(3,'2日目'))/0.9);
  const lamp=cl((s-0.4)/2.5);
  // 光の点が闇の奥から近づいて、明細に当たる
  const dotK=ease((s-0.2)/2.6);const dot=V(-3,2.6,-9).lerp(SLIP.clone().add(V(0,0.25,0)),dotK);const dotO=s<3.4?cl(s/0.6)*(1-cl((s-2.8)/0.6)):0;
  return <group>
    <mesh position={[0,0,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[14,14]}/><meshStandardMaterial color="#0b0d12" roughness={0.9}/></mesh>
    <mesh position={[0,2,-1.7]}><planeGeometry args={[10,5]}/><meshStandardMaterial color="#14171f" roughness={0.95}/></mesh>
    {/* 机 */}
    <mesh position={[0,0.74,0]}><boxGeometry args={[1.8,0.05,0.95]}/><meshStandardMaterial color="#2b231c" roughness={0.6}/></mesh>
    {[[-0.85,-0.42],[0.85,-0.42],[-0.85,0.42],[0.85,0.42]].map(([x,z],k)=><mesh key={k} position={[x,0.37,z]}><boxGeometry args={[0.05,0.74,0.05]}/><meshStandardMaterial color="#1c1712"/></mesh>)}
    {/* 給与明細 */}
    <mesh position={SLIP.toArray()} rotation={[-Math.PI/2,0,0.12]}><planeGeometry args={[0.36,0.49]}/><meshStandardMaterial map={slip} roughness={0.9}/></mesh>
    {/* マグカップとペン */}
    <mesh position={[-0.55,0.82,0.1]}><cylinderGeometry args={[0.055,0.05,0.12,24]}/><meshStandardMaterial color="#3a3f4b" roughness={0.5}/></mesh>
    <mesh position={[0.4,0.775,0.15]} rotation={[0,0.5,Math.PI/2]}><cylinderGeometry args={[0.008,0.008,0.16,8]}/><meshStandardMaterial color="#111"/></mesh>
    {/* 壁の時計 */}
    <group position={CLOCK.toArray()} >
      <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.36,0.36,0.05,48]}/><meshStandardMaterial color="#1c1f26" transparent opacity={clockO}/></mesh>
      <mesh position={[0,0,0.03]}><circleGeometry args={[0.32,48]}/><meshStandardMaterial color="#d9d4c8" transparent opacity={clockO}/></mesh>
      {Array.from({length:12},(_,k)=><mesh key={k} position={[Math.sin(k*Math.PI/6)*0.27,Math.cos(k*Math.PI/6)*0.27,0.035]}><boxGeometry args={[0.012,0.04,0.005]}/><meshStandardMaterial color="#222" transparent opacity={clockO}/></mesh>)}
      <mesh position={[0,0,0.04]} rotation={[0,0,hh]}><mesh position={[0,0.08,0]}><boxGeometry args={[0.018,0.16,0.006]}/><meshStandardMaterial color="#15171c" transparent opacity={clockO}/></mesh></mesh>
      <mesh position={[0,0,0.045]} rotation={[0,0,mm]}><mesh position={[0,0.12,0]}><boxGeometry args={[0.01,0.24,0.006]}/><meshStandardMaterial color="#15171c" transparent opacity={clockO}/></mesh></mesh>
    </group>
    {/* 日めくり（2枚目の上に1枚目） */}
    <group position={CAL.toArray()} scale={calIn}>
      <mesh position={[0,0,-0.01]}><boxGeometry args={[0.46,0.6,0.02]}/><meshStandardMaterial color="#1a1c22"/></mesh>
      <mesh position={[0,0,0.002]}><planeGeometry args={[0.4,0.5]}/><meshStandardMaterial map={c2} roughness={0.9}/></mesh>
      {tear<1&&<group position={[0,0.25,0.008]} rotation={[-tear*2.2,0,tear*0.6]}><mesh position={[tear*0.3,-0.25-tear*0.4,tear*0.3]}><planeGeometry args={[0.4,0.5]}/><meshStandardMaterial map={c1} roughness={0.9} transparent opacity={1-cl((tear-0.6)/0.4)} side={THREE.DoubleSide}/></mesh></group>}
    </group>
    {/* スポット光 */}
    <spotLight position={[0.2,3.2,0.6]} target-position={[0,0.75,0]} angle={0.42} penumbra={0.8} intensity={30*lamp} distance={8} decay={1.5} color="#ffe1b8"/>
    <pointLight position={[0.9,2.6,-0.6]} intensity={4*calIn} distance={3} color="#ffd9b0"/>
    <pointLight position={[-0.9,2.6,-0.6]} intensity={3*cl((s-st(2))/1)*clockO} distance={3} color="#d0dcff"/>
    {dotO>0&&<Glow tex={tex} p={dot.toArray()} s={0.22} o={0.8*dotO}/>}
  </group>;};

// ================= C：オフィスの床 =================
const deskGeo=(list:THREE.Vector3[])=>{const dg:THREE.BufferGeometry[]=[];const cg:THREE.BufferGeometry[]=[];
  const add=(arr:THREE.BufferGeometry[],w:number,h:number,d:number,x:number,y:number,z:number)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);arr.push(g);};
  for(const p of list){add(dg,1.3,0.04,0.7,p.x,0.74,p.z);add(dg,0.55,0.34,0.03,p.x,1.1,p.z-0.25);add(dg,0.06,0.2,0.06,p.x,0.86,p.z-0.27);add(dg,0.04,0.72,0.6,p.x-0.6,0.37,p.z);add(dg,0.04,0.72,0.6,p.x+0.6,0.37,p.z);
    add(cg,0.46,0.06,0.46,p.x,0.46,p.z+0.62);add(cg,0.46,0.48,0.05,p.x,0.74,p.z+0.86);add(cg,0.05,0.42,0.05,p.x,0.22,p.z+0.62);}
  const pos:number[]=[];const idx:number[]=[];list.forEach((p,k)=>{const x=p.x,y=1.1,z=p.z-0.25+0.017;const b=k*4;pos.push(x-0.25,y-0.15,z,x+0.25,y-0.15,z,x+0.25,y+0.15,z,x-0.25,y+0.15,z);idx.push(b,b+1,b+2,b,b+2,b+3);});
  const scr=new THREE.BufferGeometry();scr.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));scr.setIndex(idx);scr.setAttribute('color',new THREE.Float32BufferAttribute(new Array(pos.length).fill(0),3));
  return {desk:mergeGeometries(dg),chair:mergeGeometries(cg),scr};};
const Office:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const geo=useMemo(()=>deskGeo(DESKS.map(d=>d.p)),[]);const col=geo.scr.getAttribute('color') as THREE.BufferAttribute;
  for(let k=0;k<ND;k++){const v=seatOn(k,s);const nw=DESKS[k].row<NEWROWS;const r=nw?0.9*v:0.004+0.5*v,g=nw?0.62*v:0.005+0.66*v,b=nw?0.32*v:0.007+0.9*v;for(let q=0;q<4;q++)col.setXYZ(k*4+q,r,g,b);}col.needsUpdate=true;
  // 仕事の光の粒（オレンジ＝人に届く仕事）
  const NP=1600;const pts=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Array(NP*3).fill(0),3));return g;},[]);const pp=pts.getAttribute('position') as THREE.BufferAttribute;
  for(let i=0;i<NP;i++){const k=Math.floor(rnd(i*1.31)*ND);const d=DESKS[k];const on=seatOn(k,s)>0.9&&d.row>=NEWROWS;let w=[0,-99,0];if(on){const u=((s-st(10))*0.3+rnd(i*2.17))%1;const p=V(0,0.9,d.p.z+1.2).lerp(V(d.p.x,1.0,d.p.z+0.1),u);p.y+=Math.sin(u*Math.PI)*0.5;w=[p.x,p.y,p.z];}pp.setXYZ(i,w[0],w[1],w[2]);}
  pp.needsUpdate=true;const lt=cl((s-(at(10,'ここからは')-0.5))/1.5);
  return <group>
    <mesh geometry={geo.desk}><meshStandardMaterial color="#232832" roughness={0.6} metalness={0.25}/></mesh>
    <mesh geometry={geo.chair}><meshStandardMaterial color="#181b22" roughness={0.8}/></mesh>
    <mesh geometry={geo.scr}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>
    <points geometry={pts} frustumCulled={false}><pointsMaterial map={tex} size={7} color="#ffc98a" transparent opacity={0.8*lt} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation={false} fog={false}/></points>
    <mesh position={[0,0.015,C0.z-1.2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[34,4.6]}/><meshBasicMaterial color="#e2554a" transparent opacity={0.28*fo(s,at(12,'来年')+0.5,en(12)+0.8,0.8,0.8)+0.2*fo(s,st(19),en(19)+0.5,0.6,0.6)} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
    <pointLight position={[0,7,C0.z+2]} intensity={5*lt} distance={26} decay={2} color="#c9d6f2"/>
    <pointLight position={[0,6,C0.z-20]} intensity={4*lt} distance={26} decay={2} color="#9fb3e8"/>
  </group>;};

// ================= D：炭鉱とカナリア =================
const Mine:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const a=st(22)-1;const k=cl((s-a)/1.5);
  const fade=1-cl((s-at(22,'一番弱い'))/2.4)*0.85;const sway=Math.sin(s*1.3)*0.05;
  const beams=useMemo(()=>Array.from({length:9},(_,i)=>D0.z+4-i*3.2),[]);
  return <group>
    <mesh position={[D0.x,0,D0.z-10]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[4,34]}/><meshStandardMaterial color="#17130f" roughness={1}/></mesh>
    {[-1,1].map(sd=><mesh key={sd} position={[D0.x+sd*1.9,1.4,D0.z-10]} rotation={[0,-sd*Math.PI/2,0]}><planeGeometry args={[34,2.8]}/><meshStandardMaterial color="#1b1712" roughness={1}/></mesh>)}
    <mesh position={[D0.x,2.8,D0.z-10]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[4,34]}/><meshStandardMaterial color="#120f0c" roughness={1}/></mesh>
    {beams.map((z,i)=><group key={i}>{[-1,1].map(sd=><mesh key={sd} position={[D0.x+sd*1.75,1.35,z]}><boxGeometry args={[0.18,2.7,0.18]}/><meshStandardMaterial color="#3a2a1b" roughness={0.9}/></mesh>)}<mesh position={[D0.x,2.68,z]}><boxGeometry args={[3.7,0.18,0.2]}/><meshStandardMaterial color="#3a2a1b" roughness={0.9}/></mesh></group>)}
    {/* レール */}
    {[-0.45,0.45].map(x=><mesh key={x} position={[D0.x+x,0.03,D0.z-10]}><boxGeometry args={[0.05,0.05,34]}/><meshStandardMaterial color="#3d3a36" metalness={0.6} roughness={0.4}/></mesh>)}
    {/* 鳥かご（梁から吊る） */}
    <group position={[D0.x,1.35+sway*0.2,D0.z]} rotation={[0,s*0.08,sway]}>
      <mesh position={[0,0.75,0]}><cylinderGeometry args={[0.004,0.004,0.9,4]}/><meshStandardMaterial color="#6b5a3a"/></mesh>
      {Array.from({length:14},(_,i)=>{const a2=i/14*Math.PI*2;return <mesh key={i} position={[Math.cos(a2)*0.16,0,Math.sin(a2)*0.16]}><cylinderGeometry args={[0.004,0.004,0.5,4]}/><meshStandardMaterial color="#b08f4a" metalness={0.7} roughness={0.35}/></mesh>;})}
      {[-0.25,0.25].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.16,0.008,6,32]}/><meshStandardMaterial color="#b08f4a" metalness={0.7} roughness={0.35}/></mesh>)}
      <mesh position={[0,0.3,0]}><sphereGeometry args={[0.165,24,12,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#b08f4a" metalness={0.7} roughness={0.35} wireframe/></mesh>
      <mesh position={[0,-0.05,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.006,0.006,0.3,6]}/><meshStandardMaterial color="#6b5a3a"/></mesh>
      {/* カナリア：黄色い小鳥。最後に弱って下がる */}
      <group position={[0,-0.0-0.12*(1-fade),0]} rotation={[0,0,(1-fade)*0.9]}>
        <mesh position={[0,0.02,0]} scale={[1.25,1,1]}><sphereGeometry args={[0.045,20,14]}/><meshStandardMaterial color={new THREE.Color('#e8c23a').multiplyScalar(0.4+0.6*fade)} roughness={0.6}/></mesh>
        <mesh position={[0.045,0.065,0]}><sphereGeometry args={[0.03,16,12]}/><meshStandardMaterial color={new THREE.Color('#ecc93e').multiplyScalar(0.4+0.6*fade)} roughness={0.6}/></mesh>
        <mesh position={[0.078,0.062,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[0.009,0.025,8]}/><meshStandardMaterial color="#d08a2a"/></mesh>
        <mesh position={[-0.06,0.01,0]} rotation={[0,0,1.2]}><coneGeometry args={[0.018,0.06,8]}/><meshStandardMaterial color="#c9a232"/></mesh>
      </group>
    </group>
    {/* ランタン */}
    <group position={[D0.x+0.9,0,D0.z+0.8]}><mesh position={[0,0.12,0]}><cylinderGeometry args={[0.07,0.08,0.24,12]}/><meshStandardMaterial color="#2a2622" metalness={0.5}/></mesh><mesh position={[0,0.16,0]}><sphereGeometry args={[0.045,12,8]}/><meshBasicMaterial color={new THREE.Color('#ffcf8a').multiplyScalar(0.3+0.7*fade)}/></mesh></group>
    <pointLight position={[D0.x+0.9,0.4,D0.z+0.8]} intensity={8*k*fade} distance={8} decay={1.6} color="#ffbf7a"/>
    <spotLight position={[D0.x,2.6,D0.z+1.2]} target-position={[D0.x,1.3,D0.z]} angle={0.5} penumbra={0.9} intensity={16*k*(0.4+0.6*fade)} distance={8} decay={1.5} color="#ffe0b0"/>
    <Glow tex={tex} p={[D0.x+0.9,0.18,D0.z+0.8]} s={0.4} c="#ffc890" o={0.35*k*fade}/>
  </group>;};

const Dust:React.FC<{c:THREE.Vector3,s:number}>=({c,s})=>{const g=useMemo(()=>{const a:number[]=[];for(let i=0;i<1400;i++)a.push((rnd(i)-0.5)*10,(rnd(i*3)-0.5)*6,(rnd(i*7)-0.5)*10);const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return b;},[]);
  return <points geometry={g} position={[c.x,c.y+Math.sin(s*0.3)*0.1,c.z]}><pointsMaterial size={0.012} color="#aab8d8" transparent opacity={0.35} depthWrite={false}/></points>;};

const World:React.FC<{s:number}>=({s})=>{const tex=useMemo(glowTex,[]);const p=pose(s);const phoneOn=cl((s-(st(9)+0.8))/0.5)*(1-cl((s-st(10)-1.5)/1));
  const near=(q:THREE.Vector3,r:number)=>p.pos.distanceTo(q)<r;
  return <>
    <Rig p={p}/>
    <fogExp2 attach="fog" args={['#05070c',0.045]}/>
    <ambientLight intensity={0.06}/><hemisphereLight args={['#2f3d64','#05070c',0.3]}/>
    {near(A,16)&&<DeskA s={s} tex={tex}/>}
    {near(B,16)&&<group position={B.toArray()}><Room phoneOn={phoneOn}/><pointLight position={[0.3,1.0,0.3]} intensity={0.25*phoneOn} distance={2.0} decay={2} color="#ffd9a8"/><spotLight position={[-2.6,3,-0.5]} target-position={[0,0.7,0]} angle={0.5} penumbra={1} intensity={1.6} distance={8} color="#7d95d6"/></group>}
    {near(C0.clone().add(V(0,0,-15)),60)&&<><mesh position={[0,0,C0.z-20]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,80]}/><meshStandardMaterial color="#0a0c11" metalness={0.5} roughness={0.38}/></mesh><Office s={s} tex={tex}/></>}
    {near(D0,22)&&<Mine s={s} tex={tex}/>}
    <Dust c={p.pos} s={s}/>
  </>;};

const proj=(s:number,q:THREE.Vector3,W:number,H:number)=>{const p=pose(s);const cam=new THREE.PerspectiveCamera(p.fov,W/H,0.05,400);cam.position.copy(p.pos);cam.lookAt(p.look);cam.updateMatrixWorld();const v=q.clone().project(cam);return {x:(v.x+1)/2*W,y:(1-v.y)/2*H,vis:v.z<1};};

// ================= 画面に重ねる表示 =================
const Panel:React.FC<{o:number,top?:number,w?:number,children:any}>=({o,top=300,w=1100,children})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translate(-50%,-50%)',width:w,opacity:o,background:'rgba(8,10,15,.82)',border:'1px solid #2c3344',padding:'30px 44px',boxShadow:'0 10px 40px rgba(0,0,0,.6)'}}>{children}</div>;
const H:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontWeight:700,fontSize:34,color:'#eef0f4',letterSpacing:1}}>{t}</div>;
const Src:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontSize:22,color:'#8f98aa',marginTop:18}}>出典：{t}</div>;
const Flag:React.FC<{s:number,a:number,b:number,code:string,name:string,what:string}>=({s,a,b,code,name,what})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:70,top:64,display:'flex',alignItems:'center',gap:18,opacity:o}}><svg width={84} height={56} viewBox="0 0 90 60" style={{boxShadow:'0 2px 14px rgba(0,0,0,.7)'}}>{FLAG[code]}</svg><div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:44,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>{name}</div><div style={{fontFamily:SANS,fontSize:24,color:'#b5bccb',letterSpacing:1,marginTop:8}}>{what}</div></div></div>;};

// 右上：定点装置（日めくり＋給料メーター）
const DAYS=['2日目','1週間','1ヶ月','3ヶ月','半年','9ヶ月','1年'];
const Hud:React.FC<{s:number}>=({s})=>{const o=fo(s,at(4,'あなたの給料')-0.2,99999,0.8,1)*(1-fo(s,st(8)-0.3,en(8)+0.5,0.3,0.3));if(o<=0)return null;
  return <div style={{position:'absolute',right:64,top:58,textAlign:'right',opacity:o}}>
    <div style={{fontFamily:SANS,fontSize:20,color:'#9aa3b5',letterSpacing:4}}>超知能の誕生から</div>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:64,color:'#f2f2f2',lineHeight:1.05}}>2<span style={{fontSize:30}}>日目</span></div>
    <div style={{marginTop:14,fontFamily:SANS,fontSize:20,color:'#c9ccd4'}}>人に払われる給料（イメージ）</div>
    <div style={{display:'flex',alignItems:'center',justifyContent:'flex-end',gap:12,marginTop:6}}><div style={{width:240,height:12,background:'#232a38'}}><div style={{width:'100%',height:'100%',background:'#ffc98a'}}/></div><div style={{fontFamily:MONO,fontSize:30,color:'#ffe0b8'}}>100%</div></div>
  </div>;};
const Ticks:React.FC<{s:number}>=({s})=>{const o=fo(s,at(4,'あなたの給料'),99999,0.8,1)*(1-fo(s,st(8)-0.3,en(8)+0.5,0.3,0.3));if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',bottom:40,transform:'translateX(-50%)',display:'flex',gap:46,opacity:0.85*o}}>{DAYS.map((d,i)=><div key={i} style={{textAlign:'center'}}><div style={{width:i===0?12:8,height:i===0?12:8,borderRadius:6,margin:'0 auto',background:i===0?GOLD:'#3c4250'}}/><div style={{fontFamily:SANS,fontSize:16,color:i===0?'#e9d2a6':'#5d6474',marginTop:6}}>{d}</div></div>)}</div>;};
// 左下：物語か現実か
const Mode:React.FC<{s:number}>=({s})=>{const story=(s>=st(9)-0.4&&s<at(10,'ここからは'))||(s<st(3));const real=s>=at(10,'ここからは');const o=fo(s,st(9)-0.4,99999,0.6,1);if(o<=0||(!story&&!real))return null;
  return <div style={{position:'absolute',left:70,bottom:170,opacity:o,fontFamily:SANS,fontSize:22,letterSpacing:3,padding:'6px 14px',border:`1px solid ${story?'#7a6a8f':'#6a8f78'}`,color:story?'#cbb8e6':'#b8e6c6',background:'rgba(5,7,12,.5)'}}>{story?'もしもの物語（創作）':'ここからは現実の話'}</div>;};

// 5行目：豊かさと給料（イメージ）
const Rich:React.FC<{s:number}>=({s})=>{const a=at(5,'世界は')-0.2,b=en(5)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k1=ease((s-at(5,'世界は'))/2.2);const k2=cl((s-at(5,'なのに'))/0.6);
  const row=(lab:string,v:number,c:string,note:string)=><div style={{marginTop:22}}><div style={{fontFamily:SANS,fontSize:26,color:'#d0d4dc'}}>{lab}</div><div style={{display:'flex',alignItems:'center',gap:18,marginTop:8}}><div style={{width:780*v,height:30,background:c}}/><div style={{fontFamily:SANS,fontSize:24,color:'#c9ccd4',whiteSpace:'nowrap'}}>{note}</div></div></div>;
  return <Panel o={o} top={320} w={1180}><H t="超知能の後、伸びるもの・伸びないもの"/>{row('世界でつくられる物とサービスの量',0.25+0.7*k1,'#7fb0ff',k1>0.8?'人類史上いちばん豊か':'')}{row('あなたの給料',0.25,'#ffc98a',k2>0.5?'届かないかもしれない':'')}<div style={{fontFamily:SANS,fontSize:21,color:'#8f98aa',marginTop:18}}>※イメージ（このチャンネルの想定。実際のデータではありません）</div></Panel>;};
// 6行目：産業革命の版画
const Loom:React.FC<{s:number}>=({s})=>{const a=at(6,'歴史には')-0.3,b=en(6)+0.6;const o=fo(s,a,b,0.6,0.6);if(o<=0)return null;const z=1+0.06*cl((s-a)/(b-a));
  return <AbsoluteFill style={{opacity:o,background:'#05070c'}}><Img src={staticFile('ek/loom.jpg')} style={{position:'absolute',left:0,top:-80,width:1920,transform:`scale(${z})`,filter:'grayscale(1) sepia(.35) brightness(.55) contrast(1.05)'}}/><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,.8) 100%)'}}/>
    <div style={{position:'absolute',left:70,top:64,display:'flex',alignItems:'center',gap:18}}><svg width={84} height={56} viewBox="0 0 90 60">{FLAG['gb']}</svg><div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:44,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>イギリス</div><div style={{fontFamily:SANS,fontSize:24,color:'#b5bccb',marginTop:8}}>産業革命の工場</div></div></div>
    <div style={{position:'absolute',right:70,bottom:180,fontFamily:SANS,fontSize:22,color:'#c9ccd4',textAlign:'right',textShadow:'0 2px 8px #000'}}>力織機の工場（1835年の版画）<br/><span style={{fontSize:18,color:'#9aa3b5'}}>T. Allom 画・パブリックドメイン</span></div></AbsoluteFill>;};
// 7行目：問いの札
const Q:React.FC<{s:number}>=({s})=>{const a=at(7,'1年後')-0.2,b=en(7)+0.3;const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'36%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap',padding:'26px 60px',border:`2px solid ${GOLD}`,background:'rgba(5,7,12,.75)'}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',letterSpacing:4}}>最後に答えを出す問い</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:76,color:'#f2f2f2',marginTop:10}}>1年後に残る仕事 ＝ <span style={{color:GOLD}}>？</span></div></div>;};
// 8行目：タイトル
const Title:React.FC<{s:number}>=({s})=>{const a=st(8)-0.3,b=en(8)+0.6;const o=fo(s,a,b,0.6,0.5);if(o<=0)return null;const k=ease((s-a)/1.4);
  return <AbsoluteFill style={{opacity:o,alignItems:'center',justifyContent:'center',background:'rgba(5,7,12,.86)'}}><div style={{textAlign:'center'}}><div style={{fontFamily:MONO,fontSize:22,color:'#8a93a6',letterSpacing:10,marginBottom:28}}>THE DAY AFTER — 365 DAYS</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:'#f2f2f2',letterSpacing:6}}>超知能が生まれた後、</div><div style={{height:2,width:700*k,background:GOLD,margin:'26px auto'}}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:66,color:'#f2f2f2',letterSpacing:4}}>人間の<span style={{color:GOLD}}>経済</span>と<span style={{color:GOLD}}>働き方</span>はどう変わるのか</div></div></AbsoluteFill>;};
// 9行目：通知
const Notify:React.FC<{s:number}>=({s})=>{const a=at(9,'「')-0.2,b=en(9)+0.6;const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:1160,top:330,width:600,opacity:o,background:'rgba(28,32,42,.85)',border:'1px solid #3a4256',borderRadius:18,padding:'18px 24px'}}><div style={{fontFamily:SANS,fontSize:18,color:'#8a93a6'}}>ニュース速報　今</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:32,color:'#f2f2f2',marginTop:8}}>アカツキ、一般公開</div><div style={{fontFamily:SANS,fontSize:26,color:'#d6dae2',marginTop:6}}>月額 3,000円から</div></div>;};
// 11行目：クビ0人
const Zero:React.FC<{s:number}>=({s})=>{const a=at(11,'答えは')-0.2,b=en(11)+0.4;const o=fo(s,a,b);if(o<=0)return null;
  return <Panel o={o} top={300} w={760}><div style={{textAlign:'center'}}><H t="超知能の翌日、クビになった人"/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:130,color:'#f2f2f2',lineHeight:1.15}}>0<span style={{fontSize:56}}>人</span></div></div></Panel>;};
// 12行目：新人募集の札（席の上に重ねる）
const NewSeats:React.FC<{s:number,W:number,Hh:number,label:string,a:number,b:number}>=({s,W,Hh,label,a,b})=>{const o=fo(s,a,b);if(o<=0)return null;const q=proj(s,V(-1.6,1.9,C0.z-1.2),W,Hh);if(!q.vis)return null;
  return <div style={{position:'absolute',left:q.x,top:q.y-30,transform:'translate(-50%,-100%)',opacity:o,whiteSpace:'nowrap',fontFamily:SANS,fontWeight:700,fontSize:34,color:'#ffd9a8',padding:'6px 18px',border:'1px solid #ffd9a8',background:'rgba(5,7,12,.6)'}}>{label}</div>;};
// 14行目：研究のパネル
const Study:React.FC<{s:number}>=({s})=>{const a=st(14)-0.1,b=en(14)+0.3;const o=fo(s,a,b);if(o<=0)return null;
  return <Panel o={o} top={400} w={1120}><H t="スタンフォード大学 デジタル経済ラボの研究"/><div style={{display:'flex',gap:40,marginTop:20,alignItems:'baseline'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:72,color:'#f2f2f2'}}>何百万人分<span style={{fontSize:34}}>の給与記録</span></div></div><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4',marginTop:10}}>アメリカ最大級の給与計算会社 ADP のデータで、働く人の数を追跡</div><Src t="Brynjolfssonほか「Canaries in the Coal Mine?」（2026年8月更新）"/></Panel>;};
// 15〜17行目：雇用の差
const Gap:React.FC<{s:number}>=({s})=>{const a=at(15,'22歳')-0.4,b=en(17)+0.4;const o=fo(s,a,b);if(o<=0)return null;
  const k=ease((s-at(15,'19%')+0.6)/1.0);const k16=cl((s-st(16))/0.6);const k17=cl((s-st(17))/0.6);
  const bar=(lab:string,v:number,c:string,txt:string)=><div style={{display:'flex',alignItems:'center',gap:18,marginTop:16}}><div style={{width:330,fontFamily:SANS,fontSize:28,color:'#d0d4dc',textAlign:'right'}}>{lab}</div><div style={{width:560,height:34,background:'#1b2130'}}><div style={{width:`${v}%`,height:'100%',background:c}}/></div><div style={{fontFamily:MONO,fontSize:30,color:'#f2f2f2',width:120}}>{txt}</div></div>;
  return <Panel o={o} top={420} w={1240}><H t="AIの影響を受けやすい仕事に就く22〜25歳の雇用"/><div style={{fontFamily:SANS,fontSize:22,color:'#9aa3b5',marginTop:6}}>影響を受けにくい仕事の同じ年代と同じだけ伸びた場合を100とすると</div>
    {bar('本来の見込み',100,'#5d6680','100')}{bar('実際（2026年6月時点）',100-19*k,RED,String(Math.round(100-19*k)))}
    <div style={{display:'flex',gap:60,marginTop:22,fontFamily:SANS,fontSize:26,color:'#d0d4dc'}}><div style={{opacity:k16}}>差の推移：<span style={{fontFamily:MONO,color:'#c9ccd4'}}>−15%</span><span style={{fontSize:20,color:'#8f98aa'}}>（2025年7月時点）</span> → <span style={{fontFamily:MONO,color:RED}}>−19%</span><span style={{fontSize:20,color:'#8f98aa'}}>（2026年6月時点）</span></div></div>
    <div style={{marginTop:14,fontFamily:SANS,fontSize:26,color:'#b8e6c6',opacity:k17}}>経験の長い人：こうした差は見られない</div>
    <Src t="Stanford Digital Economy Lab（ADP給与データ・2026年8月更新）"/></Panel>;};
// 18行目：知識の2つの箱
const Know:React.FC<{s:number}>=({s})=>{const a=at(18,'教科書')-0.3,b=en(18)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k2=cl((s-at(18,'書けないコツ'))/0.5);
  const box=(t:string,who:string,c:string,op:number)=><div style={{flex:1,opacity:op,border:`1px solid ${c}`,padding:'22px 26px',background:'rgba(5,7,12,.6)'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,color:'#f2f2f2'}}>{t}</div><div style={{fontFamily:SANS,fontSize:28,color:c,marginTop:10}}>→ {who}</div></div>;
  return <Panel o={o} top={300} w={1160}><H t="なぜ若い人から？（研究者の説明）"/><div style={{display:'flex',gap:30,marginTop:20}}>{box('教科書に書ける知識','AIが持っている',BLUE,1)}{box('書けないコツ','ベテランの頭の中',GOLD,k2)}</div></Panel>;};
// 20行目：10年後
const Years:React.FC<{s:number}>=({s})=>{const a=at(20,'新人が育たない')-0.2,b=en(20)+0.5;const o=fo(s,a,b);if(o<=0)return null;const y=2026+Math.min(10,Math.floor(cl((s-a-0.2)/2.8)*10));
  return <div style={{position:'absolute',left:'50%',top:'24%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4',letterSpacing:4}}>早送り</div><div style={{fontFamily:MONO,fontSize:90,color:'#f2f2f2'}}>{y}</div><div style={{fontFamily:SANS,fontSize:28,color:'#e9b0a8',marginTop:4,opacity:y>=2036?1:0}}>ベテランが引退した席</div></div>;};
// 21行目：論文の題とカナリアの写真
const Canary:React.FC<{s:number}>=({s})=>{const a=st(21)-0.1,b=en(21)+0.5;const o=fo(s,a,b,0.6,0.6);if(o<=0)return null;const k=cl((s-at(21,'ただ'))/0.6);
  return <AbsoluteFill style={{opacity:o,background:'rgba(5,7,12,.9)'}}>
    <div style={{position:'absolute',left:150,top:170,width:780}}><Img src={staticFile('ek/canary.jpg')} style={{width:780,filter:'grayscale(1) sepia(.3) brightness(.7) contrast(1.05)',transform:`scale(${1+0.04*cl((s-a)/(b-a))})`}}/><div style={{fontFamily:SANS,fontSize:22,color:'#c9ccd4',marginTop:12}}>ガス検知用のカナリアを持つ鉱山の現場責任者（1928年）</div><div style={{fontFamily:SANS,fontSize:18,color:'#8f98aa',marginTop:4}}>アメリカ鉱山局・パブリックドメイン</div></div>
    <div style={{position:'absolute',left:1010,top:250,width:780}}><div style={{fontFamily:SANS,fontSize:26,color:'#9aa3b5'}}>研究者自身の注意書き</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,color:'#f2f2f2',marginTop:10,lineHeight:1.4}}>「原因とは、<br/>まだ言い切れない」</div>
      <div style={{opacity:k,marginTop:50}}><div style={{fontFamily:SANS,fontSize:26,color:'#9aa3b5'}}>それでも付けた論文の題</div><div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:40,color:'#c9ccd4',marginTop:10}}>“Canaries in the Coal Mine?”</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:60,color:GOLD,marginTop:6}}>炭鉱のカナリア？</div></div></div></AbsoluteFill>;};
const End:React.FC<{s:number,E:number}>=({s,E})=>{const o=fo(s,E-2.6,E+1,1.0,0.1);if(o<=0)return null;return <AbsoluteFill style={{opacity:o,background:'#05070c',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:56,color:GOLD,letterSpacing:10}}>次は 1週間後</div><div style={{fontFamily:SANS,fontSize:24,color:'#8a93a6',marginTop:20,letterSpacing:4}}>（試作はここまで）</div></AbsoluteFill>;};

// 字幕：下中央・白の太字・黒フチ。26文字以内で区切って、パッと切り替える
const SUB_OFF=new Set([8]);
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0||SUB_OFF.has(i+1))return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:96,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};

const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
export const Cine8:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C8_DUR/FPS;
  const bgm=hasFile('ek/bgm.mp3');const hasVoice=hasFile('ek/001.wav');
  return <AbsoluteFill style={{background:'#05070c'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.2}} camera={{fov:30,position:[0,1.6,8],near:0.02,far:300}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.72) 100%)'}}/>
    <div style={{position:'absolute',left:0,right:0,top:0,height:'14%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to bottom, black, transparent)'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:'14%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to top, black, transparent)'}}/>
    <Grain f={f}/>
    <div style={{position:'absolute',left:70,top:70,fontFamily:MONO,fontSize:20,color:'#8a93a6',letterSpacing:8,opacity:fo(s,0.8,st(2)+0.5,0.8,0.6)}}>THE DAY AFTER</div>
    <Rich s={s}/>
    <Loom s={s}/>
    <Q s={s}/>
    <Notify s={s}/>
    <Zero s={s}/>
    <NewSeats s={s} W={width} Hh={height} label="新人の席（来年の募集）" a={at(12,'来年')-0.3} b={en(12)+0.4}/>
    {fo(s,st(19)+0.2,en(19)+0.4)>0&&<div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:fo(s,st(19)+0.2,en(19)+0.4),fontFamily:SERIF,fontWeight:700,fontSize:60,color:'#f2f2f2',whiteSpace:'nowrap',textShadow:'0 2px 16px #000'}}>先に消えるのは <span style={{color:RED}}>新人の席</span></div>}
    <Flag s={s} a={st(13)} b={en(17)+0.4} code="us" name="アメリカ" what="若い人の雇用（スタンフォード大学の研究）"/>
    <Study s={s}/>
    <Gap s={s}/>
    <Know s={s}/>
    <Years s={s}/>
    <Canary s={s}/>
    <Hud s={s}/>
    <Ticks s={s}/>
    <Mode s={s}/>
    <Title s={s}/>
    <Sub s={s}/>
    <End s={s} E={END}/>
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`ek/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&<Audio src={staticFile('ek/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.8)}}/>
  </AbsoluteFill>;};
// 確認用：各行の途中のコマ
const CKF=[...ST.map((t,i)=>t+DUR[i]*0.5),...ST.map((t,i)=>t+DUR[i]*0.92)].sort((a,b)=>a-b);
export const C8_CHECK=CKF.length;
export const Cine8Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CKF[f]*FPS)} layout="none"><Cine8/></Sequence>;};
export const C8_CKT=CKF;
