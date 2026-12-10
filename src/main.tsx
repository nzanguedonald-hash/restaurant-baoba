/**
 * main.tsx — Le démarrage de l’application.
 *
 * C’est le premier fichier exécuté (il est appelé par index.html).
 * Il fait deux choses :
 * 1. il trouve la <div id="root"> de index.html ;
 * 2. il y dessine l’application React.
 *
 * Ordre des enveloppes, de l’extérieur vers l’intérieur :
 * - React.StrictMode : vérifications supplémentaires pendant le développement ;
 * - StoreProvider : la mémoire partagée (session, panier, commandes…) ;
 * - App : les pages et la navigation.
 */
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { StoreProvider } from "./store";
// Cette ligne charge la feuille de style pour toute l’application.
import "./styles.css";

// `document.getElementById("root")` renvoie la div ; le « ! » dit à TypeScript
// qu’elle existe toujours.
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </React.StrictMode>,
);
