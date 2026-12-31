# Plano do Instagram @editoraoescaravelho

## Objetivo
Postar todo dia vídeos curtos (Reels 9:16, 20 a 45 s) que levem leitores ao site (número do livro na bio) e à amostra grátis da Amazon. Estética: documentário sério, com muito motion design e efeitos visuais, nada de "imagem deslizando". Cores e logo da marca; fechar com a vinheta `VinhetaAnimada` (versão curta de ~2 s para o fim dos vídeos).

## O que está em alta (pesquisa de 29/11/2026)
- Dostoiévski virou fenômeno do BookTok com Noites Brancas, impulsionado por leitores da geração Z que se identificam com o sonhador solitário. No Brasil a onda ajudou as vendas da Editora 34. Noites Brancas está funcionando como porta de entrada para obras maiores do autor.
- Gancho natural: O Duplo (1846) foi escrito dois anos antes de Noites Brancas, pelo mesmo Dostoiévski jovem, e trata de solidão, ansiedade social e de ser substituído por si mesmo. Usar "se você amou Noites Brancas..." como ponte.
- Estéticas que viralizaram em torno de Noites Brancas: vídeos atmosféricos com música e citações na tela.
- Instagram 2026: o algoritmo pesa salvamentos e tempo de exibição; legenda escrita para busca (palavras-chave) substitui blocos de hashtags; formatos em série funcionam melhor que posts soltos; estilo "documentário" está entre os formatos em alta.

## Formatos (série fixa, cada um um template Remotion lendo `src/livros.json`)
1. **Começo do livro** — a primeira frase/primeiro parágrafo da nossa tradução em tipografia animada sobre cenário de época. Fecha com "leia o primeiro capítulo grátis: nº 0X no link".
2. **Em 30 segundos** — resumo sem spoiler do final, com 3 a 5 cenas.
3. **Documentário curto** — quem foi o autor / o contexto da obra (ex.: Dostoiévski aos 24 anos, preso e condenado à morte três anos depois; Stifter e a "lei suave"). Fatos sempre checados e com fonte.
4. **Original × tradução** — uma frase no russo/alemão e a nossa escolha de tradução, explicando o porquê (diferencial do selo).
5. **Se você gostou de X, leia Y** — pontes com livros em alta (Noites Brancas → O Duplo).

## Imagens
- Cenas, texturas, mapas, objetos de época: renderizados no próprio Remotion (SVG/código) ou ilustrações do Mestre (GPT/Midjourney, como nos miolos).
- Retratos dos autores: o Mestre baixa manualmente retratos em domínio público (Wikimedia Commons) e coloca em `videos/public/autores/<autor>.jpg`, com a fonte anotada em `videos/public/autores/FONTES.md`. Os templates usam o que estiver lá, com motion (Ken Burns, recorte, duotom verde/dourado, grão). Não baixar fotos automaticamente.

## Regras de conteúdo
- Texto na tela sempre em português: não mostrar o original em russo/alemão para leitura (o público compra a tradução). [Mestre, 29/11]
- Livro aparece como objeto 3D (capa, lombada, páginas), nunca a capa chapada. [Mestre, 29/11]
- Nunca dizer "inédito"/"primeira tradução" sem checar. O Duplo tem tradução de Paulo Bezerra (Editora 34); o nosso diferencial é "nova tradução direta do russo, ilustrada".
- Os livros não estão no Kindle Unlimited (domínio público não é elegível). Chamada certa: "leia a amostra grátis" ou "primeiro capítulo no site".
- Legenda: primeira linha com gancho + palavras-chave (Dostoiévski, literatura russa, clássicos, livro curto...), CTA para o número no link, 3 a 5 hashtags no máximo.

## Produção e postagem: achados de 30/11/2026
Estudo completo (com fontes): https://claude.ai/artifact/Ry2iDL3AtcFSFc3GNJAA1C
- **Reels de descoberta: 15 a 30 s.** Os nossos têm 23 a 43 s; os acima de 30 s ganham uma versão curta. Fecho com "nº XX no link da bio".
- **Retenção manda:** gancho nos 3 primeiros segundos e fim que emenda no começo (replay conta).
- **O teste de cada post: alguém mandaria isto a um amigo?** O envio por DM é o sinal que mais pesa para quem não segue. Variar o fim da legenda: em parte dos posts, em vez de "Comente X", pedir "mande para quem leu Noites Brancas".
- **Duas aberturas por Reels** quando der: mesmo vídeo, primeiros 3 s diferentes (frase, imagem ou ordem das cenas), para teste A/B (Reels de teste, se o recurso aparecer; senão, postar em dias diferentes).
- **Arquivo limpo:** nunca marca d'água de outro app, cena de filme, capa de outra editora ou vídeo baixado (regra de originalidade, 30/04/2026).
- **Carrossel: até 20 slides**, e slides não vistos voltam para a pessoa depois; caprichar até o último. O formato mais salvo é o "leia este se você" com livros de comparação ("se gostou de Noites Brancas", "se leu Kafka").
- **Cadência (revista em 01/12/2026): 1 post por dia**, alternando Reels, carrossel e imagem. Constância vale mais que volume.
- **Legenda:** primeira linha com autor, título e gênero (busca e Google); 5 hashtags no máximo.
- **Rótulo de IA** ligado nos Reels narrados. Não marcar "perfil gerado por IA".
- **Comentários "Comente X":** o Meta Business Suite não oferece a automação para a nossa conta; o Mestre responde à mão com o link direto da Amazon.

## Gancho: regras de 01/12/2026 (valem para todo Reels)

**Diagnóstico.** Perfil com 4 seguidores e conta em ordem no Status da conta. Os dois primeiros Reels tiveram 124 (Dostoiévski aos 24) e 92 (O Médico e o Monstro) visualizações; os seguintes caíram para 14, 13, 8 e 4, e o documentário de Dickens ficou em 0 por uma manhã inteira. Duas causas: postamos demais (a partir de agora, **1 post por dia**) e os vídeos abrem devagar: fundo escuro, fade, uma palavra só ("Londres,", "Em 1872"). O público de teste do Instagram não nos conhece e passa no primeiro segundo.

1. **O quadro 1 já é o melhor quadro.** Nada de tela escura, fade de entrada ou título do selo antes do conteúdo. Texto grande e legível no quadro 0, que também vira a capa no feed.
2. **Em até 1,5 s o espectador sabe o conflito ou a promessa**, numa frase concreta e estranha ("Ele chegou ao trabalho e encontrou outro homem igual a ele, sentado na mesa dele."). Contexto (data, cidade, autor) vem depois.
3. **Som desde o segundo 0, sem introdução musical, e a voz a partir de 0,3 s** (Mestre, 28/12/2026: o Instagram sempre corta a primeira sílaba).
4. **A duração serve ao vídeo, não o contrário.** O Mestre, depois de ver os Reels refeitos (01/12): "não é nem sobre duração, é sobre gancho; a gente precisa de duração para construir um vídeo e fazer com que quem veja queira comprar o livro". Um Reels de livro costuma caber em 15 a 30 s, mas pode passar disso quando o tempo a mais constrói vontade de ler (teto geral: 3 minutos). Termina de um jeito que convide a rever (loop) ou com a pergunta da legenda. A vinheta do besouro sai do fim desses Reels: o logo entra pequeno no quadro da chamada.
5. **Movimento ou mudança visual a cada 2 a 3 s nos primeiros 6 s.**
6. **Duas aberturas por Reels** (`reels.mp4` e `reels_b.mp4`), marcando qual é a recomendada.
7. **Manter o formato aprovado, variando um pouco de vídeo para vídeo** (o livro em cena já aberto com a frase na página é a base; mudar o enquadramento, o que sobe da página, o tipo de fecho, a trilha).

Revisão: `videos/scripts/folha_gancho.py` monta a folha com o quadro 0 e o quadro de 1,5 s de cada Reels. Os Reels 28, 35 e 41 foram refeitos por estas regras; os já postados (09, 18, 22, 23, 26, 29, 32, 40, 43) ficam como estão. Os documentários seguem as mesmas regras no chat de documentários.

## Os 2 primeiros segundos (regra permanente, Mestre, 12/12/2026)

**Dados (visualizações em 12/12/2026):**

| Post | Como abre | Views |
| --- | --- | --- |
| 55 "Nada mais sério" (O Duplo) | afirmação forte e estranha, frase do autor sobre a obra | **493** |
| Documentários "Como nasceu…" | contexto | **22** e **8** |
| 14 Bergkristall de Natal | cenário: "Véspera de Natal, nos Alpes" | **16** |

Conclusão: o que decide são os dois primeiros segundos. Regra para **todo Reels daqui para frente** (Reels curtos e documentários):
1. **A primeira fala é gancho**: afirmação estranha, conflito ou pergunta. Nunca cenário, título do livro, nome do autor ou ano.
2. **O primeiro quadro tem texto na tela que funciona sem som**: título e subtítulo do quadro 0 já dizem o conflito (subtítulo sem título do livro, data ou revista).
3. **O título do livro entra depois.**

Aplicado em 12/12: aberturas regravadas (só o gancho, emendado na narração original) nos Reels 63, 64, 65 e 66; texto do quadro 0 trocado nos 61 e 62, que já abriam com gancho na fala; ganchos novos nos documentários 58 (palavra do Duplo), 59 (Krakatit) e 60 (Nabokov), e o 57 (estepe) já abria certo. Como fazer: skill `documentario-literario`, seção 2-0, e `videos/scripts/emendar_abertura.py`.

## SeGostouLeia é o formato prioritário (Mestre, 14/12/2026)

| Post | Formato | Views | Observação |
| --- | --- | --- | --- |
| 56 "Se você gostou de O Homem Duplicado, do Saramago" | SeGostouLeia | **1.182** (71 curtidas) em 2 dias | o melhor até agora |
| 55 "Nada mais sério" | frase do autor + enredo | 494 | o campeão anterior |
| 65 Katzensilber | frase do autor + enredo | 47 | |
| 14 Bergkristall | Reels antigo | 25 | |
| 49 e 50 | documentários | 22 e 9 | |

Seguidores: de 35 para 43 no fim de semana (13 e 14/12).

Leitura: a ponte com um livro ou autor que o público brasileiro já conhece é o gancho mais forte que temos. O nome da obra famosa é o que faz parar o dedo.

Regras do formato daqui pra frente:
- **Prioridade na fila**: SeGostouLeia vem antes dos outros formatos; manter sempre pelo menos um pronto.
- **Ponte com obra muito lida no Brasil** (escola, vestibular, clássico infantil, best-seller): Machado, Guimarães Rosa, Andersen, Saramago... A obra famosa é nomeada nos 2 primeiros segundos, e a primeira fala segue a regra do gancho (seção acima). **Desde 15/12, "Se você gostou de X" está vetado como frase de abertura** (ver a seção seguinte): a ponte continua, a frase não.
- **Semelhança real, cada uma com fonte** em `docs/fontes.md` (texto da obra famosa ou referência; texto original do nosso livro). Nada de ligação forçada.
- **Só o título da obra famosa, em texto**: nunca a capa ou a imagem dela. O nosso livro entra pelas gravuras da edição, retratos de época e o livro em 3D.
- **Sem spoiler** de nenhum dos dois quando o final do nosso ainda é segredo; o fecho deixa o laço aberto ("a de Stifter... você vai ter que ler").
- Livros "em breve" (Krakatit) ficam de fora até estarem à venda.
- Cenas genéricas do formato (14/12): `contagem` (o ano rola de uma obra à outra, ou o carimbo "o mesmo ano"), `versus` (em cima, no papel, a obra famosa; embaixo, no verde, o nosso livro), `gravura` (máscara dourada ou imagem de `public/historia`), `cartela`, `retrato`; o gancho aceita `cenario` "papel" ou "neve".
- Lote de 14/12: 69 Dom Casmurro → Turmalin, 70 A Pequena Vendedora de Fósforos → Bergkristall, 71 Grande Sertão: Veredas → O Peregrino Encantado.

## Mudança de estratégia: alcance amplo (Mestre, 15/12/2026; corrigida em 17/12)

**Objetivo agora: crescer o perfil.** O assunto do vídeo parte do que o público já conhece ou já sente; o livro do selo entra no fim, como ponte, e não é o assunto.

**Correção do Mestre, 17/12/2026 (substitui o "livro entra no fim, como ponte"):** "não fazer uma quebra brusca de sair do conteúdo do vídeo para anunciar O Duplo, sem sentido. Eu já venho falando disso faz um tempo, desde o início. Tem vídeos que nem precisa fazer anúncio de livro nenhum, é só para crescer o perfil. O objetivo do vídeo é alcançar pessoas, crescer o perfil, e aí a gente faz um vídeo todo dedicado a somente os livros que estão à venda."
- **Dois tipos de vídeo, separados.** Vídeo de **alcance** (a maioria): conta a história inteira e termina nela, no fecho ou numa pergunta que puxa comentário. Sem livro do selo, sem "amostra grátis", sem número no link da bio, nem na fala nem na legenda. Vídeo de **venda**: o vídeo inteiro é sobre um livro do selo (começo do livro, o livro pop-up, a história de dentro dele), do primeiro ao último segundo.
- **O livro só aparece num vídeo de alcance quando ele já é o assunto** (ex.: o 76, cujo tema é o próprio prefácio de Bunte Steine). Teste: se tirar o livro do fim, o vídeo continua completo? Então ele sai.
- **Proibido o desvio para vender**: "Dezoito anos antes, Dostoiévski já tinha escrito…", "Vinte anos antes, ele tinha escrito um pesadelo de repartição…", "Muito antes de Kafka, Dostoiévski já…". Se a frase existe só para chegar no livro, ela sai.
- Aplicado na fila em 17/12: 73 já tinha sido postado com o desvio para O Duplo; 74, 75 e 77 perdem o fim com livro; 76 mantém (o livro é o assunto); 70 e 71 (SeGostouLeia) ficam para os dias de venda.

| Conteúdo | Views |
| --- | --- |
| Saramago (56, SeGostouLeia) | **1.183** |
| Dostoiévski "nada mais sério" (55) | 495 |
| Documentário O Duplo | 247 |
| A palavra robô / Čapek | 151 |
| 10 finais tristes da literatura russa | 138 |
| Tudo que apresenta livro desconhecido (Granit, Peregrino, Bergkristall) | 9 a 26 |

**Três séries novas, alternando, 1 Reels por dia**, sempre narradas (voz do perfil), todo fato com fonte em `docs/fontes.md`:
1. **Filosofia nos livros** (prioridade): uma ideia de um clássico que mexe com o íntimo de quem assiste (a consciência demais que paralisa, no homem do subsolo; o medo de ser substituível no trabalho, em O Duplo; a culpa sem crime, em Kafka). Filosofia alcança muito mais que literatura.
2. **Palavras que saíram de livros**: robô, rocambolesco, quixotesco, kafkiano, dantesco, utopia, Big Brother... A origem de cada uma é verificada antes do roteiro.
3. **A vida mais louca que um romance**: biografia em 60 s (Dostoiévski no pelotão em 1849; O Jogador ditado em 26 dias à estenógrafa com quem ele casou; tudo verificado).

**Gancho, regra nova:**
- **"Se você gostou de…" está vetado como frase de abertura** (vale também para as variações: "Se você chorou com", "Se você amou"). A ponte entre a obra famosa e o nosso livro continua; a frase não. Também vale criar outra frase no lugar.
- **A primeira fala mexe com o ego, a vaidade, a intimidade ou a curiosidade** de quem assiste, e **tem que ser verdadeira para o conteúdo**: nada de promessa que o vídeo não cumpre.
- Modelos do Mestre (usar pelo formato, sem copiar o texto): "Pessoas muito inteligentes costumam sofrer de uma coisa que Dostoiévski descreveu em 1864." / "Você usa esta palavra toda semana e ela nasceu numa peça de teatro." / "Se você pensa demais antes de agir, este livro foi escrito sobre você."
- Continuam valendo as regras dos 2 primeiros segundos (seção acima): texto no quadro 0 que funciona sem som, nada de cenário, título ou ano como primeira fala.

Aplicado em 15/12: as aberturas do 70 e do 71 foram regravadas sem "Se você gostou/chorou" (só as duas primeiras falas, emendadas na narração original com `videos/scripts/emendar_abertura.py`, que agora aceita `"batidas"` para trocar mais de uma batida):
- 70: "A menina dos fósforos não foi a única criança deixada sozinha na neve em mil oitocentos e quarenta e cinco. No mesmo ano, Stifter deixou mais duas."
- 71: "O Riobaldo, de Grande Sertão: Veredas, tem um irmão mais velho. E ele é russo. Nasceu num livro de Leskov, oitenta e três anos antes."

## Conversa com o leitor (tipo de post, 02/12/2026)

Tipo a mais no calendário, sem substituir os outros: posts de interação, que não vendem nada, para fidelizar e movimentar o perfil.

**De onde vem.** Quatro posts que o Mestre salvou e que bombaram: @thayseadriana, carrossel "5 coisas que você só entende depois de ler Dostoiévski" com retrato do autor (5,9 mil curtidas, 245 comentários, 698 compartilhamentos; termina com "qual livro dele mais mexeu com você?"); @eu.poetizo, meme de um gato lendo, "quando você só queria ler um clássico russo, mas parece que precisa de um curso de fonética antes", com a legenda listando nomes completos (1,7 mil curtidas, 198 compartilhamentos); @pocketdiarybookclub, carrossel de pôsteres de autores clássicos (5,3 mil curtidas, 267 compartilhamentos); @livroscomcamilla, guia "por onde começar Dostoiévski" em quatro níveis, preso ao aniversário do autor.

**O que eles têm em comum.**
1. O assunto é o leitor, não o livro: identificação, dor comum, orientação.
2. Dá vontade de salvar (lista, guia) ou de mandar para um amigo (meme, humor).
3. Pergunta fácil no fim, que dá vontade de responder.
4. O autor é o herói.

**Regras.**
- Nenhum link, nenhuma chamada de amostra, nenhum "Comente PALAVRA", nenhum número de livro na bio.
- Nenhum livro nosso em destaque (sem capa); no máximo citado de passagem, se fizer sentido no conteúdo.
- Legenda termina com uma pergunta fácil.
- Fatos só com fonte em `docs/fontes.md`.
- Visual de sempre (verde e dourado, papel, Cormorant e EB Garamond, gravuras da edição). Nada de imagem de terceiros nem meme baixado; quando precisar de ilustração, prompt para o Mestre gerar no ChatGPT.
- Vale prender a datas (aniversário do autor, Natal, data de publicação).
- **Referência é o formato, não o texto** (Mestre, 02/12): nunca repetir título, gancho, pergunta final ou estrutura de frase dos posts de referência. Escrever a nossa piada, partindo dos nossos livros e autores.

**Primeiro lote (posts 45 a 48):** pequena gramática dos nomes russos (meme dos nomes), 5 sintomas de quem já leu Dostoiévski, por onde começar Stifter (guia em quatro níveis), qual clássico você abandonou e quer tentar de novo.

**Vale também para os posts de venda.** A pessoa salva o que é útil para ela: carrosséis com cara de lista ou guia (ex.: "o que O Duplo faz com quem lê") podem deixar o livro e a chamada só para o último slide.

## Lista e segredo (formato de Reels, 03/12/2026)

> **VETADO pelo Mestre em 03/12/2026** ("vídeos ruins sem voz"): o formato "lista e segredo" sem narração não é mais produzido. Os posts 51 a 54 estão cancelados na fila (histórico mantido, MP4 retirados). Os vídeos do selo têm narração com a voz do perfil (`videos/scripts/gerar_voz.py`). Formato novo só entra como proposta escrita, aprovada pelo Mestre antes de produzir.

Formato a mais, que soma aos outros (não substitui os documentários, os trechos nem os começos): Reels curtos de texto na tela e música, sem narração, montados por `videos/src/listas/` a partir de `src/listas/listas.json` (composições `Lista-<id>` e `Lista-<id>-b`).

**Estudo dos posts de sucesso do nicho (03/12).**
- @abibliotecadedante (20 mil seguidores): "Os casais mais icônicos da literatura" teve 52,8 mil views, 104 comentários e 293 compartilhamentos, em contagem do 20º ao 1º, com legenda que provoca a discordância sobre o primeiro lugar; "Neste quadro existe uma frase escondida" (O Grito) teve 25,9 mil. Os dois estão em séries fixas do Instagram ("Top20 - listas literárias", "Obras de arte analisadas"). A maioria dos posts do perfil fica entre 500 e 3 mil.
- @thayseadriana (35,7 mil): "O Brasil não cabe no quintal de ninguém!" (52 mil, 520 reposts), uma frase de livro ligada a um assunto do momento; a lista "livros para a estante de todo brasileiro" teve 20,1 mil. Música popular conhecida, sem narração.
- @eu.poetizo (62 mil): uma frase de verdade emocional sobre "o último instante" teve 33 mil; colagens animadas de Noites Brancas e Clarice, 17 e 13 mil. Os fracos (1 mil) são só imagem com hashtag.

**A fórmula.**
1. Quadro 0 com UMA frase grande que promete: uma lista, um segredo ou uma verdade emocional.
2. Contagem regressiva ou revelação guardada para o fim (a pessoa fica para ver o primeiro lugar ou o segredo).
3. 10 a 30 s, texto na tela, música marcante desde o segundo 0, sem narração.
4. Uma referência que todo mundo conhece como porta de entrada (Dostoiévski, Anna Kariênina, um conto de Natal).
5. Legenda com pergunta de debate e uma isca para discordar (o primeiro lugar, quem ficou de fora).
6. Identificação e orgulho geram compartilhamento ("isso sou eu", "todo mundo devia ler").
7. Volume: muitos tiros, poucos estouros. É formato barato de produzir, então dá para postar mais.
8. Séries fixas: cada mecânica vira série com nome (ex.: "Listas do Escaravelho", "O segredo do livro"), que o Instagram agrupa.

**Regras nossas.**
- Visual da casa: papel e ficha de biblioteca nas listas; fundo verde com as gravuras da edição nos segredos. Nada de forma geométrica no lugar de arte.
- Trilha CC0 diferente em cada vídeo (`public/audio/LICENCAS.md`). Música do acervo do Instagram só entra pelo app, na hora de postar; aqui vai trilha própria com licença.
- O nosso livro entra só se fizer parte natural da lista, nunca como anúncio: sem capa, sem "Comente PALAVRA", sem número na bio no vídeo.
- Contagem sem spoiler pesado; as posições são opinião do selo e a legenda assume isso.
- Segredos só com fato com fonte em `docs/fontes.md`. Se a fonte não sustenta o gancho, o gancho muda (ex.: "a crítica odiou" virou "o próprio autor disse que não deu certo", porque a recepção de O Duplo foi dividida).
- Referência é o formato, não o texto: nada de repetir título, gancho ou pergunta dos posts estudados.
- Fecho com a pergunta na tela, que manda de volta para o começo. Duas aberturas (A e B), como nos outros Reels.

**Revisão de 03/12 (recado do Mestre sobre o 51 já postado: "baita potencial desperdiçado, formato horroroso").** O que estava errado e virou regra:
1. Toda cena tem algo para ver em tela cheia: retrato do autor (`public/autores/hd/`), gravura da edição (`public/ilustracoes/bunte-steine/`), a assinatura da capa. Nada de ficha pequena sobre papel vazio; nada de tela só com fundo.
2. Ranking com 5 itens (no máximo 6), 4 a 5 s cada, ritmo que cresce até o 1º; pausa antes do 1º, com a trilha baixando e voltando inteira com ele; o 1º fica mais tempo e entra diferente.
3. O valor do item é UMA frase de por que aquele final dói (ou por que o livro vale), sem contar o que acontece. "Sem spoiler" não pode virar "sem conteúdo".
4. Curadoria honesta: livro nosso só se ele estiver mesmo entre os melhores daquela lista; o que é discutível do jeito errado sai.
5. Texto grande, legível no celular; nada de listinha acumulada nem cabeçalho miúdo fixo.
6. Quadro 0 com imagem forte e o título grande (no ranking, faixas com o olhar de cada autor).
7. Antes de entregar: assistir inteiro como espectador, folha a cada 1 s (`folha-1s.jpg` na pasta da fila) e dizer com honestidade se pararia o dedo.

**Primeiro lote (posts 51 a 54):** os 10 finais mais tristes da literatura russa (contagem), 6 clássicos que cabem numa tarde (lista), a caverna de gelo de Bergkristall (segredo), o livro que o próprio Dostoiévski disse que não deu certo (segredo).

## Nada sobre texto (Mestre, 07/12/2026)
Nenhum ornamento, gravura, carimbo, retrato ou logo pode ficar em cima de texto, nem do texto de fundo esmaecido (o defeito do post 48: o ramo de pinheiro sobre o trecho de Granit). Checagem automática: `videos/scripts/sobreposicao.py` (roda sozinha no `fatiar_carrossel.py --post`, que falha se achar cruzamento; mapa em `out/sobreposicao/<id>.png`). Ornamentos novos usam `Gravura` (já marcada como ornamento) ou `data-ornamento`; fundos (papel, grão) levam `data-fundo`. E antes de dar qualquer post como pronto, abrir o JPG final e olhar.

## Alcance (Business Suite, 28 dias até 07/12/2026)
Quem dá alcance são os Reels: 51 lista dos finais tristes (106 contas, formato vetado), 18 Dostoiévski aos 24 (99), 32 O Médico e o Monstro / O Duplo (80), 40 trecho de Goliádkin (40), 43 documentário Dickens (27). Imagens e carrosséis ficam entre 2 e 5 contas. As hashtags são quase as mesmas nos bons e nos ruins; o que explica é formato Reels + tema Dostoiévski/O Duplo + gancho na primeira frase. Prioridade: Reels narrados com a voz do perfil, com O Duplo à frente.

## Formatos novos: só com aprovação (Mestre, 03/12/2026)
Nenhum formato novo começa por conta própria. Ideia de formato vem como proposta escrita (o que é, referência, exemplo de roteiro, custo) para o Mestre aprovar antes de produzir qualquer peça. Os formatos em uso seguem: documentários, começos e trechos narrados, carrosséis, conversa com o leitor (45 a 48) e Stories.

## Próximos passos
1. Templates dos 5 formatos + versão curta da vinheta para fechamento.
2. Calendário de 30 dias distribuindo livros e formatos (planilha ou `docs/calendario.md`).
3. Renderizar a primeira semana em `videos/out/` com legendas em `docs/legendas/`.
4. Primeiro capítulo de cada livro no site (precisa dos arquivos finais dos livros).
5. Versões curtas (15 a 30 s) dos Reels acima de 30 s: 05 Noites Brancas (40 s), 09 Leskov (32 s), 22 Turmalin (42 s), 23 Bergkristall (43 s), 26 Dickens (31 s), 28 Granit (35 s). Pasta `instagram/fila/<post>/reels_curto.mp4`.
6. Para os próximos Reels: entregar duas aberturas (`reels.mp4` e `reels_b.mp4`) e legenda alternativa com "mande para quem..." em `legenda_b.txt`.
7. Carrosséis "leia este se você" para cada livro do catálogo (01 a 06), com livros de comparação.

## Diagnóstico de retenção e molde novo dos Reels (20/12/2026, pedido do Mestre)

Números: 78 (pelotão) 340 views, 2 s de tempo médio em ~60 s; 73 (Subsolo) 264 views, 4 s em 55 s; 75 (O Jogador) 10 views; 77 (kafkiano) 18 views; 74 (rocambolesco) 92 views, 3 s em 37 s. A distribuição para não seguidores existe (74 teve 95% de não seguidores); o que derruba é a saída nos 3 primeiros segundos. Status da conta conferido pelo Mestre: recomendação liberada.

Defeitos do molde atual (vistos no 74, repetidos em 73, 75, 77):
1. O gancho fala de uma coisa e mostra outra (74: "o rocambole da padaria" sobre uma gravura de rua parada; o bolo nunca aparece).
2. Cartelas repetidas para encher (74: "1857 / FOLHETIM" duas vezes; "virou bolo" duas vezes, com troca de fundo bege/verde no meio da frase).
3. Metade final em texto sobre fundo liso, com a legenda repetindo as mesmas palavras embaixo: dois textos iguais disputando o olho.
4. Gravura horizontal encaixada no quadro vertical com faixas borradas.
5. Vinheta do logo depois da pergunta final: tempo morto na hora em que a pessoa decide comentar.

Molde novo (vale para todo Reel de alcance a partir de agora):
- Primeiro quadro = a imagem do que a primeira fala diz, já em movimento (camadas do Flow ou recorte com câmera), nada de texto grande no primeiro segundo.
- Primeira fala de até 2 s, com o gancho inteiro (ex.: "Esse bolo tem nome de bandido de folhetim.").
- Cada frase com uma imagem que mostre o que ela diz; nenhuma cartela repetida; um texto só na tela (a legenda palavra a palavra). Cartela só para número ou data que a fala não dá conta.
- Imagem horizontal: recortar/enquadrar em vertical ou usar as camadas, nunca com faixas borradas.
- 20 a 25 s no total. Termina na pergunta, sobre imagem, sem vinheta.
- Imagem que não existe em gravura de época (ex.: o bolo): prompt pronto para o Mestre gerar no ChatGPT, no estilo de gravura das outras cenas.
- Feito em 20/12: o 76 refeito neste molde (`Alcance-stifter-vida-grande`); o 74 em versão de 25 s (`Alcance-rocambole-bolo`), esperando as 3 imagens do bolo (prompts em `instagram/fila/74-reels-palavras-rocambolesco/prompts.txt`). Pautas novas no molde: `docs/pautas_alcance.md`.
- Mestre, 20/12: origem das palavras não funciona; a série "palavras que saíram de livros" para aqui. Pesquisar temas de vários livros. Formato proposto para aprovação, "a frase fora de contexto" (gancho de estranhamento com citação real conferida no original): `docs/pautas_alcance.md`.
- **Mestre, 21/12: formato "a frase fora de contexto" aprovado, com uma regra: a primeira frase do vídeo é o impacto, sem nome de autor.** Quem não liga para livro pula o vídeo se a primeira palavra for Dostoiévski ou Gógol. O nome entra depois, como a revelação ("Sabe quem disse isso?"), como no vídeo do Newton. Vale também para o primeiro quadro: nada de retrato do autor na abertura; a imagem mostra o que a frase diz. Teste: a primeira frase, dita a alguém que nunca leu um clássico, faz a pessoa querer saber o resto? Se o nome do autor ou do livro aparece nela, reescrever.
- **Mestre, 21/12 (correção do formato "a frase fora de contexto"): não é citação real tirada de contexto. É uma piada de paráfrase.** A estrutura é sempre esta:
  1. Primeira frase: uma paráfrase esdrúxula e propositalmente errada de algo que uma pessoa famosa disse ou escreveu. Exemplo do Mestre: "As gordinhas é que são as gostosas."
  2. "Sabe quem disse isso?" e o nome famoso: "Isaac Newton."
  3. A frase verdadeira que a piada distorceu: "Quanto maior a massa, maior a atração."
  4. Contexto curto e verdadeiro (o que a frase quer dizer, onde está), com fonte em `docs/fontes.md`.
  5. A pergunta final.
  **Mestre, 21/12 (aprovado): a primeira frase tem trocadilho.** A piada se apoia numa palavra da frase verdadeira lida no outro sentido (massa = corpo, atração = desejo), e pode ser politicamente incorreta: o espanto é o gancho. Limite: provocação de duplo sentido e ironia, nunca ataque a grupo (raça, religião, deficiência etc.) nem conteúdo sexual explícito, que a Meta tira da recomendação e derruba o alcance.
  Regras: a paráfrase errada é claramente piada e nunca aparece entre aspas como citação; a frase verdadeira é conferida no original; o nome tem que ser conhecido de quem não lê (Newton, Dostoiévski, Kafka, Camões, Tolstói, Machado, Sócrates); nome que ninguém conhece (Xavier de Maistre) não serve para este formato, porque a revelação não tem graça. A revelação vem até uns 5 s. Humor de duplo sentido leve, sem baixaria. Não copiar a piada do Newton do outro canal: ela é só o modelo.
- O 74 já foi ao ar em 20/12: a versão de 25 s (`Alcance-rocambole-bolo`) não vai ao ar (regra de não repostar); as imagens do bolo não são mais necessárias.

- **21/12, observações do coordenador a partir do 79** (frase fora de contexto): (a) a revelação tem corte próprio: em "Sabe quem disse isso?" entra uma imagem nova (nem a do gancho, nem o retrato), e o retrato corta no nome; (b) a fila (`publicar_fila.py`) agora codifica com CRF 20 e teto de 12 Mbps, porque o Instagram recomprime e o upload fica mais rápido (o 79 tinha saído com 60 MB para 23 s).

## Alternância de formatos (Mestre, 21/12/2026)

"A gente tá postando só Reels": entre 10/12 e 21/12 saíram 14 Reels e 1 estático. A partir de agora:

- **Feed:** Reels continua sendo o post de alcance; entre um e outro, 1 estático (carrossel ou imagem) a cada 2 dias, de preferência à noite. Estático de conversa (lista, pergunta, identificação) vem antes de estático de livro.
- **Stories:** 1 por dia. Dia de post novo: o story "novo no feed" com a figurinha de link. Dia sem estático: um story de conversa.
- **Por onde postar:** Business Suite (`latest/composer` e `latest/story_composer`), que aponta para @editoraoescaravelho mesmo quando o Instagram do navegador está logado em outra conta. O editor de stories de lá tem figurinha de link, mas não enquete nem caixa de perguntas: story de conversa publicado por ali precisa funcionar sem a figurinha.
- **Antes de postar pelo instagram.com, conferir a conta logada** (link "Perfil" da barra lateral). Em 21/12 estava na Vidrine.
- Estáticos antigos da fila: abrir todos os slides antes de postar. No 46 o número caía sobre o texto e a marca sumia dos slides internos (`Marca` dentro de `Slide` soma a posição duas vezes; o 47 tem o mesmo erro).

## Resultado do formato da paráfrase (22/12/2026, Business Suite, 18 h depois)

| Reel | Alcance | Views | Tempo médio | Curtidas | Salvos | Compart. | Seguidores |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 79 (Machado, paráfrase errada) | 580 | 819 | 7 s de 24 | 62 | 9 | 4 | 0 |
| 76 (Stifter, mesmo molde visual, sem paráfrase) | 58 | 69 | 5 s de 23 | 1 | 1 | 0 | 1 |
| 74 (rocambole) | 123 | 146 | 6 s de 37 | 5 | 2 | 0 | 0 |

- 76 e 79 têm o mesmo molde de imagem e saíram no mesmo dia; muda o gancho (e também o autor conhecido e o horário). Um vídeo só não prova, mas a direção é o gancho: seguir com 81, 82 e 83 no mesmo formato e comparar.
- Falha a resolver: 580 pessoas, nenhum comentário e nenhum seguidor novo.

### Leitura de 22/12, 15h50 (insights do Instagram)

| Reel | Horas no ar | Visualizadores | Visualizações | Tempo médio | Curtidas | Salvos | Comentários | Visitas ao perfil |
|---|---|---|---|---|---|---|---|---|
| 79 Machado (verme) | ~25 | 1.059 | 1.259 | 5 s | 84 | 11 | 1 | 0 |
| 81 Kafka (gelo) | ~6 | 188 | 235 | 4 s | 13 | 3 | 0 | 0 |

- 97% a 99% de não seguidores: o gancho abre a porta para gente nova. Mas nenhuma visita ao perfil em mais de 1.200 pessoas: falta motivo para ir ver quem fez.
- Business Suite: em 22/12 o Instagram do selo apareceu desconectado da Página (e o portfólio, restrito para anúncios). Até reconectar, postar e ler números pelo instagram.com, na conta editoraoescaravelho, e devolver o navegador para a vidrinestudio no fim.

### Leitura de 23/12, 9h

- Reel 81 (Kafka), 24 h: 893 visualizadores, 1.075 visualizações, 66 curtidas, 10 salvos, 6 envios, tempo médio 5 s, 0 visitas ao perfil. Reel 79 (Machado), 2 dias: 1.063 visualizadores, 84 curtidas, 3 comentários. O formato repetiu o alcance em dois vídeos seguidos.
- Reel 82 (Dostoiévski) postado em 23/12 às 9h pelo instagram.com: https://www.instagram.com/reel/DhSkD53KpYN/. Vídeo igual ao da fila; a legenda ganhou "Amanhã: o poeta que explicou o amor pela assadura. Segue o perfil para não perder." Teste: ver se a promessa na legenda gera visita ao perfil. Compromisso: o 83 (Camões) sai em 24/12.
- O Instagram do selo está ligado ao Facebook pessoal do Mestre, não à Página: por isso sumiu do Business Suite. Ao postar pelo instagram.com, conferir que "Compartilhar em Facebook" está desligado.

### Leitura de 23/12, 14h50

- Reel 82 (Dostoiévski): 6 visualizações, 4 visualizadores em ~6 h (o 81 tinha 188 visualizadores no mesmo tempo). Público, visível de outra conta e sem aviso na página. Não é retenção: não foi distribuído. Causa não confirmada. Diferenças em relação ao 79 e ao 81: gancho com "gente feia" e "inferno", "Segue o perfil" na legenda e, uns minutos depois de postar, a tentativa de religar a Página, recusada pela Meta. O rótulo de IA não explica sozinho: o 79 também tem.
- Já houve Reels com 12 e 20 visualizações antes: ver se o 82 destrava em 24 a 48 h antes de concluir. Não apagar nem repostar por enquanto.
- Reel 81 (Kafka), ~30 h: 951 visualizadores, 69 curtidas, 11 salvos, 7 envios.
- Reel 83 (Camões) em 24/12: legenda sem "Segue o perfil", para tirar essa variável.

### Leitura de 24/12, 9h

- Reel 82 (Dostoiévski), 24 h: 13 visualizações, 9 visualizadores, 0 curtidas. Não distribuído. Até entender, gancho sem ofensa a pessoas nem "inferno".
- Reel 81 (Kafka), 48 h: 955 visualizadores, 69 curtidas. Estabilizou.
- Reel 83 (Camões) postado às 9h: https://www.instagram.com/reel/DhVJdBzKMZS/. Legenda sem "Segue o perfil"; rótulo de IA ligado, como no 79.
- Comentário bom em perfil pequeno do nicho rende seguidor: arquivos.das.letras seguiu depois do comentário sobre o soneto de Camões (23/12). 54 seguidores.
- Encomendados ao produtor: 84 (Pessoa, "Galinha pequena não vale a pena"), 85 (Descartes, "Burro não existe"), 86 (Nietzsche, "Comida estragada deixa a pessoa mais forte").

### Leitura de 25/12, 10h30

- Reel 83 (Camões), 25 h: 104 visualizadores, 119 visualizações, 1 curtida, tempo médio 4 s. Foi distribuído (97% não seguidores), mas não segurou. A conta está entregando; o 82 continua em 14 visualizações.
- Reel 87 (especial de Natal, Machado) postado às 10h40: https://www.instagram.com/reel/DhX5JHRKYdZ/.
- Comentário nosso sobre Ivan Ilitch no ziggur.app (6/12) chegou a 24 curtidas: observação concreta sobre uma cena rende mais que elogio.
- Religar o Instagram à Página: segunda tentativa recusada em 25/12 ("temporarily restricted"). Não tentar de novo sem combinar com o Mestre.
- Post 88 (imagem do soneto) para 25/12 à noite.

### Leitura de 26/12, 9h

- Reel 87 (Natal, Machado), 22 h: 106 visualizadores, 132 visualizações, 4 curtidas, 1 comentário, 1 visita ao perfil e **1 seguidor atribuído ao Reel** (o primeiro da série). Tempo médio 4 s.
- Reel 83 (Camões), 48 h: parou em 119 visualizações.
- Quadro da série: 79 e 81 passaram de 890 visualizadores em 24 h; 83 e 87 pararam por volta de 105; o 82 nem foi distribuído.
- Reel 84 (Pessoa) postado às 9h: https://www.instagram.com/reel/DhaT7gIKrnM/. Post 88 (imagem do soneto) publicado meia hora depois, com a legenda adaptada para depois do Natal.
- 55 seguidores.
- **Hipótese a testar (26/12):** os dois Reels que passaram de 890 em 24 h têm "livro" na primeira frase ("Teve escritor que dedicou um livro a quem ia comer ele", "Livro bom é o que serve pra quebrar o gelo"); 82, 83 e 87, sem livro no gancho, ficaram abaixo de 110. Pode ser que o Instagram entenda mais cedo para quem mostrar. São só cinco vídeos: testar com 89 e 90 (gancho com "livro") contra 84 a 86 (sem).
- **Em toda legenda (26/12): "ilustrações geradas por IA"**, nunca só "geradas".
- Encomendados: 89 (Lobato, "homens e livros", 29/12) e 90 (Mark Twain, sobre clássicos, 30 ou 31/12, com pergunta de Ano Novo).

### Leitura de 27/12, 9h: a hipótese do "livro" contra o histórico

- Reel 84 (Pessoa), 24 h: 5 visualizações. Parecia bloqueio; o histórico mostra que não é novidade: de 29 Reels publicados entre 1 e 26/12 com número lido, uns 10 ficaram abaixo de 30 visualizações, espalhados pelo mês todo. O Instagram às vezes não distribui, com ou sem religação da Página.
- Rótulo de IA: dos 20 Reels conferidos (8 a 26/12), só o 81 (Kafka) e o 74 (rocambole) estão sem. Não explica: o 81 passou de mil sem rótulo e o 79 com. Desde 2/12 a regra do Instagram vale para imagem, vídeo e **voz** realistas de IA: manter o rótulo sempre ligado (a narração é de IA).
- Os três Reels acima de mil visualizações: "Se você gostou de O Homem Duplicado" (12/12, 1.198), "Teve escritor que dedicou um livro a quem ia comer ele" (21/12, 1.275), "Livro bom é o que serve pra quebrar o gelo" (22/12, 1.146). Os três falam com leitor na primeira frase. Contraexemplos: "Você chama de kafkiana…" (20) e "Dostoiévski ditou um romance inteiro em 26 dias" (13).
- Ganchos de assunto geral (amor, gente feia, calça, galinha): 14 a 132 e 5.
- Reel 85 (Descartes) postado às 9h20, grupo "sem livro" do teste.
- 54 seguidores.

## Teste do "livro" na primeira frase: medições

Pessoas alcançadas em 24 h. Sem "livro": Pessoa (26/12) 5 visualizações; Descartes (27/12) 277 pessoas, 334 visualizações, 13 interações, 1 seguidor. Nietzsche (28/12) postado, medir em 29/12. Com "livro": Lobato (29/12) e Twain (30/12).
29/12: Nietzsche (sem "livro") com 143 pessoas, 165 visualizações em ~23 h, 4 interações. Lobato (com "livro") postado em 29/12, medir em 30/12.
30/12: Lobato (com "livro") com 101 pessoas, 139 visualizações em ~25 h, 2 curtidas, média de 5 s assistidos. Twain (com "livro", em vetor) postado às 9h52, medir em 31/12. Placar parcial em 24 h: Descartes 277 pessoas, Nietzsche 143, Lobato 101, Pessoa 5. Com um dos dois "com livro" abaixo de 500, a regra de "adotar" já não se cumpre; se o Twain também ficar perto de 100, "livro" no gancho sai do plano, e se passar de 500, mais dois de cada em janeiro.
31/12, fim do teste: Twain (com "livro", em vetor) com 396 pessoas, 453 visualizações em 23 h, 16 interações (13 curtidas, 2 salvamentos, 1 envio), média de 8 s, 0 visitas ao perfil. **Resultado:** com "livro", 101 e 396 pessoas; sem "livro", 5, 143 e 277. Nenhum dos dois passou de 500, então a regra "livro no gancho" **não** vira padrão. O que separa Lobato de Twain é a imagem: gravura com cortes contra vetor em movimento contínuo, e a média assistida subiu de 5 para 8 s. Um vídeo só não prova; os Reels 94, 95 e 96 repetem o visual do Twain para testar. Régua: mediana dos três acima de 300 pessoas em 24 h, vetor vira o padrão da série "frase".
31/12: carrossel 45 (nomes russos) postado às 9h: https://www.instagram.com/p/DhnLNuxIJgM/. Dia de post estático, sem Reels. 55 seguidores.
