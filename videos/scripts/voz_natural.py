#!/usr/bin/env python3
"""Descola a narração do microfone SEM eco nem ambiente (pedido do Mestre, 29/12/2026).

Uso (de dentro de videos/): python3 scripts/voz_natural.py <voz> <saida.wav> [--forca leve|media]
O que denuncia a voz colada é o timbre: grave engordado pela proximidade, um buraco no médio (700 Hz a 5 kHz) e brilho
sobrando acima de 5 kHz. A receita faz o contrário: menos grave, mais médio, menos agudo, e segura os "s".
Só equalização e de-esser. Nenhuma reverberação. O arquivo original não é alterado.
"""
import subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, lfilter
SR = 48000
def ler(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4").astype(np.float64)
def passa(x, f, tipo, ordem=2): return sosfilt(butter(ordem, f, tipo, fs=SR, output="sos"), x)
def sino(x, f, g, q):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; al = np.sin(w) / (2 * q); c = np.cos(w)
    b = np.array([1 + al * A, -2 * c, 1 - al * A]); a = np.array([1 + al / A, -2 * c, 1 - al / A]); return lfilter(b / a[0], a / a[0], x)
def prateleira(x, f, g, alta, s=.7):
    A = 10 ** (g / 40); w = 2 * np.pi * f / SR; c = np.cos(w); k = 1 if alta else -1
    al = np.sin(w) / 2 * np.sqrt((A + 1 / A) * (1 / s - 1) + 2); r = 2 * np.sqrt(A) * al
    b = np.array([A * ((A + 1) + k * (A - 1) * c + r), -2 * k * A * ((A - 1) + k * (A + 1) * c), A * ((A + 1) + k * (A - 1) * c - r)])
    a = np.array([(A + 1) - k * (A - 1) * c + r, 2 * k * ((A - 1) - k * (A + 1) * c), (A + 1) - k * (A - 1) * c - r]); return lfilter(b / a[0], a / a[0], x)
#          grave, médio, presença, agudo (dB)
FORCAS = {"leve": (-2.5, 3.2, 2.2, -4.0), "media": (-5.0, 4.6, 3.0, -6.5)}
def tratar(x, forca="media"):
    gr, me, pr, ag = FORCAS[forca]
    y = passa(x, 70, "high")
    y = prateleira(y, 170, gr, False)                            # desfaz a proximidade
    y = sino(y, 1150, me, .75); y = sino(y, 2500, pr, .9)        # enche o médio
    y = prateleira(y, 6000, ag, True)                            # tira o brilho de estúdio
    # de-esser: só baixa a faixa dos "s" quando ela salta acima da voz
    s = sosfiltfilt(butter(2, (4800, 9500), "band", fs=SR, output="sos"), y); suave = lambda v, f: sosfiltfilt(butter(1, f, "low", fs=SR, output="sos"), v)
    es, ey = np.sqrt(suave(s ** 2, 60).clip(1e-12)), np.sqrt(suave(y ** 2, 8).clip(1e-12))
    y = y - s * (1 - suave(np.clip(.34 * ey / es, .45, 1), 80).clip(.45, 1))
    rms = lambda v: np.sqrt((v ** 2).mean()) + 1e-9
    y *= rms(x) / rms(y); return y / max(1, np.abs(y).max() / .97)
if __name__ == "__main__":
    import soundfile as sf
    forca = sys.argv[sys.argv.index("--forca") + 1] if "--forca" in sys.argv else "media"
    y = tratar(ler(sys.argv[1]), forca); sf.write(sys.argv[2], y, SR, subtype="PCM_24"); print(forca, f"{len(y)/SR:.2f} s, pico {20*np.log10(np.abs(y).max()):.1f} dB")
