import type { Episodio } from "../filme";
import tVisita from "../tempos/a-visita.json";
import tAlmoco from "../tempos/o-almoco.json";
import { aVisita } from "./a-visita";
import { oAlmoco } from "./o-almoco";

/** Episódio novo da série: roteiro em src/depoimentos.json, atuação em episodios/<id>.ts, tempos em tempos/<id>.json (scripts/depoimento/tempos.py), e uma linha aqui. */
export const EPISODIOS: Record<string, { ep: Episodio; tempos: typeof tVisita }> = { "a-visita": { ep: aVisita, tempos: tVisita }, "o-almoco": { ep: oAlmoco, tempos: tAlmoco } };
