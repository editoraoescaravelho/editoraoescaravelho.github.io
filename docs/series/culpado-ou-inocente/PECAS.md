# Peças fixas da série "Culpado ou inocente?"

Código em `videos/src/vetor/julgamento/`. Não mudam entre os episódios 1 e 5; o que é de cada episódio (rosto do réu, cenas) fica em pasta própria (`videos/src/vetor/bentinho/`).

| Peça | Onde | Uso |
| --- | --- | --- |
| Paleta e tinta | `cores.ts` (`J`, `pontilhados`, `tinta`, `dobra`) | vinho, pergaminho, latão, preto quente; luz sempre da esquerda |
| Cadeira do réu | `pecas.ts › cadeira` | `fundo` + réu + `frente`; vazia: `inteira` |
| Cone de luz | `cone` | origem fora do quadro, abre a roda de luz no chão |
| Balança | `balanca(ang, placas)` | `ang` 0 é empate; as plaquetas CULPADO e INOCENTE descem com `placas` |
| Martelo e bloco | `martelo`, `base` | sobe e para no ar |
| Cortina | `cortina(fecha)` | recolhida tem a mesma largura no primeiro e no último quadro (`LADO`) |
| Júri | `juri(y, t, vira)` | o público de costas, embaixo |
| Corpo do réu | `corpo(sentado, roupa, cabeca)` | em pé (0) a sentado (1); a cabeça vem do episódio |
| Capa | `capa.ts` | o crime em letra grande, réu sob a luz, nome da série; dentro do corte 3:4 |
