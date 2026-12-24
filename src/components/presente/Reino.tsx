import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";

import { Button } from "@/components/ui/button";
import { useConteudo } from "@/lib/conteudoStore";
import { ALT_CASTELO, CLIPE_REINO, FOTO_CASTELO } from "@/lib/midias";
import { lerJSON, salvarJSON } from "@/lib/storage";
import {
  PERFIL_KEY,
  PERFIL_PADRAO,
  TOTAL_PEDIDOS,
  TOTAL_VAGALUMES,
  VAGALUMES,
  corDoVestido,
  preencher,
  type Perfil,
} from "@/lib/reino";
import { cn } from "@/lib/utils";

import {
  CenaBaile,
  CenaCarruagem,
  CenaCastelo,
  CenaFloresta,
  CenaPortao,
  FUNDOS,
} from "./reino/Cenas";
import { CenaFoto } from "./reino/CenaFoto";
import { Fogos } from "./reino/Fogos";
import { Ingresso } from "./reino/Ingresso";
import { useDigitando } from "./reino/useDigitando";
import { Clipe } from "./Clipe";
import { TituloSecao } from "./Secao";

type Efemero = { id: number; x: number; y: number };

export function Reino({ onCoracoes }: { onCoracoes?: (n: number) => void }) {
  const { c } = useConteudo();
  const HISTORIA = c.historia;
  const [perfil, setPerfil] = useState<Perfil>(() => lerJSON(PERFIL_KEY, PERFIL_PADRAO));
  const [cena, setCena] = useState(0); // 0 = ingresso, 1..5 = história
  const [vagalumes, setVagalumes] = useState<number[]>([]);
  const [giros, setGiros] = useState(0);
  const [notas, setNotas] = useState<Efemero[]>([]);
  const [pedidos, setPedidos] = useState(0);
  const [cadentes, setCadentes] = useState<Efemero[]>([]);
  const [fogos, setFogos] = useState(0);
  const contador = useRef(0);

  const proximoId = () => ++contador.current;

  const entrar = (p: Perfil) => {
    setPerfil(p);
    salvarJSON(PERFIL_KEY, p);
    setCena(1);
    onCoracoes?.(20);
  };

  const recomecar = () => {
    setCena(0);
    setVagalumes([]);
    setGiros(0);
    setPedidos(0);
    setFogos(0);
    setNotas([]);
    setCadentes([]);
  };

  const pegarVagalume = (i: number) => {
    setVagalumes((v) => (v.includes(i) ? v : [...v, i]));
    onCoracoes?.(5);
  };

  const girar = () => {
    setGiros((g) => g + 1);
    const id = proximoId();
    setNotas((n) => [...n.slice(-5), { id, x: 30 + Math.random() * 40, y: 52 }]);
    onCoracoes?.(8);
  };

  const fazerPedido = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = proximoId();
    const x = r.width ? ((e.clientX - r.left) / r.width) * 100 : 50;
    const y = r.height ? ((e.clientY - r.top) / r.height) * 100 : 30;
    setCadentes((c) => [...c.slice(-5), { id, x, y }]);
    setPedidos((p) => p + 1);
    onCoracoes?.(10);
  };

  const acenderFogo = useCallback(() => setFogos((f) => f + 1), []);

  /* o texto da cena ganha uma frase extra quando a pessoa cumpre a interação */
  const dados = cena > 0 ? HISTORIA[cena - 1] : undefined;
  const completa =
    (cena === 2 && vagalumes.length >= TOTAL_VAGALUMES) ||
    (cena === 3 && giros >= 1) ||
    (cena === 4 && pedidos >= TOTAL_PEDIDOS) ||
    (cena === 5 && fogos >= 3);
  const texto = dados
    ? preencher(
        dados.texto + (completa && dados.extra ? ` ${dados.extra}` : ""),
        perfil.nome,
        c.config.apelido,
      )
    : "";
  const { visivel, pronto, pular } = useDigitando(texto);

  // Ao chegar na última cena, o céu comemora sozinho.
  useEffect(() => {
    if (cena === 5) onCoracoes?.(30);
  }, [cena, onCoracoes]);

  const foto = c.config.estiloReino !== "ilustrado";
  const vestido = corDoVestido(perfil.vestido);
  const ultima = cena === HISTORIA.length;

  return (
    <section className="relative px-4 py-24 sm:px-6">
      <TituloSecao eyebrow="Uma atração só para você" titulo="O Reino Encantado">
        Vem comigo? É uma viagem curtinha, mas tem de tudo: luzes, valsa, carruagem e fogos.
      </TituloSecao>

      <div className={cn("mx-auto mt-10", foto ? "max-w-4xl" : "max-w-md")}>
        {cena === 0 ? (
          foto ? (
            <div className="relative grid min-h-[600px] place-items-center overflow-hidden rounded-2xl border border-gold/30 px-5 py-14 shadow-polaroid">
              <img
                src={FOTO_CASTELO}
                alt={ALT_CASTELO}
                width={1536}
                height={1024}
                loading="lazy"
                className="kenburns absolute inset-0 h-full w-full object-cover"
              />
              <div className="cinema-shade absolute inset-0" />
              <div className="relative w-full max-w-sm">
                <Ingresso inicial={perfil} onEntrar={entrar} mostrarVestido={false} />
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-md">
              <Ingresso inicial={perfil} onEntrar={entrar} />
            </div>
          )
        ) : (
          <div>
            <p className="mb-3 text-center font-type text-[0.65rem] uppercase tracking-[0.35em] text-gold">
              Cena {cena} de {HISTORIA.length} · {dados?.titulo}
            </p>

            {/* palco da atração */}
            <div
              className={cn(
                "relative overflow-hidden rounded-2xl border border-gold/40 shadow-glow",
                foto ? "aspect-[4/5] sm:aspect-[3/2]" : "aspect-[4/5]",
              )}
              style={foto ? undefined : { background: FUNDOS[cena - 1] }}
            >
              <div key={cena} className="reveal absolute inset-0">
                {foto ? (
                  <CenaFoto
                    cena={cena}
                    brilho={cena === 2 ? vagalumes.length / TOTAL_VAGALUMES : 0}
                    pulso={cena === 3 ? giros : 0}
                  />
                ) : (
                  <>
                    {cena === 1 && <CenaPortao vestido={vestido} />}
                    {cena === 2 && <CenaFloresta acesas={vagalumes.length} vestido={vestido} />}
                    {cena === 3 && <CenaBaile girando={giros} vestido={vestido} />}
                    {cena === 4 && <CenaCarruagem />}
                    {cena === 5 && <CenaCastelo vestido={vestido} />}
                  </>
                )}
              </div>

              {/* interações */}
              {cena === 2 && (
                <>
                  {VAGALUMES.map((v, i) => {
                    const pego = vagalumes.includes(i);
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => pegarVagalume(i)}
                        disabled={pego}
                        aria-label={`Vagalume ${i + 1}`}
                        className={cn(
                          "absolute z-10 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center transition-all duration-700",
                          pego && "pointer-events-none scale-[2.5] opacity-0",
                        )}
                        style={{ left: `${v.x}%`, top: `${v.y}%` }}
                      >
                        <span className="vagalume" style={{ animationDelay: `${v.d}s` }} />
                      </button>
                    );
                  })}
                  <p className="absolute right-3 top-3 z-10 rounded-full bg-black/40 px-3 py-1 font-type text-[0.65rem] tracking-[0.25em] text-gold">
                    ✦ {vagalumes.length}/{TOTAL_VAGALUMES}
                  </p>
                </>
              )}

              {cena === 3 && (
                <>
                  <button
                    type="button"
                    onClick={girar}
                    aria-label="Girar a valsa"
                    className="absolute bottom-[2%] left-1/2 z-10 h-[50%] w-[56%] -translate-x-1/2 cursor-pointer"
                  />
                  {notas.map((n) => (
                    <span
                      key={n.id}
                      className="nota"
                      style={{ left: `${n.x}%`, top: `${n.y}%` }}
                      onAnimationEnd={() => setNotas((l) => l.filter((x) => x.id !== n.id))}
                    >
                      {n.id % 2 ? "♪" : "♫"}
                    </span>
                  ))}
                  <p className="absolute right-3 top-3 z-10 rounded-full bg-black/40 px-3 py-1 font-type text-[0.65rem] tracking-[0.25em] text-gold">
                    ♫ {giros}
                  </p>
                </>
              )}

              {cena === 4 && (
                <>
                  <button
                    type="button"
                    onClick={fazerPedido}
                    aria-label="Lançar uma estrela cadente e fazer um pedido"
                    className="absolute inset-0 z-10 cursor-pointer"
                  />
                  {cadentes.map((c) => (
                    <span
                      key={c.id}
                      className="cadente"
                      style={{ left: `${c.x}%`, top: `${c.y}%` }}
                      onAnimationEnd={() => setCadentes((l) => l.filter((x) => x.id !== c.id))}
                    />
                  ))}
                  <p className="absolute right-3 top-3 z-10 rounded-full bg-black/40 px-3 py-1 font-type text-[0.65rem] tracking-[0.25em] text-gold">
                    ★ {Math.min(pedidos, TOTAL_PEDIDOS)}/{TOTAL_PEDIDOS}
                  </p>
                </>
              )}

              {cena === 5 && <Fogos automaticos={3} onLancar={acenderFogo} />}
            </div>

            {/* narração */}
            <div className="mt-4 min-h-40 rounded-xl border border-gold/20 bg-card px-5 py-5 backdrop-blur-md">
              <p
                data-testid="narracao"
                onClick={pular}
                className="cursor-pointer font-display text-lg italic leading-relaxed text-cream"
              >
                <span className="sr-only">{texto}</span>
                <span aria-hidden="true">{visivel}</span>
                {!pronto && (
                  <span aria-hidden="true" className="ml-0.5 animate-pulse text-gold">
                    |
                  </span>
                )}
              </p>
            </div>

            {/* navegação */}
            <div className="mt-5 flex items-center justify-between gap-3">
              <Button
                variant="vintage"
                size="pill"
                className="px-4"
                onClick={() => setCena((c) => Math.max(0, c - 1))}
              >
                ← Voltar
              </Button>

              <div className="flex gap-1.5" aria-hidden="true">
                {HISTORIA.map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 rounded-full transition-all duration-500",
                      i + 1 === cena
                        ? "w-6 bg-gold"
                        : i + 1 < cena
                          ? "w-1.5 bg-gold/70"
                          : "w-1.5 bg-cream/25",
                    )}
                  />
                ))}
              </div>

              {ultima ? (
                <Button variant="gold" size="pill" className="px-4" onClick={recomecar}>
                  ↺ Recomeçar
                </Button>
              ) : (
                <Button
                  variant="gold"
                  size="pill"
                  className="px-4"
                  onClick={() => setCena((c) => c + 1)}
                >
                  Próxima →
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      {c.config.mostrarClipes !== false && (
        <Clipe
          titulo="Reino Encantado: clipe"
          url={CLIPE_REINO.url}
          poster={FOTO_CASTELO}
          arquivo={CLIPE_REINO.arquivo}
        />
      )}
    </section>
  );
}
