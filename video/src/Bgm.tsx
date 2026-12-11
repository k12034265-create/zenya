import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

// BGM 共通部品。新しい回の Composition には必ずこれを1つ置く（入れ忘れ防止）。
// 仕様：頭30秒は 0.16、32秒で 0.09 まで下がり、以降は一定。フェードは終端だけ。
// ループ＋音量関数は使わない（音量の時計が毎回0に戻るため）。曲の長さごとに Sequence で並べる。
// 曲ファイルが無いときは黙って無音にせず、書き出しをエラーで止める（staticFile が見つからない）。
export const BGM_SEC = 134.4; // bgm.mp3 は 134.46秒。少し短く区切る
export const BGM_FILE = 'bgm/bgm.mp3'; // video/public/bgm/bgm.mp3（tools/fetch_bgm.sh で置く）

export const bgmVolume = (t: number, totalSec: number) => {
  const base = t < 30 ? 0.16 : t < 32 ? 0.16 - ((t - 30) / 2) * 0.07 : 0.09;
  const tail = Math.min(1, Math.max(0, (totalSec - t) / 2.5)); // 最後の2.5秒だけフェード
  return base * tail;
};

// duck：一瞬だけ音を引く区間（秒）[[始め, 終わり], ...]。ホラーの「一瞬の無音」用（KOH 12/5）。前後0.3秒でなめらかに戻す
const duckK = (t: number, duck: number[][]) => duck.reduce((m, [a, b]) => Math.min(m, t < a - 0.3 || t > b + 0.3 ? 1 : t < a ? (a - t) / 0.3 : t > b ? (t - b) / 0.3 : 0), 1);
export const BgmTrack: React.FC<{totalFrames: number; fps?: number; src?: string; duck?: number[][]}> = ({totalFrames, fps = 30, src = BGM_FILE, duck = []}) => {
  const seg = Math.floor(BGM_SEC * fps);
  const totalSec = totalFrames / fps;
  const n = Math.ceil(totalFrames / seg);
  return (
    <>
      {Array.from({length: n}, (_, k) => (
        <Sequence key={'bgm' + k} from={k * seg} durationInFrames={seg} layout="none">
          <Audio src={staticFile(src)} volume={(fr: number) => bgmVolume((fr + k * seg) / fps, totalSec) * duckK((fr + k * seg) / fps, duck)} />
        </Sequence>
      ))}
    </>
  );
};
