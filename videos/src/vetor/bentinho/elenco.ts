import { type Ctx, type P, circ, clamp, lerp, lp, poli } from "../../anuncios/krakatit/base";
import { amostra, curva, deP, em, fita, mancha, traco, via } from "../classico/kit";
import { J, type Pontos, tinta } from "../julgamento/cores";

export const ROUPA = { casaco: "#3A1A1C", casacoS: "#200E10", lapela: "#552A2A", calca: "#6B4A3C", calcaS: "#47302A", colete: J.LA, coleteS: J.LE, gravata: J.V3, luva: J.PB, luvaS: J.PE };

// O elenco do episódio 1. Rosto de frente: metade na luz, metade na sombra, e a linha do nariz é a divisa.
export const criaElenco = (G: Pontos) => {
  /** Rosto do Bentinho de frente, origem no queixo. olho: 0 fechado a 1 aberto; ox: para onde olha. */
  const bentinho = (c: Ctx, { olho = 1, ox = 0, sobe = 0, oculos = false } = {}) => {
    tinta(c, "M-30,-24 L30,-24 L32,34 L-32,34Z", J.PELS);
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); tinta(c, "M-56,-98 C-72,-104 -76,-84 -70,-70 C-66,-58 -58,-56 -54,-62Z", s > 0 ? J.PELE : J.PELS, [`M-58,-88 C-68,-92 -68,-76 -60,-68Z`, s > 0 ? J.PELS : "#8E5638"]); c.restore(); }
    tinta(c, "M-59,-110 C-63,-70 -57,-36 -36,-12 C-20,6 20,6 36,-12 C57,-36 63,-70 59,-110 C56,-168 -56,-168 -59,-110Z", J.PELE, ["M6,-176 C2,-130 1,-112 3,-100 C8,-84 14,-74 17,-64 C16,-54 8,-55 1,-54 C6,-46 8,-30 5,12 L80,12 L80,-176Z", J.PELS, G.latao], ["M-50,-92 C-52,-60 -46,-40 -32,-24 C-40,-46 -44,-66 -44,-92Z", J.PELE2]);
    // olhos
    for (const s of [-1, 1]) {
      const p = via(s < 0 ? "M-45,-87 C-37,-99 -21,-99 -11,-86 C-20,-79 -36,-79 -45,-87Z" : "M45,-87 C37,-99 21,-99 11,-86 C20,-79 36,-79 45,-87Z");
      if (olho > 0.05) { c.save(); c.translate(0, -87); c.scale(1, clamp(olho)); c.translate(0, 87); c.fillStyle = s < 0 ? J.PB : J.PE; c.fill(p); c.save(); c.clip(p); circ(c, s * 27 + ox * 7, -89, 7.6, J.CAB); circ(c, s * 27 + ox * 7 - 2.4, -92, 2.2, J.PB); c.restore(); c.restore(); }
      c.beginPath(); const y = -87 - 9.5 * clamp(olho), m = s * 28; c.moveTo(s * 48, -87); c.quadraticCurveTo(m, 2 * y + 87 + (olho < 0.3 ? 14 : 0), s * 9, -85); c.strokeStyle = J.CAB; c.lineWidth = 4.4; c.lineCap = "round"; c.stroke();
      c.save(); c.scale(s, 1); c.translate(0, -sobe * 8); mancha(c, "M-52,-103 C-42,-117 -22,-116 -8,-106 C-10,-101 -14,-101 -18,-102 C-30,-106 -42,-105 -52,-103Z", J.CAB); c.restore();
    }
    // bigode e boca
    mancha(c, "M-15,-27 C-6,-22 6,-22 15,-27 C8,-17 -8,-17 -15,-27Z", "#7E3B2E");
    tinta(c, "M0,-46 C-8,-55 -24,-52 -34,-42 C-42,-35 -50,-36 -56,-43 C-57,-28 -46,-20 -32,-23 C-18,-26 -8,-33 0,-36 C8,-33 18,-26 32,-23 C46,-20 57,-28 56,-43 C50,-36 42,-35 34,-42 C24,-52 8,-55 0,-46Z", J.CABL, ["M0,-60 L70,-60 L70,-10 L0,-10Z", J.CAB], ["M-8,-47 C-20,-50 -32,-40 -42,-33 C-30,-33 -18,-40 -8,-43Z", "#7A4431"]);
    // cabelo com risca do lado e suíças
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); mancha(c, "M-62,-112 L-49,-108 C-50,-84 -51,-66 -55,-46 C-61,-60 -64,-84 -62,-112Z", s > 0 ? J.CABL : J.CAB); c.restore(); }
    tinta(c, "M-62,-92 C-78,-140 -66,-186 -26,-194 C-10,-204 60,-206 74,-158 C80,-136 70,-108 62,-92 C62,-112 56,-128 42,-138 C14,-134 -14,-142 -30,-158 C-34,-142 -52,-134 -54,-116 C-56,-106 -58,-98 -62,-92Z", J.CABL, ["M14,-210 L90,-210 L90,-80 L40,-80 C48,-110 40,-130 10,-140 C20,-160 24,-180 14,-210Z", J.CAB, G.escuro], ["M-24,-184 C0,-196 34,-194 52,-178 C30,-184 4,-182 -18,-170Z", "#7A4431"]);
    c.beginPath(); c.moveTo(-30, -158); c.quadraticCurveTo(-34, -178, -28, -193); c.strokeStyle = J.PELS; c.lineWidth = 3; c.stroke();
    if (oculos) for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 28, -88, 23, 0, 7); c.strokeStyle = s < 0 ? J.LC : J.LA; c.lineWidth = 4; c.stroke(); }
  };

  // ---------- o perfil que é de duas mulheres (olha para a direita; origem perto da orelha, 270 de altura) ----------
  const PERFIL = "M20,-200 C60,-204 88,-186 98,-156 C104,-140 105,-126 102,-114 C100,-107 101,-101 105,-94 C112,-82 122,-68 126,-57 C128,-49 122,-44 112,-42 C108,-41 107,-36 109,-31 C116,-27 120,-21 118,-15 C115,-10 109,-8 106,-7 C111,-5 116,0 114,7 C111,14 105,16 102,20 C100,27 108,35 106,47 C103,61 92,69 78,68 C58,66 40,56 26,44 C22,70 24,100 34,140 L-60,150 C-54,90 -60,40 -62,0 C-70,-80 -60,-190 20,-200Z";
  /** Pontos do rosto que as duas têm iguais: testa, nariz, boca, queixo. */
  const MARCOS: P[] = [[102, -140], [126, -54], [117, -10], [105, 50]];
  type Tons = { pele: string; pels: string; pele2: string; cab: string; cabS: string; cabL: string; boca: string; olho: string; vest: string; vestS: string; vestL: string; gola: string; golaS: string };
  const VIVA: Tons = { pele: J.PELE, pels: J.PELS, pele2: J.PELE2, cab: "#3A1C17", cabS: J.CAB, cabL: "#6B3A2C", boca: "#A8383F", olho: J.CAB, vest: J.LA, vestS: J.LE, vestL: J.LC, gola: J.PB, golaS: J.PE };
  const SEPIA: Tons = { pele: "#EAD3A6", pels: "#C09C68", pele2: "#F6E6C4", cab: "#6E4A2C", cabS: "#4F3220", cabL: "#94693F", boca: "#A4774B", olho: "#4F3220", vest: "#8E6A42", vestS: "#694A2C", vestL: "#AE8656", gola: "#F1E0BC", golaS: "#CDAE7C" };
  const tranca = (c: Ctx, v: P[], larg: number, T: Tons) => { // gomos que se cruzam
    const n = Math.max(4, Math.round(v.length / 3.4));
    for (let i = 0; i < n; i++) {
      const j = Math.round((i / n) * (v.length - 2)), p = v[j], q = v[j + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]), w = larg * (1 - 0.35 * (i / n));
      em(c, p[0], p[1], w / 40, a, () => { mancha(c, "M-14,-4 C0,-34 34,-34 46,-8 C36,8 8,10 -14,-4Z", T.cab); mancha(c, "M-14,4 C0,34 34,34 46,8 C36,-8 8,-10 -14,4Z", T.cabS); traco(c, [[2, -16], [30, -20]], T.cabL, 4); });
    }
    const f = v[v.length - 1], g = v[v.length - 3], a = Math.atan2(f[1] - g[1], f[0] - g[0]);
    em(c, f[0], f[1], larg / 40, a, () => { mancha(c, "M4,-16 C30,-26 60,-14 78,2 C58,18 30,24 4,16Z", T.cabS); poli(c, [[-6, -20], [10, -20], [10, 20], [-6, 20]], T.vest === J.LA ? J.V3 : T.vestS); });
  };
  /** viva: Capitu; senão, a mulher do retrato. O rosto é o mesmo traçado. */
  const mulher = (c: Ctx, viva: boolean, { olho = 1, corpo = true } = {}) => {
    const T = viva ? VIVA : SEPIA;
    if (!viva) tinta(c, "M-60,-210 C-120,-236 -150,-196 -132,-160 C-160,-140 -150,-92 -112,-92 L-60,-130Z", T.cab, ["M-160,-150 C-120,-150 -90,-130 -60,-140 L-60,-60 L-180,-60Z", T.cabS, G.escuro]);
    else tranca(c, curva([[-92, -40], [-128, 20], [-136, 90], [-118, 170], [-104, 260]], 9), 40, T);
    if (corpo) {
      tinta(c, "M-60,112 C-64,140 -130,152 -182,190 C-226,228 -236,300 -240,1100 L196,1100 C190,310 156,220 110,182 C84,160 46,152 34,122Z", T.vest, ["M-60,112 C-20,200 20,260 30,1110 L-260,1110 L-260,180Z", T.vestS, G.latao], ["M96,176 C140,214 166,280 176,1100 L150,1100 C140,300 120,220 80,176Z", T.vestL]);
    }
    tinta(c, PERFIL, T.pele, ["M26,44 C40,56 58,66 80,69 C58,82 40,96 36,150 L-70,160 L-70,-40 C-40,0 0,20 26,44Z", T.pels, G.latao], ["M86,-150 C92,-120 88,-100 92,-84 C98,-66 100,-50 96,-36 C104,-52 110,-66 104,-88 C98,-100 100,-130 92,-156Z", T.pele2]);
    c.save(); c.globalAlpha = 0.5; mancha(c, "M40,-46 C56,-60 84,-54 88,-36 C84,-20 58,-14 44,-24 C36,-30 34,-38 40,-46Z", T.pels); c.restore();
    mancha(c, "M108,-31 C116,-27 120,-21 118,-15 C113,-9 102,-7 88,-8 C96,-14 101,-22 108,-31Z", T.boca); mancha(c, "M88,-8 C102,-7 110,-5 114,6 C107,14 96,8 88,-8Z", viva ? "#BF5457" : "#B78B5C");
    mancha(c, "M106,-48 C111,-54 119,-52 119,-47 C115,-44 110,-44 106,-48Z", T.pels);
    if (olho > 0.1) { const p = via("M60,-105 C68,-117 84,-115 91,-103 C84,-95 70,-95 60,-105Z"); c.save(); c.translate(0, -104 * (1 - olho)); c.scale(1, olho); c.fillStyle = T.gola; c.fill(p); c.clip(p); circ(c, 82, -105, 8, T.olho); circ(c, 80, -108, 2.4, T.gola); c.restore(); }
    traco(c, curva([[56, -103], [66, -104 - 10 * olho], [80, -104 - 10 * olho], [92, -102], [99, -107]], 6), T.olho, 5); traco(c, curva([[60, -118], [72, -124], [88, -118]], 6), T.pels, 3);
    mancha(c, "M52,-130 C68,-144 88,-142 100,-130 C88,-135 68,-135 52,-130Z", T.cab);
    // orelha e brinco
    mancha(c, "M-12,-96 C0,-110 18,-102 16,-82 C14,-66 4,-52 -4,-56 C-14,-64 -16,-84 -12,-96Z", T.pele); traco(c, curva([[-4, -94], [8, -94], [8, -78], [0, -70]], 6), T.pels, 4);
    circ(c, 0, -44, 7, viva ? J.V3 : T.vestL); circ(c, -2, -46, 2.6, viva ? J.V4 : T.gola);
    // cabelo
    tinta(c, "M99,-154 C86,-208 40,-236 -10,-232 C-84,-226 -122,-170 -114,-104 C-108,-56 -88,-22 -58,-6 C-38,-2 -24,-16 -20,-38 C-18,-62 -16,-78 -12,-94 C-2,-114 18,-104 24,-112 C44,-134 74,-134 99,-154Z", T.cab, ["M-120,-130 C-80,-110 -50,-90 -20,-92 C-20,-60 -20,-30 -50,10 L-140,10Z", T.cabS, G.escuro], ["M88,-164 C60,-190 10,-204 -36,-186 C0,-196 40,-180 62,-154 C72,-154 80,-158 88,-164Z", T.cabL]);
    traco(c, curva([[92, -158], [50, -150], [6, -128], [-34, -116], [-86, -122]], 8), T.cabS, 4); traco(c, curva([[60, -196], [20, -174], [-30, -160], [-92, -166]], 8), T.cabS, 3.5);
    if (viva) { for (const [x, y] of [[-66, -26]] as P[]) em(c, x, y, 1, 0.5, () => { mancha(c, "M0,0 C-18,-26 -50,-26 -54,-6 C-50,14 -20,14 0,0Z", J.V3); mancha(c, "M0,0 C-10,24 -8,52 10,60 C26,52 20,20 0,0Z", J.V2); circ(c, 0, 0, 9, J.V4); }); }
    else { for (let i = 0; i < 3; i++) { const x = -30 - i * 17; traco(c, curva(Array.from({ length: 8 }, (_, j) => [x + (j % 2 ? 9 : -9), -24 + j * 13] as P), 6), i % 2 ? T.cab : T.cabS, 11); } poli(c, [[-70, -214], [-108, -214], [-116, -250], [-100, -232], [-92, -256], [-82, -232], [-66, -250]], T.vestL); }
    if (corpo) { tinta(c, "M-64,108 C-40,128 10,132 38,116 C52,132 58,146 54,160 C20,176 -40,172 -78,150 C-80,134 -74,118 -64,108Z", T.gola, ["M-80,100 C-50,150 0,160 60,150 L60,180 L-90,180Z", T.golaS]); for (let i = 0; i < 6; i++) circ(c, -62 + i * 22, 158 + 8 * Math.sin((i / 5) * Math.PI), 9, i < 3 ? T.golaS : T.gola); em(c, 30, 146, 1, 0, () => { circ(c, 0, 0, 13, J.LE); circ(c, -1, -1, 8, viva ? J.V3 : T.vestL); }); }
  };

  // ---------- o menino à mesa e a sombra do amigo: o mesmo gesto, a mesma linha ----------
  const MEN = "M-200,330 C-190,200 -120,150 -52,112 C-56,60 -108,30 -114,-60 C-120,-160 -60,-212 10,-210 C70,-208 100,-176 100,-140 C101,-126 98,-116 96,-108 C100,-96 114,-84 116,-74 C117,-66 106,-62 99,-62 C101,-56 109,-52 107,-46 C105,-42 100,-40 97,-38 C102,-34 104,-28 100,-22 C96,-18 95,-14 94,-6 C92,8 76,14 62,12 C44,10 30,4 24,-2 C22,40 28,90 44,112 C100,140 150,200 160,330Z";
  const AMI = "M-270,330 C-258,190 -170,136 -74,100 C-72,40 -112,14 -122,-70 C-130,-192 -70,-250 8,-244 C48,-264 126,-250 124,-198 C124,-178 110,-168 106,-152 C108,-134 102,-124 101,-114 C110,-98 134,-74 136,-62 C137,-52 122,-48 113,-47 C118,-40 138,-36 142,-24 C134,-18 116,-20 111,-16 C118,-10 120,-2 113,4 C111,10 121,18 119,30 C115,50 92,58 72,54 C50,50 40,40 32,30 C32,60 42,84 64,98 C160,132 216,200 226,330Z";
  let am: P[] | null = null, bm: P[] | null = null;
  const sombraP = (k: number) => { am ??= amostra(MEN, 220); bm ??= amostra(AMI, 220); return am.map((p, i) => lp(p, bm![i], k)); };
  /** braço que leva a colher do prato (u = 0) à boca (u = 1). */
  const braco = (c: Ctx, u: number, larg: number, cor: string, mao: string, colher: string, punho?: string, corS?: string, dy = -34) => {
    const b: P = [lerp(236, 168, u), lerp(300, 82, u)], cot: P = [lerp(150, 202, u), lerp(318, 244, u)], v = curva([[62, 184], [lerp(98, 128, u), lerp(256, 236, u)], cot, lp(cot, b, 0.6), b], 8), a = Math.atan2(b[1] - cot[1], b[0] - cot[0]);
    const pt: P = [lerp(262, 122, u), lerp(326, dy, u)];
    traco(c, [[b[0] + 6, b[1] + 10], lp(b, pt, 0.55), pt], colher, 8); em(c, pt[0], pt[1], 1, Math.atan2(pt[1] - b[1], pt[0] - b[0]), () => { c.beginPath(); c.ellipse(4, 0, 22, 11, 0, 0, 7); c.fillStyle = colher; c.fill(); });
    c.fillStyle = cor; c.fill(deP(fita(v, (q) => lerp(larg, larg * 0.62, q)))); if (corS) { c.fillStyle = corS; c.fill(deP(fita(v.map(([x, y]) => [x + 9, y + 8] as P), (q) => lerp(larg * 0.5, larg * 0.3, q)))); }
    em(c, b[0], b[1], larg / 62, a, () => { if (punho) poli(c, [[-16, -23], [2, -22], [2, 22], [-16, 23]], punho); mancha(c, "M0,-19 C14,-28 36,-26 42,-10 C46,4 40,20 26,23 C14,25 4,22 0,18Z", mao); if (punho) { traco(c, [[20, -12], [40, -8]], J.PELS, 3); traco(c, [[20, 0], [42, 2]], J.PELS, 3); } });
  };
  const menino = (c: Ctx, u: number, olho = 1) => {
    tinta(c, "M-200,360 C-190,220 -130,164 -56,130 L40,126 C104,150 150,214 160,360Z", J.V3, ["M-20,120 C0,200 10,280 6,370 L-220,370 L-210,150Z", J.V2, G.escuro], ["M60,138 C112,166 136,240 142,360 L118,360 C112,250 90,180 40,140Z", J.V4]);
    c.save(); c.translate(0, 34); tinta(c, "M-54,-30 L26,-12 C24,30 28,70 42,100 L-60,110Z", J.PELS);
    tinta(c, "M10,-196 C66,-198 98,-172 99,-140 C100,-126 97,-116 95,-108 C99,-96 113,-84 115,-74 C116,-66 105,-62 98,-62 C100,-56 108,-52 106,-46 C104,-42 99,-40 96,-38 C101,-34 103,-28 99,-22 C95,-18 94,-14 93,-6 C91,8 75,14 61,12 C40,10 0,0 -30,-20 C-80,-60 -70,-190 10,-196Z", J.PELE, ["M-60,-50 C-10,-20 30,0 70,14 L-40,60 L-90,-20Z", J.PELS, G.latao], ["M84,-150 C92,-120 84,-104 92,-88 C100,-78 100,-68 90,-62 C104,-66 110,-74 104,-88 C96,-104 98,-130 92,-150Z", J.PELE2]);
    circ(c, 66, -58, 13, "#DC9A78", 9);
    if (olho > 0.1) { const p = via("M56,-104 C64,-116 80,-114 87,-103 C80,-94 66,-94 56,-104Z"); c.fillStyle = J.PB; c.fill(p); c.save(); c.clip(p); circ(c, 76, -104, 8.4, J.CAB); circ(c, 74, -107, 2.6, J.PB); c.restore(); }
    traco(c, curva([[54, -102], [64, -114], [78, -113], [90, -102]], 6), J.CAB, 4.4); mancha(c, "M52,-128 C64,-138 80,-137 92,-128 C80,-131 64,-131 52,-128Z", J.CAB);
    traco(c, curva([[84, -39], [92, -38], [98, -39]], 4), "#9C4A3C", 4);
    mancha(c, "M-10,-92 C0,-104 16,-98 14,-80 C12,-64 2,-54 -6,-58 C-14,-64 -14,-82 -10,-92Z", J.PELE); traco(c, curva([[-2, -90], [6, -88], [6, -76], [0, -68]], 6), J.PELS, 3.6);
    tinta(c, "M97,-146 C100,-190 62,-224 6,-222 C-76,-220 -122,-160 -114,-84 C-110,-44 -84,-14 -54,0 C-36,-10 -26,-30 -24,-56 C-22,-76 -20,-92 -8,-104 C0,-112 14,-108 18,-118 C30,-134 40,-130 48,-146 C60,-132 80,-150 97,-146Z", J.CABL, ["M-120,-110 C-70,-90 -40,-90 -16,-100 C-22,-60 -24,-30 -50,10 L-130,0Z", J.CAB, G.escuro], ["M70,-184 C40,-206 0,-204 -30,-190 C0,-194 30,-186 44,-166Z", "#7A4431"]);
    c.restore();
    tinta(c, "M-64,126 C-30,146 10,146 42,122 C60,136 66,152 58,166 C30,150 10,160 -4,176 C-20,158 -60,166 -84,160 C-86,146 -76,134 -64,126Z", J.PB, ["M-90,110 C-50,150 -20,150 -4,176 L-90,180Z", J.PE]);
    braco(c, u, 58, J.V3, J.PELE, J.LC, J.PB, J.V2, 2);
  };

  // ---------- Bentinho de costas ----------
  const costas = (c: Ctx, chapeu: boolean, luz: string = J.V3) => { // origem na nuca, 200 da cabeça
    tinta(c, "M-54,40 C-60,72 -150,84 -190,130 C-224,176 -232,300 -236,560 L236,560 C232,300 224,176 190,130 C150,84 60,72 54,40Z", J.V0, ["M20,30 L260,30 L260,570 L10,570Z", J.PT, G.escuro], undefined);
    traco(c, curva([[-52, 56], [-120, 92], [-184, 134], [-216, 210], [-226, 340]], 8), luz, 7);
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); mancha(c, "M-60,-84 C-78,-90 -80,-60 -70,-46 C-66,-38 -58,-38 -56,-46Z", s > 0 ? J.PELE : J.PELS); c.restore(); }
    tinta(c, "M-44,-30 L44,-30 L52,62 L-52,62Z", J.PELS); tinta(c, "M-56,26 C-20,40 20,40 56,26 L62,66 C20,82 -20,82 -62,66Z", J.PB, ["M6,20 L70,20 L70,90 L6,90Z", J.PE]);
    tinta(c, "M-62,-60 C-78,-150 -60,-200 0,-202 C60,-200 78,-150 62,-60 C58,-20 48,6 40,14 C20,4 -20,4 -40,14 C-48,6 -58,-20 -62,-60Z", J.CABL, ["M8,-210 L90,-210 L90,30 L8,30 C20,-60 20,-140 8,-210Z", J.CAB, G.escuro], ["M-50,-150 C-40,-180 -20,-190 0,-192 C-24,-176 -36,-150 -40,-120Z", "#7A4431"]);
    if (chapeu) { tinta(c, "M-70,-126 L-76,-330 C-40,-342 40,-342 76,-330 L70,-126Z", J.V1, ["M10,-350 L90,-350 L90,-100 L10,-100Z", J.PT, G.escuro], ["M-62,-330 L-46,-332 L-42,-130 L-58,-130Z", J.V3]); mancha(c, "M-70,-166 L70,-166 L70,-128 L-70,-128Z", J.V3); mancha(c, "M-124,-124 C-70,-146 70,-146 124,-124 C130,-108 70,-104 0,-104 C-70,-104 -130,-108 -124,-124Z", J.PT); }
  };
  /** figura inteira, pequena, de costas e de casaco comprido (origem nos pés, 640 de altura) */
  const costasInteiro = (c: Ctx, mala = true) => {
    for (const s of [-1, 1]) { poli(c, [[s * 12, -190], [s * 66, -190], [s * 56, -10], [s * 20, -10]], s < 0 ? J.MD : J.PT); mancha(c, `M${s * 38 - 26},-14 L${s * 38 + 26},-14 L${s * 38 + 30},8 L${s * 38 - 30},8Z`, J.PT); }
    if (mala) em(c, 158, -196, 1, 0, () => { tinta(c, "M-60,0 L60,0 L60,104 L-60,104Z", J.MC, ["M10,0 L70,0 L70,110 L10,110Z", J.MA, G.escuro]); poli(c, [[-44, 0], [-30, 0], [-30, 104], [-44, 104]], J.LA); poli(c, [[30, 0], [44, 0], [44, 104], [30, 104]], J.LE); traco(c, curva([[-22, 0], [-18, -26], [18, -26], [22, 0]], 6), J.MD, 9); });
    tinta(c, "M-40,-500 C-100,-488 -128,-466 -132,-420 C-140,-330 -120,-250 -124,-120 C-60,-104 60,-104 124,-120 C120,-250 140,-330 132,-420 C128,-466 100,-488 40,-500Z", J.V1, ["M8,-510 L160,-510 L160,-90 L4,-90Z", J.V0, G.escuro]); traco(c, [[0, -330], [0, -112]], J.PT, 5); for (const x of [-16, 18]) circ(c, x, -336, 7, J.LA);
    for (const s of [-1, 1]) { const v = curva([[s * 112, -452], [s * 146, -360], [s * 150, -290], [s * 148, -214]], 8); c.fillStyle = s < 0 ? J.V1 : J.V0; c.fill(deP(fita(v, (u) => lerp(60, 42, u)))); circ(c, s * 148, -204, 19, s < 0 ? J.PB : J.PE, 22); }
    em(c, 0, -512, 0.62, 0, () => { c.save(); c.beginPath(); c.rect(-200, -400, 400, 446); c.clip(); costas(c, true); c.restore(); });
  };

  // ---------- mundo: navio, Alpes, cartas ----------
  const navio = (c: Ctx, t: number, gente?: (c: Ctx) => void) => { // vai para a direita; origem na linha d'água
    for (const [x, h] of [[-150, 330], [170, 350]]) { traco(c, [[x, -80], [x + 4, -h]], J.MD, 9); traco(c, [[x + 4, -h + 10], [x - 130, -86]], J.LS, 2.6); traco(c, [[x + 4, -h + 10], [x + 120, -92]], J.LS, 2.6); traco(c, [[x - 62, -h + 76], [x + 66, -h + 70]], J.MD, 7); tinta(c, `M${x - 58},${-h + 78} L${x + 60},${-h + 74} C${x + 50},${-h + 90} ${x + 20},${-h + 96} ${x},${-h + 92} C${x - 24},${-h + 98} ${x - 50},${-h + 94} ${x - 58},${-h + 78}Z`, J.PB, [`M${x + 6},${-h} L${x + 80},${-h} L${x + 80},${-h + 120} L${x + 6},${-h + 120}Z`, J.PE]); }
    em(c, 174, -350, 1, 0, () => poli(c, [[0, 0], [-60, 8 + 6 * Math.sin(t * 6)], [-44, 18 + 6 * Math.sin(t * 6 + 1)], [-62, 32 + 6 * Math.sin(t * 6 + 2)], [0, 30]], J.V3));
    tinta(c, "M-36,-90 L-44,-250 L36,-250 L30,-90Z", J.LA, ["M2,-260 L60,-260 L60,-80 L2,-80Z", J.LE, G.latao]); poli(c, [[-46, -250], [38, -250], [37, -210], [-44, -210]], J.V0); circ(c, -4, -250, 42, J.PT, 8);
    tinta(c, "M-120,-80 L-120,-132 L110,-138 L110,-86Z", J.PB, ["M-120,-108 L110,-114 L110,-80 L-120,-80Z", J.PE]); for (let i = 0; i < 6; i++) { circ(c, -96 + i * 38, -112, 9, J.V1); circ(c, -98 + i * 38, -114, 4, J.LC); } poli(c, [[-130, -132], [120, -139], [120, -150], [-130, -143]], J.V2);
    if (gente) { c.save(); gente(c); c.restore(); }
    tinta(c, "M-330,-86 C-200,-74 160,-78 350,-116 C338,-60 306,-10 286,60 L-272,60 C-306,20 -326,-40 -330,-86Z", J.V0, ["M-340,0 C-100,20 160,10 340,-40 L340,80 L-340,80Z", J.PT, G.escuro]);
    traco(c, curva([[-326, -66], [-200, -56], [160, -60], [340, -94]], 8), J.LA, 7); traco(c, curva([[-318, -44], [-200, -34], [160, -38], [330, -70]], 8), J.V3, 9); for (let i = 0; i < 9; i++) circ(c, -238 + i * 56, -12 - (i > 6 ? (i - 6) * 4 : 0), 7, J.LC);
    for (let i = 0; i <= 9; i++) { const x = -318 + i * 20; traco(c, [[x, -86 + i * 0.6], [x, -116 + i * 0.6]], J.PE, 3); } traco(c, [[-320, -116], [-136, -110]], J.PB, 4);
  };
  const fumaca = (c: Ctx, x: number, y: number, t: number, s = 1, dir = -1) => { for (let j = 0; j < 9; j++) { const u = (j + ((t * 1.6) % 1)) / 9, px = x + dir * 330 * u ** 1.15 * s, py = y - (120 * Math.sin(u * 1.6) + 6 * Math.sin(j * 2 + t)) * s, r = (16 + 44 * u) * s * Math.min(1, (1 - u) * 3.4); circ(c, px, py, r, J.PE, r * 0.8); circ(c, px - 5 * s, py - 6 * s, r * 0.82, J.PB, r * 0.64); } };
  const alpes = (c: Ctx, neve: string = J.PB) => { // 1000 de largura, base em 0
    const pico = (x: number, h: number, l: number, cor: string, som: string) => { const a: P = [x, -h]; poli(c, [[x - l, 0], a, [x + l, 0]], cor); poli(c, [a, [x + l, 0], [x + l * 0.1, 0], [x + l * 0.22, -h * 0.34], [x + l * 0.02, -h * 0.6]], som); poli(c, [a, [x + l * 0.36, -h * 0.64], [x + l * 0.2, -h * 0.58], [x + l * 0.1, -h * 0.7], [x + l * 0.02, -h * 0.56], [x - l * 0.12, -h * 0.66], [x - l * 0.22, -h * 0.55], [x - l * 0.36, -h * 0.64]], neve); poli(c, [a, [x + l * 0.36, -h * 0.64], [x + l * 0.2, -h * 0.58], [x + l * 0.1, -h * 0.7], [x + l * 0.04, -h * 0.8]], J.PE); };
    pico(150, 330, 260, "#A8646A", J.V3); pico(850, 300, 260, "#A8646A", J.V3); pico(400, 520, 330, J.V4, J.V3); pico(680, 420, 280, J.V4, J.V3); pico(40, 210, 200, J.V3, J.V2); pico(560, 240, 220, J.V3, J.V2); pico(960, 190, 190, J.V3, J.V2);
    c.save(); c.globalAlpha = 0.35; c.fillStyle = G.escuro; c.beginPath(); c.rect(0, -190, 1000, 190); c.fill(); c.restore();
  };
  const carta = (c: Ctx, asa: number | null, lacre = true) => { // envelope de 130 x 84; asa: bate de -1 a 1
    if (asa !== null) for (const s of [-1, 1]) { const y = -70 * asa; tinta(c, deP([[s * 20, -30], [s * 74, -34 + y * 0.6], [s * 150, -10 + y], [s * 92, 4 + y * 0.45], [s * 30, 16]]), s < 0 ? J.PB : J.PE, [deP([[s * 74, -34 + y * 0.6], [s * 150, -10 + y], [s * 92, 4 + y * 0.45]]), J.PE]); }
    poli(c, [[-65, -42], [65, -42], [65, 42], [-65, 42]], J.PB); poli(c, [[-65, 42], [-8, -4], [8, -4], [65, 42]], J.PG); poli(c, [[65, -42], [65, 42], [8, -4]], J.PE); poli(c, [[-65, -42], [65, -42], [0, 12]], J.PG); traco(c, [[-65, -42], [0, 12], [65, -42]], J.PS, 3); traco(c, [[-65, 42], [-14, 2]], J.PS, 2); traco(c, [[65, 42], [14, 2]], J.PS, 2);
    if (lacre) { circ(c, 0, 10, 14, J.V2); circ(c, -1, 9, 9, J.V3); }
  };
  /** cartão-postal dos Alpes (240 x 160) */
  const postal = (c: Ctx) => { poli(c, [[-124, -84], [124, -84], [124, 84], [-124, 84]], J.PB); c.save(); c.beginPath(); c.rect(-112, -72, 224, 144); c.clip(); c.fillStyle = J.LC; c.fillRect(-112, -72, 224, 144); circ(c, 62, -34, 20, J.PB); em(c, -120, 52, 0.24, 0, () => alpes(c)); c.fillStyle = J.V2; c.fillRect(-112, 50, 224, 30); c.restore(); };

  // mãe e filho no cais (origem nos pés dela; 470 de altura), olhando para a direita
  const maeFilho = (c: Ctx, aceno: number, t: number) => {
    tinta(c, "M-34,-330 C-60,-260 -110,-220 -140,-120 C-156,-60 -160,-20 -162,0 L104,0 C98,-60 80,-160 50,-240 L36,-330Z", J.LA, ["M-10,-330 C-40,-200 -40,-100 -30,10 L-180,10 L-180,-200Z", J.LE, G.latao], ["M30,-300 C60,-200 80,-100 86,0 L66,0 C60,-110 44,-200 16,-300Z", J.LC]);
    for (let i = 0; i < 3; i++) traco(c, curva([[-150 + i * 6, -28 - i * 40], [-60, -14 - i * 42], [40, -20 - i * 42], [96 - i * 10, -30 - i * 40]], 8), J.LS, 4);
    em(c, -4, -372, 0.42, 0, () => mulher(c, true, { corpo: false }));
    tinta(c, "M-30,-330 C-70,-318 -92,-280 -96,-220 C-60,-190 10,-190 52,-214 C54,-262 44,-310 14,-328Z", J.V3, ["M-10,-340 C-30,-280 -30,-230 -20,-190 L-110,-190 L-110,-340Z", J.V2, G.escuro]); poli(c, [[-96, -220], [52, -214], [50, -200], [-90, -204]], J.V4);
    // o menino, de mão dada
    c.save(); c.translate(150, 0);
    for (const s of [-1, 1]) { poli(c, [[s * 14 - 11, -92], [s * 14 + 11, -92], [s * 14 + 9, -6], [s * 14 - 9, -6]], s < 0 ? J.PELE : J.PELS); mancha(c, `M${s * 14 - 11},-14 L${s * 14 + 10},-14 L${s * 14 + 20},2 L${s * 14 - 11},2Z`, J.PT); }
    tinta(c, "M-34,-140 L36,-140 L40,-84 L-38,-84Z", J.MA, ["M4,-150 L50,-150 L50,-80 L4,-80Z", J.MD, G.escuro]);
    tinta(c, "M-18,-224 C-42,-216 -46,-180 -44,-128 L42,-128 C44,-180 38,-214 18,-224Z", J.V3, ["M-6,-230 C-10,-180 -8,-150 -4,-120 L-60,-120 L-60,-230Z", J.V2, G.escuro]);
    traco(c, curva([[-34, -198], [-66, -176], [-98, -196]], 8), J.V2, 20); circ(c, -100, -198, 10, J.PELE);
    em(c, -2, -238, 0.36, 0, () => { c.save(); c.beginPath(); c.rect(-160, -300, 400, 390); c.clip(); menino2(c); c.restore(); });
    const a = -0.2 - 1.15 * aceno + 0.24 * Math.sin(t * 9) * aceno, o: P = [28, -200], m: P = [o[0] + Math.cos(a) * 112, o[1] + Math.sin(a) * 112]; traco(c, curva([o, [o[0] + 48, o[1] + 12 - 44 * aceno], m], 8), J.V3, 20); circ(c, m[0] + 3, m[1] - 5, 11, J.PELE);
    c.restore();
  };
  const menino2 = (c: Ctx) => { // só a cabeça, de boné
    c.save(); c.beginPath(); c.rect(-200, -300, 500, 360); c.clip(); c.translate(0, 0);
    tinta(c, "M-40,-20 L22,-8 C22,40 26,60 30,80 L-50,80Z", J.PELS);
    tinta(c, "M10,-196 C66,-198 98,-172 99,-140 C100,-126 97,-116 95,-108 C99,-96 113,-84 115,-74 C116,-66 105,-62 98,-62 C100,-56 108,-52 106,-46 C104,-42 99,-40 96,-38 C101,-34 103,-28 99,-22 C95,-18 94,-14 93,-6 C91,8 75,14 61,12 C40,10 0,0 -30,-20 C-80,-60 -70,-190 10,-196Z", J.PELE);
    circ(c, 76, -102, 8, J.CAB); mancha(c, "M-10,-92 C0,-104 16,-98 14,-80 C12,-64 2,-54 -6,-58 C-14,-64 -14,-82 -10,-92Z", J.PELS);
    mancha(c, "M90,-140 C40,-150 0,-130 -14,-100 C-20,-60 -30,-20 -54,0 C-100,-20 -124,-90 -108,-150Z", J.CABL);
    mancha(c, "M104,-138 C108,-206 50,-240 -10,-232 C-84,-224 -124,-176 -112,-128 C-60,-140 40,-146 104,-138Z", J.V2); mancha(c, "M96,-146 C130,-146 156,-134 160,-120 C130,-122 104,-126 60,-134Z", J.V1); circ(c, 0, -234, 12, J.LA); c.restore();
  };

  // ---------- moldura do retrato (480 x 640, origem no centro) ----------
  const oval = () => { const p = new Path2D(); p.ellipse(0, 0, 192, 264, 0, 0, 7); return p; };
  const moldura = (c: Ctx, dentro: (c: Ctx) => void) => {
    const q = (w: number, h: number): P[] => [[-w, -h], [w, -h], [w, h], [-w, h]];
    poli(c, q(244, 324), J.LE); poli(c, [[-244, -324], [244, -324], [208, -288], [-208, -288]], J.LC); poli(c, [[-244, -324], [-208, -288], [-208, 288], [-244, 324]], J.LA); poli(c, [[-244, 324], [244, 324], [208, 288], [-208, 288]], J.LS);
    c.save(); c.globalAlpha = 0.7; c.fillStyle = G.latao; c.fillRect(-244, -324, 488, 648); c.restore();
    poli(c, q(208, 288), J.LS); poli(c, q(202, 282), J.V1);
    c.save(); c.clip(oval()); dentro(c); c.restore(); c.strokeStyle = J.LA; c.lineWidth = 10; c.stroke(oval()); c.strokeStyle = J.LC; c.lineWidth = 3; c.stroke(oval());
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as P[]) { c.save(); c.translate(x * 226, y * 306); c.scale(x, y); mancha(c, "M22,22 C26,-10 6,-26 -18,-24 C-50,-22 -58,-4 -84,4 C-60,12 -46,2 -34,8 C-24,12 -10,6 0,14 C-2,4 6,-4 2,-20 C10,-30 6,-46 4,-60 C-8,-84 6,-110 -4,-112 C14,-100 30,-60 24,-30Z", y < 0 ? J.LC : J.LA); mancha(c, "M0,0 m-14,0 C-14,-14 14,-14 14,0 C14,14 -14,14 -14,0Z", J.LE); c.restore(); }
  };
  /** mão que aponta para a esquerda, com manga: a origem é a ponta do dedo */
  const aponta = (c: Ctx) => {
    tinta(c, "M196,-66 L1200,-190 L1200,130 L196,74Z", J.MC, ["M196,10 L1200,-30 L1200,140 L196,84Z", J.MA, G.escuro]); tinta(c, "M176,-58 L212,-66 L212,76 L176,68Z", J.PB, ["M170,14 L220,14 L220,90 L170,90Z", J.PE]);
    tinta(c, "M4,-12 C-4,-6 -4,8 6,12 L84,16 C80,26 82,34 90,38 C88,48 92,56 102,58 C130,66 160,64 184,58 L184,-52 C160,-58 136,-56 118,-48 C104,-42 92,-34 80,-20Z", J.PELE, ["M60,14 C100,30 150,20 190,0 L190,80 L60,80Z", J.PELS, G.latao]);
    for (const v of [[[84, 16], [128, 12]], [[90, 38], [130, 34]], [[80, -20], [104, -6]]] as P[][]) traco(c, v, "#8E5638", 4);
  };
  return { bentinho, mulher, MARCOS, sombraP, braco, menino, costas, costasInteiro, navio, fumaca, alpes, carta, postal, maeFilho, moldura, aponta };
};
