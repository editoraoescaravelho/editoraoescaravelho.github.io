import * as THREE from "three";
import type { Malha } from "./tinta3d";

/** Dobra de cada dedo em graus: [base, meio, ponta, abre]; 0 = dedo reto, no plano da palma. Polegar: [abre da palma, meio, ponta, sobe]. */
export type Pose = { polegar: number[]; indicador: number[]; medio: number[]; anelar: number[]; minimo: number[] };
export const DEDOS = ["polegar", "indicador", "medio", "anelar", "minimo"] as const;
/** quanto cada dedo já está dobrado na malha */
const REPOUSO: Record<string, number[]> = { polegar: [0, 0, 0, 0], indicador: [14, 24, 16, 0], medio: [15, 26, 16, 0], anelar: [17, 28, 16, 0], minimo: [18, 28, 16, 0] };
const p = (po: number[], i: number[], m: number[], a: number[], n: number[]): Pose => ({ polegar: po, indicador: i, medio: m, anelar: a, minimo: n });
export const POSES = {
  solta: p([0, 6, 8, 0], [16, 26, 16, 0], [22, 32, 20, 0], [27, 36, 22, 0], [30, 38, 22, 0]),
  aberta: p([-10, -8, -6, 0], [4, 10, 6, 4], [5, 11, 7, 0], [7, 13, 8, -3], [8, 15, 9, -7]),
  aponta: p([16, 26, 24, 0], [3, 6, 4, 0], [62, 78, 44, 0], [68, 82, 46, 0], [70, 80, 46, 0]),
  pinca: p([12, 14, 22, 0], [48, 40, 20, 0], [44, 46, 26, 0], [40, 44, 28, 0], [38, 42, 28, 0]),
  agarra: p([10, 16, 24, 0], [50, 56, 30, 0], [54, 58, 32, 0], [56, 60, 34, 0], [54, 60, 34, 0]),
  punho: p([22, 34, 34, 0], [74, 88, 50, 0], [78, 90, 52, 0], [80, 90, 52, 0], [80, 88, 50, 0]),
};
export const mistoPose = (a: Pose, b: Pose, k: number | ((dedo: number) => number)): Pose => Object.fromEntries(DEDOS.map((d, i) => { const u = typeof k === "number" ? k : k(i); return [d, a[d].map((v, j) => v + (b[d][j] - v) * u)]; })) as Pose;

export type Mao = { no: THREE.Group; poe: (q: Pose) => void; punho: THREE.Bone; malha: THREE.SkinnedMesh };
/** Mão com ossos. "e" é o espelho da direita, então nunca há mão trocada: basta dizer de quem é. */
export const criaMao = (m: Malha, lado: "d" | "e", mat: THREE.Material, escala = 1): Mao => {
  const J = m.extra.juntas as Record<string, number[][]>, L = m.extra.lados as Record<string, number[]>, v = (a: number[]) => new THREE.Vector3(...(a as [number, number, number]));
  const antebraco = new THREE.Bone(), palma = new THREE.Bone(), ossos = [antebraco, palma]; antebraco.add(palma);
  const dedo: Record<string, THREE.Bone[]> = {};
  for (const d of DEDOS) { let pai: THREE.Object3D = palma, o = new THREE.Vector3(); dedo[d] = [0, 1, 2].map((i) => { const b = new THREE.Bone(), q = v(J[d][i]); b.position.copy(q).sub(o); o = q; pai.add(b); pai = b; ossos.push(b); return b; }); }
  const no = new THREE.Group(), s = new THREE.SkinnedMesh(m.geo, mat); s.add(antebraco); s.updateMatrixWorld(true); s.bind(new THREE.Skeleton(ossos)); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; no.add(s); no.scale.set(lado === "d" ? escala : -escala, escala, escala);
  const eixo = Object.fromEntries(DEDOS.map((d) => [d, v(L[d])])), Z = new THREE.Vector3(0, 0, 1), q0 = new THREE.Quaternion();
  const poe = (P: Pose) => { for (const d of DEDOS) for (let i = 0; i < 3; i++) { const b = dedo[d][i]; b.quaternion.setFromAxisAngle(eixo[d], ((P[d][i] - REPOUSO[d][i]) * Math.PI) / 180); if (i === 0 && P[d][3]) b.quaternion.premultiply(q0.setFromAxisAngle(Z, (-P[d][3] * Math.PI) / 180)); } };
  poe(POSES.solta);
  return { no, poe, punho: palma, malha: s };
};
