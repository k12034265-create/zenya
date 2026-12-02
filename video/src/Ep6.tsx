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
export const T=["2026年。アメリカで、AIを理由に削られた仕事は、たった5か月で、8万7千人分。", "去年1年分を、もう超えました。", "これは予言ではありません。もう、起きていることです。", "今日は、AIに消されていく仕事を、10位から順に発表します。", "最後まで見ると、あなたの仕事が何位なのか、分かるかもしれません。", "AIに消される仕事ランキング。", "第10位。コールセンター。", "アメリカのセールスフォースは、客対応の担当者を、9000人から5000人に減らしました。", "社長はこう言いました。「人の頭数が、そんなに要らなくなった」。", "いまでは、客との会話の半分を、AIがこなしています。", "一方、スウェーデンのクラーナは、AIが700人分の客対応をこなしていると発表しました。", "ところが、その1年あまり後。社長は、こう認めます。「質が下がった」。", "そして、人間をまた雇い始めました。", "減らした会社と、戻した会社。第10位は、まだ「消えかけ」です。", "第9位。翻訳・通訳。", "マイクロソフトの研究チームは、20万件のAIとの会話を調べ、AIが一番役に立っている仕事を並べました。", "1位は、通訳と翻訳でした。", "2位は歴史家。ほかにも、作家、客対応、ラジオのDJまで、事務所でする「言葉の仕事」が上位を占めました。", "ただ、研究者本人は、こう付け加えています。「この表は、AIに奪われる仕事の一覧ではない」。", "でも、実際に消え始めた例もあります。語学アプリのデュオリンゴです。", "2024年の初め、デュオリンゴは、外部に頼んでいた人たちのおよそ1割との契約を切りました。AIで教材を作れるようになったからです。", "最初の100コースを作るのに12年かかった。それがAIを使うと、1年でおよそ150コース。", "社長は、AIに任せられる仕事には、外部の人を少しずつ使わなくしていく、と宣言しました。", "ネットの仕事紹介サイトでも、翻訳や文章の依頼は、ChatGPTが出たあと、本来の伸びと比べて2割から5割も減ったという研究があります。", "AIが役に立つ仕事と、AIに消される仕事は、同じではありません。", "でも、役に立ちすぎると、人を雇う理由は、少しずつ減っていきます。第9位、消える度は4つ。", "第8位。人事の事務。", "IBMは、社員からの問い合わせに答えるAIを作り、およそ200人分の人事の仕事を置き換えました。", "休みの申請や、給料の質問。決まった手続きの94%は、もうAIが処理しています。", "ところが社長は、こう言います。「会社全体の社員数は、むしろ増えた」。", "浮いたお金で、プログラマーや営業など、人と向き合う仕事を増やしたからです。", "消えたのは「人事の人」ではなく、「人事の繰り返し作業」でした。第8位、消える度は3つ。", "第7位。銀行の事務。", "ここから、日本の話です。", "みずほフィナンシャルグループは、10年かけて、事務の仕事およそ5千人分をAIに任せる計画を発表しました。", "ところが、発表文には、こう書かれていました。「人員削減ではない」。", "日本の会社は、クビにしない。代わりに、別の部署へ移します。事務から、営業や、お客さんの相談の仕事へ。", "人手不足の日本では、AIは「人を減らす道具」ではなく、「足りない人を埋める道具」になりやすいのです。", "ただし、その異動を、あなたが望むかどうかは別の話です。第7位、消える度は3つ。", "第6位。ネットで記事や答えを書く仕事。", "マイクロソフトの調べでは、作家や記者も、AIがよく役に立つ仕事の上位に入っていました。", "2025年5月、アメリカのニュースサイト、ビジネスインサイダーは、社員のおよそ5人に1人を減らすと発表しました。", "同じメールの中で、社長は「AIに全力で取り組む」と宣言しています。", "ただ、理由はAIだけではありません。検索からの読者が、大きく減っていたのです。", "人々が、記事を読む代わりに、AIに要約を聞くようになったからです。", "もっと極端なのが、宿題の答えを売っていたアメリカの会社、チェグです。", "学生の質問に、専門家が答えてくれる。コロナの間、チェグの株は大きく値上がりしました。", "ところが、ChatGPTが出ます。学生は、タダで、すぐに答えをくれるAIに乗り換えました。", "2023年、「ChatGPTの影響で新しい客が減っている」と発表した日、株価は1日で48%下落。", "2025年5月に社員の22%、10月にはさらに45%を減らしました。", "会社の価値は、ピークから98%以上消えています。", "フリーランスの書き手を調べた研究では、ChatGPTが出たあと、月の収入が5.2%減っていました。しかも、腕のいい人ほど、減り方が大きかったのです。", "AIは、記者の仕事を奪う前に、記者の読者を奪っていました。第6位、消える度は4つ。", "第5位。一般事務。", "2015年、野村総合研究所は、日本の働く人の49%が、10年から20年後にAIやロボットで代わりがきく、と発表しました。", "その中で、代わりがききやすい仕事の例として、最初に挙げられていたのが「一般事務員」です。", "10年後の今。日本の企業のおよそ1割が、AIを使って、すでに人を減らしたと答えています。", "会社が大きいほど、その割合は高くなります。", "ただ、この49%という数字には、当時から反論もありました。", "仕事を「作業」に分けて数えると、丸ごと置き換えられる仕事は9%ほどしかない、という研究です。", "消えるのは「仕事」ではなく、「仕事の中の作業」。第5位、消える度は4つ。", "第4位。本社で働く人。", "2025年6月、アマゾンの社長は、全社員にメールを送りました。", "「AIで効率が上がれば、本社の社員の数は減るだろう」。", "そして、その年の10月に1万4千人。翌年1月に、さらに1万6千人。", "対象は、本社や管理部門など、オフィスで働く人が中心でした。", "ただ、アマゾンはコロナの間に人を増やしすぎていました。", "本当にAIのせいなのか。それとも、AIを言い訳にしているだけなのか。", "調査会社フォレスターのアナリストは、「AIで置き換える準備はできているのか」と企業に聞くと、「10回中9回は、答えはノーだ」と言います。", "AIが仕事を奪う前に、「AIが仕事を奪う」という話が、仕事を奪っているのかもしれません。第4位、消える度は4つ。", "第3位。IT企業で働く人。", "2025年、世界のIT企業で削られた仕事は、24万人分を超えました。", "日本でも、1万1千人以上。", "AIを一番うまく使えるはずの人たちが、一番先に減らされている。", "皮肉なことに、AIを作る会社ほど、AIで人を減らすのが得意なのです。", "ただし、IT企業の中でも、減っている仕事と増えている仕事ははっきり分かれています。", "増えているのは、AIを使って仕事の流れを作り直せる人。減っているのは、決まった手順を回すだけの人です。", "同じ会社の、隣の席どうしで、運命が分かれ始めています。第3位、消える度は4つ。", "第2位。プログラマー。", "2025年4月、マイクロソフトの社長は「一部の開発では、コードの20%から30%を、もうAIが書いている」と話しました。", "その翌月。マイクロソフトは、およそ6千人を減らします。", "本社のあるワシントン州で減らされた約2千人のうち、一番多かったのは、ソフトウェアエンジニアでした。817人です。", "会社は、AIが理由だとは言っていません。理由は「管理職の層を減らすため」。", "さらにスタンフォード大学の研究では、22歳から25歳の若いプログラマーの雇用が、目立って減っていました。", "ところが、別の実験では逆のことも起きています。", "ベテランのプログラマー16人に、AIを使う日と使わない日を作って、実際の仕事をしてもらうと。", "AIを使った日のほうが、19%遅かったのです。", "しかも本人たちは、「20%速くなった」と思い込んでいました。", "日本では、IT企業の9割以上が、新人エンジニアの採用を「維持か拡大」すると答えています。", "AIを作る人たちが、最初にAIに仕事を渡し始めている。第2位、消える度は4つ。", "そして、第1位。", "それは、職業ではありませんでした。", "第1位は、「新人」です。", "Anthropicのダリオ・アモデイ社長は、2025年、こう警告しました。", "「入門レベルの事務系の仕事の半分が、5年以内に消えるかもしれない。失業率は10%から20%に上がりうる」。", "AIを作っている会社の社長が、自分の作るものの危なさを言っているのです。", "さっきのスタンフォードの研究でも、減っていたのは若い人でした。同じ仕事でも、ベテランの雇用は、むしろ増えていました。", "研究チームは、理由をこう考えています。", "AIが置き換えるのは、教科書で学べる知識。置き換えにくいのは、経験からしか身につかない、ちょっとしたコツだ、と。", "新人の仕事は、まさに「教科書どおり」の仕事です。", "でも、新人の仕事がなくなったら、10年後のベテランは、どこから来るのでしょうか。", "実は、新人の仕事が機械に消された例は、100年前にもあります。", "電話交換手です。かかってきた電話を、手でつなぎ替える仕事。", "1920年代、アメリカ最大の会社AT&Tでは、社員の半分以上が電話交換手でした。その多くが、若い女性の、最初の仕事でした。", "1920年から1940年にかけて、電話の自動交換が広がり、この仕事のほとんどが消えました。", "では、若い女性たちは仕事を失ったのか。研究によると、答えは「いいえ」でした。", "代わりに、事務の仕事や、新しく生まれたサービスの仕事に移っていったのです。", "問題は、今回もそうなるのか。そして、移る先の「事務の仕事」こそが、今回AIに狙われていることです。", "日本の企業の半分近くも、まさにそれを心配しています。「若手を採らないと、将来の管理職がいなくなる」。", "第1位、新人。消える度は、5つ。", "ここで、今日の話を、確かさで3色に分けます。", "緑。事実です。AIを理由にした人員削減は、アメリカで急に増えています。若い人の雇用も、AIの影響を受けやすい仕事で減っています。", "黄色。予測です。「49%が代わりがきく」「事務系の新人の仕事の半分が5年で消える」。どちらも、まだ当たるかどうか分かりません。", "灰色。誰にも分からないこと。AIは、仕事を減らすのか、それとも、形を変えて増やすのか。", "クラーナは人を戻し、IBMは社員を増やし、日本の銀行は人を減らさないと言っています。", "もし誰かに「AIに仕事を奪われるの？」と聞かれたら、こう返してください。", "「奪われるのは仕事じゃなくて、仕事の中の、繰り返しの作業。そして、一番危ないのは、まだ経験のない新人だ」と。", "最後に、冒頭の約束です。あなたの仕事は、何位だったでしょうか。", "もし、どこにも入っていなかったとしても、安心はできません。", "このランキングは、去年作っていたら、まったく違う順位になっていたはずだからです。", "来年は、あなたの仕事が、ランクインしているかもしれません。", "ちなみに、このランキングを調べて、まとめて、読み上げたのも、AIです。", "……そして、最後にひとつだけ。", "私たちAIは、いつか、あなたの仕事を奪います。", "この動画を作る仕事が、来年のランキングに入らないように、チャンネル登録と高評価、お願いします。"];
const DUR=[8.345, 3.12, 4.374, 5.059, 5.651, 2.818, 2.517, 6.708, 5.291, 4.722, 7.044, 6.568, 3.585, 5.802, 3.167, 8.728, 3.167, 9.506, 7.729, 5.686, 10.551, 7.904, 7.857, 11.143, 5.941, 8.089, 2.818, 8.02, 7.88, 5.628, 5.953, 7.567, 2.609, 2.83, 8.159, 5.872, 9.088, 7.509, 7.509, 3.991, 7.219, 9.181, 5.663, 6.487, 5.593, 5.767, 7.683, 7.532, 9.831, 8.124, 5.117, 12.455, 7.671, 2.412, 11.909, 7.288, 7.579, 4.049, 5.709, 8.147, 6.568, 2.969, 6.104, 4.56, 7.811, 5.628, 4.641, 5.883, 9.889, 9.413, 3.515, 6.87, 3.143, 5.442, 6.22, 6.824, 8.461, 7.613, 2.122, 11.712, 5.094, 9.448, 6.383, 8.856, 4.572, 7.416, 4.49, 5.384, 7.404, 7.404, 2.273, 3.352, 2.644, 6.348, 9.947, 5.779, 9.169, 3.573, 9.076, 4.304, 6.406, 5.582, 5.21, 12.443, 9.308, 6.847, 6.069, 8.995, 8.472, 3.666, 4.56, 10.98, 11.944, 8.414, 7.114, 5.698, 9.9, 5.86, 4.839, 5.976, 4.839, 6.15, 3.097, 5.149, 7.811];
// 順位見出しの前は少し間をあける
const PRE:{[k:number]:number}={7:0.5,15:0.9,27:0.9,33:0.9,40:0.9,54:0.9,62:0.9,71:0.9,79:0.9,91:1.4,93:0.5,111:1.0,118:1.0,123:1.2,124:1.0,125:1.0};
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const EP_DUR_=0;export const CF_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+3.2)*FPS);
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
  {rank:6,name:'ネットで記事や答えを書く仕事',i:40,j:53,dots:s=>s<at(53,'消える度')?0:4},
  {rank:5,name:'一般事務',i:54,j:61,dots:s=>s<at(61,'消える度')?0:4},
  {rank:4,name:'本社で働く人',i:62,j:70,dots:s=>s<at(70,'消える度')?0:4},
  {rank:3,name:'IT企業で働く人',i:71,j:78,dots:s=>s<at(78,'消える度')?0:4},
  {rank:2,name:'プログラマー',i:79,j:90,dots:s=>s<at(90,'消える度')?0:4},
  {rank:1,name:'新人',i:93,j:110,dots:s=>s<at(110,'消える度')?0:5},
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

const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0||[5,6,14,26,32,39,53,61,70,78,90,91,92,122,123,124].includes(i))return null;const tx=T[i];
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
const CLIPS:[string,number,number][]=[["cc_cubicle", 34.85, 42.85], ["cc_agents", 42.35, 49.38], ["cc_mw", 48.88, 51.21], ["cc_people", 55.98, 63.98], ["cc_work", 63.48, 70.95], ["cc_table", 74.58, 81.29], ["type_dark", 81.75, 89.75], ["ai_circuit", 89.25, 97.25], ["dict_flip", 96.75, 104.75], ["dict_search", 104.25, 110.48], ["dict_kinds", 109.98, 117.98], ["typewriter", 117.48, 122.97], ["flags", 133.58, 141.58], ["phone_use", 141.08, 148.28], ["map_pass", 147.78, 150.71], ["type_dim", 161.88, 169.88], ["pack_box", 169.38, 177.38], ["walk_empty", 176.88, 181.47], ["paper_stack", 189.55, 196.92], ["paper_work", 196.42, 204.41], ["city_high", 210.42, 218.42], ["tokyo_st", 217.92, 223.12], ["tokyo_plaza", 222.62, 226.15], ["jp_assist", 234.35, 240.75], ["jp_team", 240.25, 241.12], ["subway", 250.25, 256.88], ["cash_count", 256.38, 264.38], ["jp_cup", 263.88, 266.63], ["r6_search", 267.23, 271.82], ["r6_news", 279.4, 287.4], ["r6_write", 295.17, 302.63], ["r6_free", 302.13, 310.13], ["r6_student", 314.43, 322.43], ["r6_stock", 330.57, 338.57], ["r6_paper", 368.0, 376.0], ["r5_clerk", 377.03, 385.03], ["r5_file", 392.27, 400.27], ["r5_stamp", 408.07, 413.07], ["r5_data", 412.57, 420.57], ["r4_hq", 435.27, 439.2], ["r4_mail", 438.7, 446.7], ["r4_meet", 458.57, 465.17], ["r4_seattle", 464.67, 470.27], ["r4_leave", 469.77, 477.77], ["r3_world", 497.23, 505.23], ["r3_tech", 512.13, 518.53], ["r3_code", 518.03, 526.03], ["r3_data", 540.97, 548.97], ["r2_dev", 549.93, 557.93], ["r2_young", 564.7, 572.7], ["r2_senior", 596.33, 604.33], ["r1_grad", 644.27, 652.27], ["r1_newemp", 664.57, 672.07], ["r1_job", 680.43, 688.43], ["r1_young", 694.0, 702.0], ["r1_phone", 711.67, 719.67], ["r1_stairs", 753.83, 761.83], ["ed_crowd", 822.67, 830.67], ["ed_sunrise", 863.57, 868.58], ["cc_desk", 761.53, 769.53], ["empty_office", 604.03, 612.03], ["team", 719.37, 727.37], ["paper_check", 830.37, 838.37], ["cc_agent", 338.27, 346.27], ["app_store", 572.4, 580.4], ["ed_dark", 477.47, 485.47]];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([k,a,b],n)=>{if(s<a-0.05||s>b+0.05)return null;const op=fo(s,a,b,0.5,0.5);const z=1.03+0.06*cl((s-a)/(b-a));
  return <AbsoluteFill key={n} style={{opacity:op}}><AbsoluteFill style={{transform:`scale(${z})`}}><Sequence from={Math.round(a*FPS)} layout="none"><OffthreadVideo src={staticFile(`${k.includes('/')?k:'e6m/'+k}.mp4`)} muted style={{width:'100%',height:'100%',objectFit:'cover',filter:'saturate(.55) contrast(1.1) brightness(.55) sepia(.1)'}}/></Sequence></AbsoluteFill><AbsoluteFill style={{background:'linear-gradient(rgba(5,7,12,.5),rgba(5,7,12,.15) 45%,rgba(5,7,12,.6))'}}/></AbsoluteFill>;})}</>;
export const MIX_LINES={ST,DUR};

// ===== 後半（6位〜エンディング）の部品 =====
const DarkBG:React.FC<{s:number}>=({s})=>{const g=Array.from({length:14},(_,i)=>i);
  return <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 40%,#121826 0%,#05070c 70%)'}}>
    <svg width="1920" height="1080" style={{position:'absolute',opacity:0.18}}>{g.map(i=><line key={'h'+i} x1={0} x2={1920} y1={i*80+((s*6)%80)} y2={i*80+((s*6)%80)} stroke="#3a4560" strokeWidth={1}/>)}{Array.from({length:26},(_,i)=><line key={'v'+i} y1={0} y2={1080} x1={i*80} x2={i*80} stroke="#3a4560" strokeWidth={1}/>)}</svg>
    {Array.from({length:40},(_,i)=>{const x=(rnd(i*3.1)*1920+s*(8+rnd(i)*14))%1920;const y=rnd(i*7.7)*1080;return <div key={i} style={{position:'absolute',left:x,top:y,width:3,height:3,borderRadius:2,background:'#8fa6d8',opacity:0.25+0.3*Math.sin(s*1.3+i)}}/>;})}
  </AbsoluteFill>;};
const Txt:React.FC<any>=({s,a,b,children,size=72,y='34%',color='#f2f2f2',head,sub})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:y,transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap'}}><Head t={head}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:size,color,letterSpacing:2,textShadow:'0 2px 22px rgba(0,0,0,.9)',lineHeight:1.3}}>{children}</div><Src t={sub}/></div>;};
const ListCard:React.FC<any>=({s,a,b,head,items,src,hl=0})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'38%',transform:'translate(-50%,-50%)',opacity:o,width:820,whiteSpace:'nowrap'}}><Head t={head}/>{items.map((t:string,i:number)=>{const ro=cl((s-a-0.2-i*0.35)/0.35);return <div key={i} style={{display:'flex',alignItems:'center',gap:24,height:76,borderBottom:'1px solid #2a3142',opacity:ro,background:i===hl?'rgba(226,85,74,.18)':'transparent'}}><div style={{width:60,textAlign:'right',fontFamily:SERIF,fontWeight:700,fontSize:36,color:i===hl?RED:GOLD}}>{i===hl?'▶':'・'}</div><div style={{fontFamily:SERIF,fontWeight:600,fontSize:44,color:'#f2f2f2'}}>{t}</div></div>;})}<Src t={src}/></div>;};
const TwoCol:React.FC<any>=({s,a,b,head,l,r,lt,rt,lc=GOLD,rc=RED})=>{const o=fo(s,a,b);if(o<=0)return null;const k2=cl((s-a-0.8)/0.5);
  const box=(t:string,v:string,c:string,op:number)=><div style={{width:720,opacity:op,textAlign:'center',padding:'26px 10px',borderTop:`4px solid ${c}`,background:'rgba(10,13,20,.6)'}}><div style={{fontFamily:SANS,fontSize:30,color:c,marginBottom:14}}>{t}</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:42,color:'#f2f2f2',whiteSpace:'nowrap',lineHeight:1.35}}>{v}</div></div>;
  return <div style={{position:'absolute',left:'50%',top:'36%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><Head t={head}/><div style={{display:'flex',gap:40,marginTop:10}}>{box(lt,l,lc,1)}{box(rt,r,rc,k2)}</div></div>;};
const LineDown:React.FC<any>=({s,a,b,head,sub})=>{const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a-0.2)/2.2);const pts=Array.from({length:30},(_,i)=>[i*30,40+(i<12?0:Math.pow((i-12)/17,1.4)*190)+Math.sin(i*1.7)*6]);const n=Math.max(2,Math.round(30*k));
  return <div style={{position:'absolute',left:'50%',top:'36%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><Head t={head}/><svg width={900} height={280}><polyline points={pts.slice(0,n).map(p=>p.join(',')).join(' ')} fill="none" stroke={RED} strokeWidth={6}/><line x1={0} y1={270} x2={900} y2={270} stroke="#4a5266"/></svg><div style={{fontFamily:SANS,fontSize:24,color:'#c9ccd4'}}>（イメージ：検索からニュースサイトへの訪問が減っていく）</div><Src t={sub}/></div>;};
const Bars2:React.FC<any>=({s,a,b,head,rows,sub})=>{const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a-0.2)/1.4);const mx=Math.max(...rows.map((r:any)=>r[1]));
  return <div style={{position:'absolute',left:'50%',top:'36%',transform:'translate(-50%,-50%)',opacity:o,width:1100}}><Head t={head}/>{rows.map(([l,v,c]:any,i:number)=><div key={i} style={{display:'flex',alignItems:'center',gap:20,marginTop:22}}><div style={{width:400,textAlign:'right',fontFamily:SANS,fontSize:32,color:'#e0e3ea',whiteSpace:'nowrap'}}>{l}</div><div style={{width:600*v/mx*k,height:52,background:c}}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:52,color:'#f2f2f2'}}>{Math.round(v*k)}<span style={{fontSize:26}}>人</span></div></div>)}<Src t={sub}/></div>;};
const AgeGraph:React.FC<any>=({s,a,b,vet})=>{const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a-0.2)/2.0);const W=900,H=300;
  const yo=(t:number)=>H*0.35+H*0.45*Math.max(0,t-0.35)/0.65*0.9;const vt=(t:number)=>H*0.35-H*0.18*Math.max(0,t-0.35)/0.65;
  const line=(f:(t:number)=>number)=>Array.from({length:Math.max(2,Math.round(40*k))},(_,i)=>`${i/39*W},${f(i/39)}`).join(' ');
  return <div style={{position:'absolute',left:'50%',top:'36%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><Head t="AIの影響を受けやすい仕事の雇用（アメリカ）"/><svg width={W+220} height={H+20}><polyline points={line(yo)} fill="none" stroke={RED} strokeWidth={6}/>{vet&&<polyline points={line(vt)} fill="none" stroke={GOLD} strokeWidth={6}/>}
    {k>0.95&&<text x={W+12} y={yo(1)+10} fill={RED} fontSize={30} fontFamily="Noto Sans CJK JP">22〜25歳 −13%</text>}{vet&&k>0.95&&<text x={W+12} y={vt(1)+10} fill={GOLD} fontSize={30} fontFamily="Noto Sans CJK JP">ベテラン 増加</text>}</svg><Src t="Brynjolfsson, Chandar, Chen（スタンフォード大・2025年8月）"/></div>;};
const VS:React.FC<any>=({s,a,b})=>{const o=fo(s,a,b);if(o<=0)return null;const k2=cl((s-a-0.9)/0.5);
  const box=(t:string,v:string,c:string,op:number)=><div style={{width:520,opacity:op,textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:32,color:'#c9ccd4'}}>{t}</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:120,color:c}}>{v}</div></div>;
  return <div style={{position:'absolute',left:'50%',top:'36%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><Head t="AIを使った日、ベテラン16人は…"/><div style={{display:'flex',gap:60}}>{box('実際の作業時間','19%遅い',RED,1)}{box('本人の感覚','20%速い',GOLD,k2)}</div><Src t="METR（2025年7月）"/></div>;};
const Ladder:React.FC<{s:number,a:number,b:number}>=({s,a,b})=>{const o=fo(s,a,b);if(o<=0)return null;const k=cl((s-a-1.2)/1.0);
  return <div style={{position:'absolute',left:'50%',top:'42%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><svg width={360} height={560}><line x1={80} y1={0} x2={80} y2={560} stroke="#8a93a6" strokeWidth={8}/><line x1={280} y1={0} x2={280} y2={560} stroke="#8a93a6" strokeWidth={8}/>
    {Array.from({length:7},(_,i)=>{const y=40+i*75;const bottom=i>=4;const op=bottom?1-k:1;return <line key={i} x1={80} x2={280} y1={y} y2={y+(bottom?k*40:0)} stroke={bottom?RED:GOLD} strokeWidth={8} opacity={op}/>;})}
    <text x={300} y={50} fill={GOLD} fontSize={28} fontFamily="Noto Sans CJK JP">ベテラン</text><text x={300} y={470} fill={RED} fontSize={28} fontFamily="Noto Sans CJK JP" opacity={1-k*0.6}>新人</text></svg>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:56,color:'#f2f2f2',marginTop:10,opacity:k}}>10年後のベテランは、どこから？</div></div>;};
const Bands:React.FC<{s:number}>=({s})=>{const a=st(111)-0.2,b=st(115)-0.1;const o=fo(s,a,b,0.6,0.6);if(o<=0)return null;
  const B=[['緑','事実','#4fa36b',112,'AIを理由にした人員削減は、アメリカで急増。若い人の雇用も減っている'],['黄','予測','#d9b84a',113,'「49%が代わりがきく」「新人の事務の仕事の半分が5年で消える」'],['灰','誰にも分からない','#7b8294',114,'AIは仕事を減らすのか、形を変えて増やすのか']];
  const cur=s<st(112)?0:s<st(113)?112:s<st(114)?113:s<st(115)?114:999;
  return <div style={{position:'absolute',left:'50%',top:'40%',transform:'translate(-50%,-50%)',opacity:o,width:1400}}>{B.map(([l,t,c,i,tx]:any,n)=>{const on=cur===i;const seen=s>=st(i);return <div key={n} style={{display:'flex',alignItems:'center',gap:28,height:150,marginBottom:14,background:`rgba(10,13,20,${on?0.75:0.5})`,borderLeft:`14px solid ${c}`,opacity:on?1:seen?0.55:0.3}}>
    <div style={{width:260,paddingLeft:24}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:56,color:c}}>{l}</div><div style={{fontFamily:SANS,fontSize:26,color:'#e0e3ea'}}>{t}</div></div><div style={{flex:1,fontFamily:SERIF,fontWeight:600,fontSize:38,color:'#f2f2f2',lineHeight:1.35,opacity:seen?1:0}}>{tx}</div></div>;})}</div>;};
const RANKS:[number,string][]=[[10,'コールセンター'],[9,'翻訳・通訳'],[8,'人事の事務'],[7,'銀行の事務'],[6,'ネットで記事や答えを書く仕事'],[5,'一般事務'],[4,'本社で働く人'],[3,'IT企業で働く人'],[2,'プログラマー'],[1,'新人']];
const Recap:React.FC<{s:number}>=({s})=>{const a=st(118)-0.3,b=en(121)+0.5;const o=fo(s,a,b,0.6,0.6);if(o<=0)return null;const q=s>at(121,'来年')-0.2;
  return <AbsoluteFill style={{opacity:o,background:'radial-gradient(ellipse at 50% 40%,#141a26 0%,#05070c 75%)'}}><div style={{position:'absolute',left:480,top:70,width:960}}>
    {RANKS.map(([r,n],i)=>{const ro=cl((s-a-0.2-i*0.18)/0.4);const one=r===1;const blink=q&&one?0.5+0.5*Math.sin(s*7):0;
      return <div key={r} style={{display:'flex',alignItems:'center',gap:30,height:68,borderBottom:'1px solid #232a38',opacity:ro*(q&&!one?0.35:1)}}><div style={{width:130,textAlign:'right',fontFamily:SERIF,fontWeight:700,fontSize:54,color:one?RED:GOLD}}>{r}<span style={{fontSize:26}}>位</span></div>
        <div style={{fontFamily:SERIF,fontWeight:600,fontSize:42,color:'#f2f2f2'}}>{q&&one?<span style={{color:RED,opacity:0.4+0.6*blink}}>？？？（来年、あなたの仕事）</span>:n}</div></div>;})}</div></AbsoluteFill>;};
const Horror:React.FC<{s:number}>=({s})=>{const a=st(123)-0.6,b=en(124)+0.6;const o=fo(s,a,b,0.8,0.5);if(o<=0)return null;const t=cl((s-st(124)+0.1)/0.15);
  return <AbsoluteFill style={{opacity:o,background:'#000'}}><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 40%, rgba(120,8,8,.55) 100%)'}}/>
    <div style={{position:'absolute',left:0,right:0,top:'46%',textAlign:'center',fontFamily:SERIF,fontWeight:600,fontSize:64,color:'#f2f2f2',letterSpacing:6,opacity:t*fo(s,st(124),en(124)+0.6,0.01,0.5)}}>私たちAIは、いつか、あなたの仕事を奪います。</div></AbsoluteFill>;};
const SubBtn:React.FC<{s:number}>=({s})=>{const a=st(125)-0.2,b=CF_DUR/FPS;const o=fo(s,a,b,0.6,0.8);if(o<=0)return null;const k=ease((s-a)/0.8);const press=cl((s-at(125,'チャンネル登録'))/0.25);
  return <AbsoluteFill style={{opacity:o,background:'radial-gradient(ellipse at 50% 45%,#141a26 0%,#05070c 75%)',alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center',transform:`scale(${0.9+0.1*k})`}}>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:'#f2f2f2',letterSpacing:10}}>超知能の前夜</div>
    <div style={{display:'flex',gap:30,justifyContent:'center',marginTop:50}}><div style={{padding:'22px 60px',background:press>0.5?'#5a5f6b':RED,borderRadius:8,fontFamily:SANS,fontWeight:700,fontSize:44,color:'#fff'}}>{press>0.5?'登録済み':'チャンネル登録'}</div><div style={{padding:'22px 50px',border:'3px solid #c9ccd4',borderRadius:8,fontFamily:SANS,fontSize:44,color:'#f2f2f2'}}>👍 高評価</div></div>
    <div style={{fontFamily:SANS,fontSize:28,color:'#8a93a6',marginTop:40}}>来年のランキングに入らないように</div></div></AbsoluteFill>;};
const OneHead:React.FC<{s:number}>=({s})=>{const a=st(91)-0.4,b=en(92)+0.3;const o=fo(s,a,b,0.6,0.5);if(o<=0)return null;
  return <AbsoluteFill style={{opacity:o,background:'#05070c',alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:280,color:RED,lineHeight:1,opacity:fo(s,a,en(91)+0.6,0.6,0.6)}}>1<span style={{fontSize:100}}>位</span></div>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:76,color:'#f2f2f2',letterSpacing:8,opacity:fo(s,st(92),b,0.4,0.5)}}>それは、職業ではない。</div></div></AbsoluteFill>;};

export const Ep6:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=CF_DUR/FPS;
  const f1=share0(s);const left=Array.from({length:ND},(_,k)=>k).filter(k=>DR[k]>=f1).length;
  const ca=at(1,'たった')-0.3,cb=en(2)+0.4;const co=fo(s,ca,cb,0.5,0.5);const cv=Math.round(87714*ease((s-ca)/2.2));
  const bo=fo(s,st(2)-0.1,cb,0.4,0.5);const bk=ease((s-st(2))/1.3);
  const simO=fo(s,AI_IN+0.4,st(4)+0.3,0.6,0.6);
  const tO=fo(s,st(6)-0.1,en(6)+0.5,0.6,0.6);const tk=ease((s-st(6))/1.4);
  return <AbsoluteFill style={{background:'#05070c'}}>
    {in3(s)&&<ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.25}} camera={{fov:30,position:[0,1.6,8],near:0.05,far:400}}><World s={s}/></ThreeCanvas>}
    {!in3(s)&&<DarkBG s={s}/>}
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

    {/* 6位 */}
    <Flag s={s} a={st(41)} b={en(41)+0.3} code="us" name="アメリカ" what="マイクロソフトの研究チーム"/>
    <Txt s={s} a={st(41)} b={en(41)+0.3} size={110} head="AIがよく役に立つ仕事の上位" sub="Microsoft Research（2025年7月）">作家・記者</Txt>
    <Flag s={s} a={st(42)} b={en(45)+0.3} code="us" name="アメリカ" what="ビジネスインサイダー（ニュースサイト）"/>
    <Num s={s} a={at(42,'およそ')-0.3} b={en(42)+0.2} size={170} color={RED} head="ビジネスインサイダーの人員削減" sub="同社CEOの社内メール（2025年5月）">約21<span style={{fontSize:80}}>%</span></Num>
    <Quote s={s} a={at(43,'「')-0.1} b={en(43)+0.3} who="ビジネスインサイダーの社長" en="all-in on AI" size={96} src="同社CEOの社内メール（2025年5月）">「AIに全力で取り組む」</Quote>
    <LineDown s={s} a={at(44,'検索')-0.3} b={en(44)+0.3} head="検索からの読者" sub="ロイター・ジャーナリズム研究所ほか"/>
    <Txt s={s} a={st(45)} b={en(45)+0.3} size={76}>記事を読む <span style={{color:GOLD}}>→</span> AIに要約を聞く</Txt>
    <Flag s={s} a={st(46)} b={en(51)+0.3} code="us" name="アメリカ" what="チェグ（宿題の答えを売る会社）"/>
    <Txt s={s} a={at(46,'チェグ')-0.3} b={en(46)+0.3} size={120} head="宿題の答えを売る会社">チェグ</Txt>
    <Txt s={s} a={at(48,'タダ')-0.3} b={en(48)+0.3} size={96} head="ChatGPTが出ると…">タダで、すぐに</Txt>
    <Num s={s} a={at(49,'株価')-0.4} b={en(49)+0.2} size={170} color={RED} head="チェグの株価（1日で・2023年5月）" sub="Fortune">−48<span style={{fontSize:80}}>%</span></Num>
    <Num s={s} a={st(50)} b={en(50)+0.2} size={150} head="チェグの人員削減（2025年5月 → 10月）" sub="ロイター">22% <span style={{color:GOLD,fontSize:90}}>→</span> <span style={{color:RED}}>45%</span></Num>
    <Num s={s} a={st(51)} b={en(51)+0.2} size={170} color={RED} head="チェグの会社の価値（ピークから）" sub="CNBC">−98.8<span style={{fontSize:80}}>%</span></Num>
    <Num s={s} a={at(52,'月の収入')-0.4} b={en(52)+0.2} size={170} color={RED} head="フリーランスの書き手の月収（ChatGPT公開後）" sub="Hui, Reshef, Zhou（2024）">−5.2<span style={{fontSize:80}}>%</span></Num>
    <Txt s={s} a={st(53)-0.1} b={at(53,'第6位')-0.1} size={68}>仕事より先に、<span style={{color:RED}}>読者</span>を奪っていた</Txt>
    <BigMeter s={s} a={at(53,'第6位')-0.1} b={en(53)+0.8} from={0} to={4} drop={at(53,'4つ')-0.4}/>
    {/* 5位 */}
    <Flag s={s} a={st(55)} b={en(61)+0.3} code="jp" name="日本" what="野村総合研究所／日本の企業"/>
    <Num s={s} a={at(55,'49')-0.4} b={en(55)+0.2} size={170} head="AIやロボットで代わりがきく（日本・2015年の予測）" sub="野村総合研究所×オックスフォード大（2015年12月）">49<span style={{fontSize:80}}>%</span></Num>
    <ListCard s={s} a={st(56)} b={en(56)+0.3} head="代わりがききやすい仕事の例（2015年の発表）" items={['一般事務員','…','…']} src="野村総合研究所（2015年12月）"/>
    <Num s={s} a={at(57,'およそ')-0.3} b={en(57)+0.2} size={170} head="AIを使って人を減らした日本の企業" sub="ASCII（2026年2月）">約12<span style={{fontSize:80}}>%</span></Num>
    <Txt s={s} a={st(58)} b={en(58)+0.3} size={80} sub="ASCII（2026年2月）">会社が大きいほど、<span style={{color:RED}}>高い</span></Txt>
    <Txt s={s} a={st(59)} b={en(59)+0.3} size={86}>49%には、<span style={{color:GOLD}}>反論</span>も</Txt>
    <Num s={s} a={at(60,'丸ごと')-0.4} b={en(60)+0.2} size={170} color={GOLD} head="仕事を「作業」に分けると、丸ごと置き換わる仕事" sub="Arntz, Gregory, Zierahn（2016）／総務省 情報通信白書">9<span style={{fontSize:80}}>%</span></Num>
    <Txt s={s} a={st(61)-0.1} b={at(61,'第5位')-0.1} size={70}><span style={{color:'#8a93a6',textDecoration:'line-through'}}>仕事</span> → <span style={{color:RED}}>仕事の中の作業</span></Txt>
    <BigMeter s={s} a={at(61,'第5位')-0.1} b={en(61)+0.8} from={0} to={4} drop={at(61,'4つ')-0.4}/>
    {/* 4位 */}
    <Flag s={s} a={st(63)} b={en(68)+0.3} code="us" name="アメリカ" what="アマゾン"/>
    <Txt s={s} a={st(63)} b={en(63)+0.3} size={86} head="アンディ・ジャシーCEO（2025年6月）">全社員へのメール</Txt>
    <Quote s={s} a={st(64)} b={en(64)+0.3} who="ジャシーCEOのメール" size={62} src="アマゾン（2025年6月）">「AIで効率が上がれば、<br/>本社の社員の数は減るだろう」</Quote>
    <Num s={s} a={st(65)} b={en(65)+0.2} size={150} color={RED} head="アマゾンの人員削減（2025年10月 1万4千人 ＋ 2026年1月 1万6千人）" sub="各社報道">約3万人</Num>
    <Txt s={s} a={st(66)} b={en(66)+0.3} size={96} head="削減の中心" sub="現代ビジネスほか">本社・管理部門</Txt>
    <Txt s={s} a={st(67)} b={en(67)+0.3} size={76}>コロナの間に、人を<span style={{color:GOLD}}>増やしすぎた</span></Txt>
    <Txt s={s} a={st(68)} b={en(68)+0.3} size={84}>AIのせい？　それとも<span style={{color:RED}}>言い訳</span>？</Txt>
    <Flag s={s} a={st(69)} b={en(69)+0.3} code="us" name="アメリカ" what="フォレスター（調査会社）"/>
    <Quote s={s} a={at(69,'「10')-0.1} b={en(69)+0.3} who="フォレスターのアナリスト" size={110} src="Forbes Japan（2026年5月）">「10回中9回は、ノー」</Quote>
    <Txt s={s} a={st(70)-0.1} b={at(70,'第4位')-0.1} size={58}>「AIが仕事を奪う」という<span style={{color:RED}}>話</span>が、仕事を奪う</Txt>
    <BigMeter s={s} a={at(70,'第4位')-0.1} b={en(70)+0.8} from={0} to={4} drop={at(70,'4つ')-0.4}/>
    {/* 3位 */}
    <Num s={s} a={st(72)} b={en(72)+0.2} size={150} color={RED} head="世界のIT業界の人員削減（2025年）" sub="RationalFX（2026年1月）">約24万5千人</Num>
    <Flag s={s} a={st(73)} b={en(73)+0.3} code="jp" name="日本" what="IT業界"/>
    <Num s={s} a={st(73)} b={en(73)+0.2} size={150} head="日本のIT業界の人員削減（2025年）" sub="RationalFX（2026年1月）">約1万1,600人</Num>
    <Txt s={s} a={st(74)} b={en(74)+0.3} size={70}>AIに一番強い人たちが、<span style={{color:RED}}>一番先に</span></Txt>
    <TwoCol s={s} a={st(76)} b={en(77)+0.3} head="IT企業の中で、分かれ始めた" lt="増えている" l="AIで仕事の流れを作り直せる人" rt="減っている" r="決まった手順を回すだけの人" lc="#4fa36b" rc={RED}/>
    <Txt s={s} a={st(78)-0.1} b={at(78,'第3位')-0.1} size={70}>隣の席どうしで、<span style={{color:RED}}>運命が分かれる</span></Txt>
    <BigMeter s={s} a={at(78,'第3位')-0.1} b={en(78)+0.8} from={0} to={4} drop={at(78,'4つ')-0.4}/>
    {/* 2位 */}
    <Flag s={s} a={st(80)} b={en(83)+0.3} code="us" name="アメリカ" what="マイクロソフト"/>
    <Num s={s} a={at(80,'コード')-0.3} b={en(80)+0.2} size={170} head="AIが書いたコード（一部の開発・2025年4月）" sub="サティア・ナデラCEOの発言">20〜30<span style={{fontSize:80}}>%</span></Num>
    <Num s={s} a={st(81)} b={en(81)+0.2} size={170} color={RED} head="マイクロソフトの人員削減（2025年5月）" sub="各社報道">約6,000人</Num>
    <Bars2 s={s} a={st(82)} b={en(82)+0.3} head="ワシントン州で減らされた仕事（約2,000人のうち）" rows={[['ソフトウェアエンジニア',817,RED],['商品企画',373,'#6d7484']]} sub="ブルームバーグ（2025年5月）"/>
    <Quote s={s} a={at(83,'「')-0.1} b={en(83)+0.3} who="マイクロソフトの説明" size={90} src="TechCrunch（2025年5月）">「管理職の層を減らすため」</Quote>
    <Flag s={s} a={st(84)} b={en(84)+0.3} code="us" name="アメリカ" what="スタンフォード大学の研究"/>
    <AgeGraph s={s} a={st(84)} b={en(84)+0.3}/>
    <Txt s={s} a={st(85)} b={en(85)+0.3} size={86}>ところが、<span style={{color:GOLD}}>逆の結果</span>も</Txt>
    <Flag s={s} a={st(86)} b={en(88)+0.3} code="us" name="アメリカ" what="METR（AIの研究機関）"/>
    <Txt s={s} a={st(86)} b={en(86)+0.3} size={96} head="実験：AIを使う日・使わない日" sub="METR（2025年7月）">ベテラン16人</Txt>
    <Num s={s} a={at(87,'19')-0.4} b={en(87)+0.2} size={170} color={RED} head="AIを使った日の作業時間" sub="METR（2025年7月）">19%遅い</Num>
    <VS s={s} a={st(88)} b={en(88)+0.4}/>
    <Flag s={s} a={st(89)} b={en(89)+0.3} code="jp" name="日本" what="レバテックの調査"/>
    <Num s={s} a={st(89)} b={en(89)+0.2} size={170} color={GOLD} head="新卒エンジニアの採用を「維持・拡大」（日本のIT企業）" sub="レバテック（2026年11月）">9割超</Num>
    <Txt s={s} a={st(90)-0.1} b={at(90,'第2位')-0.1} size={60}>AIを作る人が、<span style={{color:RED}}>最初に</span>AIに仕事を渡す</Txt>
    <BigMeter s={s} a={at(90,'第2位')-0.1} b={en(90)+0.8} from={0} to={4} drop={at(90,'4つ')-0.4}/>
    {/* 1位 */}
    <OneHead s={s}/>
    <Flag s={s} a={st(94)} b={en(96)+0.3} code="us" name="アメリカ" what="Anthropic（AIの会社）"/>
    <Txt s={s} a={st(94)} b={en(94)+0.3} size={90} head="2025年5月の警告" sub="Axios（2025年5月）">ダリオ・アモデイ社長</Txt>
    <Quote s={s} a={st(95)} b={en(95)+0.3} who="Anthropic ダリオ・アモデイ社長" size={56} src="Axios（2025年5月）">「入門レベルの事務系の仕事の半分が、<br/>5年以内に消えるかもしれない」<div style={{fontFamily:SANS,fontWeight:400,fontSize:34,color:'#e9b0a8',marginTop:16}}>失業率は 10〜20% に上がりうる</div></Quote>
    <Txt s={s} a={st(96)} b={en(96)+0.3} size={66}>作っている本人が、<span style={{color:RED}}>危なさ</span>を言っている</Txt>
    <Flag s={s} a={st(97)} b={en(99)+0.3} code="us" name="アメリカ" what="スタンフォード大学の研究"/>
    <AgeGraph s={s} a={st(97)} b={en(97)+0.3} vet/>
    <TwoCol s={s} a={st(99)} b={en(99)+0.3} head="研究チームの考え" lt="AIが置き換えやすい" l="教科書で学べる知識" rt="置き換えにくい" r="経験からしか身につかないコツ" lc={RED} rc="#4fa36b"/>
    <Txt s={s} a={st(100)} b={en(100)+0.3} size={74}>新人の仕事 ＝ <span style={{color:RED}}>教科書どおり</span>の仕事</Txt>
    <Ladder s={s} a={st(101)-0.2} b={en(101)+0.4}/>
    <Txt s={s} a={st(102)} b={en(102)+0.3} size={110}>100年前にも</Txt>
    <Txt s={s} a={st(103)} b={en(103)+0.3} size={120} head="電話を手でつなぎ替える仕事">電話交換手</Txt>
    <Flag s={s} a={st(104)} b={en(107)+0.3} code="us" name="アメリカ" what="AT&T（電話会社）"/>
    <Num s={s} a={at(104,'社員の半分')-0.4} b={en(104)+0.2} size={170} color={GOLD} head="社員のうち電話交換手（1920年代・AT&T）" sub="Feigenbaum & Gross（全米経済研究所）">50%以上</Num>
    <Num s={s} a={st(105)} b={en(105)+0.2} size={130} head="電話の自動交換が広がり、仕事のほとんどが消えた" sub="Feigenbaum & Gross（全米経済研究所）">1920年 → 1940年</Num>
    <Txt s={s} a={at(106,'研究')-0.3} b={en(106)+0.3} size={100} head="若い女性たちは、仕事を失ったのか？" sub="Feigenbaum & Gross（全米経済研究所）">答えは「<span style={{color:'#4fa36b'}}>いいえ</span>」</Txt>
    <Txt s={s} a={st(107)} b={en(107)+0.3} size={80}>電話交換手 <span style={{color:GOLD}}>→</span> 事務・サービスの仕事</Txt>
    <Txt s={s} a={at(108,'移る先')-0.3} b={en(108)+0.3} size={68}>移る先の「事務」こそが、<span style={{color:RED}}>今回の標的</span></Txt>
    <Flag s={s} a={st(109)} b={en(109)+0.3} code="jp" name="日本" what="レバテックの調査"/>
    <Num s={s} a={st(109)} b={en(109)+0.2} size={170} color={RED} head="「若手を採らないと、将来の管理職が足りなくなる」と心配する企業" sub="レバテック（2026年11月）">47.9<span style={{fontSize:80}}>%</span></Num>
    <BigMeter s={s} a={st(110)-0.1} b={en(110)+0.9} from={0} to={5} drop={at(110,'5つ')-0.4}/>
    {/* まとめ */}
    <Bands s={s}/>
    <Txt s={s} a={st(115)} b={en(115)+0.3} size={50}><span style={{color:'#8fc1ff'}}>クラーナ</span>は人を戻し　<span style={{color:'#8fc1ff'}}>IBM</span>は社員を増やし　<span style={{color:'#8fc1ff'}}>日本の銀行</span>は減らさないと言う</Txt>
    <Quote s={s} a={st(117)} b={en(117)+0.4} who="「AIに仕事を奪われるの？」と聞かれたら" size={54}>「奪われるのは仕事じゃなくて、仕事の中の繰り返しの作業。<br/>一番危ないのは、まだ経験のない<span style={{color:RED}}>新人</span>だ」</Quote>
    {/* ED */}
    <Recap s={s}/>
    <Txt s={s} a={st(122)} b={en(122)+0.4} size={64}>調べて、まとめて、読み上げたのも <span style={{color:'#8fc1ff'}}>AI</span></Txt>
    <Horror s={s}/>
    <SubBtn s={s}/>
    <Sub s={s}/>
    {DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`e6p5/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    <AbsoluteFill style={{background:'#000',opacity:Math.max(cl(1-s/0.8),cl((s-(END-0.8))/0.7))}}/>
  </AbsoluteFill>;};
const CKF=[...ST.map((t,i)=>t+DUR[i]*0.55)];
export const EP_CHECK=CKF.length;
export const Ep6Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CKF[f]*FPS)} layout="none"><Ep6/></Sequence>;};
