/**
 * Confirmation.tsx — La fin de la commande.
 *
 * La commande est créée à l’arrivée sur la page (une seule fois), à partir du panier.
 * La page affiche ensuite :
 * - le récapitulatif et le temps d’attente ;
 * - le partage de position (géolocalisation) ;
 * - le choix du canal de confirmation (e-mail ou SMS).
 *
 * Rappels pour une personne débutante :
 * - `useEffect` exécute du code après l’affichage de la page.
 * - `useRef` garde une valeur sans redessiner la page : ici, un garde-fou
 *   pour ne pas créer deux commandes.
 * - `navigator.geolocation` demande la position au navigateur.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { money, useStore, type Order } from "../store";

/** Le composant de la page « Confirmation ». */
export default function Confirmation() {
  const { cart, session, orders, placeOrder, updateOrder } = useStore();

  // Référence de la commande affichée (null au tout début).
  const [orderId, setOrderId] = useState<string | null>(null);
  // Canal de confirmation choisi par le client.
  const [canal, setCanal] = useState<"E-mail" | "SMS">("E-mail");
  // Devient vrai après un clic sur « Envoyer la commande ».
  const [sent, setSent] = useState(false);
  // État de la demande de position : au repos, en cours, réussie, en échec.
  const [geoState, setGeoState] = useState<"idle" | "loading" | "ok" | "error">("idle");

  // `placed` empêche de créer deux fois la commande (React peut rejouer l’effet).
  const placed = useRef(false);

  /**
   * Au premier affichage :
   * - si le panier contient des plats, on crée la commande ;
   * - sinon on affiche la dernière commande du client connecté.
   */
  useEffect(() => {
    if (placed.current) return;
    placed.current = true;
    if (session?.type !== "client") return;
    if (cart.length > 0) {
      const created = placeOrder("E-mail", null);
      if (created) setOrderId(created.id);
    } else {
      const latest = orders.find((o) => o.client === session.pseudo);
      if (latest) setOrderId(latest.id);
    }
  }, []); // Le tableau vide signifie : une seule fois, au démarrage de la page.

  // La commande complète, retrouvée grâce à son identifiant.
  const order: Order | undefined = orders.find((o) => o.id === orderId);

  /** Demande la position au navigateur, puis l’enregistre sur la commande. */
  const shareLocation = () => {
    if (!order) return;
    if (!navigator.geolocation) {
      setGeoState("error");
      return;
    }
    setGeoState("loading");
    navigator.geolocation.getCurrentPosition(
      // Cas 1 : le client a accepté, on enregistre la position.
      (pos) => {
        updateOrder(order.id, {
          position: { lat: pos.coords.latitude, lon: pos.coords.longitude },
        });
        setGeoState("ok");
      },
      // Cas 2 : refus, délai dépassé ou erreur.
      () => setGeoState("error"),
      { timeout: 10000 },
    );
  };

  // Pas de commande : panier vide et aucune commande récente.
  if (!order) {
    return (
      <div className="container section">
        <div className="card empty-state">
          <h1>Aucune commande</h1>
          <p>Votre panier est vide. Choisissez des plats pour commander.</p>
          <Link to="/carte" className="btn btn-primary">
            Voir la carte
          </Link>
        </div>
      </div>
    );
  }

  // Nombre total d’articles de la commande.
  const count = order.items.reduce((s, i) => s + i.qty, 0);

  return (
    <>
      <section className="page-head">
        <div className="container">
          <p className="eyebrow">Confirmation</p>
          <h1>Merci pour votre commande !</h1>
          <p className="page-head-text">Votre commande est enregistrée. Nous préparons vos plats.</p>
        </div>
      </section>

      <div className="container confirmation-layout">
        <div className="card">
          {/* Récapitulatif de la commande. */}
          <div className="success">
            <div className="success-icon">✓</div>
            <p className="order-ref">
              Commande <strong>{order.id}</strong> · {count} article{count > 1 ? "s" : ""}
            </p>
            <div className="wait-box">
              <span>Temps d’attente estimé</span>
              <strong>{order.minutes} min</strong>
            </div>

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

          <div className="divider" />

          {/* Bloc 1 : partage de la position pour la livraison. */}
          <div className="confirm-block">
            <h3>Suivi de ma livraison</h3>
            <p className="muted">Partagez votre position pour permettre au livreur de vous rejoindre.</p>
            <button className="btn btn-primary btn-block" onClick={shareLocation} disabled={geoState === "loading"}>
              {order.position ? "Ma position est partagée" : "Partager ma localisation et suivre ma livraison"}
            </button>
            {geoState === "ok" && (
              <p className="alert alert-ok">
                Position partagée ({order.position?.lat.toFixed(4)}, {order.position?.lon.toFixed(4)}).
                <Link to={`/suivi/${order.id}`} className="inline-link">
                  Suivre en direct
                </Link>
              </p>
            )}
            {geoState === "error" && (
              <p className="alert alert-warn">
                Position non disponible. Autorisez la localisation dans votre navigateur, ou suivez la commande sans
                carte.
              </p>
            )}
          </div>

          {/* Bloc 2 : choix du canal de confirmation. */}
          <div className="confirm-block">
            <h3>Recevoir la confirmation de ma commande</h3>
            <div className="radio-row">
              {/* Deux boutons radio : un seul peut être choisi. */}
              <label className={"radio-card" + (canal === "E-mail" ? " checked" : "")}>
                <input
                  type="radio"
                  name="canal"
                  checked={canal === "E-mail"}
                  onChange={() => setCanal("E-mail")}
                />
                Par e-mail
              </label>
              <label className={"radio-card" + (canal === "SMS" ? " checked" : "")}>
                <input type="radio" name="canal" checked={canal === "SMS"} onChange={() => setCanal("SMS")} />
                Par SMS
              </label>
            </div>
            <button
              className="btn btn-dark btn-block"
              onClick={() => {
                updateOrder(order.id, { canal }); // On enregistre le canal choisi.
                setSent(true); // Puis on affiche le message de confirmation.
              }}
            >
              Envoyer la commande
            </button>
            {sent && (
              <p className="alert alert-ok">
                Confirmation envoyée par {canal}.{" "}
                <Link to={`/suivi/${order.id}`} className="inline-link">
                  Suivre ma commande
                </Link>
              </p>
            )}
          </div>

          <div className="row-actions">
            <Link to="/suivi" className="btn btn-outline">
              Suivre ma commande
            </Link>
            <Link to="/carte" className="btn btn-ghost">
              Nouvelle commande
            </Link>
          </div>
        </div>

        {/* Colonne de droite : les prochaines étapes. */}
        <aside className="confirmation-aside">
          <div className="card">
            <h3>Et après ?</h3>
            <ol className="steps-list">
              <li>
                <strong>Préparation</strong>
                <span>Vos plats sont cuisinés à la commande.</span>
              </li>
              <li>
                <strong>Livraison</strong>
                <span>Le livreur vous appelle à son arrivée.</span>
              </li>
              <li>
                <strong>Paiement</strong>
                <span>Espèces ou Mobile Money à la réception.</span>
              </li>
            </ol>
            <p className="muted">Une question ? Appelez le +237 6 99 00 12 34.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
