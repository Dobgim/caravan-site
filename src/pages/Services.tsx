import { Link } from "react-router-dom";
import { services } from "../data/content";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Icon from "../components/Icon";
import SectionTitle from "../components/SectionTitle";

const icons: Record<string, string> = { px: "swap", buy: "pound", delivery: "truck", hab: "shield", service: "wrench", storage: "lock" };

export default function Services() {
  return (
    <>
      <PageHero title="Our Services" eyebrow="What we offer" image="/images/tewkesbury.jpg" sub="Everything you need, from first viewing to years of touring." />
      <section className="mx-auto max-w-7xl space-y-24 px-5 py-24">
        {services.map((s, i) => (
          <div key={s.key} className={`grid items-center gap-12 lg:grid-cols-2 ${i % 2 ? "lg:[&>*:first-child]:order-2" : ""}`}>
            <Reveal className="group overflow-hidden rounded-[2rem]">
              <img src={s.image} alt={s.title} loading="lazy" className="aspect-[16/11] w-full object-cover transition duration-1000 group-hover:scale-105" />
            </Reveal>
            <Reveal delay={0.15}>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest text-brass"><Icon name={icons[s.key]} className="h-7 w-7" /></span>
              <p className="eyebrow mt-6">0{i + 1}</p>
              <h2 className="mt-2 text-4xl font-semibold text-forest">{s.title}</h2>
              <p className="mt-4 max-w-md text-lg text-muted">{s.text}</p>
              <Link to={s.key === "buy" || s.key === "px" ? "/sell-your-caravan" : "/contact-us"} className="btn-outline mt-8">Enquire <Icon name="arrow" className="h-4 w-4" /></Link>
            </Reveal>
          </div>
        ))}
      </section>
      <section className="bg-forest py-24 text-white">
        <div className="mx-auto max-w-7xl px-5">
          <SectionTitle eyebrow="How it works" title="Buying made simple" light center />
          <div className="grid gap-6 md:grid-cols-4">
            {[["search", "Choose", "Browse stock online"], ["bag", "Reserve", "Add to basket and send"], ["phone", "Confirm", "We call to arrange payment"], ["key", "Collect", "Handover or delivery"]].map(([ic, t, s], n) => (
              <Reveal key={t} delay={n * 0.1} className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brass text-pine"><Icon name={ic} className="h-6 w-6" /></span>
                <h3 className="mt-5 text-2xl font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-white/70">{s}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
