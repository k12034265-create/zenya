import {bundle} from '@remotion/bundler';
import {renderStill,selectComposition,openBrowser} from '@remotion/renderer';
const serve=await bundle({entryPoint:'src/indexSk.ts'});
const browser=await openBrowser('chrome',{browserExecutable:'/usr/bin/google-chrome',chromiumOptions:{gl:'swangle'}});
for(const id of ['ThumbSk1','ThumbSk2']){const comp=await selectComposition({serveUrl:serve,id,puppeteerInstance:browser});
 await renderStill({serveUrl:serve,composition:comp,frame:0,output:`/tmp/${id}.jpg`,imageFormat:'jpeg',jpegQuality:92,puppeteerInstance:browser});}
await browser.close({silent:true});
