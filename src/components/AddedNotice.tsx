import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "../context/CartContext";
import Icon from "./Icon";

/** Small confirmation shown when a caravan is added; the basket itself stays closed. */
export default function AddedNotice() {
  const { justAdded, items, setDrawerOpen } = useCart();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[65] flex justify-center px-4 md:bottom-6">
      <AnimatePresence>
        {justAdded && (
          <motion.div key={justAdded.id} initial={{ opacity: 0, y: 30, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} transition={{ type: "spring", damping: 24, stiffness: 300 }} className="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-pine p-3 pr-4 text-white shadow-2xl">
            <img src={justAdded.images[0]} alt="" className="h-12 w-16 shrink-0 rounded-xl object-cover" style={{ objectPosition: justAdded.focus }} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-brass"><Icon name="check" className="h-3.5 w-3.5" /> Added to basket</span>
              <span className="block truncate text-sm">{justAdded.name}</span>
            </span>
            <button onClick={() => setDrawerOpen(true)} className="shrink-0 rounded-full border border-white/30 px-3.5 py-2 text-xs font-semibold hover:bg-white hover:text-pine">
              View ({items.length})
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
