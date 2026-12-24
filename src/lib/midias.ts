/*
 * Fotos de cinema e clipes de vídeo das atrações (Reino Encantado e Minha Vampira).
 * Os arquivos ficam em src/assets/midias/ e o Vite os publica com o endereço certo
 * para o GitHub Pages.
 */
import carruagem from "@/assets/midias/carruagem.jpg";
import castelo from "@/assets/midias/castelo.jpg";
import floresta from "@/assets/midias/floresta.jpg";
import clipeReino from "@/assets/midias/reino-encantado.mp4";
import clipeVampira from "@/assets/midias/minha-vampira.mp4";
import valsa from "@/assets/midias/valsa.jpg";
import vampira from "@/assets/midias/vampira.jpg";

export const FOTO_CASTELO = castelo;
export const FOTO_VAMPIRA = vampira;

/** Foto de cada cena do Reino (1 portão, 2 floresta, 3 valsa, 4 carruagem, 5 castelo). */
export const FOTOS_REINO = [castelo, floresta, valsa, carruagem, castelo] as const;

export const ALT_CASTELO =
  "Castelo de pedra ao entardecer, com um portão de ferro antigo, rosas vermelhas e luzes douradas";
export const ALT_FOTOS_REINO = [
  ALT_CASTELO,
  "Floresta encantada à noite, com vagalumes, uma trilha de pedra e um castelo iluminado ao longe sob a lua",
  "Salão de baile com lustres de cristal, cortinas vermelhas e um casal dançando a valsa",
  "Carruagem dourada com cavalos brancos numa estrada de montanha, com estrelas cadentes e um castelo iluminado",
  ALT_CASTELO,
] as const;
export const ALT_VAMPIRA =
  "Janela gótica com lua vermelha, velas acesas, rosas bordô e um diário antigo";

/** Em telas altas (celular) a foto é cortada: este é o ponto que fica no centro de cada cena. */
export const POSICAO_FOTOS_REINO = [
  "60% center",
  "60% center",
  "50% center",
  "30% center",
  "60% center",
] as const;

export const CLIPE_REINO = { url: clipeReino, arquivo: "reino-encantado.mp4" } as const;
export const CLIPE_VAMPIRA = { url: clipeVampira, arquivo: "minha-vampira.mp4" } as const;
