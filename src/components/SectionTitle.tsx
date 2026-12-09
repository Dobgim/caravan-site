import Reveal from "./Reveal";

export default function SectionTitle({ eyebrow, title, sub, light = false, center = false }: { eyebrow: string; title: string; sub?: string; light?: boolean; center?: boolean }) {
  return (
    <Reveal className={`mb-12 ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      <p className="eyebrow mb-3">{eyebrow}</p>
      <h2 className={`text-3xl font-semibold leading-tight md:text-5xl ${light ? "text-white" : "text-forest"}`}>{title}</h2>
      {sub && <p className={`mt-4 ${light ? "text-white/75" : "text-muted"}`}>{sub}</p>}
    </Reveal>
  );
}
