import { useData } from "../context/DataContext";
import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Stars from "../components/Stars";
import Icon from "../components/Icon";
import EnquiryForm from "../components/EnquiryForm";

export default function Reviews() {
  const { reviews } = useData();
  const avg = reviews.length ? (reviews.reduce((n, r) => n + r.rating, 0) / reviews.length).toFixed(1) : "";
  return (
    <>
      <PageHero title="Customer Reviews" eyebrow="Kind words" image="/images/tintagel.jpg" sub="Real feedback from caravanners across the UK." />
      <section className="mx-auto max-w-7xl px-5 py-20">
        {reviews.length === 0 && <p className="py-10 text-center font-display text-2xl text-forest">Be the first to leave a review.</p>}
        {avg && <Reveal className="mb-14 flex flex-wrap items-center justify-center gap-6 rounded-[2rem] bg-forest p-8 text-white">
          <span className="font-display text-6xl font-semibold text-brass">{avg}</span>
          <span><Stars n={Math.round(Number(avg))} className="h-6 w-6" /><span className="mt-1 block text-white/70">Based on {reviews.length} reviews</span></span>
        </Reveal>}
        <div className="columns-1 gap-6 md:columns-2 lg:columns-3">
          {reviews.map((r, i) => (
            <Reveal key={r.id} delay={(i % 3) * 0.08} className="mb-6 break-inside-avoid rounded-3xl bg-white p-8 shadow-sm ring-1 ring-forest/5">
              <Icon name="quote" className="h-8 w-8 text-brass" />
              <p className="mt-4 font-display text-xl leading-snug text-forest">{r.text}</p>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sand font-semibold text-forest">{r.name[0]}</span>
                <span className="flex-1"><span className="block font-semibold">{r.name}</span><span className="text-xs text-muted">{r.town}</span></span>
                <Stars n={r.rating} />
              </div>
            </Reveal>
          ))}
        </div>
      </section>
      <section className="relative overflow-hidden py-24">
        <img src="/images/dales-nov.jpg" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-pine/80" />
        <div className="relative mx-auto max-w-2xl px-5">
          <Reveal className="glass rounded-[2rem] p-8 md:p-10">
            <h2 className="mb-6 text-3xl font-semibold text-forest">Leave a review</h2>
            <EnquiryForm
              kind="Review"
              subject="New customer review"
              button="Submit Review"
              fields={[
                { name: "Name", label: "Name", required: true },
                { name: "Town", label: "Town", required: true },
                { name: "Rating", label: "Rating", options: ["5", "4", "3", "2", "1"], required: true, wide: true },
                { name: "Review", label: "Your review", textarea: true, required: true },
              ]}
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
