#!/usr/bin/env python3
"""Tempo de cada palavra e de cada efeito no áudio montado de um depoimento.
Uso (de videos/): python3 scripts/depoimento/tempos.py <montagem> <id>   ex.: depo-visita-fundo a-visita
Roda a mesma montagem do montar_ouvir.py, guarda a voz em public/audio/depoimento/<id>-voz.wav e grava src/depoimento/tempos/<id>.json."""
import sys, json, pathlib, types
R = pathlib.Path(__file__).resolve().parent.parent.parent; mont, ident = sys.argv[1:3]
sys.path.insert(0, str(R / "scripts")); wav = R / f"public/audio/depoimento/{ident}-voz.wav"; wav.parent.mkdir(parents=True, exist_ok=True)
fonte = (R / "scripts/montar_ouvir.py").read_text()
# o corte da montagem tira a sobra de silêncio do começo: anota quanto, para saber onde cada palavra cai
fonte = fonte.replace('    y = y[max(0, k[0] - int(.03 * SR)):', '    SOBRA[(nome, b0)] = B[b0]["corte"][0] + max(0, k[0] - int(.03 * SR)) / SR\n    y = y[max(0, k[0] - int(.03 * SR)):', 1)
fonte = fonte.replace('p = int(t * SR); faixa', 'LINHA.append((t, l)); p = int(t * SR); faixa', 1)
G = {"__file__": str(R / "scripts/montar_ouvir.py"), "__name__": "montagem", "SOBRA": {}, "LINHA": []}
sys.argv = ["montar_ouvir.py", mont, str(wav)]; exec(compile(fonte, "montar_ouvir.py", "exec"), G)
palavras, batidas, efeitos = [], [], []
for t, l in G["LINHA"]:
    if "efeito" in l: efeitos.append({"som": l["efeito"].split("/")[-1], "em": round(t, 3), **({"ritmo": [round(t + k, 3) for k in l["ritmo"]]} if "ritmo" in l else {})}); continue
    d = json.loads((R / "src/narracao" / f"{l['voz']}.json").read_text()); ids = [b["id"] for b in d["batidas"]]; a, z = ids.index(l["de"]), ids.index(l.get("ate", l["de"])); o = t - G["SOBRA"][(l["voz"], l["de"])]
    for b in d["batidas"][a:z + 1]:
        w = d["palavras"][b["palavras"][0]:b["palavras"][1]]; batidas.append({"id": b["id"] if "assinas" not in l["voz"] else "assina", "de": len(palavras), "ate": len(palavras) + len(w)})
        palavras += [{"t": x["t"], "em": round(x["inicio"] + o, 3), "fim": round(x["fim"] + o, 3)} for x in w]
import soundfile as sf
s = R / f"src/depoimento/tempos/{ident}.json"; s.parent.mkdir(parents=True, exist_ok=True)
s.write_text(json.dumps({"duracao": round(sf.info(wav).duration, 3), "batidas": batidas, "efeitos": efeitos, "palavras": palavras}, ensure_ascii=False, indent=0) + "\n")
