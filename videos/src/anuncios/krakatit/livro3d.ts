import * as THREE from "three";
import { tela } from "./base";

// O livro do fim é uma caixa de verdade (capa, lombada, miolo), 1 unidade = 1 px no plano da capa quando está de frente,
// para o quadro em que ele se solta ser idêntico à capa montada.
export const LW = 960, LH = 1440, LT = 128;
const DIST = 3400;

// a rolha do frasco, em px da capa original (1707 de largura)
const ROLHA = [[853, 553], [920, 630], [957, 815], [907, 868], [907, 887], [799, 887], [799, 868], [750, 815], [786, 630]];
const RX0 = 740, RY0 = 545, RW = 230, RH = 344, KL = LW / 1707;
export type Rolha = { x: number; y: number; z: number; giro: number; tomba: number };

export const criaLivro3D = (capa: HTMLImageElement, frasco: HTMLImageElement) => {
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
  // capa ainda sem a rolha: o fundo do círculo, tirado da própria capa ao lado do gargalo, cobre o lugar dela
  const [ac, ab] = tela(capa.width, capa.height), e = capa.width / 1707;
  ab.drawImage(capa, 0, 0);
  ab.save(); ab.beginPath(); ROLHA.forEach(([x, y], i) => { const fora = [853 + (x - 853) * 1.12, y < 700 ? y - 8 : y]; if (i) ab.lineTo(fora[0] * e, fora[1] * e); else ab.moveTo(fora[0] * e, fora[1] * e); }); ab.closePath(); ab.clip();
  ab.drawImage(capa, 1018 * e, 622 * e, 230 * e, 344 * e, RX0 * e - 1, RY0 * e - 1, RW * e + 2, RH * e + 2); ab.restore();
  const [rcv, rr] = tela(RW * 2, RH * 2);
  rr.scale(2, 2); rr.translate(-RX0, -RY0); rr.beginPath(); ROLHA.forEach(([x, y], i) => (i ? rr.lineTo(x, y) : rr.moveTo(x, y))); rr.closePath(); rr.clip(); rr.drawImage(frasco, 505, 553);
  const mat = (o: THREE.MeshBasicMaterialParameters) => new THREE.MeshBasicMaterial(o);
  const tCheia = tex(capa), tAberta = tex(ac), mRolha = mat({ map: tex(rcv), transparent: true, side: THREE.DoubleSide }), mCapa = mat({ map: tCheia }), mLomb = mat({ map: tex(lc) }), mMiolo = mat({ map: tex(mc) }), mVerso = mat({ color: "#10212B" }), mTopo = mat({ color: "#E6D9C4" });
  const g = new THREE.Group(), caixa = new THREE.Group();
  const placa = (w: number, h: number, mt: THREE.Material) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt); caixa.add(p); return p; };
  placa(LW, LH, mCapa);
  const rolha = placa(RW * KL, RH * KL, mRolha), px = (RX0 + RW / 2 - 853.5) * KL, py = (1280 - RY0 - RH / 2) * KL;
  const lomb = placa(1, LH, mLomb); lomb.rotation.y = -Math.PI / 2; lomb.position.x = -LW / 2;
  const mio = placa(1, LH - 22, mMiolo); mio.rotation.y = Math.PI / 2; mio.position.x = LW / 2 - 9;
  const topo = placa(LW - 10, 1, mTopo); topo.rotation.x = -Math.PI / 2; topo.position.y = LH / 2 - 11;
  const chao = placa(LW - 10, 1, mTopo); chao.rotation.x = Math.PI / 2; chao.position.y = -LH / 2 + 11;
  const verso = placa(LW, LH, mVerso); verso.rotation.y = Math.PI;
  g.add(caixa); cena.add(g);
  return {
    /** Posição do centro em px de tela; giro e inclina em radianos; esp 0..1 = espessura que o livro ganha; solta = onde está a rolha em relação ao lugar dela (null = fora de cena, undefined = capa completa). */
    pinta: (x: number, y: number, k: number, giro: number, inclina: number, esp: number, solta?: Rolha | null) => {
      mCapa.map = solta === undefined ? tCheia : tAberta;
      rolha.visible = !!solta;
      if (solta) { rolha.position.set(px + solta.x, py + solta.y, 1 + solta.z); rolha.rotation.set(0, solta.giro, solta.tomba); }
      const T = Math.max(1, LT * esp);
      for (const p of [lomb, mio]) { p.scale.x = T; p.position.z = -T / 2; }
      for (const p of [topo, chao]) { p.scale.y = T; p.position.z = -T / 2; }
      verso.position.z = -T;
      caixa.position.z = T / 2;
      g.position.set(x - 540, 960 - y, -T / 2);
      g.rotation.set(inclina, giro, 0, "XYZ");
      g.scale.setScalar(k);
      const v = Math.abs(Math.sin(giro));
      mCapa.color.setScalar(1 - 0.1 * v); mRolha.color.setScalar(1 - 0.1 * v); mLomb.color.setScalar(0.72 + 0.6 * v); mMiolo.color.setScalar(0.8 + 0.2 * v);
      r.render(cena, cam);
      return r.domElement;
    },
  };
};
