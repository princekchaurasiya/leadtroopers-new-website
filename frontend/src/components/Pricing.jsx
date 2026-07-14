import { motion } from "framer-motion";
import { Check, Zap } from "lucide-react";
import { Link } from "react-router-dom";

const tiers = [
  { name: "Starter", price: "₹29,999", per: "/ month", desc: "For lean teams testing the waters.", features: ["500 qualified leads / mo", "1 channel (Meta or Google)", "Basic targeting", "Weekly reporting", "Email support"], cta: "Deploy Starter" },
  { name: "Growth", price: "₹59,999", per: "/ month", desc: "The mission most brands run with us.", popular: true, features: ["1,500 qualified leads / mo", "Multi-channel (Meta + Google + LinkedIn)", "Advanced audience modelling", "Dedicated campaign manager", "24/7 optimization", "Weekly strategy calls"], cta: "Deploy Growth" },
  { name: "Enterprise", price: "Custom", per: "quote", desc: "White-label, unlimited, dedicated pod.", features: ["Unlimited leads", "Full-stack marketing pod", "CRO + Email + SEO included", "Dedicated Slack channel", "Custom dashboards & attribution", "SLA-backed"], cta: "Talk to Command" },
];

export default function Pricing() {
  return (
    <section className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="mb-14 max-w-2xl">
          <div className="font-mono-accent text-[#F5A623]">Chapter · 06</div>
          <h2 className="mt-3 font-display text-4xl md:text-6xl font-black leading-[0.95]">Choose your loadout.</h2>
          <p className="mt-5 text-white/70">Every plan includes strategy, creative, execution and reporting. No lock-ins beyond 90 days. No surprise fees.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {tiers.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: i * 0.06 }}
              className={`relative rounded-2xl p-8 ${t.popular ? "bg-gradient-to-b from-[#F5A623] to-[#e08d05] text-[#0A1628] shadow-[0_20px_80px_rgba(245,166,35,0.25)]" : "glass"}`}
            >
              {t.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#0A1628] text-white text-xs font-mono-accent">
                  <Zap className="h-3 w-3 text-[#F5A623]" /> Most Popular
                </span>
              )}
              <div className={`font-mono-accent ${t.popular ? "text-[#0A1628]/60" : "text-white/50"}`}>Tier · 0{i+1}</div>
              <div className={`mt-2 font-display text-3xl font-black`}>{t.name}</div>
              <p className={`mt-2 text-sm ${t.popular ? "text-[#0A1628]/80" : "text-white/60"}`}>{t.desc}</p>
              <div className="mt-6 flex items-baseline gap-2">
                <div className="font-display text-5xl font-black">{t.price}</div>
                <div className={`text-sm ${t.popular ? "text-[#0A1628]/70" : "text-white/50"}`}>{t.per}</div>
              </div>
              <ul className="mt-6 space-y-3">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-sm">
                    <Check className={`h-4 w-4 mt-0.5 ${t.popular ? "text-[#0A1628]" : "text-[#00D4AA]"}`} />
                    <span className={t.popular ? "text-[#0A1628]/90" : "text-white/80"}>{f}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/contact"
                className={`mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold ${t.popular ? "bg-[#0A1628] text-white hover:bg-black" : "bg-[#F5A623] text-[#0A1628] hover:bg-[#FFB800]"}`}
              >
                {t.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
