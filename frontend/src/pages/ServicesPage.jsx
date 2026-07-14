import { Link } from "react-router-dom";
import { ArrowUpRight, Check } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import Services from "@/components/Services";
import Pricing from "@/components/Pricing";
import CtaBanner from "@/components/CtaBanner";
import Seo from "@/components/Seo";
import { SERVICES } from "@/data/services";

const rows = [
  ["Full paid media stack", ["google-ads", "facebook-ads", "linkedin-ads"]],
  ["Landing page build", ["landing-pages", "web-development"]],
  ["Email nurture", ["email-marketing"]],
  ["Custom app / SaaS", ["app-development", "web-development"]],
  ["Rank in Google Maps", ["local-seo"]],
  ["Organic compounding traffic", ["seo-content", "local-seo"]],
];

export default function ServicesPage() {
  return (
    <>
      <Seo />
      <PageHeader kicker="Services" title="Full-Spectrum Digital Solutions." sub="Nine dedicated services deployed as one system — from lead generation to full-stack development. Each linked below with pricing, process, and FAQ." />
      <Services />

      <section className="py-20 border-y border-white/10">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
          <div className="mb-10">
            <div className="font-mono-accent text-[#F5A623]">Compare</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-black">Which service is right for you?</h2>
          </div>
          <div className="glass rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-white/5 text-white/60 font-mono-accent">
                  <tr><th className="text-left px-5 py-4">If you want to…</th><th className="text-left px-5 py-4">Recommended services</th></tr>
                </thead>
                <tbody>
                  {rows.map(([need, slugs]) => (
                    <tr key={need} className="border-t border-white/5">
                      <td className="px-5 py-4 font-display font-black">{need}</td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          {slugs.map((sl) => {
                            const s = SERVICES.find((x) => x.slug === sl);
                            if (!s) return null;
                            return (
                              <Link key={sl} to={`/services/${sl}`} className="inline-flex items-center gap-1 rounded-full border border-white/15 hover:border-[#F5A623]/50 px-3 py-1.5 text-white/80 hover:text-white">
                                <Check className="h-3.5 w-3.5 text-[#00D4AA]" /> {s.title} <ArrowUpRight className="h-3 w-3" />
                              </Link>
                            );
                          })}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <Pricing />
      <CtaBanner />
    </>
  );
}
