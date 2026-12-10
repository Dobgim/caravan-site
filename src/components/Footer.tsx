import { Link } from "react-router-dom";
import { telHref } from "../config";
import { useSettings } from "../context/DataContext";
import { Logo, NAV } from "./Header";
import Icon from "./Icon";
import { PaymentStrip } from "./PaymentLogo";
import { WhatsAppLogo, waLink } from "./WhatsApp";

export default function Footer() {
  const SITE = useSettings();
  return (
    <footer className="relative overflow-hidden bg-pine text-white/75">
      <img src="/images/dales-nov.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-10" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-5 max-w-xs text-sm">Hand-picked used touring caravans, checked and ready for the road.</p>
          <PaymentStrip className="mt-6" />
        </div>
        <div>
          <h4 className="mb-4 text-lg text-white">Explore</h4>
          <ul className="space-y-2 text-sm">
            {NAV.map((n) => (
              <li key={n.to}><Link to={n.to} className="hover:text-brass">{n.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-lg text-white">{SITE.address.length ? "Visit Us" : "Opening Hours"}</h4>
          {SITE.address.length > 0 && <p className="mb-4 flex gap-2 text-sm"><Icon name="pin" className="h-5 w-5 shrink-0 text-brass" /><span>{SITE.address.join(", ")}</span></p>}
          <ul className="space-y-1 text-sm">
            {SITE.hours.map(([d, h]) => (
              <li key={d} className="flex justify-between gap-4"><span>{d}</span><span>{h}</span></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="mb-4 text-lg text-white">Get in Touch</h4>
          {SITE.phone && <a href={`tel:${telHref(SITE.phone)}`} className="mb-2 flex items-center gap-2 text-sm hover:text-brass"><Icon name="phone" className="h-4 w-4 text-brass" /> {SITE.phone}</a>}
          {SITE.whatsapp && <a href={waLink(SITE.whatsapp)} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm hover:text-brass"><WhatsAppLogo className="h-4 w-4 text-[#25D366]" /> {SITE.whatsapp}</a>}
          <a href={`mailto:${SITE.orderEmail}`} className="mt-2 flex items-center gap-2 text-sm break-all hover:text-brass"><Icon name="mail" className="h-4 w-4 shrink-0 text-brass" /> {SITE.orderEmail}</a>
          <Link to="/contact-us" className="btn-brass mt-6">Book a Viewing</Link>
        </div>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-5 py-5 text-xs md:flex-row">
          <span>&copy; {new Date().getFullYear()} {SITE.name}. {SITE.companyNo}</span>
          <Link to="/photo-credits" className="hover:text-brass">Photo credits</Link>
        </div>
      </div>
    </footer>
  );
}
