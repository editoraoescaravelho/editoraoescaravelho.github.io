import type { Pecas } from "./filme";

export const carregaPecas = async (url: (p: string) => string): Promise<Pecas> => {
  const nomes = ["capa", "pedestal", "frasco", "cidade-e", "cidade-d", "titulo", "autor", "romance"] as const;
  const imgs = await Promise.all(nomes.map(async (n) => {
    const i = new Image();
    i.src = url(`anuncios/krakatit/${n}.${n === "capa" ? "jpg" : "png"}`);
    await i.decode();
    return [n, i] as const;
  }));
  return Object.fromEntries(imgs) as Pecas;
};
