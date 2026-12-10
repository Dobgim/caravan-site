import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Caravan } from "../lib/types";
import { useData } from "./DataContext";

type CartCtx = {
  items: Caravan[];
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  has: (id: string) => boolean;
  total: number;
  ready: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
  justAdded: Caravan | null;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "roamwell-basket-v2";

function load(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { caravans, loading } = useData();
  const [ids, setIds] = useState<string[]>(load);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  useEffect(() => {
    if (!justAddedId) return;
    const t = setTimeout(() => setJustAddedId(null), 2800);
    return () => clearTimeout(t);
  }, [justAddedId]);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* storage unavailable */
    }
  }, [ids]);

  const value = useMemo<CartCtx>(() => {
    // sold, hidden or deleted caravans drop out of the basket automatically
    const items = ids.map((id) => caravans.find((c) => c.id === id)).filter((c): c is Caravan => !!c && c.status === "available");
    return {
      items,
      // adding does not open the basket; a short notice confirms it instead
      add: (id) => {
        setIds((s) => (s.includes(id) ? s : [...s, id]));
        setJustAddedId(id);
      },
      remove: (id) => setIds((s) => s.filter((x) => x !== id)),
      clear: () => setIds([]),
      has: (id) => ids.includes(id),
      total: items.reduce((n, c) => n + c.price, 0),
      ready: !loading,
      drawerOpen,
      setDrawerOpen,
      justAdded: caravans.find((c) => c.id === justAddedId) ?? null,
    };
  }, [ids, caravans, loading, drawerOpen, justAddedId]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
