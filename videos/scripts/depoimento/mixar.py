#!/usr/bin/env python3
"""Som de um episódio de "Identidade protegida": a voz montada fica intocada; música e efeitos entram por baixo, sem eco.
uso: python3 mixar.py a-visita   (precisa de numpy, scipy e soundfile; receita em RECEITAS, tempos em segundos do vídeo)"""
import sys, re, json, numpy as np, soundfile as sf, subprocess, io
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
    toques=[("sfx/papel/cloth1.ogg", 1.02, -8), ("sfx/ouvir/wood_cracking_*.ogg", 3.35, -12), ("sfx/papel/cloth1.ogg", 16.6, -15), ("sfx/madeira/creak2.ogg", 40.3, -17), ("sfx/papel/cloth1.ogg", 53.05, -7), ("sfx/papel/cloth1.ogg", 65.4, -14), ("sfx/ouvir/wood_cracking_*.ogg", 70.95, -10)],
    confere=[(5.5, 12.5), (22.8, 24.0), (24.5, 25.3), (46.5, 49), (53.5, 59)]),
  "o-almoco": dict(
    # o violoncelo entra quando ele fecha os olhos, cresce até o dinheiro e some em "lepra por lá": o agradecimento do filho fica no silêncio
    camadas=[
        dict(arq="musica/gemini/gemini-04-violoncelo-drone-reflexao.mp3", de=0.0, entra=20.6, sai="lepra.15+0.48", nivel=-19, curva=[(20.6, -50), (22.4, 0), (33.6, 0), (34.5, 3), (41.8, 3), (42.2, 0), ("viagem.9-0.3", 0), ("lepra.8", 3), ("lepra.15", 4), ("lepra.15+0.48", -60)]),
        dict(arq="sfx/juri/sfx100v2_loop_water_01.ogg", de=0.6, entra=42.62, sai=44.35, nivel=-17, curva=[(42.62, -40), (42.8, 0), (43.8, 2), (44.35, -50)]),
    ],
    toques=[("sfx/papel/cloth1.ogg", 1.0, -10), ("sfx/papel/cloth1.ogg", 3.45, -14), ("sfx/ouvir/wood_cracking_*.ogg", 3.75, -14), ("sfx/papel/cloth1.ogg", 9.2, -16), ("sfx/juri/dishes_03.ogg", 10.25, -12), ("sfx/juri/dishes_01.ogg", 13.95, -13), ("sfx/juri/dishes_03.ogg", 15.25, -9), ("sfx/juri/dishes_01.ogg", 16.2, -10), ("sfx/juri/dishes_03.ogg", 18.2, -12),
            ("sfx/papel/cloth1.ogg", 21.3, -13), ("sfx/madeira/creak2.ogg", 26.75, -16), ("sfx/juri/dishes_01.ogg", 34.05, -9), ("sfx/anuncio/ceramica-1.ogg", 42.15, -16),
            ("sfx/juri/paper_01.ogg", "viagem.11+0.4", -9), ("sfx/juri/paper_03.ogg", "lepra.5f-1.1", -14), ("sfx/juri/paper_01.ogg", "lepra.5f-0.05", -10), ("sfx/juri/paper_03.ogg", "lepra.8-0.05", -14), ("sfx/juri/paper_03.ogg", "lepra.13+0.18", -6), ("sfx/papel/cloth1.ogg", "lepra.15-0.12", -14), ("sfx/ouvir/wood_cracking_*.ogg", "assina.0-0.13", -10)],
    confere=[(15, 18), (24, 26.5), (31, 33.4), (36, 42), (42.7, 44), ("lepra.2", "lepra.15")])}
def le(p):
    x = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout; return np.frombuffer(x, np.float32).reshape(-1, 2).astype(float)
db = lambda v: 10 ** (np.asarray(v) / 20)
def rms(x): q = SR // 20; e = np.sqrt((x[:len(x) // q * q].reshape(-1, q, x.shape[1]) ** 2).mean((1, 2))); return np.sqrt((e[e > np.percentile(e, 55)] ** 2).mean())
def preso(T, x):
    """"lepra.13f+0.2" = fim da 14ª palavra da batida "lepra", mais 0,2 s (o mesmo que src/depoimento/tempo.ts)"""
    if isinstance(x, (list, tuple)): return [preso(T, v) for v in x]
    if isinstance(x, dict): return {k: preso(T, v) for k, v in x.items()}
    m = re.fullmatch(r"([a-z]+)\.(\d+)(f?)([+-][\d.]+)?", x) if isinstance(x, str) else None
    if not m: return x
    b = next(q for q in T["batidas"] if q["id"] == m[1]); p = T["palavras"][b["de"] + int(m[2])]; return p["fim" if m[3] else "em"] + float(m[4] or 0)
def main(ep):
    r = preso(json.loads((V / f"src/depoimento/tempos/{ep}.json").read_text()), RECEITAS[ep]); voz = le(A / f"depoimento/{ep}-voz.wav"); R = rms(voz); fundo = np.zeros_like(voz); print(f"voz: {20 * np.log10(R):.1f} dB RMS, pico {20 * np.log10(abs(voz).max()):.1f}")
    for c in r["camadas"]:
        x = le(A / c["arq"]); n = int((c["sai"] - c["entra"]) * SR); x = x[int(c["de"] * SR):][:n]; i = int(c["entra"] * SR); t = c["entra"] + np.arange(len(x)) / SR; g = db(np.interp(t, *zip(*c["curva"]))) * R * db(c["nivel"]) / rms(x); fundo[i:i + len(x)] += x * g[:, None]; print(f'{c["arq"]}: {len(x) / SR:.1f} s')
    for arq, em, pico in r["toques"]:
        p = sorted(A.glob(arq))[0]; x = le(p)[:int(1.4 * SR)]; x = x * R * db(pico) / abs(x).max() * 1.0; k = min(len(x), SR // 20); x[-k:] *= np.linspace(1, 0, k)[:, None]; i = int(em * SR); x = x[:len(fundo) - i]; fundo[i:i + len(x)] += x
    s = voz + fundo; pk = abs(s).max(); print(f"pico final {20 * np.log10(pk):.1f} dB"); s = s * min(1, db(-1) / pk); sf.write(A / f"depoimento/{ep}.wav", s, SR, subtype="PCM_16")
    for a, b in r["confere"]: v, f = voz[int(a * SR):int(b * SR)], fundo[int(a * SR):int(b * SR)]; print(f"{a}-{b}: voz {20 * np.log10(rms(v)):.1f}, fundo {20 * np.log10(rms(f)):.1f}")
main(sys.argv[1])
