import type { Conteudo } from "@/lib/modelo";
import { cn } from "@/lib/utils";

import { analisarSecao, progressoGeral, ROTULO_ESTADO, type Estado } from "./analise";
import { GRUPOS_MENU, SECOES_ADMIN } from "./estrutura";
import { Anel, Botao, Interruptor, Selo } from "./ui";

const TOM: Record<Estado, "verde" | "ambar" | "cinza" | "bordo" | "azul"> = {
  pronta: "verde",
  livre: "azul",
  parcial: "ambar",
  modelo: "ambar",
  vazia: "bordo",
  oculta: "cinza",
};

export function Painel({
  c,
  temMudancas,
  onIr,
  onAlternar,
}: {
  c: Conteudo;
  temMudancas: boolean;
  onIr: (id: string) => void;
  onAlternar: (id: string, ligado: boolean) => void;
}) {
  const progresso = progressoGeral(c, SECOES_ADMIN);
  const analises = SECOES_ADMIN.map((s) => ({ s, st: analisarSecao(c, s) }));
  const pendentes = analises.filter(
    (a) => a.st.estado === "modelo" || a.st.estado === "parcial" || a.st.estado === "vazia",
  );
  const proxima = pendentes[0];

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-5 py-8 sm:px-8">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#8a2342] via-[#6d1b36] to-[#3d0f20] p-7 text-white shadow-[0_20px_50px_rgba(90,20,40,0.28)] sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-[#f3d98b]/15 blur-3xl"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center">
          <Anel valor={progresso} />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-semibold uppercase tracking-[0.25em] text-[#f3d98b]">
              Visão geral
            </p>
            <h2 className="mt-1.5 font-display text-3xl italic leading-tight sm:text-4xl">
              {progresso >= 100
                ? "Seu presente está pronto!"
                : "Vamos deixar o presente com a cara de vocês"}
            </h2>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-white/80">
              {progresso >= 100
                ? "Tudo foi personalizado. Revise na prévia e publique quando quiser."
                : pendentes.length > 0
                  ? `${pendentes.length} ${pendentes.length === 1 ? "parte ainda tem" : "partes ainda têm"} o texto do modelo ou estão vazias. Cada uma que você personaliza deixa o presente mais único.`
                  : "Revise na prévia e publique quando quiser."}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              {proxima && (
                <Botao variante="ouro" tamanho="lg" onClick={() => onIr(proxima.s.id)}>
                  Continuar: {proxima.s.rotulo} →
                </Botao>
              )}
              <Botao
                tamanho="lg"
                onClick={() => onIr("publicar")}
                className="border-white/30 bg-white/10 text-white hover:bg-white/20"
              >
                {temMudancas ? "Publicar mudanças" : "Publicar e compartilhar"}
              </Botao>
            </div>
          </div>
        </div>
      </section>

      {GRUPOS_MENU.map((grupo) => (
        <section key={grupo}>
          <h3 className="mb-3 text-[12.5px] font-semibold uppercase tracking-[0.2em] text-[#8c8193]">
            {grupo}
          </h3>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {analises
              .filter((a) => a.s.grupo === grupo)
              .map(({ s, st }) => {
                const ligada = s.visibilidade ? c.secoes[s.visibilidade] !== false : true;
                return (
                  <article
                    key={s.id}
                    className={cn(
                      "group flex flex-col rounded-2xl border bg-white p-4 shadow-[0_1px_2px_rgba(60,30,40,0.04)] transition hover:-translate-y-0.5 hover:border-[#8a2342]/40 hover:shadow-[0_8px_24px_rgba(90,30,50,0.1)]",
                      ligada ? "border-[#e8dfd3]" : "border-[#e8dfd3] opacity-70",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => onIr(s.id)}
                      className="flex flex-1 flex-col text-left"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f6efe6] text-2xl">
                          {s.icone}
                        </span>
                        <Selo tom={TOM[st.estado]}>{ROTULO_ESTADO[st.estado]}</Selo>
                      </div>
                      <p className="mt-3 text-[15.5px] font-semibold text-[#2a2230]">{s.rotulo}</p>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-[#7a6f80]">
                        {s.descricao}
                      </p>
                      <p className="mt-3 text-[12.5px] text-[#a0949f]">
                        {st.total === 0
                          ? "Nada para editar"
                          : st.itens > 0
                            ? `${st.itens} ${st.itens === 1 ? "item" : "itens"}${st.modelo ? ` · ${st.modelo} do modelo` : ""}`
                            : st.modelo
                              ? `${st.modelo} ${st.modelo === 1 ? "texto" : "textos"} do modelo`
                              : "Personalizada"}
                      </p>
                    </button>
                    <div className="mt-3 flex items-center justify-between border-t border-[#f0e9df] pt-3">
                      <button
                        type="button"
                        onClick={() => onIr(s.id)}
                        className="text-[13.5px] font-medium text-[#8a2342] hover:underline"
                      >
                        Editar →
                      </button>
                      {s.visibilidade ? (
                        <span className="flex items-center gap-2 text-[12.5px] text-[#8c8193]">
                          {ligada ? "Visível" : "Oculta"}
                          <Interruptor
                            ligado={ligada}
                            onChange={(v) => onAlternar(s.id, v)}
                            rotulo={`Mostrar ${s.rotulo} no presente`}
                          />
                        </span>
                      ) : (
                        <span className="text-[12.5px] text-[#a0949f]">Sempre visível</span>
                      )}
                    </div>
                  </article>
                );
              })}
          </div>
        </section>
      ))}
    </div>
  );
}
