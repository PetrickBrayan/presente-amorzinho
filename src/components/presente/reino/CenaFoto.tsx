import { ALT_FOTOS_REINO, FOTOS_REINO, POSICAO_FOTOS_REINO } from "@/lib/midias";

/**
 * Cenas do Reino em foto de cinema. As interações (vagalumes, valsa, estrelas, fogos) ficam por
 * cima, no Reino.tsx; aqui só entram a imagem, o acabamento e os efeitos de cada cena.
 */
export function CenaFoto({
  cena,
  brilho = 0,
  pulso = 0,
}: {
  /** 1 a 5 */
  cena: number;
  /** 0 a 1: o quanto a trilha da floresta já acendeu */
  brilho?: number;
  /** muda a cada giro da valsa para disparar o efeito */
  pulso?: number;
}) {
  const i = Math.min(Math.max(cena, 1), FOTOS_REINO.length) - 1;
  return (
    <div className="absolute inset-0 overflow-hidden bg-bosque-deep">
      <img
        src={FOTOS_REINO[i]}
        alt={ALT_FOTOS_REINO[i]}
        width={1536}
        height={1024}
        style={{ objectPosition: POSICAO_FOTOS_REINO[i] }}
        className="kenburns h-full w-full object-cover"
      />
      <div className="cinema-edge pointer-events-none absolute inset-0" />
      {brilho > 0 && (
        <div
          aria-hidden="true"
          className="brilho-trilha pointer-events-none absolute inset-0 transition-opacity duration-1000"
          style={{
            opacity: brilho,
            background:
              "radial-gradient(circle at 55% 75%, rgba(255, 215, 122, 0.42), transparent 62%)",
          }}
        />
      )}
      {pulso > 0 && (
        <div
          key={pulso}
          aria-hidden="true"
          className="pulso-valsa pointer-events-none absolute inset-0"
        />
      )}
    </div>
  );
}
