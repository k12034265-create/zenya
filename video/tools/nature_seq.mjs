// 確認用の連番：node tools/nature_seq.mjs <出力フォルダ> <幅> <重ね数> <fps> [開始秒] [終了秒]
import {createRequire} from 'module'; import fs from 'fs'; import {execSync} from 'child_process';
const {chromium} = createRequire('/opt/node-tools/')('playwright');
const [out, w = '384', n = '1', fps = '15', t0 = '0', t1 = '20'] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
execSync('node_modules/.bin/esbuild src/nature/dev.ts --bundle --outfile=/tmp/nat/dev.js --log-level=warning', {stdio: 'inherit'});
const b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage(); p.on('pageerror', (e) => console.log('[err]', e.message));
await p.setContent('<canvas id="c"></canvas>'); await p.addScriptTag({path: '/tmp/nat/dev.js'});
const W = +w, H = Math.round((W * 9) / 16); let i = 0;
for (let t = +t0; t < +t1 - 1e-6; t += 1 / +fps) {
  const r = await p.evaluate(([t, W, H, n]) => window.shot(t, W, H, n), [t, W, H, +n]);
  fs.writeFileSync(`${out}/${String(i++).padStart(4, '0')}.jpg`, Buffer.from(r.url.split(',')[1], 'base64'));
}
await b.close(); console.log('frames', i);
