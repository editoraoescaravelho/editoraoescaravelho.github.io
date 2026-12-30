"""Gente comum da série, por medidas: rosto, cabelo curto penteado, bigode, suíças e roupa de cidade do século XIX. Cada episódio só escolhe os números.
Uso: python3 gente_comum.py bento | filho | roupas_bento | roupas_filho | maos | mesa   (precisa de numpy, scipy, scikit-image e fast-simplification)"""
import sys
from esculpe import *
from cabecas import rosto, olho, palpebra, cola
from corpos import casaco, calcas, colete, duro, dobras
import corpos, maos
FI = lambda P: np.degrees(np.arctan2(np.abs(P[..., 0]), P[..., 1] - 14)) # 0 no alto da cabeça, 90 na têmpora, 180 na nuca
def penteado(x, y, z, risca, varre=.14): # em que mecha está cada ponto: da testa para trás e, na nuca, para baixo
    a = np.arctan2(x - risca * passo(-6, 6, z), np.maximum(y - 12, -20)); b = np.arctan2(x, np.maximum(-(z + 1.0), .5)); return a + (b - a) * passo(-1.5, -10.5, z) + varre * passo(1.0, 8.0, z) * np.sign(x - risca) * passo(100, 40, np.degrees(np.abs(a)))
def cabelo_curto(P, linha_z, vol=1.0, risca=-3.4, topete=0.0, onda=.5, fio_=9.0, nuca=2.0):
    """Penteado para trás a partir de uma risca de lado. linha_z: até onde o cabelo vem para a frente em cada ângulo (graus, z)."""
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; fi = FI(P); g = passo(10, 25, y)
    e = .75 + vol * (.45 + .75 * passo(100, 20, fi)) + topete * np.exp(-((z - 6.0) / 4.2) ** 2) * passo(70, 15, fi) * (1 + .35 * np.tanh((x - risca) / 2))
    d = ovo(P, (0, 20.2, -2.0), (9.0, 10.0, 11.4)) - e * .85; d = une(d, ovo(P, (0, 11.5, -5.0), (8.3, 11.0, 7.6)) - .3 * e, 3)
    zl = np.interp(fi, *zip(*linha_z)) + .32 * np.sin(fi * .33 + np.sign(x)) + .18 * np.sin(fi * .9 + 2 * np.sign(x)); d = corta(d, (z - zl) * .85, 1.1); d = corta(d, nuca - y - .3 * np.sin(x * 1.7), 1.2)
    d = tira(d, ovo(esp(P), (9.9, 12.2, -.7), (2.6, 3.9, 2.6), (0, 20, 8)), .7)
    # mechas: correm da testa para trás; a risca separa os dois lados
    beira = 1 - .7 * passo(3.0, .2, zl - z); a = penteado(x, y, z, risca) + onda * .16 * np.sin(z * .33 + 1.2 * np.sign(x - risca)) * g; f = a * fio_; i = np.floor(f / np.pi); s = np.abs(np.sin(i * 12.9898) * 43758.5453) % 1; m = np.abs(np.sin(f))
    d = d - beira * (.52 * m ** .6 * (.55 + .7 * s) + .2 * np.abs(np.sin(f * 2.7 + i)) - .38); r = np.abs(x - risca) ; return d + .75 * passo(.75, .1, r) * passo(18, 23, y) * passo(-5, 1, z)
def fios(P, pts, rs, dens=2.6, fundo=.3, k=1.2): # tufo de pelo ao longo de uma curva, com sulcos no sentido do comprimento
    S = esp(P); d = fio(S, pts, rs); a, b = np.array(pts[0]), np.array(pts[-1]); u = (b - a) / np.linalg.norm(b - a); q = S - v(*pts[len(pts) // 2]); w = np.cross(u, [0, 0, 1]); w = w / (np.linalg.norm(w) + 1e-6); t = (q @ u.astype(np.float32)); n = (q @ w.astype(np.float32)); return d - fundo * (np.abs(np.sin(n * dens * 1.6 + .5 * np.sin(t * .8))) ** .7 - .5)
def sobrancelha(P, r=.7, y=17.4): S = esp(P); return fio(S, [(1.6, y - .1, 11.4), (3.7, y + .95, 11.0), (6.6, y - .5, 8.8)], [.5 * r, r, .3 * r]) - .2 * np.abs(np.sin(S[..., 0] * 3.2 + S[..., 1] * 1.6))
def pescoco_vestido(P, r): return une(haste(P, (0, -8.2, -6.4), (0, 8, -2.5), r - .1, r), haste(esp(P), (2.4, -8.0, -2.6), (5.8, 7, -3.6), .8, 1.0), 1.4) # acaba dentro do colarinho
def cabeca(nome, q, pele, corado, sombra, labio, h=.16, extra=None, pesc=4.9):
    d = lambda P: une(extra(P, rosto(P, q)) if extra else rosto(P, q), pescoco_vestido(P, pesc), 1.8); p, n, t = malha(d, (-12.5, -20, -14.5), (12.5, 31.5, 15), h); c = tinta(p, pele); S = np.abs(p) * [1, 0, 0] + p * [0, 1, 1]
    pinta(c, .42 * passo(1.6, -.6, ovo(S, (3.6, 13.2, 10.0), (2.6, 2.2, 3))), sombra); pinta(c, .55 * passo(2.4, 0, ovo(S, (5.6, 10.4, 7.8), (2.6, 2.0, 3.0))), corado); pinta(c, .45 * passo(1.2, 0, ovo(p, (0, 10.0, 12.8), (1.4, 1.3, 1.4))), corado); pinta(c, .5 * passo(.6, -.3, ovo(S, (9.6, 12.6, -1.0), (1.2, 3.2, 2.0))), corado)
    ab = q.get("boca", 0); lab = np.minimum(linha(S, [(0, 6.75, 11.25), (1.5, 6.75, 10.95), (3.0, 6.2 - ab, 9.7)], [.4, .36, .1]), linha(S, [(0, 5.5, 11.1), (1.5, 5.55, 10.8), (2.9, 6.0 - ab, 9.6)], [.5, .44, .1])); pinta(c, .85 * passo(.22, .02, lab), labio); pinta(c, passo(.1, 0, linha(S, [(0, 6.2, 11.4), (1.6, 6.22, 11.05), (3.2, 6.15 - ab, 9.8)], [.1, .1, .06])), "#4A2420")
    if q.get("barbeado"): pinta(c, q["barbeado"] * passo(1.4, -.6, np.minimum(ovo(p, (0, 2.6, 8.4), (6.4, 3.4, 4.6)), ovo(p, (0, 7.8, 10.8), (3.6, 1.1, 2.2)))), "#8E8A7C")
    grava(f"{nome}-cabeca", (p, n, t, c, *rigido(p))); return d
def pelo(nome, f, cor, claro, h=.2, k=.5): # cabelo, bigode e sobrancelha numa malha só, com fios claros no fundo dos sulcos
    p, n, t = enxuga(malha(f, (-14, -6, -17), (14, 34, 15.5), h), k); c = tinta(p, cor); a = penteado(p[:, 0], p[:, 1], p[:, 2], -3.4); m = np.abs(np.sin(a * 21 + .5 * np.sin(p[:, 2] * .33))); pinta(c, .75 * passo(.8, 1, m) * passo(4, 9, np.hypot(p[:, 0], p[:, 1] - 12)), claro); return p, n, t, c
def grava_pelo(nome, m): p, n, t, c = m; o, w = rigido(p); o[:, 1] = 1; grava(nome, (p, n, t, c, o, w), ["cabeca", "peito"])

# ---------- Bentinho: senhor de uns sessenta anos, bigode cheio e suíças grisalhas ----------
Q_BENTO = dict(cranio=9.1, queixada=6.0, sobrolho=1.5, cova=1.3, boca=.28, nariz=.16, rugas=1)
ENTRADAS = [(0, 5.6), (18, 5.2), (34, 2.6), (48, 1.6), (62, 4.4), (76, 5.6), (92, 4.8), (101, 2.8), (112, -2.4), (126, -4.0), (180, -4.6)]
def massa_bento(P, d): # rosto mais cheio, papada e bolsa
    S = esp(P); d = une(d, ovo(S, (5.4, 5.4, 6.2), (2.6, 3.0, 3.4)), 2.6); d = une(d, ovo(P, (0, -.6, 5.0), (5.0, 2.4, 4.6)), 2.6); return une(d, corta(bola(S, (3.6, 12.6, 8.9), 1.9), caixa(P, (0, 11.2, 9), (9, .9, 4)), .3), .6)
def bento_cabeca(): cabeca("bento", Q_BENTO, "#E3AE88", "#CF8468", "#A97558", "#9C5548", extra=massa_bento, pesc=6.7)
def bento_cabelo():
    bigode = lambda P: fios(P, [(.25, 8.3, 12.0), (2.2, 7.6, 11.9), (4.4, 5.9, 10.5), (6.3, 4.9, 8.6)], [.95, 1.35, 1.1, .3], 2.2, .34); suica = lambda P: fios(P, [(8.9, 18.0, 1.6), (9.0, 13.0, 2.4), (8.5, 8.4, 3.9), (7.1, 4.6, 6.2)], [1.5, 1.9, 2.5, 1.5], 1.7, .42)
    f = lambda P: np.minimum(une(une(cabelo_curto(P, ENTRADAS, vol=.85, onda=.6), suica(P), .5), bigode(P), .1), sobrancelha(P, .85)); m = pelo("bento-cabelo", f, "#A9A498", "#DEDACC"); pinta(m[3], .55 * passo(8, 20, m[0][:, 1]) * passo(6, -6, m[0][:, 2]), "#6E695F"); grava_pelo("bento-cabelo", m)
def bento_olho(): olho("bento-olho", "#6B4A2C", "#F1E7D2", "#1F1812"); palpebra("bento-palpebra", "#D59E7A", "#8E6248")

# ---------- o filho: uns 25 anos, corado, sem barba; o amigo é o mesmo rosto, de bigode ----------
Q_FILHO = dict(cranio=8.9, queixada=5.3, sobrolho=1.15, cova=1.5, boca=-.42, nariz=-.1)
JOVEM = [(0, 7.2), (25, 6.9), (42, 5.6), (58, 5.6), (76, 5.8), (92, 4.6), (101, 2.2), (112, -2.6), (126, -4.0), (180, -4.6)]
def filho_cabeca():
    cabeca("filho", Q_FILHO, "#F0BC95", "#E58E6E", "#C98E6C", "#BE6552", pesc=6.1)
def filho_cabelo(): f = lambda P: np.minimum(cabelo_curto(P, JOVEM, vol=1.15, topete=1.5, onda=1.0, fio_=8.0), sobrancelha(P, .62)); grava_pelo("filho-cabelo", pelo("filho-cabelo", f, "#4A2F1E", "#7A5232"))
def amigo_cabelo():
    big = lambda P: fios(P, [(.25, 8.2, 12.0), (2.1, 7.6, 11.7), (4.0, 6.6, 10.3), (5.6, 6.9, 8.7)], [.75, .95, .7, .2], 2.4, .28); cost = lambda P: fios(P, [(8.8, 17.0, 1.8), (8.7, 12.0, 2.8), (8.2, 8.6, 4.2)], [1.3, 1.5, 1.0], 1.7, .34)
    f = lambda P: np.minimum(np.minimum(une(cabelo_curto(P, JOVEM, vol=1.0, topete=1.0, onda=.8, fio_=8.0), cost(P), .5), big(P)), sobrancelha(P, .7)); grava_pelo("amigo-cabelo", pelo("amigo-cabelo", f, "#4A2F1E", "#7A5232"))
def filho_olho(): olho("filho-olho", "#7C9A86", "#F6EEDC", "#22201A"); palpebra("filho-palpebra", "#E6AB84", "#7A4A34")
# ---------- roupa de cidade: as mesmas medidas do corpo da série, mais estreitas (o corpo de 2,40 m é o da criatura) ----------
# Medidas de gente de verdade: medianas de 4.082 homens (ANSUR II, 2012, dados públicos), em alturas de cabeça (23,1 cm) e já no tamanho do modelo (x 1,33):
#   topo da cabeça ao osso do ombro 31,6 cm -> 42 | meia largura no osso do ombro 20,8 -> 27,6 | meia largura com os braços 25,5 -> 33,8 | pescoço, raio 6,3 -> 8,3
#   ombro ao cotovelo 30 -> 40 | cotovelo ao punho 26,7 -> 35 | mão 19,3 -> 25,7 | meia largura do quadril sentado 18,9 -> 25
# A linha do ombro cai uns 19 graus do pescoço ao braço. A versão 1 caía 30 e escondia o pescoço; a versão 2 desceu o ombro para 37 graus e ficou com cara de sino.
def tronco(P, g=0.0):
    S = esp(P); d = ovo(P, (0, 112, -4), (21 + g, 24, 14.2 + g)); d = une(d, ovo(P, (0, 85, -4.5), (18.4 + g, 27, 13.2 + g)), 9); d = une(d, ovo(P, (0, 60, -6), (23 + g, 15, 17 + g)), 9)
    d = une(d, fio(S, [(0, 137, -3.2), (9, 134.8, -3.8), (19, 131.4, -4.0), (26.6, 126.0, -3.4)], [6.3 + g * .5, 6.5 + g * .5, 6.5 + g * .6, 5.9 + g * .7]), 6); return une(d, ovo(S, (10.5, 117, 5), (10.5 + g, 11.5 + g, 7.6 + g)), 8)
corpos.tronco = tronco; corpos.SAIA = .88
def ombro_de_gente(p):
    """O peito abre: do meio das costas para cima o corpo recua, até o pescoço ficar por cima do quadril e a orelha quase por cima do ombro."""
    y, z = p[:, 1], p[:, 2]; t = passo(88, 128, y); q = p.copy(); q[:, 1] = y - 3.0 * t; q[:, 2] = z - 3.4 * t; return q
def senta_solto(p):
    """Ninguém senta espelhado: um pé vai para a frente, o outro recua para baixo da cadeira, os joelhos abrem diferente e as pontas dos pés viram para fora."""
    x, y, z = p[:, 0], p[:, 1], p[:, 2]; e = passo(-5, 5, x); j = passo(12, 44, z); b = 1 - passo(6, 58, y); q = p.copy(); l = 2 * e - 1; pe = passo(24, 12, y) * passo(22, 34, z)
    q[:, 0] = x + j * (3.4 * e - 1.2 * (1 - e)) + b * j * (1.8 * e + .6 * (1 - e)); q[:, 2] = z + b * passo(10, 30, z) * (8.0 * e - 9.0 * (1 - e)); g = np.radians(13 * e + 9 * (1 - e)) * pe * l
    c = np.c_[20 * l, np.full(len(p), 44.)]; dx, dz = x - c[:, 0], z - c[:, 1]; q[:, 0] += np.cos(g) * dx + np.sin(g) * dz - dx; q[:, 2] += np.cos(g) * dz - np.sin(g) * dx - dz; return q
SOLTO = False
def veste(p, n): # aplica a mudança de corpo e vira as normais junto
    F = (lambda q: senta_solto(ombro_de_gente(q))) if SOLTO else ombro_de_gente; p = p.astype(float)
    e = .05; J = np.stack([(F(p + d) - F(p - d)) / (2 * e) for d in np.eye(3) * e], 2); m = np.linalg.solve(np.transpose(J, (0, 2, 1)), n[:, :, None].astype(float))[:, :, 0]; return F(p).astype(np.float32), (m / np.linalg.norm(m, axis=1, keepdims=True)).astype(np.float32)
def estreito(nome, f, lo, hi, h, cor, pint, k, lx): # duro() com a largura do corpo encolhida
    p, n, t = enxuga(malha(f, lo, hi, h), k); p[:, 0] *= lx; n[:, 0] /= lx; n /= np.linalg.norm(n, axis=1, keepdims=True); c = tinta(p, cor); pint and pint(c, p / v(lx, 1, 1)); p, n = veste(p, n); o = np.zeros((len(p), 4), np.uint8); w = np.zeros((len(p), 4), np.float32); w[:, 0] = 1; grava(nome, (p, n, t, c, o, w), ["quadril", "peito"])
def colarinho(P, alto=141.5): # camisa engomada: colarinho em pé com as pontas viradas
    d = np.maximum(tronco(P, -.2), 90 - P[..., 1]); g = haste(P, (0, 126, -1.0), (0, alto + 3, .9), 9.4, 7.6); g = np.maximum(g, P[..., 1] - alto - .16 * P[..., 2]); d = une(d, g, 1.5); d = np.maximum(d, -haste(P, (0, 139.5, .1), (0, 152, 2), 7.4, 6.9))
    S = esp(P); aba = caixa(S, (3.6, alto - 1.6, 8.6), (2.3, 2.0, .35), .3, (-10, 26, 24)); return une(d, aba, .3)
def gravata(P, laco): # laço de gravata preta sobre a camisa
    S = esp(P); n = ovo(P, (0, 134.8, 10.6), (1.7, 1.5, 1.3)) if laco else ovo(P, (0, 136.0, 9.9), (2.9, 2.3, 1.7))
    if laco: d = une(n, tira(ovo(S, (4.0, 135.0, 10.2), (3.3, 1.9, 1.1), (0, 14, 10)), ovo(S, (4.6, 135.0, 11.3), (1.9, .7, .8), (0, 14, 10)), .4), .5); return une(d, haste(S, (1.0, 134, 10.8), (3.0, 129.5, 12.3), .8, 1.0), .4)
    L = [(0, 135, 10.4), (.2, 129, 13.2), (.1, 122, 15.0), (0, 112, 15.4), (0, 102, 14.0)]; q = P * v(1, 1, 1); return une(n, fio(np.stack([q[..., 0] * .62, q[..., 1], q[..., 2]], -1), L, [1.2, 1.5, 1.9, 2.1, 2.2]), .5)
def colete_cidade(P, barriga=0.0):
    S = esp(P); x, y, z = S[..., 0], P[..., 1], P[..., 2]; d = tronco(P, .9)
    if barriga: d = une(d, ovo(P, (0, 80, 4), (15 + barriga, 19, 11 + barriga)), 6)
    d = d - np.clip(dobras(P, .35), -.5, .5); d = np.maximum(d, 60 + .25 * x - y); d = tira(d, ovo(S, (28, 120, -3), (9.5, 15, 13)), 1.2); ab = np.interp(y, [60, 98, 106, 134, 142], [.2, .2, 2.0, 8.0, 8.5]); d = tira(d, np.maximum(x - ab, -(z - 2)), .4); d = np.maximum(d, -tronco(P, -1.4))
    d = corta(d, y - 131 - .25 * np.abs(P[..., 0]), .8)
    for q in BOTOES.get(barriga, []): d = une(d, ovo(P, q, (1.0, 1.0, .75)), .05)
    for q in BOLSO.get(barriga, []): d = une(d, ovo(P, q, (.9, .5, .7)), .5)
    return d
BOTOES = {}
def botoes(b): BOTOES[b] = []; BOTOES[b] = cola(None, lambda q: colete_cidade(q, b), [(1.9, 66 + 7.4 * k, 18) for k in range(5)]).tolist()
def casaca(P): # sobrecasaca abotoável, sem as pregas de roupa achada da criatura
    d = casaco(P); return d
def calcas_cidade(P): # sem a prega caída entre as pernas: o vão fica reto e fundo, na sombra do assento
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; vao = np.maximum(np.maximum(np.abs(x) - 7.5, 8.0 - z), y - 74); return corta(calcas(P), -vao, 2.5)
BOLSO = {}
def corrente(nome, barriga, lx): # corrente do relógio, elo por elo, do bolso à casa do colete
    u = np.linspace(0, 1, 34); L = cola(None, lambda q: colete_cidade(q, barriga) - .35, np.stack([-11.0 + 14.6 * u, 85.2 - 9.5 * np.sin(np.pi * u) * (1 - .3 * u) - 1.6 * u, 0 * u + 20], 1)); T = np.gradient(L, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
    def f(P):
        d = np.full(P.shape[:-1], 9., np.float32)
        for i, (c, t) in enumerate(zip(L, T)): d = np.minimum(d, haste(P, c - t * .3, c + t * .3, .3 if i % 2 else .19))
        return d
    estreito(f"{nome}-corrente", f, L.min(0) - 1, L.max(0) + 1, .11, "#E9B552", None, .6, lx)
def roupas(nome, lx, casaco_, colete_, calca, barriga, laco, corrente_):
    if corrente_: BOLSO[barriga] = cola(None, lambda q: tronco(q, .9) if not barriga else colete_cidade(q, barriga), [(-15.2 + .7 * k, 86 + .05 * k, 16) for k in range(9)]).tolist()
    botoes(barriga); listra = lambda c, p: pinta(c, .35 * (np.sin(np.arctan2(p[:, 0], p[:, 2]) * 60) > .82), "#1C2124")
    estreito(f"{nome}-casaco", casaca, (-42, 18, -34), (42, 150, 32), .5, casaco_, None, .45, lx); estreito(f"{nome}-camisa", colarinho, (-36, 44, -26), (36, 150, 26), .5, "#F3EBD8", None, .4, lx); estreito(f"{nome}-gravata", lambda P: gravata(P, laco), (-10, 96, 4), (10, 140, 20), .25, "#20262A", None, .5, 1.0)
    estreito(f"{nome}-colete", lambda P: colete_cidade(P, barriga), (-34, 54, -30), (34, 148, 32), .45, colete_, None, .5, lx); estreito(f"{nome}-calcas", calcas_cidade, (-36, 11, -26), (36, 78, 60), .55, calca, listra if corrente_ else None, .45, lx); estreito(f"{nome}-botas", corpos.botas, (-30, -1, 30), (30, 26, 72), .4, "#1E1A18", None, .4, lx)
def roupas_bento():
    global SOLTO; SOLTO = True; roupas("bento", .95, "#454B52", "#7C2F2B", "#59605F", 3.5, True, True); corrente("bento", 3.5, .95)
def roupas_filho():
    global SOLTO; SOLTO = False; roupas("filho", .90, "#3A4148", "#333A40", "#3A4148", 0.0, False, False)
# ---------- a mesa ----------
def rigida(nome, f, lo, hi, h, cor, pint=None, k=.5): p, n, t = enxuga(malha(f, lo, hi, h), k) if k < 1 else malha(f, lo, hi, h); c = tinta(p, cor); pint and pint(c, p); grava(nome, (p, n, t, c, *rigido(p)))
def garfo(P): # dentes para +y, origem onde os dedos seguram (cabo), costas da concha para -z
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; d = fio(P, [(0, -7.5, .3), (0, -3, 0), (0, 3, .1), (0, 6.2, .5)], [.42, .3, .24, .26]); d = une(d, caixa(P, (0, -6.6, .28), (.62, 1.6, .13), .12), .4)
    zc = .55 - .55 * np.sin(np.clip((y - 6) / 6, 0, 1) * np.pi) + .35 * np.clip((y - 10) / 3, 0, 1); q = np.stack([x, y, z - zc], -1); d = une(d, np.maximum(ovo(q, (0, 7.9, 0), (1.15, 1.9, .5)), np.abs(q[..., 2]) - .13), .3)
    for i in (-1.5, -.5, .5, 1.5): d = np.minimum(d, haste(q, (i * .62, 8.2, 0), (i * .62, 12.6, 0), .19, .11))
    return d
def faca(P):
    x, y, z = P[..., 0], P[..., 1], P[..., 2]; d = caixa(P, (0, -5.9, 0), (.55, 6.1, .42), .4); l = np.maximum(np.maximum(np.abs(z) - .09, np.abs(x + .1) - .95 + .5 * passo(9, 13.4, y)), np.maximum(-y, y - 13.4)); return une(d, l, .25)
def monte(P, c, r, amp, esc, sem): return ovo(P, c, r) - amp * ruido(P, esc, sem) - amp * .6 * ruido(P, esc * 2.1, sem + 9)
def comida(P): # arroz, feijão, bife e couve, dentro do prato (raio 9)
    d = np.minimum(monte(P, (-3.2, .9, 1.8), (4.4, 2.5, 4.1), .13, 5.5, 1), monte(P, (3.6, .5, 2.6), (4.0, 1.5, 3.5), .16, 3.6, 2)); d = np.minimum(d, une(ovo(P, (2.4, 1.0, -3.6), (4.7, 1.0, 2.9), (0, 18, 0)), ovo(P, (4.6, 1.1, -2.6), (2.4, .9, 2.2)), 1.5) - .09 * np.sin(P[..., 0] * 1.7 + P[..., 2] * .7))
    c = ovo(P, (-4.4, .7, -4.0), (3.4, 1.4, 2.6)); return np.minimum(c - .28 * np.sin(P[..., 0] * 3.1 + 2 * np.sin(P[..., 2] * 1.3)) * np.cos(P[..., 2] * 2.6 + P[..., 1]), np.maximum(d, -P[..., 1] - .4))
def pinta_comida(c, p):
    pinta(c, 1.0 * (ovo(p, (3.6, .5, 2.6), (4.2, 1.9, 3.7)) < .1) * (p[:, 0] > .6), "#5A2A1C"); pinta(c, 1.0 * (ovo(p, (3.0, 1.0, -3.4), (5.4, 1.5, 3.4), (0, 18, 0)) < .1) * (p[:, 2] < -.6), "#8A4A2C"); pinta(c, .6 * passo(.3, .9, np.sin(p[:, 0] * 2.2 + p[:, 2])) * (p[:, 2] < -.6) * (p[:, 0] > -.8) * (p[:, 1] > 1.2), "#4A2116"); pinta(c, 1.0 * (ovo(p, (-4.4, .7, -4.0), (3.9, 1.9, 3.1)) < .1) * (p[:, 2] < -1.6), "#3E6B3A")
def pao(P): d = ovo(P, (0, 2.6, 0), (8.6, 3.3, 3.9)); return np.maximum(d + .5 * passo(.55, .15, np.abs(((P[..., 0] * .8 + P[..., 2] * .5 + 20) % 4.0) - 2.0)) * passo(3.6, 4.8, P[..., 1]), -P[..., 1])
def mesa():
    rigida("garfo", garfo, (-1.8, -9, -1.2), (1.8, 13.4, 1.6), .1, "#D9DDD6"); rigida("faca", faca, (-1.8, -12.8, -.9), (1.8, 14, .9), .1, "#D9DDD6", lambda c, p: pinta(c, passo(.2, -.1, p[:, 1]), "#EADFC2")); rigida("comida", comida, (-10, -.8, -8.6), (10, 5, 8), .12, "#F4EBD2", pinta_comida); rigida("pao", pao, (-9.4, -.4, -4.8), (9.4, 6.6, 4.8), .16, "#C98A45", lambda c, p: pinta(c, passo(.6, .3, np.abs(((p[:, 0] * .8 + p[:, 2] * .5 + 20) % 4.0) - 2.0)) * passo(3.6, 4.8, p[:, 1]), "#F0D9A8"))
CARNE = dict(gordo=1.36, larga=1.2, abre=3.5)
def mao_bento(): maos.faz("bento-mao", .92, 0, "#E3AE88", "#CF9672", "#F2D6BE", "#A9684C", False, None, **CARNE)
def mao_filho(): maos.faz("filho-mao", .94, 0, "#F0BC95", "#DD9A76", "#FBE2CE", "#C4805F", False, None, **dict(CARNE, gordo=1.3))
def bento(): bento_cabeca(); bento_cabelo(); bento_olho()
def filho(): filho_cabeca(); filho_cabelo(); amigo_cabelo(); filho_olho()
if __name__ == "__main__": [globals()[k]() for k in sys.argv[1:]]
