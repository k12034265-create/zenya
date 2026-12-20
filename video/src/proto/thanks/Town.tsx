// 「ありがとう」の回の町：わが家（部屋）・17の住宅区画（100軒）・電線と変電所・小さなデータセンター・記録庫（郵便局）・カフェ・仕事場・大学と図書館・線路と電車・向こうの通り（米国）。
// 同じ世界のミニチュアに見えるよう、外壁は粘土、屋根は素焼き、道は砂利色にそろえる。家は InstancedMesh で軽く描く。
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {C, V3, mat, emat, rgeo, rnd, RB, Blob, Bird, Cloud, Silhouette, Block, ctex, font, cl, sm, ip, Sign, paperTex} from './Kit';

// ---- 配置 ----
export const ROAD_W = 6;
export const BLK_W = 24, BLK_D = 18;
export const COLS = [-60, -30, 0, 30, 60];
export const ROWS = [-22, -46, -70, -94];
// 区画の役目：住宅以外の区画
export const ARCH_AT: V3 = [30, 0, -22];   // 記録庫（郵便局）
export const CAFE_AT: V3 = [-30, 0, -22];  // カフェ
export const OFFICE_AT: V3 = [-60, 0, -70]; // 仕事場
export const SUB_AT: V3 = [-98, 0, -40];   // 変電所
export const DC_AT: V3 = [-112, 0, -66];   // 小さなデータセンター
export const UNIV_AT: V3 = [104, 0, -52];  // 大学と図書館
export const TRACK_Z = -112;               // 線路
export const US_Z = -132;                  // 向こうの通り（米国の調査）
export const STREET_Z = -9;                // わが家の前の通り
const special = (x: number, z: number) => (x === ARCH_AT[0] && z === ARCH_AT[2]) || (x === CAFE_AT[0] && z === CAFE_AT[2]) || (x === OFFICE_AT[0] && z === OFFICE_AT[2]);

export type HouseDef = {p: V3; w: number; d: number; h: number; roof: string; wall: string; blk: number; idx: number};
export const HOUSES: HouseDef[] = (() => {
  const out: HouseDef[] = [];
  let blk = 0, idx = 0;
  for (const z of ROWS) for (const x of COLS) {
    if (special(x, z)) continue;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) {
      if (idx >= 100) continue;
      if (blk === 16 && j === 1 && i > 0) continue; // 17区画で100軒
      const s = blk * 7 + j * 3 + i;
      const w = 5 + rnd(s) * 1.6, d = 4.6 + rnd(s + 3) * 1.2, h = 3.6 + rnd(s + 5) * 2.2;
      out.push({p: [x + (i - 1) * 7.6 + (rnd(s + 1) - 0.5) * 0.8, 0, z + (j - 0.5) * 8.4 + 1.2], w, d, h, roof: C.roofs[(s * 5) % C.roofs.length], wall: C.walls[(s * 3) % C.walls.length], blk, idx});
      idx++;
    }
    blk++;
  }
  return out;
})();
// 割合の家（決めた順で選ぶ：区画をまたいで散らばる）
const order = HOUSES.map((h, i) => ({i, k: rnd(i * 31 + 7)})).sort((a, b) => a.k - b.k).map((o) => o.i);
export const SET43 = new Set(order.slice(0, 43));
export const SET18 = new Set(order.slice(0, 18));
export const SET17 = new Set(order.slice(83, 100));

// ---- 家（まとめて描く） ----
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3(), tmpC = new THREE.Color();
// 切妻屋根：底の高さ0・棟の高さ1・奥行き±0.5・x方向に長さ1
const prism = (() => { const g = new THREE.CylinderGeometry(1, 1, 1, 3, 1); g.rotateZ(Math.PI / 2); g.rotateX(-Math.PI / 2); g.translate(0, 0.5, 0); g.scale(1, 1 / 1.5, 0.5 / 0.866); return g; })();
const boxG = new THREE.BoxGeometry(1, 1, 1);
const planeG = new THREE.PlaneGeometry(1, 1);
const sphG = new THREE.SphereGeometry(1, 12, 10);
// lit(i): 0..1 窓の明かり、col(i): 窓の色（省略で暖色）
export const Houses: React.FC<{lit: (i: number) => number; tint?: (i: number) => string | null; night?: number; list?: HouseDef[]}> = ({lit, tint, night = 0, list = HOUSES}) => {
  const lan = useRef<THREE.InstancedMesh>(null), body = useRef<THREE.InstancedMesh>(null), roof = useRef<THREE.InstancedMesh>(null), win = useRef<THREE.InstancedMesh>(null), door = useRef<THREE.InstancedMesh>(null), sh = useRef<THREE.InstancedMesh>(null);
  const n = list.length;
  useLayoutEffect(() => {
    list.forEach((h, i) => {
      tmpQ.identity();
      body.current!.setMatrixAt(i, tmpM.compose(tmpP.set(h.p[0], h.h / 2, h.p[2]), tmpQ, tmpS.set(h.w, h.h, h.d)));
      body.current!.setColorAt(i, tmpC.set(h.wall));
      roof.current!.setMatrixAt(i, tmpM.compose(tmpP.set(h.p[0], h.h, h.p[2]), tmpQ, tmpS.set(h.w * 1.1, h.d * 0.42, h.d * 1.16)));
      roof.current!.setColorAt(i, tmpC.set(h.roof));
      door.current!.setMatrixAt(i, tmpM.compose(tmpP.set(h.p[0] + h.w * 0.28, 0.95, h.p[2] + h.d / 2 + 0.02), tmpQ, tmpS.set(0.95, 1.9, 1)));
      door.current!.setColorAt(i, tmpC.set(C.woodDark));
      tmpQ.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
      sh.current!.setMatrixAt(i, tmpM.compose(tmpP.set(h.p[0] - 0.4, 0.03, h.p[2] - 0.3), tmpQ, tmpS.set(h.w * 1.35, h.d * 1.35, 1)));
    });
    [body, roof, door, sh].forEach((r) => { r.current!.instanceMatrix.needsUpdate = true; if (r.current!.instanceColor) r.current!.instanceColor.needsUpdate = true; });
  }, [list]);
  // 窓：家ごとに2つ（1階・2階）。明かりは毎コマ
  useLayoutEffect(() => {
    list.forEach((h, i) => {
      const L = cl(lit(h.idx));
      const tc = tint ? tint(h.idx) : null;
      for (let k = 0; k < 2; k++) {
        const j = i * 2 + k;
        tmpQ.identity();
        win.current!.setMatrixAt(j, tmpM.compose(tmpP.set(h.p[0] - h.w * 0.2 + (k ? 0 : 0), k ? h.h * 0.72 : 1.45, h.p[2] + h.d / 2 + 0.03), tmpQ, tmpS.set(1.7, 1.2, 1)));
        const off = new THREE.Color(night > 0.5 ? '#2a3046' : '#7d93a6');
        const on = new THREE.Color(tc ?? '#ffc04a');
        tmpC.copy(off).lerp(on, L);
        if (L > 0.01) tmpC.multiplyScalar(1 + 0.9 * L);
        win.current!.setColorAt(j, tmpC);
      }
    });
    win.current!.instanceMatrix.needsUpdate = true;
    win.current!.instanceColor!.needsUpdate = true;
    // 明かりの点いた家の玄関の灯（上からも見える）
    list.forEach((h, i) => {
      const L = cl(lit(h.idx)); const tc = tint ? tint(h.idx) : null;
      tmpQ.identity();
      const sc = L > 0.02 ? 0.55 * L : 0.0001;
      lan.current!.setMatrixAt(i, tmpM.compose(tmpP.set(h.p[0] + h.w * 0.28 + 0.9, 2.5, h.p[2] + h.d / 2 + 0.5), tmpQ, tmpS.set(sc, sc, sc)));
      lan.current!.setColorAt(i, tmpC.set(tc ?? '#ffc04a').multiplyScalar(1.5));
    });
    lan.current!.instanceMatrix.needsUpdate = true;
    lan.current!.instanceColor!.needsUpdate = true;
  });
  const shTex = useMemo(() => ctex('hshade', 128, 128, (g) => { g.filter = 'blur(12px)'; g.fillStyle = '#000'; g.fillRect(22, 22, 84, 84); }), []);
  return (
    <group>
      <instancedMesh ref={sh} args={[planeG, undefined, n]} userData={{lintSkip: true, shadow: true}} renderOrder={1}>
        <meshBasicMaterial map={shTex} transparent opacity={0.28} depthWrite={false} />
      </instancedMesh>
      <instancedMesh ref={body} args={[boxG, undefined, n]} name="houses"><meshStandardMaterial roughness={0.95} /></instancedMesh>
      <instancedMesh ref={roof} args={[prism, undefined, n]} userData={{lintSkip: true}}><meshStandardMaterial roughness={0.9} /></instancedMesh>
      <instancedMesh ref={door} args={[planeG, undefined, n]} userData={{lintSkip: true}}><meshStandardMaterial roughness={0.9} /></instancedMesh>
      <instancedMesh ref={win} args={[planeG, undefined, n * 2]} userData={{lintSkip: true}}><meshBasicMaterial toneMapped={false} /></instancedMesh>
      <instancedMesh ref={lan} args={[sphG, undefined, n]} userData={{lintSkip: true}}><meshBasicMaterial toneMapped={false} /></instancedMesh>
    </group>
  );
};

// ---- 木（まとめて） ----
const TREES: V3[] = (() => {
  const out: V3[] = [];
  for (const z of ROWS) for (const x of COLS) for (let k = 0; k < 3; k++) out.push([x + (k - 1) * 9 + 3, 0, z - BLK_D / 2 + 1.2]);
  for (let i = 0; i < 40; i++) out.push([-150 + rnd(i) * 300, 0, -150 - rnd(i + 5) * 40]);
  for (let i = 0; i < 24; i++) out.push([(i % 2 ? -1 : 1) * (80 + rnd(i + 2) * 70), 0, -10 - rnd(i + 9) * 100]);
  return out.filter((p) => !(Math.abs(p[0] - SUB_AT[0]) < 14 && Math.abs(p[2] - SUB_AT[2]) < 12) && !(Math.abs(p[0] - DC_AT[0]) < 16 && Math.abs(p[2] - DC_AT[2]) < 14) && !(Math.abs(p[0] - UNIV_AT[0]) < 30 && Math.abs(p[2] - UNIV_AT[2]) < 22) && Math.abs(p[2] - TRACK_Z) > 5);
})();
const cylG = new THREE.CylinderGeometry(1, 1, 1, 10);
export const Trees: React.FC<{t: number}> = ({t}) => {
  const top = useRef<THREE.InstancedMesh>(null), trunk = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    TREES.forEach((p, i) => {
      const s = 1.6 + rnd(i * 3) * 1.2;
      tmpQ.identity();
      trunk.current!.setMatrixAt(i, tmpM.compose(tmpP.set(p[0], 1.1, p[2]), tmpQ, tmpS.set(0.28, 2.2, 0.28)));
      top.current!.setMatrixAt(i, tmpM.compose(tmpP.set(p[0], 2.2 + s * 0.8, p[2]), tmpQ.setFromEuler(new THREE.Euler(0, 0, Math.sin(t * 0.8 + i) * 0.03)), tmpS.set(s, s * 1.15, s)));
      top.current!.setColorAt(i, tmpC.set(i % 3 ? '#7fa06a' : '#6f9460'));
    });
    trunk.current!.instanceMatrix.needsUpdate = true; top.current!.instanceMatrix.needsUpdate = true; top.current!.instanceColor!.needsUpdate = true;
  });
  return (
    <group userData={{lintSkip: true}}>
      <instancedMesh ref={trunk} args={[cylG, mat(C.woodDark), TREES.length]} userData={{lintSkip: true}} />
      <instancedMesh ref={top} args={[sphG, undefined, TREES.length]} userData={{lintSkip: true}}><meshStandardMaterial roughness={0.95} /></instancedMesh>
    </group>
  );
};

// ---- 地面と道 ----
export const Ground: React.FC<{night?: number}> = ({night = 0}) => {
  const g = new THREE.Color(C.grass).lerp(new THREE.Color('#2c3a3a'), night * 0.7).getStyle();
  const r = new THREE.Color(C.road).lerp(new THREE.Color('#3b3f4e'), night * 0.7).getStyle();
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, -60]} material={mat(g, 1)} userData={{lintSkip: true}}><planeGeometry args={[900, 700]} /></mesh>
      {/* 横の道 */}
      {[STREET_Z, ...ROWS.slice(1).map((z) => z + BLK_D / 2 + 3), ROWS[3] - BLK_D / 2 - 3].map((z, i) => (
        <mesh key={'h' + i} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.0, z]} material={mat(r, 1)} userData={{lintSkip: true}}><planeGeometry args={[260, ROAD_W]} /></mesh>
      ))}
      {/* 縦の道 */}
      {[-75, -45, -15, 15, 45, 75].map((x, i) => (
        <mesh key={'v' + i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.005, -60]} material={mat(r, 1)} userData={{lintSkip: true}}><planeGeometry args={[ROAD_W, 112]} /></mesh>
      ))}
      {/* 線路の砂利と枕木・レール */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, TRACK_Z]} material={mat('#a59a8c', 1)} userData={{lintSkip: true}}><planeGeometry args={[700, 4.2]} /></mesh>
      {[-0.75, 0.75].map((z) => (
        <mesh key={z} position={[0, 0.12, TRACK_Z + z]} material={mat('#6b625a', 0.6)} userData={{lintSkip: true}}><boxGeometry args={[700, 0.14, 0.12]} /></mesh>
      ))}
      <Sleepers />
      {/* 向こうの通り */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[40, 0.006, US_Z]} material={mat(r, 1)} userData={{lintSkip: true}}><planeGeometry args={[260, 7]} /></mesh>
    </group>
  );
};
const Sleepers: React.FC = () => {
  const ref = useRef<THREE.InstancedMesh>(null);
  const N = 300;
  useLayoutEffect(() => {
    for (let i = 0; i < N; i++) { tmpQ.identity(); ref.current!.setMatrixAt(i, tmpM.compose(tmpP.set(-345 + i * 2.3, 0.05, TRACK_Z), tmpQ, tmpS.set(0.4, 0.08, 2.4))); }
    ref.current!.instanceMatrix.needsUpdate = true;
  }, []);
  return <instancedMesh ref={ref} args={[boxG, mat('#7a5a40'), N]} userData={{lintSkip: true}} />;
};

// ---- 空（時間帯：0朝 1昼 2夕 3夜 4夜明け前） ----
const SKY = [['#bfe0f2', '#fff1d8'], ['#a9d3ef', '#eef6fb'], ['#e9b48a', '#f8dcb0'], ['#141a33', '#2a2c4a'], ['#283458', '#d9a38a']];
export const skyCols = (tod: number) => {
  const i = Math.floor(tod), k = tod - i;
  const a = SKY[Math.min(i, 4)], b = SKY[Math.min(i + 1, 4)];
  return [new THREE.Color(a[0]).lerp(new THREE.Color(b[0]), k), new THREE.Color(a[1]).lerp(new THREE.Color(b[1]), k)];
};
export const Sky: React.FC<{tod: number}> = ({tod}) => {
  const [top, hor] = skyCols(tod);
  const tex = useMemo(() => ctex('skygrad' + top.getHexString() + hor.getHexString(), 4, 256, (g) => {
    const r = g.createLinearGradient(0, 0, 0, 256); r.addColorStop(0, '#' + top.getHexString()); r.addColorStop(0.62, '#' + hor.getHexString()); r.addColorStop(1, '#' + hor.getHexString());
    g.fillStyle = r; g.fillRect(0, 0, 4, 256);
  }), [top.getHexString(), hor.getHexString()]);
  return (
    <mesh userData={{lintSkip: true}} renderOrder={-10}>
      <sphereGeometry args={[600, 24, 16]} />
      <meshBasicMaterial map={tex} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
  );
};
export const Lights: React.FC<{tod: number}> = ({tod}) => {
  const night = cl(ip(tod, [2, 3, 3.6, 4], [0, 1, 1, 0.75]));
  const eve = cl(ip(tod, [1, 2, 3], [0, 1, 0]));
  return (
    <>
      <hemisphereLight args={[new THREE.Color('#fff4e2').lerp(new THREE.Color('#5a6a9a'), night), new THREE.Color('#b99a7a').lerp(new THREE.Color('#202638'), night), 1.15 - 0.75 * night]} />
      <directionalLight position={[40, 60, 30]} intensity={(1.6 - 1.35 * night) * (1 - 0.2 * eve)} color={new THREE.Color('#fff0d6').lerp(new THREE.Color('#ffb070'), eve).lerp(new THREE.Color('#9fb0ff'), night)} />
      <ambientLight intensity={0.15} />
    </>
  );
};

// ---- 電柱と電線 ----
export const POLES: V3[] = (() => {
  const out: V3[] = [];
  for (let x = 6; x >= -96; x -= 12) out.push([x, 0, STREET_Z - 3.6]);
  out.push([-96, 0, -24]);
  return out;
})();
export const POLE_H = 8;
const sag = (a: V3, b: V3, s = 0.6, n = 14) => {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const k = i / n; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - Math.sin(Math.PI * k) * s, a[2] + (b[2] - a[2]) * k)); }
  return pts;
};
// わが家の屋根 → 電柱 → … → 変電所 の一筆の電線（ブロックがこの上を滑る）
export const HOME_TAP: V3 = [2.2, 3.1, -2.7];
export const WIRE_PATH: THREE.Vector3[] = (() => {
  const tops: V3[] = [HOME_TAP, ...POLES.map((p) => [p[0], POLE_H - 0.4, p[2]] as V3), [SUB_AT[0] + 2, 6.2, SUB_AT[2] + 5]];
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < tops.length - 1; i++) { const seg = sag(tops[i], tops[i + 1], i === 0 ? 0.3 : 0.55); if (i) seg.shift(); pts.push(...seg); }
  return pts;
})();
export const wireCurve = new THREE.CatmullRomCurve3(WIRE_PATH);
export const Wires: React.FC = () => {
  const geos = useMemo(() => [0, 0.5, -0.5].map((o) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(WIRE_PATH.map((p, i) => new THREE.Vector3(p.x, p.y + (i < 15 ? 0 : o * 0.0), p.z + (i < 15 ? 0 : o)))), 600, 0.035, 5, false)), []);
  return (
    <group userData={{lintSkip: true}}>
      {POLES.map((p, i) => (
        <group key={i} position={p}>
          <mesh position={[0, POLE_H / 2, 0]} material={mat('#9a8f84', 0.9)} userData={{lintSkip: true}}><cylinderGeometry args={[0.16, 0.2, POLE_H, 10]} /></mesh>
          <mesh position={[0, POLE_H - 0.45, 0]} material={mat(C.woodDark)} userData={{lintSkip: true}}><boxGeometry args={[0.2, 0.16, 1.6]} /></mesh>
        </group>
      ))}
      {geos.map((g, i) => <mesh key={i} geometry={g} material={mat('#3a3434', 0.8)} userData={{lintSkip: true}} />)}
    </group>
  );
};

// ---- 電車（線路の上を x 方向に走る） ----
export const Train: React.FC<{x: number; night?: number; cars?: number}> = ({x, night = 0, cars = 4}) => (
  <group position={[x, 0.2, TRACK_Z]}>
    {Array.from({length: cars}, (_, i) => (
      <group key={i} position={[-i * 13.2, 0, 0]}>
        <mesh geometry={rgeo(12.6, 3.4, 3.0, 0.5)} position={[0, 2.0, 0]} material={mat(i === 0 ? '#e8d6b4' : '#efe2c8', 0.8)} name="train" />
        <mesh geometry={rgeo(12.62, 0.5, 3.02, 0.2)} position={[0, 1.15, 0]} material={mat('#5f8a6a', 0.8)} userData={{lintSkip: true}} />
        {Array.from({length: 5}, (_, k) => (
          <mesh key={k} position={[-4.6 + k * 2.3, 2.5, 1.52]} material={night > 0.5 ? emat('#ffd58a', 1.1) : mat('#6f8aa0', 0.3)} userData={{lintSkip: true}}><planeGeometry args={[1.6, 1.0]} /></mesh>
        ))}
        {[-4.2, 4.2].map((w) => <mesh key={w} position={[w, 0.25, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat('#4a4440', 0.7)} userData={{lintSkip: true}}><cylinderGeometry args={[0.45, 0.45, 2.7, 14]} /></mesh>)}
      </group>
    ))}
  </group>
);

// ---- 洗濯物（ひもに4枚、風で揺れる） ----
export const Laundry: React.FC<{at: V3; rotY?: number; t: number; w?: number}> = ({at, rotY = 0, t, w = 3.2}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    {[-w / 2, w / 2].map((x) => <mesh key={x} position={[x, 0.9, 0]} material={mat('#8a7a6a')} name="laundryPole"><cylinderGeometry args={[0.04, 0.05, 1.8, 8]} /></mesh>)}
    <mesh position={[0, 1.75, 0]} rotation={[0, 0, Math.PI / 2]} material={mat('#eee')} userData={{lintSkip: true}}><cylinderGeometry args={[0.008, 0.008, w, 4]} /></mesh>
    {['#f3f0e6', '#8fb3d0', '#e9b8a0', '#f3f0e6'].map((c, i) => (
      <group key={i} position={[-w / 2 + 0.55 + i * ((w - 1.1) / 3), 1.75, 0]} rotation={[Math.sin(t * 2.1 + i * 1.3) * 0.25 + 0.12, 0, 0]}>
        <mesh position={[0, -0.32, 0]} material={new THREE.MeshStandardMaterial({color: c, roughness: 1, side: THREE.DoubleSide})} userData={{lintSkip: true}}><planeGeometry args={[0.5, 0.62]} /></mesh>
      </group>
    ))}
  </group>
);

// ---- 自転車（車輪がまわる） ----
export const Bike: React.FC<{at: V3; rotY?: number; spin: number; c?: string; basket?: React.ReactNode}> = ({at, rotY = 0, spin, c = '#4f7a8a', basket}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <Blob at={[0, 0, 0]} w={1.7} d={0.5} o={0.22} />
    {[-0.55, 0.55].map((x) => (
      <group key={x} position={[x, 0.36, 0]} rotation={[0, 0, -spin]}>
        <mesh material={mat('#3a3434', 0.7)} name="wheel"><torusGeometry args={[0.33, 0.035, 8, 24]} /></mesh>
        <mesh rotation={[0, 0, 0]} material={mat('#aaa', 0.5)} userData={{lintSkip: true}}><boxGeometry args={[0.62, 0.02, 0.02]} /></mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} material={mat('#aaa', 0.5)} userData={{lintSkip: true}}><boxGeometry args={[0.62, 0.02, 0.02]} /></mesh>
      </group>
    ))}
    <mesh position={[0, 0.55, 0]} rotation={[0, 0, 0.35]} material={mat(c, 0.6)} userData={{lintSkip: true}}><boxGeometry args={[1.0, 0.05, 0.05]} /></mesh>
    <mesh position={[-0.12, 0.62, 0]} rotation={[0, 0, -1.0]} material={mat(c, 0.6)} userData={{lintSkip: true}}><boxGeometry args={[0.6, 0.05, 0.05]} /></mesh>
    <mesh position={[0.5, 0.95, 0]} material={mat('#3a3434')} userData={{lintSkip: true}}><boxGeometry args={[0.06, 0.06, 0.5]} /></mesh>
    <mesh position={[-0.3, 0.9, 0]} material={mat('#3a3434')} userData={{lintSkip: true}}><boxGeometry args={[0.24, 0.05, 0.12]} /></mesh>
    {basket && <group position={[0.68, 0.82, 0]}>{basket}</group>}
  </group>
);

// ---- 郵便受け（旗が上がる。米国式） ----
export const Mailbox: React.FC<{at: V3; rotY?: number; flag: number; c?: string}> = ({at, rotY = 0, flag, c = '#5a6a7a'}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <Blob at={[0, 0, 0]} w={0.5} d={0.5} o={0.25} />
    <mesh position={[0, 0.5, 0]} material={mat(C.woodDark)} name="mailPost"><boxGeometry args={[0.1, 1.0, 0.1]} /></mesh>
    <mesh position={[0, 1.12, 0]} rotation={[Math.PI / 2, 0, 0]} material={mat(c, 0.7)} userData={{lintSkip: true}}><cylinderGeometry args={[0.18, 0.18, 0.55, 14, 1, false, 0, Math.PI]} /></mesh>
    <mesh position={[0, 1.04, 0]} material={mat(c, 0.7)} userData={{lintSkip: true}}><boxGeometry args={[0.36, 0.16, 0.55]} /></mesh>
    <group position={[0.2, 1.05, 0.05]} rotation={[0, 0, -Math.PI / 2 + (Math.PI / 2) * cl(flag)]}>
      <mesh position={[0, 0.17, 0]} material={mat('#d0503a', 0.7)} userData={{lintSkip: true}}><boxGeometry args={[0.03, 0.34, 0.03]} /></mesh>
      <mesh position={[0, 0.28, 0.07]} material={mat('#d0503a', 0.7)} userData={{lintSkip: true}}><boxGeometry args={[0.03, 0.12, 0.14]} /></mesh>
    </group>
  </group>
);

// ---- 店（シャッターが上がる）。kind で看板と中身 ----
export const Shop: React.FC<{at: V3; rotY?: number; open: number; awn?: string; label?: string; w?: number}> = ({at, rotY = 0, open, awn = '#c8714f', label, w = 6}) => {
  const tex = useMemo(() => (label ? paperTex('shop-' + label, label, {w: 512, h: 128, bg: '#f6ecd6', px: 64}) : null), [label]);
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <RB w={w} h={4.4} d={5} c="#efe2c8" shadow name="shop" />
      {/* 庇 */}
      <mesh position={[0, 3.0, 2.9]} rotation={[0.45, 0, 0]} material={mat(awn, 0.9)} userData={{lintSkip: true}}><boxGeometry args={[w * 0.92, 0.08, 1.4]} /></mesh>
      {/* 店の中（明るい） */}
      <mesh position={[0, 1.35, 2.51]} material={mat('#f8dfb0', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[w * 0.8, 2.5]} /></mesh>
      {/* シャッター（上へ巻き上がる） */}
      <mesh position={[0, 2.6 - 1.25 * (1 - cl(open)), 2.53]} scale={[1, Math.max(0.02, 1 - cl(open)), 1]} material={mat('#a8a49c', 0.7)} userData={{lintSkip: true}}><planeGeometry args={[w * 0.82, 2.5]} /></mesh>
      {tex && <mesh position={[0, 3.85, 2.52]}><planeGeometry args={[w * 0.6, w * 0.15]} /><meshStandardMaterial map={tex} roughness={0.95} /></mesh>}
    </group>
  );
};

// ---- 信号（色が変わる） ----
export const Signal: React.FC<{at: V3; rotY?: number; t: number; ph?: number}> = ({at, rotY = 0, t, ph = 0}) => {
  const s = ((t + ph) % 12) / 12;
  const which = s < 0.45 ? 0 : s < 0.55 ? 1 : 2;
  return (
    <group position={at} rotation={[0, rotY, 0]}>
      <mesh position={[0, 1.8, 0]} material={mat('#7a7470')} name="signalPole"><cylinderGeometry args={[0.07, 0.08, 3.6, 8]} /></mesh>
      <mesh geometry={rgeo(1.0, 0.36, 0.26, 0.08)} position={[0.3, 3.5, 0]} material={mat('#5a5652')} userData={{lintSkip: true}} />
      {['#5fbf7a', '#f0c050', '#e0604a'].map((c, i) => (
        <mesh key={i} position={[0.0 + i * 0.3, 3.5, 0.135]} material={which === i ? emat(c, 1.2) : mat('#3e3a38', 0.5)} userData={{lintSkip: true}}><circleGeometry args={[0.1, 14]} /></mesh>
      ))}
    </group>
  );
};

// ---- 変電所（柵・変圧器・碍子） ----
export const Substation: React.FC<{t: number; hum: number}> = ({t, hum}) => (
  <group position={SUB_AT}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} material={mat('#b9b2a6', 1)} userData={{lintSkip: true}}><planeGeometry args={[22, 18]} /></mesh>
    {[[-11, 0, 0, 18], [11, 0, 0, 18], [0, 0, -9, 22], [0, 0, 9, 22]].map(([x, , z, L], i) => (
      <mesh key={i} position={[x, 1.0, z]} rotation={[0, i < 2 ? Math.PI / 2 : 0, 0]} material={mat('#a89c8c', 0.8)} userData={{lintSkip: true}}><boxGeometry args={[L, 2.0, 0.06]} /></mesh>
    ))}
    {[-5, 0, 5].map((x, i) => (
      <group key={i} position={[x, 0, -2]}>
        <RB w={3.2} h={3.0} d={2.4} r={0.25} c="#9aa8a0" shadow name="transformer" />
        {[-0.8, 0, 0.8].map((z, k) => (
          <group key={k} position={[z, 3.0, 0]}>
            {[0, 1, 2, 3].map((q) => <mesh key={q} position={[0, 0.12 + q * 0.2, 0]} material={mat('#c9774f', 0.6)} userData={{lintSkip: true}}><cylinderGeometry args={[0.16, 0.16, 0.12, 12]} /></mesh>)}
          </group>
        ))}
        <mesh position={[0, 1.5, 1.23]} material={emat('#ffd58a', 0.6 + 0.6 * hum * (0.5 + 0.5 * Math.sin(t * 9 + i)))} userData={{lintSkip: true}}><circleGeometry args={[0.15, 12]} /></mesh>
      </group>
    ))}
    {[[-9, 5], [9, 5]].map(([x, z], i) => (
      <group key={i} position={[x, 0, z]}>
        <mesh position={[0, 3.5, 0]} material={mat('#8a8278')} userData={{lintSkip: true}}><boxGeometry args={[0.3, 7, 0.3]} /></mesh>
      </group>
    ))}
    <mesh position={[0, 6.8, 5]} material={mat('#8a8278')} userData={{lintSkip: true}}><boxGeometry args={[18.3, 0.3, 0.3]} /></mesh>
  </group>
);

// ---- 小さなデータセンター（木と粘土の温かい建物。大きな窓から棚が見える） ----
export const DataCenter: React.FC<{t: number; meter: number; spin: number}> = ({t, meter, spin}) => (
  <group position={DC_AT}>
    <RB w={20} h={7} d={12} r={0.4} c="#e9dcc4" shadow name="dc" />
    <mesh position={[0, 7.3, 0]} material={mat('#8a6a52', 0.9)} userData={{lintSkip: true}}><boxGeometry args={[20.6, 0.6, 12.6]} /></mesh>
    {/* 正面の大きな窓 */}
    <mesh position={[-3, 3.2, 6.02]} material={mat('#3b4252', 0.6)} userData={{lintSkip: true}}><planeGeometry args={[10, 4]} /></mesh>
    {Array.from({length: 4}, (_, i) => (
      <group key={i} position={[-6.6 + i * 2.4, 1.3, 5.2]}>
        <mesh geometry={rgeo(1.6, 3.6, 1.2, 0.1)} position={[0, 1.8, 0]} material={mat('#c8b49a', 0.8)} userData={{lintSkip: true}} />
        {Array.from({length: 6}, (_, k) => <mesh key={k} position={[-0.4 + ((k * 3 + i) % 4) * 0.25, 0.6 + k * 0.5, 0.61]} material={emat(((k + i + Math.floor(t * 4)) % 3) ? '#8fe0b0' : '#ffd58a', 0.9)} userData={{lintSkip: true}}><circleGeometry args={[0.05, 8]} /></mesh>)}
      </group>
    ))}
    {/* 外の電気メーター（針がまわる） */}
    <group position={[6.5, 3.4, 6.05]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mat('#f6ecd6', 0.8)} name="meter"><cylinderGeometry args={[1.25, 1.25, 0.1, 32]} /></mesh>
      <mesh position={[0, 0, 0.06]} material={mat('#3a2c22')} userData={{lintSkip: true}}><ringGeometry args={[1.08, 1.13, 40]} /></mesh>
      {Array.from({length: 12}, (_, i) => <mesh key={i} position={[Math.cos((i / 12) * 6.283) * 0.95, Math.sin((i / 12) * 6.283) * 0.95, 0.07]} rotation={[0, 0, (i / 12) * 6.283]} material={mat('#3a2c22')} userData={{lintSkip: true}}><planeGeometry args={[0.18, 0.04]} /></mesh>)}
      <group rotation={[0, 0, -spin]} position={[0, 0, 0.09]}>
        <mesh position={[0, 0.42, 0]} material={mat('#c8503a', 0.6)} userData={{lintSkip: true}}><boxGeometry args={[0.06, 0.85, 0.02]} /></mesh>
      </group>
      <mesh position={[0, 0, 0.1]} material={mat('#3a2c22')} userData={{lintSkip: true}}><circleGeometry args={[0.08, 12]} /></mesh>
    </group>
    {/* 屋上の室外機（ファンがまわる） */}
    {[-6, 0, 6].map((x, i) => (
      <group key={i} position={[x, 7.6, -2]}>
        <RB w={3} h={1.2} d={3} r={0.2} c="#cfc6b8" />
        <group position={[0, 1.22, 0]} rotation={[0, t * 6 + i, 0]}>
          {[0, 1, 2].map((q) => <mesh key={q} rotation={[-Math.PI / 2, 0, (q * 2 * Math.PI) / 3]} position={[0, 0.01, 0]} material={mat('#6a625a')} userData={{lintSkip: true}}><planeGeometry args={[0.3, 2.2]} /></mesh>)}
        </group>
      </group>
    ))}
  </group>
);

// ---- 記録庫（郵便局のような建物） ----
export const ArchiveHouse: React.FC<{door: number}> = ({door}) => {
  const tex = useMemo(() => paperTex('arch-sign', '記録庫', {w: 512, h: 160, bg: '#f6ecd6', px: 96, wt: 900}), []);
  return (
    <group position={ARCH_AT}>
      <RB w={18} h={7.5} d={11} r={0.4} c="#e7cfae" shadow name="archive" />
      <mesh position={[0, 7.5, 0]} material={mat('#b5654c')} userData={{lintSkip: true}} scale={[19.4, 3.4, 12]} geometry={prism} />
      <mesh position={[0, 5.9, 5.52]}><planeGeometry args={[6.4, 2.0]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
      {/* 入口の扉（左右に開く） */}
      {[-1, 1].map((q) => (
        <group key={q} position={[q * 1.8, 0, 5.52]} rotation={[0, q * (Math.PI / 2) * 0.85 * cl(door), 0]}>
          <mesh position={[-q * 0.9, 1.75, 0]} material={mat(C.woodDark, 0.8)} userData={{lintSkip: true}}><boxGeometry args={[1.8, 3.5, 0.1]} /></mesh>
        </group>
      ))}
      <mesh position={[0, 1.75, 5.49]} material={mat('#f3d9a8', 0.9)} userData={{lintSkip: true}}><planeGeometry args={[3.6, 3.5]} /></mesh>
      {[-6, 6].map((x) => <mesh key={x} position={[x, 3.4, 5.52]} material={mat('#7d93a6', 0.4)} userData={{lintSkip: true}}><planeGeometry args={[3, 2.4]} /></mesh>)}
      {/* 赤いポスト */}
      <group position={[-4.2, 0, 7.4]}>
        <Blob at={[0, 0, 0]} w={1} d={1} />
        <mesh position={[0, 0.9, 0]} material={mat('#c8503a', 0.7)} name="post"><cylinderGeometry args={[0.38, 0.38, 1.8, 18]} /></mesh>
        <mesh position={[0, 1.85, 0]} material={mat('#c8503a', 0.7)} userData={{lintSkip: true}}><sphereGeometry args={[0.4, 16, 8, 0, 6.283, 0, Math.PI / 2]} /></mesh>
      </group>
    </group>
  );
};

// ---- カフェ（外の席と大きな窓） ----
export const CafeHouse: React.FC<{t: number; open: number}> = ({t, open}) => (
  <group position={CAFE_AT}>
    <Shop at={[0, 0, 0]} open={open} awn="#6f8f6c" label="喫茶" w={12} />
    {[-3, 3].map((x, i) => (
      <group key={i} position={[x, 0, 6.2]}>
        <Blob at={[0, 0, 0]} w={1.3} d={1.3} />
        <mesh position={[0, 0.38, 0]} material={mat('#6b625a')} name="cafeLeg"><cylinderGeometry args={[0.05, 0.05, 0.76, 8]} /></mesh>
        <mesh position={[0, 0.78, 0]} material={mat(C.woodLight)} userData={{lintSkip: true}}><cylinderGeometry args={[0.55, 0.55, 0.05, 20]} /></mesh>
        <mesh position={[0.2, 0.86, 0]} material={mat('#f3f0e6')} userData={{lintSkip: true}}><cylinderGeometry args={[0.07, 0.06, 0.12, 12]} /></mesh>
      </group>
    ))}
    <Sign at={[7.2, 1.0, 4.2]} rot={[0, -0.3, 0]} w={1.0} h={1.4} tex={paperTex('cafe-board', '本日の\nコーヒー', {w: 256, h: 360, bg: '#33403a', fg: '#f6ecd6', px: 44})} />
  </group>
);

// ---- 仕事場（窓の多いビル） ----
export const OfficeHouse: React.FC<{lit: number}> = ({lit}) => (
  <group position={OFFICE_AT}>
    <RB w={16} h={14} d={12} r={0.5} c="#e6dccb" shadow name="office" />
    {Array.from({length: 12}, (_, i) => (
      <mesh key={i} position={[-5.4 + (i % 4) * 3.6, 3 + Math.floor(i / 4) * 3.8, 6.02]} material={lit > 0.5 && i % 3 !== 1 ? emat('#ffe2a0', 0.95) : mat('#7d93a6', 0.4)} userData={{lintSkip: true}}><planeGeometry args={[2.6, 2.2]} /></mesh>
    ))}
  </group>
);

// ---- 大学（時計塔つき）と図書館 ----
export const University: React.FC<{t: number}> = ({t}) => {
  const tex = useMemo(() => paperTex('univ-sign', '大学', {w: 256, h: 128, bg: '#f6ecd6', px: 80, wt: 900}), []);
  return (
    <group position={UNIV_AT}>
      <RB w={34} h={10} d={16} r={0.5} c="#e3c9a6" shadow name="univ" />
      <mesh position={[0, 10, 0]} material={mat('#8a5a4a')} userData={{lintSkip: true}} scale={[35, 4, 17.2]} geometry={prism} />
      <RB w={6} h={22} d={6} r={0.3} at={[0, 0, 5.5]} c="#ead6b6" name="tower" />
      <mesh position={[0, 24.5, 5.5]} material={mat('#8a5a4a')} userData={{lintSkip: true}}><coneGeometry args={[4.6, 5, 4]} /></mesh>
      <group position={[0, 18, 8.52]}>
        <mesh material={mat('#fbf6ea', 0.8)} userData={{lintSkip: true}}><circleGeometry args={[1.8, 32]} /></mesh>
        <mesh rotation={[0, 0, -t * 0.4]} position={[0, 0, 0.02]} material={mat('#3a2c22')} userData={{lintSkip: true}}><planeGeometry args={[0.12, 1.4]} /></mesh>
        <mesh rotation={[0, 0, -t * 0.033]} position={[0, 0, 0.03]} material={mat('#3a2c22')} userData={{lintSkip: true}}><planeGeometry args={[0.16, 0.9]} /></mesh>
      </group>
      <mesh position={[0, 12.5, 8.53]}><planeGeometry args={[4, 2]} /><meshStandardMaterial map={tex} roughness={0.9} /></mesh>
      {Array.from({length: 10}, (_, i) => (
        <mesh key={i} position={[-15 + i * 3.3 + (i >= 5 ? 3.3 : 0) - (i >= 5 ? 0 : 0), 5.2, 8.02]} material={mat('#7d93a6', 0.4)} userData={{lintSkip: true}}><planeGeometry args={[1.8, 3]} /></mesh>
      ))}
    </group>
  );
};

// ---- 向こうの通り（米国の調査）：ポーチのある家＋郵便受けの旗 ----
export const US_HOUSES = 15;
export const usHouseX = (i: number) => -16 + i * 8.4;
export const USStreet: React.FC<{flag: (i: number) => number; lantern: (i: number) => number; bunker: (i: number) => number; t: number}> = ({flag, lantern, bunker, t}) => {
  const flagTex = useMemo(() => ctex('usflag', 192, 120, (g) => {
    for (let i = 0; i < 7; i++) { g.fillStyle = i % 2 ? '#f6f0e6' : '#c0483a'; g.fillRect(0, (i * 120) / 7, 192, 120 / 7 + 1); }
    g.fillStyle = '#3a4a7a'; g.fillRect(0, 0, 84, 64);
    g.fillStyle = '#f6f0e6'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(10 + (i % 4) * 20, 12 + Math.floor(i / 4) * 20, 3, 0, 7); g.fill(); }
  }), []);
  return (
    <group position={[0, 0, US_Z]}>
      {Array.from({length: US_HOUSES}, (_, i) => {
        const x = usHouseX(i);
        const wall = ['#e9e0d0', '#d8e0e4', '#efe2c8', '#e4d2c0'][i % 4];
        const lt = lantern(i), bk = bunker(i);
        return (
          <group key={i} position={[x, 0, -7]}>
            <RB w={6.4} h={4.4} d={6} r={0.25} c={wall} shadow name="usHouse" />
            <mesh position={[0, 4.4, 0]} material={mat(['#6f7f8f', '#8a5a4a', '#5f6f5a'][i % 3])} userData={{lintSkip: true}} scale={[6.8, 2.4, 6.6]} geometry={prism} />
            {/* ポーチ */}
            <mesh position={[0, 0.15, 3.6]} material={mat(C.woodLight)} userData={{lintSkip: true}}><boxGeometry args={[5.6, 0.3, 1.4]} /></mesh>
            {[-2.6, 2.6].map((q) => <mesh key={q} position={[q, 1.6, 4.1]} material={mat('#f6f0e6')} userData={{lintSkip: true}}><cylinderGeometry args={[0.1, 0.1, 2.9, 8]} /></mesh>)}
            <mesh position={[0, 3.1, 3.7]} material={mat(['#6f7f8f', '#8a5a4a', '#5f6f5a'][i % 3])} userData={{lintSkip: true}}><boxGeometry args={[5.8, 0.15, 1.6]} /></mesh>
            {[-1.6, 1.6].map((q) => <mesh key={q} position={[q, 2.2, 3.02]} material={lt > 0.01 ? emat('#ffd58a', 0.6 + 0.5 * lt) : mat('#7d93a6', 0.4)} userData={{lintSkip: true}}><planeGeometry args={[1.3, 1.1]} /></mesh>)}
            <Mailbox at={[2.6, 0, 6.2]} flag={flag(i)} />
            {/* 反乱に備える家：土のうと長い影 */}
            {bk > 0.01 && (
              <group>
                {[-1.2, 0, 1.2].map((q, k) => <mesh key={k} geometry={rgeo(1.1, 0.45, 0.6, 0.2)} position={[q - 0.4, 0.225 + (k === 1 ? 0 : 0), 5.0]} scale={[1, cl(bk * 1.5 - k * 0.2), 1]} material={mat('#b8a27a', 1)} userData={{lintSkip: true}} />)}
                <mesh rotation={[-Math.PI / 2, 0, 0.5]} position={[-4.5 * bk, 0.04, 2 + 3 * bk]} material={new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.22 * bk, depthWrite: false})} userData={{lintSkip: true, shadow: true}}><planeGeometry args={[5, 10 * bk + 0.1]} /></mesh>
              </group>
            )}
          </group>
        );
      })}
      {/* 旗の竿 */}
      <group position={[-24, 0, 2]}>
        <mesh position={[0, 3.5, 0]} material={mat('#d8d0c4')} name="flagPole"><cylinderGeometry args={[0.07, 0.08, 7, 8]} /></mesh>
        <mesh position={[1.3, 6.2, 0]} rotation={[0, Math.sin(t * 1.5) * 0.15, 0]}><planeGeometry args={[2.4, 1.5]} /><meshStandardMaterial map={flagTex} roughness={0.9} side={THREE.DoubleSide} /></mesh>
      </group>
    </group>
  );
};
export {prism};
