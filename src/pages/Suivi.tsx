/**
 * Suivi.tsx — Le suivi d’une commande.
 *
 * Affiche les quatre étapes de la commande, le détail des plats,
 * et une carte quand le client a partagé sa position.
 *
 * Rappels pour une personne débutante :
 * - `useParams()` lit la partie variable de l’adresse : dans /suivi/CMD-1042,
 *   `id` vaut « CMD-1042 » (voir la route dans App.tsx).
 * - `indexOf` donne la position d’un élément dans une liste (0 pour le premier).
 */
import { Link, useParams } from "react-router-dom";
import { money, useStore, type Order } from "../store";

/** Les étapes affichées dans la frise, dans l’ordre. */
const STEPS: Order["statut"][] = ["Confirmée", "En préparation", "En livraison", "Livrée"];

/** Le composant de la page « Suivi ». */
export default function Suivi() {
  // `id` vient de l’adresse ; il peut être absent (route /suivi).
  const { id } = useParams();
  const { session, orders } = useStore();

  // Avec un id dans l’adresse, on affiche cette commande.
  // Sans id, on prend la dernière commande du client connecté.
  const order = id
    ? orders.find((o) => o.id === id)
    : session?.type === "client"
      ? orders.find((o) => o.client === session.pseudo)
      : undefined;

  // Aucune commande trouvée : message d’aide.
  if (!order) {
    return (
      <div className="container section">
        <div className="card empty-state">
          <h1>Aucune commande à suivre</h1>
          <p>Passez une commande pour suivre sa préparation et sa livraison.</p>
          <Link to="/carte" className="btn btn-primary">
            Voir la carte
          </Link>
        </div>
      </div>
    );
  }

  // Numéro de l’étape en cours : les étapes avant elle sont cochées.
  const current = STEPS.indexOf(order.statut);
  const position = order.position;

  return (
    <>
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Suivi en direct</p>
          <h1>Commande {order.id}</h1>
          <p className="page-head-text">
            {order.statut} · Temps estimé {order.minutes} min · {money(order.total)}
          </p>
        </div>
      </section>

      <div className="container suivi-layout">
        <div className="card">
          <h2 className="panel-title">Progression</h2>
          <ol className="timeline">
            {STEPS.map((step, i) => (
              // `i <= current` : l’étape est faite (ou en cours) → style « done ».
              <li key={step} className={i <= current ? "done" : ""}>
                <span className="timeline-dot">{i <= current ? "✓" : i + 1}</span>
                <div>
                  <strong>{step}</strong>
                  {/* Une phrase différente selon l’étape. */}
                  <span>
                    {step === "Confirmée" && "Le restaurant a reçu votre commande."}
                    {step === "En préparation" && "Vos plats sont en cuisine."}
                    {step === "En livraison" && "Le livreur est en route."}
                    {step === "Livrée" && "Bon appétit !"}
                  </span>
                </div>
              </li>
            ))}
          </ol>

          <div className="divider" />
          <h3>Détail de la commande</h3>
          <div className="order-recap">
            {order.items.map((i) => (
              <div key={i.id} className="order-recap-line">
                <span>
                  {i.qty} × {i.nom}
                </span>
                <span>{money(i.prix * i.qty)}</span>
              </div>
            ))}
            <div className="order-recap-line total">
              <span>Total</span>
              <strong>{money(order.total)}</strong>
            </div>
          </div>
        </div>

        {/* Colonne de droite : la carte, si la position a été partagée. */}
        <aside className="card">
          <h3>Ma position</h3>
          {position ? (
            <>
              <p className="muted">
                Position partagée : {position.lat.toFixed(4)}, {position.lon.toFixed(4)}
              </p>
              {/* Carte OpenStreetMap : une simple adresse web affichée dans un cadre. */}
              <iframe
                title="Carte de livraison"
                className="map"
                src={`https://www.openstreetmap.org/export/embed.html?bbox=${position.lon - 0.01}%2C${
                  position.lat - 0.008
                }%2C${position.lon + 0.01}%2C${position.lat + 0.008}&layer=mapnik&marker=${position.lat}%2C${
                  position.lon
                }`}
              />
            </>
          ) : (
            <p className="muted">
              Aucune position partagée.{" "}
              <Link to="/confirmation" className="inline-link">
                Retour à la confirmation
              </Link>{" "}
              pour partager votre localisation.
            </p>
          )}
          <Link to="/carte" className="btn btn-outline btn-block">
            Nouvelle commande
          </Link>
        </aside>
      </div>
    </>
  );
}
