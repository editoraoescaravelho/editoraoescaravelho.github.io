import React, { useLayoutEffect, useRef, useState } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import narracao from "../narracao/reu-bentinho-video.json";
import { carregarFontes } from "../doc/fontes";
import { DURACAO, criaFilme } from "./bentinho/filme";

carregarFontes();

export const QUADROS_BENTINHO = Math.round(DURACAO * 30);
type Filme = ReturnType<typeof criaFilme>;
let filmePronto: Promise<Filme> | null = null;

/** Subamostras de movimento por quadro: mais onde a tela inteira se move. */
const amostras = (f: number, base: number) => ([[3.6, 4.9], [9.4, 10.1], [12, 13], [15.7, 17], [18.9, 19.7], [21.2, 22], [23.5, 24.6], [31, 32], [33.3, 33.9], [45.9, 46.6], [46.9, 47.8], [50.1, 50.7], [55.4, 55.95], [56.4, 57.8]].some(([a, b]) => f / 30 >= a && f / 30 <= b) ? base * 2 : base);

/** "Culpado ou inocente?" 1, Bentinho: canvas em função do tempo (src/vetor/bentinho) e o som de scripts/mixar_reu_bentinho.py. */
export const VetorBentinho: React.FC<{ subamostras?: number }> = ({ subamostras = 8 }) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [filme, poeFilme] = useState<Filme | null>(null);
  const [espera] = useState(() => delayRender("Montando o filme em vetor"));
  useLayoutEffect(() => {
    filmePronto ??= document.fonts.ready.then(async () => {
      await Promise.all([document.fonts.load('700 100px "Cormorant Garamond"', "Culpado é ção"), document.fonts.load('700 48px "EB Garamond"', "cap. 83 INOCENTE")]);
      return criaFilme(narracao.palavras);
    });
    filmePronto.then(poeFilme).catch(cancelRender);
  }, []);
  useLayoutEffect(() => {
    if (!filme || !ref.current) return;
    filme.quadro(ref.current.getContext("2d", { willReadFrequently: true })!, f, amostras(f, subamostras));
    continueRender(espera);
  }, [filme, f, subamostras, espera]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#1B060B" }}>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
      <Audio src={staticFile("audio/vetor/reu-bentinho.wav")} />
    </AbsoluteFill>
  );
};
