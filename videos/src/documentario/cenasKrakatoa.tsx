import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Feixes, Poeira } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { SFX } from "../doc/som";
import { COR, TEXTO, TITULO, capaLocal, clamp, type Livro } from "../doc/tema";
import type { PropsCena } from "./Documentario";
import { Escrita, Folha, PAPEL, prog, suave, tremida } from "./papel";
import { Som } from "./som";

// Documentário "O nome do vulcão": o Krakatoa de 1883 e o Krakatit de Čapek (1924), livro "em breve".
// Mesmo acabamento do 49 e do 50: imagens de época em pan contínuo, páginas do livro escritas à pena,
// rótulos e citações em caixas escuras, nada por cima de texto. Conteúdo entre y=250 e 1380.

const W = 1080;
const H = 1920;
const K = { noite: "#120C0A", noite2: "#2A1712", brasa: "#8E2B1E", ouro: COR.dourado, papel: "#F1EDE0" } as const;
const S = { pena: "audio/sfx/doc/pena.ogg", sino: SFX.sino, vento: "audio/sfx/doc/vento.ogg", baque: "audio/sfx/doc/carimbo.ogg" } as const;

const IMG = {
  vulcao: ["historia/krakatit/krakatoa-27-maio-1883.jpg", 2507, 3178],
  p1: ["historia/krakatit/poente-chelsea-1883-1.jpg", 1997, 960],
  p2: ["historia/krakatit/poente-chelsea-1883-2.jpg", 1986, 970],
  p4: ["historia/krakatit/poente-chelsea-1883-4.jpg", 2025, 963],
  p5: ["historia/krakatit/poente-chelsea-1883-5.jpg", 2025, 974],
  p6: ["historia/krakatit/poente-chelsea-1883-6.jpg", 2025, 924],
} as const;

const anda = (f: number, dur: number) => interpolate(f, [0, dur], [0, 1], { ...clamp, easing: suave });

const Entra: React.FC<{ em: number; children: React.ReactNode; dur?: number; style?: React.CSSProperties }> = ({ em, children, dur = 14, style }) => {
  const f = useCurrentFrame();
  const u = prog(f, em, em + dur);
  return <div style={{ opacity: u, transform: `translateY(${(1 - u) * 22}px)`, filter: `blur(${(1 - u) * 6}px)`, ...style }}>{children}</div>;
};

const Caixa: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ background: "rgba(14,9,7,0.9)", padding: "8px 26px 12px", boxShadow: "0 10px 30px rgba(0,0,0,0.45)", ...style }}>{children}</div>
);

const Rotulo: React.FC<{ em?: number; texto: string; y?: number }> = ({ em = 0, texto, y = 270 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <Caixa>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 32, letterSpacing: "0.24em", color: K.papel }}>{texto}</div>
      </Caixa>
    </Entra>
  </AbsoluteFill>
);

const Citacao: React.FC<{ em: number; texto: string; autor?: string; y?: number; tamanho?: number; cor?: string }> = ({ em, texto, autor, y = 1100, tamanho = 58, cor = K.papel }) => (
  <AbsoluteFill style={{ alignItems: "center", padding: `${y}px 70px 0` }}>
    <Entra em={em}>
      <Caixa style={{ padding: "18px 30px 22px" }}>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: tamanho, lineHeight: 1.2, color: cor, textAlign: "center" }}>{texto}</div>
        {autor ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.22em", color: K.ouro, marginTop: 14, textAlign: "center" }}>{autor}</div> : null}
      </Caixa>
    </Entra>
  </AbsoluteFill>
);

/** Imagem de época numa faixa do quadro, com pan contínuo; dissolve no escuro antes da legenda. */
const Imagem: React.FC<{ img: keyof typeof IMG; dur: number; largura?: number; cy?: number; de?: number; ate?: number; dx?: number; dy?: number }> = ({ img, dur, largura = 1180, cy = 800, de = 1.02, ate = 1.1, dx = 0, dy = 0 }) => {
  const f = useCurrentFrame();
  const [arq, w, h] = IMG[img];
  const alt = (largura * h) / w;
  const u = anda(f, dur);
  return (
    <AbsoluteFill style={{ background: K.noite }}>
      <div style={{ position: "absolute", left: (W - largura) / 2 + dx * (u - 0.5), top: cy - alt / 2 + dy * (u - 0.5), width: largura, height: alt, transform: `scale(${de + (ate - de) * u})`, transformOrigin: "50% 50%" }}>
        <Img src={staticFile(arq)} style={{ width: "100%", height: "100%" }} />
      </div>
      <AbsoluteFill style={{ background: `linear-gradient(180deg, ${K.noite} 0%, rgba(18,12,10,0) 12%, rgba(18,12,10,0) 66%, ${K.noite} 76%)` }} />
    </AbsoluteFill>
  );
};

const Trecho: React.FC<{ de: number; ate: number; children: React.ReactNode }> = ({ de, ate, children }) => (
  <Sequence from={de} durationInFrames={Math.max(1, ate - de)} layout="none">
    <AbsoluteFill>{children}</AbsoluteFill>
  </Sequence>
);

const Fundo: React.FC = () => <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 55% at 50% 40%, ${K.noite2}, ${K.noite} 78%)` }} />;

/** Página do livro, escrita à pena; nada por cima do texto. */
const Pagina: React.FC<{ dur: number; cabecalho: string; linhas: string[]; vermelho?: string[]; inicio: number; fim: number; inicioV?: number; tamanho?: number; tremer?: number }> = ({ dur, cabecalho, linhas, vermelho, inicio, fim, inicioV = 0, tamanho = 66, tremer }) => {
  const f = useCurrentFrame();
  const u = anda(f, dur);
  const tr = tremer !== undefined ? tremida(f, tremer, 16) : { x: 0, y: 0 };
  return (
    <AbsoluteFill style={{ transform: `translate(${tr.x}px, ${tr.y}px)` }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 42%, #4A2A18, #160C07 80%)" }} />
      <div style={{ position: "absolute", left: 100, right: 100, top: 330, height: 980, transform: `rotate(${-1.2 + 1 * u}deg) scale(${0.98 + 0.1 * u})` }}>
        <Folha style={{ inset: 0 }} cor="#EDE3C9">
          <div style={{ position: "absolute", inset: "60px 64px", color: PAPEL.tinta }}>
            <div style={{ fontFamily: TITULO, fontSize: 28, letterSpacing: "0.22em", textAlign: "center" }}>{cabecalho}</div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: tamanho, lineHeight: 1.3, marginTop: 70 }}>
              <Escrita linhas={linhas} inicio={inicio} fim={fim} />
              {vermelho ? <div style={{ marginTop: 40 }}><Escrita linhas={vermelho} inicio={inicioV} fim={dur - 8} corTinta={PAPEL.vermelho} /></div> : null}
            </div>
            <div style={{ position: "absolute", left: 0, bottom: 0, fontFamily: TITULO, fontSize: 22, letterSpacing: "0.18em", color: "#7A6440" }}>KAREL ČAPEK · NOSSA TRADUÇÃO</div>
          </div>
        </Folha>
      </div>
      <Som arquivo={S.pena} em={inicio} volume={0.4} />
    </AbsoluteFill>
  );
};

// ================================================================ 1. o vulcão
const CenaVulcao: React.FC<PropsCena> = ({ dur }) => (
  <AbsoluteFill>
    <Imagem img="vulcao" dur={dur} largura={1080} cy={860} de={1.0} ate={1.08} dy={-80} />
    <Rotulo texto="KRAKATOA · INDONÉSIA" em={2} />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 1300 }}>
      <Entra em={8}>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 28, color: "#D9CDB8", background: "rgba(14,9,7,0.85)", padding: "4px 16px 6px" }}>o vulcão em maio de 1883, antes da grande explosão (litografia)</div>
      </Entra>
    </AbsoluteFill>
    <Som arquivo={S.vento} em={0} volume={0.35} />
  </AbsoluteFill>
);

// ================================================================ 2. ouvido a 4.800 km
const CenaOuvido: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t0 = q("quatro") - 4;
  const km = Math.round(interpolate(f, [t0, t0 + 50], [0, 4800], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill>
      <Imagem img="vulcao" dur={dur} largura={1300} cy={760} de={1.08} ate={1.16} dy={-60} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1010, opacity: prog(f, t0, t0 + 10) }}>
        <Caixa style={{ padding: "6px 44px 16px", textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 150, lineHeight: 1.05, color: K.papel, fontVariantNumeric: "tabular-nums" }}>{km.toLocaleString("pt-BR")} km</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.24em", color: K.ouro }}>ATÉ ONDE SE OUVIU O ESTRONDO</div>
        </Caixa>
      </AbsoluteFill>
      <Som arquivo={S.baque} em={t0} volume={0.5} />
    </AbsoluteFill>
  );
};

// ================================================================ 3. o céu vermelho; os bombeiros
const CenaCeu: React.FC<PropsCena> = ({ dur, q }) => {
  const t1 = q("Nos") - 4;
  return (
    <AbsoluteFill>
      <Trecho de={0} ate={t1}>
        <Imagem img="p4" dur={t1} largura={1900} cy={790} dx={-260} de={1.0} ate={1.06} />
        <Rotulo texto="MESES DE POENTES VERMELHOS" em={q("pôr") - 6} />
      </Trecho>
      <Trecho de={t1} ate={dur}>
        <Imagem img="p5" dur={dur - t1} largura={1900} cy={790} dx={240} de={1.06} ate={1.0} />
        <Citacao em={q("bombeiros") - t1 - 4} texto="chamaram os bombeiros para apagar um incêndio… que era o céu" y={1110} tamanho={50} />
      </Trecho>
    </AbsoluteFill>
  );
};

// ================================================================ 4. Londres, novembro de 1883
const CenaLondres: React.FC<PropsCena> = ({ dur }) => (
  <AbsoluteFill>
    <Imagem img="p1" dur={dur} largura={1900} cy={790} dx={-200} de={1.0} ate={1.06} />
    <Rotulo texto="LONDRES · 26 DE NOVEMBRO DE 1883" em={2} />
    <AbsoluteFill style={{ alignItems: "center", paddingTop: 1170 }}>
      <Entra em={8}>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 30, color: "#D9CDB8", background: "rgba(14,9,7,0.85)", padding: "4px 18px 6px" }}>esboço em cor de William Ascroft</div>
      </Entra>
    </AbsoluteFill>
  </AbsoluteFill>
);

// ================================================================ 5. o nome: Krakatit
const CenaNome: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const tk = q("Krakatit") - 6;
  return (
    <AbsoluteFill>
      <Imagem img="p6" dur={dur} largura={2000} cy={780} dx={-140} de={1.0} ate={1.06} />
      <Rotulo texto="PRAGA · KAREL ČAPEK" em={q("Praga") - 4} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1080, opacity: prog(f, tk, tk + 12), transform: `scale(${1.08 - 0.08 * prog(f, tk, tk + 16)})` }}>
        <Caixa style={{ padding: "6px 48px 18px" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 132, letterSpacing: "0.04em", color: K.ouro }}>Krakatit</div>
        </Caixa>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================================================================ 6. 1924 (gancho de 1/3)
const CenaLaco: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const u = anda(f, dur);
  return (
    <AbsoluteFill>
      <Fundo />
      <Poeira n={40} semente="laco-krakatit" cor="#E8B07A" forca={0.5} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 300, transform: `scale(${1 + 0.06 * u})` }}>
        <Entra em={q("mil") - 6}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 230, color: K.papel, lineHeight: 1 }}>1924</div>
        </Entra>
        <Entra em={q("frio") - 8}>
          <Caixa style={{ marginTop: 30 }}>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 52, color: K.ouro }}>e ainda dá frio na espinha</div>
          </Caixa>
        </Entra>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================================================================ 7. Prokop
const CenaProkop: React.FC<PropsCena> = ({ dur }) => (
  <Pagina dur={dur} cabecalho="KRAKATIT · CAPÍTULO I" linhas={["— Você ainda", "trabalha com", "explosivos?", "— Ainda."]} inicio={2} fim={dur - 6} />
);

// ================================================================ 8. explode sozinho
const CenaSozinho: React.FC<PropsCena> = ({ dur, q }) => (
  <Pagina dur={dur} cabecalho="KRAKATIT · CAPÍTULO I" linhas={["“…aquilo explode", "sozinho…"]} vermelho={["Eu só deixei", "o pó na mesa.”"]} inicio={2} fim={Math.max(20, q("explode") + 6)} inicioV={Math.max(24, q("explode") + 8)} tremer={q("explode") + 2} />
);

// ================================================================ 9. o grito
const CenaGrita: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t = q("Krakatit") - 4;
  const tr = tremida(f, t + 2, 12);
  return (
    <AbsoluteFill style={{ transform: `translate(${tr.x}px, ${tr.y}px)` }}>
      <Imagem img="p6" dur={dur} largura={2100} cy={780} dx={160} de={1.06} ate={1.12} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 640, opacity: prog(f, t, t + 8), transform: `scale(${1.15 - 0.15 * prog(f, t, t + 12)})` }}>
        <Caixa style={{ padding: "10px 50px 22px" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 150, color: K.papel }}>Krakatit!</div>
        </Caixa>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================================================================ 10. 150 gramas
const CenaGramas: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t0 = q("cento") - 4;
  const g = Math.round(interpolate(f, [t0, t0 + 30], [0, 150], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <AbsoluteFill>
      <Fundo />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 420, opacity: prog(f, t0, t0 + 10) }}>
        <Caixa style={{ padding: "6px 50px 16px", textAlign: "center" }}>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 190, lineHeight: 1.05, color: K.papel, fontVariantNumeric: "tabular-nums" }}>{g} g</div>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 26, letterSpacing: "0.24em", color: K.ouro }}>NUM POTE DE PORCELANA</div>
        </Caixa>
      </AbsoluteFill>
      <Citacao em={q("Isso") - 4} texto="“Isso arrebenta Praga inteira.”" autor="KRAKATIT, CAPÍTULO I" y={980} tamanho={60} />
    </AbsoluteFill>
  );
};

// ================================================================ 11. em átomos (gancho de 2/3)
const CenaFebre: React.FC<PropsCena> = ({ dur, q }) => (
  <Pagina dur={dur} cabecalho="KRAKATIT · CAPÍTULO III" linhas={["“Em pó.", "Em moléculas.", "Em átomos.”"]} vermelho={["“Eu descobri", "as explosões atômicas.”"]} inicio={Math.max(2, q("pó") - 8)} fim={q("átomos") + 10} inicioV={q("eu") - 4} tamanho={64} />
);

// ================================================================ 12. 1924 → 1945
const CenaAno: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const t1 = q("Vinte") - 6;
  const linha = prog(f, t1, t1 + 30, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Fundo />
      <div style={{ position: "absolute", left: 160, right: 160, top: 760, height: 4, background: "rgba(241,237,224,0.25)" }} />
      <div style={{ position: "absolute", left: 160, width: (W - 320) * linha, top: 760, height: 4, background: K.ouro }} />
      <div style={{ position: "absolute", left: 60, width: 200, top: 560, textAlign: "center" }}>
        <Entra em={2}><Caixa><div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 72, color: K.papel }}>1924</div><div style={{ fontFamily: TITULO, fontSize: 22, letterSpacing: "0.2em", color: K.ouro }}>KRAKATIT</div></Caixa></Entra>
      </div>
      <div style={{ position: "absolute", right: 60, width: 220, top: 560, textAlign: "center", opacity: prog(f, t1 + 24, t1 + 34) }}>
        <Caixa><div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 72, color: K.papel }}>1945</div><div style={{ fontFamily: TITULO, fontSize: 22, letterSpacing: "0.2em", color: K.ouro }}>HIROSHIMA</div></Caixa>
      </div>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 840, opacity: prog(f, t1 + 10, t1 + 22) }}>
        <Caixa><div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 52, color: K.ouro }}>21 anos</div></Caixa>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ================================================================ 13. a caçada
const CenaCacada: React.FC<PropsCena> = ({ dur, q }) => (
  <AbsoluteFill>
    <Imagem img="p2" dur={dur} largura={1900} cy={790} dx={220} de={1.04} ate={1.1} />
    <Citacao em={q("caçar") - 4} texto="Gente poderosa quer a fórmula." y={1110} tamanho={54} cor={K.ouro} />
  </AbsoluteFill>
);

// ================================================================ 14. o livro (em breve) e 15. a chamada
const CenaLivroK: React.FC<PropsCena> = ({ livro, q }) => {
  const f = useCurrentFrame();
  if (!livro) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${50 + Math.sin(f / 40) * 6}% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.2} angulo={14} x={55} />
      <Poeira n={45} semente="livro-krakatit" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Livro3D livro={livro as Livro} src={capaLocal(livro as Livro)} largura={520} inicio={-60} angulo={32} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", color: COR.dourado, opacity: prog(f, q("traduzindo") - 4, q("traduzindo") + 10), textAlign: "center" }}>TRADUÇÃO DIRETA DO TCHECO · EM BREVE</div>
      </AbsoluteFill>
      <Som arquivo={SFX.livro} em={20} volume={0.5} />
    </AbsoluteFill>
  );
};

const CenaChamadaK: React.FC<PropsCena> = ({ livro, dur }) => {
  const f = useCurrentFrame();
  const sai = 1 - prog(f, dur - 16, dur - 8);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.18} angulo={14} x={55} />
      <Poeira n={45} semente="chamada-krakatit" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560, transform: `scale(${1 + f * 0.0008})`, opacity: sai }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, letterSpacing: "0.3em", color: COR.papel, opacity: prog(f, 0, 10) }}>SIGA O PERFIL</div>
        <div style={{ marginTop: 26, padding: "16px 44px 22px", border: `4px solid ${COR.dourado}`, boxShadow: `0 0 ${30 + 20 * Math.sin(f / 8)}px rgba(215,165,91,0.35)`, fontFamily: TITULO, fontWeight: 700, fontSize: 104, letterSpacing: "0.06em", color: COR.dourado, opacity: prog(f, 2, 12), transform: `scale(${1.2 - 0.2 * prog(f, 2, 14)})` }}>KRAKATIT</div>
        <div style={{ fontFamily: TEXTO, fontSize: 44, color: "#DDD3BC", marginTop: 34, opacity: prog(f, 8, 18) }}>em breve no Escaravelho</div>
        {livro ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 36, letterSpacing: "0.2em", color: COR.dourado, marginTop: 46, opacity: prog(f, 14, 24) }}>Nº {livro.numero} NO LINK DA BIO</div> : null}
      </AbsoluteFill>
      <Som arquivo={S.sino} em={0} volume={0.2} />
    </AbsoluteFill>
  );
};

export const CENAS_KRAKATOA: Record<string, React.FC<PropsCena>> = {
  vulcao: CenaVulcao,
  ouvido: CenaOuvido,
  ceu: CenaCeu,
  londres: CenaLondres,
  nome: CenaNome,
  laco: CenaLaco,
  prokop: CenaProkop,
  sozinho: CenaSozinho,
  grita: CenaGrita,
  gramas: CenaGramas,
  febre: CenaFebre,
  ano: CenaAno,
  cacada: CenaCacada,
  livro: CenaLivroK,
  chamada: CenaChamadaK,
};
void H;
