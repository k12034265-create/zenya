// 使い方: node thumbV13.mjs 出力フォルダ 1,2,3
import {renderStill,selectComposition} from '@remotion/renderer';
import {zbundle} from './tools/zbundle.mjs';
const [out,vs]=process.argv.slice(2);
const serveUrl=await zbundle('src/indexV.ts');
for(const v of vs.split(',')){const composition=await selectComposition({serveUrl,id:`ThumbV13v${v}`});
  await renderStill({serveUrl,composition,frame:0,output:`${out}/thumbV13_${v}.png`,imageFormat:'png',scale:Number(process.env.SCALE||1),chromiumOptions:{gl:(process.env.GL||'swangle')}});console.log('done',v);}
