# Série "Identidade protegida": como se faz um episódio

O molde está em `docs/series/FORMATO_DEPOIMENTO.md`. Aqui, só como o código funciona.

**Compartilhado (não mexer por episódio):** `estudio.ts` (cadeira, painel de luz, microfone, os três enquadramentos `aberto`, `medio` e `maos`, a luz que sobe), `filme.ts` (monta tudo em função do tempo, passagens e capa), `letreiro.ts` (legenda, etiqueta que vira ano, livro e autor, frase da capa), `tinta3d.ts` (cor chapada com pontilhado), `gente3d.ts` e `mao3d.ts` (corpo, braço e mão com juntas; o punho não passa do limite humano).

**Por episódio:**
1. `src/depoimentos.json`: ficha, som, frase da capa, enquadramentos, até 3 planos da história, tempos da revelação e a legenda (`|` quebra linha, `/` troca o bloco, `*destaque*`; as palavras têm de ser as da voz).
2. `src/depoimento/fichas.ts`: roupa e proporções do personagem. As formas são esculpidas em `scripts/depoimento/` (`cabecas.py`, `maos.py`, `corpos.py`).
3. `src/depoimento/episodios/<id>.ts` (atuação na cadeira) e `<id>-planos.ts` (os planos fora dela), registrados em `episodios/index.ts`.

**Ordem, de `videos/`:**
```
bash scripts/depoimento/preparar.sh          # esculturas (public/depoimento/*.bin, fora do git) e tempos da voz
python3 scripts/depoimento/mixar.py <id>     # voz montada + música + efeitos em public/audio/depoimento/<id>.wav
node scripts/depoimento/render.mjs <id> out/depoimento/capa.jpg capa
node scripts/depoimento/render.mjs <id> out/depoimento/<id>.mp4 3
```
O `render.mjs` faz os mesmos quadros da composição `Depoimento-<id>` sem a captura de tela do Remotion, que é bem mais lenta. Guarda trechos de 60 quadros em `<saida>.partes/`: se cortar no meio, rodar de novo continua de onde parou. Mudou o desenho, apagar os trechos daquele tempo.
