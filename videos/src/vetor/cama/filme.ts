import { ASSENTA, type Ctx, ENTRA, MACIO, type P, PESO, SAI, VAIVEM, clamp, lerp, lp, poli, pr, sorteio } from "../../anuncios/krakatit/base";
import { K, curva, em, mistura, traco, tramas } from "../classico/kit";
import { criaPecas } from "../classico/pecas";
import { type Bloco, type Escuro, criaTexto } from "../classico/texto";
import { criaCeia } from "../ceia/pecas";
import { CY, H, type Tempo, W, ceu, comFolga, criaCamera, criaQuadro, foraDoDisco, noDisco } from "../frase/comum";
import { criaPromessa } from "../promessa/pecas";
import { criaCama } from "./pecas";

// "Todos os seus problemas começaram quando você saiu da cama." (Pascal). A cama é uma jangada e os problemas são barbatanas; a colcha,
// o despertador e a cabeceira viram Pascal; o mundo infeliz se abre num quarto redondo que a aranha faz girar; pela porta sai a lebre.
export const DURACAO = 20;

/** Tempos das ações (o som usa os mesmos: scripts/mixar_vetor_frase.py). */
export const T = {
  acorda: 1.94, pe: 2.5, molha: 2.86, cerca: 3.0, foge: 3.3, bote: 3.34, morde: 3.62, afunda: 3.8,
  relogio: 4.62, capa: 4.7, cabelo: 5.04, gola: 5.1,
  larga: 5.72, pousa: 6.04, mundo: 6.34, nuvem: 6.7, curativo: 7.4, abre: 8.16, senta: 8.62,
  inquieta: 9.1, corre: 9.72, para: 10.54, porta: 10.98, sai: 11.16,
  morro: 11.3, caca: 12.14, noite: 14.0, freia: 14.5, caixa: 15.06, tampa: 15.36, recusa: 15.9, some: 16.16,
  cama: 16.3, deita: 16.62, celular: 18.5, acende: 18.82, mao: 19.1,
};

const BLOCOS: Bloco[] = [
  { l: [[0, 1, 2, 3], [4, 5, 6], [7, 8, 9]], y: 226, tam: 100, ate: 3.46, destaque: [9], inteiro: true },
  { l: [[10, 11], [12, 13]], y: 250, tam: 112, ate: 4.6, destaque: [] },
  { l: [[14, 15]], y: 290, tam: 142, ate: 5.84, destaque: [14, 15] },
  { l: [[16, 17], [18, 19]], y: 236, tam: 112, ate: 7.04, destaque: [19], entre: 1.16 },
  { l: [[20, 21], [22, 23, 24, 25, 26]], y: 250, tam: 112, ate: 8.96, destaque: [25, 26] },
  { l: [[27, 28, 29], [30, 31, 32]], y: 250, tam: 112, ate: 11.1, destaque: [30] },
  { l: [[33, 34, 35], [36, 37, 38]], y: 250, tam: 112, ate: 12.76, destaque: [38] },
  { l: [[39, 40, 41, 42], [43, 44]], y: 250, tam: 112, ate: 14.0, destaque: [] },
  { l: [[45, 46, 47], [48, 49, 50, 51]], y: 250, tam: 112, ate: 15.3, destaque: [47] },
  { l: [[52, 53], [54]], y: 250, tam: 112, ate: 16.4, destaque: [54] },
  { l: [[55, 56], [57, 58]], y: 250, tam: 112, ate: 17.56, destaque: [58] },
  { l: [[59, 60, 61], [62, 63]], y: 250, tam: 112, ate: 99, destaque: [63] },
];
const CX = 540, CYC = 1210, CHAO = 1560, QX = 540, QY = 1130, QK = 1.24, LX = 190; // QK: tamanho do mundo e do quarto redondo

export const criaFilme = (palavras: Tempo[]) => {
  const G = tramas(), p = criaPecas(G), z = criaCeia(G), pm = criaPromessa(G), q = criaCama(G), texto = criaTexto(comFolga(palavras), BLOCOS);
  const batida = (t: number, em0: number, a = 1, v = 9, w = 22) => (t > em0 ? a * Math.exp(-v * (t - em0)) * Math.sin(w * (t - em0)) : 0);
  const pisca = (t: number, m: number[]) => (m.some((a) => t > a && t < a + 0.09) ? 1 : 0);
  const gira = (x: number, y: number, g: number, dx: number, dy: number, k = 1): P => [x + (dx * Math.cos(g) - dy * Math.sin(g)) * k, y + (dx * Math.sin(g) + dy * Math.cos(g)) * k];

  // ---------- a jangada ----------
  type Cama = { x: number; y: number; g: number };
  const boia = (t: number): Cama => ({ x: CX + 8 * Math.sin(t * 1.3), y: CYC + 13 * Math.sin(t * 2.1 + 0.4), g: 0.032 * Math.sin(t * 1.7) });
  /** Barbatanas em volta da cama; perto 0..1 fecha o cerco. */
  const fins = (c: Ctx, t: number, plano: 0 | 1, perto: number, y: number) => [[0, 0.95, 0], [2.2, 0.75, 1], [4.1, 1.1, 0], [5.4, 0.62, 1], [3.2, 0.7, 0]].forEach(([f, k, s], i) => {
    const a = f + t * 1.15 * (s ? -1 : 1), x = 540 + Math.cos(a) * lerp(520, 330 - i * 30, perto), prof = Math.sin(a), frente = prof > 0 ? 1 : 0;
    if (frente === plano) q.barbatana(c, x, y + (frente ? 80 : 6) + 26 * prof + 7 * Math.sin(t * 5 + i), 1.3 * k * (0.86 + 0.22 * prof), (s ? -1 : 1) * (Math.sin(a) > 0 ? -1 : 1) * Math.max(0.24, Math.min(1, Math.abs(Math.sin(a)) * 1.8)), 0.04 * Math.sin(t * 6 + i));
  });
  /** Vultos nadando debaixo da linha d'água. */
  const vultos = (c: Ctx, t: number, nivel: number) => { for (const [v, y, k, f] of [[200, 1640, 0.86, 300], [-100, 1790, 1.15, 1300]]) { const x = ((((f + v * t) % 1750) + 1750) % 1750) - 400; q.vulto(c, x, y + nivel + 10 * Math.sin(t * 1.6 + f), k, Math.sign(v), t + f, K.V1); } };
  /** A cama com a dona dentro. dona(c): desenhada entre o leito e a colcha. */
  const cama = (c: Ctx, t: number, b: Cama, corpo: number, dona: (() => void) | null, colcha = true) => em(c, b.x, b.y, 1, b.g, () => { q.leito(c); q.cabeceira(c); q.travesseiro(c); em(c, -414, -300, 0.62, 0.1 * Math.sin(t * 2), () => {}); dona?.(); if (colcha) q.colcha(c, q.colchaP(t, corpo), 0, 0, 0); q.peseira(c); });

  // ---------- noite 1: mar, bote, Pascal ----------
  const FIO = (t: number): P => [884 + 6 * Math.sin(t * 2.4), 664];
  const ato1 = (c: Ctx, t: number) => {
    ceu(c, t);
    const nivel = 1150 * pr(t, T.afunda, 4.62, (k) => k ** 1.7), yl = 640 + 1500 * pr(t, T.afunda, 4.7, ENTRA); q.lua(c, LX, yl, 60);
    const perto = pr(t, T.cerca, T.bote + 0.1, MACIO), ac = pr(t, T.acorda, T.acorda + 0.3, ASSENTA), lev = pr(t, T.bote, T.morde, PESO), desce = pr(t, T.afunda, 4.5, (k) => k ** 1.6);
    const b = boia(t), bt: Cama = { x: b.x, y: b.y - 330 * lev + 1300 * desce, g: b.g + 0.24 * lev + batida(t, T.morde, 0.1, 6, 26) };
    if (t < T.bote + 0.2) fins(c, t, 0, perto, 1330); q.mar(c, 1330 + nivel, t, 0);
    if (t < 4.7) {
      // o tubarão levanta a cama
      if (t > T.bote - 0.02) q.tubarao(c, 560, lerp(1560, 960, lev) + 1000 * desce + 20 * Math.sin(t * 20) * pr(t, T.morde, T.afunda), 0.86, lerp(1, 0.35, pr(t, T.morde, T.morde + 0.1)), 0.05 * Math.sin(t * 9));
      const fora = pr(t, T.pe, T.molha, VAIVEM), sai = t >= T.foge;
      if (t >= T.afunda) em(c, bt.x, bt.y, 1, bt.g + 0.5 * desce, () => { q.leito(c); q.travesseiro(c); }); // colchão afunda com o tubarão
      else cama(c, t, bt, 1 - 0.75 * ac, sai ? null : () => { const x = lerp(lerp(-215, -110, ac), 190, fora), y = lerp(lerp(-112, -168, ac), -150, fora) - 60 * Math.sin(Math.PI * fora); if (fora < 0.02) p.aranha(c, x, y, 0.86, -0.08 * (1 - ac), { pernas: 0.7 * ac, passo: t * 6, sono: t < T.acorda + 0.04 ? 1 : pisca(t, [2.3]) }); });
      // sentada na beira, com a pata na água
      if (!sai && fora >= 0.02) { const [x, y] = gira(bt.x, bt.y, bt.g, lerp(-110, 190, fora), lerp(-168, -150, fora) - 70 * Math.sin(Math.PI * fora)), m = pr(t, T.molha - 0.12, T.molha, SAI) * (1 - pr(t, T.cerca + 0.06, T.cerca + 0.14)); p.aranha(c, x, y - 26 * Math.max(0, batida(t, T.cerca, 1.6, 5, 14)), 0.86, 0.1 * fora * m, { pernas: 0.9, passo: t * 7 }); if (m > 0) { const a = q.marY(960, t, 2) + 1430; poli(c, [[x + 60, y + 10], [x + 150, y + 20], [lerp(x + 150, 1000, m), lerp(y + 20, a, m)], [lerp(x + 132, 984, m), lerp(y + 26, a, m)], [x + 130, y + 42], [x + 58, y + 30]], K.V2); } }
    }
    q.mar(c, 1380 + nivel, t, 1); if (t < T.bote + 0.2) fins(c, t, 1, perto, 1372 + nivel); q.mar(c, 1450 + nivel, t, 2); vultos(c, t, nivel);
    if (t > T.molha) for (let i = 0; i < 2; i++) { const u = clamp((t - T.molha - i * 0.12) / 0.5); if (u > 0 && u < 1) { c.save(); c.globalAlpha = 1 - u; c.strokeStyle = K.CR; c.lineWidth = 7; c.beginPath(); c.ellipse(992, 1446 + q.marY(992, t, 2), 20 + 90 * u, 6 + 20 * u, 0, 0, 7); c.stroke(); c.restore(); } }
    // respingos do bote
    if (t > T.bote) for (const [vx, vy, k] of RESP) { const u = t - T.bote - 0.04, y = 1420 - vy * u + 1500 * u * u; if (u > 0 && y < 1500 + nivel) q.gota(c, 560 + vx * u, y, k); }
    if (t > T.morde) for (const [i, [vx, vy, k]] of RESP.entries()) if (i < 7) { const u = t - T.morde, x = 560 + vx * 0.7 * u * Math.exp(-u) + 30 * Math.sin(u * 5 + i), y = 900 - vy * 0.35 * u * Math.exp(-1.5 * u) + 260 * u * u; if (y < 2000 && t < T.pousa) q.pena(c, x, y, 0.9 * k, Math.sin(u * 5 + i) * 0.8); }
    if (t >= T.afunda) pascal(c, t);
    // a aranha foge pelo fio
    if (t >= T.foge) { const v = pr(t, T.foge, T.foge + 0.5, VAIVEM), a = FIO(t), ini = gira(bt.x, bt.y, bt.g, 190, -150), x = lerp(ini[0], a[0], v), y = lerp(ini[1], a[1], v) - 40 * Math.sin(Math.PI * v), s2 = pr(t, T.larga, T.pousa, ENTRA); traco(c, curva([[1100, 560], [1010, 578], [x + 8 + 320 * s2, y - 60]], 8), K.CR, 4); p.aranha(c, x + 440 * s2, y, lerp(0.86, 0.9, v), 0.5 * Math.sin(Math.PI * v), { pernas: 1, passo: t * (v < 1 ? 26 : 7), sono: pisca(t, [4.3, 5.3]) }); }
  };
  const rr = sorteio(21), RESP = Array.from({ length: 16 }, () => [(rr() - 0.5) * 1300, 500 + rr() * 700, 0.8 + rr() * 0.9] as const);
  const mo0: Cama = { x: CX, y: CYC - 330, g: 0.24 };
  const pascal = (c: Ctx, t: number) => {
    const cai = pr(t, T.larga, T.pousa, ENTRA), sobe = pr(t, T.afunda, T.afunda + 0.4, SAI), k = pr(t, T.capa - 0.34, T.capa + 0.16, VAIVEM), rod = 0.24 + 0.9 * sobe * (1 - k);
    // colcha: voa e cai como capa
    const v = q.colchaP(t, 1 - sobe).map(([x, y]) => gira(lerp(mo0.x, 540, sobe), lerp(mo0.y, 980, sobe) - 90 * Math.sin(t * 3) * (1 - k) * sobe, rod, x, y + 46 * Math.sin(x / 70 + t * 11) * sobe * (1 - k)));
    c.save(); c.translate(0, 1300 * cai); q.colcha(c, v, k, lerp(mo0.x, 540, sobe), lerp(mo0.y, 980, sobe), rod); const g = pr(t, T.gola, T.gola + 0.28, ASSENTA); if (g > 0) q.gola(c, g); c.restore();
    // despertador: cabeça
    if (t < T.pousa) { const r = relogio(t); em(c, r.x, r.y, r.k, r.g, () => pm.despertador(c, 0, t)); }
    // cabeceira e pés: as duas metades do cabelo
    const h = pr(t, T.cabelo - 0.42, T.cabelo, VAIVEM), s3 = pr(t, T.larga, T.pousa, ENTRA);
    for (const d of [0, 1]) { const s = d ? 1 : -1, gx = s * 1.3 * sobe * (1 - h); c.save(); c.translate(540 + s * 860 * s3, 780 + 800 * s3); c.rotate(s * 1.2 * s3); c.translate(-540, -780); q.cabelo(c, d === 1, h, ([x, y]) => { const m = s * (d ? 388 : 359), [a, b] = gira(0, 0, gx, x - m, y); return [lerp(mo0.x + m, 540 + s * 330, sobe) + a, lerp(mo0.y + (d ? 90 : -90), 860 + 26 * Math.sin(t * 5 + d), sobe) + b]; }); c.restore(); }
  };
  const relogio = (t: number) => {
    if (t < T.larga) { const u = pr(t, T.afunda, T.relogio, (k) => k), e = SAI(u); return { x: 540 - 150 * Math.sin(Math.PI * u), y: lerp(mo0.y - 60, 792, e) - 60 * Math.sin(Math.PI * u) + batida(t, T.relogio, 14, 9, 24), k: lerp(0.5, 1.86, e), g: 6.28 * (1 - e) + (t > T.larga - 0.34 ? 0.09 * Math.sin(t * 90) : 0.03 * Math.sin(t * 3)) }; }
    const u = clamp((t - T.larga) / (T.pousa - T.larga)); return { x: 540, y: lerp(792, CHAO - 130, u ** 2), k: lerp(1.86, 1.6, u), g: 0.5 * u + 0.06 * Math.sin(t * 90) * (1 - u) };
  };

  // ---------- dia: o mundo infeliz e o quarto redondo ----------
  const giroQ = (t: number) => { const u = clamp((t - T.corre) / (T.para - T.corre)); return -4 * Math.PI * (u < 0.3 ? (u * u) / 0.6 : u - 0.15) / 0.85; };
  const ato2 = (c: Ctx, t: number) => {
    const R = 2000 * pr(t, T.pousa - 0.02, T.pousa + 0.46, MACIO); if (R < 1750) ato1(c, t);
    c.save(); c.beginPath(); c.arc(540, CHAO, R, 0, 7); c.clip(); c.fillStyle = K.OU; c.fillRect(-20, -20, W + 40, H + 40); c.restore();
    const giro = giroQ(t), corre = pr(t, T.corre, T.corre + 0.12) * (1 - pr(t, T.para, T.para + 0.05)), treme = batida(t, T.para, 14, 8, 30) + 5 * Math.sin(t * 44) * corre;
    // relógio pula e vira o mundo
    const m = pr(t, T.mundo - 0.12, T.mundo + 0.24, ASSENTA), pulo = pr(t, T.pousa, T.mundo + 0.1, SAI), xr = 540, yr = lerp(CHAO - 130, QY, pulo), r = lerp(66 * 1.6, 300 * QK, m);
    if (m < 0.6) z.sombra(c, xr, CHAO + 30, 150 * (1 - m), K.OE, 0.2); else z.sombra(c, QX, CHAO + 60, 300, K.OE, 0.1);
    const ab = pr(t, T.abre, T.abre + 0.34, VAIVEM), agacha = batida(t, T.nuvem + 0.2, 0.05, 6, 16) + batida(t, T.para, 0.03, 8, 26);
    if (ab > 0) { em(c, QX + treme, QY, QK, 0, () => q.quarto(c, giro, pr(t, T.para, T.para + 0.2, ASSENTA), pr(t, T.porta, T.porta + 0.14, ASSENTA), () => dentroDoQuarto(c, t), () => { if (t > T.porta + 0.04) q.lebre(c, 0, -80, 0.62, 0, 0, 1); })); em(c, QX, QY, QK, 0, () => { c.translate(-QX, -QY); corredora(c, t, treme); }); }
    if (ab < 1) for (const s of ab > 0 ? [-1, 1] : [0]) { c.save(); if (s) { c.beginPath(); c.rect(s < 0 ? -1200 : 540, 0, 1740, H); } if (s) { c.translate(s * 760 * ab, 220 * ab * ab); c.translate(QX, QY); c.rotate(s * 0.7 * ab); c.translate(-QX, -QY); c.beginPath(); c.rect(s < 0 ? -400 : 540, -400, 940, 3000); c.clip(); }
      if (m < 1) em(c, xr, yr, r / 66, 0.5 * (1 - pulo) + 6 * m, () => { c.globalAlpha = 1 - clamp((m - 0.3) / 0.5); pm.despertador(c, 0, t); }); if (m > 0.15) { c.save(); c.globalAlpha = clamp((m - 0.15) / 0.4); em(c, xr, yr, 1 + agacha, 0, () => { z.globo(c, 0, 0, r, 0.34 * t); triste(c, t, r / 300); }, 1 - agacha); c.restore(); } c.restore(); }
    // nuvenzinha particular
    const nv = pr(t, T.nuvem - 0.1, T.nuvem + 0.24, ASSENTA), nf = pr(t, T.abre - 0.1, T.abre + 0.2, ENTRA); if (nv > 0 && nf < 1) { const ny = 690 - 200 * nf; for (let i = 0; i < 10; i++) { const u = ((t * 1.9 + i * 0.37) % 1), X = 540 - 150 + ((i * 73) % 300) * 1 - 40 * nf; if (t > T.nuvem + 0.2) { c.save(); c.globalAlpha = (1 - nf) * clamp((1 - u) * 5); q.gota(c, X, ny + 50 + 150 * u, 1); c.restore(); } } q.nuvem(c, lerp(1500, 540, nv) + 900 * nf, ny, 1.35); }
  };
  const triste = (c: Ctx, t: number, k: number) => em(c, 0, 0, k, 0, () => { const f = pisca(t, [7.2]); for (const s of [-1, 1]) { if (f) traco(c, [[s * 74 - 20, -30], [s * 74 + 20, -30]], K.PT, 9); else { q.bola(c, s * 74, -30, 30, K.CR); q.bola(c, s * 74 - 2, -20, 17, K.PT); q.bola(c, s * 74 - 8, -27, 5, K.CR); } traco(c, [[s * 44, -86], [s * 108, -70]], K.PT, 11); const u = (t * 1.3 + (s > 0 ? 0.5 : 0)) % 1; if (t > T.nuvem + 0.3) q.gota(c, s * (84 + 10 * u), 14 + 170 * u, 1.1 * Math.min(1, u * 5) * (1 - clamp((u - 0.8) * 5))); } traco(c, curva([[-52, 92], [-26, 66], [0, 58], [26, 66], [52, 92]], 6), K.PT, 12); const b = pr(t, T.curativo - 0.1, T.curativo + 0.16, ASSENTA); if (b > 0) q.curativo(c, 158, -168, lerp(1.8, 1, b) * Math.min(1, b * 3), 0.3); });
  const dentroDoQuarto = (c: Ctx, t: number) => {
    const tr = pr(t, T.corre + 0.2, T.corre + 0.5, MACIO), x = -56 + 90 * tr, g = 0.42 * tr * Math.sin(1 + t * 6) + (t > T.para ? -0.42 * 0.2 : 0), pula = Math.abs(Math.sin((t - T.inquieta) * 15)) * 12 * pr(t, T.inquieta, T.inquieta + 0.1) * (1 - pr(t, T.corre - 0.1, T.corre)), ch = batida(t, T.senta, 0.06, 8, 26);
    q.poltrona(c, x, 212 - 26 * tr, 1, g, false);
    if (t > T.senta - 0.3 && t < T.corre) { const d = pr(t, T.senta - 0.3, T.senta, PESO), iq = pr(t, T.inquieta, T.inquieta + 0.1); p.aranha(c, x + 14 * Math.sin((t - T.inquieta) * 19) * iq, lerp(-420, 76, d) - pula + 100 * ch, 0.78, 0.2 * Math.sin((t - T.inquieta) * 12) * iq, { pernas: lerp(0.9, 0.7, d), passo: t * (iq ? 34 : 6), sono: pisca(t, [8.86]) }); }
    q.poltrona(c, x, 212 - 26 * tr, 1, g, true);
  };
  /** A aranha corre por dentro da roda; para tonta no chão. */
  const corredora = (c: Ctx, t: number, treme: number) => {
    if (t < T.corre) return; const e = pr(t, T.corre, T.corre + 0.14, SAI), a = 0.18 * Math.sin(t * 9) * (1 - pr(t, T.para, T.para + 0.1)), tonta = pr(t, T.para, T.para + 0.1), R0 = 208;
    const x = QX + treme + Math.sin(a) * R0 * e - 56 * (1 - e) - 90 * tonta, y = QY + lerp(76, Math.cos(a) * R0 - 24, e);
    p.aranha(c, x, y - 60 * Math.max(0, batida(t, T.porta, 1.4, 5, 14)), 0.78, -a + 0.3 * Math.sin(t * 13) * tonta * Math.exp(-3 * (t - T.para)), { pernas: 1, passo: t * (tonta ? 7 : 46), sono: pisca(t, [10.72]) });
    if (!tonta) for (let i = 0; i < 3; i++) { const b0 = 0.6 + i * 0.35 + (t * 6) % 0.35; traco(c, Array.from({ length: 7 }, (_, j) => [QX + Math.sin(-b0 - j * 0.05) * 262, QY + Math.cos(b0 + j * 0.05) * 262] as P), K.CS, 7); }
  };

  // ---------- a caça ----------
  const PORTA: P = [QX + 176 * QK, QY + 60 * QK];
  const VEL = (t: number) => { const a = clamp((t - T.morro) / 0.4), f = clamp((t - (T.freia - 0.3)) / 0.5); return a * (1 - f); };
  const DES: number[] = [0]; for (let i = 1; i <= DURACAO * 60; i++) DES.push(DES[i - 1] + (VEL(i / 60) * 1150) / 60);
  const des = (t: number) => { const i = clamp(t * 60, 0, DES.length - 1.001), n = Math.floor(i); return lerp(DES[n], DES[n + 1], i - n); };
  const noiteK = (t: number) => pr(t, T.noite - 0.5, T.noite + 0.5, MACIO);
  const chaoY = (x: number, t: number, sai: number) => 1560 + 20 * (Math.sin((x + des(t)) / 210) + 0.4 * Math.sin(((x + des(t)) / 210) * 2.3 + 1)) + 600 * sai;
  const campo = (c: Ctx, t: number, sobe: number, sai: number) => {
    const n = noiteK(t); c.fillStyle = mistura(K.V2, K.V0, n); c.fillRect(0, 0, W, H); if (n > 0) { c.save(); c.globalAlpha = n; ceu(c, t); c.restore(); }
    const u = pr(t, 11.5, 14.4, (k) => k), a = Math.PI * (1.02 - 1.06 * u), x = 540 + 520 * Math.cos(a), y = 1180 - 560 * Math.sin(a) + 900 * pr(t, 14.0, 14.5, ENTRA); if (t < 14.6) { em(c, x, y, 1, t * 0.6, () => { for (let i = 0; i < 14; i++) { const r = (i / 14) * 6.283, l = i % 2 ? 40 : 66; poli(c, [[Math.cos(r - 0.12) * 92, Math.sin(r - 0.12) * 92], [Math.cos(r) * (92 + l), Math.sin(r) * (92 + l)], [Math.cos(r + 0.12) * 92, Math.sin(r + 0.12) * 92]], K.OU); } }); q.bola(c, x + 4, y + 4, 80, K.OE); q.bola(c, x, y, 78, mistura(K.OC, K.VC, pr(t, 13.4, 14.2, MACIO))); }
    if (t > 14.3) q.lua(c, LX, lerp(1500, 640, pr(t, 14.3, 15.1, SAI)), 60);
    const d = des(t), s = 700 * (1 - sobe) + 700 * sai; c.save(); c.translate(0, s); q.morro(c, 1290, 60, 230, d * 0.25, mistura("#256054", "#12382F", n)); const f = q.morro(c, 1420, 44, 170, d * 0.55, mistura(K.V1, "#103129", n)); void f;
    for (let i = 0; i < 6; i++) { const X = ((((i * 290 - d * 0.55) % 1740) + 1740) % 1740) - 300; z.pinheiro(c, X, 1420 + 44 * (Math.sin((X + d * 0.55) / 170) + 0.4 * Math.sin(((X + d * 0.55) / 170) * 2.3 + 1)) + 14, 0.62 + 0.16 * (i % 3), 0.02 * Math.sin(t * 2 + i)); }
    q.morro(c, 1560, 20, 210, d, mistura("#0F322B", "#0B241F", n)); c.save(); for (let i = 0; i < 9; i++) { const X = ((((i * 190 - d) % 1710) + 1710) % 1710) - 260, Y = chaoY(X, t, 0) + 40 + 60 * (i % 3); for (const g of [-0.5, 0, 0.5]) traco(c, [[X, Y], [X + 30 * g, Y - 34]], K.V2, 7); } c.restore(); c.restore();
  };
  const cacadora = (c: Ctx, t: number, x: number, y: number, k: number, o: { corre: number; rede: number; chap: number; sono?: number; g?: number }) => { const s = Math.sin(t * 26) * o.corre; if (o.rede > 0) q.rede(c, x + 86 * k, y + 6 - 12 * s, 0.98 * o.rede, 0.5 + 0.28 * Math.sin(t * 13) * o.corre, o.corre); p.aranha(c, x, y - 16 * Math.abs(s), k, o.g ?? 0.1 * o.corre, { gorro: o.chap > 0 ? 0 : 1, pernas: 1, passo: t * (o.corre ? 30 : 7), sono: o.sono ?? 0 }); if (o.chap > 0) p.chapeu(c, 3, x + 6 * o.corre, y - 40 - 16 * Math.abs(s) - 260 * (1 - o.chap), 0.9 * k, 0.1 * o.corre + 1.6 * (1 - o.chap)); };
  const GAL = (t: number) => 0.5 - 0.5 * Math.cos(t * 17);
  /** A caçadora: entra correndo, recusa o presente e pula na cama. */
  const dona3 = (c: Ctx, t: number) => {
    if (t > T.caca - 0.3) { const v = pr(t, T.caca - 0.3, T.caca + 0.2, SAI), corre = VEL(t), xa = lerp(-240, 236 + 40 * Math.sin(t * 2.3) * corre, v), nao = pr(t, T.recusa - 0.16, T.recusa, SAI) * (1 - pr(t, T.some + 0.1, T.some + 0.24)), pulo = pr(t, T.cama + 0.08, T.deita, VAIVEM), y = chaoY(xa, t, 0) - 104;
      const alvo: P = [CX - 215, CYC - 112]; cacadora(c, t, lerp(xa, alvo[0], pulo) + (nao ? 16 * Math.sin(t * 24) * nao : 0), lerp(y, alvo[1], pulo) - 190 * Math.sin(Math.PI * pulo), lerp(1, 0.86, pulo), { corre, rede: 1 - pr(t, T.freia + 0.4, T.freia + 0.6, ENTRA), chap: 1 - pr(t, T.some, T.some + 0.2, ENTRA), sono: nao > 0.3 ? 1 : pisca(t, [14.8]), g: nao * 0.1 * Math.sin(t * 24) + 0.1 * corre });
      if (nao > 0) { const rec = pr(t, T.recusa, T.some + 0.3, ENTRA), ex = xa + 60 + 120 * nao; poli(c, [[xa + 50, y + 4], [ex - 10, y - 34], [ex + 40 * rec + 14, y - 12], [ex + 40 * rec, y + 6], [ex - 10, y - 10], [xa + 50, y + 26]], K.V2); } }
  };
  const ato3 = (c: Ctx, t: number, chao?: () => void) => {
    const R = 2300 * pr(t, T.sai, T.sai + 0.5, (k) => k ** 1.6), sai = pr(t, T.some, T.some + 0.34, ENTRA);
    if (R < 2200) ato2(c, t);
    c.save(); c.beginPath(); c.arc(PORTA[0], PORTA[1], R, 0, 7); c.clip(); campo(c, t, pr(t, T.morro - 0.05, T.morro + 0.4, SAI), sai); c.restore(); chao?.();
    // lebre: salta da porta, foge, para
    const e = pr(t, T.sai - 0.04, T.sai + 0.44, SAI), fre = pr(t, T.freia - 0.12, T.freia + 0.14, MACIO), xl = t < T.sai + 0.44 ? lerp(PORTA[0], 700, e) : lerp(700 + 60 * Math.sin((t - T.sai - 0.44) * 1.7), 560, pr(t, T.freia - 0.3, T.freia + 0.3, VAIVEM)), kl = lerp(0.62 * QK, 1.06, e), gl = GAL(t), yl = lerp(PORTA[1] - 34, chaoY(xl, t, sai) - 100, e) - (70 * gl * (1 - fre) + 180 * Math.sin(Math.PI * e)) * (e < 1 ? 1 : 1);
    const pr0 = pr(t, T.caixa, T.caixa + 0.26, ASSENTA), rec = pr(t, T.recusa, T.some + 0.3, ENTRA), bx = 560 + 900 * rec, by = 1590 + 12 * Math.sin(t * 40) * (rec > 0 ? 1 : 0);
    if (t < T.caixa + 0.1) q.lebre(c, xl, yl, kl, lerp(-0.12 * Math.cos(t * 17), 0, fre) * e, lerp(gl, 0, fre), fre);
    if (t > T.caixa && rec < 1) { const tp = t < T.caixa + 0.26 ? 1 - pr(t, T.caixa + 0.04, T.caixa + 0.24, PESO) : pr(t, T.tampa, T.tampa + 0.22, ASSENTA), sb = pr(t, T.tampa, T.tampa + 0.22, ASSENTA) + (1 - pr(t, T.caixa + 0.04, T.caixa + 0.2, ENTRA)); c.save(); q.presente(c, bx, by + 500 * (1 - pr0), 1.02, 0.12 * rec + batida(t, T.caixa + 0.24, 0.05, 8, 26), tp * 0.62 + (t > T.tampa + 0.3 ? 0.025 * Math.sin(t * 6) : 0), () => { if (t < T.caixa + 0.1) return; c.save(); c.beginPath(); c.rect(-400, -900, 800, 900 - 200); c.clip(); q.lebre(c, 0, lerp(-90, -270, clamp(sb)), 0.92, 0, 0, 1); if (t > T.tampa) q.laco(c, 82, -262 + 0.1 * Math.sin(t * 6), 0.42); c.restore(); }); c.restore(); }
    if (!chao) dona3(c, t);
  };

  // ---------- noite 2: quieto num quarto, sem celular ----------
  const ato4 = (c: Ctx, t: number) => {
    const en = pr(t, T.cama, T.cama + 0.42, ASSENTA), sobe = pr(t, 17.3, 19.2, VAIVEM), b = boia(t), bt: Cama = { x: b.x * sobe + CX * (1 - sobe) + 1150 * (1 - en), y: lerp(CYC + batida(t, T.deita, 12, 8, 24), b.y, sobe), g: b.g * sobe };
    const nivel = 640 * (1 - pr(t, 17.0, 18.9, SAI)), cerca = pr(t, 18.4, 19.6);
    const chao = () => { if (t > T.some + 0.1) { const f = pr(t, T.some + 0.1, T.some + 0.4, SAI) * (1 - pr(t, 17.6, 18.4, ENTRA)); if (f > 0) { c.fillStyle = K.V1; c.fillRect(-20, 1400 + 560 * (1 - f), W + 40, 700); c.fillStyle = K.V2; c.fillRect(-20, 1400 + 560 * (1 - f), W + 40, 9); } } };
    if (t < T.some + 0.4) ato3(c, t, chao); else { c.fillStyle = K.V0; c.fillRect(0, 0, W, H); ceu(c, t); q.lua(c, LX, 640, 60); chao(); }
    if (t > 16.9) fins(c, t, 0, 0.2 * cerca, 1330 + nivel); q.mar(c, 1330 + nivel, t, 0);
    const deitou = t >= T.deita, est = pr(t, T.mao, 19.5, VAIVEM), agu = pr(t, 17.6, 17.8), [cx0, cy0] = [lerp(1300, 816, pr(t, T.celular, T.celular + 0.4, ASSENTA)), 850 + 14 * Math.sin(t * 3)], luz = pr(t, T.acende, T.acende + 0.1), vib = luz * 0.09 * Math.sin(t * 70) * (Math.sin(t * 9) > -0.2 ? 1 : 0);
    if (t > T.cama) cama(c, t, bt, deitou ? 1 - 0.1 * est : 0.1, deitou ? () => { p.aranha(c, -215, -112 - 14 * est, 0.86, 0.03 * Math.sin(t * 40) * agu * (1 - luz), { pernas: 0, sono: (t < 17.0 || pisca(t, [17.9, 18.3])) ? 1 : 0 }); } : null);
    if (!deitou) dona3(c, t);
    // uma pata sai da coberta atrás do celular
    if (est > 0) { const a0 = gira(bt.x, bt.y, bt.g, 40, -96), a: P = [lerp(a0[0], cx0 - 84, est), lerp(a0[1], cy0 + 50, est)], m: P = [lerp(a0[0], 640, est), lerp(a0[1], 960, est)]; const v = curva([a0, lp(m, a0, 0.1), a], 10); poli(c, faixa(v, 34, 17), K.V2); poli(c, faixa(v, 12, 6), K.V3); }
    q.mar(c, 1380 + nivel, t, 1); fins(c, t, 1, 0.2 * cerca, 1372 + nivel); q.mar(c, 1450 + nivel, t, 2); vultos(c, t, nivel);
    if (t > T.celular - 0.05) { traco(c, curva([[1100, 600], [Math.min(1090, cx0 + 90), 630], [cx0, cy0 - 100]], 8), K.CR, 4); q.celular(c, cx0, cy0, 1, 0.08 * Math.sin(t * 3) + vib, luz); }
  };
  const faixa = (v: P[], a: number, b: number): P[] => { const e: P[] = [], d: P[] = []; v.forEach((o, i) => { const m = v[Math.max(0, i - 1)], n = v[Math.min(v.length - 1, i + 1)], L = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1, w = lerp(a, b, i / (v.length - 1)) / 2; e.push([o[0] - ((n[1] - m[1]) / L) * w, o[1] + ((n[0] - m[0]) / L) * w]); d.push([o[0] + ((n[1] - m[1]) / L) * w, o[1] - ((n[0] - m[0]) / L) * w]); }); return [...e, ...d.reverse()]; };

  // ---------- câmera, fundo do texto, quadro ----------
  const camera = criaCamera([[0, 1], [T.molha, 1.06], [T.bote, 1.02], [T.morde, 1.07], [T.afunda + 0.3, 1], [T.relogio, 1.03], [T.gola + 0.2, 1], [T.larga, 1.035], [T.pousa + 0.02, 1], [T.nuvem, 1.04], [T.curativo, 1.05], [T.abre + 0.3, 1], [T.corre, 1.05], [T.para, 1.09], [T.para + 0.2, 1.02], [T.sai, 1.06], [T.sai + 0.5, 1], [T.noite, 1.05], [T.caixa, 1], [T.recusa, 1.04], [T.cama + 0.3, 1], [DURACAO, 1.06]]);
  const escuro = (t: number): Escuro => {
    const e = camera(t); if (t < T.pousa - 0.02) return true;
    if (t < T.pousa + 0.46) { const R = 2000 * pr(t, T.pousa - 0.02, T.pousa + 0.46, MACIO); return R > 1750 ? false : foraDoDisco(540, CHAO, R, e); }
    if (t < T.sai) return false;
    if (t < T.sai + 0.5) return noDisco(PORTA[0], PORTA[1], 2300 * pr(t, T.sai, T.sai + 0.5, (k) => k ** 1.6), e);
    return true;
  };
  const instante = (c: Ctx, t: number) => {
    c.save(); const e = camera(t), ab = 1 + 0.16 * (1 - pr(t, 0, 1.7, (k) => 1 - (1 - k) ** 2));
    c.translate(540, 900); c.scale(ab, ab); c.translate(-540, -900); c.translate(540, CY); c.scale(e, e); c.translate(-540, -CY);
    if (t < T.pousa - 0.02) ato1(c, t); else if (t < T.sai) ato2(c, t); else if (t < T.cama) ato3(c, t); else ato4(c, t);
    c.restore(); texto(c, t, escuro(t));
  };
  return { quadro: criaQuadro(instante) };
};
