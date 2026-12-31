import { type Ctx, type P, SAI, clamp, lerp, poli, quartos, sorteio, vira } from "../../anuncios/krakatit/base";
import { K, type Tramas, amostra, curva, deP, em, forma, mancha, mistura, traco } from "../classico/kit";

// Peças do Reels 95 em vetor ("Promessa de Ano-Novo é golpe."). Mercadorias em torno do próprio centro, com o parâmetro q (0 nova, 1 quebrada).
export const criaPromessa = (G: Tramas) => {
  const trama = (c: Ctx, d: string | Path2D, t: CanvasPattern, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = t; c.fill(typeof d === "string" ? new Path2D(d) : d); c.restore(); };
  const elipse = (x: number, y: number, rx: number, ry = rx) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, 7); return p; };
  const bola = (c: Ctx, x: number, y: number, r: number, cor: string, ry = r) => { c.fillStyle = cor; c.fill(elipse(x, y, r, ry)); };
  const caixa = (c: Ctx, x: number, y: number, w: number, h: number, cor: string) => { c.fillStyle = cor; c.fillRect(x, y, w, h); };

  // ---------- mercadoria ----------
  const haltere = (c: Ctx, q = 0) => { const a = 0.55 * q; for (const s of [-1, 1]) em(c, 0, 0, 1, s * a, () => { caixa(c, Math.min(0, s * 50), -9, 50, 18, K.CE); caixa(c, Math.min(0, s * 50), 1, 50, 8, K.CS); for (const [x, h, w, i] of [[46, 58, 26, 0], [72, 42, 20, 1], [92, 14, 12, 2]]) { const X = s > 0 ? x : -x - w; caixa(c, X, -h, w, 2 * h, [K.V1, K.V0, K.CE][i]); caixa(c, X + w * 0.55, -h, w * 0.45, 2 * h, [K.V0, K.PT, K.CS][i]); } }); };
  const livro = (c: Ctx, q = 0) => { caixa(c, -50, -70, 108, 142, K.CS); caixa(c, -54, -72, 104, 138, K.VM); caixa(c, -54, -72, 20, 138, K.VE); caixa(c, 14, -72, 36, 138, K.VE); poli(c, [[2, -40], [24, -6], [2, 28], [-20, -6]], K.OU); c.strokeStyle = K.OU; c.lineWidth = 4; c.strokeRect(-26, -62, 68, 118); if (q > 0) { for (const [a, b] of [[-54, 66], [-30, 72], [0, 66]] as P[]) traco(c, [[50, -72], [lerp(50, a, q), lerp(-72, b * 0.7, q)]], K.CR, 3); for (const f of [0.35, 0.62, 0.9]) traco(c, curva([[50 - 88 * f * q, -72 + 4 * f], [50 - 60 * f * q, -72 + 62 * f * q], [50 - 4 * f, -72 + 112 * f * q]], 6), K.CR, 3); } };
  const despertador = (c: Ctx, q = 0, t = 0) => {
    for (const s of [-1, 1]) { em(c, s * 40, -60, 1, s * (0.55 + 0.5 * q * (s > 0 ? 1 : 0)), () => { bola(c, 0, 0, 28, s < 0 ? K.OC : K.OU, 18); caixa(c, -28, 0, 56, 12, K.OE); }); traco(c, [[s * 34, 54], [s * 48, 76]], K.OE, 12); }
    traco(c, [[0, -66], [0, -86]], K.OE, 9); bola(c, 3, 3, 66, K.VE); bola(c, 0, 0, 66, K.VM); bola(c, 0, 0, 52, K.CE); bola(c, 3, 3, 49, K.CR);
    for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; traco(c, [[Math.cos(a) * 40, Math.sin(a) * 40], [Math.cos(a) * 45, Math.sin(a) * 45]], K.V0, 4); }
    traco(c, [[0, 0], [Math.sin(t * 0.5 + 0.2) * 24, -Math.cos(t * 0.5 + 0.2) * 24]], K.V0, 7); traco(c, [[0, 0], [Math.sin(t * 6) * 34, -Math.cos(t * 6) * 34]], K.VM, 5); bola(c, 0, 0, 6, K.V0);
    if (q > 0) { const v: P[] = Array.from({ length: 60 }, (_, i) => { const u = i / 59; return [10 + 96 * u * q + 15 * Math.sin(u * 44), 10 - 60 * u * q + 13 * Math.cos(u * 44)] as P; }); traco(c, v, K.CS, 6); traco(c, [[-30, -34], [-8, -8], [-20, 12], [2, 40]], K.V0, 4); }
  };
  const porco = (c: Ctx, q = 0) => {
    for (const x of [-44, -20, 26, 48]) caixa(c, x - 10, 30, 20, 36, x < 0 ? K.VC : K.VM);
    traco(c, curva([[74, -6], [92, -18], [86, -34], [98, -40]], 6), K.VM, 7);
    const B = "M0,-58 C52,-58 84,-32 84,4 C84,38 48,54 0,54 C-48,54 -80,38 -80,4 C-80,-32 -52,-58 0,-58Z"; forma(c, B, K.VC, () => { mancha(c, "M30,-70 C80,-30 70,30 10,70 L110,70 L110,-70Z", K.VM); trama(c, B, G.verm, 0.6); });
    poli(c, [[-58, -40], [-62, -76], [-30, -58]], K.VM); bola(c, -80, 6, 20, K.VM, 24); bola(c, -86, 0, 4, K.VE); bola(c, -86, 13, 4, K.VE); bola(c, -50, -12, 7, K.PT); caixa(c, -16, -56, 40, 7, K.VE);
    if (q > 0) { poli(c, [[18, -56], [lerp(18, 0, q), -24], [30, 0], [lerp(20, 2, q), 30], [22, 54], [lerp(22, 54, q), 52], [46, 22], [58, -4], [lerp(26, 50, q), -30]], K.VE); em(c, 40, 74 * q, 1, 0.4, () => { bola(c, 0, 0, 22, K.OE); bola(c, -2, -2, 19, K.OU); }); }
  };
  const tenis = (c: Ctx, q = 0) => {
    const T = "M-88,-44 C-60,-34 -40,-40 -26,-62 L16,-58 C30,-24 70,-14 92,2 C102,14 100,26 96,30 L-88,30 C-96,6 -96,-24 -88,-44Z";
    forma(c, T, K.CR, () => { mancha(c, "M-100,-70 L-54,-70 L-48,40 L-100,40Z", K.VM); mancha(c, "M20,-70 L120,-70 L120,40 L44,40Z", K.CE); mancha(c, "M-34,26 C-20,-6 10,-20 42,-14 L36,2 C10,-4 -4,8 -10,30Z", K.V2); });
    for (let i = 0; i < 3; i++) traco(c, [[-8 + i * 16, -44 + i * 11], [16 + i * 16, -50 + i * 11]], K.VM, 6);
    em(c, -88, 30, 1, 0.28 * q, () => { forma(c, "M-2,0 L186,0 C190,18 180,24 170,24 L8,24 C-4,24 -6,12 -2,0Z", K.OU, () => caixa(c, 90, 0, 120, 30, K.OE)); });
    if (q > 0) for (let i = 0; i < 4; i++) poli(c, [[34 + i * 14, 30], [41 + i * 14, 30 + 12 * q], [48 + i * 14, 30]], K.CR);
  };
  const coracao = (c: Ctx, q = 0) => { const D = "M0,66 C-90,6 -84,-60 -40,-62 C-16,-62 -4,-46 0,-32 C4,-46 16,-62 40,-62 C84,-60 90,6 0,66Z"; for (const s of [-1, 1]) em(c, s * 12 * q, 4 * q, 1, s * 0.16 * q, () => { c.save(); poliClip(c, s < 0 ? [[-120, -90], [0, -90], [-14, -34], [12, -8], [-12, 22], [0, 90], [-120, 90]] : [[120, -90], [0, -90], [-14, -34], [12, -8], [-12, 22], [0, 90], [120, 90]]); forma(c, D, K.VC, () => { mancha(c, "M18,-70 C60,-30 40,20 -8,70 L100,70 L100,-70Z", K.VE); mancha(c, "M-60,-20 C-60,-40 -48,-50 -34,-50 C-46,-38 -48,-26 -46,-10 C-52,-8 -60,-12 -60,-20Z", K.CR); }); c.restore(); }); };
  const poliClip = (c: Ctx, v: P[]) => c.clip(deP(v));
  const talo = (c: Ctx) => { traco(c, curva([[0, -50], [4, -72], [14, -92]], 6), K.MD, 9); mancha(c, "M-46,-54 C-20,-66 20,-66 46,-54 C36,-34 16,-26 14,0 C14,26 34,34 44,52 C20,66 -20,66 -44,52 C-34,34 -14,26 -14,0 C-16,-26 -36,-34 -46,-54Z", K.CR); mancha(c, "M-46,-54 C-20,-66 20,-66 46,-54 C40,-44 -40,-44 -46,-54Z", K.VM); mancha(c, "M44,52 C20,66 -20,66 -44,52 C-36,42 36,42 44,52Z", K.VE); bola(c, -4, 0, 5, K.MD, 8); };
  /** Barbante, etiqueta de preço e o nó. */
  const etiqueta = (c: Ctx, x: number, y: number, g: number) => em(c, x, y, 1, g, () => { traco(c, [[0, 0], [10, 22]], K.CR, 3); poli(c, [[4, 22], [18, 22], [30, 36], [30, 74], [-8, 74], [-8, 36]], K.CR); poli(c, [[11, 22], [18, 22], [30, 36], [30, 74], [11, 74]], K.CE); bola(c, 11, 34, 4, K.VE); traco(c, [[0, 50], [22, 50]], K.CS, 4); traco(c, [[0, 62], [16, 62]], K.CS, 4); });

  // ---------- sobretudo ----------
  const CASACO = "M540,812 C470,806 420,816 372,846 C300,880 262,950 244,1060 C220,1260 196,1560 182,1800 C300,1836 420,1822 540,1828 C660,1822 780,1836 898,1800 C884,1560 860,1260 836,1060 C818,950 780,880 708,846 C660,816 610,806 540,812Z";
  const casacoQ = quartos(amostra(CASACO, 160));
  const DOBRA = (y: number) => lerp(352, 226, clamp((y - 850) / 950));
  /** Aba esquerda: ab 0 fechada (cobre até o meio), 1 escancarada (mostra o forro). O desenho é espelhado para a direita. */
  const aba = (c: Ctx, ab: number, cor: [string, string], bens?: () => void) => {
    const f = lerp(548, 30, ab), y0 = lerp(826, 950, clamp(ab * 1.2)), y1 = 1826 - 20 * Math.sin(Math.PI * ab), dentro = f < 290;
    const v: P[] = [[DOBRA(850), 846], ...curva([[DOBRA(850), 846], [(DOBRA(850) + f) / 2, lerp(822, 878, ab)], [f, y0]], 8), ...curva([[f, y0], [f - lerp(0, 16, ab), 1380], [f, y1]], 8), ...curva([[f, y1], [(f + 226) / 2, y1 + 14], [226, 1804]], 8)];
    const d = deP(v); c.fillStyle = dentro ? K.V3 : cor[0]; c.fill(d); c.save(); c.clip(d);
    if (dentro) { trama(c, d, G.escuro, 0.35); poli(c, [[DOBRA(850) - 46, 800], [420, 800], [300, 1860], [160, 1860]], K.V2); traco(c, curva([[f + 10, y0], [f - 4, 1380], [f + 12, y1]], 8), cor[0], 26); bens?.(); }
    else { trama(c, d, G.ouro, 0.8); traco(c, curva([[f - 26, 840], [f - 34, 1300], [f - 26, 1830]], 8), cor[1], 6); for (const y of [1090, 1250, 1410]) { bola(c, f - 78, y + 3, 19, cor[1]); bola(c, f - 81, y, 15, K.MD); bola(c, f - 85, y - 4, 4, K.CS); } }
    c.restore();
  };
  const espelho = (c: Ctx, f: () => void) => { c.save(); c.translate(1080, 0); c.scale(-1, 1); f(); c.restore(); };
  /** Sobretudo inteiro. bens(c, parte, x, y…): quem pendura a mercadoria decide o que vai em cada lugar. */
  const sobretudo = (c: Ctx, ab: number, centro: () => void, esq: () => void, dir: () => void) => {
    const cor: [string, string] = [K.OU, K.OE], corD: [string, string] = [K.OE, K.MA], d = new Path2D(CASACO);
    c.fillStyle = cor[0]; c.fill(d); c.save(); c.clip(d); caixa(c, 540, 700, 600, 1300, cor[1]);
    if (ab > 0.01) { c.save(); c.clip(deP([[344, 700], [736, 700], [864, 1900], [216, 1900]])); caixa(c, 100, 700, 900, 1300, K.V2); poli(c, [[430, 800], [650, 800], [700, 1900], [380, 1900]], K.V3); c.globalAlpha = 0.35; trama(c, d, G.escuro); c.globalAlpha = 1; centro(); c.restore(); }
    c.restore();
    aba(c, ab, cor, esq); espelho(c, () => aba(c, ab, corD, () => espelho(c, dir)));
    // cinto, quando fechado
    const ci = clamp((0.12 - ab) / 0.12); if (ci > 0) { c.save(); c.clip(d); caixa(c, 540 - 340 * ci, 1330, 680 * ci, 58, K.OE); caixa(c, 540, 1330, 340 * ci, 58, K.MA); c.restore(); c.strokeStyle = K.OC; c.lineWidth = 11; c.strokeRect(500, 1318, 80, 82); }
  };
  const gola = (c: Ctx, k = 1) => { for (const s of [-1, 1]) em(c, 540, 860, k, 0, () => { c.scale(s, 1); forma(c, "M-6,40 C-60,10 -120,-60 -150,-140 C-176,-110 -190,-60 -186,-14 C-130,10 -70,50 -30,96Z", s < 0 ? K.OC : K.OU, () => { mancha(c, "M-150,-140 C-130,-60 -80,0 -6,40 L-10,70 C-80,30 -150,-30 -170,-110Z", s < 0 ? K.OU : K.OE); }); }); };
  const FEDORA = "M-96,-22 C-104,-90 -84,-136 -52,-142 C-30,-146 -14,-128 0,-128 C14,-128 30,-146 52,-142 C84,-136 104,-90 96,-22Z", ABA = "M-168,-34 C-130,-10 130,-10 168,-34 C180,-14 120,22 0,22 C-120,22 -180,-14 -168,-34Z";
  const fedora = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => { forma(c, FEDORA, K.MA, () => { mancha(c, "M8,-160 L130,-160 L130,0 L8,0Z", K.MD); mancha(c, "M-110,-62 L110,-62 L110,-18 L-110,-18Z", K.VM); mancha(c, "M8,-62 L110,-62 L110,-18 L8,-18Z", K.VE); }); forma(c, ABA, K.MA, () => mancha(c, "M10,-60 L190,-60 L190,30 L10,30Z", K.MD)); });

  // ---------- Wilde ----------
  const moeda = (c: Ctx, x: number, y: number, r: number, vir = 1, f = 1, g = 0) => em(c, x, y, r / 150, g, () => {
    const w = Math.max(0.04, Math.abs(vir)), e = 16 * (1 - w); c.save(); c.scale(1, f); c.translate(0, 10 * (1 - f)); if (f < 1) bola(c, 0, 14 * (1 - f) / Math.max(f, 0.2), 150 * w, K.MA, 150); if (e > 0.5) { c.fillStyle = K.OE; c.fill(elipse(e, 0, 150 * w, 150)); } c.scale(w, 1);
    bola(c, 0, 0, 150, K.OE); bola(c, -3, -3, 146, K.OC); bola(c, 0, 0, 126, K.OE); bola(c, 4, 4, 122, K.OU); for (let i = 0; i < 28; i++) { const a = (i / 28) * 2 * Math.PI; bola(c, Math.cos(a) * 136, Math.sin(a) * 136, 4.5, K.OE); }
    c.save(); c.clip(elipse(4, 4, 122)); c.globalAlpha = 0.8; c.fillStyle = G.ouro; c.fillRect(-150, -150, 300, 300); c.restore(); c.restore();
  });
  const MCHAPEU = "M544,512 C526,512 510,494 488,498 C456,504 436,550 444,618 L444,606 C408,602 380,600 372,606 C360,626 420,662 544,662Z";
  const MCABELO = "M544,596 C470,584 398,614 372,688 C350,752 358,800 338,846 C322,890 344,936 394,944 C438,948 458,914 446,868 C428,816 414,772 430,722 C450,676 500,664 544,668Z";
  const mchQ = quartos(amostra(MCHAPEU, 140)), mcaQ = quartos(amostra(MCABELO, 160));
  const MECHAS: P[][] = [[[530, 616], [450, 630], [404, 690], [392, 770], [372, 850], [372, 906]], [[534, 640], [470, 656], [426, 706], [414, 780], [412, 850], [404, 916]]];
  /** Metade do chapéu (0) → metade do cabelo repartido (1). */
  const cabelo = (c: Ctx, dir: boolean, k: number, sobe = 0) => { const f = () => { const d = deP(vira(mchQ.map((q) => q.map(([x, y]) => [x, y + sobe] as P)), mcaQ, k, 40)), n = clamp((k - 0.6) / 0.4); c.fillStyle = mistura(dir ? K.MD : K.MA, dir ? "#43230B" : K.MD, k); c.fill(d); c.save(); c.clip(d); c.save(); c.translate(-26, -8); const o = new Path2D(); o.rect(-2000, -2000, 6000, 6000); o.addPath(d); c.fillStyle = dir ? "#331A08" : "#43230B"; c.fill(o, "evenodd"); c.restore(); if (n > 0) MECHAS.forEach((m, i) => { const v = curva(m, 10); traco(c, v.slice(0, Math.max(2, Math.ceil(v.length * n))), dir ? K.MD : K.MA, 9 - i * 2); }); c.restore(); }; dir ? espelho(c, f) : f(); };
  const rp = sorteio(17), PELE = (() => { const b = [...curva([[512, 872], [420, 846], [338, 888], [312, 980], [344, 1110], [418, 1270], [506, 1420]], 14), ...curva([[506, 1420], [478, 1240], [452, 1110], [462, 1000], [512, 940]], 10)]; return b.map(([x, y]) => [x + (rp() - 0.5) * 26, y + (rp() - 0.5) * 22] as P); })();
  const TUFOS = Array.from({ length: 40 }, () => [330 + rp() * 150, 880 + rp() * 430, rp()] as const);
  const balcaoP = (y: number): P[] => { const e: P[] = [], reta = (a: P, b: P, n: number) => { for (let i = 0; i < n; i++) e.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); }; reta([540, y], [-80, y], 16); reta([-80, y], [-80, 2000], 14); reta([-80, 2000], [1160, 2000], 32); reta([1160, 2000], [1160, y], 14); reta([1160, y], [540, y], 16); return e; };
  /** Retângulo com começo no meio de cima, no mesmo sentido do casaco (para virar um no outro). */
  const retangulo = (x: number, y: number, w: number, h: number): P[] => { const e: P[] = [], v: P[] = [[x, y - h / 2], [x - w / 2, y - h / 2], [x - w / 2, y + h / 2], [x + w / 2, y + h / 2], [x + w / 2, y - h / 2], [x, y - h / 2]]; for (let i = 0; i < 5; i++) for (let j = 0; j < 16; j++) e.push([lerp(v[i][0], v[i + 1][0], j / 16), lerp(v[i][1], v[i + 1][1], j / 16)]); return e; };
  /** O sobretudo do vendedor muda de cor (tinge 0..1), ganha pele e colete (veste 0..1) e depois se achata em balcão (bal 0..1). */
  const wilde = (c: Ctx, tinge: number, veste: number, bal: number, yb: number) => {
    const d = bal > 0 ? deP(vira(casacoQ, quartos(balcaoP(yb)), bal, 40)) : new Path2D(CASACO); c.fillStyle = K.OU; c.fill(d); c.save(); c.clip(d); caixa(c, 540, 600, 700, 1500, K.OE);
    if (tinge > 0) { c.save(); c.clip(elipse(540, 1200, 1000 * tinge)); caixa(c, -100, 600, 1400, 1500, K.V2); caixa(c, lerp(540, 760, bal), 600, 900, 1500, K.V1); c.globalAlpha = 0.5; c.fillStyle = G.verde; c.fillRect(-100, 600, 1400, 1500); c.restore(); }
    const n = veste * (1 - bal * 3);
    if (n > 0.01) { const y = 300 * (1 - n); c.translate(0, y); mancha(c, "M462,930 L618,930 L560,1520 L520,1520Z", K.VE); mancha(c, "M540,930 L618,930 L560,1520 L540,1520Z", "#6E1F18"); for (let i = 0; i < 4; i++) { bola(c, 541, 1150 + i * 80, 12, K.MA); bola(c, 539, 1148 + i * 80, 10, K.OC); } for (const s of [0, 1]) { const f = () => { traco(c, curva([[262, 1180], [244, 1400], [236, 1810]], 8), s ? K.V0 : K.V1, 8); traco(c, [[520, 1510], [516, 1830]], s ? K.V0 : K.V1, 7); mancha(c, "M470,1560 L516,1560 L516,1572 L470,1572Z", K.OU); }; s ? espelho(c, f) : f(); } c.translate(0, -y); }
    c.restore();
    if (n > 0.01) for (const s of [0, 1]) { const f = () => { const m = SAI(n), v = PELE.map(([x, y]) => [lerp(512, x, m), lerp(900, y, m)] as P), q = deP(v); c.fillStyle = s ? K.MD : K.MA; c.fill(q); c.save(); c.clip(q); if (m > 0.8) for (const [x, y, z] of TUFOS) traco(c, [[x, y], [x + (z - 0.5) * 18, y + 26]], s ? "#43230B" : z > 0.5 ? K.OE : K.MD, 6); c.restore(); }; s ? espelho(c, f) : f(); }
  };
  const gravata = (c: Ctx, x: number, y: number, k: number, g = 0) => em(c, x, y, k, g, () => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); forma(c, "M0,10 C-20,70 -56,120 -84,136 C-60,150 -20,150 6,90Z", s < 0 ? K.VC : K.VM); forma(c, "M0,0 C-30,-54 -96,-70 -122,-40 C-136,-10 -120,40 -92,48 C-54,44 -20,26 0,0Z", s < 0 ? K.VC : K.VM, () => mancha(c, "M0,0 C-40,-14 -80,-10 -112,16 L-90,60 L0,30Z", s < 0 ? K.VM : K.VE)); c.restore(); } forma(c, "M-24,-20 C-10,-28 10,-28 24,-20 C30,0 24,22 18,26 C6,32 -6,32 -18,26 C-24,22 -30,0 -24,-20Z", K.VC, () => caixa(c, 4, -40, 60, 80, K.VM)); });
  const cravo = (c: Ctx, x: number, y: number, k: number, g = 0) => em(c, x, y, k, g, () => { traco(c, curva([[0, 20], [6, 56], [-4, 92]], 6), K.V3, 7); for (const [R, n, cor, f] of [[50, 11, K.V3, 0], [37, 9, K.CR, 0.3], [25, 7, K.V3, 0.1], [12, 5, K.V2, 0]] as [number, number, string, number][]) { const v: P[] = []; for (let i = 0; i < n * 4; i++) { const a = (i / (n * 4)) * 2 * Math.PI + f, r = R * [0.8, 1.04, 0.92, 1.04][i % 4]; v.push([Math.cos(a) * r, Math.sin(a) * r]); } poli(c, v, cor); } });

  // ---------- lista, cheque, moldura ----------
  const ONDA = (x0: number, x1: number, y: number, a: number, n: number, f = 0): P[] => Array.from({ length: n * 6 + 1 }, (_, i) => { const u = i / (n * 6); return [lerp(x0, x1, u), y + a * Math.sin(u * n * 2 * Math.PI + f)] as P; });
  type Folha = { x: number; y: number; w: number; h: number; g: number };
  /** Folha que é lista (k 0) e vira cheque (k 1). ticks: riscos feitos na lista; assina: 0..1; carimbo: 0..1 (o X batido). */
  const folha = (c: Ctx, o: Folha, k: number, ticks: number, assina: number, carimbo: number, itens: ((c: Ctx) => void)[]) => em(c, o.x, o.y, 1, o.g, () => {
    const { w, h } = o; poli(c, [[-w / 2 + 12, -h / 2 + 16], [w / 2 + 12, -h / 2 + 16], [w / 2 + 12, h / 2 + 16], [-w / 2 + 12, h / 2 + 16]], "rgba(10,23,21,.28)"); caixa(c, -w / 2, -h / 2, w, h, K.CR);
    c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); c.globalAlpha = 0.6; c.fillStyle = G.leve; c.fillRect(-w / 2, -h / 2, w, h); c.globalAlpha = 1; caixa(c, w / 2 - 26, -h / 2, 26, h, K.CE); caixa(c, -w / 2, h / 2 - 16, w, 16, K.CE);
    const l = clamp(1 - k * 2.2), q = clamp((k - 0.45) / 0.55);
    if (l > 0) for (let i = 0; i < 3; i++) em(c, 0, (i - 1) * h * 0.29, l, 0, () => { c.strokeStyle = K.V1; c.lineWidth = 10; c.strokeRect(-w * 0.39, -36, 72, 72); const r = clamp(ticks - i); if (r > 0) { const v: P[] = [...curva([[-w * 0.39 + 10, 0], [-w * 0.39 + 32, 26]], 4), ...curva([[-w * 0.39 + 32, 26], [-w * 0.39 + 88, -56]], 8)]; traco(c, v.slice(0, Math.max(2, Math.ceil(v.length * r))), K.VM, 16); } em(c, -w * 0.06, 0, 0.72, 0, () => itens[i](c)); traco(c, ONDA(w * 0.13, w * 0.4, -14, 7, 4), K.V0, 8); traco(c, ONDA(w * 0.13, w * 0.31, 22, 6, 3), K.CS, 7); });
    if (q > 0) { for (const s of [-1, 1]) for (let j = 0; j < 2; j++) traco(c, ONDA(-w / 2, -w / 2 + w * q, s * (h / 2 - 26), 11, 16, j * Math.PI), j ? K.V3 : K.V2, 5); for (let i = 0; i < 9; i++) { const X = -w / 2 + 34, Y = lerp(-h / 2 + 70, h / 2 - 70, i / 8); poli(c, [[X, Y - 12 * q], [X + 10 * q, Y], [X, Y + 12 * q], [X - 10 * q, Y]], K.OU); }
      em(c, -w * 0.36, -h * 0.17, q, 0, () => { bola(c, 0, 0, 46, K.OE); bola(c, -2, -2, 42, K.OU); poli(c, [[0, -24], [16, 0], [0, 24], [-16, 0]], K.CR); });
      traco(c, ONDA(-w * 0.24, -w * 0.24 + w * 0.36 * q, -h * 0.22, 7, 9), K.V0, 8); traco(c, ONDA(-w * 0.24, -w * 0.24 + w * 0.24 * q, -h * 0.09, 6, 6), K.CS, 7); c.strokeStyle = K.V2; c.lineWidth = 7 * q; c.strokeRect(w * 0.22, -h * 0.29, w * 0.23, h * 0.2); traco(c, ONDA(w * 0.26, w * 0.26 + w * 0.15 * q, -h * 0.19, 7, 3), K.V0, 8);
      traco(c, [[w * 0.02, h * 0.26], [w * 0.02 + w * 0.4 * q, h * 0.26]], K.CS, 5); traco(c, ONDA(-w * 0.42, -w * 0.42 + w * 0.3 * q, h * 0.22, 6, 7), K.CS, 7); }
    if (assina > 0) { const v = ASSINA.map(([x, y]) => [w * 0.04 + x * w * 0.38, h * 0.2 + y * h * 0.2] as P); traco(c, v.slice(0, Math.max(2, Math.ceil(v.length * assina))), K.V0, 9); }
    if (carimbo > 0) em(c, 0, 0, lerp(2.4, 1, SAI(carimbo)), -0.2, () => { c.globalAlpha = clamp(carimbo * 3) * 0.94; c.strokeStyle = K.VM; c.lineWidth = 20; c.stroke(elipse(0, 0, 148)); c.lineWidth = 7; c.stroke(elipse(0, 0, 122)); for (const s of [-1, 1]) traco(c, [[-s * 66, -66], [s * 66, 66]], K.VM, 34, "butt"); });
    c.restore();
  });
  const ASSINA: P[] = curva([[0, 0.1], [0.06, -0.8], [0.13, 0.2], [0.17, -0.25], [0.22, 0.12], [0.28, -0.2], [0.34, 0.14], [0.4, -0.7], [0.45, 0.1], [0.52, -0.22], [0.6, 0.12], [0.68, -0.2], [0.76, 0.1], [0.88, -0.1], [1, -0.45]], 8);
  const pontaDaAssinatura = (o: Folha, a: number): P => { const [x, y] = ASSINA[Math.min(ASSINA.length - 1, Math.floor(ASSINA.length * a))], X = o.w * 0.04 + x * o.w * 0.38, Y = o.h * 0.2 + y * o.h * 0.2; return [o.x + X * Math.cos(o.g) - Y * Math.sin(o.g), o.y + X * Math.sin(o.g) + Y * Math.cos(o.g)]; };
  /** Caneta-tinteiro, ponta na origem. */
  const caneta = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => { forma(c, "M0,0 L-17,-54 C-10,-62 10,-62 17,-54Z", K.OU, () => caixa(c, 0, -80, 40, 90, K.OE)); traco(c, [[0, -6], [0, -40]], K.MD, 3); forma(c, "M-20,-54 L-28,-120 L-30,-330 C-24,-352 24,-352 30,-330 L28,-120 L20,-54Z", K.V0, () => { caixa(c, 4, -400, 60, 400, K.PT); caixa(c, -20, -330, 7, 200, K.V2); caixa(c, -40, -172, 80, 18, K.OU); }); });
  /** Banco com colunas; pé na origem. porta 0 fechada, 1 aberta; k sobe do chão. */
  const banco = (c: Ctx, x: number, y: number, k: number, porta: number, am = 0, dentro?: () => void) => em(c, x, y, k * (1 + am * 0.5), 0, () => {
    caixa(c, -390, -34, 780, 40, K.CR); caixa(c, 120, -34, 270, 40, K.CE); caixa(c, -350, -66, 700, 34, K.CE); caixa(c, 120, -66, 230, 34, K.CS); caixa(c, -318, -470, 636, 406, K.V1); caixa(c, 60, -470, 258, 406, K.V0);
    caixa(c, -88, -330, 176, 266, K.PT); c.save(); c.beginPath(); c.rect(-88, -330, 176, 266); c.clip(); dentro?.(); const w = 88 * (1 - 0.86 * porta); caixa(c, -88, -330, w, 266, K.OU); caixa(c, 88 - w, -330, w, 266, K.OE); for (const s of [0, 1]) for (const Y of [-300, -190]) { c.strokeStyle = s ? K.MA : K.OE; c.lineWidth = 6 * (w / 88); c.strokeRect(s ? 88 - w + w * 0.18 : -88 + w * 0.18, Y, w * 0.64, 90); } c.restore();
    c.strokeStyle = K.CR; c.lineWidth = 14; c.strokeRect(-95, -337, 190, 280);
    for (const X of [-268, -160, 160, 268]) { caixa(c, X - 40, -470, 80, 26, K.CR); caixa(c, X - 30, -446, 60, 356, K.CR); caixa(c, X + 6, -446, 24, 356, K.CE); for (const d of [-16, -2]) caixa(c, X + d, -440, 5, 344, K.CE); caixa(c, X - 40, -92, 80, 26, K.CR); caixa(c, X + 6, -92, 34, 26, K.CE); }
    caixa(c, -350, -524, 700, 56, K.CR); caixa(c, 100, -524, 250, 56, K.CE); caixa(c, -350, -478, 700, 9, K.CS); poli(c, [[-384, -524], [0, -706], [384, -524]], K.CR); poli(c, [[0, -706], [384, -524], [120, -524]], K.CE); poli(c, [[-280, -542], [0, -672], [280, -542]], K.V2); poli(c, [[0, -672], [280, -542], [60, -542]], K.V1);
  }, k * (1 - am));
  const traca = (c: Ctx, x: number, y: number, k: number, t: number) => em(c, x, y, k, 0.3 * Math.sin(t * 7), () => { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 26)); for (const s of [-1, 1]) { c.save(); c.scale(s * a, 1); poli(c, [[0, -6], [44, -34], [54, -4], [30, 12], [26, 34], [0, 10]], s < 0 ? K.CR : K.CE); bola(c, 32, -8, 6, K.OE); c.restore(); } mancha(c, "M-6,-16 L6,-16 L4,22 L-4,22Z", K.MA); });
  /** Moldura dourada em volta de uma tela w x h; k 0 = sem moldura. */
  const moldura = (c: Ctx, x: number, y: number, w: number, h: number, g: number, k: number, tela: () => void) => em(c, x, y, 1, g, () => {
    const b = 66 * k, W = w / 2 + b, H = h / 2 + b; if (k > 0) { poli(c, [[-W + 14, -H + 18], [W + 14, -H + 18], [W + 14, H + 18], [-W + 14, H + 18]], "rgba(10,23,21,.3)"); caixa(c, -W, -H, 2 * W, 2 * H, K.OU); poli(c, [[W, -H], [W, H], [-W, H], [-W + b, H - b], [W - b, H - b], [W - b, -H + b]], K.OE); c.globalAlpha = 0.8; c.fillStyle = G.ouro; c.fillRect(-W, -H, 2 * W, 2 * H); c.globalAlpha = 1;
      const m = (a: number, cor: string, l: number) => { c.strokeStyle = cor; c.lineWidth = l * k; c.strokeRect(-w / 2 - a * k, -h / 2 - a * k, w + 2 * a * k, h + 2 * a * k); }; m(54, K.OC, 7); m(8, K.MA, 9); for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { const X = lerp(-w / 2, w / 2, (i + 0.5) / 14); bola(c, X, s * (h / 2 + 32 * k), 11 * k, s < 0 ? K.OC : K.OU); } for (let i = 0; i < 18; i++) for (const s of [-1, 1]) bola(c, s * (w / 2 + 32 * k), lerp(-h / 2, h / 2, (i + 0.5) / 18), 11 * k, s < 0 ? K.OC : K.OU);
      for (const a of [-1, 1]) for (const o of [-1, 1]) em(c, a * (w / 2 + 30 * k), o * (h / 2 + 30 * k), k, 0, () => { c.scale(a, o); for (const [X, Y, r] of [[-34, 14, 30], [14, -34, 30], [10, 10, 42]]) { bola(c, X + 3, Y + 3, r, K.MA); bola(c, X, Y, r, K.OU); bola(c, X - 5, Y - 5, r * 0.55, K.OC); } }); }
    c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); tela(); c.restore();
  });
  const cavalete = (c: Ctx, x: number, y: number) => { for (const s of [-1, 1]) { poli(c, [[x + s * 120 - 20, y - 60], [x + s * 120 + 20, y - 60], [x + s * 300 + 22, y + 780], [x + s * 300 - 22, y + 780]], s < 0 ? K.MA : K.MD); } caixa(c, x - 330, y + 516, 660, 34, K.MA); caixa(c, x + 60, y + 516, 270, 34, K.MD); };
  /** Rapaz do retrato: pé do busto na origem. jura 0..1 levanta a mão; chifre 0..1. */
  const rapaz = (c: Ctx, jura: number, chifre: number, g = 0) => {
    for (const s of [-1, 1]) if (chifre > 0) em(c, s * 70, -424, chifre, s * 0.32, () => { forma(c, "M-26,20 C-22,-20 -6,-60 18,-84 C22,-40 28,-6 26,20Z", K.VM, () => caixa(c, 2, -90, 40, 120, K.VE)); });
    const C = "M-270,40 C-262,-110 -190,-168 -70,-190 L70,-190 C190,-168 262,-110 270,40Z"; forma(c, C, K.V0, () => { mancha(c, "M40,-200 L300,-200 L300,50 L60,50Z", K.PT); mancha(c, "M-70,-196 L70,-196 L10,50 L-10,50Z", K.CR); mancha(c, "M0,-196 L70,-196 L10,50 L0,50Z", K.CE); poli(c, [[-70, -196], [-132, -150], [-20, 50], [0, 50]], K.V1); poli(c, [[70, -196], [132, -150], [20, 50], [0, 50]], "#081C18"); });
    caixa(c, -40, -230, 80, 60, K.CE); em(c, 0, -160, 0.5, 0, () => gravata(c, 0, 0, 1));
    em(c, 0, -190, 1, g, () => { c.translate(0, 190);
      bola(c, 0, -330, 112, K.CE); bola(c, -5, -334, 107, K.CR);
      const CAB = "M-112,-300 C-150,-330 -146,-400 -108,-410 C-112,-452 -58,-476 -30,-452 C0,-484 64,-474 74,-440 C118,-436 140,-392 122,-356 C140,-330 130,-300 108,-292 C112,-330 96,-364 66,-384 C20,-368 -40,-372 -70,-392 C-96,-366 -108,-336 -112,-300Z"; forma(c, CAB, K.OU, () => { mancha(c, "M20,-490 C60,-440 90,-400 100,-280 L170,-280 L170,-490Z", K.OE); trama(c, CAB, G.ouro, 0.7); }); for (const v of [[[-96, -330], [-92, -380], [-50, -410]], [[-30, -400], [10, -440], [50, -424]], [[80, -410], [104, -376], [104, -330]]] as P[][]) traco(c, curva(v, 6), K.OE, 7); });
    if (jura > 0) em(c, 196, lerp(300, -60, jura), 1, 0.1 * (1 - jura), () => { forma(c, "M-58,-20 L58,-20 L74,260 L-74,260Z", K.V0, () => caixa(c, 4, -40, 100, 320, K.PT)); caixa(c, -54, -46, 108, 36, K.CR); caixa(c, 4, -46, 50, 36, K.CE); for (const [X, a, l] of [[-32, -0.12, 104], [-11, -0.03, 120], [11, 0.05, 114], [31, 0.15, 92]]) em(c, X, -120, 1, a, () => { traco(c, [[0, 10], [0, -l + 34]], K.CR, 21); }); traco(c, curva([[-34, -70], [-66, -100], [-76, -136]], 6), K.CR, 21); forma(c, "M-46,-140 C-20,-150 24,-150 45,-138 L42,-62 C30,-46 -30,-46 -40,-62Z", K.CR, () => mancha(c, "M14,-160 L60,-160 L60,-40 L4,-40Z", K.CE)); });
  };
  const aureola = (c: Ctx, x: number, y: number, k: number, g: number, f = 0.3) => em(c, x, y, k, g, () => { c.lineWidth = 24; c.strokeStyle = K.OE; c.stroke(elipse(0, 7, 96, 96 * f)); c.lineWidth = 20; c.strokeStyle = K.OC; c.stroke(elipse(0, 0, 96, 96 * f)); });
  /** Asa esquerda (a ponta para fora); caem 0..1 solta as penas. */
  const PENAS: [number, number, number][] = [[-1.25, 250, 0], [-0.98, 262, 1], [-0.7, 250, 2], [-0.4, 222, 3], [-0.08, 184, 4], [0.28, 146, 5]];
  const asa = (c: Ctx, x: number, y: number, k: number, s: number, bate: number, caem: number) => { c.save(); c.translate(x, y); c.scale(s * k, k); c.rotate(bate); for (const [a, l, i] of PENAS) { const q = clamp(caem * 1.5 - i * 0.09); em(c, 60 * q * (i % 2 ? 1 : -1), 1500 * q * q, 1, a + 2.2 * q * (i % 2 ? 1 : -1), () => { forma(c, `M0,-20 C${l * 0.4},-44 ${l * 0.9},-40 ${l},0 C${l * 0.9},26 ${l * 0.4},30 0,22Z`, i % 2 ? K.CE : K.CR, () => mancha(c, `M0,4 L${l},4 L${l},60 L0,60Z`, i % 2 ? K.CS : K.CE)); }); } c.restore(); };
  return { haltere, livro, despertador, porco, tenis, coracao, talo, etiqueta, sobretudo, gola, fedora, moeda, cabelo, wilde, gravata, cravo, folha, pontaDaAssinatura, caneta, banco, traca, moldura, cavalete, rapaz, aureola, asa, bola, retangulo, casacoQ, CASACO };
};
