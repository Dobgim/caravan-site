import PageHero from "../components/PageHero";
import Reveal from "../components/Reveal";
import Icon from "../components/Icon";
import EnquiryForm from "../components/EnquiryForm";

export default function SellYourCaravan() {
  return (
    <>
      <PageHero title="Sell Your Caravan" eyebrow="We buy caravans" image="/images/swaledale.jpg" sub="A fair price, paid quickly. Part exchange welcome." />
      <section className="relative overflow-hidden py-24">
        <img src="/images/commonswood.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-10" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_1.3fr]">
          <Reveal>
            <h2 className="text-4xl font-semibold text-forest">Three easy steps</h2>
            <ol className="mt-8 space-y-6">
              {[["Tell us about it", "Make, model, year and condition."], ["Get your valuation", "Usually within one working day."], ["Get paid", "Bank transfer on collection."]].map(([t, s], n) => (
                <li key={t} className="flex gap-5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-forest font-display text-xl text-brass">{n + 1}</span>
                  <span><span className="block text-xl font-semibold text-forest">{t}</span><span className="text-muted">{s}</span></span>
                </li>
              ))}
            </ol>
            <div className="mt-10 overflow-hidden rounded-[2rem]"><img src="/images/pageant-westbay.jpg" alt="" className="aspect-video w-full object-cover" /></div>
          </Reveal>
          <Reveal delay={0.15} className="rounded-[2rem] bg-white p-8 shadow-xl md:p-10">
            <p className="eyebrow flex items-center gap-2"><Icon name="pound" className="h-4 w-4" /> Free valuation</p>
            <h2 className="mt-2 mb-8 text-3xl font-semibold text-forest">Your caravan details</h2>
            <EnquiryForm
              kind="Valuation"
              subject="Caravan valuation request"
              button="Request My Valuation"
              fields={[
                { name: "Full name", label: "Full name", required: true },
                { name: "Email", label: "Email", type: "email", required: true },
                { name: "Phone", label: "Phone", type: "tel", required: true },
                { name: "Postcode", label: "Postcode", required: true },
                { name: "Make and model", label: "Make and model", required: true },
                { name: "Year", label: "Year", type: "number", required: true },
                { name: "Berths", label: "Berths", options: ["2", "3", "4", "5", "6"] },
                { name: "Purpose", label: "I want to", options: ["Sell outright", "Part exchange"] },
                { name: "Condition notes", label: "Condition and extras", textarea: true },
              ]}
            />
          </Reveal>
        </div>
      </section>
    </>
  );
}
