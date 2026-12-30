import * as THREE from "three";
import { clamp, lerp } from "../anuncios/krakatit/base";
import { type Mao, type Pose, criaMao } from "./mao3d";
import { type Malha } from "./tinta3d";

// Gente da série: corpo sentado, cabeça, olhos, braços por cinemática inversa, mangas de pano feitas a cada quadro e mãos com ossos.
export type V3 = [number, number, number];
export const vv = (a: V3) => new THREE.Vector3(...a);
export const mistoV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
/** Onde a mão está (punho), para onde vão os dedos, para onde olha a palma, para onde aponta o cotovelo e a forma dos dedos. */
export type Braco = { punho: V3; dedos: V3; palma: V3; cotovelo: V3; pose: Pose; livre?: boolean };
export type Medida = { cotovelo: number; flexao: number; desvio: number; giro: number; falta: number };
export type Ficha = { nome: string; escalaMao: number; ombro: V3; braco: number; antebraco: number; manga: { cor: string; raio: [number, number, number]; sobra: number; remendo?: string }; cabeca: V3; olhos: { x: number; y: number; z: number; r: number; cai: number }; pecas: string[]; cabelo?: boolean };

const PIVO: V3 = [0, 66, -8], N = 72, M = 44;
const osso2 = (m: Malha, mat: THREE.Material) => {
  const a = new THREE.Bone(), b = new THREE.Bone(); a.add(b); return { a, b, monta: (p: V3) => { b.position.set(...p); const s = new THREE.SkinnedMesh(m.geo, mat); s.add(a); s.updateMatrixWorld(true); s.bind(new THREE.Skeleton([a, b])); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; return s; } };
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** Manga: tubo de pano do ombro ao punho, com pregas na dobra do cotovelo e bainha virada para dentro. */
const criaManga = (f: Ficha, lado: number, mat: THREE.Material) => {
  const g = new THREE.BufferGeometry(), V = (N + 5) * M, pos = new Float32Array(V * 3), rep = new Float32Array(V * 3), cor = new Uint8Array(V * 4), idx: number[] = [], base = hex(f.manga.cor), rem = f.manga.remendo ? hex(f.manga.remendo) : null;
  for (let i = 0; i < N + 5; i++) for (let j = 0; j < M; j++) {
    const o = i * M + j, a = (j / M) * 6.2832, u = i / N, r = Math.hypot((u - 0.53) / 0.075, (((a + 3.1416) % 6.2832) - 3.1416) / 0.75), c = rem && r < 1 ? rem : base, ponto = rem && r > 0.86 && r < 0.98 && Math.sin(Math.atan2((u - 0.53) / 0.075, a) * 22) > 0;
    rep.set([Math.cos(a) * 8, u * 78, Math.sin(a) * 8], o * 3); cor.set([...(ponto ? [217, 190, 133] : i > N - 3 ? base.map((v) => v * 0.8) : c), 0], o * 4);
    if (i < N + 4) { const n = i * M + ((j + 1) % M); idx.push(o, n, o + M, n, n + M, o + M); }
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("repouso", new THREE.BufferAttribute(rep, 3)); g.setAttribute("tinta", new THREE.BufferAttribute(cor, 4, true)); g.setIndex(idx);
  const s = new THREE.Mesh(g, mat); s.castShadow = s.receiveShadow = true; s.frustumCulled = false;
  const poe = (S: THREE.Vector3, E: THREE.Vector3, W: THREE.Vector3) => {
    const a = E.clone().sub(S), b = W.clone().sub(E), la = a.length(), lb = b.length(), fim = lb - f.manga.sobra, tot = la + fim; a.normalize(); b.normalize();
    const dob = Math.acos(clamp(a.dot(b), -1, 1)), dentro = b.clone().sub(a).normalize(), ponto = (d: number) => (d < la ? S.clone().addScaledVector(a, d) : E.clone().addScaledVector(b, d - la)), R = 9;
    const eixo = (u: number) => { const d = u * tot; if (Math.abs(d - la) > R) return ponto(d); const k = (d - la + R) / (2 * R), p = ponto(la - R), q = ponto(la + R); return p.multiplyScalar((1 - k) ** 2).addScaledVector(E, 2 * k * (1 - k)).addScaledVector(q, k * k); };
    const [r0, r1, r2] = f.manga.raio, T = new THREE.Vector3(), X = dentro.clone(), Y = new THREE.Vector3(), q = new THREE.Vector3(); if (dob < 0.05) X.set(0, -1, 0);
    for (let i = 0; i < N + 5; i++) {
      const u = Math.min(1, i / N), dobra = i - N, c = eixo(u); T.copy(eixo(Math.min(1, u + 0.01))).sub(eixo(Math.max(0, u - 0.01))).normalize(); X.addScaledVector(T, -X.dot(T)).normalize(); Y.crossVectors(T, X);
      const cot = la / tot, r = (u < cot ? lerp(r0, r1, u / cot) : lerp(r1, r2, (u - cot) / (1 - cot))) + 0.5 * Math.sin(Math.min(1, u) * 3.14) - (dobra > 0 ? 0.35 * dobra : 0), perto = Math.exp(-(((u - cot) * tot) ** 2) / 170), punho = Math.exp(-(((1 - u) * tot) ** 2) / 90);
      if (dobra > 0) c.addScaledVector(T, -1.6 * Math.max(0, dobra - 1));
      for (let j = 0; j < M; j++) {
        const g0 = (j / M) * 6.2832, ca = Math.cos(g0), sa = Math.sin(g0) * lado, dt = u * tot;
        const p = perto * (0.35 + 0.65 * Math.min(1, dob)) * (0.55 + 0.45 * ca) * 1.15 * Math.sin(dt * 0.95 + 0.9 * Math.sin(g0 * 2 + 1)), l = 0.42 * Math.sin(g0 * 3 + dt * 0.11 + lado) * Math.sin(dt * 0.13 + 1), z = punho * 0.5 * Math.sin(dt * 0.8 + Math.sin(g0 + 2) * 2.2), ro = r + p + l + z - perto * dob * 0.9 * Math.max(0, ca), fecha = Math.min(1, 0.12 + 0.88 * Math.sqrt(Math.min(1, (u * tot) / 7)));
        q.copy(c).addScaledVector(X, ca * ro * fecha).addScaledVector(Y, sa * ro * fecha); pos[(i * M + j) * 3] = q.x; pos[(i * M + j) * 3 + 1] = q.y; pos[(i * M + j) * 3 + 2] = q.z;
      }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  };
  return { malha: s, poe };
};

export const criaPessoa = (f: Ficha, le: (n: string) => Malha, mats: { corpo: THREE.Material; pano: THREE.Material }) => {
  const no = new THREE.Group(), peito = new THREE.Group(), cabeca = new THREE.Group(), rosto = new THREE.Group(), ossos: THREE.Bone[] = []; no.add(peito); peito.position.set(...PIVO);
  for (const n of f.pecas) { const o = osso2(le(n), mats.corpo), s = o.monta(PIVO); s.geometry = s.geometry.clone(); const ib = s.geometry.attributes.position as THREE.BufferAttribute; void ib; no.add(s); s.skeleton.boneInverses[1].makeTranslation(-PIVO[0], -PIVO[1], -PIVO[2]); ossos.push(o.b); }
  // a cabeça gira na base do pescoço
  cabeca.position.set(f.cabeca[0] - PIVO[0], f.cabeca[1] - 8 - PIVO[1], f.cabeca[2] - 3 - PIVO[2]); peito.add(cabeca); rosto.position.set(0, 8, 3); cabeca.add(rosto);
  const poe = (n: string, pai: THREE.Object3D) => { const s = new THREE.Mesh(le(n).geo, mats.corpo); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; pai.add(s); return s; };
  poe(`${f.nome}-cabeca`, rosto);
  let mecha: THREE.Bone | null = null; if (f.cabelo !== false) { const h = osso2(le(`${f.nome}-cabelo`), mats.corpo), s = h.monta([0, 6, -3]); s.skeleton.boneInverses[1].makeTranslation(0, -6, 3); rosto.add(s); mecha = h.b; }
  const olhos = [-1, 1].map((l) => { const g = new THREE.Group(); g.position.set(l * f.olhos.x, f.olhos.y, f.olhos.z); g.scale.setScalar(f.olhos.r); g.rotation.z = l * -f.olhos.cai; rosto.add(g); return { g, globo: poe(`${f.nome}-olho`, g), palpebra: poe(`${f.nome}-palpebra`, g) }; });
  const mm = le(`${f.nome}-mao`), maos: Record<"d" | "e", Mao> = { d: criaMao(mm, "d", mats.corpo, f.escalaMao), e: criaMao(mm, "e", mats.corpo, f.escalaMao) }; no.add(maos.d.no, maos.e.no);
  const mangas = { d: criaManga(f, 1, mats.pano), e: criaManga(f, -1, mats.pano) }; no.add(mangas.d.malha, mangas.e.malha);
  const medida: Record<"d" | "e", Medida> = { d: {} as Medida, e: {} as Medida }, juntas = {} as Record<string, THREE.Vector3>;
  const braco = (l: "d" | "e", b: Braco) => { // a direita DELE fica à esquerda da tela (x < 0)
    const s = l === "d" ? -1 : 1, S = vv([s * f.ombro[0], f.ombro[1] - PIVO[1], f.ombro[2] - PIVO[2]]).applyQuaternion(peito.quaternion).add(peito.position), W = vv(b.punho), d = W.clone().sub(S), alc = f.braco + f.antebraco - 0.4, falta = Math.max(0, d.length() - alc);
    if (falta) W.addScaledVector(d.clone().normalize(), -falta); const D = W.clone().sub(S), L = D.length(), u = D.clone().normalize(), x = (f.braco ** 2 - f.antebraco ** 2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, f.braco ** 2 - x * x)), p = vv(b.cotovelo); p.addScaledVector(u, -p.dot(u)).normalize(); const E = S.clone().addScaledVector(u, x).addScaledVector(p, h);
    const base = (Y: THREE.Vector3, Z: THREE.Vector3) => { const y = Y.clone().normalize(), z = Z.clone().addScaledVector(y, -Z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); };
    const F = W.clone().sub(E), qH = base(vv(b.dedos), vv(b.palma)), qF = base(F, new THREE.Vector3(0, 0, 1).applyQuaternion(qH)), loc = qF.clone().invert().multiply(qH), m = maos[l]; if (l === "e") loc.set(loc.x, -loc.y, -loc.z, loc.w);
    if (!b.livre) { const y = new THREE.Vector3(0, 1, 0).applyQuaternion(loc), a = Math.atan2(y.x, y.y), sobra = a - clamp(a, -0.45, 0.45); if (sobra) loc.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), sobra)); } // punho de gente dobra uns 26 graus para o lado, não mais
    m.no.position.copy(W); m.no.quaternion.copy(qF); m.punho.quaternion.copy(loc); m.poe(b.pose); mangas[l].poe(S, E, W);
    const dd = new THREE.Vector3(0, 1, 0).applyQuaternion(loc), n = p.clone(), zf = new THREE.Vector3(0, 0, 1).applyQuaternion(qF), eixo = F.clone().normalize(), ref = n.addScaledVector(eixo, -n.dot(eixo)).normalize(), g = 57.3;
    medida[l] = { cotovelo: 180 - g * Math.acos(clamp(E.clone().sub(S).normalize().dot(eixo), -1, 1)), flexao: g * Math.atan2(dd.z, dd.y), desvio: g * Math.atan2(dd.x, dd.y), giro: g * Math.atan2(new THREE.Vector3().crossVectors(ref, zf).dot(eixo) * -s, ref.dot(zf)), falta };
    juntas[`om${l}`] = S; juntas[`co${l}`] = E; juntas[`pu${l}`] = W;
  };
  /** curva e giro do tronco; cabeça [x: baixa o queixo, y: vira, z: tomba]; olhar [lado, altura]; pisca 0 aberto a 1 fechado */
  const poeCorpo = (o: { tronco?: V3; cabeca?: V3; olhar?: [number, number]; pisca?: number; aberto?: number }) => {
    const [a, b, c] = o.tronco ?? [0, 0, 0]; peito.rotation.set(a, b, c); ossos.forEach((x) => x.quaternion.copy(peito.quaternion)); const h = o.cabeca ?? [0, 0, 0]; cabeca.rotation.set(h[0], h[1], h[2], "YXZ"); if (mecha) mecha.rotation.set(-(h[0] + a) * 0.55, -h[1] * 0.25, -(h[2] + c) * 0.7);
    const ab = o.aberto ?? 0.34; olhos.forEach((x) => { x.globo.rotation.set(-(o.olhar?.[1] ?? 0), o.olhar?.[0] ?? 0, 0); x.palpebra.rotation.x = lerp(-ab, 0.62, o.pisca ?? 0) + (o.olhar?.[1] ?? 0) * -0.5; });
  };
  poeCorpo({});
  return { no, peito, cabeca, rosto, maos, mangas, braco, poeCorpo, medida, juntas, olhos };
};
export type Pessoa = ReturnType<typeof criaPessoa>;
