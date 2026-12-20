// 「AIが2000年前の文字を読み解く」の美術（2026-12-20）。地下の書庫ひとつの世界。
// 生活感のある温かい基調：木の床・木の棚・暖色の漆喰の壁・ラグ・植物・家族写真・湯のみ・本。光は奥の高窓から一方向。
// 台本の文はコードに書かない（public/scroll/ に置く）。
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Magnifier, RBox, Shade} from '../../SoftKit';
import {Plant, Mug, Bookshelf, WallClock, OpenNotebook, Pen, DeskLamp} from '../../RoomKit';
import {canvasTex, rnd, V3} from '../wx/WX';
import {fbm} from '../wx2/Art';
import {Frame} from '../voice/Art';
import {ZSANS} from '../../zfonts';

export const PS = 2.2;
export const TOP = 0.78; // 作業台の天板の高さ
export const RX = 3.6, RZB = -3.2, RZF = 3.0, RH = 3.2; // 部屋：左右の壁 ±RX、奥の壁 RZB、天井 RH
export const SCR = {x: -0.5, y: TOP + 0.03 + 0.1, z: 0.28, r: 0.1, len: 0.42}; // 主役の巻物（軸は x）
export const BAND = {x0: -1.15, w: 2.6, y: 2.05, h: 0.42, z: 0.0, cols: 22}; // 広げた紙の帯（拡大した画像）
export const WINDOW = {x: 1.55, y: 2.62, w: 1.2, h: 0.75}; // 奥の壁の高窓（地上の光）

const pix = (key: string, w: number, h: number, px: (x: number, y: number) => [number, number, number, number]) =>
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

// ---- 質感 ----
const floorTex = () => {
  const t = pix('s-floor', 512, 512, (x, y) => {
    const row = Math.floor(y / 40), off = (row * 173) % 512;
    const seam = y % 40 < 2 || (x + off) % 300 < 2 ? 0.76 : 1;
    const grain = 0.9 + 0.1 * fbm(x * 0.006 + row * 3, y * 0.17, 7, 3);
    const tone = 0.88 + 0.14 * rnd(row * 13 + Math.floor((x + off) / 300));
    const k = seam * grain * tone;
    return [Math.round(168 * k), Math.round(112 * k), Math.round(70 * k), 255];
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(4, 4);
  return t;
};
const plasterTex = () => {
  // 上ほど少し暗い暖色のグラデーション（奥と天井を層で分ける）
  const t = pix('s-plaster2', 256, 512, (x, y) => {
    const n = 0.94 + 0.06 * fbm(x * 0.025, y * 0.025, 5, 4);
    const g = 0.78 + 0.22 * (y / 511);
    return [Math.round(232 * n * g), Math.round(184 * n * g), Math.round(134 * n * g), 255];
  });
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(3, 1);
  return t;
};
const rugTex = () =>
  canvasTex('s-rug', 512, 384, (g) => {
    g.fillStyle = '#9c3f30';
    g.fillRect(0, 0, 512, 384);
    g.strokeStyle = '#e6c086';
    g.lineWidth = 14;
    g.strokeRect(20, 20, 472, 344);
    g.strokeStyle = '#2f5566';
    g.lineWidth = 7;
    g.strokeRect(46, 46, 420, 292);
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 3; j++) {
        g.fillStyle = (i + j) % 2 ? '#e6c086' : '#2f5566';
        const cx = 110 + i * 73, cy = 120 + j * 72;
        g.beginPath();
        g.moveTo(cx, cy - 24);
        g.lineTo(cx + 20, cy);
        g.lineTo(cx, cy + 24);
        g.lineTo(cx - 20, cy);
        g.closePath();
        g.fill();
      }
  });
// 炭になった巻物の地肌と、切り口の渦
const charTex = () => {
  const t = pix('s-char', 256, 256, (x, y) => {
    const n = fbm(x * 0.05, y * 0.05, 11, 5);
    const crack = Math.abs(Math.sin(x * 0.09 + n * 6)) < 0.05 ? 0.55 : 1;
    const k = (0.55 + 0.6 * n) * crack;
    return [Math.round(58 * k), Math.round(44 * k), Math.round(34 * k), 255];
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
const capTex = () =>
  pix('s-cap2', 256, 256, (x, y) => {
    const dx = (x - 128) / 128, dy = (y - 128) / 128;
    const r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const n = fbm(x * 0.04, y * 0.04, 13, 4);
    // 押しつぶれた渦：層の線は細く途切れがち、焦げて黒い
    const ph = (r * 9 - a / (Math.PI * 2) + n * 1.6) % 1;
    const layer = ph < 0.12 && fbm(x * 0.09, y * 0.09, 17, 2) > 0.42 ? 1 : 0;
    const k = (0.45 + 0.5 * n) * (layer ? 1.35 : 1);
    return [Math.round(52 * k), Math.round(38 * k), Math.round(28 * k), 255];
  });
// 凸凹の炭の巻物の形（軸は y。使う所で回す）
const lumpGeo = (() => {
  const m: Record<string, THREE.CylinderGeometry> = {};
  return (seed: number) => {
    const k = 's' + (seed % 6);
    if (m[k]) return m[k];
    const g = new THREE.CylinderGeometry(1, 1, 1, 36, 10, false);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const a = Math.atan2(z, x);
      const r = Math.hypot(x, z);
      if (r > 0.5) {
        const d = 1 + 0.34 * (fbm(a * 3 + seed, y * 6 + seed * 2, seed, 4) - 0.5) + 0.08 * Math.sin(a * 2 + seed) + 0.04 * Math.sin(y * 19 + a * 5);
        p.setX(i, x * d);
        p.setZ(i, z * d * 0.88);
      }
    }
    g.computeVertexNormals();
    m[k] = g;
    return g;
  };
})();

// 渦巻き（巻物の中の巻き）：断面の渦を x 方向へ伸ばした面
const spiralGeo = (() => {
  let g: THREE.BufferGeometry | null = null;
  return () => {
    if (g) return g;
    const turns = 6, n = 360, pos: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const th = (i / n) * turns * Math.PI * 2;
      const r = 0.12 + 0.86 * (i / n);
      const y = r * Math.sin(th), z = r * Math.cos(th) * 0.88;
      pos.push(-0.5, y, z, 0.5, y, z);
      if (i < n) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
})();

// 渦の断面の線（細い管）
const spiralTube = (() => {
  let g: THREE.TubeGeometry | null = null;
  return () => {
    if (g) return g;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 400; i++) {
      const th = (i / 400) * 6 * Math.PI * 2, r = 0.12 + 0.86 * (i / 400);
      pts.push(new THREE.Vector3(0, r * Math.sin(th), r * Math.cos(th) * 0.88));
    }
    g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 800, 0.022, 5, false);
    return g;
  };
})();
// ---- 主役の巻物（xray 0..1 で透けて中の渦が見える）----
export const HeroScroll: React.FC<{xray: number; ringX: number; ringO: number; trace: number; glow: number; chips: number}> = ({xray, ringX, ringO, trace, glow, chips}) => {
  const ct = charTex();
  const cap = capTex();
  const geo = lumpGeo(3);
  return (
    <group position={[SCR.x, SCR.y, SCR.z]}>
      <group rotation={[0, 0, Math.PI / 2]} scale={[SCR.r, SCR.len, SCR.r]}>
        <mesh geometry={geo} userData={{lintSkip: true}}>
          <meshStandardMaterial attach="material-0" map={ct} color="#8a7868" roughness={1} transparent={xray > 0.01} opacity={1 - 0.85 * xray} depthWrite={xray < 0.3} emissive="#2a1a10" emissiveIntensity={0.15 + glow} />
          <meshStandardMaterial attach="material-1" map={cap} roughness={1} transparent={xray > 0.01} opacity={1 - 0.6 * xray} emissive="#2a1a10" emissiveIntensity={0.2 + glow} />
          <meshStandardMaterial attach="material-2" map={cap} roughness={1} transparent={xray > 0.01} opacity={1 - 0.6 * xray} emissive="#2a1a10" emissiveIntensity={0.2 + glow} />
        </mesh>
      </group>
      {xray > 0.01 && (
        <group>
          <mesh geometry={spiralGeo()} scale={[SCR.len * 0.96, SCR.r * 0.93, SCR.r * 0.93]} userData={{lintSkip: true}}>
            <meshBasicMaterial color="#8fd0ff" transparent opacity={0.12 * xray} side={THREE.DoubleSide} toneMapped={false} depthWrite={false} />
          </mesh>
          {[0.5].map((x) => (
            <mesh key={x} geometry={spiralTube()} position={[x * SCR.len, 0, 0]} scale={[1, SCR.r * 0.93, SCR.r * 0.93]} userData={{lintSkip: true}}>
              <meshBasicMaterial color="#bfe6ff" transparent opacity={0.95 * xray} toneMapped={false} depthWrite={false} />
            </mesh>
          ))}
        </group>
      )}
      {/* 巻きをたどる光の点：渦の内から外へ */}
      {trace > 0 && trace < 1 && (() => {
        const th = trace * 6 * Math.PI * 2, r = (0.12 + 0.86 * trace) * SCR.r * 0.93;
        return (
          <mesh position={[0, r * Math.sin(th), r * Math.cos(th) * 0.88]} userData={{lintSkip: true}}>
            <sphereGeometry args={[0.012, 12, 8]} />
            <meshBasicMaterial color="#ffffff" toneMapped={false} />
          </mesh>
        );
      })()}
      {/* X線の輪 */}
      {ringO > 0.01 && (
        <mesh position={[ringX, 0, 0]} rotation={[0, Math.PI / 2, 0]} userData={{lintSkip: true}}>
          <torusGeometry args={[SCR.r * 1.55, 0.006, 8, 64]} />
          <meshBasicMaterial color="#9fdcff" transparent opacity={ringO} toneMapped={false} />
        </mesh>
      )}
      {/* 崩れて落ちるかけら（chips 0..1） */}
      {chips > 0 &&
        Array.from({length: 9}, (_, i) => {
          const d = cl01((chips - i * 0.04) / 0.7);
          const fall = d * d;
          const x0 = SCR.len / 2 - 0.01 - rnd(i) * 0.03, y0 = SCR.r * (0.3 + 0.6 * rnd(i + 3));
          const z0 = SCR.r * (rnd(i + 7) - 0.5) * 1.4;
          const yEnd = -SCR.r - 0.03 + 0.005;
          return (
            <mesh key={i} position={[x0 + 0.09 * d + 0.01 * i * d, y0 + (yEnd - y0) * fall, z0 + 0.02 * d]} rotation={[d * 4 + i, d * 3, i]} userData={{lintSkip: true}}>
              <boxGeometry args={[0.012 + 0.008 * rnd(i + 9), 0.004, 0.01 + 0.006 * rnd(i + 11)]} />
              <meshStandardMaterial color="#2a1f18" roughness={1} />
            </mesh>
          );
        })}
    </group>
  );
};
const cl01 = (v: number) => Math.min(1, Math.max(0, v));

// ---- 広げた帯（拡大した画像）：un=広がり 0..1、reveal=墨が浮かんだ所まで(0..1)、ghost=元の高さの点線、last=最後の段の光 ----
const bandGeo = (() => {
  const m: Record<string, THREE.PlaneGeometry> = {};
  return (w: number, h: number) => {
    const k = w + ':' + h;
    if (m[k]) return m[k];
    const g = new THREE.PlaneGeometry(w, h, 80, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      p.setZ(i, -(x * x) / (2 * 5.5)); // ゆるく手前へ曲げる
    }
    g.computeVertexNormals();
    m[k] = g;
    return g;
  };
})();
const bandTex = () =>
  pix('s-band', 2048, 320, (x, y) => {
    // 焦げた上の縁（ぎざぎざ）と、ところどころの欠け
    const edge = 26 + 22 * fbm(x * 0.012, 3, 5, 4) + 10 * Math.sin(x * 0.05);
    const hole = fbm(x * 0.01, y * 0.02, 9, 3) > 0.78;
    if (y < edge || hole) return [0, 0, 0, 0];
    const fiber = 0.85 + 0.15 * Math.sin(y * 0.9 + fbm(x * 0.02, y * 0.1, 2, 2) * 4);
    const n = 0.75 + 0.35 * fbm(x * 0.008, y * 0.02, 4, 4);
    const k = fiber * n;
    const burnt = y < edge + 12 ? 0.6 : 1;
    return [Math.round(78 * k * burnt), Math.round(60 * k * burnt), Math.round(44 * k * burnt), 255];
  });
const GREEK = 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ';
const lettersTex = () =>
  canvasTex('s-letters2', 2048, 320, (g) => {
    g.clearRect(0, 0, 2048, 320);
    const cw = 2048 / BAND.cols;
    g.font = `700 25px ${ZSANS}`;
    g.textBaseline = 'top';
    for (let c = 0; c < BAND.cols; c++) {
      let s = c * 97 + 5;
      for (let r = 0; r < 8; r++) {
        const y = 62 + r * 30;
        let line = '';
        const n = 4 + Math.floor(rnd(s++) * 2);
        for (let i = 0; i < n; i++) line += GREEK[Math.floor(rnd(s++) * GREEK.length)];
        const x0 = c * cw + cw * 0.12;
        if (fbm(x0 * 0.01, y * 0.02, 9, 3) > 0.74) continue; // 欠けた所は書かない
        g.fillStyle = '#f6dfae';
        g.fillText(line, x0, y, cw * 0.78);
      }
    }
  });
const ghostTex = () =>
  canvasTex('s-ghost', 1024, 512, (g) => {
    g.clearRect(0, 0, 1024, 512);
    g.fillStyle = 'rgba(255,236,200,0.10)';
    g.fillRect(6, 6, 1012, 500);
    g.strokeStyle = 'rgba(255,240,210,0.95)';
    g.lineWidth = 6;
    g.setLineDash([26, 18]);
    g.beginPath();
    g.moveTo(6, 506);
    g.lineTo(6, 6);
    g.lineTo(1018, 6);
    g.lineTo(1018, 506);
    g.stroke();
  });
export const ClipOn: React.FC = () => {
  const {gl} = useThree();
  gl.localClippingEnabled = true;
  return null;
};
export const Band: React.FC<{un: number; reveal: number; ghost: number; last: number; o: number; dark: number}> = ({un, reveal, ghost, last, o, dark}) => {
  const right = BAND.x0 + BAND.w * un;
  const clipU = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);
  const clipR = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);
  clipU.constant = right;
  clipR.constant = BAND.x0 + BAND.w * reveal;
  if (o <= 0.01 || un <= 0.001) return null;
  const cx = BAND.x0 + BAND.w / 2;
  const geo = bandGeo(BAND.w, BAND.h);
  const cw = BAND.w / BAND.cols;
  const rr = 0.045 * Math.sqrt(Math.max(0, 1 - un)) + 0.012;
  return (
    <group>
      <mesh geometry={geo} position={[cx, BAND.y, BAND.z]} userData={{lintSkip: true}}>
        <meshStandardMaterial map={bandTex()} transparent alphaTest={0.4} roughness={1} side={THREE.DoubleSide} clippingPlanes={[clipU]} opacity={o} color={new THREE.Color('#ffffff').lerp(new THREE.Color('#3a3a3a'), dark)} emissive="#3a2616" emissiveIntensity={0.35 * (1 - dark)} />
      </mesh>
      {reveal > 0.001 && (
        <mesh geometry={geo} position={[cx, BAND.y, BAND.z + 0.004]} userData={{lintSkip: true}}>
          <meshBasicMaterial map={lettersTex()} transparent opacity={o} toneMapped={false} depthWrite={false} clippingPlanes={[clipU, clipR]} side={THREE.DoubleSide} />
        </mesh>
      )}
      {/* 広がる先の巻いた部分 */}
      {un < 0.999 && (
        <mesh position={[right, BAND.y, BAND.z - ((right - cx) * (right - cx)) / (2 * 5.5)]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[rr, rr, BAND.h * 0.92, 20]} />
          <meshStandardMaterial color="#3e2e22" roughness={1} />
        </mesh>
      )}
      {/* 元の高さ（失われた上の部分）の点線 */}
      {ghost > 0.01 && (
        <mesh position={[cx, BAND.y + BAND.h / 2 + BAND.h * 0.8 * ghost, BAND.z - 0.01]} scale={[1, ghost, 1]} userData={{lintSkip: true}}>
          <planeGeometry args={[BAND.w, BAND.h * 1.6]} />
          <meshBasicMaterial map={ghostTex()} transparent opacity={ghost} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {/* 最後の段の光の枠 */}
      {last > 0.01 && (() => {
        const x = BAND.x0 + cw * (BAND.cols - 0.5);
        const z = BAND.z - ((x - cx) * (x - cx)) / (2 * 5.5) + 0.012;
        return (
          <mesh position={[x, BAND.y + 0.01, z]} rotation={[0, -Math.atan((x - cx) / 5.5), 0]} scale={[(cw * 1.02) / 0.205, (BAND.h * 1.04) / 0.205, 1]} userData={{lintSkip: true}}>
            <ringGeometry args={[0.13, 0.145, 4, 1, Math.PI / 4]} />
            <meshBasicMaterial color="#ffd27a" transparent opacity={last} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        );
      })()}
    </group>
  );
};
// 確かめた印（帯の下に並ぶ緑の点）
export const Checks: React.FC<{n: number}> = ({n}) => {
  const cw = BAND.w / BAND.cols, cx = BAND.x0 + BAND.w / 2;
  return (
    <group>
      {Array.from({length: Math.min(BAND.cols, Math.floor(n))}, (_, i) => {
        const x = BAND.x0 + cw * (i + 0.5);
        const z = BAND.z - ((x - cx) * (x - cx)) / (2 * 5.5) + 0.01;
        const k = Math.min(1, n - i);
        return (
          <mesh key={i} position={[x, BAND.y - BAND.h / 2 - 0.05, z]} scale={0.6 + 0.4 * k} userData={{lintSkip: true}}>
            <circleGeometry args={[0.03, 24]} />
            <meshBasicMaterial color="#7fd88a" toneMapped={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---- 棚（壁一面の小さな仕切り。巻物を寝かせて、切り口をこちらへ）----
type Cubby = {p: V3; rotY: number; w: number; h: number; d: number};
export const CUBBIES: Cubby[] = (() => {
  const out: Cubby[] = [];
  // 左の壁：奥行き方向へ8列×5段
  for (let c = 0; c < 8; c++) for (let r = 0; r < 5; r++) out.push({p: [-RX + 0.24, 0.32 + r * 0.5, -2.85 + c * 0.56], rotY: Math.PI / 2, w: 0.54, h: 0.48, d: 0.46});
  // 奥の壁：高窓の左に7列×5段
  for (let c = 0; c < 7; c++) for (let r = 0; r < 5; r++) out.push({p: [-3.0 + c * 0.56, 0.32 + r * 0.5, RZB + 0.24], rotY: 0, w: 0.54, h: 0.48, d: 0.46});
  return out;
})();
// 灯りがともる順：入口に近い棚から奥へ
export const CUBBY_ORDER: number[] = CUBBIES.map((_, i) => i).sort((a, b) => {
  const pa = CUBBIES[a].p, pb = CUBBIES[b].p;
  const da = Math.hypot(pa[0] - 0.5, pa[2] - 2.5) + pa[1] * 0.15 + rnd(a) * 0.4;
  const db = Math.hypot(pb[0] - 0.5, pb[2] - 2.5) + pb[1] * 0.15 + rnd(b) * 0.4;
  return da - db;
});
export const Shelves: React.FC<{lit: (i: number) => number}> = ({lit}) => {
  const ct = charTex();
  const cap = capTex();
  const scrolls = useMemo(() => {
    const s: {p: V3; rotY: number; r: number; l: number; seed: number; cub: number}[] = [];
    CUBBIES.forEach((c, ci) => {
      const n = 2 + Math.floor(rnd(ci * 3.3) * 2);
      for (let k = 0; k < n; k++) {
        const r = 0.055 + 0.03 * rnd(ci * 7 + k);
        const off = (k - (n - 1) / 2) * 0.155 + 0.02 * (rnd(ci + k * 5) - 0.5);
        const lx = Math.cos(c.rotY), lz = -Math.sin(c.rotY);
        const y = c.p[1] - c.h / 2 + 0.03 + r * 0.9 + (k === 1 && n === 3 ? 0 : 0);
        s.push({p: [c.p[0] + lx * off, y, c.p[2] + lz * off], rotY: c.rotY, r, l: 0.3 + 0.1 * rnd(ci * 11 + k), seed: ci * 5 + k, cub: ci});
      }
    });
    return s;
  }, []);
  return (
    <group>
      {CUBBIES.map((c, i) => {
        const L = lit(i);
        const nx = Math.sin(c.rotY), nz = Math.cos(c.rotY); // 手前向き
        return (
          <group key={i}>
            <group position={c.p} rotation={[0, c.rotY, 0]}>
              {/* 板：下・上・左右（取り付け扱い） */}
              <RBox w={c.w} h={0.03} d={c.d} r={0.008} at={[0, -c.h / 2, 0]} color="#8a5a36" shadow={false} />
              <RBox w={c.w} h={0.03} d={c.d} r={0.008} at={[0, c.h / 2 - 0.03, 0]} color="#8a5a36" shadow={false} />
              <RBox w={0.03} h={c.h} d={c.d} r={0.008} at={[-c.w / 2 + 0.015, -c.h / 2, 0]} color="#7a4c2c" shadow={false} />
              {/* 奥の板 */}
              <mesh position={[0, 0, -c.d / 2 + 0.005]} userData={{lintSkip: true}}>
                <planeGeometry args={[c.w - 0.02, c.h - 0.02]} />
                <meshStandardMaterial color={L > 0.01 ? new THREE.Color('#9a6a44').lerp(new THREE.Color('#ffcf8a'), L) : '#9a6a44'} emissive="#ffb060" emissiveIntensity={0.9 * L} roughness={1} />
              </mesh>
              {/* 小さな札（真鍮） */}
              <mesh position={[0, -c.h / 2 - 0.035, c.d / 2 + 0.003]} userData={{lintSkip: true}}>
                <planeGeometry args={[0.1, 0.035]} />
                <meshStandardMaterial color="#efe2c4" roughness={1} />
              </mesh>
              {/* 灯り（上の板の下の小さな電球） */}
              <mesh position={[0, c.h / 2 - 0.05, c.d / 2 - 0.06]} userData={{lintSkip: true}}>
                <sphereGeometry args={[0.016, 10, 8]} />
                <meshBasicMaterial color={L > 0.01 ? new THREE.Color('#5a4030').lerp(new THREE.Color('#fff0c8'), L) : '#5a4030'} toneMapped={false} />
              </mesh>
              {/* 灯りのだまり（仕切りの中を照らす） */}
              {L > 0.01 && (
                <mesh position={[0, -c.h / 2 + 0.017, 0.02]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
                  <planeGeometry args={[c.w - 0.04, c.d - 0.04]} />
                  <meshBasicMaterial color="#ffc070" transparent opacity={0.55 * L} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
                </mesh>
              )}
            </group>
            {void nx}
            {void nz}
          </group>
        );
      })}
      {scrolls.map((s, i) => {
        const L = lit(s.cub);
        return (
          <group key={'sc' + i} position={s.p} rotation={[0, s.rotY, 0]}>
            <group rotation={[Math.PI / 2, 0, 0]} scale={[s.r, s.l, s.r]}>
              <mesh geometry={lumpGeo(s.seed)} userData={{lintSkip: true}}>
                <meshStandardMaterial attach="material-0" map={ct} roughness={1} emissive="#ff9a40" emissiveIntensity={0.18 * L} />
                <meshStandardMaterial attach="material-1" map={cap} roughness={1} emissive="#ff9a40" emissiveIntensity={0.35 * L} />
                <meshStandardMaterial attach="material-2" map={cap} roughness={1} emissive="#ff9a40" emissiveIntensity={0.35 * L} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
};

// ---- 部屋（壁・床・天井の梁・高窓・階段・暮らしの小物）----
export const Room: React.FC<{sun: number; lamp: number}> = ({sun, lamp}) => {
  const fl = floorTex();
  const pl = plasterTex();
  return (
    <group>
      {/* 床・ラグ */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (RZB + RZF) / 2]} userData={{lintSkip: true}}>
        <planeGeometry args={[RX * 2, RZF - RZB]} />
        <meshStandardMaterial map={fl} roughness={0.72} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.05, 0.004, 0.35]} userData={{lintSkip: true}}>
        <planeGeometry args={[3.2, 2.4]} />
        <meshStandardMaterial map={rugTex()} roughness={1} />
      </mesh>
      {/* 壁（暖かい漆喰）と腰の木の板 */}
      <mesh position={[0, RH / 2, RZB]} userData={{lintSkip: true}}>
        <planeGeometry args={[RX * 2, RH]} />
        <meshStandardMaterial map={pl} roughness={0.95} />
      </mesh>
      <mesh position={[-RX, RH / 2, (RZB + RZF) / 2]} rotation={[0, Math.PI / 2, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[RZF - RZB, RH]} />
        <meshStandardMaterial map={pl} roughness={0.95} />
      </mesh>
      <mesh position={[RX, RH / 2, (RZB + RZF) / 2]} rotation={[0, -Math.PI / 2, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[RZF - RZB, RH]} />
        <meshStandardMaterial map={pl} roughness={0.95} />
      </mesh>
      {/* 物の当たり検査が壁・床・天井を面として扱えるよう、見えない大きい面を重ねる（色も深度も書かない） */}
      {([
        [[0, 0, (RZB + RZF) / 2], [-Math.PI / 2, 0, 0]],
        [[0, RH, (RZB + RZF) / 2], [Math.PI / 2, 0, 0]],
        [[0, RH / 2, RZB], [0, 0, 0]],
        [[-RX, RH / 2, (RZB + RZF) / 2], [0, Math.PI / 2, 0]],
        [[RX, RH / 2, (RZB + RZF) / 2], [0, -Math.PI / 2, 0]],
      ] as [number[], number[]][]).map(([p, r], i) => (
        <mesh key={'ls' + i} position={p as any} rotation={r as any} userData={{lintSkip: true}}>
          <planeGeometry args={[9.6, 9.6]} />
          <meshBasicMaterial colorWrite={false} depthWrite={false} />
        </mesh>
      ))}
      {/* 天井と梁 */}
      <mesh position={[0, RH, (RZB + RZF) / 2]} rotation={[Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
        <planeGeometry args={[RX * 2, RZF - RZB]} />
        <meshStandardMaterial color="#cfa77a" roughness={1} />
      </mesh>
      {[-2.4, -1.0, 0.4, 1.8].map((z) => (
        <RBox key={'bm' + z} w={RX * 2} h={0.16} d={0.18} r={0.02} at={[0, RH - 0.16, z]} color="#6a4428" shadow={false} />
      ))}
      {/* 奥の高窓（地上の光）：窓枠・空・光の柱 */}
      <group position={[WINDOW.x, WINDOW.y, RZB + 0.01]}>
        <mesh userData={{lintSkip: true}}>
          <planeGeometry args={[WINDOW.w, WINDOW.h]} />
          <meshBasicMaterial color={new THREE.Color('#9db8cc').lerp(new THREE.Color('#fff4d8'), sun)} toneMapped={false} />
        </mesh>
        {[-1, 0, 1].map((k) => (
          <RBox key={'mu' + k} w={0.04} h={WINDOW.h} d={0.05} r={0.008} at={[k * WINDOW.w * 0.5, -WINDOW.h / 2, 0.02]} color="#5a3a22" shadow={false} sink />
        ))}
        {[-1, 1].map((k) => (
          <RBox key={'tr' + k} w={WINDOW.w + 0.06} h={0.05} d={0.06} r={0.01} at={[0, k * WINDOW.h * 0.5 - 0.025, 0.02]} color="#5a3a22" shadow={false} />
        ))}
      </group>
      {/* 光の柱（窓から作業台の手前の床へ）と、床の光のだまり */}
      <mesh position={[WINDOW.x * 0.55, 1.45, -1.35]} rotation={[0.72, 0, 0.32]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.42, 0.95, 3.9, 24, 1, true]} />
        <meshBasicMaterial color="#ffe2a8" transparent opacity={0.01 + 0.035 * sun} toneMapped={false} depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.3]} position={[0.45, 0.008, 0.25]} userData={{lintSkip: true}}>
        <circleGeometry args={[0.95, 40]} />
        <meshBasicMaterial color="#ffd690" transparent opacity={0.06 + 0.22 * sun} toneMapped={false} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      {/* 右の壁：上へ続く木の階段（地上への出口） */}
      {Array.from({length: 11}, (_, i) => {
        const y = 0.29 * (i + 1), z = 2.4 - i * 0.3;
        return <RBox key={'st' + i} w={0.95} h={0.06} d={0.32} r={0.01} at={[RX - 0.5, y - 0.06, z]} color="#8a5a36" shadow={false} />;
      })}
      <RBox w={0.06} h={3.2} d={0.06} r={0.01} at={[RX - 1.0, 0, 2.5]} color="#6a4428" shadow={false} />
      <mesh position={[RX - 1.0, 2.05, 0.9]} rotation={[Math.atan2(3.0, 3.3), 0, 0]} userData={{lintSkip: true}}>
        <cylinderGeometry args={[0.022, 0.022, 4.4, 10]} />
        <meshStandardMaterial color="#6a4428" roughness={0.6} />
      </mesh>
      {/* 右の壁の暮らし：本棚・時計・家族写真・ひじ掛け椅子と膝かけ・スタンドの灯り */}
      <Bookshelf at={[RX - 0.2, 0, -2.2]} rotY={-Math.PI / 2} w={1.1} h={1.9} n={5} seed={4} />
      <WallClock at={[RX - 0.02, 2.35, -1.0]} rotY={-Math.PI / 2} hour={9.4} r={0.15} />
      <Frame at={[RX - 0.02, 1.75, -1.25]} w={0.26} h={0.2} seed={0} rotY={-Math.PI / 2} />
      <Frame at={[RX - 0.02, 1.8, -0.82]} w={0.2} h={0.26} seed={1} rotY={-Math.PI / 2} />
      {/* 奥の壁：高窓の下の低い棚（植物・湯わかし・写真） */}
      <group position={[WINDOW.x, 0, RZB + 0.25]}>
        <Shade w={1.7} d={0.55} at={[0, 0, 0]} h={0.8} o={0.25} />
        <RBox w={1.6} h={0.8} d={0.45} r={0.02} at={[0, 0, 0]} color="#8a5a36" shadow={false} />
        {[-0.4, 0.4].map((x) => (
          <RBox key={x} w={0.7} h={0.6} d={0.01} r={0.004} at={[x, 0.1, 0.226]} color="#7a4c2c" shadow={false} />
        ))}
        <Plant at={[-0.6, 0.8, 0]} s={1.1} seed={2} />
        <Plant at={[0.62, 0.8, 0.02]} s={0.8} seed={5} />
        <Frame at={[0.0, 0.8 + 0.113, 0.0]} w={0.22} h={0.17} seed={2} standing />
        <Mug at={[0.28, 0.8, 0.06]} color="#c96a4a" />
      </group>
      {/* 部屋の手前の隅の大きな鉢 */}
      <Shade w={0.6} d={0.6} at={[-2.75, 0, 1.95]} h={0.3} o={0.3} round />
      <Plant at={[-2.75, 0, 1.95]} s={2.2} seed={1} />
      <Shade w={0.45} d={0.45} at={[2.0, 0, 2.3]} h={0.3} o={0.3} round />
      <Plant at={[2.0, 0, 2.3]} s={1.6} seed={3} />
      {/* 手前の層：ひじ掛け椅子と膝かけ、床の本の山 */}
      <group position={[1.35, 0, 1.75]} rotation={[0, -0.6, 0]}>
        <Shade w={0.95} d={0.9} at={[0, 0, 0]} h={0.5} o={0.32} />
        <RBox w={0.8} h={0.42} d={0.75} r={0.08} at={[0, 0, 0]} color="#7a4a5a" shadow={false} />
        <RBox w={0.8} h={0.5} d={0.18} r={0.08} at={[0, 0.42, -0.3]} color="#7a4a5a" shadow={false} />
        {[-1, 1].map((k) => <RBox key={k} w={0.16} h={0.22} d={0.75} r={0.07} at={[k * 0.36, 0.42, 0]} color="#6e4050" shadow={false} />)}
        <RBox w={0.5} h={0.04} d={0.55} r={0.02} at={[0.05, 0.42, 0.05]} color="#e9d7b0" shadow={false} />
      </group>
      {[0, 1, 2, 3].map((i) => (
        <RBox key={'fb' + i} w={0.3 - i * 0.02} h={0.06} d={0.22} r={0.008} at={[-1.95, i * 0.06, 2.15]} rotY={i * 0.25} color={['#a0523a', '#5a7a5a', '#d6b46a', '#3a5068'][i]} shadow={false} />
      ))}
      <Shade w={0.45} d={0.35} at={[-1.95, 0, 2.15]} h={0.25} o={0.28} />
      {/* 部屋の手前のつり下げの灯り */}
      <group position={[-1.7, RH - 0.16, 1.4]}>
        <mesh position={[0, -0.4, 0]} userData={{lintSkip: true}}>
          <cylinderGeometry args={[0.006, 0.006, 0.8, 6]} />
          <meshStandardMaterial color="#3a2a20" />
        </mesh>
        <mesh position={[0, -0.86, 0]} userData={{lintSkip: true}}>
          <sphereGeometry args={[0.2, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#2f5566" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.88, 0]} userData={{lintSkip: true}}>
          <sphereGeometry args={[0.07, 16, 10]} />
          <meshBasicMaterial color={new THREE.Color('#7a6248').lerp(new THREE.Color('#fff2cc'), lamp)} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
};

// ---- 作業台（主役の巻物を置く台・虫めがね・ノート・湯のみ・本・植物・家族写真）----
export const Desk: React.FC<{lampOn: number}> = ({lampOn}) => (
  <group>
    <Shade w={2.2} d={1.15} at={[0, 0, 0.25]} h={TOP} o={0.32} />
    <RBox w={2.0} h={0.06} d={1.0} r={0.02} at={[0, TOP - 0.06, 0.25]} color="#9a6a42" shadow={false} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => (
      <RBox key={i} w={0.08} h={TOP - 0.06} d={0.08} r={0.015} at={[a * 0.9, 0, 0.25 + b * 0.42]} color="#7d5232" shadow={false} />
    ))}
    {/* 巻物を寝かせる台（フェルト張り） */}
    <RBox w={0.5} h={0.03} d={0.28} r={0.01} at={[SCR.x, TOP, SCR.z]} color="#6a4428" shadow={false} />
    <mesh position={[SCR.x, TOP + 0.031, SCR.z]} rotation={[-Math.PI / 2, 0, 0]} userData={{lintSkip: true}}>
      <planeGeometry args={[0.48, 0.26]} />
      <meshStandardMaterial color="#2f5a4a" roughness={1} />
    </mesh>
    {/* 崩れたかけらの盆（3行目） */}
    <group position={[0.5, TOP, 0.5]}>
      <RBox w={0.34} h={0.025} d={0.24} r={0.01} at={[0, 0, 0]} color="#b08a5a" shadow={false} />
      {Array.from({length: 14}, (_, i) => (
        <mesh key={i} position={[(rnd(i) - 0.5) * 0.26, 0.03, (rnd(i + 20) - 0.5) * 0.16]} rotation={[0, rnd(i + 4) * 3, 0]} userData={{lintSkip: true}}>
          <boxGeometry args={[0.03 + 0.04 * rnd(i + 2), 0.008, 0.02 + 0.025 * rnd(i + 3)]} />
          <meshStandardMaterial color="#2e221a" roughness={1} />
        </mesh>
      ))}
    </group>
    <OpenNotebook at={[0.05, TOP, 0.5]} rotY={0.1} cover="#7a3a2a" />
    <Pen at={[0.22, TOP, 0.52]} rotY={0.6} />
    <Mug at={[0.82, TOP, 0.45]} color="#e8dccb" />
    <DeskLamp at={[0.95, TOP, 0.0]} rotY={2.4} on={lampOn > 0.5} color="#2f5566" />
    {/* 本の山 */}
    {[0, 1, 2].map((i) => (
      <RBox key={'bk' + i} w={0.26 - i * 0.02} h={0.045} d={0.19} r={0.006} at={[0.75, TOP + i * 0.045, -0.1]} rotY={i * 0.15} color={['#5a7a5a', '#a0523a', '#3a5068'][i]} shadow={false} />
    ))}
    <Plant at={[0.55, TOP, -0.12]} s={0.55} seed={6} />
    <Magnifier at={[-0.18, TOP, -0.1]} s={0.6} rotY={0.4} />
  </group>
);

// ---- 世界の中の数字 ----
// 帯の下の木の物差し（帯＝1.4mの紙。目盛りは0.1mごと）
const rulerTex = () =>
  canvasTex('s-ruler', 2048, 128, (g) => {
    g.fillStyle = '#d9b37a';
    g.fillRect(0, 0, 2048, 128);
    g.fillStyle = '#3a2a1c';
    for (let i = 0; i <= 14; i++) {
      const x = 4 + (i / 14) * 2036;
      g.fillRect(x - 2, 0, 4, i % 5 === 0 ? 58 : 34);
      for (let k = 1; k < 10 && i < 14; k++) g.fillRect(x + (k * 2036) / 140 - 1, 0, 2, 16);
    }
    g.font = `900 46px ${ZSANS}`;
    g.textBaseline = 'alphabetic';
    [[0, '0'], [5, '0.5 m'], [10, '1 m']].forEach(([i, l]) => g.fillText(l as string, 4 + ((i as number) / 14) * 2036 + 10, 112));
    g.fillStyle = '#9a2e14';
    g.font = `900 64px ${ZSANS}`;
    g.textAlign = 'right';
    g.fillText('1.4 m', 2036, 116);
  });
export const Ruler: React.FC<{k: number; o: number}> = ({k, o}) => {
  const clip = useMemo(() => new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), []);
  clip.constant = BAND.x0 + BAND.w * k + 0.001;
  if (o <= 0.01 || k <= 0.001) return null;
  const cx = BAND.x0 + BAND.w / 2;
  return (
    <mesh geometry={bandGeo(BAND.w, 0.11)} position={[cx, BAND.y - BAND.h / 2 - 0.14, BAND.z + 0.02]} userData={{lintSkip: true}}>
      <meshStandardMaterial map={rulerTex()} roughness={1} transparent opacity={o} clippingPlanes={[clip]} side={THREE.DoubleSide} />
    </mesh>
  );
};
// 各段の下の紙の札（段の番号）。n 枚目まで出す
const tagTex = (i: number, gold: boolean) =>
  canvasTex('s-tag' + i + (gold ? 'g' : ''), 128, 96, (g) => {
    g.fillStyle = gold ? '#f3c66a' : '#f2e6cc';
    g.fillRect(0, 0, 128, 96);
    g.strokeStyle = '#8a6a44';
    g.lineWidth = 4;
    g.strokeRect(2, 2, 124, 92);
    g.fillStyle = '#3a2a1c';
    g.font = `900 62px ${ZSANS}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(String(i + 1), 64, 52);
  });
export const ColTags: React.FC<{n: number; lastGold: number}> = ({n, lastGold}) => {
  const cw = BAND.w / BAND.cols, cx = BAND.x0 + BAND.w / 2;
  return (
    <group>
      {Array.from({length: Math.min(BAND.cols, Math.ceil(n))}, (_, i) => {
        const x = BAND.x0 + cw * (i + 0.5);
        const z = BAND.z - ((x - cx) * (x - cx)) / (2 * 5.5) + 0.02;
        const k = Math.min(1, Math.max(0, n - i));
        const gold = i === BAND.cols - 1 && lastGold > 0.5;
        return (
          <group key={i} position={[x, BAND.y - BAND.h / 2 - 0.13, z]} rotation={[0, -Math.atan((x - cx) / 5.5), 0]} scale={0.7 + 0.3 * k}>
            <mesh position={[0, 0.06, -0.002]} userData={{lintSkip: true}}>
              <planeGeometry args={[0.004, 0.06]} />
              <meshStandardMaterial color="#8a6a44" roughness={1} />
            </mesh>
            <mesh userData={{lintSkip: true}}>
              <planeGeometry args={[0.085, 0.064]} />
              <meshStandardMaterial map={tagTex(i, gold)} roughness={1} transparent opacity={k} emissive={gold ? '#ffcf70' : '#000000'} emissiveIntensity={gold ? 0.5 : 0} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};
// 立て掛けの黒板（チョークで「まだ巻いたまま 数百巻」）。w=書き進み 0..1
const chalkTex = (w: number, l1: string, l2: string) =>
  canvasTex('s-chalk' + w.toFixed(2) + l1 + l2, 512, 640, (g) => {
    g.fillStyle = '#2f3e36';
    g.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = 'rgba(255,255,255,0.03)';
      g.fillRect(rnd(i) * 512, rnd(i + 9) * 640, 60, 6);
    }
    g.save();
    g.beginPath();
    g.rect(0, 0, 512 * Math.min(1, w * 2), 330);
    g.rect(0, 330, 512 * Math.max(0, w * 2 - 1), 310);
    g.clip();
    g.fillStyle = '#f2eee0';
    g.textAlign = 'center';
    g.font = `800 56px ${ZSANS}`;
    g.fillText(l1, 256, 230, 470);
    g.font = `900 132px ${ZSANS}`;
    const wd = g.measureText(l2).width;
    if (wd > 470) g.font = `900 ${Math.floor((132 * 470) / wd)}px ${ZSANS}`;
    g.fillStyle = '#ffd98a';
    g.fillText(l2, 256, 470);
    g.restore();
  });
export const Chalkboard: React.FC<{at: V3; rotY: number; w: number; l1: string; l2: string}> = ({at, rotY, w, l1, l2}) => (
  <group position={at} rotation={[0, rotY, 0]}>
    <Shade w={0.75} d={0.55} at={[0, 0, -0.05]} h={0.6} o={0.3} />
    <group position={[0, 0, 0]} rotation={[-0.14, 0, 0]}>
      <RBox w={0.66} h={0.84} d={0.035} r={0.012} at={[0, 0.62, 0]} color="#8a5a36" shadow={false} />
      <mesh position={[0, 1.04, 0.019]} userData={{lintSkip: true}}>
        <planeGeometry args={[0.58, 0.72]} />
        <meshStandardMaterial map={chalkTex(Math.round(w * 20) / 20, l1, l2)} roughness={1} />
      </mesh>
      {[-1, 1].map((k) => <RBox key={k} w={0.04} h={0.62} d={0.04} r={0.01} at={[k * 0.28, 0, 0]} color="#6a4428" shadow={false} />)}
    </group>
    <group rotation={[0.3, 0, 0]} position={[0, 0, -0.75]}>
      <RBox w={0.04} h={1.3} d={0.03} r={0.01} at={[0, 0, -0.02]} color="#6a4428" shadow={false} />
    </group>
  </group>
);
