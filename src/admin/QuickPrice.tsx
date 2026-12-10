import { useEffect, useState } from "react";
import { useData } from "../context/DataContext";
import * as store from "../lib/store";
import type { Caravan } from "../lib/types";
import Icon from "../components/Icon";
import { Spinner, useToast } from "./ui";

/** Inline price editor: type a new price, press Enter or tap away, and it saves to the cloud. */
export default function QuickPrice({ c, onSaved }: { c: Caravan; onSaved?: (c: Caravan) => void }) {
  const [v, setV] = useState(String(c.price));
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const toast = useToast();
  const { refresh } = useData();
  useEffect(() => setV(String(c.price)), [c.price]);

  const commit = async () => {
    const n = Math.round(Number(v.replace(/[^\d.]/g, "")));
    if (!Number.isFinite(n) || n <= 0) { setV(String(c.price)); return toast("Enter a price above 0", "err"); }
    if (n === c.price) return;
    setState("saving");
    try {
      const saved = await store.save("caravans", { ...c, price: n });
      onSaved?.(saved);
      refresh();
      setState("saved");
      toast(`${c.name}: price updated to £${n.toLocaleString("en-GB")}`);
      setTimeout(() => setState("idle"), 1500);
    } catch (e) {
      setV(String(c.price));
      setState("idle");
      toast((e as Error).message, "err");
    }
  };

  return (
    <label className="relative inline-flex items-center" onClick={(e) => e.stopPropagation()}>
      <span className="pointer-events-none absolute left-3 text-sm font-semibold text-muted">&pound;</span>
      <input
        aria-label={`Price for ${c.name}`}
        inputMode="numeric"
        value={v}
        onChange={(e) => setV(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") { setV(String(c.price)); (e.target as HTMLInputElement).blur(); } }}
        className="w-28 rounded-xl border border-forest/15 bg-cream py-2 pr-8 pl-7 text-sm font-semibold text-forest outline-none focus:border-brass focus:ring-4 focus:ring-brass/15"
      />
      <span className="absolute right-2.5">
        {state === "saving" ? <Spinner className="h-4 w-4" /> : state === "saved" ? <Icon name="check" className="h-4 w-4 text-emerald-600" /> : <Icon name="edit" className="h-3.5 w-3.5 text-muted" />}
      </span>
    </label>
  );
}
