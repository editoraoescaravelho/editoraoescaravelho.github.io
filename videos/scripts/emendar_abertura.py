"""Troca só a abertura de um Reels já narrado, sem regravar o resto (regra dos 2 primeiros segundos, 12/12/2026).

Uso (de dentro de videos/):
  1. em src/reels.json, mude a fala da 1ª batida e acrescente
     "aberturas": [{"id": "gancho2", "fala": <a mesma fala nova>, "substitui": true}]
  2. python3 scripts/gerar_voz.py <id> --abertura gancho2     (grava só o gancho, com a entonação de quem continua)
  3. python3 scripts/emendar_abertura.py <id> gancho2

Também vale para as pontes do SeGostouLeia (src/pontes.json). Com "batidas": [fala1, fala2, ...] no lugar de
"fala", a abertura troca as N primeiras batidas (o gancho e a frase que o completa), e o corte cai na pausa
antes da batida N+1.

Emenda o MP3 do gancho com a narração original a partir do meio da pausa depois da 1ª batida, por cópia de
quadros MP3 (sem recomprimir), e refaz os tempos de src/narracao/<id>.json (batidas e palavras deslocadas).
O original fica em out/emenda/. Confira a sincronia com a correlação que o script imprime (deve dar 0 ms).
"""
import hashlib, json, shutil, subprocess, sys
from pathlib import Path

import numpy as np

raiz = Path(__file__).resolve().parent.parent
ident, ab = sys.argv[1], sys.argv[2]
tmp = raiz / "out" / "emenda"; tmp.mkdir(parents=True, exist_ok=True)


def dur(p): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)]).decode())
def ff(*a): subprocess.run(["ffmpeg", "-v", "error", "-y", *a], check=True)
def pcm(p, ss, t): return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-ss", str(ss), "-t", str(t), "-i", str(p), "-ac", "1", "-ar", "8000", "-f", "s16le", "-"]), np.int16).astype(float)


reel = next(r for r in json.loads((raiz / "src/reels.json").read_text())["reels"] + json.loads((raiz / "src/pontes.json").read_text())["pontes"] if r["id"] == ident)
abertura = next(a for a in reel["aberturas"] if a["id"] == ab)
K = len(abertura.get("batidas") or [1])  # quantas batidas do começo a abertura troca
nj, nm = raiz / f"src/narracao/{ident}.json", raiz / f"public/audio/voz/{ident}.mp3"
aj, am = raiz / f"src/narracao/{ident}-abertura-{ab}.json", raiz / f"public/audio/voz/{ident}-abertura-{ab}.mp3"
orig_j, orig_m = tmp / f"{ident}.orig.json", tmp / f"{ident}.orig.mp3"
shutil.copy(nj, orig_j); shutil.copy(nm, orig_m)
N, A = json.loads(nj.read_text()), json.loads(aj.read_text())
b0, b1 = N["batidas"][K - 1], N["batidas"][K]
g = (b1["inicio"] - b0["fim"]) / 2  # metade da pausa original: o corte cai no silêncio
C = b0["fim"] + g
ff("-i", str(am), "-t", f"{A['batidas'][K - 1]['fim'] + g:.3f}", "-c", "copy", str(tmp / f"{ident}.a.mp3"))
ff("-ss", f"{C:.3f}", "-i", str(orig_m), "-c", "copy", str(tmp / f"{ident}.b.mp3"))
(tmp / f"{ident}.lst").write_text(f"file '{tmp}/{ident}.a.mp3'\nfile '{tmp}/{ident}.b.mp3'\n")
ff("-f", "concat", "-safe", "0", "-i", str(tmp / f"{ident}.lst"), "-c", "copy", str(nm))
corte = dur(orig_m) - dur(tmp / f"{ident}.b.mp3")
d = dur(tmp / f"{ident}.a.mp3") - corte
n0, nA = b0["palavras"][1], len(A["palavras"])
k = nA - n0
pal = A["palavras"] + [{**w, "inicio": round(w["inicio"] + d, 3), "fim": round(w["fim"] + d, 3)} for w in N["palavras"][n0:]]
bat = [{"id": N["batidas"][i]["id"], "inicio": 0.0 if i == 0 else A["batidas"][i]["inicio"], "fim": A["batidas"][i]["fim"], "palavras": A["batidas"][i]["palavras"]} for i in range(K)] + [
    {**b, "inicio": round(b["inicio"] + d, 3), "fim": round(b["fim"] + d, 3), "palavras": [b["palavras"][0] + k, b["palavras"][1] + k]} for b in N["batidas"][K:]]
# a marca passa a ser a do roteiro novo, para o gerar_voz.py não regravar tudo achando que mudou
texto = " ".join((f"[{b['tag']}] " if b.get("tag") else "") + b["fala"] for b in reel["roteiro"])
marca = hashlib.sha1((N["voz"] + N["modelo"] + texto).encode()).hexdigest()[:12]
N.update(duracao=round(dur(nm), 3), marca=marca, batidas=bat, palavras=pal, emenda={"gancho": ab, "delta": round(d, 3), "corte_original": round(corte, 3)})
nj.write_text(json.dumps(N, ensure_ascii=False, indent=1) + "\n")
aj.unlink(); am.unlink()
for t in [b["inicio"] for b in json.loads(orig_j.read_text())["batidas"][2::3]]:
    a, b = pcm(orig_m, t - 1, 2), pcm(nm, t + d - 1.25, 2.5)
    print(f"{ident}: sincronia em {t:.1f} s: {(np.argmax(np.correlate(b, a, 'valid')) / 8000 - 0.25) * 1000:+.0f} ms")
print(f"{ident}: delta {d:+.3f} s, duração {N['duracao']} s")
