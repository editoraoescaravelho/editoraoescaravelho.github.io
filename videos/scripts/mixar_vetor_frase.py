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



def promessa(p):
    p("sopro/whoosh-08.wav", 0.2, -24, vel=0.8); p("papel/cloth1.ogg", 0.12, -17)  # abre o casaco
    for t, l in ((0.62, -0.5), (0.98, 0.5), (1.3, 0.1)): p("juri/dishes_03.ogg", t, -27, ate=0.3, lado=l, vel=1.5)  # a mercadoria balança
    for i in range(7): p("sint/estalo.wav", 1.62 + 0.035 * i, -20, lado=(-0.4, 0.4)[i % 2], vel=1 + 0.08 * i)  # os barbantes arrebentam
    p("sopro/whoosh-01.wav", 1.86, -18, vel=0.8); p("anuncio/ceramica-1.ogg", 2.12, -20, lado=-0.3); p("juri/dishes_01.ogg", 2.2, -18, ate=0.5, lado=0.3)
    p("papel/cloth2.ogg", 2.06, -12); p("madeira/metalLatch.ogg", 2.14, -18)  # fecha
    p("sopro/whoosh-05.wav", 2.62, -17, lado=0.3); p("sopro/whoosh-01.wav", 3.2, -20, vel=1.2)  # ela sai; a moeda sobe
    p("sino/impactBell_heavy_001.ogg", 3.5, -23, vel=2.4)
    p("papel/cloth1.ogg", 3.72, -13); p("papel/cloth2.ogg", 3.84, -16, vel=1.2); p("sint/estouro.wav", 4.04, -21, vel=1.3)  # a roupa e o cravo
    p("sopro/whoosh-08.wav", 4.52, -20, vel=1.4); p("juri/wood_hit_02.ogg", 4.67, -8); p("sino/impactBell_heavy_000.ogg", 4.67, -14, vel=2.0)  # a moeda no balcão
    p("papel/bookFlip1.ogg", 4.86, -13)
    for t in (5.0, 5.18, 5.36): p("doc/pena.ogg", t - 0.05, -13, at=0.2, ate=0.36, no_pico=False)
    p("papel/bookFlip2.ogg", 5.6, -13); p("doc/pena.ogg", 6.02, -13, at=0.4, ate=0.8, no_pico=False)  # vira cheque; a assinatura
    p("juri/paper_01.ogg", 6.48, -11, ate=0.5); p("sopro/whoosh-03.wav", 6.72, -18)  # destaca
    p("juri/wood_hit_03.ogg", 6.86, -10); p("madeira/doorOpen_1.ogg", 6.94, -19, ate=0.5); p("madeira/doorClose_1.ogg", 7.18, -12)  # o banco engole
    p("madeira/doorOpen_1.ogg", 7.5, -14, ate=0.5, vel=1.3); p("sopro/whoosh-05.wav", 7.58, -15)
    p("doc/carimbo.ogg", 7.86, -5); p("juri/wood_hit_02.ogg", 7.86, -10)  # sem fundo
    p("sopro/whoosh-03.wav", 8.6, -17); p("papel/bookFlip3.ogg", 8.52, -15); p("madeira/metalLatch.ogg", 8.86, -14); p("juri/wood_hit_03.ogg", 8.94, -13)  # a moldura e o cavalete
    p("sopro/whoosh-01.wav", 9.2, -20); p("papel/cloth1.ogg", 9.32, -17)
    p("papel/cloth2.ogg", 10.68, -14); p("sopro/whoosh-08.wav", 10.66, -22, vel=1.4)  # a mão jura
    p("papel/cloth1.ogg", 10.92, -20, vel=1.5); p("sino/impactBell_heavy_001.ogg", 11.36, -17, vel=2.2)  # a auréola
    p("sopro/whoosh-05.wav", 11.76, -18); p("papel/cloth2.ogg", 11.84, -17, vel=0.8)  # as asas
    p("sopro/whoosh-03.wav", 12.9, -22, vel=0.7)  # o sol passa
    p("sint/estalo.wav", 13.36, -15); p("sopro/whoosh-01.wav", 13.6, -18)
    p("sino/impactBell_heavy_000.ogg", 13.73, -9, vel=1.7); p("juri/dishes_01.ogg", 13.73, -14, ate=0.5); p("papel/cloth1.ogg", 13.86, -19, vel=0.8)  # a auréola cai
    for i in (0, 1): p("sint/estouro.wav", 14.14 + 0.07 * i, -18, vel=0.8 + 0.3 * i, lado=(-0.3, 0.3)[i])  # os chifres
    p("sopro/whoosh-03.wav", 14.54, -15); p("papel/cloth2.ogg", 14.7, -13); p("papel/bookPlace2.ogg", 14.92, -13)  # casaco e chapéu
    p("papel/cloth1.ogg", 15.32, -11); p("sopro/whoosh-05.wav", 15.36, -18)
    p("anuncio/ceramica-3.ogg", 15.46, -15, lado=-0.2); p("juri/dishes_03.ogg", 15.54, -15, ate=0.5, lado=0.3); p("anuncio/bfh1_glass_falling_02.ogg", 15.6, -22, ate=0.7)  # tudo quebrado
    for t, l in ((16.3, 0.3), (16.62, -0.3)): p("sint/estalo.wav", t, -22, lado=l, vel=0.8)
    p("papel/cloth2.ogg", 17.05, -18)



def cama(p):
    p("juri/sfx100v2_loop_water_01.ogg", 0.0, -24, ate=4.3, no_pico=False); p("doc/vento.ogg", 0.0, -34, ate=3.4, no_pico=False)  # o mar
    for t, l in ((0.5, -0.5), (1.5, 0.5)): p("madeira/creak1.ogg", t, -29, lado=l, vel=0.8)
    p("papel/cloth1.ogg", 2.0, -16); p("madeira/creak2.ogg", 2.1, -24); p("papel/cloth2.ogg", 2.72, -20)  # acorda e vai até a beira
    p("sint/estouro.wav", 2.88, -21, vel=0.7); p("sopro/whoosh-05.wav", 3.12, -22, vel=0.7)  # a pata na água
    p("sopro/whoosh-03.wav", 3.46, -14); p("anuncio/bang_03.ogg", 3.5, -17); p("anuncio/bfh1_rock_falling_03.ogg", 3.52, -24, ate=0.8); p("madeira/creak3.ogg", 3.5, -17)
    p("juri/wood_hit_02.ogg", 3.66, -9); p("madeira/doorClose_1.ogg", 3.68, -11)  # a mordida
    p("sopro/whoosh-05.wav", 3.95, -18); p("papel/cloth1.ogg", 4.1, -15, vel=0.8)
    p("sopro/whoosh-01.wav", 4.62, -18); p("papel/cloth2.ogg", 4.8, -12); p("juri/wood_hit_03.ogg", 5.02, -13); p("papel/cloth1.ogg", 5.22, -14, vel=1.3)  # Pascal
    for i in range(10): p("sint/estalo.wav", 5.42 + 0.03 * i, -25, vel=2.2)  # o despertador treme
    p("sopro/whoosh-08.wav", 5.9, -19, vel=1.4); p("juri/wood_hit_02.ogg", 6.05, -7); p("sino/impactBell_heavy_001.ogg", 6.05, -14, vel=2.3)
    p("sopro/whoosh-01.wav", 6.4, -18, vel=0.9); p("papel/bookPlace2.ogg", 6.5, -14)  # vira o mundo
    p("sopro/whoosh-05.wav", 6.76, -21); p("juri/sfx100v2_loop_water_01.ogg", 6.9, -27, ate=1.3, no_pico=False, vel=1.5)  # a nuvem
    p("papel/bookPlace1.ogg", 7.42, -12); p("sint/estalo.wav", 7.44, -20)  # o curativo
    p("madeira/creak3.ogg", 8.2, -20); p("sopro/whoosh-03.wav", 8.36, -16); p("papel/cloth2.ogg", 8.64, -12)  # o mundo se abre; ela se senta
    for i in range(6): p("sint/estalo.wav", 9.14 + 0.09 * i, -23, lado=(-0.3, 0.3)[i % 2], vel=1 + 0.1 * (i % 3))
    for i in range(8): p("passos/footstep_wood_00%d.ogg" % (i % 3), 9.76 + 0.1 * i, -18, lado=(-0.4, 0.4)[i % 2], vel=1.3)  # corre na roda
    p("sopro/whoosh-05.wav", 10.0, -21, vel=0.7); p("juri/wood_hit_03.ogg", 10.1, -16, lado=0.4); p("juri/wood_hammer_01.ogg", 10.32, -19, lado=-0.4)
    p("juri/wood_hit_02.ogg", 10.56, -9); p("anuncio/ceramica-1.ogg", 10.6, -17, lado=0.3)
    p("madeira/doorOpen_1.ogg", 11.0, -13, ate=0.5); p("sopro/whoosh-03.wav", 11.3, -15)  # a porta e a lebre
    for i in range(16): p("passos/footstep_snow_00%d.ogg" % (i % 3), 11.62 + 0.185 * i, -19, lado=(-0.25, 0.25)[i % 2], vel=1.2)  # o galope
    p("sopro/whoosh-01.wav", 12.1, -19, lado=-0.6)
    for t in (12.6, 13.2, 13.75): p("sopro/whoosh-08.wav", t, -23, vel=1.5, lado=-0.3)  # a rede
    p("passos/footstep_snow_001.ogg", 14.6, -15, vel=0.7)
    p("sopro/whoosh-05.wav", 15.1, -19); p("papel/bookPlace2.ogg", 15.28, -10); p("papel/bookClose.ogg", 15.3, -13)  # a caixa
    p("sint/estouro.wav", 15.4, -18); p("sopro/whoosh-01.wav", 15.46, -21, vel=1.3)
    for t in (15.96, 16.08): p("sint/estalo.wav", t, -22, vel=0.7)
    p("juri/wood_hammer_02.ogg", 16.2, -22, vel=0.7); p("sopro/whoosh-03.wav", 16.42, -16); p("madeira/creak2.ogg", 16.5, -17)  # empurra; a cama chega
    p("papel/cloth2.ogg", 16.66, -11); p("juri/wood_hit_03.ogg", 16.68, -14)
    p("juri/sfx100v2_loop_water_01.ogg", 17.1, -26, ate=2.9, no_pico=False)  # a água volta
    p("sopro/whoosh-08.wav", 18.6, -22)
    for k in range(3):  # o celular vibra
        for i in range(9): p("anuncio/tique-corpo.ogg", 18.84 + 0.38 * k + 0.028 * i, -19, vel=1.6, lado=0.35)
    p("papel/cloth1.ogg", 19.25, -18, vel=0.8)


FILMES = {"frase-ceia": (17.9, "joplin-sun-flower-slow-drag.mp3", 176.43, ceia, ((0.3, 2.6), (2.7, 3.1), (4.9, 5.3), (5.6, 7.4), (8.2, 8.7), (9.9, 10.4), (12.4, 14.4), (15, 16.6), (16.7, 17.6))),
          "frase-promessa": (17.3, "jessel-soldadinhos-de-madeira.mp3", 191.30, promessa, ((0.3, 1.6), (1.6, 2.2), (4.55, 4.9), (4.9, 6.4), (6.4, 7.3), (7.75, 8.1), (8.4, 10.6), (13.6, 14.0), (14.6, 16), (16, 17))),
          "frase-cama": (20.0, "gemini/gemini-23-lofi-estudo.mp3", 5.92, cama, ((0.5, 3.1), (3.4, 3.8), (4.6, 5.4), (5.95, 6.3), (6.5, 8.6), (9.1, 10.6), (11.2, 14.4), (15, 16.1), (16.6, 18.4), (18.8, 19.4), (19.45, 20)))}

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
