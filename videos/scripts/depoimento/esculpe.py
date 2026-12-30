"""Oficina de escultura dos depoimentos: formas em campo de distância (cm) → malha com cor e ossos → public/depoimento/<nome>.bin
Eixos: y para cima, z para quem assiste, x para a direita da tela. Quem usa: gente.py (cabeças, mãos, corpos)."""
import json, os, pathlib, struct
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from skimage import measure
FIOS = min(4, os.cpu_count() or 1)
SAI = pathlib.Path(__file__).resolve().parent.parent.parent / "public/depoimento"
v = lambda *a: np.array(a, np.float32)
# ---------- formas (P: ...x3) ----------
def bola(P, c, r): return np.linalg.norm(P - v(*c), axis=-1) - r
def ovo(P, c, r, g=None):
    q = P - v(*c)
    if g is not None: q = q @ rot(*g)
    r = v(*r); a = np.linalg.norm(q / r, axis=-1); b = np.linalg.norm(q / (r * r), axis=-1); return a * (a - 1) / np.maximum(b, 1e-6)
def rot(x=0, y=0, z=0):
    x, y, z = np.radians([x, y, z]); cx, sx, cy, sy, cz, sz = np.cos(x), np.sin(x), np.cos(y), np.sin(y), np.cos(z), np.sin(z)
    return (np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])).astype(np.float32)
def haste(P, a, b, ra, rb=None): # cápsula de raio variável
    rb = ra if rb is None else rb; a, b = v(*a), v(*b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def linha(P, pts, rs): 
    d = haste(P, pts[0], pts[1], rs[0], rs[1])
    for i in range(1, len(pts) - 1): d = np.minimum(d, haste(P, pts[i], pts[i + 1], rs[i], rs[i + 1]))
    return d
def fio(P, pts, rs, n=6): # haste ao longo de uma curva suave (Catmull-Rom)
    a = np.array(pts, float); a = np.vstack([2 * a[0] - a[1], a, 2 * a[-1] - a[-2]]); o, r = [], []
    for i in range(1, len(a) - 2):
        for u in np.arange(n) / n: o.append(.5 * (2 * a[i] + (a[i + 1] - a[i - 1]) * u + (2 * a[i - 1] - 5 * a[i] + 4 * a[i + 1] - a[i + 2]) * u * u + (3 * a[i] - a[i - 1] - 3 * a[i + 1] + a[i + 2]) * u ** 3)); r.append(rs[i - 1] + (rs[i] - rs[i - 1]) * u)
    return linha(P, o + [a[-2]], r + [rs[-1]])
def junto(d, P, pts, f, folga=1.6): # aplica f(d, P) só perto dos pontos: detalhe pequeno não precisa olhar o corpo inteiro
    a = np.array(pts, np.float32); m = np.all((P > a.min(0) - folga) & (P < a.max(0) + folga), -1)
    if m.any(): d[m] = f(d[m], P[m])
    return d
def caixa(P, c, m, r=0, g=None):
    q = P - v(*c)
    if g is not None: q = q @ rot(*g)
    q = np.abs(q) - v(*m) + r; return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def une(a, b, k=0): 
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k / 4
def tira(a, b, k=0): return -une(-a, b, k)
def corta(a, b, k=0): return -une(-a, -b, k)
def esp(P): return np.concatenate([np.abs(P[..., :1]), P[..., 1:]], -1) # espelha: só o lado x > 0
passo = lambda e0, e1, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - e0) / (e1 - e0), 0, 1))
# ---------- malha ----------
def malha(f, lo, hi, h, corte=True):
    lo, hi = np.array(lo, float), np.array(hi, float); n = np.ceil((hi - lo) / h).astype(int) + 1; ax = [lo[i] + h * np.arange(n[i]) for i in range(3)]; D = np.empty(n, np.float32)
    def fatia(i): D[i:i + 12] = f(np.stack(np.meshgrid(ax[0][i:i + 12], ax[1], ax[2], indexing="ij"), -1).astype(np.float32))
    with ThreadPoolExecutor(FIOS) as e: list(e.map(fatia, range(0, n[0], 12)))
    p, t, _, _ = measure.marching_cubes(D, 0, spacing=(h,) * 3, allow_degenerate=False); p = (p + lo).astype(np.float32); e = h * .7
    g = np.stack([f(p + e * np.eye(3, dtype=np.float32)[k]) - f(p - e * np.eye(3, dtype=np.float32)[k]) for k in range(3)], -1); g /= np.linalg.norm(g, axis=1, keepdims=True) + 1e-9
    a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]
    if (np.cross(b - a, c - a) * g[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    return p, g, t.astype(np.uint32)
def inteiro(m): # joga fora as ilhas soltas: fica só o maior pedaço
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    p, n, t = m; _, r = connected_components(coo_matrix((np.ones(len(t) * 2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), (len(p),) * 2), directed=False); f = r == np.bincount(r).argmax(); novo = np.cumsum(f) - 1; return p[f], n[f], novo[t[f[t[:, 0]]]].astype(np.uint32)
def enxuga(m, k): # menos triângulos onde a forma é lisa; as normais vêm da malha cheia
    import fast_simplification as fs; from scipy.spatial import cKDTree
    p, n, t = m; q, u = fs.simplify(p, t.astype(np.int32), target_reduction=1 - k, agg=3); _, i = cKDTree(p).query(q, k=4); s = n[i].mean(1); return q.astype(np.float32), s / (np.linalg.norm(s, axis=1, keepdims=True) + 1e-9), u.astype(np.uint32)
def junta(*M): # une malhas (p, n, t, cor, ossos, pesos)
    o = 0; T = []
    for m in M: T.append(m[2] + o); o += len(m[0])
    return tuple(np.concatenate([m[i] for m in M]) if i != 2 else np.concatenate(T).astype(np.uint32) for i in range(6))
def espelha(m, troca=None): # malha do outro lado
    p, n, t, c, o, w = [x.copy() for x in m]; p[:, 0] *= -1; n[:, 0] *= -1; return p, n, t[:, ::-1], c, (o if troca is None else troca[o]), w
def rigido(p, osso=0): o = np.zeros((len(p), 4), np.uint8); o[:, 0] = osso; w = np.zeros((len(p), 4), np.float32); w[:, 0] = 1; return o, w
def grava(nome, m, ossos=None, extra=None):
    p, n, t, c, o, w = m; SAI.mkdir(parents=True, exist_ok=True); w = np.round(w / w.sum(1, keepdims=True) * 255).astype(np.uint8); w = w.astype(int); w[np.arange(len(w)), w.argmax(1)] += 255 - w.sum(1); w = w.astype(np.uint8)
    cab = json.dumps({"v": len(p), "i": int(t.size), "ossos": ossos or [], **(extra or {})}, separators=(",", ":")).encode(); cab += b" " * (-len(cab) % 4)
    dados = b"".join([struct.pack("<I", len(cab)), cab, p.astype("<f4").tobytes(), np.c_[np.round(n * 127), np.zeros(len(n))].astype(np.int8).tobytes(), c.astype(np.uint8).tobytes(), o.astype(np.uint8).tobytes(), w.tobytes(), t.astype("<u4").tobytes()])
    (SAI / f"{nome}.bin").write_bytes(dados); print(f"{nome}: {len(p)} pontos, {len(dados)/1e6:.1f} MB")
hexa = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float)
def tinta(p, base): c = np.zeros((len(p), 4)); c[:, :3] = hexa(base); return c
def pinta(c, onde, cor, brilho=None): # onde: 0 a 1
    onde = np.clip(onde, 0, 1)[:, None]; c[:, :3] = c[:, :3] * (1 - onde) + hexa(cor) * onde
    if brilho is not None: c[:, 3:] = c[:, 3:] * (1 - onde) + brilho * onde
def ruido(P, esc, sem=0): # ruído suave barato: soma de senos em direções sorteadas
    r = np.random.default_rng(sem); s = 0
    for i in range(6): d = r.normal(size=3); d /= np.linalg.norm(d); s = s + np.sin((P @ d.astype(np.float32)) * esc * (1 + .45 * i) + r.uniform(0, 6.3)) / (1 + .5 * i)
    return s / 3
