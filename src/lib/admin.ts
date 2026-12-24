import { sha256Hex } from "./sha256";

/**
 * Hash (SHA-256) da senha que abre o painel admin (endereço do site + #admin).
 * A senha padrão é "reino2026". Para trocar: `node scripts/hash.mjs "nova senha"` e cole aqui.
 *
 * Importante: esta senha só impede curiosos de abrir o painel. Quem realmente tem poder de
 * publicar mudanças é quem possui o token do GitHub (guardado só no seu navegador).
 */
export const ADMIN_HASH = "a29458d9c86ec9bcb3f7a316f0338f36747bdecd4d385a85bad9f6797851620c";

export const SESSAO_ADMIN_KEY = "admin_sessao";
export const TOKEN_KEY = "admin_token";
export const ALVO_KEY = "admin_alvo";
export const RASCUNHO_KEY = "conteudo_rascunho";

export const verificarSenhaAdmin = (senha: string, hash: string = ADMIN_HASH) =>
  sha256Hex(senha) === hash;
