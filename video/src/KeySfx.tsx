import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

// 重要なデータを出すときだけ鳴らす効果音（KOH 2026-12-11 決定）。
// 新しい回の効果音は原則この2つだけ。毎カット・毎札には付けない（1本で数回まで）。
//   data   : 重要な数字・データの板が出る瞬間（「データ解析」）
//   anim   : その数字を大きく見せる文字アニメと同時（「文字アニメーション1」）
// 曲・効果音のファイルは規約で再配布禁止のため git に入れない。
// tools/fetch_se.sh で video/public/se/ に置く（.gitignore 済み）。ファイルが無いと書き出しはエラーで止まる。
export const SE_FILES = {data: 'se/data-analysis1.mp3', anim: 'se/logo-animation1.mp3'} as const;
// 聞き比べで決めた大きさ（元の最大音量から約 -16dB 付近まで下げる。今までの手作り音と同じくらい控えめ）
export const SE_VOL = {data: 0.32, anim: 0.30} as const;

export const KeyDataSfx: React.FC<{at: number; kind?: keyof typeof SE_FILES; v?: number}> = ({at, kind = 'data', v}) =>
  at < 0 ? null : (
    <Sequence from={Math.max(0, Math.round(at))} durationInFrames={90} layout="none">
      <Audio src={staticFile(SE_FILES[kind])} volume={v ?? SE_VOL[kind]} />
    </Sequence>
  );
