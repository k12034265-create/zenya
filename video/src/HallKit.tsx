// HallKit：「AIに読ませない文章」の回で作った部品。目録で「読書室・大きな本棚・封・ラベル板」を探して無かった物だけ。
//  ReadingHall … 読書室の骨組み（床・絨毯・壁・アーチ窓・天井・梁・つりランプ）。窓の外は夜明けから夜まで glow で変わる。正面は +z 向き、奥の壁が z=-9。
//  GreatShelf  … 奥の壁いっぱいの大書棚「禁書の棚」9段。段ごとにラベル板・封（赤い帯と金の封蝋）・光（lit）。seal[i] 0〜1 で封が降りる。
//  Label3D     … 文字入りの平らな板（canvas）。球の上の台詞や札に使う。
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {RBox} from './SoftKit';
import {Bookshelf} from './RoomKit';

const labCache:Record<string,THREE.CanvasTexture>={};
export const labTex=(txt:string,fg:string,bg:string,font:string,w=1024,h=256,stroke?:string)=>{const k=[txt,fg,bg,font,w,h,stroke].join('|');if(labCache[k])return labCache[k];
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d')!;
  if(bg!=='none'){g.fillStyle=bg;const r=28;g.beginPath();g.moveTo(r,0);g.lineTo(w-r,0);g.quadraticCurveTo(w,0,w,r);g.lineTo(w,h-r);g.quadraticCurveTo(w,h,w-r,h);g.lineTo(r,h);g.quadraticCurveTo(0,h,0,h-r);g.lineTo(0,r);g.quadraticCurveTo(0,0,r,0);g.fill();}
  g.textAlign='center';g.textBaseline='middle';g.font=font;if(stroke){g.lineWidth=18;g.strokeStyle=stroke;g.lineJoin='round';g.strokeText(txt,w/2,h/2+4);}g.fillStyle=fg;g.fillText(txt,w/2,h/2+4);
  const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;return labCache[k]=t;};
export const Label3D:React.FC<{at:number[],w:number,txt:string,fg?:string,bg?:string,font?:string,aspect?:number,rotY?:number,o?:number,stroke?:string,glow?:number}>=({at,w,txt,fg='#fff',bg='none',font='900 150px "Noto Sans JP",sans-serif',aspect=0.25,rotY=0,o=1,stroke,glow=0})=>{
  const tex=useMemo(()=>labTex(txt,fg,bg,font,1024,Math.round(1024*aspect),stroke),[txt,fg,bg,font,aspect,stroke]);
  return <mesh position={at as any} rotation={[0,rotY,0]} userData={{float:true,lintSkip:true}}><planeGeometry args={[w,w*aspect]}/>
    <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} depthWrite={false}/></mesh>;};

export const SHELF_N=['安全研究で作った毒','AI同士の投稿','AI宗教・ゆがんだAI像','ずれたAIの記録','仕込まれた毒','AIへの攻撃文','使う人を裏切る道具','AIへのアジ文','安全テストの教材'];
const WOOD='#7a5230',WOOD2='#5a3b22';
export const GreatShelf:React.FC<{at?:number[],w?:number,rowH?:number,lit?:number[],seal?:number[],labels?:number}>=({at=[0,0,-8.6],w=5.6,rowH=0.56,lit=[],seal=[],labels=1})=>{
  const DX=1.0,LX=-w/2-1.45+DX;   // 本棚は右へ1m寄せ、左にラベルを並べる（組み全体がほぼ中央＝左右どちらも見切れない）
  const H=rowH*9+0.3;
  return <group position={at as any}>
    <RBox w={w+0.5} h={H+0.2} d={0.5} r={0.04} at={[DX,0,0]} color={WOOD2} shadow={false} sink/>
    {SHELF_N.map((s,i)=>{const y=0.15+(8-i)*rowH;const L=lit[i]||0,Z=seal[i]||0;
      return <group key={i}>
        <Bookshelf at={[DX,y,0.28]} rotY={0} w={w} h={rowH} n={1} seed={i+3} fill={0.93}/>
        {/* 光：段の前縁 */}
        {L>0&&<mesh position={[0,y+rowH-0.02,0.5]} userData={{float:true,lintSkip:true}}><boxGeometry args={[w,0.05,0.04]}/><meshBasicMaterial color="#ffd15a" transparent opacity={L} toneMapped={false}/></mesh>}
        {L>0&&<pointLight position={[DX,y+rowH*0.6,1.1]} color="#ffcf70" intensity={2.2*L} distance={2.4} decay={1.6}/>}
        {/* 封：赤い帯が右から左へ降りる＋金の封蝋 */}
        {Z>0&&<group>
          <mesh position={[DX+w/2-(w*Z)/2,y+rowH*0.5,0.6]} userData={{float:true,lintSkip:true}}><boxGeometry args={[w*Z,rowH*0.34,0.03]}/><meshStandardMaterial color="#c43a30" roughness={0.6} emissive="#5a0e0a" emissiveIntensity={0.6}/></mesh>
          {Z>0.98&&<mesh position={[DX,y+rowH*0.5,0.64]} rotation={[Math.PI/2,0,0]} userData={{float:true,lintSkip:true}}><cylinderGeometry args={[0.2,0.2,0.04,28]}/><meshStandardMaterial color="#e0b447" metalness={0.5} roughness={0.35} emissive="#7a5a12" emissiveIntensity={0.5}/></mesh>}
        </group>}
        {labels>0&&<Label3D at={[LX,y+rowH*0.5,0.56]} w={2.3} txt={`${i+1} ${s}`} fg="#2b1d10" bg="#f4e3c0" font='900 92px "Noto Sans JP",sans-serif' aspect={0.2} o={labels}/>}
      </group>;})}
    <Label3D at={[DX-1.0,H+0.38,0.3]} w={3.4} txt="禁書の棚" fg="#f4e3c0" font='900 190px "Noto Sans JP",sans-serif' aspect={0.28} stroke="#2b1d10"/>
  </group>;};

// 読書室。time は窓の外の明るさ（0夜明け前〜1昼）と色
export const ReadingHall:React.FC<{glow?:number,win?:string,lamp?:number}>=({glow=0.7,win='#9fc8ee',lamp=1})=>{
  const W=12,D=12,H=6.4;
  const arches=[-3.6,-1.2,1.2,3.6];
  return <group>
    {/* 床と絨毯 */}
    <RBox w={W} h={0.1} d={D} r={0.02} at={[0,-0.1,-3]} color="#a97a4c" shadow={false} sink/>
    <RBox w={2.6} h={0.03} d={D-1} r={0.01} at={[0,0,-3]} color="#7a2e3a" shadow={false} sink/>
    <RBox w={2.0} h={0.035} d={D-1.2} r={0.01} at={[0,0.002,-3]} color="#9a4350" shadow={false} sink/>
    {/* 壁（奥は書棚、左右に窓、手前は開けておく） */}
    <RBox w={W} h={H} d={0.3} r={0.02} at={[0,0,-9.2]} color="#ddd0b8" shadow={false} sink/>
    {[-1,1].map(q=><group key={q}>
      <RBox w={0.3} h={H} d={D} r={0.02} at={[q*(W/2),0,-3]} color="#e3d7c0" shadow={false} sink/>
      {[-7.2,-4.8,-2.4,0,2.4].map((z,i)=><group key={i}>
        <RBox w={0.5} h={H} d={0.42} r={0.02} at={[q*(W/2-0.2),0,z]} color="#cbbd9f" shadow={false} sink/>
        <mesh position={[q*(W/2-0.16),2.6,z+1.2]} rotation={[0,-q*Math.PI/2,0]} userData={{float:true,lintSkip:true}}><planeGeometry args={[1.5,3.2]}/><meshBasicMaterial color={win} transparent opacity={0.35+0.65*glow} toneMapped={false}/></mesh>
        <mesh position={[q*(W/2-0.12),4.35,z+1.2]} rotation={[0,-q*Math.PI/2,0]} userData={{float:true,lintSkip:true}}><circleGeometry args={[0.75,28,0,Math.PI]}/><meshBasicMaterial color={win} transparent opacity={0.35+0.65*glow} toneMapped={false}/></mesh>
      </group>)}
    </group>)}
    {/* 天井と梁 */}
    <RBox w={W} h={0.3} d={D} r={0.02} at={[0,H,-3]} color="#6b4a2f" shadow={false} sink/>
    {[-6,-3,0,3].map((z,i)=><RBox key={i} w={W} h={0.3} d={0.4} r={0.02} at={[0,H-0.3,z]} color="#59391f" shadow={false} sink/>)}
    {/* つりランプ */}
    {[[-4.5,-6.4],[4.5,-6.4],[-4.5,-3.0],[4.5,-3.0],[-4.5,0.4],[4.5,0.4]].map(([x,z],i)=><group key={i}>
      <mesh position={[x,H-1.2,z]} userData={{float:true,lintSkip:true}}><cylinderGeometry args={[0.02,0.02,1.8,6]}/><meshStandardMaterial color="#3a2a1a"/></mesh>
      <mesh position={[x,H-2.15,z]} userData={{float:true,lintSkip:true}}><sphereGeometry args={[0.26,16,12]}/><meshBasicMaterial color="#ffe3a0" toneMapped={false}/></mesh>
      <pointLight position={[x,H-2.3,z]} color="#ffd9a0" intensity={4.2*lamp} distance={7.5} decay={1.4}/>
    </group>)}
    {/* 窓からの光 */}
    <pointLight position={[-5.2,3.2,-3]} color={win} intensity={3.6*glow} distance={9} decay={1.5}/>
    <pointLight position={[5.2,3.2,-3]} color={win} intensity={3.6*glow} distance={9} decay={1.5}/>
  </group>;};
