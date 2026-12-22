// 「AIが天気を当てる」物語版の本編（2026-12-19）。岬の観測室と海岸の町、1つの世界で進む。
// 情報は世界の設備として見せる（台座の表示・時を刻む輪・町の拡声器）。GraphCast の白い1本と ECMWF の51本は同じ画面に同時に出さない。
// カメラは「語の0.8秒後〜次の語の0.5秒前」だけ動き、間に合わない所は語の瞬間に画角を切り替える。台本・声は git 外の public/wx2/。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {SceneLint} from '../../SceneLint';
import {BgmTrack} from '../../Bgm';
import {ZSANS} from '../../zfonts';
import {AiNet2} from '../../AiNet2';
import {Person2} from '../../Person2';
import {House} from '../../TownKit';
import {RBox} from '../../SoftKit';
import {CharLine, Line, cueOf} from '../cue';
import {Cam, GC, GR, FACE, ll, useImgTex, canvasTex, trackPts, TRACKS, rnd, V3} from '../wx/WX';
import {PS2, Room2, Outside, HouseSkin, globeCloudTex, typhoonTex, Sandbags, Boards, Arrow, Sign} from './Art';
import {bigTex, tangent} from './Stills';

export const FPS = 30;
const cl = (v: number) => THREE.MathUtils.clamp(v, 0, 1);
const ip = (t: number, a: number[], b: number[]) => interpolate(t, a, b, {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (x: number) => Easing.out(Easing.cubic)(cl(x));
const sm = (x: number) => Easing.inOut(Easing.cubic)(cl(x));
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const bump = (t: number, k: number, d = 0.5) => Math.sin(Math.PI * ip(t, [k, k + d], [0, 1]));
// 球の上の点（模型の回転 FACE と中心 GC を足した世界の座標）
export const onGlobe = (lat: number, lon: number, r = GR): V3 => {
  const p = new THREE.Vector3(...ll(lat, lon, r)).applyAxisAngle(new THREE.Vector3(0, 1, 0), FACE);
  return [p.x + GC[0], p.y + GC[1], p.z + GC[2]];
};
// 語の前後はカメラを止める：動いてよい窓（語の0.8秒後〜次の語の0.5秒前）だけ進む時計
const moveClock = (t: number, keys: number[], from: number, to: number) => {
  let done = 0, total = 0;
  const ks = [from, ...keys, to]; // 切り替えの直後0.8秒と次の切り替えの0.5秒前も止める
  for (let i = 0; i < ks.length - 1; i++) {
    const a = ks[i] + 0.8, b = ks[i + 1] - 0.5;
    if (b > a) {
      total += b - a;
      done += Math.max(0, Math.min(t, b) - a);
    }
  }
  return total > 0 ? done / total : 0;
};

export const TOWN_LL: [number, number] = [33.8, 139.3]; // 51本の多くが通る海岸の点（町の名前は出さない）
export const SPK: V3 = [44.2, -6, -36.6]; // 町の拡声器の柱

export const WXF: React.FC<{lines: Line[]; chars: CharLine[]; total: number; lint?: boolean}> = ({lines, chars, total, lint}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const t = f / FPS;
  const cue = cueOf(chars);
  // 1行目
  const kBorn = cue(1, '生まれた'), kObs = cue(1, '観測室'), kRes = cue(1, '研究者'), kKiga = cue(1, '気がかり');
  // 2行目
  const kRes2 = cue(2, '研究者'), kAI = cue(2, 'AIに'), kTano = cue(2, '頼みます'), kKono = cue(2, 'この台風'), k10 = cue(2, '10日先'), kDou = cue(2, 'どう動く');
  // 3行目
  const kGC = cue(3, 'グラフキャスト'), k6h = cue(3, '6時間'), k10d = cue(3, '10日分'), k1m = cue(3, '1分'), kTy = cue(3, '台風は'), kKita = cue(3, '北へ'), kRoad = cue(3, '一本の道');
  // 4行目
  const kDemo = cue(4, 'でも'), kIppon = cue(4, '一本では'), kEu = cue(4, 'ヨーロッパ'), k51 = cue(4, '51通り'), kHiro = cue(4, '広がる'), kFu = cue(4, '不確か'), kStr = cue(4, '強さ');
  // 5行目
  const k51b = cue(5, '51本'), kSame = cue(5, '同じ海岸'), kMachi = cue(5, '町'), kRes5 = cue(5, '研究者'), kSonae = cue(5, '早めの備え'), kYobi = cue(5, '呼びかけ');
  // 6行目
  const kMachi6 = cue(6, '町では'), kMado = cue(6, '窓を守り'), kHinan = cue(6, '避難の道'), kTashi = cue(6, '確かめる'), kAIw = cue(6, 'AIは'), kMirai = cue(6, '未来を描く'), kKime = cue(6, '決める'), kHito = cue(6, '人です');

  const earth = useImgTex('wx/earth.png');
  // 回した球の箱は大きく見積もられる（検査で模型の上のアカツキが沈んで見える）→ 形の側を回しておく
  const globeGeo = useMemo(() => new THREE.SphereGeometry(GR, 96, 64).rotateY(FACE), []);
  const clouds = globeCloudTex();
  const tubes = useMemo(() => Array.from({length: TRACKS}, (_, i) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackPts(i).map((p) => new THREE.Vector3(...p))), 60, 0.009, 6, false)), []);
  // 町の点の近くを通る進路（「51本の多く」）を選ぶ
  const nearTown = useMemo(() => {
    const tp = new THREE.Vector3(...ll(TOWN_LL[0], TOWN_LL[1], GR));
    return Array.from({length: TRACKS}, (_, i) => trackPts(i).some((p) => new THREE.Vector3(...p).distanceTo(tp) < 0.1));
  }, []);
  const oneCurve = useMemo(() => new THREE.CatmullRomCurve3(trackPts(0, 0).map((p) => new THREE.Vector3(...p))), []);
  const one = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(trackPts(0, 0).map((p) => new THREE.Vector3(...p))), 80, 0.013, 8, false), []);
  const fan = useMemo(() => {
    const L = trackPts(-1, -1.4), Rr = trackPts(-1, 1.4);
    const pos: number[] = [];
    for (let k = 0; k < L.length - 1; k++) {
      const a = L[k], b = Rr[k], c = L[k + 1], d = Rr[k + 1];
      pos.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return g;
  }, []);
  const sat = canvasTex('wxf-sat', 768, 432, (g) => {
    g.fillStyle = '#0d1b2e';
    g.fillRect(0, 0, 768, 432);
    const img = (typhoonTex() as THREE.CanvasTexture).image as HTMLCanvasElement;
    g.drawImage(img, 230, 80, 300, 300);
    g.fillStyle = '#9fe0ff';
    g.font = `800 34px ${ZSANS}`;
    g.fillText('衛星', 24, 48);
  });

  // ---- 場面（語の瞬間に切り替える） ----
  type Shot = 'sky' | 'win' | 'room' | 'ask' | 'gcW' | 'gcP' | 'gcT' | 'A' | 'B' | 'C' | 'town51' | 'call' | 'phone' | 'spk' | 'board' | 'street' | 'wide' | 'end';
  const shot: Shot =
    t < kObs ? 'sky' : t < kRes2 ? 'win' : t < kKono ? 'room' : t < kGC ? 'ask' : t < k1m ? 'gcW' : t < kTy ? 'gcP' : t < kDemo ? 'gcT' : t < k51 ? 'A' : t < kStr ? 'B' : t < k51b ? 'C' : t < kMachi ? 'town51' : t < kRes5 ? 'call' : t < kSonae ? 'phone' : t < kMachi6 ? 'spk' : t < kMado ? 'street' : t < kHinan ? 'board' : t < kAIw ? 'street' : t < kKime ? 'wide' : 'end';
  const outside = shot === 'sky' || shot === 'spk' || shot === 'board' || shot === 'street' || shot === 'wide' || shot === 'end';

  // カメラは1画角につき1回、ゆっくり寄るか引くだけ（語で画角をつめる・止まっては動くをやめる、KOH 12/19）
  const glide = (a: number, b: number) => Easing.inOut(Easing.sin)(cl((t - a) / Math.max(0.1, b - a)));
  let pos: V3 = [0, 3, 8], look: V3 = [0, 2, 0], fov = 40;
  if (shot === 'sky') {
    // 高い空から南の海の渦を見下ろす →「生まれた」のあと、北の岬の方へ少し流れる
    const m = glide(0, kObs);
    pos = lerp3([-120, 175, -40], [-95, 150, 10], m);
    look = lerp3([-95, 10, -175], [-70, 0, -120], m);
    fov = 48;
  } else if (shot === 'win') {
    // 窓辺の研究者。後ろに窓・海・沖の台風。「気がかり」で一段寄る
    const m = glide(kObs, kRes2);
    pos = lerp3([-0.5, 1.62, -4.9], [-0.85, 1.56, -5.7], m);
    look = [-1.9, 1.2, -9.4];
    fov = 42;
  } else if (shot === 'room') {
    // 部屋の奥から：研究者が窓から模型の前へ歩く。右の机でアカツキが目覚め、模型の上へ
    const m = glide(kRes2, kKono);
    pos = lerp3([1.6, 2.7, 7.6], [1.3, 2.65, 7.0], m);
    look = [-0.4, 1.7, -1.4];
    fov = 48;
  } else if (shot === 'ask') {
    // 模型が目覚める：研究者の肩ごしに模型と台風
    const m = glide(kKono, kGC);
    pos = lerp3([0.95, 2.15, 6.4], [0.6, 2.2, 5.2], m);
    look = [-0.6, 2.25, 0.4];
    fov = 40;
  } else if (shot === 'gcW') {
    // 模型と台座・時を刻む輪・見上げる研究者
    const m = glide(kGC, k1m);
    pos = lerp3([2.6, 2.0, 5.6], [1.9, 2.05, 4.7], m);
    look = [-0.2, 1.4, 0];
    fov = 43;
  } else if (shot === 'gcP') {
    // 一周しきった時の輪と模型（数字は画面の板で見せる）
    const m = glide(k1m, kTy);
    pos = lerp3([2.2, 2.35, 5.0], [1.95, 2.4, 4.55], m);
    look = [-0.25, 1.75, 0];
    fov = 42;
  } else if (shot === 'gcT') {
    // 模型の台風に寄る：北へ1本の道
    const m = glide(kTy, kDemo);
    pos = lerp3([1.1, 3.0, 3.75], [0.88, 3.08, 3.2], m);
    look = [-0.2, 2.75, 0.4];
    fov = 37;
  } else if (shot === 'A') {
    const m = glide(kDemo, k51);
    pos = lerp3([2.3, 2.55, 5.9], [1.95, 2.55, 5.2], m);
    look = lerp3([-0.6, 2.45, -0.4], [-0.6, 2.5, -0.3], m);
  } else if (shot === 'B') {
    const m = glide(k51, kStr);
    pos = lerp3([0.95, 3.25, 4.45], [0.62, 3.2, 3.55], m);
    look = lerp3([-0.45, 2.95, 0.3], [-0.5, 3.0, 0.4], m);
    fov = 39;
  } else if (shot === 'C') {
    // 強さ：台風の輪がぼやけて揺れる。研究者の顔も入れる
    const ty = onGlobe(16, 137, GR);
    pos = [ty[0] + 0.2, ty[1] + 0.55, ty[2] + 1.9];
    look = [ty[0] - 0.25, ty[1] - 0.05, ty[2]];
    fov = 40;
  } else if (shot === 'town51') {
    // 51本の多くが同じ海岸の点へ
    const tp = onGlobe(TOWN_LL[0] - 6, TOWN_LL[1] - 1, GR);
    const out = new THREE.Vector3(tp[0] - GC[0], tp[1] - GC[1], tp[2] - GC[2]).normalize();
    const m = glide(kSame, kMachi);
    const d = 1.75 - 0.2 * m;
    pos = [GC[0] + out.x * (GR + d), GC[1] + out.y * (GR + d) + 0.35, GC[2] + out.z * (GR + d)];
    look = onGlobe(TOWN_LL[0] - 4, TOWN_LL[1], GR);
    fov = 40;
  } else if (shot === 'call') {
    // 模型の町の点から、窓の外の本物の町へ（同じ町）
    const m = glide(kMachi, kRes5);
    pos = lerp3([2.6, 2.1, -7.55], [2.8, 2.05, -7.75], m);
    look = [38, -4.5, -36];
    fov = 40;
  } else if (shot === 'phone') {
    // 窓ぎわで電話をかける研究者（横から）。後ろに窓と町
    pos = [3.35, 1.62, -7.95];
    look = [2.45, 1.3, -6.6];
    fov = 50;
  } else if (shot === 'spk') {
    // 町の拡声器：「早めの備え」で灯り、「呼びかけ」で音の輪が町へ広がる
    const m = glide(kSonae, kMachi6);
    pos = lerp3([39.5, -4.4, -30.5], [39.0, -4.2, -30.0], m);
    look = [44.2, -1.6, -36.6];
    fov = 47;
  } else if (shot === 'board') {
    // 窓を守る：板を打つ人に寄る
    pos = [49.6, -4.3, -36.4];
    look = [46.0, -4.7, -40.6];
    fov = 40;
  } else if (shot === 'street') {
    const m = glide((t < kMado ? kMachi6 : kHinan), kAIw);
    pos = lerp3([50.2, -3.3, -30.6], [49.0, -3.5, -31.4], m);
    look = lerp3([40.5, -4.6, -41.5], [39.5, -4.8, -40.5], m);
    fov = 46;
  } else if (shot === 'wide') {
    // 岬の観測室と町を一緒に：「未来を描く」で観測室の窓が灯る
    const m = glide(kAIw, kKime);
    pos = lerp3([66, 6, -2], [57, 8, -10], m);
    look = lerp3([14, -1, -24], [8, 0, -18], m);
    fov = 40;
  } else {
    // 決めるのは、人です：避難の道を行く家族の後ろから、夕方の光
    const m = glide(kKime, total / FPS);
    pos = lerp3([42.5, -1.6, -41.2], [41.8, -1.5, -41.0], m);
    look = [17, -2.5, -25];
    fov = 44;
  }

  // ---- 世界の状態 ----
  const tyBorn = t < kBorn ? 0.55 + 0.1 * (t / kBorn) : 0.65 + 0.35 * eo(ip(t, [kBorn, kBorn + 0.9], [0, 1]));
  const globeOn = eo(ip(t, [kKono, kKono + 0.6], [0, 1])); // 模型が目覚める
  const akaWake = eo(ip(t, [kAI, kAI + 0.5], [0, 1]));
  const akaFly = sm(ip(t, [kTano, kTano + 1.2], [0, 1]));
  const akaUp = sm(ip(akaFly, [0, 0.55], [0, 1])), akaGo = sm(ip(akaFly, [0.45, 1], [0, 1]));
  const akaPos: V3 = [3.45 + (2.6 - 3.45) * akaGo, 1.3 + (3.55 - 1.3) * akaUp, -1.6 + (0.6 + 1.6) * akaGo]; // 模型の斜め上（真上に重ねない）
  // 時を刻む輪：「6時間」から6時間ずつ40刻みで10日。「1分」で一周しきる
  const step = Math.floor(40 * ip(t, [k6h, k1m - 0.1], [0, 1]));
  const ringO = ip(t, [k10, k10 + 0.2], [0, 1]) * (1 - ip(t, [kTy, kTy + 0.5], [0, 1]));
  const cloudRot = 0.012 * step; // 刻みごとに雲が東へ
  const oneGrow = ip(t, [kKita, kKita + 1.0], [0, 1]);
  const oneO = t < kDemo ? 1 : 1 - ip(t, [kDemo, kDemo + 0.45], [0, 1]);
  const grow = ip(t, [k51, k51 + 1.1], [0, 1]);
  const fanO = 0.5 * eo(ip(t, [kHiro, kHiro + 0.25], [0, 1]));
  const euO = ip(t, [kEu, kEu + 0.3], [0, 1]) * (1 - ip(t, [k51 - 0.35, k51 - 0.05], [0, 1])); // 出きってから次の板
  const n51O = ip(t, [k51, k51 + 0.3], [0, 1]) * (1 - ip(t, [kStr - 0.4, kStr - 0.1], [0, 1])); // 画面に固定（寄りと連動させない）
  const strW = t > kStr ? 1 : 0;
  // 36〜44秒の視線：51本→ばらつき→強さ の順に1つずつ。強さの間は線と帯を下げて輪だけを見せる
  const strDim = 1 - 0.65 * ip(t, [kStr - 0.1, kStr + 0.3], [0, 1]) * (1 - ip(t, [k51b - 0.4, k51b], [0, 1]));
  const euAI = eo(ip(t, [kEu, kEu + 0.5], [0, 1])) * (1 - ip(t, [k51 + 1.1, k51 + 1.6], [0, 1])); // 51本を降ろしたら下がる // ヨーロッパの気象機関のAI（金色）。アカツキとは別のAIだと分かるように // 強さの揺れ
  const townDot = ip(t, [kSame, kSame + 0.3], [0, 1]);
  const qO = ip(t, [kDou, kDou + 0.3], [0, 1]) * (1 - ip(t, [kGC, kGC + 0.3], [0, 1]));
  const tySpin = 0.25 * t;
  // アカツキの仕事：空を読み取る →（輪の上を跳ねて）6時間ずつ時計を進める → 白い1本の先頭で道を描く
  // → 51本はヨーロッパのAIに任せて横で見る → 台風のまわりを回って強さを測る → 町の印へ降りる
  const ringW = (sc: number, lift: number): V3 => {
    const a = Math.PI / 2 - (sc / 40) * Math.PI * 2;
    const v = new THREE.Vector3(Math.cos(a) * 2.05, 0.3 + lift, Math.sin(a) * 2.05).applyEuler(new THREE.Euler(0.18, 0, 0));
    return [v.x + GC[0], v.y + GC[1] - 0.35, v.z + GC[2]];
  };
  const tipW = (k: number): V3 => {
    const v = oneCurve.getPoint(Math.max(0.001, Math.min(1, k)));
    v.add(v.clone().normalize().multiplyScalar(0.14)).applyAxisAngle(new THREE.Vector3(0, 1, 0), FACE);
    return [v.x + GC[0], v.y + GC[1], v.z + GC[2]];
  };
  const scC = 40 * ip(t, [k6h, k1m - 0.1], [0, 1]);
  const REST: V3 = [2.6, 3.55, 0.6], SIDE: V3 = [1.6, 3.4, 1.0];
  const tyW = onGlobe(16, 137, GR + 0.32);
  const orb: V3 = [tyW[0] + Math.cos(t * 2.4) * 0.5, tyW[1] + 0.12 + Math.sin(t * 2.4) * 0.12, tyW[2] + Math.sin(t * 2.4) * 0.5]; // 輪の外側を回って測る
  const PIN = onGlobe(TOWN_LL[0] + 3, TOWN_LL[1] + 5, GR + 0.42);
  let aka: V3 = akaPos, akaK = 1;
  if (t > kGC + 0.1) {
    if (t < k6h) { aka = lerp3(REST, ringW(0, 0), sm(ip(t, [kGC + 0.1, k6h], [0, 1]))); akaK = 1 - 0.4 * sm(ip(t, [kGC + 0.1, k6h], [0, 1])); }
    else if (t < kTy) { aka = ringW(Math.min(40, scC), t < k1m ? Math.abs(Math.sin(Math.PI * scC)) * 0.14 : 0.06 * bump(t, k1m, 0.6)); akaK = 0.6; }
    else if (t < kDemo) { aka = t < kKita ? lerp3(ringW(40, 0), tipW(0), sm(ip(t, [kTy, kKita], [0, 1]))) : tipW(eo(oneGrow)); akaK = 0.6 - 0.32 * sm(ip(t, [kTy, kKita], [0, 1])); }
    else if (t < kStr) { aka = lerp3(tipW(1), SIDE, sm(ip(t, [kDemo, kDemo + 0.9], [0, 1]))); akaK = 0.28 + 0.06 * sm(ip(t, [kDemo, kDemo + 0.9], [0, 1])); } // 51本の間は脇で小さく（視線を線に集める）
    else if (t < k51b) { aka = lerp3(SIDE, orb, sm(ip(t, [kStr, kStr + 0.6], [0, 1]))); akaK = 0.34 - 0.14 * sm(ip(t, [kStr, kStr + 0.6], [0, 1])); }
    else { aka = lerp3(orb, PIN, sm(ip(t, [k51b, k51b + 0.9], [0, 1]))); akaK = 0.26; }
  }
  // 遠景のアカツキ：観測室の上 →「未来を描く」で町の上へ出て輪を広げる → 最後は町の上で控えめに
  const farK = sm(ip(t, [kAIw + 0.2, kMirai + 0.6], [0, 1]));
  const farP: V3 = lerp3([0, 11.5, 0], [24, 6.5, -27], farK);
  // 冒頭の約束：台風から北へ白い1本が伸び、すぐ細い線の束に分かれる（この先の山場を先に見せる）
  const preLine = ip(t, [0.9, 2.0], [0, 1]);
  const preFan = ip(t, [2.3, 3.4], [0, 1]);
  const preO = 1 - ip(t, [kObs - 0.6, kObs - 0.1], [0, 1]);
  const promiseO = ip(t, [0.5, 0.9], [0, 1]) * (1 - ip(t, [kObs - 0.5, kObs - 0.1], [0, 1]));
  // 町の印（模型の上）：白い1本が出たところから、町がどこかを見せる
  const pinO = ip(t, [kKita, kKita + 0.4], [0, 1]) * (t < kDemo ? 1 : t < k51b ? 0.7 : 1);
  // 数字の板（6時間ずつ → 10日分 → 1分足らず）
  const numO = ip(t, [k6h, k6h + 0.3], [0, 1]) * (1 - ip(t, [kTy - 0.4, kTy - 0.1], [0, 1]));
  // 町を通る線の数の板
  const nTown = nearTown.filter(Boolean).length;
  const cntO = ip(t, [kSame + 0.2, kSame + 0.5], [0, 1]) * (1 - ip(t, [kRes5 - 0.4, kRes5 - 0.1], [0, 1]));
  const legO = ip(t, [kHiro, kHiro + 0.35], [0, 1]);
  // 光：前半は灰青、模型が目覚めると青、4行目は外の雲が近づき少し暗い、町は夕方。「人です」で雲の切れ目から日が差す
  const darken = ip(t, [kDemo, kDemo + 2], [0, 0.25]) * (1 - ip(t, [k51b, k51b + 0.5], [0, 1]));
  const sun = outside && shot !== 'sky' ? 1.3 + 1.3 * eo(ip(t, [kHito, kHito + 0.8], [0, 1])) : 0;
  // 窓からの光：外の雲が流れて少し揺らぐ。台風が近づく4行目は弱まる
  const winK = (1.55 - 1.1 * darken) * (0.86 + 0.14 * Math.sin(t * 0.55) * Math.sin(t * 0.23 + 1));
  const warm = shot === 'spk' || shot === 'board' || shot === 'street' || shot === 'wide' || shot === 'end' ? 1 : 0;
  const shellLit = shot === 'wide' || shot === 'end' ? (t > kMirai ? 1 : 0.4) : 0.4;
  const sayO = shot === 'spk' ? ip(t, [kSonae, kSonae + 0.3], [0, 1]) : shot === 'board' || shot === 'street' || shot === 'wide' || shot === 'end' ? 1 : 0;

  // 人
  const walkK = ip(t, [kRes2 + 0.1, kKono - 0.2], [0, 1]);
  const resRoom: V3 = lerp3([-3.4, 0, -3.6], [-2.3, 0, 2.0], walkK);
  const resRotRoom = walkK < 1 ? 0.19 : 0.19 + 0.41 * eo(ip(t, [kKono - 0.2, kKono + 0.3], [0, 1]));

  return (
    <AbsoluteFill style={{background: '#8d9aab'}}>
      <ThreeCanvas width={width} height={height} linear={false} gl={{antialias: true}} camera={{fov: 40, near: 0.05, far: 600, position: [0, 3, 8]}}>
        <Cam pos={pos} look={look} fov={fov} />
        {outside && shot !== 'sky' ? (
          <>
            <hemisphereLight args={['#c7cfdc', '#7d6c58', 0.75]} />
            <directionalLight position={[30, 14, 40]} intensity={sun} color="#ffcf96" />
            <ambientLight intensity={0.25} />
          </>
        ) : shot === 'sky' ? (
          <>
            {/* 南の海の上：低い日が東から当たり、雲の上は白く、西の側は青い影になる。下からは海の青の照り返し */}
            <hemisphereLight args={['#d6e6f8', '#1f3c58', 0.75]} />
            <directionalLight position={[160, 70, -120]} intensity={2.1} color="#fff1dc" />
            <ambientLight intensity={0.08} />
          </>
        ) : (
          <>
            {/* 観測室：窓（奥）からの外の光が主役。人や模型の縁を光らせ、床に窓の形の明るさを落とす。
                部屋の中は暗めにして、模型の上の灯り・机の灯りの「光のたまり」を作る。外の雲が流れて窓の光は少し揺らぐ */}
            <hemisphereLight args={[new THREE.Color('#b9c7d8').lerp(new THREE.Color('#dfe9f7'), globeOn), '#4f4a44', 0.5 + 0.08 * globeOn - 0.5 * darken]} />
            <directionalLight position={[-4, 7, -15]} intensity={winK} color="#dfe9fa" />
            <directionalLight position={[7, 5, 9]} intensity={0.32} color="#ffd9b0" />
            <ambientLight intensity={0.1} />
            <spotLight position={[0.4, 6.4, 1.4]} angle={0.4} penumbra={0.75} intensity={14 + 22 * globeOn} distance={14} decay={2} color="#fff2df" />
            <pointLight position={[0, 2.3, 2.4]} intensity={0.4 + 2.2 * globeOn} distance={5} color="#bfe0ff" />
            <pointLight position={[-3.9, 1.45, -0.6]} intensity={2.4} distance={3.2} color="#ffc98a" />
            <pointLight position={[3.9, 1.45, -1.4]} intensity={2.4} distance={3.2} color="#ffc98a" />
            {shot === 'win' && <pointLight position={[-2.2, 1.7, -6.4]} intensity={1.6} distance={5} color="#9ccfff" />}
          </>
        )}
        <Outside warm={warm} lit={shellLit} cam={pos} tyS={tyBorn} spin={-0.02 * t} people={outside && shot !== 'sky' && shot !== 'spk' ? <TownLife t={t} k={{kMado, kHinan, kTashi, kKime}} sayO={sayO} /> : shot === 'call' || shot === 'phone' || shot === 'spk' ? <TownLife t={t} k={{kMado: 999, kHinan: 999, kTashi: 999, kKime: 999}} sayO={sayO} /> : null} />
        <Speaker t={t} on={sayO} kYobi={shot === 'spk' ? kYobi : 9999} />
        {shot === 'sky' && preO > 0.01 && <PreTrack line={preLine} fan={preFan} o={preO} />}
        {/* 観測室の窓の帯：「未来を描く」で模型の青い光が外へ灯る */}
        {(shot === 'wide' || shot === 'end') && (
          <mesh position={[0, 2.25, 0]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[9.32, 9.32, 1.9, 72, 1, true]} />
            <meshBasicMaterial color="#9fe0ff" transparent opacity={0.95 * eo(ip(t, [kMirai, kMirai + 0.4], [0, 1]))} toneMapped={false} depthWrite={false} />
          </mesh>
        )}
        {!(shot === 'sky' || shot === 'wide') && <Room2 scr={1} ped={0.3 + 0.7 * globeOn} satTex={sat} sun={winK / 1.55} />}
        {/* 地球の模型 */}
        {!outside && (
          <group position={GC} rotation={[0, FACE, 0]}>
            <mesh rotation={[0, -FACE, 0]} geometry={globeGeo}>
              <meshStandardMaterial map={earth} roughness={0.75} color={new THREE.Color('#7f8c9a').lerp(new THREE.Color('#ffffff'), globeOn)} />
            </mesh>
            <mesh rotation={[0, cloudRot, 0]} userData={{lintSkip: true}}>
              <sphereGeometry args={[GR + 0.012, 96, 64]} />
              <meshStandardMaterial map={clouds} transparent depthWrite={false} roughness={0.9} />
            </mesh>
            {globeOn > 0.01 && <TyOnGlobe spin={tySpin} o={globeOn} pulse={bump(t, kKono, 0.6) + bump(t, kTy, 0.6) + bump(t, kIppon, 0.6) + 0.6 * bump(t, k51, 0.5)} wob={strW ? Math.sin(t * 9) * 0.5 + 0.5 : 0} />}
            {/* 「一本では」：台風のまわりに広がる輪 */}
            {t > kIppon && t < kIppon + 0.8 && <Ripple p={ll(16, 137, GR + 0.05)} k={ip(t, [kIppon, kIppon + 0.8], [0, 1])} />}
            {t > kKono && t < kKono + 0.8 && <Ripple p={ll(16, 137, GR + 0.05)} k={ip(t, [kKono, kKono + 0.8], [0, 1])} />}
            {t > k10 && t < k10 + 0.8 && <Ripple p={ll(16, 137, GR + 0.05)} k={ip(t, [k10, k10 + 0.8], [0, 1])} />}
            
            {/* 強さ：台風のまわりの輪が、大きくなったり小さくなったりして定まらない */}
            {strW > 0 &&
              [0, 1, 2].map((q) => (
                <mesh key={q} position={ll(16, 137, GR + 0.06)} rotation={tangent(ll(16, 137, GR + 0.06))} scale={0.75 + 0.35 * Math.sin(t * (2.3 + q * 0.9) + q * 2)} userData={{lintSkip: true}}>
                  <ringGeometry args={[0.2, 0.225, 48]} />
                  <meshBasicMaterial color="#ffb347" transparent opacity={0.75 * ip(t, [kStr, kStr + 0.3], [0, 1])} depthWrite={false} toneMapped={false} />
                </mesh>
              ))}
            {/* 3行目の答え：白い1本の道（北へ伸び、「でも」で消える） */}
            {oneGrow > 0.001 && oneO > 0.01 && (
              <OneLine geo={one} grow={oneGrow} o={oneO} glow={bump(t, kRoad, 0.6)} />
            )}
            {/* 51通り */}
            {grow > 0.001 &&
              tubes.map((g, i) => {
                const cnt = g.index ? g.index.count : 0;
                const lead = Math.min(1, grow * (0.9 + 0.2 * rnd(i + 70)));
                g.setDrawRange(0, Math.floor((cnt * lead) / 6) * 6);
                const hot = t > kSame && nearTown[i];
                const cold = t > kSame && !nearTown[i];
                return (
                  <mesh key={i} geometry={g} userData={{lintSkip: true}}>
                    <meshBasicMaterial color={hot ? '#ffcf7a' : '#ffffff'} transparent opacity={(cold ? 0.18 : 0.6 + 0.4 * bump(t, kHiro, 0.7) + 0.3 * bump(t, kSame, 0.6)) * strDim} toneMapped={false} />
                  </mesh>
                );
              })}
            {fanO > 0.01 && (
              <mesh geometry={fan} scale={1 + 0.004 * bump(t, kFu, 0.6)} userData={{lintSkip: true}}>
                <meshBasicMaterial color="#ffb347" transparent opacity={(0.8 * fanO + 0.2 * bump(t, kFu, 0.6)) * (t > k51b ? 0.35 : 1) * strDim} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
              </mesh>
            )}
            {/* 同じ海岸の町：光る点と広がる輪 */}
            {townDot > 0.01 && (
              <group position={ll(TOWN_LL[0], TOWN_LL[1], GR + 0.03)} rotation={tangent(ll(TOWN_LL[0], TOWN_LL[1], GR + 0.03))}>
                <mesh scale={1 + 0.5 * bump(t, kSame, 0.5)} userData={{lintSkip: true}}>
                  <circleGeometry args={[0.045, 24]} />
                  <meshBasicMaterial color="#ff8a3d" transparent opacity={townDot} toneMapped={false} depthWrite={false} />
                </mesh>
                <mesh scale={1 + 3 * ((t - kSame) % 1.2) / 1.2} userData={{lintSkip: true}}>
                  <ringGeometry args={[0.05, 0.062, 32]} />
                  <meshBasicMaterial color="#ff8a3d" transparent opacity={townDot * (1 - ((t - kSame) % 1.2) / 1.2)} toneMapped={false} depthWrite={false} />
                </mesh>
              </group>
            )}
            {/* 町の印：模型の海岸に小さな家の集まりと橙のピン（白い1本・51本がそこを通るかが分かる） */}
            {pinO > 0.01 && <TownPin p={ll(TOWN_LL[0], TOWN_LL[1], GR + 0.004)} o={pinO} pulse={bump(t, kSame, 0.6) + bump(t, kRoad, 0.6)} />}
            {/* アカツキが空を読み取る：光の輪が模型を下から上へなでる */}
            {t > kKono + 0.3 && t < kGC && <ScanRing k={ip(t, [kKono + 0.3, kGC - 0.2], [0, 1])} />}
            {/* どう動く？：台風の上の問い */}
            {qO > 0.01 && <QMark p={ll(16, 137, GR + 0.6)} o={qO} pulse={bump(t, kDou, 0.5)} cam={pos} />}
          </group>
        )}
        {/* 時を刻む輪（6時間ずつ40刻み＝10日）と台座の表示 */}
        {!outside && ringO > 0.01 && <TimeRing step={step} o={ringO} done={t > k1m} pulse={bump(t, k1m, 0.6) + bump(t, k10, 0.6) + bump(t, k6h, 0.5)} />}
        {/* 世界の中の大きな板（ヨーロッパの気象機関・51通り） */}
        {/* ヨーロッパの気象機関のAI（金色）：「ヨーロッパ」で板の横に現れ、51本はこちらから降りる */}
        {!outside && euAI > 0.01 && (
          <group position={[-0.62, 4.22, 1.05]}>
            <AiNet2 f={f + 300} s={0.42 * (0.4 + 0.6 * euAI) * (1 + 0.2 * bump(t, k51, 0.5))} col="#ffb347" power={euAI} />
          </group>
        )}
        {/* 遠景：観測室の上にアカツキ。「未来を描く」で光る */}
        {(shot === 'wide' || shot === 'end') && (
          <group position={farP}>
            <AiNet2 f={f} s={(4.2 - 1.8 * farK) * (1 + 0.2 * bump(t, kMirai, 0.6))} col="#2f6dff" power={shot === 'end' ? 0.45 : 0.6 + 0.4 * eo(ip(t, [kMirai, kMirai + 0.4], [0, 1]))} />
            {/* 未来を描く：町の上に予報の輪が広がる */}
            {t > kMirai && t < kKime + 0.2 &&
              [0, 1].map((q) => {
                const ph = cl((t - kMirai - q * 0.45) / 1.5);
                return ph > 0 && ph < 1 ? (
                  <mesh key={q} position={[0, -5.5 * farK, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={2 + 16 * eo(ph)} userData={{lintSkip: true}}>
                    <ringGeometry args={[0.9, 1, 64]} />
                    <meshBasicMaterial color="#8fc0ff" transparent opacity={0.55 * (1 - ph)} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
                  </mesh>
                ) : null;
              })}
          </group>
        )}
        {/* アカツキ：机で眠る →「AIに」で目覚める →「頼みます」で模型の上へ */}
        {!outside && (
          <group position={aka}>
            {t > kTano && t < kTano + 0.7 && (
              <mesh scale={0.3 + 1.8 * eo(ip(t, [kTano, kTano + 0.7], [0, 1]))} userData={{lintSkip: true}}>
                <sphereGeometry args={[0.5, 24, 16]} />
                <meshBasicMaterial color="#8fc0ff" transparent opacity={0.55 * (1 - ip(t, [kTano, kTano + 0.7], [0, 1]))} depthWrite={false} toneMapped={false} />
              </mesh>
            )}
            {t > kAI && t < kAI + 0.9 && (
              <mesh scale={0.2 + 1.6 * eo(ip(t, [kAI, kAI + 0.9], [0, 1]))} userData={{lintSkip: true}}>
                <sphereGeometry args={[0.5, 24, 16]} />
                <meshBasicMaterial color="#8fc0ff" transparent opacity={0.6 * (1 - ip(t, [kAI, kAI + 0.9], [0, 1]))} depthWrite={false} toneMapped={false} />
              </mesh>
            )}
            <AiNet2 f={f} s={akaK * (0.2 + 0.3 * akaFly) * (1 - 0.35 * euAI) * (1 + 0.15 * bump(t, k51, 0.5) + 0.2 * bump(t, kAI, 0.5) + 0.3 * bump(t, kSame, 0.6))} col="#2f6dff" power={0.3 + 0.7 * akaWake} />
            <mesh scale={akaK} userData={{lintSkip: true}}>
              <sphereGeometry args={[0.18 + 0.42 * akaFly, 32, 24]} />
              <meshBasicMaterial color="#6fa0ff" transparent opacity={(0.08 + 0.14 * akaWake) + 0.2 * bump(t, k51, 0.5)} depthWrite={false} toneMapped={false} />
            </mesh>
          </group>
        )}
        {/* 研究者 */}
        {shot === 'win' && <Person2 at={[-1.55, 0, -7.15]} rotY={0.3} s={PS2} pose="tablet" outfit="labcoat" hairStyle="bob" hairFine hair="#86604a" face={t > kKiga ? 'thinking' : 'flat'} look={t > kKiga ? [0.3, 0.2] : [0, -0.3]} t={t} />}
        {shot === 'win' && <Person2 at={[-5.8, 0, -3.9]} rotY={2.0} s={PS2} pose="tablet" outfit="labcoat" hairStyle="bun" hair="#5a4030" face="focus" t={t} />}
        {(shot === 'room' || shot === 'ask') && (
          <Person2 at={resRoom} rotY={resRotRoom} s={PS2} walk={walkK > 0 && walkK < 1 ? t * 7 : 0} pose={t > kTano && t < kKono + 0.4 ? 'point' : 'tablet'} from={t > kKono ? 'point' : 'tablet'} blend={t > kKono ? ip(t, [kKono + 0.4, kKono + 0.8], [0, 1]) : ip(t, [kTano, kTano + 0.35], [0, 1])} outfit="labcoat" hairStyle="bob" hairFine hair="#86604a" face={t > kDou ? 'thinking' : t > kKono ? 'awe' : 'flat'} t={t} />
        )}
        {(shot === 'room' || shot === 'ask') && <Person2 at={[4.4, 0, 1.9]} rotY={-0.9} s={PS2} pose="tablet" outfit="labcoat" hairStyle="bun" hair="#5a4030" face={t > kKono ? 'surprised' : 'focus'} t={t} />}
        {(shot === 'gcW' || shot === 'gcP' || shot === 'gcT' || shot === 'A' || shot === 'B' || shot === 'C') && (
          <Person2 at={[-2.3, 0, 2.0]} rotY={0.6} s={PS2} pose={t > k51 + 0.2 ? 'point' : 'tablet'} outfit="labcoat" hairStyle="bob" hairFine hair="#86604a" face={t > kStr ? 'thinking' : t > kFu ? 'thinking' : t > k51 ? 'awe' : t > k1m ? 'surprised' : 'focus'} look={[0.6, 0.5]} t={t} />
        )}
        {(shot === 'gcW' || shot === 'gcP' || shot === 'gcT' || shot === 'A' || shot === 'B' || shot === 'C') && (
          <Person2 at={[3.2, 0, 0.5]} rotY={-0.35} s={PS2} pose={t > kEu && t < k51 + 1 ? 'typing' : 'clipboard'} outfit="labcoat" hairStyle="bun" hair="#5a4030" face="focus" t={t} />
        )}
        {(shot === 'phone') && (
          <Person2 at={[2.6, 0, -7.0]} rotY={Math.PI - 0.95} s={PS2} pose={t > kRes5 ? 'speech' : 'tablet'} from="tablet" blend={ip(t, [kRes5, kRes5 + 0.4], [0, 1])} outfit="labcoat" hairStyle="bob" hairFine hair="#86604a" face={t > kSonae ? 'talk' : 'flat'} t={t} />
        )}
        {lint ? <SceneLint s={f} tag={'3D ' + shot} /> : null}
      </ThreeCanvas>
      {shot === 'win' && <div style={{position: 'absolute', inset: 0, background: '#eef4ff', opacity: 0.32 * bump(t, kKiga + 0.05, 0.35), mixBlendMode: 'screen'}} />}
      {/* 観測室の中：四隅を少し落として、光のたまりへ目を集める */}
      {!outside && <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 75% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(10,16,26,0.38) 100%)'}} />}
      {/* 板は画面の安全な位置に固定（すりガラス調）。前の板が消えてから次を出す */}
      {promiseO > 0.01 && <Glass o={promiseO} bump={0} title="10日先の空を、1分足らずで" sub="台風の道を描くAI" accent="#2f7fd6" />}
      {numO > 0.01 && <NumGlass o={numO} t={t} step={step} k={{k10d, k1m}} />}
      {cntO > 0.01 && <Glass o={cntO} bump={bump(t, kSame + 0.2, 0.4)} title={`${nTown}本 / 51本`} sub="町の近くを通る線（線は説明用の例）" accent="#d9822b" big />}
      {euO > 0.01 && <Glass o={euO} bump={bump(t, kEu, 0.4)} title="ヨーロッパの気象機関" sub="2025年から 毎日運用" accent="#2f7fd6" />}
      {n51O > 0.01 && <Glass o={n51O} bump={bump(t, k51, 0.4)} title="51通り" sub="条件を少しずつ変えて" accent="#d9822b" big legend={legO} />}
      {lines.map((ln, li) =>
        t >= ln.start - 0.2 && t < ln.start + ln.dur + 0.3 ? (
          <div key={li} style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center'}}>
            <span style={{display: 'inline-block', maxWidth: 1840, fontFamily: ZSANS, fontWeight: 900, fontSize: 50, color: '#fff', WebkitTextStroke: '10px #15151c', paintOrder: 'stroke fill', lineHeight: 1.35, whiteSpace: 'pre-wrap'}}>
              {(() => {
                const sents = ln.text.split(/(?<=。)/).filter((x) => x.trim());
                const ch = chars[li];
                let p2 = 0, cur = sents[0];
                for (const sn of sents) {
                  if (ch && t >= ch.t[p2] - 0.1) cur = sn;
                  p2 += sn.length;
                }
                return cur;
              })()}
            </span>
          </div>
        ) : null,
      )}
      {lines.map((ln, i) => (
        <Sequence key={i} from={Math.round(ln.start * FPS)} layout="none">
          <Audio src={staticFile(`wx2/${String(i + 1).padStart(3, '0')}.wav`)} />
        </Sequence>
      ))}
      <BgmTrack totalFrames={total} src="wx2/bgm.m4a" gain={0.8} />
    </AbsoluteFill>
  );
};

export const Ripple: React.FC<{p: V3; k: number; col?: string; big?: boolean}> = ({p, k, col = '#ffffff', big}) => (
  <mesh position={p} rotation={tangent(p)} scale={0.5 + (big ? 3.0 : 2.4) * eo(k)} userData={{lintSkip: true}}>
    <ringGeometry args={[0.2, 0.25, 48]} />
    <meshBasicMaterial color={col} transparent opacity={(big ? 0.6 : 0.95) * (1 - k)} depthWrite={false} toneMapped={false} />
  </mesh>
);

export const OneLine: React.FC<{geo: THREE.TubeGeometry; grow: number; o: number; glow: number}> = ({geo, grow, o, glow}) => {
  const cnt = geo.index ? geo.index.count : 0;
  geo.setDrawRange(0, Math.floor((cnt * eo(grow)) / 6) * 6);
  return (
    <mesh geometry={geo} scale={1 + 0.004 * glow} userData={{lintSkip: true}}>
      <meshBasicMaterial color="#ffffff" transparent opacity={o} toneMapped={false} />
    </mesh>
  );
};

// 台風（模型の上）
export const TyOnGlobe: React.FC<{spin: number; pulse: number; o: number; wob: number}> = ({spin, pulse, o, wob}) => {
  const p = ll(16, 137, GR + 0.02);
  const tex = typhoonTex();
  return (
    <group position={p} rotation={tangent(p)}>
      <group rotation={[0, 0, -spin]} scale={(1 + 0.3 * pulse) * (0.4 + 0.6 * o) * (1 + 0.12 * wob)}>
        {[0, 1, 2].map((k) => (
          <mesh key={k} position={[0, 0, 0.012 + k * 0.016]} rotation={[0, 0, k * 0.5]} scale={0.46 * (1 - k * 0.22)} userData={{lintSkip: true}}>
            <planeGeometry args={[1, 1]} />
            <meshLambertMaterial map={tex} transparent opacity={(k === 0 ? 1 : 0.7) * o} depthWrite={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

// 台風の上の「？」（光でできた記号）
const qTex = () =>
  canvasTex('wxf-q', 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.textAlign = 'center';
    g.font = `900 220px ${ZSANS}`;
    g.lineWidth = 14;
    g.strokeStyle = 'rgba(20,40,80,0.8)';
    g.strokeText('？', 128, 205);
    g.fillStyle = '#ffffff';
    g.fillText('？', 128, 205);
  });
export const QMark: React.FC<{p: V3; o: number; pulse: number; cam: V3}> = ({p, o, pulse}) => (
  <group position={p} rotation={[0, -FACE, 0]}>
    <mesh scale={0.8 * (1 + 0.25 * pulse)} userData={{lintSkip: true}}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial map={qTex()} transparent opacity={o} depthWrite={false} toneMapped={false} />
    </mesh>
  </group>
);

// 時を刻む輪：模型のまわりに40の刻み（6時間ずつ＝10日）。進んだ刻みが光る
export const TimeRing: React.FC<{step: number; o: number; done: boolean; pulse: number}> = ({step, o, done, pulse}) => (
  <group position={[GC[0], GC[1] - 0.35, GC[2]]} rotation={[0.18, 0, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <ringGeometry args={[1.78, 1.8, 96]} />
      <meshBasicMaterial color="#9fd0ff" transparent opacity={0.5 * o} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
    {Array.from({length: 40}, (_, i) => {
      const a = Math.PI / 2 - (i / 40) * Math.PI * 2;
      const on = i < step;
      const big = i % 4 === 3;
      return (
        <mesh key={i} position={[Math.cos(a) * 1.79, 0, Math.sin(a) * 1.79]} rotation={[0, -a, 0]} userData={{lintSkip: true}}>
          <boxGeometry args={[0.02, big ? 0.16 : 0.08, 0.06]} />
          <meshBasicMaterial color={on ? (done ? '#ffd166' : '#ffffff') : '#5d7690'} transparent opacity={o * (on ? 1 : 0.6) * (1 + 0.5 * pulse)} toneMapped={false} />
        </mesh>
      );
    })}
  </group>
);

// 板（世界の中、出るときに少しふくらむ）
const BoardO: React.FC<{at: V3; w: number; tex: THREE.Texture; cam: V3; o: number; bump: number}> = ({at, w, tex, cam, o, bump}) => (
  <mesh position={at} rotation={[0, Math.atan2(cam[0] - at[0], cam[2] - at[2]), 0]} scale={(0.85 + 0.15 * eo(o)) * (1 + 0.15 * bump)} userData={{lintSkip: true}}>
    <planeGeometry args={[w, w / 2]} />
    <meshBasicMaterial map={tex} transparent opacity={o} toneMapped={false} depthWrite={false} />
  </mesh>
);
const bigTex2 = (text: string, sub: string, accent: string) =>
  canvasTex('wxf-big2' + text + sub, 1024, 512, (g) => {
    g.fillStyle = 'rgba(14,24,40,0.88)';
    g.beginPath();
    g.roundRect(8, 8, 1008, 496, 40);
    g.fill();
    g.strokeStyle = accent;
    g.lineWidth = 10;
    g.stroke();
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = `900 90px ${ZSANS}`;
    g.fillText(text, 512, 230);
    g.fillStyle = accent;
    g.font = `800 72px ${ZSANS}`;
    g.fillText(sub, 512, 380);
  });

// 町の拡声器：「早めの備え」で光り、「呼びかけ」で音の輪が町へ広がる
export const Speaker: React.FC<{t: number; on: number; kYobi: number}> = ({t, on, kYobi}) => (
  <group position={SPK}>
    <RBox w={0.22} h={5.2} d={0.22} r={0.05} at={[0, 0, 0]} color="#9aa3ad" shadow={false} />
    {[0, 1, 2].map((q) => {
      const a = (q / 3) * Math.PI * 2 + 0.4;
      return (
        <group key={q} position={[0, 4.9, 0]} rotation={[0, a, 0]}>
          <mesh position={[0, 0, 0.32]} rotation={[Math.PI / 2 - 0.25, 0, 0]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.24, 0.07, 0.55, 20, 1, true]} />
            <meshStandardMaterial color="#e8ecf0" side={THREE.DoubleSide} emissive="#ffb347" emissiveIntensity={0.9 * on} />
          </mesh>
        </group>
      );
    })}
    <mesh position={[0, 5.35, 0]} userData={{lintSkip: true}}>
      <sphereGeometry args={[0.16, 16, 12]} />
      <meshBasicMaterial color={on > 0.5 ? '#ffb347' : '#8a6a4a'} toneMapped={false} />
    </mesh>
    {on > 0.01 &&
      [0, 1, 2].map((q) => {
        const ph = ((t - (kYobi > 0 ? kYobi : t - 0.5) + q * 0.55) % 1.65) / 1.65;
        if (kYobi > 0 && t < kYobi) return null;
        return (
          <mesh key={q} position={[0, 4.9, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={1 + 13 * ph} userData={{lintSkip: true}}>
            <ringGeometry args={[0.5, 0.62, 48]} />
            <meshBasicMaterial color="#ffd08a" transparent opacity={0.7 * (1 - ph) * on} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
  </group>
);

// 町の人々：窓に板を打つ・土のうを積む・避難の道を確かめて歩く家族
// 手前の2軒は形を変える（平屋と2階建て）。板は窓の位置に合わせる
export const FHouse: React.FC<{at: V3; wall: string; roof: string; boards: number; w?: number; h?: number; d?: number; upper?: boolean}> = ({at, wall, roof, boards, w = 1.4, h = 0.9, d = 1.1, upper}) => (
  <group position={at} scale={2.5}>
    <House at={[0, 0, 0]} wall={wall} roof={roof} w={w} h={h} d={d} />
    <HouseSkin w={w} d={d} h={h} seed={wall.charCodeAt(2) + wall.charCodeAt(4)} />
    {upper && (
      <group>
        {[-1, 1].map((q) => (
          <mesh key={q} position={[q * w * 0.28, 0.08 + h * 0.86, d / 2 + 0.006]} userData={{lintSkip: true}}>
            <planeGeometry args={[0.22, 0.2]} />
            <meshStandardMaterial color="#5f7d99" roughness={0.25} />
          </mesh>
        ))}
      </group>
    )}
    {[-1, 1].map((q, i) => {
      const k = cl(boards * 2 - i);
      return k > 0.01 ? (
        <group key={q} scale={[1, 1, 1]}>
          <group position={[q * w * 0.28, 0.08 + h * 0.55, d / 2 + 0.05]}>
            <Boards at={[0, 0, 0]} w={0.3 * (0.6 + 0.4 * eo(k))} h={0.3 * (0.6 + 0.4 * eo(k))} />
          </group>
        </group>
      ) : null;
    })}
  </group>
);
export const TownLife: React.FC<{t: number; k: {kMado: number; kHinan: number; kTashi: number; kKime: number}; sayO: number}> = ({t, k}) => {
  const g = -6;
  const boards = ip(t, [k.kMado, k.kMado + 1.2], [0, 1]);
  const hammer = t > k.kMado - 0.3 && t < k.kMado + 1.6;
  const famGo = Math.max(0, t - k.kTashi);
  const famX = -1.05 * famGo;
  const walking = t > k.kTashi;
  return (
    <group>
      <FHouse at={[45.8, g, -41.6]} wall="#f2c4a8" roof="#4a6a9a" boards={boards} />
      <FHouse at={[40.2, g, -41.6]} wall="#d9cbb4" roof="#5a5a62" boards={1} w={1.25} h={0.8} d={1.0} />
      <Sandbags at={[45.8, g, -39.65]} n={8} />
      <Sandbags at={[40.2, g, -39.65]} n={5} />
      <Person2 at={[47.0, g, -39.5]} rotY={Math.PI - 0.6} s={2.0} pose="tool" holdR="wrench" outfit="work" hairStyle="short" hair="#3a3230" face="determined" t={t} nod={hammer ? 0.1 * Math.sin(t * 16) : 0} />
      <Person2 at={[42.6, g, -38.3]} rotY={1.35} s={2.0} pose="carryBox" hold="box" outfit="hoodie" hairStyle="short" hair="#5a4030" face="determined" t={t} cloth="#5a7fb0" />
      <Person2 at={[40.6, g, -38.9]} rotY={1.5} s={1.95} pose="carryBox" hold="box" outfit="apron" hairStyle="pony" hair="#4d3426" face="focus" t={t} cloth="#d98a5a" />
      {/* 避難の道：「避難の道」で矢印が順に光る */}
      {[32, 35.5, 39, 42.5, 46, 49.5].map((x, i) => (
        <Arrow key={i} at={[x, g + 0.02, -37.2]} rotY={Math.PI / 2} s={1.6} o={0.25 + 0.75 * ip(t, [k.kHinan + (5 - i) * 0.15, k.kHinan + (5 - i) * 0.15 + 0.25], [0, 1])} />
      ))}
      <Sign at={[38.9, g, -36.2]} rotY={1.0} text="避難所" sub="← 高台の学校へ" s={2.0} />
      {/* 家族：看板を見て確かめ、「確かめる」で歩き出す */}
      <Person2 at={[36.4 + famX, g, -37.6]} rotY={walking ? -Math.PI / 2 + 0.1 : Math.PI / 2 + 0.6} s={2.0} walk={walking ? t * 7 : 0} pose={walking ? 'none' : 'point'} outfit="coat" hairStyle="short" hair="#3a3230" face="focus" backpack="#4a6a9a" t={t} />
      <Person2 at={[37.4 + famX, g, -37.0]} rotY={walking ? -Math.PI / 2 + 0.2 : Math.PI / 2 - 0.2} s={1.35} kid walk={walking ? t * 8 : 0} pose="none" outfit="tee" hairStyle="twin" hair="#5a4030" face={walking ? 'smile' : 'focus'} backpack="#e06a5a" t={t} />
      <Person2 at={[38.4 + famX, g, -37.7]} rotY={walking ? -Math.PI / 2 + 0.2 : Math.PI / 2 - 0.2} s={1.95} walk={walking ? t * 7 : 0} pose="none" outfit="cardigan" hairStyle="bob" hair="#4d3426" face="focus" bag t={t} />
      <Person2 at={[33.6 - 0.7 * famGo, g, -38.3]} rotY={walking ? -Math.PI / 2 : Math.PI / 2} s={1.9} old cane walk={walking ? t * 4 : 0} pose="none" outfit="sweater" hairStyle="short" hair="#cfcfcf" face="focus" t={t} />
    </group>
  );
};

// すりガラスの板（画面の左上、安全な範囲に固定。寄りと連動しない）
export const Glass: React.FC<{o: number; bump: number; title: string; sub: string; accent: string; big?: boolean; legend?: number}> = ({o, bump, title, sub, accent, big, legend = 0}) => (
  <div style={{position: 'absolute', left: 110, top: 90, opacity: o, transform: `translateY(${(1 - eo(o)) * 18}px) scale(${1 + 0.05 * bump})`, transformOrigin: 'left top',
    background: 'rgba(246,250,255,0.72)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', border: '2px solid rgba(255,255,255,0.9)', borderLeft: `10px solid ${accent}`,
    borderRadius: 26, padding: big ? '22px 46px 24px 40px' : '24px 44px 26px 40px', boxShadow: '0 12px 40px rgba(20,40,70,0.18)', fontFamily: ZSANS}}>
    <div style={{fontWeight: 900, fontSize: big ? 112 : 64, color: '#17263a', lineHeight: 1.05}}>{title}</div>
    <div style={{fontWeight: 800, fontSize: big ? 44 : 40, color: accent, marginTop: 12}}>{sub}</div>
    {legend > 0.01 && (
      <div style={{marginTop: 18, opacity: legend, display: 'flex', flexDirection: 'column', gap: 10, fontWeight: 800, fontSize: 34, color: '#17263a'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <span style={{display: 'inline-block', width: 64, height: 6, borderRadius: 3, background: '#ffffff', boxShadow: '0 0 0 2px #8a9bb0'}} />1本＝1通りの進路
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <span style={{display: 'inline-block', width: 64, height: 30, borderRadius: 6, background: 'rgba(255,179,71,0.75)'}} />橙の帯＝進路のばらつき
        </div>
      </div>
    )}
  </div>
);

// 数字の板：6時間ずつ進む時刻 →「10日分の空」→「1分足らず」（ストップウォッチは1周の手前で止まる）
export const NumGlass: React.FC<{o: number; t: number; step: number; k: {k10d: number; k1m: number}}> = ({o, t, step, k}) => {
  const h = Math.min(40, step) * 6;
  const clock = h === 0 ? '+6時間' : h < 24 ? `+${h}時間` : h % 24 === 0 ? `+${h / 24}日` : `+${Math.floor(h / 24)}日${h % 24}時間`;
  const fin = t > k.k1m;
  const pop = bump(t, k.k1m, 0.5);
  const arc = 0.9 * eo(ip(t, [k.k1m, k.k1m + 0.7], [0, 1]));
  const R = 46, C = 2 * Math.PI * R;
  return (
    <div style={{position: 'absolute', left: 110, top: 90, opacity: o, transform: `translateY(${(1 - eo(o)) * 18}px)`, background: 'rgba(246,250,255,0.74)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
      border: '2px solid rgba(255,255,255,0.9)', borderLeft: `10px solid ${fin ? '#d9822b' : '#2f7fd6'}`, borderRadius: 26, padding: '22px 46px 26px 40px', boxShadow: '0 12px 40px rgba(20,40,70,0.18)', fontFamily: ZSANS, minWidth: 560}}>
      <div style={{fontWeight: 800, fontSize: 38, color: '#2f6db0'}}>グラフキャスト型のAI</div>
      {!fin ? (
        <>
          <div style={{fontWeight: 900, fontSize: 112, color: '#17263a', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums'}}>{clock}</div>
          <div style={{fontWeight: 800, fontSize: 40, color: '#2f7fd6'}}>{t > k.k10d ? '10日分の空を計算' : '6時間ずつ先へ進める'}</div>
        </>
      ) : (
        <div style={{display: 'flex', alignItems: 'center', gap: 30, marginTop: 6}}>
          <svg width={120} height={120} viewBox="0 0 120 120">
            <circle cx={60} cy={60} r={R} fill="none" stroke="#d6dde6" strokeWidth={12} />
            <circle cx={60} cy={60} r={R} fill="none" stroke="#d9822b" strokeWidth={12} strokeLinecap="round" strokeDasharray={`${C * arc} ${C}`} transform="rotate(-90 60 60)" />
            <rect x={54} y={2} width={12} height={10} rx={3} fill="#5a6676" />
          </svg>
          <div>
            <div style={{fontWeight: 900, fontSize: 124, color: '#c9761a', lineHeight: 1.0, transform: `scale(${1 + 0.08 * pop})`, transformOrigin: 'left center'}}>1分足らず</div>
            <div style={{fontWeight: 800, fontSize: 40, color: '#26364a', marginTop: 8}}>10日分の計算にかかる時間</div>
          </div>
        </div>
      )}
    </div>
  );
};

// 冒頭の約束：台風から北へ伸びる白い1本と、そこから分かれる線の束（世界の大きさで、空の高さに描く）
export const PreTrack: React.FC<{line: number; fan: number; o: number}> = ({line, fan, o}) => {
  const curves = useMemo(
    () =>
      Array.from({length: 13}, (_, i) => {
        const d = (i - 6) / 6;
        const pts = [new THREE.Vector3(-95, 44, -175), new THREE.Vector3(-86 + 6 * d, 46, -140), new THREE.Vector3(-74 + 18 * d, 46, -112 + 4 * Math.abs(d)), new THREE.Vector3(-58 + 34 * d, 44, -88 + 10 * Math.abs(d))];
        return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, i === 6 ? 0.9 : 0.45, 8, false);
      }),
    [],
  );
  return (
    <group>
      {curves.map((g, i) => {
        const main = i === 6;
        const k = main ? eo(line) : eo(fan) * (0.85 + 0.15 * rnd(i + 3));
        const cnt = g.index ? g.index.count : 0;
        g.setDrawRange(0, Math.floor((cnt * k) / 6) * 6);
        if (k < 0.01) return null;
        return (
          <mesh key={i} geometry={g} userData={{lintSkip: true}}>
            <meshBasicMaterial color={main ? '#ffffff' : '#ffd08a'} transparent opacity={o * (main ? 1 - 0.5 * fan : 0.85)} toneMapped={false} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// 町の印（模型の海岸）：小さな家の集まり＋橙のピン
export const TownPin: React.FC<{p: V3; o: number; pulse: number}> = ({p, o, pulse}) => (
  <group position={p} rotation={tangent(p)}>
    {[[-0.022, -0.01, '#f2c4a8'], [0.02, -0.014, '#a9c7e0'], [0, 0.02, '#f0d79a']].map(([x, y, c], i) => (
      <group key={i} position={[x as number, y as number, 0.008]}>
        <mesh userData={{lintSkip: true}}>
          <boxGeometry args={[0.022, 0.018, 0.016]} />
          <meshStandardMaterial color={c as string} transparent opacity={o} />
        </mesh>
        <mesh position={[0, 0, 0.012]} rotation={[0, 0, Math.PI / 4]} userData={{lintSkip: true}}>
          <boxGeometry args={[0.017, 0.017, 0.006]} />
          <meshStandardMaterial color="#b35a4a" transparent opacity={o} />
        </mesh>
      </group>
    ))}
    <mesh position={[0, 0, 0.11]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[0.004, 0.004, 0.2, 8]} />
      <meshBasicMaterial color="#ffe2c2" transparent opacity={o} />
    </mesh>
    <mesh position={[0, 0, 0.22]} scale={1 + 0.4 * pulse} userData={{lintSkip: true}}>
      <sphereGeometry args={[0.028, 20, 14]} />
      <meshBasicMaterial color="#ff8a3d" transparent opacity={o} toneMapped={false} />
    </mesh>
  </group>
);

// 空を読み取る光の輪（模型を下から上へ）
export const ScanRing: React.FC<{k: number}> = ({k}) => {
  const lat = -60 + 120 * k;
  const r = GR * Math.cos((lat * Math.PI) / 180) + 0.015;
  return (
    <mesh position={[0, GR * Math.sin((lat * Math.PI) / 180), 0]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <torusGeometry args={[r, 0.008, 8, 96]} />
      <meshBasicMaterial color="#8fc0ff" transparent opacity={0.8 * Math.sin(Math.PI * k)} toneMapped={false} depthWrite={false} />
    </mesh>
  );
};
