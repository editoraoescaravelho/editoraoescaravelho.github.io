import { C, type Ctx, type P, ladrilho, poli, sorteio, tela } from "./base";

// Praga em três planos, desenhada uma vez: morro do Castelo com São Vito (esquerda) e as torres gêmeas de Týn (direita)
// ao fundo; casario irregular no meio; Ponte Carlos com estátuas e a torre da ponte na frente.
export const PX = -260, PY = 960, PW = 1600, PH = 1100;

export const desenhaPraga = () => {
  const grao = ladrilho(C.CB, 900, 5, 0.32), graoL = ladrilho(C.BD, 420, 6, 0.3);
  const camada = (f: (c: Ctx) => void) => {
    const [cv, c] = tela(PW, PH);
    c.translate(-PX, -PY);
    f(c);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = grao;
    c.fillRect(PX, PY, PW, PH);
    return cv;
  };
  const janela = (c: Ctx, x: number, y: number, w: number, h: number, acesa = true) => {
    c.fillStyle = acesa ? C.OR : C.N3;
    c.fillRect(x, y, w, h);
  };
  const ret = (c: Ctx, x: number, y: number, w: number, col: string, col2: string, base = 2060) => {
    poli(c, [[x, y], [x + w / 2, y], [x + w / 2, base], [x, base]], col, 0.8);
    poli(c, [[x + w / 2, y], [x + w, y], [x + w, base], [x + w / 2, base]], col2, 0.8);
  };
  const agulha = (c: Ctx, x: number, y: number, w: number, topo: number, col: string, col2: string) => {
    poli(c, [[x - w / 2, y], [x, topo], [x, y]], col, 0.8);
    poli(c, [[x, y], [x, topo], [x + w / 2, y]], col2, 0.8);
  };

  const fundo = camada((c) => {
    const A = C.PU, B = C.PU2;
    // morro e palácio do Castelo
    poli(c, [[-260, 1330], [-90, 1290], [60, 1262], [250, 1270], [330, 1330], [470, 1420], [470, 2060], [-260, 2060]], A);
    poli(c, [[-260, 1262], [-60, 1250], [-60, 1330], [-260, 1345]], B);
    for (let i = 0; i < 9; i++) janela(c, -250 + i * 22, 1282, 9, 16, i % 3 !== 1);
    // São Vito: nave, duas agulhas do oeste, torre principal com cúpula
    poli(c, [[40, 1210], [58, 1172], [196, 1172], [214, 1210], [214, 1300], [40, 1300]], C.N2);
    for (let i = 0; i < 5; i++) { agulha(c, 66 + i * 30, 1174, 9, 1142, C.NV, C.N2); janela(c, 60 + i * 30, 1226, 11, 38, i !== 3); }
    for (const x of [18, 58]) { ret(c, x - 17, 1150, 34, C.NV, C.N2, 1310); agulha(c, x, 1152, 38, 1010, C.NV, C.N2); agulha(c, x - 17, 1152, 9, 1108, C.NV, C.N2); agulha(c, x + 17, 1152, 9, 1108, C.NV, C.N2); janela(c, x - 6, 1176, 12, 44); }
    ret(c, 128, 1108, 54, C.NV, C.N2, 1310);
    poli(c, [[122, 1110], [130, 1074], [146, 1056], [150, 1034], [155, 1034], [155, 1110]], C.NV); poli(c, [[155, 1110], [155, 1034], [160, 1034], [164, 1056], [180, 1074], [188, 1110]], C.N2);
    agulha(c, 155, 1036, 12, 972, C.NV, C.N2); agulha(c, 128, 1110, 10, 1066, C.NV, C.N2); agulha(c, 182, 1110, 10, 1066, C.NV, C.N2);
    janela(c, 147, 1130, 16, 46);
    // Týn: duas torres com coroa de agulhas, a da direita um pouco mais larga
    poli(c, [[850, 1290], [905, 1200], [960, 1290], [960, 2060], [850, 2060]], C.N2);
    janela(c, 896, 1262, 18, 50);
    for (const [x, w, y] of [[846, 52, 1180], [968, 60, 1170]] as const) {
      ret(c, x - w / 2, y, w, C.NV, C.N2);
      poli(c, [[x - w / 2 - 5, y], [x - 8, y - 104], [x, y - 104], [x, y]], C.NV, 0.8); poli(c, [[x, y], [x, y - 104], [x + 8, y - 104], [x + w / 2 + 5, y]], C.N2, 0.8);
      agulha(c, x, y - 100, 16, y - 172, C.NV, C.N2);
      for (const s of [-1, 1]) { agulha(c, x + s * (w / 2 + 3), y + 4, 13, y - 74, C.NV, C.N2); agulha(c, x + s * 19, y - 50, 10, y - 122, C.NV, C.N2); }
      janela(c, x - 7, y + 26, 14, 48); janela(c, x - 7, y + 108, 14, 40, x > 900);
    }
    poli(c, [[1010, 1350], [1070, 1300], [1340, 1290], [1340, 2060], [1010, 2060]], A);
    // colina onde o pedestal assenta
    poli(c, [[240, 1322], [380, 1366], [560, 1376], [720, 1362], [860, 1326], [1010, 1360], [1010, 2060], [240, 2060]], A);
  });

  const casa = (c: Ctx, x: number, w: number, y: number, tel: number, tipo: string, A: string, B: string, r: () => number) => {
    const m = x + w * 0.56;
    if (tipo === "duas") { // telhado de duas águas de frente
      poli(c, [[x, y], [m, y - tel], [m, 2060], [x, 2060]], A, 0.8); poli(c, [[m, y - tel], [x + w, y], [x + w, 2060], [m, 2060]], B, 0.8);
    } else if (tipo === "lado") { // telhado comprido visto de lado
      poli(c, [[x, y], [x + w, y], [x + w, 2060], [x, 2060]], A); poli(c, [[x - 6, y], [x + w * 0.12, y - tel], [x + w * 0.88, y - tel], [x + w + 6, y]], B);
      poli(c, [[x + w * 0.24, y - tel * 0.25], [x + w * 0.31, y - tel * 0.72], [x + w * 0.38, y - tel * 0.25]], A); janela(c, x + w * 0.29, y - tel * 0.44, w * 0.04, tel * 0.19);
    } else if (tipo === "degraus") {
      const q: P[] = [[x, 2060], [x, y]]; const n = 4;
      for (let i = 0; i < n; i++) q.push([x + (w / 2) * (i / n), y - tel * ((i + 1) / n)], [x + (w / 2) * ((i + 1) / n), y - tel * ((i + 1) / n)]);
      for (let i = n - 1; i >= 0; i--) q.push([x + w - (w / 2) * (i / n), y - tel * ((i + 1) / n)], [x + w - (w / 2) * (i / n), y - tel * (i / n)]);
      q.push([x + w, 2060]); poli(c, q, A);
    } else { // mansarda
      poli(c, [[x, y], [x + w, y], [x + w, 2060], [x, 2060]], A); poli(c, [[x - 4, y], [x + w * 0.1, y - tel * 0.7], [x + w * 0.3, y - tel], [x + w * 0.7, y - tel], [x + w * 0.9, y - tel * 0.7], [x + w + 4, y]], B);
    }
    if (r() > 0.4) { const cx = x + w * (0.18 + r() * 0.12); poli(c, [[cx, y - tel * 0.95], [cx + 13, y - tel * 0.95], [cx + 13, y], [cx, y]], B); poli(c, [[cx - 3, y - tel * 0.95 - 7], [cx + 16, y - tel * 0.95 - 7], [cx + 16, y - tel * 0.95], [cx - 3, y - tel * 0.95]], A); }
    const nc = Math.max(2, Math.round(w / 44)), alto = 22 + r() * 12, passo = 58 + r() * 18;
    for (let j = 0; j < 7; j++) for (let k = 0; k < nc; k++) janela(c, x + (w * (k + 0.5)) / nc - 7, y + 22 + j * passo, 14, alto, r() > 0.42);
  };

  const meio = camada((c) => {
    const r = sorteio(21), T = ["duas", "lado", "degraus", "mansarda"];
    const L: [number, number, number, number, number][] = [[-260, 120, 1420, 60, 1], [-150, 92, 1478, 84, 0], [-64, 150, 1408, 74, 3], [78, 84, 1452, 96, 0], [154, 172, 1500, 70, 1], [318, 78, 1428, 72, 2], [392, 128, 1482, 92, 0], [512, 188, 1520, 66, 1], [692, 88, 1440, 100, 0], [774, 104, 1498, 58, 2], [872, 142, 1416, 78, 3], [1008, 86, 1482, 92, 0], [1088, 160, 1440, 64, 1], [1240, 120, 1480, 70, 0]];
    for (const [x, w, y, h, k] of L) casa(c, x, w, y, h, T[k], r() > 0.5 ? C.PU : "#39374C", C.PU2, r);
  });

  const frente = camada((c) => {
    const r = sorteio(33);
    casa(c, -250, 150, 1640, 88, "duas", C.NV, C.N2, r); casa(c, -106, 200, 1682, 66, "lado", C.N3, C.N2, r); casa(c, 88, 96, 1620, 104, "duas", C.NV, C.N2, r);
    // torre da ponte: telhado íngreme com quatro torreões
    ret(c, 838, 1560, 118, C.NV, C.N2);
    poli(c, [[830, 1562], [874, 1452], [897, 1452], [897, 1562]], C.NV); poli(c, [[897, 1562], [897, 1452], [920, 1452], [964, 1562]], C.N2);
    for (const x of [840, 954]) { ret(c, x - 12, 1530, 24, C.NV, C.N2, 1600); agulha(c, x, 1532, 30, 1444, C.NV, C.N2); }
    for (const x of [876, 918]) agulha(c, x, 1456, 9, 1420, C.NV, C.N2);
    janela(c, 884, 1600, 26, 62); janela(c, 858, 1700, 16, 34); janela(c, 920, 1700, 16, 34, false);
    casa(c, 968, 134, 1636, 92, "duas", C.NV, C.N2, r); casa(c, 1096, 240, 1690, 70, "lado", C.N3, C.N2, r);
    // Ponte Carlos: tabuleiro, arcos e estátuas
    poli(c, [[184, 1742], [838, 1742], [838, 2060], [184, 2060]], C.NV);
    c.fillStyle = C.CB; c.fillRect(184, 1742, 654, 5);
    for (let i = 0; i < 4; i++) {
      const x = 268 + i * 162;
      c.beginPath(); c.moveTo(x - 60, 2060); c.lineTo(x - 60, 1868); c.arc(x, 1868, 60, Math.PI, 0); c.lineTo(x + 60, 2060); c.closePath(); c.fillStyle = C.PU; c.fill();
      c.beginPath(); c.moveTo(x - 60, 2060); c.lineTo(x - 60, 1868); c.arc(x, 1868, 60, Math.PI, Math.PI * 1.5); c.lineTo(x, 2060); c.closePath(); c.fillStyle = "#39374C"; c.fill();
    }
    for (let i = 0; i < 5; i++) {
      const x = 196 + i * 158 - (i === 4 ? 14 : 0), h = 62 + (i % 2) * 12;
      poli(c, [[x - 15, 1744], [x - 13, 1718], [x + 13, 1718], [x + 15, 1744]], C.N2);
      poli(c, [[x - 11, 1720], [x - 9, 1720 - h * 0.62], [x - 3, 1720 - h * 0.74], [x + 4, 1720 - h * 0.74], [x + 10, 1720 - h * 0.6], [x + 12, 1720]], C.NV);
      c.beginPath(); c.arc(x, 1720 - h * 0.85, 6.5, 0, 7); c.fillStyle = C.NV; c.fill();
      if (i % 2) { c.fillStyle = C.NV; c.fillRect(x + 11, 1720 - h * 1.15, 3, h * 1.1); c.fillRect(x + 5, 1720 - h * 1.02, 15, 3); }
    }
    c.save(); c.globalCompositeOperation = "source-atop"; c.fillStyle = graoL; c.fillRect(184, 1742, 654, 320); c.restore();
  });
  return [fundo, meio, frente];
};
