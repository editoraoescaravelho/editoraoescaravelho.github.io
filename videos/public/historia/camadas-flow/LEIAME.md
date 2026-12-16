# Camadas para parallax (Google Flow, Image Extract)

Gravuras de domínio público já usadas no selo (fontes em `../FONTES.md`), separadas em camadas pelo Image Extract do Google Flow em 16/12/2026, na conta do Mestre.

Cada pasta tem (WebP sem perda, convertido dos PNG do Flow):
- `fundo.webp` — o fundo com as figuras apagadas e o buraco preenchido pelo Flow.
- `camada-N.webp` — recortes com transparência. Número maior fica na frente (ordem da lista do Flow).
- `camadas.json` — tamanho do fundo e a posição (x, y) de cada camada no fundo, em pixels. O Flow exporta as camadas soltas, sem posição; as posições foram recuperadas comparando cada recorte com a gravura original. Recompondo tudo, a imagem bate com a original em todas as pastas (exceto a laje da masmorra, abaixo).

Ressalvas:
- `rocambole-masmorra-1866/camada-2.webp` (a laje do chão) foi redesenhada pelo Flow e o encaixe automático não bate. Está marcada com `posicao_incerta` no JSON: posicionar a olho ou deixar de fora.
- Partes escondidas atrás das figuras foram inventadas pelo Flow (no fundo e nas bordas dos recortes). Em movimento pequeno não aparece; em deslocamento grande, conferir quadro a quadro.
- O parallax e o movimento ficam no código (Remotion). As camadas não precisam ocupar o Reel inteiro: servem para planos parciais misturados com o resto da edição.
