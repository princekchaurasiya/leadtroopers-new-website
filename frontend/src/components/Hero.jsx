import { motion } from "framer-motion";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { HERO } from "@/constants/testIds";
import CountUp from "./CountUp";
import { capture } from "@/lib/analytics";

const line = { hidden: { y: "110%" }, show: (i) => ({ y: "0%", transition: { delay: 0.1 + i * 0.09, duration: 0.9, ease: [0.22, 1, 0.36, 1] } }) };

const stats = [
  { v: 15000, s: "+", l: "Leads Deployed" },
  { v: 12, s: " Cr+", l: "Revenue Driven", p: "₹" },
  { v: 500, s: "+", l: "Websites Built" },
  { v: 200, s: "+", l: "Apps Deployed" },
  { v: 98, s: "%", l: "Client Retention" },
  { v: 24, s: "/7", l: "Optimization" },
];

export default function Hero() {
  return (
    <section data-testid={HERO.root} className="relative min-h-[100svh] pt-[72px] overflow-hidden bg-[#0A1628]">
      <div className="absolute inset-0 dot-grid opacity-30" aria-hidden />
      {/* Ambient light orbs — GPU-friendly replacement for 3D scene */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div className="absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full opacity-40 blur-[120px]" style={{ background: "radial-gradient(circle at center, #F5A623 0%, transparent 70%)" }} />
        <div className="absolute top-1/3 -right-40 h-[600px] w-[600px] rounded-full opacity-35 blur-[140px]" style={{ background: "radial-gradient(circle at center, #00D4AA 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 left-1/3 h-[420px] w-[420px] rounded-full opacity-25 blur-[110px]" style={{ background: "radial-gradient(circle at center, #1E3A5F 0%, transparent 70%)" }} />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0A1628]/40 to-[#0A1628]" aria-hidden />

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 lg:px-10 pt-16 lg:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05, duration: 0.6 }}
          className="flex items-center gap-3"
        >
          <span className="inline-flex h-2 w-2 rounded-full bg-[#00D4AA] shadow-[0_0_12px_#00D4AA]" />
          <span className="font-mono-accent text-white/70">Deploying campaigns · Mumbai · Live</span>
        </motion.div>

        <h1 className="mt-8 font-display font-black leading-[0.92] tracking-tight text-[clamp(2.6rem,6.8vw,6.8rem)]">
          {["We Don't Just Generate", "Leads. We Build", <span key="a" className="text-[#F5A623]">Digital Empires.</span>].map((ln, i) => (
            <span key={i} className="block mask-line">
              <motion.span custom={i} variants={line} initial="hidden" animate="show" className="block">
                {ln}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55, duration: 0.7 }}
          className="mt-8 max-w-2xl text-lg md:text-xl text-white/70 leading-relaxed"
        >
          Precision-targeted lead generation, high-converting websites, powerful apps, and domination-level SEO for businesses across every industry.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.7 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Link
            to="/contact"
            data-testid={HERO.primaryCta}
            onClick={() => capture("hero_cta_click", { cta: "start_your_campaign" })}
            className="btn-magnetic group inline-flex items-center gap-3 rounded-full bg-[#F5A623] px-7 py-4 text-[15px] font-semibold text-[#0A1628] hover:bg-[#FFB800]"
          >
            Start Your Campaign
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <a
            href="#results"
            data-testid={HERO.secondaryCta}
            className="group inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-4 text-[15px] font-medium text-white/90 hover:border-white/60 hover:bg-white/5"
          >
            See Our Results
            <ChevronDown className="h-4 w-4" />
          </a>
          <div className="hidden md:flex items-center gap-3 pl-4">
            <div className="flex -space-x-2">
              {[0,1,2,3].map((i) => (
                <div key={i} className="h-8 w-8 rounded-full border-2 border-[#0A1628]" style={{ background: ["#F5A623","#00D4AA","#1E3A5F","#FFB800"][i] }} />
              ))}
            </div>
            <div className="text-xs text-white/60"><b className="text-white">200+ brands</b> · already deploying</div>
          </div>
        </motion.div>

        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.9 } } }}
          className="mt-16 lg:mt-24 grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4"
        >
          {stats.map((s, i) => (
            <motion.div
              key={i}
              variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.6 } } }}
              className="glass rounded-2xl p-5 lg:p-6"
            >
              <div className="font-display text-3xl lg:text-5xl font-black">
                <CountUp value={s.v} prefix={s.p || ""} suffix={s.s} />
              </div>
              <div className="mt-2 font-mono-accent text-white/60">{s.l}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      <div className="absolute inset-x-0 bottom-6 z-10 flex justify-center">
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 2.4 }}
          className="font-mono-accent text-white/50"
        >Scroll · Deploy</motion.div>
      </div>
    </section>
  );
}
