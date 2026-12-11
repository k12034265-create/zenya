import fs from 'node:fs';
import { splitSentences, compose } from './pace.mjs';
// 声を作る。既定では1行を「文」ごとに合成し、pace.mjs で間（、0.35／。0.75／行1.15／転換1.5／問い1.6／章2.0秒）を
// 付けて行ごとの NNN.wav と timeline.json を作る。旧来どおり行まるごと作るときは job_full.json に "pace": false。
const B='http://127.0.0.1:10101', dir=process.argv[2], out=process.argv[3];
const job=JSON.parse(fs.readFileSync(dir+'/job_full.json','utf8'));
const pace = job.pace !== false;
const lockf=dir+'/.full.lock'; try{ if(Date.now()-fs.statSync(lockf).mtimeMs<120000){console.log('running');process.exit(0);} }catch(e){} fs.writeFileSync(lockf,String(process.pid));
const logf=dir+'/full_log.txt'; fs.writeFileSync(logf,''); const log=(s)=>{console.log(s);fs.appendFileSync(logf,s+'\n');};
const sp=await fetch(B+'/speakers').then(r=>r.json()); const st=sp.find(s=>s.name===job.speaker).styles.find(x=>x.name===job.style);
fs.mkdirSync(out,{recursive:true}); let kana={}; try{kana=JSON.parse(fs.readFileSync(out+'/kana.json','utf8'));}catch(e){}
const only=job.only;
const say=async(text,f)=>{
  const q=await fetch(B+`/audio_query?speaker=${st.id}&text=${encodeURIComponent(text)}`,{method:'POST'}).then(r=>r.json());
  Object.assign(q,pace?{intonationScale:1.2,tempoDynamicsScale:1.15}:{},job.params||{}); // 抑揚・緩急すこし強め（C3）
  const w=await fetch(B+`/synthesis?speaker=${st.id}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)});
  fs.writeFileSync(f,Buffer.from(await w.arrayBuffer())); return [q.kana,w.status];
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
if(pace){ const r=compose(dir,out); log(`間つき timeline.json: ${r.lines.length}行 ${r.total}秒`); }
fs.writeFileSync(lockf,'0'); fs.utimesSync(lockf,new Date(0),new Date(0)); log('DONE');
