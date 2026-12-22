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
export type Stair = {rise: number; run: number; n: number; dir: 1 | -1};
export type Foot = {ball: Vec; ankle: Vec; pitch: number; toePitch: number; planted: boolean; pivot: 'ball' | 'heel'; id: number};
export type Pose = {feet: [Foot, Foot]; hip: Vec; go: number; phase: number; swing: [number, number]; slope: number};

const cl = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const sm = (v: number) => {const u = cl(v); return u * u * u * (u * (u * 6 - 15) + 10);};
const rad = Math.PI / 180;

export const terrain = (st: Stair) => (z: number) => st.dir * st.rise * cl(Math.floor(z / st.run + 1e-6) + 1, 0, st.n) + (st.dir < 0 ? st.rise * st.n : 0);

type Hold = {side: 0 | 1; z: number; y: number; land: number; lift: number; landP: number; liftP: number; id: number};
const HZ = 120;

const gauss = (a: number[], sigma: number) => {
  const r = Math.ceil(sigma * 3), w = Array.from({length: 2 * r + 1}, (_, i) => Math.exp(-0.5 * ((i - r) / sigma) ** 2));
  const s = w.reduce((p, c) => p + c, 0);
  return a.map((_, i) => w.reduce((p, c, k) => p + c * a[cl(i + k - r, 0, a.length - 1)], 0) / s);
};

export const makePlan = (st: Stair, b: Body, o: {step?: number; stand?: number; end?: number} = {}) => {
  const T = o.step ?? 0.56, stand = o.stand ?? 0.4, SW = 0.74 * T, ground = terrain(st);
  const on = (i: number) => (i - 0.5) * st.run + (b.heel - b.toe) / 2; // i段目の踏み面の真ん中に足を置く
  const flat = 0.36;
  const zs = [on(0) - flat, ...Array.from({length: st.n + 1}, (_, i) => on(i)), on(st.n) + flat, on(st.n) + flat];
  const z0 = on(0) - 2 * flat;
  const holds: Hold[] = [0, 1].map((side) => ({side: side as 0 | 1, z: z0, y: ground(z0), land: -1, lift: 1e9, landP: 0, liftP: 0, id: side}));
  zs.forEach((z, k) => {
    const side = (k % 2) as 0 | 1, land = stand + SW + k * T, y = ground(z);
    const prev = [...holds].reverse().find((h) => h.side === side)!;
    prev.lift = land - SW;
    const dy = y - prev.y;
    const last = k === zs.length - 1;
    prev.liftP = (last ? 20 : dy < -0.01 ? 40 : 34) * rad;
    const onStair = k >= 2 && k <= st.n + 1;
    holds.push({side, z, y, land, lift: 1e9, landP: (last ? 0 : onStair ? (st.dir < 0 ? 20 : 0) : -13) * rad, liftP: 0, id: k + 2});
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
      const lead = dy > 0.01 ? sm((u - 0.14) / 0.86) : dy < -0.01 ? sm(u / 0.88) : sm(u);
      const back = dy > 0.01 ? -0.035 * Math.sin(Math.PI * cl(u / 0.45)) : 0;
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
    keys.push([h.land + (T + SW) / 2 - SW / 2 + 0.02, h.z + mid, (h.side ? -1 : 1) * 0.03]);
  });
  keys[keys.length - 1][2] = 0;
  keys.push([total + 1, zs[zs.length - 1] + mid, 0]);
  const lerpKeys = (t: number, c: 1 | 2) => {
    const i = cl(keys.findIndex((k) => k[0] > t) - 1, 0, keys.length - 2);
    const u = cl((t - keys[i][0]) / (keys[i + 1][0] - keys[i][0]));
    return keys[i][c] + (keys[i + 1][c] - keys[i][c]) * (c === 2 ? sm(u) : u);
  };
  const ts = Array.from({length: M}, (_, i) => i / HZ);
  const lean = st.dir > 0 ? 0.015 : -0.03;
  const go = gauss(ts.map((t) => (t > stand && t < total - (o.end ?? 0.6) - 0.1 ? 1 : 0)), 0.13 * HZ);
  const hz = gauss(ts.map((t) => lerpKeys(t, 1)), 0.1 * HZ).map((v, i) => v + lean * go[i]);
  const hx = gauss(ts.map((t) => lerpKeys(t, 2)), 0.06 * HZ);
  const L = go.map((g) => (b.thigh + b.shin) * (0.9965 - 0.0055 * g)); // 立ち姿ではほぼ伸ばし、歩く間は少しゆるめる
  const reach = ts.map((t, i) => Math.min(...([0, 1] as const).map((s) => {
    const a = footAt(s, t).ankle, dx = a[0] - ((s ? -1 : 1) * b.hipSide + hx[i]), dz = a[2] - hz[i];
    return a[1] + Math.sqrt(Math.max(0.05, L[i] * L[i] - dx * dx - dz * dz));
  })));
  const w = Math.round(0.09 * HZ);
  const low = reach.map((_, i) => Math.min(...reach.slice(Math.max(0, i - w), i + w + 1)));
  const hy = gauss(low, 0.06 * HZ).map((v, i) => Math.min(v, reach[i]) + b.hipDrop);
  const slope = gauss(ts.map((t) => ((t > stand + T && t < stand + (st.n + 1.5) * T) ? st.dir : 0)), 0.2 * HZ);
  const sw = ([0, 1] as const).map((s) => gauss(ts.map((t, i) => footAt(s, t).ankle[2] - hz[i]), 0.05 * HZ));
  const firstL = steps[0].land;

  const at = (t: number): Pose => {
    const u = cl(t * HZ, 0, M - 2), i = Math.floor(u), k = u - i, l = (a: number[]) => a[i] + (a[i + 1] - a[i]) * k;
    return {feet: [footAt(0, t), footAt(1, t)], hip: [l(hx), l(hy), l(hz)], go: l(go), phase: (t - firstL) / (2 * T), swing: [l(sw[0]), l(sw[1])], slope: l(slope)};
  };
  return {at, total, ground, holds};
};

// 2本の骨の曲げ：股関節 h から足首 a へ、膝を前へ
export const knee = (h: Vec, a: Vec, l1: number, l2: number, out = 0): Vec => {
  const d: Vec = [a[0] - h[0], a[1] - h[1], a[2] - h[2]], len = Math.min(Math.hypot(...d), (l1 + l2) * 0.9995), k = Math.hypot(...d);
  const n = d.map((v) => v / k) as Vec, pole: Vec = [out, 0, 1], q = pole[0] * n[0] + pole[1] * n[1] + pole[2] * n[2];
  const p = pole.map((v, i) => v - q * n[i]) as Vec, pl = Math.hypot(...p);
  const x = (l1 * l1 - l2 * l2 + len * len) / (2 * len), y = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  return h.map((v, i) => v + n[i] * x + (p[i] / pl) * y) as Vec;
};
