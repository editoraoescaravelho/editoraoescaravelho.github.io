import { ASSENTA, type Ctx, ENTRA, MACIO, type P, PESO, SAI, VAIVEM, circ, clamp, lerp, lp, poli, pr, sorteio } from "../../anuncios/krakatit/base";
import { K, curva, em, traco, tramas } from "../classico/kit";
import { criaPecas } from "../classico/pecas";
import { type Bloco, type Escuro, criaTexto } from "../classico/texto";
import { CY, H, type Tempo, W, ceu, comFolga, criaCamera, criaQuadro, foraDoDisco, noDisco } from "../frase/comum";
import { criaCeia } from "./pecas";

// "Quem exagerou na ceia ficou mais atraente." (Isaac Newton). O prato cheio puxa tudo; vira planeta, cabeça, prato de novo, e no fim
// quem puxa os talheres é a aranha, que repetiu. Mesma gramática do Twain (src/vetor/classico). Tempo em segundos do vídeo.
export const DURACAO = 17.9;

/** Tempos das ações (o som usa os mesmos: scripts/mixar_vetor_ceia.py). */
export const T = {
  acorda: 1.7, solta: 2.66, vapor: 3.2, levanta: 4.0, veste: 4.52, joga: 4.72, maca: 5.0, abre: 5.2, pousa: 5.52,
  comida: { farofa: 5.86, peru: 6.12, laranja: 6.36, panetone: 6.58, abacaxi: 6.9, uvas: 7.1 },
  puxa: 7.42, gruda: 8.46, para: 8.9, cai: 9.74, chao: 10.06, afasta: 10.5, terra: 11.46,
  encolhe: 12.02, mostrador: 12.44, oculos: 13.24, salta: 14.52, noite: 14.62, gorda: 15.04, pratos: [15.3, 15.74], puxa2: 16.2,
};

const BLOCOS: Bloco[] = [
  { l: [[0, 1, 2, 3], [4, 5, 6]], y: 236, tam: 112, ate: 2.98, destaque: [6], inteiro: true, entre: 1.16 },
  { l: [[7, 8], [9, 10]], y: 250, tam: 112, ate: 4.16, destaque: [] },
  { l: [[11, 12]], y: 290, tam: 142, ate: 5.4, destaque: [11, 12] },
  { l: [[13, 14, 15], [16, 17, 18]], y: 250, tam: 112, ate: 7.3, destaque: [15] },
  { l: [[19, 20, 21], [22, 23]], y: 250, tam: 112, ate: 8.76, destaque: [21] },
  { l: [[24, 25, 26], [27, 28, 29]], y: 250, tam: 112, ate: 10.5, destaque: [] },
  { l: [[30, 31, 32], [33, 34, 35]], y: 250, tam: 112, ate: 12.0, destaque: [35] },
  { l: [[36, 37, 38], [39, 40]], y: 250, tam: 112, ate: 13.52, destaque: [40] },
  { l: [[41, 42], [43]], y: 250, tam: 112, ate: 14.98, destaque: [42] },
  { l: [[44, 45], [46, 47, 48]], y: 250, tam: 112, ate: 99, destaque: [45] },
];

type Pose = { x: number; y: number; g: number; k: number };
const lpose = (a: Pose, b: Pose, k: number): Pose => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), g: lerp(a.g, b.g, k), k: lerp(a.k, b.k, k) });
const MY = 1330, CHAO = 1760, PY = 1316, PR = 330, RT = 3400;

export const criaFilme = (palavras: Tempo[]) => {
  const G = tramas(), p = criaPecas(G), q = criaCeia(G), texto = criaTexto(comFolga(palavras), BLOCOS);
  const batida = (t: number, em0: number, a = 1, v = 9, w = 22) => (t > em0 ? a * Math.exp(-v * (t - em0)) * Math.sin(w * (t - em0)) : 0);

  // ---------- a montanha de comida, em torno do meio do prato ----------
  type Comida = "folhas" | "farofa" | "peru" | "laranja" | "panetone" | "abacaxi" | "uvas" | "cerejas" | "maca";
  const PILHA: [Comida, number, number, (c: Ctx, k: number) => void][] = [
    ["folhas", 0, 0, (c, k) => { q.folha(c, -196, -4, k, 2.96); q.folha(c, 204, -6, k, 0.2); q.folha(c, -210, 26, 0.8 * k, 2.6); q.folha(c, 214, 22, 0.8 * k, 0.5); }],
    ["abacaxi", 124, -98, (c, k) => q.abacaxi(c, 0, 0, 0.98 * k, 0.12)],
    ["panetone", -132, -78, (c, k) => q.panetone(c, 0, 0, 0.96 * k, -0.1)],
    ["farofa", 0, -2, (c, k) => q.farofa(c, 0, 0, 0.88 * k)],
    ["peru", 6, -42, (c, k) => q.peru(c, 0, 0, 0.88 * k)],
    ["uvas", -222, -34, (c, k) => q.uvas(c, 0, 0, 0.78 * k, -0.2)],
    ["laranja", 214, -16, (c, k) => { q.laranja(c, 26, -48, 0.7 * k, 0.3); q.laranja(c, 0, 0, 0.84 * k); q.laranja(c, -72, 34, 0.78 * k, 0.5); }],
    ["cerejas", -96, 34, (c, k) => { q.cereja(c, 0, 0, 0.95 * k); q.cereja(c, 48, 14, 1.05 * k); }],
    ["maca", 40, 8, (c, k) => p.maca(c, 0, 0, 0.56 * k, 0.1, 1, 0)],
  ];
  /** entra: devolve [quanto da peça, altura que falta cair]. */
  const pilha = (c: Ctx, x: number, y: number, k: number, g: number, entra: (id: Comida) => [number, number] = () => [1, 0], amassa = 0) => em(c, x, y, k, g, () => { for (const [id, a, b, f] of PILHA) { const [s, h] = entra(id); if (s > 0.01) em(c, a, b - 14 - h, 1, 0, () => f(c, s)); } }, k * (1 - amassa));

  // ---------- mesa posta: cada peça parada e puxada ----------
  type Nome = "cadE" | "cadD" | "vela" | "garrafa" | "taca" | "garfo" | "faca" | "uva";
  type Peca = { n: Nome; atras: boolean; meio: number; a: Pose; b: Pose; orb: number };
  const POSTA: Peca[] = [
    { n: "cadE", atras: true, meio: 260, a: { x: 186, y: 1580, g: -0.05, k: 1.2 }, b: { x: 320, y: 1572, g: 0.17, k: 1.2 }, orb: 3.5 },
    { n: "cadD", atras: true, meio: 260, a: { x: 894, y: 1580, g: 0.05, k: 1.2 }, b: { x: 762, y: 1572, g: -0.17, k: 1.2 }, orb: 5.9 },
    { n: "vela", atras: true, meio: 180, a: { x: 158, y: 1306, g: 0, k: 0.94 }, b: { x: 262, y: 1290, g: 0.2, k: 0.94 }, orb: 2.7 },
    { n: "garrafa", atras: true, meio: 190, a: { x: 902, y: 1300, g: 0, k: 0.94 }, b: { x: 816, y: 1286, g: -0.2, k: 0.94 }, orb: 0.5 },
    { n: "taca", atras: false, meio: 170, a: { x: 968, y: 1384, g: 0, k: 0.84 }, b: { x: 884, y: 1372, g: -0.24, k: 0.84 }, orb: 1.3 },
    { n: "garfo", atras: false, meio: 0, a: { x: 120, y: 1392, g: 1.36, k: 0.84 }, b: { x: 226, y: 1352, g: 0.86, k: 0.84 }, orb: 1.95 },
    { n: "faca", atras: false, meio: 0, a: { x: 800, y: 1420, g: -1.34, k: 0.84 }, b: { x: 752, y: 1400, g: -1.0, k: 0.84 }, orb: 4.6 },
    { n: "uva", atras: false, meio: 0, a: { x: 318, y: 1424, g: 0, k: 1 }, b: { x: 428, y: 1398, g: 5, k: 1 }, orb: 0 },
  ];
  const desenha = (c: Ctx, n: Nome | "chap0" | "chap1" | "chap3", o: Pose, puxa: number, t: number, dia = false) => {
    if (n === "cadE" || n === "cadD") q.cadeira(c, o.x, o.y, o.k, o.g);
    else if (n === "vela") q.vela(c, o.x, o.y, o.k, o.g, puxa * (o.x < 540 ? 1 : -1), t, dia);
    else if (n === "garrafa") q.garrafa(c, o.x, o.y, o.k, o.g, dia);
    else if (n === "taca") q.taca(c, o.x, o.y, o.k, o.g, puxa * 0.42 * (o.x < 540 ? -1 : 1));
    else if (n === "garfo") q.garfo(c, o.x, o.y, o.k, o.g, dia ? "dia" : "noite");
    else if (n === "faca") q.faca(c, o.x, o.y, o.k, o.g, dia ? "dia" : "noite");
    else if (n === "uva") em(c, o.x, o.y, o.k, o.g, () => { circ(c, 0, 0, 28, K.V1); circ(c, -2, -2, 24, K.V3); circ(c, -9, -10, 6, K.CR); });
    else p.chapeu(c, +n[4], o.x, o.y, o.k, o.g);
  };
  /** Puxão que cresce aos trancos: devagar, prende, solta. */
  const puxao = (u: number) => { const k = clamp(u); return 0.46 * k + 0.54 * k ** 3 + 0.022 * Math.sin(k * 26) * k * (1 - k) * 4; };
  const posta = (c: Ctx, t: number, s: number, atras: boolean, dy = 0, junto: (i: number) => number = () => 0) => POSTA.forEach((o, i) => { if (o.atras !== atras) return; const a = lpose(o.a, o.b, s), e = junto(i); a.y += dy + e; if (o.n !== "cadE" && o.n !== "cadD" && o.n !== "garfo" && o.n !== "faca") q.sombra(c, a.x, a.y - 2, o.n === "uva" ? 26 : 62, K.VE); if (o.n === "uva") a.y -= 20; desenha(c, o.n, a, 0.12 + 0.95 * s, t); });

  // ---------- órbita ----------
  const planeta = (t: number) => { const k = pr(t, T.solta, 3.24, VAIVEM), v = pr(t, T.levanta - 0.08, 4.36, ENTRA); return { x: 540, y: lerp(PY, 1236, k) + 9 * Math.sin((t - 3) * 3.4) * k + 1100 * v, k: lerp(1, 0.74, k) }; };
  const orbita = (i: number, t: number): Pose & { z: number } => { const o = POSTA[i], a = o.orb + 1.9 * (t - T.solta) + 0.9 * (t - T.solta) ** 2, z = Math.sin(a), k = lerp(0.52, 0.76, (z + 1) / 2) * (o.n === "cadE" || o.n === "cadD" ? 0.6 : 1), g = 0.5 * Math.sin(a * 0.9 + i) + (t - T.solta) * (i % 2 ? 1.1 : -0.9); const pl = planeta(Math.min(t, T.levanta - 0.08)); return { x: 540 + 432 * Math.cos(a) + Math.sin(g) * o.meio * k, y: pl.y - 150 + 150 * z + 60 * Math.cos(a) + Math.cos(g) * o.meio * k, g, k, z }; };
  const emOrbita = (c: Ctx, t: number, frente: boolean) => POSTA.forEach((o, i) => {
    const e = pr(t, T.solta + (i % 4) * 0.03, 3.2 + (i % 4) * 0.03, VAIVEM), b = orbita(i, t), a = lpose(lpose(o.a, o.b, 1), b, e), sai = pr(t, T.levanta - 0.02 + i * 0.015, 4.36 + i * 0.015, ENTRA), dx = b.x - 540;
    const naFrente = t < 2.95 ? !o.atras : b.z > 0;
    if (naFrente !== frente || sai >= 1) return;
    a.x += Math.sign(dx || 1) * 900 * sai; a.y += 300 * sai; a.g += 2 * sai; desenha(c, o.n, a, 0.6, t);
  });

  // ---------- vapor que vira peruca ----------
  const NUV = [{ x: 318, y: 742, k: 0.92 }, { x: 764, y: 716, k: 0.86 }];
  const nuvem = (t: number, i: number) => { const k = pr(t, T.vapor + i * 0.06, 4.0 + i * 0.03, SAI), pl = planeta(Math.min(t, 3.9)); return { x: lerp(540 + (i ? 60 : -60), NUV[i].x, k), y: lerp(pl.y - 330, NUV[i].y, k), k: NUV[i].k * k }; };
  const baforadas = (c: Ctx, t: number) => { const g = pr(t, 3.84, 4.1, MACIO), pl = planeta(Math.min(t, 3.9)); for (let i = 0; i < 2; i++) { const n = nuvem(t, i), m: P = [540 + (i ? 60 : -60), pl.y - 250]; if (n.k < 0.05) continue; for (let j = 0; j < 7; j++) { const u = j / 7 + ((t * 0.9) % (1 / 7)), x = lerp(m[0], n.x + (i ? -40 : 40), u ** 1.3), y = lerp(m[1], n.y + 60, u) + 10 * Math.sin(t * 7 + j * 2), r = lerp(16, 62, u) * Math.min(1, n.k * 1.6) * (1 - g); if (r > 1) { circ(c, x + 5, y + 6, r, K.CE); circ(c, x - 2, y - 2, r * 0.92, K.CR); } } } };
  const NOITE: [string, string, string] = [K.VM, K.VE, K.VC], DIA = NOITE;

  // ---------- o prato, do começo ao fim ----------
  const pratoEm = (t: number) => {
    if (t < T.levanta - 0.08) { const o = planeta(t); return { x: o.x, y: o.y, r: PR * o.k, f: 0.26, g: 0 }; }
    const o = planeta(T.levanta - 0.08), k = pr(t, T.levanta - 0.08, T.veste - 0.08, VAIVEM), treme = batida(t, T.maca, 16, 12, 30);
    if (t < T.abre) return { x: 540, y: lerp(o.y, 826, k) - 50 * Math.sin(Math.PI * k) + treme, r: lerp(PR * o.k, 166, k), f: lerp(0.26, 1, k), g: 1.2 * k + 0.02 * Math.sin((t - T.veste) * 4) * (t > T.veste ? 1 : 0) };
    const u = clamp((t - T.abre) / (T.pousa - T.abre)), e = u ** 2.1; return { x: 540, y: lerp(826, PY, e) - 30 * Math.sin(Math.PI * clamp(u * 1.6)) * (u < 0.63 ? 1 : 0), r: lerp(166, PR, e), f: lerp(1, 0.26, u ** 1.6), g: 1.2 + 0.6 * u };
  };

  // ---------- a noite: gancho, planeta, Newton ----------
  const FIO: P = [1100, 560];
  const aranhaNoite = (c: Ctx, t: number, s: number) => {
    if (t < T.solta + 0.02) { // dorme no fio, que o prato vai puxando
      const x = lerp(884, 820, s) + 7 * Math.sin(t * 2.3), y = lerp(752, 790, s), ac = clamp((t - T.acorda) / 0.1);
      traco(c, curva([FIO, [lerp(1000, 966, s), lerp(634, 626, s)], [x + 8, y - 70]], 10), K.CR, 4); p.aranha(c, x, y, 0.96, lerp(0.12, -0.26, s) + 0.03 * Math.sin(t * 2.3), { sono: 1 - ac, pernas: lerp(0.3, 1, ac), passo: t * 9 * (t > T.acorda ? 1 : 0) });
      return;
    }
    const a = 5.5 + 2.4 * (t - T.solta), pl = planeta(Math.min(t, 3.9)), z = Math.sin(a), orb: P = [540 + 330 * Math.cos(a), pl.y - 330 + 120 * z], e = pr(t, T.solta, 3.1, VAIVEM), v = pr(t, 3.86, 4.46, VAIVEM), fim: P = [908, 700];
    const de: P = [820, 790], m = lp(lp(de, orb, e), fim, v), k = lerp(lerp(0.96, 0.6, e), 0.9, v), sai = pr(t, T.abre, T.pousa, ENTRA), bal = 6 * Math.sin(t * 2.6) * v;
    if (v > 0.5) traco(c, curva([[1100, 548], [1010, 604], [m[0] + 10 + 300 * sai, m[1] - 64]], 8), K.CR, 4);
    p.aranha(c, m[0] + bal + 420 * sai, m[1] + 80 * sai, k, (1 - v) * (t - T.solta) * 2.4 * (1 - v), { pernas: 1, passo: t * 16 });
    // a maçã: na mão dela, depois na cabeça dele
  };
  const macaEm = (t: number): Pose => {
    const mao: P = [838, 716], hit: P = [560, 604];
    if (t < T.joga) { const v = pr(t, 4.3, 4.6, ASSENTA); return { x: mao[0] + 6 * Math.sin(t * 2.6), y: mao[1] + 6 * Math.sin(t * 5), g: 0, k: 0.74 * v }; }
    if (t < T.maca) { const u = (t - T.joga) / (T.maca - T.joga); return { x: lerp(mao[0], hit[0], u), y: lerp(mao[1], hit[1], u * u) - 330 * u * (1 - u), g: -2.6 * u, k: 0.74 }; }
    const u = clamp((t - T.maca) / (5.62 - T.maca)); return { x: lerp(hit[0], 580, u), y: hit[1] - 330 * u * (1 - u) + (PY - 6 - hit[1]) * u * u, g: -2.6 - 3.6 * u, k: lerp(0.74, 0.56, u) };
  };
  const ato1 = (c: Ctx, t: number) => {
    const s = puxao(t / T.solta), o = planeta(t), desce = 640 * pr(t, T.solta, 3.36, VAIVEM), sai = pr(t, T.abre, 5.56, ENTRA);
    ceu(c, t, 0);
    if (t < T.solta) { posta(c, t, s, true); }
    if (t < T.levanta + 0.04) {
      if (t < T.solta + 0.9) q.mesa(c, MY + desce, CHAO + desce, NOITE, G.verm);
      if (t < T.solta + 0.3) { c.save(); c.globalAlpha = 1 - pr(t, T.solta, T.solta + 0.24); q.sombra(c, 540, PY + 24 + desce, PR * 0.98, K.VE, 0.27); c.restore(); }
    }
    if (t >= T.solta) emOrbita(c, t, false);
    // rastro da órbita
    const pr0 = pratoEm(t), solo = t >= T.levanta - 0.08;
    if (!solo) q.prato(c, pr0.x, pr0.y, pr0.r, pr0.f, pr0.g);
    if (t < 4.42) pilha(c, o.x, o.y, o.k, 0.05 * Math.sin((t - T.solta) * 3) * (t > T.solta ? 1 : 0), undefined, 0.012 * Math.sin(t * 5));
    if (t < T.vapor + 0.1) for (const [x, y, f] of [[486, -258, 0], [560, -276, 2]]) q.vapor(c, lerp(540, x, o.k), o.y + y * o.k, 0.8 * o.k * (1 - pr(t, T.vapor - 0.2, T.vapor + 0.1)), t, f);
    if (t < T.solta) { posta(c, t, s, false); aranhaNoite(c, t, s); }
    else if (t < 4.5) emOrbita(c, t, true);
    if (t > T.vapor && t < 4.12) baforadas(c, t);
    // casaca, cabeça, peruca
    if (t > T.levanta - 0.06) {
      const kc = pr(t, T.levanta - 0.02, T.veste, VAIVEM) * (1 - pr(t, T.abre - 0.02, T.pousa, VAIVEM)), y0 = t < T.abre - 0.05 ? MY + 640 : MY, y1 = t < T.abre - 0.05 ? CHAO + 640 : CHAO;
      if (kc > 0 || t > T.abre) q.casaca(c, kc, q.toalhaP(y0, y1, 640, 112)); c.save(); c.translate(0, 1100 * sai); q.jabo(c, 540, lerp(1500, 1010, pr(t, 4.14, T.veste + 0.04, ASSENTA)), pr(t, 4.1, 4.4), 0.03 * batida(t, T.maca, 1, 6, 18)); c.restore();
    }
    if (solo && t < T.pousa) { q.prato(c, pr0.x, pr0.y, pr0.r, pr0.f, pr0.g); }
    if (t > T.vapor) for (const i of [0, 1]) {
      const km = pr(t, T.levanta + 0.04 + i * 0.04, T.veste + i * 0.04, VAIVEM), sg = i ? 1 : -1, pulo = batida(t, T.maca, 1, 9, 24);
      c.save(); c.translate(540 + sg * 820 * sai, 880 + 900 * sai); c.rotate(sg * (0.9 * sai + 0.04 * Math.max(0, pulo))); c.scale(1 + 0.05 * pulo, 1 - 0.05 * pulo); c.translate(-540, -880); q.meiaPeruca(c, i === 1, km, nuvem(t, i), t * 6); c.restore();
    }
    if (t >= T.solta) aranhaNoite(c, t, 1);
    if (t > 4.3) { const m = macaEm(t); if (t > T.maca && t < T.maca + 0.45) { const r = sorteio(9), u = (t - T.maca) / 0.45; for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.08 + 0.84 * r()), d = (60 + 190 * r()) * SAI(u); circ(c, 552 + Math.cos(a) * d * 1.3, 640 + Math.sin(a) * d * 0.6, (9 + r() * 16) * Math.sin(Math.PI * clamp(u * 0.9 + 0.1)), i % 3 ? K.CR : K.CE); } } if (t < T.pousa) p.maca(c, m.x, m.y, m.k, m.g, 1, 0); }
  };

  // ---------- o dia: matéria, puxão, queda, Terra ----------
  type Nome2 = Nome | "chap0" | "chap1" | "chap3" | "taca2" | "aranha";
  const OUTROS: { n: Nome2; atras: boolean; de: P; b: Pose; a: Pose; at: number }[] = [
    { n: "cadE", atras: true, de: [-700, 0], b: { x: 300, y: 1500, g: 0.24, k: 1.2 }, a: { x: 190, y: 1580, g: 0, k: 1.2 }, at: 0.04 },
    { n: "cadD", atras: true, de: [700, 0], b: { x: 790, y: 1490, g: -0.24, k: 1.2 }, a: { x: 890, y: 1580, g: 0, k: 1.2 }, at: 0.0 },
    { n: "chap0", atras: true, de: [-760, -80], b: { x: 336, y: 826, g: 0.5, k: 0.86 }, a: { x: 318, y: 1050, g: 0.14, k: 0.8 }, at: 0.2 },
    { n: "chap3", atras: true, de: [760, -60], b: { x: 838, y: 806, g: -0.46, k: 0.9 }, a: { x: 764, y: 1048, g: -0.12, k: 0.86 }, at: 0.14 },
    { n: "vela", atras: true, de: [-620, 0], b: { x: 208, y: 1216, g: 0.62, k: 0.9 }, a: { x: 140, y: 1306, g: 0, k: 0.94 }, at: 0.1 },
    { n: "garrafa", atras: true, de: [640, 0], b: { x: 926, y: 1180, g: -0.66, k: 0.9 }, a: { x: 924, y: 1302, g: 0, k: 0.94 }, at: 0.22 },
    { n: "taca", atras: false, de: [600, 80], b: { x: 888, y: 1318, g: -0.5, k: 0.84 }, a: { x: 962, y: 1386, g: 0, k: 0.84 }, at: 0.3 },
    { n: "taca2", atras: false, de: [-600, 60], b: { x: 204, y: 1346, g: 0.56, k: 0.84 }, a: { x: 236, y: 1392, g: 0, k: 0.8 }, at: 0.26 },
    { n: "garfo", atras: false, de: [-640, 200], b: { x: 170, y: 1010, g: 1.7, k: 0.84 }, a: { x: 112, y: 1398, g: 1.36, k: 0.8 }, at: 0.36 },
    { n: "faca", atras: false, de: [640, 160], b: { x: 936, y: 960, g: -1.9, k: 0.84 }, a: { x: 800, y: 1422, g: -1.34, k: 0.84 }, at: 0.34 },
    { n: "aranha", atras: false, de: [520, -60], b: { x: 742, y: 648, g: -0.5, k: 0.72 }, a: { x: 470, y: 868, g: -0.08, k: 0.62 }, at: 0.42 },
  ];
  const chega = (id: Comida) => ({ folhas: T.comida.farofa - 0.02, cerejas: T.comida.uvas + 0.1, maca: 0 } as Record<string, number>)[id] ?? T.comida[id as keyof typeof T.comida];
  const pesoMesa = (t: number) => [T.pousa, ...Object.values(T.comida)].reduce((s, a, i) => s + batida(t, a, 6 + 2 * i, 9, 24), 0);
  /** A cena do dia, em coordenadas de mundo. some 0..1 encolhe tudo o que está em cima da Terra. */
  const cenaDia = (c: Ctx, t: number, some = 0) => {
    const tf = t > T.para ? (t < T.cai ? T.para : t - (T.cai - T.para)) : t, py = pesoMesa(t);
    const outros = (atras: boolean) => OUTROS.forEach((o, i) => {
      if (o.atras !== atras) return;
      const e = pr(t, T.puxa + o.at, T.gruda - 0.24 + o.at * 0.6, (k) => k ** 2.4); if (e <= 0) return;
      const treme = t > T.gruda - 0.1 ? Math.min(1, (t - T.gruda + 0.1) * 5) * 3.2 * (t < T.para ? 1 : 0) : 0, tr: P = [treme * Math.sin(t * 61 + i * 2), treme * Math.sin(t * 73 + i)];
      let a: Pose = { x: o.b.x + o.de[0] * (1 - e) + tr[0], y: o.b.y + o.de[1] * (1 - e) - 70 * Math.sin(Math.PI * e) + tr[1], g: o.b.g + (o.de[0] < 0 ? -1.4 : 1.4) * (1 - e), k: o.b.k };
      const kd = clamp((t - T.cai - (i % 4) * 0.02) / 0.42); if (kd > 0) { const y = PESO(kd); a = { x: lerp(o.b.x, o.a.x, SAI(kd)), y: lerp(o.b.y, o.a.y, y), g: lerp(o.b.g, o.a.g, clamp(kd / 0.62) ** 1.5) + 0.05 * batida(t, T.chao, 1, 8, 26) * (i % 2 ? 1 : -1), k: lerp(o.b.k, o.a.k, SAI(kd)) }; }
      const perto = clamp((e - 0.5) * 2) * (1 - pr(t, T.cai, T.cai + 0.2));
      if (o.n === "aranha") { p.aranha(c, a.x, a.y, a.k, a.g, { pernas: 1, passo: t * (kd < 1 ? 15 : 5), sono: [9.2, 10.36, 11.3].some((b) => t > b && t < b + 0.09) ? 1 : 0 }); return; }
      if (kd >= 0.62 && !["cadE", "cadD", "chap0", "chap3", "garfo", "faca"].includes(o.n)) q.sombra(c, a.x, a.y, 60, K.VE);
      desenha(c, (o.n === "taca2" ? "taca" : o.n) as Nome, a, perto, tf, true);
    });
    em(c, 540, CHAO, 1 - some, 0, () => { c.translate(-540, -CHAO);
      if (t > T.puxa) outros(true);
      if (t >= T.pousa) q.mesa(c, MY + py * 0.5, CHAO, DIA, G.verm); if (t >= T.pousa) q.sombra(c, 540, PY + 24 + py * 0.5, PR * 0.98, K.VE, 0.27);
      if (t >= T.pousa) {
        q.prato(c, 540, PY + py, PR, 0.26, 1.8);
        pilha(c, 540, PY + py, 1, 0, (id) => { if (id === "maca") { const m = macaEm(t); return t < 5.62 ? [0, 0] : (void m, [1, 26 * Math.abs(batida(t, 5.62, 1, 9, 16))]); } const a = chega(id), k = clamp((t - a + 0.24) / 0.24); return [SAI(clamp(k * 1.5)), 250 * (1 - k ** 2)]; }, 0.004 * py);
        if (t < 5.62) { const m = macaEm(t); p.maca(c, m.x, m.y, m.k, m.g, 1, 0); }
      }
      if (t > T.puxa) outros(false);
    });
  };
  const mundo = (t: number) => { const k = pr(t, T.afasta, T.terra, VAIVEM), z = Math.exp(lerp(0, Math.log(0.2), k)); return { z, y: lerp(CHAO, 1052, k) }; }; // CHAO do mundo → y na tela
  const PLANTAS: [number, number, 0 | 1][] = [[-0.262, 2.5, 0], [-0.4, 1.9, 1], [0.272, 1.9, 1], [0.392, 2.6, 0], [-0.52, 2.2, 0], [0.5, 2.0, 0], [-0.325, 1.7, 0], [0.335, 1.6, 0]];
  const nuvemClara = (c: Ctx, x: number, y: number, k: number) => em(c, x, y, k, 0, () => { for (const [cor, d] of [[K.CE, 10], [K.CR, 0]] as [string, number][]) { circ(c, -110, 10 + d, 62, cor); circ(c, -30, -30 + d, 88, cor); circ(c, 70, -10 + d, 72, cor); circ(c, 140, 22 + d, 46, cor); c.fillStyle = cor; c.fillRect(-120, 6 + d, 264, 62); } });
  const MOSTRA = { x: 540, y: 806, r: 176 };
  const ato2 = (c: Ctx, t: number) => {
    const R = 2000 * pr(t, T.pousa - 0.02, T.pousa + 0.5, MACIO), { z, y } = mundo(t), some = pr(t, T.encolhe - 0.04, T.encolhe + 0.26, ENTRA);
    if (R < 1700) ato1(c, t);
    circ(c, 540, 1290, R, K.OU);
    if (R > 60 && t < T.pousa + 0.5) { c.save(); c.globalAlpha = 1 - clamp((t - T.pousa) / 0.5); c.beginPath(); c.arc(540, 1290, R, 0, 7); c.strokeStyle = K.OC; c.lineWidth = 40; c.stroke(); c.restore(); }
    const ke = pr(t, T.encolhe, T.mostrador + 0.02, VAIVEM), gy = y + RT * z, gx = 540, Rv = lerp(RT * z, 2600, pr(t, T.encolhe - 0.02, T.encolhe + 0.4, MACIO));
    if (t > T.encolhe - 0.02) { circ(c, gx, gy, Rv, K.V2); }
    if (t > T.pousa - 0.4 && ke < 1) {
      const chao = 700 * (1 - pr(t, T.abre, T.pousa + 0.1, SAI)), X = lerp(gx, MOSTRA.x, ke), Y = lerp(gy, MOSTRA.y, ke) + chao, r = lerp(RT * z, MOSTRA.r * 0.95, ke);
      if (t > T.afasta && some < 1) { const e = pr(t, T.afasta + 0.1, T.terra, SAI); for (const [a, b, k, v] of [[150, 640, 0.62, 34], [905, 590, 0.46, -26], [980, 905, 0.4, -40]]) nuvemClara(c, lerp(a < 540 ? -300 : 1380, a, e) + v * (t - T.terra), b, k * (1 - some)); }
      if (some < 1) { c.save(); c.translate(540, y); c.scale(z, z); c.translate(-540, -CHAO); if (z < 0.98) for (const [a, k, n] of PLANTAS) { const s = k * (1 - some); if (s > 0.02) { if (n) em(c, 540 + Math.sin(a) * (RT - 6), CHAO + RT - Math.cos(a) * (RT - 6), s, a, () => q.vapor(c, 80, -300, 1.5, t, a * 9)); (n ? q.casa : q.pinheiro)(c, 540 + Math.sin(a) * (RT - 6), CHAO + RT - Math.cos(a) * (RT - 6), s, a); } } c.restore(); }
      if (ke > 0) { const a = pr(t, T.encolhe + 0.1, T.mostrador, VAIVEM); circ(c, X + 4, Y + 6, r * (1 + 0.16 * a), K.OE); circ(c, X, Y, r * (1 + 0.158 * a), K.OU); }
      q.globo(c, X, Y, r, 0.18 + 0.5 * (t > T.afasta ? t - T.afasta : 0) * 0.3 + 1.4 * ke, 0, clamp((3 - r / 300) / 1.2));
      if (some < 1) { c.save(); c.translate(540, y); c.scale(z, z); c.translate(-540, -CHAO); cenaDia(c, t, some); c.restore(); }
    } else if (t <= T.pousa) cenaDia(c, t);
  };

  // ---------- a balança no zero ----------
  const LADO = { x: 284, y: 1452, k: 0.6 }, BICHO: P = [842, 1372], MB = 1470;
  const salto = (t: number) => clamp((t - T.salta) / 0.36);
  const ato3 = (c: Ctx, t: number) => {
    if (t < T.encolhe + 0.6) ato2(c, t); else { c.fillStyle = K.V2; c.fillRect(0, 0, W, H); }
    { c.save(); c.globalAlpha = 0.4 * pr(t, T.encolhe + 0.1, T.encolhe + 0.6); c.fillStyle = G.escuro; c.fillRect(0, 0, W, H); c.restore(); }
    const ch = pr(t, T.encolhe + 0.22, T.mostrador + 0.2, ASSENTA), ab = pr(t, T.mostrador - 0.14, T.mostrador + 0.2, ASSENTA), vai = pr(t, T.salta - 0.02, T.salta + 0.34, ENTRA), dy = 760 * (1 - ch), u = salto(t), fraco = pr(t, 14.14, 14.4, MACIO);
    const junta = pr(t, T.salta + 0.02, T.gorda - 0.1, VAIVEM), my = lerp(MB, MY, junta);
    // pé da balança
    const pe = (s: number) => { poli(c, [[540 - 26, MOSTRA.y + 150], [540 + 26, MOSTRA.y + 150], [540 + 34, my + s], [540 - 34, my + s]], K.V0); poli(c, [[540 - 26, MOSTRA.y + 150], [540 - 14, MOSTRA.y + 150], [540 - 18, my + s], [540 - 34, my + s]], K.V1); };
    c.save(); c.translate(0, 1300 * vai); if (ch > 0) { c.save(); c.beginPath(); c.rect(0, MOSTRA.y + 100, W, H); c.clip(); c.translate(0, 1200 * (1 - pr(t, T.encolhe + 0.24, T.mostrador + 0.02, SAI))); pe(0); c.restore(); } c.restore();
    q.mesa(c, my + dy, CHAO + (my - MY) + dy, NOITE, G.verm);
    c.save(); c.translate(0, 1300 * vai); if (ch > 0) { circ(c, 540, my + dy, 150, K.V1, 30); circ(c, 540, my - 14 + dy, 150, K.V0, 30); circ(c, 540 - 6, my - 18 + dy, 138, K.V1, 24); poli(c, [[502, my - 20 + dy], [578, my - 20 + dy], [566, my - 120 + dy], [514, my - 120 + dy]], K.V0); }
    if (ab > 0) q.mostrador(c, MOSTRA.x, MOSTRA.y, MOSTRA.r, ab, 0.018 * Math.sin(t * 17) + 0.03 * batida(t, 13.4, 1, 6, 30)); c.restore();
    // os dois corpos, amarrados à balança por um barbante bambo
    const px = lerp(LADO.x, 540, junta), py = lerp(LADO.y, PY, junta) + dy, pk = lerp(LADO.k, 1, junta);
    const ent = 700 * (1 - pr(t, T.encolhe + 0.3, T.mostrador + 0.3, SAI));
    const come = (id: Comida): [number, number] => { const i = PILHA.findIndex((z) => z[0] === id), k = pr(t, T.salta + 0.26 + i * 0.03, T.salta + 0.42 + i * 0.03, ENTRA); return [1 - k, 90 * k]; };
    const bx = BICHO[0] - 26 * pr(t, T.oculos - 0.1, T.oculos + 0.4, VAIVEM), by = BICHO[1] + dy * 0.4;
    q.sombra(c, px - ent, py + 22 * pk, PR * pk * 0.98, K.VE, 0.27); q.prato(c, px - ent, py, PR * pk, 0.26, 0.4, u >= 1 ? 1 : 0); pilha(c, px - ent, py, pk, 0, t > T.salta ? come : undefined);
    if (vai < 1 && ch > 0.2) { const cd = pr(t, T.mostrador + 0.06, T.mostrador + 0.5, SAI), solta = 260 * pr(t, T.salta - 0.02, T.salta + 0.3, ENTRA), a: P = [px + 96 - ent, py - 150], b: P = [bx - 74 + ent, by + 6], l: P = [MOSTRA.x - MOSTRA.r * 1.08, MOSTRA.y + 30], r: P = [MOSTRA.x + MOSTRA.r * 1.08, MOSTRA.y + 30], frouxo = (de: P, para: P, l: number) => curva([0, 1, 2, 3, 4, 5].map((i) => { const u = i / 5, o = Math.sin(u * Math.PI) * 46 * (i % 2 ? 1 : -1) * l; return [lerp(de[0], para[0], u ** 0.8) + o * (1 + 0.16 * Math.sin(t * 2.6 + i)) - l * 40 * Math.sin(u * Math.PI), lerp(de[1], para[1], u) + 26 * Math.sin(u * Math.PI)] as P; }), 10);
      c.save(); c.globalAlpha = cd; traco(c, frouxo(l, [a[0], a[1] + solta], 1), K.CR, 6); traco(c, frouxo(r, [b[0], b[1] + solta], -1), K.CR, 6); circ(c, l[0], l[1], 13, K.OU); circ(c, r[0], r[1], 13, K.OU); c.restore(); }
    // a aranha espera, põe os óculos, confere, desiste
    if (u < 1) { const pisca = [12.86, 13.72, 14.02].some((a) => t > a && t < a + 0.09) ? 1 : 0, x = lerp(bx, 540, u) + ent, y = lerp(by, PY - 210, u) - 300 * Math.sin(Math.PI * u), ol = pr(t, T.oculos, T.oculos + 0.22, ASSENTA) * (1 - u);
      if (u <= 0) q.sombra(c, x, 1444 + dy, 100, K.VE); p.aranha(c, x, y - 8 * Math.abs(Math.sin(t * 5)) * (t > 14.1 ? 1 : 0.3), lerp(1.12, 0.8, u), lerp(-0.04 - 0.12 * pr(t, T.oculos, T.oculos + 0.4, MACIO) + 0.1 * fraco, -6.2, u), { pernas: lerp(0.8, 1, u) + 0.18 * Math.sin(Math.PI * fraco), passo: u > 0 ? t * 20 : t * 2.4, sono: pisca, oculos: ol }); }
  };

  // ---------- repetiu ----------
  const RN = (t: number) => 2100 * pr(t, T.noite, T.gorda + 0.06, MACIO);
  const pulos = (t: number) => T.pratos.reduce((s, a) => { const u = clamp((t - a + 0.24) / 0.36); return s + 150 * 4 * u * (1 - u); }, 0);
  const ato4 = (c: Ctx, t: number) => {
    const R = RN(t);
    if (R < 1700) ato3(c, t);
    circ(c, 540, 1130, R, K.V0);
    if (R > 40) { c.save(); c.beginPath(); c.arc(540, 1130, R, 0, 7); c.clip(); ceu(c, t, 0); c.restore(); }
    const junta = pr(t, T.salta + 0.02, T.gorda - 0.1, VAIVEM), my = lerp(MB, MY, junta), s = 0.86 * puxao((t - T.puxa2) / (DURACAO + 0.1 - T.puxa2)) * (t > T.puxa2 ? 1 : 0);
    const e = (i: number) => 760 * (1 - pr(t, T.gorda - 0.26 + i * 0.02, T.gorda + 0.12 + i * 0.02, ASSENTA));
    if (R > 300) posta(c, t, s, true, 0, e);
    if (R > 40) { // a mesa e o prato continuam por cima do disco
      q.mesa(c, my, CHAO + (my - MY), NOITE, G.verm); const px = lerp(LADO.x, 540, junta), py = lerp(LADO.y, PY, junta), pk = lerp(LADO.k, 1, junta), i0 = (id: Comida): [number, number] => { const i = PILHA.findIndex((z) => z[0] === id), k = pr(t, T.salta + 0.26 + i * 0.03, T.salta + 0.42 + i * 0.03, ENTRA); return [1 - k, 90 * k]; };
      q.sombra(c, px, py + 22 * pk, PR * pk * 0.98, K.VE, 0.27); q.prato(c, px, py, PR * pk, 0.26, 0.4, clamp((t - T.salta - 0.3) * 6)); if (t < T.gorda + 0.1) pilha(c, px, py, pk, 0, i0);
      const u = salto(t); if (u < 1) p.aranha(c, lerp(BICHO[0] - 26, 540, u), lerp(BICHO[1], PY - 210, u) - 300 * Math.sin(Math.PI * u), lerp(1.12, 0.8, u), -6.2 * u, { pernas: 1, passo: t * 20 });
    }
    // turbilhão de migalhas enquanto come
    const m = clamp((t - T.salta - 0.3) / 0.7); if (m > 0 && m < 1) { const r = sorteio(4); for (let i = 0; i < 34; i++) { const a = r() * 6.28, d = (120 + 330 * r()) * SAI(m), g = (6 + r() * 14) * (1 - m), x = 540 + Math.cos(a) * d * 1.1, y = 1130 + Math.sin(a) * d * 0.7 + 260 * m * m; poli(c, [[x, y - g], [x + g, y], [x, y + g * 0.8], [x - g, y]], [K.OU, K.CR, K.VC, K.OE, K.V3][i % 5]); } }
    // pratos que chegam por baixo dela
    const alt = 34; let pilhaPratos = 0;
    T.pratos.forEach((a, i) => { const u = pr(t, a - 0.2, a + 0.02, (k) => k ** 0.8), l = i % 2 ? -1 : 1; if (t < a - 0.2) return; const y = PY - alt * (i + 1) - batida(t, a, 5, 10, 26); q.prato(c, 540 + l * 900 * (1 - u), y, PR * 0.97, 0.26, 0.9 * i + 0.3 + 2 * u, 1); pilhaPratos = lerp(i, i + 1, u); });
    if (t > T.gorda) { const k = pr(t, T.gorda, T.gorda + 0.3, ASSENTA); q.osso(c, 356 + 40 * s, 1428, 0.62 * k, 0.24); q.osso(c, 640 - 14 * s, 1434, 0.5 * k, -0.3); }
    const g = pr(t, T.salta + 0.34, T.gorda + 0.22, ASSENTA);
    if (t > T.salta + 0.35) {
      const r = lerp(60, 172, g) + 8 * pr(t, T.pratos[0], T.pratos[0] + 0.2) + 14 * pr(t, T.pratos[1], T.pratos[1] + 0.2), h = pulos(t), chao = [T.gorda + 0.1, T.pratos[0] + 0.12, T.pratos[1] + 0.12].reduce((q0, a) => q0 + batida(t, a, 0.075, 7, 24), 0) + 0.012 * Math.sin(t * 4), by = PY - 6 - alt * pilhaPratos - r * 0.93 * (1 - chao) - h, olha = Math.sin((t - T.puxa2) * 3.2) * pr(t, T.puxa2, T.puxa2 + 0.3);
      q.sombra(c, 540, PY + 6 - alt * pilhaPratos, r * 0.9 * (1 - h / 420), K.CS, 0.24);
      p.aranha(c, 540 + 5 * olha, by - r * 0.84, 0.98 * clamp(g * 1.2), 0.05 * olha, { pernas: lerp(0.62, 1, clamp(h / 100)), passo: h > 2 ? t * 14 : Math.sin(t * 3) * 0.4, sono: [16.02, 17.1].some((a) => t > a && t < a + 0.09) ? 1 : 0 });
      q.barriga(c, 540, by, r, -chao); p.aranha(c, 540 + 5 * olha, by - r * 0.84, 0.98 * clamp(g * 1.2), 0.05 * olha, { pernas: 0, passo: 0, sono: [16.02, 17.1].some((a) => t > a && t < a + 0.09) ? 1 : 0 });
    }
    if (R > 300) posta(c, t, s, false, 0, e);
  };

  // ---------- câmera, fundo do texto, quadro ----------
  const camera = criaCamera([[0, 1], [T.solta, 1.05], [3.2, 1], [T.levanta, 1.045], [T.veste, 1], [T.abre, 1.04], [T.pousa + 0.02, 1], [T.puxa, 1.05], [T.gruda, 1.0], [T.cai, 1.05], [T.chao + 0.1, 1], [T.afasta, 1.02], [T.terra, 1], [T.encolhe, 1.05], [T.mostrador, 1], [13.5, 1.17], [T.salta, 1.02], [T.gorda, 1], [DURACAO, 1.06]]);
  const escuro = (t: number): Escuro => {
    const e = camera(t);
    if (t < T.pousa - 0.02) return true;
    if (t < T.pousa + 0.5) { const R = 2000 * pr(t, T.pousa - 0.02, T.pousa + 0.5, MACIO); return R > 1500 ? false : foraDoDisco(540, 1290, R, e); }
    if (t < T.encolhe - 0.02) return false;
    if (t < T.encolhe + 0.4) { const { z, y } = mundo(t); return noDisco(540, y + RT * z, lerp(RT * z, 2600, pr(t, T.encolhe - 0.02, T.encolhe + 0.4, MACIO)), e); }
    return true;
  };
  const instante = (c: Ctx, t: number) => {
    c.save();
    const e = camera(t), ab = 1 + 0.22 * (1 - pr(t, 0, 1.9, (k) => 1 - (1 - k) ** 2)); // abre perto da comida e recua
    c.translate(560, 620); c.scale(ab, ab); c.translate(-560, -620);
    c.translate(540, CY); c.scale(e, e); c.translate(-540, -CY);
    if (t < T.abre - 0.08) ato1(c, t); else if (t < T.pousa) { ato1(c, t); cenaDia(c, t); const o = pratoEm(t); q.prato(c, o.x, o.y, o.r, o.f, o.g); const m = macaEm(t); p.maca(c, m.x, m.y, m.k, m.g, 1, 0); } else if (t < T.encolhe) ato2(c, t); else if (t < T.noite) ato3(c, t); else ato4(c, t);
    c.restore();
    texto(c, t, escuro(t));
  };
  return { quadro: criaQuadro(instante) };
};
