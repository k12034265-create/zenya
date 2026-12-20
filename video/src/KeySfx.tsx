import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

// 重要なデータを出すときだけ鳴らす効果音（KOH 2026-12-11 決定）。
// 新しい回の効果音は原則この2つだけ。毎カット・毎札には付けない（1本で数回まで）。
//   data   : 重要な数字・データの板が出る瞬間（「データ解析」）
//   anim   : その数字を大きく見せる文字アニメと同時（「文字アニメーション1」）
// 曲・効果音のファイルは規約で再配布禁止のため git に入れない。
// tools/fetch_se.sh で video/public/se/ に置く（.gitignore 済み）。ファイルが無いと書き出しはエラーで止まる。
//   piron  : 重要な数字・物が出る合図「ピロン」（効果音ラボ button/decision40、KOH 2026-12-20）
//   pin    : 結論・文字が出る合図「ピン」（効果音ラボ button/decision13）
export const SE_FILES = {data: 'se/data-analysis1.mp3', anim: 'se/logo-animation1.mp3', piron: 'se/decision40.mp3', pin: 'se/decision13.mp3'} as const;
// 聞き比べで決めた大きさ（元の最大音量から約 -16dB 付近まで下げる。今までの手作り音と同じくらい控えめ）
export const SE_VOL = {data: 0.32, anim: 0.30, piron: 0.22, pin: 0.22} as const; // ピロン・ピンは声より約14dB小さく（2026-12-20 声の回）

export const KeyDataSfx: React.FC<{at: number; kind?: keyof typeof SE_FILES; v?: number}> = ({at, kind = 'data', v}) =>
  at < 0 ? null : (
    <Sequence from={Math.max(0, Math.round(at))} durationInFrames={90} layout="none">
      <Audio src={staticFile(SE_FILES[kind])} volume={v ?? SE_VOL[kind]} />
    </Sequence>
  );
