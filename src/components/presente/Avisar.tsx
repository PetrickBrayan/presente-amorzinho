import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { linkWhatsApp } from "@/lib/presente";

/**
 * Se o WHATSAPP estiver preenchido em lib/presente.ts, abre a conversa com a mensagem pronta.
 * Senão, copia a mensagem para ela colar onde quiser.
 */
export function Avisar({
  texto,
  rotulo,
  rotuloCopiar = "Copiar mensagem ♡",
  variant = "bordo",
  numero,
  className,
}: {
  texto: string;
  rotulo: string;
  rotuloCopiar?: string;
  variant?: "bordo" | "gold" | "vintage";
  numero?: string;
  className?: string;
}) {
  const { c } = useConteudo();
  const [copiado, setCopiado] = useState(false);
  const link = linkWhatsApp(texto, numero ?? c.config.whatsapp);

  if (link) {
    return (
      <Button asChild variant={variant} size="pill" className={className}>
        <a href={link} target="_blank" rel="noopener noreferrer">
          {rotulo}
        </a>
      </Button>
    );
  }

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 3000);
    } catch {
      window.prompt("Copie a mensagem:", texto);
    }
  };

  return (
    <Button variant={variant} size="pill" onClick={copiar} className={className}>
      {copiado ? "Copiado! Cole numa conversa ♡" : rotuloCopiar}
    </Button>
  );
}
