#!/usr/bin/env python3
"""Som de um episódio de "Identidade protegida": a voz montada fica intocada; música e efeitos entram por baixo, sem eco.
uso: python3 mixar.py a-visita   (precisa de numpy, scipy e soundfile; receita em RECEITAS, tempos em segundos do vídeo)"""
import sys, numpy as np, soundfile as sf, subprocess, io
from pathlib import Path
V = Path(__file__).resolve().parents[2]; A = V / "public/audio"; SR = 48000
RECEITAS = {"a-visita": dict(
    # arquivo, começo no arquivo, entra, sai, curva de volume [(tempo, dB)], relativo à voz (dB RMS)
    camadas=[
        dict(arq="musica/gemini/gemini-27-viola-harmonio-visita.mp3", de=29.8, entra=45.0, sai=59.5, nivel=-18, curva=[(45.0, -60), (46.2, 0), (52.3, 0), (53.3, 6), (59.2, 6), (59.5, -60)]),
        dict(arq="sfx/fogo/lareira.ogg", de=1.0, entra=4.7, sai=13.2, nivel=-23, curva=[(4.7, -40), (5.4, 0), (12.6, 0), (13.2, -60)]),
        dict(arq="sfx/fogo/lareira.ogg", de=8.0, entra=22.0, sai=29.3, nivel=-17, curva=[(22.0, -40), (22.7, 0), (24.4, 0), (24.8, 4), (25.6, 1), (28.6, 0), (29.3, -60)]),
        dict(arq="sfx/fogo/lareira.ogg", de=16.0, entra=52.3, sai=63.4, nivel=-23, curva=[(52.3, -20), (52.7, 0), (62.8, 0), (63.4, -60)]),
    ],
    # arquivo, instante, pico em relação ao RMS da voz (dB)
    toques=[("sfx/papel/cloth1.ogg", 1.02, -8), ("sfx/ouvir/wood_cracking_*.ogg", 3.35, -12), ("sfx/papel/cloth1.ogg", 16.6, -15), ("sfx/madeira/creak2.ogg", 40.3, -17), ("sfx/papel/cloth1.ogg", 53.05, -7), ("sfx/papel/cloth1.ogg", 65.4, -14), ("sfx/ouvir/wood_cracking_*.ogg", 70.95, -10)])}
def le(p):
    x = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout; return np.frombuffer(x, np.float32).reshape(-1, 2).astype(float)
db = lambda v: 10 ** (np.asarray(v) / 20)
def rms(x): q = SR // 20; e = np.sqrt((x[:len(x) // q * q].reshape(-1, q, x.shape[1]) ** 2).mean((1, 2))); return np.sqrt((e[e > np.percentile(e, 55)] ** 2).mean())
def main(ep):
    r = RECEITAS[ep]; voz = le(A / f"depoimento/{ep}-voz.wav"); R = rms(voz); fundo = np.zeros_like(voz); print(f"voz: {20 * np.log10(R):.1f} dB RMS, pico {20 * np.log10(abs(voz).max()):.1f}")
    for c in r["camadas"]:
        x = le(A / c["arq"]); n = int((c["sai"] - c["entra"]) * SR); x = x[int(c["de"] * SR):][:n]; i = int(c["entra"] * SR); t = c["entra"] + np.arange(len(x)) / SR; g = db(np.interp(t, *zip(*c["curva"]))) * R * db(c["nivel"]) / rms(x); fundo[i:i + len(x)] += x * g[:, None]; print(f'{c["arq"]}: {len(x) / SR:.1f} s')
    for arq, em, pico in r["toques"]:
        p = sorted(A.glob(arq))[0]; x = le(p)[:int(1.4 * SR)]; x = x * R * db(pico) / abs(x).max() * 1.0; k = min(len(x), SR // 20); x[-k:] *= np.linspace(1, 0, k)[:, None]; i = int(em * SR); x = x[:len(fundo) - i]; fundo[i:i + len(x)] += x
    s = voz + fundo; pk = abs(s).max(); print(f"pico final {20 * np.log10(pk):.1f} dB"); s = s * min(1, db(-1) / pk); sf.write(A / f"depoimento/{ep}.wav", s, SR, subtype="PCM_16")
    for a, b in [(5.5, 12.5), (22.8, 24.0), (24.5, 25.3), (46.5, 49), (53.5, 59)]: v, f = voz[int(a * SR):int(b * SR)], fundo[int(a * SR):int(b * SR)]; print(f"{a}-{b}: voz {20 * np.log10(rms(v)):.1f}, fundo {20 * np.log10(rms(f)):.1f}")
main(sys.argv[1])
