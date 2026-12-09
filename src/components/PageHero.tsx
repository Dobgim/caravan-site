import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function PageHero({ title, eyebrow, image, sub, crumb }: { title: string; eyebrow?: string; image: string; sub?: string; crumb?: string }) {
  return (
    <section className="relative -mt-[76px] flex min-h-[56vh] items-end overflow-hidden bg-pine pt-40 pb-14 text-white">
      <img src={image} alt="" className="kenburns absolute inset-0 h-full w-full object-cover opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-t from-pine via-pine/50 to-pine/20" />
      <div className="relative mx-auto w-full max-w-7xl px-5">
        <motion.nav initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mb-4 text-xs text-white/70">
          <Link to="/" className="hover:text-brass">Home</Link> <span className="mx-1.5">/</span> {crumb ?? title}
        </motion.nav>
        {eyebrow && (
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="eyebrow mb-3">
            {eyebrow}
          </motion.p>
        )}
        <motion.h1 initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
          {title}
        </motion.h1>
        {sub && (
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-4 max-w-xl text-white/80">
            {sub}
          </motion.p>
        )}
      </div>
    </section>
  );
}
