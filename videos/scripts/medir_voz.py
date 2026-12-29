#!/usr/bin/env python3
"""Reprova voz gravada em sala ou com microfone ruim ANTES de escalar ou mandar para o Mestre.

Uso (de dentro de videos/): python3 scripts/medir_voz.py <arquivo.mp3> [...]   (mede o arquivo CRU do ElevenLabs)
Nasceu do Fernando (29/12/2026): a voz dele já vem do ElevenLabs com som de sala e sem agudo, passou pela peneira do modelo
que ouve áudio, e o Mestre ouviu na hora ("eco", "microfone de celular"). Três medidas:
  pausa  nível do silêncio entre as palavras em relação à fala (som de sala e ruído): tem que ficar abaixo de -65 dB
  resto  quanto sobra do som 120 a 220 ms depois que a palavra acaba (eco): abaixo de -26,5 dB
  agudo  8 a 12 kHz em relação a 300-1000 Hz (microfone abafado ou áudio comprimido): acima de -32 dB
Limites apertados em 29/12 à tarde: com -50 e -36 o Danilo passava, e o Mestre ouviu "muito baixa qualidade, parece que gravei eu
mesmo". Régua de voz boa: Jacob L. e Marcelo Santoro (pausa perto de -80, agudo entre -22 e -24).
  grave  70 a 200 Hz em relação a 300-1000 Hz (voz embolada): abaixo de +10 dB
Ouvido do Mestre em 29/12, 16h21, com quatro vozes: Eduardo J. e Matheus boas; Wanderson "com eco" (resto -25,8); Moisés "baixa
qualidade" (grave +13). Os limites de resto e grave vêm daí.
Precisa de uns 10 s de fala com pausas. Medida não julga interpretação nem sotaque.
"""
import sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfiltfilt
sys.path.insert(0, str(Path(__file__).parent))
from voz_natural import SR, ler, timbre
def envelope(x, lo, hi):
    y = sosfiltfilt(butter(3, (lo, hi), "band", fs=SR, output="sos"), x); h = SR // 200; n = len(y) // h
    return 10 * np.log10(np.convolve((y[:n * h].reshape(n, h) ** 2).mean(1), np.ones(3) / 3, "same") + 1e-12)
def medir(x):
    resto = []
    for lo, hi in ((400, 800), (800, 1600), (1600, 3200), (3200, 6000)):
        e = envelope(x, lo, hi); alto = np.percentile(e, 90); i = 1
        while i < len(e) - 60:
            if e[i] > alto - 8 and e[i - 1] <= e[i] >= e[i + 1] and (e[i + 8:i + 56] < e[i] - 3).all() and e[i + 30:i + 56].max() < e[i] - 12:
                resto.append(e[i + 24:i + 44].mean() - e[i]); i += 40
            i += 1
    e = envelope(x, 100, 8000)
    return {"pausa": np.percentile(e, 4) - np.percentile(e, 90), "resto": float(np.median(resto)) if resto else 0.0, "agudo": timbre(x)[4], "grave": timbre(x)[0]}
if __name__ == "__main__":
    falhou = 0
    for arq in sys.argv[1:]:
        m = medir(ler(arq)); erros = [k for k, ruim in (("pausa", m["pausa"] > -65), ("resto", m["resto"] > -26.5), ("agudo", m["agudo"] < -32), ("grave", m["grave"] > 10)) if ruim]; falhou |= bool(erros)
        print(f"{'REPROVA' if erros else 'passa  '} {Path(arq).name:32s} pausa {m['pausa']:6.1f}  resto {m['resto']:6.1f}  agudo {m['agudo']:6.1f}  grave {m['grave']:5.1f} dB  {' '.join(erros)}")
    sys.exit(falhou)
