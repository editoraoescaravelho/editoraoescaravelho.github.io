import { ASSENTA, type Ctx, ENTRA, MACIO, type P, PESO, SAI, VAIVEM, circ, clamp, lerp, lp, poli, pr, reparte, sorteio, tela } from "../../anuncios/krakatit/base";
import { K, curva, deP, em, fita, mancha, mistura, traco, tramas } from "./kit";
import { AL, LA, type Pose, type Q, RM, compoe, criaLivro, entreQ, giraQ, vira3 } from "./livro";
import { criaPecas } from "./pecas";
import { type Bloco, type Escuro, criaTexto } from "./texto";

// "Livro bom é o que você não lê." (Mark Twain). Um livro só, que ninguém abre, faz todos os papéis: enfeite, casco de barco,
// colete, troféu, calço de mesa, cadeado, capelo. À meia-noite ele enfim se abre. Tudo em função do tempo do vídeo (segundos).
const W = 1080, H = 1920;
export const FOLGA = 0.3; // a voz entra depois da imagem: o Instagram come o começo do áudio
export const DURACAO = 18.4;

/** Tempos das ações (o som usa os mesmos: scripts/mixar_vetor.py). */
export const T = {
  acorda: 1.96, tomba: 2.46, casco: 2.92, conves: 2.96, fumaca: 3.16, levanta: 3.84, paleto: 4.34,
  solta: 5.06, trofeu: 5.47, vidro: 5.86, chapeus: 6.78, pulo: 7.7,
  cai: 8.0, mesa: 8.36, calco: 8.62, grade: 9.42, aberta: 9.98, atravessa: 11.22, pomar: 11.72, gola: 11.9, capelo: 12.12,
  luvas: [12.3, 12.52, 12.72], sobe: 13.34, noite: 13.84, tiques: [14.14, 14.42, 14.7, 15.1], abre: 15.24, aberto: 15.74,
  fogos: [15.62, 15.86, 16.08, 16.5, 16.78, 17.1, 17.36, 17.62],
};

const CASCO: Q = compoe(giraQ(0, 0, 1, Math.PI / 2), giraQ(0, 1, 0, -Math.PI / 2));
const deitado = (tomba: number, rumo: number): Q => compoe(giraQ(1, 0, 0, -tomba), compoe(giraQ(0, 1, 0, rumo), CASCO));

const BLOCOS: Bloco[] = [
  { l: [[0, 1, 2], [3, 4, 5, 6, 7]], y: 250, tam: 112, ate: 2.5, destaque: [6, 7], inteiro: true },
  { l: [[8, 9], [10, 11]], y: 250, tam: 112, ate: 3.92, destaque: [] },
  { l: [[12, 13]], y: 290, tam: 142, ate: 5.2, destaque: [12, 13] },
  { l: [[14, 15], [16, 17]], y: 250, tam: 112, ate: 6.72, destaque: [14] },
  { l: [[18, 19], [20, 21, 22]], y: 250, tam: 112, ate: 7.93, destaque: [18, 19] },
  { l: [[23, 24], [25, 26]], y: 250, tam: 116, ate: 9.5, destaque: [24] },
  { l: [[27, 28], [29, 30]], y: 250, tam: 112, ate: 11.2, destaque: [29, 30] },
  { l: [[31, 32, 33, 34], [35, 36]], y: 250, tam: 112, ate: 12.5, destaque: [] },
  { l: [[37, 38], [39]], y: 250, tam: 116, ate: 13.36, destaque: [39] },
  { l: [[40, 41, 42, 43], [44, 45, 46]], y: 250, tam: 112, ate: 99, destaque: [46] },
];

export const criaFilme = (palavras: { t: string; inicio: number; fim: number }[]) => {
  const G = tramas(), L = criaLivro(G), p = criaPecas(G);
  const pt = palavras.map((w) => ({ t: w.t, em: w.inicio + FOLGA, fim: w.fim + FOLGA }));
  pt[23].em = 8.46; pt[24].em = 8.5;
  pt[40].em = Math.max(pt[40].em, 13.84);
  const texto = criaTexto(pt, BLOCOS);

  // ---------- o livro, do começo ao fim ----------
  type Passo = { a: number; b: number; e: (k: number) => number; p: Pose; arco?: number };
  const PASSOS: Passo[] = [
    { a: -1, b: 0, e: MACIO, p: { x: 536, y: 1090, k: 0.86, q: vira3(-0.05, 0.34) } },
    { a: 2.28, b: T.tomba, e: MACIO, p: { x: 524, y: 1088, k: 0.86, q: compoe(giraQ(0, 0, 1, -0.06), vira3(-0.05, 0.26)) } }, // antecipação
    { a: T.tomba, b: T.casco, e: (k) => k ** 2.1, p: { x: 556, y: 1262, k: 0.86, q: deitado(0.17, -0.05) } },
    { a: T.levanta, b: T.paleto, e: VAIVEM, p: { x: 540, y: 1296, k: 0.66, q: vira3(0, 0) } },
    { a: T.solta - 0.06, b: T.trofeu, e: VAIVEM, p: { x: 540, y: 1028, k: 0.68, q: vira3(-0.04, 0.46) } },
    { a: T.trofeu, b: T.cai - 0.06, e: MACIO, p: { x: 540, y: 1028, k: 0.68, q: vira3(-0.04, -0.5) } }, // gira devagar, como peça de museu
    { a: T.cai - 0.06, b: 8.4, e: (k) => k ** 1.9, p: { x: 566, y: 1452, k: 0.64, q: deitado(0.3, 0.3) } },
    { a: T.grade + 0.04, b: T.aberta, e: ASSENTA, p: { x: 540, y: 1286, k: 0.36, q: vira3(0, 0) }, arco: 40 },
    { a: T.atravessa - 0.03, b: 11.72, e: VAIVEM, p: { x: 540, y: 560, k: 0.5, q: compoe(giraQ(1, 0, 0, -0.7), compoe(giraQ(0, 1, 0, -0.5), CASCO)), esp: 0.5 } },
    { a: 11.72, b: T.capelo, e: (k) => k ** 2, p: { x: 540, y: 716, k: 0.6, q: compoe(giraQ(1, 0, 0, -0.33), compoe(giraQ(0, 1, 0, -0.86), CASCO)), esp: 0.34 } },
    { a: T.sobe - 0.04, b: T.noite + 0.1, e: VAIVEM, p: { x: 540, y: 1092, k: 0.86, q: vira3(-0.03, 0) } },
    { a: T.abre - 0.12, b: 15.52, e: VAIVEM, p: { x: 540, y: 1330, k: 0.64, q: vira3(0.78, 0) } },
  ];
  const livroEm = (t: number): Pose => {
    let i = 0;
    while (i < PASSOS.length - 1 && t >= PASSOS[i + 1].a) i++;
    const s = PASSOS[i], ant = PASSOS[Math.max(0, i - 1)].p, k = s.e(clamp((t - s.a) / (s.b - s.a)));
    return { x: lerp(ant.x, s.p.x, k), y: lerp(ant.y, s.p.y, k) - (s.arco ?? 0) * Math.sin(Math.PI * clamp(k)), k: lerp(ant.k, s.p.k, k), q: entreQ(ant.q, s.p.q, k), esp: lerp(ant.esp ?? 1, s.p.esp ?? 1, clamp(k)) };
  };
  const livro = (t: number): Pose => {
    const o = livroEm(t);
    if (t >= T.casco && t < T.levanta) o.y += 34 * Math.exp(-5 * (t - T.casco)) * Math.sin(16 * (t - T.casco)); // assenta na água
    if (t >= 8.4 && t < T.grade) o.y -= 26 * Math.exp(-13 * (t - 8.4)) * Math.abs(Math.sin(18 * (t - 8.4)));
    if (t >= T.capelo && t < T.sobe) o.y += 16 * Math.exp(-9 * (t - T.capelo)) * Math.sin(22 * (t - T.capelo));
    if (t >= T.abre) { const a = ASSENTA(clamp((t - T.abre - 0.06) / 0.5)); o.abre = 0.965 * a; o.x += (LA / 2) * o.k * clamp(a); }
    return o;
  };

  // ---------- disco dourado: medalhão, lua, cabeça, medalhão ----------
  const disco = (c: Ctx, x: number, y: number, r: number, estrela: number, lua: number) => {
    circ(c, x, y, r, K.OU);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.beginPath(); c.rect(x - 2 * r, y - 2 * r, 4 * r, 4 * r); c.arc(x - r * 0.12, y - r * 0.12, r * 0.98, 0, 7, true); c.fillStyle = K.OE; c.fill("evenodd");
    circ(c, x, y, r * lerp(0.8, 0.94, lua), mistura(K.OU, K.OC, 0.55 + 0.45 * lua));
    if (lua > 0) { for (const [a, b, s] of [[-0.42, -0.3, 0.17], [0.34, 0.18, 0.22], [-0.16, 0.46, 0.12], [0.1, -0.56, 0.1], [0.62, -0.28, 0.09]]) { circ(c, x + a * r, y + b * r, s * r * lua, K.OU); circ(c, x + a * r + s * r * 0.16, y + b * r + s * r * 0.16, s * r * 0.78 * lua, mistura(K.OU, K.OC, 0.5)); } c.globalAlpha = 0.5 * lua; c.fillStyle = G.ouro; c.fillRect(x, y - r, r, 2 * r); c.globalAlpha = 1; }
    if (estrela > 0) for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, l = (i % 2 ? 0.39 : 0.71) * r * estrela, q = (s: number): P => [x + Math.cos(a + s * 0.42) * l * 0.34, y + Math.sin(a + s * 0.42) * l * 0.34], f: P = [x + Math.cos(a) * l, y + Math.sin(a) * l]; poli(c, [[x, y], q(-1), f], K.OU); poli(c, [[x, y], q(1), f], K.OE); }
    c.restore();
  };
  const SOLTO = 2.62, LUA: P = [846, 676], CAB: P = [540, 742];
  const lua = (t: number) => {
    const o = L.capa(livro(t), 22, 0), r0 = RM * livro(t).k;
    if (t < 3.2) { const k = pr(t, SOLTO, 3.2, SAI); return { x: lerp(o[0], LUA[0], k), y: lerp(o[1], LUA[1], k) - 120 * Math.sin(Math.PI * k) * (1 - k), r: lerp(r0, 118, k), e: 1 - clamp(k * 1.4), l: clamp((k - 0.5) * 2) }; }
    if (t < T.solta) { const k = pr(t, 3.86, 4.32, VAIVEM); return { x: lerp(LUA[0], CAB[0], k), y: lerp(LUA[1], CAB[1], k) - 40 * Math.sin(Math.PI * k), r: lerp(118, 152, k), e: 0, l: 1 }; }
    const k = clamp((t - T.solta - 0.08) / (T.trofeu - T.solta - 0.08)), u = k ** 2.2, s = Math.sin(Math.PI * clamp((t - T.solta) / 0.2)) * 22;
    return { x: lerp(CAB[0], o[0], u), y: lerp(CAB[1], o[1], u) - s, r: lerp(152, r0, u), e: clamp((k - 0.6) / 0.4), l: 1 - clamp((k - 0.4) / 0.6) };
  };

  // ---------- cenários ----------
  const rs = sorteio(33), ESTRELAS = Array.from({ length: 46 }, () => [rs() * W, 500 + rs() * 1000, 1.6 + rs() * 3, rs() * 6] as const);
  const ceu = (c: Ctx, t: number, dy = 0) => { for (const [x, y, s, f] of ESTRELAS) { const b = s * (0.8 + 0.2 * Math.sin(t * 2.4 + f)), Y = y + dy; if (Y > -10 && Y < H) poli(c, [[x, Y - b * 2.1], [x + b * 0.6, Y - b * 0.6], [x + b * 2.1, Y], [x + b * 0.6, Y + b * 0.6], [x, Y + b * 2.1], [x - b * 0.6, Y + b * 0.6], [x - b * 2.1, Y], [x - b * 0.6, Y - b * 0.6]], K.V3); } };
  const agua = (c: Ctx, t: number, frente: boolean) => {
    const n = lerp(lerp(2020, 1330, pr(t, T.tomba, T.casco + 0.05, SAI)), 2060, pr(t, T.levanta - 0.02, 4.3, VAIVEM)), u = t - T.casco, choque = u > 0 ? Math.exp(-3.2 * u) : 0;
    if (n > 1960) return;
    const v: P[] = [], y0 = n + (frente ? 34 : -14);
    for (let x = -20; x <= 1100; x += 20) { const d = Math.abs(x - 556); v.push([x, y0 + 9 * Math.sin(x * 0.017 + t * (frente ? 4.4 : -3.4)) + 5 * Math.sin(x * 0.041 - t * 3) - (u > 0 ? 80 * choque * Math.exp(-(((d - 380 - u * 700) / 130) ** 2)) : 0)]); }
    poli(c, [...v, [1100, H + 20], [-20, H + 20]], frente ? K.V2 : K.V1); traco(c, v, frente ? K.CR : K.V3, frente ? 5 : 3);
    if (frente) {
      c.save(); c.globalAlpha = 0.5; c.fillStyle = G.verde; c.fill(deP([...v, [1100, H], [-20, H]])); c.restore();
      const l = lua(t);
      for (let i = 0; i < 9; i++) { const y = y0 + 60 + i * 46, w = (150 - i * 9) * (0.72 + 0.28 * Math.sin(t * 5 + i * 1.9)) * pr(t, 3.0, 3.4), x = l.x + 16 * Math.sin(t * 3 + i * 2); if (w > 2) poli(c, [[x - w, y], [x, y - 6], [x + w, y], [x, y + 6]], i % 3 ? K.OU : K.OC); }
      for (let i = 0; i < 12; i++) { const x = (i * 197 + 60 - t * 60) % 1180, y = y0 + 40 + ((i * 131) % 480); traco(c, [[x - 34, y], [x + 34, y]], K.V1, 5); }
      if (u > 0 && u < 0.8) { const r = sorteio(5); for (let i = 0; i < 26; i++) { const s = r() < 0.5 ? -1 : 1, x = 556 + s * (300 + r() * 110) + s * (90 + r() * 260) * u, y = 1330 - (460 + r() * 700) * u + 1900 * u * u, g = 5 + r() * 13; if (y < n + 30) poli(c, [[x, y - g * 1.6], [x + g * 0.7, y], [x, y + g * 0.7], [x - g * 0.7, y]], i % 3 ? K.CR : K.V3); } }
    }
  };

  // chaminés e nuvens
  const CH: P[] = [[700, 1186], [806, 1186]], NUV = [{ x: 330, y: 792, k: 0.98 }, { x: 640, y: 716, k: 0.86 }];
  const balanco = (t: number) => (t > T.casco ? 0.016 * Math.sin((t - T.casco) * 5.2) + 0.05 * Math.exp(-4 * (t - T.casco)) * Math.sin(14 * (t - T.casco)) : 0);
  const some = (t: number) => 1000 * pr(t, T.levanta, 4.3, VAIVEM); // a câmera sobe: o barco fica para trás
  const noBarco = (c: Ctx, t: number, f: () => void) => { c.save(); c.translate(556, 1262 + some(t)); c.rotate(balanco(t)); c.translate(-556, -1262); f(); c.restore(); };
  const nuvem = (t: number, i: number) => {
    const k = pr(t, T.fumaca + i * 0.05, 3.86 + i * 0.03, SAI), m: P = [CH[i][0], CH[i][1] - 262], n = NUV[i];
    return { x: lerp(m[0], n.x, k) - 26 * (t - 3.8) * (t > 3.8 ? 1 : 0), y: lerp(m[1], n.y, k), k: n.k * k };
  };
  const baforadas = (c: Ctx, t: number) => { for (let i = 0; i < 2; i++) { const n = nuvem(t, i), m: P = [CH[i][0], CH[i][1] - 262 + some(t)]; if (n.k < 0.05) continue; const g = pr(t, 3.78, 4.1, MACIO); for (let j = 0; j < 7; j++) { const u = (j / 7 + (t * 0.9) % (1 / 7)) , x = lerp(m[0], n.x + 60, u ** 1.3), y = lerp(m[1], n.y + 40, u) + 10 * Math.sin(t * 7 + j * 2), r = lerp(20, 66, u) * Math.min(1, n.k * 1.6) * (1 - g); if (r > 1) { circ(c, x + 5, y + 6, r, K.CE); circ(c, x - 2, y - 2, r * 0.92, K.CR); } } } };

  // ---------- mesa e grade ----------
  const mesaY = (t: number) => -1500 * (1 - PESO(clamp((t - T.cai + 0.03) / 0.47)));
  const inclina = (t: number) => (t < T.mesa ? 0.028 : 0.028 * (1 - ASSENTA(clamp((t - T.calco + 0.14) / 0.24))) + 0.006 * Math.exp(-7 * Math.max(0, t - T.calco)) * Math.sin(30 * Math.max(0, t - T.calco)));
  const barra = (t: number) => pr(t, T.grade, T.aberta - 0.06, VAIVEM);
  const GATO = { x: 380, y: 884, k: 0.98 }, COPA = { x: 560, y: 826, k: 0.96 }, MACA: P = [743, 800];
  const zoom = (t: number) => { const k = clamp((t - T.atravessa) / (T.pomar - T.atravessa)); return { z: 1 + 10.5 * k ** 2.3, k }; };
  const copaP = (t: number) => { const { z, k } = zoom(t), b = p.copa(GATO, COPA, pr(t, T.grade, T.aberta, VAIVEM)), a: P = [lerp(MACA[0], 540, MACIO(k)), lerp(MACA[1], 760, MACIO(k))]; return z > 1 ? b.map(([x, y]) => [a[0] + (x - MACA[0]) * z, a[1] + (y - MACA[1]) * z] as P) : b; };

  const rabo = curva([[430, 1236], [352, 1290], [270, 1236], [238, 1120], [252, 990], [212, 890], [170, 822]], 14);
  const naGrade = curva([[152, 1008], [226, 962], [300, 1000], [405, 940], [540, 990], [675, 936], [810, 992], [900, 948], [990, 960], [1010, 1060], [970, 1120]], 14);
  const borla = (t: number): P[] => {
    const o = livro(t), c0 = L.capa(o, 22, 0), lado = ([[1, -1], [1, 1], [-1, 1], [-1, -1]] as P[]).map(([a, b]) => L.capa(o, (a * LA) / 2, (b * AL) / 2)).reduce((a, b) => (b[0] > a[0] ? b : a)), s = 26 * Math.exp(-2.4 * Math.max(0, t - T.capelo)) * Math.sin(9 * (t - T.capelo));
    return curva([[lado[0] - 16 + s * 1.5, lado[1] + 236], [lado[0] + 10 + s, lado[1] + 150], [lado[0] + 4 + s * 0.4, lado[1] + 64], [lado[0] - 2, lado[1] - 4], lp(lado, c0, 0.5), c0], 14);
  };
  const cobraP = (t: number): P[] => {
    const n = 90, a = reparte(rabo, n), b = reparte(naGrade, n), k = pr(t, T.grade + 0.02, T.aberta + 0.04, VAIVEM), on = (v: P[], amp: number) => v.map(([x, y], i) => [x, y + amp * Math.sin(i * 0.16 - t * 5)] as P);
    if (t < T.grade) { const w = 10 * Math.sin(t * 2.6); return a.map(([x, y], i) => [x + w * (1 - i / n) ** 2 * 2, y] as P); }
    if (t < T.atravessa) return a.map((v, i) => lp(v, on(b, 6 * k)[i], pr(t, T.grade + 0.02 + 0.12 * (1 - i / n), T.aberta - 0.08 + 0.12 * (1 - i / n), VAIVEM)));
    const f = reparte(borla(t), n);
    if (t < T.capelo + 0.1) return on(b, 6).map((v, i) => { const u = pr(t, T.atravessa + 0.16 * (i / n), T.capelo - 0.14 + 0.16 * (i / n), VAIVEM), m = lp(v, f[i], u); return [m[0] + 60 * Math.sin(Math.PI * u), m[1]] as P; });
    return f;
  };

  const mesa = (c: Ctx, t: number) => {
    const dy = mesaY(t), k = barra(t);
    if (dy < -1490) return;
    c.save(); c.translate(0, dy); c.translate(-60, 900); c.rotate(inclina(t)); c.translate(60, -900);
    // sombra debaixo da mesa: inteira, e depois repartida nas barras do portão
    const N = 9, pas = 135;
    if (k <= 0) { c.fillStyle = K.V0; c.fillRect(-60, 900, 1220, 640); c.save(); c.globalAlpha = 0.45; c.fillStyle = G.verde; c.fillRect(-60, 900, 1220, 640); c.restore(); }
    if (k > 0) barras(c, t, () => true, N, pas);
    const ph = 1 - pr(t, T.grade - 0.12, T.grade + 0.2, ENTRA);
    if (ph > 0.01) { for (const x of [110, 978]) p.perna(c, x, 960, 560 * ph, 0.8); }
    // tampo → travessa
    const y0 = lerp(884, 812, k), y1 = lerp(938, 838, k);
    if (k < 1) { const s = 1 - k; c.fillStyle = K.MD; c.fillRect(-60, y1 - 2, 1220, 40 * s); }
    c.fillStyle = mistura(K.MA, K.V0, k); c.fillRect(-60, y0, 1220, y1 - y0); c.fillStyle = mistura(K.OE, K.V1, k); c.fillRect(-60, y0, 1220, (y1 - y0) * 0.36);
    c.restore();
  };
  const barras = (c: Ctx, t: number, so: (i: number) => boolean, N = 9, pas = 135) => {
    const k = barra(t), w = lerp(pas + 2, 26, k), topo = lerp(900, 640, k), pe = lerp(1540, 1528, k);
    for (let i = 0; i < N; i++) {
      if (!so(i)) continue;
      const x = i * pas, tp = topo + (i % 2 ? 40 * k : 0);
      c.fillStyle = K.V0; c.fillRect(x - w / 2, tp, w, pe - tp); if (k > 0.3) { c.fillStyle = K.V1; c.fillRect(x - w / 2, tp, w * 0.3, pe - tp); }
      if (k > 0.35) p.grade.ponta(c, x, tp + 4, SAI((k - 0.35) / 0.65) * 0.9);
    }
    if (k > 0.4 && so(-1)) { const m = 640 * SAI((k - 0.4) / 0.6); c.fillStyle = K.V0; c.fillRect(540 - m, 1430, 2 * m, 24); c.fillStyle = K.V1; c.fillRect(540 - m, 1430, 2 * m, 8); for (let i = 0; i < 8; i++) { const r = 38 * SAI(clamp((k - 0.5) / 0.5 - Math.abs(i - 3.5) * 0.06)); c.beginPath(); c.arc(i * pas + pas / 2, 880, Math.max(0, r), 0, 7); c.strokeStyle = K.OU; c.lineWidth = 9 * Math.min(1, r / 20); if (r > 1) c.stroke(); } }
  };
  const jardim = (c: Ctx, t: number) => {
    circ(c, 300, 1190, 196, K.CR); circ(c, 300, 1190, 150, K.OC);
    mancha(c, "M-20,1330 C160,1210 330,1230 480,1320 C640,1400 860,1210 1100,1290 L1100,1560 L-20,1560Z", K.V3); mancha(c, "M620,1356 C800,1240 940,1240 1100,1290 L1100,1560 L560,1560Z", "#5C947D"); c.fillStyle = "#5C947D"; c.fillRect(1098, 1290, 500, 270); c.fillStyle = K.V2; c.fillRect(1098, 1400, 500, 160);
    mancha(c, "M-20,1440 C200,1360 420,1380 620,1450 C800,1500 960,1420 1100,1400 L1100,1560 L-20,1560Z", K.V2);
    const k = pr(t, T.grade, T.aberta, VAIVEM), y = lerp(1000, 880, k);
    c.save(); mancha(c, `M524,${y} L608,${y} C600,1100 606,1300 660,1470 C620,1452 600,1462 576,1476 C552,1460 520,1456 476,1474 C524,1300 532,1100 524,${y}Z`, K.MA); mancha(c, `M572,${y} L608,${y} C600,1100 606,1300 660,1470 C620,1452 600,1462 576,1476 C584,1300 584,1100 572,${y}Z`, K.MD); c.restore();
  };

  // ---------- atos ----------
  const ato1 = (c: Ctx, t: number) => { // a noite: estante, rio, paletó
    ceu(c, t, some(t) * 0.12);
    const l = lua(t), o = livro(t);
    const colY = 1500 + 620 * pr(t, T.tomba - 0.04, 2.9, ENTRA), ap = clamp(1 - Math.max(0, t - T.tomba) * 8);
    if (t < T.tomba + 0.6 && colY < H) { p.coluna(c, colY + 40); p.almofada(c, 540, colY, 1.08, ap); }
    if (t > SOLTO) disco(c, l.x, l.y, l.r, l.e, l.l);
    if (t > T.tomba) agua(c, t, false);
    const km = (i: number) => pr(t, T.levanta + 0.04 + i * 0.05, T.paleto + 0.1 + i * 0.05, VAIVEM);
    const vai = pr(t, T.solta, T.trofeu + 0.02, ENTRA);
    if (t > 4.0) p.camisa(c, 1100 * (1 - pr(t, 4.0, 4.42, SAI)) + 1200 * pr(t, T.solta - 0.04, 5.36, ENTRA));
    // barco: roda, chaminés, cabine
    const base = 1262 + some(t);
    if (t > T.conves - 0.05 && t < 4.4) noBarco(c, t, () => {
      const a = ASSENTA(clamp((t - T.conves) / 0.34)), b = ASSENTA(clamp((t - T.conves - 0.08) / 0.36));
      p.chamine(c, CH[0][0], CH[0][1], 1, a); if (t < T.levanta) p.chamine(c, CH[1][0], CH[1][1], 1, b);
      p.cabine(c, 462, 1186, 1, ASSENTA(clamp((t - T.conves + 0.04) / 0.34)));
    });
    if (t < T.levanta) { if (t > T.casco) { c.save(); c.translate(556, 1262); c.rotate(balanco(t)); c.translate(-556, -1262); L.pinta(c, o, { some: t > SOLTO }); c.restore(); } else L.pinta(c, o, { some: t > SOLTO }); } else L.pinta(c, o, { some: true });
    void base;
    // teia → roda de pás
    const kt = pr(t, T.tomba - 0.1, 3.06, VAIVEM), roda = pr(t, 2.6, 3.06, MACIO), tx = lerp(716, 174, kt), ty = lerp(832, 1258, kt) - 150 * Math.sin(Math.PI * kt) + some(t);
    if (t < 2.42) { for (const [a, b] of [[[900, 700], [1090, 640]], [[930, 900], [1090, 960]], [[812, 1040], [880, 1480]]] as P[][]) traco(c, [a, b], K.CR, 3); }
    if (ty < H + 200) p.teia(c, tx, ty, lerp(262, 116, kt), -kt * 2.6 - (t > 3.06 ? (t - 3.06) * 3.4 : 0), roda);
    // rede: cai na água quando a teia se solta
    const q = Math.max(0, t - T.tomba + 0.06), ry = 1500 * q * q, bal = 12 * Math.sin(t * 2.1);
    if (ry < 1100) { p.rede(c, [560 + bal * 0.3, 800 + ry], [858 + bal * 0.3, 776 + ry], 128 + Math.abs(bal) * 0.3, false); }
    const pj = pr(t, T.tomba - 0.14, 3.02, MACIO), alvo: P = [462, 902], sai: P = [708 + bal, 802 - 60 * Math.sin(Math.PI * clamp((t - T.acorda) / 0.3))];
    let ar: P = [lerp(sai[0], alvo[0], pj), lerp(sai[1], alvo[1], pj) - 170 * Math.sin(Math.PI * pj)], ka = lerp(0.98, 0.62, pj);
    const acorda = clamp((t - T.acorda) / 0.1), kg = pr(t, 4.0, 4.4, VAIVEM);
    if (t < T.levanta + 0.1) { if (t >= 3.02) ar = [alvo[0] + 340 * -balanco(t) * -1, alvo[1] + 6 * Math.exp(-6 * (t - 3.02)) * Math.sin(20 * (t - 3.02))]; }
    else { const u = pr(t, T.levanta + 0.1, 4.36, VAIVEM), de: P = [alvo[0], alvo[1] + 60 * u]; ar = [lerp(de[0], 540, u), lerp(de[1], 912, u) - 90 * Math.sin(Math.PI * u)]; ka = lerp(0.62, 0.86, u); }
    if (t < T.levanta + 0.1) p.aranha(c, ar[0], ar[1], ka, 0.05 * Math.sin(t * 2.1) * (1 - pj), { sono: 1 - acorda, pernas: lerp(0.25, 1, clamp((t - T.acorda) / 0.2)) * (0.8 + 0.2 * Math.cos(pj * Math.PI)), passo: t * 9 * (t > T.acorda ? 1 : 0) });
    if (ry < 1100) p.rede(c, [560 + bal * 0.3, 800 + ry], [858 + bal * 0.3, 776 + ry], 128 + Math.abs(bal) * 0.3, true);
    if (t > T.tomba) agua(c, t, true);
    // fumaça → paletó
    if (t > T.fumaca) {
      if (t < 4.1) baforadas(c, t);
      const meio = (i: number) => { c.save(); if (vai > 0) { const s = i ? 1 : -1; c.translate(540 + s * 760 * vai, 1400 + 760 * vai); c.rotate(s * 0.7 * vai); c.translate(-540, -1400); } p.meioPaleto(c, i === 1, km(i), nuvem(t, i), t * 6); c.restore(); };
      meio(0); meio(1);
    }
    // chaminé → cachimbo
    if (t >= T.levanta) {
      const k = pr(t, T.levanta, 4.4, VAIVEM), x = lerp(CH[1][0], 776, k), y = lerp(CH[1][1] - 131, 846, k) - 60 * Math.sin(Math.PI * k), g = -0.3 * Math.sin(Math.PI * k) + 0.04 * Math.sin((t - 4.4) * 3) * clamp((t - 4.4) * 3);
      c.save(); if (vai > 0) { c.translate(760 * vai, 900 * vai); }
      if (k > 0.9) { const v = curva(Array.from({ length: 7 }, (_, i) => [x + 6 + i * 11 + 16 * Math.sin(i * 1.1 - t * 4.4) * (i / 6), y - 86 - i * 34 * pr(t, 4.36, 4.8)] as P), 8); poli(c, fita(v, (u) => 4 + 22 * Math.sin(Math.PI * clamp(u)) * pr(t, 4.36, 4.8)), K.CR); }
      p.cachimbo(c, x, y, 1, g, clamp(k)); c.restore();
    }
    if (t >= T.levanta + 0.1) { const s = pr(t, T.solta, T.trofeu, VAIVEM), al = L.capa(livro(t), 0, -AL / 2); p.aranha(c, lerp(ar[0], al[0], s), lerp(ar[1], al[1] - 44, s) - 60 * Math.sin(Math.PI * s), lerp(ka, 0.6, s), 0, { gravata: clamp(kg - pr(t, T.solta, T.solta + 0.26, MACIO)), passo: t * 9, gorro: 1 }); }
  };

  const LUGAR: [number, number, number, number, number][] = [ // chapéu, x, y, escala, atraso
    [3, 120, 1640, 1.0, 0.1], [1, 330, 1668, 1.0, 0.02], [0, 760, 1676, 1.04, 0.06], [2, 962, 1640, 1.02, 0.14],
    [0, 78, 1850, 1.2, 0.2], [2, 318, 1874, 1.2, 0.12], [3, 560, 1862, 1.24, 0.0], [1, 806, 1872, 1.2, 0.16], [0, 1010, 1862, 1.16, 0.24]];
  const ato2 = (c: Ctx, t: number) => { // troféu e mesa
    const R = 1700 * pr(t, T.trofeu - 0.03, T.trofeu + 0.5, MACIO), o = livro(t);
    if (R < 1500) ato1(c, t);
    circ(c, 540, 1028, R, K.OU);
    if (R > 60 && t < T.trofeu + 0.5) { c.save(); c.globalAlpha = 1 - clamp((t - T.trofeu) / 0.5); c.beginPath(); c.arc(540, 1028, R, 0, 7); c.strokeStyle = K.OC; c.lineWidth = 40; c.stroke(); c.restore(); }
    const desce = 1500 * pr(t, T.cai - 0.04, 8.36, ENTRA);
    // raios de vitrine atrás do livro
    const rk = pr(t, T.trofeu + 0.1, T.trofeu + 0.6, SAI) * (1 - pr(t, T.cai - 0.1, 8.2, ENTRA));
    if (rk > 0) for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * Math.PI + t * 0.12, w = 0.085, r0 = 366, r1 = 366 + 46 * rk + (i % 2 ? 26 * rk : 0), q = (r: number, d: number): P => [540 + Math.cos(a + d) * r, 976 + Math.sin(a + d) * r]; if (Math.sin(a) < 0.35) poli(c, [q(r0, -w * 0.4), q(r1, -w), q(r1, w), q(r0, w * 0.4)], K.OC); }
    if (t < 8.4) p.coluna(c, 1330 + 900 * (1 - pr(t, T.trofeu - 0.1, T.trofeu + 0.34, ASSENTA)) + desce);
    const med = { chave: pr(t, T.grade + 0.2, T.aberta, ASSENTA) };
    const kv = pr(t, T.vidro, T.vidro + 0.42, VAIVEM), al = L.capa(o, 0, -AL / 2), pul = pr(t, T.vidro - 0.24, T.vidro, SAI);
    const naMesa = t >= T.cai - 0.04;
    if (!naMesa) L.pinta(c, o, med);
    if (kv > 0 && desce < 1400) p.redoma(c, kv, desce, 1 - pr(t, 7.62, T.cai - 0.05));
    if (desce < 1400) { const y0 = al[1] - 44, topo = p.RED.topo - 40; p.aranha(c, 540, (naMesa ? topo : lerp(y0, topo, pul)) + desce, 0.6, 0, { passo: t * 9 * (kv < 1 ? 1 : 0) + 1, pernas: 0.8 }); }
    for (const [i, x, y, k, at] of LUGAR) {
      const e = ASSENTA(clamp((t - T.chapeus - at) / 0.36)); if (t < T.chapeus + at || desce > 1000) continue;
      const u = clamp((t - T.pulo - at * 0.5) / 0.3), h = Math.sin(Math.PI * u) * 58, q = 1.35 * pr(t, T.cai - 0.06 + at * 0.4, 8.32 + at * 0.4, ENTRA);
      p.chapeu(c, i, x, y + 520 * (1 - e) - h + 560 * q, k, (x < 540 ? 1 : -1) * (0.07 + 0.1 * Math.sin(Math.PI * u)) + 0.02 * Math.sin(t * 5 + x));
    }
    // jardim atrás da sombra da mesa
    if (t > T.cai) {
      const { z, k } = zoom(t), piso = lerp(2000, 1510, pr(t, T.cai + 0.02, 8.34, SAI));
      if (z < 11.4) {
        c.save(); if (z > 1) { c.translate(lerp(MACA[0], 540, MACIO(k)), lerp(MACA[1], 760, MACIO(k))); c.scale(z, z); c.translate(-MACA[0], -MACA[1]); }
        if (t > T.grade) jardim(c, t);
        const cp = p.copa(GATO, COPA, pr(t, T.grade, T.aberta, VAIVEM));
        if (t > T.grade) copa(c, cp, t);
        c.restore();
        if (t > T.aberta - 0.1 || t > T.grade) macas(c, t, z, k);
        c.save(); if (z > 1) { c.translate(lerp(MACA[0], 540, MACIO(k)), lerp(MACA[1], 760, MACIO(k))); c.scale(z, z); c.translate(-MACA[0], -MACA[1]); }
        const folha = pr(t, T.atravessa - 0.02, T.atravessa + 0.26, VAIVEM);
        if (folha > 0) { for (const s of [0, 1]) { c.save(); c.translate(s ? W : 0, 0); c.scale(lerp(1, 0.1, folha), lerp(1, 1.06, folha)); c.translate(s ? -W : 0, 0); c.beginPath(); c.rect(s ? 540 : -70, 0, 612, H); c.clip(); mesa(c, t); if (s) aranhaNoPortao(c, t); c.restore(); } }
        else { mesa(c, t); if (t > T.grade) aranhaNoPortao(c, t); }
        c.fillStyle = K.V1; c.fillRect(-600, piso, 2300, 700); c.fillStyle = K.V2; c.fillRect(-600, piso, 2300, 9); c.save(); c.globalAlpha = 0.5; c.fillStyle = G.verde; c.fillRect(-600, piso, 2300, 500); c.restore();
        if (t < T.grade + 0.5) { const s = pr(t, 8.2, 8.44) * (1 - pr(t, T.grade, T.grade + 0.3)); c.beginPath(); c.ellipse(570, piso + 34, 360 * s, 34 * s, 0, 0, 7); c.fillStyle = K.V0; c.fill(); }
        c.restore();
      }
      // sobre a mesa
      const my = mesaY(t), cima = (f: () => void) => { c.save(); c.translate(0, my); c.translate(-60, 900); c.rotate(inclina(t)); c.translate(60, -900); f(); c.restore(); };
      if (t <= T.grade) aranhaNoPortao(c, t);
      if (t <= T.grade) cima(() => {
        const sol = t > T.calco ? -30 * Math.sin(Math.PI * clamp((t - T.calco) / 0.24)) : 0;
        p.gato(c, GATO.x, GATO.y + sol, GATO.k * (1 + 0.012 * Math.sin(t * 3)), Math.sin(t * 3));
        if (t > 8.5) { const v = curva(Array.from({ length: 6 }, (_, i) => [846 + 15 * Math.sin(i * 1.2 - t * 4) * (i / 5), 726 - i * 30 * pr(t, 8.5, 9.0)] as P), 8); poli(c, fita(v, (u) => 3 + 17 * Math.sin(Math.PI * clamp(u))), K.CR); }
      });
      if (t <= T.grade) cima(() => p.maca(c, 850, 810 + (t > T.calco ? -18 * Math.sin(Math.PI * clamp((t - T.calco) / 0.18)) : 0), 1, 0, 0));
    }
    if (t >= T.cai && t < T.atravessa + 0.5) {
      const ci = pr(t, T.grade, T.aberta, MACIO), v = cobraP(t), cor = mistura(K.V2, K.VC, ci), li = mistura(K.V1, K.CR, ci), my = mesaY(t);
      if (t < T.grade) { c.save(); c.translate(0, my); p.cobra(c, v, 46, 0, cor, li); c.restore(); }
      else if (t < T.atravessa) { p.cobra(c, v, 46, SAI(clamp((ci - 0.35) / 0.65)), cor, li); if (ci > 0.6) { c.save(); c.beginPath(); c.rect(0, 860, W, 250); c.clip(); barras(c, t, (i) => i === 2 || i === 4 || i === 6); c.restore(); } }
    }
    if (naMesa && t < T.atravessa) {
      // argola do cadeado
      const ar = ASSENTA(clamp((t - T.aberta + 0.16) / 0.3)); if (t > T.aberta - 0.16) argola(c, o, ar);
      L.pinta(c, o, med);
      const lev = pr(t, T.grade - 0.12, T.grade + 0.2, ENTRA);
      if (lev < 1) { const topo = L.capa(o, 40, 30), my = mesaY(t), desc = t < T.calco ? -26 * (1 - PESO(clamp((t - T.calco + 0.14) / 0.14))) : 0; c.save(); c.translate(0, my); p.perna(c, topo[0], 958, Math.max(1, (topo[1] + (t < 8.4 ? 1452 - o.y : 0) + 14 - 958 + desc) * (1 - lev)), 1.05); c.restore(); }
      if (t > T.calco && t < T.calco + 0.6) { const u = t - T.calco, r = sorteio(8); for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, x = 566 + s * (150 + r() * 60 + (160 + r() * 200) * SAI(u / 0.6)), y = 1440 + r() * 60 - 60 * SAI(u / 0.6) * r(), g = (10 + r() * 22) * Math.sin(Math.PI * clamp(u / 0.6)); circ(c, x, y, g, i % 3 ? K.CE : K.CR); } }
    }
  };
  const aranhaNoPortao = (c: Ctx, t: number) => { // pendurada na mesa, depois na travessa do portão
    const u = pr(t, T.grade, T.aberta, VAIVEM), y0 = lerp(936, 812, barra(t)), g = 0.12 * Math.sin((t - 8.72) * 3.1) * (1 - u);
    if (t < 8.72) return;
    const d = lerp(176 * pr(t, 8.72, 9.12, SAI), -44, u); // sobe pelo fio e senta na travessa
    c.save(); c.translate(lerp(812, 936, u), y0); c.rotate(g); if (u <= 0) { c.beginPath(); c.rect(-400, 0, 800, 900); c.clip(); }
    if (d > 60) traco(c, [[0, 0], [0, d - 60]], K.CR, 4);
    p.aranha(c, 0, d, 0.56, 0, { pernas: 0.8, passo: u < 1 ? t * 9 : Math.floor(t * 2) }); c.restore();
  };
  const argola = (c: Ctx, o: Pose, k: number) => { const x = 540 + 8, y = o.y - (AL / 2) * o.k + 10, r = 62, h = 74 * k; c.beginPath(); c.moveTo(x - r, y + 10); c.lineTo(x - r, y - h + 30); c.bezierCurveTo(x - r, y - h - 50 * k, x + r, y - h - 50 * k, x + r, y - h + 30); c.lineTo(x + r, y + 10); c.strokeStyle = K.OE; c.lineWidth = 27; c.lineCap = "butt"; c.stroke(); c.strokeStyle = K.OC; c.lineWidth = 9; c.save(); c.translate(-5, -3); c.stroke(); c.restore(); };
  const copa = (c: Ctx, v: P[], t: number) => {
    const k = pr(t, T.grade, T.aberta, VAIVEM), d = deP(v); c.fillStyle = mistura(K.V0, K.V2, k); c.fill(d);
    const pelo = pr(t, T.grade, T.grade + 0.26, MACIO); if (pelo < 1) { c.save(); c.globalAlpha = 1 - pelo; p.gato(c, GATO.x, GATO.y, GATO.k, 0, pelo); c.restore(); }
    c.save(); c.clip(d);
    em(c, COPA.x, COPA.y, COPA.k * clamp(k), 0, () => p.lobos(c, "#3B7F6E", mistura(K.V3, "#3B7F6E", pr(t, T.atravessa, T.atravessa + 0.18)))); c.globalAlpha = 0.45; c.fillStyle = G.escuro; c.fill(d); c.restore();
    for (const [x, y, s, i] of [[330, 780, 0.34, 0], [480, 660, 0.3, 1], [640, 700, 0.3, 2]]) { const a = ASSENTA(clamp((t - T.grade - 0.42 - i * 0.05) / 0.3)) * (1 - pr(t, T.atravessa, T.atravessa + 0.2, ENTRA)); if (a > 0) p.maca(c, x, y, s * a, 0); }
  };
  const macas = (c: Ctx, t: number, z: number, k: number) => {
    void z;
    if (t >= T.atravessa) return;
    const u = pr(t, T.grade, T.aberta, VAIVEM); p.maca(c, lerp(850, MACA[0], u), lerp(810, MACA[1], u) - 70 * Math.sin(Math.PI * u), lerp(1, 0.6, u), 0.3 * Math.sin(Math.PI * u), u, 0); void k;
  };

  // ---------- professor e réveillon ----------
  const becaY = (t: number) => (t < T.sobe ? lerp(2060, 996, pr(t, 11.46, T.gola, ASSENTA)) + 14 * Math.exp(-9 * Math.max(0, t - T.capelo)) * Math.sin(22 * Math.max(0, t - T.capelo)) * (t > T.capelo ? 1 : 0) : lerp(996, -1250, pr(t, T.sobe, T.noite, VAIVEM)));
  const macaEm = (t: number): { x: number; y: number; k: number } => {
    const k = pr(t, T.atravessa, 11.6, MACIO), y = lerp(MACA[1], 700, k), q = clamp((t - 11.6) / (T.gola - 11.6)), pou = 874 + (t > T.capelo ? becaY(Math.min(t, T.sobe - 0.001)) - 996 : 0);
    return { x: lerp(MACA[0], 540, k), y: lerp(y, pou, q ** 2) - (t > T.gola ? 14 * Math.exp(-11 * (t - T.gola)) * Math.abs(Math.sin(18 * (t - T.gola))) : 0), k: lerp(0.6, 1.55, k) };
  };
  const ato3 = (c: Ctx, t: number) => {
    const { z } = zoom(t);
    if (t < T.pomar) ato2(c, t); else { c.fillStyle = K.V2; c.fillRect(0, 0, W, H); }
    void z;
    const topo = t > T.pomar - 0.5;
    if (topo && t > T.pomar) { c.save(); c.globalAlpha = 0.45; c.fillStyle = G.escuro; c.fillRect(0, 0, W, H); c.restore(); }
    const o = livro(t), by = becaY(t), fecha = 0, m = macaEm(t), my = m.y + (t > T.sobe ? 220 * pr(t, T.sobe, T.sobe + 0.2, ENTRA) : 0);
    const cb = cobraP(t), oc = pr(t, 11.72, T.capelo - 0.06, VAIVEM), guarda = pr(t, T.sobe - 0.02, T.sobe + 0.3, VAIVEM);
    // luvas que apontam
    const LUV: [number, number, number, number, boolean][] = [[196, 880, 0.94, 0.02, false], [966, 646, 0.86, -0.2, true], [120, 646, 0.8, 0.2, false]];
    LUV.forEach(([x, y, k, g, d], i) => { const e = pr(t, T.luvas[i], T.luvas[i] + 0.3, ASSENTA) - pr(t, T.sobe - 0.06 + i * 0.03, T.sobe + 0.26 + i * 0.03, ENTRA), cut = t > T.luvas[i] + 0.34 ? 12 * Math.max(0, Math.sin((t - T.luvas[i] - 0.34) * 11)) * Math.exp(-2.6 * (t - T.luvas[i] - 0.34)) : 0, s = d ? -1 : 1; if (e > 0) p.luva(c, x - s * (640 * (1 - e) - cut) * Math.cos(g), y - (640 * (1 - e) - cut) * Math.sin(Math.abs(g)) * (1), k, g, d); });
    // professor: a beca passa na frente quando sobe e vira noite
    const prof = () => p.maca(c, m.x, my, m.k, 0.05 * Math.sin(Math.max(0, t - T.gola) * 9) * Math.exp(-3 * Math.max(0, t - T.gola)), 1, 0);
    const lentes = () => { const h = cb[0], a: P = [h[0], h[1] - 8]; if (t > T.atravessa) p.lente(c, lerp(a[0], m.x, oc), lerp(a[1], my + 4, oc) - 90 * Math.sin(Math.PI * oc), lerp(0.42, 1.5, oc), 0.5 * Math.sin(Math.PI * oc)); };
    if (t < T.sobe) { if (by < H) p.beca(c, by, 0); prof(); } else { prof(); lentes(); p.beca(c, by, fecha); }
    if (t > T.sobe) { c.fillStyle = K.V0; if (by + 1080 < H) c.fillRect(0, by + 1080, W, 4000); ceu(c, t, by + 1250); }
    if (t < T.atravessa + 0.16) argola(c, o, 1 - pr(t, T.atravessa, T.atravessa + 0.15, ENTRA));
    // almofada e coluna do começo voltam
    const ca = ASSENTA(clamp((t - T.noite + 0.1) / 0.46)), colY = 1500 + 620 * (1 - ca), solto = pr(t, T.abre, T.aberto, VAIVEM);
    if (t > T.noite - 0.1) { p.coluna(c, colY + 40); p.almofada(c, 540, colY, 1.08, t > T.noite + 0.1 ? 1 : 0); }
    if (t < T.sobe && t > T.atravessa) { L.pinta(c, o, { chave: 1 - pr(t, T.atravessa, T.atravessa + 0.3) }); }
    // cobra → borla → marcador do livro
    const larg = lerp(46, 30, pr(t, T.atravessa, T.capelo));
    if (t < T.sobe + 0.3) { const v = guarda > 0 ? (() => { const q = L.capa(o, -60, AL / 2 - 10, -90), f = reparte(curva([[q[0] + 10, q[1] + 50], [q[0] - 4, q[1] + 20], [q[0], q[1] - 30], [q[0], q[1] - 80]], 12), 90); return cb.map((a, i) => lp(a, f[i], guarda)); })() : cb; p.cobra(c, v, larg * (1 - 0.6 * guarda), lerp(1, 0.72, pr(t, T.atravessa, T.capelo)) * (1 - guarda), K.VC, K.CR, false); }
    if (t < T.sobe) lentes();
    if (t >= T.sobe) reveillon(c, t, o, solto);
  };
  const reveillon = (c: Ctx, t: number, o: Pose, solto: number) => {
    void solto;
    const mi = T.tiques.reduce((s, q) => s + (t > q ? ASSENTA(clamp((t - q) / 0.13)) : 0), 716), rel = pr(t, T.noite - 0.24, T.noite + 0.1, MACIO);
    // fogos atrás do livro
    const F: [number, number, number, string[]][] = [[540, 800, 250, [K.OU, K.CR, K.OC]], [236, 900, 190, [K.VC, K.OC, K.VM]], [846, 880, 200, [K.V3, K.CR, K.OU]], [372, 720, 170, [K.CR, K.OU, K.OC]], [724, 716, 180, [K.VC, K.CR, K.VM]], [540, 900, 230, [K.OU, K.OC, K.CR]], [250, 760, 180, [K.VC, K.CR, K.VM]], [800, 740, 190, [K.OU, K.CR, K.OC]]];
    const boca: P = [540, o.y - 40];
    F.forEach(([x, y, r, cores], i) => {
      const s = T.fogos[i], u = (t - s) / 0.24;
      if (u > 0 && u < 1) { const e = SAI(u), a = clamp(e - 0.35), q = (k: number): P => [lerp(boca[0], x, k) + (x - 540) * 0.12 * Math.sin(Math.PI * k), lerp(boca[1], y, k)]; poli(c, fita(Array.from({ length: 10 }, (_, j) => q(lerp(a, e, j / 9))), (k) => 2 + 13 * k), cores[0]); }
      p.fogo(c, x, y, r, (t - s - 0.16) / 1.25, i + 1, cores);
    });
    L.pinta(c, o, { relogio: rel, minutos: mi });
    if (t > T.abre + 0.1) { // luz que sai da dobra
      const e = SAI(clamp((t - T.abre - 0.1) / 0.3)) * (1 - pr(t, T.abre + 0.5, T.abre + 1.1, MACIO)), y = o.y + 20; if (e > 0.01) for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.27, l = (330 - Math.abs(i - 3) * 40) * e, w = 0.055; poli(c, [[540, y], [540 + Math.cos(a - w) * l, y + Math.sin(a - w) * l], [540 + Math.cos(a) * l * 1.12, y + Math.sin(a) * l * 1.12], [540 + Math.cos(a + w) * l, y + Math.sin(a + w) * l]], i % 2 ? K.OU : K.OC); }
    }
    // a aranha é lançada para fora e fica para ler
    const u = clamp((t - T.abre - 0.16) / 0.62);
    if (u > 0) { const al = L.naTela(o, [LA * 0.02, -AL / 2 + 20, 0]), x = lerp(540, al[0] + 120, u), y = lerp(o.y, al[1] - 52, u) - 330 * Math.sin(Math.PI * u) , q = t - T.abre - 0.78; p.aranha(c, x, y + (q > 0 ? 12 * Math.exp(-9 * q) * Math.sin(24 * q) : 0), lerp(0.3, 0.74, SAI(u)), 5.9 * (1 - u) * 0.6 * (1 - u), { pernas: 1, passo: u < 1 ? t * 16 : Math.floor(t * 3) * 0.6, oculos: pr(t, T.abre + 0.5, T.abre + 0.74, ASSENTA) }); }
  };

  const CY = 720, CAM: [number, number][] = [[0, 1], [T.tomba, 1.045], [T.casco, 1], [T.levanta, 1.05], [T.paleto, 1], [T.solta, 1.045], [5.5, 1], [T.pulo + 0.2, 1.06], [8.42, 1], [T.grade, 1.06], [T.aberta, 1], [T.atravessa, 1.07], [T.pomar, 1], [T.sobe, 1.07], [T.noite + 0.1, 1], [15.06, 1.055], [15.42, 1], [DURACAO, 1.05]];
  const camera = (t: number) => { const i = Math.max(1, CAM.findIndex(([a]) => a > t)), [a, x] = CAM[i - 1], [b, y] = CAM[i]; return t >= DURACAO ? 1.05 : lerp(x, y, y < x ? VAIVEM(clamp((t - a) / (b - a))) : clamp((t - a) / (b - a))); };

  const escuro = (t: number): Escuro => {
    if (t < T.trofeu - 0.03) return true;
    const e = camera(t), v = ([x, y]: P): P => [540 + (x - 540) * e, CY + (y - CY) * e];
    if (t < T.trofeu + 0.5) {
      const R = 1700 * pr(t, T.trofeu - 0.03, T.trofeu + 0.5, MACIO) * e, [x, y] = v([540, 1028]), q = new Path2D();
      if (R > 1500) return false;
      q.moveTo(0, 0); q.lineTo(W, 0); q.lineTo(W, H); q.lineTo(0, H); q.closePath(); q.moveTo(x + R, y); q.arc(x, y, R, 0, 2 * Math.PI, true); return q;
    }
    if (t < T.atravessa) return false;
    if (t < T.pomar) return deP(copaP(t).map(v));
    return true;
  };

  const instante = (c: Ctx, t: number) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = K.V0; c.fillRect(0, 0, W, H);
    c.save();
    const e = camera(t); // empurrão lento e contínuo dentro de cada plano; o texto fica parado
    const ab = 1 + 0.34 * (1 - pr(t, 0, 1.9, (k) => 1 - (1 - k) ** 2)); // abre perto do livro e da teia e recua
    c.translate(600, 500); c.scale(ab, ab); c.translate(-600, -500);
    c.translate(540, CY); c.scale(e, e); c.translate(-540, -CY);
    if (t < T.trofeu - 0.03) { ato1(c, t); } else if (t < T.atravessa) ato2(c, t); else ato3(c, t);
    c.restore();
    texto(c, t, escuro(t));
  };

  const [subCv, sub] = tela(W, H), soma = new Float32Array(W * H * 4);
  /** Um quadro com desfoque de movimento real: n instantes dentro de meia duração de quadro (obturador de 180 graus). */
  const quadro = (c: Ctx, f: number, n = 8, fps = 30) => {
    if (n <= 1) { instante(sub, f / fps); c.drawImage(subCv, 0, 0); return; }
    soma.fill(0);
    let ultima: ImageData | null = null;
    for (let i = 0; i < n; i++) { instante(sub, Math.max(0, (f + ((i + 0.5) / n - 0.5) * 0.5) / fps)); ultima = sub.getImageData(0, 0, W, H); const d = ultima.data; for (let j = 0; j < d.length; j++) soma[j] += d[j]; }
    const o = ultima!.data;
    for (let j = 0; j < o.length; j++) o[j] = soma[j] / n + 0.5;
    c.putImageData(ultima!, 0, 0);
  };
  return { quadro };
};
