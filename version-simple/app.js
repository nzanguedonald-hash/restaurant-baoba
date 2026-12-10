/*
  app.js — Le cerveau du site LE BAOBAB, version simple.

  Ce fichier fait quatre choses :
  1. il garde les données (les plats, le panier, les commandes, le stock) ;
  2. il dessine les plats et le panier dans la page ;
  3. il réagit aux clics et aux formulaires ;
  4. il enregistre tout dans le navigateur (localStorage) pour ne rien perdre.

  Vocabulaire pour une personne débutante :
  - `const` = une valeur qui ne change pas de nom ; `let` = une valeur qui peut changer.
  - Une « fonction » est un groupe d'instructions qu'on peut appeler par son nom.
  - `document.getElementById("x")` trouve l'élément qui a id="x" dans le HTML.
  - `innerHTML` remplace le contenu d'un élément par du HTML fabriqué ici.
  - Un « événement » (click, submit) est une action de l'utilisateur.
*/

/* ============================================================
   1. LES DONNÉES FIXES
   ============================================================ */

/**
 * La carte du restaurant.
 * `image` est facultatif : sans photo, la fiche affiche seulement le texte.
 * Les trois photos du restaurant sont utilisées telles quelles (aucun rognage).
 */
const PLATS = [
  // ---------- Entrées ----------
  {
    id: "accra",
    nom: "Accra de haricots",
    description: "Beignets de haricots dorés, sauce piment maison.",
    prix: 1000,
    categorie: "Entrées",
    stock: 40,
    image: "images/BEIGNET HARICOT.jpg",
  },
  {
    id: "puff",
    nom: "Puff-puff",
    description: "Beignets moelleux sucrés, servis tout chauds.",
    prix: 800,
    categorie: "Entrées",
    stock: 50,
    image: "images/Puff-Puffs-Delicious-African-Deep-Fried-Dough-1.jpg",
  },
  {
    id: "salade",
    nom: "Salade de baobab",
    description: "Vermicelles, avocat, tomate et poudre de baobab.",
    prix: 1500,
    categorie: "Entrées",
    stock: 25,
    image: "images/SALADE DE BAOBA.jpg",
  },
  {
    id: "brochettes",
    nom: "Brochettes de bœuf",
    description: "Bœuf grillé en brochettes, frites dorées et salade fraîche.",
    prix: 3000,
    categorie: "Entrées",
    stock: 25,
    image: "images/brochettes.jpg",
  },

  // ---------- Plats ----------
  {
    id: "poulet-dg",
    nom: "Poulet DG",
    description: "Poulet sauté, plantains mûrs, carottes et haricots verts.",
    prix: 4000,
    categorie: "Plats",
    stock: 20,
    image: "images/poulet-dg.jpg",
  },
  {
    id: "spaghetti",
    nom: "Spaghetti sauté",
    description: "Pâtes sautées, saucisse, bœuf, carottes et poivrons.",
    prix: 2500,
    categorie: "Plats",
    stock: 30,
    image: "images/spaghetti.jpg", // photo ajoutée depuis le lien Drive
  },

  // ---------- Desserts et Boissons ----------
  {
    id: "bissap",
    nom: "Jus de bissap",
    description: "Hibiscus infusé, menthe fraîche, bien glacé.",
    prix: 1000,
    categorie: "Desserts et Boissons",
    stock: 45,
    image: "images/bissap.jpg",
  },
  {
    id: "gingembre",
    nom: "Jus de gingembre",
    description: "Gingembre frais pressé, légèrement relevé.",
    prix: 1000,
    categorie: "Desserts et Boissons",
    stock: 40,
    image: "images/Jus-de-gingembre-un-allie-sante-au-quotidien.png",
  },
  {
    id: "gateau-baobab",
    nom: "Gâteau au baobab",
    description: "Génoise moelleuse à la pulpe de baobab.",
    prix: 1500,
    categorie: "Desserts et Boissons",
    stock: 20,
    image: "images/GATEAU DE BAOBA.jpg",
  },
  {
    id: "smoothie",
    nom: "Smoothie mangue",
    description: "Mangue mûre, banane et fleur d'hibiscus.",
    prix: 1500,
    categorie: "Desserts et Boissons",
    stock: 30,
    image: "images/JUS DE MANGUE.jpg",
  },
  // ---------- Nouveaux plats ajoutés depuis vos images ----------
  {
    id: "couscous",
    nom: "Couscous camerounais",
    description: "Couscous de maïs, sauce gombo et viande.",
    prix: 3500,
    categorie: "Plats",
    stock: 20,
    image: "images/couscous.jpg",
  },
  {
    id: "eru",
    nom: "Eru",
    description: "Eru aux feuilles et au poisson fumé, servi avec water-fufu.",
    prix: 3500,
    categorie: "Plats",
    stock: 20,
    image: "images/eru.jpg",
  },
];

/**
 * Les comptes du personnel.
 * Le gérant voit tout. L'employé voit les commandes et les réservations, pas le stock.
 * IMPORTANT : pour un vrai site public, ces codes doivent être vérifiés par un
 * serveur, et non écrits dans le fichier JavaScript.
 */
const PERSONNEL = [
  { nom: "MBOM ALPHONSE", code: "GERANT2026", role: "Gérant" },
  { nom: "NGONO SYLVIE", code: "EMPLOYE2026", role: "Employé" },
];

/** Les quatre étapes d'une commande, dans l'ordre. */
const ETAPES = ["Confirmée", "En préparation", "En livraison", "Livrée"];

/** La clé utilisée pour ranger les données dans le navigateur. */
const CLE = "baobab.simple.v1";

/* ============================================================
   2. LA MÉMOIRE (les données qui changent)
   ============================================================ */

/** L'état de départ : le stock plein, un panier vide, rien d'autre. */
function etatDeDepart() {
  const stock = {};
  // On copie le stock de départ de chaque plat.
  PLATS.forEach(function (plat) {
    stock[plat.id] = plat.stock;
  });
  return {
    stock: stock, // combien il reste de chaque plat
    panier: {}, // ce que le client a choisi : { "accra": 2, "bissap": 1 }
    commandes: [], // toutes les commandes reçues
    reservations: [], // toutes les réservations reçues
    nomClient: "", // le nom tapé la dernière fois
    session: null, // la personne du personnel connectée (ou null)
  };
}

/** Lit les données enregistrées dans le navigateur. */
function charger() {
  try {
    const texte = localStorage.getItem(CLE);
    if (!texte) {
      return etatDeDepart();
    }
    const sauve = JSON.parse(texte);
    const depart = etatDeDepart();
    // On complète les champs manquants : utile si une ancienne version est enregistrée.
    return Object.assign(depart, sauve);
  } catch (erreur) {
    // Si les données sont abîmées, on repart à zéro plutôt que de bloquer le site.
    return etatDeDepart();
  }
}

/** Enregistre les données dans le navigateur. */
function sauver() {
  localStorage.setItem(CLE, JSON.stringify(etat));
}

/** `etat` : la mémoire du site. Il est rempli juste après la fonction charger(). */
let etat = charger();

/** La catégorie choisie dans le filtre de la carte. */
let filtreActif = "Tout";

/* ============================================================
   3. DES PETITES FONCTIONS UTILES
   ============================================================ */

/** Transforme 4000 en « 4 000 FCFA ». */
function prix(montant) {
  return montant.toLocaleString("fr-FR") + " FCFA";
}

/** Donne un numéro court et lisible à une commande, ex. « B-4821 ». */
function nouveauNumero() {
  return "B-" + String(Date.now()).slice(-4);
}

/** Donne une date lisible, ex. « 10/12/2026 à 14:35 ». */
function dateLisible(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("fr-FR") + " à " + d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
}

/** Met à jour le petit rond du panier dans l'en-tête. */
function afficherPastille() {
  let nombre = 0;
  Object.keys(etat.panier).forEach(function (id) {
    nombre = nombre + etat.panier[id];
  });
  document.getElementById("pastille-panier").textContent = nombre;
}

/** Le nombre d'articles déjà présents dans le panier pour un plat. */
function quantiteDansPanier(id) {
  return etat.panier[id] || 0;
}

/* ============================================================
   4. LA CARTE : AFFICHER LES PLATS
   ============================================================ */

/** Dessine les fiches des plats, selon le filtre choisi. */
function afficherPlats() {
  const boite = document.getElementById("liste-plats");

  // Les catégories à afficher : toutes si filtre « Tout », sinon une seule.
  const categoriesAffichees =
    filtreActif === "Tout"
      ? ["Entrées", "Plats", "Desserts et Boissons"]
      : [filtreActif];

  // Les bannières utilisées comme en-tête de chaque catégorie.
  const imagesCategories = {
    "Entrées": "images/entrees.jpg",
    "Plats": "images/plats.jpg",
    "Desserts et Boissons": "images/desserts.jpg",
  };

  /** Fabrique le HTML d'une fiche de plat (photo, nom, prix, description, bouton). */
  function htmlPlat(plat) {
    const reste = etat.stock[plat.id] || 0;
    const epuise = reste <= 0;
    const dansPanier = quantiteDansPanier(plat.id);
    // Le bouton se bloque si le stock est épuisé ou déjà entièrement pris dans le panier.
    const desactive = epuise || dansPanier >= reste;

    // La photo est ajoutée seulement si le plat en a une.
    // On encode chaque partie du chemin (espaces, accents) pour que
    // l'image s'affiche même si le nom du fichier contient des espaces.
    const srcImage = plat.image
      ? plat.image.split("/").map(encodeURIComponent).join("/")
      : "";
    const photo = srcImage
      ? '<img class="photo-plat" src="' + srcImage + '" alt="' + plat.nom + '">'
      : "";

    return (
      '<article class="plat">' +
      photo +
      '<div class="plat-titre"><h3>' + plat.nom + "</h3>" +
      '<span class="prix">' + prix(plat.prix) + "</span></div>" +
      '<p class="description">' + plat.description + "</p>" +
      '<div class="plat-bas">' +
      '<span class="etiquette' + (epuise ? " rupture" : "") + '">' +
      (epuise ? "Épuisé" : reste + " disponibles") +
      "</span>" +
      '<button class="bouton bouton-principal" data-ajouter="' + plat.id + '"' +
      (desactive ? " disabled" : "") + ">Ajouter</button>" +
      "</div>" +
      "</article>"
    );
  }

  let html = "";
  let nombreTotal = 0;

  categoriesAffichees.forEach(function (cat) {
    const platsCat = PLATS.filter(function (plat) {
      return plat.categorie === cat;
    });
    if (platsCat.length === 0) {
      return;
    }
    nombreTotal = nombreTotal + platsCat.length;

    // En-tête de catégorie avec sa bannière (comme dans la version React).
    const srcCat = imagesCategories[cat]
      ? imagesCategories[cat].split("/").map(encodeURIComponent).join("/")
      : "";
    html += '<div class="entete-categorie">';
    if (srcCat) {
      html += '<img src="' + srcCat + '" alt="">';
    }
    html += "<h3>" + cat + "</h3></div>";

    html += platsCat.map(htmlPlat).join("");
  });

  if (nombreTotal === 0) {
    boite.innerHTML = '<p class="vide">Aucun plat dans cette catégorie.</p>';
    return;
  }

  boite.innerHTML = html;
}

/* ============================================================
   5. LE PANIER
   ============================================================ */

/** Dessine le panier et son total. */
function afficherPanier() {
  const boite = document.getElementById("contenu-panier");
  const ids = Object.keys(etat.panier); // ex. ["accra", "bissap"]

  if (ids.length === 0) {
    boite.innerHTML = '<p class="vide">Votre panier est vide.</p>';
    afficherPastille();
    return;
  }

  let total = 0;
  // On fabrique une ligne par plat du panier.
  let html = ids
    .map(function (id) {
      const plat = PLATS.find(function (p) {
        return p.id === id;
      });
      const quantite = etat.panier[id];
      const sousTotal = plat.prix * quantite;
      total = total + sousTotal;
      const pasPlus = quantite >= (etat.stock[id] || 0);

      return (
        '<div class="ligne-panier">' +
        "<div><strong>" + plat.nom + "</strong><br><small>" + prix(sousTotal) + "</small></div>" +
        '<div class="quantite">' +
        '<button class="bouton-rond" data-moins="' + id + '" aria-label="Enlever un">–</button>' +
        "<span>" + quantite + "</span>" +
        '<button class="bouton-rond" data-plus="' + id + '" aria-label="Ajouter un"' +
        (pasPlus ? " disabled" : "") + ">+</button>" +
        "</div></div>"
      );
    })
    .join("");

  html += '<div class="total"><span>Total</span><span>' + prix(total) + "</span></div>";

  // Le nom du client : il sert à retrouver sa commande dans le tableau de bord.
  html +=
    '<label style="display:block;margin-bottom:10px;font-size:14px;font-weight:600">' +
    "Votre nom" +
    '<input id="nom-client" type="text" placeholder="Ex. Christine Bwalle" value="' + etat.nomClient + '"' +
    ' style="margin-top:6px;width:100%">' +
    "</label>" +
    '<button class="bouton bouton-principal" data-commander style="width:100%">Commander</button>';

  boite.innerHTML = html;
  afficherPastille();
}

/** Ajoute un plat au panier, si le stock le permet. */
function ajouterAuPanier(id) {
  const reste = etat.stock[id] || 0;
  const deja = quantiteDansPanier(id);
  if (deja >= reste) {
    return; // plus de stock : on ne fait rien
  }
  etat.panier[id] = deja + 1;
  sauver();
  afficherPlats(); // met à jour le bouton « Ajouter » de la fiche
  afficherPanier();
}

/** Enlève un exemplaire d'un plat du panier. */
function enleverDuPanier(id) {
  const quantite = quantiteDansPanier(id);
  if (quantite <= 1) {
    delete etat.panier[id]; // dernier exemplaire : on supprime la ligne
  } else {
    etat.panier[id] = quantite - 1;
  }
  sauver();
  afficherPlats();
  afficherPanier();
}

/** Transforme le panier en commande : le stock baisse, le panier se vide. */
function commander() {
  const ids = Object.keys(etat.panier);
  if (ids.length === 0) {
    return;
  }

  const champNom = document.getElementById("nom-client");
  const nom = champNom ? champNom.value.trim() : "";
  if (nom.length < 2) {
    alert("Entrez votre nom pour commander.");
    return;
  }

  // On construit la liste des articles et le total.
  const articles = ids.map(function (id) {
    const plat = PLATS.find(function (p) {
      return p.id === id;
    });
    return {
      id: id,
      nom: plat.nom,
      prix: plat.prix,
      quantite: etat.panier[id],
    };
  });

  let total = 0;
  articles.forEach(function (article) {
    total = total + article.prix * article.quantite;
  });

  const commande = {
    numero: nouveauNumero(),
    nom: nom,
    date: new Date().toISOString(),
    articles: articles,
    total: total,
    etape: 0, // 0 = Confirmée, 1 = En préparation, 2 = En livraison, 3 = Livrée
  };

  // Le stock diminue.
  ids.forEach(function (id) {
    etat.stock[id] = (etat.stock[id] || 0) - etat.panier[id];
  });

  // On garde la commande en tête de liste, on vide le panier.
  etat.commandes.unshift(commande);
  etat.panier = {};
  etat.nomClient = nom;
  sauver();

  afficherPlats();
  afficherPanier();
  afficherCommandes();
  afficherStock();

  alert(
    "Commande " + commande.numero + " enregistrée !\n" +
    "Total : " + prix(total) + "\n\n" +
    "Le restaurant change l'étape de la commande depuis le tableau de bord."
  );
}

/* ============================================================
   6. LA RÉSERVATION
   ============================================================ */

/** Valide et enregistre une réservation. */
function reserver(evenement) {
  evenement.preventDefault(); // empêche le navigateur de recharger la page

  const nom = document.getElementById("resa-nom").value.trim();
  const telephone = document.getElementById("resa-telephone").value.trim();
  const personnes = Number(document.getElementById("resa-personnes").value);
  const date = document.getElementById("resa-date").value;
  const heure = document.getElementById("resa-heure").value;
  const erreur = document.getElementById("erreur-reservation");

  erreur.textContent = "";
  if (nom.length < 2) {
    erreur.textContent = "Entrez votre nom.";
    return;
  }
  if (telephone.length < 6) {
    erreur.textContent = "Entrez un numéro de téléphone valide.";
    return;
  }
  if (!date) {
    erreur.textContent = "Choisissez un jour.";
    return;
  }

  const reservation = {
    reference: "R-" + String(Date.now()).slice(-4),
    nom: nom,
    telephone: telephone,
    personnes: personnes,
    date: date,
    heure: heure,
  };

  etat.reservations.unshift(reservation);
  sauver();

  // On affiche le ticket de confirmation.
  document.getElementById("ticket-reservation").innerHTML =
    '<div class="succes">Table réservée ! Référence ' + reservation.reference + "</div>" +
    "<p><strong>" + reservation.nom + "</strong></p>" +
    "<p>" + reservation.personnes + " personne(s) · " + dateLisible(date + "T" + heure) + "</p>" +
    "<p>Téléphone : " + reservation.telephone + "</p>" +
    '<p class="note">Le restaurant vous rappelle en cas de souci.</p>';

  evenement.target.reset(); // vide le formulaire
  afficherReservations();
}

/* ============================================================
   7. LE TABLEAU DE BORD DU PERSONNEL
   ============================================================ */

/** Essaie de connecter une personne du personnel. */
function connecter() {
  const nom = document.getElementById("connexion-nom").value.trim().toUpperCase();
  const code = document.getElementById("connexion-code").value.trim();
  const erreur = document.getElementById("erreur-connexion");
  erreur.textContent = "";

  // On cherche un compte qui correspond exactement au nom et au code.
  const personne = PERSONNEL.find(function (p) {
    return p.nom === nom && p.code === code;
  });

  // Message neutre : il ne dit jamais si le nom existe ou si le code est faux.
  if (!personne) {
    erreur.textContent = "Identifiants incorrects.";
    return;
  }

  // On garde en mémoire qui est connecté (sans le code secret).
  etat.session = { nom: personne.nom, role: personne.role };
  sauver();
  afficherZonePersonnel();
}

/** Déconnecte le personnel. */
function deconnecter() {
  etat.session = null;
  sauver();
  afficherZonePersonnel();
}

/** Montre soit le formulaire de connexion, soit le tableau de bord. */
function afficherZonePersonnel() {
  const connexion = document.getElementById("zone-connexion");
  const tableau = document.getElementById("zone-tableau-bord");

  if (!etat.session) {
    connexion.classList.remove("cache");
    tableau.classList.add("cache");
    return;
  }

  // Connecté : on cache le formulaire et on montre le tableau de bord.
  connexion.classList.add("cache");
  tableau.classList.remove("cache");
  document.getElementById("role-affiche").textContent =
    "Connecté : " + etat.session.nom + " (" + etat.session.role + ")";

  // Le stock est réservé au gérant.
  const zoneStock = document.getElementById("zone-stock");
  if (etat.session.role === "Gérant") {
    zoneStock.classList.remove("cache");
  } else {
    zoneStock.classList.add("cache");
  }

  afficherCommandes();
  afficherReservations();
  afficherStock();
}

/** Dessine la liste des commandes. */
function afficherCommandes() {
  const boite = document.getElementById("liste-commandes");
  if (etat.commandes.length === 0) {
    boite.innerHTML = '<p class="vide">Aucune commande pour le moment.</p>';
    return;
  }

  boite.innerHTML = etat.commandes
    .map(function (c) {
      // On liste les articles : « 2 × Accra, 1 × Bissap ».
      const articles = c.articles
        .map(function (a) {
          return a.quantite + " × " + a.nom;
        })
        .join(", ");

      const terminee = c.etape >= ETAPES.length - 1;
      // Un employé ou un gérant peut faire avancer une commande.
      const boutonEtape = etat.session && !terminee
        ? '<button class="bouton bouton-clair" data-avancer="' + c.numero + '">Étape suivante</button>'
        : "";

      return (
        '<div class="commande">' +
        '<div class="commande-entete">' +
        "<div><strong>" + c.numero + " · " + c.nom + "</strong><br>" +
        '<small class="commande-articles">' + dateLisible(c.date) + " · " + articles + "</small></div>" +
        "<div><strong>" + prix(c.total) + "</strong><br>" +
        '<span class="etiquette">' + ETAPES[c.etape] + "</span></div>" +
        "</div>" +
        boutonEtape +
        "</div>"
      );
    })
    .join("");
}

/** Dessine la liste des réservations. */
function afficherReservations() {
  const boite = document.getElementById("liste-reservations");
  if (etat.reservations.length === 0) {
    boite.innerHTML = '<p class="vide">Aucune réservation pour le moment.</p>';
    return;
  }

  boite.innerHTML = etat.reservations
    .map(function (r) {
      return (
        '<div class="commande">' +
        "<strong>" + r.reference + " · " + r.nom + "</strong>" +
        '<p class="commande-articles">' + r.personnes + " personne(s) · " +
        dateLisible(r.date + "T" + r.heure) + " · " + r.telephone + "</p>" +
        "</div>"
      );
    })
    .join("");
}

/** Dessine le tableau du stock, avec un champ pour changer chaque quantité. */
function afficherStock() {
  const boite = document.getElementById("liste-stock");
  if (!boite) {
    return;
  }

  let html =
    "<table><thead><tr><th>Plat</th><th>Restant</th><th>Nouvelle valeur</th></tr></thead><tbody>";

  PLATS.forEach(function (plat) {
    html +=
      "<tr><td>" + plat.nom + "</td>" +
      "<td>" + (etat.stock[plat.id] || 0) + "</td>" +
      "<td>" +
      '<input type="number" min="0" id="stock-' + plat.id + '" value="' + (etat.stock[plat.id] || 0) + '" style="width:90px"> ' +
      '<button class="bouton bouton-clair" data-enregistrer-stock="' + plat.id + '">OK</button>' +
      "</td></tr>";
  });

  html += "</tbody></table>";
  boite.innerHTML = html;
}

/** Enregistre une nouvelle quantité de stock pour un plat. */
function changerStock(id) {
  const champ = document.getElementById("stock-" + id);
  const valeur = Number(champ.value);
  if (isNaN(valeur) || valeur < 0) {
    alert("Entrez un nombre positif.");
    return;
  }
  etat.stock[id] = valeur;
  sauver();
  afficherStock();
  afficherPlats();
  afficherPanier();
}

/** Fait avancer une commande d'une étape. */
function avancerCommande(numero) {
  const commande = etat.commandes.find(function (c) {
    return c.numero === numero;
  });
  if (!commande) {
    return;
  }
  if (commande.etape < ETAPES.length - 1) {
    commande.etape = commande.etape + 1;
  }
  sauver();
  afficherCommandes();
}

/* ============================================================
   8. LA NAVIGATION (changer de section)
   ============================================================ */

/** Cache toutes les sections, puis montre celle demandée. */
function montrerSection(nom) {
  // On parcourt toutes les sections de la page.
  document.querySelectorAll(".section").forEach(function (section) {
    section.classList.remove("visible");
  });

  const cible = document.getElementById(nom);
  if (cible) {
    cible.classList.add("visible");
  }

  // On remonte en haut de la page : plus agréable après un clic dans le menu.
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ============================================================
   9. LES CLICS ET LES FORMULAIRES
   ============================================================ */

/*
  Astuce : au lieu d'attacher un clic à chaque bouton, on écoute le clic
  sur un grand bloc et on regarde quel bouton a été touché.
  Ça marche même pour les boutons créés après le chargement de la page.
*/

// Clic dans l'en-tête ou sur les boutons qui portent data-section.
document.addEventListener("click", function (evenement) {
  const boutonSection = evenement.target.closest("[data-section]");
  if (boutonSection) {
    evenement.preventDefault();
    montrerSection(boutonSection.getAttribute("data-section"));
  }
});

// Clic sur « Ajouter », « – », « + », « Commander », stock, étape suivante.
document.addEventListener("click", function (evenement) {
  const cible = evenement.target;

  if (cible.hasAttribute("data-ajouter")) {
    ajouterAuPanier(cible.getAttribute("data-ajouter"));
  }
  if (cible.hasAttribute("data-moins")) {
    enleverDuPanier(cible.getAttribute("data-moins"));
  }
  if (cible.hasAttribute("data-plus")) {
    ajouterAuPanier(cible.getAttribute("data-plus"));
  }
  if (cible.hasAttribute("data-commander")) {
    commander();
  }
  if (cible.hasAttribute("data-enregistrer-stock")) {
    changerStock(cible.getAttribute("data-enregistrer-stock"));
  }
  if (cible.hasAttribute("data-avancer")) {
    avancerCommande(cible.getAttribute("data-avancer"));
  }
});

// Clic sur un filtre de catégorie.
document.getElementById("filtres").addEventListener("click", function (evenement) {
  const bouton = evenement.target.closest(".filtre");
  if (!bouton) {
    return;
  }
  filtreActif = bouton.getAttribute("data-categorie");

  // On marque le filtre choisi, et on enlève la marque des autres.
  document.querySelectorAll(".filtre").forEach(function (f) {
    f.classList.remove("actif");
  });
  bouton.classList.add("actif");

  afficherPlats();
});

// Envoi du formulaire de réservation.
document.getElementById("form-reservation").addEventListener("submit", reserver);

// Connexion du personnel (bouton et touche Entrée).
document.getElementById("bouton-connexion").addEventListener("click", connecter);
document.getElementById("connexion-code").addEventListener("keydown", function (evenement) {
  if (evenement.key === "Enter") {
    connecter();
  }
});

// Déconnexion.
document.getElementById("bouton-deconnexion").addEventListener("click", deconnecter);

/* ============================================================
   10. LE DÉMARRAGE
   Ces lignes s'exécutent une fois, au chargement de la page.
   ============================================================ */

// La date du jour par défaut dans le formulaire de réservation.
document.getElementById("resa-date").value = new Date().toISOString().slice(0, 10);

// On dessine la page avec les données enregistrées.
afficherPlats();
afficherPanier();
afficherZonePersonnel();
afficherPastille();
