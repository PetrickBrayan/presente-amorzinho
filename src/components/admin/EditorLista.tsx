import { useState } from "react";

import { adicionar, atualizar, duplicar, mover, remover } from "@/lib/crud";
import type { Item } from "@/lib/modelo";
import { limitar } from "@/lib/novas";
import { cn } from "@/lib/utils";

import { MapaArte } from "../presente/Mapa";
import { CampoEditor } from "./Campos";
import type { ColecaoDef } from "./esquema";

type Linha = Item & Record<string, unknown>;

const botao =
  "grid h-9 min-w-9 place-items-center rounded-full border border-cream/25 px-2 text-sm text-cream/80 transition-colors hover:border-gold hover:text-gold disabled:opacity-30";

function SeletorPosicao({
  x,
  y,
  emoji,
  onMudar,
}: {
  x: number;
  y: number;
  emoji: string;
  onMudar: (x: number, y: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="font-type text-[0.65rem] uppercase tracking-[0.2em] text-gold">
        Posição no mapa (toque para marcar) · {Math.round(x)}%, {Math.round(y)}%
      </p>
      <MapaArte className="max-w-[220px]" onClickMapa={onMudar}>
        <span
          className="pointer-events-none absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-[#8a2a2a] bg-[#f3ead7] text-base"
          style={{ left: `${limitar(x)}%`, top: `${limitar(y)}%` }}
        >
          {emoji || "📍"}
        </span>
      </MapaArte>
    </div>
  );
}

export function EditorLista({
  def,
  itens,
  onChange,
  opcoesDinamicas,
}: {
  def: ColecaoDef;
  itens: Linha[];
  onChange: (novos: Linha[]) => void;
  opcoesDinamicas?: Record<string, { valor: string; rotulo: string }[]>;
}) {
  const [aberto, setAberto] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState<string | null>(null);

  const novo = () => {
    const item = def.novo() as Linha;
    onChange(adicionar(itens, item));
    setAberto(item.id);
  };

  return (
    <div>
      <p className="mb-4 text-base text-cream/70">{def.descricao}</p>

      <ul className="space-y-2">
        {itens.map((item, i) => {
          const expandido = aberto === item.id;
          return (
            <li
              key={item.id}
              className={cn(
                "rounded-md border bg-black/20",
                expandido ? "border-gold/60" : "border-cream/10",
              )}
            >
              <div className="flex items-center gap-2 p-2">
                <button
                  type="button"
                  onClick={() => setAberto(expandido ? null : item.id)}
                  aria-expanded={expandido}
                  className="min-w-0 flex-1 truncate px-2 py-1 text-left text-base text-cream"
                >
                  <span className="mr-2 font-type text-[0.65rem] text-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {def.resumo(item)}
                </button>
                <button
                  type="button"
                  className={botao}
                  aria-label="Mover para cima"
                  disabled={i === 0}
                  onClick={() => onChange(mover(itens, item.id, -1))}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className={botao}
                  aria-label="Mover para baixo"
                  disabled={i === itens.length - 1}
                  onClick={() => onChange(mover(itens, item.id, 1))}
                >
                  ↓
                </button>
              </div>

              {expandido && (
                <div className="space-y-4 border-t border-cream/10 p-3">
                  {def.campos.map((campo) => (
                    <CampoEditor
                      key={campo.chave}
                      campo={campo}
                      idBase={`ed-${item.id}`}
                      valor={item[campo.chave]}
                      opcoes={opcoesDinamicas?.[campo.chave]}
                      onChange={(v) =>
                        onChange(atualizar(itens, item.id, { [campo.chave]: v } as Partial<Linha>))
                      }
                    />
                  ))}

                  {def.chave === "lugares" && (
                    <SeletorPosicao
                      x={Number(item.x ?? 50)}
                      y={Number(item.y ?? 50)}
                      emoji={String(item.emoji ?? "")}
                      onMudar={(x, y) =>
                        onChange(atualizar(itens, item.id, { x, y } as Partial<Linha>))
                      }
                    />
                  )}

                  {!def.fixa && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        className={botao}
                        onClick={() => onChange(duplicar(itens, item.id))}
                      >
                        Duplicar
                      </button>
                      {confirmando === item.id ? (
                        <>
                          <button
                            type="button"
                            className={cn(botao, "border-red-400 text-red-300")}
                            onClick={() => {
                              onChange(remover(itens, item.id));
                              setConfirmando(null);
                              setAberto(null);
                            }}
                          >
                            Confirmar exclusão
                          </button>
                          <button
                            type="button"
                            className={botao}
                            onClick={() => setConfirmando(null)}
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className={cn(botao, "hover:border-red-400 hover:text-red-300")}
                          onClick={() => setConfirmando(item.id)}
                        >
                          Excluir
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {itens.length === 0 && (
        <p className="rounded-md border border-dashed border-cream/20 p-5 text-center text-cream/50">
          Nada aqui ainda.
        </p>
      )}

      {!def.fixa && (
        <button
          type="button"
          onClick={novo}
          className="mt-4 w-full rounded-full border border-gold bg-gold/10 px-5 py-3 font-type text-xs uppercase tracking-[0.25em] text-gold hover:bg-gold/20"
        >
          + Adicionar
        </button>
      )}
    </div>
  );
}
