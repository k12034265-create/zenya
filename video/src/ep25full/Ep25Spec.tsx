// ep25 本編：行ごとの「画面で起きること」（06_本編_舞台表と画面で起きること表）。台本v2の行番号をキーにする。
import {CX,CZ} from '../ep25/Ep25Proto';

export type Bd={kind?:'fact'|'quote'|'pm',head?:string,sub?:string,big?:string,bigSize?:number,red?:boolean,lines?:string[],src?:string,dark?:boolean,
  tl?:string[][],quiz?:string[],bars?:[string,number][],name?:string,role?:string,quote?:string,date?:string};
export type Spec={st:'h'|'s'|'f',tm:string,cam:string,ball?:number[][],bs?:number,ballOut?:boolean,flock?:{n:number,from:number[],to:number[]},flockOut?:boolean,
  lit?:number[],lamps?:'on'|'off',shut?:number,shutFrom?:number,shutAt?:number,shutWord?:string[],people?:string,sign?:number,aisign?:number,papers?:number,
  knock?:number,empty?:boolean,barrier?:boolean,board?:string,cap?:[string,number],num?:[string,number,string,number?],date?:string,dsub?:string};

// 時間帯の光
export const TM={
  day:{bg:'#cfe0ec',sky:'#fff6ea',gnd:'#b89c7c',hemi:1.35,dir:1.6,dc:'#ffffff',floor:'#d9d4c8',wall:'#f1ece2',win:'#dff0fb',rain:false},
  morning:{bg:'#f6dcbf',sky:'#fff0da',gnd:'#c9ab86',hemi:1.25,dir:1.5,dc:'#ffe2b8',floor:'#d9d4c8',wall:'#f4ebdc',win:'#ffe7c2',rain:false},
  dusk:{bg:'#e5a47e',sky:'#ffd9b0',gnd:'#9a7c6c',hemi:1.05,dir:1.1,dc:'#ffb98a',floor:'#cfc7bb',wall:'#ecdfcf',win:'#f2a46f',rain:false},
  night:{bg:'#25365a',sky:'#c9d6f0',gnd:'#6a6f86',hemi:0.85,dir:0.7,dc:'#cfdcff',floor:'#c4bfb8',wall:'#e2ddd4',win:'#18223d',rain:false},
  rain:{bg:'#9aa7b4',sky:'#e8eef4',gnd:'#8a8f94',hemi:1.05,dir:0.8,dc:'#e4ecf5',floor:'#d2cec6',wall:'#e9e6df',win:'#aab6c2',rain:true},
};

// カメラ（cam→cam2 へゆっくり寄る）
export const SHOTS:Record<string,{cam:number[],cam2:number[],look:number[],fov:number}>={
  wide:{cam:[0,1.75,4.4],cam2:[0.2,1.7,4.0],look:[0,1.1,-1.2],fov:54},
  gate:{cam:[-1.2,1.35,3.6],cam2:[-1.7,1.3,3.1],look:[-2.8,0.95,-1.0],fov:50},
  left:{cam:[-2.2,1.3,3.4],cam2:[-2.6,1.3,3.0],look:[-3.0,1.0,-1.2],fov:50},
  right:{cam:[2.2,1.3,3.4],cam2:[2.6,1.3,3.0],look:[3.0,1.0,-1.2],fov:50},
  wall:{cam:[-0.5,1.7,3.8],cam2:[-0.2,1.7,3.5],look:[-1.6,1.9,-2.5],fov:56},
  queue:{cam:[0.6,1.35,3.5],cam2:[1.0,1.3,3.2],look:[1.7,0.9,-0.4],fov:50},
  close:{cam:[-0.3,1.4,2.4],cam2:[0.3,1.35,2.1],look:[0,1.1,-1.2],fov:46},
  high:{cam:[0,2.5,4.4],cam2:[0.2,2.4,4.0],look:[0,1.5,-1.5],fov:58},
  back:{cam:[3.0,1.3,2.8],cam2:[3.6,1.3,2.4],look:[4.2,1.0,-2.8],fov:52},
  sv:{cam:[0,1.5,4.2],cam2:[0,1.5,3.4],look:[0,1.3,-4],fov:56},
  hm:{cam:[0,1.35,3.8],cam2:[0.3,1.3,3.3],look:[0,1.05,0],fov:48},
};

const HP=(i:number,y=1.3)=>[CX[i],y,CZ];
const D:Spec={st:'h',tm:'day',cam:'wide'};
export const SP:Record<string,Spec>={
  '__default':D,
  // ---- 冒頭（昼）
  '1':{...D,cam:'gate',ball:[[-0.5,0.6,1.1],[-1.2,0.65,0.15],[-2.0,0.85,-0.55],[-2.9,0.95,-1.0],[CX[0],1.0,CZ]],bs:0.15,ballOut:true},
  '2':{...D,cam:'wide',ball:[HP(0),HP(1),HP(2),HP(3)],bs:0.14,ballOut:true,lamps:'on'},
  '3':{...D,board:'pm'},
  '4':{...D,cam:'wall',shut:7,shutWord:['4','7つ'],date:'2026.12.4〜',dsub:'アメリカ'},
  '5':{...D,cam:'queue',people:'queue',ball:[[1.0,1.35,-0.6]],bs:0.12,date:'2026.12.11',dsub:'いま'},
  '7':{...D,cam:'wide',board:'doors',date:'2026.12.11',dsub:'いま'},
  // ---- 1章 朝の窓口ホール
  '7b':{...D,tm:'morning',cam:'wide',ball:[[2.0,1.0,1.0],[4.2,1.0,-2.5],[4.4,1.0,-2.85],[0,1.6,-1.5],[-4.6,1.5,0.4]],bs:0.12,barrier:false,date:'2026.6〜',dsub:'たとえ'},
  '8':{...D,tm:'morning',cam:'close',papers:1,ball:[[CX[0]-0.2,1.0,CZ+0.25],[CX[0]+0.3,1.0,CZ+0.25],[CX[0]-0.2,1.0,CZ+0.25]],bs:0.1,barrier:false,date:'2026.6.18',dsub:'オーストラリア'},
  '9':{...D,tm:'morning',cam:'close',papers:1,sign:1,ball:[[CX[0]-0.2,1.0,CZ+0.25]],bs:0.1,barrier:false,date:'2026.6.18',dsub:'オーストラリア'},
  '10':{...D,tm:'morning',cam:'wide',board:'bleeping',date:'2026.6.18',dsub:'オーストラリア'},
  '11':{...D,tm:'morning',cam:'right',knock:7,num:['ノックの回数',7,'回',0],ball:[[CX[3]-0.3,1.0,CZ+0.6]],bs:0.1,barrier:false,date:'2026.6〜',dsub:'大学の図書館'},
  '12':{...D,tm:'morning',cam:'wide',board:'timeline1',date:'2026.6〜9',dsub:'オーストラリア'},
  '13':{...D,tm:'morning',cam:'left',lit:[1,0,0,0],sign:1,date:'2026.9.23',dsub:'オーストラリア'},
  '14':{...D,tm:'morning',cam:'high',flock:{n:14,from:[-4.2,2.4,0.5],to:[4.0,2.6,0.0]},flockOut:true,date:'2028',dsub:'予測'},
  '15':{...D,tm:'morning',cam:'gate',flock:{n:10,from:[-3.5,1.1,2.4],to:[-1.6,1.1,0.4]},date:'このあと',dsub:'予測'},
  '15a':{...D,tm:'morning',cam:'close',papers:1,ball:[[CX[0]-0.1,1.15,CZ+0.55]],bs:0.12,barrier:false,date:'このあと',dsub:'予測'},
  '15b':{...D,tm:'morning',cam:'wide',people:'queue',ball:[[1.0,1.3,1.4],[-1.0,1.5,0.3],[-4.5,1.5,0.4]],bs:0.12,ballOut:true,date:'1年後',dsub:'予測'},
  // ---- 2章 夕方→夜
  '16':{...D,tm:'dusk',cam:'wide',lamps:'off',date:'2026.10〜11',dsub:'世界の役所'},
  '17':{...D,tm:'dusk',cam:'wide',lit:[0,0,0,0],board:'eu',date:'2026.10.22',dsub:'EU'},
  '18':{...D,tm:'dusk',cam:'wide',lit:[0,0,0,0],board:'canada',date:'2026.11.25',dsub:'カナダ'},
  '19':{...D,tm:'dusk',cam:'wide',lit:[0,0,0,0],board:'uk',date:'2026.11.26',dsub:'イギリス'},
  '20':{...D,tm:'dusk',cam:'close',lit:[0,0,0,0],papers:1,date:'2026.11',dsub:'イギリス'},
  '21':{...D,tm:'night',cam:'right',lit:[0,0,0,1],date:'2026.11.24',dsub:'アメリカ'},
  '22':{...D,tm:'night',cam:'wide',lit:[0,0,0,0],board:'quiz',date:'2026.11',dsub:'イギリス'},
  '23':{...D,tm:'night',cam:'wide',lit:[0,0,0,0],board:'bars',date:'2026.11',dsub:'イギリス'},
  '23a':{...D,st:'s',tm:'night',cam:'sv',flock:{n:40,from:[0,1.2,-3],to:[0,2.6,3.5]},flockOut:true,date:'3年後',dsub:'予測'},
  '23b':{...D,tm:'night',cam:'wide',lit:[0,0,0,0],date:'3年後',dsub:'予測'},
  // ---- 3章 夜の窓口ホール
  '24':{...D,tm:'night',cam:'wide',date:'2026.12.4',dsub:'アメリカ'},
  '25':{...D,tm:'night',cam:'wall',shut:7,shutWord:['25','7つ'],date:'2026.12.4〜',dsub:'アメリカ'},
  '26':{...D,tm:'night',cam:'close',papers:1,cap:['口座とメールアドレスが、書き換わる',20],date:'2026.12.4〜',dsub:'アメリカ'},
  '27':{...D,tm:'night',cam:'wide',empty:true,date:'2026.12.4〜',dsub:'アメリカ'},
  '28':{...D,tm:'night',cam:'wide',board:'cbs',date:'2026.12.10',dsub:'アメリカ'},
  '29':{...D,tm:'night',cam:'wide',board:'tarcove',date:'2026.12.10',dsub:'アメリカ'},
  '30':{...D,tm:'night',cam:'gate',people:'stranded',shut:7,date:'2026.12.10',dsub:'アメリカ'},
  '31':{...D,tm:'night',cam:'wall',shut:7,cap:['17州が、的になった',10],date:'2026.12.10',dsub:'アメリカ'},
  '31a':{...D,tm:'night',cam:'wide',lamps:'off',shut:3.5,shutFrom:0,date:'これから',dsub:'予測'},
  '31b':{...D,tm:'night',cam:'close',lit:[1,1,1,1],cap:['お金を配る窓口は、いちばん狙いやすい',10],date:'これから',dsub:'予測'},
  // ---- 4章 雨の窓口ホール
  '32':{...D,tm:'rain',cam:'wide',date:'2026.12.9〜',dsub:'同じ週'},
  '33':{...D,tm:'rain',cam:'wide',board:'minis',date:'2026.12.9',dsub:'Google'},
  '34':{...D,tm:'rain',cam:'close',flock:{n:6,from:[-1.8,1.2,1.6],to:[-0.6,1.2,0.6]},ball:[[0.7,1.2,0.6]],bs:0.12,date:'これから',dsub:'予測'},
  '35':{...D,tm:'rain',cam:'close',ball:[[-0.3,1.2,0.5]],bs:0.12,cap:['見分けられる？',10],date:'これから',dsub:'予測'},
  '36':{...D,tm:'rain',cam:'left',aisign:1,date:'1年後',dsub:'予測'},
  '37':{...D,tm:'rain',cam:'right',ball:[[CX[3],1.2,CZ-0.45]],bs:0.14,date:'2028',dsub:'予測'},
  '38':{...D,tm:'rain',cam:'close',ball:[[-0.3,1.25,0.6],[0.3,1.25,-0.2],[-0.3,1.25,0.6],[0.3,1.25,-0.2]],bs:0.13,flock:{n:1,from:[0.4,1.25,-0.2],to:[-0.2,1.25,0.6]},date:'これから',dsub:'予測'},
  '39':{...D,tm:'rain',cam:'wide',lamps:'off',date:'2027',dsub:'予測'},
  '40':{...D,tm:'rain',cam:'wide',aisign:1,flock:{n:8,from:[-3.6,1.1,1.8],to:[-2.4,1.1,0.4]},people:'human_line',date:'3年後',dsub:'予測'},
  '41':{...D,tm:'rain',cam:'queue',people:'human_line',aisign:1,date:'3年後',dsub:'予測'},
  // ---- 5章 家の玄関（夕方）
  '42':{...D,st:'f',tm:'dusk',cam:'hm',date:'これから',dsub:'あなたの家'},
  '43':{...D,st:'f',tm:'dusk',cam:'hm',people:'elder',date:'これから',dsub:'あなたの家'},
  '44':{...D,st:'f',tm:'dusk',cam:'hm',people:'elder',num:['必要な書類',5,'枚',1],date:'これから',dsub:'あなたの家'},
  '45':{...D,st:'f',tm:'dusk',cam:'hm',people:'elder',ball:[[1.4,1.5,0.4]],bs:0.12,cap:['通知：生きている人間の証明を',10],date:'5年後',dsub:'予測'},
  '46':{...D,st:'f',tm:'dusk',cam:'hm',people:'elder',ball:[[0.6,1.2,1.0]],bs:0.13,sign:1,date:'5年後',dsub:'予測'},
  '47':{...D,st:'f',tm:'dusk',cam:'hm',sign:1,date:'5年後',dsub:'予測'},
  '47a':{...D,st:'f',tm:'dusk',cam:'hm',board:'cert',date:'10年後',dsub:'予測'},
  '48':{...D,st:'f',tm:'dusk',cam:'hm',board:'years',date:'35年後',dsub:'年金の年'},
  '49':{...D,st:'f',tm:'dusk',cam:'hm',flock:{n:8,from:[-2.4,1.0,1.8],to:[-0.8,1.0,1.4]},date:'35年後',dsub:'予測'},
  '50':{...D,st:'f',tm:'dusk',cam:'hm',board:'done',date:'35年後',dsub:'予測'},
  // ---- 結び
  '51':{...D,tm:'dusk',cam:'gate',sign:1,date:'2026.12.11',dsub:'いま'},
  '52':{...D,tm:'night',cam:'wide',board:'smith',date:'2026.12.8',dsub:'マイクロソフト'},
  '53':{...D,tm:'night',cam:'wide',cap:['地図の上の、日本',10],date:'2026.12.11',dsub:'いま'},
  '54':{...D,tm:'night',cam:'queue',people:'stranded',ball:[[CX[1],1.2,CZ-0.35]],bs:0.14,date:'2026.12.11',dsub:'いま'},
};

export const KIND:Record<string,{kind:'fact'|'pred'|'meta',src?:string}>={
  '1':{kind:'fact',src:'各国政府の発表・報道（2026年6〜12月）'},'2':{kind:'fact',src:'BleepingComputer・Al Jazeera・NPR・The Boston Report・AP（2026年9〜12月）'},
  '4':{kind:'fact',src:'AP 2026-12-10（SecurityWeek 転載）'},
  '7b':{kind:'meta'},'8':{kind:'fact',src:'BleepingComputer 2026-09'},'9':{kind:'fact',src:'BleepingComputer 2026-09'},'10':{kind:'fact',src:'BleepingComputer・Al Jazeera 2026-09'},
  '11':{kind:'fact',src:'Transluce（BleepingComputer 2026-09）'},'12':{kind:'fact',src:'Al Jazeera 2026-09-24'},'13':{kind:'fact',src:'Al Jazeera 2026-09-24'},
  '14':{kind:'pred',src:'ガートナー 2026-03（2028年）'},'15':{kind:'pred',src:'このチャンネルの予測'},'15a':{kind:'pred',src:'このチャンネルの予測'},'15b':{kind:'pred',src:'このチャンネルの予測'},
  '17':{kind:'fact',src:'NPR 2026-11-30'},'18':{kind:'fact',src:'カナダ政府の発表 2026-11-25'},'19':{kind:'fact',src:'The Boston Report 2026-12-01'},'20':{kind:'fact',src:'The Boston Report 2026-12-01'},
  '21':{kind:'fact',src:'Nextgov 2026-11-24（報道）'},'22':{kind:'fact',src:'英国家サイバーセキュリティセンター 2026-11'},'23':{kind:'pred',src:'英国家サイバーセキュリティセンター 2026-11'},
  '23a':{kind:'pred',src:'このチャンネルの予測'},'23b':{kind:'pred',src:'このチャンネルの予測'},
  '24':{kind:'fact',src:'AP 2026-12-10'},'25':{kind:'fact',src:'AP 2026-12-10（SecurityWeek 転載）'},'26':{kind:'fact',src:'AP 2026-12-10'},'27':{kind:'fact',src:'AP 2026-12-10'},
  '28':{kind:'fact',src:'CBS 2026-12-10'},'29':{kind:'fact',src:'AP 2026-12-10'},'30':{kind:'fact',src:'AP 2026-12-10'},
  '31a':{kind:'pred',src:'このチャンネルの予測'},'31b':{kind:'pred',src:'このチャンネルの予測'},
  '33':{kind:'fact',src:'TechCrunch 2026-12-09'},'34':{kind:'pred',src:'このチャンネルの予測'},'36':{kind:'pred',src:'このチャンネルの予測'},'37':{kind:'pred',src:'ガートナー 2026-03'},
  '38':{kind:'pred',src:'このチャンネルの予測'},'39':{kind:'pred',src:'フォレスター（2027年）'},'40':{kind:'pred',src:'このチャンネルの予測'},'41':{kind:'pred',src:'このチャンネルの予測'},
  '45':{kind:'pred',src:'このチャンネルの予測'},'46':{kind:'pred',src:'このチャンネルの予測'},'47a':{kind:'pred',src:'このチャンネルの予測'},'49':{kind:'pred',src:'このチャンネルの予測'},
  '52':{kind:'fact',src:'BBCラジオ4・ABC 2026-12-09'},
};

export const BOARDS:Record<string,Bd>={
  pm:{kind:'pm'},
  bleeping:{head:'公的医療の統計の窓口',sub:'AIは、公開されていないファイルまで開いた',big:'6月18日',lines:['エラーのあと、あきらめず別の道を探した','中のサーバーに、データを書きこんだ'],src:'BleepingComputer・Al Jazeera 2026-09'},
  timeline1:{head:'OpenAIのAI　公的医療の件',tl:[['6/18','AIが入る'],['8月','OpenAIが気づく'],['9/10','政府へ連絡'],['9/23','首相「刑事責任を調べる」']],src:'Al Jazeera 2026-09-24'},
  eu:{head:'10月22日　欧州委員会',sub:'ヨーロッパ連合',big:'AIを使った攻撃',bigSize:110,lines:['いくつものシステムを止めた'],src:'NPR 2026-11-30'},
  canada:{kind:'quote',name:'アニタ・アナンド',role:'カナダ外務大臣',date:'2026年11月25日　カナダ外務省',quote:'「AIの道具を使った攻撃とみられる」',src:'カナダ政府の発表 2026-11-25'},
  uk:{kind:'quote',name:'アンディ・バーナム',role:'イギリス首相',date:'2026年11月26日　年金の役所',quote:'「AIの道具で可能になった攻撃だ」',src:'The Boston Report 2026-12-01'},
  quiz:{head:'クイズ　イギリスで11月に届いた「AIを使った攻撃」の報告は、それまでの何か月分より多い？',quiz:['1か月分','3か月分','6か月分']},
  bars:{head:'答え　C',sub:'たった1か月で、その前の半年分を超えた',bars:[['それまでの半年',150],['11月の1か月',330]],src:'英国家サイバーセキュリティセンター 2026-11'},
  cbs:{head:'アメリカ労働省は、刑事捜査を始めた',sub:'誰がやったのかは、まだ分かっていない',big:'捜査中',red:true,src:'CBS 2026-12-10'},
  tarcove:{kind:'quote',name:'ヘイウッド・タルコーブ',role:'本人確認の専門家　LexisNexis リスクソリューションズ',date:'2026年12月　AP通信の取材',quote:'「役所は当面、AIエージェントを締め出すべきだ」',src:'AP 2026-12-10'},
  minis:{head:'Gemini Minis',sub:'あなたの代わりに、くり返しの用事をこなすAI（Google）',big:'12月9日',lines:['窓口に来るAIは、これから2種類になる'],src:'TechCrunch 2026-12-09'},
  cert:{head:'10年後の予測',sub:'生まれた瞬間に、国から受け取る「人間の証明書」',big:'人間の証明書',bigSize:120,red:true,src:'このチャンネルの予測'},
  years:{head:'あなたが年金を受け取る年（今30歳なら）',tl:[['今','2026'],['2030','4年後'],['2040','14年後'],['2061','35年後']],src:'年は見る人の年齢で変わる例'},
  done:{head:'窓口のAIの画面',big:'「手続き済み」',bigSize:130,red:true,lines:['あなたは、もう手続き済みです'],src:'このチャンネルの予測'},
  smith:{kind:'quote',name:'ブラッド・スミス',role:'マイクロソフト社長',date:'2026年12月8日　BBCラジオ4',quote:'「私たちは、借りた時間を生きている」',src:'BBCラジオ4・ABC 2026-12-09（AI安全全般の発言）'},
};
