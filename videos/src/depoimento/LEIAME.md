# Série "Identidade protegida": como se faz um episódio

O molde está em `docs/series/FORMATO_DEPOIMENTO.md`. Aqui, só como o código funciona.

**Compartilhado (não mexer por episódio):** `estudio.ts` (cadeira, painel de luz, microfone, os três enquadramentos `aberto`, `medio` e `maos`, a luz que sobe), `filme.ts` (monta tudo em função do tempo, passagens e capa), `letreiro.ts` (legenda, etiqueta que vira ano, livro e autor, frase da capa), `tinta3d.ts` (cor chapada com pontilhado), `gente3d.ts` e `mao3d.ts` (corpo, braço e mão com juntas; o punho não passa do limite humano).

**Movimento (`movimento.ts`, também compartilhado):** as regras dos scripts do Mestre (`scripts/corpo/movimento.py`) portadas para cá. O episódio só dá poses-chave para `atuacaoHumana({ dura, tronco, cabeca, dir, esq, fala })`; ela põe a cascata entre as juntas (cabeça e tronco antes, mão depois, dedos por último), arranque rápido e chegada mansa, antecipação, mola, assentamento, respiração, troca de peso, dedos que arrastam e o corpo marcando as palavras fortes da voz. `viva` e `vidaMao` fazem o mesmo para as mãos dos planos fora da cadeira. O corpo (`gente3d.ts`) tem lombar, peito, clavículas, pescoço e joelhos: nada gira como peça única.
Regras que o Mestre cobrou (30/12/2026: "a movimentação ainda tá muito em blocos"): nunca animar gente só com passagem de pose a pose; gesto que dura mais de 1 s tem uma segunda pose no meio; a mão não volta sempre ao mesmo pouso; as duas mãos nunca chegam juntas.

**Por episódio:**
1. `src/depoimentos.json`: ficha, som, frase da capa, enquadramentos, até 3 planos da história, tempos da revelação e a legenda (`|` quebra linha, `/` troca o bloco, `*destaque*`; as palavras têm de ser as da voz).
2. `src/depoimento/fichas.ts`: roupa e proporções do personagem. As formas são esculpidas em `scripts/depoimento/` (`cabecas.py`, `maos.py`, `corpos.py`). Rosto torto de propósito: `torce` em `cabecas.py` e `olhos.torto` na ficha.
3. `src/depoimento/episodios/<id>.ts` (atuação na cadeira) e `<id>-planos.ts` (os planos fora dela), registrados em `episodios/index.ts`.

**Gente comum não é a criatura (Mestre, 30/12/2026: "o personagem tá muito corcunda, as mãos muito magras; no Frankenstein combina porque é um monstro, mas nesses não"):** corcunda, osso e veia à mostra são só de monstro. Gente comum senta com as costas eretas, ombros baixos e pescoço à vista (`ombro_de_gente` em `gente_comum.py`), cotovelos perto do corpo e mão cheia (`CARNE` em `gente_comum.py`, parâmetros `gordo`, `larga` e `abre` de `maos.py`; sem eles a mão sai igual à da criatura). Mudou o comprimento do braço: rodar os limites do corpo e conferir se a mão ainda alcança o que toca.

**Segurar papel ou dinheiro:** polegar por cima, lado do indicador por baixo, perto da ponta da nota. Uma mão segura o maço e o polegar empurra a próxima nota para fora; a outra pega pela ponta, leva e pousa no monte. Entre uma nota e outra a mão precisa de tempo para voltar (0,9 s ou mais): duas notas coladas dão um pulo.

**Faca de mesa:** `FACA` em `episodios/o-almoco-planos.ts`: indicador esticado em cima, na entrada da lâmina, polegar de lado, os outros dedos fechados embaixo do cabo. Objeto na mão nunca com dedo esticado no ar: calcular a pegada pelas juntas e olhar de perto.

**Tempos presos à fala:** em `depoimentos.json`, no `mixar.py` e nos episódios (`instante(T, ...)`), `"lepra.13"` é o começo da 14ª palavra da batida `lepra`, `"lepra.13f+0.2"` o fim dela mais 0,2 s. Regravou a voz: `tempos.py`, `mixar.py`, render; nada para acertar à mão.

**Já existe e serve a outros episódios:** gente comum (`gente_comum.py`: cabeça, cabelo penteado, roupa de cidade do século XIX; o rosto da ficha com `ri` sabe sorrir), a sala de jantar com taça, garrafa que serve e prato (`jantar.ts`), a mão que encosta de verdade no rosto ou no anel (`toca`, na atuação), objeto preso à mão (`segura` e `punhoPara`, em `gente3d.ts`), cor de foto velha (`sepia`).

**Ordem, de `videos/`:**
```
bash scripts/depoimento/preparar.sh          # esculturas (public/depoimento/*.bin, fora do git) e tempos da voz
python3 scripts/depoimento/mixar.py <id>     # voz montada + música + efeitos em public/audio/depoimento/<id>.wav
node scripts/depoimento/render.mjs <id> out/depoimento/capa.jpg capa
node scripts/depoimento/render.mjs <id> out/depoimento/<id>.mp4 3
```
O `render.mjs` faz os mesmos quadros da composição `Depoimento-<id>` sem a captura de tela do Remotion, que é bem mais lenta. Guarda trechos de 60 quadros em `<saida>.partes/`: se cortar no meio, rodar de novo continua de onde parou. Mudou o desenho, apagar os trechos daquele tempo.
