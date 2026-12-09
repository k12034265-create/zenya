// 学校と坂の町・家の中の部品キット（SchoolKit）。IQの回（ep17B）で作った。
// 町の大きさは TownKit と同じ（人の背 0.62 ≒ 1.65m、1m ≒ 0.375）。家の中の物は1m＝1（LifeKit と同じ、人は PERSON_S 倍）。
// ・SchoolFront：日本の高校の正面（3階建て・中央の塔・屋上の柵・玄関のひさし）。塔の正面に ScoreBoard
// ・ScoreBoard：5枚のめくり板の点数掲示板（板は無地。数字は画面の文字で重ねる）。drop で5枚目が外れて落ちる
// ・SchoolGate：門柱2本・低い塀・引き戸の門扉
// ・SlopeRoad：上り坂の車道と歩道（slopeY(z) で高さが分かる）。ガードレール（白いパイプ）つき
// ・JpHouse：2階建ての住宅（寄棟の瓦屋根・ベランダ・ブロック塀）。坂に置くときは基礎が下に伸びる
// ・BareTree：葉の落ちた冬の街路樹
// ・HeightPillar：家の柱（背比べの線つき）。家の中の大きさ
// ・ReportSheet：成績表・答案の紙（灰色の線と、右上の四角い空欄。字は入れない）
// ・PendantLamp：食卓の上の吊りランプ
// ・Corridor：学校の長い廊下（左に窓の列、右に教室の扉、突き当たりの扉）
// 決まり（rules 11）：at は底の中心。影は Shade。角は丸める（RBox）。模様は面から3mm手前。文字は3Dに書かない
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {TOWN} from './TownKit';
import {Strut} from './InfraKit';

export const SCHOOL={
  WALL:'#f4f1ea',WALL2:'#e6e1d6',TRIM:'#d9d5cc',GLASS:'#a8c4d6',FRAME:'#c9ced3',FENCE:'#7fa08a',
  ROOF:'#4a525c',ROOF2:'#5d6670',BLOCK:'#c9c4b9',BLOCK2:'#b9b3a7',RAIL:'#f4f4f2',
  BOARD:'#2f3540',PANEL:'#f6f2e8',RED:'#d9423b',WOOD:'#9a6a43',WOOD2:'#6f4a2e',PAPER:'#fbf8f1',INK:'#b9bec5',
};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const SK={userData:{allowSink:true}};
const M:React.FC<{c:string,r?:number,m?:number}>=({c,r=0.8,m=0})=><meshStandardMaterial color={c} roughness={r} metalness={m}/>;
const texCache:{[k:string]:THREE.Texture}={};
const canvasTex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void,repeat?:[number,number])=>{
  const k=key+(repeat?repeat.join('x'):'');if(texCache[k])return texCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;draw(g);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat[0],repeat[1]);}
  texCache[k]=t;return t;};
const plaster=(c:string,rep:[number,number]=[2,2])=>canvasTex('spl'+c,256,256,g=>{g.fillStyle=c;g.fillRect(0,0,256,256);
  for(let i=0;i<1100;i++){const v=rnd(i)>0.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${0.02+rnd(i*7)*0.035})`;g.fillRect(rnd(i*3)*256,rnd(i*5)*256,2+rnd(i*11)*5,2+rnd(i*13)*5);}
  // 雨のしみ（縦のうすい筋）
  for(let i=0;i<14;i++){g.fillStyle='rgba(90,90,90,0.035)';g.fillRect(rnd(i*19)*256,0,3+rnd(i*23)*6,256*(0.3+rnd(i*29)*0.7));}},rep);
// 校舎の1階分の窓の帯（窓・サッシ・カーテン）。cols 枚
const bandTex=(cols:number,seed:number)=>canvasTex('band'+cols+'_'+seed,cols*64,64,g=>{g.fillStyle=SCHOOL.WALL;g.fillRect(0,0,cols*64,64);
  for(let c=0;c<cols;c++){const x=c*64;g.fillStyle=SCHOOL.FRAME;g.fillRect(x+3,8,58,46);
    const k=rnd(seed*31+c);g.fillStyle=k<0.12?'#efe2bf':SCHOOL.GLASS;g.fillRect(x+6,11,25,40);g.fillRect(x+33,11,25,40);
    g.fillStyle='rgba(255,255,255,0.5)';g.beginPath();g.moveTo(x+8,48);g.lineTo(x+18,13);g.lineTo(x+22,13);g.lineTo(x+12,48);g.fill();
    if(k>0.55){g.fillStyle='#f3efe6';g.fillRect(x+6,11,9+rnd(c*7)*10,40);}  // 白いカーテン
    if(k>0.85){g.fillStyle='#e6dccb';g.fillRect(x+44,11,14,40);}
    g.fillStyle='rgba(0,0,0,0.08)';g.fillRect(x+3,54,58,3);}});
const blockTex=canvasTex('blk',128,64,g=>{g.fillStyle=SCHOOL.BLOCK;g.fillRect(0,0,128,64);g.strokeStyle='rgba(0,0,0,0.12)';g.lineWidth=2;
  for(let y=0;y<2;y++)for(let x=0;x<3;x++){g.strokeRect(x*44-(y%2)*22,y*32,44,32);}
  for(let i=0;i<300;i++){g.fillStyle=`rgba(0,0,0,${rnd(i)*0.05})`;g.fillRect(rnd(i*3)*128,rnd(i*5)*64,2,2);}},[1,1]);
const asphalt=(rep:[number,number])=>canvasTex('asp',256,256,g=>{g.fillStyle='#8c9096';g.fillRect(0,0,256,256);
  for(let i=0;i<2400;i++){const v=rnd(i)>0.5?255:0;g.fillStyle=`rgba(${v},${v},${v},${0.04+rnd(i*7)*0.06})`;g.fillRect(rnd(i*3)*256,rnd(i*5)*256,2,2);}
  for(let i=0;i<6;i++){g.strokeStyle='rgba(40,40,40,0.18)';g.lineWidth=1.2;g.beginPath();let x=rnd(i*41)*256,y=rnd(i*43)*256;g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rnd(i*7+k)-0.5)*40;y+=rnd(i*9+k)*30;g.lineTo(x,y);}g.stroke();}},rep);
const tileTex=(rep:[number,number])=>canvasTex('swt',128,128,g=>{for(let y=0;y<2;y++)for(let x=0;x<2;x++){const k=rnd(y*7+x*3);g.fillStyle=k>0.5?'#d6d2ca':'#cdc9c0';g.fillRect(x*64,y*64,64,64);g.fillStyle='rgba(0,0,0,0.1)';g.fillRect(x*64,y*64,64,2);g.fillRect(x*64,y*64,2,64);}},rep);
const roofTex=(c:string)=>canvasTex('rf'+c,128,128,g=>{g.fillStyle=c;g.fillRect(0,0,128,128);for(let y=0;y<8;y++){g.fillStyle='rgba(0,0,0,0.16)';g.fillRect(0,y*16+13,128,3);g.fillStyle='rgba(255,255,255,0.05)';g.fillRect(0,y*16,128,4);}},[3,3]);

// =====================================================================
// 点数掲示板：5枚のめくり板。flip[i]（0〜1を何回も）で板がくるっと回る。drop 0→1 で5枚目が傾いて外れ、落ちる
// at は板の枠の下の中心（壁の面）。前は +z
// =====================================================================
export const BOARD_W=1.7,BOARD_H=0.62;
export const ScoreBoard:React.FC<{at?:number[],flip?:number[],drop?:number,hl?:number}>=({at=[0,0,0],flip=[0,0,0,0,0],drop=0,hl=-1})=>{
  const PW=0.27,PH=0.4,GAP=0.045;
  return <group position={at as any}>
    <RBox w={BOARD_W} h={BOARD_H} d={0.08} r={0.03} at={[0,0,0.04]} color={SCHOOL.BOARD} shadow={false} sink/>
    <RBox w={BOARD_W+0.08} h={0.05} d={0.14} r={0.015} at={[0,BOARD_H,0.06]} color={SCHOOL.TRIM} shadow={false} sink/>
    {Array.from({length:5},(_,i)=>{const x=(i-2)*(PW+GAP);const f=flip[i]??0;const ang=(f%1)*Math.PI*2;
      // 5枚目：右上の留め具を軸に、左下が下がる（傾く）→外れて落ちる
      const d=i===4?drop:0;const tilt=Math.min(1,d/0.45);const fall=Math.max(0,(d-0.45)/0.55);
      const rotZ=-tilt*0.38-fall*0.9;const dy=-fall*fall*4.6;const dz=fall*0.55;
      const col=i===hl?'#fff3c4':SCHOOL.PANEL;
      return <group key={i} position={[x+PW/2,BOARD_H/2+PH/2+dy,0.1+dz]} rotation={[0,0,rotZ]} userData={i===4&&d>0?{float:true}:{}}>{/* 5枚目は外れて落ちる途中なので宙に浮いてよい */}
        <group position={[-PW/2,-PH/2,0]} rotation={[ang,0,0]}>
          <RBox w={PW} h={PH} d={0.035} r={0.02} at={[0,-PH/2,0]} color={col} shadow={false} sink/>
          {/* めくり板の真ん中の分け目 */}
          <mesh position={[0,0,0.019]}><planeGeometry args={[PW*0.98,0.008]}/><M c="#9aa1a9"/></mesh>
        </group>
        {/* 留め具（右上） */}
        <mesh position={[0,0,-0.04]} rotation={[Math.PI/2,0,0]} {...SK}><cylinderGeometry args={[0.018,0.018,0.14,12]}/><M c="#8d949c" r={0.35} m={0.5}/></mesh>
      </group>;})}
  </group>;};

// =====================================================================
// 校舎の正面（3階建て）。at は正面の壁の足もとの中央。前は +z。中央の塔に掲示板
// =====================================================================
export const SCHOOL_FH=1.35;
export const SchoolFront:React.FC<{at?:number[],w?:number,flip?:number[],drop?:number,hl?:number}>=({at=[0,0,0],w=9,flip,drop=0,hl})=>{
  const D=3,H=SCHOOL_FH*3,TW=1.9,TH=H+1.3;const cols=Math.round(w/0.42);
  return <group position={at as any}>
    <Shade w={w*1.03} d={D*1.05} at={[0,0,-D/2]} h={H} o={0.28}/>
    {/* 本体 */}
    <mesh position={[0,H/2,-D/2]}><boxGeometry args={[w,H,D]}/><meshStandardMaterial map={plaster(SCHOOL.WALL,[w/2,H/2])} color="#ffffff" roughness={0.92}/></mesh>
    {/* 各階の窓の帯と、ひさし（白い横の出っぱり） */}
    {[0,1,2].map(f=><group key={f}>
      <mesh position={[0,f*SCHOOL_FH+0.72,0.004]}><planeGeometry args={[w-0.3,0.95]}/><meshStandardMaterial map={bandTex(cols,f+1)} roughness={0.5}/></mesh>
      <RBox w={w+0.04} h={0.06} d={0.32} r={0.015} at={[0,f*SCHOOL_FH+1.24,0.14]} color={SCHOOL.TRIM} shadow={false} sink/>
    </group>)}
    {/* 屋上：へりと柵 */}
    <RBox w={w+0.06} h={0.14} d={D+0.06} r={0.02} at={[0,H,-D/2]} color={SCHOOL.WALL2} shadow={false} sink/>
    {Array.from({length:Math.round(w/0.25)+1},(_,i)=><mesh key={'f'+i} position={[-w/2+0.05+(w-0.1)*i/Math.round(w/0.25),H+0.34,-0.08]} {...SK}><cylinderGeometry args={[0.01,0.01,0.42,6]}/><M c={SCHOOL.FENCE} r={0.6} m={0.2}/></mesh>)}
    {[0.2,0.52].map(y=><mesh key={y} position={[0,H+0.14+y,-0.08]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.012,0.012,w-0.1,6]}/><M c={SCHOOL.FENCE} r={0.6} m={0.2}/></mesh>)}
    {/* 中央の塔（階段室）：校舎より前に少し出る */}
    <mesh position={[0,TH/2,-0.35]}><boxGeometry args={[TW,TH,1.0]}/><meshStandardMaterial map={plaster('#f7f4ee',[1,2])} color="#ffffff" roughness={0.9}/></mesh>
    <RBox w={TW+0.08} h={0.12} d={1.08} r={0.02} at={[0,TH,-0.35]} color={SCHOOL.WALL2} shadow={false} sink/>
    {/* 塔の縦長の窓（階段の明かり取り） */}
    {[0,1,2].map(f=><group key={'tw'+f} position={[0,f*SCHOOL_FH+0.35,0.155]}>
      <RBox w={0.5} h={0.8} d={0.02} r={0.01} at={[0,0,0]} color={SCHOOL.FRAME} shadow={false} sink/>
      <mesh position={[0,0.4,0.012]}><planeGeometry args={[0.42,0.72]}/><M c={SCHOOL.GLASS} r={0.2}/></mesh></group>)}
    <ScoreBoard at={[0,H+0.38,0.15]} flip={flip} drop={drop} hl={hl}/>
    {/* 玄関のひさしと柱 */}
    <RBox w={2.4} h={0.1} d={1.1} r={0.03} at={[0,1.05,0.45]} color={SCHOOL.TRIM} shadow={false}/>
    {[-1,1].map(q=><RBox key={q} w={0.1} h={1.05} d={0.1} r={0.02} at={[q*1.1,0,0.92]} color={SCHOOL.WALL2}/>)}
    <mesh position={[0,0.5,0.009]}><planeGeometry args={[1.6,0.98]}/><M c="#6f7f8c" r={0.3}/></mesh>
    {[-0.4,0,0.4].map(x=><mesh key={x} position={[x,0.5,0.013]}><planeGeometry args={[0.03,0.98]}/><M c={SCHOOL.FRAME}/></mesh>)}
  </group>;};

// 校門：門柱2本（コンクリート）と、左右に続く低い塀、開いた引き戸の門扉。at は門の真ん中の地面
export const SchoolGate:React.FC<{at?:number[],gap?:number,wall?:number}>=({at=[0,0,0],gap=1.6,wall=3.2})=>
  <group position={at as any}>
    {[-1,1].map(q=><group key={q}>
      <RBox w={0.26} h={0.85} d={0.26} r={0.02} at={[q*(gap/2+0.13),0,0]} color="#d9d5cd"/>
      <RBox w={0.3} h={0.05} d={0.3} r={0.015} at={[q*(gap/2+0.13),0.85,0]} color="#c9c4ba" shadow={false} sink/>
      {/* 塀 */}
      <group position={[q*(gap/2+0.26+wall/2),0,0]}>
        <Shade w={wall} d={0.2} at={[0,0,0]} h={0.5} o={0.25}/>
        <mesh position={[0,0.25,0]}><boxGeometry args={[wall,0.5,0.14]}/><meshStandardMaterial map={blockTex} color="#ffffff" roughness={0.95}/></mesh>
        <RBox w={wall} h={0.04} d={0.18} r={0.01} at={[0,0.5,0]} color="#cfcac0" shadow={false} sink/>
        {/* 塀の上の柵 */}
        {Array.from({length:Math.round(wall/0.12)},(_,i)=><mesh key={i} position={[-wall/2+0.06+i*0.12,0.72,0]} {...SK}><cylinderGeometry args={[0.008,0.008,0.4,6]}/><M c={SCHOOL.FENCE} r={0.6} m={0.2}/></mesh>)}
        <mesh position={[0,0.9,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.01,0.01,wall,6]}/><M c={SCHOOL.FENCE} r={0.6} m={0.2}/></mesh>
      </group>
    </group>)}
    {/* 門扉（開けて左の塀の内側に寄せてある） */}
    <group position={[-gap/2-0.6,0,-0.16]}>
      {Array.from({length:9},(_,i)=><mesh key={i} position={[-0.5+i*0.125,0.4,0]} {...SK}><cylinderGeometry args={[0.009,0.009,0.7,6]}/><M c="#9ba3ab" r={0.4} m={0.5}/></mesh>)}
      {[0.07,0.74].map(y=><mesh key={y} position={[0,y,0]} rotation={[0,0,Math.PI/2]} {...SK}><cylinderGeometry args={[0.014,0.014,1.05,6]}/><M c="#9ba3ab" r={0.4} m={0.5}/></mesh>)}
      {[-0.4,0.4].map(x=><mesh key={x} position={[x,0.03,0]} {...SK}><sphereGeometry args={[0.03,10,8]}/><M c="#555b62"/></mesh>)}
    </group>
  </group>;

// =====================================================================
// 坂道：z=0 から奥（-z）へ上る。slopeY(z) で地面の高さ。車道 rw、歩道 sw、白いパイプのガードレール
// =====================================================================
export const SLOPE_K=0.075;
export const slopeY=(z:number)=>Math.max(0,-z)*SLOPE_K;
export const SlopeRoad:React.FC<{len?:number,rw?:number,sw?:number,z0?:number}>=({len=22,rw=2.6,sw=1.0,z0=6})=>{
  const geo=useMemo(()=>{const g=new THREE.PlaneGeometry(1,len,1,48);g.rotateX(-Math.PI/2);const p=g.attributes.position;
    for(let i=0;i<p.count;i++){const z=p.getZ(i)+z0-len/2;p.setZ(i,z);p.setY(i,slopeY(z));}g.computeVertexNormals();return g;},[len,z0]);
  const zs=Array.from({length:Math.floor(len/0.9)},(_,i)=>z0-0.45-i*0.9);
  return <group>
    <mesh geometry={geo} scale={[rw,1,1]} position={[0,0.002,0]} userData={{lintSkip:true}}><meshStandardMaterial map={asphalt([rw/2,len/2])} roughness={0.95}/></mesh>
    {/* 白い外側線（車道の端） */}
    {[-1,1].map(q=><mesh key={'l'+q} geometry={geo} scale={[0.05,1,1]} position={[q*(rw/2-0.12),0.006,0]} userData={{lintSkip:true}}><M c="#f2efe6" r={0.7}/></mesh>)}
    {[-1,1].map(q=><group key={q}>
      <mesh geometry={geo} scale={[sw,1,1]} position={[q*(rw/2+sw/2),0.05,0]} userData={{lintSkip:true}}><meshStandardMaterial map={tileTex([sw/0.4,len/0.4])} roughness={0.9}/></mesh>
      {/* 縁石 */}
      {zs.map((z,i)=><RBox key={i} w={0.08} h={0.07} d={0.9} r={0.01} at={[q*(rw/2+0.03),slopeY(z+0.45)-0.015,z]} color="#c4bfb4" shadow={false} sink/>)}
      {/* ガードレール（白いパイプ）：支柱と2本の横棒 */}
      {zs.filter((_,i)=>i%2===0).map((z,i)=><group key={'g'+i}>
        <mesh position={[q*(rw/2+0.1),slopeY(z)+0.05+0.19,z]} {...SK}><cylinderGeometry args={[0.018,0.018,0.38,8]}/><M c={SCHOOL.RAIL} r={0.35} m={0.2}/></mesh>
      </group>)}
      {[0.2,0.36].map(y=><Strut key={y} a={[q*(rw/2+0.1),slopeY(z0)+0.05+y,z0]} b={[q*(rw/2+0.1),slopeY(z0-len)+0.05+y,z0-len]} r={0.016} color={SCHOOL.RAIL}/>)}
    </group>)}
  </group>;};

// 2階建ての住宅（寄棟の瓦屋根）。前は +z。at は前の塀の足もとの中央。base は坂で下に伸ばす基礎の高さ
export const JpHouse:React.FC<{at?:number[],rotY?:number,w?:number,d?:number,wall?:string,roof?:string,base?:number,seed?:number,balcony?:boolean}>=({at=[0,0,0],rotY=0,w=2.6,d=2.4,wall='#ece5d8',roof=SCHOOL.ROOF,base=0,seed=0,balcony=true})=>{
  const FH=1.05,H=FH*2,Y0=0.12;const nwin=2;
  return <group position={at as any} rotation={[0,rotY,0]}>
    {/* 基礎（坂の下側が高くなる）とブロック塀 */}
    {base>0&&<mesh position={[0,-base/2,-d/2-0.4]}><boxGeometry args={[w+0.4,base,d+0.9]}/><meshStandardMaterial map={blockTex} color="#ffffff" roughness={0.95}/></mesh>}
    <mesh position={[-w*0.18,0.28,0]}><boxGeometry args={[w*0.64,0.56,0.12]}/><meshStandardMaterial map={blockTex} color="#ffffff" roughness={0.95}/></mesh>
    <RBox w={w*0.64} h={0.04} d={0.16} r={0.01} at={[-w*0.18,0.56,0]} color="#cfcac0" shadow={false} sink/>
    <RBox w={0.14} h={0.62} d={0.14} r={0.02} at={[w*0.34,0,0]} color="#d6d0c4" shadow={false}/>
    {/* 生け垣 */}
    <mesh position={[-w*0.18,0.66,-0.12]} scale={[w*0.62,0.26,0.22]} {...SK}><sphereGeometry args={[0.5,14,8]}/><meshStandardMaterial color={['#5f8f56','#6c9b5e'][seed%2]} roughness={0.95}/></mesh>
    <group position={[0,0,-0.5-d/2]}>
      <Shade w={w*1.05} d={d*1.05} at={[0,Y0,0]} h={H} o={0.28}/>
      <mesh position={[0,Y0+H/2,0]}><boxGeometry args={[w,H,d]}/><meshStandardMaterial map={plaster(wall,[1.5,1.5])} color="#ffffff" roughness={0.92}/></mesh>
      {/* 1階と2階の間の帯 */}
      <RBox w={w+0.04} h={0.06} d={d+0.04} r={0.01} at={[0,Y0+FH-0.02,0]} color="#d3ccbf" shadow={false} sink/>
      {/* 寄棟の屋根（四角すいを平たく）と軒 */}
      {/* 箱の判定は円すいの外枠（実物の屋根より広い）で測るので、屋根はめり込み判定から外す */}
      <mesh position={[0,Y0+H+0.32,0]} rotation={[0,Math.PI/4,0]} userData={{allowSink:true}} scale={[(w+0.5)/1.414,1,(d+0.5)/1.414]}><coneGeometry args={[1,0.64,4,1]}/><meshStandardMaterial map={roofTex(roof)} roughness={0.7} flatShading/></mesh>
      <RBox w={w+0.5} h={0.06} d={d+0.5} r={0.02} at={[0,Y0+H-0.02,0]} color={SCHOOL.ROOF2} shadow={false} sink/>
      {/* 窓（前の面） */}
      {[0,1].map(f=>Array.from({length:nwin},(_,i)=>{const x=(i-(nwin-1)/2)*w*0.48;const big=f===0&&i===0;const on=rnd(seed*7+f*3+i)>0.7;return <group key={f+'_'+i} position={[x,Y0+f*FH+0.28,d/2+0.003]}>
        <RBox w={big?0.9:0.62} h={0.58} d={0.03} r={0.01} at={[0,0,0]} color="#e9e9e6" shadow={false} sink/>
        <mesh position={[0,0.29,0.018]}><planeGeometry args={[big?0.82:0.54,0.5]}/><M c={on?'#f1e1b8':'#9fb9c9'} r={0.15}/></mesh>
        <mesh position={[0,0.29,0.024]}><planeGeometry args={[0.02,0.5]}/><M c="#e9e9e6"/></mesh>
        {rnd(seed*11+f+i)>0.4&&<mesh position={[-(big?0.25:0.16),0.29,0.028]}><planeGeometry args={[0.2,0.48]}/><M c="#f0ebe0"/></mesh>}
      </group>;}))}
      {/* 玄関の扉とひさし */}
      <RBox w={0.4} h={0.78} d={0.03} r={0.01} at={[w*0.3,Y0,d/2+0.003]} color="#7a5a3e" shadow={false} sink/>
      <RBox w={0.62} h={0.04} d={0.3} r={0.01} at={[w*0.3,Y0+0.86,d/2+0.15]} color="#d3ccbf" shadow={false}/>
      {/* ベランダ（2階）：手すりと干してある布団 */}
      {balcony&&<group position={[w*0.22,Y0+FH,d/2]}>
        <RBox w={w*0.5} h={0.04} d={0.36} r={0.01} at={[0,0,0.18]} color="#d3ccbf" shadow={false} sink/>
        <RBox w={w*0.5} h={0.34} d={0.03} r={0.01} at={[0,0.04,0.35]} color="#e8e4dc" shadow={false} sink/>
        
      </group>}
      {/* エアコンの室外機 */}
      <RBox w={0.32} h={0.24} d={0.12} r={0.015} at={[-w*0.42,0,d/2+0.07]} color="#e4e3df"/>
    </group>
  </group>;};

// 冬の街路樹（葉なし）。枝は3段に分かれる。at は根もと
export const BareTree:React.FC<{at?:number[],s?:number,seed?:number}>=({at=[0,0,0],s=1,seed=0})=>{
  const segs=useMemo(()=>{const out:{a:number[],b:number[],r:number}[]=[];
    const grow=(p:number[],dir:number[],len:number,r:number,depth:number,k:number)=>{
      const b=[p[0]+dir[0]*len,p[1]+dir[1]*len,p[2]+dir[2]*len];out.push({a:p,b,r});if(depth===0)return;
      const n=depth>=3?3:2;for(let i=0;i<n;i++){const a=(rnd(seed*13+k*7+i)*2-1)*0.9+i*2.1,up=0.55+rnd(seed*5+k*3+i)*0.35;
        const nd=[dir[0]*0.4+Math.cos(a)*(1-up),dir[1]*0.4+up,dir[2]*0.4+Math.sin(a)*(1-up)];const L=Math.hypot(nd[0],nd[1],nd[2]);
        grow(b,[nd[0]/L,nd[1]/L,nd[2]/L],len*0.68,r*0.62,depth-1,k*4+i+1);}};
    grow([0,0,0],[0,1,0],1.0,0.07,4,1);return out;},[seed]);
  return <group position={at as any} scale={s}>
    <Shade w={0.5} d={0.5} at={[0,0,0]} h={1.5} round o={0.22}/>
    {segs.map((g,i)=><Strut key={i} a={g.a} b={g.b} r={Math.max(0.006,g.r)} color={i===0?'#7a6250':'#86705e'}/>)}
    <mesh position={[0,0.012,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.28,20]}/><M c="#8a7660" r={1}/></mesh>
  </group>;};

// =====================================================================
// 家の中（1m＝1）
// =====================================================================
// 家の柱（背比べの線）。marks の数だけ鉛筆の線。hl 本目を赤に。at は床の柱の中心
const pillarTex=(n:number,hl:number)=>canvasTex('pil'+n+'_'+hl,128,1024,g=>{
  const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'#7a5232');gr.addColorStop(0.5,'#94673f');gr.addColorStop(1,'#6f4a2e');g.fillStyle=gr;g.fillRect(0,0,128,1024);
  for(let i=0;i<40;i++){g.strokeStyle=`rgba(60,35,18,${0.15+rnd(i)*0.2})`;g.lineWidth=1+rnd(i*3)*2;g.beginPath();const x=rnd(i*7)*128;g.moveTo(x,0);g.bezierCurveTo(x+8,300,x-8,700,x+4,1024);g.stroke();}
  // 背比べの線：床から 0.8〜1.5m の間（下が古い）
  for(let i=0;i<n;i++){const y=1024-(0.8+i*0.7/Math.max(1,n-1))*1024/2.6-rnd(i*5)*6;g.fillStyle=i===hl?'#c9362f':'rgba(40,40,48,0.75)';g.fillRect(28+rnd(i*9)*10,y,60+rnd(i*11)*20,3);
    g.fillStyle=i===hl?'#c9362f':'rgba(40,40,48,0.45)';g.fillRect(96,y-5,10,2);}
});
export const HeightPillar:React.FC<{at?:number[],h?:number,marks?:number,hl?:number,rotY?:number}>=({at=[0,0,0],h=2.6,marks=9,hl=-1,rotY=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <Shade w={0.16} d={0.16} at={[0,0,0]} h={1} o={0.25}/>
    <mesh position={[0,h/2,0]}><boxGeometry args={[0.12,h,0.12]}/>
      {[0,1,2,3,4,5].map(i=><meshStandardMaterial key={i} attach={`material-${i}`} map={i===4?pillarTex(marks,hl):pillarTex(0,-1)} roughness={0.6}/>)}
    </mesh>
  </group>;

// 成績表・答案の紙（字は入れない。灰色の線と、右上の四角い空欄の赤い枠）。at は紙の中心、机の上に置くなら天板の高さ
const sheetTex=(red:boolean,seed:number)=>canvasTex('sh'+red+seed,512,362,g=>{g.fillStyle=SCHOOL.PAPER;g.fillRect(0,0,512,362);
  for(let i=0;i<400;i++){g.fillStyle=`rgba(120,100,70,${rnd(i)*0.04})`;g.fillRect(rnd(i*3)*512,rnd(i*5)*362,3,3);}
  g.strokeStyle='#c9ced4';g.lineWidth=2;g.strokeRect(24,24,464,314);
  for(let r=0;r<7;r++){g.fillStyle=SCHOOL.INK;g.fillRect(40,74+r*36,70+rnd(seed+r)*50,9);for(let c=0;c<4;c++){g.fillStyle='#d9dde2';g.fillRect(170+c*72,72+r*36,54,13);}
    g.fillStyle='#e4e7ea';g.fillRect(36,96+r*36,440,1.5);}
  g.fillStyle=SCHOOL.INK;g.fillRect(40,38,160,12);
  g.strokeStyle=red?'#d9423b':'#b9bec5';g.lineWidth=red?6:3;g.strokeRect(392,32,84,40);});
export const ReportSheet:React.FC<{at?:number[],rotY?:number,w?:number,red?:boolean,seed?:number,fold?:number}>=({at=[0,0,0],rotY=0,w=0.42,red=true,seed=0,fold=0})=>
  <group position={at as any} rotation={[0,rotY,0]}>
    <mesh position={[0,0.003,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w,w*0.707]}/><meshStandardMaterial map={sheetTex(red,seed)} roughness={0.9}/></mesh>
    {fold>0&&<mesh position={[0,0.002,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.004,w*0.707]}/><M c="#d8d2c4"/></mesh>}
  </group>;

// 食卓の上の吊りランプ（ガラスのかさ・電球は光る）。at は天井の吊り元
export const PendantLamp:React.FC<{at?:number[],drop?:number,on?:boolean}>=({at=[0,2.6,0],drop=0.9,on=true})=>
  <group position={at as any}>
    <mesh position={[0,-drop/2,0]} {...SK}><cylinderGeometry args={[0.005,0.005,drop,6]}/><M c="#2b2e34"/></mesh>
    <group position={[0,-drop,0]}>
      <mesh position={[0,-0.09,0]} {...SK}><cylinderGeometry args={[0.06,0.24,0.18,32,1,true]}/><meshStandardMaterial color="#c98b52" metalness={0.5} roughness={0.35} side={THREE.DoubleSide}/></mesh>
      <mesh position={[0,0.01,0]} {...SK}><cylinderGeometry args={[0.05,0.06,0.04,20]}/><M c="#8d6a45" r={0.4} m={0.4}/></mesh>
      <mesh position={[0,-0.13,0]} {...SK}><sphereGeometry args={[0.055,20,14]}/><meshBasicMaterial color={on?'#fff3d6':'#d9d5cc'} toneMapped={false}/></mesh>
      {on&&<pointLight position={[0,-0.2,0]} intensity={2.2} distance={4.5} decay={1.6} color="#ffd9a6"/>}
    </group>
  </group>;

// 学校の長い廊下。床（ワックスの光る長い床）・左に窓の列（外の光）・右に教室の扉 doors 枚・突き当たりの扉（endOpen で開く・奥が明るい）
// 廊下の始まり z=0、奥へ -len。幅 w、天井 h
export const Corridor:React.FC<{len?:number,w?:number,h?:number,doors?:number,endOpen?:number}>=({len=18,w=2.6,h=3.0,doors=4,endOpen=0})=>{
  const floorTex=canvasTex('cfl',128,512,g=>{g.fillStyle='#d8cfc0';g.fillRect(0,0,128,512);for(let i=0;i<16;i++){g.fillStyle=i%2?'#d2c8b8':'#dcd3c5';g.fillRect(0,i*32,128,32);g.fillStyle='rgba(0,0,0,0.06)';g.fillRect(0,i*32,128,1.5);}},[1,len/2]);
  const dz=(i:number)=>-2.6-i*(len-5)/Math.max(1,doors-1);
  return <group>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0.001,-len/2]}><planeGeometry args={[w,len]}/><meshStandardMaterial map={floorTex} roughness={0.35} metalness={0.05}/></mesh>
    {/* 天井と蛍光灯 */}
    <mesh rotation={[Math.PI/2,0,0]} position={[0,h,-len/2]}><planeGeometry args={[w,len]}/><M c="#f1efe9" r={1}/></mesh>
    {Array.from({length:Math.floor(len/2.4)},(_,i)=><group key={'fl'+i} position={[0,h-0.03,-1.2-i*2.4]}><RBox w={0.22} h={0.04} d={1.2} r={0.01} at={[0,-0.02,0]} color="#f7f6f2" shadow={false}/><mesh position={[0,-0.023,0]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[0.16,1.1]}/><meshBasicMaterial color="#fffef8" toneMapped={false}/></mesh></group>)}
    {/* 左の壁：腰壁と窓の列（外は明るい冬の空と校庭の木） */}
    <mesh position={[-w/2,0.45,-len/2]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[len,0.9]}/><M c="#e6e1d6" r={0.9}/></mesh>
    <mesh position={[-w/2,h-0.3,-len/2]} rotation={[0,Math.PI/2,0]}><planeGeometry args={[len,0.6]}/><M c="#eeebe4" r={0.9}/></mesh>
    <mesh position={[-w/2-0.06,1.55,-len/2]} rotation={[0,Math.PI/2,0]} userData={{lintSkip:true}}><planeGeometry args={[len,1.4]}/><meshBasicMaterial color="#e4eef6" toneMapped={false}/></mesh>
    {Array.from({length:Math.round(len/1.2)+1},(_,i)=><RBox key={'wf'+i} w={0.07} h={1.42} d={0.06} r={0.01} at={[-w/2+0.02,0.88,-i*1.2]} color={SCHOOL.FRAME} shadow={false} sink/>)}
    <RBox w={0.14} h={0.04} d={len} r={0.01} at={[-w/2+0.05,0.86,-len/2]} color="#d9d5cc" shadow={false} sink/>
    {/* 窓からの光の帯（床） */}
    {Array.from({length:Math.round(len/1.2)},(_,i)=><mesh key={'lb'+i} rotation={[-Math.PI/2,0,0]} position={[-w/2+0.75,0.004,-0.6-i*1.2]}><planeGeometry args={[1.0,0.95]}/><meshBasicMaterial color="#fff6e0" transparent opacity={0.28} depthWrite={false}/></mesh>)}
    {/* 右の壁と教室の扉（引き戸、上に小窓） */}
    <mesh position={[w/2,h/2,-len/2]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[len,h]}/><meshStandardMaterial map={plaster('#efebe3',[len/2,1])} color="#ffffff" roughness={0.92}/></mesh>
    <mesh position={[w/2-0.005,0.05,-len/2]} rotation={[0,-Math.PI/2,0]}><planeGeometry args={[len,0.1]}/><M c="#c9c2b4"/></mesh>
    {Array.from({length:doors},(_,i)=><group key={'d'+i} position={[w/2-0.01,0,dz(i)]} rotation={[0,-Math.PI/2,0]}>
      <RBox w={1.0} h={2.0} d={0.04} r={0.01} at={[0,0,0]} color="#b48a5e" shadow={false} sink/>
      <mesh position={[0.18,1.45,0.025]}><planeGeometry args={[0.44,0.5]}/><M c="#bcd3e2" r={0.2}/></mesh>
      <mesh position={[-0.25,1.0,0.03]}><planeGeometry args={[0.06,0.18]}/><M c="#6f4a2e"/></mesh>
      {/* 扉の上の札（無地。字は画面に重ねる） */}
      <RBox w={0.5} h={0.16} d={0.03} r={0.01} at={[0.6,2.2,0.006]} color="#fbf8f1" shadow={false} sink/>
    </group>)}
    {/* 突き当たり：壁と扉。開くと奥が白く明るい */}
    <group position={[0,0,-len]}>
      <mesh position={[0,h/2,0]}><planeGeometry args={[w,h]}/><M c="#ebe7df" r={0.92}/></mesh>
      <mesh position={[0,1.0,0.006]}><planeGeometry args={[0.92,2.0]}/><meshBasicMaterial color="#fffaf0" toneMapped={false}/></mesh>
      <group position={[-0.46,0,0.03]} rotation={[0,endOpen*1.3,0]}>
        <RBox w={0.92} h={2.0} d={0.04} r={0.01} at={[0.46,0,0]} color="#b48a5e" shadow={false} sink/>
        <mesh position={[0.8,1.0,0.025]}><sphereGeometry args={[0.025,10,8]}/><M c="#c9a24a" r={0.3} m={0.6}/></mesh>
      </group>
    </group>
  </group>;};
