import { telHref } from "../config";
import { useSettings } from "../context/DataContext";
import { useData } from "../context/DataContext";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Icon from "../components/Icon";
import EnquiryForm from "../components/EnquiryForm";
import { WhatsAppLogo, waLink } from "../components/WhatsApp";

export default function Contact() {
  const SITE = useSettings();
  const { caravans } = useData();
  const cards = [
    ...(SITE.phone ? [["phone", "Call us", SITE.phone, `tel:${telHref(SITE.phone)}`]] : []),
    ...(SITE.whatsapp ? [["whatsapp", "WhatsApp us", SITE.whatsapp, waLink(SITE.whatsapp, `Hi ${SITE.name}, I have a question.`)]] : []),
    ["mail", "Email us", SITE.orderEmail, `mailto:${SITE.orderEmail}`],
    ...(SITE.address.length ? [["pin", "Visit us", SITE.address.join(", "), `https://maps.google.com/?q=${encodeURIComponent(SITE.address.join(", "))}`]] : []),
  ];
  return (
    <>
      <PageHero title="Contact Us" eyebrow="Get in touch" image="/images/holidaypark.jpg" sub="Book a viewing or ask us anything." />
      <section className={`mx-auto -mt-16 grid max-w-7xl gap-5 px-5 md:grid-cols-2 [&>*]:min-w-0 ${cards.length > 3 ? "lg:grid-cols-4" : cards.length === 3 ? "lg:grid-cols-3" : ""}`}>
        {cards.map(([ic, t, v, href], i) => (
          <Reveal key={t} delay={i * 0.1}>
            <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="relative z-10 flex items-center gap-4 rounded-3xl bg-white p-6 shadow-xl transition hover:-translate-y-1">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${ic === "whatsapp" ? "bg-[#25D366] text-white" : "bg-forest text-brass"}`}>{ic === "whatsapp" ? <WhatsAppLogo className="h-6 w-6" /> : <Icon name={ic} />}</span>
              <span className="min-w-0"><span className="block text-xs uppercase tracking-wider text-muted">{t}</span><span className="block truncate font-semibold text-forest">{v}</span></span>
            </a>
          </Reveal>
        ))}
      </section>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1.3fr_1fr]">
        <Reveal className="rounded-[2rem] bg-white p-8 shadow-sm md:p-10">
          <h2 className="mb-8 text-3xl font-semibold text-forest">Send us a message</h2>
          <EnquiryForm
            kind="Contact"
            subject="Website enquiry"
            button="Send Message"
            fields={[
              { name: "Full name", label: "Full name", required: true },
              { name: "Email", label: "Email", type: "email", required: true },
              { name: "Phone", label: "Phone", type: "tel" },
              { name: "Caravan", label: "Caravan of interest", options: ["General enquiry", ...caravans.map((c) => c.name)] },
              { name: "Message", label: "Message", textarea: true, required: true },
            ]}
          />
        </Reveal>
        <Reveal delay={0.15} className="flex flex-col gap-6">
          <div className="relative overflow-hidden rounded-[2rem] bg-forest p-8 text-white">
            <img src="/images/camelford.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-15" />
            <div className="relative">
              <h3 className="flex items-center gap-2 text-2xl font-semibold"><Icon name="clock" className="h-6 w-6 text-brass" /> Opening hours</h3>
              <ul className="mt-5 space-y-2">
                {SITE.hours.map(([d, h]) => <li key={d} className="flex justify-between border-b border-white/10 pb-2"><span className="text-white/75">{d}</span><span>{h}</span></li>)}
              </ul>
            </div>
          </div>
          {SITE.address.length > 0 && <iframe title="Map" className="min-h-72 flex-1 rounded-[2rem] border-0" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&z=10&output=embed`} />}
        </Reveal>
      </section>
    </>
  );
}
