import * as THREE from "three";
import { tela } from "./base";

// O livro do fim é uma caixa de verdade (capa, lombada, miolo), 1 unidade = 1 px no plano da capa quando está de frente,
// para o quadro em que ele se solta ser idêntico à capa montada.
export const LW = 960, LH = 1440, LT = 128;
const DIST = 3400;

export const criaLivro3D = (capa: HTMLImageElement) => {
  const r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(1);
  r.setSize(1080, 1920, false);
  r.setClearColor(0, 0);
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera((2 * Math.atan(960 / DIST) * 180) / Math.PI, 1080 / 1920, 100, 9000);
  cam.position.set(0, 0, DIST);
  const tex = (src: HTMLImageElement | HTMLCanvasElement) => {
    const t = new THREE.Texture(src);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.needsUpdate = true;
    return t;
  };
  const [lc, l] = tela(LT * 2, LH * 2);
  l.fillStyle = "#10212B"; l.fillRect(0, 0, lc.width, lc.height);
  l.fillStyle = "#1B3140"; l.fillRect(lc.width - 26, 0, 26, lc.height);
  l.fillStyle = "#C08A55"; l.fillRect(0, 150, lc.width, 5); l.fillRect(0, lc.height - 155, lc.width, 5);
  l.save(); l.translate(lc.width / 2 - 8, lc.height / 2); l.rotate(Math.PI / 2); l.textAlign = "center"; l.textBaseline = "middle"; l.fillStyle = "#F8EEE4";
  l.font = '700 150px "EB Garamond"'; (l as unknown as { letterSpacing: string }).letterSpacing = "26px"; l.fillText("KRAKATIT", 120, 6);
  l.font = '500 74px "EB Garamond"'; (l as unknown as { letterSpacing: string }).letterSpacing = "14px"; l.fillText("KAREL ČAPEK", -860, 4); l.restore();
  const [mc, m] = tela(256, 1024);
  m.fillStyle = "#EFE4D2"; m.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 64; i++) { m.fillStyle = i % 3 ? "#DCCDB6" : "#C9B89E"; m.fillRect(i * 4, 0, 1.4, 1024); }
  const mat = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial(o);
  const mCapa = mat({ map: tex(capa) }), mLomb = mat({ map: tex(lc) }), mMiolo = mat({ map: tex(mc) }), mVerso = mat({ color: "#10212B" }), mTopo = mat({ color: "#E6D9C4" });
  const g = new THREE.Group(), caixa = new THREE.Group();
  const placa = (w: number, h: number, mt: THREE.Material) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); caixa.add(p); return p; };
  placa(LW, LH, mCapa);
  const lomb = placa(1, LH, mLomb); lomb.rotation.y = -Math.PI / 2; lomb.position.x = -LW / 2;
  const mio = placa(1, LH - 22, mMiolo); mio.rotation.y = Math.PI / 2; mio.position.x = LW / 2 - 9;
  const topo = placa(LW - 10, 1, mTopo); topo.rotation.x = -Math.PI / 2; topo.position.y = LH / 2 - 11;
  const chao = placa(LW - 10, 1, mTopo); chao.rotation.x = Math.PI / 2; chao.position.y = -LH / 2 + 11;
  const verso = placa(LW, LH, mVerso); verso.rotation.y = Math.PI;
  g.add(caixa); cena.add(g);
  return {
    /** Posição do centro em px de tela; giro e inclina em radianos; esp 0..1 = espessura que o livro ganha. */
    pinta: (x: number, y: number, k: number, giro: number, inclina: number, esp: number) => {
      const T = Math.max(1, LT * esp);
      for (const p of [lomb, mio]) { p.scale.x = T; p.position.z = -T / 2; }
      for (const p of [topo, chao]) { p.scale.y = T; p.position.z = -T / 2; }
      verso.position.z = -T;
      caixa.position.z = T / 2;
      g.position.set(x - 540, 960 - y, -T / 2);
      g.rotation.set(inclina, giro, 0, "XYZ");
      g.scale.setScalar(k);
      const v = Math.abs(Math.sin(giro));
      mCapa.color.setScalar(1 - 0.1 * v); mLomb.color.setScalar(0.72 + 0.6 * v); mMiolo.color.setScalar(0.8 + 0.2 * v);
      r.render(cena, cam);
      return r.domElement;
    },
  };
};
