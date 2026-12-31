import React, { useLayoutEffect, useRef, useState } from "react";
import { Audio } from "@remotion/media";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import ceia from "../narracao/frase-ceia.json";
import { carregarFontes } from "../doc/fontes";
import { DURACAO as D_CEIA, criaFilme as filmeCeia } from "./ceia/filme";
import type { Tempo } from "./frase/comum";

carregarFontes();

type Filme = { quadro: (c: CanvasRenderingContext2D, f: number, n?: number, fps?: number) => void };
/** Um Reels da série por linha: rapidos são os trechos (s) em que a tela toda se move e o desfoque pede o dobro de subamostras. */
const FILMES: Record<string, { dur: number; palavras: Tempo[]; cria: (p: Tempo[]) => Filme; rapidos: [number, number][] }> = {
  "frase-ceia": { dur: D_CEIA, palavras: ceia.palavras, cria: filmeCeia, rapidos: [[2.6, 3.4], [3.9, 4.6], [5, 6.2], [7.6, 8.4], [9.74, 10.2], [10.6, 11.4], [12, 12.7], [14.5, 15.2]] },
};
export const FRASES = Object.entries(FILMES).map(([id, f]) => ({ id, quadros: Math.round(f.dur * 30) }));
const prontos: Record<string, Promise<Filme>> = {};

/** Série "a frase fora de contexto" em vetor: canvas em função do tempo e a mixagem de scripts/mixar_vetor_frase.py. */
export const VetorFrase: React.FC<{ id: string; subamostras?: number }> = ({ id, subamostras = 8 }) => {
  const f = useCurrentFrame(), ref = useRef<HTMLCanvasElement>(null);
  const [filme, poeFilme] = useState<Filme | null>(null);
  const [espera] = useState(() => delayRender("Montando o filme em vetor"));
  useLayoutEffect(() => {
    prontos[id] ??= document.fonts.ready.then(async () => { await document.fonts.load('700 100px "Cormorant Garamond"', "Frase"); return FILMES[id].cria(FILMES[id].palavras); });
    prontos[id].then(poeFilme).catch(cancelRender);
  }, [id]);
  useLayoutEffect(() => {
    if (!filme || !ref.current) return;
    filme.quadro(ref.current.getContext("2d", { willReadFrequently: true })!, f, FILMES[id].rapidos.some(([a, b]) => f / 30 >= a && f / 30 <= b) ? subamostras * 2 : subamostras);
    continueRender(espera);
  }, [filme, f, id, subamostras, espera]);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0D2A25" }}>
      <canvas ref={ref} width={1080} height={1920} style={{ width: "100%", height: "100%" }} />
      <Audio src={staticFile(`audio/vetor/${id}.wav`)} />
    </AbsoluteFill>
  );
};
