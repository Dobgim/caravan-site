import { Link, Navigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { formatGBP, telHref } from "../config";
import { useSettings } from "../context/DataContext";
import BgShell from "../components/BgShell";
import Icon from "../components/Icon";

type Order = { ref: string; name: string; email: string; method: string; total: number; items: string[] };

export default function OrderConfirmed() {
  const SITE = useSettings();
  const order = useLocation().state as Order | null;
  if (!order) return <Navigate to="/" replace />;
  return (
    <BgShell image="/images/ingleborough.jpg">
      <div className="mx-auto max-w-2xl px-5 pt-20 pb-28">
        <motion.div initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} className="glass rounded-[2rem] p-8 text-center md:p-12">
          <motion.span initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: 0.3, type: "spring" }} className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brass text-pine">
            <Icon name="check" className="h-10 w-10" />
          </motion.span>
          <h1 className="mt-6 text-4xl font-semibold text-forest">Order sent</h1>
          <p className="mt-3 text-muted">Thank you, {order.name.split(" ")[0]}. Our team will email <strong className="text-ink">{order.email}</strong> shortly to confirm and arrange payment.</p>
          <dl className="mt-8 grid gap-4 rounded-2xl bg-cream p-6 text-left text-sm sm:grid-cols-2">
            <div><dt className="text-xs uppercase tracking-wider text-muted">Reference</dt><dd className="font-semibold">{order.ref}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Payment method</dt><dd className="font-semibold">{order.method}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Caravans</dt><dd className="font-semibold">{order.items.join(", ")}</dd></div>
            <div><dt className="text-xs uppercase tracking-wider text-muted">Total</dt><dd className="font-semibold">{formatGBP(order.total)}</dd></div>
          </dl>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn-forest">Back to Home</Link>
            <a href={`tel:${telHref(SITE.phone)}`} className="btn-outline"><Icon name="phone" className="h-4 w-4" /> {SITE.phone}</a>
          </div>
        </motion.div>
      </div>
    </BgShell>
  );
}
