import { type Ctx, type P, clamp, lerp, poli, quartos, sorteio, vira } from "../../anuncios/krakatit/base";
import { K, type Tramas, amostra, curva, deP, em, fita, forma, mancha, mistura, traco } from "../classico/kit";

// A ceia: cada peça em torno da própria origem (o pé dela), com luz vindo da esquerda e de cima, como no elenco do Twain.
export const criaCeia = (G: Tramas) => {
  const trama = (c: Ctx, d: string | Path2D, t: CanvasPattern, a = 1) => { c.save(); c.globalAlpha *= a; c.fillStyle = t; c.fill(typeof d === "string" ? new Path2D(d) : d); c.restore(); };
  const elipse = (x: number, y: number, rx: number, ry: number) => { const p = new Path2D(); p.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, 7); return p; };

  /** Tudo menos uma elipse: o lado de sombra das coisas redondas. */
  const menos = (x: number, y: number, rx: number, ry: number) => { const p = new Path2D(); p.rect(-4000, -4000, 8000, 8000); p.addPath(elipse(x, y, rx, ry)); return p; };

  /** Prato de raio r visto com achatamento f (1 = de frente). g gira o desenho da borda. limpo 0..1: marcas de quem já comeu. */
  const prato = (c: Ctx, x: number, y: number, r: number, f: number, g = 0, sujo = 0) => {
    const ry = r * f, esp = r * 0.075 * (1 - f);
    c.fillStyle = K.CS; c.fill(elipse(x, y + esp * 1.5, r * 0.9, ry * 0.94)); c.fillStyle = K.CE; c.fill(elipse(x, y + esp, r, ry));
    const fora = elipse(x, y, r, ry); c.fillStyle = K.CR; c.fill(fora);
    c.save(); c.clip(fora);
    c.save(); const s = new Path2D(); s.rect(x - 2 * r, y - 2 * r, 4 * r, 4 * r); s.ellipse(x - r * 0.08, y - ry * 0.08, r * 0.98, ry * 0.98, 0, 0, 7); c.fillStyle = K.CE; c.fill(s, "evenodd"); c.restore();
    c.save(); c.translate(x, y); c.scale(1, f);
    c.beginPath(); c.arc(0, 0, r * 0.93, 0, 7); c.strokeStyle = K.OU; c.lineWidth = r * 0.03; c.stroke();
    for (let i = 0; i < 16; i++) { const a = g + (i * Math.PI) / 8, u: P = [Math.cos(a), Math.sin(a)], v: P = [-u[1], u[0]], R = r * 0.795, l = r * (i % 2 ? 0.045 : 0.085), w = r * (i % 2 ? 0.026 : 0.045); poli(c, [[u[0] * (R - l), u[1] * (R - l)], [u[0] * R + v[0] * w, u[1] * R + v[1] * w], [u[0] * (R + l), u[1] * (R + l)], [u[0] * R - v[0] * w, u[1] * R - v[1] * w]], i % 2 ? K.OU : K.VM); }
    c.restore();
    c.fillStyle = K.CE; c.fill(elipse(x, y, r * 0.655, ry * 0.655)); c.fillStyle = K.CS; c.globalAlpha = 0.55; c.fill(elipse(x - r * 0.012, y - ry * 0.012, r * 0.645, ry * 0.645)); c.globalAlpha = 1;
    c.fillStyle = K.CR; c.fill(elipse(x + r * 0.014, y + ry * 0.02, r * 0.632, ry * 0.632));
    trama(c, fora, G.leve, 0.4);
    if (sujo > 0) { const q = sorteio(21); for (let i = 0; i < 22; i++) { const a = q() * 6.28, d = q() * 0.56 * r, b = (3 + q() * 8) * (r / 300) * sujo; c.fillStyle = [K.OE, K.OU, K.MA, K.VM][i % 4]; c.fill(elipse(x + Math.cos(a) * d, y + Math.sin(a) * d * f, b, b * lerp(0.7, 1, f))); } }
    c.restore();
  };

  // ---------- comida ----------
  const COXA = "M-60,4 C-84,-64 -46,-122 -17,-172 L17,-172 C46,-122 84,-64 60,4 C46,48 -46,48 -60,4Z";
  const coxa = (c: Ctx, x: number, y: number, k: number, g: number, esc: boolean) => em(c, x, y, k, g, () => {
    forma(c, "M-13,-160 L-12,-222 C-30,-232 -26,-256 -6,-250 C2,-264 26,-252 18,-234 L13,-160Z", K.CR, () => mancha(c, "M2,-280 L60,-280 L60,-150 L2,-150Z", K.CE));
    forma(c, COXA, esc ? K.MA : K.OE, () => { mancha(c, "M8,-190 C44,-110 50,-40 10,60 L120,60 L120,-190Z", esc ? K.MD : K.MA); mancha(c, "M-46,-24 C-52,-66 -34,-104 -20,-126 C-26,-90 -32,-60 -28,-22 C-32,-4 -44,-6 -46,-24Z", esc ? K.OE : K.OU); trama(c, COXA, G.ouro, 0.7); });
    // papelote
    const z: P[] = [[-24, -156]]; for (let i = 0; i <= 6; i++) z.push([-30 + i * 10, i % 2 ? -190 : -208]); z.push([24, -156]);
    poli(c, z, K.CR); poli(c, [[4, -156], [4, -200], [10, -190], [20, -208], [30, -208], [24, -156]], K.CE); mancha(c, "M-26,-164 L26,-164 L24,-150 L-24,-150Z", K.VM);
  });
  const PEITO = "M0,-240 C96,-240 176,-172 186,-82 C190,-26 150,6 0,6 C-150,6 -190,-26 -186,-82 C-176,-172 -96,-240 0,-240Z";
  const peru = (c: Ctx, x: number, y: number, k: number, g = 0) => em(c, x, y, k, g, () => {
    forma(c, PEITO, K.OE, () => {
      mancha(c, "M40,-260 C150,-180 150,-60 60,20 L240,20 L240,-260Z", K.MA); trama(c, PEITO, G.ouro, 0.9);
      mancha(c, "M-128,-92 C-124,-156 -76,-202 -16,-212 C-60,-176 -88,-130 -92,-74 C-98,-50 -126,-56 -128,-92Z", K.OU); mancha(c, "M-106,-104 C-100,-146 -74,-174 -44,-188 C-68,-158 -82,-128 -84,-98 C-88,-86 -104,-88 -106,-104Z", K.OC);
      traco(c, curva([[6, -236], [14, -170], [8, -96], [0, -30]], 10), K.MA, 7);
      for (const [a, b] of [[-46, -120], [-30, -64], [52, -140], [70, -84], [36, -40]] as P[]) traco(c, [[a, b], [a + 16, b + 7]], K.MA, 5);
    });
    coxa(c, -160, -24, 0.94, -0.52, false); coxa(c, 164, -24, 0.94, 0.52, true);
    for (const s of [-1, 1]) forma(c, s < 0 ? "M-196,-18 C-190,-66 -140,-74 -104,-46 C-84,-28 -90,2 -118,8 C-150,14 -190,12 -196,-18Z" : "M196,-18 C190,-66 140,-74 104,-46 C84,-28 90,2 118,8 C150,14 190,12 196,-18Z", s < 0 ? K.OU : K.OE, () => mancha(c, s < 0 ? "M-210,-10 C-160,6 -120,-2 -80,-30 L-80,30 L-210,30Z" : "M80,-20 C120,4 160,2 210,-24 L210,30 L80,30Z", s < 0 ? K.OE : K.MA));
  });
  const rf = sorteio(61), GRAOS = Array.from({ length: 74 }, () => [(rf() * 2 - 1), rf(), 4 + rf() * 7, Math.floor(rf() * 6)] as const);
  const MONTE = "M-296,6 C-282,-62 -190,-104 0,-108 C190,-104 282,-62 296,6 C210,62 -210,62 -296,6Z";
  const farofa = (c: Ctx, x: number, y: number, k: number, alto = 1) => em(c, x, y, k, 0, () => forma(c, MONTE, K.OU, () => {
    mancha(c, "M80,-120 C190,-70 180,20 90,70 L320,70 L320,-120Z", K.OE); trama(c, MONTE, G.ouro, 1);
    for (const [a, b, s, q] of GRAOS) { const X = a * 280, Y = lerp(48, -96, b * (1 - a * a * 0.75)); poli(c, [[X - s, Y], [X, Y - s * 0.7], [X + s, Y + s * 0.2], [X, Y + s * 0.7]], [K.OC, K.CR, K.MA, K.OC, K.VM, K.V2][q]); }
  }), k * alto);
  const UV: P[] = [[-46, -58], [0, -66], [46, -56], [-70, -22], [-24, -28], [22, -30], [66, -20], [-50, 12], [-4, 8], [42, 12], [-26, 44], [20, 46], [-2, 76]];
  const uvas = (c: Ctx, x: number, y: number, k: number, g = 0) => em(c, x, y, k, g, () => {
    traco(c, curva([[0, -70], [6, -100], [26, -122]], 6), K.MA, 10);
    UV.forEach(([a, b], i) => { c.fillStyle = K.V1; c.fill(elipse(a, b, 31, 31)); c.fillStyle = i % 3 === 0 ? K.V3 : K.V2; c.fill(elipse(a - 3, b - 3, 27, 27)); c.fillStyle = K.CR; c.globalAlpha = 0.75; c.fill(elipse(a - 12, b - 13, 6, 8)); c.globalAlpha = 1; });
    forma(c, "M4,-90 C-34,-136 -84,-124 -100,-92 C-70,-98 -76,-72 -48,-76 C-40,-58 -10,-66 4,-90Z", K.V3, () => mancha(c, "M4,-90 C-40,-104 -70,-104 -100,-92 L-60,-40 L10,-60Z", K.V2));
  });
  const laranja = (c: Ctx, x: number, y: number, k: number, g = 0) => em(c, x, y, k, g, () => {
    c.fillStyle = K.OE; c.fill(elipse(3, 4, 60, 60)); c.fillStyle = K.OU; c.fill(elipse(0, 0, 60, 60)); c.fillStyle = K.CR; c.fill(elipse(0, 0, 51, 51));
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, m = 0.34; poli(c, [[Math.cos(a) * 7, Math.sin(a) * 7], [Math.cos(a - m) * 44, Math.sin(a - m) * 44], [Math.cos(a) * 47, Math.sin(a) * 47], [Math.cos(a + m) * 44, Math.sin(a + m) * 44]], i % 2 ? K.OU : K.VC); }
  });
  const cereja = (c: Ctx, x: number, y: number, k: number) => em(c, x, y, k, 0, () => { traco(c, curva([[0, -18], [8, -42], [26, -60]], 6), K.V2, 5); c.fillStyle = K.VE; c.fill(elipse(2, 2, 24, 24)); c.fillStyle = K.VM; c.fill(elipse(-1, -1, 22, 22)); c.fillStyle = K.CR; c.fill(elipse(-9, -9, 5, 6)); });
  const folha = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => { forma(c, "M0,0 C30,-46 96,-52 150,0 C96,46 30,40 0,0Z", K.V3, () => mancha(c, "M0,0 L150,0 L150,60 L0,60Z", K.V2)); traco(c, [[6, 0], [130, 0]], K.V1, 4); });
  const PAPEL = "M-104,0 L-122,-176 L122,-176 L104,0 C60,14 -60,14 -104,0Z", CUPULA = "M-126,-168 C-168,-250 -92,-330 0,-330 C92,-330 168,-250 126,-168 C60,-146 -60,-146 -126,-168Z";
  const panetone = (c: Ctx, x: number, y: number, k: number, g = 0) => em(c, x, y, k, g, () => {
    forma(c, PAPEL, K.VM, () => { mancha(c, "M30,-200 L140,-200 L140,30 L20,30Z", K.VE); for (const y0 of [-150, -40]) mancha(c, `M-130,${y0} C-60,${y0 + 14} 60,${y0 + 14} 130,${y0} L130,${y0 + 14} C60,${y0 + 28} -60,${y0 + 28} -130,${y0 + 14}Z`, K.OU); for (let i = -2; i <= 2; i++) mancha(c, `M${i * 46},-116 L${i * 46 + 15},-88 L${i * 46},-60 L${i * 46 - 15},-88Z`, K.OC); trama(c, PAPEL, G.verm, 0.6); });
    forma(c, CUPULA, K.OE, () => { mancha(c, "M34,-350 C120,-270 110,-190 50,-130 L200,-130 L200,-350Z", K.MA); mancha(c, "M-112,-220 C-104,-274 -60,-306 -14,-310 C-54,-280 -78,-244 -82,-206 C-96,-198 -112,-204 -112,-220Z", K.OU); trama(c, CUPULA, G.ouro, 0.9); for (const [a, b, q] of [[-40, -230, 0], [10, -284, 1], [52, -222, 2], [-74, -188, 1], [92, -254, 0], [8, -196, 2]] as [number, number, number][]) mancha(c, `M${a - 11},${b} L${a},${b - 9} L${a + 12},${b + 2} L${a},${b + 10}Z`, [K.VM, K.V2, K.VC][q]); });
  });
  const CASCA = "M0,-210 C70,-210 102,-150 100,-90 C98,-30 62,6 0,6 C-62,6 -98,-30 -100,-90 C-102,-150 -70,-210 0,-210Z";
  const abacaxi = (c: Ctx, x: number, y: number, k: number, g = 0) => em(c, x, y, k, g, () => {
    for (const [a, l, w, q] of [[-0.95, 120, 30, 0], [0.95, 120, 30, 1], [-0.62, 160, 34, 1], [0.62, 160, 34, 0], [-0.3, 196, 36, 0], [0.3, 196, 36, 1], [0, 222, 38, 2]] as [number, number, number, number][]) em(c, 0, -196, 1, a, () => { poli(c, curva([[-w / 2, 8], [-w * 0.6, -l * 0.5], [0, -l]], 6).concat(curva([[0, -l], [w * 0.6, -l * 0.5], [w / 2, 8]], 6)), [K.V2, K.V1, K.V3][q]); poli(c, curva([[0, 8], [0, -l * 0.5], [0, -l]], 6).concat(curva([[0, -l], [w * 0.6, -l * 0.5], [w / 2, 8]], 6)), [K.V1, K.V0, K.V2][q]); });
    forma(c, CASCA, K.OU, () => { mancha(c, "M30,-230 C100,-150 90,-40 20,20 L140,20 L140,-230Z", K.OE); for (let i = -6; i <= 6; i++) { traco(c, [[i * 36 - 120, -220], [i * 36 + 120, 20]], K.MA, 4); traco(c, [[i * 36 + 120, -220], [i * 36 - 120, 20]], K.MA, 4); } for (let j = 0; j < 7; j++) for (let i = -3; i <= 3; i++) { c.fillStyle = i > 0 ? K.OU : K.OC; c.fill(elipse(i * 36 + (j % 2) * 18, -205 + j * 36, 5, 5)); } });
  });

  // ---------- mesa posta ----------
  const TALHER = { noite: [K.OU, K.OE, K.OC], dia: [K.CR, K.CE, K.CR] };
  type Luz = keyof typeof TALHER;
  const garfo = (c: Ctx, x: number, y: number, k: number, g: number, l: Luz = "noite", ky = k) => em(c, x, y, k, g, () => {
    const [a, b] = TALHER[l]; const d = "M-11,150 C-20,120 -8,60 -6,-30 C-34,-44 -40,-70 -38,-100 L-36,-176 L-26,-176 L-24,-104 L-16,-104 L-14,-178 L-4,-178 L-3,-104 L3,-104 L4,-178 L14,-178 L16,-104 L24,-104 L26,-176 L36,-176 L38,-100 C40,-70 34,-44 6,-30 C8,60 20,120 11,150 C6,162 -6,162 -11,150Z";
    forma(c, d, a, () => mancha(c, "M2,-200 L60,-200 L60,180 L2,180Z", b));
  }, ky);
  const faca = (c: Ctx, x: number, y: number, k: number, g: number, l: Luz = "noite", ky = k) => em(c, x, y, k, g, () => {
    const [a, b] = TALHER[l]; forma(c, "M-12,150 L-12,-6 L-16,-10 L-16,-120 C-16,-160 0,-186 14,-190 L14,-10 L12,-6 L12,150 C10,164 -10,164 -12,150Z", l === "noite" ? K.CR : a, () => { mancha(c, "M2,-200 L60,-200 L60,-8 L2,-8Z", K.CE); mancha(c, "M-40,-8 L40,-8 L40,180 L-40,180Z", l === "noite" ? a : K.VM); mancha(c, "M1,-8 L40,-8 L40,180 L1,180Z", l === "noite" ? b : K.VE); });
  }, ky);
  const BOJO = "M-66,-312 C-78,-214 -52,-160 0,-156 C52,-160 78,-214 66,-312Z";
  /** Taça: o vinho fica na horizontal (ou puxado) enquanto ela inclina. */
  const taca = (c: Ctx, x: number, y: number, k: number, g: number, puxa = 0) => em(c, x, y, k, g, () => {
    c.fillStyle = K.CE; c.fill(elipse(0, 0, 60, 14)); c.fillStyle = K.CR; c.fill(elipse(-2, -4, 58, 13)); mancha(c, "M-7,-6 L-5,-160 L5,-160 L7,-6Z", K.CR); mancha(c, "M1,-6 L1,-160 L5,-160 L7,-6Z", K.CE);
    c.save(); c.globalAlpha = 0.24; mancha(c, BOJO, K.CR); c.restore();
    c.save(); c.clip(new Path2D(BOJO)); const s = Math.tan(-g + puxa), q = (X: number) => -252 + X * s; poli(c, [[-90, q(-90)], [90, q(90)], [90, -140], [-90, -140]], K.VM); poli(c, [[14, q(14)], [90, q(90)], [90, -140], [14, -140]], K.VE); poli(c, [[-90, q(-90)], [90, q(90)], [90, q(90) + 11], [-90, q(-90) + 11]], K.VC); c.restore();
    c.strokeStyle = K.CR; c.lineWidth = 6; c.lineJoin = "round"; c.stroke(new Path2D(BOJO)); traco(c, curva([[-46, -290], [-52, -236], [-40, -196]], 8), K.CR, 8);
  });
  /** Castiçal: a chama deita para o lado de quem puxa. */
  const vela = (c: Ctx, x: number, y: number, k: number, g: number, puxa: number, t: number, dia = false) => em(c, x, y, k, g, () => {
    const a = dia ? K.V2 : K.OU, b = dia ? K.V1 : K.OE;
    forma(c, "M-66,0 C-60,-26 -20,-30 -14,-44 L-10,-120 L-26,-140 L-40,-172 L40,-172 L26,-140 L10,-120 L14,-44 C20,-30 60,-26 66,0 C40,10 -40,10 -66,0Z", a, () => mancha(c, "M2,-200 L90,-200 L90,20 L2,20Z", b));
    forma(c, "M-20,-172 L-20,-330 C-12,-338 12,-338 20,-330 L20,-172Z", K.CR, () => { mancha(c, "M4,-340 L40,-340 L40,-160 L4,-160Z", K.CE); mancha(c, "M-20,-330 L-8,-334 L-8,-290 C-8,-280 -20,-280 -20,-290Z", K.CE); });
    traco(c, [[0, -332], [puxa * 8, -348]], K.PT, 4);
    const f = (s: number, h: number) => { const px = puxa * h * 0.95, tr = 5 * Math.sin(t * 13) + 3 * Math.sin(t * 23); return new Path2D(`M0,-340 C${-26 * s},-352 ${-24 * s + px * 0.2},${-340 - h * 0.55} ${px + tr},${-344 - h * (1 - Math.abs(puxa) * 0.32)} C${26 * s + px * 0.5},${-340 - h * 0.5} ${28 * s},-350 0,-340Z`); };
    c.fillStyle = dia ? K.VC : K.OU; c.fill(f(1, 100)); c.fillStyle = K.CR; c.fill(f(0.52, 58));
  });
  const GARRAFA = "M-52,0 L-54,-190 C-54,-250 -22,-262 -20,-306 L-20,-392 L20,-392 L20,-306 C22,-262 54,-250 54,-190 L52,0 C30,10 -30,10 -52,0Z";
  const garrafa = (c: Ctx, x: number, y: number, k: number, g: number, dia = false) => em(c, x, y, k, g, () => {
    forma(c, GARRAFA, K.V2, () => { mancha(c, "M12,-420 L90,-420 L90,20 L12,20Z", K.V1); mancha(c, "M-40,-184 C-40,-220 -26,-240 -18,-256 L-24,-120 L-40,-110Z", K.V3); mancha(c, "M-60,-160 L60,-160 L60,-52 L-60,-52Z", K.CR); mancha(c, "M12,-160 L60,-160 L60,-52 L12,-52Z", K.CE); mancha(c, "M0,-140 L16,-106 L0,-72 L-16,-106Z", K.VM); mancha(c, "M-60,-420 L60,-420 L60,-312 L-60,-300Z", dia ? K.VM : K.OU); mancha(c, "M6,-420 L60,-420 L60,-312 L6,-306Z", dia ? K.VE : K.OE); trama(c, GARRAFA, G.escuro, 0.35); });
  });
  const cadeira = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => {
    for (const s of [-1, 1]) { forma(c, `M${s * 104 - 15},0 L${s * 112 - 15},-420 L${s * 112 + 15},-420 L${s * 104 + 15},0Z`, K.MA, () => mancha(c, `M${s * 108 + 2},-430 L${s * 108 + 40},-430 L${s * 108 + 40},10 L${s * 108 + 2},10Z`, K.MD)); c.fillStyle = K.OE; c.fill(elipse(s * 112, -436, 20, 22)); c.fillStyle = K.OU; c.fill(elipse(s * 112 - 4, -440, 14, 16)); }
    for (let i = -2; i <= 2; i++) { c.fillStyle = K.MD; c.fillRect(i * 38 - 6, -330, 12, 330); c.fillStyle = K.MA; c.fillRect(i * 38 - 6, -330, 6, 330); }
    forma(c, "M-104,-400 C-60,-436 60,-436 104,-400 L104,-322 C60,-346 -60,-346 -104,-322Z", K.MA, () => { mancha(c, "M20,-440 L120,-440 L120,-300 L20,-300Z", K.MD); mancha(c, "M0,-404 L14,-382 L0,-360 L-14,-382Z", K.OU); });
  });
  /** Mesa redonda com toalha até o chão (pé em y1). */
  const toalhaP = (y: number, y1: number, rx: number, ry: number) => { const v: P[] = []; for (let i = 0; i <= 24; i++) { const a = Math.PI + (i / 24) * Math.PI; v.push([540 + Math.cos(a) * rx, y + Math.sin(a) * ry]); } for (let i = 1; i < 14; i++) v.push([540 + rx + 22 * (i / 14), lerp(y, y1, i / 14)]); for (let i = 0; i <= 48; i++) { const u = i / 48; v.push([lerp(540 + rx + 22, 540 - rx - 22, u), y1 + 22 * Math.sin(u * Math.PI * 9) + 40 * Math.sin(u * Math.PI)]); } for (let i = 13; i > 0; i--) v.push([540 - rx - 22 * (i / 14), lerp(y, y1, i / 14)]); return v; };
  const mesa = (c: Ctx, y: number, y1: number, cor: [string, string, string], tr: CanvasPattern, rx = 640, ry = 112) => {
    const d = deP(toalhaP(y, y1, rx, ry)); c.fillStyle = cor[0]; c.fill(d);
    c.save(); c.clip(d);
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, a = Math.PI * (1 - u), X = 540 + Math.cos(a) * rx, Y = y + Math.sin(a) * ry, w = 34 + 26 * Math.sin(a); poli(c, [[X, Y], [X + w * 0.5 + (X - 540) * 0.04, y1 + 90], [X - w + (X - 540) * 0.04, y1 + 90]], cor[1]); }
    c.globalAlpha = 0.5; c.fillStyle = cor[1]; c.fillRect(760, y - 200, 600, y1); c.globalAlpha = 1;
    const topo = elipse(540, y, rx, ry); c.fillStyle = cor[0]; c.fill(topo); c.save(); c.clip(topo); c.globalAlpha = 0.5; mancha(c, `M760,${y - 200} L1400,${y - 200} L1400,${y + 200} L700,${y + 200}Z`, cor[1]); c.restore();
    c.globalAlpha = 0.75; c.fillStyle = tr; c.fill(d); c.globalAlpha = 1;
    c.beginPath(); c.ellipse(540, y, rx, ry, 0, 0, Math.PI); c.strokeStyle = cor[2]; c.lineWidth = 7; c.stroke(); c.restore();
  };
  const sombra = (c: Ctx, x: number, y: number, r: number, cor: string, f = 0.24) => { c.save(); c.globalAlpha *= 0.85; c.fillStyle = cor; c.fill(elipse(x + r * 0.05, y + r * 0.05, r, r * f)); c.restore(); };

  // ---------- Newton: peruca de vapor e casaca de toalha ----------
  const NUVEM = "M-10,120 C-90,150 -190,120 -200,40 C-270,20 -280,-70 -210,-104 C-214,-190 -110,-232 -50,-184 C-10,-250 110,-240 130,-160 C210,-150 236,-50 176,-4 C200,70 130,130 70,104 C48,132 16,138 -10,120Z";
  const PERUCA = "M544,628 C520,566 430,560 398,616 C330,618 296,692 334,744 C282,774 276,850 322,884 C272,920 272,1000 326,1028 C286,1068 300,1150 366,1160 C390,1206 470,1200 484,1150 C516,1116 506,1066 474,1046 C500,1010 490,960 456,944 C446,900 428,862 424,812 C420,752 454,702 500,690 C524,684 540,676 544,660Z";
  const nuvemQ = quartos(amostra(NUVEM, 120)), perucaQ = quartos(amostra(PERUCA, 160).reverse());
  const CACHOS: [number, number, number, number][] = [[424, 628, 44, 0.3], [366, 690, 46, 0.8], [350, 812, 46, 0.4], [414, 760, 0, 0], [346, 956, 48, 0.6], [418, 884, 34, 0.2], [430, 1000, 40, 0.9], [378, 1100, 48, 0.5], [446, 1118, 36, 0.1]];
  /** Meia peruca. k: 0 nuvem de vapor em n, 1 peruca no lugar. */
  const meiaPeruca = (c: Ctx, dir: boolean, k: number, n: { x: number; y: number; k: number }, rug = 0) => {
    const A = nuvemQ.map((q) => q.map(([x, y], i) => [n.x + x * n.k * (dir ? -1 : 1) * (1 + 0.03 * Math.sin(rug + i)), n.y + y * n.k] as P)), B = perucaQ.map((q) => q.map(([x, y]) => (dir ? [1080 - x, y] : [x, y]) as P));
    const v = vira(A, B, k, 40), d = deP(v), det = clamp((k - 0.62) / 0.38);
    c.fillStyle = mistura(K.CR, dir ? K.CE : "#F0E1BF", k); c.fill(d); c.save(); c.clip(d);
    c.save(); c.translate(-34, lerp(-34, -10, k)); const o = new Path2D(); o.rect(-2000, -2000, 6000, 6000); o.addPath(d); c.fillStyle = mistura(K.CE, K.CS, k); c.fill(o, "evenodd"); c.restore(); trama(c, d, G.leve, 0.7);
    if (det > 0) for (const [x, y, r, f] of CACHOS) { if (!r) continue; const X = dir ? 1080 - x : x, s = dir ? -1 : 1, e: P[] = Array.from({ length: 22 }, (_, i) => { const u = i / 21, a = s * (f + u * 7.4) + (dir ? 0 : Math.PI), R = r * det * (1 - u * 0.86); return [X + Math.cos(a) * R, y + Math.sin(a) * R] as P; }); traco(c, e, K.CS, 7 * det); traco(c, e.map(([a, b]) => [a - 4, b - 5] as P), K.CR, 5 * det); }
    c.restore();
  };
  const CASACA = "M540,1030 C440,1032 380,1052 318,1084 C224,1130 176,1210 148,1340 C116,1490 98,1700 88,1960 L992,1960 C982,1700 964,1490 932,1340 C904,1210 856,1130 762,1084 C700,1052 640,1032 540,1030Z";
  const casacaQ = quartos(amostra(CASACA, 160).reverse());
  /** k 0 = toalha da mesa em y (com o pé em y1), 1 = casaca. */
  const casaca = (c: Ctx, k: number, toalha: P[]) => {
    const v = vira(quartos(toalha), casacaQ, k, 40), d = deP(v), det = clamp((k - 0.7) / 0.3);
    c.fillStyle = K.VM; c.fill(d); c.save(); c.clip(d);
    c.fillStyle = K.VE; c.fillRect(lerp(760, 540, k), 600, 900, 1500); trama(c, d, G.verm, 0.8);
    if (det > 0) {
      const y = 260 * (1 - det);
      c.translate(0, y); mancha(c, "M470,1030 L610,1030 C640,1300 640,1600 660,1980 L420,1980 C440,1600 440,1300 470,1030Z", K.OU); mancha(c, "M540,1030 L610,1030 C640,1300 640,1600 660,1980 L540,1980Z", K.OE); c.globalAlpha = 0.5; c.fillStyle = G.ouro; c.fillRect(420, 1030, 240, 950); c.globalAlpha = 1;
      for (let i = 0; i < 6; i++) { const Y = 1330 + i * 92; c.fillStyle = K.MA; c.fill(elipse(541, Y + 2, 15, 15)); c.fillStyle = K.OC; c.fill(elipse(538, Y - 1, 12, 12)); }
      for (const s of [0, 1]) { c.save(); if (s) { c.translate(1080, 0); c.scale(-1, 1); } mancha(c, "M470,1024 C452,1200 446,1500 424,1980 L356,1980 C392,1600 398,1240 414,1040Z", s ? "#6E1F18" : K.VC); traco(c, curva([[434, 1040], [420, 1240], [412, 1500], [390, 1960]], 10), K.OU, 7); for (let i = 0; i < 5; i++) { const Y = 1280 + i * 130, X = 384 - i * 5; traco(c, [[X - 60, Y], [X - 6, Y + 4]], K.OU, 8); c.fillStyle = K.OE; c.fill(elipse(X - 68, Y, 15, 15)); c.fillStyle = K.OC; c.fill(elipse(X - 71, Y - 3, 11, 11)); } traco(c, curva([[252, 1240], [224, 1440], [236, 1660], [214, 1960]], 10), s ? "#5E1712" : K.VE, 8); c.restore(); }
      c.translate(0, -y);
    }
    c.restore();
  };
  const JABO = (n: number): string => { const y = n * 82, w = 58 + n * 17; return `M${-w * 0.5},${y} C${-w},${y + 34} ${-w * 1.05},${y + 78} ${-w},${y + 102} C${-w * 0.8},${y + 84} ${-w * 0.66},${y + 120} ${-w * 0.46},${y + 108} C${-w * 0.3},${y + 92} ${-w * 0.16},${y + 130} 0,${y + 116} C${w * 0.16},${y + 130} ${w * 0.3},${y + 92} ${w * 0.46},${y + 108} C${w * 0.66},${y + 120} ${w * 0.8},${y + 84} ${w},${y + 102} C${w * 1.05},${y + 78} ${w},${y + 34} ${w * 0.5},${y}Z`; };
  const jabo = (c: Ctx, x: number, y: number, k: number, g = 0) => em(c, x, y, k, g, () => { for (let n = 2; n >= 0; n--) { const w = 58 + n * 17, y0 = n * 82; forma(c, JABO(n), K.CR, () => { mancha(c, `M8,${y0 - 10} L160,${y0 - 10} L160,${y0 + 160} L20,${y0 + 160}Z`, K.CE); for (const s of [-0.5, 0, 0.5]) traco(c, [[s * w * 0.5, y0 + 18], [s * w * 1.1, y0 + 96]], K.CS, 5); }); } forma(c, "M-74,-30 C-50,-46 50,-46 74,-30 C80,-6 76,16 66,26 C30,40 -30,40 -66,26 C-76,16 -80,-6 -74,-30Z", K.CR, () => { mancha(c, "M6,-60 L100,-60 L100,60 L16,60Z", K.CE); traco(c, [[-60, -6], [60, -4]], K.CS, 5); }); });

  // ---------- Terra e mostrador ----------
  const TERRAS = ["M-60,-120 C-10,-150 70,-130 80,-80 C110,-60 90,-10 50,-6 C40,30 70,60 40,100 C10,140 -20,110 -20,60 C-60,50 -80,10 -60,-30 C-90,-60 -90,-100 -60,-120Z", "M-90,-40 C-60,-80 40,-90 90,-50 C130,-30 110,30 60,30 C40,70 -20,60 -40,30 C-90,30 -120,-10 -90,-40Z", "M-40,-50 C0,-80 60,-60 60,-10 C70,40 10,70 -30,50 C-70,40 -70,-20 -40,-50Z"];
  const globo = (c: Ctx, x: number, y: number, r: number, g: number, some = 0, tr = 1) => { const d = elipse(x, y, r, r);
    c.fillStyle = K.V2; c.fill(d); c.save(); c.clip(d); c.translate(x, y); c.scale(r / 300, r / 300);
    [[0, 0, -40, 1.05], [420, 1, 90, 0.95], [250, 2, -170, 0.8], [640, 0, 60, 0.9], [830, 2, -90, 1.1], [980, 1, 170, 0.8]].forEach(([a, i, b, k]) => { const X = ((((a + g * 300) % 1200) + 1200) % 1200) - 600; if (Math.abs(X) < 420) { const q = Math.sqrt(Math.max(0.02, 1 - (X / 420) ** 2)); em(c, X, b, k * q * (1 - some), 0, () => mancha(c, TERRAS[i], K.V3), k * (1 - some)); } });
    c.fillStyle = K.V1; c.globalAlpha = 0.85; c.fill(menos(-46, -46, 320, 320), "evenodd"); c.globalAlpha = 0.45 * tr; c.fillStyle = G.escuro; if (tr > 0) c.fillRect(-320, -320, 640, 640); c.restore(); };
  /** Mostrador de balança; abre 0..1 de dentro para fora. v = ângulo do ponteiro (0 = no zero). */
  const mostrador = (c: Ctx, x: number, y: number, r: number, abre: number, v: number) => { c.save(); c.translate(x, y);
    const R = r * abre; c.fillStyle = K.OE; c.fill(elipse(4, 6, R * 1.1, R * 1.1)); c.fillStyle = K.OU; c.fill(elipse(0, 0, R * 1.1, R * 1.1)); c.fillStyle = K.CR; c.fill(elipse(0, 0, R * 0.95, R * 0.95));
    c.save(); c.clip(elipse(0, 0, R * 0.95, R * 0.95)); c.fillStyle = K.CE; c.fill(menos(-r * 0.06, -r * 0.06, r * 0.95, r * 0.95), "evenodd");
    for (let i = 0; i < 25; i++) { const a = -Math.PI / 2 + (i - 12) * 0.2, m = i % 4 === 0; traco(c, [[Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86], [Math.cos(a) * r * (m ? 0.7 : 0.78), Math.sin(a) * r * (m ? 0.7 : 0.78)]], i === 12 ? K.VM : K.V0, m ? 8 : 4, "butt"); }
    c.beginPath(); c.ellipse(0, r * 0.52, r * 0.095, r * 0.15, 0, 0, 7); c.strokeStyle = K.V0; c.lineWidth = r * 0.05; c.stroke();
    em(c, 0, 0, r / 200, v, () => { poli(c, [[-9, 30], [0, -142], [9, 30]], K.VM); poli(c, [[0, 30], [0, -142], [9, 30]], K.VE); });
    c.fillStyle = K.OE; c.fill(elipse(1, 1, r * 0.085, r * 0.085)); c.fillStyle = K.OU; c.fill(elipse(-1, -1, r * 0.07, r * 0.07)); c.restore(); c.restore(); };
  const pinheiro = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => { c.fillStyle = K.MA; c.fillRect(-14, -60, 28, 70); for (const [a, b, w] of [[-50, -190, 120], [-140, -270, 96], [-220, -350, 70]]) { poli(c, [[-w, a], [0, b], [w, a]], K.V1); poli(c, [[0, a], [0, b], [w, a]], K.V0); } });
  const casa = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => { c.fillStyle = K.CR; c.fillRect(-110, -150, 220, 160); c.fillStyle = K.CE; c.fillRect(20, -150, 90, 160); c.fillStyle = K.VE; c.fillRect(60, -300, 40, 90); poli(c, [[-146, -146], [0, -270], [146, -146]], K.VM); poli(c, [[0, -146], [0, -270], [146, -146]], K.VE); c.fillStyle = K.V1; c.fillRect(-26, -90, 52, 100); c.fillStyle = K.OU; c.fillRect(-90, -110, 44, 44); c.fillRect(46, -110, 44, 44); });

  /** A aranha depois de repetir: barriga de bola. */
  const barriga = (c: Ctx, x: number, y: number, r: number, am = 0) => em(c, x, y, r / 150, 0, () => { const d = "M0,-150 C96,-150 158,-84 158,-4 C158,84 92,140 0,140 C-92,140 -158,84 -158,-4 C-158,-84 -96,-150 0,-150Z"; forma(c, d, K.V2, () => { mancha(c, "M50,-170 C130,-70 110,70 20,160 L200,160 L200,-170Z", K.V1); trama(c, d, G.escuro, 0.5); mancha(c, "M-116,-20 C-112,-66 -84,-98 -54,-110 C-84,-70 -92,-30 -88,10 C-96,30 -116,10 -116,-20Z", K.V3); for (const [a, b, s] of [[0, 20, 1], [0, 76, 0.8], [-66, 50, 0.6], [66, 50, 0.6]]) mancha(c, `M${a},${b - 30 * s} L${a + 18 * s},${b} L${a},${b + 30 * s} L${a - 18 * s},${b}Z`, K.OU); }); }, (r / 150) * (1 + am));
  const osso = (c: Ctx, x: number, y: number, k: number, g: number) => em(c, x, y, k, g, () => { const d = "M-70,-10 C-96,-34 -120,-6 -100,8 C-116,24 -92,44 -72,14 L70,14 C92,44 116,24 100,8 C120,-6 96,-34 70,-10Z"; forma(c, d, K.CR, () => mancha(c, "M-140,4 L140,4 L140,60 L-140,60Z", K.CE)); c.strokeStyle = K.CS; c.lineWidth = 3; c.stroke(new Path2D(d)); });
  const vapor = (c: Ctx, x: number, y: number, k: number, t: number, f: number) => { const v = curva(Array.from({ length: 7 }, (_, i) => [x + 22 * Math.sin(i * 1.1 - t * 3.6 + f) * (i / 5), y - i * 30 * k] as P), 8); c.save(); c.globalAlpha *= 0.85; poli(c, fita(v, (u) => 2 + 15 * Math.sin(Math.PI * clamp(u)) * k), K.CR); c.restore(); };

  return { prato, peru, farofa, uvas, laranja, cereja, folha, panetone, abacaxi, garfo, faca, taca, vela, garrafa, cadeira, toalhaP, mesa, sombra, meiaPeruca, casaca, jabo, globo, mostrador, pinheiro, casa, barriga, osso, vapor };
};
