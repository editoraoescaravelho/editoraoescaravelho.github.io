# Anúncio de Krakatit (vídeo de venda, linguagem do showreel da Vidrine)

Pedido do Mestre em 27/12/2026. Situação: **roteiro e quadros aprovados por ele em 27/12/2026. Em produção.**
Postar só depois de 31/12 (teste do "livro"). Melhor dia: **terça 05/01/2027, 22h30**, a hora em que o pó explode no livro.

## Ideia
O filme inteiro é montado com as formas da capa: o círculo escuro é o relógio, depois a lua sobre Praga, depois o fundo do livro. O último quadro é a capa pronta, em 3D.

## Formato
1080x1920, 30 qps, cerca de 28 s, voz do perfil (Jacob L., `scripts/gerar_voz.py`), legenda palavra a palavra. Nenhum corte seco: o único golpe é a explosão. Quadros-guia em `quadros.jpg` (gerados por `quadros.py`).

| # | Fala | Imagem | Passagem para a próxima |
|---|---|---|---|
| 1 | Toda terça e toda sexta, às dez e meia da noite, este pó | Relógio de 10h29 para 10h30. O ponteiro dos minutos cai na vertical e aponta para o pó, logo abaixo | a ponta do ponteiro toca o pó |
| 2 | explode sozinho. Ninguém encosta nele. | O relógio estoura em facetas, feixes laranja | as facetas voltam e se encaixam |
| 3 | O inventor guardou cento e cinquenta gramas num pote de porcelana. "Isso arrebenta Praga inteira." | As facetas formam o pote; o círculo vira lua; Praga embaixo se parte pela luz | a câmera entra no pote, as paredes dele viram perfis |
| 4 | Aí, com febre, ele contou para o colega errado. | O pote é o vazio entre dois rostos | os rostos se afastam e o pote some |
| 5 | Levaram o pote. Levaram a fórmula. Mas só ele sabe como se faz. | O feixe laranja cai sobre Prokop sozinho; chapéu-coco, coroa e quepe surgem na frente | o disco de luz sobe e vira o círculo da capa |
| 6 | Krakatit, de Karel Čapek, o escritor que deu ao mundo a palavra robô. | Círculo, feixe, pedestal e frasco se montam na capa; a capa ganha espessura e gira em 3D | fica |
| 7 | Amostra grátis no link da bio. | Livro + "Tradução direta do tcheco, 20 ilustrações" (até 2,5 s) | fim |

## Som
- **Música: Gemini (Lyria), instrumental, faixa nova.** Nunca ElevenLabs. Pedido: "Instrumental only, no vocals. Dark playful spy waltz for a 1920s Prague thriller, 112 bpm, 3/4. Starts with a dry clock-like pizzicato and prepared piano for 4 bars, one full stop, then low clarinet, cimbalom and double bass drive forward with growing tension, a short silence before the last section, and a confident brass and strings ending with a clean final hit. Real acoustic instruments, close and dry. No electronic drums, no trailer booms, no choir."
- **Efeitos: do banco gravado.** Já temos: `doc/relogio.ogg`, `doc/gelo-estala-*.ogg` (porcelana e facetas), `papel/bookOpen.ogg`, `papel/bookPlace*.ogg`. Falta no banco do selo: explosão e vidro quebrando gravados; pegar do banco da Vidrine (CC0). `sint/estouro.wav` é feito por código: não usar.
- ElevenLabs só na voz. Voz bem à frente da música.

## Fontes (nossa tradução)
- Terça e sexta, dez e meia, sem ninguém tocar: cap. XVIII, Carson: "Deixamos solto um miligrama de Krakatit e vigiamos dia e noite. Explodia na terça e na sexta, às dez e meia."
- 150 gramas no pote de porcelana e "Rapaz, isso arrebenta Praga inteira": cap. I.
- Com febre, conta a Tomeš, antigo colega: cap. I. Levaram o pó e a fórmula, mas não o método: Carson, "Trouxe cento e cinquenta gramas e a fórmula. Infelizmente não trouxe também o método."
- Palavra robô: `docs/fontes.md`, Documentário 3.

## Direção para a animação
- Padrão da Vidrine: nenhuma fusão nem corte seco; cada forma vira a próxima. Antecipação antes do golpe, entrada com ease-out forte, saída com ease-in, assentamento de até 4%, movimento em arco, peso. Nada flutuando à toa. Desfoque de movimento de verdade (8 a 16 subamostras por quadro).
- O pontilhado da capa fica preso à forma, não ferve a cada quadro.
- O pote nunca fica boiando no círculo: ele se monta a partir dos cacos e pousa num pedestal ou no topo da cidade.
- **Corrigir nos quadros:** Prokop (5) maior e mais bem desenhado: casaco comprido, ombros caídos, cabelo revolto, mãos nos bolsos. Praga (3) menos regular: alturas, larguras e telhados diferentes, ponte e torres reconhecíveis, e a rachadura abrindo a cidade em blocos que se inclinam com peso.
- O livro do fim é 3D de verdade (caixa com capa, lombada e miolo), não imagem inclinada.
- Texto só em área lisa, entre y 250 e 1500 e longe dos 140 px da direita. Nada passa por cima do texto. No quadro 5, texto entre o disco e os chapéus.
- Voz 15% mais presente que nos Reels de alcance. Final em -14 LUFS, pico de até -1 dBTP.
- Checar: detecção de cena no MP4, folha de quadros a cada 0,5 s e todos os quadros das cinco passagens.
- Entregar em `instagram/fila/<próximo número>-anuncio-krakatit/` com `reels.mp4` e `legenda.txt` (com "ilustrações geradas por código e voz por IA").

## Som pronto (27/12/2026)
- Música: `musica/gemini/gemini-25-valsa-espionagem-praga.mp3`. Depois da voz gravada: `python3 scripts/montar_trilha_krakatit.py public/audio/musica/gemini/gemini-25-valsa-espionagem-praga.mp3 <saida>.wav --explode <segundo da palavra "explode"> --fim <duração>`. O golpe da orquestra cai na palavra, o acorde final cai 1,6 s antes do fim (a capa termina de se montar nesse acorde), e a emenda é escolhida em linha de compasso.
- Efeitos gravados: `sfx/anuncio/` (explosão = cannon_02 + bang_03 + trovão + vidro; pote pousando = ceramica-1; Praga = rock_breaking_02 + rock_falling_03).

### Retorno do Mestre sobre o som (27/12, 21h38)
- **Música e emenda aprovadas** ("a música sobe bem, gostei", "não dá pra notar emenda"). Não mexer nelas.
- Na 1ª prévia ele não ouviu relógio nem explosão. Corrigido em `scripts/mix_efeitos_krakatit.py`: relógio gravado em todo meio compasso, apertando até parar 0,6 s antes do golpe (o silêncio é o suspense), e explosão 10 dB acima da música no instante do golpe, com cauda grave; a orquestra cede 5 dB por um quarto de segundo.
- Na imagem, o ponteiro anda junto com cada tique e para no silêncio.

## Rascunho 1 (28/12/2026), para revisão
- Vídeo: `instagram/fila/91-anuncio-krakatit/reels.mp4` (29,4 s); folha a cada 0,5 s: `rascunho-folha.jpg`. **Não postar antes da revisão.**
- Voz numa tomada, arquivo intacto, tocado em três trechos: respiros de 0,35 s antes de "explode" e de 0,45 s depois de "como se faz", os dois dentro de silêncio que a gravação já tinha.
- "explode" cai em 4,67 s. Com a duração real, `montar_trilha_krakatit.py` escolheu a emenda em 11,04 s (compassos 33,39 → 42,86), e não em 9,50 s, como dá com os 28 s previstos. Se a prévia aprovada pelo Mestre foi feita com 28 s, **a emenda é outra e precisa ser ouvida de novo**.
- Checado: nenhum quadro acima de 0,25 na detecção de cena, -14 LUFS, pico abaixo de -1 dBTP.
- Rascunho 3 (28/12), APROVADO pelo Mestre em 28/12, versão final; pedido dele: a voz começa em 0,3 s (o Instagram come a primeira sílaba) e entre "explode" e "sozinho" há uma pausa de 0,79 s, um compasso da valsa, só para a explosão. Passou a 30,5 s; "explode" em 4,97 s, emenda da música em 10,56 s, acorde e rolha em 29,06 s. As constantes são `FOLGA` e `PAUSA` em `filme.ts` e em `mixar_anuncio_krakatit.py`.
- Rascunho 2 (28/12): a capa termina de se montar no acorde final. O livro fica com o frasco aberto e a rolha, última peça, chega em 3D pelo lado e encaixa em 27,97 s, 1,4 s antes do fim (com o acorde a 1,6 s do fim, ele cairia sobre a palavra "bio").
