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
/** Pegada da faca: indicador esticado em cima, na entrada da lâmina, polegar de lado e os outros dedos fechados embaixo do cabo, que encosta na palma. Pontos calculados com as juntas da mão. */
const FACA = { em: [3.97, 14.21, 6.77] as V3, dir: [0.45, 0.87, 0.21] as V3, cima: [-0.16, 0.31, -0.94] as V3, pose: { polegar: [27, 3, -10, 3], indicador: [31, 17, 13, -2], medio: [51, 66, 42, -3], anelar: [78, 66, 29, -1], minimo: [72, 70, 34, 0] } as Pose };
const pontaFaca = (): V3 => { const d = new THREE.Vector3(...FACA.dir).normalize().multiplyScalar(12.9 * TALHER); return [FACA.em[0] + d.x, FACA.em[1] + d.y, FACA.em[2] + d.z]; };

type Garfada = { sobe: number; boca: number; desce: number; chega: number };
/** Quem come: tronco e cabeça de atuacaoHumana, o garfo que vai e volta do prato e a outra mão com a faca. O filho e o amigo usam a mesma função: o gesto é o mesmo. */
const comensal = (nome: string, le: (n: string) => Malha, mats: { corpo: THREE.Material; pano: THREE.Material }, prato: V3) => {
  const p = criaPessoa(FICHAS[nome], le, mats); p.no.scale.setScalar(E);
  const garfo = new THREE.Mesh(le("garfo").geo, mats.corpo), faca = new THREE.Mesh(le("faca").geo, mats.corpo), bocado = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), mats.corpo); for (const x of [garfo, faca, bocado]) x.castShadow = x.receiveShadow = true;
  { const n = bocado.geometry.attributes.position.count, c = new Uint8Array(n * 4); for (let i = 0; i < n; i++) c.set([138, 74, 44, 0], i * 4); bocado.geometry.setAttribute("tinta", new THREE.BufferAttribute(c, 4, true)); bocado.scale.set(1.3, 0.8, 1.1); bocado.position.set(0, 10.6, 0.5); garfo.add(bocado); }
  segura(p.maos.d, garfo, GARFO.em, [0, 0, 0], TALHER); garfo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...GARFO.dir).normalize()); segura(p.maos.e, faca, FACA.em, [0, 0, 0], TALHER); { const y = new THREE.Vector3(...FACA.dir).normalize(), x = new THREE.Vector3(...FACA.cima); x.addScaledVector(y, -x.dot(y)).normalize(); faca.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y))); }
  const vd = vidaMao(1.7), ve = vidaMao(5.2), ponta = pontaGarfo(), pontaF = pontaFaca(), B: V3 = [0, 6.9, 11.7];
  /** vai: 0 no prato, 1 na boca; cutuca: o garfo empurra a comida */
  const poe = (t: number, o: { tronco: V3; cabeca: V3; lombar?: V3; ombros?: [number, number][]; olhar?: [number, number]; pisca?: number; aberto?: number; vai: number; cheio: boolean; mexe: number; riso?: number; /** 0 a 1: a mão do garfo larga o prato e conversa, na pose dita em "dir" (medida do corpo); "esq" solta a outra mão, e a faca fica no prato */ conta?: number; dir?: Braco; esq?: Braco; /** a mão da faca sai do prato e gesticula junto, sem largar o cabo: quanto (0 a 1) e onde */ faca?: [number, Braco] }) => {
    p.poeCorpo(o); p.no.updateMatrixWorld(true); const boca = p.rosto.localToWorld(new THREE.Vector3(...B)).toArray() as V3, k = o.vai, arco = Math.sin(Math.PI * k), dv = vd.deriva(t, 0.5), q = p.no.rotation.y, gira = (v: V3): V3 => new THREE.Vector3(...v).applyAxisAngle(new THREE.Vector3(0, 1, 0), q).toArray() as V3;
    // no prato o garfo desce quase em pé; na boca chega deitado, com a ponta para ele
    const alvo = m3([prato[0] - 1.5 + 1.6 * Math.sin(t * 2.3) * o.mexe + dv[0] * 0.4, prato[1] + 3.0 + 0.8 * Math.abs(Math.sin(t * 3.1)) * o.mexe, prato[2] + 1.5 + 1.2 * Math.cos(t * 1.9) * o.mexe], boca, k), frente = 6 * arco, ar = clamp(o.conta ?? 0);
    const dedos0 = gira(m3([0.42, -0.62, 0.66], [0.5, 0.5, -0.1], k)), palma0 = gira(m3([0.35, -0.62, -0.7], [0.72, 0.05, -0.7], k)), a: V3 = [alvo[0], alvo[1] + 1.5 * arco, alvo[2] + frente]; let dedos = dedos0, palma = palma0, punho = punhoPara(a, dedos0, palma0, ponta, "d", MAO);
    if (ar && o.dir) { const z = p.no.localToWorld(new THREE.Vector3(...o.dir.punho)).toArray() as V3; dedos = m3(dedos0, gira(o.dir.dedos), ar); palma = m3(palma0, gira(o.dir.palma), ar); punho = m3(punho, z, ar); }
    const mexeGarfo = Math.sin(t * 1.9 + 1.3 * Math.sin(t * 0.7)) * (0.35 + 0.65 * ar); // o garfo rola entre os dedos: indicador e polegar seguram, os outros três abrem e fecham
    p.braco("d", noMundo(p, { punho, dedos, palma, cotovelo: gira([-0.4, -0.95, 0]), pose: vd.dedos({ ...GARFO.pose, medio: [GARFO.pose.medio[0] + 5 * mexeGarfo, GARFO.pose.medio[1] + 6 * mexeGarfo, 26, 0], anelar: [GARFO.pose.anelar[0] - 4 + 9 * mexeGarfo, GARFO.pose.anelar[1] + 10 * mexeGarfo, 26, -2], minimo: [GARFO.pose.minimo[0] - 8 + 12 * mexeGarfo, GARFO.pose.minimo[1] - 4 + 13 * mexeGarfo, 24, -7] }, t, 0.5) }));
    faca.visible = !o.esq; if (o.esq) { p.braco("e", o.esq); bocado.visible = o.cheio; return; }
    const corta = o.mexe * (1 - k), serra = Math.sin(t * 6.4 + 0.8 * Math.sin(t * 1.7)) * corta, alivia = Math.max(0.6 * ar, k), kf = clamp(o.faca?.[0] ?? 0), g = o.faca?.[1];
    // corta com o punho e o antebraço, e descansa a faca na beira do prato enquanto a outra mão vai à boca
    const de0 = gira([-0.6 + 0.12 * serra + 0.06 * Math.sin(t * 0.9), -0.34 + 0.24 * alivia + 0.07 * Math.sin(t * 1.3), 0.72]), pe0 = gira([-0.14 - 0.34 * alivia + 0.06 * Math.sin(t * 1.1 + 1), -0.88, -0.45 + 0.14 * serra]), fa: V3 = [prato[0] + 6 + 1.4 * alivia + 0.7 * ve.deriva(t)[0] + 1.1 * serra, prato[1] + 1.6 + 3.0 * alivia, prato[2] + 3 + 2.6 * serra + 1.5 * alivia];
    let de = de0, pe = pe0, pf = punhoPara(fa, de0, pe0, pontaF, "e", MAO); if (g && kf) { const z = p.no.localToWorld(new THREE.Vector3(...g.punho)).toArray() as V3; de = m3(de0, gira(g.dedos), kf); pe = m3(pe0, gira(g.palma), kf); pf = m3(pf, z, kf); const sobe = Math.sin(Math.PI * kf); pf = [pf[0] + 2.5 * sobe, pf[1] + 4 * sobe, pf[2] + 4 * sobe]; }
    const ff = 0.5 + 0.5 * Math.sin(t * 1.6 + Math.sin(t * 0.6)); p.braco("e", noMundo(p, { punho: pf, dedos: de, palma: pe, cotovelo: gira([0.42, -0.95, 0]), pose: ve.dedos({ ...FACA.pose, indicador: [FACA.pose.indicador[0] - 5 * ff * (1 - corta), FACA.pose.indicador[1] + 5 * ff * (1 - corta), 13, -2], anelar: [FACA.pose.anelar[0] - 10 * ff * (1 - corta), FACA.pose.anelar[1] - 12 * ff * (1 - corta), 29, -2], minimo: [FACA.pose.minimo[0] - 16 * ff * (1 - corta), FACA.pose.minimo[1] - 18 * ff * (1 - corta), 34, -6] }, t, 0.35) })); bocado.visible = o.cheio;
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
  const taca = criaTaca(s.tinta("#7A1424")); taca.no.position.set(9, TAMPO, -29); taca.enche(0.45); s.cena.add(taca.no);
  const filho = comensal("filho", le, s, prato), amigo = comensal("amigo", le, s, prato), cad = new THREE.Mesh(le("cadeira").geo, s.corpo); for (const x of [filho, amigo]) x.p.no.position.set(0, 0, -58); cad.position.set(0, -10, -58); cad.castShadow = cad.receiveShadow = true; s.cena.add(cad, filho.p.no, amigo.p.no);
  const TROCA = w("volta.45") - 0.02, BAIXA = w("volta.36"), G = garfadas([{ sobe: w("volta.35") - 0.1, boca: w("volta.37"), desce: w("volta.38") + 0.1, chega: w("volta.41") }, { sobe: w("volta.42") + 0.1, boca: w("volta.44f"), desce: TROCA + 0.32, chega: TROCA + 1.15 }]);
  // enquanto ri e conta, a mão do garfo desenha no ar: abre em "quando eu levava", aponta longe em "colégio"
  const RISO = w("volta.23"), corpo = atuacaoHumana({ dura: F, vida: 0.8, maos: 0.8, fala: tempos.palavras,
    esq: [{ em: 0, v: GARFO_AR([25, 113, 51], [-0.4, 0.2, 0.89], [-0.7, -0.68, -0.1]) }, { em: w("volta.29") + 0.3, dura: 0.6, v: GARFO_AR([26, 118, 51], [-0.24, 0.42, 0.87], [-0.8, -0.44, 0.0]), arco: [1, 2, 1] }, { em: w("volta.31"), dura: 0.4, v: GARFO_AR([24, 113, 53], [-0.4, 0.14, 0.9], [-0.66, -0.74, -0.1]) }, { em: w("volta.32") + 0.2, dura: 0.5, v: GARFO_AR([26, 120, 50], [-0.2, 0.56, 0.8], [-0.86, -0.3, 0.0]) }],
    dir: [{ em: 0, v: GARFO_AR([-17, 108, 40], [0.5, 0.3, 0.8], [0.8, -0.5, 0]) }, { em: w("volta.26"), dura: 0.6, v: GARFO_AR([-19, 111, 42], [0.44, 0.44, 0.78], [0.84, -0.3, -0.2]) }, { em: w("volta.29") + 0.15, dura: 0.6, v: GARFO_AR([-26, 106, 47], [0.2, 0.05, 0.97], [0.8, 0.2, -0.3]), arco: [-1, 2, 2] }, { em: w("volta.30") + 0.15, dura: 0.45, v: GARFO_AR([-24, 109, 46], [0.34, 0.3, 0.9], [0.9, -0.1, -0.2]) }, { em: w("volta.32") + 0.05, dura: 0.55, v: GARFO_AR([-24, 118, 44], [-0.02, 0.66, 0.74], [0.8, 0.3, -0.4]), arco: [0, 1, 3] }, { em: w("volta.33"), dura: 0.6, v: GARFO_AR([-20, 106, 44], [0.4, 0.0, 0.9], [0.8, -0.5, -0.2]) }],
    tronco: ereto([[0, [0.1, 0, 0]], [RISO, [0.02, 0.03, 0.02], 0.9], [w("volta.26"), [0.13, -0.03, -0.02], 0.8], [w("volta.30"), [0.08, 0.04, 0.02], 1.1], [w("volta.33"), [0.18, 0, 0], 1.0], [BAIXA + 0.1, [0.42, 0.0, 0.01], 1.1], [w("volta.42"), [0.47, 0.02, 0.0], 0.9], [TROCA + 1.2, [0.44, -0.02, 0.0], 1.1]]),
    cabeca: [[0, [0.05, 0, 0]], [RISO, [-0.16, 0.08, 0.06], 0.8], [w("volta.26"), [0.08, -0.06, -0.05], 0.8], [w("volta.30"), [-0.03, 0.05, 0.05], 0.9], [w("volta.33"), [0.12, 0, 0.0], 0.9], [BAIXA + 0.15, [0.3, 0.0, 0.03], 1.0], [w("volta.42"), [0.37, 0.03, -0.02], 0.8], [TROCA + 1.1, [0.33, -0.03, 0.02], 1.0]] });
  const facaAr = viva(F, [[0, 0], [w("volta.29") + 0.2, 1, 0.75], [w("volta.33") + 0.15, 0, 0.8]]), ri = (t: number) => clamp((t - 10.2) / 0.3) * clamp((w("volta.31") - t) / 1.1);
  const conta = viva(F, [[0, 0], [w("volta.26") + 0.1, 1, 0.75], [w("volta.33") + 0.35, 0, 0.85]]);
  return { cena: s.cena, camera: s.camera, poe: (t, u) => {
    const outro = t >= TROCA, c = outro ? amigo : filho, k0 = corpo(t), r = ri(t) * (0.5 + 0.5 * Math.sin(t * 27)); filho.p.no.visible = !outro; amigo.p.no.visible = outro; s.sepia(outro ? 1 : 0);
    const ergue = MACIO(clamp((t - TROCA - 0.1) / 0.5)), come = (1 - ergue) * clamp((t - w("volta.33")) / 0.6), olha = 1 - come, ka = { tronco: k0.tronco, cabeca: [k0.cabeca[0] - 0.62 * ergue, k0.cabeca[1], k0.cabeca[2]] as V3 };
    c.poe(t, { tronco: [k0.tronco[0] + 0.018 * r, k0.tronco[1], k0.tronco[2]], lombar: k0.lombar, ombros: k0.ombros, cabeca: [k0.cabeca[0] + 0.03 * r - 0.62 * ergue, k0.cabeca[1], k0.cabeca[2]], olhar: [encara(ka)[0] * olha, lerp(encara(ka)[1], -0.35, come)], pisca: Math.max(0.42 * ri(t), 0.25 * come, ...[12.35, 13.9].map((x) => 1 - Math.abs(t - x) / 0.1)), aberto: 0.3, riso: outro ? 0.25 * ergue : 0.95 * ri(t) + 0.22 * (1 - come), conta: conta(t), dir: k0.dir, faca: [facaAr(t), k0.esq], vai: G.vai(t), cheio: G.cheio(t), mexe: 0.35 + 0.65 * come });
    // a câmera está no lugar do Bentinho, do outro lado da mesa, e chega perto quando a cara dele desce
    const z = MACIO(clamp(u / 4.2)), q = MACIO(clamp((t - BAIXA + 0.7) / 2.0)); s.mancha(lerp(90, 82, q), lerp(80, 66, q)); poeCam(s.camera, m3([lerp(-12, -4, z), 121, lerp(210, 206, z)], [1, 118, lerp(158, 147, clamp((t - BAIXA) / 4))], q), m3([0, 112.5, -45], [0, 110, -40], q), 28);
  } };
};
/** olhos na câmera: desconta para onde o tronco e a cabeça já viraram */
/** costas de gente: o corpo se inclina bem menos do que a marca diz; quem baixa é a cabeça */
const ereto = (m: [number, V3, number?][]) => m.map(([em, v, d]) => [em, [(v[0] > 0.3 ? 0.78 : 0.58) * v[0] - 0.01, v[1], v[2]], d] as [number, V3, number?]);
const encara = (k: { tronco: V3; cabeca: V3 }, alto = 0.04): [number, number] => [clamp(-0.9 * (k.tronco[1] + k.cabeca[1]), -0.4, 0.4), clamp(alto + 0.9 * (k.tronco[0] + k.cabeca[0]), -0.3, 0.32)];
const M_ = (punho: V3, dedos: V3, palma: V3, pose: Pose): Braco => ({ punho, dedos, palma, cotovelo: [Math.sign(punho[0]) * 0.6, -1, -0.15], pose }), GARFO_AR = (punho: V3, dedos: V3, palma: V3) => M_(punho, dedos, palma, P.solta), meiaM = (k: number) => mistoPose(P.aberta, P.solta, k);
const LEQUE: Pose = { polegar: [-16, -4, -2, 6], indicador: [0, 7, 4, 6], medio: [5, 10, 6, 1], anelar: [11, 16, 9, -4], minimo: [12, 20, 11, -11] }, CONCHA: Pose = { polegar: [-6, 6, 6, 3], indicador: [10, 16, 9, 4], medio: [18, 23, 13, 0], anelar: [27, 30, 17, -2], minimo: [30, 34, 19, -6] };
const garrafaNaMesa = (s: ReturnType<typeof criaJantar>, em: V3) => { const g = criaGarrafa(s.tinta); g.position.set(em[0], em[1] + 9 * 0.86, em[2]); g.scale.setScalar(0.86); g.rotation.y = 0.4; s.cena.add(g); return g; };
void SAI; void mistoPose; void sorteio; void BICO; void TACA; void GARRAFA; void ({} as Pessoa);

/** Plano 2: ele para de comer e olha; depois, de perto, o Bentinho enche o copo dele até a boca. */
export const vinho = (le: (n: string) => Malha): Plano => {
  const s = criaJantar(le, { revela: [-130, 95, 120], alvo: [0, 88, 10], lado: 85, mancha: [-8, 90, -150], alcance: 74 }), prato: V3 = [0, TAMPO, -16], cor = s.tinta("#8E1B2C"); posta(s, le, prato);
  const filho = comensal("filho", le, s, prato), cad = new THREE.Mesh(le("cadeira").geo, s.corpo); filho.p.no.position.set(0, 0, -58); cad.position.set(0, -10, -58); cad.castShadow = cad.receiveShadow = true; const mesaPosta = criaTaca(cor); mesaPosta.no.position.set(9, TAMPO, -29); mesaPosta.enche(0.2); const pousada = new THREE.Mesh(le("faca").geo, s.corpo); pousada.position.set(prato[0] + 8.2, TAMPO + 2.0, prato[2] + 3); pousada.rotation.set(-1.5, 0, 0.5); pousada.scale.setScalar(TALHER); pousada.castShadow = pousada.receiveShadow = true; s.cena.add(cad, filho.p.no, mesaPosta.no, pousada);
  const COPO = w("vinho.0") - 0.28, PARA = w("pergunta.27f"), OLHA = w("pergunta.30"), G = garfadas([{ sobe: 33.0, boca: 33.75, desce: 33.9, chega: 34.5 }]), meio = viva(F, [[0, 0], [PARA + 0.35, 0.42, 0.9], [w("pergunta.36"), 0.36, 1.2], [w("pergunta.41"), 0.08, 1.6]]);
  const NA_MESA = M_([19, 98, 47], [-0.5, -0.16, 0.85], [0, -0.98, -0.15], P.solta), corpo = atuacaoHumana({ dura: F, vida: 0.8, maos: 1, fala: tempos.palavras,
    dir: [{ em: 0, v: GARFO_AR([-19, 100, 44], [0.46, 0.1, 0.88], [0.8, -0.5, 0]) }, { em: w("pergunta.37"), dura: 0.6, v: GARFO_AR([-22, 105, 45], [0.24, 0.36, 0.9], [0.84, -0.3, -0.2]) }, { em: w("pergunta.41") + 0.2, dura: 0.6, v: GARFO_AR([-22, 103, 46], [0.2, 0.1, 0.97], [0.84, 0.1, -0.2]) }, { em: w("pergunta.45"), dura: 0.6, v: GARFO_AR([-19, 111, 43], [0.3, 0.56, 0.76], [0.8, 0.0, -0.5]) }, { em: w("pergunta.49"), dura: 0.6, v: GARFO_AR([-20, 106, 46], [0.36, 0.2, 0.9], [0.84, -0.3, -0.1]) }, { em: w("pergunta.52") + 0.4, dura: 0.7, v: GARFO_AR([-20, 105, 45], [0.4, 0.0, 0.9], [0.8, -0.5, 0]) }],
    // a outra mão largou a faca: vem ao peito em "a mãe", abre para o pai em "de mim", sobe em "homem melhor"
    esq: [{ em: 0, v: NA_MESA }, { em: w("pergunta.37") + 0.1, dura: 0.65, v: M_([15, 114, 22], [-0.86, 0.42, 0.0], [-0.06, 0.1, -0.99], meiaM(0.5)), arco: [2, 0, 6] }, { em: w("pergunta.40") + 0.15, dura: 0.6, v: M_([19, 109, 46], [-0.14, 0.24, 0.95], [-0.36, 0.9, -0.24], CONCHA), arco: [0, 1, 2] }, { em: w("pergunta.42"), dura: 0.4, v: M_([17.5, 107, 45], [-0.12, 0.1, 0.99], [-0.3, 0.94, -0.1], LEQUE) }, { em: w("pergunta.45") + 0.05, dura: 0.6, v: M_([19, 117, 40], [-0.1, 0.72, 0.68], [-0.5, 0.5, -0.7], LEQUE), arco: [1, 0, 2] }, { em: w("pergunta.48") + 0.1, dura: 0.45, v: M_([21, 111, 45], [-0.14, 0.24, 0.96], [-0.4, 0.88, -0.2], CONCHA) }, { em: w("pergunta.50") + 0.15, dura: 0.5, v: M_([15, 113, 23], [-0.86, 0.42, 0.0], [-0.06, 0.1, -0.99], meiaM(0.6)), arco: [0, 0, 4] }, { em: w("pergunta.52") + 0.35, dura: 0.65, v: M_([20, 105, 45], [-0.4, 0.0, 0.9], [-0.3, 0.9, -0.2], CONCHA), arco: [1, 1, 3] }],
    tronco: ereto([[0, [0.44, 0, 0]], [OLHA + 0.1, [0.17, 0.02, 0.01], 1.2], [w("pergunta.36"), [0.13, -0.03, -0.01], 1.4], [w("pergunta.42"), [0.18, 0.02, 0.02], 1.3], [w("pergunta.50"), [0.14, -0.01, 0], 1.6]]),
    cabeca: [[0, [0.36, 0.02, 0]], [PARA + 0.25, [0.3, 0, 0], 0.5], [OLHA + 0.25, [-0.02, 0.03, 0.02], 1.0], [w("pergunta.36"), [0.02, -0.03, 0.07], 1.2], [w("pergunta.41"), [-0.04, 0.03, 0.04], 1.0], [w("pergunta.45"), [0.05, 0, -0.03], 1.0], [w("pergunta.52"), [0.0, 0.02, 0.06], 1.3]] });
  const fala = viva(F, [[0, 0], [w("pergunta.37") + 0.25, 1.0, 0.8]]), terno = viva(F, [[0, 0], [w("pergunta.31") + 0.2, 0.3, 0.8], [w("pergunta.41"), 0.5, 0.9], [w("pergunta.50"), 0.34, 1.0]]);
  // o close: taça na mão dele (esquerda da cena) e garrafa na mão do Bentinho, que entra pela direita
  const bento = criaPessoa(FICHAS.bento, le, s), ele = criaPessoa(FICHAS.filho, le, s), LX = 900, taca = criaTaca(cor), garrafa = criaGarrafa(s.tinta), T0: V3 = [LX - 7, TAMPO + 19, 0]; for (const x of [bento, ele]) { x.no.scale.setScalar(E); x.cabeca.visible = false; s.cena.add(x.no); }
  ele.no.position.set(LX - 56, 0, -14); ele.no.rotation.y = 1.25; bento.no.position.set(LX + 57, 6, 8); bento.no.rotation.y = -1.3; segura(ele.maos.d, taca.no, TACA.em, [0, 0, -Math.PI / 2], 0.92); segura(bento.maos.d, garrafa, GARRAFA.em, [0, 0, -Math.PI / 2], 0.86);
  const mesa2 = new THREE.Mesh(new THREE.BoxGeometry(240, 4, 150), s.tinta("#EFE7D6")); mesa2.geometry.setAttribute("tinta", new THREE.BufferAttribute(new Uint8Array(24 * 4), 4, true)); mesa2.position.set(LX, TAMPO - 2, 0); mesa2.receiveShadow = true; const par = new THREE.Mesh(new THREE.PlaneGeometry(700, 500), new THREE.MeshBasicMaterial({ color: new THREE.Color("#12332C").convertLinearToSRGB() })); par.position.set(LX, 200, -170); s.cena.add(mesa2, par);
  // atrás, fora de foco de atenção: o papel de parede no escuro, o prato largado e o pão
  const listras = new THREE.Group(), cl = new THREE.MeshBasicMaterial({ color: new THREE.Color("#163D34").convertLinearToSRGB() }); for (let i = -12; i <= 12; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 500), cl); m.position.set(LX + i * 26 + 6, 200, -169); listras.add(m); } const pr2 = criaPrato(le, s.corpo, s.tinta); pr2.position.set(LX + 13, TAMPO, -30); const f2 = new THREE.Mesh(le("garfo").geo, s.corpo); f2.position.set(LX + 5, TAMPO + 3.1, -24); f2.rotation.set(-1.42, 0, -0.9); f2.castShadow = true; const pao2 = new THREE.Mesh(le("pao").geo, s.corpo); pao2.position.set(LX - 24, TAMPO, 14); pao2.rotation.y = -0.4; pao2.castShadow = true; s.cena.add(listras, pr2, f2, pao2);
  const jato = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 24, true), cor); jato.geometry.setAttribute("tinta", new THREE.BufferAttribute(new Uint8Array(jato.geometry.attributes.position.count * 4), 4, true)); jato.frustumCulled = false; s.cena.add(jato); const base = (jato.geometry.attributes.position as THREE.BufferAttribute).clone();
  const vira = viva(F, [[0, 0], [COPO + 0.55, 1, 0.75], [w("vinho.6f") - 0.05, 0.98, 0.8], [w("vinho.6f") + 0.75, 0.35, 0.7]]), ve = vidaMao(2.4), vb = vidaMao(6.1);
  return { cena: s.cena, camera: s.camera, poe: (t, u) => {
    const perto = t >= COPO; for (const x of [filho.p.no, cad, mesaPosta.no, pousada]) x.visible = !perto; for (const x of [bento.no, ele.no, mesa2, par, jato, listras, pr2, f2, pao2]) x.visible = perto;
    if (!perto) {
      const k0 = corpo(t), ergue = MACIO(clamp((t - PARA - 0.1) / 0.8)); s.luz.revela.position.set(-130, 183, 130); s.luz.revela.target.position.set(0, 88, 10);
      filho.poe(t, { ...k0, olhar: [encara(k0)[0] * ergue, lerp(-0.35, encara(k0)[1], ergue)], pisca: Math.max(0.25 * (1 - ergue), ...[36.1, 38.2, 40.3].map((x) => 1 - Math.abs(t - x) / 0.1), 0.12), aberto: 0.34, riso: terno(t), conta: fala(t), dir: k0.dir, esq: k0.esq, vai: Math.max(G.vai(t), meio(t) * (1 - 0.8 * clamp(fala(t)))), cheio: t > PARA - 0.5, mexe: 0.9 * (1 - clamp((t - PARA + 0.2) / 0.3)) });
      const z = MACIO(clamp((t - PARA) / 7.5)), q = MACIO(clamp((t - PARA + 0.1) / 1.3)); s.mancha(lerp(88, 86, z), lerp(66, 56, z)); poeCam(s.camera, m3([5, 118, 140], [lerp(3, 0, z), lerp(118, 118, z), lerp(174, 160, z)], q), m3([0, 109.5, -40], [0, lerp(116, 116.5, z), -45], q), 28); return;
    }
    // a garrafa chega de cima, tomba e o vinho cai até a taça transbordar de cheia
    const k = clamp(vira(t), -0.05, 1.05), cheio = clamp((t - COPO - 0.35) / 1.35), nivel = 0.16 + 0.8 * MACIO(cheio), dv = ve.deriva(t, 0.35), db = vb.deriva(t, 0.3); taca.enche(nivel, 0, 0.12 * Math.sin(t * 23) * clamp(vira(t)) * (cheio < 1 ? 1 : 0.2));
    s.luz.revela.position.set(LX - 90, 190, 120); s.luz.revela.target.position.set(LX, 88, 0);
    const pt: V3 = [T0[0] + dv[0], T0[1] + dv[1] - 0.5 * k, T0[2] + dv[2]], de: V3 = [0.78, 0.02, 0.62], pe: V3 = [0.62, 0, -0.78], solta2 = 0.5 + 0.5 * Math.sin(t * 2.1 + 0.8); ele.braco("d", noMundo(ele, { punho: punhoPara(pt, de, pe, TACA_PEGA, "d", MAO), dedos: de, palma: pe, cotovelo: [-0.6, -1, 0.1], pose: ve.dedos({ ...TACA.pose, minimo: [TACA.pose.minimo[0] - 12 * solta2, TACA.pose.minimo[1] - 12 * solta2, TACA.pose.minimo[2], -5 * solta2] }, t, 0.35) }));
    s.cena.updateMatrixWorld(true); const boca = taca.no.localToWorld(new THREE.Vector3(0, 14.2, 0)), sup = taca.no.localToWorld(new THREE.Vector3(0.6, 5.95 + 7.6 * nivel, 0.4));
    // o gargalo fica acima da boca da taça; o eixo da garrafa tomba da vertical até apontar para baixo
    const a = lerp(0.55, 1.98, k), eixo: V3 = [-Math.sin(a), Math.cos(a), 0.0], bico: V3 = [boca.x + lerp(6, 1.6, k) + db[0], boca.y + lerp(15, 4.4, k) + db[1], boca.z + db[2]], preso: V3 = [GARRAFA.em[0] + BICO * 0.86, GARRAFA.em[1], GARRAFA.em[2]];
    // polegar para o gargalo: na mão direita, +x é o lado do polegar, então x da mão = eixo da garrafa
    const pb: V3 = [0, 0, 0], X = new THREE.Vector3(...eixo), Z = new THREE.Vector3(0.1, -0.35, -1).addScaledVector(X, -new THREE.Vector3(0.1, -0.35, -1).dot(X)).normalize(), Y = new THREE.Vector3().crossVectors(Z, X); void pb;
    const dd = Y.toArray() as V3, dp = Z.toArray() as V3; bento.braco("d", noMundo(bento, { punho: punhoPara(bico, dd, dp, preso, "d", E * FICHAS.bento.escalaMao), dedos: dd, palma: dp, cotovelo: [0.6, -0.8, 0.1], pose: vb.dedos(GARRAFA.pose, t, 0.25) }));
    s.cena.updateMatrixWorld(true); const b0 = garrafa.localToWorld(new THREE.Vector3(0, BICO - 0.4, 0)), corre = clamp((k - 0.72) / 0.16) , p = jato.geometry.attributes.position as THREE.BufferAttribute; jato.visible = corre > 0.02;
    for (let i = 0; i < p.count; i++) { const v = 0.5 - base.getY(i), r = (0.62 - 0.26 * v + 0.05 * Math.sin(v * 9 - t * 40)) * corre, y = lerp(b0.y - 0.7, sup.y, v), x = lerp(b0.x, sup.x, Math.sqrt(v)); p.setXYZ(i, x + base.getX(i) * r, y, lerp(b0.z, sup.z, v) + base.getZ(i) * r); } p.needsUpdate = true; jato.geometry.computeVertexNormals();
    const z = MACIO(clamp((t - COPO) / 2.6)); poeCam(s.camera, [LX + lerp(-5, -1.5, z), lerp(107, 105, z), lerp(152, 136, z)], [LX + 1, lerp(101, 99.5, z), 0], 26); void u;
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

/** Como gente segura papel: o polegar por cima e o lado do indicador por baixo, os outros dedos recolhidos. Medido nas juntas da mão (preso: onde o papel passa; normal: do indicador para o polegar; vai: para onde o papel sai). */
const FOLHA = { preso: [4.66, 9.7, 5.18] as V3, normal: [0.99, -0.13, 0] as V3, vai: [0.12, 0.92, 0.39] as V3, pose: { polegar: [16.7, 4.4, 4.5, 13], indicador: [62.6, 68.9, 24.7, -1], medio: [67, 74, 32, 0], anelar: [71, 76, 34, 0], minimo: [73, 76, 34, 0] } as Pose };
/** direção dos dedos e da palma para que o papel fique com a face virada para "cima" e saia da mão na direção "vai" */
const pegaFolha = (cima: V3, vai: V3, lado: "d" | "e"): { dedos: V3; palma: V3 } => {
  const base = (n: V3, d: V3, s: number) => { const a = new THREE.Vector3(...n).normalize(), b = new THREE.Vector3(...d); b.addScaledVector(a, -b.dot(a)).normalize(); return [a, b, new THREE.Vector3().crossVectors(a, b).multiplyScalar(s)]; }, m = base(FOLHA.normal, FOLHA.vai, 1), q = base(cima, vai, lado === "d" ? 1 : -1);
  const leva = (v: THREE.Vector3): V3 => { const r = new THREE.Vector3(); m.forEach((e, i) => r.addScaledVector(q[i], v.dot(e))); return r.toArray() as V3; }; return { dedos: leva(new THREE.Vector3(0, 1, 0)), palma: leva(new THREE.Vector3(0, 0, 1)) };
};

/** Plano 3: o dinheiro contado na mesa. A esquerda dele segura o maço, a direita tira uma nota de cada vez pela ponta e deita no monte.
 *  Em "tomara" a mão para com a nota no ar; em "lepra", a nota desce; a mão do filho pousa no monte. */
export const dinheiro = (le: (n: string) => Malha): Plano => {
  const s = criaJantar(le, { revela: [-70, 125, 62], alvo: [0, TAMPO, 0], lado: 60, toalha: false, mancha: [-1, TAMPO, 2], alcance: 38 }), t = papel(cedula()), L = 17, A = 8.5, bento = criaPessoa(FICHAS.bento, le, s), ele = criaPessoa(FICHAS.filho, le, s); for (const x of [bento, ele]) { x.no.scale.setScalar(E); x.cabeca.visible = false; s.cena.add(x.no); }
  bento.no.position.set(2, -4, 52); bento.no.rotation.y = Math.PI; ele.no.position.set(-62, -4, -14); ele.no.rotation.y = Math.PI / 2;
  const nota = () => { const g = new THREE.PlaneGeometry(L, A, 28, 6); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, t); m.castShadow = m.receiveShadow = true; s.cena.add(m); return m; }, r = sorteio(11), dobra = (m: THREE.Mesh, f: (x: number, z: number) => number) => { const p = m.geometry.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i))); p.needsUpdate = true; m.geometry.computeVertexNormals(); };
  const eixo = (a: number): V3 => [Math.cos(a), 0, -Math.sin(a)], MONTE: V3 = [-3.5, TAMPO, -10], MACO: V3 = [-2.6, TAMPO + 11, 10], GIRO = 0.42, SOBRA = 3.4, PONTA = L / 2 - 1.5, ALTO = 7.6;
  // as que já estão no monte, e o maço na mão esquerda
  for (let i = 0; i < 7; i++) { const m = nota(); m.position.set(MONTE[0] + 1.6 * (r() - 0.5), MONTE[1] + 0.08 + 0.12 * i, MONTE[2] + 1.4 * (r() - 0.5)); m.rotation.y = 0.12 + 0.22 * (r() - 0.5); const q = r() * 0.5; dobra(m, (x) => 0.02 * q * x * x * 0.4); }
  const maco = Array.from({ length: 8 }, (_, i) => { const m = nota(), a = 0.035 * (r() - 0.5); dobra(m, (x) => -0.004 * Math.max(0, x + 6) ** 2); return { m, y: -0.95 + 0.11 * i, a, d: 0.5 * (r() - 0.5) }; });
  const CHEGA = [w("viagem.11") + 0.25, w("lepra.5f") - 0.2, w("lepra.13") + 0.1], SAIDA = [CHEGA[0] - 0.75, CHEGA[1] - 0.95, w("lepra.8") - 0.05], PARADA = 2, voa = CHEGA.map(() => nota()), v = CHEGA.map((c, i) => (i === PARADA ? viva(F, [[0, 0], [w("lepra.9") + 0.05, 0.5, 0.7], [c, 1, 0.34]]) : viva(F, [[0, 0], [c, 1, c - SAIDA[i]]]))), chegaFilho = viva(F, [[0, 0], [w("lepra.15") - 0.02, 1, 0.95]]), vd = vidaMao(3.1), ve = vidaMao(0.8), vf = vidaMao(4.7);
  for (const c of bento.no.children) if ((c as THREE.SkinnedMesh).isSkinnedMesh) c.visible = false; // a câmera está no lugar da cabeça dele: só braços em quadro
  const solta: Pose = { polegar: [2, 4, 6, 8], indicador: [38, 40, 18, 0], medio: [46, 48, 22, 0], anelar: [52, 52, 24, 0], minimo: [56, 54, 24, 0] };
  return { cena: s.cena, camera: s.camera, poe: (x, u) => {
    // de que nota a mão cuida agora, e em que ponto do caminho está (0 no maço, 1 no monte)
    let i = 0; while (i < CHEGA.length - 1 && x > CHEGA[i] + 0.1) i++; const ks = v.map((q) => clamp(q(x), -0.02, 1.02)), dm = ve.deriva(x, 0.3), M: V3 = [MACO[0] + dm[0], MACO[1] + dm[1], MACO[2] + dm[2]], ex = eixo(GIRO);
    // a ponta de cada nota (onde a mão pega), o giro, quanto ela pende da mão
    const giro = (n: number, k: number) => lerp(GIRO, 0.12 + 0.07 * Math.sin(n * 3), MACIO(clamp(k))), chao = (n: number): V3 => [MONTE[0] + 0.7 * Math.sin(n * 2.1), MONTE[1] + 0.95 + 0.12 * n, MONTE[2] + 0.5 * Math.cos(n * 1.7)], desl = (n: number) => { const de = n ? CHEGA[n - 1] + 0.1 : 0, a = n ? MACIO(clamp((x - de) / Math.max(0.25, SAIDA[n] - de - 0.12))) : 1; return SOBRA * a; };
    const ponto = (n: number, k: number): V3 => { const a = eixo(giro(n, 1)), c = chao(n), z0 = PONTA + SOBRA, d: V3 = [M[0] + ex[0] * z0, M[1] + 0.05, M[2] + ex[2] * z0], f: V3 = [c[0] + a[0] * PONTA, MONTE[1] + ALTO, c[2] + a[2] * PONTA], q = m3(d, f, k); return [q[0] + 2.2 * Math.sin(Math.PI * clamp(k)), q[1] + 6 * Math.sin(Math.PI * clamp(k)), q[2]]; }, incl = (k: number) => lerp(0.02, 0.33, clamp(k) ** 1.5), pende = (k: number) => 0.0035 + 0.0085 * Math.sin(Math.PI * clamp(k * 0.8 + 0.1));
    const fim = i ? CHEGA[i - 1] + 0.1 : 0, volta = i ? MACIO(clamp((x - fim) / Math.max(0.2, SAIDA[i] - fim + 0.02))) : 1, tremor = x > w("lepra.9") && x < CHEGA[2] - 0.5 ? 0.1 * Math.sin(x * 33) : 0, dv = vd.deriva(x, 0.3), k = ks[i], larga = i === 2 ? clamp((x - CHEGA[2] - 0.02) / 0.12) : 0;
    let alvo = ponto(i, k), kk = clamp(k), abre = larga; if (k < 0.02 && i) { const o = ponto(i - 1, 1); alvo = m3(o, ponto(i, 0), volta); alvo[0] += 3.5 * Math.sin(Math.PI * volta); alvo[1] += 1.5 * Math.sin(Math.PI * volta); kk = 1 - volta; abre = clamp(1.6 * Math.sin(Math.PI * clamp(0.12 + 0.88 * volta))); } if (i === 2 && x > CHEGA[2] + 0.1) { const f = MACIO(clamp((x - CHEGA[2] - 0.1) / 0.6)); alvo = m3(alvo, [alvo[0] + 6, MONTE[1] + 4.5, alvo[2] + 11], f); }
    bento.poeCorpo({ tronco: [0.2 + 0.012 * Math.sin(x * 1.4), 0, 0] }); ele.poeCorpo({ tronco: [0.18 + 0.08 * chegaFilho(x), 0, 0] });
    // a direita: o papel sai da mão para a esquerda; quando deita a nota no monte, a mão se inclina junto
    const P0: V3 = [alvo[0] + dv[0] * 0.5, alvo[1] + dv[1] * 0.5 + tremor, alvo[2] + dv[2] * 0.5], g0 = giro(i, kk), a0 = eixo(g0), sl = Math.atan(incl(kk)), cima: V3 = [-a0[0] * Math.sin(sl), Math.cos(sl), -a0[2] * Math.sin(sl)], rumo = eixo(g0 - lerp(0.72, 0.5, kk)), pd = pegaFolha(cima, [-rumo[0], -rumo[1], -rumo[2]], "d"), sai = i === 2 ? MACIO(clamp((x - CHEGA[2] - 0.08) / 0.55)) : 0; pd.dedos = m3(pd.dedos, [-0.72, -0.2, -0.66], sai); pd.palma = m3(pd.palma, [-0.25, -0.95, 0.1], sai); // solta a última nota e a mão vira para baixo, para descansar na mesa
    bento.braco("d", noMundo(bento, { punho: punhoPara(P0, pd.dedos, pd.palma, FOLHA.preso, "d", E * FICHAS.bento.escalaMao), dedos: pd.dedos, palma: pd.palma, cotovelo: [0.8, -0.7, 0.4], pose: vd.dedos(mistoPose(mistoPose(FOLHA.pose, solta, abre), P.solta, sai), x, 0.12) }));
    // a esquerda: o maço na mesma pega, e o polegar empurra a próxima nota para fora
    const pe = pegaFolha([-0.04, 1, 0.1], eixo(GIRO + 0.5), "e"), empurra = desl(i) / SOBRA; bento.braco("e", noMundo(bento, { punho: punhoPara([M[0] - ex[0] * (PONTA - 0.6), M[1] - 0.35, M[2] - ex[2] * (PONTA - 0.6)], pe.dedos, pe.palma, FOLHA.preso, "e", E * FICHAS.bento.escalaMao), dedos: pe.dedos, palma: pe.palma, cotovelo: [-0.8, -0.7, 0.4], pose: { ...ve.dedos(FOLHA.pose, x, 0.1), polegar: [13.5 + 1.5 * Math.sin(Math.PI * empurra), 4.4 - 6 * Math.sin(Math.PI * empurra), 4.5, 13] } }));
    maco.forEach((q) => { q.m.position.set(M[0] + ex[0] * q.d, M[1] + q.y, M[2] + ex[2] * q.d); q.m.rotation.y = GIRO + q.a; });
    voa.forEach((m, n) => {
      if (n > i || (n === i && ks[n] < 0.02)) { // ainda no maço: a próxima escorrega para fora
        const d = n > i ? 0 : desl(n); m.visible = n <= i + 1; m.position.set(M[0] + ex[0] * d, M[1] + 0.02 - (n > i ? 0.1 : 0), M[2] + ex[2] * d); m.rotation.y = GIRO; dobra(m, (a) => -0.004 * Math.max(0, a + 6 + d * 0.5) ** 2 + 0.05); return;
      }
      m.visible = true; const q = clamp(ks[n]), cai = clamp((x - CHEGA[n] - 0.04) / (n === PARADA ? 0.17 : 0.26)) ** 1.7, h = n === i && x <= CHEGA[n] + 0.1 ? P0 : ponto(n, 1), g = giro(n, q), a = eixo(g), c = chao(n), tg = incl(q), pn = pende(q);
      m.rotation.y = g; m.position.set(lerp(h[0] - a[0] * PONTA, c[0], MACIO(cai)), lerp(h[1], c[1], cai), lerp(h[2] - a[2] * PONTA, c[2], MACIO(cai)));
      dobra(m, (b1, b2) => { const d = PONTA - b1, solto = Math.max(0, d); const piso = lerp(M[1] + 0.3, c[1] + 0.05, MACIO(clamp((q - 0.6) / 0.3))); return (1 - cai) * Math.max(piso - h[1], -tg * d - pn * solto * solto + 0.012 * solto * Math.sin(solto * 0.45 - x * 7) * Math.sin(Math.PI * q)) + 0.002 * b2; });
    });
    // a mão do filho, por cima da mesa, pousa no monte
    const f = chegaFilho(x), df = vf.deriva(x, 0.3), fd: V3 = [0.94, -0.12 - 0.15 * (1 - f), 0.24], fp: V3 = [-0.12, -0.98, 0.05]; ele.braco("d", noMundo(ele, { punho: [MONTE[0] - 14 - 26 * (1 - f) + df[0], MONTE[1] + 4.3 + 11 * (1 - f) + 0.3 * df[1], MONTE[2] - 1 + df[2]], dedos: fd, palma: fp, cotovelo: [-0.3, -0.5, 0.9], pose: vf.dedos(mistoPose(P.aberta, P.solta, 0.35 + 0.4 * f), x, 0.5) }));
    const z = MACIO(clamp(u / 6.6)); poeCam(s.camera, [lerp(2, 0.5, z), lerp(160, 150, z), lerp(72, 66, z)], [lerp(0.5, -0.5, z), TAMPO + 4, lerp(-6, -5.5, z)], 27);
  } };
};
