import { useState, type FormEvent } from "react";

import { SESSAO_ADMIN_KEY, verificarSenhaAdmin } from "@/lib/admin";

import { Botao, campo } from "./ui";

export function Gate({ onEntrar }: { onEntrar: () => void }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(false);
  const [ver, setVer] = useState(false);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (verificarSenhaAdmin(senha)) {
      try {
        window.sessionStorage.setItem(SESSAO_ADMIN_KEY, "1");
      } catch {
        /* ignora */
      }
      onEntrar();
    } else {
      setErro(true);
      setSenha("");
    }
  };

  return (
    <div className="fixed inset-0 grid place-items-center overflow-auto bg-[#1d0e17] px-5 py-10 font-sans">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse at 15% 10%, rgba(201,162,74,0.22), transparent 50%), radial-gradient(ellipse at 85% 90%, rgba(138,35,66,0.5), transparent 55%)",
        }}
      />
      <form
        onSubmit={enviar}
        className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white p-8 shadow-[0_30px_80px_rgba(0,0,0,0.5)] sm:p-10"
      >
        <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-[#8a2342] to-[#5a1429] text-3xl text-[#f3d98b] shadow-lg">
          ♡
        </div>
        <p className="mt-5 text-center text-[12px] font-semibold uppercase tracking-[0.25em] text-[#b8923f]">
          Painel de personalização
        </p>
        <h1 className="mt-2 text-center font-display text-4xl italic text-[#2a2230]">
          Studio do Presente
        </h1>
        <p className="mt-3 text-center text-[14.5px] leading-relaxed text-[#7a6f80]">
          Entre para editar cada detalhe do presente e ver o resultado ao vivo.
        </p>

        <label
          htmlFor="admin-senha"
          className="mt-8 block text-[13px] font-semibold text-[#4a3f52]"
        >
          Senha do admin
        </label>
        <div className="relative mt-1.5">
          <input
            id="admin-senha"
            type={ver ? "text" : "password"}
            autoFocus
            autoComplete="current-password"
            value={senha}
            onChange={(e) => {
              setSenha(e.target.value);
              setErro(false);
            }}
            className={campo}
            placeholder="Digite a senha"
          />
          <button
            type="button"
            onClick={() => setVer((v) => !v)}
            aria-label={ver ? "Esconder senha" : "Mostrar senha"}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[12.5px] text-[#8c8193] hover:text-[#8a2342]"
          >
            {ver ? "Esconder" : "Mostrar"}
          </button>
        </div>
        {erro && (
          <p role="alert" className="mt-2 text-[13.5px] text-[#b3263e]">
            Senha incorreta. Tente de novo.
          </p>
        )}

        <Botao type="submit" variante="primario" tamanho="lg" className="mt-6 w-full">
          Entrar no estúdio
        </Botao>
        <a
          href="#"
          className="mt-5 block text-center text-[13.5px] text-[#8c8193] hover:text-[#8a2342]"
          onClick={() =>
            window.history.replaceState(null, "", window.location.pathname + window.location.search)
          }
        >
          ← Voltar ao presente
        </a>
      </form>
    </div>
  );
}
