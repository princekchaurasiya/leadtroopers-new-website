import { SiGoogle, SiMeta, SiShopify, SiHubspot } from "react-icons/si";
import { CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

const partners = [
  { I: SiGoogle, n: "Google Partner", d: "Certified Ads Partner" },
  { I: SiMeta, n: "Meta Business Partner", d: "Verified Growth Partner" },
  { I: SiShopify, n: "Shopify Partner", d: "Certified Solutions Partner" },
  { I: SiHubspot, n: "HubSpot Solutions", d: "Gold-tier Partner" },
];

export default function PartnerBadges({ compact = false }) {
  return (
    <section className={`relative ${compact ? "py-12" : "py-24"}`}>
      <div className="mx-auto max-w-[1400px] px-6 lg:px-10">
        {!compact && (
          <div className="mb-10 flex items-end justify-between gap-8 flex-wrap">
            <div>
              <div className="font-mono-accent text-[#F5A623]">Credentials</div>
              <h2 className="mt-3 font-display text-3xl md:text-5xl font-black leading-tight">Certified across the stacks that matter.</h2>
            </div>
            <p className="max-w-md text-white/70 text-sm">Every partner status below is <span className="text-[#00D4AA] font-semibold">Claimed</span> and actively maintained. We meet the ad spend and certification thresholds — audited annually.</p>
          </div>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {partners.map((p, i) => (
            <motion.div
              key={p.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className="relative glass rounded-2xl p-6 group overflow-hidden"
            >
              <div className="absolute top-3 right-3 inline-flex items-center gap-1.5 text-[10px] font-mono-accent text-[#00D4AA] border border-[#00D4AA]/40 rounded-full px-2 py-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inset-0 rounded-full bg-[#00D4AA] opacity-70 animate-ping" />
                  <span className="relative rounded-full h-2 w-2 bg-[#00D4AA]" />
                </span>
                Claimed
              </div>
              <p.I className="h-9 w-9 text-white/80 group-hover:text-[#F5A623] transition-colors" />
              <div className="mt-6 font-display text-lg font-black">{p.n}</div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-white/60">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#00D4AA]" /> {p.d}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
