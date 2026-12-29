#!/usr/bin/env python3
"""Série "Culpado ou inocente?": põe a tomada escolhida na linha do tempo do vídeo, sem tratar a voz.
Uso (em videos/): montar_voz_julgamento.py <id>   (numpy, librosa, soundfile)
Lê src/julgamentos.json (escolhida, folga, pausas antes de uma batida ou de uma palavra) e grava
  public/audio/voz/<id>.mp3 e src/narracao/<id>.json  : a tomada crua e os tempos dela
  public/audio/voz/<id>-montada.wav                   : folga + voz + pausas, na duração do vídeo (para o ambiente de sala)
  src/narracao/<id>-video.json                        : tempos de cada batida e palavra no vídeo, e onde cada pausa entrou
O corte de cada pausa cai no ponto mais silencioso entre as duas palavras."""
import json, pathlib, shutil, sys
import librosa, numpy as np, soundfile as sf

R = pathlib.Path(__file__).resolve().parent.parent
ident = sys.argv[1]
ep = next(e for e in json.loads((R / "src/julgamentos.json").read_text())["episodios"] if e["id"] == ident)
t = f"{ident}-t{ep['escolhida']}"
VOZ, NAR = R / "public/audio/voz", R / "src/narracao"
shutil.copyfile(VOZ / f"{t}.mp3", VOZ / f"{ident}.mp3")
n = json.loads((NAR / f"{t}.json").read_text())
n["arquivo"] = f"audio/voz/{ident}.mp3"; n["tomada"] = ep["escolhida"]
(NAR / f"{ident}.json").write_text(json.dumps(n, ensure_ascii=False, indent=1) + "\n")

SR = 48000
y, _ = librosa.load(VOZ / f"{ident}.mp3", sr=SR)
pal, bat = n["palavras"], {b["id"]: b for b in n["batidas"]}
h = int(0.01 * SR)
e = np.sqrt(np.convolve(y**2, np.ones(h) / h, "same"))
cortes = []
for p in ep["pausas"]:
    i = bat[p["antes"]]["palavras"][0] + p.get("palavra", 0)
    a, b = int((pal[i - 1]["inicio"] + 0.6 * (pal[i - 1]["fim"] - pal[i - 1]["inicio"])) * SR), int((pal[i]["inicio"] + 0.08) * SR)
    quieto = np.convolve(e[a:b], np.ones(int(0.06 * SR)) / int(0.06 * SR), "same")
    k = a + int(quieto.argmin())
    cortes.append({"i": i, "corte": k, "s": p["s"], "db": 20 * np.log10(e[k] + 1e-6), "antes": pal[i]["t"]})
soma = lambda i: ep["folga"] + sum(c["s"] for c in cortes if c["i"] <= i)
fala = [np.zeros(int(ep["folga"] * SR))]
ant = 0
for c in cortes:
    fala += [y[ant: c["corte"]], np.zeros(int(c["s"] * SR))]
    ant = c["corte"]
x = np.concatenate(fala + [y[ant:]])
N = int(ep["duracao"] * SR)
x = np.pad(x, (0, max(0, N - len(x))))[:N]
sf.write(VOZ / f"{ident}-montada.wav", x, SR, subtype="PCM_16")
pv = [{"t": w["t"], "inicio": round(w["inicio"] + soma(i), 3), "fim": round(w["fim"] + soma(i), 3)} for i, w in enumerate(pal)]
bv = [{"id": b["id"], "inicio": pv[b["palavras"][0]]["inicio"], "fim": pv[b["palavras"][1] - 1]["fim"], "palavras": b["palavras"]} for b in n["batidas"]]
(NAR / f"{ident}-video.json").write_text(json.dumps({"arquivo": f"audio/voz/{ident}-montada.wav", "duracao": ep["duracao"], "tomada": ep["escolhida"], "folga": ep["folga"],
    "pausas": [{"antes_de": c["antes"], "na_gravacao": round(c["corte"] / SR, 3), "segundos": c["s"]} for c in cortes], "batidas": bv, "palavras": pv}, ensure_ascii=False, indent=1) + "\n")
print([(c["antes"], round(c["corte"] / SR, 2), round(c["db"])) for c in cortes])
for b in bv: print(f"  {b['inicio']:6.2f}-{b['fim']:6.2f}  {b['id']}")
