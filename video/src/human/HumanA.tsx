// 階段テストA案：Three.js だけで組んだ人。骨格から毎コマ計算し、足は footplan の接地点に固定する。
// 脚・腕・胴は関節をまたぐ1枚の面で作るので、曲げてもすき間が出ない。
import React from 'react';
import * as THREE from 'three';
import {Body, Pose, Vec, knee} from './footplan';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const v = (a: Vec) => V(a[0], a[1], a[2]);
const X = V(1, 0, 0);
const cl = (n: number, a = 0, b = 1) => Math.min(b, Math.max(a, n));
const sm = (n: number) => {const u = cl(n); return u * u * (3 - 2 * u);};

export const BODY_A: Body = {heel: 0.18, toe: 0.075, ankleBack: 0.122, ankleH: 0.085, side: 0.085, hipSide: 0.085, hipDrop: 0.03, thigh: 0.375, shin: 0.365};

const M = (color: string, roughness = 0.85) => new THREE.MeshStandardMaterial({color, roughness, side: THREE.DoubleSide});
const MT = {skin: M('#e9b594', 0.7), tee: M('#eceae4', 0.9), jean: M('#4d6f9c', 0.95), jeanD: M('#43618a', 0.95), shoe: M('#8a5333', 0.6), sole: M('#e9dfcd', 0.8), hair: M('#2b2320', 0.7), dark: M('#2a1d1a', 0.4), lip: M('#b9695a', 0.8), white: M('#ffffff', 0.3)};

const ramp = (u: number, pts: [number, number][]) => {
  for (let i = 1; i < pts.length; i++) if (u <= pts[i][0]) {const k = sm((u - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * k;}
  return pts[pts.length - 1][1];
};

// ---- 断面をつないだ管 ----
type Ring = {c: THREE.Vector3; a: THREE.Vector3; b: THREE.Vector3; pow?: number}; // 中心・横の半径ベクトル・前の半径ベクトル
const SEG = 28;
const tube = (rings: Ring[], cap: [boolean, boolean] = [true, true]) => {
  const pos: number[] = [], idx: number[] = [], S = SEG;
  rings.forEach((r) => {
    for (let i = 0; i < S; i++) {
      const t = (i / S) * Math.PI * 2, e = 2 / (r.pow ?? 2), c = Math.cos(t), s = Math.sin(t);
      const x = Math.sign(c) * Math.abs(c) ** e, y = Math.sign(s) * Math.abs(s) ** e;
      pos.push(r.c.x + r.a.x * x + r.b.x * y, r.c.y + r.a.y * x + r.b.y * y, r.c.z + r.a.z * x + r.b.z * y);
    }
  });
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < S; i++) {
    const j = (i + 1) % S, a = k * S + i, b = k * S + j, c = a + S, d = b + S;
    idx.push(a, c, b, b, c, d);
  }
  ([[cap[0], 0], [cap[1], rings.length - 1]] as [boolean, number][]).forEach(([on, k]) => {
    if (!on) return;
    const n = pos.length / 3, c = rings[k].c;
    pos.push(c.x, c.y, c.z);
    for (let i = 0; i < S; i++) {const j = (i + 1) % S; k ? idx.push(n, k * S + j, k * S + i) : idx.push(n, i, j);}
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};
// 3点（付け根・関節・先）を通る手足。関節は丸く曲げる
const limb = (p: [THREE.Vector3, THREE.Vector3, THREE.Vector3], side: THREE.Vector3, rad: (u: number) => [number, number], o: {from?: number; to?: number; bend?: number; n?: number; dome?: [boolean, boolean]} = {}) => {
  const [a, k, b] = p, r = o.bend ?? 0.085, d1 = k.clone().sub(a), d2 = b.clone().sub(k), l1 = d1.length(), l2 = d2.length();
  const k1 = k.clone().addScaledVector(d1, -r / l1), k2 = k.clone().addScaledVector(d2, r / l2);
  const at = (s: number) => {
    if (s < l1 - r) return a.clone().addScaledVector(d1, s / l1);
    if (s > l1 + r) return k.clone().addScaledVector(d2, (s - l1) / l2);
    const u = (s - l1 + r) / (2 * r);
    return k1.clone().multiplyScalar((1 - u) ** 2).addScaledVector(k, 2 * u * (1 - u)).addScaledVector(k2, u * u);
  };
  const n = o.n ?? 30, f = (o.from ?? 0) * (l1 + l2), t = (o.to ?? 1) * (l1 + l2);
  const ring = (s: number, k = 1, off = 0): Ring => {
    const c = at(s), tan = at(s + 0.004).sub(at(s - 0.004)).normalize();
    const sd = side.clone().addScaledVector(tan, -side.dot(tan)).normalize(), fr = sd.clone().cross(tan).normalize();
    const [rx, rz] = rad(s / (l1 + l2));
    return {c: c.addScaledVector(tan, off * rx), a: sd.multiplyScalar(rx * k), b: fr.multiplyScalar(rz * k)};
  };
  const rings = Array.from({length: n + 1}, (_, i) => ring(f + ((t - f) * i) / n));
  // 端を丸く閉じる（肩・股・手首）
  const round = (s: number, d: number) => [0.98, 0.9, 0.75, 0.55, 0.3].map((e) => ring(s, Math.sqrt(1 - e * e), d * e));
  if (o.dome?.[0]) rings.unshift(...round(f, -1));
  if (o.dome?.[1]) rings.push(...round(t, 1).reverse());
  return tube(rings);
};

// ---- 靴：拇指球を原点に、つま先側だけ別に曲がる ----
const shoeRings = (pitch: number, toe: number, f: number, lo: (u: number) => number, hi: (u: number) => number, w: (u: number) => number) => {
  const B = BODY_A, N = 26;
  return tube(Array.from({length: N + 1}, (_, i) => {
    const u = i / N, e = 0.5 - 0.5 * Math.cos(Math.PI * u), z = -B.heel + (B.heel + B.toe) * e; // 端を細かく
    const end = Math.sqrt(Math.max(0.0004, 1 - Math.abs(2 * e - 1) ** 7));
    const y0 = lo(e), y1 = y0 + (hi(e) - y0) * (0.35 + 0.65 * end), h = (y1 - y0) / 2;
    const k = sm((z + 0.025) / 0.05), a = pitch + (toe - pitch) * k;
    const rot = (y: number, zz: number) => V(0, y * Math.cos(a) - zz * Math.sin(a), y * Math.sin(a) + zz * Math.cos(a));
    return {c: rot((y0 + y1) / 2, z).add(V(f * 0.008 * Math.sin(Math.PI * e), 0, 0)), a: V(w(e) * end, 0, 0), b: rot(h, 0), pow: 2.7};
  }));
};
const W = (e: number) => ramp(e, [[0, 0.036], [0.25, 0.037], [0.68, 0.049], [1, 0.036]]);
const TOP = (e: number) => ramp(e, [[0, 0.088], [0.36, 0.094], [0.72, 0.062], [1, 0.042]]);

const Mesh: React.FC<{g: THREE.BufferGeometry; m: THREE.Material}> = ({g, m}) => <mesh geometry={g} material={m} castShadow receiveShadow />;

// ---- 頭（あごを少し細く） ----
const headGeo = (() => {
  const g = new THREE.SphereGeometry(1, 48, 40), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const j = sm((-y - 0.05) / 0.95);
    x *= 1 - 0.3 * j; z = z * (1 - 0.16 * j) + 0.1 * j;
    p.setXYZ(i, x * 0.118, y * 0.146, z * 0.13);
  }
  g.computeVertexNormals(); return g;
})();
const hairGeo = (() => {
  const g = new THREE.SphereGeometry(1, 72, 56), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), az = Math.atan2(x, z), front = sm((Math.cos(az) - 0.1) / 0.7);
    // 生え際：前は額の上、横は耳の上、後ろは首の上まで
const line = ramp(Math.abs(az), [[0, 0.4], [0.8, 0.46], [1.15, 0.2], [1.35, 0.08], [1.75, 0.1], [2.0, -0.38], [3.2, -0.5]]) + 0.05 * Math.sin(az * 6 + 0.8) * front;
    const k = sm((y - line) / 0.16), tuft = 0.02 * Math.sin(az * 9 + y * 5) * k, r = 0.95 + (0.14 + tuft) * k + 0.05 * sm((y - 0.3) / 0.7);
    const j = sm((-y - 0.05) / 0.95), under = 1 - 0.06 * (1 - k); // あごの形は頭と同じに細くする
    p.setXYZ(i, x * (1 - 0.3 * j) * 0.118 * r * under, y * 0.146 * r * under, (z * (1 - 0.16 * j) + 0.1 * j * (1 - k)) * 0.13 * r * under - 0.002);
  }
  g.computeVertexNormals(); return g;
})();

const Head: React.FC = () => (
  <group>
    <mesh geometry={headGeo} material={MT.skin} castShadow receiveShadow />
    <mesh geometry={hairGeo} material={MT.hair} castShadow />
    {[1, -1].map((s) => (
      <group key={s}>
        <mesh position={[s * 0.043, -0.002, 0.117]} rotation={[0, s * 0.33, 0]} scale={[0.0115, 0.0165, 0.006]} material={MT.dark}><sphereGeometry args={[1, 20, 16]} /></mesh>
        <mesh position={[s * 0.043 + 0.004, 0.005, 0.1225]} scale={0.0032} material={MT.white}><sphereGeometry args={[1, 10, 8]} /></mesh>
        <mesh position={[s * 0.045, 0.031, 0.1145]} rotation={[0, s * 0.36, Math.PI / 2 - s * 0.1]} material={MT.hair}><capsuleGeometry args={[0.0036, 0.024, 6, 10]} /></mesh>
        <mesh position={[s * 0.117, -0.012, -0.004]} rotation={[0, s * 0.25, 0]} scale={[0.014, 0.03, 0.02]} material={MT.skin} castShadow><sphereGeometry args={[1, 18, 14]} /></mesh>
      </group>
    ))}
    <mesh position={[0, -0.03, 0.128]} scale={[0.0125, 0.013, 0.014]} material={MT.skin}><sphereGeometry args={[1, 18, 14]} /></mesh>
    <mesh position={[0, -0.062, 0.1135]} rotation={[0.3, 0, Math.PI + 0.3]} material={MT.lip}><torusGeometry args={[0.018, 0.0028, 8, 20, Math.PI - 0.6]} /></mesh>
  </group>
);

// 手：軽く握った形。手首が原点、指先は -y、手のひらは体の側（side=+1 が左手）
const Hand: React.FC<{s: number}> = ({s}) => (
  <group>
    <mesh position={[0, -0.03, 0]} scale={[0.02, 0.047, 0.031]} material={MT.skin} castShadow><sphereGeometry args={[1, 20, 16]} /></mesh>
    {[0, 1, 2, 3].map((i) => (
      <group key={i} position={[0, -0.062 + Math.abs(i - 1.3) * 0.003, 0.0215 - i * 0.0145]} rotation={[0, 0, -s * 0.35]}>
        <mesh position={[0, -0.014, 0]} material={MT.skin} castShadow><capsuleGeometry args={[0.0082, 0.022, 6, 12]} /></mesh>
        <group position={[0, -0.029, 0]} rotation={[0, 0, -s * 0.8]}><mesh position={[0, -0.01, 0]} material={MT.skin} castShadow><capsuleGeometry args={[0.0076, 0.018, 6, 12]} /></mesh></group>
      </group>
    ))}
    <mesh position={[-s * 0.008, -0.034, 0.031]} rotation={[-0.5, 0, -s * 0.25]} material={MT.skin} castShadow><capsuleGeometry args={[0.0088, 0.03, 6, 12]} /></mesh>
  </group>
);

export const HumanA: React.FC<{pose: Pose; t: number}> = ({pose, t}) => {
  const B = BODY_A, {feet, hip, go, slope} = pose, sw = pose.swing.map((n) => n * go);
  const parts = React.useMemo(() => {
    const breathe = Math.sin(t * 1.9) * 0.002;
    const d = cl((sw[0] - sw[1]) / 0.7, -1, 1); // 左足が前なら +
    // 骨盤と胸。骨盤は前の足の側が前へ、胸はその逆
    const up = Math.max(0, slope), dn = Math.max(0, -slope);
    const load = cl(hip[0] / 0.03, -1, 1);
    const qP = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04 * go + 0.07 * up, -0.13 * d, -0.035 * load * go, 'YXZ'));
    const qC = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.05 * go + 0.17 * up + 0.03 * dn, 0.14 * d, 0.02 * load * go, 'YXZ'));
    const pel = v(hip), qM = qP.clone().slerp(qC, 0.5);
    const waist = pel.clone().add(V(0, 0.1, 0).applyQuaternion(qP)), chest = waist.clone().add(V(0, 0.17, 0).applyQuaternion(qM)), neck = chest.clone().add(V(0, 0.2, 0.0).applyQuaternion(qC));
    const ring = (c: THREE.Vector3, q: THREE.Quaternion, y: number, rx: number, rz: number, z = 0, pow = 2.3): Ring => ({c: c.clone().add(V(0, y, z).applyQuaternion(q)), a: V(rx, 0, 0).applyQuaternion(q), b: V(0, 0, rz).applyQuaternion(q), pow});
    const tee = tube([
      ring(pel, qP, 0.0, 0.163, 0.114), ring(pel, qP, 0.006, 0.168, 0.119), ring(pel, qP, 0.05, 0.163, 0.115), ring(waist, qP.clone().slerp(qC, 0.25), 0, 0.153, 0.107), ring(waist, qM, 0.08, 0.157, 0.108, 0.002),
      ring(chest, qC, 0, 0.169, 0.114 + breathe, 0.003), ring(chest, qC, 0.06, 0.175, 0.115 + breathe, 0.003), ring(chest, qC, 0.115, 0.168, 0.105, -0.002), ring(chest, qC, 0.15, 0.138, 0.087, -0.007), ring(chest, qC, 0.172, 0.098, 0.07, -0.01), ring(chest, qC, 0.185, 0.068, 0.061, -0.008), ring(chest, qC, 0.18, 0.056, 0.05, -0.008),
    ]);
    const pants = tube([ring(pel, qP, -0.1, 0.06, 0.05, -0.004), ring(pel, qP, -0.085, 0.115, 0.085, -0.004), ring(pel, qP, -0.05, 0.148, 0.104, -0.003), ring(pel, qP, 0, 0.155, 0.107), ring(pel, qP, 0.05, 0.15, 0.103)]);
    // 顔は進む先の足元へ。体のねじれは打ち消す
    const look = 0.06 + 0.02 * go + 0.1 * up + 0.3 * dn, qH = new THREE.Quaternion().setFromEuler(new THREE.Euler(look, 0, 0));
    const head = neck.clone().add(V(0, 0.045, 0.004)).add(V(0, 0.135, 0.018).applyQuaternion(qH));
    const nk = tube([ring(chest, qC, 0.14, 0.05, 0.05, -0.008), ring(neck, qC, 0.01, 0.047, 0.05, -0.006), {c: head.clone().add(V(0, -0.1, -0.022).applyQuaternion(qH)), a: V(0.047, 0, 0), b: V(0, 0, 0.05).applyQuaternion(qH)}, {c: head.clone().add(V(0, -0.05, -0.015).applyQuaternion(qH)), a: V(0.047, 0, 0), b: V(0, 0, 0.05).applyQuaternion(qH)}]);
    const legs = feet.map((f, i) => {
      const s = i ? -1 : 1, h = pel.clone().add(V(s * B.hipSide, -B.hipDrop, 0).applyQuaternion(qP)), a = v(f.ankle);
      const k = v(knee([h.x, h.y, h.z], f.ankle, B.thigh, B.shin, s * 0.1));
      const plane = k.clone().sub(h).cross(a.clone().sub(k)), side = plane.lengthSq() > 1e-6 ? plane.normalize() : X.clone();
      if (side.x < 0) side.negate();
      return limb([h, k, a], side, (u) => [ramp(u, [[0, 0.08], [0.2, 0.079], [0.5, 0.06], [0.7, 0.06], [1, 0.057]]), ramp(u, [[0, 0.092], [0.2, 0.09], [0.5, 0.065], [0.66, 0.068], [1, 0.062]])], {to: 1.035, n: 40, dome: [true, false]});
    });
    const arms = [0, 1].map((i) => {
      const s = i ? -1 : 1, sh = chest.clone().add(V(s * 0.168, 0.118, -0.006).applyQuaternion(qC));
      const f = (sw[1 - i] - sw[i]) * 0.5; // 反対の足と一緒に前へ
      const a1 = cl(f, -0.5, 0.55) + 0.03, el = 0.2 + 0.12 * go + 0.55 * cl(f, 0, 0.6) + 0.1 * dn;
      const q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-a1, 0, s * (0.13 + 0.05 * dn), 'ZXY')), q2 = q1.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-el, 0, -s * 0.1)));
      const e = sh.clone().add(V(0, -0.255, 0).applyQuaternion(q1)), w = e.clone().add(V(0, -0.225, 0).applyQuaternion(q2)), side = X.clone().applyQuaternion(q1);
      return {
        skin: limb([sh, e, w], side, (u) => [ramp(u, [[0, 0.042], [0.5, 0.036], [0.62, 0.037], [1, 0.0225]]), ramp(u, [[0, 0.044], [0.5, 0.037], [0.62, 0.04], [1, 0.027]])], {from: 0.24, bend: 0.05, dome: [false, true]}),
        slv: limb([sh, e, w], side, (u) => [ramp(u, [[0, 0.052], [0.2, 0.056], [0.33, 0.06]]), ramp(u, [[0, 0.062], [0.33, 0.061]])], {to: 0.33, bend: 0.05, n: 14, dome: [true, false]}),
        w, q: q2, s,
      };
    });
    const shoes = feet.map((f, i) => {
      const s = i ? -1 : 1, x = {p: f.ball};
      return {...x, up: shoeRings(f.pitch, f.toePitch, s, () => 0.014, TOP, W), so: shoeRings(f.pitch, f.toePitch, s, () => 0, () => 0.024, (e) => W(e) + 0.0035)};
    });
    return {tee, pants, nk, legs, arms, shoes, head, qH, qC};
  }, [pose, t]); // eslint-disable-line
  React.useEffect(() => () => {[parts.tee, parts.pants, parts.nk, ...parts.legs, ...parts.arms.flatMap((a) => [a.skin, a.slv]), ...parts.shoes.flatMap((s) => [s.up, s.so])].forEach((g) => g.dispose());}, [parts]);
  return (
    <group>
      <Mesh g={parts.tee} m={MT.tee} /><Mesh g={parts.pants} m={MT.jean} /><Mesh g={parts.nk} m={MT.skin} />
      {parts.legs.map((g, i) => <Mesh key={i} g={g} m={i ? MT.jean : MT.jeanD} />)}
      {parts.arms.map((a, i) => (
        <group key={i}>
          <Mesh g={a.skin} m={MT.skin} /><Mesh g={a.slv} m={MT.tee} />
          <group position={a.w} quaternion={a.q}><Hand s={a.s} /></group>
        </group>
      ))}
      {parts.shoes.map((s, i) => <group key={i} position={s.p} name={`shoe${i}`}><Mesh g={s.up} m={MT.shoe} /><Mesh g={s.so} m={MT.sole} /></group>)}
      <group position={parts.head} quaternion={parts.qH}><Head /></group>
    </group>
  );
};
