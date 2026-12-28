import {Config} from '@remotion/cli/config';
import path from 'path';
import fs from 'fs';
import {lookGuard} from './tools/look_check.mjs';
// Mac（本番の書き出し）: GPUを使う。クラウド/Linux: ソフトウェア描画。
// クラウドで 1つのChromeを並列にすると画面が3x3に崩れるので、並列は1。
// 速くしたいときは tools/cloud_render.sh（区切って別々のChromeで同時に書き出す）を使う。
if (process.platform === 'darwin') {
  Config.setChromiumOpenGlRenderer('angle');
} else {
  Config.setChromiumOpenGlRenderer('swangle');
  const chrome = process.env.ZENYA_CHROME || '/usr/bin/google-chrome';
  if (fs.existsSync(chrome)) Config.setBrowserExecutable(chrome);
  Config.setConcurrency(1);
}
Config.setVideoImageFormat('jpeg');
// src/proto/ の回は、影・艶パターン3（標準）が抜けた3Dがあれば、書き出す前に止める（tools/look_check.mjs）。
// 同梱フォント（src/zfonts.ts）を全部の書き出しに必ず入れる。Mac とクラウドで同じ字になる。
Config.overrideWebpackConfig((c) => {
  const e = Array.isArray(c.entry) ? c.entry : [];
  const f = path.resolve(process.cwd(), 'src/zfonts.ts');
  e.forEach((x) => lookGuard(x));
  if (!e.length || e.includes(f)) return c;
  return {...c, entry: [...e.slice(0, -1), f, e[e.length - 1]]};
});
