import { useEffect, useState } from "react";

import { useConteudo } from "@/lib/conteudoStore";
import { DATA_INICIO } from "@/lib/presente";
import { lerData } from "@/lib/modelo";
import { resumoTempo, tempoJuntos } from "@/lib/tempo";

import { TituloSecao } from "./Secao";

export function Contador({ inicio: inicioProp }: { inicio?: Date }) {
  const { c } = useConteudo();
  const inicio = inicioProp ?? lerData(c.config.dataInicio) ?? DATA_INICIO;
  const [agora, setAgora] = useState(() => new Date());

  useEffect(() => {
    const iv = window.setInterval(() => setAgora(new Date()), 1000);
    return () => window.clearInterval(iv);
  }, []);

  const t = tempoJuntos(inicio, agora);
  const caixas: [number, string][] = [
    [t.anos, t.anos === 1 ? "ano" : "anos"],
    [t.meses, t.meses === 1 ? "mês" : "meses"],
    [t.dias, t.dias === 1 ? "dia" : "dias"],
    [t.horas, t.horas === 1 ? "hora" : "horas"],
    [t.minutos, "min"],
    [t.segundos, "seg"],
  ];

  return (
    <section className="relative px-6 py-24">
      <TituloSecao
        eyebrow={`Desde ${inicio.toLocaleDateString("pt-BR")}`}
        titulo="Nosso tempo, em tempo real"
      />

      <p className="mx-auto mt-10 max-w-xl text-center font-display text-2xl italic text-cream">
        Já são <span className="font-script text-5xl not-italic text-gold">{t.totalDias}</span> dias
        escolhendo um ao outro.
      </p>

      <div
        role="timer"
        aria-label={`Estamos juntos há ${resumoTempo(t)}`}
        className="mx-auto mt-10 grid max-w-3xl grid-cols-3 gap-3 sm:grid-cols-6"
      >
        {caixas.map(([valor, rotulo], i) => (
          <div
            key={i}
            className="rounded-sm border border-gold/20 bg-card px-2 py-5 text-center backdrop-blur-md"
          >
            <p className="font-type text-3xl tabular-nums text-gold sm:text-4xl">
              {String(valor).padStart(2, "0")}
            </p>
            <p className="mt-1 font-type text-[0.6rem] uppercase tracking-[0.3em] text-cream/60">
              {rotulo}
            </p>
          </div>
        ))}
      </div>

      <p className="mx-auto mt-8 max-w-md text-center text-lg italic text-muted-foreground">
        {resumoTempo(t)}, ou {t.totalHoras.toLocaleString("pt-BR")} horas, e eu não trocaria nenhuma
        delas.
      </p>
    </section>
  );
}
