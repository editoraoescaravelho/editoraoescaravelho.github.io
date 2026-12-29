# Culpado ou inocente? · episódio 1: Bentinho

Formato aprovado pelo Mestre em 29/12/2026 ("pode pedir agora, vamos fazer o teste"). Estudo e regras do teste: `docs/ESTUDO_FORMATOS.md`, seção 6.
Reel de alcance: sem livro do selo, sem amostra, sem bio. Fila: `instagram/fila/92-reels-reu-bentinho/`. Id sugerido: `reu-bentinho`.

## Roteiro (uma tomada só; 60 a 72 s)

| id | Fala | Parte |
| --- | --- | --- |
| crime | O filho morreu. Ele jantou bem e foi ao teatro. | gatilho |
| reu | O réu é Bentinho, de Dom Casmurro. Todo mundo já julgou a Capitu... hoje é a vez dele. | gatilho |
| promessa | E tem uma prova escondida no meio do livro. | pergunta aberta |
| acusacao | Acusação. Ele deixou a mulher e o menino na Suíça e voltou sozinho. Ela escrevia, pedia uma visita. Ele atravessava o mar, não ia vê-la, e em casa dava notícias, como se tivesse ido. | rotina |
| defesa | Defesa. O menino era a cara do melhor amigo dele. O rosto, a voz, até o jeito de comer. Você não ia desconfiar? | rotina |
| prova | Agora, a prova. Capítulo oitenta e três. O pai de uma amiga mostra o retrato da falecida esposa. E ela é a cara da Capitu. | recompensa |
| semelhanca | "Na vida há dessas semelhanças assim esquisitas." | recompensa |
| virada | Bentinho estava lá. Ouviu tudo. E quem conta a história inteira é ele... um advogado. | recompensa |
| voto | Culpado ou inocente? Vota nos comentários. A sentença abre o próximo julgamento. | volta |

Se ninguém votar, o episódio 2 abre dizendo isso ("Ninguém votou: o réu foi para casa"). **Nunca inventar placar.**

## Fontes (conferidas em 29/12 no texto integral, corpus Machado do MEC distribuído com o NLTK, `marm08.txt`)
- "Apesar de tudo, jantei bem e fui ao teatro": cap. CXLVI. Ezequiel morre de febre tifoide, perto de Jerusalém.
- Suíça, cartas pedindo visita, viagens sem procurá-la e notícias falsas em casa: cap. CXLI.
- Rosto e voz de Escobar, "Escobar comia assim também": cap. CXLV.
- Retrato da mulher de Gurgel, pai de Sancha, parecida com Capitu, e a frase da semelhança: cap. LXXXIII.
- Bentinho advogado: formou-se em Direito e tinha "banca do advogado".
- **A xícara de café (cap. CXXXVI e CXXXVII) fica fora**: o veneno era para ele mesmo. Não citar nem na legenda.

## Voz
- Mesma voz do perfil (Jacob L.), pela API. **Não pode soar como locução de estúdio** (Mestre, 29/12): é alguém contando um caso na sala do júri, não um locutor.
- Entrega de conversa, com pausa antes de "Agora, a prova" e depois de "é ele". Sem tag de cochicho. Gravar 3 tomadas e escolher a mais falada, menos anunciada.
- **Gravar a voz primeiro e subir no main**: o coordenador trata o timbre (`scripts/voz_natural.py`), sem eco. A voz crua fica intacta em `public/audio/voz/`.
- Folga de 0,3 s antes da primeira palavra.
- **Gravada em 29/12: escolhida a tomada 4** (seis gravadas; ficaram a 3, a 4 e a 6, a reserva). Como foi escolhida: cada tomada foi ouvida às cegas por um modelo de áudio, várias vezes, com notas de "conversa" e "locução"; a 4 teve 86 e 45, a 6 teve 84 e 57, a 3 teve 76 e 59, as descartadas ficaram perto de 35 e 90. Falta o ouvido do Mestre.
- Arquivos: voz crua em `videos/public/audio/voz/reu-bentinho.mp3`; **para o ambiente de sala, usar `videos/public/audio/voz/reu-bentinho-montada.wav`** (58 s, 48 kHz, já com a folga e as pausas; nenhum tratamento). Devolver com a mesma duração, em `reu-bentinho-sala.wav`. Tempos no vídeo, por batida e por palavra: `videos/src/narracao/reu-bentinho-video.json`. Refazer: `scripts/montar_voz_julgamento.py`.
- Tempos no vídeo (s): crime 0,38 · réu 4,53 · promessa 9,81 · acusação 12,87 · defesa 24,68 · prova 32,35 · semelhança 41,01 · virada 44,45 · "um advogado" 49,5 · voto 51,15 · fim da fala 55,80 · fim do vídeo 58,0.

## Imagem
Vetor, no nível do Krakatit e do Twain, sem corte seco. Paleta própria da série, para reconhecer de longe: vinho escuro, pergaminho, latão, preto quente. Nada do azul e laranja do Krakatit.

**Fio condutor: a cadeira vazia.** Ela passa de cena em cena e é a mesma sempre.

| Fala | Imagem | Passagem |
| --- | --- | --- |
| crime | Camarote de teatro. Bentinho de casaca aplaude; ao lado, uma cadeira vazia. Já em movimento no quadro 0 | a cortina do teatro fecha sobre ele |
| reu | A cortina abre no tribunal: a mesma cadeira é o banco dos réus, sob um cone de luz. Ele se senta | a luz desce ao chão |
| promessa | O chão do tribunal é a página de um livro aberto; no meio, algo coberto por um pano | o pano ondula e vira mar |
| acusacao | Navio atravessa. De um lado, mãe e menino diante das montanhas; do outro, ele, de costas. Cartas atravessam o mar e se empilham na cadeira | a pilha de cartas vira mesa de jantar |
| defesa | O menino à mesa, comendo. A sombra dele na parede cresce e é a do amigo adulto | a sombra encolhe dentro de uma moldura |
| prova, semelhanca | A moldura é o retrato. O rosto da mulher do retrato e o de Capitu, frente a frente, iguais. Cartela pequena: "cap. 83" | a câmera recua |
| virada | Juiz, promotor, defensor e testemunha têm todos o rosto de Bentinho. Recua mais: tudo está na página que ele escreve | a pena risca a balança |
| voto | Balança de latão equilibrada: CULPADO e INOCENTE. O martelo sobe e **para no ar** | fim; o último quadro casa com a cortina do primeiro |

- O banco dos réus, o cone de luz, a balança e o martelo parado são a assinatura da série: **não mudam** nos episódios 2 a 5. Montar como peças reutilizáveis.
- Gente em pose possível, mãos simples e certas; na dúvida, mão no bolso, na luva ou fora do quadro. Atenção ao que fica na frente e atrás.
- Morte nunca aparece: nem corpo, nem túmulo. A cadeira vazia diz tudo.
- Capitu e a mulher do retrato sem cara de vilã. A série não decide por ninguém.
- Texto: só a legenda palavra a palavra, "cap. 83" e CULPADO / INOCENTE. Nada por cima de texto; zona segura de sempre.
- Capa do Reel: o réu sob a luz e o crime em letra grande ("Jantou bem e foi ao teatro"). O mesmo molde de capa nos cinco.

## Som (pronto em 29/12/2026, aguardando o ouvido do Mestre)
- `python3 scripts/mixar_reu_bentinho.py <saida.wav>` (de dentro de `videos/`) gera o som completo de 58 s, em -14 LUFS e pico de -1,4 dB. Usar o WAV pronto no vídeo, sem mixar de novo.
- **Sem eco em nada** (Mestre, 29/12, 12h41: "não ficou bom"; o roteiro é de narrador, não de personagem em cena). Voz, efeitos e música secos.
- **Voz descolada do microfone** (`scripts/voz_natural.py`): só timbre. Menos grave, mais médio, menos agudo e de-esser. Duas forças, `leve` (a da prévia) e `media`; o Mestre escolhe de ouvido.
- **Mapa para a imagem** (segundos do vídeo). A imagem segue o som:

| Tempo | Som | Imagem |
| --- | --- | --- |
| 0,0 | violão sozinho | camarote, já em movimento |
| 3,70 a 4,10 | cortina | a cortina fecha |
| 4,12 | **martelo** | abre no tribunal; o fagote entra em 4,7 |
| 6,55 | cadeira range | ele se senta |
| 9,45 | pano | o pano cobre a prova |
| 12,36 | **martelo** | grupo inteiro em 12,69 |
| 14,8 a 24,0 | mar; cartas em 16,74, 17,80 e 19,02 | navio e cartas |
| 24,02 | **martelo** e trecho terno | mesa de jantar |
| 27,22 e 29,84 | talher | o menino come |
| 31,35 | a música para; silêncio até 32,2 | tudo para |
| 33,86 | livro abre | capítulo 83 |
| 35,60 | violão sozinho volta | o retrato |
| 40,3 a 44,3 | só a voz | os dois rostos |
| 44,36 | grupo entra forte | os quatro Bentinhos |
| 46,4 a 48,7 | pena escrevendo; para junto com a música | a página |
| 48,7 a 49,5 | silêncio | parado, antes de "um advogado" |
| 50,60 | **martelo** | a balança |
| 55,88 | último acorde, sem resolver | o martelo sobe e para no ar |

## Legenda
O filho morreu. Ele jantou bem e foi ao teatro.
O réu de hoje é Bentinho, de Dom Casmurro. A frase é dele mesmo: "Apesar de tudo, jantei bem e fui ao teatro."
Acusação: deixou a mulher e o menino na Suíça por causa de uma semelhança.
Defesa: o menino era a cara do melhor amigo.
Prova: no capítulo 83, Machado mostra duas pessoas idênticas por acaso. E Bentinho estava na sala.
Culpado ou inocente? A sentença abre o próximo julgamento.
Imagens: ilustrações geradas por código e voz por IA.
#domcasmurro #machadodeassis #capitu #literaturabrasileira #classicos

## Entrega
Rascunho em `instagram/fila/92-reels-reu-bentinho/` com folha de quadros a cada 0,5 s e detecção de cena. Não postar: o Mestre aprova o vídeo final.
