import type { Camada, ManifestoCamadas, PlanoCamada } from "../documentario/CenaCamadas";
import comboio from "../../public/historia/camadas-flow/siberia-comboio-de-exilados-em-marcha-1891/camadas.json";
import roletaJson from "../../public/historia/camadas-flow/roleta-interior-do-inferno-thackeray-1850/camadas.json";
import reparticaoJson from "../../public/historia/camadas-flow/funcionarios-reparticao-agin-1846/camadas.json";
import salaJson from "../../public/historia/camadas-flow/funcionarios-sala-agin-1846/camadas.json";
import ruaNoiteJson from "../../public/historia/camadas-flow/rocambole-rua-a-noite-lampiao-1866/camadas.json";
import masmorraJson from "../../public/historia/camadas-flow/rocambole-masmorra-1866/camadas.json";
import avoNetoJson from "../../public/historia/camadas-flow/avo-e-neto-no-caminho-da-floresta-kaiser-1869/camadas.json";
import criancasJson from "../../public/historia/camadas-flow/criancas-abrigadas-da-tempestade-kaiser-1869/camadas.json";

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
  comboio: deFlow("siberia-comboio-de-exilados-em-marcha-1891", comboio as FlowJson, ["longe", "meio", "frente", { plano: "frente", z: 0.9 }]),
  // 1 jogadores do fundo · 2 fileira do meio · 3 a mesa com os da frente
  roleta: deFlow("roleta-interior-do-inferno-thackeray-1850", roletaJson as FlowJson, ["longe", "meio", "frente"]),
  // 1 os dois do fundo · 2 os que leem de pé · 3 a mesa da frente
  reparticao: deFlow("funcionarios-reparticao-agin-1846", reparticaoJson as FlowJson, ["longe", "meio", "frente"]),
  // 1 cabeças do fundo · 2 o que escreve · 3 o curvado · 4 os dois de pé (o mais perto)
  sala: deFlow("funcionarios-sala-agin-1846", salaJson as FlowJson, ["longe", "meio", "frente", { plano: "frente", z: 0.92 }]),
  // 1 casas · 2 lampião · 3 o vulto na rua · 4 entulho da frente
  ruaNoite: deFlow("rocambole-rua-a-noite-lampiao-1866", ruaNoiteJson as FlowJson, ["longe", { plano: "meio", z: 1.2 }, "meio", "frente"]),
  // 1 o preso · 2 a laje (posição incerta, fora) · 3 o objeto no chão
  masmorra: deFlow("rocambole-masmorra-1866", masmorraJson as FlowJson, ["frente", null, "meio"]),
  // 1 floresta e serra ao longe · 2 pinheiros e caminho · 3 avô e neto (perto do caminho, para os pés não escorregarem)
  avoNeto: deFlow("avo-e-neto-no-caminho-da-floresta-kaiser-1869", avoNetoJson as FlowJson, ["longe", "meio", { plano: "frente", z: 1.15 }]),
  // 1 a árvore no vento · 2 a toca · 3 as crianças dentro dela · 4 o chão da frente
  criancas: deFlow("criancas-abrigadas-da-tempestade-kaiser-1869", criancasJson as FlowJson, [{ plano: "longe", z: 1.6 }, "meio", "meio", "frente"]),
} satisfies Record<string, ManifestoCamadas>;
