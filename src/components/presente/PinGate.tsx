import { useEffect, useRef, useState, type FormEvent } from "react";

import dusk from "@/assets/dusk-palms.jpg";
import { Button } from "@/components/ui/button";
import { verificarPin } from "@/lib/presente";
import { cn } from "@/lib/utils";

export function PinGate({ onEntrar }: { onEntrar: () => void }) {
  const [pin, setPin] = useState("");
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [saindo, setSaindo] = useState(false);
  const timerRef = useRef<number>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (saindo) return;
    if (verificarPin(pin)) {
      setErro(false);
      setSaindo(true);
      timerRef.current = window.setTimeout(onEntrar, 900);
      return;
    }
    setErro(true);
    setPin("");
    setTentativa((t) => t + 1);
  };

  return (
    <div
      className={cn(
        "fixed inset-0 z-[70] grid place-items-center overflow-hidden px-6 transition-all duration-[900ms]",
        saindo && "pointer-events-none opacity-0 blur-sm",
      )}
    >
      <img
        src={dusk}
        alt=""
        width={1600}
        height={1024}
        className="absolute inset-0 h-full w-full object-cover opacity-45"
      />
      <div className="absolute inset-0 bg-gradient-fade-bottom" />
      <span className="orbit-ring h-[min(82vw,620px)] w-[min(82vw,620px)]" />
      <span className="orbit-ring h-[min(112vw,840px)] w-[min(112vw,840px)] opacity-50 [animation-direction:reverse]" />

      <form onSubmit={enviar} className="reveal relative z-10 w-full max-w-sm text-center">
        <div className="mx-auto mb-7 grid h-20 w-20 place-items-center rounded-full border border-gold/40 font-display text-3xl text-gold shadow-glow">
          ♡
        </div>
        <p className="eyebrow">Só para você</p>
        <h1 className="mt-4 font-display text-5xl italic leading-tight text-cream">
          Antes de entrar...
        </h1>
        <p className="mx-auto mt-4 max-w-xs text-lg leading-relaxed text-muted-foreground">
          Essa pequena história tem uma chave que só nós dois conhecemos.
        </p>

        <input
          key={tentativa}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          maxLength={10}
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="••••••••"
          aria-label="Digite a nossa data"
          className={cn(
            "mt-8 w-full border-b border-gold/40 bg-transparent py-3 text-center font-type text-2xl tracking-[0.5em] text-cream outline-none transition-colors placeholder:text-cream/30 focus:border-gold",
            erro && "shake border-bordo",
          )}
        />

        <p
          className={cn(
            "mt-3 min-h-6 font-display text-base italic text-destructive transition-opacity",
            erro ? "opacity-100" : "opacity-0",
          )}
          role="alert"
        >
          {erro && "Essa não é a nossa data... tenta de novo, amorzinho."}
        </p>

        <Button type="submit" variant="gold" size="pill" className="mt-4">
          Entrar
        </Button>

        <p className="mt-6 font-type text-xs tracking-wider text-cream/50">
          Dica: o dia em que a nossa história começou.
        </p>
      </form>
    </div>
  );
}
