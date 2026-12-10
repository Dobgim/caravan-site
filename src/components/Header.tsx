import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { telHref } from "../config";
import { useSettings } from "../context/DataContext";
import { useCart } from "../context/CartContext";
import Icon from "./Icon";
import { WhatsAppLogo, waLink } from "./WhatsApp";

export const NAV = [
  { to: "/", label: "Home" },
  { to: "/caravans-for-sale", label: "Caravans for Sale" },
  { to: "/services", label: "Services" },
  { to: "/sell-your-caravan", label: "Sell Your Caravan" },
  { to: "/gallery", label: "Gallery" },
  { to: "/reviews", label: "Reviews" },
  { to: "/about-us", label: "About Us" },
  { to: "/contact-us", label: "Contact Us" },
];

export function Logo({ light = true }: { light?: boolean }) {
  const SITE = useSettings();
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label={`${SITE.name} home`}>
      <img src="/favicon.svg" alt="" className="h-10 w-10" />
      <span className={`leading-none ${light ? "text-white" : "text-forest"}`}>
        <span className="block font-display text-xl font-semibold">Affordable</span>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.3em] text-brass">Caravans UK</span>
      </span>
    </Link>
  );
}

export default function Header() {
  const SITE = useSettings();
  const { items, setDrawerOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <div className="hidden bg-pine text-xs text-white/75 md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-2">
          <span className="flex min-w-0 items-center gap-2 truncate"><Icon name="truck" className="h-4 w-4 shrink-0 text-brass" /> <span className="truncate">{SITE.deliveryNote}</span></span>
          <div className="flex shrink-0 items-center gap-6">
            {SITE.phone && <a href={`tel:${telHref(SITE.phone)}`} className="flex items-center gap-1.5 hover:text-brass"><Icon name="phone" className="h-3.5 w-3.5" /> {SITE.phone}</a>}
            {SITE.whatsapp && <a href={waLink(SITE.whatsapp)} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-brass"><WhatsAppLogo className="h-3.5 w-3.5" /> {SITE.whatsapp}</a>}
            <a href={`mailto:${SITE.orderEmail}`} className="hidden items-center gap-1.5 hover:text-brass xl:flex"><Icon name="mail" className="h-3.5 w-3.5" /> {SITE.orderEmail}</a>
          </div>
        </div>
      </div>
      <header className={`sticky top-0 z-50 transition-all duration-500 ${scrolled ? "bg-pine/95 shadow-xl backdrop-blur-md" : "bg-pine/40 backdrop-blur-sm"}`}>
        <div className={`mx-auto flex max-w-7xl items-center justify-between px-5 transition-all duration-500 ${scrolled ? "py-3" : "py-4"}`}>
          <Logo />
          <nav className="hidden items-center gap-1 xl:flex">
            {NAV.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.to === "/"} className={({ isActive }) => `group relative px-3 py-2 text-sm font-medium transition ${isActive ? "text-brass" : "text-white/85 hover:text-white"}`}>
                {({ isActive }) => (
                  <>
                    {n.label}
                    <span className={`absolute inset-x-3 -bottom-0.5 h-px origin-left bg-brass transition-transform duration-300 ${isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
                  </>
                )}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button onClick={() => setDrawerOpen(true)} className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white transition hover:bg-white hover:text-forest" aria-label="Open basket">
              <Icon name="bag" />
              <AnimatePresence>
                {items.length > 0 && (
                  <motion.span key={items.length} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-brass text-[11px] font-bold text-pine">
                    {items.length}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button onClick={() => setOpen(true)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white xl:hidden" aria-label="Open menu">
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[60] bg-pine xl:hidden" initial={{ clipPath: "circle(0% at 95% 4%)" }} animate={{ clipPath: "circle(150% at 95% 4%)" }} exit={{ clipPath: "circle(0% at 95% 4%)" }} transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}>
            <img src="/images/ingleborough.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-15" />
            <div className="relative flex items-center justify-between px-5 py-4">
              <Logo />
              <button onClick={() => setOpen(false)} className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 text-white" aria-label="Close menu"><Icon name="close" /></button>
            </div>
            <nav className="relative mt-6 flex flex-col px-8">
              {NAV.map((n, i) => (
                <motion.div key={n.to} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.05 }}>
                  <NavLink to={n.to} end={n.to === "/"} className={({ isActive }) => `block border-b border-white/10 py-3.5 font-display text-2xl ${isActive ? "text-brass" : "text-white"}`}>
                    {n.label}
                  </NavLink>
                </motion.div>
              ))}
              {SITE.phone && <a href={`tel:${telHref(SITE.phone)}`} className="mt-8 flex items-center gap-2 text-white/80"><Icon name="phone" className="h-4 w-4 text-brass" /> {SITE.phone}</a>}
              {SITE.whatsapp && <a href={waLink(SITE.whatsapp)} target="_blank" rel="noreferrer" className={`${SITE.phone ? "mt-3" : "mt-8"} flex items-center gap-2 text-white/80`}><WhatsAppLogo className="h-4 w-4 text-[#25D366]" /> WhatsApp {SITE.whatsapp}</a>}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
