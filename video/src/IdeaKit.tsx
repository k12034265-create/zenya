// 比喩の道具と舞台の部品キット（IdeaKit）
// 進行の小物：卓上の日めくり・黒板・木の道しるべ・番号札の掛け台・○×の採点板・温度計ゲージ
// 比喩の道具：2本のねじれロープ・ビーズのS字・ビー玉の盆・立体の迷路・振り子時計・時計台・量子コンピュータ
// 舞台：観客スタンド・駅のホーム・レースカー・火山・帆船・神殿の銀行・灯台・コースターのレール・ジャングルジム・すごろく盤・展示台
// 決まり（rules 11）: at は底の中心。影は形を決めた影（Shade）。角は丸める（RBox）。半透明なし。文字は3Dに書かない（数字は2Dで重ねる。○×・矢印など記号の形はよい）
// 同じ物が古いキット（DKit 系）にもあるが、こちらが作り直した版。色や形はうちの見た目に合わせて変えてある
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {Strut} from './InfraKit';

export const IDEA={WOOD:'#c99560',WOOD2:'#8f5f38',DARK:'#3b3f4a',IRON:'#6b727c',STEEL:'#b9bfc7',WHITE:'#f7f5f0',PAPER:'#fbf7ef',CREAM:'#f3e7d6',
  RED:'#d9483d',BLUE:'#4f86c6',GREEN:'#5fb36f',YELLOW:'#f2c14e',ORANGE:'#f08a3c',PURPLE:'#9b7fd1',TEAL:'#4fb3a9',GOLD:'#d9b44a',COPPER:'#c8794a',
  BOARD:'#2f5d4a',FELT:'#3f8a5a',ROCK:'#8a7f74',LAVA:'#f06a3a',SEA:'#6fa8d6',
  PEG:['#f2a65a','#6fb3d2','#e86a6a','#7cc47f','#b79be0','#f3d36b']};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const V2=(x:number,y:number)=>new THREE.Vector2(x,y);
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.6,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const Glow:React.FC<{c:string,k?:number}>=({c,k=0.4})=><meshStandardMaterial color={c} emissive={c} emissiveIntensity={k} roughness={0.7}/>;
const SK={userData:{allowSink:true}};
const FL={userData:{float:1,allowSink:true}};
const clamp01=(x:number)=>Math.min(1,Math.max(0,x));
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
// 点の列を通る管
const Tube:React.FC<{pts:number[][],r:number,color:string,seg?:number,closed?:boolean,rough?:number,metal?:number}>=({pts,r,color,seg=48,closed=false,rough=0.55,metal=0})=>{
  const g=useMemo(()=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2])),closed),seg,r,10,closed),[JSON.stringify(pts),r,seg,closed]);
  return <mesh geometry={g} {...SK}><M c={color} r={rough} m={metal}/></mesh>;};

// =====================================================================
// 1) 進行の小物
// =====================================================================
// 卓上の日めくり：台に紙の束、上に赤い帯。flip 0〜1 でいちばん上の紙が上へめくれる。mark で赤い丸印（答え合わせの日）
// 数字は2Dで重ねる（紙の前の面は無地）
export const DeskCalendar:React.FC<{at?:number[],rotY?:number,s?:number,flip?:number,mark?:boolean}>=({at=[0,0,0],rotY=0,s=1,flip=0,mark=false})=>{
  const W=0.3,H=0.32,D=0.12;const a=clamp01(flip)*Math.PI*0.95;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={W*1.1} d={D*1.4} at={[0,0,0]} h={H} o={0.3}/>
    {/* 斜めの台 */}
    <RBox w={W+0.02} h={0.03} d={D+0.04} r={0.01} at={[0,0,0]} color={IDEA.WOOD2} shadow={false}/>
    <group position={[0,0.03,0.02]} rotation={[-0.18,0,0]}>
      <RBox w={W} h={H} d={0.05} r={0.012} at={[0,0,-0.02]} color={IDEA.PAPER} shadow={false} sink/>
      <RBox w={W+0.004} h={0.064} d={0.06} r={0.012} at={[0,H-0.06,-0.02]} color={IDEA.RED} shadow={false} sink/>
      {/* 紙の重なりの線 */}
      {[0.06,0.12,0.18].map(y=><mesh key={y} position={[0,y,0.0062]}><planeGeometry args={[W-0.01,0.003]}/><M c="#e2dccf"/></mesh>)}
      {mark&&<mesh position={[0,(H-0.06)/2,0.007]}><ringGeometry args={[0.085,0.1,40]}/><M c={IDEA.RED} r={0.5}/></mesh>}
      {/* めくれる紙（上の辺を軸に） */}
      {flip>0.01&&flip<0.99&&<group position={[0,H-0.06,0.008]} rotation={[-a,0,0]}><mesh position={[0,-(H-0.06)/2,0]} {...SK}><planeGeometry args={[W-0.005,H-0.06]}/><meshStandardMaterial color={IDEA.PAPER} side={THREE.DoubleSide} roughness={0.9}/></mesh></group>}
    </group>
  </group>;};
// 黒板：木の枠の深緑の板と、下のチョーク受け（白・黄・赤のチョーク）。stand=true で脚つきのイーゼル型、false で壁かけ（at は板の下の辺の中心）
export const Chalkboard:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,stand?:boolean,lines?:number}>=({at=[0,0,0],rotY=0,w=1.8,h=1.1,stand=true,lines=0})=>{
  const y0=stand?0.6:0;
  return <group position={at as any} rotation={[0,rotY,0]}>
    {stand&&<><Shade w={w*0.9} d={0.6} at={[0,0,0]} h={y0+h} o={0.28}/>
      {[-1,1].map(q=><group key={q}><Strut a={[q*(w/2-0.1),0,0.25]} b={[q*(w/2-0.1),y0+h+0.05,-0.02]} r={0.025} color={IDEA.WOOD2}/><Strut a={[q*(w/2-0.1),0,-0.28]} b={[q*(w/2-0.1),y0+h*0.8,-0.05]} r={0.022} color={IDEA.WOOD2}/></group>)}</>}
    <RBox w={w} h={h} d={0.06} r={0.02} at={[0,y0,0]} color={IDEA.WOOD} shadow={false} sink/>
    <mesh position={[0,y0+h/2,0.031]}><planeGeometry args={[w-0.1,h-0.1]}/><M c={IDEA.BOARD} r={0.95}/></mesh>
    {/* 消し残りのうすい線（文字ではない）。lines 本 */}
    {Array.from({length:lines},(_,i)=><mesh key={i} position={[-w*0.1+rnd(i)*0.2,y0+h*0.75-i*0.16,0.033]}><planeGeometry args={[w*(0.35+rnd(i+3)*0.3),0.018]}/><M c="#d8e4dc" r={1}/></mesh>)}
    <RBox w={w-0.05} h={0.03} d={0.09} r={0.01} at={[0,y0-0.005,0.06]} color={IDEA.WOOD2} shadow={false} sink/>
    {['#f7f5f0','#f2c14e','#e86a6a'].map((c,i)=><mesh key={i} position={[-0.3+i*0.12,y0+0.035,0.07]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.009,0.009,0.08,8]}/><M c={c} r={1}/></mesh>)}
  </group>;};
// 木の道しるべ：杭に無地の板を何枚か（矢印の形）。dirs は板の向き（ラジアン）。板の文字は2Dで重ねる
export const Signpost:React.FC<{at?:number[],rotY?:number,dirs?:number[],cols?:string[],h?:number}>=({at=[0,0,0],rotY=0,dirs=[0.3,Math.PI-0.2],cols=[IDEA.WHITE,IDEA.CREAM,'#e9f1f7'],h=1.6})=>{
  const arrow=useMemo(()=>{const s=new THREE.Shape([V2(-0.32,-0.09),V2(0.22,-0.09),V2(0.34,0),V2(0.22,0.09),V2(-0.32,0.09)]);return new THREE.ExtrudeGeometry(s,{depth:0.03,bevelEnabled:true,bevelSize:0.008,bevelThickness:0.008,bevelSegments:2});},[]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.3} d={0.3} at={[0,0,0]} h={h} round o={0.3}/>
    <mesh position={[0,h/2,0]}><cylinderGeometry args={[0.04,0.045,h,12]}/><M c={IDEA.WOOD2} r={0.8}/></mesh>
    <mesh position={[0,h+0.015,0]} {...SK}><coneGeometry args={[0.05,0.06,12]}/><M c={IDEA.WOOD2} r={0.8}/></mesh>
    {dirs.map((d,i)=><group key={i} position={[0,h-0.18-i*0.24,0]} rotation={[0,d,0]}>
      <mesh geometry={arrow} position={[0.3,0,-0.015]} {...SK}><M c={cols[i%cols.length]} r={0.7}/></mesh>
      <mesh position={[0.3-0.27,0,0.024]} {...SK}><cylinderGeometry args={[0.012,0.012,0.012,8]}/><M c={IDEA.IRON}/></mesh>
    </group>)}
  </group>;};
// 番号札の掛け台：横の棒にひもで丸い札を n 枚つるす（札の数字は2Dで重ねる）。got で左から何枚そろったか（そろっていない札は色がうすい）
export const TagRack:React.FC<{at?:number[],rotY?:number,n?:number,got?:number,t?:number}>=({at=[0,0,0],rotY=0,n=7,got=7,t=0})=>{
  const W=0.32*n+0.3,H=1.5;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W} d={0.5} at={[0,0,0]} h={H} o={0.28}/>
    {[-1,1].map(q=><group key={q}><RBox w={0.06} h={H} d={0.06} r={0.015} at={[q*W/2,0,0]} color={IDEA.WOOD2} shadow={false}/><RBox w={0.12} h={0.04} d={0.4} r={0.015} at={[q*W/2,0,0]} color={IDEA.WOOD2} shadow={false}/></group>)}
    <mesh position={[0,H-0.03,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.022,0.022,W+0.06,12]}/><M c={IDEA.WOOD}/></mesh>
    {Array.from({length:n},(_,i)=>{const x=(i-(n-1)/2)*0.32;const on=i<got;const sw=0.05*Math.sin(t*1.5+i);const c=on?IDEA.PEG[i%IDEA.PEG.length]:'#d9d3c8';
      return <group key={i} position={[x,H-0.05,0]} rotation={[0,0,sw]}>
        <Strut a={[0,0.03,0]} b={[0,-0.28,0]} r={0.004} color="#8a7a66"/>
        <mesh position={[0,-0.38,0]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.11,0.11,0.02,32]}/><M c={c} r={0.6}/></mesh>
        <mesh position={[0,-0.38,0.0105]} {...SK}><circleGeometry args={[0.075,32]}/><M c={on?IDEA.WHITE:'#ece7de'}/></mesh>
      </group>;})}
  </group>;};
// ○×の採点板：コルク色の板に、行ごとの丸い印（○＝緑の輪、×＝赤い十字）。marks は 'o'|'x'|'' の並び。shown で何個目まで出たか
export const ScoreBoard:React.FC<{at?:number[],rotY?:number,marks?:string[],shown?:number}>=({at=[0,0,0],rotY=0,marks=['o','x','o','o','x'],shown=99})=>{
  const n=marks.length;const H=0.25+n*0.22,W=1.2,Y0=0.6;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W} d={0.5} at={[0,0,0]} h={Y0+H} o={0.28}/>
    {[-1,1].map(q=><Strut key={q} a={[q*(W/2-0.12),0,0.15]} b={[q*(W/2-0.12),Y0+H*0.6,-0.02]} r={0.022} color={IDEA.WOOD2}/>)}
    <RBox w={W} h={H} d={0.05} r={0.02} at={[0,Y0,-0.03]} color={IDEA.WOOD} shadow={false} sink/>
    <mesh position={[0,Y0+H/2,0.0]}><planeGeometry args={[W-0.08,H-0.08]}/><M c="#e1c08e" r={1}/></mesh>
    {marks.map((m,i)=>{const y=Y0+H-0.2-i*0.22;return <group key={i}>
      {/* 行の札（無地の白い帯。項目名は2Dで重ねる） */}
      <mesh position={[-0.15,y,0.003]}><planeGeometry args={[0.7,0.15]}/><M c={IDEA.PAPER}/></mesh>
      {i<shown&&m==='o'&&<mesh position={[0.4,y,0.01]} {...SK}><torusGeometry args={[0.06,0.016,10,28]}/><M c={IDEA.GREEN} r={0.5}/></mesh>}
      {i<shown&&m==='x'&&[1,-1].map(q=><mesh key={q} position={[0.4,y,0.01]} rotation={[0,0,q*Math.PI/4]} {...SK}><boxGeometry args={[0.15,0.03,0.02]}/><M c={IDEA.RED} r={0.5}/></mesh>)}
    </group>;})}
  </group>;};
// 温度計ゲージ：台に立つ太い温度計。level 0〜1 で中の赤が上がる（level が高いほど橙→赤）。目盛りつき
export const Thermometer:React.FC<{at?:number[],rotY?:number,level?:number,h?:number}>=({at=[0,0,0],rotY=0,level=0.5,h=1.6})=>{
  const R=0.07,B=0.13;const lv=clamp01(level);const col=new THREE.Color(IDEA.YELLOW).lerp(new THREE.Color(IDEA.RED),lv).getStyle();const top=h-0.1;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.5} d={0.4} at={[0,0,0]} h={h} o={0.3}/>
    <RBox w={0.46} h={0.08} d={0.36} r={0.03} at={[0,0,0]} color={IDEA.DARK} shadow={false}/>
    {/* 外の管（白）と球 */}
    <mesh position={[0,0.08+B,0]} {...SK}><sphereGeometry args={[B,28,20]}/><M c={col} r={0.4}/></mesh>
    <mesh position={[0,0.08+B*1.4+(top-B*1.4)/2,-0.03]} {...SK}><capsuleGeometry args={[R,top-B*1.4,8,20]}/><M c={IDEA.WHITE} r={0.35}/></mesh>
    {/* 中の赤い柱：前に出して見えるように */}
    <mesh position={[0,0.08+B*1.5+(top-B*1.6)*lv/2,0.035]} {...SK}><boxGeometry args={[R*0.8,Math.max(0.01,(top-B*1.6)*lv),0.02]}/><M c={col} r={0.4}/></mesh>
    {Array.from({length:9},(_,i)=><RBox key={i} w={i%4===0?0.09:0.05} h={0.012} d={0.012} r={0.004} at={[R+0.015,0.08+B*1.6+(top-B*1.7)*i/8,-0.01]} color={IDEA.DARK} shadow={false} sink/>)}
  </group>;};

// =====================================================================
// 2) 比喩の道具
// =====================================================================
// 2本のねじれロープ：橙と青がねじれて1本になる（2つの要因のかけ算）。台の上に横に置く。twist でねじれの回数
export const TwistRopes:React.FC<{at?:number[],rotY?:number,len?:number,twist?:number,cols?:[string,string]}>=({at=[0,0,0],rotY=0,len=1.6,twist=3,cols=[IDEA.ORANGE,IDEA.BLUE]})=>{
  const R=0.035;const P=(ph:number)=>Array.from({length:40},(_,i)=>{const u=i/39;const a=u*twist*Math.PI*2+ph;const sep=0.045*(0.4+0.6*Math.min(1,(1-u)*3,u*3+0.3));return [-len/2+u*len,R+0.05+Math.sin(a)*sep,Math.cos(a)*sep];});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len*1.05} d={0.3} at={[0,0,0]} h={0.15} o={0.28}/>
    {/* 両はしの木の留め具 */}
    {[-1,1].map(q=><RBox key={q} w={0.1} h={0.16} d={0.16} r={0.03} at={[q*len/2,0,0]} color={IDEA.WOOD2} shadow={false}/>)}
    <Tube pts={P(0)} r={R} color={cols[0]} seg={120} rough={0.85}/>
    <Tube pts={P(Math.PI)} r={R} color={cols[1]} seg={120} rough={0.85}/>
  </group>;};
// ビーズのS字：板に立てた針金に色のビーズが S字のカーブで並ぶ（ゆっくり始まり急に伸び、また止まる）。k 0〜1 で左から並ぶ
export const BeadCurve:React.FC<{at?:number[],rotY?:number,w?:number,h?:number,n?:number,k?:number}>=({at=[0,0,0],rotY=0,w=1.6,h=0.9,n=26,k=1})=>{
  const pts=Array.from({length:n},(_,i)=>{const u=i/(n-1);const s=1/(1+Math.exp(-(u-0.5)*10));return [-w/2+u*w,0.12+s*h,0];});
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w+0.2} d={0.4} at={[0,0,0]} h={h} o={0.28}/>
    <RBox w={w+0.2} h={0.06} d={0.36} r={0.02} at={[0,0,0]} color={IDEA.WOOD} shadow={false}/>
    {/* 背の板（方眼の代わりに等間隔の細い線） */}
    <RBox w={w+0.2} h={h+0.3} d={0.03} r={0.01} at={[0,0.06,-0.15]} color={IDEA.PAPER} shadow={false} sink/>
    {Array.from({length:5},(_,i)=><mesh key={i} position={[0,0.12+i*h/4,-0.134]}><planeGeometry args={[w,0.006]}/><M c="#e2dccf"/></mesh>)}
    <Tube pts={pts.map(p=>[p[0],p[1],p[2]])} r={0.006} color={IDEA.IRON} seg={80}/>
    {pts.map((p,i)=>clamp01(k*n-i)>0&&<mesh key={i} position={p as any} scale={0.5+0.5*clamp01(k*n-i)} {...FL}><sphereGeometry args={[0.035,16,12]}/><M c={IDEA.PEG[i%IDEA.PEG.length]} r={0.35}/></mesh>)}
    {[pts[0],pts[n-1]].map((p,i)=><Strut key={'s'+i} a={[p[0],0.06,0]} b={[p[0],p[1],0]} r={0.008} color={IDEA.IRON}/>)}
  </group>;};
// ビー玉の盆：緑のフェルトを張った木の盆に、ビー玉の山。n 個（多いほど山が高い）。数を手で数える比喩
export const MarbleTray:React.FC<{at?:number[],rotY?:number,n?:number,w?:number,d?:number,seed?:number}>=({at=[0,0,0],rotY=0,n=60,w=0.9,d=0.6,seed=1})=>{
  const R=0.022;const P=useMemo(()=>{const out:number[][]=[];let i=0;for(let layer=0;out.length<n&&layer<8;layer++){const rr=Math.max(0.06,0.24-layer*0.035);const cnt=Math.round(Math.PI*rr*rr/(R*R*3.6));for(let j=0;j<cnt&&out.length<n;j++){const a=rnd(seed+i)*Math.PI*2,r=Math.sqrt(rnd(seed+i+50))*rr;out.push([Math.cos(a)*r,0.05+R+layer*R*1.7,Math.sin(a)*r*0.8,i]);i++;}}return out;},[n,seed]);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={d*1.05} at={[0,0,0]} h={0.15} o={0.28}/>
    <RBox w={w} h={0.05} d={d} r={0.02} at={[0,0,0]} color={IDEA.WOOD2} shadow={false}/>
    <mesh position={[0,0.051,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w-0.06,d-0.06]}/><M c={IDEA.FELT} r={1}/></mesh>
    {[-1,1].map(q=><RBox key={q} w={w} h={0.035} d={0.03} r={0.01} at={[0,0.05,q*(d/2-0.015)]} color={IDEA.WOOD} shadow={false} sink/>)}
    {[-1,1].map(q=><RBox key={'s'+q} w={0.03} h={0.035} d={d} r={0.01} at={[q*(w/2-0.015),0.05,0]} color={IDEA.WOOD} shadow={false} sink/>)}
    {P.map(([x,y,z,i])=><mesh key={i} position={[x,y,z]} {...SK}><sphereGeometry args={[R,14,10]}/><M c={IDEA.PEG[i%IDEA.PEG.length]} r={0.2} m={0.1}/></mesh>)}
  </group>;};
// 立体の迷路：白い低い壁の迷路の板。path 0〜1 で、入口からゴールまでの道に光る玉が進む（探す・試す比喩）。迷路は seed で決まる
export const Maze3D:React.FC<{at?:number[],rotY?:number,n?:number,cell?:number,path?:number,seed?:number}>=({at=[0,0,0],rotY=0,n=7,cell=0.22,path=0,seed=3})=>{
  // 迷路づくり（深さ優先）。壁の一覧と、入口(0,0)→出口(n-1,n-1)の道
  const {walls,route}=useMemo(()=>{const vis=Array.from({length:n},()=>Array(n).fill(false));const right=Array.from({length:n},()=>Array(n).fill(true));const down=Array.from({length:n},()=>Array(n).fill(true));
    let s=seed;const r=()=>{s++;return rnd(s);};const prev=new Map<string,string>();const st:[number,number][]=[[0,0]];vis[0][0]=true;
    while(st.length){const [x,y]=st[st.length-1];const nb=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[x+dx,y+dy]).filter(([a,b])=>a>=0&&b>=0&&a<n&&b<n&&!vis[a][b]);
      if(!nb.length){st.pop();continue;}const [a,b]=nb[Math.floor(r()*nb.length)];if(a>x)right[x][y]=false;if(a<x)right[a][b]=false;if(b>y)down[x][y]=false;if(b<y)down[a][b]=false;vis[a][b]=true;prev.set(a+','+b,x+','+y);st.push([a,b]);}
    const route:number[][]=[];let cur=(n-1)+','+(n-1);while(cur){const [a,b]=cur.split(',').map(Number);route.unshift([a,b]);cur=prev.get(cur)!;}
    const walls:number[][]=[];for(let x=0;x<n;x++)for(let y=0;y<n;y++){if(right[x][y]&&x<n-1)walls.push([x+1,y+0.5,0]);if(down[x][y]&&y<n-1)walls.push([x+0.5,y+1,1]);}
    return {walls,route};},[n,seed]);
  const S=n*cell;const W=0.03,H=0.09;const ox=-S/2,oz=-S/2;
  const pos=(u:number)=>{const f=clamp01(u)*(route.length-1);const i=Math.min(route.length-2,Math.floor(f));const k=f-i;const a=route[i],b=route[Math.min(route.length-1,i+1)];return [ox+(a[0]+(b[0]-a[0])*k+0.5)*cell,oz+(a[1]+(b[1]-a[1])*k+0.5)*cell];};
  const [bx,bz]=pos(path);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={S*1.08} d={S*1.08} at={[0,0,0]} h={0.15} o={0.28}/>
    <RBox w={S+0.06} h={0.05} d={S+0.06} r={0.02} at={[0,0,0]} color="#e8e1d4" shadow={false}/>
    {/* 外の壁（入口と出口をあける） */}
    <RBox w={S-cell} h={H} d={W} r={0.008} at={[cell/2,0.05,oz]} color={IDEA.WHITE} shadow={false} sink/>
    <RBox w={S-cell} h={H} d={W} r={0.008} at={[-cell/2,0.05,-oz]} color={IDEA.WHITE} shadow={false} sink/>
    <RBox w={W} h={H} d={S} r={0.008} at={[ox,0.05,0]} color={IDEA.WHITE} shadow={false} sink/>
    <RBox w={W} h={H} d={S} r={0.008} at={[-ox,0.05,0]} color={IDEA.WHITE} shadow={false} sink/>
    {walls.map(([x,y,o],i)=>o===0?<RBox key={i} w={W} h={H} d={cell+W} r={0.008} at={[ox+x*cell,0.05,oz+y*cell]} color={IDEA.WHITE} shadow={false} sink/>
      :<RBox key={i} w={cell+W} h={H} d={W} r={0.008} at={[ox+x*cell,0.05,oz+y*cell]} color={IDEA.WHITE} shadow={false} sink/>)}
    {/* 入口（緑）とゴール（赤）の印 */}
    <mesh position={[ox+cell/2,0.052,oz+cell/2]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[cell*0.32,20]}/><M c={IDEA.GREEN}/></mesh>
    <mesh position={[-ox-cell/2,0.052,-oz-cell/2]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[cell*0.32,20]}/><M c={IDEA.RED}/></mesh>
    {path>0&&<mesh position={[bx,0.05+cell*0.2,bz]} {...SK}><sphereGeometry args={[cell*0.2,16,12]}/><Glow c={IDEA.YELLOW} k={0.35}/></mesh>}
  </group>;};
// 振り子時計（大きな置き時計）：木の箱、丸い文字盤、針、下の窓で金の振り子が揺れる。t で振り子、hour・min で針（時）
export const PendulumClock:React.FC<{at?:number[],rotY?:number,t?:number,hour?:number,min?:number}>=({at=[0,0,0],rotY=0,t=0,hour=10,min=10})=>{
  const W=0.55,D=0.35,H=2.0;const sw=0.28*Math.sin(t*Math.PI);const ha=-(hour%12+min/60)/12*Math.PI*2,ma=-min/60*Math.PI*2;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.1} d={D*1.1} at={[0,0,0]} h={H} o={0.3}/>
    <RBox w={W+0.06} h={0.12} d={D+0.04} r={0.02} at={[0,0,0]} color={IDEA.WOOD2} shadow={false}/>
    <RBox w={W} h={H-0.5} d={D} r={0.02} at={[0,0.12,0]} color="#7a4a2b" shadow={false} sink/>
    <RBox w={W+0.08} h={0.5} d={D+0.06} r={0.04} at={[0,H-0.38,0]} color="#7a4a2b" shadow={false} sink/>
    <mesh position={[0,H-0.13+0.06,0]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.1,0.1,D+0.02,24,1,false,0,Math.PI]}/><M c="#7a4a2b"/></mesh>
    {/* 文字盤 */}
    <mesh position={[0,H-0.13,D/2+0.035]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.2,0.2,0.02,40]}/><M c={IDEA.GOLD} r={0.3} m={0.6}/></mesh>
    <mesh position={[0,H-0.13,D/2+0.046]}><circleGeometry args={[0.17,40]}/><M c={IDEA.PAPER}/></mesh>
    {Array.from({length:12},(_,i)=>{const a=i/12*Math.PI*2;return <mesh key={i} position={[Math.sin(a)*0.145,H-0.13+Math.cos(a)*0.145,D/2+0.048]} rotation={[0,0,-a]}><planeGeometry args={[0.012,i%3?0.025:0.04]}/><M c={IDEA.DARK}/></mesh>;})}
    <group position={[0,H-0.13,D/2+0.05]}>
      <group rotation={[0,0,ha]}><mesh position={[0,0.045,0]}><boxGeometry args={[0.016,0.09,0.004]}/><M c={IDEA.DARK}/></mesh></group>
      <group rotation={[0,0,ma]}><mesh position={[0,0.065,0.003]}><boxGeometry args={[0.01,0.13,0.004]}/><M c={IDEA.DARK}/></mesh></group>
    </group>
    {/* 振り子の窓（暗い面）と金の振り子 */}
    <mesh position={[0,0.75,D/2+0.003]}><planeGeometry args={[W-0.16,1.0]}/><M c="#3a2a20" r={0.9}/></mesh>
    <group position={[0,1.2,D/2+0.02]} rotation={[0,0,sw]}>
      <mesh position={[0,-0.3,0]} {...SK}><boxGeometry args={[0.015,0.6,0.008]}/><M c={IDEA.GOLD} r={0.3} m={0.6}/></mesh>
      <mesh position={[0,-0.62,0]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.07,0.07,0.015,28]}/><M c={IDEA.GOLD} r={0.3} m={0.6}/></mesh>
    </group>
  </group>;};
// 時計台：れんがの塔に4面の時計、とがった屋根。color で塔の色（赤と青の2本を並べて2つの時間に）。hour・min で針
export const ClockTower:React.FC<{at?:number[],rotY?:number,color?:string,roof?:string,hour?:number,min?:number,h?:number}>=({at=[0,0,0],rotY=0,color='#c97a5a',roof='#4f5a6b',hour=3,min=0,h=3.2})=>{
  const W=0.9;const ha=-(hour%12+min/60)/12*Math.PI*2,ma=-min/60*Math.PI*2;const cy=h-0.55;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={W*1.2} d={W*1.2} at={[0,0,0]} h={h} o={0.32}/>
    <RBox w={W+0.15} h={0.25} d={W+0.15} r={0.03} at={[0,0,0]} color="#b9b2a6" shadow={false}/>
    <RBox w={W} h={h-0.25} d={W} r={0.03} at={[0,0.25,0]} color={color} shadow={false} sink/>
    <RBox w={0.3} h={0.6} d={0.04} r={0.08} at={[0,0.25,W/2]} color={IDEA.WOOD2} shadow={false} sink/>
    {[0.9,1.6].map(y=><RBox key={y} w={0.16} h={0.32} d={0.03} r={0.06} at={[0,y,W/2]} color="#3b3f4a" shadow={false} sink/>)}
    <RBox w={W+0.1} h={0.1} d={W+0.1} r={0.02} at={[0,h-0.05,0]} color="#b9b2a6" shadow={false} sink/>
    <mesh position={[0,h+0.05+0.45,0]} rotation={[0,Math.PI/4,0]} {...SK}><coneGeometry args={[W*0.78,0.9,4]}/><M c={roof} r={0.7}/></mesh>
    {[0,1,2,3].map(q=><group key={q} rotation={[0,q*Math.PI/2,0]}><group position={[0,cy,W/2+0.01]}>
      <mesh rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.3,0.3,0.03,40]}/><M c="#e9e2d2"/></mesh>
      <mesh position={[0,0,0.016]}><ringGeometry args={[0.26,0.29,40]}/><M c={IDEA.DARK}/></mesh>
      <group position={[0,0,0.02]} rotation={[0,0,ha]}><mesh position={[0,0.07,0]}><boxGeometry args={[0.025,0.14,0.006]}/><M c={IDEA.DARK}/></mesh></group>
      <group position={[0,0,0.025]} rotation={[0,0,ma]}><mesh position={[0,0.1,0]}><boxGeometry args={[0.016,0.2,0.006]}/><M c={IDEA.DARK}/></mesh></group>
    </group></group>)}
  </group>;};
// 量子コンピュータ：天井からつるす銅色の段（円盤）を細い管がつなぐ形。うちの版は段ごとに色の帯、いちばん下に青く光る小さな芯。cool 0〜1 で芯の光
// at は床の中心（天井からつるす代わりに、上の梁つきの台に下げる）
export const QuantumRig:React.FC<{at?:number[],rotY?:number,cool?:number,t?:number}>=({at=[0,0,0],rotY=0,cool=1,t=0})=>{
  const H=2.3;const tiers=[[0.42,1.95],[0.36,1.6],[0.3,1.28],[0.24,0.98],[0.18,0.72]];
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={1.4} d={1.0} at={[0,0,0]} h={H} o={0.28}/>
    {/* 台と門形の梁 */}
    <RBox w={1.4} h={0.08} d={1.0} r={0.03} at={[0,0,0]} color={IDEA.DARK} shadow={false}/>
    {[-1,1].map(q=><RBox key={q} w={0.08} h={H-0.08} d={0.08} r={0.02} at={[q*0.62,0.08,0]} color={IDEA.STEEL} shadow={false} sink/>)}
    <RBox w={1.32} h={0.1} d={0.14} r={0.03} at={[0,H,0]} color={IDEA.STEEL} shadow={false} sink/>
    <mesh position={[0,H-0.08,0]} {...SK}><cylinderGeometry args={[0.03,0.03,0.16,12]}/><M c={IDEA.STEEL} r={0.3} m={0.6}/></mesh>
    {tiers.map(([r,y],i)=><group key={i}>
      <mesh position={[0,y,0]} {...SK}><cylinderGeometry args={[r,r,0.05,40]}/><M c={IDEA.COPPER} r={0.3} m={0.7}/></mesh>
      <mesh position={[0,y-0.03,0]} {...SK}><cylinderGeometry args={[r*0.97,r*0.97,0.012,40]}/><M c={IDEA.PEG[i]} r={0.6}/></mesh>
      {i<tiers.length-1&&Array.from({length:6},(_,j)=>{const a=j/6*Math.PI*2+i*0.3;const r2=tiers[i+1][0];return <Strut key={j} a={[Math.cos(a)*r*0.75,y-0.03,Math.sin(a)*r*0.75]} b={[Math.cos(a)*r2*0.75,tiers[i+1][1]+0.025,Math.sin(a)*r2*0.75]} r={0.008} color={IDEA.GOLD}/>;})}
      {/* 管（中心の柱） */}
      {i<tiers.length-1&&<Strut a={[0,y-0.03,0]} b={[0,tiers[i+1][1]+0.025,0]} r={0.02} color={IDEA.COPPER}/>}
    </group>)}
    <Strut a={[0,H-0.16,0]} b={[0,tiers[0][1]+0.025,0]} r={0.025} color={IDEA.STEEL}/>
    {/* 芯 */}
    <Strut a={[0,tiers[4][1]-0.03,0]} b={[0,0.5,0]} r={0.015} color={IDEA.COPPER}/>
    <mesh position={[0,0.45,0]} {...SK}><sphereGeometry args={[0.06,20,14]}/><Glow c="#6fc2ff" k={0.6*cool*(0.9+0.1*Math.sin(t*3))}/></mesh>
  </group>;};

// =====================================================================
// 3) 舞台
// =====================================================================
// 観客スタンド：段々の席（rows 段）に人の頭の代わりの色の丸、手前に無地の大きな看板（どちらの立場かは2Dで重ねる）
// color でスタンドの色。cheer 0〜1 で丸が上下に跳ねる
export const Bleachers:React.FC<{at?:number[],rotY?:number,w?:number,rows?:number,color?:string,cheer?:number,t?:number,fill?:number}>=({at=[0,0,0],rotY=0,w=2.4,rows=4,color=IDEA.BLUE,cheer=0,t=0,fill=1})=>{
  const SD=0.35,SH=0.25;const n=Math.floor(w/0.22);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.05} d={rows*SD*1.1} at={[0,0,-rows*SD/2]} h={rows*SH} o={0.3}/>
    {Array.from({length:rows},(_,r)=><group key={r}>
      <RBox w={w} h={SH*(r+1)} d={SD} r={0.02} at={[0,0,-r*SD-SD/2]} color={r%2?color:new THREE.Color(color).multiplyScalar(0.85).getStyle()} shadow={false} sink/>
      {Array.from({length:n},(_,i)=>{if(rnd(r*31+i)>fill)return null;const x=(i-(n-1)/2)*0.22+(r%2)*0.06;const hop=cheer*Math.max(0,Math.sin(t*6+i*1.3+r))*0.06;
        return <group key={i} position={[x,SH*(r+1)+hop,-r*SD-SD/2]}>
          <mesh position={[0,0.09,0]} {...(hop>0.001?FL:SK)}><capsuleGeometry args={[0.055,0.08,6,10]}/><M c={IDEA.PEG[(i+r*2)%6]} r={0.7}/></mesh>
          <mesh position={[0,0.225,0]} {...(hop>0.001?FL:SK)}><sphereGeometry args={[0.05,14,10]}/><M c={['#f2d3b5','#d9a77e','#a87454','#f5dcc2'][(i+r)%4]} r={0.7}/></mesh>
        </group>;})}
    </group>)}
    {/* 手前の看板（無地） */}
    {[-1,1].map(q=><Strut key={q} a={[q*w*0.25,0,0.35]} b={[q*w*0.25,0.9,0.35]} r={0.025} color={IDEA.WOOD2}/>)}
    <RBox w={w*0.7} h={0.36} d={0.05} r={0.03} at={[0,0.62,0.38]} color={IDEA.WHITE} shadow={false} sink/>
    <RBox w={w*0.7} h={0.05} d={0.055} r={0.02} at={[0,0.62,0.38]} color={color} shadow={false} sink/>
  </group>;};
// 駅のホーム：コンクリートの台、黄色い点字の帯、屋根と柱、ベンチ、無地の行き先表示板（文字は2Dで重ねる）
// TownKit の TrainCar・Rails と並べる大きさ（模型の大きさ）。上面 PLATFORM_TOP
export const PLATFORM_TOP=0.18;
export const StationPlatform:React.FC<{at?:number[],rotY?:number,len?:number}>=({at=[0,0,0],rotY=0,len=3})=>{
  const D=0.7,RH=0.9;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={len*1.03} d={D*1.05} at={[0,0,0]} h={RH} o={0.3}/>
    <RBox w={len} h={PLATFORM_TOP} d={D} r={0.02} at={[0,0,0]} color="#c9c4ba" shadow={false}/>
    <mesh position={[0,PLATFORM_TOP+0.002,D/2-0.07]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[len-0.02,0.05]}/><M c={IDEA.YELLOW}/></mesh>
    {[-0.35,0,0.35].map(k=><RBox key={k} w={0.04} h={RH-0.02} d={0.04} r={0.01} at={[k*len,PLATFORM_TOP,-0.1]} color={IDEA.STEEL} shadow={false} sink/>)}
    <mesh position={[0,PLATFORM_TOP+RH,-0.05]} rotation={[0.12,0,0]} {...SK}><boxGeometry args={[len*0.85,0.04,0.6]}/><M c="#5a6472" r={0.6}/></mesh>
    {/* 行き先表示（つるした黒い板の中に白い無地の帯） */}
    {[-1,1].map(q=><Strut key={q} a={[q*0.22,PLATFORM_TOP+RH-0.03,-0.08]} b={[q*0.22,PLATFORM_TOP+RH-0.18,-0.08]} r={0.006} color={IDEA.IRON}/>)}
    <RBox w={0.6} h={0.16} d={0.04} r={0.015} at={[0,PLATFORM_TOP+RH-0.34,-0.08]} color={IDEA.DARK} shadow={false} sink/>
    <mesh position={[0,PLATFORM_TOP+RH-0.26,-0.058]}><planeGeometry args={[0.52,0.09]}/><Glow c="#f6e7b0" k={0.2}/></mesh>
    {/* ベンチ */}
    <group position={[len*0.2,PLATFORM_TOP,-0.2]}>
      {[-1,1].map(q=><RBox key={q} w={0.03} h={0.12} d={0.12} r={0.008} at={[q*0.2,0,0]} color={IDEA.IRON} shadow={false} sink/>)}
      <RBox w={0.5} h={0.025} d={0.14} r={0.008} at={[0,0.12,0]} color={IDEA.WOOD} shadow={false} sink/>
    </group>
  </group>;};
// レースカー：低い車体・前後の羽・大きなタイヤ・運転席。color と num（番号の白い丸。数字は2Dで）。t でタイヤが回る、at は底の中心
export const RaceCar:React.FC<{at?:number[],rotY?:number,color?:string,t?:number,s?:number}>=({at=[0,0,0],rotY=0,color=IDEA.RED,t=0,s=1})=>{
  const WR=0.12;const spin=-t*12;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={1.3} d={0.6} at={[0,0,0]} h={0.3} o={0.32}/>
    {/* 車体（前が細い） */}
    <mesh position={[0,WR+0.02,0]} rotation={[0,0,-Math.PI/2]} scale={[1,1,0.7]} {...SK}><cylinderGeometry args={[0.04,0.11,1.0,20]}/><M c={color} r={0.35}/></mesh>
    <RBox w={0.5} h={0.12} d={0.36} r={0.05} at={[-0.12,WR-0.06,0]} color={color} rough={0.35} shadow={false} sink/>
    {/* 運転席とヘルメット */}
    <mesh position={[-0.05,WR+0.1,0]} {...SK}><sphereGeometry args={[0.06,16,12]}/><M c={IDEA.YELLOW} r={0.3}/></mesh>
    <mesh position={[0.0,WR+0.1,0]} rotation={[0,0,-Math.PI/2]} {...SK}><cylinderGeometry args={[0.02,0.05,0.06,12]}/><M c={IDEA.DARK} r={0.3}/></mesh>
    {/* 番号の白い丸（横） */}
    {[-1,1].map(q=><mesh key={q} position={[-0.15,WR+0.0,q*0.181]} rotation={[0,q>0?0:Math.PI,0]}><circleGeometry args={[0.05,20]}/><M c={IDEA.WHITE}/></mesh>)}
    {/* 前の羽と後ろの羽 */}
    <RBox w={0.12} h={0.02} d={0.5} r={0.008} at={[0.5,0.04,0]} color={IDEA.DARK} shadow={false} sink/>
    {[-1,1].map(q=><Strut key={q} a={[-0.42,WR+0.02,q*0.1]} b={[-0.47,WR+0.18,q*0.1]} r={0.012} color={IDEA.DARK}/>)}
    <RBox w={0.14} h={0.03} d={0.46} r={0.008} at={[-0.48,WR+0.17,0]} color={color} shadow={false} sink/>
    {/* タイヤ */}
    {[[0.36,0.21],[-0.33,0.23]].map(([x,z],i)=>[-1,1].map(q=><group key={i+'_'+q} position={[x,WR,q*z]} rotation={[Math.PI/2,0,0]}><group rotation={[0,spin,0]}>
      <mesh {...SK}><cylinderGeometry args={[WR,WR,i?0.12:0.09,24]}/><M c="#23262c" r={0.8}/></mesh>
      <mesh position={[0,q*(i?0.061:0.046),0]} {...SK}><cylinderGeometry args={[WR*0.5,WR*0.5,0.005,16]}/><M c={IDEA.STEEL} r={0.3} m={0.6}/></mesh>
      <mesh position={[WR*0.3,q*(i?0.063:0.048),0]} {...SK}><boxGeometry args={[0.02,0.004,0.02]}/><M c={IDEA.DARK}/></mesh>
    </group></group>))}
  </group>;};
// 火山：岩の山、上に赤い溶岩の口、流れ出る溶岩の筋、煙の玉。erupt 0〜1 で煙と溶岩が増える
export const Volcano:React.FC<{at?:number[],rotY?:number,s?:number,erupt?:number,t?:number}>=({at=[0,0,0],rotY=0,s=1,erupt=0.5,t=0})=>{
  const g=useMemo(()=>new THREE.LatheGeometry(Array.from({length:16},(_,i)=>{const u=i/15;const r=1.2*(1-u)+0.28*u+0.06*Math.sin(u*9);return V2(Math.max(0.0001,r),u*1.2);}),28),[]);
  const e=clamp01(erupt);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={2.6} d={2.6} at={[0,0,0]} h={1.2} round o={0.32}/>
    <mesh geometry={g} {...SK}><M c={IDEA.ROCK} r={0.95}/></mesh>
    <mesh position={[0,1.2,0]} rotation={[-Math.PI/2,0,0]} {...SK}><circleGeometry args={[0.27,24]}/><Glow c={IDEA.LAVA} k={0.4+0.2*e}/></mesh>
    {/* 溶岩の筋 3本（山肌に沿う） */}
    {[0.4,2.3,4.1].map((a,i)=>{const L=0.3+0.6*e*(i===0?1:0.7);const pts=Array.from({length:8},(_,j)=>{const u=j/7*L;const r=0.27+u*0.93/1.2*1.2*0.78;const y=1.2-u*1.2*0.83;return [Math.cos(a+0.1*Math.sin(j))*(r+0.02),y,Math.sin(a+0.1*Math.sin(j))*(r+0.02)];});
      return <Tube key={i} pts={pts} r={0.04} color={IDEA.LAVA} seg={30}/>;})}
    {/* 煙の玉 */}
    {Array.from({length:Math.round(2+4*e)},(_,i)=>{const ph=(t*0.25+i/6)%1;return <mesh key={i} position={[Math.sin(i*2.1)*0.15+ph*0.2,1.3+ph*1.2,Math.cos(i*1.7)*0.12]} scale={0.12+ph*0.25} {...FL}><sphereGeometry args={[1,16,12]}/><M c={new THREE.Color('#8d8b87').lerp(new THREE.Color('#d8d4cc'),ph).getStyle()} r={1}/></mesh>;})}
  </group>;};
// 帆船：木の船体、3本のマスト、白い四角い帆（ふくらみ）、旗（無地）。bob で上下、StoryKit の Sea に浮かべる（at の y は水面）
export const SailShip:React.FC<{at?:number[],rotY?:number,s?:number,bob?:number}>=({at=[0,0,0],rotY=0,s=1,bob=0})=>{
  const hull=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-1.0,0.0);sh.lineTo(0.85,0.0);sh.quadraticCurveTo(1.3,0.0,1.4,0.3);sh.lineTo(-1.1,0.32);sh.closePath();const g=new THREE.ExtrudeGeometry(sh,{depth:0.5,bevelEnabled:true,bevelSize:0.04,bevelThickness:0.04,bevelSegments:3});g.translate(0,-0.12,-0.25);return g;},[]);
  const sail=useMemo(()=>{const g=new THREE.PlaneGeometry(1,1,8,8);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,0.12*(1-4*x*x)*(1-1.2*y*y));}g.computeVertexNormals();return g;},[]);
  const y=Math.sin(bob)*0.03;const masts=[[-0.55,1.1,0.55],[0.05,1.4,0.7],[0.6,1.0,0.5]];
  return <group position={[at[0],at[1]+y,at[2]] as any} rotation={[0,rotY,Math.sin(bob*0.8)*0.03]} scale={s}>
    <mesh geometry={hull} {...SK}><M c={IDEA.WOOD2} r={0.75}/></mesh>
    <mesh position={[0.15,0.215,0]} rotation={[-Math.PI/2,0,0]} {...SK}><planeGeometry args={[2.1,0.48]}/><M c={IDEA.WOOD} r={0.8}/></mesh>
    {/* 船べりの白い帯 */}
    {[-1,1].map(q=><mesh key={q} position={[0.15,0.08,q*0.292]} rotation={[0,q>0?0:Math.PI,0]}><planeGeometry args={[2.2,0.04]}/><M c={IDEA.CREAM}/></mesh>)}
    {masts.map(([x,h,w],i)=><group key={i} position={[x,0.2,0]}>
      <mesh position={[0,h/2,0]} {...SK}><cylinderGeometry args={[0.025,0.03,h,10]}/><M c="#6e4a2c"/></mesh>
      {[0.35,0.75].filter(k=>k*h<h-0.15).map(k=><group key={k}>
        <mesh position={[0,h*k+0.2,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.012,0.012,w*0.95+0.08,8]} /><M c="#6e4a2c"/></mesh>
        <mesh geometry={sail} position={[0,h*k,0.02]} scale={[w*0.95,0.44,1]} rotation={[0,Math.PI/2,0]} {...SK}><meshStandardMaterial color="#f6f1e6" roughness={0.9} side={THREE.DoubleSide}/></mesh>
      </group>)}
      <mesh position={[0.1,h+0.02,0]} {...SK}><boxGeometry args={[0.18,0.1,0.006]}/><M c={IDEA.RED}/></mesh>
    </group>)}
  </group>;};
// 神殿の銀行：階段3段・円柱6本・三角の屋根。無地の帯（名前は2Dで）。重い金庫の扉が奥に
export const TempleBank:React.FC<{at?:number[],rotY?:number,w?:number,cols?:number}>=({at=[0,0,0],rotY=0,w=2.6,cols=6})=>{
  const D=1.6,CH=1.5,ST=0.12;const top=ST*3+CH;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.1} d={D*1.1} at={[0,0,0]} h={top+0.6} o={0.32}/>
    {[0,1,2].map(i=><RBox key={i} w={w-i*0.12} h={ST} d={D-i*0.12} r={0.015} at={[0,i*ST,0]} color={i%2?'#ece6da':'#e2dccf'} shadow={false} sink/>)}
    {/* 奥の壁と扉 */}
    <RBox w={w-0.6} h={CH} d={0.1} r={0.02} at={[0,ST*3,-D/2+0.35]} color="#d9d2c4" shadow={false} sink/>
    <RBox w={0.5} h={0.9} d={0.05} r={0.02} at={[0,ST*3,-D/2+0.4]} color={IDEA.IRON} shadow={false} sink/>
    <mesh position={[0,ST*3+0.5,-D/2+0.43]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.12,0.12,0.02,24]}/><M c={IDEA.GOLD} r={0.3} m={0.6}/></mesh>
    {Array.from({length:cols},(_,i)=>{const x=(i-(cols-1)/2)*(w-0.5)/(cols-1);return <group key={i} position={[x,ST*3,D/2-0.35]}>
      <RBox w={0.22} h={0.06} d={0.22} r={0.01} at={[0,0,0]} color="#efe9dd" shadow={false} sink/>
      <mesh position={[0,CH/2,0]} {...SK}><cylinderGeometry args={[0.075,0.085,CH-0.12,16]}/><M c="#f3eee4" r={0.7}/></mesh>
      <RBox w={0.22} h={0.06} d={0.22} r={0.01} at={[0,CH-0.06,0]} color="#efe9dd" shadow={false} sink/>
    </group>;})}
    <RBox w={w-0.1} h={0.18} d={D-0.4} r={0.02} at={[0,top,-0.1]} color="#ece6da" shadow={false} sink/>
    <mesh position={[0,top+0.18,D/2-0.3]} {...SK}><extrudeGeometry args={[new THREE.Shape([V2(-w/2+0.05,0),V2(w/2-0.05,0),V2(0,0.45)]),{depth:0.05,bevelEnabled:false}]}/><M c="#e2dccf"/></mesh>
    {[-1,1].map(q=><mesh key={q} position={[q*(w/4-0.02),top+0.18+0.225,-0.1+0.0]} rotation={[0,0,-q*Math.atan2(0.45,w/2-0.05)]} {...SK}><boxGeometry args={[Math.hypot(w/2,0.45)+0.06,0.05,D-0.3]}/><M c="#9aa0a8" r={0.7}/></mesh>)}
    <mesh position={[0,top+0.09,D/2-0.3+0.051]}><planeGeometry args={[w*0.4,0.1]}/><M c="#f7f3ea"/></mesh>
  </group>;};
// 灯台：白と赤のしまの塔、上に灯室（黄色い灯り）と黒い屋根、手すり。spin で灯りの前のおおいが回り、光が向く方向がわかる。岩の土台つき
export const Lighthouse:React.FC<{at?:number[],rotY?:number,h?:number,spin?:number,lit?:number}>=({at=[0,0,0],rotY=0,h=3,spin=0,lit=1})=>{
  const R0=0.5,R1=0.33;const bands=5;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={R0*3.2} d={R0*3.2} at={[0,0,0]} h={h} round o={0.32}/>
    {[0,1,2,3,4,5].map(i=><mesh key={i} position={[Math.cos(i)*R0*1.1,0.1,Math.sin(i)*R0*1.1]} scale={[0.28,0.18+rnd(i)*0.1,0.24]} {...SK}><sphereGeometry args={[1,12,8]}/><M c={IDEA.ROCK} r={0.95}/></mesh>)}
    {Array.from({length:bands},(_,i)=>{const y0=0.15+i*(h-0.15)/bands,y1=0.15+(i+1)*(h-0.15)/bands;const r0=R0+(R1-R0)*(y0/h),r1=R0+(R1-R0)*(y1/h);
      return <mesh key={i} position={[0,(y0+y1)/2,0]} {...SK}><cylinderGeometry args={[r1,r0,y1-y0,28]}/><M c={i%2?IDEA.RED:IDEA.WHITE} r={0.6}/></mesh>;})}
    <mesh position={[0,0.075,0]} {...SK}><cylinderGeometry args={[R0+0.04,R0+0.08,0.15,28]}/><M c="#b9b2a6" r={0.9}/></mesh>
    <RBox w={0.22} h={0.42} d={0.04} r={0.08} at={[0,0.15,R0-0.02]} color={IDEA.WOOD2} shadow={false} sink/>
    {/* 回廊と手すり */}
    <mesh position={[0,h+0.03,0]} {...SK}><cylinderGeometry args={[R1+0.15,R1+0.15,0.06,28]}/><M c={IDEA.DARK}/></mesh>
    {Array.from({length:14},(_,i)=>{const a=i/14*Math.PI*2;return <Strut key={i} a={[Math.cos(a)*(R1+0.13),h+0.06,Math.sin(a)*(R1+0.13)]} b={[Math.cos(a)*(R1+0.13),h+0.22,Math.sin(a)*(R1+0.13)]} r={0.008} color={IDEA.DARK}/>;})}
    <mesh position={[0,h+0.22,0]} rotation={[Math.PI/2,0,0]} {...SK}><torusGeometry args={[R1+0.13,0.01,6,32]}/><M c={IDEA.DARK}/></mesh>
    {/* 灯室：黄色い灯りと、回るおおい（半分だけ覆う） */}
    <mesh position={[0,h+0.06+0.22,0]} {...SK}><cylinderGeometry args={[R1*0.75,R1*0.75,0.44,24]}/><Glow c="#ffe7a0" k={0.45*lit}/></mesh>
    <group position={[0,h+0.06,0]} rotation={[0,spin,0]}>
      <mesh position={[0,0.22,0]} {...SK}><cylinderGeometry args={[R1*0.78,R1*0.78,0.44,24,1,true,Math.PI*0.25,Math.PI*1.5]}/><meshStandardMaterial color={IDEA.DARK} side={THREE.DoubleSide} roughness={0.6}/></mesh>
    </group>
    {[0,1,2,3].map(i=>{const a=i/4*Math.PI*2+Math.PI/4;return <Strut key={'f'+i} a={[Math.cos(a)*R1*0.8,h+0.06,Math.sin(a)*R1*0.8]} b={[Math.cos(a)*R1*0.8,h+0.5,Math.sin(a)*R1*0.8]} r={0.012} color={IDEA.DARK}/>;})}
    <mesh position={[0,h+0.5+0.17,0]} {...SK}><coneGeometry args={[R1+0.08,0.34,24]}/><M c={IDEA.DARK}/></mesh>
    <mesh position={[0,h+0.88,0]} {...SK}><sphereGeometry args={[0.04,12,10]}/><M c={IDEA.DARK}/></mesh>
  </group>;};
// コースターのレール：pts を通る2本の赤いレールと枕木、地面までの白い支柱。car 0〜1 で小さな車両がレールを進む（上がって一気に落ちる、のように）
export const CoasterTrack:React.FC<{at?:number[],rotY?:number,pts?:number[][],car?:number,color?:string}>=({at=[0,0,0],rotY=0,pts=[[-2.4,0.3,0],[-1.2,0.6,0],[-0.2,1.8,0],[0.4,1.9,0],[1.2,0.4,0],[2.0,0.8,0],[2.6,0.5,0]],car=-1,color=IDEA.RED})=>{
  const curve=useMemo(()=>new THREE.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2]))),[JSON.stringify(pts)]);
  const N=60;const samples=useMemo(()=>Array.from({length:N+1},(_,i)=>{const u=i/N;const p=curve.getPoint(u),tg=curve.getTangent(u);const side=V(0,1,0).cross(tg).normalize();return {p,tg,side};}),[curve]);
  const rail=(q:number)=>samples.map(s=>[s.p.x+s.side.x*0.12*q,s.p.y,s.p.z+s.side.z*0.12*q]);
  const cu=clamp01(car);const cp=curve.getPoint(cu),ct=curve.getTangent(cu);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Tube pts={rail(1)} r={0.022} color={color} seg={200} rough={0.4}/>
    <Tube pts={rail(-1)} r={0.022} color={color} seg={200} rough={0.4}/>
    {samples.filter((_,i)=>i%2===0).map((s,i)=><mesh key={i} position={[s.p.x,s.p.y-0.02,s.p.z]} quaternion={new THREE.Quaternion().setFromUnitVectors(V(1,0,0),s.tg)} {...SK}><boxGeometry args={[0.03,0.025,0.3]}/><M c={IDEA.WOOD2}/></mesh>)}
    {samples.filter((_,i)=>i%5===2).map((s,i)=><group key={'p'+i}>
      <Strut a={[s.p.x,0,s.p.z]} b={[s.p.x,s.p.y-0.03,s.p.z]} r={0.025} color={IDEA.WHITE}/>
      <Shade w={0.12} d={0.12} at={[s.p.x,0,s.p.z]} h={s.p.y} round o={0.25}/>
    </group>)}
    {car>=0&&<group position={[cp.x,cp.y+0.02,cp.z]} quaternion={new THREE.Quaternion().setFromUnitVectors(V(1,0,0),ct)}>
      <RBox w={0.32} h={0.14} d={0.26} r={0.05} at={[0,0,0]} color={IDEA.YELLOW} rough={0.35} shadow={false} sink/>
      <RBox w={0.12} h={0.06} d={0.22} r={0.02} at={[-0.06,0.14,0]} color={IDEA.DARK} shadow={false} sink/>
    </group>}
  </group>;};
// ジャングルジム：色の鉄パイプの立方体の格子（n×n×n）。公園の地面の上に。color 列で段ごとの色
export const JungleGym:React.FC<{at?:number[],rotY?:number,n?:number,cell?:number,cols?:string[]}>=({at=[0,0,0],rotY=0,n=3,cell=0.5,cols=[IDEA.RED,IDEA.YELLOW,IDEA.BLUE,IDEA.GREEN]})=>{
  const S=n*cell;const o=-S/2;const R=0.022;const bars:[number[],number[],string][]=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){bars.push([[o+i*cell,0,o+j*cell],[o+i*cell,S,o+j*cell],IDEA.STEEL]);}
  for(let k=1;k<=n;k++){const c=cols[(k-1)%cols.length];for(let i=0;i<=n;i++){bars.push([[o,k*cell,o+i*cell],[o+S,k*cell,o+i*cell],c]);bars.push([[o+i*cell,k*cell,o],[o+i*cell,k*cell,o+S],c]);}}
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={S*1.15} d={S*1.15} at={[0,0,0]} h={S} o={0.3}/>
    {bars.map(([a,b,c],i)=><Strut key={i} a={a} b={b} r={R} color={c}/>)}
    {Array.from({length:(n+1)*(n+1)},(_,i)=><mesh key={'f'+i} position={[o+Math.floor(i/(n+1))*cell,0.015,o+(i%(n+1))*cell]}><cylinderGeometry args={[0.04,0.045,0.03,12]}/><M c={IDEA.IRON}/></mesh>)}
  </group>;};
// すごろく盤：大きな盤に色のマスが曲がりくねった道で n マス、スタートとゴールのマス、こまとサイコロ。pos で駒が何マス目か（小数で途中）
export const SugorokuBoard:React.FC<{at?:number[],rotY?:number,n?:number,pos?:number,w?:number,d?:number}>=({at=[0,0,0],rotY=0,n=24,pos=0,w=2.4,d=1.6})=>{
  // 蛇行する道（行ごとに左右反転）
  const perRow=8;const rows=Math.ceil(n/perRow);const cellW=(w-0.3)/perRow,cellD=(d-0.3)/rows;
  const cellAt=(i:number)=>{const r=Math.floor(i/perRow),c=i%perRow;const cc=r%2?perRow-1-c:c;return [-w/2+0.15+cellW*(cc+0.5),d/2-0.15-cellD*(r+0.5)];};
  const pi=Math.min(n-1,Math.max(0,pos));const i0=Math.floor(pi),k=pi-i0;const a=cellAt(i0),b=cellAt(Math.min(n-1,i0+1));const hop=Math.sin(k*Math.PI)*0.12;
  return <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.04} d={d*1.04} at={[0,0,0]} h={0.1} o={0.28}/>
    <RBox w={w} h={0.06} d={d} r={0.03} at={[0,0,0]} color={IDEA.WOOD} shadow={false}/>
    <RBox w={w-0.08} h={0.01} d={d-0.08} r={0.005} at={[0,0.06,0]} color="#f3ead8" shadow={false} sink/>
    {Array.from({length:n},(_,i)=>{const [x,z]=cellAt(i);const c=i===0?IDEA.GREEN:i===n-1?IDEA.RED:IDEA.PEG[i%6];return <RBox key={i} w={cellW*0.86} h={0.02} d={cellD*0.7} r={0.012} at={[x,0.07,z]} color={c} shadow={false} sink/>;})}
    {/* 駒（帽子のような形）とサイコロ */}
    <group position={[a[0]+(b[0]-a[0])*k,0.088+hop,a[1]+(b[1]-a[1])*k]}>
      <mesh position={[0,0.06,0]} {...(hop>0.001?FL:SK)}><coneGeometry args={[0.05,0.12,20]}/><M c={IDEA.DARK} r={0.4}/></mesh>
      <mesh position={[0,0.13,0]} {...(hop>0.001?FL:SK)}><sphereGeometry args={[0.035,16,12]}/><M c={IDEA.DARK} r={0.4}/></mesh>
    </group>
    <group position={[w/2-0.25,0.068,-d/2+0.25]} rotation={[0,0.5,0]}>
      <RBox w={0.1} h={0.1} d={0.1} r={0.018} at={[0,0,0]} color={IDEA.WHITE} shadow={false} sink/>
      {[[0,0.101,0],[0.02,0.101,0.02],[-0.02,0.101,-0.02]].map((p,i)=><mesh key={i} position={p as any} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.009,10]}/><M c={i===0?IDEA.RED:IDEA.DARK}/></mesh>)}
    </group>
  </group>;};
// 展示台：白い角の丸い台に、低い柵とロープ（赤）。上に children（展示する物）を置く。上面 PEDESTAL_TOP
export const PEDESTAL_TOP=0.9;
export const Pedestal:React.FC<{at?:number[],rotY?:number,w?:number,rope?:boolean,children?:any}>=({at=[0,0,0],rotY=0,w=0.6,rope=true,children})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={w*1.1} d={w*1.1} at={[0,0,0]} h={PEDESTAL_TOP} o={0.3}/>
    <RBox w={w+0.06} h={0.05} d={w+0.06} r={0.02} at={[0,0,0]} color="#e6e0d4" shadow={false}/>
    <RBox w={w} h={PEDESTAL_TOP-0.1} d={w} r={0.02} at={[0,0.05,0]} color={IDEA.WHITE} shadow={false} sink/>
    <RBox w={w+0.06} h={0.05} d={w+0.06} r={0.02} at={[0,PEDESTAL_TOP-0.05,0]} color="#e6e0d4" shadow={false} sink/>
    {rope&&[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z],i)=><group key={i} position={[x*(w/2+0.35),0,z*(w/2+0.35)]}>
      <mesh position={[0,0.015,0]}><cylinderGeometry args={[0.07,0.08,0.03,16]}/><M c={IDEA.GOLD} r={0.3} m={0.6}/></mesh>
      <mesh position={[0,0.03+0.3,0]} {...SK}><cylinderGeometry args={[0.018,0.018,0.6,12]}/><M c={IDEA.GOLD} r={0.3} m={0.6}/></mesh>
      <mesh position={[0,0.66,0]} {...SK}><sphereGeometry args={[0.035,14,10]}/><M c={IDEA.GOLD} r={0.3} m={0.6}/></mesh>
    </group>)}
    {rope&&[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]].map(([x0,z0,x1,z1],i)=>{const A=[x0*(w/2+0.35),0.6,z0*(w/2+0.35)],B=[x1*(w/2+0.35),0.6,z1*(w/2+0.35)];const mid=[(A[0]+B[0])/2,0.47,(A[2]+B[2])/2];
      return <Tube key={'r'+i} pts={[A,mid,B]} r={0.016} color="#a8242c" seg={16}/>;})}
    <group position={[0,PEDESTAL_TOP,0]}>{children}</group>
  </group>;
