#!/usr/bin/env python3
"""Marca em src/narracao/<id>.json onde cortar cada fala: "corte": [início, fim] no meio do silêncio de verdade, medido no MP3.

Uso (de dentro de videos/):  python3 scripts/cortes_voz.py <id> [<id> ...]
"inicio" e "fim" das batidas são da voz (tempos do ElevenLabs); "corte" é a tesoura para montar diálogo sem comer sílaba.
"""
import json
import pathlib
import subprocess
import sys

import numpy as np

raiz = pathlib.Path(__file__).resolve().parent.parent
SR, PASSO = 22050, 110
for ident in sys.argv[1:]:
    arq = raiz / "src" / "narracao" / f"{ident}.json"
    d = json.loads(arq.read_text())
    pcm = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(raiz / "public" / d["arquivo"]), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    y = np.frombuffer(pcm, dtype=np.float32)
    e = np.array([np.sqrt(np.mean(y[i:i + 512] ** 2)) for i in range(0, max(1, len(y) - 512), PASSO)])
    t = np.arange(len(e)) * PASSO / SR
    mudo = e < 0.03 * e.max()
    B = d["batidas"]
    meios = []
    for a, b in zip(B, B[1:]):
        melhor, s = (0.0, (a["fim"] + b["inicio"]) / 2), None
        janela = np.where((t > a["fim"] - 0.45) & (t < b["inicio"] + 0.35))[0]
        for i in list(janela) + [None]:
            if i is not None and mudo[i]:
                s = t[i] if s is None else s
                f = t[i]
            elif s is not None:
                melhor = max(melhor, (f - s, (s + f) / 2))
                s = None
        meios.append(melhor)
        if melhor[0] < 0.1:
            print(f"AVISO {ident}: só {melhor[0]:.2f} s de silêncio entre {a['id']} e {b['id']}", file=sys.stderr)
    pontos = [0.0] + [round(float(m), 3) for _, m in meios] + [d["duracao"]]
    for b, i, f in zip(B, pontos, pontos[1:]):
        b["corte"] = [i, f]
    arq.write_text(json.dumps(d, ensure_ascii=False, indent=1) + "\n")
    print(ident, "ok, menor silêncio", round(min((s for s, _ in meios), default=0), 2), "s")
