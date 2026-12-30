# Série "Identidade protegida": como se faz um episódio

O molde está em `docs/series/FORMATO_DEPOIMENTO.md`. Aqui, só como o código funciona.

**Compartilhado (não mexer por episódio):** `estudio.ts` (cadeira, painel de luz, microfone, os três enquadramentos `aberto`, `medio` e `maos`, a luz que sobe), `filme.ts` (monta tudo em função do tempo, passagens e capa), `letreiro.ts` (legenda, etiqueta que vira ano, livro e autor, frase da capa), `tinta3d.ts` (cor chapada com pontilhado), `gente3d.ts` e `mao3d.ts` (corpo, braço e mão com juntas; o punho não passa do limite humano).

**Movimento (`movimento.ts`, também compartilhado):** as regras dos scripts do Mestre (`scripts/corpo/movimento.py`) portadas para cá. O episódio só dá poses-chave para `atuacaoHumana({ dura, tronco, cabeca, dir, esq, fala })`; ela põe a cascata entre as juntas (cabeça e tronco antes, mão depois, dedos por último), arranque rápido e chegada mansa, antecipação, mola, assentamento, respiração, troca de peso, dedos que arrastam e o corpo marcando as palavras fortes da voz. `viva` e `vidaMao` fazem o mesmo para as mãos dos planos fora da cadeira. O corpo (`gente3d.ts`) tem lombar, peito, clavículas, pescoço e joelhos: nada gira como peça única.
Regras que o Mestre cobrou (30/12/2026: "a movimentação ainda tá muito em blocos"): nunca animar gente só com passagem de pose a pose; gesto que dura mais de 1 s tem uma segunda pose no meio; a mão não volta sempre ao mesmo pouso; as duas mãos nunca chegam juntas.

**Por episódio:**
1. `src/depoimentos.json`: ficha, som, frase da capa, enquadramentos, até 3 planos da história, tempos da revelação e a legenda (`|` quebra linha, `/` troca o bloco, `*destaque*`; as palavras têm de ser as da voz).
2. `src/depoimento/fichas.ts`: roupa e proporções do personagem. As formas são esculpidas em `scripts/depoimento/` (`cabecas.py`, `maos.py`, `corpos.py`). Rosto torto de propósito: `torce` em `cabecas.py` e `olhos.torto` na ficha.
3. `src/depoimento/episodios/<id>.ts` (atuação na cadeira) e `<id>-planos.ts` (os planos fora dela), registrados em `episodios/index.ts`.

**Gente comum não é a criatura (Mestre, 30/12/2026: "o personagem tá muito corcunda, as mãos muito magras; no Frankenstein combina porque é um monstro, mas nesses não"):** corcunda, osso e veia à mostra são só de monstro. Gente comum senta com as costas eretas, ombros no lugar e pescoço à vista (`ombro_de_gente` em `gente_comum.py`), cotovelos perto do corpo e mão cheia (`CARNE` em `gente_comum.py`, parâmetros `gordo`, `larga` e `abre` de `maos.py`; sem eles a mão sai igual à da criatura). Mudou o comprimento do braço: rodar os limites do corpo e conferir se a mão ainda alcança o que toca.

**Postura se mede, não se acerta no olho (Mestre, 30/12/2026: "compare com uma no real pra você ver"):** a régua é a mediana de 4.082 homens da base pública ANSUR II (2012), em alturas de cabeça, do queixo ao alto. Medir de frente e de perfil, sem perspectiva, antes de renderizar.

| Medida | Gente de verdade | Versão 2, reprovada | Versão 3 |
|---|---|---|---|
| Do alto da cabeça à junta do ombro (o osso fica em 1,36; a junta, uns 4 cm abaixo) | 1,55 | 1,88 (ombro caído) | 1,65 |
| Meia largura com os braços | 1,10 | 1,00 | 1,13 |
| Queda da linha do ombro | uns 19° (estimativa) | 37° (corpo de sino) | 19° |
| Orelha à frente da junta do ombro | pouco | 0,20 | 0,17 |
| Cotovelo ao punho / ombro ao cotovelo | 0,89 | 0,91, com o braço esticado até o joelho | 0,88, com a mão no meio da coxa |

O resto da postura: as costas perto do encosto e só a cabeça se inclina; um pé na frente e o outro recuado (`senta_solto`), nunca pernas espelhadas; cotovelo solto, a um palmo do corpo; a manga nasce de uma esfera na junta (`manga.copa`), senão o casaco vira ombreira.

**Mão de gente, não de boneco de ventríloquo (Mestre, 30/12/2026):** personagem comum usa `maos: 1` em `atuacaoHumana` (a criatura fica sem, como foi aprovada). Isso solta o punho e o antebraço na fala, dá tempo e abertura próprios a cada dedo e faz a mão fechar ao sair e abrir ao chegar. `livre` diz quando a mão está ocupada (segurando ou encostando). O motor não salva gesto pobre: cada frase pede um gesto que diga alguma coisa (medir a altura, chamar com os dedos, contar, negar, mostrar a cadeira vazia), com forma de mão diferente (`leque`, `concha`, `pinga`, `mole`), a palma virando e a outra mão entrando atrasada. Nada de balanço em ritmo fixo com seno. Conferir as mãos na folha do vídeo (`tile` a 4 ou 6 quadros por segundo), não em quadros soltos: é lá que aparecem dedo cortado na borda, mão que encosta na outra e punho dobrado demais (passar de 62° não é gente). Em close de duas pessoas, cada uma senta do seu lado e só o braço entra; braço esticado além do alcance deixa o ombro solto no quadro. Medida de referência: a mão que conversa anda uns 13 cm/s na mediana; com 5, parece boneco.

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
