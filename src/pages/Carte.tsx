/**
 * Carte.tsx — La carte du restaurant et le panier.
 *
 * Ce fichier affiche :
 * - un filtre (Tout, Entrées, Plats, Desserts et Boissons) ;
 * - les plats, groupés par catégorie, avec photo, prix et stock ;
 * - le panier à droite (en bas sur téléphone).
 *
 * Vocabulaire utile pour une personne débutante :
 * - Un « composant » est une fonction qui renvoie du HTML (ici du JSX).
 * - `useState` est une mémoire locale : quand la valeur change, l’écran se redessine.
 * - `useMemo` garde un calcul en mémoire pour ne pas le refaire à chaque dessin.
 * - `className` est l’équivalent de l’attribut HTML `class` (styles de styles.css).
 * - Les { } dans le JSX servent à écrire du JavaScript au milieu du HTML.
 */
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { categories, menu, type Category } from "../data/menu";
import { money, useStore } from "../store";

/**
 * Encode chaque partie d’un chemin d’image (espaces, accents…)
 * pour que le navigateur trouve le fichier même si son nom contient des espaces.
 */
function encoderChemin(chemin: string): string {
  return chemin.split("/").map(encodeURIComponent).join("/");
}

/** Le composant de la page « La carte ». */
export default function Carte() {
  // On récupère la mémoire partagée de l’application (voir src/store.tsx).
  const { cart, session, addToCart, setQty, remainingStock } = useStore();
  // `navigate("/confirmation")` change de page depuis le code.
  const navigate = useNavigate();

  // Filtre choisi par le client : « Tout » au départ.
  // Le type `Category | "Tout"` signifie : une catégorie, ou le mot "Tout".
  const [filter, setFilter] = useState<Category | "Tout">("Tout");

  // Total du panier : prix × quantité, additionné pour chaque ligne.
  // `reduce` parcourt le tableau et garde une valeur cumulée (`sum`).
  const total = useMemo(
    () =>
      cart.reduce((sum, line) => {
        // On retrouve le plat grâce à son identifiant, pour connaître son prix.
        const item = menu.find((m) => m.id === line.id);
        return sum + (item ? item.prix * line.qty : 0);
      }, 0),
    [cart], // Le calcul est refait seulement quand le panier change.
  );

  // Nombre total d’articles (toutes lignes confondues).
  const count = cart.reduce((s, l) => s + l.qty, 0);

  // Sans filtre on affiche les trois catégories ; sinon une seule.
  const visibleCategories = filter === "Tout" ? categories : categories.filter((c) => c.nom === filter);

  /**
   * Bouton « Commander ».
   * Il faut un compte client pour commander. Sinon, la page défile
   * jusqu’au message d’inscription (id="auth-needed").
   */
  const handleCommander = () => {
    if (!(session?.type === "client")) {
      document.getElementById("auth-needed")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    navigate("/confirmation");
  };

  return (
    <>
      {/* Bandeau de titre en haut de page. */}
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Notre carte</p>
          <h1>Menus et tarifs</h1>
          <p className="page-head-text">
            Des recettes du terroir, préparées à la commande. Prix en francs CFA, service compris.
          </p>
        </div>
      </section>

      {/* Deux colonnes : la carte à gauche, le panier à droite. */}
      <div className="container menu-layout">
        <div>
          {/* Barre de filtres : un bouton par catégorie, plus « Tout ». */}
          <div className="filter-bar">
            <button className={"pill" + (filter === "Tout" ? " active" : "")} onClick={() => setFilter("Tout")}>
              Tout
            </button>
            {categories.map((c) => (
              <button
                key={c.nom}
                className={"pill" + (filter === c.nom ? " active" : "")}
                onClick={() => setFilter(c.nom)}
              >
                {c.nom}
              </button>
            ))}
          </div>

          {/* Une section par catégorie visible. */}
          {visibleCategories.map((c) => (
              <section key={c.nom} className="menu-section">
                {/* En-tête de catégorie : petite image + titre + sous-titre. */}
                <div className="menu-section-head">
                  <img src={encoderChemin(c.image)} alt="" />
                  <div>
                    <h2>{c.nom}</h2>
                    <p>{c.sousTitre}</p>
                  </div>
                </div>

                {/* Grille des plats de cette catégorie. */}
                <div className="dish-grid">
                  {menu
                    .filter((m) => m.categorie === c.nom)
                    .map((item) => {
                      // Ligne du panier pour ce plat (absente si le plat n’est pas choisi).
                      const line = cart.find((l) => l.id === item.id);
                      // Stock réel : la valeur saisie par le gérant, sinon le stock du menu.
                      const stock = remainingStock(item);
                      return (
                        <article className="dish" key={item.id}>
                          {/*
                            Photo du plat, affichée seulement si le plat a une `image`.
                            Le cadre suit la forme réelle de la photo (voir .dish-img
                            dans styles.css) : rien n’est rogné.
                            `alt` décrit la photo pour les lecteurs d’écran.
                            `loading="lazy"` charge la photo au moment où on la voit.
                          */}
                          {item.image && (
                            <img className="dish-img" src={encoderChemin(item.image)} alt={item.nom} loading="lazy" />
                          )}

                          {/* Texte de la fiche : nom, prix, description, stock, bouton. */}
                          <div className="dish-body">
                            <div className="dish-top">
                              <h3>{item.nom}</h3>
                              <span className="price">{money(item.prix)}</span>
                            </div>
                            <p className="dish-desc">{item.description}</p>
                            <div className="dish-bottom">
                              {/* Le stock devient rouge quand il tombe à zéro. */}
                              <span className={"stock" + (stock === 0 ? " out" : "")}>
                                {stock === 0 ? "Épuisé" : `${stock} disponibles`}
                              </span>

                              {line ? (
                                // Plat déjà au panier : boutons « − » et « + ».
                                <div className="stepper">
                                  <button onClick={() => setQty(item.id, line.qty - 1)} aria-label="Retirer un">
                                    −
                                  </button>
                                  <span>{line.qty}</span>
                                  <button
                                    onClick={() => setQty(item.id, line.qty + 1)}
                                    // On ne peut pas commander plus que le stock.
                                    disabled={line.qty >= stock}
                                    aria-label="Ajouter un"
                                  >
                                    +
                                  </button>
                                </div>
                              ) : (
                                // Plat pas encore au panier : un seul bouton.
                                <button
                                  className="btn btn-small btn-outline"
                                  disabled={stock === 0}
                                  onClick={() => addToCart(item.id)}
                                >
                                  Ajouter
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                </div>
              </section>
            ))}
        </div>

        {/* Le panier. `aside` = bloc à côté du contenu principal. */}
        <aside className="cart" id="panier">
          <div className="cart-head">
            <h2>Ma commande</h2>
            <span className="cart-count">
              {count} article{count > 1 ? "s" : ""}
            </span>
          </div>

          {cart.length === 0 ? (
            // Panier vide : message d’aide.
            <p className="cart-empty">Votre panier est vide. Ajoutez un plat pour commencer.</p>
          ) : (
            // Panier rempli : une ligne par plat.
            <ul className="cart-lines">
              {cart.map((line) => {
                const item = menu.find((m) => m.id === line.id)!;
                return (
                  <li key={line.id}>
                    <div>
                      <strong>{item.nom}</strong>
                      <span className="cart-unit">
                        {line.qty} × {money(item.prix)}
                      </span>
                    </div>
                    <div className="cart-line-right">
                      <span>{money(item.prix * line.qty)}</span>
                      {/* Quantité 0 = la ligne est retirée du panier. */}
                      <button className="link-btn" onClick={() => setQty(line.id, 0)}>
                        Retirer
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="cart-total">
            <span>Total</span>
            <strong>{money(total)}</strong>
          </div>

          {/* Message d’inscription, seulement pour un visiteur non connecté. */}
          {!(session?.type === "client") && (
            <div className="alert alert-warn" id="auth-needed">
              Créez un compte client pour commander.{" "}
              <Link to="/" className="inline-link">
                Créer un compte
              </Link>
            </div>
          )}

          <button className="btn btn-primary btn-block" disabled={cart.length === 0} onClick={handleCommander}>
            Commander
          </button>
          <Link to="/reservation" className="btn btn-outline btn-block">
            Réserver une table
          </Link>
          <p className="cart-note">Commande en 2 clics · Paiement à la livraison.</p>
        </aside>
      </div>

      {count > 0 && (
        // Sur téléphone : barre fixe en bas, qui mène au panier.
        <button
          className="mobile-cart-bar"
          onClick={() => document.getElementById("panier")?.scrollIntoView({ behavior: "smooth" })}
        >
          <span>Voir ma commande ({count})</span>
          <strong>{money(total)}</strong>
        </button>
      )}
    </>
  );
}
