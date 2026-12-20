// 「声を失った人の言葉」本編（2026-12-20）。夕方の食卓1つの世界で、夕方→暮れ→夜へ光が移る。
// 研究の事実は左上の板（出典つき）、架空の家族は右上の札で分ける。カメラは1画角1回、ゆっくり寄るか引くだけ。
// 台本・声・キーワード時刻・画面の文は git 外の public/voice/。
import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {CharLine, Line, cueOf} from '../cue';
import {Cam, V3, canvasTex} from '../wx/WX';
import {PS, Room, Table, Chair, TOP, WIN} from './Art';
import {Card, Cork, SLOTS} from './Cards';
import {Plant} from '../../RoomKit';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
const eb = (x: number) => Easing.out(Easing.back(1.5))(cl(x));
const sm = (x: number) => Easing.inOut(Easing.sin)(cl(x));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const lerpC = (a: string, b: string, k: number) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), cl(k)).getHexString();

export type Extra = {sent: string; wrong: [string, string]; talk2: string; mail: string};

// 宙の文：shown 文字まで出す。wrong=[正しい語, ちがう語] を k だけ橙に置きかえる
const sentTex = (text: string, shown: number, wrong: [string, string] | null, wk: number) =>
  canvasTex(`vf-sent-${text}-${shown}-${wrong ? wrong[1] : ''}-${wk.toFixed(1)}`, 2048, 256, (g) => {
    g.clearRect(0, 0, 2048, 256);
    g.font = `900 124px ${ZSANS}`;
    g.textBaseline = 'middle';
    const src = wrong && wk > 0.5 ? text.replace(wrong[0], wrong[1]) : text;
    const wi = wrong ? src.indexOf(wk > 0.5 ? wrong[1] : wrong[0]) : -1;
    const wl = wrong ? (wk > 0.5 ? wrong[1] : wrong[0]).length : 0;
    const chars = [...src];
    const full = g.measureText(src).width;
    let x = 1024 - full / 2;
    chars.forEach((c, i) => {
      const w = g.measureText(c).width;
      if (i < shown) {
        const bad = wi >= 0 && i >= wi && i < wi + wl && wk > 0;
        g.lineWidth = 18;
        g.strokeStyle = '#1b2a3d';
        g.strokeText(c, x, 128);
        g.fillStyle = bad ? lerpC('#ffffff', '#ff9a3c', wk) : '#ffffff';
        g.fillText(c, x, 128);
      }
      x += w;
    });
  });
// 吹き出し（父の問い）。dashed=声にならない問い（点線）、実線=AIを通して届いた問い。しっぽは左下（父の方）
const bubbleTex = (text: string, dashed: boolean) =>
  canvasTex(`vf-bub-${text}-${dashed}`, 1600, 520, (g) => {
    g.clearRect(0, 0, 1600, 520);
    const r = 120, x0 = 30, y0 = 20, x1 = 1570, y1 = 380;
    g.beginPath();
    g.moveTo(x0 + r, y0); g.lineTo(x1 - r, y0); g.quadraticCurveTo(x1, y0, x1, y0 + r); g.lineTo(x1, y1 - r); g.quadraticCurveTo(x1, y1, x1 - r, y1);
    g.lineTo(420, y1); g.lineTo(170, 505); g.lineTo(290, y1);
    g.lineTo(x0 + r, y1); g.quadraticCurveTo(x0, y1, x0, y1 - r); g.lineTo(x0, y0 + r); g.quadraticCurveTo(x0, y0, x0 + r, y0); g.closePath();
    g.fillStyle = dashed ? 'rgba(255,250,240,0.82)' : 'rgba(255,250,240,0.97)';
    g.fill();
    g.lineWidth = 12; g.strokeStyle = '#3a2e36'; g.setLineDash(dashed ? [34, 22] : []); g.stroke(); g.setLineDash([]);
    g.font = `900 112px ${ZSANS}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = dashed ? '#6a5a64' : '#2a2230';
    g.fillText(text, 800, 202);
  });
// タブレットの画面：0=話す文の欄 1=メール
const screenTex = (kind: 0 | 1, text: string) =>
  canvasTex('vf-scr' + kind + text, 512, 340, (g) => {
    g.fillStyle = '#f4f8ff';
    g.fillRect(0, 0, 512, 340);
    g.fillStyle = '#2f6dff';
    g.fillRect(0, 0, 512, 46);
    g.fillStyle = '#fff';
    g.font = `800 26px ${ZSANS}`;
    g.fillText(kind === 0 ? '●  話そうとする信号 → 文' : '✉  メール', 18, 32);
    g.fillStyle = '#26364a';
    g.font = `800 34px ${ZSANS}`;
    const lines = text.match(/.{1,13}/g) || [];
    lines.slice(0, 4).forEach((l, i) => g.fillText(l, 22, 110 + i * 50));
    g.fillStyle = '#c9d6ea';
    if (kind === 1) for (let i = 0; i < 3; i++) g.fillRect(22, 230 + i * 30, 300 + i * 40, 12);
  });

const envTex = () =>
  canvasTex('vf-env', 256, 180, (g) => {
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(8, 8, 240, 164, 16);
    g.fill();
    g.strokeStyle = '#2f6dff';
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(20, 24);
    g.lineTo(128, 104);
    g.lineTo(236, 24);
    g.stroke();
  });
// ---- 2Dの板（左上）----
const Board: React.FC<{o: number; w?: number; children: React.ReactNode; src?: string}> = ({o, w = 620, children, src}) =>
  o <= 0.001 ? null : (
    <div style={{position: 'absolute', left: 44, top: 40, width: w, opacity: o, transform: `translateY(${(1 - o) * -14}px)`, background: 'rgba(252,248,240,0.93)', borderRadius: 26, boxShadow: '0 10px 34px rgba(0,0,0,0.25)', padding: '26px 34px 22px', fontFamily: ZSANS, color: '#26364a'}}>
      {children}
      {src && <div style={{marginTop: 14, fontSize: 22, fontWeight: 700, color: '#6a7482'}}>出典：{src}</div>}
    </div>
  );
const Big: React.FC<{c?: string; s?: number; children: React.ReactNode}> = ({c = '#26364a', s = 64, children}) => <div style={{fontSize: s, fontWeight: 900, color: c, lineHeight: 1.15}}>{children}</div>;
const Small: React.FC<{c?: string; s?: number; children: React.ReactNode}> = ({c = '#3a4656', s = 30, children}) => <div style={{fontSize: s, fontWeight: 800, color: c, lineHeight: 1.35, marginTop: 6}}>{children}</div>;
const SRC23 = 'Willett ほか, Nature 2023';
const SRC26 = 'Nature Medicine 2026（UC Davis ほか）';

type Shot = {id: string; from: number; to: number; a: {pos: V3; look: V3}; b: {pos: V3; look: V3}; fov: number};

// ---- 字幕を句に分ける（1行22字まで。、で区切り、長い句は助詞のあとで割る） ----
const MAXC = 22;
const splitLong = (x: string): string[] => {
  if (x.length <= MAXC + 2) return [x];
  const mid = x.length / 2;
  let best = -1;
  for (let i = 4; i < x.length - 4; i++) if ('はがをにでとものへ'.includes(x[i]) && (best < 0 || Math.abs(i + 1 - mid) < Math.abs(best - mid))) best = i + 1;
  if (best < 0) best = Math.round(mid);
  return [...splitLong(x.slice(0, best)), ...splitLong(x.slice(best))];
};
export const phrases = (text: string): {x: string; i0: number}[] => {
  const out: {x: string; i0: number}[] = [];
  let pos = 0;
  for (const sent of text.split(/(?<=。)/)) {
    const segs = sent.split(/(?<=、)/).filter((z) => z.length);
    let buf = '', b0 = pos;
    for (const sg of segs) {
      if (buf && (buf + sg).replace(/[、。]$/, '').length > MAXC) {
        let q = b0;
        for (const z of splitLong(buf)) { out.push({x: z, i0: q}); q += z.length; }
        b0 += buf.length; buf = '';
      }
      buf += sg;
    }
    if (buf) { let q = b0; for (const z of splitLong(buf)) { out.push({x: z, i0: q}); q += z.length; } }
    pos += sent.length;
  }
  return out;
};
const HI = /(62語|23\.8パーセント|3倍以上|ほぼ2年|56語|99パーセント以上|参加者は1人|頭の手術|日本語での結果|本人)/;
const hiParts = (x: string) => x.split(HI).filter((z) => z).map((z) => ({x: z, hi: HI.test(z)}));

// ---- 縦（ショート）の画角：人と食卓が縦に収まるよう、近めで広めに ----
const portraitShot = (S: Shot, L: (n: number) => Line): Shot => {
  if (S.id === 'enter' || S.id === 'over') return {...S, a: {pos: [1.75, 1.5, 1.85], look: [-0.75, 1.05, 0.2]}, b: {pos: [1.55, 1.45, 1.6], look: [-0.75, 1.08, 0.2]}, fov: 66};
  if (S.id === 'final') return {...S, a: {pos: [0, 1.55, 3.15], look: [0, 1.0, 0.25]}, b: {pos: [0, 1.7, 3.6], look: [0, 1.05, 0.2]}, fov: 74};
  return {...S, fov: S.fov * 1.45};
};
// ショート用：字幕の句と時刻（本編と同じ分け方）
export const subsOf = (lines: Line[], chars: CharLine[]) => {
  const L: {s: number; e: number; parts: {x: string; hi: boolean}[]}[] = [];
  lines.forEach((ln, li) => {
    const ch = chars[li];
    const ph = phrases(ln.text);
    const nextLine = li + 1 < lines.length ? lines[li + 1].start - 0.05 : ln.start + ln.dur + 0.6;
    const at = (i0: number) => (ch && ch.t[i0] !== undefined ? ch.t[i0] - 0.12 : ln.start + (ln.dur * i0) / ln.text.length);
    ph.forEach((q, k) => L.push({s: at(q.i0), e: k + 1 < ph.length ? at(ph[k + 1].i0) : Math.min(ln.start + ln.dur + 0.35, nextLine), parts: hiParts(q.x.replace(/[、。]+$/, ''))}));
  });
  return L;
};

export const VOICEF: React.FC<{lines: Line[]; chars: CharLine[]; total: number; extra: Extra; lint?: boolean; tMain?: number; sceneOnly?: boolean}> = ({lines, chars, total, extra, lint, tMain, sceneOnly}) => {
  const f0 = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = tMain ?? f0 / FPS;
  const f = Math.round(t * FPS);
  const portrait = height > width;
  const cue = cueOf(chars);
  const subs = React.useMemo(() => {
    const L: {s: number; e: number; parts: {x: string; hi: boolean}[]}[] = [];
    lines.forEach((ln, li) => {
      const ch = chars[li];
      const ph = phrases(ln.text);
      const nextLine = li + 1 < lines.length ? lines[li + 1].start - 0.05 : ln.start + ln.dur + 0.6;
      ph.forEach((q, k) => {
        const st = ch && ch.t[q.i0] !== undefined ? ch.t[q.i0] - 0.12 : ln.start + (ln.dur * q.i0) / ln.text.length;
        const nx = k + 1 < ph.length ? (ch && ch.t[ph[k + 1].i0] !== undefined ? ch.t[ph[k + 1].i0] - 0.12 : ln.start + (ln.dur * ph[k + 1].i0) / ln.text.length) : Math.min(ln.start + ln.dur + 0.35, nextLine);
        L.push({s: Math.max(st, li ? 0 : 0), e: nx, parts: hiParts(q.x.replace(/[、。]+$/, ''))});
      });
    });
    return L;
  }, [lines, chars]);
  const subAt = (tt: number) => subs.find((u) => tt >= u.s && tt < u.e) || null;
  const L = (n: number) => lines[n - 1] || {start: 999, dur: 0, text: ''};
  const E: Extra = extra || {sent: '', wrong: ['', ''], talk2: '', mail: ''};
  // 語の時刻
  const kMoji = cue(1, '文字になる'), k2nen = cue(1, '2年近く');
  const kTosh = cue(2, 'としましょう'), kYushoku = cue(2, '夕食');
  const kDenkyoku = cue(4, '小さな電極'), kKokoro = cue(4, '心ではなく'), kKuchi = cue(4, '口や舌');
  const kKakera = cue(5, '音のかけら'), kBun = cue(5, '文にします'), k62 = cue(5, '62語'), k3bai = cue(5, '3倍');
  const k125 = cue(6, '12万5千語'), k238 = cue(6, '23.8'), k4go = cue(6, '4語に1語');
  const k2026 = cue(7, '2026年'), kBetsu = cue(7, '別の参加者'), kHobo = cue(7, 'ほぼ2年'), kMail = cue(7, 'メール'), kKazoku = cue(7, '家族と話す');
  const k56 = cue(8, '56語'), k99 = cue(8, '99');
  const kHitori = cue(9, '参加者は1人'), kShujutsu = cue(9, '頭の手術'), kNihon = cue(9, '日本語');
  const kModoru = cue(10, '戻ってくる'), kHakobu = cue(10, '言葉を運ぶ'), kHonnin = cue(10, '本人です');

  // 画角（1画角1回、ゆっくり寄るか引く。切り替えは行の頭）
  const shots: Shot[] = [
    {id: 'enter', from: 0, to: L(2).start - 0.15, a: {pos: [-0.2, 1.75, 4.6], look: [0.2, 1.0, -0.6]}, b: {pos: [-0.25, 1.6, 3.7], look: [0.15, 1.0, -0.5]}, fov: 50},
    {id: 'over', from: L(2).start - 0.15, to: L(4).start - 0.15, a: {pos: [2.35, 1.6, 2.0], look: [-1.0, 1.1, 0.15]}, b: {pos: [2.1, 1.55, 1.75], look: [-1.0, 1.1, 0.2]}, fov: 40},
    {id: 'profile', from: L(4).start - 0.15, to: L(5).start - 0.15, a: {pos: [-0.2, 1.4, 3.0], look: [-1.2, 1.1, 0.2]}, b: {pos: [-0.3, 1.38, 2.6], look: [-1.2, 1.1, 0.2]}, fov: 40},
    {id: 'tablet', from: L(5).start - 0.15, to: L(6).start - 0.15, a: {pos: [0.65, 1.55, 2.8], look: [-0.15, 1.15, 0.2]}, b: {pos: [0.5, 1.5, 2.45], look: [-0.15, 1.15, 0.2]}, fov: 48},
    {id: 'close', from: L(6).start - 0.15, to: L(7).start - 0.15, a: {pos: [0.55, 1.55, 2.45], look: [-0.3, 1.25, 0.3]}, b: {pos: [0.5, 1.52, 2.2], look: [-0.3, 1.25, 0.3]}, fov: 46},
    {id: 'corner', from: L(7).start - 0.15, to: L(8).start - 0.15, a: {pos: [2.7, 1.75, 3.4], look: [-0.2, 1.15, -0.9]}, b: {pos: [2.45, 1.7, 3.05], look: [-0.2, 1.15, -0.9]}, fov: 50},
    {id: 'side', from: L(8).start - 0.15, to: L(9).start - 0.15, a: {pos: [1.7, 1.75, 2.5], look: [-0.8, 1.05, 0.1]}, b: {pos: [1.55, 1.7, 2.25], look: [-0.8, 1.05, 0.1]}, fov: 44},
    {id: 'wide', from: L(9).start - 0.15, to: L(10).start - 0.15, a: {pos: [0.5, 1.95, 4.5], look: [0.3, 1.2, -1]}, b: {pos: [0.55, 2.05, 4.9], look: [0.3, 1.2, -1]}, fov: 52},
    {id: 'final', from: L(10).start - 0.15, to: 9999, a: {pos: [1.5, 1.75, 3.4], look: [-0.1, 1.1, -0.2]}, b: {pos: [1.9, 2.05, 4.3], look: [-0.1, 1.1, -0.3]}, fov: 50},
  ];
  const si = Math.max(0, shots.findIndex((s) => t >= s.from && t < s.to));
  const S0 = shots[si];
  const S = portrait ? portraitShot(S0, L) : S0;
  const endT = Math.min(S.to, total / FPS);
  const k = sm(ip(t, [S.from, endT], [0, 1]));
  const pos = lerp3(S.a.pos, S.b.pos, k);
  const look = lerp3(S.a.look, S.b.look, k);
  const shot = S.id;

  // 光の時刻：夕方(0) → 暮れ(1, 4行目) → 夜(2, 8〜9行目) → 灯り（10行目「戻ってくる」）
  const ph = ip(t, [L(4).start, L(4).start + L(4).dur, L(8).start, L(9).start + 1], [0, 1, 1, 2]);
  const lamp = eo(ip(t, [kModoru, kModoru + 0.8], [0, 1]));
  // 7行目：季節の早送り（窓の外・カレンダー）
  const sOn = t > k2026 - 0.1 && t < L(8).start - 0.2;
  const sp = ip(t, [kHobo, kMail - 0.2], [0, 1]); // 0..1 で一巡り半
  const seg = (a: number, b: number) => (sOn ? Math.sin(Math.PI * ip(sp, [a, b], [0, 1])) : 0);
  const season = {day: Math.max(seg(0, 0.3) + seg(0.75, 1.05), t > k2026 && t < kHobo + 0.5 ? eo(ip(t, [k2026, k2026 + 0.4], [0, 1])) * (1 - ip(t, [kHobo, kHobo + 0.5], [0, 0.3])) : 0), rain: seg(0.15, 0.45), snow: seg(0.4, 0.7), sakura: seg(0.62, 0.92)};
  const month = sOn ? [6, 7, 9, 11, 1, 2, 4, 5][Math.min(7, Math.floor(sp * 8))] : t > L(8).start ? 5 : 11;
  const hour = ip(t, [0, L(4).start, L(8).start, total / FPS], [17.4, 17.8, 18.6, 19.6]);
  const tabOn = ip(t, [kDenkyoku, kDenkyoku + 0.6], [0.15, 1]) * (t < kModoru ? 1 : 1 - 0.5 * ip(t, [kHonnin, kHonnin + 1], [0, 1]));
  const tab = t < kMoji ? 0 : t < L(4).start ? 0.8 * Math.sin(Math.PI * ip(t, [kMoji, kMoji + 2.4], [0, 1])) : tabOn;
  const screen = t > kMail - 0.1 && t < kKazoku ? screenTex(1, E.mail) : screenTex(0, t > kKazoku && t < L(8).start ? E.talk2 : E.sent);

  // 光の量（連続）
  const lit = (a: number, b: number, c: number) => (ph < 1 ? a + (b - a) * ph : b + (c - b) * (ph - 1));
  const hemiI = lit(0.95, 0.75, 0.5) + 0.35 * lamp;
  const hemiSky = ph < 1 ? lerpC('#ffe6c4', '#d8b4a4', ph) : lerpC('#d8b4a4', '#a8a8c8', ph - 1);
  const sunI = lit(2.3, 1.0, 0.45);
  const sunC = ph < 1 ? lerpC('#ffc27a', '#e89a7a', ph) : lerpC('#e89a7a', '#6a7aa8', ph - 1);
  const bg = ph < 1 ? lerpC('#f4cf9c', '#8a7690', ph) : lerpC('#8a7690', '#2a3350', ph - 1);
  const tabLight = 0.8 * tab;

  // 宙の文
  const sentLen = [...E.sent].length;
  let sentShown = 0, sentO = 0, wrongK = 0, sentText = E.sent;
  let sentAt: V3 = [0.05, 1.5, 0.35];
  if (t >= kMoji - 0.1 && t < kMoji + 2.4) {
    // 1行目「文字になる」：タブレットから文が一瞬立ち上がる（予告）
    sentShown = Math.floor(ip(t, [kMoji, kMoji + 0.8], [0, sentLen]));
    sentO = eo(ip(t, [kMoji, kMoji + 0.3], [0, 1])) * (1 - ip(t, [kMoji + 1.8, kMoji + 2.4], [0, 1]));
    sentAt = [-0.1, 1.25 + 0.15 * ip(t, [kMoji, kMoji + 2.4], [0, 1]), 0.55];
  }
  if (t >= L(3).start - 0.1 && t < L(4).start - 0.2) {
    // 3行目：声にならない問い（宙に薄く出て、崩れて消える）
    sentShown = sentLen;
    sentO = 0.8 * eo(ip(t, [L(3).start, L(3).start + 0.5], [0, 1])) * (1 - ip(t, [L(3).start + L(3).dur, L(4).start - 0.3], [0, 1]));
    sentAt = portrait ? [-0.3, 1.52 + 0.04 * ip(t, [L(3).start, L(4).start], [0, 1]), 0.35] : [0, 1.55 + 0.15 * ip(t, [L(3).start, L(4).start], [0, 1]), 0.25];
  }
  if (t >= kBun - 0.1 && t < L(7).start - 0.2) {
    sentShown = Math.floor(ip(t, [kBun, kBun + 1.6], [0, sentLen]));
    sentO = 1;
    sentAt = [shot === 'close' ? 0.05 : 0.45, 1.5, 0.35];
    wrongK = eo(ip(t, [k238, k238 + 0.5], [0, 1])) * (1 - eo(ip(t, [L(6).start + L(6).dur, L(6).start + L(6).dur + 0.6], [0, 1])));
  }
  if (t >= kKazoku && t < L(8).start - 0.2) {
    sentText = E.talk2;
    sentShown = Math.floor(ip(t, [kKazoku, kKazoku + 1.0], [0, [...E.talk2].length]));
    sentO = 1;
  }
  if (t >= kModoru - 0.1) {
    sentShown = sentLen;
    sentO = eo(ip(t, [kModoru, kModoru + 0.6], [0, 1]));
    sentAt = [0.05, 1.55, 0.3];
  }
  // 父の問いは吹き出しで（KOH 12/20 22:16）：3行目は点線（声にならない）、10行目「戻ってくる」は実線（届いた）
  const bubL3 = t >= L(3).start - 0.1 && t < L(4).start - 0.2;
  const bubEnd = t >= kModoru - 0.1;
  const bubble = bubL3 || bubEnd;
  const bubAt: V3 = bubEnd ? [-0.3, 1.95, 0.25] : [-0.42, 1.82, 0.25];
  const pop = (kk: number) => 0.35 * Math.sin(Math.PI * ip(t, [kk, kk + 0.6], [0, 1]));
  const sentPop = 1 + pop(kBun) + pop(kKazoku) + 0.25 * pop(kModoru);
  // 「口や舌」で口元から広がる青い輪（話そうとする動き）
  const mouthK = ip(t, [kKuchi, kKuchi + 1.6], [0, 1]);
  const sentTx = sentO > 0.01 ? sentTex(sentText, sentShown, wrongK > 0 ? E.wrong : null, Math.round(wrongK * 10) / 10) : null;
  // 音のかけら（タブレットから上がる光の粒）
  const partO = t > kKakera && t < L(6).start ? 1 - ip(t, [kKakera + 3.5, kKakera + 4.5], [0, 1]) : 0;
  // アカツキ（タブレットの上の小さな光）
  const akaOn = eo(ip(t, [kDenkyoku, kDenkyoku + 0.8], [0, 1]));
  const akaPow = akaOn * (1 - 0.65 * eo(ip(t, [kHonnin, kHonnin + 1.0], [0, 1])));
  const akaS = 0.03 + 0.07 * akaOn * (1 - 0.4 * eo(ip(t, [kHonnin, kHonnin + 1.0], [0, 1])));
  // 父の顔を照らす光（「本人です」）
  const faceLit = eo(ip(t, [kHonnin, kHonnin + 0.6], [0, 1]));
  const honPulse = Math.sin(Math.PI * ip(t, [kHonnin, kHonnin + 1.4], [0, 1]));
  // 語の直後に物を照らす光
  const cueLights: {k: number; p: V3; c: string; pow: number; d: number}[] = [
    {k: kMoji, p: [-0.35, 0.85, 0.75], c: '#cfe4ff', pow: 2, d: 1.0},
    {k: kYushoku, p: [0.1, 0.85, 0.3], c: '#ffd9a0', pow: 2, d: 1.2},
    {k: kDenkyoku, p: [-0.35, 0.85, 0.75], c: '#9cc4ff', pow: 2, d: 1.0},
    {k: k62, p: [-0.35, 0.85, 0.75], c: '#9cc4ff', pow: 2, d: 1.0},
    {k: k238, p: [-0.35, 0.85, 0.75], c: '#ffb070', pow: 2, d: 1.0},
    {k: k2026, p: [1.3, 1.6, -2.0], c: '#fff1c4', pow: 4, d: 2.5},
    {k: k56, p: [-0.35, 0.85, 0.75], c: '#9cc4ff', pow: 2, d: 1.0},
    {k: k99, p: [-0.35, 0.85, 0.75], c: '#9cc4ff', pow: 2, d: 1.0},
  ];
  // 人の表情・動き
  const dadFace = t < L(4).start ? 'sad' : t < kBun ? 'focus' : t < k238 ? 'talk' : t < L(7).start ? 'thinking' : t < L(8).start ? 'smile' : t < kModoru ? 'thinking' : t < kHonnin ? 'happy' : 'laugh';
  const dadPose = t > k4go && t < k4go + 1.6 ? 'headShake' : t > kMail - 0.2 && t < kKazoku ? 'typing' : 'none';
  const girlFace = t < L(3).start ? 'smile' : t < L(4).start ? 'worried' : t < kBun ? 'focus' : t < k238 ? 'surprised' : t < L(7).start ? 'smile' : t < kModoru ? (t > kKazoku ? 'talk' : 'smile') : 'laugh';
  const girlPose = t > kKazoku && t < L(8).start ? 'nodYes' : t > kModoru + 0.4 ? 'clap' : 'none';
  const dadLook: number[] = shot === 'profile' || shot === 'tablet' || shot === 'close' ? [0.35, -0.25] : [0, 0];

  // 2Dの板（左上）の出入り
  const inOut = (a: number, b: number) => eo(ip(t, [a, a + 0.4], [0, 1])) * (1 - ip(t, [b - 0.35, b], [0, 1]));
  const famO = eo(ip(t, [kTosh, kTosh + 0.5], [0, 1])) * (1 - ip(t, [L(10).start + L(10).dur - 0.5, L(10).start + L(10).dur + 0.3], [0, 1]));
  const bar = (k: number) => eo(ip(t, [k, k + 0.9], [0, 1]));
  // 世界の中の紙のカード：差し出す（tIn）→ 次の行の前にコルク板へ貼る
  const stOf = (ks: number[]) => ks.filter((x) => t >= x).length;
  const cards = [
    {id: 0, tIn: L(4).start + 0.3, tFly: L(5).start - 1.0, st: stOf([kDenkyoku, kKokoro, kKuchi])},
    {id: 1, tIn: k62 - 0.05, tFly: L(6).start - 1.0, st: stOf([k62 + 0.3, k3bai])},
    {id: 2, tIn: k238 - 0.05, tFly: L(7).start - 1.0, st: stOf([k4go])},
    {id: 3, tIn: k2026 - 0.05, tFly: L(8).start - 1.0, st: stOf([kHobo, kMail])},
    {id: 4, tIn: k56 - 0.05, tFly: L(9).start - 1.0, st: stOf([k99])},
    {id: 5, tIn: L(9).start + 0.2, tFly: L(10).start - 1.0, st: stOf([kHitori, kShujutsu, kNihon])},
  ];

  return (
    <AbsoluteFill style={{background: bg}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 45, near: 0.03, far: 100, position: [0, 2, 4]}}>
        <Cam pos={pos} look={look} fov={S.fov} />
        <color attach="background" args={[bg]} />
        <hemisphereLight args={[hemiSky, '#5a4030', hemiI]} />
        <directionalLight position={[1.35 + 1.2, 2.6, -6]} intensity={sunI} color={sunC} />
        <ambientLight intensity={0.28} />
        {/* 部屋の暖かい返し（顔が青白く浮かないように） */}
        <pointLight position={[0.2, 1.9, 1.8]} intensity={1.0 + 1.2 * cl(ph)} distance={5.5} decay={1.3} color="#ffb48a" />
        {lamp > 0.01 && <pointLight position={[0, 2.15, 0.25]} intensity={4.2 * lamp} distance={5.5} decay={1.4} color="#ffc878" />}
        {tabLight > 0.01 && <pointLight position={[-0.2, 0.78, 0.7]} intensity={tabLight} distance={1.5} color="#9cc4ff" />}
        {faceLit > 0.01 && <pointLight position={[-0.4, 1.5, 0.6]} intensity={2.2 * faceLit + 6 * honPulse} distance={2.2} color="#ffe2b8" />}
        {cueLights.map((c, i) => {
          const e = eo(ip(t, [c.k, c.k + 0.25], [0, 1])) * (1 - ip(t, [c.k + 0.7, c.k + 1.9], [0, 1]));
          return e > 0.001 ? <pointLight key={'cl' + i} position={c.p} intensity={1.7 * c.pow * e} distance={c.d} color={c.c} /> : null;
        })}
        <Room ph={ph} lamp={lamp} hour={hour} season={season} month={month} />
        <Table tab={tab} screen={screen} />
        <Chair at={[-1.02, 0, 0.25]} rotY={Math.PI / 2} w={1.2} />
        <Chair at={[1.02, 0, 0.25]} rotY={-Math.PI / 2} w={1.2} />
        <Cork z={WIN.z} />
        {cards.map((c) =>
          t >= c.tIn ? (
            <Card key={c.id} id={c.id} st={c.st} k={ip(t, [c.tFly, c.tFly + 0.8], [0, 1])} o={eo(ip(t, [c.tIn, c.tIn + 0.3], [0, 1]))} camPos={pos} camLook={look} slot={SLOTS[c.id]} wallZ={WIN.z} aspect={width / height} fov={S.fov} />
          ) : null,
        )}
        {/* 手前の層（前景）：鉢植えと上着かけ */}
        <Plant at={[-1.05, 0, 2.7]} s={1.6} seed={11} />
        <Plant at={[2.2, 0, 2.6]} s={1.7} seed={12} />
        {/* 父と娘（架空の家族） */}
        <Person2 at={[-0.95, 0, 0.25]} rotY={Math.PI / 2} s={PS} sit={0.505} pose={dadPose as any} outfit="cardigan" top="#5f7d9a" hairStyle="dad" hair="#6a4e3c" skin="#e2b48e" glasses face={dadFace as any} look={dadLook} t={t} />
        <Person2 at={[0.93, 0, 0.25]} rotY={-Math.PI / 2} s={1.75} sit={0.505} kid pose={girlPose as any} outfit="tee" top="#e88a6a" hairStyle="girl" hair="#7a5236" face={girlFace as any} t={t} />
        {/* アカツキ（タブレットの上の小さな光） */}
        {akaOn > 0.01 && (
          <group position={[-0.3, 0.98, 1.02]} userData={{float: true}}>
            <AiNet2 f={f} s={akaS} col="#2f6dff" power={0.7 * akaPow} />
          </group>
        )}
        {/* 宙の文（タブレットから立ち上がる） */}
        {sentTx && bubble && (
          <mesh position={bubAt} scale={(portrait ? 0.62 : bubEnd ? 1.25 : 0.8) * (bubEnd ? 1 + 0.25 * pop(kModoru) : 1)} rotation={[0, Math.atan2(pos[0] - bubAt[0], pos[2] - bubAt[2]), 0]} userData={{lintSkip: true}}>
            <planeGeometry args={[1.5, 0.4875]} />
            <meshBasicMaterial map={bubbleTex(E.sent, bubL3)} transparent opacity={sentO} toneMapped={false} depthWrite={false} />
          </mesh>
        )}
        {sentTx && !bubble && (
          <mesh position={sentAt} scale={sentPop * (portrait ? 0.6 : 1)} rotation={[0, Math.atan2(pos[0] - sentAt[0], pos[2] - sentAt[2]), 0]} userData={{lintSkip: true}}>
            <planeGeometry args={[1.9, 0.24]} />
            <meshBasicMaterial map={sentTx} transparent opacity={sentO} toneMapped={false} depthWrite={false} />
          </mesh>
        )}
        {mouthK > 0 && mouthK < 1 &&
          [0, 0.25, 0.5].map((d, i) => {
            const k2 = cl((mouthK - d) / 0.5);
            return k2 > 0 && k2 < 1 ? (
              <mesh key={'mr' + i} position={[-0.86, 1.2, 0.25]} rotation={[0, Math.PI / 2, 0]} userData={{lintSkip: true}}>
                <ringGeometry args={[0.04 + 0.45 * k2, 0.07 + 0.45 * k2, 48]} />
                <meshBasicMaterial color="#6fa8ff" transparent opacity={0.9 * (1 - k2)} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} />
              </mesh>
            ) : null;
          })}
        {t > kMail && t < kMail + 2.2 && (
          <mesh position={[-0.3 + 0.5 * ip(t, [kMail, kMail + 2.2], [0, 1]), 1.0 + 0.6 * eo(ip(t, [kMail, kMail + 2.2], [0, 1])), 0.6]} rotation={[0, Math.atan2(pos[0] + 0.1, pos[2] - 0.6), 0]} userData={{lintSkip: true}}>
            <planeGeometry args={[0.2, 0.14]} />
            <meshBasicMaterial map={envTex()} transparent opacity={1 - ip(t, [kMail + 1.6, kMail + 2.2], [0, 1])} toneMapped={false} depthWrite={false} />
          </mesh>
        )}
        {/* 音のかけら */}
        {partO > 0.01 &&
          Array.from({length: 14}, (_, i) => {
            const ph2 = ((t - kKakera) * 0.45 + i / 14) % 1;
            return (
              <mesh key={'p' + i} position={[-0.35 + 0.35 * ph2 + 0.04 * Math.sin(i * 2.1), TOP + 0.3 + 0.7 * ph2, 0.6 - 0.25 * ph2 + 0.05 * Math.cos(i)]} userData={{lintSkip: true}}>
                <sphereGeometry args={[0.013, 8, 6]} />
                <meshBasicMaterial color="#cfe4ff" transparent opacity={partO * (1 - ph2)} toneMapped={false} />
              </mesh>
            );
          })}
        {lint ? <SceneLint s={f} tag={'3D ' + shot} /> : null}
      </ThreeCanvas>

      {sceneOnly ? null : (<>
      {/* 右上：架空の家族の札 */}
      {famO > 0.01 && (
        <div style={{position: 'absolute', right: 44, top: 40, opacity: famO, background: 'rgba(40,34,30,0.72)', color: '#fff', borderRadius: 16, padding: '10px 22px', fontFamily: ZSANS, fontWeight: 800, fontSize: 28}}>たとえの家族（架空）</div>
      )}
      {/* 字幕：句ごとに1行で出す（声の文字の時刻で切り替え、帯の上に） */}
      {(() => {
        const cur = subAt(t);
        if (!cur) return null;
        const a = eo(ip(t, [cur.s, cur.s + 0.14], [0, 1])) * (1 - ip(t, [cur.e - 0.1, cur.e], [0, 1]));
        return (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 62, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 10}px)`}}>
            <span style={{display: 'inline-block', fontFamily: ZSANS, fontWeight: 900, fontSize: 56, color: '#fff', background: 'rgba(24,20,26,0.58)', borderRadius: 18, padding: '8px 30px 12px', WebkitTextStroke: '5px #18141a', paintOrder: 'stroke fill', lineHeight: 1.3, whiteSpace: 'nowrap', letterSpacing: 1}}>
              {cur.parts.map((pp, k) => (
                <span key={k} style={{color: pp.hi ? '#ffb85c' : '#fff'}}>{pp.x}</span>
              ))}
            </span>
          </div>
        );
      })()}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`voice/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="voice/bgm.m4a" gain={0.8} />
      </>)}
    </AbsoluteFill>
  );
};
