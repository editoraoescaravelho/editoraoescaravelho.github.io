import * as THREE from "three";
import { luzes } from "./estudio";
import { type V3 } from "./gente3d";
import { type Malha, semTinta, tinta3d } from "./tinta3d";

// A sala de jantar do Engenho Novo: papel de parede escuro, lambri, a luz do meio-dia que entra pela janela e uma mesa posta.
// Medidas em cm. Tampo da mesa em y = 68; gente em escala .78 com a cadeira em y = -10.
type Mat = ReturnType<typeof tinta3d>;
export const TAMPO = 68;
const linear = (c: string) => new THREE.Color(c).convertLinearToSRGB();
export const caixa = (w: number, h: number, d: number, m: THREE.Material, p: V3, r: V3 = [0, 0, 0]) => { const x = new THREE.Mesh(semTinta(new THREE.BoxGeometry(w, h, d)), m); x.position.set(...p); x.rotation.set(...r); x.castShadow = x.receiveShadow = true; return x; };
/** Peça torneada: perfil em [raio, altura], suavizado. */
export const torneado = (perfil: [number, number][], m: THREE.Material, n = 64, suave = true) => { const v = perfil.map((a) => new THREE.Vector2(...a)), g = new THREE.LatheGeometry(suave ? new THREE.SplineCurve(v).getPoints(perfil.length * 6) : v, n), x = new THREE.Mesh(semTinta(g), m); x.castShadow = x.receiveShadow = true; return x; };
/** Vidro sem reflexo falso: quase invisível no meio e claro na borda, como no traço de um rótulo. */
export const vidro = (cor = "#FBF0DA", meio = 0.1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { c: { value: linear(cor) }, m: { value: meio } }, vertexShader: "varying vec3 n, v; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }",
  fragmentShader: "varying vec3 n, v; uniform vec3 c; uniform float m; void main(){ float f = 1. - abs(dot(normalize(n), normalize(v))), w = fwidth(f) + .02; float a = m + .18 * smoothstep(.42 - w, .42 + w, f) + .55 * smoothstep(.76 - w, .76 + w, f); gl_FragColor = vec4(c, a); }" });

export const PERFIL_TACA: [number, number][] = [[3.4, 0], [3.3, 0.25], [1.0, 0.7], [0.42, 1.6], [0.4, 4.4], [0.7, 5.6], [2.4, 6.5], [3.5, 8.6], [3.75, 11], [3.45, 14.2]];
/** Raio de dentro da taça em cada altura acima do fundo do bojo (y = 5.9). */
const DENTRO: [number, number][] = [[0.2, 5.95], [2.15, 6.7], [3.25, 8.6], [3.5, 11], [3.22, 14.0]];
export const criaTaca = (vinho: THREE.Material) => {
  const no = new THREE.Group(), v = torneado(PERFIL_TACA, vidro()); v.castShadow = false; v.renderOrder = 5; const raio = (y: number) => { for (let i = 1; i < DENTRO.length; i++) if (y <= DENTRO[i][1]) { const [a, b] = [DENTRO[i - 1], DENTRO[i]], k = (y - a[1]) / (b[1] - a[1]); return a[0] + (b[0] - a[0]) * Math.sin((k * Math.PI) / 2) ** 0.8; } return DENTRO[4][0]; };
  const N = 40, A = 14, g = new THREE.BufferGeometry(), pos = new Float32Array((A + 2) * N * 3), idx: number[] = []; for (let i = 0; i <= A; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + ((j + 1) % N); idx.push(a, a + N, b, b, a + N, b + N); }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); const l = new THREE.Mesh(semTinta(g), vinho); l.frustumCulled = false; l.castShadow = true; no.add(l, v);
  const borda = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.07, 8, 64), new THREE.MeshBasicMaterial({ color: linear("#FFF6E0") })); borda.rotation.x = Math.PI / 2; borda.position.y = 14.2; no.add(borda);
  /** nivel 0 a 1; inclina: a superfície fica na horizontal quando a taça tomba (radianos em z) */
  const enche = (nivel: number, inclina = 0, onda = 0) => { l.visible = nivel > 0.01; if (!l.visible) return; const H = 5.95 + 7.6 * nivel; for (let i = 0; i <= A + 1; i++) for (let j = 0; j < N; j++) { const a = (j / N) * 6.2832, k = Math.min(1, i / A), topo = H + Math.tan(inclina) * Math.cos(a) * 3.2 + onda * Math.cos(a * 2), y = 5.95 + (topo - 5.95) * k, r = i > A ? 0.001 : raio(Math.min(14, Math.max(5.95, y))) * 0.985; pos.set([Math.cos(a) * r, i > A ? H : y, Math.sin(a) * r], (i * N + j) * 3); } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); };
  return { no, enche, boca: 14.2 };
};
/** Garrafa de vinho: origem no meio do corpo, por onde a mão segura; gargalo para +y. */
export const BICO = 21.6;
export const criaGarrafa = (t: (c: string, g?: number) => Mat) => {
  const g = new THREE.Group(), v = t("#2F4A2E"), y0 = -9; g.add(torneado([[0.2, y0 + 1], [3.3, y0], [3.75, y0 + 0.8], [3.8, y0 + 4], [3.8, y0 + 15], [3.6, y0 + 18], [2.4, y0 + 20.6], [1.55, y0 + 22.6], [1.35, y0 + 26], [1.35, y0 + 28.4]], v)); g.add(torneado([[1.35, 0], [1.75, 0.1], [1.75, 1.7], [1.4, 1.9], [1.1, 1.9]], v, 40, false)); g.children[1].position.y = y0 + 28.4;
  const r = torneado([[3.88, 0], [3.88, 8.4]], t("#EFE0BC"), 64, false); r.position.y = y0 + 4.2; g.add(r); for (const [y, h] of [[4.9, 0.35], [11.4, 0.35], [8.0, 1.3]]) { const f = torneado([[3.92, 0], [3.92, h]], t("#7C2F2B", 0), 64, false); f.position.y = y0 + y; g.add(f); } return g;
};
export const criaPrato = (le: (n: string) => Malha, corpo: THREE.Material, t: (c: string, g?: number) => Mat, comida = true) => {
  const g = new THREE.Group(); g.add(torneado([[0.1, 0.5], [7.6, 0.5], [8.4, 0.9], [9.0, 1.7], [12.4, 2.5], [12.6, 2.4], [12.2, 2.1], [8.6, 0.6], [7.4, 0]], t("#F6EFDE"), 80)); const f = torneado([[11.3, 2.33], [11.9, 2.5]], t("#4C6E8C", 0), 80, false); f.position.y = 0.05; g.add(f); let c: THREE.Mesh | null = null; if (comida) { c = new THREE.Mesh(le("comida").geo, corpo); c.position.y = 0.7; c.castShadow = c.receiveShadow = true; g.add(c); } return Object.assign(g, { comida: c });
};

export type Jantar = ReturnType<typeof criaJantar>;
export const criaJantar = (le: (n: string) => Malha, o: { revela?: V3; alvo?: V3; lado?: number; penumbra?: number; toalha?: boolean; mancha?: V3; alcance?: number } = {}) => {
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1080 / 1920, 5, 2000), tom = { luz: "#FFEFC8", escuro: "#0B211C", penumbra: "#1B4036" }, mats: Mat[] = [], tinta = (cor: string, grao = 1) => { const m = tinta3d({ cor, tom, grao }); mats.push(m); return m; };
  const corpo = tinta3d({ vertice: true, tom }), pano = tinta3d({ vertice: true, tom, repouso: true, lados: THREE.DoubleSide }); mats.push(corpo, pano); cena.background = linear("#0B211C");
  const papel = tinta("#3F6A58"), risco = tinta("#345B4C", 0), madeira = tinta("#6E3F22"), escura = tinta("#4A2A18"), Z = -150, paredes = [papel, risco, madeira, escura];
  const par = new THREE.Mesh(semTinta(new THREE.PlaneGeometry(900, 460)), papel); par.position.set(0, 230, Z); par.receiveShadow = true; cena.add(par);
  for (let i = -16; i <= 16; i++) { const f = new THREE.Mesh(semTinta(new THREE.PlaneGeometry(5.5, 400)), risco); f.position.set(i * 15, 286, Z + 0.3); f.receiveShadow = true; cena.add(f); }
  cena.add(caixa(900, 4, 5, madeira, [0, 88, Z + 2]), caixa(900, 86, 2, madeira, [0, 43, Z + 1])); for (let i = -9; i <= 9; i++) cena.add(caixa(30, 58, 1.4, escura, [i * 38, 46, Z + 2.4]), caixa(25, 53, 1.8, madeira, [i * 38, 46, Z + 2.6]));
  const chao = new THREE.Mesh(semTinta(new THREE.PlaneGeometry(900, 700)), escura); chao.rotation.x = -Math.PI / 2; chao.position.z = 100; chao.receiveShadow = true; cena.add(chao);
  // aparador com a fruteira, no fundo
  const apar = new THREE.Group(); apar.add(caixa(96, 5, 34, madeira, [0, 82, 0]), caixa(90, 76, 30, escura, [0, 41, 0]), caixa(40, 30, 1.4, madeira, [-22, 58, 15.4]), caixa(40, 30, 1.4, madeira, [22, 58, 15.4])); for (const x of [-22, 22]) { const p = new THREE.Mesh(semTinta(new THREE.SphereGeometry(1.7, 20, 16)), tinta("#D9A84C")); p.position.set(x, 58, 17); apar.add(p); }
  const cesto = torneado([[0.2, 0.4], [6, 0], [6.4, 1], [2.2, 3], [2.2, 6], [9, 8.5], [14, 11.5], [13.2, 11.6], [8, 9.4], [0.2, 7.6]], tinta("#EFE6D2")); cesto.position.set(-14, 84.5, 0); apar.add(cesto); [[-18, 97, 3, 4.2, "#D9742C"], [-10, 97, 4, 4.1, "#E08A34"], [-14, 98, -3, 4.3, "#C95F28"], [-14, 102.5, 1, 4.1, "#E08A34"], [-21, 98, -3, 3.8, "#7E8F3A"]].forEach(([x, y, z, r, c]) => { const f = new THREE.Mesh(semTinta(new THREE.SphereGeometry(r as number, 28, 20)), tinta(c as string)); f.position.set(x as number, y as number, z as number); f.castShadow = f.receiveShadow = true; apar.add(f); });
  apar.position.set(66, 0, Z + 22); cena.add(apar);
  // mesa
  const toalha = tinta("#EFE7D6"), tampo = o.toalha === false ? madeira : toalha, mesa = new THREE.Group(), t0 = new THREE.Mesh(semTinta(new THREE.ExtrudeGeometry(new THREE.Shape([[-84, -44], [84, -44], [84, 44], [-84, 44]].map((v) => new THREE.Vector2(...(v as [number, number])))), { depth: 1.6, bevelEnabled: true, bevelSize: 1.4, bevelThickness: 1.0, bevelSegments: 4 })), tampo); t0.rotation.x = -Math.PI / 2; t0.position.y = TAMPO - 2.6; t0.castShadow = t0.receiveShadow = true; mesa.add(t0);
  if (o.toalha === false) mesa.add(caixa(160, 10, 80, escura, [0, TAMPO - 8, 0])); else for (const [w, x, z, r] of [[171, 0, 45.4, 0], [171, 0, -45.4, Math.PI], [90, 85.4, 0, Math.PI / 2], [90, -85.4, 0, -Math.PI / 2]] as number[][]) { const g = new THREE.PlaneGeometry(w, 34, 120, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = (17 - p.getY(i)) / 34; p.setZ(i, q * (1.6 + 2.1 * Math.sin(p.getX(i) * 0.24 + 1.3 * Math.sin(p.getX(i) * 0.07)))); } g.computeVertexNormals(); const m = new THREE.Mesh(semTinta(g), toalha); m.position.set(x, TAMPO - 18, z); m.rotation.y = r; m.castShadow = m.receiveShadow = true; mesa.add(m); }
  cena.add(mesa);
  const luz = luzes(cena, { revela: o.revela ?? [-150, 120, 90], contra: [120, 120, -120], alvo: o.alvo ?? [0, 80, 0], lado: o.lado ?? 130 }); luz.revela.intensity = 1.3; luz.contra.intensity = 0; luz.contra.visible = false; luz.penumbra.intensity = o.penumbra ?? 0.7;
  // a parede só pega luz perto da janela; em cima fica escuro, que é onde vai a legenda
  const M = o.mancha ?? [-70, 96, Z]; paredes.forEach((m) => m.userData.u.uFogo.value.set(M[0], M[1], M[2], o.alcance ?? 150)); mats.filter((m) => !paredes.includes(m)).forEach((m) => m.userData.u.uFogo.value.set(0, 0, 0, 1e6));
  /** tudo cor de retrato antigo (k = 1): é o passado */
  const sepia = (k: number) => mats.forEach((m) => { m.userData.u.uSepia.value = k; });
  /** tamanho da mancha de luz na parede: encolhe quando a câmera chega perto, para a legenda ficar no escuro */
  const mancha = (y: number, w: number) => paredes.forEach((m) => { m.userData.u.uFogo.value.y = y; m.userData.u.uFogo.value.w = w; });
  return { cena, camera, corpo, pano, tinta, luz, mats, mesa, sepia, mancha };
};
