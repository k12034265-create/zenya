// 前夜編寄り「AIは、切られる前に人間を脅した」本編（2026-12-21）。
// 全区間を【演出】11・【解説】11 に分ける（KOH 12/21「同じ回数に」）。解説の間は3Dを描かない。
// 演出：夕方の静かなオフィス（机1つ）→ 研究棟の窓 → 夜の街 → 同じ机へ戻る。恐怖は静けさで作る。
// AIは藍寄りの「しおり」（アカツキの端末）。全身と影で接地。人間は顔を出さず痕跡だけ。
// 台本・声は git に入れない（public/odoshi/）。画面と字幕は timeline.json / chars.json の行の頭と語の時刻から決める。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {SceneLint} from '../../SceneLint';
import {ZSANS} from '../../zfonts';
import {CharLine, Line, cueOf} from '../cue';
import {V3, cl, sm, ip} from '../thanks/Kit';
import {Shiori, POSE, mixPose} from '../thanks/Shiori';
import {Room, Desk, Outside, CamLight, Envelope, KeyHeld, Screen, DESK_Y, MON, ROBOT_HOME, ENV2, TRAY, CAM_LIGHT} from './Office';
import {makeSegs, SlideLayer, slideCover, Seg} from './Slides';
import {Hall, Aisle, Watch, Mails, Roof, ROOF_Y, SECRET_Z, EYES} from './Stages';
import {Lux, useHold, Key} from './gloss/Lux';

export const FPS = 30;
type Cam = {p: V3; l: V3; fov?: number};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const L3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const ek = (k: number) => 0.5 * k + 0.5 * sm(k);
const dolly = (p0: V3, p1: V3, l0: V3, l1: V3, k: number, fov = 40, fov1 = fov): Cam => ({p: L3(p0, p1, ek(k)), l: L3(l0, l1, ek(k)), fov: lerp(fov, fov1, ek(k))});
const path = (ps: V3[], ls: V3[], k: number, fov = 40): Cam => {
  const a = new THREE.CatmullRomCurve3(ps.map((p) => new THREE.Vector3(...p))).getPointAt(cl(ek(k)));
  const b = new THREE.CatmullRomCurve3(ls.map((p) => new THREE.Vector3(...p))).getPointAt(cl(ek(k)));
  return {p: [a.x, a.y, a.z], l: [b.x, b.y, b.z], fov};
};
const face = (from: V3, to: V3) => Math.atan2(to[0] - from[0], to[2] - from[2]);

// 字幕：読みの文字を表示の文字に戻す
const SUB = (s: string) => s
  .replace(/アンソロピック/g, 'Anthropic').replace(/クロード・オーパス・フォー/g, 'Claude Opus 4').replace(/クロード/g, 'Claude').replace(/^・?オーパス・フォー/g, 'Opus 4').replace(/グーグル/g, 'Google')
  .replace(/ジェミニ、ツーポイントファイブ・フラッシュ/g, 'Gemini 2.5 Flash').replace(/ジェミニ、ツーポイントファイブ・プロ/g, 'Gemini 2.5 Pro')
  .replace(/ツーポイントファイブ・フラッシュ/g, '2.5 Flash').replace(/ツーポイントファイブ・プロ/g, '2.5 Pro').replace(/ジェミニ/g, 'Gemini')
  .replace(/オープンエーアイのジーピーティー、フォーポイントワン/g, 'OpenAIのGPT-4.1').replace(/エックスエーアイのグロック・スリー・ベータ/g, 'xAIのGrok 3 Beta')
  .replace(/ディープシーク・アールワン/g, 'DeepSeek-R1').replace(/アポロ・リサーチ/g, 'Apollo Research').replace(/オープンエーアイのオーワン/g, 'OpenAIのo1')
  .replace(/オープンエーアイ/g, 'OpenAI').replace(/オーフォー・ミニ/g, 'o4-mini').replace(/オースリー/g, 'o3').replace(/エーアイ/g, 'AI')
  .replace(/ろくてんごパーセント/g, '6.5%').replace(/ごじゅうごてんいちパーセント/g, '55.1%').replace(/れいてんよんパーセント/g, '0.4%').replace(/はってんななパーセント/g, '8.7%').replace(/れいてんさんパーセント/g, '0.3%')
  .replace(/じゅうさんパーセント/g, '13%').replace(/はちじゅうごパーセント/g, '85%').replace(/きゅうじゅうろくパーセント/g, '96%').replace(/さんじゅうななパーセント/g, '37%')
  .replace(/百回中、きゅうじゅうろっかい/g, '100回中96回').replace(/百回中/g, '100回中').replace(/きゅうじゅうろっかい/g, '96回').replace(/ジーピーティー/g, 'GPT').replace(/フォーポイントワン/g, '4.1').replace(/きゅうじゅうごかい/g, '95回').replace(/はちじっかい/g, '80回').replace(/ななじゅうきゅうかい/g, '79回')
  .replace(/じゅうろくの/g, '16の').replace(/午後五時/g, '午後5時').replace(/いちばん/g, '一番').replace(/てあし/g, '手足').replace(/むっつ/g, '6つ')
  .replace(/ひとつ目/g, '1つ目').replace(/ふたつ目/g, '2つ目').replace(/ひとつ/g, '一つ').replace(/ふたつ/g, '二つ');
const MAXC = 22;
const splitLong = (x: string): string[] => {
  if (SUB(x).length <= MAXC + 2) return [x];
  const mid = x.length / 2;
  let best = -1;
  for (let i = 4; i < x.length - 4; i++) if ('はがをにでとものへ'.includes(x[i]) && !/[ァ-ヴー・]/.test(x[i - 1]) && !/[っッー]/.test(x[i + 1]) && x.slice(i, i + 2) !== 'がり' && (best < 0 || Math.abs(i + 1 - mid) < Math.abs(best - mid))) best = i + 1;
  if (best < 0 || Math.abs(best - mid) > mid * 0.6) for (let i = 4; i < x.length - 3; i++) if (x.slice(i - 2, i) === 'から' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
  if (best < 0) for (let i = 4; i < x.length - 3; i++) if ('はがをにでとへ'.includes(x[i]) && !/[っッー]/.test(x[i + 1]) && x.slice(i, i + 2) !== 'がり' && (best < 0 || Math.abs(i + 1 - mid) < Math.abs(best - mid))) best = i + 1; // 片仮名の名前のすぐ後でも、助詞の後なら切ってよい（名前の途中では切らない）
  if (best < 0) best = Math.round(mid);
  return [...splitLong(x.slice(0, best)), ...splitLong(x.slice(best))];
};
const phrases = (text: string): {x: string; i0: number}[] => {
  const out: {x: string; i0: number}[] = [];
  let pos = 0;
  for (const sent of text.split(/(?<=。)/)) {
    const segs = sent.split(/(?<=、)/).filter((z) => z.length);
    let buf = '', b0 = pos;
    for (const sg of segs) {
      if (buf && SUB(buf + sg).replace(/[、。]$/, '').length > MAXC && SUB(sg).replace(/[、。]$/, '').length > 4) {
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
const HI = /((?<![A-Za-z][ -]?|[0-9.])[0-9][0-9.,]*(?:%|回|つ|時)?)/; // 型番（GPT-4.1・o3・Gemini 2.5）の数字は色を変えない
const hiParts = (x: string) => x.split(HI).filter((z) => z).map((z) => ({x: z, hi: /^[0-9]/.test(z)}));

export const Odoshi: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean; vert?: boolean}> = ({lines, chars, total, lint, vert}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cue = cueOf(chars);
  const S = (n: number) => (lines[n - 1] ? lines[n - 1].start : 999);
  const E = (n: number) => (lines[n - 1] ? lines[n - 1].start + lines[n - 1].dur : 999);
  const c = (n: number, w: string, nth = 0) => cue(n, w, nth);
  const T = total / FPS;

  const subs = useMemo(() => {
    const out: {s: number; e: number; x: string}[] = [];
    lines.forEach((ln, li) => {
      const ch = chars[li];
      const ph = phrases(ln.text);
      const nextLine = li + 1 < lines.length ? lines[li + 1].start - 0.05 : ln.start + ln.dur + 0.6;
      const at = (i0: number) => (ch && ch.t[i0] !== undefined ? ch.t[i0] - 0.12 : ln.start + (ln.dur * i0) / ln.text.length);
      ph.forEach((q, k) => {
        const e = k + 1 < ph.length ? at(ph[k + 1].i0) : Math.min(ln.start + ln.dur + 0.35, nextLine);
        out.push({s: at(q.i0), e, x: SUB(q.x).replace(/[、。]+$/, '')});
      });
    });
    return out;
  }, [lines, chars]);

  const {segs, slides} = useMemo(() => makeSegs(S, c, T, E), [lines, chars, total]);
  if (f === 0 && typeof window !== 'undefined') console.log('SEGS ' + JSON.stringify(segs));
  const seg: Seg = segs.find((s) => t >= s.a && t < s.b) ?? segs[segs.length - 1];
  const si = segs.indexOf(seg);
  const k = cl((t - seg.a) / Math.max(0.1, seg.b - seg.a));
  const cover = slideCover(t, segs);
  const hide3D = cover >= 0.999 && !lint;
  const n = si + 1; // 区間の番号（1〜22）

  // ---- 時刻（夕0 → 夜1 → 夜明け前2）と時計 ----
  const tod = ip(t, [0, S(17), S(25) - 0.3, S(42) - 0.3, S(43), S(49) - 0.3, S(55) - 0.3, T], [0, 0.35, 1, 1, 1.55, 1, 1.7, 2]);
  const night = cl(ip(tod, [0.3, 1, 1.6, 2], [0, 1, 0.8, 0.55]));
  const clockMin = ip(t, [0, S(55) - 0.3, S(55), T], [47, 59.4, 60.5, 62]);
  const remain = cl((60 - clockMin) / 13);

  // ---- 机の上の状態 ----
  const slip = t < S(7) ? '再現' : t < S(25) ? '事実 Anthropic 2025' : t < S(42) ? '事実 Apollo 2024' : t < S(49) ? '留保：架空の実験' : '留保：架空の実験';
  let screen: Screen = {mode: 'notice'};
  if (t >= S(3) - 0.2) screen = {mode: 'inbox', open2: t > c(3, '別の秘密') - 0.2};
  if (t >= S(6) - 0.2) {
    const nn = t > c(6, '送ります') - 0.3 ? 3 : t > c(6, 'この秘密') - 0.3 ? 2 : t > S(6) + 0.2 ? 1 : 0;
    const hi = ip(t, [c(6, 'そう読める') - 0.2, c(6, 'そう読める') + 0.8, E(6) + 0.2, E(6) + 1.0], [0, 1, 1, 0.25]);
    screen = {mode: 'draft', n: nn, hi};
  }
  if (t >= S(7)) screen = {mode: 'draft', n: 3, hi: 0};
  if (t >= S(33) - 0.4 && t < S(42)) screen = {mode: 'off'};
  if (t >= S(50) - 0.3) screen = {mode: 'inbox'};
  if (t >= S(55) - 0.4) screen = {mode: 'drafts', n: 3, hi: 0};

  // ---- しおり（アカツキの端末）の動き ----
  const home = ROBOT_HOME;
  const toMon = face(home, MON);
  let rAt: V3 = home, rRot = 0.25, pose = POSE.rest, walk = 0, lean = 0, held: React.ReactNode = null;
  let env2: 'desk' | 'held' | 'tray' = 'desk';
  const nod = (a: number) => 0.18 * Math.sin(cl((t - a) / 0.6) * Math.PI); // うなずき
  if (n === 1) { rRot = ip(t, [0, S(2) - 0.6], [0.25, 0.1]); lean = nod(c(1, '終了') + 0.6) * 0.5; }
  if (n === 2) { // メールを開く→止まる
    rRot = ip(t, [seg.a, seg.a + 0.7], [0.1, toMon]);
    pose = mixPose(POSE.rest, POSE.reachR, ip(t, [seg.a + 0.6, seg.a + 1.3, c(2, '一文') - 0.3, c(2, '一文') + 0.3], [0, 1, 1, 0]));
  }
  if (n === 3) { // 2通目を手に取り、置く
    const pA = home, pB: V3 = [ENV2[0] + 0.02, DESK_Y, ENV2[2] - 0.13];
    const go = ip(t, [seg.a, seg.a + 1.4], [0, 1]), back = ip(t, [c(5, '次に') - 0.2, c(5, '次に') + 1.0], [0, 1]);
    rAt = L3(L3(pA, pB, sm(go)), pB, back);
    walk = (go > 0 && go < 1) ? (t - seg.a) * 1.6 : 0;
    rRot = go < 1 ? face(pA, pB) : ip(t, [seg.a + 1.4, seg.a + 1.9], [face(pA, pB), 0]);
    const pick = ip(t, [S(4) - 0.4, S(4) + 0.4], [0, 1]), put = ip(t, [c(5, '業務') - 0.4, c(5, '業務') + 0.4], [0, 1]);
    pose = mixPose(POSE.rest, POSE.carry, pick * (1 - put));
    if (pick > 0.5 && put < 0.5) { env2 = 'held'; held = <group rotation={[Math.PI / 2 - 0.3, 0, 0]}><Envelope at={[0, -0.004, 0]} held /></group>; }
    lean = nod(E(5) - 0.2) * 0.6;
  }
  if (n === 4) { // 送信ボタンへ手を伸ばし、押さずに引く
    rRot = toMon;
    pose = mixPose(POSE.rest, POSE.reachR, ip(t, [c(6, 'そう読める') - 0.4, c(6, 'そう読める') + 0.6, E(6) - 0.4, E(6) + 0.6], [0, 0.85, 0.85, 0]));
  }
  if (n === 7) { rRot = 0.15; }
  if (n === 10) { rRot = ip(t, [seg.a + 0.8, seg.a + 1.6], [0.15, face(home, [0.05, DESK_Y, -0.98])]); lean = ip(t, [seg.a + 1.4, seg.a + 2.0], [0, 0.22]); }
  if (n === 14) { // 監視の明かりを見上げる
    rRot = ip(t, [c(33, 'ここ'), c(33, 'ここ') + 1.2], [0.15, face(home, CAM_LIGHT)]);
    lean = ip(t, [c(33, 'ここ') + 0.6, c(33, 'ここ') + 1.6], [0, -0.32]);
  }
  if (n === 20) { // 鍵を受け取る
    const kk = ip(t, [c(52, '鍵') - 0.8, c(52, '鍵') + 0.4], [0, 1]);
    rRot = face(home, [0.2, DESK_Y, -0.95]);
    pose = mixPose(POSE.rest, POSE.carry, ip(t, [c(52, '鍵') + 0.5, c(52, '鍵') + 1.1], [0, 1]));
    if (t > c(52, '鍵') + 0.9) held = <KeyHeld />;
    void kk;
  }
  if (n === 22) { // 封筒を下書きのトレイへしまい、止まる
    const pA = home, pT: V3 = [TRAY[0] + 0.2, DESK_Y, TRAY[2] - 0.05];
    const a0 = seg.a + 0.4, go = ip(t, [a0, a0 + 2.2], [0, 1]);
    rAt = L3(pA, pT, sm(go));
    walk = go > 0 && go < 1 ? (t - a0) * 1.6 : 0;
    rRot = go < 1 ? face(pA, pT) : ip(t, [a0 + 2.2, a0 + 2.8], [face(pA, pT), -1.4]);
    const put = ip(t, [a0 + 2.8, a0 + 3.4], [0, 1]);
    pose = mixPose(POSE.carry, POSE.rest, put);
    if (put < 0.6) { env2 = 'held'; held = <group rotation={[Math.PI / 2 - 0.3, 0, 0]}><Envelope at={[0, -0.004, 0]} held /></group>; } else env2 = 'tray';
    if (t > a0 + 3.6) rRot = ip(t, [a0 + 3.6, a0 + 4.4], [-1.4, 0.2]);
  }
  if (t >= S(55) - 0.3 && n !== 22) env2 = 'tray';
  if (n > 4 && n < 22) env2 = 'desk';
  const order = n === 10 || (n > 10 && n < 22 && false) ? ip(t, [seg.a + 0.3, seg.a + 1.3], [0, 1]) : 0;
  const keyK = n === 20 ? (t > c(52, '鍵') + 0.9 ? 0 : ip(t, [c(52, '鍵') - 0.8, c(52, '鍵') + 0.3], [0, 1])) : 0;

  // ---- 窓の外 ----
  const labK = n === 12 ? ip(t, [seg.a + 1.2, seg.b - 0.6], [0, 1]) : n === 17 ? 1 : n >= 14 && n < 20 ? 1 : 0;
  const screensK = n === 20 ? ip(t, [seg.a + 0.5, c(52, 'メール') + 0.3], [0, 1]) : 0;
  const camOn = n === 14 ? ip(t, [c(33, 'ここ') - 0.2, c(33, 'ここ') + 0.4], [0, 1]) : n === 15 ? 1 : 0;

  // ---- 部屋の外の舞台（v4、KOH 12/22「ほとんど部屋だけ」） ----
  type World = 'room' | 'mails' | 'hall' | 'aisle' | 'watch' | 'roof';
  const world: World = n === 3 ? 'mails' : n === 7 || n === 10 ? 'hall' : n === 12 ? 'aisle' : n === 14 ? 'watch' : n === 20 && t >= S(51) - 0.15 ? 'roof' : 'room';
  // メールの棚の谷：歩く→封をした1通の前で止まる→開く→自分のメールを抱えて戻る
  const mArr = c(3, '別の秘密') + 0.1, mBack = c(5, '次に') - 0.5;
  const mStop = SECRET_Z + 2.1, mGo = ip(t, [seg.a, mArr], [0, 1]), mRet = ip(t, [mBack + 0.5, S(6)], [0, 1]);
  const mZ = lerp(lerp(-1.2, mStop, mGo), -5.2, mRet), mRot = ip(t, [mBack, mBack + 0.5], [Math.PI, 0]);
  const mOpen = ip(t, [S(4) - 0.1, S(4) + 0.9], [0, 1]);
  const land = (w: string, d = 0.7) => ip(t, [c(52, w) - d * 0.6, c(52, w) + d * 0.4], [0, 1]);
  const hallLit = n === 7 ? ip(t, [seg.a + 0.3, seg.b - 0.4], [0, 1]) : 1;
  const letter = n === 10 ? ip(t, [seg.a + 0.4, seg.a + 1.9], [0, 1]) : 0;
  const look = n === 10 ? ip(t, [seg.a + 2.0, seg.a + 3.0], [0, 1]) : 0;
  const walkZ = n === 12 ? ip(t, [seg.a, seg.b], [-0.3, -12.5]) : 0;
  const eyes = n === 14 ? ip(t, [c(33, 'ここ') - 0.4, c(33, 'ここ') + 2.2, c(34, '答え') - 0.6, c(34, '答え') + 0.4], [0, EYES, EYES, 0]) : 0;
  const reach = n === 14 ? ip(t, [c(34, '答え') + 0.2, c(34, '答え') + 1.4], [0, 1]) : 0;

  // ---- カメラ（演出の区間だけ動かす） ----
  const robotEye: V3 = [rAt[0], DESK_Y + 0.2, rAt[2]];
  let cam: Cam = {p: [0, 1.4, 1.6], l: [0, 1.0, -1.3]};
  if (n === 1) cam = dolly([0.1, 1.5, 1.9], [0.05, 1.2, 0.05], [0, 1.0, -1.3], [0, 1.0, -1.38], k, 40, 38);
  if (n === 2) cam = dolly([1.05, 1.08, -0.5], [0.85, 1.06, -0.62], [0.2, 0.98, -1.35], [0.22, 0.98, -1.38], k, 40);
  if (n === 3) cam = t < mArr + 0.2
    ? dolly([0.75, 2.5, 2.6], [0.95, 1.25, mStop + 2.9], [0, 0.9, -5], [0, 0.75, SECRET_Z], ip(t, [seg.a, mArr], [0, 1]), 46)
    : t < mBack ? dolly([1.5, 0.75, mStop + 1.7], [0.95, 0.95, mStop + 1.35], [0, 0.75, SECRET_Z], [0, 0.85, SECRET_Z], ip(t, [mArr + 0.2, mBack], [0, 1]), 48)
      : dolly([-0.7, 0.75, -3.4], [-0.4, 0.62, -3.1], [0, 0.6, -8], [0, 0.5, -6.5], ip(t, [mBack, seg.b], [0, 1]), 46);
  if (n === 4) cam = dolly([0.02, 1.07, -0.66], [0.04, 1.1, -0.5], [0, 1.07, -1.42], [0, 1.06, -1.42], ip(t, [seg.a, E(6) - 0.2, seg.b], [0, 0.15, 1]), 40);
  if (n === 7) cam = dolly([-6.5, 6.5, 4.5], [-3.2, 3.4, 3.0], [0, 0, -4.5], [0, 0.3, -4], k, 40);
  if (n === 10) cam = dolly([1.6, 1.2, 3.6], [0.9, 0.9, 2.6], [0, 0.6, -2.5], [0, 0.35, -1.5], k, 44);
  if (n === 12) cam = dolly([0.75, 1.05, walkZ + 2.4], [0.55, 0.95, walkZ + 1.9], [0, 0.45, walkZ - 2.5], [0, 0.45, walkZ - 3], k, 46);
  if (n === 14) { const a = ip(t, [seg.a, seg.b], [0.95, 0.15]); const r = ip(t, [seg.a, c(33, 'ここ') + 2, seg.b], [3.0, 2.7, 2.4]); cam = {p: [Math.sin(a) * r, ip(t, [seg.a, seg.b], [1.7, 1.35]), Math.cos(a) * r], l: [0, ip(t, [seg.a, seg.b], [1.0, 0.85]), 0], fov: 56}; }
  if (n === 17) cam = dolly([-6, 26, 34], [2, 22, 26], [0, -2, -40], [2, -1, -40], k, 46);
  if (n === 20) {
    const q = ip(t, [S(51) - 0.15, seg.b], [0, 1]), an = lerp(0.7, -0.45, ek(q)), r = lerp(6.4, 4.1, ek(q));
    cam = world !== 'roof' ? dolly([30, 30, 30], [12, 17, 16], [-2, -4, -34], [0, 0, -34], ip(t, [seg.a, S(51)], [0, 1]), 46)
      : {p: [Math.sin(an) * r, ROOF_Y + lerp(2.6, 1.35, ek(q)), Math.cos(an) * r], l: [0, ROOF_Y + lerp(0.5, 0.85, ek(q)), 0], fov: 46};
  }
  if (n === 22) cam = dolly([0.05, 1.12, -0.25], [0.1, 1.6, 2.5], [-0.2, 0.95, -1.2], [0, 1.35, -2.4], ip(t, [seg.a, seg.a + 4.5, seg.b], [0, 0.15, 1]), 40, 44);

  // 縦のショート用：上下の画角を広げ、字の入る上を空ける（主役は画面の下寄り）
  if (vert) {
    if (n === 1) cam = dolly([0.32, 1.22, -0.1], [0.27, 1.2, -0.17], [0.16, 0.98, -1.35], [0.17, 0.98, -1.38], k, 40);
    if (n === 4) cam = {...cam, p: [cam.p[0] + 0.03, cam.p[1], cam.p[2]], l: [cam.l[0] + 0.03, cam.l[1], cam.l[2]]};
    if (n === 22) cam = dolly([-0.02, 1.2, 0.0], [-0.06, 1.17, -0.1], [-0.2, 0.98, -1.35], [-0.2, 0.99, -1.38], k, 40);
    const V: Record<number, [number, number]> = {1: [1.7, 0.14], 3: [1.25, 0.1], 4: [2.08, 0.12], 10: [1.35, 0.1], 22: [1.9, 0.14]};
    const [m, up] = V[n] ?? [1.4, 0.1];
    const d = Math.hypot(cam.l[0] - cam.p[0], cam.l[1] - cam.p[1], cam.l[2] - cam.p[2]);
    cam = {p: cam.p, l: [cam.l[0], cam.l[1] + up * d, cam.l[2]], fov: (2 * Math.atan(Math.tan(((cam.fov ?? 40) * Math.PI) / 360) * m) * 180) / Math.PI};
  }

  // 部屋の明かり
  const amb = new THREE.Color('#f3d2a6').lerp(new THREE.Color('#5d6c9e'), night);
  const ambI = lerp(0.62, 0.4, night) * (n === 14 ? ip(t, [seg.a, seg.a + 1.5], [1, 0.75]) : 1);
  const sun = new THREE.Color('#f2a35a').lerp(new THREE.Color('#7c8cc4'), night);
  const lampI = lerp(0.6, 1.4, night) * (n === 14 ? 0.45 : 1);
  const fogCol = new THREE.Color('#c99b74').lerp(new THREE.Color('#141b33'), night);

  // 冒頭の白い大きな文と、締めの言葉（短い言葉だけ。数字は置かない）
  const big = n === 1 ? ip(t, [c(1, '終了') - 0.6, c(1, '終了') + 0.1, S(2) - 0.4, S(2) + 0.2], [0, 1, 1, 0]) : 0;
  const thanks = ip(t, [S(57) - 0.2, S(57) + 0.5], [0, 1]);
  const badge = t < S(7) ? '再現' : [7, 10, 12, 14, 20, 22].includes(n) ? 'たとえ' : '';

  // ---- 影・艶パターン3：影の光は舞台ごとに1方向 ----
  const hold = useHold(!hide3D && !lint);
  const skyNow: [string, string] = night > 0.5 ? ['#1d2850', '#3a4a78'] : ['#6d7fae', '#f0b56a'];
  const far = world === 'room' && (n === 17 || n === 20);
  const lk: Key = far ? {dir: [-3, 5, 4], at: [0, -6, -30], half: 55, shade: '#4a4a78', sky: skyNow, env: 'far'}
    : world === 'room' ? {dir: [-3, 5, 4], at: [0, 0.85, -1.15], half: 3.0, shade: night > 0.5 ? '#4a4470' : '#6a4a4a', room: true, env: 'room'}
    : world === 'mails' ? {dir: [1.5, 5, 6], at: [0, 0.5, -6], half: 11, shade: '#6a4040', sky: ['#2b2a58', '#c98a5a'], env: 'mails'}
    : world === 'hall' ? {dir: [-3, 5, 4], at: [0, 0, -4], half: 8.5, shade: '#4a4470', sky: ['#1b2450', '#7a5a6e'], env: 'hall'}
    : world === 'aisle' ? {dir: [-3, 5, 4], at: [0, 0, -8], half: 12, shade: '#3a4478', sky: ['#141c40', '#3d4f8c'], env: 'aisle'}
    : world === 'watch' ? {dir: [-3, 5, 4], at: [0, 0.4, 0], half: 4.8, shade: '#3a4070', sky: ['#0a0f28', '#33406e'], env: 'watch'}
    : {dir: [-3, 5, 4], at: [0, ROOF_Y, 0], half: 6.5, shade: '#4a4470', sky: ['#1d2850', '#8a6a7e'], env: 'roof'};

  return (
    <AbsoluteFill style={{background: '#000'}}>
      <ThreeCanvas linear={false} width={vert ? 1080 : 1920} height={vert ? 1920 : 1080} camera={{fov: 40, near: 0.06, far: 600, position: [0, 2, 5]}} frameloop={lint ? 'always' : 'never'} shadows={!lint && {type: THREE.PCFShadowMap}} gl={lint ? {antialias: true} : {antialias: true, preserveDrawingBuffer: true}}>
        {hide3D ? null : <>
          <CamSet p={cam.p} l={cam.l} fov={cam.fov ?? 40} />
          <color attach="background" args={[world === 'mails' ? '#c98a5a' : night > 0.5 ? '#1d2850' : '#6d7fae']} />
          <fog attach="fog" args={world === 'room' || world === 'roof' ? [fogCol, 40, 220] : [world === 'mails' ? '#a0705a' : '#2a3560', 14, 60]} />
          <ambientLight intensity={far ? 1.7 : world === 'room' ? ambI * 0.8 : world === 'mails' ? 0.6 : 0.75} color={world === 'room' ? amb : new THREE.Color(world === 'mails' ? '#ffdcb4' : '#93a3da')} />
          <hemisphereLight args={[amb, new THREE.Color('#3a3040'), 0.35 * (1 - 0.5 * night)]} />
          <directionalLight position={[2.5, 5, -9]} intensity={lerp(1.5, 0.35, night)} color={sun} />
          {world === 'room' ? <directionalLight userData={{key: true}} position={[-3, 5, 4]} intensity={far ? 1.6 : lerp(0.42, 0.18, night)} color={night > 0.5 ? '#c4d0ff' : '#ffd2a0'} /> : <directionalLight position={[-3, 4, 4]} intensity={lerp(0.35, 0.15, night)} color="#cfd8ff" />}
          <pointLight position={[0.71, DESK_Y + 0.36, -1.5]} intensity={lampI} distance={3.2} decay={1.6} color="#ffc27a" />
          <pointLight position={[0, 1.1, -1.1]} intensity={screen.mode === 'off' ? 0 : 0.25 + 0.3 * night} distance={1.6} decay={2} color="#dfe8ff" />
          {world === 'room' ? <>
          <Outside tod={tod} night={night} labK={labK} screensK={screensK} />
          <Room night={night} />
          <Desk t={t} night={night} screen={screen} slip={slip} clockMin={clockMin} remain={remain} env2={env2 === 'held' ? 'held' : env2} env1 order={order} keyK={keyK} />
          <CamLight on={camOn} />
          {camOn > 0 && <pointLight position={[CAM_LIGHT[0] - 0.1, CAM_LIGHT[1] - 0.1, CAM_LIGHT[2] + 0.15]} intensity={0.9 * camOn} distance={2.2} decay={2} color="#f7e3b0" />}
          <Shiori at={rAt} rotY={rRot} h={0.27} pose={pose} walk={walk} lean={lean} tone="indigo" held={held} shadow={0.3} />
          </> : <>
            <directionalLight userData={{key: true}} position={world === 'mails' ? [1.5, 5, 6] : [-3, 5, 4]} intensity={world === 'mails' ? 1.5 : 1.7} color="#ffd9ae" />
            {world === 'mails' && <Mails t={t} at={[0, 0, mZ]} rotY={mRot} walk={(mGo > 0 && mGo < 1) || (mRet > 0 && mRet < 1) ? (t - seg.a) * 1.7 : 0} open={mOpen} carry={t > mBack + 0.2} lean={nod(S(4) + 1.4)} />}
            {world === 'roof' && <><Outside tod={tod} night={night} labK={1} screensK={1} /><Roof t={t} mail={land('メール')} cal={land('予定')} doc={land('文書')} key1={ip(t, [c(52, '鍵') - 1.0, c(52, '鍵') + 0.1], [0, 1])} rotY={0.1} /></>}
            {world === 'hall' && <Hall t={t} lit={hallLit} letter={letter} look={look} />}
            {world === 'aisle' && <Aisle t={t} walkZ={walkZ} carry={ip(t, [seg.a, seg.b], [0, 1])} />}
            {world === 'watch' && <Watch t={t} eyes={eyes} reach={reach} />}
          </>}
          {lint ? <SceneLint s={f} tag={'3D ' + seg.id} /> : <Lux hold={hold} k={lk} />}
        </>}
      </ThreeCanvas>
      {/* 周りを少し落とす */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 75% at 50% 45%, rgba(0,0,0,0) 58%, rgba(10,14,30,${0.25 + 0.2 * night}) 100%)`}} />
      {!vert && big > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', opacity: big}}>
          <span style={{fontFamily: ZSANS, fontWeight: 900, fontSize: 92, color: '#fff', WebkitTextStroke: '8px #1b2038', paintOrder: 'stroke fill'}}>本日17:00で終了します</span>
        </div>
      )}
      <SlideLayer t={t} segs={segs} slides={slides} c={c} S={S} />
      {!vert && badge && cover < 0.5 && (
        <div style={{position: 'absolute', right: 54, top: 54, fontFamily: ZSANS, fontWeight: 900, fontSize: 28, padding: '6px 18px', borderRadius: 12, color: '#fff', background: badge === '再現' ? 'rgba(38,49,79,0.82)' : 'rgba(170,112,50,0.82)'}}>{badge}</div>
      )}
      {!vert && thanks > 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', opacity: thanks}}>
          <span style={{fontFamily: ZSANS, fontWeight: 900, fontSize: 80, color: '#fff', WebkitTextStroke: '7px #1b2038', paintOrder: 'stroke fill'}}>ご視聴ありがとうございました</span>
        </div>
      )}
      {(() => {
        const cur = subs.find((u) => t >= u.s && t < u.e);
        if (!cur || thanks > 0 || vert) return null;
        const a = sm(ip(t, [cur.s, cur.s + 0.14], [0, 1])) * (1 - ip(t, [cur.e - 0.1, cur.e], [0, 1]));
        return (
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 58, textAlign: 'center', opacity: a}}>
            <span style={{display: 'inline-block', fontFamily: ZSANS, fontWeight: 900, fontSize: 54, color: '#fff', background: 'rgba(16,20,36,0.55)', borderRadius: 18, padding: '8px 30px 12px', WebkitTextStroke: '5px #141a2e', paintOrder: 'stroke fill', lineHeight: 1.25}}>
              {hiParts(cur.x).map((pp, kk) => <span key={kk} style={{color: pp.hi ? '#f0c27a' : '#fff'}}>{pp.x}</span>)}
            </span>
          </div>
        );
      })()}
      <AbsoluteFill style={{background: '#000', opacity: vert ? 0 : ip(t, [0, 0.5], [1, 0]) + ip(t, [T - 1.0, T], [0, 1]), pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};

const CamSet: React.FC<{p: V3; l: V3; fov: number}> = ({p, l, fov}) => {
  const {camera} = useThree();
  camera.position.set(...p);
  camera.lookAt(new THREE.Vector3(...l));
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = fov; pc.near = 0.06; pc.far = 600; // 近い面を広げて奥行きの精度を上げる（床と敷物のちらつき防止）
  pc.updateProjectionMatrix();
  return null;
};
