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
export type Ficha = { nome: string; escalaMao: number; ombro: V3; braco: number; antebraco: number; manga: { cor: string; raio: [number, number, number]; sobra: number; remendo?: string; punho?: string; /** a manga nasce de uma esfera na junta do ombro: o braço gira sem degrau no casaco */ copa?: boolean }; cabeca: V3; olhos: { x: number; y: number; z: number; r: number; cai: number; torto?: { y: number; r: [number, number]; palpebra: [number, number] } }; pecas: string[]; cabelo?: boolean | string; /** onde o microfone prende, no peito */ lapela?: V3; /** até onde sobe a luz da revelação: antes do nome (queixo) e depois */ luz?: [number, number]; /** cadeira no tamanho de quem senta: largura e altura do encosto */ cadeira?: [number, number]; /** raio da aliança, quando a pessoa usa */ alianca?: number; /** mãos e mangas com desenho também na altura do rosto: quem leva a mão ao rosto precisa ser visto fazendo isso */ maoVisivel?: boolean; /** o rosto sabe rir (poeCorpo › riso) */ ri?: boolean };

const PIVO: V3 = [0, 66, -8], N = 72, M = 44;
const osso2 = (m: Malha, mat: THREE.Material) => {
  const a = new THREE.Bone(), b = new THREE.Bone(); a.add(b); return { a, b, monta: (p: V3) => { b.position.set(...p); const s = new THREE.SkinnedMesh(m.geo, mat); s.add(a); s.updateMatrixWorld(true); s.bind(new THREE.Skeleton([a, b])); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; return s; } };
};
const suave = (a: number, b: number, x: number) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Ossos do corpo vestido, calculados pela posição de cada ponto: quadril parado, lombar, peito, as duas clavículas e os dois joelhos. É a coluna que tira a cara de bloco. */
const ALTO = 30; // o peito dobra 30 cm acima do quadril
const corpoComColuna = (m: Malha, mat: THREE.Material) => {
  const g = m.geo.clone(), p = g.attributes.position, V = p.count, id = new Uint8Array(V * 4), w = new Float32Array(V * 4);
  for (let i = 0; i < V; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = suave(60, 86, y), b = suave(84, 114, y), l = x < 0 ? 0 : 1, c = suave(8, 22, Math.abs(x)) * suave(98, 122, y), j = (1 - a) * suave(4, 40, z) * suave(16, 58, y);
    if (y < 80) { id.set([0, 1, 2, 5 + l], i * 4); w.set([(1 - a) - j, a * (1 - b), a * b, j], i * 4); } else { id.set([0, 1, 2, 3 + l], i * 4); w.set([1 - a, a * (1 - b), a * b * (1 - c), a * b * c], i * 4); }
  }
  g.setAttribute("skinIndex", new THREE.BufferAttribute(id, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(w, 4));
  const o = Array.from({ length: 7 }, () => new THREE.Bone()), [q, lo, pe, cd, ce, jd, je] = o; q.add(lo, jd, je); lo.add(pe); pe.add(cd, ce); lo.position.set(...PIVO); pe.position.set(0, ALTO, 0);
  const s = new THREE.SkinnedMesh(g, mat); s.add(q); s.updateMatrixWorld(true); s.bind(new THREE.Skeleton(o)); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; return { s, lo, pe, clav: [cd, ce], joe: [jd, je] };
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));

/** Manga: tubo de pano do ombro ao punho, com pregas na dobra do cotovelo e bainha virada para dentro. */
const criaManga = (f: Ficha, lado: number, mat: THREE.Material) => {
  const g = new THREE.BufferGeometry(), V = (N + 5) * M, pos = new Float32Array(V * 3), rep = new Float32Array(V * 3), cor = new Uint8Array(V * 4), idx: number[] = [], base = hex(f.manga.cor), rem = f.manga.remendo ? hex(f.manga.remendo) : null, pun = f.manga.punho ? hex(f.manga.punho) : null, nP = pun ? N - 6 : N + 9; // punho da camisa aparecendo: os últimos centímetros da manga
  for (let i = 0; i < N + 5; i++) for (let j = 0; j < M; j++) {
    const o = i * M + j, a = (j / M) * 6.2832, u = i / N, r = Math.hypot((u - 0.53) / 0.075, (((a + 3.1416) % 6.2832) - 3.1416) / 0.75), c = rem && r < 1 ? rem : base, ponto = rem && r > 0.86 && r < 0.98 && Math.sin(Math.atan2((u - 0.53) / 0.075, a) * 22) > 0;
    rep.set([Math.cos(a) * 8, u * 78, Math.sin(a) * 8], o * 3); cor.set([...(ponto ? [217, 190, 133] : pun && i > nP + 1 ? pun : !pun && i > N - 3 ? base.map((v) => v * 0.8) : c), 0], o * 4);
    if (i < N + 4) { const n = i * M + ((j + 1) % M); idx.push(o, n, o + M, n, n + M, o + M); }
  }
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("repouso", new THREE.BufferAttribute(rep, 3)); g.setAttribute("tinta", new THREE.BufferAttribute(cor, 4, true)); g.setIndex(idx);
  const s = new THREE.Mesh(g, mat); s.castShadow = s.receiveShadow = true; s.frustumCulled = false;
  const poe = (S: THREE.Vector3, E: THREE.Vector3, W: THREE.Vector3) => {
    const a = E.clone().sub(S), b = W.clone().sub(E), la = a.length(), lb = b.length(), fim = lb - f.manga.sobra, C = f.manga.copa ? f.manga.raio[0] * 0.97 : 0, tot = la + fim + C; a.normalize(); b.normalize();
    const dob = Math.acos(clamp(a.dot(b), -1, 1)), dentro = b.clone().sub(a).normalize(), ponto = (d: number) => (d < la ? S.clone().addScaledVector(a, d) : E.clone().addScaledVector(b, d - la)), R = 9;
    const eixo = (u: number) => { const d = u * tot - C; if (Math.abs(d - la) > R) return ponto(d); const k = (d - la + R) / (2 * R), p = ponto(la - R), q = ponto(la + R); return p.multiplyScalar((1 - k) ** 2).addScaledVector(E, 2 * k * (1 - k)).addScaledVector(q, k * k); };
    const [r0, r1, r2] = f.manga.raio, T = new THREE.Vector3(), X = dentro.clone(), Y = new THREE.Vector3(), q = new THREE.Vector3(); if (dob < 0.05) X.set(0, -1, 0);
    for (let i = 0; i < N + 5; i++) {
      const uP = 1 - 2.3 / tot, u = pun ? (i <= nP ? (i / nP) * uP : Math.min(1, uP + ((i - nP - 1) / (N - nP - 1)) * (1 - uP) + 0.0004 * Math.min(2, i - nP))) : Math.min(1, i / N), dobra = i - N, c = eixo(u); T.copy(eixo(Math.min(1, u + 0.01))).sub(eixo(Math.max(0, u - 0.01))).normalize(); X.addScaledVector(T, -X.dot(T)).normalize(); Y.crossVectors(T, X);
      const cot = (la + C) / tot, r = (u < cot ? lerp(r0, r1, u / cot) : lerp(r1, r2, (u - cot) / (1 - cot))) + 0.5 * Math.sin(Math.min(1, u) * 3.14) - (dobra > 0 ? 0.35 * dobra : 0) - (i > nP ? 0.8 : 0), perto = Math.exp(-(((u - cot) * tot) ** 2) / 170), punho = Math.exp(-(((1 - u) * tot) ** 2) / 90);
      if (dobra > 0) c.addScaledVector(T, -1.6 * Math.max(0, dobra - 1));
      for (let j = 0; j < M; j++) {
        const g0 = (j / M) * 6.2832, ca = Math.cos(g0), sa = Math.sin(g0) * lado, dt = u * tot;
        const p = perto * (0.35 + 0.65 * Math.min(1, dob)) * (0.55 + 0.45 * ca) * 1.15 * Math.sin(dt * 0.95 + 0.9 * Math.sin(g0 * 2 + 1)), l = 0.42 * Math.sin(g0 * 3 + dt * 0.11 + lado) * Math.sin(dt * 0.13 + 1), z = punho * 0.5 * Math.sin(dt * 0.8 + Math.sin(g0 + 2) * 2.2), ro = r + p + l + z - perto * dob * 0.9 * Math.max(0, ca), fecha = C ? (u * tot < C ? Math.sqrt(Math.max(0.05, 1 - ((C - u * tot) / (C / 0.97)) ** 2)) : 1) : Math.min(1, 0.12 + 0.88 * Math.sqrt(Math.min(1, (u * tot) / 7)));
        q.copy(c).addScaledVector(X, ca * ro * fecha).addScaledVector(Y, sa * ro * fecha); pos[(i * M + j) * 3] = q.x; pos[(i * M + j) * 3 + 1] = q.y; pos[(i * M + j) * 3 + 2] = q.z;
      }
    }
    g.attributes.position.needsUpdate = true; g.computeVertexNormals();
  };
  return { malha: s, poe };
};

/** Riso, como deformação do rosto: os cantos da boca sobem e abrem, o lábio de baixo desce, a bochecha empurra o olho. */
const sorriso = (g: THREE.BufferGeometry) => {
  const p = g.attributes.position, V = p.count, d = new Float32Array(V * 3), h = (x: number, y: number, z: number, a: number, b: number, c: number) => Math.exp(-((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2));
  for (let i = 0; i < V; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (z < 3 || y > 16 || y < -3) continue; const l = Math.sign(x) || 1, X = Math.abs(x), canto = h(X - 3.5, y - 6.2, z - 9.6, 1.9, 1.7, 3), boca = Math.exp(-((x / 3.0) ** 4)), baixo = boca * suave(6.35, 5.75, y) * suave(-1.5, 3.5, y), cima = boca * suave(6.0, 6.5, y) * suave(8.6, 7.0, y), maca = h(X - 5.4, y - 9.6, z - 8.4, 2.2, 2.0, 3);
    d[i * 3] = l * (1.15 * canto + 0.25 * maca); d[i * 3 + 1] = 1.25 * canto - 1.5 * baixo + 0.28 * cima + 0.75 * maca; d[i * 3 + 2] = -0.55 * canto - 0.35 * baixo + 0.55 * maca; }
  const q = g.clone(), n0 = g.attributes.normal, pp = new Float32Array(V * 3); for (let i = 0; i < V * 3; i++) pp[i] = (p.array as Float32Array)[i] + d[i]; q.setAttribute("position", new THREE.BufferAttribute(pp, 3)); q.deleteAttribute("normal"); q.computeVertexNormals(); const n1 = q.attributes.normal, dn = new Float32Array(V * 3); for (let i = 0; i < V; i++) if (d[i * 3] || d[i * 3 + 1]) dn.set([n1.getX(i) - n0.getX(i), n1.getY(i) - n0.getY(i), n1.getZ(i) - n0.getZ(i)], i * 3);
  g.morphAttributes.position = [new THREE.BufferAttribute(d, 3)]; g.morphAttributes.normal = [new THREE.BufferAttribute(dn, 3)]; g.morphTargetsRelative = true;
};
export const criaPessoa = (f: Ficha, le: (n: string) => Malha, mats: { corpo: THREE.Material; pano: THREE.Material; mao?: THREE.Material }) => {
  const no = new THREE.Group(), lombar = new THREE.Group(), peito = new THREE.Group(), cabeca = new THREE.Group(), rosto = new THREE.Group(); no.add(lombar); lombar.position.set(...PIVO); lombar.add(peito); peito.position.set(0, ALTO, 0);
  const ossos = f.pecas.map((n) => { const c = corpoComColuna(le(n), mats.corpo); no.add(c.s); return c; });
  /** ponto dito no corpo em repouso → onde ele está com o tronco nesta pose */
  const noPeito = (v: THREE.Vector3) => v.sub(new THREE.Vector3(PIVO[0], PIVO[1] + ALTO, PIVO[2])).applyQuaternion(peito.quaternion).add(peito.position).applyQuaternion(lombar.quaternion).add(lombar.position);
  // a cabeça gira na base do pescoço
  cabeca.position.set(f.cabeca[0] - PIVO[0], f.cabeca[1] - 8 - PIVO[1] - ALTO, f.cabeca[2] - 3 - PIVO[2]); peito.add(cabeca); rosto.position.set(0, 8, 3); cabeca.add(rosto);
  const poe = (n: string, pai: THREE.Object3D) => { const s = new THREE.Mesh(le(n).geo, mats.corpo); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; pai.add(s); return s; };
  let cara: THREE.SkinnedMesh | null = null, dentes: THREE.Group | null = null;
  // pescoço: a base fica no peito e só o alto vai com a cabeça
  const nuca = (() => { const m = le(`${f.nome}-cabeca`), g = m.geo.clone(), p = g.attributes.position, id = new Uint8Array(p.count * 4), w = new Float32Array(p.count * 4), a = new THREE.Bone(), b = new THREE.Bone(); a.add(b); for (let i = 0; i < p.count; i++) { const k = suave(1.5, -13, p.getY(i)); id.set([0, 1, 0, 0], i * 4); w.set([1 - k, k, 0, 0], i * 4); } g.setAttribute("skinIndex", new THREE.BufferAttribute(id, 4)); g.setAttribute("skinWeight", new THREE.BufferAttribute(w, 4)); if (f.ri) sorriso(g); b.position.set(0, -8, -3); const s = new THREE.SkinnedMesh(g, mats.corpo); s.add(a); s.updateMatrixWorld(true); s.bind(new THREE.Skeleton([a, b])); s.castShadow = s.receiveShadow = true; s.frustumCulled = false; rosto.add(s); if (f.ri) cara = s; return b; })();
  let mecha: THREE.Bone | null = null; if (f.cabelo !== false) { const h = osso2(le(typeof f.cabelo === "string" ? f.cabelo : `${f.nome}-cabelo`), mats.corpo), s = h.monta([0, 6, -3]); s.skeleton.boneInverses[1].makeTranslation(0, -6, 3); rosto.add(s); mecha = h.b; }
  const olhos = [-1, 1].map((l) => { const g = new THREE.Group(), to = f.olhos.torto, i = l < 0 ? 0 : 1; g.position.set(l * f.olhos.x, f.olhos.y + l * (to?.y ?? 0), f.olhos.z); g.scale.setScalar(to?.r[i] ?? f.olhos.r); g.rotation.z = l * -f.olhos.cai; rosto.add(g); return { g, globo: poe(`${f.nome}-olho`, g), palpebra: poe(`${f.nome}-palpebra`, g), cai: to?.palpebra[i] ?? 0 }; });
  const mm = le(`${f.nome}-mao`), maos: Record<"d" | "e", Mao> = { d: criaMao(mm, "d", mats.mao ?? mats.corpo, f.escalaMao), e: criaMao(mm, "e", mats.mao ?? mats.corpo, f.escalaMao) }; no.add(maos.d.no, maos.e.no);
  const mangas = { d: criaManga(f, 1, mats.pano), e: criaManga(f, -1, mats.pano) }; no.add(mangas.d.malha, mangas.e.malha);
  const medida: Record<"d" | "e", Medida> = { d: {} as Medida, e: {} as Medida }, juntas = {} as Record<string, THREE.Vector3>, sobe = { d: [0, 0], e: [0, 0] };
  const braco = (l: "d" | "e", b: Braco) => { // a direita DELE fica à esquerda da tela (x < 0)
    const s = l === "d" ? -1 : 1, S = noPeito(vv([s * f.ombro[0], f.ombro[1] + sobe[l][0], f.ombro[2] + sobe[l][1]])), W = vv(b.punho), d = W.clone().sub(S), alc = f.braco + f.antebraco - 0.4, falta = Math.max(0, d.length() - alc);
    if (falta) W.addScaledVector(d.clone().normalize(), -falta); const D = W.clone().sub(S), L = D.length(), u = D.clone().normalize(), x = (f.braco ** 2 - f.antebraco ** 2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, f.braco ** 2 - x * x)), p = vv(b.cotovelo); p.addScaledVector(u, -p.dot(u)).normalize(); const E = S.clone().addScaledVector(u, x).addScaledVector(p, h);
    const base = (Y: THREE.Vector3, Z: THREE.Vector3) => { const y = Y.clone().normalize(), z = Z.clone().addScaledVector(y, -Z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(y, z), y, z)); };
    const F = W.clone().sub(E), qH = base(vv(b.dedos), vv(b.palma)), qF = base(F, new THREE.Vector3(0, 0, 1).applyQuaternion(qH)), loc = qF.clone().invert().multiply(qH), m = maos[l]; if (l === "e") loc.set(loc.x, -loc.y, -loc.z, loc.w);
    if (!b.livre) { const y = new THREE.Vector3(0, 1, 0).applyQuaternion(loc), a = Math.atan2(y.x, y.y), sobra = a - clamp(a, -0.45, 0.45); if (sobra) loc.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), sobra)); } // punho de gente dobra uns 26 graus para o lado, não mais
    m.no.position.copy(W); m.no.quaternion.copy(qF); m.punho.quaternion.copy(loc); m.poe(b.pose); mangas[l].poe(S, E, W);
    const dd = new THREE.Vector3(0, 1, 0).applyQuaternion(loc), n = p.clone(), zf = new THREE.Vector3(0, 0, 1).applyQuaternion(qF), eixo = F.clone().normalize(), ref = n.addScaledVector(eixo, -n.dot(eixo)).normalize(), g = 57.3;
    medida[l] = { cotovelo: 180 - g * Math.acos(clamp(E.clone().sub(S).normalize().dot(eixo), -1, 1)), flexao: g * Math.atan2(dd.z, dd.y), desvio: g * Math.atan2(dd.x, dd.y), giro: g * Math.atan2(new THREE.Vector3().crossVectors(ref, zf).dot(eixo) * -s, ref.dot(zf)), falta };
    juntas[`om${l}`] = S; juntas[`co${l}`] = E; juntas[`pu${l}`] = W;
  };
  /** ombros: [quantos cm sobe, quantos vai para a frente] do direito e do esquerdo (vale para o próximo braço posto); joelhos: cm para o lado;
   *  curva e giro do tronco; cabeça [x: baixa o queixo, y: vira, z: tomba]; olhar [lado, altura]; pisca 0 aberto a 1 fechado */
  const poeCorpo = (o: { tronco?: V3; cabeca?: V3; olhar?: [number, number]; pisca?: number; aberto?: number; ombros?: [number, number][]; lombar?: V3; joelhos?: [number, number]; riso?: number }) => {
    if (cara?.morphTargetInfluences) { // boca aberta: o escuro e a fileira de dentes de cima aparecem conforme o riso
      const k = o.riso ?? 0, ab = clamp((k - 0.35) / 0.6); cara.morphTargetInfluences[0] = k;
      if (!dentes) { dentes = new THREE.Group(); for (const [c, e, y, z] of [[[58, 26, 24], [2.9, 1.0, 3.3], 5.45, 8.35], [[246, 238, 220], [2.6, 0.5, 3.32], 5.98, 8.42]] as [number[], V3, number, number][]) { const g = new THREE.SphereGeometry(1, 40, 24), n = g.attributes.position.count, t = new Uint8Array(n * 4); for (let i = 0; i < n; i++) t.set([...c, 0], i * 4); g.setAttribute("tinta", new THREE.BufferAttribute(t, 4, true)); const m = new THREE.Mesh(g, mats.corpo); m.scale.set(...e); m.position.set(0, y, z); dentes.add(m); } rosto.add(dentes); }
      dentes.visible = ab > 0.02; dentes.scale.set(0.8 + 0.2 * ab, Math.max(0.02, ab), 0.96 + 0.04 * ab); dentes.position.y = 5.9 * (1 - Math.max(0.02, ab));
    }
    [sobe.d, sobe.e] = o.ombros ?? [[0, 0], [0, 0]];
    const [a, b, c] = o.tronco ?? [0, 0, 0], lb = o.lombar ?? [a * 0.6, b * 0.45, c * 0.6], jo = o.joelhos ?? [0, 0]; lombar.rotation.set(...lb); peito.quaternion.copy(lombar.quaternion).invert().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(a, b, c)));
    ossos.forEach((x) => { x.lo.quaternion.copy(lombar.quaternion); x.pe.quaternion.copy(peito.quaternion); x.clav[0].position.set(0, ...(sobe.d as [number, number])); x.clav[1].position.set(0, ...(sobe.e as [number, number])); x.joe.forEach((j, i) => j.position.set(jo[i], 0, 0)); }); const h = o.cabeca ?? [0, 0, 0]; cabeca.rotation.set(h[0], h[1], h[2], "YXZ"); nuca.quaternion.copy(cabeca.quaternion).invert(); if (mecha) mecha.rotation.set(-(h[0] + a) * 0.55, -h[1] * 0.25, -(h[2] + c) * 0.7);
    const ab = o.aberto ?? 0.34; olhos.forEach((x) => { x.globo.rotation.set(-(o.olhar?.[1] ?? 0), o.olhar?.[0] ?? 0, 0); x.palpebra.rotation.x = lerp(-ab + x.cai, 0.62, o.pisca ?? 0) + (o.olhar?.[1] ?? 0) * -0.5; });
  };
  poeCorpo({});
  return { no, lombar, peito, noPeito, cabeca, rosto, maos, mangas, braco, poeCorpo, medida, juntas, olhos };
};
export type Pessoa = ReturnType<typeof criaPessoa>;
/** Braço dito no mundo da cena, e não no corpo: serve para mão que encosta em outra pessoa ou em objeto. */
export const noMundo = (p: Pessoa, x: Braco): Braco => { p.no.updateMatrixWorld(true); const i = p.no.matrixWorld.clone().invert(), q = p.no.quaternion.clone().invert(), d = (a: V3): V3 => new THREE.Vector3(...a).applyQuaternion(q).toArray() as V3; return { punho: new THREE.Vector3(...x.punho).applyMatrix4(i).toArray() as V3, dedos: d(x.dedos), palma: d(x.palma), cotovelo: d(x.cotovelo), pose: x.pose, livre: true }; };
/** Prende um objeto à palma. A posição é dita na mão direita em repouso (cm: dedos +y, palma +z, polegar +x); na esquerda sai espelhada, junto com a mão. */
export const segura = (m: Mao, o: THREE.Object3D, em: V3, giro: V3 = [0, 0, 0], escala = 1) => { o.position.set(...em); o.rotation.set(...giro); o.scale.setScalar(escala); m.punho.add(o); return o; };
/** Onde fica o punho para que um ponto preso à mão (na mesma medida de "segura") caia exatamente em "ponta", com a mão nesta direção. */
export const punhoPara = (ponta: V3, dedos: V3, palma: V3, preso: V3, lado: "d" | "e", escala: number): V3 => {
  const y = vv(dedos).normalize(), z = vv(palma); z.addScaledVector(y, -z.dot(y)).normalize(); const x = new THREE.Vector3().crossVectors(y, z), s = lado === "d" ? 1 : -1;
  return [0, 1, 2].map((i) => ponta[i] - escala * (s * preso[0] * x.getComponent(i) + preso[1] * y.getComponent(i) + preso[2] * z.getComponent(i))) as V3;
};
