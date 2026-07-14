import { useState, useMemo } from "react";
import PageHeader from "@/components/PageHeader";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import CountUp from "@/components/CountUp";

const industries = ["All", "SaaS", "Real Estate", "Healthcare", "E-commerce", "Fintech"];
const items = [
  { ind: "SaaS", t: "TechFlow: 340% Qualified Lead Surge", v: 340, s: "%", l: "Qualified leads / month", body: "LinkedIn Sales Nav + intent-based Meta remarketing. 90-day sprint." },
  { ind: "Real Estate", t: "BuildRight: 200+ Site Visits", v: 200, s: "+", l: "Booked site visits", body: "Geo-fenced Meta + WhatsApp lead capture with instant SDR routing." },
  { ind: "Healthcare", t: "Lilawati Diagnostics: 500+ bookings", v: 500, s: "+", l: "Home-visit bookings", body: "Local SEO + Google Ads with call-tracking. WhatsApp booking flows.", to: "/healthcare-leads" },
  { ind: "E-commerce", t: "StyleMart: 4.2x ROAS", v: 4.2, s: "x", l: "Blended ROAS", body: "Creative-led testing + catalog optimization + Meta ASC scaling." },
  { ind: "Fintech", t: "CloudNine: 80% CPL Drop", v: 80, s: "%", l: "CPL reduction", body: "Migrated from broad-match to intent-clustered campaigns." },
  { ind: "SaaS", t: "Prism AI: 6x Pipeline Value", v: 6, s: "x", l: "Pipeline value multiplier", body: "ABM + LinkedIn Thought Leadership Ads." },
];

export default function CaseStudiesPage() {
  const [filter, setFilter] = useState("All");
  const filtered = useMemo(() => filter === "All" ? items : items.filter((i) => i.ind === filter), [filter]);

  return (
    <>
      <PageHeader chapter="C · 01" title="Field Reports." sub="A selection of missions we've deployed. Filter by industry to find your closest analog." />
      <section className="py-14">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="flex flex-wrap gap-2 mb-10">
            {industries.map((it) => (
              <button
                key={it}
                onClick={() => setFilter(it)}
                data-testid={`case-filter-${it.toLowerCase().replace(/\s/g, '-')}`}
                className={`px-4 py-2 rounded-full text-sm border transition-colors ${filter === it ? "bg-[#F5A623] text-[#0A1628] border-[#F5A623]" : "border-white/15 text-white/80 hover:border-white/40"}`}
              >{it}</button>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((c, i) => {
              const inner = (
                <article className="group h-full rounded-2xl border border-white/10 bg-[#0f1d34] p-7 hover:border-[#F5A623]/40 transition-colors">
                  <div className="font-mono-accent text-white/50">{c.ind}</div>
                  <h3 className="mt-3 font-display text-xl font-black leading-tight">{c.t}</h3>
                  <div className="mt-6 flex items-baseline gap-3">
                    <span className="font-display text-5xl font-black text-[#F5A623]"><CountUp value={c.v} suffix={c.s} /></span>
                    <span className="text-white/60 text-sm">{c.l}</span>
                  </div>
                  <p className="mt-5 text-sm text-white/70">{c.body}</p>
                  <div className="mt-6 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">Read mission <ArrowUpRight className="h-4 w-4" /></div>
                </article>
              );
              return c.to ? <Link key={i} to={c.to}>{inner}</Link> : <div key={i}>{inner}</div>;
            })}
          </div>
        </div>
      </section>
    </>
  );
}
