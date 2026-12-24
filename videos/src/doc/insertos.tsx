import React from "react";
import { AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { quadroDaPalavra, type Narracao } from "./narracao";
import { COR, FPS, TITULO, clamp } from "./tema";
import { CenaCamadas } from "../documentario/CenaCamadas";
import { CENAS_CAMADAS } from "../camadas";

// Insertos de imagem (Mestre, 15/12/2026: "muitas imagens, imagem dinâmica, motion").
// Uma batida do roteiro pode cortar para imagens de época em tela cheia, cada uma presa a uma palavra
// da narração, e voltar para a cena. A imagem cobre a cena inteira (nada de colagem nem de ornamento
// sobre texto); só a legenda da narração fica por cima.
//
// No JSON da batida:  "insertos": [{ "imagem": "historia/rio/rua.jpg", "palavra": "Bentinho",
//   "ate": "Rentista" | "dur": 1.6, "legenda": "Rio de Janeiro, c. 1890", "foco": "50% 30%",
//   "enquadre": "cheio" | "inteiro", "mov": "entra" | "sai" | "esq" | "dir" | "sobe" | "desce",
//   "camadas": "roleta", "particulas": "poeira" | "neve" }]
// Com "camadas" (chave de src/camadas/index.ts), a imagem vira cena em camadas de profundidade em tela cheia
// (câmera avançando, parallax por plano, partículas entre os planos); "imagem" fica só como registro da gravura.
// Sem "ate" nem "dur", o inserto vai até o próximo inserto ou até a cena acabar (se for o último, 1,6 s).

export type Inserto = {
  imagem: string;
  palavra: string;
  ate?: string;
  dur?: number;
  legenda?: string;
  foco?: string;
  /** ponto fixo do zoom (transform-origin): prende uma borda que não pode aparecer nem fugir */
  origem?: string;
  /** aproximação própria, do início ao fim do plano (1 = imagem cobrindo o quadro), em torno de "origem"; vale no lugar de "mov" */
  zoom?: [number, number];
  /** imagem clara logo depois de uma preta: entra escurecida e acende em 10 quadros, sem ofuscar */
  acende?: boolean;
  enquadre?: "cheio" | "inteiro";
  mov?: "entra" | "sai" | "esq" | "dir" | "sobe" | "desce";
  cor?: boolean;
  camadas?: keyof typeof CENAS_CAMADAS;
  particulas?: "neve" | "poeira" | "nenhuma";
  /** só nas camadas: sobe a cena (em % da altura) para tirar as figuras de baixo da legenda */
  sobe?: number;
};

const MOVS = ["entra", "esq", "sai", "dir", "sobe", "desce"] as const;

const transformDe = (mov: string, u: number) => {
  switch (mov) {
    case "entra":
      return `scale(${interpolate(u, [0, 1], [1.04, 1.18])})`;
    case "sai":
      return `scale(${interpolate(u, [0, 1], [1.2, 1.05])})`;
    case "esq":
      return `scale(1.16) translateX(${interpolate(u, [0, 1], [3.5, -3.5])}%)`;
    case "dir":
      return `scale(1.16) translateX(${interpolate(u, [0, 1], [-3.5, 3.5])}%)`;
    case "sobe":
      return `scale(1.16) translateY(${interpolate(u, [0, 1], [3, -3])}%)`;
    default:
      return `scale(1.16) translateY(${interpolate(u, [0, 1], [-3, 3])}%)`;
  }
};

/** Uma imagem em tela cheia, com câmera em movimento contínuo, tratada como foto de época. */
export const Quadro: React.FC<{ i: Inserto; indice: number; clarao?: boolean }> = ({ i, indice, clarao = true }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: dur } = useVideoConfig();
  const u = interpolate(frame, [0, Math.max(dur, 1)], [0, 1], clamp);
  const mov = i.mov ?? MOVS[indice % MOVS.length];
  // zoom em escala geométrica (parece velocidade constante), freando no fim
  const transform = i.zoom ? `scale(${i.zoom[0] * Math.pow(i.zoom[1] / i.zoom[0], 1 - Math.pow(1 - u, 1.6))})` : transformDe(mov, u);
  const src = staticFile(i.imagem);
  const filtro = i.cor ? "contrast(1.06) saturate(0.85)" : "grayscale(1) sepia(0.42) contrast(1.12) brightness(0.98)";
  const inteiro = i.enquadre === "inteiro";
  return (
    <AbsoluteFill style={{ background: "#0B0906", overflow: "hidden" }}>
      {i.camadas ? (
        <AbsoluteFill style={{ filter: filtro, transform: i.sobe ? `translateY(-${i.sobe}%) scale(${1 + i.sobe / 50})` : undefined, transformOrigin: "50% 0%" }}>
          <CenaCamadas cena={CENAS_CAMADAS[i.camadas]} duracao={Math.max(dur, 45)} janela={{ x: 0, y: 0, w: 1080, h: 1920 }} moldura={false} frio={0} avancam neve={i.particulas !== "nenhuma"} particulas={i.particulas === "neve" ? "neve" : "poeira"} zoom={1.12} deriva={mov === "dir" ? 40 : -40} />
        </AbsoluteFill>
      ) : inteiro ? (
        // imagem inteira (paisagem, página): o mesmo quadro desfocado preenche o fundo
        <>
          <Img src={src} style={{ position: "absolute", inset: -80, width: "calc(100% + 160px)", height: "calc(100% + 160px)", objectFit: "cover", filter: `${filtro} blur(38px) brightness(0.45)`, transform: `scale(${1.1 + u * 0.06})` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 180, height: 1080, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Img
              src={src}
              style={{ width: "100%", maxHeight: 1000, maxWidth: "100%", objectFit: "contain", filter: filtro, transform: transformDe(mov, u).replace("1.16", "1.06"), boxShadow: "0 30px 80px rgba(0,0,0,0.6)" }}
            />
          </div>
        </>
      ) : (
        <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: i.foco ?? "50% 40%", filter: filtro, transform, transformOrigin: i.origem }} />
      )}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 42%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)" }} />
      {/* luz quente que atravessa devagar: a foto parece viva, não um slide */}
      <AbsoluteFill style={{ background: `linear-gradient(${110 + u * 30}deg, rgba(255,214,150,0) 30%, rgba(255,214,150,0.13) 50%, rgba(255,214,150,0) 70%)`, mixBlendMode: "screen" }} />
      {i.acende ? <AbsoluteFill style={{ background: "#000", opacity: interpolate(frame, [0, 10], [0.6, 0], clamp) }} /> : null}
      {/* clarão curto só no corte, decaindo (nunca pisca) */}
      {clarao ? <AbsoluteFill style={{ background: "#FFE9C4", opacity: interpolate(frame, [0, 6], [0.22, 0], clamp), mixBlendMode: "screen" }} /> : null}
      {i.legenda ? (
        <div style={{ position: "absolute", left: 0, right: 0, textAlign: "center", top: inteiro ? 1318 : 1300, fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.26em", textTransform: "uppercase", color: COR.douradoClaro, textShadow: "0 2px 10px rgba(0,0,0,0.85)", opacity: interpolate(frame, [3, 10], [0, 1], clamp) }}>
          <span style={{ background: "rgba(6,16,12,0.62)", padding: "6px 14px 6px 20px", borderRadius: 4 }}>{i.legenda}</span>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/** Intervalos (em quadros, relativos ao início da cena) de cada inserto de uma batida. */
export const planoInsertos = (insertos: Inserto[], nar: Narracao, inicioCena: number, durCena: number) => {
  const de = inicioCena / FPS;
  const inicios = insertos.map((i) => quadroDaPalavra(nar, i.palavra, de - 0.05) - inicioCena);
  return insertos.map((i, k) => {
    const ini = Math.max(0, inicios[k]);
    let fim = k + 1 < insertos.length ? inicios[k + 1] : durCena;
    if (i.ate) {
      fim = quadroDaPalavra(nar, i.ate, de + ini / FPS) - inicioCena;
    } else if (i.dur) {
      fim = ini + Math.round(i.dur * FPS);
    } else if (k + 1 === insertos.length) {
      fim = Math.min(durCena, ini + Math.round(1.6 * FPS));
    }
    return { i, ini, dur: Math.max(1, Math.min(fim, durCena) - ini) };
  });
};

export const Insertos: React.FC<{ insertos?: unknown; nar: Narracao; inicio: number; dur: number; base?: number }> = ({ insertos, nar, inicio, dur, base = 0 }) => {
  if (!Array.isArray(insertos) || insertos.length === 0) {
    return null;
  }
  return (
    <>
      {planoInsertos(insertos as Inserto[], nar, inicio, dur).map(({ i, ini, dur: d }, k) => (
        <Sequence key={k} from={ini} durationInFrames={d} name={`inserto ${i.imagem}`}>
          <Quadro i={i} indice={base + k} />
        </Sequence>
      ))}
    </>
  );
};
