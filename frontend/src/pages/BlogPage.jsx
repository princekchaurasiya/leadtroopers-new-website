import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "@/components/PageHeader";
import { API } from "@/lib/api";
import axios from "axios";
import NewsletterForm from "@/components/NewsletterForm";
import Seo from "@/components/Seo";
import { Search, ArrowUpRight, Clock } from "lucide-react";

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/blog/categories`).then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      setLoading(true);
      const params = {};
      if (q) params.q = q;
      if (cat) params.category = cat;
      axios.get(`${API}/blog/posts`, { params }).then((r) => setPosts(r.data)).finally(() => setLoading(false));
    }, 200);
    return () => clearTimeout(id);
  }, [q, cat]);

  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <>
      <Seo />
      <PageHeader kicker="Journal" title="The Lead Troopers Dispatch." sub="Long-form essays on lead generation, media buying, web & app development, SEO — and how to build compounding growth engines." />

      <section className="py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-4 gap-10">
          <aside className="lg:col-span-1 space-y-6 lg:sticky lg:top-24 h-fit">
            <label className="flex items-center gap-2 rounded-full bg-[#0A1628] border border-white/10 px-4 py-2.5">
              <Search className="h-4 w-4 text-white/50" />
              <input data-testid="blog-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles…" className="flex-1 bg-transparent focus:outline-none text-sm text-white placeholder:text-white/40" />
            </label>
            <div>
              <div className="font-mono-accent text-white/50">Categories</div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => setCat("")} className={`px-3 py-1.5 rounded-full text-xs border ${!cat ? "bg-[#F5A623] text-[#0A1628] border-[#F5A623]" : "border-white/15 text-white/80 hover:border-white/40"}`}>All</button>
                {categories.map((c) => (
                  <button key={c} onClick={() => setCat(c === cat ? "" : c)} data-testid={`blog-cat-${c.toLowerCase().replace(/\s/g,'-')}`} className={`px-3 py-1.5 rounded-full text-xs border ${cat === c ? "bg-[#F5A623] text-[#0A1628] border-[#F5A623]" : "border-white/15 text-white/80 hover:border-white/40"}`}>{c}</button>
                ))}
              </div>
            </div>
            <div className="glass rounded-2xl p-5">
              <div className="font-mono-accent text-[#F5A623]">Newsletter</div>
              <p className="mt-2 text-sm text-white/70">Join 5,000+ marketers getting weekly intel from the command deck.</p>
              <div className="mt-4"><NewsletterForm variant="stacked" source="blog-sidebar" /></div>
            </div>
          </aside>

          <div className="lg:col-span-3">
            {loading ? (
              <div className="text-white/50">Loading…</div>
            ) : posts.length === 0 ? (
              <div className="text-white/50">No articles match your search.</div>
            ) : (
              <>
                {featured && (
                  <Link to={`/blog/${featured.slug}`} className="block group">
                    <article className="rounded-2xl border border-white/10 bg-[#0f1d34] overflow-hidden hover:border-[#F5A623]/40 transition-colors">
                      {featured.cover_image && (
                        <div className="aspect-[16/8] overflow-hidden">
                          <img src={featured.cover_image} alt="" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                        </div>
                      )}
                      <div className="p-8">
                        <div className="font-mono-accent text-white/50 flex items-center gap-3">
                          <span className="text-[#F5A623]">Featured</span> · {featured.category} · <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {featured.reading_time_min} min read</span>
                        </div>
                        <h2 className="mt-4 font-display text-3xl md:text-4xl font-black leading-tight">{featured.title}</h2>
                        <p className="mt-4 text-white/70 max-w-2xl">{featured.excerpt}</p>
                        <div className="mt-6 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">Read essay <ArrowUpRight className="h-4 w-4" /></div>
                      </div>
                    </article>
                  </Link>
                )}

                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
                  {rest.map((p) => (
                    <Link key={p.slug} to={`/blog/${p.slug}`} className="group glass rounded-2xl p-6 hover:border-[#F5A623]/40 transition-colors">
                      <div className="font-mono-accent text-white/50 flex items-center justify-between">
                        <span>{p.category}</span>
                        <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {p.reading_time_min} min</span>
                      </div>
                      <h3 className="mt-4 font-display text-xl font-black leading-tight">{p.title}</h3>
                      <p className="mt-3 text-sm text-white/65 leading-relaxed line-clamp-3">{p.excerpt}</p>
                      <div className="mt-5 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">Read <ArrowUpRight className="h-4 w-4" /></div>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
