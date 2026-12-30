# Briefing: "A visita" (Frankenstein), episódio 1 de "Identidade protegida", fila 92

Ler antes: `docs/series/FORMATO_DEPOIMENTO.md` (o molde vale para todos os episódios; este arquivo só diz o que é deste).

**Situação:** o Mestre aprovou o áudio em 30/12/2026 ("o áudio ficou bom, faltam só efeitos e música, mas isso vem com o efeito pronto"). Produzir o vídeo inteiro, com efeitos e música, e mandar para ele. Não postar antes da aprovação do vídeo e de haver 3 episódios prontos.

**Áudio:** montagem `depo-visita-fundo` do `ouvir_montagem.json` (79,1 s). Voz, pausas e som de sala ficam como estão.

**Capa:** "Quem me via costumava gritar."

**Ordem do trabalho:** primeiro o cenário compartilhado (cadeira, luz, etiqueta, três enquadramentos, revelação), porque ele serve a todos. Depois a criatura e os três planos.

## Linha do tempo (segundos do áudio montado)
| Tempo | Fala | Imagem |
|---|---|---|
| 0,0 a 4,7 | esperei a família sair… | Molde de abertura. A mão que prende o microfone é grande demais para ele |
| 4,7 a 14,5 | meses escondido; cego; gritar | **Plano 1:** a fresta de luz na madeira e, do outro lado, o velho sozinho perto do fogo. Em "gritar", cadeira, enquadramento médio |
| 14,5 a 22 | foi mandando entrar | Cadeira, aberto. A cabeça passa do encosto |
| 22 a 29,3 | perto do fogo e travei | **Plano 2:** as mãos dele perto do fogo. Em "travei", tudo para menos o fogo |
| 29,3 a 49,5 | amigos, "aqui perto", a primeira vez na vida | Cadeira, médio e mãos. Aparece uma emenda na pele do pulso. Em "aqui perto, eu falei", a mão aponta para o lado |
| 49,5 a 63,8 | passos; agarrei a mão dele; quem é você? | **Plano 3:** sombras de pés na luz debaixo da porta, uma por passo do áudio; as duas mãos agarradas; o velho virado para a câmera, olhos que não enxergam |
| 63,8 a 70,4 | nome, ninguém nunca me deu | Cadeira, o mesmo quadro do começo |
| 70,4 a 79,1 | porta; 1818; Frankenstein; pergunta | Molde de revelação. Aqui a luz que entra é a da porta da história, no som da porta (70,4). O rosto chega em "Frankenstein" |

Cada ida e volta usa a mesma passagem: a luz de recorte da cadeira vira a luz do plano (fresta, fogo, vão da porta) e volta. É uma animação só, reaproveitada em todos os episódios.

## A criatura é nossa e sai do livro, não do cinema
Nada de cabeça chata, parafuso no pescoço, pele verde ou paletó curto. No romance: uns 2,40 m, pele amarelada que mal cobre músculo e veia, cabelo preto, liso e comprido, dentes muito brancos, olhos aguados, lábios escuros e retos. Conferido no Gutenberg (84), anotado em `docs/fontes.md`. O rosto precisa dar pena antes de dar medo, porque a pergunta final depende disso.

A sala do velho é caiada e quase vazia: fogo pequeno, cadeira e o violão que ele acabou de largar.

## Corpo e profundidade
Usar `videos/scripts/corpo/`. O Mestre cobra mão trocada, mão torta, mão que some atrás do corpo, salto e coisa voando. As duas mãos agarradas são o plano de maior risco: conferir quadro a quadro.

## Som
- **Música:** nova, do Gemini, diferente de todas do catálogo. Entra baixinha em "Era a primeira vez na vida" (perto de 45 s), cresce com o "agarrei a mão dele" e **para** em "quem é você?". Do "nome" até o fim, silêncio e som de sala. O coordenador gera.
- **Efeitos (CC0):** fogo baixo no plano 2, madeira da cadeira quando ele se mexe. Porta e passos já estão no áudio. Nada de eco.

**Pedido para o Gemini:** "Instrumental, 40 segundos. Uma viola de arco sozinha, tocada bem perto, arco leve, tom menor, 58 bpm, melodia simples de poucas notas que parece esperançosa e insegura. No meio entra um harmônio pequeno e antigo sustentando duas notas. Sem percussão, sem coro, sem crescendo de trailer. Termina de repente, com a frase da viola pela metade."

## Régua e entrega
1. Acabamento do anúncio de Krakatit (seção 0 da skill), com menos cenas. Acabamento vale mais que quantidade.
2. Legenda palavra a palavra, longe do rosto e das mãos; nada por cima de texto.
3. `saltos.py`, `revisao_quadros.py` e a checagem de corpo antes de entregar.
4. Entregar em `instagram/fila/92-reels-depo-visita/` com a lista do que ainda incomoda.

## Em paralelo, sem travar a animação: uma assinatura mais conversada
No teste do Mestre (Gemini Neon, 30/12), a criatura deu 3, no alvo, e a assinatura do Jacob deu 7,5; o alvo do narrador é 4. Gravar duas opções para ele comparar com a aprovada:
- A, mesmo texto, com `[conversational]`.
- B: "Essa história é de 1818, tá no Frankenstein, da Mary Shelley. Você deixava ele ficar?"

A aprovada continua valendo até ele trocar.
