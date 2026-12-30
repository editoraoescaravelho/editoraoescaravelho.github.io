import type { Palavra } from "../vetor/classico/texto";
import { clamp } from "../anuncios/krakatit/base";
import type { Marca } from "./estudio";
import type { Braco, V3 } from "./gente3d";
import { DEDOS, type Pose } from "./mao3d";

// Movimento de gente: as regras de scripts/corpo/movimento.py (aprovadas pelo Mestre em 28/12/2026) trazidas para os personagens da série.
// O episódio dá poucas poses-chave; aqui entra o resto: as juntas saem em cascata, arrancam rápido e chegam mansas, com antecipação e mola em cada uma;
// depois de chegar o corpo ainda assenta; ele respira, troca o peso, a cabeça e as mãos acompanham a fala, e nada congela.
// A coluna dobra em dois lugares (a lombar sai antes do peito), os ombros sobem e avançam com o braço, e os joelhos cedem um pouco.
// Tudo é calculado uma vez, a 120 por segundo, e lido por t: o mesmo t dá sempre a mesma pose.
const F = 120, G = Math.PI / 180, TAU = 2 * Math.PI;
/** betainc(2.3, 3.3): sai depressa, chega devagar */
const CURVA = (() => { const n = 400, a = new Float64Array(n + 1); for (let i = 1; i <= n; i++) { const u = (i - 0.5) / n; a[i] = a[i - 1] + u ** 1.3 * (1 - u) ** 2.3; } return a.map((v) => v / a[n]); })();
const sai = (u: number) => { const x = clamp(u) * 400, i = Math.min(399, Math.floor(x)); return CURVA[i] + (CURVA[i + 1] - CURVA[i]) * (x - i); };

type Grupo = { atraso: number; mola: [number, number]; antes: number; assenta: boolean };
const GR = {
  cabeca: { atraso: -0.14, mola: [4.0, 0.82], antes: 0.05, assenta: true }, tronco: { atraso: -0.09, mola: [3.0, 0.85], antes: 0.13, assenta: true },
  mao: { atraso: -0.02, mola: [3.9, 0.72], antes: 0.06, assenta: true }, cotovelo: { atraso: -0.07, mola: [3.6, 0.85], antes: 0, assenta: false },
  palma: { atraso: 0.03, mola: [3.2, 0.72], antes: 0, assenta: false }, dedo: { atraso: 0.02, mola: [4.2, 0.8], antes: 0, assenta: true },
} satisfies Record<string, Grupo>;

const mola = (x: Float64Array, [f, z]: [number, number]) => { const w = TAU * f, y = new Float64Array(x.length); y[0] = x[0]; let v = 0; for (let i = 1; i < x.length; i++) { v += (w * w * (x[i] - y[i - 1]) - 2 * z * w * v) / F; y[i] = y[i - 1] + v / F; } return y; };
type Passo = { em: number; dura: number; v: number[]; arco?: number[] };
/** Um grupo de canais que se mexe junto: soma das passagens, cada uma com seu atraso, e a mola por cima. */
const grupo = (N: number, m: Passo[], g: Grupo, extra = 0): Float64Array[] => {
  const C = m[0].v.length, X = Array.from({ length: C }, (_, c) => new Float64Array(N).fill(m[0].v[c]));
  for (let k = 1; k < m.length; k++) {
    const d = m[k].dura, rap = d < 0.4, dd = d * (rap ? 1 : 1.12), t0 = m[k].em - d + (g.atraso + extra) * (rap ? 0.45 : 1), D = m[k].v.map((v, c) => v - m[k - 1].v[c]), w = 0.26, ta = t0 - w * 0.8, i0 = Math.max(0, Math.floor((g.antes && !rap ? ta : t0) * F));
    for (let i = i0; i < N; i++) {
      const t = i / F, u = (t - t0) / dd, s = sai(u), q = t - t0 - dd; let e = s;
      if (g.antes && !rap && t > ta && t < ta + w) e -= g.antes * Math.sin((Math.PI * (t - ta)) / w) ** 2;
      if (g.assenta && !rap && q > 0) e += 0.055 * (1 - Math.exp(-q / 0.9)) * Math.exp(-q / 3.5);
      const o = m[k].arco && u > 0 && u < 1 ? Math.sin(Math.PI * s) : 0; for (let c = 0; c < C; c++) X[c][i] += e * D[c] + (o ? o * m[k].arco![c] : 0);
    }
  }
  return X.map((x) => mola(x, g.mola));
};
const ruido = (fs: number[], am: number[], fa: number[]) => (t: number) => fs.reduce((s, f, i) => s + am[i] * Math.sin(TAU * f * t + fa[i]), 0);

/** As palavras em que a voz pesa: o corpo marca essas, não todas. */
const pesos = (fala: Palavra[]) => { const r: { t: number; k: number; lado: number }[] = []; let ult = -9; fala.forEach((p, i) => { const n = p.t.replace(/[^\p{L}]/gu, "").length, ponto = /[.?!,]$/.test(p.t); if (n < 5 && !ponto) return; const t = p.em + 0.08; if (t - ult < 1.15) return; ult = t; const a = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; r.push({ t, k: 0.45 + 0.55 * a, lado: a > 0.5 ? 1 : -1 }); }); return r; };

/** As batidas da mão: mais frequentes que as do corpo, cada uma com a sua força, o seu giro e a sua mão (às vezes as duas). A mão arma antes da palavra e solta em cima dela. */
const golpes = (fala: Palavra[]) => { const r: { t: number; k: [number, number]; giro: number; abre: number }[] = []; let ult = -9; const z = (i: number) => Math.abs(Math.sin(i * 78.233 + 1.7) * 43758.5453) % 1; fala.forEach((p, i) => { const n = p.t.replace(/[^\p{L}]/gu, "").length; if (n < 4 || p.em - ult < 0.5) return; ult = p.em; const a = z(i), b = z(i + 91), c = z(i + 37), forca = 0.45 + 0.55 * a; r.push({ t: p.em + 0.05, k: b < 0.45 ? [forca, 0.25 * forca] : b < 0.7 ? [0.25 * forca, forca] : [forca, 0.8 * forca], giro: 2 * c - 1, abre: 0.4 + 0.6 * z(i + 13) }); }); return r; };
/** dobra o punho (positivo: para o lado da palma) e gira o antebraço em volta dos dedos; ângulos em radianos */
const torce = (d: V3, p: V3, dobra: number, giro: number): [V3, V3] => {
  const ld = Math.hypot(...d) || 1, y = d.map((v) => v / ld) as V3, e = p[0] * y[0] + p[1] * y[1] + p[2] * y[2]; let z = p.map((v, i) => v - e * y[i]) as V3; const lz = Math.hypot(...z) || 1; z = z.map((v) => v / lz) as V3;
  const x: V3 = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]], cg = Math.cos(giro), sg = Math.sin(giro), zg = z.map((v, i) => v * cg + x[i] * sg) as V3, c = Math.cos(dobra), n = Math.sin(dobra); return [y.map((v, i) => ld * (v * c + zg[i] * n)) as V3, zg.map((v, i) => v * c - y[i] * n) as V3];
};

export type MarcaBraco = Marca<Braco> & { arco?: V3 };
export type Papel = { dura: number; tronco: [number, V3, number?][]; cabeca: [number, V3, number?][]; dir: MarcaBraco[]; esq: MarcaBraco[]; fala?: Palavra[]; vida?: number; /** mãos soltas: 0 deixa como estava (A visita); 1 é gente conversando, com punho, antebraço e dedos trabalhando na fala */ maos?: number; /** quanto cada mão está livre em cada instante (0 quando segura ou encosta em algo) */ livre?: [(t: number) => number, (t: number) => number] };
export type Corpo = { tronco: V3; cabeca: V3; lombar: V3; dir: Braco; esq: Braco; ombros: [number, number][]; joelhos: [number, number] };

type Lado = { punho: Float64Array[]; dedos: Float64Array[]; palma: Float64Array[]; pose: Float64Array[][] };
/** O que faltava para a mão não parecer de boneco de ventríloquo (Mestre, 30/12/2026): o punho dobra e o antebraço gira na fala, cada dedo tem o seu tempo e a sua abertura, e a mão fecha um pouco ao sair e abre ao chegar. */
const soltaMaos = (N: number, forca: number, o: Papel, lados: Lado[]) => {
  const G2 = golpes(o.fala ?? []);
  lados.forEach((l, k) => {
    const dobra = new Float64Array(N), giro = new Float64Array(N), sobe = new Float64Array(N), abre = new Float64Array(N), viaja = new Float64Array(N);
    for (const b of G2) { const f = b.k[k]; for (let i = Math.max(0, Math.floor((b.t - 0.34) * F)); i < Math.min(N, (b.t + 1.3) * F); i++) { const q = i / F - b.t, arma = q < -0.02 ? sai((q + 0.34) / 0.32) : Math.exp(-(q + 0.02) / 0.07), cai = q > -0.02 ? sai((q + 0.02) / 0.14) * Math.exp(-Math.max(0, q - 0.12) / 0.3) : 0; dobra[i] += f * (-0.3 * arma + 0.34 * cai); sobe[i] += f * (2.0 * arma - 2.3 * cai); giro[i] += f * b.giro * 0.34 * (arma * 0.4 + cai); abre[i] += f * b.abre * (0.7 * arma + 1.0 * cai); } }
    // mão que sai fecha um pouco; mão que chega abre
    const m = k ? o.esq : o.dir; for (let j = 1; j < m.length; j++) { const d = m[j].dura ?? 0.8, a = m[j - 1].v.punho, c = m[j].v.punho, L = clamp((Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]) - 7) / 22), t0 = m[j].em - d; for (let i = Math.max(0, Math.floor(t0 * F)); i < Math.min(N, (t0 + 1.5 * d) * F); i++) { const u = (i / F - t0) / d; viaja[i] += L * (Math.exp(-(((u - 0.38) / 0.2) ** 2)) - 0.55 * Math.exp(-(((u - 0.98) / 0.2) ** 2))); } }
    const md = mola(dobra, [3.4, 0.6]), mg = mola(giro, [2.6, 0.6]), ms = mola(sobe, [3.2, 0.7]), ma = mola(abre, [3.8, 0.65]), mv = mola(viaja, [4.2, 0.8]);
    const np = ruido([0.23 + 0.03 * k, 0.47, 0.81], [1, 0.6, 0.3], [k * 2.2, 1.1 + k, 3.4]), ng = ruido([0.16 + 0.03 * k, 0.35, 0.62], [1, 0.6, 0.3], [1.3 + k * 2.9, k, 2.2]), nd = DEDOS.map((_, f) => ruido([0.27 + 0.041 * f, 0.58 - 0.031 * f, 1.07 + 0.06 * f], [1, 0.75, 0.35], [f * 1.9 + k * 2.4, f * 2.7 + k, f * 0.8])), na = DEDOS.map((_, f) => ruido([0.21 + 0.03 * f, 0.49], [1, 0.6], [f * 2.3 + k, f * 1.1]));
    const gd = [0.6, 1.0, 0.8, 0.95, 1.15];
    for (let i = 0; i < N; i++) {
      const t = i / F, g = forca * clamp(o.livre?.[k](t) ?? 1), ar = clamp((l.punho[1][i] - 78) / 9), q = g * (0.22 + 0.78 * ar); // no colo a mão só mexe os dedos; no ar, trabalha inteira
      const [d, p] = torce([0, 1, 2].map((c) => l.dedos[c][i]) as V3, [0, 1, 2].map((c) => l.palma[c][i]) as V3, q * (md[i] + 0.09 * np(t)), (k ? -1 : 1) * q * (mg[i] + 0.11 * ng(t))); for (let c = 0; c < 3; c++) { l.dedos[c][i] = d[c]; l.palma[c][i] = p[c]; }
      l.punho[1][i] += q * ms[i];
      l.pose.forEach((x, f) => { const e = g * (0.55 + 0.45 * ar) * nd[f](t), a = q * ma[i] * gd[f], v = g * mv[i] * gd[f]; x[0][i] += 4.6 * e * (f ? 1 : 0.6) - 13 * a * (f ? 1 : 0.7) + 13 * v; x[1][i] += 6.2 * e * (f ? 1 : 0.6) - 15 * a * (f ? 1 : 0.5) + 17 * v; x[2][i] += 3.2 * e - 7 * a + 9 * v; x[3][i] += g * 2.0 * na[f](t) + a * [4, 4, 0.5, -3.5, -8][f]; if (f) for (let c = 0; c < 3; c++) x[c][i] = Math.max(x[c][i], c ? 1 : -9); });
    }
  });
};

export const atuacaoHumana = (o: Papel) => {
  const N = Math.ceil(o.dura * F) + 2, vida = o.vida ?? 1, maos = o.maos ?? 0, simples = (m: [number, V3, number?][]): Passo[] => m.map(([em, v, d]) => ({ em, v, dura: d ?? 0.6 }));
  const T = grupo(N, simples(o.tronco), GR.tronco), H = grupo(N, simples(o.cabeca), GR.cabeca);
  const lados = ([o.dir, o.esq]).map((m) => {
    const p = (f: (b: Braco) => number[], arco = false): Passo[] => m.map((x) => ({ em: x.em, dura: x.dura ?? 0.8, v: f(x.v), arco: arco ? x.arco : undefined }));
    // no caminho o cotovelo cai: dobra primeiro, abre depois
    const cai = m.map((x, i) => { if (!i) return 0; const a = m[i - 1].v.punho, b = x.v.punho; return clamp((Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) - 14) / 40); });
    return { punho: grupo(N, p((b) => b.punho, true), GR.mao), cotovelo: grupo(N, p((b) => b.cotovelo).map((x, i) => ({ ...x, arco: cai[i] ? [0, -0.9 * cai[i], -0.3 * cai[i]] : undefined })), GR.cotovelo), dedos: grupo(N, p((b) => b.dedos), GR.palma), palma: grupo(N, p((b) => b.palma), GR.palma), pose: DEDOS.map((d, i) => grupo(N, p((b) => b.pose[d]), maos ? { ...GR.dedo, mola: [4.6 - 0.35 * i, 0.72] as [number, number] } : GR.dedo, (maos ? 0.055 : 0.035) * (4 - i))) };
  });
  // repouso: 1 quando nada anda, perto de 0 no meio de um gesto. A vida miúda aparece quando o gesto acaba.
  const v = new Float64Array(N), vel = (x: Float64Array, i: number) => (i ? (x[i] - x[i - 1]) * F : 0); for (let i = 1; i < N; i++) v[i] = Math.hypot(...T.map((x) => 8 * vel(x, i)), ...H.map((x) => 4 * vel(x, i)), ...lados.flatMap((l) => l.punho.map((x) => vel(x, i) / 22)));
  const rep = new Float64Array(N); { const K = F >> 2; let s = 0; for (let i = -K; i < N; i++) { if (i + K < N) s += v[i + K]; if (i - K - 1 >= 0) s -= v[i - K - 1]; if (i >= 0) rep[i] = 1 / (1 + (s / (2 * K) / 1.4) ** 2); } }
  // a fala empurra o corpo: pulso rápido na sílaba, volta devagar
  const aceno = new Float64Array(N), tomba = new Float64Array(N), batida = new Float64Array(N); for (const b of pesos(o.fala ?? [])) for (let i = Math.max(0, Math.floor((b.t - 0.22) * F)); i < Math.min(N, (b.t + 1.6) * F); i++) { const q = i / F - b.t + 0.22, e = b.k * (q < 0.22 ? sai(q / 0.22) : Math.exp(-(q - 0.22) / 0.34)), l = b.k * b.lado * Math.sin(Math.PI * sai(q / 1.8)); aceno[i] += e; tomba[i] += l; batida[i] += e; }
  const A = mola(aceno, [3.4, 0.7]), L = mola(tomba, [1.8, 0.8]), B = mola(batida, [2.6, 0.6]);
  const w = ruido([0.105, 0.17, 0.27], [1, 0.55, 0.22], [0.4, 2.1, 1.2]), n1 = ruido([0.21, 0.34, 0.57], [1, 0.6, 0.28], [0, 1.7, 3.9]), n2 = ruido([0.18, 0.41, 0.63], [1, 0.5, 0.25], [2.2, 0.6, 5]);
  const deriva = [0, 1].map((l) => [0, 1, 2].map((c) => ruido([0.13 + 0.03 * c + 0.02 * l, 0.29 - 0.03 * c, 0.52 + 0.05 * l], [1, 0.5, 0.2], [c * 2.1 + l, l * 3.3 + c, 1.7 * c]))), coca = [0, 1].map((l) => DEDOS.map((_, d) => ruido([0.19 + 0.017 * d, 0.43 - 0.02 * d + 0.03 * l, 0.83], [1, 0.7, 0.25], [d * 0.75 + l * 2, d * 0.6 + l, d * 1.3])));
  let ph = 0; const ombros = [new Float64Array(N), new Float64Array(N)], frente = [new Float64Array(N), new Float64Array(N)], base = T.map((x) => x.slice());
  for (let i = 0; i < N; i++) {
    const t = i / F, r = rep[i], q = vida * (0.35 + 0.65 * r); ph += (TAU * (0.27 + 0.05 * Math.sin(TAU * 0.05 * t))) / F; const br = -0.5 * Math.cos(ph + 0.35 * Math.sin(ph));
    T[0][i] += vida * (-1.5 * G * br + 0.8 * G * n2(t - 0.3) * r + 0.7 * G * A[i]); T[1][i] += 1.9 * G * n1(t - 0.18) * q + 0.5 * G * L[i] * vida; T[2][i] += 2.0 * G * w(t) * q;
    const d = [0, 1, 2].map((c) => T[c][i] - base[c][i]); // a cabeça compensa o corpo: o olhar fica
    H[0][i] += vida * (2.6 * G * A[i] - 1.0 * G * L[i] * 0) + 1.3 * G * n2(t) * q - 0.6 * d[0]; H[1][i] += 2.0 * G * n1(t) * q - 0.5 * d[1]; H[2][i] += 1.9 * G * L[i] * vida + 0.9 * G * w(t - 0.4) * q - 0.45 * d[2];
    lados.forEach((l, k) => {
      const s = k ? 1 : -1, y = l.punho[1][i], solto = clamp((y - 70) / 12), z = [0, 1, 2].map((c) => l.punho[c][i]);
      // mão no ar vai com o peito; no colo, quase não. A fala faz a mão pesar junto.
      const P = [z[0], z[1] - 66, z[2] + 8], c0 = 0.2 + 0.7 * solto, dx = [d[1] * P[2] - d[2] * P[1], d[2] * P[0] - d[0] * P[2], d[0] * P[1] - d[1] * P[0]], amp = 0.8 + 0.9 * solto;
      l.punho[0][i] += c0 * dx[0] + vida * (amp * deriva[k][0](t) * (0.4 + 0.6 * r) + s * 0.35 * B[i]); l.punho[1][i] += c0 * dx[1] + vida * (0.8 * amp * deriva[k][1](t) * (0.4 + 0.6 * r) + (0.35 + 1.5 * solto) * B[i] * (k ? 1 : 0.75)); l.punho[2][i] += c0 * dx[2] + vida * (amp * deriva[k][2](t) * (0.4 + 0.6 * r) + 0.6 * solto * B[i]);
      l.palma[0][i] += vida * 0.05 * deriva[k][1](t + 7) * r; l.palma[1][i] += vida * 0.05 * deriva[k][0](t + 3) * r; l.dedos[0][i] += vida * 0.045 * deriva[k][2](t + 5) * r;
      l.pose.forEach((p, f) => { const e = 1.35 * vida * coca[k][f](t) * (f ? 1 : 0.45), ab = vida * B[i] * (f ? 1 : 0.4); p[0][i] += 2.6 * e - 3.2 * ab; p[1][i] += 3.4 * e - 3.6 * ab; p[2][i] += 1.5 * e - 1.6 * ab; });
      ombros[k][i] = vida * (0.9 * br + 0.5 * A[i]) + (maos ? 1.5 : 3.2) * clamp((y - 84) / 26); // mão sobe, ombro sobe junto
      frente[k][i] = clamp((l.punho[2][i] - 50) * 0.16, -1, 1.6) + clamp((Math.abs(l.punho[0][i]) - 12) * -0.12, -1, 1) + 2.0 * clamp((y - 80) / 20);
    });
  }
  // os dedos arrastam atrás da mão
  lados.forEach((l) => { const c = [0, 1, 2].map((k) => { const x = new Float64Array(N); let s = 0; for (let i = 1; i < N; i++) { s += ((l.punho[k][i] - l.punho[k][i - 1]) * F - s) * 0.14; x[i] = s; } return x; }); c.forEach((x, k) => { for (let i = 0; i < N; i++) { const s = maos ? 0.62 : 0.32; l.dedos[k][i] -= maos ? s * Math.tanh((x[i] * 0.0034) / s) : clamp(x[i] * 0.0017, -s, s); } }); });
  if (maos) soltaMaos(N, maos, o, lados);
  return (t: number): Corpo => {
    const x = Math.max(0, Math.min(N - 1.001, t * F)), i = Math.floor(x), k = x - i, le = (a: Float64Array) => a[i] + (a[i + 1] - a[i]) * k, antes = (a: Float64Array) => a[Math.min(N - 1, i + 9)] * (1 - k) + a[Math.min(N - 1, i + 10)] * k, v3 = (a: Float64Array[]) => a.map(le) as V3;
    const b = (l: (typeof lados)[0]): Braco => ({ punho: v3(l.punho), dedos: v3(l.dedos), palma: v3(l.palma), cotovelo: v3(l.cotovelo), pose: Object.fromEntries(DEDOS.map((d, j) => [d, l.pose[j].map(le)])) as Pose });
    return { tronco: v3(T), lombar: [antes(T[0]) * 0.62, antes(T[1]) * 0.45, antes(T[2]) * 0.6], joelhos: [vida * (0.9 * w(t * 0.8 + 3) - 0.3 * le(L)), vida * (0.9 * w(t * 0.7 + 11) - 0.3 * le(L))], cabeca: v3(H), dir: b(lados[0]), esq: b(lados[1]), ombros: [0, 1].map((j) => [le(ombros[j]), le(frente[j])] as [number, number]) };
  };
};

/** Um número com movimento de gente (arranque, mola e assentamento), para planos curtos que não usam atuacaoHumana. */
export const viva = (dura: number, m: [number, number, number?][], g: keyof typeof GR = "mao") => { const x = grupo(Math.ceil(dura * F) + 2, m.map(([em, v, d]) => ({ em, v: [v], dura: d ?? 0.8 })), GR[g])[0]; return (t: number) => { const p = Math.max(0, Math.min(x.length - 1.001, t * F)), i = Math.floor(p); return x[i] + (x[i + 1] - x[i]) * (p - i); }; };
/** Vida miúda de uma mão parada: deriva em cm e dedos que se mexem cada um no seu tempo. "sem" separa uma mão da outra. */
export const vidaMao = (sem: number) => {
  const d = [0, 1, 2].map((c) => ruido([0.17 + 0.03 * c, 0.37 - 0.04 * c, 0.71], [1, 0.5, 0.18], [sem + 2.1 * c, sem * 1.7 + c, sem * 0.6 + 3 * c])), f = DEDOS.map((_, i) => ruido([0.31 + 0.023 * i, 0.67 - 0.03 * i, 1.13 + 0.05 * i], [1, 0.6, 0.25], [sem + 0.6 * i, sem * 2.3 + 0.5 * i, sem + 1.9 * i]));
  return { deriva: (t: number, k = 1): V3 => d.map((q) => q(t) * k) as V3, dedos: (p: Pose, t: number, k = 1): Pose => Object.fromEntries(DEDOS.map((n, i) => { const e = f[i](t) * k * (i ? 1 : 0.5); return [n, [p[n][0] + 4 * e, p[n][1] + 6 * e, p[n][2] + 3 * e, p[n][3]]]; })) as Pose };
};
