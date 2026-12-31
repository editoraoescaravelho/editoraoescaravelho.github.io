import { ASSENTA, type Ctx, ENTRA, MACIO, type P, SAI, VAIVEM, circ, clamp, lerp, lp, poli, pr, quartos, sorteio, vira } from "../../anuncios/krakatit/base";
import { K, curva, deP, em, fita, mistura, traco, tramas } from "../classico/kit";
import { criaPecas } from "../classico/pecas";
import { type Bloco, type Escuro, criaTexto } from "../classico/texto";
import { CY, H, type Tempo, W, ceu, comFolga, criaCamera, criaQuadro, foraDoDisco, noDisco } from "../frase/comum";
import { criaPromessa } from "./pecas";

// "Promessa de Ano-Novo é golpe." (Oscar Wilde, na boca de Lorde Henry). A aranha vende promessa de dentro do sobretudo; o sobretudo
// vira o de Wilde, a lista vira cheque, o cheque volta sem fundo e vira o retrato do rapaz. No fim ela oferece a mercadoria quebrada.
export const DURACAO = 17.3;

/** Tempos das ações (o som usa os mesmos: scripts/mixar_vetor_frase.py). */
export const T = {
  golpe: 1.62, fecha: 2.08, foge: 2.42, moeda: 3.46, tinge: 3.34, veste: 3.62, cravo: 3.98,
  larga: 4.3, pousa: 4.66, lista: 4.78, ticks: [5.0, 5.18, 5.36], cheque: 5.6, assina: 6.02, rasga: 6.44, banco: 6.72, entra: 7.04,
  volta: 7.5, carimbo: 7.84, livro: 8.46, moldura: 8.72, rapaz: 9.16, jura: 10.6, aureola: 11.12, asas: 11.66,
  sol: 12.5, solta: 13.36, clang: 13.72, chifre: 14.1, troca: 14.44, abre: 15.26,
};

const BLOCOS: Bloco[] = [
  { l: [[0, 1, 2], [3, 4]], y: 250, tam: 112, ate: 2.2, destaque: [4], inteiro: true },
  { l: [[5, 6], [7, 8]], y: 250, tam: 112, ate: 3.4, destaque: [] },
  { l: [[9, 10]], y: 290, tam: 142, ate: 4.5, destaque: [9, 10] },
  { l: [[11, 12], [13, 14]], y: 250, tam: 112, ate: 5.94, destaque: [14] },
  { l: [[15, 16, 17], [18]], y: 250, tam: 112, ate: 6.64, destaque: [] },
  { l: [[19, 20], [21, 22, 23, 24]], y: 250, tam: 112, ate: 8.4, destaque: [22] },
  { l: [[25, 26], [27, 28, 29]], y: 250, tam: 112, ate: 9.74, destaque: [] },
  { l: [[30, 31, 32], [33, 34, 35]], y: 250, tam: 112, ate: 11.04, destaque: [35] },
  { l: [[36, 37], [38, 39]], y: 250, tam: 112, ate: 12.44, destaque: [39] },
  { l: [[40, 41, 42], [43, 44]], y: 250, tam: 112, ate: 13.76, destaque: [] },
  { l: [[45, 46]], y: 290, tam: 142, ate: 14.52, destaque: [45, 46] },
  { l: [[47, 48, 49], [50, 51]], y: 250, tam: 112, ate: 99, destaque: [51] },
];
const YB = 1500;

export const criaFilme = (palavras: Tempo[]) => {
  const G = tramas(), p = criaPecas(G), q = criaPromessa(G), texto = criaTexto(comFolga(palavras), BLOCOS);
  const batida = (t: number, em0: number, a = 1, v = 9, w = 22) => (t > em0 ? a * Math.exp(-v * (t - em0)) * Math.sin(w * (t - em0)) : 0);
  const pisca = (t: number, m: number[]) => (m.some((a) => t > a && t < a + 0.09) ? 1 : 0);

  // ---------- a mercadoria pendurada no forro ----------
  type Bem = { onde: "c" | "e" | "d"; x: number; y: number; k: number; l: number; f: (c: Ctx, q0: number, t: number) => void; et: P };
  const BENS: Bem[] = [
    { onde: "c", x: 540, y: 1120, k: 1.5, l: 120, f: (c, k) => q.porco(c, k), et: [66, 40] },
    { onde: "c", x: 456, y: 1390, k: 1.2, l: 90, f: (c, k, t) => q.despertador(c, k, t), et: [48, 44] },
    { onde: "c", x: 636, y: 1420, k: 1.15, l: 90, f: (c, k) => q.livro(c, k), et: [44, 50] },
    { onde: "e", x: 172, y: 1170, k: 1.12, l: 110, f: (c, k) => q.haltere(c, k), et: [70, 38] },
    { onde: "e", x: 164, y: 1450, k: 1.16, l: 100, f: (c, k) => { if (k > 0) q.talo(c); else p.maca(c, 0, 0, 0.62, 0, 1, 0); }, et: [46, 36] },
    { onde: "d", x: 908, y: 1170, k: 1.2, l: 110, f: (c, k) => q.coracao(c, k), et: [40, 44] },
    { onde: "d", x: 910, y: 1450, k: 1.08, l: 100, f: (c, k) => q.tenis(c, k), et: [70, 34] },
  ];
  /** queda: hora em que os barbantes arrebentam (cada peça num instante); quebrado: 0 nova, 1 estragada. */
  const pendura = (c: Ctx, t: number, onde: Bem["onde"], queda: number, quebrado: number, desde: number) => BENS.forEach((b, i) => {
    if (b.onde !== onde) return;
    const g = 0.13 * Math.sin(t * 4.4 + i * 1.9) * (1 + 1.6 * Math.exp(-3 * Math.max(0, t - desde))), u = Math.max(0, t - queda - i * 0.035);
    if (u <= 0) em(c, b.x, b.y - b.l * 1.2, 1, g, () => { traco(c, [[0, -26], [0, b.l * 1.2 - 40 * b.k]], K.OC, 4); circ(c, 0, -26, 8, K.OU); em(c, 0, b.l * 1.2, b.k, 0, () => { b.f(c, quebrado, t); q.etiqueta(c, b.et[0], b.et[1] - 12, -g * 1.6 + 0.1); }); });
    else em(c, b.x, b.y + 2600 * u * u, b.k, g + (i % 2 ? 5 : -5) * u, () => { b.f(c, quebrado, t); q.etiqueta(c, b.et[0], b.et[1] - 12, 0); });
  });
  /** A vendedora: ab 0..1 abre as abas; sobe 0..1 tira a aranha da gola. */
  const vendedora = (c: Ctx, t: number, ab: number, queda: number, quebrado: number, desde: number, cabeca: { x: number; y: number; g: number; chap: number; chapX?: number; sono?: number } | null) => {
    q.sobretudo(c, ab, () => pendura(c, t, "c", queda, quebrado, desde), () => pendura(c, t, "e", queda, quebrado, desde), () => pendura(c, t, "d", queda, quebrado, desde));
    if (cabeca) { p.aranha(c, cabeca.x, cabeca.y, 1.14, cabeca.g, { gorro: 0, pernas: 0, passo: t * 6, sono: cabeca.sono ?? 0 }); }
    q.gola(c);
    if (cabeca) q.fedora(c, cabeca.x + cabeca.g * 30 + (cabeca.chapX ?? 0), cabeca.y - 2 + cabeca.chap, 1.02, cabeca.g * 1.3 + 0.004 * (cabeca.chapX ?? 0));
    if (ab > 0.55) for (const s of [-1, 1]) { const f = lerp(548, 30, ab), k = clamp((ab - 0.55) / 0.3); c.save(); if (s > 0) { c.translate(1080, 0); c.scale(-1, 1); } for (const y of [1120, 1166, 1212]) traco(c, curva([[f + 2 - 30 * k, y + 14], [f + 20, y - 4], [f + 56 * k, y + 4 + 3 * Math.sin(t * 5 + y)]], 6), s < 0 ? K.V2 : K.V1, 20); c.restore(); }
  };

  // ---------- noite 1: a oferta, o casaco vazio, Wilde ----------
  const FIO = (t: number): P => [886 + 6 * Math.sin(t * 2.4), 664];
  const ato1 = (c: Ctx, t: number) => {
    ceu(c, t);
    const ab = t < T.golpe ? lerp(0.7, 1, pr(t, 0, 0.7, ASSENTA)) - 0.03 * Math.sin(t * 5) * Math.min(1, t * 2) : 1 - pr(t, T.fecha - 0.24, T.fecha, ENTRA), sus = pr(t, T.golpe, T.golpe + 0.12, SAI);
    const bal = pr(t, T.larga, T.pousa, VAIVEM), tinge = pr(t, T.tinge, T.tinge + 0.36, MACIO), veste = pr(t, T.veste, T.veste + 0.34, ASSENTA);
    const olha = 0.1 * Math.sin(t * 3.1) * (1 - sus), cab = { x: 540 + 60 * olha, y: 692 - 14 * sus + 5 * Math.sin(t * 4), g: olha, chap: -40 * Math.max(0, batida(t, T.golpe, 1.6, 5, 14)), sono: pisca(t, [0.9]) };
    const treme = batida(t, T.fecha, 0.014, 9, 34) + batida(t, T.foge + 0.02, 0.02, 8, 30);
    const mo = moedaEm(t), dentroDoCasaco = t < T.moeda + 0.14;
    if (t > 3.0 && dentroDoCasaco) q.moeda(c, mo.x, mo.y, mo.r, mo.v, mo.f, mo.g);
    em(c, 540, 1800, 1 + treme, 0, () => { c.translate(-540, -1800);
      if (t < T.tinge) vendedora(c, t, ab, T.golpe, 0, 0, t < T.foge ? cab : null); else { q.wilde(c, tinge, veste, bal, YB); if (veste < 0.4) em(c, 0, 0, 1, 0, () => { c.globalAlpha = 1; q.gola(c, 1 - pr(t, T.veste - 0.14, T.veste + 0.06, ENTRA)); }); }
    }, 1 - treme);
    // chapéu que fica no ar e se parte em cabelo; a moeda desce no lugar da cabeça
    const hk = pr(t, T.moeda + 0.02, T.moeda + 0.4, VAIVEM), sai = pr(t, T.larga, T.pousa, ENTRA), flut = -34 * pr(t, T.foge, T.foge + 0.2, SAI) * (1 - hk) + 9 * Math.sin(t * 5) * (1 - hk) - 40 * Math.max(0, batida(t, T.foge, 1, 5, 12)) - 60 * Math.max(0, batida(t, 3.2, 1, 6, 11)) * (1 - hk);
    if (!dentroDoCasaco && t < T.larga + 0.02) q.moeda(c, mo.x, mo.y, mo.r, mo.v, mo.f, mo.g);
    if (t >= T.foge && t < T.pousa) {
      if (hk <= 0) q.fedora(c, 540, 690 + flut, 1.02, 0.09 * Math.sin(t * 4.2));
      else for (const s of [0, 1]) { c.save(); c.translate((s ? 1 : -1) * 860 * sai, 700 * sai); c.translate(540, 760); c.rotate((s ? 1 : -1) * 1.1 * sai); c.translate(-540, -760); q.cabelo(c, s === 1, hk, 28 + flut); c.restore(); }
    }
    if (t > T.veste) { const g = pr(t, T.veste + 0.06, T.veste + 0.38, ASSENTA) * (1 - sai); if (g > 0) q.gravata(c, 540, 962 + 500 * sai, 1.02 * g, 0.03 * Math.sin(t * 5)); }
    if (t > T.cravo) { const g = pr(t, T.cravo, T.cravo + 0.24, ASSENTA) * (1 - sai); if (g > 0) q.cravo(c, 384, 1128 + 300 * sai, 1.06 * g, 0.5 * (1 - g)); }
    // a aranha escapa pela gola e fica no fio
    if (t >= T.foge) { const u = pr(t, T.foge, 3.0, SAI), v = pr(t, 2.6, 3.24, VAIVEM), a = FIO(t), x = lerp(540, a[0], v), y = lerp(690, 640, u) + (a[1] - 640) * v, s2 = pr(t, T.larga, T.pousa, ENTRA); traco(c, curva([[1100, 560], [lerp(900, 1010, v), 578], [x + 8 + 300 * s2, y - 66]], 8), K.CR, 4); p.aranha(c, x + 420 * s2, y, lerp(1.14, 0.9, v), (1 - v) * 6.28 * u, { pernas: u, passo: t * (v < 1 ? 20 : 7), sono: pisca(t, [3.7]) }); }
  };
  // ---------- a moeda ----------
  const moedaEm = (t: number) => {
    if (t < T.larga) { const u = pr(t, 3.0, T.moeda + 0.08, (k) => 1 + 3.4 * (k - 1) ** 3 + 2.4 * (k - 1) ** 2), y = lerp(1120, 792, u), giro = 9.42 * (1 - pr(t, 3.0, T.moeda + 0.2, (k) => 1 - (1 - k) ** 1.6)); return { x: 540, y, r: 148, v: Math.cos(giro), f: 1, g: 0.03 * Math.sin(t * 4) }; }
    const u = clamp((t - T.larga) / (T.pousa - T.larga)), e = u ** 2.1; return { x: lerp(540, 540, e), y: lerp(792, YB - 6, e) - 36 * Math.sin(Math.PI * clamp(u * 1.6)) * (u < 0.63 ? 1 : 0), r: lerp(148, 120, e), v: 1, f: lerp(1, 0.24, u ** 1.5), g: 0.2 * u };
  };

  // ---------- dia: lista, cheque, banco ----------
  const ITENS = [(c: Ctx) => q.haltere(c), (c: Ctx) => q.livro(c), (c: Ctx) => q.porco(c)];
  const CHQ = { x: 540, y: 960, w: 880, h: 412, g: -0.045 };
  const folhaEm = (t: number) => {
    const s = pr(t, T.lista - 0.08, T.lista + 0.26, ASSENTA), k = pr(t, T.cheque - 0.16, T.cheque + 0.2, VAIVEM), bate = [...T.ticks].reduce((a, b) => a + batida(t, b, 0.012, 12, 34), 0);
    const o = { x: 540, y: lerp(lerp(2000, 1020, s), CHQ.y, k), w: lerp(600, CHQ.w, k), h: lerp(780, CHQ.h, k), g: lerp(-0.02 + bate, CHQ.g, k) - 0.5 * Math.sin(Math.PI * k) * 0.3 };
    const e = pr(t, T.rasga, T.entra, (u) => u ** 1.7); // rasgado, vai para a porta do banco
    if (e > 0) { const z = lerp(1, 0.1, e); return { x: lerp(CHQ.x, 540, e) + 120 * Math.sin(Math.PI * e), y: lerp(CHQ.y, YB - 180, e) - 150 * Math.sin(Math.PI * e), w: CHQ.w * z, h: CHQ.h * z, g: CHQ.g + 6.28 * e }; }
    return o;
  };
  const voltaEm = (t: number) => { const e = pr(t, T.volta, T.carimbo - 0.02, SAI), z = lerp(0.1, 1.06, e) - 0.06 * pr(t, T.carimbo, T.carimbo + 0.12), k = pr(t, T.livro, T.moldura, VAIVEM); return { x: 540, y: lerp(lerp(YB - 180, 1000, e), 1110, k), w: lerp(CHQ.w * z, 520, k), h: lerp(CHQ.h * z, 700, k), g: lerp(lerp(-6.28, 0.05, e) + batida(t, T.carimbo, 0.03, 9, 30), 0, k) - 0.2 * Math.sin(Math.PI * k) }; };
  const ato2 = (c: Ctx, t: number) => {
    const R = 2000 * pr(t, T.pousa - 0.02, T.pousa + 0.46, MACIO);
    if (R < 1700) ato1(c, t);
    circ(c, 540, YB, R, K.OU);
    if (R > 60 && t < T.pousa + 0.5) { c.save(); c.globalAlpha = 1 - clamp((t - T.pousa) / 0.5); c.beginPath(); c.arc(540, YB, R, 0, 7); c.strokeStyle = K.OC; c.lineWidth = 40; c.stroke(); c.restore(); }
    const desce = 700 * pr(t, T.livro, T.moldura + 0.1, ENTRA), soco = batida(t, T.pousa, 8, 9, 26) + batida(t, T.banco + 0.24, 10, 9, 26) + batida(t, T.volta, 9, 8, 28);
    const kb = pr(t, T.banco - 0.12, T.banco + 0.26, ASSENTA), porta = Math.max(pr(t, T.banco + 0.1, T.entra - 0.08, SAI) * (1 - pr(t, T.entra + 0.06, T.entra + 0.16, ENTRA)), pr(t, T.volta - 0.06, T.volta + 0.06, SAI));
    c.save(); c.translate(0, desce);
    if (kb > 0) q.banco(c, 540, YB + soco, 1.02 * kb, porta, 0.05 * batida(t, T.entra + 0.16, 1, 5, 40) + 0.09 * batida(t, T.volta, 1, 7, 26), () => { if (t > T.volta) { p.teia(c, -88, -330, 96, 0.3, 0); } });
    // balcão
    c.fillStyle = K.V2; c.fillRect(-20, YB + soco, W + 40, 600); c.save(); c.globalAlpha = 0.5; c.fillStyle = G.verde; c.fillRect(-20, YB, W + 40, 600); c.restore(); c.fillStyle = K.V1; c.fillRect(760, YB + soco, 500, 600); c.fillStyle = K.CR; c.fillRect(-20, YB + soco - 6, W + 40, 16); c.fillStyle = K.V1; c.fillRect(-20, YB + soco + 60, W + 40, 8);
    if (t < T.banco) { const some = pr(t, T.lista - 0.04, T.lista + 0.2, VAIVEM); q.moeda(c, lerp(540, 176, some), YB - 8 + soco, 120, 1, 0.24); }
    else { const some = pr(t, T.banco, T.banco + 0.3, ENTRA); if (some < 1) q.moeda(c, 176 - 400 * some, YB - 8, 120, 1, 0.24); }
    c.restore();
    // a aranha: risca a lista, assina, corre para ver
    const f = folhaEm(t);
    if (t > T.lista - 0.1 && t < T.entra) { const k = pr(t, T.cheque - 0.16, T.cheque + 0.2, VAIVEM), tk = T.ticks.reduce((a, b) => a + pr(t, b - 0.08, b + 0.04), 0), as = pr(t, T.assina, T.rasga - 0.04, MACIO); q.folha(c, f, k, tk, as, 0, ITENS);
      const vem = pr(t, T.lista, T.ticks[0] - 0.08, SAI), linha = clamp(tk, 0, 2), risca: P = [f.x - f.w * 0.36 + 60 * (tk % 1), f.y + (linha - 1) * f.h * 0.29 - 20 * Math.sin((tk % 1) * Math.PI)], ass = q.pontaDaAssinatura(f, as), alvo = lp(risca, ass, k), vai = pr(t, T.rasga - 0.02, T.rasga + 0.3, ENTRA), b = lp([1300, 700], alvo, vem);
      q.caneta(c, b[0] + 700 * vai, b[1] - 300 * vai, 0.92, 0.62 + 0.14 * Math.sin(t * 30) * (as > 0 && as < 1 ? 1 : 0)); }
    if (t > T.volta - 0.02) {
      const vt = voltaEm(t), sm = pr(t, T.volta + 0.04, 8.5, SAI); if (sm < 1) for (let i = 0; i < 2; i++) { const a = t * 3 + i * 2.6; q.traca(c, 540 + (i ? 1 : -1) * 330 * sm + 40 * Math.sin(a), YB - 210 - 560 * sm + 30 * Math.cos(a * 1.7), 1.15 * Math.min(1, sm * 4), t + i); }
      q.folha(c, vt, 1, 3, 1, clamp((t - T.carimbo + 0.12) / 0.14), ITENS);
    }
    // espia por trás do balcão
    if (t > T.entra - 0.3) { const e = pr(t, T.entra - 0.3, T.entra, ASSENTA) * (1 - pr(t, T.carimbo - 0.16, T.carimbo + 0.04, ENTRA)); if (e > 0) p.aranha(c, 908, lerp(YB + 160, YB - 96, e) + soco * 2, 0.96, -0.12 + 0.08 * Math.sin(t * 5), { pernas: 0.8, passo: t * 8, sono: pisca(t, [7.24]) }); }
  };

  // ---------- o retrato ----------
  const QX = 540, QY = 1110, QW = 520, QH = 700;
  const rs = sorteio(8), RAIOS = Array.from({ length: 16 }, (_, i) => [(i / 16) * 2 * Math.PI, i % 2 ? 60 : 92 + rs() * 10] as const);
  const cena = (c: Ctx, t: number) => { // fundo do ato 3: dia que passa
    const n = pr(t, 13.3, 14.2, MACIO); c.fillStyle = mistura(K.V2, K.V0, n); c.fillRect(0, 0, W, H); c.save(); c.globalAlpha = 0.4 * (1 - n); c.fillStyle = G.escuro; c.fillRect(0, 0, W, H); c.restore(); if (n > 0) { c.save(); c.globalAlpha = n; ceu(c, t); c.restore(); }
  };
  /** O que está pintado na tela do quadro (tela 0..1 abre a pintura por cima do cheque). */
  const tela3 = (c: Ctx, t: number, tela: number) => { const w2 = QW, h2 = QH; if (t < T.moldura + 0.12) { q.folha(c, { x: 0, y: 0, w: voltaEm(t).w, h: voltaEm(t).h, g: 0 }, 1, 3, 1, 1, ITENS); c.beginPath(); c.arc(0, 0, 520 * tela, 0, 7); c.clip(); } c.fillStyle = K.VE; c.fillRect(-w2, -h2, 2 * w2, 2 * h2); c.fillStyle = K.VM; c.beginPath(); c.arc(0, -20, 300, 0, 7); c.fill(); c.globalAlpha = 0.6; c.fillStyle = G.verm; c.fillRect(-w2, -h2, 2 * w2, 2 * h2); c.globalAlpha = 1;
        const e = pr(t, T.rapaz - 0.12, T.rapaz + 0.26, ASSENTA), re = 0.016 * Math.sin(t * 3); em(c, 0, 344 + 620 * (1 - e), 1 + re * 0.4, 0, () => q.rapaz(c, pr(t, T.jura, T.jura + 0.3, ASSENTA) * (1 - 0.9 * pr(t, T.chifre - 0.1, T.chifre + 0.2, VAIVEM)), t > T.chifre ? pr(t, T.chifre, T.chifre + 0.24, ASSENTA) : 0, 0.05 * Math.sin(t * 2.2) - 0.1 * pr(t, T.jura, T.jura + 0.3, MACIO) + batida(t, T.clang, 0.12, 6, 20))); };
  const ato3 = (c: Ctx, t: number) => {
    const R = 2100 * pr(t, T.livro - 0.1, T.livro + 0.4, MACIO), some = pr(t, T.troca - 0.06, T.troca + 0.24, ENTRA);
    if (R < 1700) ato2(c, t);
    c.save(); c.beginPath(); c.arc(540, 1000, R, 0, 7); c.clip(); cena(c, t);
    // o sol atravessa o dia por trás do quadro
    if (t > T.sol) { const u = pr(t, T.sol, 14.3, (k) => k), a = Math.PI * (1.06 - 1.12 * u), x = 540 + 560 * Math.cos(a), y = 1330 - 640 * Math.sin(a) + 1200 * pr(t, 14.1, 14.62, ENTRA); em(c, x, y, 1, t * 0.5, () => { for (const [r, l] of RAIOS) poli(c, [[Math.cos(r - 0.1) * 128, Math.sin(r - 0.1) * 128], [Math.cos(r) * (128 + l), Math.sin(r) * (128 + l)], [Math.cos(r + 0.1) * 128, Math.sin(r + 0.1) * 128]], K.OU); }); circ(c, x + 5, y + 5, 112, K.OE); circ(c, x, y, 110, mistura(K.OC, K.VC, pr(t, 13.3, 14.1, MACIO))); }
    c.restore();
    const km = pr(t, T.moldura - 0.16, T.moldura + 0.24, ASSENTA), kc = pr(t, T.moldura, T.moldura + 0.4, SAI), cai = pr(t, T.solta, T.clang, (k) => k ** 2.2);
    if (kc > 0) { c.save(); c.translate(0, 1000 * (1 - kc) + 1100 * some); q.cavalete(c, QX, QY - 60); c.restore(); }
    // asas
    if (t > T.asas) { const a = pr(t, T.asas, T.asas + 0.34, ASSENTA), q0 = pr(t, T.solta + 0.08, T.solta + 1.1, (k) => k); for (const s of [-1, 1]) q.asa(c, QX + s * (QW / 2 + 30), QY + 20, 0.98 * a, s, 0.16 * Math.sin((t - T.asas) * 11) * (1 - pr(t, T.solta, T.solta + 0.1)) + 0.1, q0); }
    const tomba = batida(t, T.clang, 0.02, 6, 24) + batida(t, T.chifre, 0.012, 8, 30);
    const v = t < T.moldura ? voltaEm(t) : { x: QX, y: QY, w: QW, h: QH, g: 0 }, tela = pr(t, T.livro + 0.06, T.moldura + 0.1, VAIVEM);
    if (some <= 0) {
      if (km <= 0.02) q.folha(c, v, 1, 3, 1, 1, ITENS);
      if (km > 0.02) q.moldura(c, v.x, v.y, v.w, v.h, tomba, km, () => tela3(c, t, tela));
    }
    // auréola no arame, segura pela aranha em cima da moldura
    if (t > T.aureola - 0.3) {
      const sb = pr(t, T.aureola - 0.3, T.aureola, ASSENTA), y0 = 612, ax = 540, ay = lerp(650, 934, pr(t, T.aureola, T.aureola + 0.4, ASSENTA)), bal = 0.1 * Math.sin(t * 5);
      const hx = ax + 26 * Math.sin(t * 4) * (1 - cai) + 330 * pr(t, T.clang, T.clang + 0.7, (k) => k), hy = t < T.solta ? ay : t < T.clang ? lerp(ay, 1508, cai) : 1508 + 700 * pr(t, T.clang + 0.16, T.clang + 0.75, (k) => k ** 2) - 90 * Math.sin(Math.PI * clamp((t - T.clang) / 0.32));
      if (t > T.aureola) { if (t < T.solta) traco(c, [[ax, y0 - 30], [hx, hy - 28]], K.CR, 4); else if (t < T.solta + 0.4) traco(c, curva([[ax, y0 - 30], [ax + 20, y0 + 30], [ax - 10 + 30 * Math.sin(t * 30), y0 + 90 - 60 * pr(t, T.solta, T.solta + 0.4)]], 6), K.CR, 4); q.aureola(c, hx, hy, 1.06, bal + (t > T.solta ? 7 * (t - T.solta) : 0) * (t < T.clang ? 0.6 : 1), t < T.solta ? 0.3 : lerp(0.3, 0.8, cai)); }
      const pula = pr(t, T.troca - 0.1, T.troca + 0.22, VAIVEM), susto = Math.max(0, batida(t, T.clang, 40, 5, 12)); p.aranha(c, 540, lerp(y0 + 60, y0 - 46, sb) - susto + (690 - y0 + 46) * pula, lerp(0.7, 1.14, pula) * Math.min(1, sb * 1.4), 0.06 * Math.sin(t * 4), { pernas: 0.9 * (1 - pula), gorro: 1 - pula, passo: t * 7, sono: pisca(t, [12.2, 13.1]) });
    }
  };

  // ---------- noite 2: a mesma oferta, quebrada ----------
  const ato4 = (c: Ctx, t: number) => {
    const k = pr(t, T.troca - 0.06, T.troca + 0.28, VAIVEM), ab = pr(t, T.abre, T.abre + 0.24, ASSENTA) - 0.04 * Math.sin(t * 5) * pr(t, T.abre + 0.3, T.abre + 0.6) * (1 - pr(t, 16.8, 17.1)) - 0.3 * pr(t, 16.86, DURACAO, VAIVEM);
    if (k < 1) { ato3(c, t); const d = deP(vira(quartos(q.retangulo(QX, QY, QW + 132, QH + 132)), q.casacoQ, k, 40)); c.fillStyle = K.OU; c.fill(d); c.save(); c.clip(d); c.fillStyle = K.OE; c.fillRect(540, 300, 700, 1700); const e = 1 - k; if (e > 0.02) { c.save(); c.translate(QX, QY); c.scale(e, e); c.beginPath(); c.rect(-QW / 2, -QH / 2, QW, QH); c.clip(); tela3(c, t, 1); c.restore(); } c.restore(); const o = 1 - clamp(k / 0.3); if (o > 0) { c.save(); c.globalAlpha = o; q.moldura(c, QX, QY, QW, QH, 0, 1, () => tela3(c, t, 1)); c.restore(); } const de = clamp((k - 0.62) / 0.36); if (de > 0) { c.save(); c.globalAlpha = de; vendedora(c, t, 0, 99, 1, 99, null); c.restore(); } return; }
    cena(c, t);
    const olha = 0.12 * Math.sin((t - T.abre) * 2.6) * pr(t, T.abre, T.abre + 0.5), ck = pr(t, T.troca + 0.24, T.troca + 0.5, SAI), chapX = 760 * (1 - ck), chap = -36 * Math.sin(Math.PI * ck), sac = batida(t, T.abre + 0.2, 0.012, 7, 30);
    em(c, 540, 1800, 1 + sac, 0, () => { c.translate(-540, -1800); vendedora(c, t, ab, 99, 1 + batida(t, 15.6, 0.16, 3, 26) + batida(t, 16.3, 0.16, 3, 26), T.abre + 0.1, { x: 540 + 60 * olha, y: 692 + 5 * Math.sin(t * 4), g: olha, chap, chapX, sono: pisca(t, [15.0, 16.36]) }); }, 1 - sac);
  };

  // ---------- câmera, fundo do texto, quadro ----------
  const camera = criaCamera([[0, 1], [T.golpe, 1.045], [T.fecha + 0.1, 1], [T.moeda, 1.05], [T.veste + 0.2, 1], [T.larga, 1.035], [T.pousa + 0.02, 1], [T.cheque - 0.1, 1.05], [T.cheque + 0.3, 1], [T.rasga, 1.035], [T.banco + 0.1, 1], [T.volta, 1.06], [T.carimbo, 1], [T.livro, 1.04], [T.moldura + 0.1, 1], [T.jura, 1.05], [T.aureola, 1.02], [T.solta, 1.07], [T.clang + 0.1, 1.02], [T.troca, 1.05], [T.troca + 0.4, 1], [DURACAO, 1.055]]);
  const escuro = (t: number): Escuro => {
    const e = camera(t);
    if (t < T.pousa - 0.02) return true;
    if (t < T.pousa + 0.46) { const R = 2000 * pr(t, T.pousa - 0.02, T.pousa + 0.46, MACIO); return R > 1700 ? false : foraDoDisco(540, YB, R, e); }
    if (t < T.livro - 0.1) return false;
    if (t < T.livro + 0.4) return noDisco(540, 1000, 2100 * pr(t, T.livro - 0.1, T.livro + 0.4, MACIO), e);
    return true;
  };
  const instante = (c: Ctx, t: number) => {
    c.save();
    const e = camera(t), ab = 1 + 0.13 * (1 - pr(t, 0, 1.6, (k) => 1 - (1 - k) ** 2));
    c.translate(540, 640); c.scale(ab, ab); c.translate(-540, -640); c.translate(540, CY); c.scale(e, e); c.translate(-540, -CY);
    if (t < T.pousa - 0.02) { ato1(c, t); if (t > T.larga) { const m = moedaEm(t); if (t > T.larga + 0.2) { c.save(); c.globalAlpha = clamp((t - T.larga - 0.2) * 8); c.restore(); } q.moeda(c, m.x, m.y, m.r, m.v, m.f, m.g); } }
    else if (t < T.livro - 0.1) ato2(c, t); else if (t < T.troca - 0.06) ato3(c, t); else ato4(c, t);
    c.restore();
    texto(c, t, escuro(t));
  };
  void fita;
  return { quadro: criaQuadro(instante) };
};
