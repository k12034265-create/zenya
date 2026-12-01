// 6本目 シネマ版（シミュレーション入り）：OP〜10位〜9位〜8位〜7位
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,OffthreadVideo} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Grain,glowTex,Glow} from './LS';
import {FLAG} from './LSF';

const FPS=30;const GAP=14;const LEAD=2.6;
const MONO='"DejaVu Sans Mono","Menlo",monospace';const SERIF='"Noto Serif CJK JP",serif';const SANS='"Noto Sans CJK JP",sans-serif';
const GOLD='#d9b46a';const RED='#e2554a';
export const T=[
'2026年。アメリカで、AIを理由に削られた仕事は、たった5か月で、8万7千人分。',
'去年1年分を、もう超えました。',
'これは予言ではありません。もう、起きていることです。',
'今日は、AIに消されていく仕事を、10位から順に発表します。',
'最後まで見ると、あなたの仕事が何位なのか、分かるかもしれません。',
'AIに消される仕事ランキング。',
'第10位。コールセンター。',
'アメリカのセールスフォースは、客対応の担当者を、9000人から5000人に減らしました。',
'社長はこう言いました。「人の頭数が、そんなに要らなくなった」。',
'いまでは、客との会話の半分を、AIがこなしています。',
'一方、スウェーデンのクラーナは、AIが700人分の客対応をこなしていると発表しました。',
'ところが、その1年あまり後。社長は、こう認めます。「質が下がった」。',
'そして、人間をまた雇い始めました。',
'減らした会社と、戻した会社。第10位は、まだ「消えかけ」です。',
'第9位。翻訳・通訳。',
'マイクロソフトの研究チームは、20万件のAIとの会話を調べ、AIが一番役に立っている仕事を並べました。',
'1位は、通訳と翻訳でした。',
'2位は歴史家。ほかにも、作家、客対応、ラジオのDJまで、事務所でする「言葉の仕事」が上位を占めました。',
'ただ、研究者本人は、こう付け加えています。「この表は、AIに奪われる仕事の一覧ではない」。',
'でも、実際に消え始めた例もあります。語学アプリのデュオリンゴです。',
'2024年の初め、デュオリンゴは、外部に頼んでいた人たちのおよそ1割との契約を切りました。AIで教材を作れるようになったからです。',
'最初の100コースを作るのに12年かかった。それがAIを使うと、1年でおよそ150コース。',
'社長は、AIに任せられる仕事には、外部の人を少しずつ使わなくしていく、と宣言しました。',
'ネットの仕事紹介サイトでも、翻訳や文章の依頼は、ChatGPTが出たあと、本来の伸びと比べて2割から5割も減ったという研究があります。',
'AIが役に立つ仕事と、AIに消される仕事は、同じではありません。',
'でも、役に立ちすぎると、人を雇う理由は、少しずつ減っていきます。第9位、消える度は4つ。',
'第8位。人事の事務。',
'IBMは、社員からの問い合わせに答えるAIを作り、およそ200人分の人事の仕事を置き換えました。',
'休みの申請や、給料の質問。決まった手続きの94%は、もうAIが処理しています。',
'ところが社長は、こう言います。「会社全体の社員数は、むしろ増えた」。',
'浮いたお金で、プログラマーや営業など、人と向き合う仕事を増やしたからです。',
'消えたのは「人事の人」ではなく、「人事の繰り返し作業」でした。第8位、消える度は3つ。',
'第7位。銀行の事務。',
'ここから、日本の話です。',
'みずほフィナンシャルグループは、10年かけて、事務の仕事およそ5千人分をAIに任せる計画を発表しました。',
'ところが、発表文には、こう書かれていました。「人員削減ではない」。',
'日本の会社は、クビにしない。代わりに、別の部署へ移します。事務から、営業や、お客さんの相談の仕事へ。',
'人手不足の日本では、AIは「人を減らす道具」ではなく、「足りない人を埋める道具」になりやすいのです。',
'ただし、その異動を、あなたが望むかどうかは別の話です。第7位、消える度は3つ。',
];
const DUR=[8.345,3.12,4.374,5.059,5.651,2.818,2.517,6.708,5.291,4.722,7.044,6.568,3.585,5.802,3.167,8.728,3.167,9.506,7.729,5.686,10.551,7.904,7.857,11.143,5.941,8.089,2.818,8.02,7.88,5.628,5.953,7.567,2.609,2.83,8.159,5.872,9.088,7.509,7.509];
// 順位見出しの前は少し間をあける
const PRE:{[k:number]:number}={7:0.5,15:0.9,27:0.9,33:0.9};
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const MX_DUR_=0;export const CF_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+3.2)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const at=(i:number,sub:string)=>{const t=T[i-1];const k=t.indexOf(sub);return st(i)+DUR[i-1]*(k<0?0:k/t.length);};
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);
const ramp=(s:number,pts:[number,number][])=>{if(s<=pts[0][0])return pts[0][1];for(let i=0;i<pts.length-1;i++){const [a,va]=pts[i],[b,vb]=pts[i+1];if(s<b)return va+(vb-va)*ease((s-a)/(b-a));}return pts[pts.length-1][1];};

// ================= OP：オフィスの床 =================
const YOU=V(0,0,-70);const CORE0=V(0,6.5,-30);
const DESKS:THREE.Vector3[]=[];{for(let j=0;j<32;j++)for(let i=0;i<10;i++)for(const sd of [-1,1])DESKS.push(V(sd*(1.6+2*i),0,4-j*2.2));}
const ND=DESKS.length;
const DR=DESKS.map((d,k)=>rnd(k*3.7+1)*0.92+0.04*(Math.abs(d.x)/20));
const AI_IN=at(1,'たった');
const share0=(s:number)=>s<AI_IN?0:0.42*ease((s-AI_IN)/(en(1)-AI_IN))+0.2*ease((s-st(2))/(en(2)-st(2)+0.3))+0.13*ease((s-st(3))/(en(3)-st(3)));
const ON0=st(1)+0.2;
const deskOn0=(k:number,s:number)=>{const d=DESKS[k];const tOn=ON0+(70+d.z)/74*1.1+rnd(k)*0.25;if(s<tOn)return 0;const f=share0(s);const r=DR[k];if(r<f-0.03)return 0;if(r<f)return 0.35+0.65*(Math.sin(s*40+k)>0?1:0);return 1;};
const LAMP_Z=(r:number)=>r===1?YOU.z:-30-(10-r)*4.5;
const lampOn=(r:number,s:number)=>r===1?cl((s-at(5,'あなた'))/0.3):cl((s-(st(4)+0.7+(10-r)*0.42))/0.25);

// ================= 各順位の現場（ステーション） =================
type Desk={p:THREE.Vector3,g:number}; // g: グループ（ステーション内の区分）
type Station={id:number,C:THREE.Vector3,F:THREE.Vector3,core:THREE.Vector3,src:THREE.Vector3,desks:Desk[],i:number,j:number,
  on:(k:number,s:number)=>number,share:(s:number,g:number)=>number,red?:(s:number)=>number,speedAI?:(s:number)=>number,hud:(s:number)=>{label:string,rows:[string,string,string][]}};
const grid=(cx:number,cz:number,nx:number,nz:number,dx:number,dz:number,g=0):Desk[]=>{const a:Desk[]=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)a.push({p:V(cx+(i-(nx-1)/2)*dx,0,cz-j*dz),g});return a;};
const perm=(n:number,seed:number)=>{const a=Array.from({length:n},(_,i)=>i);a.sort((x,y)=>rnd(x*seed+1.3)-rnd(y*seed+1.3));const r:number[]=[];a.forEach((v,i)=>r[v]=i);return r;};

// 10位 コールセンター
const D10=grid(0,-110,6,3,2.0,2.4);const R10=perm(D10.length,7.1);
const tA=(r:number)=>at(8,'9000')+r*((at(8,'5000')+0.4-at(8,'9000'))/8);
const S10:Station={id:10,C:V(0,0,-110),F:V(0,0,-112),core:V(-10,4.5,-116),src:V(0,1.0,-102),desks:D10,i:7,j:14,
  on:(k,s)=>{const r=R10[k];if(r<8&&s>tA(r))return 0;if(r>=8&&r<14){const tB=st(11)+0.6+(r-8)*0.55,tC=st(13)+0.2+(r-8)*0.35;if(s>tB&&!(s>tC))return 0;}return 1;},
  share:(s)=>ramp(s,[[st(10)-0.2,0],[st(10)+1.4,0.5],[st(11)+0.4,0.5],[en(11),0.85],[st(13),0.85],[st(13)+2.2,0.55]]),
  red:(s)=>0.45*fo(s,at(12,'「'),en(13)+0.4,0.6,0.8),
  hud:(s)=>{const n=D10.filter((_,k)=>S10.on(k,s)>0).length;return {label:'コールセンター（イメージ）',rows:[['AIが受けた電話',`${Math.round(S10.share(s,0)*100)}%`,'#cfe2ff'],['人の席',`${n} / ${D10.length}`,'#f2f2f2']]};}};

// 9位 翻訳・通訳
const D9=grid(0,-160,10,2,1.9,2.6);const R9=perm(D9.length,3.3);
const S9:Station={id:9,C:V(0,0,-160),F:V(0,0,-161.5),core:V(-11,4.5,-166),src:V(0,1.0,-153),desks:D9,i:15,j:26,
  on:(k,s)=>{const r=R9[k];if(r<2&&s>at(21,'1割')+r*0.3)return 0;if(r>=2&&r<10&&s>at(24,'2割')-0.5+(r-2)*0.35)return 0;if(r>=10&&r<14&&s>at(26,'4つ')-1.2+(r-10)*0.25)return 0;return 1;},
  share:(s)=>ramp(s,[[st(16),0],[en(16),0.2],[en(19),0.3],[st(22),0.35],[en(22),0.6],[en(24),0.75]]),
  speedAI:(s)=>s>at(22,'それが')?3.2:1,
  hud:(s)=>{const n=D9.filter((_,k)=>S9.on(k,s)>0).length;return {label:'翻訳の仕事（イメージ）',rows:[['AIが訳した文書',`${Math.round(S9.share(s,0)*100)}%`,'#cfe2ff'],['翻訳者の席',`${n} / ${D9.length}`,'#f2f2f2']]};}};

// 8位 人事の事務（左：人事の窓口／右：新しく増える席）
const D8=[...grid(-5,-210,8,1,1.7,2.4,0),...grid(8,-209,7,2,1.7,2.4,1)];const R8=perm(8,5.7);
const S8:Station={id:8,C:V(1,0,-210),F:V(1.5,0,-211),core:V(-14,4.5,-215),src:V(-5,1.0,-203),desks:D8,i:27,j:32,
  on:(k,s)=>{const d=D8[k];if(d.g===0){const r=R8[k];if(r<6&&s>at(28,'およそ')+r*0.45)return 0;return 1;}const kk=k-8;return s>at(30,'むしろ')+kk*0.18?1:0;},
  share:(s,g)=>g===1?0:ramp(s,[[st(28),0],[en(28),0.6],[at(29,'94'),0.6],[at(29,'94')+1.2,0.94]]),
  hud:(s)=>{const n0=D8.filter((d,k)=>d.g===0&&S8.on(k,s)>0).length,n1=D8.filter((d,k)=>d.g===1&&S8.on(k,s)>0).length;return {label:'IBMの人事（イメージ）',rows:[['AIが処理した手続き',`${Math.round(S8.share(s,0)*100)}%`,'#cfe2ff'],['人事の席',`${n0} / 8`,'#f2f2f2'],['新しく増えた席',`${n1}`,'#ffc98a']]};}};

// 7位 銀行の事務（左：事務／右：窓口・相談）
const D7=[...grid(-5,-260,6,4,1.8,2.2,0),...grid(7,-259,5,2,1.9,2.6,1)];const R7=perm(24,9.1);
const frontOn=(kk:number,s:number)=>kk<4?1:(s>st(37)+1.2+(kk-4)*0.55?1:0);
const S7:Station={id:7,C:V(1,0,-262),F:V(1.5,0,-263),core:V(-14,4.5,-266),src:V(-5,1.0,-253),desks:D7,i:33,j:39,
  on:(k,s)=>{const d=D7[k];if(d.g===0){const r=R7[k];return r<17&&s>at(35,'事務')+r*0.4?0:1;}return frontOn(k-24,s);},
  share:(s,g)=>g===1?0:ramp(s,[[st(35),0],[en(35),0.7]]),
  hud:(s)=>{const n0=D7.filter((d,k)=>d.g===0&&S7.on(k,s)>0).length,n1=D7.filter((d,k)=>d.g===1&&S7.on(k,s)>0).length;return {label:'銀行（イメージ）',rows:[['AIに任せた事務',`${Math.round(S7.share(s,0)*100)}%`,'#cfe2ff'],['事務の席',`${n0} / 24`,'#f2f2f2'],['窓口・相談の席',`${n1} / 10`,'#ffc98a']]};}};
const STS=[S10,S9,S8,S7];

// ================= カメラ =================
type K=[number,THREE.Vector3,THREE.Vector3,number];
const KEYS:K[]=[
  [0,V(0,1.6,8),V(0,0.95,-70),20],
  [st(1),V(0,1.7,-4),V(0,0.95,-70),22],
  [st(1)+2.2,V(0,4.5,-2),V(0,0.6,-40),36],
  [en(1),V(-7,13,8),V(0,0,-36),42],
  [en(2)+0.2,V(7,10,-4),V(0,1,-42),42],
  [st(3)+1.2,V(2.6,1.5,-12),V(2.6,1.3,-50),36],
  [en(3),V(2.6,1.45,-22),V(2.0,1.4,-60),36],
  [st(4)+1.0,V(0,2.4,-22),V(0,1.2,-70),32],
  [en(4),V(0,2.3,-32),V(0,1.1,-70),32],
  [en(5),V(0,1.65,-61.5),V(0,0.95,-70),30],
  [st(6)+0.6,V(0,1.7,-62.5),V(0,10,-72),38],
  [en(6)+0.3,V(0,2.2,-63),V(0,10.5,-74),38],
];
const P=(F:THREE.Vector3,kind:number):[THREE.Vector3,THREE.Vector3,number]=>{
  switch(kind){
    case 0:return [F.clone().add(V(-10,8.5,14)),F.clone().add(V(0,2.6,-1)),40]; // 広く
    case 1:return [F.clone().add(V(8,4.6,9.5)),F.clone().add(V(0,2.2,-1)),38];  // 右から
    case 2:return [F.clone().add(V(-4.5,2.0,7.5)),F.clone().add(V(0,1.9,-2)),36]; // 低く
    default:return [F.clone().add(V(0,12,9)),F.clone().add(V(0,1.5,-3)),40]; // 上から
  }};
{const ORD=[0,1,2,3,1,0,2,3,1,2,0,1,3];
  for(const S of STS){
    // 見出しの行で移動して、広い画で到着
    const [wp,wl,wf]=P(S.F,0);KEYS.push([en(S.i)+0.2,wp,wl,wf]);
    let n=0;for(let i=S.i+1;i<=S.j;i++){const [p,l,f]=P(S.F,ORD[n%ORD.length]);n++;const t0=st(i)+1.1;KEYS.push([t0,p,l,f]);
      const p2=p.clone().add(V(0.8,-0.2,-1.2));KEYS.push([en(i)+0.35,p2,l.clone().add(V(0.3,0,-0.4)),f]);}
  }
  const last=KEYS[KEYS.length-1];KEYS.push([999,last[1].clone().add(V(0,3,4)),last[2],last[3]]);
  KEYS.sort((a,b)=>a[0]-b[0]);}
const pose=(s:number)=>{let i=0;while(i<KEYS.length-2&&s>=KEYS[i+1][0])i++;const [t0,p0,l0,f0]=KEYS[i],[t1,p1,l1,f1]=KEYS[i+1];const u=ease((s-t0)/(t1-t0));
  const w=V(Math.sin(s*0.7)*0.03,Math.sin(s*0.9+1)*0.025,0);
  return {pos:p0.clone().lerp(p1,u).add(w),look:l0.clone().lerp(l1,u),fov:f0+(f1-f0)*u};};

const Rig:React.FC<any>=({p})=>{const {camera}=useThree();camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= 3Dの部品 =================
const deskGeo=(list:THREE.Vector3[])=>{const dg:THREE.BufferGeometry[]=[];const cg:THREE.BufferGeometry[]=[];
  const add=(arr:THREE.BufferGeometry[],w:number,h:number,d:number,x:number,y:number,z:number)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);arr.push(g);};
  for(const p of list){add(dg,1.3,0.04,0.7,p.x,0.74,p.z);add(dg,0.55,0.34,0.03,p.x,1.1,p.z-0.25);add(dg,0.06,0.2,0.06,p.x,0.86,p.z-0.27);add(dg,0.04,0.72,0.6,p.x-0.6,0.37,p.z);add(dg,0.04,0.72,0.6,p.x+0.6,0.37,p.z);
    add(cg,0.46,0.06,0.46,p.x,0.46,p.z+0.62);add(cg,0.46,0.48,0.05,p.x,0.74,p.z+0.86);add(cg,0.05,0.42,0.05,p.x,0.22,p.z+0.62);}
  const pos:number[]=[];const idx:number[]=[];list.forEach((p,k)=>{const x=p.x,y=1.1,z=p.z-0.25+0.017;const b=k*4;pos.push(x-0.25,y-0.15,z,x+0.25,y-0.15,z,x+0.25,y+0.15,z,x-0.25,y+0.15,z);idx.push(b,b+1,b+2,b,b+2,b+3);});
  const scr=new THREE.BufferGeometry();scr.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));scr.setIndex(idx);scr.setAttribute('color',new THREE.Float32BufferAttribute(new Array(pos.length).fill(0),3));
  return {desk:mergeGeometries(dg),chair:mergeGeometries(cg),scr};};
const DeskSet:React.FC<{geo:any,n:number,on:(k:number)=>number,lit?:boolean}>=({geo,n,on,lit})=>{const col=geo.scr.getAttribute('color') as THREE.BufferAttribute;
  for(let k=0;k<n;k++){const v=on(k);const r=0.004+0.5*v,g=0.005+0.66*v,b=0.007+0.9*v;for(let q=0;q<4;q++)col.setXYZ(k*4+q,r,g,b);}col.needsUpdate=true;
  return <><mesh geometry={geo.desk}><meshStandardMaterial color={lit?"#2a303c":"#1b1f28"} roughness={0.6} metalness={0.25}/></mesh><mesh geometry={geo.chair}><meshStandardMaterial color={lit?"#20242d":"#14171e"} roughness={0.8}/></mesh><mesh geometry={geo.scr}><meshBasicMaterial vertexColors toneMapped={false}/></mesh></>;};

const PtsMat:React.FC<{tex:THREE.Texture,c:string,size:number,o:number}>=({tex,c,size,o})=><pointsMaterial map={tex} size={size} color={c} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation={false} fog={false}/>;
const usePts=(n:number)=>useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Array(n*3).fill(0),3));return g;},[n]);

const CoreMesh:React.FC<{p:THREE.Vector3,k:number,s:number,tex:THREE.Texture,sc?:number}>=({p,k,s,tex,sc=1.6})=>k<=0?null:<group position={p.toArray()} scale={sc*(0.4+0.6*k)} rotation={[s*0.25,s*0.4,0]}>
    <mesh><icosahedronGeometry args={[1.5,1]}/><meshBasicMaterial color="#7fb0ff" wireframe transparent opacity={0.45*k} fog={false} toneMapped={false}/></mesh>
    <mesh><sphereGeometry args={[0.7,32,16]}/><meshBasicMaterial color="#b8d4ff" transparent opacity={0.9*k} fog={false} toneMapped={false}/></mesh>
    <Glow tex={tex} p={[0,0,0]} s={5} c="#9cc4ff" o={0.18*k}/></group>;

// OPの床
const OPGEO_LIST=[...DESKS,YOU];
const OPFloor:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const geo=useMemo(()=>deskGeo(OPGEO_LIST),[]);
  const NP=2400;const warm=usePts(NP),cool=usePts(NP);const pw=warm.getAttribute('position') as THREE.BufferAttribute;const pc=cool.getAttribute('position') as THREE.BufferAttribute;
  const f=share0(s);const t0=ON0+0.8;
  for(let i=0;i<NP;i++){const k=Math.floor(rnd(i*1.31)*ND);const d=DESKS[k];const ph=rnd(i*2.17);const u=((s-t0)*0.32+ph)%1;let w=[0,-99,0],c=[0,-99,0];
    if(s>=t0&&DR[k]>=f){const p=V(0,0.9,d.z+1.2).lerp(V(d.x,1.0,d.z+0.1),u);p.y+=Math.sin(u*Math.PI)*0.5;w=[p.x,p.y,p.z];}
    else if(s>=AI_IN){c=[d.x*(1-u),1.0+(CORE0.y-1.0)*u*u,d.z+(CORE0.z-d.z)*u];}
    pw.setXYZ(i,w[0],w[1],w[2]);pc.setXYZ(i,c[0],c[1],c[2]);}
  pw.needsUpdate=true;pc.needsUpdate=true;const youOn=cl((s-0.3)/0.8);const amb=cl((s-ON0)/1.2);
  return <>
    <DeskSet geo={geo} n={OPGEO_LIST.length} on={k=>k===ND?youOn:deskOn0(k,s)}/>
    <points geometry={warm} frustumCulled={false}><PtsMat tex={tex} c="#ffc98a" size={7} o={0.85*cl((s-t0)/1.0)}/></points>
    <points geometry={cool} frustumCulled={false}><PtsMat tex={tex} c="#8fc1ff" size={9} o={0.95}/></points>
    <CoreMesh p={CORE0} k={ease((s-AI_IN+0.6)/1.6)} s={s} tex={tex}/>
    {Array.from({length:10},(_,i)=>{const r=10-i;const o=lampOn(r,s);if(o<=0)return null;const z=LAMP_Z(r);const c=r===1?'#ff6a5a':'#ffd7a0';
      return <group key={r} position={[0,0,z+(r===1?0.3:0)]}>
        <mesh position={[0,4.2,0]}><cylinderGeometry args={[0.32,0.32,0.06,24]}/><meshBasicMaterial color={c} transparent opacity={o}/></mesh>
        <mesh position={[0,2.1,0]}><coneGeometry args={[0.85,4.2,32,1,true]}/><meshBasicMaterial color={c} transparent opacity={0.035*o} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
        <mesh position={[0,0.012,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[1.3,40]}/><meshBasicMaterial map={tex} color={c} transparent opacity={0.45*o} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
        {r===1&&<pointLight position={[0,3,0.5]} intensity={2.2*o} distance={7} color="#ff7a66"/>}</group>;})}
    <pointLight position={[0,2.4,YOU.z+0.9]} intensity={1.4*youOn} distance={5} decay={2} color="#ffd9a8"/>
    <sprite position={[0,1.1,YOU.z-0.1]} scale={[2.2,2.2,2.2]}><spriteMaterial map={tex} color="#d6e4ff" transparent opacity={(0.25+0.55*(1-amb))*youOn} depthWrite={false} blending={THREE.AdditiveBlending} fog={false}/></sprite>
  </>;};

// ステーション（現場）
const NPS=900;
const StationView:React.FC<{S:Station,s:number,tex:THREE.Texture}>=({S,s,tex})=>{const geo=useMemo(()=>deskGeo(S.desks.map(d=>d.p)),[S]);
  const warm=usePts(NPS),cool=usePts(NPS),red=usePts(NPS),mov=usePts(16);
  const pw=warm.getAttribute('position') as THREE.BufferAttribute,pc=cool.getAttribute('position') as THREE.BufferAttribute,pr=red.getAttribute('position') as THREE.BufferAttribute,pm=mov.getAttribute('position') as THREE.BufferAttribute;
  const t0=st(S.i)-1.5;const sa=S.speedAI?S.speedAI(s):1;const rf=S.red?S.red(s):0;const n=S.desks.length;
  let coreK=0;for(let g=0;g<2;g++)coreK=Math.max(coreK,S.share(s,g)>0.001?1:0);const firstAI=(()=>{for(let x=st(S.i);x<en(S.j);x+=0.1){if(S.share(x,0)>0.001)return x;}return 1e9;})();
  const ck=ease((s-firstAI+0.4)/1.4);
  for(let i=0;i<NPS;i++){const k=Math.floor(rnd(i*1.71+S.id)*n);const d=S.desks[k];const ph=rnd(i*2.37+S.id);let w=[0,-99,0],c=[0,-99,0],r=[0,-99,0];
    const on=S.on(k,s)>0;const cap=rnd(i*5.3+S.id)<S.share(s,d.g)||(!on&&s>=firstAI);
    if(!cap&&on){const u=((s-t0)*0.3+ph)%1;const src=d.g===1&&S.id!==10&&S.id!==9?V(d.p.x,1.0,d.p.z+7):S.src;const p=src.clone().lerp(V(d.p.x,1.0,d.p.z+0.1),u);p.y+=Math.sin(u*Math.PI)*0.6;w=[p.x,p.y,p.z];}
    else if(cap&&s>=firstAI){const u=((s-t0)*0.3*sa+ph)%1;const bad=rnd(i*8.9+S.id)<rf;
      if(bad){// AIの答えが外れて、床にこぼれる
        const q=V(S.core.x+(rnd(i)-0.5)*4,S.core.y*(1-u)+0.05,S.core.z+3+rnd(i*3)*3);r=[q.x,q.y,q.z];}
      else{const src=V(d.p.x,1.0,d.p.z+0.4);c=[src.x+(S.core.x-src.x)*u,src.y+(S.core.y-src.y)*u*u,src.z+(S.core.z-src.z)*u];}}
    pw.setXYZ(i,w[0],w[1],w[2]);pc.setXYZ(i,c[0],c[1],c[2]);pr.setXYZ(i,r[0],r[1],r[2]);}
  // 7位：人が事務の席から窓口へ移る
  for(let m=0;m<16;m++){let q=[0,-99,0];if(S.id===7&&s>st(37)-0.2&&s<en(38)+0.5){const a=S.desks[R7.indexOf(m%24)].p;const b=S.desks[28+(m%6)].p;const u=ease((s-(st(37)+0.2+m*0.12))/2.4);q=[a.x+(b.x-a.x)*u,0.9+Math.sin(u*Math.PI)*0.8,a.z+(b.z-a.z)*u];}pm.setXYZ(m,q[0],q[1],q[2]);}
  pw.needsUpdate=true;pc.needsUpdate=true;pr.needsUpdate=true;pm.needsUpdate=true;
  const lt=fo(s,st(S.i)-2,en(S.j)+3,1.5,1.5);
  return <group>
    <DeskSet lit geo={geo} n={n} on={k=>{const v=S.on(k,s);const tOn=st(S.i)-1.2+rnd(k+S.id)*0.8;return s<tOn?0:v;}}/>
    <mesh position={[S.C.x,0.01,S.C.z-2]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[14,48]}/><meshBasicMaterial map={tex} color="#9fb3d8" transparent opacity={0.22*lt} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
    <pointLight position={[S.C.x,7,S.C.z+2]} intensity={7*lt} distance={30} decay={2} color="#c9d6f2"/><pointLight position={[S.C.x-8,5,S.C.z+8]} intensity={3*lt} distance={24} decay={2} color="#9fb3e8"/>
    <points geometry={warm} frustumCulled={false}><PtsMat tex={tex} c="#ffc98a" size={8} o={0.9}/></points>
    <points geometry={cool} frustumCulled={false}><PtsMat tex={tex} c="#8fc1ff" size={10} o={0.95}/></points>
    <points geometry={red} frustumCulled={false}><PtsMat tex={tex} c="#ff6a5a" size={11} o={0.95}/></points>
    <points geometry={mov} frustumCulled={false}><PtsMat tex={tex} c="#ffe0b0" size={22} o={1}/></points>
    <CoreMesh p={S.core} k={ck} s={s} tex={tex} sc={0.95}/>
  </group>;};

const Dust:React.FC<{c:THREE.Vector3,s:number}>=({c,s})=>{const g=useMemo(()=>{const a:number[]=[];for(let i=0;i<1400;i++)a.push((rnd(i)-0.5)*14,(rnd(i*3)-0.5)*8,(rnd(i*7)-0.5)*14);const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return b;},[]);
  return <points geometry={g} position={[c.x,c.y+Math.sin(s*0.3)*0.1,c.z]}><pointsMaterial size={0.022} color="#aab8d8" transparent opacity={0.4} depthWrite={false}/></points>;};

const World:React.FC<{s:number}>=({s})=>{const tex=useMemo(glowTex,[]);const p=pose(s);const amb=cl((s-ON0)/1.2);
  return <>
    <Rig p={p}/>
    <fogExp2 attach="fog" args={['#05070c',0.03]}/>
    <ambientLight intensity={0.08*amb}/><hemisphereLight args={['#2f3d64','#05070c',0.4*amb]}/>
    <directionalLight position={[-10,18,8]} intensity={0.28*amb} color="#6c84c0"/>
    <mesh position={[0,0,-150]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[120,360]}/><meshStandardMaterial color="#0a0c11" metalness={0.5} roughness={0.38}/></mesh>
    {s<en(7)+1.5&&<OPFloor s={s} tex={tex}/>}
    {STS.map(S=>Math.abs(p.pos.z-S.C.z)<45?<StationView key={S.id} S={S} s={s} tex={tex}/>:null)}
    <Dust c={p.pos} s={s}/>
  </>;};

const proj=(s:number,q:THREE.Vector3,W:number,H:number)=>{const p=pose(s);const cam=new THREE.PerspectiveCamera(p.fov,W/H,0.05,400);cam.position.copy(p.pos);cam.lookAt(p.look);cam.updateMatrixWorld();const v=q.clone().project(cam);return {x:(v.x+1)/2*W,y:(1-v.y)/2*H,vis:v.z<1};};

const Flag:React.FC<{s:number,a:number,b:number,code:string,name:string,what:string}>=({s,a,b,code,name,what})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:70,top:64,display:'flex',alignItems:'center',gap:18,opacity:o}}><svg width={84} height={56} viewBox="0 0 90 60" style={{boxShadow:'0 2px 14px rgba(0,0,0,.7)'}}>{FLAG[code]}</svg><div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:44,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>{name}</div><div style={{fontFamily:SANS,fontSize:22,color:'#aab2c2',letterSpacing:2,marginTop:8}}>{what}</div></div></div>;};

const Head:React.FC<{t?:string}>=({t})=>t?<div style={{fontFamily:SANS,fontWeight:500,fontSize:32,color:'#d8dce6',letterSpacing:2,marginBottom:12,textShadow:'0 2px 10px rgba(0,0,0,.9)'}}>{t}</div>:null;
const Src:React.FC<{t?:string}>=({t})=>t?<div style={{fontFamily:SANS,fontSize:22,color:'#9aa3b5',letterSpacing:2,marginTop:14,textShadow:'0 2px 8px rgba(0,0,0,.9)'}}>出典：{t}</div>:null;
const Num:React.FC<any>=({s,a,b,x=960,y=330,size=150,color='#f2f2f2',children,head,sub})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:x,top:y,transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t={head}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:size,color,letterSpacing:2,textShadow:'0 2px 22px rgba(0,0,0,.8)',lineHeight:1.1}}>{children}</div><Src t={sub}/></div>;};
const Quote:React.FC<any>=({s,a,b,who,children,src,size=110,en})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'31%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',marginBottom:14}}>{who}</div>{en&&<div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:40,color:'#aab2c2',marginBottom:10}}>“{en}”</div>}<div style={{fontFamily:SERIF,fontWeight:700,fontSize:size,color:'#f2f2f2',textShadow:'0 2px 22px rgba(0,0,0,.8)'}}>{children}</div><Src t={src}/></div>;};

// カウンター・比較バー（冒頭）
const Counter:React.FC<{s:number}>=({s})=>{const a=at(1,'たった')-0.3,b=en(1)+0.25;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a)/2.2);const v=Math.round(87714*k);
  return <Num s={s} a={a} b={b} y={430} size={170} head="AIを理由にした人員削減（アメリカ）" sub="Challenger, Gray & Christmas（2026年1〜5月）">{v.toLocaleString()}<span style={{fontSize:70}}> 人</span></Num>;};
const Bars:React.FC<{s:number}>=({s})=>{const a=st(2)-0.1,b=en(2)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a)/1.4);const W=900;
  const row=(lab:string,v:number,c:string,y:number)=><div style={{position:'absolute',left:0,top:y,width:1300}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',marginBottom:10}}>{lab}</div><div style={{display:'flex',alignItems:'center',gap:20}}><div style={{width:W*v/87714*k,height:34,background:c}}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:44,color:'#f2f2f2'}}>{Math.round(v*k).toLocaleString()}人</div></div></div>;
  return <div style={{position:'absolute',left:430,top:300,opacity:o,transform:'scale(1.25)',transformOrigin:'left top'}}><div style={{fontFamily:SANS,fontWeight:500,fontSize:32,color:'#e6e8ee',marginBottom:30}}>AIを理由にした人員削減（アメリカ）</div>{row('2025年（1年間）',54836,'#6d7484',80)}{row('2026年（1〜5月だけ）',87714,RED,200)}<div style={{position:'absolute',top:330,fontFamily:SANS,fontSize:20,color:'#8a93a6'}}>出典：Challenger, Gray & Christmas</div></div>;};

// ランキング表
const Board:React.FC<{s:number}>=({s})=>{const a=st(4)-0.1,b=en(5)+0.3;const o=fo(s,a,b,0.6,0.5);if(o<=0)return null;
  return <AbsoluteFill style={{opacity:o,background:'radial-gradient(ellipse at 50% 40%,#141a26 0%,#05070c 70%)'}}><div style={{position:'absolute',left:500,top:110,width:920}}>
    {Array.from({length:10},(_,i)=>{const rank=10-i;const ap=st(4)+0.25*i;const ro=cl((s-ap)/0.4);const isOne=rank===1;const g0=at(5,'あなた');const glow=isOne&&s>g0?0.5+0.5*Math.sin((s-g0)*5):0;
      return <div key={i} style={{display:'flex',alignItems:'center',gap:28,height:76,borderBottom:'1px solid #232a38',opacity:ro,transform:`translateX(${(1-ro)*-24}px)`}}><div style={{width:120,textAlign:'right',fontFamily:SERIF,fontWeight:700,fontSize:52,color:isOne?RED:GOLD}}>{rank}<span style={{fontSize:26}}>位</span></div><div style={{flex:1,height:40,background:isOne?`rgba(226,85,74,${0.25+0.35*glow})`:'#1b2130'}}/><div style={{width:220,whiteSpace:'nowrap',fontFamily:SANS,fontSize:26,color:'#e9b0a8'}}>{isOne&&s>g0?'あなたの仕事？':''}</div></div>;})}
  </div></AbsoluteFill>;};
const Title:React.FC<{s:number}>=({s})=>{const a=st(6)-0.2,b=en(6)+0.4;const o=fo(s,a,b,0.5,0.4);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <AbsoluteFill style={{opacity:o,background:'#05070c',alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center'}}><div style={{fontFamily:MONO,fontSize:22,color:'#8a93a6',letterSpacing:10,marginBottom:26}}>RANKING 2026</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:96,color:'#f2f2f2',letterSpacing:8}}>AIに<span style={{color:RED}}>消される</span>仕事</div><div style={{height:2,width:640*k,background:GOLD,margin:'26px auto'}}/><div style={{fontFamily:SERIF,fontWeight:600,fontSize:58,color:GOLD,letterSpacing:20}}>ランキング</div><div style={{fontFamily:SANS,fontSize:22,color:'#8a93a6',marginTop:24,letterSpacing:3}}>すべて実例と数字つき</div></div></AbsoluteFill>;};

// 順位セクション：大見出し→右上バッジ（消える度つき）
type Sec={rank:number,name:string,i:number,j:number,dots:(s:number)=>number};
const SECS:Sec[]=[
  {rank:10,name:'コールセンター',i:7,j:14,dots:s=>s<at(14,'第10位')?4:2},
  {rank:9,name:'翻訳・通訳',i:15,j:26,dots:s=>s<at(26,'消える度')?0:4},
  {rank:8,name:'人事の事務',i:27,j:32,dots:s=>s<at(32,'消える度')?0:3},
  {rank:7,name:'銀行の事務',i:33,j:39,dots:s=>s<at(39,'消える度')?0:3},
];
const Dots:React.FC<{n:number,size:number}>=({n,size})=><>{Array.from({length:5},(_,i)=><div key={i} style={{width:size,height:size,borderRadius:size/2,background:i<n?RED:'#2a3040',border:'2px solid #3a4050'}}/>)}</>;
const RankHead:React.FC<{s:number,c:Sec}>=({s,c})=>{const a=st(c.i)-0.3,b=en(c.j)+0.6;if(s<a||s>b)return null;const big=s<en(c.i)+0.3;const k=ease((s-a)/0.8);const o=fo(s,a,b,0.4,0.6);
  if(big) return <AbsoluteFill style={{background:`rgba(5,7,12,${0.55*o})`}}><div style={{position:'absolute',left:'50%',top:'44%',transform:`translate(-50%,-50%) scale(${1.15-0.15*k})`,opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><div style={{fontFamily:SANS,fontSize:34,color:'#aab2c2',letterSpacing:14,marginBottom:6}}>第</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:300,color:GOLD,lineHeight:1,textShadow:'0 4px 40px rgba(0,0,0,.8)'}}>{c.rank}<span style={{fontSize:110}}>位</span></div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:92,color:'#f2f2f2',letterSpacing:10,marginTop:10,textShadow:'0 2px 24px rgba(0,0,0,.9)'}}>{c.name}</div></div></AbsoluteFill>;
  const mo=cl((s-en(c.i)-0.3)/0.5);const n=c.dots(s);
  return <div style={{position:'absolute',right:70,top:60,textAlign:'right',opacity:o*mo,whiteSpace:'nowrap'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:64,color:GOLD,lineHeight:1}}>{c.rank}<span style={{fontSize:30}}>位</span> <span style={{fontSize:40,color:'#f2f2f2'}}>{c.name}</span></div><div style={{display:'flex',justifyContent:'flex-end',alignItems:'center',gap:10,marginTop:14}}><span style={{fontFamily:SANS,fontSize:22,color:'#aab2c2',marginRight:6}}>消える度</span>{n>0?<Dots n={n} size={26}/>:<span style={{fontFamily:SANS,fontSize:24,color:'#6d7484'}}>？</span>}</div></div>;};
// 中央の大きな消える度
const BigMeter:React.FC<{s:number,a:number,b:number,from:number,to:number,drop:number}>=({s,a,b,from,to,drop})=>{const o=fo(s,a,b,0.4,0.3);if(o<=0)return null;const d=cl((s-drop)/0.6);
  return <div style={{position:'absolute',left:'50%',top:'34%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:34,color:'#d8dce6',marginBottom:22}}>消える度</div><div style={{display:'flex',gap:26,justifyContent:'center'}}>{Array.from({length:5},(_,i)=>{const lit=i<to?1:(i<from?1-d:0);return <div key={i} style={{width:70,height:70,borderRadius:35,background:lit>0?`rgba(226,85,74,${lit})`:'#2a3040',border:'2px solid #3a4050'}}/>;})}</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:64,color:'#f2f2f2',marginTop:24,opacity:cl((s-drop-0.2)/0.4)}}>{to} <span style={{fontSize:34,color:'#aab2c2'}}>/ 5</span></div></div>;};
const Stamp:React.FC<{s:number,a:number,b:number,t:string}>=({s,a,b,t})=>{if(s<a||s>b)return null;const k=cl((s-a)/0.25);
  return <div style={{position:'absolute',left:'50%',top:'34%',transform:`translate(-50%,-50%) rotate(-8deg) scale(${1.6-0.6*k})`,opacity:k*fo(s,a,b,0.01,0.5),border:`8px solid ${RED}`,padding:'10px 40px',fontFamily:SERIF,fontWeight:700,fontSize:120,color:RED,letterSpacing:12,whiteSpace:'nowrap'}}>{t}</div>;};

// 9000→5000
const Shrink:React.FC<{s:number}>=({s})=>{const a=at(8,'客対応')-0.2,b=en(8)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-at(8,'5000')+0.3)/1.0);const v=Math.round(9000-4000*k);
  return <div style={{position:'absolute',left:'50%',top:'33%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t="セールスフォースの客対応の担当者"/><div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:40}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:130,color:'#8a93a6',textDecoration:k>0.95?'line-through':'none'}}>9,000</div><div style={{fontFamily:SERIF,fontSize:80,color:GOLD,opacity:cl(k*3)}}>→</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:150,color:RED,opacity:cl(k*3)}}>{v.toLocaleString()}<span style={{fontSize:60}}>人</span></div></div><Src t="ベニオフCEOのポッドキャスト発言（2025年9月）"/></div>;};
// AI 50% / 人間 50%
const Half:React.FC<{s:number}>=({s})=>{const a=st(10)-0.1,b=en(10)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a)/1.2);
  return <div style={{position:'absolute',left:'50%',top:'33%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',width:1100}}><Head t="セールスフォースの客との会話、誰がこなす？"/><div style={{display:'flex',height:110,marginTop:20}}><div style={{width:`${50*k}%`,background:RED,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SERIF,fontWeight:700,fontSize:54,color:'#fff'}}>{k>0.6?'AI 50%':''}</div><div style={{flex:1,background:'#3a4152',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SERIF,fontWeight:700,fontSize:54,color:'#e6e8ee'}}>人間 50%</div></div><Src t="セールスフォース・ベニオフCEO（2025年）"/></div>;};
// マイクロソフトの表
const MSLIST=['通訳・翻訳','歴史家','作家','客対応','ラジオのDJ'];
const MsTable:React.FC<{s:number}>=({s})=>{const a=st(17)-0.2,b=en(18)+0.3;const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'38%',transform:'translate(-50%,-50%)',opacity:o,width:900,whiteSpace:'nowrap'}}><Head t="AIが役に立っている仕事（上位の例）"/>{MSLIST.map((t,i)=>{const ap=i===0?st(17):i===1?st(18):at(18,['','','作家','客対応','ラジオ'][i]);const ro=cl((s-ap+0.1)/0.35);
    return <div key={i} style={{display:'flex',alignItems:'center',gap:30,height:84,borderBottom:'1px solid #2a3142',opacity:ro,background:i===0?'rgba(226,85,74,.18)':'transparent'}}><div style={{width:130,textAlign:'right',fontFamily:SERIF,fontWeight:700,fontSize:48,color:i===0?RED:GOLD}}>{i<2?`${i+1}位`:'…'}</div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:48,color:'#f2f2f2'}}>{t}</div></div>;})}<Src t="Microsoft Research（Tomlinsonほか・2025年）"/></div>;};
// 100コース/12年 vs 150/1年
const Speed:React.FC<{s:number}>=({s})=>{const a=st(22)-0.1,b=en(22)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k2=cl((s-at(22,'それが'))/0.5);
  const box=(top:string,big:string,unit:string,c:string,op:number)=><div style={{width:560,opacity:op,textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:30,color:'#c9ccd4'}}>{top}</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:140,color:c,lineHeight:1.15}}>{big}<span style={{fontSize:50}}>{unit}</span></div></div>;
  return <div style={{position:'absolute',left:'50%',top:'33%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t="デュオリンゴの教材（コース）づくり"/><div style={{display:'flex',alignItems:'center',gap:30,marginTop:10}}>{box('人の手で','12','年 → 100コース','#aab2c2',1)}{box('AIを使うと','1','年 → 約150コース',RED,k2)}</div><Src t="デュオリンゴ発表（2025年4月）"/></div>;};
// 2〜5割減
const Drop:React.FC<{s:number}>=({s})=>{const a=at(24,'翻訳')-0.2,b=en(24)+0.3;const o=fo(s,a,b);if(o<=0)return null;
  return <Num s={s} a={a} b={b} size={170} color={RED} head="翻訳・文章の仕事の依頼（本来の伸びと比べて）" sub="Hui, Reshef, Zhou（2024）／オックスフォード大ほかの研究">−20〜50<span style={{fontSize:80}}>%</span></Num>;};
// 役に立つ ≠ 消される
const NotEq:React.FC<{s:number}>=({s})=>{const a=st(25)-0.1,b=at(26,'第9位')-0.2;const o=fo(s,a,b);if(o<=0)return null;const k=cl((s-st(26))/0.6);
  return <div style={{position:'absolute',left:'50%',top:'33%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap',fontFamily:SERIF,fontWeight:700,fontSize:96,color:'#f2f2f2'}}>AIが<span style={{color:GOLD}}>役に立つ</span> <span style={{color:k>0.5?RED:'#aab2c2'}}>{k>0.5?'→':'≠'}</span> AIに<span style={{color:RED}}>消される</span><div style={{fontFamily:SANS,fontWeight:400,fontSize:34,color:'#c9ccd4',marginTop:30,opacity:k}}>役に立ちすぎると、人を雇う理由が減っていく</div></div>;};
// 消えたのは
const Gone:React.FC<{s:number}>=({s})=>{const a=st(32)-0.1,b=at(32,'第8位')-0.2;const o=fo(s,a,b);if(o<=0)return null;const k=cl((s-at(32,'ではなく'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:'33%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:'#8a93a6',textDecoration:k>0.5?'line-through':'none'}}>人事の「人」</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:96,color:RED,marginTop:20,opacity:k}}>人事の「繰り返し作業」</div></div>;};
// 事務→営業・相談
const Move:React.FC<{s:number}>=({s})=>{const a=at(37,'代わりに')-0.2,b=en(37)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-at(37,'事務から'))/0.8);
  return <div style={{position:'absolute',left:'50%',top:'33%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t="クビにせず、別の部署へ"/><div style={{display:'flex',alignItems:'center',gap:40,justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:110,color:'#8a93a6'}}>事務</div><div style={{width:220*k,height:6,background:GOLD,position:'relative'}}><div style={{position:'absolute',right:-14,top:-13,width:0,height:0,borderTop:'16px solid transparent',borderBottom:'16px solid transparent',borderLeft:`26px solid ${GOLD}`,opacity:k}}/></div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:110,color:'#f2f2f2',opacity:k}}>営業・相談</div></div></div>;};
// 人を減らす道具 → 足りない人を埋める道具
const Tool:React.FC<{s:number}>=({s})=>{const a=st(38)+0.3,b=en(38)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=cl((s-at(38,'「足りない'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:'33%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t="人手不足の日本では、AIは…"/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:76,color:'#8a93a6',textDecoration:k>0.5?'line-through':'none'}}>人を減らす道具</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:92,color:GOLD,marginTop:18,opacity:k}}>足りない人を埋める道具</div></div>;};
// 次へ
const Next:React.FC<{s:number}>=({s})=>{const a=en(39)+0.9,b=CF_DUR/FPS;const o=fo(s,a,b,0.5,0.6);if(o<=0)return null;
  return <AbsoluteFill style={{opacity:o,background:'#05070c',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:72,color:GOLD,letterSpacing:10}}>次は 第6位</div><div style={{fontFamily:SANS,fontSize:26,color:'#8a93a6',marginTop:20,letterSpacing:4}}>（試作はここまで）</div></AbsoluteFill>;};

const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0||i===5||i===6||i===14||i===26||i===32)return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  return <div style={{position:'absolute',left:0,right:0,bottom:110,textAlign:'center',fontFamily:SERIF,fontWeight:600,fontSize:42,color:'#e9ecf2',letterSpacing:3,textShadow:'0 2px 12px rgba(0,0,0,.95)'}}>{show}</div>;};


// ================= 画面に重ねる表示 =================
const SimHud:React.FC<{s:number}>=({s})=>{const S=STS.find(x=>s>=en(x.i)+0.4&&s<en(x.j)+0.3);if(!S)return null;const o=fo(s,en(S.i)+0.4,en(S.j)+0.3,0.6,0.6);const h=S.hud(s);
  return <div style={{position:'absolute',right:70,bottom:190,textAlign:'right',opacity:o,background:'rgba(5,7,12,.55)',padding:'14px 20px',borderRight:'2px solid #3a4152'}}><div style={{fontFamily:MONO,fontSize:17,color:'#9aa3b5',letterSpacing:6}}>SIMULATION</div><div style={{fontFamily:SANS,fontSize:22,color:'#e0e3ea',marginTop:4}}>{h.label}</div>
    {h.rows.map(([l,v,c],i)=><div key={i} style={{display:'flex',justifyContent:'flex-end',alignItems:'baseline',gap:14,marginTop:6}}><span style={{fontFamily:SANS,fontSize:20,color:'#aab2c2'}}>{l}</span><span style={{fontFamily:MONO,fontSize:38,color:c,minWidth:120}}>{v}</span></div>)}
    <div style={{display:'flex',gap:16,justifyContent:'flex-end',marginTop:8,fontFamily:SANS,fontSize:18,color:'#aab2c2'}}><span><span style={{color:'#ffc98a'}}>●</span> 人に届く仕事</span><span><span style={{color:'#8fc1ff'}}>●</span> AIへ</span>{S.red&&S.red(s)>0.01&&<span><span style={{color:'#ff6a5a'}}>●</span> AIの失敗</span>}</div></div>;};


// ===== 実写と3Dの切り替え =====
const W3:[number,number][]=[[0,en(6)+0.6],...[10,13,21,24,28,31,35,37].map(i=>[st(i)-0.35,en(i)+0.4] as [number,number])];
const in3=(s:number)=>W3.some(([a,b])=>s>=a-0.6&&s<=b+0.6);
const w3o=(s:number)=>Math.max(0,...W3.map(([a,b])=>fo(s,a,b,0.6,0.6)));
// CLIPS: [ファイル, 開始, 終了]（scheduleで自動生成）
const CLIPS:[string,number,number][]=[["cc_cubicle", 34.85, 42.85], ["cc_agents", 42.35, 49.38], ["cc_mw", 48.88, 51.21], ["cc_people", 55.98, 63.98], ["cc_work", 63.48, 70.95], ["cc_table", 74.58, 81.29], ["type_dark", 81.75, 89.75], ["ai_circuit", 89.25, 97.25], ["dict_flip", 96.75, 104.75], ["dict_search", 104.25, 110.48], ["dict_kinds", 109.98, 117.98], ["typewriter", 117.48, 122.97], ["flags", 133.58, 141.58], ["phone_use", 141.08, 148.28], ["map_pass", 147.78, 150.71], ["type_dim", 161.88, 169.88], ["pack_box", 169.38, 177.38], ["walk_empty", 176.88, 181.47], ["paper_stack", 189.55, 196.92], ["paper_work", 196.42, 204.41], ["city_high", 210.42, 218.42], ["tokyo_st", 217.92, 223.12], ["tokyo_plaza", 222.62, 226.15], ["jp_assist", 234.35, 240.75], ["jp_team", 240.25, 241.12], ["subway", 250.25, 256.88], ["cash_count", 256.38, 264.38], ["jp_cup", 263.88, 266.63]];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([k,a,b],n)=>{if(s<a-0.05||s>b+0.05)return null;const op=fo(s,a,b,0.5,0.5);const z=1.03+0.06*cl((s-a)/(b-a));
  return <AbsoluteFill key={n} style={{opacity:op}}><AbsoluteFill style={{transform:`scale(${z})`}}><Sequence from={Math.round(a*FPS)} layout="none"><OffthreadVideo src={staticFile(`e6m/${k}.mp4`)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.55) contrast(1.1) brightness(.55) sepia(.1)'}}/></Sequence></AbsoluteFill><AbsoluteFill style={{background:'linear-gradient(rgba(5,7,12,.5),rgba(5,7,12,.15) 45%,rgba(5,7,12,.6))'}}/></AbsoluteFill>;})}</>;
export const MIX_LINES={ST,DUR};

export const Mix6:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=CF_DUR/FPS;
  const f1=share0(s);const left=Array.from({length:ND},(_,k)=>k).filter(k=>DR[k]>=f1).length;
  const ca=at(1,'たった')-0.3,cb=en(2)+0.4;const co=fo(s,ca,cb,0.5,0.5);const cv=Math.round(87714*ease((s-ca)/2.2));
  const bo=fo(s,st(2)-0.1,cb,0.4,0.5);const bk=ease((s-st(2))/1.3);
  const simO=fo(s,AI_IN+0.4,st(4)+0.3,0.6,0.6);
  const tO=fo(s,st(6)-0.1,en(6)+0.5,0.6,0.6);const tk=ease((s-st(6))/1.4);
  return <AbsoluteFill style={{background:'#05070c'}}>
    {in3(s)&&<ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.25}} camera={{fov:30,position:[0,1.6,8],near:0.05,far:400}}><World s={s}/></ThreeCanvas>}
    <Clips s={s}/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.72) 100%)'}}/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse 60% 38% at 50% 32%, rgba(5,7,12,.6) 0%, rgba(5,7,12,0) 100%)',opacity:cl((s-st(7))/1)}}/>
    <div style={{position:'absolute',left:0,right:0,top:0,height:'14%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to bottom, black, transparent)'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:'14%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to top, black, transparent)'}}/>
    <Grain f={f}/>
    {/* ===== OP ===== */}
    <div style={{position:'absolute',left:70,bottom:150,fontFamily:MONO,fontSize:20,color:'#8a93a6',letterSpacing:8,opacity:fo(s,0.6,st(1)+0.6,0.6,0.6)}}>2026 — AN OFFICE, SOMEWHERE</div>
    <Flag s={s} a={st(1)} b={en(2)+0.4} code="us" name="アメリカ" what="AIを理由にした人員削減"/>
    {co>0&&<div style={{position:'absolute',left:70,top:190,opacity:co}}><div style={{fontFamily:SANS,fontSize:26,color:'#d8dce6',letterSpacing:2,textShadow:'0 2px 10px #000'}}>AIを理由に削られた仕事（2026年1〜5月）</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:110,color:'#f2f2f2',lineHeight:1.15,textShadow:'0 2px 22px rgba(0,0,0,.9)'}}>{cv.toLocaleString()}<span style={{fontSize:44}}> 人分</span></div>
      <div style={{opacity:bo,marginTop:8}}>{[['2025年（1年間）',54836,'#7b8294'],['2026年（1〜5月）',87714,RED]].map(([l,v,c]:any,i)=><div key={i} style={{display:'flex',alignItems:'center',gap:14,marginTop:10}}><div style={{width:190,fontFamily:SANS,fontSize:20,color:'#c9ccd4'}}>{l}</div><div style={{width:420*v/87714*bk,height:16,background:c}}/><div style={{fontFamily:SERIF,fontSize:26,color:'#f2f2f2'}}>{Math.round(v*bk).toLocaleString()}</div></div>)}</div>
      <div style={{fontFamily:SANS,fontSize:18,color:'#9aa3b5',marginTop:12}}>出典：Challenger, Gray & Christmas</div></div>}
    {simO>0&&<div style={{position:'absolute',right:70,top:60,textAlign:'right',opacity:simO}}><div style={{fontFamily:MONO,fontSize:20,color:'#9aa3b5',letterSpacing:6}}>SIMULATION</div><div style={{fontFamily:SANS,fontSize:26,color:'#e0e3ea',marginTop:6}}>AIが入った会社（イメージ）</div>
      <div style={{display:'flex',gap:36,justifyContent:'flex-end',marginTop:14}}><div><div style={{fontFamily:SANS,fontSize:22,color:'#8fc1ff'}}>AIが引き受けた仕事</div><div style={{fontFamily:MONO,fontSize:56,color:'#cfe2ff'}}>{Math.round(f1*100)}<span style={{fontSize:24}}>%</span></div></div><div><div style={{fontFamily:SANS,fontSize:22,color:'#ffc98a'}}>人が座っている席</div><div style={{fontFamily:MONO,fontSize:56,color:'#f2f2f2'}}>{left}<span style={{fontSize:22,color:'#6d7484'}}> /{ND}</span></div></div></div>
      <div style={{display:'flex',gap:18,justifyContent:'flex-end',marginTop:12,fontFamily:SANS,fontSize:21,color:'#aab2c2'}}><span><span style={{color:'#ffc98a'}}>●</span> 人に届く仕事</span><span><span style={{color:'#8fc1ff'}}>●</span> AIに吸われる仕事</span></div></div>}
    {s>st(4)&&s<st(6)+0.3&&Array.from({length:10},(_,i)=>{const r=10-i;const o=lampOn(r,s)*fo(s,st(4),st(6)+0.3,0.3,0.5);if(o<=0)return null;const q=proj(s,V(0,4.75,LAMP_Z(r)),width,height);if(!q.vis)return null;
      return <div key={r} style={{position:'absolute',left:q.x,top:q.y,transform:'translate(-50%,-100%)',opacity:o,textAlign:'center',whiteSpace:'nowrap',fontFamily:SERIF,fontWeight:700,fontSize:r===1?48:36,color:r===1?RED:GOLD,textShadow:'0 2px 10px #000'}}>{r}<span style={{fontSize:r===1?22:16}}>位</span>{r===1&&<div style={{fontFamily:SANS,fontWeight:400,fontSize:22,color:'#e9b0a8'}}>あなたの席？</div>}</div>;})}
    {tO>0&&<AbsoluteFill style={{opacity:tO,alignItems:'center',justifyContent:'center',background:'rgba(5,7,12,.82)'}}><div style={{textAlign:'center',marginTop:-60}}><div style={{fontFamily:MONO,fontSize:20,color:'#8a93a6',letterSpacing:10,marginBottom:22}}>RANKING 2026</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:92,color:'#f2f2f2',letterSpacing:8,textShadow:'0 2px 30px #000'}}>AIに<span style={{color:RED}}>消される</span>仕事</div><div style={{height:2,width:600*tk,background:GOLD,margin:'22px auto'}}/><div style={{fontFamily:SERIF,fontWeight:600,fontSize:54,color:GOLD,letterSpacing:20}}>ランキング</div></div></AbsoluteFill>}
    {w3o(s)>0.5&&<SimHud s={s}/>}
    {/* 10位 */}
    <Flag s={s} a={st(8)} b={en(10)+0.3} code="us" name="アメリカ" what="セールスフォース（客の管理ソフトの会社）"/>
    <Shrink s={s}/>
    <Quote s={s} a={at(9,'「')-0.1} b={en(9)+0.3} who="セールスフォースのマーク・ベニオフCEO" en="I need less heads" size={84} src="ポッドキャスト出演時の発言（2025年9月）">「人の頭数が、そんなに要らなくなった」</Quote>
    <Half s={s}/>
    <Flag s={s} a={st(11)} b={en(14)+0.4} code="se" name="スウェーデン" what="クラーナ（後払い決済の会社）"/>
    <Num s={s} a={at(11,'AIが')} b={en(11)+0.2} size={170} head="AIがこなした客対応" sub="クラーナ発表（2024年2月）">700<span style={{fontSize:80}}>人分</span></Num>
    <Quote s={s} a={at(12,'「')-0.1} b={en(12)+0.3} who="クラーナの社長" size={120} src="ブルームバーグの取材（2025年5月）">「質が下がった」</Quote>
    <Num s={s} a={st(13)} b={en(13)+0.2} size={96} head="クラーナ・2025年" sub="ブルームバーグほか">人間の担当者を、再び採用</Num>
    <Num s={s} a={st(14)-0.1} b={at(14,'第10位')-0.1} size={84} head="コールセンターの今">減らした会社 <span style={{color:GOLD}}>と</span> 戻した会社</Num>
    <BigMeter s={s} a={at(14,'第10位')-0.1} b={at(14,'消えかけ')+0.1} from={4} to={2} drop={at(14,'まだ')}/>
    <Stamp s={s} a={at(14,'消えかけ')-0.1} b={en(14)+0.8} t="消えかけ"/>
    {/* 9位 */}
    <Flag s={s} a={st(16)} b={en(19)+0.3} code="us" name="アメリカ" what="マイクロソフトの研究チーム"/>
    <Num s={s} a={at(16,'20万')-0.2} b={en(16)+0.2} size={170} head="調べた、AIとの会話" sub="Microsoft Research（Tomlinsonほか・2025年）">20<span style={{fontSize:90}}>万件</span></Num>
    <MsTable s={s}/>
    <Quote s={s} a={at(19,'「')-0.1} b={en(19)+0.3} who="研究者 キラン・トムリンソン" size={72} src="Microsoft Research（2025年）">「この表は、AIに奪われる<br/>仕事の一覧ではない」</Quote>
    <Flag s={s} a={st(20)} b={en(23)+0.3} code="us" name="アメリカ" what="デュオリンゴ（語学アプリの会社）"/>
    <Num s={s} a={at(20,'語学アプリ')-0.2} b={en(20)+0.2} size={110} head="語学アプリ">デュオリンゴ</Num>
    <Num s={s} a={st(21)} b={en(21)+0.2} size={130} head="外部に頼んでいた人との契約を終了（2024年初め）" sub="デュオリンゴの説明（各紙報道・2024年1月）">約<span style={{color:RED}}>1割</span></Num>
    <Speed s={s}/>
    <Quote s={s} a={st(23)} b={en(23)+0.3} who="ルイス・フォン・アーン社長の社内メモ" en="AI-first" size={64} src="デュオリンゴ社内メモ（2025年4月）">「AIに任せられる仕事には、<br/>外部の人を少しずつ使わなくしていく」</Quote>
    <Drop s={s}/>
    <NotEq s={s}/>
    <BigMeter s={s} a={at(26,'第9位')-0.1} b={en(26)+0.8} from={0} to={4} drop={at(26,'4つ')-0.4}/>
    {/* 8位 */}
    <Flag s={s} a={st(28)} b={en(31)+0.3} code="us" name="アメリカ" what="IBM（コンピューターの会社）"/>
    <Num s={s} a={at(28,'およそ')-0.2} b={en(28)+0.2} size={170} head="AIが置き換えた人事の仕事" sub="IBMクリシュナCEO（WSJ・2025年5月）">約200<span style={{fontSize:80}}>人分</span></Num>
    <Num s={s} a={at(29,'決まった')-0.2} b={en(29)+0.2} size={200} color={RED} head="決まった人事の手続きを、AIが処理" sub="IBM発表（社内の人事AI「AskHR」）">94<span style={{fontSize:90}}>%</span></Num>
    <Quote s={s} a={at(30,'「')-0.1} b={en(30)+0.3} who="IBMのアービンド・クリシュナCEO" size={84} src="WSJの取材（2025年5月）">「会社全体の社員数は、<br/>むしろ増えた」</Quote>
    <Num s={s} a={st(31)} b={en(31)+0.2} size={84} head="浮いたお金で増やした仕事" sub="IBMクリシュナCEO（WSJ・2025年5月）">プログラマー ・ 営業</Num>
    <Gone s={s}/>
    <BigMeter s={s} a={at(32,'第8位')-0.1} b={en(32)+0.8} from={0} to={3} drop={at(32,'3つ')-0.4}/>
    {/* 7位 */}
    <Flag s={s} a={st(34)-0.2} b={en(39)+0.4} code="jp" name="日本" what="みずほフィナンシャルグループ（銀行）"/>
    <Num s={s} a={st(34)} b={en(34)+0.2} size={130}>ここから、<span style={{color:RED}}>日本</span></Num>
    <Num s={s} a={at(35,'事務')-0.2} b={en(35)+0.2} size={170} head="AIに任せる事務の仕事（10年かけて）" sub="みずほFGの計画（ブルームバーグ・2026年2月）">約5,000<span style={{fontSize:80}}>人分</span></Num>
    <Quote s={s} a={at(36,'「')-0.1} b={en(36)+0.3} who="みずほの発表" size={120} src="ブルームバーグ（2026年2月）">「人員削減ではない」</Quote>
    <Move s={s}/>
    <Tool s={s}/>
    <BigMeter s={s} a={at(39,'第7位')-0.1} b={en(39)+0.8} from={0} to={3} drop={at(39,'3つ')-0.4}/>
    {SECS.map(c=><RankHead key={c.rank} s={s} c={c}/>)}
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,.7) 100%)',pointerEvents:'none'}}/>
    <Grain f={f}/>
    <Sub s={s}/>
    <Next s={s}/>
    {DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`e6p5/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-s/0.8),cl((s-(END-0.8))/0.7))}}/>
  </AbsoluteFill>;};
const CKF=[...ST.map((t,i)=>t+DUR[i]*0.55)];
export const MX_CHECK=CKF.length;
export const Mix6Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CKF[f]*FPS)} layout="none"><Mix6/></Sequence>;};
