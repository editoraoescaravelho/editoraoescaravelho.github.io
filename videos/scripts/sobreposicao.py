#!/usr/bin/env python3
"""Checagem de sobreposição: nenhum ornamento (gravura, carimbo, ramo, logo, retrato) em cima de texto,
nem do texto de fundo esmaecido. Regra do Mestre, 07/12/2026.

Renderiza o painel do post (Still `Post-<id>`) três vezes com a prop `ocultar` (src/carrossel/checagem.tsx):
  A = sem ornamentos, B = sem texto, C = sem nada.
Texto = pixels que mudam entre A e C; ornamento = pixels que mudam entre B e C.
Falha se as duas áreas se cruzam (com uma folga de alguns pixels em volta do texto).

Uso (de dentro de videos/): CHROMIUM=<chromium> python3 scripts/sobreposicao.py <post-id> [...] | --fila 10,11,48
Grava out/sobreposicao/<id>.png (vermelho = cruzamento, azul = texto, amarelo = ornamento) e sai com código 1 se achar algo.
Também é chamada por fatiar_carrossel.py (--post) antes de dar o post como pronto.
"""
import json
import os
import pathlib
import subprocess
import sys

import numpy as np
from PIL import Image, ImageFilter

raiz = pathlib.Path(__file__).resolve().parent.parent
LIMIAR = 22  # diferença mínima de cor (0-255) para contar o pixel
FOLGA = 5  # px em volta do texto
MINIMO = 120  # px cruzados para dar falha (abaixo disso é serrilhado)


def render(ident: str, ocultar: str, destino: pathlib.Path) -> np.ndarray:
    cmd = ["npx", "remotion", "still", "src/index.ts", f"Post-{ident}", str(destino), "--log=error", f"--props={json.dumps({'ocultar': ocultar})}"]
    if os.environ.get("CHROMIUM"):
        cmd += ["--browser-executable", os.environ["CHROMIUM"]]
    subprocess.run(cmd, cwd=raiz, check=True)
    a = np.asarray(Image.open(destino).convert("RGB")).astype(np.int16)
    destino.unlink()
    return a


def mascara(x: np.ndarray, y: np.ndarray) -> np.ndarray:
    return np.abs(x - y).max(axis=2) > LIMIAR


def checar(ident: str) -> list[dict]:
    """Devolve a lista de cruzamentos por slide (vazia = ok)."""
    pasta = raiz / "out" / "sobreposicao"
    pasta.mkdir(parents=True, exist_ok=True)
    a = render(ident, "ornamentos", pasta / f"{ident}-a.png")
    b = render(ident, "texto", pasta / f"{ident}-b.png")
    c = render(ident, "tudo", pasta / f"{ident}-c.png")
    texto = mascara(a, c)
    orn = mascara(b, c)
    texto_folga = np.asarray(Image.fromarray((texto * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * FOLGA + 1))) > 0
    cruz = texto_folga & orn
    # mapa para olhar
    vis = (c * 0.35).astype(np.uint8)
    vis[texto] = [60, 120, 255]
    vis[orn & ~texto] = [235, 200, 60]
    vis[cruz] = [255, 30, 30]
    Image.fromarray(vis).save(pasta / f"{ident}.png")
    achados = []
    larg = 1080
    for k in range(cruz.shape[1] // larg):
        fat = cruz[:, k * larg:(k + 1) * larg]
        n = int(fat.sum())
        if n >= MINIMO:
            ys, xs = np.nonzero(fat)
            achados.append({"slide": k + 1, "pixels": n, "caixa": [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]})
    return achados


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if "--fila" in sys.argv:
        nums = [int(x) for x in sys.argv[sys.argv.index("--fila") + 1].split(",")]
        fila = json.loads((raiz.parent / "instagram" / "fila.json").read_text())["fila"]
        args = []
        for n in nums:
            item = fila[n - 1]
            if item.get("post"):
                args.append(item["post"])
            else:
                print(f"{n:02d} {item['slug']}: sem painel (vídeo), não checado")
    falhou = False
    for ident in args:
        r = checar(ident)
        if r:
            falhou = True
            for x in r:
                print(f"SOBREPOSIÇÃO  {ident}  slide {x['slide']:02d}  {x['pixels']} px  caixa {x['caixa']}")
        else:
            print(f"ok            {ident}")
    sys.exit(1 if falhou else 0)
