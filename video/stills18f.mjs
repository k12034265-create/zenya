import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const [out,comp,frames]=process.argv.slice(2);
const serveUrl=await bundle({entryPoint:path.resolve('src/index18f.ts')});
const composition=await selectComposition({serveUrl,id:comp});
for(const f of frames.split(',').map(Number)){
  await renderStill({serveUrl,composition,frame:f,output:`${out}/${comp}_${f}.jpeg`,imageFormat:'jpeg',scale:Number(process.env.SCALE||0.4),chromiumOptions:{gl:(process.env.GL||'angle')}});
  console.log('done',f);
}
