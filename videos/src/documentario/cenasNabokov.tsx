import React, { useContext } from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame } from "remotion";
import { Petersburgo } from "../doc/Petersburgo";
import { SFX } from "../doc/som";
import { TEXTO, TITULO, clamp } from "../doc/tema";
import type { PropsCena } from "./Documentario";
import { C, Cam, Entra, Frase, Papel, Rotulo, Sala, Svg, Vela, Zoom } from "./cenasApagar";
import { CenaChamada, CenaLivro } from "./cenasPelotao2";
import { Escrita, Figura, Folha, Neve, PAPEL, prog } from "./papel";
import { SemSom, Som } from "./som";

// Episódio: o livro que Nabokov salvou (O Duplo). Citações de Nabokov (Lectures on Russian Literature, 1981;
// entrevistas de 1964, 1966 e 1969) e das cartas de Dostoiévski ao irmão (1846), em tradução nossa, com fonte em
// docs/fontes.md › Documentário 6. Identidade: sala de aula americana em giz e quadro-negro (Nabokov) contra
// a Petersburgo de papel recortado (Dostoiévski). Conteúdo entre y=250 e y=1380.

const W = 1080;
const S = {
  giz: "audio/sfx/doc/pena.ogg",
  livro: "audio/sfx/papel/bookClose.ogg",
  pagina: "audio/sfx/papel/bookFlip2.ogg",
  passo: (k: number) => `audio/sfx/passos/footstep_snow_00${k % 2}.ogg`,
  vento: "audio/sfx/doc/vento.ogg",
  coracao: "audio/sfx/doc/coracao.ogg",
} as const;

/** Quadro-negro com moldura de madeira. */
const Lousa: React.FC<{ children?: React.ReactNode; quadro?: React.ReactNode }> = ({ children, quadro }) => (
  <AbsoluteFill style={{ background: "#1C140E" }}>
    <div style={{ position: "absolute", left: 60, top: 560, width: 960, height: 640, background: "radial-gradient(ellipse 80% 70% at 50% 45%, #2F4A3C, #1A2C23 85%)", border: "22px solid #5A3A20", boxSizing: "border-box", boxShadow: "0 20px 40px rgba(0,0,0,0.6)" }}>
      {/* manchas de giz apagado */}
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} style={{ position: "absolute", left: 60 + random(`lz${i}`) * 700, top: 40 + random(`lw${i}`) * 450, width: 200, height: 60, borderRadius: 40, background: "rgba(230,230,220,0.06)", transform: `rotate(${random(`lr${i}`) * 30 - 15}deg)` }} />
      ))}
      {quadro}
    </div>
    <div style={{ position: "absolute", left: 60, top: 1200, width: 960, height: 26, background: "#4A2E18" }} />
    {children}
  </AbsoluteFill>
);

const Giz: React.FC<{ linhas: string[]; inicio: number; fim: number; tamanho?: number; top?: number }> = ({ linhas, inicio, fim, tamanho = 62, top = 90 }) => (
  <Escrita linhas={linhas} inicio={inicio} fim={fim} corTinta="#ECEBE2" style={{ position: "absolute", left: 60, top, width: 800, fontFamily: TEXTO, fontStyle: "italic", fontSize: tamanho, lineHeight: 1.35, textShadow: "0 0 2px rgba(255,255,255,0.4)" }} />
);

/** 1. Nabokov na sala de aula: o professor de pé diante da lousa. */
const CenaNabokov: React.FC<PropsCena> = ({ dur, q }) => {
  const tAulas = q("aulas");
  return (
    <Lousa quadro={<Giz linhas={["Literatura russa"]} inicio={Math.max(4, tAulas - 10)} fim={tAulas + 20} tamanho={80} top={200} />}>
      <Cam dur={dur} de={1.0} ate={1.14} dx={-60}>
        <Zoom cortes={[q("literatura")]} origem="72% 55%" passo={0.35}>
        <Svg>
          <Figura x={840} y={1390} h={640} pose="casaco" sentido={-1} cor="#0B0704" semente="nab" balanco={0.5} />
        </Svg>
        </Zoom>
      </Cam>
      <Frase l1="Vladimir Nabokov" l2="o autor de Lolita" em={2} em2={Math.max(10, q("lolita") - 6)} y={300} tamanho={86} />
      <Som arquivo={S.giz} em={Math.max(4, tAulas - 10)} volume={0.5} />
    </Lousa>
  );
};

/** 2. "Um escritor bem medíocre": escrito no quadro. */
const CenaMediocre: React.FC<PropsCena> = ({ dur, q }) => {
  const tMed = q("medio");
  return (
    <AbsoluteFill style={{ background: "#1C140E" }}>
      <Cam dur={dur} de={1.04} ate={1.16} dx={50}>
        <Zoom cortes={[Math.max(20, tMed - 24)]} origem="8% 45%" passo={0.15}>
          <Lousa quadro={<Giz linhas={["Dostoiévski:", "não um grande escritor,", "um escritor bem medíocre"]} inicio={Math.max(6, q("escreveu") - 4)} fim={tMed + 14} tamanho={64} top={110} />} />
        </Zoom>
      </Cam>
      <Rotulo texto="NAS AULAS DE NABOKOV" y={300} tamanho={36} />
      <Som arquivo={S.giz} em={Math.max(6, q("escreveu") - 4)} volume={0.5} />
    </AbsoluteFill>
  );
};

/** 3. Crime e Castigo: o livro fechado com força e empurrado para longe. */
const CenaCrime: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tLenga = q("lenga");
  const empurra = prog(f, tLenga, tLenga + 18, Easing.in(Easing.quad));
  return (
    <Sala luz={0.8}>
      <Cam dur={dur} de={1.0} ate={1.12}>
        <Zoom cortes={[q("crime") - 2]} origem="50% 60%" passo={0.35}>
        <Svg>
          <rect x={60} y={1200} width={960} height={40} fill="#2A1C10" />
        </Svg>
        <div style={{ position: "absolute", left: 340, top: 640, width: 400, height: 560, background: "linear-gradient(90deg, #3A110C, #6A2219 12%, #5A1E16)", border: "5px solid #2A0E0A", boxShadow: "0 30px 50px rgba(0,0,0,0.7)", transform: `translateX(${empurra * 800}px) rotate(${empurra * 35}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
          <div style={{ width: 300, height: 3, background: C.ouro }} />
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 64, lineHeight: 1.05, color: C.ouro, textAlign: "center" }}>Crime<br />e Castigo</div>
          <div style={{ fontFamily: TITULO, fontSize: 28, letterSpacing: "0.2em", color: C.ouro }}>DOSTOIÉVSKI</div>
          <div style={{ width: 300, height: 3, background: C.ouro }} />
        </div>
        </Zoom>
      </Cam>
      <Frase l1="“lenga-lenga" l2="horrorosa”" em={Math.max(0, tLenga - 6)} y={320} tamanho={100} />
      <Som arquivo={S.livro} em={tLenga} volume={0.8} />
      <Som arquivo={SFX.sopro} em={tLenga + 4} volume={0.35} />
    </Sala>
  );
};

/** 4. Profeta, jornalista, comediante: três rótulos colados num retrato de silhueta. */
const CenaProfeta: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const itens = [
    { p: "profeta", t: q("profeta") },
    { p: "jornalista de bobagens", t: q("jornalista") },
    { p: "comediante desleixado", t: q("comediante") },
  ];
  return (
    <Papel>
      <Cam dur={dur} de={1.22} ate={1.3} dx={-50}>
        <Zoom cortes={[q("jornalista") - 3, q("comediante") - 3]} origem="45% 48%" passo={-0.12}>
        <Svg>
          {/* moldura oval com o perfil em recorte */}
          <ellipse cx={540} cy={960} rx={230} ry={290} fill="#F7F1E3" stroke="#6B5A3E" strokeWidth={10} />
          <path d="M480,1200 C470,1120 440,1080 450,1020 C455,960 470,900 520,860 C560,830 610,840 630,880 C650,920 640,950 655,975 L640,990 C645,1010 630,1030 615,1035 C615,1060 600,1080 580,1085 C600,1120 610,1160 640,1200 Z" fill="#1C1A16" />
        </Svg>
        {itens.map((it, i) => {
          const u = prog(f, it.t - 4, it.t + 6, Easing.out(Easing.back(2)));
          return (
            <div key={it.p} style={{ position: "absolute", left: i === 1 ? 430 : 110, top: 760 + i * 170, transform: `rotate(${i % 2 ? 4 : -4}deg) scale(${0.6 + 0.4 * u})`, opacity: u, background: "#8E2B1E", color: "#F7F1E3", fontFamily: TITULO, fontWeight: 700, fontSize: 46, padding: "10px 26px", letterSpacing: "0.04em", whiteSpace: "nowrap" }}>
              {it.p}
            </div>
          );
        })}
        </Zoom>
      </Cam>
      <Rotulo texto="ENTREVISTA À PLAYBOY · 1964" y={300} tamanho={34} cor={C.tinta} />
      {itens.map((it, i) => (
        <Som key={i} arquivo={SFX.livro} em={it.t} volume={0.4} />
      ))}
    </Papel>
  );
};

/** 5. "Mas havia um livro que ele salvava": uma pilha no escuro, um livro iluminado. */
const CenaSalvava: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tLivro = q("livro");
  const luz = prog(f, tLivro - 4, tLivro + 12);
  return (
    <AbsoluteFill style={{ background: "#050403" }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 30% 40% at 50% 62%, rgba(242,200,130,${0.6 * luz}), rgba(0,0,0,0) 70%)` }} />
      <Cam dur={dur} de={1.0} ate={1.1} dx={0}>
        <Zoom cortes={[q("livro")]} origem="50% 65%" passo={0.4}>
        <Svg>
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={170 + i * 110} y={1000 + (i % 2) * 20} width={90} height={300 - (i % 3) * 30} fill={i === 3 ? `rgba(215,165,91,${0.3 + 0.7 * luz})` : "#1A1410"} stroke="#0A0806" strokeWidth={4} />
          ))}
          <rect x={60} y={1300} width={960} height={30} fill="#1A1410" />
        </Svg>
        </Zoom>
      </Cam>
      <Frase l1="um livro" l2="que ele salvava" em={Math.max(0, tLivro - 8)} y={320} tamanho={98} />
      <Som arquivo={S.coracao} em={tLivro} volume={0.4} />
    </AbsoluteFill>
  );
};

/** 6. O Duplo: na rua de Petersburgo, dois homens idênticos; o segundo ocupa a mesa do primeiro. */
const CenaDuplo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tId = q("identico");
  const tLugar = q("lugar");
  const chega = prog(f, tId - 10, tId + 20, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <Petersburgo paleta="noite" zoom={[1.1, 1.3]} pan={[60, -80]} acesas={0.4} lampiaoPerto={false} tilt={[320, 320]} />
      <Neve n={110} semente="nab-neve" forca={0.9} />
      <Cam dur={dur} de={1.0} ate={1.12}>
        <Zoom cortes={[tLugar]} origem="50% 70%" passo={0.18}>
          <Svg>
            <rect x={-40} y={1250} width={1160} height={700} fill="#CFCBC0" />
            <rect x={-40} y={1250} width={1160} height={14} fill="#9E9A90" />
            <Figura x={380} y={1340} h={420} pose="casaco" sentido={1} cor="#050403" semente="gol-a" balanco={0.5} />
            <g opacity={chega}>
              <Figura x={1000 - chega * 300} y={1340} h={420} pose="casaco" sentido={-1} cor="#050403" semente="gol-a" balanco={0.5} />
            </g>
          </Svg>
        </Zoom>
      </Cam>
      <Rotulo texto="O DUPLO · 1846" y={300} tamanho={44} />
      <Frase l1="um homem idêntico" l2="toma o lugar dele" em={Math.max(10, tId - 6)} em2={Math.max(16, tLugar - 6)} y={520} tamanho={80} />
      {[0, 10, 20, 30].map((p, k) => (
        <Som key={p} arquivo={S.passo(k)} em={tId - 10 + p} volume={0.3} />
      ))}
    </AbsoluteFill>
  );
};

/** 7. "Uma obra de arte perfeita": a citação das aulas, num cartão. */
const CenaPerfeita: React.FC<PropsCena> = ({ dur, q }) => {
  const tMelhor = q("melhor");
  const tObra = q("obra");
  return (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, #2A3A30, #070A08 80%)" }}>
      <Cam dur={dur} de={1.15} ate={1.24} dx={-40}>
        <Zoom cortes={[q("obra") - 2]} origem="50% 45%" passo={-0.15}>
        <div style={{ position: "absolute", left: 110, top: 640, width: 860, height: 520, transform: "rotate(-1.5deg)" }}>
          <Folha style={{ inset: 0 }} cor={PAPEL.claro} borda={0.4} />
          <div style={{ position: "absolute", left: 50, top: 34, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.24em", color: "#6E5A3E" }}>NABOKOV · LIÇÕES DE LITERATURA RUSSA</div>
          <Escrita
            linhas={["“A melhor coisa que ele escreveu", "me parece ser O Duplo. […]", "É uma obra de arte perfeita”"]}
            inicio={Math.max(4, tMelhor - 6)}
            fim={tObra + 30}
            style={{ position: "absolute", left: 50, top: 110, width: 780, fontFamily: TEXTO, fontStyle: "italic", fontSize: 58, lineHeight: 1.4 }}
          />
        </div>
        </Zoom>
      </Cam>
      <Rotulo texto="NAS AULAS" y={300} tamanho={40} />
      <Som arquivo={S.giz} em={Math.max(4, tMelhor - 6)} volume={0.45} />
    </AbsoluteFill>
  );
};

/** 8. A alfinetada: O Nariz, de Gógol, em recorte (o nariz de uniforme e chapéu). */
const CenaGogol: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tNariz = q("nariz");
  const u = Math.max(prog(f, 4, 20) * 0.75, prog(f, tNariz - 8, tNariz + 10, Easing.out(Easing.back(1.6))));
  return (
    <Papel>
      <Cam dur={dur} de={1.15} ate={1.25} dx={60}>
        <Zoom cortes={[q("nariz")]} origem="50% 60%" passo={-0.15}>
        <Svg>
          <g transform={`translate(540,${1320 - u * 40}) scale(${0.6 + 0.4 * u})`} opacity={u}>
            {/* o nariz de uniforme: corpo de casaca, chapéu de plumas, sem cabeça além do nariz */}
            <path d="M-110,0 L-90,-330 C-90,-380 90,-380 90,-330 L110,0 Z" fill="#1F2A3A" />
            {/* espada, dragonas e gola bordada: o nariz virou conselheiro de Estado */}
            <path d="M70,-120 L190,60" stroke="#B8B2A4" strokeWidth={8} />
            <path d="M60,-136 L84,-104" stroke="#D7A55B" strokeWidth={14} />
            <ellipse cx={-92} cy={-340} rx={34} ry={14} fill="#D7A55B" />
            <ellipse cx={92} cy={-340} rx={34} ry={14} fill="#D7A55B" />
            <path d="M-50,-372 L0,-320 L50,-372" stroke="#D7A55B" strokeWidth={10} fill="none" />
            <path d="M-110,0 L-104,-60 L104,-60 L110,0 Z" fill="#141C28" />
            {[0, 1, 2, 3].map((k) => (
              <circle key={k} cx={0} cy={-300 + k * 70} r={9} fill="#D7A55B" />
            ))}
            <path d="M-40,-380 C-60,-470 -40,-560 0,-600 C30,-560 60,-470 40,-380 Z" fill="#E7C9A8" stroke="#8A6A4A" strokeWidth={4} />
            <path d="M-90,-600 L90,-600 L70,-640 L-70,-640 Z" fill="#1A1410" />
            <path d="M60,-640 C110,-700 150,-690 170,-650" stroke="#F7F1E3" strokeWidth={10} fill="none" />
          </g>
        </Svg>
        </Zoom>
      </Cam>
      <Frase l1="“imitação descarada" l2="de O Nariz, de Gógol”" em={4} em2={Math.max(12, tNariz - 6)} y={300} tamanho={72} escuro />
      <Som arquivo={SFX.sopro} em={tNariz} volume={0.35} />
    </Papel>
  );
};

/** 9. Anos 1840: a linha do tempo, O Duplo lá atrás e os grandes romances adiante. */
const CenaAnos: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const marcos = [
    { ano: 1846, nome: "O Duplo", t: 0 },
    { ano: 1866, nome: "Crime e Castigo", t: q("muito") },
    { ano: 1869, nome: "O Idiota", t: q("grandes") },
    { ano: 1880, nome: "Os Irmãos Karamázov", t: q("romances") },
  ];
  const x = (a: number) => 170 + ((a - 1844) / 38) * 680;
  return (
    <Papel>
      <Cam dur={dur} de={1.17} ate={1.1} dx={-60}>
        <Zoom cortes={[q("muito")]} origem="50% 52%" passo={-0.12}>
        <Svg>
          <line x1={100} y1={1000} x2={980} y2={1000} stroke={C.tinta} strokeWidth={5} />
          {marcos.map((m, i) => {
            const u = prog(f, m.t - 2, m.t + 10);
            return (
              <g key={m.ano} opacity={i === 0 ? 1 : u}>
                <circle cx={x(m.ano)} cy={1000} r={i === 0 ? 22 : 14} fill={i === 0 ? "#8E2B1E" : C.tinta} />
                <text x={x(m.ano)} y={i % 2 ? 1080 : 950} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={40} fill={C.tinta}>{m.ano}</text>
                <text x={x(m.ano)} y={i % 2 ? 1130 : 900} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={i === 0 ? 46 : 32} fill={i === 0 ? "#8E2B1E" : "#5A4632"}>{m.nome}</text>
              </g>
            );
          })}
        </Svg>
        </Zoom>
      </Cam>
      <Frase l1="quase ninguém lia" l2="O Duplo" em={2} y={300} tamanho={92} escuro />
    </Papel>
  );
};

/** 10. A carta ao irmão: "dez vezes superior a Gente Pobre". */
const CenaIrmao: React.FC<PropsCena> = ({ dur, q }) => {
  const tDez = q("dez");
  return (
    <Sala>
      <Cam dur={dur} de={1.15} ate={1.22} dx={-50}>
        <Zoom cortes={[q("dez") - 4]} origem="50% 50%" passo={-0.15}>
        <div style={{ position: "absolute", left: 120, top: 640, width: 840, height: 520, transform: "rotate(1.5deg)" }}>
          <Folha style={{ inset: 0 }} cor={PAPEL.claro} borda={0.45} />
          <div style={{ position: "absolute", left: 50, top: 34, fontFamily: TITULO, fontWeight: 600, fontSize: 22, letterSpacing: "0.16em", color: "#6E5A3E" }}>AO IRMÃO MIKHAIL · 1º DE FEVEREIRO DE 1846</div>
          <Escrita linhas={["“Goliádkin está dez vezes", "acima de Gente Pobre.”"]} inicio={Math.max(6, tDez - 20)} fim={tDez + 30} style={{ position: "absolute", left: 50, top: 140, width: 760, fontFamily: TEXTO, fontStyle: "italic", fontSize: 66, lineHeight: 1.4 }} />
        </div>
        <Svg>
          <Vela x={930} y={1350} s={0.9} />
        </Svg>
        </Zoom>
      </Cam>
      <Rotulo texto="O PRÓPRIO DOSTOIÉVSKI" y={300} tamanho={40} />
      <Som arquivo={S.giz} em={Math.max(6, tDez - 20)} volume={0.5} />
    </Sala>
  );
};

/** 11. Dois meses depois: "Peguei nojo do Goliádkin". A vela se apaga. */
const CenaNojo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tNojo = q("nojo");
  const apaga = prog(f, tNojo + 10, dur, Easing.inOut(Easing.quad));
  return (
    <Sala luz={1 - apaga * 0.8}>
      <Cam dur={dur} de={1.15} ate={1.25}>
        <Zoom cortes={[q("nojo") - 4]} origem="50% 50%" passo={-0.15}>
        <div style={{ position: "absolute", left: 140, top: 660, width: 800, height: 420, transform: "rotate(-2deg)" }}>
          <Folha style={{ inset: 0 }} cor={PAPEL.claro} borda={0.5} />
          <div style={{ position: "absolute", left: 50, top: 34, fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.24em", color: "#6E5A3E" }}>1º DE ABRIL DE 1846</div>
          <Escrita linhas={["“Peguei nojo do Goliádkin.”"]} inicio={Math.max(4, tNojo - 14)} fim={tNojo + 16} style={{ position: "absolute", left: 50, top: 160, width: 720, fontFamily: TEXTO, fontStyle: "italic", fontSize: 60 }} />
        </div>
        </Zoom>
      </Cam>
      <Rotulo texto="DOIS MESES DEPOIS" y={300} tamanho={40} />
      <Som arquivo={S.coracao} em={tNojo} volume={0.45} />
    </Sala>
  );
};

export const CENAS_NABOKOV: Record<string, React.FC<PropsCena>> = {
  nabokov: CenaNabokov,
  mediocre: CenaMediocre,
  crime: CenaCrime,
  profeta: CenaProfeta,
  salvava: CenaSalvava,
  duplo: CenaDuplo,
  perfeita: CenaPerfeita,
  gogol: CenaGogol,
  anos: CenaAnos,
  irmao: CenaIrmao,
  nojo: CenaNojo,
  livro: CenaLivro,
  chamada: CenaChamada,
};

// (evita aviso de importação não usada em builds estritos)
void interpolate;
void clamp;
void useContext;
void SemSom;
void Entra;
void W;
