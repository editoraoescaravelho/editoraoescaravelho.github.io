import { type Ctx } from "../../anuncios/krakatit/base";
import { em, traco } from "../classico/kit";
import { J } from "./cores";
import type { criaSerie } from "./pecas";

/** Molde de capa dos cinco episódios: o crime em letra grande, o réu na cadeira sob a luz e o nome da série. Tudo dentro do corte 3:4 da grade (y 240 a 1680). */
export const capa = (c: Ctx, s: ReturnType<typeof criaSerie>, crime: string[], nome: string, reu: (c: Ctx) => void) => {
  c.fillStyle = J.V0; c.fillRect(0, 0, 1080, 1920);
  s.cone(c, 540, -60, 120, 540, 1452, 400);
  em(c, 540, 1446, 0.98, 0, () => { s.cadeira.sombra(c); s.cadeira.inteira(c); reu(c); });
  c.textAlign = "center"; c.textBaseline = "alphabetic"; c.fillStyle = J.PB;
  const med = (tam: number) => { c.font = `700 ${tam}px "Cormorant Garamond"`; return Math.max(...crime.map((l) => c.measureText(l).width)); };
  const tam = Math.min(158, (158 * 900) / med(158)); med(tam);
  crime.forEach((l, i) => { c.fillStyle = i === crime.length - 1 ? J.LC : J.PB; c.fillText(l, 540, 262 + tam * (0.78 + i * 0.95)); });
  c.font = '700 60px "Cormorant Garamond"'; c.fillStyle = J.PB; c.fillText("Culpado ou inocente?", 540, 1612);
  c.font = '600 40px "Cormorant Garamond"'; c.fillStyle = J.LC; c.fillText(nome, 540, 1666);
  for (const x of [-1, 1]) traco(c, [[540 + x * 300, 1594], [540 + x * 400, 1594]], J.LA, 4);
};
