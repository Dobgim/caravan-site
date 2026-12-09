import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { formatGBP } from "../config";
import { useCart } from "../context/CartContext";
import Icon from "./Icon";

export default function CartDrawer() {
  const { items, remove, total, drawerOpen, setDrawerOpen } = useCart();
  const close = () => setDrawerOpen(false);
  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div className="fixed inset-0 z-[70] bg-black/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close} />
          <motion.aside className="fixed top-0 right-0 z-[71] flex h-full w-full max-w-md flex-col bg-cream shadow-2xl" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 30, stiffness: 260 }}>
            <div className="flex items-center justify-between border-b border-forest/10 px-6 py-5">
              <h2 className="text-2xl font-semibold text-forest">Your Basket</h2>
              <button onClick={close} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-sand" aria-label="Close basket"><Icon name="close" /></button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
              {items.length === 0 && (
                <div className="py-16 text-center text-muted">
                  <Icon name="bag" className="mx-auto mb-4 h-10 w-10 text-forest/30" />
                  Your basket is empty.
                </div>
              )}
              {items.map((c) => (
                <motion.div layout key={c.slug} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-4 rounded-2xl bg-white p-3 shadow-sm">
                  <img src={c.images[0]} alt={c.name} className="h-20 w-24 rounded-xl object-cover" style={{ objectPosition: c.focus }} />
                  <div className="flex-1">
                    <p className="font-display text-lg leading-tight text-forest">{c.name}</p>
                    <p className="text-xs text-muted">{c.year} / {c.berths} berth</p>
                    <p className="mt-1 font-semibold">{formatGBP(c.price)}</p>
                  </div>
                  <button onClick={() => remove(c.slug)} className="self-start p-1 text-muted hover:text-red-700" aria-label={`Remove ${c.name}`}><Icon name="trash" className="h-4 w-4" /></button>
                </motion.div>
              ))}
            </div>
            {items.length > 0 && (
              <div className="border-t border-forest/10 px-6 py-5">
                <div className="mb-4 flex justify-between text-lg"><span>Total</span><span className="font-semibold">{formatGBP(total)}</span></div>
                <div className="grid grid-cols-2 gap-3">
                  <Link to="/basket" onClick={close} className="btn-outline">View Basket</Link>
                  <Link to="/checkout" onClick={close} className="btn-brass">Checkout</Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
