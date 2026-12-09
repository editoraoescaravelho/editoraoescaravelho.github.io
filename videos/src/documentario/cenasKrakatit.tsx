import React, { useContext } from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { Poeira } from "../doc/efeitos";
import { SFX } from "../doc/som";
import { TEXTO, TITULO, clamp } from "../doc/tema";
import type { PropsCena } from "./Documentario";
import { CENAS_ROBO } from "./cenasRobo";
import { Figura, Folha, Neve, PAPEL, prog, suave, tremida } from "./papel";
import { SemSom, Som } from "./som";

// Episódio: o pó que explode sozinho (Krakatit, de Karel Čapek, 1924; "em breve" no selo).
// O que Prokop diz vem da nossa tradução do tcheco (cap. I e II); o vulcão, as datas e o resto, de docs/fontes.md › Krakatit.
// Identidade: Praga em recorte azul-noite, o barracão de tábuas com a luz fria do laboratório,
// clarões brancos nas explosões. Conteúdo entre y=250 e y=1380 (a legenda fica em 1440).

const W = 1080;
const H = 1920;
const C = { noite1: "#070B16", noite2: "#1B2A48", recorte: "#04060B", tabua: "#3A2A1C", tabuaEsc: "#20160E", luz: "#CFE3F2", creme: "#EFE6D2", ouro: "#D7A55B", brasa: "#F07A3A", porcelana: "#F1EEE6" } as const;
const sombra = "0 3px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)";
const S = {
  estouro: "audio/sfx/sint/estouro.wav",
  vento: "audio/sfx/doc/vento.ogg",
  coracao: "audio/sfx/doc/coracao.ogg",
  relogio: "audio/sfx/doc/relogio.ogg",
  vidro: "audio/sfx/doc/espada.ogg",
  passo: (k: number) => `audio/sfx/passos/footstep_concrete_00${k % 3}.ogg`,
  porta: "audio/sfx/madeira/doorClose_1.ogg",
} as const;

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/** Câmera contínua (origem alta: o texto do topo não foge). */
const Cam: React.FC<{ dur: number; de?: number; ate?: number; dx?: number; children: React.ReactNode }> = ({ dur, de = 1.0, ate = 1.15, dx = 80, children }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: suave });
  return <AbsoluteFill style={{ transform: `translateX(${dx * (u - 0.5)}px) scale(${de + (ate - de) * u})`, transformOrigin: "50% 35%" }}>{children}</AbsoluteFill>;
};

/** Corte seco de enquadramento. */
const Zoom: React.FC<{ cortes?: number[]; origem?: string; passo?: number; children: React.ReactNode }> = ({ cortes = [], origem = "50% 62%", passo = 0.3, children }) => {
  const f = useCurrentFrame();
  const k = cortes.filter((c) => c > 4 && f >= c).length;
  const dx = k === 0 ? 0 : k % 2 ? -34 : 28;
  return <AbsoluteFill style={{ transform: `translateX(${dx}px) scale(${1 + passo * k})`, transformOrigin: origem }}>{children}</AbsoluteFill>;
};

const Entra: React.FC<{ em: number; children: React.ReactNode; dur?: number }> = ({ em, children, dur = 14 }) => {
  const f = useCurrentFrame();
  if (useContext(SemSom)) return null; // sob a frase do gancho, o texto da cena não aparece
  const u = prog(f, em, em + dur);
  return <div style={{ opacity: u, transform: `translateY(${(1 - u) * 22}px)`, filter: `blur(${(1 - u) * 6}px)` }}>{children}</div>;
};

const Rotulo: React.FC<{ texto: string; em?: number; y?: number; tamanho?: number }> = ({ texto, em = 0, y = 280, tamanho = 36 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: tamanho, letterSpacing: "0.28em", color: C.creme, textAlign: "center", padding: "0 70px", textShadow: sombra }}>{texto}</div>
    </Entra>
  </AbsoluteFill>
);

const Frase: React.FC<{ l1: string; l2?: string; em?: number; em2?: number; y?: number; tamanho?: number }> = ({ l1, l2, em = 0, em2, y = 320, tamanho = 92 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: tamanho, lineHeight: 1.05, color: C.creme, textAlign: "center", padding: "0 60px", textShadow: sombra }}>{l1}</div>
    </Entra>
    {l2 ? (
      <Entra em={em2 ?? em + 8}>
        <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: tamanho, lineHeight: 1.05, color: C.ouro, textAlign: "center", padding: "0 60px", textShadow: sombra }}>{l2}</div>
      </Entra>
    ) : null}
  </AbsoluteFill>
);

/** Clarão branco de explosão (só decai). */
const Clarao: React.FC<{ em: number; forca?: number; cor?: string }> = ({ em, forca = 0.9, cor = "#FFF6E0" }) => {
  const f = useCurrentFrame();
  const o = f < em ? 0 : interpolate(f, [em, em + 18], [forca, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: cor, opacity: o }} /> : null;
};

/** Céu noturno de Praga. */
const CeuPraga: React.FC<{ claro?: number }> = ({ claro = 0 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${C.noite1} 0%, ${C.noite2} 62%, ${claro > 0 ? "#3B4E72" : "#2B3B5E"} 100%)` }}>
    <Svg>
      {Array.from({ length: 80 }, (_, i) => (
        <circle key={i} cx={random(`pe${i}`) * W} cy={120 + random(`pf${i}`) * 820} r={0.8 + random(`pr${i}`) * 1.6} fill="#F4EFE0" opacity={0.3 + random(`po${i}`) * 0.6} />
      ))}
    </Svg>
  </AbsoluteFill>
);

/** Silhueta de Praga: o castelo e a catedral no morro, telhados e torres da Cidade Velha, a ponte. */
const SilhuetaPraga: React.FC<{ y?: number; cor?: string; janelas?: number }> = ({ y = 1180, cor = C.recorte, janelas = 0.3 }) => {
  const telhados: string[] = [];
  let x = -40;
  let k = 0;
  while (x < 1120) {
    const w = 60 + random(`pt${k}`) * 70;
    const h = 90 + random(`ph${k}`) * 110;
    telhados.push(`M${x},${y} L${x},${y - h} L${x + w / 2},${y - h - 40 - random(`pa${k}`) * 40} L${x + w},${y - h} L${x + w},${y} Z`);
    x += w;
    k++;
  }
  return (
    <g>
      {/* morro com o castelo e a catedral */}
      <path d={`M-40,${y - 120} C200,${y - 260} 420,${y - 300} 700,${y - 250} L700,${y} L-40,${y} Z`} fill={cor} />
      <rect x={160} y={y - 360} width={420} height={90} fill={cor} />
      <path d={`M300,${y - 360} L300,${y - 470} L320,${y - 560} L340,${y - 470} L340,${y - 360} Z`} fill={cor} />
      <path d={`M400,${y - 360} L400,${y - 520} L430,${y - 640} L460,${y - 520} L460,${y - 360} Z`} fill={cor} />
      <path d={`M480,${y - 360} L480,${y - 450} L500,${y - 520} L520,${y - 450} L520,${y - 360} Z`} fill={cor} />
      {telhados.map((d, i) => (
        <path key={i} d={d} fill={cor} />
      ))}
      {/* torres de ponte */}
      <path d={`M760,${y} L760,${y - 300} L790,${y - 360} L820,${y - 300} L820,${y} Z`} fill={cor} />
      {Array.from({ length: 30 }, (_, i) =>
        random(`pj${i}`) < janelas ? <rect key={i} x={20 + random(`pjx${i}`) * 1040} y={y - 40 - random(`pjy${i}`) * 120} width={10} height={14} fill="#F2C76B" opacity={0.85} /> : null,
      )}
      <rect x={-40} y={y} width={1160} height={600} fill={cor} />
    </g>
  );
};

/** Interior do barracão de tábuas, com a lâmpada fria. tremer = quadro de uma explosão. */
const Barracao: React.FC<{ luz?: number; children?: React.ReactNode }> = ({ luz = 1, children }) => (
  <AbsoluteFill style={{ background: C.tabuaEsc }}>
    <Svg>
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={i * 80} y={0} width={78} height={H} fill={i % 2 ? C.tabua : "#33251A"} />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <line key={`l${i}`} x1={i * 80 + 78} y1={0} x2={i * 80 + 78} y2={H} stroke="#140D07" strokeWidth={3} />
      ))}
      {/* janela com o céu */}
      <rect x={640} y={420} width={280} height={340} fill="#1B2A48" stroke="#140D07" strokeWidth={14} />
      <line x1={780} y1={420} x2={780} y2={760} stroke="#140D07" strokeWidth={10} />
      <line x1={640} y1={590} x2={920} y2={590} stroke="#140D07" strokeWidth={10} />
    </Svg>
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 45% at 40% 55%, rgba(207,227,242,${0.45 * luz}), rgba(0,0,0,0) 70%)` }} />
    {children}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.7))" }} />
  </AbsoluteFill>
);

/** A mesa do laboratório com a lamparina, a placa de zinco e o montinho de pó. */
const Mesa: React.FC<{ po?: number }> = ({ po = 1 }) => (
  <g>
    <rect x={120} y={1180} width={840} height={36} fill="#1A110A" />
    <rect x={160} y={1216} width={30} height={260} fill="#1A110A" />
    <rect x={890} y={1216} width={30} height={260} fill="#1A110A" />
    <rect x={300} y={1150} width={360} height={30} fill="#9AA3A8" />
    <ellipse cx={480} cy={1150} rx={70 * po} ry={14 * po} fill="#E8E2D0" />
    {/* frascos */}
    <path d="M760,1180 L760,1080 L740,1040 L800,1040 L780,1080 L780,1180 Z" fill="rgba(207,227,242,0.35)" stroke="#CFE3F2" strokeWidth={3} />
    <rect x={820} y={1100} width={50} height={80} fill="rgba(207,227,242,0.25)" stroke="#CFE3F2" strokeWidth={3} />
    {/* lâmpada pendurada */}
    <line x1={420} y1={250} x2={420} y2={820} stroke="#0B0704" strokeWidth={4} />
    <path d="M370,820 L470,820 L440,780 L400,780 Z" fill="#0B0704" />
    <circle cx={420} cy={836} r={16} fill="#EAF4FB" />
  </g>
);

/** Pote de porcelana com tampa. */
const Pote: React.FC<{ x: number; y: number; s?: number; tremor?: number }> = ({ x, y, s = 1, tremor = 0 }) => {
  const f = useCurrentFrame();
  const t = Math.sin(f * 2.1) * 6 * tremor;
  return (
    <g transform={`translate(${x + t},${y}) scale(${s}) rotate(${t * 0.6})`}>
      <ellipse cx={0} cy={6} rx={150} ry={22} fill="rgba(0,0,0,0.35)" />
      <path d="M-120,0 C-150,-120 -130,-230 -90,-270 L90,-270 C130,-230 150,-120 120,0 Z" fill={C.porcelana} stroke="#9C988E" strokeWidth={4} />
      <path d="M-110,-150 C-40,-130 40,-130 110,-150" stroke="#3E5C8A" strokeWidth={6} fill="none" />
      <path d="M-100,-185 C-40,-165 40,-165 100,-185" stroke="#3E5C8A" strokeWidth={3} fill="none" />
      <rect x={-100} y={-300} width={200} height={34} rx={10} fill={C.porcelana} stroke="#9C988E" strokeWidth={4} />
      <circle cx={0} cy={-312} r={16} fill={C.porcelana} stroke="#9C988E" strokeWidth={4} />
    </g>
  );
};

// ================================================================ cenas
/** 1. Praga à noite; no alto, o barracão com a janela acesa. */
const CenaPraga: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tLab = Math.max(40, q("barrac") - 2);
  if (f < tLab) {
    return (
      <AbsoluteFill>
        <CeuPraga />
        <Cam dur={tLab} de={1.0} ate={1.12} dx={-60}>
          <Svg>
            <SilhuetaPraga />
          </Svg>
        </Cam>
        <Rotulo texto="PRAGA · ANOS 1920" y={300} tamanho={42} />
        <Som arquivo={S.vento} em={0} volume={0.35} />
      </AbsoluteFill>
    );
  }
  return (
    <Barracao>
      <Cam dur={dur - tLab} de={1.04} ate={1.16}>
        <Zoom cortes={[q("explosivos")]} origem="40% 65%" passo={0.3}>
        <Svg>
          <Mesa po={0} />
          <Figura x={250} y={1370} h={400} pose="casaco" sentido={1} inclina={10} cor="#07050A" semente="prokop" balanco={0.5} />
        </Svg>
      </Zoom>
      </Cam>
      <Frase l1="Prokop" l2="engenheiro químico" em={tLab + 4} y={300} tamanho={88} />
      <Som arquivo={S.porta} em={tLab} volume={0.4} />
    </Barracao>
  );
};

/** 2. O pozinho na mesa explode sozinho. */
const CenaPo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tExp = q("explode");
  const tr = tremida(f, tExp, 26);
  return (
    <Barracao luz={f < tExp ? 1 : 0.4}>
      <AbsoluteFill style={{ transform: `translate(${tr.x}px, ${tr.y}px)` }}>
        <Cam dur={dur} de={1.12} ate={1.32} dx={-30}>
          <Zoom cortes={[q("mesa")]} origem="45% 60%" passo={0.35}>
            <Svg>
              <Mesa po={f < tExp ? 1 : 0} />
              {/* a bola de fogo e os estilhaços */}
              {f >= tExp
                ? Array.from({ length: 40 }, (_, i) => {
                    const a = random(`ex${i}`) * Math.PI * 2;
                    const d = (f - tExp) * (14 + random(`ev${i}`) * 18);
                    return <line key={i} x1={480 + Math.cos(a) * d * 0.7} y1={1150 + Math.sin(a) * d * 0.7} x2={480 + Math.cos(a) * d} y2={1150 + Math.sin(a) * d} stroke="#FFE7B0" strokeWidth={4} opacity={interpolate(f - tExp, [0, 24], [1, 0], clamp)} />;
                  })
                : null}
            </Svg>
          </Zoom>
        </Cam>
      </AbsoluteFill>
      <Clarao em={tExp} />
      <Frase l1="um pouco de pó" l2="explode sozinho" em={4} em2={Math.max(10, tExp - 2)} y={300} tamanho={88} />
      <Som arquivo={S.estouro} em={tExp} volume={0.9} />
    </Barracao>
  );
};

/** 3. As janelas arrebentadas; Prokop no chão. */
const CenaChao: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tChao = q("chao");
  return (
    <Barracao luz={0.25}>
      <Cam dur={dur} de={1.1} ate={1.0} dx={40}>
        <Zoom cortes={[q("prokop")]} origem="35% 70%" passo={0.35}>
        <Svg>
          {/* cacos da janela no chão */}
          {Array.from({ length: 26 }, (_, i) => (
            <path key={i} d={`M${560 + random(`ca${i}`) * 420},${1300 + random(`cb${i}`) * 80} l${12 + random(`cc${i}`) * 20},-8 l-6,16 Z`} fill="#9FB3C8" opacity={0.8} />
          ))}
          {/* a janela sem vidro */}
          <rect x={640} y={420} width={280} height={340} fill="#0E1626" />
          {/* fumaça */}
          {Array.from({ length: 8 }, (_, i) => {
            const u = prog(f, i * 6, i * 6 + 70, Easing.out(Easing.quad));
            return <circle key={i} cx={460 + random(`fm${i}`) * 160} cy={1100 - u * 300} r={40 + u * 70} fill="#A9A49A" opacity={(1 - u) * 0.35} />;
          })}
          <g transform="rotate(-84, 330, 1340)">
            <Figura x={330} y={1340} h={300} pose="casaco" sentido={1} cor="#07050A" semente="prokop2" balanco={0.3} />
          </g>
        </Svg>
      </Zoom>
      </Cam>
      <Frase l1="arrebenta as janelas" l2="Prokop vai ao chão" em={2} em2={Math.max(10, tChao - 8)} y={300} tamanho={80} />
      <Som arquivo={S.vidro} em={2} volume={0.6} />
    </Barracao>
  );
};

/** 4. O nome: KRAKATIT ← Krakatoa. */
const CenaNome: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tK = q("krakatit");
  const tV = q("krakatoa");
  const letras = "KRAKATIT";
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #2A1C14, #07050A 80%)" }}>
      <Cam dur={dur} de={1.0} ate={1.1}>
        <Zoom cortes={[q("krakatoa") - 2]} origem="50% 40%" passo={0.12}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 700 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 136, letterSpacing: "0.06em", color: C.ouro, textShadow: sombra }}>
            {letras.split("").map((l, i) => (
              <span key={i} style={{ opacity: prog(f, tK - 4 + i * 2, tK + 4 + i * 2) }}>{l}</span>
            ))}
          </div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 64, color: C.creme, marginTop: 30, opacity: prog(f, tV - 4, tV + 8), textShadow: sombra }}>de Krakatoa, o vulcão</div>
        </AbsoluteFill>
      </Zoom>
      </Cam>
      <Rotulo texto="ELE GRITA UM NOME" y={300} tamanho={40} />
      <Som arquivo={SFX.sopro} em={Math.max(0, tK - 4)} volume={0.4} />
    </AbsoluteFill>
  );
};

/** 5. O vulcão de 1883: a erupção e o som que correu 4.800 km. */
const CenaVulcao: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tExp = Math.max(6, q("explodiu") - 2);
  const tKm = q("quatro");
  const anel = (k: number) => prog(f, tExp + k * 10, tExp + k * 10 + 80, Easing.out(Easing.quad));
  return (
    <AbsoluteFill style={{ background: "linear-gradient(180deg, #1A0E0A 0%, #4A2412 55%, #0C1A2A 70%, #06101C 100%)" }}>
      <Cam dur={dur} de={1.0} ate={1.12} dx={-40}>
        <Svg>
          {/* mar */}
          <rect x={-40} y={1300} width={1160} height={400} fill="#06101C" />
          {/* ilha-vulcão */}
          <path d="M260,1300 L470,1090 L520,1080 L610,1090 L820,1300 Z" fill="#0A0605" />
          {/* coluna de cinza */}
          {Array.from({ length: 16 }, (_, i) => {
            const u = prog(f, tExp + i * 2, tExp + i * 2 + 60, Easing.out(Easing.cubic));
            return u > 0 ? <circle key={i} cx={540 + (random(`vc${i}`) - 0.5) * 220 * u} cy={1080 - u * (60 + i * 16)} r={40 + u * 70} fill={i % 3 ? "#3A2E28" : "#5A4438"} opacity={0.9} /> : null;
          })}
          {/* lava */}
          <path d="M520,1080 C500,1140 470,1200 440,1300 L470,1300 C500,1210 520,1140 540,1084 Z" fill={C.brasa} opacity={prog(f, tExp, tExp + 10)} />
          {/* anéis do som, sobre o mar */}
          {[0, 1, 2].map((k) => (
            <ellipse key={k} cx={540} cy={1300} rx={anel(k) * 900} ry={anel(k) * 160} fill="none" stroke="#F2C76B" strokeWidth={4} opacity={(1 - anel(k)) * 0.9} />
          ))}
        </Svg>
      </Cam>
      <Clarao em={tExp} forca={0.6} cor="#FFD7A0" />
      <Rotulo texto="KRAKATOA · 1883" y={290} tamanho={40} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 370 }}>
        <Entra em={Math.max(10, tKm - 6)}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 150, lineHeight: 1, color: C.ouro, textShadow: sombra }}>4.800 km</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 56, color: C.creme, textAlign: "center", textShadow: sombra }}>até onde se ouviu a explosão</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.estouro} em={tExp} volume={0.8} />
    </AbsoluteFill>
  );
};

/** 6. O pote de porcelana: 150 gramas. */
const CenaPote: React.FC<PropsCena> = ({ dur, q }) => {
  const tG = q("cento");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 60%, #34404E, #0A0D12 80%)" }}>
      <Cam dur={dur} de={1.0} ate={1.14}>
        <Zoom cortes={[q("porcelana")]} origem="50% 62%" passo={0.3}>
          <Svg>
            <rect x={-40} y={1260} width={1160} height={600} fill="#120E0A" />
            <Pote x={540} y={1262} s={1.1} />
          </Svg>
        </Zoom>
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={Math.max(4, tG - 4)}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 160, lineHeight: 1, color: C.creme, textShadow: sombra }}>150 g</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 56, color: C.ouro, textAlign: "center", textShadow: sombra }}>num pote de porcelana</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.coracao} em={4} volume={0.4} />
    </AbsoluteFill>
  );
};

/** 7. "Isso arrebenta Praga inteira": a cidade treme. */
const CenaInteira: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPraga = q("praga");
  const tr = tremida(f, tPraga, 12);
  return (
    <AbsoluteFill>
      <CeuPraga claro={1} />
      <AbsoluteFill style={{ transform: `translate(${tr.x}px, ${tr.y}px)` }}>
        <Cam dur={dur} de={1.15} ate={1.0} dx={40}>
        <Zoom cortes={[q("praga")]} origem="50% 70%" passo={0.3}>
          <Svg>
            <SilhuetaPraga janelas={0.5} />
          </Svg>
        </Zoom>
      </Cam>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 320 }}>
        <Entra em={Math.max(0, q("isso") - 4)}>
          <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 98, lineHeight: 1.05, color: C.creme, textAlign: "center", textShadow: sombra }}>“isso arrebenta</div>
          <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 98, lineHeight: 1.05, color: C.ouro, textAlign: "center", textShadow: sombra }}>Praga inteira”</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={S.coracao} em={tPraga} volume={0.5} />
    </AbsoluteFill>
  );
};

/** Átomo desenhado: núcleo e órbitas; quebra = 0..1 (as órbitas se abrem e o núcleo se parte). */
const Atomo: React.FC<{ x: number; y: number; r: number; quebra?: number; semente: string }> = ({ x, y, r, quebra = 0, semente }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y})`}>
      {[0, 60, 120].map((a, i) => (
        <g key={a} transform={`rotate(${a + f * (0.6 + i * 0.2)})`}>
          <ellipse cx={0} cy={0} rx={r * (1 + quebra * 1.4)} ry={r * 0.36 * (1 + quebra)} fill="none" stroke={C.luz} strokeWidth={3} opacity={1 - quebra * 0.7} />
          <circle cx={r * (1 + quebra * 1.4) * Math.cos(f / (8 + i * 3) + i)} cy={r * 0.36 * (1 + quebra) * Math.sin(f / (8 + i * 3) + i)} r={9} fill="#EAF4FB" />
        </g>
      ))}
      {[0, 1, 2, 3].map((k) => {
        const a = (k / 4) * Math.PI * 2 + random(`${semente}${k}`);
        const d = quebra * r * 0.9;
        return <circle key={k} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={r * 0.18} fill={k % 2 ? C.brasa : C.ouro} />;
      })}
    </g>
  );
};

/** 8. A febre: matéria → pó → moléculas → átomos. */
const CenaFebre: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPo = q("po");
  const tMol = q("molec");
  const tAt = q("atomos");
  const pal = [
    { t: tPo, txt: "pó" },
    { t: tMol, txt: "moléculas" },
    { t: tAt, txt: "átomos" },
  ];
  const ativo = pal.filter((p) => f >= p.t - 2).length;
  const emGancho = useContext(SemSom);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at 50% 58%, ${ativo >= 3 ? "#28344A" : "#2A1C14"}, #06060A 82%)` }}>
      <Cam dur={dur} de={1.0} ate={1.2}>
        <Zoom cortes={[q("po"), q("molec"), q("atomos")]} origem="50% 52%" passo={0.12}>
        <Svg>
          {ativo < 2 ? (
            // a matéria (um bloco) que se esfarela em pó
            Array.from({ length: 64 }, (_, i) => {
              const gx = i % 8;
              const gy = Math.floor(i / 8);
              const u = ativo >= 1 ? prog(f, tPo - 2, tPo + 30, Easing.out(Easing.quad)) : 0;
              const ang = random(`fb${i}`) * Math.PI * 2;
              return <rect key={i} x={380 + gx * 40 + Math.cos(ang) * u * 260} y={820 + gy * 40 + Math.sin(ang) * u * 260} width={38 * (1 - u * 0.7)} height={38 * (1 - u * 0.7)} fill="#B7A68A" />;
            })
          ) : ativo === 2 ? (
            Array.from({ length: 7 }, (_, i) => <Atomo key={i} x={300 + (i % 3) * 240} y={760 + Math.floor(i / 3) * 260} r={60} semente={`m${i}`} />)
          ) : (
            <Atomo x={540} y={980} r={170} quebra={prog(f, tAt + 10, dur, Easing.inOut(Easing.quad))} semente="grande" />
          )}
        </Svg>
      </Zoom>
      </Cam>
      <Rotulo texto="ARDENDO EM FEBRE" y={290} tamanho={38} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 370 }}>
        <div style={{ display: emGancho ? "none" : "flex", gap: 30, fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 76, color: C.ouro, textShadow: sombra }}>
          {pal.map((p) => (
            <span key={p.txt} style={{ opacity: prog(f, p.t - 4, p.t + 6) }}>{p.txt}</span>
          ))}
        </div>
      </AbsoluteFill>
      {pal.map((p, i) => (
        <Som key={i} arquivo={SFX.sopro} em={p.t} volume={0.3} />
      ))}
    </AbsoluteFill>
  );
};

/** 9. "Eu descobri as explosões atômicas" (a fala dele, em papel). */
const CenaAtomica: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tEu = q("eu");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, #2E3A50, #07080C 80%)" }}>
      <Cam dur={dur} de={1.15} ate={1.22}>
        <Zoom cortes={[q("explos") - 4]} origem="50% 45%" passo={-0.13}>
        <div style={{ position: "absolute", left: 110, top: 660, width: 860, height: 440, transform: "rotate(1.5deg)" }}>
          <Folha style={{ inset: 0 }} cor={PAPEL.claro} borda={0.4} />
          <div style={{ position: "absolute", left: 50, top: 34, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.26em", color: "#6E5A3E" }}>KRAKATIT · 1924 · CAP. III</div>
          <div style={{ position: "absolute", left: 50, top: 120, width: 760, fontFamily: TEXTO, fontStyle: "italic", fontSize: 76, lineHeight: 1.25, color: PAPEL.tinta }}>
            {"“Eu descobri as explosões atômicas.”".split(" ").map((w, i) => (
              <span key={i} style={{ opacity: prog(f, tEu - 2 + i * 4, tEu + 6 + i * 4) }}>{w} </span>
            ))}
          </div>
        </div>
      </Zoom>
      </Cam>
      <Rotulo texto="E SOLTA" y={300} tamanho={40} />
      <Som arquivo={S.coracao} em={Math.max(0, tEu)} volume={0.5} />
    </AbsoluteFill>
  );
};

/** 10. 1924 → 1945: o calendário corre. */
const CenaAno: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t0 = Math.max(10, q("vinte") - 6);
  const t1 = Math.max(t0 + 24, q("hiroshima"));
  const ano = Math.round(interpolate(f, [t0, t1], [1924, 1945], { ...clamp, easing: Easing.inOut(Easing.cubic) }));
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 50%, #1E1A16, #050403 80%)" }}>
      <Cam dur={dur} de={1.0} ate={1.08} dx={0}>
        <Zoom cortes={[q("hiroshima") - 8]} origem="50% 38%" passo={0.22}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 560 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 280, lineHeight: 1, color: ano >= 1945 ? C.creme : C.ouro, textShadow: sombra }}>{ano}</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 60, color: C.creme, marginTop: 30, opacity: prog(f, t1 - 2, t1 + 10), textShadow: sombra }}>Hiroshima</div>
        </AbsoluteFill>
      </Zoom>
      </Cam>
      <Rotulo texto="ESCRITO EM 1924" y={300} tamanho={42} />
      <Som arquivo={S.relogio} em={t0} volume={0.5} />
    </AbsoluteFill>
  );
};

/** 11. As ondas: uma antena de rádio na noite, os anéis chegando ao pote. */
const CenaOndas: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tOn = q("ondas");
  return (
    <AbsoluteFill>
      <CeuPraga />
      <Cam dur={dur} de={1.0} ate={1.12} dx={-60}>
        <Zoom cortes={[tOn]} origem="70% 66%" passo={0.32}>
          <Svg>
            <rect x={-40} y={1260} width={1160} height={600} fill={C.recorte} />
            {/* antena em treliça */}
            <path d="M180,1260 L250,560 L320,1260" stroke={C.recorte} strokeWidth={14} fill="none" />
            {Array.from({ length: 10 }, (_, i) => (
              <line key={i} x1={190 + i * 6.5} y1={1260 - i * 70} x2={310 - i * 6.5} y2={1190 - i * 70} stroke={C.recorte} strokeWidth={6} />
            ))}
            {/* anéis que viajam até o pote */}
            {Array.from({ length: 6 }, (_, i) => {
              const u = ((f + i * 14) % 84) / 84;
              return <circle key={i} cx={250} cy={570} r={u * 900} fill="none" stroke="#9FC4E8" strokeWidth={4} opacity={(1 - u) * 0.7} />;
            })}
            <Pote x={800} y={1262} s={0.7} tremor={prog(f, tOn, tOn + 20)} />
          </Svg>
        </Zoom>
      </Cam>
      <Frase l1="não precisa de fogo" l2="ondas, como as do rádio" em={2} em2={Math.max(10, tOn - 4)} y={300} tamanho={80} />
    </AbsoluteFill>
  );
};

/** 12. A caça: homens de chapéu nas ruas de Praga. */
const CenaCaca: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tCaca = q("cacar");
  return (
    <AbsoluteFill>
      <CeuPraga />
      <Neve n={70} semente="caca" forca={0.5} />
      <Cam dur={dur} de={1.0} ate={1.12} dx={-80}>
        <Zoom cortes={[q("formula") - 6]} origem="60% 72%" passo={0.35}>
        <Svg>
          <SilhuetaPraga y={1120} cor="#0A1020" janelas={0.2} />
          <rect x={-40} y={1250} width={1160} height={600} fill={C.recorte} />
          <Figura x={interpolate(f, [0, dur], [700, 860], clamp)} y={1330} h={340} pose="casaco" sentido={1} cor="#020306" semente="prok3" inclina={6} />
          {[0, 1, 2].map((k) => (
            <Figura key={k} x={interpolate(f, [0, dur], [-200 - k * 150, 380 - k * 150], clamp)} y={1330} h={360 + k * 20} pose="casaco" sentido={1} cor="#000" semente={`ca${k}`} inclina={8} />
          ))}
        </Svg>
      </Zoom>
      </Cam>
      <Frase l1="todos querem" l2="a fórmula" em={2} em2={Math.max(10, tCaca)} y={300} tamanho={96} />
      {Array.from({ length: Math.ceil(dur / 10) }, (_, k) => (
        <Som key={k} arquivo={S.passo(k)} em={k * 10} volume={0.3} />
      ))}
    </AbsoluteFill>
  );
};

/** 13. Karel Čapek, autor de R.U.R. (capa de Josef Čapek, 1920). */
const CenaCapek: React.FC<PropsCena> = ({ dur, q }) => {
  const tRobo = q("robo");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 55%, #2A2420, #08070A 80%)" }}>
      <Cam dur={dur} de={1.0} ate={1.1}>
        <Zoom cortes={[q("autor")]} origem="50% 31%" passo={0.12}>
        <div style={{ position: "absolute", left: 300, top: 600, width: 480, height: 700, boxShadow: "0 30px 60px rgba(0,0,0,0.6)", transform: "rotate(-2deg)" }}>
          <Img src={staticFile("historia/rur/capa-josef-capek-1920.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      </Zoom>
      </Cam>
      <Frase l1="Karel Čapek" l2="o autor de R.U.R." em={2} em2={Math.max(10, tRobo - 10)} y={300} tamanho={90} />
      <Poeira n={40} semente="capek" />
      <Som arquivo={SFX.pagina} em={2} volume={0.5} />
    </AbsoluteFill>
  );
};

export const CENAS_KRAKATIT: Record<string, React.FC<PropsCena>> = {
  praga: CenaPraga,
  po: CenaPo,
  chao: CenaChao,
  nome: CenaNome,
  vulcao: CenaVulcao,
  pote: CenaPote,
  inteira: CenaInteira,
  febre: CenaFebre,
  atomica: CenaAtomica,
  ano: CenaAno,
  ondas: CenaOndas,
  caca: CenaCaca,
  capek: CenaCapek,
  livro: CENAS_ROBO.livro,
  chamada: CENAS_ROBO.chamada,
};
