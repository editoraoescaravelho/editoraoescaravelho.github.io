import * as THREE from "three";

// Material da série "Identidade protegida": luz de verdade (com sombra), achatada em poucas cores e com pontilhado na divisa, como no anúncio de Krakatit.
// As luzes falam por canal: vermelho = luz que revela, verde = contraluz dourada, azul = penumbra (só para o escuro ter desenho).
export const COR = { noite: "#071B18", noite2: "#0D2A25", penumbra: "#1D463D", ouro: "#E7AA3D", ouroE: "#B97822", ouroC: "#F6D184", creme: "#FBF0DA" };
export const CANAL = { revela: new THREE.Color(1, 0, 0), contra: new THREE.Color(0, 1, 0), penumbra: new THREE.Color(0, 0, 1) };

export type Tom = { luz?: string; escuro?: string; penumbra?: string; contra?: string; grao?: number };
export const tinta3d = (o: { cor?: string; vertice?: boolean; tom?: Tom; grao?: number; lados?: THREE.Side; brilho?: number } = {}) => {
  const m = new THREE.MeshLambertMaterial({ color: "#ffffff", side: o.lados ?? THREE.FrontSide }), t = o.tom ?? {};
  const u = {
    uBase: { value: new THREE.Color(o.cor ?? "#ffffff").convertLinearToSRGB() }, uVert: { value: o.vertice ? 1 : 0 }, uGrao: { value: o.grao ?? 1 },
    uLuz: { value: new THREE.Color(t.luz ?? "#FFE9BC").convertLinearToSRGB() }, uEsc: { value: new THREE.Color(t.escuro ?? COR.noite).convertLinearToSRGB() },
    uPen: { value: new THREE.Color(t.penumbra ?? COR.penumbra).convertLinearToSRGB() }, uCon: { value: new THREE.Color(t.contra ?? COR.ouro).convertLinearToSRGB() }, uSoma: { value: 0 },
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 tinta; varying vec4 vTinta; varying vec3 vRep;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTinta = tinta; vRep = position;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec4 vTinta; varying vec3 vRep;
uniform vec3 uBase, uLuz, uEsc, uPen, uCon; uniform float uVert, uGrao, uSoma;
float sorte(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
// pontos presos à forma: moram no corpo em repouso e andam com ele
float ponto(vec3 q, float dens){ float a = 0.; vec3 g = floor(q); for (int i = 0; i < 8; i++) { vec3 c = g + vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1) - .5 + step(.5, fract(q)) - .5; vec3 o = vec3(sorte(c), sorte(c + 7.3), sorte(c + 19.1)); float r = .16 + .2 * sorte(c + 3.7); a = max(a, step(sorte(c + 41.), dens) * smoothstep(r, r * .7, length(q - c - o))); } return a; }
float banda(float v, float a, float d, vec3 q){ float w = fwidth(v) + 1e-4; float e = smoothstep(a - w, a + w, v); return max(e, ponto(q, .8 * smoothstep(a - d, a, v)) * uGrao); }`)
      .replace("#include <opaque_fragment>", `
vec3 L = reflectedLight.directDiffuse * PI; vec3 base = mix(uBase, vTinta.rgb, uVert); float cinza = dot(base, vec3(.3, .55, .15)); vec3 q = vRep * 2.1;
vec3 cor = mix(uEsc, uPen, .22 + .3 * cinza); cor = mix(uEsc + base * .05, mix(cor, base, .16), banda(L.b, .34, .3, q));
cor = mix(cor, mix(uEsc, base, .42), .8 * banda(L.b, .74, .2, q + 5.));
vec3 meio = base * mix(vec3(.60, .46, .42), uLuz, .12) , claro = base * mix(vec3(1.), uLuz, .35), alto = mix(base, uLuz, .55);
cor = mix(cor, meio, banda(L.r, .10, .10, q + 11.)); cor = mix(cor, claro, banda(L.r, .40, .20, q + 17.)); cor = mix(cor, alto, .75 * banda(L.r, .93, .10, q + 23.));
cor = mix(cor, mix(uCon, base, .18), banda(L.g, .30, .10, q + 31.)); cor = mix(cor, mix(uCon, vec3(1., .95, .82), .5), banda(L.g, .74, .14, q + 37.));
cor = mix(cor, vTinta.rgb, uVert * vTinta.a * step(.12, max(L.r, L.g)));
gl_FragColor = vec4(cor + uSoma, 1.);`).replace("#include <colorspace_fragment>", "").replace("#include <tonemapping_fragment>", "");
  };
  m.userData.u = u;
  return m;
};

export type Malha = { geo: THREE.BufferGeometry; ossos: string[]; extra: Record<string, unknown> };
/** Lê o .bin gravado por scripts/depoimento/esculpe.py. */
export const leMalha = (b: ArrayBuffer): Malha => {
  const n = new DataView(b).getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n;
  const g = new THREE.BufferGeometry(), V = cab.v as number;
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(b, p, V * 3), 3)); p += V * 12;
  g.setAttribute("normal", new THREE.BufferAttribute(new Int8Array(b, p, V * 4), 4, true)); p += V * 4;
  g.setAttribute("tinta", new THREE.BufferAttribute(new Uint8Array(b, p, V * 4), 4, true)); p += V * 4;
  g.setAttribute("skinIndex", new THREE.BufferAttribute(new Uint8Array(b, p, V * 4), 4)); p += V * 4;
  g.setAttribute("skinWeight", new THREE.BufferAttribute(new Uint8Array(b, p, V * 4), 4, true)); p += V * 4;
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, p, cab.i), 1));
  return { geo: g, ossos: cab.ossos, extra: cab };
};
/** Geometria comum (caixa, plano) pronta para a tinta: sem cor por vértice. */
export const semTinta = <T extends THREE.BufferGeometry>(g: T): T => { const n = g.attributes.position.count; g.setAttribute("tinta", new THREE.BufferAttribute(new Uint8Array(n * 4), 4, true)); return g; };
