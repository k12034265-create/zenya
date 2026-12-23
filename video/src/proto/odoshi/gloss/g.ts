// 影・艶パターン3：艶を許す材質の印（水・ガラス・金属・画面は強く、木は少し。紙・布・肌・髪・粘土には付けない）
import * as THREE from 'three';
export const shine = <T extends THREE.Material>(m: T, rough: number, metal = 0, env = 1): T => { m.userData = {...m.userData, gloss: true, rough, metal, env}; return m; };
// 画面の艶：斜めの淡い映り込み1本（字の読みやすさを落とさないよう、右上の隅だけ）
let GL: THREE.MeshBasicMaterial | null = null;
export const glare = () => {
  if (GL) return GL;
  const c = document.createElement('canvas'); c.width = 256; c.height = 160; const x = c.getContext('2d')!;
  const band = (p: number, w: number, a: number) => { const gr = x.createLinearGradient(p - w, 0, p + w, w * 1.2); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.beginPath(); x.moveTo(p - w, 0); x.lineTo(p + w, 0); x.lineTo(p + w - 70, 160); x.lineTo(p - w - 70, 160); x.fill(); };
  band(212, 30, 0.55); band(252, 9, 0.4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  GL = new THREE.MeshBasicMaterial({map: t, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false});
  return GL;
};
