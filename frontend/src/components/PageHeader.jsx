import { motion } from "framer-motion";

export default function PageHeader({ chapter, title, sub, kicker }) {
  return (
    <section className="relative pt-[136px] lg:pt-[160px] pb-16 border-b border-white/10">
      <div className="absolute inset-0 dot-grid opacity-20" aria-hidden />
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 relative">
        {kicker && <div className="font-mono-accent text-[#F5A623]">{kicker}</div>}
        {chapter && <div className="font-mono-accent text-white/50">Chapter · {chapter}</div>}
        <motion.h1
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 font-display font-black leading-[0.95] tracking-tight text-[clamp(2.4rem,6vw,5.6rem)] text-balance"
        >{title}</motion.h1>
        {sub && (
          <motion.p
            initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7 }}
            className="mt-6 max-w-2xl text-white/70 text-lg leading-relaxed"
          >{sub}</motion.p>
        )}
      </div>
    </section>
  );
}
