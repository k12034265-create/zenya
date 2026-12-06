// 2色の図解キット 追加部品（MonoKit2）
// 電卓（Calculator）・分子（MoleculeModel）・議事堂（GovBuilding）・点の地球（DotGlobe）
// 決まり（rules 11・MonoKit と同じ）:
//  ・at は底の中心（床に置く物）。浮かせる物（分子・地球）は lift/at で浮かせ、float を立てる
//  ・影は形を決めた影（Shade）。毎コマ計算する影は使わない。半透明の重ねはしない（例外：地球の縁の光は lintSkip）
//  ・文字は3Dに書かない。電卓の数字は「灰色の棒」、建物に看板文字・国旗は付けない（国は国旗カードで出す）
//  ・赤は意味のある1か所だけ。発光は弱く
import React,{useLayoutEffect,useMemo,useRef} from 'react';
import * as THREE from 'three';
import {Shade,RBox} from './SoftKit';
import {MONO,clamp01,ease,ramp} from './MonoKit';

const mix=(a:string,b:string,k:number)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),clamp01(k)).getHexString();
const SK={userData:{allowSink:true}};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.85,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;

// =====================================================================
// 1) 電卓：手前が低く奥が高い、傾いた本体。表示窓は灰色の棒の列（数字の代わり）、キーは4列×5行
// =====================================================================
export const CALC_W=0.9,CALC_D=1.3,CALC_HF=0.07,CALC_HB=0.24;
const CALC_TILT=Math.atan2(CALC_HB-CALC_HF,CALC_D);
// lit: 表示窓で点く棒の数（0〜8、小数で途中）  redBar: 赤くなる棒の番号（-1でなし）
// press: 押しているキーの番号（0〜19、-1でなし）  pressK: 押し込み 0〜1  redKey: 赤いキー（既定は19＝右下の「＝」の位置）
export const Calculator:React.FC<{at?:number[],rotY?:number,s?:number,lit?:number,redBar?:number,press?:number,pressK?:number,redKey?:number,body?:string}>=
({at=[0,0,0],rotY=0,s=1,lit=0,redBar=-1,press=-1,pressK=0,redKey=19,body=MONO.OBJ})=>{
  const geo=useMemo(()=>{
    // 横から見た形（u＝奥行きの向きの逆、v＝高さ）。手前（u<0）が低く、奥が高い
    const sh=new THREE.Shape();const h=CALC_D/2;
    sh.moveTo(-h,0);sh.lineTo(h,0);sh.lineTo(h,CALC_HB);sh.lineTo(-h,CALC_HF);sh.lineTo(-h,0);
    const g=new THREE.ExtrudeGeometry(sh,{depth:CALC_W,bevelEnabled:true,bevelThickness:0.012,bevelSize:0.012,bevelSegments:2,steps:1});
    g.translate(0,0,-CALC_W/2);g.rotateY(Math.PI/2);return g;},[]);
  // 傾いた面の上（面の中心）に座標系を置く
  const topY=(CALC_HF+CALC_HB)/2+0.012/Math.cos(CALC_TILT);
  const cols=4,rows=5,kw=0.17,kd=0.13,kgx=0.045,kgz=0.04;
  const keys=[];
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const i=r*cols+c;
    const x=(c-(cols-1)/2)*(kw+kgx),z=0.08+r*(kd+kgz)-0.06;
    const dn=i===press?ease(pressK)*0.022:0;
    const col=i===redKey?mix(MONO.OBJ2,MONO.RED,1):(c===cols-1?MONO.LIGHT:mix(MONO.LIGHT,MONO.OBJ,0.45));
    keys.push(<mesh key={i} position={[x,0.02-dn,z]} geometry={KEY_GEO} {...SK}><M c={col} r={0.7}/></mesh>);}
  // 表示窓（奥の側）
  const nb=8,bw=0.065,bg=0.022;
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={CALC_W*1.05} d={CALC_D*1.05} at={[0,0,0]} h={CALC_HB+0.1} o={0.34}/>
    <mesh geometry={geo} {...SK}><M c={body} r={0.9}/></mesh>
    <group position={[0,topY,0]} rotation={[CALC_TILT,0,0]}>
      {/* 窓の枠（くぼみ） */}
      <mesh position={[0,0.006,-0.43]} {...SK}><boxGeometry args={[CALC_W-0.12,0.012,0.26]}/><M c="#10151d" r={0.5}/></mesh>
      {/* 灰色の棒＝数字の代わり。点く棒は明るく、赤い棒は1本だけ */}
      {Array.from({length:nb},(_,i)=>{const k=clamp01(lit-i);const c=i===redBar?mix('#2a3240',MONO.RED,k):mix('#2a3240',MONO.WHITE,k*0.85);
        return <mesh key={i} position={[(i-(nb-1)/2)*(bw+bg),0.0135,-0.43]} {...SK}><boxGeometry args={[bw,0.003,0.15]}/><M c={c} r={0.6}/></mesh>;})}
      {keys}
    </group>
  </group>;};
const KEY_GEO=(()=>{const g=new THREE.BoxGeometry(0.17,0.04,0.13);return g;})();

// =====================================================================
// 2) 分子：球と棒。中心の原子を主役に、まわりに原子が枝分かれ。赤い球は意味のある数個だけ
// =====================================================================
type Atom=[number,number,number,number]; // x,y,z,半径
const ATOMS:Atom[]=[[0,0,0,0.30],[0.85,0.35,0.1,0.22],[-0.75,0.5,0.3,0.22],[0.3,-0.8,0.4,0.22],[0.2,0.45,-0.85,0.22],
  [1.6,0.25,0.5,0.16],[1.4,1.0,-0.4,0.16],[-1.5,0.4,0.95,0.16],[-1.4,1.25,-0.1,0.16],[0.95,-1.4,0.65,0.16],[-0.45,-1.4,0.95,0.16],[0.65,1.05,-1.55,0.16],[-0.75,0.1,-1.5,0.16]];
const BONDS:[number,number][]=[[0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[2,7],[2,8],[3,9],[3,10],[4,11],[4,12]];
const ATOM_MIN=Math.min(...ATOMS.map(a=>a[1]-a[3]));
const Bond:React.FC<{a:THREE.Vector3,b:THREE.Vector3,k:number,r:number,c:string}>=({a,b,k,r,c})=>{
  const {quat,len,dir}=useMemo(()=>{const d=b.clone().sub(a);const len=d.length();const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());return {pos:a.clone().add(d.clone().multiplyScalar(0.5)),quat:q,len,dir:d.clone().normalize()};},[a,b]);
  const kk=Math.max(0.0001,k);
  return <mesh position={a.clone().add(dir.clone().multiplyScalar(len*kk/2))} quaternion={quat} scale={[1,kk,1]} {...SK}><cylinderGeometry args={[r,r,len,12]}/><M c={c} r={0.7}/></mesh>;};
// t: 回す秒（ゆっくり）  build: 0〜1（原子が順に現れる）  hot: 赤い原子の番号  lift: 床から底までの高さ（0なら底が床）
export const MoleculeModel:React.FC<{at?:number[],rotY?:number,s?:number,t?:number,build?:number,hot?:number[],lift?:number,base?:string,stick?:string}>=
({at=[0,0,0],rotY=0,s=1,t=0,build=1,hot=[0,5,8],lift=0,base=MONO.LIGHT,stick=MONO.OBJ2})=>{
  const n=ATOMS.length;
  // 親の棒が先に伸び（前半）、そのあと原子がふくらむ（後半）。つながったまま増える
  const wAt=(i:number)=>clamp01(build*(n+2)-i-0.5);
  const kBond=(j:number)=>ease(Math.min(1,wAt(j)*2));const kAtom=(i:number)=>i===0?ease(clamp01(wAt(0)*2)):ease(clamp01(wAt(i)*2-1));
  const vs=useMemo(()=>ATOMS.map(a=>new THREE.Vector3(a[0],a[1]-ATOM_MIN,a[2])),[]);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    {lift>0&&<Shade w={2.4} d={2.4} at={[0,0,0]} h={lift+0.8} o={0.3} round/>}
    <group position={[0,lift,0]} rotation={[0,t*0.25,0]} userData={{float:1,allowSink:true}}>
      {BONDS.filter(([,j])=>kBond(j)>0.002).map(([i,j],q)=><Bond key={q} a={vs[i]} b={vs[j]} k={kBond(j)} r={0.045} c={stick}/>)}
      {ATOMS.map((a,i)=>{const k=kAtom(i);if(k<0.002)return null;const isHot=hot.includes(i);return <mesh key={i} position={vs[i]} scale={Math.max(0.0001,k)} {...SK}>
        <sphereGeometry args={[a[3],28,20]}/><M c={isHot?MONO.RED:mix(base,MONO.OBJ,i===0?0.2:0.45)} r={0.55}/></mesh>;})}
    </group>
  </group>;};

// =====================================================================
// 3) 議事堂（政府の建物）：階段・柱6本・三角屋根・奥の本体。ドーム付きにもできる。看板文字・国旗は付けない
// =====================================================================
const stoneA='#aab3c2',stoneB='#8d97a8',stoneC='#6f7a8c';
const Pediment:React.FC<{w:number,h:number,d:number,at:number[],c:string}>=({w,h,d,at,c})=>{
  const g=useMemo(()=>{const sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(0,h);sh.lineTo(-w/2,0);
    const e=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false});e.translate(0,0,-d/2);return e;},[w,h,d]);
  return <mesh geometry={g} position={at as any} {...SK}><M c={c}/></mesh>;};
// w: 全体の幅  dome: ドームを付ける  wings: 左右の低い棟を付ける  accent: 屋根の円盤が赤くなる度合い（0〜1）  lit: 窓の明るさ
export const GovBuilding:React.FC<{at?:number[],rotY?:number,s?:number,dome?:boolean,wings?:boolean,accent?:number,lit?:number}>=
({at=[0,0,0],rotY=0,s=1,dome=false,wings=false,accent=0,lit=0})=>{
  const W=3.6,D=2.0,STEP=0.14,NS=3,PH=NS*STEP; // 階段3段
  const CH=1.5,ENT=0.22,PEDH=0.62; // 柱の高さ・梁の高さ・三角屋根の高さ
  const cw=2.9; // 柱の並ぶ幅
  const cz=D/2-0.35; // 柱の前後位置（前寄り）
  const cols=6;
  const winC=mix('#2a3240','#f0e4c4',lit);
  return <group position={at as any} rotation={[0,rotY,0]} scale={s}>
    <Shade w={W*(wings?2.1:1.08)} d={D*1.1} at={[0,0,0]} h={PH+CH+ENT+PEDH+(dome?1.6:0)} o={0.34}/>
    {/* 階段：下ほど大きい */}
    {Array.from({length:NS},(_,i)=><RBox key={i} w={W-i*0.18} h={STEP} d={D-i*0.14} r={0.02} at={[0,i*STEP,-i*0.0]} color={i%2?stoneB:stoneA} shadow={false} sink/>)}
    {/* 奥の本体（柱の後ろ） */}
    <RBox w={W-0.5} h={CH+ENT} d={D-0.9} r={0.02} at={[0,PH,-0.3]} color={stoneB} shadow={false} sink/>
    {/* 柱（底は階段の上面、頭は梁の下面） */}
    {Array.from({length:cols},(_,i)=>{const x=-cw/2+(i+0.5)*(cw/cols);
      return <group key={i} position={[x,PH,cz]}>
        <mesh position={[0,0.04,0]} {...SK}><boxGeometry args={[0.34,0.08,0.34]}/><M c={stoneC}/></mesh>
        <mesh position={[0,0.08+(CH-0.16)/2,0]} {...SK}><cylinderGeometry args={[0.11,0.125,CH-0.16,16]}/><M c={stoneA} r={0.8}/></mesh>
        <mesh position={[0,CH-0.04,0]} {...SK}><boxGeometry args={[0.32,0.08,0.32]}/><M c={stoneC}/></mesh>
      </group>;})}
    {/* 梁 */}
    <RBox w={W-0.2} h={ENT} d={D-0.5} r={0.02} at={[0,PH+CH,0.05]} color={stoneA} shadow={false} sink/>
    {/* 三角屋根（梁の上）。前面に円盤（意味のある1か所だけ赤） */}
    <Pediment w={W-0.2} h={PEDH} d={D-0.5} at={[0,PH+CH+ENT,0.05]} c={stoneB}/>
    <mesh position={[0,PH+CH+ENT+PEDH*0.36,0.05+(D-0.5)/2+0.003]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.13,0.13,0.006,24]}/><M c={mix(stoneC,MONO.RED,accent)} r={0.6}/></mesh>
    {/* 円盤は面に貼るので向きを正面へ */}
    {dome&&<group position={[0,PH+CH+ENT,-0.45]}>
      <mesh position={[0,0.3,0]} {...SK}><cylinderGeometry args={[0.62,0.7,0.6,24]}/><M c={stoneA}/></mesh>
      <mesh position={[0,0.6,0]} {...SK}><sphereGeometry args={[0.62,28,14,0,Math.PI*2,0,Math.PI/2]}/><M c={stoneB} r={0.7}/></mesh>
      <mesh position={[0,1.36,0]} {...SK}><cylinderGeometry args={[0.03,0.05,0.34,10]}/><M c={stoneC}/></mesh>
    </group>}
    {wings&&[-1,1].map(q=><group key={q} position={[q*(W/2+0.95),0,-0.1]}>
      <RBox w={1.9} h={1.3} d={D-0.6} r={0.02} at={[0,0,0]} color={stoneA} shadow={false} sink/>
      <RBox w={2.0} h={0.1} d={D-0.5} r={0.02} at={[0,1.3,0]} color={stoneC} shadow={false} sink/>
      {[-0.55,0,0.55].map(x=><mesh key={x} position={[x,0.55,(D-0.6)/2+0.004]} {...SK}><boxGeometry args={[0.3,0.5,0.006]}/><M c={winC} r={0.6}/></mesh>)}
    </group>)}
  </group>;};

// =====================================================================
// 4) 点の地球：暗い球に、点で打った大陸と、ところどころの街の灯。左上から三日月の縁の光
//    大陸は創作の形（実在の地図ではない）。国の話では国旗カードを使うこと
// =====================================================================
const landAt=(lat:number,lon:number)=>{
  const v=Math.sin(lon*1.7+1.3)*Math.cos(lat*2.1)+0.6*Math.sin(lon*3.1+lat*1.7+2)+0.4*Math.sin(lon*5.3-lat*2.9+4)+0.3*Math.cos(lat*4.0+lon*0.7);
  return v>0.15&&Math.abs(lat)<1.25;};
const ll2v=(lat:number,lon:number,r:number)=>new THREE.Vector3(r*Math.cos(lat)*Math.sin(lon),r*Math.sin(lat),r*Math.cos(lat)*Math.cos(lon));
const RIM_VS=`varying vec3 vN;varying vec3 vV;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.0);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`;
const RIM_FS=`varying vec3 vN;varying vec3 vV;uniform vec3 uL;uniform vec3 uC;uniform float uK;void main(){float f=pow(1.0-max(dot(normalize(vN),normalize(vV)),0.0),2.6);float l=smoothstep(-0.05,0.55,dot(normalize(vN),normalize(uL)));gl_FragColor=vec4(uC*f*l*uK,1.0);}`;
// r: 半径  spin: 回転（ラジアン、ゆっくり）  marks: 赤い印の [緯度,経度]（度）  ring: 赤い輪が出る度合い  dots: 点の数
export const DotGlobe:React.FC<{at?:number[],r?:number,spin?:number,marks?:[number,number][],ring?:number,dots?:number,tilt?:number}>=
({at=[0,2,0],r=1,spin=0,marks=[],ring=0,dots=11000,tilt=0.35})=>{
  const pts=useMemo(()=>{const a:{v:THREE.Vector3,city:boolean}[]=[];const g=Math.PI*(3-Math.sqrt(5));
    for(let i=0;i<dots;i++){const y=1-(i/(dots-1))*2;const rad=Math.sqrt(1-y*y);const th=g*i;
      const lat=Math.asin(y),lon=Math.atan2(Math.sin(th)*rad,Math.cos(th)*rad);
      if(!landAt(lat,lon))continue;a.push({v:new THREE.Vector3(Math.sin(lon)*Math.cos(lat),Math.sin(lat),Math.cos(lon)*Math.cos(lat)),city:(i%13)===0});}
    return a;},[dots]);
  const ref=useRef<THREE.InstancedMesh>(null);
  const m4=useMemo(()=>new THREE.Matrix4(),[]),col=useMemo(()=>new THREE.Color(),[]);
  useLayoutEffect(()=>{const im=ref.current;if(!im)return;
    pts.forEach((p,i)=>{const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),p.v);m4.compose(p.v.clone().multiplyScalar(1.004),q,new THREE.Vector3(1,1,p.city?1.6:1).multiplyScalar(p.city?1.25:1));im.setMatrixAt(i,m4);
      col.set(p.city?'#f0e4c4':'#6f7d96');im.setColorAt(i,col);});
    im.instanceMatrix.needsUpdate=true;if(im.instanceColor)im.instanceColor.needsUpdate=true;},[pts]);
  const uni=useMemo(()=>({uL:{value:new THREE.Vector3(-0.55,0.55,-0.45).normalize()},uC:{value:new THREE.Color('#dfe6f2')},uK:{value:2.2}}),[]);
  return <group position={at as any} scale={r} userData={{float:1,allowSink:true}}>
    <group rotation={[tilt,0,0]}>
      <group rotation={[0,spin,0]}>
        <mesh {...SK}><sphereGeometry args={[1,48,32]}/><meshStandardMaterial color="#141b27" roughness={0.9}/></mesh>
        <instancedMesh ref={ref} args={[undefined as any,undefined as any,pts.length]} frustumCulled={false} userData={{lintSkip:true}}>
          <circleGeometry args={[0.009,6]}/><meshBasicMaterial color="#ffffff" side={THREE.DoubleSide}/></instancedMesh>
        {marks.map((m,i)=><mesh key={i} position={ll2v(m[0]*Math.PI/180,m[1]*Math.PI/180,1.01)} {...SK}><sphereGeometry args={[0.032,12,10]}/><meshBasicMaterial color={MONO.RED}/></mesh>)}
      </group>
      {ring>0&&<mesh rotation={[Math.PI/2.3,0.3,0]} scale={[1,1,1]} userData={{lintSkip:true}}><torusGeometry args={[1.28,0.007,8,96,Math.PI*2*ring]}/><meshBasicMaterial color={MONO.RED}/></mesh>}
    </group>
    {/* 縁の光（三日月）。半透明の重ねではなく、足し算の薄い殻 */}
    <mesh scale={1.012} userData={{lintSkip:true}}><sphereGeometry args={[1,48,32]}/>
      <shaderMaterial vertexShader={RIM_VS} fragmentShader={RIM_FS} uniforms={uni} blending={THREE.AdditiveBlending} transparent depthWrite={false}/></mesh>
  </group>;};
