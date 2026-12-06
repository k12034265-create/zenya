import DURS from './s11dur.json';
export const FPS=30;export const GAP=5;export const LEAD=0.15;
// 11本目のショート（縦）。[key, 字幕, 読み(nullなら字幕のまま), 前の間]。無音の間を作らない
export type Ln=[string,string,string|null,number];
export const LINES:Ln[]=[
  ["s1", "人類が発明をする時代は、2030年代に終わります。", null, 0],
  ["s2", "そう予想しているのは、AIを作っている会社の、トップ本人たちです。", "そう予想しているのは、AIを作っている会社のトップ本人たちです。", 0],
  ["s3", "2028年。AIが、AIの研究者になる。", "2028年。AIがAIの研究者になる。", 0.05],
  ["s4", "これは、オープンAIが、日付つきで、公開している目標です。", "これは、オープンエーアイが、日付つきで公開している目標です。", 0],
  ["s5", "AIの研究者は、コピーするだけで増えます。", null, 0.05],
  ["s6", "そのAIが、次のAIを作る。次のAIは、もっと速く作る。", "そのAIが、つぎのAIを作る。つぎのAIは、もっと速く作る。", 0],
  ["s7", "ある予測では、研究の速さは、2,000倍。", "ある予測では、研究の速さは、2000倍。", 0.05],
  ["s8", "人間なら1年かかる進歩が、4時間半で起きる速さです。", null, 0],
  ["s9", "朝ごはんから、昼ごはんまでに、1年分。", "朝ごはんから昼ごはんまでに、1年分。", 0],
  ["s10", "この未来を、最初に予想した数学者は、60年前に、こう書きました。", "この未来を最初に予想した数学者は、60年前に、こう書きました。", 0.1],
  ["s11", "「最初の超知能は、人類最後の発明になる」", "最初の超知能は、人類最後の発明になる。", 0],
  ["s12", "ただし、この文には、続きがあります。", null, 0.05],
  ["s13", "続きは、本編で。チャンネル登録も、お願いします。", null, 0],
];
export const T:string[]=LINES.map(l=>l[1]);
export const VOICE_LINES=LINES.map(l=>l[2]??l[1]);
const KI:{[k:string]:number}={};LINES.forEach((l,i)=>{KI[l[0]]=i;});
export const ix=(k:string)=>{const i=KI[k];if(i===undefined)throw new Error('no line '+k);return i;};
export const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(1.6,VOICE_LINES[i].length*0.163+0.87));
export const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=LINES[i][3]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const S11_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+0.9)*FPS);
export const st=(k:string)=>ST[ix(k)];export const en=(k:string)=>ST[ix(k)]+DUR[ix(k)];export const dur=(k:string)=>DUR[ix(k)];
export const at=(k:string,sub:string)=>{const t=T[ix(k)];const p=t.indexOf(sub);if(p<0)throw new Error('no word '+sub+' in '+k);return st(k)+dur(k)*(p/t.length);};
export const cl=(x:number)=>Math.max(0,Math.min(1,x));export const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
export const fo=(s:number,a:number,b:number,fi=0.25,fout=0.2)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
