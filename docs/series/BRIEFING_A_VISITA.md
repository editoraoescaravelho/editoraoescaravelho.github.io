# Briefing da animação: "A visita" (Frankenstein), fila 92

**Situação:** o Mestre aprovou o áudio em 30/12/2026 ("o áudio ficou bom, faltam só efeitos e música, mas isso vem com o efeito pronto"). Produzir o vídeo inteiro, com efeitos e música, e só então mandar para ele. Não postar antes de ele aprovar o vídeo final.

**Áudio:** montagem `depo-visita-fundo` do `ouvir_montagem.json` (79,1 s). Voz, pausas e som de sala ficam como estão. Os efeitos novos e a música entram por cima.

## A ideia que conduz o filme: a luz não chega no rosto dele
É um depoimento de identidade protegida. Quem abre o Reels reconhece na hora: homem sentado numa cadeira, contra a luz, rosto apagado, mãos à vista. Dá vontade de saber quem é e o que ele fez, e ninguém disse ainda que a história é um clássico.

A luz passa o vídeo todo perto do rosto sem chegar nele. No fim a porta se abre de verdade, a luz entra e sobe por ele. **O rosto só aparece inteiro na palavra "Frankenstein".**

Até lá, só pistas: a mão grande demais no braço da cadeira, uma emenda na pele do pulso, a cabeça passando do encosto. Nada na legenda nem na capa pode entregar.

## Linha do tempo (segundos do áudio montado)
| Tempo | Fala | Imagem | Passagem para a próxima |
|---|---|---|---|
| 0,0 a 4,7 | esperei a família sair… | Cadeira, contraluz, mãos no joelho. Já em movimento no quadro 0 (a mão fecha). A legenda entra na 1ª palavra | o contorno do ombro vira a quina da parede do esconderijo |
| 4,7 a 14,5 | meses escondido, ouvindo pela parede; cego; gritar | O vão escuro ao lado da casa. Uma fresta de luz na parede; do outro lado, sombras da família e o velho de olhos fechados | a fresta se alarga e vira a fresta da porta |
| 14,5 a 29,3 | foi mandando entrar; sentei perto do fogo e travei | Por cima do ombro dele: a sala pequena, o velho, o fogo. Em "travei", tudo para menos o fogo | a brasa vira a luz de recorte da cadeira |
| 29,3 a 49,5 | amigos, "aqui perto", a primeira vez na vida | Volta para a cadeira nos trechos de conversa (é o formato). Em "aqui perto, eu falei", a mão aponta para a parede do lado | a luz de baixo da porta corta o quadro |
| 49,5 a 50,2 | passos | Sombras de pés passando na luz debaixo da porta, uma por passo do áudio | |
| 50,2 a 59,5 | agarrei a mão dele | As duas mãos, a dele quase cobrindo a do velho. É o plano mais próximo do filme | a mão solta e volta para a cadeira |
| 59,5 a 63,8 | quem é você? | O velho de frente para a câmera, olhos que não enxergam | corte de luz: apaga a sala, fica a cadeira |
| 63,8 a 70,4 | nome, ninguém nunca me deu | Cadeira. O mesmo quadro do começo, sem pressa. Música já calada | |
| 70,4 a 71,8 | porta abre | A luz entra de lado e sobe: mãos, peito, queixo. Para no queixo | |
| 71,8 a 79,1 | 1818. Frankenstein. Você deixava ele ficar? | Em "Frankenstein" a luz chega ao rosto. Ele olha para quem assiste. Fica ali até o fim, sem vinheta e sem livro | |

## A criatura é nossa e sai do livro, não do cinema
Nada de cabeça chata, parafuso no pescoço, pele verde ou paletó curto: isso é do filme. No romance (caps. 4 e 5): mais ou menos dois metros e quarenta, pele amarelada que mal cobre músculo e veia, cabelo preto, liso e comprido, dentes muito brancos, olhos aguados, lábios escuros e retos. Conferido no Gutenberg (84) em 30/12, anotado em `docs/fontes.md`. O rosto precisa dar pena antes de dar medo, porque a pergunta final depende disso.

A família também sai do livro: o velho De Lacey, cego; na porta, Felix, Agatha e Safie, só em silhueta. O esconderijo é um puxadinho encostado nos fundos da casa, e ele espia por uma frestinha numa janela tapada com madeira. A sala é caiada, limpa e quase vazia: fogo pequeno, cadeira e o violão que o velho acabou de largar.

## Corpo e profundidade
Usar `videos/scripts/corpo/` (limitador de pose e profundidade). O Mestre cobra mão trocada, mão torta, mão que some atrás do corpo, salto e coisa voando. O plano das duas mãos (50 a 59 s) é o de maior risco: conferir quadro a quadro.

## Som
- **Música:** nova, do Gemini, diferente de todas do catálogo. Entra baixinha só em "Era a primeira vez na vida" (perto de 45 s), cresce com o "agarrei a mão dele" e **para** em "quem é você?". Do "nome" até o fim, silêncio e som de sala. O coordenador gera: ver o pedido abaixo.
- **Efeitos (CC0):** fogo baixo na sala, madeira da cadeira quando ele se mexe, vento lá fora só no esconderijo. Porta e passos já estão no áudio. Nada de eco.

**Pedido para o Gemini:** "Instrumental, 40 segundos. Uma viola de arco sozinha, tocada bem perto, arco leve, tom menor, 58 bpm, melodia simples de poucas notas que parece esperançosa e insegura. No meio entra um harmônio pequeno e antigo sustentando duas notas. Sem percussão, sem coro, sem crescendo de trailer. Termina de repente, com a frase da viola pela metade."

## Régua e entrega
1. Nível do anúncio de Krakatit (seção 0 da skill). Poucas cores: azul de noite, brasa e o creme do texto.
2. Legenda palavra a palavra, longe do rosto e das mãos; nada por cima de texto.
3. Escrever as poses-chave dos dez trechos e conferir antes de renderizar tudo.
4. `saltos.py`, `revisao_quadros.py` e a checagem de corpo antes de entregar.
5. Entregar em `instagram/fila/92-reels-depo-visita/` com a lista do que ainda incomoda.

## Em paralelo, sem travar a animação: uma assinatura mais conversada
No teste do Mestre (Gemini Neon, 30/12), a criatura deu 3, no alvo, e a assinatura do Jacob deu 7,5; o alvo do narrador é 4. Gravar duas opções e deixar as duas prontas para ele comparar com a aprovada:
- A, mesmo texto, com `[conversational]`.
- B: "Essa história é de 1818, tá no Frankenstein, da Mary Shelley. Você deixava ele ficar?"

A aprovada continua valendo até ele trocar.
