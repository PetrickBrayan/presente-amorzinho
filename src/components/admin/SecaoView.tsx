import { useMemo } from "react";

import type { Conteudo } from "@/lib/modelo";
import { PADRAO, TEXTOS_DEF } from "@/lib/padrao";

import { analisarSecao, ROTULO_ESTADO } from "./analise";
import { CampoEditor } from "./Campos";
import { EditorLista } from "./EditorLista";
import { CAMPOS_CONFIG, CAMPOS_SEGREDO, COLECOES } from "./esquema";
import type { SecaoAdmin } from "./estrutura";
import { Botao, Cartao, Interruptor, Recolhivel, Selo } from "./ui";

export function SecaoView({
  secao,
  c,
  editar,
  onVerNaPrevia,
  onFoco,
}: {
  secao: SecaoAdmin;
  c: Conteudo;
  editar: (novo: Conteudo) => void;
  onVerNaPrevia: () => void;
  onFoco: () => void;
}) {
  const st = analisarSecao(c, secao);
  const ligada = secao.visibilidade ? c.secoes[secao.visibilidade] !== false : true;

  const opcoesDinamicas = useMemo(
    () => ({ faixaId: c.faixas.map((f) => ({ valor: f.id, rotulo: f.nome || f.arquivo })) }),
    [c.faixas],
  );

  const grupos = secao.textos ?? [];
  const colecoes = (secao.listas ?? [])
    .map((chave) => COLECOES.find((d) => d.chave === chave)!)
    .filter(Boolean);

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-start gap-4">
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-3xl shadow-sm ring-1 ring-[#e8dfd3]">
          {secao.icone}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-3xl italic leading-tight text-[#2a2230]">
            {secao.rotulo}
          </h2>
          <p className="mt-1 max-w-xl text-[14.5px] leading-snug text-[#7a6f80]">
            {secao.descricao}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Selo
              tom={
                st.estado === "pronta"
                  ? "verde"
                  : st.estado === "oculta"
                    ? "cinza"
                    : st.estado === "vazia"
                      ? "bordo"
                      : st.estado === "livre"
                        ? "azul"
                        : "ambar"
              }
            >
              {ROTULO_ESTADO[st.estado]}
            </Selo>
            {secao.ancora && (
              <Botao tamanho="sm" onClick={onVerNaPrevia}>
                👁 Ver na prévia
              </Botao>
            )}
          </div>
        </div>
        {secao.visibilidade && (
          <label className="flex items-center gap-3 rounded-xl border border-[#e8dfd3] bg-white px-4 py-3 text-[14px] font-medium text-[#2a2230]">
            Mostrar no presente
            <Interruptor
              ligado={ligada}
              rotulo={`Mostrar ${secao.rotulo} no presente`}
              onChange={(v) => editar({ ...c, secoes: { ...c.secoes, [secao.visibilidade!]: v } })}
            />
          </label>
        )}
      </header>

      {(secao.opcoes?.length ?? 0) > 0 && (
        <Cartao
          titulo="Opções da seção"
          descricao="Muda o visual desta parte. A prévia atualiza na hora."
        >
          <div className="space-y-5">
            {CAMPOS_CONFIG.filter((campo) => secao.opcoes?.includes(campo.chave)).map((campo) => (
              <CampoEditor
                key={campo.chave}
                campo={campo}
                idBase="opc"
                valor={(c.config as unknown as Record<string, unknown>)[campo.chave]}
                onChange={(v) => editar({ ...c, config: { ...c.config, [campo.chave]: v } })}
              />
            ))}
          </div>
        </Cartao>
      )}

      {colecoes.map((def) => (
        <Cartao
          key={def.chave}
          titulo={
            <span>
              {def.titulo}{" "}
              <span className="ml-1 text-[13px] font-normal text-[#a0949f]">
                ({(c[def.chave] as unknown[]).length})
              </span>
            </span>
          }
          descricao={def.descricao}
        >
          <EditorLista
            def={def}
            itens={c[def.chave] as never}
            opcoesDinamicas={opcoesDinamicas}
            onChange={(novos) => editar({ ...c, [def.chave]: novos })}
            onFoco={onFoco}
          />
        </Cartao>
      ))}

      {grupos.length > 0 && (
        <Recolhivel
          titulo="Títulos e frases da seção"
          descricao="Textos fixos. “Restaurar” volta ao texto do modelo."
          aberto={colecoes.length === 0}
        >
          <div className="space-y-5">
            {TEXTOS_DEF.filter((d) => grupos.includes(d[1])).map(
              ([chave, , rotulo, padrao, longo]) => (
                <div key={chave}>
                  <CampoEditor
                    campo={{ chave, rotulo, tipo: longo ? "longo" : "texto" }}
                    idBase="txt"
                    valor={c.textos[chave] ?? padrao}
                    onChange={(v) => editar({ ...c, textos: { ...c.textos, [chave]: String(v) } })}
                  />
                  {c.textos[chave] !== undefined && c.textos[chave] !== PADRAO.textos[chave] && (
                    <button
                      type="button"
                      className="mt-1 text-[12.5px] text-[#8a2342] underline-offset-2 hover:underline"
                      onClick={() =>
                        editar({
                          ...c,
                          textos: { ...c.textos, [chave]: PADRAO.textos[chave] ?? "" },
                        })
                      }
                    >
                      restaurar texto do modelo
                    </button>
                  )}
                </div>
              ),
            )}
          </div>
        </Recolhivel>
      )}

      {secao.segredo && (
        <Cartao
          titulo="Mensagem secreta"
          descricao="Aparece quando ela toca 7 vezes seguidas no disco da vitrola."
        >
          <div className="space-y-5">
            {CAMPOS_SEGREDO.map((campo) => (
              <CampoEditor
                key={campo.chave}
                campo={campo}
                idBase="seg"
                valor={(c.segredo as Record<string, unknown>)[campo.chave]}
                onChange={(v) =>
                  editar({ ...c, segredo: { ...c.segredo, [campo.chave]: String(v) } })
                }
              />
            ))}
          </div>
        </Cartao>
      )}

      {grupos.length === 0 && colecoes.length === 0 && !secao.segredo && (
        <Cartao>
          <p className="text-[14.5px] text-[#7a6f80]">
            Esta parte não tem textos para editar. Use o interruptor acima para mostrar ou esconder
            no presente.
          </p>
        </Cartao>
      )}
    </div>
  );
}
