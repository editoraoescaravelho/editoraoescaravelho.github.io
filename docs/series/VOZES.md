# Vozes para as séries com personagens (29/12/2026)

Todas em português do Brasil, adultas, de conversa. Pela descrição, as vozes em português que já estão na conta são jovens, de narração ou de personagem (não testei cada uma), então o elenco vem da **biblioteca do ElevenLabs**. Elas funcionam direto pela API com o `voice_id` (testado), sem adicionar à conta: a conta já passou do limite de vagas (12 vozes para 10).

Como escolhi: 392 vozes brasileiras listadas na biblioteca (a primeira página de cada faixa de idade) → 62 prévias comparadas → 27 testadas com uma fala do próprio papel no `eleven_v4`. As notas são de um modelo que ouve áudio, e servem só para peneirar. **Quem decide é o ouvido do Mestre.**

## Elenco escalado

| Papel | Voz | `voice_id` | Por quê |
|---|---|---|---|
| Narrador | Jacob L. | `09A6pRiVqoyvb0aGCjup` | voz do perfil (já é da conta) |
| Mulher, uns 30 (vizinha) | Dani | `PznTnBc8X6pvixs9UkQm` | carioca, combina com o conto do Machado; conta fofoca sem teatro |
| Mulher, uns 50 (mãe) | Sirlene Correa | `eabgQyq9no9rW5ZiGiaZ` | aflição contida, soa mãe e não atriz |
| Homem, uns 50 (réu) | Betinho, **provisório** | `YTrpcDXt3fIRTDzyUzZM` | passa no `medir_voz.py` e tem idade de pai de homem feito; ainda soa mais locutor que o Fernando (ver "Réu novo") |
| ~~Réu~~ | ~~Fernando~~ **reprovado pelo Mestre em 29/12: som de sala e de microfone de celular, já no áudio cru** | `SBBEOFzI10tOZSCO0CO1` | a interpretação agradou; guardada em `depo-almoco-fernando` |
| Homem, 40 e poucos (chefe) | Marcelo Santoro | `EmxmCxRTs2fDFCZkLsFb` | paulistano, cansado e seco sem virar vilão |

## Reservas, na ordem

| Papel | Voz | `voice_id` |
|---|---|---|
| Mulher, uns 30 | Jenifer (interior de SP) | `GOkMqfyKMLVUcYfO2WbB` |
| | Raquel, "Expressive and Energetic" | `GDzHdQOi6jjf8zaXhCYD` |
| | Ara (carioca, voz mais aguda) | `F29zjlh5Wug425uW3MAD` |
| Mulher, uns 50 | Raquel (55 anos, interior de SP) | `CS2gH5fPqUCmkVNpHsy4` |
| | Andréa (professora, 50 anos) | `f9bIZ86icwYeMIwU7aND` |
| | Dilma | `4O3FEdGsg3x6O7lCN0Z3` |
| Homem, uns 50 | Cleber Santos (passa, mas soa ter uns 35) | `aNO16hzVi4q4QlUswT5o` |
| | Apereira (**reprova na prévia** no `medir_voz.py`) | `m5KCp37G1V1DP2s490QZ` |
| | Manoel Lopes (gravei as duas tomadas com ele antes; soava arrependido, e o réu não se arrepende) | `zoe2cQFqDDW4DteHDEWI` |
| | Rone (51 anos) (**reprova na prévia** no `medir_voz.py`) | `kTHtUhzWgPoZQizp92iH` |
| Homem, 40 e poucos | Danilo | `hdlvyCxTcLCYJtOS7Kyd` |
| | Matheus | `knQuGEfm0z25BQugFFkN` |

Descartadas no teste: Juliana (`pukgAFCQgKcEgE6j1SrH`, jovem demais para a mãe) e Jairo Moraes (`362PVGN0qz9gh4Hb4qdA`, soa lido).

## Português do Brasil que já está na conta (nenhuma escalada)

| Voz | `voice_id` | Observação |
|---|---|---|
| Caio | `ku6toofAOpUp6YSah7WM` | jovem, narrador grave |
| Bruna da Costa | `AKXBn24T1f9tvTDnWzWT` | jovem |
| Dany Varejo | `dXQsuVXyCGkF7meZLeFk` | jovem, varejo |
| Vitoria | `vjVNnbXz7eaZxrKoH3V8` | jovem, narração |
| Jonas | `wTABSOIKENuRDeLiHYDF` | jovem, animado |
| Senhorinha | `Ipai5RZHOMZAvt58zwNJ` | gerada por descrição: senhora idosa conversadeira |
| Energia, B | `IzI8IuemznEc4lB54OkJ`, `DW86HuAoSbKx04Pt7CJz` | geradas por descrição, homens jovens |

## Como gravar

Falas, voz e as duas entregas de cada personagem ficam em `videos/src/ouvir.json`. De dentro de `videos/`:

```bash
python3 scripts/gerar_voz.py ouvir-ligacao-mae --tomada 1
```

```bash
python3 scripts/cortes_voz.py ouvir-ligacao-mae-t1
```

O segundo mede o silêncio de verdade no MP3 e grava em cada batida o `corte` (onde passar a tesoura para montar o diálogo). O arquivo sem `-tN` é a cópia da tomada que eu escolheria (campo `escolhida`). No máximo 3 gravações ao mesmo tempo: é o limite da conta.

**Voz de personagem se grava em blocos de uns 15 segundos (29/12/2026).** Em texto longo a voz começa no tom certo e escorrega para narração de audiolivro. Cada bloco é um item próprio no `ouvir.json`, com a mesma voz, os mesmos ajustes e a mesma tag na primeira batida. Depois, comparar cada bloco com o trecho aprovado (timidez, locutor, velocidade, volume, agudo), regravar só o que destoar e igualar o volume na montagem.

## Assinatura do Jacob com sotaque de Portugal (29/12/2026)

O Mestre ouviu Portugal em `cena-reu-assina`. Medindo o "s" de fim de sílaba (centro de frequência: quanto mais baixo, mais chiado), "Assis" saiu em 5,5 kHz; as narrações aprovadas (Twain e Krakatit) ficam em geral entre 5,6 e 7,4 kHz e vozes portuguesas da biblioteca, quase todas entre 4,1 e 5,8 kHz. Acontece em texto curto gravado sozinho.

**Como gravar assinatura:** várias na mesma tomada, com uma frase longa já aprovada antes (batida `ancora`, cortada na montagem) e a tag `Brazilian Portuguese accent, casual`. Modelo de item: `depo-assinas` em `videos/src/ouvir.json`. O modelo que ouve áudio não serve de juiz para isso: deu "100% brasileiro" à assinatura reprovada.

**Criatura do Frankenstein (`depo-visita`):** Eduardo J., `S6JRAR6bdDn0imFzAhjA`. O do Danilo ficou em `depo-visita-danilo`.

## Réu novo (29/12/2026)

Peneira com `videos/scripts/medir_voz.py`: das 113 vozes brasileiras masculinas de meia-idade ou mais velhas da biblioteca, 31 passam na prévia. Uma prévia boa não garante a gravação: no `eleven_v4`, 4 das 6 testadas reprovaram. Limites: pausa abaixo de -50, resto abaixo de -25,5, agudo acima de -36 dB. As notas de conversa e locutor são de um modelo que ouve áudio, só para comparar.

| Arquivo | Voz | pausa | resto | agudo | Resultado | Conversa / locutor |
|---|---|---|---|---|---|---|
| `reu-teste-a` | Cleber Santos | -82,8 | -29,6 | -32,1 | passa | 44 a 65 / 35 a 50, soa ter uns 35 anos |
| `reu-teste-b` | Betinho | -56,6 | -29,4 | -32,0 | passa | 48 a 61 / 59 a 72, soa ter 42 a 49 |
| c (não subiu) | Raphael `bJpMAKgIWTtws8a82azc` | -82,9 | -31,8 | -36,3 | reprova no agudo | 46 / 41 |
| d (não subiu) | Mateus Teca `qm9H25YoTm3nWwkTl2Tk` | -45,9 | -24,7 | -33,2 | reprova na pausa e no resto | 73 / 34 |
| e (não subiu) | André Assis `F2CrQM2UonBN6qFJbaKN` | -43,5 | -25,2 | -26,5 | reprova na pausa e no resto | 62 / 43 |
| f (não subiu) | Felipe `O1fV5oaTW3cWjIyK8Kxa` | -84,7 | -34,1 | -36,6 | reprova no agudo | 58 / 60 |
| `depo-almoco` | Betinho, roteiro inteiro | -70,4 | -29,9 | -31,1 | passa | 48 / 71 |
| `depo-almoco-fernando` | Fernando | -36,7 | -22,9 | -39,4 | reprova nas três | 78 a 86 / 22 |
| sts (não subiu) | Fernando convertido para Betinho (`eleven_multilingual_sts_v2`, `remove_background_noise`) | -39,4 | -26,1 | -30,2 | reprova na pausa | 75 / 47 |

**Danilo reprovado pelo Mestre em 29/12/2026, 16h07** ("muito baixa qualidade, parece que gravei eu mesmo"): pausa -55, agudo -35. O limite do `medir_voz.py` foi apertado para reprovar vozes assim. Trocar voz de personagem agora é em dois passos: trecho curto com 4 vozes limpas para o Mestre escolher de ouvido, e só depois o roteiro inteiro.

## Voz nova para o depo-visita (29/12/2026)

O Mestre reprovou o som do Danilo. Teste com as batidas `porta` e `cego` no `eleven_v4`, já no limite apertado do `medir_voz.py` (pausa abaixo de -65, resto abaixo de -25,5, agudo acima de -32 dB). Peneira: 575 prévias brasileiras masculinas, jovens e de meia-idade; 50 passam com folga (pausa abaixo de -70, agudo acima de -28). **Quem escolhe é o ouvido do Mestre**; o roteiro inteiro ainda não foi gravado. Conversa e teatral são notas de um modelo que ouve áudio, só para comparar (média das rodadas; as notas variam bastante de uma para outra).

| Arquivo | Voz | `voice_id` | pausa | resto | agudo | Resultado | Conversa / teatral |
|---|---|---|---|---|---|---|---|
| `visita-voz-b` | Matheus, "Energetic and Dynamic" (high_quality) | `NQmLEqxcRTkWYIYZSYod` | -75,3 | -29,8 | -21,7 | passa | 60 / 47 |
| `visita-voz-c` | Moisés (professional) | `a0X8AvR2a0T9rs4VOpK7` | -66,2 | -27,3 | -27,6 | passa | 31 / 76 |
| `visita-voz-f` | Wanderson (professional) | `mjTlh9WZkFQGbv3JBVSP` | -75,7 | -25,8 | -19,2 | passa, resto no limite | 41 / 60 |
| `visita-voz-g` | Eduardo J., gaúcho (professional) | `S6JRAR6bdDn0imFzAhjA` | -68,9 | -26,8 | -31,4 | passa, agudo no limite | 41 / 65 |
| a (não subiu) | Marcelo Santoro | `EmxmCxRTs2fDFCZkLsFb` | -55,4 | -28,5 | -23,2 | reprova só na pausa | 28 / 76 |
| d (não subiu) | Jorge | `gotf0JomgaBfixtlCkBo` | -44,2 | -22,6 | -18,9 | reprova na pausa e no resto | 61 / 41 |
| e (não subiu) | Diego Matheus | `bWX9XybhBannkUyIQ9Lh` | -62,0 | -28,4 | -15,6 | reprova só na pausa | 31 / 75 |

**Criatura do Frankenstein: Eduardo J. (`visita-voz-g`), escolhido pelo Mestre em 29/12/2026, 16h21.** Reserva aprovada: Matheus (`visita-voz-b`). Reprovados por ele: Moisés (baixa qualidade) e Wanderson (eco).

**Roteiro inteiro com o Eduardo J. (29/12/2026): reprova no agudo nas duas tentativas.** Está no main a segunda.

| Tomada | pausa | resto | agudo | grave | Resultado |
|---|---|---|---|---|---|
| trecho aprovado (`visita-voz-g`) | -68,9 | -26,8 | -31,4 | 7,8 | passa |
| 1ª (não subiu) | -61,0 | -30,4 | -37,4 | 6,7 | reprova na pausa e no agudo |
| **2ª (`depo-visita`)** | -83,9 | -30,0 | -36,2 | 8,1 | reprova só no agudo |
| `depo-visita-danilo` | -55,0 | -28,9 | -35,2 | 7,8 | reprova na pausa e no agudo |

Na 1ª, a voz começou igual ao trecho aprovado e foi virando narração, com o agudo caindo até -42 na batida `passos`. Na 2ª, a mesma tag tímida se repete em `entrar`, `amigos`, `passos` e `nome`: a queda diminuiu, mas o agudo ainda chega a -39 em `amigos`. Com o `voz_natural.py` na força média, o agudo da 2ª fica em -33,7 e o do trecho aprovado em -32,4.

**depo-visita em blocos curtos (29/12/2026).** O bloco 1 é o `visita-voz-g`, aprovado pelo Mestre. Velocidade em sílabas por segundo, com as pausas; tímido e locutor são notas de um modelo que ouve áudio, só para comparar (médias, variam de uma rodada para outra).

| Bloco | pausa | resto | agudo | grave | Volume | Velocidade | Tímido / locutor |
|---|---|---|---|---|---|---|---|
| `visita-voz-g` (porta, cego) | -68,9 | -26,8 | -31,4 | 7,8 | -20,0 LUFS | 6,1 | 60 / 13 |
| `visita-bloco-2` (entrar), 2ª tomada | -73,7 | -29,0 | -32,7 | 8,9 | -21,8 LUFS | 5,2 | 72 / 13 |
| `visita-bloco-3` (amigos) | -78,9 | -28,5 | -34,8 | 6,1 | -20,4 LUFS | 6,1 | 75 / 13 |
| `visita-bloco-4` (passos, quem, nome), 1ª tomada | -83,0 | -27,0 | -35,3 | 8,6 | -19,0 LUFS | 5,2 | 53 / 32 |

Os três blocos novos reprovam só no agudo. O 4 é o que mais destoa: soa teatral, e a regravação saiu mais locutor (45) e reprovou também na pausa (-61,0), então ficou a primeira.

## Assinaturas em tom grave: `depo-assinas-2` (30/12/2026)

Cada assinatura vem logo depois do seu próprio trecho grave do Krakatit (batidas `ancora` e `ancora2`, cortadas na montagem). Com uma âncora só no começo, a primeira assinatura desceu para 124 Hz e a segunda voltou a 154. Ficou a 2ª tomada; a 3ª não foi gasta.

| | `depo-assinas` | 1ª tomada | **2ª tomada, `depo-assinas-2`** |
|---|---|---|---|
| tom das assinaturas (almoço / visita) | 154 / 159 Hz | 124 / 154 Hz | **118 / 119 Hz** |
| fecho de 1899 / Assis | -8,9 / -12,3 | -1,1 / -9,3 | **-7,7 / -8,3** |
| fecho de 1818 / Shelley | -6,3 / -13,1 | -0,6 / -6,9 | **-5,8 / -1,7** |
| "s" de Assis | 6,4 kHz | 6,0 kHz | **6,3 kHz** (a reprovada tinha 5,5) |

Fecho em semitons, medido com o Praat nos últimos 0,35 s com tom, contra a mediana da frase; no anúncio do Krakatit, aprovado, quase todos ficam entre -3 e -9. Conferido no espectrograma: as quatro frases terminam descendo.

**Cuidado com o `medir_tom.py` nestes finais.** Ele compara a última palavra inteira, e "1899" é uma palavra só no texto, mas quase a frase toda na fala; em "Assis" e "Shelley" o final é tão grave que ele perde o tom. Por isso dá +0,5, -0,9, +1,0 e +0,4 em `depo-assinas-2`, e dava "no ar" em `depo-assinas`, que também descia. O tom médio dele confere.

## Matheus no Bentinho: `almoco-matheus-1` (30/12/2026)

Passa no `medir_voz.py` (pausa -80,6, resto -32,4, agudo -26,8, grave 0,2) e nenhuma frase passa de -9 no `medir_tom.py`, mas **soa novo demais para ter filho adulto**: idade estimada de 27 anos (Betinho 47 e Fernando 48 no mesmo trecho) e mais locutor (62, contra 52 e 20). Não gravei a segunda tomada. Notas de um modelo que ouve áudio, só para comparar.

Queda grande no fim da frase, sozinha, não separa locutor de conversa: o Fernando, que é quem mais soa conversa, chega a -17,6 no `medir_tom.py`, mais que o Betinho (-13,1).

## Assinatura mais conversada de A visita: `depo-assinas-3a` e `-3b` (30/12/2026)

Pedido depois do teste do Mestre (narrador em 7,5, alvo 4). Gravadas com a âncora do Krakatit antes e a tag `conversational`; as três passam no `medir_voz.py`. Escala de um modelo que ouve áudio (0 conversa, 10 comercial), só para comparar entre elas:

| Tomada | Texto | Tom médio (Hz) | Escala | Natural |
|---|---|---|---|---|
| `depo-assinas-2` (aprovada) | o do roteiro | 119 | 6,8 | 61 |
| `depo-assinas-3a` | o mesmo | 118 | 6,0 | 73 |
| `depo-assinas-3b` | "tá no Frankenstein, da Mary Shelley" | 117 | **5,0** | 77 |

Montagens no contexto (fim da fala da criatura, porta, assinatura): `visita-assina-atual`, `-a` e `-b`. Quem escolhe é o Mestre.

## Bentinho: Betinho em bloco curto e vozes novas (30/12/2026)

O bloco curto não resolveu o Betinho: continuou soando locutor e reprovou na pausa. Nova peneira das 592 prévias já medidas (sem os jovens e sem as vozes já testadas: 32 passam), e três gravadas com `come` e `olhos`:

| Arquivo | Voz | `voice_id` | pausa | resto | agudo | grave | Resultado | Conversa / locutor | Idade que soa |
|---|---|---|---|---|---|---|---|---|---|
| `almoco-betinho-1` | Betinho, bloco de 26 s | `YTrpcDXt3fIRTDzyUzZM` | -58,9 | -27,0 | -30,0 | 6,5 | reprova na pausa | 61 / 71 | 48 |
| `almoco-voz-a` | Marcio | `plASsyS7JE6GCAvx9uIc` | -62,0 | -27,5 | -26,2 | 5,4 | reprova na pausa | 80 / 26 | 42 |
| `almoco-voz-b` | Lilson | `mJm5EpIPbgaWD68XVzoI` | -71,5 | -28,4 | -28,8 | 5,3 | passa | 76 / 30 | 42 |
| **`almoco-voz-c`** | **Doug** | `5KSbcg11yf6suPHGjMBH` | -66,5 | -28,6 | -27,8 | 2,4 | **passa** | **80 / 16** | 43 |

O Doug é o que mais conversa e o que recomendo; soa uns 43 anos, um pouco novo para o papel. Falta o ouvido do Mestre; o roteiro inteiro ainda não foi gravado.

**Doug escolhido pelo Mestre em 30/12/2026 ("Pode sim, eu gostei").** Roteiro inteiro em blocos curtos: `come` e `olhos` são os do `almoco-voz-c`, que ele ouviu; o resto é a segunda tomada de `almoco-bloco-volta`, `-pergunta` e `-viagem`, todas aprovadas no `medir_voz.py`. O bloco `volta` é o que mais puxa para narração; pontuação mais solta (tomadas 3 e 4) não melhorou. Montagem: `depo-almoco-fundo`, 65 s, à espera do ouvido do Mestre.

**A frase da lepra regravada (30/12/2026).** O Mestre ouviu alegria em "tomara que pegue uma lepra por lá" ("tomara que pegue uma lepra por lá:D"). Bloco `almoco-bloco-lepra` (viagem, lepra e fim na mesma tomada, para o tom não quebrar), oito tomadas: a 1 e a 2 reprovam no `medir_voz.py`, as outras passam. Mandei duas, a 4 (envergonhada) e a 7 (com raiva); **ele escolheu a 7: "Raiva soa melhor"**. Lição: pensamento ruim dito com vergonha ou raiva, nunca com leveza; e conferir a alegria numa frase cruel antes de mandar.
