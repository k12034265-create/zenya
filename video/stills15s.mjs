import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition} from '@remotion/renderer';
import path from 'path';
const serveUrl=await bundle({entryPoint:path.resolve('src/indexS15.ts')});
const composition=await selectComposition({serveUrl,id:'Short15'});
for(const fr of process.argv[3].split(',').map(Number)) await renderStill({serveUrl,composition,frame:fr,output:`${process.argv[2]}/s15_${fr}.png`,imageFormat:'png',scale:0.5,chromiumOptions:{gl:'swangle'}});
console.log('ok',composition.durationInFrames);
