// 字の見本（ショート・サムネの字が本当にヒラギノ W9 かを目で確かめる1枚）
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {zheavy, ZSANS} from './zfonts';
export const FontProof: React.FC = () => (
  <AbsoluteFill style={{background: '#fff', color: '#111', padding: 60, gap: 30}}>
    <div style={{fontFamily: zheavy(), fontWeight: 900, fontSize: 72, whiteSpace: 'nowrap'}}>ヒラギノW9 誰も知らない星 19年→1年</div>
    <div style={{fontFamily: ZSANS, fontWeight: 900, fontSize: 72, whiteSpace: 'nowrap'}}>本編Noto 誰も知らない星 19年→1年</div>
  </AbsoluteFill>
);
