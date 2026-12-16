#!/usr/bin/env python3
"""Prepara as camadas de profundidade de uma gravura (Google Flow, Image Extract) para o Remotion.

O Flow devolve um fundo (o espaço atrás das figuras reconstruído) e PNGs transparentes
recortados em volta de cada figura, sem dizer onde cada um fica. Este script:
  1. acha a posição de cada PNG sobre a gravura original (correlação com a máscara alfa);
  2. sugere a profundidade pela base da figura (quanto mais baixo o pé, mais perto) e pelo tamanho;
  3. grava cópias ampliadas 2x (Lanczos + nitidez leve) em <pasta>/2x/, porque 740 px é pouco;
  4. escreve src/camadas/<nome>.json (o manifesto que a CenaCamadas lê) e uma prévia
     <pasta>/2x/_montagem.jpg (camadas recompostas sobre o fundo, cada uma com o contorno da cor do plano).

Uso: python3 scripts/camadas.py public/historia/pelotao/camadas-comboio public/historia/pelotao/siberia-comboio-de-exilados-em-marcha-1891.jpg comboio
O fundo é o PNG/JPG com o nome contendo "fundo" (ou o maior, se nenhum tiver). Revise o "plano" no JSON se a sugestão errar.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy.signal import fftconvolve

videos = Path(__file__).resolve().parent.parent
pasta, original, nome = Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve(), sys.argv[3]

arquivos = sorted(p for p in pasta.iterdir() if p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp") and not p.name.startswith("_"))
fundo_p = next((p for p in arquivos if "fundo" in p.name.lower() or "background" in p.name.lower()), None) or max(arquivos, key=lambda p: Image.open(p).size[0] * Image.open(p).size[1])
fundo = Image.open(fundo_p)
FW, FH = fundo.size

ref = Image.open(original).convert("L").resize((FW, FH), Image.LANCZOS)
I = np.asarray(ref, dtype=np.float64) / 255.0


def localizar(img: Image.Image):
    """Posição (x, y) do recorte sobre a gravura reduzida ao tamanho do fundo (SSD com máscara, via FFT)."""
    w, h = img.size
    if (w, h) == (FW, FH):
        return 0, 0, 1.0
    rgba = img.convert("RGBA")
    T = np.asarray(rgba.convert("L"), dtype=np.float64) / 255.0
    M = (np.asarray(rgba.split()[-1], dtype=np.float64) / 255.0 > 0.5).astype(np.float64)
    Tm, Mf = (T * M)[::-1, ::-1], M[::-1, ::-1]
    s_I2 = fftconvolve(I * I, Mf, mode="valid")
    s_IT = fftconvolve(I, Tm, mode="valid")
    ssd = s_I2 - 2 * s_IT + (M * T * T).sum()
    y, x = np.unravel_index(np.argmin(ssd), ssd.shape)
    erro = float(ssd[y, x] / max(M.sum(), 1))
    return int(x), int(y), erro


saida2x = pasta / "2x"
saida2x.mkdir(exist_ok=True)


def ampliar(p: Path) -> str:
    im = Image.open(p).convert("RGBA")
    g = im.resize((im.width * 2, im.height * 2), Image.LANCZOS)
    rgb = g.convert("RGB").filter(ImageFilter.UnsharpMask(radius=1.6, percent=60, threshold=2))
    rgb.putalpha(g.split()[-1])
    destino = saida2x / (p.stem + ".png")
    rgb.save(destino, optimize=True)
    return str(destino.relative_to(videos / "public"))


camadas = []
for p in arquivos:
    if p == fundo_p:
        continue
    im = Image.open(p)
    x, y, erro = localizar(im)
    a = np.asarray(im.convert("RGBA").split()[-1])
    ys = np.nonzero(a.max(axis=1) > 128)[0]
    base = y + (int(ys.max()) if len(ys) else im.height)
    camadas.append({"src": ampliar(p), "arquivo": p.name, "x": x, "y": y, "w": im.width, "h": im.height, "base": base, "erro": round(erro, 4)})

# profundidade sugerida: base mais baixa = mais perto; empata pelo tamanho
camadas.sort(key=lambda c: (c["base"] + 0.15 * c["h"]))
n = len(camadas)
for i, c in enumerate(camadas):
    c["plano"] = "longe" if i < n / 3 else ("meio" if i < 2 * n / 3 else "frente")
camadas.sort(key=lambda c: {"longe": 0, "meio": 1, "frente": 2}[c["plano"]])

manifesto = {"nome": nome, "original": str(original.relative_to(videos / "public")), "fundo": {"src": ampliar(fundo_p), "w": FW, "h": FH}, "camadas": camadas}
destino = videos / "src" / "camadas" / f"{nome}.json"
destino.parent.mkdir(exist_ok=True)
destino.write_text(json.dumps(manifesto, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

# prévia para conferir as posições
cores = {"longe": (60, 120, 255), "meio": (240, 170, 40), "frente": (230, 40, 40)}
prev = fundo.convert("RGBA")
d = ImageDraw.Draw(prev)
for c in camadas:
    prev.alpha_composite(Image.open(pasta / c["arquivo"]).convert("RGBA"), (c["x"], c["y"]))
for c in camadas:
    d.rectangle([c["x"], c["y"], c["x"] + c["w"], c["y"] + c["h"]], outline=cores[c["plano"]], width=3)
    d.text((c["x"] + 6, c["y"] + 4), f'{c["plano"]} {c["arquivo"]} e={c["erro"]}', fill=cores[c["plano"]])
lado = Image.new("RGB", (FW * 2 + 10, FH), "white")
lado.paste(ref.convert("RGB"), (0, 0))
lado.paste(prev.convert("RGB"), (FW + 10, 0))
lado.save(saida2x / "_montagem.jpg", quality=88)
for c in camadas:
    print(f'{c["plano"]:7s} {c["arquivo"]:40s} x={c["x"]:4d} y={c["y"]:4d} {c["w"]}x{c["h"]} base={c["base"]} erro={c["erro"]}')
print("manifesto:", destino.relative_to(videos))
