import { ASSENTA, type Ctx, ENTRA, MACIO, type P, PESO, SAI, VAIVEM, circ, clamp, lerp, lp, poli, pr, sorteio, tela } from "../../anuncios/krakatit/base";
import { curva, deP, em, fita, mancha, mistura, traco } from "../classico/kit";
import { type Bloco, type Escuro, criaTexto } from "../classico/texto";
import { J, dobra, pontilhados, tinta } from "../julgamento/cores";
import { criaSerie } from "../julgamento/pecas";
import { ROUPA, criaElenco } from "./elenco";

// Culpado ou inocente? 1: Bentinho. Uma tomada só, sem corte: cada cena nasce de uma peça da anterior.
// Os tempos (s) seguem a voz montada (src/narracao/reu-bentinho-video.json). Mudou aqui, muda no mapa do som.
export const DURACAO = 58;
export const T = {
  recua: 1.3, fecha: 3.66, fechada: 4.13, abre: 4.2, aberta: 4.9, senta: 6.06, sentado: 6.62, juri: 6.62, medalhao: 6.95, vai: 7.42, volta: 8.56,
  desce: 9.44, pagina: 10.0, mexe: 10.86, vira: 12.0, mar: 12.44, horizonte: 12.98, segue: 15.75, sozinho: 16.95, cartas: 16.74, regresso: 18.95, cais: 19.6, casa: 21.3, emCasa: 21.95, entra: 23.52, mesa: 24.1,
  cresce: 25.65, amigo: 27.0, rosto: 27.62, voz: 28.18, comer: 29.1, desconfia: 30.05, encolhe: 31.06, moldura: 31.6, cobre: 31.6, coberta: 31.94, puxa: 33.3, cap: 33.86, mao: 35.7, maoSai: 38.1, capitu: 38.7, lado: 39.65,
  linhas: 41.75, linhasSaem: 43.9, la: 44.3, ouviu: 45.0, corte: 45.92, quatro: 46.56, recuaMais: 46.9, escreve: 47.7, pena: 48.7, olha: 49.42, risca: 50.16, papel: 50.6, fundo: 50.95, latao: 51.42, votos: 52.62, sobe: 54.74, para: 55.88, cortina: 56.5, fim: 57.75,
};
const W = 1080, H = 1920;
const BLOCOS: Bloco[] = ([
  [[[0, 1], [2]], [2]], [[[3, 4, 5]], [4, 5]], [[[6, 7], [8, 9]], [9]], [[[10, 11, 12], [13]], [13]], [[[14], [15, 16]], [15, 16]], [[[17, 18, 19], [20, 21, 22]], [22]], [[[23, 24, 25], [26, 27]], [26, 27]],
  [[[28, 29], [30, 31]], [31]], [[[32]], [32]], [[[33, 34], [35, 36]], [36]], [[[37]], [37]], [[[38, 39], [40, 41]], [41]], [[[42, 43, 44], [45, 46]], [46]], [[[47, 48], [49]], [49]],
  [[[50, 51]], [51]], [[[52], [53, 54]], [54]], [[[55, 56], [57, 58]], [58]], [[[59, 60], [61]], [59]], [[[62, 63, 64], [65, 66]], [66]], [[[67, 68], [69, 70]], [69, 70]],
  [[[71]], [71]], [[[72, 73, 74], [75, 76]], [76]], [[[77, 78], [79, 80]], [79]], [[[81, 82]], [82]], [[[83, 84]], [84]], [[[85, 86, 87], [88, 89]], [89]], [[[90, 91], [92, 93]], [93]],
  [[[94]], []], [[[95, 96]], [96]], [[[97], [98, 99, 100]], [98, 99, 100]], [[[101, 102], [103, 104, 105]], [102]], [[[106], [107, 108]], [108]], [[[109, 110], [111]], [111]], [[[112, 113, 114], [115, 116]], [116]], [[[117, 118]], [118]],
  [[[119, 120, 121], [122, 123]], [123]], [[[124], [125]], [125]], [[[126], [127, 128]], [126]], [[[129, 130]], [130]], [[[131, 132, 133]], [133]], [[[134, 135], [136]], [135]], [[[137, 138]], [138]], [[[139, 140]], [140]],
  [[[141], [142, 143]], [141, 143]], [[[144, 145], [146]], [144]], [[[147, 148, 149], [150, 151], [152]], [148]],
] as [number[][], number[]][]).map(([l, destaque], i) => ({ l, destaque, y: 252, tam: l.length === 1 ? 128 : l.length === 3 ? 92 : 112, ate: 99, inteiro: i === 0 }));

export const criaFilme = (palavras: { t: string; inicio: number; fim: number }[]) => {
  const G = pontilhados(), s = criaSerie(G), e = criaElenco(G);
  const pt = palavras.map((w) => ({ t: w.t.replace(/^"/, "“").replace(/"$/, "”"), em: w.inicio, fim: w.fim })); pt[134].em = 47.46; pt[135].em = 47.46; // espera a cabeça passar pela faixa da legenda
  const blocos = BLOCOS.map((b) => ({ ...b }));
  const some = (palavra: number, em: number) => { blocos.find((b) => b.l[0][0] === palavra)!.ate = em; };
  some(6, 3.68); some(23, 9.4); some(33, 12.3); some(67, 23.74); some(90, 31.12); some(124, 44.1); some(129, 46.4); some(131, 47.1); some(139, 50.16);
  const texto = criaTexto(pt, blocos, { claro: J.PB, destClaro: J.LC, escuro: J.V0, destEscuro: "#A32432" });
  const pinta = (c: Ctx, cor: string, y0 = 0, y1 = H) => { c.fillStyle = cor; c.fillRect(-1200, y0, 3600, y1 - y0); };
  const cam = (c: Ctx, cx: number, cy: number, z: number) => { c.translate(540, 960); c.scale(z, z); c.translate(-cx, -cy); };
  const [supCv, sup] = tela(W, H);
  /** Desenha um grupo à parte e escurece por igual (quem saiu da luz). */
  const naSombra = (c: Ctx, a: number, f: (c: Ctx) => void) => {
    if (a <= 0.01) { f(c); return; }
    sup.setTransform(1, 0, 0, 1, 0, 0); sup.clearRect(0, 0, W, H); sup.setTransform(c.getTransform()); sup.save(); f(sup); sup.restore();
    sup.setTransform(1, 0, 0, 1, 0, 0); sup.globalCompositeOperation = "source-atop"; sup.globalAlpha = a; sup.fillStyle = J.V0; sup.fillRect(0, 0, W, H); sup.globalAlpha = 1; sup.globalCompositeOperation = "source-over";
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(supCv, 0, 0); c.restore();
  };
  const pisca = (t: number, v: number[]) => 1 - Math.max(0, ...v.map((a) => 1 - Math.abs(t - a) / 0.08));

  // ---------- 1. o camarote ----------
  const luvaPalma = (c: Ctx, lado: number) => { c.save(); c.scale(lado, 1); // mão aberta, dedos para cima
    tinta(c, "M-20,30 C-26,8 -24,-12 -22,-30 C-22,-52 -20,-84 -12,-86 C-6,-88 -4,-70 -4,-60 C-4,-76 -2,-98 6,-98 C13,-98 13,-76 13,-60 C14,-74 18,-88 24,-86 C31,-84 29,-60 27,-40 C32,-46 42,-50 45,-42 C47,-32 36,-12 28,2 C24,14 24,22 22,32Z", lado > 0 ? J.PB : J.PE, ["M8,-100 L60,-100 L60,40 L10,40 C18,0 14,-50 8,-100Z", lado > 0 ? J.PE : J.PS]);
    for (const [x, y] of [[-4, -58], [13, -58]]) traco(c, [[x, y], [x + 1, -26]], J.PS, 2.6); c.restore(); };
  const teatro = (c: Ctx, t: number) => {
    const k = pr(t, T.recua, 2.6, VAIVEM), z = lerp(1.2, 1.05, k) + 0.02 * t;
    pinta(c, J.V1);
    c.save(); cam(c, lerp(606, 548, k) - 7 * t, lerp(905, 930, k), z);
    for (let i = -4; i < 16; i++) { c.fillStyle = "#380B16"; c.fillRect(i * 96, -200, 44, 1700); for (let j = 0; j < 9; j++) em(c, i * 96 + 70, 60 + j * 150 + (i % 2) * 75, 0.5, 0, () => mancha(c, "M0,-34 C10,-16 26,-14 24,4 C22,16 8,14 0,30 C-8,14 -22,16 -24,4 C-26,-14 -10,-16 0,-34Z", "#55132180".slice(0, 7))); }
    // arandela acesa entre os dois lugares
    circ(c, 560, 690, 210, "#551321"); circ(c, 560, 690, 140, "#6E1C2B");
    traco(c, curva([[560, 900], [560, 800], [520, 760], [506, 716]], 8), J.LE, 10); traco(c, curva([[560, 800], [600, 760], [614, 716]], 8), J.LA, 10); circ(c, 560, 850, 26, J.LA, 42); circ(c, 554, 842, 12, J.LC, 24);
    for (const x of [506, 614]) { circ(c, x, 676, 32, J.LC, 40); circ(c, x - 5, 670, 20, J.PB, 28); poli(c, [[x - 18, 712], [x + 18, 712], [x + 12, 724], [x - 12, 724]], J.LA); }
    em(c, 332, 1640, 1.3, 0, () => s.cadeira.fundo(c)); em(c, 770, 1640, 1.3, 0, () => s.cadeira.fundo(c));
    // ele aplaude
    const b = Math.abs(Math.sin(t * 9.2)) ** 0.7, olha = pr(t, 2.95, 3.25, VAIVEM);
    em(c, 332, 1640 + 3 * Math.sin(t * 9.2), 1.3, 0, () => s.corpo(c, 1, ROUPA, (q) => { q.save(); q.rotate(0.03 * Math.sin(t * 4.6)); e.bentinho(q, { ox: olha, olho: pisca(t, [1.1, 2.95]) }); q.restore(); }, { bracos: (q) => {
      const d = 5 + 50 * b, my = 206;
      s.manga(q, ROUPA, 1, [168, 206], [30 + d * 0.5, my + 40], "nada"); s.manga(q, ROUPA, -1, [-168, 206], [-30 - d * 0.5, my + 40], "nada");
      em(q, 12 + d * 0.55, my + 6, 1.02, 0.34 + 0.12 * b, () => luvaPalma(q, -1)); em(q, -12 - d * 0.55, my + 2, 1.02, -0.4 - 0.12 * b, () => luvaPalma(q, 1));
    } }));
    // parapeito do camarote
    tinta(c, "M-400,1352 C200,1330 880,1330 1500,1352 L1500,2300 L-400,2300Z", J.PG, ["M-400,1392 L1500,1392 L1500,1440 L-400,1440Z", J.PE]);
    for (let i = 0; i < 7; i++) { const x = -160 + i * 234; poli(c, [[x - 104, 1470], [x + 104, 1470], [x + 104, 1900], [x - 104, 1900]], J.PE); poli(c, [[x - 96, 1480], [x + 104, 1480], [x + 104, 1900], [x - 96, 1900]], J.PB); c.save(); c.globalAlpha = 0.5; c.fillStyle = G.papel; c.fillRect(x - 96, 1480, 200, 420); c.restore();
      em(c, x + 4, 1640, 1, 0, () => { // lira de latão com ramos
        dobra(c, "M0,92 C-30,92 -62,70 -62,30 C-62,-10 -40,-26 -40,-60 C-40,-84 -60,-86 -62,-70 C-74,-88 -56,-108 -36,-98 C-14,-86 -20,-50 -30,-24 C-40,4 -40,44 -14,62 L0,66Z", J.LA, J.LE, G.latao); c.fillStyle = J.LC; c.fillRect(-34, -70, 68, 8); for (const d of [-14, 0, 14]) traco(c, [[d, -64], [d, 64]], J.LE, 3); dobra(c, "M0,92 L-30,92 L-38,112 L0,112Z", J.LC, J.LE); }); }
    tinta(c, "M-400,1316 C200,1294 880,1294 1500,1316 L1500,1392 C880,1370 200,1370 -400,1392Z", J.V3, ["M-400,1352 C200,1330 880,1330 1500,1352 L1500,1400 L-400,1400Z", J.V2, G.escuro], ["M-400,1322 C200,1300 880,1300 1500,1322 L1500,1332 C880,1310 200,1310 -400,1332Z", J.V4]);
    for (let i = 0; i < 74; i++) { const x = -330 + i * 24, y = 1390 - 21 * (1 - ((x - 540) / 960) ** 2); traco(c, [[x, y], [x + 1.5 * Math.sin(t * 3 + i), y + 34]], i % 2 ? J.LA : J.LE, 7); }
    c.restore();
  };

  // ---------- 2. o tribunal ----------
  const fundoTribunal = (c: Ctx, dy = 0) => {
    pinta(c, J.V0);
    for (const x of [70, 1010]) { c.fillStyle = "#350C15"; c.fillRect(x - 74, -200 + dy, 148, 1660); c.fillStyle = "#2D0A12"; for (let i = 0; i < 4; i++) c.fillRect(x - 60 + i * 34, -200 + dy, 14, 1590); c.fillStyle = "#3F101B"; c.fillRect(x - 92, 1390 + dy, 184, 70); }
    c.fillStyle = "#3D0F1A"; c.fillRect(-1200, 1458 + dy, 3600, 1900);
  };
  const medalhao = (c: Ctx, t: number) => { // Capitu num medalhão, pendurada por um fio
    const k = pr(t, T.medalhao, T.medalhao + 0.5, SAI) - pr(t, T.volta, T.volta + 0.4, ENTRA), a = 0.09 * Math.sin((t - T.medalhao) * 5) * Math.exp(-1.6 * (t - T.medalhao));
    if (k <= 0) return;
    c.save(); c.translate(250 - 520 * (1 - k), 730); c.rotate(a); c.translate(0, 210); // laço de fita no alto
    for (const d of [-1, 1]) { c.save(); c.translate(0, -214); c.scale(d, 1); mancha(c, "M0,0 C24,-40 84,-46 92,-14 C88,16 34,20 0,0Z", d < 0 ? J.V4 : J.V3); mancha(c, "M0,0 C16,18 40,30 66,34 L52,52 C28,40 8,24 0,0Z", J.V2); c.restore(); }
    circ(c, 0, 0, 172, J.LE, 210); circ(c, -3, -4, 162, J.LA, 200); circ(c, 0, 0, 142, J.V1, 180); c.save(); c.beginPath(); c.ellipse(0, 0, 142, 180, 0, 0, 7); c.clip(); c.fillStyle = J.PE; c.fillRect(-200, -200, 400, 400); em(c, -14, 34, 0.76, 0, () => e.mulher(c, true)); c.restore(); circ(c, 0, -206, 16, J.LC); c.restore();
  };
  const livroChao = (c: Ctx, t: number) => { // o livro visto de cima, origem no meio (1010 x 830)
    poli(c, [[-505, -408], [505, -408], [505, 420], [-505, 420]], J.V2); c.save(); c.globalAlpha = 0.6; c.fillStyle = G.escuro; c.fillRect(-505, -408, 1010, 828); c.restore();
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) poli(c, [[x * 505, y * 414], [x * 415, y * 414], [x * 505, y * 324]], y < 0 ? J.LC : J.LA);
    for (let i = 3; i >= 0; i--) for (const d of [-1, 1]) poli(c, [[0, -378 + i], [d * (474 + i * 5), -384], [d * (474 + i * 5), 384 + i * 4], [0, 378 + i * 4]], i % 2 ? J.PS : J.PE);
    for (const d of [-1, 1]) { const p = new Path2D(`M0,-372 C${d * 60},-398 ${d * 300},-396 ${d * 474},-384 L${d * 474},384 C${d * 300},372 ${d * 60},368 0,388Z`); tinta(c, p, d < 0 ? J.PG : "#EAD7AF", [`M0,-420 L${d * 40},-420 C${d * 26},-100 ${d * 26},100 ${d * 40},420 L0,420Z`, J.PE]);
      const r = sorteio(d + 9); for (let i = 0; i < 21; i++) { const y = -318 + i * 31, x0 = d < 0 ? -420 : 62, w = 358 * (i % 7 === 6 ? 0.45 + 0.3 * r() : 1); traco(c, [[x0 + (i % 7 === 0 ? 34 : 0), y], [x0 + w, y]], J.PS, 5, "butt"); } }
    void t;
  };
  /** contorno do pano visto de cima; abre = 1 cobre a tela inteira (vira mar) */
  const panoP = (t: number, abre: number): P[] => Array.from({ length: 144 }, (_, i) => {
    const a = (i / 144) * 2 * Math.PI, cx = Math.cos(a), sy = Math.sin(a), q = 1 / Math.max(Math.abs(cx) / 240, Math.abs(sy) / 282), r = q * (0.95 + 0.05 * Math.cos(a * 4)) + 9 * Math.sin(a * 17) + 6 * Math.sin(a * 11 + 1);
    const canto = Math.exp(-(((a - 0.86) / 0.34) ** 2)), l = Math.sin(Math.PI * clamp((t - T.mexe) / 0.62)) ** 0.8 * canto;
    const R = 1 / Math.max(Math.abs(cx) / 640, Math.abs(sy) / 1060), m = lerp(r * (1 - 0.5 * l), R, abre) + 20 * Math.sin(a * 9 + t * 16) * Math.sin(Math.PI * abre);
    return [cx * m, sy * m - 40 * l] as P;
  });
  const pano = (c: Ctx, t: number, abre: number) => {
    const v = panoP(t, abre), d = deP(v);
    if (abre < 0.3) { c.save(); c.globalAlpha = 0.5 * (1 - abre / 0.3); c.translate(14, 20); c.fillStyle = J.PS; c.fill(d); c.restore(); }
    c.fillStyle = mistura(J.V3, J.V2, abre); c.fill(d);
    c.save(); c.clip(d);
    for (let i = 0; i < 17; i++) { const a = (i / 17) * 2 * Math.PI + 0.2, g = 1 + 5 * abre, l0 = 96 * g, l1 = 420 * g, w = 0.075 + 0.02 * Math.sin(i * 3); poli(c, [[Math.cos(a) * l0, Math.sin(a) * l0 * 1.2], [Math.cos(a - w) * l1, Math.sin(a - w) * l1], [Math.cos(a + w) * l1, Math.sin(a + w) * l1]], mistura(J.V2, J.V1, abre * 0.4)); poli(c, [[Math.cos(a - 0.12) * l0 * 1.1, Math.sin(a - 0.12) * l0 * 1.3], [Math.cos(a - 0.17) * l1, Math.sin(a - 0.17) * l1], [Math.cos(a - 0.12) * l1, Math.sin(a - 0.12) * l1]], mistura(J.V4, J.V3, abre)); }
    if (abre < 0.5) { c.globalAlpha = 1 - abre * 2; traco(c, [[-146, -194], [146, -194], [146, 194], [-146, 194], [-146, -194]], J.V4, 5); traco(c, [[-138, 202], [154, 202], [154, -186]], J.V2, 7); c.globalAlpha = 1; }
    c.fillStyle = G.vinho; c.globalAlpha = 0.5; c.fill(d); c.restore();
    if (abre < 0.35) { const f = [...v, v[0], v[1]]; c.save(); c.globalAlpha = 1 - abre / 0.35; for (let i = 0; i < v.length; i++) traco(c, [f[i], [f[i][0] * 1.075, f[i][1] * 1.07]], i % 2 ? J.LA : J.LC, 7); c.restore(); traco(c, f, J.LE, 9); }
  };
  const tribunal = (c: Ctx, t: number) => {
    const kd = pr(t, T.desce, T.pagina, VAIVEM), sen = lerp(0.182, 1, kd), y0 = lerp(1500, -520, kd), Y = (Z: number) => y0 + Z * sen, alt = Math.sqrt(Math.max(0, 1 - sen * sen)) / Math.sqrt(1 - 0.182 ** 2);
    const kv = pr(t, T.vai, T.vai + 0.42, VAIVEM) - pr(t, T.volta, T.volta + 0.36, VAIVEM), longe = 0.8 + 0.2 * pr(t, T.senta - 0.05, T.sentado + 0.15, VAIVEM), aperta = 0.08 * pr(t, T.volta, T.volta + 0.5, SAI) + 0.006 * (t - 4.4);
    c.save(); c.translate(540, 1500); c.scale(longe, longe); c.translate(-540, -1500); c.translate(540, 1100); c.scale(1 + aperta * (1 - kd), 1 + aperta * (1 - kd)); c.translate(-540, -1100);
    fundoTribunal(c, (y0 - 1500));
    if (kd > 0) { c.fillStyle = "#3D0F1A"; c.fillRect(-1200, Math.max(-20, y0 - 42), 3600, H + 200); }
    const lx = lerp(540, 250, kv), lz = lerp(0, 1500, kd), lr = lerp(lerp(400, 250, kv), 640, kd);
    const alto = (x0: number, x1: number): P => [x0 + ((x0 - x1) * 420) / (Y(lz) + 80), -500]; poli(c, [alto(lerp(450, 420, kd), lx - lr), alto(lerp(630, 660, kd), lx + lr), [lx + lr, Y(lz)], [lx - lr, Y(lz)]], J.V2); poli(c, [alto(500, lx - lr * 0.55), alto(588, lx + lr * 0.6), [lx + lr * 0.6, Y(lz)], [lx - lr * 0.55, Y(lz)]], "#7B2030");
    circ(c, lx, Y(lz), lr, J.V2, lr * sen); circ(c, lx, Y(lz), lr * 0.94, mistura(J.PG, "#7B2030", kd * 3), lr * sen * 0.94);
    if (y0 > -400) naSombra(c, 0.62 * Math.max(0, kv), (q) => {
      q.save(); q.translate(540, y0); q.scale(1.15, 1.15 * alt); s.cadeira.sombra(q, kv > 0.5 ? J.PT : J.PS); s.cadeira.fundo(q); s.cadeira.frente(q);
      const st = pr(t, T.senta, T.sentado, VAIVEM), que = pr(t, T.volta + 0.1, T.volta + 0.4, SAI);
      q.translate(0, 20 * (1 - st)); s.corpo(q, st, ROUPA, (h) => { h.save(); h.rotate(0.05 * kv * -1); e.bentinho(h, { ox: -kv, sobe: que * (1 - pr(t, 9.3, 9.6)), olho: pisca(t, [5.4, 6.84, 9.3]) }); h.restore(); }); q.restore();
    });
    medalhao(c, t);
    if (kd > 0) { const perto = 1 + 0.016 * Math.max(0, t - T.desce - 0.3); c.save(); c.translate(540, Y(1500 + 1000 * (1 - kd))); c.scale(perto, sen * perto); livroChao(c, t); em(c, 0, 0, 0.6, 0, () => e.moldura(c, (q) => { q.fillStyle = J.PE; q.fillRect(-300, -400, 600, 800); })); const ab = pr(t, T.vira, T.mar, ENTRA); pano(c, t, ab); c.restore(); }
    s.juri(c, 1612 + 700 * (1 - pr(t, T.juri, T.juri + 0.5, ASSENTA)) + 700 * pr(t, T.desce - 0.12, T.desce + 0.4, ENTRA), t, -Math.max(0, kv) * 1.4, J.V4);
    c.restore();
  };

  // ---------- 3. o mar ----------
  const horizonte = (t: number) => lerp(-90, 1040, pr(t, T.mar, T.horizonte, VAIVEM));
  const cx3 = (t: number) => 26 * (t - 13) * (t < T.segue ? 1 : 0) + (t >= T.segue ? 71 : 0) + (1500 - 71) * pr(t, T.segue, T.sozinho, VAIVEM) + 240 * clamp((t - T.sozinho) / 2) - (1740 - 0) * pr(t, T.regresso, T.cais, VAIVEM) + 30 * clamp((t - T.cais) / 1.7) + 3570 * pr(t, T.casa, T.emCasa, VAIVEM);
  const onda = (c: Ctx, y: number, cor: string, crista: string, vel: number, amp: number, t: number, cx: number) => { const v: P[] = []; for (let x = -20; x <= 1100; x += 20) v.push([x, y + amp * Math.sin((x + cx) * 0.017 + t * vel) + amp * 0.5 * Math.sin((x + cx) * 0.041 - t * 3)]); poli(c, [...v, [1100, H + 20], [-20, H + 20]], cor); traco(c, v, crista, 4); return v; };
  const mar = (c: Ctx, t: number) => {
    const y = horizonte(t), dy = y - 1040, cx = cx3(t);
    pinta(c, J.PG); c.save(); c.globalAlpha = 0.5; c.fillStyle = G.papel; c.fillRect(0, 0, W, H); c.restore();
    circ(c, 700 - cx * 0.05, 800 + dy, 158, J.LC); circ(c, 700 - cx * 0.05, 800 + dy, 122, J.LA);
    for (const [x, q, l] of [[300, 620, 1], [860, 560, 0.8], [1500, 640, 1.1], [2050, 590, 0.9]]) { const px = ((x - cx * 0.3 - t * 14 + 4400) % 2200) - 200; for (const [a, b, w] of [[0, 0, 130], [40, -20, 90], [-50, 14, 100]]) { c.fillStyle = J.PB; c.beginPath(); c.roundRect(px + a - (w * l) / 2, q + dy + b, w * l, 22, 11); c.fill(); } }
    c.save(); c.translate(-60 - cx * 0.75, y + 6); c.scale(1.1, 0.96); e.alpes(c); c.restore();
    onda(c, y, J.V2, J.V3, 1.4, 5, t, cx * 0.8);
    // o navio que passa ao longe, sem parar
    if (t > 19.2 && t < 22) { const x = lerp(1260, -40, clamp((t - 19.25) / 2.15)) - (cx > 30 ? cx - 30 : 0); em(c, x, y + 44, -0.52, 0.012 * Math.sin(t * 3), () => e.navio(c, t, (q) => em(q, -252, -78, 0.4, 0, () => e.costasInteiro(q, false))), 0.52); e.fumaca(c, x + 2, y + 44 - 136, t, 0.6, 1); }
    for (let i = 0; i < 26; i++) { const x = ((i * 337 - cx * 0.95 - t * 30) % 1300 + 1300) % 1300 - 100, q = y + 50 + ((i * 97) % 330); traco(c, [[x - 30, q], [x + 30, q]], i % 3 ? J.V3 : J.V1, 5); }
    // o navio dele
    const sx = (t < T.segue ? 742 + (t - 13) * 30 : lerp(824, 560, pr(t, T.segue, T.sozinho, VAIVEM))) + 24 * clamp((t - 17) / 2), X = sx + (t > T.regresso ? 1740 * pr(t, T.regresso, T.cais, VAIVEM) : 0);
    if (t < T.cais) { const g = 0.018 * Math.sin(t * 2.6), yy = 1296 + dy + 5 * Math.sin(t * 2.6); e.fumaca(c, X - 6, yy - 262, t, 1.1); em(c, X, yy, 1.04, g, () => e.navio(c, t, (q) => em(q, -246, -76, 0.46, 0, () => e.costasInteiro(q)))); }
    onda(c, 1330 + dy, J.V1, J.V4, 2.6, 9, t, cx);
    for (let i = 0; i < 10; i++) { const x = ((i * 211 - cx * 1.05 - t * 50) % 1300 + 1300) % 1300 - 100; traco(c, [[x - 40, 1420 + dy + ((i * 83) % 400)], [x + 40, 1420 + dy + ((i * 83) % 400)]], J.V2, 6); }
    // cartas que voam atrás dele
    if (t > T.cartas && t < T.cais) for (let i = 0; i < 11; i++) { const u = (t - T.cartas + 0.12 - i * 0.13) / 1.55; if (u < 0 || u > 1) continue; const x = -160 + 1420 * u + (t > T.regresso ? 1740 * pr(t, T.regresso, T.cais, VAIVEM) : 0), q = 930 - 150 * Math.sin(Math.PI * u) + ((i * 137) % 260) - 60; em(c, x, q, 0.62 + 0.16 * (i % 3), -0.25 * Math.cos(Math.PI * u), () => e.carta(c, Math.sin(t * 13 + i * 1.7))); }
    // cais, mãe e filho
    const px = -cx * 1.05;
    if (px > -900) { const ac = 0.75 * pr(t, 13.9, 14.3, VAIVEM) * (1 - pr(t, 16.6, 17)) * (t < 17 ? 1 : 0) + (t > 19 ? pr(t, 19.62, 19.9, VAIVEM) * (1 - pr(t, 20.62, 21.0, VAIVEM)) : 0);
      tinta(c, deP([[-400 + px, 1560 + dy], [470 + px, 1560 + dy], [446 + px, 2000 + dy], [-400 + px, 3600 + dy]]), J.MC, [deP([[-400 + px, 1612 + dy], [480 + px, 1612 + dy], [480 + px, 3610 + dy], [-400 + px, 3610 + dy]]), J.MD, G.escuro]); for (let i = 0; i < 8; i++) traco(c, [[-330 + i * 110 + px, 1562 + dy], [-336 + i * 110 + px, 1612 + dy]], J.MD, 5); for (const x of [380, 60, -260]) { c.fillStyle = J.MA; c.fillRect(x + px, 1500 + dy, 44, 2100); circ(c, x + 22 + px, 1500 + dy, 22, J.MC, 8); }
      em(c, 196 + px, 1580 + dy, 1.06, 0, () => e.maeFilho(c, ac, t)); }
    // ---- em casa ----
    const hx = 3600 - cx;
    if (hx < 1500) {
      c.fillStyle = J.PE; c.fillRect(hx - 250, -20, 2200, 1400); c.save(); c.globalAlpha = 0.6; c.fillStyle = G.papel; c.fillRect(hx - 250, -20, 2200, 1400); c.restore();
      for (let i = 0; i < 14; i++) { c.fillStyle = J.PG; c.fillRect(hx - 206 + i * 132, -20, 66, 1180); }
      c.fillStyle = J.MC; c.fillRect(hx - 250, 1130, 2200, 200); c.fillStyle = J.LA; c.fillRect(hx - 250, 1122, 2200, 12); for (let i = 0; i < 9; i++) { c.fillStyle = J.MA; c.fillRect(hx - 190 + i * 200, 1164, 160, 110); }
      c.fillStyle = J.V1; c.fillRect(hx - 290, 1310, 2300, 800); c.fillStyle = J.MD; c.fillRect(hx - 290, -20, 54, 1340); c.fillStyle = J.MA; c.fillRect(hx - 290, -20, 18, 1340);
      circ(c, hx + 520, 1530, 560, J.V2, 104); circ(c, hx + 520, 1530, 520, J.V3, 90); circ(c, hx + 520, 1530, 500, J.V2, 82);
      em(c, hx + 292, 1500, 1.04, 0, () => { s.cadeira.sombra(c, J.V1); s.cadeira.inteira(c); });
      const r = sorteio(31), pil: [number, number, number, number][] = Array.from({ length: 19 }, (_, i) => { const fila = i < 5 ? 0 : i < 10 ? 1 : i < 14 ? 2 : i < 17 ? 3 : 4, n = [5, 5, 4, 3, 2][fila], j = i - [0, 5, 10, 14, 17][fila]; return [(j - (n - 1) / 2) * 58 + (r() - 0.5) * 18, 1234 - fila * 34, (r() - 0.5) * 0.5, 21.72 + i * 0.1]; });
      pil.forEach(([x, q, g, em0]) => { const u = clamp((t - em0 + 0.5) / 0.5); if (u <= 0) return; const px0 = -500, m = u < 1 ? 1 : 0; em(c, hx + lerp(px0, 292 + x, u), lerp(700, q, u ** 1.7) - 130 * Math.sin(Math.PI * u), 0.74, lerp(-0.6, g, u), () => e.carta(c, m ? Math.sin(t * 15 + x) * (1 - u) : null)); });
      // ele, com o postal na mão
      const kp = pr(t, 21.75, 22.2, ASSENTA), bal = 0.03 * Math.sin(t * 3.4);
      em(c, hx + 772, 1580, 1.02, 0, () => { circ(c, 30, 4, 170, J.V1, 24); s.corpo(c, 0, ROUPA, (q) => { q.save(); q.rotate(-0.04 + bal); e.bentinho(q, { ox: -0.4, sobe: 0.7, olho: pisca(t, [22.7]) }); q.restore(); }, { bracos: (q) => { s.manga(q, ROUPA, 1, [152, 158], [142, 300]); const m: P = [lerp(-150, -206, kp), lerp(296, 66, kp)], k2: P = [lerp(-156, -196, kp), lerp(160, 214, kp)]; s.manga(q, ROUPA, -1, k2, m, "nada"); em(q, m[0] - 6, m[1] - 118, 1, -0.06 + bal * 2, () => e.postal(q)); em(q, m[0], m[1] - 6, 1, Math.PI + 0.1, () => { tinta(q, "M-20,0 L20,0 C28,14 28,32 24,46 C20,56 -20,56 -24,46 C-28,32 -28,14 -20,0Z", J.PB, ["M4,0 L40,0 L40,60 L0,60Z", J.PE]); for (const x of [-11, 1, 12]) traco(q, [[x, 24], [x, 50]], J.PE, 3); }); } }); });
      s.juri(c, 1690 + 500 * (1 - pr(t, 21.8, 22.3, SAI)) + 500 * pr(t, T.entra - 0.1, T.entra + 0.3, ENTRA), t, 0.4, J.V4);
    }
  };

  // ---------- 4. o jantar ----------
  const come = (t: number) => { let u = 0; for (const [a, b, d] of [[24.75, 25.2, 25.6], [26.35, 26.85, 27.35], [29.05, 29.5, 30.6]]) u = Math.max(u, pr(t, a, b, VAIVEM) * (1 - pr(t, d, d + 0.4, VAIVEM))); return u; };
  const parede = (c: Ctx, k: number) => { // veludo da cadeira → papel de parede
    c.fillStyle = mistura(J.V3, J.V2, k); c.fillRect(-20, 0, 560, H); c.fillStyle = J.V2; c.fillRect(539, 0, 561, H);
    c.save(); c.globalAlpha = 0.5 * k; for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) em(c, i * 150 + (j % 2) * 75 + 10, 60 + j * 118, 1, 0, () => mancha(c, "M0,-42 C12,-20 32,-18 30,4 C28,20 10,18 0,38 C-10,18 -28,20 -30,4 C-32,-18 -12,-20 0,-42Z", J.V1)); c.restore();
    c.save(); c.globalAlpha = 0.4; c.fillStyle = G.escuro; c.fillRect(0, 0, W, H); c.restore();
  };
  const jantar = (c: Ctx, t: number) => {
    const u = come(t), kc = pr(t, T.cresce, T.amigo, VAIVEM), enc = pr(t, T.encolhe, T.moldura, VAIVEM), sai = 1000 * pr(t, T.encolhe, T.moldura - 0.1, ENTRA), chega = 1 - pr(t, T.mesa - 0.04, T.mesa + 0.5, SAI);
    parede(c, pr(t, T.mesa, T.mesa + 0.5, MACIO));
    if (enc > 0) { c.save(); c.globalAlpha = enc; paredeProva(c); c.restore(); pedestal(c, t); }
    if (enc < 1) circ(c, 150, 1130 + sai, 520 * (1 - chega), "rgba(190,94,80,0.16)");
    // moldura vem de fora e aperta a sombra
    const oS = { x: lerp(lerp(560, 640, kc), 540, enc), y: lerp(lerp(1010, 880, kc), 985, enc) + 8 * chega, k: lerp(lerp(1.16, 1.64, kc), 0.62, enc) }, sombra = (busto = false) => em(c, oS.x, oS.y, oS.k, 0, () => { c.fillStyle = J.V0; const q = e.sombraP(kc); c.fill(deP(q)); if (busto) { const pe = Math.max(...q.map((p) => p[1])), xs = q.filter((p) => p[1] > pe - 6).map((p) => p[0]); c.fillRect(Math.min(...xs), pe - 3, Math.max(...xs) - Math.min(...xs), 420); } e.braco(c, u, lerp(60, 76, kc), J.V0, J.V0, J.V0, undefined, undefined, lerp(-34, -30, kc)); });
    if (chega < 1 && enc <= 0) { c.save(); c.globalAlpha = pr(t, T.mesa + 0.12, T.mesa + 0.5, MACIO); sombra(); c.restore(); }
    if (enc > 0) { const f = lerp(5.4, 0.9, enc); em(c, lerp(640, 540, enc), 978, f, 0, () => { c.save(); e.moldura(c, () => {}); c.beginPath(); c.ellipse(0, 0, 186, 258, 0, 0, 7); c.clip(); c.scale(1 / f, 1 / f); c.translate(-lerp(640, 540, enc), -978); parede(c, 1); c.globalAlpha = enc; c.fillStyle = J.PE; c.fillRect(-400, -400, 1900, 2700); c.globalAlpha = 1; sombra(true); c.restore(); }); }
    // contorno igual nos dois
    const kr = pr(t, T.rosto, T.rosto + 0.42, VAIVEM), fr = 1 - pr(t, T.comer - 0.1, T.comer + 0.25, MACIO);
    const contorno = (q: P[]) => { const n = Math.round(q.length * 0.2), i0 = Math.round(q.length * 0.44); const v = q.slice(i0, i0 + Math.max(2, Math.round(n * kr))); if (kr > 0.02) traco(c, v, J.LC, 7 / 1.6); };
    if (kr > 0 && fr > 0) { c.save(); c.globalAlpha = fr; em(c, oS.x, oS.y, oS.k, 0, () => contorno(e.sombraP(1))); c.restore(); }
    c.save(); c.translate(0, sai + 760 * chega);
    em(c, 312, 1010, 1.16, 0, () => { c.translate(0, 4 * Math.sin(t * 2)); e.menino(c, u, pisca(t, [25.9, 28.8])); if (kr > 0 && fr > 0) { c.save(); c.globalAlpha = fr; c.translate(0, 34); contorno(e.sombraP(0)); c.restore(); } });
    // a voz: as mesmas ondas saindo das duas bocas
    if (t > T.voz && t < T.comer + 0.3) for (const [x, y, k] of [[312 + 108 * 1.16, 1010 + 2 * 1.16, 1], [oS.x + 142 * oS.k, oS.y - 20 * oS.k, 1.5]]) for (let i = 0; i < 3; i++) { const q = clamp((t - T.voz - i * 0.12) / 0.6); if (q <= 0 || q >= 1) continue; c.save(); c.globalAlpha = Math.sin(Math.PI * q); c.beginPath(); c.arc(x, y, (26 + 74 * q) * k, -0.62, 0.62); c.strokeStyle = J.LC; c.lineWidth = 7 * k; c.lineCap = "round"; c.stroke(); c.restore(); }
    // mesa posta
    tinta(c, "M-20,1318 C300,1300 800,1300 1100,1318 L1100,3000 L-20,3000Z", J.PB, ["M-20,1440 C300,1424 800,1424 1100,1440 L1100,3000 L-20,3000Z", J.PG]);
    for (let i = 0; i < 9; i++) { const x = 40 + i * 130; tinta(c, `M${x},1440 C${x + 14},1560 ${x - 20},1760 ${x + 8},2000 L${x + 56},2000 C${x + 26},1780 ${x + 50},1580 ${x + 34},1438Z`, J.PE); }
    traco(c, curva([[-20, 1440], [300, 1425], [800, 1425], [1100, 1440]], 8), J.PE, 5);
    circ(c, 640, 1384, 150, J.PS, 28); circ(c, 636, 1376, 150, J.PB, 28); c.beginPath(); c.ellipse(636, 1376, 140, 25, 0, 0, 7); c.strokeStyle = J.LA; c.lineWidth = 5; c.stroke(); circ(c, 636, 1378, 104, J.LE, 17); circ(c, 632, 1376, 98, J.LA, 14);
    // lampião de latão
    circ(c, 116, 1390, 92, J.PS, 20); dobra2(c, 104, 1384); 
    // taça
    c.save(); c.translate(908, 1392); circ(c, 8, 2, 56, J.PS, 11); circ(c, 0, 0, 50, J.PE, 9); traco(c, [[0, -4], [0, -96]], J.PE, 9); tinta(c, "M-50,-196 C-54,-130 -36,-92 0,-92 C36,-92 54,-130 50,-196Z", "#E9D9B6", ["M-52,-168 L52,-168 C50,-126 34,-92 0,-92 C-34,-92 -50,-126 -52,-168Z", J.V3], ["M-38,-196 L-28,-196 C-30,-150 -24,-120 -12,-106 C-32,-116 -40,-150 -38,-196Z", J.PB]); circ(c, 0, -168, 50, J.V4, 7); c.restore();
    c.restore();
    const kb = pr(t, T.desconfia, T.desconfia + 0.5, ASSENTA) - pr(t, T.encolhe - 0.1, T.encolhe + 0.35, ENTRA);
    if (kb > 0) em(c, 830, 1450 + 900 * (1 - kb), 1.34, 0.03 * Math.sin((t - T.desconfia) * 1.6), () => e.costas(c, false, J.V4));
  };
  const dobra2 = (c: Ctx, x: number, y: number) => { c.save(); c.translate(x, y); dobra(c, "M0,-6 L-66,-6 C-60,-34 -26,-40 -18,-66 C-60,-80 -74,-110 -64,-140 L0,-146Z", J.LA, J.LE, G.latao); mancha(c, "M-50,-128 C-54,-108 -44,-92 -26,-84 C-36,-100 -38,-116 -34,-132Z", J.LC); circ(c, 0, -146, 40, J.LS, 8); circ(c, 0, -236, 74, J.LC, 92); circ(c, -6, -232, 52, J.PB, 68); dobra(c, "M0,-318 L-24,-318 L-20,-392 L0,-392Z", J.PB, J.PE); c.restore(); };

  // ---------- 5. a prova ----------
  const retrato = (c: Ctx) => { c.fillStyle = J.PE; c.fillRect(-300, -400, 600, 800); circ(c, 20, -40, 230, "#E4CB9B", 260); em(c, 2, 34, 1.12, 0, () => e.mulher(c, false)); };
  const panoParede = (c: Ctx, t: number, k: number) => { // pano pendurado sobre a moldura (origem no centro dela)
    const y0 = -352, N = 11, w = 300, pe = 372, cai = clamp((t - T.puxa) / 0.55), lin = (u: number): P[] => Array.from({ length: 13 }, (_, j) => { const v = j / 12, X = (u - 0.5) * 2 * w; return [X * (1 + 0.05 * v - 0.35 * cai * (1 - v)) + 9 * v * Math.sin(u * 21 + t * 2.2 + v * 2) + 16 * cai * Math.sin(v * 6 + t * 20), lerp(y0, pe, v) - 20 * Math.sin(Math.PI * u) * (1 - v) + 18 * Math.sin(u * 17) * v] as P; });
    void k;
    for (let i = 0; i < N; i++) { const a = lin(i / N), b = lin((i + 1) / N), m = lin((i + 0.45) / N); poli(c, [...a, ...[...b].reverse()], i % 2 ? J.V2 : J.V3, 2); poli(c, [...a, ...[...m].reverse()], i % 2 ? J.V3 : J.V4); }
    const pe0 = Array.from({ length: 45 }, (_, i) => lin(i / 44)[12]); for (const [x, y] of pe0) traco(c, [[x, y], [x, y + 34]], (x * 7) % 2 > 0 ? J.LA : J.LC, 8); traco(c, pe0, J.LE, 12); traco(c, pe0.map(([x, y]) => [x, y - 3] as P), J.LC, 4);
    const top = Array.from({ length: 23 }, (_, i) => lin(i / 22)[0]); traco(c, top, J.V4, 7);
  };
  const paredeProva = (c: Ctx) => { pinta(c, J.V1); c.save(); c.globalAlpha *= 0.45; c.fillStyle = G.escuro; c.fillRect(0, 0, W, H); c.restore(); };
  const pedestal = (c: Ctx, t: number) => { // a cadeira segura a prova, sob o cone
    const kl = pr(t, T.encolhe + 0.16, T.moldura + 0.12, SAI), dL = 700 * pr(t, T.capitu, T.lado, ENTRA);
    if (dL < 690) { const kc = kl * (1 - pr(t, T.capitu + 0.1, T.lado - 0.05, VAIVEM)); s.cone(c, 540, -120, 100 * kc, 540, 1560 + dL, 400, kc); em(c, 540, 1556 + dL + 700 * (1 - kl), 1.15, 0, () => { s.cadeira.sombra(c); s.cadeira.inteira(c); }); }
  };
  const prova = (c: Ctx, t: number, so = false) => {
    const kc = pr(t, T.capitu, T.lado, VAIVEM), ab = pr(t, T.la, T.la + 0.55, VAIVEM), fora = pr(t, T.corte, T.corte + 0.5, ENTRA), z = 1 + 0.012 * (t - 32) * (1 - kc) + 0.012 * Math.max(0, t - 40);
    if (!so) paredeProva(c);
    c.save(); c.translate(540, 900); c.scale(z, z); c.translate(-540, -900);
    if (!so) pedestal(c, t);
    // Bentinho no meio, atrás das duas
    if (!so && t > T.la - 0.05) bentinhoNoMeio(c, t, ab);
    const fx = lerp(lerp(540, 286, kc), 170, ab) - 760 * fora, fy = lerp(978, 940, kc), fs = lerp(0.9, 1.06, kc), bate = 0.02 * Math.exp(-5 * Math.max(0, t - T.puxa)) * Math.sin(26 * (t - T.puxa)) * (t > T.puxa ? 1 : 0);
    if (t >= T.moldura) em(c, fx, fy, fs, bate, () => {
      if (kc > 0.3) { c.save(); c.globalAlpha = 0.5; c.fillStyle = J.V0; c.fillRect(-224, -300, 500, 650); c.restore(); }
      e.moldura(c, (q) => { if (t < T.coberta) { q.fillStyle = J.PE; q.fillRect(-300, -400, 600, 800); q.scale(1 / 0.9, 1 / 0.9); q.translate(-540, -978); em(q, 540, 985, 0.62, 0, () => { q.fillStyle = J.V0; const v = e.sombraP(1), pe = Math.max(...v.map((p) => p[1])), xs = v.filter((p) => p[1] > pe - 6).map((p) => p[0]); q.fill(deP(v)); q.fillRect(Math.min(...xs), pe - 3, Math.max(...xs) - Math.min(...xs), 420); }); } else retrato(q); });
      const kp = PESO(clamp((t - T.cobre) / (T.coberta - T.cobre))), y = -1500 * (1 - kp) + 2300 * Math.max(0, t - T.puxa) ** 2 * 1.9; if (y < 1500) { c.save(); c.translate(0, y); panoParede(c, t, kp); c.restore(); }
      // etiqueta do capítulo, presa na moldura
      const ke = pr(t, T.cap, T.cap + 0.4, ASSENTA); if (ke > 0) { c.save(); c.translate(128, 312); c.rotate(0.1 + 0.16 * Math.sin((t - T.cap) * 7) * Math.exp(-2.4 * (t - T.cap))); c.scale(ke * 1.25, ke * 1.25); traco(c, [[0, 0], [0, 40]], J.LC, 4); poli(c, [[-74, 40], [74, 40], [84, 56], [84, 128], [-84, 128], [-84, 56]], J.PB); c.strokeStyle = J.LE; c.lineWidth = 3; c.strokeRect(-74, 60, 148, 58); circ(c, 0, 50, 6, J.V1); c.font = '700 48px "EB Garamond"'; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = J.V2; c.fillText("cap. 83", 0, 105); c.restore(); }
    });
    // Capitu, o mesmo perfil, virada para o retrato
    const cx = lerp(lerp(1560, 826, kc), 930, ab) + 760 * fora, mk = 1.12 * 1.06, my = 940 + 34 * 1.06;
    if (kc > 0) em(c, cx, my, -mk, 0, () => e.mulher(c, true, { olho: pisca(t, [40.5, 43.3]) }), mk);
    // linhas que ligam os pontos iguais
    const fio = 1 - pr(t, T.linhasSaem, T.linhasSaem + 0.3, ENTRA);
    if (t > T.linhas && fio > 0) e.MARCOS.forEach(([x, y], i) => { const k = pr(t, T.linhas + i * 0.26, T.linhas + i * 0.26 + 0.4, VAIVEM); if (k <= 0) return; const a: P = [fx + 2 * fs + x * mk, my + y * mk], b: P = [cx - x * mk, my + y * mk], n = 13; for (let j = 0; j <= n * k; j++) { const p = lp(a, b, j / n); circ(c, p[0], p[1], 4.5 * fio, p[0] < fx + 180 * fs ? J.V3 : J.LC); } circ(c, a[0], a[1], 10 * fio, J.LC); circ(c, a[0], a[1], 5 * fio, J.V2); if (k > 0.96) { circ(c, b[0], b[1], 10 * fio, J.LC); circ(c, b[0], b[1], 5 * fio, J.V2); } });
    // a mão do pai da amiga
    const km = pr(t, T.mao, T.mao + 0.45, ASSENTA) - pr(t, T.maoSai, T.maoSai + 0.4, ENTRA);
    if (km > 0) em(c, 792 + 640 * (1 - km), 1130 - 6 * Math.sin((t - T.mao) * 5) * Math.exp(-(t - T.mao)), 1.08, 0.12, () => e.aponta(c));
    c.restore();
  };
  const bentinhoNoMeio = (c: Ctx, t: number, ab: number) => {
    const ox = -pr(t, T.ouviu, T.ouviu + 0.16, VAIVEM) + 2 * pr(t, T.ouviu + 0.42, T.ouviu + 0.6, VAIVEM) - pr(t, T.ouviu + 0.95, T.ouviu + 1.1, VAIVEM), k = pr(t, T.corte, T.quatro, VAIVEM), esc = lerp(1.62, 0.8, k);
    c.save(); c.translate(lerp(548, 540, k), lerp(lerp(3200, 2440, ab), 1640, k)); c.scale(esc, esc);
    if (k > 0.02) { c.save(); c.globalAlpha = clamp(k * 3); s.cadeira.fundo(c); s.cadeira.frente(c); c.restore(); }
    s.corpo(c, k, ROUPA, (q) => e.bentinho(q, { ox, sobe: pr(t, T.ouviu + 0.6, T.ouviu + 0.8), olho: pisca(t, [44.95, 47.3]) })); c.restore();
  };

  // ---------- 6. todos têm o rosto dele ----------
  const TOGA = { ...ROUPA, casaco: "#2A1013", casacoS: J.PT, lapela: "#43191F", colete: "#2A1013", coleteS: J.PT, gravata: J.PB };
  const jabo = (c: Ctx) => { for (const x of [-1, 1]) { c.save(); c.scale(x, 1); mancha(c, "M0,-10 L-42,-40 L-50,-10 L-20,14Z", x > 0 ? J.PB : J.PE); mancha(c, "M0,0 L-30,6 C-44,60 -40,110 -52,150 C-36,166 -16,158 0,168Z", x > 0 ? J.PB : J.PE); traco(c, [[-14, 14], [-24, 150]], x > 0 ? J.PE : J.PS, 3); c.restore(); } };
  const vermelha = { ...TOGA, casaco: J.V3, casacoS: J.V2, lapela: J.V4, colete: J.V3, coleteS: J.V2 };
  const corte = (c: Ctx, t: number, k: number) => {
    // juiz atrás da bancada
    const yj = -1100 * (1 - pr(t, T.corte + 0.12, T.quatro, SAI)), xl = 560 * (1 - pr(t, T.corte + 0.2, T.quatro + 0.08, SAI));
    void k;
    c.save(); c.translate(0, 44 - yj);
    poli(c, [[356, 470], [724, 470], [748, 960], [332, 960]], J.V1); poli(c, [[540, 470], [724, 470], [748, 960], [540, 960]], "#380B16"); traco(c, [[356, 470], [724, 470]], J.LA, 8);
    em(c, 540, 1262, 0.86, 0, () => s.corpo(c, 1, vermelha, (q) => e.bentinho(q, { olho: pisca(t, [47.35]), sobe: 0.4 }), { gola: jabo, bracos: (q) => { s.manga(q, vermelha, -1, [-180, 200], [-96, 236]); s.manga(q, vermelha, 1, [180, 200], [96, 236]); } }));
    tinta(c, "M250,962 L830,962 L830,1000 L800,1006 L800,1440 L280,1440 L280,1006 L250,1000Z", J.MC, ["M540,940 L900,940 L900,1460 L540,1460Z", J.MA, G.escuro]); c.fillStyle = J.LA; c.fillRect(250, 992, 580, 7); for (const x of [308, 470, 632]) { c.fillStyle = x < 500 ? J.MA : J.MD; c.fillRect(x, 1034, 142, 360); }
    em(c, 540, 1190, 0.18, 0, () => s.balanca(c, 0, 0)); c.restore();
    // promotor e defensor
    em(c, 156 - xl, 1520, 0.84, 0, () => s.corpo(c, 0, TOGA, (q) => e.bentinho(q, { ox: 0.8, sobe: 0.8, olho: pisca(t, [47.4]) }), { gola: jabo, bracos: (q) => { s.manga(q, TOGA, -1, [-160, 160], [-146, 300]); s.manga(q, TOGA, 1, [186, 110], [262, 34], "pousada", 1.1); } }));
    em(c, 924 + xl, 1520, 0.84, 0, () => s.corpo(c, 0, TOGA, (q) => e.bentinho(q, { ox: -0.8, olho: pisca(t, [47.45]) }), { gola: jabo, bracos: (q) => { s.manga(q, TOGA, 1, [160, 160], [146, 300]); s.manga(q, TOGA, -1, [-180, 190], [-52, 150]); } }));
  };
  const quatro = (c: Ctx, t: number) => {
    const ks = pr(t, T.corte, T.quatro, SAI); paredeProva(c); c.save(); c.globalAlpha = pr(t, T.corte, T.corte + 0.4, MACIO); fundoTribunal(c); c.restore(); s.cone(c, 540, -60, 90 * ks, 540, 1636, 340, ks); corte(c, t, ks); bentinhoNoMeio(c, t, 1);
  };

  // ---------- 7. quem escreve ----------
  const PAG: P[] = [[546, 1296], [742, 1296], [786, 1446], [546, 1446]];
  const [artCv, art] = tela(W, H);
  const zEsc = (t: number) => ({ z: 4.9 ** (1 - pr(t, T.recuaMais, T.escreve, VAIVEM)) + 13 * pr(t, T.risca, T.papel - 0.05, ENTRA) + 0.012 * Math.max(0, t - 48.6), k: pr(t, T.recuaMais, T.escreve, VAIVEM), r: pr(t, T.risca, T.papel - 0.12, VAIVEM) });
  const escritorio = (c: Ctx, t: number) => {
    const { z, k, r } = zEsc(t), f = lp(lp([664, 1370], [540, 960], k), [446, 1373], r);
    c.save(); cam(c, f[0], f[1], z);
    pinta(c, J.V1, -400, 2600);
    // estante ao fundo
    const q = sorteio(77); for (let n = 0; n < 4; n++) { const y = 700 + n * 210 - 330; c.fillStyle = J.V0; c.fillRect(-100, y - 176, 1300, 176); for (let x = -90; x < 1190;) { const w = 22 + q() * 26, h = 96 + q() * 64, cor = [J.V2, "#4F1520", J.MA, J.MD, J.V1, J.LS][Math.floor(q() * 6)]; c.fillStyle = cor; c.fillRect(x, y - h, w, h); c.fillStyle = "#6B3A2433"; if (w > 30) { c.fillStyle = J.LS; c.fillRect(x, y - h + 18, w, 5); c.fillRect(x, y - 26, w, 5); } x += w + 3; } c.fillStyle = J.MD; c.fillRect(-100, y, 1300, 16); }
    c.save(); c.globalAlpha = 0.55; c.fillStyle = J.V1; c.fillRect(-100, 200, 1300, 1100); c.restore(); circ(c, 176, 1010, 330, "rgba(190,94,80,0.20)"); circ(c, 176, 1010, 210, "rgba(207,155,62,0.18)");
    const ab = pr(t, T.olha, T.olha + 0.2, SAI), pa = pr(t, T.pena - 0.12, T.pena, SAI), wx = 14 * Math.sin(t * 15) * (1 - pa), wy = 5 * Math.sin(t * 31) * (1 - pa), mao: P = [700 + wx + 460 * (1 - pr(t, T.recuaMais + 0.24, T.escreve + 0.02, SAI)), 1372 + wy];
    const loc = (p: P): P => [(p[0] - 540) / 1.42, (p[1] - 1720) / 1.42 + 584];
    em(c, 540, 1720, 1.42, 0, () => s.corpo(c, 1, TOGA, (h) => { h.save(); h.translate(0, 8 * (1 - ab)); e.bentinho(h, { olho: lerp(0.32, 1, ab) * pisca(t, [50.1]), sobe: ab }); h.restore(); }, { gola: jabo, bracos: () => {} }));
    // mesa
    tinta(c, "M-100,1238 L1180,1238 L1260,1500 L-180,1500Z", J.MC, ["M540,1230 L1300,1230 L1300,1510 L600,1510Z", J.MA, G.escuro]); c.fillStyle = J.MD; c.fillRect(-200, 1498, 1500, 900); c.fillStyle = J.LA; c.fillRect(-200, 1498, 1500, 8); for (let i = 0; i < 4; i++) { c.fillStyle = J.MA; c.fillRect(20 + i * 270, 1550, 230, 420); }
    poli(c, [[318, 1284], [762, 1284], [812, 1462], [268, 1462]], J.V2); for (const d of [0, 1]) poli(c, d ? [[540, 1288], [750, 1290], [796, 1454], [540, 1456]] : [[540, 1288], [330, 1290], [284, 1454], [540, 1456]], d ? J.PG : J.PB); poli(c, [[530, 1288], [550, 1288], [552, 1456], [528, 1456]], J.PE);
    if (r < 0.02) for (let i = 0; i < 0; i++) void i;
    // o desenho da página: o tribunal que acabamos de ver
    if (t < T.risca + 0.5) {
      art.setTransform(1, 0, 0, 1, 0, 0); art.globalAlpha = 1; art.save(); quatro(art, Math.min(t, 47.6)); art.restore();
      const m = c.getTransform(), naTela = (p: P): P => [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f], qd = PAG.map(naTela), ch: P[] = [[0, 0], [W, 0], [W, H], [0, H]], kk = pr(t, T.recuaMais, T.recuaMais + 0.72, VAIVEM), v = ch.map((p, i) => lp(p, qd[i], kk)), sy0 = lerp(0, 470, kk), sy1 = lerp(H, 1740, kk), n = 90;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, L = lp(v[0], v[3], a), R = lp(v[1], v[2], a), y2 = lp(v[0], v[3], b)[1]; c.drawImage(artCv, 0, lerp(sy0, sy1, a), W, (sy1 - sy0) / n, L[0], L[1], R[0] - L[0], y2 - L[1] + 0.8); } c.restore();
    }
    // vela, tinteiro e livros
    c.save(); c.translate(150, 1330); circ(c, 8, 6, 86, J.MD, 18); dobra(c, "M0,0 L-74,0 C-70,-20 -30,-18 -18,-40 L0,-40Z", J.LA, J.LE); dobra(c, "M0,-34 L-22,-34 L-22,-226 L0,-230Z", J.PB, J.PE); { const b = 5 * Math.sin(t * 11) + 3 * Math.sin(t * 17); circ(c, 0, -276, 62, "rgba(240,204,124,0.25)", 74); mancha2(c, [[-15, -238], [-20, -270], [b, -322], [17, -270], [13, -238]], J.LC); mancha2(c, [[-7, -240], [-9, -262], [b * 0.4, -290], [8, -262], [6, -240]], J.PB); } c.restore();
    c.save(); c.translate(934, 1322); circ(c, 8, 8, 70, J.MD, 15); dobra(c, "M0,6 L-54,6 C-64,-30 -44,-54 -24,-60 L-24,-78 L0,-78Z", J.V3, J.V2, G.escuro); circ(c, 0, -78, 26, J.LA, 7); circ(c, 0, -78, 18, J.PT, 5); c.restore();
    // braços e pena
    em(c, 540, 1720, 1.42, 0, () => { c.translate(0, -584); s.manga(c, TOGA, -1, [-206, 236], loc([392 - 130 * r, 1392 + 60 * r]), "pousada", 1.12); s.manga(c, TOGA, 1, [206, 236], loc(mao), "nada", 1.12); });
    pena(c, mao[0] - 26, mao[1] + 22, 1.25, 0.55); em(c, mao[0], mao[1] - 6, 1.42, 0.7, () => { tinta(c, "M-20,-10 C10,-16 22,0 20,20 C16,40 -2,50 -20,44 C-34,36 -34,6 -20,-10Z", J.PB, ["M0,-20 L40,-20 L40,60 L-10,60 C10,40 12,10 0,-20Z", J.PE]); for (const x of [-14, -2]) traco(c, [[x - 10, 20], [x + 2, 40]], J.PE, 3); });
    c.restore();
  };
  const mancha2 = (c: Ctx, v: P[], cor: string) => { c.fillStyle = cor; c.fill(deP(curva([...v, v[0]], 8))); };
  /** pena de escrever: a ponta fica em (x, y) */
  const pena = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => { traco(c, [[0, 0], [0, -120]], J.PE, 6); mancha(c, "M0,0 L-4,-22 L4,-22Z", J.PT); tinta(c, "M0,-70 C-34,-110 -46,-190 -22,-270 C-10,-300 6,-312 14,-316 C40,-230 38,-130 0,-70Z", J.PB, ["M4,-330 L60,-330 L60,-60 L0,-60 C10,-140 14,-240 4,-330Z", J.PE]); traco(c, curva([[0, -60], [0, -180], [12, -300]], 8), J.PS, 3); for (const q of [-120, -160, -200, -240]) traco(c, [[-26, q - 16], [-2, q]], J.PE, 3); });

  // ---------- 8. o voto ----------
  const TRACOS: P[][] = [
    curva([[-350, 12], [-300, -22], [-230, -20], [-170, -10], [-110, -8], [0, -34], [110, -8], [170, -10], [230, -20], [300, -22], [350, 12]].map(([x, y]) => [x, y - 760] as P), 10),
    curva([[0, -876], [0, -700], [-24, -420], [-20, -200], [-40, -98], [-128, -46], [-158, 0], [158, 0], [128, -46], [40, -98], [20, -200], [24, -420], [0, -700]], 10),
    ...[-1, 1].map((d) => [[d * 330, -746], [d * 330 - 128, -484], ...curva([[-148, 0], [-120, 60], [0, 92], [120, 60], [148, 0]].map(([x, y]) => [d * 330 + x, y - 484] as P), 8), [d * 330 + 128, -484], [d * 330, -746]] as P[]),
  ];
  const freia = (t: number) => Math.min(t, T.para);
  const balY = (t: number) => ({ y: lerp(1560, 1400, pr(t, T.sobe - 0.1, T.sobe + 0.5, VAIVEM)), k: lerp(0.94, 0.86, pr(t, T.sobe - 0.1, T.sobe + 0.5, VAIVEM)) });
  const prato = (t: number, d: number, ang: number): P => { const { y, k } = balY(t); return [540 + d * 330 * Math.cos(ang) * k, y + (-760 + d * 330 * Math.sin(ang) + 276) * k]; };
  const inclina = (t: number) => { const q = freia(t), fr = 1 - pr(q, 55.0, 55.8, MACIO); return (0.05 * Math.exp(-3 * Math.max(0, q - 51.35)) * Math.sin(9 * (q - 51.35)) * (q > 51.35 ? 1 : 0) - 0.05 * Math.exp(-3 * Math.max(0, q - 52.1)) * Math.sin(9 * (q - 52.1)) * (q > 52.1 ? 1 : 0) + (q > T.votos + 0.4 ? 0.045 * Math.sin((q - T.votos - 0.4) * 7.5) * pr(q, T.votos + 0.4, T.votos + 0.8, MACIO) : 0)) * fr; };
  const voto = (c: Ctx, t: number) => {
    const q = freia(t), a = inclina(t), { y, k } = balY(t), z = (1 + 0.01 * (Math.min(t, T.cortina) - 51)) * lerp(1, 0.75, pr(t, T.cortina - 0.1, T.fim, VAIVEM));
    const R = 1300 * pr(t, T.fundo, T.latao, VAIVEM);
    if (R < 1290) { // papel com o traço de tinta
      pinta(c, J.PG); c.save(); c.globalAlpha = 0.6; c.fillStyle = G.papel; c.fillRect(0, 0, W, H); c.restore();
      let ponta: P = [540, 700]; c.save(); c.translate(540, y); c.scale(k, k);
      TRACOS.forEach((v, i) => { const u = pr(t, T.papel + i * 0.1, T.papel + 0.2 + i * 0.1, MACIO); if (u <= 0) return; const n = Math.max(2, Math.round(v.length * u)); traco(c, v.slice(0, n), J.V0, 9); if (u < 1 || i === TRACOS.length - 1) ponta = v[n - 1]; });
      c.restore(); const sf = pr(t, T.latao - 0.36, T.latao, ENTRA); pena(c, 540 + ponta[0] * k + 700 * sf, y + ponta[1] * k - 900 * sf, 2.6, 0.62);
    }
    c.save(); if (R < 1290) { c.beginPath(); c.arc(540, 1000, R, 0, 7); c.clip(); }
    c.save(); c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000);
    pinta(c, J.V1, -900, 2900); circ(c, 540, 1040, 560, "#51131F"); c.save(); c.globalAlpha = 0.45; c.fillStyle = G.escuro; c.fillRect(-300, -500, 1700, 3000); c.restore(); c.fillStyle = "#5C1825"; c.fillRect(-400, y - 14 * k, 1900, 1400); circ(c, 560, y + 6, 240 * k, "#3D0F1A", 26);
    // votos: papeletas que saem do júri e caem nos dois pratos, uma para cada lado
    const cedula = (x: number, h: number, g: number, e0: number) => em(c, x, h, e0, g, () => { poli(c, [[-38, -26], [38, -26], [38, 26], [-38, 26]], J.PB); poli(c, [[-38, 26], [38, 26], [38, -26]], J.PG); traco(c, [[-22, -8], [22, -8]], J.PS, 4); traco(c, [[-22, 6], [10, 6]], J.PS, 4); });
    const r = sorteio(5), VT = Array.from({ length: 20 }, (_, i) => ({ d: i % 2 ? 1 : -1, t0: T.votos + 0.1 + Math.floor(i / 2) * 0.2 + (i % 2) * 0.03, x: 440 + r() * 200, o: (r() - 0.5) * 150, g: (r() - 0.5) * 1.2, n: Math.floor(i / 4) })); for (let i = 0; i < 5; i++) VT.push({ d: i % 2 ? 1 : -1, t0: 55.3 + i * 0.07, x: 450 + i * 45, o: 0, g: 0.6 - i * 0.3, n: 0 });
    const pousa = (v: (typeof VT)[0]): P => { const p = prato(q, v.d, a); return [p[0] + v.o * k, p[1] - (6 + v.n * 7) * k]; };
    VT.forEach((v) => { if (q - v.t0 >= 0.75) { const p = pousa(v); cedula(p[0], p[1], v.g * 0.5, 0.9); } });
    em(c, 540, y, k, 0, () => s.balanca(c, a, 1));
    VT.forEach((v) => { const u = (q - v.t0) / 0.75; if (u <= 0 || u >= 1) return; const p = pousa(v), topo = p[1] - 250 - 70 * v.g, x = lerp(v.x, p[0], pr(u, 0.38, 1, VAIVEM)), h = u < 0.6 ? lerp(1980, topo, 1 - (1 - u / 0.6) ** 2) : lerp(topo, p[1], ((u - 0.6) / 0.4) ** 2); cedula(x, h, v.g + u * 5 * v.d, 1); });
    s.juri(c, 1660 + 520 * (1 - pr(t, T.votos - 0.12, T.votos + 0.35, SAI)) + 700 * pr(t, T.sobe - 0.38, T.sobe + 0.08, ENTRA), t, 0, J.V4);
    // o martelo: sobe, desce e para no ar, a um palmo do bloco
    const kb = pr(t, T.sobe, T.sobe + 0.4, SAI); if (kb > 0) {
      em(c, 430, 1716 + 500 * (1 - kb), 1.06, 0, () => { circ(c, 14, 34, 180, "#3D0F1A", 26); s.base(c); });
      const sb = pr(q, T.sobe + 0.05, T.sobe + 0.55, VAIVEM), ds = ENTRA(clamp((q - T.sobe - 0.72) / (T.para - T.sobe - 0.72))), g = lerp(lerp(-0.4, 0.64, sb), 0.4, ds), pv: P = [960 + 260 * (1 - sb), 1590 + 480 * (1 - sb)];
      c.save(); c.translate(pv[0], pv[1]); c.rotate(g); c.scale(1.12, 1.12); c.translate(-500, 0); if (sb > 0) s.martelo(c); c.restore();
    }
    c.restore(); c.restore();
    if (t > T.cortina) s.cortina(c, lerp(-0.62, 0, pr(t, T.cortina, T.fim, VAIVEM)), t - DURACAO, pr(t, T.cortina, T.fim, VAIVEM));
  };

  // ---------- a linha do tempo ----------
  const cena = (c: Ctx, t: number) => {
    if (t < T.fechada + 0.05) teatro(c, t);
    else if (t < T.mar) tribunal(c, t);
    else if (t < T.mesa) {
      const k = pr(t, T.entra, T.mesa - 0.05, ENTRA), z = lerp(1, 7.4, k);
      if (k > 0) { c.save(); cam(c, lerp(540, 292, pr(t, T.entra, T.entra + 0.5, VAIVEM)), lerp(960, 1062, pr(t, T.entra, T.entra + 0.5, VAIVEM)), z); mar(c, t); c.restore(); const v = pr(t, T.mesa - 0.22, T.mesa, MACIO); if (v > 0) { c.save(); c.globalAlpha = v; c.fillStyle = J.V3; c.fillRect(0, 0, 540, H); c.fillStyle = J.V2; c.fillRect(539, 0, 541, H); c.globalAlpha = 0.4 * v; c.fillStyle = G.escuro; c.fillRect(0, 0, W, H); c.restore(); } } else mar(c, t);
    } else if (t < T.moldura) jantar(c, t);
    else if (t < T.quatro) { if (t < T.corte) prova(c, t); else { quatro(c, t); prova(c, t, true); } }
    else if (t < T.recuaMais) quatro(c, t);
    else if (t < T.papel) { escritorio(c, t); const v = pr(t, T.papel - 0.06, T.papel, MACIO); if (v > 0) { c.save(); c.globalAlpha = v; pinta(c, J.PG); c.globalAlpha = 0.6 * v; c.fillStyle = G.papel; c.fillRect(0, 0, W, H); c.restore(); } }
    else voto(c, t);
    if (t > T.fecha && t < T.aberta + 0.3) { const f = pr(t, T.fecha, T.fechada, VAIVEM), a = pr(t, T.abre, T.aberta + 0.25, VAIVEM); s.cortina(c, a > 0 ? lerp(1, -0.62, a) : f, t, 1 - pr(t, T.abre + 0.1, T.aberta + 0.1, ENTRA)); } else if (t <= T.fecha) s.cortina(c, 0, t);
  };
  const escuro = (t: number): Escuro => {
    if (t < T.mar) return true;
    if (t < T.horizonte + 0.05) { const y = horizonte(t), p = new Path2D(); p.rect(-10, y, 1100, H); return p; }
    if (t < T.mesa) return false;
    if (t > T.papel - 0.1 && t < T.latao) { const p = new Path2D(); p.arc(540, 1000, 1300 * pr(t, T.fundo, T.latao, VAIVEM), 0, 7); return p; }
    return true;
  };
  const instante = (c: Ctx, t: number) => {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = J.V0; c.fillRect(0, 0, W, H);
    c.save(); cena(c, t); c.restore(); texto(c, t, escuro(t));
  };
  const [subCv, sub] = tela(W, H), soma = new Float32Array(W * H * 4);
  /** Um quadro com desfoque de movimento real: n instantes dentro de meia duração de quadro (obturador de 180 graus). */
  const quadro = (c: Ctx, f: number, n = 8, fps = 30) => {
    if (n <= 1) { instante(sub, f / fps); c.drawImage(subCv, 0, 0); return; }
    soma.fill(0);
    let ultima: ImageData | null = null;
    for (let i = 0; i < n; i++) { instante(sub, clamp((f + ((i + 0.5) / n - 0.5) * 0.5) / fps, 0, DURACAO - 0.001)); ultima = sub.getImageData(0, 0, W, H); const d = ultima.data; for (let j = 0; j < d.length; j++) soma[j] += d[j]; }
    const o = ultima!.data;
    for (let j = 0; j < o.length; j++) o[j] = soma[j] / n + 0.5;
    c.putImageData(ultima!, 0, 0);
  };
  void fita;
  return { quadro };
};
