import { useThree } from "@react-three/fiber";
import { ThreeCanvas } from "@remotion/three";
import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import dados from "../popdoc.json";
import { COR, FPS, TEXTO, TITULO, clamp } from "../doc/tema";
import { Livro, texturaCapa } from "../filmes/cena3d";
import { Ano, Frase } from "../filmes/letreiros";
import { D, GRAU, PopUp, type Rec, TOPO, W, rampa } from "../filmes/LivroVivo";
import { madeira, paginaCenario, recorteGravura, useImagens } from "../filmes/papel";
import { Som } from "./som";

// Documentário no livro pop-up em 3D (a direção de arte aprovada no Filme-cristal):
// numa mesa à luz de vela, o livro do selo fica aberto; a cada batida da narração
// uma folha vira e as gravuras da cena sobem do papel como recortes. A câmera passa
// de um enquadramento ao outro durante a virada (nunca um corte seco sobre o mesmo
// objeto), e a luz muda de mundo (vela, noite, fogo, dia). No fim, o livro fecha e
// fica de pé mostrando a capa. Tudo vem de src/popdoc.json; as gravuras, de
// public/ilustracoes/{mascaras,silhuetas} (scripts/recortes_gravuras.py).

export type Peca = { g: string; x?: number; z?: number; h?: number; espelho?: boolean; anda?: [number, number]; giro?: number; palavra?: string; sai?: string; treme?: boolean };
type Cam = "geral" | "perto" | "rasante" | "alto" | "lado" | "detalhe";
type Luz = "vela" | "noite" | "fogo" | "dia" | "frio";
export type CenaPop = {
  pecas?: Peca[];
  cam?: Cam;
  alvo?: [number, number, number];
  luz?: Luz;
  efeitos?: string[];
  frase?: { l1: string; l2?: string; palavra?: string; ate?: string; y?: number; tam?: number; italico?: boolean; cor?: string };
  frase2?: { l1: string; l2?: string; palavra?: string; ate?: string; y?: number; tam?: number; italico?: boolean; cor?: string };
  ano?: { de: number; ate: number; palavra: string; palavraFim: string; rotulo: [string, string] };
};
export type ConfigPop = {
  capa: string;
  corCapa?: string;
  selo: { linha1: string; titulo: string; linha2: string };
  chamada: { topo: string; palavra: string; linha: string; cor?: string };
  substitutos?: Record<string, string>;
  cenas: Record<string, CenaPop>;
};
const POP = dados as unknown as Record<string, ConfigPop>;
export const temPop = (id: string) => Boolean(POP[id]);

export type CenaTempo = { id: string; tipo: string; inicio: number; dur: number };
/** Agenda do palco: a partir do quadro `de`, a página mostra a cena da batida `k` (no gancho, cenas de mais adiante). */
export type Passo = { k: number; de: number };
export const ANTES = 0.28; // a folha começa a virar um pouco antes da fala da batida

/** Monta a agenda: um passo por batida com cena própria; "livro" e "chamada" não viram folha (o livro fecha). */
export const agendaPop = (doc: string, cenas: CenaTempo[], gancho?: { batidas: string[]; entradas: number[] }): Passo[] => {
  const cfg = POP[doc];
  const ag: Passo[] = [];
  let k0 = 0;
  if (gancho) {
    gancho.batidas.forEach((id, j) => {
      const k = cenas.findIndex((c) => c.id === id);
      if (k >= 0) ag.push({ k, de: gancho.entradas[j] });
    });
    k0 = 1;
  }
  cenas.forEach((c, k) => {
    if (k < k0 || c.tipo === "livro" || c.tipo === "chamada" || !cfg.cenas[c.id]) return;
    ag.push({ k, de: ag.length ? Math.round(c.inicio - ANTES * FPS) : 0 });
  });
  return ag;
};

const PRESETS: Record<Cam, { pos: [number, number, number]; alvo: [number, number, number]; drift: [number, number, number] }> = {
  geral: { pos: [0, 0.36, 1.05], alvo: [0, 0.17, 0.2], drift: [0.06, -0.03, -0.12] },
  perto: { pos: [0.04, 0.22, 0.76], alvo: [0, 0.13, 0.26], drift: [-0.05, 0.0, -0.08] },
  rasante: { pos: [-0.2, 0.08, 0.8], alvo: [0.02, 0.12, 0.24], drift: [0.14, 0.02, -0.06] },
  alto: { pos: [0.02, 0.95, 0.78], alvo: [0, 0.02, 0.3], drift: [-0.04, -0.12, -0.08] },
  lado: { pos: [0.26, 0.27, 0.92], alvo: [-0.01, 0.15, 0.2], drift: [-0.08, 0.0, 0.03] },
  detalhe: { pos: [0.02, 0.17, 0.6], alvo: [0, 0.1, 0.3], drift: [0.03, 0.0, -0.07] },
};
const LUZES: Record<Luz, { chave: string; ceu: string; forca: number; vela: number; topo: string; base: string; chao: [string, string]; estrelas?: boolean; fundo: string }> = {
  vela: { chave: "#FFE6C4", ceu: "#B8A894", forca: 1.7, vela: 0.6, topo: "#E9DCC1", base: "#F5EDDC", chao: ["#EDE3CD", "#F7F0E1"], fundo: "#0B0806" },
  noite: { chave: "#7F9CE8", ceu: "#3D5BB0", forca: 0.95, vela: 0.35, topo: "#14244A", base: "#4D6AA8", chao: ["#8EA2C8", "#C9D3E6"], estrelas: true, fundo: "#05070D" },
  fogo: { chave: "#FF9A52", ceu: "#7A2E18", forca: 1.25, vela: 0.5, topo: "#2A0F10", base: "#B4421E", chao: ["#D9A27A", "#F0D2B0"], estrelas: true, fundo: "#0D0503" },
  dia: { chave: "#FFF4E2", ceu: "#C9C2B2", forca: 2.1, vela: 0.25, topo: "#CFE0EA", base: "#F3EEE2", chao: ["#E8DDC2", "#F5EEDD"], fundo: "#110D09" },
  frio: { chave: "#D6E4F2", ceu: "#8A98A8", forca: 1.6, vela: 0.3, topo: "#9FB1C2", base: "#E4E9EE", chao: ["#D5DCE3", "#EEF1F4"], fundo: "#07090B" },
};

const vaivem = Easing.inOut(Easing.cubic);
const sobe = Easing.out(Easing.back(1.35));
const lerp3 = (a: number[], b: number[], u: number) => a.map((v, i) => v + (b[i] - v) * u) as [number, number, number];
const VIRA = 0.62; // segundos da virada de folha

/** Fagulhas (fogos, explosão): pontos que sobem e caem, sorteados por semente, contínuos no tempo. */
const Fagulhas: React.FC<{ t: number; t0: number; forca: number; cor: string; cx?: number; cy?: number; cz?: number }> = ({ t, t0, forca, cor, cx = 0, cy = 0.32, cz = 0.12 }) => {
  const n = 420;
  const pos = React.useMemo(() => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const rajada = Math.floor(i / 140);
      const tt = Math.max(0, t - t0 - rajada * 0.9);
      const ang = random(`fa${i}`) * Math.PI * 2;
      const el = random(`fe${i}`) * Math.PI - Math.PI / 2;
      const v = 0.12 + random(`fv${i}`) * 0.18;
      const ox = (rajada - 1) * 0.11;
      a[i * 3] = cx + ox + Math.cos(ang) * Math.cos(el) * v * tt;
      a[i * 3 + 1] = cy + 0.05 * rajada + Math.sin(el) * v * tt - 0.09 * tt * tt;
      a[i * 3 + 2] = cz + Math.sin(ang) * Math.cos(el) * v * tt * 0.5;
    }
    return a;
  }, [t, t0, cx, cy, cz]);
  if (forca <= 0 || t < t0) return null;
  return (
    <points key={t}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.006} color={cor} transparent opacity={forca} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
};

const Neve: React.FC<{ t: number; forca: number }> = ({ t, forca }) => {
  const n = 700;
  const pos = React.useMemo(() => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = 0.08 + random(`nv${i}`) * 0.12;
      a[i * 3] = (random(`nx${i}`) - 0.5) * 1.4 + Math.sin(t * 0.8 + i) * 0.02;
      a[i * 3 + 1] = 1.0 - ((random(`ny${i}`) * 1.0 + t * v) % 1.0);
      a[i * 3 + 2] = -0.2 + random(`nz${i}`) * 1.4;
    }
    return a;
  }, [t]);
  if (forca <= 0) return null;
  return (
    <points key={t}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.007} color="#FFFFFF" transparent opacity={0.85 * forca} sizeAttenuation depthWrite={false} />
    </points>
  );
};

type Tempos = { cenas: CenaTempo[]; agenda: Passo[]; qAbs: (k: number, palavra?: string) => number; fim: number };

const Cena: React.FC<{ t: number; cfg: ConfigPop; imgs: Record<string, HTMLImageElement>; tempos: Tempos }> = ({ t, cfg, imgs, tempos }) => {
  const { camera } = useThree();
  const { cenas, agenda, qAbs, fim } = tempos;
  const nome = (g: string) => cfg.substitutos?.[g] ?? g;

  // texturas: recorte de cada gravura, papéis de página por luz, mesa e capa
  const tx = React.useMemo(() => {
    const rec: Record<string, Rec> = {};
    Object.values(cfg.cenas).forEach((c) =>
      (c.pecas ?? []).forEach((p) => {
        const n = nome(p.g);
        if (!rec[n]) rec[n] = recorteGravura(imgs[`ilustracoes/mascaras/${n}.webp`], imgs[`ilustracoes/silhuetas/${n}.webp`]);
      }),
    );
    const paginas = {} as Record<Luz, { fundo: THREE.Texture; chao: THREE.Texture }>;
    (Object.keys(LUZES) as Luz[]).forEach((l) => {
      const L = LUZES[l];
      paginas[l] = { fundo: paginaCenario({ topo: L.topo, base: L.base, semente: `f-${l}`, estrelas: L.estrelas }), chao: paginaCenario({ topo: L.chao[0], base: L.chao[1], semente: `c-${l}`, chao: true }) };
    });
    return { rec, paginas, mesa: madeira(), capa: texturaCapa(imgs[cfg.capa]) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgs]);

  const f = t * FPS;
  // qual batida está em cena e a virada entre ela e a anterior
  let e = 0;
  agenda.forEach((p, j) => {
    if (f >= p.de) e = j;
  });
  // janela de cada passo da agenda: [de, ate) em quadros
  const jan = (j: number) => ({ k: agenda[j].k, de: agenda[j].de, ate: agenda[j + 1]?.de ?? fim });
  const J = jan(e);
  const JA = e > 0 ? jan(e - 1) : J;
  const k = J.k;
  const kAnt = JA.k;
  const t0 = J.de / FPS; // começo da virada que trouxe esta cena
  const vira = e > 0 ? rampa(t, t0, t0 + VIRA, vaivem) : 1;
  const cfgDe = (i: number) => cfg.cenas[cenas[i].id] ?? {};
  const atual = cfgDe(k);
  const anterior = cfgDe(kAnt);
  const tipo = cenas.find((c) => c.inicio <= f && f < c.inicio + c.dur)?.tipo ?? "";
  // palavra dita dentro da janela do passo (no gancho, a cena é vista antes da sua fala: aí não vale)
  const naJanela = (j: { k: number; de: number; ate: number }, palavra?: string) => {
    if (!palavra) return undefined;
    const q = qAbs(j.k, palavra);
    return q >= j.de && q < j.ate ? q / FPS : undefined;
  };

  // fecho: o livro fecha e fica de pé na batida "livro"
  const iLivro = cenas.findIndex((c) => c.tipo === "livro");
  const tLivro = iLivro >= 0 ? cenas[iLivro].inicio / FPS : 1e9;
  const fecha = rampa(t, tLivro - 0.2, tLivro + 0.8);
  const dePe = rampa(t, tLivro + 0.6, tLivro + 1.8, Easing.out(Easing.back(1.1)));

  // câmera: do enquadramento anterior (já no fim do seu passeio) ao atual, durante a virada
  const camDe = (c: CenaPop, u: number) => {
    const P = PRESETS[c.cam ?? "geral"];
    const alvo = c.alvo ?? P.alvo;
    return { pos: lerp3(P.pos, P.pos.map((v, i) => v + P.drift[i]), u), alvo: lerp3(alvo, alvo.map((v, i) => v + P.drift[i] * 0.3), u) };
  };
  const uAtual = interpolate(f, [J.de, J.ate], [0, 1], clamp);
  let cam = camDe(atual, uAtual * 0.85 + vira * 0.15 - 0.15);
  if (vira < 1) {
    const a = camDe(anterior, 1);
    cam = { pos: lerp3(a.pos, cam.pos, vira), alvo: lerp3(a.alvo, cam.alvo, vira) };
  }
  if (tipo === "livro" || tipo === "chamada") {
    const fechoPos: [number, number, number] = [0, 0.6, 1.95];
    const fechoAlvo: [number, number, number] = [0, 0.5, 0.5];
    const u = rampa(t, tLivro - 0.2, tLivro + 1.6, vaivem);
    cam = { pos: lerp3(cam.pos, fechoPos, u), alvo: lerp3(cam.alvo, fechoAlvo, u) };
  }
  // tremida (explosão, impacto): numa palavra marcada com "tremor:palavra"
  let treme = 0;
  (atual.efeitos ?? []).forEach((ef) => {
    const e = ef;
    if (e.startsWith("tremor:")) {
      const q = naJanela(J, e.slice(7));
      const tt = q === undefined ? -1 : t - q;
      if (tt > 0 && tt < 0.7) treme = (1 - tt / 0.7) * 0.012;
    }
  });
  camera.position.set(cam.pos[0] + Math.sin(t * 0.5) * 0.005 + Math.sin(t * 47) * treme, cam.pos[1] + Math.sin(t * 0.7) * 0.004 + Math.cos(t * 53) * treme, cam.pos[2]);
  camera.lookAt(cam.alvo[0], cam.alvo[1], cam.alvo[2]);

  // luz: mistura a do mundo anterior com a do atual durante a virada
  const La = LUZES[anterior.luz ?? "vela"];
  const Lb = LUZES[atual.luz ?? "vela"];
  const mix = (a: string, b: string) => new THREE.Color(a).lerp(new THREE.Color(b), vira);
  const forca = La.forca + (Lb.forca - La.forca) * vira;
  const chama = 0.85 + 0.1 * Math.sin(t * 11) + 0.05 * Math.sin(t * 23 + 1);
  // clarão: luz forte que começa em 0 e se apaga (palavra marcada com "clarao:palavra")
  let clarao = 0;
  (atual.efeitos ?? []).forEach((ef) => {
    const e = ef;
    if (e.startsWith("clarao:")) {
      const q = naJanela(J, e.slice(7));
      if (q !== undefined) clarao = Math.max(clarao, interpolate(t - q, [-0.04, 0.06, 0.9], [0, 1, 0], clamp));
    }
  });
  const fogo = (atual.luz === "fogo" ? vira : 0) + (anterior.luz === "fogo" && vira < 1 ? 1 - vira : 0);

  // peças: as da batida anterior deitam na primeira metade da virada; as novas sobem depois
  const pecasDe = (c: CenaPop, w: ReturnType<typeof jan>, u: (p: Peca, j: number) => number) =>
    (c.pecas ?? []).map((p, j) => {
      const r = tx.rec[nome(p.g)];
      if (!r) return null;
      const ua = interpolate(f, [w.de, w.ate], [0, 1], clamp);
      const x = p.anda ? p.anda[0] + (p.anda[1] - p.anda[0]) * ua : p.x ?? 0;
      const tremor = p.treme ? Math.sin(t * 40) * 0.003 : 0;
      return <PopUp key={`${w.de}-${j}`} rec={p.espelho ? { ...r, tex: espelhar(r.tex) } : r} x={x + tremor} z={p.z ?? 0.25} h={p.h ?? 0.18} u={u(p, j)} giro={p.giro ?? 0} />;
    });
  const sobeEm = (p: Peca, j: number, w: ReturnType<typeof jan>) => {
    const qp = naJanela(w, p.palavra);
    const ini = qp !== undefined ? Math.max(qp - 0.25, w.de / FPS + VIRA * 0.8) : w.de / FPS + (w.de === 0 ? -1 : VIRA * 0.8) + j * 0.09;
    const s = rampa(t, ini, ini + 0.8, sobe);
    const qs = naJanela(w, p.sai);
    const deita = qs !== undefined ? rampa(t, qs - 0.2, qs + 0.35) : 0;
    return s * (1 - deita);
  };

  const L = Lb;
  const pagAtual = tx.paginas[atual.luz ?? "vela"];
  const pagAnt = tx.paginas[anterior.luz ?? "vela"];
  const efeitos = atual.efeitos ?? [];
  const tFogos = efeitos.find((e) => e.startsWith("fagulhas"));
  return (
    <>
      <color attach="background" args={[mix(La.fundo, Lb.fundo)]} />
      <fogExp2 attach="fog" args={[mix(La.fundo, Lb.fundo), 0.4]} />
      <hemisphereLight args={[mix(La.ceu, Lb.ceu), "#2A1A10", 0.5 + clarao * 0.8]} />
      <directionalLight position={[-1.3, 1.9, 1.3]} color={mix(La.chave, Lb.chave)} intensity={forca + clarao * 2.5 + dePe * 1.0} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.004}>
        <orthographicCamera attach="shadow-camera" args={[-1.3, 1.3, 1.3, -1.3, 0.1, 6]} />
      </directionalLight>
      {/* luz de fogo por trás das gravuras (fogos, incêndio): bruxuleia */}
      <pointLight position={[0.05, 0.35, 0.05]} color="#FF7A30" intensity={fogo * (0.6 + 0.25 * Math.sin(t * 9) + 0.15 * Math.sin(t * 17))} distance={2.2} decay={2} />
      {/* a vela */}
      <group position={[-0.4, 0, 0.32]}>
        <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.055, 0.062, 0.016, 32]} />
          <meshStandardMaterial color="#B08A3E" metalness={0.85} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.1, 0]} castShadow>
          <cylinderGeometry args={[0.017, 0.019, 0.17, 24]} />
          <meshStandardMaterial color="#F1E6CC" roughness={0.6} emissive="#FFB060" emissiveIntensity={0.18 * chama} />
        </mesh>
        <mesh position={[0, 0.205, 0]} scale={[1, 1.9 + 0.2 * Math.sin(t * 13), 1]}>
          <sphereGeometry args={[0.011, 16, 16]} />
          <meshBasicMaterial color="#FFD9A0" />
        </mesh>
        <pointLight position={[0, 0.22, 0]} color="#FFB45E" intensity={(La.vela + (L.vela - La.vela) * vira) * chama} distance={3} decay={2} castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.002} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9, 9]} />
        <meshStandardMaterial map={tx.mesa} roughness={0.62} metalness={0.05} />
      </mesh>

      <Livro tampa={-8 + fecha * 98} dePe={dePe} baixo={vira < 1 ? pagAnt.chao : pagAtual.chao} fundo={pagAtual.fundo} capa={tx.capa} corCapa={cfg.corCapa}>
        {/* a folha que vira: a página de cima (fundo do mundo anterior) cai para a frente, como quem vira a página
            em direção ao leitor; o verso dela é o chão do mundo novo, e atrás aparece o fundo novo.
            As duas faces ficam viradas para a luz (de frente e por cima), então a folha nunca passa escura. */}
        {vira < 1 && fecha === 0 ? (
          <group position={[0, TOPO + 0.0012, 0]} rotation={[-(1 - vira) * 97.6 * GRAU, 0, 0]}>
            <mesh position={[0, 0.0004 + Math.sin(vira * Math.PI) * 0.012, D / 2 - 0.004]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[W, D - 0.008]} />
              <meshStandardMaterial map={pagAtual.chao} roughness={0.95} side={THREE.FrontSide} emissive="#FFFFFF" emissiveMap={pagAtual.chao} emissiveIntensity={0.6 * Math.sin(vira * Math.PI)} />
            </mesh>
            <mesh position={[0, -0.0004 + Math.sin(vira * Math.PI) * 0.012, D / 2 - 0.004]} rotation={[Math.PI / 2, 0, Math.PI]} castShadow receiveShadow>
              <planeGeometry args={[W, D - 0.008]} />
              <meshStandardMaterial map={pagAnt.fundo} roughness={0.9} side={THREE.FrontSide} emissive="#FFFFFF" emissiveMap={pagAnt.fundo} emissiveIntensity={0.6 * Math.sin(vira * Math.PI)} />
            </mesh>
          </group>
        ) : null}
        {fecha < 1 ? (
          <>
            {vira < 0.55 && e > 0 ? pecasDe(anterior, JA, (p, j) => (1 - rampa(vira, 0, 0.5)) * sobeEm(p, j, { ...JA, ate: J.de })) : null}
            {pecasDe(atual, J, (p, j) => sobeEm(p, j, J) * (1 - fecha))}
          </>
        ) : null}
      </Livro>
      <Neve t={t} forca={efeitos.includes("neve") ? Math.min(vira, 1) : 0} />
      {tFogos ? <Fagulhas t={t} t0={naJanela(J, tFogos.split(":")[1]) ?? t0 + VIRA} forca={vira} cor={tFogos.split(":")[2] ?? "#FFD38A"} /> : null}
    </>
  );
};

const cacheEspelho = new WeakMap<THREE.Texture, THREE.Texture>();
const espelhar = (tex: THREE.Texture) => {
  let m = cacheEspelho.get(tex);
  if (!m) {
    m = tex.clone();
    m.wrapS = THREE.RepeatWrapping;
    m.repeat.x = -1;
    m.offset.x = 1;
    m.needsUpdate = true;
    cacheEspelho.set(tex, m);
  }
  return m;
};

/** O palco inteiro: canvas 3D, frases da cena e sons de folha. A narração, a trilha e a legenda ficam no Documentario. */
export const PalcoPop: React.FC<{ doc: string; cenas: CenaTempo[]; agenda: Passo[]; qAbs: (k: number, palavra?: string) => number; fim: number; gancho: number }> = ({ doc, cenas, agenda, qAbs, fim, gancho }) => {
  const cfg = POP[doc];
  const f = useCurrentFrame();
  const t = f / FPS;
  const { width, height } = useVideoConfig();
  const nome = (g: string) => cfg.substitutos?.[g] ?? g;
  const arquivos = React.useMemo(() => {
    const s = new Set<string>([cfg.capa]);
    Object.values(cfg.cenas).forEach((c) => (c.pecas ?? []).forEach((p) => [`ilustracoes/mascaras/${nome(p.g)}.webp`, `ilustracoes/silhuetas/${nome(p.g)}.webp`].forEach((a) => s.add(a))));
    return [...s];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc]);
  const imgs = useImagens(arquivos);
  const iLivro = cenas.findIndex((c) => c.tipo === "livro");
  const iCham = cenas.findIndex((c) => c.tipo === "chamada");
  const tLivro = iLivro >= 0 ? cenas[iLivro].inicio / FPS : 1e9;
  const tCham = iCham >= 0 ? cenas[iCham].inicio / FPS : 1e9;
  const seg = (i: number, palavra?: string) => (palavra ? qAbs(i, palavra) : cenas[i].inicio) / FPS;
  return (
    <AbsoluteFill style={{ background: "#0B0806" }}>
      {imgs ? (
        <ThreeCanvas width={width} height={height} shadows camera={{ fov: 40, near: 0.05, far: 30 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.15 }}>
          <Cena t={t} cfg={cfg} imgs={imgs} tempos={{ cenas, agenda, qAbs, fim }} />
        </ThreeCanvas>
      ) : null}
      {/* frases e números da cena (terço de cima, longe da legenda) */}
      {cenas.map((c, i) => {
        const cc = cfg.cenas[c.id];
        if (!cc || f < gancho || f < c.inicio - 6 || f >= c.inicio + c.dur) return null;
        const fim_ = (c.inicio + c.dur) / FPS - 0.05;
        return (
          <React.Fragment key={c.id}>
            {[cc.frase, cc.frase2].map((fr, j) =>
              fr ? (
                <Frase key={j} t={t} de={seg(i, fr.palavra) - 0.1} ate={fr.ate ? seg(i, fr.ate) : fim_} y={fr.y ?? 250} tam={fr.tam ?? 96} italico={fr.italico} cor={fr.cor ?? "#F4EBD7"}>
                  {fr.l2 ? `${fr.l1}\n${fr.l2}` : fr.l1}
                </Frase>
              ) : null,
            )}
            {cc.ano ? <Ano t={t} de={cc.ano.de} ate={cc.ano.ate} t0={seg(i, cc.ano.palavra)} t1={seg(i, cc.ano.palavraFim)} entra={seg(i) + 0.1} sai={fim_} y={220} rotulo={(a) => (a < cc.ano!.ate ? cc.ano!.rotulo[0] : cc.ano!.rotulo[1])} /> : null}
          </React.Fragment>
        );
      })}
      {/* fecho: o título sobre o livro de pé, depois a chamada */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 170, textAlign: "center", opacity: interpolate(t, [tLivro + 1.2, tLivro + 1.8, tCham - 0.2, tCham + 0.2], [0, 1, 1, 0], clamp) }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.26em", color: COR.douradoClaro, textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>{cfg.selo.linha1}</div>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 112, lineHeight: 1.02, color: "#F4EBD7", marginTop: 10, whiteSpace: "pre-line", textShadow: "0 6px 40px rgba(0,0,0,0.8)" }}>{cfg.selo.titulo}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 44, color: COR.douradoClaro, marginTop: 14, textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>{cfg.selo.linha2}</div>
      </div>
      <Chamada t={t} t0={tCham} fim={fim / FPS} c={cfg.chamada} />
      {/* som de folha em cada virada */}
      {agenda.map((p, j) => (j > 0 ? <Som key={j} arquivo={j % 2 ? "audio/sfx/papel/bookFlip1.ogg" : "audio/sfx/papel/bookFlip3.ogg"} em={p.de} volume={0.32} /> : null))}
      {iLivro >= 0 ? <Som arquivo="audio/sfx/papel/bookClose.ogg" em={Math.round((tLivro + 0.5) * FPS)} volume={0.55} /> : null}
      {iLivro >= 0 ? <Som arquivo="audio/sfx/papel/bookPlace1.ogg" em={Math.round((tLivro + 1.6) * FPS)} volume={0.4} /> : null}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 66% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5))", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

const Chamada: React.FC<{ t: number; t0: number; fim: number; c: ConfigPop["chamada"] }> = ({ t, t0, fim, c }) => {
  const u = interpolate(t, [t0 - 0.1, t0 + 0.5], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const o = u * interpolate(t, [fim - 0.4, fim], [1, 0], clamp);
  if (o <= 0) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", opacity: o, transform: `translateY(${(1 - u) * -50}px)` }}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 56, letterSpacing: "0.22em", color: "#F4EBD7", textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>{c.topo}</div>
      <div style={{ display: "inline-block", marginTop: 12, padding: "6px 48px 14px", background: c.cor ?? "#08271D", borderRadius: 14, transform: `scale(${1 + 0.03 * Math.sin((t - t0) * 6)}) rotate(-2deg)`, boxShadow: "0 18px 50px rgba(0,0,0,0.6), inset 0 0 0 3px rgba(215,165,91,0.75)" }}>
        <span style={{ fontFamily: TITULO, fontWeight: 700, fontSize: c.palavra.length > 12 ? 92 : 140, lineHeight: 1, color: COR.douradoClaro, letterSpacing: "0.04em" }}>{c.palavra}</span>
      </div>
      <div style={{ marginTop: 22, fontFamily: TEXTO, fontSize: 46, color: "#F4EBD7", textShadow: "0 3px 20px rgba(0,0,0,0.9)" }}>{c.linha}</div>
    </div>
  );
};
