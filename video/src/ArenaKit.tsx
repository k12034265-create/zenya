// 勝負の体育館キット（やわらかい昼の世界。SoftKit の上に作る）
// 体育館(Arena)・勝負卓(MatchTable)・スコア枠(ScoreFrame)・勝ち星コイン(WinCoin)・札の山/塔(CardStack)・
// 空のトロフィー台(TrophyStand)・黒いキャビネット(BlackCabinet)・チェス(SoftChess)・囲碁(SoftGo)・光の筋(LightBeam)
// 決まり: 物は底の高さで置く。グローなし。コイン 黄=人の勝ち／紺=AIの勝ち。文字は立体に書かない
import React,{useMemo,useLayoutEffect,useRef} from 'react';
import * as THREE from 'three';
import {SOFT,RBox,Shade} from './SoftKit';
import {AiNet2} from './AiNet2';

export const AR={FLOOR:'#e9c286',WALL:'#f5e3c4',WOOD:'#e3b574',WOOD2:'#cf9a58',NAVY:'#233B7A',YEL:'#F2B93B',SEAT:'#5a74b8',WIN:'#fffaf0',PAPER:'#ffffff'};
export const ARENA={W:24,D:18,Z0:-9,Z1:9,H:8};

// ---- 体育館：床・壁・窓・観客席・扉 ----
export const Arena:React.FC=()=>{
  const wins=[-6,-1.5,3,7.5];
  return <group>
    {/* 床の木目の帯（明暗の細い帯で床の板を見せる） */}
    {Array.from({length:12}).map((_,i)=><mesh key={i} rotation={[-Math.PI/2,0,0]} position={[-11+i*2,0.003,0]}><planeGeometry args={[1.0,24]}/><meshStandardMaterial color={i%2?'#efcd97':'#e7c088'} roughness={0.85}/></mesh>)}
    {/* 奥の壁・天井 */}
    <mesh position={[0,4,-9.2]}><boxGeometry args={[24.6,8,0.4]}/><meshStandardMaterial color={AR.WALL} roughness={1}/></mesh>
    <mesh position={[0,8.1,0]}><boxGeometry args={[24.6,0.3,40]}/><meshBasicMaterial color={'#efe0c6'}/></mesh>
    {/* 左右の壁と窓 */}
    {[-1,1].map(sd=><group key={sd}>
      <mesh position={[sd*12.2,4,0]}><boxGeometry args={[0.4,8,40]}/><meshStandardMaterial color={AR.WALL} roughness={1}/></mesh>
      {wins.map(z=><group key={z}>
        <mesh position={[sd*11.96,4.9,z]}><boxGeometry args={[0.06,3.2,2.6]}/><meshStandardMaterial color={'#d9c7a8'} roughness={0.8}/></mesh>
        <mesh position={[sd*11.92,4.9,z]} rotation={[0,-sd*Math.PI/2,0]}><planeGeometry args={[2.4,3.0]}/><meshBasicMaterial color={AR.WIN} toneMapped={false}/></mesh>
      </group>)}
      {/* 観客席：壁ぎわに3段 */}
      {[0,1,2].map(k=><group key={k}>
        <RBox w={2.4} h={0.5+k*0.5} d={36} r={0.05} at={[sd*(10.6+k*0.7),0,0]} color={AR.WOOD2} shadow={false}/>
        {Array.from({length:14}).map((_,j)=><RBox key={j} w={0.5} h={0.18} d={0.45} r={0.06} at={[sd*(10.6+k*0.7),1.0+k*0.5,-8+j*1.22]} color={AR.SEAT} shadow={false}/>)}
      </group>)}
    </group>)}
    {/* 奥の扉2つ */}
    {[-9,9].map(x=><group key={x}><RBox w={1.5} h={2.6} d={0.12} r={0.04} at={[x,0,-8.9]} color={'#cfae80'} shadow={false}/></group>)}
    {/* 奥の巾木の帯 */}
    <RBox w={24} h={0.4} d={0.2} r={0.05} at={[0,0,-8.95]} color={AR.WOOD2} shadow={false}/>
  </group>;};

// ---- 勝ち星コイン（黄=人／紺=AI）。flip 0→1 で1回ひっくり返る。表は +z 向き ----
export const COIN_R=0.4;
export const WinCoin:React.FC<{at?:number[],who?:'h'|'a',flip?:number,r?:number,faceUp?:boolean,spin?:number}>=({at=[0,0,0],who='h',flip=0,r=COIN_R,faceUp=false,spin})=>{
  const a=who==='h'?AR.YEL:AR.NAVY,b=who==='h'?AR.NAVY:AR.YEL;
  const rotX=faceUp?-Math.PI/2:Math.PI/2; // 立てて置く(+z向き)か、寝かせる
  return <group position={at as any} rotation={faceUp?[0,0,0]:[0,flip*Math.PI,0]}>
    <group rotation={[faceUp?0:Math.PI/2,0,0]}>
      <mesh material={[new THREE.MeshStandardMaterial({color:'#d9a62e',roughness:0.55}),new THREE.MeshStandardMaterial({color:flip>0.5&&!faceUp?b:a,roughness:0.5}),new THREE.MeshStandardMaterial({color:flip>0.5&&!faceUp?a:b,roughness:0.5})]}><cylinderGeometry args={[r,r,0.09,40]}/></mesh>
      <mesh position={[0,0.047,0]}><cylinderGeometry args={[r*0.62,r*0.62,0.006,32]}/><meshStandardMaterial color={flip>0.5&&!faceUp?b:a} roughness={0.35}/></mesh>
    </group>
    {spin!==undefined&&<group rotation={[0,0,spin]}><mesh position={[r*0.62,0,0.05]}><sphereGeometry args={[0.045,16,12]}/><meshStandardMaterial color={AR.NAVY} roughness={0.5}/></mesh></group>}
  </group>;};

// ---- スコア枠：奥の壁の高いところに。穴8つ。coins=[ 'h'|'a' x8 ] ----
export const ScoreFrame:React.FC<{at?:number[],coins:('h'|'a'|'-')[],flip?:number[]}>=({at=[0,4.2,-9.0],coins,flip=[]})=>{
  const W=9.2,H=1.45,T=0.22;
  return <group position={at as any}>
    <mesh position={[0,0,T/2]}><boxGeometry args={[W,H,T]}/><meshStandardMaterial color={AR.WOOD} roughness={0.7}/></mesh>
    <mesh position={[0,0,T+0.001]}><boxGeometry args={[W-0.3,H-0.3,0.02]}/><meshStandardMaterial color={'#d6a566'} roughness={0.8}/></mesh>
    {coins.map((c,i)=>{const x=(i-3.5)*1.08;return <group key={i}>
      <mesh position={[x,0,T+0.012]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[COIN_R+0.05,COIN_R+0.05,0.02,40]}/><meshStandardMaterial color={'#9c6c37'} roughness={0.9}/></mesh>
      {c!=='-'&&<WinCoin at={[x,0,T+0.07]} who={c} flip={flip[i]||0}/>}
    </group>;})}
  </group>;};

// AIの球：球の内側の重なりは検査の対象外（球は固定の見た目）
export const AiBall:React.FC<any>=(props)=>{const r=useRef<THREE.Group>(null);
  useLayoutEffect(()=>{r.current?.traverse(o=>{o.userData.lintSkip=true;});});
  return <group ref={r}><AiNet2 {...props}/></group>;};
// ---- 勝負卓：丸い卓＋人の椅子（左）＋AIの台座と球（右）。seatCard=座席札 ----
export const TABLE_H=0.75,TABLE_R=0.9;
export const MatchTable:React.FC<{at?:number[],f?:number,power?:number,seatCard?:number,n?:number,aiOn?:boolean,children?:any}>=({at=[0,0,0],f=0,power=0.3,seatCard=0,n=46,aiOn=true,children})=>
  <group position={at as any}>
    <Shade w={2.3} d={2.3} at={[0,0,0]} h={TABLE_H} round o={0.34}/>
    {/* 卓の天板・脚 */}
    <mesh position={[0,TABLE_H-0.05,0]}><cylinderGeometry args={[TABLE_R,TABLE_R,0.1,48]}/><meshStandardMaterial color={AR.WOOD} roughness={0.7}/></mesh>
    <mesh position={[0,TABLE_H-0.14,0]}><cylinderGeometry args={[TABLE_R-0.05,TABLE_R-0.05,0.08,48]}/><meshStandardMaterial color={AR.WOOD2} roughness={0.8}/></mesh>
    {[0,1,2,3].map(k=>{const a=k*Math.PI/2+Math.PI/4;return <RBox key={k} w={0.12} h={TABLE_H-0.18} d={0.12} r={0.03} at={[Math.cos(a)*0.55,0,Math.sin(a)*0.55]} color={AR.WOOD2} shadow={false}/>;})}
    {/* 人の椅子（左・卓のほうを向く） */}
    <group position={[-1.35,0,0]}>
      <Shade w={0.75} d={0.75} at={[0,0,0]} h={0.5} o={0.34}/>
      <RBox w={0.62} h={0.1} d={0.62} r={0.04} at={[0,0.42,0]} color={AR.WOOD} shadow={false}/>
      {[[-0.25,-0.25],[0.25,-0.25],[-0.25,0.25],[0.25,0.25]].map(([x,z],i)=><RBox key={i} w={0.07} h={0.42} d={0.07} r={0.02} at={[x,0,z]} color={AR.WOOD2} shadow={false}/>)}
      <RBox w={0.08} h={0.62} d={0.62} r={0.04} at={[-0.27,0.52,0]} color={AR.WOOD} shadow={false}/>
      {seatCard>0&&<mesh position={[0.02,0.525+0.03*(1-seatCard)+ (1-seatCard)*0.3,0]} rotation={[-Math.PI/2,0,0.1]}><boxGeometry args={[0.5,0.38,0.014]}/><meshStandardMaterial color={AR.PAPER} roughness={0.9}/></mesh>}
    </group>
    {/* AIの台座と球 */}
    {aiOn&&<mesh position={[0.35,TABLE_H+0.07,0]}><cylinderGeometry args={[0.36,0.4,0.14,40]}/><meshStandardMaterial color={AR.NAVY} roughness={0.6}/></mesh>}
    {aiOn&&<AiBall f={f} p={[0.35,TABLE_H+0.14+0.62,0]} s={0.55} power={power} n={n} col="#4f86d8" rings={false}/>}
    {children}
  </group>;

// ---- 札の山と塔（プログラミングの卓）。高さ h（メートル）で山・塔を作る ----
export const CardStack:React.FC<{at?:number[],h:number,w?:number,color?:string,k?:number}>=({at=[0,0,0],h,w=0.34,color=AR.PAPER,k=1})=>{
  const hh=Math.max(0.01,h*k);const n=Math.max(1,Math.round(hh/0.05));
  return <group position={at as any}>
    <Shade w={w*1.4} d={w*1.1} at={[0,0,0]} h={Math.min(hh,0.5)} o={0.3}/>
    {Array.from({length:n}).map((_,i)=><RBox key={i} w={w+((i%3)-1)*0.012} h={hh/n*0.92} d={w*0.75} r={0.012} at={[((i*7)%5-2)*0.004,i*hh/n,0]} color={i%2?'#f3efe6':color} rotY={((i*5)%7-3)*0.012} shadow={false}/>)}
  </group>;};

// ---- 空のトロフィー台：円柱台（上は空）。spot=スポット光の板の濃さ ----
export const TrophyStand:React.FC<{at?:number[],spot?:number}>=({at=[0,0,0],spot=1})=>
  <group position={at as any}>
    <Shade w={1.7} d={1.7} at={[0,0,0]} h={0.7} round o={0.34}/>
    {spot>0&&<mesh position={[0,0.004,0]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><circleGeometry args={[1.5,48]}/><meshBasicMaterial color={'#fff7d8'} transparent opacity={0.55*spot} depthWrite={false}/></mesh>}
    <mesh position={[0,0.08,0]}><cylinderGeometry args={[0.62,0.66,0.16,48]}/><meshStandardMaterial color={AR.WOOD2} roughness={0.7}/></mesh>
    <mesh position={[0,0.4,0]}><cylinderGeometry args={[0.5,0.5,0.64,48]}/><meshStandardMaterial color={'#f1e7d3'} roughness={0.7}/></mesh>
    <mesh position={[0,0.73,0]}><cylinderGeometry args={[0.56,0.56,0.08,48]}/><meshStandardMaterial color={AR.WOOD} roughness={0.6}/></mesh>
    <mesh position={[0,0.775,0]}><cylinderGeometry args={[0.3,0.3,0.012,40]}/><meshStandardMaterial color={'#c7ae73'} roughness={0.5}/></mesh>
  </group>;

// ---- 黒いキャビネット（チェスの相手の装置）：箱＋ランプ4つ。文字なし ----
export const BlackCabinet:React.FC<{at?:number[],lamps?:number,rotY?:number}>=({at=[0,0,0],lamps=1,rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.9} d={0.8} at={[0,0,0]} h={0.9} o={0.36}/>
    <RBox w={0.6} h={0.9} d={0.5} r={0.05} at={[0,0,0]} color={'#2c2d36'} rough={0.55} shadow={false}/>
    {[0,1,2,3].map(i=><mesh key={i} position={[0,0.22+i*0.17,0.26]}><sphereGeometry args={[0.036,16,12]}/><meshStandardMaterial color={i<lamps*4?'#f6d64a':'#5a5a62'} roughness={0.4}/></mesh>)}
  </group>;

// ---- チェス（やわらかい駒）。kind: pawn/king。fall 0→1 で王が倒れる ----
export const SoftPiece:React.FC<{at?:number[],kind?:'pawn'|'king',dark?:boolean,fall?:number,s?:number}>=({at=[0,0,0],kind='pawn',dark=false,fall=0,s=1})=>{
  const c=dark?'#34353e':'#f6efe0';
  const h=kind==='king'?0.42:0.3;
  return <group position={at as any} scale={s}>
    <Shade w={0.2} d={0.2} at={[0,0,0]} h={h} round o={0.38}/>
    <group rotation={[0,0,-fall*Math.PI/2]} position={[0,fall*0.1,0]}>
      <mesh position={[0,0.03,0]}><cylinderGeometry args={[0.085,0.1,0.06,24]}/><meshStandardMaterial color={c} roughness={0.5}/></mesh>
      <mesh position={[0,h*0.4,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.045,0.075,h*0.6,24]}/><meshStandardMaterial color={c} roughness={0.5}/></mesh>
      <mesh position={[0,h*0.74,0]} userData={{allowSink:true}}><sphereGeometry args={[kind==='king'?0.065:0.06,24,16]}/><meshStandardMaterial color={c} roughness={0.5}/></mesh>
      {kind==='king'&&<><mesh position={[0,h*0.74+0.1,0]} userData={{allowSink:true}}><boxGeometry args={[0.03,0.1,0.03]}/><meshStandardMaterial color={c} roughness={0.5}/></mesh><mesh position={[0,h*0.74+0.11,0]} userData={{allowSink:true}}><boxGeometry args={[0.09,0.03,0.03]}/><meshStandardMaterial color={c} roughness={0.5}/></mesh></>}
    </group>
  </group>;};
const checkTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?'#b98b57':'#f3e3c4';g.fillRect(i*32,j*32,32,32);}t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();
// 盤の上面の高さ＝at[1]+0.1。マス(i,j)は盤の中心から (i-3.5)*0.1
export const SoftChessBoard:React.FC<{at?:number[],children?:any}>=({at=[0,0,0],children})=>
  <group position={at as any}>
    <Shade w={1.3} d={1.3} at={[0,0,0]} h={0.1} o={0.3}/>
    <RBox w={1.24} h={0.07} d={1.24} r={0.02} at={[0,0,0]} color={AR.WOOD2} shadow={false}/>
    <mesh position={[0,0.073,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[1.1,1.1]}/><meshStandardMaterial map={checkTex()} roughness={0.8}/></mesh>
    <group position={[0,0.075,0]}>{children}</group>
  </group>;
export const sq=(i:number,j:number)=>[(i-3.5)*0.1375,0,(j-3.5)*0.1375];

// ---- 囲碁（やわらかい盤と石）。石は [i,j,黒=1] の配列 ----
const goTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;g.fillStyle='#e8bf78';g.fillRect(0,0,256,256);g.strokeStyle='#7a5328';g.lineWidth=2;for(let i=0;i<9;i++){g.beginPath();g.moveTo(20+i*27,20);g.lineTo(20+i*27,236);g.stroke();g.beginPath();g.moveTo(20,20+i*27);g.lineTo(236,20+i*27);g.stroke();}t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();
export const SoftGo:React.FC<{at?:number[],stones:number[][],drop?:number}>=({at=[0,0,0],stones,drop=1})=>
  <group position={at as any}>
    <Shade w={1.0} d={1.0} at={[0,0,0]} h={0.14} o={0.3}/>
    {[[-1,-1],[1,-1],[-1,1],[1,1]].map(([x,z],i)=><RBox key={i} w={0.08} h={0.08} d={0.08} r={0.02} at={[x*0.34,0,z*0.34]} color={AR.WOOD2} shadow={false}/>)}
    <RBox w={0.88} h={0.12} d={0.88} r={0.025} at={[0,0.08,0]} color={'#e8bf78'} shadow={false}/>
    <mesh position={[0,0.2+0.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.8,0.8]}/><meshStandardMaterial map={goTex()} roughness={0.8}/></mesh>
    {stones.map(([i,j,b],k)=>{const last=k===stones.length-1;const y=0.2+0.02+(last?(1-drop)*0.5:0);return <mesh key={k} position={[(i-4)*0.0875*1.0*0.99,y,(j-4)*0.0875*0.99]} scale={[1,0.45,1]} userData={last&&drop<1?{float:true}:{}}><sphereGeometry args={[0.038,20,14]}/><meshStandardMaterial color={b?'#2d2d33':'#f7f3ea'} roughness={0.35}/></mesh>;})}
  </group>;

// ---- 光の筋：床の上の細長い光の板（固定。不透明度だけ変える） ----
export const LightBeam:React.FC<{at?:number[],len?:number,w?:number,o?:number}>=({at=[0,0,0],len=4,w=1.6,o=0.5})=>
  <mesh position={[at[0],0.006,at[2]]} rotation={[-Math.PI/2,0,0]} userData={{lintSkip:true}}><planeGeometry args={[w,len]}/><meshBasicMaterial color={'#fff6d0'} transparent opacity={o} depthWrite={false}/></mesh>;

// 8卓の位置（入口 z=+11 から見て手前4卓 z=+3、奥4卓 z=-2）。番号 0〜7: 手前が 0-3、奥が 4-7（x=-6,-2,2,6）
export const TABLE_POS:number[][]=[[-6,0,3],[-2,0,3],[2,0,3],[6,0,3],[-6,0,-2],[-2,0,-2],[2,0,-2],[6,0,-2]];

// ---- 人（両腕つきのコマ）。arms 0=下げる 1=万歳。at は足もと（底）----
export const Person:React.FC<{at?:number[],arms?:number,s?:number,color?:string,rotY?:number,lean?:number}>=({at=[0,0,0],arms=0,s=1.6,color='#6fb3d2',rotY=0,lean=0})=>
  <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={0.34} d={0.34} at={[0,0,0]} h={0.4} round o={0.4}/>
    <group rotation={[lean,0,0]}>
      <mesh position={[0,0.17,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.1,0.13,0.34,24]}/><meshStandardMaterial color={color} roughness={0.7}/></mesh>
      <mesh position={[0,0.42,0]} userData={{allowSink:true}}><sphereGeometry args={[0.105,24,16]}/><meshStandardMaterial color={'#f3d2b3'} roughness={0.7}/></mesh>
      {[-1,1].map(sd=><group key={sd} position={[sd*0.125,0.3,0]} rotation={[0,0,sd*(0.25+arms*2.5)]}>
        <mesh position={[0,-0.1,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.032,0.032,0.22,12]}/><meshStandardMaterial color={color} roughness={0.7}/></mesh>
      </group>)}
    </group>
  </group>;
