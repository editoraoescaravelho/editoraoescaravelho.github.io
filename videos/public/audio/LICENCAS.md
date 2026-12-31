# Licenças do áudio

## Gerado no ElevenLabs (conta do selo)

| Arquivo | Origem | Licença | Uso |
| --- | --- | --- | --- |
| `voz/<ponte>.mp3` | ElevenLabs TTS (`eleven_v4`), voz "Jacob L. - Clear eLearning & Explainers" (`09A6pRiVqoyvb0aGCjup`, biblioteca de vozes do ElevenLabs), gerada por `scripts/gerar_voz.py`, sem processamento. | Idem (termos do plano). | narração |

## CC0 (acervo do V-deos)

Os arquivos abaixo são **CC0 1.0** (domínio público, uso comercial livre, sem crédito obrigatório):
https://creativecommons.org/publicdomain/zero/1.0/

Vieram do acervo do repositório **Joermes/V-deos** (`assets/`), em 29/11/2026, onde a licença e a origem
de cada arquivo estão documentadas (`assets/audio/2026-11-12/catalogo.csv`, `assets/musica/CREDITOS.txt`
e os `License.txt` dos pacotes Kenney). Só entrou aqui o que tem licença clara **e** combina com o tom do selo.
Ficaram de fora: as trilhas chiptune e cyberpunk (não combinam) e o `whip.wav` (CC BY 4.0, pede crédito).

| Pasta / arquivo | Origem | Autor | Licença | Uso sugerido |
| --- | --- | --- | --- | --- |
| `sfx/papel/book*.ogg`, `cloth*.ogg` | Kenney, pacote **RPG Audio** (www.kenney.nl) — `sfx/KENNEY_RPG_LICENSE.txt` | Kenney | CC0 | livro abrindo e fechando, página virando, livro pousando, tecido |
| `sfx/madeira/creak*.ogg`, `door*.ogg`, `metalLatch.ogg` | Kenney, **RPG Audio** | Kenney | CC0 | rangido de assoalho e de porta, trinco (interiores de época) |
| `sfx/passos/footstep_{wood,snow,concrete}_*.ogg` | Kenney, **Impact Sounds** — `sfx/KENNEY_IMPACT_LICENSE.txt` | Kenney | CC0 | passos no assoalho, na neve (Bergkristall), na pedra (Petersburgo) |
| `sfx/sino/impactBell_heavy_*.ogg` | Kenney, **Impact Sounds** | Kenney | CC0 | badalada grave para revelação ou fecho (usar baixo) |
| `sfx/sopro/whoosh-01/03/05/08.wav` | cortes de "Wierd Whooshes" — https://opengameart.org/content/wierd-whooshes | bosslevelaudio | CC0 | sopro discreto nas transições com máscara |
| `sfx/sopro/whoosh2.wav` | "Air Whoosh" — https://opengameart.org/content/air-whoosh | pyranostudios | CC0 | sopro de ar longo (5 s), para a fenda de luz |
| `musica/exploration-theme.ogg` | "Exploration Theme" — https://opengameart.org/content/exploration-theme | megaconde | CC0 | trilha ambiente de 2:14. **A avaliar pelo Mestre**: ainda não foi ouvida aqui; usar só se o clima servir |
| `musica/goldberg-aria.mp3`, `musica/goldberg-var25.mp3` | "The Open Goldberg Variations" (J. S. Bach, BWV 988), Ária e Variação 25, primeiros 70 s — https://archive.org/details/The_Open_Goldberg_Variations-11823 | Kimiko Ishizaka (piano) | CC0 | trilha dos filmes em 3D: a Ária para os Começos do Livro, a Variação 25 (lenta, sombria) para O Duplo |
| `musica/chopin-*.mp3` (dezessete faixas: Largo da sonata para violoncelo e piano op. 65 (`chopin-sonata-violoncelo-largo.mp3`); noturnos op. 48 nº 1 e nº 2, noturno op. 62 nº 2 e prelúdio op. 28 nº 13; prelúdio op. 28 nº 6 e mazurca op. 17 nº 3; noturnos op. 9 nº 2, op. 15 nº 1, op. 27 nº 1, op. 32 nº 1, op. 55 nº 1, op. 72 nº 1, B. 49 e B. 108; prelúdio op. 28 nº 15; mazurca op. 17 nº 4), primeiros 75 s de cada | "Musopen - The Complete Chopin Collection" — https://archive.org/details/musopen-chopin | Musopen (vários pianistas) | CC0 | uma trilha diferente por Reels (a atribuição de cada vídeo está em `src/reels.json › trilha` e nos arquivos de `src/filmes/`) |
| `musica/chopin-preludio-op28-24.mp3`, `chopin-noturno-op9-1.mp3`, `chopin-fantasia-op49.mp3`, `chopin-mazurca-op50-3.mp3`, `chopin-noturno-op32-2.mp3` (lote de 08/12/2026: primeiros 150 s, loudnorm I=-20, fade de 4 s) | "Musopen - The Complete Chopin Collection" — https://archive.org/details/musopen-chopin | Musopen (vários pianistas) | CC0 | prelúdio op. 28 nº 24: documentário do Peregrino (doc-estepe); os demais, reservados aos próximos documentários |
| `sfx/sint/estouro.wav`, `estalo.wav`, `assobio.wav` | sintetizados por nós com ffmpeg (ruído filtrado com eco, estalo de chicote, assobio de foguete) | O Escaravelho | próprio, sem restrição | fogos de artifício e chicote do doc-estepe |
| `musica/tchaikovsky-patetica-1-abertura.mp3`, `musica/tchaikovsky-patetica-1-tema.mp3` | P. I. Tchaikóvski, Sinfonia nº 6 "Patética", op. 74, 1º movimento: introdução e começo do Allegro (0:00–0:56) e segundo tema (4:23–5:13), niveladas e com fade. "Musopen Kickstarter Music (DVD Compilation)" — https://archive.org/details/musopen-dvd | Musopen (Orquestra Sinfônica Nacional Tcheca, gravação de 2012) | Domínio público (Public Domain Mark no item; o projeto Kickstarter do Musopen liberou as gravações em CC0: https://archive.org/details/MusopenKickstarterRecordings) | trilha do documentário piloto `doc-pelotao` (22/12/1849) |
| `musica/schubert-d664-andante.mp3` | F. Schubert, Sonata para piano em lá maior, D. 664, II. Andante (primeiros 2:05, nivelada e com fade). "Musopen Kickstarter Music (DVD Compilation)" — https://archive.org/details/musopen-dvd | Musopen | Domínio público (mesma origem da Patética acima) | trilha do documentário 2 (Dickens e o Natal) |
| `musica/dvorak-americano-lento.mp3` | A. Dvořák, Quarteto de cordas nº 12 em fá maior, op. 96 ("Americano"), II. Lento (primeiros 2:10, nivelado e com fade). "Musopen Kickstarter Music (DVD Compilation)" — https://archive.org/details/musopen-dvd | Musopen | Domínio público (mesma origem da Patética acima) | trilha do documentário 3 (Čapek e a palavra "robô") |
| `musica/borodin-estepes.mp3` | A. Borodin, "Nas Estepes da Ásia Central" (0:03–2:13, nivelada e com fade). "Musopen Kickstarter Music (DVD Compilation)" — https://archive.org/details/musopen-dvd | Musopen | Domínio público (mesma origem da Patética acima) | trilha do documentário 4 (como nasceu O Peregrino Encantado) |
| `musica/brahms-sinfonia3-poco-allegretto.mp3` | J. Brahms, Sinfonia nº 3 em fá maior, op. 90, III. Poco allegretto (primeiros 2:50, nivelada e com fade). "Musopen Kickstarter Music (DVD Compilation)" — https://archive.org/details/musopen-dvd | Musopen | Domínio público (mesma origem da Patética acima) | trilha do documentário 5 (como nasceu Cristal de Rocha) |
| `musica/beethoven-quarteto6-malinconia.mp3` | L. van Beethoven, Quarteto de cordas nº 6, op. 18 nº 6, IV. "La Malinconia" (Adagio), primeiros 2:40, nivelado e com fade. "Musopen Kickstarter Music (DVD Compilation)" — https://archive.org/details/musopen-dvd | Musopen | Domínio público (mesma origem da Patética acima) | trilha do documentário "O novo Gógol" (O Duplo, 1845–1846) |
| `musica/smetana-vltava.mp3` | B. Smetana, "Vltava" (Má vlast), primeiros 2:30, nivelado e com fade. "Musopen Kickstarter Music (DVD Compilation)" — https://archive.org/details/musopen-dvd | Musopen | Domínio público (mesma origem da Patética acima) | trilha do documentário do Krakatit (o nome do vulcão) |
| `musica/joplin-maple-leaf-rag.mp3` | Scott Joplin, "Maple Leaf Rag" (1899), inteira, MP3 a partir do FLAC. https://archive.org/details/MapleLeafRag | Zachary Brewster-Geisz (2006, biblioteca de sons Garritan; partitura do projeto Mutopia) | Domínio público: o intérprete liberou a gravação ("release the recordings into the public domain") | trilha do Reels 90 em vetor (a última parte, com o acorde final) |
| `musica/joplin-sun-flower-slow-drag.mp3` | Scott Joplin e Scott Hayden, "Sun Flower Slow Drag" (1901), inteira. https://archive.org/details/SunFlowerSlowDrag | United States Marine Band | Domínio público (gravação de órgão do governo dos EUA; pedem crédito quando possível) | trilha do Reels 94 em vetor (a última parte, com o acorde final) |
| `musica/jessel-soldadinhos-de-madeira.mp3` | Leon Jessel (1871–1942), "Parada dos soldadinhos de madeira" ("Die Parade der Zinnsoldaten", 1897), inteira. https://archive.org/details/ParadeOfTheWoodenSoldiers_513 | United States Marine Band | Domínio público (gravação de órgão do governo dos EUA; pedem crédito quando possível) | trilha do Reels 95 em vetor (3:11 a 3:29: o acorde cai no "quebrou?") |

## CC0 (Freesound, efeitos do documentário piloto) — `sfx/doc/`

Baixados em 30/11/2026 das prévias em alta do Freesound (https://freesound.org), todos **CC0 1.0**; cortados e nivelados com ffmpeg.

| Arquivo | Som de origem | Autor | Uso |
| --- | --- | --- | --- |
| `sfx/doc/tambor.ogg` | "Military Snaredrum" — https://freesound.org/people/aUREa/sounds/475246/ | aUREa | os tambores tocam a retirada |
| `sfx/doc/vento.ogg` | "Howling winter storm ambient sounds" — https://freesound.org/people/DBlover/sounds/505999/ | DBlover | vento da praça |
| `sfx/doc/vento-cela.ogg` | "Winter wind whistling through window" — https://freesound.org/people/audible-edge/sounds/69512/ | audible-edge | vento na cela |
| `sfx/doc/gelo-estala-1.ogg`, `gelo-estala-2.ogg`, `gelo-estala-3.ogg` | "Slow Cracking Ice" — https://freesound.org/people/PhilllChabbb/sounds/268862/ (três estalos: 9,9 s, 19,1 s e 24,4 s da prévia) | PhilllChabbb | o gelo estala três vezes (documentário 5) |
| `sfx/doc/carruagem.ogg` | "Horse and Carriage" — https://freesound.org/people/chuckeazay22/sounds/653091/ | chuckeazay22 | carruagens até a praça |
| `sfx/doc/cao-da-arma.ogg`, `cao-da-arma-2.ogg` | "old flintlock primer gun clicking" — https://freesound.org/people/N3pomuk/sounds/656397/ | N3pomuk | os soldados apontam |
| `sfx/doc/coracao.ogg` | "SLOW HEARTBEAT" — https://freesound.org/people/daandraait/sounds/249716/ | daandraait | batida de coração |
| `sfx/doc/pena.ogg` | "Quill pen writing on hard paper various speed" — https://freesound.org/people/marcoman89/sounds/194905/ | marcoman89 | a carta |
| `sfx/doc/relogio.ogg` | "Antique Pocket Watch Ticking and Winding" — https://freesound.org/people/apintofmild/sounds/847217/ | apintofmild | o relógio de "um minuto de vida" |
| `sfx/doc/corrente.ogg` | "chaindrop 1" — https://freesound.org/people/Logicogonist/sounds/799421/ | Logicogonist | correntes, Sibéria |
| `sfx/doc/porta-cela.ogg` | "Cell door.aiff" — https://freesound.org/people/kd_jack/sounds/214234/ | kd_jack | porta da cela |
| `sfx/doc/carimbo.ogg` | "Stamp" — https://freesound.org/people/kermite607/sounds/362622/ | kermite607 | carimbo da sentença |
| `sfx/doc/espada.ogg` | "Cracking, snapping, and clanging (metal can)" — https://freesound.org/people/Ashley12275/sounds/518731/ | Ashley12275 | espada quebrada |

Ao adicionar áudio novo: só com licença clara (CC0 de preferência; CC BY só anotando o crédito exigido),
uma linha nesta tabela com origem, autor e licença, e o arquivo de licença do pacote junto quando houver.

## Gerado no Gemini (conta do Mestre) — `musica/gemini/`

| Arquivo | Origem | Licença | Uso |
| --- | --- | --- | --- |
| `musica/gemini/gemini-01..27-*.mp3` | Gemini (Google), ferramenta "Criar música" (modelo Lyria), modo Instrumental, gerado pela conta Google do Mestre entre 15 e 30/12/2026, a pedido dele. Lista e descrição de cada faixa em `musica/gemini/CATALOGO.md`. As faixas carregam a marca d'água inaudível SynthID do Google. | Conteúdo gerado pelo usuário sob os Termos de IA generativa do Google; uso nos vídeos do selo autorizado pelo Mestre. | trilha de fundo dos Reels e documentários |

## Efeitos gravados do anúncio de Krakatit — `sfx/anuncio/` (27/12/2026)

Mesmo banco da Vidrine: https://github.com/Robj1925/free-sfx-library (pasta `lavender-cc0-sounds`), licença CC0 1.0 conferida no `LICENSE-NOTES.md` do repositório.

| Arquivo | Pacote de origem | Uso |
| --- | --- | --- |
| `cannon_02.ogg`, `bang_03.ogg`, `bang_06.ogg` | 25 CC0 bang / firework SFX | corpo da explosão |
| `sfx100v2_thunder_01.ogg` | 100 CC0 SFX #2 | cauda grave da explosão (o pico fica em 1,0 s do arquivo) |
| `bfh1_glass_breaking_04/06.ogg`, `bfh1_glass_falling_02/04.ogg` | 75 CC0 breaking / falling / hit SFX (rubberduck) | vidro do relógio e cacos |
| `bfh1_rock_breaking_02.ogg`, `bfh1_rock_falling_03.ogg` | idem | Praga rachando |
| `ceramica-1.ogg`, `ceramica-3.ogg` | BB Retail Therapy Sample Pack | pote pousando |
| `tique-corpo.ogg` | Freesound 384187, malle99 (CC0), via `barty-motion-graphics` do mesmo banco | corpo do tique do relógio, somado ao `doc/relogio.ogg` |

## Efeitos gravados da série "Culpado ou inocente?" — `sfx/juri/` (29/12/2026)

Mesmo banco (https://github.com/Robj1925/free-sfx-library), CC0 1.0 conferida no `LICENSE-NOTES.md`.

| Arquivo | Pacote de origem | Uso |
| --- | --- | --- |
| `wood_hammer_01/02.ogg`, `wood_hit_02/03.ogg` | 100 CC0 wood / metal SFX | martelo do juiz (duas camadas, mais grave) |
| `sfx100v2_loop_water_01.ogg` | 100 CC0 SFX #2 | mar |
| `dishes_01/03.ogg`, `paper_01/03.ogg` | 100 CC0 SFX | talher à mesa, cartas |

## Efeitos dos áudios para ouvir — `sfx/ouvir/` (29/12/2026)

Mesmo banco (https://github.com/Robj1925/free-sfx-library), CC0 1.0 conferida no `LICENSE-NOTES.md`: `scratch_004/005.wav`, `drop_002.wav`, `switch_006.wav` (Kenney, Interface Sounds) e `wood_cracking_02/04.ogg` (100 CC0 wood / metal SFX).

## Som de sala para diálogo (`sfx/ouvir/`, 29/12/2026)

Mesmo banco (https://github.com/Robj1925/free-sfx-library), CC0 1.0 conferida no `LICENSE-NOTES.md` e no `LICENSES.md` da pasta: `sala-426767.ogg` (cMilan, https://freesound.org/people/cMilan/sounds/426767/) e `sala-329533.ogg` (leonelmail, https://freesound.org/people/leonelmail/sounds/329533/), silêncio gravado em apartamento; `door_open_01.ogg` (100 CC0 wood / metal SFX) e `sfx100v2_footstep_wood_01` a `04.ogg` (100 CC0 SFX #2).

## A visita, "Identidade protegida" (30/12/2026)

| Arquivo | Origem | Licença | Uso |
| --- | --- | --- | --- |
| `sfx/fogo/lareira.ogg` | "fireplace sound loop", https://opengameart.org/content/fireplace-sound-loop (licença conferida na página) | CC0 | o fogo do velho |
| `musica/gemini/gemini-27-viola-harmonio-visita.mp3` | Gemini, conta do Mestre (`musica/gemini/CATALOGO.md`, nº 27) | uso do Mestre | trecho de 29,8 a 44,3 s, entrando em 45,0 s |
| `musica/gemini/gemini-04-violoncelo-drone-reflexao.mp3` | Gemini, conta do Mestre (`musica/gemini/CATALOGO.md`, nº 04) | uso do Mestre | O almoço (episódio 2): do começo da faixa, entrando em 20,6 s |
| `depoimento/a-visita.wav` | mistura final de `scripts/depoimento/mixar.py` | O Escaravelho | som do vídeo (também usa `sfx/papel/cloth1.ogg`, `sfx/ouvir/wood_cracking_*.ogg` e `sfx/madeira/creak2.ogg`, já anotados acima) |
