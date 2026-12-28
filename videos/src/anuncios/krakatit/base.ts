import { Easing } from "remotion";

// Ferramentas de desenho do anúncio de Krakatit: tudo é vetor em canvas 2D, em função do tempo (segundos),
// para o desfoque de movimento sair de subamostras reais do mesmo quadro.

export type P = [number, number];
export type Ctx = CanvasRenderingContext2D;

export const C = {
  CR: "#F8EEE4", NV: "#10212B", OR: "#EE8A58", OE: "#D2602F", OC: "#F3A67C", OS: "#C9602F",
  BL: "#B8C6E6", BD: "#9DB0D4", CB: "#5F6B8A", PU: "#433F55", BK: "#150F0C",
  PB: "#E3E4EE", PA: "#CCD6EE", N2: "#2A3247", N3: "#1B2C3A", PU2: "#5A5670",
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lp = (a: P, b: P, k: number): P => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

export const SAI = Easing.bezier(0.16, 1, 0.3, 1); // chegada forte
export const ENTRA = Easing.bezier(0.7, 0, 0.84, 0); // partida
export const VAIVEM = Easing.bezier(0.65, 0, 0.25, 1);
export const MACIO = Easing.bezier(0.45, 0, 0.55, 1);
/** Chega, passa ~4% e assenta. */
export const ASSENTA = (k: number) => 1 + 2.05 * (k - 1) ** 3 + 1.05 * (k - 1) ** 2;
/** Cai com peso e quica pouco. */
export const PESO = (k: number) => (k < 0.62 ? (k / 0.62) ** 2.4 : 1 - 0.035 * Math.sin(((k - 0.62) / 0.38) * Math.PI) * (1 - (k - 0.62) / 0.38));

export const pr = (t: number, a: number, b: number, e: (k: number) => number = SAI) => e(clamp((t - a) / (b - a)));

export const sorteio = (semente: number) => {
  let s = semente * 2654435761 + 12345;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

export const tela = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d", { willReadFrequently: true })!];
};

export const traca = (c: Ctx, pts: P[]) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
};
export const poli = (c: Ctx, pts: P[], cor: string | CanvasPattern, costura = 0) => {
  traca(c, pts);
  c.fillStyle = cor;
  c.fill();
  if (costura) {
    c.strokeStyle = cor;
    c.lineWidth = costura;
    c.lineJoin = "round";
    c.stroke();
  }
};
export const circ = (c: Ctx, x: number, y: number, r: number, cor: string | CanvasPattern, ry = r) => {
  c.beginPath();
  c.ellipse(x, y, Math.max(0, r), Math.max(0, ry), 0, 0, 7);
  c.fillStyle = cor;
  c.fill();
};

/** Pontilhado da capa num ladrilho que se repete: preso à forma, porque o padrão anda com a transformação dela. */
export const ladrilho = (cor: string, n: number, semente: number, alfa: number) => {
  const T = 640;
  const [cv, c] = tela(T, T);
  const r = sorteio(semente);
  c.fillStyle = cor;
  c.globalAlpha = alfa;
  for (let i = 0; i < n; i++) {
    const x = r() * T, y = r() * T, s = [0.9, 1.2, 1.7, 2.3][Math.floor(r() * 4)];
    for (const dx of [-T, 0, T]) for (const dy of [-T, 0, T]) {
      if (x + dx < -3 || x + dx > T + 3 || y + dy < -3 || y + dy > T + 3) continue;
      c.beginPath();
      c.arc(x + dx, y + dy, s, 0, 7);
      c.fill();
    }
  }
  return c.createPattern(cv, "repeat")!;
};

/** Pontos soltos com densidade variável, num sprite. */
export const pontos = (c: Ctx, cor: string, n: number, alfa: number, semente: number, x0: number, y0: number, x1: number, y1: number, dens: (x: number, y: number) => number) => {
  const r = sorteio(semente);
  c.save();
  c.fillStyle = cor;
  c.globalAlpha = alfa;
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), v = r(), s = [0.9, 1.2, 1.7, 2.3][Math.floor(r() * 4)];
    if (v < dens(x, y)) {
      c.beginPath();
      c.arc(x, y, s, 0, 7);
      c.fill();
    }
  }
  c.restore();
};

/** Reparte uma linha em n pontos igualmente espaçados (sem repetir o último). */
export const reparte = (pts: P[], n: number): P[] => {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1] || 1;
  const out: P[] = [];
  let j = 1;
  for (let i = 0; i < n; i++) {
    const s = (tot * i) / n;
    while (j < pts.length - 1 && L[j] < s) j++;
    out.push(lp(pts[j - 1], pts[j], clamp((s - L[j - 1]) / (L[j] - L[j - 1] || 1))));
  }
  return out;
};
/** Morfose com marcos: cada trecho de A vira o trecho correspondente de B. */
export const vira = (A: P[][], B: P[][], k: number, n = 48): P[] => A.flatMap((a, i) => {
  const p = reparte(a, n), q = reparte(B[i], n);
  return p.map((v, j) => lp(v, q[j], k));
});
/** Polígono fechado em 4 trechos, a partir do vértice de cima, para morfoses sem marcos. */
export const quartos = (pts: P[]): P[][] => {
  const i0 = pts.reduce((m, p, i) => (p[1] < pts[m][1] ? i : m), 0);
  const v = [...pts.slice(i0), ...pts.slice(0, i0 + 1)];
  const f = reparte(v, 96);
  f.push(v[v.length - 1]);
  return [0, 1, 2, 3].map((q) => f.slice(q * 24, q * 24 + 25));
};
