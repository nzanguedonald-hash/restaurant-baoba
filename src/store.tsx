import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { menu, type MenuItem } from "./data/menu";

export type Client = {
  nom: string;
  prenom: string;
  dateNaissance: string;
  residence: string;
  telephone: string;
  email: string;
  pseudo: string;
};

export type CartLine = { id: string; qty: number };
export type Canal = "E-mail" | "SMS";
export type Statut = "Confirmée" | "En préparation" | "En livraison" | "Livrée";
export type Result = { ok: boolean; error?: string };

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

export type Reservation = {
  id: string;
  client: string;
  personnes: number;
  jour: string;
  heure: string;
  createdAt: string;
};

export type Session =
  | { type: "client"; pseudo: string; email: string }
  | { type: "admin"; nom: string; role: "Gérant" | "Employé" };

type State = {
  session: Session | null;
  clients: Client[];
  orders: Order[];
  reservations: Reservation[];
  cart: CartLine[];
  stock: Record<string, number>;
};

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

const ADMIN_ACCOUNTS = [
  { nom: "MBOM ALPHONSE", identifiant: "GERANT2026", role: "Gérant" as const },
  { nom: "NGONO SYLVIE", identifiant: "EMPLOYE2026", role: "Employé" as const },
];

const KEY = "baobab.v1";
const baseStock = () => Object.fromEntries(menu.map((m) => [m.id, m.stock]));
const EMPTY: State = {
  session: null,
  clients: [],
  orders: [],
  reservations: [],
  cart: [],
  stock: baseStock(),
};
const StoreContext = createContext<Store | null>(null);

export function money(n: number) {
  return n.toLocaleString("fr-FR") + " FCFA";
}

function loadState(): State {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return EMPTY;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadState);
  const [session, setSession] = useState<Session | null>(initial.session);
  const [clients, setClients] = useState<Client[]>(initial.clients);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [reservations, setReservations] = useState<Reservation[]>(initial.reservations);
  const [cart, setCart] = useState<CartLine[]>(initial.cart);
  const [stock, setStockState] = useState<Record<string, number>>(initial.stock);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ session, clients, orders, reservations, cart, stock }));
    } catch {
      // Storage plein ou refusé : l’application reste utilisable sans sauvegarde.
    }
  }, [session, clients, orders, reservations, cart, stock]);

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

  const loginAdmin = useCallback((nom: string, identifiant: string): Result => {
    const acc = ADMIN_ACCOUNTS.find(
      (a) => a.nom.toLowerCase() === nom.trim().toLowerCase() && a.identifiant === identifiant.trim(),
    );
    if (!acc) return { ok: false, error: "Nom ou identifiant incorrect." };
    setSession({ type: "admin", nom: acc.nom, role: acc.role });
    return { ok: true };
  }, []);

  const logout = useCallback(() => setSession(null), []);

  const addToCart = useCallback((id: string) => {
    setCart((prev) => {
      const line = prev.find((l) => l.id === id);
      return line
        ? prev.map((l) => (l.id === id ? { ...l, qty: l.qty + 1 } : l))
        : [...prev, { id, qty: 1 }];
    });
  }, []);

  const setQty = useCallback((id: string, qty: number) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((l) => l.id !== id) : prev.map((l) => (l.id === id ? { ...l, qty } : l)),
    );
  }, []);

  const setStock = useCallback((id: string, qty: number) => {
    const value = Math.max(0, Math.min(999, Math.round(qty)));
    setStockState((prev) => ({ ...prev, [id]: value }));
  }, []);

  const remainingStock = useCallback(
    (item: MenuItem) => stock[item.id] ?? item.stock,
    [stock],
  );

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

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore doit être utilisé dans StoreProvider");
  return ctx;
}
