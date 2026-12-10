# LE BAOBAB

Application web de restaurant pour **LE BAOBAB**, Douala.

Le client consulte la carte, commande des plats, réserve une table, puis suit sa livraison. Le gérant gère les commandes, les réservations et le stock depuis un tableau de bord.

## Lancer l'application

Prérequis : Node.js 18 ou plus récent.

```bash
npm install
npm run dev
```

Ouvrez ensuite http://localhost:3000.

Pour créer la version de production : `npm run build`.

## Comptes de démonstration

| Rôle | Identifiant | Mot de passe |
| --- | --- | --- |
| Gérant | `MBOM ALPHONSE` | `GERANT2026` |
| Employé | `NGONO SYLVIE` | `EMPLOYE2026` |

Le gérant modifie le stock. L'employé consulte les commandes et les réservations.

Un client crée son compte depuis la page d'accueil, avec un pseudo unique.

## Données

L'application n'a pas de serveur. Les comptes, commandes, réservations et le stock sont enregistrés dans le navigateur (`localStorage`, clé `baobab.v1`).

Les données restent donc dans le navigateur utilisé, et ne sont pas partagées entre appareils.

## Technologies

React, TypeScript, Vite, React Router.
