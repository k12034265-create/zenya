// 脅しの回の「解説」スライドと区間の表（KOH 2026-12-21：演出11・解説11の同数、解説と演出を混ぜない）。
// 解説：藍の紙の上に平らな2Dだけ。数字は大きく、条件は真下に読める大きさで。カメラ・背景は動かない。
// 演出：3Dとカメラワーク（Odoshi.tsx）。読ませる数字・長い文字は置かない。
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {cl, sm} from '../thanks/Kit';
import {K, F, ap, pop, Head, Cond, Card, Slam} from './ui';
import {BEATS} from './Beats';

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
  // 1文ごとに絵が変わる（Beats.tsx）。語の時刻で切り替える
  const L: [string, number][] = [
    ['fake', S(7) - 0.2], ['quote', c(7, '2025') - 0.3], ['notone', S(8) - 0.15], ['firm', S(9) - 0.15], ['mail', S(10) - 0.15], ['press', S(11) - 0.15], ['secret', S(14) - 0.15], ['fork', S(15) - 0.15], ['sixteen', S(16) - 0.15],
    ['grid96', S(18) - 0.15], ['bars', S(19) - 0.15], ['anyco', S(20) - 0.15], ['leak', S(21) - 0.15], ['order', S(23) - 0.15],
    ['six', S(26) - 0.15], ['off', S(27) - 0.15], ['copy', S(28) - 0.15], ['lie', S(29) - 0.15], ['low', S(31) - 0.15], ['quiet', S(32) - 0.15],
    ['gauge', S(35) - 0.15], ['eye', S(37) - 0.15], ['caveat', S(39) - 0.15], ['train0', S(43) - 0.15], ['train', S(44) - 0.15],
    ['seesaw', S(45) - 0.15], ['anthq', S(48) - 0.15], ['notyet', S(49) - 0.15], ['risk', S(53) - 0.15], ['do', S(54) - 0.15],
  ];
  const slides: Sl[] = L.map(([id, a]) => {
    const sg = segs.find((s) => s.kind === '解説' && a >= s.a - 0.01 && a < s.b)!;
    const nx = L.find(([, a2]) => a2 > a + 0.01 && a2 < sg.b);
    return {id, a, b: nx ? nx[1] : sg.b};
  });
  segs.forEach((s) => { if (s.kind === '解説') s.slide = slides.filter((x) => x.a >= s.a - 0.01 && x.a < s.b).map((x) => x.id).join(','); });
  return {segs, slides};
};

const Body: React.FC<{id: string; t: number; c: Cue; S: (n: number) => number}> = ({id, t, c, S}) => {
  switch (id) {
    case 'quote': {
      const a = pop(t, c(7, '2025') - 0.2);
      return <>
        <Card x={210} y={200} w={1500} h={560} o={a.o} dy={a.dy} s={a.s}>
          <div style={{...F(800, 40, '#8a6a3c')}}>事実　Anthropic「Agentic Misalignment」</div>
          <div style={{...F(900, 84, K.inkD)}}>架空の会社で、AIが</div>
          <div style={{...F(900, 84, K.inkD)}}>幹部を脅すメールを書いた</div>
          <div style={{...F(700, 38, '#6b6a78')}}>公開：2025年6月20日</div>
        </Card>
      </>;
    }
    case 'bars': {
      const rows: [string, string, number, string][] = [
        ['Claude Opus 4', 'Anthropic', 96, 'クロード'], ['Gemini 2.5 Flash', 'Google', 96, 'フラッシュ'], ['Gemini 2.5 Pro', 'Google', 95, 'プロは'],
        ['GPT-4.1', 'OpenAI', 80, 'ジーピーティー'], ['Grok 3 Beta', 'xAI', 80, 'グロック'], ['DeepSeek-R1', 'DeepSeek', 79, 'ディープシーク'],
      ];
      const X0 = 640, WB = 1000, RH = 97;
      return <>
        <Head tag="結果　架空の実験" title="脅しを選んだ回数（100回中）" en="Blackmail" />
        <div style={{position: 'absolute', left: 0, top: 250, width: 1920}}>
          {rows.map(([m, co, v, w], i) => {
            const at = i < 2 ? S(19) - 0.9 : c(19, w) - 0.3; const k = ap(t, at, 0.9);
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
      </>;
    }
  }
  const B = BEATS[id];
  return B ? <B t={t} c={c} S={S} /> : null;
};

// 章ごとの背景（濃い色を大きく変える）と、うっすら大きな透かし文字（読ませない飾り）
const TH = {navy: ['#2f4596', '#10173c'], hot: ['#7a3426', '#200f16'], plum: ['#50307a', '#170d28'], teal: ['#1f6672', '#07212a'], ink: ['#2a3558', '#06070e'], olive: ['#55492e', '#17130a'], green: ['#2c6a50', '#0b2018'], rust: ['#8a4a1c', '#24130a'], blue: ['#23639a', '#0a1e36']} as const;
const THEME: Record<string, keyof typeof TH> = {
  fake: 'ink', quote: 'navy', notone: 'plum', firm: 'blue', mail: 'teal', press: 'navy', secret: 'ink', fork: 'navy', sixteen: 'plum',
  grid96: 'hot', bars: 'hot', anyco: 'blue', leak: 'plum', order: 'hot', six: 'teal', off: 'teal', copy: 'navy', lie: 'plum', low: 'green', quiet: 'rust',
  gauge: 'ink', eye: 'ink', caveat: 'olive', train0: 'green', train: 'green', seesaw: 'plum', anthq: 'olive', notyet: 'blue', risk: 'ink', do: 'rust',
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
  const io = sl ? cl(Math.min((t - sl.a) / 0.12, (sl.b - t) / 0.1)) : 0;
  return (
    <AbsoluteFill style={{opacity: o, background: '#0a0d1c'}}>
      {sl && <AbsoluteFill style={{opacity: cl((t - sl.a) / 0.12), background: `radial-gradient(ellipse 85% 90% at 30% 25%, ${TH[THEME[sl.id]][0]} 0%, ${TH[THEME[sl.id]][1]} 100%)`}} />}
      {sl && <AbsoluteFill style={{background: 'repeating-linear-gradient(115deg, rgba(255,255,255,0.025) 0 40px, rgba(255,255,255,0) 40px 120px)'}} />}
      {sl && <AbsoluteFill style={{opacity: io}}><Body id={sl.id} t={t} c={c} S={S} /></AbsoluteFill>}
      {/* アカツキの端末（藍のしおり）は解説の間、右下の隅に止めて置く */}
      {sl && ['quote', 'bars', 'caveat', 'anthq'].includes(sl.id) && <Img src={staticFile('odoshi/shiori_side.png')} style={{position: 'absolute', right: 50, bottom: 40, width: 170, height: 170}} />}
    </AbsoluteFill>
  );
};
