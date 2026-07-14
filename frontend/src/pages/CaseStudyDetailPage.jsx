import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageHeader from "@/components/PageHeader";
import { fetchCaseStudy, fetchCaseStudies } from "@/lib/api";
import CountUp from "@/components/CountUp";
import Seo from "@/components/Seo";
import { ArrowUpRight, MapPin, Phone, Clock, Loader2 } from "lucide-react";

export default function CaseStudyDetailPage() {
  const { slug } = useParams();
  const [c, setC] = useState(null);
  const [others, setOthers] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ok | notfound

  useEffect(() => {
    let cancelled = false;
    setStatus("loading");
    fetchCaseStudy(slug)
      .then((data) => { if (!cancelled) { setC(data); setStatus("ok"); } })
      .catch((err) => { if (!cancelled) setStatus(err?.response?.status === 404 ? "notfound" : "ok"); });
    fetchCaseStudies()
      .then((list) => { if (!cancelled) setOthers((list || []).filter((x) => x.slug !== slug).slice(0, 3)); })
      .catch(() => { if (!cancelled) setOthers([]); });
    return () => { cancelled = true; };
  }, [slug]);

  if (status === "notfound") return <Navigate to="/case-studies" replace />;
  if (status === "loading" || !c) {
    return (
      <section className="py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 flex items-center gap-3 text-white/60">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading mission…
        </div>
      </section>
    );
  }

  return (
    <>
      <Seo
        title={`${c.client}: ${c.headline} · Lead Troopers Case Study`}
        description={c.results || c.challenge || `${c.industry} case study — ${c.client}`}
        image={`${process.env.REACT_APP_BACKEND_URL}/api/og/case/${c.slug}.png`}
        type="article"
        article={{ section: c.industry }}
      />
      <PageHeader kicker={`Case Study · ${c.industry}`} title={`${c.client}: ${c.headline}`} />

      <section className="py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 rounded-2xl overflow-hidden border border-white/10">
            <img src={c.hero_image} alt={c.client} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
          </div>
          <div className="lg:col-span-3 grid grid-cols-2 gap-4">
            {(c.kpis || []).map((k, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="glass rounded-2xl p-6"
              >
                <div className="font-display text-5xl font-black text-[#F5A623]"><CountUp value={k.v} suffix={k.s} /></div>
                <div className="mt-2 font-mono-accent text-white/60">{k.l}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 border-y border-white/10">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-2 gap-14">
          <div>
            <div className="font-mono-accent text-[#F5A623]">The Challenge</div>
            <h2 className="mt-3 font-display text-3xl md:text-4xl font-black leading-tight">Where they started.</h2>
            <p className="mt-6 text-white/75 leading-relaxed">{c.challenge}</p>
          </div>
          <div>
            <div className="font-mono-accent text-[#F5A623]">The Strategy</div>
            <h2 className="mt-3 font-display text-3xl md:text-4xl font-black leading-tight">What we deployed.</h2>
            <ul className="mt-6 space-y-5">
              {(c.strategy || []).map(([n, t, d]) => (
                <li key={n} className="flex gap-5">
                  <span className="font-display text-2xl font-black text-[#F5A623] w-8 shrink-0">{n}</span>
                  <div>
                    <div className="font-display text-lg font-black">{t}</div>
                    <div className="mt-1 text-sm text-white/70">{d}</div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="glass-strong rounded-2xl p-8 md:p-12">
            <div className="font-mono-accent text-[#F5A623]">The Result</div>
            <p className="mt-4 font-display text-2xl md:text-3xl font-black leading-tight">{c.results}</p>
          </div>
        </div>
      </section>

      {c.contact && (
        <section className="py-16 border-y border-white/10">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-2 gap-10">
            <div>
              <div className="font-mono-accent text-[#F5A623]">About the client</div>
              <h3 className="mt-3 font-display text-3xl font-black">{c.client}</h3>
              <ul className="mt-6 space-y-3 text-white/80 text-sm">
                <li className="flex gap-3"><MapPin className="h-4 w-4 mt-0.5 text-[#F5A623]" /> {c.contact.address}</li>
                <li className="flex gap-3"><Phone className="h-4 w-4 mt-0.5 text-[#F5A623]" /> {c.contact.phone}</li>
                <li className="flex gap-3"><Clock className="h-4 w-4 mt-0.5 text-[#F5A623]" /> {c.contact.hours}</li>
              </ul>
            </div>
            {c.tests && (
              <div>
                <div className="font-mono-accent text-[#F5A623]">Popular offerings</div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {c.tests.map((t) => (
                    <div key={t.n} className="glass rounded-xl p-4">
                      <div className="font-display text-base font-black">{t.n}</div>
                      <div className="mt-2 font-display text-2xl font-black text-[#F5A623]">{t.p}</div>
                      <div className="mt-1 font-mono-accent text-[#00D4AA]">{t.off}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {c.testimonial && (
        <section className="py-20">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-2 gap-8">
            <blockquote className="glass rounded-2xl p-8">
              <div className="font-mono-accent text-[#F5A623]">Client voice</div>
              <p className="mt-4 font-display text-xl md:text-2xl leading-relaxed">"{c.testimonial.q}"</p>
              <div className="mt-6 font-mono-accent text-white/60">— {c.testimonial.n}</div>
            </blockquote>
            {c.extra_reviews && (
              <div className="space-y-3">
                {c.extra_reviews.map((r) => (
                  <div key={r.n} className="glass rounded-xl p-5">
                    <p className="text-sm text-white/85">"{r.q}"</p>
                    <div className="mt-3 font-mono-accent text-white/60">— {r.n}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="mb-8">
              <div className="font-mono-accent text-[#F5A623]">Similar missions</div>
              <h2 className="mt-3 font-display text-3xl md:text-4xl font-black">More field reports.</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {others.map((r) => (
                <Link key={r.slug} to={`/case-studies/${r.slug}`} className="group glass rounded-2xl p-6 hover:border-[#F5A623]/40 transition-colors">
                  <div className="font-mono-accent text-white/50">{r.industry}</div>
                  <h3 className="mt-3 font-display text-lg font-black leading-tight">{r.client}: {r.headline}</h3>
                  <div className="mt-4 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">Read <ArrowUpRight className="h-4 w-4" /></div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
