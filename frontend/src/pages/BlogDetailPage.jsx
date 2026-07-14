import { useEffect, useState, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { marked } from "marked";
import { ArrowUpRight, Clock, ChevronLeft } from "lucide-react";
import { API } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import Seo from "@/components/Seo";

marked.setOptions({ headerIds: true, mangle: false });

function extractHeadings(md) {
  const lines = (md || "").split("\n");
  const items = [];
  for (const l of lines) {
    const m = l.match(/^##\s+(.+?)\s*$/);
    if (m) {
      const text = m[1].trim();
      const id = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      items.push({ text, id });
    }
  }
  return items;
}

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    setData(null); setNotFound(false);
    axios.get(`${API}/blog/posts/${slug}`).then((r) => setData(r.data)).catch(() => setNotFound(true));
  }, [slug]);

  const html = useMemo(() => data ? marked.parse(data.post.body_md || "") : "", [data]);
  const toc = useMemo(() => data ? extractHeadings(data.post.body_md) : [], [data]);

  if (notFound) {
    return (
      <div className="pt-40 pb-40 text-center">
        <div className="font-mono-accent text-[#F5A623]">404</div>
        <h1 className="mt-3 font-display text-4xl font-black">Article not found.</h1>
        <Link to="/blog" className="mt-6 inline-flex items-center gap-2 text-white/80 hover:text-[#F5A623]"><ChevronLeft className="h-4 w-4" /> Back to Journal</Link>
      </div>
    );
  }
  if (!data) return <div className="pt-40 text-center text-white/50">Loading…</div>;

  const p = data.post;
  const related = data.related || [];

  return (
    <>
      <Seo
        title={`${p.title} · Lead Troopers`}
        description={p.excerpt || p.title}
        image={`${process.env.REACT_APP_BACKEND_URL}/api/og/blog/${p.slug}.png`}
        type="article"
        article={{ publishedTime: p.created_at, author: p.author, section: p.category }}
      />
      <PageHeader kicker={`Journal · ${p.category}`} title={p.title} />

      <section className="pt-6 pb-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="flex items-center gap-4 text-sm text-white/60 font-mono-accent">
            <span>By {p.author}</span>
            <span>·</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {p.reading_time_min} min read</span>
            <span>·</span>
            <span>{(p.created_at || "").slice(0,10)}</span>
          </div>
        </div>
      </section>

      <section className="pb-24">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-4 gap-12">
          <aside className="lg:col-span-1 hidden lg:block lg:sticky lg:top-24 h-fit">
            <div className="font-mono-accent text-white/50">Contents</div>
            <ol className="mt-4 space-y-2 text-sm">
              {toc.map((h) => (
                <li key={h.id}><a href={`#${h.id}`} className="text-white/70 hover:text-[#F5A623] block leading-snug">{h.text}</a></li>
              ))}
            </ol>
            <Link to="/blog" className="mt-8 inline-flex items-center gap-2 text-xs text-white/60 hover:text-white"><ChevronLeft className="h-3.5 w-3.5" /> All essays</Link>
          </aside>

          <article className="lg:col-span-3">
            {p.cover_image && (
              <div className="rounded-2xl overflow-hidden border border-white/10 mb-10 aspect-[16/8]">
                <img src={p.cover_image} alt="" className="w-full h-full object-cover" />
              </div>
            )}
            <div className="prose-lt max-w-3xl" dangerouslySetInnerHTML={{ __html: html }} />
            <div className="mt-16 glass rounded-2xl p-8">
              <div className="font-mono-accent text-[#F5A623]">Written by</div>
              <div className="mt-2 flex items-center gap-4">
                <div className="h-12 w-12 rounded-full bg-gradient-to-br from-[#F5A623] to-[#00D4AA]" />
                <div>
                  <div className="font-display font-black">{p.author}</div>
                  <div className="text-sm text-white/60">Lead Troopers Command Team</div>
                </div>
              </div>
            </div>

            {related.length > 0 && (
              <div className="mt-16">
                <div className="font-mono-accent text-white/50 mb-4">Related essays</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {related.map((r) => (
                    <Link key={r.slug} to={`/blog/${r.slug}`} className="group glass rounded-xl p-5 hover:border-[#F5A623]/40 transition-colors">
                      <div className="font-mono-accent text-white/50">{r.category}</div>
                      <div className="mt-3 font-display font-black text-base leading-snug">{r.title}</div>
                      <div className="mt-4 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">Read <ArrowUpRight className="h-4 w-4" /></div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </article>
        </div>
      </section>
    </>
  );
}
