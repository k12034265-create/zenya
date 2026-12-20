// 「AIが天気を当てる」再設計（2026-12-19）の美術。観測室は海を見下ろす岬の上にあり、窓の外に海・台風・海岸の町が見える。
// 雲と台風は、ぼかしの丸ではなく、ノイズで描いた筋と渦（衛星写真のような見え方）にする。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useFrame, useThree} from '@react-three/fiber';
import {ZSANS} from '../../zfonts';
import {RBox, Shade} from '../../SoftKit';
import {Desk, Plant, Bookshelf, PaperStack, Mug, DeskLamp} from '../../RoomKit';
import {DesktopPC} from '../../InfraKit';
import {House, Road, StreetLamp, Fence, Tree, Pine, Bush} from '../../TownKit';
import {UtilityPole} from '../../InfraKit';
import {Model} from '../../CC0Kit';
import {canvasTex, wallTex, gaugeTex, rnd, V3} from '../wx/WX';

// ---- ノイズ ----
const h2 = (x: number, y: number, s: number) => {
  const h = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return h - Math.floor(h);
};
const vn = (x: number, y: number, s: number) => {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = h2(xi, yi, s), b = h2(xi + 1, yi, s), c = h2(xi, yi + 1, s), d = h2(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
export const fbm = (x: number, y: number, s: number, o = 5) => {
  let t = 0, a = 0.5, f = 1;
  for (let i = 0; i < o; i++) {
    t += a * vn(x * f, y * f, s + i * 13);
    f *= 2.03;
    a *= 0.5;
  }
  return t;
};
const ss = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const pixTex = (key: string, w: number, h: number, px: (x: number, y: number) => [number, number, number, number]) =>
  canvasTex(key, w, h, (g) => {
    const im = g.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const [r, gg, b, a] = px(x, y);
        const i = (y * w + x) * 4;
        im.data[i] = r;
        im.data[i + 1] = gg;
        im.data[i + 2] = b;
        im.data[i + 3] = a;
      }
    g.putImageData(im, 0, 0);
  });

// 地球の雲：中緯度の前線の帯・赤道の雲のかたまり・亜熱帯は晴れ。東西に伸びた筋（左右はつながる）
export const globeCloudTex = () =>
  pixTex('wx2-gcloud', 1536, 768, (x, y) => {
    const W = 1536, H = 768;
    const lat = 90 - (y / H) * 180;
    const g = (c: number, w: number) => Math.exp(-(((lat - c) / w) ** 2));
    const band = Math.min(1, g(47, 11) + g(-50, 11) + 0.8 * g(7, 5) + 0.4 * g(-6, 5) + 0.5 * g(68, 8) + 0.5 * g(-66, 8));
    const n = (xx: number) => {
      const wx = fbm(xx * 0.004, y * 0.012, 3, 3) * 3;
      return fbm(xx * 0.0055 + wx, y * 0.016 + wx * 0.4, 7, 5);
    };
    const k = x / W;
    const v = n(x) * (1 - k) + n(x - W) * k;
    const a = ss(0.6 - 0.2 * band, 0.78 - 0.16 * band, v) * (0.35 + 0.65 * band);
    const sh = 235 + 20 * ss(0.5, 0.8, v);
    return [sh, sh, Math.min(255, sh + 6), Math.round(255 * Math.min(1, a * 1.15))];
  });

// 台風（上から見た渦）。目・目の壁・らせんの雲の腕
export const typhoonTex = () =>
  pixTex('wx2-typhoon', 512, 512, (x, y) => {
    const dx = (x - 256) / 256, dy = (y - 256) / 256;
    const r = Math.hypot(dx, dy);
    if (r > 1) return [255, 255, 255, 0];
    const th = Math.atan2(dy, dx);
    const sp = th + 2.6 * Math.log(r + 0.03);
    const arms = 0.5 + 0.5 * Math.cos(2 * sp);
    const rot = 3.2 * (1 - r) ** 1.4;
    const n = fbm(Math.cos(th + rot) * r * 5 + 9, Math.sin(th + rot) * r * 5 + 9, 21, 5);
    const core = 1 - ss(0.12, 0.5, r);
    let d = (0.45 * arms + 0.55) * n * 1.7 * (1 - ss(0.5, 1.0, r)) + core * 0.95;
    d += 0.5 * Math.exp(-(((r - 0.085) / 0.03) ** 2));
    d *= ss(0.03, 0.07, r);
    const a = ss(0.36, 0.72, d);
    const sh = 200 + 55 * ss(0.4, 1.1, d);
    return [sh, sh, Math.min(255, sh + 8), Math.round(255 * a)];
  });

// 積乱雲のかたまり（横から見た形。上はもこもこの白、底は灰色で平ら）
export const puffTex = (seed: number) =>
  pixTex('wx2-puff' + seed, 384, 256, (x, y) => {
    const u = (x / 384 - 0.5) * 2, v = y / 256;
    // もこもこの上の縁：大小の丸い山を重ねる
    let top = 0.95;
    for (let k = 0; k < 6; k++) {
      const c = (rnd(seed * 31 + k) - 0.5) * 1.3, w = 0.3 + rnd(seed * 17 + k) * 0.3, hgt = 0.22 + rnd(seed * 7 + k) * 0.45 * (1 - Math.abs(c) * 0.5);
      const d = (u - c) / w;
      if (Math.abs(d) < 1) top = Math.min(top, 0.9 - hgt * Math.sqrt(1 - d * d));
    }
    const n = fbm(x * 0.035 + seed * 7, y * 0.035, seed, 5);
    const edge = top + (n - 0.5) * 0.06;
    const inside = ss(edge - 0.01, edge + 0.03, v) * (1 - ss(0.86, 0.9, v));
    const a = inside * ss(0.2, 0.35, n + 0.2);
    // 丸い山ごとの陰影（上の縁に近いほど明るい）と、底の暗さ
    const lit = 0.35 + Math.max(0, 1 - (v - edge) * 2.2) * 0.5 + 0.25 * (n - 0.5);
    const bottom = ss(0.6, 0.88, v);
    const c = (lo: number, hi: number) => Math.round(lo + (hi - lo) * Math.max(0, Math.min(1, lit * (1 - 0.45 * bottom))));
    return [c(92, 250), c(100, 251), c(114, 253), Math.round(255 * a)];
  });

// 雨のすじ
export const rainTex = () =>
  canvasTex('wx2-rain', 256, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, 'rgba(110,122,140,0)');
    gr.addColorStop(0.35, 'rgba(110,122,140,0.75)');
    gr.addColorStop(1, 'rgba(110,122,140,0.85)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 256, 256);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(0,0,0,${0.15 + rnd(i) * 0.35})`;
      g.fillRect(rnd(i + 3) * 256, 0, 1 + rnd(i + 9) * 3, 256);
    }
  });

// 空：グラデーションの上に、ノイズで描いた雲の層（嵐の側は厚い）
export const skyCloudTex = (warm: number) =>
  pixTex('wx2-skyc' + warm.toFixed(2), 1024, 256, (x, y) => {
    const v = y / 256; // 0=天頂 … 0.5=地平線
    if (v > 0.5) return [0, 0, 0, 0];
    const k = x / 1024;
    const n0 = (xx: number) => fbm(xx * 0.012, y * 0.05 / (0.25 + v), 41, 5);
    const n = n0(x) * (1 - k) + n0(x - 1024) * k;
    const storm = 0.5 + 0.5 * Math.cos(((x / 1024) * 2 - 1.15) * Math.PI); // 台風の方角ほど厚い
    const a = ss(0.42 - 0.12 * storm, 0.7 - 0.1 * storm, n) * (1 - ss(0.42, 0.5, v)) * (0.55 + 0.45 * storm);
    const lit = 1 - ss(0.3, 0.75, n);
    const base = warm > 0.5 ? [250, 214, 180] : [214, 222, 232];
    const dark = warm > 0.5 ? [112, 104, 120] : [96, 106, 122];
    const c = (i: number) => Math.round(dark[i] + (base[i] - dark[i]) * (0.25 + 0.75 * lit));
    return [c(0), c(1), c(2), Math.round(255 * a)];
  });
// 空（上は嵐の灰青、地平線は明るい。夕方は地平線が橙）
export const skyTex = (warm: number) =>
  canvasTex('wx2-sky' + warm.toFixed(2), 16, 512, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 512);
    const lerp = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
    gr.addColorStop(0, lerp([120, 140, 165], [110, 125, 160], warm));
    gr.addColorStop(0.38, lerp([178, 194, 210], [190, 175, 185], warm));
    gr.addColorStop(0.49, lerp([205, 214, 222], [255, 196, 140], warm));
    gr.addColorStop(0.52, lerp([170, 182, 195], [200, 170, 150], warm));
    gr.addColorStop(1, lerp([120, 130, 145], [120, 120, 130], warm));
    g.fillStyle = gr;
    g.fillRect(0, 0, 16, 512);
  });

// 海：波のすじ
const grassTex = () => {
  const t = pixTex('wx2-grass', 256, 256, (x, y) => {
    const n = fbm(x * 0.03, y * 0.03, 77, 4), m = fbm(x * 0.2, y * 0.2, 78, 2);
    const k = 0.86 + 0.2 * n + 0.06 * m;
    return [Math.round(128 * k), Math.round(165 * k), Math.round(102 * k), 255];
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(30, 15);
  return t;
};
const seaTex = () => {
  const t = pixTex('wx2-sea', 512, 512, (x, y) => {
    const n = fbm(x * 0.02, y * 0.09, 55, 4);
    const w = ss(0.55, 0.7, n) * 0.6;
    const c = (lo: number) => Math.round(lo + (255 - lo) * w);
    return [c(120), c(160), c(190), 255];
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(67, 60);
  return t;
};
// 外の世界：岬・海・海岸の町・遠くの台風
export const TOWN_C: V3 = [32, -6, -34];
export const TY_P: V3 = [-95, 0, -175];
export const SEA_Y = -6.12;

const Sandbags: React.FC<{at: V3; rotY?: number; n?: number}> = ({at, rotY = 0, n = 5}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    {Array.from({length: n}, (_, i) => {
      const row = i < Math.ceil(n * 0.6) ? 0 : 1;
      const k = row === 0 ? i : i - Math.ceil(n * 0.6);
      return <RBox key={i} w={0.34} h={0.13} d={0.2} r={0.06} at={[(k - (row ? 0.5 : 1)) * 0.33 + row * 0.16, row * 0.12, 0]} color="#c9b48a" shadow={false} sink={row === 1} />;
    })}
  </group>
);

// 窓をふさぐ板（バツ印）
const Boards: React.FC<{at: V3; rotY?: number; w?: number; h?: number}> = ({at, rotY = 0, w = 0.5, h = 0.4}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    {[0.62, -0.62].map((a, i) => (
      <mesh key={i} rotation={[0, 0, a]} userData={{lintSkip: true}}>
        <boxGeometry args={[Math.hypot(w, h) * 1.02, 0.07, 0.025]} />
        <meshStandardMaterial color="#c99a5e" roughness={0.85} />
      </mesh>
    ))}
  </group>
);

// 避難の道の矢印（地面に描く）
const Arrow: React.FC<{at: V3; rotY: number; o?: number; s?: number}> = ({at, rotY, o = 1, s = 1}) => {
  const g = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-0.12, -0.3);
    sh.lineTo(0.12, -0.3);
    sh.lineTo(0.12, 0.02);
    sh.lineTo(0.26, 0.02);
    sh.lineTo(0, 0.32);
    sh.lineTo(-0.26, 0.02);
    sh.lineTo(-0.12, 0.02);
    sh.closePath();
    return new THREE.ShapeGeometry(sh);
  }, []);
  return (
    <mesh geometry={g} position={at} rotation={[-Math.PI / 2, 0, rotY]} scale={s} userData={{lintSkip: true}}>
      <meshBasicMaterial color="#ffb02e" transparent opacity={o} toneMapped={false} />
    </mesh>
  );
};

const signTex = (text: string, sub: string) =>
  canvasTex('wx2-sign' + text + sub, 512, 256, (g) => {
    g.fillStyle = '#1f8a4c';
    g.beginPath();
    g.roundRect(6, 6, 500, 244, 26);
    g.fill();
    g.strokeStyle = '#ffffff';
    g.lineWidth = 8;
    g.beginPath();
    g.roundRect(18, 18, 476, 220, 18);
    g.stroke();
    g.fillStyle = '#ffffff';
    g.textAlign = 'center';
    g.font = `900 96px ${ZSANS}`;
    g.fillText(text, 256, 132);
    g.font = `800 54px ${ZSANS}`;
    g.fillText(sub, 256, 212);
  });
const Sign: React.FC<{at: V3; rotY: number; text: string; sub: string; s?: number}> = ({at, rotY, text, sub, s = 1}) => (
  <group position={at} rotation={[0, rotY, 0]} scale={s}>
    <RBox w={0.05} h={1.0} d={0.05} r={0.015} at={[0, 0, 0]} color="#8c96a3" shadow={false} />
    <mesh position={[0, 1.05, 0.03]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.7, 0.35]} />
      <meshBasicMaterial map={signTex(text, sub)} toneMapped={false} />
    </mesh>
  </group>
);

// 台風の立体の雲：らせんの腕に沿って、上が丸くふくらんだ雲のかたまりを並べる（目の壁は高い塔）。
// 色は1つずつ少し変え、光（日・空・海の照り返し）で上は白、横と底は青灰になる
const TY_N = 1700;
const tyBlobs = (() => {
  const out: {p: V3; s: V3; c: number}[] = [];
  let i = 0;
  // 目の壁：半径 8〜13 の輪に高い塔
  for (let k = 0; k < 160; k++, i++) {
    const a = (k / 160) * Math.PI * 2 + rnd(i) * 0.08, r = 9 + rnd(i + 1) * 5;
    const sz = 3.4 + rnd(i + 2) * 2.8;
    out.push({p: [Math.cos(a) * r, 15 + rnd(i + 3) * 17, Math.sin(a) * r], s: [sz, sz * (0.9 + rnd(i + 4) * 0.5), sz], c: 1});
  }
  // らせんの腕（4本、反時計まわりに巻く）
  while (out.length < TY_N) {
    const arm = i % 4, u = Math.pow(rnd(i * 3 + 7), 0.8);
    const r = 12 + 78 * u;
    const a = arm * (Math.PI / 2) + 1.55 * Math.log(r / 12) + (rnd(i * 5 + 1) - 0.5) * (0.5 + 0.4 * u);
    const rr = r + (rnd(i * 11 + 3) - 0.5) * 9;
    const sz = (5.8 - 3.0 * u) * (0.7 + 0.6 * rnd(i * 13 + 2));
    const top = 11 + 11 * (1 - u) + rnd(i * 17 + 5) * 3;
    out.push({p: [Math.cos(a) * rr, top, Math.sin(a) * rr], s: [sz * 1.7, sz * (0.42 + 0.2 * rnd(i + 9)), sz * 1.7], c: 0.92 + 0.08 * rnd(i * 19 + 4) - 0.08 * u});
    i++;
  }
  return out;
})();
// 雲の粒（やわらかい縁の白い綿。縁はノイズで崩す）
const puffSprite = () =>
  pixTex('wx2-puffsprite', 128, 128, (x, y) => {
    const dx = (x - 64) / 64, dy = (y - 64) / 64;
    const r = Math.hypot(dx, dy);
    const n = fbm(x * 0.06, y * 0.06, 91, 4);
    const a = Math.pow(1 - ss(0.0, 1.0, r + 0.25 * (n - 0.5)), 1.6) * (0.75 + 0.5 * n);
    const lit = 0.9 + 0.1 * ss(0.6, -0.4, dy); // 上側を少し明るく
    const v = Math.round(255 * lit);
    return [v, v, v, Math.round(255 * Math.min(1, Math.max(0, a)))];
  });
// 台風の雲：ひとつのかたまりを数個の粒に分けて、低い物から高い物の順に描く（上から見て手前が後から重なる）。
// 色は粒ごとに焼き込む（高いほど白、日の当たる東は明るく、低い所と西は青灰）。光の計算はしない
const TyBody: React.FC<{o: number; warm: number}> = ({o, warm}) => {
  const tex = puffSprite();
  const sets = useMemo(() => {
    const base = new THREE.Color(warm > 0.5 ? '#fff0e4' : '#ffffff'), shadeC = new THREE.Color(warm > 0.5 ? '#8a8298' : '#8494aa');
    const cls: {p: number[]; c: number[]; ys: number[]}[] = [0, 1, 2].map(() => ({p: [], c: [], ys: []}));
    const all: {x: number; y: number; z: number; k: number; cl: number}[] = [];
    tyBlobs.forEach((bl, i) => {
      const [x, y, z] = bl.p, sx = bl.s[0], sy = bl.s[1];
      const n = 3;
      for (let j = 0; j < n; j++) {
        const px = x + (rnd(i * 7 + j) - 0.5) * sx * 1.2, pz = z + (rnd(i * 11 + j + 3) - 0.5) * sx * 1.2, py = y + (rnd(i * 13 + j + 5) - 0.3) * sy * 1.4;
        const k = Math.min(1, Math.max(0, 0.35 + 0.5 * ((py - 9) / 20) + 0.18 * (px / 90) + 0.1 * rnd(i * 17 + j)));
        all.push({x: px, y: py, z: pz, k, cl: sx > 6 ? 2 : sx > 4 ? 1 : 0});
      }
    });
    all.sort((a, b) => a.y - b.y);
    for (const q of all) {
      const c = shadeC.clone().lerp(base, q.k);
      cls[q.cl].p.push(q.x, q.y, q.z);
      cls[q.cl].c.push(c.r, c.g, c.b);
    }
    return cls.map((cs) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(cs.p, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(cs.c, 3));
      return g;
    });
  }, [warm]);
  return (
    <group>
      {sets.map((g, i) => (
        <points key={i} geometry={g} userData={{lintSkip: true}} frustumCulled={false}>
          <pointsMaterial map={tex} size={[24, 34, 46][i]} sizeAttenuation vertexColors transparent opacity={0.5 * o} depthWrite={false} toneMapped={false} alphaTest={0.01} />
        </points>
      ))}
    </group>
  );
};

// 雨の柱：雲の底から海へ、上と下がぼけて消える、少し斜めの細い筋の束
const rainShaftTex = () =>
  canvasTex('wx2-rainshaft2', 128, 256, (g) => {
    g.clearRect(0, 0, 128, 256);
    for (let i = 0; i < 700; i++) {
      const x = rnd(i * 3 + 1) * 128, y = rnd(i * 5 + 2) * 256, L = 10 + 30 * rnd(i * 7 + 3);
      const env = Math.exp(-Math.pow((x - 64) / 40, 2)) * Math.min(1, y / 70) * Math.min(1, (256 - y) / 60);
      g.strokeStyle = `rgba(185,196,212,${(0.12 + 0.25 * rnd(i * 11)) * env})`; g.lineWidth = 0.6 + rnd(i * 13);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - L * 0.18, y + L); g.stroke();
    }
    const gr = g.createLinearGradient(0, 0, 128, 0); gr.addColorStop(0, 'rgba(120,132,150,0)'); gr.addColorStop(0.5, 'rgba(120,132,150,0.22)'); gr.addColorStop(1, 'rgba(120,132,150,0)');
    g.globalCompositeOperation = 'destination-over'; g.fillStyle = gr; g.fillRect(0, 30, 128, 196);
  });
// 雨の柱（上から見下ろすカメラでは消す：真上からは棒に見えるため）
const RainShafts: React.FC<{o: number}> = ({o}) => {
  const {camera} = useThree();
  const g = React.useRef<THREE.Group>(null);
  useFrame(() => {
    if (!g.current) return;
    const wp = new THREE.Vector3(); g.current.getWorldPosition(wp);
    const v = camera.position.clone().sub(wp).normalize();
    const side = 1 - ss(0.55, 0.8, v.y);
    g.current.children.forEach((c) => {
      ((c as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (c.userData.o as number) * o * side;
      const cw = new THREE.Vector3(); c.getWorldPosition(cw);
      c.rotation.set(0, Math.atan2(camera.position.x - cw.x, camera.position.z - cw.z), c.userData.tilt as number, 'YXZ');
    });
  });
  return (
    <group ref={g}>
      {Array.from({length: 30}, (_, i) => {
        const a = 1.55 * Math.log((14 + rnd(i + 30) * 60) / 12) + (i % 4) * (Math.PI / 2) + (rnd(i + 5) - 0.5) * 0.5;
        const r = 14 + rnd(i + 30) * 60, x = Math.cos(a) * r, z = Math.sin(a) * r;
        const w = 12 + rnd(i + 40) * 16, h = 18 + rnd(i + 50) * 6;
        return (
          <mesh key={i} position={[x, -6 + h / 2 - 1, z]} scale={[w, h, 1]} userData={{lintSkip: true, o: 0.45 + 0.35 * rnd(i + 70), tilt: (rnd(i + 60) - 0.5) * 0.2}}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={rainShaftTex()} transparent opacity={0} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
};

// 外観：丸い観測室（窓の帯つき）。中から見ると裏面になるので消える
const shellTex = (lit: number) =>
  canvasTex('wx2-shell' + lit.toFixed(2), 1024, 256, (g) => {
    g.fillStyle = '#eef1f4';
    g.fillRect(0, 0, 1024, 256);
    const gr = g.createLinearGradient(0, 100, 0, 190);
    gr.addColorStop(0, `rgb(${Math.round(60 + 190 * lit)},${Math.round(80 + 140 * lit)},${Math.round(110 + 60 * lit)})`);
    gr.addColorStop(1, `rgb(${Math.round(40 + 150 * lit)},${Math.round(60 + 110 * lit)},${Math.round(90 + 40 * lit)})`);
    g.fillStyle = gr;
    g.fillRect(0, 104, 1024, 84);
    g.fillStyle = '#d5dbe2';
    for (let i = 0; i < 32; i++) g.fillRect(i * 32, 104, 4, 84);
  });

export const Outside: React.FC<{warm: number; tyO?: number; tyS?: number; lit: number; town?: boolean; people?: React.ReactNode; cam: V3; spin?: number}> = ({warm, tyO = 1, tyS = 1, lit, town = true, people, cam, spin = 0}) => {
  const face = (x: number, z: number) => Math.atan2(cam[0] - (TY_P[0] + x), cam[2] - (TY_P[2] + z));
  const ty = typhoonTex();
  const hill = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 24; i++) {
      const k = i / 24;
      pts.push(new THREE.Vector2(9.6 + k * 17, -0.02 - 5.98 * ss(0, 1, k)));
    }
    return new THREE.LatheGeometry([new THREE.Vector2(0, -0.02), ...pts], 72);
  }, []);
  return (
    <group>
      {/* 空 */}
      <mesh userData={{lintSkip: true}}>
        <sphereGeometry args={[260, 32, 24]} />
        <meshBasicMaterial map={skyTex(warm)} side={THREE.BackSide} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh userData={{lintSkip: true}}>
        <sphereGeometry args={[255, 48, 24]} />
        <meshBasicMaterial map={skyCloudTex(warm)} transparent side={THREE.BackSide} toneMapped={false} depthWrite={false} />
      </mesh>
      {/* 海 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SEA_Y, -120]} userData={{lintSkip: true}}>
        <planeGeometry args={[1000, 900]} />
        <meshStandardMaterial map={seaTex()} color={new THREE.Color('#6f93ad').lerp(new THREE.Color('#8a90a8'), warm * 0.5)} roughness={0.55} metalness={0} />
      </mesh>
      {/* 陸（岬の台地と海岸の平地） */}
      <mesh geometry={hill} userData={{lintSkip: true}}>
        <meshStandardMaterial map={grassTex()} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6.0, 10]} userData={{lintSkip: true}}>
        <planeGeometry args={[220, 110]} />
        <meshStandardMaterial map={grassTex()} roughness={0.95} />
      </mesh>
      {/* 砂浜と防波堤 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -5.99, -46.5]} userData={{lintSkip: true}}>
        <planeGeometry args={[220, 3]} />
        <meshStandardMaterial color="#e3d3a8" roughness={0.95} />
      </mesh>
      <RBox w={110} h={0.5} d={0.5} r={0.08} at={[20, -6, -45.1]} color="#c9ccd1" shadow={false} />
      {/* 岬の上の観測室の外観 */}
      <mesh position={[0, 2.6, 0]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[9.25, 9.25, 5.2, 72, 1, true]} />
        <meshStandardMaterial map={shellTex(lit)} roughness={0.6} />
      </mesh>
      <mesh position={[0, 5.2, 0]} scale={[1, 0.45, 1]} userData={{lintSkip: true}}>
        <sphereGeometry args={[9.3, 64, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#f4f6f8" roughness={0.5} />
      </mesh>
      {/* レーダーの塔 */}
      <group position={[6.2, 8.4, 3.5]}>
        <mesh userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.18, 0.25, 1.6, 16]} />
          <meshStandardMaterial color="#d9dde2" />
        </mesh>
        <mesh position={[0, 1.4, 0]} userData={{lintSkip: true}}>
          <sphereGeometry args={[1.0, 32, 24]} />
          <meshStandardMaterial color="#ffffff" roughness={0.4} />
        </mesh>
      </group>
      {/* 海岸の町 */}
      {town && <Town lit={lit} />}
      {people}
      {/* 遠くの台風：外は薄い筋の円盤、中は立体の雲（らせんの腕・目の壁の塔）、下は雨のすじ。日の当たる上は白く、影の側は青灰 */}
      <group position={TY_P} visible={tyO > 0.01} scale={tyS}>
        <group rotation={[0, spin, 0]}>
          <mesh position={[0, 10, 0]} rotation={[-Math.PI / 2, 0, 1.2]} scale={430} userData={{lintSkip: true}}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={ty} transparent opacity={0.55 * tyO} depthWrite={false} toneMapped={false} color={warm > 0.5 ? '#a59aa3' : '#c5d0dc'} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 12, 0]} rotation={[-Math.PI / 2, 0, 0.4]} scale={190} userData={{lintSkip: true}}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial map={ty} transparent opacity={0.9 * tyO} depthWrite={false} toneMapped={false} color={warm > 0.5 ? '#bdb3b8' : '#e4eaf1'} side={THREE.DoubleSide} />
          </mesh>
          <TyBody o={tyO} warm={warm} />
        </group>
        {/* 海に落ちる雲の影（日の反対側へずらす） */}
        <mesh position={[-14, -6.0, 10]} rotation={[-Math.PI / 2, 0, 0.9 + spin]} scale={175} userData={{lintSkip: true}}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={ty} transparent opacity={0.45 * tyO} depthWrite={false} color="#0e1c2c" />
        </mesh>
        {/* 雨：らせんの腕の下に、細い筋の束の雨の柱（上下がぼけて消える） */}
        <RainShafts o={tyO} />
      </group>
    </group>
  );
};

// 海岸の町：家・道・街灯・木・電柱・車。手前の通り（x 40〜52, z -30〜-37）は人の動きのために空けておく
const WALLS = ['#f2c4a8', '#a9c7e0', '#f0d79a', '#bcd8b4', '#e6c2d8', '#d7dde6', '#f5e6c8', '#c9b8a6', '#e9e4da'];
const ROOFS = ['#b35a4a', '#4a6a9a', '#5f7f4f', '#8a5a7a', '#3f5f6f', '#a0704a', '#5a5a62', '#7a3f35'];
// 家の形：0 平屋・1 2階建て・2 横長＋車庫・3 平らな屋根の四角い家・4 たて長＋ポーチ
const HOUSES: [number, number, number, string, string, number][] = [];
{
  let i = 0;
  for (const [z, face] of [[-41.6, 0], [-34.2, Math.PI], [-28.4, 0], [-22.6, Math.PI]] as [number, number][])
    for (let c = 0; c < 8; c++, i++) {
      const x = 8 + c * 5.4 + (rnd(i) - 0.5) * 0.8;
      if (Math.abs(x - 27) < 2.6) continue;
      if (x > 39 && z < -30) continue; // 手前の通りは人の場面として空ける（2軒は別に置く）
      if (z === -41.6 && Math.abs(x - 35.2) < 2) continue; // 母の家（本番10分の FHouse）の場所は空ける
      const kind0 = (i * 3 + Math.floor(rnd(i + 21) * 2)) % 5;
      const low = z > -36 && z < -32 && x > 28; // 最後のカット（家族の後ろ）の手前の家は低い形だけ
      HOUSES.push([x, z + (rnd(i + 8) - 0.5) * 0.6, face + (rnd(i + 3) - 0.5) * 0.25, WALLS[(i * 4) % 9], ROOFS[(i * 5) % 8], low ? (kind0 % 2 === 0 ? 0 : 2) : kind0]);
    }
}
// 外壁の仕上げ（家ごとに3種）：横張りの板・れんが・吹き付けのむら。壁の色に重ねる半透明の模様
const facadeTex = (kind: number) =>
  canvasTex('wx2-facade' + kind, 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    if (kind === 0) {
      for (let y = 0; y < 256; y += 16) { g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, y + 13, 256, 3); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(0, y, 256, 2); }
    } else if (kind === 1) {
      for (let r = 0; r < 16; r++) for (let c = -1; c < 9; c++) {
        const x = c * 32 + (r % 2) * 16, y = r * 16, k = rnd(r * 13 + c * 7 + 5);
        g.fillStyle = `rgba(${k > 0.5 ? '90,40,20' : '255,235,220'},${0.06 + 0.1 * k})`; g.fillRect(x + 1, y + 1, 30, 14);
        g.fillStyle = 'rgba(240,235,225,0.35)'; g.fillRect(x, y, 32, 1.5); g.fillRect(x, y, 1.5, 16);
      }
    } else {
      for (let i = 0; i < 900; i++) { const k = rnd(i * 3 + 1); g.fillStyle = `rgba(${k > 0.5 ? '0,0,0' : '255,255,255'},${0.04 + 0.05 * rnd(i * 7)})`; g.beginPath(); g.arc(rnd(i * 5 + 2) * 256, rnd(i * 11 + 3) * 256, 2 + 6 * rnd(i * 13), 0, Math.PI * 2); g.fill(); }
      const gr = g.createLinearGradient(0, 180, 0, 256); gr.addColorStop(0, 'rgba(60,50,40,0)'); gr.addColorStop(1, 'rgba(60,50,40,0.22)'); g.fillStyle = gr; g.fillRect(0, 180, 256, 76);
    }
  });
// 屋根の瓦・スレートの段（横の段と、段ごとにずれる縦の切れ目、色むら）
const shingleTex = () =>
  canvasTex('wx2-shingle', 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    for (let r = 0; r < 16; r++) {
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(0, r * 16 + 13, 256, 3);
      for (let c = 0; c < 9; c++) {
        const x = c * 32 + (r % 2) * 16, k = rnd(r * 17 + c * 5 + 9);
        g.fillStyle = `rgba(${k > 0.5 ? '255,255,255' : '0,0,0'},${0.05 + 0.08 * rnd(r * 3 + c)})`; g.fillRect(x, r * 16, 30, 13);
        g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(x + 30, r * 16, 2, 13);
      }
    }
  });
// 道路の上の汚れ・補修跡・マンホール（道ごとの継ぎはぎ）
const roadWearTex = () =>
  canvasTex('wx2-roadwear', 512, 128, (g) => {
    g.clearRect(0, 0, 512, 128);
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(20,20,24,${0.12 + 0.1 * rnd(i + 3)})`; g.fillRect(rnd(i * 7) * 460, 10 + rnd(i * 9) * 70, 30 + 60 * rnd(i * 11), 18 + 26 * rnd(i * 13)); }
    for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(15,15,18,0.25)'; g.lineWidth = 1; g.beginPath(); let x = rnd(i * 3) * 512, y = rnd(i * 5) * 128; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (rnd(i * 7 + k) - 0.5) * 30; y += (rnd(i * 9 + k) - 0.5) * 20; g.lineTo(x, y); } g.stroke(); }
    const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(0,0,0,0.18)'); gr.addColorStop(0.2, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.18)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 128);
  });
const Overlay: React.FC<{map: THREE.Texture; w: number; h: number; at: V3; rot?: V3; o?: number; rep?: [number, number]}> = ({map, w, h, at, rot = [0, 0, 0], o = 1, rep}) => {
  const m = useMemo(() => { const t = map.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; if (rep) t.repeat.set(rep[0], rep[1]); t.needsUpdate = true; return t; }, [map, rep?.[0], rep?.[1]]);
  return (
    <mesh position={at} rotation={rot} userData={{lintSkip: true}}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={m} transparent opacity={o} depthWrite={false} roughness={0.9} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
};
// 庭：芝の色むら・花壇・飛び石（家ごとに組み合わせを変える）
const FLOWERS = ['#e8546b', '#f2c14e', '#f6f1e7', '#b98ae0', '#ff8a5b'];
const Garden: React.FC<{w: number; d: number; seed: number}> = ({w, d, seed}) => {
  const z0 = d / 2 + 0.42;
  return (
    <group>
      <mesh position={[0, 0.004, z0]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[w + 0.5, 0.75]} />
        <meshStandardMaterial color={['#6f9a4f', '#7fa65a', '#5f8f48'][seed % 3]} roughness={1} />
      </mesh>
      {[0, 1, 2].map((k) => (
        <mesh key={k} position={[0.02 + (k - 1) * 0.03, 0.007, d / 2 + 0.2 + k * 0.2]} rotation={[-Math.PI / 2, 0, rnd(seed + k) * 0.6]} userData={{lintSkip: true}}>
          <circleGeometry args={[0.07, 7]} />
          <meshStandardMaterial color="#c9c2b4" roughness={0.9} />
        </mesh>
      ))}
      {seed % 3 !== 1 && (
        <group position={[(seed % 2 ? -1 : 1) * (w / 2 - 0.25), 0, z0 + 0.1]}>
          <RBox w={0.42} h={0.05} d={0.16} r={0.01} at={[0, 0, 0]} color="#7a5a3e" shadow={false} sink />
          {Array.from({length: 7}, (_, k) => (
            <mesh key={k} position={[-0.17 + k * 0.057, 0.075, (rnd(seed * 7 + k) - 0.5) * 0.08]} userData={{lintSkip: true}}>
              <sphereGeometry args={[0.032, 8, 6]} />
              <meshStandardMaterial color={FLOWERS[(seed + k * (1 + (seed % 3))) % 5]} roughness={0.8} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
};
// 家の肌：外壁の仕上げ（前と両横）と屋根の段。TownKit の House と同じ寸法で重ねる
export const HouseSkin: React.FC<{w: number; d: number; h: number; seed: number; roof?: boolean}> = ({w, d, h, seed, roof = true}) => {
  const ft = facadeTex(seed % 3), y = 0.08 + h / 2;
  const rs = Math.hypot(d / 2 + 0.1, 0.55), ra = Math.atan2(0.55, d / 2 + 0.1);
  return (
    <group>
      <Overlay map={ft} w={w - 0.04} h={h - 0.04} at={[0, y, d / 2 + 0.004]} rep={[w * 2, h * 2]} />
      {[-1, 1].map((q) => (
        <Overlay key={q} map={ft} w={d - 0.04} h={h - 0.04} at={[q * (w / 2 + 0.004), y, 0]} rot={[0, (q * Math.PI) / 2, 0]} rep={[d * 2, h * 2]} />
      ))}
      {roof &&
        [-1, 1].map((q) => (
          <Overlay key={'r' + q} map={shingleTex()} w={w + 0.2} h={rs - 0.02} o={0.9} at={[0, 0.08 + h - 0.02 + 0.275 + 0.018 * Math.cos(ra), q * ((d / 2 + 0.1) / 2 + 0.018 * Math.sin(ra))]} rot={q > 0 ? [-(Math.PI / 2 - ra), 0, 0] : [Math.PI / 2 - ra, Math.PI, 0]} rep={[(w + 0.2) * 3, rs * 3]} />
        ))}
    </group>
  );
};
// 郵便受け（柱と箱）
const Mailbox: React.FC<{at: V3}> = ({at}) => (
  <group position={at}>
    <RBox w={0.035} h={0.3} d={0.035} r={0.008} at={[0, 0, 0]} color="#6b5a48" shadow={false} />
    <RBox w={0.1} h={0.08} d={0.14} r={0.02} at={[0, 0.3, 0]} color="#c0392b" shadow={false} sink />
  </group>
);
const glassM = (glow: number) =>
  glow > 0 ? <meshStandardMaterial color="#ffe0a0" emissive="#ffc870" emissiveIntensity={1.4 * glow} roughness={0.6} /> : <meshStandardMaterial color="#5f7d99" roughness={0.25} metalness={0.1} />;
// 平らな屋根の四角い家（壁・へり・横長の窓・入口のひさし）
const BoxHouse: React.FC<{wall: string; glow: number}> = ({wall, glow}) => {
  const w = 1.3, d = 1.05, h = 1.25;
  return (
    <group>
      <RBox w={w + 0.06} h={0.08} d={d + 0.06} r={0.02} at={[0, 0, 0]} color="#cfc6b8" shadow={false} />
      <RBox w={w} h={h} d={d} r={0.03} at={[0, 0.08, 0]} color={wall} shadow={false} sink />
      <RBox w={w + 0.04} h={0.07} d={d + 0.04} r={0.015} at={[0, 0.08 + h, 0]} color="#e8e8e4" shadow={false} sink />
      {[0.42, 0.95].map((y) => (
        <mesh key={y} position={[-0.18, 0.08 + y, d / 2 + 0.006]} userData={{lintSkip: true}}>
          <planeGeometry args={[0.7, 0.2]} />
          {glassM(glow)}
        </mesh>
      ))}
      <RBox w={0.26} h={0.5} d={0.03} r={0.012} at={[0.4, 0.08, d / 2 + 0.012]} color="#3c3f44" shadow={false} />
      <RBox w={0.46} h={0.035} d={0.26} r={0.01} at={[0.4, 0.66, d / 2 + 0.13]} color="#e8e8e4" shadow={false} sink />
    </group>
  );
};
// 家：形の番号で、大きさ・階数・屋根・付け足し（車庫・ポーチ・ベランダ）を変える
export const VHouse: React.FC<{at: V3; rotY: number; s: number; wall: string; roof: string; kind: number; glow: number; seed: number; mail?: boolean}> = ({at, rotY, s, wall, roof, kind, glow, seed, mail = true}) => {
  const dims = [
    {w: 1.4, d: 1.1, h: 0.9},
    {w: 1.2, d: 1.05, h: 1.45},
    {w: 1.75, d: 1.0, h: 0.78},
    {w: 1.3, d: 1.05, h: 1.25},
    {w: 1.1, d: 1.3, h: 1.0},
  ][kind];
  return (
    <group position={at} rotation={[0, rotY, 0]} scale={s * (0.92 + 0.16 * rnd(seed + 50))}>
      {kind === 3 ? <BoxHouse wall={wall} glow={glow} /> : <House at={[0, 0, 0]} w={dims.w} d={dims.d} h={dims.h} wall={wall} roof={roof} glow={glow} />}
      {/* 外壁の仕上げ（前と両横）と屋根の段 */}
      <HouseSkin w={dims.w} d={dims.d} h={dims.h} seed={seed} roof={kind !== 3} />
      <Garden w={dims.w} d={dims.d} seed={seed} />
      {/* 2階建て：2階の窓の列とベランダ */}
      {kind === 1 && (
        <group>
          {[-1, 1].map((q) => (
            <mesh key={q} position={[q * 0.3, 1.36, dims.d / 2 + 0.006]} userData={{lintSkip: true}}>
              <planeGeometry args={[0.24, 0.22]} />
              {glassM(glow)}
            </mesh>
          ))}
          <RBox w={0.9} h={0.05} d={0.22} r={0.01} at={[0, 1.08, dims.d / 2 + 0.11]} color="#f1efe9" shadow={false} sink />
          <RBox w={0.9} h={0.16} d={0.02} r={0.005} at={[0, 1.13, dims.d / 2 + 0.215]} color="#f1efe9" shadow={false} sink />
        </group>
      )}
      {/* 横長の家：横に車庫（シャッター） */}
      {kind === 2 && (
        <group position={[dims.w / 2 + 0.36, 0, 0.05]}>
          <RBox w={0.66} h={0.62} d={0.9} r={0.02} at={[0, 0, 0]} color={WALLS[(seed + 3) % 9]} shadow={false} />
          <RBox w={0.72} h={0.05} d={0.96} r={0.01} at={[0, 0.62, 0]} color="#8a8f96" shadow={false} sink />
          <mesh position={[0, 0.27, 0.456]} userData={{lintSkip: true}}>
            <planeGeometry args={[0.5, 0.46]} />
            <meshStandardMaterial color="#b9bec5" roughness={0.6} />
          </mesh>
        </group>
      )}
      {/* たて長の家：屋根つきのポーチと柱 */}
      {kind === 4 && (
        <group position={[0, 0, dims.d / 2]}>
          <RBox w={0.7} h={0.04} d={0.3} r={0.01} at={[0, 0.62, 0.15]} color={roof} shadow={false} sink />
          {[-0.3, 0.3].map((x) => (
            <RBox key={x} w={0.04} h={0.54} d={0.04} r={0.01} at={[x, 0.08, 0.27]} color="#f1efe9" shadow={false} />
          ))}
        </group>
      )}
      {/* 小物：郵便受け・鉢植え */}
      {mail && <Mailbox at={[dims.w / 2 - 0.1, 0, dims.d / 2 + 0.2]} />}
      {seed % 2 === 0 && <Plant at={[-dims.w / 2 + 0.12, 0, dims.d / 2 + 0.18]} s={0.32} seed={seed + 2} />}
    </group>
  );
};
export const Town: React.FC<{lit: number}> = ({lit}) => (
  <group>
    <Road at={[30, -5.99, -37.8]} rotY={0} len={60} w={2.0} />
    <Road at={[27, -5.985, -27]} rotY={Math.PI / 2} len={18} w={1.6} />
    <Road at={[30, -5.99, -25.5]} rotY={0} len={50} w={1.6} />
    {/* 道の汚れ・補修跡、交差点の止まれ線 */}
    <Overlay map={roadWearTex()} w={60} h={2.0} at={[30, -5.982, -37.8]} rot={[-Math.PI / 2, 0, 0]} o={0.9} rep={[6, 1]} />
    <Overlay map={roadWearTex()} w={50} h={1.6} at={[30, -5.982, -25.5]} rot={[-Math.PI / 2, 0, 0]} o={0.9} rep={[5, 1]} />
    <Overlay map={roadWearTex()} w={18} h={1.6} at={[27, -5.978, -27]} rot={[-Math.PI / 2, 0, Math.PI / 2]} o={0.9} rep={[2, 1]} />
    {[[27, -35.6], [27, -27.9]].map(([x, z], k) => (
      <mesh key={k} position={[x, -5.976, z]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[1.5, 0.12]} />
        <meshStandardMaterial color="#eeeeea" roughness={0.9} />
      </mesh>
    ))}
    {[[18, -37.4], [36, -25.6], [44, -38.2]].map(([x, z], k) => (
      <mesh key={'mh' + k} position={[x, -5.979, z]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
        <circleGeometry args={[0.22, 20]} />
        <meshStandardMaterial color="#3d3f44" roughness={0.6} metalness={0.3} />
      </mesh>
    ))}
    {HOUSES.map(([x, z, r, wall, roof, kind], i) => (
      <group key={i}>
        <VHouse at={[x, -6, z]} rotY={r} s={2.5} wall={wall} roof={roof} kind={kind} glow={lit} seed={i} mail={![[20, -38.4], [33.8, -26.2], [14.5, -25.9]].some(([cx, cz]) => Math.hypot(cx - x, cz - z) < 4)} />
        <Fence at={[x, -6, z + 2.0 * Math.sign(Math.cos(r))]} len={4.2} h={0.55} color="#f4f1ea" />
        {i % 3 === 0 && <Bush at={[x + 2.3, -6, z]} s={1.4} seed={i} />}
        {i % 4 === 1 && <Tree at={[x - 2.3, -6, z - 0.8]} s={1.9} seed={i} />}
      </group>
    ))}
    {[12, 20, 34, 42, 50].map((x, i) => (
      <group key={i}>
        <UtilityPole at={[x, -6, -36.3]} h={4.6} transformer={i % 2 === 0} />
      </group>
    ))}
    {[16, 30, 46].map((x, i) => (
      <StreetLamp key={i} at={[x + 2, -6, -39.4]} rotY={Math.PI} on={lit > 0.5} h={2.6} />
    ))}
    <Model name="kenney/sedan" at={[20, -6, -38.4]} rotY={Math.PI / 2} h={1.3} />
    <Model name="kenney/suv" at={[33.8, -6, -26.2]} rotY={-Math.PI / 2} h={1.5} />
    <Model name="kenney/suv" at={[14.5, -6, -25.9]} rotY={Math.PI / 2} h={1.5} />
    {Array.from({length: 7}, (_, i) => (
      <Pine key={i} at={[58 + rnd(i) * 8, -6, -40 + i * 3.4]} s={2.4} />
    ))}
    <Fence at={[30, -6, -44.4]} len={50} h={0.55} />
  </group>
);

export {Sandbags, Boards, Arrow, Sign};

// ---- 観測室の中 ----
const WA0 = 0.68, WA1 = 1.3; // 窓の範囲（π の倍数）
// 人(Person2)は s=2.2 で約1.5。机・椅子は 0.85 倍で、天板が腰の少し上に来る
export const PS2 = 2.2;
const FS = 0.85;
const plankTex = () => {
  const t = pixTex('wx2-plank', 512, 512, (x, y) => {
    const row = Math.floor(y / 64), off = (row * 173) % 512;
    const seam = (y % 64 < 2) || ((x + off) % 256 < 2) ? 0.82 : 1;
    const n = 0.92 + 0.08 * fbm(x * 0.01 + row * 5, y * 0.2, 61, 3);
    const k = seam * n * (0.95 + 0.05 * rnd(row * 7 + Math.floor((x + off) / 256)));
    return [Math.round(196 * k), Math.round(146 * k), Math.round(100 * k), 255]; // 温かい木の床
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 6);
  return t;
};
const doorTex = () => {
  const t = canvasTex('wx2-door', 256, 128, (g) => {
    g.fillStyle = '#b08f6c';
    g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#8a6d50';
    g.lineWidth = 4;
    g.strokeRect(8, 8, 116, 112);
    g.strokeRect(132, 8, 116, 112);
    g.fillStyle = '#e2d2b8';
    g.fillRect(108, 54, 8, 22);
    g.fillRect(140, 54, 8, 22);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(16, 1);
  return t;
};
// 窓の下の作りつけの棚（窓台の高さ）と、その上の物：双眼鏡・雨量計・本・マグ・小さな鉢
const SillCounter: React.FC = () => (
  <group>
    <mesh position={[0, 0.37, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[8.95, 8.95, 0.74, 72, 1, true, Math.PI * WA0, Math.PI * (WA1 - WA0)]} />
      <meshStandardMaterial color="#a98a68" roughness={0.8} side={THREE.BackSide} />
    </mesh>
    <mesh position={[0, 0.37, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[8.4, 8.4, 0.74, 72, 1, true, Math.PI * (WA0 + 0.0), Math.PI * (WA1 - WA0)]} />
      <meshStandardMaterial map={doorTex()} roughness={0.8} side={THREE.DoubleSide} />
    </mesh>
    {[0.74, 0.86, 0.97, 1.08, 1.17, 1.24].map((d, i) => {
      const a = Math.PI * d, r = 8.65;
      const at: V3 = [Math.sin(a) * r, 0.77, Math.cos(a) * r];
      const ry = a + Math.PI;
      if (i === 0 || i === 3) return <Plant key={i} at={at} s={0.9} seed={i + 11} />;
      if (i === 1) return <PaperStack key={i} at={at} rotY={ry + 0.3} n={12} seed={i + 5} />;
      if (i === 2)
        return (
          <group key={i} position={at} rotation={[0, ry, 0]}>
            {[-0.07, 0.07].map((q) => (
              <mesh key={q} position={[q, 0.07, 0]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
                <cylinderGeometry args={[0.05, 0.055, 0.16, 16]} />
                <meshStandardMaterial color="#2b2f36" roughness={0.5} />
              </mesh>
            ))}
          </group>
        );
      if (i === 4) return <Mug key={i} at={at} rotY={ry} />;
      return (
        <group key={i} position={at}>
          <mesh position={[0, 0.16, 0]} userData={{lintSkip: true}}>
            <cylinderGeometry args={[0.09, 0.07, 0.32, 20]} />
            <meshStandardMaterial color="#dfe9f2" transparent opacity={0.7} roughness={0.2} />
          </mesh>
        </group>
      );
    })}
  </group>
);
const floorLightTex = () =>
  canvasTex('wx2-floorlight', 128, 256, (g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.55, 'rgba(255,255,255,0.35)');
    gr.addColorStop(1, 'rgba(255,255,255,1)');
    g.fillStyle = gr;
    g.fillRect(10, 0, 108, 256);
  });
export const Room2: React.FC<{scr: number; ped: number; satTex?: THREE.Texture; sun?: number}> = ({scr, ped, satTex, sun = 0}) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} userData={{lintSkip: true}}>
      <circleGeometry args={[9.3, 72]} />
      <meshStandardMaterial map={plankTex()} roughness={0.8} />
    </mesh>
    {/* 床の敷物（地図の模様の丸いじゅうたん） */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, 0]} userData={{lintSkip: true}}>
      <ringGeometry args={[1.6, 3.4, 72]} />
      <meshStandardMaterial color="#e3c9a2" roughness={1} />
    </mesh>
    {[1.75, 3.25].map((r) => (
      <mesh key={r} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.009, 0]} userData={{lintSkip: true}}>
        <ringGeometry args={[r, r + 0.05, 96]} />
        <meshStandardMaterial color="#c0704a" roughness={1} />
      </mesh>
    ))}
    {/* 奥の壁：海の側は床近くまでの大きな窓。左右は壁（画面・計器） */}
    <mesh position={[0, 0.375, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[9, 9, 0.75, 72, 1, true, Math.PI * 0.5, Math.PI]} />
      <meshStandardMaterial color="#b98a5e" roughness={0.95} side={THREE.BackSide} />
    </mesh>
    {[[0.5, WA0 - 0.5], [WA1, 1.5 - WA1]].map(([st, len], i) => (
      <mesh key={i} position={[0, 2.95, 0]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[9, 9, 4.4, 48, 1, true, Math.PI * st, Math.PI * len]} />
        <meshStandardMaterial color="#efdfc6" roughness={1} side={THREE.BackSide} />
      </mesh>
    ))}
    <mesh position={[0, 4.85, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[9, 9, 0.6, 72, 1, true, Math.PI * WA0, Math.PI * (WA1 - WA0)]} />
      <meshStandardMaterial color="#efdfc6" roughness={1} side={THREE.BackSide} />
    </mesh>
    {/* 窓の両端のカーテン（たっぷりのひだ。光の向きは窓のまま） */}
    {[WA0 + 0.012, WA1 - 0.012].map((d, i) => (
      <group key={'cur' + i}>
        {Array.from({length: 7}, (_, k) => {
          const a = Math.PI * (d + (i ? -1 : 1) * (k - 3) * 0.0042);
          return (
            <mesh key={k} position={[Math.sin(a) * (8.78 - 0.06 * (k % 2)), 2.5, Math.cos(a) * (8.78 - 0.06 * (k % 2))]} userData={{lintSkip: true}}>
              <cylinderGeometry args={[0.085, 0.1, 4.6, 12]} />
              <meshStandardMaterial color={k % 2 ? '#e8cfa8' : '#f1dcbb'} roughness={1} />
            </mesh>
          );
        })}
      </group>
    ))}
    {/* 窓台 */}
    <mesh position={[0, 0.775, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <ringGeometry args={[8.4, 9.0, 72, 1, Math.PI * WA0 - Math.PI / 2, Math.PI * (WA1 - WA0)]} />
      <meshStandardMaterial color="#c7a57d" roughness={0.6} side={THREE.DoubleSide} />
    </mesh>
    {/* 窓の桟 */}
    {Array.from({length: 9}, (_, i) => {
      const a = Math.PI * (WA0 + ((WA1 - WA0) * i) / 8);
      return (
        <mesh key={i} position={[Math.sin(a) * 8.97, 2.65, Math.cos(a) * 8.97]} rotation={[0, a, 0]} userData={{lintSkip: true}}>
          <boxGeometry args={[0.1, 3.8, 0.1]} />
          <meshStandardMaterial color="#eef1f4" roughness={0.6} />
        </mesh>
      );
    })}
    <mesh position={[0, 3.2, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[8.96, 8.96, 0.06, 72, 1, true, Math.PI * WA0, Math.PI * (WA1 - WA0)]} />
      <meshStandardMaterial color="#eef1f4" roughness={0.6} side={THREE.DoubleSide} />
    </mesh>
    {/* ガラス（ごく薄い青） */}
    <mesh position={[0, 2.65, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[8.99, 8.99, 3.8, 72, 1, true, Math.PI * WA0, Math.PI * (WA1 - WA0)]} />
      <meshBasicMaterial color="#cfe6ff" transparent opacity={0.06} side={THREE.BackSide} depthWrite={false} />
    </mesh>
    {/* 左右の壁の画面：衛星（台風）・雨雲レーダー・天気図・気温 */}
    {[1.375, 1.445, 0.555, 0.625].map((d, i) => {
      const a = Math.PI * d;
      return (
        <group key={i} position={[Math.sin(a) * 8.9, 1.75, Math.cos(a) * 8.9]} rotation={[0, a + Math.PI, 0]}>
          <RBox w={1.98} h={1.14} d={0.06} r={0.03} at={[0, -0.57, -0.04]} color="#2b3440" shadow={false} />
          <mesh userData={{lintSkip: true}}>
            <planeGeometry args={[1.85, 1.04]} />
            <meshBasicMaterial map={i === 0 && satTex ? satTex : wallTex([2, 1, 0, 3][i])} color={new THREE.Color('#2a3442').lerp(new THREE.Color('#ffffff'), scr)} toneMapped={false} />
          </mesh>
        </group>
      );
    })}
    {/* 画面の前の観測卓：モニター・書類・マグ・灯り・椅子 */}
    {[1.375, 1.445, 0.555, 0.625].map((d, i) => {
      const a = Math.PI * d;
      const x = Math.sin(a) * 7.8, z = Math.cos(a) * 7.8, ry = a + Math.PI;
      return (
        <group key={i} position={[x, 0, z]} rotation={[0, ry, 0]} scale={FS}>
          <Desk at={[0, 0, 0]} rotY={0} w={1.6} d={0.7} />
          <DesktopPC at={[-0.35, 0.795, -0.12]} rotY={0} on={1} accent={['#7fd1ff', '#ffd166', '#9be7a0', '#ff9f80'][i]} />
          <PaperStack at={[0.35, 0.795, 0.05]} rotY={0.2} n={8} seed={i} />
          {i % 2 === 0 ? <Mug at={[0.62, 0.795, -0.1]} rotY={0} /> : <DeskLamp at={[0.6, 0.795, -0.18]} rotY={2.6} />}
          <Chair at={[0, 0, 0.8]} rotY={Math.PI + (rnd(i) - 0.5) * 0.6} />
        </group>
      );
    })}
    {/* 壁の端の本棚と、窓の両端の大きな鉢植え */}
    {[0.47, 1.53].map((d, i) => (
      <group key={i}>
        <Bookshelf at={[Math.sin(Math.PI * d) * 8.6, 0, Math.cos(Math.PI * d) * 8.6]} rotY={Math.PI * d + Math.PI} w={1.4} h={2.1} n={5} seed={i + 3} />
        <Bookshelf at={[Math.sin(Math.PI * (d + (i ? 0.055 : -0.055))) * 8.6, 0, Math.cos(Math.PI * (d + (i ? 0.055 : -0.055))) * 8.6]} rotY={Math.PI * (d + (i ? 0.055 : -0.055)) + Math.PI} w={1.4} h={2.1} n={5} seed={i + 7} />
      </group>
    ))}
    {[WA0 + 0.025, WA1 - 0.025].map((d, i) => (
      <Plant key={i} at={[Math.sin(Math.PI * d) * 8.2, 0, Math.cos(Math.PI * d) * 8.2]} s={2.4} seed={i * 4 + 1} />
    ))}
    {/* 観測用の気球（ゾンデ）を置いた台 */}
    <group position={[Math.sin(Math.PI * 0.73) * 7.9, 0, Math.cos(Math.PI * 0.73) * 7.9]}>
      <RBox w={0.7} h={0.6} d={0.5} r={0.04} at={[0, 0, 0]} color="#a8784e" shadow={false} />
      <RBox w={0.22} h={0.14} d={0.16} r={0.03} at={[0, 0.6, 0]} color="#f0a040" shadow={false} />
      <mesh position={[0, 1.15, 0]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.006, 0.006, 0.8, 6]} />
        <meshBasicMaterial color="#555" />
      </mesh>
      <mesh position={[0, 1.95, 0]} scale={[1, 1.12, 1]}>
        <sphereGeometry args={[0.42, 32, 24]} />
        <meshStandardMaterial color="#f7f4ee" roughness={0.35} />
      </mesh>
    </group>
    {/* 風速計（三つの杯） */}
    <group position={[Math.sin(Math.PI * 1.265) * 7.9, 0, Math.cos(Math.PI * 1.265) * 7.9]}>
      <RBox w={0.6} h={0.9} d={0.45} r={0.04} at={[0, 0, 0]} color="#b08560" shadow={false} />
      <mesh position={[0, 1.15, 0]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />
        <meshStandardMaterial color="#7d8792" metalness={0.5} />
      </mesh>
      {[0, 1, 2].map((k) => {
        const aa = (k / 3) * Math.PI * 2;
        return (
          <group key={k} position={[0, 1.4, 0]} rotation={[0, aa, 0]}>
            <mesh position={[0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]} userData={{lintSkip: true}}>
              <cylinderGeometry args={[0.008, 0.008, 0.3, 6]} />
              <meshStandardMaterial color="#7d8792" />
            </mesh>
            <mesh position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]} userData={{lintSkip: true}}>
              <sphereGeometry args={[0.06, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#e8eef3" side={THREE.DoubleSide} />
            </mesh>
          </group>
        );
      })}
    </group>
    {/* 気圧計と時計（壁に掛ける） */}
    {[0.59, 1.41].map((d, i) => (
      <group key={i} position={[Math.sin(Math.PI * d) * 8.9, 2.85, Math.cos(Math.PI * d) * 8.9]} rotation={[0, Math.PI * d + Math.PI, 0]}>
        <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.32, 0.32, 0.05, 40]} />
          <meshStandardMaterial color="#b08a4a" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0, 0.05]} userData={{lintSkip: true}}>
          <circleGeometry args={[0.27, 40]} />
          <meshBasicMaterial map={gaugeTex()} toneMapped={false} />
        </mesh>
      </group>
    ))}
    <SillCounter />
    {/* 窓から床に落ちる光（桟の数だけ、窓ぎわが明るく奥へ消える）。sun で強さが変わる */}
    {sun > 0.01 &&
      Array.from({length: 8}, (_, i) => {
        const a = Math.PI * (WA0 + ((WA1 - WA0) * (i + 0.5)) / 8);
        return (
          <mesh key={i} position={[Math.sin(a) * 5.6 + 0.9, 0.012, Math.cos(a) * 5.6]} rotation={[-Math.PI / 2, 0, a + 0.3]} userData={{lintSkip: true}}>
            <planeGeometry args={[1.7, 5.6]} />
            <meshBasicMaterial map={floorLightTex()} transparent opacity={0.36 * sun} depthWrite={false} blending={THREE.AdditiveBlending} color="#dce8ff" toneMapped={false} />
          </mesh>
        );
      })}
    {/* 台座 */}
    <mesh position={[0, 0.2, 0]}>
      <cylinderGeometry args={[0.95, 1.1, 0.4, 48]} />
      <meshStandardMaterial color="#e9eef4" roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.405, 0]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <ringGeometry args={[0.55, 0.9, 48]} />
      <meshBasicMaterial color={new THREE.Color('#aab6c4').lerp(new THREE.Color('#7fc4ff'), ped)} toneMapped={false} />
    </mesh>
    <mesh position={[0, 0.5, 0]}>
      <cylinderGeometry args={[0.08, 0.12, 0.2, 16]} />
      <meshStandardMaterial color="#b8c4d2" metalness={0.4} roughness={0.4} />
    </mesh>
    <Shade w={2.6} d={2.6} at={[0, 0, 0]} round o={0.2} />
    {/* 研究者の机（人と同じ縮尺：机の天板は腰の高さ） */}
    <group position={[-3.9, 0, -0.6]} rotation={[0, 0.9, 0]} scale={FS}>
      <Desk at={[0, 0, 0]} rotY={0} w={1.4} d={0.7} />
      <DesktopPC at={[-0.3, 0.795, -0.12]} rotY={0} on={1} />
      <PaperStack at={[0.38, 0.795, 0.05]} rotY={0.15} n={6} seed={2} />
      <Mug at={[0.58, 0.795, -0.18]} rotY={0.4} />
      <Chair at={[0, 0, 0.62]} rotY={Math.PI + 0.2} />
    </group>
    <group position={[3.9, 0, -1.4]} rotation={[0, -0.9, 0]} scale={FS}>
      <Desk at={[0, 0, 0]} rotY={0} w={1.6} d={0.75} />
      <DesktopPC at={[0, 0.795, -0.15]} rotY={0} on={1} accent="#ffd166" />
      <PaperStack at={[0.55, 0.795, 0.05]} rotY={0.3} n={10} seed={4} />
      <Chair at={[0.1, 0, 0.66]} rotY={Math.PI - 0.3} />
    </group>
  </group>
);

// 事務椅子（座面・背もたれ・脚）
export const Chair: React.FC<{at: V3; rotY: number}> = ({at, rotY}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <RBox w={0.46} h={0.08} d={0.44} r={0.03} at={[0, 0.46, 0]} color="#37506b" shadow={false} />
    <RBox w={0.44} h={0.5} d={0.07} r={0.03} at={[0, 0.56, -0.2]} color="#37506b" shadow={false} />
    <mesh position={[0, 0.25, 0]} userData={{lintSkip: true}}>
      <cylinderGeometry args={[0.03, 0.03, 0.42, 10]} />
      <meshStandardMaterial color="#5c6670" metalness={0.5} />
    </mesh>
    {[0, 1, 2, 3, 4].map((k) => {
      const a = (k / 5) * Math.PI * 2;
      return (
        <mesh key={k} position={[Math.cos(a) * 0.15, 0.04, Math.sin(a) * 0.15]} rotation={[0, -a, 0]} userData={{lintSkip: true}}>
          <boxGeometry args={[0.3, 0.035, 0.04]} />
          <meshStandardMaterial color="#5c6670" metalness={0.5} />
        </mesh>
      );
    })}
  </group>
);
