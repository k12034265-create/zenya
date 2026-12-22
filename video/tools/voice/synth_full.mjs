import fs from 'node:fs';
import crypto from 'node:crypto';
import { splitSentences, compose } from './pace.mjs';
// 声を作る。既定では1行を「文」ごとに合成し、pace.mjs で間（、0.35／。0.75／行1.15／転換1.5／問い1.6／章2.0秒）を
// 付けて行ごとの NNN.wav と timeline.json を作る。旧来どおり行まるごと作るときは job_full.json に "pace": false。
// 文ごとのキャッシュがあるので、台本の一部を直したときも全行をそのまま流せばよい（変わった文だけ作る）。
const B='http://127.0.0.1:10101', dir=process.argv[2], out=process.argv[3];
const job=JSON.parse(fs.readFileSync(dir+'/job_full.json','utf8'));
const pace = job.pace !== false;
const lockf=dir+'/.full.lock'; try{ if(Date.now()-fs.statSync(lockf).mtimeMs<120000){console.log('running');process.exit(0);} }catch(e){} fs.writeFileSync(lockf,String(process.pid));
const logf=dir+'/full_log.txt'; fs.writeFileSync(logf,''); const log=(s)=>{console.log(s);fs.appendFileSync(logf,s+'\n');};
const sp=await fetch(B+'/speakers').then(r=>r.json()); const st=sp.find(s=>s.name===job.speaker).styles.find(x=>x.name===job.style);
fs.mkdirSync(out,{recursive:true}); let kana={}; try{kana=JSON.parse(fs.readFileSync(out+'/kana.json','utf8'));}catch(e){}
const only=job.only;
// 文ごとのキャッシュ（2026-12-20 KOH「声の行単位キャッシュ」）：文・話者・設定・エンジンの版が同じなら作らずに使い回す。
// 置き場は <出力>/.voice_cache/（public の回のフォルダ＝git の外）。作り直したいときは job_full.json に "nocache": true。
const engineVer=await fetch(B+'/version').then(r=>r.text()).catch(()=>'?');
const cdir=out+'/.voice_cache'; fs.mkdirSync(cdir,{recursive:true});
const stat={hit:0,miss:0};
const say=async(text,f)=>{
  const params=Object.assign({},pace?{intonationScale:1.2,tempoDynamicsScale:1.15}:{},job.params||{});
  const key=crypto.createHash('sha1').update(JSON.stringify({text,sp:job.speaker,style:job.style,params,engineVer})).digest('hex').slice(0,20);
  const cw=`${cdir}/${key}.wav`, ck=`${cdir}/${key}.json`;
  if(!job.nocache && fs.existsSync(cw) && fs.existsSync(ck)){ fs.copyFileSync(cw,f); stat.hit++; return [JSON.parse(fs.readFileSync(ck,'utf8')).kana,200]; }
  const q=await fetch(B+`/audio_query?speaker=${st.id}&text=${encodeURIComponent(text)}`,{method:'POST'}).then(r=>r.json());
  Object.assign(q,params); // 抑揚・緩急すこし強め（C3）
  const w=await fetch(B+`/synthesis?speaker=${st.id}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)});
  const buf=Buffer.from(await w.arrayBuffer()); fs.writeFileSync(f,buf); stat.miss++;
  if(w.status===200){ fs.writeFileSync(cw,buf); fs.writeFileSync(ck,JSON.stringify({kana:q.kana,text})); }
  return [q.kana,w.status];
};
for(let i=0;i<job.lines.length;i++){
  if(only && !only.includes(i+1)) continue;
  const tag=String(i+1).padStart(3,'0');
  if(pace){
    const sents=splitSentences(job.lines[i]); const ks=[];
    for(let k=0;k<sents.length;k++){ const [kn,s]=await say(sents[k],`${out}/${tag}_${k+1}.wav`); ks.push(kn); if(s!==200) log('NG '+tag+'_'+(k+1)+' '+s); }
    for(let k=sents.length+1;fs.existsSync(`${out}/${tag}_${k}.wav`);k++) fs.unlinkSync(`${out}/${tag}_${k}.wav`); // 文の数が減ったときの残り
    kana[i+1]=ks.join(''); log('ok '+(i+1)+' ('+sents.length+'文)');
  } else {
    const [kn,s]=await say(job.lines[i],`${out}/${tag}.wav`); kana[i+1]=kn; log('ok '+(i+1)+' '+s);
  }
  fs.writeFileSync(lockf,String(process.pid));
}
fs.writeFileSync(out+'/kana.json',JSON.stringify(kana,null,0));
// 前の timeline と chars を残しておく（tools/voice/check_timing.mjs が、何行がどれだけ伸び縮みしたかと、画面の語がまだあるかを確かめる）
for(const f of ['timeline.json','chars.json']) if(fs.existsSync(`${out}/${f}`)) fs.copyFileSync(`${out}/${f}`,`${out}/${f.replace('.json','.prev.json')}`);
log(`声のキャッシュ: 使い回し ${stat.hit}文・新しく作った ${stat.miss}文`);
if(pace){ const r=compose(dir,out); log(`間つき timeline.json: ${r.lines.length}行 ${r.total}秒`); log('次に: python3 -I tools/cue/align.py '+out+' → node tools/voice/check_timing.mjs '+out+' --src <場面のコード>'); }
fs.writeFileSync(lockf,'0'); fs.utimesSync(lockf,new Date(0),new Date(0)); log('DONE');
