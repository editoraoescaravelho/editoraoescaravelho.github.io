import { type Ctx, type P, SAI, clamp, lerp, poli, quartos, vira } from "../../anuncios/krakatit/base";
import { K, type Tramas, amostra, curva, deP, em, fita, forma, mancha, mistura, traco } from "../classico/kit";

// Peças do Reels 96 em vetor ("Todos os seus problemas começaram quando você saiu da cama."): cama-jangada, mar, tubarão, Pascal, o quarto redondo, a lebre, o presente e o celular.
export const criaCama = (G: Tramas) => {
  const elipse = (x: number, y: number, rx: number, ry = rx) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, 7); return p; };
  const bola = (c: Ctx, x: number, y: number, r: number, cor: string, ry = r) => { c.fillStyle = cor; c.fill(elipse(x, y, r, ry)); };
  const caixa = (c: Ctx, x: number, y: number, w: number, h: number, cor: string) => { c.fillStyle = cor; c.fillRect(x, y, w, h); };
  const trama = (c: Ctx, d: Path2D, t: CanvasPattern, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = t; c.fill(d); c.restore(); };
  const espelho = (c: Ctx, f: () => void) => { c.save(); c.translate(1080, 0); c.scale(-1, 1); f(); c.restore(); };

  // ---------- cama ----------
  // Origem no meio do colchão. CAB: cabeceira (esquerda); PE: os pés (direita). As duas metades viram o cabelo de Pascal.
  const CAB = "M-344,-248 C-376,-248 -396,-226 -396,-196 L-396,190 L-340,190 L-340,120 L-322,120 L-322,-226 C-322,-242 -330,-248 -344,-248Z";
  const PE = "M396,-118 C370,-118 352,-104 352,-80 L352,190 L408,190 L408,120 L424,120 L424,-92 C424,-110 412,-118 396,-118Z";
  const cabeceira = (c: Ctx) => { forma(c, CAB, K.MA, () => { mancha(c, "M-352,-260 L-300,-260 L-300,220 L-352,220Z", K.MD); mancha(c, "M-396,-150 L-300,-150 L-300,-138 L-396,-138Z", K.OE); }); bola(c, -360, -262, 24, K.OE); bola(c, -364, -266, 19, K.OU); };
  const peseira = (c: Ctx) => { forma(c, PE, K.MA, () => mancha(c, "M392,-130 L440,-130 L440,220 L392,220Z", K.MD)); bola(c, 390, -132, 22, K.OE); bola(c, 386, -136, 17, K.OU); };
  /** Estrado, colchão e travesseiro (a aranha vai entre isto e a colcha). */
  const leito = (c: Ctx) => {
    caixa(c, -350, 66, 730, 52, K.MA); caixa(c, 60, 66, 320, 52, K.MD); caixa(c, -350, 66, 730, 9, K.OE);
    const C = "M-338,-6 C-340,-26 -330,-34 -312,-34 L350,-34 C364,-34 370,-24 368,-6 L368,66 L-338,66Z"; forma(c, C, K.CR, () => { mancha(c, "M-400,30 L400,30 L400,80 L-400,80Z", K.CE); trama(c, new Path2D(C), G.leve, 0.6); });
  };
  const travesseiro = (c: Ctx) => { const T = "M-330,-46 C-346,-100 -318,-128 -270,-122 C-210,-134 -140,-130 -118,-104 C-100,-70 -112,-40 -138,-32 C-200,-22 -300,-22 -330,-46Z"; forma(c, T, K.CR, () => { mancha(c, "M-340,-40 C-280,-60 -180,-60 -100,-90 L-90,0 L-340,0Z", K.CE); }); traco(c, curva([[-312, -52], [-290, -74], [-292, -100]], 6), K.CS, 4); };
  const colchaP = (t: number, corpo: number): P[] => { // contorno da colcha a partir do meio de cima; corpo: quanto o corpo levanta o pano
    const topo = (x: number) => -46 - corpo * (74 * Math.exp(-(((x + 70) / 110) ** 2)) + 34 * Math.exp(-(((x - 150) / 60) ** 2))) - 5 * corpo * Math.sin(t * 2.6) * Math.exp(-(((x + 70) / 120) ** 2));
    const v: P[] = []; for (let i = 0; i <= 16; i++) { const x = lerp(110, -168, i / 16); v.push([x, topo(x)]); } for (let i = 1; i <= 10; i++) v.push([-168 - 8 * Math.sin((i / 10) * 3), lerp(topo(-168), 104, i / 10)]);
    for (let i = 1; i <= 40; i++) { const u = i / 40; v.push([lerp(-168, 372, u), 104 + 14 * Math.sin(u * Math.PI * 7)]); } for (let i = 1; i <= 8; i++) v.push([372, lerp(104, topo(372), i / 8)]); for (let i = 1; i < 14; i++) { const x = lerp(372, 110, i / 14); v.push([x, topo(x)]); } return v;
  };
  const CASACO = "M540,812 C470,806 420,816 372,846 C300,880 262,950 244,1060 C220,1260 196,1560 182,1800 C300,1836 420,1822 540,1828 C660,1822 780,1836 898,1800 C884,1560 860,1260 836,1060 C818,950 780,880 708,846 C660,816 610,806 540,812Z";
  const casacoQ = quartos(amostra(CASACO, 160));
  /** Colcha de retalhos (k 0) que voa e cai como capa (k 1). v: contorno da colcha já em coordenadas da tela. */
  const colcha = (c: Ctx, v: P[], k: number, ox: number, oy: number, g = 0) => {
    const d = k <= 0 ? deP(v) : deP(vira(quartos(v), casacoQ, k, 40)); c.fillStyle = K.VM; c.fill(d); c.save(); c.clip(d);
    c.save(); c.globalAlpha = 1 - clamp(k * 1.4); c.translate(ox, oy); c.rotate(g); for (let i = -4; i < 8; i++) for (let j = -4; j < 4; j++) if ((i + j) % 2 === 0) { caixa(c, i * 62, j * 62, 62, 62, K.VE); poli(c, [[i * 62 + 31, j * 62 + 12], [i * 62 + 50, j * 62 + 31], [i * 62 + 31, j * 62 + 50], [i * 62 + 12, j * 62 + 31]], K.OU); } c.restore();
    if (k > 0.5) { c.globalAlpha = clamp((k - 0.5) * 3); caixa(c, 540, 600, 700, 1400, K.VE); for (const s of [0, 1]) { const f = () => { traco(c, curva([[262, 1180], [250, 1420], [238, 1830]], 8), s ? "#6E1F18" : K.VE, 9); traco(c, curva([[404, 1180], [388, 1480], [372, 1840]], 8), s ? "#6E1F18" : K.VE, 7); }; s ? espelho(c, f) : f(); } traco(c, [[540, 1000], [540, 1840]], "#6E1F18", 7); for (let i = 0; i < 7; i++) { bola(c, 512, 1200 + i * 84, 13, K.OE); bola(c, 509, 1197 + i * 84, 10, K.OU); } c.globalAlpha = 1; }
    trama(c, d, G.verm, 0.7); c.restore();
  };
  /** Gola larga de linho; k 0..1 abre a partir do pescoço. */
  const gola = (c: Ctx, k: number) => { for (const s of [0, 1]) { const f = () => { c.save(); c.translate(536, 900); c.scale(k, k); c.translate(-536, -900); const D = "M536,892 C462,872 384,900 330,962 C338,1052 420,1136 524,1150 C534,1080 536,980 536,892Z"; forma(c, D, s ? K.CE : K.CR, () => { trama(c, new Path2D(D), G.leve, 0.5); traco(c, curva([[348, 966], [366, 1046], [440, 1112], [516, 1128]], 8), K.CS, 5); }); c.restore(); }; s ? espelho(c, f) : f(); } if (k > 0.7) { traco(c, curva([[534, 912], [520, 1000], [500, 1064]], 6), K.CR, 7); traco(c, curva([[546, 912], [560, 1000], [578, 1052]], 6), K.CR, 7); for (const [x, y] of [[500, 1066], [578, 1056]]) { bola(c, x, y, 13, K.OU); } } };
  const MCABELO = "M544,600 C452,584 372,630 356,726 C346,800 352,850 340,906 C334,944 372,968 416,960 C446,954 452,926 446,884 C436,826 430,770 446,722 C462,682 500,668 544,672Z";
  const cabQ = quartos(amostra(CAB, 160)), peQ = quartos(amostra(PE, 160).reverse()), mcaQ = quartos(amostra(MCABELO, 160)), mcaDQ = quartos(amostra(MCABELO, 160).map(([x, y]) => [1080 - x, y] as P));
  const MECHAS: P[][] = [[[530, 620], [440, 636], [392, 706], [386, 800], [376, 916]], [[534, 642], [462, 660], [420, 728], [412, 820], [410, 926]]];
  /** Cabeceira/pés da cama (0, já deslocada por leva) → metade do cabelo (1). */
  const cabelo = (c: Ctx, dir: boolean, k: number, leva: (p: P) => P) => {
    const d = deP(vira((dir ? peQ : cabQ).map((q) => q.map(leva)), dir ? mcaDQ : mcaQ, k, 40)); c.fillStyle = mistura(dir ? K.MD : K.MA, dir ? "#2E1707" : "#43230B", k); c.fill(d);
    const n = clamp((k - 0.7) / 0.3); if (n > 0) { c.save(); c.clip(d); const f = () => MECHAS.forEach((m, i) => { const v = curva(m, 10); traco(c, v.slice(0, Math.max(2, Math.ceil(v.length * n))), dir ? "#43230B" : K.MD, 9 - i * 2); }); dir ? espelho(c, f) : f(); c.restore(); }
  };

  // ---------- mar ----------
  const marY = (x: number, t: number, i: number) => [15, 19, 24][i] * Math.sin(x / [120, 150, 190][i] + t * [2.1, -1.8, 2.4][i] + i * 2);
  /** Faixa de mar i (0 fundo, 1 meio, 2 frente) com a linha de espuma. */
  const mar = (c: Ctx, y: number, t: number, i: number) => {
    const v: P[] = Array.from({ length: 41 }, (_, j) => { const x = -200 + j * 37; return [x, y + marY(x, t, i)] as P; }), cor = ["#1F5A4E", K.V1, "#103A33"][i]; poli(c, [...v, [1300, 2400], [-200, 2400]], cor);
    traco(c, v, [K.V2, K.V2, K.V3][i], [6, 8, 9][i]); c.save(); c.globalAlpha = 0.5; for (let j = 0; j < 7; j++) { const x = ((j * 211 + t * [30, -40, 60][i] + i * 90) % 1400 + 1400) % 1400 - 160, Y = y + 60 + 44 * ((j * 3 + i) % 4); traco(c, curva([[x - 46, Y], [x - 16, Y - 9], [x + 16, Y + 3], [x + 46, Y - 5]], 5), [K.V2, K.V2, K.V2][i], 6); } c.restore();
  };
  const barbatana = (c: Ctx, x: number, y: number, k: number, s: number, g = 0) => { c.save(); c.translate(x, y); c.rotate(g); c.scale(k * s, k); forma(c, "M-84,30 C-60,-40 -20,-128 58,-150 C36,-96 40,-30 74,30Z", K.V3, () => { mancha(c, "M-10,40 C-4,-50 20,-120 70,-170 L120,-60 L110,60Z", K.V2); }); traco(c, curva([[-120, 26], [-60, 14], [0, 24], [60, 12], [118, 26]], 6), K.CR, 8); c.restore(); };
  /** Tubarão de pé, focinho para cima; origem na ponta do focinho. boca 0..1. */
  const tubarao = (c: Ctx, x: number, y: number, k: number, boca: number, g = 0) => em(c, x, y, k, g, () => {
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); forma(c, "M210,430 C300,440 390,520 420,640 C330,600 260,600 190,620Z", s < 0 ? K.V3 : K.V2); c.restore(); }
    const D = "M0,0 C120,10 226,180 250,420 C268,640 230,900 220,1300 L-220,1300 C-230,900 -268,640 -250,420 C-226,180 -120,10 0,0Z"; forma(c, D, K.V3, () => { mancha(c, "M60,-20 L320,-20 L320,1400 L110,1400 C200,900 200,300 60,-20Z", K.V2); mancha(c, "M0,120 C110,140 170,300 180,470 C190,700 170,1000 160,1400 L-160,1400 C-170,1000 -190,700 -180,470 C-170,300 -110,140 0,120Z", K.CR); mancha(c, "M60,130 C130,200 176,340 180,470 C190,700 170,1000 160,1400 L90,1400 C120,900 120,400 60,130Z", K.CE); trama(c, new Path2D(D), G.leve, 0.3); });
    for (const s of [-1, 1]) { bola(c, s * 148, 214, 21, K.CR); bola(c, s * 146, 210, 13, K.PT); bola(c, s * 142, 205, 4, K.CR); for (let i = 0; i < 3; i++) traco(c, curva([[s * (196 + i * 4), 470 + i * 40], [s * (172 + i * 4), 500 + i * 40], [s * (176 + i * 4), 540 + i * 40]], 5), K.V1, 7); }
    const b = lerp(0.12, 1, boca), rx = 138, ry = 170 * b, cy = 300 + 60 * b; c.fillStyle = K.VE; c.fill(elipse(0, cy, rx, ry)); c.save(); c.clip(elipse(0, cy, rx, ry)); bola(c, 0, cy + ry * 0.55, rx * 0.8, K.VC, ry * 0.5);
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const a = Math.PI * ((i + 0.5) / 9), X = -Math.cos(a) * rx, Y = cy + s * Math.sin(a) * ry; poli(c, [[X - 19, Y], [X + 19, Y], [X * 0.72, cy + s * (Math.sin(a) * ry - 54 * Math.min(1, b * 1.4))]], K.CR); } c.restore();
  });
  /** Vulto de tubarão debaixo d'água, de lado, nadando para a direita (s = -1 vira). */
  const vulto = (c: Ctx, x: number, y: number, k: number, s: number, t: number, cor: string) => { c.save(); c.translate(x, y); c.scale(k * s, k); const r = 16 * Math.sin(t * 5); c.fillStyle = cor; poli(c, fita(curva([[-250, r], [-130, r * 0.5], [0, 0], [130, 4], [250, 16]], 10), (u) => 10 + 104 * Math.sin(Math.PI * clamp(0.04 + u * 0.92)) ** 0.8), cor); poli(c, [[-10, -44], [44, -118], [76, -40]], cor); poli(c, [[70, 34], [6, 108], [20, 30]], cor); poli(c, [[-236, r], [-330, -84 + r * 1.6], [-296, r * 1.5], [-326, 62 + r * 1.6]], cor); bola(c, 206, -4, 7, K.V2); c.restore(); };
  const lua = (c: Ctx, x: number, y: number, r: number) => { bola(c, x, y, r, K.OC); c.save(); c.clip(elipse(x, y, r)); bola(c, x + r * 0.46, y - r * 0.2, r * 0.92, K.V0); c.restore(); };

  // ---------- mundo e quarto redondo ----------
  const curativo = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => { for (const a of [0.75, -0.75]) em(c, 0, 0, 1, a, () => { c.beginPath(); c.roundRect(-92, -28, 184, 56, 28); c.fillStyle = K.CR; c.fill(); caixa(c, -30, -28, 60, 56, K.CE); for (const X of [-64, -48, 48, 64]) for (const Y of [-10, 10]) bola(c, X, Y, 4, K.CS); }); });
  const nuvem = (c: Ctx, x: number, y: number, k: number) => em(c, x, y, k, 0, () => { const N = "M-150,40 C-206,40 -214,-30 -160,-40 C-160,-104 -76,-122 -48,-76 C-10,-128 84,-112 88,-46 C150,-60 190,28 126,40Z"; forma(c, N, K.V2, () => { mancha(c, "M20,-130 C60,-60 40,10 -60,60 L240,60 L240,-130Z", K.V1); }); });
  /** Quarto redondo visto em corte (raio 300). gira: ângulo do quarto; bag 0..1 bagunça; porta 0..1. */
  const quarto = (c: Ctx, gira: number, bag: number, porta: number, dentro: () => void, atrasPorta?: () => void) => {
    bola(c, 0, 0, 330, K.MD); bola(c, -4, -4, 324, K.MA); c.save(); c.clip(elipse(0, 0, 300)); caixa(c, -320, -320, 640, 640, K.CR); for (let i = -7; i < 8; i++) caixa(c, i * 44 - 7, -320, 14, 640, K.CE);
    c.save(); c.rotate(gira);
    // janela
    em(c, -128, -118, 1, 0.25 * bag, () => { caixa(c, -62, -72, 124, 144, K.MA); caixa(c, -50, -60, 100, 120, K.V0); lua(c, 14, -18, 20); caixa(c, -4, -60, 8, 120, K.MA); caixa(c, -50, -4, 100, 8, K.MA); mancha(c, "M-84,-86 L-20,-86 C-24,-30 -44,20 -84,60Z", K.VM); mancha(c, "M84,-86 L20,-86 C24,-30 44,20 84,60Z", K.VE); });
    caixa(c, -320, 166, 640, 200, K.OE); caixa(c, -320, 166, 640, 12, K.MA); for (let i = -4; i < 5; i++) traco(c, [[i * 74, 178], [i * 96, 320]], K.MA, 4);
    // porta
    c.save(); c.translate(176, 166); caixa(c, -66, -236, 132, 236, K.MA); caixa(c, -54, -224, 108, 224, K.V2); c.save(); c.beginPath(); c.rect(-54, -224, 108, 224); c.clip(); atrasPorta?.(); c.restore(); const w = 108 * (1 - 0.88 * porta), sk = 16 * porta; poli(c, [[-54, -224], [-54 + w, -224 - sk], [-54 + w, sk], [-54, 0]], K.V1); if (w > 20) { c.strokeStyle = K.V0; c.lineWidth = 5; c.strokeRect(-54 + w * 0.16, -204, w * 0.68, 78); c.strokeRect(-54 + w * 0.16, -104, w * 0.68, 78); bola(c, -54 + w * 0.88, -112, 8, K.OU); } c.restore();
    dentro(); c.restore(); c.restore();
  };
  const poltrona = (c: Ctx, x: number, y: number, k: number, g: number, frente: boolean) => em(c, x, y, k, g, () => {
    if (!frente) { for (const s of [-1, 1]) caixa(c, s * 84 - 9, -26, 18, 26, K.MD); const D = "M-104,-30 L-104,-150 C-104,-236 -60,-262 0,-262 C60,-262 104,-236 104,-150 L104,-30Z"; forma(c, D, K.VM, () => { mancha(c, "M30,-280 L140,-280 L140,0 L30,0Z", K.VE); trama(c, new Path2D(D), G.verm, 0.6); }); for (const [a, b] of [[-44, -190], [0, -204], [44, -190], [-24, -146], [24, -146]]) bola(c, a, b, 7, K.OU); }
    else { const A = "M-128,-26 L-128,-104 C-128,-134 -84,-134 -84,-104 L-84,-72 L84,-72 L84,-104 C84,-134 128,-134 128,-104 L128,-26Z"; forma(c, A, K.VC, () => { mancha(c, "M30,-150 L140,-150 L140,0 L30,0Z", K.VM); mancha(c, "M-84,-72 L84,-72 L84,-62 L-84,-62Z", K.VE); }); }
  });

  // ---------- caça ----------
  /** Lebre virada para a direita; e: 0 recolhida, 1 esticada; origem no meio do corpo (chão em +96). */
  const lebre = (c: Ctx, x: number, y: number, k: number, g: number, e: number, para = 0) => em(c, x, y, k, g, () => {
    const L = lerp(70, 104, e), alto = lerp(40, 6, e) * (1 - para), perna = (v: P[], l: number, cor: string) => poli(c, fita(curva(v, 8), (u) => lerp(l, l * 0.42, u)), cor);
    const tras = (d: number): P[] => [[-L * 0.7, 6], [lerp(-L * 0.5, -L - 40, e), lerp(56, 40, e)], [lerp(10 + d, -L - 118 + d, e), lerp(92, 66, e)], [lerp(44 + d, -L - 150 + d, e), lerp(94, 74, e)]], fren = (d: number): P[] => [[L * 0.6, 10], [lerp(L * 0.6, L + 36, e), lerp(52, 28, e)], [lerp(-6 + d, L + 104 + d, e), lerp(92, 40, e)]];
    perna(tras(-16), 44, K.MA); perna(fren(-14), 26, K.MA); bola(c, -L - 22, -22 - alto * 0.3, 26, K.CR); bola(c, -L - 18, -16 - alto * 0.3, 20, K.CE);
    poli(c, fita(curva([[-L - 18, 8], [-L * 0.55, -14 - alto], [0, -14 - alto * 1.2], [L * 0.6, -14], [L + 26, -30]], 10), (u) => 40 + 74 * Math.sin(Math.PI * clamp(0.16 + u * 0.76))), K.OU);
    poli(c, fita(curva([[-L - 6, 30], [-L * 0.4, 22 - alto], [0, 20 - alto], [L * 0.6, 14]], 8), (u) => 26 * Math.sin(Math.PI * clamp(0.1 + u * 0.8))), K.OC);
    perna(tras(6), 50, K.OE); perna(fren(8), 28, K.OE);
    const hx = L + 40, hy = -64 - 8 * e; for (const [d, cor] of [[0.12, K.MA], [-0.06, K.OE]] as const) em(c, hx - 14, hy - 20, 1, lerp(-0.7, -1.24, e) * (1 - para) - 0.18 * para + d * (1 + para), () => { forma(c, "M-13,0 C-26,-60 -22,-128 0,-152 C22,-128 26,-60 13,0Z", cor, () => mancha(c, "M-5,-10 C-12,-60 -10,-108 1,-128 C11,-108 11,-60 6,-10Z", K.VC)); });
    c.save(); c.translate(hx, hy); c.rotate(0.24); bola(c, 0, 0, 48, K.OU, 35); bola(c, 26, 12, 24, K.OC, 17); c.restore(); bola(c, hx + 10, hy - 10, 9, K.PT); bola(c, hx + 13, hy - 13, 3, K.CR); bola(c, hx + 48, hy + 10, 7, K.VE);
  });
  /** Rede de caçar borboleta; mão na origem, cabo para cima. */
  const rede = (c: Ctx, x: number, y: number, k: number, g: number, vento: number) => em(c, x, y, k, g, () => { traco(c, [[0, 40], [0, -210]], K.MA, 13); traco(c, [[3, 40], [3, -210]], K.MD, 5); const S = curva([[-74, -262], [-60 - vento * 50, -190], [-6 - vento * 120, -120], [52 - vento * 50, -190], [74, -262]], 8); c.save(); c.globalAlpha = 0.85; poli(c, S, K.CR); c.save(); c.clip(deP(S)); for (let i = -8; i < 12; i++) { traco(c, [[i * 22 - 160, -280], [i * 22, -100]], K.CS, 3); traco(c, [[i * 22 + 60, -280], [i * 22 - 100, -100]], K.CS, 3); } c.restore(); c.restore(); c.strokeStyle = K.OU; c.lineWidth = 11; c.stroke(elipse(0, -262, 76, 24)); });
  const morro = (c: Ctx, y: number, a: number, L: number, des: number, cor: string) => { const f = (x: number) => y + a * (Math.sin((x + des) / L) + 0.4 * Math.sin((x + des) / L * 2.3 + 1)); poli(c, [...Array.from({ length: 41 }, (_, i) => [-160 + i * 35, f(-160 + i * 35)] as P), [1300, 2300], [-160, 2300]], cor); return f; };
  const laco = (c: Ctx, x: number, y: number, k: number, g = 0) => em(c, x, y, k, g, () => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); forma(c, "M0,0 C-30,-62 -104,-74 -126,-36 C-138,-4 -100,20 0,0Z", s < 0 ? K.OC : K.OU, () => mancha(c, "M-10,-6 C-50,-36 -84,-40 -100,-26 C-84,-10 -50,-2 -10,-2Z", K.OE)); poli(c, [[0, 0], [-58, 62], [-34, 68], [-18, 82], [8, 10]], s < 0 ? K.OU : K.OE); c.restore(); } bola(c, 0, -4, 21, K.OE); bola(c, -3, -7, 17, K.OC); });
  /** Caixa de presente; pé na origem; tampa 0..1 sobe. */
  const presente = (c: Ctx, x: number, y: number, k: number, g: number, tampa: number, dentro?: () => void) => em(c, x, y, k, g, () => { caixa(c, -168, -240, 336, 60, K.VE); dentro?.(); caixa(c, -168, -226, 336, 226, K.VM); caixa(c, 40, -226, 128, 226, K.VE); caixa(c, -30, -226, 60, 226, K.OU); caixa(c, 6, -226, 24, 226, K.OE); em(c, 90 * tampa, -226 - 300 * tampa, 1, 0.7 * tampa, () => { caixa(c, -186, -54, 372, 58, K.VC); caixa(c, 44, -54, 142, 58, K.VM); caixa(c, -34, -54, 68, 58, K.OC); laco(c, 0, -62, 1); }); });
  /** Celular de frente com a tela acesa (luz 0..1). */
  const celular = (c: Ctx, x: number, y: number, k: number, g: number, luz: number) => em(c, x, y, k, g, () => { if (luz > 0) { c.save(); c.globalAlpha = 0.16 * luz; for (const r of [300, 220, 150]) bola(c, 0, 0, r, K.OC); c.restore(); } c.beginPath(); c.roundRect(-62, -112, 124, 224, 22); c.fillStyle = K.PT; c.fill(); c.beginPath(); c.roundRect(-52, -98, 104, 196, 12); c.fillStyle = mistura(K.V1, K.OC, luz); c.fill(); if (luz > 0.3) { c.globalAlpha = (luz - 0.3) / 0.7; for (const [Y, w, cor] of [[-62, 72, K.VM], [-18, 58, K.V2], [26, 72, K.V2]] as [number, number, string][]) { bola(c, -34, Y, 11, cor); traco(c, [[-14, Y], [-14 + w - 22, Y]], K.V1, 8); } c.globalAlpha = 1; } bola(c, 48, -98, 25, K.CR); bola(c, 48, -98, 20, K.VM); traco(c, [[48, -108], [48, -97]], K.CR, 6); bola(c, 48, -88, 3.6, K.CR); });
  const pena = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => { forma(c, "M0,-40 C22,-20 18,20 0,44 C-18,20 -22,-20 0,-40Z", K.CR, () => mancha(c, "M0,-50 L40,-50 L40,60 L0,60Z", K.CE)); });
  const gota = (c: Ctx, x: number, y: number, k: number) => { c.save(); c.translate(x, y); c.scale(k, k); forma(c, "M0,-24 C10,-6 15,2 15,10 C15,20 8,25 0,25 C-8,25 -15,20 -15,10 C-15,2 -10,-6 0,-24Z", K.V3, () => mancha(c, "M4,-30 L30,-30 L30,30 L4,30Z", K.V2)); c.restore(); };
  void SAI;
  return { cabeceira, peseira, leito, travesseiro, colchaP, colcha, gola, cabelo, marY, mar, barbatana, tubarao, vulto, lua, curativo, nuvem, quarto, poltrona, lebre, rede, morro, laco, presente, celular, pena, gota, bola, CASACO };
};
