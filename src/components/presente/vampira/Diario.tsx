import { useState } from "react";

import { useConteudo } from "@/lib/conteudoStore";

import { Morcego } from "./Morcego";

function Brasao() {
  return (
    <svg viewBox="0 0 40 48" className="h-12 w-10 text-[#7a0b20]" aria-hidden="true">
      <path
        d="M20 2 L38 8 V24 C38 36 30 44 20 47 C10 44 2 36 2 24 V8 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M20 2 L38 8 V24 C38 36 30 44 20 47 Z" fill="currentColor" opacity="0.1" />
      <g transform="translate(6 14) scale(0.43)" color="#7a0b20">
        <Morcego className="" />
      </g>
    </svg>
  );
}

/** Diário em couro: cada página tem data e uma anotação; virar a página tem animação. */
export function Diario() {
  const { c, t } = useConteudo();
  const paginas = c.paginasDiario;
  const [i, setI] = useState(0);
  if (paginas.length === 0) return null;
  const pag = paginas[Math.min(i, paginas.length - 1)]!;

  return (
    <div className="mx-auto max-w-md">
      <h3 className="text-center font-display text-3xl italic text-[#e6b8bf]">
        {t("vampira.diarioTitulo")}
      </h3>

      <div className="diario mt-6">
        <article key={pag.id} className="pagina-diario">
          <div className="flex items-center justify-between">
            <Brasao />
            <p className="font-type text-[0.6rem] uppercase tracking-[0.3em] text-[#7a0b20]">
              Página {i + 1} de {paginas.length}
            </p>
          </div>
          <p className="mt-3 font-type text-xs uppercase tracking-[0.3em] text-[#5a3a2a]">
            {pag.data}
          </p>
          <p className="mt-3 whitespace-pre-line font-script text-3xl leading-snug text-[#3a1a14]">
            {pag.texto}
          </p>
          <span className="mancha" aria-hidden="true" />
        </article>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setI((v) => Math.max(0, v - 1))}
          disabled={i === 0}
          aria-label="Página anterior"
          className="rounded-full border border-[#7a0b20]/70 px-5 py-2 font-type text-xs uppercase tracking-[0.25em] text-[#e6b8bf] transition-colors hover:bg-[#7a0b20]/30 disabled:opacity-30"
        >
          ← Voltar
        </button>
        <div className="flex gap-1.5" aria-hidden="true">
          {paginas.map((p, k) => (
            <span
              key={p.id}
              className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-[#c4143a]" : "w-1.5 bg-[#e6b8bf]/30"}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => setI((v) => Math.min(paginas.length - 1, v + 1))}
          disabled={i >= paginas.length - 1}
          aria-label="Próxima página"
          className="rounded-full border border-[#7a0b20]/70 px-5 py-2 font-type text-xs uppercase tracking-[0.25em] text-[#e6b8bf] transition-colors hover:bg-[#7a0b20]/30 disabled:opacity-30"
        >
          Virar →
        </button>
      </div>
    </div>
  );
}
