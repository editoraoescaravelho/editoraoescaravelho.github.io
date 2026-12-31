#!/usr/bin/env python3
"""Gera a narração de uma ponte (src/pontes.json › roteiro) no ElevenLabs, numa tomada só, com os tempos de cada palavra.

Uso (de dentro de videos/):  python3 scripts/gerar_voz.py <id-da-ponte> [--voz <voice_id>] [--refazer] [--abertura <id>]
Grava public/audio/voz/<id>.mp3 e src/narracao/<id>.json com:
  batidas: início/fim (s) de cada batida do roteiro (os cortes do vídeo ficam presos a esses tempos)
  palavras: cada palavra com início/fim (legenda sincronizada)
A voz e o modelo vêm de pontes.json › voz (ou --voz). A chave vem de ELEVENLABS_API_KEY; em sessões na nuvem
o proxy injeta a chave e qualquer valor serve. Nunca escrever a chave em arquivo.
Só gera de novo se o texto ou a voz mudou (ou com --refazer). O MP3 fica como o ElevenLabs entregou.
"""
import base64
import hashlib
import json
import os
import pathlib
import subprocess
import sys

raiz = pathlib.Path(__file__).resolve().parent.parent
args = sys.argv[1:]
ident = args[0]
# procura o roteiro nas pontes (SeGostouLeia), nos Reels curtos (src/reels.json), nos documentários (src/documentarios.json) e nos Reels de alcance (src/alcance.json)
candidatos = (json.loads((raiz / "src" / "pontes.json").read_text())["pontes"] + json.loads((raiz / "src" / "reels.json").read_text())["reels"]
              + json.loads((raiz / "src" / "documentarios.json").read_text())["documentarios"]
              + json.loads((raiz / "src" / "alcance.json").read_text())["reels"]
              + json.loads((raiz / "src" / "anuncios.json").read_text())["anuncios"]
              + json.loads((raiz / "src" / "vetores.json").read_text())["reels"]
              + json.loads((raiz / "src" / "julgamentos.json").read_text())["episodios"]
              + json.loads((raiz / "src" / "ouvir.json").read_text())["vozes"])
ponte = next(p for p in candidatos if p["id"] == ident)
voz = args[args.index("--voz") + 1] if "--voz" in args else ponte["voz"]["id"]
modelo = ponte["voz"].get("modelo", "eleven_v3")
roteiro = ponte["roteiro"]
# --abertura <id>: grava só o gancho de abertura (documentarios.json › aberturas), numa tomada curta à parte;
# a narração principal fica intacta e o vídeo toca o gancho antes dela
proxima = None
if "--abertura" in args:
    ab = next(a for a in ponte["aberturas"] if a["id"] == args[args.index("--abertura") + 1])
    # "substitui": o gancho troca a 1ª batida do roteiro (Reels), então a fala seguinte é a 2ª;
    # com "batidas" (lista de falas), troca as N primeiras batidas, e cada uma mantém o seu id e o seu corte
    if ab.get("batidas"):
        n = len(ab["batidas"])
        proxima = roteiro[n]["fala"]
        roteiro = [{"id": roteiro[i]["id"], "fala": f, **({"tag": ab["tag"]} if ab.get("tag") and i == 0 else {})} for i, f in enumerate(ab["batidas"])]
    else:
        proxima = roteiro[1 if ab.get("substitui") else 0]["fala"]
        roteiro = [{"id": "gancho", "fala": ab["fala"], **({"tag": ab["tag"]} if ab.get("tag") else {})}]
    ident = f"{ident}-abertura-{ab['id']}"
# "entonacao" (opcional): a mesma fala, palavra por palavra, escrita para a voz (maiúsculas na palavra que pede ênfase,
# reticências para o fôlego); a legenda continua mostrando a "fala"
for b in roteiro:
    if "entonacao" in b and len(b["entonacao"].split()) != len(b["fala"].split()):
        sys.exit(f"entonacao da batida {b['id']} precisa ter as mesmas palavras da fala")
# --tomada <n>: grava uma das tomadas (julgamentos.json › tomadas: tag de entrega e ajustes da voz) em <id>-t<n>, para escolher
tomada = ponte.get("tomadas", {}).get(args[args.index("--tomada") + 1]) if "--tomada" in args else None
if tomada:
    ident = f"{ident}-t{args[args.index('--tomada') + 1]}"
    if tomada.get("tag"):
        roteiro = [{**roteiro[0], "tag": tomada["tag"]}] + roteiro[1:]
    # a tomada pode trazer pontuação e tags próprias por batida (as palavras são sempre as mesmas)
    roteiro = [{**b, **({"entonacao": tomada["entonacao"][b["id"]]} if b["id"] in tomada.get("entonacao", {}) else {}),
                **({"tag": tomada["tags"][b["id"]]} if b["id"] in tomada.get("tags", {}) else {})} for b in roteiro]
# tags de entrega do eleven_v4/v3 (pontes.json › roteiro › tag): valem até a próxima, então só onde a entrega muda
if any("whisper" in str(b.get("tag", "")).lower() for b in roteiro):
    sys.exit("tag 'whispers' vetada pelo Mestre (15/12/2026): sem cochicho na narração")
# "separador" (ouvir.json): personagem de diálogo grava só as suas falas, cada uma num parágrafo, para sobrar silêncio entre elas
texto = ponte.get("separador", " ").join((f"[{b['tag']}] " if b.get("tag") else "") + b.get("entonacao", b["fala"]) for b in roteiro)
marca = hashlib.sha1((voz + modelo + texto).encode()).hexdigest()[:12]
mp3 = raiz / "public" / "audio" / "voz" / f"{ident}.mp3"
indice = raiz / "src" / "narracao" / f"{ident}.json"
mp3.parent.mkdir(parents=True, exist_ok=True)
indice.parent.mkdir(parents=True, exist_ok=True)
if indice.exists() and mp3.exists() and "--refazer" not in args and json.loads(indice.read_text()).get("marca") == marca:
    print("narração já está em dia")
    sys.exit(0)

corpo = {"text": texto, "model_id": modelo, "language_code": "pt"}
if modelo == "eleven_multilingual_v2":
    del corpo["language_code"]  # o v2 deduz o idioma pelo texto e não usa este campo
ajustes = (tomada or {}).get("ajustes") or ponte["voz"].get("ajustes")
if ajustes:
    corpo["voice_settings"] = ajustes
if proxima:
    corpo["next_text"] = proxima  # entonação de quem continua a frase seguinte, não de quem encerra
r = subprocess.run(
    ["curl", "-s", "--fail-with-body", "-X", "POST", f"https://api.elevenlabs.io/v1/text-to-speech/{voz}/with-timestamps?output_format=mp3_44100_128",
     "-H", f"xi-api-key: {os.environ.get('ELEVENLABS_API_KEY', 'proxy')}", "-H", "Content-Type: application/json", "-d", json.dumps(corpo)],
    capture_output=True,
)
if r.returncode:
    sys.exit("ElevenLabs recusou: " + r.stdout.decode()[:400])
resp = json.loads(r.stdout)
# o áudio fica exatamente como o ElevenLabs entregou: sem acelerar, sem nivelar, sem recomprimir
# (acelerar por software e recomprimir deixavam resíduo metálico; o ritmo vem da pontuação do roteiro)
mp3.write_bytes(base64.b64decode(resp["audio_base64"]))
RITMO = 1.0

al = resp.get("normalized_alignment") or resp["alignment"]
chars = al["characters"]
ini = [t / RITMO for t in al["character_start_times_seconds"]]
fim = [t / RITMO for t in al["character_end_times_seconds"]]
falado = "".join(chars)
# palavras
palavras, atual, t0 = [], "", None
for c, a, b in zip(chars, ini, fim):
    if c.isspace():
        if atual:
            palavras.append({"t": atual, "inicio": round(t0, 3), "fim": round(tf, 3)})
        atual, t0 = "", None
    else:
        if t0 is None:
            t0 = a
        atual += c
        tf = b
if atual:
    palavras.append({"t": atual, "inicio": round(t0, 3), "fim": round(tf, 3)})
# as tags [..] não são faladas: saem da lista de palavras
limpas, dentro = [], False
for w in palavras:
    dentro = dentro or w["t"].startswith("[")
    if not dentro:
        limpas.append(w)
    if w["t"].endswith("]"):
        dentro = False
palavras = limpas
# batidas: conta as palavras de cada fala (o texto falado pode vir normalizado, mas a contagem de palavras se mantém)
batidas, k = [], 0
for b in roteiro:
    n = len(b["fala"].split())
    grupo = palavras[k:k + n]
    if "entonacao" in b and len(grupo) == n:
        for w, escrita in zip(grupo, b["fala"].split()):
            w["t"] = escrita
    k += n
    batidas.append({"id": b["id"], "inicio": grupo[0]["inicio"], "fim": grupo[-1]["fim"], "palavras": [k - n, k]})
if k != len(palavras):
    print(f"AVISO: o roteiro tem {k} palavras e a fala veio com {len(palavras)}; confira os tempos das batidas", file=sys.stderr)
dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)]))
indice.write_text(json.dumps({"arquivo": f"audio/voz/{ident}.mp3", "duracao": round(dur, 3), "voz": voz, "modelo": modelo, "marca": marca, "ritmo": RITMO, "batidas": batidas, "palavras": palavras}, ensure_ascii=False, indent=1) + "\n")
print(f"{dur:.1f} s, {len(palavras)} palavras")
for b in batidas:
    print(f"  {b['inicio']:6.2f}–{b['fim']:6.2f}  {b['id']}")
