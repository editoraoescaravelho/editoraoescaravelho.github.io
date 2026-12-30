import { type Ctx, SAI, pr } from "../anuncios/krakatit/base";
import { type Bloco, type Palavra, criaTexto } from "../vetor/classico/texto";
import { COR } from "./tinta3d";

/** Legenda escrita como texto ("| linha", "/ bloco", "*destaque*") → blocos presos às palavras da voz. */
export const leLegenda = (falas: string[], pt: Palavra[], y = 292, tam = 96): Bloco[] => {
  const limpa = (s: string) => s.replace(/\*/g, ""), blocos: Bloco[] = []; let i = 0;
  for (const f of falas) for (const b of f.split("/")) {
    const destaque: number[] = [], l = b.trim().split("|").map((x) => x.trim().split(/\s+/).map((w) => { if (limpa(w) !== pt[i]?.t) throw new Error(`legenda fora da voz: "${w}" x "${pt[i]?.t}" (${i})`); if (w.startsWith("*")) destaque.push(i); return i++; }));
    blocos.push({ l, y: y + (l.length === 1 ? tam * 0.48 : 0), tam, ate: pt[i - 1].fim + 0.75, destaque });
  }
  if (i !== pt.length) throw new Error(`legenda com ${i} palavras, voz com ${pt.length}`); return blocos;
};
export const criaLegenda = (falas: string[], pt: Palavra[]) => { const d = criaTexto(pt, leLegenda(falas, pt), { claro: COR.creme, destClaro: COR.ouro, escuro: COR.noite, destEscuro: "#8C291F" }, "Cormorant Lin"); return (c: Ctx, t: number) => d(c, t, true); };

/** Frase parada da capa, na mesma letra e no mesmo lugar da legenda. */
export const criaFrase = (frase: string, y: number) => { const pt = frase.replace(/[*|]/g, " ").trim().split(/\s+/).map((t) => ({ t, em: 0, fim: 1 })), d = criaTexto(pt, leLegenda([frase], pt, y, 108), { claro: COR.creme, destClaro: COR.ouro, escuro: COR.noite, destEscuro: "#8C291F" }, "Cormorant Lin"); return (c: Ctx) => d(c, 1, true); };

/** Etiqueta do alto: IDENTIDADE PROTEGIDA, que na revelação vira ano, livro e autor, um por vez, no lugar. */
export const criaEtiqueta = (texto: string, partes: { t: string; em: number }[]) => {
  const Y = 244, H = 42;
  return (c: Ctx, t: number, cor: string = COR.ouro) => {
    c.save(); c.font = '600 34px "Garamond Lin"'; c.textBaseline = "alphabetic"; c.textAlign = "left"; (c as unknown as { letterSpacing: string }).letterSpacing = "7px"; c.fillStyle = cor;
    const larg = (s: string) => c.measureText(s).width - 7, linha = (s: string, k: number, cx = 540, a = 1) => { if (k >= 1 || k <= -1) return; c.save(); c.beginPath(); c.rect(0, Y - H + 6, 1080, H + 4); c.clip(); c.globalAlpha = a; c.fillText(s, cx - larg(s) / 2, Y - k * H * 1.1); c.restore(); };
    const sai = partes.length ? pr(t, partes[0].em - 0.32, partes[0].em + 0.02, (k) => k * k) : 0; linha(texto, sai);
    // cada parte entra embaixo da outra, no mesmo centro: ano · livro · autor
    const p = partes.map((x) => pr(t, x.em - 0.1, x.em + 0.35, SAI)), sep = 46, w = partes.map((x) => larg(x.t)), tot = w.reduce((s, v, i) => s + (v + (i ? sep : 0)) * (i ? p[i] : 1), 0); let x = 540 - tot / 2;
    partes.forEach((q, i) => { if (p[i] <= 0) return; if (i) { c.save(); c.globalAlpha = p[i]; c.beginPath(); c.arc(x + (sep * p[i]) / 2, Y - 10, 3.2, 0, 7); c.fill(); c.restore(); x += sep * p[i]; } c.save(); c.beginPath(); c.rect(x - 4, Y - H + 6, w[i] * (i ? p[i] : 1) + 12, H + 4); c.clip(); c.fillText(q.t, x, Y + (1 - p[i]) * H * 1.1); c.restore(); x += w[i] * (i ? p[i] : 1); });
    c.restore();
  };
};
