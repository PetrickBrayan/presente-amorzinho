import { useEffect, useState } from "react";

import App from "./App";
import { AdminApp } from "./components/admin/AdminApp";
import { ConteudoProvider } from "./lib/conteudoStore";

const rotaAtual = () => (window.location.hash.startsWith("#admin") ? "admin" : "site");
const ehPreview = () => new URLSearchParams(window.location.search).has("preview");

/** Escolhe entre o site (o presente) e o estúdio de administração (#admin). */
export function Raiz() {
  const [rota, setRota] = useState(rotaAtual);
  const preview = ehPreview();

  useEffect(() => {
    const aoMudar = () => setRota(rotaAtual());
    window.addEventListener("hashchange", aoMudar);
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);

  if (rota === "admin" && !preview) {
    return (
      <ConteudoProvider>
        <AdminApp />
      </ConteudoProvider>
    );
  }
  return (
    <ConteudoProvider preview={preview}>
      <App preview={preview} />
    </ConteudoProvider>
  );
}
