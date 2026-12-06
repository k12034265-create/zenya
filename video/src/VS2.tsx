// 超知能が突然攻めてきたら：二手目〜結末の3Dの場面（暗い映画風）
// S=夜明けの通勤路／O=宇宙の衛星／R=レーダー室／G=地球と標的／P=夜の発電所と町／K=脅された組織／V=偽物の画面／W2=相手の国の作戦室／B=1983年の地下室／Q=AIの戦争ゲーム／E=夕方の工場とロボット
// 作りの決まり：高さは上面から置く／影は形を決めた影（Shade）／半透明を重ねて入れ替えない
import React from 'react';
import * as THREE from 'three';
import {RBox,Shade} from './SoftKit';
import {RoomShell,Desk,DeskLamp,DESK_TOP} from './RoomKit';
import {WarTable,WAR_TOP,ARMY,Tank,AttackDrone,Soldier} from './WeaponKit';
import {Person,Hospital,Building,Factory,Road,Tree} from './TownKit';
import {PERSON_S} from './LifeKit';
import {Phone} from './PropKit';
import {Humanoid} from './RoboKit';
import {CoolingStack,TowerLine} from './InfraKit';
import {OldComputer} from './SciKit';
import {AiNet} from './AIDesign';
import {st,en,at,cl,dur} from './vsscript';
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const sm=(x:number)=>{const t=cl(x);return t*t*(3-2*t);};
const rnd=(i:number)=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const texCache:{[k:string]:THREE.Texture}={};
export const ctex=(key:string,w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{if(texCache[key])return texCache[key];const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;texCache[key]=t;return t;};

export const S0=V(300,0,0),O0=V(340,0,0),R0=V(380,0,0),G0=V(420,0,0),P0=V(460,0,0),K0=V(500,0,0),VV0=V(540,0,0),W20=V(580,0,0),B0=V(620,0,0),Q0=V(660,0,0),E0=V(700,0,0);

// ================= S 冬の朝の通勤路：みんなスマホを見ながら歩き、やがて立ち止まる =================
const WALKERS=Array.from({length:22},(_,i)=>({x:-5+rnd(i*3)*10,z:-1.2+rnd(i*7)*2.4,sp:0.35+rnd(i*5)*0.25,dir:rnd(i*11)<0.5?1:-1,c:['#3c4a5e','#5a4a3e','#2f3a52','#6b3e3e','#3e5a4a'][i%5],hs:i%2===0?(['bob','long','pony','bun'] as any)[i%4]:undefined}));
const Street:React.FC<{s:number}>=({s})=>{const stop=sm((s-st('b7'))/1.2);const t=s-st('b3');
  return <group position={S0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,20]}/><meshStandardMaterial color={'#1a1d24'} roughness={1}/></mesh>
    {/* 歩道の白線（地面から2mm） */}
    {[-1.6,1.6].map(z=><mesh key={z} rotation={[-Math.PI/2,0,0]} position={[0,0.002,z]}><planeGeometry args={[30,0.04]}/><meshBasicMaterial color={'#3a3f4a'}/></mesh>)}
    {/* 奥のビル：窓の明かりがまばら */}
    {Array.from({length:9},(_,i)=><Building key={i} at={[-8+i*2,0,-3.6]} w={1.6} d={1.2} h={2.4+rnd(i)*2.2} floors={6+Math.floor(rnd(i*3)*5)} wall={'#3a3f4a'} lit={0.35} entrance={false}/>)}
    {/* 駅の入口の看板の柱（文字なし） */}
    <RBox w={0.12} h={2.4} d={0.12} r={0.02} at={[2.4,0,-2.2]} color={'#2b2f38'} shadow={false}/>
    <RBox w={1.4} h={0.36} d={0.1} r={0.02} at={[2.4,2.4,-2.2]} color={'#2f5d8a'} shadow={false}/>
    {/* 街灯 */}
    {[-4,0,4].map(x=><group key={x}><RBox w={0.06} h={3.0} d={0.06} r={0.01} at={[x,0,1.9]} color={'#2b2f38'} shadow={false}/><mesh position={[x,3.0+0.06,1.9]}><sphereGeometry args={[0.08,12,10]}/><meshBasicMaterial color={'#ffd9a0'} toneMapped={false}/></mesh></group>)}
    {WALKERS.map((w,i)=>{const go=(1-stop);const x=((w.x+w.dir*w.sp*t*go+5)%10+10)%10-5;
      return <group key={i}>
        <Person at={[x,0,w.z]} rotY={w.dir>0?Math.PI/2:-Math.PI/2} s={PERSON_S} cloth={w.c} pants={'#22262e'} walk={(t*6+i)*go} face={i%3===0?'flat':undefined} hairStyle={w.hs} skirt={w.hs?'#2b2f38':undefined}/>
        {/* 顔の前で光るスマホの画面 */}
        <mesh userData={{float:1}} position={[x+w.dir*0.12,0.62*PERSON_S/0.5*0.5+0.55,w.z]} rotation={[0,w.dir>0?-Math.PI/2:Math.PI/2,0]}><planeGeometry args={[0.05,0.09]}/><meshBasicMaterial color={'#bfe3ff'} toneMapped={false}/></mesh>
      </group>;})}
  </group>;};

// ================= O 宇宙：地球と衛星。電波が少しずつ狂う（赤くなる） =================
const STARS=(()=>{let g:THREE.BufferGeometry|null=null;return ()=>{if(g)return g;g=new THREE.BufferGeometry();const a:number[]=[];for(let i=0;i<900;i++){const u=rnd(i*3)*2-1,t=rnd(i*7)*Math.PI*2,q=Math.sqrt(1-u*u);a.push(q*Math.cos(t)*60,u*60,q*Math.sin(t)*60);}g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return g;};})();
const earthTex=()=>ctex('earth',1024,512,g=>{g.fillStyle='#0d2a4a';g.fillRect(0,0,1024,512);g.fillStyle='#2c4a3a';
  for(let k=0;k<7;k++){g.beginPath();const cx=80+k*140+rnd(k)*60,cy=150+rnd(k*3)*220;for(let a=0;a<=30;a++){const ang=a/30*Math.PI*2;const r=50+35*Math.sin(ang*3+k)+30*rnd(k*30+a);g.lineTo(cx+Math.cos(ang)*r*1.4,cy+Math.sin(ang)*r);}g.closePath();g.fill();}
  g.fillStyle='rgba(255,214,150,0.9)';for(let i=0;i<500;i++){const x=rnd(i*17)*1024,y=120+rnd(i*23)*280;const d=g.getImageData(x,y,1,1).data;if(d[1]>60&&d[2]<80)g.fillRect(x,y,2,2);}});
const Satellite:React.FC<{p:number[],rot:number,bad:number}>=({p,rot,bad})=><group position={p as any} rotation={[0.3,rot,0.2]} userData={{float:1,allowSink:true,lintSkip:true}}>
  <RBox w={0.22} h={0.22} d={0.3} r={0.02} at={[0,-0.11,0]} color={'#c9a24a'} shadow={false}/>
  {[-1,1].map(q=><group key={q}><mesh position={[q*0.34,0,0]} userData={{allowSink:true}}><boxGeometry args={[0.42,0.01,0.2]}/><meshStandardMaterial color={'#1d2d55'} roughness={0.4} metalness={0.4}/></mesh>
    <mesh position={[q*0.13,0,0]} userData={{allowSink:true}}><boxGeometry args={[0.06,0.015,0.015]}/><meshStandardMaterial color={'#9aa1ab'}/></mesh></group>)}
  <mesh position={[0,-0.155,0]} rotation={[Math.PI,0,0]} userData={{allowSink:true}}><coneGeometry args={[0.06,0.08,16,1,true]}/><meshStandardMaterial color={'#d6dbe2'} side={THREE.DoubleSide}/></mesh>
  {/* 地球へ向かう電波の輪：狂うと赤くゆがむ */}
  <mesh position={[0,-0.5,0]} rotation={[Math.PI/2,0,0]}><ringGeometry args={[0.18,0.2,40]}/><meshBasicMaterial color={new THREE.Color('#7fd0f0').lerp(new THREE.Color('#ff5a4e'),bad)} transparent opacity={0.6} side={THREE.DoubleSide} toneMapped={false}/></mesh>
  <mesh position={[0,-0.85,0]} rotation={[Math.PI/2,0,0]}><ringGeometry args={[0.28,0.3,40]}/><meshBasicMaterial color={new THREE.Color('#7fd0f0').lerp(new THREE.Color('#ff5a4e'),bad)} transparent opacity={0.4} side={THREE.DoubleSide} toneMapped={false}/></mesh>
</group>;
const Orbit:React.FC<{s:number}>=({s})=>{const bad=sm((s-at('b6','狂わせる'))/1.0);
  return <group position={O0}>
    <points geometry={STARS()} userData={{lintSkip:true}}><pointsMaterial color={'#cfd8ea'} size={0.12} sizeAttenuation/></points>
    <group position={[0,-3.2,-2]} rotation={[0.35,s*0.02,0]}><mesh userData={{lintSkip:true}}><sphereGeometry args={[3,64,48]}/><meshStandardMaterial map={earthTex()} emissiveMap={earthTex()} emissive={'#ffffff'} emissiveIntensity={0.45} roughness={0.9}/></mesh></group>
    {[[-1.2,0.6,0.4,0.2],[0.9,0.9,0.0,1.4],[2.2,0.2,-1.2,2.4],[-2.6,0.1,-1.6,4.0]].map(([x,y,z,r],i)=><Satellite key={i} p={[x+0.05*Math.sin(s*0.4+i),y,z]} rot={r+s*0.1} bad={bad*(i===1?1:0.7)}/>)}
  </group>;};

// ================= R レーダー室：いつも通りの画面 =================
const radarTex=()=>ctex('radar',512,512,g=>{g.fillStyle='#04140c';g.fillRect(0,0,512,512);g.strokeStyle='rgba(80,220,140,0.55)';g.lineWidth=2;for(let r=60;r<=240;r+=60){g.beginPath();g.arc(256,256,r,0,Math.PI*2);g.stroke();}
  g.beginPath();g.moveTo(16,256);g.lineTo(496,256);g.moveTo(256,16);g.lineTo(256,496);g.stroke();g.fillStyle='#9ff0c0';g.font='bold 30px sans-serif';g.textAlign='center';g.fillText('異常なし',256,470);});
const sweepTex=()=>ctex('sweep',256,256,g=>{const gr=g.createLinearGradient(128,128,256,128);gr.addColorStop(0,'rgba(120,255,170,0.0)');gr.addColorStop(1,'rgba(120,255,170,0.9)');g.fillStyle=gr;g.beginPath();g.moveTo(128,128);g.arc(128,128,124,-0.5,0);g.closePath();g.fill();});
export const RadarScreen:React.FC<{at:number[],s:number,w?:number,real?:number}>=({at,s,w=1.4,real=0})=><group position={at as any}>
  <RBox w={w+0.1} h={w+0.1} d={0.06} r={0.02} at={[0,-(w+0.1)/2,-0.035]} color={'#1c2026'} shadow={false}/>
  <mesh position={[0,0,0.002]}><planeGeometry args={[w,w]}/><meshBasicMaterial map={radarTex()} toneMapped={false}/></mesh>
  <mesh position={[0,0,0.005]} rotation={[0,0,-s*1.6]}><planeGeometry args={[w*0.94,w*0.94]}/><meshBasicMaterial map={sweepTex()} transparent depthWrite={false} toneMapped={false}/></mesh>
  {/* 本当は映っているはずの赤い点（画面の裏側）：real で見せる */}
  {real>0&&Array.from({length:7},(_,i)=><mesh key={i} position={[(rnd(i*3)-0.5)*w*0.7,(rnd(i*5)-0.5)*w*0.7,0.008]}><circleGeometry args={[0.025*real,12]}/><meshBasicMaterial color={'#ff5a4e'} toneMapped={false}/></mesh>)}
</group>;
const RadarRoom:React.FC<{s:number}>=({s})=>{const real=sm((s-at('b9','いつも通り'))/0.6)*(1-sm((s-at('b9','いつも通り')-0.9)/0.4));
  return <group position={R0}>
    <RoomShell w={7} d={5} h={3.0} at={[0,0,-0.8]} open={['front']} wall={'#2a2f38'} floor={'tile'} lights={false}/>
    {[-1.7,0,1.7].map((x,i)=><RadarScreen key={i} at={[x,1.75,-3.235]} s={s+i*0.7} w={1.3} real={i===1?real:0}/>)}
    <RBox w={5.6} h={0.75} d={0.7} r={0.02} at={[0,0,-2.6]} color={'#30353e'} shadow={false}/>
    {[-1.7,0,1.7].map((x,i)=><Person key={i} at={[x,0,-1.75]} rotY={Math.PI} s={PERSON_S} cloth={ARMY.OLIVE} pants={ARMY.OLIVE2} face={'flat'} hairStyle={i===1?'bun':undefined} skirt={i===1?ARMY.OLIVE2:undefined}/>)}
  </group>;};

// ================= G 地球と標的：1つのAIから世界の約30か所へ線がのびる =================
const TARGETS=Array.from({length:30},(_,i)=>{const lat=(rnd(i*3)-0.4)*1.6,lon=rnd(i*7)*Math.PI*2;return [Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];});
const arcGeo=(a:number[],b:number[],R:number,lift:number)=>{const A=V(a[0],a[1],a[2]),B=V(b[0],b[1],b[2]);const pts:THREE.Vector3[]=[];for(let i=0;i<=24;i++){const u=i/24;const p=A.clone().lerp(B,u).normalize().multiplyScalar(R*(1+lift*Math.sin(Math.PI*u)));pts.push(p);}return new THREE.BufferGeometry().setFromPoints(pts);};
const ARCS:THREE.BufferGeometry[]=[];
const Targets:React.FC<{s:number,k:number,human:number}>=({s,k,human})=>{const src=[0.2,0.75,0.63];if(!ARCS.length)TARGETS.forEach(t=>ARCS.push(arcGeo(src,t,1.6,0.35)));
  return <group rotation={[0.25,s*0.06,0]}>
    <mesh userData={{lintSkip:true}}><sphereGeometry args={[1.6,64,48]}/><meshStandardMaterial map={earthTex()} emissiveMap={earthTex()} emissive={'#ffffff'} emissiveIntensity={0.45} roughness={0.9}/></mesh>
    {TARGETS.map((t,i)=>{const on=k*30>i;return <group key={i}>
      {on&&<line geometry={ARCS[i]} userData={{lintSkip:true}}><lineBasicMaterial color={i<4*human?'#ffd27a':'#ff6a5e'} transparent opacity={0.8}/></line>}
      {on&&<mesh userData={{float:1}} position={[t[0]*1.62,t[1]*1.62,t[2]*1.62]}><sphereGeometry args={[0.035,12,10]}/><meshBasicMaterial color={'#ff6a5e'} toneMapped={false}/></mesh>}</group>;})}
    <group userData={{float:1}}><AiNet f={s*30} p={[src[0]*1.9,src[1]*1.9,src[2]*1.9]} s={0.12} power={0.4} n={46}/></group>
  </group>;};
const GlobeRoom:React.FC<{s:number}>=({s})=>{const k=sm((s-st('b12')-0.3)/3.5);const human=sm((s-at('b13','人間'))/0.8);
  return <group position={G0}><points geometry={STARS()} userData={{lintSkip:true}}><pointsMaterial color={'#cfd8ea'} size={0.1} sizeAttenuation/></points>
    <group position={[0,1.6,0]}><Targets s={s} k={k} human={human}/></group></group>;};

// ================= P 夜の発電所と町：電気は来ている。命令だけが人類のものではない =================
const PowerTown:React.FC<{s:number}>=({s})=>{const blink=s>=at('b17','消せる')&&s<at('b17','消せる')+0.5?0.15:1;
  return <group position={P0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,40]}/><meshStandardMaterial color={'#12161c'} roughness={1}/></mesh>
    <CoolingStack at={[-5.2,0,-3.4]} r={1.0} h={2.6} t={s} steam={1}/>
    <RBox w={1.6} h={1.4} d={1.2} r={0.03} at={[-3.3,0,-2.6]} color={'#4a4f58'} shadow={false}/>
    <TowerLine n={4} gap={3.2} at={[-1.5,0,-2.2]} rotY={0.15} h={3.2}/>
    {Array.from({length:14},(_,i)=><Building key={i} at={[1.5+(i%7)*1.25,0,-0.6-Math.floor(i/7)*1.6]} w={1.0} d={1.0} h={1.2+rnd(i)*2.4} floors={4+Math.floor(rnd(i*3)*6)} wall={'#2a2f38'} lit={0.55*blink} entrance={false}/>)}
    {/* 発電所の制御室の窓：中は青いAIの光 */}
    <group userData={{float:1}}><AiNet f={s*30} p={[-3.3,2.1,-2.0]} s={0.16} power={0.35} n={46}/></group>
  </group>;};

// ================= K 脅された組織：病院・救急・役所・祈りの場。データに赤い鍵 =================
const Lock:React.FC<{p:number[],k:number}>=({p,k})=>k<=0?null:<group position={p as any} scale={0.6+0.4*k} userData={{float:1}}>
  <RBox w={0.34} h={0.28} d={0.1} r={0.03} at={[0,0,0]} color={'#d9423b'} shadow={false}/>
  <mesh position={[0,0.32,0]}><torusGeometry args={[0.11,0.03,10,24,Math.PI]}/><meshStandardMaterial color={'#c9ced4'} metalness={0.5} roughness={0.3}/></mesh>
  <mesh position={[0,0.14,0.052]}><circleGeometry args={[0.035,16]}/><meshBasicMaterial color={'#2a1010'}/></mesh></group>;
const Orgs:React.FC<{s:number}>=({s})=>{const k=sm((s-at('c17','17'))/2.5);const fac=s>=st('c19')-0.1;
  return <group position={K0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,40]}/><meshStandardMaterial color={'#14181e'} roughness={1}/></mesh>
    {!fac&&<>
      <Hospital at={[-3.4,0,-1.0]}/>
      <Building at={[-0.4,0,-1.2]} w={1.6} d={1.1} h={1.9} floors={4} wall={'#5a5f6a'} lit={0.3}/>
      {/* 祈りの場：とんがり屋根の小さな建物（記号なし） */}
      <group position={[2.0,0,-1.0]}><RBox w={1.0} h={1.1} d={1.2} r={0.02} at={[0,0,0]} color={'#6a5f55'} shadow={false}/><mesh position={[0,1.1+0.35,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[0.85,0.7,4]}/><meshStandardMaterial color={'#3e3630'}/></mesh></group>
      {/* 救急車 */}
      <group position={[3.8,0,0.2]} rotation={[0,-0.4,0]}><RBox w={1.0} h={0.5} d={0.5} r={0.05} at={[0,0.2,0]} color={'#e8e6e0'} shadow={false}/><RBox w={0.3} h={0.06} d={0.2} r={0.02} at={[0.15,0.7,0]} color={'#d9423b'} shadow={false}/>
        {[-0.3,0.3].map(x=>[-0.28,0.28].map(z=><mesh key={x+'_'+z} position={[x,0.1,z]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.1,0.1,0.06,16]}/><meshStandardMaterial color={'#1c2026'}/></mesh>))}</group>
      {[[-3.4,2.4,-0.3],[-0.4,2.5,-0.5],[2.0,2.3,-0.3],[3.8,1.2,0.2]].map((p,i)=><Lock key={i} p={p} k={cl(k*4-i)}/>)}
    </>}
    {fac&&<><Factory at={[0,0,-1.0]} t={s} smoke={false}/>
      {/* 止まったトラック */}
      {[-2.6,2.8].map((x,i)=><group key={i} position={[x,0,0.6]}><RBox w={1.2} h={0.6} d={0.55} r={0.04} at={[0,0.24,0]} color={'#8a8f98'} shadow={false}/><RBox w={0.4} h={0.45} d={0.55} r={0.04} at={[0.8,0.24,0]} color={'#5a606c'} shadow={false}/>
        {[-0.4,0.4,0.85].map(xx=>[-0.22,0.22].map(z=><mesh key={xx+'_'+z} position={[xx,0.12,z]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.12,0.12,0.06,16]}/><meshStandardMaterial color={'#1c2026'}/></mesh>))}</group>)}
      <Lock p={[0,2.6,-0.6]} k={sm((s-st('c19')-0.6)/0.6)}/></>}
  </group>;};

// ================= V 偽物の画面：会社のビデオ会議／基地の兵士への命令／テレビの会見 =================
// 顔は画面の中の絵（架空の人）。「全部、偽物」でAIの網の目に変わる
const faceTex=(k:string,cloth:string,hair:string,bg:string,tie=false)=>ctex('face'+k,256,200,g=>{g.fillStyle=bg;g.fillRect(0,0,256,200);g.fillStyle=cloth;g.beginPath();g.ellipse(128,210,80,60,0,0,Math.PI*2);g.fill();
  if(tie){g.fillStyle='#e8e6e0';g.beginPath();g.moveTo(112,150);g.lineTo(144,150);g.lineTo(128,190);g.fill();g.fillStyle='#8a2a2a';g.fillRect(124,152,8,34);}
  g.fillStyle='#f0c9a5';g.beginPath();g.arc(128,98,44,0,Math.PI*2);g.fill();g.fillStyle=hair;g.beginPath();g.arc(128,88,46,Math.PI,0);g.fill();
  g.fillStyle='#2b2e34';g.beginPath();g.arc(112,102,5,0,Math.PI*2);g.arc(144,102,5,0,Math.PI*2);g.fill();g.fillRect(118,120,20,3);});
const FakeScreen:React.FC<{at:number[],rotY?:number,w:number,h:number,faces:THREE.Texture[],fake:number,s:number,frame?:string}>=({at,rotY=0,w,h,faces,fake,s,frame='#1c2026'})=>{const n=faces.length;const cols=n>2?2:n;const rows=Math.ceil(n/cols);
  return <group position={at as any} rotation={[0,rotY,0]}>
    <RBox w={w+0.08} h={h+0.08} d={0.05} r={0.02} at={[0,-(h+0.08)/2,-0.03]} color={frame} shadow={false}/>
    {/* 床から画面を支える脚 */}
    <RBox w={0.08} h={at[1]-(h+0.08)/2} d={0.06} r={0.01} at={[0,-at[1],-0.06]} color={'#1c2026'} shadow={false}/>
    <RBox w={0.5} h={0.03} d={0.4} r={0.01} at={[0,-at[1],-0.06]} color={'#1c2026'} shadow={false}/>
    {faces.map((t,i)=>{const cw=w/cols,ch=h/rows;const x=-w/2+cw*(i%cols+0.5),y=h/2-ch*(Math.floor(i/cols)+0.5);const g=fake>0&&Math.sin(s*40+i*7)>0.6?0.02:0;
      return <group key={i}><mesh position={[x+g,y,0]}><planeGeometry args={[cw*0.96,ch*0.94]}/><meshBasicMaterial map={t} toneMapped={false} color={new THREE.Color('#ffffff').lerp(new THREE.Color('#3a5a7a'),fake)}/></mesh></group>;})}
    {fake>0&&<group position={[0,0,0.55]} userData={{float:1}}><AiNet f={s*30} p={[0,0,0]} s={Math.min(w,h)*0.18*fake} power={0.35*fake} n={46}/></group>}
  </group>;};
const FakeRoom:React.FC<{s:number}>=({s})=>{const fake=sm((s-st('c24')+0.05)/0.25);
  const office=[faceTex('ceo','#2f3a52','#2b2b2b','#cfd6de',true),faceTex('boss','#5a4a3e','#4a3020','#d6d0c4',true),faceTex('client','#3e5a4a','#1a1a1a','#d0d8d0'),faceTex('you2','#c96f5a','#3a2414','#e0d8d0')];
  const officer=[faceTex('officer',ARMY.OLIVE,'#2b2b2b','#3a4030')];const pres=[faceTex('pres','#1f2a40','#9a9a9a','#24344f',true)];
  return <group position={VV0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,30]}/><meshStandardMaterial color={'#0e1116'} roughness={1}/></mesh>
    <FakeScreen at={[-2.6,1.9,-0.6]} rotY={0.35} w={1.8} h={1.1} faces={office} fake={fake} s={s}/>
    <FakeScreen at={[0,2.0,-1.2]} w={1.6} h={1.0} faces={officer} fake={fake} s={s}/>
    <FakeScreen at={[2.6,1.9,-0.6]} rotY={-0.35} w={1.8} h={1.05} faces={pres} fake={fake} s={s} frame={'#101317'}/>
    {/* 見ている人たち（架空）：会社員・兵士・テレビの前の家族 */}
    <Person at={[-2.2,0,0.6]} rotY={Math.PI+0.35} s={PERSON_S} cloth={'#3c4a5e'} pants={'#22262e'} face={'flat'}/>
    <Soldier at={[0,0,0.3]} rotY={Math.PI} s={PERSON_S}/>
    <Person at={[2.2,0,0.6]} rotY={Math.PI-0.35} s={PERSON_S} cloth={'#c96f5a'} pants={'#2b2f38'} hairStyle={'long'} skirt={'#2b2f38'} face={'flat'}/>
    <Person at={[2.6,0,0.75]} rotY={Math.PI-0.35} s={PERSON_S} kid cloth={'#e6c35a'} pants={'#3b4252'} face={'flat'}/>
  </group>;};

// ================= W2 相手の国の作戦室（同じ警報、青い光） =================
export const WarRoom2:React.FC<{s:number}>=({s})=><group position={W20}>
  <RoomShell w={9} d={7} h={3.0} at={[0,0,-0.6]} open={['front']} wall={'#4a5060'} floor={'tile'} lights={false}/>
  <WarTable at={[0,0,0]} w={2.6} d={1.6} pieces={10} seed={7}/>
  <MissileLines s={s} mirror/>
  <Person at={[0.2,0,-1.25]} rotY={0} s={PERSON_S} cloth={ARMY.NAVY} pants={ARMY.NAVY2} face={'flat'} hairStyle={'bun'} skirt={ARMY.NAVY2}/>
  <Person at={[-1.75,0,-0.3]} rotY={Math.PI/2} s={PERSON_S} cloth={'#2f3a52'} pants={'#2b2f38'} face={'flat'}/>
</group>;
// 地図の上の赤い線5本（ミサイル）：伸びていく
export const MissileLines:React.FC<{s:number,mirror?:boolean}>=({s,mirror})=>{const t0=at('d4','赤い線');const k=sm((s-t0)/1.6);if(s<t0-0.1||s>=st('d17')+0.1&&!mirror)return null;if(mirror&&(s<st('d8')-0.2))return null;
  const kk=mirror?sm((s-st('d8'))/1.4):k;
  return <group position={[0,WAR_TOP+0.012,0]} userData={{lintSkip:true}}>{[0,1,2,3,4].map(i=>{const a=V(mirror?0.9:-0.95,0,-0.45+i*0.2),b=V(mirror?-0.9:0.85,0,-0.25+i*0.13);const pts:THREE.Vector3[]=[];for(let j=0;j<=20;j++){const u=j/20*kk;const p=a.clone().lerp(b,u);p.y=0.12*Math.sin(Math.PI*u/Math.max(0.01,1));pts.push(p);}
    if(kk<0.02)return null;const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,0.008,6,false);return <mesh key={i} geometry={g} userData={{lintSkip:true}}><meshBasicMaterial color={'#ff4a3e'} toneMapped={false}/></mesh>;})}</group>;};
// 判断を助けるAIの画面（将軍の横）
export const AdvisorScreen:React.FC<{at:number[],rotY?:number}>=({at,rotY=0})=><group position={at as any} rotation={[0,rotY,0]}>
  <RBox w={0.08} h={1.2} d={0.08} r={0.01} at={[0,0,0]} color={'#2a2e34'} shadow={false}/>
  <RBox w={0.9} h={0.6} d={0.05} r={0.02} at={[0,1.15,0]} color={'#1c2026'} shadow={false}/>
  <mesh position={[0,1.45,0.027]}><planeGeometry args={[0.84,0.54]}/><meshBasicMaterial color={'#0b1622'} toneMapped={false}/></mesh>
</group>;

// ================= B 1983年の地下室（セピア）：古い画面に「5発」 =================
const Bunker:React.FC<{s:number}>=({s})=><group position={B0}>
  <RoomShell w={6} d={5} h={2.6} at={[0,0,-0.8]} open={['front']} wall={'#5a5246'} floor={'tile'} lights={false}/>
  <RBox w={3.2} h={0.75} d={0.8} r={0.02} at={[0,0,-2.4]} color={'#6a6052'} shadow={false}/>
  {[-1.0,0,1.0].map((x,i)=><OldComputer key={i} at={[x,0.75,-2.45]} t={s+i}/>)}
  {/* 壁の大きな警報板：赤いランプ5つ（文字なし） */}
  <RBox w={2.4} h={0.7} d={0.08} r={0.02} at={[0,1.5,-3.26]} color={'#2a2620'} shadow={false}/>
  {[0,1,2,3,4].map(i=><mesh key={i} position={[-0.8+i*0.4,1.85,-3.215]}><circleGeometry args={[0.1,20]}/><meshBasicMaterial color={Math.sin(s*5)>0?'#ff4a3e':'#5a1a14'} toneMapped={false}/></mesh>)}
  <Person at={[0,0,-1.6]} rotY={Math.PI} s={PERSON_S} cloth={'#4a4a3a'} pants={'#2b2a24'}/>
</group>;

// ================= Q AIの戦争ゲーム：丸いテーブルを3つのAIが囲む =================
const GameRoom:React.FC<{s:number}>=({s})=>{const n=Math.min(21,Math.floor(1+20*sm((s-st('d15')-0.5)/(dur('d15')+dur('d16')-1))));
  return <group position={Q0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[40,30]}/><meshStandardMaterial color={'#0e1116'} roughness={1}/></mesh>
    <mesh position={[0,0.72,0]}><cylinderGeometry args={[1.1,1.1,0.06,48]}/><meshStandardMaterial color={'#2a3a4a'} roughness={0.6}/></mesh>
    <mesh position={[0,0.36,0]}><cylinderGeometry args={[0.12,0.2,0.69,16]}/><meshStandardMaterial color={'#1c2026'}/></mesh>
    <Shade w={2.4} d={2.4} at={[0,0,0]} h={0.8} round o={0.3}/>
    {/* テーブルの上の小さな地図と、21回の印 */}
    <mesh position={[0,0.754,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[0.9,48]}/><meshStandardMaterial color={'#36506a'} roughness={0.7}/></mesh>
    {Array.from({length:n},(_,i)=>{const a=i/21*Math.PI*2;return <mesh key={i} position={[Math.cos(a)*0.8,0.765,Math.sin(a)*0.8]}><cylinderGeometry args={[0.035,0.035,0.02,14]}/><meshBasicMaterial color={'#ff5a4e'} toneMapped={false}/></mesh>;})}
    {[0,1,2].map(i=>{const a=i/3*Math.PI*2+Math.PI/2;return <group key={i} userData={{float:1}}><AiNet f={s*30+i*30} p={[Math.cos(a)*1.55,1.3,Math.sin(a)*1.55]} s={0.2} power={0.35} n={46} col={['#8fe0ff','#ffb27a','#c3b4e6'][i]}/></group>;})}
  </group>;};

// ================= E 夕方の工場とロボット：最後に来る「後片付け」 =================
const RoboFactory:React.FC<{s:number}>=({s})=>{const t=s-st('e1');const fac=s>=st('e7')-0.1;
  return <group position={E0}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,40]}/><meshStandardMaterial color={'#2a2420'} roughness={1}/></mesh>
    <Factory at={[-3.5,0,-2.6]} t={s} smoke={false}/><Factory at={[0.5,0,-3.4]} t={s} smoke={false}/>
    {/* ロボットの列：工場の門から手前へ歩く */}
    {Array.from({length:fac?40:24},(_,i)=>{const row=i%4,col=Math.floor(i/4);const z=-1.6+((t*0.35+col*0.55)%5.5);const x=-2.2+row*0.5+(fac?3.0:0);
      return <Humanoid key={i} at={[x,0,z]} rotY={0} s={PERSON_S} walk={t*5+i} eye={1}/>;})}
    {/* 空の無人機 */}
    {Array.from({length:6},(_,i)=><AttackDrone key={i} at={[-4+i*1.6+Math.sin(t*0.5+i)*0.3,3.0+0.3*rnd(i),-2+(t*0.4+i)%4]} rotY={0} s={0.5} t={s}/>)}
  </group>;};

export const Scenes2:React.FC<{s:number,pl:string}>=({s,pl})=><>
  {pl==='S'&&<Street s={s}/>}
  {pl==='O'&&<Orbit s={s}/>}
  {pl==='R'&&<RadarRoom s={s}/>}
  {pl==='G'&&<GlobeRoom s={s}/>}
  {pl==='P'&&<PowerTown s={s}/>}
  {pl==='K'&&<Orgs s={s}/>}
  {pl==='V'&&<FakeRoom s={s}/>}
  {pl==='X'&&<WarRoom2 s={s}/>}
  {pl==='B'&&<Bunker s={s}/>}
  {pl==='Q'&&<GameRoom s={s}/>}
  {pl==='E'&&<RoboFactory s={s}/>}
</>;
// 場所ごとの光
export const Lights2:React.FC<{s:number,pl:string}>=({s,pl})=>{const red=0.5+0.5*Math.sin(s*2.2);return <>
  {pl==='S'&&<><hemisphereLight args={['#9fb6e8','#1a1e28',0.7]}/><directionalLight position={[S0.x+4,6,S0.z+8]} intensity={0.9} color={'#9fb6e0'}/>{[-4,0,4].map(x=><pointLight key={x} position={[S0.x+x,2.9,S0.z+1.7]} intensity={3.0} distance={5.5} color={'#ffd9a0'}/>)}</>}
  {pl==='O'&&<><ambientLight intensity={0.15}/><directionalLight position={[O0.x+8,4,O0.z+6]} intensity={2.6} color={'#ffffff'}/><directionalLight position={[O0.x-6,2,O0.z+4]} intensity={0.6} color={'#7fa8e0'}/></>}
  {pl==='R'&&<><hemisphereLight args={['#8fa8d8','#151925',0.12]}/><pointLight position={[R0.x,1.8,R0.z-2.6]} intensity={2.4} distance={4} color={'#7ff0b0'}/><pointLight position={[R0.x,2.6,R0.z+1]} intensity={0.6} distance={6} color={'#c8d6ff'}/></>}
  {pl==='G'&&<><ambientLight intensity={0.25}/><directionalLight position={[G0.x+5,4,G0.z+5]} intensity={2.4}/></>}
  {pl==='P'&&<><hemisphereLight args={['#7f98d8','#0a0d12',0.5]}/><pointLight position={[P0.x-3.3,2.1,P0.z-1.6]} intensity={2.4} distance={5} color={'#7fc8ff'}/><directionalLight position={[P0.x+5,8,P0.z+6]} intensity={0.6} color={'#8fa8d8'}/></>}
  {pl==='K'&&<><hemisphereLight args={['#8fa8d8','#151925',0.5]}/><pointLight position={[K0.x,3.2,K0.z+0.8]} intensity={3.2} distance={9} color={'#ff6a5e'}/><directionalLight position={[K0.x+4,7,K0.z+6]} intensity={0.8} color={'#9fb6e0'}/></>}
  {pl==='V'&&<><hemisphereLight args={['#8fa8d8','#101317',0.15]}/><pointLight position={[VV0.x,1.9,VV0.z-0.2]} intensity={2.4} distance={5} color={'#cfe0ff'}/></>}
  {pl==='X'&&<><hemisphereLight args={['#c8d6ff','#151925',0.2]}/><pointLight position={[W20.x,2.4,W20.z+0.1]} intensity={5} distance={4} decay={1.4} color={'#dfe8ff'}/><pointLight position={[W20.x-2.6,2.5,W20.z-3.6]} intensity={1.0+2.2*red} distance={6} color={'#ff3b30'}/><pointLight position={[W20.x+2.6,2.5,W20.z-3.6]} intensity={1.0+2.2*(1-red)} distance={6} color={'#ff3b30'}/></>}
  {pl==='B'&&<><hemisphereLight args={['#e8c890','#2a2016',0.25]}/><pointLight position={[B0.x,2.2,B0.z-1.6]} intensity={2.0} distance={5} color={'#ffcf8a'}/><pointLight position={[B0.x,1.8,B0.z-2.9]} intensity={1.0+1.5*(Math.sin(s*5)>0?1:0)} distance={3} color={'#ff4a3e'}/></>}
  {pl==='Q'&&<><hemisphereLight args={['#8fa8d8','#101317',0.15]}/><pointLight position={[Q0.x,2.4,Q0.z]} intensity={5} distance={4.5} decay={1.4} color={'#fff0dc'}/></>}
  {pl==='E'&&<><hemisphereLight args={['#ffb27a','#2a1a14',0.4]}/><directionalLight position={[E0.x-6,2.5,E0.z-8]} intensity={1.6} color={'#ff9a5a'}/><pointLight position={[E0.x,2.5,E0.z+2]} intensity={0.8} distance={8} color={'#c8d6ff'}/></>}
</>;};
export const bg2=(pl:string)=>({S:'#0d1018',O:'#000003',R:'#07090d',G:'#020308',P:'#06080d',K:'#0a0c10',V:'#07090d',X:'#07090d',B:'#1a140e',Q:'#07090d',E:'#3a2418'} as any)[pl];
export const fog2=(pl:string):[string,number,number]|null=>({S:['#0d1018',6,22],R:['#07090d',4,11],P:['#06080d',8,26],K:['#0a0c10',6,20],V:['#07090d',4,12],X:['#07090d',4,11],B:['#1a140e',4,10],Q:['#07090d',4,12],E:['#3a2418',6,24]} as any)[pl]??null;
