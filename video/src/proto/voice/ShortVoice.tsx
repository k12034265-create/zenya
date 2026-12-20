// 声の回のショート（縦1080×1920）。3Dは本編と同じ場面を縦の画角で描き、字は zheavy() だけ（Mac で書き出す）。
// 本編の 1行目（つかみ）→ 3行目（声にならない問い）→ 10行目（着地）をつなぐ。音は ffmpeg で別に作る。
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {zheavy} from '../../zfonts';
import {CharLine, Line} from '../cue';
import {FPS, VOICEF, subsOf} from './Full';

// つかみ（1行目）→ 娘への問い（3行目）→「1分に62語」（5行目の後半）→ 結果は見せずに「続きは本編で」（KOH 12/20 20:55）
export const SEGS: [number, number][] = [[0.0, 9.75], [20.15, 23.0], [43.55, 49.2]];
const SEG_LEN = SEGS.reduce((a, [x, y]) => a + (y - x), 0);
export const END_LEN = 3.2; // 最後の誘導の板
export const SHORT_FRAMES = Math.round((SEG_LEN + END_LEN) * FPS);
const segOf = (ts: number) => { let acc = 0; for (let i = 0; i < SEGS.length; i++) { const d = SEGS[i][1] - SEGS[i][0]; if (ts < acc + d) return {i, local: ts - acc}; acc += d; } return {i: SEGS.length, local: ts - acc}; };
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
  const sg = segOf(ts);
  const subs = React.useMemo(() => subsOf(lines, chars), [lines, chars]);
  const cur = subs.find((u) => tm >= u.s && tm < u.e) || null;
  const a = cur ? cl((tm - cur.s) / 0.12) * (1 - cl((tm - (cur.e - 0.1)) / 0.1)) : 0;
  return (
    <AbsoluteFill style={{background: '#2a2230'}}>
      <VOICEF lines={lines} chars={chars} total={total} extra={extra} tMain={tm} sceneOnly />
      {/* 上の見出し：区間ごとに替える（最初のコマから出ている） */}
      {sg.i < 2 && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 640, background: 'linear-gradient(rgba(26,20,24,0.78), rgba(26,20,24,0.55) 70%, rgba(26,20,24,0))'}} />}
      {sg.i === 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.18, ...st}}>
          <div style={{fontSize: 62, whiteSpace: 'nowrap', color: '#ffe2b8'}}>声を失った人が</div>
          <div style={{fontSize: 104, whiteSpace: 'nowrap'}}>話そうとするだけで</div>
          <div style={{fontSize: 104, whiteSpace: 'nowrap'}}>言葉が<span style={{color: '#ffb85c'}}>文字</span>に</div>
        </div>
      )}
      {sg.i === 1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, textAlign: 'center', fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.2, ...st, opacity: cl(sg.local / 0.15)}}>
          <div style={{fontSize: 70, whiteSpace: 'nowrap', color: '#ffe2b8'}}>声が出ない父が</div>
          <div style={{fontSize: 104, whiteSpace: 'nowrap'}}>娘に聞きたいこと</div>
        </div>
      )}
      {sg.i === 2 && (() => {
        const k = sg.local - (44.78 - SEGS[2][0]); // 「62」を読み始めた所で押す
        const pop = k < 0 ? 0 : k < 0.18 ? 1.25 * (k / 0.18) : 1.25 - 0.25 * cl((k - 0.18) / 0.2);
        return (
          <div style={{position: 'absolute', left: 0, right: 0, top: 585, paddingBottom: 18, textAlign: 'center', fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.1, background: 'rgba(26,20,24,0.62)', ...st}}>
            <div style={{fontSize: 64, whiteSpace: 'nowrap', color: '#ffe2b8', paddingTop: 14}}>AIが文にする速さ</div>
            <div style={{fontSize: 190, whiteSpace: 'nowrap', color: '#ffb85c', transform: `scale(${pop})`, marginTop: 8}}>1分に62語</div>
          </div>
        );
      })()}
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
      {sg.i === SEGS.length && (() => {
        const k = sg.local; const a = cl(k / 0.25); const pulse = 1 + 0.04 * Math.sin(k * 7);
        return (
          <AbsoluteFill style={{background: `rgba(18,14,20,${0.72 * a})`}}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: zheavy(), fontWeight: 900, color: '#fff', lineHeight: 1.22, ...st, opacity: a}}>
              <div style={{fontSize: 74, whiteSpace: 'nowrap', color: '#ffe2b8'}}>家で2年使った人は</div>
              <div style={{fontSize: 120, whiteSpace: 'nowrap'}}>どうなった？</div>
              <div style={{fontSize: 132, whiteSpace: 'nowrap', color: '#ffb85c', marginTop: 70, transform: `scale(${pulse})`}}>続きは本編で</div>
              <div style={{fontSize: 52, whiteSpace: 'nowrap', marginTop: 40}}>▼ 下の動画リンクから</div>
            </div>
          </AbsoluteFill>
        );
      })()}
    </AbsoluteFill>
  );
};
