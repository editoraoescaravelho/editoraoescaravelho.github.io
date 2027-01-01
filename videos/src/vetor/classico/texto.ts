import { type Ctx, ENTRA, SAI, clamp, pr, tela } from "../../anuncios/krakatit/base";
import { K } from "./kit";

// Legenda palavra a palavra: cada uma sobe de trás de uma linha e troca de cor na borda exata do fundo que passa por baixo.
export type Palavra = { t: string; em: number; fim: number };
export type Bloco = { l: number[][]; y: number; tam: number; ate: number; destaque: number[]; inteiro?: boolean; /** Distância entre as linhas, em corpos da letra (padrão 0,96). Aumentar quando a cauda do Q encosta na linha de baixo. */ entre?: number };
/** Parte escura do topo da tela: tudo (true), nada (false) ou o caminho da parte escura. */
export type Escuro = boolean | Path2D;

export const TWAIN = { claro: K.CR, destClaro: K.OU, escuro: K.V0, destEscuro: K.VE };
export const criaTexto = (pt: Palavra[], blocos: Bloco[], cor = TWAIN, familia = "Cormorant Garamond") => {
  const med = tela(8, 8)[1], fonte = (n: number) => `700 ${n}px "${familia}"`;
  const lay = blocos.map((b) => {
    med.font = fonte(b.tam);
    const lar = b.l.map((l) => med.measureText(l.map((i) => pt[i].t).join(" ")).width), tam = b.tam * Math.min(1, 800 / Math.max(...lar));
    med.font = fonte(tam);
    const itens = b.l.flatMap((l, n) => { let x = 540 - med.measureText(l.map((i) => pt[i].t).join(" ")).width / 2; return l.map((i) => { const o = { i, x, y: b.y + tam * (0.82 + n * (b.entre ?? 0.96)), w: med.measureText(pt[i].t).width }; x += o.w + med.measureText(" ").width; return o; }); });
    return { ...b, tam, itens, de: b.inteiro ? -1 : pt[b.l[0][0]].em - 0.08 };
  });
  lay.forEach((b, i) => { const z = lay[i + 1]; if (z) b.ate = Math.min(b.ate, z.de - 0.14); });
  return (c: Ctx, t: number, escuro: Escuro) => {
    const b = lay.find((x) => t >= x.de && t < x.ate + 0.14);
    if (!b) return;
    const pinta = (base: string, dest: string) => {
      c.font = fonte(b.tam); c.textBaseline = "alphabetic"; c.textAlign = "left";
      for (const o of b.itens) {
        const k = b.inteiro ? 1 : pr(t, pt[o.i].em - 0.08, pt[o.i].em + 0.14, SAI), s = ENTRA(clamp((t - b.ate) / 0.13));
        if (k <= 0 || s >= 1) continue;
        const alto = b.tam * 1.12;
        c.save(); c.beginPath(); c.rect(o.x - 30, o.y - b.tam * 0.84, o.w + 60, alto); c.clip();
        c.fillStyle = b.destaque.includes(o.i) && (!b.inteiro || t >= pt[o.i].em - 0.06) ? dest : base; c.fillText(pt[o.i].t, o.x, o.y + alto * (1 - k) - alto * s); c.restore();
      }
    };
    if (escuro === true) pinta(cor.claro, cor.destClaro);
    else if (escuro === false) pinta(cor.escuro, cor.destEscuro);
    else {
      c.save(); const fora = new Path2D(); fora.rect(0, 0, 1080, 1920); fora.addPath(escuro); c.clip(fora, "evenodd"); pinta(cor.escuro, cor.destEscuro); c.restore();
      c.save(); c.clip(escuro); pinta(cor.claro, cor.destClaro); c.restore();
    }
  };
};
