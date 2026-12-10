import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { formatGBP } from "../config";
import { useCart } from "../context/CartContext";
import type { Caravan } from "../lib/types";
import Icon from "./Icon";

export default function CaravanCard({ c, i = 0 }: { c: Caravan; i?: number }) {
  const { add, has } = useCart();
  const inBasket = has(c.id);
  const reserved = c.status !== "available";
  const statusLabel = c.status === "sold" ? "Sold" : "Reserved";
  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-forest/5 transition-shadow duration-500 hover:shadow-2xl hover:shadow-forest/15"
    >
      <Link to={`/caravans-for-sale/${c.slug}`} className="relative block aspect-[4/3] overflow-hidden">
        <img src={c.images[0]} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" style={{ objectPosition: c.focus }} />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60" />
        <div className="absolute top-4 left-4 flex gap-2">
          {c.badge && <span className="rounded-full bg-brass px-3 py-1 text-xs font-semibold text-pine">{c.badge}</span>}
          {reserved && <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-forest">{statusLabel}</span>}
        </div>
        <span className="absolute bottom-4 left-4 font-display text-2xl font-semibold text-white">{formatGBP(c.price)}</span>
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-brass">{c.year}</p>
        <h3 className="mt-1 text-2xl font-semibold text-forest">{c.name}</h3>
        <div className="mt-4 grid grid-cols-3 gap-2 border-y border-forest/10 py-3 text-xs text-muted">
          <span className="flex items-center gap-1.5"><Icon name="bed" className="h-4 w-4 text-forest" />{c.berths} berth</span>
          <span className="flex items-center gap-1.5"><Icon name="ruler" className="h-4 w-4 text-forest" />{c.length}</span>
          <span className="flex items-center gap-1.5"><Icon name="scale" className="h-4 w-4 text-forest" />{c.mtplm} kg</span>
        </div>
        <div className="mt-5 flex gap-3 pt-1">
          <Link to={`/caravans-for-sale/${c.slug}`} className="btn-outline flex-1 px-4">Details</Link>
          <button disabled={reserved} onClick={() => add(c.id)} className={`${inBasket ? "btn-forest" : "btn-brass"} flex-1 px-4`}>
            {reserved ? statusLabel : inBasket ? <><Icon name="check" className="h-4 w-4" /> In Basket</> : "Add to Basket"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
