/**
 * Reservation.tsx — Réservation d’une table.
 *
 * Le visiteur choisit le nombre de personnes, le jour et l’heure.
 * Après validation, un ticket de confirmation remplace le formulaire.
 *
 * Rappels pour une personne débutante :
 * - `useState` garde une valeur (le formulaire, le ticket, l’erreur).
 * - `type="date"` affiche un calendrier ; `min` interdit les jours passés.
 * - `Array.from({ length: 12 }, …)` fabrique la liste 1, 2, 3… jusqu’à 12.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore, type Reservation as ReservationType } from "../store";

/** Heures de service proposées dans la liste déroulante. */
const HEURES = ["11:00", "12:00", "13:00", "14:00", "18:00", "19:00", "20:00", "21:00", "22:00"];

// Date minimale du calendrier : aujourd’hui, au format AAAA-MM-JJ.
// On utilise l’heure locale, sinon le jour peut être décalé.
const today = new Date();
const MIN_JOUR = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
  today.getDate(),
).padStart(2, "0")}`;

/** Le composant de la page « Réservation ». */
export default function Reservation() {
  const { session, addReservation } = useStore();

  // Les trois champs du formulaire, avec leurs valeurs de départ.
  const [form, setForm] = useState({ personnes: 2, jour: "", heure: "19:00" });
  // La réservation enregistrée : null tant qu’il n’y en a pas.
  const [done, setDone] = useState<ReservationType | null>(null);
  const [error, setError] = useState<string | null>(null);

  /** Vérifie le jour, puis enregistre la réservation dans le store. */
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); // Empêche le rechargement de la page.
    setError(null);
    if (!form.jour) {
      setError("Choisissez un jour.");
      return;
    }
    // La réservation créée est gardée pour afficher le ticket.
    setDone(addReservation(form));
  };

  return (
    <>
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Réservation</p>
          <h1>Réserver une table</h1>
          <p className="page-head-text">
            Choisissez le jour, l’heure et le nombre de personnes. Nous confirmons tout de suite.
          </p>
        </div>
      </section>

      <div className="container reservation-layout">
        <div className="card">
          {/* Après validation : le ticket. Sinon : le formulaire. */}
          {done ? (
            <div className="success">
              <div className="success-icon">✓</div>
              <h2>Réservation confirmée</h2>
              <p>
                Table pour{" "}
                <strong>
                  {done.personnes} personne{done.personnes > 1 ? "s" : ""}
                </strong>
              </p>
              <div className="ticket">
                <div>
                  <span>Jour</span>
                  <strong>
                    {/* On reformate le jour en français : « jeudi 10 décembre ». */}
                    {new Date(done.jour + "T12:00:00").toLocaleDateString("fr-FR", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                    })}
                  </strong>
                </div>
                <div>
                  <span>Heure</span>
                  <strong>{done.heure}</strong>
                </div>
                <div>
                  <span>Référence</span>
                  <strong>{done.id}</strong>
                </div>
                <div>
                  <span>Au nom de</span>
                  <strong>{done.client}</strong>
                </div>
              </div>
              <p className="muted">Merci de vous présenter 10 minutes avant l’heure réservée.</p>
              <div className="row-actions">
                <button
                  className="btn btn-outline"
                  onClick={() => {
                    // On revient au formulaire, remis à zéro.
                    setDone(null);
                    setForm({ personnes: 2, jour: "", heure: "19:00" });
                  }}
                >
                  Nouvelle réservation
                </button>
                <Link to="/carte" className="btn btn-primary">
                  Voir la carte
                </Link>
              </div>
            </div>
          ) : (
            <form className="form" onSubmit={submit}>
              <p className="form-title">Votre table</p>

              {/* Avertissement : on peut réserver sans compte. */}
              {!(session?.type === "client") && (
                <div className="alert alert-warn">
                  Vous réservez sans compte.{" "}
                  <Link to="/" className="inline-link">
                    Créer un compte
                  </Link>{" "}
                  pour retrouver vos réservations.
                </div>
              )}

              <div className="form-grid">
                <label className="field">
                  <span>Nombre de personnes</span>
                  {/* Number(...) transforme le texte du select en nombre. */}
                  <select
                    value={form.personnes}
                    onChange={(e) => setForm((f) => ({ ...f, personnes: Number(e.target.value) }))}
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n} personne{n > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Jour</span>
                  <input
                    type="date"
                    min={MIN_JOUR}
                    required
                    value={form.jour}
                    onChange={(e) => setForm((f) => ({ ...f, jour: e.target.value }))}
                  />
                </label>
                <label className="field">
                  <span>Heure</span>
                  <select value={form.heure} onChange={(e) => setForm((f) => ({ ...f, heure: e.target.value }))}>
                    {HEURES.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              {error && <p className="form-error">{error}</p>}
              <button className="btn btn-primary btn-block" type="submit">
                Confirmer la réservation
              </button>
              <p className="form-note">Annulation gratuite jusqu’à 2 heures avant l’heure réservée.</p>
            </form>
          )}
        </div>

        {/* Colonne de droite : photo et informations pratiques. */}
        <aside className="reservation-aside">
          <img src="/images/hero.jpg" alt="Terrasse du restaurant Le Baobab" className="aside-img" />
          <div className="card">
            <h3>Le Baobab, à Douala</h3>
            <p>Rue du Marché, Akwa — à 5 minutes du rond-point.</p>
            <ul className="info-list">
              <li>
                <span>Ouverture</span>
                <strong>Tous les jours, 10h — 23h</strong>
              </li>
              <li>
                <span>Téléphone</span>
                <strong>+237 6 99 00 12 34</strong>
              </li>
              <li>
                <span>Groupes</span>
                <strong>Jusqu’à 12 personnes</strong>
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
