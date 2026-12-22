// 解説と演出を分ける（KOH 2026-12-21「何回か言ったけど、解説と演出を分けてほしい」）。
// 全区間を「解説」か「演出」のどちらか一方に分ける。混ぜない。
//  解説：スライドのような平らな2D画面だけ（下の3Dは描かない）。カメラも背景の動きも無い。変化は棒が伸びる・行が増える・強調だけ。
//  演出：3Dとカメラワーク。冒頭・章の頭・転換・山場・締めだけ。読ませる数字や条件の札は置かない。
// 区間の札（SEGS）が無い時刻は検査（tools/check_segs.py）で止まる。
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {ZSANS} from '../../zfonts';
import {cl, sm, ip} from './Kit';

type Cue = (n: number, w: string, nth?: number) => number;
export type Seg = {kind: '解説' | '演出'; a: number; b: number; id: string; slide?: string};
type Sl = {id: string; a: number; b: number};

// ---- 区間の表（行の頭と語の時刻で決める） ----
export const makeSegs = (S: (n: number) => number, c: Cue, total: number): {segs: Seg[]; slides: Sl[]} => {
  const P: [Seg['kind'], number, string][] = [
    ['演出', 0, '冒頭：朝の台所で「ありがとう」と打つ'],
    ['解説', S(3) - 0.15, '先に結論'],
    ['演出', S(4) - 0.2, '町へ出る（章の頭）'],
    ['解説', c(4, '2025年') - 0.25, '言っている人の割合・電気代'],
    ['演出', S(7) - 0.2, '図書館へ（転換）'],
    ['解説', c(7, 'ありがとうを') - 0.2, '直接の実験は無い→問い1・丁寧さと成績の研究3つ'],
    ['演出', S(11) - 0.1, '丁寧さは魔法ではない（章の区切り）'],
    ['解説', c(11, '答えを') - 0.2, '効くのは指示のはっきりさ'],
    ['演出', S(12) - 0.1, '口調は返ってくる（章の頭）'],
    ['解説', c(12, 'マイクロソフト') - 0.25, '口調が返る理由'],
    ['演出', S(14) - 0.1, '記録庫へ（転換）'],
    ['解説', c(14, 'ひとつ目') - 0.2, '記録の3つの行き先'],
    ['演出', S(16) - 0.1, '積み上がるブロック（問題の頭）'],
    ['解説', c(16, 'アンソロピック') - 0.25, '迎合の研究と、その線引き'],
    ['演出', c(17, 'ただ') - 0.2, '窓がふさがる（山場）→人間の側へ'],
    ['解説', c(19, '静岡大学') - 0.25, '人間の感じ方の研究'],
    ['演出', S(22) - 0.1, '夜の部屋（問いの頭）'],
    ['解説', c(22, 'アンソロピック自身') - 0.25, '分からない、の中身'],
    ['演出', S(23) - 0.1, '夜の町と記録（たとえ）→夜明け'],
    ['解説', c(24, '感謝だけ') - 0.2, '積み方で部屋が狭くなる'],
    ['演出', S(25) - 0.1, 'ブロックを組み替えて窓を開ける（山場）'],
    ['解説', S(26) - 0.1, '3つの言葉は同時でいい'],
    ['演出', S(27) - 0.1, '締め：朝の町'],
  ];
  const segs: Seg[] = P.map(([kind, a, id], i) => ({kind, a, b: i + 1 < P.length ? P[i + 1][1] : total, id}));
  // 解説の中のスライド（1枚に1つのこと）
  const L: [string, number][] = [
    ['conclusion', S(3) - 0.15],
    ['yougov', c(4, '2025年') - 0.25], ['us67', S(5) - 0.1], ['altman', S(6) - 0.1],
    ['noexp', c(7, 'ありがとうを') - 0.2],
    ['q1', S(8) - 0.1], ['waseda', c(8, '早稲田') - 0.25], ['exam', S(9) - 0.1], ['models3', S(10) - 0.1],
    ['clarity', c(11, '答えを') - 0.2],
    ['copilot', c(12, 'マイクロソフト') - 0.25], ['continue', S(13) - 0.1],
    ['drawers', c(14, 'ひとつ目') - 0.2], ['openai', S(15) - 0.1],
    ['anth5', c(16, 'アンソロピック') - 0.25], ['notthanks', S(17) - 0.1],
    ['shizuoka', c(19, '静岡大学') - 0.25], ['looks', S(20) - 0.1], ['intent', S(21) - 0.1],
    ['unknown', c(22, 'アンソロピック自身') - 0.25],
    ['habits', c(24, '感謝だけ') - 0.2],
    ['three', S(26) - 0.1],
  ];
  const slides: Sl[] = L.map(([id, a]) => {
    const sg = segs.find((s) => s.kind === '解説' && a >= s.a - 0.01 && a < s.b)!;
    const nx = L.find(([, a2]) => a2 > a + 0.01 && a2 < sg.b);
    return {id, a, b: nx ? nx[1] : sg.b};
  });
  segs.forEach((s) => { if (s.kind === '解説') s.slide = slides.filter((x) => x.a >= s.a - 0.01 && x.a < s.b).map((x) => x.id).join(','); });
  return {segs, slides};
};

// ---- 見た目 ----
const K = {paper: '#f7f0e2', paper2: '#efe4cf', ink: '#33261c', sub: '#6b5848', amber: '#c8641a', gold: '#d9a23a', green: '#4f8a5b', blue: '#3f6ea0', gray: '#b8ab98', red: '#b5473a', line: '#d9ccb4'};
const F = (w: number, px: number, col = K.ink): React.CSSProperties => ({fontFamily: ZSANS, fontWeight: w, fontSize: px, color: col, lineHeight: 1.25, whiteSpace: 'nowrap'});
const ap = (t: number, at: number, d = 0.35) => sm((t - at) / d);

const Head: React.FC<{tag: string; title: string; o?: number}> = ({tag, title, o = 1}) => (
  <div style={{position: 'absolute', left: 130, top: 92, opacity: o}}>
    <div style={{...F(800, 34, K.amber), letterSpacing: 2}}>{tag}</div>
    <div style={{...F(900, 72), marginTop: 6}}>{title}</div>
  </div>
);
const Cond: React.FC<{x: string}> = ({x}) => (
  <div style={{position: 'absolute', left: 130, top: 838, ...F(700, 32, K.sub), borderLeft: `8px solid ${K.gold}`, paddingLeft: 18}}>{x}</div>
);
// 横棒（0〜100%の目盛り）
const Bars: React.FC<{t: number; rows: {label: string; v: number; at: number; col: string; note?: string}[]; top?: number; w?: number; dim?: number[]; hi?: number[]}> = ({t, rows, top = 300, w = 1100, dim = [], hi = []}) => {
  const X0 = 560; const rh = rows.length > 2 ? 150 : 175;
  return (
    <div style={{position: 'absolute', left: 0, top, width: 1920}}>
      {[0, 25, 50, 75, 100].map((g) => (
        <div key={g} style={{position: 'absolute', left: X0 + (w * g) / 100, top: -46, height: rows.length * rh + 30, borderLeft: `2px ${g ? 'dashed' : 'solid'} ${K.line}`}}>
          <div style={{...F(700, 28, K.sub), position: 'absolute', top: rows.length * rh + 34, left: -24}}>{g}%</div>
        </div>
      ))}
      {rows.map((r, i) => {
        const k = ap(t, r.at, 0.9); const o = dim.includes(i) ? 0.35 : 1; const glow = hi.includes(i);
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: i * rh, width: 1920, height: rh - 40, opacity: (0.15 + 0.85 * ap(t, r.at - 0.3, 0.3)) * o}}>
            <div style={{...F(900, 56), position: 'absolute', right: 1920 - X0 + 34, top: (rh - 40) / 2 - (r.note ? 50 : 36), textAlign: 'right'}}>{r.label}</div>
            <div style={{position: 'absolute', left: X0, top: 0, height: rh - 40, width: (w * r.v * k) / 100, background: r.col, borderRadius: '0 14px 14px 0', boxShadow: glow ? `0 0 0 6px ${K.gold}` : 'none'}} />
            <div style={{...F(900, 74, r.col), position: 'absolute', left: X0 + (w * r.v * k) / 100 + 22, top: (rh - 40) / 2 - 46, opacity: ap(t, r.at + 0.6, 0.3)}}>{r.v}%</div>
            {r.note && <div style={{...F(700, 30, K.sub), position: 'absolute', right: 1920 - X0 + 34, top: (rh - 40) / 2 + 30, textAlign: 'right'}}>{r.note}</div>}
          </div>
        );
      })}
    </div>
  );
};
// 行が1つずつ増える
const Rows: React.FC<{t: number; rows: {x: string; at: number; col?: string; sub?: string; mark?: string}[]; top?: number; px?: number; gap?: number}> = ({t, rows, top = 310, px = 76, gap = 150}) => (
  <div style={{position: 'absolute', left: 170, top}}>
    {rows.map((r, i) => { const k = ap(t, r.at); return (
      <div key={i} style={{position: 'absolute', top: i * gap, opacity: 0.12 + 0.88 * k, transform: `translateX(${(1 - k) * 30}px)`, display: 'flex', alignItems: 'baseline', gap: 30}}>
        <div style={{width: 64, height: 64, borderRadius: 99, background: r.col ?? K.amber, ...F(900, 40, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'translateY(8px)'}}>{r.mark ?? i + 1}</div>
        <div>
          <div style={{...F(900, px, r.col ?? K.ink)}}>{r.x}</div>
          {r.sub && <div style={{...F(700, 40, K.sub), marginTop: 2}}>{r.sub}</div>}
        </div>
      </div>
    ); })}
  </div>
);
// 2列の比べ
const Two: React.FC<{t: number; L: {h: string; x: string; col: string; at: number}; R: {h: string; x: string; col: string; at: number}; top?: number; mid?: string}> = ({t, L, R, top = 300, mid}) => (
  <>
    {[L, R].map((s, i) => { const k = ap(t, s.at); return (
      <div key={i} style={{position: 'absolute', left: i ? 1000 : 160, top, width: 760, height: 430, borderRadius: 28, background: '#fffaf0', border: `6px solid ${s.col}`, opacity: 0.12 + 0.88 * k, transform: `translateY(${(1 - k) * 24}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22}}>
        <div style={{...F(800, 48, s.col)}}>{s.h}</div>
        <div style={{...F(900, 70), whiteSpace: 'pre', textAlign: 'center'}}>{s.x}</div>
      </div>
    ); })}
    {mid && <div style={{position: 'absolute', left: 925, top: top + 175, ...F(900, 70, K.sub)}}>{mid}</div>}
  </>
);
// 矢印でつなぐ流れ
const Flow: React.FC<{t: number; items: {x: string; at: number; col?: string}[]; top?: number; px?: number}> = ({t, items, top = 380, px = 64}) => {
  const n = items.length; const W = n === 3 ? 470 : 380; const G = (1660 - n * W) / (n - 1);
  return (
    <>
      {items.map((it, i) => { const k = ap(t, it.at); return (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: 130 + i * (W + G), top, width: W, height: 230, borderRadius: 26, background: '#fffaf0', border: `6px solid ${it.col ?? K.amber}`, opacity: 0.12 + 0.88 * k, transform: `scale(${0.94 + 0.06 * k})`, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', ...F(900, px), whiteSpace: 'pre'}}>{it.x}</div>
          {i + 1 < n && <div style={{position: 'absolute', left: 130 + i * (W + G) + W + G / 2 - 34, top: top + 70, ...F(900, 80, K.gold), opacity: ap(t, items[i + 1].at - 0.2)}}>→</div>}
        </React.Fragment>
      ); })}
    </>
  );
};

const Body: React.FC<{id: string; t: number; c: Cue; S: (n: number) => number}> = ({id, t, c, S}) => {
  switch (id) {
    case 'conclusion': return <>
      <Head tag="先に結論" title="ありがとう、1回では" />
      <Rows t={t} top={330} rows={[
        {x: 'AIは 賢くならない', at: c(3, '賢くなりません') - 0.5, col: K.blue, mark: '×'},
        {x: '繰り返すと、変わるものがある', at: c(3, '繰り返すと') - 0.2, col: K.amber, mark: '○'},
        {x: '変わるのは、私たちの疑い方', at: c(3, '疑い方') - 0.6, col: K.green, mark: '→', sub: '答えよりも先に'},
      ]} />
    </>;
    case 'yougov': return <>
      <Head tag="言っているのは、私だけではない" title="AIに please / thank you を言う人" />
      <Bars t={t} top={350} rows={[
        {label: '定期的に言う', v: 43, at: c(4, '43パーセント') - 0.5, col: K.amber},
        {label: 'いつも言う', v: 18, at: c(4, 'いつも') - 0.2, col: K.gold},
        {label: '言わない', v: 17, at: c(4, '言わない') - 0.2, col: K.gray},
      ]} />
      <Cond x="YouGov（2025年6〜7月）17か国・AI利用者1万2000人超" />
      <div style={{position: 'absolute', right: 130, top: 250, ...F(900, 40, '#fff'), background: K.blue, borderRadius: 14, padding: '8px 22px', opacity: ap(t, c(4, '日本は') - 0.2)}}>日本は この調査の対象外</div>
    </>;
    case 'us67': return <>
      <Head tag="アメリカの別の調査" title="AIに丁寧に話す人と、その理由" />
      <Bars t={t} top={330} hi={t > c(5, 'ロボット') - 0.3 ? [2] : []} rows={[
        {label: '丁寧に話す', v: 67, at: c(5, '67パーセント') - 0.5, col: K.amber, note: '回答者全体のうち'},
        {label: '良いことだから', v: 82, at: c(5, '82パーセント') - 0.5, col: K.green, note: '丁寧に話す人のうち'},
        {label: '反乱に備えて', v: 12, at: c(5, '12パーセント') - 0.5, col: K.red, note: '丁寧に話す人のうち'},
      ]} />
      <Cond x="米国の調査・下の2本は「丁寧に話す人」を100%とした割合" />
    </>;
    case 'altman': return <>
      <Head tag="電気代になるのか" title="please と thank you の電気代" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', opacity: ap(t, c(6, '数千万ドル') - 0.4)}}>
        <div style={{...F(900, 190, K.amber)}}>数千万ドル</div>
        <div style={{...F(800, 50, K.sub), marginTop: 6}}>サム・アルトマン（OpenAI）の投稿：「よく使った金だ」</div>
      </div>
      <div style={{position: 'absolute', left: 430, top: 640, width: 1060, padding: '22px 30px', borderRadius: 20, background: '#fff3e6', border: `5px solid ${K.red}`, textAlign: 'center', opacity: ap(t, c(6, '内訳') - 0.4)}}>
        <div style={{...F(900, 56, K.red)}}>計算の内訳は 公開されていない</div>
        <div style={{...F(800, 40, K.ink), marginTop: 6, opacity: ap(t, c(6, '金額を') - 0.3)}}>→ 金額を事実としては 受け取れない</div>
      </div>
      <Cond x="本人の投稿（2025年4月）" />
    </>;
    case 'noexp': return <>
      <Head tag="ここで正直に" title="「ありがとう×何百回」を直接測った実験" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 320, textAlign: 'center', ...F(900, 150, K.red), opacity: ap(t, c(7, 'ほとんど') - 0.3)}}>ほとんど無い</div>
      <Two t={t} top={540} L={{h: 'ここまでは', x: '言える', col: K.green, at: c(7, '言えて') - 0.3}} R={{h: 'ここからは', x: '言えない', col: K.red, at: c(7, '言えないのか') - 0.3}} />
    </>;
    case 'q1': return <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center'}}>
        <div style={{display: 'inline-block', ...F(900, 52, '#fff'), background: K.amber, borderRadius: 18, padding: '10px 40px', opacity: ap(t, S(8))}}>問い1</div>
        <div style={{...F(900, 120), marginTop: 40, opacity: ap(t, c(8, '丁寧に') - 0.3), transform: `translateY(${(1 - ap(t, c(8, '丁寧に') - 0.3)) * 24}px)`}}>丁寧に頼むと、</div>
        <div style={{...F(900, 120, K.blue), opacity: ap(t, c(8, '賢く') - 0.3), transform: `translateY(${(1 - ap(t, c(8, '賢く') - 0.3)) * 24}px)`}}>賢くなる？</div>
      </div>
    </>;
    case 'waseda': {
      const k = ap(t, c(8, '8段階') - 0.4, 1.6);
      return <>
        <Head tag="問い1　丁寧に頼むと、賢くなる？" title="礼儀の強さを8段階に変えた研究" />
        <div style={{position: 'absolute', left: 230, top: 400, ...F(800, 40, K.sub)}}>失礼</div>
        <div style={{position: 'absolute', right: 230, top: 400, ...F(800, 40, K.sub)}}>とても丁寧</div>
        {Array.from({length: 8}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 230 + i * 190, top: 460, width: 160, height: 100, borderRadius: 16, background: ['#b5473a', '#c46a45', '#d08f5a', '#d9ab6c', '#c9b98a', '#a9b98e', '#89ad8e', '#6c9f8a'][i], opacity: cl(k * 8 - i), ...F(900, 52, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
        ))}
        <div style={{position: 'absolute', left: 190, top: 610, width: 720, padding: '18px 26px', borderRadius: 20, border: `5px solid ${K.red}`, background: '#fff6ee', opacity: ap(t, c(8, '失礼な') - 0.3)}}>
          <div style={{...F(900, 50, K.red)}}>失礼すぎると</div><div style={{...F(900, 50)}}>成績が落ちやすい</div>
        </div>
        <div style={{position: 'absolute', right: 190, top: 610, width: 720, padding: '18px 26px', borderRadius: 20, border: `5px solid ${K.blue}`, background: '#f2f6fa', opacity: ap(t, c(8, '過度に') - 0.3)}}>
          <div style={{...F(900, 50, K.blue)}}>丁寧すぎても</div><div style={{...F(900, 50)}}>良くなるとは限らない</div>
        </div>
        <Cond x="早稲田大学・理化学研究所（2024）英語・中国語・日本語／GPT-3.5・GPT-4ほか" />
      </>;
    }
    case 'exam': {
      const g = ap(t, c(9, '50問では') - 0.3);
      return <>
        <Head tag="2025年の別の研究では、逆の結果" title="口調を変えて、選択式50問を解かせた" />
        <div style={{opacity: 1 - 0.75 * g}}>
          <Bars t={t} top={340} rows={[
            {label: 'とても丁寧', v: 80.8, at: c(9, '丁寧な聞き方') - 0.3, col: K.green},
            {label: 'とても失礼', v: 84.8, at: c(9, '失礼な聞き方') - 0.3, col: K.amber},
          ]} />
        </div>
        {g > 0.01 && <div style={{position: 'absolute', left: 300, top: 300, width: 1320, padding: '30px 40px', borderRadius: 26, background: '#fffaf0', border: `6px solid ${K.gold}`, opacity: g}}>
          <div style={{...F(900, 54), marginBottom: 20}}>50問のうち、差は およそ <span style={{color: K.amber}}>2問分</span></div>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(25, 44px)', gap: 8}}>
            {Array.from({length: 50}, (_, i) => <div key={i} style={{width: 44, height: 44, borderRadius: 8, background: i >= 48 ? K.amber : '#d9e6d4', boxShadow: i >= 48 ? `0 0 ${10 + 6 * Math.sin(t * 5)}px ${K.amber}` : 'none'}} />)}
          </div>
          <div style={{...F(800, 44, K.sub), marginTop: 22, opacity: ap(t, c(9, '小さな研究') - 0.3)}}>小さな研究の、小さな差</div>
        </div>}
        <Cond x="GPT-4o・数学・科学・歴史の選択式50問・査読前の研究（2025）" />
      </>;
    }
    case 'models3': return <>
      <Head tag="さらに新しい3つのモデルで" title="口調の効果は、課題をまとめると" />
      <Rows t={t} top={320} gap={120} px={64} rows={[
        {x: 'GPT-4o mini', at: c(10, '3つのモデル') - 0.3, col: K.blue, mark: 'A'},
        {x: 'Gemini 2.0 Flash', at: c(10, '3つのモデル'), col: K.blue, mark: 'B'},
        {x: 'Llama 4 Scout', at: c(10, '3つのモデル') + 0.3, col: K.blue, mark: 'C'},
      ]} />
      <div style={{position: 'absolute', left: 1060, top: 330, width: 700, padding: '26px 30px', borderRadius: 24, background: '#fffaf0', border: `6px solid ${K.green}`, opacity: ap(t, c(10, 'ほぼ消え') - 0.4)}}>
        <div style={{...F(900, 70, K.green)}}>ほぼ消えた</div>
      </div>
      <div style={{position: 'absolute', left: 1060, top: 520, width: 700, padding: '20px 30px', borderRadius: 24, background: '#fffaf0', border: `5px solid ${K.gold}`, opacity: ap(t, c(10, '人文系') - 0.4)}}>
        <div style={{...F(800, 40, K.sub)}}>残った差</div><div style={{...F(900, 52)}}>人文系の一部の課題だけ</div>
      </div>
      <Cond x="3つのモデル・6分野の課題（2025〜26）" />
    </>;
    case 'clarity': return <>
      <Head tag="答えを良くしたいなら" title="効くのは、感謝の量より 指示のはっきりさ" />
      <Rows t={t} top={340} rows={[
        {x: '何を', at: c(11, '何を') - 0.2, col: K.amber},
        {x: 'どの形で', at: c(11, 'どの形') - 0.2, col: K.amber},
        {x: 'どこまで', at: c(11, 'どこまで') - 0.2, col: K.amber},
      ]} />
    </>;
    case 'copilot': return <>
      <Head tag="ありがとうは、何も変えない？" title="口調は、返ってくる" />
      <Flow t={t} items={[
        {x: '丁寧な言葉', at: c(12, '丁寧な言葉') - 0.3},
        {x: '返答の口調が\n決まる', at: c(12, '設定') - 0.4, col: K.blue},
        {x: '礼儀正しく\n返しやすい', at: c(12, '礼儀を') - 0.3, col: K.green},
      ]} />
      <Cond x="企業（Microsoft）の説明・Copilotの設計担当" />
    </>;
    case 'continue': return <>
      <Head tag="理由は単純" title="AIは、会話の続きとして自然な文を書く" />
      <Two t={t} top={330} L={{h: '優しい会話の続き', x: '優しい文が\n来やすい', col: K.green, at: c(13, '優しい会話') - 0.3}} R={{h: '怒鳴り合いの続き', x: '荒い文が\n来やすい', col: K.red, at: c(13, '怒鳴り') - 0.3}} />
    </>;
    case 'drawers': return <>
      <Head tag="ありがとうの記録は、どこへ" title="記録の引き出しは3つ" />
      <Rows t={t} top={330} rows={[
        {x: '今の会話の中の記録', at: c(14, 'ひとつ目') - 0.2, col: K.blue},
        {x: 'サービスが覚える記憶', at: c(14, 'ふたつ目') - 0.2, col: K.green},
        {x: '将来のモデル改善に使われうる学習候補', at: c(14, 'みっつ目') - 0.2, col: K.amber},
      ]} />
    </>;
    case 'openai': return <>
      <Head tag="3つ目の引き出し" title="個人向けサービスでは、設定しだいで" />
      <div style={{position: 'absolute', left: 160, top: 290, ...F(800, 48, K.sub), opacity: ap(t, S(15) + 0.2)}}>会話が 将来の改善に使われうる</div>
      <Two t={t} top={400} L={{h: 'その場で', x: 'AIが育つ ×', col: K.red, at: c(15, 'その場で') - 0.3}} R={{h: '育つとしたら', x: 'ずっと後で\n記録の一部が\n使われるかも', col: K.amber, at: c(15, 'ずっと後') - 0.3}} />
      <Cond x="OpenAIの説明・個人向けサービス・設定しだい" />
    </>;
    case 'anth5': {
      const k = ap(t, c(16, 'すべてに') - 0.3);
      return <>
        <Head tag="問題は、優しい空気が同意しやすさと重なったとき" title="人の評価で調整した5つのAI" />
        {Array.from({length: 5}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 210 + i * 310, top: 300, width: 250, height: 150, borderRadius: 22, background: '#fffaf0', border: `6px solid ${k > 0.5 ? K.red : K.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: ap(t, c(16, '5つの') - 0.3 + i * 0.12)}}>
            <div style={{...F(900, 48)}}>AI {i + 1}</div>
            <div style={{...F(900, 38, K.red), opacity: cl(k * 5 - i)}}>迎合あり</div>
          </div>
        ))}
        <Rows t={t} top={520} gap={120} px={56} rows={[
          {x: 'ユーザーの見解に合う回答が、好まれやすい', at: c(16, 'ユーザー') - 0.3, col: K.amber, mark: '!'},
          {x: '正しい回答より、説得力のある迎合が選ばれることも', at: c(16, '説得力') - 0.4, col: K.red, mark: '!'},
        ]} />
        <Cond x="Anthropic（2023）人のフィードバックで調整した5つのAI" />
      </>;
    }
    case 'notthanks': return <>
      <div style={{position: 'absolute', left: 260, top: 250, width: 1400, padding: '50px 60px', borderRadius: 30, background: '#fff3e6', border: `8px solid ${K.red}`, textAlign: 'center', opacity: ap(t, S(17))}}>
        <div style={{...F(800, 48, K.red)}}>線引き</div>
        <div style={{...F(900, 74), marginTop: 14}}>ありがとうの効果を</div>
        <div style={{...F(900, 74)}}>測った研究ではない</div>
        <div style={{...F(800, 46, K.sub), marginTop: 18, opacity: ap(t, c(17, '分けて') - 0.3)}}>迎合の研究と、分けて考える</div>
      </div>
    </>;
    case 'shizuoka': return <>
      <Head tag="もう1つ変わるもの：人間の側" title="感謝の言葉を選んで送ると、人は" />
      <Rows t={t} top={330} gap={135} rows={[
        {x: 'AIが指示に従ったと感じやすく', at: c(19, '指示に') - 0.3, col: K.amber, mark: '↑'},
        {x: 'AIが努力したと感じやすく', at: c(19, '努力した') - 0.3, col: K.amber, mark: '↑'},
        {x: 'また使いたい気持ちも増えた', at: c(19, 'また使いたい') - 0.3, col: K.amber, mark: '↑'},
      ]} />
      <Cond x="静岡大学（2026）感謝／相づち／提案なし の3条件で比べた" />
    </>;
    case 'looks': return <>
      <Head tag="答えそのものは、同じ" title="変わったのは、答えの見え方" />
      <Two t={t} top={320} L={{h: '答えの中身', x: '良くなっていない', col: K.gray, at: S(20) + 0.2}} R={{h: '言ったあとの見え方', x: '努力したように\n信頼できるように', col: K.amber, at: c(20, '見え方') - 0.4}} />
    </>;
    case 'intent': return <>
      <Head tag="同じ方向を示す研究" title="人間の感じ方の流れ" />
      <Flow t={t} items={[
        {x: '人間らしい意図が\nあると感じる', at: c(21, '人間らしい') - 0.3},
        {x: 'AIへの感謝が\n強まる', at: c(21, '感謝は強') - 0.4},
        {x: '信頼に\nつながる', at: c(21, '信頼') - 0.4, col: K.green},
      ]} top={330} px={50} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', opacity: ap(t, c(21, '証明') - 0.4)}}>
        <span style={{...F(900, 54, K.red), border: `5px solid ${K.red}`, borderRadius: 18, padding: '10px 30px', background: '#fff3e6'}}>AIに意図がある証明ではない</span>
      </div>
      <Cond x="5つの研究・合計2,019人（2026）人間の感じ方の研究" />
    </>;
    case 'unknown': return <>
      <Head tag="AIは、喜んでいるのか" title="分からない" />
      <Rows t={t} top={330} gap={170} px={58} rows={[
        {x: '道徳的に重要な経験があるか：深く不確か', at: c(22, 'クロード') - 0.3, col: K.blue, mark: '?', sub: 'Anthropic の公式の姿勢（Claude について）'},
        {x: '確かめられるのは、喜びそうな文を書くところまで', at: c(22, '確かめられる') - 0.3, col: K.amber, mark: '!'},
      ]} />
    </>;
    case 'habits': return <>
      <Head tag="今の習慣が、今の判断を作る" title="どちらも、自分の部屋を狭くする" />
      <Two t={t} top={320} L={{h: '感謝だけを積む', x: '疑う力を\n置き忘れる', col: K.gold, at: c(24, '感謝だけ') - 0.2}} R={{h: '罵倒だけを積む', x: '荒い続きを\n引き寄せる', col: K.red, at: c(24, '罵倒') - 0.2}} />
    </>;
    case 'three': return <>
      <Head tag="感謝と疑いは、両立する" title="この3つは、同時でいい" />
      <Rows t={t} top={340} rows={[
        {x: 'ありがとう', at: S(26) + 0.1, col: K.amber, mark: '1'},
        {x: 'でも、根拠は？', at: c(26, 'でも') - 0.2, col: K.blue, mark: '2'},
        {x: '反対の意見も聞かせて', at: c(26, '反対') - 0.2, col: K.green, mark: '3'},
      ]} />
    </>;
  }
  return null;
};

// 解説の画面：区間の頭と終わりだけ溶ける。中のスライドは紙を替えずに中身だけ入れ替える
export const slideCover = (t: number, segs: Seg[]) => {
  const s = segs.find((x) => t >= x.a && t < x.b);
  if (!s || s.kind !== '解説') return 0;
  return cl(Math.min((t - s.a) / 0.35, (s.b - t) / 0.35));
};
export const SlideLayer: React.FC<{t: number; segs: Seg[]; slides: Sl[]; c: Cue; S: (n: number) => number}> = ({t, segs, slides, c, S}) => {
  const o = slideCover(t, segs);
  if (o <= 0) return null;
  const sl = slides.find((x) => t >= x.a && t < x.b);
  const io = sl ? cl(Math.min((t - sl.a) / 0.3, (sl.b - t) / 0.25)) : 0;
  const push = 1 + 0.012 * (sl ? cl((t - sl.a) / Math.max(1, sl.b - sl.a)) : 0);
  return (
    <AbsoluteFill style={{opacity: o, background: `radial-gradient(ellipse 90% 85% at 50% 40%, ${K.paper} 0%, ${K.paper2} 100%)`}}>
      <AbsoluteFill style={{inset: 34, border: `3px solid ${K.line}`, borderRadius: 26}} />
      {sl && <AbsoluteFill style={{opacity: io, transform: `scale(${push})`}}><Body id={sl.id} t={t} c={c} S={S} /></AbsoluteFill>}
      {/* しおり（アカツキの端末）は解説の間、右下の隅に止めて置く。説明の邪魔をしない大きさ・動かさない。
          絵は ShioriCard（pose rest, view 0.35）を透明PNGで書き出したもの：public/thanks/shiori_side.png */}
      <Img src={staticFile('thanks/shiori_side.png')} style={{position: 'absolute', right: 58, bottom: 52, width: 190, height: 190}} />
    </AbsoluteFill>
  );
};
