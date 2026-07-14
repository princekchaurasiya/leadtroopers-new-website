import { motion } from "framer-motion";
import CountUp from "./CountUp";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";

const cases = [
  { tag: "SaaS · India", title: "TechFlow's 340% Qualified Lead Surge", stat: 340, suffix: "%", label: "Qualified leads / month",
    body: "Rebuilt bottom-funnel LinkedIn + intent-based Meta remarketing. 90 days, 6x pipeline value.",
    span: "lg:col-span-2", img: "https://images.pexels.com/photos/577210/pexels-photo-577210.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940" },
  { tag: "Real Estate · Mumbai", title: "BuildRight: 200+ site visits in 30d", stat: 200, suffix: "+", label: "Booked site visits",
    body: "Geo-fenced Meta ads + WhatsApp lead capture with instant SDR routing." },
  { tag: "Healthcare · Mumbai", title: "Lilawati Diagnostics: 500+ bookings", stat: 500, suffix: "+", label: "Home-visit bookings",
    body: "Local SEO + Google Ads with call-tracking, plus WhatsApp booking flows.",
    to: "/healthcare-leads" },
  { tag: "D2C · India", title: "StyleMart: 4.2x ROAS in 60 days", stat: 4.2, suffix: "x", label: "Blended ROAS",
    body: "Creative-led testing, catalog optimization, and Meta ASC scaling." },
];

export default function CaseStudiesGrid() {
  return (
    <section id="results" className="relative py-24 lg:py-32">
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        <div className="flex items-end justify-between flex-wrap gap-8 mb-14">
          <div>
            <div className="font-mono-accent text-[#F5A623]">Chapter · 04</div>
            <h2 className="mt-3 font-display text-4xl md:text-6xl font-black leading-[0.95]">Field Reports.</h2>
          </div>
          <Link to="/case-studies" className="group inline-flex items-center gap-2 text-sm text-white/80 hover:text-white">
            All case studies <ArrowUpRight className="h-4 w-4 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {cases.map((c, i) => {
            const Card = (
              <motion.article
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.6, delay: i * 0.06 }}
                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f1d34] p-8 hover:border-[#F5A623]/40 transition-colors ${c.span || ""}`}
              >
                {c.img && (
                  <div className="absolute inset-0 opacity-25 group-hover:opacity-40 transition-opacity">
                    <img src={c.img} alt="" className="h-full w-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#0A1628] via-[#0A1628]/70 to-transparent" />
                  </div>
                )}
                <div className="relative">
                  <div className="font-mono-accent text-white/50">{c.tag}</div>
                  <h3 className="mt-4 font-display text-2xl md:text-3xl font-black leading-tight">{c.title}</h3>
                  <div className="mt-8 flex items-baseline gap-3">
                    <div className="font-display text-6xl md:text-7xl font-black text-[#F5A623]"><CountUp value={c.stat} suffix={c.suffix} /></div>
                    <div className="text-sm text-white/60">{c.label}</div>
                  </div>
                  <p className="mt-6 text-sm text-white/70 max-w-lg">{c.body}</p>
                  <div className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-white/80 group-hover:text-[#F5A623]">
                    Read the mission <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>
              </motion.article>
            );
            return c.to ? <Link key={i} to={c.to}>{Card}</Link> : <div key={i}>{Card}</div>;
          })}
        </div>
      </div>
    </section>
  );
}
