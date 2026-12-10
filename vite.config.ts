/**
 * vite.config.ts — Configuration de Vite (outil de développement et de build).
 *
 * - plugin React : compile les fichiers .tsx.
 * - host 0.0.0.0 et port 3000 : le serveur est joignable depuis l’aperçu en ligne.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: "0.0.0.0", port: 3000 },
});
