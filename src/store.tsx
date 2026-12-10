/**
 * store.tsx — Mémoire de l’application.
 *
 * L’application n’a pas de serveur. Tout l’état vit ici :
 * session, comptes clients, commandes, réservations, panier et stock.
 * Une copie est enregistrée dans le navigateur (localStorage, clé « baobab.v1 »)
 * à chaque changement, pour retrouver les données après un rechargement.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { menu, type MenuItem } from "./data/menu";

/** Un compte client : les informations du formulaire d’inscription. */
export type Client = {
  nom: string;
  prenom: string;
  dateNaissance: string;
  residence: string;
  telephone: string;
  email: string;
  pseudo: string;
};

/** Une ligne du panier : un identifiant de plat et une quantité. */
export type CartLine = { id: string; qty: number };

/** Canal utilisé pour envoyer la confirmation de commande. */
export type Canal = "E-mail" | "SMS";

/** Les quatre étapes d’une commande, dans l’ordre. */
export type Statut = "Confirmée" | "En préparation" | "En livraison" | "Livrée";

/** Résultat d’une action : réussi, ou échoué avec un message pour l’utilisateur. */
export type Result = { ok: boolean; error?: string };

/** Une commande passée par un client. */
export type Order = {
  id: string;
  client: string;
  items: { id: string; nom: string; prix: number; qty: number }[];
  total: number;
  statut: Statut;
  canal: Canal;
  date: string;
  minutes: number;
  position: { lat: number; lon: number } | null;
};

/** Une réservation de table. */
export type Reservation = {
  id: string;
  client: string;
  personnes: number;
  jour: string;
  heure: string;
  createdAt: string;
};

/** Qui est connecté : un client, un membre du personnel, ou personne. */
export type Session =
  | { type: "client"; pseudo: string; email: string }
  | { type: "admin"; nom: string; role: "Gérant" | "Employé" };

/** Tout ce qui est sauvegardé dans le navigateur. */
type State = {
  session: Session | null;
  clients: Client[];
  orders: Order[];
  reservations: Reservation[];
  cart: CartLine[];
  stock: Record<string, number>;
};

/** Les actions que les pages peuvent appeler. */
type Store = State & {
  loginClient: (email: string, pseudo: string) => Result;
  registerClient: (c: Client) => Result;
  loginAdmin: (nom: string, identifiant: string) => Result;
  logout: () => void;
  addToCart: (id: string) => void;
  setQty: (id: string, qty: number) => void;
  placeOrder: (canal: Canal, position: Order["position"]) => Order | null;
  addReservation: (r: Omit<Reservation, "id" | "createdAt" | "client">) => Reservation;
  updateOrder: (id: string, patch: Partial<Order>) => void;
  setStock: (id: string, qty: number) => void;
  remainingStock: (item: MenuItem) => number;
};

/**
 * Comptes du personnel, écrits dans le code (pas de base de données).
 * Le rôle décide des droits : le gérant modifie le stock et voit les ventes.
 */
const ADMIN_ACCOUNTS = [
  { nom: "MBOM ALPHONSE", identifiant: "GERANT2026", role: "Gérant" as const },
  { nom: "NGONO SYLVIE", identifiant: "EMPLOYE2026", role: "Employé" as const },
];

/** Clé de sauvegarde dans le navigateur. La version (v1) permet de repartir à zéro plus tard. */
const KEY = "baobab.v1";

/** Stock de départ de chaque plat, repris du fichier menu.ts. */
const baseStock = () => Object.fromEntries(menu.map((m) => [m.id, m.stock]));

/** État vide, utilisé au premier lancement. */
const EMPTY: State = {
  session: null,
  clients: [],
  orders: [],
  reservations: [],
  cart: [],
  stock: baseStock(),
};

const StoreContext = createContext<Store | null>(null);

/** Met un prix en forme : 3500 devient « 3 500 FCFA ». */
export function money(n: number) {
  return n.toLocaleString("fr-FR") + " FCFA";
}

/**
 * Relit la sauvegarde du navigateur.
 * Si elle est absente ou illisible, on part de l’état vide.
 */
function loadState(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      ...EMPTY,
      ...saved,
      // Un plat ajouté après la sauvegarde reprend son stock de base.
      stock: { ...baseStock(), ...saved.stock },
      // Un panier qui garde un plat retiré de la carte est vidé de cette ligne.
      cart: (saved.cart ?? []).filter((l: CartLine) => menu.some((m) => m.id === l.id)),
    };
  } catch {
    return EMPTY;
  }
}

/**
 * StoreProvider — enveloppe l’application et partage l’état avec toutes les pages.
 * Chaque valeur (session, panier, stock…) est un état React : un changement
 * redessine les pages concernées, puis la sauvegarde se fait automatiquement.
 */
export function StoreProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadState);
  const [session, setSession] = useState<Session | null>(initial.session);
  const [clients, setClients] = useState<Client[]>(initial.clients);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [reservations, setReservations] = useState<Reservation[]>(initial.reservations);
  const [cart, setCart] = useState<CartLine[]>(initial.cart);
  const [stock, setStockState] = useState<Record<string, number>>(initial.stock);

  // À chaque changement, on réécrit la sauvegarde. Si le stockage est plein
  // ou refusé, l’application continue de fonctionner sans sauvegarde.
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ session, clients, orders, reservations, cart, stock }));
    } catch {
      // Storage plein ou refusé : l’application reste utilisable sans sauvegarde.
    }
  }, [session, clients, orders, reservations, cart, stock]);

  /** Crée un compte client. Refuse un pseudo ou un e-mail déjà pris. */
  const registerClient = useCallback(
    (c: Client): Result => {
      if (clients.some((x) => x.pseudo.toLowerCase() === c.pseudo.toLowerCase())) {
        return { ok: false, error: `Le pseudo « ${c.pseudo} » existe déjà. Choisissez-en un autre.` };
      }
      if (clients.some((x) => x.email.toLowerCase() === c.email.toLowerCase())) {
        return { ok: false, error: "Cet e-mail est déjà utilisé par un autre compte." };
      }
      setClients((prev) => [...prev, c]);
      setSession({ type: "client", pseudo: c.pseudo, email: c.email });
      return { ok: true };
    },
    [clients],
  );

  /**
   * Connexion client : l’e-mail ET le pseudo doivent correspondre
   * au même compte. Un faux pseudo est donc refusé.
   */
  const loginClient = useCallback(
    (email: string, pseudo: string): Result => {
      const found = clients.find(
        (c) => c.email.toLowerCase() === email.toLowerCase() && c.pseudo.toLowerCase() === pseudo.toLowerCase(),
      );
      if (!found) {
        return { ok: false, error: "Aucun compte ne correspond à cet e-mail et ce pseudo." };
      }
      setSession({ type: "client", pseudo: found.pseudo, email: found.email });
      return { ok: true };
    },
    [clients],
  );

  /** Connexion du personnel : le nom et l’identifiant doivent correspondre. */
  const loginAdmin = useCallback((nom: string, identifiant: string): Result => {
    const acc = ADMIN_ACCOUNTS.find(
      (a) => a.nom.toLowerCase() === nom.trim().toLowerCase() && a.identifiant === identifiant.trim(),
    );
    if (!acc) return { ok: false, error: "Nom ou identifiant incorrect." };
    setSession({ type: "admin", nom: acc.nom, role: acc.role });
    return { ok: true };
  }, []);

  /** Déconnexion : la session est vidée, les données restent. */
  const logout = useCallback(() => setSession(null), []);

  /** Ajoute un plat au panier, ou augmente sa quantité de 1. */
  const addToCart = useCallback((id: string) => {
    setCart((prev) => {
      const line = prev.find((l) => l.id === id);
      return line
        ? prev.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
        : [...prev, { id, qty: 1 }];
    });
  }, []);

  /** Règle la quantité d’une ligne. Une quantité de 0 retire la ligne. */
  const setQty = useCallback((id: string, qty: number) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty } : l)),
    );
  }, []);

  /** Change le stock d’un plat. La valeur est bornée entre 0 et 999. */
  const setStock = useCallback((id: string, qty: number) => {
    const value = Math.max(0, Math.min(999, Math.round(qty)));
    setStockState((prev) => ({ ...prev, [id]: value }));
  }, []);

  /** Stock restant d’un plat : la valeur du gérant, sinon le stock de base. */
  const remainingStock = useCallback(
    (item: MenuItem) => stock[item.id] ?? item.stock,
    [stock],
  );

  /**
   * Enregistre la commande du panier.
   * Elle crée la commande, diminue le stock et vide le panier.
   * Renvoie la commande créée, ou null si le client n’est pas connecté
   * ou si le panier est vide.
   */
  const placeOrder = useCallback(
    (canal: Canal, position: Order["position"]) => {
      if (session?.type !== "client" || cart.length === 0) return null;
      const items = cart.map((line) => {
        const item = menu.find((m) => m.id === line.id)!;
        return { id: item.id, nom: item.nom, prix: item.prix, qty: line.qty };
      });
      const order: Order = {
        id: "CMD-" + String(orders.length + 1042),
        client: session.pseudo,
        items,
        total: items.reduce((s, i) => s + i.prix * i.qty, 0),
        statut: "Confirmée",
        canal,
        date: new Date().toISOString(),
        minutes: 15 + items.reduce((s, i) => s + i.qty, 0) * 4,
        position,
      };
      setOrders((prev) => [order, ...prev]);
      setStockState((prev) => {
        const next = { ...prev };
        for (const i of items) next[i.id] = Math.max((next[i.id] ?? 0) - i.qty, 0);
        return next;
      });
      setCart([]);
      return order;
    },
    [session, cart, orders.length],
  );

  /** Enregistre une réservation. Le nom du client vient de la session. */
  const addReservation = useCallback(
    (r: Omit<Reservation, "id" | "createdAt" | "client">) => {
      const res: Reservation = {
        ...r,
        id: "RES-" + String(reservations.length + 301),
        client: session?.type === "client" ? session.pseudo : "Client",
        createdAt: new Date().toISOString(),
      };
      setReservations((prev) => [res, ...prev]);
      return res;
    },
    [session, reservations.length],
  );

  /** Met à jour une commande : statut, canal de confirmation ou position. */
  const updateOrder = useCallback((id: string, patch: Partial<Order>) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, ...patch } : o)));
  }, []);

  return (
    <StoreContext.Provider
      value={{
        session,
        clients,
        orders,
        reservations,
        cart,
        stock,
        loginClient,
        registerClient,
        loginAdmin,
        logout,
        addToCart,
        setQty,
        placeOrder,
        addReservation,
        updateOrder,
        setStock,
        remainingStock,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

/** Petit raccourci pour lire l’état depuis une page. Échoue hors du StoreProvider. */
export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore doit être utilisé dans StoreProvider");
  return ctx;
}
