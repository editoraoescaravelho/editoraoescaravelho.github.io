import React, { useLayoutEffect, useRef, useState } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import configs from "../depoimentos.json";
import { EPISODIOS } from "./episodios";
import { montaFilme } from "./quadros";

export const DEPOIMENTOS = Object.entries(EPISODIOS).map(([id, e]) => ({ id, quadros: Math.round(e.tempos.duracao * 30) }));
type Filme = Awaited<ReturnType<typeof montaFilme>>["filme"];
const prontos = new Map<string, Promise<Filme>>();

/** "Identidade protegida": a cadeira contra a luz, dirigida por JSON. No Remotion, --gl=swangle; o vídeo final sai bem mais rápido por scripts/depoimento/render.mjs, que desenha os mesmos quadros. */
export const Depoimento: React.FC<{ id: string; subamostras?: number }> = ({ id, subamostras = 6 }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const [filme, poeFilme] = useState<Filme | null>(null);
  const [espera] = useState(() => delayRender("Montando o depoimento", { timeoutInMilliseconds: 120000 }));
  useLayoutEffect(() => { if (!prontos.has(id)) prontos.set(id, montaFilme(id, staticFile).then((x) => x.filme)); prontos.get(id)!.then(poeFilme).catch(cancelRender); }, [id]);
  useLayoutEffect(() => { if (!filme || !ref.current) return; filme.quadro(ref.current.getContext("2d", { willReadFrequently: true })!, f, subamostras); continueRender(espera); }, [filme, f, subamostras, espera]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0F2B25" }}>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
      <Audio src={staticFile((configs as unknown as Record<string, { som: string }>)[id].som)} />
    </AbsoluteFill>
  );
};
