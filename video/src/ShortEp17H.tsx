// ep17B「AI語」ショートの字（ヒラギノ角ゴ W9 で描き直し、2026-12-11）
// 透明の字だけの画面。映像（ぼかした背景＋中央の本編）に ffmpeg で重ねる。end=true は最後の黄色い札つき。
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {zheavy} from './zfonts';
export const Short17Ui: React.FC<{end?: boolean}> = ({end}) => (
  <AbsoluteFill style={{background: 'transparent'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <g fontFamily={zheavy()} fontWeight={900} textAnchor="middle">
        <text x={540} y={330} fontSize={96} fill="#fff" stroke="#000" strokeWidth={12} paintOrder="stroke">AIどうしの会話が</text>
        <text x={540} y={480} fontSize={124} fill="#ff2a2a" stroke="#000" strokeWidth={14} paintOrder="stroke">読めなくなる</text>
        {end && (
          <>
            <rect x={60} y={1420} width={960} height={250} rx={28} fill="#f7d21e" />
            <text x={540} y={1525} fontSize={66} fill="#1b2230">最後に人間に残る1行は？</text>
            <text x={540} y={1625} fontSize={60} fill="#1b2230">続きは本編で</text>
          </>
        )}
      </g>
    </svg>
  </AbsoluteFill>
);
export const Short17UiEnd: React.FC = () => <Short17Ui end />;
