# Série de depoimentos (3ª versão, 29/12/2026, 14h40)

Retorno do Mestre sobre a 2ª versão: escrita natural aprovada ("o resto tá bom, faz sentido com o contexto"). Corrigir: "ruínas" no plural; "emoção de pai" soa artificial; a assinatura do narrador saiu com sotaque de Portugal; melhorar o storytelling e aplicar de verdade o estudo do formato repetido. Formato completo em `docs/ESTUDO_FORMATOS.md` › 7.

**Um formato só, repetido.** Um personagem de clássico dá depoimento como se fosse hoje, na primeira pessoa. O narrador da casa fecha sempre igual: "Essa história é de [ano]. [Livro], de [autor]." e uma pergunta de sim ou não. Só voz por enquanto, nada de animar. Voz com `voz_natural.py` (força `media`), sem eco nem cochicho.

---
## 1 · `depo-almoco` · Dom Casmurro
**Voz:** Fernando. Conta um caso que o incomoda, para quem está atrás da câmera. Passa o almoço com medo de uma pergunta; quando ela não vem, o alívio não melhora nada.

BENTINHO (come): Meu filho come igualzinho a um amigo meu que já morreu.
BENTINHO (volta): Eu fui reparar nisso no dia em que ele voltou da Europa, já homem feito. Veio correndo falar comigo, me chamando de papai, e na mesa só ria, lembrando de quando eu levava ele pro colégio. E eu ali, olhando ele comer com a cara enfiada no prato, que nem esse meu amigo. Meu e da minha mulher.
BENTINHO (olhos): Teve uma hora que eu fechei os olhos pra ver se passava, e foi pior, porque a voz também era a dele.
BENTINHO (pergunta): E eu esperando ele perguntar, né? Por que é que eu deixei ele e a mãe na Suíça e nunca mais fui buscar. Passei o almoço inteiro esperando. Aí ele para de comer, olha pra mim e diz que a mãe falava de mim todo dia. Que homem melhor do que eu, pra ela, não existia.
BENTINHO (vinho): Eu perguntei se ele queria mais vinho.
BENTINHO (viagem): Depois ele quis fazer uma viagem pro Egito, pra ver umas ruínas, e eu paguei. E enquanto eu separava o dinheiro eu pensei assim... tomara que pegue uma lepra por lá.
BENTINHO (fim): E ele na minha frente, me agradecendo.
NARRADOR (assina): Essa história é de 1899. Dom Casmurro, de Machado de Assis. E aí, o filho era dele?

Fonte: *Dom Casmurro* (primeira edição com data de 1899), CXLI (Capitu e Ezequiel ficam na Suíça; ela escreve pedindo que ele vá) e CXLV (a volta, o colégio, a cara metida no prato, os olhos fechados, "a mãe falava muito em mim, louvando-me extraordinariamente, como o homem mais puro do mundo", o vinho, o dinheiro da viagem, a lepra, os olhos "ternos e agradecidos"). No livro o elogio da mãe vem antes do almoço e a resposta dele é "Vamos almoçar"; aqui vem à mesa e a resposta é o vinho. O medo da pergunta é leitura nossa.

---
## 2 · `depo-visita` · Frankenstein
**Voz:** homem adulto, tímido, sem monstro nenhum na voz (reserva Danilo ou Matheus, `VOZES.md`). A fala do velho é dita por ele mesmo, sem imitar.

CRIATURA (porta): Eu esperei a família inteira sair de casa pra ir bater na porta do velho.
CRIATURA (cego): Fazia meses que eu morava escondido ali do lado, ouvindo a conversa deles pela parede, e sabia que ele era cego. Isso ajudava, porque quem me via costumava gritar.
CRIATURA (entrar): Ele perguntou quem era, mas já foi mandando entrar, e ainda pediu desculpa, que sozinho não ia achar nada de comer pra me oferecer. Eu sentei perto do fogo e travei. Tinha pensado tanto naquela conversa, e agora não saía nada.
CRIATURA (amigos): Aí ele foi puxando assunto, e eu contei que tava indo procurar uns amigos, gente muito boa, só que eles nunca tinham visto a minha cara e podiam se assustar. Ele quis saber onde esse pessoal morava. Aqui perto, eu falei. E ele disse que então conversava com eles pra mim, se fosse o caso. Era a primeira vez na vida que alguém falava comigo daquele jeito.
CRIATURA (passos): Quando eu ouvi os passos da família voltando, agarrei a mão dele e falei tudo de uma vez, que os amigos eram eles, que pelo amor de Deus não me mandasse embora.
CRIATURA (quem): E ele perguntou, meu Deus, mas quem é você?
CRIATURA (nome): Eu não sabia responder. Nome, ninguém nunca me deu. Ainda tava pensando no que dizer quando abriram a porta.
NARRADOR (assina): Essa história é de 1818. Frankenstein, de Mary Shelley. Você deixava ele ficar?

Fonte: *Frankenstein* (1818), a visita ao velho De Lacey, cap. 15 na edição do Gutenberg (84): "Who is there? Come in"; o cego lamenta não conseguir comida; os amigos que nunca o viram; "Near this spot"; a oferta de ajuda; "from your lips first have I heard the voice of kindness"; os passos, a mão agarrada, "Who are you?", e a porta se abre nesse instante.

---
# Guardados da 2ª versão (escrita aprovada, fora do teste)

Quebram o formato do depoimento (um é áudio de WhatsApp, o outro é telefonema). Ficam na gaveta para um segundo formato, se o primeiro pegar.

## `cena-vizinha` · A forma de bolo
**Voz:** a vizinha, mandando áudio da janela enquanto a coisa acontece. Curiosa, se divertindo. Ela não desconfia de nada até o fim, nem no fim.

VIZINHA (carro): Amiga, o Camilo acabou de descer do carro na porta da Rita, e o marido dela tá em casa! Eu só vi porque tô aqui na janela de olho nela, que ela pegou minha forma de bolo emprestada já tem mais de mês e nada. Lembra do Camilo? Aquele amigão do Vilela, que só aparecia quando o Vilela tava no escritório... Fazia meses que ele não pisava aqui. E chegou rindo sozinho, menina.
VIZINHA (porta): Peraí, abriram a porta. É o Vilela. Nossa, que cara... Não deu nem oi, só fez assim com a mão, pra ele entrar. Ele já tava esquisito cedo, viu? Eu dei bom dia e ele passou direto por mim.
VIZINHA (janela): Fecharam. Eu achei que ia ter grito, mas não tô ouvindo nada. E a Rita eu não vi hoje, agora que eu tô pensando. Nem a janela ela abriu.
VIZINHA (forma): Ah, quer saber? Vou aproveitar que tá todo mundo em casa e vou lá buscar minha forma.
NARRADOR (assina): A Cartomante, de Machado de Assis.

Fonte: *A Cartomante* (Camilo chega rindo dos próprios receios, depois de meses sem visitar; a casa em silêncio; Vilela abre com as feições decompostas, não responde e faz sinal para entrar; chamou em casa e não no escritório). A vizinha, a forma, o bom-dia e as visitas na hora do escritório são invenção nossa.

---
## `cena-ligacao` · A ligação
**Vozes:** MÃE, uns 50 anos, simpática, falando demais de nervoso. CHEFE, cansado, educado, querendo desligar. Nenhum dos dois acha graça.

[atendem]
MÃE (alo): Alô?
CHEFE (servico): Bom dia, senhora. Aqui é do serviço do seu filho. Eu queria saber se ele vem hoje.
MÃE (vai): Ah, bom dia! Vai sim, ele vai. É que ele tá com um probleminha pra levantar da cama.
CHEFE (trem): Mas o trem dele era o das cinco, minha senhora.
MÃE (moldura): Eu sei... Mas o senhor não pense que ele tava na rua, viu? Esse menino não sai nem de noite, fica em casa estudando horário de trem. Outro dia ele fez uma moldura pra um quadro, ficou a coisa mais linda, levou umas três noites...
CHEFE (falar): Tá, mas eu preciso falar com ele.
MÃE (direito): É que ele não tá falando direito hoje.
CHEFE (minuto): É só um minutinho.
MÃE (gregor): Tá bom. Gregor, meu filho... é do serviço. Fala aqui com o moço.
[patas arranhando, 1,5 s]
CHEFE (bicho): Senhora, tem algum bicho aí perto do telefone?
MÃE (ele): Não, não... É ele mesmo.
[silêncio]
MÃE (descontar): Moço? O senhor não vai descontar o dia dele não, né? Que aqui em casa só quem trabalha é ele.
[silêncio maior]
CHEFE (tarde): E de tarde, ele consegue vir?
NARRADOR (assina): A Metamorfose, de Franz Kafka. Mais ou menos.

Fonte: *Die Verwandlung*, I (o trem das cinco; a mãe defende o filho para o gerente: não sai à noite, estuda horários de trem, fez uma moldura em duas ou três noites; o gerente diz que aquilo é voz de bicho; a família vive do salário dele). No livro o gerente vai até a casa; o telefone e a última fala são invenção nossa, e o "mais ou menos" avisa.
