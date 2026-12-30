import * as THREE from "three";
import { MACIO, clamp, lerp, sorteio } from "../../anuncios/krakatit/base";
import { atuacaoHumana, vidaMao, viva } from "../movimento";
import type { Plano } from "../filme";
import type { Braco, V3 } from "../gente3d";
import { POSES as P, mistoPose } from "../mao3d";
import { FICHAS } from "../fichas";
import { type Pessoa, criaPessoa } from "../gente3d";
import { criaSala } from "../sala";
import type { Malha } from "../tinta3d";

const b = (punho: V3, dedos: V3, palma: V3, cotovelo: V3, pose: Braco["pose"]): Braco => ({ punho, dedos, palma, cotovelo, pose });
const poeCam = (c: THREE.PerspectiveCamera, de: V3, para: V3, fov: number) => { c.position.set(...de); c.lookAt(...para); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } };

/** Plano 1: do escuro do esconderijo, pela fresta da madeira, o velho sozinho perto do fogo. */
export const fresta = (le: (n: string) => Malha): Plano => {
  const s = criaSala(le), v = s.velho; v.no.scale.setScalar(0.78); v.no.position.set(36, 0, 6); v.no.rotation.y = -0.62;
  const c = new THREE.Mesh(le("cadeira").geo, s.corpo); c.position.copy(v.no.position); c.position.y = -10; c.scale.setScalar(0.98); c.rotation.y = v.no.rotation.y; c.castShadow = c.receiveShadow = true; s.cena.add(c);
  const g = new THREE.Mesh(le("violao").geo, s.corpo); g.position.set(98, 0, -44); g.rotation.set(-0.16, -0.25, 0.1); g.castShadow = g.receiveShadow = true; s.cena.add(g);
  // as tábuas: contorno lascado, com um fio de luz do fogo na quina
  const borda = (sinal: number, sem: number) => { const r = sorteio(sem), p: [number, number][] = []; const lasca = [r(), r(), r()].map((q) => -45 + 90 * q); for (let i = 0; i <= 200; i++) { const y = -60 + i * 0.6; p.push([sinal * (16.5 + 0.5 * Math.sin(y * 0.09 + sem) + 0.2 * Math.sin(y * 0.41 + 2 * sem) + 0.05 * Math.sin(y * 1.9 + sem) + 0.04 * Math.sin(y * 3.7) + lasca.reduce((a, l) => a + 1.1 * Math.max(0, 1 - Math.abs(y - l) / 5), 0)), y]); } return p; };
  const tabuas = new THREE.Group(), basico = (cor: string) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).convertLinearToSRGB() });
  for (const sinal of [-1, 1]) {
    const q = borda(sinal, sinal > 0 ? 7 : 3), f = (o: [number, number][], cor: string, z: number) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(o.map((a) => new THREE.Vector2(...a)))), basico(cor)); m.position.z = z; tabuas.add(m); };
    f([...q, [sinal * 90, 60], [sinal * 90, -60]], "#0A1D19", 0); f([...q, ...q.slice().reverse().map(([x, y]) => [x + sinal * (0.55 + 0.25 * Math.sin(y * 0.3 + sinal)), y] as [number, number])], "#E7AA3D", 0.05); f([...q.map(([x, y]) => [x + sinal * (0.55 + 0.25 * Math.sin(y * 0.3 + sinal)), y] as [number, number]), ...q.slice().reverse().map(([x, y]) => [x + sinal * (1.7 + 0.4 * Math.sin(y * 0.17 + 2 * sinal)), y] as [number, number])], "#7C4A1C", 0.05);
    const r = sorteio(sem2(sinal)); for (let i = 0; i < 9; i++) { const x0 = sinal * (18.5 + i * 2.6 + r() * 1.4), o: [number, number][] = [], w = 0.16 + 0.2 * r(), fa = r() * 6; for (let j = 0; j <= 30; j++) o.push([x0 + 0.7 * Math.sin(j * 0.22 + fa), -60 + j * 4]); f([...o, ...o.slice().reverse().map(([x, y]) => [x + w, y] as [number, number])], "#133A31", 0.04); }
  }
  s.cena.add(tabuas);
  const joelhoD = b([-17, 77, 47], [0.2, -0.22, 0.95], [0.1, -0.97, -0.2], [-0.8, -1, -0.3], P.solta), joelhoE = b([18, 77, 46], [-0.2, -0.22, 0.95], [-0.1, -0.97, -0.2], [0.8, -1, -0.3], P.solta);
  const corpo = atuacaoHumana({ dura: 14, tronco: [[0, [0.1, 0, 0]], [7.4, [0.13, 0.02, 0.02], 1.8], [9.4, [0.07, 0.05, -0.01], 1.6], [11.8, [0.12, 0.02, 0.01], 1.8]], cabeca: [[0, [0.2, 0.05, 0.05]], [7.2, [0.16, 0.0, 0.03], 1.8], [9.2, [0.05, 0.3, -0.05], 1.5], [11.6, [0.16, 0.12, 0.04], 1.8]], dir: [{ em: 0, v: joelhoD }, { em: 7.4, dura: 1.0, v: b([-16, 80.5, 48], [0.16, -0.06, 0.98], [0.1, -0.98, -0.06], [-0.8, -1, -0.3], P.aberta), arco: [0, 1, 0] }, { em: 9.7, dura: 1.2, v: joelhoD }], esq: [{ em: 0, v: joelhoE }] });
  return { cena: s.cena, camera: s.camera, poe: (t, u) => {
    s.brilho(t); const k0 = corpo(t); v.poeCorpo({ ...k0, olhar: [0.25, -0.05], pisca: Math.max(0, 1 - Math.abs(t - 8.3) / 0.1, 1 - Math.abs(t - 11.2) / 0.1), aberto: 0.2 }); v.braco("d", k0.dir); v.braco("e", k0.esq);
    // a câmera chega perto da fresta e, em "ele era cego", vai ao rosto dele
    const k = MACIO(clamp(u / 4.4)), z = MACIO(clamp((t - 9.3) / 1.5)), de: V3 = [lerp(lerp(4, 6, k), 22, z), lerp(100, 116, z), lerp(lerp(430, 385, k), 268, z)], para: V3 = [lerp(lerp(4, 12, k), 32, z), lerp(98, 126, z), 0]; poeCam(s.camera, de, para, 26);
    const d = lerp(lerp(64, 59, k), 46, z), f = new THREE.Vector3(para[0] - de[0], para[1] - de[1], para[2] - de[2]).normalize(); tabuas.position.set(de[0] + f.x * d, de[1] + f.y * d, de[2] + f.z * d); tabuas.lookAt(...de); tabuas.scale.setScalar(0.42);
  } };
};
const sem2 = (s: number) => (s > 0 ? 21 : 34);

/** Braço dito no mundo da cena, e não no corpo: serve para mão que encosta em outra pessoa. */
const noMundo = (p: Pessoa, x: Braco): Braco => { p.no.updateMatrixWorld(true); const i = p.no.matrixWorld.clone().invert(), q = p.no.quaternion.clone().invert(), d = (a: V3): V3 => new THREE.Vector3(...a).applyQuaternion(q).toArray() as V3; return { punho: new THREE.Vector3(...x.punho).applyMatrix4(i).toArray() as V3, dedos: d(x.dedos), palma: d(x.palma), cotovelo: d(x.cotovelo), pose: x.pose, livre: true }; };

/** Plano 2: as mãos dele perto do fogo. Em "travei", tudo para, menos o fogo. */
export const fogo = (le: (n: string) => Malha): Plano => {
  const s = criaSala(le, { revela: [-120, 2, 14], alvo: [-20, 70, 20], lado: 90, alcance: 104 }), c = criaPessoa(FICHAS.criatura, le, { corpo: s.corpo, pano: s.pano }); s.velho.no.visible = false; s.fogo.no.scale.set(1.25, 1.95, 1); c.no.position.set(48, 0, 52); c.no.rotation.y = -2.1; s.cena.add(c.no); c.cabeca.visible = false;
  const TRAVA = 24.3, D = (p: V3, pose: Braco["pose"], dz = 0): Braco => ({ punho: p, dedos: [-0.86, 0.36 + dz, -0.36], palma: [-0.42, -0.62, -0.66], cotovelo: [0.2, -1, 0.5], pose });
  // as mãos procuram o calor cada uma no seu tempo; em "travei" ficam presas no ar (só um resto de tremor) e, aos poucos, se fecham
  const vd = vidaMao(1.3), ve = vidaMao(4.1), chegaD = viva(30, [[0, 1], [23.2, 0, 1.5], [26.6, 0.22, 2.4]]), chegaE = viva(30, [[0, 1], [23.6, 0, 1.6], [27.0, 0.18, 2.4]]), fechaD = viva(30, [[0, 0], [28.6, 1, 2.6]], "dedo"), fechaE = viva(30, [[0, 0], [29.0, 1, 2.6]], "dedo"), solta = viva(30, [[0, 1], [TRAVA + 0.5, 0.16, 0.7]], "dedo"), curva = viva(30, [[0, 0.24], [23.4, 0.33, 1.8], [27.2, 0.37, 2.4]], "tronco");
  // o tempo das mãos anda devagar depois do susto, sem parar de uma vez
  const rel = (t: number) => (t < TRAVA ? t : TRAVA + 0.35 * (1 - Math.exp(-(t - TRAVA) / 0.35)) + 0.12 * (t - TRAVA));
  return { cena: s.cena, camera: s.camera, poe: (t, u) => {
    s.brilho(t); const h = rel(t) * 1.35, q = 0.35 + 0.65 * solta(t); c.poeCorpo({ tronco: [curva(t) + 0.012 * Math.sin(t * 1.7), 0.015 * Math.sin(t * 0.6), 0.01 * Math.sin(t * 0.8 + 1)] });
    const p = (v: typeof vd, f: number, k: number) => v.dedos(mistoPose(mistoPose(P.aberta, P.solta, 0.45 + f), P.agarra, k * 0.55), h, 1.25 * q), treme = (f: number) => 0.09 * (1 - solta(t)) * Math.sin(t * 37 + f), e = chegaD(t), g = chegaE(t), a = vd.deriva(h, 1.3 * q), o = ve.deriva(h, 1.3 * q), kd = fechaD(t), ke = fechaE(t);
    c.braco("d", noMundo(c, D([-8 + 16 * e + a[0], 80 - 5 * e - 3 * kd + a[1] + treme(0), -4 + 6 * e + a[2]], p(vd, 0, kd), 0.03 * a[1]))); c.braco("e", noMundo(c, D([5 + 16 * g + o[0], 68.5 - 5 * g - 3 * ke + o[1] + treme(2), 24 + 6 * g + o[2]], p(ve, 0.1, ke), -0.04 + 0.03 * o[1])));
    const z = MACIO(clamp(u / 7)); poeCam(s.camera, [lerp(-8, -12, z), lerp(83, 82, z), lerp(192, 166, z)], [lerp(-27, -27, z), lerp(81, 80, z), 0], 26);
  } };
};

/** O aperto, medido a partir do meio da mão do velho: d = a direita da criatura, e = a esquerda. */
export const APERTO = { d: [-24, -6.2, 0.5] as V3, dd: [0.97, 0.02, -0.2] as V3, dp: [0, 1, 0.1] as V3, dk: 0.3, e: [-12, 5.2, -6] as V3, ed: [0.84, -0.12, 0.52] as V3, ep: [-0.1, -1, 0.1] as V3, ek: 0.5 };

/** Plano 3: os passos na luz debaixo da porta; as mãos agarradas; o velho, de olhos que não enxergam. */
export const porta = (le: (n: string) => Malha): Plano => {
  const PASSOS = [49.495, 50.015, 50.515, 50.995], MAOS = 52.35, ROSTO = 59.45;
  const s = criaSala(le, { revela: [-110, 34, 74], alvo: [0, 84, 14], lado: 80, alcance: 128 }), v = s.velho, c = criaPessoa(FICHAS.criatura, le, { corpo: s.corpo, pano: s.pano }); c.cabeca.visible = false; s.cena.add(c.no); c.no.traverse((o) => { o.castShadow = false; }); // o braço de cima não apaga a mão que ampara por baixo
 
  const cad = new THREE.Mesh(le("cadeira").geo, s.corpo); cad.castShadow = cad.receiveShadow = true; s.cena.add(cad);
  // a porta, longe da sala, vista do chão
  const p = new THREE.Group(), LX = 1000, basico = (cor: string) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).convertLinearToSRGB(), side: THREE.DoubleSide }), pecaP = (o: [number, number][], cor: string, z: number, deitado = false) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(o.map((a) => new THREE.Vector2(...a)))), basico(cor)); if (deitado) { m.rotation.x = -Math.PI / 2; m.position.y = z; } else m.position.z = z; p.add(m); return m; };
  const r = sorteio(5); pecaP([[-200, 0], [200, 0], [200, 5], [-200, 5]], "#F6D184", -14); pecaP([[-200, 5], [200, 5], [200, 260], [-200, 260]], "#081915", -13); // a luz do lado de lá
  for (let i = 0; i < 6; i++) { const x = -39 + i * 13; pecaP([[x, 2.6 + 0.5 * r()], [x + 12.7, 2.6 + 0.5 * r()], [x + 12.7, 240], [x, 240]], ["#12332C", "#0F2D27", "#143830"][i % 3], 0); pecaP([[x + 4 + 3 * r(), 5], [x + 4.4 + 3 * r(), 240], [x + 4.7 + 3 * r(), 240], [x + 4.4 + 3 * r(), 5]], "#0B211C", 0.05); }
  pecaP([[-39, 24], [39, 24], [39, 36], [-39, 36]], "#0D2A25", 0.8); for (const x of [-33, -20, -7, 6, 19, 32]) { const m = new THREE.Mesh(new THREE.CircleGeometry(1.1, 18), basico("#B97822")); m.position.set(x + 0.5, 30, 1); p.add(m); }
  for (const l of [-1, 1]) pecaP([[l * 39, 0], [l * 200, 0], [l * 200, 260], [l * 39, 260]], "#0A1D19", 0.1); pecaP([[-39, 0], [39, 0], [39, 0.01], [-39, 0.01]], "#0A1D19", 0);
  pecaP([[-300, -400], [300, -400], [300, 0.1], [-300, 0.1]], "#0B211C", -0.02, true); pecaP([[-39, 0], [39, 0], [86, -120], [-86, -120]], "#B97822", 0.02, true); pecaP([[-39, 0], [39, 0], [60, -46], [-60, -46]], "#E7AA3D", 0.04, true);
  // pontilhado na beira da luz, como no resto da série
  { const n = 900, ouro = new THREE.InstancedMesh(new THREE.CircleGeometry(0.16, 10), basico("#E7AA3D"), n), cobre = new THREE.InstancedMesh(new THREE.CircleGeometry(0.16, 10), basico("#B97822"), n), M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)); for (let i = 0; i < n; i++) { const e = 0.5 + 1.1 * r(), longe = r() ** 2.2; ouro.setMatrixAt(i, M.compose(new THREE.Vector3((r() - 0.5) * 118, 0.05, 46.3 + 26 * longe), Q, new THREE.Vector3(e, e, e))); const z = 4 + 112 * r(), lado = r() < 0.5 ? -1 : 1, e2 = 0.5 + 1.1 * r(); cobre.setMatrixAt(i, M.compose(new THREE.Vector3(lado * (39 + (47 * z) / 120 + 12 * r() ** 2.2), 0.05, z), Q, new THREE.Vector3(e2, e2, e2))); } ouro.frustumCulled = cobre.frustumCulled = false; p.add(ouro, cobre); }
  // cada passo do áudio põe um pé na luz: a sombra anda no chão e para
  const pes = PASSOS.map((em, i) => { const g = new THREE.Group(), x = [-25, -13.5, 9, 20.5][i], q = (o: [number, number][], y: number, cor: string) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(o.map((a) => new THREE.Vector2(...a)))), basico(cor)); m.rotation.x = -Math.PI / 2; m.position.y = y; g.add(m); }; q([...new THREE.SplineCurve([[4.4, 0], [5.4, -10], [6.0, -26], [5.2, -48], [6.2, -80], [9.6, -124]].map((a) => new THREE.Vector2(...(a as [number, number])))).getPoints(40).map((v) => [v.x, v.y] as [number, number]), ...new THREE.SplineCurve([[-6.4, -124], [-4.4, -80], [-3.6, -48], [-5.2, -26], [-5.4, -10], [-4.4, 0]].map((a) => new THREE.Vector2(...(a as [number, number])))).getPoints(40).map((v) => [v.x, v.y] as [number, number])], 0.07, "#0B211C"); const f = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-4.4, 0], [4.4, 0], [4.7, 4], [-4.7, 4]].map((a) => new THREE.Vector2(...(a as [number, number]))))), basico("#0B211C")); f.position.z = -3; g.add(f); p.add(g); return { g, x, em, lado: i < 2 ? -1 : 1 }; });
  s.fogo.no.scale.set(1.15, 1.5, 1); p.position.x = LX; s.cena.add(p);
  // as mãos: a do velho no meio, a direita da criatura por baixo e a esquerda por cima
  const apD = viva(64, [[0, 0], [53.2, 1, 0.8], [54.5, 0.9, 0.7], [56.35, 1.1, 0.6], [57.3, 1.16, 0.6], [58.6, 1.25, 0.9]]), apE = viva(64, [[0, 0], [53.45, 1, 0.8], [54.8, 0.9, 0.7], [56.5, 1.08, 0.6], [57.45, 1.14, 0.6], [58.7, 1.22, 0.9]]), puxa = viva(64, [[0, 0], [53.7, 0.6, 0.8], [55.0, 0, 1.0], [56.4, 0.8, 0.6], [57.3, 0.3, 0.6], [58.0, 1.2, 0.7], [59.2, 0.7, 0.9]]), vm = vidaMao(2.2), vv_ = vidaMao(5.5), X0 = 59, joe = [b([-17, 77, 47], [0.2, -0.22, 0.95], [0.1, -0.97, -0.2], [-0.8, -1, -0.3], P.solta), b([18, 77, 46], [-0.2, -0.22, 0.95], [-0.1, -0.97, -0.2], [0.8, -1, -0.3], P.solta)];
  const espanto = atuacaoHumana({ dura: 5, tronco: [[0, [0.12, 0, 0]], [1.3, [0.08, 0.02, 0.01], 1.2], [2.7, [0.03, -0.02, -0.01], 1.2], [3.9, [0.1, 0, 0.01], 1.2]], cabeca: [[0, [0.1, 0, 0]], [1.3, [0.02, 0.0, 0.06], 1.0], [2.5, [-0.07, 0.08, -0.03], 0.9], [3.7, [0.05, -0.03, 0.05], 1.0]], dir: [{ em: 0, v: joe[0] }], esq: [{ em: 0, v: joe[1] }] });
  const fino = mistoPose(P.aberta, P.solta, 0.4);
  return { cena: s.cena, camera: s.camera, poe: (t) => {
    s.brilho(t, 1, t < ROSTO ? 46 : 120); const naPorta = t < MAOS, rosto = t >= ROSTO; p.visible = naPorta;
    if (naPorta) { const u = MACIO(clamp((t - 49.1) / 3.2)); pes.forEach((q) => { const k = clamp((t - q.em + 0.3) / 0.3), e = k * k * (3 - 2 * k); q.g.visible = k > 0; q.g.position.set(q.x + q.lado * 46 * (1 - e) * 1, 0, 0); }); poeCam(s.camera, [LX + lerp(0, 0, u), lerp(24, 19, u), lerp(196, 164, u)], [LX, lerp(29, 24, u), 0], 26); return; }
    const OX = rosto ? 0 : -58; // as mãos acontecem na frente do fogo
    v.no.scale.setScalar(0.78); v.no.position.set(rosto ? 8 : OX + 47, 0, rosto ? 10 : 6); v.no.rotation.y = rosto ? -0.2 : -1.25; cad.position.set(v.no.position.x, -10, v.no.position.z); cad.rotation.y = v.no.rotation.y; c.no.visible = !rosto;
        s.luz.revela.position.set(...((rosto ? [-110, 34, 74] : [OX - 34, 46, 190]) as V3)); s.luz.revela.target.position.x = OX;
    if (!rosto) {
      c.no.position.set(OX - 66, 6, 26); c.no.rotation.y = 1.42; const a = apD(t), ae = apE(t), j = clamp(a), je = clamp(ae), dv = vm.deriva(t * 1.2, 0.45), pu = puxa(t), X = OX - 2 - 1.5 * pu + dv[0] * j, Y = 82 + (dv[1] + 0.9 * pu) * j, Z = 22 + dv[2] * j, treme = 0.16 * Math.sin(t * 31) * clamp((t - 57) / 0.6);
      v.poeCorpo({ tronco: [0.18 + 0.02 * pu + 0.01 * Math.sin(t * 1.6), 0, 0] }); c.poeCorpo({ tronco: [0.24 + 0.07 * j + 0.025 * pu + 0.012 * Math.sin(t * 2.4), 0, 0] });
      v.braco("d", noMundo(v, { punho: [X + 11, Y - 0.4, Z], dedos: [-1, -0.03, 0.02], palma: [0, -1, 0.08], cotovelo: [0.3, -1, 0.4], pose: vv_.dedos(mistoPose(fino, P.aberta, 0.8 * j), t, 0.6 * (1 - 0.8 * j)) })); v.braco("e", noMundo(v, { punho: [OX + 30, 60, 44], dedos: [-0.8, -0.3, 0.4], palma: [0, -1, 0], cotovelo: [0.5, -1, 0.5], pose: P.solta }));
      // a direita ampara por baixo, com o polegar do lado de cá; a esquerda cobre: a mão do velho some no meio das duas
      const A = APERTO; c.braco("d", noMundo(c, { punho: [X + A.d[0] - 24 * (1 - j), Y + A.d[1] - 10 * (1 - j) + treme, Z + A.d[2] + 3 * (1 - j)], dedos: A.dd, palma: A.dp, cotovelo: [-0.4, -1, 0.5], pose: mistoPose(P.aberta, P.agarra, A.dk * a) }));
      c.braco("e", noMundo(c, { punho: [X + A.e[0] - 34 * (1 - je), Y + A.e[1] + 15 * (1 - je) + treme, Z + A.e[2] - 4 * (1 - je)], dedos: A.ed, palma: A.ep, cotovelo: [-0.6, -0.5, -0.6], pose: mistoPose(P.aberta, P.agarra, A.ek * ae) }));
      const u = MACIO(clamp((t - MAOS) / 7)); poeCam(s.camera, [OX + lerp(5, 1, u), lerp(90, 88, u), lerp(160, 143, u)], [OX + lerp(-6, -4, u), lerp(82, 81, u), 10], 26);
    } else {
const k0 = espanto(t - X0); v.poeCorpo({ ...k0, olhar: [0.32, 0.1], pisca: Math.max(0, 1 - Math.abs(t - 61.1) / 0.1), aberto: 0.42 }); v.braco("d", k0.dir); v.braco("e", k0.esq);
      const u = MACIO(clamp((t - ROSTO) / 4)); poeCam(s.camera, [lerp(-4, -2, u), lerp(121, 122, u), lerp(196, 166, u)], [lerp(8, 8, u), lerp(131, 131, u), 0], 26);
    }
  } };
};
