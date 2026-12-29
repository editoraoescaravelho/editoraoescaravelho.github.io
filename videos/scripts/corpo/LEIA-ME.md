# Dois scripts: movimento do corpo e limitador de pose

Feitos no chat da Vidrine Studio e aprovados pelo Mestre em 28/12/2026 ("bem melhor, bem melhor"). Ele pediu para passar ao Escaravelho em 29/12.

Precisa de: Python 3, numpy, scipy, numba e Pillow. Não usa IA, internet nem vídeo de gente.

## 1. Movimento e corpo (movimento.py, corpo.py, contato.py)
Você inventa poucas poses-chave (tempo, duração, pose) na lista `K` do movimento.py. As regras preenchem o resto para parecer gente:
- as juntas saem em cascata (cabeça e quadril antes, mão depois), nunca todas juntas;
- arranca rápido, chega manso, com mola em cada junta e antecipação;
- respira, troca o peso de perna, nunca congela, e a cabeça chega antes do corpo;
- mão que vai longe contorna o corpo por fora e pela frente.

corpo.py desenha com volume de verdade: cada ponto sabe a que distância está, então mão, cotovelo e cabeça ficam na frente ou atrás do jeito certo, com sombra do braço no corpo. contato.py impede a mão de entrar no corpo.

O braço é dito assim: onde a mão está em relação ao peito, para onde o cotovelo aponta, para onde a palma vira, para onde vão os dedos.

## 2. Limitador de pose (limites_corpo.py, só numpy, funciona sozinho)
- `avaliar(p, trabalho=[('d', ponto)])`: lista de problemas; vazia = dá para fazer.
- `virar_para(p, ponto)`: quantos graus girar o corpo para trabalhar de frente.
- `alcancar(p, 'd', ponto)`: cotovelo e punho possíveis para a mão chegar lá.
O formato de `p` está no topo do arquivo. Serve também para posar personagem de outro programa (Blender, Remotion): basta passar as posições das juntas.

## Testar
    python3 exemplo.py conferir
    python3 exemplo.py quadro 2.5 9.8 12.5
    python3 exemplo.py sequencia 0 120
Sai em PNG transparente, pronto para o Remotion. Cerca de 2 s por quadro em 2 núcleos; para trechos longos, renderizar em partes de 120 quadros.

## Limites, com sinceridade
- O limitador não vê: mão torcida demais no antebraço, pé fora do chão, corpo atravessando objeto e ferramenta mal segurada. Isso se confere no olho.
- A cena de exemplo tem um defeito conhecido: na coçada de cabeça (7,4 a 8,25 s) o braço direito passa um pouco do limite, e o `conferir` acusa. Não repita essa pose.
- O boneco do exemplo é só demonstração. Para o selo, criar personagem próprio: proporções, roupa, cores e rosto em corpo.py (COR, monta, cor_local).
- Só serve para corpo humano ou parecido.

## Créditos
O mapa de poses do limitador foi tirado de 471 gravações do banco de movimento da CMU (mocap.cs.cmu.edu), de uso comercial livre. Nenhuma gravação está aqui dentro. Não revender as gravações.
