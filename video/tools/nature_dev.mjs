// 確認用の静止画：node tools/nature_dev.mjs <出力フォルダ> <幅> <重ね数> <時刻,時刻,...> [上書きJSON]
import {createRequire} from 'module'; import fs from 'fs'; import {execSync} from 'child_process';
const {chromium} = createRequire('/opt/node-tools/')('playwright');
const [out, w = '640', n = '1', times = '1', over = ''] = process.argv.slice(2);
fs.mkdirSync(out, {recursive: true});
execSync('node_modules/.bin/esbuild src/nature/dev.ts --bundle --outfile=/tmp/nat/dev.js --log-level=warning', {stdio: 'inherit'});
const b = await chromium.launch({args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']});
const p = await b.newPage(); p.on('console', (m) => console.log('[page]', m.text())); p.on('pageerror', (e) => console.log('[err]', e.message));
await p.setContent('<canvas id="c"></canvas>'); await p.addScriptTag({path: '/tmp/nat/dev.js'});
const W = +w, H = Math.round((W * 9) / 16);
for (const t of times.split(',').map(Number)) {
  const r = await p.evaluate(([t, W, H, n, over]) => window.shot(t, W, H, n, over ? {...JSON.parse(over), nofade: true} : {nofade: true}), [t, W, H, +n, over]);
  const f = `${out}/t${t.toFixed(2).padStart(5, '0')}.jpg`;
  fs.writeFileSync(f, Buffer.from(r.url.split(',')[1], 'base64')); console.log(f, Math.round(r.ms) + 'ms');
}
await b.close();
