import { ASSENTA, C, type Ctx, ENTRA, MACIO, type P, PESO, SAI, VAIVEM, circ, clamp, ladrilho, lerp, lp, poli, pontos, pr, quartos, sorteio, tela, traca, vira } from "./base";
import { LH, LW, criaLivro3D } from "./livro3d";
import { PX, PY, desenhaPraga } from "./praga";

// O filme inteiro em função do tempo (segundos). Nenhuma forma some nem aparece por fusão: cada uma vira a próxima.
// relógio → onda escura e cacos → pote e lua → perfis → luz e noite → círculo e feixe da capa → livro em 3D.

export type Palavra = { t: string; inicio: number; fim: number };
export type Pecas = Record<"capa" | "pedestal" | "frasco" | "cidade-e" | "cidade-d" | "titulo" | "autor" | "romance", HTMLImageElement>;

const W = 1080, H = 1920;
/** Respirações abertas no silêncio digital que a gravação já tem (tempo na voz, segundos somados). */
// Folga antes da primeira palavra: o Instagram come o começo do áudio. PAUSA: um compasso da valsa entre "explode" e "sozinho", só para a explosão (o corte cai entre a vogal e o "s").
export const FOLGA = 0.3, PAUSA = 0.7885;
export const RESPIROS = [{ em: -1, soma: FOLGA }, { em: 4.2, soma: 0.35 }, { em: 4.893, soma: PAUSA }, { em: 20.58, soma: 0.45 }];
/** Segundo do vídeo → tempo da cena (o dos números de T). A cena começa em -FOLGA e a pausa vira câmera lenta espalhada pela explosão. */
const LENTA = [4.95, 7.4] as const;
export const naCena = (s: number) => { const t = s - FOLGA, [a, b] = LENTA; return t <= a ? t : t >= b + PAUSA ? t - PAUSA : a + ((t - a) * (b - a)) / (b - a + PAUSA); };
export const noFilme = (a: number) => naCena(a + RESPIROS.reduce((s, r) => s + (a > r.em ? r.soma : 0), 0));
export const DURACAO = 30.5; // segundos de vídeo

/** Tempos das ações (o som usa os mesmos). */
export const T = {
  tiques: Array.from({ length: 12 }, (_, k) => 0.105 + ((k - 1) * 0.7885) / 2), toca: 4.6, explode: 4.67, // tiques e golpe: scripts/mix_efeitos_krakatit.py
  chupa: 7.5, iris: 7.72, cacos: [8.62, 8.78, 8.98, 9.12, 9.26, 9.42, 9.56], tampa: 10.74,
  cidade: 10.66, racha: 11.66, entra: 13.0, dentro: 13.55, rostos: 14.5,
  leva: 16.42, noite: 17.2, chapeus: [17.84, 18.08, 18.3], homem: 18.62,
  sobe: 20.74, varre: 21.1, varreu: 21.76, titulo: 21.48, pedestal: 21.64, frasco: 21.95, solta: 23.04, assentou: 23.8, acorde: 27.97,
};

// ---------- formas ----------
const RX = 540, RY = 900, RR = 400, PLY = 1492;
const PILHA: P[] = [[-150, 14], [-96, -18], [-52, -52], [-14, -92], [20, -78], [58, -40], [104, -14], [150, 14], [0, 30]].map(([a, b]) => [540 + a * 1.15, 1500 + b * 1.15] as P);
const ESTRELA: P[] = [[540, 1180], [600, 1420], [850, 1400], [630, 1500], [540, 1560], [450, 1500], [230, 1390], [480, 1420]];

const POR = "#EAE6EE", POR2 = "#D3D8E9";
type Faceta = { q3: P[]; q4: P[]; cor: string };
const esp = (v: P[]): P[] => v.map(([x, y]) => [-x, y]);
const esp4 = (v: P[]): P[] => v.map(([x, y]) => [1080 - x, y]);
const POTE: Faceta[] = (() => {
  const c0: P[] = [[-120, -170], [-205, -20], [-150, 190], [0, 206], [0, -160]], c4: P[] = [[200, 864], [200, 1334], [200, 2000], [540, 2000], [540, 894]];
  const i0: P[] = [[-205, -20], [-60, 10], [-40, 200], [-150, 190]], i4: P[] = [[200, 1334], [470, 1364], [440, 1700], [200, 1680]];
  const g0: P[] = [[-142, -198], [0, -198], [0, -154], [-130, -164]], g4: P[] = [[200, 814], [540, 814], [540, 894], [200, 864]];
  const t0: P[] = [[-126, -198], [-118, -206], [-66, -256], [0, -268], [0, -198]], t4: P[] = [[400, 814], [404, 811], [470, 760], [540, 744], [540, 814]];
  const n0: P[] = [[-24, -268], [0, -316], [0, -262]], n4: P[] = [[512, 748], [540, 684], [540, 744]];
  const f = (a: P[], b: P[], e: string, d: string): Faceta[] => [{ q3: a, q4: b, cor: e }, { q3: esp(a), q4: esp4(b), cor: d }];
  return [
    ...f(c0, c4, POR, C.BL), ...f(i0, i4, POR2, C.BD),
    { q3: [[120, -170], [205, -20], [70, 14], [52, -164]], q4: [[880, 864], [880, 1334], [640, 1364], [660, 884]], cor: C.PA },
    ...f(g0, g4, POR2, C.CB), ...f(t0, t4, POR, C.BD), ...f(n0, n4, POR, C.CB),
  ];
})();
const NTAMPA = 7; // da faceta 7 em diante é a tampa

const PERFIL: P[] = ([[0, 250], [190, 262], [300, 350], [338, 470], [326, 560], [338, 606], [408, 700], [424, 736], [402, 758], [378, 764], [388, 788], [406, 808], [390, 826], [380, 834], [398, 854], [402, 878], [380, 900], [376, 928], [384, 970], [366, 1016], [306, 1040], [246, 1058], [236, 1130], [258, 1230], [330, 1300], [420, 1350], [462, 1440], [474, 1560], [478, 1720]] as P[]).map(([x, y]) => [x, y + 294] as P);
/** Parede do pote vista de dentro (fora da tela), com os mesmos pontos do perfil. */
const PAREDE = PERFIL.map(([, y]) => [y < 1080 ? lerp(-120, -470, clamp((y - 540) / 540)) : lerp(-470, -330, (y - 1080) / 930), y] as P);
const rosto = (k: number, boca: number): P[] => PERFIL.map((p, i) => {
  const q = lp(PAREDE[i], p, k);
  if (i >= 13 && i <= 20) { const f = i <= 15 ? 1 : i <= 18 ? 0.95 : 0.5; return [q[0] - 9 * boca * f, q[1] + 24 * boca * f]; }
  return q;
});
/** Contorno do rosto suavizado (curvas com alça 0,8 como nos quadros aprovados), já em pontos. */
const suave = (v: P[], s: number): P[] => {
  const o: P[] = [v[0]];
  let a = v[0];
  for (let i = 1; i < v.length - 1; i++) {
    const b = v[i], m = lp(b, v[i + 1], 0.5), c1 = lp(a, b, 0.8 * s), c2 = lp(m, b, 0.8 * s);
    for (let j = 1; j <= 5; j++) {
      const u = j / 5, w = 1 - u;
      o.push([w ** 3 * a[0] + 3 * w * w * u * c1[0] + 3 * w * u * u * c2[0] + u ** 3 * m[0], w ** 3 * a[1] + 3 * w * w * u * c1[1] + 3 * w * u * u * c2[1] + u ** 3 * m[1]]);
    }
    a = m;
  }
  o.push(v[v.length - 1]);
  return o;
};

const LUZ: P[] = [[735, -20], [965, -20], [868, 905], [212, 905]];
const DISCO = { x: 540, y: 905, rx: 330, ry: 99 };

// Prokop, pés em (0,0), 430 px de altura
const SOBRETUDO: P[] = [[-14, -346], [-44, -330], [-70, -312], [-88, -286], [-100, -236], [-106, -188], [-98, -160], [-80, -146], [-84, -96], [-96, -46], [-60, -36], [-8, -40], [6, -34], [52, -36], [92, -50], [78, -100], [74, -150], [94, -166], [102, -194], [96, -240], [84, -290], [66, -314], [42, -330], [16, -346]];
const LUZ_CASACO: P[] = [[16, -346], [42, -330], [66, -314], [84, -290], [96, -240], [102, -194], [94, -166], [74, -150], [78, -100], [92, -50], [52, -36], [40, -120], [34, -210], [28, -290]];
const CABELO: P[] = [[-26, -374], [-34, -392], [-30, -410], [-40, -420], [-22, -426], [-24, -444], [-6, -436], [2, -456], [12, -438], [30, -450], [28, -432], [44, -430], [34, -414], [38, -396], [30, -380], [24, -396], [6, -404], [-10, -400], [-18, -384]];

const RACHA: P[][] = [[[270, 1000], [262, 1180], [306, 1290], [252, 1400], [322, 1520], [262, 1640], [330, 1760], [290, 2060]], [[742, 1000], [752, 1190], [700, 1300], [764, 1410], [690, 1530], [772, 1660], [704, 1790], [742, 2060]]];

// capa na tela
export const KC = LW / 1707, CX0 = 60, CY0 = 220;
const cx = (x: number) => CX0 + x * KC, cy = (y: number) => CY0 + y * KC;
const CIRC = { x: cx(853.7), y: cy(1293.4), rx: 764.5 * KC, ry: 802.3 * KC };
const EIXO0 = Math.atan2(925, -310), EIXO1 = Math.atan2(0.55, -1) + Math.PI; // giro do feixe: sempre além de meia volta
const RECORTES: Record<string, [number, number, number, number]> = { pedestal: [333, 1998, 1041, 562], frasco: [505, 553, 698, 1488], "cidade-e": [0, 2360, 429, 200], "cidade-d": [1279, 2128, 428, 432], titulo: [198, 178, 1315, 170], autor: [583, 68, 545, 65], romance: [713, 366, 285, 71] };
const LETRAS_T = [[205, 372], [380, 550], [555, 726], [732, 904], [906, 1077], [1080, 1245], [1250, 1345], [1350, 1510]];
const LETRAS_A = [[588, 640], [640, 693], [693, 748], [748, 794], [794, 855], [870, 920], [920, 976], [976, 1021], [1021, 1067], [1067, 1122]];
type Caco = { pol: P[]; de: P; giro: number; em: number };
const VIDRO: Caco[] = [
  { pol: [[590, 1529], [853, 1500], [853, 2010], [590, 2045], [500, 1529]], de: [-520, 420], giro: -0.9, em: 0 },
  { pol: [[853, 1500], [1210, 1529], [1120, 2045], [853, 2010]], de: [560, 380], giro: 0.8, em: 0.07 },
  { pol: [[753, 1172], [853, 1172], [853, 1500], [590, 1529], [500, 1529]], de: [-620, -160], giro: 0.7, em: 0.17 },
  { pol: [[853, 1172], [955, 1172], [1210, 1529], [853, 1500]], de: [640, -120], giro: -0.8, em: 0.23 },
  { pol: [[745, 947], [965, 947], [965, 1172], [745, 1172]], de: [800, 30], giro: 1.1, em: 0.33 },
  { pol: [[700, 886], [1010, 886], [1010, 947], [700, 947]], de: [-800, 20], giro: -1.2, em: 0.41 },
];

/** A noite que se fecha até sobrar o disco de luz: começa já no canto da tela e encolhe por igual (nunca num quadro só). */
const NOITE = 0.72;
const irisNoite = (t: number) => { const i = pr(t, T.noite, T.noite + NOITE, MACIO); return { y: lerp(1100, DISCO.y, i), rx: lerp(910, DISCO.rx, i), ry: lerp(1410, DISCO.ry, i) }; };

// ---------- legendas ----------
type Bloco = { l: number[][]; y: number; tam: number; ate: number; fundo: "misto" | "laranja" | "claro"; destaque: number[]; inteiro?: boolean };
const BLOCOS: Bloco[] = [
  { l: [[0, 1], [2, 3, 4]], y: 262, tam: 108, ate: 1.84, fundo: "claro", destaque: [1, 4], inteiro: true },
  { l: [[5, 6, 7, 8], [9, 10]], y: 262, tam: 108, ate: 3.36, fundo: "claro", destaque: [6, 7, 8] },
  { l: [[11, 12]], y: 296, tam: 136, ate: 4.52, fundo: "claro", destaque: [12] },
  { l: [[13], [14]], y: 290, tam: 166, ate: 6.14, fundo: "laranja", destaque: [] },
  { l: [[15, 16], [17]], y: 300, tam: 112, ate: 7.56, fundo: "laranja", destaque: [] },
  { l: [[18, 19], [20]], y: 262, tam: 108, ate: 8.72, fundo: "misto", destaque: [] },
  { l: [[21, 22, 23], [24]], y: 262, tam: 108, ate: 9.84, fundo: "claro", destaque: [21, 22, 23] },
  { l: [[25, 26], [27, 28]], y: 262, tam: 108, ate: 11.24, fundo: "claro", destaque: [28] },
  { l: [[29, 30], [31, 32]], y: 250, tam: 108, ate: 13.02, fundo: "misto", destaque: [30, 31, 32] },
  { l: [[33, 34, 35]], y: 306, tam: 116, ate: 14.72, fundo: "claro", destaque: [35] },
  { l: [[36, 37, 38], [39, 40, 41]], y: 262, tam: 112, ate: 16.4, fundo: "claro", destaque: [40, 41] },
  { l: [[42], [43, 44]], y: 262, tam: 112, ate: 17.28, fundo: "misto", destaque: [44] },
  { l: [[45], [46, 47]], y: 1044, tam: 108, ate: 18.82, fundo: "misto", destaque: [47] },
  { l: [[48, 49, 50, 51], [52, 53, 54]], y: 1044, tam: 108, ate: 20.7, fundo: "misto", destaque: [49, 50] },
  { l: [[59, 60], [61, 62, 63, 64]], y: 1238, tam: 102, ate: 24.88, fundo: "claro", destaque: [] },
  { l: [[65, 66], [67]], y: 1238, tam: 102, ate: 26.0, fundo: "claro", destaque: [67] },
  { l: [[68, 69], [70, 71, 72, 73]], y: 1238, tam: 102, ate: 99, fundo: "claro", destaque: [71, 72, 73] },
];

export const criaFilme = (pecas: Pecas, palavras: Palavra[]) => {
  const pt = palavras.map((p) => ({ t: p.t, em: noFilme(p.inicio), fim: noFilme(p.fim) }));
  pt[45].em = Math.max(pt[45].em, T.noite + 0.56); // espera a noite fechar embaixo do texto
  pt[13].em = T.explode + 0.17; // a voz ataca o "ex" antes do que o alinhamento marca
  const G = {
    cb: ladrilho(C.CB, 1500, 1, 0.45), cbLeve: ladrilho(C.CB, 520, 2, 0.4), os: ladrilho(C.OS, 2600, 3, 0.5), osForte: ladrilho(C.OR, 3400, 4, 0.6), azul: ladrilho(C.CB, 3000, 8, 0.6),
  };
  const praga = desenhaPraga();
  const livro = criaLivro3D(pecas.capa, pecas.frasco);

  // disco escuro com pontilhado na borda; e o mostrador completo
  const R0 = 460, [discoCv, dc] = tela(920, 920);
  circ(dc, 460, 460, 458, C.NV);
  pontos(dc, C.CB, 12000, 0.5, 3, 0, 0, 920, 920, (x, y) => { const d = Math.hypot(x - 460, y - 460) / 458; return d > 0.985 ? 0 : Math.max(0, d - 0.6) * 1.15; });
  const [relCv, rc] = tela(920, 920);
  rc.drawImage(discoCv, 0, 0);
  rc.translate(460, 460); rc.scale(458 / RR, 458 / RR); rc.strokeStyle = C.CR; rc.lineWidth = 3; rc.beginPath(); rc.arc(0, 0, RR - 24, 0, 7); rc.stroke();
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30, h = i % 5 === 0, l = h ? 54 : 17;
    rc.lineWidth = h ? 11 : 3; rc.strokeStyle = h ? C.CR : C.BD; rc.beginPath();
    rc.moveTo(Math.sin(a) * (RR - 41), -Math.cos(a) * (RR - 41)); rc.lineTo(Math.sin(a) * (RR - 41 - l), -Math.cos(a) * (RR - 41 - l)); rc.stroke();
  }
  const disco = (c: Ctx, x: number, y: number, rx: number, ry = rx, cv = discoCv) => c.drawImage(cv, x - rx * (R0 / 458), y - ry * (R0 / 458), 2 * rx * (R0 / 458), 2 * ry * (R0 / 458));

  // pedestal em sprite
  const [pedCv, pc] = tela(900, 1000);
  {
    const x = 450; let y = 20;
    const luzD = ladrilho(C.CB, 2600, 11, 0.5), luzE = ladrilho(C.PU, 2200, 12, 0.8);
    for (const [a, h] of [[330, 56], [392, 66], [344, 46], [320, 860]]) {
      const k = (34 * a) / 400;
      const e: P[] = [[x - a, y + k], [x, y], [x, y + h], [x - a, y + h + k]], d: P[] = [[x + a, y + k], [x, y], [x, y + h], [x + a, y + h + k]];
      poli(pc, e, C.BK, 0.8); poli(pc, d, C.PU, 0.8); poli(pc, d, luzD); poli(pc, e, luzE);
      pc.strokeStyle = C.BD; pc.globalAlpha = 0.6; pc.lineWidth = 2.5; pc.beginPath(); pc.moveTo(x - a, y + k); pc.lineTo(x, y); pc.lineTo(x + a, y + k); pc.stroke(); pc.globalAlpha = 1;
      y += h;
    }
  }
  const pedestal = (c: Ctx, y: number) => c.drawImage(pedCv, 540 - 450, y - 20);

  // cacos do mostrador: malha polar com vértices sacudidos
  const rnd = sorteio(7);
  const CEL: P[][] = (() => {
    const raios = [0, 150, 285, RR], n = 12, V: P[][] = raios.map((r, j) => Array.from({ length: n }, (_, i) => {
      const a = ((i + (j === 0 || j === 3 ? 0 : (rnd() - 0.5) * 0.55)) / n) * Math.PI * 2, q = j === 3 || j === 0 ? r : r + (rnd() - 0.5) * 62;
      return [RX + Math.cos(a) * q, RY + Math.sin(a) * q] as P;
    }));
    const o: P[][] = [];
    for (let i = 0; i < n; i += 2) o.push([V[0][0], V[1][i], V[1][i + 1], V[1][(i + 2) % n]]);
    for (let i = 0; i < n; i += 2) o.push([V[1][i], V[2][i], V[2][i + 1], V[2][(i + 2) % n], V[1][(i + 2) % n], V[1][i + 1]]);
    for (let i = 0; i < n; i++) { const m = ((i + 0.5) / n) * Math.PI * 2; o.push([V[2][i], V[3][i], [RX + Math.cos(m) * RR, RY + Math.sin(m) * RR], V[3][(i + 1) % n], V[2][(i + 1) % n]]); }
    return o;
  })();
  const centro = (v: P[]): P => [v.reduce((s, p) => s + p[0], 0) / v.length, v.reduce((s, p) => s + p[1], 0) / v.length];
  // onde cada caco que volta fica suspenso no auge da explosão (longe do texto)
  const PAIRA: P[] = [[128, 1010], [958, 985], [200, 1215], [892, 1230], [985, 1130], [70, 1180], [1000, 1330], [108, 870], [980, 850], [265, 1350], [812, 1362]];
  const ORDEM = [14, 21, 13, 22, 23, 15, 12, 16, 20, 17, 18]; // célula que vira cada faceta: as de fora, as maiores
  const corCaco = [C.CR, C.BL, C.PB, C.BD, C.CB];
  const cacos = CEL.map((pol, i) => {
    const c = centro(pol), f = ORDEM.indexOf(i), a = Math.atan2(c[1] - 1470, c[0] - 540) + (rnd() - 0.5) * 0.5;
    return { pol, c, f, a, eixo: rnd() * 3.14, voltas: 1 + 2 * Math.floor(rnd() * 2), g: (rnd() - 0.5) * 5, d: 1500 + rnd() * 900, cor: corCaco[Math.floor(rnd() * 5)], cor2: corCaco[Math.floor(rnd() * 5)] };
  });
  const pilhaQ = quartos(PILHA), estrelaQ = quartos(ESTRELA);
  const Kp = 0.98;

  // ---------- quadros ----------
  /** Aproximação lenta e contínua de cada plano, em torno de um ponto. */
  const camera = (c: Ctx, x: number, y: number, k: number) => { c.translate(x, y); c.scale(k, k); c.translate(-x, -y); };

  const ponteiro = (c: Ctx, x: number, y: number, a: number, L: number, w: number, col: string, col2: string, cauda: number) => {
    c.save(); c.translate(x, y); c.rotate(a);
    poli(c, [[0, -L], [w, -L * 0.18], [w * 0.6, cauda], [-w * 0.6, cauda], [-w, -L * 0.18]], col); poli(c, [[0, -L], [w, -L * 0.18], [w * 0.6, cauda], [0, cauda]], col2);
    c.restore();
  };

  const minutos = (t: number) => {
    // um salto por tique gravado: recua um nada, bate, passa e assenta; o último o deixa na vertical, e ali ele para
    let m = 18;
    for (const q of T.tiques) m += ASSENTA(clamp((t - q) / 0.13)) * (t > q ? 1 : 0) - 0.12 * pr(t, q - 0.09, q, MACIO) * (t < q ? 1 : 0);
    return m;
  };

  const pilha = (c: Ctx, k: number, cresce: number) => {
    // k = 0 monte de pó, 1 estrela da explosão
    const q = vira(pilhaQ, estrelaQ, k, 24);
    c.save(); camera(c, 540, 1480, cresce);
    if (k > 0.02) circ(c, 540, 1470, 120 * k, C.CR);
    poli(c, q, k > 0.02 ? C.CR : C.BL);
    if (k < 0.5) {
      const s = 1 - k * 2, b = 1530;
      c.save(); c.translate(0, b); c.scale(1, s); c.translate(0, -b);
      const Q = PILHA;
      poli(c, [Q[3], Q[4], Q[5], Q[6], Q[7], Q[8]], C.CR); poli(c, [Q[2], Q[3], Q[8]], C.BD); poli(c, [Q[4], Q[5], [574, 1506]], C.BL);
      c.restore();
    }
    c.restore();
  };

  const FEIXES = [[-150, 13, 0], [-121, 7, 1], [-90, 24, 0], [-57, 6, 2], [-36, 12, 0], [-172, 5, 2], [-10, 5, 1]];
  const feixes = (c: Ctx, t: number) => {
    FEIXES.forEach(([a, w, cor], i) => {
      const ab = ASSENTA(clamp((t - T.explode - 0.02 * i) / 0.4)) * (1 - ENTRA(clamp((t - T.chupa - (i === 2 ? 0.1 : 0.03 * i)) / 0.34)));
      if (ab <= 0) return;
      const ww = w * ab * (1 + 0.05 * (t - T.explode)), g = a + (i === 2 ? 0 : (a + 90) * 0.02 * (t - T.explode));
      const p = (d: number): P => [540 + 2600 * Math.cos((d * Math.PI) / 180), 1470 + 2600 * Math.sin((d * Math.PI) / 180)];
      const v: P[] = [[540, 1470], p(g - ww), p(g + ww)];
      poli(c, v, [C.OR, C.OE, C.OC][cor]); poli(c, v, G.os);
    });
  };

  /** Pote: vértices em q3 (centro x,y e escala) levados até os do quadro 4. */
  const pote = (c: Ctx, x: number, y: number, k: number, q4 = 0, so?: (i: number) => boolean, tampa = 0) => {
    POTE.forEach((f, i) => {
      if (so && !so(i)) return;
      const v = f.q3.map(([a, b], j) => lp([x + a * k, y + (b + (i >= NTAMPA ? tampa : 0)) * k], f.q4[j], q4));
      poli(c, v, f.cor, 1);
    });
  };

  const caco = (c: Ctx, s: (typeof cacos)[number], t: number) => {
    const e = clamp((t - T.explode) / 0.75), sai = SAI(e), lento = Math.max(0, t - T.explode - 0.3);
    if (s.f < 0) {
      const d = s.d * (0.9 * sai) + 260 * lento, x = s.c[0] + Math.cos(s.a) * d, y = s.c[1] + Math.sin(s.a) * d * 1.1;
      if (x < -260 || x > 1340 || y < -260 || y > 2180) return;
      desenhaCaco(c, s, [x, y], s.g * sai + s.g * 0.15 * lento, sai * s.voltas * Math.PI * 1.02 + lento * 0.5, s.pol.map(([a, b]) => [a - s.c[0], b - s.c[1]] as P), s.cor);
      return;
    }
    const chega = s.f >= NTAMPA ? 10.3 + (s.f - NTAMPA) * 0.05 : T.cacos[s.f], parte = chega - 0.72;
    const alvoF = POTE[s.f], base = grupoPote(t), alvo = alvoF.q3.map(([a, b]) => [base.x + a * base.k, base.y + (b + (s.f >= NTAMPA ? tampaAlta(t) : 0)) * base.k] as P), ca = centro(alvo);
    const paira = PAIRA[s.f], fora: P = [Math.cos(s.a) * 40 * lento, Math.sin(s.a) * 40 * lento];
    // enquanto não chega a vez, ele gira em redemoinho em volta do pote (nada fica boiando)
    const tau = Math.max(0, t - T.chupa), ang = -0.95 * (tau < 0.5 ? tau * tau : tau - 0.25), raio = Math.hypot(paira[0] - 540, paira[1] - 1180), apr = lerp(1, Math.min(1, 400 / raio), pr(t, T.chupa, T.chupa + 0.9, VAIVEM)) * (1 - 0.05 * tau), roda = ([x, y]: P): P => { const X = (x - 540) * apr, Y = (y - 1180) * apr; return [540 + X * Math.cos(ang) - Y * Math.sin(ang), 1180 + X * Math.sin(ang) + Y * Math.cos(ang)]; };
    const p0: P = lp(s.c, roda(paira), sai);
    const pos: P = [p0[0] + fora[0] * (1 - pr(t, parte, chega, MACIO)), p0[1] + fora[1] * (1 - pr(t, parte, chega, MACIO)) - Math.sin(sai * Math.PI) * 70];
    const u = clamp((t - parte) / (chega - parte)), k = u ** 1.9; // volta acelerando e encaixa
    const arco = Math.sin(k * Math.PI) * (ca[0] < pos[0] ? 1 : -1) * 90;
    const p: P = [lerp(pos[0], ca[0], k) + arco * 0.25, lerp(pos[1], ca[1], k) - Math.abs(arco)];
    const giro = (s.g * 0.6 * sai + 0.5 * lento * Math.sign(s.g)) * (1 - k), fi = lerp(sai * Math.PI * 0.86 + 0.11 * lento, Math.PI, k);
    const loc = s.pol.map(([a, b]) => [(a - s.c[0]) * lerp(1, 0.86, sai), (b - s.c[1]) * lerp(1, 0.86, sai)] as P);
    const pol = k > 0 ? vira(quartos(loc), quartos(alvo.map(([a, b]) => [a - ca[0], b - ca[1]] as P)), k, 16) : loc;
    if (u >= 1) return; // já é faceta do pote
    desenhaCaco(c, s, p, giro, fi, pol, alvoF.cor, k);
  };
  const desenhaCaco = (c: Ctx, s: (typeof cacos)[number], p: P, giro: number, fi: number, pol: P[], cor: string, liso = 0) => {
    const q = Math.cos(fi);
    c.save(); c.translate(p[0], p[1]); c.rotate(giro); c.rotate(s.eixo); c.scale(Math.max(0.04, Math.abs(q)), 1); c.rotate(-s.eixo);
    if (q > 0) { c.save(); traca(c, pol); c.clip(); c.drawImage(relCv, RX - s.c[0] - RR * (R0 / 458), RY - s.c[1] - RR * (R0 / 458), 2 * RR * (R0 / 458), 2 * RR * (R0 / 458)); c.restore(); }
    else {
      poli(c, pol, cor, 0.8);
      const n = pol.length, meia = pol.slice(0, Math.floor(n / 2) + 1), m = centro(pol);
      poli(c, [m, ...meia], mistura(s.cor2 === cor ? C.BD : s.cor2, cor, liso), 0.6);
    }
    c.restore();
  };

  const tampaAlta = (t: number) => -150 * (1 - PESO(clamp((t - T.tampa + 0.26) / 0.42)));
  /** Pedestal e pote juntos: a câmera sobe e recua para a cidade entrar. */
  const grupo = (t: number) => {
    const u = pr(t, T.cidade, T.cidade + 0.85, VAIVEM), r = PESO(clamp((t - T.racha) / 0.5)) * (t > T.racha ? 1 : 0);
    const a = pr(t, T.iris, T.iris + 0.75, VAIVEM);
    return { k: lerp(lerp(1, 0.84, a), 0.7, u), y: lerp(lerp(PLY, 1402, a), 1250, u) + 24 * r };
  };
  const luaY = (t: number) => lerp(lerp(RY, 990, pr(t, T.iris, T.iris + 0.75, VAIVEM)), 890, pr(t, T.cidade, T.cidade + 0.85, VAIVEM));
  const luaR = (t: number) => lerp(RR + 22, RR, pr(t, T.cidade, T.cidade + 0.85, VAIVEM));
  const grupoPote = (t: number) => { const g = grupo(t); return { x: 540, y: g.y + (8 - 206 * Kp) * g.k, k: Kp * g.k }; };

  const cidade = (c: Ctx, t: number) => {
    const o = t > T.racha ? ASSENTA(clamp((t - T.racha) / 0.5)) : 0, mais = clamp((t - T.racha - 0.4) / 1.2) * 0.28, a = o + mais;
    const B: { v: P[]; dx: number; dy: number; g: number; px: number }[] = [
      { v: [[-300, 900], RACHA[0][0], ...RACHA[0].slice(1), [-300, 2060]], dx: -30, dy: 12, g: -0.062, px: 120 },
      { v: [...RACHA[0], ...[...RACHA[1]].reverse()], dx: 0, dy: 52, g: 0.008, px: 540 },
      { v: [[1400, 900], RACHA[1][0], ...RACHA[1].slice(1), [1400, 2060]], dx: 32, dy: 6, g: 0.07, px: 940 },
    ];
    // luz que abre a cidade: enche o vão entre um bloco e outro e escapa para cima numa ponta
    const leva = (b: (typeof B)[number], [x, y]: P): P => { const g = b.g * a, X = x - b.px, Y = y - 1980; return [b.px + b.dx * a + X * Math.cos(g) - Y * Math.sin(g), 1980 + b.dy * a + X * Math.sin(g) + Y * Math.cos(g)]; };
    if (a > 0) RACHA.forEach((r, i) => {
      const lado = i ? 1 : -1, v = r.slice(3), e = v.map((p) => leva(B[i], p)), d = v.map((p) => leva(B[i + 1], p));
      const boca = lp(e[0], d[0], 0.5), larg = Math.max(26, Math.abs(d[0][0] - e[0][0]) / 2 + 4), sobe = pr(t, T.racha, T.racha + 0.24);
      const pol: P[] = [[boca[0] + lado * 60 * a, lerp(boca[1], 640 + i * 80, sobe)], [boca[0] + larg, boca[1]], ...d.map(([x, y]) => [x + 5, y] as P), ...e.reverse().map(([x, y]) => [x - 5, y] as P), [boca[0] - larg, boca[1]]];
      poli(c, pol, C.OR); poli(c, pol, G.os);
    });
    for (const b of B) {
      c.save(); c.translate(b.px + b.dx * a, 1980 + b.dy * a); c.rotate(b.g * a); c.translate(-b.px, -1980);
      if (a > 0) { traca(c, b.v); c.clip(); }
      praga.forEach((cv, i) => {
        const e = lerp(760 + i * 60, 0, pr(t, T.cidade + 0.04 + i * 0.09, T.cidade + 0.74 + i * 0.09, ASSENTA));
        if (e < 1050) c.drawImage(cv, PX, PY + e);
      });
      c.restore();
    }
    // telhas que saltam das duas fendas e caem
    if (a > 0) {
      const r = sorteio(91);
      for (let i = 0; i < 16; i++) {
        const f = RACHA[i % 2], u = t - T.racha - r() * 0.08, x = f[2][0] + (r() - 0.5) * 70 + (r() - 0.5) * 520 * u, y = 1330 + r() * 130 - (520 + r() * 420) * u + 1150 * u * u, s = 9 + r() * 15, g = r() * 6 + (r() - 0.5) * 14 * u;
        if (u < 0 || y > 1960) { r(); continue; }
        c.save(); c.translate(x, y); c.rotate(g); poli(c, [[-s, s * 0.4], [0, -s * 0.8], [s, s * 0.5]], i % 3 ? C.N2 : C.PU2); c.restore();
      }
    }
  };

  // atos -------------------------------------------------
  const ato1 = (c: Ctx, t: number) => {
    // relógio, explosão, pote, lua, cidade
    const g = grupo(t), lento = 1 + 0.045 * pr(t, -FOLGA, T.explode, MACIO) - 0.045 * pr(t, T.explode, T.explode + 0.3) + 0.06 * pr(t, T.explode + 0.3, T.iris, MACIO) - 0.06 * pr(t, T.iris, T.iris + 0.7, VAIVEM) + 0.025 * pr(t, T.racha, T.entra, MACIO);
    c.save();
    const treme = t > T.explode ? 15 * Math.exp(-(t - T.explode) * 7) * Math.cos((t - T.explode) * 62) : 0, treme2 = t > T.racha ? 13 * Math.exp(-(t - T.racha) * 6) * Math.cos((t - T.racha) * 55) : 0;
    c.translate(treme * 0.6 + treme2, treme);
    // mergulho no pote
    const z = pr(t, T.entra, T.dentro, (k) => k ** 2.6), gp = grupoPote(t);
    camera(c, 540, 1240, lento);
    if (z > 0) { const alvo = 6.2 / (gp.k * lento), k = Math.exp(Math.log(alvo) * z), fy = gp.y + 15 * gp.k, yy = lerp(fy, 1240 + (960 - 1240) / lento, z); c.translate(540, yy); c.scale(k, k); c.translate(-540, -fy); }

    if (t < T.explode) {
      const ap = pr(t, T.toca, T.explode, ENTRA) * 0.045; // o mostrador se encolhe antes do golpe
      const m = minutos(t), am = (m * 6 * Math.PI) / 180, ah = ((300 + m * 0.5) * Math.PI) / 180;
      c.save(); camera(c, RX, RY, 1 - ap);
      disco(c, RX, RY, RR, RR, relCv);
      c.restore();
      pilha(c, 0, 1 - ap * 1.5); pedestal(c, PLY);
      ponteiro(c, RX, RY, ah, 232, 23, C.CR, "#CCC4BC", 60);
      const est = 476 + 30 * pr(t, T.toca - 0.22, T.toca, ENTRA);
      ponteiro(c, RX, RY, am, est, 17, C.OR, C.OS, 88);
      circ(c, RX, RY, 25, C.OR); circ(c, RX, RY, 9, C.NV);
    } else {
      // a onda escura é o próprio mostrador que toma a tela; na volta ela se fecha e é a lua
      const fecha = pr(t, T.iris, T.iris + 0.75, VAIVEM), rOnda = lerp(lerp(RR * 0.955, 2300, pr(t, T.explode, T.explode + 0.26, (k) => k ** 1.5)), luaR(t), fecha);
      const ly = luaY(t);
      const rL = rOnda;
      if (rL > 460) circ(c, RX, ly, rL, C.NV); else disco(c, RX, ly, rL);
      if (t < T.chupa + 0.75) { c.save(); c.beginPath(); c.arc(RX, ly, rL, 0, 7); c.clip(); c.translate(540, g.y); c.scale(g.k, g.k); c.translate(-540, -PLY); feixes(c, t); c.restore(); }
      // ponteiros e cacos arremessados
      const v = t - T.explode;
      if (v < 1.2) {
        ponteiro(c, 640 + 1500 * v, RY + 60 - 1500 * v, 3.4 + 7 * v, 300, 17, C.CR, "#CCC4BC", 60);
        ponteiro(c, 470 - 1700 * v, RY - 1000 * v, 3.1 - 9 * v, 476, 17, C.OR, C.OS, 88);
      }
      const noGrupo = (f: () => void) => { c.save(); c.translate(540, g.y); c.scale(g.k, g.k); c.translate(-540, -PLY); f(); c.restore(); };
      cacos.forEach((s) => s.f < 0 && caco(c, s, t));
      const est = SAI(clamp(v / 0.3)) * (1 - pr(t, T.chupa + 0.15, T.chupa + 0.6, VAIVEM));
      noGrupo(() => pilha(c, est, 1 + 0.12 * Math.exp(-v * 5) - 0.12 * est * clamp(v / 2.6)));
      const pronto = (i: number) => (i >= NTAMPA ? t >= 10.3 + (i - NTAMPA) * 0.05 : t >= T.cacos[i]);
      pote(c, gp.x, gp.y, gp.k, 0, pronto, tampaAlta(t));
      cacos.forEach((s) => s.f >= 0 && caco(c, s, t));
      noGrupo(() => pedestal(c, PLY));
      if (t > T.cidade) cidade(c, t);
    }
    c.restore();
  };

  const silaba = (t: number) => {
    let b = 0;
    for (const [i, n] of [[36, 2], [37, 2], [38, 2], [40, 3], [41, 3]]) { const u = (t - pt[i].em) / (pt[i].fim - pt[i].em); if (u > 0 && u < 1) b = Math.abs(Math.sin(u * n * Math.PI)); }
    return b;
  };
  const grRosto = (() => {
    const f = (cor: string, sem: number) => { const [cv, c] = tela(620, 1500); pontos(c, cor, 30000, 0.7, sem, 0, 0, 620, 1500, (x) => Math.max(0, 1 - x / 430)); return cv; };
    return [f(C.OR, 5), f(C.CB, 6)];
  })();

  const ato2 = (c: Ctx, t: number) => {
    // dentro do pote: as paredes viram perfis
    const k = pr(t, T.dentro, T.rostos, SAI), kp = pr(t, T.dentro, T.rostos + 0.1, VAIVEM), leva = pr(t, T.leva - 0.1, T.leva + 0.4, VAIVEM), ant = pr(t, T.leva - 0.14, T.leva + 0.1, MACIO) * (1 - pr(t, T.leva + 0.1, T.leva + 0.5, MACIO));
    c.save();
    camera(c, 540, 1100, 1 + 0.035 * pr(t, T.rostos, T.leva, MACIO));
    const solto = pr(t, T.leva - 0.12, T.leva + 0.3, VAIVEM), some = pr(t, T.leva + 0.04, T.leva + 0.62, (k) => k ** 2.2);
    if (some < 1) { c.save(); c.translate(540 - 22 * ant + 780 * some, 1240); c.rotate(-0.05 * ant + 0.12 * some); c.translate(-540, -1240); if (solto > 0) pote(c, 540, 1130, 1.18, 1 - solto); else pote(c, 540, 960 - 15 * 6.2, 6.2, kp); c.restore(); }
    const perto = 14 * pr(t, pt[40].em, pt[41].fim, MACIO);
    const esq = suave(rosto(k, silaba(t)), k), dir = suave(rosto(k, 0), k);
    const dx1 = -34 * leva, dx2 = 34 * leva - perto * (1 - leva);
    // o segredo sai da boca de um e entra no outro
    const r = sorteio(17);
    for (let i = 0; i < 18; i++) {
      const u = (t - pt[37].em - i * 0.05) / 0.62, a = r(), b = r(), s = 12 + r() * 11;
      if (u <= 0 || u >= 1) continue;
      const w = VAIVEM(u), x = lerp(384, 716, w), y = 1112 - Math.sin(w * Math.PI) * (50 + 70 * a) + (b - 0.5) * 34;
      c.save(); c.translate(x, y); c.rotate(a * 6 + u * 4); poli(c, [[-s, 0], [0, -s * 0.55], [s, 0]], C.OR); poli(c, [[-s, 0], [0, s * 0.55], [s, 0]], C.OE); c.restore();
    }
    for (const [v, dx, m, cor, gr] of [[esq, dx1, false, C.OE, grRosto[0]], [dir, dx2, true, C.NV, grRosto[1]]] as const) {
      c.save(); if (m) { c.translate(1080, 0); c.scale(-1, 1); c.translate(-dx, 0); } else c.translate(dx, 0);
      traca(c, [[-700, v[0][1]], ...v, [478, 2300], [-700, 2300]]); c.fillStyle = cor; c.fill(); c.clip();
      c.drawImage(gr, lerp(-420, 0, k), 530); c.restore();
    }
    c.restore();
  };

  const vulto = (c: Ctx, x: number, y: number, k: number, tipo: "coco" | "quepe" | "coroa", col: string) => {
    const q = (L: P[]): P[] => L.map(([a, b]) => [x + a * k, y + b * k]);
    const lit = C.CB;
    poli(c, q([[-190, 700], [-176, 190], [-110, 120], [-50, 96], [-48, 40], [48, 40], [50, 96], [110, 120], [176, 190], [190, 700]]), col);
    poli(c, q([[48, 40], [50, 96], [110, 120], [176, 190], [190, 700], [170, 700], [158, 200], [100, 136], [38, 108]]), lit);
    circ(c, x, y, 64 * k, col, 64 * 1.18 * k);
    if (tipo === "coco") {
      c.beginPath(); c.arc(x, y - 36 * k, 70 * k, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill();
      c.beginPath(); c.arc(x, y - 36 * k, 70 * k, -1.15, 0); c.arc(x, y - 36 * k, 63 * k, 0, -1.15, true); c.closePath(); c.fillStyle = lit; c.fill();
      poli(c, q([[-108, -34], [108, -34], [96, -20], [-96, -20]]), col); poli(c, q([[-108, -34], [108, -34], [107, -29], [-107, -29]]), lit);
    }
    if (tipo === "quepe") { poli(c, q([[-96, -92], [0, -122], [96, -92], [74, -44], [-74, -44]]), col); poli(c, q([[-96, -92], [0, -122], [96, -92], [0, -114]]), lit); poli(c, q([[-74, -44], [74, -44], [72, -28], [-72, -28]]), "#B9683F"); poli(c, q([[-72, -28], [72, -28], [84, -10], [-84, -10]]), col); }
    if (tipo === "coroa") { poli(c, q([[-66, -40], [-80, -120], [-40, -84], [0, -136], [40, -84], [80, -120], [66, -40]]), C.OR); poli(c, q([[0, -136], [40, -84], [80, -120], [66, -40], [0, -40]]), C.OS); }
  };

  const prokop = (c: Ctx, sy: number) => {
    c.save(); c.translate(DISCO.x, discoEm(ultimo).y + 6); c.scale(1.02, 1.02 * sy);
    // pernas e sapatos
    poli(c, [[-46, -60], [-6, -60], [-10, -12], [-12, 0], [-66, 0], [-62, -12], [-40, -18]], C.NV); poli(c, [[6, -60], [48, -60], [44, -18], [66, -10], [70, 0], [14, 0], [10, -12]], C.NV);
    // cabeça baixa, gola levantada
    poli(c, [[-13, -360], [16, -360], [20, -330], [-16, -330]], C.NV);
    c.save(); c.translate(3, -388); c.rotate(0.08); circ(c, 0, 0, 27, C.NV, 34); poli(c, [[8, -32], [22, -21], [27, 0], [22, 20], [10, 33], [12, 6]], C.CB); c.restore();
    poli(c, CABELO, C.NV); poli(c, SOBRETUDO, C.NV); poli(c, LUZ_CASACO, C.N2);
    poli(c, [[66, -314], [84, -290], [96, -240], [102, -194], [94, -166], [86, -176], [88, -236], [74, -288], [58, -314]], C.CB);
    poli(c, [[78, -100], [92, -50], [80, -46], [68, -104]], C.CB);
    poli(c, [[-30, -346], [-22, -368], [0, -322], [-10, -300]], C.N3); poli(c, [[32, -346], [26, -368], [0, -322], [14, -298]], C.CB);
    // abertura do casaco, botões, bolsos
    c.strokeStyle = C.CB; c.lineWidth = 2.4; c.lineJoin = "round"; c.beginPath(); c.moveTo(2, -318); c.lineTo(8, -210); c.lineTo(-2, -40); c.stroke();
    c.beginPath(); c.moveTo(-84, -152); c.lineTo(-52, -164); c.moveTo(78, -156); c.lineTo(50, -168); c.stroke();
    for (const y of [-262, -222, -182]) circ(c, 18, y, 3.6, C.BD);
    c.restore();
  };
  let ultimo = 0;
  const discoEm = (t: number) => { const u = pr(t, T.sobe, T.varre + 0.06, VAIVEM), as = 1 + 0.03 * Math.sin(Math.PI * clamp((t - T.varre) / 0.3)); return { x: 540, y: lerp(DISCO.y, CIRC.y, u), rx: lerp(DISCO.rx, 430, u) * as, ry: lerp(DISCO.ry, 430, u) * as, u }; };

  const ato3 = (c: Ctx, t: number) => {
    // a noite toma a tela; o creme que sobra se fecha e é o disco de luz; o rosto laranja vira o feixe
    const u = pr(t, T.noite, T.noite + NOITE), ul = pr(t, T.noite + 0.03, T.noite + NOITE - 0.02, VAIVEM);
    c.fillStyle = C.NV; c.fillRect(-200, -200, 1480, 2320); c.fillStyle = G.cbLeve; c.fillRect(0, 0, W, H);
    c.save();
    camera(c, 540, 905, 1 + 0.05 * pr(t, T.homem, T.sobe, MACIO) * (1 - pr(t, T.sobe, T.varre, MACIO)));
    const d = discoEm(t);
    // feixe: rosto → luz → faixa que vai varrer
    const v = suave(rosto(1, 0), 1).map(([x, y]) => [540 + (x - 34 - 540) * 1.035, 1100 + (y - 1100) * 1.035] as P);
    const R: P[][] = [[[-60, v[0][1]], ...v.slice(0, 21)], v.slice(20), [v[v.length - 1], [478, 2060], [-60, 2060]], [[-60, 2060], [-60, v[0][1]]]];
    const Lz: P[][] = [[LUZ[0], LUZ[1]], [LUZ[1], LUZ[2]], [LUZ[2], LUZ[3]], [LUZ[3], LUZ[0]]];
    if (ul >= 1) faixa(c, t);
    if (u < 1) {
      const { rx: ex, ry: ey, y: yy } = irisNoite(t), foge = 640 * pr(t, T.noite + 0.02, T.noite + 0.42, (k) => k ** 1.8);
      const naIris = (f: () => void) => { c.save(); c.beginPath(); c.ellipse(540, yy, ex, ey, 0, 0, 7); c.clip(); f(); c.restore(); };
      circ(c, 540, yy, ex, C.CR, ey);
      const q = ul < 1 ? vira(R, Lz, ul, 40) : LUZ;
      poli(c, q, mistura(C.OE, C.OR, ul)); c.save(); traca(c, q); c.clip(); c.globalAlpha = ul; c.fillStyle = G.os; c.fillRect(-60, -60, 1200, 2100); c.globalAlpha = 1 - ul; c.drawImage(grRosto[0], -54, 510, 642, 1553); c.restore();
      // o pé do feixe se recolhe para cima até sobrar só o que ilumina o disco
      const pe = pr(t, T.noite + 0.18, T.noite + 0.54, VAIVEM);
      naIris(() => { c.fillStyle = C.CR; c.fillRect(-100, lerp(2080, yy - ey - 4, pe), 1280, 4000); });
      // o colega sai de lado, pela sombra
      if (foge < 640) naIris(() => {
        c.translate(1080 + foge, 0); c.scale(-1, 1);
        traca(c, [[-900, v[0][1]], ...v, [478, 2060], [-900, 2060]]); c.fillStyle = C.NV; c.fill(); c.clip(); c.drawImage(grRosto[1], -54, 510, 642, 1553);
      });
    } else circ(c, d.x, d.y, d.rx, C.CR, d.ry);
    const cruza = pr(t, T.varre - 0.2, T.varre, ENTRA);
    const depois = () => { if (cruza > 0) { const a = giroFeixe(t); c.save(); c.translate(540, d.y); c.rotate(a); c.beginPath(); c.rect(-2600, -600, lerp(2170, 5200, cruza), 1200); c.clip(); c.rotate(-a); c.translate(-540, -d.y); faixa(c, t); c.restore(); } };
    // Prokop se levanta da própria sombra
    const deita = 1 - pr(t, T.sobe, T.varre - 0.1, (k) => 1 - Math.cos((k * Math.PI) / 2)), s = pr(t, T.homem - 0.22, T.homem, SAI) * deita, h = ASSENTA(clamp((t - T.homem) / 0.5)) * (t > T.homem ? 1 : 0) * deita;
    if (s > 0) poli(c, [[500, d.y], [582, d.y], [582 - 200 * s, d.y + 78 * s], [500 - 168 * s, d.y + 66 * s]], C.NV);
    ultimo = t;
    if (t > T.sobe) circ(c, d.x, d.y, 40 * pr(t, T.sobe + 0.04, T.sobe + 0.24, MACIO), C.NV); // visto de cima, ele é só um ponto escuro no centro do disco
    if (h > 0.01) prokop(c, h);
    depois();
    c.restore();
    // quem quer a fórmula
    const some = ENTRA(clamp((t - T.sobe + 0.06) / 0.4)), junta = 22 * pr(t, pt[49].em, T.sobe, MACIO);
    const V: [number, number, number, "coco" | "quepe" | "coroa", string][] = [[170, 1478, 1.15, "coco", C.BK], [910, 1470, 1.15, "quepe", C.BK], [540, 1600, 1.3, "coroa", "#1C1826"]];
    V.forEach(([x, y, k, tipo, cor], i) => {
      const e = pr(t, T.chapeus[i], T.chapeus[i] + 0.5, ASSENTA);
      if (e > 0 && some < 1) vulto(c, x + (i === 0 ? junta : i === 1 ? -junta : 0), y + 640 * (1 - e) + 700 * some - (i === 2 ? junta * 0.6 : 0), k, tipo, cor);
    });
  };

  const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const mistura = (a: string, b: string, k: number) => { const p = hex(a), q = hex(b); return `rgb(${p.map((v, i) => Math.round(lerp(v, q[i], k))).join(",")})`; };

  /** O feixe em todas as fases: luz de cima (ato 3), ponteiro que varre e inverte a tela, feixe da capa. */
  const giroFeixe = (t: number) => lerp(EIXO0, EIXO1, pr(t, T.varre, T.varreu, (k) => (k < 0.5 ? 8 * k ** 4 : 1 - (-2 * k + 2) ** 3 / 2)));
  const faixa = (c: Ctx, t: number, solta = 0) => {
    const a = giroFeixe(t), u = pr(t, T.sobe + 0.1, T.varre + 0.04, VAIVEM), d = discoEm(Math.min(t, T.varre + 0.06));
    const eixoY = lerp(d.y, cy(1656), pr(t, T.varreu - 0.2, T.varreu + 0.14, SAI)) - 222 * solta;
    const cs = Math.cos(a), sn = Math.sin(a), L = 91;
    const ponta = lerp(1700, -98, pr(t, T.frasco + 0.02, T.frasco + 0.3, VAIVEM)); // recolhe para trás do frasco
    const loc = (s: number, n: number): P => [540 + cs * s - sn * n, eixoY + sn * s + cs * n];
    const F: P[] = [loc(-1700, L), loc(-1700, -L), loc(ponta, -L), loc(ponta, L)];
    const q = LUZ.map((p, i) => lp(p, F[i], u));
    poli(c, q, C.OR);
    c.save(); c.translate(540, eixoY); c.rotate(a); c.translate(-540, -eixoY); c.beginPath(); c.restore();
    poli(c, q, G.os);
  };

  const peca = (c: Ctx, nome: keyof typeof RECORTES, dy = 0) => { const [x, y, w, h] = RECORTES[nome]; c.drawImage(pecas[nome as keyof Pecas], cx(x), cy(y) + dy, w * KC, h * KC); if (dy < 0) c.drawImage(pecas[nome as keyof Pecas], 0, h - 4, w, 3, cx(x), cy(y + h) + dy - 1, w * KC, -dy + 2); };
  const letras = (c: Ctx, nome: "titulo" | "autor", L: number[][], t0: number, passo: number) => (t: number) => {
    const [x0, y0, , h] = RECORTES[nome];
    L.forEach(([a, b], i) => {
      const k = pr(t, t0 + i * passo, t0 + i * passo + 0.34, ASSENTA);
      if (k <= 0) return;
      c.save(); c.beginPath(); c.rect(cx(a) - 1, cy(y0) - 12, (b - a) * KC + 2, h * KC + 14); c.clip();
      c.drawImage(pecas[nome], a - x0, 0, b - a, h, cx(a), cy(y0) + (1 - k) * (h * KC + 16), (b - a) * KC, h * KC); c.restore();
    });
  };

  const chao = (c: Ctx, x: number, b: number, L: number, s: number) => {
    if (L < 1) return;
    c.save(); c.globalAlpha = 0.3; poli(c, [[x - L - 40 * s, b - 14 * s], [x + L, b - 4 * s], [x + L + 190 * s, b + 9 + 25 * s], [x - L + 90 * s, b + 9 + 31 * s]], "#0A161D"); c.restore();
  };

  const ato4 = (c: Ctx, t: number) => {
    const a = giroFeixe(t), gira = a - EIXO0, d = discoEm(t), perto = 1 + 0.045 * pr(t, T.assentou - 0.2, naCena(DURACAO), MACIO);
    const assenta = pr(t, T.varreu - 0.1, T.varreu + 0.3, SAI), so = pr(t, T.solta, T.assentou, VAIVEM);
    const ry = lerp(lerp(d.ry, CIRC.ry, assenta), 430, so), cyy = lerp(d.y, CIRC.y, assenta) - 222 * so;
    if (gira < Math.PI) {
      // lado ainda não varrido: noite com disco de luz
      c.fillStyle = C.NV; c.fillRect(0, 0, W, H); c.fillStyle = G.cbLeve; c.fillRect(0, 0, W, H); circ(c, d.x, d.y, d.rx, C.CR, d.ry);
      c.save(); c.beginPath();
      for (const s of [0, Math.PI]) { c.moveTo(d.x, d.y); c.arc(d.x, d.y, 2600, EIXO0 + s, EIXO0 + s + gira); c.closePath(); }
      c.clip();
    } else c.save();
    c.fillStyle = C.CR; c.fillRect(0, 0, W, H); camera(c, 540, 748, perto); disco(c, d.x, cyy, d.rx, ry);
    c.restore();
    const livroFora = t >= T.solta;
    c.save(); camera(c, 540, 748, perto);
    faixa(c, t, so);
    if (livroFora) {
      const g = pr(t, T.solta, T.assentou + 0.1, SAI), esp = pr(t, T.solta - 0.02, T.solta + 0.45, SAI), giro = 0.6 * ASSENTA(clamp((t - T.solta) / 1.0)) - 0.27 * pr(t, T.assentou - 0.1, T.acorde - 0.45, MACIO) + 0.06 * pr(t, T.acorde - 0.62, T.acorde - 0.3, MACIO) - 0.2 * ASSENTA(clamp((t - T.acorde + 0.02) / 0.5)) * (t > T.acorde - 0.02 ? 1 : 0);
      // a última peça da capa: a rolha vem de fora, em arco, e encaixa no acorde; o livro recebe o golpe e assenta
      const ur = clamp((t - T.acorde + 0.72) / 0.72), vai = 1 - ur ** 1.7, cai = 1 - pr(ur, 0.8, 1, ENTRA), rolha = ur >= 1 ? undefined : ur <= 0 ? null : { x: 900 * vai, y: 26 * cai - 90 * Math.sin(Math.PI * vai), z: 30 * cai + 420 * vai, giro: -0.9 * vai, tomba: -2.8 * vai }, soco = t > T.acorde ? 9 * Math.exp(-(t - T.acorde) * 11) * Math.sin((t - T.acorde) * 34) : 0;
      const sm = lerp(1, 0.545, pr(t, T.solta, T.solta + 0.72, VAIVEM)), yy = lerp(CY0 + LH / 2, 748, pr(t, T.solta, T.solta + 0.72, VAIVEM)), xx = 540 + 14 * g;
      // sombra no chão, chapada como tudo mais
      chao(c, xx, yy + (LH / 2) * sm, LW * sm * 0.5 * Math.cos(giro), g);
      c.drawImage(livro.pinta(xx, yy + soco, sm, giro, 0.035 * g, esp, rolha), 0, 0);
      c.restore();
      return;
    }
    chao(c, 540, CY0 + LH, (LW / 2) * pr(t, T.pedestal - 0.12, T.pedestal + 0.3, SAI), 0);
    // a capa se monta: tudo dentro do retângulo dela
    c.save(); c.beginPath(); c.rect(0, 0, W, CY0 + LH); c.clip();
    const eP = pr(t, T.pedestal, T.pedestal + 0.46, ASSENTA), eC = pr(t, T.pedestal + 0.2, T.pedestal + 0.66, ASSENTA), eD = pr(t, T.pedestal + 0.28, T.pedestal + 0.78, ASSENTA);
    peca(c, "cidade-e", 170 * (1 - eC)); peca(c, "cidade-d", 270 * (1 - eD));
    const pf = RECORTES.frasco;
    for (const v of VIDRO) {
      const k = clamp((t - T.frasco - v.em) / 0.4);
      if (k <= 0) continue;
      const e = SAI(k), m = centro(v.pol), X = cx(m[0]), Y = cy(m[1]), r = 1 - e, arco = Math.sin(e * Math.PI) * 60;
      c.save(); c.translate(X + v.de[0] * 1.35 * r + arco * Math.sign(-v.de[1]), Y + v.de[1] * 1.35 * r); c.rotate(v.giro * 1.6 * r); c.translate(-X, -Y);
      traca(c, v.pol.map(([x, y]) => [cx(x), cy(y)] as P)); if (k < 1) c.clip(); else { c.beginPath(); c.rect(cx(Math.min(...v.pol.map((p) => p[0]))), cy(Math.min(...v.pol.map((p) => p[1]))), 0, 0); traca(c, v.pol.map(([x, y]) => [cx(x), cy(y)] as P)); c.clip(); }
      c.drawImage(pecas.frasco, cx(pf[0]), cy(pf[1]), pf[2] * KC, pf[3] * KC); c.restore();
    }
    if (t > T.frasco + 0.82) { const f = 334; c.drawImage(pecas.frasco, 0, f, pf[2], pf[3] - f, cx(pf[0]), cy(pf[1] + f), pf[2] * KC, (pf[3] - f) * KC); } // ainda sem a rolha: ela só chega no acorde final
    if (eP > 0) peca(c, "pedestal", 560 * (1 - eP));
    letras(c, "titulo", LETRAS_T, T.titulo, 0.05)(t);
    letras(c, "autor", LETRAS_A, noFilme(palavras[57].inicio) - 0.1, 0.03)(t);
    const kr = pr(t, 22.72, 23.0, ASSENTA);
    if (kr > 0) { const [x, y, w, h] = RECORTES.romance; c.save(); c.beginPath(); c.rect(cx(x), cy(y) - 6, w * KC, h * KC + 6); c.clip(); peca(c, "romance", 50 * (1 - kr)); c.restore(); }
    // filete dourado
    const kf = pr(t, 22.1, 23.0, VAIVEM), x0 = cx(39.5), x1 = cx(1667.5), y0 = cy(39.5), y1 = cy(2520.5);
    if (kf > 0) {
      c.strokeStyle = "#B78958"; c.lineWidth = 1.7; const per = (x1 - x0 + y1 - y0) * kf;
      const anda = (v: P[]) => { c.beginPath(); c.moveTo(v[0][0], v[0][1]); let r = per; for (let i = 1; i < v.length && r > 0; i++) { const l = Math.hypot(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]), f = Math.min(1, r / l), p = lp(v[i - 1], v[i], f); c.lineTo(p[0], p[1]); r -= l; } c.stroke(); };
      anda([[x0, y0], [x1, y0], [x1, y1]]); anda([[x1, y1], [x0, y1], [x0, y0]]);
    }
    c.restore();
    c.restore();
  };

  // ---------- texto ----------
  const [medeCv, medeC] = tela(8, 8);
  void medeCv;
  const fonte = (n: number) => `700 ${n}px "Cormorant Garamond"`;
  const layout = BLOCOS.map((b) => {
    medeC.font = fonte(b.tam);
    const lar = b.l.map((l) => medeC.measureText(l.map((i) => pt[i].t).join(" ")).width), tam = b.tam * Math.min(1, 800 / Math.max(...lar));
    medeC.font = fonte(tam);
    const itens = b.l.flatMap((l, n) => { let x = 540 - medeC.measureText(l.map((i) => pt[i].t).join(" ")).width / 2; return l.map((i) => { const o = { i, x, y: b.y + tam * (0.82 + n * 0.96), w: medeC.measureText(pt[i].t).width }; x += o.w + medeC.measureText(" ").width; return o; }); });
    return { ...b, tam, itens, de: b.inteiro ? -1 : pt[b.l[0][0]].em - 0.08 };
  });
  layout.forEach((b, i) => { const z = layout[i + 1]; if (z) b.ate = Math.min(b.ate, z.de - 0.14); }); // sai inteira antes de a próxima entrar
  const texto = (c: Ctx, t: number) => {
    const b = layout.find((x) => t >= x.de && t < x.ate + 0.14);
    if (b) {
      const pinta = (cor: string, dest: string) => {
        c.font = fonte(b.tam); c.textBaseline = "alphabetic"; c.textAlign = "left";
        for (const o of b.itens) {
          const k = b.inteiro ? 1 : pr(t, pt[o.i].em - 0.08, pt[o.i].em + 0.14, SAI), s = ENTRA(clamp((t - b.ate) / 0.13));
          if (k <= 0 || s >= 1) continue;
          const alto = b.tam * 1.12;
          c.save(); c.beginPath(); c.rect(o.x - 30, o.y - b.tam * 0.84, o.w + 60, alto); c.clip();
          c.fillStyle = b.destaque.includes(o.i) && (!b.inteiro || t >= pt[o.i].em - 0.06) ? dest : cor; c.fillText(pt[o.i].t, o.x, o.y + alto * (1 - k) - alto * s); c.restore();
        }
      };
      if (b.fundo === "laranja") pinta(C.NV, C.NV);
      else if (b.fundo === "claro") pinta(C.NV, C.OE);
      else {
        // o texto troca de cor exatamente na borda da forma que passa por baixo dele
        const claro = areaClara(t);
        pinta(claro ? C.CR : C.NV, claro ? C.OC : C.OE);
        if (claro) { c.save(); claro(c); c.clip("evenodd"); limpa(c, b.itens, b.tam); pinta(C.NV, C.OE); c.restore(); }
      }
    }
    const kd = t - 26.9;
    if (kd > 0) {
      c.font = '500 italic 45px "EB Garamond"'; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.fillStyle = C.NV;
      const P2 = "Tradução direta do tcheco, 20 ilustrações".split(" "), tot = c.measureText(P2.join(" ")).width; let x = 540 - tot / 2;
      P2.forEach((p, i) => { const w = c.measureText(p).width, k = pr(kd, i * 0.05, i * 0.05 + 0.3); if (k > 0) { c.save(); c.beginPath(); c.rect(x - 8, 1446, w + 16, 58); c.clip(); c.fillText(p, x, 1488 + 58 * (1 - k)); c.restore(); } x += w + c.measureText(" ").width; });
    }
  };
  /** Região clara da tela enquanto o fundo muda sob o texto (null = tudo claro). */
  let fundoCv: HTMLCanvasElement | null = null;
  const areaClara = (t: number): ((c: Ctx) => void) | null => {
    if (t >= T.iris - 0.3 && t < T.iris + 0.76) { const r = lerp(2300, luaR(t), pr(t, T.iris, T.iris + 0.75, VAIVEM)); return (c) => { c.beginPath(); c.rect(0, 0, W, H); c.moveTo(RX + r, luaY(t)); c.arc(RX, luaY(t), r, 0, Math.PI * 2); }; }
    if (t > T.entra && t < T.dentro) { const gp = grupoPote(t), z = pr(t, T.entra, T.dentro, (k) => k ** 2.6), k = Math.exp(Math.log(6.2 / gp.k) * z), y = lerp(gp.y + 15 * gp.k, 960, z), r = RR * k, ly = y + (luaY(t) - gp.y - 15 * gp.k) * k; return (c) => { c.beginPath(); c.rect(0, 0, W, H); c.moveTo(540 + r, ly); c.arc(540, ly, r, 0, Math.PI * 2); }; }
    if (t > T.noite && t <= T.noite + NOITE) { const n = irisNoite(t); return (c) => { c.beginPath(); c.ellipse(540, n.y, n.rx, n.ry, 0, 0, Math.PI * 2); }; }
    if (t > T.noite + NOITE && t < T.sobe + 0.6) return (c) => { c.beginPath(); c.rect(0, 0, 0, 0); };
    return null;
  };
  const limpa = (c: Ctx, itens: { x: number; y: number; w: number }[], tam: number) => { if (fundoCv) for (const o of itens) c.drawImage(fundoCv, o.x - 30, o.y - tam, o.w + 60, tam * 1.3, o.x - 30, o.y - tam, o.w + 60, tam * 1.3); };

  const instante = (c: Ctx, t: number) => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = C.CR; c.fillRect(0, 0, W, H);
    if (t < T.dentro) ato1(c, t); else if (t < T.noite) ato2(c, t); else if (t < T.varre) ato3(c, t); else ato4(c, t);
    c.setTransform(1, 0, 0, 1, 0, 0);
    if (!fundoCv) fundoCv = tela(W, H)[0];
    if (areaClara(t)) fundoCv.getContext("2d")!.drawImage(c.canvas, 0, 0);
    texto(c, t);
  };

  const [subCv, sub] = tela(W, H);
  void subCv;
  const soma = new Float32Array(W * H * 4);
  /** Um quadro com desfoque de movimento real: n instantes dentro de meia duração de quadro (obturador de 180 graus). */
  const quadro = (c: Ctx, f: number, n = 8, fps = 30) => {
    if (n <= 1) { instante(sub, naCena(f / fps)); c.drawImage(subCv, 0, 0); return; }
    soma.fill(0);
    let ultima: ImageData | null = null;
    for (let i = 0; i < n; i++) {
      instante(sub, naCena(Math.max(0, (f + ((i + 0.5) / n - 0.5) * 0.5) / fps)));
      ultima = sub.getImageData(0, 0, W, H);
      const d = ultima.data;
      for (let j = 0; j < d.length; j++) soma[j] += d[j];
    }
    const o = ultima!.data;
    for (let j = 0; j < o.length; j++) o[j] = soma[j] / n + 0.5;
    c.putImageData(ultima!, 0, 0);
  };
  return { quadro };
};
