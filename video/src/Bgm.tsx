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

// gain：回ごとの全体の音量（声との差が足りないとき 0.8 などで下げる。頭とその後の段差は変えない）
// sec：曲の長さ（秒）。長い曲（Sunoの約6分半など）は曲の長さで区切って並べる
export const BgmTrack: React.FC<{totalFrames: number; fps?: number; src?: string; gain?: number; sec?: number}> = ({totalFrames, fps = 30, src = BGM_FILE, gain = 1, sec = BGM_SEC}) => {
  const seg = Math.floor(sec * fps);
  const totalSec = totalFrames / fps;
  const n = Math.ceil(totalFrames / seg);
  return (
    <>
      {Array.from({length: n}, (_, k) => (
        <Sequence key={'bgm' + k} from={k * seg} durationInFrames={seg} layout="none">
          <Audio src={staticFile(src)} volume={(fr: number) => gain * bgmVolume((fr + k * seg) / fps, totalSec)} />
        </Sequence>
      ))}
    </>
  );
};
