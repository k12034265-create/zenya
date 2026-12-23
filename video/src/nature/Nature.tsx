// 大自然の映像（約20秒）：夜のオーロラと湖 → 夜明けの雲海 → 朝の湖と山。超知能の回とは別の単独作品
import React, {useLayoutEffect, useRef} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {createEngine} from './engine';
import {frameLooks, postAt, FPS} from './timeline';

// n＝1コマに重ねる枚数（多いほどなめらかで重い）、rs＝中の描画の大きさ（確認用に小さくできる）
export const Nature: React.FC<{n?: number; rs?: number}> = ({n = 6, rs = 1}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const ref = useRef<HTMLCanvasElement>(null);
  const eng = useRef<ReturnType<typeof createEngine> | null>(null);
  useLayoutEffect(() => {
    const h = delayRender('nature ' + frame, {timeoutInMilliseconds: 280000});
    try {
      if (!eng.current) eng.current = createEngine(ref.current!, Math.round(width * rs), Math.round(height * rs));
      eng.current.render(frameLooks(frame, n), postAt(frame / FPS), frame);
    } catch (e) {
      console.error('NATURE_ERROR', String(e)); throw e;
    }
    requestAnimationFrame(() => continueRender(h));
  }, [frame, n, rs, width, height]);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <canvas ref={ref} style={{width: '100%', height: '100%', display: 'block'}} />
    </AbsoluteFill>
  );
};
