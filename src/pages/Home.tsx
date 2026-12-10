import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { services } from "../data/content";
import { useData } from "../context/DataContext";
import CaravanCard from "../components/CaravanCard";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import SectionTitle from "../components/SectionTitle";
import Stars from "../components/Stars";

const slides = [
  { img: "/images/ingleborough.jpg", kicker: "Used touring caravans", title: "Your next adventure starts here" },
  { img: "/images/quasar3.jpg", kicker: "Hand-checked stock", title: "Quality caravans, honest prices" },
  { img: "/images/sennen.jpg", kicker: "Delivered nationwide", title: "From our forecourt to the coast" },
];

function Hero() {
  const [i, setI] = useState(0);
  const nav = useNavigate();
  const [berths, setBerths] = useState("");
  const [max, setMax] = useState("");
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, []);
  const s = slides[i];
  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (berths) q.set("berths", berths);
    if (max) q.set("max", max);
    nav(`/caravans-for-sale?${q}`);
  };
  return (
    <section className="relative -mt-[76px] flex min-h-[100svh] items-center overflow-hidden bg-pine text-white">
      <AnimatePresence mode="sync">
        <motion.div key={s.img} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.4 }}>
          <img src={s.img} alt="" className="kenburns h-full w-full object-cover" />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-r from-pine/90 via-pine/55 to-pine/10" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-pine/80 to-transparent" />

      <div className="relative mx-auto w-full max-w-7xl px-5 pt-32 pb-24">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
            <p className="eyebrow mb-5">{s.kicker}</p>
            <h1 className="max-w-3xl text-5xl leading-[1.05] font-semibold md:text-7xl">{s.title}</h1>
          </motion.div>
        </AnimatePresence>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }} className="mt-6 max-w-lg text-lg text-white/80">
          Damp tested, serviced and ready to tow.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="mt-9 flex flex-wrap gap-3">
          <Link to="/caravans-for-sale" className="btn-brass">Browse Caravans <Icon name="arrow" className="h-4 w-4" /></Link>
          <Link to="/sell-your-caravan" className="btn-ghost">Sell Your Caravan</Link>
        </motion.div>

        <motion.form onSubmit={search} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="glass mt-14 grid max-w-3xl gap-3 rounded-3xl p-3 text-ink sm:grid-cols-[1fr_1fr_auto]">
          <select value={berths} onChange={(e) => setBerths(e.target.value)} className="field border-0">
            <option value="">Any berths</option>
            {[2, 3, 4, 5].map((b) => <option key={b} value={b}>{b}+ berth</option>)}
          </select>
          <select value={max} onChange={(e) => setMax(e.target.value)} className="field border-0">
            <option value="">Any price</option>
            {[5000, 7500, 10000, 15000, 20000].map((p) => <option key={p} value={p}>Up to &pound;{p.toLocaleString("en-GB")}</option>)}
          </select>
          <button className="btn-forest py-3.5"><Icon name="search" className="h-4 w-4" /> Search</button>
        </motion.form>
      </div>

      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((_, n) => (
          <button key={n} onClick={() => setI(n)} aria-label={`Slide ${n + 1}`} className={`h-1.5 rounded-full transition-all duration-500 ${n === i ? "w-10 bg-brass" : "w-4 bg-white/40"}`} />
        ))}
      </div>
    </section>
  );
}

function Stats() {
  const stats = [
    ["shield", "Damp tested", "Every caravan"],
    ["truck", "UK delivery", "Mainland nationwide"],
    ["swap", "Part exchange", "Welcome"],
    ["key", "Full handover", "On collection"],
  ];
  return (
    <section className="relative z-10 mx-auto -mt-1 max-w-7xl px-5">
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-forest/10 shadow-xl md:grid-cols-4">
        {stats.map(([ic, t, s], n) => (
          <Reveal key={t} delay={n * 0.08} className="flex items-center gap-4 bg-white p-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sand text-forest"><Icon name={ic} className="h-6 w-6" /></span>
            <span><span className="block font-semibold text-forest">{t}</span><span className="text-sm text-muted">{s}</span></span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function WhyUs() {
  const { reviews } = useData();
  const avg = reviews.length ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1) : "";
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  return (
    <section ref={ref} className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-28 lg:grid-cols-2">
      <div className="relative">
        <div className="aspect-[4/5] overflow-hidden rounded-[2rem]">
          <motion.img style={{ y, scale: 1.18 }} src="/images/kampa.jpg" alt="Touring caravan with awning" className="h-full w-full object-cover" />
        </div>
        {avg && <Reveal delay={0.2} className="absolute right-4 -bottom-8 w-56 rounded-3xl bg-forest p-6 text-white shadow-2xl md:-right-10">
          <p className="font-display text-5xl font-semibold text-brass">{avg}</p>
          <Stars n={5} />
          <p className="mt-2 text-sm text-white/75">Average customer rating</p>
        </Reveal>}
      </div>
      <div>
        <SectionTitle eyebrow="Why choose us" title="Buy with total confidence" sub="Every caravan is inspected before it reaches our forecourt." />
        <ul className="space-y-5">
          {[
            ["Habitation checked", "Gas, electrics and water tested."],
            ["Honest descriptions", "Clear photos. No hidden faults."],
            ["View before you pay", "Visit, inspect and take your time."],
            ["Aftercare included", "We are a phone call away."],
          ].map(([t, s], n) => (
            <Reveal key={t} delay={n * 0.08} className="flex gap-4">
              <span className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brass/15 text-brass-2"><Icon name="check" className="h-4 w-4" /></span>
              <span><span className="block text-lg font-semibold text-forest">{t}</span><span className="text-muted">{s}</span></span>
            </Reveal>
          ))}
        </ul>
        <Reveal delay={0.3}><Link to="/about-us" className="btn-forest mt-10">Our Story <Icon name="arrow" className="h-4 w-4" /></Link></Reveal>
      </div>
    </section>
  );
}

function Featured() {
  const { caravans } = useData();
  if (!caravans.length) return null;
  return (
    <section className="bg-sand/60 py-28">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionTitle eyebrow="In stock now" title="Featured caravans" />
          <Reveal className="mb-12"><Link to="/caravans-for-sale" className="btn-outline">View All Stock <Icon name="arrow" className="h-4 w-4" /></Link></Reveal>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {caravans.slice(0, 6).map((c, i) => <CaravanCard key={c.id} c={c} i={i} />)}
        </div>
      </div>
    </section>
  );
}

function ServicesStrip() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-28">
      <SectionTitle eyebrow="What we do" title="More than a forecourt" center />
      <div className="grid gap-6 md:grid-cols-3">
        {services.slice(0, 3).map((s, i) => (
          <Reveal key={s.key} delay={i * 0.1}>
            <Link to="/services" className="group relative block aspect-[3/4] overflow-hidden rounded-[2rem]">
              <img src={s.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-1000 group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-pine via-pine/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-8 text-white">
                <h3 className="text-3xl font-semibold">{s.title}</h3>
                <p className="mt-2 max-h-0 overflow-hidden text-white/80 transition-all duration-500 group-hover:max-h-24">{s.text}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brass">Learn more <Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" /></span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function SellBanner() {
  return (
    <section className="relative overflow-hidden py-36 text-white">
      <div className="absolute inset-0 bg-fixed bg-cover bg-center" style={{ backgroundImage: "url(/images/swaledale.jpg)" }} />
      <div className="absolute inset-0 bg-pine/70" />
      <div className="relative mx-auto max-w-3xl px-5 text-center">
        <Reveal><p className="eyebrow mb-4">We buy caravans</p></Reveal>
        <Reveal delay={0.1}><h2 className="text-4xl font-semibold md:text-6xl">Selling your caravan? Get a quick quote.</h2></Reveal>
        <Reveal delay={0.2}><p className="mx-auto mt-5 max-w-lg text-white/80">Fair valuations, fast payment, collection arranged.</p></Reveal>
        <Reveal delay={0.3}><Link to="/sell-your-caravan" className="btn-brass mt-9">Get a Valuation</Link></Reveal>
      </div>
    </section>
  );
}

function ReviewsSlider() {
  const { reviews } = useData();
  const [i, setI] = useState(0);
  useEffect(() => {
    if (!reviews.length) return;
    const t = setInterval(() => setI((n) => (n + 1) % reviews.length), 5000);
    return () => clearInterval(t);
  }, [reviews.length]);
  const r = reviews[i % Math.max(reviews.length, 1)];
  if (!r) return null;
  return (
    <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-28 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <SectionTitle eyebrow="Reviews" title="What our customers say" />
        <div className="flex gap-3">
          <button onClick={() => setI((i - 1 + reviews.length) % reviews.length)} className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/20 text-forest hover:bg-forest hover:text-white" aria-label="Previous review"><Icon name="back" /></button>
          <button onClick={() => setI((i + 1) % reviews.length)} className="flex h-12 w-12 items-center justify-center rounded-full border border-forest/20 text-forest hover:bg-forest hover:text-white" aria-label="Next review"><Icon name="arrow" /></button>
          <Link to="/reviews" className="btn-outline ml-2">All Reviews</Link>
        </div>
      </div>
      <div className="relative overflow-hidden rounded-[2rem] bg-forest p-10 text-white md:p-14">
        <img src="/images/tintagel.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-15" />
        <Icon name="quote" className="relative h-12 w-12 text-brass" />
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.5 }} className="relative">
            <p className="mt-6 font-display text-2xl leading-snug md:text-3xl">{r.text}</p>
            <div className="mt-8 flex items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brass font-semibold text-pine">{r.name[0]}</span>
              <span><span className="block font-semibold">{r.name}</span><span className="text-sm text-white/60">{r.town}</span></span>
              <span className="ml-auto"><Stars n={r.rating} /></span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

function GalleryMarquee() {
  const { gallery } = useData();
  const imgs = gallery.slice(0, 8);
  if (imgs.length < 3) return null;
  return (
    <section className="overflow-hidden bg-pine py-16">
      <div className="marquee flex w-max gap-5">
        {[...imgs, ...imgs].map((g, n) => (
          <Link to="/gallery" key={n} className="h-56 w-80 shrink-0 overflow-hidden rounded-2xl">
            <img src={g.src} alt={g.caption} loading="lazy" className="h-full w-full object-cover opacity-80 transition duration-500 hover:scale-105 hover:opacity-100" />
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <div className="pt-10"><Stats /></div>
      <WhyUs />
      <Featured />
      <ServicesStrip />
      <SellBanner />
      <ReviewsSlider />
      <GalleryMarquee />
    </>
  );
}
