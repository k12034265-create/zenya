import DURS from './c11dur.json';
export const FPS=30;export const GAP=10;export const LEAD=0.5;
// 11本目 冒頭〜①2027年の頭（約3分）の台本。[key, 字幕, 読み(nullなら字幕のまま), 前の間]
// eslint-disable-next-line
export type Ln=[string,string,string|null,number];
export const LINES:Ln[]=[
  ["o1", "人類が発明をする時代は、2030年代に終わります。", null, 0],
  ["o3", "2028年、AIが、AIの研究者になる。", "2028年、AIがAIの研究者になる。", -0.15],
  ["o4", "2030年代、医学が100年分、10年で進む。", null, -0.15],
  ["o5", "その先、発明は全部、機械の仕事になる。", "その先、発明は全部機械の仕事になる。", -0.15],
  ["o6", "作り話ではありません。AIを作る会社のトップ本人たちが、名前を出して残した予想です。", "作り話ではありません。AIを作る会社の、トップ本人たちが、名前を出して残した、予想です。", -0.1],
  ["o7", "いま30歳の人なら、40歳になる前に。いま小学生の子なら、就職する前に、です。", null, 0.3],
  ["o8", "今日は、予想されている未来を、年表の順に5つ見ていきます。", "今日は、予想されている未来を、年表の順に、いつつ見ていきます。", 0.4],
  ["o9", "2027年、2028年、知能の爆発、2030年代。そして、最後の発明の日。", null, 0.1],
  ["o10", "5つ目が、一番やっかいです。では、見ていきましょう。", "いつつ目が、一番やっかいです。では、見ていきましょう。", 0.2],
  ["a1", "最初に、理屈を1分だけ。", "最初に、理屈を、1分だけ。", 3.0],
  ["a2", "この未来を最初に予想したのは、1965年。イギリスの数学者、I・J・グッドです。", "この未来を最初に予想したのは、1965年。イギリスの数学者、アイ、ジェイ、グッドです。", 0.2],
  ["a3", "火も、車輪も、電気も、コンピューターも。全部、人間の頭から出てきました。", null, 1.1],
  ["a4", "発明の工場は、ずっと、人間の頭だけだったのです。", null, 0.1],
  ["a5", "では、人間より賢い頭そのものを、発明できたら。", null, 0.5],
  ["a6", "その頭は、自分よりもっと賢い頭を、設計できます。", null, 0.2],
  ["a7", "グッドは、こう書きました。", null, 0.5],
  ["a8", "「最初の超知能の機械は、人間が作る必要のある、最後の発明になる」", "最初の、超知能の機械は。人間が作る必要のある、最後の発明になる。", 0.2],
  ["a9", "そこから先の発明は、全部その機械がやるから、最後。これが理屈です。", "そこから先の発明は、全部、その機械がやるから、最後。これが理屈です。", 0.5],
  ["a10", "この文には、続きがあります。それは、動画の最後に。", null, 0.4],
  ["a11", "では、60年前の予想に、いま、何年の日付がついているのか。年表を進めます。", null, 0.6],
  ["b1", "1つ目の未来。2027年です。", "ひとつ目の未来。2027年です。", 1.2],
  ["b2", "AIの力を測っている研究機関は、AIが人の手を借りずに片づけられる仕事の長さを、物差しにしています。", "AIの力を測っている研究機関は、AIが、人の手を借りずに片づけられる、仕事の長さを、ものさしにしています。", 0.3],
  ["b3", "2026年11月の報告で、その長さは最大27時間。約3.6か月ごとに、2倍になっています。", "2026年11月の報告で、その長さは、最大27時間。約3.6ヶ月ごとに、2倍になっています。", 0.3],
  ["b4", "この伸びがそのまま続くと、どうなるか。このチャンネルで計算しました。", null, 0.4],
  ["b5", "1年後、2027年の終わりに、約270時間。会社員の、1か月半の仕事です。", "1年後、2027年の終わりに、約270時間。会社員の、1ヶ月半の仕事です。", 0.2],
  ["b6", "2年後、2028年の終わりには、約2,700時間。会社員の1年分を超えます。", "2年後、2028年の終わりには、約2700時間。会社員の、1年分を超えます。", 0.3],
  ["b7", "つまり、「この仕事、1年かけてやっておいて」と頼める相手が、人間だけではなくなるのです。", "つまり、この仕事、1年かけてやっておいて、と頼める相手が、人間だけではなくなるのです。", 0.4],
];

// ================= 時間（声の長さ c11dur.json から） =================
export const T:string[]=LINES.map(l=>l[1]);
export const VOICE_LINES=LINES.map(l=>l[2]??l[1]);
const KI:{[k:string]:number}={};LINES.forEach((l,i)=>{KI[l[0]]=i;});
export const ix=(k:string)=>{const i=KI[k];if(i===undefined)throw new Error('no line '+k);return i;};
export const DUR:number[]=T.map((t,i)=>(DURS as number[])[i]??Math.max(1.6,VOICE_LINES[i].length*0.163+0.87));
export const ST:number[]=[];{let t=LEAD;DUR.forEach((d,i)=>{t+=LINES[i][3]||0;ST.push(t);t+=Math.round(d*FPS)/FPS+GAP/FPS;});}
export const C11_DUR=Math.round((ST[ST.length-1]+DUR[DUR.length-1]+3.0)*FPS);
export const st=(k:string)=>ST[ix(k)];export const en=(k:string)=>ST[ix(k)]+DUR[ix(k)];export const dur=(k:string)=>DUR[ix(k)];
export const at=(k:string,sub:string)=>{const t=T[ix(k)];const p=t.indexOf(sub);if(p<0)throw new Error('no word '+sub+' in '+k);return st(k)+dur(k)*(p/t.length);};
export const cl=(x:number)=>Math.max(0,Math.min(1,x));export const ease=(x:number)=>{const t=cl(x);return t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;};
export const fo=(s:number,a:number,b:number,fi=0.5,fout=0.5)=>Math.min(cl((s-a)/fi),cl((b-s)/fout));
export const prevEn=(k:string)=>{const i=ix(k);return i>0?ST[i-1]+DUR[i-1]:0;};
