// DioStage：ジオラマの舞台の土台。時間帯（朝・昼・夕・夜）×天気（晴れ・くもり・雨・雪）を引数で切り替える。
// SkyKit の TIME_LOOK（色・光・窓明かり）を土台にして、天気で空の色・光の強さ・霧・降る物（雨・雪）を足す。
// space=true は宇宙・月面（空はいつも黒と星。時間帯は太陽の向きと色だけ変える。天気は無し）。
// 時間はすべて useCurrentFrame から（useFrame は使わない）。影は形を決めた Shade（毎コマ計算する影は使わない）。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {ThreeCanvas} from '@remotion/three';
import {useCurrentFrame,useVideoConfig,AbsoluteFill,getInputProps} from 'remotion';
import {SoftCam} from '../SoftKit';
import {NightSky,TIME_LOOK,TimeOfDay,LampGlow} from '../SkyKit';
import {SceneLint} from '../SceneLint';
import {useThree} from '@react-three/fiber';

// 奥のぼけ（2026-12-16 部品の作り直し）：同じ場面を2回描き、奥の層だけぼかして重ねる。
// 手前の層では、ピントの距離より奥にある物を「まとまりごと」隠す（家の屋根だけぼける、を防ぐ）。
// まとまり＝userData.unit / person / vehicle の付いた group、なければ unitRoot の直下の物。
const DEPTH_ONLY=new THREE.MeshBasicMaterial({colorWrite:false});
const FocusCull:React.FC<{focus:number}>=({focus})=>{const {scene,camera}=useThree();
  React.useLayoutEffect(()=>{const cp=camera.position;const cache=new Map<any,number>();scene.updateMatrixWorld(true);
    // まとまり：印(unit/person/vehicle)があればそれ。なければ上へたどり、大きさ3.5m以下で一番上の group（家1軒・木1本くらい）
    const bx=new Map<any,THREE.Box3>();const boxOf=(u:any)=>{let b=bx.get(u);if(!b){b=new THREE.Box3().setFromObject(u);bx.set(u,b);}return b;};
    const unitOf=(o:any)=>{let u=o.parent;while(u){if(u.userData&&(u.userData.unit||u.userData.person||u.userData.vehicle))return u;u=u.parent;}
      let best=o;u=o.parent;while(u&&!(u.userData&&u.userData.unitRoot)){const b=boxOf(u);if(b.isEmpty())break;const z=b.getSize(new THREE.Vector3());if(Math.max(z.x,z.y,z.z)>3.5)break;best=u;u=u.parent;}return best;};
    scene.traverse((o:any)=>{if(!(o.isMesh||o.isPoints||o.isLine))return;
      let p=o,bg=false;while(p){if(p.userData&&(p.userData.bgOnly||p.userData.lintSkip&&p.userData.ground)){bg=true;break;}p=p.parent;}
      if(bg){o.visible=false;return;}
      const u=unitOf(o)||o;let d=cache.get(u);
      if(d===undefined){const bb=new THREE.Box3().setFromObject(u);const c=bb.getCenter(new THREE.Vector3());d=bb.isEmpty()?0:c.distanceTo(cp);cache.set(u,d);}
      // 奥の物は手前の層では色を描かず、奥行きだけ書く（手前の物の重なり順を正しく保つ）
      if(d>focus){if(o.isMesh)o.material=DEPTH_ONLY;else o.visible=false;}});});
  return null;};

export type Weather='clear'|'cloudy'|'rain'|'snow';
export const TIMES:TimeOfDay[]=['morning','day','evening','night'];
export const WEATHERS:Weather[]=['clear','cloudy','rain','snow'];
export const TIME_JA:{[k in TimeOfDay]:string}={morning:'朝',day:'昼',evening:'夕',night:'夜'};
export const WEATHER_JA:{[k in Weather]:string}={clear:'晴れ',cloudy:'くもり',rain:'雨',snow:'雪'};
const LINT=!!(getInputProps() as any).lint;

// 天気ごとの直し：空にかぶせる色と濃さ、日の光の倍率、霧の近さ
const WX:{[k in Weather]:{veil:string,veilO:number,key:number,hemi:number,fog:number,fogC:string}}={
  clear:{veil:'#000',veilO:0,key:1,hemi:1,fog:1,fogC:''},
  cloudy:{veil:'#9aa6b2',veilO:0.45,key:0.55,hemi:1.08,fog:0.85,fogC:'#b7c0c8'},
  rain:{veil:'#6f7c8a',veilO:0.6,key:0.42,hemi:1.05,fog:0.62,fogC:'#8d99a5'},
  snow:{veil:'#c9d2dc',veilO:0.5,key:0.6,hemi:1.15,fog:0.7,fogC:'#dfe5ec'},
};
// 時間帯ごとの地面の色の掛け算（地面は舞台ごとの色に、この色を掛ける）
const GTINT:{[k in TimeOfDay]:string}={morning:'#f6ece2',day:'#ffffff',evening:'#c9a99c',night:'#7f90b4'};
export const tintGround=(c:string,time:TimeOfDay)=>'#'+new THREE.Color(c).multiply(new THREE.Color(GTINT[time])).getHexString();
// 宇宙の時間帯：太陽の向きと色
const SPACE:{[k in TimeOfDay]:{key:number[],color:string,int:number,hemi:number,earth:number}}={
  morning:{key:[18,3,4],color:'#ffe2c0',int:2.0,hemi:0.55,earth:1},
  day:{key:[6,14,6],color:'#ffffff',int:2.2,hemi:0.7,earth:1},
  evening:{key:[-18,2.5,-4],color:'#ffc89a',int:1.9,hemi:0.5,earth:1},
  night:{key:[-4,6,-14],color:'#b9c8ff',int:0.9,hemi:0.6,earth:1.3},
};

// 雨：細い線が斜めに落ちる（場面の中心 c のまわり、幅 R の箱の中）。宙に浮く映像なので検査から外す
export const Rain:React.FC<{f:number,c?:number[],R?:number,H?:number,n?:number}>=({f,c=[0,0,0],R=16,H=9,n=2600})=>{
  const base=useMemo(()=>{let s=9;const r=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};return Array.from({length:n},()=>[r()*2-1,r(),r()*2-1,0.7+r()*0.6]);},[n]);
  const geo=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*6),3));return g;},[n]);
  const p=geo.attributes.position as THREE.BufferAttribute;const sp=0.5;
  base.forEach((b,i)=>{const y=((b[1]*H-f*sp*b[3])%H+H)%H;const x=c[0]+b[0]*R+y*0.06,z=c[2]+b[2]*R;p.setXYZ(i*2,x,y,z);p.setXYZ(i*2+1,x-0.02,y+0.34,z);});
  p.needsUpdate=true;geo.computeBoundingSphere();
  return <lineSegments geometry={geo} userData={{lintSkip:true,float:true}}><lineBasicMaterial color="#d9e2ee" transparent opacity={0.5} depthWrite={false}/></lineSegments>;};
// 雪：白い点がゆらゆら落ちる
export const Snowfall:React.FC<{f:number,c?:number[],R?:number,H?:number,n?:number}>=({f,c=[0,0,0],R=16,H=9,n=3000})=>{
  const base=useMemo(()=>{let s=21;const r=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};return Array.from({length:n},()=>[r()*2-1,r(),r()*2-1,0.6+r()*0.8,r()*6.28]);},[n]);
  const geo=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));return g;},[n]);
  const p=geo.attributes.position as THREE.BufferAttribute;const sp=0.045;
  base.forEach((b,i)=>{const y=((b[1]*H-f*sp*b[3])%H+H)%H;p.setXYZ(i,c[0]+b[0]*R+Math.sin(f*0.04+b[4])*0.25,y,c[2]+b[2]*R+Math.cos(f*0.035+b[4])*0.2);});
  p.needsUpdate=true;geo.computeBoundingSphere();
  return <points geometry={geo} userData={{lintSkip:true,float:true}}><pointsMaterial color="#ffffff" size={0.07} sizeAttenuation transparent opacity={0.92} depthWrite={false}/></points>;};

// くもり・雨・雪の空に浮かぶ厚い雲（灰色）。宙に浮く印つき
export const OvercastClouds:React.FC<{f:number,dark?:number,c?:number[]}>=({f,dark=0,c=[0,0,0]})=>{
  const C=useMemo(()=>{let s=5;const r=()=>{s=(s*16807)%2147483647;return (s-1)/2147483646;};return Array.from({length:22},()=>[r()*70-35,9+r()*6,-12-r()*40,2.5+r()*3.5]);},[]);
  const col='#'+new THREE.Color('#eef1f4').lerp(new THREE.Color('#6d7680'),dark).getHexString();
  return <group userData={{float:true,lintSkip:true}}>{C.map((q,i)=><group key={i} position={[c[0]+q[0]+f*0.004,q[1],c[2]+q[2]]} scale={[q[3]*1.6,q[3]*0.55,q[3]]}>
    {[[-0.4,0,0,0.5],[0,0.15,0,0.6],[0.45,0,0.05,0.45],[0.1,-0.05,0.3,0.4]].map((b,j)=><mesh key={j} position={[b[0],b[1],b[2]]} userData={{lintSkip:true}}><sphereGeometry args={[b[3],16,12]}/><meshStandardMaterial color={col} roughness={1}/></mesh>)}
  </group>)}</group>;};

// 舞台。lights：灯りの位置 [x,y,z,種類(1暖色 2赤 3青白),強さ,届く距離]（夕方・夜とくもり・雨の時に灯る。8個まで）
// focus：ピントの距離（m）。省くとカメラから見る点までの1.2倍。0 でぼけなし（1回だけ描く）。blur はぼけの強さ(px、1080p基準)
export const DioStage:React.FC<{time:TimeOfDay,weather?:Weather,cam:number[],look:number[],fov?:number,tag:string,ground:string,lights?:number[][],children:any,space?:boolean,rainC?:number[],sky?:string,focus?:number,blur?:number}>=
({time,weather='clear',cam,look,fov=40,tag,ground,lights=[],children,space=false,rainC,sky,focus,blur=4})=>{
  const {width,height}=useVideoConfig();const f=useCurrentFrame();const T=TIME_LOOK[time];const W=space?WX.clear:WX[weather];
  const lampOn=space?time==='night'||time==='evening':(T.lamp||weather==='rain'||(weather!=='clear'&&time==='morning'));
  const S=SPACE[time];
  const fogC=W.fogC?'#'+new THREE.Color(T.fog).lerp(new THREE.Color(W.fogC),0.6).getHexString():T.fog;
  const rc=rainC||look;
  const lt=(p:number[])=>p[3]===2?'#ff6a4a':p[3]===3?'#cfe4ff':'#ffc57a';
  return <AbsoluteFill style={{background:space?'linear-gradient(180deg,#02040b 0%,#070b1a 60%,#10152a 100%)':(sky||T.bg)}}>
    {!space&&W.veilO>0&&<AbsoluteFill style={{background:W.veil,opacity:W.veilO*(time==='night'?0.5:1)}}/>}
    {(()=>{const gl={antialias:true,alpha:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:space?1.05:T.exp*(weather==='rain'?1.05:1)};
      const fd=focus??Math.hypot(cam[0]-look[0],cam[1]-look[1],cam[2]-look[2])*1.2;const bl=blur*width/1920;
      const scene=(front:boolean,fv:number=fov)=><>
      <SoftCam pos={cam} look={look} fov={fv}/>
      {!space&&<fog attach="fog" args={[fogC,T.fogNear*W.fog,T.fogFar*W.fog]}/>}
      {space?<>
        <hemisphereLight args={['#9fb0d8','#3a3a40',S.hemi]}/>
        <directionalLight position={S.key as any} intensity={S.int} color={S.color}/>
        <directionalLight position={[-S.key[0],4,-S.key[2]]} intensity={0.35} color="#8fa6e0"/>
      </>:<>
        <hemisphereLight args={[T.hemi[0],T.hemi[1],T.hemi[2]*W.hemi]}/>
        <directionalLight position={T.key[0] as any} intensity={T.key[2]*W.key} color={T.key[1]}/>
        <directionalLight position={T.fill[0] as any} intensity={T.fill[2]} color={T.fill[1]}/>
      </>}
      {lampOn&&lights.slice(0,8).map((p,i)=><pointLight key={i} position={[p[0],p[1],p[2]]} color={lt(p)} intensity={(p[4]??3.2)*(time==='night'?1:0.6)} distance={p[5]??4.5} decay={1.2}/>)}
      {lampOn&&lights.map((p,i)=>p[3]===1?<LampGlow key={'g'+i} at={[p[0],0,p[2]]} h={p[1]-0.03} r={1.1} o={time==='night'?0.5:0.3}/>:null)}
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-0.03,0]} userData={{lintSkip:true,bgOnly:true}}><planeGeometry args={[240,240]}/><meshStandardMaterial color={tintGround(weather==='snow'&&!space?'#'+new THREE.Color(ground).lerp(new THREE.Color('#eef2f6'),0.8).getHexString():ground,space?'day':time)} roughness={1}/></mesh>
      {space&&<NightSky f={f} n={2600} band moon={false}/>}
      {!space&&weather==='clear'&&T.stars>0&&<NightSky f={f} n={T.stars} band={time==='night'} moon={T.moon}/>}
      {!space&&weather==='clear'&&T.sun&&<Sun at={T.sun.at} color={T.sun.color} halo={T.sun.halo}/>}
      {!space&&weather!=='clear'&&<OvercastClouds f={f} dark={weather==='rain'?0.7:weather==='cloudy'?0.35:0.15} c={[look[0],0,look[2]]}/>}
      {!space&&weather==='rain'&&<Rain f={f} c={rc}/>}
      {!space&&weather==='snow'&&<Snowfall f={f} c={rc}/>}
      <group userData={{unitRoot:true}}>{children}</group>
      {!front&&LINT&&<SceneLint s={f/30} tag={'3D '+tag}/>}
      {front&&<FocusCull focus={fd}/>}
      </>;
      if(!fd||space)return <ThreeCanvas width={width} height={height} gl={gl} camera={{fov,position:cam as any,near:0.05,far:260}}>{scene(false)}</ThreeCanvas>;
      const pad=Math.ceil(bl*3);const fovP=2*Math.atan(Math.tan(fov*Math.PI/360)*(height+2*pad)/height)*180/Math.PI;
      return <>
        <div style={{position:'absolute',left:-pad,top:-pad,filter:`blur(${bl}px)`}}><ThreeCanvas width={width+2*pad} height={height+2*pad} gl={gl} camera={{fov,position:cam as any,near:0.05,far:260}}>{scene(false,fovP)}</ThreeCanvas></div>
        <div style={{position:'absolute',left:-pad,top:-pad}}><ThreeCanvas width={width+2*pad} height={height+2*pad} gl={gl} camera={{fov,position:cam as any,near:0.05,far:260}}>{scene(true,fovP)}</ThreeCanvas></div>
      </>;})()}
    <AbsoluteFill style={{background:`radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, ${space?'rgba(0,0,10,.3)':T.vignette} 100%)`}}/>
  </AbsoluteFill>;};

// 太陽（朝・夕）：丸と光のかさ
const glowTex=(()=>{let t:THREE.Texture|null=null;return ()=>{if(t)return t;const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')!;
  const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(0.35,'rgba(255,255,255,0.45)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);t=new THREE.CanvasTexture(c);return t;};})();
export const Sun:React.FC<{at:number[],color:string,halo:string,r?:number}>=({at,color,halo,r=2.4})=><group userData={{lintSkip:true,float:true}}>
  <mesh position={at as any} userData={{lintSkip:true}}><sphereGeometry args={[r,32,24]}/><meshBasicMaterial color={color} fog={false} toneMapped={false}/></mesh>
  <mesh position={[at[0]*1.01,at[1],at[2]*1.01]} userData={{lintSkip:true}}><circleGeometry args={[r*6,48]}/><meshBasicMaterial map={glowTex()} color={halo} transparent opacity={0.7} depthWrite={false} fog={false} blending={THREE.AdditiveBlending}/></mesh>
</group>;
export {glowTex};
