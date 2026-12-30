#!/bin/bash
# Refaz as esculturas (public/depoimento/*.bin) e a voz montada dos depoimentos. Uso, de videos/: bash scripts/depoimento/preparar.sh [python com numpy, scipy, scikit-image, fast-simplification, soundfile]
P=${1:-python3}; V=$(pwd); cd scripts/depoimento || exit 1
$P cabecas.py criatura_cabeca & $P cabecas.py criatura_cabelo criatura_olho velho & $P maos.py criatura & $P maos.py velho & $P corpos.py criatura velho movel & wait
# O almoço: Bentinho, o filho, o amigo e a mesa
$P gente_comum.py bento_cabeca & $P gente_comum.py filho_cabeca & $P gente_comum.py mao_bento & $P gente_comum.py mao_filho & wait
$P gente_comum.py bento_cabelo bento_olho & $P gente_comum.py filho_cabelo filho_olho amigo_cabelo & $P gente_comum.py roupas_bento mesa & $P gente_comum.py roupas_filho & wait
cd "$V" && $P scripts/depoimento/tempos.py depo-visita-fundo a-visita && $P scripts/depoimento/tempos.py depo-almoco-fundo o-almoco
