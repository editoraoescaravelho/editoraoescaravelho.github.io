"""Corpos sentados, roupas e a cadeira da série. Centímetros; o chão é y = 0, o assento y = 46. O corpo tem as medidas da criatura (2,40 m); gente comum usa escala .75.
Ossos do tronco: 0 quadril, 1 peito (gira em (0, 66, -8)). As mangas são feitas no filme (corpo3d.ts), porque o braço se mexe."""
import sys
from esculpe import *
from cabecas import cola
def tronco(P, g=0.0):
    S = esp(P); d = ovo(P, (0, 110, -4), (22 + g, 25, 15 + g)); d = une(d, ovo(P, (0, 84, -5), (20 + g, 27, 14.5 + g)), 9); d = une(d, ovo(P, (0, 60, -6), (24 + g, 15, 18 + g)), 9)
    d = une(d, fio(S, [(0, 137, -3), (10, 134.5, -4), (20.5, 128, -4), (25.5, 119, -3)], [6.5 + g * .5, 7.2 + g * .6, 7.6 + g * .7, 7.2 + g * .7]), 7); return une(d, ovo(S, (11, 118, 6), (10.5 + g, 11 + g, 8 + g)), 8)
def dobras(P, k=1.0): # pregas de pano pesado: caem do ombro, juntam na barriga de quem senta
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; s = np.sign(x) + (x == 0); ax = np.abs(x)
    a = np.sin(ax * .52 + y * .16 + 1.2 * np.sin(y * .06 + s)) * passo(132, 104, y) * .55; b = np.sin(y * .62 - ax * .22 + 1.1 * np.sin(x * .11)) * passo(104, 84, y) * passo(58, 72, y) * .75; c = np.sin(ax * .8 + z * .5 + .06 * y) * passo(70, 50, y) * .9; return k * (a + b + c)
SAIA = 1.0 # largura das abas do casaco: a gente comum usa mais estreita
def casaco(P):
    S = esp(P); x, y, z = S[..., 0], P[..., 1], P[..., 2]; d = tronco(P, 1.6)
    k = SAIA; saia = ovo(P, (0, 58, -4), (29 * k, 24, 22)); lado = une(haste(S, (21 * k, 62, 2), (25 * k, 34, 6), 9, 8), haste(S, (21 * k, 60, -10), (24 * k, 30, -14), 10, 9), 10); d = une(d, une(saia, lado, 10), 10); d = corta(d, 27 + 1.5 * np.sin(P[..., 0] * .35) - y, 2)
    ab = np.interp(y, [20, 60, 84, 100, 118, 134, 142], [15, 12.5, 7.5, 5.0, 7.5, 9.5, 9.5]); d = tira(d, np.maximum(x - ab, -(z - 2)), 1.4)                   # aberto na frente
    d = np.maximum(d, -np.maximum(np.maximum(haste(P, (0, 128, 2), (0, 150, 4), 9.8), -(y - 130)), -99))
    d = d - np.clip(dobras(P) * .85, -1.3, 1.3)
    d = np.maximum(d, -une(tronco(P, -2.2), haste(P, (0, 128, 0), (0, 150, 2), 9.0), 1.5)); d = np.maximum(d, -np.maximum(np.maximum(haste(S, (10, 56, -4), (21, 62, 50), 12.4, 11.5), y - 60), -99))
    lap = corta(tronco(P, 3.1), np.abs(x - (ab + 3.7)) - 3.4 * passo(92, 116, y) - .4, .8); lap = np.maximum(np.maximum(lap, 92 - y), -(z - 3)); lap = np.maximum(lap, y - 136); lap = np.maximum(lap, -tronco(P, -.6)); d = une(d, lap, .5)
    gola = tira(ovo(P, (0, 134.5, -2.6), (13.4, 8.0, 12.6), (12, 0, 0)), ovo(P, (0, 137, -1.6), (11.0, 11, 10.4), (12, 0, 0)), .8); gola = np.maximum(gola, -(16 - 1.25 * x - z * -1 * .0) + (z - 0) * 1.0 - 8); gola = np.maximum(gola, -np.maximum(x - 7.5, 1 - z)); return une(d, gola, 1.0)
def camisa(P):
    y = P[..., 1]; d = tronco(P, .2) - .45 * np.sin(P[..., 0] * .9 + .07 * P[..., 1] * np.sign(P[..., 0])) * passo(140, 110, P[..., 1]); g = haste(P, (0, 130, -.5), (0, 138.5, 1.0), 9.6, 8.4); d = une(d, g, 3); d = np.maximum(d, -une(haste(P, (0, 130, 0), (0, 150, 2), 7.7, 8.0), haste(P, (0, 128, 13), (0, 142, 9), 1.1, 4.0), 1.5)); ab = np.interp(y, [20, 60, 84, 100, 118, 134, 142], [15, 12.5, 7.5, 5.0, 7.5, 9.5, 12]) + 2.6; return np.maximum(d, np.where(y < 131, np.maximum(np.abs(P[..., 0]) - ab, -(P[..., 2] - 0)), -9))
def calcas(P):
    S = esp(P); d = fio(S, [(10, 58, -6), (15, 60.5, 16), (20.5, 63, 44)], [12.5, 11.2, 9.6]); p = fio(S, [(20.5, 63, 44), (20.8, 44, 46), (20, 24, 43), (19.6, 12, 42)], [9.4, 8.4, 7.4, 7.6]); d = une(d, p, 4); d = une(d, ovo(P, (0, 58, -6), (22, 12, 16)), 6)
    y, z = P[..., 1], P[..., 2]; d = d - .4 * np.sin(z * .42 + S[..., 0] * .35 + y * .2 + np.sin(S[..., 0] * .4)) * passo(54, 58, y) - .42 * np.sin(y * .42 + S[..., 0] * .5 + 1.4 * np.sin(z * .3 + y * .13)) * passo(56, 44, y) * passo(10, 24, y); return np.maximum(d, 13 - y)
def botas(P):
    S = esp(P); c = haste(S, (19.8, 17, 42), (19.8, 6, 43), 6.6, 6.0); b = une(ovo(S, (20.6, 5.4, 52), (6.2, 5.2, 15.5), (0, 7, 0)), c, 6); b = np.maximum(b, 1.4 - P[..., 1]); s = np.maximum(ovo(S, (20.6, 1.6, 51.5), (6.9, 3.2, 16.4), (0, 7, 0)), np.abs(P[..., 1] - 1.0) - 1.0); b = une(b, s, .3)
    return b - .28 * np.sin(P[..., 1] * 1.5 + S[..., 0] * .5) * passo(50, 44, P[..., 2]) * passo(6, 9, P[..., 1])
def cadeira(P):
    S = esp(P); a = caixa(S, (0, 45, 0), (23, 1.7, 22), .9); a = tira(a, ovo(P, (0, 53.5, 1), (19, 7.6, 18)), 1)
    def torno(q0, q1, r, n): q0, q1 = np.array(q0, float), np.array(q1, float); u = np.clip(((P - 0) @ (q1 - q0) - q0 @ (q1 - q0)) / ((q1 - q0) @ (q1 - q0)), 0, 1); return u, r * (1 + .28 * np.sin(u * np.pi * n) ** 6 - .22 * np.abs(np.sin(u * np.pi * n * .5)) ** 8)
    def peca(Q, q0, q1, r, n=4): q0, q1 = np.array(q0, np.float32), np.array(q1, np.float32); e = q1 - q0; u = np.clip(((Q - q0) @ e) / (e @ e), 0, 1); return np.linalg.norm(Q - q0 - u[..., None] * e, axis=-1) - r * (1 + .30 * np.sin(u * np.pi * n) ** 8 - .20 * passo(.06, 0, np.minimum(u, 1 - u)))
    d = une(a, peca(S, (20, 44, 19), (22, 0, 21), 2.1), .8); d = une(d, peca(S, (19, 44, -19), (21, 0, -24), 2.1), .8); d = une(d, peca(S, (21.2, 18, 20), (20.4, 18, -21.5), 1.25, 3), .6); d = une(d, peca(S, (0, 23, 19.8), (20.9, 23, 19.8), 1.3, 2), .6); d = une(d, peca(S, (0, 20, -21.6), (20.6, 20, -21.6), 1.2, 2), .6)
    d = une(d, peca(S, (20, 45, -20), (23, 121.5, -30.2), 2.0, 5), .8); d = une(d, ovo(S, (23.2, 124.3, -30.6), (2.3, 3.2, 2.3)), .7)              # montantes e pinhas
    topo = np.maximum(np.abs(P[..., 2] - (-29.3 - .0035 * P[..., 0] ** 2)) - 1.1, np.maximum(np.abs(P[..., 1] - 111.5 - 3.6 * np.cos(P[..., 0] / 23 * np.pi / 2)) - 4.0, S[..., 0] - 22.6)); d = une(d, topo - .4, .6)
    d = une(d, np.maximum(np.maximum(np.abs(P[..., 2] + 22.4) - 1.0, np.abs(P[..., 1] - 62) - 2.0), S[..., 0] - 20.8) - .4, .6)
    for i in range(3): d = une(d, peca(S, (i * 6.8, 62, -22.4), (i * 7.2, 111.5, -29.2), .95, 5), .4)
    return d
def pano(p, cor, remendos=()):
    c = tinta(p, cor); return c
def duro(nome, f, lo, hi, h, cor, pint=None, k=.45):
    p, n, t = enxuga(malha(f, lo, hi, h), k); c = tinta(p, cor); pint and pint(c, p); o = np.zeros((len(p), 4), np.uint8); w = np.zeros((len(p), 4), np.float32); u = passo(62, 96, p[:, 1]); o[:, 1] = 1; w[:, 0] = 1 - u; w[:, 1] = u; grava(nome, (p, n, t, c, o, w), ["quadril", "peito"])
def pinta_casaco(c, p): # costuras à mostra e um remendo: roupa achada, não feita para ele
    S = np.abs(p[:, 0]); r = np.maximum(np.abs(p[:, 0] + 17) - 5.2, np.abs(p[:, 1] - 96 - .12 * p[:, 0]) - 6.4) ; f = p[:, 2] > 2; pinta(c, f * (1 - passo(-.1, .1, r)), "#7C5236"); borda = f * (1 - passo(.35, .6, np.abs(r + .7))) * (np.sin((p[:, 0] + p[:, 1]) * 3.4) > -.2); pinta(c, borda, "#D9BE85")
    pinta(c, .55 * (1 - passo(.18, .4, np.abs(S - 20 - .04 * (130 - p[:, 1]) ** 1))) * f, "#2B3936")
def criatura():
    duro("criatura-casaco", casaco, (-42, 18, -34), (42, 150, 32), .55, "#5C6F68", pinta_casaco); duro("criatura-camisa", camisa, (-36, 44, -26), (36, 150, 24), .6, "#DCCCA2"); duro("criatura-calcas", calcas, (-36, 11, -26), (36, 78, 60), .55, "#6A4A34"); duro("criatura-botas", botas, (-30, -1, 30), (30, 26, 72), .4, "#3B2A20")
def colete(P):
    S = esp(P); x, y, z = S[..., 0], P[..., 1], P[..., 2]; d = tronco(P, 1.2) - np.clip(dobras(P, .6), -.8, .8); d = np.maximum(d, 60 + .25 * x - y - 1.2 * passo(8, 0, x)); d = tira(d, ovo(S, (28, 120, -3), (9.5, 15, 13)), 1.2); ab = np.interp(y, [60, 104, 112, 134, 142], [.25, .25, 2.5, 8.5, 9]); d = tira(d, np.maximum(x - ab, -(z - 2)), .5)
    d = np.maximum(d, -une(tronco(P, -2.0), haste(P, (0, 128, 0), (0, 150, 2), 9.0), 1.5))
    return d
def colete_botoes(P):
    global BOT
    if BOT is None: BOT = cola(P, colete, [(2.0, 68 + 8.6 * k, 16) for k in range(5)])
    d = colete(P)
    for q in BOT: d = une(d, ovo(P, q, (1.0, 1.0, .75)), .05)
    return d
BOT = None
def camisa_velho(P): d = tronco(P, .1) - .45 * np.sin(P[..., 0] * .9 + .07 * P[..., 1] * np.sign(P[..., 0])) * passo(140, 110, P[..., 1]); d = une(d, haste(P, (0, 130, -.5), (0, 139.5, 1.0), 9.6, 8.0), 3); return np.maximum(d, -une(haste(P, (0, 130, 0), (0, 150, 2), 7.0, 7.0), haste(P, (0, 131, 13), (0, 142, 9), .8, 2.6), 1.2))
from scipy.interpolate import PchipInterpolator
OITO = PchipInterpolator([-1, 0, 3, 9, 16, 24, 30, 37, 43, 47, 49, 200], [4, 7, 13.5, 17.4, 17.6, 14.0, 11.4, 13.0, 12.4, 8.4, 4.0, 3.9])
def violao(P): # viola antiga: oito de madeira, boca, braço e cravelhas; deitada em pé, tampo para +z, base em y = 0
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; L = OITO(np.clip(y, -1, 150)); c2 = np.abs(x) - L; d = np.maximum(np.maximum(c2 * .82, np.abs(z) - 4.2), np.maximum(-y + .3, y - 48.6)); d = -une(-np.maximum(c2 * .82, np.maximum(-y + .3, y - 48.6)), 4.2 - np.abs(z), 0) if False else d
    d = tira(d, haste(P, (0, 31, 2.5), (0, 31, 9), 4.3), .1); d = une(d, caixa(P, (0, 66, 4.0), (2.3, 24, 1.2), .8), .3); d = une(d, caixa(P, (0, 94, 3.2), (3.2, 7, 1.0), .7, (-8, 0, 0)), .5); d = une(d, caixa(P, (0, 13, 4.6), (5.4, 1.0, .8), .4), .1)
    for i in range(3): d = une(d, haste(esp(P), (3.0, 89.5 + 4 * i, 2.8), (5.0, 89.5 + 4 * i, 2.8), .55, .8), .1)
    return d
def pinta_violao(c, p): x, y, z = p.T; L = OITO(np.clip(y, -1, 150)); f = (z > 3.9) * (y < 48.7); pinta(c, f, "#D99A4C"); pinta(c, f * (np.abs(x) > L - 1.1), "#5A2F16"); r = np.hypot(x, y - 31); pinta(c, f * (np.abs(r - 5.4) < .55), "#5A2F16"); pinta(c, (y > 42) * (z > 4.6) * 1.0, "#3A2114"); pinta(c, (z > 3.6) * (y < 17) * (y > 9) * (z > 4.5), "#3A2114")
def velho(): duro("velho-colete", colete_botoes, (-32, 54, -30), (32, 148, 30), .5, "#8E4A34"); duro("velho-camisa", camisa_velho, (-36, 44, -26), (36, 150, 24), .6, "#EADFC2"); duro("velho-calcas", calcas, (-36, 11, -26), (36, 78, 60), .55, "#4E5A54"); duro("violao", violao, (-20, -1, -6), (20, 104, 8), .34, "#A8642C", pinta_violao)
def movel(): duro("cadeira", cadeira, (-27, -3, -38), (27, 140, 26), .38, "#8A5429", lambda c, p: pinta(c, .5 * passo(.35, .9, np.sin(p[:, 1] * .9 + 2 * np.sin(p[:, 0] * .7) + p[:, 2] * .5)), "#6B3D1C"))
if __name__ == "__main__": [globals()[k]() for k in sys.argv[1:]]
