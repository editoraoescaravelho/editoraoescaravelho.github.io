# Direção de voz (estudo do Mestre, 29/12/2026)

Base: o Mestre passou seis vídeos de criadores de livros e de história pelo Gemini (AI Studio, `gemini-4-neon`) e tirou dez regras. Amostra pequena e só de vídeos que foram bem, então é indício do que é comum, sem prova de que a voz trouxe os views.

**Alvo do narrador da casa: nota 4**, numa escala em que 0 é conversa com amigo e 10 é comercial de TV. De 6 para cima já é apresentador. **Personagem em depoimento fica abaixo disso, entre 2 e 3**: os criadores do estudo falam para um público, o Bentinho está contando um caso para uma pessoa.

## As regras e como escrever para o ElevenLabs
O `eleven_v4` não obedece a "freie" ou "desça a voz". Quem dirige é o texto, a pontuação e a escolha da tomada.

| Regra do Mestre | No texto |
| --- | --- |
| 1. Entrar no meio do assunto, sem saudação | primeira frase já é o caso; nada de "você sabia" |
| 2. Frear antes da palavra que importa, sem subir o volume | vírgula ou reticências antes dela, ou frase curta só para ela |
| 3. Data, editora e ressalva: rápido e plano | aparte entre vírgulas, com palavras curtas, nunca frase própria |
| 4. Fechar a ideia descendo e parar | ponto final; conferir com `medir_tom.py` e trocar a tomada se ficar no ar |
| 5. Lista: meio suspenso, só o último desce | itens com vírgula e "e" no último |
| 6. Piada mais baixa e mais rápida, sem esperar o riso | sem exclamação, sem reticências antes, e a frase seguinte emendada |
| 7. Reagir ao absurdo com um salto seco, uma vez por vídeo | uma exclamação no vídeo inteiro, no máximo |
| 8. Termo culto bem articulado, sem solenidade | explicar na mesma frase, com palavra comum |
| 9. Falar com uma pessoa só | "você", "pra", "né", "a gente"; nunca "galera" nem "pessoal" |
| 10. Crítica com menos energia, ironia numa palavra só | frase calma, sem adjetivo forte |

## Antes de mandar para o Mestre
1. `scripts/medir_voz.py`: a gravação presta?
2. `scripts/medir_tom.py`: as frases fecham? Há variação de velocidade? (Queda grande no fim não é sinal de locutor.)
3. Prompt do Mestre no AI Studio, quando houver acesso: narrador até 4,5, personagem até 3.
