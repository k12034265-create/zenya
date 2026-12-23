// 確認用：ブラウザで指定の時刻の1コマを描いてJPEGで返す
import {createEngine} from './engine';
import {frameLooks, postAt, lookAt, FPS} from './timeline';
let eng: ReturnType<typeof createEngine> | null = null; let key = '';
(window as any).shot = (t: number, w: number, h: number, n: number, over?: any) => {
  const c = document.getElementById('c') as HTMLCanvasElement;
  if (key !== w + 'x' + h) { eng = createEngine(c, w, h); key = w + 'x' + h; }
  const frame = Math.round(t * FPS);
  let looks = n > 1 ? frameLooks(frame, n) : [lookAt(t)];
  if (over) looks = looks.map((l) => ({...l, ...over}));
  const p = postAt(t); const t0 = performance.now();
  eng!.render(looks, over && over.nofade ? {...p, fade: 1} : p, frame);
  return {ms: performance.now() - t0, url: c.toDataURL('image/jpeg', 0.92)};
};
