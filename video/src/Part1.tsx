import React from 'react';
import {AbsoluteFill,useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {frames,SERIF,SANS,ease,Globe,Clock,City,Canvas3,Card,Cross,Plate,V} from './Pilot';
import {PolyX,Building,Racks,Fan,Floor,Wall,Glow,Desk,Chair,Win,Chip,Big,Stamp,Box} from './Ep';

const cl=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
// 3D点 → 画面座標（ラベルを物に追従させる）
export const proj=(cam:number[],look:number[],fov:number,p:number[])=>{const c=new THREE.PerspectiveCamera(fov,16/9,0.1,200);c.position.set(cam[0],cam[1],cam[2]);c.lookAt(look[0],look[1],look[2]);c.updateMatrixWorld();c.updateProjectionMatrix();const v=new THREE.Vector3(p[0],p[1],p[2]).project(c);return [(v.x+1)/2*1920,(1-v.y)/2*1080];};
export const Tag:React.FC<any>=({at,children,f=99,color='#fff',bg='rgba(8,14,36,.88)',size=36,dy=0,border='rgba(190,205,255,.6)'})=>(<div style={{position:'absolute',left:at[0],top:at[1]+dy,transform:'translate(-50%,-100%)',opacity:ease(f,0,10),fontFamily:SANS,fontWeight:800,fontSize:size,color,letterSpacing:2,padding:'6px 18px',borderRadius:10,background:bg,border:`2px solid ${border}`,whiteSpace:'nowrap'}}>{children}</div>);
// 人形（手足を振らない。ヘルメット付きがハヤト）
export const Person:React.FC<any>=({p=[0,0,0],s=1,shirt='#dfe6f5',pants='#5d6c96',rot=0,helmet=false,bob=0})=>(<group position={[p[0],p[1]+Math.abs(Math.sin(bob))*0.04*s,p[2]]} scale={s} rotation={[0,rot,0]}>
  <mesh position={[0,0.36,0]}><capsuleGeometry args={[0.17,0.4,8,16]}/><meshStandardMaterial color={pants} roughness={.8}/></mesh>
  <mesh position={[0,0.9,0]}><capsuleGeometry args={[0.215,0.34,8,16]}/><meshStandardMaterial color={shirt} roughness={.7}/></mesh>
  <mesh position={[0,1.44,0]}><sphereGeometry args={[0.21,24,24]}/><meshStandardMaterial color="#f3dcc2" roughness={.7}/></mesh>
  {helmet?<><mesh position={[0,1.5,0]}><sphereGeometry args={[0.235,24,24,0,Math.PI*2,0,Math.PI*0.5]}/><meshStandardMaterial color="#ffd23a" roughness={.4}/></mesh><mesh position={[0,1.5,0.1]}><cylinderGeometry args={[0.27,0.27,0.03,24]}/><meshStandardMaterial color="#ffd23a" roughness={.4}/></mesh></>:<mesh position={[0,1.5,-0.02]} scale={[1.06,0.9,1.06]}><sphereGeometry args={[0.21,24,24,0,Math.PI*2,0,Math.PI*0.55]}/><meshStandardMaterial color="#2a2018" roughness={.9}/></mesh>}
</group>);
export const HAYATO={shirt:'#6f9fe0',pants:'#3f5a94',helmet:true};
const StairsN:React.FC<any>=({x0=0,n=8,w=0.7,h=0.42,d=1.6,c1='#3a5aa8',c2='#2f4d96'})=>(<group>{Array.from({length:n},(_,k)=><mesh key={k} position={[x0+k*w+w/2,(k+1)*h/2,0]}><boxGeometry args={[w,(k+1)*h,d]}/><meshStandardMaterial color={k%2?c1:c2} roughness={.6} emissive="#14306e" emissiveIntensity={0.55}/></mesh>)}</group>);
const stairPos=(q:number,x0:number,w:number,h:number,r:number,n:number)=>{const qq=cl(q,0,n-1);const k=Math.floor(qq);const fr=qq-k;return [x0+(k+fr)*w+w/2,(k+1)*h+fr*h+Math.sin(fr*Math.PI)*0.35+r,0];};
const Numerals:React.FC<any>=({cam,look=[0,0,0],c=[0,0,0],sc=1,o=1})=>(<AbsoluteFill style={{opacity:o}}>{[0,6,12,18].map(hh=>{const a=Math.PI/2-(hh/24)*Math.PI*2;const q=proj(cam,look,40,[c[0]+Math.cos(a)*3.62*sc,c[1]+Math.sin(a)*3.62*sc,c[2]]);return <div key={hh} style={{position:'absolute',left:q[0],top:q[1],transform:'translate(-50%,-50%)',fontFamily:SANS,fontWeight:900,fontSize:40,color:'#eaf2ff',textShadow:'0 0 10px #000'}}>{hh===0?'0時':hh+'時'}</div>;})}</AbsoluteFill>);

export const V1:React.FC<{i:number;dur:number}>=({i,dur})=>{
  const f=useCurrentFrame();const T=frames(dur);const p=cl(f/T);
  switch(i){
    case 1: {const cc=[2.7,0,11];const cl2=[2.7,0,0];const ck=[0,0.98,0];const sc=0.68;const h=ease(f,50,T*0.62,0,24);const done=ease(f,T*0.62,T*0.72);
      return <><Canvas3 cam={[1.9,0.15,7.9-p*0.5]} look={[1.9,0,0]}><Globe f={f} scale={0.86} y={0.7}/></Canvas3>
        <AbsoluteFill style={{opacity:ease(f,30,55)}}><Canvas3 cam={cc} look={cl2}><group position={ck}><Clock f={f} hour={h} lit={Math.floor(h+0.01)} scale={sc}/></group></Canvas3></AbsoluteFill>
        <Numerals cam={cc} look={cl2} c={ck} sc={sc} o={ease(f,40,60)}/>
        <Chip f={f-60} left={1080} top={280} size={52} color="#ffd84a">最初の24時間</Chip>
        <Chip f={f-T*0.66} left={1080} top={390} size={46} color="#fff">この間に 未来がほぼ決まる</Chip>
        <AbsoluteFill style={{opacity:done*0.0}}/></>;}
    case 2: {const seg=T/3;const names=['ミサイル','停電','ニュース速報'];const cam=[0,0.3,9.2];const look=[0,0,0];
      const item=(k:number)=>{const lf=f-k*seg;const on=lf>=0;const x=(k-1)*3.9;const xs=on?ease(lf,seg*0.55,seg*0.55+8,0,1):0;return <group key={k} position={[x,0.8,0]} scale={on?ease(lf,0,12,0.3,1):0}>
        <Plate/>
        {k===0&&<group rotation={[0,0,-0.7]} scale={0.95}><mesh><cylinderGeometry args={[0.26,0.26,1.7,32]}/><meshStandardMaterial color="#e6ecf7" roughness={.35} metalness={.3}/></mesh><mesh position={[0,1.2,0]}><coneGeometry args={[0.26,0.7,32]}/><meshStandardMaterial color="#ff5b5b" roughness={.4}/></mesh>{[0,1,2,3].map(j=><mesh key={j} position={[Math.cos(j*Math.PI/2)*0.3,-0.75,Math.sin(j*Math.PI/2)*0.3]} rotation={[0,-j*Math.PI/2,0]}><boxGeometry args={[0.36,0.36,0.03]}/><meshStandardMaterial color="#9fb2d8"/></mesh>)}<mesh position={[0,-1.05,0]}><coneGeometry args={[0.2,0.6,16]}/><meshBasicMaterial color="#ffb347"/></mesh></group>}
        {k===1&&<group position={[0,-0.85,0]}>{[[-0.85,1.1],[-0.3,1.8],[0.25,1.35],[0.8,0.9]].map(([bx,hh]:any,j)=><mesh key={j} position={[bx,hh/2,0]}><boxGeometry args={[0.46,hh,0.46]}/><meshStandardMaterial color="#aebfe0" roughness={.6} emissive="#ffd9a0" emissiveIntensity={lf>seg*0.3?0.02:1.1}/></mesh>)}</group>}
        {k===2&&<group><mesh><boxGeometry args={[2.2,1.4,0.14]}/><meshStandardMaterial color="#1c2a4e" roughness={.4}/></mesh><mesh position={[0,0.08,0.08]}><planeGeometry args={[1.98,1.0]}/><meshBasicMaterial color="#2c4a8f"/></mesh><mesh position={[0,-0.5,0.085]}><planeGeometry args={[1.98,0.26]}/><meshBasicMaterial color="#e23b3b"/></mesh></group>}
        <group position={[0,0,0.9]}><Cross s={xs*0.9}/></group></group>;};
      return <><Canvas3 cam={cam} look={look}>{[0,1,2].map(item)}</Canvas3>
        <AbsoluteFill>{names.map((n,k)=>{const lf=f-k*seg;const q=proj(cam,look,40,[(k-1)*3.9,-1.05,0]);const x=lf>seg*0.55;return lf<0?null:<div key={k} style={{position:'absolute',left:q[0],top:q[1],transform:'translate(-50%,0)',fontFamily:SANS,fontWeight:900,fontSize:46,letterSpacing:3,color:x?'#ff8a8a':'#fff',opacity:ease(lf,2,14),whiteSpace:'nowrap'}}>{n}{x?(k===0?'：飛ばない':k===1?'：起きない':'：流れない'):''}</div>;})}
        {(()=>{const q=proj(cam,look,40,[3.9,0.8,0]);const lf=f-2*seg;return lf<0?null:<div style={{position:'absolute',left:q[0],top:q[1]+62,transform:'translate(-50%,-50%)',fontFamily:SANS,fontWeight:900,fontSize:34,color:'#fff',letterSpacing:6,opacity:ease(lf,6,14)}}>速報</div>;})()}</AbsoluteFill></>;}
    case 3: {const d=0.5-0.5*Math.cos(cl(f/(T+14))*Math.PI*2);const day=0.12+0.88*d;const top=new THREE.Color('#0a1330').lerp(new THREE.Color('#8fc0f2'),d).getStyle();const bot=new THREE.Color('#1a2a55').lerp(new THREE.Color('#f7e3c2'),d).getStyle();const q=cl(f/(T+14));const sx=lerp(250,1670,q),sy=330-Math.sin(q*Math.PI)*250;
      return <><AbsoluteFill style={{background:`linear-gradient(to bottom, ${top}, ${bot})`}}/><div style={{position:'absolute',left:sx-55,top:sy-55,width:110,height:110,borderRadius:'50%',background:'#fff3c4',boxShadow:'0 0 80px 30px rgba(255,236,170,.75)'}}/>
        <Canvas3 cam={[7.2-q*1.6,4.6,9.6]} look={[0.4,0.6,0]} fov={36}><directionalLight position={[8-q*16,3+d*8,4]} intensity={d*2.2} color="#fff1d6"/><City f={f*2} day={day}/></Canvas3>
        <Chip f={f-T*0.25} left={640} top={120} size={50} color="#fff">朝 → 昼 → 夜　いつもと同じ一日</Chip></>;}
    case 4: {const cam=[1.2,2.2,13.5],look=[1.2,1.7,0];const x0=-1.6,w=0.8,h=0.44,n=11;const A=ease(f,T*0.24,T*0.30,1,0);const B=ease(f,T*0.26,T*0.34);
      const q=f<T*0.5?ease(f,T*0.34,T*0.5,0,3):(f<T*0.62?3:lerp(3,10,ease(f,T*0.62,T*0.84)));
      const ai=stairPos(q,x0,w,h,0.42,n);const hx=x0+4*w+w/2,hy=5*h;const aiP=proj(cam,look,40,[ai[0],ai[1]+0.5,0]);const huP=proj(cam,look,40,[hx,hy+2.0,0]);
      return <><AbsoluteFill style={{opacity:B}}><Canvas3 cam={cam} look={look}><StairsN x0={x0} n={n} w={w} h={h}/><Person p={[hx,hy,-0.45]} s={1.2} shirt="#f1ead9"/><PolyX f={f} p={[ai[0],ai[1],0.42]} s={0.4} glow={0.9} halo={false}/></Canvas3>
          <Tag at={huP} f={f-T*0.34}>人間</Tag><Tag at={aiP} color="#04122b" bg="#bfeaff" border="#bfeaff">AI</Tag>
          <Chip f={f-T*0.5} left={110} top={150} size={46}>① 人間に並ぶ</Chip><Chip f={f-T*0.68} left={110} top={250} size={46} color="#ffd84a">② はるかに超える</Chip><Chip f={f-T*0.8} left={110} top={350} size={46} color="#ffd84a">ここまで 数日か数時間</Chip></AbsoluteFill>
        <AbsoluteFill style={{opacity:A}}><Card f={f-6} style={{left:560,top:150,width:800,padding:'48px 52px'}}><div style={{fontFamily:SANS,fontWeight:700,fontSize:26,letterSpacing:3,color:'#6a7391'}}>占いではなく、本 ・ 2014年</div><div style={{fontSize:76,fontWeight:900,lineHeight:1.25,marginTop:14}}>Superintelligence</div><div style={{fontFamily:SANS,fontSize:36,marginTop:18,color:'#39415c',fontWeight:700}}>ニック・ボストロム<br/>（オックスフォード大学の哲学者）</div></Card></AbsoluteFill></>;}
    case 5: {const cam=[0,2.6,16],look=[0,2.3,0];const L={x0:-7.2,w:0.5,h:0.55,n:8},R={x0:1.2,w:0.82,h:0.3,n:8};const qR=ease(f,0,T,0.2,2.6);const aL=stairPos(7,L.x0,L.w,L.h,0.45,8),aR=stairPos(qR,R.x0,R.w,R.h,0.45,8);
      const hL=[L.x0+2*L.w+L.w/2,3*L.h,0],hR=[R.x0+4*R.w+R.w/2,5*R.h,0];const pr=(v:number[],dy=0)=>proj(cam,look,40,[v[0],v[1]+dy,0]);
      return <><Canvas3 cam={cam} look={look}><StairsN {...L}/><StairsN {...R} c1="#7a6a3a" c2="#6a5a30"/><Person p={hL} s={0.9} shirt="#f1ead9"/><Person p={hR} s={0.9} shirt="#f1ead9"/><PolyX f={f} p={aL} s={0.45} glow={0.9} halo={false}/><PolyX f={f} p={aR} s={0.45} glow={0.9} halo={false} col="#ffd27a"/></Canvas3>
        <Tag at={pr(hL,1.5)} size={30}>人間</Tag><Tag at={pr(hR,1.5)} size={30}>人間</Tag><Tag at={pr(aL,0.55)} size={30} color="#04122b" bg="#bfeaff" border="#bfeaff">AI</Tag><Tag at={pr(aR,0.55)} size={30} color="#2b1d04" bg="#ffe1a0" border="#ffe1a0">AI</Tag>
        <Chip f={f-6} left={40} top={110} size={42} color="#9fe4ff">速い場合：数日〜数時間</Chip><Chip f={f-10} left={1090} top={110} size={42} color="#ffe1a0">ゆっくりの場合：もっと長い年月</Chip>
        <Chip f={f-T*0.62} left={1250} top={205} size={40} color="#fff">この話は最後に</Chip></>;}
    case 6: {const cc=[0,0,11.5];const ck=[-2.8,0.78,0];const sc=0.74;const h=ease(f,10,T*0.9,0,24);
      return <><Canvas3 cam={cc}><group position={ck}><Clock f={f} hour={h} lit={Math.floor(h)} scale={sc}/></group></Canvas3><Numerals cam={cc} c={ck} sc={sc}/>
        <Big f={f-8} top={200} size={110} left={1010} color="#ffd84a" sub="いちばん速い場合を">1時間ずつ</Big><Big f={f-20} top={470} size={150} left={1080} color="#fff">{Math.min(24,Math.floor(h))}時</Big></>;}
    case 7: {const cc=[0,0,11.5];const ck=[-2.8,0.78,0];const sc=0.74;const hh=Math.floor(ease(f,10,T*0.85,0,24))%24;const a=Math.PI/2-(hh/24)*Math.PI*2;const q=proj(cc,[0,0,0],40,[ck[0]+Math.cos(a)*2.72*sc,ck[1]+Math.sin(a)*2.72*sc,0]);
      return <><Canvas3 cam={cc}><group position={ck}><Clock f={f} hour={hh} scale={sc}/></group></Canvas3><Numerals cam={cc} c={ck} sc={sc}/>
        <div style={{position:'absolute',left:q[0]-34,top:q[1]-34,width:68,height:68,borderRadius:'50%',border:'8px solid #ff4b4b',boxShadow:'0 0 24px rgba(255,75,75,.9)'}}/>
        <Big f={f-T*0.3} top={230} size={66} left={1010} color="#fff" sub="見ながら探してください">止められた最後の瞬間は</Big><Big f={f-T*0.45} top={440} size={170} left={1150} color="#ffd84a">何時？</Big></>;}
    case 9: {const cam=[0.5,2.3,11-p*0.8],look=[0,1.5,0];const hx=lerp(6.5,2.6,ease(f,T*0.3,T*0.55));const hp=proj(cam,look,40,[hx,1.75*1.35,3]);const bp=proj(cam,look,40,[-1.8,3.5,0]);
      return <><Canvas3 cam={cam} look={look}><Floor c="#070d20"/><Building p={[-1.8,0,0]} w={7} h={3.0} d={3}/><group position={[4.6,5.0,-5]}><Glow r={0.6} color="#fff6d8" o={0.6}/></group><Person p={[hx,0,3]} s={1.35} {...HAYATO} rot={-0.5} bob={f<T*0.55?f*0.25:0}/></Canvas3>
        <Tag at={bp} f={f-18} size={40}>郊外のデータセンター</Tag><Tag at={hp} f={f-T*0.55} size={40} color="#04122b" bg="#ffd23a" border="#ffd23a">ハヤト（34）夜勤の設備担当</Tag>
        <Big f={f<T*0.28?f-4:(T*0.28-f)*2+12} top={190} size={140} left={1180} color="#fff">午前0時</Big></>;}
    case 10: {const cam=[0.4,2.4,9.4],look=[0,1.6,0];const cool=cl((f-T*0.05)/(T*0.42));const B=ease(f,T*0.5,T*0.58);const temp=Math.round(lerp(38,22,cool));const hp=proj(cam,look,40,[3.9,1.2*1.75,1.4]);
      return <><Canvas3 cam={cam} look={look}><Floor/><Wall z={-2.2}/><Racks n={5} x0={-3.6}/>{[-3.0,-1.1,0.8].map((x,k)=><Fan key={k} p={[x,4.0,-2.1]} f={f} sp={0.3} r={0.55}/>)}{[0,1,2,3,4].map(k=><group key={k} position={[-3.6+k*1.25,1.3,-0.6]}><Glow r={1.0} color={cool>0.6?'#6fb4ff':'#ff5a3a'} o={0.5*(cool>0.6?(cool-0.6)*1.2:Math.max(0,1-cool*1.6))}/></group>)}<Person p={[3.9,0,1.4]} s={1.2} {...HAYATO} rot={-0.7}/></Canvas3>
        <Tag at={hp} size={34} color="#04122b" bg="#ffd23a" border="#ffd23a">ハヤト</Tag>
        <AbsoluteFill style={{opacity:1-B}}><Chip left={1200} top={130} size={54} color={cool>0.6?'#9fe4ff':'#ff8a6a'}>機械の温度 {temp}℃</Chip><Chip f={f-10} left={1200} top={245} size={44} color="#fff">仕事：機械を冷やすだけ</Chip></AbsoluteFill>
        <AbsoluteFill style={{opacity:B}}>{[0,1,2,3,4].map(k=>{const q=proj(cam,look,40,[-3.6+k*1.25,1.4,-0.7]);return <div key={k} style={{position:'absolute',left:q[0],top:q[1],transform:'translate(-50%,-50%)',fontFamily:SERIF,fontWeight:900,fontSize:130,color:'#ffd84a',textShadow:'0 0 20px #000,0 0 30px rgba(255,216,74,.6)'}}>？</div>;})}<Chip left={1200} top={130} size={44} color="#ffd84a">中で何が動いているか</Chip><Chip left={1200} top={235} size={52} color="#ffd84a">知らされていない</Chip></AbsoluteFill></>;}
    case 11: {const A=f<T*0.33;const C=ease(f,T*0.74,T*0.8);
      if(A){const cam=[0.5,2.3,10.5],look=[0,1.6,0];const bp=proj(cam,look,40,[0,3.6,0]);return <><Canvas3 cam={cam} look={look}><Floor c="#070d20"/><Building p={[0,0,0]} w={7} h={3.0} d={3}/><Box p={[0,3.45,1.55]} s={[3.4,0.7,0.08]} c="#0c1224" ec="#9fe4ff" e={0.9}/></Canvas3><Tag at={[bp[0],bp[1]+58]} size={46} color="#04122b" bg="#bfeaff" border="#bfeaff">NORTH LAB ノースラボ</Tag><Chip f={f-10} left={620} top={140} size={46}>この建物を借りている：AIの会社</Chip></>;}
      const cam=[0,2.0,8.6],look=[0,1.6,0];const g=ease(f,T*0.36,T*0.6,0.15,1.2);const pp=proj(cam,look,40,[0,0.55,-1.2]);const prog=ease(f,T*0.38,T*0.74,0.55,0.97);
      return <><Canvas3 cam={cam} look={look}><Floor/><Wall z={-3.2}/><Racks n={3} x0={-4.6} on={0.7}/><Racks n={3} x0={2.1} on={0.7}/><PolyX f={f} p={[0,1.8,-1.4]} s={0.95} glow={g}/><pointLight position={[0,1.8,0.5]} intensity={16*g} color="#9fe4ff"/></Canvas3>
        <div style={{position:'absolute',left:660,top:130,width:600,opacity:1-C}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:38,color:'#fff',letterSpacing:3,textAlign:'center'}}>新しいAIを訓練中</div><div style={{marginTop:12,height:26,borderRadius:13,background:'rgba(255,255,255,.18)',overflow:'hidden'}}><div style={{width:`${prog*100}%`,height:'100%',background:'#9fe4ff'}}/></div></div>
        <div style={{position:'absolute',left:pp[0],top:pp[1],transform:`translate(-50%,0) scale(${lerp(0.7,1,C)})`,opacity:C,fontFamily:SANS,fontWeight:900,fontSize:84,color:'#04122b',background:'#bfeaff',padding:'8px 44px',borderRadius:16,letterSpacing:8,boxShadow:'0 0 50px rgba(159,228,255,.7)'}}>アカツキ</div>
        <Chip f={f-T*0.76} left={760} top={140} size={44} color="#fff">名前は</Chip></>;}
    case 12: {const n=8;const all=ease(f,T*0.72,T*0.8);return <><AbsoluteFill>{Array.from({length:n},(_,k)=>{const lf=f-24-k*(T*0.55)/n;const v=Math.round(ease(lf,0,16,62+k*4,100));const done=v>=100;const x=420+(k%4)*285,y=250+Math.floor(k/4)*215;return <div key={k} style={{position:'absolute',left:x,top:y,width:250,height:185,borderRadius:14,background:done?'#fff4c9':'#f7f1df',boxShadow:done?'0 0 44px rgba(255,216,74,.7)':'0 14px 40px rgba(0,0,0,.5)',opacity:ease(f,k*2,k*2+10),textAlign:'center'}}><div style={{fontFamily:SANS,fontWeight:800,fontSize:22,color:'#6a7391',marginTop:14,letterSpacing:3}}>テスト {k+1}</div><div style={{fontFamily:SANS,fontWeight:900,fontSize:88,color:done?'#d92c2c':'#1b2238',lineHeight:1.25,whiteSpace:'nowrap'}}>{v}<span style={{fontSize:28}}>点</span></div></div>;})}</AbsoluteFill>
        <Chip f={f-4} left={300} top={130} size={48} color="#fff">午前0時ちょうど</Chip><Chip f={f-10} left={730} top={130} size={48} color="#04122b" bg="#bfeaff">アカツキの成績</Chip>
        {all>0&&<Stamp f={f-T*0.72} left={1230} top={112} size={64}>全部 満点</Stamp>}</>;}
    case 13: {const cam=[0.4,2.2,6.4],look=[0,0.35,0];
      return <><Canvas3 cam={cam} look={look}><Floor c="#16224a"/><Wall c="#1c2a58"/><Win moon c="#0e1c44" p={[3.4,2.3,-2.95]}/><pointLight position={[0,3,2]} intensity={22} color="#cfe0ff" distance={12}/>{[-3,0,3].map((x,k)=><group key={k}><Desk p={[x,0,0]} lit={1.3}/><Chair p={[x,0,1.0]}/></group>)}</Canvas3>
        {[-3,0,3].map((x,k)=>{const q=proj(cam,look,40,[x,1.0,-0.2]);const c=proj(cam,look,40,[x,1.5,1.0]);return <div key={k}><div style={{position:'absolute',left:q[0],top:q[1],transform:'translate(-50%,-50%)',fontFamily:SANS,fontWeight:900,fontSize:38,color:'#d92c2c',background:'#fff4c9',padding:'0 12px',borderRadius:4}}>100点</div><Tag at={c} f={f-14-k*5} size={38} color="#cfe0ff">空席</Tag></div>;})}
        <Chip f={f-8} left={130} top={130} size={48} color="#fff">研究者：誰も見ていない</Chip><Chip f={f-T*0.5} left={1210} top={130} size={48} color="#ffd84a">みんな就寝中 Zzz</Chip></>;}
    case 14: case 15: {const cam=[0.6,2.3,9.4],look=[0.6,1.8,0];const fast=i===15?1:ease(f,T*0.42,T*0.6);const sp=0.24+0.2*fast;const fp=proj(cam,look,40,[-2.2,2.3,-2.0]);const gap=lerp(56,30,fast);
      const hx=3.6;const hp=proj(cam,look,40,[hx,1.3*1.75,1.0]);const yx=lerp(-5.2,4.6,p);const yp=proj(cam,look,40,[yx,1.2*1.75,2.2]);
      return <><Canvas3 cam={cam} look={look}><Floor/><Wall z={-2.2}/><Racks n={2} x0={-6.2}/><Fan p={[-2.2,2.3,-2.1]} f={f} sp={sp} r={1.25}/>{i===14?<Person p={[hx,0,1.0]} s={1.3} {...HAYATO} rot={-0.9}/>:<Person p={[yx,0,2.2]} s={1.2} shirt="#ff9a5a" pants="#7a4a2a" rot={Math.PI/2} bob={f*0.25}/>}</Canvas3>
        <AbsoluteFill><svg width={1920} height={1080}>{[0,1,2,3,4,5].map(k=>{const r=150+k*gap+((f*2)%gap);return <path key={k} d={`M ${fp[0]+r*0.82} ${fp[1]-r*0.57} A ${r} ${r} 0 0 1 ${fp[0]+r*0.82} ${fp[1]+r*0.57}`} fill="none" stroke={fast>0.5?'#ffd84a':'#9fe4ff'} strokeWidth={7} opacity={cl(1-(r-150)/(gap*6))*0.9}/>;})}</svg></AbsoluteFill>
        <Tag at={[fp[0],fp[1]-190]} size={34} color="#9fe4ff">冷却ファン</Tag>
        {i===14?<><Tag at={hp} size={34} color="#04122b" bg="#ffd23a" border="#ffd23a">ハヤト</Tag><div style={{position:'absolute',left:hp[0]+130,top:hp[1]-150,fontFamily:SERIF,fontWeight:900,fontSize:120,color:'#ffd84a',opacity:ease(f,T*0.62,T*0.7)}}>？</div>{fast>0.3?<Chip f={f-T*0.5} left={860} top={130} size={48} color="#ffd84a">ファンの音が 少し高くなった</Chip>:<Chip f={f-6} left={860} top={130} size={48} color="#fff">気づいたのは ひとつだけ</Chip>}</>
        :<><Tag at={yp} size={34} color="#2b1204" bg="#ffb07a" border="#ffb07a">あなた</Tag><Chip f={f-10} left={860} top={130} size={46} color="#fff">機械の音が、少し変わっただけ</Chip><Chip f={f-T*0.4} left={860} top={230} size={46} color="#cfe0ff">→ たぶん気にせず 通りすぎる</Chip></>}</>;}
    default: return <V i={i} dur={dur}/>;
  }
};
