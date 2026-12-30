import configs from "../depoimentos.json";
import { EPISODIOS } from "./episodios";
import { type Config, criaFilme, pecasDe } from "./filme";
import { resolve } from "./tempo";
import { type Malha, leMalha } from "./tinta3d";

/** Monta o filme de um episódio. `url` diz onde estão os arquivos de public/ (staticFile no Remotion, a raiz do servidor no render direto). */
export const montaFilme = async (id: string, url: (p: string) => string) => {
  const { ep, tempos } = EPISODIOS[id], cfg = resolve(tempos, (configs as unknown as Record<string, Config>)[id]);
  // algarismos alinhados: no canvas isso só existe como opção da própria fonte
  await Promise.all([["Cormorant Lin", "700", "CormorantGaramond"], ["Garamond Lin", "600", "EBGaramond"]].flatMap(([n, p, arq]) => ["latin", "latin-ext"].map(async (faixa) => {
    const unicodeRange = faixa === "latin" ? "U+0000-00FF,U+2000-206F" : "U+0100-02BA", f = new FontFace(n, `url(${url(`fontes/${arq}-normal-${faixa}.woff2`)})`, { weight: p, featureSettings: '"lnum"', unicodeRange } as FontFaceDescriptors); await f.load(); document.fonts.add(f);
  })));
  const m = new Map<string, Malha>(); await Promise.all(pecasDe(cfg, ep).map(async (n) => { const r = await fetch(url(`depoimento/${n}.bin`)); if (!r.ok) throw new Error(`Falta public/depoimento/${n}.bin: rode scripts/depoimento/preparar.sh`); m.set(n, leMalha(await r.arrayBuffer())); }));
  return { filme: criaFilme(cfg, ep, tempos.palavras, (n) => m.get(n)!), quadros: Math.round(tempos.duracao * 30), som: (cfg as unknown as { som: string }).som };
};
