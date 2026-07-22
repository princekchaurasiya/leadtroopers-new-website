import PageHeader from "@/components/PageHeader";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import { PRODUCTS } from "@/data/products";

export default function ProductsPage() {
  return (
    <>
      <Seo
        title="Products · Lead Troopers"
        description="Explore Lead Troopers hardware and software products — NFC review solutions, analytics dashboards, and AI-powered reputation tools for local businesses."
      />
      <PageHeader
        kicker="Products"
        title="Our Product Arsenal."
        sub="Hardware and software built to capture reviews, feedback, and growth insights. Browse our products and choose the package that fits your business."
      />
      <section className="py-14">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PRODUCTS.map((p) => {
              const Icon = p.icon;
              return (
                <Link key={p.slug} to={`/products/${p.slug}`} data-testid={`product-card-${p.slug}`}>
                  <article className="group h-full rounded-2xl border border-white/10 bg-[#0f1d34] p-7 hover:border-[#F5A623]/40 transition-colors relative overflow-hidden">
                    <div className="absolute inset-0 opacity-15 group-hover:opacity-25 transition-opacity">
                      <img src={p.heroImage} alt="" className="h-full w-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                      <div className="absolute inset-0 bg-gradient-to-tr from-[#0A1628] via-[#0A1628]/70 to-transparent" />
                    </div>
                    <div className="relative">
                      <div className="flex items-center gap-2 font-mono-accent text-white/50">
                        <Icon className="h-4 w-4 text-[#F5A623]" />
                        {p.category}
                      </div>
                      <h3 className="mt-3 font-display text-xl font-black leading-tight">{p.title}</h3>
                      <p className="mt-3 text-sm text-white/70 leading-relaxed">{p.short}</p>
                      <div className="mt-6 flex items-baseline gap-3">
                        <span className="font-display text-4xl font-black text-[#F5A623]">{p.startingPrice}</span>
                        <span className="text-white/60 text-sm">starting</span>
                      </div>
                      <div className="mt-6 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">
                        View packages <ArrowUpRight className="h-4 w-4" />
                      </div>
                    </div>
                  </article>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
