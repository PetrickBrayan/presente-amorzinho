import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Cabeçalho padrão das seções: linha pequena em cima e título em itálico. */
export function TituloSecao({
  eyebrow,
  titulo,
  children,
  className,
}: {
  eyebrow: string;
  titulo: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mx-auto max-w-2xl text-center", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-5 font-display text-4xl italic leading-tight text-cream sm:text-5xl">
        {titulo}
      </h2>
      {children && <p className="mt-4 text-xl leading-relaxed text-muted-foreground">{children}</p>}
    </header>
  );
}
