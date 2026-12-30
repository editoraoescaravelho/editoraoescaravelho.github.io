import * as THREE from "three";
import { MACIO, SAI, VAIVEM, clamp, lerp } from "../anuncios/krakatit/base";
import { type Braco, type Ficha, type Pessoa, type V3, criaPessoa, mistoV } from "./gente3d";
import { mistoPose } from "./mao3d";
import { CANAL, COR, type Malha, semTinta, tinta3d } from "./tinta3d";

// O estúdio da série: a cadeira contra a luz, os três enquadramentos, o microfone e a luz que sobe. É o mesmo em todos os episódios.
export type Ret = [number, number, number, number]; // x0, y0, x1, y1 na tela (1080 x 1920)
export type Quadro = { de: V3; para: V3; fov: number; painel: Ret; fixo?: number }; // fixo: altura da tela que não anda na aproximação (0 no centro, 1 no alto), para a cabeça não subir na legenda
export const QUADROS: Record<"aberto" | "medio" | "maos", Quadro> = {
  aberto: { de: [0, 120.5, 600], para: [0, 106.8, 0], fov: 26.5, painel: [140, 545, 940, 1440], fixo: 0.461 },
  medio: { de: [-34, 146, 380], para: [0, 142, 0], fov: 25, painel: [70, 560, 1010, 1980], fixo: 0.3 },
  maos: { de: [40, 118, 300], para: [-1, 87, 40], fov: 24.5, painel: [-60, 640, 1140, 1980] },
};
export const mistoQuadro = (a: Quadro, b: Quadro, k: number): Quadro => ({ de: mistoV(a.de, b.de, k), para: mistoV(a.para, b.para, k), fov: lerp(a.fov, b.fov, k), painel: a.painel.map((v, i) => lerp(v, b.painel[i], k)) as Ret });

/** Nenhum plano parado: desde que o enquadramento começa a chegar (u = 0), a câmera se aproxima e anda um pouco de lado, em volta de quem fala. */
export const empurra = (q: Quadro, u: number, lado: number): Quadro => {
  const s = clamp(u / 10) * 10, e = 1 - 0.0125 * s, x = (q.de[0] ? -Math.sign(q.de[0]) : lado) * 2.6 * s, dy = (q.fixo ?? 0) * Math.tan((q.fov * Math.PI) / 360) * Math.hypot(q.de[0] - q.para[0], q.de[1] - q.para[1], q.de[2] - q.para[2]) * (1 - e);
  return { ...q, de: [q.para[0] + (q.de[0] - q.para[0]) * e + x, q.para[1] + (q.de[1] - q.para[1]) * e + dy, q.para[2] + (q.de[2] - q.para[2]) * e], para: [q.para[0], q.para[1] + dy, q.para[2]] };
};
/** O enquadramento em cada instante. Cada um tem a própria aproximação e ela continua durante a troca: sem tranco. */
export const enquadra = (m: Marca<Quadro>[]) => (t: number): Quadro => {
  const em = (i: number) => empurra(m[i].v, t - m[i].em + (i ? m[i].dura ?? 0.6 : 0), i % 4 === 2 ? -1 : 1); let v = em(0);
  for (let i = 1; i < m.length; i++) { const d = m[i].dura ?? 0.6, k = clamp((t - m[i].em + d) / d); if (k <= 0) break; v = k >= 1 ? em(i) : mistoQuadro(v, em(i), VAIVEM(k)); } return v;
};

export type Marca<T> = { em: number; dura?: number; v: T };
/** Valor por marcas: cada marca diz quando a chegada termina ("em") e quanto ela leva ("dura"). */
export const trilha = <T,>(m: Marca<T>[], mix: (a: T, b: T, k: number, i: number) => T, e: (k: number) => number = VAIVEM) => (t: number): T => {
  let v = m[0].v; for (let i = 1; i < m.length; i++) { const d = m[i].dura ?? 0.6, k = clamp((t - m[i].em + d) / d); if (k <= 0) break; v = k >= 1 ? m[i].v : mix(v, m[i].v, e(k), i); } return v;
};
export const numero = (m: [number, number, number?][], e = MACIO) => trilha(m.map(([em, v, dura]) => ({ em, v, dura })), lerp, e);
export const vetor = (m: [number, V3, number?][], e = MACIO) => trilha(m.map(([em, v, dura]) => ({ em, v, dura })), mistoV, e);
/** Braço por marcas: a mão anda em arco e os dedos chegam um depois do outro, do mínimo ao indicador. */
export const trilhaBraco = (m: (Marca<Braco> & { arco?: V3 })[]) => (t: number): Braco => {
  let v = m[0].v; for (let i = 1; i < m.length; i++) {
    const d = m[i].dura ?? 0.8, q = (t - m[i].em + d) / d; if (q <= 0) break; if (q >= 1.35) { v = m[i].v; continue; }
    const k = VAIVEM(clamp(q)), o = Math.sin(Math.PI * k), a = m[i].arco ?? [0, 0, 0], p = mistoV(v.punho, m[i].v.punho, k); v = { punho: [p[0] + a[0] * o, p[1] + a[1] * o, p[2] + a[2] * o], dedos: mistoV(v.dedos, m[i].v.dedos, VAIVEM(clamp(q - 0.05))), palma: mistoV(v.palma, m[i].v.palma, k), cotovelo: mistoV(v.cotovelo, m[i].v.cotovelo, k), pose: mistoPose(v.pose, m[i].v.pose, (j) => SAI(clamp((q - 0.12 - 0.05 * (4 - j)) / 1.0))) };
  } return v;
};

export const criaPalco = (W = 1080, H = 1920) => {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" }); r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; return r;
};
/** Parede de luz: um retângulo dito na tela e levado ao fundo da cena, com pontilhado na borda. A mesma luz vira fresta, fogo e vão de porta. */
export const criaPainel = (frente = false) => {
  const g = new THREE.PlaneGeometry(1, 1), m = new THREE.ShaderMaterial({
    uniforms: { uR: { value: new THREE.Vector4() }, uA: { value: new THREE.Color(COR.ouroC).convertLinearToSRGB() }, uB: { value: new THREE.Color(COR.ouro).convertLinearToSRGB() }, uN: { value: new THREE.Color(COR.noite2).convertLinearToSRGB() }, uVeu: { value: 1 }, uForca: { value: 1 } }, depthWrite: false, depthTest: false, transparent: frente,
    vertexShader: "varying vec2 vP; void main(){ vP = uv; gl_Position = vec4(position.xy * 2., .9999, 1.); }",
    fragmentShader: `varying vec2 vP; uniform vec4 uR; uniform vec3 uA, uB, uN; uniform float uVeu, uForca;
float s2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float gr(vec2 p, float d){ if (d < .004) return 0.; vec2 g = floor(p); float a = 0.; for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) { vec2 c = g + vec2(i, j); vec2 o = vec2(s2(c), s2(c + 9.7)); float r = .15 + .2 * s2(c + 4.1); a = max(a, step(s2(c + 21.), d) * smoothstep(r, r * .7, length(p - c - o))); } return a; }
void main(){ vec2 p = vec2(vP.x * 1080., (1. - vP.y) * 1920.); vec2 c = (uR.xy + uR.zw) * .5, h = (uR.zw - uR.xy) * .5; vec2 q = abs(p - c) - h; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.);
 float w = fwidth(d) + .4, dentro = smoothstep(w, -w, d); float rai = length((p - vec2(c.x, mix(uR.y, uR.w, .38))) / max(h, vec2(1.)));
 float ouro = max(smoothstep(.98, 1.0, rai), gr(p / 7., .9 * smoothstep(.55, 1.02, rai))); vec3 cor = mix(uA, uB, ouro);
 float halo = gr(p / 7. + 40., .55 * smoothstep(74., 0., d) * min(1., min(h.x, h.y) / 60.)) * .8; vec3 fora = mix(uN, uB, halo * .8 * uForca); gl_FragColor = vec4(mix(fora, mix(uN, cor, uForca), dentro), mix(1., uVeu, dentro)); }`,
  }); (m as unknown as { extensions: object }).extensions = { derivatives: true };
  const no = new THREE.Mesh(g, m); no.frustumCulled = false; no.renderOrder = frente ? 1000 : -10; return { no, poe: (q: Ret, forca = 1) => { m.uniforms.uR.value.set(...q); m.uniforms.uForca.value = forca; }, u: m.uniforms };
};
export const luzes = (cena: THREE.Object3D, o: { revela: V3; contra: V3; alvo?: V3; lado?: number; mapa?: number }) => {
  const d = (c: THREE.Color, f: number, p: V3, sombra: boolean) => { const l = new THREE.DirectionalLight(c, f), a = o.alvo ?? [0, 80, 0], s = o.lado ?? 120; l.position.set(a[0] + p[0], a[1] + p[1], a[2] + p[2]); l.target.position.set(...a); cena.add(l, l.target); if (sombra) { l.castShadow = true; l.shadow.mapSize.setScalar(o.mapa ?? 2048); Object.assign(l.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 5, far: 900 }); l.shadow.bias = -0.0015; l.shadow.normalBias = 0.5; l.shadow.radius = 1.6; } return l; };
  return { revela: d(CANAL.revela, 0, o.revela, true), contra: d(CANAL.contra, 1, o.contra, true), penumbra: d(CANAL.penumbra, 0.8, [60, 70, 160], false) };
};

/** Microfone de lapela: cápsula, presilha e fio que some dentro da roupa. Origem na presilha. */
const criaMicrofone = (mat: (c: string) => THREE.Material) => {
  const g = new THREE.Group(), p = (geo: THREE.BufferGeometry, cor: string, x: number, y: number, z: number, rx = 0) => { const m = new THREE.Mesh(semTinta(geo), mat(cor)); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; g.add(m); };
  p(new THREE.CapsuleGeometry(0.62, 1.5, 6, 20), "#20302C", 0, 1.3, 1.2); p(new THREE.CapsuleGeometry(0.72, 0.5, 6, 20), "#6F7F78", 0, 2.2, 1.2); p(new THREE.TorusGeometry(0.7, 0.1, 8, 24), COR.ouro, 0, 1.35, 1.2, 1.57); p(new THREE.CapsuleGeometry(0.34, 2.4, 4, 10), "#8E9A92", 0, 0.1, 0.45, 0.12); p(new THREE.CapsuleGeometry(0.3, 1.8, 4, 10), "#8E9A92", 0, 0.2, -0.25);
  p(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.3, 1.2], [0.2, -1.6, 1.4], [1.0, -4.5, 1.0], [3.0, -7.5, 0.2], [5.4, -9.4, -1.6]].map((v) => new THREE.Vector3(...(v as V3)))), 40, 0.14, 8), "#20302C", 0, 0, 0); return g;
};

export type Estudio = { cena: THREE.Scene; camera: THREE.PerspectiveCamera; pessoa: Pessoa; painel: ReturnType<typeof criaPainel>; luz: ReturnType<typeof luzes>; mic: THREE.Group; anel: THREE.Object3D | null; mats: ReturnType<typeof tinta3d>[]; poeCamera: (q: Quadro, d?: V3) => void; sobe: (h: number, forca: number) => void };
export const criaEstudio = (f: Ficha, le: (n: string) => Malha, escala = 1): Estudio => {
  const cena = new THREE.Scene(), camera = new THREE.PerspectiveCamera(27, 1080 / 1920, 5, 3000), corpo = tinta3d({ vertice: true }), pano = tinta3d({ vertice: true, lados: THREE.DoubleSide, repouso: true }), chao = tinta3d({ cor: "#D9B26C", tom: { escuro: COR.noite, penumbra: COR.noite2, contra: COR.ouroE } }), mats = [corpo, pano, chao];
  cena.background = new THREE.Color(COR.noite2).convertLinearToSRGB(); const painel = criaPainel(); cena.add(painel.no);
  const mao = f.maoVisivel ? tinta3d({ vertice: true }) : undefined; if (mao) mats.push(mao);
  const pessoa = criaPessoa(f, le, { corpo, pano, mao }); pessoa.no.scale.setScalar(escala); cena.add(pessoa.no);
  // a cadeira é a mesma; para gente comum o encosto sobe um pouco, senão quem senta parece gigante
  const gc = le("cadeira").geo.clone(); if (f.cadeira) { const [la, al] = f.cadeira, p = gc.attributes.position; for (let i = 0; i < p.count; i++) { p.setX(i, p.getX(i) * la); if (p.getY(i) > 48) p.setY(i, 48 + (p.getY(i) - 48) * al); } }
  const c = new THREE.Mesh(gc, corpo); c.castShadow = c.receiveShadow = true; cena.add(c);
  // poça de luz no chão, com a sombra comprida da cadeira vindo para quem assiste
  const s = new THREE.Shape([new THREE.Vector2(-86, 130), new THREE.Vector2(86, 130), new THREE.Vector2(150, -210), new THREE.Vector2(-150, -210)]), g = new THREE.ShapeGeometry(s, 1); g.rotateX(-Math.PI / 2); const poca = new THREE.Mesh(semTinta(g), chao); poca.receiveShadow = true; cena.add(poca);
  const luz = luzes(cena, { revela: [-170, 120, 190], contra: [34, 118, -190], lado: 150 }), guarda = new Map<string, THREE.Material>(), mic = criaMicrofone((x) => { let m = guarda.get(x); if (!m) { const n = tinta3d({ cor: x, grao: 0 }); mats.push(n); m = n; guarda.set(x, m); } return m; }); mic.scale.setScalar(1.25); cena.add(mic);
  // aliança no anelar da mão esquerda, presa ao osso do dedo
  let anel: THREE.Mesh | null = null; if (f.alianca) { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color("#E7AA3D").convertLinearToSRGB() }), g = new THREE.TorusGeometry(f.alianca, 0.2, 12, 40); g.scale(1, 1, 2.0); anel = new THREE.Mesh(semTinta(g), m); anel.castShadow = true; const o = pessoa.maos.e.malha.skeleton.bones[11]; anel.position.set(-0.13, 1.8, 0.62); anel.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-0.32, 4.58, 1.4).normalize()); o.add(anel); }
  const poeCamera = (q: Quadro, d: V3 = [0, 0, 0]) => { camera.position.set(q.de[0] + d[0], q.de[1] + d[1], q.de[2] + d[2]); camera.lookAt(...q.para); luz.revela.shadow.needsUpdate = true; if (camera.fov !== q.fov) { camera.fov = q.fov; camera.updateProjectionMatrix(); } painel.poe(q.painel); };
  return { cena, camera, pessoa, painel, luz, mic, anel, mats, poeCamera, sobe: (h, forca) => { luz.revela.intensity = forca; luz.revela.visible = forca > 0; mats.forEach((m) => { m.userData.u.uSobe.value = h; }); } };
};
