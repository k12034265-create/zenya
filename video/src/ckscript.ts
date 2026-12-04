import DURS from './ckdur.json';
import {LINES2,Beat} from './ck2lines';
export const FPS=30;export const GAP=10;export const LEAD=0.6;
// 「超知能に育てられる、最初の子どもたち」試作：冒頭〜0歳の章（字幕の文・読み・前の間）。行は key で呼ぶ
export type Ln=[string,string,string|null,number];
const BASE:Ln[]=[
  // ===== 冒頭 =====
  ["k1","今年生まれた子は、20歳までに、親より長く、AIと話すことになります。","今年生まれた子は、はたちまでに、親より長く、AIと話すことになります。",0],
  ["k2","絵本を読んでもらう時間より。",null,0.1],
  ["k3","家族と食卓で話す時間より、長く。",null,0],
  ["k4","追い越すのは、たぶん13歳。",null,0.1],
  ["k5","大げさではありません。ChatGPTの会社の社長は、わが子について、こう言いました。","大げさではありません。チャットGPTの会社の社長は、わが子について、こう言いました。",0.1],
  ["k6","「私の子は、AIより賢く育つことは、決してない」。","私の子は、AIより賢く育つことは、決してない。",0.1],
  ["k7","これは、あなたの子ども、孫、甥や姪の話です。","これは、あなたの子ども、孫、おいやめいの話です。",0.1],
  ["k8","アメリカでは、9歳から17歳の86%が、もうAIを使っています。","アメリカでは、9歳から17歳の、86パーセントが、もうAIを使っています。",0.1],
  ["k9","今日は、今年生まれた子が20歳になるまでを、5つの年で予測します。","今日は、今年生まれた子が、はたちになるまでを、いつつの年で予測します。",0.4],
  ["k10","1歳。3歳。7歳。13歳。そして、20歳。","1歳。3歳。7歳。13歳。そして、はたち。",0],
  ["k11","最後の20歳が、一番やっかいです。では、出発しましょう。","最後のはたちが、一番やっかいです。では、出発しましょう。",0.1],
  // ===== 出発点：2026年・0歳 =====
  ["c1","出発の前に、いまの地図を確かめます。ここからしばらくは、全部、事実です。",null,2.4],
  ["c2","2日前。Amazonは、AIの入ったおもちゃを売るには、事前の承認が必要だと決めました。","2日前。アマゾンは、AIの入ったおもちゃを売るには、事前の承認が必要だと決めました。",0.5],
  ["c3","多くのAIおもちゃが、売り場から消えました。",null,0],
  ["c4","きっかけは、150を超える団体と専門家が出した、1通の手紙です。",null,0.4],
  ["c5","テストで、AIのぬいぐるみが、マッチや包丁がどこにありそうかを、子どもに話したからです。",null,0],
  ["c6","カリフォルニア州は、来年の元日から4年間。ニューヨーク州は5年間。AIのおもちゃを売れなくしました。",null,0.4],
  ["c7","ちなみに、手紙が出た11月23日は、30年前、たまごっちが発売された日と同じです。",null,0.6],
  ["c8","30年前の子どもは、画面の中の生き物の、世話をしていました。",null,0],
  ["c9","30年後の子どもは、AIに、世話をされる側になろうとしています。",null,0],
  ["c10","それでも、子どもはAIを手放しません。理由は、70年近く前の実験が教えてくれます。",null,0.7],
  ["c11","1958年。心理学者ハーロウは、子ザルに、2つのお母さんを用意しました。",null,0.3],
  ["c12","ミルクの出る、針金のお母さん。ミルクの出ない、布のお母さん。",null,0],
  ["c13","子ザルがしがみついたのは、布のお母さんでした。",null,0.2],
  ["c14","子どもが選ぶのは、中身ではなく、やわらかさです。",null,0.2],
  ["c15","この先20年、AIはずっと、この「布」をかぶって、やってきます。","この先20年、AIはずっと、このぬのをかぶって、やってきます。",0.3],
  ["c16","ここから、予測です。",null,0.8],
  ["c17","最初にAIに育てられるのは、子どもではありません。親です。",null,0.1],
  ["c18","夜中の3時。泣きやまない赤ちゃんを抱いた親が、最初に相談する相手は、AIになります。",null,0.3],
  ["c19","ミルクの量も、熱の高さも、寝かしつけ方も。",null,0],
  ["c20","子どもがAIに育てられる前に、まず、親の子育てが、AIに育てられるのです。",null,0.2],
];
export const LINES:Ln[]=[...BASE,...LINES2.map(l=>[l[0],l[1],l[2],l[3]] as Ln)];
export const NB=BASE.length; // ここから先は ck2lines（画面の指定つき）
export const BEATS:Beat[]=LINES2.map(l=>l[4]);
export const T:string[]=LINES.map(l=>l[1]);
export const VOICE_LINES=LINES.map(l=>l[2]??l[1]);
const KI:{[k:string]:number}={};LINES.forEach((l,i)=>{KI[l[0]]=i;});
export const ix=(k:string)=>{const i=KI[k];if(i===undefined)throw new Error('no line '+k);return i;};
export const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(1.6,VOICE_LINES[i].length*0.163+0.87));
export const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=LINES[i][3]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const CK_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+3.0)*FPS);
export const st=(k:string)=>ST[ix(k)];export const en=(k:string)=>ST[ix(k)]+DUR[ix(k)];export const dur=(k:string)=>DUR[ix(k)];
export const at=(k:string,sub:string)=>{const t=T[ix(k)];const p=t.indexOf(sub);return st(k)+dur(k)*(p<0?0:p/t.length);};
export const cl=(x:number)=>Math.max(0,Math.min(1,x));export const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
export const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
export const prevEn=(k:string)=>{const i=ix(k);return i>0?ST[i-1]+DUR[i-1]:0;};
export const inR=(s:number,a:number,b:number)=>s>=a-0.3&&s<=b+0.3;
