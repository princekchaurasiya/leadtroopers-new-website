import { useParams, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowUpRight, Check, PhoneCall, HelpCircle } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Seo from "@/components/Seo";
import { SERVICES, getService } from "@/data/services";

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const s = getService(slug);
  if (!s) return <Navigate to="/services" replace />;
  const Icon = s.icon;

  return (
    <>
      <Seo
        title={`${s.hero.headline} · Lead Troopers`}
        description={s.hero.sub}
      />
      <PageHeader kicker={`Service · ${s.code}`} title={s.hero.headline} sub={s.hero.sub} />

      <section className="py-20 border-b border-white/10">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-5 gap-12">
          <div className="lg:col-span-3">
            <div className="font-mono-accent text-[#F5A623]">Chapter · 01</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-black leading-tight">{s.what_is.heading}</h2>
            <p className="mt-6 text-white/75 leading-relaxed">{s.what_is.body}</p>
            <div className="mt-8 font-mono-accent text-white/50">Key concepts</div>
            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {s.what_is.concepts.map(([k, v]) => (
                <li key={k} className="glass rounded-xl p-4">
                  <div className="font-display font-black text-[#F5A623]">{k}</div>
                  <div className="mt-1 text-sm text-white/70">{v}</div>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-2 glass-strong rounded-2xl p-8 h-fit">
            <Icon className="h-8 w-8 text-[#F5A623]" />
            <h3 className="mt-6 font-display text-2xl font-black">{s.why.heading}</h3>
            <ul className="mt-6 space-y-6">
              {s.why.stats.map((st, i) => (
                <li key={i}>
                  <div className="font-display text-4xl font-black text-[#F5A623]">{st.v}</div>
                  <div className="mt-1 font-mono-accent text-white/60">{st.l}</div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="mb-12">
            <div className="font-mono-accent text-[#F5A623]">Chapter · 02</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-black">Our {s.title} solutions.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {s.offerings.map((o, i) => (
              <motion.div
                key={o.t}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.5, delay: i * 0.05 }}
                className="glass rounded-2xl p-6"
              >
                <div className="font-mono-accent text-white/50">0{i + 1}</div>
                <div className="mt-3 font-display text-xl font-black">{o.t}</div>
                <p className="mt-2 text-sm text-white/70">{o.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 border-y border-white/10">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="mb-12">
            <div className="font-mono-accent text-[#F5A623]">Chapter · 03</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-black">The process.</h2>
          </div>
          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {s.process.map(([n, t, d]) => (
              <li key={n} className="glass rounded-2xl p-6 relative overflow-hidden">
                <span className="font-display text-7xl font-black stroke-text absolute -top-3 -right-2">{n}</span>
                <div className="relative">
                  <div className="font-display text-lg font-black">{t}</div>
                  <div className="mt-3 text-sm text-white/70">{d}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-2 gap-10">
          <div>
            <div className="font-mono-accent text-[#F5A623]">Chapter · 04</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-black">Pricing.</h2>
            <p className="mt-4 text-white/70">Transparent starting points. Every engagement is scoped after a discovery call — no surprises.</p>
            <div className="mt-8 space-y-3">
              {s.pricing.map((p) => (
                <div key={p.name} className="glass rounded-xl p-5 flex items-center justify-between">
                  <div className="font-display text-lg font-black">{p.name}</div>
                  <div className="text-right">
                    <div className="font-display text-2xl font-black text-[#F5A623]">{p.price}</div>
                    <div className="font-mono-accent text-white/50">{p.note}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="glass-strong rounded-2xl p-8">
            <div className="font-mono-accent text-[#F5A623]">Field Report</div>
            <h3 className="mt-3 font-display text-2xl font-black leading-tight">{s.case.t}</h3>
            <Link to={s.case.link} className="mt-6 inline-flex items-center gap-2 text-sm text-white/80 hover:text-[#F5A623]">
              Read the mission <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-20 border-y border-white/10">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2">
            <div className="font-mono-accent text-[#F5A623]">Chapter · 05</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-black">Frequently asked.</h2>
            <p className="mt-4 text-white/70">Straight answers. If yours isn't here, ask us directly.</p>
            <Link to="/contact" className="mt-6 inline-flex items-center gap-2 text-[#F5A623]">
              Ask a question <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="lg:col-span-3 space-y-3">
            {s.faq.map(([q, a], i) => (
              <details key={i} className="glass rounded-xl p-5 group">
                <summary className="flex items-start gap-3 cursor-pointer list-none">
                  <HelpCircle className="h-5 w-5 mt-0.5 text-[#F5A623] shrink-0" />
                  <span className="font-display text-lg font-black flex-1">{q}</span>
                  <span className="font-mono-accent text-white/40 group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="mt-3 pl-8 text-white/70">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="mb-8">
            <div className="font-mono-accent text-[#F5A623]">Related services</div>
            <h2 className="mt-3 font-display text-3xl md:text-4xl font-black">Deploy these together.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {s.related.map((rSlug) => {
              const r = getService(rSlug);
              if (!r) return null;
              const RIcon = r.icon;
              return (
                <Link key={r.slug} to={`/services/${r.slug}`} className="glass rounded-2xl p-6 group hover:border-[#F5A623]/40 transition-colors">
                  <RIcon className="h-7 w-7 text-[#F5A623]" />
                  <div className="mt-4 font-display text-xl font-black">{r.title}</div>
                  <p className="mt-2 text-sm text-white/65">{r.short}</p>
                  <div className="mt-4 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">Explore <ArrowUpRight className="h-4 w-4" /></div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#1E3A5F] via-[#0f1d34] to-[#0A1628] p-10 md:p-14">
            <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#F5A623]/20 blur-3xl" />
            <div className="relative grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="font-display text-3xl md:text-5xl font-black leading-tight">Ready to deploy {s.title}?</h3>
                <p className="mt-4 text-white/70 max-w-lg">Book a 30-min discovery call. We'll audit your current setup and share a specific game plan — no obligation.</p>
              </div>
              <div className="flex flex-wrap gap-3 md:justify-end">
                <Link to="/contact" className="btn-magnetic inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-6 py-3.5 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800]">
                  Get a Free Strategy Call <ArrowUpRight className="h-4 w-4" />
                </Link>
                <a href="tel:+919594260575" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3.5 text-sm font-semibold text-white hover:border-white/50">
                  <PhoneCall className="h-4 w-4 text-[#F5A623]" /> +91 95942 60575
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
