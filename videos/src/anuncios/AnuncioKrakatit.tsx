import React, { useLayoutEffect, useRef, useState } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import narracao from "../narracao/anuncio-krakatit.json";
import { carregarFontes } from "../doc/fontes";
import { DURACAO, criaFilme, naCena } from "./krakatit/filme";
import { carregaPecas } from "./krakatit/carrega";

carregarFontes();

export const QUADROS_KRAKATIT = Math.round(DURACAO * 30);
type Filme = ReturnType<typeof criaFilme>;
let filmePronto: Promise<Filme> | null = null;

/** Quantas subamostras de movimento por quadro: mais onde a tela inteira voa (golpe, íris, mergulho, varredura). */
const amostras = (f: number, base: number) => {
  const t = naCena(f / 30), rapido = [[4.6, 5.1], [7.5, 8.5], [12.95, 14.1], [17.25, 18], [20.7, 22.8]].some(([a, b]) => t >= a && t <= b);
  return rapido ? base * 2 : base;
};

/** Anúncio de Krakatit: canvas em função do tempo (src/anuncios/krakatit) e a mixagem de scripts/mixar_anuncio_krakatit.py. */
export const AnuncioKrakatit: React.FC<{ subamostras?: number }> = ({ subamostras = 8 }) => {
  const f = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const [filme, poeFilme] = useState<Filme | null>(null);
  const [espera] = useState(() => delayRender("Montando o anúncio de Krakatit"));
  useLayoutEffect(() => {
    filmePronto ??= document.fonts.ready.then(async () => {
      await Promise.all(['700 100px "Cormorant Garamond"', '500 italic 45px "EB Garamond"', '700 100px "EB Garamond"'].map((x) => document.fonts.load(x, "Krakatit ÇČ")));
      return criaFilme(await carregaPecas(staticFile), narracao.palavras);
    });
    filmePronto.then(poeFilme).catch(cancelRender);
  }, []);
  useLayoutEffect(() => {
    if (!filme || !ref.current) return;
    filme.quadro(ref.current.getContext("2d", { willReadFrequently: true })!, f, amostras(f, subamostras));
    continueRender(espera);
  }, [filme, f, subamostras, espera]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#F8EEE4" }}>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
      <Audio src={staticFile("audio/anuncios/krakatit.wav")} />
    </AbsoluteFill>
  );
};
