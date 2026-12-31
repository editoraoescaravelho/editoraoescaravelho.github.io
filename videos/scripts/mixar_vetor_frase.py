#!/usr/bin/env python3
"""Som dos Reels em vetor da série "a frase fora de contexto" -> public/audio/vetor/<id>.wav (-14 LUFS, pico até -1 dBTP).
Uso, em videos/ (numpy, scipy, librosa, soundfile): mixar_vetor_frase.py <id> [saida.wav]. Voz intocada (só ganho), 0,3 s depois da
imagem. Cada filme é uma função em FILMES: música (arquivo, segundo em que entra) e efeitos nos tempos do objeto T do filme.ts dele:
mudou lá, muda aqui."""
import os, re, subprocess, sys, tempfile
import librosa, numpy as np, soundfile as sf
from scipy.signal import resample_poly

SR, FOLGA = 48000, 0.3
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "audio")
TMP = os.path.join(tempfile.mkdtemp(), "m.wav")
db = lambda g: 10 ** (g / 20)


class Som:
    def __init__(self, dur): self.N = int(dur * SR); self.fx = np.zeros((2, self.N))

    def poe(self, arq, t, pico, at=0.0, ate=None, no_pico=True, lado=0.0, vel=1.0):
        y, _ = librosa.load(os.path.join(A, "sfx", arq), sr=SR)
        y = y[int(at * SR): int(ate * SR) if ate else None].copy()
        if vel != 1: y = np.interp(np.arange(0, len(y) - 1, vel), np.arange(len(y)), y)
        k, l = int(0.003 * SR), min(len(y), int(0.05 * SR))
        y[:k] *= np.linspace(0, 1, k); y[-l:] *= np.linspace(1, 0, l)
        y *= db(pico) / np.abs(y).max()
        i = int(t * SR) - (int(np.abs(y).argmax()) if no_pico else 0)
        if i < 0: y, i = y[-i:], 0
        n = min(len(y), self.N - i)
        for c, g in enumerate((1 - max(0, lado), 1 + min(0, lado))): self.fx[c, i: i + n] += y[:n] * g


def ceia(p):
    p("madeira/creak1.ogg", 1.1, -24, lado=-0.5); p("juri/dishes_01.ogg", 1.75, -23, ate=0.5)  # a mesa começa a andar
    p("madeira/creak3.ogg", 2.3, -21, lado=0.4); p("juri/dishes_03.ogg", 2.62, -15, ate=0.6)
    p("sopro/whoosh-03.wav", 2.8, -16)  # tudo sobe
    for t, l in ((3.1, -0.6), (3.5, 0.6), (3.86, -0.3)): p("sopro/whoosh-01.wav", t, -24, lado=l, vel=1.2)
    p("sopro/whoosh-05.wav", 4.12, -18); p("papel/cloth1.ogg", 4.34, -13); p("papel/cloth2.ogg", 4.5, -15)  # a casaca e a peruca
    p("sopro/whoosh-08.wav", 4.86, -24, vel=1.5); p("juri/wood_hit_02.ogg", 5.0, -7)  # a maçã
    p("papel/cloth1.ogg", 5.36, -16, vel=1.2); p("juri/dishes_01.ogg", 5.52, -9, ate=0.7); p("sino/impactBell_heavy_000.ogg", 5.52, -13)
    for t, l, v in ((5.86, 0, 1.5), (6.12, 0, 0.9), (6.36, 0.4, 1.6), (6.58, -0.4, 1.0), (6.9, 0.3, 1.1), (7.1, -0.5, 1.5)): p("papel/bookPlace2.ogg", t, -12, lado=l, vel=v)  # a comida cai no prato
    p("sopro/whoosh-05.wav", 7.9, -15); p("madeira/creak2.ogg", 7.95, -20)
    for i, t in enumerate((8.18, 8.24, 8.3, 8.36, 8.42, 8.48)): p(("juri/wood_hit_03.ogg", "juri/dishes_03.ogg", "papel/bookPlace1.ogg")[i % 3], t, -15, ate=0.4, lado=(-0.5, 0.5)[i % 2], vel=1 + 0.1 * i)  # gruda tudo
    p("sopro/whoosh-01.wav", 9.9, -20)
    p("juri/dishes_01.ogg", 10.02, -8, ate=0.9); p("juri/wood_hit_02.ogg", 10.0, -10, lado=-0.5); p("juri/wood_hit_03.ogg", 10.05, -10, lado=0.5); p("anuncio/ceramica-1.ogg", 10.14, -17, lado=0.4)  # cai no lugar
    p("sopro/whoosh-03.wav", 10.95, -17); p("doc/vento.ogg", 11.0, -27, ate=1.6, no_pico=False)  # a Terra
    p("sopro/whoosh-08.wav", 12.14, -18); p("sint/estalo.wav", 12.42, -17); p("madeira/metalLatch.ogg", 12.5, -17)  # a balança
    p("sint/estalo.wav", 13.3, -22, lado=0.5, vel=1.3)
    for i in range(6): p("doc/relogio.ogg", 12.9 + i * 0.27, -22, at=(1.288, 1.688)[i % 2], ate=(1.45, 1.85)[i % 2], no_pico=False)
    p("sopro/whoosh-01.wav", 14.66, -17, lado=0.3); p("papel/bookPlace2.ogg", 14.88, -10); p("juri/dishes_03.ogg", 14.92, -14, ate=0.5)
    for i, t in enumerate((14.94, 15.0, 15.06)): p("sint/estalo.wav", t, -21, vel=0.8 + 0.2 * i, lado=(-0.3, 0.3)[i % 2])
    for t in (15.3, 15.74): p("sopro/whoosh-05.wav", t - 0.1, -22, vel=1.5); p("juri/dishes_01.ogg", t + 0.02, -11, ate=0.6); p("papel/cloth1.ogg", t + 0.12, -14, vel=0.7)  # mais um prato
    p("madeira/creak1.ogg", 17.1, -20, lado=-0.5); p("juri/dishes_03.ogg", 17.66, -20, ate=0.3)  # e os talheres vão indo para ela


FILMES = {"frase-ceia": (17.9, "joplin-sun-flower-slow-drag.mp3", 176.43, ceia, ((0.3, 2.6), (2.7, 3.1), (4.9, 5.3), (5.6, 7.4), (8.2, 8.7), (9.9, 10.4), (12.4, 14.4), (15, 16.6), (16.7, 17.6)))}

ident = sys.argv[1]
DUR, arq, ini, efeitos, janelas = FILMES[ident]
saida = sys.argv[2] if len(sys.argv) > 2 else os.path.join(A, "vetor", ident + ".wav")
som = Som(DUR); N, fx = som.N, som.fx; efeitos(som.poe); tt = np.arange(N) / SR
mu, _ = librosa.load(os.path.join(A, "musica", arq), sr=SR, mono=False, offset=ini, duration=DUR)
mu = np.vstack([mu, mu]) if mu.ndim == 1 else mu
mu = np.pad(mu, ((0, 0), (0, max(0, N - mu.shape[1]))))[:, :N] * np.interp(tt, [0, 0.01, DUR - 0.35, DUR - 0.02], [0, 1, 1, 0])

bruta, _ = librosa.load(os.path.join(A, "voz", ident + ".mp3"), sr=SR)
voz = np.zeros(N); i = int(FOLGA * SR); n = min(len(bruta), N - i); voz[i: i + n] = bruta[:n]
h = int(0.02 * SR)
fala = (np.sqrt(np.convolve(voz**2, np.ones(h) / h, "same")) > 0.006).astype(float)
ix = np.where(fala > 0)[0]
for p, q in zip(ix, ix[1:]):
    if 1 < q - p < 0.34 * SR: fala[p:q] = 1
passo = SR // 200; env = np.zeros(len(fala[::passo])); g = 0.0
for j, v in enumerate(fala[::passo]):
    g += (v - g) * (1 - np.exp(-1 / (200 * (0.05 if v > g else 0.22)))); env[j] = g
duck = db(-9.5 * np.interp(tt, np.arange(len(env)) * passo / SR, env))


def lufs(x):
    sf.write(TMP, x.T, SR, subtype="FLOAT")
    e = subprocess.run(["ffmpeg", "-nostats", "-i", TMP, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    s = e[e.rindex("Summary"):]
    return float(re.search(r"I:\s+(-?[\d.]+)", s)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", s)[1])


def limita(x, teto):
    e = np.abs(resample_poly(x, 4, 1, axis=1)).reshape(2, N, 4).max((0, 2)); w = int(0.004 * SR)
    m = np.maximum.reduceat(e, np.arange(0, N, w)); m = np.maximum(m, np.maximum(np.r_[m[1:], 0], np.r_[0, m[:-1]])).repeat(w)[:N]
    g = np.minimum(1, teto / np.maximum(m, 1e-6)); k = np.hanning(2 * w + 1)
    return x * np.minimum(g, np.convolve(np.pad(g, w, "edge"), k / k.sum(), "valid"))


v2 = np.vstack([voz, voz])
gv = db(-15.2 - lufs(v2)[0]); gm = db(-20 - lufs(mu)[0])
partes = (v2 * gv, mu * duck * gm, fx * db(-1.5))
x = sum(partes)
for _ in range(4): x = x * db(-14 - lufs(limita(x, db(-1.3)))[0])
y = limita(x, db(-1.3))
os.makedirs(os.path.dirname(os.path.abspath(saida)), exist_ok=True)
sf.write(saida, y.T, SR, subtype="PCM_16")
print(ident, "| final: %.1f LUFS, pico %.1f dBTP" % lufs(y))
r = lambda z, a, b: 20 * np.log10(np.sqrt((z[:, int(a * SR): int(b * SR)] ** 2).mean()) + 1e-6)
for a, b in janelas: print(f"{a:5.1f}-{b:4.1f}  voz {r(partes[0], a, b):6.1f}  musica {r(partes[1], a, b):6.1f}  efeitos {r(partes[2], a, b):6.1f}")
