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
def olho(nome, iris, branco, pupila, veu=False, veias=False): # globo de raio 1; o olhar é +z
    p, n, t = malha(lambda P: bola(P, (0, 0, 0), 1), (-1.1,) * 3, (1.1,) * 3, .07); a = np.degrees(np.arccos(np.clip(p[:, 2], -1, 1))); c = tinta(p, branco); c[:, 3] = 0
    if veias: f = np.arctan2(p[:, 1], p[:, 0]); pinta(c, .8 * passo(.93, .99, np.abs(np.sin(f * 5 + 1.1 * np.sin(a * .16) + .6 * np.sin(a * .43 + f * 3)))) * passo(33, 48, a), "#A8402F"); pinta(c, .5 * passo(58, 80, a), "#B0503C")
    pinta(c, 1 - passo(27, 29, a), "#5A5138" if veias else "#2E2A1E"); pinta(c, 1 - passo(24.5, 26.5, a), iris); pinta(c, 1 - passo(10, 12, a), pupila)
    if veu: pinta(c, .75 * (1 - passo(25, 27, a)), "#E6E6D8")
    pinta(c, 1 - passo(4.6, 6.2, np.degrees(np.arccos(np.clip(p @ (np.array([-.24, .3, .92]) / np.linalg.norm([-.24, .3, .92])), -1, 1)))), "#FFF8E8", 255)
    grava(nome, (p, n, t, c, *rigido(p)))
def palpebra(nome, pele, cilio): # casca que gira no eixo x: 0 aberta (cobre o alto do olho); a borda é o plano que passa pelo eixo
    f = lambda P: corta(corta(bola(P, (0, 0, 0), 1.2), -bola(P, (0, 0, 0), 1.05), 0), -P[..., 1] + 0, .06)
    p, n, t = malha(f, (-1.3, -.2, -1.3), (1.3, 1.3, 1.3), .07); c = tinta(p, pele); pinta(c, 1 - passo(.05, .13, p[:, 1]), cilio); grava(nome, (p, n, t, c, *rigido(p)))
# ---------- a criatura: feia de propósito, pelo livro (pele amarela e murcha que mal cobre músculos e veias, olhos aguados, lábios pretos e retos, dentes muito brancos). Nada de cabeça chata nem parafuso ----------
def torce(P): # rosto torto: um olho mais baixo que o outro, queixo puxado para um lado, crânio para o outro
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; g = passo(-1, 6, y) * passo(27, 19, y)
    return np.stack([x - 1.0 * passo(9, 0, y) * passo(-9, -1, y) + .7 * passo(17, 29, y), y - .75 * np.tanh(x / 4) * g, z], -1).astype(np.float32)
def feio_massa(Q):
    S = esp(Q); d = ovo(Q, (0, 19.8, -1.8), (8.9, 9.6, 11.4)); d = une(d, ovo(Q, (3.2, 25.0, -.5), (5.6, 5.2, 8.0)), 2.5); d = tira(d, ovo(Q, (-4.6, 25.2, 7.8), (3.4, 2.9, 2.6)), 2.2)         # crânio com um calombo e um afundado
    d = une(d, ovo(Q, (0, 11.6, 2.2), (6.7, 10.4, 7.9)), 3); d = une(d, caixa(Q, (0, 3.9, 3.6), (4.7, 2.5, 5.2), 2.2), 3.0); d = une(d, ovo(Q, (.2, 1.3, 8.2), (2.7, 2.2, 2.1)), 2.8)
    d = une(d, linha(S, [(3.0, 10.9, 9.2), (6.0, 11.5, 7.9), (8.9, 12.8, 2.4)], [.8, 1.25, .8]), 1.7)                                                     # maçã: só osso
    d = une(d, linha(S, [(0, 16.0, 10.5), (3.0, 16.9, 10.8), (6.7, 15.5, 7.9)], [1.35, 1.75, 1.25]), 1.5)                                                # testa pesada sobre os olhos
    d = tira(d, ovo(S, (3.55, 13.5, 11.4), (2.95, 2.35, 3.2), (0, 12, -8)), 1.3); d = tira(d, ovo(Q, (-3.9, 12.6, 11.0), (2.4, 2.0, 2.6)), 1.4)              # órbitas fundas, a esquerda da tela mais caída
    d = tira(d, ovo(S, (8.1, 6.6, 7.6), (2.7, 4.2, 3.7), (0, 30, 12)), 2.4); d = tira(d, ovo(S, (9.3, 17.4, 5.2), (2.0, 3.8, 3.8)), 2.2)
    d = une(d, linha(Q, [(.1, 15.8, 10.3), (.75, 13.6, 11.5), (-.3, 11.6, 11.9), (-.25, 10.3, 12.5)], [.75, .95, .8, .85]), .9)                               # nariz quebrado
    d = une(d, ovo(S, (1.35, 9.75, 11.3), (.75, .95, 1.2)), .7); d = tira(d, ovo(S, (.82, 9.15, 12.1), (.55, .85, .95), (18, 0, 0)), .35)
    return une(d, ovo(Q, (0, 6.0, 8.3), (4.1, 2.9, 2.8)), 1.5)
_mb = lambda x: 5.95 - .1 * x * x - .1 * x; _fe = lambda x: np.clip(1 - (np.abs(x) / 3.45) ** 2.4, 0, 1)                  # cantos para baixo: a boca é triste, não é sorriso
BOCA_S = lambda x: _mb(x) + (.36 + .85 * np.exp(-((x + 1.75) / 1.1) ** 2)) * _fe(x)                                     # um lado do beiço repuxado mostra os dentes
BOCA_I = lambda x: _mb(x) - (.34 + .28 * np.exp(-((x + 1.4) / 1.5) ** 2)) * _fe(x)
def dentes(Q):
    d = np.full(Q.shape[:-1], 9.0, np.float32); r = np.random.default_rng(5); x = -3.55
    for k, l in enumerate((.72, .78, .84, .92, 1.05, 1.05, .9, .82, .76)):
        c = x + l / 2; x += l; z = 10.35 - .15 * c * c; j = r.uniform(-.09, .09, 3); d = np.minimum(d, caixa(Q, (c, 6.85 - .1 * c * c - .1 * c + j[0], z + j[2]), (l * .5, 1.1, .5), .15, (0, 4 * c, 5 * j[1] * 6))); d = np.minimum(d, caixa(Q, (c + .1, 4.85 - .1 * c * c - .1 * c + j[1], z - .22 - j[2]), (l * .48, .95, .48), .14, (0, 4 * c, -5 * j[0] * 6)))
    return d
def feio_detalhe(Q, d):
    S = esp(Q); x, y, z = Q[..., 0], Q[..., 1], Q[..., 2]
    # músculo à vista por baixo da pele: da maçã à boca, o da mastigação e a têmpora
    for a, b, r0, r1 in (((5.4, 11.0, 8.9), (3.5, 7.1, 10.2), .34, .26), ((6.6, 11.2, 7.9), (3.9, 6.0, 9.9), .38, .28), ((7.6, 11.4, 6.6), (4.3, 4.9, 9.2), .38, .26), ((8.4, 11.0, 4.6), (6.7, 2.2, 4.9), .55, .5), ((8.6, 11.0, 3.0), (7.0, 2.4, 3.0), .5, .45), ((3.2, 4.6, 9.9), (4.2, .8, 7.8), .36, .3)): d = une(d, haste(S, a, b, r0 * .85, r1 * .85), .8)
    for k in range(4): d = une(d, haste(S, (8.0 - .1 * k, 13.6, 3.6 - 1.5 * k), (7.9 - .35 * abs(k - 1.5), 21.5 - .5 * k, 5.6 - 2.3 * k), .2, .08), .7)
    for L in ([(-6.9, 17.6, 7.6), (-6.2, 20.0, 8.2), (-6.9, 22.4, 6.7), (-5.6, 25.4, 6.0)], [(-6.2, 20.0, 8.2), (-4.4, 21.8, 9.6), (-4.6, 24.0, 8.4)], [(1.2, 17.8, 11.2), (.6, 20.2, 10.9), (1.6, 22.6, 9.8), (1.0, 25.2, 7.8)], [(6.8, 18.2, 7.2), (6.0, 21.0, 7.9), (7.2, 23.4, 5.6)]): d = une(d, fio(Q, L, [.26] * (len(L) - 1) + [.1]), .5) # veias
    # pele murcha: rugas fundas na testa, no canto do olho, do nariz à boca e em volta dos lábios
    for i, h in enumerate((18.5, 19.6, 20.8, 22.1)): d = tira(d, fio(Q, [(-5.6, h - .5, 8.6 - .5 * i), (-2.6, h + .35, 11.0 - .5 * i), (.4, h - .25, 11.6 - .55 * i), (3.2, h + .4, 10.9 - .5 * i), (5.6, h - .2, 8.8 - .5 * i)], [.05, .17, .2, .17, .05]), .5)
    d = tira(d, fio(S, [(1.7, 10.6, 11.4), (3.3, 8.6, 10.8), (4.2, 6.4, 9.7), (4.0, 3.6, 9.2)], [.16, .3, .26, .06]), .7); d = tira(d, haste(S, (.7, 16.2, 11.9), (.9, 18.6, 11.8), .24, .05), .5)
    for a in (-1.5, -.6, .4, 1.3): d = tira(d, haste(S, (6.0, 13.6 + a * .3, 8.4), (8.0, 13.3 + a, 6.0), .17, .04), .4)
    for k in range(3): d = tira(d, fio(S, [(1.8, 12.0 - .62 * k, 10.9), (3.6, 11.1 - .75 * k, 10.4), (5.7, 11.9 - .7 * k, 8.9)], [.06, .19, .05]), .4)       # bolsas dobradas
    d = une(d, corta(bola(S, (3.5, 13.9, 8.75), 1.95), caixa(Q, (0, 11.35, 9), (9, 1.75, 4)), .2), .35)
    for k in np.linspace(-3.0, 3.0, 11): z0 = 11.0 - .14 * k * k; d = tira(d, haste(Q, (k, BOCA_S(k) + .55, z0), (k * 1.1, BOCA_S(k) + 2.0, z0 + .1), .13, .03), .3); d = tira(d, haste(Q, (k, BOCA_I(k) - .55, z0 - .2), (k * 1.1, BOCA_I(k) - 1.9, z0 - .5), .13, .03), .3)
    d = d + .085 * ruido(Q, 1.5, 3) * passo(3.2, 1.2, np.abs(y - 12) - 9) - .05 * np.abs(ruido(Q, 3.4, 8))
    # boca: beiço seco e fino que não fecha sobre os dentes
    bs, bi = BOCA_S(x), BOCA_I(x); fr = z > 6; ab = np.maximum(np.maximum(y - bs, bi - y), np.abs(x + .1) - 3.5) * .8; lab = np.maximum(np.abs(ab - .2) - .22, np.abs(d) - .3); d = np.where(fr, une(d, lab, .22), d); return np.where(fr, tira(d, np.maximum(ab, -d - 2.4), .12), d)
def feio(P, fino=True):
    Q = torce(P); d = feio_massa(Q); m = np.abs(d) < 2.6
    if m.any(): d = d.copy(); d[m] = feio_detalhe(Q[m], d[m])
    pe = pescoco(P); return une(d, np.maximum(pe, GOLA(P[..., 0]) - P[..., 1]), 1.4)
GOLA = lambda x: -18.4 + .1 * x * x # a pele acaba na gola da camisa
COSTURAS = [([(-8.2, 23.4, 3.6), (-6.2, 21.2, 8.0), (-4.6, 19.0, 10.2), (-4.4, 16.4, 10.6)], 9), ([(-4.9, 11.2, 9.6), (-5.6, 9.4, 8.8), (-6.0, 7.2, 8.2), (-4.9, 5.0, 9.0), (-3.6, 6.2, 9.8)], 9), ([(1.2, 26.8, 7.2), (3.8, 24.4, 8.8), (5.6, 21.6, 8.6), (8.2, 19.8, 5.0)], 9), ([(8.8, 9.6, 3.6), (6.9, 6.0, 7.0), (4.6, 3.2, 9.0), (2.0, 2.2, 10.4), (-.6, .4, 10.6)], 10), ([(-8, -3.2, 0), (-4, -4.6, 4), (0, -5.2, 4), (4, -4.2, 4), (8, -2.6, 0)], 10)]
def curva(L, n): # polilinha suave com n pontos
    a = np.array(L, float); from scipy.interpolate import CubicSpline; u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(a, axis=0), axis=1))]; return CubicSpline(u, a)(np.linspace(0, u[-1], n))
def emendas(d): # cicatriz saltada e linha grossa por cima, atravessando de lado a lado
    C, T = [], []; r = np.random.default_rng(2)
    for L, n in COSTURAS:
        c = cola(None, d, curva(L, 26)); C.append(c)
        for u in np.linspace(.05, .95, n) * 25:
            i = min(int(u), 24); q = c[i] + (c[i + 1] - c[i]) * (u - i); e = c[i + 1] - c[i]; e /= np.linalg.norm(e); g = np.array([d(q[None] + .1 * k) - d(q[None] - .1 * k) for k in np.eye(3, dtype=np.float32)])[:, 0]; g /= np.linalg.norm(g); a = np.cross(e, g); a = a / np.linalg.norm(a) + e * r.uniform(-.35, .35); t = r.uniform(.75, 1.15); p2 = cola(None, d, np.array([q - a * t, q + a * t])); T.append((p2[0], q + g * .34, p2[1]))
    return C, T
def cabelo_criatura(P):
    """Preto, comprido e ralo: mechas sebosas de tamanho desigual, falhas por onde o couro aparece, fios soltos na silhueta."""
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; zc = -2.4; an = np.arctan2(x, z - zc); th = np.abs(an); lado = np.sign(x)
    alto = 19.6; des = np.clip((14 - y) / 30, 0, 1); rx = 10.3 - .4 * des; rz = 12.6 - 4.0 * passo(16, -4, y); rr = np.sqrt((x / rx) ** 2 + ((z - zc) / rz) ** 2); casca = np.where(y > alto, une(ovo(P, (-.4, alto, zc), (10.3, 11.0, 12.6)), ovo(P, (2.6, 25.4, -.8), (6.8, 6.2, 9.0)), 2), (rr - 1) * np.minimum(rx, rz)); casca = np.maximum(casca, -(casca + 3.2))
    abre = np.radians(np.interp(y, [-18, -4, 6, 14, 20, 24, 27, 29, 31], [46, 52, 60, 66, 66, 60, 50, 30, 6])) + .035 * np.sin(y * .55 + lado * 1.3) + .02 * np.sin(y * 1.3 + 2 * lado)
    d = corta(casca, (abre - th) * 9.5, 1.2); f = an * 8.5 + .9 * np.sin(y * .13 + 1.7 * lado) + .3 * np.sin(y * .41); m = np.abs(np.sin(f)); i = np.floor(f / np.pi); s = lambda k: np.abs(np.sin(i * 12.9898 + k) * 43758.5453) % 1
    fim = -14.0 - 6.0 * s(1.3); d = corta(d, fim - y, .6) + passo(fim + 11, fim - .5, y) * (1.7 + 3.4 * (1 - m) ** .8)                                       # cada mecha termina numa altura
    sul = 1.0 * (1 - m ** .55) + .35 * np.abs(np.sin(f * 3.1 + i)); d = d + sul * passo(31, 25, y) * 1.15 - .35; d = d + 2.6 * passo(12, -14, y) * (1 - m) ** 1.1; d = d + .5 * ruido(P, .32, 4) * passo(24, 31, y)
    for L, R in (([(-.6, 30.4, 4.6), (-3.4, 28.0, 9.6), (-5.4, 22.4, 11.2), (-6.4, 16.4, 11.0), (-7.4, 9.0, 10.4), (-6.8, 2.0, 11.0), (-7.4, -4.0, 10.8)], [.3, .62, .6, .5, .42, .3, .06]), ([(.4, 30.6, 4.4), (4.8, 28.2, 8.6), (7.8, 22.0, 9.6), (8.9, 13.0, 9.0), (8.0, 4.0, 9.8), (8.8, -5.0, 9.0), (8.2, -11.0, 9.0)], [.3, .8, .8, .7, .55, .4, .08]), ([(-1.4, 30.6, 4.0), (-6.0, 27.4, 7.6), (-9.0, 19.0, 7.8), (-9.8, 7.0, 7.8), (-9.0, -6.0, 8.6), (-9.8, -13.0, 8.4)], [.3, .8, .9, .75, .5, .08]), ([(1.4, 30.4, 4.8), (1.9, 27.6, 9.0), (3.4, 23.2, 11.4), (3.0, 19.4, 12.3)], [.2, .3, .24, .05]), ([(-1.0, 30.6, 4.6), (-1.6, 27.0, 9.6), (-.6, 22.6, 11.9), (-1.2, 18.6, 12.6)], [.2, .26, .2, .05])): d = junto(d, P, curva(L, 12), lambda a, q: une(a, fio(q, L, R), .5))
    r = np.random.default_rng(11)
    for k in range(18): # fios soltos
        a = r.uniform(-2.9, 2.9); y0 = r.uniform(14, 29); R0 = np.sqrt(max(0, 1 - ((max(y0, alto) - alto) / 11.5) ** 2)); u = np.array([np.sin(a) * 10.4, 0, np.cos(a) * 12.2]); 
        if np.cos(a) > .45: continue
        fora = r.uniform(1.0, 2.6); q = [(u[0] * R0 * .96, y0, zc + u[2] * R0 * .96), (u[0] * (R0 + .12) + np.sign(u[0]) * fora * .6, y0 - 4, zc + u[2] * (R0 + .1)), (u[0] * 1.02 + np.sign(u[0]) * fora, y0 - 11, zc + u[2] * .9), (u[0] * 1.0 + np.sign(u[0]) * fora * r.uniform(.2, 1.2), y0 - r.uniform(16, 24), zc + u[2] * .8)]; d = junto(d, P, curva(q, 12), lambda a, b: une(a, fio(b, q, [.26, .24, .2, .06], 4), .2))
    return d
def criatura_cabeca(h=.15):
    d0 = feio; C, T = emendas(d0); C = [c.astype(np.float32) for c in C]
    def mapa(G): # distância à peça mais próxima; cada peça só olha a própria vizinhança
        def g(P):
            d = np.full(P.shape[:-1], 9.0, np.float32)
            for L, R in G: junto(d, P, L, lambda a, q: np.minimum(a, linha(q, L, R)))
            return d
        return g
    cic = mapa([(c[i:i + 6], [.3] * 6) for c in C for i in range(0, 21, 5)]); sulco = mapa([(c[i:i + 6], [.09] * 6) for c in C for i in range(0, 21, 5)]); lin = mapa([(np.array(t, np.float32), [.12, .15, .12]) for t in T]); cx = [np.array([c.min(0) - 1.6, c.max(0) + 1.6]) for c in C]
    def f(P):
        d = d0(P); m = np.abs(d) < 1.2; m &= np.any([np.all((P > a) & (P < b), -1) for a, b in cx], 0)
        if m.any(): q = P[m]; e = une(d[m], cic(q), .55); e = tira(e, sulco(q), .15); d[m] = np.minimum(e, lin(q))
        return np.minimum(d, dentes(torce(P)))
    p, n, t = malha(f, (-12.5, -20, -14.5), (12.5, 32.5, 14.5), h); Q = torce(p); S = np.abs(Q) * [1, 0, 0] + Q * [0, 1, 1]; x, y, z = Q.T; c = tinta(p, "#D9BE78")
    # pedaços de gente diferente: a testa mais cinza, uma face mais escura
    pinta(c, .55 * passo(.5, -.5, y - np.interp(x, [-9, -6.2, -4.6, 1, 9], [23.2, 21.4, 19.2, 40, 40])) * 0 + .6 * passo(-.4, .4, y - np.interp(x, [0, 1.2, 3.8, 5.6, 8.2, 12], [29, 26.8, 24.4, 21.6, 19.8, 17])) * (x > 0), "#A9A67C"); pinta(c, .5 * passo(.4, -.4, np.maximum(-x - 9, np.maximum(x + 3.7, np.maximum(4.9 - y, y - 11.6)))) * (z > 4), "#C08F5A"); pinta(c, .5 * passo(-.3, .3, np.interp(x, [-6, -.6, 2, 4.6, 6.9, 9], [-9, .4, 2.2, 3.2, 6, 9.6]) - y) * (z > 2) * (y > -3), "#B7A070")
    pinta(c, .8 * passo(1.7, -.8, ovo(S, (3.6, 13.3, 10.2), (2.9, 2.5, 3.2))), "#7A5B48"); pinta(c, .45 * passo(1.4, -1, ovo(S, (7.4, 7.0, 7.4), (2.6, 3.9, 3.4))), "#8F6F42"); pinta(c, .4 * passo(.8, -.3, ovo(S, (0, 9.6, 12.6), (1.7, 1.3, 1.5))), "#A5603F")
    pinta(c, .5 * passo(.25, .75, ruido(p, .9, 21)), "#B98F4E"); pinta(c, .5 * passo(.62, .95, ruido(p, 2.2, 5)), "#8A7A48")                                                     # manchas
    for L in ([(-6.9, 17.6, 7.6), (-6.2, 20.0, 8.2), (-6.9, 22.4, 6.7), (-5.6, 25.4, 6.0)], [(-6.2, 20.0, 8.2), (-4.4, 21.8, 9.6), (-4.6, 24.0, 8.4)], [(1.2, 17.8, 11.2), (.6, 20.2, 10.9), (1.6, 22.6, 9.8), (1.0, 25.2, 7.8)], [(6.8, 18.2, 7.2), (6.0, 21.0, 7.9), (7.2, 23.4, 5.6)]): pinta(c, .7 * passo(.6, .3, fio(Q, L, [.15] * len(L))), "#6F7A58")
    pinta(c, .85 * passo(.4, .1, linha(S, [(1.75, 13.2, 10.9), (3.6, 12.3, 10.6), (5.4, 13.4, 9.3)], [.1] * 3)), "#9A3F30")                                                    # beira vermelha do olho
    for k, (a, b, q) in enumerate(((1.5, 5.6, .5), )): e = np.abs(y - (17.1 - .1 * (S[:, 0] - 3) ** 2)); pinta(c, .75 * passo(.5, .15, e) * (S[:, 0] > 1.3) * (S[:, 0] < 6.6) * (z > 7) * passo(-.1, .35, ruido(p, 3.2, 9) + .25), "#3A2C20") # sobrancelha falhada
    bs, bi = BOCA_S(x), BOCA_I(x); ab = np.maximum(np.maximum(y - bs, bi - y), np.abs(x + .1) - 3.5) * .8; pinta(c, passo(.62, .42, ab) * (z > 7), "#1D1514"); de = dentes(Q); pinta(c, passo(.09, .03, de), "#FBF6E6"); pinta(c, passo(.09, .03, de) * passo(.55, .1, np.minimum(np.abs(y - 6.0), 9)) * .0, "#D8C48E"); pinta(c, passo(.09, .03, de) * .7 * np.maximum(passo(.35, .75, y - bs + .6), passo(.35, .75, bi - y + .6)), "#8E4A44")
    pinta(c, .9 * passo(1.0, .5, p[:, 1] - GOLA(p[:, 0])), "#7A5F3C"); ci = cic(p); pinta(c, .85 * passo(.5, .0, ci), "#8C4A3A"); pinta(c, passo(.09, .03, lin(p)), "#17100E")
    grava("criatura-cabeca", (p, n, t, c, *rigido(p)))
def criatura_cabelo(h=.2):
    p, n, t = enxuga(inteiro(malha(cabelo_criatura, (-15.5, -22, -17), (15.5, 34, 14.5), h)), .5); c = tinta(p, "#1F1C1A"); fz = np.arctan2(p[:, 0], p[:, 2] + 2.4) * 8.5 + .9 * np.sin(p[:, 1] * .13 + 1.7 * np.sign(p[:, 0])) + .3 * np.sin(p[:, 1] * .41); pinta(c, .6 * passo(.86, 1, np.abs(np.sin(fz))), "#4E473E"); o, w = rigido(p); o[:, 1] = 1; u = passo(6, -14, p[:, 1]); w[:, 0] = 1 - u; w[:, 1] = u; grava("criatura-cabelo", (p, n, t, c, o, w), ["cabeca", "peito"])
def criatura_olho(): olho("criatura-olho", "#BDB58A", "#E2D6A6", "#241D15", veias=True); palpebra("criatura-palpebra", "#B79A62", "#4A2A20")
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
