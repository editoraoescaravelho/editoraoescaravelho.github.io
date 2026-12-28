#!/usr/bin/env python3
"""Som do Reels em vetor "Livro bom é o que você não lê." -> public/audio/vetor/frase-classico.wav (-14 LUFS, pico até -1 dBTP).
Rodar em videos/ (numpy, scipy, librosa, soundfile). Voz intocada (só ganho), 0,3 s depois da imagem. Música: "Maple Leaf Rag"
(Scott Joplin, 1899); opção "sun" = "Sun Flower Slow Drag" (1901). Uso: mixar_vetor_classico.py [maple|sun] [saida.wav]. Os tempos dos efeitos são os do objeto T de src/vetor/classico/filme.ts: mudou lá, muda aqui."""
import os, re, subprocess, sys, tempfile
import librosa, numpy as np, soundfile as sf
from scipy.signal import resample_poly

SR, FOLGA, DUR = 48000, 0.3, 18.4
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "audio")
TMP = os.path.join(tempfile.mkdtemp(), "m.wav")
N = int(DUR * SR)
db = lambda g: 10 ** (g / 20)
tt = np.arange(N) / SR

# música: a última parte do rag, inteira e sem emenda. Começa num acorde (quadro 0), tem um tempo forte em 5,47 s (o medalhão)
# e termina no acorde final da própria peça, com os fogos.
TRILHAS = {"maple": ("joplin-maple-leaf-rag.mp3", 138.58 - 5.47), "sun": ("joplin-sun-flower-slow-drag.mp3", 181.32 - 5.47)}
qual = sys.argv[1] if len(sys.argv) > 1 else "maple"
saida = sys.argv[2] if len(sys.argv) > 2 else os.path.join(A, "vetor", "frase-classico.wav")
arq, ini = TRILHAS[qual]
mu, _ = librosa.load(os.path.join(A, "musica", arq), sr=SR, mono=False, offset=ini - 0.02, duration=DUR)
mu = np.pad(mu, ((0, 0), (0, max(0, N - mu.shape[1]))))[:, :N]
mu *= np.interp(tt, [0, 0.01, DUR - 0.35, DUR - 0.02], [0, 1, 1, 0])

fx = np.zeros((2, N))


def poe(arq, t, pico, at=0.0, ate=None, no_pico=True, lado=0.0, vel=1.0):
    y, _ = librosa.load(os.path.join(A, "sfx", arq), sr=SR)
    y = y[int(at * SR): int(ate * SR) if ate else None].copy()
    if vel != 1: y = np.interp(np.arange(0, len(y) - 1, vel), np.arange(len(y)), y)
    k, l = int(0.003 * SR), min(len(y), int(0.05 * SR))
    y[:k] *= np.linspace(0, 1, k); y[-l:] *= np.linspace(1, 0, l)
    y *= db(pico) / np.abs(y).max()
    i = int(t * SR) - (int(np.abs(y).argmax()) if no_pico else 0)
    if i < 0: y, i = y[-i:], 0
    n = min(len(y), N - i)
    for c, g in enumerate((1 - max(0, lado), 1 + min(0, lado))): fx[c, i: i + n] += y[:n] * g


poe("madeira/creak1.ogg", 2.36, -20)  # o livro range antes de tombar
poe("sopro/whoosh-03.wav", 2.72, -17)
poe("papel/bookPlace2.ogg", 2.94, -9)  # vira casco
poe("anuncio/bfh1_rock_falling_03.ogg", 2.98, -24, ate=0.5)
poe("sopro/whoosh-05.wav", 4.08, -19)  # a fumaça vira paletó
poe("papel/cloth1.ogg", 4.32, -14)
poe("papel/cloth2.ogg", 5.2, -16)
poe("sino/impactBell_heavy_000.ogg", 5.47, -11)  # o medalhão volta à capa
poe("papel/bookPlace1.ogg", 5.49, -10)
for i, (t, p) in enumerate(((5.9, -0.4), (6.06, 0.4), (6.24, 0.0))): poe(f"doc/gelo-estala-{i + 1}.ogg", t, -23, lado=p)  # o vidro
for i, (t, p) in enumerate(((6.84, 0), (6.92, 0.4), (7.0, -0.5), (7.08, 0.6))): poe(f"papel/bookPlace{1 + i % 2}.ogg", t, -20, lado=p, vel=1.5)  # chapéus
poe("sopro/whoosh-08.wav", 8.14, -18)
poe("papel/bookPlace2.ogg", 8.41, -7)  # o livro cai no chão
poe("passos/footstep_wood_001.ogg", 8.44, -11)
poe("anuncio/ceramica-1.ogg", 8.63, -15, lado=0.4)  # a xícara pula
poe("passos/footstep_wood_002.ogg", 8.62, -10)
poe("sopro/whoosh-01.wav", 9.66, -22)
poe("madeira/metalLatch.ogg", 9.98, -9)  # tranca
poe("madeira/metalLatch.ogg", 11.2, -13)
poe("madeira/creak3.ogg", 11.32, -20)  # o portão abre
poe("sopro/whoosh-05.wav", 11.5, -18)
poe("papel/bookPlace1.ogg", 12.12, -9)  # capelo
for t, p in ((12.44, -0.5), (12.66, 0.5), (12.86, -0.4)): poe("papel/cloth2.ogg", t, -19, lado=p, vel=1.4)
poe("sopro/whoosh-03.wav", 13.6, -17)
poe("papel/bookPlace2.ogg", 13.98, -14)
for i, t in enumerate((14.14, 14.42, 14.7, 15.1)): poe("doc/relogio.ogg", t, -13 + i, at=(1.288, 1.688)[i % 2], ate=(1.45, 1.85)[i % 2], vel=0.58, no_pico=False)
poe("papel/bookOpen.ogg", 15.42, -9)
poe("sino/impactBell_heavy_001.ogg", 15.24, -15)  # meia-noite
for i, (t, p) in enumerate(((15.62, 0), (15.86, -0.5), (16.08, 0.5), (16.5, -0.3), (16.78, 0.3), (17.1, 0), (17.36, -0.5), (17.62, 0.5))):  # fogos ao longe
    poe("anuncio/bang_03.ogg", t + 0.2, -9 - 1.0 * (i > 2) - 1.5 * (i % 2), lado=p, vel=1.0 + 0.12 * (i % 3), no_pico=True)

bruta, _ = librosa.load(os.path.join(A, "voz", "frase-classico.mp3"), sr=SR)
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
for _ in range(4):
    x = x * db(-14 - lufs(limita(x, db(-1.3)))[0])
y = limita(x, db(-1.3))
os.makedirs(os.path.join(A, "vetor"), exist_ok=True)
sf.write(saida, y.T, SR, subtype="PCM_16")
print(qual, "| final: %.1f LUFS, pico %.1f dBTP" % lufs(y))
r = lambda z, a, b: 20 * np.log10(np.sqrt((z[:, int(a * SR): int(b * SR)] ** 2).mean()) + 1e-6)
for a, b, n in ((0, 0.3, "folga"), (0.3, 2.4, "gancho"), (2.45, 2.85, "tomba"), (5, 5.45, "antes da batida"), (5.55, 8, "classico"), (8.35, 8.75, "calco"), (12.6, 13.3, "professor"), (15.2, 16.2, "2027"), (16.5, 18, "fogos")):
    print(f"{n:16s} voz {r(partes[0], a, b):6.1f}  musica {r(partes[1], a, b):6.1f}  efeitos {r(partes[2], a, b):6.1f}")
