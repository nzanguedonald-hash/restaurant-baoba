/**
 * App.tsx — L’ossature de l’application.
 *
 * Ce fichier contient trois choses :
 * 1. l’en-tête (logo, menu de navigation, panier) ;
 * 2. les routes : quel fichier s’affiche pour chaque adresse ;
 * 3. le pied de page.
 *
 * Vocabulaire débutant :
 * - Une « route » associe une adresse à une page. Exemple : /carte → Carte.tsx.
 * - `HashRouter` met le chemin après un # (ex. /#/carte). Ainsi les liens
 *   fonctionnent même sans serveur web qui redirige les adresses.
 * - `<Link>` et `<NavLink>` sont des liens internes : la page ne se recharge pas.
 */
import { useEffect } from "react";
import { HashRouter, Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import Accueil from "./pages/Accueil";
import Carte from "./pages/Carte";
import Reservation from "./pages/Reservation";
import Confirmation from "./pages/Confirmation";
import Suivi from "./pages/Suivi";
import Admin from "./pages/Admin";
import { useStore } from "./store";

/**
 * Remet la page en haut à chaque changement de route.
 * `useEffect` exécute le code quand `pathname` (l’adresse) change.
 * Le composant ne dessine rien : il renvoie `null`.
 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/**
 * En-tête commun : logo, navigation et panier.
 * L’affichage change selon la session :
 * - personnel connecté (gérant ou employé) : lien vers le tableau de bord ;
 * - client connecté : « Bonjour » + bouton de déconnexion ;
 * - visiteur : bouton « Se connecter ».
 */
function Header() {
  const { session, cart, logout } = useStore();
  // Nombre total d’articles dans le panier (affiché dans la pastille).
  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  // `session?.type` évite une erreur si personne n’est connecté.
  const isAdmin = session?.type === "admin";

  return (
    <header className="header">
      <div className="container header-inner">
        {/* Logo : le lien ramène toujours à l’accueil. */}
        <Link to="/" className="brand">
          <span className="brand-mark">B</span>
          <span>
            <strong>LE BAOBAB</strong>
            <small>Réserver · Commander · Savourer</small>
          </span>
        </Link>

        {isAdmin ? (
          // Menu du personnel.
          <nav className="nav">
            <span className="chip chip-role">Espace {session.role}</span>
            <NavLink to="/admin" className="nav-link">
              Tableau de bord
            </NavLink>
            <button className="btn btn-ghost" onClick={() => logout()}>
              Déconnexion
            </button>
          </nav>
        ) : (
          // Menu du public.
          <nav className="nav">
            {/* `end` : le lien n’est actif que sur « / » exactement. */}
            <NavLink to="/" end className="nav-link">
              Accueil
            </NavLink>
            <NavLink to="/carte" className="nav-link">
              La carte
            </NavLink>
            <NavLink to="/reservation" className="nav-link">
              Réservation
            </NavLink>
            {session?.type === "client" ? (
              <>
                <span className="chip">Bonjour {session.pseudo}</span>
                <button className="btn btn-ghost" onClick={() => logout()}>
                  Déconnexion
                </button>
              </>
            ) : (
              <Link to="/" className="btn btn-ghost">
                Se connecter
              </Link>
            )}
            <Link to="/carte" className="cart-badge" aria-label="Voir mon panier">
              Panier <span>{cartCount}</span>
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}

/** Pied de page commun : adresse, téléphone et horaires. */
function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong className="footer-brand">LE BAOBAB</strong>
          <p>Restaurant camerounais · Douala</p>
        </div>
        <div>
          <p>Rue du Marché, Akwa — Douala</p>
          <p>+237 6 99 00 12 34</p>
        </div>
        <div>
          <p>Tous les jours : 10h — 23h</p>
          <p className="muted">INFO 273 · Interfaces graphiques</p>
        </div>
      </div>
    </footer>
  );
}

/**
 * Point d’entrée de l’application.
 * L’état global (StoreProvider) est fourni par main.tsx, plus haut.
 * Ici on affiche : en-tête, page demandée par l’adresse, puis pied de page.
 */
export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Header />
      <main>
        {/* Une route par page. `*` attrape toutes les adresses inconnues. */}
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/carte" element={<Carte />} />
          <Route path="/reservation" element={<Reservation />} />
          <Route path="/confirmation" element={<Confirmation />} />
          {/* Le « :id » est un paramètre : /suivi/CMD-1042 par exemple. */}
          <Route path="/suivi/:id" element={<Suivi />} />
          <Route path="/suivi" element={<Suivi />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<Accueil />} />
        </Routes>
      </main>
      <Footer />
    </HashRouter>
  );
}
