import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useData } from "../context/DataContext";
import CaravanCard from "../components/CaravanCard";
import PageHero from "../components/PageHero";
import Icon from "../components/Icon";

const sorts = {
  newest: { label: "Newest first", fn: (a: number, b: number) => b - a, key: "year" as const },
  low: { label: "Price: low to high", fn: (a: number, b: number) => a - b, key: "price" as const },
  high: { label: "Price: high to low", fn: (a: number, b: number) => b - a, key: "price" as const },
};

export default function Caravans() {
  const { caravans, loading } = useData();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const berths = Number(params.get("berths") || 0);
  const max = Number(params.get("max") || 0);
  const [sort, setSort] = useState<keyof typeof sorts>("newest");

  const set = (k: string, v: string) => {
    const p = new URLSearchParams(params);
    if (v) p.set(k, v);
    else p.delete(k);
    setParams(p, { replace: true });
  };

  const list = useMemo(() => {
    const s = sorts[sort];
    return caravans
      .filter((c) => (!berths || c.berths >= berths) && (!max || c.price <= max) && (!q || `${c.name} ${c.layout}`.toLowerCase().includes(q.toLowerCase())))
      .sort((a, b) => s.fn(a[s.key], b[s.key]));
  }, [caravans, berths, max, q, sort]);

  return (
    <>
      <PageHero title="Caravans for Sale" eyebrow="Our stock" image="/images/camelford.jpg" sub="Quality used touring caravans, inspected and ready to tow." />
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="z-30 mb-10 grid grid-cols-2 gap-2 rounded-3xl bg-white/95 p-3 shadow-lg ring-1 ring-forest/5 backdrop-blur md:sticky md:top-[76px] md:-mx-2 md:grid-cols-[2fr_1fr_1fr_1fr] md:gap-3">
          <label className="relative col-span-2 md:col-span-1">
            <Icon name="search" className="absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search make, model or layout" className="field border-0 bg-cream pl-11" />
          </label>
          <select value={berths || ""} onChange={(e) => set("berths", e.target.value)} className="field border-0 bg-cream">
            <option value="">Any berths</option>
            {[2, 3, 4, 5].map((b) => <option key={b} value={b}>{b}+ berth</option>)}
          </select>
          <select value={max || ""} onChange={(e) => set("max", e.target.value)} className="field border-0 bg-cream">
            <option value="">Any price</option>
            {[5000, 7500, 10000, 15000, 20000].map((p) => <option key={p} value={p}>Up to &pound;{p.toLocaleString("en-GB")}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value as keyof typeof sorts)} className="field col-span-2 border-0 bg-cream md:col-span-1">
            {Object.entries(sorts).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}
          </select>
        </div>
        <p className="mb-6 text-sm text-muted">{list.length} caravan{list.length === 1 ? "" : "s"} found</p>
        <motion.div layout className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {list.map((c, i) => <CaravanCard key={c.id} c={c} i={i} />)}
          </AnimatePresence>
        </motion.div>
        {loading && <div className="flex justify-center py-20"><span className="h-10 w-10 animate-spin rounded-full border-4 border-brass border-t-transparent" /></div>}
        {!loading && list.length === 0 && (
          <div className="rounded-3xl bg-white p-16 text-center">
            <p className="font-display text-2xl text-forest">No caravans match your search.</p>
            <button onClick={() => { setQ(""); setParams({}); }} className="btn-outline mt-6">Clear Filters</button>
          </div>
        )}
      </section>
    </>
  );
}
