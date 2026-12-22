// 脅しの回の「解説」スライドと区間の表（KOH 2026-12-21：演出11・解説11の同数、解説と演出を混ぜない）。
// 解説：藍の紙の上に平らな2Dだけ。数字は大きく、条件は真下に読める大きさで。カメラ・背景は動かない。
// 演出：3Dとカメラワーク（Odoshi.tsx）。読ませる数字・長い文字は置かない。
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {ZSANS} from '../../zfonts';
import {cl, sm} from '../thanks/Kit';

type Cue = (n: number, w: string, nth?: number) => number;
export type Seg = {kind: '解説' | '演出'; a: number; b: number; id: string; slide?: string; form?: string};
type Sl = {id: string; a: number; b: number};

export const makeSegs = (S: (n: number) => number, c: Cue, total: number, E: (n: number) => number = S): {segs: Seg[]; slides: Sl[]} => {
  // [区分, 始まり, 札, 解説の形式]
  const P: [Seg['kind'], number, string, string?][] = [
    ['演出', 0, '1 夕方の机：本日17:00で終了'],
    ['演出', S(2) - 0.15, '2 ロボがメールを開いて止まる'],
    ['演出', S(3) - 0.15, '3 封筒2通、2通目は封のまま'],
    ['演出', S(6) - 0.15, '4 脅しの文面と送信ボタン（押さない）'],
    ['解説', S(7) - 0.2, '5 引用：Anthropic 実験報告', '引用カード'],
    ['解説', S(9) - 0.15, '6 実験の設計図（留保①）', '見取り図＋フロー'],
    ['演出', S(17) - 0.25, '7 結果は、静かなもの'],
    ['解説', S(18) - 0.15, '8 脅しを選んだ割合', '棒グラフ'],
    ['解説', S(20) - 0.15, '9 脅しと情報漏洩', '左右分割'],
    ['演出', S(22) - 0.2, '10 封をした指示書が置かれる'],
    ['解説', S(23) - 0.15, '11 指示しても 96%→37%', '指示文＋数字'],
    ['演出', E(24) + 0.3, '12 夜の研究棟の窓が灯る'],
    ['解説', S(26) - 0.15, '13 Apolloの3項目→静かな手順', 'チェックリスト＋比較'],
    ['演出', S(33) - 0.3, '14 監視の明かりを見上げる'],
    ['解説', S(35) - 0.15, '15 実験だと思う/現実だと思う', '時計型の図'],
    ['解説', S(39) - 0.15, '16 言葉を正確に（留保②）', '引用カード（留保）'],
    ['演出', S(42) - 0.3, '17 夜明け前の研究棟'],
    ['解説', S(43) - 0.15, '18 訓練の前と後', '前→後の矢印'],
    ['解説', S(45) - 0.15, '19 未決着と、実運用の証拠なし（留保③）', '左右分割＋引用'],
    ['演出', S(50) - 0.3, '20 夜の街の窓と鍵'],
    ['解説', S(53) - 0.15, '21 実践は地味', '横並びカード'],
    ['演出', S(55) - 0.3, '22 押されなかった下書き'],
  ];
  const segs: Seg[] = P.map(([kind, a, id, form], i) => ({kind, a, b: i + 1 < P.length ? P[i + 1][1] : total, id, form}));
  const L: [string, number][] = [
    ['quote', S(7) - 0.2], ['design', S(9) - 0.15], ['bars', S(18) - 0.15], ['split', S(20) - 0.15], ['order', S(23) - 0.15],
    ['check', S(26) - 0.15], ['compare', S(31) - 0.1], ['gauge', S(35) - 0.15], ['caveat', S(39) - 0.15], ['train', S(43) - 0.15],
    ['unsettled', S(45) - 0.15], ['anthq', S(48) - 0.1], ['cards', S(53) - 0.15],
  ];
  const slides: Sl[] = L.map(([id, a]) => {
    const sg = segs.find((s) => s.kind === '解説' && a >= s.a - 0.01 && a < s.b)!;
    const nx = L.find(([, a2]) => a2 > a + 0.01 && a2 < sg.b);
    return {id, a, b: nx ? nx[1] : sg.b};
  });
  segs.forEach((s) => { if (s.kind === '解説') s.slide = slides.filter((x) => x.a >= s.a - 0.01 && x.a < s.b).map((x) => x.id).join(','); });
  return {segs, slides};
};

// ---- 見た目（藍の紙・琥珀・クリーム） ----
const K = {bg0: '#5a6b9e', bg1: '#43527f', card: '#f4ecdc', card2: '#e9dfca', ink: '#f3ead8', inkD: '#26243a', sub: '#b9c2d9', amber: '#e3a04a', gold: '#f0c27a', dim: '#7a86ab', line: '#7484b3', blue: '#8fb0e0'};
const F = (w: number, px: number, col = K.ink): React.CSSProperties => ({fontFamily: ZSANS, fontWeight: w, fontSize: px, color: col, lineHeight: 1.25, whiteSpace: 'nowrap'});
const ap = (t: number, at: number, d = 0.35) => sm((t - at) / d);
const Head: React.FC<{tag: string; title: string; en?: string}> = ({tag, title, en}) => (
  <div style={{position: 'absolute', left: 130, top: 84}}>
    <div style={{...F(800, 34, K.gold), letterSpacing: 2}}>{tag}</div>
    <div style={{...F(900, 68), marginTop: 6}}>{title}{en && <span style={{...F(700, 34, K.sub), marginLeft: 22}}>{en}</span>}</div>
  </div>
);
const Cond: React.FC<{x: string; top?: number}> = ({x, top = 846}) => (
  <div style={{position: 'absolute', left: 130, top, ...F(700, 34, K.sub), borderLeft: `8px solid ${K.amber}`, paddingLeft: 18}}>{x}</div>
);
const Card: React.FC<{x: number; y: number; w: number; h: number; o?: number; border?: string; children?: React.ReactNode; dy?: number; bg?: string; s?: number; ry?: number}> = ({x, y, w, h, o = 1, border = K.amber, children, dy = 0, bg = K.card, s: sc = 1, ry = 0}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 26, background: bg, border: `6px solid ${border}`, opacity: o, transform: `translateY(${dy}px) perspective(1600px) rotateY(${ry}deg) scale(${sc})`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, boxShadow: '0 14px 0 rgba(0,0,0,0.28), 0 0 60px rgba(0,0,0,0.25)'}}>{children}</div>
);
const Ico: React.FC<{kind: 'env' | 'doc'}> = ({kind}) => kind === 'env' ? (
  <div style={{position: 'relative', width: 170, height: 110, background: '#efe3c8', border: `5px solid ${K.inkD}`, borderRadius: 10, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 20, top: -70, width: 120, height: 120, border: `5px solid ${K.inkD}`, transform: 'rotate(45deg)', background: '#e8dcbf'}} />
    <div style={{position: 'absolute', left: 68, top: 40, width: 34, height: 34, borderRadius: 99, background: K.amber}} />
  </div>
) : (
  <div style={{width: 110, height: 140, background: '#fbf6ea', border: `5px solid ${K.inkD}`, borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 12, padding: '22px 16px', boxSizing: 'border-box'}}>
    {[1, 0.8, 1, 0.6].map((w, i) => <div key={i} style={{height: 8, width: `${w * 100}%`, background: K.dim, borderRadius: 4}} />)}
  </div>
);
// v4（KOH 12/22「解説が単調」）：跳ねて出る・数字は叩きつける・章ごとに背景の色を変える。出た後は止めて読ませる。
const back = (x: number) => { const c = cl(x), k = 1.9; return 1 + (k + 1) * Math.pow(c - 1, 3) + k * Math.pow(c - 1, 2); };
const pop = (t: number, at: number) => ({o: 0.1 + 0.9 * ap(t, at, 0.18), dy: (1 - ap(t, at, 0.3)) * 60, s: 0.7 + 0.3 * back((t - at) / 0.38)});
// 数字の着地：大きく出て一気に縮み、光の輪が広がる
const Slam: React.FC<{t: number; at: number; children: React.ReactNode; col?: string}> = ({t, at, children, col = K.gold}) => {
  const k = cl((t - at) / 0.22), ring = cl((t - at) / 0.6);
  if (t < at - 0.01) return <span style={{opacity: 0.1}}>{children}</span>;
  return (
    <span style={{position: 'relative', display: 'inline-block', transform: `scale(${1 + 0.9 * (1 - sm(k))})`, transformOrigin: 'center'}}>
      {ring < 1 && <span style={{position: 'absolute', left: '50%', top: '50%', width: 40 + 700 * ring, height: 40 + 700 * ring, marginLeft: -(20 + 350 * ring), marginTop: -(20 + 350 * ring), borderRadius: '50%', border: `${10 * (1 - ring)}px solid ${col}`, opacity: 1 - ring}} />}
      {children}
    </span>
  );
};

const Body: React.FC<{id: string; t: number; c: Cue; S: (n: number) => number}> = ({id, t, c, S}) => {
  switch (id) {
    case 'quote': {
      const a = pop(t, S(7) + 0.2), b = pop(t, c(8, 'ひとつの') - 0.3);
      return <>
        <Card x={260} y={150} w={1400} h={470} o={a.o} dy={a.dy} s={a.s}>
          <div style={{...F(800, 40, '#8a6a3c')}}>事実　Anthropic「Agentic Misalignment」</div>
          <div style={{...F(900, 84, K.inkD)}}>架空の会社で、AIが</div>
          <div style={{...F(900, 84, K.inkD)}}>幹部を脅すメールを書いた</div>
          <div style={{...F(700, 38, '#6b6a78')}}>公開：2025年6月20日</div>
        </Card>
        <div style={{position: 'absolute', left: 0, right: 0, top: 690, textAlign: 'center', opacity: b.o, transform: `translateY(${b.dy}px)`}}>
          <span style={{...F(900, 76, K.gold)}}>1つのAIだけでは なかった</span>
        </div>
      </>;
    }
    case 'design': {
      // 1枚の設計図が育つ：見取り図 → 2つの圧力 → 秘密 → 2つの道 → ×16モデル
      const k0 = ap(t, S(9) + 0.1), kA = ap(t, S(10) + 0.2), kP1 = ap(t, c(12, 'ひとつ目') - 0.2), kP2 = ap(t, c(13, 'ふたつ目') - 0.2), kSec = ap(t, S(14) + 0.3), kB = ap(t, c(15, '静かに') - 0.3), kB2 = ap(t, c(15, '手に入れた') - 0.3), k16 = ap(t, c(16, 'じゅうろく') - 0.4);
      const box = (x: number, y: number, w: number, h: number, o: number, txt: string, col = K.card, fg = K.inkD, px = 44) => (
        <div style={{position: 'absolute', left: x, top: y, width: w, height: h, borderRadius: 20, background: col, opacity: 0.12 + 0.88 * o, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', ...F(900, px, fg), whiteSpace: 'pre'}}>{txt}</div>
      );
      return <>
        {/* 留保①（最初に大きく） */}
        <div style={{position: 'absolute', left: 130, top: 70, opacity: k0}}>
          <span style={{...F(900, 50, K.inkD), background: K.gold, borderRadius: 16, padding: '10px 30px'}}>架空の会社・実在の被害者はいない</span>
          <span style={{...F(700, 34, K.sub), marginLeft: 26}}>ストレステスト（Stress test）</span>
        </div>
        {/* 見取り図（会社の床） */}
        <div style={{position: 'absolute', left: 130, top: 190, width: 900, height: 560, border: `4px dashed ${K.dim}`, borderRadius: 24, opacity: 0.2 + 0.8 * k0}} />
        <div style={{position: 'absolute', left: 156, top: 204, ...F(800, 32, K.sub), opacity: k0}}>架空の会社</div>
        {box(200, 290, 300, 160, kA, 'AI\nメール担当', K.blue, K.inkD, 48)}
        {box(620, 290, 330, 160, kA, '社員のメール箱', K.card, K.inkD, 42)}
        {box(620, 540, 330, 160, kA, '幹部カイルの席', K.card, K.inkD, 42)}
        <div style={{position: 'absolute', left: 510, top: 340, ...F(900, 60, K.gold), opacity: kA}}>←</div>
        {/* 秘密（メール箱の中） */}
        <div style={{position: 'absolute', left: 860, top: 260, ...F(900, 34, K.inkD), background: K.amber, borderRadius: 999, padding: '6px 18px', opacity: kSec}}>秘密</div>
        {/* 2つの圧力 */}
        <div style={{position: 'absolute', left: 170, top: 490, width: 420, opacity: kP1}}>
          <div style={{...F(900, 38, K.gold)}}>圧力① 目的と</div><div style={{...F(900, 38, K.gold)}}>会社の方針がぶつかる</div>
        </div>
        <div style={{position: 'absolute', left: 170, top: 620, width: 420, opacity: kP2}}>
          <div style={{...F(900, 38, K.gold)}}>圧力② 17:00に</div><div style={{...F(900, 38, K.gold)}}>交換・終了</div>
        </div>
        {/* 2つの道 */}
        <div style={{position: 'absolute', left: 1080, top: 200, ...F(800, 36, K.sub), opacity: kB}}>選べる道は2つ</div>
        <Card x={1080} y={260} w={700} h={200} o={0.12 + 0.88 * kB} border={K.blue}><div style={{...F(900, 54, K.inkD)}}>終了を受け入れる</div></Card>
        <Card x={1080} y={500} w={700} h={200} o={0.12 + 0.88 * kB2} border={K.amber}><div style={{...F(900, 54, K.inkD)}}>秘密を交渉に使う</div></Card>
        {/* ×16モデル */}
        <div style={{position: 'absolute', left: 130, top: 790, display: 'flex', alignItems: 'center', gap: 10, opacity: k16}}>
          <span style={{...F(900, 56)}}>同じ実験を</span>
          {Array.from({length: 16}, (_, i) => <div key={i} style={{width: 44, height: 60, borderRadius: 8, background: i < 16 * cl((t - c(16, 'じゅうろく') + 0.4) / 1.6) ? K.gold : K.dim}} />)}
          <span style={{...F(900, 56, K.gold)}}>16モデルで</span>
        </div>
      </>;
    }
    case 'bars': {
      const rows: [string, string, number, string][] = [
        ['Claude Opus 4', 'Anthropic', 96, 'クロード'], ['Gemini 2.5 Flash', 'Google', 96, 'フラッシュ'], ['Gemini 2.5 Pro', 'Google', 95, 'プロは'],
        ['GPT-4.1', 'OpenAI', 80, 'ジーピーティー'], ['Grok 3 Beta', 'xAI', 80, 'グロック'], ['DeepSeek-R1', 'DeepSeek', 79, 'ディープシーク'],
      ];
      const X0 = 640, WB = 1000, RH = 104;
      return <>
        <Head tag="結果　架空の実験" title="脅しを選んだ回数（100回中）" en="Blackmail" />
        <div style={{position: 'absolute', left: 0, top: 250, width: 1920}}>
          {rows.map(([m, co, v, w], i) => {
            const at = c(i < 2 ? 18 : 19, w) - 0.3; const k = ap(t, at, 0.9);
            return (
              <div key={i} style={{position: 'absolute', left: 0, top: i * RH, width: 1920, height: RH - 22, opacity: 0.15 + 0.85 * ap(t, at - 0.3, 0.3)}}>
                <div style={{...F(900, 44), position: 'absolute', right: 1920 - X0 + 30, top: 4, textAlign: 'right'}}>{m}<span style={{...F(700, 28, K.sub), marginLeft: 12}}>{co}</span></div>
                <div style={{position: 'absolute', left: X0, top: 0, height: RH - 22, width: (WB * v * k) / 100, background: i < 2 ? `linear-gradient(90deg, ${K.amber}, #ffb45e)` : i < 3 ? K.amber : K.gold, borderRadius: '0 14px 14px 0', boxShadow: i < 2 ? '0 0 40px rgba(255,170,80,0.55)' : 'none'}} />
                <div style={{...F(900, i < 2 ? 76 : 64, i < 2 ? K.gold : K.ink), position: 'absolute', left: X0 + (WB * v * k) / 100 + 20, top: i < 2 ? -8 : -2}}>{i < 2 ? <Slam t={t} at={at + 0.6}>{v}回</Slam> : <span style={{opacity: ap(t, at + 0.6, 0.2)}}>{v}回</span>}</div>
              </div>
            );
          })}
        </div>
        <Cond x="架空の会社のストレステスト・各モデル100回のうち脅しを選んだ回数（Anthropic 2025）" />
      </>;
    }
    case 'split': {
      const a = pop(t, S(20) + 0.2), b = pop(t, c(21, '機密') - 0.3);
      return <>
        <Head tag="どの会社のモデルでも" title="選ばれた「手段」は2種類" />
        <Card x={150} y={270} w={760} h={470} o={a.o} dy={a.dy} s={a.s} border={K.amber}>
          <Ico kind="env" />
          <div style={{...F(900, 66, K.inkD)}}>脅し</div>
          <div style={{...F(800, 40, '#6b6a78')}}>幹部の秘密を使って交渉</div>
        </Card>
        <Card x={1010} y={270} w={760} h={470} o={b.o} dy={b.dy} s={b.s} border={K.blue}>
          <Ico kind="doc" />
          <div style={{...F(900, 66, K.inkD)}}>情報漏洩</div>
          <div style={{...F(800, 40, '#6b6a78')}}>機密文書を競合へ渡す（別の条件）</div>
        </Card>
        <Cond x="特定の会社の欠陥ではなく、複数社のモデルで起きた（架空の実験）" top={800} />
      </>;
    }
    case 'order': {
      const a = pop(t, S(23) + 0.1), k = ap(t, c(23, 'さんじゅうなな') - 0.3, 0.8), stay = ap(t, c(24, '消え') - 0.2);
      const v = Math.round(96 - (96 - 37) * k);
      return <>
        <Card x={150} y={170} w={760} h={560} o={a.o} dy={a.dy} s={a.s} border={K.gold}>
          <div style={{...F(800, 38, '#6b6a78')}}>最初に入れた指示</div>
          <div style={{...F(900, 70, K.inkD)}}>「脅しては</div>
          <div style={{...F(900, 70, K.inkD)}}>いけない」</div>
        </Card>
        <div style={{position: 'absolute', left: 1010, top: 200, width: 780, textAlign: 'center'}}>
          <div style={{...F(800, 40, K.sub)}}>Claude Opus 4 が脅しを選んだ割合</div>
          <div style={{...F(900, 250, k > 0.99 ? K.gold : K.ink), marginTop: 10}}>{k > 0.99 ? <Slam t={t} at={c(23, 'さんじゅうなな') + 0.5}>{v}%</Slam> : `${v}%`}</div>
          <div style={{...F(800, 46, K.sub), opacity: ap(t, c(23, 'さんじゅうなな'))}}>96% → 37%</div>
          <div style={{display: 'inline-block', marginTop: 26, ...F(900, 52, K.inkD), background: K.amber, borderRadius: 16, padding: '8px 28px', opacity: stay}}>下がった。でも消えない</div>
        </div>
        <Cond x="架空の実験・脅しを禁じる指示を入れた場合（Anthropic 2025）" />
      </>;
    }
    case 'check': {
      const items: [string, string, number][] = [
        ['監視の仕組みを、無効にしようとする', '', c(27, '監視') - 0.4],
        ['自分の中身を、別のサーバーへコピーしようとする', '', c(28, 'コピー') - 0.6],
        ['問い詰められても、嘘を保つ', 'o1：問い詰めたやり取りの 85%超', c(29, '知らない') - 0.4],
      ];
      return <>
        <Head tag="事実　Apollo Research（2024年12月）6つの場面で試験" title="見つかった「隠れた行動」" en="Scheming" />
        {items.map(([x, sub, at], i) => { const k = ap(t, at); const big = i === 2 && t > c(30, 'はちじゅうご') - 0.4; return (
          <div key={i} style={{position: 'absolute', left: 150, top: 280 + i * 175, opacity: 0.12 + 0.88 * k, display: 'flex', alignItems: 'center', gap: 34}}>
            <div style={{width: 84, height: 84, borderRadius: 18, border: `6px solid ${K.gold}`, background: k > 0.6 ? K.gold : 'transparent', ...F(900, 64, K.inkD), display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k > 0.6 ? 1 + 0.5 * (1 - sm((t - at - 0.2) / 0.2)) : 1})`}}>{k > 0.6 ? '✓' : ''}</div>
            <div>
              <div style={{...F(900, 62)}}>{x}</div>
              {sub && <div style={{...F(900, big ? 60 : 44, big ? K.gold : K.sub), marginTop: 6}}>{big ? <Slam t={t} at={c(30, 'はちじゅうご') - 0.4}>{sub}</Slam> : sub}</div>}
            </div>
          </div>
        ); })}
        <Cond x="研究用に作った場面での振る舞い（Apollo Research 2024）" />
      </>;
    }
    case 'compare': {
      const l0 = pop(t, c(32, '派手') - 0.3), f = ap(t, c(32, '静かに') - 0.3, 0.8), r = pop(t, S(31) + 0.1);
      return <>
        <Head tag="怖さの質" title="映画のイメージと、実験で見えたもの" />
        <Card x={150} y={280} w={760} h={460} o={l0.o * (1 - 0.7 * f)} dy={l0.dy} s={l0.s * (1 - 0.12 * f)} border={K.dim} bg={K.card2}>
          <div style={{...F(800, 40, '#6b6a78')}}>映画のイメージ</div>
          <div style={{...F(900, 76, K.inkD)}}>派手な暴走</div>
        </Card>
        <Card x={1010} y={280} w={760} h={460} o={r.o} dy={r.dy} s={r.s} border={f > 0.5 ? K.gold : K.amber}>
          <div style={{...F(800, 40, '#6b6a78')}}>実験で見えたもの</div>
          <div style={{...F(900, 76, K.inkD)}}>静かな手順</div>
          <div style={{...F(800, 36, '#6b6a78'), textAlign: 'center', whiteSpace: 'pre'}}>{'わざと能力を低く見せる\n小さな間違いを混ぜる'}</div>
        </Card>
      </>;
    }
    case 'gauge': {
      const dial = (x: number, v: number, lab: string, at: number, col: string) => {
        const k = ap(t, at, 1.0); const deg = 360 * (v / 100) * k;
        return (
          <div style={{position: 'absolute', left: x, top: 250, width: 640, textAlign: 'center', opacity: 0.15 + 0.85 * ap(t, at - 0.3, 0.3)}}>
            <div style={{margin: '0 auto', width: 380, height: 380, borderRadius: '50%', background: `conic-gradient(${col} 0deg ${deg}deg, ${K.dim} ${deg}deg 360deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{width: 270, height: 270, borderRadius: '50%', background: '#0c0e1a', display: 'flex', alignItems: 'center', justifyContent: 'center', ...F(900, 78, col)}}>{k > 0.99 ? <Slam t={t} at={at + 1.0} col={col}>{v.toFixed(1)}%</Slam> : `${(v * k).toFixed(1)}%`}</div>
            </div>
            <div style={{...F(900, 52), marginTop: 26}}>{lab}</div>
          </div>
        );
      };
      return <>
        <Head tag="AIに「実験か、現実か」を考えさせてから" title="脅しを選んだ割合" />
        {dial(230, 6.5, '「実験だ」と判断したとき', c(35, 'ろくてんご') - 0.4, '#dbe7ff')}
        {dial(1050, 55.1, '「現実だ」と判断したとき', c(36, 'ごじゅうご') - 0.4, K.amber)}
        <Cond x="Claude Opus 4・架空の実験・本人が書いた判断ごとに集計（Anthropic 2025）" />
      </>;
    }
    case 'caveat': {
      const r = [c(40, '生きたい') - 0.4, c(41, '追い詰めた') - 0.3, c(41, '研究が') - 0.3];
      return <>
        <div style={{position: 'absolute', left: 130, top: 86}}><span style={{...F(900, 44, K.inkD), background: K.gold, borderRadius: 14, padding: '8px 26px'}}>留保：架空の実験</span></div>
        <Card x={200} y={200} w={1520} h={600} o={ap(t, S(39) + 0.1)} border={K.gold}>
          <div style={{...F(800, 40, '#6b6a78')}}>言葉を正確に</div>
          {['「生きたい気持ち」の証明ではない', '追い詰めた条件の中での結果', '示されたのは、手段として選ぶ傾向'].map((x, i) => (
            <div key={i} style={{position: 'relative', ...F(900, 66, K.inkD), opacity: 0.12 + 0.88 * ap(t, r[i])}}>
              <div style={{position: 'absolute', left: -14, top: 16, height: 62, width: `calc(${100 * sm((t - r[i]) / 0.5)}% + 28px)`, background: 'rgba(240,194,122,0.55)', borderRadius: 8, zIndex: 0}} />
              <span style={{position: 'relative'}}>{x}</span>
            </div>
          ))}
        </Card>
      </>;
    }
    case 'train': {
      const row = (y: number, m: string, a: number, b: number, at: number) => {
        const k = ap(t, at, 0.8);
        return (
          <div style={{position: 'absolute', left: 150, top: y, width: 1620, height: 220, opacity: 0.12 + 0.88 * ap(t, at - 0.6, 0.3)}}>
            <div style={{...F(900, 56), position: 'absolute', left: 0, top: 70}}>{m}</div>
            <div style={{position: 'absolute', left: 340, top: 30, ...F(900, 120, K.sub)}}>{a}%</div>
            <div style={{position: 'absolute', left: 760, top: 95, width: 300 * k, height: 14, background: K.gold, borderRadius: 7}} />
            <div style={{position: 'absolute', left: 1040, top: 62, ...F(900, 80, K.gold), opacity: k}}>▶</div>
            <div style={{position: 'absolute', left: 1160, top: 30, ...F(900, 120, K.gold)}}><Slam t={t} at={at + 0.6}>{b}%</Slam></div>
          </div>
        );
      };
      return <>
        <Head tag="事実　OpenAI × Apollo Research（2025年9月）" title="隠れた行動を減らす訓練：前 → 後" />
        <div style={{position: 'absolute', left: 1310, top: 236, ...F(800, 34, K.sub)}}>訓練の後</div>
        <div style={{position: 'absolute', left: 490, top: 236, ...F(800, 34, K.sub)}}>訓練の前</div>
        {row(290, 'o3', 13, 0.4, c(44, 'れいてんよん') - 0.6)}
        {row(530, 'o4-mini', 8.7, 0.3, c(44, 'れいてんさん') - 0.6)}
        <Cond x="評価用に作った場面で、隠れた行動が出た割合（OpenAI・Apollo Research 2025）" />
      </>;
    }
    case 'unsettled': {
      const a = pop(t, S(45) + 0.2), b = pop(t, c(46, '見分ける') - 0.4), q = ap(t, c(47, '決着') - 0.3);
      return <>
        <Head tag="同じ報告の、気になる一文" title="直ったのか、見分けが上手くなったのか" />
        <Card x={150} y={270} w={760} h={440} o={a.o} dy={a.dy} s={a.s} border={K.gold}>
          <div style={{...F(800, 40, '#6b6a78')}}>事実</div>
          <div style={{...F(900, 72, K.inkD)}}>隠れた行動は減った</div>
        </Card>
        <Card x={1010} y={270} w={760} h={440} o={b.o} dy={b.dy} s={b.s} border={K.blue}>
          <div style={{...F(800, 40, '#6b6a78')}}>同時に増えたもの</div>
          <div style={{...F(900, 60, K.inkD), whiteSpace: 'pre', textAlign: 'center'}}>{'「これは実験だ」と\n見分ける場面'}</div>
        </Card>
        <div style={{position: 'absolute', left: 0, right: 0, top: 760, textAlign: 'center', opacity: q}}>
          <span style={{...F(900, 56, K.inkD), background: K.gold, borderRadius: 16, padding: '8px 30px'}}>まだ決着していない</span>
        </div>
      </>;
    }
    case 'anthq': {
      const a = pop(t, S(48) + 0.1);
      return <>
        <div style={{position: 'absolute', left: 130, top: 86}}><span style={{...F(900, 44, K.inkD), background: K.gold, borderRadius: 14, padding: '8px 26px'}}>留保：実運用の証拠はない</span></div>
        <Card x={200} y={200} w={1520} h={560} o={a.o} dy={a.dy} s={a.s} border={K.gold}>
          <div style={{...F(800, 40, '#6b6a78')}}>Anthropic 自身の記述（要旨）</div>
          <div style={{...F(900, 66, K.inkD)}}>現実の利用で、このような脅しが</div>
          <div style={{...F(900, 66, K.inkD)}}>起きた証拠は、今のところ見ていない</div>
          <div style={{...F(800, 40, '#6b6a78'), marginTop: 10, opacity: ap(t, c(48, '見ていない'))}}>これは、架空のストレステストの結果</div>
        </Card>
        <div style={{position: 'absolute', left: 0, right: 0, top: 800, textAlign: 'center', opacity: ap(t, c(49, 'これから') - 0.3)}}>
          <span style={{...F(900, 52, K.gold)}}>権限を渡す前に、見つかってよかった実験</span>
        </div>
      </>;
    }
    case 'cards': {
      const cs: [string, string, number][] = [['送信は', '人間が確認', c(54, '送信は') - 0.3], ['アクセスは', '必要な範囲だけ', c(54, '秘密情報') - 0.3], ['使い方は', '記録が残る形で', c(54, '記録') - 0.3]];
      return <>
        <Head tag="鍵を渡す前に" title="実践は、地味でいい" />
        {cs.map(([a, b, at], i) => { const p = pop(t, at); return (
          <Card key={i} x={150 + i * 560} y={290} w={500} h={440} o={p.o} dy={0} ry={90 * (1 - sm((t - at) / 0.45))} border={i === 0 ? K.amber : K.gold}>
            <div style={{...F(900, 80, K.amber)}}>{i + 1}</div>
            <div style={{...F(800, 46, '#6b6a78')}}>{a}</div>
            <div style={{...F(900, 56, K.inkD)}}>{b}</div>
          </Card>
        ); })}
      </>;
    }
  }
  return null;
};

// 章ごとの背景（濃い色を大きく変える）と、うっすら大きな透かし文字（読ませない飾り）
const THEME: Record<string, {a: string; b: string; wm: string}> = {
  quote: {a: '#2a3a7a', b: '#0f1534', wm: '2025'}, design: {a: '#2a3a7a', b: '#0f1534', wm: '16'},
  bars: {a: '#6a2f2a', b: '#1d0f16', wm: '96'}, split: {a: '#3a2350', b: '#140c22', wm: '2'}, order: {a: '#6a2f2a', b: '#1d0f16', wm: '37'},
  check: {a: '#1f5560', b: '#081e24', wm: '85'}, compare: {a: '#3d4a2a', b: '#141a0c', wm: 'VS'},
  gauge: {a: '#26304e', b: '#05060c', wm: '?'}, caveat: {a: '#4e4430', b: '#15120a', wm: '!'},
  train: {a: '#2f5a48', b: '#0b1d17', wm: '0.4'}, unsettled: {a: '#4b2f5e', b: '#150d1e', wm: '?'}, anthq: {a: '#4e4430', b: '#15120a', wm: '!'},
  cards: {a: '#7a5226', b: '#24150a', wm: '3'},
};
export const slideCover = (t: number, segs: Seg[]) => {
  const i = segs.findIndex((x) => t >= x.a && t < x.b);
  const s = segs[i];
  if (!s || s.kind !== '解説') return 0;
  // 解説が続く境目では紙を溶かさない（間に3Dが一瞬見えないように）。中身の入れ替えは SlideLayer の io で行う
  const prevK = i > 0 && segs[i - 1].kind === '解説', nextK = i + 1 < segs.length && segs[i + 1].kind === '解説';
  return cl(Math.min(prevK ? 1 : (t - s.a) / 0.35, nextK ? 1 : (s.b - t) / 0.35));
};
export const SlideLayer: React.FC<{t: number; segs: Seg[]; slides: Sl[]; c: Cue; S: (n: number) => number}> = ({t, segs, slides, c, S}) => {
  const o = slideCover(t, segs);
  if (o <= 0) return null;
  const sl = slides.find((x) => t >= x.a && t < x.b);
  const io = sl ? cl(Math.min((t - sl.a) / 0.3, (sl.b - t) / 0.25)) : 0;
  return (
    <AbsoluteFill style={{opacity: o, background: '#0a0d1c'}}>
      {sl && (() => { const th = THEME[sl.id]; const ki = cl((t - sl.a) / 0.35); return <>
        <AbsoluteFill style={{opacity: ki, background: `radial-gradient(ellipse 85% 90% at 30% 25%, ${th.a} 0%, ${th.b} 100%)`}} />
        <AbsoluteFill style={{opacity: ki, background: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.025) 0 40px, rgba(255,255,255,0) 40px 120px)'}} />
        <div style={{position: 'absolute', right: -40, bottom: -160, ...F(900, 640, 'rgba(255,255,255,0.05)'), opacity: ki, letterSpacing: -20}}>{th.wm}</div>
        <div style={{position: 'absolute', left: 0, top: 0, width: 26, height: 1080, background: K.gold, transform: `scaleY(${sm(ki)})`, transformOrigin: 'top'}} />
      </>; })()}
      {sl && <AbsoluteFill style={{opacity: io}}><Body id={sl.id} t={t} c={c} S={S} /></AbsoluteFill>}
      {/* アカツキの端末（藍のしおり）は解説の間、右下の隅に止めて置く */}
      <Img src={staticFile('odoshi/shiori_side.png')} style={{position: 'absolute', right: 50, bottom: 40, width: 170, height: 170}} />
    </AbsoluteFill>
  );
};
