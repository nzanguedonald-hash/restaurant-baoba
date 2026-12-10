/**
 * vite.config.ts — Réglages de Vite (l’outil qui lance le site et le compile).
 *
 * Deux réglages seulement :
 * - `react()` : le plugin qui comprend les fichiers .tsx (React + TypeScript).
 * - `server` : l’adresse et le port du serveur de développement.
 *
 * Pour une personne débutante : ce fichier ne dessine rien. Il indique
 * seulement à l’outil comment travailler.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  // Sans ce plugin, Vite ne saurait pas lire le JSX des fichiers .tsx.
  plugins: [react()],
  server: {
    // 0.0.0.0 : le serveur accepte les visiteurs venus de l’extérieur (aperçu en ligne).
    host: "0.0.0.0",
    // Port 3000 : l’adresse du site en développement est donc http://localhost:3000.
    port: 3000,
  },
});
