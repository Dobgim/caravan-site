import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { formatGBP } from "../config";
import { useCart } from "../context/CartContext";
import BgShell from "../components/BgShell";
import Icon from "../components/Icon";
import { PaymentStrip } from "../components/PaymentLogo";

export default function Basket() {
  const { items, remove, total } = useCart();
  return (
    <BgShell image="/images/camelford.jpg">
      <div className="mx-auto max-w-6xl px-5 pt-16 pb-24">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10 text-white">
          <p className="eyebrow">Step 1 of 3</p>
          <h1 className="mt-2 text-5xl font-semibold">Your Basket</h1>
        </motion.div>
        {items.length === 0 ? (
          <div className="glass rounded-[2rem] p-16 text-center">
            <Icon name="bag" className="mx-auto h-12 w-12 text-forest/30" />
            <p className="mt-4 font-display text-2xl text-forest">Your basket is empty</p>
            <Link to="/caravans-for-sale" className="btn-brass mt-8">Browse Caravans</Link>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
            <div className="space-y-4">
              <AnimatePresence>
                {items.map((c, i) => (
                  <motion.div key={c.slug} layout initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 60 }} transition={{ delay: i * 0.05 }} className="glass flex flex-col gap-5 rounded-3xl p-4 sm:flex-row">
                    <img src={c.images[0]} alt={c.name} className="h-40 w-full rounded-2xl object-cover sm:h-32 sm:w-44" style={{ objectPosition: c.focus }} />
                    <div className="flex flex-1 flex-col">
                      <p className="text-xs font-semibold uppercase tracking-wider text-brass-2">{c.year} / {c.berths} berth / {c.length}</p>
                      <Link to={`/caravans-for-sale/${c.slug}`} className="mt-1 font-display text-2xl text-forest hover:text-brass-2">{c.name}</Link>
                      <p className="text-sm text-muted">{c.layout}</p>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <span className="font-display text-2xl font-semibold">{formatGBP(c.price)}</span>
                        <button onClick={() => remove(c.slug)} className="flex items-center gap-1.5 text-sm text-muted hover:text-red-700"><Icon name="trash" className="h-4 w-4" /> Remove</button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              <Link to="/caravans-for-sale" className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-brass"><Icon name="back" className="h-4 w-4" /> Continue browsing</Link>
            </div>
            <motion.aside initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass self-start rounded-[2rem] p-8">
              <h2 className="text-2xl font-semibold text-forest">Order summary</h2>
              <div className="mt-6 space-y-3 text-sm">
                {items.map((c) => <div key={c.slug} className="flex justify-between gap-4"><span className="text-muted">{c.name}</span><span>{formatGBP(c.price)}</span></div>)}
                <div className="flex justify-between"><span className="text-muted">Delivery</span><span>Quoted by our team</span></div>
              </div>
              <div className="mt-5 flex justify-between border-t border-forest/10 pt-5 text-xl"><span className="font-semibold">Total</span><span className="font-display font-semibold">{formatGBP(total)}</span></div>
              <Link to="/checkout" className="btn-brass mt-7 w-full py-4">Proceed to Checkout <Icon name="arrow" className="h-4 w-4" /></Link>
              <PaymentStrip className="mt-6 justify-center" />
              <p className="mt-5 flex items-start gap-2 text-xs text-muted"><Icon name="lock" className="h-4 w-4 shrink-0" /> No payment is taken on this website.</p>
            </motion.aside>
          </div>
        )}
      </div>
    </BgShell>
  );
}
