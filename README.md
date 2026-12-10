# LE BAOBAB — guide du projet

Application web du restaurant **LE BAOBAB** (Douala, Cameroun).

Un client consulte la carte, commande des plats, réserve une table, puis suit sa livraison.
Le personnel se connecte à un tableau de bord pour voir les commandes, les réservations et le stock.

Ce fichier explique le projet **partie par partie**, pour une personne qui ne connaît pas la programmation.
Chaque fichier du code contient aussi des commentaires en français (le texte entre `/* ... */` ou après `//`).

---

## 1. Lancer le site sur un ordinateur

1. Installer **Node.js** (version 18 ou plus récente) : https://nodejs.org
2. Ouvrir un terminal dans le dossier du projet.
3. Taper ces deux commandes, l'une après l'autre :

```bash
npm install
npm run dev
```

4. Ouvrir l'adresse **http://localhost:3000** dans un navigateur.

Pour fabriquer la version finale (les fichiers à mettre en ligne) : `npm run build`.

---

## 2. Comptes du personnel (à garder ici, pas sur le site)

| Rôle | Nom à saisir | Identifiant |
| --- | --- | --- |
| Gérant | `MBOM ALPHONSE` | `GERANT2026` |
| Employé | `NGONO SYLVIE` | `EMPLOYE2026` |

- Le **gérant** voit les ventes et peut modifier le stock.
- L'**employé** voit les commandes et les réservations, mais pas les chiffres.

Ces comptes ne sont **plus affichés** sur la page d'accueil : cette page est publique, donc lisible par tout le monde.
Ils sont écrits seulement ici et dans le fichier `src/store.tsx` (partie `ADMIN_ACCOUNTS`).

Un client, lui, crée son propre compte depuis la page d'accueil, avec un pseudo unique.

---

## 3. Les dossiers et les fichiers, un par un

```
le-baobab/
├── index.html          La page HTML de départ (une seule page pour tout le site)
├── package.json        La liste des outils et des commandes du projet
├── vite.config.ts      Les réglages de l'outil qui lance le site
├── tsconfig.json       Les réglages de l'outil qui vérifie le code
├── public/images/      Les photos (plats, catégories, image d'accueil)
└── src/
    ├── main.tsx        Le démarrage : installe React dans la page
    ├── App.tsx         L'ossature : en-tête, pages, pied de page
    ├── store.tsx       La mémoire : comptes, panier, commandes, stock
    ├── styles.css      L'apparence : couleurs, tailles, mise en page
    ├── data/menu.ts    La liste des plats, des prix et des photos
    └── pages/          Une page par écran du site
        ├── Accueil.tsx       Page d'entrée + inscription + connexion
        ├── Carte.tsx         La carte des plats + le panier
        ├── Reservation.tsx   Réserver une table
        ├── Confirmation.tsx  Fin de commande + partage de position
        ├── Suivi.tsx         Les 4 étapes de la commande + la carte
        └── Admin.tsx         Le tableau de bord du personnel
```

### `index.html` — la coquille

C'est la seule page HTML. Elle contient une `<div id="root">` vide : React écrit tout le site dedans.
Elle donne aussi le titre de l'onglet et charge les deux polices d'écriture.

### `src/main.tsx` — le démarrage

Petit fichier : il branche React sur la page, puis enveloppe le site dans `StoreProvider` (la mémoire partagée).

### `src/App.tsx` — l'ossature

Trois choses :

- **l'en-tête** : le logo, les liens du menu, le nombre d'articles du panier. Il change selon la personne connectée (visiteur, client, personnel).
- **les routes** : le tableau qui associe chaque adresse à une page. Exemple : `/#/carte` affiche `pages/Carte.tsx`.
- **le pied de page** : adresse, téléphone, horaires.

### `src/data/menu.ts` — la carte du restaurant

Une simple liste de plats. Pour chaque plat : un identifiant, un nom, une description, un prix, une catégorie, un stock, et parfois une photo.

C'est le seul fichier à modifier pour changer un prix ou ajouter un plat. Les trois vraies photos du restaurant sont utilisées telles quelles, sans retouche : `brochettes.jpg` (Entrées), `poulet-dg.jpg` (Plats), `bissap.jpg` (Desserts et Boissons).

### `src/store.tsx` — la mémoire de l'application

Il n'y a pas de serveur : tout est gardé dans le navigateur du visiteur (`localStorage`, clé `baobab.v1`).
Ce fichier contient donc :

- la **session** : qui est connecté ;
- les **comptes clients** créés depuis la page d'accueil ;
- les **commandes** et les **réservations** ;
- le **panier** et le **stock** de chaque plat ;
- les **actions** : créer un compte, se connecter, ajouter au panier, commander, changer le stock.

Deux règles de sécurité y sont appliquées :

1. Les messages d'erreur restent **neutres** : « Identifiants incorrects. » ou « Inscription impossible… ».
   Ils ne disent jamais « ce compte existe » ou « ce mot de passe est faux », car cela aiderait une personne mal intentionnée.
2. Les comptes du personnel ne sont pas affichés sur le site.

### `src/styles.css` — l'apparence

Toutes les couleurs, les tailles et la mise en page. Les couleurs sont définies une seule fois en haut, dans `:root`.
Le fichier est rangé par écran, dans l'ordre : en-tête, boutons, accueil, cartes, carte des plats, panier, formulaires, tableau de bord, pied de page, téléphone.

### `src/pages/` — les écrans

- **Accueil** : présentation, trois choix (commander, réserver, créer un compte), formulaire d'inscription, connexion client, connexion du personnel.
- **Carte** : filtre par catégorie, fiches des plats avec photo, prix et stock, panier à droite.
- **Reservation** : nombre de personnes, jour, heure, puis ticket de confirmation.
- **Confirmation** : récapitulatif de la commande, temps d'attente, partage de la position, choix e-mail ou SMS.
- **Suivi** : les quatre étapes (Confirmée, En préparation, En livraison, Livrée), le détail des plats et une carte.
- **Admin** : chiffres du jour, commandes, réservations, stock modifiable (gérant seulement), statistiques de vente.

---

## 3 bis. La version simple (HTML + CSS + JavaScript)

Le dossier **`version-simple/`** est une deuxième version du site, sans aucun outil à installer :

```
version-simple/
├── index.html    Le contenu et les formulaires
├── style.css     L'apparence
├── app.js        Le panier, les commandes, la connexion, le stock
└── images/       Les mêmes photos, non retouchées
```

Pour la voir : ouvrez `version-simple/index.html` dans un navigateur (double-clic).

Elle fait les mêmes choses principales : carte avec filtre, panier, commande, réservation, connexion du personnel, tableau de bord, stock pour le gérant.

Ces trois fichiers sont commentés en français, partie par partie, pour une personne débutante.

Les données sont enregistrées dans le navigateur, sous la clé `baobab.simple.v1`.

## 4. Le parcours d'une commande, simplement

1. Le client crée son compte sur la page d'accueil.
2. Il ajoute des plats au panier, sur la page **Carte**.
3. Il clique sur **Commander** : la commande est enregistrée, le stock diminue, le panier se vide.
4. La page **Confirmation** propose de partager sa position pour le livreur.
5. La page **Suivi** montre l'avancement, étape par étape.
6. Le personnel change l'étape de la commande depuis le **Tableau de bord**.

---

## 5. Les données

- Pas de serveur, pas de base de données : tout reste dans le navigateur utilisé.
- Les données ne sont donc pas partagées entre deux appareils.
- Vider les données du navigateur efface les comptes, commandes et réservations de cet appareil.

---

## 6. Technologies utilisées

React (l'interface), TypeScript (le code vérifié), Vite (le lancement et la version finale), React Router (les pages).
