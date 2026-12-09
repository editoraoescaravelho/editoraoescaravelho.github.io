import React, { useContext } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { Feixes, Poeira } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { Petersburgo } from "../doc/Petersburgo";
import { SFX } from "../doc/som";
import { COR, TEXTO, TITULO, capaLocal, clamp } from "../doc/tema";
import type { PropsCena } from "./Documentario";
import { CenaChamada } from "./cenasPelotao2";
import { Escrita, Figura, Folha, Multidao, Neve, PAPEL, prog, suave } from "./papel";
import { SemSom, Som } from "./som";

// Episódio: a palavra que Dostoiévski pôs no russo (stuchevátsia: "esbater-se", "apagar-se"). Texto na tela
// só em português ou transliterado (regra do Mestre, 29/11: nada do original em cirílico).
// Fonte: Diário de um Escritor, novembro de 1877, cap. I, seção II, "A história do verbo stuchevátsia",
// e as notas da edição acadêmica (docs/fontes.md › O Duplo). Identidade: papel de desenho e nanquim
// (o sombreado que vai do preto ao nada é o motivo visual de tudo); serão à luz de vela; rua de Petersburgo.
// Conteúdo entre y=250 e y=1380 (a legenda fica em 1440).

const W = 1080;
const H = 1920;
export const C = { tinta: "#14110E", papel: "#EEE6D3", papelEsc: "#D9CCB0", vela: "#F2B25C", sala1: "#3A2414", sala2: "#0E0805", creme: "#EFE6D2", ouro: "#D7A55B" } as const;
export const sombra = "0 3px 18px rgba(0,0,0,0.85), 0 0 4px rgba(0,0,0,0.6)";
const S = {
  pena: "audio/sfx/doc/pena.ogg",
  relogio: "audio/sfx/doc/relogio.ogg",
  porta: "audio/sfx/madeira/doorClose_1.ogg",
  pagina: "audio/sfx/papel/bookFlip1.ogg",
  pagina2: "audio/sfx/papel/bookFlip3.ogg",
  carimbo: "audio/sfx/doc/carimbo.ogg",
  passo: (k: number) => `audio/sfx/passos/footstep_snow_00${k % 2}.ogg`,
  vento: "audio/sfx/doc/vento.ogg",
  coracao: "audio/sfx/doc/coracao.ogg",
} as const;

export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
    {children}
  </svg>
);

/** Câmera contínua: aproxima e desliza sem parar (origem alta, para o texto do topo não fugir). */
export const Cam: React.FC<{ dur: number; de?: number; ate?: number; dx?: number; children: React.ReactNode }> = ({ dur, de = 1.0, ate = 1.14, dx = 80, children }) => {
  const f = useCurrentFrame();
  const u = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: suave });
  return <AbsoluteFill style={{ transform: `translateX(${dx * (u - 0.5)}px) scale(${de + (ate - de) * u})`, transformOrigin: "50% 35%" }}>{children}</AbsoluteFill>;
};

/** Corte seco de enquadramento: em cada quadro de `cortes`, a imagem salta para mais perto. */
export const Zoom: React.FC<{ cortes?: number[]; origem?: string; passo?: number; children: React.ReactNode }> = ({ cortes = [], origem = "50% 62%", passo = 0.3, children }) => {
  const f = useCurrentFrame();
  const k = cortes.filter((c) => c > 4 && f >= c).length;
  const dx = k === 0 ? 0 : k % 2 ? -34 : 28;
  return <AbsoluteFill style={{ transform: `translateX(${dx}px) scale(${1 + passo * k})`, transformOrigin: origem }}>{children}</AbsoluteFill>;
};

export const Entra: React.FC<{ em: number; children: React.ReactNode; dur?: number }> = ({ em, children, dur = 14 }) => {
  const f = useCurrentFrame();
  if (useContext(SemSom)) return null; // sob a frase do gancho, o texto da cena não aparece
  const u = prog(f, em, em + dur);
  return <div style={{ opacity: u, transform: `translateY(${(1 - u) * 22}px)`, filter: `blur(${(1 - u) * 6}px)` }}>{children}</div>;
};

export const Rotulo: React.FC<{ texto: string; em?: number; y?: number; cor?: string; tamanho?: number }> = ({ texto, em = 0, y = 280, cor = C.creme, tamanho = 34 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: tamanho, letterSpacing: "0.28em", color: cor, textAlign: "center", padding: "0 70px", textShadow: cor === C.tinta ? "none" : sombra }}>{texto}</div>
    </Entra>
  </AbsoluteFill>
);

export const Frase: React.FC<{ l1: string; l2?: string; em?: number; em2?: number; y?: number; tamanho?: number; escuro?: boolean }> = ({ l1, l2, em = 0, em2, y = 320, tamanho = 92, escuro = false }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: tamanho, lineHeight: 1.05, color: escuro ? C.tinta : C.creme, textAlign: "center", padding: "0 60px", textShadow: escuro ? "none" : sombra }}>{l1}</div>
    </Entra>
    {l2 ? (
      <Entra em={em2 ?? em + 8}>
        <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: tamanho, lineHeight: 1.05, color: escuro ? "#8E2B1E" : C.ouro, textAlign: "center", padding: "0 60px", textShadow: escuro ? "none" : sombra }}>{l2}</div>
      </Entra>
    ) : null}
  </AbsoluteFill>
);

/** Fundo de papel de desenho (claro), com vinheta. */
export const Papel: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 70% at 50% 45%, ${C.papel}, ${C.papelEsc} 75%, #B9A988)` }}>{children}</AbsoluteFill>
);

/** Sala à luz de vela. */
export const Sala: React.FC<{ luz?: number; children?: React.ReactNode }> = ({ luz = 1, children }) => {
  const f = useCurrentFrame();
  const tremor = 1 + Math.sin(f / 3.1) * 0.03 + Math.sin(f / 7.3) * 0.03;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse ${70 * tremor}% ${55 * tremor}% at 50% 62%, rgba(242,178,92,${0.55 * luz}), ${C.sala1} 45%, ${C.sala2} 85%)` }}>{children}</AbsoluteFill>
  );
};

/** Vela acesa (chama tremendo). */
export const Vela: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => {
  const f = useCurrentFrame();
  const t = 1 + Math.sin(f / 2.7) * 0.1 + Math.sin(f / 5.3) * 0.08;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx={0} cy={-70} rx={70 * t} ry={90 * t} fill="rgba(242,178,92,0.18)" />
      <rect x={-10} y={-40} width={20} height={60} fill="#E9DCC0" />
      <path d={`M0,${-48 - 26 * t} Q10,-52 0,-40 Q-10,-52 0,${-48 - 26 * t} Z`} fill="#FFD98A" />
      <rect x={-22} y={18} width={44} height={8} fill="#2A1C10" />
    </g>
  );
};

/** Faixa de nanquim que vai do preto ao nada (o "esbatido"). u = quanto já foi pintado (0..1). */
const Esbatido: React.FC<{ x: number; y: number; w: number; h: number; u: number; id: string }> = ({ x, y, w, h, u, id }) => (
  <g>
    <defs>
      <linearGradient id={`g-${id}`} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor={C.tinta} stopOpacity={1} />
        <stop offset="0.35" stopColor={C.tinta} stopOpacity={0.75} />
        <stop offset="0.7" stopColor={C.tinta} stopOpacity={0.25} />
        <stop offset="1" stopColor={C.tinta} stopOpacity={0} />
      </linearGradient>
      <clipPath id={`c-${id}`}>
        <rect x={x} y={y} width={w * u} height={h} />
      </clipPath>
    </defs>
    {/* contorno a lápis da faixa */}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="rgba(20,17,14,0.35)" strokeWidth={2} />
    {/* hachuras do nanquim */}
    <g clipPath={`url(#c-${id})`}>
      <rect x={x} y={y} width={w} height={h} fill={`url(#g-${id})`} />
      {Array.from({ length: 70 }, (_, i) => (
        <line key={i} x1={x + i * (w / 70)} y1={y} x2={x + i * (w / 70) + 18} y2={y + h} stroke={C.tinta} strokeWidth={1.6} opacity={Math.max(0, 0.5 - i / 90)} />
      ))}
    </g>
  </g>
);

/** Planta de engenharia desenhada a traço (o traço avança com u). */
const Planta: React.FC<{ u: number }> = ({ u }) => {
  const linhas = [
    "M180,760 L900,760 L900,1180 L180,1180 Z",
    "M180,900 L520,900 L520,1180",
    "M520,900 L900,900",
    "M700,760 L700,900",
    "M300,760 L300,700 L780,700 L780,760",
    "M240,1240 L840,1240 M240,1225 L240,1255 M840,1225 L840,1255",
    "M960,780 L960,1160 M945,780 L975,780 M945,1160 L975,1160",
  ];
  return (
    <g fill="none" stroke={C.tinta} strokeWidth={4} strokeLinecap="round">
      {linhas.map((d, i) => {
        const a = Math.min(1, Math.max(0, u * linhas.length - i));
        return <path key={i} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - a} />;
      })}
      {u > 0.6 ? <circle cx={360} cy={1040} r={50 * Math.min(1, (u - 0.6) * 4)} strokeWidth={3} /> : null}
    </g>
  );
};

// ================================================================ cenas
/** 1. Petersburgo à noite → a sala de desenho da escola. */
const CenaEscola: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tSala = Math.max(40, q("jovem") - 2);
  if (f < tSala) {
    return (
      <AbsoluteFill>
        <Petersburgo paleta="noite" zoom={[1.0, 1.3]} pan={[80, -140]} acesas={0.35} />
        <Neve n={90} semente="escola-neve" forca={0.7} />
        <Rotulo texto="SÃO PETERSBURGO" y={300} tamanho={40} />
        <Som arquivo={S.vento} em={0} volume={0.4} />
      </AbsoluteFill>
    );
  }
  const u = prog(f, tSala, dur, Easing.linear);
  return (
    <Sala>
      <Cam dur={dur - tSala} de={1.06} ate={1.18}>
        <Svg>
          {/* mesa de desenho inclinada */}
          <path d="M80,1300 L1000,1300 L940,640 L140,640 Z" fill={C.papel} stroke="#2A1C10" strokeWidth={10} />
          <Planta u={u} />
          {/* cadetes debruçados, em recorte */}
          <Figura x={120} y={1420} h={420} pose="casaco" sentido={1} inclina={14} cor="#0B0704" semente="cad1" balanco={0.4} />
          <Figura x={1000} y={1440} h={440} pose="casaco" sentido={-1} inclina={-12} cor="#0B0704" semente="cad2" balanco={0.4} />
        </Svg>
      </Cam>
      <Rotulo texto="ESCOLA DE ENGENHARIA" y={290} em={tSala + 4} tamanho={38} />
      <Frase l1="plantas a nanquim" em={Math.max(tSala + 10, q("nanquim") - 6)} y={370} tamanho={84} />
      <Som arquivo={S.pena} em={tSala + 2} volume={0.5} />
    </Sala>
  );
};

/** 2. O sombreado: preto → claro → branco → nada. */
const CenaEsbater: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t0 = Math.max(2, q("preto") - 6);
  const t1 = Math.max(t0 + 30, q("nada") + 6);
  const u = prog(f, t0, t1, Easing.inOut(Easing.quad));
  const marcas = [
    { p: "preto", x: 200 },
    { p: "claro", x: 430 },
    { p: "branco", x: 660 },
    { p: "nada", x: 880 },
  ];
  return (
    <Papel>
      <Cam dur={dur} de={1.0} ate={1.12} dx={-60}>
        <Svg>
          <Esbatido x={120} y={800} w={840} h={260} u={u} id="esb" />
          {/* pincel que puxa a tinta */}
          <g transform={`translate(${120 + 840 * u},${790})`} opacity={u < 1 ? 1 : 0}>
            <line x1={0} y1={0} x2={40} y2={-90} stroke="#4A2E18" strokeWidth={14} strokeLinecap="round" />
            <path d="M-6,8 L6,8 L2,-14 L-2,-14 Z" fill={C.tinta} />
          </g>
        </Svg>
        {marcas.map((m) => (
          <div key={m.p} style={{ position: "absolute", left: m.x - 120, width: 240, top: 1090, textAlign: "center", fontFamily: TEXTO, fontStyle: "italic", fontSize: 54, color: C.tinta, opacity: prog(f, q(m.p) - 4, q(m.p) + 8) }}>{m.p}</div>
        ))}
      </Cam>
      <Rotulo texto="O SOMBREADO" y={300} cor={C.tinta} tamanho={40} />
      <Som arquivo={S.pena} em={t0} volume={0.45} />
    </Papel>
  );
};

/** 3. A gíria: dois cadetes conversam; o terceiro se esbate. */
const CenaGiria: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tCade = Math.max(2, q("cad") - 4);
  const tEsb = q("esbateu");
  const some = prog(f, tEsb - 4, tEsb + 26, Easing.inOut(Easing.quad));
  return (
    <Sala luz={0.8}>
      <Cam dur={dur} de={1.04} ate={1.16}>
        <Svg>
          <defs>
            <linearGradient id="giria-some" x1="0" x2="1" y1="0" y2="0">
              <stop offset={Math.max(0, some - 0.3)} stopColor="#000" />
              <stop offset={Math.min(1, some + 0.05)} stopColor="#fff" />
            </linearGradient>
            <mask id="giria-mask">
              <rect x={600} y={900} width={400} height={600} fill="url(#giria-some)" />
            </mask>
          </defs>
          <Vela x={540} y={1180} s={1.1} />
          <Figura x={250} y={1360} h={400} pose="casaco" sentido={1} cor="#0A0604" semente="g1" balanco={0.6} />
          <Figura x={430} y={1370} h={380} pose="casaco" sentido={1} cor="#0A0604" semente="g2" balanco={0.6} />
          {/* o terceiro, à direita: some da esquerda para a direita, como o sombreado */}
          <g mask="url(#giria-mask)">
            <Figura x={800} y={1360} h={410} pose="casaco" sentido={-1} cor="#0A0604" semente="g3" balanco={0.5} />
          </g>
        </Svg>
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 320 }}>
        <Entra em={tCade}>
          <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 86, color: C.creme, textShadow: sombra }}>— Cadê fulano?</div>
        </Entra>
        <Entra em={Math.max(tCade + 10, q("ih") - 4)}>
          <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 86, color: C.ouro, textShadow: sombra, marginTop: 10 }}>— Ih… se esbateu.</div>
        </Entra>
      </AbsoluteFill>
      <Som arquivo={SFX.sopro} em={tEsb} volume={0.35} />
    </Sala>
  );
};

/** 4. A palavra em cirílico, que se apaga letra a letra. */
const CenaSentido: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tSumiu = q("sumiu");
  const tAos = q("aos");
  const apaga = prog(f, tAos - 4, dur - 6, Easing.inOut(Easing.quad));
  const palavra = "stuchevátsia";
  return (
    <Papel>
      <Cam dur={dur} de={1.12} ate={1.0} dx={50}>
        <AbsoluteFill style={{ alignItems: "center", paddingTop: 700 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 132, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>
            {palavra.split("").map((l, i) => {
              const fase = Math.min(1, Math.max(0, apaga * (palavra.length + 4) - i));
              return (
                <span key={i} style={{ color: C.tinta, opacity: 1 - fase }}>
                  {l}
                </span>
              );
            })}
          </div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 56, color: "#5A4632", marginTop: 26, opacity: prog(f, 4, 18) }}>esbater-se</div>
        </AbsoluteFill>
      </Cam>
      <Frase l1="sumir" l2="aos poucos" em={Math.max(0, tSumiu - 4)} em2={Math.max(8, tAos - 4)} y={300} tamanho={100} escuro />
      <Som arquivo={SFX.sopro} em={tAos} volume={0.3} />
    </Papel>
  );
};

/** 5. O manuscrito: "O Duplo — aventuras do senhor Goliádkin". */
const CenaDuplo: React.FC<PropsCena> = ({ dur, q }) => {
  const tLivro = q("duplo");
  return (
    <Sala>
      <Cam dur={dur} de={1.0} ate={1.12}>
        <Zoom cortes={[q("livro")]} origem="50% 50%" passo={0.12}>
        <div style={{ position: "absolute", left: 130, top: 640, width: 820, height: 600, transform: "rotate(-2deg)" }}>
          <Folha style={{ inset: 0 }} cor={PAPEL.claro} borda={0.45} />
          <Escrita
            linhas={["O Duplo", "aventuras do senhor Goliádkin"]}
            inicio={4}
            fim={Math.max(60, tLivro + 8)}
            style={{ position: "absolute", left: 60, top: 150, width: 700, fontFamily: TITULO, fontStyle: "italic", fontSize: 76, lineHeight: 1.3, textAlign: "center" }}
          />
        </div>
        </Zoom>
      </Cam>
      <Rotulo texto="UNS TRÊS ANOS DEPOIS" y={300} tamanho={40} />
      <Som arquivo={S.pena} em={4} volume={0.55} />
    </Sala>
  );
};

/** Os ouvintes do serão (semicírculo em recorte) e o leitor de pé. */
const Serao: React.FC<{ sai?: number; bielinski?: number }> = ({ sai = 0, bielinski = 0 }) => (
  <Svg>
    <Vela x={540} y={1040} s={1.3} />
    {/* leitor (Dostoiévski) de pé, com as folhas */}
    <Figura x={540} y={1330} h={420} pose="casaco" sentido={1} cor="#0B0704" semente="leitor" balanco={0.5} />
    <rect x={590} y={1060} width={60} height={80} fill={C.papel} transform="rotate(-8,620,1100)" />
    {/* ouvintes */}
    <Figura x={170} y={1360} h={330} pose="casaco" sentido={1} cor="#070403" semente="o1" balanco={0.5} />
    <Figura x={320} y={1350} h={310} pose="pe" sentido={1} cor="#070403" semente="o2" balanco={0.5} inclina={bielinski * -10} />
    <Figura x={760} y={1350} h={310} pose="pe" sentido={-1} cor="#070403" semente="o3" balanco={0.5} />
    {/* Turguêniev: alto, sai pela direita */}
    <g opacity={1 - Math.max(0, sai - 0.8) * 5}>
      <Figura x={900 + sai * 260} y={1360} h={360} pose="casaco" sentido={sai > 0.05 ? 1 : -1} cor="#070403" semente="turg" balanco={0.4} />
    </g>
  </Svg>
);

/** 6. O serão na casa de Bielínski; Turguêniev sai na metade. */
const CenaBielinski: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tTurg = q("turgu");
  const tSai = q("embora");
  const sai = prog(f, tSai - 14, tSai + 30, Easing.inOut(Easing.quad));
  if (f >= tTurg + 30) {
    // contraplano: a porta aberta para o corredor claro; Turguêniev sai por ela
    const anda = prog(f, tTurg + 30, dur, Easing.inOut(Easing.quad));
    return (
      <AbsoluteFill style={{ background: "#0B0704" }}>
        <Cam dur={dur - tTurg - 30} de={1.0} ate={1.12} dx={-40}>
          <Svg>
            <rect x={300} y={560} width={480} height={800} fill="#F3E2BC" />
            <path d="M300,1360 L780,1360 L1080,1700 L0,1700 Z" fill="rgba(243,226,188,0.35)" />
            <rect x={286} y={546} width={508} height={828} fill="none" stroke="#2A1C10" strokeWidth={28} />
            <g opacity={1 - Math.max(0, anda - 0.85) * 6}>
              <Figura x={540 + anda * 60} y={1360 - anda * 120} h={560 - anda * 220} pose="casaco" sentido={1} cor="#0B0704" semente="turg2" balanco={0.4} />
            </g>
          </Svg>
        </Cam>
        <Frase l1="Turguêniev" l2="vai embora com pressa" em={0} y={300} tamanho={86} />
        {[0, 9, 18, 27].map((p, k) => (
          <Som key={p} arquivo={S.passo(k)} em={tTurg + 30 + p} volume={0.3} />
        ))}
        <Som arquivo={S.porta} em={dur - 12} volume={0.5} />
      </AbsoluteFill>
    );
  }
  return (
    <Sala>
      <Cam dur={dur} de={1.0} ate={1.1} dx={-50}>
        <Zoom cortes={[q("primeiros"), tTurg]}>
          <Serao sai={sai} />
        </Zoom>
      </Cam>
      <Rotulo texto="FIM DE 1845 · CASA DE BIELÍNSKI" y={290} tamanho={32} />
      <Frase l1="Turguêniev" l2="ouve só metade" em={Math.max(10, tTurg - 6)} y={360} tamanho={86} />
      {[0, 9, 18, 27].map((p, k) => (
        <Som key={p} arquivo={S.passo(k)} em={tSai - 10 + p} volume={0.3} />
      ))}
      <Som arquivo={S.porta} em={tSai + 32} volume={0.5} />
    </Sala>
  );
};

/** 7. Bielínski interrompe a leitura. */
const CenaInterrompe: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tInt = q("interrompe");
  const ergue = prog(f, tInt - 4, tInt + 6, Easing.out(Easing.back(2)));
  const tElo = q("elogiar");
  if (f >= tElo - 2) {
    const risco = prog(f, tElo + 4, tElo + 22, Easing.inOut(Easing.quad));
    return (
      <Papel>
        <Cam dur={dur - tElo} de={1.0} ate={1.06} dx={-30}>
          <AbsoluteFill style={{ alignItems: "center", paddingTop: 720 }}>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, color: "#5A4632" }}>a palavra nova</div>
            <div style={{ position: "relative", fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 120, color: C.tinta, marginTop: 30, whiteSpace: "nowrap" }}>
              <span style={{ position: "relative" }}>stuchevátsia<span style={{ position: "absolute", left: 0, bottom: -8, height: 10, width: `${risco * 100}%`, background: C.ouro }} /></span>
            </div>
          </AbsoluteFill>
        </Cam>
        <Frase l1="para elogiar" l2="a palavra" em={0} y={320} tamanho={92} escuro />
        <Som arquivo={S.pena} em={tElo + 4} volume={0.45} />
      </Papel>
    );
  }
  return (
    <Sala luz={1.1}>
      <Cam dur={dur} de={1.25} ate={1.4}>
        <Serao sai={1} bielinski={ergue} />
      </Cam>
      <Frase l1="Bielínski interrompe" l2="a leitura" em={Math.max(0, tInt - 8)} y={320} tamanho={84} />
      <Som arquivo={S.coracao} em={tInt} volume={0.45} />
    </Sala>
  );
};

/** 8. Goliádkin some na multidão da Niévski. */
const CenaGoliadkin: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tSumir = q("sumir");
  const some = prog(f, tSumir - 6, dur, Easing.inOut(Easing.quad));
  return (
    <AbsoluteFill>
      <Petersburgo paleta="noite" zoom={[1.15, 1.35]} pan={[-60, 60]} acesas={0.5} lampiaoPerto={false} tilt={[320, 320]} />
      <Neve n={110} semente="gol-neve" forca={0.9} />
      <Cam dur={dur} de={1.0} ate={1.1}>
        <Zoom cortes={[q("funcion")]} origem="50% 70%">
          <Multidao y={1260} escala={2.2} cor="#05070A" semente="nev1" />
          <Svg>
            <g opacity={1 - some * 0.95}>
              <Figura x={540} y={1340} h={360} pose="casaco" sentido={1} cor="#16261E" corCamisa="#C9B894" semente="gol" balanco={0.6} />
            </g>
          </Svg>
          <Multidao y={1400} escala={2.8} cor="#020304" semente="nev2" densidade={0.8} />
        </Zoom>
      </Cam>
      <Rotulo texto="GOLIÁDKIN" y={290} tamanho={44} />
      <Frase l1="só queria sumir" l2="no meio da multidão" em={Math.max(4, tSumir - 6)} y={520} tamanho={82} />
      <Som arquivo={S.vento} em={0} volume={0.35} />
    </AbsoluteFill>
  );
};

/** 9. Diário de um Escritor, 1877: "da novela todos se esqueceram". */
const CenaEsquecido: React.FC<PropsCena> = ({ dur, q }) => {
  const tDa = q("da");
  return (
    <Papel>
      <Cam dur={dur} de={1.0} ate={1.1} dx={-40}>
        <Svg>
          {/* página de revista, colunas cinzentas */}
          <rect x={120} y={670} width={840} height={700} fill="#F6F0E2" stroke="#8C7A5A" strokeWidth={3} />
          {Array.from({ length: 24 }, (_, i) => (
            <rect key={i} x={170} y={706 + i * 27} width={(i % 7 === 6 ? 420 : 740) - (i % 3) * 20} height={10} fill="#CFC3A8" />
          ))}
        </Svg>
        <div style={{ position: "absolute", left: 160, top: 830, width: 760, height: 420, background: "#FBF7EC", border: "3px solid #8E2B1E", padding: "34px 40px", boxSizing: "border-box" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.24em", color: "#8E2B1E" }}>DIÁRIO DE UM ESCRITOR · 1877</div>
          <Escrita
            linhas={["“Da novela todos se esqueceram,", "e ela merece isso”"]}
            inicio={Math.max(4, tDa - 4)}
            fim={Math.max(30, q("merece") + 14)}
            style={{ marginTop: 40, fontFamily: TEXTO, fontStyle: "italic", fontSize: 58, lineHeight: 1.4 }}
          />
        </div>
      </Cam>
      <Frase l1="mal recebido" em={Math.max(2, q("mal") - 4)} y={300} tamanho={96} escuro />
      <Som arquivo={S.pagina} em={2} volume={0.6} />
      <Som arquivo={S.pena} em={Math.max(4, tDa - 4)} volume={0.45} />
    </Papel>
  );
};

/** Folha que cai e assenta na pilha (jornal, papel oficial, tese). */
const Papelada: React.FC<{ em: number; x: number; y: number; giro: number; tipo: "jornal" | "oficio" | "tese"; semente: string }> = ({ em, x, y, giro, tipo, semente }) => {
  const f = useCurrentFrame();
  const u = prog(f, em - 10, em + 4, Easing.out(Easing.quad));
  if (u <= 0) return null;
  const w = 520;
  const h = 640;
  return (
    <g transform={`translate(${x + (1 - u) * (giro < 0 ? -760 : 760)},${y}) rotate(${giro + (1 - u) * 25})`} opacity={u}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={tipo === "jornal" ? "#E4DCC6" : "#F7F1E3"} stroke="#6B5A3E" strokeWidth={3} />
      {tipo === "jornal" ? <rect x={-w / 2 + 30} y={-h / 2 + 30} width={w - 60} height={60} fill="#3A3226" /> : null}
      {tipo === "tese" ? <rect x={-w / 2 + 120} y={-h / 2 + 60} width={w - 240} height={26} fill="#3A3226" /> : null}
      {Array.from({ length: 16 }, (_, i) => {
        const yy = -h / 2 + 130 + i * 30;
        const destaque = i === 4 + Math.floor(random(semente) * 6);
        return (
          <g key={i}>
            <rect x={-w / 2 + 40} y={yy} width={w - 80 - (i % 4) * 30} height={9} fill="#B5A88C" />
            {destaque ? <rect x={-w / 2 + 90} y={yy - 6} width={170} height={21} fill="rgba(215,165,91,0.85)" /> : null}
          </g>
        );
      })}
      {tipo === "oficio" ? <circle cx={w / 2 - 90} cy={h / 2 - 90} r={52} fill="none" stroke="#8E2B1E" strokeWidth={6} /> : null}
    </g>
  );
};

/** 10. A palavra ficou: jornais, papéis oficiais, teses. */
const CenaFicou: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tJ = q("jornais");
  const tO = q("oficiais");
  const tT = q("teses");
  return (
    <Papel>
      <Cam dur={dur} de={1.0} ate={1.12}>
        <Zoom cortes={[tT + 14]} origem="50% 60%" passo={0.35}>
        <Svg>
          <Papelada em={tJ} x={420} y={1000} giro={-8} tipo="jornal" semente="pj" />
          <Papelada em={tO} x={640} y={1030} giro={6} tipo="oficio" semente="po" />
          <Papelada em={tT} x={520} y={1060} giro={-2} tipo="tese" semente="pt" />
        </Svg>
        </Zoom>
      </Cam>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Entra em={Math.max(0, q("palavra") - 4)}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 96, color: C.tinta }}>a palavra ficou</div>
        </Entra>
        <div style={{ display: "flex", gap: 34, marginTop: 18, fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, color: "#8E2B1E" }}>
          {[
            ["jornais", tJ],
            ["ofícios", tO],
            ["teses", tT],
          ].map(([t, em]) => (
            <span key={t as string} style={{ opacity: prog(f, (em as number) - 2, (em as number) + 8) }}>{t}</span>
          ))}
        </div>
      </AbsoluteFill>
      {[tJ, tO, tT].map((t, i) => (
        <Som key={i} arquivo={i === 1 ? S.carimbo : S.pagina2} em={t + 2} volume={0.55} />
      ))}
    </Papel>
  );
};

/** 11. O orgulho: a vela, a pena, "uma palavrinha nova na fala russa". */
const CenaOrgulho: React.FC<PropsCena> = ({ dur, q }) => {
  const tPal = q("palavrinha");
  return (
    <Sala>
      <Cam dur={dur} de={1.0} ate={1.16} dx={-70}>
        <Zoom cortes={[q("conseguido")]} origem="62% 58%" passo={0.6}>
        <Svg>
          <rect x={60} y={1150} width={960} height={40} fill="#2A1C10" />
          <Vela x={300} y={1150} s={1.5} />
          {/* tinteiro e pena */}
          <rect x={640} y={1080} width={90} height={70} rx={10} fill="#0E0B08" />
          <path d="M690,1080 C720,980 780,900 860,820 C820,900 760,980 700,1082 Z" fill="#E9DCC0" opacity={0.9} />
        </Svg>
        </Zoom>
        <Poeira n={50} semente="orgulho" forca={0.8} />
      </Cam>
      <Frase l1="uma palavrinha nova" l2="na fala russa" em={Math.max(4, tPal - 6)} y={320} tamanho={90} />
      <Som arquivo={SFX.sino} em={Math.max(4, tPal)} volume={0.2} />
    </Sala>
  );
};

/** 12. A ressalva dos estudiosos: a palavra já se ouvia no tempo de Púchkin. */
const CenaRessalva: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tPu = q("puchkin");
  return (
    <Papel>
      <Cam dur={dur} de={1.0} ate={1.1} dx={60}>
        <Zoom cortes={[tPu - 6]} origem="50% 70%" passo={0.35}>
        <Svg>
          {/* uma rua de 1830 em recorte: cartola, bengala */}
          <rect x={0} y={1250} width={W} height={300} fill="#C9BC9E" />
          <Figura x={300} y={1300} h={360} pose="casaco" sentido={1} cor="#1C1A16" semente="r1" balanco={0.5} />
          <Figura x={470} y={1310} h={330} pose="pe" sentido={-1} cor="#1C1A16" semente="r2" balanco={0.5} />
          <Figura x={780} y={1300} h={350} pose="casaco" sentido={-1} cor="#1C1A16" semente="r3" balanco={0.5} />
          {/* balões de fala vazios: a palavra já circulava na conversa */}
          {[
            [360, 880, 0],
            [520, 820, 1],
            [760, 870, 2],
          ].map(([x, y, i]) => (
            <g key={i} opacity={prog(f, 10 + i * 8, 22 + i * 8)}>
              <ellipse cx={x} cy={y} rx={90} ry={50} fill="#F7F1E3" stroke="#6B5A3E" strokeWidth={3} />
              <rect x={x - 50} y={y - 6} width={100} height={12} fill="rgba(215,165,91,0.85)" />
            </g>
          ))}
        </Svg>
        </Zoom>
      </Cam>
      <Frase l1="ele exagerou um pouco" l2="já se ouvia no tempo de Púchkin" em={4} em2={Math.max(14, tPu - 16)} y={300} tamanho={70} escuro />
    </Papel>
  );
};

/** 13. O selo: o livro e a palavra na nossa tradução, "apagar-se" (que se esbate depois de aparecer). */
const CenaSelo: React.FC<PropsCena> = ({ q, livro, dur }) => {
  const f = useCurrentFrame();
  const tAp = q("apagar");
  const some = prog(f, dur - 30, dur - 4, Easing.inOut(Easing.quad));
  if (!livro) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${50 + Math.sin(f / 40) * 8}% 52%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.22} angulo={14} x={55} />
      <Poeira n={45} semente="selo-apagar" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560 }}>
        <Livro3D livro={livro} src={capaLocal(livro)} largura={420} inicio={0} angulo={30} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", color: COR.dourado, opacity: prog(f, 4, 16) }}>NA NOSSA TRADUÇÃO</div>
        <div style={{ fontFamily: TITULO, fontStyle: "italic", fontWeight: 600, fontSize: 120, color: C.creme, textShadow: sombra, marginTop: 6, opacity: prog(f, tAp - 4, tAp + 8) * (1 - some * 0.9), filter: `blur(${some * 8}px)` }}>apagar-se</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 34, letterSpacing: "0.3em", textTransform: "uppercase", color: COR.dourado, opacity: prog(f, 10, 24) }}>Nova tradução direta do russo</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, #FFE9C4, rgba(215,165,91,0.4) 50%, rgba(0,0,0,0) 85%)", opacity: interpolate(f, [0, 12], [0.85, 0], clamp), mixBlendMode: "screen" }} />
      <Som arquivo={SFX.livro} em={8} volume={0.6} />
      <Som arquivo={SFX.sino} em={0} volume={0.25} />
    </AbsoluteFill>
  );
};

export const CENAS_APAGAR: Record<string, React.FC<PropsCena>> = {
  escola: CenaEscola,
  esbater: CenaEsbater,
  giria: CenaGiria,
  sentido: CenaSentido,
  duplo: CenaDuplo,
  bielinski: CenaBielinski,
  interrompe: CenaInterrompe,
  goliadkin: CenaGoliadkin,
  esquecido: CenaEsquecido,
  ficou: CenaFicou,
  orgulho: CenaOrgulho,
  ressalva: CenaRessalva,
  livro: CenaSelo,
  chamada: CenaChamada,
};
