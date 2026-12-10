import comecoGranit from "./comeco-granit.json";
import comecoKalkstein from "./comeco-kalkstein.json";
import medicoDuplo from "./medico-duplo.json";
import bergkristall73 from "./bergkristall-73.json";
import odisseiaPeregrino from "./odisseia-peregrino.json";
import comecoDuplo from "./comeco-duplo.json";
import comecoPeregrino from "./comeco-peregrino.json";
import trechoDuplo from "./trecho-duplo.json";
import trechoPeregrino from "./trecho-peregrino.json";
import granitGanchoA from "./granit-gancho-a.json";
import granitGanchoB from "./granit-gancho-b.json";
import peregrinoSinalA from "./peregrino-sinal-a.json";
import peregrinoSinalB from "./peregrino-sinal-b.json";
import bergkristall73A from "./bergkristall-73-a.json";
import bergkristall73B from "./bergkristall-73-b.json";
import bergkristallNatal from "./bergkristall-natal.json";
import comecoBergkristall from "./comeco-bergkristall.json";
import comecoTurmalin from "./comeco-turmalin.json";
import dickensBergkristall from "./dickens-bergkristall.json";
import dostoievski24 from "./dostoievski-24.json";
import leskovLadoga from "./leskov-ladoga.json";
import noitesBrancasODuplo from "./noites-brancas-o-duplo.json";
import docPelotao from "./doc-pelotao.json";
import docDickens from "./doc-dickens.json";
import docRobo from "./doc-robo.json";
import docPeregrino from "./doc-peregrino.json";
import docCristal from "./doc-cristal.json";
import docGogol from "./doc-gogol.json";
import docKrakatoa from "./doc-krakatoa.json";
import docKrakatoaA from "./doc-krakatoa-abertura-a.json";
import docGogolA from "./doc-gogol-abertura-a.json";
import docGogolB from "./doc-gogol-abertura-b.json";
import docCristalA from "./doc-cristal-abertura-a.json";
import docCristalB from "./doc-cristal-abertura-b.json";
import docPeregrinoA from "./doc-peregrino-abertura-a.json";
import docPeregrinoB from "./doc-peregrino-abertura-b.json";
import docPelotaoA from "./doc-pelotao-abertura-a.json";
import docPelotaoB from "./doc-pelotao-abertura-b.json";
import docRoboA from "./doc-robo-abertura-a.json";
import docRoboB from "./doc-robo-abertura-b.json";
import docEstepe from "./doc-estepe.json";
import docEstepeA from "./doc-estepe-abertura-a.json";
import docEstepeB from "./doc-estepe-abertura-b.json";
import docApagar from "./doc-apagar.json";
import docApagarA from "./doc-apagar-abertura-a.json";
import docApagarB from "./doc-apagar-abertura-b.json";
import docKrakatit from "./doc-krakatit.json";
import docKrakatitA from "./doc-krakatit-abertura-a.json";
import docKrakatitB from "./doc-krakatit-abertura-b.json";
import docNabokov from "./doc-nabokov.json";
import docNabokovA from "./doc-nabokov-abertura-a.json";
import docNabokovB from "./doc-nabokov-abertura-b.json";
import duploMaisSerioA from "./duplo-mais-serio-a.json";
import turmalinMuitoEscuro from "./turmalin-muito-escuro.json";
import duploDezVezes from "./duplo-dez-vezes.json";
import bergkristallEstrelas from "./bergkristall-estrelas.json";
import katzensilberMenina from "./katzensilber-menina.json";
import peregrinoRecusado from "./peregrino-recusado.json";
import kalksteinNoveCensuram from "./kalkstein-nove-censuram.json";
import duploMaisSerioB from "./duplo-mais-serio-b.json";
import saramagoODuplo from "./saramago-o-duplo.json";
import type { Narracao } from "../doc/narracao";

// Índices de narração gerados por scripts/gerar_voz.py (pontes e Reels curtos).
export const NARRACOES: Record<string, Narracao> = {
  "granit-gancho-a": granitGanchoA as Narracao,
  "granit-gancho-b": granitGanchoB as Narracao,
  "peregrino-sinal-a": peregrinoSinalA as Narracao,
  "peregrino-sinal-b": peregrinoSinalB as Narracao,
  "bergkristall-73-a": bergkristall73A as Narracao,
  "bergkristall-73-b": bergkristall73B as Narracao,
  "doc-pelotao": docPelotao as Narracao,
  "doc-dickens": docDickens as Narracao,
  "doc-robo": docRobo as Narracao,
  "doc-peregrino": docPeregrino as Narracao,
  "doc-cristal": docCristal as Narracao,
  "doc-gogol": docGogol as Narracao,
  "doc-krakatoa": docKrakatoa as Narracao,
  "doc-krakatoa-abertura-a": docKrakatoaA as Narracao,
  "doc-gogol-abertura-a": docGogolA as Narracao,
  "doc-gogol-abertura-b": docGogolB as Narracao,
  "doc-cristal-abertura-a": docCristalA as Narracao,
  "doc-cristal-abertura-b": docCristalB as Narracao,
  "doc-peregrino-abertura-a": docPeregrinoA as Narracao,
  "doc-peregrino-abertura-b": docPeregrinoB as Narracao,
  "doc-pelotao-abertura-a": docPelotaoA as Narracao,
  "doc-pelotao-abertura-b": docPelotaoB as Narracao,
  "doc-robo-abertura-a": docRoboA as Narracao,
  "doc-robo-abertura-b": docRoboB as Narracao,
  "doc-estepe": docEstepe as Narracao,
  "doc-estepe-abertura-a": docEstepeA as Narracao,
  "doc-estepe-abertura-b": docEstepeB as Narracao,
  "doc-apagar": docApagar as Narracao,
  "doc-apagar-abertura-a": docApagarA as Narracao,
  "doc-apagar-abertura-b": docApagarB as Narracao,
  "doc-krakatit": docKrakatit as Narracao,
  "doc-krakatit-abertura-a": docKrakatitA as Narracao,
  "doc-krakatit-abertura-b": docKrakatitB as Narracao,
  "doc-nabokov": docNabokov as Narracao,
  "doc-nabokov-abertura-a": docNabokovA as Narracao,
  "doc-nabokov-abertura-b": docNabokovB as Narracao,
  "bergkristall-73": bergkristall73 as Narracao,
  "odisseia-peregrino": odisseiaPeregrino as Narracao,
  "comeco-duplo": comecoDuplo as Narracao,
  "comeco-peregrino": comecoPeregrino as Narracao,
  "trecho-duplo": trechoDuplo as Narracao,
  "trecho-peregrino": trechoPeregrino as Narracao,
  "comeco-granit": comecoGranit as Narracao,
  "comeco-kalkstein": comecoKalkstein as Narracao,
  "medico-duplo": medicoDuplo as Narracao,
  "noites-brancas-o-duplo": noitesBrancasODuplo,
  "leskov-ladoga": leskovLadoga,
  "bergkristall-natal": bergkristallNatal,
  "dostoievski-24": dostoievski24,
  "comeco-turmalin": comecoTurmalin,
  "comeco-bergkristall": comecoBergkristall,
  "dickens-bergkristall": dickensBergkristall,
  "duplo-mais-serio-a": duploMaisSerioA as Narracao,
  "turmalin-muito-escuro": turmalinMuitoEscuro as Narracao,
  "duplo-dez-vezes": duploDezVezes as Narracao,
  "bergkristall-estrelas": bergkristallEstrelas as Narracao,
  "katzensilber-menina": katzensilberMenina as Narracao,
  "peregrino-recusado": peregrinoRecusado as Narracao,
  "kalkstein-nove-censuram": kalksteinNoveCensuram as Narracao,
  "duplo-mais-serio-b": duploMaisSerioB as Narracao,
  "saramago-o-duplo": saramagoODuplo as Narracao,
};
