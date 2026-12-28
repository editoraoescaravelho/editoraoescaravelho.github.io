import React, { useLayoutEffect, useRef, useState } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import narracao from "../narracao/frase-classico.json";
import { carregarFontes } from "../doc/fontes";
import { DURACAO, criaFilme } from "./classico/filme";

carregarFontes();

export const QUADROS_CLASSICO = Math.round(DURACAO * 30);
type Filme = ReturnType<typeof criaFilme>;
let filmePronto: Promise<Filme> | null = null;

/** Subamostras de movimento por quadro: mais onde a tela inteira se move. */
const amostras = (f: number, base: number) => ([[2.4, 3.1], [3.8, 4.4], [5, 6], [7.9, 8.5], [9.4, 10], [11.1, 12.1], [13.3, 13.95], [15.2, 15.8]].some(([a, b]) => f / 30 >= a && f / 30 <= b) ? base * 2 : base);

/** "Livro bom é o que você não lê." em vetor: canvas em função do tempo (src/vetor/classico) e a mixagem de scripts/mixar_vetor_classico.py. */
export const VetorClassico: React.FC<{ subamostras?: number }> = ({ subamostras = 8 }) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [filme, poeFilme] = useState<Filme | null>(null);
  const [espera] = useState(() => delayRender("Montando o filme em vetor"));
  useLayoutEffect(() => {
    filmePronto ??= document.fonts.ready.then(async () => {
      await document.fonts.load('700 100px "Cormorant Garamond"', "Livro Clássico");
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
    <AbsoluteFill style={{ backgroundColor: "#0D2A25" }}>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
      <Audio src={staticFile("audio/vetor/frase-classico.wav")} />
    </AbsoluteFill>
  );
};
