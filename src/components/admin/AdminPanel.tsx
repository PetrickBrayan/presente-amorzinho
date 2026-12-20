import { useMemo, useRef, useState, type FormEvent } from "react";

import { ALVO_KEY, SESSAO_ADMIN_KEY, TOKEN_KEY, verificarSenhaAdmin } from "@/lib/admin";
import { useConteudo } from "@/lib/conteudoStore";
import { mesclar } from "@/lib/mesclar";
import type { Conteudo, SecaoId } from "@/lib/modelo";
import { PADRAO, TEXTOS_DEF } from "@/lib/padrao";
import { ALVO_PADRAO, detectarAlvo, publicar, validarToken, type Alvo } from "@/lib/repo";
import { lerJSON, salvarJSON } from "@/lib/storage";
import { cn } from "@/lib/utils";

import { CampoEditor, entrada } from "./Campos";
import { EditorLista } from "./EditorLista";
import { CAMPOS_CONFIG, CAMPOS_SEGREDO, COLECOES, NOMES_SECOES } from "./esquema";

const GRUPOS_TEXTO = [...new Set(TEXTOS_DEF.map((d) => d[1]))];

function lerSessao(): boolean {
  try {
    return window.sessionStorage.getItem(SESSAO_ADMIN_KEY) === "1";
  } catch {
    return false;
  }
}

function Gate({ onEntrar, onFechar }: { onEntrar: () => void; onFechar: () => void }) {
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(false);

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
    <div className="fixed inset-0 z-[95] grid place-items-center bg-black/85 px-6 backdrop-blur-sm">
      <form
        onSubmit={enviar}
        className="w-full max-w-sm rounded-xl border border-gold/40 bg-[#10201a] p-7 text-center"
      >
        <p className="eyebrow">Área restrita</p>
        <h2 className="mt-3 font-display text-3xl italic text-cream">Painel admin</h2>
        <label htmlFor="admin-senha" className="sr-only">
          Senha do admin
        </label>
        <input
          id="admin-senha"
          type="password"
          autoFocus
          autoComplete="current-password"
          value={senha}
          onChange={(e) => {
            setSenha(e.target.value);
            setErro(false);
          }}
          placeholder="Senha"
          className={cn(entrada, "mt-6 text-center")}
        />
        {erro && (
          <p role="alert" className="mt-3 text-red-300">
            Senha incorreta.
          </p>
        )}
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="submit"
            className="rounded-full border border-gold bg-gold/15 px-6 py-2 font-type text-xs uppercase tracking-[0.25em] text-gold"
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={onFechar}
            className="rounded-full border border-cream/30 px-6 py-2 font-type text-xs uppercase tracking-[0.25em] text-cream/70"
          >
            Sair
          </button>
        </div>
      </form>
    </div>
  );
}

function PainelPublicar({ onMensagem }: { onMensagem: (m: string) => void }) {
  const { c, publicado, temRascunho, salvarRascunho, descartarRascunho, aposPublicar } =
    useConteudo();
  const [token, setToken] = useState(() => lerJSON<string>(TOKEN_KEY, ""));
  const [alvo, setAlvo] = useState<Alvo>(() => lerJSON<Alvo>(ALVO_KEY, detectarAlvo()));
  const [ocupado, setOcupado] = useState(false);
  const [status, setStatus] = useState("");
  const [erro, setErro] = useState("");
  const importar = useRef<HTMLInputElement>(null);

  const guardarToken = (v: string) => {
    setToken(v);
    salvarJSON(TOKEN_KEY, v.trim());
  };
  const guardarAlvo = (a: Alvo) => {
    setAlvo(a);
    salvarJSON(ALVO_KEY, a);
  };

  const testar = async () => {
    setErro("");
    setStatus("Testando o token...");
    const r = await validarToken({ token: token.trim(), alvo });
    if (r.ok) setStatus("Token válido. Pode publicar.");
    else {
      setStatus("");
      setErro(r.erro ?? "Token não aceito.");
    }
  };

  const publicarAgora = async () => {
    setErro("");
    setOcupado(true);
    try {
      const final = await publicar(c, publicado, { token: token.trim(), alvo }, setStatus);
      aposPublicar(final);
      onMensagem("Publicado!");
    } catch (e) {
      setStatus("");
      setErro(e instanceof Error ? e.message : "Não consegui publicar.");
    } finally {
      setOcupado(false);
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
      const json: unknown = JSON.parse(await arquivo.text());
      salvarRascunho(mesclar(json));
      onMensagem("Arquivo importado como rascunho.");
    } catch {
      setErro("Esse arquivo não é um conteudo.json válido.");
    }
  };

  const botao =
    "rounded-full border px-5 py-2.5 font-type text-[0.7rem] uppercase tracking-[0.2em] transition-colors disabled:opacity-40";

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-gold/30 bg-black/20 p-4">
        <p className="text-base text-cream/80">
          {temRascunho
            ? "Você tem mudanças que só aparecem neste aparelho. Publique para ela ver."
            : "Tudo o que você editou já está publicado (ou ainda não houve mudanças)."}
        </p>
      </div>

      <div className="space-y-3">
        <label
          htmlFor="admin-token"
          className="block font-type text-[0.65rem] uppercase tracking-[0.2em] text-gold"
        >
          Token do GitHub (fica só neste navegador)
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
        <div className="grid grid-cols-3 gap-2">
          {(["dono", "repo", "branch"] as const).map((k) => (
            <div key={k}>
              <label
                htmlFor={`alvo-${k}`}
                className="mb-1 block font-type text-[0.6rem] uppercase tracking-[0.2em] text-cream/50"
              >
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
        <button
          type="button"
          className="text-sm text-cream/50 underline"
          onClick={() => guardarAlvo(ALVO_PADRAO)}
        >
          Usar o repositório padrão
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          disabled={!token.trim() || ocupado}
          onClick={testar}
          className={cn(botao, "border-cream/40 text-cream")}
        >
          Testar token
        </button>
        <button
          type="button"
          disabled={!token.trim() || ocupado}
          onClick={publicarAgora}
          className={cn(botao, "border-gold bg-gold/20 text-gold")}
        >
          {ocupado ? "Publicando..." : "🚀 Publicar agora"}
        </button>
      </div>

      {status && (
        <p className="text-base text-gold" role="status">
          {status}
        </p>
      )}
      {erro && (
        <p className="text-base text-red-300" role="alert">
          {erro}
        </p>
      )}

      <details className="rounded-md border border-cream/15 p-4 text-base text-cream/75">
        <summary className="cursor-pointer text-cream">Como criar o token (uma vez só)</summary>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5">
          <li>
            No GitHub: Settings → Developer settings → Personal access tokens → Fine-grained tokens
            → Generate new token.
          </li>
          <li>
            Em “Repository access”, escolha “Only select repositories” e marque só o repositório do
            presente.
          </li>
          <li>
            Em “Permissions → Repository permissions”, coloque <b>Contents: Read and write</b>.
          </li>
          <li>Gere, copie o token e cole acima. Ele fica salvo só neste navegador.</li>
        </ol>
        <p className="mt-3">
          Ao publicar, o painel grava <code>public/conteudo.json</code> (e as fotos novas) no
          repositório. O site de vocês atualiza sozinho em 1 a 2 minutos.
        </p>
      </details>

      <div className="space-y-3 border-t border-cream/10 pt-5">
        <p className="font-type text-[0.65rem] uppercase tracking-[0.2em] text-gold">
          Backup e rascunho
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={exportar}
            className={cn(botao, "border-cream/40 text-cream")}
          >
            Exportar JSON
          </button>
          <button
            type="button"
            onClick={() => importar.current?.click()}
            className={cn(botao, "border-cream/40 text-cream")}
          >
            Importar JSON
          </button>
          <input
            ref={importar}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            onChange={(e) => lerArquivo(e.target.files?.[0])}
          />
          <button
            type="button"
            disabled={!temRascunho}
            onClick={() => {
              descartarRascunho();
              onMensagem("Rascunho descartado.");
            }}
            className={cn(botao, "border-cream/40 text-cream")}
          >
            Descartar mudanças
          </button>
          <button
            type="button"
            onClick={() => {
              salvarRascunho(structuredClone(PADRAO));
              onMensagem("Conteúdo padrão restaurado (como rascunho).");
            }}
            className={cn(botao, "border-red-400/60 text-red-300")}
          >
            Restaurar padrão
          </button>
        </div>
      </div>

      <details className="rounded-md border border-cream/15 p-4 text-base text-cream/75">
        <summary className="cursor-pointer text-cream">
          Músicas e foto: como trocar os arquivos
        </summary>
        <p className="mt-3">
          As músicas (.mp3) e a foto principal ficam na pasta <code>public/</code> do repositório.
          Para trocar ou adicionar música, envie o arquivo para essa pasta pelo GitHub (Add file →
          Upload files) e depois cadastre o nome do arquivo em “Vitrola: músicas”. Fotos do álbum
          você envia direto por aqui.
        </p>
      </details>
    </div>
  );
}

export function AdminPanel({ onFechar }: { onFechar: () => void }) {
  const { c, temRascunho, salvarRascunho } = useConteudo();
  const [autorizado, setAutorizado] = useState(lerSessao);
  const [aba, setAba] = useState("geral");
  const [minimizado, setMinimizado] = useState(false);
  const [aviso, setAviso] = useState("");

  const editar = (novo: Conteudo) => {
    if (!salvarRascunho(novo)) {
      setAviso(
        "O navegador está sem espaço para guardar o rascunho (muitas fotos). Publique e continue.",
      );
    } else setAviso("");
  };

  const opcoesDinamicas = useMemo(
    () => ({
      faixaId: c.faixas.map((f) => ({ valor: f.id, rotulo: f.nome || f.arquivo })),
    }),
    [c.faixas],
  );

  if (!autorizado) return <Gate onEntrar={() => setAutorizado(true)} onFechar={onFechar} />;

  const colecao = COLECOES.find((x) => x.chave === aba);
  const grupoTexto = aba.startsWith("texto:") ? aba.slice(6) : null;
  const grupos = [...new Set(COLECOES.map((x) => x.grupo))];

  return (
    <aside
      aria-label="Painel admin"
      className={cn(
        "fixed z-[95] flex flex-col border-gold/40 bg-[#0c1a14]/97 text-cream shadow-[0_-10px_40px_rgba(0,0,0,0.6)] backdrop-blur-md",
        "inset-x-0 bottom-0 rounded-t-2xl border-t",
        "md:inset-x-auto md:bottom-0 md:right-0 md:top-0 md:w-[460px] md:rounded-none md:border-l md:border-t-0",
        minimizado ? "h-14 md:h-14 md:top-auto" : "h-[68vh] md:h-auto",
      )}
    >
      <header className="flex shrink-0 items-center gap-3 border-b border-cream/10 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl italic leading-none text-cream">Painel admin</p>
          <p
            className={cn(
              "mt-1 font-type text-[0.6rem] uppercase tracking-[0.2em]",
              temRascunho ? "text-gold" : "text-cream/50",
            )}
          >
            {temRascunho ? "● mudanças não publicadas" : "tudo publicado"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMinimizado((m) => !m)}
          className="rounded-full border border-cream/30 px-4 py-1.5 font-type text-[0.65rem] uppercase tracking-[0.2em] text-cream/80"
        >
          {minimizado ? "Abrir" : "Ver o site"}
        </button>
        <button
          type="button"
          onClick={onFechar}
          aria-label="Fechar painel"
          className="rounded-full border border-cream/30 px-3 py-1.5 text-cream/80"
        >
          ✕
        </button>
      </header>

      {!minimizado && (
        <>
          <div className="shrink-0 border-b border-cream/10 px-4 py-3">
            <label htmlFor="admin-aba" className="sr-only">
              O que editar
            </label>
            <select
              id="admin-aba"
              value={aba}
              onChange={(e) => setAba(e.target.value)}
              className={entrada}
            >
              <option value="geral">⚙ Geral e contatos</option>
              <option value="secoes">👁 Seções (ligar e desligar)</option>
              <optgroup label="✏ Textos curtos">
                {GRUPOS_TEXTO.map((g) => (
                  <option key={g} value={`texto:${g}`}>
                    {g}
                  </option>
                ))}
              </optgroup>
              {grupos.map((g) => (
                <optgroup key={g} label={g}>
                  {COLECOES.filter((x) => x.grupo === g).map((x) => (
                    <option key={x.chave} value={x.chave}>
                      {x.titulo} ({(c[x.chave] as unknown[]).length})
                    </option>
                  ))}
                </optgroup>
              ))}
              <option value="segredo">🤫 Mensagem secreta</option>
              <option value="publicar">🚀 Publicar e backup</option>
            </select>
            {aviso && <p className="mt-2 text-sm text-gold">{aviso}</p>}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5">
            {aba === "geral" && (
              <div className="space-y-5">
                {CAMPOS_CONFIG.map((campo) => (
                  <CampoEditor
                    key={campo.chave}
                    campo={campo}
                    idBase="cfg"
                    valor={(c.config as Record<string, unknown>)[campo.chave]}
                    onChange={(v) => editar({ ...c, config: { ...c.config, [campo.chave]: v } })}
                  />
                ))}
              </div>
            )}

            {aba === "secoes" && (
              <ul className="space-y-2">
                {(Object.keys(NOMES_SECOES) as SecaoId[]).map((id) => (
                  <li key={id}>
                    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-md border border-cream/10 bg-black/20 px-4 py-3 text-base">
                      <span>{NOMES_SECOES[id]}</span>
                      <input
                        type="checkbox"
                        aria-label={`Mostrar ${NOMES_SECOES[id]}`}
                        className="h-5 w-5 accent-[#d9b872]"
                        checked={c.secoes[id] !== false}
                        onChange={(e) =>
                          editar({ ...c, secoes: { ...c.secoes, [id]: e.target.checked } })
                        }
                      />
                    </label>
                  </li>
                ))}
              </ul>
            )}

            {grupoTexto && (
              <div className="space-y-5">
                {TEXTOS_DEF.filter((d) => d[1] === grupoTexto).map(
                  ([chave, , rotulo, padrao, longo]) => (
                    <div key={chave}>
                      <CampoEditor
                        campo={{ chave, rotulo, tipo: longo ? "longo" : "texto" }}
                        idBase="txt"
                        valor={c.textos[chave] ?? padrao}
                        onChange={(v) =>
                          editar({ ...c, textos: { ...c.textos, [chave]: String(v) } })
                        }
                      />
                      {c.textos[chave] !== padrao && (
                        <button
                          type="button"
                          className="mt-1 text-sm text-cream/45 underline"
                          onClick={() => editar({ ...c, textos: { ...c.textos, [chave]: padrao } })}
                        >
                          restaurar original
                        </button>
                      )}
                    </div>
                  ),
                )}
              </div>
            )}

            {colecao && (
              <div>
                <h3 className="mb-1 font-display text-2xl italic text-cream">{colecao.titulo}</h3>
                {colecao.secao && (
                  <label className="mb-4 flex cursor-pointer items-center gap-3 text-base text-cream/80">
                    <input
                      type="checkbox"
                      className="h-5 w-5 accent-[#d9b872]"
                      checked={c.secoes[colecao.secao] !== false}
                      onChange={(e) =>
                        editar({
                          ...c,
                          secoes: { ...c.secoes, [colecao.secao!]: e.target.checked },
                        })
                      }
                    />
                    Mostrar esta seção no site
                  </label>
                )}
                <EditorLista
                  def={colecao}
                  itens={c[colecao.chave] as never}
                  opcoesDinamicas={opcoesDinamicas}
                  onChange={(novos) => editar({ ...c, [colecao.chave]: novos })}
                />
              </div>
            )}

            {aba === "segredo" && (
              <div className="space-y-5">
                <p className="text-base text-cream/70">
                  Aparece quando ela toca 7 vezes seguidas no disco da vitrola.
                </p>
                {CAMPOS_SEGREDO.map((campo) => (
                  <CampoEditor
                    key={campo.chave}
                    campo={campo}
                    idBase="seg"
                    valor={(c.segredo as Record<string, unknown>)[campo.chave]}
                    onChange={(v) =>
                      editar({ ...c, segredo: { ...c.segredo, [campo.chave]: String(v) } })
                    }
                  />
                ))}
              </div>
            )}

            {aba === "publicar" && <PainelPublicar onMensagem={setAviso} />}
          </div>
        </>
      )}
    </aside>
  );
}
