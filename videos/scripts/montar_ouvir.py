#!/usr/bin/env python3
"""Monta os áudios para o Mestre ouvir. Uso (de videos/): python3 scripts/montar_ouvir.py <id> <saida.wav>
O roteiro de montagem está em src/ouvir_montagem.json: lista de falas (arquivo de voz, batida, pausa antes) e efeitos.
Voz sempre pelo voz_natural.py (força media), sem eco. "telefone": true passa a voz pela faixa de um telefone."""
import json, pathlib, subprocess, sys
import numpy as np, soundfile as sf
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from voz_natural import ler, passa, tratar, SR
R = pathlib.Path(__file__).resolve().parent.parent; A = R / "public/audio"
r = json.loads((R / "src/ouvir_montagem.json").read_text())[sys.argv[1]]; db = lambda v: 10 ** (v / 20)
rms = lambda v: np.sqrt((v[np.abs(v) > .004] ** 2).mean()) if (np.abs(v) > .004).any() else 1
vozes = {}
def voz(nome):
    if nome not in vozes:
        x = tratar(ler(A / "voz" / f"{nome}.mp3")); vozes[nome] = (x * db(-20) / rms(x), json.loads((R / "src/narracao" / f"{nome}.json").read_text()))
    return vozes[nome]
def corte(nome, b0, b1):
    """da batida b0 até a b1, pelo campo "corte" (silêncio medido no MP3 por cortes_voz.py), sem as sobras de silêncio"""
    x, d = voz(nome); B = {b["id"]: b for b in d["batidas"]}
    y = x[int(B[b0]["corte"][0] * SR):int(B[b1]["corte"][1] * SR)].copy()
    n = int(.01 * SR); e = np.sqrt(np.convolve(y ** 2, np.ones(n) / n, "same")); k = np.nonzero(e > db(-47))[0]
    y = y[max(0, k[0] - int(.03 * SR)):k[-1] + int(.09 * SR)]; f = int(.015 * SR)
    y[:f] *= np.linspace(0, 1, f); y[-3 * f:] *= np.linspace(1, 0, 3 * f); return y
faixa, t, mapa = np.zeros(int(150 * SR)), r.get("inicio", .3), []
for l in r["linha"]:
    t += l.get("pausa", .35)
    if "efeito" in l:
        y = ler(A / "sfx" / l["efeito"]); y = y / np.abs(y).max() * db(l.get("ganho", -14))
        if "ritmo" in l: # o mesmo som repetido em instantes dados
            z = np.zeros(int((max(l["ritmo"]) + 1) * SR))
            for n, k in enumerate(l["ritmo"]):
                p = int(k * SR); w = y * (.7 + .3 * ((n * 7) % 5) / 4); z[p:p + len(w)] += w[:len(z) - p]
            y = z[:int(l["dura"] * SR)] if "dura" in l else z
        nome = l["efeito"]
    else:
        y = corte(l["voz"], l["de"], l.get("ate", l["de"])) * db(l.get("ganho", 0)); nome = f'{l["voz"].split("-")[-1]}:{l["de"]}'
        if l.get("telefone"):
            g = rms(y); y = passa(passa(y, 380, "high", 3), 3100, "low", 3); y = np.tanh(y * 5) / 5; y *= g / rms(y) * db(-1.5)
    p = int(t * SR); faixa[p:p + len(y)] += y; mapa.append((round(t, 2), nome)); 
    if not l.get("junto"): t += len(y) / SR
faixa = faixa[:int((t + r.get("fim", .8)) * SR)]
if "fundo" in r: # som de sala contínuo, como na mixagem de dublagem: tapa o silêncio digital entre as falas, sem eco nenhum
    s = passa(passa(ler(A / "sfx" / r["fundo"]["efeito"]), 80, "high"), 9000, "low")[int(1.2 * SR):-int(1.6 * SR)]; n, c = len(faixa), int(1.5 * SR); w = np.sin(np.linspace(0, np.pi / 2, c)); s[:c] *= w; s[-c:] *= w[::-1]
    z = np.zeros(n + len(s))
    for p in range(0, n, len(s) - c): z[p:p + len(s)] += s[:len(z) - p]
    z = z[c // 2:c // 2 + n]; z *= rms(faixa) * db(r["fundo"].get("abaixo", -36)) / np.sqrt((z ** 2).mean()); k = int(.25 * SR); z[:k] *= np.linspace(0, 1, k); z[-2 * k:] *= np.linspace(1, 0, 2 * k); faixa = faixa + z
tmp = "/tmp/ouvir.wav"; sf.write(tmp, faixa / max(1, np.abs(faixa).max()), SR, subtype="PCM_24")
m = subprocess.run(["ffmpeg", "-i", tmp, "-af", "loudnorm=I=-14:TP=-1.2:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
g = -12.9 - float(json.loads(m[m.rindex("{"):])["input_i"])
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-af", f"volume={g}dB,alimiter=limit={db(-1.4):.4f}:attack=2:release=60:level=0", sys.argv[2]], check=True)
print(sys.argv[1], f"{len(faixa)/SR:.1f} s"); [print("  ", *x) for x in mapa]
