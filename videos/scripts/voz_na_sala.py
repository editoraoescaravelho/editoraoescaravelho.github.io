#!/usr/bin/env python3
"""Põe a narração numa sala (série "Culpado ou inocente?"): tira o som de estúdio sem mexer no arquivo original.

Uso (de dentro de videos/): python3 scripts/voz_na_sala.py <voz.mp3|wav> <narracao.json> <saida.wav> [--molhado 1.0]
A distância muda por batida: "longe" (camarote, salão grande), "sala" (quem fala na sala do júri) e "perto"
(a prova, dita ao ouvido do espectador). Batida que não está em DISTANCIA usa "sala".
A reverberação é processamento de mixagem; o tom de sala por baixo é gravado (sfx/juri/sala-tom.ogg).
"""
import json, pathlib, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
SR = 48000
DISTANCIA = {"crime": "longe", "prova": "perto", "semelhanca": "perto", "virada": "sala"}
NIVEL = {"longe": 0.30, "sala": 0.19, "perto": 0.045}
def ler(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4").astype(np.float64)
def passa(x, f, tipo, ordem=2): return sosfilt(butter(ordem, f, tipo, fs=SR, output="sos"), x)
def sala(rt, pre, semente, brilho):
    """Resposta de uma sala de madeira: reflexos das paredes e cauda que escurece com o tempo (os agudos morrem antes)."""
    g = np.random.default_rng(semente); n = int(rt * 1.4 * SR); t = np.arange(n) / SR
    ruido = g.standard_normal(n); cauda = np.zeros(n)
    for lo, hi, k in ((120, 500, .95), (500, 2000, 1.0), (2000, 5000, .62), (5000, brilho, .36)):
        cauda += sosfilt(butter(2, (lo, hi), "band", fs=SR, output="sos"), ruido) * np.exp(-6.91 * t / (rt * k))
    cauda *= np.clip(t / .018, 0, 1); cauda /= np.sqrt((cauda ** 2).sum())
    ir = np.zeros(n + int(.08 * SR))
    for ms, a in zip((7.3, 11.9, 17.2, 23.8, 31.5, 41.7), (.62, -.5, .44, .36, -.3, .24)):
        ir[int((pre + ms / 1000 + g.uniform(-.0008, .0008)) * SR)] += a * .55
    p = int((pre + .02) * SR); ir[p:p + n] += cauda[:len(ir) - p]
    return ir / np.sqrt((ir ** 2).sum())
if __name__ == "__main__":
    voz, narr, saida = sys.argv[1:4]
    molhado = float(sys.argv[sys.argv.index("--molhado") + 1]) if "--molhado" in sys.argv else 1.0
    x = ler(voz); d = json.loads(pathlib.Path(narr).read_text())
    x = np.pad(x, (0, int(1.6 * SR)))
    # menos "boca no microfone": corta o grave de proximidade e um fio do brilho
    seco = passa(x, 85, "high"); seco -= .28 * passa(seco, 210, "low"); seco -= .22 * passa(seco, 7500, "high")
    alvo = np.full(len(x), NIVEL["sala"]); grande = np.zeros(len(x))
    for b in d["batidas"]:
        z = DISTANCIA.get(b["id"], "sala"); i, f = int(max(0, b["inicio"] - .12) * SR), int((b["fim"] + .12) * SR)
        alvo[i:f] = NIVEL[z]; grande[i:f] = z == "longe"
    suave = lambda v: sosfiltfilt(butter(1, 3.5, "low", fs=SR, output="sos"), v)
    alvo, grande = np.clip(suave(alvo), 0, 1) * molhado, np.clip(suave(grande), 0, 1)
    rms = lambda v: np.sqrt((v ** 2).mean()) + 1e-9
    a = fftconvolve(seco * alvo * (1 - grande), sala(.62, .010, 7, 8500))[:len(x)]
    b = fftconvolve(seco * alvo * grande, sala(1.25, .022, 11, 7000))[:len(x)]
    y = seco * (1 - .35 * np.clip(alvo, 0, .5)) + 1.9 * (a + b)
    # quem chega perto não pode ficar mais baixo: iguala o volume de cada batida ao da gravação
    ganho = np.ones(len(x))
    for q in d["batidas"]:
        i, f = int(q["inicio"] * SR), int(q["fim"] * SR); ganho[i:f] = np.clip(rms(x[i:f]) / rms(y[i:f]), .5, 2)
    y *= suave(ganho - 1) + 1; y *= rms(x) / rms(y); y /= max(1, np.abs(y).max() / .97)
    import soundfile as sf
    sf.write(saida, y, SR, subtype="PCM_24"); print(f"{saida}: {len(y)/SR:.2f} s, pico {20*np.log10(np.abs(y).max()):.1f} dB")
