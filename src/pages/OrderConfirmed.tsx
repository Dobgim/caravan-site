import { Link, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { formatGBP, telHref } from "../config";
import { useSettings } from "../context/DataContext";
import BgShell from "../components/BgShell";
import Icon from "../components/Icon";
import { WhatsAppLogo } from "../components/WhatsApp";

type Order = { ref: string; name: string; email: string; method: string; total: number; items: string[]; whatsappUrl?: string };

export default function OrderConfirmed() {
  const SITE = useSettings();
  const order = useLocation().state as Order | null;
  if (!order) return <Navigate to="/" replace />;
  return (
    <BgShell image="/images/ingleborough.jpg">
      <div className="mx-auto max-w-2xl px-5 pt-20 pb-28">
        <motion.div initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="glass rounded-[2rem] p-8 text-center md:p-12">
          <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3, type: "spring" }} className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#25D366] text-white">
            <WhatsAppLogo className="h-10 w-10" />
          </motion.span>
          <h1 className="mt-6 text-4xl font-semibold text-forest">Order placed</h1>
          <p className="mt-3 text-muted">Thank you, {order.name.split(" ")[0]}. Your order is written out in WhatsApp. Press <strong className="text-ink">send</strong> and our team will reply to confirm and arrange payment.</p>
          {order.whatsappUrl && (
            <a href={order.whatsappUrl} target="_blank" rel="noreferrer" className="btn mt-6 bg-[#25D366] px-8 py-4 text-base text-white shadow-lg shadow-[#25D366]/30 hover:bg-[#1ebe5b]">
              <WhatsAppLogo className="h-5 w-5" /> Open WhatsApp again
            </a>
          )}
          <dl className="mt-8 grid gap-4 rounded-2xl bg-cream p-6 text-left text-sm sm:grid-cols-2">
            <div><dt className="text-xs uppercase tracking-wider text-muted">Reference</dt><dd className="font-semibold">{order.ref}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Payment method</dt><dd className="font-semibold">{order.method}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Caravans</dt><dd className="font-semibold">{order.items.join(", ")}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Total</dt><dd className="font-semibold">{formatGBP(order.total)}</dd></div>
          </dl>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-forest">Back to Home</Link>
            {SITE.phone && <a href={`tel:${telHref(SITE.phone)}`} className="btn-outline"><Icon name="phone" className="h-4 w-4" /> {SITE.phone}</a>}
          </div>
        </motion.div>
      </div>
    </BgShell>
  );
}
