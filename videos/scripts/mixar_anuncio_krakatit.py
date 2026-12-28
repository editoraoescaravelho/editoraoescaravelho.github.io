#!/usr/bin/env python3
"""Mixagem final do anúncio de Krakatit: voz + música cortada + efeitos, em -14 LUFS e pico de até -1 dBTP.
Rodar numa pasta de trabalho, nesta ordem (precisa de numpy, scipy, librosa e soundfile):
  montar_trilha_krakatit.py <gemini-25.mp3> corte.wav --explode 4.97 --fim 30.5 --acorde 1.4415
  mix_efeitos_krakatit.py 1.3 1.7
  mixar_anuncio_krakatit.py            -> videos/public/audio/anuncios/krakatit.wav
Os tempos dos efeitos são os do objeto T de src/anuncios/krakatit/filme.ts (tempo da cena): mudou lá, muda aqui.
A voz entra sem tratamento (só ganho). Os respiros caem em silêncio da gravação; o de "explode | sozinho" cai entre a vogal e o "s"."""
import json, os, re, subprocess
import librosa, numpy as np, soundfile as sf
from scipy.signal import resample_poly

SR = 48000
V = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
A = os.path.join(V, "public", "audio")
FOLGA, PAUSA = 0.3, 0.7885  # iguais às de filme.ts
RESPIROS = [(-1, FOLGA), (4.2, 0.35), (4.893, PAUSA), (20.58, 0.45)]
no_video = lambda t: FOLGA + (t if t <= 4.95 else t + PAUSA if t >= 7.4 else 4.95 + (t - 4.95) * (2.45 + PAUSA) / 2.45)  # tempo da cena -> segundo do vídeo
filme = lambda t: t + sum(s for e, s in RESPIROS if t > e)
db = lambda g: 10 ** (g / 20)

mu = sf.read("musica.wav")[0].T
fx = sf.read("efeitos.wav")[0].T.copy()
N = mu.shape[1]


def poe(arq, t, pico, at=0.0, ate=None):
    y, _ = librosa.load(os.path.join(A, "sfx", arq), sr=SR)
    y = y[int(at * SR): int(ate * SR) if ate else None].copy()
    k, l = int(0.003 * SR), min(len(y), int(0.04 * SR))
    y[:k] *= np.linspace(0, 1, k)
    y[-l:] *= np.linspace(1, 0, l)
    y *= db(pico) / np.abs(y).max()
    i = int(no_video(t) * SR)
    n = min(len(y), N - i)
    fx[:, i: i + n] += y[:n]


def poe_no_pico(arq, t, pico, **k):
    """O pico do som cai no tempo t (o golpe visível)."""
    y, _ = librosa.load(os.path.join(A, "sfx", arq), sr=SR)
    poe(arq, t - np.abs(y).argmax() / SR, pico, **k)


gelo = [f"doc/gelo-estala-{i}.ogg" for i in (1, 2, 3)]
for i, t in enumerate([8.62, 8.78, 8.98, 9.12, 9.26, 9.42, 9.56]):  # cada caco encaixa
    poe_no_pico(gelo[i % 3], t, -21)
poe_no_pico("anuncio/ceramica-1.ogg", 10.74, -8)  # a tampa pousa
poe("anuncio/bfh1_rock_breaking_02.ogg", 11.64, -6)  # Praga racha
poe("anuncio/bfh1_rock_falling_03.ogg", 11.85, -11)
poe_no_pico("sopro/whoosh-03.wav", 13.45, -19)  # mergulho no pote
poe_no_pico("papel/cloth1.ogg", 16.8, -19)  # o pote é levado
poe_no_pico("sopro/whoosh-05.wav", 17.56, -20)  # a noite fecha
for i, t in enumerate((18.08, 18.31, 18.53)):  # chegam os três
    poe_no_pico(f"passos/footstep_concrete_00{i}.ogg", t, -17)
poe_no_pico("sopro/whoosh-08.wav", 21.42, -15)  # o feixe varre a tela
poe_no_pico("papel/bookPlace1.ogg", 21.86, -12)  # pedestal
for i, e in enumerate((0, 0.07, 0.17, 0.23, 0.33, 0.41)):  # o frasco se fecha
    poe_no_pico(gelo[(i + 1) % 3], 21.95 + e + 0.24, -20)
poe_no_pico("papel/bookOpen.ogg", 23.2, -14)  # a capa vira livro
poe_no_pico("papel/bookPlace2.ogg", 23.84, -11)
poe_no_pico("sopro/whoosh-01.wav", 27.62, -22)  # a rolha vem
poe_no_pico("anuncio/ceramica-3.ogg", 27.97, -9)  # e encaixa no acorde final: a capa está montada

# voz: trechos nos seus lugares
bruta, _ = librosa.load(os.path.join(A, "voz", "anuncio-krakatit.mp3"), sr=SR)
voz = np.zeros(N)
cortes = [0.0] + [e for e, _ in RESPIROS if e > 0] + [len(bruta) / SR]
for a, b in zip(cortes, cortes[1:]):
    y = bruta[int(a * SR): int(b * SR)].copy()
    if a: y[:480] *= np.linspace(0, 1, 480)  # 10 ms, sem estalo no corte
    if b < cortes[-1]: y[-960:] *= np.linspace(1, 0, 960)
    i = int(filme(a + 1e-4) * SR)
    voz[i: i + len(y)] += y[: N - i]

# a música cede 9 dB sob a fala (menos no golpe da orquestra) e volta cheia nas pausas
pal = json.load(open(os.path.join(V, "src", "narracao", "anuncio-krakatit.json")))["palavras"]
tt = np.arange(N) / SR
h = int(0.02 * SR)
rms = np.sqrt(np.convolve(voz**2, np.ones(h) / h, "same"))
fala = (rms > 0.006).astype(float)
i = np.where(fala > 0)[0]
for p, q in zip(i, i[1:]):  # não solta entre uma palavra e outra
    if 1 < q - p < 0.34 * SR:
        fala[p:q] = 1
fala[(tt > 4.9) & (tt < 5.35)] = 0
fala[(tt > 6.22) & (tt < 7.15)] = 1.5  # "sozinho" é dito baixinho e a orquestra ainda está alta: cede mais
passo = SR // 200
env, g = np.zeros(len(fala[::passo])), 0.0
for j, v in enumerate(fala[::passo]):
    g += (v - g) * (1 - np.exp(-1 / (200 * (0.05 if v > g else 0.22))))
    env[j] = g
duck = db(-9 * np.interp(tt, np.arange(len(env)) * passo / SR, env))


def lufs(x):
    sf.write("_m.wav", x.T, SR, subtype="FLOAT")
    e = subprocess.run(["ffmpeg", "-nostats", "-i", "_m.wav", "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    s = e[e.rindex("Summary"):]
    return float(re.search(r"I:\s+(-?[\d.]+)", s)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", s)[1])


def limita(x, teto):
    """Limitador com antecipação de 4 ms, medido em 4x (pico verdadeiro)."""
    e = np.abs(resample_poly(x, 4, 1, axis=1)).reshape(2, N, 4).max((0, 2))
    w = int(0.004 * SR)
    m = np.maximum.reduceat(e, np.arange(0, N, w))
    m = np.maximum(m, np.maximum(np.r_[m[1:], 0], np.r_[0, m[:-1]])).repeat(w)[:N]
    g = np.minimum(1, teto / np.maximum(m, 1e-6))
    k = np.hanning(2 * w + 1)
    return x * np.minimum(g, np.convolve(np.pad(g, w, "edge"), k / k.sum(), "valid"))


v2 = np.vstack([voz, voz])
sf.write("voz.wav", voz, SR)  # só para conferir os cortes
gv = db(-15.2 - lufs(v2)[0])  # voz bem à frente
x = v2 * gv + mu * duck * db(-3) + fx * db(-1.5)
for _ in range(4):  # chega em -14 LUFS com o teto fechado
    y = limita(x, db(-1.3))
    l, p = lufs(y)
    x = x * db(-14 - l)
y = limita(x, db(-1.3))
os.makedirs(os.path.join(A, "anuncios"), exist_ok=True)
sf.write(os.path.join(A, "anuncios", "krakatit.wav"), y.T, SR, subtype="PCM_16")
print("final: %.1f LUFS, pico %.1f dBTP" % lufs(y), "| ganho da voz %.1f dB" % (20 * np.log10(gv)))
r = lambda z, a, b: 20 * np.log10(np.sqrt((z[..., int(a * SR): int(b * SR)] ** 2).mean()) + 1e-6)
for a, b, n in ((0.0, 0.3, "folga"), (0.4, 2.1, "terca e sexta"), (4.35, 4.9, "silencio"), (4.97, 5.5, "explode"), (5.55, 6.3, "so a explosao"), (6.35, 7.0, "sozinho"), (7.1, 8.5, "ninguem"), (20.1, 21.7, "so ele"), (25.1, 27, "escritor"), (27.2, 28.7, "amostra"), (29.05, 29.8, "acorde")):
    print(f"{n:14s} voz {r(voz * gv, a, b):6.1f}  musica {r(mu * duck * db(-3), a, b):6.1f}  efeitos {r(fx * db(-1.5), a, b):6.1f}")
