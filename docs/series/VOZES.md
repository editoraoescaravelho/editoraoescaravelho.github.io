# Vozes para as séries com personagens (29/12/2026)

Todas em português do Brasil, adultas, de conversa. Pela descrição, as vozes em português que já estão na conta são jovens, de narração ou de personagem (não testei cada uma), então o elenco vem da **biblioteca do ElevenLabs**. Elas funcionam direto pela API com o `voice_id` (testado), sem adicionar à conta: a conta já passou do limite de vagas (12 vozes para 10).

Como escolhi: 392 vozes brasileiras listadas na biblioteca (a primeira página de cada faixa de idade) → 62 prévias comparadas → 27 testadas com uma fala do próprio papel no `eleven_v4`. As notas são de um modelo que ouve áudio, e servem só para peneirar. **Quem decide é o ouvido do Mestre.**

## Elenco escalado

| Papel | Voz | `voice_id` | Por quê |
|---|---|---|---|
| Narrador | Jacob L. | `09A6pRiVqoyvb0aGCjup` | voz do perfil (já é da conta) |
| Mulher, uns 30 (vizinha) | Dani | `PznTnBc8X6pvixs9UkQm` | carioca, combina com o conto do Machado; conta fofoca sem teatro |
| Mulher, uns 50 (mãe) | Sirlene Correa | `eabgQyq9no9rW5ZiGiaZ` | aflição contida, soa mãe e não atriz |
| Homem, uns 50 (réu) | ~~Fernando~~ **reprovado pelo Mestre em 29/12: som de sala e de microfone de celular, já no áudio cru** | `SBBEOFzI10tOZSCO0CO1` | grave, calmo, conversa de verdade; na comparação do mesmo trecho com 6 vozes ficou entre os mais calmos e foi o que mais soou conversa |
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
| Homem, uns 50 | Apereira | `m5KCp37G1V1DP2s490QZ` |
| | Manoel Lopes (gravei as duas tomadas com ele antes; soava arrependido, e o réu não se arrepende) | `zoe2cQFqDDW4DteHDEWI` |
| | Rone (51 anos) | `kTHtUhzWgPoZQizp92iH` |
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

## Assinatura do Jacob com sotaque de Portugal (29/12/2026)

O Mestre ouviu Portugal em `cena-reu-assina`. Medindo o "s" de fim de sílaba (centro de frequência: quanto mais baixo, mais chiado), "Assis" saiu em 5,5 kHz; as narrações aprovadas (Twain e Krakatit) ficam em geral entre 5,6 e 7,4 kHz e vozes portuguesas da biblioteca, quase todas entre 4,1 e 5,8 kHz. Acontece em texto curto gravado sozinho.

**Como gravar assinatura:** várias na mesma tomada, com uma frase longa já aprovada antes (batida `ancora`, cortada na montagem) e a tag `Brazilian Portuguese accent, casual`. Modelo de item: `depo-assinas` em `videos/src/ouvir.json`. O modelo que ouve áudio não serve de juiz para isso: deu "100% brasileiro" à assinatura reprovada.

**Criatura do Frankenstein (`depo-visita`):** Danilo, `hdlvyCxTcLCYJtOS7Kyd`.
