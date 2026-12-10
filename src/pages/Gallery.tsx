import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useData } from "../context/DataContext";
import PageHero from "../components/PageHero";
import Icon from "../components/Icon";


export default function Gallery() {
  const { gallery } = useData();
  const tags = ["All", ...Array.from(new Set(gallery.map((g) => g.tag).filter(Boolean)))];
  const [tag, setTag] = useState("All");
  const [open, setOpen] = useState<number | null>(null);
  const list = gallery.filter((g) => tag === "All" || g.tag === tag);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (open === null) return;
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((open + 1) % list.length);
      if (e.key === "ArrowLeft") setOpen((open - 1 + list.length) % list.length);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, list.length]);

  return (
    <>
      <PageHero title="Gallery" eyebrow="Life on the road" image="/images/sennen.jpg" sub="Our stock, our customers' pitches and the places they tow to." />
      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="mb-10 flex flex-wrap justify-center gap-2">
          {tags.map((t) => (
            <button key={t} onClick={() => setTag(t)} className={`relative rounded-full px-5 py-2.5 text-sm font-semibold transition ${tag === t ? "text-cream" : "text-forest hover:bg-sand"}`}>
              {tag === t && <motion.span layoutId="gtab" className="absolute inset-0 rounded-full bg-forest" />}
              <span className="relative">{t}</span>
            </button>
          ))}
        </div>
        <motion.div layout className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          <AnimatePresence>
            {list.map((g, n) => (
              <motion.button layout key={g.id} onClick={() => setOpen(n)} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4 }} className="group relative mb-5 block w-full overflow-hidden rounded-3xl break-inside-avoid">
                <img src={g.src} alt={g.caption} loading="lazy" className={`w-full object-cover transition duration-700 group-hover:scale-105 ${n % 3 === 0 ? "aspect-[3/4]" : "aspect-[4/3]"}`} />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-pine/80 to-transparent p-5 opacity-0 transition duration-500 group-hover:opacity-100">
                  <span className="text-left"><span className="block text-xs uppercase tracking-wider text-brass">{g.tag}</span><span className="font-display text-xl text-white">{g.caption}</span></span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      <AnimatePresence>
        {open !== null && list[open] && (
          <motion.div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)}>
            <motion.img key={list[open].src} src={list[open].src} alt={list[open].caption} initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-h-[85vh] max-w-full rounded-2xl" onClick={(e) => e.stopPropagation()} />
            <button className="absolute top-5 right-5 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white" aria-label="Close"><Icon name="close" /></button>
            <button onClick={(e) => { e.stopPropagation(); setOpen((open - 1 + list.length) % list.length); }} className="absolute left-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white" aria-label="Previous"><Icon name="back" /></button>
            <button onClick={(e) => { e.stopPropagation(); setOpen((open + 1) % list.length); }} className="absolute right-4 flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-white" aria-label="Next"><Icon name="arrow" /></button>
            <p className="absolute bottom-6 font-display text-xl text-white">{list[open].caption}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
