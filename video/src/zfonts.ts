// 文字のフォントを Mac とクラウドで同じにする。
// Hiragino などの名前で書かれた所も、同梱の Noto Sans JP / Noto Serif JP（OFL）で描く。
// 読み込み方：remotion.config.ts で全部の書き出しに自動で入る。
// bundle() を自分で呼ぶスクリプト（サムネなど）は tools/zbundle.mjs の zbundle() を使う。
//
// 【フォントの固定（KOH 2026-12-11「もういい加減にフォントを固定してくれ」）】
// - 本編の中の字 …… ZSANS（同梱の Noto Sans JP）。"Hiragino" と書いても Noto になる。
// - ショート・サムネの字 …… zheavy()（ヒラギノ角ゴ W9 だけ。ほかの字への逃げ道なし）。
//   ヒラギノ W9 が無い所（クラウドなど）で zheavy() を使った画面を書き出すと、エラーで止まる。
//   書き出しのログに ZENYA_FONT_OK / ZENYA_FONT_MISSING が出る（tools/check_font_log.sh で確かめる）。
// - ショート・サムネのファイルに字の名前を直接書かない（tools/check_fonts.mjs が落とす）。
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';

export const ZSANS = '"ZenyaSans",sans-serif';
export const ZSERIF = '"ZenyaSerif",serif';
export const ZMONO = '"ZenyaMono",monospace';

// ショート・サムネ専用：ヒラギノ角ゴ W9（Mac の字）。代わりの字は書かない＝無ければ止める。
const HEAVY_FAMILY = 'ZenyaHeavy';
const HEAVY_SRC = 'local("HiraginoSans-W9"), local("Hiragino Sans W9"), local("ヒラギノ角ゴシック W9")';
const heavyMissing = () =>
  cancelRender(new Error('ZENYA_FONT_MISSING: ショート・サムネの字（ヒラギノ角ゴ W9）がこのPCにありません。Mac で書き出してください（クラウドでは作れません）'));
/** ショート・サムネの字。必ずこれを fontFamily に入れる。fontWeight は何を書いても W9。 */
export const zheavy = (): string => {
  const g2 = globalThis as any;
  g2.__zenyaHeavyNeeded = true;
  if (g2.__zenyaHeavy === 'missing') heavyMissing();
  return `"${HEAVY_FAMILY}"`;
};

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
  const h = delayRender('zenya fonts', {timeoutInMilliseconds: 120000});
  const loads: Promise<unknown>[] = [];
  for (const n of SANS_NAMES) for (const w of [400, 900]) loads.push(document.fonts.load(`${w} 40px "${n}"`, 'あ漢A1'));
  for (const n of SERIF_NAMES) for (const w of [400, 900]) loads.push(document.fonts.load(`${w} 40px "${n}"`, 'あ漢A1'));
  for (const n of MONO_NAMES) for (const w of [400, 700]) loads.push(document.fonts.load(`${w} 40px "${n}"`, 'A1'));
  // ヒラギノ W9（ショート・サムネ用）。無ければ、zheavy() を使う画面だけ止める
  const heavy = new FontFace(HEAVY_FAMILY, HEAVY_SRC, {weight: '100 900', style: 'normal'});
  loads.push(
    heavy.load().then(
      (f) => {
        document.fonts.add(f);
        g.__zenyaHeavy = 'ok';
        console.log('ZENYA_FONT_OK HiraginoSans-W9');
      },
      () => {
        g.__zenyaHeavy = 'missing';
        console.log('ZENYA_FONT_MISSING HiraginoSans-W9');
        if (g.__zenyaHeavyNeeded) heavyMissing();
      },
    ),
  );
  Promise.all(loads)
    .then(() => continueRender(h))
    .catch((e) => {
      console.error('zenya fonts failed', e);
      continueRender(h);
    });
}
