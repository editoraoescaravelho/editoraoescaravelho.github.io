import * as THREE from "three";
import { MACIO, SAI, clamp, lerp, sorteio } from "../../anuncios/krakatit/base";
import { FICHAS } from "../fichas";
import type { Plano } from "../filme";
import { type Braco, type Pessoa, type V3, criaPessoa, noMundo, punhoPara, segura } from "../gente3d";
import { BICO, TAMPO, criaGarrafa, criaJantar, criaPrato, criaTaca } from "../jantar";
import { POSES as P, type Pose, mistoPose } from "../mao3d";
import { atuacaoHumana, vidaMao, viva } from "../movimento";
import { instante } from "../tempo";
import tempos from "../tempos/o-almoco.json";
import type { Malha } from "../tinta3d";

// Os três planos de "O almoço": o filho na mesa (e o amigo no lugar dele), o olhar e o vinho, o dinheiro.
const w = (x: string) => instante(tempos, x), F = tempos.duracao + 1;
const poeCam = (c: THREE.PerspectiveCamera, de: V3, para: V3, fov: number) => { c.position.set(...de); c.lookAt(...para); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } };
const m3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const E = 0.78, MAO = E * FICHAS.filho.escalaMao; // tamanho de gente na sala; a mão dentro dela

/** Pegas medidas na bancada: onde o objeto fica na mão (medida da mão direita). */
const GARFO = { em: [3.5, 11.6, 4.7] as V3, dir: [0.04, 0.75, 0.65] as V3, pose: { ...P.pinca, indicador: [42, 34, 16, -6], polegar: [16, 8, 10, 0] } as Pose };
const TACA = { em: [-5.4, 6.4, 5.4] as V3, pose: { ...P.agarra, polegar: [-14, 14, 14, 4], indicador: [46, 52, 30, 0], anelar: [60, 66, 36, 0], minimo: [66, 72, 38, 0] } as Pose };
const GARRAFA = { em: [0.4, 6.3, 5.6] as V3, pose: { ...P.agarra, polegar: [-30, 10, 10, 0] } as Pose };
const DENTES = 12.2; // do meio do cabo até a ponta do garfo
const pontaGarfo = (): V3 => { const d = new THREE.Vector3(...GARFO.dir).normalize().multiplyScalar(DENTES * TALHER); return [GARFO.em[0] + d.x, GARFO.em[1] + d.y, GARFO.em[2] + d.z]; };
const TALHER = 0.92;

type Garfada = { sobe: number; boca: number; desce: number; chega: number };
/** Quem come: tronco e cabeça de atuacaoHumana, o garfo que vai e volta do prato e a outra mão com a faca. O filho e o amigo usam a mesma função: o gesto é o mesmo. */
const comensal = (nome: string, le: (n: string) => Malha, mats: { corpo: THREE.Material; pano: THREE.Material }, prato: V3) => {
  const p = criaPessoa(FICHAS[nome], le, mats); p.no.scale.setScalar(E);
  const garfo = new THREE.Mesh(le("garfo").geo, mats.corpo), faca = new THREE.Mesh(le("faca").geo, mats.corpo), bocado = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mats.corpo); for (const x of [garfo, faca, bocado]) x.castShadow = x.receiveShadow = true;
  { const n = bocado.geometry.attributes.position.count, c = new Uint8Array(n * 4); for (let i = 0; i < n; i++) c.set([138, 74, 44, 0], i * 4); bocado.geometry.setAttribute("tinta", new THREE.BufferAttribute(c, 4, true)); bocado.scale.set(1.3, 0.8, 1.1); bocado.position.set(0, 10.6, 0.5); garfo.add(bocado); }
  segura(p.maos.d, garfo, GARFO.em, [0, 0, 0], TALHER); garfo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...GARFO.dir).normalize()); segura(p.maos.e, faca, GARFO.em, [0, 0, 0], TALHER); faca.quaternion.copy(garfo.quaternion);
  const vd = vidaMao(1.7), ve = vidaMao(5.2), ponta = pontaGarfo(), B: V3 = [0, 6.1, 12.6];
  /** vai: 0 no prato, 1 na boca; cutuca: o garfo empurra a comida */
  const poe = (t: number, o: { tronco: V3; cabeca: V3; lombar?: V3; ombros?: [number, number][]; olhar?: [number, number]; pisca?: number; aberto?: number; vai: number; cheio: boolean; mexe: number; riso?: number; conta?: number; onde?: V3 }) => {
    p.poeCorpo(o); p.no.updateMatrixWorld(true); const boca = p.rosto.localToWorld(new THREE.Vector3(...B)).toArray() as V3, k = o.vai, arco = Math.sin(Math.PI * k), dv = vd.deriva(t, 0.5), q = p.no.rotation.y, gira = (v: V3): V3 => new THREE.Vector3(...v).applyAxisAngle(new THREE.Vector3(0, 1, 0), q).toArray() as V3;
    // no prato o garfo desce quase em pé; na boca chega deitado, com a ponta para ele
    const alvo = m3([prato[0] - 1.5 + 1.6 * Math.sin(t * 2.3) * o.mexe + dv[0] * 0.4, prato[1] + 3.0 + 0.8 * Math.abs(Math.sin(t * 3.1)) * o.mexe, prato[2] + 1.5 + 1.2 * Math.cos(t * 1.9) * o.mexe], boca, k), frente = 6 * arco, ar = o.conta ?? 0; // conta: a mão do garfo larga o prato e fala junto
    if (ar) { const n = o.onde ?? [-9, 13, 5], g = gira([n[0] + 2.4 * Math.sin(t * 2.6), n[1] + 1.8 * Math.sin(t * 3.7), n[2]]); for (let i = 0; i < 3; i++) alvo[i] += g[i] * ar; }
    const dedos = gira(m3(m3([0.42, -0.62, 0.66], [0.38, 0.42, 0.72], ar), [0.5, 0.5, -0.1], k)), palma = gira(m3(m3([0.35, -0.62, -0.7], [0.75, -0.45, -0.2], ar), [0.72, 0.05, -0.7], k)), a: V3 = [alvo[0], alvo[1] + 1.5 * arco, alvo[2] + frente];
    p.braco("d", noMundo(p, { punho: punhoPara(a, dedos, palma, ponta, "d", MAO), dedos, palma, cotovelo: gira([-0.9, -0.75, 0.1]), pose: vd.dedos(GARFO.pose, t, 0.35) }));
    const de = gira([-0.5, -0.5, 0.7]), pe = gira([-0.3, -0.72, -0.6]), fa: V3 = [prato[0] + 6 + 0.5 * ve.deriva(t)[0] + 1.6 * Math.sin(t * 5.2) * o.mexe * (1 - k), prato[1] + 2.6, prato[2] + 3 + 1.2 * Math.cos(t * 5.2) * o.mexe * (1 - k)];
    p.braco("e", noMundo(p, { punho: punhoPara(fa, de, pe, ponta, "e", MAO), dedos: de, palma: pe, cotovelo: gira([0.9, -0.75, 0.1]), pose: ve.dedos(GARFO.pose, t, 0.35) })); bocado.visible = o.cheio;
  };
  return { p, poe, garfo, faca };
};
/** posição do garfo pelas garfadas */
const garfadas = (g: Garfada[]) => { const v = viva(F, [[0, 0], ...g.flatMap((x) => [[x.boca, 1, x.boca - x.sobe], [x.chega, 0, x.chega - x.desce]] as [number, number, number][])]); return { vai: (t: number) => clamp(v(t), -0.05, 1.02), cheio: (t: number) => g.some((x) => t > x.sobe - 0.15 && t < x.boca + 0.12) }; };
const posta = (s: ReturnType<typeof criaJantar>, le: (n: string) => Malha, prato: V3) => {
  const pr = criaPrato(le, s.corpo, s.tinta); pr.position.set(...prato); s.cena.add(pr); const pao = new THREE.Mesh(le("pao").geo, s.corpo); pao.position.set(-31, TAMPO + 0.6, 12); pao.rotation.y = 0.5; pao.castShadow = pao.receiveShadow = true; const tabua = new THREE.Mesh(new THREE.CylinderGeometry(11, 11, 1.2, 60), s.tinta("#7A4A28")); tabua.geometry.setAttribute("tinta", new THREE.BufferAttribute(new Uint8Array(tabua.geometry.attributes.position.count * 4), 4, true)); tabua.position.set(-31, TAMPO, 12); tabua.receiveShadow = true; s.cena.add(tabua, pao);
  return pr;
};

/** Plano 1: ele ri; baixa a cara no prato; e no lugar dele está o amigo, no mesmo gesto. */
export const mesa = (le: (n: string) => Malha): Plano => {
  const s = criaJantar(le, { revela: [-130, 95, 120], alvo: [0, 88, 10], lado: 85, mancha: [-8, 92, -150], alcance: 86 }), prato: V3 = [0, TAMPO, -16], g = garrafaNaMesa(s, [30, TAMPO, 2]); void g; posta(s, le, prato);
  const taca = criaTaca(s.tinta("#7A1424")); taca.no.position.set(25, TAMPO, 3); taca.enche(0.45); s.cena.add(taca.no);
  const filho = comensal("filho", le, s, prato), amigo = comensal("amigo", le, s, prato), cad = new THREE.Mesh(le("cadeira").geo, s.corpo); for (const x of [filho, amigo]) x.p.no.position.set(0, 0, -58); cad.position.set(0, -10, -58); cad.castShadow = cad.receiveShadow = true; s.cena.add(cad, filho.p.no, amigo.p.no);
  const TROCA = w("volta.45") - 0.02, BAIXA = w("volta.36"), G = garfadas([{ sobe: w("volta.35") - 0.1, boca: w("volta.37"), desce: w("volta.38") + 0.1, chega: w("volta.41") }, { sobe: w("volta.42") + 0.1, boca: w("volta.44f"), desce: TROCA + 0.32, chega: TROCA + 1.15 }]);
  const RISO = w("volta.23"), corpo = atuacaoHumana({ dura: F, vida: 0.8, dir: [{ em: 0, v: NADA("d") }], esq: [{ em: 0, v: NADA("e") }],
    tronco: [[0, [0.1, 0, 0]], [RISO, [0.02, 0.03, 0.02], 0.9], [w("volta.26"), [0.13, -0.03, -0.02], 0.8], [w("volta.30"), [0.08, 0.04, 0.02], 1.1], [w("volta.33"), [0.18, 0, 0], 1.0], [BAIXA + 0.1, [0.42, 0.0, 0.01], 1.1], [w("volta.42"), [0.47, 0.02, 0.0], 0.9], [TROCA + 1.2, [0.44, -0.02, 0.0], 1.1]],
    cabeca: [[0, [0.05, 0, 0]], [RISO, [-0.16, 0.08, 0.06], 0.8], [w("volta.26"), [0.08, -0.06, -0.05], 0.8], [w("volta.30"), [-0.03, 0.05, 0.05], 0.9], [w("volta.33"), [0.12, 0, 0.0], 0.9], [BAIXA + 0.15, [0.3, 0.0, 0.03], 1.0], [w("volta.42"), [0.37, 0.03, -0.02], 0.8], [TROCA + 1.1, [0.33, -0.03, 0.02], 1.0]] });
  const ri = (t: number) => clamp((t - 10.2) / 0.3) * clamp((w("volta.31") - t) / 1.1);
  const conta = viva(F, [[0, 0], [w("volta.26") + 0.1, 1, 0.75], [w("volta.29"), 0.72, 0.6], [w("volta.32") - 0.1, 0.95, 0.55], [w("volta.33") + 0.25, 0, 0.85]]);
  return { cena: s.cena, camera: s.camera, poe: (t, u) => {
    const outro = t >= TROCA, c = outro ? amigo : filho, k0 = corpo(t), r = ri(t) * (0.5 + 0.5 * Math.sin(t * 27)); filho.p.no.visible = !outro; amigo.p.no.visible = outro; s.sepia(outro ? 1 : 0);
    const ergue = MACIO(clamp((t - TROCA - 0.1) / 0.5)), come = (1 - ergue) * clamp((t - w("volta.33")) / 0.6), olha = 1 - come, ka = { tronco: k0.tronco, cabeca: [k0.cabeca[0] - 0.62 * ergue, k0.cabeca[1], k0.cabeca[2]] as V3 };
    c.poe(t, { ...k0, tronco: [k0.tronco[0] + 0.018 * r, k0.tronco[1], k0.tronco[2]], cabeca: [k0.cabeca[0] + 0.03 * r - 0.62 * ergue, k0.cabeca[1], k0.cabeca[2]], olhar: [encara(ka)[0] * olha, lerp(encara(ka)[1], -0.35, come)], pisca: Math.max(0.42 * ri(t), 0.25 * come, ...[12.35, 13.9].map((x) => 1 - Math.abs(t - x) / 0.1)), aberto: 0.3, riso: outro ? 0.25 * ergue : 0.95 * ri(t) + 0.22 * (1 - come), conta: conta(t), vai: G.vai(t), cheio: G.cheio(t), mexe: 0.35 + 0.65 * come });
    // a câmera está no lugar do Bentinho, do outro lado da mesa, e chega perto quando a cara dele desce
    const z = MACIO(clamp(u / 4.2)), q = MACIO(clamp((t - BAIXA + 0.7) / 2.0)); s.mancha(lerp(90, 82, q), lerp(80, 66, q)); poeCam(s.camera, m3([lerp(-12, -4, z), 121, lerp(196, 176, z)], [2, 118, lerp(146, 134, clamp((t - BAIXA) / 4))], q), m3([0, 112.5, -45], [0, 107, -40], q), 28);
  } };
};
/** olhos na câmera: desconta para onde o tronco e a cabeça já viraram */
const encara = (k: { tronco: V3; cabeca: V3 }, alto = 0.04): [number, number] => [clamp(-0.9 * (k.tronco[1] + k.cabeca[1]), -0.4, 0.4), clamp(alto + 0.9 * (k.tronco[0] + k.cabeca[0]), -0.3, 0.32)];
const NADA = (l: "d" | "e"): Braco => ({ punho: [l === "d" ? -15 : 15, 78, 44], dedos: [0, -0.3, 1], palma: [0, -1, 0], cotovelo: [l === "d" ? -1 : 1, -1, 0], pose: P.solta });
const garrafaNaMesa = (s: ReturnType<typeof criaJantar>, em: V3) => { const g = criaGarrafa(s.tinta); g.position.set(em[0], em[1] + 9 * 0.86, em[2]); g.scale.setScalar(0.86); g.rotation.y = 0.4; s.cena.add(g); return g; };
void SAI; void mistoPose; void sorteio; void BICO; void TACA; void GARRAFA; void ({} as Pessoa);

/** Plano 2: ele para de comer e olha; depois, de perto, o Bentinho enche o copo dele até a boca. */
export const vinho = (le: (n: string) => Malha): Plano => {
  const s = criaJantar(le, { revela: [-130, 95, 120], alvo: [0, 88, 10], lado: 85, mancha: [-8, 90, -150], alcance: 74 }), prato: V3 = [0, TAMPO, -16], cor = s.tinta("#8E1B2C"); posta(s, le, prato);
  const filho = comensal("filho", le, s, prato), cad = new THREE.Mesh(le("cadeira").geo, s.corpo); filho.p.no.position.set(0, 0, -58); cad.position.set(0, -10, -58); cad.castShadow = cad.receiveShadow = true; const mesaPosta = criaTaca(cor); mesaPosta.no.position.set(25, TAMPO, 3); mesaPosta.enche(0.2); s.cena.add(cad, filho.p.no, mesaPosta.no);
  const COPO = w("vinho.0") - 0.28, PARA = w("pergunta.27f"), OLHA = w("pergunta.30"), G = garfadas([{ sobe: 33.0, boca: 33.75, desce: 33.9, chega: 34.5 }]), meio = viva(F, [[0, 0], [PARA + 0.35, 0.42, 0.9], [w("pergunta.36"), 0.36, 1.2], [w("pergunta.41"), 0.08, 1.6]]);
  const corpo = atuacaoHumana({ dura: F, vida: 0.8, dir: [{ em: 0, v: NADA("d") }], esq: [{ em: 0, v: NADA("e") }],
    tronco: [[0, [0.44, 0, 0]], [OLHA + 0.1, [0.17, 0.02, 0.01], 1.2], [w("pergunta.36"), [0.13, -0.03, -0.01], 1.4], [w("pergunta.42"), [0.18, 0.02, 0.02], 1.3], [w("pergunta.50"), [0.14, -0.01, 0], 1.6]],
    cabeca: [[0, [0.36, 0.02, 0]], [PARA + 0.25, [0.3, 0, 0], 0.5], [OLHA + 0.25, [-0.02, 0.03, 0.02], 1.0], [w("pergunta.36"), [0.02, -0.03, 0.07], 1.2], [w("pergunta.41"), [-0.04, 0.03, 0.04], 1.0], [w("pergunta.45"), [0.05, 0, -0.03], 1.0], [w("pergunta.52"), [0.0, 0.02, 0.06], 1.3]] });
  const fala = viva(F, [[0, 0], [w("pergunta.36") - 0.1, 0, 0.5], [w("pergunta.38") + 0.25, 1.0, 0.8], [w("pergunta.41") + 0.3, 0.72, 0.8], [w("pergunta.45") + 0.1, 1.12, 0.75], [w("pergunta.49"), 0.9, 0.8], [w("pergunta.52") + 0.3, 0.25, 0.9]]), terno = viva(F, [[0, 0], [w("pergunta.31") + 0.2, 0.3, 0.8], [w("pergunta.41"), 0.5, 0.9], [w("pergunta.50"), 0.34, 1.0]]);
  // o close: taça na mão dele (esquerda da cena) e garrafa na mão do Bentinho, que entra pela direita
  const bento = criaPessoa(FICHAS.bento, le, s), ele = criaPessoa(FICHAS.filho, le, s), LX = 900, taca = criaTaca(cor), garrafa = criaGarrafa(s.tinta), T0: V3 = [LX, TAMPO + 15, 0]; for (const x of [bento, ele]) { x.no.scale.setScalar(E); x.cabeca.visible = false; s.cena.add(x.no); }
  ele.no.position.set(LX - 26, 0, -66); ele.no.rotation.y = 0.2; bento.no.position.set(LX + 30, 0, 50); bento.no.rotation.y = Math.PI + 0.55; segura(ele.maos.d, taca.no, TACA.em, [0, 0, -Math.PI / 2], 0.92); segura(bento.maos.d, garrafa, GARRAFA.em, [0, 0, -Math.PI / 2], 0.86);
  const mesa2 = new THREE.Mesh(new THREE.BoxGeometry(240, 4, 150), s.tinta("#EFE7D6")); mesa2.geometry.setAttribute("tinta", new THREE.BufferAttribute(new Uint8Array(24 * 4), 4, true)); mesa2.position.set(LX, TAMPO - 2, 0); mesa2.receiveShadow = true; const par = new THREE.Mesh(new THREE.PlaneGeometry(700, 500), new THREE.MeshBasicMaterial({ color: new THREE.Color("#12332C").convertLinearToSRGB() })); par.position.set(LX, 200, -170); s.cena.add(mesa2, par);
  // atrás, fora de foco de atenção: o papel de parede no escuro, o prato largado e o pão
  const listras = new THREE.Group(), cl = new THREE.MeshBasicMaterial({ color: new THREE.Color("#163D34").convertLinearToSRGB() }); for (let i = -12; i <= 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 500), cl); m.position.set(LX + i * 26 + 6, 200, -169); listras.add(m); } const pr2 = criaPrato(le, s.corpo, s.tinta); pr2.position.set(LX + 13, TAMPO, -30); const f2 = new THREE.Mesh(le("garfo").geo, s.corpo); f2.position.set(LX + 5, TAMPO + 3.1, -24); f2.rotation.set(-1.42, 0, -0.9); f2.castShadow = true; const pao2 = new THREE.Mesh(le("pao").geo, s.corpo); pao2.position.set(LX - 24, TAMPO, 14); pao2.rotation.y = -0.4; pao2.castShadow = true; s.cena.add(listras, pr2, f2, pao2);
  const jato = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 24, true), cor); jato.geometry.setAttribute("tinta", new THREE.BufferAttribute(new Uint8Array(jato.geometry.attributes.position.count * 4), 4, true)); jato.frustumCulled = false; s.cena.add(jato); const base = (jato.geometry.attributes.position as THREE.BufferAttribute).clone();
  const vira = viva(F, [[0, 0], [COPO + 0.55, 1, 0.75], [w("vinho.6f") - 0.05, 0.98, 0.8], [w("vinho.6f") + 0.75, 0.35, 0.7]]), ve = vidaMao(2.4), vb = vidaMao(6.1);
  return { cena: s.cena, camera: s.camera, poe: (t, u) => {
    const perto = t >= COPO; for (const x of [filho.p.no, cad, mesaPosta.no]) x.visible = !perto; for (const x of [bento.no, ele.no, mesa2, par, jato, listras, pr2, f2, pao2]) x.visible = perto;
    if (!perto) {
      const k0 = corpo(t), ergue = MACIO(clamp((t - PARA - 0.1) / 0.8)); s.luz.revela.position.set(-130, 183, 130); s.luz.revela.target.position.set(0, 88, 10);
      filho.poe(t, { ...k0, olhar: [encara(k0)[0] * ergue, lerp(-0.35, encara(k0)[1], ergue)], pisca: Math.max(0.25 * (1 - ergue), ...[36.1, 38.2, 40.3].map((x) => 1 - Math.abs(t - x) / 0.1), 0.12), aberto: 0.34, riso: terno(t), conta: fala(t), onde: [-2.5, 21, 3], vai: Math.max(G.vai(t), meio(t) * (1 - 0.8 * clamp(fala(t)))), cheio: t > PARA - 0.5, mexe: 0.9 * (1 - clamp((t - PARA + 0.2) / 0.3)) });
      const z = MACIO(clamp((t - PARA) / 7.5)), q = MACIO(clamp((t - PARA + 0.1) / 1.3)); s.mancha(lerp(88, 86, z), lerp(66, 56, z)); poeCam(s.camera, m3([5, 118, 140], [lerp(3, 0, z), lerp(118, 119, z), lerp(150, 124, z)], q), m3([0, 109.5, -40], [0, lerp(118.5, 121, z), -45], q), 28); return;
    }
    // a garrafa chega de cima, tomba e o vinho cai até a taça transbordar de cheia
    const k = clamp(vira(t), -0.05, 1.05), cheio = clamp((t - COPO - 0.35) / 1.35), nivel = 0.16 + 0.8 * MACIO(cheio), dv = ve.deriva(t, 0.35), db = vb.deriva(t, 0.3); taca.enche(nivel, 0, 0.12 * Math.sin(t * 23) * clamp(vira(t)) * (cheio < 1 ? 1 : 0.2));
    s.luz.revela.position.set(LX - 90, 190, 120); s.luz.revela.target.position.set(LX, 88, 0);
    const pt: V3 = [T0[0] + dv[0], T0[1] + dv[1] - 0.5 * k, T0[2] + dv[2]], de: V3 = [0.78, 0.02, 0.62], pe: V3 = [0.62, 0, -0.78]; ele.braco("d", noMundo(ele, { punho: punhoPara(pt, de, pe, TACA_PEGA, "d", MAO), dedos: de, palma: pe, cotovelo: [-0.6, -1, 0.1], pose: ve.dedos(TACA.pose, t, 0.3) }));
    s.cena.updateMatrixWorld(true); const boca = taca.no.localToWorld(new THREE.Vector3(0, 14.2, 0)), sup = taca.no.localToWorld(new THREE.Vector3(0.6, 5.95 + 7.6 * nivel, 0.4));
    // o gargalo fica acima da boca da taça; o eixo da garrafa tomba da vertical até apontar para baixo
    const a = lerp(0.55, 1.98, k), eixo: V3 = [-Math.sin(a), Math.cos(a), 0.0], bico: V3 = [boca.x + lerp(6, 1.6, k) + db[0], boca.y + lerp(15, 4.4, k) + db[1], boca.z + db[2]], preso: V3 = [GARRAFA.em[0] + BICO * 0.86, GARRAFA.em[1], GARRAFA.em[2]];
    // polegar para o gargalo: na mão direita, +x é o lado do polegar, então x da mão = eixo da garrafa
    const pb: V3 = [0, 0, 0], X = new THREE.Vector3(...eixo), Z = new THREE.Vector3(0.1, -0.35, -1).addScaledVector(X, -new THREE.Vector3(0.1, -0.35, -1).dot(X)).normalize(), Y = new THREE.Vector3().crossVectors(Z, X); void pb;
    const dd = Y.toArray() as V3, dp = Z.toArray() as V3; bento.braco("d", noMundo(bento, { punho: punhoPara(bico, dd, dp, preso, "d", E * FICHAS.bento.escalaMao), dedos: dd, palma: dp, cotovelo: [0.6, -0.6, 0.6], pose: vb.dedos(GARRAFA.pose, t, 0.25) }));
    s.cena.updateMatrixWorld(true); const b0 = garrafa.localToWorld(new THREE.Vector3(0, BICO - 0.4, 0)), corre = clamp((k - 0.72) / 0.16) , p = jato.geometry.attributes.position as THREE.BufferAttribute; jato.visible = corre > 0.02;
    for (let i = 0; i < p.count; i++) { const v = 0.5 - base.getY(i), r = (0.62 - 0.26 * v + 0.05 * Math.sin(v * 9 - t * 40)) * corre, y = lerp(b0.y - 0.7, sup.y, v), x = lerp(b0.x, sup.x, Math.sqrt(v)); p.setXYZ(i, x + base.getX(i) * r, y, lerp(b0.z, sup.z, v) + base.getZ(i) * r); } p.needsUpdate = true; jato.geometry.computeVertexNormals();
    const z = MACIO(clamp((t - COPO) / 2.6)); poeCam(s.camera, [LX + lerp(-7, -3, z), lerp(105, 103, z), lerp(114, 98, z)], [LX + 0.5, lerp(100, 98.6, z), 0], 26); void u;
  } };
};
/** o meio do bojo da taça, na mão (é ele que fica parado no ar) */
const TACA_PEGA: V3 = [TACA.em[0] + 9 * 0.92, TACA.em[1], TACA.em[2]];

/** Cédula de papel, sem copiar nenhuma: moldura, rosetas de linha fina e um medalhão vazio. */
const cedula = () => {
  const c = document.createElement("canvas"), W = 1024, H = 512; c.width = W; c.height = H; const x = c.getContext("2d")!, T = "#1F4A3E"; x.fillStyle = "#E9DDB8"; x.fillRect(0, 0, W, H); x.strokeStyle = T; x.lineWidth = 9; x.strokeRect(26, 26, W - 52, H - 52); x.lineWidth = 3; x.strokeRect(44, 44, W - 88, H - 88);
  const roseta = (cx: number, cy: number, R: number, n: number, k: number, cor: string) => { x.strokeStyle = cor; x.lineWidth = 2.2; for (let v = 0; v < 5; v++) { x.beginPath(); for (let i = 0; i <= 420; i++) { const a = (i / 420) * 6.2832, r = R * (0.72 + 0.28 * Math.cos(n * a + v * 0.62)) * (1 - v * k); i ? x.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)) : x.moveTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } x.stroke(); } };
  x.strokeStyle = "#7FA08A"; x.lineWidth = 2; for (let j = 0; j < 22; j++) { x.beginPath(); for (let i = 60; i <= W - 60; i += 6) { const y = 70 + j * 17.6 + 7 * Math.sin(i * 0.03 + j * 0.5); i > 60 ? x.lineTo(i, y) : x.moveTo(i, y); } x.stroke(); }
  x.fillStyle = "#E9DDB8"; for (const [a, b, r] of [[210, 256, 128], [W - 210, 256, 128], [512, 256, 168]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } roseta(210, 256, 124, 12, 0.13, T); roseta(W - 210, 256, 124, 12, 0.13, T); roseta(512, 256, 164, 18, 0.09, "#8E1B2C"); x.fillStyle = T; x.beginPath(); x.ellipse(512, 256, 62, 78, 0, 0, 7); x.fill(); x.strokeStyle = "#E9DDB8"; x.lineWidth = 4; x.beginPath(); x.ellipse(512, 256, 50, 66, 0, 0, 7); x.stroke();
  for (const [a, b] of [[88, 88], [W - 88, 88], [88, H - 88], [W - 88, H - 88]]) roseta(a, b, 34, 8, 0.2, T); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t;
};
/** papel que recebe a mesma luz chapada da cena: claro, meio e sombra, sobre a estampa */
const papel = (mapa: THREE.Texture) => { const m = new THREE.MeshLambertMaterial({ map: mapa, side: THREE.DoubleSide }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace("#include <opaque_fragment>", "float l = reflectedLight.directDiffuse.r * PI / max(diffuseColor.r, .05); float w = fwidth(l) + .01; vec3 e = vec3(.043, .13, .11); vec3 c = mix(mix(e, diffuseColor.rgb, .30), diffuseColor.rgb * vec3(.74, .66, .60), smoothstep(.12 - w, .12 + w, l)); c = mix(c, diffuseColor.rgb, smoothstep(.5 - w, .5 + w, l)); gl_FragColor = vec4(c, 1.);").replace("#include <colorspace_fragment>", "").replace("#include <tonemapping_fragment>", ""); }; return m; };

/** Plano 3: o dinheiro contado na mesa. Em "tomara" a mão para com a nota no ar; em "lepra", a nota desce; a mão do filho pousa no monte. */
export const dinheiro = (le: (n: string) => Malha): Plano => {
  const s = criaJantar(le, { revela: [-70, 120, 60], alvo: [0, TAMPO, 0], lado: 60, toalha: false, mancha: [-2, TAMPO, 6], alcance: 33 }), t = papel(cedula()), L = 17, A = 8.5, bento = criaPessoa(FICHAS.bento, le, s), ele = criaPessoa(FICHAS.filho, le, s); for (const x of [bento, ele]) { x.no.scale.setScalar(E); x.cabeca.visible = false; s.cena.add(x.no); }
  // a câmera olha de cima, do lado do Bentinho: as mãos dele entram por baixo, a do filho por cima
  bento.no.position.set(2, -4, 58); bento.no.rotation.y = Math.PI; ele.no.position.set(-66, -4, -12); ele.no.rotation.y = Math.PI / 2;
  const nota = () => { const g = new THREE.PlaneGeometry(L, A, 24, 6); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, t); m.castShadow = m.receiveShadow = true; s.cena.add(m); return m; }, r = sorteio(11), dobra = (m: THREE.Mesh, f: (x: number, z: number) => number) => { const p = m.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i))); p.needsUpdate = true; m.geometry.computeVertexNormals(); };
  const MONTE: V3 = [-7.5, TAMPO, -6], RESTO: V3 = [11.5, TAMPO + 1.2, 9];
  // as que já estão no monte, e o maço de onde ele tira
  for (let i = 0; i < 7; i++) { const m = nota(); m.position.set(MONTE[0] + 1.6 * (r() - 0.5), MONTE[1] + 0.08 + 0.12 * i, MONTE[2] + 1.4 * (r() - 0.5)); m.rotation.y = 0.12 + 0.22 * (r() - 0.5); const q = r() * 0.5; dobra(m, (x) => 0.02 * q * x * x * 0.4); } for (let i = 0; i < 9; i++) { const m = nota(); m.position.set(RESTO[0] + 0.4 * r(), RESTO[1] - 1.1 + 0.12 * i, RESTO[2] + 0.4 * r()); m.rotation.y = -0.5 + 0.05 * r(); }
  const CHEGA = [w("viagem.11") + 0.25, w("lepra.3") - 0.02, w("lepra.5f") + 0.05, w("lepra.13") + 0.1], SAIDA = [CHEGA[0] - 0.75, CHEGA[1] - 0.8, CHEGA[2] - 0.75, w("lepra.8") - 0.05], PARADA = 3, voa = CHEGA.map(() => nota()), v = CHEGA.map((c, i) => (i === PARADA ? viva(F, [[0, 0], [w("lepra.9") + 0.05, 0.56, 0.7], [c, 1, 0.34]]) : viva(F, [[0, 0], [c, 1, c - SAIDA[i]]]))), chegaFilho = viva(F, [[0, 0], [w("lepra.15") - 0.02, 1, 0.95]]), vd = vidaMao(3.1), ve = vidaMao(0.8), vf = vidaMao(4.7);
  const PINCA = [3.6, 3.1], PEGA: V3 = [3.9, 12.6, 5.2], fina: Pose = { polegar: [6, 12, 14, 0], indicador: [34, 28, 14, 0], medio: [12, 20, 8, 0], anelar: [16, 22, 10, -3], minimo: [8, 20, 8, -6] };
  return { cena: s.cena, camera: s.camera, poe: (x, u) => {
    // de que nota a mão cuida agora, e em que ponto do caminho está (0 no maço, 1 no monte)
    let i = 0; while (i < CHEGA.length - 1 && x > CHEGA[i] + 0.12) i++; const ks = v.map((q) => clamp(q(x), -0.02, 1.02)), // quem manda é a nota: a mão segura sempre no mesmo ponto dela, perto da beirada de baixo
      gira = (n: number, k: number) => lerp(-0.5, 0.13 + 0.09 * Math.sin(n * 3), clamp(k)), pousa = (n: number): V3 => [MONTE[0] + 0.7 * Math.sin(n * 2.1), MONTE[1] + 0.95 + 0.12 * n, MONTE[2] + 0.5 * Math.cos(n * 1.7)], folha = (n: number, k: number): V3 => { const q = m3([RESTO[0], RESTO[1] + 0.08, RESTO[2]], pousa(n), k), a = Math.sin(Math.PI * clamp(k)); return [q[0], q[1] + 8.5 * a, q[2] + 1.5 * a]; },
      ponto = (n: number, k: number): V3 => { const q = folha(n, k), a = gira(n, k), c = Math.cos(a), h = Math.sin(a); return [q[0] + PINCA[0] * c + PINCA[1] * h, q[1] + 0.3, q[2] - PINCA[0] * h + PINCA[1] * c]; }, de = ponto(0, 0), para = (n: number) => ponto(n, 1);
    const volta = i ? MACIO(clamp((x - CHEGA[i - 1] - 0.12) / Math.max(0.2, SAIDA[i] - CHEGA[i - 1] - 0.08))) : 1, tremor = x > w("lepra.9") && x < CHEGA[3] - 0.5 ? 0.1 * Math.sin(x * 33) : 0, dv = vd.deriva(x, 0.3), k = ks[i]; let alvo = ponto(i, k); if (k < 0.02 && i) { const o = para(i - 1); alvo = m3([o[0], o[1], o[2]], de, volta); alvo[1] += 4.5 * Math.sin(Math.PI * volta); } if (i === 3 && x > CHEGA[3] + 0.12) { const f = MACIO(clamp((x - CHEGA[3] - 0.12) / 0.6)); alvo = m3(alvo, [de[0] - 1, de[1] + 3, de[2] + 5], f); }
    const dedos: V3 = [-0.62, -0.42, -0.66], palma: V3 = [-0.35, -0.78, 0.5], P0: V3 = [alvo[0] + dv[0] * 0.5, alvo[1] + dv[1] * 0.5 + tremor, alvo[2] + dv[2] * 0.5]; bento.poeCorpo({ tronco: [0.28 + 0.015 * Math.sin(x * 1.4), 0, 0] }); ele.poeCorpo({ tronco: [0.24 + 0.1 * chegaFilho(x), 0, 0] });
    bento.braco("d", noMundo(bento, { punho: punhoPara(P0, dedos, palma, PEGA, "d", E * FICHAS.bento.escalaMao), dedos, palma, cotovelo: [0.9, -0.6, 0.4], pose: vd.dedos(fina, x, 0.3) }));
    const eD: V3 = [0.72, -0.2, -0.66], eP: V3 = [0.2, -0.95, 0.1], dv2 = ve.deriva(x, 0.25); bento.braco("e", noMundo(bento, { punho: [RESTO[0] - 17 + dv2[0], RESTO[1] + 3.6 + 0.3 * dv2[1], RESTO[2] + 12 + dv2[2]], dedos: eD, palma: eP, cotovelo: [-0.9, -0.6, 0.4], pose: ve.dedos(P.solta, x, 0.5) }));
    // a nota acompanha os dedos e arrasta no ar; solta, assenta no monte
    voa.forEach((m, n) => { const q = ks[n], g = clamp(q), solta = x > CHEGA[n] + 0.12, assenta = MACIO(clamp((x - CHEGA[n] + 0.05) / 0.35)), mole = Math.sin(Math.PI * g), f = folha(n, n > i ? 0 : q), d = n === i && !solta ? [dv[0] * 0.5, dv[1] * 0.5 + tremor, dv[2] * 0.5].map((v) => v * clamp(g * 6) * (1 - assenta)) : [0, 0, 0]; m.position.set(f[0] + d[0], f[1] + d[1], f[2] + d[2]); m.rotation.y = gira(n, n > i ? 0 : q);
      dobra(m, (a, b2) => (1 - assenta) * mole * (-0.02 * (a - PINCA[0]) ** 2 - 0.012 * (b2 - PINCA[1]) ** 2 + 0.16 * Math.sin(a * 0.35 + x * 9)) + 0.002 * b2); });
    // a mão do filho, por cima da mesa, pousa no monte
    const f = chegaFilho(x), df = vf.deriva(x, 0.3), fd: V3 = [0.94, -0.12 - 0.15 * (1 - f), 0.24], fp: V3 = [-0.12, -0.98, 0.05]; ele.braco("d", noMundo(ele, { punho: [MONTE[0] - 13 - 26 * (1 - f) + df[0], MONTE[1] + 3.6 + 11 * (1 - f) + 0.3 * df[1], MONTE[2] - 1 + df[2]], dedos: fd, palma: fp, cotovelo: [-0.3, -0.5, 0.9], pose: vf.dedos(mistoPose(P.aberta, P.solta, 0.35 + 0.4 * f), x, 0.5) }));
    const z = MACIO(clamp(u / 6.6)); poeCam(s.camera, [lerp(1, -1, z), lerp(148, 137, z), lerp(65, 58, z)], [lerp(-1, -3, z), TAMPO + 4, lerp(-9.5, -8, z)], 27);
  } };
};
