import { Link } from "react-router-dom";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Icon from "../components/Icon";
import SectionTitle from "../components/SectionTitle";

export default function About() {
  return (
    <>
      <PageHero title="About Us" eyebrow="Our story" image="/images/dales-nov.jpg" sub="Caravanners selling caravans to caravanners." />
      <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-24 lg:grid-cols-2">
        <Reveal>
          <div className="grid grid-cols-2 gap-4">
            <img src="/images/quasar1.jpg" alt="" className="aspect-[3/4] rounded-[2rem] object-cover" />
            <img src="/images/glamping.jpg" alt="" className="mt-12 aspect-[3/4] rounded-[2rem] object-cover" />
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="eyebrow">Family run</p>
          <h2 className="mt-3 text-4xl font-semibold text-forest md:text-5xl">Built on trust, not sales targets</h2>
          <p className="mt-5 text-lg text-muted">We tour ourselves, so we only sell caravans we would happily take away for the weekend.</p>
          <p className="mt-4 text-muted">Every van is inspected, cleaned and priced fairly. No pressure, ever.</p>
          <Link to="/caravans-for-sale" className="btn-forest mt-8">See Our Stock <Icon name="arrow" className="h-4 w-4" /></Link>
        </Reveal>
      </section>

      <section className="relative overflow-hidden py-28 text-white">
        <div className="absolute inset-0 bg-fixed bg-cover bg-center" style={{ backgroundImage: "url(/images/ingleborough.jpg)" }} />
        <div className="absolute inset-0 bg-pine/75" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-5 text-center sm:grid-cols-2 lg:grid-cols-4">
          {[["Inspected", "Every caravan"], ["Nationwide", "UK delivery"], ["Fair", "Part-exchange prices"], ["Friendly", "Aftercare support"]].map(([n, l], i) => (
            <Reveal key={l} delay={i * 0.1}>
              <p className="font-display text-4xl font-semibold text-brass xl:text-5xl">{n}</p>
              <p className="mt-2 text-white/75">{l}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24">
        <SectionTitle eyebrow="Our values" title="What we stand for" center />
        <div className="grid gap-6 md:grid-cols-3">
          {[["shield", "Honesty", "Clear descriptions and fair prices."], ["wrench", "Expertise", "Qualified checks on every van."], ["user", "People first", "Help long after you drive away."]].map(([ic, t, s], i) => (
            <Reveal key={t} delay={i * 0.1} className="group rounded-[2rem] bg-white p-10 shadow-sm transition duration-500 hover:-translate-y-2 hover:bg-forest hover:text-white hover:shadow-2xl">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sand text-forest transition group-hover:bg-brass"><Icon name={ic} className="h-7 w-7" /></span>
              <h3 className="mt-6 text-2xl font-semibold">{t}</h3>
              <p className="mt-2 text-muted transition group-hover:text-white/75">{s}</p>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
