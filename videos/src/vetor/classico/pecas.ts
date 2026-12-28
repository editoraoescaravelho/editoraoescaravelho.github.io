import { type Ctx, type P, SAI, clamp, lerp, lp, poli, sorteio, vira, quartos } from "../../anuncios/krakatit/base";
import { K, type Tramas, amostra, curva, deP, em, fita, forma, mancha, mistura, traco, via } from "./kit";

// O elenco do filme. Cada peça é desenhada em torno da própria origem, com luz vindo da esquerda e de cima.
export const criaPecas = (G: Tramas) => {
  const manchaT = (c: Ctx, d: string, t: CanvasPattern, a = 1) => { c.save(); c.globalAlpha *= a; mancha(c, d, t); c.restore(); };

  // ---------- aranha ----------
  const GORRO = "M-46,-8 C-44,-48 -22,-84 12,-96 C44,-106 78,-86 92,-50 C98,-34 100,-20 98,-6 L80,-4 C78,-26 66,-46 50,-50 C46,-34 46,-20 48,-8 Z";
  /** sono 1 = de olho fechado; pernas: abertura 0 (recolhidas) a 1; gravata 0..1 vira a gravata do paletó. */
  const aranha = (c: Ctx, x: number, y: number, k: number, g: number, o: { sono?: number; pernas?: number; gravata?: number; gorro?: number; passo?: number; oculos?: number } = {}) => {
    const { sono = 0, pernas = 1, gravata = 0, gorro = 1, passo = 0, oculos = 0 } = o, r = 1 - gravata;
    em(c, x, y, k, g, () => {
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const a = lerp(-0.95, 0.75, i / 3) * lerp(0.35, 1, pernas) * r, m = Math.sin(passo + i * 1.7 + (s > 0 ? 1.5 : 0)) * 9 * pernas, ab = lerp(0.62, 1, pernas);
        const q: P = [s * 44, 4 + i * 7], j: P = [s * (44 + 74 * ab * Math.cos(a)), -34 + 92 * a * 0.62 - 26 * ab + m], p: P = [s * (44 + 112 * ab + (i === 0 || i === 3 ? 12 : 26) * ab), lerp(-60, 118, i / 3) * lerp(0.6, 1, pernas) + 22 + m * 0.6];
        if (r > 0.03) { poli(c, fita(curva([q, j, p], 8), (u) => lerp(21, 9, u) * r), K.V2); if (s > 0) poli(c, fita(curva([q, j, p], 8), (u) => lerp(9, 4, u) * r), K.V1); }
      }
      if (gravata > 0) for (const s of [-1, 1]) {
        const w = s * gravata;
        poli(c, [[0, -14], [w * 118, -62], [w * 132, -4], [w * 118, 56], [0, 14]], K.V1); poli(c, [[0, 0], [w * 128, -4], [w * 118, 56], [0, 14]], K.V0); poli(c, [[w * 14, -8], [w * 96, -26], [w * 60, -4]], K.V2);
      }
      em(c, 0, 0, lerp(1, 0.42, gravata), 0, () => {
        const B = "M0,-92 C52,-92 84,-52 84,-6 C84,42 50,74 0,74 C-50,74 -84,42 -84,-6 C-84,-52 -52,-92 0,-92Z";
        forma(c, B, K.V2, () => { mancha(c, "M20,-100 C64,-60 70,10 10,84 L120,90 L120,-110Z", K.V1); manchaT(c, B, G.escuro, 0.5); mancha(c, "M-58,-34 C-54,-58 -36,-76 -14,-80 C-32,-66 -44,-48 -46,-28Z", K.V3); });
        if (r > 0.02) em(c, 0, 0, r, 0, () => {
          for (const v of ["M0,-78 L15,-58 L0,-38 L-15,-58Z", "M0,-36 L11,-22 L0,-8 L-11,-22Z"]) mancha(c, v, K.OU);
          const H = "M0,2 C36,2 56,22 56,48 C56,78 32,96 0,96 C-32,96 -56,78 -56,48 C-56,22 -36,2 0,2Z";
          forma(c, H, K.V3, () => { mancha(c, "M22,-6 C46,30 34,80 -4,104 L80,110 L80,-10Z", K.V2); });
          for (const s of [-1, 1]) {
            if (sono > 0.5) { c.beginPath(); c.arc(s * 23, 46, 13, 0.25, Math.PI - 0.25); c.strokeStyle = K.PT; c.lineWidth = 5.5; c.lineCap = "round"; c.stroke(); }
            else { const a = 1 - sono * 2; c.beginPath(); c.ellipse(s * 23, 48, 16, 17 * a + 0.5, 0, 0, 7); c.fillStyle = K.CR; c.fill(); c.beginPath(); c.ellipse(s * 21, 50, 7.5, 8.5 * a, 0, 0, 7); c.fillStyle = K.PT; c.fill(); }
          }
          c.beginPath(); if (sono > 0.5) c.arc(0, 74, 6, 0, 7); else c.arc(0, 68, 11, 0.3, Math.PI - 0.3); c.strokeStyle = K.PT; c.lineWidth = 5; c.stroke();
          if (oculos > 0) lente(c, 0, 48, 0.62, 0);
          if (gorro > 0) em(c, -2, 16, gorro, -0.06, () => {
            forma(c, GORRO, K.CR, () => { mancha(c, "M-60,-40 L70,-120 L84,-96 L-52,-12Z", K.OU); mancha(c, "M4,-6 L96,-60 L104,-34 L46,0Z", K.OU); mancha(c, "M30,-110 L110,-110 L110,10 L44,10 C40,-30 44,-56 58,-74Z", "rgba(140,41,31,.2)"); });
            forma(c, "M-54,-14 C-20,-22 22,-22 56,-12 C62,-2 60,10 52,14 C20,6 -20,6 -50,14 C-60,6 -60,-6 -54,-14Z", K.CR, () => mancha(c, "M10,-30 L70,-30 L70,20 L0,20Z", K.CE));
            forma(c, "M89,-18 C104,-18 112,-6 110,6 C108,20 96,26 84,22 C72,18 68,4 73,-7 C76,-14 82,-18 89,-18Z", K.VC, () => mancha(c, "M92,-20 L120,-20 L120,30 L80,30Z", K.VM));
          });
        });
      });
    });
  };
  const lente = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => {
    c.strokeStyle = K.OU; c.lineWidth = 9; c.lineCap = "round";
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 44, 0, 33, 0, 7); c.fillStyle = "rgba(251,240,218,.35)"; c.fill(); c.stroke(); mancha(c, s < 0 ? "M-62,-12 L-44,-24 L-54,4Z" : "M26,-12 L44,-24 L34,4Z", K.CR); }
    c.beginPath(); c.arc(0, 2, 12, Math.PI + 0.3, -0.3); c.stroke();
  });

  // ---------- teia que vira roda de pás ----------
  const rt = sorteio(12), NR = 12, RAIO = Array.from({ length: NR }, () => 0.86 + rt() * 0.5), DES = Array.from({ length: NR }, () => (rt() - 0.5) * 0.18);
  const teia = (c: Ctx, x: number, y: number, R: number, g: number, roda: number, cor: string = K.CR) => em(c, x, y, 1, g, () => {
    const a = (i: number) => (i / NR) * 2 * Math.PI + DES[i % NR] * (1 - roda), r = (i: number) => R * lerp(RAIO[i % NR], 1, roda);
    const p = (i: number, f: number): P => [Math.cos(a(i)) * r(i) * f, Math.sin(a(i)) * r(i) * f];
    if (roda > 0) for (let i = 0; i < NR; i++) { // pás de madeira
      const b = a(i), u: P = [Math.cos(b), Math.sin(b)], n: P = [-u[1], u[0]], w = 27 * roda, r0 = R * 0.8, r1 = R * (0.8 + 0.3 * roda);
      poli(c, [[u[0] * r0 + n[0] * w, u[1] * r0 + n[1] * w], [u[0] * r1 + n[0] * w, u[1] * r1 + n[1] * w], [u[0] * r1 - n[0] * w, u[1] * r1 - n[1] * w], [u[0] * r0 - n[0] * w, u[1] * r0 - n[1] * w]], i % 2 ? K.VM : K.VC);
    }
    for (let i = 0; i < NR; i++) traco(c, [[0, 0], p(i, 1)], cor, lerp(3.2, 8, roda));
    const F = [0.2, 0.4, 0.6, 0.8, 0.97];
    F.forEach((f, j) => {
      const some = j === 2 || j === 0 ? 1 - roda : 1; // como roda, sobram os aros
      if (some <= 0.02) return;
      const v: P[] = [];
      for (let i = 0; i < NR; i++) for (let q = 0; q < 6; q++) {
        const u = q / 6, A = p(i, f), B = p(i + 1, f), m = lp(A, B, u), s = Math.sin(u * Math.PI);
        const cheio = lerp(1 - 0.16 * s, 1 / Math.cos(Math.PI / NR) * (1 - 0) - (1 / Math.cos(Math.PI / NR) - 1) * (1 - s) * 1, roda);
        v.push([m[0] * cheio, m[1] * cheio]);
      }
      v.push(v[0]);
      traco(c, v, cor, lerp(2.6, j === 4 ? 15 : j === 3 ? 9 : 6, roda) * some);
    });
    if (roda > 0.05) { c.beginPath(); c.arc(0, 0, 24 * roda, 0, 7); c.fillStyle = K.OU; c.fill(); c.beginPath(); c.arc(0, 0, 10 * roda, 0, 7); c.fillStyle = K.OE; c.fill(); }
  });
  /** Rede de dormir presa em dois pontos. */
  const rede = (c: Ctx, a: P, b: P, f: number, frente: boolean) => {
    const m: P = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + f], w = (b[0] - a[0]) * 0.27;
    if (!frente) { traco(c, [a, [m[0] - w, m[1] - 62]], K.CR, 5); traco(c, [b, [m[0] + w, m[1] - 62]], K.CR, 5); return; }
    const d = `M${m[0] - w},${m[1] - 66} C${m[0] - w * 0.9},${m[1] + 34} ${m[0] - w * 0.4},${m[1] + 60} ${m[0]},${m[1] + 60} C${m[0] + w * 0.4},${m[1] + 60} ${m[0] + w * 0.9},${m[1] + 34} ${m[0] + w},${m[1] - 66} C${m[0] + w * 0.6},${m[1] - 14} ${m[0] - w * 0.6},${m[1] - 14} ${m[0] - w},${m[1] - 66}Z`;
    const p = new Path2D(d);
    forma(c, p, K.CR, () => { for (let i = -5; i < 6; i++) { traco(c, [[m[0] + i * 24 - 60, m[1] - 80], [m[0] + i * 24 + 60, m[1] + 80]], K.CE, 3); traco(c, [[m[0] + i * 24 + 60, m[1] - 80], [m[0] + i * 24 - 60, m[1] + 80]], K.CE, 3); } c.fillStyle = "rgba(185,159,115,.45)"; c.fillRect(m[0] + w * 0.3, m[1] - 90, w, 200); });
  };

  // ---------- barco ----------
  const CHAMINE: P[] = [[-32, 0], [-32, -196], [-46, -214], [-46, -250], [-30, -262], [30, -262], [46, -250], [46, -214], [32, -196], [32, 0]];
  const chamine = (c: Ctx, x: number, y: number, k: number, alto: number) => em(c, x, y, k, 0, () => {
    const e = (v: P[]): P[] => v.map(([a, b]) => [a, b * alto]);
    poli(c, e(CHAMINE), K.V1); poli(c, e([[4, 0], [4, -262], [30, -262], [46, -250], [46, -214], [32, -196], [32, 0]]), K.V0 === "" ? K.V0 : "#0A211D");
    poli(c, e([[-46, -214], [-46, -250], [-30, -262], [30, -262], [46, -250], [46, -214]]), K.OU); poli(c, e([[4, -214], [4, -262], [30, -262], [46, -250], [46, -214]]), K.OE);
    poli(c, e([[-32, -120], [32, -120], [32, -92], [-32, -92]]), K.VM); poli(c, e([[4, -120], [32, -120], [32, -92], [4, -92]]), K.VE);
    c.save(); c.globalAlpha = 0.6; poli(c, e([[-24, -8], [-24, -86], [-17, -86], [-17, -8]]), K.V3); c.restore();
  });
  /** Casa do leme em dois andares. */
  const cabine = (c: Ctx, x: number, y: number, k: number, alto: number) => em(c, x, y, k, 0, () => {
    const r = (x0: number, y0: number, x1: number, y1: number, cor: string) => { c.fillStyle = cor; c.fillRect(x0, y1 * alto, x1 - x0, (y0 - y1) * alto); };
    r(-190, 0, 190, -78, K.CR); r(60, 0, 190, -78, K.CE);
    for (let i = 0; i < 6; i++) { const a = -168 + i * 60; r(a, -14, a + 34, -58, K.V1); r(a, -36, a + 34, -58, K.OU); }
    poli(c, [[-206, -78 * alto], [206, -78 * alto], [194, -94 * alto], [-194, -94 * alto]], K.VM);
    for (let i = 0; i < 13; i++) { const a = -180 + i * 30; traco(c, [[a, -94 * alto], [a, -118 * alto]], K.CR, 5, "butt"); }
    traco(c, [[-186, -119 * alto], [186, -119 * alto]], K.CR, 7);
    r(-66, -94, 66, -176, K.CR); r(14, -94, 66, -176, K.CE); r(-48, -112, -12, -158, K.OU); r(6, -112, 46, -158, K.V1);
    poli(c, [[-84, -176 * alto], [84, -176 * alto], [50, -208 * alto], [-50, -208 * alto]], K.VM); poli(c, [[14, -176 * alto], [84, -176 * alto], [50, -208 * alto], [14, -208 * alto]], K.VE);
    poli(c, [[-7, -208 * alto], [0, -240 * alto], [7, -208 * alto]], K.OU);
  });

  // ---------- paletó branco ----------
  const NUVEM_E = "M-10,120 C-90,150 -190,120 -200,40 C-270,20 -280,-70 -210,-104 C-214,-190 -110,-232 -50,-184 C-10,-250 110,-240 130,-160 C210,-150 236,-50 176,-4 C200,70 130,130 70,104 C48,132 16,138 -10,120Z";
  const PALETO_E = "M478,880 C440,900 392,918 330,938 C240,966 176,1010 150,1100 C118,1220 84,1420 52,1960 L520,1960 C526,1780 524,1660 520,1560 C470,1420 430,1180 442,1010 C446,950 458,910 478,880Z";
  const contorno = (d: string, n = 120) => amostra(d, n);
  const nuvemE = quartos(contorno(NUVEM_E)), paletoE = quartos(contorno(PALETO_E));
  const esp = (v: P[]): P[] => v.map(([x, y]) => [1080 - x, y]);
  /** Meio paletó. k: 0 nuvem em (nx,ny,nk), 1 paletó no lugar. */
  const meioPaleto = (c: Ctx, dir: boolean, k: number, n: { x: number; y: number; k: number }, rug = 0) => {
    const A = nuvemE.map((q) => q.map(([x, y], i) => [n.x + x * n.k * (dir ? -1 : 1) * (1 + 0.03 * Math.sin(rug + i)), n.y + y * n.k] as P)), B = paletoE.map((q) => (dir ? esp(q) : q));
    const v = vira(A, B, k, 34), d = deP(v), det = clamp((k - 0.72) / 0.28);
    c.fillStyle = K.CR; c.fill(d);
    c.save(); c.clip(d);
    // sombra presa à forma: a mesma linha deslocada
    c.save(); c.translate(dir ? -46 * lerp(0.7, 1, k) : -40, lerp(-34, 6, k)); c.beginPath(); c.rect(-2000, -2000, 6000, 6000); c.clip(); const o = new Path2D(); o.rect(-2000, -2000, 6000, 6000); o.addPath(d); c.fillStyle = K.CE; c.fill(o, "evenodd"); c.restore();
    c.save(); c.globalAlpha = 0.6; c.fillStyle = G.leve; c.fill(d); c.restore();
    if (det > 0) {
      if (dir) { c.translate(1080, 0); c.scale(-1, 1); }
      const L = (s: string, cor: string) => { c.save(); c.globalAlpha = 1; mancha(c, s, cor); c.restore(); }, e = (p: P[], cor: string, l: number) => { const m = Math.max(2, Math.ceil(p.length * det)); traco(c, p.slice(0, m), cor, l); };
      e(curva([[262, 1130], [250, 1300], [262, 1500], [246, 1760], [250, 1960]], 12), K.CS, 7); // manga
      em(c, 330, 1010, det, 0, () => { c.translate(-330, -1010); L("M478,876 C446,930 440,1010 446,1100 C454,1240 480,1420 520,1560 L516,1470 C440,1360 372,1230 356,1120 L404,1086 L340,1060 C352,990 396,920 478,876Z", dir ? K.CS : K.CE); L("M478,876 C446,930 440,1010 446,1100 C454,1240 480,1420 520,1560 L512,1452 C462,1340 424,1210 414,1090 C410,1000 430,930 478,876Z", dir ? K.CE : K.CR); });
      if (!dir) { e([[306, 1330], [420, 1318]], K.CS, 9); em(c, 360, 1322, det, 0, () => { mancha(c, "M-34,0 L-30,-46 L-10,-22 L6,-58 L18,-20 L38,-40 L36,-2Z", K.VM); mancha(c, "M6,-58 L18,-20 L38,-40 L36,-2 L4,0Z", K.VE); }); }
      for (const y of [1620, 1760]) em(c, 486, y, det, 0, () => { c.beginPath(); c.arc(0, 0, 17, 0, 7); c.fillStyle = K.CS; c.fill(); c.beginPath(); c.arc(-3, -3, 12, 0, 7); c.fillStyle = K.CE; c.fill(); });
    }
    c.restore();
  };
  const camisa = (c: Ctx, dy: number) => { c.save(); c.translate(0, dy); mancha(c, "M430,1960 L430,900 L486,846 L594,846 L650,900 L650,1960Z", K.CR); mancha(c, "M540,850 L594,846 L650,900 L650,1960 L540,1960Z", K.CE); mancha(c, "M478,836 L540,900 L470,960 L446,890Z", K.CR); mancha(c, "M602,836 L540,900 L610,960 L634,890Z", K.CE); traco(c, [[478, 838], [540, 900], [470, 958]], K.CS, 5); traco(c, [[602, 838], [540, 900], [610, 958]], K.CS, 5); c.restore(); };

  // ---------- cachimbo de milho ----------
  const FORNILHO: P[] = [[-50, 60], [-58, 0], [-56, -58], [-50, -76], [-38, -82], [38, -82], [50, -76], [56, -58], [58, 0], [50, 60], [28, 78], [-28, 78]];
  const chaQ = quartos(CHAMINE.map(([x, y]) => [x, y + 131] as P)), forQ = quartos(FORNILHO);
  /** k 0 = chaminé; 1 = cachimbo. Origem no fornilho; a boquilha sai para a esquerda. */
  const cachimbo = (c: Ctx, x: number, y: number, e: number, g: number, k: number) => em(c, x, y, e, g, () => {
    const h = clamp((k - 0.4) / 0.6);
    if (h > 0) {
      const v = curva([[-30, 52], [-90, 44], [-150, 6], [-214, -26]], 12), m = Math.max(2, Math.ceil(v.length * SAI(h)));
      poli(c, fita(v.slice(0, m), (u) => lerp(30, 17, u)), K.V0); poli(c, fita(v.slice(0, m).map(([a, b]) => [a - 1, b - 6] as P), (u) => lerp(8, 4, u)), K.V2);
    }
    const f = vira(chaQ, forQ, k, 20), d = deP(f);
    c.fillStyle = mistura(K.V1, K.OU, k); c.fill(d); c.save(); c.clip(d);
    c.fillStyle = mistura("#0A211D", K.OE, k); c.fillRect(6, -400, 200, 800);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) { c.beginPath(); c.ellipse(-46 + j * 23 + (i % 2) * 11, -52 + i * 23, 6.5 * h, 8 * h, 0, 0, 7); c.fillStyle = j > 1 ? K.OU : K.OC; c.fill(); }
    c.fillStyle = mistura(K.OU, K.MD, k); c.fillRect(-60, lerp(-131, -90, k), 120, lerp(48, 20, k)); c.restore();
  });

  // ---------- chapéus (sem ninguém embaixo) ----------
  const CHAPEUS: ((c: Ctx) => void)[] = [
    (c) => { // cartola
      forma(c, "M-74,-22 L-84,-190 C-50,-206 50,-206 84,-190 L74,-22Z", K.V0, () => { mancha(c, "M8,-220 L100,-220 L100,0 L8,0Z", K.PT); mancha(c, "M-66,-180 L-46,-184 L-42,-60 L-60,-58Z", K.V2); mancha(c, "M-90,-66 L90,-66 L90,-26 L-90,-26Z", K.VM); mancha(c, "M8,-66 L90,-66 L90,-26 L8,-26Z", K.VE); });
      forma(c, "M-136,-36 C-110,-14 110,-14 136,-36 C146,-10 96,14 0,14 C-96,14 -146,-10 -136,-36Z", K.V1, () => { mancha(c, "M10,-60 L160,-60 L160,30 L10,30Z", K.V0); });
    },
    (c) => { // coco
      forma(c, "M-84,-20 C-92,-110 -50,-148 0,-148 C50,-148 92,-110 84,-20Z", K.MD, () => { mancha(c, "M10,-160 C40,-110 40,-60 24,0 L120,0 L120,-160Z", "#3D1F09"); mancha(c, "M-64,-90 C-56,-118 -36,-132 -16,-136 C-34,-116 -44,-92 -46,-68Z", K.MA); mancha(c, "M-100,-52 L100,-52 L100,-20 L-100,-20Z", K.PT); });
      forma(c, "M-124,-34 C-116,-10 116,-10 124,-34 C138,-24 118,14 0,14 C-118,14 -138,-24 -124,-34Z", K.MD, () => mancha(c, "M10,-60 L160,-60 L160,30 L10,30Z", "#3D1F09"));
    },
    (c) => { // chapéu de palha com fita
      forma(c, "M-78,-20 L-74,-92 C-40,-102 40,-102 74,-92 L78,-20Z", K.CR, () => { mancha(c, "M10,-120 L100,-120 L100,0 L10,0Z", K.CE); mancha(c, "M-90,-62 L90,-62 L90,-24 L-90,-24Z", K.VM); mancha(c, "M10,-62 L90,-62 L90,-24 L10,-24Z", K.VE); });
      forma(c, "M-148,-26 C-100,-38 100,-38 148,-26 C152,-4 90,10 0,10 C-90,10 -152,-4 -148,-26Z", K.CR, () => { mancha(c, "M10,-60 L160,-60 L160,30 L10,30Z", K.CE); });
    },
    (c) => { // chapéu de dama, com pluma
      forma(c, "M-70,-24 C-84,-90 -40,-120 4,-116 C52,-112 84,-80 72,-22Z", K.V2, () => { mancha(c, "M14,-130 C40,-80 36,-40 20,0 L110,0 L110,-130Z", K.V1); mancha(c, "M-90,-54 L90,-50 L90,-20 L-90,-22Z", K.OC); });
      forma(c, "M54,-40 C70,-120 40,-190 -30,-214 C-96,-232 -132,-190 -110,-156 C-90,-176 -60,-170 -40,-146 C-10,-112 10,-80 20,-36Z", K.CR, () => { mancha(c, "M54,-40 C50,-110 10,-170 -60,-196 C-10,-160 24,-100 24,-30Z", K.CE); });
      forma(c, "M-150,-10 C-120,-46 -60,-40 0,-32 C70,-24 120,-44 152,-20 C130,14 60,22 0,18 C-66,14 -120,18 -150,-10Z", K.V2, () => mancha(c, "M14,-60 L170,-60 L170,40 L14,40Z", K.V1));
    },
  ];
  const chapeu = (c: Ctx, i: number, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => CHAPEUS[i % 4](c));

  // ---------- redoma e coluna ----------
  const RED = { x: 540, base: 1330, r: 336, topo: 604 };
  const redomaP = (dy: number): P[] => { const { x, base, r, topo } = RED, v: P[] = []; for (let i = 0; i <= 12; i++) v.push([x - r, lerp(base, topo + r, i / 12) + dy]); for (let i = 1; i <= 24; i++) { const a = Math.PI + (i / 24) * (Math.PI / 2); v.push([x + Math.cos(a) * r, topo + r + Math.sin(a) * r + dy]); } return v; };
  const redoma = (c: Ctx, k: number, dy = 0, vidro = 1) => { // k: a linha desce da aranha até a base, dos dois lados
    const e = redomaP(dy).reverse(), m = Math.max(2, Math.ceil(e.length * k)), a = e.slice(0, m), b = a.map(([x, y]) => [1080 - x, y] as P);
    if (k > 0) { c.save(); c.globalAlpha = 0.13 * vidro; c.fillStyle = K.CR; c.fill(deP([...a, ...[...b].reverse()])); c.restore(); }
    traco(c, a, K.CR, 9); traco(c, b, K.CR, 9);
    const h = clamp((k - 0.8) / 0.2);
    if (h > 0) { c.save(); c.globalAlpha = 0.85; const u = RED.x - RED.r + 34, y0 = RED.topo + RED.r + dy; poli(c, fita(curva([[u + 40, y0 - 150], [u + 6, y0 - 60], [u, y0 + 60], [u, y0 + lerp(60, 230, h)]], 10), (s) => 20 * Math.sin(Math.PI * clamp(s * 0.96 + 0.02)) + 2), K.CR); c.restore(); }
  };
  const coluna = (c: Ctx, y: number) => { c.save(); c.translate(540, y);
    const b = (a: number, y0: number, h: number, e: string, d: string) => { c.fillStyle = e; c.fillRect(-a, y0, 2 * a, h); c.fillStyle = d; c.fillRect(a * 0.18, y0, a * 0.82, h); };
    b(384, 0, 34, K.CR, K.CE); b(350, 34, 40, K.V2, K.V1); b(300, 74, 26, K.OU, K.OE); b(250, 100, 1200, K.V1, K.V0);
    for (let i = 0; i < 7; i++) { c.fillStyle = i < 4 ? K.V0 : "#08201B"; c.fillRect(-222 + i * 66, 128, 26, 1200); if (i < 4) { c.fillStyle = K.V2; c.fillRect(-222 + i * 66 + 26, 128, 5, 1200); } }
    c.save(); c.globalAlpha = 0.5; c.fillStyle = G.escuro; c.fillRect(-250, 100, 500, 900); c.restore(); c.restore(); };
  /** Almofada de veludo com borlas. */
  const almofada = (c: Ctx, x: number, y: number, k: number, ap = 0) => em(c, x, y, k, 0, () => {
    const h = 1 - 0.18 * ap;
    c.scale(1, h);
    for (const s of [-1, 1]) { em(c, s * 330, 6, 1, 0, () => { mancha(c, "M-16,0 L16,0 L24,66 L-24,66Z", K.OU); mancha(c, s > 0 ? "M0,0 L16,0 L24,66 L0,66Z" : "M4,0 L16,0 L24,66 L4,66Z", K.OE); c.beginPath(); c.arc(0, -4, 20, 0, 7); c.fillStyle = K.OC; c.fill(); }); }
    const A = "M-330,0 C-300,-46 -170,-64 0,-64 C170,-64 300,-46 330,0 C300,52 170,78 0,78 C-170,78 -300,52 -330,0Z";
    forma(c, A, K.V2, () => { mancha(c, "M60,-80 C150,-30 140,40 40,100 L400,100 L400,-80Z", K.V1); manchaT(c, A, G.escuro, 0.5); mancha(c, "M-250,-14 C-200,-38 -120,-48 -40,-50 C-110,-34 -180,-18 -220,2Z", K.V3); });
    c.beginPath(); c.moveTo(-328, 2); c.bezierCurveTo(-200, 30, 200, 30, 328, 2); c.strokeStyle = K.OU; c.lineWidth = 7; c.stroke();
  });

  // ---------- mesa, gato, xícara ----------
  const PERNA = "M-46,0 L46,0 L46,34 L30,46 L30,74 C62,96 66,150 44,196 C34,218 30,240 30,262 L44,276 L44,300 L28,312 C24,380 20,440 22,480 L34,494 L34,520 L-34,520 L-34,494 L-22,480 C-20,440 -24,380 -28,312 L-44,300 L-44,276 L-30,262 C-30,240 -34,218 -44,196 C-66,150 -62,96 -30,74 L-30,46 L-46,34Z";
  const perna = (c: Ctx, x: number, y: number, h: number, k = 1) => { c.save(); c.translate(x, y); c.scale(k, h / 520); forma(c, PERNA, K.MA, () => { mancha(c, "M6,-10 L90,-10 L90,540 L6,540Z", K.MD); mancha(c, "M-40,100 C-34,90 -26,86 -20,88 C-32,110 -34,150 -26,190 C-44,160 -46,126 -40,100Z", K.OE); }); c.restore(); };
  const CORPO = "M-262,0 C-292,-64 -270,-150 -196,-198 C-120,-246 0,-250 86,-206 C150,-172 184,-110 190,-52 C194,-22 190,-6 184,0Z";
  const gatoQ = quartos(amostra(CORPO, 120));
  const gato = (c: Ctx, x: number, y: number, k: number, resp: number, some = 0) => em(c, x, y, k, 0, () => {
    // some: cabeça e patas recolhem para dentro do corpo quando ele vira copa
    forma(c, CORPO, K.V0, () => {
      for (const [a, b] of [[-150, 0], [-84, 6], [-16, 4], [52, -2]]) mancha(c, `M${a - 20},${-262 + b} C${a - 6},-196 ${a + 2},-170 ${a + 22},-140 C${a + 22},-176 ${a + 22},-210 ${a + 26},-262Z`, K.V2);
      mancha(c, "M-262,0 C-280,-90 -200,-140 -130,-112 C-60,-84 -50,-20 -60,6Z", K.V1); mancha(c, "M-236,-20 C-240,-70 -196,-104 -150,-96 C-190,-84 -210,-56 -212,-16Z", K.V2);
      manchaT(c, CORPO, G.verde, 0.35);
    });
    em(c, 150, -54, 1 - some, 0, () => {
      mancha(c, "M-86,54 C-90,34 -50,26 0,28 C50,28 96,32 96,54Z", K.V1); // patas
      const H = "M-88,-6 L-82,-100 L-38,-70 C-14,-78 18,-78 40,-70 L82,-102 L90,-8 C92,34 50,58 2,58 C-46,58 -90,34 -88,-6Z";
      forma(c, H, K.V0, () => { mancha(c, "M-74,-84 L-46,-62 L-68,-44Z M76,-86 L48,-62 L70,-44Z", K.VC); mancha(c, "M-10,-90 L0,-36 L10,-90Z M-34,-84 L-22,-46 L-16,-88Z M22,-88 L24,-46 L36,-84Z", K.V2); mancha(c, "M-46,60 C-40,20 40,20 48,60Z", K.V1); });
      c.strokeStyle = K.OC; c.lineWidth = 6; c.lineCap = "round"; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 36 + 1, -10, 17, 0.3, Math.PI - 0.3); c.stroke(); }
      mancha(c, "M-10,12 L12,12 L1,24Z", K.VC); c.lineWidth = 4.5; c.beginPath(); c.moveTo(1, 24); c.quadraticCurveTo(-8, 38, -20, 32); c.moveTo(1, 24); c.quadraticCurveTo(10, 38, 22, 32); c.stroke();
      c.strokeStyle = K.CR; c.lineWidth = 3; for (const s of [-1, 1]) for (const d of [-8, 4]) { c.beginPath(); c.moveTo(1 + s * 40, 20 + d * 0.4); c.lineTo(1 + s * 104, 14 + d * 2 + resp * 3); c.stroke(); }
    });
  });
  const XIC = "M0,-104 L76,-104 C80,-50 56,0 30,0 L-30,0 C-56,0 -80,-50 -76,-104 L0,-104Z", MAC = "M0,-64 C22,-92 84,-88 88,-22 C90,36 50,86 18,82 C8,80 -8,80 -18,82 C-50,86 -90,36 -88,-22 C-84,-88 -22,-92 0,-64Z";
  const xicQ = [amostra(XIC, 120).map(([x, y]) => [x, y + 52] as P)], macQ = [amostra(MAC, 120)];
  /** k 0 = xícara, 1 = maçã. */
  const maca = (c: Ctx, x: number, y: number, e: number, g: number, k = 1, oculos = 0) => em(c, x, y, e, g, () => {
    if (k < 1) em(c, 0, 0, 1 - k, 0, () => { c.beginPath(); c.arc(82, -6, 28, -1.7, 1.9); c.strokeStyle = K.VE; c.lineWidth = 15; c.stroke(); mancha(c, "M-118,50 L118,50 C104,70 60,74 0,74 C-60,74 -104,70 -118,50Z", K.CR); mancha(c, "M10,50 L118,50 C104,70 60,74 10,74Z", K.CE); });
    const d = deP(xicQ[0].map((v, i) => lp(v, macQ[0][i], k)));
    c.fillStyle = K.VM; c.fill(d); c.save(); c.clip(d); mancha(c, "M24,-120 C66,-60 60,40 -20,110 L140,120 L140,-120Z", K.VE); manchaT(c, "M-140,-140 L140,-140 L140,140 L-140,140Z", G.verm, 0.8); mancha(c, "M-66,-24 C-64,-52 -50,-68 -30,-70 C-46,-54 -52,-30 -50,-4 C-60,-8 -66,-16 -66,-24Z", K.VC); c.restore();
    if (k > 0) em(c, 0, -62, k, 0, () => { traco(c, curva([[0, 6], [4, -20], [16, -44]], 8), K.MD, 11); forma(c, "M8,-22 C30,-62 80,-64 104,-40 C80,-14 40,-6 8,-22Z", K.V3, () => mancha(c, "M8,-22 C40,-30 80,-36 104,-40 C80,-14 40,-6 8,-22Z", K.V2)); });
    if (oculos > 0) lente(c, 0, 0, oculos, 0);
  });

  // ---------- jardim ----------
  const COPA = "M-250,70 C-330,80 -390,10 -350,-60 C-390,-130 -320,-210 -240,-190 C-220,-270 -100,-300 -40,-250 C20,-310 150,-290 176,-216 C260,-240 350,-170 320,-90 C390,-50 360,60 270,66 C230,120 130,120 90,84 C40,126 -60,124 -96,82 C-140,120 -220,114 -250,70Z";
  const copaQ = quartos(amostra(COPA, 160));
  /** Corpo do gato → copa da árvore, nas coordenadas da tela. */
  const copa = (g: { x: number; y: number; k: number }, a: { x: number; y: number; k: number }, k: number) => vira(gatoQ.map((q) => q.map(([x, y]) => [g.x + x * g.k, g.y + y * g.k] as P)), copaQ.map((q) => q.map(([x, y]) => [a.x + x * a.k, a.y + y * a.k] as P)), k, 44);
  const lobos = (c: Ctx, cor: string, cor2: string) => { for (const [x, y, r] of [[-220, -70, 96], [-60, -160, 110], [130, -130, 92], [30, 10, 104], [230, -10, 74], [-170, 40, 64]]) { c.beginPath(); c.arc(x, y, r, 2.5, 5.6); c.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r * Math.cos(2.5), y + r * Math.sin(2.5)); c.fillStyle = y < -100 ? cor2 : cor; c.fill(); } };
  /** Cobra ao longo de uma linha; o começo é a cabeça. */
  const cobra = (c: Ctx, v: P[], larg: number, cab: number, cor: string, listra: string, oculos = true) => {
    poli(c, fita(v, (u) => larg * (u < 0.08 ? 0.9 : 1) * Math.pow(1 - u, 0.42) + 2), cor);
    if (cab < 1) { c.beginPath(); c.arc(v[0][0], v[0][1], larg * 0.45, 0, 7); c.fillStyle = listra || cor; c.fill(); }
    const n = Math.floor(v.length / 5);
    if (listra) for (let i = 2; i < n; i++) { const a = v[i * 5], b = v[Math.min(v.length - 1, i * 5 + 2)], u = (i * 5) / v.length, w = (larg * Math.pow(1 - u, 0.42)) / 2 - 1, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; poli(c, [[a[0] + nx * w, a[1] + ny * w], [b[0] + nx * w * 0.2, b[1] + ny * w * 0.2], [a[0] - nx * w, a[1] - ny * w], [a[0] - (b[0] - a[0]) * 0.6, a[1] - (b[1] - a[1]) * 0.6]], listra); }
    if (cab > 0) {
      const h = v[0], b = v[4], g = Math.atan2(h[1] - b[1], h[0] - b[0]);
      em(c, h[0], h[1], cab, g, () => {
        traco(c, [[60, 0], [92, 0], [108, -12]], K.VE, 5); traco(c, [[92, 0], [108, 12]], K.VE, 5);
        forma(c, "M-26,-24 C0,-40 44,-34 66,-10 C72,-2 72,4 66,12 C44,36 0,40 -26,24Z", cor, () => mancha(c, "M-40,4 L90,2 L90,60 L-40,60Z", listra || cor));
      });
      em(c, h[0], h[1], cab, g, () => { c.scale(1, Math.cos(g) < 0 ? -1 : 1); c.beginPath(); c.arc(26, -9, 7, 0, 7); c.fillStyle = K.PT; c.fill(); if (oculos) lente(c, 26, -8, 0.42, 0); });
    }
  };
  const grade = { larg: 26, ponta: (c: Ctx, x: number, y: number, k: number, cor = K.OU, cor2 = K.OE) => em(c, x, y, k, 0, () => { mancha(c, "M0,-96 L26,-40 L12,-6 L-12,-6 L-26,-40Z", cor); mancha(c, "M0,-96 L26,-40 L12,-6 L0,-6Z", cor2); mancha(c, "M-26,-8 L26,-8 L22,8 L-22,8Z", cor2); }) };

  // ---------- professor ----------
  const BECA = "M430,40 C330,70 200,100 120,190 C50,280 10,520 -20,1100 L1100,1100 C1070,520 1030,280 960,190 C880,100 750,70 650,40 L540,150Z";
  const beca = (c: Ctx, dy: number, fecha = 0, k = 1) => { c.save(); c.translate(540, dy); c.scale(k, k); c.translate(-540, 0);
    mancha(c, "M430,40 L540,-6 L650,40 L620,520 L460,520Z", K.CR); mancha(c, "M540,-6 L650,40 L620,520 L540,520Z", K.CE);
    forma(c, BECA, K.V0, () => {
      c.save(); c.globalAlpha = 0.55; c.fillStyle = G.verde; c.fillRect(-60, 0, 560, 1200); c.restore();
      c.save(); c.translate(540, 0); c.scale(Math.max(0.0001, 1 - fecha), 1); c.translate(-540, 0); mancha(c, "M430,30 L540,190 L540,1100 L390,1100 C400,700 370,300 430,30Z", K.OU); mancha(c, "M650,30 L540,190 L540,1100 L690,1100 C680,700 710,300 650,30Z", K.OE); c.restore();
      traco(c, curva([[230, 250], [210, 480], [240, 760], [200, 1100]], 10), K.V2, 7); traco(c, curva([[850, 250], [870, 480], [840, 760], [880, 1100]], 10), K.PT, 7);
      for (const y of [430, 540, 650]) for (const s of [-1, 1]) mancha(c, s < 0 ? `M70,${y} L236,${y - 14} L236,${y + 34} L64,${y + 50}Z` : `M1010,${y} L844,${y - 14} L844,${y + 34} L1016,${y + 50}Z`, s < 0 ? K.VM : K.VE);
    });
    c.restore(); };
  const MAO = "M-150,-52 C-110,-58 -70,-62 -40,-66 C-10,-94 28,-108 58,-102 C80,-97 80,-76 60,-70 C42,-65 32,-58 26,-48 L182,-45 C210,-44 210,-8 182,-8 L88,-4 C106,0 108,26 92,32 C102,40 100,62 82,66 C88,78 78,93 56,93 L-30,88 C-80,84 -120,66 -150,58Z";
  const luva = (c: Ctx, x: number, y: number, k: number, g: number, esq = false) => { c.save(); c.translate(x, y); c.rotate(g); c.scale(esq ? -k : k, k);
    c.fillStyle = K.V0; c.fillRect(-1400, -70, 1230, 146); c.fillStyle = K.PT; c.fillRect(-1400, 14, 1230, 62);
    forma(c, "M-200,-68 L-146,-62 L-146,68 L-200,74Z", K.CR, () => mancha(c, "M-210,20 L-140,20 L-140,90 L-210,90Z", K.CE));
    forma(c, MAO, K.CR, () => { mancha(c, "M-160,30 C-80,56 0,50 96,14 L110,110 L-160,110Z", K.CE); mancha(c, "M30,-22 L206,-22 L206,0 L30,0Z", K.CE); });
    for (const v of [[[92, -4], [28, -2]], [[94, 32], [34, 33]], [[84, 66], [34, 65]], [[26, -48], [8, -30]]] as P[][]) traco(c, v, K.CS, 5.5);
    for (const d of [-20, 0, 20]) traco(c, [[-108, d - 6], [-62, d - 12]], K.CS, 4.5);
    c.restore(); };

  // ---------- fogos ----------
  const fogo = (c: Ctx, x: number, y: number, R: number, k: number, sem: number, cores: string[]) => {
    if (k <= 0 || k >= 1) return;
    const r = sorteio(sem), n = 14, r1 = R * SAI(clamp(k * 1.25)), r0 = R * SAI(clamp(k * 1.25)) * lerp(0.12, 0.99, clamp((k - 0.12) / 0.88) ** 1.3), cai = 60 * k * k;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI + sem, l = i % 2 ? 0.66 : 1, u: P = [Math.cos(a), Math.sin(a)], v: P = [-u[1], u[0]], w = (i % 2 ? 9 : 13) * (1 - k * 0.72) * (R / 230), A = r0 * l, B = r1 * l, m = lerp(A, B, 0.72);
      const p = (d: number, e: number): P => [x + u[0] * d + v[0] * e, y + u[1] * d + v[1] * e + cai];
      poli(c, [p(A, 0), p(m, w), p(B, 0), p(m, -w)], cores[i % cores.length]); poli(c, [p(A, 0), p(m, w), p(B, 0)], cores[(i + 1) % cores.length]);
    }
    for (let i = 0; i < 18; i++) { const a = r() * 6.28, d = r1 * (0.75 + r() * 0.5), s = (3 + r() * 7) * (1 - k); c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d + cai * 1.6, s, 0, 7); c.fillStyle = cores[i % cores.length]; c.fill(); }
  };

  return { aranha, lente, teia, rede, chamine, cabine, meioPaleto, camisa, cachimbo, chapeu, redoma, RED, coluna, almofada, perna, gato, maca, copa, lobos, cobra, grade, beca, luva, fogo, via };
};
