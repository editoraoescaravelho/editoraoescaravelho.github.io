#!/usr/bin/env python3
"""Som do episódio 1 de "Culpado ou inocente?" (Bentinho). Uso (de videos/): python3 scripts/mixar_reu_bentinho.py <saida.wav> [--forca leve|media]
Tempos em segundos do vídeo (58 s), presos a src/narracao/reu-bentinho-video.json. Mudou um tempo na imagem, muda aqui.
Trilha: gemini-26, 90 bpm; toda emenda cai em batida (0,2 + 0,6667·k na faixa).
"""
import json, pathlib, subprocess, sys
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from voz_natural import ler, passa, tratar, SR
R = pathlib.Path(__file__).resolve().parent.parent; A = R / "public/audio"
DUR = 58.0; N = int(DUR * SR); B = 2 / 3; db = lambda v: 10 ** (v / 20)
forca = sys.argv[sys.argv.index("--forca") + 1] if "--forca" in sys.argv else "media"
# sem eco em nada: nem na voz, nem nos efeitos, nem na música (Mestre, 29/12/2026)
voz = tratar(ler(A / "voz/reu-bentinho-montada.wav"), forca)
voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
def stereo(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4").reshape(-1, 2).astype(np.float64)
M = stereo(A / "musica/gemini/gemini-26-choro-tribunal-rio.mp3")
mus = np.zeros((N + 4 * SR, 2)); ant = .018
# (entra no vídeo, sai do vídeo, ponto da faixa, para: a nota morre em 0,22 s)
TRECHOS = [
    (0.0, 10.02, .18, False),               # violão sozinho; o fagote entra em "O réu"
    (10.02, 10.02 + 4 * B, 10.2 - 4 * B, False),
    (10.02 + 4 * B, 24.02, 10.2, False),    # grupo inteiro em "Acusação"
    (24.02, 24.02 + 11 * B, 64.2, True),    # trecho terno em "Defesa"; para antes da prova
    (35.60, 35.60 + 7 * B, .2, True),       # o motivo volta sozinho: o retrato
    (44.36, 44.36 + 6.5 * B, 85.533, True), # "Bentinho estava lá"; corta antes de "um advogado"
    (51.08, 58.0, 96.2, False),             # voto; o último acorde fica no ar em 55,88 s
]
for i, o, s, corta in TRECHOS:
    sai = .22 if corta else 2 * ant
    a, b = int((s - ant) * SR), int((s + o - i + sai - ant) * SR); t = M[a:b].copy(); f = int(2 * ant * SR); g = int(sai * SR)
    r = np.sin(np.linspace(0, np.pi / 2, f)) ** 2
    if i > 0: t[:f] *= r[:, None]
    t[-g:] *= np.cos(np.linspace(0, np.pi / 2, g))[:, None] ** 2
    p = int((i - ant) * SR); q = max(0, -p); t = t[q:]; p = max(0, p)
    mus[p:p + len(t)] += t[:len(mus) - p]
mus = mus[:N]
# a música cede sob a voz e respira entre as falas
env = np.sqrt(sosfiltfilt(butter(1, 6, "low", fs=SR, output="sos"), voz ** 2).clip(0)); falando = np.clip(env / (np.percentile(env, 90) * .22), 0, 1)
falando = sosfiltfilt(butter(1, 1.6, "low", fs=SR, output="sos"), falando).clip(0, 1)
rms = lambda v: np.sqrt((v ** 2).mean())
v_ref = rms(voz[np.abs(voz) > .01]); mus *= v_ref / rms(mus) * db(-6.5)
mus *= db(-6.5 * falando)[:, None]
fade = np.ones(N); f = int(.35 * SR); fade[-f:] = np.linspace(1, 0, f)
# efeitos gravados (CC0), secos
FX = np.zeros((N + 3 * SR, 2))
def fx(arq, t, ganho, pan=0.0, passo=1.0, corte=None, dur=None, sobe=0.0):
    x = ler(A / "sfx" / arq)
    if passo != 1: x = np.interp(np.arange(0, len(x) - 1, passo), np.arange(len(x)), x)
    if dur: x = np.tile(x, int(dur * SR / len(x)) + 1)[:int(dur * SR)]
    if corte: x = passa(x, corte, "low")
    if sobe:
        n = int(sobe * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    y = x / (np.abs(x).max() + 1e-9) * db(ganho); p = int(t * SR); y = y[:max(0, len(FX) - p)]
    FX[p:p + len(y), 0] += y * np.sqrt((1 - pan) / 2) * 1.414; FX[p:p + len(y), 1] += y * np.sqrt((1 + pan) / 2) * 1.414
def martelo(t, g=-7): fx("juri/wood_hammer_01.ogg", t, g, 0, .72); fx("juri/wood_hit_02.ogg", t, g - 4, 0, .62)
fx("papel/cloth1.ogg", 3.70, -11, -.4, .45); fx("papel/cloth2.ogg", 3.86, -12, .4, .5)   # cortina
martelo(4.12)                                                      # abre a sessão
fx("madeira/creak2.ogg", 6.55, -13, .1, .85)                       # senta na cadeira
fx("papel/cloth1.ogg", 9.45, -13, .2, .6)                          # pano sobre a prova
martelo(12.36)
fx("juri/sfx100v2_loop_water_01.ogg", 14.8, -15, 0, .8, 3200, 9.2, 1.2)   # mar
fx("juri/paper_01.ogg", 16.74, -9, -.5); fx("juri/paper_03.ogg", 17.80, -11, .1); fx("juri/paper_01.ogg", 19.02, -11, .4, 1.12)
martelo(24.02)
fx("juri/dishes_01.ogg", 27.22, -14, -.3); fx("juri/dishes_03.ogg", 29.84, -10, .25)
fx("papel/bookFlip2.ogg", 33.86, -7, .1, .9)                       # abre no capítulo 83
fx("madeira/creak1.ogg", 36.2, -16, -.2)                           # retrato na parede
fx("doc/pena.ogg", 46.4, -11, .3, 1.0, None, 2.29, .06)            # a pena escreve e para com a música
martelo(50.60)
FX = FX[:N]
mix = np.stack([voz, voz], 1) * db(1.2) + mus + FX * (v_ref / .1)
mix *= fade[:, None]
bruto = pathlib.Path("/tmp/reu-bruto.wav"); sf.write(bruto, mix / max(1, np.abs(mix).max()), SR, subtype="PCM_24")
med = subprocess.run(["ffmpeg", "-i", str(bruto), "-af", "loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(med[med.rindex("{"):])
g = -14 - float(j["input_i"])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(bruto), "-af", f"volume={g}dB,aresample=192000,alimiter=limit={db(-1.4):.4f}:attack=2:release=60:level=0,aresample={SR}", "-c:a", "pcm_s24le", sys.argv[1]], check=True)
print("ganho", round(g, 1)); np.savez("/tmp/reu-partes.npz", voz=voz[::48], mus=mus[::48, 0], fx=(FX * (v_ref / .1))[::48, 0])
