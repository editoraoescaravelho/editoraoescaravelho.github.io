import type { Camada, ManifestoCamadas, PlanoCamada } from "../documentario/CenaCamadas";
import comboio from "../../public/historia/camadas-flow/siberia-comboio-de-exilados-em-marcha-1891/camadas.json";

// Cenas em camadas (Google Flow → public/historia/camadas-flow/<gravura>/).
// O camadas.json de cada pasta traz o tamanho do fundo e a posição de cada camada;
// aqui só se escolhe o plano (e, se preciso, um z próprio) de cada camada, na ordem do Flow.

type FlowJson = { fundo: { arquivo: string; w: number; h: number }; camadas: { arquivo: string; x: number; y: number; w: number; h: number; posicao_incerta?: boolean }[] };

const deFlow = (pasta: string, j: FlowJson, planos: (PlanoCamada | { plano: PlanoCamada; z: number } | null)[]): ManifestoCamadas => ({
  nome: pasta,
  fundo: { src: `historia/camadas-flow/${pasta}/${j.fundo.arquivo}`, w: j.fundo.w, h: j.fundo.h },
  camadas: j.camadas.flatMap((c, i): Camada[] => {
    const p = planos[i];
    if (!p) return []; // camada deixada de fora (ex.: posição incerta)
    const { plano, z } = typeof p === "string" ? { plano: p, z: undefined } : p;
    return [{ src: `historia/camadas-flow/${pasta}/${c.arquivo}`, arquivo: c.arquivo, x: c.x, y: c.y, w: c.w, h: c.h, plano, z }];
  }),
});

export const CENAS_CAMADAS = {
  // 1 soldados ao longe · 2 grupo do meio · 3 mulher e soldado da frente · 4 o velho acorrentado (o mais perto)
  comboio: deFlow("siberia-comboio-de-exilados-em-marcha-1891", comboio, ["longe", "meio", "frente", { plano: "frente", z: 0.9 }]),
} satisfies Record<string, ManifestoCamadas>;
