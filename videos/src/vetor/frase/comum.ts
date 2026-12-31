import { type Ctx, type P, VAIVEM, clamp, lerp, poli, sorteio, tela } from "../../anuncios/krakatit/base";
import { K } from "../classico/kit";

// O que todo Reels da série "a frase fora de contexto" em vetor divide: céu, câmera, disco que troca o fundo e o quadro com desfoque.
export const W = 1080, H = 1920;
export const FOLGA = 0.3; // a voz entra depois da imagem: o Instagram come o começo do áudio
export type Tempo = { t: string; inicio: number; fim: number };
export const comFolga = (p: Tempo[]) => p.map((w) => ({ t: w.t, em: w.inicio + FOLGA, fim: w.fim + FOLGA }));

const rs = sorteio(33), ESTRELAS = Array.from({ length: 46 }, () => [rs() * W, 500 + rs() * 1000, 1.6 + rs() * 3, rs() * 6] as const);
export const ceu = (c: Ctx, t: number, dy = 0, cor: string = K.V3) => { for (const [x, y, s, f] of ESTRELAS) { const b = s * (0.8 + 0.2 * Math.sin(t * 2.4 + f)), Y = y + dy; if (Y > -10 && Y < H) poli(c, [[x, Y - b * 2.1], [x + b * 0.6, Y - b * 0.6], [x + b * 2.1, Y], [x + b * 0.6, Y + b * 0.6], [x, Y + b * 2.1], [x - b * 0.6, Y + b * 0.6], [x - b * 2.1, Y], [x - b * 0.6, Y - b * 0.6]], cor); } };

export const CY = 720;
/** Empurrão lento dentro de cada plano, por marcos [tempo, zoom]: subir é linear, voltar é macio. */
export const criaCamera = (M: [number, number][]) => (t: number) => { const i = M.findIndex(([a]) => a > t); if (i < 0) return M[M.length - 1][1]; const [a, x] = M[Math.max(0, i - 1)], [b, y] = M[i]; if (b === a) return y; const k = clamp((t - a) / (b - a)); return lerp(x, y, y < x ? VAIVEM(k) : k); };
export const naCamera = ([x, y]: P, e: number): P => [540 + (x - 540) * e, CY + (y - CY) * e];

/** A tela toda menos um disco (parte escura do fundo enquanto um disco claro abre), já na câmera. */
export const foraDoDisco = (x: number, y: number, R: number, e: number) => { const q = new Path2D(), [a, b] = naCamera([x, y], e), r = R * e; q.moveTo(0, 0); q.lineTo(W, 0); q.lineTo(W, H); q.lineTo(0, H); q.closePath(); q.moveTo(a + r, b); q.arc(a, b, r, 0, 2 * Math.PI, true); return q; };
export const noDisco = (x: number, y: number, R: number, e: number) => { const q = new Path2D(), [a, b] = naCamera([x, y], e); q.arc(a, b, R * e, 0, 2 * Math.PI); return q; };

/** Um quadro com desfoque de movimento real: n instantes dentro de meia duração de quadro (obturador de 180 graus). */
export const criaQuadro = (instante: (c: Ctx, t: number) => void) => {
  const [subCv, sub] = tela(W, H), soma = new Float32Array(W * H * 4);
  return (c: Ctx, f: number, n = 8, fps = 30) => {
    const um = (t: number) => { sub.setTransform(1, 0, 0, 1, 0, 0); sub.globalAlpha = 1; sub.fillStyle = K.V0; sub.fillRect(0, 0, W, H); instante(sub, t); };
    if (n <= 1) { um(f / fps); c.drawImage(subCv, 0, 0); return; }
    soma.fill(0);
    let ultima: ImageData | null = null;
    for (let i = 0; i < n; i++) { um(Math.max(0, (f + ((i + 0.5) / n - 0.5) * 0.5) / fps)); ultima = sub.getImageData(0, 0, W, H); const d = ultima.data; for (let j = 0; j < d.length; j++) soma[j] += d[j]; }
    const o = ultima!.data;
    for (let j = 0; j < o.length; j++) o[j] = soma[j] / n + 0.5;
    c.putImageData(ultima!, 0, 0);
  };
};
