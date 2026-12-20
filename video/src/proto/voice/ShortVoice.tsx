// 声の回のショート（縦1080×1920）。3Dは本編と同じ場面を縦の画角で描き、字は zheavy() だけ（Mac で書き出す）。
// 本編の 1行目（つかみ）→ 3行目（声にならない問い）→ 10行目（着地）をつなぐ。音は ffmpeg で別に作る。
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {zheavy} from '../../zfonts';
import {CharLine, Line} from '../cue';
import {FPS, VOICEF, subsOf} from './Full';

export const SEGS: [number, number][] = [[0.0, 9.75], [20.15, 23.0], [92.25, 105.53]];
export const SHORT_FRAMES = Math.round(SEGS.reduce((a, [x, y]) => a + (y - x), 0) * FPS);
const toMain = (ts: number) => {
  let acc = 0;
  for (const [a, b] of SEGS) {
    if (ts < acc + (b - a)) return a + (ts - acc);
    acc += b - a;
  }
  return SEGS[SEGS.length - 1][1] - 0.001;
};
const st = {WebkitTextStroke: '10px #1a1410', paintOrder: 'stroke fill' as any};
const cl = (x: number) => Math.max(0, Math.min(1, x));

export const ShortVoice: React.FC<{lines: Line[]; chars: CharLine[]; total: number; extra: any}> = ({lines, chars, total, extra}) => {
  const f = useCurrentFrame();
  const ts = f / FPS;
  const tm = toMain(ts);
  const subs = React.useMemo(() => subsOf(lines, chars), [lines, chars]);
  const cur = subs.find((u) => tm >= u.s && tm < u.e) || null;
  const a = cur ? cl((tm - cur.s) / 0.12) * (1 - cl((tm - (cur.e - 0.1)) / 0.1)) : 0;
  return (
    <AbsoluteFill style={{background: '#2a2230'}}>
      <VOICEF lines={lines} chars={chars} total={total} extra={extra} tMain={tm} sceneOnly />
      {/* 上の見出し（最初のコマから出ている） */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 640, background: 'linear-gradient(rgba(26,20,24,0.78), rgba(26,20,24,0.55) 70%, rgba(26,20,24,0))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.18, ...st}}>
        <div style={{fontSize: 62, whiteSpace: 'nowrap', color: '#ffe2b8'}}>声を失った人が</div>
        <div style={{fontSize: 104, whiteSpace: 'nowrap'}}>話そうとするだけで</div>
        <div style={{fontSize: 104, whiteSpace: 'nowrap'}}>言葉が<span style={{color: '#ffb85c'}}>文字</span>に</div>
      </div>
      <div style={{position: 'absolute', left: '50%', transform: 'translateX(-50%)', top: 1300, whiteSpace: 'nowrap', background: 'rgba(40,34,30,0.72)', color: '#fff', borderRadius: 14, padding: '8px 20px', fontFamily: zheavy(), fontWeight: 900, fontSize: 30}}>たとえの家族（架空）</div>
      {/* 字幕：中央より少し下、下の2割より上 */}
      {cur && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1110, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
          <span style={{display: 'inline-block', fontFamily: zheavy(), fontWeight: 900, fontSize: Math.min(60, Math.floor(980 / Math.max(1, cur.parts.reduce((n, q) => n + q.x.length, 0)))), color: '#fff', background: 'rgba(24,20,26,0.62)', borderRadius: 18, padding: '10px 28px 14px', WebkitTextStroke: '6px #18141a', paintOrder: 'stroke fill' as any, whiteSpace: 'nowrap', maxWidth: 1040}}>
            {cur.parts.map((pp, k) => (
              <span key={k} style={{color: pp.hi ? '#ffb85c' : '#fff'}}>{pp.x}</span>
            ))}
          </span>
        </div>
      )}
      {/* 誇張しないための一言（下の2割より上、中央） */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1236, textAlign: 'center'}}>
        <span style={{display: 'inline-block', fontFamily: zheavy(), fontWeight: 900, fontSize: 36, color: '#fff', background: 'rgba(24,20,26,0.55)', borderRadius: 12, padding: '6px 18px'}}>研究の参加者は1人・頭の手術が必要・日本語はまだ</span>
      </div>
    </AbsoluteFill>
  );
};
