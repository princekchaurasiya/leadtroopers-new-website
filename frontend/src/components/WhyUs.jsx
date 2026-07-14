import { motion } from "framer-motion";
import { Radar, LineChart, Eye, Rocket } from "lucide-react";

const pillars = [
  { icon: Radar, t: "Precision Targeting", d: "AI-powered audience segmentation across LinkedIn Sales Nav, Meta lookalikes, and intent signals." },
  { icon: Rocket, t: "Real-Time Optimization", d: "Live bid, creative and audience adjustments — not weekly reports, hourly decisions." },
  { icon: Eye, t: "Transparent Reporting", d: "24/7 dashboard access. Every rupee tracked. Every metric explained in plain English." },
  { icon: LineChart, t: "ROI-Focused", d: "We measure pipeline value, not vanity clicks. Success = revenue on your P&L." },
];

export default function WhyUs() {
  return (
    <section className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-2 gap-14 items-start">
        <div>
          <div className="font-mono-accent text-[#F5A623]">Chapter · 01</div>
          <h2 className="mt-3 font-display text-4xl md:text-6xl font-black leading-[0.95]">
            The Lead Troopers <span className="stroke-text">difference.</span>
          </h2>
          <p className="mt-6 text-white/70 max-w-lg leading-relaxed">
            We're not another marketing agency. We're a lead generation command center. Every campaign is a mission — meticulously planned, precisely executed, and obsessively optimized. Based at WeWork Malad, Mumbai, we serve clients across India and globally.
          </p>
          <div className="mt-8 flex items-center gap-6">
            <div>
              <div className="font-display text-5xl font-black text-[#F5A623]">2022</div>
              <div className="font-mono-accent text-white/50">Ops · Since</div>
            </div>
            <div className="h-10 w-px bg-white/10" />
            <div>
              <div className="font-display text-5xl font-black">Mumbai</div>
              <div className="font-mono-accent text-white/50">WeWork · Malad</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {pillars.map((p, i) => (
            <motion.div
              key={p.t}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.06 }}
              className="glass rounded-2xl p-6 hover:border-[#F5A623]/40 transition-colors"
            >
              <p.icon className="h-6 w-6 text-[#F5A623]" />
              <div className="mt-5 font-display text-xl font-black">{p.t}</div>
              <p className="mt-2 text-sm text-white/65 leading-relaxed">{p.d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
