import React, { useLayoutEffect, useRef, useState } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import configs from "../depoimentos.json";
import { aVisita } from "./episodios/a-visita";
import { type Config, type Episodio, criaFilme, pecasDe } from "./filme";
import tVisita from "./tempos/a-visita.json";
import { type Malha, leMalha } from "./tinta3d";

/** Episódio novo da série: roteiro em src/depoimentos.json, atuação em episodios/<id>.ts, tempos em tempos/<id>.json (scripts/depoimento/tempos.py), e uma linha aqui. */
const EPISODIOS: Record<string, { ep: Episodio; tempos: typeof tVisita }> = { "a-visita": { ep: aVisita, tempos: tVisita } };
export const DEPOIMENTOS = Object.entries(EPISODIOS).map(([id, e]) => ({ id, quadros: Math.round(e.tempos.duracao * 30) }));

type Filme = ReturnType<typeof criaFilme>;
const prontos = new Map<string, Promise<Filme>>();
const monta = async (id: string): Promise<Filme> => {
  const { ep, tempos } = EPISODIOS[id], cfg = (configs as unknown as Record<string, Config>)[id];
  // algarismos alinhados: no canvas isso só existe como opção da própria fonte
  await Promise.all([["Cormorant Lin", "700", "CormorantGaramond"], ["Garamond Lin", "600", "EBGaramond"]].flatMap(([n, p, arq]) => ["latin", "latin-ext"].map(async (faixa) => {
    const alcance = faixa === "latin" ? "U+0000-00FF,U+2000-206F" : "U+0100-02BA"; const f = new FontFace(n, `url(${staticFile(`fontes/${arq}-normal-${faixa}.woff2`)})`, { weight: p, featureSettings: '"lnum"', unicodeRange: alcance } as FontFaceDescriptors); await f.load(); document.fonts.add(f);
  })));
  const m = new Map<string, Malha>(); await Promise.all(pecasDe(cfg, ep).map(async (n) => { const r = await fetch(staticFile(`depoimento/${n}.bin`)); if (!r.ok) throw new Error(`Falta public/depoimento/${n}.bin: rode scripts/depoimento/preparar.sh`); m.set(n, leMalha(await r.arrayBuffer())); }));
  return criaFilme(cfg, ep, tempos.palavras, (n) => m.get(n)!);
};

/** "Identidade protegida": a cadeira contra a luz, dirigida por JSON. Renderizar com --gl=swangle. */
export const Depoimento: React.FC<{ id: string; subamostras?: number }> = ({ id, subamostras = 6 }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const [filme, poeFilme] = useState<Filme | null>(null);
  const [espera] = useState(() => delayRender("Montando o depoimento", { timeoutInMilliseconds: 120000 }));
  useLayoutEffect(() => { if (!prontos.has(id)) prontos.set(id, monta(id)); prontos.get(id)!.then(poeFilme).catch(cancelRender); }, [id]);
  useLayoutEffect(() => { if (!filme || !ref.current) return; filme.quadro(ref.current.getContext("2d", { willReadFrequently: true })!, f, subamostras); continueRender(espera); }, [filme, f, subamostras, espera]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F2B25" }}>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
      <Audio src={staticFile((configs as unknown as Record<string, { som: string }>)[id].som)} />
    </AbsoluteFill>
  );
};
