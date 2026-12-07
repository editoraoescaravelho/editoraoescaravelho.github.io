import React from "react";

// Checagem de sobreposição (scripts/sobreposicao.py): o mesmo painel é
// renderizado três vezes, escondendo os ornamentos, o texto ou os dois.
// Texto = o que muda entre "sem ornamento" e "sem nada"; ornamento = o que muda
// entre "sem texto" e "sem nada". Se as duas áreas se cruzam, um ornamento
// (gravura, carimbo, ramo, logo, retrato) está em cima de um texto.
// Fundos (papel, grão) levam data-fundo e não contam como ornamento.
export type Ocultar = "" | "ornamentos" | "texto" | "tudo";

const CSS_TEXTO = "* { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; text-decoration-color: transparent !important; }";
const CSS_ORNAMENTOS = "img:not([data-fundo]), svg:not([data-fundo]), [data-ornamento] { visibility: hidden !important; }";

export const cssOcultar = (o: Ocultar) => (o === "texto" ? CSS_TEXTO : o === "ornamentos" ? CSS_ORNAMENTOS : o === "tudo" ? CSS_TEXTO + CSS_ORNAMENTOS : "");

const cache = new Map<React.FC, React.FC<{ ocultar?: Ocultar }>>();
/** Envolve um painel para aceitar a prop `ocultar` da checagem. */
export const comChecagem = (C: React.FC): React.FC<{ ocultar?: Ocultar }> => {
  const pronto = cache.get(C);
  if (pronto) {
    return pronto;
  }
  const Envolto: React.FC<{ ocultar?: Ocultar }> = ({ ocultar = "" }) => (
    <>
      {ocultar ? <style>{cssOcultar(ocultar)}</style> : null}
      <C />
    </>
  );
  cache.set(C, Envolto);
  return Envolto;
};
