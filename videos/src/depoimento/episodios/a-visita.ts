import { clamp } from "../../anuncios/krakatit/base";
import type { Atuacao, Episodio } from "../filme";
import { numero, trilhaBraco, vetor } from "../estudio";
import type { Braco, V3 } from "../gente3d";
import { fogo, fresta, porta } from "./a-visita-planos";
import { POSES as P, mistoPose } from "../mao3d";

// "A visita": o que só este episódio tem. A atuação da criatura na cadeira e os três planos da história.
const b = (punho: V3, dedos: V3, palma: V3, cotovelo: V3, pose: Braco["pose"]): Braco => ({ punho, dedos, palma, cotovelo, pose });
// mãos no colo, pendidas entre os joelhos
const colD = b([-10, 71, 55], [0.42, -0.72, 0.52], [0.7, -0.05, -0.7], [-0.7, -1, -0.3], P.solta), colE = b([11, 70, 57], [-0.36, -0.78, 0.48], [-0.72, -0.05, -0.68], [0.7, -1, -0.3], P.solta);
const aperta = mistoPose(P.solta, P.agarra, 0.55);
const dir = trilhaBraco([
  { em: 0, v: b([-46, 108, 34], [0.28, 0.95, 0.1], [0.72, -0.1, -0.68], [-0.8, -1, 0], P.pinca) },
  { em: 0.5, dura: 0.5, v: b([-45, 109, 35], [0.3, 0.94, 0.1], [0.72, -0.1, -0.68], [-0.8, -1, 0], P.pinca) },
  { em: 1.55, dura: 1.0, arco: [0, 0, 7], v: b([-13.5, 91, 38], [0.36, 0.86, -0.32], [0.5, 0.1, -0.86], [-1, -0.6, 0], P.pinca) },
  { em: 2.35, dura: 0.55, v: b([-14.5, 88, 42], [0.36, 0.84, -0.2], [0.5, 0.1, -0.86], [-1, -0.6, 0], P.aberta) },
  { em: 3.7, dura: 1.15, v: colD, arco: [-3, 4, 8] },
  // "foi mandando entrar": a mão se abre
  { em: 17.0, dura: 0.7, v: b([-17, 80, 55], [0.1, -0.05, 1], [0.35, 0.95, -0.1], [-0.8, -1, -0.3], P.aberta), arco: [-2, 3, 2] }, { em: 18.4, dura: 0.9, v: colD },
  // "a minha cara": sobe até perto do rosto e desiste
  { em: 36.25, dura: 0.9, v: b([-15, 99, 45], [0.42, 0.88, -0.2], [0.35, 0.1, -0.93], [-1, -0.7, 0.2], mistoPose(P.aberta, P.solta, 0.5)), arco: [-2, 0, 6] }, { em: 38.0, dura: 1.2, v: colD, arco: [-1, 0, 5] },
  { em: 46.6, dura: 0.8, v: b([-9, 71, 56], [0.6, -0.62, 0.5], [0.55, -0.3, -0.78], [-0.7, -1, -0.3], aperta) },
  { em: 63.5, dura: 0.3, v: colD },
  // "nome, ninguém nunca me deu": as mãos se abrem vazias
  { em: 65.85, dura: 0.75, v: b([-15, 76, 57], [0.3, 0.02, 0.95], [0.3, 0.95, -0.1], [-0.8, -1, -0.3], mistoPose(P.aberta, P.solta, 0.35)), arco: [-2, 3, 1] }, { em: 68.3, dura: 1.2, v: colD },
  { em: 70.75, dura: 0.3, v: b([-10, 72.5, 54], [0.42, -0.66, 0.56], [0.7, -0.05, -0.7], [-0.7, -1, -0.3], aperta) }, { em: 73.4, dura: 1.6, v: colD },
]);
const esq = trilhaBraco([
  { em: 0, v: colE }, { em: 20.95, dura: 0.7, v: b([17, 77, 56], [-0.15, 0, 1], [-0.3, 0.95, -0.1], [0.8, -1, -0.3], P.aberta), arco: [2, 3, 2] }, { em: 22.6, dura: 0.9, v: colE },
  // "uns amigos, gente muito boa": a palma aparece, como quem mostra que não é nada
  { em: 32.75, dura: 0.75, v: b([20, 87, 55], [0.2, 0.25, 0.95], [-0.35, 0.9, -0.2], [0.8, -1, -0.3], P.aberta), arco: [2, 3, 3] }, { em: 34.0, dura: 0.5, v: b([21, 85.5, 56], [0.24, 0.15, 0.96], [-0.35, 0.92, -0.1], [0.8, -1, -0.3], mistoPose(P.aberta, P.solta, 0.35)) }, { em: 35.6, dura: 1.1, v: colE, arco: [1, 2, 4] },
  // "aqui perto, eu falei": a esquerda dele cruza e aponta para o lado
  { em: 40.55, dura: 0.6, v: b([9, 84, 60], [-0.93, 0.16, 0.3], [-0.1, -0.86, -0.4], [0.8, -1, -0.3], P.aponta), arco: [1, 4, 3] }, { em: 41.9, dura: 0.6, v: b([9.5, 83, 60], [-0.9, 0.1, 0.36], [-0.1, -0.86, -0.4], [0.8, -1, -0.3], P.aponta) }, { em: 43.1, dura: 0.95, v: colE, arco: [1, 3, 3] },
  { em: 46.6, dura: 0.8, v: b([9, 73.5, 59], [-0.66, -0.55, 0.42], [-0.4, -0.72, -0.55], [0.7, -1, -0.3], aperta) }, { em: 63.5, dura: 0.3, v: colE },
  { em: 65.95, dura: 0.75, v: b([16, 75, 58], [-0.3, 0.02, 0.95], [-0.3, 0.95, -0.1], [0.8, -1, -0.3], mistoPose(P.aberta, P.solta, 0.35)), arco: [2, 3, 1] }, { em: 68.45, dura: 1.2, v: colE },
  { em: 70.8, dura: 0.3, v: b([11, 71.5, 56], [-0.36, -0.7, 0.52], [-0.72, -0.05, -0.68], [0.7, -1, -0.3], aperta) }, { em: 73.6, dura: 1.6, v: colE },
]);
const tronco = vetor([[0, [0.2, 0, 0]], [1.6, [0.22, 0.02, 0.01], 1.2], [4.2, [0.26, 0, 0], 1.6], [13.9, [0.3, 0.02, 0], 0.8], [15.6, [0.2, 0, 0], 1.2], [18.6, [0.25, -0.02, 0], 1.6], [21.4, [0.22, 0.02, 0], 1], [31, [0.24, 0, 0.01], 2], [36.4, [0.21, 0.02, 0.01], 1], [38.4, [0.27, 0, 0], 1.4], [40.6, [0.22, -0.05, 0.02], 0.7], [43, [0.25, 0, 0], 1.2], [47, [0.29, 0.02, 0], 1.6], [64.5, [0.25, 0, 0], 1], [66, [0.2, 0, 0], 0.8], [68.6, [0.29, 0, 0], 1.4], [70.75, [0.2, -0.05, 0], 0.32], [74.7, [0.21, 0, 0], 1.8], [77.2, [0.18, 0, 0], 1.6]]);
const cabeca = vetor([[0, [0.16, 0.1, 0.02]], [1.4, [0.24, 0.14, 0.04], 1], [2.9, [0.02, 0, 0], 0.9], [4.4, [0.1, -0.06, -0.03], 1.2], [13.55, [0.2, 0.04, 0.03], 0.5], [15.0, [0.02, 0.04, 0], 0.8], [16.9, [-0.04, 0.08, 0.06], 0.8], [18.5, [0.08, 0, 0.02], 0.8], [20.9, [0.02, -0.1, -0.05], 0.8], [22, [0.1, 0, 0], 0.7],
  [30.2, [0.04, -0.05, 0.02], 0.8], [32.9, [0.0, 0.06, 0.05], 0.8], [34.2, [0.06, 0.02, 0.03], 0.7], [36.2, [0.16, 0.08, 0.07], 0.8], [38.2, [0.05, 0, 0.0], 0.9], [40.45, [0.02, -0.32, -0.02], 0.5], [41.8, [0.05, -0.04, 0], 0.6], [44, [0.03, 0.05, 0.05], 0.9], [46.3, [0.16, 0, 0.02], 0.8], [48.9, [0.24, 0.02, 0.05], 1.2],
  [64.3, [0.1, 0, 0], 0.7], [65.6, [0.0, 0, 0.05], 0.6], [67, [0.18, 0.02, 0.05], 0.9], [69, [0.24, 0.02, 0.02], 1], [70.72, [-0.04, -0.42, 0.0], 0.34], [72.6, [0.0, -0.36, 0.0], 1.4], [74.75, [0.02, -0.1, 0.02], 1.0], [76.95, [-0.04, 0, 0.03], 0.9], [78.4, [-0.05, 0, 0.07], 1]]);
const olho = numero([[0, 0], [70.7, -0.5, 0.2], [74.6, -0.34, 0.6], [75.5, 0.05, 0.12], [76.9, 0, 0.1]]), altura = numero([[0, -0.1], [74.6, 0, 0.5], [75.5, -0.22, 0.12], [76.9, 0.02, 0.14]]);
const pisca = (t: number) => Math.max(0, ...[73.4, 75.45, 76.85, 78.3].map((x) => 1 - Math.abs(t - x) / 0.1), 0) ** 0.7;

const atua = (t: number): Atuacao => {
  const r = Math.sin(t * 1.35), T = tronco(t), H = cabeca(t); // respiração curta: o peito mexe, a mão apoiada no joelho não
  return { tronco: [T[0] + 0.009 * r, T[1], T[2]], cabeca: [H[0] - 0.006 * r, H[1], H[2]], olhar: [olho(t), altura(t)], pisca: clamp(pisca(t)), aberto: 0.36, dir: dir(t), esq: esq(t), mic: t < 1.62 ? "mao" : "roupa" };
};
export const aVisita: Episodio = { atua, planos: { fresta, fogo, porta }, pecas: ["velho-colete", "velho-camisa", "velho-calcas", "velho-cabeca", "velho-cabelo", "velho-olho", "velho-palpebra", "velho-mao", "violao"], agitado: [[52.7, 53.45], [31.9, 32.8], [0.2, 1.5], [2, 3.7], [16.4, 17.2], [35.4, 38], [39.9, 40.8], [42.1, 43.2], [65, 66.2], [70.4, 70.95]] };
