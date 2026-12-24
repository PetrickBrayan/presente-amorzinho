import { useRef, useState } from "react";

import { adicionar, atualizar, duplicar, mover, remover } from "@/lib/crud";
import { novoId, urlDoSite, type Item } from "@/lib/modelo";
import { limitar } from "@/lib/novas";
import { reduzirImagem } from "@/lib/repo";
import { cn } from "@/lib/utils";

import { MapaArte } from "../presente/Mapa";
import { ehModelo } from "./analise";
import { CampoEditor } from "./Campos";
import type { ColecaoDef } from "./esquema";
import { Botao, Selo, Vazio } from "./ui";

type Linha = Item & Record<string, unknown>;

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
      <p className="text-[13px] font-semibold text-[#4a3f52]">
        Posição no mapa{" "}
        <span className="font-normal text-[#8c8193]">
          (toque no mapa para marcar) · {Math.round(x)}%, {Math.round(y)}%
        </span>
      </p>
      <MapaArte className="max-w-[240px]" onClickMapa={onMudar}>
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
  onFoco,
}: {
  def: ColecaoDef;
  itens: Linha[];
  onChange: (novos: Linha[]) => void;
  opcoesDinamicas?: Record<string, { valor: string; rotulo: string }[]>;
  /** avisa qual item está aberto (para a prévia) */
  onFoco?: () => void;
}) {
  const [aberto, setAberto] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const entradaFotos = useRef<HTMLInputElement>(null);

  const novo = () => {
    const item = def.novo() as Linha;
    onChange(adicionar(itens, item));
    setAberto(item.id);
    onFoco?.();
  };

  const enviarVarias = async (arquivos: FileList | null) => {
    if (!arquivos?.length) return;
    setEnviando(true);
    const novas: Linha[] = [];
    for (const arquivo of Array.from(arquivos)) {
      try {
        novas.push({
          id: novoId(),
          src: await reduzirImagem(arquivo),
          legenda: "",
          data: "",
          verso: "",
        });
      } catch {
        /* ignora a que falhar */
      }
    }
    onChange([...itens, ...novas]);
    if (novas[0]) setAberto(novas[0].id);
    setEnviando(false);
    if (entradaFotos.current) entradaFotos.current.value = "";
  };

  return (
    <div>
      {itens.length === 0 ? (
        <Vazio icone="🌱" titulo="Nada por aqui ainda" texto={def.descricao}>
          <Botao variante="primario" onClick={novo}>
            + Adicionar o primeiro
          </Botao>
        </Vazio>
      ) : (
        <ul className="space-y-2.5">
          {itens.map((item, i) => {
            const expandido = aberto === item.id;
            const modelo = ehModelo(def.chave, item);
            return (
              <li
                key={item.id}
                className={cn(
                  "overflow-hidden rounded-xl border bg-white transition",
                  expandido
                    ? "border-[#8a2342]/45 shadow-[0_4px_18px_rgba(138,35,66,0.08)]"
                    : "border-[#e8dfd3]",
                )}
              >
                <div className="flex items-center gap-1.5 p-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAberto(expandido ? null : item.id);
                      onFoco?.();
                    }}
                    aria-expanded={expandido}
                    className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-[#fbf7f2]"
                  >
                    {def.chave === "fotos" && typeof item.src === "string" && item.src ? (
                      <img
                        src={urlDoSite(item.src)}
                        alt=""
                        className="h-9 w-9 shrink-0 rounded-md object-cover ring-1 ring-[#e2d8cb]"
                        onError={(e) => (e.currentTarget.style.visibility = "hidden")}
                      />
                    ) : (
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f3ede4] text-[12px] font-semibold tabular-nums text-[#6b5f73]">
                        {i + 1}
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate text-[14.5px] text-[#2a2230]">
                      {def.resumo(item)}
                    </span>
                    {modelo && <Selo tom="ambar">modelo</Selo>}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "text-[#b3a8b8] transition-transform",
                        expandido && "rotate-180",
                      )}
                    >
                      ⌄
                    </span>
                  </button>
                  <Botao
                    variante="fantasma"
                    tamanho="sm"
                    aria-label="Mover para cima"
                    disabled={i === 0}
                    onClick={() => onChange(mover(itens, item.id, -1))}
                  >
                    ↑
                  </Botao>
                  <Botao
                    variante="fantasma"
                    tamanho="sm"
                    aria-label="Mover para baixo"
                    disabled={i === itens.length - 1}
                    onClick={() => onChange(mover(itens, item.id, 1))}
                  >
                    ↓
                  </Botao>
                </div>

                {expandido && (
                  <div className="space-y-5 border-t border-[#f0e9df] bg-[#fdfbf8] p-4">
                    {def.campos.map((campo) => (
                      <CampoEditor
                        key={campo.chave}
                        campo={campo}
                        idBase={`ed-${item.id}`}
                        valor={item[campo.chave]}
                        opcoes={opcoesDinamicas?.[campo.chave]}
                        onChange={(v) =>
                          onChange(
                            atualizar(itens, item.id, { [campo.chave]: v } as Partial<Linha>),
                          )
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
                      <div className="flex flex-wrap gap-2 border-t border-[#f0e9df] pt-4">
                        <Botao tamanho="sm" onClick={() => onChange(duplicar(itens, item.id))}>
                          Duplicar
                        </Botao>
                        {confirmando === item.id ? (
                          <>
                            <Botao
                              tamanho="sm"
                              variante="perigo"
                              onClick={() => {
                                onChange(remover(itens, item.id));
                                setConfirmando(null);
                                setAberto(null);
                              }}
                            >
                              Confirmar exclusão
                            </Botao>
                            <Botao
                              tamanho="sm"
                              variante="fantasma"
                              onClick={() => setConfirmando(null)}
                            >
                              Cancelar
                            </Botao>
                          </>
                        ) : (
                          <Botao
                            tamanho="sm"
                            variante="perigo"
                            onClick={() => setConfirmando(item.id)}
                          >
                            Excluir
                          </Botao>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!def.fixa && itens.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          <Botao variante="primario" onClick={novo}>
            + Adicionar
          </Botao>
          {def.chave === "fotos" && (
            <>
              <label className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-[#e2d8cb] bg-white px-4 text-[14px] font-medium hover:border-[#8a2342]/50">
                {enviando ? "Processando fotos..." : "📷 Enviar várias fotos"}
                <input
                  ref={entradaFotos}
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => enviarVarias(e.target.files)}
                />
              </label>
            </>
          )}
        </div>
      )}
      {!def.fixa && itens.length === 0 && def.chave === "fotos" && (
        <div className="mt-3 flex justify-center">
          <label className="inline-flex h-10 cursor-pointer items-center rounded-lg border border-[#e2d8cb] bg-white px-4 text-[14px] font-medium hover:border-[#8a2342]/50">
            {enviando ? "Processando fotos..." : "📷 Enviar várias fotos de uma vez"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(e) => enviarVarias(e.target.files)}
            />
          </label>
        </div>
      )}
    </div>
  );
}
