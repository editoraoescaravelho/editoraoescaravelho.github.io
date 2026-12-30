"""Mãos com ossos. Mão DIREITA em repouso: punho na origem, dedos para +y, palma para +z, polegar para +x (a esquerda é o espelho, feito no filme).
Ossos: 0 antebraço, 1 palma, 2-4 polegar, 5-7 indicador, 8-10 médio, 11-13 anelar, 14-16 mínimo. As juntas vão no arquivo (posição de repouso)."""
import sys
from esculpe import *
from cabecas import cola, pontos
def dedos(L=1.0):
    lg, ab_ = GENTE["larga"], GENTE["abre"]
    """juntas de repouso: meia curva, para dobrar e esticar sem amassar"""
    D = {}
    for n, (m, seg, ab, fl) in {"indicador": ((2.75, 9.0, .1), (4.7, 2.8, 2.2), 5, (14, 24, 16)), "medio": ((.85, 9.4, -.05), (5.2, 3.2, 2.3), 1, (15, 26, 16)), "anelar": ((-1.05, 9.0, .0), (4.8, 3.0, 2.3), -4, (17, 28, 16)), "minimo": ((-2.8, 8.1, .2), (3.7, 2.2, 1.9), -10, (18, 28, 16))}.items():
        m = (m[0] * lg, m[1], m[2]); ab = ab + ab_ * (ab / 5 if n != "medio" else .3); p, a, J = np.array(m, float), 0, [np.array(m, float)]
        for s, f in zip(seg, fl):
            a += f; d = np.array([np.sin(np.radians(ab)) * np.cos(np.radians(a)), np.cos(np.radians(ab)) * np.cos(np.radians(a)), np.sin(np.radians(a))]); p = p + d * s * L; J.append(p)
        D[n] = np.array(J)
    D["polegar"] = np.array([(2.0 * lg, 1.9, .9), (4.75, 4.9, 2.2), (6.1, 8.0, 3.0), (6.75, 10.7 + (L - 1) * 3, 3.7)]) + (np.array([[0, 0, 0], [.45, 0, 0], [.55, 0, 0], [.55, 0, 0]]) if lg > 1 else 0); return D
RAIO = {"polegar": (1.25, 1.0, .92, .66), "indicador": (.92, .80, .70, .52), "medio": (.95, .82, .72, .54), "anelar": (.9, .77, .68, .5), "minimo": (.8, .67, .58, .43)}
GENTE = dict(gordo=1.0, larga=1.0, abre=0.0) # mão de gente: dedo mais grosso, palma mais larga e cheia, dedos um pouco abertos para não grudarem
RAIO_GENTE = {"polegar": (1.3, 1.06, 1.0, .78), "indicador": (.95, .89, .81, .64), "medio": (.97, .91, .83, .66), "anelar": (.93, .87, .79, .62), "minimo": (.83, .76, .68, .54)} # menos afinado na ponta
raio = lambda n: np.array((RAIO_GENTE if GENTE["gordo"] > 1 else RAIO)[n]) * GENTE["gordo"]
ORDEM = ["polegar", "indicador", "medio", "anelar", "minimo"]
def mao(P, D, osso=0.0):
    gordo, lg = GENTE["gordo"], GENTE["larga"]; P0 = P; P = P * v(1 / lg, 1, 1); x, y, z = P[..., 0], P[..., 1], P[..., 2]
    pal = une(haste(P, (1.5, 1.2, .1), (2.4, 8.2, .0), 1.35, 1.12), haste(P, (-1.3, 1.2, .1), (-2.4, 7.4, .1), 1.35, 1.0), 2.2); pal = une(pal, haste(P, (.2, 1, 0), (.4, 8.6, -.1), 1.5, 1.12), 2.0)
    pal = une(pal, ovo(P, (2.3, 3.4, 1.0), (1.7, 3.0, 1.45), (0, 0, -34)), 1.2); pal = une(pal, ovo(P, (-2.3, 3.2, .8), (1.35, 3.0, 1.25)), 1.2); pal = tira(pal, ovo(P, (.2, 5.4, 2.0), (1.7, 2.6, .85)), 1.0)
    pal = pal - (gordo - 1) * 1.5; P = P0
    d = une(pal, une(haste(P, (.95, -14, 0), (.8, .8, 0), 2.35 + 1.6 * (gordo - 1), 1.5 + 1.8 * (gordo - 1)), haste(P, (-.95, -14, 0), (-.85, .8, -.1), 2.3 + 1.6 * (gordo - 1), 1.45 + 1.8 * (gordo - 1)), 1.6), 1.6)
    d = une(d, ovo(P, (-2.0, -1.0, -1.15), (.75, .85, .6)), .8)                             # cabeça da ulna
    for n in ORDEM:
        J, r = D[n], raio(n); f = linha(P, J, r)
        for i in (1, 2): u = (J[i + 1] - J[i]) / np.linalg.norm(J[i + 1] - J[i]); f = une(f, bola(P, J[i] + dorso(D, n) * .16, r[i] * (1.05 + .10 * osso)), .4)  # nó do dedo
        if osso: 
            for i in range(3): m = (J[i] + J[i + 1]) / 2; f = tira(f, bola(P, m + np.array([.0, 0, 0]) + lado(D, n) * r[i] * 2.05, r[i] * 1.2), .5); f = tira(f, bola(P, m - lado(D, n) * r[i] * 2.05, r[i] * 1.2), .5)
        d = une(d, f, .35 if n != "polegar" else .7)
        if n != "polegar":
            d = une(d, ovo(P, J[0] + (0, -.1, -.62 * gordo), (.72, .85, .55)), .7)                   # nó da mão
            if osso: d = une(d, haste(P, (.25 * J[0][0], 1.2, -1.05), J[0] + (0, -.4, -.72), .2, .3), .55) # tendão
    if osso:
        d = une(d, fio(P, [(-1.6, -3, -1.5), (-.9, 1.4, -1.35), (-1.9, 4.2, -1.12), (-1.7, 7.0, -1.2)], [.18, .2, .18, .08]), .28); d = une(d, fio(P, [(-.9, 1.4, -1.35), (.6, 3.2, -1.42), (1.8, 5.2, -1.2), (1.7, 7.6, -1.15)], [.16, .18, .16, .06]), .28)
        d = une(d, haste(P, (.35, -9, 1.7), (.25, .4, 1.25), .22, .2), .5); d = une(d, haste(P, (-.4, -9, 1.75), (-.25, .4, 1.25), .22, .2), .5)
    return d
FLEXAO = np.array([-.80, .30, .52]) # para onde o polegar dobra: cruza a palma
def lado(D, n): # eixo da dobra: girar positivo fecha o dedo
    J = D[n]; a, b = J[1] - J[0], (FLEXAO if n == "polegar" else np.array([0, 0, 1.0])); l = np.cross(a, b); return l / np.linalg.norm(l)
def dorso(D, n): J = D[n]; u = J[2] - J[1] if n != "polegar" else J[3] - J[2]; q = np.cross(u, lado(D, n)); q /= np.linalg.norm(q); return q
def pesos(p, D):
    o = np.zeros((len(p), 4), np.uint8); w = np.zeros((len(p), 4), np.float32); melhor = np.full(len(p), 9e9); S = np.zeros(len(p)); qual = np.zeros(len(p), int); segs = {}
    for k, n in enumerate(ORDEM):
        J = D[n]; L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(J, axis=0), axis=1))]; segs[k] = L
        for i in range(3):
            d = J[i + 1] - J[i]; t = ((p - J[i]) @ d) / (d @ d); tc = np.clip(t, 0 if i else -.6, 1.2 if i == 2 else 1); dist = np.linalg.norm(p - J[i] - tc[:, None] * d, axis=1) - raio(n)[i]; s = L[i] + tc * (L[i + 1] - L[i]); m = dist < melhor; melhor[m] = dist[m]; S[m] = s[m]; qual[m] = k
    for k, n in enumerate(ORDEM):
        m = qual == k; L = segs[k]; s = S[m]; e = .75 if k else .95; a0 = passo(-e * (1.0 if k else 1.6), e * (.9 if k else 1.2), s); a1 = passo(L[1] - e * .8, L[1] + e * .8, s); a2 = passo(L[2] - e * .7, L[2] + e * .7, s); b = 2 + 3 * k
        o[m] = [1, b, b + 1, b + 2]; w[m] = np.c_[1 - a0, a0 * (1 - a1), a0 * a1 * (1 - a2), a0 * a1 * a2]
    f = 1 - passo(-2.2, 1.0, p[:, 1]); m = (f > 0); o[m] = [1, 0, 0, 0]; w[m] = np.c_[1 - f[m], f[m], f[m] * 0, f[m] * 0]; return o, w
def unha(p, c, D, n, cor, borda):
    J = D[n]; u = (J[3] - J[2]) / np.linalg.norm(J[3] - J[2]); q = dorso(D, n); l = np.cross(u, q); r = raio(n)[3]; ctr = J[3] + u * r * .1 + q * r * .8; v_ = p - ctr
    a, b, h = v_ @ l / (r * .86), v_ @ u / (r * 1.25), v_ @ q; e = (np.abs(a) ** 3 + np.abs(b) ** 3) ** (1 / 3); perto = (h > -r * .75) & (np.linalg.norm(v_, axis=1) < 2.4 * r)
    pinta(c, perto * (1 - passo(1.02, 1.16, e)), borda); pinta(c, perto * (1 - passo(.84, .95, e)), cor)
def faz(nome, L, osso, pele, no, cor_unha, borda, costura, veia, h=.115, **gente):
    GENTE.update(dict(gordo=1.0, larga=1.0, abre=0.0), **gente); D = dedos(L); f = lambda P: mao(P, D, osso)
    p, n, t = malha(f, (-5.8, -13, -4.2), (9.6, 21, 11.5), h); c = tinta(p, pele)
    for k in ORDEM:
        for i in (1, 2): pinta(c, .5 * passo(1.0, .3, np.linalg.norm(p - D[k][i] - dorso(D, k) * .7, axis=1)), no)
        unha(p, c, D, k, cor_unha, borda)
    if veia:
        for q in ([(-1.6, -3, -1.6), (-.9, 1.4, -1.5), (-1.9, 4.2, -1.3), (-1.7, 7.0, -1.3)], [(-.9, 1.4, -1.5), (.6, 3.2, -1.6), (1.8, 5.2, -1.4), (1.7, 7.6, -1.3)]): pinta(c, .5 * passo(.42, .12, fio(p, q, [.1] * 4)), veia)
    if costura: # a emenda do pulso dá a volta inteira
        a = np.radians(np.arange(0, 361, 10)); g = np.c_[2.6 * np.sin(a), -2.6 + .28 * np.sin(3 * a), 2.0 * np.cos(a)]; pontos(c, p, cola(p, f, g), larg=.13, n=19, tam=.62)
    o, w = pesos(p, D); grava(nome, (p, n, t, c, o, w), ["antebraco", "palma"] + [f"{k}{i}" for k in ORDEM for i in (1, 2, 3)], {"juntas": {k: np.round(D[k], 3).tolist() for k in ORDEM}, "lados": {k: np.round(lado(D, k), 4).tolist() for k in ORDEM}})
def criatura(): faz("criatura-mao", 1.12, 1, "#E0C684", "#A9824F", "#4A3B2E", "#7A5E3A", True, "#7F8A66")
def velho(): faz("velho-mao", 1.0, .8, "#EDC3A0", "#C98A68", "#F6DCC4", "#B97C5C", False, "#9A8FA0")
def pessoa(): faz("pessoa-mao", 1.0, 0, "#E9B48E", "#D29570", "#F6D8C2", "#B87C5A", False, None)
if __name__ == "__main__": [globals()[k]() for k in sys.argv[1:]]
