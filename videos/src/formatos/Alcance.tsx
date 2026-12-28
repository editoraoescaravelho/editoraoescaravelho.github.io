import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from "remotion";
import dados from "../alcance.json";
import { Pelicula } from "../doc/efeitos";
import { Quadro, type Inserto } from "../doc/insertos";
import { Legenda, quadroDaPalavra, type Narracao } from "../doc/narracao";
import { SFX, Som, Trilha } from "../doc/som";
import { COR, FPS, TITULO, clamp } from "../doc/tema";
import { NARRACOES } from "../narracao";

// Reels de alcance, molde de 20/12/2026 (docs/PLANO_INSTAGRAM.md › Diagnóstico de retenção e molde novo).
// A tela é sempre imagem: cada plano entra numa palavra da fala e vai até o próximo plano.
// O primeiro plano é a imagem da primeira fala, já em movimento, sem texto grande. Um texto só na tela: a legenda.
// Sem cartela (só "numero", para data ou número que a fala não dá conta), sem livro, sem marca d'água, sem vinheta:
// o vídeo termina na pergunta, sobre imagem. Roteiro em src/alcance.json; voz em src/narracao/<id>.json.

type Plano = Omit<Inserto, "imagem" | "palavra"> & { imagem?: string; palavra: string; numero?: string; /** corte sem o clarão curto (imagem de fundo preto ou logo depois dela) */ semClarao?: boolean; /** imagem ainda não gerada: placa provisória (só prévia, nunca vai para a fila) */ pendente?: boolean };
type Batida = { id: string; fala: string; tag?: string; planos: Plano[] };
export type ReelAlcance = { id: string; trilha: string; /** segundos pulados no começo da trilha (faixa que abre em silêncio) */ trilhaPula?: number; /** quadros no ar depois da última palavra (padrão: FIM_NO_AR) */ cauda?: number; roteiro: Batida[] };

export const REELS_ALCANCE = (dados as unknown as { reels: ReelAlcance[] }).reels.filter((r) => NARRACOES[r.id]); // roteiro sem voz gravada ainda não vira composição
export const reelAlcance = (id: string): ReelAlcance => {
  const r = REELS_ALCANCE.find((x) => x.id === id);
  if (!r) throw new Error(`Reel de alcance "${id}" não existe em alcance.json`);
  return r;
};

/** Depois da última palavra, a pergunta fica no ar sobre a imagem (tempo de comentar), sem vinheta. */
const FIM_NO_AR = 30;

/** Folga antes da primeira palavra (Mestre, 28/12/2026: o Instagram come a primeira sílaba). A imagem e a música já começam no quadro 0. */
const FOLGA = 0.3;
const comFolga = (n: Narracao): Narracao => {
  const vai = <T extends { inicio: number; fim: number }>(x: T): T => ({ ...x, inicio: x.inicio + FOLGA, fim: x.fim + FOLGA });
  return { ...n, duracao: n.duracao + FOLGA, batidas: n.batidas.map(vai), palavras: n.palavras.map(vai) };
};

export const planoAlcance = (r: ReelAlcance) => {
  const nar = comFolga(NARRACOES[r.id] as Narracao);
  const total = Math.round(nar.duracao * FPS) + (r.cauda ?? FIM_NO_AR);
  // cada plano procura a sua palavra a partir do início da própria batida (palavras repetidas não se confundem)
  const lista = r.roteiro.flatMap((b, k) => {
    const de = nar.batidas[k].inicio - 0.05;
    return b.planos.map((p) => ({ p, ini: quadroDaPalavra(nar, p.palavra, de) }));
  });
  lista[0].ini = 0;
  const planos = lista.map(({ p, ini }, k) => ({ p, ini, dur: Math.max(1, (lista[k + 1]?.ini ?? total) - ini) }));
  return { nar, planos, total };
};

/** Placa no lugar de uma imagem que o Mestre ainda vai gerar: só para conferir tempo e ritmo na prévia. */
const Pendente: React.FC<{ nome: string }> = ({ nome }) => (
  <AbsoluteFill style={{ background: "repeating-linear-gradient(135deg, #2a2418 0 40px, #221d13 40px 80px)", alignItems: "center", justifyContent: "center" }}>
    <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 46, color: COR.douradoClaro, textAlign: "center", padding: "0 80px", marginBottom: 500 }}>
      imagem pendente
      <br />
      <span style={{ fontSize: 34, opacity: 0.8 }}>{nome.split("/").pop()}</span>
    </div>
  </AbsoluteFill>
);

const Numero: React.FC<{ texto: string }> = ({ texto }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, 10], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 560 }}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 300, lineHeight: 1, color: COR.papel, fontVariantNumeric: "lining-nums", opacity: u, transform: `scale(${1.15 - 0.15 * u})`, textShadow: "0 8px 50px rgba(0,0,0,0.9)" }}>
        {texto}
      </div>
    </AbsoluteFill>
  );
};

export const Alcance: React.FC<{ reel: string }> = ({ reel }) => {
  const r = reelAlcance(reel);
  const { nar, planos } = planoAlcance(r);
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0906", fontVariantNumeric: "lining-nums" }}>
      {planos.map(({ p, ini, dur }, k) => (
        <Sequence key={k} from={ini} durationInFrames={dur} name={`${k + 1} ${p.camadas ?? p.imagem}`}>
          {p.pendente ? <Pendente nome={p.imagem ?? ""} /> : <Quadro i={{ ...p, imagem: p.imagem ?? "", legenda: undefined }} indice={k} clarao={k > 0 && !p.semClarao} />}
          {p.numero ? <Numero texto={p.numero} /> : null}
        </Sequence>
      ))}
      <Legenda narracao={nar} tarja pontas />
      <Pelicula grao={0.1} vinheta={0.45} />
      <Trilha arquivo={r.trilha} falas={[{ inicio: Math.round(FOLGA * FPS), fim: Math.round(nar.duracao * FPS) }]} volume={0.55} sobVoz={0.3} saida={24} pula={Math.round((r.trilhaPula ?? 0) * FPS)} />
      <Som arquivo={nar.arquivo} em={Math.round(FOLGA * FPS)} />
      {planos.slice(1).map(({ ini }, k) => (
        <Som key={k} arquivo={SFX.sopro} em={Math.max(0, ini - 2)} volume={0.1} />
      ))}
    </AbsoluteFill>
  );
};
