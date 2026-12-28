// bundle() を自分で呼ぶスクリプト（サムネ・静止画）用。同梱フォント（src/zfonts.ts）を必ず入れる。
// 使い方: import {zbundle} from './tools/zbundle.mjs'; const serveUrl = await zbundle('src/indexK.ts');
import {bundle} from '@remotion/bundler';
import path from 'path';
import {lookGuard} from './look_check.mjs'; // src/proto/ の回は、影・艶パターン3が抜けた3Dがあればここで止まる
export const zfontsOverride = (c) => {
  const e = Array.isArray(c.entry) ? c.entry : [];
  const f = path.resolve(process.cwd(), 'src/zfonts.ts');
  e.forEach((x) => lookGuard(x));
  if (!e.length || e.includes(f)) return c;
  return {...c, entry: [...e.slice(0, -1), f, e[e.length - 1]]};
};
export const zbundle = (entry, opts = {}) =>
  bundle({entryPoint: path.resolve(entry), webpackOverride: zfontsOverride, ...opts});
