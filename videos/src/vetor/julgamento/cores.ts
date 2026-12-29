import { type Ctx, ladrilho } from "../../anuncios/krakatit/base";
import { via } from "../classico/kit";

// Série "Culpado ou inocente?": paleta fixa dos cinco episódios (vinho, pergaminho, latão, preto quente) e a tinta com lado de sombra.
export const J = {
  PT: "#160A0B", V0: "#26090F", V1: "#430F1B", V2: "#6A1828", V3: "#96303D", V4: "#BE5650",
  PG: "#F1E0BC", PE: "#DBBE8D", PS: "#B08D5F", PB: "#FBF1D8",
  LA: "#CF9B3E", LE: "#8E6124", LC: "#F0CC7C", LS: "#5C3B17",
  MA: "#5A2E1B", MD: "#381A11", MC: "#82482A",
  PELE: "#E8BE93", PELS: "#B67A56", PELE2: "#F3D3AE", CAB: "#2A1512", CABL: "#5B2F20",
};
export type Pontos = Record<"escuro" | "vinho" | "claro" | "latao" | "papel", CanvasPattern>;
export const pontilhados = (): Pontos => ({
  escuro: ladrilho(J.PT, 2600, 11, 0.5), vinho: ladrilho(J.V3, 1500, 12, 0.4), claro: ladrilho(J.PB, 1400, 13, 0.32),
  latao: ladrilho(J.LE, 2200, 14, 0.55), papel: ladrilho(J.PS, 1500, 15, 0.45),
});
/** Pinta uma forma e, por dentro dela, o lado de sombra (outra forma) com o pontilhado. */
export const tinta = (c: Ctx, d: string | Path2D, cor: string, sombra?: [string | Path2D, string, CanvasPattern?], luz?: [string | Path2D, string]) => {
  const p = typeof d === "string" ? via(d) : d;
  c.fillStyle = cor; c.fill(p);
  if (!sombra && !luz) return;
  c.save(); c.clip(p);
  if (sombra) { const s = typeof sombra[0] === "string" ? via(sombra[0]) : sombra[0]; c.fillStyle = sombra[1]; c.fill(s); if (sombra[2]) { c.fillStyle = sombra[2]; c.fill(s); } }
  if (luz) { c.fillStyle = luz[1]; c.fill(typeof luz[0] === "string" ? via(luz[0]) : luz[0]); }
  c.restore();
};
/** Peça simétrica: desenha a metade esquerda e a espelhada, a direita na cor da sombra (luz vem da esquerda). */
export const dobra = (c: Ctx, d: string, cor: string, corS: string, pont?: CanvasPattern) => {
  const p = via(d);
  c.fillStyle = cor; c.fill(p); c.strokeStyle = cor; c.lineWidth = 1; c.stroke(p);
  c.save(); c.scale(-1, 1); c.fillStyle = corS; c.fill(p); if (pont) { c.fillStyle = pont; c.fill(p); } c.restore();
};
