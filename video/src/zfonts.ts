// 文字のフォントを Mac とクラウドで同じにする。
// Hiragino などの名前で書かれた所も、同梱の Noto Sans JP / Noto Serif JP（OFL）で描く。
// 読み込み方：remotion.config.ts で全部の書き出しに自動で入る。
// bundle() を自分で呼ぶスクリプト（サムネなど）は tools/zbundle.mjs の zbundle() を使う。
import {continueRender, delayRender, staticFile} from 'remotion';

export const ZSANS = '"ZenyaSans",sans-serif';
export const ZSERIF = '"ZenyaSerif",serif';
export const ZMONO = '"ZenyaMono",monospace';

// コードの中で使われているフォント名 → 同梱フォントに差し替える
const SANS_NAMES = ['ZenyaSans', 'Noto Sans CJK JP', 'Noto Sans JP', 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Hiragino Maru Gothic ProN', 'IPAGothic', 'IPAPGothic'];
const SERIF_NAMES = ['ZenyaSerif', 'Noto Serif CJK JP', 'Noto Serif JP', 'Hiragino Mincho ProN', 'IPAMincho'];
const MONO_NAMES = ['ZenyaMono', 'DejaVu Sans Mono', 'Menlo', 'SF Mono'];

const KEY = '__zenyaFontsLoaded';
const g = globalThis as any;
if (typeof document !== 'undefined' && !g[KEY]) {
  g[KEY] = true;
  const sans = staticFile('fonts/NotoSansJP-VF.ttf');
  const serif = staticFile('fonts/NotoSerifJP-VF.ttf');
  const mono = staticFile('fonts/DejaVuSansMono.ttf');
  const monoB = staticFile('fonts/DejaVuSansMono-Bold.ttf');
  const face = (name: string, url: string, w: string) =>
    `@font-face{font-family:"${name}";src:url("${url}") format("truetype");font-weight:${w};font-style:normal;font-display:block;}`;
  const css = [
    ...SANS_NAMES.map((n) => face(n, sans, '100 900')),
    ...SERIF_NAMES.map((n) => face(n, serif, '200 900')),
    ...MONO_NAMES.map((n) => face(n, mono, '100 599')),
    ...MONO_NAMES.map((n) => face(n, monoB, '600 900')),
    // 名前を書いていない文字（sans-serif だけの所）も同じ字にする
    'html,body{font-family:"ZenyaSans",sans-serif;}',
  ].join('\n');
  const el = document.createElement('style');
  el.id = 'zenya-fonts';
  el.textContent = css;
  document.head.appendChild(el);
  // 読み込み時（モジュールの一番上）の delayRender は、長い書き出しで「消されないまま」扱いになり
  // 約2分で止まった（クラウド, 2026-12-05）。見張りの時間を長くし、各動画の部品でも zfontsReady を待つ。
  const h = delayRender('zenya fonts', {timeoutInMilliseconds: 24 * 3600 * 1000});
  const loads: Promise<unknown>[] = [];
  for (const n of SANS_NAMES) for (const w of [400, 900]) loads.push(document.fonts.load(`${w} 40px "${n}"`, 'あ漢A1'));
  for (const n of SERIF_NAMES) for (const w of [400, 900]) loads.push(document.fonts.load(`${w} 40px "${n}"`, 'あ漢A1'));
  for (const n of MONO_NAMES) for (const w of [400, 700]) loads.push(document.fonts.load(`${w} 40px "${n}"`, 'A1'));
  // 1つでも返事が来ない名前があっても止まらないように、20秒で先へ進む（クラウドの長い書き出しで止まった, 2026-12-05）
  g.__zenyaFontsReady = Promise.race([Promise.all(loads), new Promise((r) => setTimeout(r, 20000))]);
  g.__zenyaFontsReady
    .then(() => continueRender(h))
    .catch((e) => {
      console.error('zenya fonts failed', e);
      continueRender(h);
    });
}

export const zfontsReady = (): Promise<unknown> => (globalThis as any).__zenyaFontsReady ?? Promise.resolve();
