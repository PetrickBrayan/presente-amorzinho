import { useState } from "react";

import { Button } from "@/components/ui/button";
import { TEXTO_VALE } from "@/lib/conteudo";
import { useConteudo } from "@/lib/conteudoStore";
import type { Vale } from "@/lib/modelo";
import { lerJSON, salvarJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { Avisar } from "./Avisar";
import { TituloSecao } from "./Secao";

export const VALES_KEY = "vales_resgatados";
export const CUPONS_KEY = "cupons_usados";

type ListaProps = {
  eyebrow: string;
  titulo: string;
  sub: string;
  itens: Vale[];
  storageKey: string;
  rotuloAcao: string;
  carimbo: string;
  textoAviso: (titulo: string) => string;
  onCoracoes?: ((n: number) => void) | undefined;
};

/** Cartões de "vale" que ela pode resgatar uma vez (o resgate fica salvo no celular dela). */
export function ListaDeVales({
  eyebrow,
  titulo,
  sub,
  itens,
  storageKey,
  rotuloAcao,
  carimbo,
  textoAviso,
  onCoracoes,
}: ListaProps) {
  const [resgatados, setResgatados] = useState<string[]>(() => lerJSON<string[]>(storageKey, []));

  const resgatar = (id: string) => {
    if (resgatados.includes(id)) return;
    const novo = [...resgatados, id];
    setResgatados(novo);
    salvarJSON(storageKey, novo);
    onCoracoes?.(20);
  };

  if (itens.length === 0) return null;

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow={eyebrow} titulo={titulo}>
        {sub}
      </TituloSecao>

      <div className="mx-auto mt-12 grid max-w-4xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {itens.map((v) => {
          const usado = resgatados.includes(v.id);
          return (
            <article
              key={v.id}
              className={cn(
                "paper relative overflow-hidden rounded-[2px] border-2 border-dashed border-bordo/40 p-6 text-center transition-opacity duration-500",
                usado && "opacity-90",
              )}
            >
              <p className="text-4xl">{v.emoji}</p>
              <h3 className="mt-3 font-display text-xl italic text-bordo-deep">{v.titulo}</h3>
              <p className="mt-2 text-base text-ink-soft">{v.descricao}</p>

              {usado ? (
                <div className="mt-5 flex flex-col items-center gap-3">
                  <span className="-rotate-6 rounded-sm border-2 border-bordo px-3 py-1 font-type text-sm font-bold tracking-[0.3em] text-bordo">
                    {carimbo}
                  </span>
                  <Avisar
                    variant="vintage"
                    className="border-ink/30 text-ink hover:bg-ink/5 hover:text-ink"
                    texto={textoAviso(v.titulo)}
                    rotulo="Avisar ♡"
                    rotuloCopiar="Copiar aviso"
                  />
                </div>
              ) : (
                <Button variant="bordo" size="pill" className="mt-5" onClick={() => resgatar(v.id)}>
                  {rotuloAcao}
                </Button>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Vales({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c } = useConteudo();
  return (
    <ListaDeVales
      eyebrow="Presentes que não vencem"
      titulo="Vales para você"
      sub="Cada vale pode ser resgatado uma vez. Escolha com carinho."
      itens={c.vales}
      storageKey={VALES_KEY}
      rotuloAcao="♡ Resgatar"
      carimbo="RESGATADO"
      textoAviso={TEXTO_VALE}
      onCoracoes={onCoracoes}
    />
  );
}

export function Cupons({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c, t } = useConteudo();
  return (
    <ListaDeVales
      eyebrow={t("cupons.eyebrow")}
      titulo={t("cupons.titulo")}
      sub={t("cupons.sub")}
      itens={c.cupons}
      storageKey={CUPONS_KEY}
      rotuloAcao="🎟️ Usar cupom"
      carimbo="USADO"
      textoAviso={(titulo) => `Usei o meu cupom: "${titulo}" ♡`}
      onCoracoes={onCoracoes}
    />
  );
}
