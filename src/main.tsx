import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { ConteudoProvider } from "./lib/conteudoStore";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ConteudoProvider>
      <App />
    </ConteudoProvider>
  </StrictMode>,
);
