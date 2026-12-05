import fs from 'node:fs';
const B='http://127.0.0.1:10101', dir=process.argv[2], out=process.argv[3];
const job=JSON.parse(fs.readFileSync(dir+'/job_full.json','utf8'));
const lockf=dir+'/.full.lock'; try{ if(Date.now()-fs.statSync(lockf).mtimeMs<120000){console.log('running');process.exit(0);} }catch(e){} fs.writeFileSync(lockf,String(process.pid));
const logf=dir+'/full_log.txt'; fs.writeFileSync(logf,''); const log=(s)=>{console.log(s);fs.appendFileSync(logf,s+'\n');};
const sp=await fetch(B+'/speakers').then(r=>r.json()); const st=sp.find(s=>s.name===job.speaker).styles.find(x=>x.name===job.style);
fs.mkdirSync(out,{recursive:true}); let kana={}; try{kana=JSON.parse(fs.readFileSync(out+'/kana.json','utf8'));}catch(e){}
const only=job.only;
for(let i=0;i<job.lines.length;i++){
  if(only && !only.includes(i+1)) continue;
  const q=await fetch(B+`/audio_query?speaker=${st.id}&text=${encodeURIComponent(job.lines[i])}`,{method:'POST'}).then(r=>r.json());
  Object.assign(q,job.params||{}); kana[i+1]=q.kana;
  const w=await fetch(B+`/synthesis?speaker=${st.id}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(q)});
  fs.writeFileSync(`${out}/${String(i+1).padStart(3,'0')}.wav`,Buffer.from(await w.arrayBuffer())); fs.writeFileSync(lockf,String(process.pid)); log('ok '+(i+1)+' '+w.status);
}
fs.writeFileSync(out+'/kana.json',JSON.stringify(kana,null,0)); fs.writeFileSync(lockf,'0'); fs.utimesSync(lockf,new Date(0),new Date(0)); log('DONE');
