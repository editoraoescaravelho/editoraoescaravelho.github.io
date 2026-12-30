import * as THREE from "three";
import { type Ctx, VAIVEM, clamp, lerp, tela } from "../anuncios/krakatit/base";
import type { Palavra } from "../vetor/classico/texto";
import { type Quadro, QUADROS, type Ret, criaEstudio, criaPainel, criaPalco, enquadra } from "./estudio";
import { FICHAS } from "./fichas";
import { type Braco, type V3, punhoPara, vv } from "./gente3d";
import { criaEtiqueta, criaFrase, criaLegenda } from "./letreiro";
import { COR, type Malha } from "./tinta3d";

// Um depoimento inteiro em função do tempo: estúdio + planos da história + letreiros. Quem muda por episódio é o JSON e o arquivo de episodios/.
export type Atuacao = { tronco: V3; cabeca: V3; olhar: [number, number]; pisca: number; aberto?: number; dir: Braco; esq: Braco; ombros?: [number, number][]; lombar?: V3; joelhos?: [number, number]; mic: "mao" | "roupa"; toca?: Toque[] };
/** A mão que encosta em alguma coisa do próprio corpo: "preso" (na medida da mão) cai exatamente em "ponto", com força k de 0 a 1. Em "rosto" o ponto é dito no rosto; em "anel", na aliança da mão esquerda. */
export type Toque = { onde: "rosto" | "anel"; ponto: V3; preso: V3; k: number };
/** Plano curto da história: cena própria; t é o tempo do vídeo e "u" o tempo desde a entrada. */
export type Plano = { cena: THREE.Scene; camera: THREE.PerspectiveCamera; poe: (t: number, u: number) => void };
export type Episodio = { atua: (t: number) => Atuacao; pecas: string[]; planos: Record<string, (le: (n: string) => Malha) => Plano>; agitado: [number, number][] };
export type Config = { ficha: string; som: string; etiqueta: string; frase_capa: string; legenda: string[]; revelacao: { luz: number; rosto: number; etiqueta: { t: string; em: number }[] }; quadros: { em: number; q: string; dura?: number }[]; planos: { id: string; de: number; ate: number; luz: number[] }[] };

const SAIDA = 0.55, CHEGADA = 0.62, W = 1080, H = 1920;
export const pecasDe = (cfg: Config, ep: Episodio) => { const f = FICHAS[cfg.ficha]; return [...new Set([...f.pecas, ...["cabeca", "cabelo", "olho", "palpebra", "mao"].map((x) => `${f.nome}-${x}`), "cadeira", ...ep.pecas])]; };

export const criaFilme = (cfg: Config, ep: Episodio, pt: Palavra[], le: (n: string) => Malha) => {
  const r = criaPalco(W, H), est = criaEstudio(FICHAS[cfg.ficha], le), veu = criaPainel(true), legenda = criaLegenda(cfg.legenda, pt), etiqueta = criaEtiqueta(cfg.etiqueta, cfg.revelacao.etiqueta), planos = Object.fromEntries(Object.entries(ep.planos).map(([k, f]) => [k, f(le)]));
  r.shadowMap.autoUpdate = false; est.mats.forEach((m) => { m.userData.u.uPenK.value = 1; m.userData.u.uPenY.value = 112; }); if (FICHAS[cfg.ficha].maoVisivel) (est.pessoa.maos.d.malha.material as typeof est.mats[0]).userData.u.uPenY.value = 400;
  const enq = enquadra(cfg.quadros.map((q) => ({ em: q.em, dura: q.dura, v: QUADROS[q.q as "aberto"] }))), R = cfg.revelacao;
  const poeGente = (a: Atuacao) => {
    const p = est.pessoa; p.poeCorpo(a); p.braco("e", a.esq); let d = a.dir;
    for (const q of a.toca ?? []) if (q.k > 0.001) { p.no.updateMatrixWorld(true); const alvo = (q.onde === "rosto" ? p.rosto : est.anel ?? p.rosto).localToWorld(vv(q.ponto)); p.no.worldToLocal(alvo); const w = punhoPara(alvo.toArray() as V3, d.dedos, d.palma, q.preso, "d", FICHAS[cfg.ficha].escalaMao); d = { ...d, punho: d.punho.map((v, i) => lerp(v, w[i], q.k)) as V3 }; }
    p.braco("d", d);
  };
  const cadeira = (t: number, passa: number, luz: Ret | null) => {
    const a = ep.atua(t), p = est.pessoa, q = enq(t);
    poeGente(a);
    // microfone: na ponta dos dedos e, depois, preso na lapela (anda com o peito)
    const lap = new THREE.Vector3(...(FICHAS[cfg.ficha].lapela ?? [-8.6, 12, 25.4])), m = est.mic; p.no.updateMatrixWorld(true); const gp = new THREE.Quaternion(); p.peito.getWorldQuaternion(gp);
    m.position.copy(p.peito.localToWorld(lap)); m.quaternion.copy(gp);
    if (a.mic === "mao") { const o = p.maos.d.malha.skeleton.bones, i = o[7].getWorldPosition(new THREE.Vector3()), k = o[4].getWorldPosition(new THREE.Vector3()), pega = i.lerp(k, 0.5), u = VAIVEM(clamp((t - 0.9) / 0.65)); m.position.lerpVectors(pega.add(new THREE.Vector3(1.6, 2.4, 0.5)), m.position, u); }
    // a passagem: a câmera passa por cima do ombro e vai até a luz, que se fecha no formato do plano
    const k = passa ** 2.2, c: Quadro = { ...q, de: [lerp(q.de[0], 0, k), lerp(q.de[1], 236, k ** 0.6), lerp(q.de[2], 40, k)], para: [lerp(q.para[0], 0, k), lerp(q.para[1], 236, k ** 0.6), lerp(q.para[2], -400, k)] };
    if (luz) c.painel = q.painel.map((v, i) => lerp(v, luz[i], VAIVEM(clamp(passa * 1.06)))) as Ret; est.poeCamera(c);
    const s = clamp((t - R.luz) / (R.rosto - R.luz)); // a luz sobe: pés, mãos, peito, queixo; no nome do livro, o rosto
    const [QUEIXO, TOPO] = FICHAS[cfg.ficha].luz ?? [131, 230], alt = t < R.luz ? -200 : t < R.rosto - 0.28 ? lerp(-60, QUEIXO, 1 - (1 - Math.min(1, s / 0.935)) ** 1.7) : lerp(QUEIXO, TOPO, VAIVEM(clamp((t - R.rosto + 0.28) / 0.62))); est.sobe(alt, t < R.luz ? 0 : 1.25);
    return est;
  };
  const instante = (c: Ctx, t: number, sombra: boolean) => {
    const p = cfg.planos.find((x) => t >= x.de - SAIDA && t < x.ate + SAIDA), dentro = p && planos[p.id] && t >= p.de && t < p.ate ? planos[p.id] : null; if (sombra) r.shadowMap.needsUpdate = true;
    if (p && dentro) {
      const L = p.luz as Ret, k = Math.min(clamp((t - p.de) / CHEGADA), clamp((p.ate - t) / CHEGADA)), e = VAIVEM(k), g: Ret = [lerp(L[0], -260, e), lerp(L[1], -260, e), lerp(L[2], W + 260, e), lerp(L[3], H + 260, e)];
      dentro.poe(t, t - p.de); if (veu.no.parent !== dentro.cena) dentro.cena.add(veu.no); veu.no.visible = k < 1; veu.poe(g); veu.u.uVeu.value = 1 - clamp((k - 0.12) / 0.55); r.render(dentro.cena, dentro.camera);
    } else { const passa = p ? (t < p.de ? clamp((t - p.de + SAIDA) / SAIDA) : t >= p.ate ? clamp((p.ate + SAIDA - t) / SAIDA) : 1) : 0; const e = cadeira(t, passa, p ? (p.luz as Ret) : null); r.render(e.cena, e.camera); }
    c.drawImage(r.domElement, 0, 0, W, H);
  };
  const [subCv, sub] = tela(W, H), soma = new Float32Array(W * H * 4);
  /** quantas subamostras de movimento: mais onde a tela inteira anda */
  const amostras = (t: number) => { if (cfg.planos.some((p) => Math.abs(t - p.de) < 0.66 || Math.abs(t - p.ate) < 0.66)) return 6; if (cfg.quadros.some((q) => (q.dura ?? 0) > 0.3 && (q.dura ?? 0) < 1.5 && t > q.em - (q.dura ?? 0) && t < q.em)) return 5; return ep.agitado.some(([a, b]) => t >= a && t <= b) ? 3 : 1; };
  const letras = (c: Ctx, t: number) => { etiqueta(c, t); legenda(c, t); };
  const quadro = (c: Ctx, f: number, max = 8, fps = 30) => {
    const t = f / fps, n = Math.min(max, amostras(t)); if (n <= 1) { instante(c, t, true); letras(c, t); return; }
    soma.fill(0); let u: ImageData | null = null;
    for (let i = 0; i < n; i++) { instante(sub, Math.max(0, t + ((i + 0.5) / n - 0.5) * (0.5 / fps)), i === 0); u = sub.getImageData(0, 0, W, H); const d = u.data; for (let j = 0; j < d.length; j++) soma[j] += d[j]; }
    const o = u!.data; for (let j = 0; j < o.length; j++) o[j] = soma[j] / n + 0.5; c.putImageData(u!, 0, 0); letras(c, t); void subCv;
  };
  /** Capa, igual em todos os episódios: a cadeira do enquadramento aberto, 112 px mais baixa para caber no recorte 3:4 da grade, e a frase mais forte. */
  const capa = (c: Ctx, t = 3.6) => {
    const D = 112, e = cadeira(t, 0, null), p = enq(t).painel; e.painel.poe([p[0], p[1] + D, p[2], p[3] + D]); e.camera.setViewOffset(W, H, 0, -D, W, H); r.shadowMap.needsUpdate = true; r.render(e.cena, e.camera); e.camera.clearViewOffset();
    c.drawImage(r.domElement, 0, 0, W, H); c.save(); c.translate(0, D); etiqueta(c, 0); criaFrase(cfg.frase_capa, 286)(c); c.restore();
  };
  return { quadro, capa, est, medidas: (t: number) => { poeGente(ep.atua(t)); return { d: { ...est.pessoa.medida.d }, e: { ...est.pessoa.medida.e }, juntas: Object.fromEntries(Object.entries(est.pessoa.juntas).map(([k, v]) => [k, v.toArray()])) }; }, fundo: COR.noite2 };
};
