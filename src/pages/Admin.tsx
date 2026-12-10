/**
 * Admin.tsx — Le tableau de bord du personnel.
 *
 * Deux rôles :
 * - Gérant : voit les ventes et peut changer le stock.
 * - Employé : voit les commandes et les réservations, mais pas les chiffres.
 * Un visiteur sans session voit un message de connexion.
 *
 * Rappels pour une personne débutante :
 * - `filter` garde seulement les éléments qui remplissent une condition.
 * - `map` transforme chaque élément d’une liste (ici, chaque commande devient une ligne de tableau).
 * - `reduce` additionne (par exemple le total des ventes).
 * - `sort` range une liste ; `slice(0, 5)` garde les cinq premiers éléments.
 */
import { Link } from "react-router-dom";
import { menu } from "../data/menu";
import { money, useStore, type Order } from "../store";

/** Les statuts proposés dans la liste déroulante des commandes. */
const STATUTS: Order["statut"][] = ["Confirmée", "En préparation", "En livraison", "Livrée"];

/** Le composant de la page « Tableau de bord ». */
export default function Admin() {
  const { session, orders, reservations, updateOrder, setStock, remainingStock, logout } = useStore();

  // Sans session du personnel, on n’affiche pas le tableau de bord.
  if (session?.type !== "admin") {
    return (
      <div className="container section">
        <div className="card empty-state">
          <h1>Accès administrateur</h1>
          <p>Connectez-vous avec un compte du personnel pour voir le tableau de bord.</p>
          {/* `state={{ scroll: "admin" }}` demande à l’accueil de défiler jusqu’au formulaire. */}
          <Link to="/" state={{ scroll: "admin" }} className="btn btn-dark">
            Se connecter
          </Link>
        </div>
      </div>
    );
  }

  // Le rôle décide des droits : le gérant voit les chiffres et modifie le stock.
  const isGerant = session.role === "Gérant";

  // `toDateString()` donne la date sans l’heure : deux dates du même jour
  // produisent donc le même texte.
  const today = new Date().toDateString();
  const isToday = (iso: string) => new Date(iso).toDateString() === today;

  // Chiffres du haut de page.
  // Réservations du jour : on ajoute « T12:00:00 » pour éviter les décalages d’heure.
  const resaJour = reservations.filter((r) => r.jour && new Date(r.jour + "T12:00:00").toDateString() === today);
  // Commandes qui ne sont pas encore livrées.
  const enCours = orders.filter((o) => o.statut !== "Livrée");
  // Somme des commandes du jour.
  const ventesJour = orders.filter((o) => isToday(o.date)).reduce((s, o) => s + o.total, 0);
  // Somme du stock restant pour les plats (catégorie « Plats »).
  const platsStock = menu.filter((m) => m.categorie === "Plats").reduce((s, m) => s + remainingStock(m), 0);

  // Top 5 des plats vendus : on additionne les quantités de toutes les commandes.
  const ventesParPlat = menu
    .map((m) => ({
      nom: m.nom,
      qty: orders.flatMap((o) => o.items).filter((i) => i.id === m.id).reduce((s, i) => s + i.qty, 0),
    }))
    .filter((x) => x.qty > 0) // On garde seulement les plats vendus.
    .sort((a, b) => b.qty - a.qty) // Du plus vendu au moins vendu.
    .slice(0, 5); // Les cinq premiers.
  // Plus grande vente : elle sert à calculer la longueur des barres (100 %).
  const maxVente = Math.max(1, ...ventesParPlat.map((v) => v.qty));

  return (
    <>
      <section className="admin-head">
        <div className="container admin-head-inner">
          <div>
            <p className="eyebrow">Espace personnel</p>
            <h1>Tableau de bord</h1>
            <p className="page-head-text">
              Bonjour {session.nom} · Rôle : {session.role}
            </p>
          </div>
          <button className="btn btn-outline" onClick={() => logout()}>
            Déconnexion
          </button>
        </div>
      </section>

      <div className="container section">
        {/* Quatre cartes de chiffres. */}
        <div className="stat-grid">
          <div className="stat-card">
            <span className="stat-label">Réservations du jour</span>
            <strong className="stat-value">{resaJour.length}</strong>
            <span className="stat-hint">{reservations.length} au total</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Commandes en cours</span>
            <strong className="stat-value">{enCours.length}</strong>
            <span className="stat-hint">{orders.length} enregistrées</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Stock plats restants</span>
            {/* Un employé voit un tiret à la place du chiffre. */}
            <strong className="stat-value">{isGerant ? platsStock : "—"}</strong>
            <span className="stat-hint">{isGerant ? "Toutes catégories de plats" : "Accès réservé au gérant"}</span>
          </div>
          <div className="stat-card accent">
            <span className="stat-label">Vente du jour</span>
            <strong className="stat-value">{isGerant ? money(ventesJour) : "—"}</strong>
            <span className="stat-hint">
              {isGerant ? `${orders.filter((o) => isToday(o.date)).length} commande(s)` : "Accès réservé au gérant"}
            </span>
          </div>
        </div>

        <div className="admin-grid">
          {/* Tableau des commandes. */}
          <div className="panel">
            <div className="panel-head">
              <h2>Commandes</h2>
              <span className="chip">{enCours.length} en cours</span>
            </div>
            {orders.length === 0 ? (
              <p className="empty-text">Aucune commande pour le moment.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Commande</th>
                      <th>Client</th>
                      <th>Heure</th>
                      <th>Total</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <strong>{o.id}</strong>
                          <div className="cell-sub">{o.items.reduce((s, i) => s + i.qty, 0)} article(s)</div>
                        </td>
                        <td>{o.client}</td>
                        {/* L’heure seule, au format 24 h. */}
                        <td>{new Date(o.date).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</td>
                        <td>{money(o.total)}</td>
                        <td>
                          {/* Changer la liste déroulante met à jour le statut. */}
                          <select
                            className="status-select"
                            value={o.statut}
                            onChange={(e) => updateOrder(o.id, { statut: e.target.value as Order["statut"] })}
                          >
                            {STATUTS.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Tableau des réservations. */}
          <div className="panel">
            <div className="panel-head">
              <h2>Réservations</h2>
              <span className="chip">{resaJour.length} aujourd’hui</span>
            </div>
            {reservations.length === 0 ? (
              <p className="empty-text">Aucune réservation pour le moment.</p>
            ) : (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Client</th>
                      <th>Jour</th>
                      <th>Heure</th>
                      <th>Couverts</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reservations.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <strong>{r.client}</strong>
                          <div className="cell-sub">{r.id}</div>
                        </td>
                        <td>{new Date(r.jour + "T12:00:00").toLocaleDateString("fr-FR")}</td>
                        <td>{r.heure}</td>
                        <td>{r.personnes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="admin-grid">
          {/* Stock de tous les plats. */}
          <div className="panel">
            <div className="panel-head">
              <h2>Stock</h2>
              {isGerant ? <span className="chip">Modifiable</span> : <span className="chip chip-lock">Lecture seule</span>}
            </div>
            <div className="bar-list">
              {menu.map((m) => {
                const left = remainingStock(m);
                // Largeur de la barre : part du stock restant (100 % au départ).
                const ratio = Math.round((left / Math.max(m.stock, left, 1)) * 100);
                return (
                  <div className="bar-row" key={m.id}>
                    <div className="bar-label">
                      <span>{m.nom}</span>
                      {isGerant ? (
                        // Seul le gérant peut saisir une quantité ou ajouter 10.
                        <div className="stock-control">
                          <label className="stock-edit">
                            <input
                              type="number"
                              min={0}
                              max={999}
                              className="stock-input"
                              value={left}
                              aria-label={`Quantité en stock pour ${m.nom}`}
                              onChange={(e) => setStock(m.id, Number(e.target.value))}
                            />
                            <span>en stock</span>
                          </label>
                          <button className="btn btn-small btn-outline" onClick={() => setStock(m.id, left + 10)}>
                            +10
                          </button>
                        </div>
                      ) : (
                        // Un employé lit seulement la quantité.
                        <strong>{left} restants</strong>
                      )}
                    </div>
                    <div className="bar-track">
                      {/* `style` fixe directement la largeur de la barre en pourcentage. */}
                      <div
                        className={"bar-fill" + (ratio < 30 ? " low" : "")}
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="panel-note">
              {isGerant
                ? "Saisissez une quantité ou ajoutez 10. La valeur est enregistrée et visible sur la carte client."
                : "Seul le gérant peut modifier les quantités."}
            </p>
          </div>

          {/* Statistiques de vente (gérant seulement). */}
          <div className="panel">
            <div className="panel-head">
              <h2>Statistiques</h2>
              {!isGerant && <span className="chip chip-lock">Accès gérant</span>}
            </div>
            {!isGerant ? (
              <p className="empty-text">
                Les statistiques détaillées sont réservées au gérant. Connectez-vous avec le compte gérant pour les
                consulter.
              </p>
            ) : ventesParPlat.length === 0 ? (
              <p className="empty-text">Aucune vente enregistrée pour l’instant.</p>
            ) : (
              <div className="bar-list">
                {ventesParPlat.map((v) => (
                  <div className="bar-row" key={v.nom}>
                    <div className="bar-label">
                      <span>{v.nom}</span>
                      <strong>{v.qty} vendus</strong>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill gold" style={{ width: `${(v.qty / maxVente) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
