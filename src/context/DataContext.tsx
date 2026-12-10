import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { DEFAULT_SETTINGS } from "../config";
import * as store from "../lib/store";
import type { Caravan, GalleryItem, Review, Settings } from "../lib/types";

type Data = {
  loading: boolean;
  caravans: Caravan[]; // public: hidden ones removed
  gallery: GalleryItem[];
  reviews: Review[]; // approved only
  settings: Settings;
  refresh: () => Promise<void>;
};

const Ctx = createContext<Data | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [caravans, setCaravans] = useState<Caravan[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);

  const refresh = useCallback(async () => {
    const [c, g, r, s] = await Promise.allSettled([store.list("caravans"), store.list("gallery"), store.list("reviews"), store.getSettings()]);
    if (c.status === "fulfilled") {
      // featured first, then the admin's manual order
      const visible = c.value.filter((x) => x.status !== "hidden");
      setCaravans(visible.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || a.sort - b.sort));
    }
    if (g.status === "fulfilled") setGallery(g.value);
    if (r.status === "fulfilled") setReviews(r.value.filter((x) => x.approved));
    if (s.status === "fulfilled") setSettings(s.value);
    [c, g, r, s].forEach((x) => x.status === "rejected" && console.error(x.reason));
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const value = useMemo(() => ({ loading, caravans, gallery, reviews, settings, refresh }), [loading, caravans, gallery, reviews, settings, refresh]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useData() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useData must be inside DataProvider");
  return c;
}
export const useSettings = () => useData().settings;
