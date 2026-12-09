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
      {c!=='-'&&<EmblemTile at={[x,0.42,T+0.032]} who={c}/>}
    </group>;})}
  </group>;};

// AIの球：球の内側の重なりは検査の対象外（球は固定の見た目）
export const AiBall:React.FC<any>=(props)=>{const r=useRef<THREE.Group>(null);
  useLayoutEffect(()=>{r.current?.traverse(o=>{o.userData.lintSkip=true;});});
  return <group ref={r}><AiNet2 {...props}/></group>;};
// ---- 勝負卓：丸い卓＋人の椅子（左）＋AIの台座と球（右）。seatCard=座席札 ----
export const TABLE_H=0.75,TABLE_R=0.9;
export const MatchTable:React.FC<{at?:number[],f?:number,power?:number,seatCard?:number,n?:number,aiOn?:boolean,children?:any}>=({at=[0,0,0],f=0,power=0.55,seatCard=0,n=46,aiOn=true,children})=>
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
    {aiOn&&<AiBall f={f} p={[0.35,TABLE_H+0.14+0.62,0]} s={0.55} power={power} n={n}/>}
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

// ================= 8つの勝負の道具（やわらかい昼の世界用）。at は底の中心 =================
const M=(c:string,r=0.6)=><meshStandardMaterial color={c} roughness={r}/>;
// 金メダル：台＋支柱＋円盤＋リボン
export const Medal:React.FC<{at?:number[]}>=({at=[0,0,0]})=>
  <group position={at as any}>
    <RBox w={0.5} h={0.05} d={0.3} r={0.02} at={[0,0,0]} color={'#cdb98f'}/>
    <RBox w={0.05} h={0.41} d={0.05} r={0.015} at={[0,0.05,0]} color={'#cdb98f'} shadow={false}/>
    <mesh position={[0,0.7,0.03]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.24,0.24,0.05,40]}/>{M('#f0c340',0.35)}</mesh>
    <mesh position={[0,0.7,0.058]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.17,0.17,0.01,40]}/>{M('#e0a92a',0.4)}</mesh>
    <group rotation={[0,0,0.32]} position={[-0.07,0.958,0.03]}><RBox w={0.11} h={0.26} d={0.02} r={0.01} at={[0,0,0]} color={'#d6453d'} shadow={false}/></group>
    <group rotation={[0,0,-0.32]} position={[0.07,0.958,0.03]}><RBox w={0.11} h={0.26} d={0.02} r={0.01} at={[0,0,0]} color={'#3f6fd1'} shadow={false}/></group>
  </group>;
// ノートパソコン：画面にはコードの行（色の帯）
const codeTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=256;c.height=160;const g=c.getContext('2d')!;g.fillStyle='#1d2433';g.fillRect(0,0,256,160);const cols=['#7fd1b9','#f2b93b','#8fb8ff','#e98ab0','#c3d17a'];for(let i=0;i<9;i++){let x=14+((i*7)%3)*14;let k=0;while(x<220&&k<4){const w=18+((i*13+k*29)%46);g.fillStyle=cols[(i+k)%5];g.fillRect(x,14+i*15,w,7);x+=w+8;k++;}}t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;};})();
export const Laptop:React.FC<{at?:number[]}>=({at=[0,0,0]})=>
  <group position={at as any}>
    <RBox w={0.78} h={0.05} d={0.55} r={0.02} at={[0,0,0]} color={'#c9ced8'}/>
    <group position={[0,0.05,-0.26]} rotation={[-0.22,0,0]}>
      <RBox w={0.78} h={0.5} d={0.04} r={0.02} at={[0,0,0]} color={'#aab1bf'} shadow={false} sink/>
      <mesh position={[0,0.26,0.0215]}><planeGeometry args={[0.7,0.43]}/><meshBasicMaterial map={codeTex()} toneMapped={false}/></mesh>
    </group>
  </group>;
// 金庫：丸いダイヤル・取っ手・左下に穴
export const SafeBox:React.FC<{at?:number[],rotY?:number}>=({at=[0,0,0],rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={0.8} h={0.75} d={0.55} r={0.05} at={[0,0,0]} color={'#7d889c'}/>
    <RBox w={0.66} h={0.6} d={0.04} r={0.03} at={[0,0.08,0.295]} color={'#99a4b8'} shadow={false}/>
    <mesh position={[0.0,0.45,0.335]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.14,0.14,0.04,32]}/>{M('#e6c35a',0.4)}</mesh>
    <mesh position={[0,0.45,0.36]} rotation={[Math.PI/2,0,0]}><boxGeometry args={[0.035,0.01,0.2]}/>{M('#7b5d17')}</mesh>
    <RBox w={0.06} h={0.22} d={0.05} r={0.02} at={[0.22,0.2,0.34]} color={'#e6c35a'} shadow={false}/>
    <mesh position={[-0.22,0.2,0.325]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.07,0.07,0.02,24]}/><meshBasicMaterial color={'#14161d'}/></mesh>
  </group>;
// 売店：カウンター＋しま模様のひさし＋商品
export const Shop:React.FC<{at?:number[]}>=({at=[0,0,0]})=>
  <group position={at as any}>
    <RBox w={0.9} h={0.38} d={0.45} r={0.04} at={[0,0,0]} color={'#e2b27a'}/>
    {[-0.42,0.42].map(x=><RBox key={x} w={0.04} h={0.62} d={0.04} r={0.01} at={[x,0.38,-0.15]} color={'#b88a58'} shadow={false}/>)}
    {Array.from({length:6}).map((_,i)=><RBox key={i} w={0.15} h={0.05} d={0.5} r={0.01} at={[-0.375+i*0.15,0.98,-0.05]} color={i%2?'#ffffff':'#d9423b'} shadow={false}/>)}
    <RBox w={0.14} h={0.16} d={0.12} r={0.03} at={[-0.28,0.38,0.05]} color={'#7cc47f'} shadow={false}/>
    <mesh position={[0,0.48,0.05]}><sphereGeometry args={[0.1,20,14]}/>{M('#e86a6a')}</mesh>
    <RBox w={0.16} h={0.12} d={0.14} r={0.03} at={[0.28,0.38,0.05]} color={'#6fb3d2'} shadow={false}/>
  </group>;
// 試験管ラック：色のちがう液体の試験管5本
export const TubeRack:React.FC<{at?:number[]}>=({at=[0,0,0]})=>
  <group position={at as any}>
    <RBox w={0.85} h={0.05} d={0.28} r={0.02} at={[0,0,0]} color={'#d9b98a'}/>
    <RBox w={0.85} h={0.04} d={0.28} r={0.02} at={[0,0.2,0]} color={'#d9b98a'} shadow={false}/>
    {[-0.38,0.38].map(x=><RBox key={x} w={0.04} h={0.2} d={0.24} r={0.01} at={[x,0.05,0]} color={'#c9a56f'} shadow={false}/>)}
    {['#e86a6a','#f2b93b','#7cc47f','#6fb3d2','#b79be0'].map((c,i)=><group key={i} position={[-0.32+i*0.16,0,0]}>
      <mesh position={[0,0.22,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.045,0.045,0.34,20]}/><meshStandardMaterial color={'#eaf4f8'} roughness={0.2} transparent opacity={0.35}/></mesh>
      <mesh position={[0,0.16,0]} userData={{allowSink:true}}><cylinderGeometry args={[0.036,0.036,0.2,20]}/>{M(c,0.4)}</mesh>
    </group>)}
  </group>;
// ロボットアーム（体の卓）：土台・腕・ひじ・つかむ手
export const ArmBot:React.FC<{at?:number[],bend?:number}>=({at=[0,0,0],bend=0})=>
  <group position={at as any}>
    <mesh position={[0,0.06,0]}><cylinderGeometry args={[0.26,0.3,0.12,32]}/>{M('#9aa3b5')}</mesh>
    <RBox w={0.12} h={0.5} d={0.12} r={0.03} at={[0,0.1,0]} color={'#f1ede4'} shadow={false} sink/>
    <mesh position={[0,0.62,0]} userData={{allowSink:true}}><sphereGeometry args={[0.1,20,14]}/>{M('#e8a65a')}</mesh>
    <group position={[0,0.62,0]} rotation={[0,0,-1.1+bend]}>
      <RBox w={0.12} h={0.5} d={0.12} r={0.03} at={[0,0,0]} color={'#f1ede4'} shadow={false} sink/>
      <RBox w={0.2} h={0.05} d={0.1} r={0.015} at={[0,0.5,0]} color={'#555d70'} shadow={false} sink/>
      {[-0.07,0.07].map(x=><RBox key={x} w={0.035} h={0.14} d={0.07} r={0.01} at={[x,0.55,0]} color={'#555d70'} shadow={false} sink/>)}
    </group>
  </group>;
// 日めくりカレンダー：赤い帯・リング・年の札。flip 0→1 で手前の「2026」の紙が上へ取れ、下の「2027」が出る
const yearTexCache:{[k:string]:THREE.Texture}={};
const yearTex=(t:string,fg:string)=>{if(yearTexCache[t+fg])return yearTexCache[t+fg];const c=document.createElement('canvas');c.width=512;c.height=320;const g=c.getContext('2d')!;
  g.fillStyle='#fffdf6';g.fillRect(0,0,512,320);g.fillStyle=fg;g.font='bold 190px "Noto Sans CJK JP","Hiragino Sans",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,150);
  g.fillStyle='#9a9a9a';g.font='bold 34px "Noto Sans CJK JP","Hiragino Sans",sans-serif';g.fillText('— —',256,282);
  const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;yearTexCache[t+fg]=x;return x;};
export const DeskCalendar:React.FC<{at?:number[],flip?:number,a?:string,b?:string}>=({at=[0,0,0],flip=0,a='2026',b='2027'})=>
  <group position={at as any}>
    <RBox w={1.1} h={0.05} d={0.45} r={0.02} at={[0,0,0]} color={'#cdb98f'}/>
    <RBox w={1.0} h={0.7} d={0.05} r={0.02} at={[0,0.05,-0.1]} color={'#f6f1e6'} shadow={false}/>
    <mesh position={[0,0.4,-0.0735]}><planeGeometry args={[0.96,0.6]}/><meshBasicMaterial map={yearTex(b,'#d9423b')} toneMapped={false}/></mesh>
    <RBox w={1.0} h={0.16} d={0.06} r={0.02} at={[0,0.75,-0.1]} color={'#d9423b'} shadow={false}/>
    {[-0.3,0,0.3].map(x=><mesh key={x} position={[x,0.83,-0.06]} userData={{allowSink:true}}><torusGeometry args={[0.04,0.012,10,20]}/>{M('#8a8a92',0.4)}</mesh>)}
    <group position={[0,flip*1.2,0]} visible={flip<0.98} userData={{float:true}}>
      <mesh position={[0,0.4,-0.066]}><planeGeometry args={[0.96,0.6]}/><meshBasicMaterial map={yearTex(a,'#2b2a30')} toneMapped={false}/></mesh>
    </group>
  </group>;
// 台に載ったAIの球（台は載せる面の高さ y に置く）
export const AiOnPedestal:React.FC<{at?:number[],f?:number,s?:number}>=({at=[0,0,0],f=0,s=0.5})=>
  <group position={at as any}>
    <mesh position={[0,0.07,0]}><cylinderGeometry args={[0.3,0.34,0.14,36]}/>{M(AR.NAVY)}</mesh>
    <AiBall f={f} p={[0,0.14+s*1.2,0]} s={s} power={0.55}/>
  </group>;
// 勝負の道具の番号（0チェス 1囲碁 2金メダル 3ノートパソコン 4金庫 5売店 6試験管 7ロボットアーム）。at は台の上面
export const GameProp:React.FC<{k:number,at?:number[]}>=({k,at=[0,0,0]})=>{
  switch(k){
    case 0:return <group position={at as any}><SoftChessBoard at={[0,0,0]}>{[[0,3],[1,2],[1,4]].map(([i,j],n)=><SoftPiece key={n} at={sq(i,j)} kind={n===0?'king':'pawn'} s={0.5}/>)}{[[7,4],[6,3]].map(([i,j],n)=><SoftPiece key={n} at={sq(i,j)} kind={n===0?'king':'pawn'} dark s={0.5}/>)}</SoftChessBoard></group>;
    case 1:return <SoftGo at={at} stones={[[3,3,1],[5,4,0],[4,5,1],[4,3,0]]} drop={1}/>;
    case 2:return <Medal at={at}/>;
    case 3:return <Laptop at={at}/>;
    case 4:return <SafeBox at={at}/>;
    case 5:return <Shop at={at}/>;
    case 6:return <TubeRack at={at}/>;
    default:return <ArmBot at={at}/>;
  }};

// ---- 勝ち星のマーク：黄＝人の勝ち（人のかたち）／紺＝AIの勝ち（点と線の球）。旗とスコア枠で同じ絵 ----
const emblemCache:{[k:string]:THREE.Texture}={};
export const emblemTex=(who:'h'|'a')=>{if(emblemCache[who])return emblemCache[who];
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d')!;
  if(who==='h'){g.fillStyle=AR.YEL;g.fillRect(0,0,256,256);g.fillStyle='#fffaf0';
    g.beginPath();g.arc(128,92,34,0,Math.PI*2);g.fill();
    g.beginPath();g.moveTo(66,214);g.quadraticCurveTo(66,142,128,142);g.quadraticCurveTo(190,142,190,214);g.closePath();g.fill();}
  else{g.fillStyle=AR.NAVY;g.fillRect(0,0,256,256);const pts:number[][]=[];for(let i=0;i<9;i++){const a=i*0.7+0.3,r=i%3===0?0:(i%2?64:44);pts.push([128+Math.cos(a)*r+(i===0?0:0),128+Math.sin(a*1.3)*r*0.95]);}
    g.strokeStyle='#ffffff';g.lineWidth=3;g.beginPath();g.arc(128,128,76,0,Math.PI*2);g.stroke();
    g.lineWidth=2;for(let i=0;i<pts.length;i++)for(let j=i+1;j<pts.length;j++){if(Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1])<62){g.beginPath();g.moveTo(pts[i][0],pts[i][1]);g.lineTo(pts[j][0],pts[j][1]);g.stroke();}}
    g.fillStyle='#ffffff';for(const q of pts){g.beginPath();g.arc(q[0],q[1],7,0,Math.PI*2);g.fill();}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;emblemCache[who]=t;return t;};
// スコア枠の札（正方形の板にマーク）
export const EmblemTile:React.FC<{at?:number[],who:'h'|'a',w?:number}>=({at=[0,0,0],who,w=0.84})=>
  <group position={at as any}>
    <RBox w={w} h={w} d={0.04} r={0.04} at={[0,-w/2,0]} color={who==='h'?AR.YEL:AR.NAVY} shadow={false}/>
    <mesh position={[0,0,0.0215]}><planeGeometry args={[w*0.9,w*0.9]}/><meshBasicMaterial map={emblemTex(who)} toneMapped={false}/></mesh>
  </group>;
// 勝ち星の旗：flip 0→1 で黄の旗が下がり、紺の旗が上がる（who='a' なら紺から黄）。at は台の上面（底の中心）
export const WinFlag:React.FC<{at?:number[],who?:'h'|'a',flip?:number,h?:number}>=({at=[0,0,0],who='h',flip=0,h=1.0})=>{
  const LO=0.04+0.17,HI=h-0.2;
  const first=who==='h'?'h':'a',second=who==='h'?'a':'h';
  const y1=HI-ramp01(flip,0,0.5)*(HI-LO),y2=LO+ramp01(flip,0.5,1)*(HI-LO);
  return <group position={at as any}>
    <mesh position={[0,0.02,0]}><cylinderGeometry args={[0.16,0.18,0.04,28]}/>{M('#cdb98f')}</mesh>
    <mesh position={[0,h/2+0.04,0]}><cylinderGeometry args={[0.022,0.022,h,12]}/>{M('#8a8a92',0.4)}</mesh>
    <mesh position={[0,h+0.06,0]}><sphereGeometry args={[0.04,16,12]}/>{M('#e6c35a',0.4)}</mesh>
    {[[first,y1,flip<0.5],[second,y2,flip>=0.5]].map(([w,y,vis]:any,i)=><group key={i} visible={vis} position={[0.27,y+0.04,0]}>
      <RBox w={0.5} h={0.34} d={0.02} r={0.01} at={[0,-0.17,0]} color={w==='h'?AR.YEL:AR.NAVY} shadow={false}/>
      <mesh position={[0,0,0.0115]}><planeGeometry args={[0.3,0.3]}/><meshBasicMaterial map={emblemTex(w)} toneMapped={false}/></mesh>
    </group>)}
  </group>;};
const ramp01=(t:number,a:number,b:number)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x);};
