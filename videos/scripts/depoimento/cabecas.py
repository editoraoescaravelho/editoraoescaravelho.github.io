"""Cabeças: a criatura e o velho De Lacey. Origem no eixo do pescoço, altura do queixo em y = 0; a cabeça tem uns 30 cm (criatura) de queixo a topo."""
import sys
from esculpe import *
def rosto(P, q):
    S = esp(P); g = q.get
    d = ovo(P, (0, 20.2, -1.8), (g("cranio", 9.2), 10.2, 11.6))
    d = une(d, ovo(P, (0, 11.6, 2.6), (7.3, 10.6, 8.4)), 3)                                   # face
    d = une(d, caixa(P, (0, 4.4, 3.8), (g("queixada", 5.7), 2.9, 5.4), 2.6), 3.2)              # mandíbula
    d = une(d, ovo(P, (0, 1.9, 8.9), (3.1, 2.2, 2.3)), 1.8)                                   # queixo
    d = une(d, ovo(S, (5.6, 11.2, 6.3), (2.5, 1.9, 3.0), (0, 24, -14)), 3.4)                  # maçã do rosto
    d = une(d, linha(S, [(0, 16.4, 10.0), (3.2, 17.0, 9.7), (6.6, 15.6, 7.0)], [1.35, g("sobrolho", 1.6), 1.1]), 1.8) # arco da sobrancelha
    d = tira(d, ovo(S, (3.55, 13.9, 11.3), (2.65, 1.85, 2.9), (0, 12, -4)), 1.6)                # órbita
    d = tira(d, ovo(S, (8.6, 6.9, 7.8), (2.2, 3.4, 3.2), (0, 30, 12)), g("cova", 3.0))          # face cavada
    d = tira(d, ovo(S, (9.6, 17.0, 5.0), (1.9, 3.4, 3.4)), 2.4)                                # têmpora
    d = une(d, linha(P, [(0, 15.6, 9.9), (0, 12.6, 11.5), (0, 10.3, 13.0)], [.85, 1.0 + g("nariz", 0), 1.15 + g("nariz", 0)]), 1.1)
    d = une(d, ovo(S, (1.35, 9.7, 11.7), (.95, .95, 1.25)), .8); d = tira(d, ovo(S, (.85, 8.95, 12.3), (.5, .45, .7)), .4)
    d = une(d, ovo(P, (0, 6.3, 8.6), (4.3, 2.6, 2.7)), 1.6)                                    # volume da boca
    ab = g("boca", 0)
    d = une(d, linha(S, [(0, 6.75, 11.05), (1.5, 6.75, 10.75), (3.1, 6.2 - ab, 9.5)], [.52, .5, .22]), .5) # lábio de cima, quase reto
    d = une(d, linha(S, [(0, 5.55, 10.85), (1.5, 5.6, 10.55), (3.0, 6.05 - ab, 9.4)], [.66, .58, .2]), .5)  # lábio de baixo
    d = tira(d, linha(S, [(0, 6.2, 11.7), (1.6, 6.22, 11.35), (3.3, 6.1 - ab, 9.9)], [.17, .17, .12]), .15)
    d = une(d, tira(ovo(S, (8.9, 12.4, -1.2), (1.1, 3.2, 2.0), (0, 20, 8)), ovo(S, (10.0, 12.8, -.6), (.8, 2.0, 1.2)), .4), .8)
    # pálpebra de baixo e bolsa
    d = une(d, corta(bola(S, (3.5, 13.9, 8.75), 1.86), caixa(P, (0, 11.6, 9), (9, 1.75, 4)), .2), .35)
    d = une(d, ovo(S, (3.7, 12.0, 9.5), (1.9, .55, .9), (0, 14, -6)), .8)
    if g("rugas"):
        for i, y in enumerate((18.6, 19.9, 21.2)): d = tira(d, linha(S, [(0, y, 12.1 - .55 * i), (3, y + .3, 11.0 - .6 * i), (5.6, y - .1, 8.8 - .6 * i)], [.16, .16, .05]), .5)
        d = tira(d, linha(S, [(1.9, 10.0, 11.6), (3.3, 8.0, 10.7), (3.9, 6.0, 9.2)], [.16, .22, .08]), .6)
        for a in (-.7, .2, 1.1): d = tira(d, haste(S, (5.6, 13.8, 8.4), (7.4, 13.6 + a, 6.4), .12, .04), .35)
    return d + g("pesc", 0) * 0
def pescoco(P, r=5.2): return une(une(une(haste(P, (0, -12, -4.5), (0, 8, -2.5), r + .8, r), une(haste(P, (0, -24, -1.6), (0, -11, -3.6), 10.5, r + .6), haste(esp(P), (1.5, -13.5, 2.6), (11, -12, -2), 1.3, 1.4), 1.5), 3), haste(esp(P), (2.4, -11, 2.2), (6.2, 8, -4), 1.0, 1.1), 1.4), ovo(P, (0, -2.2, 2.0), (1.5, 1.9, 1.5)), 1.0)
def pontos(c, p, L, larg=.16, n=7, tam=.85, cor="#5B2A22"): # emenda costurada ao longo de uma linha sobre a pele
    L = np.array(L, float); pinta(c, 1 - passo(larg * .6, larg * 1.5, linha(p, L, [0] * len(L))), cor)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]
    for u in np.linspace(.06, .94, n) * s[-1]:
        i = min(np.searchsorted(s, u, "right") - 1, len(L) - 2); q = L[i] + (L[i + 1] - L[i]) * (u - s[i]) / (s[i + 1] - s[i]); d = (L[i + 1] - L[i]) / np.linalg.norm(L[i + 1] - L[i]); r = np.array(q); r[1] -= 0; nrm = q / np.linalg.norm(q * [1, .2, 1]); a = np.cross(d, nrm); a /= np.linalg.norm(a)
        pinta(c, 1 - passo(.1, .2, haste(p, q - a * tam, q + a * tam, 0)), "#2B1512")
def cola(P, d, L): # encosta a linha na superfície, andando pelo gradiente
    L = np.array(L, np.float32)
    for _ in range(12):
        g = np.stack([d(L + .05 * np.eye(3, dtype=np.float32)[k]) - d(L - .05 * np.eye(3, dtype=np.float32)[k]) for k in range(3)], -1); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9; L = L - d(L)[:, None] * g
    return L
def olho(nome, iris, branco, pupila, veu=False): # globo de raio 1; o olhar é +z
    p, n, t = malha(lambda P: bola(P, (0, 0, 0), 1), (-1.1,) * 3, (1.1,) * 3, .07); a = np.degrees(np.arccos(np.clip(p[:, 2], -1, 1))); c = tinta(p, branco); c[:, 3] = 0
    pinta(c, 1 - passo(27, 29, a), "#2E2A1E"); pinta(c, 1 - passo(24.5, 26.5, a), iris); pinta(c, 1 - passo(10, 12, a), pupila)
    if veu: pinta(c, .75 * (1 - passo(25, 27, a)), "#E6E6D8")
    pinta(c, 1 - passo(4.6, 6.2, np.degrees(np.arccos(np.clip(p @ (np.array([-.24, .3, .92]) / np.linalg.norm([-.24, .3, .92])), -1, 1)))), "#FFF8E8", 255)
    grava(nome, (p, n, t, c, *rigido(p)))
def palpebra(nome, pele, cilio): # casca que gira no eixo x: 0 aberta (cobre o alto do olho); a borda é o plano que passa pelo eixo
    f = lambda P: corta(corta(bola(P, (0, 0, 0), 1.2), -bola(P, (0, 0, 0), 1.05), 0), -P[..., 1] + 0, .06)
    p, n, t = malha(f, (-1.3, -.2, -1.3), (1.3, 1.3, 1.3), .07); c = tinta(p, pele); pinta(c, 1 - passo(.05, .13, p[:, 1]), cilio); grava(nome, (p, n, t, c, *rigido(p)))
def cabelo_criatura(P):
    """Liso e comprido, repartido no meio: casca em volta do crânio, aberta na frente, com sulcos de mecha."""
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; zc = -2.4; th = np.abs(np.arctan2(x, z - zc)); lado = np.sign(x)
    alto = np.clip((31.9 - y) / 12.0, 0, 1); R = np.where(y > 19.9, np.sqrt(np.clip(1 - ((y - 19.9) / 12.0) ** 2, 0, 1)), 1.0); des = np.clip((14 - y) / 30, 0, 1)
    rx = 10.9 - .9 * des; rz = 13.0 - 4.4 * passo(16, -4, y); rr = np.sqrt((x / rx) ** 2 + ((z - zc) / rz) ** 2); casca = np.where(y > 19.9, ovo(P, (0, 19.9, zc), (10.9, 12.0, 13.0)), (rr - 1) * np.minimum(rx, rz))
    casca = np.maximum(casca, -(casca + 3.6))                                                     # oca
    abre = np.radians(np.interp(y, [-18, -4, 6, 14, 20, 24, 26.5, 28.4, 30.5], [40, 47, 55, 60, 57, 47, 33, 12, 0])) + .035 * np.sin(y * .55 + lado * 1.3)
    d = corta(casca, (abre - th) * 9.5, 1.6)
    ponta = -17.5 + 3.2 * np.sin(th * 7 + lado) + 1.6 * np.sin(th * 17); d = corta(d, ponta - y, 1.4)
    f = th * 13 + .5 * np.sin(y * .16 + lado) ; sul = .5 * np.abs(np.sin(f)) ** .7 + .22 * np.abs(np.sin(f * 2.7 + 1)) ; d = d - (sul - .45) * passo(31.5, 25, y) * 1.05
    m1 = fio(P, [(2.0, 30.6, 4.4), (5.4, 27.2, 8.4), (8.0, 21.0, 8.8), (8.7, 13.0, 8.6), (8.0, 5.0, 9.4), (7.0, -1.5, 9.4)], [.3, .8, .95, .85, .6, .1]); m2 = fio(P, [(-1.6, 30.8, 4.0), (-5.6, 27.0, 8.0), (-9.2, 18.0, 7.2), (-9.4, 6.0, 7.8), (-8.4, -5.0, 8.4)], [.3, .8, 1.0, .8, .1])
    return une(une(d, m1, 1.0), m2, 1.0)
def criatura():
    q = dict(cranio=9.0, queixada=5.3, sobrolho=1.5, cova=2.8, boca=.3); d = lambda P: une(rosto(P, q), pescoco(P), 1.8); p, n, t = malha(d, (-12.5, -20, -14.5), (12.5, 31.5, 14.5), .15); S = np.abs(p) * [1, 0, 0] + p * [0, 1, 1]; c = tinta(p, "#E3CB8E")
    pinta(c, .55 * passo(1.5, -.6, ovo(S, (3.6, 13.6, 10.0), (2.6, 2.2, 3))), "#8C7A5E"); pinta(c, .35 * passo(1.4, -1, ovo(S, (7.2, 7.4, 7.6), (2.6, 3.6, 3.2))), "#A88D5C")
    lab = np.minimum(linha(S, [(0, 6.75, 11.25), (1.5, 6.75, 10.95), (3.0, 6.2, 9.7)], [.5, .46, .16]), linha(S, [(0, 5.5, 11.1), (1.5, 5.55, 10.8), (2.9, 6.0, 9.6)], [.62, .52, .14])); pinta(c, passo(.22, .02, lab), "#3A2226"); pinta(c, passo(.1, 0, linha(S, [(0, 6.2, 11.4), (1.6, 6.22, 11.05), (3.2, 6.05, 9.8)], [.1, .1, .06])), "#160C0E")
    sob = linha(S, [(1.5, 17.9, 11.3), (3.4, 17.9, 10.9), (6.4, 16.3, 8.6)], [.5, .42, .1]); pinta(c, passo(.2, .02, sob), "#2A211C")
    pinta(c, passo(.35, .1, np.abs(p[:, 0]) * 0 + linha(S, [(1.9, 13.2, 11.0), (3.6, 12.55, 10.6), (5.3, 13.5, 9.4)], [.05] * 3)) * .7, "#8A5A48") # beira avermelhada do olho
    for L, k in (([(-6.6, 20.0, 9), (-3.6, 21.6, 11), (0, 21.0, 12), (3.4, 22.2, 11), (6.4, 21.0, 9)], 9), ([(7.6, 12.6, 6), (6.6, 9.4, 8), (6.2, 6, 8), (5.2, 2.6, 8)], 7), ([(-8, -3.0, 0), (-4, -4.4, 4), (0, -4.8, 4), (4, -4.2, 4), (8, -2.8, 0)], 9)):
        L = np.array([np.interp(np.linspace(0, len(L) - 1, 17), range(len(L)), [a[i] for a in L]) for i in range(3)]).T; pontos(c, p, cola(p, d, L), n=k)
    grava("criatura-cabeca", (p, n, t, c, *rigido(p)))
    p, n, t = enxuga(malha(cabelo_criatura, (-15.5, -19, -15), (15.5, 34, 13.5), .24), .5); c = tinta(p, "#2B2622"); pinta(c, .55 * passo(.75, 1, np.abs(np.sin(np.abs(np.arctan2(p[:, 0], p[:, 2] + 2.4)) * 13 + .5 * np.sin(p[:, 1] * .16 + np.sign(p[:, 0]))))), "#574C40"); o, w = rigido(p); o[:, 1] = 1; u = passo(6, -14, p[:, 1]); w[:, 0] = 1 - u; w[:, 1] = u; grava("criatura-cabelo", (p, n, t, c, o, w), ["cabeca", "peito"])
    olho("criatura-olho", "#B8B48E", "#E9E2C4", "#1A1712"); palpebra("criatura-palpebra", "#CDB47C", "#3A2A20")
# ---------- o velho De Lacey: calvo no alto, cabelo prateado até o ombro, barba, olhos velados ----------
def cabelo_velho(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; zc = -2.4; th = np.abs(np.arctan2(x, z - zc)); lado = np.sign(x)
    des = np.clip((14 - y) / 30, 0, 1); rx = 10.4 + 1.2 * des; rz = 12.9 - 3.2 * passo(16, -4, y); rr = np.sqrt((x / rx) ** 2 + ((z - zc) / rz) ** 2); casca = np.where(y > 19.9, ovo(P, (0, 19.9, zc), (10.4, 11.4, 12.9)), (rr - 1) * np.minimum(rx, rz)); casca = np.maximum(casca, -(casca + 3.4))
    abre = np.radians(np.interp(y, [-12, -2, 8, 14, 18, 22, 25, 27.5, 29], [58, 66, 78, 84, 88, 104, 130, 165, 190])) + .06 * np.sin(y * .6 + lado); d = corta(casca, (abre - th) * 9.5, 1.8)
    onda = th * 12 + 1.3 * np.sin(y * .3 + lado); d = corta(d, -9.5 + 2.6 * np.sin(th * 6 + lado) + 1.2 * np.sin(th * 15) - y, 1.6); return d - (.55 * np.abs(np.sin(onda)) ** .7 + .25 * np.abs(np.sin(onda * 2.3 + 1)) - .4)
def barba_velho(P, base):
    S = esp(P); x, y, z = P[..., 0], P[..., 1], P[..., 2]
    d = une(ovo(P, (0, 1.4, 7.4), (6.4, 5.2, 5.0)), ovo(P, (0, -4.6, 7.2), (4.8, 7.4, 3.9)), 4); d = une(d, fio(S, [(2.0, 1.5, 9.0), (6.4, 4.6, 5.6), (8.6, 10.4, .8), (8.9, 14.5, -1.4)], [2.4, 2.2, 1.5, .7]), 2.5)
    d = tira(d, ovo(P, (0, 6.0, 11.5), (3.7, 1.55, 4.5)), .8); big = fio(S, [(.3, 8.1, 11.7), (2.4, 7.5, 11.2), (4.6, 5.2, 9.2), (5.4, 2.6, 8.4)], [.75, 1.0, .9, .25]); d = une(d, big, .5)
    m = np.arctan2(x, 7.0) * 11 + 1.2 * np.sin(y * .5 + np.sign(x)); d = d - (.38 * np.abs(np.sin(m)) ** .7 + .2 * np.abs(np.sin(m * 2.4 + 1)) - .3); return np.maximum(d, -(base + 1.2))
def velho():
    q = dict(cranio=8.8, queixada=5.4, sobrolho=1.35, cova=2.2, boca=-.25, nariz=.12, rugas=1); d = lambda P: une(rosto(P, q), pescoco(P, 4.9), 1.8); p, n, t = malha(d, (-12.5, -20, -14.5), (12.5, 31.5, 14.5), .17); c = tinta(p, "#E8B892"); S = np.abs(p) * [1, 0, 0] + p * [0, 1, 1]
    pinta(c, .45 * passo(1.6, -.6, ovo(S, (3.6, 13.2, 10.0), (2.6, 2.2, 3))), "#B98466"); pinta(c, .5 * passo(2.2, 0, ovo(S, (5.6, 10.6, 7.6), (2.6, 2.0, 3.0))), "#D98E70"); pinta(c, .5 * passo(1.2, 0, ovo(P=p, c=(0, 10.2, 12.8), r=(1.4, 1.3, 1.4))), "#D98E70")
    lab = np.minimum(linha(S, [(0, 6.75, 11.25), (1.5, 6.75, 10.95), (3.0, 6.2, 9.7)], [.4, .36, .1]), linha(S, [(0, 5.5, 11.1), (1.5, 5.55, 10.8), (2.9, 6.0, 9.6)], [.5, .44, .1])); pinta(c, .8 * passo(.22, .02, lab), "#A85C4C"); pinta(c, passo(.1, 0, linha(S, [(0, 6.2, 11.4), (1.6, 6.22, 11.05), (3.2, 6.35, 9.8)], [.1, .1, .06])), "#4A2420")
    grava("velho-cabeca", (p, n, t, c, *rigido(p)))
    sob = lambda P: fio(esp(P), [(1.5, 17.3, 11.5), (3.6, 18.5, 11.0), (6.6, 16.9, 8.8)], [.5, .75, .3]) - .22 * np.abs(np.sin(esp(P)[..., 0] * 3.2 + P[..., 1] * 1.6)); f = lambda P: une(une(cabelo_velho(P), barba_velho(P, d(P)), .3), sob(P), 0)
    p, n, t = enxuga(malha(f, (-14, -15, -16.5), (14, 33, 15), .22), .5); c = tinta(p, "#D8D2C2"); m = np.sin(np.abs(np.arctan2(p[:, 0], p[:, 2] + 2.4)) * 24 + 2.6 * np.sin(p[:, 1] * .3)); pinta(c, .5 * passo(.6, 1, np.abs(m)), "#AFA898"); o, w = rigido(p); o[:, 1] = 1; grava("velho-cabelo", (p, n, t, c, o, w), ["cabeca", "peito"])
    olho("velho-olho", "#A9B4B4", "#F0E8D6", "#8E9A9C", veu=True); palpebra("velho-palpebra", "#DDA782", "#A07058")
if __name__ == "__main__": [globals()[k]() for k in sys.argv[1:]]
