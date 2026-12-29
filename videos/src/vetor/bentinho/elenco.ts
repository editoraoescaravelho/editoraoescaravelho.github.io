import { type Ctx, circ, clamp } from "../../anuncios/krakatit/base";
import { mancha, via } from "../classico/kit";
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
  return { bentinho };
};
