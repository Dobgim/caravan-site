import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { formatGBP, telHref } from "../config";
import { useSettings } from "../context/DataContext";
import { useData } from "../context/DataContext";
import { useCart } from "../context/CartContext";
import CaravanCard from "../components/CaravanCard";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import { PaymentStrip } from "../components/PaymentLogo";
import { WhatsAppLogo, waLink } from "../components/WhatsApp";
import NotFound from "./NotFound";

export default function CaravanDetail() {
  const SITE = useSettings();
  const { slug } = useParams();
  const { caravans, loading } = useData();
  const c = caravans.find((x) => x.slug === slug);
  const { add, has } = useCart();
  const [img, setImg] = useState(0);
  if (loading) return <div className="flex min-h-[70vh] items-center justify-center bg-pine"><span className="h-10 w-10 animate-spin rounded-full border-4 border-brass border-t-transparent" /></div>;
  if (!c) return <NotFound />;
  const reserved = c.status !== "available";
  const cover = c.images[Math.min(img, c.images.length - 1)] ?? "/images/swaledale.jpg";
  const specs: [string, string, string][] = [
    ["calendar", "Year", String(c.year)],
    ["bed", "Berths", String(c.berths)],
    ["ruler", "Length", c.length],
    ["scale", "MTPLM", `${c.mtplm} kg`],
    ["swap", "Axle", c.axle],
    ["shield", "Condition", c.condition],
  ];
  const others = caravans.filter((x) => x.id !== c.id).slice(0, 3);

  return (
    <>
      <section className="relative -mt-[76px] overflow-hidden bg-pine pt-32 pb-20">
        <img src={cover} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover opacity-25 blur-2xl" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <nav className="mb-5 text-xs text-white/70">
              <Link to="/" className="hover:text-brass">Home</Link> <span className="mx-1.5">/</span>
              <Link to="/caravans-for-sale" className="hover:text-brass">Caravans for Sale</Link> <span className="mx-1.5">/</span> {c.name}
            </nav>
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-black shadow-2xl">
              <AnimatePresence mode="wait">
                <motion.img key={cover} src={cover} alt={c.name} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="h-full w-full object-cover" style={{ objectPosition: img === 0 ? c.focus : undefined }} />
              </AnimatePresence>
              {c.badge && <span className="absolute top-5 left-5 rounded-full bg-brass px-3 py-1 text-xs font-semibold text-pine">{c.badge}</span>}
            </div>
            {c.images.length > 1 && (
              <div className="mt-4 flex gap-3">
                {c.images.map((src, n) => (
                  <button key={src + n} onClick={() => setImg(n)} className={`h-20 w-28 overflow-hidden rounded-xl ring-2 transition ${n === img ? "ring-brass" : "opacity-60 ring-transparent hover:opacity-100"}`}>
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.15 }} className="glass self-start rounded-[2rem] p-8 lg:mt-10">
            <p className="eyebrow">{[c.year, c.layout].filter(Boolean).join(" / ")}</p>
            <h1 className="mt-2 text-4xl font-semibold text-forest">{c.name}</h1>
            <p className="mt-4 text-muted">{c.summary}</p>
            <p className="mt-6 font-display text-5xl font-semibold text-forest">{formatGBP(c.price)}</p>
            <div className="mt-6 grid grid-cols-2 gap-3">
              {specs.map(([ic, l, v]) => (
                <div key={l} className="flex items-center gap-3 rounded-2xl bg-cream p-3">
                  <Icon name={ic} className="h-5 w-5 text-brass-2" />
                  <span><span className="block text-[11px] uppercase tracking-wider text-muted">{l}</span><span className="text-sm font-semibold">{v}</span></span>
                </div>
              ))}
            </div>
            <button disabled={reserved} onClick={() => add(c.id)} className="btn-brass mt-7 w-full py-4 text-base">
              {reserved ? (c.status === "sold" ? "Sold" : "Currently Reserved") : has(c.id) ? <><Icon name="check" className="h-4 w-4" /> Added to Basket</> : <><Icon name="bag" className="h-4 w-4" /> Add to Basket</>}
            </button>
            {SITE.phone && <a href={`tel:${telHref(SITE.phone)}`} className="btn-outline mt-3 w-full"><Icon name="phone" className="h-4 w-4" /> Call to Book a Viewing</a>}
            {SITE.whatsapp && <a href={waLink(SITE.whatsapp, `Hi, is the ${c.name} (${c.year}, ${formatGBP(c.price)}) still available? ${window.location.href}`)} target="_blank" rel="noreferrer" className="btn mt-3 w-full bg-[#25D366] text-white hover:bg-[#1ebe5b]"><WhatsAppLogo className="h-4 w-4" /> Ask on WhatsApp</a>}
            <PaymentStrip className="mt-6 justify-center" />
          </motion.div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2">
        <Reveal>
          <h2 className="text-3xl font-semibold text-forest">Key features</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {c.features.map((f) => (
              <li key={f} className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-sm"><Icon name="check" className="h-5 w-5 text-brass-2" /> {f}</li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.1} className="relative overflow-hidden rounded-[2rem] bg-forest p-10 text-white">
          <img src="/images/tewkesbury.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-15" />
          <div className="relative">
            <h2 className="text-3xl font-semibold">Included with every caravan</h2>
            <ul className="mt-6 space-y-3 text-white/85">
              {["Full habitation check", "Damp report", "Handover demonstration", "Two keys and manuals", "Aftercare support"].map((t) => (
                <li key={t} className="flex items-center gap-3"><Icon name="check" className="h-5 w-5 text-brass" /> {t}</li>
              ))}
            </ul>
          </div>
        </Reveal>
      </section>

      <section className="bg-sand/60 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <h2 className="mb-10 text-3xl font-semibold text-forest">You may also like</h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">{others.map((o, i) => <CaravanCard key={o.slug} c={o} i={i} />)}</div>
        </div>
      </section>
    </>
  );
}
