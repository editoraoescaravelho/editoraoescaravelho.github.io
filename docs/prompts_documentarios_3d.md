# Prompts: gravuras dos documentários 57 a 60 (refeitos em 3D)

Os quatro documentários do lote de 08/12 vão ser refeitos no formato do livro pop-up em 3D (o mesmo do `Filme-cristal`).
Numa mesa à luz de vela, o livro se abre, e a cada batida da narração a página vira e as gravuras da cena
sobem do papel como recortes. Isso só fica no nível do Bergkristall com gravuras de verdade, no mesmo traço das
ilustrações da edição. Não dá para desenhar isso em código.

**Como gerar.** Use o ChatGPT, com uma conversa por episódio, para os personagens saírem iguais de uma imagem para a outra.
Cada imagem vira um recorte de papel (máscara do traço + silhueta), como as gravuras de Bergkristall.
Por isso o fundo tem de ser branco liso, com um só assunto e nada encostando na borda. A proporção vem em cada prompt.

**Pessoas reais** (Dostoiévski, Bielínski, Turguêniev, Nabokov, Čapek): nunca de rosto. Só de costas, de longe ou
em sombra, ou então pelos objetos delas. Personagens de ficção (Iván, Goliádkin, Prokop, o Nariz) podem aparecer de corpo inteiro.

**Bloco de estilo (cole antes de cada prompt):**

> 19th-century book illustration in the style of a fine pen-and-ink engraving: dense cross-hatching, sepia-brown ink on a pure white background, the subject isolated, no background scenery, no frame, no border, no shadow on the ground beyond a few hatch strokes, no text, no letters, no signature. Same style as the other illustrations of this edition: sober, precise, slightly melancholic. Subject centered with generous white margin on all sides.

Quando chegarem, salve as imagens em `videos/public/ilustracoes/<pasta>/` com o nome indicado. Eu converto em máscara e silhueta com
`scripts/mascaras_gravuras.py` e anoto a origem no `LEIA.md` da pasta.

**Ordem sugerida:** Peregrino (era o próximo da fila), Krakatit, Nabokov e stuchevátsia.
Os dois Duplos também aproveitam as gravuras da repartição que já estão pedidas em `docs/prompts_duplo_reparticao.md`.

---

## 57 · O Peregrino na estepe (pasta `peregrino/`)

**E01 · `Peregrino_E01_acampamento`** (paisagem, 16:9). Fundo do pop-up.
> A Tatar nomad camp on the endless 19th-century Russian steppe: five or six round felt yurts (kibitkas) with smoke rising, a few horses grazing, tall feather grass, a very low flat horizon and a wide empty sky with long thin clouds. Wide landscape composition.

**E02 · `Peregrino_E02_duelo`** (paisagem, 4:3).
> Two men seated on the bare ground facing each other in a traditional steppe whip duel: soles of their boots pressed together, left hands clasped, each raising a long horse whip high with the right hand. One is a burly Russian peasant with a beard in a belted shirt, the other a Tatar horseman in a long robe and fur-trimmed cap. Spectators not shown. Full figures, seen from the side.

**E03 · `Peregrino_E03_ivan_gatinhas`** (paisagem, 3:2).
> A bearded Russian peasant man in a ragged belted shirt crawling on his hands and knees across the grass, his bare feet raised and wrapped in dirty cloth, his face tired and stubborn. Seen from the side. Fictional character.

**E04 · `Peregrino_E04_crina`** (quadrada, 1:1).
> A still life on a small piece of rough cloth: a short curved nomad knife, a loose tuft of chopped horsehair, and a small wooden bowl. Seen from slightly above.

**E05 · `Peregrino_E05_fogos`** (retrato, 2:3).
> Fireworks bursting high in a night sky drawn in engraving: three big starbursts with long falling trails of sparks, rendered only with fine radiating lines and dots, on white paper. No ground, no buildings.

**E06 · `Peregrino_E06_caixa`** (paisagem, 4:3).
> An open wooden chest with iron corners, left behind on the grass, full of rolled paper tubes (old fireworks rockets with fuses), some spilling out; a small sealed clay jar in the corner of the chest. Seen in three-quarter view from above.

**E07 · `Peregrino_E07_ivan_acende`** (retrato, 2:3).
> The same bearded peasant (Iván), kneeling, holding a paper firework tube in one hand and a glowing ember in the other, lighting the fuse; a fountain of sparks starts from the tube; his face lit from below, astonished. Full figure.

**E08 · `Peregrino_E08_prostrados`** (paisagem, 16:9).
> A row of Tatar nomads in long robes and fur caps kneeling and bowing deeply with foreheads to the ground, seen from behind and from the side, in an act of submission. Respectful, sober, not caricatured. Full figures.

**E09 · `Peregrino_E09_partida`** (retrato, 2:3).
> The same bearded peasant (Iván) walking away alone, seen from behind, with a long staff and a small bundle on his shoulder, limping slightly, heading toward a low horizon at dawn. Full figure.

---

## 59 · Krakatit (pasta `krakatit/`)

**K01 · `Krakatit_K01_praga`** (paisagem, 16:9). Fundo do pop-up.
> The skyline of Prague in the 1920s seen from the river: the Charles Bridge with its statues, the castle and St Vitus Cathedral on the hill, church towers and domes, the Vltava in front. Wide landscape composition.

**K02 · `Krakatit_K02_mesa_laboratorio`** (paisagem, 3:2).
> A chemist's workbench in a wooden shed laboratory around 1920: glass retorts, flasks and test tubes in a rack, a mortar and pestle, a balance scale, and in the center a small porcelain dish with a little heap of white powder. Three-quarter view.

**K03 · `Krakatit_K03_prokop_trabalha`** (retrato, 2:3).
> A young Czech chemical engineer around 1920 (fictional, named Prokop), thin, unshaven, in shirtsleeves and a stained work apron, standing and bent over, staring at something small on a table in front of him (table not shown). Full figure, side view.

**K04 · `Krakatit_K04_explosao`** (paisagem, 16:9).
> The moment of an explosion inside a small wooden laboratory: the window frame blown outward, glass shards and splinters flying, a cloud of smoke, and the same young chemist thrown to the floor on his back, arm over his face. Dramatic but not gory.

**K05 · `Krakatit_K05_krakatoa`** (retrato, 2:3).
> The volcanic island of Krakatoa erupting in 1883, seen from the sea: an immense column of ash and smoke rising into the sky, lightning inside the cloud, waves around the island, a tiny sailing ship far away for scale.

**K06 · `Krakatit_K06_pote`** (quadrada, 1:1).
> A small white porcelain jar with a lid, simple and elegant, alone on a white ground, with subtle shading and highlights.

**K07 · `Krakatit_K07_febre`** (paisagem, 3:2).
> The same young chemist lying in a narrow bed in a feverish delirium, sheets twisted, one hand raised as if explaining something to the air, papers covered in formulas scattered on the floor. Fictional character.

**K08 · `Krakatit_K08_antena`** (retrato, 2:3).
> An early 1920s radio transmitting mast: a tall lattice steel tower with wires and insulators, a small brick transmitter hut at its foot. Isolated object.

**K09 · `Krakatit_K09_perseguidores`** (paisagem, 16:9).
> Three men in long overcoats and bowler hats walking in step, seen from behind and slightly from the side, as if following someone in a misty street (street not shown). Full figures, anonymous.

---

## 60 · O livro que Nabokov salvou (pasta `duplo-nabokov/`)

**N01 · `Nabokov_N01_anfiteatro`** (paisagem, 16:9). Fundo do pop-up.
> An empty American university lecture hall of the 1950s: tiered rows of wooden seats with writing arms, a wooden lectern on a low stage, a large blackboard with nothing written on it, tall windows. No people.

**N02 · `Nabokov_N02_professor`** (retrato, 2:3).
> A tall professor in a tweed jacket standing at a wooden lectern, seen from behind and slightly from the side, one hand raised in a lecturing gesture, a stack of notes on the lectern. Face not visible. Anonymous figure.

**N03 · `Nabokov_N03_livro_jogado`** (paisagem, 3:2).
> A thick old hardbound novel thrown on the floor, lying open and splayed, pages bent, the cover blank. Three-quarter view from above.

**N04 · `Nabokov_N04_goliadkin_pe`** (retrato, 1:2).
> A minor Russian civil servant of the 1840s (fictional, Goliádkin): short, slightly hunched, in a worn overcoat with a fur collar and a top hat, standing in right-facing profile, hands clasped nervously in front. Full figure. (I mirror this same image in the video to make his double.)

**N05 · `Nabokov_N05_nariz`** (retrato, 1:2).
> Gogol's "The Nose" as a 19th-century satirical book illustration: a giant human nose dressed as a high-ranking official, in a gold-embroidered uniform with a high collar, epaulettes, a sword and a plumed cocked hat, standing proudly. Full figure. Fictional.

**N06 · `Nabokov_N06_carta`** (paisagem, 4:3).
> An 1840s handwritten letter, unfolded, the lines of handwriting suggested by fine wavy strokes (no readable letters), a broken red wax seal, a quill pen and an inkwell beside it. Seen from above at a slight angle.

**N07 · `Nabokov_N07_vela_apagada`** (retrato, 2:3).
> A brass candlestick with a candle that has just been snuffed out, a thin curl of smoke rising, a candle snuffer lying beside it. Isolated object.

**N08 · `Nabokov_N08_petersburgo`** (paisagem, 16:9). Fundo do pop-up, também usado no 58.
> A Saint Petersburg canal embankment in the 1840s in winter: granite quay with iron railings, a row of neoclassical buildings with many windows, a church dome behind, a few gas lamps, a humped stone bridge. Wide landscape composition.

---

## 58 · A palavra que Dostoiévski pôs no russo (pasta `duplo-apagar/`)

**A01 · `Apagar_A01_castelo`** (paisagem, 16:9). Fundo do pop-up.
> The Mikhailovsky Castle in Saint Petersburg (the Main Engineering School in the 1840s): its square red-stone mass with the tall golden spire, the moat and bridge in front. Wide landscape composition.

**A02 · `Apagar_A02_prancheta`** (paisagem, 3:2).
> An 1840s draughtsman's table: a large sheet with a precise architectural plan of a fortress, a brass compass, a ruling pen, a porcelain ink dish, two soft brushes, a T-square. Seen from above at a slight angle.

**A03 · `Apagar_A03_cadetes`** (paisagem, 16:9).
> Four young military engineering cadets of the 1840s in dark tunics with high collars, seen from behind and three-quarter back, leaning over tilted drawing boards in a row, working with pens and brushes. Faces not visible.

**A04 · `Apagar_A04_mao_sombreado`** (paisagem, 3:2).
> A hand holding a fine brush, laying an ink wash on paper: a band of shading that goes smoothly from deep black on the left to pale grey and then to the white of the paper on the right.

**A05 · `Apagar_A05_leitura`** (paisagem, 16:9).
> An evening reading in a modest 1840s Petersburg apartment: around a round table with an oil lamp, several men in frock coats sit and listen to one man reading from a manuscript. All seen from behind or in deep shadow, no faces visible. Anonymous.

**A06 · `Apagar_A06_porta`** (retrato, 1:2).
> A tall man in a long coat and top hat walking out through a doorway, seen from behind, his hand on the door frame, in a hurry. The doorway only, no walls around it. Face not visible.

**A07 · `Apagar_A07_multidao`** (paisagem, 16:9).
> A crowd of 1840s pedestrians on the Nevsky Prospect seen from behind: men in top hats and overcoats, women in bonnets and capes, a soldier, walking away from the viewer. Full figures in a dense row.

**A08 · `Apagar_A08_papeis`** (paisagem, 3:2).
> A pile of 19th-century printed matter: folded newspapers, official documents with stamps and wax seals, a bound academic thesis, a magazine. The printed lines suggested by fine strokes (no readable letters). Seen from slightly above.

**A09 · `Apagar_A09_escrivaninha`** (paisagem, 3:2).
> A writer's desk at night in the 1870s: an open manuscript notebook, a quill in an inkwell, a lit candle, a stack of books, round spectacles left on the paper. No people.

Para Goliádkin no meio da multidão, uso a `Nabokov_N04_goliadkin_pe` (a mesma figura nos dois Duplos).
