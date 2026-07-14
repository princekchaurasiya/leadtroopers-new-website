import PageHeader from "@/components/PageHeader";
import { ArrowUpRight } from "lucide-react";

const posts = [
  { t: "The LinkedIn Sales Nav Playbook for 2026", tag: "B2B · Prospecting", read: "8 min read", d: "How to structure lead lists, build InMail sequences, and warm up cold accounts without sounding automated." },
  { t: "Why Your Meta Ads CPL is Rising (And How to Fix It)", tag: "Meta · CPL", read: "6 min read", d: "The three signals we look at first when a client's CPL doubles overnight, and the levers that consistently move it back." },
  { t: "Building a WhatsApp-first Lead Funnel for Local Businesses", tag: "Local · Funnel", read: "10 min read", d: "The exact template we deployed for Lilawati Diagnostics and how you can adapt it for retail, real estate, or clinics." },
];

export default function BlogPage() {
  return (
    <>
      <PageHeader kicker="Journal" title="Field notes from the command deck." sub="Long-form essays on lead generation strategy, media buying, and building compounding growth engines." />
      <section className="py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid grid-cols-1 md:grid-cols-3 gap-5">
          {posts.map((p, i) => (
            <article key={i} className="group glass rounded-2xl p-7 hover:border-[#F5A623]/40 transition-colors">
              <div className="font-mono-accent text-white/50 flex items-center justify-between">
                <span>{p.tag}</span>
                <span>{p.read}</span>
              </div>
              <h3 className="mt-6 font-display text-2xl font-black leading-tight">{p.t}</h3>
              <p className="mt-4 text-white/70 text-sm leading-relaxed">{p.d}</p>
              <div className="mt-6 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">Read essay <ArrowUpRight className="h-4 w-4" /></div>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
