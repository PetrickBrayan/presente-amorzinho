import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { VESTIDOS, type Perfil } from "@/lib/reino";
import { cn } from "@/lib/utils";

export function Ingresso({
  inicial,
  onEntrar,
  mostrarVestido = true,
}: {
  inicial: Perfil;
  onEntrar: (p: Perfil) => void;
  /** Na versão com fotos o vestido não aparece, então a pergunta some. */
  mostrarVestido?: boolean;
}) {
  const [nome, setNome] = useState(inicial.nome);
  const [vestido, setVestido] = useState(inicial.vestido);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    onEntrar({ nome: nome.trim(), vestido });
  };

  return (
    <form onSubmit={enviar} className="ingresso reveal relative px-8 py-10 text-center text-ink">
      <p className="font-type text-[0.65rem] uppercase tracking-[0.4em] text-bordo-deep">
        Ingresso especial · válido para duas pessoas
      </p>
      <h3 className="mt-3 font-script text-5xl text-bordo">Reino Encantado</h3>
      <p className="mt-1 font-type text-xs uppercase tracking-[0.3em] text-ink-soft">
        1 princesa + 1 príncipe
      </p>

      <div className="my-6 border-t-2 border-dashed border-bordo/40" />

      <label htmlFor="reino-nome" className="block font-display text-lg italic text-ink">
        Como se chama a princesa?
      </label>
      <input
        id="reino-nome"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        maxLength={24}
        autoComplete="off"
        placeholder="Seu nome (ou deixe em branco)"
        className="mt-2 w-full rounded-sm border border-bordo/40 bg-white/50 px-4 py-2 text-center font-display text-xl italic text-ink outline-none placeholder:text-ink-soft/60 focus:border-bordo"
      />

      {mostrarVestido && (
        <fieldset className="mt-6">
          <legend className="mx-auto font-display text-lg italic text-ink">
            E de que cor é o vestido?
          </legend>
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            {VESTIDOS.map((v, i) => (
              <button
                key={v.nome}
                type="button"
                onClick={() => setVestido(i)}
                aria-pressed={vestido === i}
                aria-label={`Vestido ${v.nome}`}
                className={cn(
                  "h-10 w-10 rounded-full border-2 border-white/70 shadow-md transition-transform hover:scale-110",
                  vestido === i &&
                    "scale-110 ring-2 ring-bordo ring-offset-2 ring-offset-[#efdcae]",
                )}
                style={{ background: v.cor }}
              />
            ))}
          </div>
        </fieldset>
      )}

      <Button type="submit" variant="bordo" size="pill" className="mt-8">
        ✦ Entrar no reino
      </Button>
    </form>
  );
}
