import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { A, COR, Grao, L, TEXTO, TITULO } from "../base";

// Especial de Natal (25/12/2026): os três últimos versos do Soneto de Natal, de
// Machado de Assis (Poesias completas, 1901). Imagem única, texto só sobre a madeira lisa.
export const NatalMachado: React.FC = () => (
  <AbsoluteFill style={{ background: "#0B0908" }}>
    <Img src={staticFile("historia/fora-de-contexto/natal/c4-sapatinho-e-botina.png")} style={{ position: "absolute", left: 0, top: -150, width: L, height: 1620, objectFit: "cover" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(11,9,8,0) 62%, rgba(11,9,8,0.72) 72%, rgba(11,9,8,0.9) 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 962, textAlign: "center", fontFamily: TEXTO, fontSize: 38, lineHeight: 1.36, color: "rgba(239,230,210,0.88)" }}>
      E, em vão lutando contra o metro adverso,
      <br />
      Só lhe saiu este pequeno verso:
    </div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1084, textAlign: "center", fontFamily: TITULO, fontWeight: 600, fontSize: 68, lineHeight: 1.1, color: COR.douradoClaro }}>“Mudaria o Natal ou mudei eu?”</div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 1186, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 31, color: "rgba(239,230,210,0.75)", fontVariantNumeric: "lining-nums" }}>Machado de Assis, Soneto de Natal, 1901</div>
    <Img src={staticFile("marca/escaravelho_logo_dourado_transparente.svg")} style={{ position: "absolute", left: L / 2 - 50, bottom: 42, width: 100, opacity: 0.9 }} />
    <Grao forca={0.08} />
  </AbsoluteFill>
);

export const NATAL_MACHADO = [{ id: "natal-machado", slides: 1, componente: NatalMachado, largura: L, altura: A }];
