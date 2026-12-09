export type Category = "Entrées" | "Plats" | "Desserts et Boissons";

export type MenuItem = {
  id: string;
  nom: string;
  description: string;
  prix: number;
  categorie: Category;
  stock: number;
};

export const categories: { nom: Category; image: string; sousTitre: string }[] = [
  {
    nom: "Entrées",
    image: "/images/entrees.jpg",
    sousTitre: "Pour ouvrir l’appétit",
  },
  {
    nom: "Plats",
    image: "/images/plats.jpg",
    sousTitre: "Les classiques du Baobab",
  },
  {
    nom: "Desserts et Boissons",
    image: "/images/desserts.jpg",
    sousTitre: "Douceurs et jus frais",
  },
];

export const menu: MenuItem[] = [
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
    id: "ndole",
    nom: "Ndolé",
    description: "Feuilles de ndolé, arachide, crevettes et plantains.",
    prix: 3500,
    categorie: "Plats",
    stock: 30,
  },
  {
    id: "poulet-dg",
    nom: "Poulet DG",
    description: "Poulet sauté, plantains mûrs et légumes croquants.",
    prix: 4000,
    categorie: "Plats",
    stock: 20,
  },
  {
    id: "poisson",
    nom: "Poisson braisé",
    description: "Bar entier braisé, plantains frits et sauce tomate.",
    prix: 4500,
    categorie: "Plats",
    stock: 15,
  },
  {
    id: "eru",
    nom: "Eru et water fufu",
    description: "Feuilles d’eru à l’huile de palme et water fufu.",
    prix: 2500,
    categorie: "Plats",
    stock: 25,
  },
  {
    id: "mbongo",
    nom: "Mbongo tchap",
    description: "Poulet épicé, sauce noire aux épices du terroir.",
    prix: 3000,
    categorie: "Plats",
    stock: 18,
  },
  {
    id: "bissap",
    nom: "Jus de bissap",
    description: "Hibiscus infusé, menthe fraîche, bien glacé.",
    prix: 1000,
    categorie: "Desserts et Boissons",
    stock: 45,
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
