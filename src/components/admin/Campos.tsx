import { useState } from "react";

import { urlDoSite } from "@/lib/modelo";
import { reduzirImagem } from "@/lib/repo";
import { cn } from "@/lib/utils";

import type { Campo } from "./esquema";
import { Botao, campo as estiloCampo } from "./ui";

export const entrada = estiloCampo;

const EMOJIS = [
  "💌",
  "💗",
  "💕",
  "💍",
  "🌹",
  "✨",
  "🥰",
  "😍",
  "😘",
  "🤗",
  "🎁",
  "🎂",
  "🎉",
  "🎄",
  "🎆",
  "🌴",
  "☕",
  "🍝",
  "🍕",
  "🍷",
  "🎬",
  "🎶",
  "📸",
  "✈️",
  "🏠",
  "🏖️",
  "🌙",
  "⭐",
  "🔒",
  "🦇",
  "🏰",
  "📍",
];

function SeletorEmoji({
  valor,
  onChange,
  id,
}: {
  valor: string;
  onChange: (v: string) => void;
  id: string;
}) {
  const [aberto, setAberto] = useState(false);
  return (
    <div>
      <div className="flex items-center gap-2">
        <input
          id={id}
          value={valor}
          maxLength={8}
          onChange={(e) => onChange(e.target.value)}
          className={cn(entrada, "w-20 text-center text-2xl")}
        />
        <Botao tamanho="sm" onClick={() => setAberto((a) => !a)} aria-expanded={aberto}>
          {aberto ? "Fechar" : "Escolher"}
        </Botao>
      </div>
      {aberto && (
        <div className="mt-2 grid grid-cols-8 gap-1 rounded-lg border border-[#e2d8cb] bg-[#fbf8f3] p-2">
          {EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              aria-label={`Usar ${e}`}
              onClick={() => {
                onChange(e);
                setAberto(false);
              }}
              className="grid h-9 place-items-center rounded-md text-xl hover:bg-white"
            >
              {e}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CampoFoto({
  valor,
  onChange,
  id,
}: {
  valor: string;
  onChange: (v: string) => void;
  id: string;
}) {
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");

  const escolher = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    setCarregando(true);
    setErro("");
    try {
      onChange(await reduzirImagem(arquivo));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não consegui usar essa imagem.");
    } finally {
      setCarregando(false);
    }
  };

  return (
    <div className="flex items-start gap-4">
      <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-[#e2d8cb] bg-[#f3ede4]">
        {valor ? (
          <img
            src={urlDoSite(valor)}
            alt=""
            className="h-full w-full object-cover"
            onError={(e) => (e.currentTarget.style.visibility = "hidden")}
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-[12px] text-[#a79cac]">
            sem foto
          </span>
        )}
      </div>
      <div className="min-w-0 space-y-2">
        <label
          htmlFor={id}
          className="inline-flex h-9 cursor-pointer items-center rounded-lg border border-[#e2d8cb] bg-white px-4 text-[13.5px] font-medium text-[#2a2230] hover:border-[#8a2342]/50"
        >
          {carregando ? "Processando..." : valor ? "Trocar foto" : "Escolher foto"}
        </label>
        <input
          id={id}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => escolher(e.target.files?.[0])}
        />
        {valor.startsWith("data:") ? (
          <p className="text-[12.5px] text-[#8a5a0c]">
            Foto nova: vai para o site quando você publicar.
          </p>
        ) : (
          valor && <p className="break-all text-[12px] text-[#a79cac]">{valor}</p>
        )}
        {erro && <p className="text-[12.5px] text-[#b3263e]">{erro}</p>}
      </div>
    </div>
  );
}

export function CampoEditor({
  campo,
  valor,
  onChange,
  idBase,
  opcoes,
}: {
  campo: Campo;
  valor: unknown;
  onChange: (v: string | number | boolean) => void;
  idBase: string;
  opcoes?: { valor: string; rotulo: string }[] | undefined;
}) {
  const id = `${idBase}-${campo.chave}`;
  const texto = typeof valor === "string" || typeof valor === "number" ? String(valor) : "";
  const lista = opcoes ?? campo.opcoes ?? [];

  if (campo.tipo === "booleano") {
    return (
      <label
        htmlFor={id}
        className="flex cursor-pointer items-center gap-3 text-[14.5px] text-[#2a2230]"
      >
        <input
          id={id}
          type="checkbox"
          className="h-5 w-5 accent-[#8a2342]"
          checked={valor === true}
          onChange={(e) => onChange(e.target.checked)}
        />
        {campo.rotulo}
      </label>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-[13px] font-semibold text-[#4a3f52]">
          {campo.rotulo}
        </label>
        {(campo.tipo === "longo" || campo.tipo === "texto") && texto.length > 0 && (
          <span className="text-[11.5px] tabular-nums text-[#b3a8b8]">{texto.length}</span>
        )}
      </div>

      {campo.tipo === "texto" && (
        <input
          id={id}
          className={entrada}
          value={texto}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {campo.tipo === "emoji" && <SeletorEmoji id={id} valor={texto} onChange={onChange} />}
      {campo.tipo === "longo" && (
        <textarea
          id={id}
          rows={5}
          className={cn(entrada, "resize-y leading-relaxed")}
          value={texto}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {campo.tipo === "data" && (
        <input
          id={id}
          type="date"
          className={cn(entrada, "max-w-[220px]")}
          value={texto}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {campo.tipo === "numero" && (
        <input
          id={id}
          type="number"
          className={cn(entrada, "max-w-[140px]")}
          value={texto}
          onChange={(e) => onChange(Number(e.target.value))}
        />
      )}
      {campo.tipo === "selecao" && (
        <select
          id={id}
          className={entrada}
          value={texto}
          onChange={(e) => onChange(e.target.value)}
        >
          {campo.chave === "faixaId" && <option value="">(não toca na vitrola)</option>}
          {lista.map((o) => (
            <option key={o.valor} value={o.valor}>
              {o.rotulo}
            </option>
          ))}
        </select>
      )}
      {campo.tipo === "foto" && <CampoFoto id={id} valor={texto} onChange={onChange} />}

      {campo.ajuda && <p className="text-[12.5px] leading-snug text-[#8c8193]">{campo.ajuda}</p>}
    </div>
  );
}
