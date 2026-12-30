import * as THREE from "three";
import { luzes } from "./estudio";
import { criaFogo } from "./fogo";
import { FICHAS } from "./fichas";
import { type Pessoa, type V3, criaPessoa } from "./gente3d";
import { type Malha, semTinta, tinta3d } from "./tinta3d";

// A sala do velho: parede caiada, quase vazia. Fogo pequeno, a mesma cadeira da série e o violão que ele acabou de largar.
type Mat = ReturnType<typeof tinta3d>;
const caixa = (w: number, h: number, d: number, m: THREE.Material, p: V3, r: V3 = [0, 0, 0]) => { const x = new THREE.Mesh(semTinta(new THREE.BoxGeometry(w, h, d)), m); x.position.set(...p); x.rotation.set(...r); x.castShadow = x.receiveShadow = true; return x; };
export type Sala = { cena: THREE.Scene; camera: THREE.PerspectiveCamera; velho: Pessoa; mats: Mat[]; luz: ReturnType<typeof luzes>; fogo: ReturnType<typeof criaFogo>; brilho: (t: number, vivo?: number, alcance?: number) => void; tinta: (cor: string, grao?: number) => Mat; corpo: Mat; pano: Mat };
export const FOGO: V3 = [-62, 18, -46];
export const criaSala = (le: (n: string) => Malha, o: { revela?: V3; alvo?: V3; lado?: number; alcance?: number } = {}): Sala => {
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1080 / 1920, 5, 2000), tom = { luz: "#FFD9A0", escuro: "#0B211C", penumbra: "#173A33" }, mats: Mat[] = [], t3 = (cor: string, grao = 1) => { const m = tinta3d({ cor, tom, grao }); mats.push(m); return m; };
  const corpo = tinta3d({ vertice: true, tom }), pano = tinta3d({ vertice: true, tom, repouso: true, lados: THREE.DoubleSide }); mats.push(corpo, pano); cena.background = new THREE.Color("#0B211C").convertLinearToSRGB();
  const cal = t3("#EFE3C6"), tabua = t3("#8A5A34"), pedra = t3("#B9A98A"), fuligem = t3("#3A2A20"), lenha = t3("#6E3F20");
  // parede com o vão da lareira
  const p = new THREE.Shape([[-400, 0], [400, 0], [400, 420], [-400, 420]].map((v) => new THREE.Vector2(...(v as [number, number])))), v = new THREE.Path(); v.moveTo(-104, 0); v.lineTo(-104, 62); v.quadraticCurveTo(-62, 88, -20, 62); v.lineTo(-20, 0); v.closePath(); p.holes.push(v);
  const par = new THREE.Mesh(semTinta(new THREE.ShapeGeometry(p, 20)), cal); par.position.z = -60; par.receiveShadow = true; cena.add(par);
  // moldura de pedras irregulares
  const r = (i: number) => { const s = Math.sin(i * 91.7) * 4371.3; return s - Math.floor(s); };
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) cena.add(caixa(13 + 4 * r(i * 2 + s), 12.2, 10 + 3 * r(i + 9 * s), pedra, [-62 + s * (49 + 1.5 * r(i + 3)), 6.4 + 12.9 * i, -57], [0, 0, 0.03 * (r(i + 5) - 0.5)]));
  const arco = (u: number): [THREE.Vector2, THREE.Vector2] => { const q = new THREE.QuadraticBezierCurve(new THREE.Vector2(-105, 63), new THREE.Vector2(-62, 88), new THREE.Vector2(-19, 63)), t = q.getTangent(u); return [q.getPoint(u), new THREE.Vector2(-t.y, t.x)]; };
  for (let i = 0; i < 9; i++) { const n = 9, a = i / n + 0.004, b = (i + 1) / n - 0.004, alto = i === 4 ? 21 : 15 + 2.5 * r(i + 30), f: THREE.Vector2[] = []; for (let k = 0; k <= 4; k++) { const [q, m] = arco(a + ((b - a) * k) / 4); f.push(q.clone().addScaledVector(m, -1.5)); } for (let k = 4; k >= 0; k--) { const [q, m] = arco(a + ((b - a) * k) / 4); f.push(q.clone().addScaledVector(m, alto)); }
    const g = new THREE.Mesh(semTinta(new THREE.ExtrudeGeometry(new THREE.Shape(f), { depth: 9 + 2.5 * r(i), bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.6, bevelSegments: 2, curveSegments: 6 })), pedra); g.position.z = -61; g.castShadow = g.receiveShadow = true; cena.add(g); }
  cena.add(caixa(136, 6, 20, tabua, [-62, 98, -54], [0, 0, 0.008])); // consolo
  cena.add(caixa(96, 100, 2, fuligem, [-62, 50, -92]), caixa(2, 100, 34, fuligem, [-106, 50, -80]), caixa(2, 100, 34, fuligem, [-18, 50, -80]));
  const chao = new THREE.Mesh(semTinta(new THREE.PlaneGeometry(800, 500)), tabua); chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0, 150); chao.receiveShadow = true; cena.add(chao); for (let i = 0; i < 16; i++) cena.add(caixa(800, 0.5, 0.7, fuligem, [0, 0.1, -40 + i * 19]));
  for (const [x, z, a, y] of [[-70, -66, 0.3, 5], [-52, -70, -0.35, 5], [-61, -62, 0.05, 11]]) { const l = new THREE.Mesh(semTinta(new THREE.CylinderGeometry(4.4, 4.9, 42, 14)), lenha); l.rotation.set(0, a, Math.PI / 2 + 0.06 * a); l.position.set(x, y, z); l.castShadow = true; cena.add(l); }
  [[46, 44, "#4A2716"], [33, 32, "#7A3A1C"], [20, 21, "#A9502A"]].forEach(([w, h, c], i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 160), new THREE.MeshBasicMaterial({ color: new THREE.Color(c as string).convertLinearToSRGB() })); m.scale.set(w as number, h as number, 1); m.position.set(-61, 22, -90 + i * 0.4); cena.add(m); });
  const fogo = criaFogo(66, 52); fogo.no.position.set(-61, 5, -56); cena.add(fogo.no);
  const velho = criaPessoa(FICHAS.velho, le, { corpo, pano }); cena.add(velho.no);
  const luz = luzes(cena, { revela: o.revela ?? [-120, 30, 50], contra: [90, 160, 60], alvo: o.alvo ?? [20, 70, 0], lado: o.lado ?? 150 }); luz.contra.intensity = 0; luz.contra.visible = false; luz.penumbra.intensity = 0.62;
  /** o fogo respira: a luz anda pouco e devagar, senão a tela pisca */
  const brilho = (t: number, vivo = 1, alcance = o.alcance ?? 104) => { const b = 0.5 * Math.sin(t * 5.1) + 0.3 * Math.sin(t * 8.7 + 1) + 0.2 * Math.sin(t * 13.3 + 2); luz.revela.intensity = 1.32 + 0.05 * b * vivo; const a = alcance * (1 + 0.018 * b * vivo); mats.forEach((m) => m.userData.u.uFogo.value.set(FOGO[0], FOGO[1] + 14, FOGO[2] + 30, m === corpo || m === pano ? 1e6 : a)); /* gente recebe a luz inteira; só a parede escurece com a distância */ fogo.poe(t); };
  return { cena, camera, velho, mats, luz, fogo, brilho, tinta: t3, corpo, pano };
};
