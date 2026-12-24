import type { ButtonHTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

/* Estilos do estúdio (tema claro, marfim + bordô). Só classes utilitárias, sem CSS global. */

export const campo =
  "w-full rounded-lg border border-[#e2d8cb] bg-white px-3.5 py-2.5 text-[15px] text-[#2a2230] outline-none transition placeholder:text-[#b3a8b8] focus:border-[#8a2342] focus:ring-4 focus:ring-[#8a2342]/10";

type Variante = "primario" | "secundario" | "fantasma" | "perigo" | "ouro";

const VARIANTES: Record<Variante, string> = {
  primario: "bg-[#8a2342] text-white shadow-sm hover:bg-[#741c37] active:bg-[#661830]",
  ouro: "bg-[#c9a24a] text-[#2a1d05] shadow-sm hover:bg-[#b8923f]",
  secundario:
    "border border-[#e2d8cb] bg-white text-[#2a2230] hover:border-[#8a2342]/50 hover:bg-[#fbf7f2]",
  fantasma: "text-[#6b5f73] hover:bg-[#8a2342]/8 hover:text-[#8a2342]",
  perigo: "border border-[#e7b6bd] bg-white text-[#b3263e] hover:bg-[#fdf0f2]",
};

export function Botao({
  variante = "secundario",
  tamanho = "md",
  className,
  ...resto
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: Variante;
  tamanho?: "sm" | "md" | "lg";
}) {
  return (
    <button
      type="button"
      {...resto}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition disabled:cursor-not-allowed disabled:opacity-45",
        tamanho === "sm" && "h-8 px-3 text-[13px]",
        tamanho === "md" && "h-10 px-4 text-[14px]",
        tamanho === "lg" && "h-12 px-6 text-[15px]",
        VARIANTES[variante],
        className,
      )}
    />
  );
}

export function Cartao({
  titulo,
  descricao,
  acao,
  children,
  className,
}: {
  titulo?: ReactNode;
  descricao?: ReactNode;
  acao?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-[#e8dfd3] bg-white shadow-[0_1px_2px_rgba(60,30,40,0.04)]",
        className,
      )}
    >
      {(titulo || acao) && (
        <header className="flex items-start justify-between gap-4 border-b border-[#f0e9df] px-5 py-4">
          <div className="min-w-0">
            {titulo && <h3 className="text-[16px] font-semibold text-[#2a2230]">{titulo}</h3>}
            {descricao && (
              <p className="mt-0.5 text-[13.5px] leading-snug text-[#7a6f80]">{descricao}</p>
            )}
          </div>
          {acao}
        </header>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function Interruptor({
  ligado,
  onChange,
  rotulo,
}: {
  ligado: boolean;
  onChange: (v: boolean) => void;
  rotulo: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={ligado}
      aria-label={rotulo}
      onClick={() => onChange(!ligado)}
      className={cn(
        "relative h-6 w-11 shrink-0 rounded-full transition-colors",
        ligado ? "bg-[#2f7d5b]" : "bg-[#d6ccd8]",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all",
          ligado ? "left-[22px]" : "left-0.5",
        )}
      />
    </button>
  );
}

type Tom = "verde" | "ambar" | "cinza" | "bordo" | "azul";
const TONS: Record<Tom, string> = {
  verde: "bg-[#e3f3ea] text-[#1f6b49]",
  ambar: "bg-[#fbefd6] text-[#8a5a0c]",
  cinza: "bg-[#eee8f0] text-[#6b5f73]",
  bordo: "bg-[#f7e1e7] text-[#8a2342]",
  azul: "bg-[#e1ecf8] text-[#2a5a8a]",
};

export function Selo({
  tom = "cinza",
  children,
  className,
}: {
  tom?: Tom;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium",
        TONS[tom],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Vazio({
  icone,
  titulo,
  texto,
  children,
}: {
  icone: string;
  titulo: string;
  texto: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-xl border-2 border-dashed border-[#e2d8cb] bg-[#fbf8f3] px-6 py-9 text-center">
      <p className="text-4xl">{icone}</p>
      <p className="mt-3 text-[15px] font-semibold text-[#2a2230]">{titulo}</p>
      <p className="mx-auto mt-1 max-w-sm text-[13.5px] text-[#7a6f80]">{texto}</p>
      {children && <div className="mt-4 flex justify-center">{children}</div>}
    </div>
  );
}

export function Anel({ valor, tamanho = 112 }: { valor: number; tamanho?: number }) {
  const r = 44;
  const circ = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: tamanho, height: tamanho }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="#f3d98b"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - valor / 100)}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <p className="text-[26px] font-semibold leading-none text-white">
          {valor}
          <span className="text-[14px]">%</span>
        </p>
      </div>
    </div>
  );
}

/** Cartão que abre e fecha (usa <details>, funciona sem JavaScript extra). */
export function Recolhivel({
  titulo,
  descricao,
  aberto = false,
  children,
}: {
  titulo: ReactNode;
  descricao?: ReactNode;
  aberto?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      open={aberto}
      className="group rounded-2xl border border-[#e8dfd3] bg-white shadow-[0_1px_2px_rgba(60,30,40,0.04)] open:shadow-[0_4px_18px_rgba(90,30,50,0.06)]"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-[16px] font-semibold text-[#2a2230]">{titulo}</span>
          {descricao && (
            <span className="mt-0.5 block text-[13.5px] leading-snug text-[#7a6f80]">
              {descricao}
            </span>
          )}
        </span>
        <span
          aria-hidden="true"
          className="text-[#a0949f] transition-transform group-open:rotate-180"
        >
          ⌄
        </span>
      </summary>
      <div className="border-t border-[#f0e9df] p-5">{children}</div>
    </details>
  );
}
