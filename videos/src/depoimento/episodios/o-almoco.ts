import { clamp } from "../../anuncios/krakatit/base";
import { numero } from "../estudio";
import type { Atuacao, Episodio } from "../filme";
import type { Braco, V3 } from "../gente3d";
import { POSES as P, mistoPose } from "../mao3d";
import { type MarcaBraco, atuacaoHumana, viva } from "../movimento";
import { instante } from "../tempo";
import { dinheiro, mesa, vinho } from "./o-almoco-planos";
import tempos from "../tempos/o-almoco.json";

// "O almoço": Bentinho, sessenta e tantos anos, senta ereto e fala baixo. O gesto dele é girar a aliança; em repouso, a mão volta para ela.
// Todo tempo vem da palavra ("lepra.9" = começo da 10ª palavra da batida "lepra"), então regravar a voz não desmonta a cena.
const w = (x: string) => instante(tempos, x), b = (punho: V3, dedos: V3, palma: V3, cotovelo: V3, pose: Braco["pose"]): Braco => ({ punho, dedos, palma, cotovelo: [0.5 * cotovelo[0], cotovelo[1], cotovelo[2] - 0.25], pose }); // cotovelo junto do corpo, como quem está sentado à vontade
const meia = (k: number) => mistoPose(P.aberta, P.solta, k), aperta = (k: number) => mistoPose(P.solta, P.agarra, k);
/** a esquerda deitada na coxa, virada para o meio; a direita vem por cima e pega a aliança */
const colo = b([11, 75, 46], [-0.72, -0.2, 0.66], [0, -0.96, -0.3], [0.8, -1, -0.3], P.solta), coloAlto = b([10.5, 77, 47], [-0.8, -0.06, 0.6], [0.04, -0.98, -0.2], [0.8, -1, -0.3], meia(0.7));
/** só a ponta do polegar e do indicador; os outros dedos recolhidos, para a aliança aparecer */
const fina: Braco["pose"] = { polegar: [6, 12, 14, 0], indicador: [40, 26, 12, 0], medio: [62, 60, 34, 0], anelar: [70, 68, 38, 0], minimo: [72, 70, 38, 0] };
const gira = b([-9, 84, 47], [0.86, -0.42, -0.1], [0.05, -0.5, -0.87], [-0.8, -1, -0.2], fina), giraB = b([-9, 85, 47], [0.88, -0.34, -0.02], [-0.08, -0.6, -0.8], [-0.8, -1, -0.2], fina);
const coxaD = b([-17, 78, 46], [0.24, -0.28, 0.93], [0.16, -0.96, -0.2], [-0.8, -1, -0.3], P.solta), coxaE = b([17.5, 78, 46], [-0.26, -0.28, 0.93], [-0.16, -0.96, -0.2], [0.8, -1, -0.3], P.solta);

const OLHOS = w("olhos.5"), SOLTA = w("olhos.13");
const dir: MarcaBraco[] = [
  { em: 0, v: b([-44, 107, 34], [0.28, 0.95, 0.1], [0.72, -0.1, -0.68], [-0.8, -1, 0], P.pinca) },
  { em: 1.45, dura: 1.15, arco: [0, 0, 7], v: b([-13, 91, 37], [0.36, 0.86, -0.32], [0.5, 0.1, -0.86], [-1, -0.6, 0], P.pinca) },
  { em: 2.35, dura: 0.6, v: b([-14, 88, 41], [0.36, 0.84, -0.2], [0.5, 0.1, -0.86], [-1, -0.6, 0], P.aberta) },
  { em: 3.8, dura: 1.35, v: coxaD, arco: [-3, 3, 7] },
  // "já homem feito": a mão mede a altura dele no ar
  { em: w("volta.13"), dura: 1.0, v: b([-28, 116, 42], [0.12, 0.06, 0.99], [0.05, -1, 0.05], [-1, -0.8, -0.2], P.aberta), arco: [-4, 0, 5] }, { em: w("volta.14f"), dura: 0.6, v: b([-29.5, 119.5, 41], [0.16, 0.0, 0.98], [0.08, -1, 0], [-1, -0.8, -0.2], meia(0.4)) },
  // "chamando de papai": a mão vem ao peito
  { em: w("volta.19"), dura: 1.0, v: b([-15, 104, 33], [0.86, 0.42, -0.1], [0.12, 0.06, -0.99], [-1, -0.8, 0.1], meia(0.55)), arco: [0, 0, 7] },
  { em: w("volta.49"), dura: 1.0, v: gira }, { em: w("volta.53"), dura: 0.7, v: giraB },
  // "eu fechei os olhos": o polegar e o indicador vão às pálpebras
  { em: OLHOS + 0.42, dura: 1.0, v: b([-13, 137, 36], [0.4, 0.9, -0.18], [0.42, 0.0, -0.9], [-0.55, -1, 0.1], mistoPose(P.pinca, P.solta, 0.45)), arco: [-2, 0, 9] }, { em: SOLTA - 0.35, dura: 0.8, v: b([-12, 136, 36], [0.44, 0.88, -0.18], [0.4, -0.02, -0.91], [-0.55, -1, 0.1], P.pinca) },
  { em: w("olhos.14f"), dura: 0.9, v: b([-19, 118, 46], [0.44, 0.78, 0.44], [0.4, 0.3, -0.86], [-1, -0.8, 0.1], meia(0.7)), arco: [-1, 0, 3] }, { em: w("olhos.18"), dura: 0.75, v: b([-23, 113, 49], [0.3, 0.6, 0.72], [0.4, 0.68, -0.6], [-1, -0.8, 0], meia(0.35)) },
  { em: w("pergunta.3"), dura: 1.3, v: gira, arco: [-1, 2, 4] }, { em: w("pergunta.5f"), dura: 0.7, v: giraB }, { em: w("pergunta.9"), dura: 0.8, v: gira },
  // "que eu deixei ele e a mãe na Suíça": as mãos se abrem, vazias, e voltam
  { em: w("pergunta.13f"), dura: 0.85, v: b([-19, 83, 52], [0.1, 0.02, 1], [0.3, 0.95, -0.1], [-0.8, -1, -0.3], meia(0.2)), arco: [-1, 4, 2] }, { em: w("pergunta.19"), dura: 0.85, v: b([-22.5, 80.5, 53], [-0.04, -0.06, 1], [0.34, 0.94, -0.05], [-0.8, -1, -0.3], meia(0.55)), arco: [0, 1, 0] }, { em: w("pergunta.24"), dura: 1.1, v: b([-12, 76, 52], [0.6, -0.5, 0.6], [0.45, -0.5, -0.74], [-0.8, -1, -0.3], aperta(0.45)), arco: [0, 2, 1] },
  { em: 40, dura: 1, v: coxaD },
  // "quis ir pro Egito": um aceno para longe
  { em: w("viagem.5f"), dura: 0.95, v: b([-26, 101, 47], [-0.42, 0.36, 0.83], [0.5, 0.7, -0.5], [-1, -0.8, -0.1], P.aberta), arco: [-1, 1, 4] }, { em: w("viagem.8"), dura: 0.75, v: b([-30, 97, 47], [-0.56, 0.16, 0.8], [0.42, 0.84, -0.3], [-1, -0.8, -0.1], meia(0.5)), arco: [0, 1.5, 0] },
  { em: 52, dura: 1, v: gira }, { em: w("fim.4"), dura: 1.0, v: giraB }, { em: w("fim.6f"), dura: 0.9, v: gira },
  { em: w("assina.0") + 0.35, dura: 1.15, v: coxaD, arco: [-1, 3, 2] }, { em: w("assina.9"), dura: 1.1, v: b([-16, 78.5, 47], [0.3, -0.26, 0.92], [0.14, -0.97, -0.16], [-0.8, -1, -0.3], meia(0.5)) },
];
const esq: MarcaBraco[] = [
  { em: 0, v: colo }, { em: 2.0, dura: 1.3, v: coloAlto }, { em: 4.6, dura: 1.4, v: colo },
  { em: w("volta.11"), dura: 1.0, v: b([13, 77, 48], [-0.6, -0.12, 0.78], [-0.05, -0.98, -0.18], [0.8, -1, -0.3], meia(0.6)) }, { em: w("volta.19") + 0.2, dura: 1.2, v: colo },
  { em: w("volta.50") - 0.3, dura: 1.0, v: coloAlto }, { em: w("olhos.4"), dura: 1.2, v: colo },
  { em: w("olhos.15"), dura: 1.1, v: coxaE, arco: [0, 3, 1] }, { em: w("pergunta.2"), dura: 1.2, v: coloAlto, arco: [0, 2, 1] }, { em: w("pergunta.7"), dura: 0.9, v: colo },
  { em: w("pergunta.14"), dura: 0.9, v: b([20, 82, 53], [-0.12, 0.05, 0.99], [-0.3, 0.95, -0.1], [0.8, -1, -0.3], meia(0.25)), arco: [1, 3, 2] }, { em: w("pergunta.20"), dura: 0.85, v: b([23, 79.5, 53], [0.02, -0.06, 1], [-0.34, 0.94, -0.05], [0.8, -1, -0.3], meia(0.6)), arco: [0, 1, 0] }, { em: w("pergunta.24") + 0.25, dura: 1.15, v: colo, arco: [0, 2, 1] },
  { em: 40, dura: 1, v: coxaE }, { em: w("viagem.9"), dura: 1.2, v: colo, arco: [0, 2, 1] },
  { em: w("fim.2"), dura: 1.1, v: coloAlto }, { em: w("assina.0") + 0.6, dura: 1.2, v: coxaE, arco: [0, 3, 1] },
  // "o filho era dele?": a palma vira para cima, devagar
  { em: w("assina.14"), dura: 1.25, v: b([20, 87, 50], [0.05, 0.22, 0.97], [-0.42, 0.88, -0.22], [0.8, -1, -0.3], meia(0.4)), arco: [1.5, 2, 2] },
];
const tronco: [number, V3, number?][] = [[0, [0.1, 0.03, -0.02]], [1.6, [0.15, 0.06, 0.02], 1.3], [3.9, [0.08, -0.02, 0], 1.6], [w("volta.13"), [0.05, 0.06, 0.03], 1.2], [w("volta.19"), [0.14, -0.02, -0.01], 1.5], [18.4, [0.17, 0.02, 0], 1.0], [w("volta.53f"), [0.2, 0, 0.02], 1.2], [OLHOS + 0.3, [0.27, 0.03, 0.03], 1.2], [w("olhos.14"), [0.16, -0.03, -0.01], 1.2], [w("olhos.18"), [0.12, 0.04, 0.02], 1.2],
  [w("pergunta.4"), [0.19, -0.02, 0], 1.6], [w("pergunta.14"), [0.1, 0.02, 0.01], 1.2], [w("pergunta.24"), [0.21, -0.02, -0.02], 1.5], [44, [0.1, 0, 0], 1], [w("viagem.5"), [0.07, 0.08, 0.03], 1.1], [w("viagem.10"), [0.14, -0.02, 0], 1.3], [54, [0.18, 0.02, 0.01], 1], [w("fim.4f"), [0.22, -0.02, -0.02], 1.4], [w("fim.6f"), [0.26, 0.01, 0.01], 1.4], [w("assina.0") + 0.4, [0.12, 0, 0], 1.6], [w("assina.5"), [0.06, 0.02, 0.01], 1.8], [w("assina.12"), [0.11, 0, 0.01], 1.5], [w("assina.16"), [0.09, -0.01, 0.02], 1.4]];
const cabeca: [number, V3, number?][] = [[0, [0.14, 0.1, 0.02]], [1.4, [0.24, 0.16, 0.05], 1.1], [2.9, [0.0, 0, 0], 1.0], [4.4, [0.06, -0.08, -0.03], 1.2], [w("volta.10"), [-0.02, 0.12, 0.05], 1.1], [w("volta.13f"), [-0.06, 0.2, 0.04], 0.9], [w("volta.18"), [0.1, -0.06, -0.04], 1.0], [18.4, [0.16, 0.06, 0.03], 0.8], [w("volta.51"), [0.24, 0.08, 0.02], 0.9], [w("olhos.2"), [0.04, -0.05, 0], 1.0], [OLHOS + 0.35, [0.3, 0.02, 0.05], 1.0], [SOLTA, [0.2, -0.04, 0.0], 0.8], [w("olhos.14f"), [0.02, 0.08, 0.05], 0.9], [w("olhos.18"), [-0.02, -0.12, -0.06], 0.9], [w("olhos.21"), [0.06, 0.02, 0.03], 0.9],
  [w("pergunta.4"), [0.2, 0.04, 0.02], 1.2], [w("pergunta.13"), [0.0, -0.05, 0.03], 1.0], [w("pergunta.24"), [0.22, 0.05, 0], 1.2], [44, [0.02, 0, 0], 1], [w("viagem.5"), [-0.04, 0.2, 0.05], 0.9], [w("viagem.8"), [0.04, 0.02, -0.03], 0.9], [w("viagem.10"), [0.12, -0.04, 0], 1], [54, [0.1, 0.03, 0.02], 1], [w("fim.4"), [0.02, -0.08, -0.04], 0.9], [w("fim.6"), [0.26, 0.04, 0.03], 1.2], [w("assina.1"), [0.1, 0.02, 0], 1.1], [w("assina.5"), [0.02, 0, -0.01], 1.2], [w("assina.8"), [0.07, 0.03, 0.02], 1.2], [w("assina.12"), [-0.01, 0, 0.02], 1.0], [w("assina.15"), [-0.03, 0.01, 0.07], 1.2]];
const olho = numero([[0, 0], [w("assina.0"), 0.05, 0.3], [w("assina.5") + 0.5, 0.22, 0.2], [w("assina.9"), 0.1, 0.4], [w("assina.11") - 0.12, -0.02, 0.13]]), altura = numero([[0, -0.1], [w("assina.5") + 0.5, -0.24, 0.2], [w("assina.11") - 0.12, 0.02, 0.15]]);
const PISCAS = [w("assina.5") + 0.42, w("assina.8"), w("assina.11") - 0.15, w("assina.16f") + 0.4], pisca = (t: number) => { const o = clamp(Math.min((t - OLHOS) / 0.18, (SOLTA - t) / 0.25)); return Math.max(o, ...PISCAS.map((x) => 1 - Math.abs(t - x) / 0.1), 0) ** 0.7; };
/** quando os dedos estão mesmo na aliança, e quando estão nos olhos */
const F = tempos.duracao + 1, naAlianca = viva(F, [[0, 0], [18.0, 1, 0.8], [w("olhos.4") - 0.35, 0, 0.5], [w("pergunta.3") + 0.1, 1, 0.8], [w("pergunta.12") - 0.05, 0, 0.5], [52, 1, 0.8], [w("assina.0") - 0.25, 0, 0.5]]), nosOlhos = viva(F, [[0, 0], [OLHOS + 0.5, 1, 0.7], [SOLTA - 0.05, 0, 0.5]]);

/** as marcas do tronco dizem a direção; gente ereta se inclina menos da metade do que está escrito (o Mestre achou o personagem corcunda, 30/12/2026) */
const ereto = tronco.map(([em, v, d]) => [em, [0.42 * v[0] - 0.015, v[1], v[2]], d] as [number, V3, number?]);
const corpo = atuacaoHumana({ dura: F, tronco: ereto, cabeca, dir, esq, fala: tempos.palavras, vida: 0.9 });
const atua = (t: number): Atuacao => {
  const c = corpo(t), k = clamp(naAlianca(t)), r = 0.22 * Math.sin(t * 2.1 + 0.6 * Math.sin(t * 0.7)) * k; // a aliança roda de leve entre os dedos
  return { ...c, dir: { ...c.dir, palma: [c.dir.palma[0] - r, c.dir.palma[1] - 0.4 * r, c.dir.palma[2]] }, olhar: [olho(t), altura(t)], pisca: clamp(pisca(t)), aberto: 0.3, mic: t < 1.62 ? "mao" : "roupa", toca: [{ onde: "anel", ponto: [0, 0, 0], preso: [3.9, 12.9, 5.0], k }, { onde: "rosto", ponto: [-0.6, 21, 13.4], preso: [3.4, 11.9, 6.2], k: clamp(nosOlhos(t)) }] };
};
export const oAlmoco: Episodio = { atua, planos: { mesa, vinho, dinheiro }, pecas: ["filho-casaco", "filho-camisa", "filho-gravata", "filho-colete", "filho-calcas", "bento-gravata", "filho-cabeca", "filho-cabelo", "amigo-cabelo", "filho-olho", "filho-palpebra", "filho-mao", "garfo", "faca", "comida", "pao"], agitado: [[0.2, 4], [w("volta.10"), w("volta.20")], [OLHOS - 0.6, OLHOS + 0.6], [SOLTA - 0.5, w("olhos.18")], [w("pergunta.12"), w("pergunta.24")], [w("viagem.2"), w("viagem.9")], [w("assina.0"), w("assina.5")], [w("assina.13"), w("assina.16")]] };
