import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { categories, menu, type Category } from "../data/menu";
import { money, useStore } from "../store";

export default function Carte() {
  const { cart, session, addToCart, setQty, remainingStock } = useStore();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Category | "Tout">("Tout");

  const total = useMemo(
    () =>
      cart.reduce((sum, line) => {
        const item = menu.find((m) => m.id === line.id);
        return sum + (item ? item.prix * line.qty : 0);
      }, 0),
    [cart],
  );
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const visibleCategories = filter === "Tout" ? categories : categories.filter((c) => c.nom === filter);

  const handleCommander = () => {
    if (!(session?.type === "client")) {
      document.getElementById("auth-needed")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    navigate("/confirmation");
  };

  return (
    <>
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Notre carte</p>
          <h1>Menus et tarifs</h1>
          <p className="page-head-text">
            Des recettes du terroir, préparées à la commande. Prix en francs CFA, service compris.
          </p>
        </div>
      </section>

      <div className="container menu-layout">
        <div>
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

          {visibleCategories.map((c) => (
              <section key={c.nom} className="menu-section">
                <div className="menu-section-head">
                  <img src={c.image} alt="" />
                  <div>
                    <h2>{c.nom}</h2>
                    <p>{c.sousTitre}</p>
                  </div>
                </div>
                <div className="dish-grid">
                  {menu
                    .filter((m) => m.categorie === c.nom)
                    .map((item) => {
                      const line = cart.find((l) => l.id === item.id);
                      const stock = remainingStock(item);
                      return (
                        <article className="dish" key={item.id}>
                          <div className="dish-body">
                            <div className="dish-top">
                              <h3>{item.nom}</h3>
                              <span className="price">{money(item.prix)}</span>
                            </div>
                            <p className="dish-desc">{item.description}</p>
                            <div className="dish-bottom">
                              <span className={"stock" + (stock === 0 ? " out" : "")}>
                                {stock === 0 ? "Épuisé" : `${stock} disponibles`}
                              </span>
                              {line ? (
                                <div className="stepper">
                                  <button onClick={() => setQty(item.id, line.qty - 1)} aria-label="Retirer un">
                                    −
                                  </button>
                                  <span>{line.qty}</span>
                                  <button
                                    onClick={() => setQty(item.id, line.qty + 1)}
                                    disabled={line.qty >= stock}
                                    aria-label="Ajouter un"
                                  >
                                    +
                                  </button>
                                </div>
                              ) : (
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

        <aside className="cart" id="panier">
          <div className="cart-head">
            <h2>Ma commande</h2>
            <span className="cart-count">{count} article{count > 1 ? "s" : ""}</span>
          </div>

          {cart.length === 0 ? (
            <p className="cart-empty">Votre panier est vide. Ajoutez un plat pour commencer.</p>
          ) : (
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

          {!(session?.type === "client") && (
            <div className="alert alert-warn" id="auth-needed">
              Créez un compte client pour commander. <Link to="/" className="inline-link">Créer un compte</Link>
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
        <button className="mobile-cart-bar" onClick={() => document.getElementById("panier")?.scrollIntoView({ behavior: "smooth" })}>
          <span>
            Voir ma commande ({count})
          </span>
          <strong>{money(total)}</strong>
        </button>
      )}
    </>
  );
}
