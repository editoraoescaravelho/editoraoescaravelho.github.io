import * as THREE from "three";
import { COR } from "./tinta3d";

/** Fogo em cores chapadas: ruído que sobe, cortado em faixas (brasa, laranja, ouro, creme). Origem no pé da chama; altura 1 = topo do quadro. */
export const criaFogo = (larg: number, alt: number) => {
  const g = new THREE.PlaneGeometry(larg, alt); g.translate(0, alt / 2, 0); const c = (x: string) => ({ value: new THREE.Color(x).convertLinearToSRGB() });
  const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { uT: { value: 0 }, uP: { value: larg / alt }, uV: { value: 1 }, a: c("#9C3A1E"), b: c("#E0702E"), d: c(COR.ouro), e: c(COR.creme) }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 v; uniform float uT, uP, uV; uniform vec3 a, b, d, e;
float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
void main(){ float x = (v.x - .5) * uP, y = v.y; float s = .16 * (n(vec2(x * 1.1 + 3., y * 2.4 - uT * 1.5)) - .5) * y * 4.; x += s;
 float r = n(vec2(x * 5.2, y * 2.6 - uT * 2.1)) * .62 + n(vec2(x * 11. + 7., y * 5.4 - uT * 3.3)) * .3; float lin = 0.;
 for (int i = 0; i < 5; i++) { float k = float(i), cx = (k - 2.) * .19 * uP, al = .8 * (.5 + .42 * h(vec2(k, 3.))) * (.86 + .22 * n(vec2(k * 7., uT * 1.1))); float w = .15 * uP * (1. - .25 * abs(k - 2.) * .5); float u = clamp(y / al, 0., 1.); lin = max(lin, (1. - u) * (1.25 - pow(abs(x - cx) / (w * (1. - .9 * u)), 2.))); }
 lin *= smoothstep(-.02, .16, y + .12 - pow(abs(x) / (.5 * uP), 3.) * .2); float f = lin + (r - .5) * min(1., lin * 3.) * 0. + (r - .5) * .34 * smoothstep(0., .25, y) * smoothstep(-.05, .3, lin); f *= uV * (1. - smoothstep(.8, .99, y)) * smoothstep(.5, .41, abs(v.x - .5)); float w = fwidth(f) + .002; vec3 c = mix(a, b, smoothstep(.20 - w, .20 + w, f)); c = mix(c, d, smoothstep(.42 - w, .42 + w, f)); c = mix(c, e, smoothstep(.74 - w, .74 + w, f)); float o = smoothstep(.10 - w, .10 + w, f); if (o < .01) discard; gl_FragColor = vec4(c, o); }` });
  const no = new THREE.Mesh(g, m); return { no, poe: (t: number, v = 1) => { m.uniforms.uT.value = t; m.uniforms.uV.value = v; } };
};
