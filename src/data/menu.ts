/**
 * menu.ts — La carte du restaurant (les plats, les prix et les photos).
 *
 * Ce fichier est une simple liste de données. Il ne dessine rien à l’écran.
 * Il est lu par la carte client, le panier, le tableau de bord et le stock.
 *
 * Pour ajouter un plat :
 * 1. Copiez un bloc entre { } plus bas.
 * 2. Donnez-lui un `id` unique (jamais utilisé deux fois).
 * 3. Enregistrez le fichier : le plat apparaît sur la carte.
 *
 * Rappel de vocabulaire pour une personne débutante :
 * - `export` : rend l’élément visible depuis les autres fichiers.
 * - `type` : décrit la forme d’un objet (quels champs il contient).
 * - `?:` : le champ est facultatif (il peut être absent).
 */

/** Les trois catégories affichées sur la carte. */
export type Category = "Entrées" | "Plats" | "Desserts et Boissons";

/** La forme d’un plat de la carte. Chaque plat doit respecter cette forme. */
export type MenuItem = {
  /** Identifiant unique et stable : il sert de clé dans le panier et le stock. */
  id: string;
  /** Nom affiché au client. */
  nom: string;
  /** Description courte affichée sous le nom. */
  description: string;
  /** Prix en francs CFA (un nombre entier, sans espace ni point). */
  prix: number;
  /** Catégorie du plat : elle sert au filtre de la carte. */
  categorie: Category;
  /** Stock de départ. Le gérant peut changer la valeur dans le tableau de bord. */
  stock: number;
  /**
   * Photo du plat (facultatif).
   * Le chemin commence par « /images/ » car les fichiers sont dans le dossier
   * `public/images`. Sans photo, la carte affiche seulement le texte.
   */
  image?: string;
};

/**
 * En-têtes de catégories : nom, photo et sous-titre.
 * Une image par catégorie (pas par plat). Les bannières sont utilisées ici
 * comme en-tête de chaque catégorie sur la carte.
 */
export const categories: { nom: Category; image: string; sousTitre: string }[] = [
  {
    nom: "Entrées",
    image: "/images/entrees.jpg",
    sousTitre: "Pour ouvrir l’appétit",
  },
  {
    nom: "Plats",
    image: "/images/plats.jpg",
    sousTitre: "Les spécialités camerounaises",
  },
  {
    nom: "Desserts et Boissons",
    image: "/images/desserts.jpg",
    sousTitre: "Douceurs et jus frais",
  },
];

/** La carte complète, dans l’ordre d’affichage. */
export const menu: MenuItem[] = [
  // ---------- Entrées ----------
  {
    id: "accra",
    nom: "Accra de haricots",
    description: "Beignets de haricots dorés, sauce piment maison.",
    prix: 1000,
    categorie: "Entrées",
    stock: 40,
    image: "/images/BEIGNET HARICOT.jpg",
  },
  {
    id: "puff",
    nom: "Puff-puff",
    description: "Beignets moelleux sucrés, servis tout chauds.",
    prix: 800,
    categorie: "Entrées",
    stock: 50,
    image: "/images/Puff-Puffs-Delicious-African-Deep-Fried-Dough-1.jpg",
  },
  {
    id: "salade",
    nom: "Salade de baobab",
    description: "Vermicelles, avocat, tomate et poudre de baobab.",
    prix: 1500,
    categorie: "Entrées",
    stock: 25,
    image: "/images/SALADE DE BAOBA.jpg",
  },
  {
    id: "brochettes",
    nom: "Brochettes de bœuf",
    description: "Bœuf grillé en brochettes, frites dorées et salade fraîche.",
    prix: 3000,
    categorie: "Entrées",
    stock: 25,
    image: "/images/brochettes.jpg",
  },

  // ---------- Plats ----------
  {
    id: "poulet-dg",
    nom: "Poulet DG",
    description: "Poulet sauté, plantains mûrs, carottes et haricots verts.",
    prix: 4000,
    categorie: "Plats",
    stock: 20,
    image: "/images/poulet-dg.jpg",
  },
  {
    id: "spaghetti",
    nom: "Spaghetti sauté",
    description: "Pâtes sautées, saucisse, bœuf, carottes et poivrons.",
    prix: 2500,
    categorie: "Plats",
    stock: 30,
    image: "/images/spaghetti.jpg",
  },
  {
    id: "couscous",
    nom: "Couscous camerounais",
    description: "Couscous de maïs, sauce gombo et viande.",
    prix: 3500,
    categorie: "Plats",
    stock: 20,
    image: "/images/couscous.jpg",
  },
  {
    id: "eru",
    nom: "Eru",
    description: "Eru aux feuilles et au poisson fumé, servi avec water-fufu.",
    prix: 3500,
    categorie: "Plats",
    stock: 20,
    image: "/images/eru.jpg",
  },

  // ---------- Desserts et Boissons ----------
  {
    id: "bissap",
    nom: "Jus de bissap",
    description: "Hibiscus infusé, menthe fraîche, bien glacé.",
    prix: 1000,
    categorie: "Desserts et Boissons",
    stock: 45,
    image: "/images/bissap.jpg",
  },
  {
    id: "gingembre",
    nom: "Jus de gingembre",
    description: "Gingembre frais pressé, légèrement relevé.",
    prix: 1000,
    categorie: "Desserts et Boissons",
    stock: 40,
    image: "/images/Jus-de-gingembre-un-allie-sante-au-quotidien.png",
  },
  {
    id: "gateau-baobab",
    nom: "Gâteau au baobab",
    description: "Génoise moelleuse à la pulpe de baobab.",
    prix: 1500,
    categorie: "Desserts et Boissons",
    stock: 20,
    image: "/images/GATEAU DE BAOBA.jpg",
  },
  {
    id: "smoothie",
    nom: "Smoothie mangue",
    description: "Mangue mûre, banane et fleur d’hibiscus.",
    prix: 1500,
    categorie: "Desserts et Boissons",
    stock: 30,
    image: "/images/JUS DE MANGUE.jpg",
  },
];
