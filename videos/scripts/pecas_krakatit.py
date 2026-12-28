"""Recorta da capa de Krakatit as peças que o anúncio monta (public/anuncios/krakatit/).
Encaixadas no lugar, elas dão a capa exata. Coordenadas em px da capa original (1707x2560)."""
import os
import numpy as np
from PIL import Image, ImageDraw

im = Image.open("../capas/10-krakatit.jpg").convert("RGB")
a = np.asarray(im).astype(int)
CREME = np.array([248, 238, 228])
D = "public/anuncios/krakatit"
os.makedirs(D, exist_ok=True)

# círculo escuro: raios de fora para dentro, só onde nada o cobre
dk = a.sum(2) < 200
P = []
for ang in np.r_[np.arange(-160, 21, 3), np.arange(180, 200, 3), np.arange(24, 40, 3)]:
    t = np.radians(ang)
    for r in np.arange(840, 680, -0.5):
        x, y = 854 + np.cos(t) * r, 1270 + np.sin(t) * r
        if 0 <= x < 1707 and dk[int(y), int(x)]:
            P.append((x, y))
            break
P = np.array(P) - (854, 1270)
s = np.linalg.lstsq(np.c_[P[:, 0] ** 2, P[:, 1] ** 2, P], np.ones(len(P)), rcond=None)[0]
cx, cy = -s[2] / (2 * s[0]), -s[3] / (2 * s[1])
k = 1 + s[0] * cx**2 + s[1] * cy**2
rx, ry = (k / s[0]) ** 0.5, (k / s[1]) ** 0.5
res = np.hypot((P[:, 0] - cx) / rx, (P[:, 1] - cy) / ry) - 1
print(f"circulo: centro {cx + 854:.1f} {cy + 1270:.1f} raios {rx:.1f} {ry:.1f} desvio max {abs(res).max() * rx:.1f} px")


def peca(nome, pol, tinta=None, ss=3):
    xs, ys = [p[0] for p in pol], [p[1] for p in pol]
    b = (max(0, min(xs) - 2), max(0, min(ys) - 2), min(1707, max(xs) + 3), min(2560, max(ys) + 3))
    w, h = b[2] - b[0], b[3] - b[1]
    m = Image.new("L", (w * ss, h * ss))
    ImageDraw.Draw(m).polygon([((x - b[0]) * ss, (y - b[1]) * ss) for x, y in pol], fill=255)
    m = np.asarray(m.resize((w, h), Image.LANCZOS)).astype(float) / 255
    c = a[b[1] : b[3], b[0] : b[2]].astype(float)
    if tinta is not None:
        ink = np.array(tinta, float)
        d = ink - CREME
        al = np.clip(((c - CREME) @ d) / (d @ d), 0, 1)
        al[al < 0.06] = 0
        m, c = m * al, np.broadcast_to(ink, c.shape)
    if nome.startswith("cidade"):
        m = m * np.clip((abs(c - CREME).sum(2) - 40) / 80, 0, 1)
    Image.fromarray(np.dstack([c, m * 255]).clip(0, 255).astype(np.uint8), "RGBA").save(f"{D}/{nome}.png", optimize=True)
    print(f'  "{nome}": [{b[0]}, {b[1]}, {w}, {h}],')


peca("pedestal", [(425, 2060), (853, 2000), (1281, 2060), (1281, 2138), (1362, 2150), (1371, 2165), (1371, 2247), (1338, 2254), (1318, 2272), (1318, 2314), (1281, 2326), (1281, 2560), (425, 2560), (425, 2326), (388, 2314), (388, 2272), (368, 2254), (335, 2247), (335, 2165), (346, 2150), (425, 2140)])
peca("frasco", [(853, 555), (919, 632), (955, 815), (905, 868), (905, 893), (1000, 903), (999, 925), (965, 945), (955, 947), (955, 1172), (1200, 1529), (1116, 2037), (853, 2001), (590, 2038), (507, 1529), (753, 1172), (753, 947), (740, 945), (709, 925), (708, 903), (801, 893), (801, 868), (752, 815), (788, 632)])
peca("cidade-e", [(0, 2362), (426, 2362), (426, 2560), (0, 2560)])
peca("cidade-d", [(1281, 2130), (1707, 2130), (1707, 2560), (1281, 2560)])
peca("titulo", [(200, 180), (1510, 180), (1510, 345), (200, 345)], (15, 30, 42))
peca("autor", [(585, 70), (1125, 70), (1125, 130), (585, 130)], (15, 30, 42))
peca("romance", [(715, 368), (995, 368), (995, 434), (715, 434)], (190, 88, 45))
im.resize((1280, 1920), Image.LANCZOS).save(f"{D}/capa.jpg", quality=95)
