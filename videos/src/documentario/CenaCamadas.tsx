import React from "react";
import { AbsoluteFill, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { COR, TITULO, clamp } from "../doc/tema";
import { Palco, Plano, prog, suave } from "./papel";

// Cena em camadas de profundidade: uma gravura de época separada pelo Google Flow
// (Image Extract) num fundo reconstruído e PNGs transparentes por figura. O Flow só
// separa; todo o movimento é daqui: câmera lenta avançando, cada plano com o seu
// parallax, desfoque e névoa por profundidade, neve entre os planos, figuras que
// andam devagar (para o lado e/ou na direção da câmera). As camadas ficam em
// public/historia/camadas-flow/<gravura>/ (fundo.webp, camada-N.webp e camadas.json
// com a posição de cada uma); o plano de cada camada é escolhido em src/camadas/index.ts.

export type PlanoCamada = "longe" | "meio" | "frente";
export type Camada = { src: string; arquivo: string; x: number; y: number; w: number; h: number; plano: PlanoCamada; /** z próprio, para separar duas camadas do mesmo plano */ z?: number };
export type ManifestoCamadas = { nome: string; fundo: { src: string; w: number; h: number }; camadas: Camada[] };

// profundidade (z do Plano: >1 anda menos), desfoque e névoa de cada plano
// anda: deslocamento lateral (px) na marcha; avanca: quanto a figura cresce, presa pelos pés (vindo na direção da câmera)
const PROF: Record<"fundo" | PlanoCamada, { z: number; blur: number; nevoa: number; anda: number; avanca: number }> = {
  fundo: { z: 2.8, blur: 1.6, nevoa: 0.2, anda: 0, avanca: 0 },
  longe: { z: 1.9, blur: 0.9, nevoa: 0.1, anda: 6, avanca: 0.015 },
  meio: { z: 1.35, blur: 0.3, nevoa: 0.04, anda: 12, avanca: 0.03 },
  frente: { z: 1.0, blur: 0, nevoa: 0, anda: 20, avanca: 0.05 },
};

/** Neve dentro de uma área (w×h), com tamanho e velocidade do plano onde cai. */
const NeveCamada: React.FC<{ w: number; h: number; n: number; escala: number; semente: string; forca: number; vento?: number; desfoque?: number; poeira?: boolean }> = ({ w, h, n, escala, semente, forca, vento = -0.5, desfoque = 0, poeira = false }) => {
  const t = useCurrentFrame() / 30;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", filter: desfoque ? `blur(${desfoque}px)` : undefined }}>
      {Array.from({ length: n }, (_, i) => {
        const z = random(`${semente}z${i}`);
        const vel = (0.6 + z * 0.6) * escala;
        const x = (((random(`${semente}x${i}`) + t * vento * 0.035 * vel + Math.sin(t * 0.9 + i * 1.7) * 0.006) % 1) + 1) % 1;
        const y = poeira ? (((random(`${semente}y${i}`) - t * 0.012 * vel + Math.sin(t * 0.5 + i) * 0.01) % 1) + 1) % 1 : (random(`${semente}y${i}`) + t * 0.07 * vel) % 1;
        const r = (poeira ? 0.9 + z * 1.8 : 1.6 + z * 3.2) * escala;
        // poeira: brilho que pulsa devagar (cada grão no seu tempo; a tela inteira não muda de brilho)
        const brilho = poeira ? 0.55 + 0.45 * Math.sin(t * 1.3 + i * 2.1) : 1;
        return <div key={i} style={{ position: "absolute", left: x * (w + 40) - 20, top: y * (h + 40) - 20, width: r * 2, height: r * 2, borderRadius: "50%", background: poeira ? "#FBE3B0" : "#F6F3EA", opacity: (0.45 + 0.5 * z) * forca * brilho * (poeira ? 0.7 : 1), boxShadow: poeira ? "0 0 6px rgba(255,214,150,0.8)" : "0 0 3px rgba(40,50,60,0.35)" }} />;
      })}
    </AbsoluteFill>
  );
};

export const CenaCamadas: React.FC<{
  cena: ManifestoCamadas;
  duracao: number;
  /** janela da cena na tela (px do quadro 1080×1920) */
  janela?: { x: number; y: number; w: number; h: number };
  /** sentido da marcha das figuras: 1 = para a direita, -1 = esquerda, 0 = paradas */
  marcha?: 1 | -1 | 0;
  neve?: boolean;
  /** zoom final da câmera (começa em 1) */
  zoom?: number;
  /** deslocamento lateral da câmera ao longo da cena (px) */
  deriva?: number;
  /** tom de inverno (frio) sobre a gravura sépia */
  frio?: number;
  /** figuras vindo na direção da câmera (crescem presas pelos pés) */
  avancam?: boolean;
  /** neve (exterior de inverno) ou poeira dourada (interior) entre os planos */
  particulas?: "neve" | "poeira";
  /** moldura com fio dourado; sem ela (tela cheia) a cena ocupa a janela inteira */
  moldura?: boolean;
}> = ({ cena, duracao, janela = { x: 40, y: 240, w: 1000, h: 1400 }, marcha = 0, neve = true, zoom = 1.16, deriva = -36, frio = 0.35, avancam = false, particulas = "neve", moldura = true }) => {
  const f = useCurrentFrame();
  const t = prog(f, 0, duracao, suave);
  const camera = { x: deriva * t, y: -18 * t, zoom: 1 + (zoom - 1) * t };
  // escala da gravura para cobrir a janela, com sobra para o parallax não mostrar borda
  const S = Math.max(janela.w / cena.fundo.w, janela.h / cena.fundo.h) * 1.07;
  const GW = cena.fundo.w * S;
  const GH = cena.fundo.h * S;
  const ox = (janela.w - GW) / 2;
  const oy = (janela.h - GH) / 2;

  const img = (c: Camada, p: PlanoCamada) => (
    <Img
      key={c.arquivo}
      src={staticFile(c.src)}
      style={{
        position: "absolute",
        left: ox + c.x * S + marcha * PROF[p].anda * t,
        top: oy + c.y * S,
        width: c.w * S,
        height: c.h * S,
        transform: avancam ? `scale(${1 + PROF[p].avanca * t})` : undefined,
        transformOrigin: "50% 100%",
        filter: PROF[p].blur ? `blur(${PROF[p].blur}px)` : undefined,
      }}
    />
  );
  // camadas do plano na ordem do Flow (número maior na frente); as com z próprio ganham um Plano só delas
  const plano = (p: PlanoCamada, sombra = 0) =>
    cena.camadas
      .filter((c) => c.plano === p)
      .map((c) => (
        <Plano key={c.arquivo} z={c.z ?? PROF[p].z} sombra={sombra}>
          {img(c, p)}
        </Plano>
      ));
  const nevoa = (k: number) => (k > 0 ? <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(214,218,222,${k * 1.2}) 0%, rgba(214,218,222,${k}) 55%, rgba(214,218,222,${k * 0.4}) 100%)` }} /> : null);
  const temNeve = neve ? 1 : 0;
  const po = particulas === "poeira";

  return (
    <AbsoluteFill style={{ background: COR.verdeFundo }}>
      <div style={{ position: "absolute", left: janela.x, top: janela.y, width: janela.w, height: janela.h, overflow: "hidden", borderRadius: moldura ? 6 : 0, boxShadow: moldura ? "0 30px 80px rgba(0,0,0,0.6)" : undefined }}>
        <Palco camera={camera} fundo="#8E8A82">
          <Plano z={PROF.fundo.z}>
            <Img src={staticFile(cena.fundo.src)} style={{ position: "absolute", left: ox, top: oy, width: GW, height: GH, filter: `blur(${PROF.fundo.blur}px)` }} />
            {nevoa(PROF.fundo.nevoa)}
          </Plano>
          {temNeve ? <Plano z={2.2}><NeveCamada w={janela.w} h={janela.h} n={90} escala={0.7} semente="nl" forca={0.6} poeira={po} /></Plano> : null}
          {plano("longe")}
          <Plano z={PROF.longe.z}>{nevoa(PROF.longe.nevoa)}</Plano>
          {temNeve ? <Plano z={1.6}><NeveCamada w={janela.w} h={janela.h} n={55} escala={1.0} semente="nm" forca={0.8} poeira={po} /></Plano> : null}
          {plano("meio", 3)}
          {temNeve ? <Plano z={1.15}><NeveCamada w={janela.w} h={janela.h} n={30} escala={1.5} semente="nf" forca={0.85} poeira={po} /></Plano> : null}
          {plano("frente", 6)}
          {temNeve ? <Plano z={0.7}><NeveCamada w={janela.w} h={janela.h} n={10} escala={3.4} semente="np" forca={0.8} desfoque={3} poeira={po} /></Plano> : null}
        </Palco>
        {/* tom de inverno e luz baixa vinda da esquerda */}
        <AbsoluteFill style={{ opacity: frio > 0 ? 1 : 0, background: `linear-gradient(180deg, rgba(70,95,120,${frio}) 0%, rgba(70,95,120,${frio * 0.5}) 60%, rgba(30,40,50,${frio * 0.6}) 100%)`, mixBlendMode: "multiply" }} />
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 30% 35%, rgba(255,236,200,0.16), rgba(0,0,0,0) 60%), radial-gradient(ellipse 120% 90% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      </div>
      {/* fio dourado da janela */}
      {moldura ? <div style={{ position: "absolute", left: janela.x - 14, top: janela.y - 14, width: janela.w + 28, height: janela.h + 28, border: `1.5px solid ${COR.dourado}`, opacity: 0.55, borderRadius: 10 }} /> : null}
    </AbsoluteFill>
  );
};

/** Composição de teste: 9 s da cena do comboio, com o rótulo fora da janela. */
export const TesteCamadas: React.FC<{ cena: ManifestoCamadas; rotulo: string; marcha?: 1 | -1 | 0 }> = ({ cena, rotulo, marcha = 0 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <CenaCamadas cena={cena} duracao={270} marcha={marcha} avancam />
      <div style={{ position: "absolute", top: 1690, width: "100%", textAlign: "center", fontFamily: TITULO, fontSize: 40, letterSpacing: "0.32em", color: COR.dourado, fontVariant: "small-caps lining-nums", opacity: interpolate(f, [0, 12], [0.6, 1], clamp) }}>{rotulo}</div>
    </AbsoluteFill>
  );
};
