/** Instante preso à fala: "lepra.8" é o começo da 9ª palavra da batida "lepra"; "lepra.8f" é o fim dela; dá para somar: "lepra.8f+0.3". Número passa direto.
 *  Se a voz for regravada, a imagem anda junto. */
export type Tempos = { duracao: number; batidas: { id: string; de: number; ate: number }[]; palavras: { t: string; em: number; fim: number }[] };
export const instante = (T: Tempos, x: number | string): number => {
  if (typeof x === "number") return x; const m = /^([a-z]+)\.(\d+)(f?)([+-][\d.]+)?$/.exec(x), b = m && T.batidas.find((q) => q.id === m[1]), p = b && T.palavras[b.de + Number(m![2])];
  if (!m || !b || !p || b.de + Number(m[2]) >= b.ate) throw new Error(`tempo não encontrado na voz: ${x}`); return Math.round(((m[3] ? p.fim : p.em) + Number(m[4] ?? 0)) * 1000) / 1000;
};
/** Troca todo "em", "de", "ate", "luz", "rosto" escrito como texto pelo tempo da voz. */
export const resolve = <C,>(T: Tempos, c: C): C => {
  const anda = (o: unknown, k = ""): unknown => (Array.isArray(o) ? o.map((v) => anda(v)) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([q, v]) => [q, anda(v, q)])) : typeof o === "string" && ["em", "de", "ate", "luz", "rosto"].includes(k) ? instante(T, o) : o);
  return anda(c) as C;
};
