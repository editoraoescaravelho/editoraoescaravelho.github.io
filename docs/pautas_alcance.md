# Pautas de Reels de alcance no molde de 20/12/2026

Molde: `docs/PLANO_INSTAGRAM.md` › Diagnóstico de retenção e molde novo. Formato: composição `Alcance-<id>` (`videos/src/alcance.json`).
Cada pauta tem a fala completa (55 a 60 palavras, uns 22 s na voz do perfil), a imagem de cada frase e de onde ela vem
(estoque em `videos/public/historia/`, camadas do Flow, ou prompt para o Mestre gerar no ChatGPT) e a fonte em `docs/fontes.md`.
Nenhuma anuncia livro: termina na pergunta, sobre imagem.

Teste de cada pauta antes de propor: a primeira frase, sozinha e sem som, faz alguém parar? A primeira imagem mostra o que ela diz?

---

## A. Os bombeiros que foram apagar o céu (recomendada para a próxima)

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

## B. A palavra robô nasceu de um pincel na boca

Fonte: `fontes.md` › Documentário 3 (Čapek, "O slově robot", 1933; Merriam-Webster; cs.wikipedia Robota; ed. de 1923). Nada de R.U.R. à venda.

| Fala | Imagem | Origem |
| --- | --- | --- |
| Esta capa foi feita pelo homem que inventou a palavra robô. | a capa de 1920 de Josef Čapek, câmera avançando | estoque `rur/capa-josef-capek-1920.jpg` (forte, gráfica, já é o objeto) |
| Em mil novecentos e vinte, o irmão dele, Karel, escrevia uma peça sobre operários artificiais. | folha de rosto da 1ª edição | estoque `rur/folha-de-rosto-1920.jpg` |
| Não sabia que nome dar a eles. | ateliê: cavalete, tela, paleta, um pintor de costas (silhueta anônima) | **prompt R1** (Mestre) |
| O pintor nem tirou o pincel da boca: chama de robôs. | o mesmo ateliê, mais perto da tela e da paleta | **prompt R2** (Mestre) ou R1 com outro enquadramento |
| Em tcheco, robota era o trabalho forçado dos camponeses. | camponeses curvados num campo, gravura | **prompt R3** (Mestre) |
| Em mil novecentos e vinte e dois, a peça chegou a Nova York, e a palavra entrou no inglês. | fotos da montagem do Theatre Guild | estoque `rur/ny1922-ato1/2/3.jpg` |
| Que palavra você gostaria de inventar? | a capa de novo (laço) | estoque |

Cuidado: Josef é pessoa real; nas imagens geradas, só ateliê e silhueta de costas, nunca rosto.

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
