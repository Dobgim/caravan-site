import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { caravans, type Caravan } from "../data/caravans";

type CartCtx = {
  items: Caravan[];
  add: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
  has: (slug: string) => boolean;
  total: number;
  drawerOpen: boolean;
  setDrawerOpen: (v: boolean) => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "roamwell-basket";

function load(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [slugs, setSlugs] = useState<string[]>(load);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(slugs));
    } catch {
      /* storage unavailable */
    }
  }, [slugs]);

  const value = useMemo<CartCtx>(() => {
    const items = slugs.map((s) => caravans.find((c) => c.slug === s)).filter(Boolean) as Caravan[];
    return {
      items,
      // each caravan is a single unit, so quantity is always one
      add: (slug) => {
        setSlugs((s) => (s.includes(slug) ? s : [...s, slug]));
        setDrawerOpen(true);
      },
      remove: (slug) => setSlugs((s) => s.filter((x) => x !== slug)),
      clear: () => setSlugs([]),
      has: (slug) => slugs.includes(slug),
      total: items.reduce((n, c) => n + c.price, 0),
      drawerOpen,
      setDrawerOpen,
    };
  }, [slugs, drawerOpen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
