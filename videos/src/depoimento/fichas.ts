import type { Ficha } from "./gente3d";

/** Medidas em cm. A criatura é o tamanho real do modelo (2,40 m); gente comum entra em escala .75 no cenário. */
export const FICHAS: Record<string, Ficha> = {
  criatura: {
    nome: "criatura", escalaMao: 1.27, ombro: [24.5, 121, -3], braco: 43, antebraco: 39, manga: { cor: "#5C6F68", raio: [8.9, 7.8, 6.3], sobra: 6.5 },
    cabeca: [0, 143, 7], olhos: { x: 3.5, y: 13.9, z: 8.75, r: 1.62, cai: 0.1, torto: { y: 0.45, r: [1.74, 1.56], palpebra: [0.06, 0.24] } }, pecas: ["criatura-casaco", "criatura-camisa", "criatura-calcas", "criatura-botas"],
  },
  velho: {
    nome: "velho", escalaMao: 1.27, ombro: [24.5, 121, -3], braco: 43, antebraco: 38, manga: { cor: "#EADFC2", raio: [8.4, 7.4, 5.0], sobra: 3.4 },
    cabeca: [0, 143, 7], olhos: { x: 3.5, y: 13.9, z: 8.75, r: 1.6, cai: 0.05 }, pecas: ["velho-colete", "velho-camisa", "velho-calcas", "criatura-botas"],
  },
  // gente de cidade (scripts/depoimento/gente_comum.py): mesma altura de modelo, corpo mais estreito
  bento: {
    nome: "bento", escalaMao: 1.27, ombro: [25.2, 123, -6.8], braco: 40, antebraco: 35, manga: { cor: "#454B52", raio: [7.9, 6.9, 5.7], sobra: 2.6, punho: "#F3EBD8", copa: true }, cadeira: [1.08, 1.16], alianca: 1.17, maoVisivel: true, lapela: [-8.0, 12, 24.6],
    cabeca: [0, 141.6, 1.0], olhos: { x: 3.5, y: 13.9, z: 8.75, r: 1.6, cai: 0.09 }, pecas: ["bento-casaco", "bento-camisa", "bento-gravata", "bento-colete", "bento-corrente", "bento-calcas", "bento-botas"],
  },
  filho: {
    nome: "filho", ri: true, escalaMao: 1.22, ombro: [23.9, 123, -6.8], braco: 39, antebraco: 34, manga: { cor: "#3A4148", raio: [7.6, 6.5, 5.4], sobra: 2.6, punho: "#F3EBD8", copa: true },
    cabeca: [0, 141, 1.0], olhos: { x: 3.5, y: 13.9, z: 8.75, r: 1.6, cai: 0.03 }, pecas: ["filho-casaco", "filho-camisa", "filho-gravata", "filho-colete", "filho-calcas"],
  },
};
/** O amigo é o filho de bigode: o mesmo corpo, o mesmo rosto. */
FICHAS.amigo = { ...FICHAS.filho, cabelo: "amigo-cabelo", pecas: ["filho-casaco", "filho-camisa", "bento-gravata", "filho-colete", "filho-calcas"] };
