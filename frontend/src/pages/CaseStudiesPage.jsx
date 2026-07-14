import { useState, useMemo, useEffect } from "react";
import PageHeader from "@/components/PageHeader";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import CountUp from "@/components/CountUp";
import { fetchCaseStudies } from "@/lib/api";
import Seo from "@/components/Seo";

export default function CaseStudiesPage() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    let cancelled = false;
    fetchCaseStudies()
      .then((data) => { if (!cancelled) setCases(data || []); })
      .catch(() => { if (!cancelled) setCases([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  const industries = useMemo(() => ["All", ...Array.from(new Set(cases.map((c) => c.industry)))], [cases]);
  const filtered = useMemo(() => filter === "All" ? cases : cases.filter((c) => c.industry === filter), [filter, cases]);

  return (
    <>
      <Seo />
      <PageHeader kicker="Case Studies" title="Field Reports." sub="Real missions we've deployed across SaaS, real estate, healthcare, and e-commerce. Filter by industry to find your closest analog." />
      <section className="py-14">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          {loading ? (
            <div data-testid="case-studies-loading" className="flex items-center gap-3 text-white/60"><Loader2 className="h-4 w-4 animate-spin" /> Loading missions…</div>
          ) : cases.length === 0 ? (
            <div data-testid="case-studies-empty" className="text-white/60">No case studies yet. Check back soon.</div>
          ) : (
            <>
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
              <div data-testid="case-studies-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filtered.map((c) => {
                  const first = c.kpis?.[0];
                  return (
                    <Link key={c.slug} to={`/case-studies/${c.slug}`} data-testid={`case-card-${c.slug}`}>
                      <article className="group h-full rounded-2xl border border-white/10 bg-[#0f1d34] p-7 hover:border-[#F5A623]/40 transition-colors relative overflow-hidden">
                        <div className="absolute inset-0 opacity-15 group-hover:opacity-25 transition-opacity">
                          <img src={c.hero_image} alt="" className="h-full w-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                          <div className="absolute inset-0 bg-gradient-to-tr from-[#0A1628] via-[#0A1628]/70 to-transparent" />
                        </div>
                        <div className="relative">
                          <div className="font-mono-accent text-white/50">{c.industry}</div>
                          <h3 className="mt-3 font-display text-xl font-black leading-tight">{c.client}: {c.headline}</h3>
                          {first && (
                            <div className="mt-6 flex items-baseline gap-3">
                              <span className="font-display text-5xl font-black text-[#F5A623]"><CountUp value={first.v} suffix={first.s} /></span>
                              <span className="text-white/60 text-sm">{first.l}</span>
                            </div>
                          )}
                          <div className="mt-6 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">Read mission <ArrowUpRight className="h-4 w-4" /></div>
                        </div>
                      </article>
                    </Link>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
