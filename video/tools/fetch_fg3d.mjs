// 無料3Dサイト（Free Game 3D Assets, CC0 1.0）の GLB を取ってくる。
// 使い方: node tools/fetch_fg3d.mjs    → public/glb/fg/ に保存（git には入れない）
// 規約: 全部 CC0。クレジット不要。ファイルURLは API の download_url を使い、直リンクはしない。
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const OUT=join(here,'..','public','glb','fg');
const MANIFEST=JSON.parse(readFileSync(join(here,'fg3d_manifest.json'),'utf8'));
mkdirSync(OUT,{recursive:true});
for(const [key,slug] of Object.entries(MANIFEST.models)){
  const dst=join(OUT,key+'.glb'); if(existsSync(dst)) {console.log('skip',key); continue;}
  const d=await (await fetch(`https://3d-api.freegameui.net/v1/assets/model/${slug}`)).json();
  const item=d.item??d; const f=item.files.find(x=>x.role==='glb');
  if(!f) throw new Error('no glb for '+slug);
  const buf=Buffer.from(await (await fetch(f.download_url)).arrayBuffer());
  if(buf.length!==f.size) throw new Error(`size mismatch ${slug}`);
  writeFileSync(dst,buf); console.log('ok',key,(buf.length/1e6).toFixed(1)+'MB');
}
