import React, { useContext } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { Poeira } from "../doc/efeitos";
import { SFX } from "../doc/som";
import { TEXTO, TITULO, clamp } from "../doc/tema";
import type { PropsCena } from "./Documentario";
import { CenaChamada, CenaLivro } from "./cenasPelotao2";
import { Escrita, Figura, Folha, PAPEL, prog, suave, tremida } from "./papel";
import { SemSom, Som } from "./som";

// Episódio: o prisioneiro da estepe (O Peregrino Encantado, caps. V a IX, na tradução de Otávio Serra).
// Tudo o que se conta está no próprio livro (docs/fontes.md › O Peregrino Encantado). Identidade:
// estepe de areia ocre ao entardecer e noite índigo; figuras em recorte do kit (papel.tsx);
// fogos de artifício em partículas. Conteúdo entre y=250 e y=1380 (a legenda fica em 1440).

const W = 1080;
const H = 1920;
const C = { areia: "#B88A4E", areiaEsc: "#7A5A33", areiaLonge: "#9C7444", ceuDia1: "#2B2F4A", ceuDia2: "#C98B4C", ceuNoite1: "#0C1030", ceuNoite2: "#2A3170", tenda: "#141016", tendaClara: "#2A2128", recorte: "#0B0A0E", fogo: "#F2A541", creme: "#EFE6D2" } as const;
const sombra = "0 3px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)";
const S = {
  estouro: "audio/sfx/sint/estouro.wav",
  estalo: "audio/sfx/sint/estalo.wav",
  assobio: "audio/sfx/sint/assobio.wav",
  vento: "audio/sfx/doc/vento.ogg",
  pena: "audio/sfx/doc/pena.ogg",
  passo: (k: number) => `audio/sfx/passos/footstep_concrete_00${k % 3}.ogg`,
  pano: "audio/sfx/papel/cloth1.ogg",
  tampa: "audio/sfx/madeira/creak2.ogg",
  coracao: "audio/sfx/doc/coracao.ogg",
} as const;

const Svg: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible", ...style }}>
    {children}
  </svg>
);

/** Câmera contínua (um movimento por cena). */
const Cam: React.FC<{ dur: number; de?: number; ate?: number; dx?: number; dy?: number; children: React.ReactNode }> = ({ dur, de = 1.0, ate = 1.08, dx = 0, dy = 0, children }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: suave });
  // amplia o movimento: a câmera anda o dobro do pedido e nunca para
  de = 1 + (de - 1) * 1.6;
  ate = 1 + (ate - 1) * 1.6;
  dx = (dx || 50) * 1.8;
  dy = dy * 1.5;
  return <AbsoluteFill style={{ transform: `translate(${dx * (u - 0.5)}px, ${dy * (u - 0.5)}px) scale(${de + (ate - de) * u})`, transformOrigin: "50% 35%" }}>{children}</AbsoluteFill>;
};

/** Corte seco de enquadramento: a cada quadro de `cortes`, a imagem salta para mais perto (texto fica fora). */
const Zoom: React.FC<{ cortes?: number[]; origem?: string; passo?: number; children: React.ReactNode }> = ({ cortes = [], origem = "50% 70%", passo = 0.32, children }) => {
  const f = useCurrentFrame();
  const k = cortes.filter((c) => c > 4 && f >= c).length;
  const dx = k === 0 ? 0 : k % 2 ? -36 : 30;
  return <AbsoluteFill style={{ transform: `translateX(${dx}px) scale(${1 + passo * k})`, transformOrigin: origem }}>{children}</AbsoluteFill>;
};

const Entra: React.FC<{ em: number; children: React.ReactNode; dur?: number; style?: React.CSSProperties }> = ({ em, children, dur = 14, style }) => {
  const f = useCurrentFrame();
  if (useContext(SemSom)) return null; // sob a frase do gancho, o texto da cena não aparece
  const u = prog(f, em, em + dur);
  return <div style={{ opacity: u, transform: `translateY(${(1 - u) * 22}px)`, filter: `blur(${(1 - u) * 6}px)`, ...style }}>{children}</div>;
};

/** Rótulo em versaletes no topo. */
const Rotulo: React.FC<{ texto: string; em?: number; y?: number; cor?: string; tamanho?: number }> = ({ texto, em = 0, y = 270, cor = C.creme, tamanho = 34 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: tamanho, letterSpacing: "0.28em", color: cor, textAlign: "center", padding: "0 70px", textShadow: sombra }}>{texto}</div>
    </Entra>
  </AbsoluteFill>
);

/** Frase grande em duas linhas, a segunda em itálico dourado. */
const Frase: React.FC<{ l1: string; l2?: string; em?: number; y?: number; tamanho?: number }> = ({ l1, l2, em = 0, y = 300, tamanho = 96 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: tamanho, lineHeight: 1.04, color: C.creme, textAlign: "center", textShadow: sombra }}>{l1}</div>
    </Entra>
    {l2 ? (
      <Entra em={em + 8}>
        <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: tamanho, lineHeight: 1.04, color: C.fogo, textAlign: "center", textShadow: sombra }}>{l2}</div>
      </Entra>
    ) : null}
  </AbsoluteFill>
);

// ---------------------------------------------------------------- a estepe em recorte
/** Faixa de terreno ondulado (recorte), de y até o pé do quadro. */
const Duna: React.FC<{ y: number; cor: string; semente: string; amp?: number; freq?: number }> = ({ y, cor, semente, amp = 22, freq = 0.004 }) => {
  let d = `M-300,${y}`;
  const fase = random(semente) * 6;
  for (let x = -300; x <= 1380; x += 30) d += ` L${x},${(y + Math.sin(x * freq + fase) * amp + Math.sin(x * freq * 3.1 + fase * 2) * amp * 0.25).toFixed(1)}`;
  d += ` L1380,${H + 300} L-300,${H + 300} Z`;
  return <path d={d} fill={cor} />;
};

/** Capim-pena da estepe: tufos finos que ondulam com o vento. */
const Capim: React.FC<{ y: number; n?: number; cor: string; semente: string; alto?: number }> = ({ y, n = 60, cor, semente, alto = 40 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = -60 + random(`${semente}x${i}`) * 1200;
        const h = alto * (0.5 + random(`${semente}h${i}`));
        const v = Math.sin(f / 18 + x * 0.01) * 8;
        return <path key={i} d={`M${x},${y} q${v * 0.5},${-h * 0.6} ${v},${-h} M${x + 4},${y} q${v * 0.4 + 3},${-h * 0.5} ${v + 7},${-h * 0.8}`} stroke={cor} strokeWidth={2.2} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Tenda (iurta) em recorte: parede de treliça, cúpula de feltro, porta de pano. luz = porta acesa 0..1. */
const Iurta: React.FC<{ x: number; y: number; s?: number; cor?: string; luz?: number }> = ({ x, y, s = 1, cor = C.tenda, luz = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-120,0 L-120,-70 C-118,-82 -100,-92 -70,-110 C-40,-128 -10,-134 0,-134 C10,-134 40,-128 70,-110 C100,-92 118,-82 120,-70 L120,0 Z" fill={cor} />
    {/* faixas de corda em volta do feltro */}
    <path d="M-120,-52 C-60,-44 60,-44 120,-52 M-104,-88 C-50,-96 50,-96 104,-88" stroke={C.tendaClara} strokeWidth={3} fill="none" />
    {/* coroa de fumaça no topo */}
    <rect x={-14} y={-142} width={28} height={10} fill={cor} />
    {/* porta */}
    <path d="M-22,0 L-22,-58 L22,-58 L22,0 Z" fill={luz > 0 ? `rgba(242,165,65,${0.25 + 0.6 * luz})` : C.tendaClara} />
  </g>
);

/** Céu: entardecer (t=0) ou noite (t=1), com estrelas que acendem. */
const Ceu: React.FC<{ noite?: number; estrelas?: number; semente?: string }> = ({ noite = 0, estrelas = 0, semente = "ceu" }) => {
  const mix = (a: string, b: string) => {
    const pa = parseInt(a.slice(1), 16);
    const pb = parseInt(b.slice(1), 16);
    const c = [16, 8, 0].map((sh) => Math.round(((pa >> sh) & 255) * (1 - noite) + ((pb >> sh) & 255) * noite));
    return `rgb(${c.join(",")})`;
  };
  return (
    <AbsoluteFill style={{ inset: -120, width: "auto", height: "auto", background: `linear-gradient(180deg, ${mix(C.ceuDia1, C.ceuNoite1)} 0%, ${mix("#6E5A6A", C.ceuNoite2)} 48%, ${mix(C.ceuDia2, "#45487E")} 72%, ${mix("#E2B06C", "#5A5A8A")} 100%)` }}>
      {estrelas > 0 ? (
        <Svg>
          {Array.from({ length: 90 }, (_, i) => (
            <circle key={i} cx={random(`${semente}e${i}`) * W} cy={120 + random(`${semente}f${i}`) * 900} r={0.8 + random(`${semente}r${i}`) * 1.8} fill="#F4EFE0" opacity={estrelas * (0.35 + random(`${semente}o${i}`) * 0.6)} />
          ))}
        </Svg>
      ) : null}
    </AbsoluteFill>
  );
};

/** Paisagem base: céu, dunas em três planos, acampamento opcional. */
const Estepe: React.FC<{ cortes?: number[]; noite?: number; estrelas?: number; tendas?: boolean; luz?: number; horizonte?: number; semente?: string; children?: React.ReactNode }> = ({ cortes = [], noite = 0, estrelas = 0, tendas = false, luz = 0, horizonte = 1080, semente = "est", children }) => {
  const esc = (k: number) => `rgba(10,12,40,${0.2 + noite * 0.35 - k * 0.08})`;
  return (
    <Zoom cortes={cortes}>
      <Ceu noite={noite} estrelas={estrelas} semente={semente} />
      <Svg>
        <Duna y={horizonte} cor={C.areiaLonge} semente={`${semente}1`} amp={14} />
        <Duna y={horizonte} cor={esc(0)} semente={`${semente}1`} amp={14} />
        {tendas ? (
          <g>
            <Iurta x={250} y={horizonte + 30} s={0.6} luz={luz} />
            <Iurta x={430} y={horizonte + 18} s={0.45} luz={luz * 0.7} />
            <Iurta x={780} y={horizonte + 40} s={0.75} luz={luz} />
          </g>
        ) : null}
        <Duna y={horizonte + 120} cor={C.areia} semente={`${semente}2`} amp={26} />
        <Duna y={horizonte + 120} cor={esc(1)} semente={`${semente}2`} amp={26} />
        <Capim y={horizonte + 150} cor={noite > 0.5 ? "#151626" : "#5A4024"} semente={`${semente}c`} />
        <Duna y={horizonte + 300} cor={C.areiaEsc} semente={`${semente}3`} amp={30} />
        <Duna y={horizonte + 300} cor={esc(2)} semente={`${semente}3`} amp={30} />
      </Svg>
      {children}
    </Zoom>
  );
};

/** Chicote: corda curva saindo da mão (x,y), estala em `em` (anima a curva). */
const Chicote: React.FC<{ x: number; y: number; em: number; sentido: 1 | -1; cor?: string }> = ({ x, y, em, sentido, cor = C.recorte }) => {
  const f = useCurrentFrame();
  const u = interpolate(f - em, [-10, 0, 8], [0, 1, 0.2], clamp);
  const ex = x + sentido * (90 + 160 * u);
  const ey = y - 120 + 160 * u;
  return <path d={`M${x},${y} Q${x + sentido * 60},${y - 150 * (1 - u)} ${ex},${ey}`} stroke={cor} strokeWidth={5} fill="none" strokeLinecap="round" />;
};

// ---------------------------------------------------------------- fogos de artifício
/** Um foguete sobe de (x0, chão) até (x,y) e explode em `em` (quadro relativo), na cor dada. */
const Foguete: React.FC<{ x: number; y: number; em: number; cor: string; semente: string; raio?: number; chao?: number }> = ({ x, y, em, cor, semente, raio = 260, chao = 1180 }) => {
  const f = useCurrentFrame();
  const sobe = 16;
  const d = f - em;
  if (d < -sobe) return null;
  if (d < 0) {
    const u = (d + sobe) / sobe;
    const yy = chao + (y - chao) * Easing.out(Easing.quad)(u);
    return (
      <g>
        <line x1={x} y1={yy} x2={x} y2={yy + 60} stroke={cor} strokeWidth={4} opacity={0.8} strokeLinecap="round" />
        <circle cx={x} cy={yy} r={6} fill="#FFF3D0" />
      </g>
    );
  }
  const n = 46;
  const u = Easing.out(Easing.cubic)(Math.min(1, d / 34));
  const apaga = interpolate(d, [20, 60], [1, 0], clamp);
  if (apaga <= 0) return null;
  return (
    <g opacity={apaga}>
      {d < 6 ? <circle cx={x} cy={y} r={raio * 0.5 * (1 - d / 6)} fill="#FFF3D0" opacity={0.7} /> : null}
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`${semente}${i}`) * 0.2;
        const r = raio * u * (0.75 + random(`${semente}r${i}`) * 0.35);
        const cai = d * d * 0.03;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r + cai;
        const qx = x + Math.cos(a) * r * 0.82;
        const qy = y + Math.sin(a) * r * 0.82 + cai * 0.9;
        return <line key={i} x1={qx} y1={qy} x2={px} y2={py} stroke={cor} strokeWidth={4.5} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** Clarão da explosão no céu (só decai). */
const LuzFogo: React.FC<{ em: number; cor: string; forca?: number }> = ({ em, cor, forca = 0.4 }) => {
  const f = useCurrentFrame();
  const o = f < em ? 0 : interpolate(f, [em, em + 24], [forca, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: cor, opacity: o, mixBlendMode: "screen" }} /> : null;
};

// ================================================================ cenas
/** 1. O duelo de chicote, ao entardecer. */
const CenaDuelo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tMata = q("mata");
  const tFoge = q("foge");
  const cai = prog(f, tMata + 10, tMata + 30, Easing.in(Easing.quad));
  const golpes = [12, 34, 56, 78].filter((g) => g < tMata + 6);
  return (
    <Cam dur={dur} de={1.0} ate={1.1}>
      <Estepe horizonte={1060} semente="duelo" cortes={[q("mata"), q("foge")]}>
        <Svg>
          {/* Iván, à esquerda */}
          <Figura x={380} y={1300} h={330} pose="casaco" sentido={1} balanco={0.6} semente="ivan" />
          {golpes.map((g) => (
            <Chicote key={`a${g}`} x={460} y={1100} em={g} sentido={1} />
          ))}
          {/* o tártaro, à direita: tomba depois do último golpe */}
          <g transform={`rotate(${cai * 78}, 700, 1300)`} opacity={1 - prog(f, tFoge, tFoge + 20) * 0.6}>
            <Figura x={700} y={1300} h={340} pose="pe" sentido={-1} cor="#1A0F0C" balanco={0.8} semente="tartaro" />
          </g>
          {golpes.map((g) => (
            <Chicote key={`b${g}`} x={620} y={1100} em={g + 11} sentido={-1} cor="#1A0F0C" />
          ))}
        </Svg>
        {golpes.map((g) => (
          <React.Fragment key={g}>
            <Som arquivo={S.estalo} em={g} volume={0.7} />
            <Som arquivo={S.estalo} em={g + 11} volume={0.55} />
          </React.Fragment>
        ))}
        <Som arquivo={S.vento} em={0} volume={0.4} />
      </Estepe>
      <Rotulo texto="RÚSSIA · SÉCULO XIX" y={280} />
      <Frase l1="Um duelo" l2="de chicote" em={8} y={360} tamanho={104} />
    </Cam>
  );
};

/** 2. "Seja nosso amigo, Iván": o acampamento em volta do fogo. */
const CenaAmigo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const chama = 1 + Math.sin(f / 3) * 0.08 + Math.sin(f / 7) * 0.06;
  return (
    <Cam dur={dur} de={1.08} ate={1.0}>
      <Estepe horizonte={1000} noite={0.55} estrelas={0.4} tendas luz={0.6} semente="amigo" cortes={[q("seja")]}>
        <Svg>
          {/* fogueira */}
          <ellipse cx={540} cy={1280} rx={160 * chama} ry={40} fill="rgba(242,165,65,0.25)" />
          <path d={`M500,1280 Q520,${1200 - 30 * chama} 540,${1150 - 40 * chama} Q560,${1200 - 30 * chama} 580,1280 Z`} fill={C.fogo} />
          <path d={`M520,1280 Q535,${1230 - 20 * chama} 540,${1205 - 25 * chama} Q548,${1230 - 20 * chama} 560,1280 Z`} fill="#FFE2A0" />
          {[200, 330, 760, 880].map((x, i) => (
            <Figura key={x} x={x} y={1320} h={260 + (i % 2) * 20} pose="pe" sentido={x < 540 ? 1 : -1} cor="#100B0C" balanco={0.7} semente={`t${i}`} />
          ))}
          <Figura x={470} y={1340} h={290} pose="casaco" sentido={1} balanco={0.5} semente="ivan2" />
        </Svg>
      </Estepe>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 330 }}>
        <Entra em={Math.max(0, q("seja") - 4)}>
          <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 92, lineHeight: 1.05, color: C.creme, textAlign: "center", textShadow: sombra }}>“Seja nosso</div>
          <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 92, lineHeight: 1.05, color: C.fogo, textAlign: "center", textShadow: sombra }}>amigo, Iván”</div>
        </Entra>
      </AbsoluteFill>
    </Cam>
  );
};

/** 3. A fuga: ele corre de noite; os cavaleiros (silhuetas) surgem atrás. */
const CenaFuga: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPego = q("pego");
  const x = interpolate(f, [0, tPego], [260, 640], clamp);
  const perseg = interpolate(f, [Math.max(0, tPego - 30), tPego], [-260, 440], { ...clamp, easing: Easing.out(Easing.cubic) });
  const passos = Array.from({ length: Math.ceil(tPego / 9) }, (_, k) => k * 9);
  return (
    <Cam dur={dur} de={1.0} ate={1.06} dx={-40}>
      <Estepe horizonte={1040} noite={0.85} estrelas={0.8} semente="fuga" cortes={[q("pego")]}>
        <Svg>
          <g transform={`translate(${tremida(f, tPego, 10).x},${tremida(f, tPego, 10).y})`}>
            <Figura x={x} y={1310} h={300} pose="casaco" sentido={1} inclina={f < tPego ? 8 : -6} semente="ivan3" />
            {[0, 1, 2].map((k) => (
              <Figura key={k} x={perseg - k * 120} y={1310} h={310} pose="pe" sentido={1} cor="#07060A" inclina={10} semente={`p${k}`} />
            ))}
          </g>
        </Svg>
        {passos.map((p, k) => (
          <Som key={p} arquivo={S.passo(k)} em={p} volume={0.35} />
        ))}
        <Som arquivo={SFX.sopro} em={tPego - 4} volume={0.4} />
      </Estepe>
      <Frase l1="Ele tenta fugir." l2={f >= tPego - 2 ? "E é pego." : undefined} em={4} y={330} tamanho={96} />
    </Cam>
  );
};

/** 4. A crina: as palavras dele escritas num papel; fios de crina caem abaixo do papel. */
const CenaCrina: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tCrina = q("crina");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 42%, #2A2019, #0E0A08 80%)" }}>
      <Cam dur={dur} de={1.0} ate={1.07}>
        {/* papel no meio do quadro (o topo fica livre para a frase do gancho) */}
        <div style={{ position: "absolute", left: 110, top: 720, width: 860, height: 470, transform: "rotate(-1.5deg)" }}>
          <Folha style={{ inset: 0 }} cor={PAPEL.claro} borda={0.4} />
          <div style={{ position: "absolute", left: 50, top: 30, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.26em", color: "#6E5A3E" }}>NAS PALAVRAS DELE</div>
          <Escrita
            linhas={["“um artista deles, num minutinho só,", "cortou a pelinha das minhas solas", "e derramou ali dentro", "crina de cavalo picada”"]}
            inicio={Math.max(4, q("artista") - 4)}
            fim={tCrina + 16}
            style={{ position: "absolute", left: 50, top: 92, fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, lineHeight: 1.45, width: 780 }}
          />
        </div>
        {/* fios de crina caindo abaixo do papel (nunca por cima do texto) */}
        <Svg>
          {Array.from({ length: 40 }, (_, i) => {
            const t0 = tCrina - 6 + random(`cr${i}`) * 26;
            const u = prog(f, t0, t0 + 50, Easing.out(Easing.quad));
            if (u <= 0) return null;
            const x = 180 + random(`cx${i}`) * 720;
            const y = 1205 + u * (90 + random(`cy${i}`) * 60);
            const a = (random(`ca${i}`) - 0.5) * 1.6 + Math.sin(f / 12 + i) * 0.15;
            const l = 40 + random(`cl${i}`) * 60;
            return <path key={i} d={`M${x},${y} q${Math.cos(a) * l * 0.5},${Math.sin(a) * l * 0.5 - 12} ${Math.cos(a) * l},${Math.sin(a) * l}`} stroke="#1A120C" strokeWidth={2} fill="none" opacity={0.85} />;
          })}
        </Svg>
      </Cam>
      <Som arquivo={S.pena} em={Math.max(4, q("artista") - 4)} volume={0.5} />
      <Som arquivo={S.coracao} em={tCrina} volume={0.5} />
    </AbsoluteFill>
  );
};

/** 5. De gatinhas: ele tenta ficar de pé e cai; depois avança curvado, rente ao chão. */
const CenaGatinhas: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tEspeta = q("espeta");
  const cai = prog(f, tEspeta, tEspeta + 8, Easing.in(Easing.quad));
  const tGat = q("gatinhas");
  const x = interpolate(f, [tGat, dur], [460, 600], clamp);
  return (
    <Cam dur={dur} de={1.04} ate={1.0}>
      <Estepe horizonte={1000} noite={0.25} semente="gat" cortes={[tGat]}>
        <Svg>
          <g transform={`translate(${tremida(f, tEspeta, 12).x},${tremida(f, tEspeta, 12).y})`}>
            {f < tGat ? (
              <g transform={`rotate(${cai * -64}, 520, 1320)`}>
                <Figura x={520} y={1320} h={320} pose="casaco" sentido={1} semente="ivan4" />
              </g>
            ) : (
              // rente ao chão: o corpo inclinado quase na horizontal, avançando aos poucos
              <g transform={`rotate(-62, ${x}, 1330)`}>
                <Figura x={x} y={1330} h={230} pose="casaco" sentido={1} semente="ivan5" balanco={0.9} />
              </g>
            )}
          </g>
        </Svg>
        <Som arquivo={SFX.sopro} em={tEspeta} volume={0.4} />
        <Som arquivo={S.pano} em={tGat} volume={0.5} />
      </Estepe>
      <Frase l1="cada passo" l2="espeta a carne viva" em={Math.max(0, tEspeta - 10)} y={320} tamanho={88} />
    </Cam>
  );
};

/** 6. Dez anos: o contador de idade sobre o acampamento, as estações passando (neve e capim). */
const CenaDez: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t0 = Math.max(6, q("vinte") - 4);
  const t1 = Math.max(t0 + 20, q("trinta") + 6);
  const idade = Math.round(interpolate(f, [t0, t1], [23, 34], { ...clamp, easing: Easing.inOut(Easing.cubic) }));
  const inverno = (Math.sin(interpolate(f, [t0, t1], [0, Math.PI * 10], clamp)) + 1) / 2;
  return (
    <Cam dur={dur} de={1.0} ate={1.05}>
      <Estepe horizonte={1040} noite={0.3 + inverno * 0.3} tendas luz={0.3} semente="dez" cortes={[q("vinte"), q("trinta")]}>
        <AbsoluteFill style={{ background: "#E8E6E0", opacity: inverno * 0.18, mixBlendMode: "screen" }} />
        <Poeira n={70} semente="dez-neve" cor="#F4F1E8" forca={inverno} deriva={f * 4} />
        <Som arquivo={S.vento} em={0} volume={0.45} />
      </Estepe>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 290 }}>
        <Entra em={0}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.3em", color: C.creme, textShadow: sombra }}>DEZ ANOS NA ESTEPE</div>
        </Entra>
        <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 300, lineHeight: 1, color: C.fogo, textShadow: sombra, marginTop: 20 }}>{idade}</div>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, color: C.creme, textShadow: sombra }}>anos de idade</div>
      </AbsoluteFill>
    </Cam>
  );
};

/** 7. O laço: noite parada; uma faísca sobe, e o céu começa a acender. */
const CenaLaco: React.FC<PropsCena> = ({ dur, q }) => {
  const tFogo = q("fogo");
  return (
    <Cam dur={dur} de={1.0} ate={1.08}>
      <Estepe horizonte={1060} noite={1} estrelas={1} tendas semente="laco" cortes={[q("noite"), q("deus")]}>
        <LuzFogo em={tFogo + 4} cor="#E8503A" forca={0.3} />
        <Som arquivo={S.assobio} em={tFogo - 12} volume={0.5} />
        <Som arquivo={S.estouro} em={tFogo + 4} volume={0.6} />
      </Estepe>
      <Svg>
        <Foguete x={620} y={780} em={tFogo + 4} cor="#E8503A" semente="l1" raio={220} />
      </Svg>
      <Frase l1="o céu da estepe" l2="pega fogo" em={Math.max(0, tFogo - 12)} y={300} tamanho={96} />
    </Cam>
  );
};

/** 8. Talafá: dois forasteiros chegam ao acampamento com uma caixa. */
const CenaTalafa: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, Math.min(dur, 90)], [1180, 720], { ...clamp, easing: Easing.out(Easing.cubic) });
  const tNome = q("talafa");
  return (
    <Cam dur={dur} de={1.0} ate={1.07} dx={30}>
      <Estepe horizonte={1040} noite={0.6} estrelas={0.5} tendas luz={0.5} semente="talafa" cortes={[tNome, q("fogo")]}>
        <Svg>
          <Figura x={x} y={1310} h={320} pose="pe" sentido={-1} cor="#3A0E0B" balanco={0.5} semente="hiva1" />
          <Figura x={x + 150} y={1310} h={300} pose="pe" sentido={-1} cor="#0A0A10" balanco={0.5} semente="hiva2" />
          {/* a caixa nas costas do segundo */}
          <rect x={x + 120} y={1100} width={70} height={56} fill="#2A1A10" stroke="#120A06" strokeWidth={4} />
          <Figura x={240} y={1320} h={290} pose="pe" sentido={1} cor="#100B0C" semente="t9" />
        </Svg>
        {[0, 9, 18, 27, 36, 45].map((p, k) => (
          <Som key={p} arquivo={S.passo(k)} em={p} volume={0.3} />
        ))}
      </Estepe>
      <Rotulo texto="UM DEUS QUE MANDA O PRÓPRIO FOGO" y={290} em={4} tamanho={30} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 370 }}>
        <Entra em={Math.max(0, tNome - 4)}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 170, letterSpacing: "0.06em", color: C.fogo, textShadow: sombra }}>TALAFÁ</div>
        </Entra>
      </AbsoluteFill>
    </Cam>
  );
};

/** 9. Os fogos: vermelho, amarelo, azul. */
const CenaFogos: React.FC<PropsCena> = ({ dur, q }) => {
  const tV = q("vermelho");
  const tA = q("amarelo");
  const tZ = q("azul");
  const fogos = [
    { x: 380, y: 560, em: Math.max(10, tV), cor: "#E8503A" },
    { x: 720, y: 480, em: Math.max(22, tV + 14), cor: "#D6402C" },
    { x: 560, y: 640, em: tA, cor: "#F2C341" },
    { x: 300, y: 450, em: tA + 10, cor: "#F7D865" },
    { x: 640, y: 420, em: tZ, cor: "#5A8FE0" },
    { x: 820, y: 620, em: tZ + 8, cor: "#7FB2F0" },
  ];
  return (
    <Cam dur={dur} de={1.06} ate={1.0}>
      <Estepe horizonte={1080} noite={1} estrelas={0.6} tendas semente="fogos" cortes={[tA, tZ]}>
        <Svg>
          {fogos.map((g, i) => (
            <Foguete key={i} x={g.x} y={g.y} em={g.em} cor={g.cor} semente={`fg${i}`} chao={1100} />
          ))}
        </Svg>
        {fogos.map((g, i) => (
          <React.Fragment key={i}>
            <LuzFogo em={g.em} cor={g.cor} forca={0.22} />
            <Som arquivo={S.assobio} em={g.em - 14} volume={0.35} />
            <Som arquivo={S.estouro} em={g.em} volume={0.55} />
          </React.Fragment>
        ))}
      </Estepe>
    </Cam>
  );
};

/** Caixa de madeira aberta (tampa erguida), com os tubinhos de papel dentro. */
const Caixa: React.FC<{ x: number; y: number; tampa?: number; tubos?: number; terra?: number }> = ({ x, y, tampa = 0, tubos = 1, terra = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    {/* tampa: gira para trás */}
    <g transform={`translate(0,-170) rotate(${-tampa * 105}, -230, 0)`}>
      <rect x={-230} y={-30} width={460} height={30} fill="#4A2E18" stroke="#1E120A" strokeWidth={5} />
    </g>
    {/* tubinhos de papel em pé */}
    {Array.from({ length: 9 }, (_, i) => (
      <g key={i} opacity={tubos}>
        <rect x={-190 + i * 44} y={-250 + (i % 3) * 12} width={30} height={120} fill={i % 2 ? "#D9C9A3" : "#C8A675"} stroke="#5A4426" strokeWidth={2} />
        <line x1={-175 + i * 44} y1={-250 + (i % 3) * 12} x2={-175 + i * 44 + (i % 2 ? 6 : -6)} y2={-272 + (i % 3) * 12} stroke="#2A1A10" strokeWidth={2.5} />
      </g>
    ))}
    {/* terra cinzenta no fundo */}
    {terra > 0 ? <ellipse cx={0} cy={-150} rx={200 * terra} ry={26 * terra} fill="#8E8A80" /> : null}
    {/* corpo da caixa, com tábuas */}
    <rect x={-230} y={-170} width={460} height={170} fill="#5C3A1F" stroke="#1E120A" strokeWidth={5} />
    {[-113, -56].map((dy) => (
      <line key={dy} x1={-230} y1={dy} x2={230} y2={dy} stroke="#2E1C0E" strokeWidth={3} />
    ))}
    <rect x={-20} y={-120} width={40} height={30} fill="#A07A3A" />
  </g>
);

/** 10. A caixa largada na areia; os tártaros escondidos. */
const CenaCaixa: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tCaixa = q("caixa");
  const cai = prog(f, tCaixa - 6, tCaixa + 4, Easing.in(Easing.quad));
  return (
    <Cam dur={dur} de={1.0} ate={1.1}>
      <Estepe horizonte={1020} noite={0.95} estrelas={0.7} tendas semente="caixa" cortes={[q("forasteiros"), tCaixa + 6]}>
        <Svg>
          {/* forasteiros correndo para longe, à direita */}
          {[0, 1].map((k) => (
            <Figura key={k} x={interpolate(f, [0, tCaixa], [620 + k * 120, 1250 + k * 120], clamp)} y={1150} h={200} pose="pe" sentido={1} cor="#07060A" inclina={12} semente={`h${k}`} />
          ))}
          <g transform={`translate(0,${(1 - cai) * -300})`} opacity={cai}>
            <Caixa x={520} y={1330} tubos={0} />
          </g>
        </Svg>
        <Som arquivo={SFX.livro} em={tCaixa + 4} volume={0.9} />
      </Estepe>
      <Frase l1="e deixam para trás" l2="uma caixa" em={Math.max(0, tCaixa - 18)} y={320} tamanho={96} />
    </Cam>
  );
};

/** 11. Os tubinhos: a tampa abre, ele acende um; "fogos de artifício" escrito. */
const CenaTubinho: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tampa = prog(f, 2, 18, Easing.out(Easing.cubic));
  const tAcende = q("acende");
  const tFogos = q("fogos");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 55%, #2B2230, #08070C 80%)" }}>
      <Cam dur={dur} de={1.0} ate={1.08}>
        <Zoom cortes={[tAcende, tFogos]} origem="50% 60%">
        <Svg>
          <ellipse cx={540} cy={1340} rx={360} ry={40} fill="rgba(0,0,0,0.5)" />
          <Caixa x={540} y={1330} tampa={tampa} />
        </Svg>
        </Zoom>
      <Svg>
        <Foguete x={540} y={790} em={tAcende + 12} cor="#F2C341" semente="tb" chao={1080} raio={190} />
      </Svg>
        <LuzFogo em={tAcende + 12} cor="#F2C341" forca={0.25} />
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
          <Entra em={Math.max(0, tFogos - 6)}>
            <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 100, lineHeight: 1.04, color: C.fogo, textAlign: "center", textShadow: sombra }}>fogos de artifício</div>
          </Entra>
        </AbsoluteFill>
      </Cam>
      <Som arquivo={S.tampa} em={2} volume={0.6} />
      <Som arquivo={S.assobio} em={tAcende} volume={0.45} />
      <Som arquivo={S.estouro} em={tAcende + 12} volume={0.5} />
    </AbsoluteFill>
  );
};

/** 12. Rendidos: os tártaros de bruços; ele de pé, com o fogo atrás. */
const CenaRendidos: React.FC<PropsCena> = ({ dur, q }) => {
  const tDeus = q("deus");
  return (
    <Cam dur={dur} de={1.08} ate={1.0}>
      <Estepe horizonte={1000} noite={1} estrelas={0.5} tendas semente="rend" cortes={[q("bru"), tDeus]}>
        <Svg>
          <Figura x={540} y={1240} h={360} pose="casaco" sentido={1} balanco={0.6} semente="ivan6" />
          {[170, 330, 760, 920].map((x, i) => (
            <g key={x} transform={`rotate(${x < 540 ? 82 : -82}, ${x}, 1330)`}>
              <Figura x={x} y={1330} h={200} pose="pe" sentido={x < 540 ? 1 : -1} cor="#0A080C" semente={`rd${i}`} />
            </g>
          ))}
        </Svg>
        <LuzFogo em={8} cor="#E8503A" forca={0.25} />
        <Som arquivo={S.estouro} em={8} volume={0.5} />
      </Estepe>
      <Svg>
        <Foguete x={700} y={780} em={8} cor="#E8503A" semente="r1" chao={1000} raio={210} />
        <Foguete x={300} y={760} em={Math.max(20, tDeus - 6)} cor="#5A8FE0" semente="r2" chao={1000} raio={190} />
      </Svg>
      <Frase l1="o deus do fogo" l2="agora é ele" em={Math.max(0, tDeus - 10)} y={300} tamanho={96} />
    </Cam>
  );
};

/** 13. A terra cáustica, no fundo da caixa. */
const CenaCaustica: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tTerra = q("terra");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 55%, #2B2230, #08070C 80%)" }}>
      <Cam dur={dur} de={1.12} ate={1.22} dy={-60}>
        <Svg>
          <Caixa x={540} y={1330} tampa={1} tubos={1 - prog(f, 0, 20)} terra={prog(f, tTerra - 6, tTerra + 10)} />
          {/* fumacinha da terra que queima */}
          {Array.from({ length: 10 }, (_, i) => {
            const t0 = tTerra + i * 6;
            const u = prog(f, t0, t0 + 50, Easing.out(Easing.quad));
            return u > 0 ? <circle key={i} cx={460 + random(`fm${i}`) * 160} cy={1170 - u * 220} r={14 + u * 26} fill="#C9C2B4" opacity={(1 - u) * 0.35} /> : null;
          })}
        </Svg>
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 320 }}>
        <Entra em={Math.max(0, tTerra - 6)}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 120, lineHeight: 1.0, color: C.creme, textAlign: "center", textShadow: sombra }}>terra cáustica</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 56, color: C.fogo, textAlign: "center", textShadow: sombra, marginTop: 14 }}>que queima a carne</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.coracao} em={tTerra} volume={0.4} />
    </AbsoluteFill>
  );
};

/** 14. A cura: deitado sob o feltro, os dias passando. */
const CenaCura: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t0 = Math.max(4, q("duas") - 2);
  const dia = Math.round(interpolate(f, [t0, dur - 20], [1, 14], clamp));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 60% at 50% 60%, #3A2618, #120B07 80%)" }}>
      <Cam dur={dur} de={1.0} ate={1.06}>
        <Zoom cortes={[q("esfregando"), q("pus")]} origem="50% 64%">
        <Svg>
          {/* interior da tenda: treliça */}
          {Array.from({ length: 14 }, (_, i) => (
            <path key={i} d={`M${-40 + i * 90},1000 L${50 + i * 90},700 M${50 + i * 90},1000 L${-40 + i * 90},700`} stroke="#24170E" strokeWidth={6} />
          ))}
          <rect x={-100} y={1000} width={1300} height={600} fill="#1A110A" />
          {/* ele deitado sob o feltro */}
          <g transform="rotate(-90, 540, 1180)">
            <Figura x={540} y={1180} h={300} pose="casaco" sentido={1} balanco={0.4} semente="ivan7" />
          </g>
          <path d="M300,1185 C380,1120 700,1120 800,1170 L820,1230 L290,1230 Z" fill="#5A4632" stroke="#2A1E12" strokeWidth={4} />
        </Svg>
        </Zoom>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
          <Entra em={t0}>
            <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 40, letterSpacing: "0.3em", color: C.creme, textShadow: sombra }}>FINGE QUE ESTÁ MORRENDO</div>
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 220, lineHeight: 1, color: C.fogo, textAlign: "center", textShadow: sombra, marginTop: 10 }}>{dia}</div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 52, color: C.creme, textAlign: "center", textShadow: sombra }}>{dia === 1 ? "dia" : "dias"}</div>
          </Entra>
        </AbsoluteFill>
      </Cam>
      <Som arquivo={S.pano} em={6} volume={0.5} />
    </AbsoluteFill>
  );
};

/** 15. Adeus: o maior fogo de artifício, e ele indo embora pelo horizonte. */
const CenaAdeus: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tSolta = q("solta");
  const tEmbora = q("embora");
  const x = interpolate(f, [tEmbora - 10, dur], [560, 900], clamp);
  return (
    <Cam dur={dur} de={1.0} ate={1.06}>
      <Estepe horizonte={1060} noite={interpolate(f, [0, dur], [1, 0.55], clamp)} estrelas={0.6} tendas semente="adeus" cortes={[q("rezarem"), tSolta]}>
        <Svg>
          <Figura x={x} y={1280} h={260} pose="casaco" sentido={1} balanco={0.4} semente="ivan8" />
        </Svg>
        {[0, 8, 16].map((d, i) => (
          <React.Fragment key={i}>
            <LuzFogo em={tSolta + d} cor={["#E8503A", "#F2C341", "#5A8FE0"][i]} forca={0.2} />
            <Som arquivo={S.estouro} em={tSolta + d} volume={0.5} />
          </React.Fragment>
        ))}
      </Estepe>
      <Svg>
        {[0, 8, 16].map((d, i) => (
          <Foguete key={i} x={330 + i * 210} y={740 + (i % 2) * 80} em={tSolta + d} cor={["#E8503A", "#F2C341", "#5A8FE0"][i]} semente={`ad${i}`} chao={1080} raio={200} />
        ))}
      </Svg>
      <Frase l1="e vai embora" em={Math.max(0, tEmbora - 8)} y={300} tamanho={104} />
    </Cam>
  );
};

export const CENAS_ESTEPE: Record<string, React.FC<PropsCena>> = {
  duelo: CenaDuelo,
  amigo: CenaAmigo,
  fuga: CenaFuga,
  crina: CenaCrina,
  gatinhas: CenaGatinhas,
  dez: CenaDez,
  laco: CenaLaco,
  talafa: CenaTalafa,
  fogos: CenaFogos,
  caixa: CenaCaixa,
  tubinho: CenaTubinho,
  rendidos: CenaRendidos,
  caustica: CenaCaustica,
  cura: CenaCura,
  adeus: CenaAdeus,
  livro: CenaLivro,
  chamada: CenaChamada,
};
