// 人の部品・改良版の見本帳を全部書き出す。使い方: node tools/p2_stills.mjs [出力先] [id…]
import {renderStill,selectComposition,getCompositions,openBrowser} from '@remotion/renderer';
import {zbundle} from './zbundle.mjs';
const out=process.argv[2]||'/tmp/p2';const only=process.argv.slice(3);
const serveUrl=await zbundle('src/indexPeople2.ts');
const browser=await openBrowser('chrome',{chromiumOptions:{gl:process.env.GL||(process.platform==='darwin'?'angle':'swangle')}});
const comps=(await getCompositions(serveUrl,{puppeteerInstance:browser})).filter(c=>c.durationInFrames===1&&(!only.length||only.includes(c.id)));
for(const c of comps){await renderStill({serveUrl,composition:c,output:`${out}/${c.id}.png`,puppeteerInstance:browser});process.stderr.write(c.id+' ');}
await browser.close({silent:true});
