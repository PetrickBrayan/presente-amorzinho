import { useState } from "react";

import { urlDoSite } from "@/lib/modelo";
import { reduzirImagem } from "@/lib/repo";
import { cn } from "@/lib/utils";

import type { Campo } from "./esquema";

export const entrada =
  "w-full rounded-md border border-gold/30 bg-black/30 px-3 py-2 text-base text-cream outline-none placeholder:text-cream/30 focus:border-gold";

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
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md border border-gold/30 bg-black/40">
          {valor ? (
            <img src={urlDoSite(valor)} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center text-xs text-cream/40">
              sem foto
            </span>
          )}
        </div>
        <label
          htmlFor={id}
          className="cursor-pointer rounded-full border border-gold/50 px-4 py-2 font-type text-[0.65rem] uppercase tracking-[0.2em] text-gold hover:bg-gold/10"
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
      </div>
      {valor.startsWith("data:") && (
        <p className="text-sm text-gold/80">
          Foto nova: ela só vai para o site quando você tocar em “Publicar”.
        </p>
      )}
      {!valor.startsWith("data:") && valor && (
        <p className="break-all text-xs text-cream/40">{valor}</p>
      )}
      {erro && <p className="text-sm text-red-300">{erro}</p>}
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

  return (
    <div className="space-y-1.5">
      {campo.tipo !== "booleano" && (
        <label
          htmlFor={id}
          className="block font-type text-[0.65rem] uppercase tracking-[0.2em] text-gold"
        >
          {campo.rotulo}
        </label>
      )}

      {campo.tipo === "texto" && (
        <input
          id={id}
          className={entrada}
          value={texto}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {campo.tipo === "emoji" && (
        <input
          id={id}
          className={cn(entrada, "w-24 text-center text-2xl")}
          value={texto}
          maxLength={8}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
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
          className={entrada}
          value={texto}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {campo.tipo === "numero" && (
        <input
          id={id}
          type="number"
          className={cn(entrada, "w-32")}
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
      {campo.tipo === "booleano" && (
        <label htmlFor={id} className="flex cursor-pointer items-center gap-3 text-base text-cream">
          <input
            id={id}
            type="checkbox"
            className="h-5 w-5 accent-[#d9b872]"
            checked={valor === true}
            onChange={(e) => onChange(e.target.checked)}
          />
          {campo.rotulo}
        </label>
      )}

      {campo.ajuda && <p className="text-sm text-cream/45">{campo.ajuda}</p>}
    </div>
  );
}
