/**
 * menu.ts — La carte du restaurant.
 *
 * Ce fichier est la seule source des plats et des prix.
 * Il est lu par la carte client, le panier, le tableau de bord et le stock.
 * Pour ajouter un plat : copiez un bloc et donnez-lui un `id` unique.
 */

/** Les trois catégories affichées sur la carte. */
export type Category = "Entrées" | "Plats" | "Desserts et Boissons";

/** Un plat de la carte. */
export type MenuItem = {
  /** Identifiant unique, stable : il sert de clé dans le panier et le stock. */
  id: string;
  /** Nom affiché au client. */
  nom: string;
  /** Description courte affichée sous le nom. */
  description: string;
  /** Prix en francs CFA (un nombre entier). */
  prix: number;
  /** Catégorie du plat : sert au filtre de la carte. */
  categorie: Category;
  /** Stock de départ. Le gérant peut changer la valeur dans le tableau de bord. */
  stock: number;
  /** Photo du plat (facultatif). Sans photo, la carte affiche seulement le texte. */
  image?: string;
};

/**
 * En-têtes de catégories : nom, photo et sous-titre.
 * Une image par catégorie, pas par plat.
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
  },
  {
    id: "puff",
    nom: "Puff-puff",
    description: "Beignets moelleux sucrés, servis tout chauds.",
    prix: 800,
    categorie: "Entrées",
    stock: 50,
  },
  {
    id: "salade",
    nom: "Salade de baobab",
    description: "Vermicelles, avocat, tomate et poudre de baobab.",
    prix: 1500,
    categorie: "Entrées",
    stock: 25,
  },
  {
    id: "brochettes",
    nom: "Brochettes de bœuf",
    description: "Bœuf grillé en brochettes, frites dorées et salade fraîche.",
    prix: 3000,
    categorie: "Entrées",
    stock: 25,
    // Photo fournie par le restaurant : fichier gardé tel quel dans public/images.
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
  },
  {
    id: "gateau-baobab",
    nom: "Gâteau au baobab",
    description: "Génoise moelleuse à la pulpe de baobab.",
    prix: 1500,
    categorie: "Desserts et Boissons",
    stock: 20,
  },
  {
    id: "smoothie",
    nom: "Smoothie mangue",
    description: "Mangue mûre, banane et fleur d’hibiscus.",
    prix: 1500,
    categorie: "Desserts et Boissons",
    stock: 30,
  },
];
