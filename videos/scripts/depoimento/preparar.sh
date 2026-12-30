#!/bin/bash
# Refaz as esculturas (public/depoimento/*.bin) e a voz montada dos depoimentos. Uso, de videos/: bash scripts/depoimento/preparar.sh [python com numpy, scipy, scikit-image, fast-simplification, soundfile]
P=${1:-python3}; V=$(pwd); cd scripts/depoimento || exit 1
$P cabecas.py criatura_cabeca & $P cabecas.py criatura_cabelo criatura_olho velho & $P maos.py criatura & $P maos.py velho & $P corpos.py criatura velho movel & wait
cd "$V" && $P scripts/depoimento/tempos.py depo-visita-fundo a-visita
