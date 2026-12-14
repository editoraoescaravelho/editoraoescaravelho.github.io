import React from "react";
import { AbsoluteFill } from "remotion";
import { Livro3D } from "../../doc/Livro3D";
import { LIVROS, capaLocal, livroPorNumero, type Livro } from "../../doc/tema";
import { A, COR, Grao, L, M, Marca, Rotulo, Slide, TEXTO, TITULO } from "../base";

// Post fixado "Procure pelo número", versão de 14/12/2026: os nove livros à venda (01 a 09),
// com capa e número; o Krakatit (10) aparece só como "em breve", sem data.
// A 1ª lâmina funciona sozinha (é o que aparece no feed); as outras detalham por língua.

const AVENDA = LIVROS.filter((l) => l.status === "a_venda");
const TOTAL = 5;
const CINZA = "#CFC4AA";

const Fundo: React.FC<{ i: number; tom?: string }> = ({ i, tom = "#134633" }) => (
  <Slide i={i} fundo={COR.verdeFundo}>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 60% at 50% 42%, ${tom}, ${COR.verdeFundo} 78%)` }} />
  </Slide>
);

/** Capa em 3D, parada (o post é estático), com a escala aplicada por fora. */
const Capa: React.FC<{ l: Livro; escala: number; angulo?: number }> = ({ l, escala, angulo = 26 }) => (
  <div style={{ width: 300 * escala, height: 470 * escala, display: "flex", justifyContent: "center" }}>
    <div style={{ transform: `scale(${escala})`, transformOrigin: "50% 0" }}>
      <Livro3D livro={l} src={capaLocal(l)} largura={300} inicio={-400} angulo={angulo} />
    </div>
  </div>
);

/** Lâmina 1: a grade dos nove, legível sozinha. */
const Grade: React.FC = () => (
  <>
    <Fundo i={0} />
    <div style={{ position: "absolute", left: M, width: L - 2 * M, top: 70, textAlign: "center" }}>
      <Rotulo>Viu nos vídeos?</Rotulo>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 84, lineHeight: 1.0, color: COR.papel, marginTop: 14 }}>
        Procure pelo <i style={{ color: COR.dourado }}>número.</i>
      </div>
    </div>
    <div style={{ position: "absolute", left: 50, width: L - 100, top: 238, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", rowGap: 26 }}>
      {AVENDA.map((l, k) => (
        <div key={l.numero} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Capa l={l} escala={0.43} angulo={k % 3 === 2 ? -24 : 24} />
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, lineHeight: 1, color: COR.dourado, marginTop: 6 }}>nº {l.numero}</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 25, lineHeight: 1.25, color: CINZA, whiteSpace: "nowrap" }}>{l.titulo}</div>
        </div>
      ))}
    </div>
    <div style={{ position: "absolute", left: 0, width: L, top: 1196, textAlign: "center", fontFamily: TEXTO, fontSize: 29, color: "#DDD3BC" }}>
      Nove livros · todos com amostra grátis · link na bio
    </div>
    <Marca n={1} total={TOTAL} />
  </>
);

/** Uma linha de livro: capa à esquerda, número, título e chamada à direita. */
const Linha: React.FC<{ l: Livro; top: number; i: number; escala?: number }> = ({ l, top, i, escala = 0.62 }) => (
  <div style={{ position: "absolute", left: i * L + M - 10, width: L - 2 * M + 10, top, display: "flex", alignItems: "center", gap: 34 }}>
    <Capa l={l} escala={escala} />
    <div style={{ flex: 1 }}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 64, lineHeight: 1, color: COR.dourado }}>nº {l.numero}</div>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 48, lineHeight: 1.05, color: COR.papel, marginTop: 6 }}>{l.titulo}</div>
      <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 29, lineHeight: 1.3, color: CINZA, marginTop: 10 }}>{l.chamada}</div>
    </div>
  </div>
);

const Cabeca: React.FC<{ i: number; rotulo: string; titulo: React.ReactNode }> = ({ i, rotulo, titulo }) => (
  <div style={{ position: "absolute", left: i * L + M, width: L - 2 * M, top: 76 }}>
    <Rotulo>{rotulo}</Rotulo>
    <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 66, lineHeight: 1.04, color: COR.papel, marginTop: 14 }}>{titulo}</div>
  </div>
);

/** Lâmina 2: do russo. */
const Russo: React.FC = () => (
  <>
    <Fundo i={1} tom="#1B3B45" />
    <Cabeca i={1} rotulo="Do russo · tradução de Otávio Serra" titulo={<>Dostoiévski e <i style={{ color: COR.dourado }}>Leskov.</i></>} />
    <Linha i={1} l={livroPorNumero("01")} top={300} escala={0.7} />
    <Linha i={1} l={livroPorNumero("02")} top={720} escala={0.7} />
    <Marca n={2} total={TOTAL} />
  </>
);

/** Lâminas 3 e 4: as Pedras Coloridas de Stifter, uma a uma. */
const Pedras: React.FC<{ i: number; nums: string[]; parte: string }> = ({ i, nums, parte }) => (
  <>
    <Fundo i={i} />
    <Cabeca i={i} rotulo={`Do alemão · Stifter · ${parte}`} titulo={<>As Pedras <i style={{ color: COR.dourado }}>Coloridas,</i> uma a uma.</>} />
    {nums.map((n, k) => (
      <Linha key={n} i={i} l={livroPorNumero(n)} top={268 + k * 318} escala={0.56} />
    ))}
    <Marca n={i + 1} total={TOTAL} />
  </>
);

/** Lâmina 5: a coletânea, o Krakatit em breve e o convite. */
const Coletanea: React.FC = () => {
  const c = livroPorNumero("09");
  return (
    <>
      <Fundo i={4} tom="#3A2E14" />
      <Cabeca i={4} rotulo="Do alemão · Stifter · as seis num volume" titulo={<>Ou todas de uma vez: <i style={{ color: COR.dourado }}>{c.titulo}.</i></>} />
      <div style={{ position: "absolute", left: 4 * L + M, width: L - 2 * M, top: 290, display: "flex", alignItems: "center", gap: 40 }}>
        <Capa l={c} escala={0.95} />
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 120, lineHeight: 0.95, color: COR.dourado }}>nº {c.numero}</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 32, lineHeight: 1.3, color: CINZA, marginTop: 16 }}>
            Granit, Kalkstein, Turmalin, Bergkristall, Katzensilber e Bergmilch, com a Introdução de Stifter, nota do tradutor e posfácio.
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", left: 4 * L + M, width: L - 2 * M, top: 1000, borderTop: `1px solid rgba(215,165,91,0.45)`, paddingTop: 26, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.3em", textTransform: "uppercase", color: CINZA }}>Em breve</span>
        <span style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, color: COR.papel }}>
          nº 10 · Krakatit <i style={{ fontFamily: TEXTO, fontSize: 30, color: CINZA }}>(do tcheco)</i>
        </span>
      </div>
      <div style={{ position: "absolute", left: 4 * L, width: L, top: 1130, textAlign: "center", fontFamily: TEXTO, fontSize: 32, color: "#DDD3BC" }}>
        Comente o <i style={{ color: COR.dourado }}>número</i> e eu te mando o link.
      </div>
      <Marca n={5} total={TOTAL} dica="" />
    </>
  );
};

export const CatalogoNove: React.FC = () => (
  <AbsoluteFill style={{ background: COR.verdeFundo }}>
    <Grade />
    <Russo />
    <Pedras i={2} nums={["03", "04", "05"]} parte="I" />
    <Pedras i={3} nums={["06", "07", "08"]} parte="II" />
    <Coletanea />
    <Grao />
  </AbsoluteFill>
);

export const CATALOGO_NOVE = { id: "catalogo-nove-livros", slides: TOTAL, componente: CatalogoNove, largura: L, altura: A };
