/**
 * Accueil.tsx — Page d’entrée.
 *
 * Présente le restaurant, puis donne trois accès : commander, réserver,
 * créer un compte. Plus bas : le formulaire d’inscription, la connexion
 * client et la connexion du personnel.
 */
import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../store";

export default function Accueil() {
  const { session, registerClient, loginClient, loginAdmin } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  // Le tableau de bord renvoie ici avec state.scroll = "admin"
  // quand un visiteur veut se connecter : on fait défiler jusqu’au formulaire.
  useEffect(() => {
    if ((location.state as { scroll?: string } | null)?.scroll === "admin") {
      document.getElementById("admin")?.scrollIntoView({ behavior: "smooth" });
    }
  }, [location.state]);

  // mode : formulaire affiché dans la carte de gauche (inscription ou connexion).
  const [mode, setMode] = useState<"inscription" | "connexion">("inscription");
  // form : les champs du formulaire d’inscription.
  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    dateNaissance: "",
    residence: "",
    telephone: "",
    email: "",
    pseudo: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [connexion, setConnexion] = useState({ email: "", pseudo: "" });
  const [connexionError, setConnexionError] = useState<string | null>(null);
  const [admin, setAdmin] = useState({ nom: "", identifiant: "" });
  const [adminError, setAdminError] = useState<string | null>(null);

  // set(key) renvoie une fonction qui met à jour un seul champ du formulaire.
  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  /** Inscription : vérifie le pseudo (3 caractères minimum), puis crée le compte. */
  const handleInscription = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.pseudo.trim().length < 3) {
      setError("Le pseudo doit contenir au moins 3 caractères.");
      return;
    }
    const res = registerClient({ ...form, nom: form.nom.trim(), prenom: form.prenom.trim() });
    if (!res.ok) {
      setError(res.error ?? "Inscription impossible.");
      return;
    }
    navigate("/carte");
  };

  /** Connexion client : e-mail et pseudo. Le couple est vérifié dans le store. */
  const handleConnexion = (e: React.FormEvent) => {
    e.preventDefault();
    setConnexionError(null);
    if (!connexion.email || !connexion.pseudo) {
      setConnexionError("Entrez votre e-mail et votre pseudo.");
      return;
    }
    const res = loginClient(connexion.email, connexion.pseudo);
    if (!res.ok) {
      setConnexionError(res.error ?? "Connexion impossible.");
      return;
    }
    navigate("/carte");
  };

  /** Connexion du personnel : le rôle vient du compte reconnu. */
  const handleAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    const res = loginAdmin(admin.nom, admin.identifiant);
    if (!res.ok) {
      setAdminError(res.error ?? "Connexion refusée.");
      return;
    }
    navigate("/admin");
  };

  return (
    <>
      <section className="hero">
        <div className="hero-media" />
        <div className="container hero-inner">
          <p className="eyebrow">Restaurant camerounais · Douala</p>
          <h1>Le goût du Cameroun, au pied du baobab.</h1>
          <p className="hero-text">
            Réservez, commandez, savourez. Nos plats arrivent chauds, préparés à la commande.
          </p>
          <div className="hero-actions">
            <Link to="/carte" className="btn btn-primary btn-lg">
              Voir la carte et commander
            </Link>
            <button className="btn btn-outline btn-lg" onClick={() => scrollTo("compte")}>
              {session?.type === "client" ? "Mon compte" : "Créer un compte client"}
            </button>
          </div>
          <div className="hero-tags">
            <span>Sur place</span>
            <span>Commande à emporter</span>
            <span>Livraison à Douala</span>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2 className="section-title">Bienvenue, que souhaitez-vous faire ?</h2>
        <div className="choice-grid">
          <Link to="/carte" className="choice-card">
            <span className="choice-icon">🍲</span>
            <h3>Commander</h3>
            <p>Choisissez vos plats, puis confirmez en deux clics.</p>
            <span className="choice-link">Voir la carte →</span>
          </Link>
          <Link to="/reservation" className="choice-card">
            <span className="choice-icon">🪑</span>
            <h3>Réserver une table</h3>
            <p>Indiquez le jour, l’heure et le nombre de personnes.</p>
            <span className="choice-link">Réserver →</span>
          </Link>
          <button
            className="choice-card choice-card-btn"
            onClick={() => {
              setMode("inscription");
              scrollTo("compte");
            }}
          >
            <span className="choice-icon">👤</span>
            <h3>Créer mon compte</h3>
            <p>Un pseudo unique suffit pour suivre vos commandes.</p>
            <span className="choice-link">Créer un compte →</span>
          </button>
        </div>
      </section>

      <section className="container section" id="compte">
        <div className="auth-grid">
          <div className="card">
            <div className="tabs">
              <button
                className={"tab" + (mode === "inscription" ? " active" : "")}
                onClick={() => setMode("inscription")}
              >
                Créer un compte
              </button>
              <button
                className={"tab" + (mode === "connexion" ? " active" : "")}
                onClick={() => setMode("connexion")}
              >
                Se connecter
              </button>
            </div>

            {session?.type === "client" ? (
              <div className="alert alert-ok">
                Vous êtes connecté en tant que <strong>{session.pseudo}</strong>.
                <Link to="/carte" className="inline-link">
                  Passer commande
                </Link>
              </div>
            ) : mode === "inscription" ? (
              <form onSubmit={handleInscription} className="form">
                <p className="form-title">Créer un compte client</p>
                <div className="form-grid">
                  <label className="field">
                    <span>Nom</span>
                    <input required value={form.nom} onChange={set("nom")} placeholder="Bwalle" />
                  </label>
                  <label className="field">
                    <span>Prénom</span>
                    <input required value={form.prenom} onChange={set("prenom")} placeholder="Christine" />
                  </label>
                  <label className="field">
                    <span>Date de naissance</span>
                    <input required type="date" value={form.dateNaissance} onChange={set("dateNaissance")} />
                  </label>
                  <label className="field">
                    <span>Lieu de résidence</span>
                    <input required value={form.residence} onChange={set("residence")} placeholder="Akwa, Douala" />
                  </label>
                  <label className="field">
                    <span>Numéro de téléphone</span>
                    <input
                      required
                      value={form.telephone}
                      onChange={set("telephone")}
                      placeholder="+237 6 99 00 12 34"
                    />
                  </label>
                  <label className="field">
                    <span>E-mail</span>
                    <input required type="email" value={form.email} onChange={set("email")} placeholder="vous@exemple.com" />
                  </label>
                  <label className="field field-full">
                    <span>Pseudo (unique sur le site)</span>
                    <input required value={form.pseudo} onChange={set("pseudo")} placeholder="ex. baobab_lover" />
                  </label>
                </div>
                {error && <p className="form-error">{error}</p>}
                <button type="submit" className="btn btn-primary btn-block">
                  Créer mon compte
                </button>
                <p className="form-note">En créant un compte, vous acceptez de recevoir la confirmation de vos commandes.</p>
              </form>
            ) : (
              <form onSubmit={handleConnexion} className="form">
                <p className="form-title">Se connecter</p>
                <label className="field">
                  <span>E-mail</span>
                  <input
                    required
                    type="email"
                    value={connexion.email}
                    onChange={(e) => setConnexion((c) => ({ ...c, email: e.target.value }))}
                    placeholder="vous@exemple.com"
                  />
                </label>
                <label className="field">
                  <span>Pseudo</span>
                  <input
                    required
                    value={connexion.pseudo}
                    onChange={(e) => setConnexion((c) => ({ ...c, pseudo: e.target.value }))}
                    placeholder="votre pseudo"
                  />
                </label>
                {connexionError && <p className="form-error">{connexionError}</p>}
                <button type="submit" className="btn btn-primary btn-block">
                  Se connecter
                </button>
              </form>
            )}
          </div>

          <div className="card card-admin" id="admin">
            <p className="form-title">Connexion administrateur</p>
            <p className="card-intro">Réservé au personnel du restaurant. L’accès dépend du niveau de rôle.</p>
            <form onSubmit={handleAdmin} className="form">
              <label className="field">
                <span>Nom</span>
                <input
                  required
                  value={admin.nom}
                  onChange={(e) => setAdmin((a) => ({ ...a, nom: e.target.value }))}
                  placeholder="MBOM ALPHONSE"
                />
              </label>
              <label className="field">
                <span>Identifiant</span>
                <input
                  required
                  type="password"
                  value={admin.identifiant}
                  onChange={(e) => setAdmin((a) => ({ ...a, identifiant: e.target.value }))}
                  placeholder="••••••••"
                />
              </label>
              {adminError && <p className="form-error">{adminError}</p>}
              <button type="submit" className="btn btn-dark btn-block">
                Entrer
              </button>
            </form>
            <div className="demo-box">
              <strong>Comptes de démonstration</strong>
              <p>Gérant : MBOM ALPHONSE / GERANT2026</p>
              <p>Employé : NGONO SYLVIE / EMPLOYE2026</p>
            </div>
          </div>
        </div>
      </section>

      <section className="strip">
        <div className="container strip-inner">
          <div>
            <strong>Commande en 2 clics</strong>
            <p>Ajoutez, commandez, c’est prêt.</p>
          </div>
          <div>
            <strong>Paiement à la livraison</strong>
            <p>Espèces ou Mobile Money.</p>
          </div>
          <div>
            <strong>Suivi en direct</strong>
            <p>Partagez votre position, suivez le livreur.</p>
          </div>
        </div>
      </section>
    </>
  );
}
