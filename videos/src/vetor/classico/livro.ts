import { type Ctx, type P, clamp } from "../../anuncios/krakatit/base";
import { K, type Tramas, deP, mistura } from "./kit";

// O livro do filme é 3D de verdade: duas metades (capa, miolo e meia lombada) presas numa dobradiça, projetadas em perspectiva
// e pintadas em cor chapada conforme a luz. x: lombada em -LA/2; y para baixo; z na direção de quem vê.
export const LA = 640, AL = 880, ES = 200;
const CAPA = 17, FOLGA = 20, D = 3000;
export type Q = [number, number, number, number];
type V3 = [number, number, number];

const mul = (a: Q, b: Q): Q => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const eixo = (x: number, y: number, z: number, a: number): Q => [Math.cos(a / 2), x * Math.sin(a / 2), y * Math.sin(a / 2), z * Math.sin(a / 2)];
/** Primeiro vira em torno de y, depois tomba em x, depois gira na tela. */
export const vira3 = (rx: number, ry: number, rz = 0): Q => mul(eixo(0, 0, 1, rz), mul(eixo(1, 0, 0, rx), eixo(0, 1, 0, ry)));
export const compoe = mul;
export const giraQ = eixo;
/** Entre duas poses. `longe`: vai pelo caminho comprido. */
export const entreQ = (a: Q, b: Q, k: number): Q => {
  let d = a.reduce((s, v, i) => s + v * b[i], 0);
  const e = (d < 0 ? b.map((v) => -v) : b) as Q;
  d = Math.min(1, Math.abs(d));
  const t = Math.acos(d);
  if (t < 1e-3) return e;
  const p = Math.sin((1 - k) * t) / Math.sin(t), q = Math.sin(k * t) / Math.sin(t);
  return a.map((v, i) => v * p + e[i] * q) as Q;
};
const roda = (q: Q, [x, y, z]: V3): V3 => {
  const [w, a, b, c] = q, tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x);
  return [x + w * tx + b * tz - c * ty, y + w * ty + c * tx - a * tz, z + w * tz + a * ty - b * tx];
};
const conj = (q: Q): Q => [q[0], -q[1], -q[2], -q[3]];

export type Pose = { x: number; y: number; k: number; q: Q; abre?: number; esp?: number };
export type Medalhao = { some?: boolean; chave?: number; relogio?: number; minutos?: number };
type Mat = [string, string, string];
const COURO: Mat = [K.VE, K.VM, K.VC], OURO: Mat = [K.OE, K.OU, K.OC], PAPEL: Mat = [K.CS, K.CE, K.CR];
const LUZ: V3 = (() => { const v: V3 = [-0.42, -0.62, 0.66], l = Math.hypot(...v); return v.map((x) => x / l) as V3; })();
const tom = (m: Mat, l: number) => (l < 0.45 ? mistura(m[0], m[1], l / 0.45) : mistura(m[1], m[2], (l - 0.45) / 0.55));

const cantoD = (sx: number, sy: number): P[] => {
  // cantoneira com recorte côncavo e ponta
  const x = (LA / 2 - 14) * sx, y = (AL / 2 - 14) * sy, r = 118, v: P[] = [[x, y], [x - r * sx, y], [x - r * 0.92 * sx, y - 16 * sy]];
  for (let i = 1; i < 8; i++) { const a = (i / 8) * (Math.PI / 2); v.push([x - (r * 0.92 - Math.sin(a) * r * 0.62) * sx, y - (r * 0.92 - Math.cos(a) * r * 0.62) * sy]); }
  v.push([x - 16 * sx, y - r * 0.92 * sy], [x, y - r * sy]);
  return v;
};
const anel = (r: number, n = 44, cx = 0, cy = 0): P[] => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 2 * Math.PI) * r, cy + Math.sin((i / n) * 2 * Math.PI) * r] as P);
export const RM = 158;

export const criaLivro = (G: Tramas) => {
  /** Ponto do livro (coordenadas da capa da frente, z extra para fora) → tela. */
  const naTela = (p: Pose, v: V3): P => { const [x, y, z] = roda(p.q, v), s = D / (D - z * p.k); return [p.x + x * p.k * s, p.y + y * p.k * s]; };
  const capa = (p: Pose, u: number, v: number, z = 0): P => naTela(p, [u, v, (ES / 2) * (p.esp ?? 1) + z]);

  const pinta = (c: Ctx, p: Pose, med: Medalhao = {}, sobreCapa?: (c: Ctx) => void) => {
    const T = ES * (p.esp ?? 1), ab = (p.abre ?? 0) * Math.PI, X0 = -LA / 2, X1 = LA / 2, Y0 = -AL / 2, Y1 = AL / 2;
    const olho = roda(conj(p.q), [0, 0, D / p.k]);
    const metade = (A: boolean) => {
      const co = A ? Math.cos(ab) : 1, si = A ? Math.sin(ab) : 0;
      const H = ([x, y, z]: V3): V3 => { const r = x - X0; return [X0 + r * co - z * si, y, r * si + z * co]; };
      const N = ([x, y, z]: V3): V3 => [x * co - z * si, y, x * si + z * co];
      const e: V3 = (() => { const r = olho[0] - X0, z = olho[2]; return [X0 + r * co + z * si, olho[1], -r * si + z * co]; })();
      const s = A ? 1 : -1;
      const luz = (n: V3) => { const m = roda(p.q, N(n)); return clamp(0.3 + 0.6 * (m[0] * LUZ[0] + m[1] * LUZ[1] + m[2] * LUZ[2])); };
      const tela = (v: V3) => naTela(p, H(v));
      const face = (v: V3[], m: Mat, n: V3, tr?: CanvasPattern) => {
        const q = v.map(tela), l = luz(n), cor = tom(m, l), pt = deP(q);
        c.fillStyle = cor; c.fill(pt); c.strokeStyle = cor; c.lineWidth = 0.8; c.lineJoin = "round"; c.stroke(pt);
        if (tr) {
          const o = tela([X0, Y0, v[0][2]]), i = q[1], a = v[0], b = v[1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), z = q[q.length - 1], w = v[v.length - 1], M = Math.hypot(w[0] - a[0], w[1] - a[1], w[2] - a[2]);
          void o;
          tr.setTransform(new DOMMatrix([(i[0] - q[0][0]) / L / 0.7, (i[1] - q[0][1]) / L / 0.7, (z[0] - q[0][0]) / M / 0.7, (z[1] - q[0][1]) / M / 0.7, q[0][0], q[0][1]]));
          c.save(); c.globalAlpha = clamp(1.25 - l * 1.05); c.fillStyle = tr; c.fill(pt); c.restore(); tr.setTransform(new DOMMatrix());
        }
      };
      const caixa = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, m: Mat, tr?: CanvasPattern) => {
        if (e[2] > z1) face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], m, [0, 0, 1], tr);
        if (e[2] < z0) face([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], m, [0, 0, -1], tr);
        if (e[0] > x1) face([[x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1]], m, [1, 0, 0], tr);
        if (e[0] < x0) face([[x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1]], m, [-1, 0, 0], tr);
        if (e[1] > y1) face([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], m, [0, 1, 0], tr);
        if (e[1] < y0) face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], m, [0, -1, 0], tr);
      };
      const zi = (s * T) / 2 - s * CAPA, zo = (s * T) / 2;
      const folhas = () => {
        const a = Math.min(0, zi), b = Math.max(0, zi), x1 = X1 - FOLGA, y0 = Y0 + FOLGA, y1 = Y1 - FOLGA;
        caixa(X0 + 6, y0, a, x1, y1, b, PAPEL);
        const l = (v: V3, w: V3, cor: string, g: number) => { const m = tela(v), n = tela(w); c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(n[0], n[1]); c.strokeStyle = cor; c.lineWidth = g * p.k; c.lineCap = "round"; c.stroke(); };
        for (let i = 1; i < 6; i++) {
          const z = (zi * i) / 6;
          if (e[0] > x1) l([x1, y0 + ((i * 97) % 60), z], [x1, y1 - ((i * 53) % 90), z], K.CS, 3.2);
          if (e[1] > y1) l([X0 + 20, y1, z], [x1 - ((i * 71) % 90), y1, z], K.CS, 3.2);
          if (e[1] < y0) l([X0 + 20, y0, z], [x1 - ((i * 61) % 110), y0, z], K.CS, 3.2);
        }
        // páginas à vista quando aberto: linhas de texto fingidas, com uma capitular
        if (ab > 0.02 && (A ? e[2] < 0 : e[2] > 0)) {
          const xa = X0 + 74, xb = x1 - 62;
          for (let i = 0; i < 15; i++) { const y = y0 + 92 + i * 46, cap = !A && i < 3 ? 130 : 0; l([xa + cap, y, 0], [xb - (i === 14 ? 210 : i % 5 === 4 ? 90 : 0), y, 0], mistura(K.CS, K.CE, 0.15), 9); }
          if (!A) { const q = ([[xa, y0 + 80], [xa + 100, y0 + 80], [xa + 100, y0 + 192], [xa, y0 + 192]] as P[]).map(([x, y]) => tela([x, y, 0])); c.fillStyle = K.VM; c.fill(deP(q)); }
          // sombra junto da dobra
          const q = ([[X0, y0], [X0 + 46, y0], [X0 + 46, y1], [X0, y1]] as P[]).map(([x, y]) => tela([x, y, 0])); c.save(); c.globalAlpha = 0.55; c.fillStyle = K.CS; c.fill(deP(q)); c.restore();
        }
      };
      const tampa = () => {
        caixa(X0, Y0, Math.min(zi, zo), X1, Y1, Math.max(zi, zo), COURO, G.verm);
        if (A && e[2] > zo) frente();
      };
      const frente = () => {
        const n: V3 = [0, 0, 1], l = luz(n), ou = tom(OURO, clamp(l + 0.05)), oe = tom(OURO, clamp(l - 0.35)), oc = tom(OURO, clamp(l + 0.4));
        const plano = (v: P[], cor: string, z = 0) => { const pt = deP(v.map(([x, y]) => tela([x, y, zo + z]))); c.fillStyle = cor; c.fill(pt); };
        const linha = (v: P[], cor: string, g: number) => { const q = v.map(([x, y]) => tela([x, y, zo])); c.strokeStyle = cor; c.lineWidth = g * p.k; c.lineJoin = "miter"; c.stroke(deP(q)); };
        const r = (m: number): P[] => [[X0 + 46 + m, Y0 + m], [X1 - m, Y0 + m], [X1 - m, Y1 - m], [X0 + 46 + m, Y1 - m]];
        plano([[X0, Y0], [X0 + 40, Y0], [X0 + 40, Y1], [X0, Y1]], tom(COURO, clamp(l - 0.3))); // vinco da lombada
        linha(r(44), ou, 7); linha(r(64), ou, 3);
        for (const [a, b] of [[1, -1], [1, 1], [-1, -1], [-1, 1]]) {
          const v = cantoD(a, b).map(([x, y]) => [a < 0 ? x + 44 : x, y] as P);
          plano(v, ou); plano([v[0], v[Math.floor(v.length / 2)], ...v.slice(Math.floor(v.length / 2) + 1)], b < 0 ? oc : oe);
          const [mx, my] = [v[0][0] - 34 * a, v[0][1] - 34 * b]; plano(anel(9, 14, mx, my), oe);
        }
        // florão acima e abaixo do medalhão
        for (const b of [-1, 1]) { const y = b * 268; plano([[22, y - 40], [48, y], [22, y + 40], [-4, y]], ou); plano([[22, y - 40], [48, y], [22, y + 40]], oe); for (const d of [-1, 1]) plano([[22 + d * 44, y - 9], [22 + d * 116, y], [22 + d * 44, y + 9]], ou); }
        const X = 22, R = RM;
        plano(anel(R + 16, 44, X), tom(COURO, clamp(l - 0.38)));
        if (!med.some) {
          plano(anel(R, 48, X), ou);
          const meio = anel(R, 48, X).filter(([x, y]) => x - X + y * 0.9 > -1); plano(meio, oe);
          plano(anel(R - 22, 48, X), ou); plano(anel(R - 30, 48, X), mistura(ou, oc, 0.55));
          const rel = med.relogio ?? 0, ch = med.chave ?? 0;
          if (rel < 1) for (let i = 0; i < 8; i++) { // estrela lapidada
            const a = (i * Math.PI) / 4, L = (i % 2 ? 62 : 112) * (1 - rel) * (1 - ch), w = 0.42; if (L < 1) continue;
            plano([[X, 0], [X + Math.cos(a - w) * L * 0.34, Math.sin(a - w) * L * 0.34], [X + Math.cos(a) * L, Math.sin(a) * L]], ou); plano([[X, 0], [X + Math.cos(a + w) * L * 0.34, Math.sin(a + w) * L * 0.34], [X + Math.cos(a) * L, Math.sin(a) * L]], oe);
          }
          if (ch > 0) { plano(anel(40 * ch, 28, X, -26), K.VE); plano([[X - 17 * ch, -14], [X + 17 * ch, -14], [X + 34 * ch, 74 * ch], [X - 34 * ch, 74 * ch]], K.VE); }
          if (rel > 0) {
            for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, g = i % 3 ? 3.4 : 6.5, r0 = R - 40, r1 = r0 - (i % 3 ? 14 : 26) * rel, u = [Math.sin(a), -Math.cos(a)], w = [Math.cos(a) * g, Math.sin(a) * g]; plano([[X + u[0] * r0 + w[0], u[1] * r0 + w[1]], [X + u[0] * r0 - w[0], u[1] * r0 - w[1]], [X + u[0] * r1 - w[0], u[1] * r1 - w[1]], [X + u[0] * r1 + w[0], u[1] * r1 + w[1]]], K.VE); }
            const m = med.minutos ?? 0, pon = (a: number, L: number, g: number, cor: string) => { const u = [Math.sin(a), -Math.cos(a)], w = [Math.cos(a) * g, Math.sin(a) * g]; plano([[X + u[0] * L, u[1] * L], [X + u[0] * L * 0.18 + w[0], u[1] * L * 0.18 + w[1]], [X - u[0] * 22, -u[1] * 22], [X + u[0] * L * 0.18 - w[0], u[1] * L * 0.18 - w[1]]], cor); };
            pon((m / 720) * 2 * Math.PI, 72 * rel, 11, K.V0); pon((m / 60) * 2 * Math.PI, 112 * rel, 8, K.VE); plano(anel(9 * rel, 16, X), K.V0);
          }
        }
        for (const y of [-1, 1]) plano([[X1 - 74, y * 236 - 30], [X1, y * 236 - 30], [X1, y * 236 + 30], [X1 - 74, y * 236 + 30], [X1 - 96, y * 236]], y < 0 ? ou : mistura(ou, oe, 0.4));
        sobreCapa?.(c);
      };
      const lombada = () => {
        caixa(X0 - 5, Y0, Math.min(0, zo), X0 + 14, Y1, Math.max(0, zo), COURO, G.verm);
        if (e[0] < X0 - 5) for (const y of [-300, -150, 150, 300]) face([[X0 - 5.5, y - 9, Math.min(0, zo)], [X0 - 5.5, y + 9, Math.min(0, zo)], [X0 - 5.5, y + 9, Math.max(0, zo)], [X0 - 5.5, y - 9, Math.max(0, zo)]], OURO, [-1, 0, 0]);
      };
      const fecho = () => { if (e[0] > X1) for (const y of [-236, 236]) face([[X1 + 1, y - 26, Math.min(0, zo)], [X1 + 1, y + 26, Math.min(0, zo)], [X1 + 1, y + 26, Math.max(0, zo)], [X1 + 1, y - 26, Math.max(0, zo)]], OURO, [1, 0, 0]); };
      const fora = s * e[2] > Math.abs(zi), miolo = fora ? [folhas, tampa] : [tampa, folhas];
      (e[0] < X0 ? [...miolo, lombada] : [lombada, ...miolo]).forEach((f) => f());
      if (ab < 0.02) fecho();
    };
    if (ab > 0.02 || olho[2] > 0) { metade(false); metade(true); } else { metade(true); metade(false); }
  };
  return { pinta, naTela, capa };
};
