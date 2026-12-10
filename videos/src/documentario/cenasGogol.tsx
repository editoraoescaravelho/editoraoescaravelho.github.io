import React from "react";
import { AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Feixes, Poeira } from "../doc/efeitos";
import { Livro3D } from "../doc/Livro3D";
import { SFX } from "../doc/som";
import { COR, TEXTO, TITULO, capaLocal, clamp, type Livro } from "../doc/tema";
import type { PropsCena } from "./Documentario";
import { Escrita, Folha, PAPEL, prog, suave } from "./papel";
import { Som } from "./som";

// Documentário "O novo Gógol": a noite de Gente Pobre (maio de 1845) e o fracasso de O Duplo (1846).
// Mesmo acabamento do 49 e do 50: retratos de época em moldura, cartas escritas à pena,
// citações em caixas escuras, nada por cima de texto, nada nasce no meio do quadro.
// Conteúdo entre y=250 e y=1380; legenda a partir de 1440.

const W = 1080;
const N = { noite: "#0E1418", noite2: "#1C2830", branca: "#C9D2D6", branca2: "#E8E4D8", ouro: COR.dourado, papel: "#F1EDE0" } as const;
const S = { pena: "audio/sfx/doc/pena.ogg", sino: SFX.sino, relogio: "audio/sfx/doc/relogio.ogg", porta: "audio/sfx/madeira/metalLatch.ogg" } as const;

const RET = {
  dostoievski: ["autores/hd/dostoievski.jpg", 1500, 2014],
  belinski: ["historia/duplo/belinski.jpg", 489, 902],
  nekrassov: ["historia/duplo/nekrassov.jpg", 493, 921],
  grigorovitch: ["historia/duplo/grigorovitch.jpg", 474, 908],
  turgueniev: ["historia/duplo/turgueniev.jpg", 494, 859],
} as const;
type Ret = keyof typeof RET;

const anda = (f: number, dur: number) => interpolate(f, [0, dur], [0, 1], { ...clamp, easing: suave });

const Entra: React.FC<{ em: number; children: React.ReactNode; dur?: number; style?: React.CSSProperties }> = ({ em, children, dur = 14, style }) => {
  const f = useCurrentFrame();
  const u = prog(f, em, em + dur);
  return <div style={{ opacity: u, transform: `translateY(${(1 - u) * 22}px)`, filter: `blur(${(1 - u) * 6}px)`, ...style }}>{children}</div>;
};

/** Rótulo sempre numa caixa escura (nunca texto solto sobre imagem). */
const Rotulo: React.FC<{ em?: number; texto: string; y?: number }> = ({ em = 0, texto, y = 270 }) => (
  <AbsoluteFill style={{ alignItems: "center", paddingTop: y }}>
    <Entra em={em}>
      <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 32, letterSpacing: "0.24em", color: N.papel, background: "rgba(10,16,20,0.88)", padding: "8px 26px 10px" }}>{texto}</div>
    </Entra>
  </AbsoluteFill>
);

/** Nome embaixo do retrato, em caixa escura. */
const Nome: React.FC<{ em?: number; texto: string; sub?: string; y: number; x?: number }> = ({ em = 4, texto, sub, y, x }) => (
  <div style={{ position: "absolute", top: y, left: x === undefined ? 0 : x - 260, width: x === undefined ? W : 520, display: "flex", justifyContent: "center" }}>
    <Entra em={em}>
      <div style={{ background: "rgba(10,16,20,0.9)", padding: "8px 28px 12px", textAlign: "center" }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 62, color: N.papel, lineHeight: 1.1 }}>{texto}</div>
        {sub ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.24em", color: N.ouro, marginTop: 4 }}>{sub}</div> : null}
      </div>
    </Entra>
  </div>
);

/** Citação numa caixa escura. */
const Citacao: React.FC<{ em: number; texto: string; autor?: string; y?: number; tamanho?: number; cor?: string }> = ({ em, texto, autor, y = 1100, tamanho = 60, cor = N.papel }) => (
  <AbsoluteFill style={{ alignItems: "center", padding: `${y}px 70px 0` }}>
    <Entra em={em}>
      <div style={{ background: "rgba(10,16,20,0.9)", padding: "18px 30px 22px", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
        <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: tamanho, lineHeight: 1.2, color: cor, textAlign: "center" }}>{texto}</div>
        {autor ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 24, letterSpacing: "0.22em", color: N.ouro, marginTop: 14, textAlign: "center" }}>{autor}</div> : null}
      </div>
    </Entra>
  </AbsoluteFill>
);

/** Retrato em moldura dourada, com aproximação contínua. Altura h, centro (cx, cy). */
const Retrato: React.FC<{ r: Ret; dur: number; h?: number; cx?: number; cy?: number; de?: number; ate?: number; dx?: number; tom?: number; opacidade?: number }> = ({ r, dur, h = 820, cx = 540, cy = 720, de = 1.0, ate = 1.08, dx = 0, tom = 0, opacidade = 1 }) => {
  const f = useCurrentFrame();
  const [arq, w0, h0] = RET[r];
  const larg = (h * w0) / h0;
  const u = anda(f, dur);
  return (
    <div style={{ position: "absolute", left: cx - larg / 2 + dx * (u - 0.5), top: cy - h / 2, width: larg, height: h, transform: `scale(${de + (ate - de) * u})`, transformOrigin: "50% 40%", border: `7px solid ${COR.dourado}`, boxShadow: "0 0 0 3px #0A1014, 0 30px 70px rgba(0,0,0,0.6)", overflow: "hidden", opacity: opacidade }}>
      <Img src={staticFile(arq)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `sepia(${0.25 + tom}) contrast(1.04) brightness(${1 - tom * 0.35})` }} />
    </div>
  );
};

const Fundo: React.FC<{ tipo?: "noite" | "branca" | "mesa" }> = ({ tipo = "noite" }) =>
  tipo === "branca" ? (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${N.branca} 0%, ${N.branca2} 55%, #B9C2C2 100%)` }} />
  ) : tipo === "mesa" ? (
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 50% at 50% 42%, #5A3B1E, #1C1108 80%)" }} />
  ) : (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 55% at 50% 40%, ${N.noite2}, ${N.noite} 78%)` }} />
  );

/** Trecho de uma cena (imagem diferente, relógio próprio). */
const Trecho: React.FC<{ de: number; ate: number; children: React.ReactNode }> = ({ de, ate, children }) => (
  <Sequence from={de} durationInFrames={Math.max(1, ate - de)} layout="none">
    <AbsoluteFill>{children}</AbsoluteFill>
  </Sequence>
);

/** Carta em papel, escrita à pena; nada por cima do texto. */
const Carta: React.FC<{ dur: number; cabecalho: string; linhas: string[]; vermelho?: string[]; inicio: number; fim: number; inicioV?: number; rodape: string }> = ({ dur, cabecalho, linhas, vermelho, inicio, fim, inicioV = 0, rodape }) => {
  const f = useCurrentFrame();
  const u = anda(f, dur);
  return (
    <AbsoluteFill>
      <Fundo tipo="mesa" />
      <div style={{ position: "absolute", left: 100, right: 100, top: 330, height: 980, transform: `rotate(${-1.4 + 1.1 * u}deg) scale(${0.98 + 0.1 * u})` }}>
        <Folha style={{ inset: 0 }} cor="#EDE3C9">
          <div style={{ position: "absolute", inset: "60px 64px", color: PAPEL.tinta }}>
            <div style={{ fontFamily: TITULO, fontSize: 28, letterSpacing: "0.2em", textAlign: "right" }}>{cabecalho}</div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 64, lineHeight: 1.3, marginTop: 70 }}>
              <Escrita linhas={linhas} inicio={inicio} fim={fim} />
              {vermelho ? <div style={{ marginTop: 40 }}><Escrita linhas={vermelho} inicio={inicioV} fim={dur - 8} corTinta={PAPEL.vermelho} /></div> : null}
            </div>
            <div style={{ position: "absolute", left: 0, bottom: 0, fontFamily: TITULO, fontSize: 22, letterSpacing: "0.18em", color: "#7A6440" }}>{rodape}</div>
          </div>
        </Folha>
      </div>
      <Som arquivo={S.pena} em={inicio} volume={0.45} />
    </AbsoluteFill>
  );
};

// ================================================================ 1. a noite branca, quatro da manhã
const CenaNoite: React.FC<PropsCena> = ({ dur, q }) => {
  const t1 = q("Dostoiévski") - 4;
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Trecho de={0} ate={t1}>
        <Fundo tipo="branca" />
        <Poeira n={40} semente="noite-branca" cor="#FFFFFF" forca={0.5} />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", paddingBottom: 300 }}>
          <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.3em", color: "#3A4A50" }}>PETERSBURGO</div>
          <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 132, color: "#24323A", lineHeight: 1.05, marginTop: 10 }}>maio de 1845</div>
          <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 50, color: "#3A4A50", marginTop: 18, opacity: prog(f, q("branca") - 6, q("branca") + 8) }}>uma noite branca, clara como o dia</div>
        </AbsoluteFill>
      </Trecho>
      <Trecho de={t1} ate={dur}>
        <Fundo tipo="branca" />
        <Retrato r="dostoievski" dur={dur - t1} h={790} cy={755} de={1.04} ate={1.0} />
        <Nome em={4} texto="Fiódor Dostoiévski" sub="23 ANOS" y={1175} />
        <AbsoluteFill style={{ alignItems: "flex-end", padding: "270px 70px 0 0" }}>
          <Entra em={q("quatro") - t1 - 4}>
            <div style={{ background: "rgba(10,16,20,0.9)", padding: "8px 22px 12px", fontFamily: TITULO, fontWeight: 600, fontSize: 40, color: N.papel }}>4h da manhã</div>
          </Entra>
        </AbsoluteFill>
        <Som arquivo={S.relogio} em={q("quatro") - t1 - 4} volume={0.35} />
      </Trecho>
    </AbsoluteFill>
  );
};

// ================================================================ 2. a campainha: Grigoróvitch e Nekrássov
const CenaCampainha: React.FC<PropsCena> = ({ dur, q }) => {
  const t1 = q("Passaram") - 4;
  const t2 = q("abraçam") - 4;
  return (
    <AbsoluteFill>
      <Trecho de={0} ate={t1}>
        <Fundo />
        <Retrato r="grigorovitch" dur={t1} h={620} cx={290} cy={700} de={1.0} ate={1.05} />
        <Retrato r="nekrassov" dur={t1} h={620} cx={790} cy={700} de={1.05} ate={1.0} />
        <Nome em={q("Grigoróvitch") - 4} texto="Grigoróvitch" y={1050} x={290} />
        <Nome em={q("Nekrássov") - 4} texto="Nekrássov" y={1050} x={790} />
        <Som arquivo={S.porta} em={2} volume={0.5} />
      </Trecho>
      <Trecho de={t1} ate={t2}>
        <Fundo tipo="mesa" />
        <ManuscritoGentePobre dur={t2 - t1} />
      </Trecho>
      <Trecho de={t2} ate={dur}>
        <Fundo />
        {/* os três lado a lado, sem um retrato por cima do outro */}
        <Retrato r="grigorovitch" dur={dur - t2} h={440} cx={190} cy={760} de={1.0} ate={1.04} />
        <Retrato r="dostoievski" dur={dur - t2} h={560} cx={540} cy={720} de={1.0} ate={1.05} />
        <Retrato r="nekrassov" dur={dur - t2} h={440} cx={890} cy={760} de={1.0} ate={1.04} />
        <Rotulo texto="QUASE CHORANDO" em={2} />
      </Trecho>
    </AbsoluteFill>
  );
};

const ManuscritoGentePobre: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const u = anda(f, dur);
  return (
    <div style={{ position: "absolute", left: 160, right: 160, top: 360, height: 900, transform: `rotate(${1.5 - 2 * u}deg) scale(${1 + 0.06 * u})`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
      <Folha style={{ inset: 0 }} cor="#EFE6D2">
        <div style={{ position: "absolute", inset: 40, border: `3px double ${PAPEL.tinta}` }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: PAPEL.tinta, fontFamily: TITULO }}>
          <div style={{ fontSize: 30, letterSpacing: "0.3em" }}>F. DOSTOIÉVSKI</div>
          <div style={{ width: 220, height: 3, background: PAPEL.tinta, margin: "26px 0" }} />
          <div style={{ fontSize: 110, fontWeight: 700, fontStyle: "italic", lineHeight: 1.05 }}>
            <Escrita linhas={["Gente", "Pobre"]} inicio={2} fim={Math.max(24, Math.round(dur * 0.6))} />
          </div>
          <div style={{ width: 220, height: 3, background: PAPEL.tinta, margin: "26px 0" }} />
          <div style={{ fontSize: 28, letterSpacing: "0.26em" }}>MANUSCRITO · 1845</div>
        </div>
      </Folha>
    </div>
  );
};

// ================================================================ 3. "Um novo Gógol apareceu!"
const CenaGogol: React.FC<PropsCena> = ({ dur, q }) => (
  <AbsoluteFill>
    <Fundo />
    <Retrato r="belinski" dur={dur} h={620} cy={790} de={1.0} ate={1.06} />
    <Nome em={q("Vissarion") - 4} texto="Vissarion Bielínski" sub="CRÍTICO" y={1125} />
    <Citacao em={q("novo") - 4} texto="“Um novo Gógol apareceu!”" autor="NEKRÁSSOV" y={260} tamanho={56} />
  </AbsoluteFill>
);

// ================================================================ 4. cogumelos
const CenaCogumelos: React.FC<PropsCena> = ({ dur, q }) => (
  <AbsoluteFill>
    <Fundo />
    <Retrato r="belinski" dur={dur} h={720} cy={640} de={1.0} ate={1.06} />
    <Citacao em={q("com") - 4} texto="“Com vocês, Gógols nascem como cogumelos.”" autor="BIELÍNSKI" y={1060} tamanho={56} />
  </AbsoluteFill>
);

// ================================================================ 5. "O senhor mesmo entende o que escreveu?"
const CenaEntende: React.FC<PropsCena> = ({ dur, q }) => {
  const t1 = q("Bielínski") - 4;
  return (
    <AbsoluteFill>
      <Trecho de={0} ate={t1}>
        <Fundo />
        <Retrato r="dostoievski" dur={t1} h={760} cy={740} de={1.0} ate={1.05} />
        <Rotulo texto="NO TERCEIRO DIA" em={2} />
      </Trecho>
      <Trecho de={t1} ate={dur}>
        <Fundo />
        <Retrato r="belinski" dur={dur - t1} h={700} cy={640} de={1.0} ate={1.07} />
        <Citacao em={q("senhor") - t1 - 4} texto="“O senhor mesmo entende o que escreveu?”" autor="BIELÍNSKI" y={1030} tamanho={58} />
      </Trecho>
    </AbsoluteFill>
  );
};

// ================================================================ 6. o minuto mais encantador
const CenaMinuto: React.FC<PropsCena> = ({ dur, q }) => (
  <AbsoluteFill>
    <Fundo tipo="branca" />
    <Retrato r="dostoievski" dur={dur} h={740} cy={640} de={1.0} ate={1.06} />
    <Citacao em={q("foi") - 4} texto="“o minuto mais encantador de toda a minha vida”" autor="DOSTOIÉVSKI, 1877" y={1060} tamanho={54} />
  </AbsoluteFill>
);

// ================================================================ 7. um ano depois (gancho de 1/3)
const CenaLaco: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Fundo />
      <Retrato r="belinski" dur={dur} h={660} cy={760} de={1.0} ate={1.05} tom={0.6 * prog(f, 0, dur)} />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 270 }}>
        <Entra em={0} dur={10}>
          <div style={{ background: "rgba(10,16,20,0.9)", padding: "6px 34px 12px", fontFamily: TITULO, fontWeight: 700, fontSize: 84, color: N.papel }}>Um ano depois</div>
        </Entra>
      </AbsoluteFill>
      <Citacao em={q("O") - 4} texto="O que aconteceu no meio do caminho?" y={1140} tamanho={52} cor={N.ouro} />
    </AbsoluteFill>
  );
};

// ================================================================ 8. O Duplo (a assinatura dupla da capa)
const CenaDuplo: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const u = anda(f, dur);
  const m = staticFile("ilustracoes/mascaras/Capa_01_assinaturas.webp");
  const acende = prog(f, q("Duplo") - 10, q("Duplo") + 8);
  return (
    <AbsoluteFill>
      <Fundo />
      <div style={{ position: "absolute", left: 90, width: 900, top: 520, height: 343, transform: `scale(${0.98 + 0.1 * u})`, filter: `drop-shadow(0 0 ${8 + 14 * acende}px ${COR.dourado})` }}>
        <Img src={m} style={{ width: "100%", height: "100%", filter: "brightness(0) invert(1) sepia(1) saturate(2.4) hue-rotate(-12deg) brightness(0.92)" }} />
      </div>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1000 }}>
        <Entra em={q("Duplo") - 4}>
          <div style={{ background: "rgba(10,16,20,0.9)", padding: "4px 40px 14px", fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: 110, color: N.ouro }}>O Duplo</div>
        </Entra>
      </AbsoluteFill>
      <Rotulo texto="UM FUNCIONÁRIO E O SEU IGUAL" em={q("funcionário") - 4} />
    </AbsoluteFill>
  );
};

// ================================================================ 9. a leitura: Turguêniev vai embora
const CenaLeitura: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const sai = prog(f, q("embora") - 6, q("embora") + 22, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill>
      <Fundo />
      <Retrato r="belinski" dur={dur} h={600} cx={300} cy={700} de={1.0} ate={1.05} />
      <Retrato r="turgueniev" dur={dur} h={600} cx={780 + sai * 700} cy={700} de={1.0} ate={1.05} opacidade={1 - sai * 0.4} />
      <Nome em={4} texto="Bielínski" y={1040} x={300} />
      <div style={{ opacity: 1 - sai }}>
        <Nome em={q("Turguêniev") - 4} texto="Turguêniev" y={1040} x={780} />
      </div>
      <Rotulo texto="DEZEMBRO DE 1845 · A LEITURA" em={2} />
    </AbsoluteFill>
  );
};

// ================================================================ 10. a carta de fevereiro
const CenaDez: React.FC<PropsCena> = ({ dur, q }) => (
  <Carta dur={dur} cabecalho="AO IRMÃO, 1º DE FEVEREIRO DE 1846" linhas={["“…é dez vezes", "melhor que", "Gente Pobre.”"]} inicio={2} fim={dur - 8} rodape="DOSTOIÉVSKI · TRADUÇÃO NOSSA" />
);

// ================================================================ 11. a revista
const CenaRevista: React.FC<PropsCena> = ({ dur }) => {
  const f = useCurrentFrame();
  const u = anda(f, dur);
  return (
    <AbsoluteFill>
      <Fundo tipo="mesa" />
      <div style={{ position: "absolute", left: 130, right: 130, top: 380, height: 860, transform: `translateY(${20 - 40 * u}px) rotate(${-2 + 2 * u}deg) scale(${0.98 + 0.1 * u})`, boxShadow: "0 30px 60px rgba(0,0,0,0.55)" }}>
        <Folha style={{ inset: 0 }} cor="#EFE6D2">
          <div style={{ position: "absolute", inset: 34, border: `3px double ${PAPEL.tinta}` }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", color: PAPEL.tinta }}>
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontSize: 50, letterSpacing: "0.1em", lineHeight: 1.15 }}>ANAIS DA PÁTRIA</div>
            <div style={{ fontFamily: TITULO, fontSize: 28, letterSpacing: "0.3em", marginTop: 10, color: "#7A6440" }}>FEVEREIRO DE 1846</div>
            <div style={{ width: 260, height: 3, background: PAPEL.tinta, margin: "34px 0" }} />
            <div style={{ fontFamily: TITULO, fontWeight: 700, fontStyle: "italic", fontSize: 110, lineHeight: 1.04 }}>O Duplo</div>
            <div style={{ fontFamily: TEXTO, fontStyle: "italic", fontSize: 40, marginTop: 18, color: "#5E4B32" }}>As aventuras do senhor Goliádkin</div>
          </div>
        </Folha>
      </div>
      <Som arquivo={SFX.pagina} em={2} volume={0.4} />
    </AbsoluteFill>
  );
};

// ================================================================ 12. a carta de abril (gancho de 2/3)
const CenaAbril: React.FC<PropsCena> = ({ dur, q }) => (
  <Carta dur={dur} cabecalho="AO IRMÃO, 1º DE ABRIL DE 1846" linhas={["“Bielínski e todos", "estão descontentes", "comigo.”"]} vermelho={["“Peguei nojo", "do Goliádkin.”"]} inicio={2} fim={q("Peguei") - 8} inicioV={q("Peguei") - 6} rodape="DOSTOIÉVSKI · TRADUÇÃO NOSSA" />
);

// ================================================================ 13. a crítica
const CenaCritica: React.FC<PropsCena> = ({ dur, q }) => (
  <AbsoluteFill>
    <Fundo />
    <Retrato r="belinski" dur={dur} h={700} cy={640} de={1.0} ate={1.08} tom={0.3} />
    <Citacao em={q("o") - 4} texto="“o autor ainda não tem o tato da medida e da harmonia”" autor="BIELÍNSKI, 1846" y={1040} tamanho={52} />
  </AbsoluteFill>
);

// ================================================================ 14. o veredito, trinta anos depois
const CenaVeredito: React.FC<PropsCena> = ({ dur, q }) => {
  const f = useCurrentFrame();
  const u = anda(f, dur);
  const m = staticFile("ilustracoes/mascaras/Capa_01_assinaturas.webp");
  return (
    <AbsoluteFill>
      <Fundo />
      <Feixes forca={0.18} angulo={10} x={50} />
      <div style={{ position: "absolute", left: 140, width: 800, top: 520, height: 305, transform: `scale(${1 + 0.08 * u})`, opacity: 0.85, filter: `drop-shadow(0 0 14px ${COR.dourado})` }}>
        <Img src={m} style={{ width: "100%", height: "100%", filter: "brightness(0) invert(1) sepia(1) saturate(2.4) hue-rotate(-12deg) brightness(0.92)" }} />
      </div>
      <Rotulo texto="DIÁRIO DE UM ESCRITOR · 1877" em={2} />
      <Citacao em={q("a", 2) - 4} texto="“A forma não deu certo.”" y={930} tamanho={58} />
      <Citacao em={q("Mas") - 4} texto="“Mas nunca levei à literatura ideia mais séria.”" autor="DOSTOIÉVSKI" y={1110} tamanho={52} cor={N.ouro} />
    </AbsoluteFill>
  );
};

// ================================================================ 15. o livro e 16. a chamada
const CenaLivroG: React.FC<PropsCena> = ({ livro, q }) => {
  const f = useCurrentFrame();
  if (!livro) return null;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at ${50 + Math.sin(f / 40) * 6}% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.2} angulo={14} x={55} />
      <Poeira n={45} semente="livro-gogol" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 300 }}>
        <Livro3D livro={livro as Livro} src={capaLocal(livro as Livro)} largura={520} inicio={-60} angulo={32} />
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 1250 }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 30, letterSpacing: "0.2em", color: COR.dourado, opacity: prog(f, q("traduzimos") - 4, q("traduzimos") + 10), textAlign: "center" }}>NOVA TRADUÇÃO DIRETA DO RUSSO</div>
      </AbsoluteFill>
      <Som arquivo={SFX.livro} em={20} volume={0.5} />
    </AbsoluteFill>
  );
};

const CenaChamadaG: React.FC<PropsCena> = ({ b, livro, dur }) => {
  const f = useCurrentFrame();
  const sai = 1 - prog(f, dur - 16, dur - 8);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 55% at 50% 38%, ${COR.verdeMedio}, ${COR.verdeFundo} 72%)` }}>
      <Feixes forca={0.18} angulo={14} x={55} />
      <Poeira n={45} semente="chamada-gogol" />
      <AbsoluteFill style={{ alignItems: "center", paddingTop: 560, transform: `scale(${1 + f * 0.0008})`, opacity: sai }}>
        <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 44, letterSpacing: "0.3em", color: COR.papel, opacity: prog(f, 0, 10) }}>COMENTE</div>
        <div style={{ marginTop: 26, padding: "16px 44px 22px", border: `4px solid ${COR.dourado}`, boxShadow: `0 0 ${30 + 20 * Math.sin(f / 8)}px rgba(215,165,91,0.35)`, fontFamily: TITULO, fontWeight: 700, fontSize: 112, letterSpacing: "0.06em", color: COR.dourado, opacity: prog(f, 2, 12), transform: `scale(${1.2 - 0.2 * prog(f, 2, 14)})` }}>{String(b.palavra ?? "")}</div>
        <div style={{ fontFamily: TEXTO, fontSize: 44, color: "#DDD3BC", marginTop: 34, opacity: prog(f, 8, 18) }}>e receba o link da amostra grátis no direct</div>
        {livro ? <div style={{ fontFamily: TITULO, fontWeight: 600, fontSize: 36, letterSpacing: "0.2em", color: COR.dourado, marginTop: 46, opacity: prog(f, 14, 24) }}>OU Nº {livro.numero} NO LINK DA BIO</div> : null}
      </AbsoluteFill>
      <Som arquivo={S.sino} em={0} volume={0.2} />
    </AbsoluteFill>
  );
};

export const CENAS_GOGOL: Record<string, React.FC<PropsCena>> = {
  noite: CenaNoite,
  campainha: CenaCampainha,
  gogol: CenaGogol,
  cogumelos: CenaCogumelos,
  entende: CenaEntende,
  minuto: CenaMinuto,
  laco: CenaLaco,
  duplo: CenaDuplo,
  leitura: CenaLeitura,
  dez: CenaDez,
  revista: CenaRevista,
  abril: CenaAbril,
  critica: CenaCritica,
  veredito: CenaVeredito,
  livro: CenaLivroG,
  chamada: CenaChamadaG,
};
