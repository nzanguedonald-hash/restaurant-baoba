/**
 * main.tsx — Démarrage de l’application.
 * Monte React dans la <div id="root"> du fichier index.html,
 * et enveloppe l’application dans StoreProvider (l’état partagé).
 */
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { StoreProvider } from "./store";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </React.StrictMode>,
);
