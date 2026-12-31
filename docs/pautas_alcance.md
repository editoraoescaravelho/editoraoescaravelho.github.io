# Pautas de Reels de alcance no molde de 20/12/2026

Molde: `docs/PLANO_INSTAGRAM.md` › Diagnóstico de retenção e molde novo. Formato: composição `Alcance-<id>` (`videos/src/alcance.json`).
Cada pauta tem a fala completa (55 a 60 palavras, uns 22 s na voz do perfil), a imagem de cada frase e de onde ela vem
(estoque em `videos/public/historia/`, camadas do Flow, ou prompt para o Mestre gerar no ChatGPT) e a fonte em `docs/fontes.md`.
Nenhuma anuncia livro: termina na pergunta, sobre imagem.

Teste de cada pauta antes de propor: a primeira frase, sozinha e sem som, faz alguém parar? A primeira imagem mostra o que ela diz?

---

## Formato: a frase fora de contexto (aprovado pelo Mestre em 21/12/2026)

**Regra da aprovação:** a primeira frase é o impacto, sem nome de autor nem de livro; o nome entra depois, como revelação, e o primeiro quadro nunca é o retrato do autor. Q1, Q3 e Q4 foram reescritas em 21/12 com a abertura sem nome; Q2 e Q5 estão prontas para postar (79 e 80); Q3 montada, esperando as imagens (81).

O Mestre (20/12): origem das palavras não funciona (fim da série "palavras que saíram de livros"); pesquisar temas de vários livros;
gancho que causa estranhamento, no estilo do vídeo do Newton ("quanto maior a massa, maior a atração"). Da referência só se aproveita
a mecânica, nunca a piada: uma frase real de um clássico que, solta, parece absurda ou escandalosa, atribuída a um nome famoso;
o vídeo mostra onde ela está e o que quer dizer de verdade. Toda frase é citação conferida no original (fontes.md › Frases fora de contexto),
na nossa tradução. Mesmo molde de alcance (20 a 25 s, imagem em todo quadro, termina na pergunta, sem livro do selo).
Imagens: as que faltam viram prompts no estilo de gravura (nunca rosto de pessoa real gerado).

### Q1. "A beleza vai salvar o mundo" era deboche (O Idiota)
Reescrita em 21/12, sem nome na abertura.
1. A beleza vai salvar o mundo. Essa frase nasceu como deboche. — rosa ou flor de estufa brilhando num salão escuro, gravura (prompt; primeiro quadro, nada de retrato)
2. Num romance russo, um rapaz doente pergunta ao príncipe, na frente de todos: — salão do século 19 com convidados de costas (prompt)
3. "É verdade que o senhor disse que a beleza salvará o mundo?" — o mesmo salão, mais perto (prompt)
4. E caçoa: ele só pensa assim porque está apaixonado. — moça na janela, de costas (prompt)
5. Sabe de quem é o livro? Dostoiévski, O Idiota. — retrato de Dostoiévski (estoque `autores/dostoievski.jpg`; só aqui, na revelação)
6. Depois, a moça que ele ama o proíbe de repetir a frase numa festa. — mesa de recepção com velas (prompt)
7. Que frase famosa você já citou sem saber de onde vinha? — volta à flor
Fonte: fontes.md › Frases fora de contexto (ilibrary.ru, parte 3, cap. V; parte 4, cap. VI).

### Q2. O verme (Machado de Assis) — PRODUZIDA, fila 79
Roteiro final em `videos/src/alcance.json › frase-verme` (22 s); prompts em `instagram/fila/79-reels-frase-verme/prompts.txt`.
Gancho: "Um homem dedicou um livro ao verme que comeu o corpo dele." A revelação ("Sabe quem escreveu isso? Um morto.") vem antes do nome de Machado.

### Q3. O soco (Kafka) — MONTADA, fila 81
Roteiro final em `videos/src/alcance.json › frase-soco` (22,5 s); prompts em `instagram/fila/81-reels-frase-soco/prompts.txt` (8 imagens; Praga de 1912 do estoque, com a cartela "1904").
Gancho: "Se um livro não te dá um soco na cabeça, para que ler?" ("soco na cabeça" cai em 1,2–1,7 s). O nome só entra em "Sabe quem? Franz Kafka, em Praga, em mil novecentos e quatro."
Fonte: carta a Oskar Pollak, 27/1/1904 (fontes.md). Tradução nossa do alemão.

### Q4. "Um homem precisou de um escrivão para provar que era ele mesmo" (Dom Quixote)
Reescrita em 21/12, sem nome na abertura.
1. Um homem precisou de um escrivão para provar que era ele mesmo. — escrivão escrevendo à mesa, um homem de pé ao lado, de costas (prompt ou prancha de Doré; primeiro quadro)
2. É que um desconhecido tinha publicado uma continuação falsa da vida dele. — prensa de gráfica antiga (prompt)
3. Sabe quem era ele? Dom Quixote. — Dom Quixote de Doré, 1863 (archive.org, domínio público)
4. No ano seguinte, Cervantes respondeu dentro do livro verdadeiro. — Quixote e Sancho a caminho (Doré)
5. Dom Quixote encontra numa estalagem um personagem do livro falso... — estalagem (Doré)
6. e faz o homem declarar, diante do alcaide e de um escrivão, que nunca o tinha visto. — volta ao escrivão
7. Já copiaram alguma ideia sua? — Quixote de Doré
Conferir a data do livro de Avellaneda (1614) antes de gravar (fontes.md).

### Q5. O quarto (Xavier de Maistre) — PRODUZIDA, fila 80
Roteiro final em `videos/src/alcance.json › frase-quarto` (24 s); prompts em `instagram/fila/80-reels-frase-quarto/prompts.txt`.
Gancho: "Preso no quarto, ele escreveu um livro de viagem." O nome entra depois ("Sabe quem? Xavier de Maistre…").


## Paráfrase errada → revelação (correção do Mestre, 21/12, 13h15) — ROTEIROS PARA CONFERIR

Estrutura: 1) paráfrase esdrúxula e errada de propósito (nunca entre aspas); 2) "Sabe quem disse isso?" + nome famoso (até ~5 s);
3) a frase verdadeira, conferida no original; 4) contexto curto e verdadeiro com fonte; 5) pergunta. Os roteiros anteriores de Q1 a Q5
(citação real fora de contexto) ficam superados. O 80 (Xavier de Maistre) está parado: nome que ninguém conhece não serve.
Estimativa de tempo pela voz do perfil (~3,2 palavras/s com as pausas).

### P-f · 79 refeito · "Teve escritor que dedicou um livro a quem ia comer ele." (Machado) · VOZ GRAVADA, 23,3 s
Trocadilho em "comer" (regra do Mestre, 13h29). Roteiro final em `videos/src/alcance.json › frase-verme`; a fala 4 perdeu a data.
1. Teve escritor que dedicou um livro a quem ia comer ele. — v1 verme na página (já gerada)
2. Sabe quem escreveu isso? Machado de Assis. — retrato de Machado (foto de domínio público, o coordenador baixa do Commons → `videos/public/autores/machado.jpg`); sem ela, v4 pena e cadeira vazia
3. Ao verme que primeiro roeu as frias carnes do meu cadáver dedico como saudosa lembrança estas memórias póstumas. — v2 túmulo ("Ao"), v7 vela apagada ("dedico")
4. É a dedicatória de Memórias Póstumas de Brás Cubas, de mil oitocentos e oitenta e um. Quem assina é o narrador, que conta a vida depois de morto. — v3 cemitério ("É"), v4 pena e cadeira vazia ("Quem")
5. A quem você dedicaria um livro seu? — v1
Nome revelado por volta de 4 s. Fonte: fontes.md › Machado de Assis (Wikisource, ed. de 1881). Imagens: todas já existem, exceto a foto de Machado.

### P-c · 81 refeito · "Livro bom é o que serve pra quebrar o gelo." (Kafka) · APROVADA, VOZ GRAVADA, 21,2 s
1. Livro bom é o que serve pra quebrar o gelo. — K1 nova: um livro grosso usado para quebrar uma barra de gelo num balde de festa, lascas voando
2. Sabe quem disse isso? Franz Kafka. — foto de Kafka de domínio público (o coordenador baixa → `autores/kafka.jpg`); sem ela, Praga de 1912 do estoque
3. Um livro tem de ser o machado para o mar congelado dentro de nós. — K7 mar congelado ("Um"), K8 machado cravado no gelo ("machado")
4. Ele tinha vinte anos e escreveu isso numa carta a um amigo, em mil novecentos e quatro. Na mesma carta, diz que só deveríamos ler livros que nos mordem e nos picam. — K2 carta à luz do lampião ("Ele"), Praga 1912 com a cartela "1904" ("mil"), K5 livro com espinhos ("Na")
5. Qual livro quebrou o seu gelo? — K8
Fonte: carta a Oskar Pollak, 27/1/1904 (fontes.md). Tradução nossa.

### P-a · fila 82 · "Gente feia vai pro inferno." (Dostoiévski) · trocadilho salvação/salvará · prompts em `instagram/fila/82-reels-frase-beleza/`
1. Gente feia vai pro inferno. — A1: um sapo vaidoso de gola de renda se admirando no espelho, diante de um portão gótico com chamas atrás
2. Sabe quem disse isso? Dostoiévski. — A6 rua de Petersburgo na neve ("Sabe"), `autores/dostoievski.jpg` ("Dostoiévski"): a revelação tem corte próprio
3. A beleza salvará o mundo. — A2: uma rosa acesa no peitoril, Petersburgo escura e nevada lá fora
4. Mas no romance O Idiota, a frase vira deboche: um rapaz zomba do príncipe e diz que ele só pensa assim porque está apaixonado. — A3 salão com convidados de costas ("Mas"), A4 moça na janela, de costas ("diz")
5. E a moça que ele ama avisa: se ele repetir a frase na festa, nunca mais apareça na frente dela. — A5 mesa de recepção com velas
6. Para você, a beleza salva alguma coisa? — A2
Fonte: fontes.md › Dostoiévski (ilibrary.ru, parte 3, cap. V; parte 4, cap. VI). No livro a frase é sempre atribuída ao príncipe e citada por outros.

### P-b · fila 83 · "Amor é que nem assadura: arde e ninguém vê." (Camões) · trocadilho em arde sem se ver · prompts em `instagram/fila/83-reels-frase-amor/`
1. Amor é que nem assadura: arde e ninguém vê. — B1: fralda de pano num varal ao sol e um pote de talco aberto (nada de corpo)
2. Sabe quem disse isso? Luís de Camões. — B6 porto de Lisboa com caravelas ("Sabe"), retrato de Camões ("Luís"; `autores/hd/camoes.jpg`)
3. Amor é um fogo que arde sem se ver. — B2: uma chama em forma de coração dentro de uma lanterna fechada, no escuro
4. É o começo de um soneto feito só de contradições: é ferida que dói e não se sente, é um contentamento descontente, é dor que desatina sem doer. — B3 pena e tinteiro à vela ("É"), B4 rosa com espinhos ("ferida"), B5 coração atravessado por uma flecha, emblema antigo ("dor")
5. E pra você, amor é o quê? — B2
Fonte: pt.wikisource, "Amor he hum fogo que arde sem se ver" (Obras completas de Luis de Camões, 1843, v. II): «Amor he hum fogo que arde sem se ver; / He ferida que doe e não se sente; / He hum contentamento descontente; / He dor que desatina sem doer;» (na fala, ortografia atual). (Tirei "do século dezesseis" da fala para não depender de outra fonte.)

## Encomenda de 24/12/2026 (84 a 86): 18 a 22 s, pergunta que se responde em uma palavra

Regras novas do coordenador: gancho sem ofensa a grupo ou aparência, sem inferno, morte ou palavrão; contexto só se for surpreendente; legenda sem "segue o perfil". Voz só depois do sim ao roteiro.

### Fila 84 · "Galinha pequena não vale a pena." (Pessoa) · trocadilho em pena · prompts em `instagram/fila/84-reels-frase-pena/`
1. Galinha pequena não vale a pena. — G1 galinha minúscula e imponente num trono enorme
2. Sabe quem disse isso? Fernando Pessoa. — G2 elétrico numa ladeira de Lisboa ("Sabe"), G8 chapéu, óculos e gravata-borboleta no ar ("Fernando")
3. Tudo vale a pena se a alma não é pequena. — G3 caravela na onda ("Tudo"), G4 barquinho de papel ("alma")
4. O livro com esse verso concorreu a um prêmio e foi rebaixado pra segunda categoria. Motivo? Pro júri, ele era pequeno. — G5 livrinho entre livrões ("O"), G6 pódio ("rebaixado"), G7 a galinha em cima do livrinho ("Motivo")
5. E o seu ano, valeu a pena? — G3
Fonte: fontes.md › Fernando Pessoa (arquivopessoa.net; ata do júri em Barreto, 2018).

### Fila 85 · "Burro não existe." (Descartes) · trocadilho em burro/pensar · prompts em `instagram/fila/85-reels-frase-burro/`
1. Burro não existe. — D1 burro (o animal) sumindo no ar
2. Sabe quem disse isso? René Descartes. — D2 cidade holandesa ("Sabe"), D7 chapéu, gola branca e pena de escrever no ar ("René")
3. Penso, logo existo. — D3 vela no espelho
4. Ele chegou nisso fingindo que tudo o que já tinha passado pela cabeça dele era sonho. Só uma coisa não deu pra negar: que alguém ali estava pensando. — D4 cama nas nuvens ("Ele"), D5 janela acesa ("Só")
5. E você, às seis da manhã, existe? — D6 burro dormindo de touca
Fonte: fontes.md › Descartes (Gutenberg 13846).

### Fila 86 · "Comida estragada deixa a pessoa mais forte." (Nietzsche) · prompts em `instagram/fila/86-reels-frase-peixe/`
1. Comida estragada deixa a pessoa mais forte. — N1 peixe suspeito de coroa de louros num banquete antigo
2. Sabe quem disse isso? Nietzsche. — N2 vila nos Alpes ("Sabe"), N8 bigode enorme flutuando sobre a gola ("Nietzsche")
3. O que não me mata me fortalece. — N3 pinheiro na tempestade
4. Só que ele mesmo tinha o estômago fraco e falava mal da cozinha alemã. Escreveu que o espírito alemão é uma indigestão. — N4 remédios ("Só"), N5 mesa alemã ("falava"), N6 sopeira em erupção ("Escreveu")
5. Qual comida você não encara de jeito nenhum? — N7 redoma de prata com cheiro escapando
Fonte: fontes.md › Nietzsche (Gutenberg 7203 e 7202).

## Encomenda de 26/12/2026 (89 e 90): teste da palavra "livro" na primeira frase, 16 a 19 s — APROVADOS em 27/12, VOZ GRAVADA

### Fila 89 · "Livro é melhor que tijolo." · trocadilho em "se faz" (construir); gancho trocado em 26/12, o do berço era confuso; surpresa: o país elogiado eram os Estados Unidos · prompts em `instagram/fila/89-reels-frase-pais/`
1. Livro é melhor que tijolo. — l1-parede-de-livros (em "Livro")
2. Sabe quem disse isso? Monteiro Lobato. — l2-sitio (em "Sabe"), l3-sobrancelhas (em "Monteiro")
3. Um país se faz com homens e livros. — l4-pais-de-livros (em "Um")
4. E ele não estava elogiando o Brasil. Estava elogiando os Estados Unidos. — l5-navio-saindo (em "E"), l6-monumentos (em "os")
5. E aqui, o que anda faltando: homem ou livro? — l7-balanca (em "E")

### Fila 90 · "Livro bom é o que você não lê." · surpresa: era Paraíso Perdido, e ele pôs a definição na conta de um professor · prompts em `instagram/fila/90-reels-frase-classico/`
1. Livro bom é o que você não lê. — t1-aranha-no-livro (em "Livro")
2. Sabe quem disse isso? Mark Twain. — t2-barco-no-mississippi (em "Sabe"), t3-paleto-branco-e-sapo (em "Mark")
3. Clássico é aquilo que todo mundo quer ter lido e ninguém quer ler. — t4-trofeu (em "Clássico"), t5-livro-calco-de-mesa (em "ninguém")
4. Falava de Paraíso Perdido, e pôs a frase na conta de um professor. — t6-paraiso (em "Falava"), t7-professor (em "pôs")
5. Qual você vai prometer ler em 2027? — t8-reveillon (em "Qual")

O 90 abre com as mesmas palavras do 81 ("Livro bom é o que…"). Se quiser variar sem perder "livro": "Livro bom mesmo, ninguém lê."

## Encomenda de 31/12/2026 (94 a 96): virada do ano, 16 a 20 s, em vetor

Por que vetor: o Twain (90) foi o primeiro da série em vetor e fez 396 pessoas em 23 h, com 8 s de média assistida, a maior da série. O Lobato (89), também com "livro" no gancho, fez 101. A palavra não explica a diferença; a imagem em movimento contínuo é a melhor suspeita. Estes três testam isso.

**Repetir o visual do 90** (regra do formato repetido): mesmo `kit.ts`, mesma paleta, mesma letra, mesma abertura com a frase no alto e o objeto embaixo, mesmo jeito de o nome entrar. Muda o assunto e o objeto. Uma música diferente para cada um, do catálogo do Gemini, sem repetir o que já saiu.

**Voz:** o Jacob deu 7,5 no teste (alvo 4). Usar `[conversational]`, sem pausa calculada antes da virada, sem recortar palavra. Duas tomadas, ficar com a menos marcada (`docs/DIRECAO_DE_VOZ.md`).

### Fila 94 · "Quem exagerou na ceia ficou mais atraente." (Newton) · trocadilho em atração · para 01/01
1. Quem exagerou na ceia ficou mais atraente.
2. Sabe quem disse isso? Isaac Newton.
3. Quanto mais matéria tem um corpo, mais ele atrai os outros.
4. Só que ele mesmo avisou que, entre os corpos aqui da Terra, essa atração é tão fraca que ninguém sente.
5. Você repetiu o prato ontem?

Ideia visual: a mesa da ceia; o prato cheio puxa o talher, a taça, a cadeira, tudo devagar na direção dele. Na fala 4 tudo para e cai no lugar. É o modelo de frase que o Mestre deu em 20/12, em versão de Ano-Novo.

### Fila 95 · "Promessa de Ano-Novo é golpe." (Oscar Wilde) · trocadilho em cheque sem fundo · para 02/01
1. Promessa de Ano-Novo é golpe.
2. Sabe quem disse isso? Oscar Wilde.
3. Boa resolução é cheque que a gente passa num banco onde não tem conta.
4. No livro, quem escuta isso é um rapaz que tinha prometido virar uma pessoa boa. A promessa dele não durou um dia.
5. E a sua, já quebrou?

Ideia visual: a lista de promessas vira um talão de cheques; a folha é destacada e volta carimbada. Sem fazer piada com prisão: Wilde foi preso de verdade.

### Fila 96 · "Todos os seus problemas começaram quando você saiu da cama." (Pascal) · para segunda, 04/01
1. Todos os seus problemas começaram quando você saiu da cama.
2. Sabe quem disse isso? Blaise Pascal.
3. Que toda a infelicidade dos homens vem de uma coisa só: não saber ficar quieto num quarto.
4. O exemplo dele é o caçador, que passa o dia correndo atrás de uma lebre que não ia querer nem de presente.
5. Você aguenta uma hora quieto num quarto, sem celular?

Ideia visual: a cama, o despertador e a porta; a lebre sai correndo por baixo da coberta e puxa o dia inteiro atrás dela.

### Outros temas no mesmo molde (sem a mecânica da frase)

## A. Os bombeiros que foram apagar o céu

Fonte: `fontes.md` › Documentário: Krakatit, o nome do vulcão ([K] en.wikipedia, 1883 eruption of Krakatoa; [R] Royal Society, 1888). Nada do livro Krakatit.

| Fala | Imagem | Origem |
| --- | --- | --- |
| Bombeiros correram para apagar um incêndio que era o céu. | carro de bombeiros a cavalo numa rua de Nova York, à noite, o céu inteiro em brasa | **prompt K1** (Mestre) |
| Era mil oitocentos e oitenta e três. Meses antes, do outro lado do mundo, o vulcão Krakatoa tinha explodido. | a ilha em erupção (prancha da Royal Society, litografia de maio de 1883) | estoque `krakatit/krakatoa-27-maio-1883.jpg` |
| O estrondo foi ouvido a quatro mil e oitocentos quilômetros. | mar aberto com a coluna de fumaça no horizonte | **prompt K2** (Mestre) |
| As cinzas deram a volta ao mundo e pintaram o pôr do sol de vermelho, por meses. | os esboços de Ascroft, Chelsea, novembro de 1883 (cor) | estoque `krakatit/poente-chelsea-1883-1/2/4.jpg` |
| Em Londres, um pintor desenhou esse céu, noite após noite. | os esboços seguintes, em sequência rápida | estoque `poente-chelsea-1883-5/6.jpg` |
| Qual foi o céu mais bonito que você já viu? | volta ao carro de bombeiros (laço com a abertura) | prompt K1 |

Prompts (no estilo das gravuras de jornal ilustrado de 1883, preto e branco, hachura, sem texto, retrato 2:3, assunto no meio, terço de baixo calmo):
- K1: horse-drawn steam fire engine galloping down a New York street at dusk, firemen in helmets seen from behind, people on the sidewalk pointing at the sky, the whole sky glowing as if on fire behind the buildings.
- K2: open sea, a tiny sailing ship in the foreground, a huge column of volcanic smoke on the far horizon.

Ressalva: "noite após noite" vem de «thousands of colour sketches» [K]; se preferir cautela, "um pintor desenhou esse céu, esboço após esboço".

---

## C. Ele rastejou 57 metros por baixo de uma geleira

Fonte: `fontes.md` › Documentário 5 ([D] Simony, *Das Dachsteingebiet*; [S1] Stifterhaus; [W] carta de 1871). Pode citar Stifter como parte da história, sem livro.

| Fala | Imagem | Origem |
| --- | --- | --- |
| Ele rastejou cinquenta e sete metros por baixo de uma geleira. | túnel de gelo baixo, um homem deitado de costas para a câmera, lanterna | **prompt G1** (Mestre), candidato a camadas no Flow |
| Era o geólogo Friedrich Simony, em dezembro de mil oitocentos e quarenta e dois, nos Alpes austríacos. | a geleira do Karls-Eisfeld desenhada por ele | estoque `bergkristall/simony-1886-karls-eisfeld-abfall.jpg` (recorte vertical) |
| Lá dentro, o gelo deixava passar uma luz azul. | o interior da cúpula de gelo, luz vinda de cima | **prompt G2** (Mestre; gravura com tinta azul aquarelada, plano `cor`) |
| Anos depois, ele contou a um amigo escritor essa caverna. | o abrigo junto à geleira | estoque `bergkristall/simony-karls-eisfeld-simonyhuette.jpg` |
| E o amigo imaginou ali dentro duas crianças perdidas na véspera de Natal. | duas crianças de costas, de mãos dadas, na entrada azul da caverna | **prompt G3** (Mestre) |
| Você entraria? | volta ao túnel (laço) | G1 |

Conferir antes de gravar: a carta [W] diz que Stifter imaginou "o casal de crianças de ontem" na cúpula; a fala não diz que a caverna está no conto com esse nome.

---

## D. Reserva: o leite e o vulcão (Stifter)

Fonte: `fontes.md` › Stifter › Prefácio, vida simples e vulcão: «Die Kraft, welche die Milch im Töpfchen der armen Frau emporschwellen und übergehen macht, ist es auch, die die Lava in dem feuerspeienden Berge emportreibt».
Gancho: "O leite que derrama na panela e o vulcão têm a mesma força." Primeiro quadro: panelinha de leite fervendo e transbordando num fogão de ferro (prompt). Fica na reserva porque usa o mesmo prefácio do 76; só depois de ver como o 76 vai.

> Coordenador, 24/12/2026: roteiros 84, 85 e 86 aprovados (voz liberada). Sem retrato baixado da web: o nome do autor entra sobre objetos dele na mesma gravura, sem rosto (84: `pena/g8-cavalheiro-invisivel.png`).
