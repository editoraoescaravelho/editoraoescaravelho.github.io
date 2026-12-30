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
const w = (x: string) => instante(tempos, x), b = (punho: V3, dedos: V3, palma: V3, cotovelo: V3, pose: Braco["pose"]): Braco => ({ punho, dedos, palma, cotovelo: [0.62 * cotovelo[0], cotovelo[1], cotovelo[2] - 0.25], pose }); // cotovelo solto, a um palmo do corpo
const meia = (k: number) => mistoPose(P.aberta, P.solta, k), aperta = (k: number) => mistoPose(P.solta, P.agarra, k);
/** formas da mão que conversa: cada dedo numa altura, nunca os quatro iguais */
const leque: Braco["pose"] = { polegar: [-16, -4, -2, 6], indicador: [0, 7, 4, 6], medio: [5, 10, 6, 1], anelar: [11, 16, 9, -4], minimo: [12, 20, 11, -11] };
const concha: Braco["pose"] = { polegar: [-6, 6, 6, 3], indicador: [10, 16, 9, 4], medio: [18, 23, 13, 0], anelar: [27, 30, 17, -2], minimo: [30, 34, 19, -6] };
const mole: Braco["pose"] = { polegar: [4, 10, 10, 0], indicador: [22, 30, 17, 1], medio: [30, 38, 22, 0], anelar: [38, 44, 26, 0], minimo: [40, 46, 26, -2] };
const pinga: Braco["pose"] = { polegar: [12, 14, 22, 0], indicador: [46, 40, 20, 0], medio: [36, 34, 20, 0], anelar: [24, 28, 16, -3], minimo: [16, 22, 13, -9] };
/** a esquerda deitada na coxa, virada para o meio; a direita vem por cima e pega a aliança */
const colo = b([12, 78, 33], [-0.72, -0.2, 0.66], [0, -0.96, -0.3], [0.8, -1, -0.3], P.solta), coloAlto = b([11.5, 80, 34], [-0.8, -0.06, 0.6], [0.04, -0.98, -0.2], [0.8, -1, -0.3], meia(0.7));
/** só a ponta do polegar e do indicador; os outros dedos recolhidos, para a aliança aparecer */
const fina: Braco["pose"] = { polegar: [6, 12, 14, 0], indicador: [40, 26, 12, 0], medio: [62, 60, 34, 0], anelar: [70, 68, 38, 0], minimo: [72, 70, 38, 0] };
const gira = b([-9, 87, 34], [0.86, -0.42, -0.1], [0.05, -0.5, -0.87], [-0.8, -1, -0.2], fina), giraB = b([-9, 88, 34], [0.88, -0.34, -0.02], [-0.08, -0.6, -0.8], [-0.8, -1, -0.2], fina);
// mão de verdade descansa no meio da coxa, com o cotovelo dobrado, e não esticada até o joelho
const coxaD = b([-19, 78, 31], [0.2, -0.2, 0.95], [0.14, -0.97, -0.16], [-0.8, -1, -0.3], P.solta), coxaE = b([20, 78, 32], [-0.24, -0.2, 0.94], [-0.14, -0.97, -0.16], [0.8, -1, -0.3], mole);
const cot: V3 = [-1, -1, -0.1], cotE: V3 = [1, -1, -0.1];

const OLHOS = w("olhos.5"), SOLTA = w("olhos.13");
/** as mãos juntas sobem do colo à altura da barriga, para a aliança caber no enquadramento médio */
const sobe = (v: Braco): Braco => ({ ...v, punho: [v.punho[0], v.punho[1] + 15, v.punho[2] - 1] });
const dir: MarcaBraco[] = [
  { em: 0, v: b([-44, 107, 34], [0.28, 0.95, 0.1], [0.72, -0.1, -0.68], [-0.8, -1, 0], P.pinca) },
  { em: 1.45, dura: 1.15, arco: [0, 0, 7], v: b([-13, 91, 30], [0.36, 0.86, -0.32], [0.5, 0.1, -0.86], [-1, -0.6, 0], P.pinca) },
  // "um amigo meu": a mão se abre para quem assiste; "que já morreu": vira e cai na coxa
  { em: w("come.7") + 0.05, dura: 0.7, v: b([-27, 97, 43], [0.02, 0.42, 0.9], [0.34, 0.8, -0.5], cot, leque), arco: [-2, 0, 4] }, { em: w("come.9") + 0.05, dura: 0.4, v: b([-29, 99, 43], [-0.1, 0.3, 0.95], [0.3, 0.86, -0.4], cot, concha) }, { em: 3.55, dura: 0.6, v: coxaD, arco: [-2, 3, 3] },
  // "fui reparar nisso": pinça miúda, o detalhe que ele notou
  { em: w("volta.2") + 0.2, dura: 0.7, v: b([-19, 103, 43], [0.36, 0.5, 0.78], [0.5, -0.74, 0.1], cot, pinga), arco: [-1, 0, 3] }, { em: w("volta.3") + 0.2, dura: 0.3, v: b([-18, 98.5, 45], [0.4, 0.2, 0.9], [0.5, -0.84, 0], cot, pinga) },
  // "voltou da Europa": a mão busca longe e traz para perto
  { em: w("volta.9") - 0.1, dura: 0.7, v: b([-29, 107, 40], [-0.5, 0.5, 0.7], [0.62, 0.3, -0.72], cot, leque), arco: [0, 2, 2] }, { em: w("volta.11") + 0.2, dura: 0.6, v: b([-18, 98, 40], [0.72, 0.3, 0.5], [0.3, 0.3, -0.9], cot, mole), arco: [0, -3, 5] },
  // "já homem feito": a mão mede a altura dele no ar
  { em: w("volta.13"), dura: 0.7, v: b([-28, 114, 41], [0.12, 0.06, 0.99], [0.05, -1, 0.05], [-1, -0.8, -0.2], P.aberta), arco: [-4, 0, 5] }, { em: w("volta.14f"), dura: 0.6, v: b([-30, 119, 40], [0.16, -0.1, 0.98], [0.08, -1, 0], [-1, -0.8, -0.2], leque) },
  // "me chamando de papai": os dedos chamam, e a mão vem ao peito
  { em: w("volta.16") + 0.1, dura: 0.65, v: b([-24, 106, 40], [0.3, 0.62, 0.7], [0.3, 0.6, -0.74], cot, leque), arco: [0, -2, 2] }, { em: w("volta.17") + 0.15, dura: 0.32, v: b([-21, 106, 35], [0.46, 0.76, 0.36], [0.4, 0.2, -0.9], cot, mole) }, { em: w("volta.19") + 0.15, dura: 0.6, v: b([-16, 106, 23], [0.9, 0.34, -0.14], [0.06, 0.1, -0.99], [-1, -0.8, 0.1], meia(0.4)), arco: [0, 0, 5] },
  // "meu": os dedos batem no peito; "e da minha mulher": a aliança
  { em: 18.45, dura: 0.6, v: b([-15, 107, 25], [0.86, 0.44, -0.24], [0.14, 0.1, -0.98], [-1, -0.8, 0.1], mole) }, { em: w("volta.50") + 0.12, dura: 0.22, v: b([-14, 107, 21.5], [0.9, 0.4, -0.1], [0.08, 0.1, -0.99], [-1, -0.8, 0.1], meia(0.6)) },
  { em: w("volta.54") + 0.15, dura: 0.75, v: b([-10, 101, 34], [0.7, -0.4, 0.59], [0.52, -0.26, -0.81], [-0.75, -0.95, 0.05], fina), arco: [-2, 0, 6] },
  // "eu fechei os olhos": o polegar e o indicador vão às pálpebras
  { em: OLHOS - 0.1, dura: 0.6, v: b([-15, 106, 38], [0.46, 0.6, 0.6], [0.5, 0.16, -0.85], cot, mole), arco: [0, 0, 3] }, { em: OLHOS + 0.42, dura: 0.65, v: b([-13, 136, 31], [0.4, 0.9, -0.18], [0.42, 0.0, -0.9], [-0.55, -1, 0.1], mistoPose(P.pinca, P.solta, 0.45)), arco: [-2, 0, 9] }, { em: SOLTA - 0.35, dura: 0.8, v: b([-12, 135, 31], [0.44, 0.88, -0.18], [0.4, -0.02, -0.91], [-0.55, -1, 0.1], P.pinca) },
  // "foi pior": a mão larga o rosto e se abre, sem ter o que fazer
  { em: w("olhos.14") + 0.1, dura: 0.65, v: b([-24, 118, 44], [0.16, 0.74, 0.64], [0.5, 0.42, -0.76], [-1, -0.8, 0.1], leque), arco: [-1, 0, 3] },
  // "a voz também era a dele": da garganta para fora, os dedos se abrindo um a um
  { em: w("olhos.17") - 0.02, dura: 0.6, v: b([-14, 117, 28], [0.6, 0.74, -0.05], [0.4, 0.1, -0.9], [-1, -0.8, 0.1], pinga), arco: [0, -2, 0] }, { em: w("olhos.18") + 0.25, dura: 0.6, v: b([-18, 111, 48], [0.16, 0.44, 0.88], [0.4, 0.74, -0.54], [-1, -0.8, 0], leque), arco: [1, 0, 2] }, { em: w("olhos.21") + 0.1, dura: 0.5, v: b([-19.5, 102, 46], [0.1, 0.1, 0.99], [0.34, 0.9, -0.2], [-1, -0.8, 0], concha) },
  { em: w("pergunta.2") + 0.2, dura: 0.8, v: gira, arco: [-1, 2, 3] }, { em: w("pergunta.4") + 0.2, dura: 0.6, v: giraB }, { em: w("pergunta.6"), dura: 0.6, v: gira },
  // "ele perguntar": a mão solta a aliança; "por que é que eu deixei": abre, vazia
  { em: w("pergunta.9") + 0.2, dura: 0.6, v: b([-15, 89, 44], [0.5, 0.3, 0.8], [0.66, 0.3, -0.68], cot, pinga), arco: [-1, 2, 1] }, { em: w("pergunta.13") + 0.15, dura: 0.6, v: b([-14.5, 85, 46], [0.12, 0.12, 0.98], [0.26, 0.95, -0.12], cot, leque), arco: [-1, 3, 1] },
  // "ele e a mãe": um, dois; "na Suíça": joga longe
  { em: w("pergunta.14") + 0.1, dura: 0.3, v: b([-11.5, 87, 47], [0.34, -0.06, 0.94], [0.9, 0.3, -0.26], cot, concha) }, { em: w("pergunta.17") + 0.05, dura: 0.3, v: b([-15.5, 88, 47], [0.08, -0.06, 1], [0.86, 0.5, 0.0], cot, concha), arco: [0, 3, 0] }, { em: w("pergunta.19") + 0.15, dura: 0.45, v: b([-14, 87, 46], [-0.08, 0.2, 0.97], [0.5, 0.7, 0.0], cot, leque), arco: [0, 2, 2] },
  // "nunca mais": a mão nega; "fui buscar": as duas se fecham uma na outra
  { em: w("pergunta.21") + 0.1, dura: 0.42, v: b([-15, 91, 44], [0.2, 0.26, 0.94], [0.2, -0.86, 0.36], cot, meia(0.3)) }, { em: w("pergunta.22") + 0.15, dura: 0.32, v: b([-18, 90, 44], [-0.02, 0.26, 0.96], [-0.06, -0.92, 0.3], cot, meia(0.5)) }, { em: w("pergunta.24") + 0.1, dura: 0.75, v: b([-8, 84, 37], [0.8, -0.3, 0.5], [0.12, -0.9, -0.42], [-0.8, -1, -0.3], aperta(0.5)), arco: [0, 3, 2] },
  { em: 40, dura: 1, v: coxaD },
  // "quis ir pro Egito": um aceno para longe; "umas ruínas": a mão corre o horizonte
  { em: w("viagem.3") + 0.1, dura: 0.6, v: b([-18, 97, 41], [0.44, 0.44, 0.78], [0.5, 0.4, -0.76], cot, mole), arco: [0, 0, 3] }, { em: w("viagem.5") + 0.2, dura: 0.55, v: b([-21, 108, 45], [-0.2, 0.52, 0.83], [0.5, 0.66, -0.56], [-1, -0.8, -0.1], leque), arco: [0, -2, 4] }, { em: w("viagem.7"), dura: 0.6, v: b([-16, 104, 47], [0.5, 0.12, 0.86], [0.1, -0.98, 0.16], cot, P.aberta), arco: [0, 2, 3] }, { em: w("viagem.8f") - 0.05, dura: 0.6, v: b([-28, 101, 45], [-0.22, 0.05, 0.95], [-0.1, -0.98, 0], cot, meia(0.5)), arco: [0, 2, 5] },
  // "ele na minha frente": a mão mostra a cadeira vazia; "me agradecendo": volta, sem força, para a aliança
  { em: 53, dura: 1, v: coxaD }, { em: w("fim.3") + 0.1, dura: 0.65, v: b([-17, 95, 47], [0.12, 0.16, 0.98], [0.94, 0.2, -0.1], cot, meia(0.3)), arco: [-1, 3, 2] }, { em: w("fim.4") + 0.2, dura: 0.35, v: b([-16, 90.5, 50], [0.14, -0.14, 0.98], [0.94, 0.2, 0.0], cot, meia(0.5)) }, { em: w("fim.6") + 0.1, dura: 0.7, v: b([-22, 93, 42], [0.0, 0.36, 0.93], [0.36, 0.84, -0.4], cot, concha), arco: [0, 1, 0] }, { em: w("fim.6f") + 0.55, dura: 0.8, v: gira, arco: [0, 1, 3] },
  { em: w("assina.0") + 0.55, dura: 1.0, v: coxaD, arco: [-1, 3, 2] }, { em: w("assina.6") + 0.3, dura: 0.9, v: b([-20, 79, 33], [0.3, -0.18, 0.93], [0.14, -0.97, -0.16], [-0.8, -1, -0.3], meia(0.4)) }, { em: w("assina.9"), dura: 0.9, v: b([-18.5, 78, 30], [0.16, -0.22, 0.95], [0.14, -0.97, -0.16], [-0.8, -1, -0.3], mole) },
  // "o filho era dele?": as palmas viram para cima, a esquerda primeiro
  { em: w("assina.15") + 0.1, dura: 1.0, v: b([-21, 88, 41], [0.0, 0.2, 0.98], [0.4, 0.88, -0.2], cot, concha), arco: [-1, 2, 2] },
];
const esq: MarcaBraco[] = [
  { em: 0, v: colo }, { em: 1.9, dura: 1.0, v: coxaE, arco: [1, 3, 1] }, { em: w("come.9") + 0.15, dura: 0.7, v: b([22, 85, 38], [-0.1, 0.12, 0.98], [-0.3, 0.9, -0.24], cotE, concha), arco: [1, 2, 1] }, { em: 3.8, dura: 0.65, v: coxaE },
  { em: w("volta.8") + 0.1, dura: 0.7, v: b([21, 90, 42], [-0.16, 0.3, 0.94], [-0.6, 0.62, -0.4], cotE, meia(0.4)), arco: [1, 2, 2] }, { em: w("volta.11") + 0.25, dura: 0.6, v: b([14, 89, 41], [-0.56, 0.2, 0.8], [-0.4, 0.4, -0.8], cotE, mole) }, { em: w("volta.13") + 0.1, dura: 0.7, v: colo, arco: [0, 1, 1] }, { em: w("volta.19") + 0.2, dura: 0.9, v: coxaE, arco: [0, 2, 0] },
  { em: 18.4, dura: 0.6, v: colo }, { em: w("volta.52"), dura: 0.75, v: sobe(coloAlto), arco: [0, 1, 2] }, { em: w("olhos.4"), dura: 0.9, v: colo },
  // enquanto a outra tapa os olhos, esta aperta a coxa; em "pior" ela se levanta também
  { em: OLHOS + 0.5, dura: 0.7, v: { ...coxaE, pose: aperta(0.8) } }, { em: w("olhos.14") + 0.18, dura: 0.65, v: b([23, 95, 42], [-0.06, 0.4, 0.9], [-0.46, 0.76, -0.44], cotE, leque), arco: [1, 2, 2] }, { em: w("olhos.16"), dura: 0.6, v: b([21, 87, 41], [-0.2, 0.06, 0.97], [-0.4, 0.86, -0.2], cotE, concha) }, { em: w("olhos.20"), dura: 0.75, v: coxaE },
  { em: w("pergunta.1") + 0.2, dura: 0.7, v: coloAlto, arco: [0, 2, 1] }, { em: w("pergunta.5"), dura: 0.7, v: colo },
  { em: w("pergunta.13") + 0.25, dura: 0.65, v: b([15.5, 83, 45], [-0.12, 0.1, 0.98], [-0.28, 0.95, -0.1], cotE, leque), arco: [1, 3, 1] }, { em: w("pergunta.17") + 0.2, dura: 0.5, v: b([14.5, 81.5, 45], [-0.16, -0.04, 0.98], [-0.3, 0.94, -0.05], cotE, concha) }, { em: w("pergunta.19") + 0.3, dura: 0.5, v: b([15.5, 85, 44], [-0.02, 0.26, 0.96], [-0.4, 0.86, -0.1], cotE, leque), arco: [0, 1, 1] }, { em: w("pergunta.24"), dura: 0.8, v: b([9, 79, 36], [-0.7, 0.06, 0.7], [-0.2, 0.9, -0.4], [0.8, -1, -0.3], concha), arco: [0, 2, 1] },
  { em: 40, dura: 1, v: coxaE }, { em: w("viagem.5") + 0.35, dura: 0.6, v: b([22, 89, 41], [0.06, 0.24, 0.96], [-0.4, 0.84, -0.3], cotE, concha), arco: [1, 2, 1] }, { em: w("viagem.8") + 0.2, dura: 0.7, v: colo, arco: [0, 2, 1] },
  { em: 53, dura: 1, v: colo }, { em: w("fim.4") + 0.25, dura: 0.7, v: b([19, 86, 43], [-0.2, 0.1, 0.97], [-0.6, 0.74, -0.2], cotE, meia(0.5)), arco: [1, 2, 1] }, { em: w("fim.6") + 0.35, dura: 0.7, v: coloAlto }, { em: w("assina.0") + 0.7, dura: 1.0, v: coxaE, arco: [0, 3, 1] }, { em: w("assina.8"), dura: 0.9, v: { ...coxaE, pose: meia(0.6) } },
  { em: w("assina.14") + 0.1, dura: 1.0, v: b([18.5, 91, 43], [-0.08, 0.3, 0.95], [-0.42, 0.86, -0.28], cotE, leque), arco: [1.5, 2, 2] },
];
const tronco: [number, V3, number?][] = [[0, [0.1, 0.03, -0.02]], [1.6, [0.15, 0.06, 0.02], 1.3], [3.9, [0.08, -0.02, 0], 1.6], [w("volta.13"), [0.05, 0.06, 0.03], 1.2], [w("volta.19"), [0.14, -0.02, -0.01], 1.5], [18.4, [0.17, 0.02, 0], 1.0], [w("volta.53f"), [0.2, 0, 0.02], 1.2], [OLHOS + 0.3, [0.27, 0.03, 0.03], 1.2], [w("olhos.14"), [0.16, -0.03, -0.01], 1.2], [w("olhos.18"), [0.12, 0.04, 0.02], 1.2],
  [w("pergunta.4"), [0.19, -0.02, 0], 1.6], [w("pergunta.14"), [0.1, 0.02, 0.01], 1.2], [w("pergunta.24"), [0.21, -0.02, -0.02], 1.5], [44, [0.1, 0, 0], 1], [w("viagem.5"), [0.07, 0.08, 0.03], 1.1], [w("viagem.10"), [0.14, -0.02, 0], 1.3], [54, [0.18, 0.02, 0.01], 1], [w("fim.4f"), [0.22, -0.02, -0.02], 1.4], [w("fim.6f"), [0.26, 0.01, 0.01], 1.4], [w("assina.0") + 0.4, [0.12, 0, 0], 1.6], [w("assina.5"), [0.06, 0.02, 0.01], 1.8], [w("assina.12"), [0.11, 0, 0.01], 1.5], [w("assina.16"), [0.09, -0.01, 0.02], 1.4]];
const cabeca: [number, V3, number?][] = [[0, [0.14, 0.1, 0.02]], [1.4, [0.24, 0.16, 0.05], 1.1], [2.9, [0.0, 0, 0], 1.0], [4.4, [0.06, -0.08, -0.03], 1.2], [w("volta.10"), [-0.02, 0.12, 0.05], 1.1], [w("volta.13f"), [-0.06, 0.2, 0.04], 0.9], [w("volta.18"), [0.1, -0.06, -0.04], 1.0], [18.4, [0.16, 0.06, 0.03], 0.8], [w("volta.51"), [0.24, 0.08, 0.02], 0.9], [w("olhos.2"), [0.04, -0.05, 0], 1.0], [OLHOS + 0.35, [0.3, 0.02, 0.05], 1.0], [SOLTA, [0.2, -0.04, 0.0], 0.8], [w("olhos.14f"), [0.02, 0.08, 0.05], 0.9], [w("olhos.18"), [-0.02, -0.12, -0.06], 0.9], [w("olhos.21"), [0.06, 0.02, 0.03], 0.9],
  [w("pergunta.4"), [0.2, 0.04, 0.02], 1.2], [w("pergunta.13"), [0.0, -0.05, 0.03], 1.0], [w("pergunta.24"), [0.22, 0.05, 0], 1.2], [44, [0.02, 0, 0], 1], [w("viagem.5"), [-0.04, 0.2, 0.05], 0.9], [w("viagem.8"), [0.04, 0.02, -0.03], 0.9], [w("viagem.10"), [0.12, -0.04, 0], 1], [54, [0.1, 0.03, 0.02], 1], [w("fim.4"), [0.02, -0.08, -0.04], 0.9], [w("fim.6"), [0.26, 0.04, 0.03], 1.2], [w("assina.1"), [0.1, 0.02, 0], 1.1], [w("assina.5"), [0.02, 0, -0.01], 1.2], [w("assina.8"), [0.07, 0.03, 0.02], 1.2], [w("assina.12"), [-0.01, 0, 0.02], 1.0], [w("assina.15"), [-0.03, 0.01, 0.07], 1.2]];
const olho = numero([[0, 0], [w("assina.0"), 0.05, 0.3], [w("assina.5") + 0.5, 0.22, 0.2], [w("assina.9"), 0.1, 0.4], [w("assina.11") - 0.12, -0.02, 0.13]]), altura = numero([[0, -0.1], [w("assina.5") + 0.5, -0.24, 0.2], [w("assina.11") - 0.12, 0.02, 0.15]]);
const PISCAS = [w("assina.5") + 0.42, w("assina.8"), w("assina.11") - 0.15, w("assina.16f") + 0.4], pisca = (t: number) => { const o = clamp(Math.min((t - OLHOS) / 0.18, (SOLTA - t) / 0.25)); return Math.max(o, ...PISCAS.map((x) => 1 - Math.abs(t - x) / 0.1), 0) ** 0.7; };
/** quando os dedos estão mesmo na aliança, e quando estão nos olhos */
const F = tempos.duracao + 1, naAlianca = viva(F, [[0, 0], [w("volta.54") + 0.25, 1, 0.5], [w("olhos.4") - 0.35, 0, 0.5], [w("pergunta.2") + 0.3, 1, 0.5], [w("pergunta.8") + 0.1, 0, 0.4], [w("fim.6f") + 0.7, 1, 0.5], [w("assina.0") - 0.05, 0, 0.4]]), nosOlhos = viva(F, [[0, 0], [OLHOS + 0.5, 1, 0.7], [SOLTA - 0.05, 0, 0.5]]);

/** as marcas do tronco dizem a direção; gente ereta se inclina menos da metade do que está escrito (o Mestre achou o personagem corcunda, 30/12/2026) */
const ereto = tronco.map(([em, v, d]) => [em, [0.42 * v[0] - 0.06, v[1], v[2]], d] as [number, V3, number?]);
const corpo = atuacaoHumana({ dura: F, tronco: ereto, cabeca, dir, esq, fala: tempos.palavras, vida: 0.9, maos: 1, livre: [(t) => 1 - Math.max(0.85 * naAlianca(t), nosOlhos(t), clamp((1.75 - t) / 0.3)), (t) => 1 - 0.75 * naAlianca(t)] });
const atua = (t: number): Atuacao => {
  const c = corpo(t), k = clamp(naAlianca(t)), r = 0.22 * Math.sin(t * 2.1 + 0.6 * Math.sin(t * 0.7)) * k; // a aliança roda de leve entre os dedos
  return { ...c, dir: { ...c.dir, palma: [c.dir.palma[0] - r, c.dir.palma[1] - 0.4 * r, c.dir.palma[2]] }, olhar: [olho(t), altura(t)], pisca: clamp(pisca(t)), aberto: 0.3, mic: t < 1.62 ? "mao" : "roupa", toca: [{ onde: "anel", ponto: [0, 0, 0], preso: [3.9, 12.9, 5.0], k }, { onde: "rosto", ponto: [-0.6, 21, 13.4], preso: [3.4, 11.9, 6.2], k: clamp(nosOlhos(t)) }] };
};
export const oAlmoco: Episodio = { atua, planos: { mesa, vinho, dinheiro }, pecas: ["filho-casaco", "filho-camisa", "filho-gravata", "filho-colete", "filho-calcas", "bento-gravata", "filho-cabeca", "filho-cabelo", "amigo-cabelo", "filho-olho", "filho-palpebra", "filho-mao", "garfo", "faca", "comida", "pao"], agitado: [[0.2, 10.2], [18.6, 20.4], [OLHOS - 0.6, OLHOS + 0.6], [SOLTA - 0.5, 26.8], [w("pergunta.8"), 33.7], [44.7, 47.7], [w("fim.1"), w("assina.5")], [w("assina.13"), w("assina.16")]] };
