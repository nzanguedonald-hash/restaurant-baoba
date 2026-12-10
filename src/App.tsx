/**
 * App.tsx — Ossature de l’application.
 *
 * Contient l’en-tête, le pied de page et les routes.
 * HashRouter est utilisé pour que les liens fonctionnent sans serveur web
 * (le chemin vient après le #, par exemple /#/carte).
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

/** Remet la page en haut à chaque changement de route. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/**
 * En-tête commun : logo, navigation et panier.
 * L’affichage change selon la session : client, personnel (gérant ou employé)
 * ou visiteur non connecté.
 */
function Header() {
  const { session, cart, logout } = useStore();
  const cartCount = cart.reduce((s, l) => s + l.qty, 0);
  const isAdmin = session?.type === "admin";

  return (
    <header className="header">
      <div className="container header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">B</span>
          <span>
            <strong>LE BAOBAB</strong>
            <small>Réserver · Commander · Savourer</small>
          </span>
        </Link>

        {isAdmin ? (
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
          <nav className="nav">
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

/** Point d’entrée : fournit l’état, puis affiche l’en-tête, la page et le pied de page. */
export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/carte" element={<Carte />} />
          <Route path="/reservation" element={<Reservation />} />
          <Route path="/confirmation" element={<Confirmation />} />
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
