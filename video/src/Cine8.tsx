// 8本目 本編：「最初の24時間」の続き。日めくりで進む年表×シネマ
import React,{useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill,useCurrentFrame,useVideoConfig,Audio,staticFile,Sequence,Img,getStaticFiles,OffthreadVideo} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {Grain,glowTex,Glow,Room} from './LS';
import {FLAG} from './LSF';
import DURS from './c8dur.json';

const FPS=30;const GAP=12;const LEAD=3.2;
const MONO='"DejaVu Sans Mono","Menlo",monospace';const SERIF='"Noto Serif CJK JP","Hiragino Mincho ProN",serif';const SANS='"Noto Sans CJK JP","Hiragino Sans",sans-serif';
const GOLD='#d9b46a';const RED='#e2554a';const BLUE='#8fc1ff';
export const T=[
'超知能が生まれても、給料日は来ます。最初のうちは。',
'前回、超知能アカツキが生まれてからの24時間を追いかけました。ミサイルも停電もなく、世界はいつもと同じ一日でした。',
'今日はその続きです。2日目から、1年後まで。',
'追いかけるのは、反乱でも戦争でもありません。あなたの給料です。',
'先に結論のヒントを言っておきます。世界は、人類史上いちばん豊かになります。なのに、あなたの口座には、それが届かないかもしれない。',
'豊かになるのに、給料が消える。そんなことが本当に起きるのか。歴史には、もう一度起きた記録があります。',
'見ながら考えてください。1年後、人間に残る仕事は何なのか。最後に、ひとつだけ答えを出します。',
'超知能が生まれた後、人間の経済と働き方はどう変わるのか。',
'2日目の朝。ハヤトは夜勤明けで、ニュースを見ています。「アカツキ、一般公開。月額3000円」。',
'ハヤトの話は、ここまでにしておきます。続きは最後に。ここからは、現実の話です。',
'超知能が生まれた翌日、会社は誰をクビにするのか。答えは、誰もクビにしません。',
'減るのは、まだ座っていない人の席です。来年の新人の募集が、静かに止まります。',
'これは予言ではありません。もう数字に出ています。',
'スタンフォード大学の研究チームは、給料計算の会社ADPの記録で、何百万人もの働き方を追いました。',
'AIの影響を受けやすい仕事で、22歳から25歳の雇用が、比べる相手より19%少なくなっていました。2026年6月時点です。',
'1年前は15%でした。差は、広がっています。',
'一方、同じ仕事でもベテランには、こうした差は見られません。',
'理由はこう考えられています。教科書に書ける知識は、AIが持っている。書けないコツは、まだベテランの頭の中にある。',
'つまり、新人がやっていた仕事から、先に消えていく。',
'困るのは、ベテランも最初は新人だったことです。新人が育たない会社には、10年後のベテランもいません。',
'研究者たちも、これはまだ原因とは言い切れない、と書いています。ただ、炭鉱のカナリアという題を付けました。',
'炭鉱で、人より先に倒れて危険を知らせる鳥。一番弱いところから、先に倒れます。',
'誕生から1週間。最初に変わるのは、物の値段ではありません。仕事の値段です。',
'ここで、物差しを1本お渡しします。値札です。同じ仕事を、人に頼むといくら。AIに頼むといくら。',
'AIの値段は、すでにとんでもない速さで下がっています。',
'同じ賢さのAIを使う料金は、毎年およそ10分の1になってきました。2021年から3年で、およそ1000分の1です。',
'体感で言うと、1000円のランチが、3年後に1円になった。それが毎年続いている、ということです。',
'人の給料は、こうはなりません。家賃も食費も、10分の1にはならないからです。',
'値札がここまで離れると、会社の会議で出る質問は、ひとつだけになります。「それ、人がやる理由ありますか」。',
'ちなみに、この質問を一番うまく作れるのも、AIです。',
'誕生から1ヶ月。ここで、昔話をひとつします。主人公は、馬です。',
'1918年、アメリカの農場には、馬とラバが2670万頭いました。人類の歴史で一番多い時です。',
'馬は優秀な働き手でした。畑を耕し、荷物を運び、町じゅうを走った。',
'そこにトラクターが来ます。さて、クイズです。40年後の1960年、農場の馬は何頭になっていたでしょう。',
'3つ数える間に考えてください。',
'答えは、Cです。300万頭を切りました。9頭いたら、8頭がいなくなった計算です。',
'馬のエサを作るための畑も、9300万エーカーから500万エーカーに減りました。北海道の4倍以上の広さが、いらなくなったんです。',
'馬が怠けたわけではありません。働き手として、値段で負けたんです。',
'ノーベル賞を取った経済学者のレオンチェフは、この馬の話を、人間の労働者に重ねて警告しました。',
'当時は、人間は馬とは違う、と笑われました。人間は新しい仕事を見つけられるからです。実際、これまではずっとそうでした。',
'問題は、超知能が、新しい仕事を見つけるのも人間より得意だということです。',
'誕生から3ヶ月。ここで反対の意見も聞いておきましょう。機械が来ても、仕事は増えてきたじゃないか、という意見です。',
'もうひとつクイズです。アメリカでATMが広まったあと、銀行の窓口係は増えたでしょうか。減ったでしょうか。',
'答えは、増えました。1970年に約30万人。2010年には約60万人。倍です。',
'ATMのおかげで支店を安く作れるようになり、支店がたくさん増えたからです。窓口係は、お金を数える係から、相談に乗る係になりました。',
'病院でも同じことが起きています。2016年、AI研究の第一人者ヒントンは、放射線科医の育成はもうやめるべきだと言いました。画像を読む仕事は、AIの方がうまくなるからです。',
'10年後。アメリカの放射線科医は、足りなくなっていました。研修医の枠は過去最多。平均年収は、約57万ドル。8000万円を超えます。',
'AIで検査が速く安くなると、検査そのものが増えた。19世紀、蒸気機関の燃費が良くなったら石炭がもっと使われた、という話と同じ形です。',
'では、超知能でも大丈夫なのか。ここに、ひとつだけ違いがあります。',
'ATMができたのは、お金を出すことだけでした。だから人は、相談の方へ移れた。',
'超知能は、相談もできます。移る先の仕事にも、もう先に座っています。',
'実は窓口係の話にも続きがあります。スマホで銀行が使えるようになると、2022年には約36万人まで減りました。最初の機械は人を増やした。次の機械が、減らしたんです。',
'誕生から半年。世界の工場と研究所は、24時間止まらずに動いています。',
'新しい薬、新しい材料、新しいソフト。物は増え、値段は下がる。ここだけ聞くと、天国です。',
'でも、お金の通り道を見てください。',
'昔は、会社が稼いだお金の多くが、給料として人に流れていました。働く人がいないと、何も作れなかったからです。',
'超知能の会社では、稼いだお金は、計算機と電気と、持ち主のところへ流れます。',
'その電気の量も、桁が違います。国際エネルギー機関の予測では、世界のデータセンターの電力は、2030年に今の約2倍。日本全体が使う電気より、少し多いくらいになります。',
'人に払う給料の代わりに、機械に払う電気代。お金の行き先が変わります。',
'これは一度、起きたことがあります。200年前のイギリス、産業革命です。',
'1780年から1840年まで、ひとりあたりの生産は約46%増えました。ところが労働者の実質賃金は、約12%しか増えていない、という推計があります。',
'豊かさは工場の持ち主に流れ、労働者は60年間、取り残されました。経済学では、これをエンゲルスの停滞と呼びます。',
'60年は、働く人の一生とほぼ同じ長さです。後から賃金は上がりましたが、それを受け取ったのは、孫の世代でした。',
'超知能の場合、後から賃金が上がる理由が、まだ見つかっていません。',
'誕生から9ヶ月。給料が来ないなら、誰かが配ればいい。そう考える人が出てきます。',
'実は、AIの会社の社長本人が、この計算をしています。OpenAIのサム・アルトマンは2021年、会社と土地の価値に毎年2.5%の税をかけ、全員に配る案を書きました。',
'10年後には、アメリカの大人ひとりに、毎年約1万3500ドル。今のお金で200万円ほどです。',
'配る実験も、もう行われています。アルトマンが資金を出した研究では、3000人に毎月1000ドルを3年間配りました。',
'結果。受け取った人は、働く時間が、週に1時間20分ほど減りました。1日に直すと、約11分です。',
'使い道は、家賃、交通費、食べ物。暮らしの土台に消えていきました。',
'アラスカ州では1982年から、石油のもうけを州民に配っています。2025年は、ひとり1000ドルでした。',
'1000ドル。超知能のいる世界では、それで1年は暮らせません。配るお金で生きる人が、配る側に「もう少し」と頼む。その頼み方を考えるのも、たぶんAIです。',
'ちなみに、働かないことは、悪いことばかりでもありません。北海道大学の研究では、アリの巣には、ほとんど働かないアリが2〜3割いました。',
'働き者だけの巣は、みんな同時に疲れて、続かなくなった。働かないアリは、みんなが疲れた時の控えだったんです。',
'問題は、超知能は疲れないということです。控えは、出番が来ないまま控え続けることになります。',
'誕生から1年。日めくりは、最後の1枚です。',
'1930年、経済学者ケインズは予言しました。100年後、孫の世代は、1日3時間、週15時間働けば足りるようになる。',
'約束の100年後は、2030年。あと4年です。',
'当たりそうなのは、半分だけかもしれません。働く時間は減る。ただし、選んで減らすのではなく、仕事の方がなくなる。',
'では、最初の問いに戻ります。1年後、人間に残る仕事は何か。',
'手を使う仕事は、少し長く残ります。ロボットの体は、頭ほど速く作れないからです。配管工や介護、大工さん。',
'人が人に頼みたい仕事も残ります。弦楽四重奏は、200年前も今も、4人で弾きます。',
'そして、最後まで残りそうな仕事が、ひとつあります。',
'責任を取る係です。',
'AIは間違えても、刑務所に入れません。謝罪会見で頭を下げることもできません。だから書類の最後に、人間のハンコが要ります。',
'中身を読めなくても、押せばいい。読んでも、たぶん分からないからです。',
'ここで、今日の話を色分けしておきます。',
'緑は事実。若い人の雇用の差、AIの値段の下がり方、馬、窓口係、放射線科医、お金を配る実験。全部、記録があります。',
'黄色は、話が先に走っているところ。誕生から1年でここまで進む、という速さです。研究所で賢くなっても、工場や法律が追いつくには時間がかかる、と考える研究者は多くいます。',
'灰色は、誰にも分からないこと。超知能の後に、新しい仕事がどれだけ生まれるかです。人類は今まで、毎回見つけてきました。今回もそうかもしれません。',
'1年後。ハヤトは、まだデータセンターで働いています。',
'夜勤の設備担当は、ハヤトひとりになりました。仕事は前より楽です。冷却も点検も、アカツキが全部やってくれます。',
'ハヤトの仕事は、ひとつだけ。毎朝、日報の最後にハンコを押すことです。「異常なし」。',
'前の日、日報を書いたのは、アカツキでした。',
'最初に、給料日は来ますと言いました。最初のうちは、と。',
'ひとつ言い直します。給料日は来ます。あなたが、ハンコを押している限りは。',
'今日あなたがした仕事のうち、あなたにしかできなかったものは、何割ありましたか。',
'それを一番正確に知っているのは、あなたの上司ではありません。あなたが毎日、相談しているAIです。',
'1年後、この動画の答え合わせをしに戻ってきます。あなたの仕事に何が起きたか、コメントで予想を残しておいてください。チャンネル登録しておけば、答え合わせの日に、ちゃんと届きます。',
'超知能は、まだ生まれていません。今日は、まだ前の日です。',
];
// 実際の音声の長さ（Macで作った durations.json）。無ければ文字数から見積もる
const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(2.2,t.length*0.148+0.5));
const PRE:{[k:number]:number}={8:0.6,9:1.0,10:0.3,11:0.6,13:0.4,21:0.4,22:0.3,23:1.2,29:0.3,31:1.2,35:0.2,36:0.4,42:1.2,45:0.3,50:0.9,53:1.2,55:0.3,60:0.5,65:1.2,69:0.4,73:0.5,76:1.2,84:0.6,85:0.4,87:1.0,91:1.2,95:0.8,97:0.9,98:0.5,100:0.9};
const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=PRE[i+1]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C8_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+4.0)*FPS);
const st=(i:number)=>ST[i-1];const en=(i:number)=>ST[i-1]+DUR[i-1];
const at=(i:number,sub:string)=>{const t=T[i-1];const k=t.indexOf(sub);return st(i)+DUR[i-1]*(k<0?0:k/t.length);};
const cl=(x:number)=>Math.max(0,Math.min(1,x));const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
const rnd=(x:number)=>{const v=Math.sin(x*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const V=(x:number,y:number,z:number)=>new THREE.Vector3(x,y,z);

// ================= 場所 =================
// A：机（給料明細・壁の時計・日めくり） B：ハヤトの部屋 C：オフィスの床 D：炭鉱
const A=V(0,0,0);const B=V(26,0,6);const C0=V(0,0,-40);const D0=V(0,0,-150);
const E0=V(120,0,-40);const F0=V(0,0,-300);const G0=V(120,0,-300);const H0=V(0,0,-450);const L0=V(120,0,-450);const I0=V(0,0,-600);const J0=V(120,0,-600);const K0=V(0,0,-750);
const CLOCK=V(-0.9,2.05,-1.55);const CAL=V(0.95,1.95,-1.55);const SLIP=V(0.05,0.79,0.05);
const PHONE=B.clone().add(V(0.3,0.74,0.25));
// オフィスの席：手前2列＝新人の席、奥＝ベテランの席
type Desk={p:THREE.Vector3,row:number};
const DESKS:Desk[]=[];{for(let j=0;j<16;j++)for(let i=0;i<8;i++)for(const sd of [-1,1])DESKS.push({p:V(sd*(1.6+2*i),0,C0.z-j*2.4),row:j});}
const ND=DESKS.length;
const NEWROWS=2;
// 新人の席は、最初は暖かい小さな明かり（募集中）。12行目で静かに消える
const seatOn=(k:number,s:number)=>{const d=DESKS[k];const tOn=at(10,'ここからは')+(d.row/16)*1.6+rnd(k)*0.4;if(s<tOn)return 0;
  if(d.row<NEWROWS){const tOff=at(12,'来年')+rnd(k*3)*1.6+d.row*0.3;return s<tOff?0.5:Math.max(0,0.5-(s-tOff)*1.5);}
  // 20行目：10年後、奥のベテランの席が1つずつ暗くなる
  const t20=at(20,'新人が育たない')+0.2;const order=rnd(k*7.7);if(d.row>=10&&s>t20+order*2.6)return Math.max(0,1-(s-(t20+order*2.6))*3);
  return 1;};

// ================= カメラ =================
type K=[number,THREE.Vector3,THREE.Vector3,number];
const KEYS:K[]=[
  [0,V(0.6,1.35,1.6),V(0.05,0.8,0.0),26],
  [st(1)+0.4,V(0.35,1.22,0.95),SLIP.clone(),30],
  [en(1)+0.2,V(0.3,1.18,0.85),SLIP.clone(),30],
  [st(2)+0.6,V(0,1.45,1.6),CLOCK.clone().add(V(0,-0.1,0)),30],
  [at(2,'ミサイル')+0.2,V(0.2,1.6,1.3),CLOCK.clone().add(V(0.5,-0.1,0)),30],
  [st(3)+0.4,V(0.75,1.7,0.9),CAL.clone(),30],
  [en(3),V(0.8,1.75,0.6),CAL.clone(),28],
  [st(4)+0.8,V(0.25,1.25,0.85),SLIP.clone(),30],
  [en(4)+0.3,V(0.3,1.5,1.4),SLIP.clone().add(V(0,0.1,0)),34],
  [en(7),V(-0.8,2.2,2.6),V(0,0.8,-0.5),40],
  [st(9)-0.6,B.clone().add(V(2.4,2.6,4.6)),B.clone().add(V(0.1,0.6,-0.4)),40],
  [st(9)+2.2,B.clone().add(V(1.1,1.35,1.6)),PHONE.clone(),34],
  [en(9),B.clone().add(V(0.9,1.25,1.3)),PHONE.clone(),32],
  [st(10)+0.8,B.clone().add(V(-1.6,1.8,0.2)),B.clone().add(V(-4,1.6,-1.2)),40],
  [at(10,'ここからは')-0.5,B.clone().add(V(-1.9,1.9,0.0)),B.clone().add(V(-4,1.7,-1.4)),42],
  [at(10,'ここからは')+0.6,V(0,7,C0.z+16),V(0,0.6,C0.z-18),40],
  [st(11)+0.6,V(0,6,C0.z+12),V(0,0.6,C0.z-18),40],
  [en(11),V(-6,9,C0.z+10),V(0,0,C0.z-14),42],
  [st(12)+0.4,V(0,1.8,C0.z+5.5),V(0,0.9,C0.z-1),34],
  [en(12)+0.3,V(1.5,1.6,C0.z+4.2),V(0,0.9,C0.z-1.5),34],
  [st(13)+0.5,V(7,11,C0.z+6),V(0,0,C0.z-16),44],
  [en(17),V(8,10,C0.z-4),V(0,0,C0.z-22),44],
  [st(18)+0.5,V(-6,3.0,C0.z-18),V(0,1,C0.z-26),38],
  [st(19)-0.2,V(0,6.5,C0.z+9.0),V(0,0.5,C0.z-3),36],
  [en(19),V(0,6.0,C0.z+8.0),V(0,0.5,C0.z-3.5),36],
  [st(20)+0.6,V(0,7,C0.z+6),V(0,0.5,C0.z-24),40],
  [en(20)+0.2,V(0,5,C0.z-10),V(0,0.5,C0.z-36),40],
  [st(21)+0.5,V(0,4,C0.z-40),V(0,1,C0.z-70),40],
  [st(22),D0.clone().add(V(0,1.6,9)),D0.clone().add(V(0,1.3,0)),36],
  [en(22)+0.5,D0.clone().add(V(0,1.45,3.2)),D0.clone().add(V(0,1.35,0)),30],
  // 1週間後：オフィスに値札
  [st(23)+0.1,V(0,9,C0.z+14),V(0,0.5,C0.z-10),42],
  [en(23),V(4,6,C0.z+6),V(0,0.8,C0.z-8),40],
  [st(24)+0.8,V(3,4.6,C0.z-8),V(0,0.8,C0.z-20),38],
  [en(28),V(-3,4.2,C0.z-10),V(0,0.8,C0.z-21),38],
  // 会議室
  [st(29)+1.0,E0.clone().add(V(0,1.9,4.4)),E0.clone().add(V(0,1.45,-2.2)),40],
  [en(30)+0.3,E0.clone().add(V(0.5,1.75,2.8)),E0.clone().add(V(0.3,1.6,-2.2)),34],
  // 1ヶ月後：馬の畑
  [st(31)+0.1,F0.clone().add(V(0,2.2,16)),F0.clone().add(V(0,1.6,-6)),38],
  [en(35),F0.clone().add(V(0,1.4,12)),F0.clone().add(V(0,1.3,-5)),34],
  [en(36),F0.clone().add(V(0,1.3,11)),F0.clone().add(V(0,1.3,-5)),34],
  [en(41),F0.clone().add(V(3,2.6,8)),F0.clone().add(V(0,1.1,-5)),34],
  [st(42)-0.7,F0.clone().add(V(3.2,2.6,7.8)),F0.clone().add(V(0,1.1,-5)),34],
  // 3ヶ月後：銀行
  [st(42)+0.1,G0.clone().add(V(0,2.2,7)),G0.clone().add(V(0,1.0,0)),38],
  [en(44),G0.clone().add(V(-0.8,2.0,5.5)),G0.clone().add(V(0.3,1.0,0)),38],
  [st(45)+1.2,G0.clone().add(V(0,9,13)),G0.clone().add(V(0,0,-5)),46],
  [en(48),G0.clone().add(V(3,8,12)),G0.clone().add(V(0,0,-5)),46],
  [st(50)+0.3,G0.clone().add(V(0.9,1.7,3.8)),G0.clone().add(V(0.7,0.9,0)),36],
  [st(51)+0.6,G0.clone().add(V(1.9,1.3,2.5)),G0.clone().add(V(1.5,0.65,0.5)),32],
  [en(52),G0.clone().add(V(0,3,6.5)),G0.clone().add(V(0.5,1,0)),40],
  // 半年後：夜の街 → お金の通り道
  [st(53)+0.1,H0.clone().add(V(0,6,24)),H0.clone().add(V(0,4,-20)),46],
  [en(54),H0.clone().add(V(4,5,16)),H0.clone().add(V(0,4,-20)),46],
  [st(55)+1.0,H0.clone().add(V(0.5,8,11)),H0.clone().add(V(0.5,0.0,-0.5)),42],
  [en(64),H0.clone().add(V(-2,6.5,9)),H0.clone().add(V(0.5,0.3,-0.5)),42],
  // 9ヶ月後：封筒 → 時計
  [st(65)+0.1,V(0,5,C0.z+8),V(0,0.8,C0.z-4),40],
  [en(68),V(-3,4.5,C0.z+5),V(0,0.8,C0.z-6),40],
  [st(69)+0.6,L0.clone().add(V(0,1.7,3.9)),L0.clone().add(V(0,1.82,0)),34],
  [en(72),L0.clone().add(V(0.4,1.75,3.5)),L0.clone().add(V(0,1.82,0)),32],
  // アリの巣
  [st(73)+0.7,I0.clone().add(V(0,2.2,8)),I0.clone().add(V(0,2.2,0)),40],
  [en(75),I0.clone().add(V(0.6,2.2,6)),I0.clone().add(V(0,2.2,0)),38],
  // 1年後：机の日めくり（365日目）
  [st(76)+0.1,V(0.75,1.7,0.95),CAL.clone(),30],
  [en(76),V(0.8,1.75,0.6),CAL.clone(),28],
  [st(77)+1.0,V(-0.3,1.45,1.5),V(-0.1,0.78,-0.2),36],
  [en(84),V(0.3,1.4,1.3),V(0.0,0.78,-0.1),34],
  // 書類とハンコ
  [st(85)+0.6,J0.clone().add(V(0,1.5,1.6)),J0.clone().add(V(0,0,0.1)),36],
  [st(86)+0.2,J0.clone().add(V(0,1.7,2.9)),J0.clone().add(V(0,0,0.9)),42],
  [en(90),J0.clone().add(V(0.5,1.9,3.2)),J0.clone().add(V(0,0,0.8)),42],
  // オチ：データセンター → 机の給料明細
  [st(91)+0.1,K0.clone().add(V(0,1.6,9)),K0.clone().add(V(0,1.5,-10)),40],
  [en(94),K0.clone().add(V(0,1.6,-2)),K0.clone().add(V(0,1.5,-16)),40],
  [st(95)+0.3,V(0.35,1.22,0.95),SLIP.clone(),30],
  [en(96)+0.3,V(0.3,1.1,0.72),SLIP.clone().add(V(0.05,0,0.12)),28],
  [en(100)+4,V(0.25,1.02,0.62),SLIP.clone().add(V(0.05,0,0.12)),26],
];
const pose=(s:number)=>{let i=0;while(i<KEYS.length-2&&s>=KEYS[i+1][0])i++;const [t0,p0,l0,f0]=KEYS[i],[t1,p1,l1,f1]=KEYS[i+1];const u=ease((s-t0)/(t1-t0));
  const w=V(Math.sin(s*0.7)*0.015,Math.sin(s*0.9+1)*0.012,0);
  return {pos:p0.clone().lerp(p1,u).add(w),look:l0.clone().lerp(l1,u),fov:f0+(f1-f0)*u};};
const Spot:React.FC<any>=({position,target,...rest})=>{const t=useMemo(()=>new THREE.Object3D(),[]);t.position.set(target[0],target[1],target[2]);return <><primitive object={t}/><spotLight position={position} target={t} {...rest}/></>;};
const Rig:React.FC<any>=({p})=>{const {camera}=useThree();camera.position.copy(p.pos);camera.lookAt(p.look);(camera as any).fov=p.fov;camera.updateProjectionMatrix();return null;};

// ================= テクスチャ =================
const canvasTex=(w:number,h:number,draw:(g:CanvasRenderingContext2D)=>void)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;};
const slipTex=()=>canvasTex(512,700,g=>{g.fillStyle='#e9e4d8';g.fillRect(0,0,512,700);g.fillStyle='#2b2f38';g.font='bold 46px "Noto Sans CJK JP"';g.textAlign='center';g.fillText('給与明細',256,80);
  g.fillStyle='#8b8578';for(let r=0;r<9;r++){g.fillRect(40,140+r*52,190,14);g.fillRect(300,140+r*52,170*(0.4+rnd(r)*0.6),14);}g.strokeStyle='#5d574c';g.lineWidth=3;g.strokeRect(30,600,452,70);g.fillStyle='#2b2f38';g.font='bold 34px "Noto Sans CJK JP"';g.textAlign='left';g.fillText('差引支給額',50,648);g.fillRect(300,628,160,18);});
const calTex=(n:number)=>canvasTex(400,500,g=>{g.fillStyle='#ece8df';g.fillRect(0,0,400,500);g.fillStyle='#b8322a';g.fillRect(0,0,400,70);g.fillStyle='#fff';g.font='bold 34px "Noto Sans CJK JP"';g.textAlign='center';g.fillText('誕生から',200,48);
  g.fillStyle='#1d2027';g.font=`bold ${n>=100?170:260}px "Noto Serif CJK JP"`;g.fillText(String(n),200,n>=100?320:350);g.font='bold 54px "Noto Sans CJK JP"';g.fillText('日目',200,450);});

// ================= A：机の上 =================
const DeskA:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const slip=useMemo(slipTex,[]);const c1=useMemo(()=>calTex(1),[]);const c2=useMemo(()=>calTex(2),[]);const c365=useMemo(()=>calTex(365),[]);const late=s>st(75);const stamp=cl((s-at(96,'ハンコを'))/0.25);
  // 時計：2行目で針が回って0時に止まる → 溶けるように暗くなる
  const t0=st(2)+0.3,t1=at(2,'ミサイル');const spin=ease((s-t0)/(t1-t0));const hh=(-Math.PI/3)*(1-spin)-spin*Math.PI*4,mm=(-Math.PI*0.9)*(1-spin)-spin*Math.PI*24;
  const clockO=1-cl((s-at(2,'世界は'))/1.2)*0.75;
  // 日めくり：3行目の「2日目」で1枚目がめくれて飛ぶ
  const calIn=cl((s-(at(2,'世界は')-0.2))/1.0);const tear=cl((s-at(3,'2日目'))/0.9);
  const lamp=cl((s-0.4)/2.5);
  // 光の点が闇の奥から近づいて、明細に当たる
  const dotK=ease((s-0.2)/2.6);const dot=V(-3,2.6,-9).lerp(SLIP.clone().add(V(0,0.25,0)),dotK);const dotO=s<3.4?cl(s/0.6)*(1-cl((s-2.8)/0.6)):0;
  return <group>
    <mesh position={[0,0,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[14,14]}/><meshStandardMaterial color="#0b0d12" roughness={0.9}/></mesh>
    <mesh position={[0,2,-1.7]}><planeGeometry args={[10,5]}/><meshStandardMaterial color="#14171f" roughness={0.95}/></mesh>
    {/* 机 */}
    <mesh position={[0,0.74,0]}><boxGeometry args={[1.8,0.05,0.95]}/><meshStandardMaterial color="#2b231c" roughness={0.6}/></mesh>
    {[[-0.85,-0.42],[0.85,-0.42],[-0.85,0.42],[0.85,0.42]].map(([x,z],k)=><mesh key={k} position={[x,0.37,z]}><boxGeometry args={[0.05,0.74,0.05]}/><meshStandardMaterial color="#1c1712"/></mesh>)}
    {/* 給与明細 */}
    <mesh position={SLIP.toArray()} rotation={[-Math.PI/2,0,0.12]}><planeGeometry args={[0.36,0.49]}/><meshStandardMaterial map={slip} roughness={0.9}/></mesh>
    {stamp>0&&<mesh position={[SLIP.x+0.08,SLIP.y+0.003,SLIP.z+0.17]} rotation={[-Math.PI/2,0,0.12]}><ringGeometry args={[0.022,0.03,32]}/><meshBasicMaterial color="#c8322a" transparent opacity={0.9*stamp}/></mesh>}
    {/* マグカップとペン */}
    <mesh position={[-0.55,0.82,0.1]}><cylinderGeometry args={[0.055,0.05,0.12,24]}/><meshStandardMaterial color="#3a3f4b" roughness={0.5}/></mesh>
    <mesh position={[0.4,0.775,0.15]} rotation={[0,0.5,Math.PI/2]}><cylinderGeometry args={[0.008,0.008,0.16,8]}/><meshStandardMaterial color="#111"/></mesh>
    {/* 壁の時計 */}
    <group position={CLOCK.toArray()} >
      <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.36,0.36,0.05,48]}/><meshStandardMaterial color="#1c1f26" transparent opacity={clockO}/></mesh>
      <mesh position={[0,0,0.03]}><circleGeometry args={[0.32,48]}/><meshStandardMaterial color="#d9d4c8" transparent opacity={clockO}/></mesh>
      {Array.from({length:12},(_,k)=><mesh key={k} position={[Math.sin(k*Math.PI/6)*0.27,Math.cos(k*Math.PI/6)*0.27,0.035]}><boxGeometry args={[0.012,0.04,0.005]}/><meshStandardMaterial color="#222" transparent opacity={clockO}/></mesh>)}
      <mesh position={[0,0,0.04]} rotation={[0,0,hh]}><mesh position={[0,0.08,0]}><boxGeometry args={[0.018,0.16,0.006]}/><meshStandardMaterial color="#15171c" transparent opacity={clockO}/></mesh></mesh>
      <mesh position={[0,0,0.045]} rotation={[0,0,mm]}><mesh position={[0,0.12,0]}><boxGeometry args={[0.01,0.24,0.006]}/><meshStandardMaterial color="#15171c" transparent opacity={clockO}/></mesh></mesh>
    </group>
    {/* 日めくり（2枚目の上に1枚目） */}
    <group position={CAL.toArray()} scale={calIn}>
      <mesh position={[0,0,-0.01]}><boxGeometry args={[0.46,0.6,0.02]}/><meshStandardMaterial color="#1a1c22"/></mesh>
      <mesh position={[0,0,0.002]}><planeGeometry args={[0.4,0.5]}/><meshStandardMaterial map={late?c365:c2} roughness={0.9}/></mesh>
      {tear<1&&!late&&<group position={[0,0.25,0.008]} rotation={[-tear*2.2,0,tear*0.6]}><mesh position={[tear*0.3,-0.25-tear*0.4,tear*0.3]}><planeGeometry args={[0.4,0.5]}/><meshStandardMaterial map={c1} roughness={0.9} transparent opacity={1-cl((tear-0.6)/0.4)} side={THREE.DoubleSide}/></mesh></group>}
    </group>
    {/* スポット光 */}
    <Spot position={[0.2,3.2,0.6]} target={[0,0.75,0]} angle={0.42} penumbra={0.8} intensity={30*lamp} distance={8} decay={1.5} color="#ffe1b8"/>
    <pointLight position={[0.9,2.6,-0.6]} intensity={4*calIn} distance={3} color="#ffd9b0"/>
    <pointLight position={[-0.9,2.6,-0.6]} intensity={3*cl((s-st(2))/1)*clockO} distance={3} color="#d0dcff"/>
    {dotO>0&&<Glow tex={tex} p={dot.toArray()} s={0.22} o={0.8*dotO}/>}
  </group>;};

// ================= C：オフィスの床 =================
const deskGeo=(list:THREE.Vector3[])=>{const dg:THREE.BufferGeometry[]=[];const cg:THREE.BufferGeometry[]=[];
  const add=(arr:THREE.BufferGeometry[],w:number,h:number,d:number,x:number,y:number,z:number)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);arr.push(g);};
  for(const p of list){add(dg,1.3,0.04,0.7,p.x,0.74,p.z);add(dg,0.55,0.34,0.03,p.x,1.1,p.z-0.25);add(dg,0.06,0.2,0.06,p.x,0.86,p.z-0.27);add(dg,0.04,0.72,0.6,p.x-0.6,0.37,p.z);add(dg,0.04,0.72,0.6,p.x+0.6,0.37,p.z);
    add(cg,0.46,0.06,0.46,p.x,0.46,p.z+0.62);add(cg,0.46,0.48,0.05,p.x,0.74,p.z+0.86);add(cg,0.05,0.42,0.05,p.x,0.22,p.z+0.62);}
  const pos:number[]=[];const idx:number[]=[];list.forEach((p,k)=>{const x=p.x,y=1.1,z=p.z-0.25+0.017;const b=k*4;pos.push(x-0.25,y-0.15,z,x+0.25,y-0.15,z,x+0.25,y+0.15,z,x-0.25,y+0.15,z);idx.push(b,b+1,b+2,b,b+2,b+3);});
  const scr=new THREE.BufferGeometry();scr.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));scr.setIndex(idx);scr.setAttribute('color',new THREE.Float32BufferAttribute(new Array(pos.length).fill(0),3));
  return {desk:mergeGeometries(dg),chair:mergeGeometries(cg),scr};};
const Office:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const geo=useMemo(()=>deskGeo(DESKS.map(d=>d.p)),[]);const col=geo.scr.getAttribute('color') as THREE.BufferAttribute;
  for(let k=0;k<ND;k++){const v=seatOn(k,s);const nw=DESKS[k].row<NEWROWS;const r=nw?0.9*v:0.004+0.5*v,g=nw?0.62*v:0.005+0.66*v,b=nw?0.32*v:0.007+0.9*v;for(let q=0;q<4;q++)col.setXYZ(k*4+q,r,g,b);}col.needsUpdate=true;
  // 仕事の光の粒（オレンジ＝人に届く仕事）
  const NP=1600;const pts=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Array(NP*3).fill(0),3));return g;},[]);const pp=pts.getAttribute('position') as THREE.BufferAttribute;
  for(let i=0;i<NP;i++){const k=Math.floor(rnd(i*1.31)*ND);const d=DESKS[k];const on=seatOn(k,s)>0.9&&d.row>=NEWROWS;let w=[0,-99,0];if(on){const u=((s-st(10))*0.3+rnd(i*2.17))%1;const p=V(0,0.9,d.p.z+1.2).lerp(V(d.p.x,1.0,d.p.z+0.1),u);p.y+=Math.sin(u*Math.PI)*0.5;w=[p.x,p.y,p.z];}pp.setXYZ(i,w[0],w[1],w[2]);}
  pp.needsUpdate=true;const lt=cl((s-(at(10,'ここからは')-0.5))/1.5);
  return <group>
    <mesh geometry={geo.desk}><meshStandardMaterial color="#232832" roughness={0.6} metalness={0.25}/></mesh>
    <mesh geometry={geo.chair}><meshStandardMaterial color="#181b22" roughness={0.8}/></mesh>
    <mesh geometry={geo.scr}><meshBasicMaterial vertexColors toneMapped={false}/></mesh>
    <points geometry={pts} frustumCulled={false}><pointsMaterial map={tex} size={7} color="#ffc98a" transparent opacity={0.8*lt} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation={false} fog={false}/></points>
    <mesh position={[0,0.015,C0.z-1.2]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[34,4.6]}/><meshBasicMaterial color="#e2554a" transparent opacity={0.28*fo(s,at(12,'来年')+0.5,en(12)+0.8,0.8,0.8)+0.2*fo(s,st(19),en(19)+0.5,0.6,0.6)} depthWrite={false} blending={THREE.AdditiveBlending}/></mesh>
    <pointLight position={[0,7,C0.z+2]} intensity={5*lt} distance={26} decay={2} color="#c9d6f2"/>
    <pointLight position={[0,6,C0.z-20]} intensity={4*lt} distance={26} decay={2} color="#9fb3e8"/>
  </group>;};

// ================= D：炭鉱とカナリア =================
const Mine:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const a=st(22)-1;const k=cl((s-a)/1.5);
  const fade=1-cl((s-at(22,'一番弱い'))/2.4)*0.85;const sway=Math.sin(s*1.3)*0.05;
  const beams=useMemo(()=>Array.from({length:9},(_,i)=>D0.z+4-i*3.2),[]);
  return <group>
    <mesh position={[D0.x,0,D0.z-10]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[4,34]}/><meshStandardMaterial color="#17130f" roughness={1}/></mesh>
    {[-1,1].map(sd=><mesh key={sd} position={[D0.x+sd*1.9,1.4,D0.z-10]} rotation={[0,-sd*Math.PI/2,0]}><planeGeometry args={[34,2.8]}/><meshStandardMaterial color="#1b1712" roughness={1}/></mesh>)}
    <mesh position={[D0.x,2.8,D0.z-10]} rotation={[Math.PI/2,0,0]}><planeGeometry args={[4,34]}/><meshStandardMaterial color="#120f0c" roughness={1}/></mesh>
    {beams.map((z,i)=><group key={i}>{[-1,1].map(sd=><mesh key={sd} position={[D0.x+sd*1.75,1.35,z]}><boxGeometry args={[0.18,2.7,0.18]}/><meshStandardMaterial color="#3a2a1b" roughness={0.9}/></mesh>)}<mesh position={[D0.x,2.68,z]}><boxGeometry args={[3.7,0.18,0.2]}/><meshStandardMaterial color="#3a2a1b" roughness={0.9}/></mesh></group>)}
    {/* レール */}
    {[-0.45,0.45].map(x=><mesh key={x} position={[D0.x+x,0.03,D0.z-10]}><boxGeometry args={[0.05,0.05,34]}/><meshStandardMaterial color="#3d3a36" metalness={0.6} roughness={0.4}/></mesh>)}
    {/* 鳥かご（梁から吊る） */}
    <group position={[D0.x,1.35+sway*0.2,D0.z]} rotation={[0,s*0.08,sway]}>
      <mesh position={[0,0.75,0]}><cylinderGeometry args={[0.004,0.004,0.9,4]}/><meshStandardMaterial color="#6b5a3a"/></mesh>
      {Array.from({length:14},(_,i)=>{const a2=i/14*Math.PI*2;return <mesh key={i} position={[Math.cos(a2)*0.16,0,Math.sin(a2)*0.16]}><cylinderGeometry args={[0.004,0.004,0.5,4]}/><meshStandardMaterial color="#b08f4a" metalness={0.7} roughness={0.35}/></mesh>;})}
      {[-0.25,0.25].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[0.16,0.008,6,32]}/><meshStandardMaterial color="#b08f4a" metalness={0.7} roughness={0.35}/></mesh>)}
      <mesh position={[0,0.3,0]}><sphereGeometry args={[0.165,24,12,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#b08f4a" metalness={0.7} roughness={0.35} wireframe/></mesh>
      <mesh position={[0,-0.05,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[0.006,0.006,0.3,6]}/><meshStandardMaterial color="#6b5a3a"/></mesh>
      {/* カナリア：黄色い小鳥。最後に弱って下がる */}
      <group position={[0,-0.0-0.12*(1-fade),0]} rotation={[0,0,(1-fade)*0.9]}>
        <mesh position={[0,0.02,0]} scale={[1.25,1,1]}><sphereGeometry args={[0.045,20,14]}/><meshStandardMaterial color={new THREE.Color('#e8c23a').multiplyScalar(0.4+0.6*fade)} roughness={0.6}/></mesh>
        <mesh position={[0.045,0.065,0]}><sphereGeometry args={[0.03,16,12]}/><meshStandardMaterial color={new THREE.Color('#ecc93e').multiplyScalar(0.4+0.6*fade)} roughness={0.6}/></mesh>
        <mesh position={[0.078,0.062,0]} rotation={[0,0,-Math.PI/2]}><coneGeometry args={[0.009,0.025,8]}/><meshStandardMaterial color="#d08a2a"/></mesh>
        <mesh position={[-0.06,0.01,0]} rotation={[0,0,1.2]}><coneGeometry args={[0.018,0.06,8]}/><meshStandardMaterial color="#c9a232"/></mesh>
      </group>
    </group>
    {/* ランタン */}
    <group position={[D0.x+0.9,0,D0.z+0.8]}><mesh position={[0,0.12,0]}><cylinderGeometry args={[0.07,0.08,0.24,12]}/><meshStandardMaterial color="#2a2622" metalness={0.5}/></mesh><mesh position={[0,0.16,0]}><sphereGeometry args={[0.045,12,8]}/><meshBasicMaterial color={new THREE.Color('#ffcf8a').multiplyScalar(0.3+0.7*fade)}/></mesh></group>
    <pointLight position={[D0.x+0.9,0.4,D0.z+0.8]} intensity={8*k*fade} distance={8} decay={1.6} color="#ffbf7a"/>
    <Spot position={[D0.x,2.6,D0.z+1.2]} target={[D0.x,1.3,D0.z]} angle={0.5} penumbra={0.9} intensity={16*k*(0.4+0.6*fade)} distance={8} decay={1.5} color="#ffe0b0"/>
    <Glow tex={tex} p={[D0.x+0.9,0.18,D0.z+0.8]} s={0.4} c="#ffc890" o={0.35*k*fade}/>
  </group>;};

const Dust:React.FC<{c:THREE.Vector3,s:number}>=({c,s})=>{const g=useMemo(()=>{const a:number[]=[];for(let i=0;i<1400;i++)a.push((rnd(i)-0.5)*10,(rnd(i*3)-0.5)*6,(rnd(i*7)-0.5)*10);const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(a,3));return b;},[]);
  return <points geometry={g} position={[c.x,c.y+Math.sin(s*0.3)*0.1,c.z]}><pointsMaterial size={0.012} color="#aab8d8" transparent opacity={0.35} depthWrite={false}/></points>;};


// ================= 本編の場所 =================
// E：会議室 F：馬の畑 G：銀行 H：夜の街とお金の流れ L：時計 I：アリの巣 J：書類とハンコ K：データセンター
const CHS=[23,31,42,53,65,76];const DAYN=[2,7,30,90,180,270,365];const METER=[100,95,85,72,58,44,30];
const chI=(s:number)=>{let c=0;CHS.forEach((l,i)=>{if(s>=st(l)-0.2)c=i+1;});return c;};

// オフィスの机に立つ値札（白い札。文字はのせない）
const Tags3D:React.FC<{s:number}>=({s})=>{const list=useMemo(()=>DESKS.map((d,k)=>({d,k})).filter(({d,k})=>d.row>=2&&d.row<10&&rnd(k*5.1)<0.45),[]);const a=at(23,'仕事の値段')-0.3;
  return <group>{list.map(({d,k},i)=>{const u=cl((s-(a+rnd(k*2.3)*1.8))/0.35);if(u<=0)return null;return <group key={k} position={[d.p.x+0.35,0.76,d.p.z+0.12]} scale={u}><mesh position={[0,0.16,0]}><boxGeometry args={[0.2,0.28,0.01]}/><meshStandardMaterial color="#e9e4d8" emissive="#7a5a30" emissiveIntensity={0.25}/></mesh><mesh position={[0,0.01,0]}><boxGeometry args={[0.08,0.02,0.06]}/><meshStandardMaterial color="#555"/></mesh></group>;})}</group>;};
// 9ヶ月後：封筒が机に配られる
const Envs:React.FC<{s:number}>=({s})=>{const a=st(65)+0.4;const list=useMemo(()=>DESKS.filter((d,k)=>d.row<8&&rnd(k*9.3)<0.5),[]);if(s<a-0.1||s>en(65)+2)return null;
  return <group>{list.map((d,i)=>{const t0=a+rnd(i*4.1)*2.2;const u=cl((s-t0)/0.9);if(u<=0)return null;const y=0.78+(1-ease(u))*3;return <mesh key={i} position={[d.p.x,y,d.p.z+0.1]} rotation={[-Math.PI/2+(1-u)*1.2,0,rnd(i)*0.6-0.3+(1-u)*2]}><planeGeometry args={[0.32,0.2]}/><meshStandardMaterial color="#f0ebe0" emissive="#6a5a40" emissiveIntensity={0.35} side={THREE.DoubleSide}/></mesh>;})}</group>;};

// E：会議室
const Meeting:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const k=cl((s-st(29))/1.2);const ak=cl((s-at(30,'AI'))/0.6);
  return <group position={E0.toArray()}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[14,12]}/><meshStandardMaterial color="#0c0e13" roughness={0.6} metalness={0.3}/></mesh>
    <mesh position={[0,2,-2.4]}><planeGeometry args={[12,5]}/><meshStandardMaterial color="#141822"/></mesh>
    <mesh position={[0,0.75,0.6]}><boxGeometry args={[4.6,0.07,1.5]}/><meshStandardMaterial color="#2a2621" roughness={0.5}/></mesh>
    {[-1.6,-0.55,0.55,1.6].flatMap(x=>[-0.35,1.55].map(z=><group key={x+'_'+z} position={[x,0,z]}><mesh position={[0,0.47,0]}><boxGeometry args={[0.5,0.07,0.5]}/><meshStandardMaterial color="#181b22"/></mesh><mesh position={[0,0.8,z<0?-0.25:0.25]}><boxGeometry args={[0.5,0.6,0.06]}/><meshStandardMaterial color="#181b22"/></mesh></group>))}
    {/* ホワイトボード（字は画面側でのせる） */}
    <mesh position={[0,1.65,-2.3]}><boxGeometry args={[3.2,1.5,0.05]}/><meshStandardMaterial color="#d8dbe0" emissive="#a8aeb8" emissiveIntensity={0.55*k+0.05} roughness={0.4}/></mesh>
    <Spot position={[0,3.4,1.6]} target={[0,1.2,-1.6]} angle={0.6} penumbra={0.8} intensity={22*k} distance={9} decay={1.5} color="#ffe6c8"/>
    <Orb p={[1.85,1.95,-2.2]} r={0.2} s={s} o={ak} tex={tex}/>
  </group>;};

// F：馬（逆光のシルエット9頭）
const skyTex=(top:string,mid:string,bot:string)=>canvasTex(16,256,g=>{const r=g.createLinearGradient(0,0,0,256);r.addColorStop(0,top);r.addColorStop(0.62,mid);r.addColorStop(0.7,bot);r.addColorStop(1,'#05070c');g.fillStyle=r;g.fillRect(0,0,16,256);});
const Horse:React.FC<{o:number}>=({o})=>{const m=<meshBasicMaterial color="#030405" transparent opacity={o}/>;
  return <group>
    <mesh position={[0,1.12,0]}>{<boxGeometry args={[1.35,0.5,0.42]}/>}{m}</mesh>
    <mesh position={[0.78,1.48,0]} rotation={[0,0,-0.75]}><boxGeometry args={[0.28,0.72,0.24]}/>{m}</mesh>
    <mesh position={[1.08,1.72,0]} rotation={[0,0,-0.35]}><boxGeometry args={[0.5,0.2,0.2]}/>{m}</mesh>
    {[[-0.52,0.13],[-0.52,-0.13],[0.5,0.13],[0.5,-0.13]].map(([x,z],i)=><mesh key={i} position={[x,0.45,z]}><cylinderGeometry args={[0.055,0.045,0.9,6]}/>{m}</mesh>)}
    <mesh position={[-0.78,1.0,0]} rotation={[0,0,-0.5]}><coneGeometry args={[0.08,0.6,6]}/>{m}</mesh>
  </group>;};
const Field:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const sky=useMemo(()=>skyTex('#0a0d14','#c46a2c','#3a2014'),[]);const k=cl((s-st(31)+0.5)/1.5);
  const t36=at(36,'9頭');
  return <group position={F0.toArray()}>
    <mesh position={[0,4,-14]}><planeGeometry args={[90,16]}/><meshBasicMaterial map={sky} color={new THREE.Color(1,1,1).multiplyScalar(0.25+0.75*k)} fog={false}/></mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,-4]}><planeGeometry args={[90,30]}/><meshStandardMaterial color="#120d09" roughness={1}/></mesh>
    {Array.from({length:22},(_,i)=><mesh key={i} position={[0,0.02,-12+i*0.9]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,0.06]}/><meshBasicMaterial color="#2a1a10"/></mesh>)}
    {Array.from({length:9},(_,i)=>{const gone=i!==4?cl((s-(t36+0.25*((i*5)%9)*0.5))/0.5):0;return <group key={i} position={[-8+i*2,0,-5+(i%2)*0.6]} scale={0.95+0.1*rnd(i)}><Horse o={1-gone}/></group>;})}
    <Glow tex={tex} p={[0,1.8,-13]} s={9} c="#ffb070" o={0.35*k}/>
  </group>;};

// G：銀行（ATMと支店）
const Bank:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const k=cl((s-st(42)+0.3)/1.2);const nB=Math.floor(1+23*ease((s-st(45))/(DUR[44]*0.8)));const blue=cl((s-at(51,'もう先に'))/0.5);
  const spots=useMemo(()=>Array.from({length:24},(_,i)=>{const a=i*2.399;const r=3+Math.sqrt(i)*2.2;return [Math.cos(a)*r,-4-Math.abs(Math.sin(a)*r)];}),[]);
  return <group position={G0.toArray()}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,-4]}><planeGeometry args={[60,40]}/><meshStandardMaterial color="#0b0d12" roughness={0.5} metalness={0.4}/></mesh>
    {/* ATM */}
    <group position={[0,0,0]}><mesh position={[0,0.8,0]}><boxGeometry args={[0.8,1.6,0.6]}/><meshStandardMaterial color="#3a404c" metalness={0.5} roughness={0.4}/></mesh>
      <mesh position={[0,1.22,0.305]}><planeGeometry args={[0.5,0.32]}/><meshBasicMaterial color="#5f8fd0"/></mesh>
      <mesh position={[0,0.9,0.33]} rotation={[-0.5,0,0]}><boxGeometry args={[0.5,0.03,0.22]}/><meshStandardMaterial color="#222730"/></mesh>
      <mesh position={[0,0.7,0.31]}><boxGeometry args={[0.36,0.03,0.02]}/><meshBasicMaterial color="#1a1d24"/></mesh></group>
    {/* 相談の椅子 */}
    <group position={[1.5,0,0.5]}><mesh position={[0,0.45,0]}><boxGeometry args={[0.5,0.07,0.5]}/><meshStandardMaterial color="#2b2f38"/></mesh><mesh position={[0,0.78,-0.22]}><boxGeometry args={[0.5,0.6,0.06]}/><meshStandardMaterial color="#2b2f38"/></mesh>{[[-0.2,-0.2],[0.2,-0.2],[-0.2,0.2],[0.2,0.2]].map(([x,z],i)=><mesh key={i} position={[x,0.22,z]}><boxGeometry args={[0.04,0.44,0.04]}/><meshStandardMaterial color="#1a1d24"/></mesh>)}
      <Orb p={[0,0.72,0]} r={0.26} s={s} o={blue} tex={tex}/></group>
    {/* 支店が増える */}
    {s>st(45)-0.2&&spots.slice(0,nB).map(([x,z],i)=><group key={i} position={[x,0,z]}><mesh position={[0,0.45,0]}><boxGeometry args={[1.1,0.9,0.9]}/><meshStandardMaterial color="#262b35" emissive="#ffcf8a" emissiveIntensity={0.08}/></mesh><mesh position={[0,1.12,0]} rotation={[0,Math.PI/4,0]}><coneGeometry args={[0.85,0.45,4]}/><meshStandardMaterial color="#1b1f27"/></mesh><mesh position={[0,0.35,0.455]}><planeGeometry args={[0.5,0.4]}/><meshBasicMaterial color="#ffcf8a"/></mesh></group>)}
    <Spot position={[0.6,3.4,2.2]} target={[0.6,0.8,0]} angle={0.55} penumbra={0.9} intensity={22*k} distance={9} decay={1.5} color="#ffe6c8"/>
    <pointLight position={[0,6,-6]} intensity={6*k} distance={24} color="#9fb3e8"/>
    <pointLight position={[0.6,1.9,1.8]} intensity={3.5*k} distance={5} color="#ffe6c8"/>
  </group>;};

// H：夜の街と、お金の通り道
const City:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{
  const geo=useMemo(()=>{const gs:THREE.BufferGeometry[]=[];const win:number[]=[];for(let i=0;i<70;i++){const x=(rnd(i*3.3)-0.5)*70,z=-18-rnd(i*7.1)*30,w=2+rnd(i)*3,h=3+rnd(i*1.7)*16;const g=new THREE.BoxGeometry(w,h,w);g.translate(x,h/2,z);gs.push(g);for(let j=0;j<26;j++)win.push(x+(rnd(i*31+j)-0.5)*w,rnd(i*17+j*3)*h,z+w/2+0.05);}const p=new THREE.BufferGeometry();p.setAttribute('position',new THREE.Float32BufferAttribute(win,3));return {b:mergeGeometries(gs),w:p};},[]);
  const day=cl((s-at(53,'昼のように')+1.2)/2.5)*(s<st(55)+1?1:0.4);
  // お金の流れ：会社の箱 → 人の席（オレンジ）。57行目から計算機と金庫へ曲がる
  const NP=900;const pts=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(new Array(NP*3).fill(0),3));return g;},[]);const pp=pts.getAttribute('position') as THREE.BufferAttribute;
  const flowOn=fo(s,st(55)-0.2,en(59)+1,0.8,0.8);const bend=ease((s-at(57,'稼いだお金'))/2.0);
  const seats=useMemo(()=>Array.from({length:12},(_,i)=>V(-6+(i%4)*1.2,0,1.2+Math.floor(i/4)*1.4)),[]);
  for(let i=0;i<NP;i++){if(flowOn<=0){pp.setXYZ(i,0,-99,0);continue;}const u=((s*0.35)+rnd(i*1.7))%1;const toAI=rnd(i*5.3)<(0.15+0.75*bend);const tgt=toAI?(rnd(i*2.9)<0.6?V(5.5,1.4,0.5):V(5.2,0.6,3.2)):seats[i%12].clone().add(V(0,0.9,0));const p=V(0,1.4,-1).lerp(tgt,u);p.y+=Math.sin(u*Math.PI)*1.2;pp.setXYZ(i,p.x,p.y,p.z);}pp.needsUpdate=true;
  return <group position={H0.toArray()}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,-15]}><planeGeometry args={[120,70]}/><meshStandardMaterial color="#0a0c11" roughness={0.45} metalness={0.4}/></mesh>
    <mesh geometry={geo.b}><meshStandardMaterial color="#232a38" roughness={0.7} emissive="#1a2030" emissiveIntensity={0.6}/></mesh>
    <points geometry={geo.w}><pointsMaterial map={tex} size={0.9} color={new THREE.Color('#ffd9a0').multiplyScalar(0.6+1.2*day)} transparent opacity={0.9} depthWrite={false} blending={THREE.AdditiveBlending}/></points>
    <pointLight position={[0,14,-30]} intensity={10+40*day} distance={70} decay={1.4} color="#ffe2b8"/>
    {flowOn>0&&<group>
      <mesh position={[0,0.7,-1]}><boxGeometry args={[1.6,1.4,1.2]}/><meshStandardMaterial color="#3a404c" emissive="#ffc98a" emissiveIntensity={0.12}/></mesh>
      {seats.map((p,i)=><group key={i} position={p.toArray()}><mesh position={[0,0.74,0]}><boxGeometry args={[0.9,0.05,0.5]}/><meshStandardMaterial color="#2a2f3a"/></mesh><mesh position={[0,1.0,-0.2]}><boxGeometry args={[0.4,0.26,0.03]}/><meshBasicMaterial color={new THREE.Color('#ffc98a').multiplyScalar(0.15+0.6*(1-bend))}/></mesh></group>)}
      <mesh position={[5.5,1.1,0.5]}><boxGeometry args={[1.4,2.2,1.4]}/><meshStandardMaterial color="#10141c" emissive="#3a6ab0" emissiveIntensity={0.25+0.5*bend}/></mesh>
      <mesh position={[5.2,0.5,3.2]}><boxGeometry args={[1.1,1.0,1.0]}/><meshStandardMaterial color="#6a5530" metalness={0.8} roughness={0.3} emissive="#d9b46a" emissiveIntensity={0.15+0.4*bend}/></mesh>
      <points geometry={pts} frustumCulled={false}><pointsMaterial map={tex} size={8} color="#ffc98a" transparent opacity={0.85*flowOn} depthWrite={false} blending={THREE.AdditiveBlending} sizeAttenuation={false} fog={false}/></points>
      <pointLight position={[0,5,3]} intensity={10*flowOn} distance={16} decay={1.6} color="#c9d6f2"/>
    </group>}
  </group>;};

// L：時計（働く時間が11分だけ減る）
const BigClock:React.FC<{s:number}>=({s})=>{const t0=at(69,'1日に直すと');const back=ease((s-t0)/1.6);const mm=-(Math.PI*2)*(55-11*back)/60;const hh=-(Math.PI*2)*(5+(55-11*back)/60)/12;const k=cl((s-st(69)+0.4)/1);
  return <group position={L0.toArray()}>
    <mesh position={[0,1.6,-0.3]}><planeGeometry args={[10,6]}/><meshStandardMaterial color="#12151c"/></mesh>
    <group position={[0,1.6,0]}>
      <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[0.62,0.62,0.07,64]}/><meshStandardMaterial color="#1c1f26"/></mesh>
      <mesh position={[0,0,0.04]}><circleGeometry args={[0.56,64]}/><meshStandardMaterial color="#d9d4c8"/></mesh>
      {Array.from({length:60},(_,i)=><mesh key={i} position={[Math.sin(i*Math.PI/30)*0.5,Math.cos(i*Math.PI/30)*0.5,0.045]}><boxGeometry args={[i%5?0.006:0.016,i%5?0.03:0.07,0.004]}/><meshStandardMaterial color="#222"/></mesh>)}
      <mesh position={[0,0,0.05]} rotation={[0,0,hh]}><mesh position={[0,0.14,0]}><boxGeometry args={[0.03,0.28,0.008]}/><meshStandardMaterial color="#15171c"/></mesh></mesh>
      <mesh position={[0,0,0.056]} rotation={[0,0,mm]}><mesh position={[0,0.21,0]}><boxGeometry args={[0.016,0.42,0.008]}/><meshStandardMaterial color="#15171c"/></mesh></mesh>
      {/* 戻った11分を薄い扇で */}
      {back>0&&<mesh position={[0,0,0.048]} rotation={[0,0,Math.PI/2-(Math.PI*2)*55/60]}><circleGeometry args={[0.46,48,0,(Math.PI*2)*11/60*back]}/><meshBasicMaterial color="#e2554a" transparent opacity={0.35}/></mesh>}
    </group>
    <Spot position={[0.3,3.6,2.4]} target={[0,1.6,0]} angle={0.4} penumbra={0.8} intensity={26*k} distance={8} decay={1.5} color="#ffe6c8"/>
  </group>;};

// I：アリの巣
const NEST=new THREE.CatmullRomCurve3([V(-3,3.6,0),V(-1.6,3.0,0),V(-2.2,1.9,0),V(-0.6,1.2,0),V(0.9,1.6,0),V(2.4,0.9,0),V(3.0,2.1,0),V(1.6,2.9,0),V(0.2,2.5,0),V(-1.0,3.4,0)],true,'catmullrom',0.5);
const Ants:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const k=cl((s-st(73))/1.2);const tStop=at(74,'みんな同時に'),tLazy=at(74,'働かないアリは'),t3=st(75);
  const workT=Math.min(s,tStop)+Math.max(0,s-t3);const lazyT=Math.max(0,Math.min(s,t3)-tLazy);const workStill=s>tStop+0.3&&s<t3;const blueW=cl((s-t3)/0.8);
  const tube=useMemo(()=>new THREE.TubeGeometry(NEST,200,0.17,10,true),[]);
  return <group position={I0.toArray()}>
    <mesh position={[0,2.2,-0.25]}><planeGeometry args={[12,6]}/><meshStandardMaterial color="#2a1f16" roughness={1}/></mesh>
    <mesh geometry={tube} position={[0,0,-0.2]}><meshStandardMaterial color="#5a4330" roughness={1} side={THREE.BackSide}/></mesh>
    {[[-2.2,1.9],[2.4,0.9],[0.2,2.5]].map(([x,y],i)=><mesh key={i} position={[x,y,-0.22]} scale={[0.55,0.32,1]}><circleGeometry args={[1,32]}/><meshStandardMaterial color="#4e3a29"/></mesh>)}
    {Array.from({length:40},(_,i)=>{const lazy=i%4===0;const tt=lazy?lazyT:workT;const u=((rnd(i*3.7)+tt*0.045*(0.8+0.4*rnd(i)))%1+1)%1;const p=NEST.getPointAt(u);const tg=NEST.getTangentAt(u);const ang=Math.atan2(tg.y,tg.x);
      const c=lazy?(s>t3?'#3a2a20':'#8a4a2a'):(blueW>0?'#7fb0ff':(workStill?'#5a3020':'#c0602a'));
      return <group key={i} position={[p.x,p.y,0]} rotation={[0,0,ang]}>{[-0.07,0,0.08].map((x,j)=><mesh key={j} position={[x,0,0]} scale={[j===1?0.7:1,0.8,0.8]}><sphereGeometry args={[j===0?0.06:0.045,10,8]}/><meshStandardMaterial color={c} emissive={blueW>0&&!lazy?'#3a6ab0':'#000'} emissiveIntensity={0.6*blueW}/></mesh>)}</group>;})}
    <Spot position={[0,4.6,4]} target={[0,2.1,0]} angle={0.6} penumbra={0.9} intensity={24*k} distance={10} decay={1.5} color="#ffd9b0"/>
  </group>;};

// J：書類とハンコ
const Papers:React.FC<{s:number}>=({s})=>{const k=cl((s-st(85)+0.4)/1);const mark=cl((s-at(85,'人間のハンコ'))/0.3);const t86=st(86)+0.2;
  return <group position={J0.toArray()}>
    <mesh rotation={[-Math.PI/2,0,0]}><planeGeometry args={[12,8]}/><meshStandardMaterial color="#1c1814" roughness={0.8}/></mesh>
    {/* 書類の束 */}
    <mesh position={[0,0.012,0.1]} rotation={[-Math.PI/2,0,0.05]}><planeGeometry args={[0.42,0.6]}/><meshStandardMaterial color="#e9e4d8" roughness={0.9}/></mesh>
    {Array.from({length:8},(_,r)=>{const w=0.3*(0.5+rnd(r)*0.5);return <mesh key={r} position={[-0.15+w/2,0.014,-0.2+r*0.05]} rotation={[-Math.PI/2,0,0.05]}><planeGeometry args={[w,0.012]}/><meshBasicMaterial color="#8b8578"/></mesh>;})}
    {mark>0&&<mesh position={[0.12,0.016,0.28]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.04,0.055,32]}/><meshBasicMaterial color="#c8322a" transparent opacity={0.9*mark}/></mesh>}
    {/* 86行目：並んだ書類にハンコが自動で押されていく */}
    {s>t86-0.3&&Array.from({length:7},(_,i)=>{const x=-1.5+i*0.5;const ti=t86+i*0.45;const pressed=s>ti+0.15;return <group key={i} position={[x,0,1.1]}><mesh position={[0,0.011,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[0.36,0.48]}/><meshStandardMaterial color="#e9e4d8"/></mesh>{pressed&&<mesh position={[0.08,0.013,0.15]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[0.035,0.05,32]}/><meshBasicMaterial color="#c8322a"/></mesh>}</group>;})}
    {s>t86-0.3&&(()=>{const i=Math.max(0,Math.min(6,Math.floor((s-t86)/0.45)));const ph=((s-t86)/0.45)-i;const x=-1.5+Math.min(6,Math.max(0,(s-t86)/0.45))*0.5+0.08;const y=0.05+Math.abs(Math.cos(Math.min(1,Math.max(0,ph))*Math.PI))*0.3;return <group position={[x,y,1.25]}><mesh position={[0,0.12,0]}><cylinderGeometry args={[0.05,0.05,0.24,20]}/><meshStandardMaterial color="#5a3b22" roughness={0.6}/></mesh></group>;})()}
    <Spot position={[0,3,1.8]} target={[0,0,0.4]} angle={0.7} penumbra={0.8} intensity={32*k} distance={8} decay={1.5} color="#ffe1b8"/>
  </group>;};

// K：データセンターの廊下（1年後のハヤト）
const DC:React.FC<{s:number,tex:THREE.Texture}>=({s,tex})=>{const k=cl((s-st(91)+0.6)/1.2);
  const leds=useMemo(()=>{const a:number[]=[];const c:number[]=[];for(let r=0;r<14;r++)for(const sd of [-1,1])for(let j=0;j<40;j++){a.push(sd*1.55,0.3+rnd(r*97+j)*1.9,-r*1.3-rnd(j*13)*1.1);const b=rnd(r*7+j*3)<0.7;c.push(b?0.3:0.3,b?0.7:1,b?1:0.5);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g;},[]);
  return <group position={K0.toArray()}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,-8]}><planeGeometry args={[6,30]}/><meshStandardMaterial color="#0c0f15" roughness={0.3} metalness={0.6}/></mesh>
    {Array.from({length:14},(_,r)=>[-1,1].map(sd=><mesh key={r+'_'+sd} position={[sd*1.9,1.1,-r*1.3-0.5]}><boxGeometry args={[0.7,2.2,1.2]}/><meshStandardMaterial color="#262d3a" metalness={0.5} roughness={0.45}/></mesh>))}
    <points geometry={leds}><pointsMaterial map={tex} size={0.1} vertexColors transparent opacity={0.6+0.3*Math.sin(s*5)} depthWrite={false} blending={THREE.AdditiveBlending}/></points>
    {Array.from({length:5},(_,i)=><pointLight key={i} position={[0,2.6,-i*4]} intensity={9*k} distance={7} decay={1.6} color="#b8c8ee"/>)}
  </group>;};

// アカツキ（チャンネルの顔）：点と線でできた光る球
const ORBP=(()=>{const n=46;const p:THREE.Vector3[]=[];for(let i=0;i<n;i++){const y=1-2*(i+0.5)/n;const r=Math.sqrt(1-y*y);const a=i*2.399963;p.push(V(Math.cos(a)*r,y,Math.sin(a)*r));}
  const e:number[]=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)if(p[i].distanceTo(p[j])<0.62)e.push(p[i].x,p[i].y,p[i].z,p[j].x,p[j].y,p[j].z);return {p,e};})();
const Orb:React.FC<{p:number[],r:number,s:number,o?:number,tex:THREE.Texture,red?:number}>=({p,r,s,o=1,tex,red=0})=>{const mix=(a:string,b:string)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),red).getHexString();
  const g=useMemo(()=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(ORBP.e,3));return b;},[]);
  const pg=useMemo(()=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(ORBP.p.flatMap(v=>[v.x,v.y,v.z]),3));return b;},[]);
  if(o<=0)return null;const pulse=1+0.04*Math.sin(s*2.4);
  return <group position={p as any}>
    <group scale={r*pulse} rotation={[0.35,s*0.35,0.1]}>
      <lineSegments geometry={g}><lineBasicMaterial color={mix("#9fe0ff","#ff9a8a")} transparent opacity={0.7*o}/></lineSegments>
      <points geometry={pg}><pointsMaterial color={mix("#e6f6ff","#ffe2dc")} size={r*0.22} map={tex} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending}/></points>
      <mesh><sphereGeometry args={[0.2,20,14]}/><meshBasicMaterial color={mix("#ffffff","#fff0ec")} transparent opacity={o}/></mesh>
    </group>
    <Glow tex={tex} p={[0,0,0]} s={r*4.2} c={mix("#6fc4ff","#ff5a4a")} o={0.45*o}/><Glow tex={tex} p={[0,0,0]} s={r*1.3} c="#ffffff" o={0.8*o}/>
    <pointLight intensity={3*o} distance={r*14} color={mix("#8fc1ff","#ff8a7a")}/>
  </group>;};
const World:React.FC<{s:number}>=({s})=>{const tex=useMemo(glowTex,[]);const p=pose(s);const phoneOn=cl((s-(st(9)+0.8))/0.5)*(1-cl((s-st(10)-1.5)/1));
  const near=(q:THREE.Vector3,r:number)=>p.pos.distanceTo(q)<r;
  return <>
    <Rig p={p}/>
    <fogExp2 attach="fog" args={['#0b1838',near(H0,70)?0.012:0.03]}/>
    <ambientLight intensity={0.22}/><hemisphereLight args={['#7d9be8','#0b1838',0.85]}/>
    {near(A,16)&&<DeskA s={s} tex={tex}/>}
    {near(B,16)&&<group position={B.toArray()}><Room phoneOn={phoneOn}/><pointLight position={[0.3,1.0,0.3]} intensity={0.25*phoneOn} distance={2.0} decay={2} color="#ffd9a8"/><Spot position={[-2.6,3,-0.5]} target={[0,0.7,0]} angle={0.5} penumbra={1} intensity={1.6} distance={8} color="#7d95d6"/></group>}
    {near(C0.clone().add(V(0,0,-15)),60)&&<><mesh position={[0,0,C0.z-20]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[60,80]}/><meshStandardMaterial color="#0a0c11" metalness={0.5} roughness={0.38}/></mesh><Office s={s} tex={tex}/><Tags3D s={s}/><Envs s={s}/></>}
    {near(D0,22)&&<Mine s={s} tex={tex}/>}
    {near(E0,20)&&<Meeting s={s} tex={tex}/>}
    {near(F0,40)&&<Field s={s} tex={tex}/>}
    {near(G0,30)&&<Bank s={s} tex={tex}/>}
    {near(H0,70)&&<City s={s} tex={tex}/>}
    {near(L0,20)&&<BigClock s={s}/>}
    {near(I0,20)&&<Ants s={s} tex={tex}/>}
    {near(J0,20)&&<Papers s={s}/>}
    {near(K0,30)&&<DC s={s} tex={tex}/>}
    {/* アカツキの登場場面 */}
    {near(C0,40)&&<Orb p={[0,4.2,C0.z-22]} r={0.9} s={s} o={fo(s,st(24)-0.2,en(28)+0.5,0.8,0.6)} tex={tex}/>}
    {near(F0,40)&&<Orb p={[F0.x+1.2,3.4,F0.z-7]} r={0.7} s={s} o={fo(s,st(40)-0.3,en(41)+1,0.8,0.6)} tex={tex}/>}
    {near(H0,70)&&<Orb p={[H0.x+0.5,7.5,H0.z-14]} r={1.6} s={s} o={fo(s,st(53),en(58)+0.4,1.0,0.6)} tex={tex}/>}
    {near(I0,20)&&<Orb p={[I0.x-3.3,3.6,I0.z+0.5]} r={0.36} s={s} o={fo(s,st(75)-0.2,en(75)+0.5,0.6,0.5)} tex={tex}/>}
    {near(J0,20)&&<Orb p={[J0.x+0.5,0.22,J0.z+0.15]} r={0.12} s={s} o={fo(s,st(85)-0.2,en(85)+0.3,0.6,0.5)} tex={tex}/>}
    {near(K0,30)&&<Orb p={[K0.x,1.7,K0.z-15]} r={0.9} s={s} o={fo(s,st(91),en(94)+0.5,1.2,0.5)} tex={tex}/>}
    <Dust c={p.pos} s={s}/>
  </>;};

const proj=(s:number,q:THREE.Vector3,W:number,H:number)=>{const p=pose(s);const cam=new THREE.PerspectiveCamera(p.fov,W/H,0.05,400);cam.position.copy(p.pos);cam.lookAt(p.look);cam.updateMatrixWorld();const v=q.clone().project(cam);return {x:(v.x+1)/2*W,y:(1-v.y)/2*H,vis:v.z<1};};

// ================= 画面に重ねる表示 =================
const Panel:React.FC<{o:number,top?:number,w?:number,children:any}>=({o,top=300,w=1100,children})=>o<=0?null:<div style={{position:'absolute',left:'50%',top,transform:'translate(-50%,-50%)',width:w,opacity:o,background:'rgba(10,20,50,.92)',border:'1px solid #3d5a9a',borderRadius:14,padding:'30px 44px',boxShadow:'0 10px 40px rgba(0,0,0,.45),0 0 30px rgba(90,140,255,.12)'}}>{children}</div>;
const H:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontWeight:700,fontSize:34,color:'#eef0f4',letterSpacing:1}}>{t}</div>;
const Src:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontSize:22,color:'#8f98aa',marginTop:18}}>出典：{t}</div>;
const Flag:React.FC<{s:number,a:number,b:number,code:string,name:string,what:string}>=({s,a,b,code,name,what})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:70,top:64,display:'flex',alignItems:'center',gap:18,opacity:o}}><svg width={84} height={56} viewBox="0 0 90 60" style={{boxShadow:'0 2px 14px rgba(0,0,0,.7)'}}>{FLAG[code]}</svg><div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:44,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>{name}</div><div style={{fontFamily:SANS,fontSize:24,color:'#b5bccb',letterSpacing:1,marginTop:8}}>{what}</div></div></div>;};

// 右上：定点装置（日めくり＋給料メーター）
const DAYS=['2日目','1週間','1ヶ月','3ヶ月','半年','9ヶ月','1年'];
const hudO=(s:number)=>fo(s,at(4,'あなたの給料')-0.2,st(91)-0.3,0.8,0.6)*(1-fo(s,st(7)-0.3,en(8)+0.5,0.3,0.3))*(1-fo(s,st(87)-0.3,en(90)+0.5,0.4,0.4));
const Hud:React.FC<{s:number}>=({s})=>{const o=hudO(s);if(o<=0)return null;const c=chI(s);const k=c>0?ease((s-st(CHS[c-1]))/1.6):1;const m=c>0?METER[c-1]+(METER[c]-METER[c-1])*k:METER[0];const n=DAYN[c];
  return <div style={{position:'absolute',right:34,top:50,textAlign:'right',opacity:o}}>
    <div style={{fontFamily:SANS,fontSize:20,color:'#9aa3b5',letterSpacing:4}}>超知能の誕生から</div>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:64,color:'#f2f2f2',lineHeight:1.05}}>{n}<span style={{fontSize:30}}>日目</span></div>
    <div style={{marginTop:12,fontFamily:SANS,fontSize:17,color:'#c9ccd4'}}>人に払われる給料（イメージ）</div>
    <div style={{display:'flex',alignItems:'center',justifyContent:'flex-end',gap:10,marginTop:6}}><div style={{width:120,height:10,background:'#232a38'}}><div style={{width:`${m}%`,height:'100%',background:m<50?'#e2854a':'#ffc98a'}}/></div><div style={{fontFamily:MONO,fontSize:24,color:'#ffe0b8',width:66}}>{Math.round(m)}%</div></div>
  </div>;};
const Ticks:React.FC<{s:number}>=({s})=>{const o=hudO(s);if(o<=0)return null;const c=chI(s);
  return <div style={{position:'absolute',left:'50%',bottom:40,transform:'translateX(-50%)',display:'flex',gap:46,opacity:0.85*o}}>{DAYS.map((d,i)=><div key={i} style={{textAlign:'center'}}><div style={{width:i===c?12:8,height:i===c?12:8,borderRadius:6,margin:'0 auto',background:i===c?GOLD:i<c?'#7a6a4a':'#3c4250'}}/><div style={{fontFamily:SANS,fontSize:16,color:i===c?'#e9d2a6':'#5d6474',marginTop:6}}>{d}</div></div>)}</div>;};
// 左下：物語か現実か
const Mode:React.FC<{s:number}>=({s})=>{const story=(s>=st(9)-0.4&&s<at(10,'ここからは'))||(s>=st(91)-0.3&&s<en(94)+0.5);const real=s>=at(10,'ここからは')&&s<st(87);const o=fo(s,st(9)-0.4,en(94)+0.5,0.6,0.6);if(o<=0||(!story&&!real))return null;
  return <div style={{position:'absolute',left:70,bottom:170,opacity:o,fontFamily:SANS,fontSize:22,letterSpacing:3,padding:'6px 14px',border:`1px solid ${story?'#7a6a8f':'#6a8f78'}`,color:story?'#cbb8e6':'#b8e6c6',background:'rgba(5,7,12,.5)'}}>{story?'もしもの物語（創作）':'ここからは現実の話'}</div>;};

// 5行目：豊かさと給料（イメージ）
const Rich:React.FC<{s:number}>=({s})=>{const a=at(5,'世界は')-0.2,b=en(5)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k1=ease((s-at(5,'世界は'))/2.2);const k2=cl((s-at(5,'なのに'))/0.6);
  const row=(lab:string,v:number,c:string,note:string)=><div style={{marginTop:22}}><div style={{fontFamily:SANS,fontSize:26,color:'#d0d4dc'}}>{lab}</div><div style={{display:'flex',alignItems:'center',gap:18,marginTop:8}}><div style={{width:780*v,height:30,background:c}}/><div style={{fontFamily:SANS,fontSize:24,color:'#c9ccd4',whiteSpace:'nowrap'}}>{note}</div></div></div>;
  return <Panel o={o} top={320} w={1180}><H t="超知能の後、伸びるもの・伸びないもの"/>{row('世界でつくられる物とサービスの量',0.25+0.7*k1,'#7fb0ff',k1>0.8?'人類史上いちばん豊か':'')}{row('あなたの給料',0.25,'#ffc98a',k2>0.5?'届かないかもしれない':'')}<div style={{fontFamily:SANS,fontSize:21,color:'#8f98aa',marginTop:18}}>※イメージ（このチャンネルの想定。実際のデータではありません）</div></Panel>;};
// 6行目：産業革命の版画
const Loom:React.FC<{s:number}>=({s})=>{const a=at(6,'歴史には')-0.3,b=en(6)+0.6;const o=fo(s,a,b,0.6,0.6);if(o<=0)return null;const z=1+0.06*cl((s-a)/(b-a));
  return <AbsoluteFill style={{opacity:o,background:'#05070c'}}><Img src={staticFile('ek/loom.jpg')} style={{position:'absolute',left:0,top:-80,width:1920,transform:`scale(${z})`,filter:'grayscale(1) sepia(.35) brightness(.55) contrast(1.05)'}}/><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,.8) 100%)'}}/>
    <div style={{position:'absolute',left:70,top:64,display:'flex',alignItems:'center',gap:18}}><svg width={84} height={56} viewBox="0 0 90 60">{FLAG['gb']}</svg><div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:44,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>イギリス</div><div style={{fontFamily:SANS,fontSize:24,color:'#b5bccb',marginTop:8}}>産業革命の工場</div></div></div>
    <div style={{position:'absolute',right:70,bottom:180,fontFamily:SANS,fontSize:22,color:'#c9ccd4',textAlign:'right',textShadow:'0 2px 8px #000'}}>力織機の工場（1835年の版画）<br/><span style={{fontSize:18,color:'#9aa3b5'}}>T. Allom 画・パブリックドメイン</span></div></AbsoluteFill>;};
// 60行目：産業革命（同じ版画）
const Loom2:React.FC<{s:number}>=({s})=>{const a=st(60)-0.2,b=en(60)+0.5;const o=fo(s,a,b,0.6,0.6);if(o<=0)return null;const z=1.04+0.05*cl((s-a)/(b-a));
  return <AbsoluteFill style={{opacity:o,background:'#05070c'}}><Img src={staticFile('ek/loom.jpg')} style={{position:'absolute',left:0,top:-80,width:1920,transform:`scale(${z})`,filter:'grayscale(1) sepia(.35) brightness(.55) contrast(1.05)'}}/><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,.8) 100%)'}}/>
    <div style={{position:'absolute',left:70,top:64,display:'flex',alignItems:'center',gap:18}}><svg width={84} height={56} viewBox="0 0 90 60">{FLAG['gb']}</svg><div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:44,color:'#f2f2f2',letterSpacing:4,lineHeight:1}}>イギリス</div><div style={{fontFamily:SANS,fontSize:24,color:'#b5bccb',marginTop:8}}>産業革命（1780〜1840年）</div></div></div>
    <div style={{position:'absolute',right:70,bottom:180,fontFamily:SANS,fontSize:22,color:'#c9ccd4',textAlign:'right',textShadow:'0 2px 8px #000'}}>力織機の工場（1835年の版画）<br/><span style={{fontSize:18,color:'#9aa3b5'}}>T. Allom 画・パブリックドメイン</span></div></AbsoluteFill>;};
// 7行目：問いの札
const Q:React.FC<{s:number}>=({s})=>{const a=at(7,'1年後')-0.2,b=en(7)+0.3;const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'36%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap',padding:'26px 60px',border:`2px solid ${GOLD}`,background:'rgba(5,7,12,.75)'}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',letterSpacing:4}}>最後に答えを出す問い</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:76,color:'#f2f2f2',marginTop:10}}>1年後に残る仕事 ＝ <span style={{color:GOLD}}>？</span></div></div>;};
// 8行目：タイトル
const Title:React.FC<{s:number}>=({s})=>{const a=st(8)-0.3,b=en(8)+0.6;const o=fo(s,a,b,0.6,0.5);if(o<=0)return null;const k=ease((s-a)/1.4);
  return <AbsoluteFill style={{opacity:o,alignItems:'center',justifyContent:'center',background:'rgba(5,7,12,.86)'}}><div style={{textAlign:'center'}}><div style={{fontFamily:MONO,fontSize:22,color:'#8a93a6',letterSpacing:10,marginBottom:28}}>THE DAY AFTER — 365 DAYS</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:80,color:'#f2f2f2',letterSpacing:6}}>超知能が生まれた後、</div><div style={{height:2,width:700*k,background:GOLD,margin:'26px auto'}}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:66,color:'#f2f2f2',letterSpacing:4}}>人間の<span style={{color:GOLD}}>経済</span>と<span style={{color:GOLD}}>働き方</span>はどう変わるのか</div></div></AbsoluteFill>;};
// 9行目：通知
const Notify:React.FC<{s:number}>=({s})=>{const a=at(9,'「')-0.2,b=en(9)+0.6;const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:1160,top:330,width:600,opacity:o,background:'rgba(28,32,42,.85)',border:'1px solid #3a4256',borderRadius:18,padding:'18px 24px'}}><div style={{fontFamily:SANS,fontSize:18,color:'#8a93a6'}}>ニュース速報　今</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:32,color:'#f2f2f2',marginTop:8}}>アカツキ、一般公開</div><div style={{fontFamily:SANS,fontSize:26,color:'#d6dae2',marginTop:6}}>月額 3,000円から</div></div>;};
// 11行目：クビ0人
const Zero:React.FC<{s:number}>=({s})=>{const a=at(11,'答えは')-0.2,b=en(11)+0.4;const o=fo(s,a,b);if(o<=0)return null;
  return <Panel o={o} top={300} w={760}><div style={{textAlign:'center'}}><H t="超知能の翌日、クビになった人"/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:130,color:'#f2f2f2',lineHeight:1.15}}>0<span style={{fontSize:56}}>人</span></div></div></Panel>;};
// 12行目：新人募集の札（席の上に重ねる）
const NewSeats:React.FC<{s:number,W:number,Hh:number,label:string,a:number,b:number}>=({s,W,Hh,label,a,b})=>{const o=fo(s,a,b);if(o<=0)return null;const q=proj(s,V(-1.6,1.9,C0.z-1.2),W,Hh);if(!q.vis)return null;
  return <div style={{position:'absolute',left:q.x,top:q.y-30,transform:'translate(-50%,-100%)',opacity:o,whiteSpace:'nowrap',fontFamily:SANS,fontWeight:700,fontSize:34,color:'#ffd9a8',padding:'6px 18px',border:'1px solid #ffd9a8',background:'rgba(5,7,12,.6)'}}>{label}</div>;};
// 14行目：研究のパネル
const Study:React.FC<{s:number}>=({s})=>{const a=st(14)-0.1,b=en(14)+0.3;const o=fo(s,a,b);if(o<=0)return null;
  return <Panel o={o} top={400} w={1120}><H t="スタンフォード大学 デジタル経済ラボの研究"/><div style={{display:'flex',gap:40,marginTop:20,alignItems:'baseline'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:72,color:'#f2f2f2'}}>何百万人分<span style={{fontSize:34}}>の給与記録</span></div></div><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4',marginTop:10}}>アメリカ最大級の給与計算会社 ADP のデータで、働く人の数を追跡</div><Src t="Brynjolfssonほか「Canaries in the Coal Mine?」（2026年8月更新）"/></Panel>;};
// 15〜17行目：雇用の差
const Gap:React.FC<{s:number}>=({s})=>{const a=at(15,'22歳')-0.4,b=en(17)+0.4;const o=fo(s,a,b);if(o<=0)return null;
  const k=ease((s-at(15,'19%')+0.6)/1.0);const k16=cl((s-st(16))/0.6);const k17=cl((s-st(17))/0.6);
  const bar=(lab:string,v:number,c:string,txt:string)=><div style={{display:'flex',alignItems:'center',gap:18,marginTop:16}}><div style={{width:330,fontFamily:SANS,fontSize:28,color:'#d0d4dc',textAlign:'right'}}>{lab}</div><div style={{width:560,height:34,background:'#1b2130'}}><div style={{width:`${v}%`,height:'100%',background:c}}/></div><div style={{fontFamily:MONO,fontSize:30,color:'#f2f2f2',width:120}}>{txt}</div></div>;
  return <Panel o={o} top={420} w={1240}><H t="AIの影響を受けやすい仕事に就く22〜25歳の雇用"/><div style={{fontFamily:SANS,fontSize:22,color:'#9aa3b5',marginTop:6}}>影響を受けにくい仕事の同じ年代と同じだけ伸びた場合を100とすると</div>
    {bar('本来の見込み',100,'#5d6680','100')}{bar('実際（2026年6月時点）',100-19*k,RED,String(Math.round(100-19*k)))}
    <div style={{display:'flex',gap:60,marginTop:22,fontFamily:SANS,fontSize:26,color:'#d0d4dc'}}><div style={{opacity:k16}}>差の推移：<span style={{fontFamily:MONO,color:'#c9ccd4'}}>−15%</span><span style={{fontSize:20,color:'#8f98aa'}}>（2025年7月時点）</span> → <span style={{fontFamily:MONO,color:RED}}>−19%</span><span style={{fontSize:20,color:'#8f98aa'}}>（2026年6月時点）</span></div></div>
    <div style={{marginTop:14,fontFamily:SANS,fontSize:26,color:'#b8e6c6',opacity:k17}}>経験の長い人：こうした差は見られない</div>
    <Src t="Stanford Digital Economy Lab（ADP給与データ・2026年8月更新）"/></Panel>;};
// 18行目：知識の2つの箱
const Know:React.FC<{s:number}>=({s})=>{const a=at(18,'教科書')-0.3,b=en(18)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k2=cl((s-at(18,'書けないコツ'))/0.5);
  const box=(t:string,who:string,c:string,op:number)=><div style={{flex:1,opacity:op,border:`1px solid ${c}`,padding:'22px 26px',background:'rgba(5,7,12,.6)'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,color:'#f2f2f2'}}>{t}</div><div style={{fontFamily:SANS,fontSize:28,color:c,marginTop:10}}>→ {who}</div></div>;
  return <Panel o={o} top={300} w={1160}><H t="なぜ若い人から？（研究者の説明）"/><div style={{display:'flex',gap:30,marginTop:20}}>{box('教科書に書ける知識','AIが持っている',BLUE,1)}{box('書けないコツ','ベテランの頭の中',GOLD,k2)}</div></Panel>;};
// 20行目：10年後
const Years:React.FC<{s:number}>=({s})=>{const a=at(20,'新人が育たない')-0.2,b=en(20)+0.5;const o=fo(s,a,b);if(o<=0)return null;const y=2026+Math.min(10,Math.floor(cl((s-a-0.2)/2.8)*10));
  return <div style={{position:'absolute',left:'50%',top:'24%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center'}}><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4',letterSpacing:4}}>早送り</div><div style={{fontFamily:MONO,fontSize:90,color:'#f2f2f2'}}>{y}</div><div style={{fontFamily:SANS,fontSize:28,color:'#e9b0a8',marginTop:4,opacity:y>=2036?1:0}}>ベテランが引退した席</div></div>;};
// 21行目：論文の題とカナリアの写真
const Canary:React.FC<{s:number}>=({s})=>{const a=st(21)-0.1,b=en(21)+0.5;const o=fo(s,a,b,0.6,0.6);if(o<=0)return null;const k=cl((s-at(21,'ただ'))/0.6);
  return <AbsoluteFill style={{opacity:o,background:'rgba(5,7,12,.9)'}}>
    <div style={{position:'absolute',left:150,top:170,width:780}}><Img src={staticFile('ek/canary.jpg')} style={{width:780,filter:'grayscale(1) sepia(.3) brightness(.7) contrast(1.05)',transform:`scale(${1+0.04*cl((s-a)/(b-a))})`}}/><div style={{fontFamily:SANS,fontSize:22,color:'#c9ccd4',marginTop:12}}>ガス検知用のカナリアを持つ鉱山の現場責任者（1928年）</div><div style={{fontFamily:SANS,fontSize:18,color:'#8f98aa',marginTop:4}}>アメリカ鉱山局・パブリックドメイン</div></div>
    <div style={{position:'absolute',left:1010,top:250,width:780}}><div style={{fontFamily:SANS,fontSize:26,color:'#9aa3b5'}}>研究者自身の注意書き</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,color:'#f2f2f2',marginTop:10,lineHeight:1.4}}>「原因とは、<br/>まだ言い切れない」</div>
      <div style={{opacity:k,marginTop:50}}><div style={{fontFamily:SANS,fontSize:26,color:'#9aa3b5'}}>それでも付けた論文の題</div><div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:40,color:'#c9ccd4',marginTop:10}}>“Canaries in the Coal Mine?”</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:60,color:GOLD,marginTop:6}}>炭鉱のカナリア？</div></div></div></AbsoluteFill>;};
const End:React.FC<{s:number,E:number}>=({s,E})=>{const o=fo(s,E-2.6,E+1,1.0,0.1);if(o<=0)return null;return <AbsoluteFill style={{opacity:o,background:'#05070c',alignItems:'center',justifyContent:'center'}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:56,color:GOLD,letterSpacing:10}}>次は 1週間後</div><div style={{fontFamily:SANS,fontSize:24,color:'#8a93a6',marginTop:20,letterSpacing:4}}>（試作はここまで）</div></AbsoluteFill>;};


// ================= 本編の表示 =================
const Full:React.FC<{o:number,children:any,bg?:string}>=({o,children,bg='rgba(5,7,12,.9)'})=>o<=0?null:<AbsoluteFill style={{opacity:o,background:bg}}>{children}</AbsoluteFill>;
const Big:React.FC<{c?:string,size?:number,children:any}>=({c='#f2f2f2',size=72,children})=><div style={{fontFamily:SERIF,fontWeight:700,fontSize:size,color:c,lineHeight:1.2}}>{children}</div>;
const Note:React.FC<{t:string}>=({t})=><div style={{fontFamily:SANS,fontSize:21,color:'#8f98aa',marginTop:16}}>{t}</div>;
// 章の頭：日めくりの1枚
const DayCard:React.FC<{s:number}>=({s})=>{let c=-1;CHS.forEach((l,i)=>{if(s>=st(l)-0.4&&s<st(l)+2.0)c=i;});if(c<0)return null;const a=st(CHS[c])-0.4,b=st(CHS[c])+2.0;const o=fo(s,a,b,0.3,0.5);const k=ease((s-a)/0.6);const n=DAYN[c+1];
  return <div style={{position:'absolute',left:'50%',top:'40%',transform:`translate(-50%,-50%) perspective(900px) rotateX(${(1-k)*-70}deg)`,transformOrigin:'50% 0%',opacity:o,width:300,background:'#ece8df',boxShadow:'0 16px 50px rgba(0,0,0,.8)',textAlign:'center'}}>
    <div style={{background:'#b8322a',color:'#fff',fontFamily:SANS,fontWeight:700,fontSize:30,padding:'10px 0',letterSpacing:4}}>誕生から</div>
    <div style={{fontFamily:SERIF,fontWeight:700,fontSize:n>=100?150:190,color:'#1d2027',lineHeight:1.1,marginTop:6}}>{n}</div>
    <div style={{fontFamily:SANS,fontWeight:700,fontSize:42,color:'#1d2027',paddingBottom:16}}>日目</div></div>;};
// 値札（物差し）
const Tag:React.FC<{who:string,price:string,c:string,sub?:string,o?:number}>=({who,price,c,sub,o=1})=><div style={{opacity:o,position:'relative',minWidth:360,width:'max-content',flexShrink:0,padding:'26px 30px 26px 56px',background:'#ece8df',clipPath:'polygon(36px 0,100% 0,100% 100%,36px 100%,0 50%)',boxShadow:'0 10px 30px rgba(0,0,0,.6)'}}>
  <div style={{position:'absolute',left:24,top:'50%',width:16,height:16,borderRadius:8,background:'#2a2d35',transform:'translateY(-50%)'}}/>
  <div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#4a4e58'}}>{who}</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:60,color:c,marginTop:4,whiteSpace:'nowrap'}}>{price}</div>{sub&&<div style={{fontFamily:SANS,fontSize:20,color:'#6a6e78',marginTop:2}}>{sub}</div>}</div>;
const Tags2:React.FC<{s:number}>=({s})=>{const o=fo(s,at(24,'値札です')-0.2,en(24)+0.4);if(o<=0)return null;const k=cl((s-at(24,'AIに'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:330,transform:'translate(-50%,-50%)',width:'max-content',display:'flex',gap:60,opacity:o}}><Tag who="人に頼むと" price="？円" c="#a8542a"/><Tag who="AIに頼むと" price="？円" c="#2a5aa8" o={k}/></div>;};
// 26行目：AIの料金グラフ（縦軸は対数）
const Cost:React.FC<{s:number}>=({s})=>{const a=st(26)-0.2,b=en(26)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-st(26)-0.4)/(DUR[25]*0.7));
  const W=860,Hh=300;const xs=[0,1,2,3].map(i=>190+i*(W-240)/3);const ys=[60,6,0.6,0.06].map(v=>30+(Math.log10(60)-Math.log10(v))/3*(Hh-60));const n=k*3;
  const pts=xs.map((x,i)=>i<=Math.floor(n)?[x,ys[i]]:null).filter(Boolean) as number[][];const fr=n-Math.floor(n);if(Math.floor(n)<3){const i=Math.floor(n);pts.push([xs[i]+(xs[i+1]-xs[i])*fr,ys[i]+(ys[i+1]-ys[i])*fr]);}
  return <Panel o={o} top={400} w={1080}><H t="同じ性能のAIを使う料金（100万語あたり）"/>
    <svg width={W} height={Hh+50} style={{marginTop:10}}>{[60,6,0.6,0.06].map((v,i)=><g key={i}><line x1={150} x2={W} y1={ys[i]} y2={ys[i]} stroke="#2a3142"/><text x={135} y={ys[i]+8} fill="#9aa3b5" fontSize={22} textAnchor="end" fontFamily="sans-serif">{v}ドル</text></g>)}
      {xs.map((x,i)=><text key={i} x={x} y={Hh+30} fill="#9aa3b5" fontSize={22} textAnchor="middle" fontFamily="sans-serif">{2021+i}年</text>)}
      <polyline points={pts.map(p=>p.join(',')).join(' ')} fill="none" stroke={BLUE} strokeWidth={5}/>{pts.map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r={8} fill={BLUE}/>)}
      {k>0.98&&<text x={xs[3]-14} y={ys[3]-24} fill="#f2f2f2" fontSize={34} fontWeight={700} textAnchor="end" fontFamily="sans-serif">3年で 約1000分の1</text>}</svg>
    <Src t="米投資会社a16zの分析「LLMflation」（2024年）"/></Panel>;};
// 27〜28行目：ランチの値札
const Lunch:React.FC<{s:number}>=({s})=>{const a=at(27,'1000円')-0.3,b=en(28)+0.4;const o=fo(s,a,b);if(o<=0)return null;const t=s-at(27,'1000円');const p=t<1?'1000円':t<1.8?'100円':t<2.6?'10円':'1円';const k28=cl((s-st(28))/0.5);
  return <div style={{position:'absolute',left:'50%',top:340,transform:'translate(-50%,-50%)',width:'max-content',display:'flex',gap:60,opacity:o,alignItems:'center'}}>
    <Tag who="AIに頼むと（たとえ）" price={`ランチ ${p}`} c="#2a5aa8" sub="これが毎年続く"/>
    <Tag who="人に頼むと" price="時給 1500円" c="#a8542a" sub="家賃も食費も下がらない" o={k28}/></div>;};
// 29行目：ホワイトボードの一文（ボードの位置にのせる）
const Board:React.FC<{s:number,W:number,Hh:number}>=({s,W,Hh})=>{const o=fo(s,at(29,'「')-0.1,en(30)+0.3);if(o<=0)return null;const q=proj(s,E0.clone().add(V(0,1.65,-2.27)),W,Hh);if(!q.vis)return null;const p2=proj(s,E0.clone().add(V(1.5,1.65,-2.27)),W,Hh);const sc=Math.max(0.4,(p2.x-q.x)/560);
  return <div style={{position:'absolute',left:q.x,top:q.y,transform:`translate(-50%,-50%) scale(${sc})`,opacity:o,whiteSpace:'nowrap',fontFamily:SANS,fontWeight:700,fontSize:72,color:'#1d2027'}}>それ、人がやる理由ありますか</div>;};
// 31〜33行目：馬
const PhotoFull:React.FC<{s:number,a:number,b:number,src:string,cap:string,cr:string,top?:number}>=({s,a,b,src,cap,cr,top=-40})=>{const o=fo(s,a,b,0.6,0.6);if(o<=0||!hasFile(src))return null;const z=1+0.06*cl((s-a)/(b-a));
  return <AbsoluteFill style={{opacity:o,background:'#05070c'}}><Img src={staticFile(src)} style={{position:'absolute',left:0,top,width:1920,transform:`scale(${z})`,filter:'grayscale(1) sepia(.35) brightness(.55) contrast(1.05)'}}/><AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 40%, rgba(0,0,0,.8) 100%)'}}/>
    <div style={{position:'absolute',right:70,bottom:180,fontFamily:SANS,fontSize:22,color:'#c9ccd4',textAlign:'right',textShadow:'0 2px 8px #000'}}>{cap}<br/><span style={{fontSize:18,color:'#9aa3b5'}}>{cr}</span></div></AbsoluteFill>;};
const Horses:React.FC<{s:number}>=({s})=>{const o=fo(s,at(32,'2670万頭')-0.3,en(32)+0.3);if(o<=0)return null;
  return <Panel o={o} top={330} w={900}><div style={{textAlign:'center'}}><H t="アメリカの農場の馬とラバ（1918年）"/><Big size={120}>2670<span style={{fontSize:56}}>万頭</span></Big><div style={{fontFamily:SANS,fontSize:26,color:'#d9b46a'}}>人類の歴史で一番多い時</div><Src t="Olmstead & Rhode（2001年の研究）"/></div></Panel>;};
const Quiz:React.FC<{s:number,a:number,b:number,q:string,ops:string[],ans:number,tA:number,top?:number}>=({s,a,b,q,ops,ans,tA,top=360})=>{const o=fo(s,a,b);if(o<=0)return null;const r=cl((s-tA)/0.4);
  return <Panel o={o} top={top} w={1100}><H t={q}/><div style={{display:'flex',gap:24,marginTop:24}}>{ops.map((x,i)=><div key={i} style={{flex:1,padding:'22px 18px',border:`2px solid ${r>0&&i===ans?GOLD:'#3a4256'}`,background:r>0&&i===ans?'rgba(217,180,106,.15)':'rgba(5,7,12,.5)',opacity:r>0&&i!==ans?1-0.6*r:1,fontFamily:SANS,fontWeight:700,fontSize:34,color:'#eef0f4',textAlign:'center'}}>{x}</div>)}</div></Panel>;};
const Count:React.FC<{s:number}>=({s})=>{const a=st(35),b=en(35)+0.3;const o=fo(s,a,b,0.2,0.2);if(o<=0)return null;const n=3-Math.min(2,Math.floor((s-a)/(DUR[34]/3)));
  return <div style={{position:'absolute',left:'50%',top:150,transform:'translate(-50%,-50%)',opacity:o,fontFamily:SERIF,fontWeight:700,fontSize:150,color:GOLD,textShadow:'0 2px 20px #000'}}>{n}</div>;};
const Ans36:React.FC<{s:number}>=({s})=>{const o=fo(s,st(36)+1.0,en(36)+0.3);if(o<=0)return null;
  return <Panel o={o} top={250} w={980}><div style={{textAlign:'center'}}><H t="1960年の農場の馬"/><Big size={92}>300万頭<span style={{fontSize:44}}>より少ない</span></Big><div style={{fontFamily:SANS,fontSize:28,color:'#e9b0a8',marginTop:6,opacity:cl((s-at(36,'9頭'))/0.4)}}>9頭いたら、8頭がいなくなった</div></div></Panel>;};
const Land:React.FC<{s:number}>=({s})=>{const a=st(37)-0.1,b=en(37)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-at(37,'500万')+0.2)/1.0);const k2=cl((s-at(37,'北海道'))/0.5);const B=250;const sm=B*Math.sqrt(200/3760);const hk=B*Math.sqrt(834/3760);
  const lab=(t:string,c='#d0d4dc')=><div style={{fontFamily:SANS,fontSize:24,color:c,marginTop:10,whiteSpace:'nowrap'}}>{t}</div>;
  return <Panel o={o} top={400} w={1240}><H t="馬のエサを作るための畑（アメリカ）"/><div style={{display:'flex',alignItems:'flex-end',gap:46,marginTop:22}}>
    <div style={{textAlign:'center'}}><div style={{width:B,height:B,background:'#8a6a3a',opacity:1-0.6*k}}/>{lab('約3760万ha（1915年）')}</div>
    <div style={{textAlign:'center',opacity:k}}><div style={{width:sm,height:sm,background:'#c99a52',margin:'0 auto'}}/>{lab('約200万ha（1960年）',GOLD)}</div>
    <div style={{opacity:k2,textAlign:'center'}}><div style={{display:'flex',gap:8,justifyContent:'center'}}>{[0,1,2,3].map(i=><div key={i} style={{width:hk,height:hk,border:'2px solid #7fb0ff'}}/>)}</div>{lab('減った分 ＞ 北海道 ×4','#b8d4ff')}</div></div>
    <Src t="Olmstead & Rhode（2001年）※エーカーをヘクタールに換算"/></Panel>;};
const PriceVs:React.FC<{s:number,a:number,b:number,l1:string,l2:string,p1:string,p2:string}>=({s,a,b,l1,l2,p1,p2})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:340,transform:'translate(-50%,-50%)',width:'max-content',display:'flex',gap:60,opacity:o}}><Tag who={l1} price={p1} c="#a8542a"/><Tag who={l2} price={p2} c="#2a5aa8"/></div>;};
const Person:React.FC<{s:number,a:number,b:number,name:string,role:string,top?:number,quote?:string,ja?:string,src?:string}>=({s,a,b,name,role,top=330,quote,ja,src})=>{const o=fo(s,a,b);if(o<=0)return null;
  return <Panel o={o} top={top} w={1120}><div style={{fontFamily:SANS,fontSize:24,color:'#9aa3b5'}}>{role}</div><Big size={64}>{name}</Big>{quote&&<div style={{marginTop:22,borderLeft:`4px solid ${GOLD}`,paddingLeft:24}}><div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:36,color:'#d6dae2'}}>“{quote}”</div><div style={{fontFamily:SANS,fontSize:30,color:'#f2f2f2',marginTop:8}}>{ja}</div></div>}{src&&<Src t={src}/>}</Panel>;};
const Jobs:React.FC<{s:number}>=({s})=>{const a=at(40,'人間は新しい')-0.3,b=en(41)+0.4;const o=fo(s,a,b);if(o<=0)return null;const L=['電話交換手','プログラマー','YouTuber'];const t41=at(41,'新しい仕事を');
  return <div style={{position:'absolute',left:'50%',top:330,transform:'translate(-50%,-50%)',width:'max-content',display:'flex',gap:50,opacity:o}}>{L.map((x,i)=>{const on=cl((s-(a+0.6+i*0.9))/0.4);const ai=cl((s-(t41+i*0.35))/0.4);return <div key={i} style={{position:'relative',opacity:on,padding:'24px 36px',border:'1px solid #ffd9a8',background:'rgba(5,7,12,.7)',fontFamily:SANS,fontWeight:700,fontSize:40,color:'#ffd9a8'}}>{x}<div style={{position:'absolute',right:-22,top:-22,width:44,height:44,borderRadius:22,background:'#9cc8ff',boxShadow:'0 0 30px 10px rgba(143,193,255,.6)',opacity:ai}}/></div>;})}</div>;};
const Hanron:React.FC<{s:number}>=({s})=>{const o=fo(s,at(42,'反対の意見')-0.2,en(42)+0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:300,transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',padding:'22px 50px',border:'2px solid #b8e6c6',background:'rgba(5,7,12,.75)'}}><div style={{fontFamily:SANS,fontSize:26,color:'#b8e6c6',letterSpacing:6}}>反論</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:52,color:'#f2f2f2',marginTop:6}}>機械が来ても、仕事は増えてきた</div></div>;};
const Bars:React.FC<{s:number,o:number,title:string,items:[string,number,string,number][],max:number,src:string,top?:number,unit?:string}>=({o,title,items,max,src,top=400})=>{if(o<=0)return null;
  return <Panel o={o} top={top} w={1100}><H t={title}/><div style={{display:'flex',alignItems:'flex-end',gap:70,height:290,marginTop:20,paddingLeft:40}}>{items.map(([l,v,txt,k],i)=><div key={i} style={{textAlign:'center',opacity:k>0?1:0}}><div style={{fontFamily:SANS,fontWeight:700,fontSize:30,color:'#f2f2f2',marginBottom:8}}>{txt}</div><div style={{width:150,height:180*v/max*ease(k),background:i===2?RED:'#7fb0ff',margin:'0 auto'}}/><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4',marginTop:10}}>{l}</div></div>)}</div><Src t={src}/></Panel>;};
const Teller:React.FC<{s:number}>=({s})=>{const o=Math.max(fo(s,at(44,'1970年')-0.3,en(44)+0.4),fo(s,at(52,'2022年')-0.4,en(52)+0.5));if(o<=0)return null;const inB=s>st(50);
  return <Bars s={s} o={o} title="アメリカの銀行の窓口係の人数" max={60} items={[['1970年',30,'約30万人',inB?1:cl((s-at(44,'1970年'))/0.6)],['2010年',60,'約60万人',inB?1:cl((s-at(44,'2010年'))/0.6)],['2022年',36.4,'約36万人',inB?cl((s-at(52,'2022年'))/0.6):0]]} src="米労働統計局（BLS）のデータ・Bessenの研究"/>;};
const Soudan:React.FC<{s:number}>=({s})=>{const o=fo(s,at(45,'窓口係は')-0.2,en(45)+0.3);if(o<=0)return null;const k=cl((s-at(45,'相談に'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:200,transform:'translate(-50%,-50%)',opacity:o,display:'flex',gap:30,alignItems:'center',fontFamily:SANS,fontWeight:700,fontSize:46,color:'#f2f2f2',whiteSpace:'nowrap',textShadow:'0 2px 12px #000'}}><span>窓口係の仕事</span><span style={{padding:'6px 22px',border:'1px solid #8a93a6',opacity:1-0.6*k}}>お金を数える</span><span>→</span><span style={{padding:'6px 22px',border:`1px solid ${GOLD}`,color:GOLD,opacity:k}}>相談に乗る</span></div>;};
const Radio:React.FC<{s:number}>=({s})=>{const o=fo(s,at(47,'研修医')-0.3,en(47)+0.4);if(o<=0)return null;const k2=cl((s-at(47,'平均年収'))/0.4);
  return <Panel o={o} top={420} w={1100}><H t="アメリカの放射線科医（2025年）"/><div style={{display:'flex',gap:60,marginTop:20}}><div><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4'}}>研修医の枠</div><Big size={84}>1208<span style={{fontSize:40}}>人</span></Big><div style={{fontFamily:SANS,fontSize:24,color:GOLD}}>過去最多</div></div><div style={{opacity:k2}}><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4'}}>平均年収</div><Big size={84}>57.1<span style={{fontSize:40}}>万ドル</span></Big><div style={{fontFamily:SANS,fontSize:24,color:GOLD}}>約8000万円超</div></div></div><Src t="米研修医マッチング（NRMP）2025年・Medscape 報告"/></Panel>;};
const CoalCard:React.FC<{s:number}>=({s})=>{const o=fo(s,at(48,'19世紀')-0.3,en(48)+0.3);if(o<=0)return null;
  return <Panel o={o} top={330} w={1100}><H t="同じ形の話"/><div style={{display:'flex',gap:40,marginTop:20,alignItems:'center',fontFamily:SANS,fontSize:32,color:'#e6e8ee'}}><div style={{flex:1,padding:20,border:'1px solid #3a4256'}}>19世紀：蒸気機関の燃費が良くなる<br/><span style={{color:GOLD,fontWeight:700}}>→ 石炭がもっと使われた</span></div><div style={{flex:1,padding:20,border:'1px solid #3a4256'}}>いま：AIで検査が速く安くなる<br/><span style={{color:GOLD,fontWeight:700}}>→ 検査そのものが増えた</span></div></div></Panel>;};
const AtmTag:React.FC<{s:number,W:number,Hh:number}>=({s,W,Hh})=>{const o=fo(s,at(50,'相談の方へ')-0.3,en(51)+0.3);if(o<=0)return null;const q=proj(s,G0.clone().add(V(1.5,1.05,0.5)),W,Hh);if(!q.vis)return null;
  return <div style={{position:'absolute',left:q.x,top:q.y,transform:'translate(-50%,-100%)',opacity:o,fontFamily:SANS,fontWeight:700,fontSize:40,color:GOLD,padding:'6px 22px',border:`1px solid ${GOLD}`,background:'rgba(5,7,12,.6)',whiteSpace:'nowrap'}}>相談</div>;};
const Chill:React.FC<{s:number,t:number}>=({s,t})=>{const o=cl(1-Math.abs(s-t)/0.5);if(o<=0)return null;return <AbsoluteFill style={{boxShadow:`inset 0 0 220px rgba(226,85,74,${0.55*o})`}}/>;};
const Down:React.FC<{s:number}>=({s})=>{const a=st(54)-0.1,b=en(54)+0.3;const o=fo(s,a,b);if(o<=0)return null;const L:[string,number][]=[['新しい薬',0.4],['新しい材料',1.2],['新しいソフト',2.0]];
  return <div style={{position:'absolute',left:'50%',top:330,transform:'translate(-50%,-50%)',width:'max-content',display:'flex',gap:40,opacity:o}}>{L.map(([w,d],i)=>{const k=ease((s-a-d-0.5)/1.2);return <Tag key={i} who={w} price={`${Math.round(100-80*k)}`} c="#2a5aa8" sub="（値段のイメージ）"/>;})}</div>;};
const SimLbl:React.FC<{s:number,W:number,Hh:number}>=({s,W,Hh})=>{const o=fo(s,st(55),at(58,'国際エネルギー')-0.3);if(o<=0)return null;const bend=cl((s-at(57,'稼いだお金'))/1.5);
  const lb=(p:THREE.Vector3,t:string,c:string,op:number)=>{const q=proj(s,H0.clone().add(p),W,Hh);return q.vis&&op>0?<div style={{position:'absolute',left:q.x,top:q.y,transform:'translate(-50%,-100%)',opacity:op*o,fontFamily:SANS,fontWeight:700,fontSize:30,color:c,whiteSpace:'nowrap',textShadow:'0 2px 10px #000'}}>{t}</div>:null;};
  return <>{lb(V(0,1.9,-1),'会社が稼いだお金','#ffd9a8',1)}{lb(V(-4.2,1.6,1.2),'人に払う給料','#ffd9a8',1)}{lb(V(5.5,2.5,0.5),'計算機と電気','#9cc8ff',bend)}{lb(V(5.2,1.4,3.2),'持ち主','#d9b46a',bend)}
    <div style={{position:'absolute',right:70,bottom:170,opacity:o,fontFamily:MONO,fontSize:20,color:'#8a93a6',letterSpacing:4,textAlign:'right'}}>SIMULATION<br/><span style={{fontFamily:SANS,letterSpacing:1}}>お金の流れ（イメージ）</span></div></>;};
const Power:React.FC<{s:number}>=({s})=>{const a=at(58,'国際エネルギー')-0.3,b=en(58)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k1=cl((s-a-0.4)/0.6),k2=cl((s-at(58,'2030年'))/0.8),k3=cl((s-at(58,'日本全体'))/0.6);
  const row=(l:string,v:number,txt:string,c:string,k:number)=><div style={{display:'flex',alignItems:'center',gap:18,marginTop:18,opacity:k>0?1:0}}><div style={{width:320,fontFamily:SANS,fontSize:26,color:'#d0d4dc',textAlign:'right'}}>{l}</div><div style={{width:600*v/945*ease(k),height:34,background:c}}/><div style={{fontFamily:SANS,fontWeight:700,fontSize:28,color:'#f2f2f2',whiteSpace:'nowrap'}}>{txt}</div></div>;
  return <Panel o={o} top={420} w={1180}><H t="世界のデータセンターが使う電力"/>{row('2024年',415,'415TWh','#7fb0ff',k1)}{row('2030年（予測）',945,'945TWh','#9cc8ff',k2)}{row('日本全体の電力消費',900,'これより少し少ない','#8a93a6',k3)}<Src t="国際エネルギー機関（IEA）「Energy and AI」2025年"/></Panel>;};
const Bill:React.FC<{s:number}>=({s})=>{const a=st(59)-0.1,b=en(59)+0.3;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-at(59,'機械に払う'))/0.8);
  const paper=(t:string,sub:string,c:string,x:number,op:number)=><div style={{position:'absolute',left:'50%',top:330,transform:`translate(calc(-50% + ${x}px),-50%)`,opacity:op,width:360,padding:'26px 28px',background:'#ece8df',boxShadow:'0 12px 40px rgba(0,0,0,.7)'}}><div style={{fontFamily:SANS,fontWeight:700,fontSize:40,color:c,textAlign:'center'}}>{t}</div>{[0,1,2,3].map(r=><div key={r} style={{height:12,background:'#b5ae9f',marginTop:18,width:`${60+rnd(r+x)*35}%`}}/>)}<div style={{fontFamily:SANS,fontSize:22,color:'#5a5e68',marginTop:18,textAlign:'center'}}>{sub}</div></div>;
  return <div style={{opacity:o}}>{paper('給与明細','人に払うお金','#2b2f38',-260-200*k,1-0.75*k)}{paper('電気料金','機械に払うお金','#2a5aa8',260-60*k,0.3+0.7*k)}</div>;};
const Wage:React.FC<{s:number}>=({s})=>{const a=at(61,'1780年')-0.3,b=at(62,'経済学では')-0.2;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a-0.3)/2.5);const k2=cl((s-at(61,'ところが'))/0.6);
  const W=860,Hh=280;const x=(t:number)=>80+t*(W-140);const y=(v:number)=>Hh-20-(v-100)/50*(Hh-60);
  return <Panel o={o} top={420} w={1100}><H t="イギリス 1人あたりの生産と労働者の実質賃金"/><svg width={W} height={Hh+40} style={{marginTop:10}}>
    <line x1={70} x2={W} y1={y(100)} y2={y(100)} stroke="#2a3142"/><text x={x(0)} y={Hh+30} fill="#9aa3b5" fontSize={22} textAnchor="middle" fontFamily="sans-serif">1780年</text><text x={x(1)} y={Hh+30} fill="#9aa3b5" fontSize={22} textAnchor="middle" fontFamily="sans-serif">1840年</text>
    <line x1={x(0)} y1={y(100)} x2={x(k)} y2={y(100+46*k)} stroke={BLUE} strokeWidth={5}/>{k>0.95&&<text x={x(1)+10} y={y(146)+8} fill={BLUE} fontSize={30} fontWeight={700} fontFamily="sans-serif">生産 +46%</text>}
    {k2>0&&<><line x1={x(0)} y1={y(100)} x2={x(k)} y2={y(100+12*k)} stroke="#ffc98a" strokeWidth={5}/>{k>0.95&&<text x={x(1)+10} y={y(112)+8} fill="#ffc98a" fontSize={30} fontWeight={700} fontFamily="sans-serif">賃金 +12%</text>}</>}</svg>
    <Src t="経済史の推計（Harley & Crafts、Feinstein）"/></Panel>;};
const Def:React.FC<{s:number}>=({s})=>{const o=fo(s,at(62,'経済学では')-0.3,en(62)+0.4);if(o<=0)return null;
  return <Panel o={o} top={330} w={1000}><div style={{fontFamily:SANS,fontSize:24,color:'#9aa3b5'}}>経済学の言葉</div><Big size={72}>エンゲルスの停滞</Big><div style={{fontFamily:SERIF,fontStyle:'italic',fontSize:32,color:'#c9ccd4'}}>Engels' pause</div><div style={{fontFamily:SANS,fontSize:30,color:'#e6e8ee',marginTop:14}}>生産が伸びても、賃金が伸びない時期</div></Panel>;};
const Life:React.FC<{s:number}>=({s})=>{const a=st(63)-0.1,b=en(63)+0.4;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a-0.3)/1.5);
  return <Panel o={o} top={330} w={1100}><H t="60年 ＝ 働く人の一生"/><div style={{position:'relative',height:140,marginTop:26}}><div style={{position:'absolute',left:0,right:0,top:30,height:50,background:'#3a3f4a'}}/><div style={{position:'absolute',left:0,top:30,height:50,width:`${100*k}%`,background:'#ffc98a',opacity:0.85}}/>
    <div style={{position:'absolute',left:0,top:92,fontFamily:SANS,fontSize:24,color:'#c9ccd4'}}>1780年（20歳）</div><div style={{position:'absolute',right:0,top:92,fontFamily:SANS,fontSize:24,color:'#c9ccd4'}}>1840年（80歳）</div><div style={{position:'absolute',left:'50%',top:-4,transform:'translateX(-50%)',fontFamily:SANS,fontSize:24,color:'#9aa3b5'}}>賃金がほぼ伸びなかった時期</div></div></Panel>;};
const Future:React.FC<{s:number}>=({s})=>{const a=st(64)-0.1,b=en(64)+0.5;const o=fo(s,a,b);if(o<=0)return null;const k=ease((s-a)/2.2);const red=cl(1-Math.abs(s-at(64,'まだ見つかって'))/0.6);
  const W=860,Hh=260;const x=(t:number)=>80+t*(W-140);
  return <Panel o={o} top={400} w={1100}><H t="超知能の後（イメージ）"/><svg width={W} height={Hh+40} style={{marginTop:10,boxShadow:`0 0 0 3px rgba(226,85,74,${red})`}}>
    <polyline points={Array.from({length:21},(_,i)=>{const t=i/20*k;return `${x(t)},${Hh-20-Math.pow(t,1.6)*(Hh-60)}`;}).join(' ')} fill="none" stroke={BLUE} strokeWidth={5}/>
    <polyline points={Array.from({length:21},(_,i)=>{const t=i/20*Math.min(k,0.62);return `${x(t)},${Hh-30-t*30}`;}).join(' ')} fill="none" stroke="#ffc98a" strokeWidth={5}/>
    {k>0.62&&<text x={x(0.66)} y={Hh-40} fill="#ffc98a" fontSize={40} fontWeight={700} fontFamily="sans-serif">？</text>}
    <text x={x(0)} y={Hh+30} fill="#9aa3b5" fontSize={22} textAnchor="middle" fontFamily="sans-serif">誕生</text><text x={x(1)} y={Hh+30} fill="#9aa3b5" fontSize={22} textAnchor="middle" fontFamily="sans-serif">2050年代</text>
    {k>0.9&&<text x={x(1)-10} y={40} fill={BLUE} fontSize={26} textAnchor="end" fontFamily="sans-serif">生産</text>}<text x={x(0.1)} y={Hh-60} fill="#ffc98a" fontSize={26} fontFamily="sans-serif">賃金</text></svg>
    <Note t="※このチャンネルのイメージ図。実際のデータではありません"/></Panel>;};
const Altman:React.FC<{s:number}>=({s})=><Person s={s} a={at(66,'OpenAI')-0.3} b={en(66)+0.4} name="サム・アルトマン" role="OpenAI CEO" top={360} quote="2.5% of their market value each year" ja="会社と土地の価値に、毎年2.5%の税を" src="エッセイ『Moore's Law for Everything』2021年3月"/>;
const Ubi:React.FC<{s:number}>=({s})=>{const o=fo(s,st(67)-0.1,en(67)+0.3);if(o<=0)return null;return <div style={{position:'absolute',left:'50%',top:330,transform:'translate(-50%,-50%)',opacity:o}}><Tag who="10年後、アメリカの大人ひとりに" price="毎年 約1万3500ドル" c="#2a7a4a" sub="約200万円・本人の試算（前提つき）"/></div>;};
const Exp:React.FC<{s:number}>=({s})=>{const o=fo(s,at(68,'アルトマンが')-0.3,en(68)+0.3);if(o<=0)return null;
  return <Panel o={o} top={400} w={1100}><H t="お金を配る実験（2020年〜）"/><div style={{display:'flex',gap:50,marginTop:20}}>{[['3000','人'],['毎月1000','ドル'],['3','年間']].map(([a2,b2],i)=><Big key={i} size={80}>{a2}<span style={{fontSize:38}}>{b2}</span></Big>)}</div><Src t="OpenResearch 無条件給付研究（2024年発表）"/></Panel>;};
const Hours:React.FC<{s:number}>=({s})=>{const o=fo(s,at(69,'働く時間')-0.3,en(69)+0.4);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:110,transform:'translateX(-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap',textShadow:'0 2px 12px #000'}}><div style={{fontFamily:SANS,fontSize:30,color:'#c9ccd4'}}>働く時間の減り方</div><Big size={64}>週 1時間20分 <span style={{color:GOLD}}>＝ 1日 約11分</span></Big></div>;};
const Use:React.FC<{s:number}>=({s})=>{const a=st(70)-0.1,b=en(70)+0.3;const o=fo(s,a,b);if(o<=0)return null;const L=['家賃','交通費','食べ物'];
  return <div style={{position:'absolute',left:'50%',top:340,transform:'translate(-50%,-50%)',width:'max-content',display:'flex',gap:50,opacity:o}}>{L.map((x,i)=><div key={i} style={{opacity:cl((s-at(70,x))/0.4),width:260,padding:'30px 0',textAlign:'center',border:'1px solid #ffd9a8',background:'rgba(5,7,12,.75)',fontFamily:SANS,fontWeight:700,fontSize:48,color:'#ffd9a8'}}>{x}</div>)}</div>;};
const Alaska:React.FC<{s:number}>=({s})=>{const o=fo(s,at(71,'2025年')-0.3,en(71)+0.3);if(o<=0)return null;
  return <Panel o={o} top={400} w={900}><div style={{textAlign:'center'}}><H t="アラスカ州の配当（2025年）"/><Big size={100}>1人 1000<span style={{fontSize:48}}>ドル</span></Big><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4'}}>受け取った人：60万人以上</div><Src t="アラスカ州歳入局"/></div></Panel>;};
const Envelope:React.FC<{s:number}>=({s})=>{const a=at(72,'配るお金で')-0.2,b=en(72)+0.4;const o=fo(s,a,b);if(o<=0)return null;const txt='「もう少し、お願いします」';const n=Math.floor(cl((s-a-0.3)/2.4)*txt.length);const ai=cl((s-at(72,'その頼み方'))/0.4);
  return <div style={{position:'absolute',left:'50%',top:330,transform:'translate(-50%,-50%)',opacity:o,width:700,height:380,background:'#ece8df',boxShadow:'0 14px 50px rgba(0,0,0,.8)'}}><div style={{position:'absolute',left:0,right:0,top:0,height:0,borderLeft:'350px solid transparent',borderRight:'350px solid transparent',borderTop:'170px solid #d9d3c4'}}/><div style={{position:'absolute',left:60,top:220,fontFamily:SERIF,fontWeight:700,fontSize:44,color:'#2b2f38'}}>{txt.slice(0,n)}</div>
    <div style={{position:'absolute',left:60+Math.min(n,txt.length)*44,top:236,width:30,height:30,borderRadius:15,background:'#9cc8ff',boxShadow:'0 0 30px 12px rgba(143,193,255,.7)',opacity:ai}}/></div>;};
const Keynes:React.FC<{s:number}>=({s})=><Person s={s} a={at(77,'経済学者')-0.3} b={en(77)+0.4} name="ジョン・メイナード・ケインズ" role="経済学者・1930年の予言" top={360} quote="three-hour shifts or a fifteen-hour week" ja="1日3時間、週15時間の労働" src="「孫の世代の経済的可能性」1930年"/>;
const Left4:React.FC<{s:number}>=({s})=>{const o=fo(s,st(78)-0.1,en(78)+0.3);if(o<=0)return null;const k=cl((s-at(78,'あと4年'))/0.5);
  const cal=(y:string,c:string,op:number)=><div style={{opacity:op,width:240,background:'#ece8df',textAlign:'center',boxShadow:'0 12px 40px rgba(0,0,0,.7)'}}><div style={{background:c,color:'#fff',fontFamily:SANS,fontWeight:700,fontSize:26,padding:'8px 0'}}>{y==='2026'?'いま':'約束の年'}</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:90,color:'#1d2027'}}>{y}</div></div>;
  return <div style={{position:'absolute',left:'50%',top:330,transform:'translate(-50%,-50%)',width:'max-content',opacity:o,display:'flex',gap:40,alignItems:'center'}}>{cal('2026','#3a4256',1)}<div style={{fontFamily:SANS,fontWeight:700,fontSize:46,color:GOLD,opacity:k,whiteSpace:'nowrap'}}>→ あと4年 →</div>{cal('2030','#b8322a',1)}</div>;};
const Week15:React.FC<{s:number}>=({s})=>{const o=fo(s,at(79,'働く時間')-0.3,en(79)+0.4);if(o<=0)return null;const k=cl((s-at(79,'仕事の方が'))/0.5);
  return <div style={{position:'absolute',left:'50%',top:300,transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',padding:'26px 60px',border:'1px solid #3a4256',background:'rgba(5,7,12,.8)',whiteSpace:'nowrap'}}><Big size={70}>週15時間 <span style={{color:k>0.5?RED:'#b8e6c6'}}>{k>0.5?'しか仕事がない':'働けば足りる'}</span></Big></div>;};
const Hands:React.FC<{s:number}>=({s})=>{const o=fo(s,at(81,'配管工')-0.3,en(81)+0.3);if(o<=0)return null;const L=['配管工','介護','大工'];
  return <div style={{position:'absolute',left:'50%',top:330,transform:'translate(-50%,-50%)',width:'max-content',display:'flex',gap:50,opacity:o}}>{L.map((x,i)=><div key={i} style={{opacity:cl((s-at(81,x))/0.4),width:260,padding:'30px 0',textAlign:'center',border:`1px solid ${GOLD}`,background:'rgba(5,7,12,.75)',fontFamily:SANS,fontWeight:700,fontSize:52,color:'#f2f2f2'}}>{x}</div>)}<div style={{position:'absolute',left:0,right:0,top:150,textAlign:'center',fontFamily:SANS,fontSize:26,color:'#9aa3b5'}}>手を使う仕事（ロボットの体は、頭ほど速く作れない）</div></div>;};
const Quartet:React.FC<{s:number}>=({s})=>{const o=fo(s,at(82,'弦楽')-0.3,en(82)+0.4);if(o<=0)return null;
  return <Panel o={o} top={330} w={900}><div style={{textAlign:'center'}}><H t="弦楽四重奏"/><div style={{display:'flex',justifyContent:'center',gap:60,marginTop:16}}>{['200年前','いま'].map((x,i)=><div key={i}><div style={{fontFamily:SANS,fontSize:26,color:'#9aa3b5'}}>{x}</div><Big size={90}>4<span style={{fontSize:40}}>人</span></Big></div>)}</div><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4'}}>人が人に頼みたい仕事は、人の手が要る</div></div></Panel>;};
const Seki:React.FC<{s:number}>=({s})=>{const o=fo(s,st(84)-0.1,en(84)+0.8);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'38%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap',padding:'30px 70px',border:`2px solid ${GOLD}`,background:'rgba(5,7,12,.82)'}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',letterSpacing:4}}>1年後に残る仕事 ＝</div><Big size={110}>責任を取る係</Big></div>;};
const Colors:React.FC<{s:number}>=({s})=>{const a=st(87)-0.2,b=en(90)+0.5;const o=fo(s,a,b,0.6,0.6);if(o<=0)return null;
  const card=(c:string,t:string,items:string,l:number)=>{const on=cl((s-st(l)+0.1)/0.4);const cur=s>=st(l)&&s<(l<90?st(l+1):99999);return <div style={{flex:1,opacity:on*(cur||s<st(88)?1:0.45),border:`2px solid ${c}`,background:'rgba(5,7,12,.7)',padding:'26px 26px',minHeight:300}}><div style={{width:40,height:40,borderRadius:20,background:c}}/><div style={{fontFamily:SERIF,fontWeight:700,fontSize:46,color:'#f2f2f2',marginTop:14}}>{t}</div><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4',marginTop:12,lineHeight:1.5}}>{items}</div></div>;};
  return <Full o={o} bg="rgba(5,7,12,.86)"><div style={{position:'absolute',left:0,right:0,top:110,textAlign:'center',fontFamily:SERIF,fontWeight:700,fontSize:56,color:'#f2f2f2',letterSpacing:6}}>今日の話の、確かさの3色</div><div style={{position:'absolute',left:110,right:110,top:250,display:'flex',gap:36}}>{card('#5fbf7f','事実','若い人の雇用の差／AIの値段／馬／窓口係／放射線科医／お金を配る実験',88)}{card('#e2c14a','話が先に走っている','誕生から1年でここまで進む、という速さ',89)}{card('#8a93a6','誰にも分からない','超知能の後に、新しい仕事がどれだけ生まれるか',90)}</div></Full>;};
const Nippo:React.FC<{s:number}>=({s})=>{const a=st(93)-0.1,b=en(94)+0.5;const o=fo(s,a,b,0.5,0.6);if(o<=0)return null;const stamp=cl((s-at(93,'異常なし'))/0.25);const ai=cl((s-at(94,'アカツキ'))/0.6);const gone=cl((s-at(94,'アカツキ')-0.8)/1.0);
  return <Full o={o} bg="rgba(5,7,12,.82)"><div style={{position:'absolute',left:'50%',top:'42%',transform:'translate(-50%,-50%)',width:620,padding:'34px 44px',background:'#ece8df',boxShadow:'0 16px 50px rgba(0,0,0,.8)'}}>
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'baseline'}}><div style={{fontFamily:SANS,fontWeight:700,fontSize:44,color:'#2b2f38'}}>日報</div><div style={{fontFamily:SANS,fontSize:22,color:'#5a5e68'}}>夜勤・設備担当</div></div>
    {[0,1,2,3,4].map(r=><div key={r} style={{height:12,marginTop:22,width:`${55+rnd(r*3)*40}%`,background:ai>0?`rgba(127,176,255,${1-gone})`:'#9a9384',boxShadow:ai>0?`0 0 ${14*(1-gone)}px rgba(127,176,255,.9)`:'none',opacity:1-gone*0.95}}/>)}
    <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginTop:30}}><div style={{fontFamily:SERIF,fontWeight:700,fontSize:48,color:'#2b2f38'}}>異常なし</div><div style={{width:96,height:96,borderRadius:48,border:'5px solid #c8322a',color:'#c8322a',fontFamily:SERIF,fontWeight:700,fontSize:30,display:'flex',alignItems:'center',justifyContent:'center',opacity:stamp,transform:`scale(${1.4-0.4*stamp}) rotate(-8deg)`}}>ハヤト</div></div></div></Full>;};
const Q2:React.FC<{s:number}>=({s})=>{const o=fo(s,at(80,'1年後')-0.2,en(80)+0.3);if(o<=0)return null;
  return <div style={{position:'absolute',left:'50%',top:'36%',transform:'translate(-50%,-50%)',opacity:o,textAlign:'center',whiteSpace:'nowrap',padding:'26px 60px',border:`2px solid ${GOLD}`,background:'rgba(5,7,12,.75)'}}><div style={{fontFamily:SANS,fontSize:28,color:'#c9ccd4',letterSpacing:4}}>最初の問い</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:76,color:'#f2f2f2',marginTop:10}}>1年後に残る仕事 ＝ <span style={{color:GOLD}}>？</span></div></div>;};
const Last:React.FC<{s:number}>=({s})=>{const o=fo(s,st(97)-0.3,en(97)+0.6,0.5,0.5);if(o<=0)return null;
  return <Full o={o} bg="#05070c"><div style={{position:'absolute',left:0,right:0,top:'44%',transform:'translateY(-50%)',textAlign:'center',fontFamily:SERIF,fontWeight:700,fontSize:54,color:'#f2f2f2',lineHeight:1.6}}>今日あなたがした仕事のうち、<br/>あなたにしかできなかったものは、<span style={{color:GOLD}}>何割</span>ありましたか。</div></Full>;};
const Phone:React.FC<{s:number}>=({s})=>{const o=fo(s,at(98,'あなたが毎日')-0.2,en(98)+0.6);if(o<=0)return null;
  return <div style={{position:'absolute',right:120,top:260,width:'max-content',whiteSpace:'nowrap',opacity:o,background:'rgba(28,32,42,.95)',border:'1px solid #5a6a8a',borderRadius:22,padding:'24px 30px',boxShadow:'0 0 60px rgba(143,193,255,.45)'}}><div style={{fontFamily:SANS,fontSize:24,color:'#9cc8ff'}}>● アカツキ　今</div><div style={{fontFamily:SANS,fontWeight:700,fontSize:36,color:'#f2f2f2',marginTop:8}}>今日の仕事、まとめておきました</div></div>;};
const Sub99:React.FC<{s:number}>=({s})=>{const a=st(99)-0.2,b=en(99)+0.5;const o=fo(s,a,b);if(o<=0)return null;const k=cl((s-at(99,'チャンネル登録'))/0.4);const ring=cl((s-st(99)-0.6)/0.6);
  return <Full o={o} bg="rgba(5,7,12,.85)"><div style={{position:'absolute',left:'50%',top:'38%',transform:'translate(-50%,-50%)',display:'flex',gap:80,alignItems:'center'}}>
    <div style={{position:'relative',width:300,background:'#ece8df',textAlign:'center',boxShadow:'0 12px 40px rgba(0,0,0,.7)'}}><div style={{background:'#b8322a',color:'#fff',fontFamily:SANS,fontWeight:700,fontSize:28,padding:'8px 0'}}>答え合わせの日</div><div style={{fontFamily:SERIF,fontWeight:700,fontSize:100,color:'#1d2027',lineHeight:1.2}}>1年後</div>
      <svg width={360} height={200} style={{position:'absolute',left:-30,top:40}}><ellipse cx={180} cy={100} rx={165} ry={78} fill="none" stroke="#e2554a" strokeWidth={8} strokeDasharray={1100} strokeDashoffset={1100*(1-ring)}/></svg></div>
    <div style={{opacity:k,textAlign:'center'}}><div style={{fontFamily:SANS,fontWeight:700,fontSize:44,color:'#fff',background:'#cc2b2b',padding:'18px 44px',borderRadius:12}}>チャンネル登録</div><div style={{fontFamily:SANS,fontSize:26,color:'#c9ccd4',marginTop:18}}>コメントで予想を残しておいてください</div></div></div></Full>;};
const Fin:React.FC<{s:number,E:number}>=({s,E})=>{const a=st(100)-0.3;if(s<a)return null;const o=cl((s-a)/0.6);const dot=1-cl((s-en(100)-0.3)/1.4);
  return <AbsoluteFill style={{opacity:o,background:'#05070c'}}><div style={{position:'absolute',left:'50%',top:'45%',width:24,height:24,marginLeft:-12,marginTop:-12,borderRadius:12,background:'#ffe9c8',boxShadow:`0 0 ${40*dot}px ${16*dot}px rgba(255,220,170,.7)`,opacity:dot,transform:`scale(${0.3+0.7*dot})`}}/><div style={{position:'absolute',left:70,top:70,fontFamily:MONO,fontSize:20,color:'#8a93a6',letterSpacing:8,opacity:fo(s,a+0.5,E,0.8,1)}}>THE DAY AFTER</div></AbsoluteFill>;};

// 字幕：下中央・白の太字・黒フチ。26文字以内で区切って、パッと切り替える
const SUB_OFF=new Set([8,97]);
const Sub:React.FC<{s:number}>=({s})=>{let i=-1;for(let k=0;k<DUR.length;k++){if(s>=ST[k]-0.05&&s<ST[k]+DUR[k]+0.25){i=k;break;}}if(i<0||SUB_OFF.has(i+1))return null;const tx=T[i];
  const parts=tx.split(/(?<=[。、」])/).reduce((a:string[],x)=>{if(a.length&&(a[a.length-1]+x).length<=26)a[a.length-1]+=x;else a.push(x);return a;},[]);const tot=parts.reduce((a,x)=>a+x.length,0);let acc=0,show=parts[parts.length-1];for(const x of parts){acc+=x.length;if(s-ST[i]<acc/tot*DUR[i]){show=x;break;}}
  const stroke='-3px -3px 0 #000,3px -3px 0 #000,-3px 3px 0 #000,3px 3px 0 #000,0 3px 0 #000,0 -3px 0 #000,3px 0 0 #000,-3px 0 0 #000,0 4px 14px rgba(0,0,0,.8)';
  return <div style={{position:'absolute',left:0,right:0,bottom:96,textAlign:'center',fontFamily:SANS,fontWeight:800,fontSize:46,color:'#ffffff',letterSpacing:2,textShadow:stroke}}>{show}</div>;};

// 1本目と同じ、紺の夜空と星
const SKY='radial-gradient(ellipse at 50% 38%, #1c2f66 0%, #101d45 45%, #070e26 100%)';
const STARS=Array.from({length:260},(_,i)=>[rnd(i*1.31)*1920,rnd(i*2.17)*1080,0.6+rnd(i*3.7)*1.6,rnd(i*5.3)]);
const Stars:React.FC<{f:number}>=({f})=><svg width={1920} height={1080} style={{position:'absolute',left:0,top:0}}>{STARS.map(([x,y,r,ph],i)=><circle key={i} cx={x} cy={y} r={r} fill={ph>0.85?'#cfe0ff':'#fff'} opacity={0.25+0.45*(0.5+0.5*Math.sin(f*0.05+ph*20))}/>)}</svg>;
// 実写カット（フリー素材・1カット最長5秒・同じ素材は1回まで）。ファイルが無ければ何も出さない
const CLIPS:[string,()=>number,()=>number,string][]=[
  ['ek/v/01_office.mp4',()=>st(11)+0.2,()=>st(11)+4.2,'オフィス'],
  ['ek/v/02_horse.mp4',()=>st(33)-0.1,()=>st(33)+3.3,'農場の馬'],
  ['ek/v/03_tractor.mp4',()=>st(34)-0.1,()=>at(34,'さて')-0.1,'トラクター'],
  ['ek/v/04_bank.mp4',()=>st(45)-0.1,()=>st(45)+3.9,'お金を数える仕事'],
  ['ek/v/05_scan.mp4',()=>st(47)-0.1,()=>at(47,'研修医')-0.3,'画像診断'],
  ['ek/v/06_steam.mp4',()=>at(48,'19世紀')-0.1,()=>at(48,'19世紀')+3.4,'蒸気機関'],
  ['ek/v/07_factory.mp4',()=>st(54)-0.1,()=>st(54)+3.6,'24時間動く工場'],
  ['ek/v/09_cash.mp4',()=>st(65)+1.8,()=>st(65)+5.8,'お金'],
  ['ek/v/10_ants.mp4',()=>at(73,'北海道')-0.2,()=>at(73,'北海道')+3.6,'アリ'],
  ['ek/v/11_hands.mp4',()=>at(81,'配管工')-0.2,()=>en(81)+0.3,'手を使う仕事'],
  ['ek/v/12_quartet.mp4',()=>at(82,'弦楽')-0.2,()=>at(82,'弦楽')+3.8,'弦楽四重奏'],
];
const Clips:React.FC<{s:number}>=({s})=><>{CLIPS.map(([src,fa,fb,cap],i)=>{if(!hasFile(src))return null;const a=fa(),b=Math.min(fb(),a+5);const o=fo(s,a,b,0.25,0.3);if(o<=0)return null;const z=1.02+0.05*cl((s-a)/(b-a));
  return <Sequence key={i} from={Math.round(a*FPS)} durationInFrames={Math.round((b-a+0.1)*FPS)} layout="none"><AbsoluteFill style={{opacity:o,background:'#000'}}>
    <AbsoluteFill style={{transform:`scale(${z})`}}><OffthreadVideo src={staticFile(src)} muted style={{width:'100%',height:'100%',objectFit:'cover'}}/></AbsoluteFill>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(4,10,30,.55) 100%)'}}/>
    <AbsoluteFill style={{background:'linear-gradient(to top, rgba(4,8,24,.6) 0%, rgba(4,8,24,0) 26%)'}}/>
    <AbsoluteFill style={{background:'radial-gradient(ellipse 620px 320px at 100% 0%, rgba(4,8,24,.75) 0%, rgba(4,8,24,0) 100%)'}}/>
    <div style={{position:'absolute',left:70,top:150,fontFamily:SANS,fontSize:22,letterSpacing:3,color:'#e8eefc',padding:'6px 14px',background:'rgba(8,16,40,.6)',border:'1px solid rgba(160,190,255,.5)'}}>{cap}（実写・イメージ）</div>
  </AbsoluteFill></Sequence>;})}</>;
const hasFile=(n:string)=>{try{return getStaticFiles().some(f=>f.name===n);}catch(e){return false;}};
export const Cine8:React.FC=()=>{const f=useCurrentFrame();const {width,height}=useVideoConfig();const s=f/FPS;const END=C8_DUR/FPS;
  const bgm=hasFile('ek/bgm.mp3');const hasVoice=hasFile('ek/001.wav');
  return <AbsoluteFill style={{background:SKY}}>
    <Stars f={f}/>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.35}} camera={{fov:30,position:[0,1.6,8],near:0.02,far:300}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(2,6,20,.5) 100%)'}}/>
    <div style={{position:'absolute',left:0,right:0,top:0,height:'14%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to bottom, black, transparent)'}}/>
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:'14%',backdropFilter:'blur(3px)',WebkitMaskImage:'linear-gradient(to top, black, transparent)'}}/>
    <Grain f={f}/>
    <div style={{position:'absolute',left:70,top:70,fontFamily:MONO,fontSize:20,color:'#8a93a6',letterSpacing:8,opacity:fo(s,0.8,st(2)+0.5,0.8,0.6)}}>THE DAY AFTER</div>
    <Rich s={s}/>
    <Loom s={s}/>
    <Q s={s}/>
    <Notify s={s}/>
    <Zero s={s}/>
    <NewSeats s={s} W={width} Hh={height} label="新人の席（来年の募集）" a={at(12,'来年')-0.3} b={en(12)+0.4}/>
    {fo(s,st(19)+0.2,en(19)+0.4)>0&&<div style={{position:'absolute',left:'50%',top:150,transform:'translateX(-50%)',opacity:fo(s,st(19)+0.2,en(19)+0.4),fontFamily:SERIF,fontWeight:700,fontSize:60,color:'#f2f2f2',whiteSpace:'nowrap',textShadow:'0 2px 16px #000'}}>先に消えるのは <span style={{color:RED}}>新人の席</span></div>}
    <Flag s={s} a={st(13)} b={en(17)+0.4} code="us" name="アメリカ" what="若い人の雇用（スタンフォード大学の研究）"/>
    <Study s={s}/>
    <Gap s={s}/>
    <Know s={s}/>
    <Years s={s}/>
    <Canary s={s}/>
    <Tags2 s={s}/><Cost s={s}/><Lunch s={s}/><Board s={s} W={width} Hh={height}/>
    <Flag s={s} a={st(25)} b={en(28)+0.3} code="us" name="アメリカ" what="AIの利用料金"/>
    <PhotoFull s={s} a={st(31)+1.4} b={en(31)+0.3} src="ek/horse.jpg" cap="馬で畑を耕す（1910年ごろ）" cr="パブリックドメイン"/>
    <Flag s={s} a={st(32)} b={en(38)+0.3} code="us" name="アメリカ" what="農場の馬"/>
    <Horses s={s}/><PhotoFull s={s} a={st(33)-0.1} b={en(33)+0.3} src="ek/horse2.jpg" cap="馬の働き手（1910年代のアメリカ）" cr="パブリックドメイン"/>
    <Quiz s={s} a={at(34,'さて')-0.2} b={st(36)+1.0} q="1960年、農場の馬は何頭になった？" ops={['A　2000万頭','B　1000万頭','C　300万頭より少ない']} ans={2} tA={st(36)} top={440}/>
    <Count s={s}/><Ans36 s={s}/><Land s={s}/>
    <PriceVs s={s} a={st(38)} b={en(38)+0.3} l1="馬に頼むと" l2="トラクターに頼むと" p1="高い" p2="安い"/>
    <Person s={s} a={st(39)} b={en(39)+0.4} name="ワシリー・レオンチェフ" role="ノーベル経済学賞（1973年）を受けた経済学者" top={330}/>
    <Jobs s={s}/>
    <Hanron s={s}/>
    <Flag s={s} a={st(43)} b={en(45)+0.3} code="us" name="アメリカ" what="銀行の窓口係"/>
    <Quiz s={s} a={at(43,'銀行の')-0.2} b={st(44)+0.6} q="ATMが広まったあと、銀行の窓口係は？" ops={['増えた','減った']} ans={0} tA={st(44)} top={380}/>
    <Teller s={s}/><Soudan s={s}/>
    <Person s={s} a={at(46,'2016年')-0.3} b={en(46)+0.4} name="ジェフリー・ヒントン" role="AI研究の第一人者・2024年ノーベル物理学賞" top={380} quote="People should stop training radiologists now." ja="放射線科医の育成は、もうやめるべきだ" src="2016年の講演"/>
    <Flag s={s} a={st(47)} b={en(47)+0.3} code="us" name="アメリカ" what="放射線科医"/>
    <Radio s={s}/><CoalCard s={s}/>
    <AbsoluteFill style={{background:'#000',opacity:fo(s,en(49)+0.1,st(50)-0.05,0.15,0.2)}}/>
    <AtmTag s={s} W={width} Hh={height}/><Chill s={s} t={at(51,'もう先に')+0.3}/>
    <Down s={s}/><SimLbl s={s} W={width} Hh={height}/><Power s={s}/><Bill s={s}/>
    <Loom2 s={s}/>
    <Flag s={s} a={st(61)} b={en(63)+0.3} code="gb" name="イギリス" what="産業革命の賃金"/>
    <Wage s={s}/><Def s={s}/><Life s={s}/><Future s={s}/><Chill s={s} t={at(64,'まだ見つかって')+0.2}/>
    <Altman s={s}/><Ubi s={s}/>
    <Flag s={s} a={st(68)} b={en(70)+0.3} code="us" name="アメリカ" what="お金を配る実験"/>
    <Exp s={s}/><Hours s={s}/><Use s={s}/>
    <Flag s={s} a={st(71)} b={en(71)+0.3} code="us" name="アメリカ・アラスカ州" what="石油のお金を配る"/>
    <Alaska s={s}/><Envelope s={s}/>
    <Flag s={s} a={st(73)} b={en(74)+0.3} code="jp" name="日本" what="北海道大学の研究（アリの巣）"/>
    <Flag s={s} a={st(77)} b={en(77)+0.3} code="gb" name="イギリス" what="ケインズの予言"/>
    <Keynes s={s}/><Left4 s={s}/><Week15 s={s}/><Q2 s={s}/><Hands s={s}/><Quartet s={s}/><Seki s={s}/>
    <Colors s={s}/><Nippo s={s}/><Last s={s}/><Phone s={s}/><Sub99 s={s}/>
    <Clips s={s}/>
    <DayCard s={s}/>
    <Hud s={s}/>
    <Ticks s={s}/>
    <Mode s={s}/>
    <Title s={s}/>
    <Fin s={s} E={END}/>
    <Sub s={s}/>
    {hasVoice&&DUR.map((d,i)=><Sequence key={i} from={Math.round(ST[i]*FPS)} layout="none"><Audio src={staticFile(`ek/${String(i+1).padStart(3,'0')}.wav`)}/></Sequence>)}
    {bgm&&<Audio loop src={staticFile('ek/bgm.mp3')} volume={(fr:number)=>{const t=fr/FPS;const base=t<30?0.16:t<32?0.16-(t-30)/2*0.07:0.09;return base*Math.min(1,t/1.5)*Math.min(1,Math.max(0,(END-t)/2.5));}}/>}
    <AbsoluteFill style={{background:'#000',opacity:cl(1-s/0.8)}}/>
  </AbsoluteFill>;};
// 確認用：各行の途中のコマ
const CKF=[...ST.map((t,i)=>t+DUR[i]*0.5),...ST.map((t,i)=>t+DUR[i]*0.92)].sort((a,b)=>a-b);
export const C8_CHECK=CKF.length;
export const Cine8Check:React.FC=()=>{const f=useCurrentFrame();return <Sequence from={-Math.round(CKF[f]*FPS)} layout="none"><Cine8/></Sequence>;};
export const C8_CKT=CKF;

// ================= サムネ（3案） =================
const TRED='#e5262f',TGOLD='#ffd23a';
const tsh='5px 5px 0 #000,-5px 5px 0 #000,5px -5px 0 #000,-5px -5px 0 #000,0 5px 0 #000,0 -5px 0 #000,5px 0 0 #000,-5px 0 0 #000,0 10px 30px rgba(0,0,0,.85)';
export const Thumb8:React.FC<{v:number}>=({v})=>{const {width,height}=useVideoConfig();
  const s=v===1?en(96)+0.4:v===2?at(36,'9頭')+3.0:en(12)-0.5;
  const band=v===1?'超知能 誕生から365日':v===2?'超知能が生まれた後の1年':'超知能 誕生から2日目';
  return <AbsoluteFill style={{background:'#05070c'}}>
    <ThreeCanvas width={width} height={height} gl={{antialias:true,toneMapping:THREE.ACESFilmicToneMapping,toneMappingExposure:1.35}} camera={{fov:30,position:[0,1.6,8],near:0.02,far:300}}><World s={s}/></ThreeCanvas>
    <AbsoluteFill style={{background:'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 35%, rgba(0,0,0,.7) 100%)'}}/>
    {v===1&&<div style={{position:'absolute',left:0,right:0,top:120,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:tsh,lineHeight:1.12}}>
      <div style={{fontSize:150}}>世界は豊かに。</div><div style={{fontSize:190}}><span style={{color:TRED}}>給料</span>は消える。</div></div>}
    {v===2&&<div style={{position:'absolute',left:0,right:0,top:110,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:tsh,lineHeight:1.12}}>
      <div style={{fontSize:140}}>馬は9頭中8頭が消えた</div><div style={{fontSize:210}}>次は<span style={{color:TRED}}>人間</span></div></div>}
    {v===3&&<div style={{position:'absolute',left:0,right:0,top:120,textAlign:'center',fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:tsh,lineHeight:1.12}}>
      <div style={{fontSize:150}}>最初に消えるのは</div><div style={{fontSize:210}}><span style={{color:TRED}}>新人</span>の席</div></div>}
    <div style={{position:'absolute',left:0,right:0,bottom:0,height:130,background:TGOLD,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:SANS,fontWeight:900,fontSize:74,color:'#111',letterSpacing:6}}>{band}</div>
  </AbsoluteFill>;};

// ================= サムネ（1本目の型：紺の夜空・左に大きな文字・右にアカツキ） =================
const ThumbOrb:React.FC=()=>{const tex=useMemo(glowTex,[]);return <><ambientLight intensity={0.4}/><Orb p={[0,0,0]} r={2.05} s={1.2} tex={tex} red={0.5}/></>;};
export const Thumb8B:React.FC<{v:number}>=({v})=>{const {width,height}=useVideoConfig();
  const Y='#ffd84a';const sh='0 6px 0 #0a1430, 0 0 40px rgba(120,170,255,.45)';
  return <AbsoluteFill style={{background:SKY}}>
    <Stars f={10}/>
    <div style={{position:'absolute',left:1090-520,top:540-520,width:1040,height:1040,borderRadius:'50%',background:'radial-gradient(circle, rgba(255,120,110,.30) 0%, rgba(150,80,160,.12) 45%, rgba(0,0,0,0) 70%)'}}/>
    <div style={{position:'absolute',left:1090-650,top:540-650,width:1300,height:1300}}><ThreeCanvas width={1300} height={1300} gl={{toneMapping:THREE.NoToneMapping}} camera={{fov:49.0,position:[0,0,8]}}><ThumbOrb/></ThreeCanvas></div>
    {/* 日めくり */}
    <div style={{position:'absolute',right:110,top:600,width:300,background:'#f4f1ea',borderRadius:10,boxShadow:'0 14px 40px rgba(0,0,0,.6)',transform:'rotate(6deg)',overflow:'hidden',textAlign:'center'}}>
      <div style={{background:'#e2554a',color:'#fff',fontFamily:SANS,fontWeight:900,fontSize:40,padding:'8px 0'}}>誕生から</div>
      <div style={{fontFamily:SERIF,fontWeight:900,fontSize:150,color:'#1a1a1a',lineHeight:1.1}}>365</div>
      <div style={{fontFamily:SANS,fontWeight:900,fontSize:40,color:'#1a1a1a',paddingBottom:12}}>日目</div></div>
    {/* 給料メーター */}
    <div style={{position:'absolute',left:90,bottom:110,fontFamily:SANS,fontWeight:900,color:'#cfe0ff',fontSize:44}}>人に払われる給料
      <div style={{display:'flex',alignItems:'center',gap:20,marginTop:12}}><div style={{width:560,height:40,background:'#1e2b55',borderRadius:8,overflow:'hidden'}}><div style={{width:'30%',height:'100%',background:'#e2554a'}}/></div><span style={{fontSize:70,color:'#fff'}}>30<span style={{fontSize:44}}>%</span></span></div></div>
    {v===1&&<div style={{position:'absolute',left:90,top:110,fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:sh,lineHeight:1.12}}>
      <div style={{fontSize:120}}>超知能が来て</div><div style={{fontSize:200,color:Y}}>給料が</div><div style={{fontSize:200}}>消える</div></div>}
    {v===2&&<div style={{position:'absolute',left:90,top:110,fontFamily:SANS,fontWeight:900,color:'#fff',textShadow:sh,lineHeight:1.12}}>
      <div style={{fontSize:120}}>1年後に残る</div><div style={{fontSize:210}}>仕事は</div><div style={{fontSize:210,color:Y}}>1つ</div></div>}
  </AbsoluteFill>;};
