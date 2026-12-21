// 解説と演出を分ける（KOH 2026-12-21「何回か言ったけど、解説と演出を分けてほしい」）。
// 全区間を「解説」か「演出」のどちらか一方に分ける。混ぜない。
//  解説：読ませる瞬間に画面が競合しないこと（KOH 12/21 20:12）。形式を8種類（①グラフ②比較③階段④引用⑤フロー⑥3D＋コールアウト⑦左右分割⑧チェックリスト）から
//        選び、同じ形式を続けない。⑥⑦はカメラ固定の3Dを下に見せ、背景の生活の動きは止める。読ませる字と数字は2Dで大きく。
//        しおり（2Dの絵、3Dの模型から書き出した姿勢）は「動く→止まる→読む→また動く」。読ませる数秒は止める。
//  演出：3Dとカメラワーク。冒頭・章の頭・転換・山場・締めだけ。読ませる数字や条件の札は置かない。
// 区間の札（SEGS）が無い時刻は検査（tools/check_segs.py）で止まる。
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {ZSANS} from '../../zfonts';
import {cl, sm, ip} from './Kit';

type Cue = (n: number, w: string, nth?: number) => number;
export type Seg = {kind: '解説' | '演出'; a: number; b: number; id: string; slide?: string};
export type Layout = 'full' | 'split' | 'callout';
export type Sl = {id: string; a: number; b: number; fmt: number; ctx?: string; layout: Layout};
// 形式の番号 → 画面の作り（⑥＝3D全面＋コールアウト、⑦＝左が3D・右が情報パネル）
const layoutOf = (fmt: number): Layout => (fmt === 6 ? 'callout' : fmt === 7 ? 'split' : 'full');
export const slideAt = (t: number, slides: Sl[]) => slides.find((x) => t >= x.a && t < x.b);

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
  // [スライド, 始まり, 形式, 3Dの文脈画（固定カメラにする画角の id）]
  const L: [string, number, number, string?][] = [
    ['conclusion', S(3) - 0.15, 7, 'type'],
    ['yougov', c(4, '2025年') - 0.25, 1], ['us67', S(5) - 0.1, 6, 'usFlags'], ['altman', S(6) - 0.1, 4],
    ['noexp', c(7, 'ありがとうを') - 0.2, 2],
    ['q1', S(8) - 0.1, 7, 'libSlot'], ['waseda', c(8, '早稲田') - 0.25, 3], ['exam', S(9) - 0.1, 1], ['models3', S(10) - 0.1, 6, 'labIn'],
    ['clarity', c(11, '答えを') - 0.2, 8],
    ['copilot', c(12, 'マイクロソフト') - 0.25, 5], ['continue', S(13) - 0.1, 7, 'noteSoft'],
    ['drawers', c(14, 'ひとつ目') - 0.2, 6, 'drawerAll'], ['openai', S(15) - 0.1, 2],
    ['anth5', c(16, 'アンソロピック') - 0.25, 7, 'plates5'], ['notthanks', S(17) - 0.1, 4],
    ['shizuoka', c(19, '静岡大学') - 0.25, 3], ['looks', S(20) - 0.1, 6, 'flip'], ['intent', S(21) - 0.1, 5],
    ['unknown', c(22, 'アンソロピック自身') - 0.25, 7, 'nightAka'],
    ['habits', c(24, '感謝だけ') - 0.2, 6, 'both'],
    ['three', S(26) - 0.1, 8],
  ];  const slides: Sl[] = L.map(([id, a, fmt, ctx]) => {
    const sg = segs.find((s) => s.kind === '解説' && a >= s.a - 0.01 && a < s.b)!;
    const nx = L.find(([, a2]) => a2 > a + 0.01 && a2 < sg.b);
    return {id, a, b: nx ? nx[1] : sg.b, fmt, ctx, layout: layoutOf(fmt)};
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
const Cond: React.FC<{x: string; y?: number; left?: number; px?: number}> = ({x, y = 838, left = 130, px = 32}) => (
  <div style={{position: 'absolute', left, top: y, ...F(700, px, K.sub), borderLeft: `8px solid ${K.gold}`, paddingLeft: 18}}>{x}</div>
);
// 右の情報パネル（⑦左右分割）の見出し
const PHead: React.FC<{tag: string; title: string; px?: number; tagPx?: number}> = ({tag, title, px = 68, tagPx = 32}) => (
  <div style={{position: 'absolute', left: 1010, top: 92}}>
    <div style={{...F(800, tagPx, K.amber), letterSpacing: 2}}>{tag}</div>
    <div style={{...F(900, px), marginTop: 6, whiteSpace: 'pre'}}>{title}</div>
  </div>
);
// 3Dの上に置く紙の札（⑥コールアウト）
const Card: React.FC<{x: number; y: number; w: number; h: number; border?: string; o?: number; children?: React.ReactNode}> = ({x, y, w, h, border = K.line, o = 1, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, minHeight: h, padding: '24px 34px', borderRadius: 24, background: '#fffaf0', border: `6px solid ${border}`, boxShadow: '0 12px 30px rgba(40,25,10,0.22)', opacity: o, boxSizing: 'border-box'}}>{children}</div>
);
const CHead: React.FC<{tag: string; title: string}> = ({tag, title}) => (
  <div style={{position: 'absolute', left: 80, top: 70, padding: '18px 34px 22px', borderRadius: 22, background: 'rgba(255,250,240,0.96)', boxShadow: '0 10px 26px rgba(40,25,10,0.2)'}}>
    <div style={{...F(800, 32, K.amber), letterSpacing: 2}}>{tag}</div>
    <div style={{...F(900, 62), marginTop: 4}}>{title}</div>
  </div>
);
const CCond: React.FC<{x: string}> = ({x}) => (
  <div style={{position: 'absolute', left: 80, top: 860, padding: '10px 22px', borderRadius: 14, background: 'rgba(255,250,240,0.94)', ...F(700, 30, K.sub), borderLeft: `8px solid ${K.gold}`}}>{x}</div>
);
// 札の中の横棒（0〜100%）
const MiniBars: React.FC<{t: number; rows: {label: string; v: number; at: number; col: string; note?: string}[]; hi?: number[]}> = ({t, rows, hi = []}) => (
  <div>
    {rows.map((r, i) => { const k = ap(t, r.at, 0.9); return (
      <div key={i} style={{marginBottom: 26, opacity: 0.15 + 0.85 * ap(t, r.at - 0.3, 0.3)}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}><div style={{...F(900, 44)}}>{r.label}</div><div style={{...F(700, 28, K.sub)}}>{r.note}</div></div>
        <div style={{position: 'relative', height: 70, marginTop: 6}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 520, height: 70, borderRadius: 12, background: '#efe4cf'}} />
          <div style={{position: 'absolute', left: 0, top: 0, width: 520 * r.v * k / 100, height: 70, borderRadius: 12, background: r.col, boxShadow: hi.includes(i) ? `0 0 0 6px ${K.gold}` : 'none'}} />
          <div style={{position: 'absolute', left: 540, top: -6, ...F(900, 66, r.col), opacity: ap(t, r.at + 0.6, 0.3)}}>{r.v}%</div>
        </div>
      </div>
    ); })}
  </div>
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
const Rows: React.FC<{t: number; rows: {x: string; at: number; col?: string; sub?: string; mark?: string}[]; top?: number; px?: number; gap?: number; left?: number}> = ({t, rows, top = 310, px = 76, gap = 150, left = 170}) => (
  <div style={{position: 'absolute', left, top}}>
    {rows.map((r, i) => { const k = ap(t, r.at); return (
      <div key={i} style={{position: 'absolute', top: i * gap, opacity: 0.12 + 0.88 * k, transform: `translateX(${(1 - k) * 30}px)`, display: 'flex', alignItems: 'baseline', gap: 30}}>
        <div style={{width: 64, height: 64, borderRadius: 99, background: r.col ?? K.amber, ...F(900, 40, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: 'translateY(8px)'}}>{r.mark ?? i + 1}</div>
        <div>
          <div style={{...F(900, px, r.col ?? K.ink), whiteSpace: 'pre'}}>{r.x}</div>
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
      <PHead tag="先に結論" title="ありがとう、1回では" />
      <Rows t={t} top={330} left={1010} px={50} gap={150} rows={[
        {x: 'AIは 賢くならない', at: c(3, '賢くなりません') - 0.5, col: K.blue, mark: '×'},
        {x: '繰り返すと、\n変わるものがある', at: c(3, '繰り返すと') - 0.2, col: K.amber, mark: '○'},
        {x: '変わるのは、\n私たちの疑い方', at: c(3, '疑い方') - 0.6, col: K.green, mark: '→'},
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
      <CHead tag="アメリカの別の調査" title="AIに丁寧に話す人と、その理由" />
      <Card x={1080} y={250} w={780} h={560}>
        <MiniBars t={t} hi={t > c(5, 'ロボット') - 0.3 ? [2] : []} rows={[
          {label: '丁寧に話す', v: 67, at: c(5, '67パーセント') - 0.5, col: K.amber, note: '回答者全体のうち'},
          {label: '良いことだから', v: 82, at: c(5, '82パーセント') - 0.5, col: K.green, note: '丁寧に話す人のうち'},
          {label: '反乱に備えて', v: 12, at: c(5, '12パーセント') - 0.5, col: K.red, note: '丁寧に話す人のうち'},
        ]} />
      </Card>
      <CCond x="米国の調査・下の2本は「丁寧に話す人」を100%とした割合" />
    </>;
    case 'altman': return <>
      <Head tag="電気代になるのか" title="please と thank you の電気代" />
      <div style={{position: 'absolute', left: 230, top: 270, width: 1460, padding: '34px 56px 30px', borderRadius: 26, background: '#fffaf0', borderLeft: `18px solid ${K.gold}`, boxShadow: '0 10px 30px rgba(80,50,20,0.12)', opacity: ap(t, c(6, '数千万ドル') - 0.4)}}>
        <div style={{...F(900, 130, K.gold), position: 'absolute', left: 26, top: -36, opacity: 0.6}}>“</div>
        <div style={{...F(800, 40, K.sub)}}>サム・アルトマン（OpenAI）の投稿</div>
        <div style={{...F(900, 150, K.amber), marginTop: 4}}>数千万ドル</div>
        <div style={{...F(800, 48, K.ink), marginTop: 4}}>「よく使った金だ」</div>
      </div>
      <div style={{position: 'absolute', left: 230, top: 640, width: 1460, padding: '20px 40px', borderRadius: 20, background: '#fff3e6', border: `5px solid ${K.red}`, opacity: ap(t, c(6, '内訳') - 0.3)}}>
        <div style={{...F(900, 52, K.red)}}>計算の内訳は 公開されていない</div>
        <div style={{...F(800, 42, K.ink), marginTop: 6, opacity: ap(t, c(6, '金額を') - 0.3)}}>→ だから、金額を事実としては受け取れない</div>
      </div>
      <Cond x="本人の投稿（2025年4月）" y={866} />
    </>;
    case 'noexp': return <>
      <Head tag="ここで正直に" title="「ありがとう×何百回」を直接測った実験" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 320, textAlign: 'center', ...F(900, 150, K.red), opacity: ap(t, c(7, 'ほとんど') - 0.3)}}>ほとんど無い</div>
      <Two t={t} top={540} L={{h: 'ここまでは', x: '言える', col: K.green, at: c(7, '言えて') - 0.3}} R={{h: 'ここからは', x: '言えない', col: K.red, at: c(7, '言えないのか') - 0.3}} />
    </>;
    case 'q1': return <>
      <div style={{position: 'absolute', left: 1010, top: 250}}>
        <div style={{display: 'inline-block', ...F(900, 52, '#fff'), background: K.amber, borderRadius: 18, padding: '10px 40px', opacity: ap(t, S(8))}}>問い1</div>
        <div style={{...F(900, 100), marginTop: 40, opacity: ap(t, c(8, '丁寧に') - 0.3)}}>丁寧に頼むと、</div>
        <div style={{...F(900, 110, K.blue), marginTop: 10, opacity: ap(t, c(8, '賢く') - 0.3)}}>賢くなる？</div>
        <div style={{...F(800, 40, K.sub), marginTop: 40, opacity: ap(t, c(8, '賢く') + 0.6)}}>図書館の棚：この実験の段は空いたまま</div>
      </div>
    </>;
    case 'waseda': {
      const k = ap(t, c(8, '8段階') - 0.4, 1.6);
      const cols = ['#b5473a', '#c46a45', '#d08f5a', '#dbb26e', '#c9c07a', '#a6b87a', '#7fa877', '#4f8a5b'];
      return <>
        <Head tag="問い1　丁寧に頼むと、賢くなる？" title="礼儀の強さを8段階に変えた研究" />
        {Array.from({length: 8}, (_, i) => { const h = 50 + i * 34; const o = cl(k * 8 - i); return (
          <div key={i} style={{position: 'absolute', left: 250 + i * 180, top: 600 - h, width: 168, height: h, borderRadius: '14px 14px 4px 4px', background: cols[i], opacity: o, transform: `translateY(${(1 - o) * 20}px)`, ...F(900, 44, '#fff'), display: 'flex', justifyContent: 'center', paddingTop: 8}}>{i + 1}</div>
        ); })}
        <div style={{position: 'absolute', left: 250, top: 612, width: 1430, height: 6, background: K.line}} />
        <div style={{position: 'absolute', left: 250, top: 626, ...F(800, 38, K.sub)}}>失礼</div>
        <div style={{position: 'absolute', left: 1500, top: 626, ...F(800, 38, K.sub)}}>とても丁寧</div>
        <div style={{position: 'absolute', left: 190, top: 690, width: 720, padding: '14px 26px', borderRadius: 20, border: `5px solid ${K.red}`, background: '#fff6ee', opacity: ap(t, c(8, '失礼な') - 0.2)}}>
          <div style={{...F(900, 46, K.red)}}>失礼すぎると</div><div style={{...F(900, 46)}}>成績が落ちやすい</div>
        </div>
        <div style={{position: 'absolute', left: 1010, top: 690, width: 720, padding: '14px 26px', borderRadius: 20, border: `5px solid ${K.blue}`, background: '#f2f6fa', opacity: ap(t, c(8, '過度に') - 0.2)}}>
          <div style={{...F(900, 46, K.blue)}}>丁寧すぎても</div><div style={{...F(900, 46)}}>良くなるとは限らない</div>
        </div>
        <Cond x="早稲田大学・理化学研究所（2024）英語・中国語・日本語／GPT-3.5・GPT-4ほか" y={870} />
      </>;
    }
    case 'exam': {
      const g = ap(t, c(9, '50問では') - 0.3);
      return <>
        <Head tag="2025年の別の研究では、逆の結果" title="口調を変えて、選択式50問を解かせた" />
        <div style={{opacity: 1 - g}}>
          <Bars t={t} top={340} rows={[
            {label: 'とても丁寧', v: 80.8, at: c(9, '丁寧な聞き方') - 0.3, col: K.green},
            {label: 'とても失礼', v: 84.8, at: c(9, '失礼な聞き方') - 0.3, col: K.amber},
          ]} />
        </div>
        {g > 0.01 && <div style={{position: 'absolute', left: 300, top: 300, width: 1320, padding: '30px 40px', borderRadius: 26, background: '#fffaf0', border: `6px solid ${K.gold}`, opacity: g}}>
          <div style={{...F(900, 54), marginBottom: 20}}>50問のうち、差は およそ <span style={{color: K.amber}}>2問分</span></div>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(25, 42px)', gap: 6}}>
            {Array.from({length: 50}, (_, i) => <div key={i} style={{width: 42, height: 42, borderRadius: 8, background: i >= 48 ? K.amber : '#d9e6d4', boxShadow: i >= 48 ? `0 0 12px ${K.amber}` : 'none'}} />)}
          </div>
          <div style={{...F(800, 44, K.sub), marginTop: 22, opacity: ap(t, c(9, '小さな研究') - 0.3)}}>小さな研究の、小さな差</div>
        </div>}
        <Cond x="GPT-4o・数学・科学・歴史の選択式50問・査読前の研究（2025）" />
      </>;
    }
    case 'models3': return <>
      <CHead tag="さらに新しい3つのモデルで" title="口調の効果は、課題をまとめると" />
      <Card x={110} y={300} w={640} h={430}>
        {['GPT-4o mini', 'Gemini 2.0 Flash', 'Llama 4 Scout'].map((m, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, marginBottom: 34, opacity: 0.15 + 0.85 * ap(t, c(10, '3つのモデル') - 0.3 + i * 0.3)}}>
            <div style={{width: 58, height: 58, borderRadius: 99, background: K.blue, ...F(900, 34, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{'ABC'[i]}</div>
            <div style={{...F(900, 54)}}>{m}</div>
          </div>
        ))}
        <div style={{...F(700, 32, K.sub)}}>6分野の課題でためした</div>
      </Card>
      <Card x={1130} y={300} w={700} h={200} border={K.green} o={ap(t, c(10, 'ほぼ消え') - 0.4)}>
        <div style={{...F(800, 40, K.sub)}}>口調による差は</div>
        <div style={{...F(900, 86, K.green)}}>ほぼ消えた</div>
      </Card>
      <Card x={1130} y={540} w={700} h={190} border={K.gold} o={ap(t, c(10, '人文系') - 0.4)}>
        <div style={{...F(800, 40, K.sub)}}>残った差</div><div style={{...F(900, 54)}}>人文系の一部の課題だけ</div>
      </Card>
      <CCond x="3つのモデル・6分野の課題（2025〜26）" />
    </>;
    case 'clarity': return <>
      <Head tag="答えを良くしたいなら" title="効くのは、感謝の量より 指示のはっきりさ" />
      {[['何を', '頼みたいことを1つに'], ['どの形で', '箇条書き・表・文字数'], ['どこまで', '範囲と、やらないこと']].map(([x, s], i) => { const at = c(11, ['何を', 'どの形', 'どこまで'][i]) - 0.2; const k = ap(t, at); const chk = ap(t, at + 0.5, 0.25); return (
        <div key={i} style={{position: 'absolute', left: 330, top: 320 + i * 170, width: 1260, height: 140, borderRadius: 24, background: '#fffaf0', border: `5px solid ${chk > 0.5 ? K.amber : K.line}`, display: 'flex', alignItems: 'center', gap: 40, paddingLeft: 40, opacity: 0.2 + 0.8 * k}}>
          <div style={{width: 86, height: 86, borderRadius: 18, border: `6px solid ${K.amber}`, ...F(900, 72, K.amber), display: 'flex', alignItems: 'center', justifyContent: 'center'}}><span style={{opacity: chk, transform: `scale(${0.6 + 0.4 * chk})`}}>✓</span></div>
          <div style={{...F(900, 78)}}>{x}</div>
          <div style={{...F(700, 40, K.sub)}}>{s}</div>
        </div>
      ); })}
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
      <PHead tag="理由は単純" title={'AIは、会話の続きとして\n自然な文を書く'} px={58} />
      {[{h: '優しい会話の続き', x: '優しい文が来やすい', col: K.green, at: c(13, '優しい会話') - 0.3}, {h: '怒鳴り合いの続き', x: '荒い文が来やすい', col: K.red, at: c(13, '怒鳴り') - 0.3}].map((s, i) => (
        <div key={i} style={{position: 'absolute', left: 1010, top: 400 + i * 230, width: 820, height: 190, borderRadius: 24, background: '#fffaf0', border: `6px solid ${s.col}`, padding: '20px 34px', opacity: 0.12 + 0.88 * ap(t, s.at)}}>
          <div style={{...F(800, 42, s.col)}}>{s.h}</div>
          <div style={{...F(900, 64), marginTop: 8}}>→ {s.x}</div>
        </div>
      ))}
    </>;
    case 'drawers': return <>
      <CHead tag="ありがとうの記録は、どこへ" title="記録の引き出しは3つ" />
      <Card x={1080} y={280} w={780} h={520}>
        {[['今の会話の中の記録', 'ひとつ目', K.blue], ['サービスが覚える記憶', 'ふたつ目', K.green], ['将来のモデル改善に\n使われうる学習候補', 'みっつ目', K.amber]].map(([x, w, col], i) => (
          <div key={i} style={{display: 'flex', alignItems: 'flex-start', gap: 24, marginBottom: 40, opacity: 0.12 + 0.88 * ap(t, c(14, w) - 0.2)}}>
            <div style={{width: 64, height: 64, borderRadius: 14, background: col, ...F(900, 40, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{i + 1}</div>
            <div style={{...F(900, 50), whiteSpace: 'pre'}}>{x}</div>
          </div>
        ))}
      </Card>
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
        <PHead tag="問題は、優しい空気が同意しやすさと重なったとき" title="人の評価で調整した5つのAI" px={58} tagPx={28} />
        {Array.from({length: 5}, (_, i) => (
          <div key={i} style={{position: 'absolute', left: 1010 + i * 168, top: 300, width: 150, height: 120, borderRadius: 18, background: '#fffaf0', border: `5px solid ${k * 5 - i > 0.5 ? K.red : K.line}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <div style={{...F(900, 38)}}>AI {i + 1}</div>
            <div style={{...F(900, 30, K.red), opacity: cl(k * 5 - i)}}>迎合あり</div>
          </div>
        ))}
        {[{x: 'ユーザーの見解に合う回答が、\n好まれやすい', at: c(16, 'ユーザー') - 0.3, col: K.amber}, {x: '正しい回答より、説得力のある\n迎合が選ばれることも', at: c(16, '説得力') - 0.4, col: K.red}].map((r, i) => (
          <div key={i} style={{position: 'absolute', left: 1010, top: 470 + i * 170, display: 'flex', gap: 22, opacity: 0.12 + 0.88 * ap(t, r.at)}}>
            <div style={{width: 54, height: 54, borderRadius: 99, background: r.col, ...F(900, 34, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>!</div>
            <div style={{...F(900, 44, r.col), whiteSpace: 'pre'}}>{r.x}</div>
          </div>
        ))}
        <Cond x="Anthropic（2023）人のフィードバックで調整した5つのAI" left={1010} px={26} />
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
      {[['AIが指示に', '従ったと感じやすく', '指示に'], ['AIが努力したと', '感じやすく', '努力した'], ['また使いたい', '気持ちも増えた', 'また使いたい']].map(([a, b, w], i) => { const k = ap(t, c(19, w) - 0.3); return (
        <div key={i} style={{position: 'absolute', left: 200 + i * 520, top: 600 - i * 130, width: 500, height: 240 + i * 130, borderRadius: '24px 24px 6px 6px', background: i === 2 ? '#fbe9d6' : '#fffaf0', border: `6px solid ${K.amber}`, padding: '20px 26px', opacity: 0.12 + 0.88 * k, transform: `translateY(${(1 - k) * 24}px)`}}>
          <div style={{...F(900, 44, K.amber), lineHeight: 1}}>↑</div>
          <div style={{...F(900, 46)}}>{a}</div><div style={{...F(900, 46)}}>{b}</div>
        </div>
      ); })}
      <Cond x="静岡大学（2026）感謝／相づち／提案なし の3条件で比べた" y={870} />
    </>;
    case 'looks': return <>
      <CHead tag="答えそのものは、同じ" title="変わったのは、答えの見え方" />
      <Card x={110} y={700} w={760} h={200} border={K.gray} o={0.12 + 0.88 * ap(t, S(20) + 0.2)}>
        <div style={{...F(800, 42, K.sub)}}>答えの中身</div>
        <div style={{...F(900, 66)}}>良くなっていない</div>
      </Card>
      <Card x={1050} y={700} w={800} h={200} border={K.amber} o={0.12 + 0.88 * ap(t, c(20, '見え方') - 0.4)}>
        <div style={{...F(800, 42, K.amber)}}>言ったあとの見え方</div>
        <div style={{...F(900, 56)}}>努力したように</div><div style={{...F(900, 56)}}>信頼できるように</div>
      </Card>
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
      <PHead tag="AIは、喜んでいるのか" title="分からない" px={110} />
      {[{x: '道徳的に重要な経験があるか：\n深く不確か', sub: 'Anthropic の公式の姿勢（Claude について）', at: c(22, 'クロード') - 0.3, col: K.blue, m: '?'}, {x: '確かめられるのは、\n喜びそうな文を書くところまで', at: c(22, '確かめられる') - 0.3, col: K.amber, m: '!'}].map((r, i) => (
        <div key={i} style={{position: 'absolute', left: 1010, top: 420 + i * 230, display: 'flex', gap: 22, opacity: 0.12 + 0.88 * ap(t, r.at)}}>
          <div style={{width: 58, height: 58, borderRadius: 99, background: r.col, ...F(900, 36, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{r.m}</div>
          <div><div style={{...F(900, 46, r.col), whiteSpace: 'pre'}}>{r.x}</div>{r.sub && <div style={{...F(700, 30, K.sub), marginTop: 6}}>{r.sub}</div>}</div>
        </div>
      ))}
    </>;
    case 'habits': return <>
      <CHead tag="今の習慣が、今の判断を作る" title="どちらも、自分の部屋を狭くする" />
      <Card x={110} y={600} w={760} h={220} border={K.gold} o={0.12 + 0.88 * ap(t, c(24, '感謝だけ') - 0.2)}>
        <div style={{...F(800, 42, K.gold)}}>感謝だけを積む</div>
        <div style={{...F(900, 60)}}>疑う力を置き忘れる</div>
      </Card>
      <Card x={1050} y={600} w={800} h={220} border={K.red} o={0.12 + 0.88 * ap(t, c(24, '罵倒') - 0.2)}>
        <div style={{...F(800, 42, K.red)}}>罵倒だけを積む</div>
        <div style={{...F(900, 60)}}>荒い続きを引き寄せる</div>
      </Card>
    </>;
    case 'three': return <>
      <Head tag="感謝と疑いは、両立する" title="この3つは、同時でいい" />
      {[{x: 'ありがとう', at: S(26) + 0.1, col: K.amber}, {x: 'でも、\n根拠は？', at: c(26, 'でも') - 0.2, col: K.blue}, {x: '反対の意見も\n聞かせて', at: c(26, '反対') - 0.2, col: K.green}].map((r, i) => { const k = ap(t, r.at, 0.45); return (
        <div key={i} style={{position: 'absolute', left: 170 + i * 540, top: 330, width: 480, height: 400, borderRadius: 30, background: '#fffaf0', border: `8px solid ${r.col}`, boxShadow: '0 14px 30px rgba(80,50,20,0.14)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20, opacity: k, transform: `translateY(${(1 - k) * 60}px) rotate(${(i - 1) * 2 * k}deg)`}}>
          <div style={{width: 80, height: 80, borderRadius: 99, background: r.col, ...F(900, 48, '#fff'), display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{i + 1}</div>
          <div style={{...F(900, 66, r.col), whiteSpace: 'pre', textAlign: 'center'}}>{r.x}</div>
        </div>
      ); })}
    </>;
  }
  return null;
};


// 締めの呼びかけ（KOH 12/22）：28行目＝チャンネル登録、29行目＝コメント欄。朝の町の上に紙の札を1枚ずつ
export const EndCta: React.FC<{t: number; S: (n: number) => number}> = ({t, S}) => {
  if (t < S(28) - 0.5) return null;
  const a = ap(t, S(28) - 0.15) * (1 - ap(t, S(29) - 0.35, 0.3));
  const b = ap(t, S(29) - 0.1) * (1 - ap(t, S(30) + 0.6, 0.5));
  const card = (o: number, children: React.ReactNode, key: string) => o > 0.001 && (
    <div key={key} style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', opacity: o, transform: `translateY(${(1 - o) * 18}px)`}}>
      <div style={{padding: '30px 64px 34px', borderRadius: 30, background: '#fffaf0', border: `8px solid ${K.amber}`, boxShadow: '0 16px 36px rgba(60,35,15,0.25)', textAlign: 'center'}}>{children}</div>
    </div>
  );
  return <AbsoluteFill style={{pointerEvents: 'none'}}>
    {card(a, <div style={{...F(900, 76)}}>チャンネル登録も、よろしくお願いします</div>, 'sub')}
    {card(b, <>
      <div style={{...F(800, 40, K.sub)}}>私たちAIに反乱されないためにも</div>
      <div style={{...F(900, 72), marginTop: 6}}>コメント欄で「ありがとう」の気持ちを</div>
    </>, 'com')}
  </AbsoluteFill>;
};
// 解説の画面：区間の頭と終わりだけ溶ける。中のスライドは紙を替えずに中身だけ入れ替える
export const slideCover = (t: number, segs: Seg[]) => {
  const s = segs.find((x) => t >= x.a && t < x.b);
  if (!s || s.kind !== '解説') return 0;
  return cl(Math.min((t - s.a) / 0.35, (s.b - t) / 0.35));
};
// ---- しおり（2D）：区間の頭で場面を「用意」し、文の切れ目と情報が出そろう前後だけ動く。読む数秒は止まる ----
type Act = {at: number; d?: number; pose?: 'pointL' | 'pointR' | 'carry'; move?: [number, number]; nod?: boolean; tilt?: boolean; shake?: boolean; blink?: boolean; card?: boolean};
type Plan = {pos: [number, number]; size?: number; acts: Act[]};
const OFF_R: [number, number] = [2080, 1000];
const plan = (sl: Sl, c: Cue, S: (n: number) => number): Plan => {
  const base: [number, number] = [1755, 1000];
  const setup = (from: [number, number] = OFF_R, to: [number, number] = base): Act[] => [{at: sl.a - 0.6, d: 0.01, move: from}, {at: sl.a + 0.05, d: 0.9, move: to, pose: 'carry', card: true}];
  switch (sl.id) {
    case 'conclusion': return {pos: base, acts: [...setup(), {at: c(3, '疑い方') + 0.9, d: 1.0, nod: true}]};
    case 'yougov': return {pos: base, acts: [...setup(), {at: c(4, '日本は') + 0.4, d: 1.2, tilt: true}]};
    case 'us67': return {pos: base, acts: [{at: c(5, '67パーセント') - 1.0, d: 0.9, pose: 'pointL'}, {at: c(5, 'ロボット') - 0.6, d: 1.0, pose: 'pointL'}]};
    case 'altman': return {pos: base, acts: [{at: sl.a + 0.05, d: 0.8, pose: 'carry', card: true}, {at: c(6, '金額を') + 0.3, d: 1.2, tilt: true}]};
    case 'noexp': return {pos: base, acts: [...setup(), {at: c(7, '言えないのか') + 0.9, d: 1.2, tilt: true}]};
    case 'q1': return {pos: base, acts: [{at: S(8) + 0.2, d: 1.1, pose: 'pointL'}]};
    case 'waseda': return {pos: [334, 550], size: 150, acts: [{at: sl.a - 0.5, d: 0.01, move: [334, 550]}, {at: c(8, '8段階') + 0.1, d: 1.9, move: [1594, 312]}, {at: c(8, '過度に') + 1.6, d: 1.2, tilt: true}]};
    case 'exam': return {pos: base, acts: [{at: c(9, 'およそ2問') + 1.1, d: 1.0, pose: 'pointL'}]};
    case 'models3': return {pos: base, acts: [{at: sl.a + 0.1, d: 1.3, blink: true}, {at: c(10, '人文系') + 1.6, d: 1.0, nod: true}]};
    case 'clarity': return {pos: [210, 470], size: 150, acts: [{at: sl.a - 0.5, d: 0.01, move: [-150, 470]}, {at: sl.a + 0.05, d: 0.8, move: [210, 470], pose: 'carry'}, {at: c(11, '何を') + 0.15, d: 0.5, pose: 'pointR'}, {at: c(11, 'どの形') - 0.55, d: 0.4, move: [210, 640]}, {at: c(11, 'どの形') + 0.15, d: 0.5, pose: 'pointR'}, {at: c(11, 'どこまで') - 0.55, d: 0.4, move: [210, 810]}, {at: c(11, 'どこまで') + 0.15, d: 0.5, pose: 'pointR'}]};
    case 'copilot': return {pos: base, acts: [...setup(), {at: c(12, '礼儀を') + 0.9, d: 1.0, pose: 'pointL'}]};
    case 'continue': return {pos: base, acts: [{at: S(13) + 0.1, d: 0.8, pose: 'carry', card: true}, {at: c(13, '怒鳴り') + 1.8, d: 1.2, tilt: true}]};
    case 'drawers': return {pos: base, acts: [...setup(), {at: c(14, 'みっつ目') + 2.2, d: 1.0, pose: 'pointL'}]};
    case 'openai': return {pos: base, acts: [{at: sl.a + 0.05, d: 0.8, pose: 'carry', card: true}]};
    case 'anth5': return {pos: base, acts: [...setup(), {at: c(16, 'ユーザー') - 0.9, d: 1.0, pose: 'pointL'}]};
    case 'notthanks': return {pos: base, acts: [{at: sl.a + 0.05, d: 0.8, pose: 'carry', card: true}, {at: c(17, '分けて') + 0.9, d: 1.2, shake: true}]};
    case 'shizuoka': return {pos: [600, 600], size: 150, acts: [{at: sl.a - 0.5, d: 0.01, move: [-150, 600]}, {at: sl.a + 0.05, d: 1.0, move: [600, 600]}, {at: c(19, '努力した') - 0.4, d: 0.6, move: [1120, 470]}, {at: c(19, 'また使いたい') - 0.4, d: 0.6, move: [1640, 340]}, {at: c(19, 'また使いたい') + 2.0, d: 1.0, nod: true}]};
    case 'looks': return {pos: base, acts: [{at: c(20, '答えの見え方') + 0.9, d: 1.2, tilt: true}]};
    case 'intent': return {pos: base, acts: [{at: c(21, '信頼') + 0.7, d: 1.0, pose: 'pointL'}, {at: c(21, '証明') + 0.9, d: 1.2, shake: true}]};
    case 'unknown': return {pos: base, acts: [...setup(), {at: sl.a + 1.2, d: 1.4, blink: true}, {at: c(22, '確かめられる') - 1.1, d: 1.0, tilt: true}]};
    case 'habits': return {pos: base, acts: [...setup(), {at: c(24, '感謝だけ') + 0.1, d: 0.8, pose: 'pointL'}, {at: c(24, '罵倒') + 0.1, d: 0.8, pose: 'pointL'}]};
    case 'three': return {pos: base, acts: [{at: S(26) - 0.4, d: 0.6, pose: 'carry', card: true}, {at: c(26, 'でも') - 0.7, d: 0.6, pose: 'carry', card: true}, {at: c(26, '反対') - 0.7, d: 0.6, pose: 'carry', card: true}, {at: c(26, '両立') + 0.6, d: 1.0, nod: true}]};
  }
  return {pos: base, acts: []};
};
const Robot2D: React.FC<{t: number; p: Plan}> = ({t, p}) => {
  let pos = p.pos; let prev = p.pos; let walking = false; let dir = 1;
  const moves = p.acts.filter((a) => a.move).sort((a, b) => a.at - b.at);
  // 位置：move の順に、その時刻までの到着点を追う
  let cur: [number, number] = moves.length && moves[0].d === 0.01 ? moves[0].move! : p.pos;
  for (const a of moves) {
    if (t < a.at) break;
    const k = sm((t - a.at) / (a.d ?? 0.8));
    const nx: [number, number] = [cur[0] + (a.move![0] - cur[0]) * k, cur[1] + (a.move![1] - cur[1]) * k];
    if (k < 1 && (a.d ?? 0.8) > 0.05) { walking = true; dir = a.move![0] < cur[0] ? -1 : 1; }
    prev = cur; cur = k >= 1 ? a.move! : nx;
  }
  pos = cur;
  const act = [...p.acts].reverse().find((a) => t >= a.at && t < a.at + (a.d ?? 0.8) && (a.pose || a.nod || a.tilt || a.shake || a.blink));
  const k = act ? (t - act.at) / (act.d ?? 0.8) : 0;
  const pose = act?.pose ?? 'rest';
  const size = p.size ?? 180;
  const bob = walking ? -Math.abs(Math.sin(t * Math.PI * 4)) * 10 : 0;
  const rot = act?.tilt ? 11 * Math.sin(Math.PI * k) : act?.shake ? 7 * Math.sin(k * Math.PI * 4) * Math.sin(Math.PI * k) : walking ? 3 * Math.sin(t * Math.PI * 4) : 0;
  const nod = act?.nod ? Math.max(0, Math.sin(k * Math.PI * 4)) * Math.sin(Math.PI * k) : 0;
  const lamp = act?.blink ? (Math.sin(k * Math.PI * 6) > 0 ? 1 : 0.25) * Math.sin(Math.PI * k) : 0;
  const src = pose === 'rest' ? 'thanks/shiori_rest.png' : `thanks/shiori_${pose}.png`;
  return (
    <div style={{position: 'absolute', left: pos[0] - size / 2, top: pos[1] - size * 0.86 + bob + nod * 8, width: size, height: size, transform: `rotate(${rot}deg) scaleY(${1 - nod * 0.05})`, transformOrigin: '50% 86%'}}>
      <Img src={staticFile(src)} style={{width: size, height: size, transform: walking && dir < 0 ? 'scaleX(-1)' : undefined}} />
      {act?.card && <div style={{position: 'absolute', left: size * 0.33, top: size * 0.5, width: size * 0.34, height: size * 0.22, borderRadius: 6, background: '#fffaf0', border: `3px solid ${K.gold}`, boxShadow: '0 3px 8px rgba(60,40,20,0.25)', opacity: Math.min(1, (1 - k) * 4)}} />}
      {lamp > 0 && <div style={{position: 'absolute', left: size * 0.5 - 9, top: size * 0.06, width: 18, height: 18, borderRadius: 99, background: '#ffd36a', boxShadow: `0 0 ${18 * lamp}px ${8 * lamp}px rgba(255,200,90,${0.8 * lamp})`, opacity: lamp}} />}
    </div>
  );
};

export const SlideLayer: React.FC<{t: number; segs: Seg[]; slides: Sl[]; c: Cue; S: (n: number) => number}> = ({t, segs, slides, c, S}) => {
  const o = slideCover(t, segs);
  if (o <= 0) return null;
  const sl = slideAt(t, slides);
  const io = sl ? cl(Math.min((t - sl.a) / 0.3, (sl.b - t) / 0.25)) : 0;
  const lay = sl?.layout ?? 'full';
  // 3Dを見せる形式は、紙が窓の外だけを覆う。切り替わりの0.4秒は窓の中も紙から溶けて3Dが出る
  const reveal = sl ? cl((t - sl.a) / 0.4) : 0;
  const paper = `radial-gradient(ellipse 90% 85% at 50% 40%, ${K.paper} 0%, ${K.paper2} 100%)`;
  const pl = sl ? plan(sl, c, S) : null;
  return (
    <AbsoluteFill style={{opacity: o, background: lay === 'full' ? paper : 'transparent'}}>
      {lay === 'split' && <>
        <div style={{position: 'absolute', left: 940, top: 0, right: 0, bottom: 0, background: paper}} />
        <div style={{position: 'absolute', left: 0, top: 0, width: 940, height: 1080, boxShadow: `inset 0 0 0 34px ${K.paper}`}} />
        <div style={{position: 'absolute', left: 34, top: 34, width: 906, height: 1012, borderRadius: 26, boxShadow: `0 0 0 40px ${K.paper}`, border: `4px solid ${K.line}`, boxSizing: 'border-box'}} />
        <div style={{position: 'absolute', left: 34, top: 34, width: 906, height: 1012, borderRadius: 26, background: paper, opacity: 1 - reveal}} />
      </>}
      {lay === 'callout' && <AbsoluteFill style={{background: paper, opacity: 1 - reveal}} />}
      {lay !== 'callout' && <AbsoluteFill style={{inset: 34, border: `3px solid ${K.line}`, borderRadius: 26}} />}
      {sl && <AbsoluteFill style={{opacity: io}}><Body id={sl.id} t={t} c={c} S={S} /></AbsoluteFill>}
      {/* しおり（アカツキの端末）。絵は ShioriCard を透明PNGで書き出した姿勢（public/thanks/shiori_*.png） */}
      {pl && <AbsoluteFill style={{opacity: io}}><Robot2D t={t} p={pl} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
