import credits from "../data/credits.json";
import PageHero from "../components/PageHero";

export default function Credits() {
  return (
    <>
      <PageHero title="Photo Credits" image="/images/swaledale.jpg" />
      <section className="mx-auto max-w-4xl px-5 py-16">
        <p className="mb-8 text-muted">Photos from Wikimedia Commons, used under the licences shown.</p>
        <ul className="divide-y divide-forest/10 rounded-3xl bg-white px-6 text-sm">
          {credits.map((c) => (
            <li key={c.image} className="flex flex-wrap justify-between gap-2 py-4">
              <span className="font-semibold text-forest">{c.image}</span>
              <span className="text-muted">{c.author} / <a href={c.source} target="_blank" rel="noreferrer" className="underline hover:text-brass-2">{c.license}</a></span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
