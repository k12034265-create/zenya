// 足運びの計画。「どの足が・いつ・どこに乗るか」を先に決め、乗っている間は足裏の支点を1点に固定する。
// 体（腰）の位置は足から逆算する。階段でも平地でも同じ関数で動く。
// 座標は人の中の向き：x=左右（左足が+）, y=上, z=前（進む向き）。
export type Vec = [number, number, number];
export type Body = {
  heel: number; // 足の付け根（拇指球）からかかとまで
  toe: number; // 拇指球からつま先まで
  ankleBack: number; ankleH: number; // 拇指球から見た足首
  side: number; // 足の左右の開き
  hipSide: number; hipDrop: number; // 腰の中心から見た股関節
  thigh: number; shin: number;
};
// 全部同じ段なら rise（高さ）・run（奥行き）・n（段数）。不ぞろいなら steps に下の段から順に並べる（rise・run・n は使われない）
export type Stair = {rise: number; run: number; n: number; dir: 1 | -1; steps?: {rise: number; run: number}[]};
export type Foot = {ball: Vec; ankle: Vec; pitch: number; toePitch: number; planted: boolean; pivot: 'ball' | 'heel'; id: number};
export type Pose = {feet: [Foot, Foot]; hip: Vec; go: number; phase: number; swing: [number, number]; slope: number; past: (dt: number) => Pose; kneeUp?: number; trunk?: number};

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (v: number) => {const u = cl(v); return u * u * u * (u * (u * 6 - 15) + 10);};
const ease = (v: number) => {const u = cl(v); return u * u * (3 - 2 * u);};
const rad = Math.PI / 180;

// 歩く順に並べた段。at＝段の始まり（角）, run＝奥行き, y＝高さ, per＝何歩で渡るか。0番は手前の床
// 足運びの寸法は脚の長さ 0.74 の人で決めた。脚の短い人では同じ割合で縮める
const lamOf = (b?: Body) => (b ? (b.thigh + b.shin) / 0.74 : 1);
// 「高い段」＝脚の長さのわりに高いか、低くても1歩が大きい段。腰と後ろ足の動かし方を変える
const isBig = (dy: number, run: number, lam: number) => Math.abs(dy) > 0.22 * lam || (Math.abs(dy) > 0.1 * lam && run > 0.6 * lam);
export const treadsOf = (st: Stair, b?: Body) => {
  const lam = lamOf(b);
  const s = st.steps ?? Array.from({length: st.n}, () => ({rise: st.rise, run: st.run})), n = s.length, top = s.reduce((p, q) => p + q.rise, 0);
  const out = [{at: -Infinity, run: s[st.dir > 0 ? 0 : Math.max(0, n - 2)].run, y: st.dir > 0 ? 0 : top}];
  let at = 0, y = out[0].y;
  for (let i = 1; i <= n; i++) {
    const run = st.dir > 0 ? s[i - 1].run : s[Math.max(0, n - 1 - i)].run;
    y += st.dir > 0 ? s[i - 1].rise : -s[n - i].rise;
    out.push({at, run, y}); at += run;
  }
  // とくに高い段では、必ず両足を乗せてから次へ上がる
  return out.map((q, i) => {
    const dy = Math.max(...[i - 1, i + 1].map((k) => (out[k] ? Math.abs(out[k].y - q.y) : 0))), one = Math.max(1, Math.round(q.run / (0.52 * lam)));
    return {...q, hi: isBig(dy, one > 1 ? 0 : q.run, lam), per: Math.max(dy > 0.44 * lam ? 2 : 1, one)};
  });
};
export const terrain = (st: Stair) => {
  const tr = treadsOf(st);
  return (z: number) => {let i = tr.length - 1; while (i > 0 && z < tr[i].at - 1e-6) i--; return tr[i].y;};
};
// 場面の寸法を、人の中の寸法に直す。k＝場面での人の身長 ÷ HumanA の身長。人は scale={k} で置く
export const scaleStair = (st: Stair, k: number): Stair => ({...st, rise: st.rise / k, run: st.run / k, steps: st.steps?.map((q) => ({rise: q.rise / k, run: q.run / k}))});

// 高い段（0.32m より高い）の上り・下りの調子。すねやひざが段の角に当たらず、腰が急に動かない値を総当たりで選んだもの
// p0・p1＝段の角から足まで（奥の段の入口／手前の段の出口）, w＝両足で立つ時間の足し引き, delay・rise・edge＝腰が前へ出る時刻と場所,
// wait・back＝浮いた足が前へ出るまでの待ちと引き, push＝後ろ足のけり（度）, toe＝下りでつま先から着く角度（度）
const HI = {p0: 0.28, p1: 0.26, w: 0.25, delay: 0, wait: 0.12, back: 0.03, push: 34, edge: -0.12, rise: 0.2, toe: 0};
const HD = {p0: 0.2, p1: 0.13, w: -0.1, delay: -0.05, wait: 0.12, back: 0.035, push: 38, edge: 0, rise: 0, toe: 44};
const hp = (st: Stair, b: Body) => {const h = st.dir > 0 ? HI : HD, m = lamOf(b); return {...h, p0: Math.max(b.heel + 0.012, h.p0 * m), p1: h.p1 * m, back: h.back * m, edge: h.edge * m};};
const spot = (st: Stair, b: Body, i: number, j?: number) => {
  const tr = treadsOf(st, b)[i], per = tr.per, a = i ? tr.at : -tr.run;
  const q = j ?? per - 1;
  if (tr.hi && per === 1) return (i ? a : -tr.run) + Math.min(hp(st, b).p0, tr.run - b.toe - 0.03);
  if (tr.hi) return a + hp(st, b).p0 + ((tr.run - hp(st, b).p0 - hp(st, b).p1) * q) / (per - 1);
  return a + ((q + 0.5) / per) * tr.run + (b.heel - b.toe) / 2;
};
// i 段目で立ち止まる時の足の位置（拇指球）。makePlan の from/to と同じ場所
export const restZ = (st: Stair, b: Body, i: number) => spot(st, b, i);

type Hold = {side: 0 | 1; z: number; y: number; land: number; lift: number; landP: number; liftP: number; id: number};
const HZ = 120;

const gauss = (a: number[], sigma: number) => {
  const r = Math.ceil(sigma * 3), w = Array.from({length: 2 * r + 1}, (_, i) => Math.exp(-0.5 * ((i - r) / sigma) ** 2));
  const s = w.reduce((p, c) => p + c, 0);
  return a.map((_, i) => w.reduce((p, c, k) => p + c * a[cl(i + k - r, 0, a.length - 1)], 0) / s);
};

// from/to：何段目から何段目まで（0＝手前の床）。書かなければ、床を2歩歩いて全部の段を渡り、1歩先で止まる。
// fromZ/toZ：その段の中のどこから・どこまで（奥行きの深い段で使う）。書かなければ restZ の場所
// walk：階段を使わず平地を歩く距離、stride：その歩幅の目安。from/to と walk は、両足をそろえて立つ姿で始まり、終わる
export type Opt = {step?: number; stand?: number; end?: number; from?: number; to?: number; fromZ?: number; toZ?: number; walk?: number; stride?: number};
export const makePlan = (st: Stair, b: Body, o: Opt = {}) => {
  const T = o.step ?? 0.56, stand = o.stand ?? 0.4, SW = 0.74 * T, ground = o.walk !== undefined ? () => 0 : terrain(st);
  const lam = lamOf(b), flat = 0.36 * lam, tr = treadsOf(st, b), n = tr.length - 1;
  // 毎歩まったく同じだと機械に見えるので、置く場所・時刻・傾きを少しだけばらす（毎回同じ値になる）
  const vary = (k: number, n: number) => {const q = Math.sin(k * 127.1 + n * 311.7) * 43758.5453; return (q - Math.floor(q)) * 2 - 1;};
  let z0: number, path: number[];
  // a から e まで、歩幅 d くらいで割る
  const fill = (a: number, e: number, d = 0.5 * lam) => {const m = Math.round((e - a) / d); return Array.from({length: Math.max(0, m)}, (_, i) => a + ((e - a) * (i + 1)) / m);};
  if (o.walk !== undefined) {
    z0 = o.fromZ ?? 0; path = fill(z0, z0 + o.walk, o.stride ?? 0.55 * lam);
    path.push(z0 + o.walk);
  } else if (o.from !== undefined || o.to !== undefined) {
    const f = o.from ?? 0, e = o.to ?? n;
    z0 = o.fromZ ?? restZ(st, b, f);
    path = f < e ? fill(z0, restZ(st, b, f)) : fill(z0, o.toZ ?? z0);
    for (let i = f + 1; i <= e; i++) {const a = spot(st, b, i, 0); const z = i === e && o.toZ !== undefined ? o.toZ : restZ(st, b, i); path.push(a, ...fill(a, z, tr[i].per > 1 ? Math.max(0.3 * lam, (restZ(st, b, i) - a) / (tr[i].per - 1)) : 0.5 * lam));}
    path.push(path[path.length - 1] ?? z0); // 最後に足をそろえる
  } else {
    const treads = Array.from({length: n + 1}, (_, i) => (i === 0 ? [restZ(st, b, 0)] : i === n ? [spot(st, b, n, 0)] : Array.from({length: tr[i].per}, (_, j) => spot(st, b, i, j)))).flat();
    z0 = treads[0] - 2 * flat;
    path = [treads[0] - flat, ...treads, treads[treads.length - 1] + flat];
  }
  const zs = [...path.map((z, k) => (k && k < path.length - 2 ? z + 0.007 * vary(k - 1, 1) : z)), path[path.length - 1]];
  const ys = zs.map(ground), climb = zs.map((_, k) => k).filter((k) => Math.abs(ys[k] - (k ? ys[k - 1] : ground(z0))) > 0.01);
  const onStairs = climb.length ? [climb[0], climb[climb.length - 1] + 1] : [-9, -9];
  const holds: Hold[] = [0, 1].map((side) => ({side: side as 0 | 1, z: z0, y: ground(z0), land: -1, lift: 1e9, landP: 0, liftP: 0, id: side}));
  // 高い段へ上がった足のあとは、体が持ち上がるまで後ろ足を長めに残す（全体の時間は変えない）
  const big = zs.map((z, k) => isBig(ys[k] - (k ? ys[k - 1] : ground(z0)), z - (k ? zs[k - 1] : z0), lam)), when = zs.map((_, k) => stand + SW + k * T + (big[k] ? -hp(st, b).w * T : 0));
  zs.forEach((z, k) => {
    const side = (k % 2) as 0 | 1, last = k === zs.length - 1, land = when[k] + (last || !k ? 0 : 0.014 * vary(k, 2)), y = ground(z);
    const prev = [...holds].reverse().find((h) => h.side === side)!, rise = y - holds[holds.length - 1].y;
    prev.lift = land - SW;
    prev.liftP = (last ? 20 : k && big[k - 1] ? hp(st, b).push : y - prev.y < -0.01 ? 38 : 33) * rad * (1 + 0.1 * vary(k, 3));
    holds.push({side, z, y, land, lift: 1e9, landP: (last ? 0 : rise < -0.01 && big[k] ? hp(st, b).toe : rise < -0.01 ? 19 : rise > 0.01 ? -3 : -13) * rad * (1 + 0.15 * vary(k, 4)), liftP: 0, id: k + 2});
  });
  const total = stand + SW + (zs.length - 1) * T + (o.end ?? 0.6);

  // 乗っている足
  const stance = (h: Hold, t: number): Omit<Foot, 'ankle'> => {
    const down = 1 - sm((t - h.land) / 0.13), up = h.lift > 1e8 ? 0 : sm((t - (h.lift - 0.24)) / 0.26) / sm(0.24 / 0.26);
    const p = h.landP * down + h.liftP * up;
    const x = (h.side ? -1 : 1) * b.side;
    if (p < 0) return {ball: [x, h.y - Math.sin(p) * b.heel, h.z - b.heel + Math.cos(p) * b.heel], pitch: p, toePitch: p, planted: true, pivot: 'heel', id: h.id};
    return {ball: [x, h.y, h.z], pitch: p, toePitch: 0, planted: true, pivot: 'ball', id: h.id};
  };
  // 浮いている足：前後の動きと傾きを決め、段の角に当たらない高さを段の形から求める
  const N = 96;
  const swings = new Map<number, {y: number[]; z: number[]; p: number[]; tp: number[]}>();
  holds.forEach((h) => {
    const prev = holds.filter((q) => q.side === h.side && q.id < h.id).pop();
    if (!prev) return;
    const A = stance(prev, prev.lift), B = stance(h, h.land), dy = h.y - prev.y;
    const z: number[] = [], p: number[] = [], tp: number[] = [], req: number[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const wt = dy > 0.32 * lam ? hp(st, b).wait : 0.12, lead = dy > 0.01 ? ease((u - wt) / (1 - wt)) : dy < -0.01 ? ease(u / 0.96) : ease(u);
      const back = dy > 0.01 ? -(dy > 0.32 * lam ? hp(st, b).back : 0.035 * lam) * Math.sin(Math.PI * cl(u / 0.45)) : 0;
      z.push(A.ball[2] + (B.ball[2] - A.ball[2]) * lead + back);
      const pit = A.pitch * (1 - sm(u / 0.6)) + B.pitch * sm((u - 0.45) / 0.55) - (dy > 0.01 ? 7 : 3) * rad * Math.sin(Math.PI * u) ** 2;
      p.push(pit); tp.push(pit < 0 ? pit : pit * 0.6 * Math.sin(Math.PI * u) ** 2 + (1 - Math.sin(Math.PI * u) ** 2) * 0);
      const c = 0.028 * sm(u / 0.12) * sm((1 - u) / 0.12);
      let r = -1e9;
      for (let k = 0; k <= 12; k++) {
        const rear = k <= 8, d = rear ? -b.heel * (1 - k / 8) : (b.toe * (k - 8)) / 4, q = rear ? pit : tp[i];
        r = Math.max(r, ground(z[i] + d * Math.cos(q) + (u < 0.02 || u > 0.98 ? 0 : 0)) + c + d * Math.sin(q));
      }
      req.push(r);
    }
    req[0] = A.ball[1]; req[N] = B.ball[1];
    // 上側をなめらかに包む線（凸包の上側）
    const hull: number[] = [];
    for (let i = 0; i <= N; i++) {
      while (hull.length > 1) {
        const a = hull[hull.length - 2], m = hull[hull.length - 1];
        if ((req[m] - req[a]) * (i - a) <= (req[i] - req[a]) * (m - a)) hull.pop(); else break;
      }
      hull.push(i);
    }
    let y = req.map((_, i) => {
      const k = Math.max(1, hull.findIndex((q) => q >= i)), a = hull[k - 1], c = hull[k];
      return req[a] + ((req[c] - req[a]) * (i - a)) / (c - a);
    });
    // 角を丸める。両端は動かさない
    const g = gauss(y, 5);
    y = y.map((v, i) => Math.max(req[i], v + (g[i] - v) * sm(i / 12) * sm((N - i) / 12)));
    swings.set(h.id, {y, z, p, tp});
  });

  const footAt = (side: 0 | 1, t: number): Foot => {
    const mine = holds.filter((h) => h.side === side);
    const h = [...mine].reverse().find((q) => q.land <= t)!;
    let f: Omit<Foot, 'ankle'>;
    if (t <= h.lift) f = stance(h, t);
    else {
      const nx = mine[mine.indexOf(h) + 1], s = swings.get(nx.id)!, u = cl((t - h.lift) / (nx.land - h.lift)) * N, i = Math.min(N - 1, Math.floor(u)), k = u - i;
      const l = (a: number[]) => a[i] + (a[i + 1] - a[i]) * k;
      f = {ball: [(side ? -1 : 1) * b.side, l(s.y), l(s.z)], pitch: l(s.p), toePitch: l(s.tp), planted: false, pivot: 'ball', id: nx.id};
    }
    const c = Math.cos(f.pitch), n = Math.sin(f.pitch);
    return {...f, ankle: [f.ball[0], f.ball[1] + b.ankleBack * n + b.ankleH * c, f.ball[2] - b.ankleBack * c + b.ankleH * n]};
  };

  // 腰：前後は「片足で立つ瞬間にその足の上」を通す。上下は両足に脚が届く高さから求める
  const M = Math.ceil((total + 0.5) * HZ);
  const mid = b.toe - (b.heel + b.toe) / 2;
  const steps = holds.slice(2);
  const keys: [number, number, number][] = [[-1, z0 + mid, 0], [stand * 0.7, z0 + mid, 0]];
  steps.forEach((h, k) => {
    if (k === steps.length - 1) return;
    // 高い段へ上がる時は、後ろ足が離れるまで腰を段の角より手前に残す（早く前へ出すと、すねが角に当たる）
    if (big[k] && k + 1 < steps.length && h.y > (k ? steps[k - 1].y : ground(z0))) keys.push([steps[k + 1].land - SW + hp(st, b).rise, h.z - hp(st, b).p0 + hp(st, b).edge, (h.side ? -1 : 1) * 0.015]);
    keys.push([h.land + T / 2 + 0.02 + (big[k] ? hp(st, b).w * T + hp(st, b).delay : 0), h.z + mid, (h.side ? -1 : 1) * 0.03]);
  });
  keys[keys.length - 1][2] = 0;
  keys.push([total + 1, zs[zs.length - 1] + mid, 0]);
  const lerpKeys = (t: number, c: 1 | 2) => {
    const i = cl(keys.findIndex((k) => k[0] > t) - 1, 0, keys.length - 2);
    const u = cl((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    return keys[i][c] + (keys[i + 1][c] - keys[i][c]) * (c === 2 ? sm(u) : u);
  };
  const ts = Array.from({length: M}, (_, i) => i / HZ);
  // 体は一定の速さでは進まない：両足がついた時に前へ乗り出し、片足で立つ間に少しゆるむ
  const surge = (t: number) => 0.016 * lam * Math.sin((2 * Math.PI * (t - stand - SW - (T - SW) / 2)) / T);
  const lean = st.dir > 0 ? 0.015 : -0.03;
  const go = gauss(ts.map((t) => (t > stand && t < total - (o.end ?? 0.6) - 0.1 ? 1 : 0)), 0.13 * HZ);
  const hz = gauss(ts.map((t) => lerpKeys(t, 1)), 0.1 * HZ).map((v, i) => v + (lean + surge(ts[i])) * go[i]);
  const hx = gauss(ts.map((t) => lerpKeys(t, 2)), 0.06 * HZ);
  const L = go.map((g) => (b.thigh + b.shin) * (0.9965 - 0.0055 * g)); // 立ち姿ではほぼ伸ばし、歩く間は少しゆるめる
  const reach = ts.map((t, i) => Math.min(...([0, 1] as const).map((s) => {
    const a = footAt(s, t).ankle, dx = a[0] - ((s ? -1 : 1) * b.hipSide + hx[i]), dz = a[2] - hz[i];
    return a[1] + Math.sqrt(Math.max(0.05, L[i] * L[i] - dx * dx - dz * dz));
  })));
  const w = Math.round(0.11 * HZ);
  const low = reach.map((_, i) => Math.min(...reach.slice(Math.max(0, i - w), i + w + 1)));
  let hyRaw = gauss(low, 0.1 * HZ);
  // 脚が届かない所は、その前後ごとなめらかに下げる（1コマだけ切り下げると、がくっと見える）
  for (let k = 0; k < 6; k++) {
    const over = hyRaw.map((v, i) => Math.max(0, v - reach[i])), wide = over.map((_, i) => Math.max(...over.slice(Math.max(0, i - 8), i + 9)));
    const g = gauss(wide, 0.05 * HZ);
    hyRaw = hyRaw.map((v, i) => v - g[i]);
  }
  const hy = hyRaw.map((v) => v + b.hipDrop);
  const slope = gauss(ts.map((t) => ((t > stand + (onStairs[0] - 1) * T - (onStairs[0] < 0 ? 99 : 0) && t < stand + (onStairs[1] + 0.5) * T) ? st.dir : 0)), 0.2 * HZ);
  const sw = ([0, 1] as const).map((s) => gauss(ts.map((t, i) => footAt(s, t).ankle[2] - hz[i]), 0.05 * HZ));
  const firstL = steps[0].land;

  const at = (t: number): Pose => {
    const u = cl(t * HZ, 0, M - 2), i = Math.floor(u), k = u - i, l = (a: number[]) => a[i] + (a[i + 1] - a[i]) * k;
    return {feet: [footAt(0, t), footAt(1, t)], hip: [l(hx), l(hy), l(hz)], go: l(go), phase: (t - firstL) / (2 * T), swing: [l(sw[0]), l(sw[1])], slope: l(slope), past: (dt) => at(t - dt)};
  };
  return {at, total, ground, holds};
};

// 2本の骨の曲げ：股関節 h から足首 a へ、膝を前へ
export const knee = (h: Vec, a: Vec, l1: number, l2: number, out = 0, up = 0, fwd = 1): Vec => {
  const d: Vec = [a[0] - h[0], a[1] - h[1], a[2] - h[2]], len = Math.min(Math.hypot(...d), (l1 + l2) * 0.9995), k = Math.hypot(...d);
  const n = d.map((v) => v / k) as Vec, pole: Vec = [out, up, fwd], q = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2];
  const p = pole.map((v, i) => v - q * n[i]) as Vec, pl = Math.hypot(...p);
  const x = (l1 * l1 - l2 * l2 + len * len) / (2 * len), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return h.map((v, i) => v + n[i] * x + (p[i] / pl) * y) as Vec;
};

// ---- 歩かない姿勢 ----
const still = (f: (t: number) => Omit<Pose, 'past'>) => {const at = (t: number): Pose => ({...f(t), past: (dt) => at(t - dt)}); return at;};
const footOf = (b: Body, ankle: Vec, pitch: number, planted = false, id = 0): Foot => {
  const c = Math.cos(pitch), n = Math.sin(pitch);
  return {ankle, pitch, toePitch: pitch, planted, pivot: 'ball', id, ball: [ankle[0], ankle[1] - b.ankleBack * n - b.ankleH * c, ankle[2] + b.ankleBack * c - b.ankleH * n]};
};
// 立つ。足は止めたまま、腰だけゆっくり左右へ移る。(0, y, z)＝拇指球の高さと位置
export const standAt = (b: Body, y = 0, z = 0) => still((t) => {
  const x = 0.012 * Math.sin(t * 0.9) + 0.004 * Math.sin(t * 2.1), L = (b.thigh + b.shin) * 0.9965;
  const feet = [0, 1].map((i) => footOf(b, [(i ? -1 : 1) * b.side, y + b.ankleH, z - b.ankleBack], 0, true, i)) as [Foot, Foot];
  const hz = z + b.toe - (b.heel + b.toe) / 2, dz = hz - (z - b.ankleBack);
  const hy = Math.min(...feet.map((f, i) => f.ankle[1] + Math.sqrt(L * L - dz * dz - (x + (i ? -1 : 1) * b.hipSide - f.ankle[0]) ** 2)));
  return {feet, hip: [x, hy + b.hipDrop, hz], go: 0, phase: 0, swing: [0, 0], slope: 0};
});
const SEAT = 0.115; // 座面から腰の中心まで
// 台に座る。(0,0,0)＝座面の、腰の真下。floor＝座面から足もとの床までの高さ。書かなければ足をぶら下げる
export const sitAt = (b: Body, floor?: number) => still((t) => {
  const feet = [0, 1].map((i) => {
    const s = i ? -1 : 1, sw = 0.13 * Math.sin(t * 2.2 + i * 2.2), kn: Vec = [s * (b.hipSide + 0.02), SEAT - b.hipDrop - 0.02, b.thigh];
    if (floor !== undefined && floor < b.shin + b.ankleH + 0.06) return footOf(b, [s * b.side * 1.2, b.ankleH - floor, b.thigh * 0.92], 0, true, i);
    return footOf(b, [kn[0], kn[1] - b.shin * Math.cos(sw), kn[2] + b.shin * (0.02 + Math.sin(sw))], 0.2 - sw * 0.5, false, i);
  }) as [Foot, Foot];
  return {feet, hip: [0, SEAT, 0], go: 0, phase: 0, swing: [0, 0], slope: 0, trunk: 0.05};
});
// 下り向きの階段（dir: -1）を、尻もちをついて from 段目から to 段目までずり落ち、to の段に座って止まる。dur＝滑る秒数
export const slideDown = (st: Stair, b: Body, from: number, to: number, dur = 2.6) => {
  const g = terrain(st), tr = treadsOf(st, b), lam = lamOf(b);
  // 体が通る高さ：角を越えたあと、WD の長さをかけて次の段へ落ちる（段ごとに、どすんと落ちる）
  const WD = 0.62 * lam, drop = (z: number, back: number) => {let y = tr[0].y; for (let i = 1; i < tr.length; i++) y += (tr[i].y - tr[i - 1].y) * ease((z - back - tr[i].at) / WD); return y;};
  const seat = (i: number) => (i < tr.length - 1 ? tr[i + 1].at : tr[i].at + tr[i].run) - 0.13; // 段の先に浅く腰かける
  const za = seat(from), zb = seat(to), FWD = 0.5 * lam, len = (b.thigh + b.shin) * 0.97;
  return still((t) => {
    // 始めはじわっと動き出し、終わりはゆるんで止まる。a＝始めの段に座っている割合、e＝終わりの段に座った割合
    const u = cl(t / dur), k = 1 - (1 - ease(u / 0.8) * u ** 0.4) ** 1.3, z = za + (zb - za) * k, a = 1 - sm(u / 0.3), e = sm((u - 0.7) / 0.3), fly = (1 - a) * (1 - e);
    const hy = drop(z, 0.1) + SEAT;
    const feet = [0, 1].map((i) => {
      const s = i ? -1 : 1, d = FWD + 0.05 * lam * i * fly, p = -0.4 * fly;
      const by = drop(z + d, b.heel * 0.6) * fly + (g(za + d) * a + g(zb + d) * e) / Math.max(1e-6, a + e) * (1 - fly) + (0.07 + 0.02 * Math.sin(t * 11 + i * 2)) * fly;
      const dz = d - b.ankleBack, low = hy - b.hipDrop - Math.sqrt(len * len - dz * dz);
      return footOf(b, [s * 0.1, Math.max(low, by + b.ankleH), z + dz], p, fly < 0.01, i);
    }) as [Foot, Foot], on = 1 - fly;
    return {feet, hip: [0.02 * Math.sin(t * 9) * (1 - on), hy, z], go: 0, phase: 0, swing: [0, 0], slope: 0, kneeUp: 1.2, trunk: -0.28 * (1 - on) + 0.12 * on};
  });
};
