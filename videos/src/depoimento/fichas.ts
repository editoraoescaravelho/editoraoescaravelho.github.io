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
};
