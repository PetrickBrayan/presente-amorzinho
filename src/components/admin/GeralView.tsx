import { useState } from "react";

import type { Conteudo } from "@/lib/modelo";
import { contarOcorrencias, substituirTudo } from "@/lib/substituir";
import { TEMAS } from "@/lib/tema";
import { cn } from "@/lib/utils";

import { CampoEditor, entrada } from "./Campos";
import { CAMPOS_CONFIG } from "./esquema";
import { Botao, Cartao, Interruptor } from "./ui";

const CHAVES_PRINCIPAIS = ["whatsapp", "pin", "dataInicio", "apelido", "fotoPrincipal"];
const CHAVES_MENSAGENS = ["mensagemResposta", "mensagemAcordo"];

export function GeralView({
  c,
  editar,
  avisar,
}: {
  c: Conteudo;
  editar: (novo: Conteudo) => void;
  avisar: (m: string) => void;
}) {
  const [de, setDe] = useState("");
  const [para, setPara] = useState("");
  const [caixa, setCaixa] = useState(false);

  const ocorrencias = contarOcorrencias(c, de, { diferenciarCaixa: caixa });
  const campos = (chaves: string[]) => CAMPOS_CONFIG.filter((x) => chaves.includes(x.chave));

  const trocar = () => {
    const r = substituirTudo(c, de, para, { diferenciarCaixa: caixa });
    editar(r.novo);
    avisar(`${r.total} ${r.total === 1 ? "troca feita" : "trocas feitas"}.`);
    setDe("");
    setPara("");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-8 sm:px-8">
      <header>
        <h2 className="font-display text-3xl italic text-[#2a2230]">Dados e aparência</h2>
        <p className="mt-1 text-[14.5px] text-[#7a6f80]">
          O que vale para o presente inteiro: contato, senha, cores e trocas em massa.
        </p>
      </header>

      <Cartao
        titulo="Dados principais"
        descricao="Contato, senha de entrada e foto da primeira tela."
      >
        <div className="space-y-5">
          {campos(CHAVES_PRINCIPAIS).map((campo) => (
            <CampoEditor
              key={campo.chave}
              campo={campo}
              idBase="cfg"
              valor={(c.config as unknown as Record<string, unknown>)[campo.chave]}
              onChange={(v) => editar({ ...c, config: { ...c.config, [campo.chave]: v } })}
            />
          ))}
        </div>
      </Cartao>

      <Cartao titulo="Cores do presente" descricao="Escolha a paleta. A prévia muda na hora.">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEMAS.map((t) => {
            const ativo = c.config.tema === t.id;
            return (
              <button
                key={t.id}
                type="button"
                aria-pressed={ativo}
                aria-label={`Tema ${t.nome}`}
                onClick={() => editar({ ...c, config: { ...c.config, tema: t.id } })}
                className={cn(
                  "rounded-xl border-2 p-3 text-left transition",
                  ativo
                    ? "border-[#8a2342] bg-[#fbf3f5]"
                    : "border-[#e8dfd3] bg-white hover:border-[#8a2342]/40",
                )}
              >
                <span className="flex h-12 overflow-hidden rounded-lg">
                  {t.amostra.map((cor) => (
                    <span key={cor} className="flex-1" style={{ background: cor }} />
                  ))}
                </span>
                <span className="mt-2 flex items-center justify-between text-[14.5px] font-semibold text-[#2a2230]">
                  {t.nome}
                  {ativo && <span className="text-[#8a2342]">✓</span>}
                </span>
                <span className="text-[12.5px] text-[#8c8193]">{t.descricao}</span>
              </button>
            );
          })}
        </div>
        <label className="mt-5 flex items-center justify-between gap-4 rounded-xl bg-[#fbf8f3] px-4 py-3 text-[14px] text-[#2a2230]">
          <span>
            <span className="font-medium">Mostrar o botão “Admin” no rodapé do site</span>
            <span className="block text-[12.5px] text-[#8c8193]">
              Desligue na entrega final. O painel continua acessível pelo endereço com #admin.
            </span>
          </span>
          <Interruptor
            ligado={c.config.botaoAdmin !== false}
            rotulo="Mostrar botão Admin no site"
            onChange={(v) => editar({ ...c, config: { ...c.config, botaoAdmin: v } })}
          />
        </label>
      </Cartao>

      <Cartao
        titulo="Mensagens automáticas"
        descricao="Textos que viram mensagens prontas para o WhatsApp."
      >
        <div className="space-y-5">
          {campos(CHAVES_MENSAGENS).map((campo) => (
            <CampoEditor
              key={campo.chave}
              campo={campo}
              idBase="cfg"
              valor={(c.config as unknown as Record<string, unknown>)[campo.chave]}
              onChange={(v) => editar({ ...c, config: { ...c.config, [campo.chave]: v } })}
            />
          ))}
        </div>
      </Cartao>

      <Cartao
        titulo="Localizar e substituir"
        descricao="Troca uma palavra ou apelido em todos os textos de uma vez (cartas, perguntas, regras, cupons...). Ótimo para adaptar o modelo."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label htmlFor="sub-de" className="text-[13px] font-semibold text-[#4a3f52]">
              Localizar
            </label>
            <input
              id="sub-de"
              className={entrada}
              value={de}
              onChange={(e) => setDe(e.target.value)}
              placeholder="Ex.: amorzinho"
            />
          </div>
          <div className="space-y-1.5">
            <label htmlFor="sub-para" className="text-[13px] font-semibold text-[#4a3f52]">
              Substituir por
            </label>
            <input
              id="sub-para"
              className={entrada}
              value={para}
              onChange={(e) => setPara(e.target.value)}
              placeholder="Ex.: meu bem"
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="flex cursor-pointer items-center gap-2 text-[13.5px] text-[#4a3f52]">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[#8a2342]"
              checked={caixa}
              onChange={(e) => setCaixa(e.target.checked)}
            />
            Diferenciar maiúsculas de minúsculas
          </label>
          <div className="flex items-center gap-3">
            <span className="text-[13.5px] text-[#7a6f80]" aria-live="polite">
              {de
                ? `${ocorrencias} ${ocorrencias === 1 ? "ocorrência" : "ocorrências"}`
                : "Digite algo para localizar"}
            </span>
            <Botao variante="primario" disabled={!de || ocorrencias === 0} onClick={trocar}>
              Substituir tudo
            </Botao>
          </div>
        </div>
        <p className="mt-3 text-[12.5px] text-[#a0949f]">
          Dá para desfazer logo depois com o botão ↶ no topo.
        </p>
      </Cartao>
    </div>
  );
}
