import { useMemo, useRef, useState } from "react";

import { ALVO_KEY, TOKEN_KEY } from "@/lib/admin";
import { useConteudo } from "@/lib/conteudoStore";
import { mesclar } from "@/lib/mesclar";
import { PADRAO } from "@/lib/padrao";
import { ALVO_PADRAO, detectarAlvo, publicar, validarToken, type Alvo } from "@/lib/repo";
import { lerJSON, salvarJSON } from "@/lib/storage";

import { resumirMudancas } from "./analise";
import { entrada } from "./Campos";
import { COLECOES } from "./esquema";
import { Botao, Cartao, Selo } from "./ui";

const TITULOS = Object.fromEntries(COLECOES.map((d) => [d.chave, d.titulo]));

export function PublicarView({ avisar }: { avisar: (m: string) => void }) {
  const { c, publicado, temRascunho, salvarRascunho, descartarRascunho, aposPublicar } =
    useConteudo();
  const [token, setToken] = useState(() => lerJSON<string>(TOKEN_KEY, ""));
  const [alvo, setAlvo] = useState<Alvo>(() => lerJSON<Alvo>(ALVO_KEY, detectarAlvo()));
  const [ocupado, setOcupado] = useState(false);
  const [testado, setTestado] = useState<"ok" | "erro" | null>(null);
  const [status, setStatus] = useState("");
  const [erro, setErro] = useState("");
  const importar = useRef<HTMLInputElement>(null);

  const mudancas = useMemo(() => resumirMudancas(c, publicado, TITULOS), [c, publicado]);
  const link = `https://${alvo.dono}.github.io/${alvo.repo}/`;

  const guardarToken = (v: string) => {
    setToken(v);
    setTestado(null);
    salvarJSON(TOKEN_KEY, v.trim());
  };
  const guardarAlvo = (a: Alvo) => {
    setAlvo(a);
    setTestado(null);
    salvarJSON(ALVO_KEY, a);
  };

  const testar = async () => {
    setErro("");
    setStatus("Testando a conexão...");
    const r = await validarToken({ token: token.trim(), alvo });
    setStatus("");
    if (r.ok) setTestado("ok");
    else {
      setTestado("erro");
      setErro(r.erro ?? "Token não aceito.");
    }
  };

  const publicarAgora = async () => {
    setErro("");
    setOcupado(true);
    try {
      const final = await publicar(c, publicado, { token: token.trim(), alvo }, setStatus);
      aposPublicar(final);
      setTestado("ok");
    } catch (e) {
      setStatus("");
      setErro(e instanceof Error ? e.message : "Não consegui publicar.");
    } finally {
      setOcupado(false);
    }
  };

  const copiar = async (texto: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(texto);
      avisar(msg);
    } catch {
      window.prompt("Copie:", texto);
    }
  };

  const exportar = () => {
    const blob = new Blob([JSON.stringify(c, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "conteudo.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const lerArquivo = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    try {
      salvarRascunho(mesclar(JSON.parse(await arquivo.text())));
      avisar("Arquivo importado. Revise e publique.");
    } catch {
      setErro("Esse arquivo não é um conteudo.json válido.");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-8 sm:px-8">
      <header>
        <h2 className="font-display text-3xl italic text-[#2a2230]">Publicar e compartilhar</h2>
        <p className="mt-1 text-[14.5px] text-[#7a6f80]">
          Suas edições ficam só neste aparelho até você publicar. Depois, o presente atualiza
          sozinho em 1 a 2 minutos.
        </p>
      </header>

      <Cartao
        titulo="1. O que vai ser publicado"
        acao={
          temRascunho ? (
            <Selo tom="ambar">Mudanças pendentes</Selo>
          ) : (
            <Selo tom="verde">Tudo publicado</Selo>
          )
        }
      >
        {mudancas.length === 0 ? (
          <p className="text-[14.5px] text-[#7a6f80]">
            Nenhuma mudança em relação à versão publicada.
          </p>
        ) : (
          <ul className="divide-y divide-[#f0e9df]">
            {mudancas.map((m) => (
              <li
                key={m.rotulo}
                className="flex items-center justify-between gap-4 py-2.5 text-[14.5px]"
              >
                <span className="font-medium text-[#2a2230]">{m.rotulo}</span>
                <span className="text-[#7a6f80]">{m.detalhe}</span>
              </li>
            ))}
          </ul>
        )}
      </Cartao>

      <Cartao
        titulo="2. Conectar ao GitHub"
        descricao="Uma vez só. O token fica guardado apenas neste navegador."
        acao={
          testado === "ok" ? (
            <Selo tom="verde">Conectado</Selo>
          ) : testado === "erro" ? (
            <Selo tom="bordo">Falhou</Selo>
          ) : undefined
        }
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-token" className="text-[13px] font-semibold text-[#4a3f52]">
              Token do GitHub
            </label>
            <input
              id="admin-token"
              type="password"
              autoComplete="off"
              className={entrada}
              value={token}
              onChange={(e) => guardarToken(e.target.value)}
              placeholder="github_pat_..."
            />
          </div>
          <div className="grid grid-cols-3 gap-3">
            {(["dono", "repo", "branch"] as const).map((k) => (
              <div key={k} className="space-y-1.5">
                <label htmlFor={`alvo-${k}`} className="text-[13px] font-semibold text-[#4a3f52]">
                  {k === "dono" ? "Usuário" : k === "repo" ? "Repositório" : "Branch"}
                </label>
                <input
                  id={`alvo-${k}`}
                  className={entrada}
                  value={alvo[k]}
                  onChange={(e) => guardarAlvo({ ...alvo, [k]: e.target.value.trim() })}
                />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Botao disabled={!token.trim() || ocupado} onClick={testar}>
              Testar conexão
            </Botao>
            <button
              type="button"
              className="text-[13px] text-[#8c8193] underline"
              onClick={() => guardarAlvo(ALVO_PADRAO)}
            >
              usar o repositório padrão
            </button>
          </div>
          <details className="rounded-xl bg-[#fbf8f3] p-4 text-[14px] text-[#4a3f52]">
            <summary className="cursor-pointer font-medium">Como criar o token</summary>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5">
              <li>
                GitHub → Settings → Developer settings → Personal access tokens → Fine-grained
                tokens → Generate new token.
              </li>
              <li>
                Em “Repository access”, escolha <b>Only select repositories</b> e marque só o
                repositório do presente.
              </li>
              <li>
                Em “Repository permissions”, deixe <b>Contents: Read and write</b>.
              </li>
              <li>Gere, copie e cole acima.</li>
            </ol>
          </details>
        </div>
      </Cartao>

      <Cartao titulo="3. Publicar">
        <Botao
          variante="primario"
          tamanho="lg"
          className="w-full sm:w-auto"
          disabled={!token.trim() || ocupado}
          onClick={publicarAgora}
        >
          {ocupado ? "Publicando..." : "🚀 Publicar agora"}
        </Botao>
        {status && (
          <p
            role="status"
            className="mt-4 rounded-lg bg-[#e3f3ea] px-4 py-3 text-[14px] text-[#1f6b49]"
          >
            {status}
          </p>
        )}
        {erro && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-[#fdf0f2] px-4 py-3 text-[14px] text-[#b3263e]"
          >
            {erro}
          </p>
        )}
        {!token.trim() && (
          <p className="mt-3 text-[13px] text-[#8c8193]">
            Cole o token acima para liberar a publicação.
          </p>
        )}
      </Cartao>

      <Cartao titulo="Link do presente" descricao="É o endereço para mandar para ela.">
        <div className="flex flex-wrap items-center gap-3">
          <code className="min-w-0 flex-1 truncate rounded-lg bg-[#f6f0e8] px-3 py-2.5 text-[13.5px] text-[#4a3f52]">
            {link}
          </code>
          <Botao onClick={() => copiar(link, "Link copiado!")}>Copiar</Botao>
          <Botao
            variante="ouro"
            onClick={() =>
              window.open(
                `https://wa.me/?text=${encodeURIComponent(`Fiz uma coisa para você ♡ ${link}`)}`,
                "_blank",
                "noopener",
              )
            }
          >
            Enviar no WhatsApp
          </Botao>
        </div>
        <p className="mt-3 text-[12.5px] text-[#a0949f]">
          A senha de entrada é a que está em “Dados e aparência”.
        </p>
      </Cartao>

      <Cartao titulo="Backup e rascunho">
        <div className="flex flex-wrap gap-3">
          <Botao onClick={exportar}>Exportar JSON</Botao>
          <Botao onClick={() => importar.current?.click()}>Importar JSON</Botao>
          <input
            ref={importar}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => lerArquivo(e.target.files?.[0])}
          />
          <Botao
            disabled={!temRascunho}
            onClick={() => {
              descartarRascunho();
              avisar("Mudanças descartadas.");
            }}
          >
            Descartar mudanças
          </Botao>
          <Botao
            variante="perigo"
            onClick={() => {
              salvarRascunho(structuredClone(PADRAO));
              avisar("Modelo original restaurado (como rascunho).");
            }}
          >
            Restaurar modelo original
          </Botao>
        </div>
      </Cartao>

      <Cartao
        titulo="Músicas e foto principal"
        descricao="Arquivos grandes ficam na pasta public/ do repositório."
      >
        <p className="text-[14px] leading-relaxed text-[#4a3f52]">
          Para trocar ou adicionar música, envie o .mp3 para a pasta{" "}
          <code className="rounded bg-[#f6f0e8] px-1.5">public/</code> pelo GitHub (Add file →
          Upload files) e depois cadastre o nome do arquivo em “Vitrola e músicas”. As fotos do
          álbum e a foto principal você envia direto por aqui.
        </p>
      </Cartao>
    </div>
  );
}
