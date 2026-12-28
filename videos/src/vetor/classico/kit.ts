import { type Ctx, type P, clamp, ladrilho, lerp, lp, poli, reparte } from "../../anuncios/krakatit/base";

// Cores e ferramentas do Reels 90 em vetor ("Livro bom é o que você não lê."). As curvas e texturas vêm do anúncio de Krakatit.
export const K = {
  V0: "#0D2A25", V1: "#17443B", V2: "#2E6E5F", V3: "#74A992",
  OU: "#E7AA3D", OE: "#B97822", OC: "#F6D184",
  VM: "#C8452D", VE: "#8C291F", VC: "#E4704F",
  MA: "#8A4F1B", MD: "#5A300F",
  CR: "#FBF0DA", CE: "#E4D0A8", CS: "#B99F73", PT: "#0A1715",
};

const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
export const mistura = (a: string, b: string, k: number) => {
  const p = hex(a), q = hex(b), u = clamp(k);
  return `#${p.map((v, i) => Math.round(lerp(v, q[i], u)).toString(16).padStart(2, "0")).join("")}`;
};

/** Traçado SVG → pontos (para morfose). */
export const amostra = (d: string, n: number): P[] => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", "path");
  e.setAttribute("d", d);
  const L = e.getTotalLength();
  return Array.from({ length: n }, (_, i) => { const p = e.getPointAtLength((L * i) / n); return [p.x, p.y] as P; });
};
const guardados = new Map<string, Path2D>();
export const via = (d: string) => { let p = guardados.get(d); if (!p) { p = new Path2D(d); guardados.set(d, p); } return p; };

/** Forma com lado de sombra: pinta, recorta por ela e deixa desenhar a sombra e o pontilhado dentro. */
export const forma = (c: Ctx, d: string | Path2D, cor: string, dentro?: () => void) => {
  const p = typeof d === "string" ? via(d) : d;
  c.fillStyle = cor;
  c.fill(p);
  if (dentro) { c.save(); c.clip(p); dentro(); c.restore(); }
};
export const mancha = (c: Ctx, d: string, cor: string | CanvasPattern) => { c.fillStyle = cor; c.fill(via(d)); };
export const deP = (v: P[]) => { const p = new Path2D(); v.forEach((q, i) => (i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1]))); p.closePath(); return p; };

export const em = (c: Ctx, x: number, y: number, k: number, g: number, f: () => void, ky = k) => { c.save(); c.translate(x, y); c.rotate(g); c.scale(k, ky); f(); c.restore(); };
export const traco = (c: Ctx, v: P[], cor: string, l: number, fim: CanvasLineCap = "round") => { c.beginPath(); v.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.strokeStyle = cor; c.lineWidth = l; c.lineCap = fim; c.lineJoin = "round"; c.stroke(); };
/** Fita com largura variável ao longo de uma linha (cobra, rabo, fumaça). */
export const fita = (v: P[], larg: (u: number) => number): P[] => {
  const e: P[] = [], d: P[] = [];
  v.forEach((p, i) => {
    const a = v[Math.max(0, i - 1)], b = v[Math.min(v.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = larg(i / (v.length - 1)) / 2;
    const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
    e.push([p[0] + nx * w, p[1] + ny * w]); d.push([p[0] - nx * w, p[1] - ny * w]);
  });
  return [...e, ...d.reverse()];
};
/** Curva suave por pontos (Catmull-Rom). */
export const curva = (v: P[], n = 10): P[] => {
  const o: P[] = [];
  for (let i = 0; i < v.length - 1; i++) {
    const a = v[Math.max(0, i - 1)], b = v[i], c = v[i + 1], d = v[Math.min(v.length - 1, i + 2)];
    for (let j = 0; j < n; j++) {
      const u = j / n, f = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3);
      o.push([f(0), f(1)]);
    }
  }
  o.push(v[v.length - 1]);
  return o;
};
export const misturaLinha = (a: P[], b: P[], k: number, n = 60): P[] => { const p = reparte(a, n), q = reparte(b, n); return p.map((v, i) => lp(v, q[i], k)); };

export type Tramas = Record<"escuro" | "claro" | "ouro" | "verm" | "verde" | "leve", CanvasPattern>;
export const tramas = (): Tramas => ({
  escuro: ladrilho(K.PT, 2600, 1, 0.5), claro: ladrilho(K.CR, 1500, 2, 0.35), ouro: ladrilho(K.OE, 2200, 3, 0.55),
  verm: ladrilho("#5E1712", 2600, 4, 0.55), verde: ladrilho(K.V3, 1500, 5, 0.4), leve: ladrilho(K.CS, 1300, 6, 0.55),
});
export { poli };
