import { useConteudo } from "@/lib/conteudoStore";

import { Avisar } from "./Avisar";

export function Resposta() {
  const { c } = useConteudo();
  return (
    <section className="relative px-6 py-24 text-center">
      <div className="mx-auto mb-8 h-px w-24 bg-gold/40" />
      <h2 className="font-display text-4xl italic text-cream sm:text-5xl">
        Agora é a <span className="font-script not-italic text-gold">sua vez</span>
      </h2>
      <p className="mx-auto mt-5 max-w-md text-xl leading-relaxed text-muted-foreground">
        Se você chegou até aqui, eu quero muito saber o que você sentiu. Me conta?
      </p>
      <div className="mt-8 flex justify-center">
        <Avisar
          texto={c.config.mensagemResposta}
          rotulo="♥ Responder com um ♡"
          rotuloCopiar="♥ Copiar minha resposta"
        />
      </div>
    </section>
  );
}
