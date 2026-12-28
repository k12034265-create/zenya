// 迷彩の布。色の名前の代わりに 'camo' と書くと、この模様になる（matOf が受ける）。模様は体について動く
import * as THREE from 'three';

let tex: THREE.CanvasTexture | null = null;
const base = () => {
  if (tex) return tex;
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!; g.fillStyle = '#8fa56c'; g.fillRect(0, 0, S, S);
  let n = 7; const rnd = () => {n = (n * 16807) % 2147483647; return n / 2147483647;};
  ([['#b5a878', 20, 30], ['#6a8453', 26, 32], ['#54663f', 20, 24]] as [string, number, number][]).forEach(([col, k, r]) => {
    g.fillStyle = col;
    for (let i = 0; i < k; i++) {
      const x = rnd() * S, y = rnd() * S, a = rnd() * 6.28, blobs = Array.from({length: 4}, (_, j) => [(j - 1.5) * r * 0.75, (rnd() - 0.5) * r * 0.9, r * (0.45 + 0.45 * rnd())]);
      // 端でつながるように、上下左右にも同じ形を描く
      [-S, 0, S].forEach((dx) => [-S, 0, S].forEach((dy) => blobs.forEach(([p, q, w]) => {g.beginPath(); g.arc(x + dx + p * Math.cos(a) - q * Math.sin(a), y + dy + p * Math.sin(a) + q * Math.cos(a), w, 0, 6.29); g.fill();})));
    }
  });
  tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
  return tex;
};
// u・v＝模様をくり返す回数
export const camoMat = (roughness = 0.9, u = 1, v = 1) => {const m = base().clone(); m.repeat.set(u, v); m.needsUpdate = true; return new THREE.MeshStandardMaterial({map: m, roughness, side: THREE.DoubleSide});};
