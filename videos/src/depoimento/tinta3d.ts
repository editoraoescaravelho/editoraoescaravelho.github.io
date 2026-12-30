import * as THREE from "three";

// Material da série "Identidade protegida": luz de verdade (com sombra), achatada em poucas cores e com pontilhado na divisa, como no anúncio de Krakatit.
// As luzes falam por canal: vermelho = luz que revela, verde = contraluz dourada, azul = penumbra (só para o escuro ter desenho).
export const COR = { noite: "#071B18", noite2: "#0D2A25", penumbra: "#1D463D", ouro: "#E7AA3D", ouroE: "#B97822", ouroC: "#F6D184", creme: "#FBF0DA" };
export const CANAL = { revela: new THREE.Color(1, 0, 0), contra: new THREE.Color(0, 1, 0), penumbra: new THREE.Color(0, 0, 1) };

export type Tom = { luz?: string; escuro?: string; penumbra?: string; contra?: string; grao?: number };
export const tinta3d = (o: { cor?: string; vertice?: boolean; tom?: Tom; grao?: number; lados?: THREE.Side; repouso?: boolean; chapado?: boolean } = {}) => {
  const m = new THREE.MeshLambertMaterial({ color: "#ffffff", side: o.lados ?? THREE.FrontSide }), t = o.tom ?? {};
  const u = {
    uBase: { value: new THREE.Color(o.cor ?? "#ffffff").convertLinearToSRGB() }, uVert: { value: o.vertice ? 1 : 0 }, uGrao: { value: o.grao ?? 1 },
    uLuz: { value: new THREE.Color(t.luz ?? "#FFE9BC").convertLinearToSRGB() }, uEsc: { value: new THREE.Color(t.escuro ?? COR.noite).convertLinearToSRGB() },
    uPen: { value: new THREE.Color(t.penumbra ?? COR.penumbra).convertLinearToSRGB() }, uCon: { value: new THREE.Color(t.contra ?? COR.ouro).convertLinearToSRGB() }, uSoma: { value: 0 }, uSepia: { value: 0 }, uSobe: { value: 1e4 }, uIncl: { value: 0.35 }, uPenY: { value: 95 }, uPenK: { value: 0 }, uFogo: { value: new THREE.Vector4(0, 0, 0, 1e6) },
  };
  if (o.repouso) (m as unknown as { defines: object }).defines = { COM_REPOUSO: 1 };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec4 tinta; varying vec4 vTinta; varying vec3 vRep; varying vec3 vMundo;\n#ifdef COM_REPOUSO\nattribute vec3 repouso;\n#endif").replace("#include <begin_vertex>", "#include <begin_vertex>\nvTinta = tinta; vRep = position;\n#ifdef COM_REPOUSO\nvRep = repouso;\n#endif").replace("#include <project_vertex>", "#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
varying vec4 vTinta; varying vec3 vRep; varying vec3 vMundo; uniform float uSepia, uSobe, uIncl, uPenY, uPenK; uniform vec4 uFogo;
uniform vec3 uBase, uLuz, uEsc, uPen, uCon; uniform float uVert, uGrao, uSoma;
float sorte(vec3 p){ p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
// pontos presos à forma: moram no corpo em repouso e andam com ele. Uma volta só serve a todas as divisas (cada uma com a sua densidade).
float hr[8]; float hs[8];
bool prontas = false;
void sementes(){ if (prontas) return; prontas = true; vec3 q = vRep * 2.1; vec3 g = floor(q - .5); for (int i = 0; i < 8; i++) { vec3 c = g + vec3(i & 1, (i >> 1) & 1, (i >> 2) & 1); float a = sorte(c), b = fract(a * 57.31), d = fract(a * 311.7), r = .16 + .2 * fract(a * 91.7); hr[i] = smoothstep(r, r * .7, length(q - c - vec3(b, d, fract(a * 173.3)))); hs[i] = fract(a * 733.1); } }
float banda(float v, float a, float d, float n){ float w = fwidth(v) + 1e-4, e = smoothstep(a - w, a + w, v), k = .8 * smoothstep(a - d, a, v), m = 0.; if (e < 1. && k > .004) { sementes(); for (int i = 0; i < 8; i++) m = max(m, hr[i] * step(fract(hs[i] + n), k)); } return max(e, m * uGrao); }`)
      .replace("#include <opaque_fragment>", `
vec3 L = reflectedLight.directDiffuse * PI; L.r *= smoothstep(uSobe + 5., uSobe - 5., vMundo.y + uIncl * vMundo.x); vec3 base = mix(uBase, vTinta.rgb, uVert); float cinza = dot(base, vec3(.3, .55, .15)); base = mix(base, mix(vec3(.20, .10, .04), vec3(1., .86, .60), smoothstep(.03, .95, cinza)), uSepia); L.r *= clamp(1.3 - distance(vMundo, uFogo.xyz) / uFogo.w, 0., 1.); L.b *= mix(1., smoothstep(uPenY + 34., uPenY - 34., vMundo.y), uPenK);
vec3 cor = mix(uEsc, uPen, .22 + .3 * cinza); float alto_ = 1. - uPenK * smoothstep(uPenY - 20., uPenY + 25., vMundo.y);
cor = mix(uEsc + base * .05 * alto_, mix(cor, base, .16), banda(L.b, .34, .3, 0.));
cor = mix(cor, mix(uEsc, base, .42), .8 * banda(L.b, .74, .2, .13));
vec3 meio = base * mix(vec3(.60, .46, .42), uLuz, .12) , claro = base * mix(vec3(1.), uLuz, .35), alto = mix(base, uLuz, .55);
cor = mix(cor, meio, banda(L.r, .10, .10, .27)); cor = mix(cor, claro, banda(L.r, .40, .20, .41)); cor = mix(cor, alto, .75 * banda(L.r, .93, .10, .55));
cor = mix(cor, mix(uCon, base, .18), banda(L.g, .30, .10, .69)); cor = mix(cor, mix(uCon, vec3(1., .95, .82), .5), banda(L.g, .74, .14, .83));
cor = mix(cor, mix(vTinta.rgb, base, uSepia), uVert * vTinta.a * step(.12, max(L.r, L.g)));
gl_FragColor = vec4(cor + uSoma, 1.);`).replace("#include <colorspace_fragment>", "")
      .replace("#include <lights_fragment_begin>", THREE.ShaderChunk.lights_fragment_begin.replaceAll("( directLight.visible && receiveShadow )", "( directLight.visible && receiveShadow && dot(geometryNormal, directLight.direction) > 0. && dot(directLight.color, vec3(1.)) > .01 )")).replace("#include <tonemapping_fragment>", "");
  };
  m.userData.u = u;
  return m as THREE.MeshLambertMaterial & { userData: { u: typeof u } };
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
