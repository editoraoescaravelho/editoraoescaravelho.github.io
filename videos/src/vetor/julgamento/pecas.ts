import { type Ctx, type P, circ, clamp, lerp, lp, poli } from "../../anuncios/krakatit/base";
import { curva, deP, em, fita, mancha, traco, via } from "../classico/kit";
import { J, type Pontos, dobra, tinta } from "./cores";

// As peças fixas da série "Culpado ou inocente?": cadeira, cone de luz, balança, martelo parado no ar, cortina e júri.
// Não mudam de um episódio para outro (docs/series/culpado-ou-inocente). Cada uma nasce na própria origem.
export const criaSerie = (G: Pontos) => {
  // ---------- a cadeira (origem no chão, entre os pés; 660 de altura) ----------
  const cadeira = {
    fundo: (c: Ctx) => { // encosto e assento: o réu senta na frente disto
      for (const s of [-1, 1]) { c.save(); c.scale(s, 1); mancha(c, "M-122,-200 L-98,-200 C-100,-130 -106,-80 -104,-30 L-120,-30 C-118,-80 -126,-140 -122,-200Z", J.MD); c.restore(); }
      dobra(c, "M0,-660 C-20,-660 -26,-642 -52,-636 C-74,-632 -82,-644 -104,-636 C-134,-624 -146,-598 -140,-566 C-132,-520 -120,-470 -122,-400 C-124,-340 -134,-296 -134,-236 L0,-236Z", J.MC, J.MA, G.escuro);
      dobra(c, "M0,-612 C-34,-612 -52,-598 -78,-596 C-104,-594 -114,-576 -110,-548 C-102,-500 -92,-456 -94,-396 C-96,-346 -102,-316 -100,-280 L0,-280Z", J.LE, J.LS);
      dobra(c, "M0,-602 C-32,-602 -50,-588 -76,-586 C-96,-584 -104,-570 -100,-546 C-92,-500 -82,-456 -84,-396 C-86,-346 -92,-316 -90,-290 L0,-290Z", J.V3, J.V2, G.escuro);
      // capitonê: vincos em losango e botões
      const b: P[] = [[-48, -540], [48, -540], [0, -492], [-46, -444], [46, -444], [0, -396], [-46, -348], [46, -348]];
      for (const [i, j] of [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5], [5, 6], [5, 7]]) traco(c, curva([b[i], [(b[i][0] + b[j][0]) / 2 + (b[i][0] < b[j][0] ? 3 : -3), (b[i][1] + b[j][1]) / 2 + 3], b[j]], 6), J.V1, 4);
      for (const [x, y] of b) { circ(c, x, y, 7.5, J.LA); circ(c, x - 2, y - 2, 3, J.LC); }
      // tachas ao longo do estofado
      const beira = curva([[0, -608], [-40, -602], [-78, -590], [-104, -572], [-100, -520], [-90, -440], [-90, -380], [-97, -300]], 8);
      for (let i = 3; i < beira.length; i += 4) for (const s of [-1, 1]) circ(c, beira[i][0] * s, beira[i][1], 3.6, s > 0 ? J.LC : J.LA);
      // remate entalhado: concha de latão
      for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.36, u: P = [Math.cos(a), Math.sin(a)], v: P = [-u[1], u[0]], r = 52 - Math.abs(i) * 4; poli(c, [[0, -632], [u[0] * r * 0.8 + v[0] * 9, -632 + u[1] * r * 0.8 + v[1] * 9], [u[0] * r, -632 + u[1] * r], [u[0] * r * 0.8 - v[0] * 9, -632 + u[1] * r * 0.8 - v[1] * 9]], i < 0 ? J.LC : i ? J.LE : J.LA); }
      circ(c, 0, -634, 12, J.LE); circ(c, -2, -636, 7, J.LC);
      dobra(c, "M0,-282 C-70,-282 -124,-276 -144,-262 C-164,-246 -176,-226 -174,-208 L0,-204Z", J.V3, J.V2, G.escuro);
      mancha(c, "M-150,-244 C-120,-262 -60,-268 -10,-268 C-60,-258 -116,-250 -156,-226Z", J.V4);
    },
    frente: (c: Ctx) => { // travessa e pés da frente
      for (const s of [-1, 1]) { c.save(); c.scale(s, 1); tinta(c, "M-184,-212 L-132,-210 C-132,-168 -148,-130 -148,-92 C-148,-54 -140,-30 -128,-14 C-122,-4 -134,2 -152,2 C-174,2 -186,-4 -180,-16 C-168,-36 -168,-58 -172,-92 C-178,-130 -198,-168 -184,-212Z", s > 0 ? J.MC : J.MA, s > 0 ? ["M-156,-214 L-120,-214 L-120,10 L-150,10 C-158,-40 -156,-80 -158,-100 C-162,-140 -164,-180 -156,-214Z", J.MA, G.escuro] : ["M-190,-214 L-120,-214 L-120,10 L-190,10Z", J.MA, G.escuro]); circ(c, -158, -186, 9, s > 0 ? J.LC : J.LA); c.restore(); }
      dobra(c, "M0,-212 L-178,-214 L-178,-176 C-150,-184 -128,-172 -104,-168 C-74,-164 -58,-176 -34,-166 C-20,-160 -14,-150 0,-150Z", J.MC, J.MA, G.escuro);
      c.fillStyle = J.LA; c.fillRect(-172, -210, 344, 5);
      dobra(c, "M0,-196 C-14,-196 -24,-188 -40,-190 C-30,-180 -22,-170 0,-166Z", J.LC, J.LE);
    },
    inteira: (c: Ctx) => { cadeira.fundo(c); cadeira.frente(c); },
    sombra: (c: Ctx, cor = J.PS) => { c.beginPath(); c.ellipse(46, 2, 236, 30, 0, 0, 7); c.fillStyle = cor; c.fill(); },
  };

  // ---------- o cone de luz: sai de fora do quadro, em cima, e abre a roda no chão ----------
  const cone = (c: Ctx, x0: number, y0: number, l0: number, x: number, y: number, r: number, k = 1, chao: string = J.PG) => {
    if (k <= 0) return;
    const R = r * k, a: P[] = [[x0 - l0, y0], [x0 + l0, y0], [x + R, y], [x - R, y]], mx = (a[0][0] + a[1][0]) / 2;
    poli(c, a, J.V2);
    c.save(); c.clip(deP(a)); poli(c, [[mx - l0 * 0.35, y0], [mx + l0 * 0.5, y0], [x + R * 0.62, y], [x - R * 0.55, y]], "#7B2030");
    c.globalAlpha = 0.5; c.fillStyle = G.vinho; c.fillRect(-400, y0 - 20, 1900, y - y0 + 40); c.restore();
    circ(c, x, y, R, J.V2, R * 0.2); circ(c, x, y, R * 0.94, chao, R * 0.182);
    c.save(); c.beginPath(); c.ellipse(x, y, R * 0.94, R * 0.182, 0, 0, 7); c.clip(); c.fillStyle = G.papel; c.globalAlpha = 0.7; c.fillRect(x - R, y - R, 2 * R, 2 * R); c.restore();
  };

  // ---------- a balança (origem no pé da coluna; braço a 760 de altura) ----------
  const ALT = 760, BRACO = 330;
  const prato = (c: Ctx, x: number, y: number, s: number, rot: string, f: string, k: number) => {
    const g: P = [x, y];
    for (const d of [-128, 0, 128]) { const q: P = [x + d, y + 268 + (d ? 0 : 16)]; traco(c, [[g[0], g[1] + 20], q], J.LE, 3.4); for (let i = 0; i <= 13; i++) { const m = lp([g[0], g[1] + 20], q, i / 13); circ(c, m[0], m[1], 4.4, i % 2 ? J.LE : J.LC, 6.4); } }
    circ(c, x, y + 14, 14, J.LE); circ(c, x, y + 14, 6, J.V0);
    const py = y + 276;
    c.save(); c.translate(x, py);
    circ(c, 0, 0, 148, J.LS, 24);
    tinta(c, "M-148,0 C-140,58 -84,92 0,92 C84,92 140,58 148,0 C120,22 60,26 0,26 C-60,26 -120,22 -148,0Z", J.LA, ["M30,0 L160,0 L160,100 L-10,100 C40,80 50,40 30,0Z", J.LE, G.latao], ["M-140,8 C-126,50 -90,72 -58,80 C-92,60 -112,40 -118,16Z", J.LC]);
    c.beginPath(); c.ellipse(0, 0, 148, 24, 0, 0, 7); c.strokeStyle = J.LC; c.lineWidth = 6; c.stroke();
    // plaqueta com o veredito
    if (k > 0) { c.save(); c.translate(0, 92); c.scale(1, k); poli(c, [[-150, 0], [150, 0], [150, 74], [-150, 74]], J.PG); c.strokeStyle = J.LE; c.lineWidth = 5; c.strokeRect(-141, 9, 282, 56); c.font = `700 ${f}px "Cormorant Garamond"`; c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = s < 0 ? J.V2 : J.V0; c.fillText(rot, 0, 53); c.restore(); }
    c.restore();
  };
  /** ang: inclinação do braço em radianos (0 = empate). placas: 0 a 1, as plaquetas descem. */
  const balanca = (c: Ctx, ang = 0, placas = 1, rot: [string, string] = ["CULPADO", "INOCENTE"], sobe = 1) => {
    const a: P = [-BRACO * Math.cos(ang), -ALT * sobe - BRACO * Math.sin(ang)], b: P = [BRACO * Math.cos(ang), -ALT * sobe + BRACO * Math.sin(ang)];
    dobra(c, "M0,-86 L-54,-86 C-60,-60 -96,-54 -128,-46 C-150,-40 -158,-22 -158,0 L0,0Z", J.LA, J.LE, G.latao);
    dobra(c, "M0,-100 L-62,-100 L-62,-82 L0,-82Z", J.LC, J.LA); c.fillStyle = J.LS; c.fillRect(-158, -12, 316, 12);
    c.save(); c.scale(1, sobe);
    dobra(c, "M0,-700 L-13,-700 C-14,-560 -26,-520 -26,-420 C-26,-330 -18,-300 -20,-200 C-22,-150 -40,-130 -40,-98 L0,-98Z", J.LA, J.LE, G.latao);
    for (const y of [-430, -300, -196]) dobra(c, `M0,${y - 14} L-34,${y - 14} C-42,${y - 6} -42,${y + 6} -34,${y + 14} L0,${y + 14}Z`, J.LC, J.LE);
    mancha(c, "M-16,-690 C-16,-560 -20,-500 -20,-420 C-20,-340 -14,-300 -14,-220 L-8,-220 C-8,-330 -12,-420 -8,-690Z", J.LC);
    c.restore();
    prato(c, a[0], a[1], -1, rot[0], "46", placas); prato(c, b[0], b[1], 1, rot[1], "46", placas);
    em(c, 0, -ALT * sobe, 1, ang, () => {
      dobra(c, "M0,-34 C-60,-30 -110,-2 -170,-10 C-230,-20 -262,-30 -300,-22 C-326,-16 -350,-4 -350,12 C-350,28 -330,30 -322,18 C-316,6 -300,0 -272,4 C-220,14 -170,34 -110,28 C-64,24 -40,26 0,30Z", J.LA, J.LE, G.latao);
      mancha(c, "M-10,-28 C-64,-22 -112,4 -170,-4 C-226,-12 -262,-22 -296,-16 C-262,-12 -226,4 -170,8 C-110,10 -64,-8 -10,-14Z", J.LC);
      circ(c, 0, -2, 40, J.LE); circ(c, 0, -2, 31, J.LA); circ(c, -6, -8, 15, J.LC);
      poli(c, [[-8, -44], [8, -44], [0, -116]], J.LC); poli(c, [[0, -44], [8, -44], [0, -116]], J.LE);
    });
    circ(c, 0, -ALT * sobe - 122, 11, J.LA);
  };

  // ---------- o martelo (origem no meio da cabeça; g = 0 deitado para bater, cabo para a direita) ----------
  const martelo = (c: Ctx) => {
    tinta(c, "M60,-15 C150,-11 240,-15 330,-21 C420,-27 470,-30 500,-24 C522,-18 522,18 500,24 C470,30 420,27 330,21 C240,15 150,11 60,15Z", J.MC, ["M50,4 C200,2 360,8 530,0 L530,40 L50,40Z", J.MD, G.escuro]);
    mancha(c, "M110,-8 C200,-6 330,-14 460,-20 C330,-6 200,0 110,-2Z", "#A9663F");
    poli(c, [[60, -24], [92, -20], [92, 20], [60, 24]], J.LA); poli(c, [[60, 2], [92, 2], [92, 20], [60, 24]], J.LE);
    // cabeça: tambor de madeira com aros de latão e as duas faces abauladas
    tinta(c, "M-72,-168 C-74,-182 74,-182 72,-168 L70,-116 C58,-60 58,60 70,116 L72,168 C74,182 -74,182 -72,168 L-70,116 C-58,60 -58,-60 -70,-116Z", J.MC, ["M10,-190 L90,-190 L90,190 L10,190 C28,120 26,-120 10,-190Z", J.MD, G.escuro], ["M-58,-176 L-34,-178 C-32,-120 -26,-60 -26,0 C-26,60 -32,120 -34,178 L-58,176 C-54,110 -46,60 -46,0 C-46,-60 -54,-110 -58,-176Z", "#A9663F"]);
    for (const y of [-126, 126]) { tinta(c, `M-76,${y - 15} C-40,${y - 8} 40,${y - 8} 76,${y - 15} L76,${y + 11} C40,${y + 18} -40,${y + 18} -76,${y + 11}Z`, J.LA, [`M14,${y - 30} L90,${y - 30} L90,${y + 30} L14,${y + 30}Z`, J.LE, G.latao], [`M-60,${y - 30} L-40,${y - 30} L-40,${y + 30} L-60,${y + 30}Z`, J.LC]); }
    circ(c, 0, -172, 66, J.MA, 11); circ(c, -4, -173, 46, J.MC, 7);
  };
  const base = (c: Ctx) => { // o bloco onde o martelo bateria
    c.save(); tinta(c, "M-140,-44 L140,-44 L156,0 C150,22 80,32 0,32 C-80,32 -150,22 -156,0Z", J.MA, ["M20,-60 L170,-60 L170,40 L20,40Z", J.MD, G.escuro]); circ(c, 0, -44, 140, J.MC, 22); circ(c, 0, -46, 104, J.MA, 15); circ(c, 0, -48, 98, J.MC, 13); c.restore();
  };

  // ---------- a cortina: fecha = 0 (recolhida nas laterais) a 1 (fechada) ----------
  const LADO = 178; // largura de cada lado recolhido: igual no primeiro e no último quadro
  const cortina = (c: Ctx, fecha: number, t: number, sanefa = 1) => {
    const w = lerp(LADO, 556, fecha), N = 7;
    for (const s of [-1, 1]) {
      c.save(); if (s > 0) { c.translate(1080, 0); c.scale(-1, 1); }
      const bx = (u: number, y: number) => { // borda de cada prega; presa na altura da braçadeira quando recolhida
        const cin = (1 - fecha) * Math.exp(-(((y - 1240) / 230) ** 2)) * 0.42;
        return -26 + (w + 26) * u * (1 - cin) + 7 * Math.sin(y * 0.006 + u * 7 + t * 2.1) * u * (0.4 + fecha);
      };
      for (let i = N - 1; i >= 0; i--) {
        const a = i / N, b = (i + 1) / N, m = (a + b) / 2, ys = Array.from({ length: 25 }, (_, j) => j * 82 - 20), pe = 1948;
        const lin = (u: number): P[] => ys.map((y) => [bx(u, y), y]);
        poli(c, [...lin(a), [bx(m, pe), pe + 26], ...lin(b).reverse()], i % 2 ? J.V1 : J.V2, 2);
        poli(c, [...lin(lerp(a, b, 0.12)), ...lin(lerp(a, b, 0.5)).reverse()], i % 2 ? J.V2 : J.V3);
        poli(c, [...lin(lerp(a, b, 0.2)), ...lin(lerp(a, b, 0.32)).reverse()], i % 2 ? J.V3 : "#A93D48");
      }
      c.globalAlpha = 0.6; c.fillStyle = G.escuro; c.fillRect(-30, 0, w + 40, 1930); c.globalAlpha = 1;
      const bo: P[] = Array.from({ length: 25 }, (_, j) => [bx(1, j * 82 - 20), j * 82 - 20]); // galão de latão na beira
      traco(c, bo, J.LE, 13); traco(c, bo.map(([x, y]) => [x - 3, y] as P), J.LC, 5);
      if (fecha < 0.6) { const k = 1 - clamp(fecha / 0.6), y = 1240, x = bx(1, y); c.save(); c.globalAlpha = k; traco(c, curva([[-30, y - 60], [x * 0.5, y + 8], [x + 8, y - 14]], 8), J.LE, 26); traco(c, curva([[-30, y - 64], [x * 0.5, y + 2], [x + 8, y - 20]], 8), J.LC, 9); em(c, x - 6, y + 4, 1, 0.05 * Math.sin(t * 2), () => { circ(c, 0, 6, 17, J.LA); poli(c, [[-15, 18], [15, 18], [24, 104], [-24, 104]], J.LE); for (let q = -2; q <= 2; q++) traco(c, [[q * 6, 22], [q * 9.5, 102]], q < 0 ? J.LC : J.LA, 4); }); c.restore(); }
      c.restore();
    }
    if (sanefa > 0) { // sanefa: sobe para fora quando não é usada
      c.save(); c.translate(0, -260 * (1 - sanefa));
      for (let i = 0; i < 6; i++) { const x = i * 180, d = `M${x - 4},-10 L${x + 184},-10 L${x + 184},92 C${x + 150},168 ${x + 30},168 ${x - 4},92Z`; tinta(c, d, J.V2, [`M${x + 96},-10 L${x + 190},-10 L${x + 190},180 L${x + 110},180 C${x + 120},100 ${x + 110},40 ${x + 96},-10Z`, J.V1, G.escuro], [`M${x + 34},-10 L${x + 56},-10 C${x + 54},60 ${x + 62},110 ${x + 74},150 L${x + 50},146 C${x + 40},100 ${x + 36},50 ${x + 34},-10Z`, J.V3]); const v = curva([[x - 4, 94], [x + 44, 140], [x + 90, 150], [x + 136, 140], [x + 184, 94]], 8); traco(c, v, J.LE, 13); traco(c, v.map(([a, b]) => [a, b - 3] as P), J.LC, 5); for (let q = 2; q < v.length - 1; q += 2) traco(c, [v[q], [v[q][0], v[q][1] + 24]], q % 4 ? J.LA : J.LC, 4); }
      c.restore();
    }
  };

  // ---------- o júri de costas (o público que vota): cabeças diferentes, com a luz do cone na beira ----------
  const CAB: { d: string; l: string; x: number; y: number; k: number }[] = [
    { x: 96, y: 40, k: 1, d: "M-150,260 C-150,120 -96,86 -46,66 C-50,40 -66,20 -68,-20 L-104,-26 C-108,-40 -96,-44 -62,-46 L-58,-190 C-40,-200 40,-200 58,-190 L62,-46 C96,-44 108,-40 104,-26 L68,-20 C66,20 50,40 46,66 C96,86 150,120 150,260Z", l: "M46,66 C96,86 150,120 150,260 L138,260 C136,140 90,104 40,80Z M58,-190 L62,-46 L50,-46 L48,-192Z" }, // cartola
    { x: 330, y: 96, k: 0.94, d: "M-150,260 C-148,140 -100,100 -40,84 C-44,70 -52,60 -58,46 C-92,20 -92,-50 -58,-78 C-50,-92 -34,-98 -30,-104 C-48,-124 -34,-160 0,-160 C34,-160 48,-124 30,-104 C34,-98 50,-92 58,-78 C92,-50 92,20 58,46 C52,60 44,70 40,84 C100,100 148,140 150,260Z", l: "M40,84 C100,100 148,140 150,260 L138,260 C134,150 90,116 34,98Z M58,-78 C92,-50 92,20 58,46 C76,12 76,-40 50,-72Z" }, // coque
    { x: 566, y: 62, k: 1, d: "M-156,260 C-154,130 -100,92 -46,76 C-48,56 -58,40 -62,16 L-100,10 C-104,-4 -92,-8 -66,-12 C-66,-70 -40,-104 0,-104 C40,-104 66,-70 66,-12 C92,-8 104,-4 100,10 L62,16 C58,40 48,56 46,76 C100,92 154,130 156,260Z", l: "M46,76 C100,92 154,130 156,260 L144,260 C140,142 96,106 40,90Z M20,-100 C54,-90 66,-60 66,-12 L54,-14 C54,-56 44,-84 20,-100Z" }, // chapéu-coco
    { x: 800, y: 110, k: 0.92, d: "M-150,260 C-148,140 -104,104 -44,88 C-48,64 -66,50 -72,10 C-80,-60 -46,-98 0,-98 C46,-98 80,-60 72,10 C66,50 48,64 44,88 C104,104 148,140 150,260Z", l: "M44,88 C104,104 148,140 150,260 L138,260 C134,152 94,120 38,102Z M30,-92 C70,-76 80,-40 72,10 C68,40 58,54 50,70 C62,30 66,-40 30,-92Z" }, // cabelo curto
    { x: 1004, y: 50, k: 1, d: "M-150,260 C-148,140 -104,106 -44,88 C-50,70 -60,56 -66,34 C-120,30 -150,10 -140,-14 C-124,-34 -96,-28 -66,-40 C-58,-84 -36,-106 6,-108 C50,-108 66,-80 70,-40 C98,-30 128,-34 142,-14 C150,10 120,30 66,34 C60,56 50,70 44,88 C104,106 148,140 150,260Z", l: "M44,88 C104,106 148,140 150,260 L138,260 C134,154 94,122 38,104Z M20,-106 C54,-100 66,-76 70,-40 L58,-38 C54,-72 46,-92 20,-106Z" }, // chapéu de aba larga
  ];
  /** y: linha das cabeças; vira: para onde olham (-1 esquerda, 1 direita). */
  const juri = (c: Ctx, y: number, t: number, vira = 0, luz: string = J.V3) => {
    if (y > 2100) return;
    CAB.forEach((q, i) => em(c, q.x + vira * 14, y + q.y + 3 * Math.sin(t * 1.7 + i * 2), (q.x > 540 ? -1 : 1) * q.k * 1.06, 0.035 * vira + 0.012 * Math.sin(t * 1.3 + i), () => { mancha(c, q.d, J.PT); c.fillStyle = luz; c.fill(via(q.l)); }, q.k * 1.06));
    c.fillStyle = J.PT; c.fillRect(-60, y + 330, 1200, 900);
  };

  // ---------- corpo de frente (origem no chão, entre os pés). sentado: 0 em pé, 1 na cadeira ----------
  type Roupa = { casaco: string; casacoS: string; lapela: string; calca: string; calcaS: string; colete: string; coleteS: string; gravata: string; luva: string; luvaS: string };
  /** Um braço com punho e mão enluvada: s é o lado (-1 esquerda do quadro), nas coordenadas do tronco. */
  const manga = (c: Ctx, r: Roupa, s: number, cot: P, mao: P, mostra: "pousada" | "nada" = "pousada", larg = 1) => {
    const v = curva([[s * 112, 40], lp([s * 112, 40], cot, 0.5), cot, lp(cot, mao, 0.55), mao].map((q, i) => (i === 1 ? [q[0] + s * 8, q[1]] : q) as P), 8), a = Math.atan2(mao[1] - cot[1], mao[0] - cot[0]) - Math.PI / 2;
    circ(c, s * 112, 38, 33, s < 0 ? r.casaco : r.casacoS);
    tinta(c, deP(fita(v, (u) => lerp(66, 44, u) * larg)), s < 0 ? r.casaco : r.casacoS, [deP(fita(v.map(([x, y]) => [x + 16, y + 6] as P), (u) => lerp(36, 26, u))), r.casacoS, G.escuro]);
    if (s < 0) { const m = v.slice(2, 14).map(([x, y]) => [x - 6, y] as P); traco(c, m, r.lapela, 3.5); }
    em(c, mao[0], mao[1], 1, a, () => {
      poli(c, [[-22, -8], [22, -8], [21, 8], [-21, 8]], J.PB);
      if (mostra === "nada") return;
      tinta(c, "M-20,8 L20,8 C28,22 28,40 24,56 C22,70 12,76 0,76 C-14,76 -24,68 -25,54 C-27,38 -27,22 -20,8Z", r.luva, ["M4,6 L40,6 L40,80 L0,80 C12,56 10,30 4,6Z", r.luvaS]);
      for (const x of [-11, 1, 12]) traco(c, [[x, 46], [x + 0.5, 72]], r.luvaS, 3);
    });
  };
  const corpo = (c: Ctx, sent: number, r: Roupa, cabeca: (c: Ctx) => void, { gola, bracos }: { gola?: (c: Ctx) => void; bracos?: (c: Ctx) => void } = {}) => {
    const hip = lerp(-452, -262, sent), om = hip - 322, jy = lerp(-236, -254, sent);
    for (const s of [-1, 1]) { // pernas: joelho fixo, a coxa encurta quando senta
      const cor = s < 0 ? r.calca : r.calcaS, kx = s * lerp(50, 74, sent), px = s * lerp(50, 68, sent);
      const can = deP([[kx - 40, jy], [kx + 40, jy], [px + 29, -30], [px - 29, -30]]);
      tinta(c, can, cor, [deP([[kx + 6, jy], [kx + 60, jy], [px + 60, -20], [px + 2, -20]]), r.calcaS, G.escuro]);
      tinta(c, `M${px - 32},-44 L${px + 32},-44 C${px + 38},-20 ${px + 46},4 ${px + 30},10 C${px + 14},16 ${px - 14},16 ${px - 30},10 C${px - 46},4 ${px - 38},-20 ${px - 32},-44Z`, J.PT, undefined, [`M${px - 26},-6 C${px - 24},-22 ${px - 14},-28 ${px - 4},-28 C${px - 16},-18 ${px - 18},-8 ${px - 18},4Z`, J.PS]);
      if (sent < 0.98) { const e = 1 - sent; tinta(c, deP([[s * 4, hip - 4], [s * 92, hip - 10], [kx + s * 42, lerp(hip, jy, 0.55)], [kx + s * 40, jy + 2], [kx - s * 40, jy + 2], [s * 6, lerp(hip, jy, 0.3)]]), cor, e > 0 && s < 0 ? [deP([[kx + 6, jy + 2], [kx + 60, jy + 2], [40, hip], [kx + 22, hip]]), r.calcaS, G.escuro] : undefined); }
      if (sent > 0.02) { // joelho para a frente: a coxa encurtada, com a luz em cima
        const w = 52 * sent + 40 * (1 - sent), hh = lerp(4, 46, sent);
        tinta(c, `M${kx - w},${jy + 6} C${kx - w - 4},${jy - hh} ${kx - w * 0.5},${jy - hh - 14} ${kx},${jy - hh - 14} C${kx + w * 0.5},${jy - hh - 14} ${kx + w + 4},${jy - hh} ${kx + w},${jy + 6} C${kx + w - 6},${jy + 34} ${kx + 24},${jy + 40} ${kx},${jy + 40} C${kx - 24},${jy + 40} ${kx - w + 6},${jy + 34} ${kx - w},${jy + 6}Z`, cor, [`M${kx - 70},${jy + 6} C${kx - 20},${jy + 20} ${kx + 14},${jy + 10} ${kx + 24},${jy - 80} L${kx + 90},${jy - 80} L${kx + 90},${jy + 60} L${kx - 70},${jy + 60}Z`, r.calcaS, G.escuro]);
      }
    }
    if (sent > 0.02) poli(c, [[-30, hip - 20], [30, hip - 20], [40, jy + 30], [-40, jy + 30]].map(([x, y]) => [x * sent, y] as P), J.PT); // sombra entre as coxas
    c.save(); c.translate(0, om);
    // tronco
    const ab = lerp(52, 6, sent), lg = lerp(118, 128, sent);
    const tronco = `M-46,-22 C-88,-16 -138,-6 -146,46 C-140,120 -118,200 -${lg - 8},250 L-${lg},${322 + ab} C-70,${336 + ab} 70,${336 + ab} ${lg},${322 + ab} L${lg - 8},250 C118,200 140,120 146,46 C138,-6 88,-16 46,-22Z`;
    tinta(c, tronco, r.casaco, [`M20,-30 L140,-30 L140,${360 + ab} L4,${360 + ab} L4,150Z`, r.casacoS, G.escuro]);
    tinta(c, "M-46,-22 L46,-22 L22,170 L0,214 L-22,170Z", J.PB, ["M8,-22 L60,-22 L30,214 L0,214Z", J.PE]);
    tinta(c, "M-56,34 L0,96 L56,34 L40,196 L0,240 L-40,196Z", r.colete, ["M0,30 L70,30 L50,240 L0,240Z", r.coleteS]);
    for (const y of [128, 164, 198]) circ(c, -7, y, 4.6, J.LC);
    traco(c, curva([[-7, 164], [-26, 182], [-44, 170]], 8), J.LC, 3.4);
    for (const s of [-1, 1]) { c.save(); c.scale(s, 1); mancha(c, "M-44,-24 L-66,-10 L-86,52 L-62,58 L-68,76 L-6,216 C-26,150 -44,90 -44,-24Z", s > 0 ? r.lapela : r.casacoS); traco(c, [[-66, -10], [-86, 52], [-62, 58], [-68, 76], [-6, 216]], s > 0 ? r.casacoS : J.PT, 3); c.restore(); }
    for (const y of [252, 290]) circ(c, 12, y, 6.5, J.PT);
    if (gola) gola(c);
    else { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); mancha(c, "M0,-6 L-40,-46 L-48,-16 L-22,12Z", s > 0 ? J.PB : J.PE); c.restore(); } mancha(c, "M0,2 C-16,-12 -36,-18 -40,-4 C-42,12 -36,22 -30,22 C-18,20 -8,14 0,8 C8,14 18,20 30,22 C36,22 42,12 40,-4 C36,-18 16,-12 0,2Z", r.gravata); circ(c, 0, 5, 8.5, J.V1); }
    if (!bracos) for (const s of [-1, 1]) manga(c, r, s, [s * lerp(152, 160, sent), lerp(158, 186, sent)], [s * lerp(142, 82, sent), lerp(300, jy - om - 18, sent)]);
    c.save(); c.translate(0, -34); cabeca(c); c.restore(); if (bracos) bracos(c); c.restore();
  };
  return { cadeira, cone, balanca, martelo, base, cortina, juri, corpo, manga, LADO, ALT, BRACO };
};
