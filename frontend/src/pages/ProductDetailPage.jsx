import { useParams, Link, Navigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageHeader from "@/components/PageHeader";
import ProductPricing from "@/components/ProductPricing";
import ProductHowItWorks from "@/components/ProductHowItWorks";
import Seo from "@/components/Seo";
import { ArrowUpRight } from "lucide-react";
import { getProduct, PRODUCTS } from "@/data/products";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const product = getProduct(slug);
  const others = PRODUCTS.filter((p) => p.slug !== slug);

  if (!product) return <Navigate to="/products" replace />;

  const Icon = product.icon;

  return (
    <>
      <Seo
        title={`${product.title} · Lead Troopers Products`}
        description={product.description}
      />
      <PageHeader
        kicker={`Product · ${product.category}`}
        title={product.title}
        sub={product.description}
      />

      <section className="py-16">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10 grid lg:grid-cols-5 gap-10">
          <div className="lg:col-span-2 rounded-2xl overflow-hidden border border-white/10">
            <img
              src={product.heroImage}
              alt={product.title}
              className="w-full h-full min-h-[280px] object-cover grayscale hover:grayscale-0 transition-all duration-700"
            />
          </div>
          <div className="lg:col-span-3 flex flex-col justify-center">
            <div className="flex items-center gap-2 font-mono-accent text-[#F5A623]">
              <Icon className="h-5 w-5" />
              {product.category}
            </div>
            <h2 className="mt-4 font-display text-3xl md:text-4xl font-black leading-tight">
              {product.short}
            </h2>
            <p className="mt-6 text-white/75 leading-relaxed">{product.description}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div>
                <div className="font-mono-accent text-white/50 text-xs">Starting at</div>
                <div className="font-display text-4xl font-black text-[#F5A623]">{product.startingPrice}</div>
              </div>
              <Link
                to="/contact"
                className="btn-magnetic inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-6 py-3 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800]"
              >
                Talk to Sales →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ProductPricing packages={product.packages} productSlug={product.slug} />

      {product.comparison && (
        <section className="py-16 border-y border-white/10">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="mb-10 max-w-2xl">
              <div className="font-mono-accent text-[#F5A623]">Compare</div>
              <h2 className="mt-3 font-display text-3xl md:text-4xl font-black">Plan comparison at a glance.</h2>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-white/10">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5">
                    <th className="text-left p-4 font-mono-accent text-white/50">Feature</th>
                    <th className="text-left p-4 font-display font-black">Starter</th>
                    <th className="text-left p-4 font-display font-black text-[#F5A623]">Professional</th>
                    <th className="text-left p-4 font-display font-black">Premium</th>
                  </tr>
                </thead>
                <tbody>
                  {product.comparison.map((row, i) => (
                    <motion.tr
                      key={row.feature}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: i * 0.04 }}
                      className="border-b border-white/10 last:border-0"
                    >
                      <td className="p-4 font-mono-accent text-white/60">{row.feature}</td>
                      <td className="p-4 text-white/80">{row.starter}</td>
                      <td className="p-4 text-white/80">{row.professional}</td>
                      <td className="p-4 text-white/80">{row.premium}</td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      <ProductHowItWorks steps={product.howItWorks} />

      {others.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
            <div className="mb-8">
              <div className="font-mono-accent text-[#F5A623]">More products</div>
              <h2 className="mt-3 font-display text-3xl md:text-4xl font-black">Explore the arsenal.</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {others.map((p) => (
                <Link
                  key={p.slug}
                  to={`/products/${p.slug}`}
                  className="group glass rounded-2xl p-6 hover:border-[#F5A623]/40 transition-colors"
                >
                  <div className="font-mono-accent text-white/50">{p.category}</div>
                  <h3 className="mt-3 font-display text-lg font-black leading-tight">{p.title}</h3>
                  <div className="mt-4 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-[#F5A623]">
                    View packages <ArrowUpRight className="h-4 w-4" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
