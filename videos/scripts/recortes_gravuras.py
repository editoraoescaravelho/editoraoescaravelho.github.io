#!/usr/bin/env python3
"""Converte gravuras novas (traço escuro sobre fundo branco) nos dois arquivos do recorte de papel do pop-up 3D:
  public/ilustracoes/mascaras/<nome>.webp   só o traço, em alfa (pintado de tinta no 3D)
  public/ilustracoes/silhuetas/<nome>.webp  o corpo cheio do recorte, em alfa (o papel atrás do traço)

Uso (de dentro de videos/): python3 scripts/recortes_gravuras.py <pasta> [<pasta> ...]
  ex.: python3 scripts/recortes_gravuras.py peregrino krakatit
Lê public/ilustracoes/<pasta>/*.jpg|*.png|*.webp; só refaz o que mudou.
"""
import pathlib
import sys

import numpy as np
from PIL import Image, ImageFilter, ImageOps
from scipy import ndimage

raiz = pathlib.Path(__file__).resolve().parent.parent / "public" / "ilustracoes"
(raiz / "mascaras").mkdir(exist_ok=True)
(raiz / "silhuetas").mkdir(exist_ok=True)
LADO = 1400

for pasta in sys.argv[1:]:
    for arq in sorted([*(raiz / pasta).glob("*.jpg"), *(raiz / pasta).glob("*.png"), *(raiz / pasta).glob("*.webp")]):
        m = raiz / "mascaras" / (arq.stem + ".webp")
        s = raiz / "silhuetas" / (arq.stem + ".webp")
        if m.exists() and s.exists() and m.stat().st_mtime >= arq.stat().st_mtime:
            continue
        with Image.open(arq) as im:
            im = im.convert("RGBA")
            fundo = Image.new("RGBA", im.size, (255, 255, 255, 255))
            cinza = Image.alpha_composite(fundo, im).convert("L")
        cinza = ImageOps.autocontrast(cinza, cutoff=1)
        cinza.thumbnail((LADO, LADO), Image.LANCZOS)
        # traço: quanto mais escuro, mais opaco
        alfa = ImageOps.invert(cinza).point(lambda v: 0 if v < 18 else min(255, int(v * 1.25)))
        rgba = Image.new("RGBA", cinza.size, (255, 255, 255, 0))
        rgba.putalpha(alfa)
        rgba.save(m, "WEBP", quality=88, method=6)
        # silhueta: tinta fechada por dilatação, buracos preenchidos, borda de volta ao tamanho e suavizada
        a = np.array(cinza) < 225
        r = max(3, round(min(cinza.size) / 90))
        estr = ndimage.generate_binary_structure(2, 1)
        corpo = ndimage.binary_dilation(a, estr, iterations=r)
        corpo = ndimage.binary_fill_holes(corpo)
        corpo = ndimage.binary_erosion(corpo, estr, iterations=max(1, r - 2))
        # só os pedaços grandes (some a poeira de hachura solta)
        rot, n = ndimage.label(corpo)
        if n:
            tam = ndimage.sum(corpo, rot, range(1, n + 1))
            corpo = np.isin(rot, 1 + np.flatnonzero(tam >= max(400, tam.max() * 0.01)))
        sil = Image.fromarray((corpo * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
        out = Image.new("RGBA", cinza.size, (255, 255, 255, 0))
        out.putalpha(sil)
        out.save(s, "WEBP", quality=88, method=6)
        print("recorte", arq.stem)
